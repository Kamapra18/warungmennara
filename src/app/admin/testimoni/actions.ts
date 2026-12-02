'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { Testimonial } from '@/lib/types';

export interface TestimonialFormData {
  image_url: string;
  caption: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface TestimonialActionResult {
  success: boolean;
  testimonial?: Testimonial;
  error?: string;
}

export interface TestimonialsListResult {
  testimonials: Testimonial[];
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

export async function getAdminTestimonials(): Promise<TestimonialsListResult> {
  const supabase = await createClient();
  await verifyAdmin(supabase);

  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[admin/testimonials] Gagal mengambil testimoni:', error);
    return { testimonials: [], error: error.message };
  }

  return { testimonials: data as Testimonial[] };
}

export async function createTestimonial(formData: TestimonialFormData): Promise<TestimonialActionResult> {
  const supabase = await createClient();
  await verifyAdmin(supabase);

  if (!formData.image_url) {
    return { success: false, error: 'Gambar wajib diisi' };
  }

  const { data: testimonial, error } = await supabase
    .from('testimonials')
    .insert({
      image_url: formData.image_url,
      caption: formData.caption,
      is_active: formData.is_active,
      sort_order: formData.sort_order,
      created_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    console.error('[admin/testimonials] Gagal membuat testimoni:', error);
    return { success: false, error: error.message };
  }

  revalidatePath('/admin/testimoni');
  revalidatePath('/');

  return { success: true, testimonial };
}

export async function updateTestimonial(id: string, formData: TestimonialFormData): Promise<TestimonialActionResult> {
  const supabase = await createClient();
  await verifyAdmin(supabase);

  if (!formData.image_url) {
    return { success: false, error: 'Gambar wajib diisi' };
  }

  const { data: testimonial, error } = await supabase
    .from('testimonials')
    .update({
      image_url: formData.image_url,
      caption: formData.caption,
      is_active: formData.is_active,
      sort_order: formData.sort_order,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('[admin/testimonials] Gagal mengupdate testimoni:', error);
    return { success: false, error: error.message };
  }

  revalidatePath('/admin/testimoni');
  revalidatePath('/');

  return { success: true, testimonial };
}

export async function deleteTestimonial(id: string, imageUrl: string): Promise<TestimonialActionResult> {
  const supabase = await createClient();
  await verifyAdmin(supabase);

  const { error } = await supabase.from('testimonials').delete().eq('id', id);

  if (error) {
    console.error('[admin/testimonials] Gagal menghapus testimoni:', error);
    return { success: false, error: error.message };
  }

  // Delete image from storage
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (supabaseUrl && anonKey && imageUrl) {
      const urlObj = new URL(imageUrl);
      const pathMatch = urlObj.pathname.match(/\/storage\/v1\/object\/public\/media\/(.+)/);
      if (pathMatch) {
        const path = pathMatch[1];
        await fetch(`${supabaseUrl}/storage/v1/object/media/${path}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${anonKey}` },
        });
      }
    }
  } catch (e) {
    console.warn('[admin/testimonials] Gagal hapus file storage:', e);
  }

  revalidatePath('/admin/testimoni');
  revalidatePath('/');

  return { success: true };
}

export async function toggleTestimonialActive(id: string, isActive: boolean): Promise<TestimonialActionResult> {
  const supabase = await createClient();
  await verifyAdmin(supabase);

  const { error } = await supabase
    .from('testimonials')
    .update({ is_active: isActive })
    .eq('id', id);

  if (error) {
    console.error('[admin/testimonials] Gagal toggle status:', error);
    return { success: false, error: error.message };
  }

  revalidatePath('/admin/testimoni');
  revalidatePath('/');

  return { success: true };
}

export async function updateTestimonialSortOrder(updates: { id: string; sort_order: number }[]): Promise<TestimonialActionResult> {
  const supabase = await createClient();
  await verifyAdmin(supabase);

  const upserts = updates.map((u) => ({
    id: u.id,
    sort_order: u.sort_order,
  }));

  const { error } = await supabase.from('testimonials').upsert(upserts, { onConflict: 'id' });

  if (error) {
    console.error('[admin/testimonials] Gagal update urutan:', error);
    return { success: false, error: error.message };
  }

  revalidatePath('/admin/testimoni');
  revalidatePath('/');

  return { success: true };
}