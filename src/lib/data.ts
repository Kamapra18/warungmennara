import type { SupabaseClient } from '@supabase/supabase-js';

import { createPublicClient } from './supabase/public';
import type {
  Faq,
  FaqCategory,
  FaqGroups,
  ProductWithRelations,
  SiteSetting,
  SiteSettings,
  Testimonial,
} from './types';

const FAQ_CATEGORIES: FaqCategory[] = ['Produk', 'Pengiriman', 'Pembayaran'];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  hero_title: 'Lezatnya momen hangat, tanpa repot di dapur',
  hero_subtitle:
    'Untuk kamu yang super sibuk, tapi tetap ingin sajikan makanan nikmat untuk keluarga tercinta',
  hero_image_url: '/menu/hero3.png',
  logo_url: '/Logo_Mennara_Fiks.png',
  menu_title: 'Menu cepat, enak, dan praktis',
  menu_subtitle: 'Klik salah satu menu untuk melihat detail dan melakukan pemesanan',
  testimonial_title: 'Apa kata mereka?',
  faq_title: 'FAQ',
  contact_title: 'Get in touch',
  address:
    'Jl. Batur Sari II No.61, Padangsambian Kaja, Kec. Denpasar Barat, Kota Denpasar, Bali 80118',
  phone: '0812-3773-5005',
  wa_message_template: 'Halo, saya mau pesan {nama_produk}',
  wa_number: '6281237735005',
  email: 'warung.men.nara2024@gmail.com',
  instagram_url: '',
  tiktok_url: '',
  facebook_url: '',
  footer_text: '© 2025 Warung Mennara',
};

function warn(scope: string, error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  console.warn(`[data] ${scope} gagal: ${message}`);
}

function getClient(): SupabaseClient | null {
  const client = createPublicClient();
  if (!client) {
    warn(
      'Supabase',
      'NEXT_PUBLIC_SUPABASE_URL atau NEXT_PUBLIC_SUPABASE_ANON_KEY belum diisi, memakai fallback.',
    );
  }
  return client;
}

function sortByOrder<T extends { sort_order: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.sort_order - b.sort_order);
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const client = getClient();
  if (!client) {
    return { ...DEFAULT_SITE_SETTINGS };
  }

  const { data, error } = await client.from('site_settings').select('key, value');
  if (error) {
    warn('getSiteSettings', error);
    return { ...DEFAULT_SITE_SETTINGS };
  }

  const settings: SiteSettings = { ...DEFAULT_SITE_SETTINGS };
  const rows = (data ?? []) as Pick<SiteSetting, 'key' | 'value'>[];

  for (const row of rows) {
    if (typeof row.value === 'string' && row.value.length > 0) {
      settings[row.key] = row.value;
    }
  }

  return settings;
}

export async function getProducts(): Promise<ProductWithRelations[]> {
  const client = getClient();
  if (!client) {
    return [];
  }

  const { data, error } = await client
    .from('products')
    .select('*, product_images(*), product_variants(*)')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });

  if (error) {
    warn('getProducts', error);
    return [];
  }

  const products = (data ?? []) as ProductWithRelations[];

  return products.map((product) => ({
    ...product,
    product_images: sortByOrder(product.product_images ?? []),
    product_variants: sortByOrder(product.product_variants ?? []),
  }));
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const client = getClient();
  if (!client) {
    return [];
  }

  const { data, error } = await client
    .from('testimonials')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });

  if (error) {
    warn('getTestimonials', error);
    return [];
  }

  return (data ?? []) as Testimonial[];
}

export async function getFaqs(): Promise<FaqGroups> {
  const groups: FaqGroups = { Produk: [], Pengiriman: [], Pembayaran: [] };
  const client = getClient();
  if (!client) {
    return groups;
  }

  const { data, error } = await client
    .from('faqs')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });

  if (error) {
    warn('getFaqs', error);
    return groups;
  }

  const faqs = (data ?? []) as Faq[];

  for (const faq of faqs) {
    if (FAQ_CATEGORIES.includes(faq.category)) {
      groups[faq.category].push(faq);
    }
  }

  return groups;
}
