'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search, Edit, Trash2, ChevronLeft, ChevronRight, Loader2, X, Tag } from 'lucide-react';
import {
  createFaq,
  updateFaq,
  deleteFaq,
  toggleFaqActive,
  updateFaqSortOrder,
} from '@/app/admin/faq/actions';
import type { FaqFormData } from '@/app/admin/faq/actions';
import type { Faq, FaqCategory } from '@/lib/types';

const CATEGORIES: FaqCategory[] = ['Produk', 'Pengiriman', 'Pembayaran'];

interface FaqContentProps {
  initialFaqs: Faq[];
}

export default function FaqContent({ initialFaqs }: FaqContentProps) {
  const router = useRouter();
  const [faqs] = useState<Faq[]>(initialFaqs);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<FaqCategory | 'all'>('all');
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingFaq, setEditingFaq] = useState<Faq | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form state
  const [formData, setFormData] = useState<FaqFormData>({
    category: 'Produk',
    question: '',
    answer: '',
    is_active: true,
    sort_order: 0,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const filteredFaqs = faqs.filter((faq) => {
    const matchesSearch =
      faq.question.toLowerCase().includes(search.toLowerCase()) ||
      faq.answer.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = filterCategory === 'all' || faq.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const resetForm = () => {
    setFormData({
      category: 'Produk',
      question: '',
      answer: '',
      is_active: true,
      sort_order: 0,
    });
    setFormErrors({});
    setEditingFaq(null);
  };

  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (faq: Faq) => {
    setEditingFaq(faq);
    setFormData({
      category: faq.category,
      question: faq.question,
      answer: faq.answer,
      is_active: faq.is_active,
      sort_order: faq.sort_order,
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

    if (!formData.question.trim()) {
      errors.question = 'Pertanyaan wajib diisi';
    }
    if (!formData.answer.trim()) {
      errors.answer = 'Jawaban wajib diisi';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    const actionLoadingKey = editingFaq ? `edit_${editingFaq.id}` : 'create';
    setActionLoading(actionLoadingKey);

    try {
      const submitData: FaqFormData = {
        ...formData,
        sort_order: Number(formData.sort_order),
      };

      let result;
      if (editingFaq) {
        result = await updateFaq(editingFaq.id, submitData);
      } else {
        result = await createFaq(submitData);
      }

      if (result.success) {
        showToast('success', editingFaq ? 'FAQ berhasil diperbarui' : 'FAQ berhasil dibuat');
        router.refresh();
        closeForm();
      } else {
        showToast('error', result.error || 'Gagal menyimpan FAQ');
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
      const result = await deleteFaq(id);
      if (result.success) {
        showToast('success', 'FAQ berhasil dihapus');
        router.refresh();
      } else {
        showToast('error', result.error || 'Gagal menghapus FAQ');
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
      const result = await toggleFaqActive(id, !currentActive);
      if (result.success) {
        showToast('success', `FAQ ${!currentActive ? 'diaktifkan' : 'dinonaktifkan'}`);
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

  const handleReorder = async (faqId: string, direction: 'up' | 'down') => {
    const currentFaq = faqs.find((f) => f.id === faqId);
    if (!currentFaq) return;

    const sameCategory = faqs.filter((f) => f.category === currentFaq.category);
    const currentIndex = sameCategory.findIndex((f) => f.id === faqId);
    if (direction === 'up' && currentIndex > 0) {
      const updates = [
        { id: sameCategory[currentIndex].id, sort_order: sameCategory[currentIndex - 1].sort_order },
        { id: sameCategory[currentIndex - 1].id, sort_order: sameCategory[currentIndex].sort_order },
      ];
      try {
        const result = await updateFaqSortOrder(updates);
        if (result.success) {
          router.refresh();
        } else {
          showToast('error', result.error || 'Gagal mengubah urutan');
        }
      } catch (error) {
        showToast('error', error instanceof Error ? error.message : 'Terjadi kesalahan');
      }
    } else if (direction === 'down' && currentIndex < sameCategory.length - 1) {
      const updates = [
        { id: sameCategory[currentIndex].id, sort_order: sameCategory[currentIndex + 1].sort_order },
        { id: sameCategory[currentIndex + 1].id, sort_order: sameCategory[currentIndex].sort_order },
      ];
      try {
        const result = await updateFaqSortOrder(updates);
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

  const getCategoryColor = (category: FaqCategory) => {
    switch (category) {
      case 'Produk':
        return 'bg-blue-100 text-blue-800';
      case 'Pengiriman':
        return 'bg-green-100 text-green-800';
      case 'Pembayaran':
        return 'bg-amber-100 text-amber-800';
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
            <h1 className="text-2xl font-bold text-gray-900">Kelola FAQ</h1>
            <p className="mt-1 text-gray-600">
              Kelola pertanyaan yang sering diajukan. Kategori: Produk, Pengiriman, Pembayaran.
            </p>
          </div>
          <button
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
            Tambah FAQ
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
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Cari pertanyaan atau jawaban..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value as FaqCategory | 'all')}
                className="w-full sm:w-48 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">Semua Kategori</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kategori</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pertanyaan</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Urutan</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredFaqs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-gray-500">
                      {search || filterCategory !== 'all'
                        ? 'Tidak ada FAQ yang cocok.'
                        : 'Belum ada FAQ. Klik "Tambah FAQ" untuk memulai.'}
                    </td>
                  </tr>
                ) : (
                  filteredFaqs.map((faq, rowIndex) => {
                    const catFaqs = filteredFaqs.filter((f) => f.category === faq.category);
                    const catIndex = catFaqs.findIndex((f) => f.id === faq.id);
                    return (
                      <tr key={faq.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(faq.category)}`}>
                          <Tag className="h-3 w-3 mr-1" />
                          {faq.category}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm text-gray-900 max-w-md truncate" title={faq.question}>
                          {faq.question}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <button
                          onClick={() => handleToggleActive(faq.id, faq.is_active)}
                          disabled={actionLoading === `toggle_${faq.id}`}
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                            faq.is_active
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {faq.is_active ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1">
                          <span className="text-sm text-gray-900 font-medium">{faq.sort_order}</span>
                          <button
                            onClick={() => handleReorder(faq.id, 'up')}
                            disabled={actionLoading !== null || catIndex === 0}
                            className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleReorder(faq.id, 'down')}
                            disabled={actionLoading !== null || catIndex === catFaqs.length - 1}
                            className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditForm(faq)}
                            disabled={actionLoading !== null}
                            className="p-2 text-gray-400 hover:text-gray-600 rounded-md transition-colors"
                            title="Edit"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(faq.id)}
                            disabled={actionLoading !== null}
                            className="p-2 text-gray-400 hover:text-red-600 rounded-md transition-colors"
                            title="Hapus"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )})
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
            <div className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
                <h2 id="form-title" className="text-lg font-semibold text-gray-900">
                  {editingFaq ? 'Edit FAQ' : 'Tambah FAQ Baru'}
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
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                    Kategori <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="category"
                    value={formData.category}
                    onChange={(e) => handleFormChange('category', e.target.value as FaqCategory)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="question" className="block text-sm font-medium text-gray-700 mb-1">
                    Pertanyaan <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="question"
                    value={formData.question}
                    onChange={(e) => handleFormChange('question', e.target.value)}
                    className={`w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      formErrors.question ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Contoh: Berapa lama pengiriman ke Jawa Barat?"
                  />
                  {formErrors.question && <p className="mt-1 text-sm text-red-600">{formErrors.question}</p>}
                </div>

                <div>
                  <label htmlFor="answer" className="block text-sm font-medium text-gray-700 mb-1">
                    Jawaban <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="answer"
                    value={formData.answer}
                    onChange={(e) => handleFormChange('answer', e.target.value)}
                    rows={5}
                    className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Jawaban lengkap untuk pertanyaan di atas..."
                  />
                  {formErrors.answer && <p className="mt-1 text-sm text-red-600">{formErrors.answer}</p>}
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
                    {loading ? 'Menyimpan...' : editingFaq ? 'Perbarui' : 'Buat FAQ'}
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
              <h3 id="delete-title" className="text-lg font-semibold text-gray-900 mb-2">Hapus FAQ</h3>
              <p className="text-gray-600 mb-6">
                Yakin ingin menghapus FAQ ini? Tindakan ini tidak bisa dibatalkan.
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