export type SiteSettingType = 'text' | 'textarea' | 'image' | 'url';

export interface SiteSetting {
  key: string;
  value: string | null;
  label: string | null;
  type: SiteSettingType;
  group_name: string;
  sort_order: number;
  updated_at: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  thumbnail_url: string | null;
  price_min: number | null;
  price_max: number | null;
  size_label: string | null;
  description: string | null;
  card_note: string | null;
  wa_message: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  alt: string | null;
  sort_order: number;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  name: string;
  price: number | null;
  sort_order: number;
}

export interface Testimonial {
  id: string;
  image_url: string;
  caption: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export type FaqCategory = 'Produk' | 'Pengiriman' | 'Pembayaran';

export interface Faq {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  is_active: boolean;
  sort_order: number;
}

export interface ProductWithRelations extends Product {
  product_images: ProductImage[];
  product_variants: ProductVariant[];
}

export type SiteSettings = Record<string, string>;

export type FaqGroups = Record<FaqCategory, Faq[]>;
