import { createClient } from '@/lib/supabase/server';
import FaqContent from './FaqContent';

export const metadata = {
  title: 'Kelola FAQ | Admin Warung Mennara',
  robots: 'noindex, nofollow',
};

export default async function FaqPage() {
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

  const { data: faqs, error } = await supabase
    .from('faqs')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[admin/faq] Gagal mengambil FAQ:', error);
  }

  return <FaqContent initialFaqs={faqs ?? []} />;
}