export interface Coordinates {
  lat: number;
  lng: number;
}

export interface ParseResult {
  valid: boolean;
  coords?: Coordinates;
  error?: string;
  formatted?: string;
}

const SHORT_URL_PATTERNS = [/maps\.app\.goo\.gl/i, /goo\.gl\/maps/i];
const IFRAME_PATTERN = /<iframe/i;

export function parseCoordinates(input: string): ParseResult {
  const trimmed = input.trim();

  if (!trimmed) {
    return { valid: true, coords: undefined, formatted: '' };
  }

  if (SHORT_URL_PATTERNS.some((p) => p.test(trimmed))) {
    return {
      valid: false,
      error: 'Tautan pendek tidak didukung. Buka tautannya di Google Maps, lalu salin angka koordinatnya.',
    };
  }

  if (IFRAME_PATTERN.test(trimmed)) {
    return {
      valid: false,
      error: 'Kode sematan tidak bisa dipakai di kolom ini. Salin angka koordinat saja.',
    };
  }

  const coordMatch = trimmed.match(/^([+-]?\d+(?:\.\d+)?),\s*([+-]?\d+(?:\.\d+)?)$/);

  if (!coordMatch) {
    return {
      valid: false,
      error: 'Koordinat tidak valid. Contoh format: -8.643752, 115.187412.',
    };
  }

  const lat = parseFloat(coordMatch[1]);
  const lng = parseFloat(coordMatch[2]);

  const latInRange = lat >= -90 && lat <= 90;
  const lngInRange = lng >= -180 && lng <= 180;

  if (!latInRange && lngInRange) {
    return {
      valid: false,
      error: 'Urutannya sepertinya terbalik. Tulis lintang dulu, lalu bujur. Contoh: -8.643752, 115.187412.',
    };
  }

  if (!latInRange || !lngInRange) {
    return {
      valid: false,
      error: 'Koordinat tidak valid. Contoh format: -8.643752, 115.187412.',
    };
  }

  const formatted = formatCoordinates(lat, lng);

  return {
    valid: true,
    coords: { lat, lng },
    formatted,
  };
}

export function formatCoordinates(lat: number, lng: number): string {
  return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
}

export function buildEmbedUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps?q=${lat},${lng}&z=16&output=embed`;
}

export function buildMapsSearchUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

export function buildMapsSearchUrlFromAddress(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}