'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { parseCoordinates } from '@/lib/maps';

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

  // Validate map_coordinates before saving
  const mapSetting = settings.find((s) => s.key === 'map_coordinates');
  if (mapSetting && mapSetting.value.trim()) {
    const result = parseCoordinates(mapSetting.value);
    if (!result.valid) {
      return { success: false, error: result.error ?? 'Koordinat tidak valid' };
    }
  }

  const updates = settings.map(({ key, value }) => {
    let finalValue = value;
    // Format map_coordinates to 6 decimal places for consistency
    if (key === 'map_coordinates' && value.trim()) {
      const result = parseCoordinates(value);
      if (result.valid && result.coords) {
        finalValue = result.formatted ?? value;
      }
    }
    return supabase
      .from('site_settings')
      .upsert(
        { key, value: finalValue, updated_at: new Date().toISOString() },
        { onConflict: 'key' }
      );
  });

  const results = await Promise.all(updates);
  const errors = results.filter((r) => r.error).map((r) => r.error?.message);

  if (errors.length > 0) {
    return { success: false, error: errors.join(', ') };
  }

  revalidatePath('/');
  return { success: true };
}