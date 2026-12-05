# Panduan pengerjaan: Warung Mennara

Panduan ini untuk agent coding. Kerjakan **satu langkah dalam satu waktu**, berurutan, dan berhenti setiap langkah selesai.

---

## 0. Cara memakai panduan ini

1. Baca tiga dokumen sebelum mulai: `design.md` (visual dan komponen), `warung_mennara_schema.sql` (data dan hak akses), dan panduan ini (urutan kerja dan keputusan).
2. Jika isi dokumen bentrok:
   - Keputusan cakupan dan stack: **panduan ini** yang berlaku.
   - Tampilan dan komponen: **design.md** yang berlaku.
   - Struktur data dan hak akses: **skema SQL** yang berlaku.
   - Jika masih ambigu, **tanya**, jangan menebak.
3. Alur tiap langkah:
   - Kerjakan hanya isi langkah itu.
   - Jalankan `npm run lint` dan `npm run build`, keduanya harus lolos.
   - Commit dengan format `step-N: ringkasan singkat`.
   - Lapor singkat: apa yang diubah, file yang disentuh, cara mengeceknya, dan hal yang perlu keputusan.
   - **Berhenti dan tunggu perintah "lanjut".**
4. Jangan keluar dari cakupan langkah. Jangan merapikan atau merefaktor hal yang tidak diminta.
5. Jangan mengubah skema SQL. Jika menurutmu perlu ada perubahan, usulkan dan tunggu persetujuan.
6. Bekerja di branch `feat/dynamic-content` (buat jika belum ada).

---

## 1. Kondisi proyek saat ini

- Next.js 15.3.2 dengan App Router, TypeScript, Tailwind CSS v4 (CSS-first, tidak ada `tailwind.config.*`), npm, ada folder `src/`, alias `@/*` ke `./src/*`.
- Semua konten masih hardcode di komponen. Belum ada Supabase, belum ada `.env`.
- Data produk ada di `src/app/components/menu/data.tsx` dengan bentuk `{image, images[], alt, title, price, variants[]}`.
- Font terpasang: Geist, Geist Mono, Bebas Neue, Lora. Warna masih hex inline.
- Ada section video yang dipertahankan; styling-nya akan disesuaikan dengan `design.md` tanpa mengubah konten video.

---

## 2. Keputusan (jawaban atas pertanyaan hasil baca project)

| Pertanyaan | Keputusan |
|---|---|
| Supabase URL dan anon key | Disiapkan pemilik project di `.env.local`. Agent hanya membuat `.env.example` dan membaca lewat `process.env`. Jangan pernah menulis nilai asli ke repo. |
| `user_id` admin | Sudah diurus pemilik project di Supabase. Agent tidak perlu menyentuhnya. |
| Cakupan | **Termasuk panel admin** (`/admin`), bukan hanya frontend. |
| Section video | **Dipertahankan**. Komponen, data, seluruh file di `public/video/`, dan referensinya tidak dihapus. Hanya tampilan/styling yang disesuaikan dengan `design.md`, tanpa mengubah konten video. |
| Section "Cara pesan" | **Tidak dipasang** untuk sekarang. |
| Revalidate | Halaman publik memakai `export const revalidate = 3600` sebagai cadangan, plus `revalidatePath('/')` dipanggil dari server action setiap admin menyimpan perubahan. |
| `hero_image_url` dan `logo_url` kosong | Jika kosong di database, pakai fallback ke `/menu/hero3.png` dan `/Logo_Mennara_Fiks.png`. |
| Teks stempel hero | Default "Frozen siap masak", disimpan sebagai satu konstanta `STAMP_TEXT` agar mudah diganti. |
| Gambar lama di `public/` | Tetap dipakai lewat path lokal (contoh `/menu/menu1.jpg`) di kolom `image_url`. Gambar baru dari admin masuk ke Supabase Storage. Kode harus mendukung keduanya. |

---

## 3. Aturan global

