import { buildWaLink } from '@/lib/buildWaLink';
import { formatRupiah } from '@/lib/formatRupiah';
import type { Product, ProductVariant, ProductWithRelations } from '@/lib/types';

export interface ProductGalleryImage {
  src: string;
  alt: string;
}

export function getProductNumericPriceLabel(product: Product): string | null {
  const min = product.price_min;
  const max = product.price_max;

  if (min != null && max != null && max > min) {
    return `${formatRupiah(min)} - ${formatRupiah(max)}`;
  }

  if (min != null) {
    return formatRupiah(min);
  }

  if (max != null) {
    return formatRupiah(max);
  }

  return null;
}

export function getProductPriceLabel(product: Product): string | null {
  return getProductNumericPriceLabel(product) ?? product.card_note?.trim() ?? null;
}

export function getVariantPriceLabel(variant: ProductVariant | null): string | null {
  if (!variant || variant.price == null) {
    return null;
  }

  return formatRupiah(variant.price);
}

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return 'WM';
  }

  return words
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');
}

export function getProductGallery(product: ProductWithRelations): ProductGalleryImage[] {
  const images = product.product_images.map((image) => ({
    src: image.image_url,
    alt: image.alt?.trim() || product.name,
  }));

  if (images.length > 0) {
    return images;
  }

  if (product.thumbnail_url) {
    return [{ src: product.thumbnail_url, alt: product.name }];
  }

  return [];
}

export function buildProductWaMessage({
  product,
  template,
  variant,
}: {
  product: ProductWithRelations;
  template: string;
  variant: ProductVariant | null;
}): string {
  const base = (product.wa_message?.trim() || template.trim() || `Halo, saya mau pesan ${product.name}`).replace(
    /\{nama_produk\}/g,
    product.name,
  );

  return variant ? `${base} (Varian: ${variant.name})` : base;
}

export function buildProductWaHref({
  product,
  template,
  variant,
  waNumber,
}: {
  product: ProductWithRelations;
  template: string;
  variant: ProductVariant | null;
  waNumber: string;
}): string | null {
  if (!waNumber.replace(/\D/g, '').replace(/^0+/, '')) {
    return null;
  }

  return buildWaLink(
    waNumber,
    buildProductWaMessage({ product, template, variant }),
  );
}
