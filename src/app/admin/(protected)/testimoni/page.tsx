import { createClient } from '@/lib/supabase/server';
import TestimoniContent from './TestimoniContent';

export const metadata = {
  title: 'Kelola Testimoni | Admin Warung Mennara',
  robots: 'noindex, nofollow',
};

export default async function TestimoniPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: adminData, error: adminError } = await supabase
    .from('admins')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (adminError || !adminData) {
    return null;
  }

  const { data: testimonials, error } = await supabase
    .from('testimonials')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[admin/testimoni] Gagal mengambil testimoni:', error);
  }

  return <TestimoniContent initialTestimonials={testimonials ?? []} />;
}