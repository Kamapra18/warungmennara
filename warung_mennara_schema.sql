-- =====================================================
-- Warung Mennara: skema Supabase
-- Jalankan di Supabase Dashboard > SQL Editor
-- =====================================================

-- ---------- Helper ----------
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------- Admin ----------
-- Isi tabel ini dengan user_id akun klien (dari Authentication > Users)
create table admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);

create or replace function is_admin()
returns boolean language sql security definer stable as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

-- ---------- Site settings (key-value) ----------
-- Contoh key: hero_title, hero_subtitle, hero_image_url, logo_url,
-- wa_number, address, phone, email, instagram_url, tiktok_url, facebook_url,
-- footer_text, seo_title, seo_description
create table site_settings (
  key text primary key,
  value text,
  label text,                 -- label yang tampil di panel admin
  type text default 'text',   -- text | textarea | image | url
  group_name text default 'umum',  -- hero | menu | kontak | sosmed | seo
  sort_order int default 0,
  updated_at timestamptz default now()
);
create trigger trg_site_settings_upd before update on site_settings
  for each row execute function set_updated_at();

-- ---------- Produk ----------
create table products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  thumbnail_url text,
  price_min numeric,
  price_max numeric,          -- isi jika ada rentang harga, kosongkan jika harga tunggal
  size_label text,            -- contoh: 500gr
  description text,
  card_note text,             -- contoh: "Klik untuk lihat varian harga"
  wa_message text,            -- override pesan WhatsApp per produk, kosong = pakai template global
  is_active boolean default true,
  sort_order int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create trigger trg_products_upd before update on products
  for each row execute function set_updated_at();

-- Gambar carousel di modal produk
create table product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  image_url text not null,
  alt text,
  sort_order int default 0
);
create index on product_images (product_id, sort_order);

-- Varian (BBQ, Blackpepper, Teriyaki, dst)
create table product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  name text not null,
  price numeric,              -- opsional, jika varian punya harga sendiri
  sort_order int default 0
);
create index on product_variants (product_id, sort_order);

-- ---------- Testimoni (screenshot chat WhatsApp / ulasan) ----------
create table testimonials (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,    -- screenshot testimoni
  caption text,               -- opsional, contoh: "Pelanggan Denpasar"
  is_active boolean default true,
  sort_order int default 0,
  created_at timestamptz default now()
);

-- ---------- FAQ ----------
create table faqs (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('Produk','Pengiriman','Pembayaran')),
  question text not null,
  answer text not null,
  is_active boolean default true,
  sort_order int default 0
);


-- =====================================================
-- Row Level Security
-- Publik: hanya baca data aktif. Admin: baca dan tulis semua.
-- =====================================================
alter table admins           enable row level security;
alter table site_settings    enable row level security;
alter table products         enable row level security;
alter table product_images   enable row level security;
alter table product_variants enable row level security;
alter table testimonials     enable row level security;
alter table faqs             enable row level security;

create policy "admin baca daftar admin" on admins
  for select using (is_admin());

-- site_settings
create policy "publik baca settings" on site_settings for select using (true);
create policy "admin kelola settings" on site_settings for all
  using (is_admin()) with check (is_admin());

-- products
create policy "publik baca produk aktif" on products
  for select using (is_active or is_admin());
create policy "admin kelola produk" on products for all
  using (is_admin()) with check (is_admin());

-- product_images
create policy "publik baca gambar produk" on product_images for select using (true);
create policy "admin kelola gambar produk" on product_images for all
  using (is_admin()) with check (is_admin());

-- product_variants
create policy "publik baca varian" on product_variants for select using (true);
create policy "admin kelola varian" on product_variants for all
  using (is_admin()) with check (is_admin());

-- testimonials
create policy "publik baca testimoni aktif" on testimonials
  for select using (is_active or is_admin());
create policy "admin kelola testimoni" on testimonials for all
  using (is_admin()) with check (is_admin());

-- faqs
create policy "publik baca faq aktif" on faqs
  for select using (is_active or is_admin());
create policy "admin kelola faq" on faqs for all
  using (is_admin()) with check (is_admin());


-- =====================================================
-- Storage: bucket publik untuk semua gambar
-- =====================================================
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

create policy "publik baca media" on storage.objects
  for select using (bucket_id = 'media');
create policy "admin upload media" on storage.objects
  for insert with check (bucket_id = 'media' and is_admin());
create policy "admin ubah media" on storage.objects
  for update using (bucket_id = 'media' and is_admin());
create policy "admin hapus media" on storage.objects
  for delete using (bucket_id = 'media' and is_admin());

-- =====================================================
-- Seed awal site_settings (nilai bisa diubah klien nanti)
-- =====================================================
insert into site_settings (key, value, label, type, group_name, sort_order) values
  ('hero_title',      'Lezatnya momen hangat, tanpa repot di dapur', 'Judul Hero', 'text', 'hero', 1),
  ('hero_subtitle',   'Untuk kamu yang super sibuk, tapi tetap ingin sajikan makanan nikmat untuk keluarga tercinta', 'Subjudul Hero', 'textarea', 'hero', 2),
  ('hero_image_url',  '', 'Gambar Hero', 'image', 'hero', 3),
  ('logo_url',        '', 'Logo', 'image', 'hero', 4),
  ('menu_title',      'Menu cepat, enak, dan praktis', 'Judul Section Menu', 'text', 'menu', 1),
  ('menu_subtitle',   'Klik salah satu menu untuk melihat detail dan melakukan pemesanan', 'Subjudul Section Menu', 'text', 'menu', 2),
  ('testimonial_title','Apa kata mereka?', 'Judul Testimoni', 'text', 'testimoni', 1),
  ('faq_title',       'FAQ', 'Judul FAQ', 'text', 'faq', 1),
  ('contact_title',   'Get in touch', 'Judul Kontak', 'text', 'kontak', 1),
  ('address',         'Jl. Batur Sari II No.61, Padangsambian Kaja, Kec. Denpasar Bar., Kota Denpasar, Bali', 'Alamat', 'textarea', 'kontak', 2),
  ('phone',           '+62 812-3773-5005', 'No Telp', 'text', 'kontak', 3),
  ('wa_message_template', 'Halo, saya mau pesan {nama_produk}', 'Template pesan WhatsApp (pakai {nama_produk})', 'text', 'kontak', 6),
  ('wa_number',       '6281237735005', 'Nomor WhatsApp (format 62xxx, tanpa + dan spasi)', 'text', 'kontak', 4),
  ('email',           'warung.men.nara2024@gmail.com', 'Email', 'text', 'kontak', 5),
  ('instagram_url',   '', 'Link Instagram', 'url', 'sosmed', 1),
  ('tiktok_url',      '', 'Link TikTok', 'url', 'sosmed', 2),
  ('facebook_url',    '', 'Link Facebook', 'url', 'sosmed', 3),
  ('footer_text',     '© 2025 Warung Mennara', 'Teks Footer', 'text', 'umum', 1)
on conflict (key) do nothing;
