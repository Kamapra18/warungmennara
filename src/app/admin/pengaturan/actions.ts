'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export interface SiteSettingInput {
  key: string;
  value: string;
}

export interface SaveSettingsResult {
  success: boolean;
  error?: string;
}

export async function saveSiteSettings(
  settings: SiteSettingInput[]
): Promise<SaveSettingsResult> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Tidak terautentikasi' };
  }

  const { data: adminData, error: adminError } = await supabase
    .from('admins')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (adminError || !adminData) {
    return { success: false, error: 'Akses ditolak: bukan admin' };
  }

  const updates = settings.map(({ key, value }) =>
    supabase
      .from('site_settings')
      .upsert(
        { key, value, updated_at: new Date().toISOString() },
        { onConflict: 'key' }
      )
  );

  const results = await Promise.all(updates);
  const errors = results.filter((r) => r.error).map((r) => r.error?.message);

  if (errors.length > 0) {
    return { success: false, error: errors.join(', ') };
  }

  revalidatePath('/');
  return { success: true };
}