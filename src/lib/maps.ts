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
const UNICODE_MINUS = '\u2212';

function normalizeMinus(input: string): string {
  return input.replace(UNICODE_MINUS, '-');
}

function extractFromUrl(input: string): { lat: number; lng: number } | null {
  // https://www.google.com/maps/@-8.64,115.18,17z
  const atMatch = input.match(/@([+-]?\d+(?:\.\d+)?),\s*([+-]?\d+(?:\.\d+)?)/);
  if (atMatch) {
    return { lat: parseFloat(atMatch[1]), lng: parseFloat(atMatch[2]) };
  }

  // !3d-8.64!4d115.18
  const dirMatch = input.match(/!3d([+-]?\d+(?:\.\d+)?).*!4d([+-]?\d+(?:\.\d+)?)/);
  if (dirMatch) {
    return { lat: parseFloat(dirMatch[1]), lng: parseFloat(dirMatch[2]) };
  }

  // https://www.google.com/maps?q=-8.64,115.18
  const qMatch = input.match(/[?&]q=([^&]+)/);
  if (qMatch) {
    const qVal = decodeURIComponent(qMatch[1]);
    const coordMatch = qVal.match(/^([+-]?\d+(?:\.\d+)?)[,\s]+([+-]?\d+(?:\.\d+)?)$/);
    if (coordMatch) {
      return { lat: parseFloat(coordMatch[1]), lng: parseFloat(coordMatch[2]) };
    }
  }

  return null;
}

export function parseCoordinates(input: string): ParseResult {
  const normalized = normalizeMinus(input);
  const trimmed = normalized.trim();

  if (!trimmed) {
    return { valid: false, error: 'Koordinat tidak boleh kosong.' };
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

  // Try Google Maps URL formats first
  const urlCoords = extractFromUrl(trimmed);
  if (urlCoords) {
    const { lat, lng } = urlCoords;
    if (lat === 0 && lng === 0) {
      return { valid: false, error: 'Koordinat tidak valid.' };
    }
    const latInRange = lat >= -90 && lat <= 90;
    const lngInRange = lng >= -180 && lng <= 180;
    if (!latInRange || !lngInRange) {
      return { valid: false, error: 'Koordinat tidak valid. Contoh format: -8.643752, 115.187412.' };
    }
    const formatted = formatCoordinates(lat, lng);
    return { valid: true, coords: { lat, lng }, formatted };
  }

  // Plain "lat, lng" or "lat lng"
  const coordMatch = trimmed.match(/^([+-]?\d+(?:\.\d+)?)[,\s]+([+-]?\d+(?:\.\d+)?)$/);

  if (!coordMatch) {
    return {
      valid: false,
      error: 'Koordinat tidak valid. Contoh format: -8.643752, 115.187412.',
    };
  }

  const lat = parseFloat(coordMatch[1]);
  const lng = parseFloat(coordMatch[2]);

  if (lat === 0 && lng === 0) {
    return { valid: false, error: 'Koordinat tidak valid.' };
  }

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

export function buildDirectionsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

export function buildEmbedUrlFromAddress(address: string): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
}

export function buildDirectionsUrlFromAddress(address: string): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
}