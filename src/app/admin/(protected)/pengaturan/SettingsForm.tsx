'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { saveSiteSettings } from '@/app/admin/pengaturan/actions';
import { uploadImage, deleteImage, type UploadFolder } from '@/lib/upload';
import { parseCoordinates, buildEmbedUrl, buildMapsSearchUrl } from '@/lib/maps';
import { isSupabaseStorageUrl } from '@/lib/images';
import Image from 'next/image';

function buildEmbedUrlFromAddress(address: string): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(address)}&z=16&output=embed`;
}

function buildMapsSearchUrlFromAddress(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

interface SiteSetting {
  key: string;
  value: string | null;
  label: string | null;
  type: 'text' | 'textarea' | 'image' | 'url' | 'map_coordinates';
  group_name: string;
  sort_order: number;
}

interface SettingsFormProps {
  initialSettings: SiteSetting[];
}

const GROUP_ORDER = [
  'Hero',
  'Branding',
  'Menu',
  'Testimoni',
  'FAQ',
  'Kontak',
  'Sosmed',
  'Footer',
];

const IMAGE_FOLDER_MAP: Record<string, UploadFolder> = {
  hero_image_url: 'site',
  logo_url: 'site',
};

const WA_NUMBER_KEY = 'wa_number';

export default function SettingsForm({ initialSettings }: SettingsFormProps) {
  const router = useRouter();
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [saveMessage, setSaveMessage] = useState('');
  const [imagePreviews, setImagePreviews] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState<Record<string, boolean>>({});
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const fileInputRefs = useRef<Record<string, HTMLInputElement>>({});
  const previousImageUrls = useRef<Record<string, string>>({});
  const [mapPreviewUrl, setMapPreviewUrl] = useState<string>('');
  const [mapPreviewError, setMapPreviewError] = useState<string | null>(null);
  const mapDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const mapAddressRef = useRef<string>('');

  const updateMapPreview = useCallback((value: string) => {
    if (mapDebounceRef.current) {
      clearTimeout(mapDebounceRef.current);
    }
    mapDebounceRef.current = setTimeout(() => {
      const result = parseCoordinates(value);
      if (result.valid && result.coords) {
        setMapPreviewUrl(buildEmbedUrl(result.coords.lat, result.coords.lng));
        setMapPreviewError(null);
      } else if (!value.trim()) {
        const address = mapAddressRef.current;
        if (address) {
          setMapPreviewUrl(buildEmbedUrlFromAddress(address));
        } else {
          setMapPreviewUrl('');
        }
        setMapPreviewError(null);
      } else {
        setMapPreviewUrl('');
        setMapPreviewError(result.error ?? 'Koordinat tidak valid');
      }
    }, 600);
  }, []);

  useEffect(() => {
    return () => {
      if (mapDebounceRef.current) {
        clearTimeout(mapDebounceRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const initial: Record<string, string> = {};
    const previews: Record<string, string> = {};
    const previous: Record<string, string> = {};

    initialSettings.forEach((s) => {
      const value = s.value ?? '';
      initial[s.key] = value;
      if (s.type === 'image' && value) {
        previews[s.key] = value;
        previous[s.key] = value;
      }
    });

    setSettings(initial);
    setImagePreviews(previews);
    previousImageUrls.current = previous;

    // Initialize map preview with existing value
    const mapValue = initial['map_coordinates'] ?? '';
    if (mapValue) {
      updateMapPreview(mapValue);
    }

    // Track address field for fallback preview
    const addressValue = initial['address'] ?? '';
    mapAddressRef.current = addressValue;
  }, [initialSettings, updateMapPreview]);

  const handleChange = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[key];
      return newErrors;
    });

    // Track address field for fallback preview
    if (key === 'address') {
      mapAddressRef.current = value;
      // If map_coordinates is empty, update preview
      if (!settings['map_coordinates']?.trim()) {
        updateMapPreview('');
      }
    }

    // Trigger map preview update for map_coordinates field
    if (key === 'map_coordinates') {
      updateMapPreview(value);
    }
  };

  const validateField = (key: string, value: string): string | null => {
    const setting = initialSettings.find((s) => s.key === key);
    if (!setting) return null;

    if (setting.type === 'url' && value) {
      try {
        const url = new URL(value);
        if (url.protocol !== 'http:' && url.protocol !== 'https:') {
          return 'URL harus menggunakan protokol http:// atau https://';
        }
      } catch {
        return 'Format URL tidak valid';
      }
    }

    if (key === WA_NUMBER_KEY && value) {
      if (!/^\d+$/.test(value)) {
        return 'Nomor WhatsApp hanya boleh berisi angka';
      }
      if (!value.startsWith('62')) {
        return 'Format nomor WhatsApp: 62xxxxxxxxxx (contoh: 628123456789)';
      }
    }

    if (key === 'map_coordinates' && value) {
      const result = parseCoordinates(value);
      if (!result.valid) {
        return result.error ?? 'Koordinat tidak valid';
      }
    }

    return null;
  };

  const handleBlur = (key: string) => {
    const error = validateField(key, settings[key]);
    if (error) {
      setErrors((prev) => ({ ...prev, [key]: error }));
    }
  };

  const handleImageSelect = async (key: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const folder = IMAGE_FOLDER_MAP[key] || 'site';
    const maxSizeKB = folder === 'testimonials' ? 150 : 200;

    setUploading((prev) => ({ ...prev, [key]: true }));
    setUploadProgress((prev) => ({ ...prev, [key]: 0 }));

    try {
      const result = await uploadImage(file, {
        folder,
        maxSizeKB,
        onProgress: (progress) => {
          setUploadProgress((prev) => ({ ...prev, [key]: progress }));
        },
      });

      setImagePreviews((prev) => ({ ...prev, [key]: result.url }));
      handleChange(key, result.url);
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[key];
        return newErrors;
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Upload gagal';
      setErrors((prev) => ({ ...prev, [key]: message }));
    } finally {
      setUploading((prev) => ({ ...prev, [key]: false }));
      setUploadProgress((prev) => ({ ...prev, [key]: 0 }));
      if (fileInputRefs.current[key]) {
        fileInputRefs.current[key].value = '';
      }
    }
  };

  const handleRemoveImage = (key: string) => {
    handleChange(key, '');
    setImagePreviews((prev) => {
      const newPreviews = { ...prev };
      delete newPreviews[key];
      return newPreviews;
    });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaveStatus('idle');
    setSaveMessage('');

    let hasError = false;
    const newErrors: Record<string, string> = {};

    Object.entries(settings).forEach(([key, value]) => {
      const error = validateField(key, value);
      if (error) {
        newErrors[key] = error;
        hasError = true;
      }
    });

    if (hasError) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);

    const settingsArray = Object.entries(settings).map(([key, value]) => ({
      key,
      value,
    }));

    const result = await saveSiteSettings(settingsArray);

    setLoading(false);

    if (result.success) {
      setSaveStatus('success');
      setSaveMessage('Pengaturan berhasil disimpan');

      Object.keys(previousImageUrls.current).forEach((key) => {
        const oldUrl = previousImageUrls.current[key];
        const newUrl = settings[key];
        if (oldUrl && oldUrl !== newUrl && oldUrl.startsWith('http')) {
          deleteImage(oldUrl).catch(console.error);
        }
      });

      previousImageUrls.current = { ...settings };
      setTimeout(() => setSaveStatus('idle'), 3000);
    } else {
      setSaveStatus('error');
      setSaveMessage(result.error || 'Gagal menyimpan pengaturan');
    }
  };

  const groupedSettings = initialSettings.reduce<Record<string, SiteSetting[]>>(
    (acc, setting) => {
      const group = setting.group_name || 'Umum';
      if (!acc[group]) acc[group] = [];
      acc[group].push(setting);
      return acc;
    },
    {}
  );

  const sortedGroups = GROUP_ORDER.filter((g) => groupedSettings[g]).concat(
    Object.keys(groupedSettings).filter((g) => !GROUP_ORDER.includes(g))
  );

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Pengaturan Situs</h1>
        <p className="mt-1 text-gray-600">
          Kelola konfigurasi website Warung Mennara. Perubahan akan langsung berlaku setelah disimpan.
        </p>
      </div>

      {saveStatus !== 'idle' && (
        <div
          className={`mb-6 p-4 rounded-md text-sm ${
            saveStatus === 'success'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
          role="alert"
        >
          {saveMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8" noValidate>
        {sortedGroups.map((groupName) => {
          const groupSettings = groupedSettings[groupName];
          return (
            <fieldset key={groupName} className="bg-white border border-gray-200 rounded-lg p-6">
              <legend className="text-lg font-semibold text-gray-900 mb-4">
                {groupName}
              </legend>
              <div className="space-y-5">
                {groupSettings.map((setting) => (
                  <SettingField
                    key={setting.key}
                    setting={setting}
                    value={settings[setting.key] ?? ''}
                    error={errors[setting.key]}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    onImageSelect={handleImageSelect}
                    onRemoveImage={handleRemoveImage}
                    preview={imagePreviews[setting.key]}
                    uploading={uploading[setting.key]}
                    uploadProgress={uploadProgress[setting.key]}
                    fileInputRef={(ref) => {
                      fileInputRefs.current[setting.key] = ref!;
                    }}
                    mapPreviewUrl={setting.key === 'map_coordinates' ? mapPreviewUrl : undefined}
                    mapPreviewError={setting.key === 'map_coordinates' ? mapPreviewError : undefined}
                    allSettings={settings}
                    mapAddressRef={mapAddressRef}
                  />
                ))}
              </div>
            </fieldset>
          );
        })}

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={() => router.refresh()}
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
            {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </form>
    </div>
  );
}

interface SettingFieldProps {
  setting: SiteSetting;
  value: string;
  error?: string;
  onChange: (key: string, value: string) => void;
  onBlur: (key: string) => void;
  onImageSelect: (key: string, event: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveImage: (key: string) => void;
  preview?: string;
  uploading?: boolean;
  uploadProgress?: number;
  fileInputRef: (ref: HTMLInputElement | null) => void;
  mapPreviewUrl?: string;
  mapPreviewError?: string | null;
  allSettings?: Record<string, string>;
  mapAddressRef?: React.RefObject<string>;
}

function SettingField({
  setting,
  value,
  error,
  onChange,
  onBlur,
  onImageSelect,
  onRemoveImage,
  preview,
  uploading,
  uploadProgress,
  fileInputRef,
  mapPreviewUrl,
  mapPreviewError,
  allSettings,
  mapAddressRef,
}: SettingFieldProps) {
  const { key, label, type } = setting;

  const renderInput = () => {
    switch (type) {
      case 'textarea':
        return (
          <textarea
            id={key}
            name={key}
            value={value}
            onChange={(e) => onChange(key, e.target.value)}
            onBlur={() => onBlur(key)}
            className={`w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              error ? 'border-red-300 text-red-900 placeholder-red-300' : 'border-gray-300'
            }`}
            rows={3}
            placeholder={label ?? ''}
          />
        );
      case 'image':
        return (
          <div className="space-y-3">
            {preview && (
              <div className="relative w-full max-w-xs aspect-video">
                <Image
                  src={preview}
                  alt={`Preview ${label}`}
                  fill
                  unoptimized={isSupabaseStorageUrl(preview)}
                  className="object-cover rounded-md border border-gray-200"
                  sizes="320px"
                />
                {uploading && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-md">
                    <div className="text-center text-white">
                      <div className="text-sm font-medium">Mengupload...</div>
                      <div className="mt-1 h-2 w-full max-w-xs bg-white/20 rounded-full overflow-hidden mx-auto">
                        <div
                          className="h-full bg-blue-400 transition-all"
                          style={{ width: `${uploadProgress ?? 0}%` }}
                        />
                      </div>
                      <div className="mt-1 text-xs">{Math.round(uploadProgress ?? 0)}%</div>
                    </div>
                  </div>
                )}
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={(e) => onImageSelect(key, e)}
              disabled={uploading}
              className="sr-only"
              id={`${key}-file`}
            />
            <label
              htmlFor={`${key}-file`}
              className={`w-full px-4 py-3 border rounded-md text-center cursor-pointer transition-colors ${
                uploading
                  ? 'border-gray-200 bg-gray-50 cursor-not-allowed'
                  : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
              }`}
            >
              {uploading ? 'Mengupload...' : preview ? 'Ganti Gambar' : 'Pilih Gambar'}
            </label>
            {preview && (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => onImageSelect(key, { currentTarget: { files: [] } } as unknown as React.ChangeEvent<HTMLInputElement>)}
                  disabled={uploading}
                  className="flex-1 px-4 py-3 text-sm font-medium text-blue-600 bg-white border border-blue-300 rounded-md hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 min-h-[44px]"
                >
                  Ganti Gambar
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveImage(key)}
                  disabled={uploading}
                  className="flex-1 px-4 py-3 text-sm font-medium text-red-600 border border-red-300 rounded-md hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 min-h-[44px]"
                >
                  Hapus Gambar
                </button>
              </div>
            )}
            {setting.key === 'hero_image_url' && !preview && (
              <p className="text-xs text-gray-500">
                Fallback: /menu/hero3.png
              </p>
            )}
            {setting.key === 'logo_url' && !preview && (
              <p className="text-xs text-gray-500">
                Fallback: /Logo_Mennara_Fiks.png
              </p>
            )}
          </div>
        );
      case 'url':
        return (
          <div className="space-y-1">
            <input
              type="url"
              id={key}
              name={key}
              value={value}
              onChange={(e) => onChange(key, e.target.value)}
              onBlur={() => onBlur(key)}
              className={`w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                error ? 'border-red-300 text-red-900 placeholder-red-300' : 'border-gray-300'
              }`}
              placeholder={`https://example.com/${label?.toLowerCase()}`}
            />
            <p className="text-xs text-gray-500">Format: https://...</p>
          </div>
        );
      case 'map_coordinates':
        return (
          <div className="space-y-3">
            <input
              type="text"
              id={key}
              name={key}
              value={value}
              onChange={(e) => onChange(key, e.target.value)}
              onBlur={() => onBlur(key)}
              className={`w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                error ? 'border-red-300 text-red-900 placeholder-red-300' : 'border-gray-300'
              }`}
              placeholder="-8.643752, 115.187412"
              aria-invalid={!!error}
              aria-describedby={error ? `${key}-error` : undefined}
            />
            <div className="space-y-2 text-xs text-gray-600">
              <p>
                Isi dengan koordinat lokasi usaha, format: lintang, bujur. Contoh: -8.643752, 115.187412 (angka pertama adalah lintang, angka kedua adalah bujur).
              </p>
              <ol className="list-decimal list-inside space-y-1 pl-2">
                <li>Buka Google Maps dan cari lokasi usaha.</li>
                <li>Klik kanan pada titik lokasi di peta (di HP: tekan lama).</li>
                <li>Klik angka koordinat paling atas untuk menyalinnya.</li>
                <li>Tempel di kolom ini, lalu klik Simpan.</li>
              </ol>
              <p>
                Boleh juga menempel tautan Google Maps yang panjang. Tautan pendek (maps.app.goo.gl) dan kode sematan (iframe) tidak bisa dipakai. Kosongkan kolom ini jika ingin peta mengikuti alamat.
              </p>
            </div>
            {mapPreviewUrl && (
              <div className="space-y-2">
                <iframe
                  src={mapPreviewUrl}
                  width="100%"
                  height={220}
                  style={{ border: 0 }}
                  loading="lazy"
                  title={`Pratinjau peta untuk ${label}`}
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                />
                {mapPreviewError ? null : (
                  <div className="flex items-center gap-2">
                    {allSettings && allSettings[key] && (() => {
                      const result = parseCoordinates(allSettings[key]);
                      if (result.valid && result.coords) {
                        return (
                          <a
                            href={buildMapsSearchUrl(result.coords.lat, result.coords.lng)}
                            target="_blank"
                            rel="noopener"
                            className="text-sm text-blue-600 hover:text-blue-700 underline"
                          >
                            Buka di Google Maps
                          </a>
                        );
                      }
                      return null;
                    })()}
                    {!value.trim() && mapAddressRef?.current && (
                      <a
                        href={buildMapsSearchUrlFromAddress(mapAddressRef.current)}
                        target="_blank"
                        rel="noopener"
                        className="text-sm text-blue-600 hover:text-blue-700 underline"
                      >
                        Buka di Google Maps (berdasarkan alamat)
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}
            {!mapPreviewUrl && !value.trim() && mapAddressRef?.current && (
              <div className="space-y-2">
                <iframe
                  src={buildEmbedUrlFromAddress(mapAddressRef.current)}
                  width="100%"
                  height={220}
                  style={{ border: 0 }}
                  loading="lazy"
                  title={`Pratinjau peta berdasarkan alamat untuk ${label}`}
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <a
                  href={buildMapsSearchUrlFromAddress(mapAddressRef.current)}
                  target="_blank"
                  rel="noopener"
                  className="text-sm text-blue-600 hover:text-blue-700 underline"
                >
                  Buka di Google Maps (berdasarkan alamat)
                </a>
              </div>
            )}
            {error && <p id={`${key}-error`} className="text-sm text-red-600" role="alert">{error}</p>}
          </div>
        );
      default:
        return (
          <input
            type="text"
            id={key}
            name={key}
            value={value}
            onChange={(e) => onChange(key, e.target.value)}
            onBlur={() => onBlur(key)}
            className={`w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              error ? 'border-red-300 text-red-900 placeholder-red-300' : 'border-gray-300'
            }`}
            placeholder={label ?? ''}
            {...(key === WA_NUMBER_KEY && {
              placeholder: '628123456789',
            })}
          />
        );
    }
  };

  return (
    <div className="space-y-1">
      <label
        htmlFor={key}
        className="block text-sm font-medium text-gray-700"
      >
        {label}
      </label>
      {renderInput()}
      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      {type === 'text' && key === WA_NUMBER_KEY && !error && (
        <p className="text-xs text-gray-500">Format: 62xxxxxxxxxx (tanpa + dan spasi)</p>
      )}
    </div>
  );
}