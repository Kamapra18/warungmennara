'use client';

import { useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search, Edit, Trash2, ChevronLeft, ChevronRight, Loader2, X, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';
import Cropper from 'react-easy-crop';
import { uploadImage, deleteImage } from '@/lib/upload';
import { isSupabaseStorageUrl } from '@/lib/images';
import {
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
  toggleTestimonialActive,
  updateTestimonialSortOrder,
} from '@/app/admin/testimoni/actions';
import type { TestimonialFormData } from '@/app/admin/testimoni/actions';
import type { Testimonial } from '@/lib/types';

interface CropperMethods {
  getCroppedAreaPixels: () => { x: number; y: number; width: number; height: number } | null;
  crop: () => void;
}

interface TestimoniContentProps {
  initialTestimonials: Testimonial[];
}

const ASPECT_RATIO = 4 / 5;
const TARGET_WIDTH = 1080;
const TARGET_HEIGHT = 1350;

export default function TestimoniContent({ initialTestimonials }: TestimoniContentProps) {
  const router = useRouter();
  const [testimonials] = useState<Testimonial[]>(initialTestimonials);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; imageUrl: string } | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form state
  const [formData, setFormData] = useState<TestimonialFormData>({
    image_url: '',
    caption: '',
    is_active: true,
    sort_order: 0,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Cropper state
  const [cropperImage, setCropperImage] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [cropperOpen, setCropperOpen] = useState(false);
  const cropperRef = useRef<Cropper & CropperMethods>(null);

  const [imageUploading, setImageUploading] = useState(false);
  const [imageUploadProgress, setImageUploadProgress] = useState<number>(0);

  const filteredTestimonials = testimonials.filter((t) =>
    t.caption?.toLowerCase().includes(search.toLowerCase())
  );

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const resetForm = () => {
    setFormData({
      image_url: '',
      caption: '',
      is_active: true,
      sort_order: 0,
    });
    setFormErrors({});
    setEditingTestimonial(null);
    setCropperImage(null);
  };

  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (testimonial: Testimonial) => {
    setEditingTestimonial(testimonial);
    setFormData({
      image_url: testimonial.image_url,
      caption: testimonial.caption ?? '',
      is_active: testimonial.is_active,
      sort_order: testimonial.sort_order,
    });
    setFormErrors({});
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    resetForm();
  };

  const handleFormChange = (field: string, value: string | number | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.image_url) {
      errors.image_url = 'Gambar wajib diisi';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Cropper functions
  const openCropper = () => {
    if (!formData.image_url) return;
    setCropperImage(formData.image_url);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setCropperOpen(true);
  };

  const closeCropper = () => {
    setCropperOpen(false);
    setCropperImage(null);
  };

  const onCropComplete = async () => {
    if (!cropperRef.current || !cropperImage) return;

    const croppedAreaPixels = cropperRef.current?.getCroppedAreaPixels();

    if (!croppedAreaPixels) return;

    // Create an image element from the cropperImage URL
    const img = document.createElement('img');
    img.src = cropperImage;
    // Wait for image to load if not already loaded
    if (!img.complete) {
      await new Promise<void>((resolve) => {
        img.onload = () => resolve();
      });
    }

    const canvas = document.createElement('canvas');
    const scaleX = img.naturalWidth / img.width;
    const scaleY = img.naturalHeight / img.height;
    const ctx = canvas.getContext('2d');

    canvas.width = TARGET_WIDTH;
    canvas.height = TARGET_HEIGHT;

    if (!ctx) return;

    ctx.drawImage(
      img,
      croppedAreaPixels.x * scaleX,
      croppedAreaPixels.y * scaleY,
      croppedAreaPixels.width * scaleX,
      croppedAreaPixels.height * scaleY,
      0,
      0,
      TARGET_WIDTH,
      TARGET_HEIGHT
    );

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/webp', 0.85);
    });

    if (!blob) return;

    try {
      setImageUploading(true);
      setImageUploadProgress(0);

      const file = new File([blob], 'cropped.webp', { type: 'image/webp' });
      const result = await uploadImage(file, {
        folder: 'testimonials',
        maxSizeKB: 150,
        onProgress: (progress) => setImageUploadProgress(progress),
      });

      handleFormChange('image_url', result.url);
      showToast('success', 'Gambar berhasil dikompres dan diupload');
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Upload gagal');
    } finally {
      setImageUploading(false);
      setImageUploadProgress(0);
      closeCropper();
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setImageUploading(true);
      setImageUploadProgress(0);

      const result = await uploadImage(file, {
        folder: 'testimonials',
        maxSizeKB: 150,
        onProgress: (progress) => setImageUploadProgress(progress),
      });

      handleFormChange('image_url', result.url);
      showToast('success', 'Gambar berhasil diupload');
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Upload gagal');
    } finally {
      setImageUploading(false);
      setImageUploadProgress(0);
    }
  };

  const handleRemoveImage = () => {
    if (formData.image_url) {
      deleteImage(formData.image_url).catch(console.error);
    }
    handleFormChange('image_url', '');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    const actionLoadingKey = editingTestimonial ? `edit_${editingTestimonial.id}` : 'create';
    setActionLoading(actionLoadingKey);

    try {
      const submitData: TestimonialFormData = {
        ...formData,
        caption: formData.caption || null,
        sort_order: Number(formData.sort_order),
      };

      let result;
      if (editingTestimonial) {
        result = await updateTestimonial(editingTestimonial.id, submitData);
      } else {
        result = await createTestimonial(submitData);
      }

      if (result.success) {
        showToast('success', editingTestimonial ? 'Testimoni berhasil diperbarui' : 'Testimoni berhasil dibuat');
        router.refresh();
        closeForm();
      } else {
        showToast('error', result.error || 'Gagal menyimpan testimoni');
      }
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
      setActionLoading(null);
    }
  };

  const handleDelete = async (id: string, imageUrl: string) => {
    setActionLoading(`delete_${id}`);
    try {
      const result = await deleteTestimonial(id, imageUrl);
      if (result.success) {
        showToast('success', 'Testimoni berhasil dihapus');
        router.refresh();
      } else {
        showToast('error', result.error || 'Gagal menghapus testimoni');
      }
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Terjadi kesalahan');
    } finally {
      setActionLoading(null);
      setDeleteConfirm(null);
    }
  };

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    setActionLoading(`toggle_${id}`);
    try {
      const result = await toggleTestimonialActive(id, !currentActive);
      if (result.success) {
        showToast('success', `Testimoni ${!currentActive ? 'diaktifkan' : 'dinonaktifkan'}`);
        router.refresh();
      } else {
        showToast('error', result.error || 'Gagal mengubah status');
      }
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Terjadi kesalahan');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReorder = async (testimonialId: string, direction: 'up' | 'down') => {
    const currentIndex = testimonials.findIndex((t) => t.id === testimonialId);
    if (direction === 'up' && currentIndex > 0) {
      const updates = [
        { id: testimonials[currentIndex].id, sort_order: testimonials[currentIndex - 1].sort_order },
        { id: testimonials[currentIndex - 1].id, sort_order: testimonials[currentIndex].sort_order },
      ];
      try {
        const result = await updateTestimonialSortOrder(updates);
        if (result.success) {
          router.refresh();
        } else {
          showToast('error', result.error || 'Gagal mengubah urutan');
        }
      } catch (error) {
        showToast('error', error instanceof Error ? error.message : 'Terjadi kesalahan');
      }
    } else if (direction === 'down' && currentIndex < testimonials.length - 1) {
      const updates = [
        { id: testimonials[currentIndex].id, sort_order: testimonials[currentIndex + 1].sort_order },
        { id: testimonials[currentIndex + 1].id, sort_order: testimonials[currentIndex].sort_order },
      ];
      try {
        const result = await updateTestimonialSortOrder(updates);
        if (result.success) {
          router.refresh();
        } else {
          showToast('error', result.error || 'Gagal mengubah urutan');
        }
      } catch (error) {
        showToast('error', error instanceof Error ? error.message : 'Terjadi kesalahan');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Kelola Testimoni</h1>
            <p className="mt-1 text-gray-600">
              Kelola screenshot ulasan pelanggan. Gambar akan dikompres ke rasio 4:5 (1080x1350px) WebP maks. 150KB.
            </p>
          </div>
          <button
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
            Tambah Testimoni
          </button>
        </div>

        {toast && (
          <div
            className={`mb-6 p-4 rounded-md text-sm ${
              toast.type === 'success'
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
            role="alert"
          >
            {toast.message}
          </div>
        )}

        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="p-4 border-b border-gray-200">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Cari caption..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Preview</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Caption</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Urutan</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredTestimonials.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-gray-500">
                      {search ? 'Tidak ada testimoni yang cocok.' : 'Belum ada testimoni. Klik "Tambah Testimoni" untuk memulai.'}
                    </td>
                  </tr>
                ) : (
                  filteredTestimonials.map((testimonial, rowIndex) => (
                    <tr key={testimonial.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <div className="relative h-20 w-16 flex-shrink-0 rounded-md overflow-hidden border border-gray-200">
                          <Image
                            src={testimonial.image_url}
                            alt={testimonial.caption ?? `Testimoni ${rowIndex + 1}`}
                            fill
                            unoptimized={isSupabaseStorageUrl(testimonial.image_url)}
                            className="object-cover"
                            sizes="64px"
                          />
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm text-gray-900 max-w-xs truncate" title={testimonial.caption ?? ''}>
                          {testimonial.caption ?? '<em class="text-gray-400">Tanpa caption</em>'}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <button
                          onClick={() => handleToggleActive(testimonial.id, testimonial.is_active)}
                          disabled={actionLoading === `toggle_${testimonial.id}`}
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                            testimonial.is_active
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {testimonial.is_active ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1">
                          <span className="text-sm text-gray-900 font-medium">{testimonial.sort_order}</span>
                          <button
                            onClick={() => handleReorder(testimonial.id, 'up')}
                            disabled={actionLoading !== null || rowIndex === 0}
                            className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleReorder(testimonial.id, 'down')}
                            disabled={actionLoading !== null || rowIndex === filteredTestimonials.length - 1}
                            className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditForm(testimonial)}
                            disabled={actionLoading !== null}
                            className="p-2 text-gray-400 hover:text-gray-600 rounded-md transition-colors"
                            title="Edit"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirm({ id: testimonial.id, imageUrl: testimonial.image_url })}
                            disabled={actionLoading !== null}
                            className="p-2 text-gray-400 hover:text-red-600 rounded-md transition-colors"
                            title="Hapus"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="form-title">
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/50" onClick={closeForm} />
            <div className="relative bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
                <h2 id="form-title" className="text-lg font-semibold text-gray-900">
                  {editingTestimonial ? 'Edit Testimoni' : 'Tambah Testimoni Baru'}
                </h2>
                <button
                  onClick={closeForm}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-md"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Gambar Testimoni <span className="text-red-500">*</span>
                  </label>
                  <div className="space-y-3">
                    {formData.image_url && (
                      <div className="flex items-center gap-4">
                        <div className="relative h-32 w-24 flex-shrink-0 rounded-md overflow-hidden border border-gray-200">
                          <Image
                            src={formData.image_url}
                            alt="Preview"
                            fill
                            unoptimized={isSupabaseStorageUrl(formData.image_url)}
                            className="object-cover"
                            sizes="96px"
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <button
                            type="button"
                            onClick={openCropper}
                            className="px-4 py-2 text-sm font-medium text-blue-600 bg-white border border-blue-300 rounded-md hover:bg-blue-50 transition-colors"
                          >
                            Crop Ulang (4:5)
                          </button>
                          <button
                            type="button"
                            onClick={handleRemoveImage}
                            className="px-4 py-2 text-sm text-red-600 border border-red-300 rounded-md hover:bg-red-50"
                          >
                            Hapus Gambar
                          </button>
                        </div>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      onChange={handleImageUpload}
                      disabled={imageUploading}
                      className="sr-only"
                      id="testimonial_image_upload"
                    />
                    <label
                      htmlFor="testimonial_image_upload"
                      className="w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-md text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors disabled:opacity-50"
                    >
                      {imageUploading ? (
                        <>
                          Mengupload... <span className="ml-2">{imageUploadProgress}%</span>
                        </>
                      ) : formData.image_url ? (
                        'Ganti Gambar'
                      ) : (
                        'Pilih Gambar (akan dikompres ke 4:5, 1080x1350px, WebP maks. 150KB)'
                      )}
                    </label>
                    {imageUploading && (
                      <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-400 transition-all" style={{ width: `${imageUploadProgress}%` }} />
                      </div>
                    )}
                    {formErrors.image_url && <p className="text-sm text-red-600">{formErrors.image_url}</p>}
                  </div>

                  <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md">
                    <h4 className="text-sm font-medium text-amber-800 mb-2 flex items-center gap-1">
                      <ImageIcon className="h-4 w-4" />
                      Panduan Crop Testimoni
                    </h4>
                    <ul className="text-sm text-amber-700 space-y-1 list-disc list-inside">
                      <li>Crop hanya bagian <strong>chat/bubble ulasan</strong>, hilangkan header aplikasi dan tombol navigasi</li>
                      <li>Tutup <strong>nomor telepon/identitas pribadi</strong> pelanggan sebelum upload</li>
                      <li>Pastikan sudah mendapat <strong>izin pelanggan</strong> untuk mempublikasikan ulasan</li>
                      <li>Rasio terkunci <strong>4:5</strong> (1080x1350px), hasil kompres WebP maks. 150KB</li>
                    </ul>
                  </div>
                </div>

                <div>
                  <label htmlFor="caption" className="block text-sm font-medium text-gray-700 mb-1">
                    Caption (opsional)
                  </label>
                    <textarea
                      id="caption"
                      value={formData.caption ?? ''}
                    onChange={(e) => handleFormChange('caption', e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Kutipan ulasan atau nama pelanggan..."
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <label htmlFor="sort_order" className="block text-sm font-medium text-gray-700 mb-1">
                      Urutan Tampil
                    </label>
                    <input
                      type="number"
                      id="sort_order"
                      min="0"
                      value={formData.sort_order}
                      onChange={(e) => handleFormChange('sort_order', Number(e.target.value))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label htmlFor="is_active" className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <select
                      id="is_active"
                      value={formData.is_active.toString()}
                      onChange={(e) => handleFormChange('is_active', e.target.value === 'true')}
                      className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="true">Aktif</option>
                      <option value="false">Nonaktif</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={closeForm}
                    className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    disabled={loading}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-blue-400 disabled:cursor-not-allowed"
                    disabled={loading}
                  >
                    {loading ? 'Menyimpan...' : editingTestimonial ? 'Perbarui' : 'Buat Testimoni'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="delete-title">
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/50" onClick={() => setDeleteConfirm(null)} />
            <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <h3 id="delete-title" className="text-lg font-semibold text-gray-900 mb-2">Hapus Testimoni</h3>
              <p className="text-gray-600 mb-6">
                Yakin ingin menghapus testimoni ini? Tindakan ini tidak bisa dibatalkan. Gambar di storage juga akan dihapus.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirm.id, deleteConfirm.imageUrl)}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700"
                  disabled={actionLoading?.startsWith('delete_')}
                >
                  {actionLoading?.startsWith('delete_') ? 'Menghapus...' : 'Hapus'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {cropperOpen && cropperImage && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/90" role="dialog" aria-modal="true" aria-labelledby="cropper-title">
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col">
              <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
                <h3 id="cropper-title" className="text-lg font-semibold text-gray-900">Crop Gambar (Rasio 4:5)</h3>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                    className="px-3 py-1 text-sm text-gray-600 bg-white border border-gray-300 rounded hover:bg-gray-50"
                    title="Putar 90&deg;"
                  >
                    Putar
                  </button>
                  <button
                    onClick={closeCropper}
                    className="p-2 text-gray-400 hover:text-gray-600 rounded-md"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
              <div className="flex-1 flex items-center justify-center p-4 overflow-hidden" style={{ maxWidth: '100%', maxHeight: '70vh' }}>
                <Cropper
                  ref={cropperRef}
                  image={cropperImage}
                  crop={crop}
                  zoom={zoom}
                  rotation={rotation}
                  aspect={ASPECT_RATIO}
                  onCropChange={setCrop}
                  onCropComplete={onCropComplete}
                  onZoomChange={setZoom}
                  restrictPosition
                />
              </div>
              <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span>Zoom:</span>
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.1"
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-40"
                  />
                  <span>{Math.round(zoom * 100)}%</span>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={closeCropper}
                    className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    Batal
                  </button>
                  <button
                    onClick={() => cropperRef.current?.crop()}
                    disabled={imageUploading}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:bg-blue-400"
                  >
                    {imageUploading ? 'Memproses...' : 'Terapkan & Upload'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}