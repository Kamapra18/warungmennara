'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search, Edit, Trash2, ChevronLeft, ChevronRight, Loader2, X, Image as ImageIcon, Tag } from 'lucide-react';
import Image from 'next/image';
import { formatRupiah } from '@/lib/formatRupiah';
import { isSupabaseStorageUrl } from '@/lib/images';
import {
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProductActive,
  updateProductSortOrder,
} from '@/app/admin/produk/actions';
import type { ProductFormData, ProductImageInput, ProductVariantInput } from '@/app/admin/produk/actions';

interface Product {
  id: string;
  slug: string;
  name: string;
  thumbnail_url: string | null;
  price_min: number | null;
  price_max: number | null;
  size_label: string | null;
  description: string | null;
  card_note: string | null;
  wa_message: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  product_images: ProductImage[];
  product_variants: ProductVariant[];
}

interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  alt: string | null;
  sort_order: number;
}

interface ProductVariant {
  id: string;
  product_id: string;
  name: string;
  price: number | null;
  sort_order: number;
}

interface ProductsContentProps {
  initialProducts: Product[];
}

export default function ProductsContent({ initialProducts }: ProductsContentProps) {
  const router = useRouter();
  const [products] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form state
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    slug: '',
    thumbnail_url: null,
    price_min: null,
    price_max: null,
    size_label: '',
    description: '',
    card_note: '',
    wa_message: '',
    is_active: true,
    sort_order: 0,
    images: [],
    variants: [],
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [imageUploading, setImageUploading] = useState<string | null>(null);
  const [imageUploadProgress, setImageUploadProgress] = useState<number>(0);

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.slug.toLowerCase().includes(search.toLowerCase())
  );

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      thumbnail_url: null,
      price_min: null,
      price_max: null,
      size_label: '',
      description: '',
      card_note: '',
      wa_message: '',
      is_active: true,
      sort_order: 0,
      images: [],
      variants: [],
    });
    setFormErrors({});
    setEditingProduct(null);
  };

  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      slug: product.slug,
      thumbnail_url: product.thumbnail_url,
      price_min: product.price_min,
      price_max: product.price_max,
      size_label: product.size_label ?? '',
      description: product.description ?? '',
      card_note: product.card_note ?? '',
      wa_message: product.wa_message ?? '',
      is_active: product.is_active,
      sort_order: product.sort_order,
      images: product.product_images.map((img) => ({
        id: img.id,
        image_url: img.image_url,
        alt: img.alt,
        sort_order: img.sort_order,
      })),
      variants: product.product_variants.map((v) => ({
        id: v.id,
        name: v.name,
        price: v.price,
        sort_order: v.sort_order,
      })),
    });
    setFormErrors({});
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    resetForm();
  };

  const handleFormChange = (field: string, value: string | number | boolean | null) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleImageChange = (index: number, field: string, value: string) => {
    setFormData((prev: ProductFormData) => ({
      ...prev,
      images: prev.images.map((img: ProductImageInput, i: number) =>
        i === index ? { ...img, [field]: value } : img
      ),
    }));
  };

  const handleVariantChange = (index: number, field: string, value: string | number | null) => {
    setFormData((prev: ProductFormData) => ({
      ...prev,
      variants: prev.variants.map((v: ProductVariantInput, i: number) =>
        i === index ? { ...v, [field]: value } : v
      ),
    }));
  };

  const addImage = () => {
    setFormData((prev: ProductFormData) => ({
      ...prev,
      images: [...prev.images, { image_url: '', alt: '', sort_order: prev.images.length }],
    }));
  };

  const removeImage = (index: number) => {
    setFormData((prev: ProductFormData) => {
      const img = prev.images[index];
      if (img.id) {
        return {
          ...prev,
          images: prev.images.map((im: ProductImageInput, i: number) =>
            i === index ? { ...im, _delete: true } : im
          ),
        };
      }
      return {
        ...prev,
        images: prev.images.filter((_, i: number) => i !== index).map((im: ProductImageInput, i: number) => ({ ...im, sort_order: i })),
      };
    });
  };

  const addVariant = () => {
    setFormData((prev: ProductFormData) => ({
      ...prev,
      variants: [...prev.variants, { name: '', price: null, sort_order: prev.variants.length }],
    }));
  };

  const removeVariant = (index: number) => {
    setFormData((prev: ProductFormData) => {
      const variant = prev.variants[index];
      if (variant.id) {
        return {
          ...prev,
          variants: prev.variants.map((v: ProductVariantInput, i: number) =>
            i === index ? { ...v, _delete: true } : v
          ),
        };
      }
      return {
        ...prev,
        variants: prev.variants.filter((_, i: number) => i !== index).map((v: ProductVariantInput, i: number) => ({ ...v, sort_order: i })),
      };
    });
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) errors.name = 'Nama produk wajib diisi';
    if (!formData.slug.trim()) errors.slug = 'Slug wajib diisi';
    else if (!/^[a-z0-9-]+$/.test(formData.slug)) errors.slug = 'Slug hanya boleh huruf kecil, angka, dan tanda hubung';

    if (formData.price_min !== null && formData.price_min < 0) {
      errors.price_min = 'Harga minimum tidak boleh negatif';
    }
    if (formData.price_max !== null && formData.price_max < 0) {
      errors.price_max = 'Harga maksimum tidak boleh negatif';
    }
    if (formData.price_min !== null && formData.price_max !== null && formData.price_max < formData.price_min) {
      errors.price_max = 'Harga maksimum tidak boleh lebih kecil dari minimum';
    }

    formData.images.forEach((img: ProductImageInput, i: number) => {
      if (!img._delete && !img.image_url) {
        errors[`images_${i}`] = 'Gambar wajib diisi';
      }
    });

    formData.variants.forEach((v: ProductVariantInput, i: number) => {
      if (!v._delete && !v.name.trim()) {
        errors[`variants_${i}_name`] = 'Nama varian wajib diisi';
      }
    });

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  };

  const handleNameChange = (name: string) => {
    handleFormChange('name', name);
    if (!editingProduct) {
      handleFormChange('slug', generateSlug(name));
    }
  };

  const handleThumbnailUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setImageUploading('thumbnail');
      setImageUploadProgress(0);

      const { uploadImage } = await import('@/lib/upload');
      const result = await uploadImage(file, {
        folder: 'products',
        maxSizeKB: 200,
        onProgress: (progress) => setImageUploadProgress(progress),
      });

      handleFormChange('thumbnail_url', result.url);
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Upload thumbnail gagal');
    } finally {
      setImageUploading(null);
      setImageUploadProgress(0);
    }
  };

  const handleImageUpload = async (index: number, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setImageUploading(`image_${index}`);
      setImageUploadProgress(0);

      const { uploadImage } = await import('@/lib/upload');
      const result = await uploadImage(file, {
        folder: 'products',
        maxSizeKB: 200,
        onProgress: (progress) => setImageUploadProgress(progress),
      });

      handleImageChange(index, 'image_url', result.url);
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Upload gambar gagal');
    } finally {
      setImageUploading(null);
      setImageUploadProgress(0);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    const actionLoadingKey = editingProduct ? `edit_${editingProduct.id}` : 'create';
    setActionLoading(actionLoadingKey);

    try {
      const submitData: ProductFormData = {
        ...formData,
        price_min: formData.price_min === null ? null : Number(formData.price_min),
        price_max: formData.price_max === null ? null : Number(formData.price_max),
        sort_order: Number(formData.sort_order),
        size_label: formData.size_label || null,
        description: formData.description || null,
        card_note: formData.card_note || null,
        wa_message: formData.wa_message || null,
        images: formData.images.filter((img: ProductImageInput) => !img._delete),
        variants: formData.variants.filter((v: ProductVariantInput) => !v._delete),
      };

      let result;
      if (editingProduct) {
        result = await updateProduct(editingProduct.id, submitData);
      } else {
        result = await createProduct(submitData);
      }

      if (result.success) {
        showToast('success', editingProduct ? 'Produk berhasil diperbarui' : 'Produk berhasil dibuat');
        router.refresh();
        closeForm();
      } else {
        showToast('error', result.error || 'Gagal menyimpan produk');
      }
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
      setActionLoading(null);
    }
  };

  const handleDelete = async (id: string) => {
    setActionLoading(`delete_${id}`);
    try {
      const result = await deleteProduct(id);
      if (result.success) {
        showToast('success', 'Produk berhasil dihapus');
        router.refresh();
      } else {
        showToast('error', result.error || 'Gagal menghapus produk');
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
      const result = await toggleProductActive(id, !currentActive);
      if (result.success) {
        showToast('success', `Produk ${!currentActive ? 'diaktifkan' : 'dinonaktifkan'}`);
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

  const handleReorder = async (productId: string, direction: 'up' | 'down') => {
    const currentIndex = products.findIndex((p) => p.id === productId);
    if (direction === 'up' && currentIndex > 0) {
      const updates = [
        { id: products[currentIndex].id, sort_order: products[currentIndex - 1].sort_order },
        { id: products[currentIndex - 1].id, sort_order: products[currentIndex].sort_order },
      ];
      try {
        const result = await updateProductSortOrder(updates);
        if (result.success) {
          router.refresh();
        } else {
          showToast('error', result.error || 'Gagal mengubah urutan');
        }
      } catch (error) {
        showToast('error', error instanceof Error ? error.message : 'Terjadi kesalahan');
      }
    } else if (direction === 'down' && currentIndex < products.length - 1) {
      const updates = [
        { id: products[currentIndex].id, sort_order: products[currentIndex + 1].sort_order },
        { id: products[currentIndex + 1].id, sort_order: products[currentIndex].sort_order },
      ];
      try {
        const result = await updateProductSortOrder(updates);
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
            <h1 className="text-2xl font-bold text-gray-900">Kelola Produk</h1>
            <p className="mt-1 text-gray-600">
              Kelola daftar produk, varian, gambar, dan urutan tampil.
            </p>
          </div>
          <button
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
            Tambah Produk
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
                placeholder="Cari produk..."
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
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Produk</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Harga</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Urutan</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-gray-500">
                      {search ? 'Tidak ada produk yang cocok.' : 'Belum ada produk. Klik "Tambah Produk" untuk memulai.'}
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product, rowIndex) => (
                    <tr key={product.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          {product.thumbnail_url && (
                            <div className="relative h-12 w-12 flex-shrink-0 rounded-md overflow-hidden border border-gray-200">
                              <Image
                                src={product.thumbnail_url}
                                alt={product.name}
                                fill
                                unoptimized={isSupabaseStorageUrl(product.thumbnail_url)}
                                className="object-cover"
                                sizes="48px"
                              />
                            </div>
                          )}
                          <div>
                            <div className="text-sm font-medium text-gray-900">{product.name}</div>
                            <div className="text-sm text-gray-500">{product.slug}</div>
                            {product.size_label && (
                              <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-700 rounded">
                                <Tag className="h-3 w-3" />
                                {product.size_label}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm text-gray-900">
                          {product.price_min != null && product.price_min > 0 ? (
                            <>
                              {formatRupiah(product.price_min)}
                              {product.price_max !== null && product.price_max !== product.price_min && (
                                <span className="text-gray-500 mx-1">–</span>
                              )}
                              {product.price_max !== null && product.price_max !== product.price_min && (
                                <span>{formatRupiah(product.price_max)}</span>
                              )}
                            </>
                          ) : product.card_note ? (
                            <span className="text-gray-500">{product.card_note}</span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <button
                          onClick={() => handleToggleActive(product.id, product.is_active)}
                          disabled={actionLoading === `toggle_${product.id}`}
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                            product.is_active
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {product.is_active ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1">
                          <span className="text-sm text-gray-900 font-medium">{product.sort_order}</span>
                          <button
                            onClick={() => handleReorder(product.id, 'up')}
                            disabled={actionLoading !== null || rowIndex === 0}
                            className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleReorder(product.id, 'down')}
                            disabled={actionLoading !== null || rowIndex === filteredProducts.length - 1}
                            className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditForm(product)}
                            disabled={actionLoading !== null}
                            className="p-2 text-gray-400 hover:text-gray-600 rounded-md transition-colors"
                            title="Edit"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(product.id)}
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
            <div className="relative bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
                <h2 id="form-title" className="text-lg font-semibold text-gray-900">
                  {editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}
                </h2>
                <button
                  onClick={closeForm}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-md"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                      Nama Produk <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      className={`w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        formErrors.name ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Contoh: Pork Slice Marinasi 500gr"
                    />
                    {formErrors.name && <p className="mt-1 text-sm text-red-600">{formErrors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="slug" className="block text-sm font-medium text-gray-700 mb-1">
                      Slug <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="slug"
                      value={formData.slug}
                      onChange={(e) => handleFormChange('slug', e.target.value)}
                      className={`w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        formErrors.slug ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="contoh: pork-slice-marinasi-500gr"
                    />
                    {formErrors.slug && <p className="mt-1 text-sm text-red-600">{formErrors.slug}</p>}
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <label htmlFor="price_min" className="block text-sm font-medium text-gray-700 mb-1">
                      Harga Minimum
                    </label>
                    <input
                      type="number"
                      id="price_min"
                      min="0"
                      step="1000"
                      value={formData.price_min ?? ''}
                      onChange={(e) => handleFormChange('price_min', e.target.value ? Number(e.target.value) : null)}
                      className={`w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        formErrors.price_min ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Contoh: 70000"
                    />
                    {formErrors.price_min && <p className="mt-1 text-sm text-red-600">{formErrors.price_min}</p>}
                  </div>
                  <div>
                    <label htmlFor="price_max" className="block text-sm font-medium text-gray-700 mb-1">
                      Harga Maksimum (opsional)
                    </label>
                    <input
                      type="number"
                      id="price_max"
                      min="0"
                      step="1000"
                      value={formData.price_max ?? ''}
                      onChange={(e) => handleFormChange('price_max', e.target.value ? Number(e.target.value) : null)}
                      className={`w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        formErrors.price_max ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Kosongkan jika harga tunggal"
                    />
                    {formErrors.price_max && <p className="mt-1 text-sm text-red-600">{formErrors.price_max}</p>}
                  </div>
                  <div>
                    <label htmlFor="size_label" className="block text-sm font-medium text-gray-700 mb-1">
                      Label Ukuran (opsional)
                    </label>
                    <input
                      type="text"
                      id="size_label"
                      value={formData.size_label ?? ''}
                      onChange={(e) => handleFormChange('size_label', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Contoh: 500gr"
                    />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                      Deskripsi
                    </label>
                    <textarea
                      id="description"
                      value={formData.description ?? ''}
                      onChange={(e) => handleFormChange('description', e.target.value)}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Deskripsi produk untuk halaman detail..."
                    />
                  </div>
                  <div>
                    <label htmlFor="card_note" className="block text-sm font-medium text-gray-700 mb-1">
                      Catatan Kartu (opsional)
                    </label>
                    <input
                      type="text"
                      id="card_note"
                      value={formData.card_note ?? ''}
                      onChange={(e) => handleFormChange('card_note', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Contoh: Klik untuk lihat varian harga"
                    />
                  </div>
                  <div>
                    <label htmlFor="wa_message" className="block text-sm font-medium text-gray-700 mb-1">
                      Pesan WA Khusus (opsional)
                    </label>
                    <input
                      type="text"
                      id="wa_message"
                      value={formData.wa_message ?? ''}
                      onChange={(e) => handleFormChange('wa_message', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Gunakan {nama_produk} sebagai placeholder"
                    />
                  </div>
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

                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
                    <ImageIcon className="h-5 w-5" />
                    Gambar Produk (Thumbnail + Carousel)
                    <span className="text-sm text-gray-500">Maks 10 MB, JPG/PNG/WebP, kompres ke WebP</span>
                  </h3>

                  {/* Thumbnail */}
                  <div className="space-y-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Thumbnail Utama</label>
                    <div className="flex items-center gap-4">
                      {formData.thumbnail_url && (
                        <div className="relative h-24 w-24 flex-shrink-0 rounded-md overflow-hidden border border-gray-200">
                          <Image
                            src={formData.thumbnail_url}
                            alt="Thumbnail"
                            fill
                            unoptimized={isSupabaseStorageUrl(formData.thumbnail_url)}
                            className="object-cover"
                            sizes="96px"
                          />
                        </div>
                      )}
                      <div className="flex flex-col gap-2">
                        <label className="w-full px-4 py-3 border border-gray-300 rounded-md text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
                          {imageUploading === 'thumbnail' ? 'Mengupload...' : formData.thumbnail_url ? 'Ganti Thumbnail' : 'Pilih Thumbnail'}
                          <input
                            type="file"
                            accept="image/jpeg,image/jpg,image/png,image/webp"
                            onChange={handleThumbnailUpload}
                            disabled={imageUploading === 'thumbnail'}
                            className="sr-only"
                          />
                        </label>
                        {formData.thumbnail_url && (
                          <button
                            type="button"
                            onClick={() => handleFormChange('thumbnail_url', null)}
                            disabled={imageUploading === 'thumbnail'}
                            className="w-full px-4 py-2 text-sm text-red-600 border border-red-300 rounded-md hover:bg-red-50"
                          >
                            Hapus Thumbnail
                          </button>
                        )}
                      </div>
                    </div>
                    {imageUploading === 'thumbnail' && (
                      <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-400 transition-all" style={{ width: `${imageUploadProgress}%` }} />
                      </div>
                    )}
                  </div>

                  {/* Carousel Images */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-medium text-gray-700">Gambar Carousel</h4>
                      <button
                        type="button"
                        onClick={addImage}
                        className="text-sm text-blue-600 hover:text-blue-700"
                      >
                        + Tambah Gambar
                      </button>
                    </div>
                    {formData.images.map((img, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-700">Gambar #{index + 1}</span>
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="text-red-600 hover:text-red-700 text-sm"
                          >
                            Hapus
                          </button>
                        </div>
                        {img.image_url && (
                          <div className="relative h-24 w-24 flex-shrink-0 rounded-md overflow-hidden border border-gray-200">
                            <Image
                              src={img.image_url}
                              alt={img.alt ?? `Gambar ${index + 1}`}
                              fill
                              unoptimized={isSupabaseStorageUrl(img.image_url)}
                              className="object-cover"
                              sizes="96px"
                            />
                          </div>
                        )}
                        <input
                          type="file"
                          accept="image/jpeg,image/jpg,image/png,image/webp"
                          onChange={(e) => handleImageUpload(index, e)}
                          disabled={imageUploading === `image_${index}`}
                          className="sr-only"
                          id={`image_${index}`}
                        />
                        <label
                          htmlFor={`image_${index}`}
                          className="w-full px-4 py-3 border border-gray-300 rounded-md text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors disabled:opacity-50"
                        >
                          {imageUploading === `image_${index}` ? 'Mengupload...' : img.image_url ? 'Ganti Gambar' : 'Pilih Gambar'}
                        </label>
                        {imageUploading === `image_${index}` && (
                          <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-400 transition-all" style={{ width: `${imageUploadProgress}%` }} />
                          </div>
                        )}
                        <div>
                          <label htmlFor={`image_alt_${index}`} className="block text-sm font-medium text-gray-700 mb-1">
                            Alt Text
                          </label>
                          <input
                            type="text"
                            id={`image_alt_${index}`}
                            value={img.alt ?? ''}
                            onChange={(e) => handleImageChange(index, 'alt', e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Deskripsi gambar untuk aksesibilitas"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
                    <Tag className="h-5 w-5" />
                    Varian Produk
                  </h3>
                  <div className="space-y-3">
                    {formData.variants.map((variant, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-700">Varian #{index + 1}</span>
                          <button
                            type="button"
                            onClick={() => removeVariant(index)}
                            className="text-red-600 hover:text-red-700 text-sm"
                          >
                            Hapus
                          </button>
                        </div>
                        <div className="grid gap-4 md:grid-cols-3">
                          <div>
                            <label htmlFor={`variant_name_${index}`} className="block text-sm font-medium text-gray-700 mb-1">
                              Nama Varian <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              id={`variant_name_${index}`}
                              value={variant.name}
                              onChange={(e) => handleVariantChange(index, 'name', e.target.value)}
                              className={`w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                formErrors[`variants_${index}_name`] ? 'border-red-300' : 'border-gray-300'
                              }`}
                              placeholder="Contoh: BBQ"
                            />
                            {formErrors[`variants_${index}_name`] && (
                              <p className="mt-1 text-sm text-red-600">{formErrors[`variants_${index}_name`]}</p>
                            )}
                          </div>
                          <div>
                            <label htmlFor={`variant_price_${index}`} className="block text-sm font-medium text-gray-700 mb-1">
                              Harga (opsional)
                            </label>
                            <input
                              type="number"
                              id={`variant_price_${index}`}
                              min="0"
                              step="1000"
                              value={variant.price ?? ''}
                              onChange={(e) => handleVariantChange(index, 'price', e.target.value ? Number(e.target.value) : null)}
                              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="Kosongkan jika pakai harga produk"
                            />
                          </div>
                          <div>
                            <label htmlFor={`variant_sort_${index}`} className="block text-sm font-medium text-gray-700 mb-1">
                              Urutan
                            </label>
                            <input
                              type="number"
                              id={`variant_sort_${index}`}
                              min="0"
                              value={variant.sort_order}
                              onChange={(e) => handleVariantChange(index, 'sort_order', Number(e.target.value))}
                              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addVariant}
                      className="w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-md text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
                    >
                      + Tambah Varian
                    </button>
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
                    {loading ? 'Menyimpan...' : editingProduct ? 'Perbarui' : 'Buat Produk'}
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
              <h3 id="delete-title" className="text-lg font-semibold text-gray-900 mb-2">Hapus Produk</h3>
              <p className="text-gray-600 mb-6">
                Yakin ingin menghapus produk ini? Tindakan ini tidak bisa dibatalkan. Gambar dan varian terkait juga akan dihapus.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirm)}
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
    </div>
  );
}