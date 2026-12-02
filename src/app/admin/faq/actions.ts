'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { Faq, FaqCategory } from '@/lib/types';

export interface FaqFormData {
  category: FaqCategory;
  question: string;
  answer: string;
  is_active: boolean;
  sort_order: number;
}

export interface FaqActionResult {
  success: boolean;
  faq?: Faq;
  error?: string;
}

export interface FaqsListResult {
  faqs: Faq[];
  error?: string;
}

async function verifyAdmin(supabase: Awaited<ReturnType<typeof createClient>>) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Tidak terautentikasi');
  }

  const { data: adminData, error: adminError } = await supabase
    .from('admins')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (adminError || !adminData) {
    throw new Error('Akses ditolak: bukan admin');
  }

  return user;
}

export async function getAdminFaqs(): Promise<FaqsListResult> {
  const supabase = await createClient();
  await verifyAdmin(supabase);

  const { data, error } = await supabase
    .from('faqs')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[admin/faqs] Gagal mengambil FAQ:', error);
    return { faqs: [], error: error.message };
  }

  return { faqs: data as Faq[] };
}

export async function createFaq(formData: FaqFormData): Promise<FaqActionResult> {
  const supabase = await createClient();
  await verifyAdmin(supabase);

  if (!formData.question.trim() || !formData.answer.trim()) {
    return { success: false, error: 'Pertanyaan dan jawaban wajib diisi' };
  }

  const { data: faq, error } = await supabase
    .from('faqs')
    .insert({
      category: formData.category,
      question: formData.question,
      answer: formData.answer,
      is_active: formData.is_active,
      sort_order: formData.sort_order,
    })
    .select()
    .single();

  if (error) {
    console.error('[admin/faqs] Gagal membuat FAQ:', error);
    return { success: false, error: error.message };
  }

  revalidatePath('/admin/faq');
  revalidatePath('/');

  return { success: true, faq };
}

export async function updateFaq(id: string, formData: FaqFormData): Promise<FaqActionResult> {
  const supabase = await createClient();
  await verifyAdmin(supabase);

  if (!formData.question.trim() || !formData.answer.trim()) {
    return { success: false, error: 'Pertanyaan dan jawaban wajib diisi' };
  }

  const { data: faq, error } = await supabase
    .from('faqs')
    .update({
      category: formData.category,
      question: formData.question,
      answer: formData.answer,
      is_active: formData.is_active,
      sort_order: formData.sort_order,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('[admin/faqs] Gagal mengupdate FAQ:', error);
    return { success: false, error: error.message };
  }

  revalidatePath('/admin/faq');
  revalidatePath('/');

  return { success: true, faq };
}

export async function deleteFaq(id: string): Promise<FaqActionResult> {
  const supabase = await createClient();
  await verifyAdmin(supabase);

  const { error } = await supabase.from('faqs').delete().eq('id', id);

  if (error) {
    console.error('[admin/faqs] Gagal menghapus FAQ:', error);
    return { success: false, error: error.message };
  }

  revalidatePath('/admin/faq');
  revalidatePath('/');

  return { success: true };
}

export async function toggleFaqActive(id: string, isActive: boolean): Promise<FaqActionResult> {
  const supabase = await createClient();
  await verifyAdmin(supabase);

  const { error } = await supabase
    .from('faqs')
    .update({ is_active: isActive })
    .eq('id', id);

  if (error) {
    console.error('[admin/faqs] Gagal toggle status:', error);
    return { success: false, error: error.message };
  }

  revalidatePath('/admin/faq');
  revalidatePath('/');

  return { success: true };
}

export async function updateFaqSortOrder(updates: { id: string; sort_order: number }[]): Promise<FaqActionResult> {
  const supabase = await createClient();
  await verifyAdmin(supabase);

  const upserts = updates.map((u) => ({
    id: u.id,
    sort_order: u.sort_order,
  }));

  const { error } = await supabase.from('faqs').upsert(upserts, { onConflict: 'id' });

  if (error) {
    console.error('[admin/faqs] Gagal update urutan:', error);
    return { success: false, error: error.message };
  }

  revalidatePath('/admin/faq');
  revalidatePath('/');

  return { success: true };
}