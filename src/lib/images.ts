const SUPABASE_STORAGE_PATH = "/storage/v1/object/public/";

export function isSupabaseStorageUrl(src: string | null | undefined): boolean {
  if (!src || src.startsWith("/")) {
    return false;
  }

  try {
    return new URL(src).pathname.startsWith(SUPABASE_STORAGE_PATH);
  } catch {
    return false;
  }
}
