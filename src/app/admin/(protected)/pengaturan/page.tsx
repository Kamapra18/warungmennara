import { createClient } from '@/lib/supabase/server';
import SettingsForm from './SettingsForm';

export const metadata = {
  title: 'Pengaturan | Admin Warung Mennara',
  robots: 'noindex, nofollow',
};

export default async function PengaturanPage() {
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

  const { data: settings, error } = await supabase
    .from('site_settings')
    .select('key, value, label, type, group_name, sort_order')
    .order('group_name', { ascending: true })
    .order('sort_order', { ascending: true });

  if (error) {
    console.error('[admin/pengaturan] Gagal mengambil pengaturan:', error);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <SettingsForm initialSettings={settings ?? []} />
    </div>
  );
}