**Kode**
- TypeScript ketat, hindari `any`.
- Server component adalah default. Pakai `'use client'` hanya jika benar-benar perlu (state, event, browser API).
- Tailwind v4 CSS-first: token didefinisikan di `globals.css` dengan `@theme`, bukan file konfigurasi.
- Dilarang hex inline di komponen. Semua warna lewat token (`bg-cream`, `text-espresso`, dan seterusnya).
- Hindari karakter `&` dan spasi pada nama folder atau file.
- Semua gambar lewat `next/image`.
- Bahasa antarmuka: Indonesia. Format harga: `Rp70.000` memakai `Intl.NumberFormat('id-ID')`.
- Mobile first. Uji di lebar 360px, 768px, dan 1280px.

**Supabase**
- **Dilarang** memakai atau menyebut `service_role` key di kode, `.env.example`, atau variabel berawalan `NEXT_PUBLIC`.
- Halaman publik memakai client **tanpa cookies** (`@supabase/supabase-js` biasa) agar ISR tetap jalan. Memakai `cookies()` di halaman publik akan membuatnya dinamis dan mematikan cache.
- Client berbasis cookies (`@supabase/ssr`) hanya dipakai di area `/admin`.
- Di Next.js 15, `cookies()` dan `params` bersifat async, gunakan `await`.
- Keamanan sebenarnya ada di RLS. Pengecekan di UI atau middleware hanya pelengkap.

**Aksesibilitas**
- Semua elemen interaktif bisa dijangkau keyboard dan punya fokus yang jelas.
- Gambar produk punya `alt`. Elemen dekoratif (stempel, garis titik) memakai `aria-hidden`.
- Area sentuh minimal 44px. Hormati `prefers-reduced-motion`.

---

## 4. Langkah-langkah

### Langkah 1: Branch dan perapian struktur

**Tujuan:** menyiapkan branch dan merapikan struktur yang tidak dipakai tanpa menghapus section video.

**Kerjakan:**
- Buat branch `feat/dynamic-content`. Catat apakah `npm run build` lolos di kondisi awal. Jika gagal, laporkan sebelum lanjut.
- Pertahankan section video: `VideoUlasanPage`, folder `src/app/components/video/`, folder `public/video/`, seluruh file video, dan referensinya. Jangan menghapus, mengganti, atau mengubah konten video. Penyesuaian styling ke identitas visual `design.md` dilakukan pada pekerjaan terpisah, bukan di langkah ini.
- Ganti nama folder `F&Q` menjadi `faq` dengan `git mv`, lalu perbarui semua import.

**Selesai bila:** build lolos, section video tetap utuh, folder `F&Q` sudah menjadi `faq`, dan navbar tidak punya tautan mati.

### Langkah 2: Design tokens dan font

**Tujuan:** menyiapkan fondasi visual sesuai `design.md` bagian 2.

**Kerjakan:**
- Di `globals.css`, definisikan token warna lewat `@theme`: `cream`, `sand`, `paper`, `brown`, `espresso`, `ink-soft`, `gold`, `line`, `line-strong`, `placeholder`, `wa` (nilai hex sesuai `design.md`).
- Di `layout.tsx`, pakai `Bebas_Neue` dan `DM_Sans` (bobot 400 dan 500) lewat `next/font/google`. Hapus Geist, Geist Mono, dan Lora.
- Petakan font ke variabel `--font-heading` dan `--font-body`. Body default: background `cream`, teks `espresso`, font body.
- Jangan mengubah komponen section di langkah ini.

**Selesai bila:** `bg-cream`, `text-espresso`, `font-heading`, dan sejenisnya bisa dipakai, font tampil benar, dan halaman lama tidak rusak.

### Langkah 3: Komponen UI dasar

**Tujuan:** membuat blok bangunan sesuai `design.md` bagian 3.

**Kerjakan** di `src/app/components/ui/`:
- `LabelFrame` (varian `full` untuk bingkai ganda solid dan putus-putus, varian `single`).
- `Button` (varian primary, secondary, whatsapp, onDark; bisa dirender sebagai link atau tombol; state hover dan focus-visible).
- `Stamp` (teks dari konstanta `STAMP_TEXT`, `aria-hidden`, rotasi 12 derajat).
- `PriceRow` (label kiri, garis titik, nilai kanan).
- `SectionHeader` (judul Bebas Neue dengan garis titik di kanan).
- Utilitas di `src/lib/`: `formatRupiah(n)` dan `buildWaLink(number, text?)` (jika `text` kosong, hasilnya `https://wa.me/{number}` tanpa pesan).
- Halaman sementara `/dev/ui` yang menampilkan semua komponen untuk dicek. Halaman ini dihapus di Langkah 15.

