# Warung Mennara

Website Warung Mennara — UMKM frozen food di Denpasar, Bali. Website ini menampilkan katalog produk, memungkinkan pemesanan via WhatsApp, dan dilengkapi panel admin untuk mengelola konten dinamis.

**URL Produksi:** https://warungmennara.vercel.app

---

## Daftar Isi

- [Project Overview](#project-overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Application Architecture](#application-architecture)
- [Database & Supabase](#database--supabase)
- [SEO & GEO](#seo--geo)
- [Installation & Local Development](#installation--local-development)
- [Environment Variables](#environment-variables)
- [Admin Access](#admin-access)
- [Deployment](#deployment)
- [Available Scripts](#available-scripts)
- [Security](#security)
- [Development Guidelines](#development-guidelines)
- [Current Project Status](#current-project-status)

---

## Project Overview

### Nama Proyek
Warung Mennara

### Deskripsi Website
Website katalog dan pemesanan frozen food untuk UMKM Warung Mennara. Website menampilkan menu produk dengan varian harga, galeri testimoni pelanggan, FAQ, informasi kontak dengan peta Google Maps, dan tombol pemesanan langsung ke WhatsApp.

### Tujuan dan Fungsi
- Menampilkan produk frozen food dengan foto, harga, dan varian
- Mempermudah pelanggan memesan via WhatsApp dengan template pesan otomatis
- Menampilkan bukti sosial (testimoni screenshot chat WhatsApp)
- Menjawab pertanyaan umum via FAQ per kategori
- Memberikan informasi lokasi, jam operasional, dan kontak
- Panel admin untuk mengelola semua konten tanpa perlu deploy ulang

### Gambaran Umum Sistem
- **Frontend:** Next.js 15 App Router, Server Components default, Client Components untuk interaktivitas
- **Backend:** Supabase (PostgreSQL + Auth + Storage)
- **Admin:** Area terproteksi `/admin` dengan autentikasi Supabase Auth + tabel `admins`
- **Data:** ISR (revalidate 3600s) + `revalidatePath` dari server actions
- **Styling:** Tailwind CSS v4 (CSS-first), design tokens via `@theme`, font Bebas Neue + DM Sans

---

## Features

### Public Website

| Fitur | Deskripsi |
|-------|-----------|
| **Homepage & Hero Section** | Judul, subjudul, gambar hero, stempel dekoratif, dua CTA (Order Now, Lihat Menu). Data dari `site_settings`. |
| **Katalog/Menu Produk** | Grid kartu produk (2 kolom mobile, 3 kolom tablet+). Foto 4:3, badge ukuran, nama, harga (tunggal/rentang/card_note), tombol Order Now. Hanya produk `is_active=true`. Urut `sort_order`. |
| **Detail Produk & Modal** | Modal desktop (centered, max 520px) / bottom sheet mobile (max 90vh). Carousel gambar produk, daftar varian dengan harga, tombol WhatsApp dengan template pesan per produk atau global. Fokus terkunci, Escape menutup. |
| **Tombol Pemesanan WhatsApp** | Setiap produk & hero punya tombol WA. Template: `wa_message_template` global + `{nama_produk}`. Override per produk via `wa_message`. Tombol melayang (WhatsAppFloatingButton) di pojok kanan bawah. |
| **Testimoni** | Galeri screenshot chat WhatsApp rasio 4:5 (1080x1350 WebP <150KB). Desktop: grid 3 kolom. Mobile: carousel geser snap 75% lebar. Lightbox native `<dialog>`: Escape, panah kiri/kanan, klik backdrop, focus trap, restore focus, body scroll lock. Animasi GSAP fade/scale, swipe 50px threshold, preload adjacent. |
| **FAQ** | Tiga tab tetap: Produk, Pengiriman, Pembayaran. Accordion dengan `button[aria-expanded]`, ikon plus→minus, transisi tinggi 200ms. Sembunyikan tab kosong. Data dari `faqs` (`is_active=true`, urut `sort_order`). |
| **Galeri Video** | Statis dari `public/video/`. Daftar hardcode di komponen. `LabelFrame` styling, `preload="metadata"`, no autoplay, `playsInline`. Slider dengan transisi halus. |
| **Informasi Kontak & Google Maps** | Alamat, telepon, email, tombol WA, link sosmed. `ContactMap`: embed Google Maps dari `map_coordinates` (koordinat) atau fallback ke `address`. Validasi koordinat di admin (4 tipe error). Pratinjau iframe debounced 600ms. Link "Buka di Google Maps". |
| **Jam Operasional** | Data statis di `src/lib/business.ts`. Senin–Jumat 08:00–18:00, Sabtu 08:00–15:30, Minggu Tutup. Dipakai di JSON-LD `openingHoursSpecification`. |
| **Responsive Layout** | Mobile-first. Breakpoint: 360px, 768px, 1024px, 1280px. Area sentuh minimal 44px. Font minimal 16px body, 14px dalam bingkai. |

### Admin Dashboard

| Fitur | Deskripsi |
|-------|-----------|
| **Admin Authentication** | `/admin/login` email/password via `signInWithPassword`. Middleware `src/middleware.ts` guard `/admin/*` kecuali `/admin/login`. Route group `(protected)` cek `admins` table server-side. Logout via button di nav. `noindex` di semua halaman admin. |
| **Dashboard** | Kartu navigasi cepat ke Pengaturan, Produk, Testimoni, FAQ. |
| **Pengelolaan Produk** | Tabel: nama, thumbnail, harga, status (toggle aktif/nonaktif), urutan (naik/turun), aksi edit/hapus. Modal form: nama, slug (auto dari nama, unik), harga min/max, label ukuran, deskripsi, card_note, wa_message, thumbnail, carousel images (multi upload, reorder, delete, alt text), varian (nama, harga opsional, urutan). Hapus produk + gambar storage. Validasi harga non-negatif, max ≥ min. Upload WebP ≤200KB. |
| **Pengelolaan Testimoni** | Tabel: preview, caption, status, urutan, aksi. Form: upload gambar → cropper 4:5 (react-easy-crop) → kompres 1080x1350 WebP <150KB → upload ke `media/testimonials/`. Caption opsional. Toggle aktif, urutan, hapus + storage. Panduan: crop bagian chat, tutup nomor telepon, izin pelanggan. |
| **Pengelolaan FAQ** | Tabel: kategori (badge warna), pertanyaan, status, urutan, aksi. Form: dropdown kategori (Produk/Pengiriman/Pembayaran), pertanyaan, jawaban, urutan, toggle aktif. Search + filter kategori. |
| **Upload & Optimasi Gambar** | `src/lib/upload.ts` (browser): `browser-image-compression`. Validasi tipe (jpg/jpeg/png/webp) & ukuran ≤10MB. Kompres WebP target: testimoni 150KB, lain 200KB. Upload ke bucket `media` folder `site/`, `products/`, `testimonials/`. Nama unik timestamp+random. Hapus file lama dari URL publik (lewati URL non-Supabase). |
| **Pengaturan Website** | Form dikelompokkan `group_name` (Hero, Branding, Menu, Testimoni, FAQ, Kontak, Sosmed, Footer). Jenis input: text, textarea, image, url, map_coordinates. Validasi URL (http/https), WA number (angka, awalan 62). Koordinat: parsing, format 6 desimal, validasi 4 tipe error, preview iframe debounced, link Google Maps. Server action `saveSiteSettings` + `revalidatePath('/')`. Notifikasi berhasil/gagal. |
| **Navigasi Admin** | Sticky top nav: logo, link ke 4 halaman, tombol Keluar. Mobile: drawer. |

---

## Technology Stack

| Kategori | Teknologi & Versi |
|----------|-------------------|
| Framework | Next.js 15.3.2 (App Router) |
| Bahasa | TypeScript 5 (strict) |
| Styling | Tailwind CSS v4 (CSS-first, `@theme` di `globals.css`) |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth (email/password) + tabel `admins` + RLS |
| Storage | Supabase Storage bucket `media` (public) |
| Image Processing | `browser-image-compression` (client-side), WebP output |
| Animasi | GSAP 3.15.1, ScrollTrigger, `@gsap/react` (useGSAP) |
| Icons | Lucide React 0.511.0, React Icons 5.5.0 |
| Cropper | react-easy-crop (testimoni 4:5) |
| Analytics | @vercel/analytics 1.5.0 |
| Font | Bebas Neue (heading), DM Sans 400/500 (body) via `next/font/google` |
| Lint | ESLint 9 + `eslint-config-next` 15.3.2 |
| Package Manager | npm |
| Deployment | Vercel |

---

## Project Structure

```
src/
├── app/
│   ├── admin/                          # Area admin (route group)
│   │   ├── login/                      # Halaman login
│   │   │   ├── page.tsx
│   │   │   └── LoginForm.tsx
│   │   ├── (protected)/                # Route group terproteksi
│   │   │   ├── layout.tsx              # Server-side auth check + AdminNav
│   │   │   ├── page.tsx                # Dashboard
│   │   │   ├── produk/                 # Kelola Produk
│   │   │   │   ├── page.tsx
│   │   │   │   ├── ProductsContent.tsx
│   │   │   │   └── actions.ts
│   │   │   ├── testimoni/              # Kelola Testimoni
│   │   │   │   ├── page.tsx
│   │   │   │   ├── TestimoniContent.tsx
│   │   │   │   └── actions.ts
│   │   │   ├── faq/                    # Kelola FAQ
│   │   │   │   ├── page.tsx
│   │   │   │   ├── FaqContent.tsx
│   │   │   │   └── actions.ts
│   │   │   └── pengaturan/             # Pengaturan Situs
│   │   │       ├── page.tsx
│   │   │       ├── SettingsForm.tsx
│   │   │       └── actions.ts
│   │   ├── AdminNav.tsx                # Navigasi admin (client)
│   │   └── layout.tsx                  # Layout admin (metadata noindex)
│   ├── components/                     # Komponen publik
│   │   ├── contact/                    # ContactSection, ContactInfo, ContactMap
│   │   ├── faq/                        # FaqSection, FaqTabs
│   │   ├── hero/                       # Hero, HeroMenuDivider
│   │   ├── menu/                       # MenuSection, ProductCard, ModalMenu
│   │   ├── navbar/                     # Navbar
│   │   ├── seo/                        # StructuredData (JSON-LD)
│   │   ├── testimoni/                  # TestimoniSection, TestimonialCard, Lightbox
│   │   ├── ui/                         # LabelFrame, Button, Stamp, PriceRow, SectionHeader
│   │   ├── video/                      # VideoUlasanPage (statis)
│   │   ├── wa/                         # WhatsAppFloatingButton
│   │   └── Footer.tsx
│   ├── lib/                            # Library & utilities
│   │   ├── supabase/
│   │   │   ├── public.ts               # Client publik (no cookies, untuk ISR)
│   │   │   ├── server.ts               # Server client (cookies, untuk admin)
│   │   │   └── browser.ts              # Browser client (untuk client components admin)
│   │   ├── data.ts                     # Fetcher publik (getSiteSettings, getProducts, getTestimonials, getFaqs)
│   │   ├── upload.ts                   # Upload & kompres gambar (client)
│   │   ├── maps.ts                     # Parsing, format, validasi koordinat Google Maps
│   │   ├── business.ts                 # BUSINESS_INFO, BUSINESS_HOURS (statis)
│   │   ├── formatRupiah.ts             # Format Rupiah via Intl.NumberFormat
│   │   └── types.ts                    # TypeScript interfaces
│   ├── globals.css                     # Tailwind v4 @theme tokens, global styles
│   ├── layout.tsx                      # Root layout (font, metadata, lang="id")
│   ├── page.tsx                        # Homepage (Server Component)
│   ├── robots.ts                       # robots.txt generator
│   ├── sitemap.ts                      # sitemap.xml generator
│   └── middleware.ts                   # Auth guard /admin/*
├── public/                             # Static assets
│   ├── menu/                           # Gambar produk fallback
│   ├── ulasan/                         # Screenshot testimoni fallback
│   ├── video/                          # Video statis
│   ├── favicon.png
│   ├── apple-touch-icon.png
│   ├── og-image.png
│   └── Logo_Mennara_Fiks.png
├── supabase/
│   └── seed.sql                        # Seed data (dijalankan manual di SQL Editor)
├── warung_mennara_schema.sql           # Skema database lengkap
├── design.md                           # Spesifikasi visual & komponen
├── panduan.md                          # Panduan langkah kerja agent
├── AGENTS.md                           # Aturan agent (git, prioritas, antislop)
├── .env.example                        # Template env (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY)
├── .env.local                          # Env lokal (tidak di-commit)
├── next.config.ts                      # Config Next.js (images.remotePatterns)
├── tsconfig.json                       # TypeScript config (strict, paths @/*)
├── eslint.config.mjs                   # ESLint flat config
└── package.json
```

### File Konfigurasi Utama

| File | Fungsi |
|------|--------|
| `src/app/globals.css` | Design tokens (warna, radius, spacing), font variables, Tailwind v4 `@theme` |
| `src/app/layout.tsx` | Root layout, font loading, metadata default, `lang="id"` |
| `src/app/page.tsx` | Homepage server component, fetch settings + FAQ, compose sections |
| `src/middleware.ts` | Auth guard untuk `/admin/*` (redirect ke login jika belum auth) |
| `src/lib/supabase/public.ts` | Supabase client tanpa cookies (publik, ISR-compatible) |
| `src/lib/supabase/server.ts` | Supabase server client dengan cookies (admin area) |
| `src/lib/data.ts` | Data fetching publik dengan fallback default |
| `src/lib/upload.ts` | Client-side image compression & upload ke Supabase Storage |
| `src/lib/maps.ts` | Koordinat parsing, validasi, embed URL builder |
| `src/lib/business.ts` | Info bisnis statis & jam operasional (JSON-LD) |
| `next.config.ts` | Image remote patterns dari Supabase URL |
| `src/app/robots.ts` | Generate robots.txt (allow /, disallow /admin, /dev) |
| `src/app/sitemap.ts` | Generate sitemap.xml (homepage) |

---

## Application Architecture

### Next.js App Router
- **Server Components** default: `page.tsx`, `layout.tsx`, data fetching di server
- **Client Components** (`'use client'`): interaktivitas (form, modal, cropper, upload, animasi GSAP)
- **Route Groups**: `(protected)` untuk admin area dengan server-side auth check
- **Middleware**: `src/middleware.ts` menjaga `/admin/*` kecuali `/admin/login`

### Data Fetching
- **Publik**: `src/lib/data.ts` memakai client publik (no cookies) agar ISR jalan. `export const revalidate = 3600` di `page.tsx` sebagai cadangan.
- **Admin**: Server component di setiap halaman admin fetch data via server client (cookies) + verifikasi `admins` table.
- **Revalidasi**: Server actions panggil `revalidatePath('/')` dan `revalidatePath('/admin/...')` setelah mutasi.

### Server Actions
- Semua mutasi admin lewat server actions (`'use server'`) di folder masing-masing feature (`admin/produk/actions.ts`, dll).
- Verifikasi admin di setiap action via `verifyAdmin()` (cek auth + tabel `admins`).
- Return type konsisten: `{ success: boolean, data?, error? }`.

### Supabase Integration
- **Public Client**: `createPublicClient()` — anon key, no session persist, untuk halaman publik.
- **Server Client**: `createClient()` — `@supabase/ssr` dengan cookies, untuk admin area.
- **Browser Client**: `createClient()` — `@supabase/ssr` browser, untuk client components admin.
- **RLS**: Keamanan sebenarnya di database policies. UI/middleware hanya pelengkap.

### Admin Authentication Flow
1. User akses `/admin/*` → Middleware cek session → Redirect ke `/admin/login` jika tidak ada user
2. `/admin/login` → `signInWithPassword` → Set cookie session via SSR
3. `/admin/(protected)/layout.tsx` → Server component cek `admins` table:
   - Bukan admin → `signOut()` + redirect ke login dengan error `unauthorized`
   - Admin → Render `AdminNav` + children
4. `AdminNav` (client) → Tombol Keluar → `signOut()` + `router.push('/admin/login')`

### Image Upload Flow
1. User pilih file di admin form (client component)
2. `uploadImage(file, { folder, maxSizeKB, onProgress })` di `src/lib/upload.ts`:
   - Validasi tipe & ukuran ≤10MB
   - Kompres via `browser-image-compression` → WebP, target size KB
   - Generate nama unik: `{folder}/{timestamp}-{random}-{safename}.webp`
   - POST ke Supabase Storage REST API dengan anon key
   - Return public URL
3. URL disimpan ke database via server action
4. Saat update/delete: `deleteImage(oldUrl)` ekstrak path & DELETE ke storage

### WhatsApp Order Flow
1. User klik tombol Order Now / WA di produk/hero/floating
2. `buildWaLink(wa_number, message)` di `src/lib/formatRupiah.ts` (utils)
3. Pesan: `wa_message` produk (jika ada) atau `wa_message_template` global
4. Replace `{nama_produk}` dengan nama produk
5. `href="https://wa.me/{wa_number}?text={encoded_message}"` → Buka WhatsApp

---

## Database & Supabase

### Tabel Utama

| Tabel | Fungsi | Kolom Penting | Relasi |
|-------|--------|---------------|--------|
| `admins` | Daftar user yang boleh akses admin | `user_id` (PK, FK→auth.users) | Auth users |
| `site_settings` | Key-value konfigurasi situs | `key` (PK), `value`, `label`, `type` (text/textarea/image/url/map_coordinates), `group_name`, `sort_order` | — |
| `products` | Produk frozen food | `id`, `slug` (unique), `name`, `thumbnail_url`, `price_min`, `price_max`, `size_label`, `description`, `card_note`, `wa_message`, `is_active`, `sort_order` | → `product_images`, `product_variants` |
| `product_images` | Gambar carousel produk | `id`, `product_id` (FK), `image_url`, `alt`, `sort_order` | ← `products` (cascade delete) |
| `product_variants` | Varian rasa/harga | `id`, `product_id` (FK), `name`, `price` (nullable), `sort_order` | ← `products` (cascade delete) |
| `testimonials` | Screenshot testimoni | `id`, `image_url`, `caption`, `is_active`, `sort_order` | — |
| `faqs` | Pertanyaan jawab | `id`, `category` (check: Produk/Pengiriman/Pembayaran), `question`, `answer`, `is_active`, `sort_order` | — |

### Row Level Security (RLS)
Semua tabel `enable row level security`. Policies:

| Tabel | Policy Publik | Policy Admin |
|-------|---------------|--------------|
| `admins` | — | `SELECT` jika `is_admin()` |
| `site_settings` | `SELECT` (true) | `ALL` jika `is_admin()` |
| `products` | `SELECT` jika `is_active` atau `is_admin()` | `ALL` jika `is_admin()` |
| `product_images` | `SELECT` (true) | `ALL` jika `is_admin()` |
| `product_variants` | `SELECT` (true) | `ALL` jika `is_admin()` |
| `testimonials` | `SELECT` jika `is_active` atau `is_admin()` | `ALL` jika `is_admin()` |
| `faqs` | `SELECT` jika `is_active` atau `is_admin()` | `ALL` jika `is_admin()` |

Helper function `is_admin()`: `SELECT EXISTS (SELECT 1 FROM admins WHERE user_id = auth.uid())`

### Supabase Storage
- **Bucket**: `media` (public)
- **Folder Struktur**:
  - `site/` — hero_image_url, logo_url
  - `products/` — thumbnail & carousel produk
  - `testimonials/` — screenshot testimoni (4:5, 1080x1350 WebP <150KB)
- **Policies**:
  - Publik: `SELECT` pada `bucket_id = 'media'`
  - Admin: `INSERT`, `UPDATE`, `DELETE` jika `is_admin()`

---

## SEO & GEO

### Metadata (src/app/layout.tsx & page.tsx)
- `alternates.canonical: '/'` di homepage
- Title template di admin layout: `%s | Admin Warung Mennara`
- `robots: { index: false, follow: false }` di semua halaman admin

### robots.txt (src/app/robots.ts)
```
User-agent: *
Allow: /
Disallow: /admin
Disallow: /dev
Sitemap: https://warungmennara.vercel.app/sitemap.xml
```

### sitemap.xml (src/app/sitemap.ts)
- Homepage saja (`changeFrequency: weekly, priority: 1`)

### Open Graph
- `og-image.png` di `public/` (348KB)
- StructuredData component inject JSON-LD

### Favicon & Apple Touch Icon
- `favicon.png` (332KB)
- `apple-touch-icon.png` (52KB)

### JSON-LD Structured Data (src/app/components/seo/StructuredData.tsx)
**FoodEstablishment:**
- `@id`: `https://warungmennara.vercel.app/#business`
- `name`: "Warung Mennara"
- `url`: `https://warungmennara.vercel.app`
- `image`: `https://warungmennara.vercel.app/og-image.png`
- `telephone`: `+6281237735005`
- `address`: PostalAddress dari `BUSINESS_INFO.address` (parse jalan, kota, provinsi, kode pos)
- `geo`: GeoCoordinates (lat: -8.643746787867133, lng: 115.18483120934835)
- `openingHoursSpecification`: Array dari `BUSINESS_HOURS` (group by jam buka/tutup)
- `sameAs`: Array URL sosmed valid (instagram, tiktok, facebook dari settings)

**FAQPage:**
- `@id`: `https://warungmennara.vercel.app/#faq`
- `mainEntity`: Array Question+Answer dari FAQ aktif (dedup by question lowercase)
- Hanya render jika ada FAQ aktif

### Local SEO
- Alamat lengkap di JSON-LD & halaman kontak
- Nomor telepon format `tel:` & `wa.me:`
- Koordinat geo di JSON-LD & `map_coordinates` settings
- Jam operasional terstruktur di JSON-LD

### URL Endpoint SEO
| Endpoint | Deskripsi |
|----------|-----------|
| `/` | Homepage (canonical) |
| `/sitemap.xml` | Sitemap XML |
| `/robots.txt` | Robots.txt |
| `/og-image.png` | Open Graph image |
| `/favicon.png` | Favicon |

---

## Installation & Local Development

### 1. Prasyarat
- Node.js 20+ (LTS)
- npm 10+
- Akun Supabase (project + database)
- Git

### 2. Clone Repository
```bash
git clone <repository-url>
cd warungmennara
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Konfigurasi Environment Variables
```bash
cp .env.example .env.local
```
Isi `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
```

### 5. Setup Database (Supabase)
1. Buka Supabase Dashboard → SQL Editor
2. Jalankan `warung_mennara_schema.sql` (buat tabel, RLS, policies, storage bucket, seed settings)
3. Jalankan `supabase/seed.sql` (data produk, testimoni, FAQ dari project)
4. Buat user admin di Authentication → Users → Invite/Register
5. Masukkan `user_id` ke tabel `admins`:
   ```sql
   INSERT INTO admins (user_id) VALUES ('<uuid-dari-auth-users>');
   ```

### 6. Menjalankan Development Server
```bash
npm run dev
```
Buka http://localhost:3000

### 7. Menjalankan Lint, TypeScript Check, Production Build
```bash
npm run lint      # ESLint
npm run build     # Production build (Next.js)
# tsc --noEmit   # TypeScript check (sudah dijalankan oleh next build)
```

---

## Environment Variables

| Variabel | Fungsi | Wajib | Digunakan Di |
|----------|--------|-------|--------------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL project Supabase (https://xxx.supabase.co) | Ya | Server, Client, Middleware, next.config.ts |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon public key Supabase | Ya | Server, Client, Middleware, upload.ts, actions |

> **Catatan:** Hanya variabel berawalan `NEXT_PUBLIC_` yang terekspos ke browser. Jangan pernah menaruh `service_role` key di repo atau variabel `NEXT_PUBLIC_`.

---

## Admin Access

### URL Login
`https://warungmennara.vercel.app/admin/login` (atau `/admin/login` lokal)

### Autentikasi
- Email/password via Supabase Auth (`signInWithPassword`)
- Session dikelola via cookies (`@supabase/ssr`)
- Middleware guard di `src/middleware.ts`

### Persyaratan Akun Admin
1. User harus terdaftar di Supabase Authentication
2. `user_id` harus ada di tabel `admins` (insert manual via SQL Editor)
3. Hanya akun di tabel `admins` yang bisa akses `/admin/*`

### Mengelola Konten
- **Pengaturan**: Judul, teks, gambar hero/logo, kontak, sosmed, footer, koordinat peta
- **Produk**: CRUD lengkap + gambar carousel + varian + urutan + status aktif
- **Testimoni**: Upload → crop 4:5 → kompres WebP <150KB → caption + urutan + status
- **FAQ**: CRUD per kategori (Produk/Pengiriman/Pembayaran) + urutan + status

### Catatan Keamanan
- Semua halaman admin `noindex, nofollow`
- RLS di database sebagai pertahanan utama
- Validasi server-side di setiap server action
- Upload validasi tipe & ukuran di client + server
- Tidak ada `service_role` key di kode

---

## Deployment

### Platform Hosting
**Vercel** (recommended untuk Next.js)

### Proses Deployment
1. Push ke repository (GitHub/GitLab/Bitbucket)
2. Import project di Vercel
3. Configure Environment Variables di Vercel Project Settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy

### Konfigurasi Environment Production
Sama dengan local: kedua variabel `NEXT_PUBLIC_` di atas.

### Integrasi Supabase Production
- Gunakan project Supabase yang sama atau project production terpisah
- Pastikan RLS policies aktif
- Storage bucket `media` public
- CORS: Vercel domain diizinkan di Supabase Auth settings jika perlu

### Domain Resmi
`https://warungmennara.vercel.app`

### Pengecekan Pasca-Deploy
- [ ] Homepage load (ISR 3600s + revalidate)
- [ ] Semua section tampil: Hero, Menu, Testimoni, FAQ, Video, Kontak, Footer
- [ ] WhatsApp buttons buka chat dengan pesan benar
- [ ] Admin login berhasil
- [ ] Admin CRUD (produk, testimoni, FAQ, pengaturan) berfungsi
- [ ] Upload gambar → kompres → tampil di publik
- [ ] Revalidate: ubah settings → refresh homepage → perubahan terlihat
- [ ] Robots.txt & sitemap.xml accessible
- [ ] JSON-LD valid (test via Google Rich Results Test)
- [ ] Kontras warna & aksesibilitas (Lighthouse)
- [ ] Mobile responsive (360px, 768px, 1280px)

---

## Available Scripts

| Script | Perintah | Fungsi |
|--------|----------|--------|
| `dev` | `next dev --turbopack` | Development server dengan Turbopack |
| `build` | `next build` | Production build (termasuk TypeScript check) |
| `start` | `next start` | Jalankan production server |
| `lint` | `next lint` | ESLint (next/core-web-vitals + next/typescript) |

---

## Security

### Admin Authentication
- Supabase Auth email/password
- Middleware guard `/admin/*` → redirect ke login
- Server-side check tabel `admins` di `(protected)/layout.tsx`
- Non-admin user: `signOut()` + redirect dengan error

### Row Level Security (RLS)
- Semua tabel `enable row level security`
- Policies pembaca publik: hanya data `is_active=true` (kecuali `site_settings` & `product_images`/`product_variants` yang public read all)
- Policies admin: `ALL` jika `is_admin()` true

### Server-Side Validation
- Setiap server action verifikasi admin via `verifyAdmin()`
- Validasi input: harga non-negatif, max ≥ min, slug unik, URL format, WA number format, koordinat valid
- `revalidatePath` hanya setelah mutasi berhasil

### Environment Variables Protection
- Hanya `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY` (anon key aman untuk client)
- Tidak ada `service_role` key di repo, `.env.example`, atau variabel `NEXT_PUBLIC_`
- `.env.local` di `.gitignore`

### Upload Validation
- Client: tipe file (jpg/jpeg/png/webp), ukuran ≤10MB
- Kompresi WebP target size KB (testimoni 150KB, lain 200KB)
- Server action: tidak ada validasi tambahan (storage policy handle auth), tapi URL disimpan setelah upload berhasil

### Praktik Keamanan Terapkan
- HTTPS enforced (Vercel + Supabase)
- Cookies: `Secure`, `SameSite=Lax`, `HttpOnly` (via `@supabase/ssr`)
- CSP: Next.js default
- XSS: React auto-escape, `dangerouslySetInnerHTML` hanya untuk JSON-LD terserialisasi aman
- CSRF: SameSite cookies + Supabase built-in protection
- No sensitive data di client bundle

---

## Development Guidelines

### Struktur Kode
- **Server Components default**: `page.tsx`, `layout.tsx`, data fetching
- **Client Components minimal**: hanya jika butuh state/event/browser API (`'use client'` di atas)
- **Colocation**: Komponen feature di `src/app/admin/(protected)/<feature>/` + actions.ts
- **Shared UI**: `src/app/components/ui/`
- **Library**: `src/lib/` (supabase, data, upload, maps, business, utils)
- **Types**: `src/lib/types.ts` (single source of truth)

### Design System (design.md)
- **Warna**: CSS variables `--cream`, `--sand`, `--paper`, `--brown`, `--espresso`, `--ink-soft`, `--gold`, `--line`, `--line-strong`, `--placeholder`, `--wa` → Tailwind `@theme` di `globals.css`
- **Font**: Bebas Neue (heading, letter-spacing 0.5–1px), DM Sans 400/500 (body)
- **Bingkai**: `LabelFrame` varian `full` (double border solid+dashed) & `single`
- **Harga**: `PriceRow` (label kiri, garis titik, nilai kanan)
- **Stempel**: `Stamp` (lingkaran 64px, rotasi 12deg, "Frozen siap masak", `aria-hidden`)
- **Radius**: 4px (badge), 6px (tombol, foto), 8px (bingkai luar)
- **Spacing**: Section gap 64px mobile/96px desktop, container padding 16px/24px, max-width 1120px
- **Touch target**: Minimal 44×44px
- **Animasi**: GSAP + ScrollTrigger (orchestrated), CSS transition (hover/focus), `prefers-reduced-motion` respected

### Naming Convention
- **Files**: kebab-case (`ProductCard.tsx`, `FaqSection.tsx`)
- **Components**: PascalCase
- **Functions/Variables**: camelCase
- **Types/Interfaces**: PascalCase
- **Constants**: UPPER_SNAKE_CASE
- **Database**: snake_case (tabel, kolom)
- **CSS/Tailwind**: kebab-case (sudah default)

### Git Workflow (AGENTS.md)
- Branch: `feat/dynamic-content`
- Commit format: `<type>(<feature>): <description>` + body `Files: <list>`
- Types: `feat`, `fix`, `style`, `refactor`, `chore`, `docs`
- Feature: satu kata lowercase (testimonials, faq, menu, hero, navbar, footer, contact, admin, supabase, design-tokens, ui)
- Description: lowercase, imperative, no period, ~72 chars max
- `git add` file per file (no `git add .` / `git add -A`)
- Satu langkah = satu commit
- No push, no force push, no amend, no rebase, no tag

### Testing & Build
- `npm run lint` → ESLint harus lolos
- `npm run build` → Next.js build + TypeScript check harus lolos
- Manual test: 360px, 768px, 1280px + keyboard navigation
- Lighthouse: Performance, Accessibility, Best Practices, SEO

### Database Changes
- **Dilarang** mengubah `warung_mennara_schema.sql` tanpa persetujuan
- Migration: buat file SQL terpisah, minta review, jalankan manual di Supabase
- Seed data: `supabase/seed.sql` (dijalankan manual oleh pemilik project)

---

## Current Project Status

### Fitur Selesai ✅
- [x] **Public Website**: Hero, Menu (grid + modal), Testimoni (carousel + lightbox GSAP), FAQ (tabs + accordion), Video (statis), Kontak (info + Google Maps embed), Footer (logo + sosmed conditional + Kamapra credit), WhatsApp Floating Button
- [x] **Admin Authentication**: Login, middleware guard, protected layout dengan `admins` table check, logout, navigation
- [x] **Admin Pengaturan**: Form grouped by `group_name`, input types (text, textarea, image, url, map_coordinates), validasi, upload gambar, revalidate, notifikasi
- [x] **Admin Produk**: CRUD lengkap, thumbnail + carousel images (multi upload, reorder, delete, alt), varian (nama, harga, urutan), toggle aktif, urutan naik/turun, hapus + storage cleanup, validasi harga
- [x] **Admin Testimoni**: Upload → cropper 4:5 (react-easy-crop) → kompres 1080x1350 WebP <150KB → caption, toggle aktif, urutan, hapus + storage, panduan klien
- [x] **Admin FAQ**: CRUD, dropdown kategori (Produk/Pengiriman/Pembayaran), search, filter kategori, toggle aktif, urutan
- [x] **Upload & Optimasi Gambar**: `browser-image-compression`, validasi, kompres WebP target KB, unique naming, Supabase Storage REST API, delete old files
- [x] **Map Coordinates**: Parsing, validasi 4 tipe error, format 6 desimal, debounced iframe preview (600ms), "Buka di Google Maps" link, fallback ke address
- [x] **SEO & GEO**: Metadata, canonical, robots.txt, sitemap.xml, Open Graph, Favicon, JSON-LD FoodEstablishment + FAQPage, Local SEO (alamat, telepon, jam, koordinat)
- [x] **Design System**: Tailwind v4 `@theme` tokens, Bebas Neue + DM Sans, LabelFrame, Button, Stamp, PriceRow, SectionHeader
- [x] **Animasi GSAP**: Hero reveal, Section ScrollTrigger, ProductCard hover/stagger, Modal enter/exit, FAQ accordion, Testimoni carousel + lightbox (fade/scale, swipe, preload), reduced-motion support
- [x] **Hydration Fix**: Admin layout tanpa duplicate html/body, root layout `lang="id"`

### Integrasi Aktif ✅
- Supabase (PostgreSQL, Auth, Storage, RLS)
- Vercel (deployment, analytics)
- Google Maps Embed API (iframe, no API key required)

### Keterbatasan Saat Ini ⚠️
- Sitemap hanya homepage (belum include produk/testimoni/FAQ individual)
- Section "Cara Pesan" tidak dipasang (per keputusan panduan.md)
- Video gallery statis (hardcode, tidak dari database)
- Thumbnail produk kosong: placeholder inisial (belum konfirmasi final klien)
- Logo fallback ke `/Logo_Mennara_Fiks.png` (belum final transparan)
- FAQ seed data perlu konfirmasi isi final klien
- Tidak ada unit/integration test otomatis

### Pekerjaan Lanjutan (Jika Direncanakan) 📋
- Sitemap dinamis (produk, testimoni, FAQ)
- Section "Cara Pesan" (butuh konfirmasi klien)
- Admin: bulk actions, export/import CSV
- Admin: image optimization settings (quality, max dimension)
- PWA support (manifest, service worker)
- Unit tests (Vitest/Jest) + E2E (Playwright)
- Monitoring error (Sentry)

---

**Catatan:** Dokumentasi ini mencerminkan kondisi implementasi aktual per commit terakhir. Untuk detail teknis spesifik, rujuk ke source code di masing-masing file yang tercantum di struktur project.