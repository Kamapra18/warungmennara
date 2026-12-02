'use client';

import imageCompression from 'browser-image-compression';

export type UploadFolder = 'site' | 'products' | 'testimonials';

export interface UploadResult {
  url: string;
  path: string;
}

export interface UploadOptions {
  folder: UploadFolder;
  maxSizeKB?: number;
  onProgress?: (progress: number) => void;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;

function getSupabaseUrl(): string {
  if (!SUPABASE_URL) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL belum dikonfigurasi');
  }
  return SUPABASE_URL;
}

function isValidFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Format file tidak didukung. Gunakan JPG, PNG, atau WebP.',
    };
  }
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: 'Ukuran file melebihi batas maksimal 10 MB.',
    };
  }
  return { valid: true };
}

function generateUniqueFileName(folder: UploadFolder, originalName: string): string {
  const ext = 'webp';
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 10);
  const safeName = originalName
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9-_]/g, '')
    .substring(0, 50);
  return `${folder}/${timestamp}-${random}-${safeName}.${ext}`;
}

function isSupabaseStorageUrl(url: string): boolean {
  try {
    const supabaseUrl = getSupabaseUrl();
    const urlObj = new URL(url);
    const supabaseUrlObj = new URL(supabaseUrl);
    return (
      urlObj.hostname === supabaseUrlObj.hostname &&
      urlObj.pathname.startsWith('/storage/v1/object/public/media/')
    );
  } catch {
    return false;
  }
}

function extractStoragePathFromUrl(url: string): string | null {
  try {
    const urlObj = new URL(url);
    const pathMatch = urlObj.pathname.match(/\/storage\/v1\/object\/public\/media\/(.+)/);
    return pathMatch ? pathMatch[1] : null;
  } catch {
    return null;
  }
}

export async function compressImage(
  file: File,
  maxSizeKB: number
): Promise<{ file: File; originalSize: number; compressedSize: number }> {
  const originalSize = file.size;
  const targetSizeBytes = maxSizeKB * 1024;

  const options = {
    maxSizeMB: maxSizeKB / 1024,
    maxWidthOrHeight: 1920,
    useWebWorker: true,
    fileType: 'image/webp',
    initialQuality: 0.8,
  };

  let compressedFile = await imageCompression(file, options);
  let compressedSize = compressedFile.size;
  let quality = 0.8;
  let attempts = 0;
  const maxAttempts = 5;

  while (compressedSize > targetSizeBytes && attempts < maxAttempts) {
    quality = Math.max(0.1, quality - 0.15);
    compressedFile = await imageCompression(file, {
      ...options,
      initialQuality: quality,
    });
    compressedSize = compressedFile.size;
    attempts++;
  }

  if (compressedSize > targetSizeBytes) {
    console.warn(
      `[upload] Kompresi tidak mencapai target ${maxSizeKB}KB. Ukuran hasil: ${Math.round(
        compressedSize / 1024
      )}KB (target: ${maxSizeKB}KB)`
    );
  }

  return {
    file: compressedFile,
    originalSize,
    compressedSize,
  };
}

export async function uploadImage(
  file: File,
  options: UploadOptions
): Promise<UploadResult> {
  const validation = isValidFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const { folder, maxSizeKB = 200, onProgress } = options;

  onProgress?.(10);

  const { file: compressedFile } = await compressImage(file, maxSizeKB);
  onProgress?.(50);

  const fileName = generateUniqueFileName(folder, file.name);
  const supabaseUrl = getSupabaseUrl();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!anonKey) {
    throw new Error('NEXT_PUBLIC_SUPABASE_ANON_KEY belum dikonfigurasi');
  }

  const formData = new FormData();
  formData.append('file', compressedFile);

  const uploadUrl = `${supabaseUrl}/storage/v1/object/media/${fileName}`;

  const response = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${anonKey}`,
    },
    body: formData,
  });

  onProgress?.(80);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      `Upload gagal: ${errorData.message || response.statusText}`
    );
  }

  onProgress?.(100);

  const publicUrl = `${supabaseUrl}/storage/v1/object/public/media/${fileName}`;

  return {
    url: publicUrl,
    path: fileName,
  };
}

export async function deleteImage(url: string): Promise<void> {
  if (!isSupabaseStorageUrl(url)) {
    console.log('[upload] Melewati hapus file non-Supabase:', url);
    return;
  }

  const path = extractStoragePathFromUrl(url);
  if (!path) {
    console.warn('[upload] Tidak bisa ekstrak path dari URL:', url);
    return;
  }

  const supabaseUrl = getSupabaseUrl();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!anonKey) {
    throw new Error('NEXT_PUBLIC_SUPABASE_ANON_KEY belum dikonfigurasi');
  }

  const deleteUrl = `${supabaseUrl}/storage/v1/object/media/${path}`;

  const response = await fetch(deleteUrl, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${anonKey}`,
    },
  });

  if (!response.ok) {
    console.warn('[upload] Gagal menghapus file:', await response.text());
  }
}