**Selesai bila:** semua komponen tampil benar di `/dev/ui` pada lebar 360px dan 1280px.

### Langkah 4: Fondasi Supabase

**Tujuan:** menyiapkan koneksi dan fungsi pengambilan data.

**Kerjakan:**
- Pasang `@supabase/supabase-js` dan `@supabase/ssr`.
- Buat `.env.example` berisi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` (tanpa nilai).
- Di `src/lib/supabase/`: `public.ts` (tanpa cookies, untuk halaman publik), `server.ts` (`createServerClient` dengan `await cookies()`, memakai `getAll` dan `setAll`), `browser.ts` (`createBrowserClient`).
- `src/lib/types.ts`: tipe untuk `site_settings`, `products`, `product_images`, `product_variants`, `testimonials`, `faqs` sesuai skema.
- `src/lib/data.ts`:
  - `getSiteSettings()` mengembalikan objek key ke value, dengan nilai default untuk key yang kosong.
  - `getProducts()` mengembalikan produk aktif beserta gambar dan varian, diurutkan `sort_order`.
  - `getTestimonials()` dan `getFaqs()` (aktif saja, urut `sort_order`; FAQ dikelompokkan per kategori).
  - Semua pakai client publik. Jika env kosong atau query gagal, catat peringatan dan kembalikan nilai kosong atau fallback, jangan membuat halaman crash atau build gagal.
- `next.config`: tambahkan `images.remotePatterns` untuk hostname Supabase (diambil dari `NEXT_PUBLIC_SUPABASE_URL`) dengan path `/storage/v1/object/public/**`.

**Selesai bila:** build lolos dengan maupun tanpa env, dan fetcher punya tipe yang jelas.

### Langkah 5: Seed data

**Tujuan:** memindahkan konten hardcode ke database.

**Kerjakan:**
- Buat `supabase/seed.sql` (**jangan dijalankan sendiri**, pemilik project yang menjalankannya di SQL Editor) dari data yang ada:
  - `products`, `product_images`, `product_variants` dari `menu/data.tsx`. Isi `slug` unik dari nama, `price_min` dan `price_max` dari teks harga, `size_label` bila ada, dan `card_note` untuk produk tanpa harga di kartu.
  - `faqs` dari data FAQ yang ada, dengan kategori Produk, Pengiriman, Pembayaran.
  - `testimonials` hanya dari file screenshot di `public/ulasan/`. Ulasan yang berbentuk teks tidak di-seed.
  - `image_url` memakai path lokal yang sudah ada.
- Buat seed aman dijalankan sekali dan beri komentar tiap blok.

**Laporkan:** jumlah baris per tabel, produk yang harganya tidak bisa di-parse, ulasan berbentuk teks yang tidak di-seed, dan file gambar di `public/` yang tidak terpakai.

**Selesai bila:** `seed.sql` ada dan isinya sesuai data lama.

### Langkah 6: Navbar, Hero, dan tombol WhatsApp

**Kerjakan:**
- Halaman mengambil `getSiteSettings()` dan meneruskannya ke komponen. Tambahkan `export const revalidate = 3600`.
- Navbar: background `espresso`, teks `cream`, tautan Menu, Testimoni, FAQ, Kontak, tombol kecil WhatsApp, hamburger di mobile. Logo dari `logo_url` dengan fallback `/Logo_Mennara_Fiks.png`.
- Hero sesuai `design.md`: `LabelFrame`, `Stamp`, headline dan subjudul dari `hero_title` dan `hero_subtitle`, foto dari `hero_image_url` dengan fallback `/menu/hero3.png`, dua tombol (Order now dan Lihat menu).
- `wa.tsx` (tombol melayang) dan semua tombol WhatsApp umum memakai `wa_number` dari settings dan `buildWaLink` tanpa pesan.

**Selesai bila:** mengubah nilai di tabel `site_settings` lalu memicu revalidate mengubah tampilan, dan layout aman di 360px.

### Langkah 7: Menu dan modal produk

**Kerjakan:**
- `MenuSection`: judul dan subjudul dari `menu_title` dan `menu_subtitle`, grid 2 kolom di mobile dan 3 kolom di tablet ke atas, urut `sort_order`, hanya produk aktif.
- `ProductCard` sesuai `design.md` 3.5: foto 4:3, badge `size_label`, nama, `PriceRow`, tombol Order now. Logika harga: tunggal jika `price_min` sama dengan `price_max` atau `price_max` kosong, rentang jika berbeda, `card_note` jika keduanya kosong. Thumbnail kosong memakai placeholder inisial di atas `sand`.
- `ModalMenu` sesuai 3.6: modal di desktop, bottom sheet di mobile, carousel dari `product_images` (fallback ke thumbnail), daftar varian dengan `PriceRow`, tombol WhatsApp memakai `wa_message` produk jika ada, selain itu `wa_message_template` dengan `{nama_produk}` diganti nama produk.
- Fokus terkunci di dalam modal, Escape menutup, fokus kembali ke pemicu, scroll halaman dikunci saat modal terbuka.

**Selesai bila:** semua produk dari seed tampil benar, tiga bentuk harga terlihat benar, dan modal bisa dioperasikan lewat keyboard.

### Langkah 8: FAQ

**Kerjakan:**
- `FaqTabs` dengan tiga tab tetap (Produk, Pengiriman, Pembayaran), sembunyikan tab yang tidak punya item.
- Accordion memakai `button` dengan `aria-expanded`, ikon plus berubah jadi minus, transisi 200ms.
- Judul dari `faq_title`, data dari `getFaqs()`.

**Selesai bila:** tab dan accordion bisa dipakai lewat keyboard dan sentuh.

### Langkah 9: Testimoni

**Kerjakan:**
- Galeri screenshot rasio **4:5** (`aspect-ratio: 4 / 5`, `object-fit: cover`), grid 3 kolom di desktop, carousel geser di mobile dengan lebar kartu sekitar 75% layar dan scroll-snap.
- Lightbox saat gambar diklik: Escape menutup, panah kiri kanan berpindah, fokus terkunci.
- `alt` dari `caption`, jika kosong pakai teks default.
- Judul dari `testimonial_title`. Jika tidak ada testimoni aktif, sembunyikan seluruh section.

**Selesai bila:** gambar lama dengan rasio berbeda tetap tampil rapi.

### Langkah 10: Kontak dan Footer

**Kerjakan:**
- Kontak: alamat, telepon, email, tombol WhatsApp dari settings, judul dari `contact_title`. Pertahankan `ContactMap`. Jika peta bisa memakai `address` dari settings tanpa API key, ikutkan, jika tidak biarkan dan laporkan.
- Footer: background `espresso`, logo, `footer_text`, ikon sosmed (sembunyikan yang URL-nya kosong), dan kredit **hardcode** di kode:

```tsx
const KAMAPRA_URL = 'https://www.kamapra.my.id/';
<p>Developed by <a href={KAMAPRA_URL} target="_blank" rel="noopener">Kamapra</a></p>
```

- Jangan beri `rel="nofollow"` pada tautan kredit.

**Selesai bila:** seluruh halaman publik sudah membaca dari database dan tidak ada hex inline yang tersisa di komponen section.

### Langkah 11: Autentikasi admin

**Kerjakan:**
- `/admin/login`: email dan password lewat `signInWithPassword`.
- `middleware.ts` (di `src/`): segarkan sesi dan arahkan pengguna yang belum login dari `/admin/*` ke `/admin/login`.
- Layout admin memeriksa di server bahwa user ada di tabel `admins`. Jika bukan admin, keluarkan sesi dan arahkan ke login.
- Tombol keluar.
- Tampilan admin netral dan sederhana (tidak mengikuti gaya retro), nyaman di HP. Navigasi: Pengaturan, Produk, Testimoni, FAQ. Beri `noindex` pada semua halaman `/admin`.

**Selesai bila:** akun admin bisa masuk dan keluar, akun non-admin dan pengunjung tidak bisa membuka halaman admin.

### Langkah 12: Helper upload dan halaman Pengaturan

**Kerjakan:**
- `src/lib/upload.ts` (sisi browser): pasang `browser-image-compression`, validasi tipe (jpg, png, webp) dan ukuran awal maksimum 10 MB, kompres jadi WebP (target di bawah 150 KB untuk testimoni dan di bawah 200 KB untuk gambar lain), unggah ke bucket `media` dengan folder `site/`, `products/`, atau `testimonials/` dan nama file unik, kembalikan URL publik. Sediakan fungsi hapus file lama dari URL publiknya, dan lewati URL yang bukan milik Supabase Storage (path lokal).
- `/admin/pengaturan`: form dikelompokkan menurut `group_name`, jenis input mengikuti kolom `type` (text, textarea, image, url). Validasi: URL harus diawali http atau https, `wa_number` hanya angka (beri petunjuk format `62xxxxxxxxxx`). Simpan lewat server action, lalu `revalidatePath('/')`. Tampilkan notifikasi berhasil atau gagal.

**Selesai bila:** mengubah judul hero atau mengganti logo dari admin langsung terlihat di halaman publik.

### Langkah 13: Admin produk

**Kerjakan:**
- Daftar produk dengan status aktif (toggle) dan pengaturan urutan (tombol naik dan turun).
- Form tambah dan ubah: nama, slug (otomatis dari nama, harus unik), `price_min`, `price_max`, `size_label`, deskripsi, `card_note`, `wa_message` (opsional, beri petunjuk placeholder `{nama_produk}`), thumbnail, gambar carousel (multi upload, urutkan, hapus), dan varian (tambah, hapus, urutkan, harga opsional).
- Hapus produk dengan konfirmasi, termasuk file storage miliknya.
- Validasi: harga bilangan tidak negatif, `price_max` tidak boleh lebih kecil dari `price_min`.
- Semua aksi lewat server action dengan `revalidatePath('/')`.

**Selesai bila:** klien bisa menambah produk lengkap dengan gambar dan varian lalu langsung melihatnya di halaman publik.

### Langkah 14: Admin testimoni dan FAQ

**Kerjakan:**
- Testimoni: pilih gambar, lalu cropper dengan **rasio terkunci 4:5** (`react-easy-crop`), hasil 1080 x 1350 px, kompres WebP, unggah ke `media/testimonials/`. Caption opsional, toggle aktif, urutan, hapus. Tampilkan panduan singkat: crop hanya bagian chat, tutup nomor telepon, pastikan pelanggan mengizinkan.
- FAQ: tambah, ubah, hapus, kategori berupa dropdown tiga nilai tetap, urutan, toggle aktif.

**Selesai bila:** klien bisa mengelola testimoni dan FAQ sepenuhnya dari admin.

### Langkah 15: QA dan siap rilis

**Kerjakan:**
- Hapus route `/dev/ui`.
- Uji akses: pengunjung hanya bisa membaca data aktif dan tidak bisa menulis, admin bisa menulis.
- Uji responsif di 360px, 768px, dan 1280px, serta navigasi keyboard.
- Cek kontras warna utama dan pastikan tidak ada hex inline yang tersisa.
- Buat daftar aset di `public/` yang tidak terpakai dan **minta persetujuan sebelum menghapusnya**.
- Tulis `README.md` singkat: cara setup env, menjalankan seed, membuat admin, dan menjalankan project.
- Pastikan `npm run lint` dan `npm run build` lolos.

---

## 5. Tugas manual pemilik project (bukan agent)

1. Isi `.env.local` dengan `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
2. Jalankan `supabase/seed.sql` di SQL Editor setelah Langkah 5.
3. Pastikan akun admin klien sudah ada di Authentication dan terdaftar di tabel `admins`.
4. Isi variabel lingkungan yang sama di Vercel sebelum deploy.
5. Konfirmasi ke klien: tampilan thumbnail produk yang kosong, logo final dengan latar transparan, dan isi FAQ final.

---

## 6. Checklist akhir

- [ ] Section video dipertahankan dan tampilannya mengikuti `design.md`
- [ ] Semua konten publik berasal dari Supabase
- [ ] Warna dan font mengikuti `design.md`, tanpa hex inline
- [ ] Testimoni rasio 4:5 dengan lightbox dan carousel di mobile
- [ ] Footer memuat kredit "Developed by Kamapra" tanpa `nofollow`
- [ ] Panel admin berfungsi untuk pengaturan, produk, testimoni, dan FAQ
- [ ] Tidak ada `service_role` di repo
- [ ] Lint dan build lolos, README tersedia
