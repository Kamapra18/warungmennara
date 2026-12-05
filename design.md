# Design spec: Warung Mennara

Landing page frozen food dengan konten yang bisa diedit klien lewat panel admin (Supabase). Dokumen ini jadi acuan visual dan struktur untuk implementasi di Next.js.

Status: draft untuk dieksekusi. Skema database mengacu ke `warung_mennara_schema.sql`.

---

## 1. Arah desain

Gaya: **label kemasan retro**, hangat dan rustic modern. Terasa seperti label produk dan nota warung, bukan template landing page biasa.

Prinsip:

1. **Satu ciri khas yang konsisten:** bingkai ganda (garis solid di luar, garis putus-putus di dalam), garis titik untuk harga, dan satu stempel di hero.
2. **Hemat dekorasi:** dekorasi dibuat dari CSS (border), bukan gambar. Ringan dan tidak memakan storage.
3. **Isi nomor satu:** foto produk, nama, harga, dan tombol pesan harus paling jelas.
4. **Mudah diedit klien:** semua teks, gambar, dan daftar produk berasal dari database, tidak ada konten penting yang hardcode (kecuali galeri video yang statis).
5. **Terbaca di HP dulu:** mayoritas pengunjung datang dari HP, jadi layout dirancang mobile first.

---

## 2. Design tokens

### Warna

| Token           | Hex       | Fungsi                                                 |
| --------------- | --------- | ------------------------------------------------------ |
| `--cream`       | `#FBF6EE` | Background utama, permukaan bingkai                    |
| `--sand`        | `#F3E6D3` | Background section selang-seling                       |
| `--paper`       | `#FFFDF9` | Permukaan kartu                                        |
| `--brown`       | `#8B5A2B` | Warna utama: tombol, link, harga, bingkai              |
| `--espresso`    | `#3B2418` | Heading, teks utama, navbar, footer                    |
| `--ink-soft`    | `#5A4033` | Teks pendukung                                         |
| `--gold`        | `#D9A441` | Aksen kecil: garis aktif tab, bintang, detail footer   |
| `--line`        | `#E8D9C3` | Border tipis halus                                     |
| `--line-strong` | `#D9BE95` | Border sedang                                          |
| `--placeholder` | `#E8D3B3` | Background foto kosong                                 |
| `--wa`          | `#1B7F45` | Tombol WhatsApp (hijau lebih gelap agar kontras cukup) |

CSS variables:

```css
:root {
  --cream: #fbf6ee;
  --sand: #f3e6d3;
  --paper: #fffdf9;
  --brown: #8b5a2b;
  --espresso: #3b2418;
  --ink-soft: #5a4033;
  --gold: #d9a441;
  --line: #e8d9c3;
  --line-strong: #d9be95;
  --placeholder: #e8d3b3;
  --wa: #1b7f45;
}
```

Aturan pemakaian:

- Perbandingan kasar: sekitar 60% cream dan sand, 30% brown dan espresso, 10% emas dan aksen.
- Emas **tidak dipakai untuk teks di atas background terang** karena kontrasnya rendah. Emas hanya untuk garis, ikon, atau teks di atas espresso.
- Teks putih di atas `--brown` kontrasnya sekitar 5,8:1, dan `--brown` di atas `--cream` sekitar 5,4:1. Keduanya aman untuk teks kecil. Angka ini perkiraan, cek ulang dengan alat kontras sebelum rilis.
- Mockup awal memakai hijau `#2E9E57` untuk WhatsApp, tapi kontras teks putihnya sekitar 3,4:1. Gunakan `--wa` (`#1B7F45`) untuk teks kecil.

### Tipografi

| Peran                             | Font       | Catatan                                |
| --------------------------------- | ---------- | -------------------------------------- |
| Heading, nama produk, angka besar | Bebas Neue | Beri `letter-spacing` 0.5px sampai 1px |
| Body, tombol, harga, label        | DM Sans    | Bobot 400 dan 500 saja                 |

Skala (mobile, desktop):

| Elemen               | Mobile | Desktop |
| -------------------- | ------ | ------- |
| Headline hero        | 36px   | 56px    |
| Judul section        | 28px   | 40px    |
| Nama produk di kartu | 20px   | 22px    |
| Body                 | 16px   | 16px    |
| Teks pendukung       | 14px   | 14px    |
| Label kecil (badge)  | 12px   | 12px    |

Aturan: maksimal dua font, ukuran body minimal 16px, teks di dalam bingkai tidak di bawah 14px, harga memakai DM Sans bobot 500 berwarna `--brown`. Pasang font lewat `next/font` agar tidak ada layout shift.

### Bentuk, jarak, dan garis

| Token                              | Nilai                     |
| ---------------------------------- | ------------------------- |
| Radius kecil (badge, tombol kecil) | 4px                       |
| Radius tombol                      | 6px                       |
| Radius foto dalam bingkai          | 6px                       |
| Radius bingkai luar                | 8px                       |
| Jarak antar section                | 64px mobile, 96px desktop |
| Padding konten container           | 16px mobile, 24px desktop |
| Lebar maksimum konten              | 1120px                    |
| Area sentuh minimum                | 44px x 44px               |

---

## 3. Komponen

### 3.1 Bingkai ganda (`LabelFrame`)

Komponen dasar yang dipakai hero, kartu produk, modal, FAQ, dan kontak.

- Luar: `border: 2px solid var(--brown)`, `border-radius: 8px`, `padding: 4px`, background `--cream` atau `--paper`.
- Dalam: `border: 1px dashed var(--brown)` (hero memakai 1.5px), `border-radius: 4px`, padding sesuai konteks (8px di kartu, 14px sampai 18px di hero dan modal).
- Pakai penuh di hero, kartu menu, dan modal. Di bagian lain (FAQ, kontak) cukup satu garis agar halaman tidak terasa penuh.

### 3.2 Tombol

| Varian           | Gaya                                                                                     |
| ---------------- | ---------------------------------------------------------------------------------------- |
| Utama            | Background `--brown`, teks `--paper`, radius 6px, padding 10px 18px, teks 14px bobot 500 |
| Sekunder         | Border 1.5px `--brown`, teks `--brown`, background transparan                            |
| WhatsApp         | Background `--wa`, teks putih, radius 6px, ikon WhatsApp di kiri                         |
| Di atas espresso | Border 1.5px `--gold`, teks `--gold`                                                     |

State: hover menaikkan kartu atau tombol 2px dengan transisi 200ms, `:focus-visible` memakai outline 2px `--gold` dengan offset 2px, dan tombol tidak dinonaktifkan tanpa alasan jelas.

### 3.3 Stempel (`Stamp`)

- Lingkaran 64px, border 2px `--brown`, teks Bebas Neue 15px, rotasi 12 derajat.
- Isi default: "Frozen siap masak". Hanya satu di hero, jangan diulang di kartu.
- Posisi: pojok kanan atas bingkai hero, sedikit keluar dari garis.
- Beri `aria-hidden="true"` karena sifatnya dekoratif.
- Di layar sempit, geser ke atas judul atau perkecil jadi 52px agar tidak menutupi teks.

### 3.4 Baris harga (`PriceRow`)

Nama atau label di kiri, garis titik mengisi ruang, nilai di kanan.

- Garis titik: `border-bottom: 1.5px dotted var(--brown)`, `flex: 1`, margin horizontal 5px sampai 6px.
- Dipakai untuk harga di kartu, daftar varian di modal, dan pemisah baris FAQ.
- Logika tampilan harga:
  - `price_min` sama dengan `price_max` atau `price_max` kosong: tampil "Rp70.000".
  - `price_min` lebih kecil dari `price_max`: tampil "Rp85.000 - Rp100.000".
  - Keduanya kosong: tampil `card_note` (contoh "Klik untuk lihat varian harga").

### 3.5 Kartu produk (`ProductCard`)

- `LabelFrame` dengan padding dalam 8px.
- Foto rasio 4:3, radius 6px. Badge ukuran (misal "500gr") di pojok kiri atas foto, background `--cream`, border 1.5px `--brown`.
- Nama produk (Bebas Neue 20px), lalu `PriceRow`, lalu tombol utama "Order now" selebar kartu.
- Kartu seluruhnya bisa diklik untuk membuka modal detail. Tombol "Order now" membuka modal yang sama.
- Thumbnail kosong: tampilkan inisial nama produk (Bebas Neue 30px, warna `#C9A878`) di atas `--sand`. Tampilan final menunggu konfirmasi klien.

### 3.6 Modal detail produk

- Desktop: modal di tengah, lebar maksimum 520px. Mobile: bottom sheet yang naik dari bawah, tinggi maksimum 90% layar.
- Isi berurutan: carousel gambar (rasio 4:3, titik indikator), label kecil "Detail produk", nama produk, harga, daftar varian dengan `PriceRow` (nama varian kiri, ukuran atau harga kanan), tombol WhatsApp.
- Tutup lewat tombol X, klik di luar modal, atau tombol Escape. Fokus dikunci di dalam modal selama terbuka.

### 3.7 Tombol WhatsApp dan tautan pesan

Template pesan global disimpan di `site_settings` dengan key `wa_message_template`. Isi default: `Halo, saya mau pesan {nama_produk}`. Kolom `wa_message` di produk menimpa template global kalau terisi.

```ts
const message = (product.wa_message ?? settings.wa_message_template).replace(
  "{nama_produk}",
  product.name,
);
const href = `https://wa.me/${settings.wa_number}?text=${encodeURIComponent(message)}`;
```

Tombol WhatsApp melayang ("Chat kami") tetap ada di pojok kanan bawah semua halaman, ukuran sentuh minimal 48px.

### 3.8 FAQ (`FaqTabs`)

- Tab tetap tiga: Produk, Pengiriman, Pembayaran (dikunci di database).
- Tab aktif: teks `--brown` bobot 500 dengan garis bawah 3px `--gold`.
- Baris pertanyaan dipisah garis titik, ikon plus di kanan berputar jadi minus saat dibuka. Jawaban muncul dengan transisi tinggi 200ms.
- Gunakan elemen yang bisa diakses keyboard (`button` dengan `aria-expanded`).

### 3.9 Kartu testimoni (`TestimonialCard`)

Spesifikasi lengkap ada di bagian 5.

### 3.10 Navbar

- Background `--espresso`, teks `--cream`, logo kiri, tautan Menu, Testimoni, FAQ, Kontak, dan tombol kecil "Order via WhatsApp" di kanan.
- Mobile: menu hamburger yang membuka panel penuh, tombol WhatsApp tetap terlihat.
- Menempel di atas saat scroll dengan tinggi maksimum 64px.

---

## 4. Struktur halaman

| No  | Section               | Isi                                                                | Sumber data                                                                |
| --- | --------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| 1   | Navbar                | Logo, tautan, tombol WhatsApp                                      | `site_settings`                                                            |
| 2   | Hero                  | Headline, subjudul, dua tombol, foto produk, stempel               | `site_settings`                                                            |
| 3   | Menu                  | Grid kartu produk dan modal detail                                 | `products`, `product_images`, `product_variants`                           |
| 4   | Cara pesan (opsional) | Tiga langkah: pilih menu, chat WhatsApp, konfirmasi dan pengiriman | Statis atau tambah key di `site_settings`                                  |
| 5   | Testimoni             | Galeri screenshot pelanggan                                        | `testimonials`                                                             |
| 6   | FAQ                   | Tiga tab pertanyaan                                                | `faqs`                                                                     |
| 7   | Video (statis)        | Galeri video pendek dengan slider, tampil di bingkai `LabelFrame`  | File di `public/video/`, daftar hardcode di komponen (tidak dari database) |
| 8   | Kontak                | Alamat, telepon, email, sosmed, tombol WhatsApp                    | `site_settings`                                                            |
| 9   | Footer                | Logo, hak cipta, sosmed, kredit developer                          | `site_settings` dan kode                                                   |

Catatan:

- Section video **dipertahankan sebagai konten statis**: file ada di `public/video/`, daftar video hardcode di komponen, tidak ada tabel database dan klien tidak bisa mengeditnya lewat admin. Tampilannya mengikuti desain ini (bingkai `LabelFrame`, warna dan font dari token). Pakai `preload="metadata"`, tanpa autoplay, dan `playsInline` agar ringan di HP.
- Background section berselang-seling: hero `--sand`, menu `--cream`, cara pesan `--sand`, testimoni `--cream`, FAQ `--sand`, video `--cream`, kontak `--sand`, footer `--espresso`.
- Judul section memakai Bebas Neue dengan garis titik memanjang di sebelah kanan judul (pola yang sama dengan `PriceRow`).
- Section "Cara pesan" bersifat opsional dan isinya perlu dikonfirmasi ke klien sebelum dipasang (misalnya soal pengiriman dan minimal order).

### Grid menu

| Layar                        | Kolom                              |
| ---------------------------- | ---------------------------------- |
| Mobile (di bawah 640px)      | 2 kolom                            |
| Tablet (640px sampai 1023px) | 3 kolom                            |
| Desktop (1024px ke atas)     | 3 kolom, atau 4 jika produk banyak |

Urutan kartu mengikuti `sort_order`, dan hanya produk dengan `is_active = true` yang tampil.

---

## 5. Testimoni (screenshot)

Mayoritas testimoni datang lewat WhatsApp, jadi ditampilkan sebagai screenshot.

### Spesifikasi gambar

| Aspek         | Nilai                           |
| ------------- | ------------------------------- |
| Rasio         | **4:5 (portrait)**              |
| Ukuran simpan | 1080 x 1350 px                  |
| Format        | WebP, kualitas sekitar 80       |
| Target ukuran | Di bawah 150 KB per gambar      |
| Bucket        | `media`, folder `testimonials/` |

### Alur upload di panel admin

1. Klien memilih screenshot dari HP atau komputer.
2. Muncul cropper dengan **rasio terkunci 4:5**. Klien menggeser dan memperbesar sesuai bagian chat yang ingin ditampilkan.
3. Hasil crop dikompres di browser, diubah ke WebP lebar 1080 px, lalu diunggah ke Supabase Storage.
4. URL disimpan di kolom `image_url`. Keterangan singkat (`caption`) bersifat opsional.

### Tampilan di halaman

- Kartu memakai `aspect-ratio: 4 / 5` dan `object-fit: cover`, sehingga gambar lama dengan rasio berbeda tetap rapi.
- Desktop: grid 3 kolom. Mobile: carousel geser dengan lebar kartu sekitar 75% layar dan tepi kartu berikutnya sedikit terlihat.
- Kartu memakai `LabelFrame` dengan bingkai tunggal.
- Klik gambar membuka tampilan penuh (lightbox) supaya teks chat terbaca. Lightbox mendukung tombol Escape dan geser kiri kanan.
- Atribut `alt` diisi dari `caption`, atau teks default "Testimoni pelanggan Warung Mennara".

### Panduan untuk klien saat memilih screenshot

- Crop hanya bagian percakapan (buang status bar dan header aplikasi).
- Pilih 6 sampai 8 bubble yang paling berisi.
- Tutup nomor telepon dan informasi pribadi pelanggan.
- Pastikan pelanggan sudah mengizinkan testimoninya ditampilkan.
- Tampilkan hanya testimoni asli, jangan diubah atau dibuat sendiri.

---

## 6. Footer dan kredit developer

Isi footer berurutan:

1. Logo dan nama (dari `logo_url` dan teks footer).
2. Ikon sosmed (Instagram, TikTok, Facebook) dari `site_settings`. Ikon yang URL-nya kosong tidak ditampilkan.
3. Teks hak cipta dari `footer_text`.
4. Baris kredit: **Developed by Kamapra**, dengan "Kamapra" sebagai tautan.

Kredit developer ditulis di **kode (hardcode)**, bukan di database, supaya tidak ikut terhapus saat klien mengedit pengaturan.

```tsx
const KAMAPRA_URL = "https://www.kamapra.my.id/";

<p className="text-sm">
  Developed by{" "}
  <a href={KAMAPRA_URL} target="_blank" rel="noopener" className="underline">
    Kamapra
  </a>
</p>;
```

Catatan teknis:

- Jangan beri `rel="nofollow"` kalau tujuannya backlink. `rel="noopener"` saja sudah cukup untuk keamanan.
- Tautan sebaiknya muncul di semua halaman lewat komponen footer bersama.
- Teks tautan sederhana ("Kamapra") sudah cukup. Nilai SEO backlink dari satu situs kecil tidak besar, jadi anggap ini sebagai kredit dan portofolio dulu.
- Sebaiknya kredit ini disepakati dengan klien, karena situsnya milik mereka.
- Warna teks kredit: `--line` di atas `--espresso`, tautan bergaris bawah dan berubah `--gold` saat hover.

---

## 7. Interaksi dan gerak

### 7.1 Prinsip animasi

Animasi harus membuat website terasa hidup, responsif, dan profesional tanpa menghilangkan karakter label kemasan retro, hangat, dan rustic modern.

- Gunakan gerakan yang halus, singkat, dan memiliki tujuan.
- Prioritaskan konten, foto produk, harga, dan tombol pemesanan. Animasi tidak boleh menghambat pengguna menemukan informasi atau memesan.
- Hindari animasi berlebihan, gerakan terus-menerus, efek parallax yang kuat, dan dekorasi bergerak tanpa fungsi.
- Pertahankan performa, terutama pada perangkat mobile.
- Hormati `prefers-reduced-motion`. Untuk pengguna yang mengaktifkannya, nonaktifkan atau sederhanakan gerakan masuk, parallax, stagger, dan perpindahan. Informasi dan fungsi tetap harus tersedia.
- Jangan menyembunyikan konten penting hanya karena animasi belum berjalan atau JavaScript gagal.

### 7.2 Teknologi animasi

Gunakan:

- **GSAP** untuk animasi terorkestrasi dan transisi yang membutuhkan kontrol timeline.
- **ScrollTrigger** untuk animasi yang dipicu ketika elemen memasuki atau meninggalkan viewport.
- **`@gsap/react`** (`useGSAP`) untuk integrasi dengan React dan pengelolaan lifecycle serta cleanup animasi.
- **CSS transition** untuk interaksi sederhana seperti perubahan warna, hover tombol, focus, dan state kecil yang tidak membutuhkan GSAP.

Registrasikan plugin GSAP yang diperlukan secara eksplisit. Gunakan GSAP hanya pada komponen yang membutuhkan animasi, jangan menjadikan seluruh komponen client component hanya demi animasi. Pastikan setiap animasi dibersihkan saat komponen dilepas dan tidak membuat trigger atau listener ganda.

### 7.3 Perilaku animasi per elemen

| Elemen                          | Perilaku                                                                                                                                                                                       |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero                            | Headline, subjudul, tombol, foto produk, dan `Stamp` masuk secara berurutan dengan fade dan pergeseran kecil. `Stamp` boleh memakai rotasi ringan saat masuk, lalu berhenti.                   |
| Section                         | Judul dan konten section muncul saat memasuki viewport menggunakan ScrollTrigger. Gunakan stagger ringan untuk kelompok elemen.                                                                |
| Kartu produk                    | Stagger reveal saat grid masuk viewport. Hover naik 2 sampai 4px, border mengeras ke `--espresso`, sekitar 200ms.                                                                              |
| Tombol                          | Hover menggelapkan background sedikit, saat ditekan bergeser 1px. Gunakan CSS untuk interaksi sederhana.                                                                                       |
| Modal produk                    | Desktop: fade dan skala dari 0.98 ke 1. Mobile: naik dari bawah. Durasi sekitar 250ms, animasi keluar juga harus halus.                                                                        |
| Navbar                          | Tetap menempel di atas dengan tinggi maksimum 64px. Perubahan state saat scroll harus halus dan tidak menyebabkan layout meloncat. Menu mobile membuka dan menutup dengan transisi yang jelas. |
| FAQ                             | Jawaban membuka dan menutup dengan transisi tinggi sekitar 200ms, ikon plus berputar atau berubah menjadi minus.                                                                               |
| Testimoni                       | Carousel mendukung geser sentuh di mobile serta panah dan indikator di desktop. Perpindahan lightbox halus dan tetap mendukung keyboard.                                                       |
| Video (statis)                  | Muncul saat memasuki viewport dengan fade ringan. Video tidak autoplay, slider berpindah dengan transisi halus, dan video tidak dimuat atau diputar sebelum dibutuhkan.                        |
| WhatsApp dan micro-interactions | Berikan feedback visual ringan pada hover, focus, dan active tanpa gerakan berulang yang mengganggu.                                                                                           |

### 7.4 Aturan ScrollTrigger dan responsif

- Gunakan trigger berdasarkan viewport dengan titik mulai dan akhir yang konsisten dan sesuai konteks section.
- Hindari pinning section yang panjang atau memaksa pengguna menunggu animasi.
- Jangan mengunci scroll halaman untuk efek dekoratif.
- Periksa posisi trigger setelah gambar atau konten dinamis selesai dimuat. Refresh ScrollTrigger bila perubahan layout memang membutuhkannya.
- Sesuaikan jarak gerak dan jumlah elemen stagger untuk layar kecil. Jangan mengandalkan hover karena perangkat sentuh tidak memilikinya.
- Pastikan animasi tidak mengubah ukuran layout secara mendadak atau menimbulkan horizontal overflow.
- Animasikan hanya `transform` dan `opacity`. Hindari properti yang memicu reflow seperti `width`, `top`, atau `margin`, kecuali accordion FAQ yang memang membutuhkan transisi tinggi.
- Foto utama di hero (elemen terbesar yang tampil pertama) tidak boleh menunggu animasi untuk terlihat. Beri durasi sangat singkat, atau animasikan elemen teks di sekitarnya saja.

### 7.5 Aksesibilitas dan fallback

- Hormati `prefers-reduced-motion` melalui `gsap.matchMedia()` atau mekanisme yang setara.
- Saat reduced motion aktif, tampilkan konten dalam keadaan akhir tanpa animasi masuk, parallax, atau stagger.
- Semua interaksi tetap dapat digunakan dengan keyboard dan sentuhan.
- Fokus, `aria-expanded`, dan status modal tidak boleh bergantung pada selesainya animasi.
- Pastikan elemen tidak tertinggal dalam keadaan `opacity: 0` atau tersembunyi jika animasi tidak dijalankan.

---

## 8. Aksesibilitas

- Kontras teks minimal 4,5:1 untuk teks kecil. Cek ulang semua pasangan warna sebelum rilis.
- Semua gambar produk memiliki `alt` dari nama produk. Elemen dekoratif (stempel, garis titik) memakai `aria-hidden`.
- Seluruh elemen interaktif bisa dijangkau keyboard dan memiliki fokus yang jelas.
- Modal mengunci fokus, menutup dengan Escape, dan mengembalikan fokus ke tombol pemicu.
- Area sentuh minimal 44px.
- Tautan WhatsApp dan sosmed memiliki label teks untuk pembaca layar.

---

## 9. Pemetaan data ke Supabase

| Kebutuhan UI                       | Tabel dan kolom                                                                                                                   |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Judul, subjudul, gambar hero, logo | `site_settings`: `hero_title`, `hero_subtitle`, `hero_image_url`, `logo_url`                                                      |
| Judul section                      | `site_settings`: `menu_title`, `menu_subtitle`, `testimonial_title`, `faq_title`, `contact_title`                                 |
| Kontak                             | `site_settings`: `address`, `phone`, `wa_number`, `email`                                                                         |
| Sosmed                             | `site_settings`: `instagram_url`, `tiktok_url`, `facebook_url`                                                                    |
| Teks footer                        | `site_settings`: `footer_text`                                                                                                    |
| Template pesan WhatsApp            | `site_settings`: `wa_message_template`                                                                                            |
| Produk                             | `products`: `name`, `thumbnail_url`, `price_min`, `price_max`, `size_label`, `card_note`, `wa_message`, `is_active`, `sort_order` |
| Gambar carousel                    | `product_images`: `image_url`, `alt`, `sort_order`                                                                                |
| Varian                             | `product_variants`: `name`, `price`, `sort_order`                                                                                 |
| Testimoni                          | `testimonials`: `image_url`, `caption`, `is_active`, `sort_order`                                                                 |
| FAQ                                | `faqs`: `category`, `question`, `answer`, `is_active`, `sort_order`                                                               |
| Video                              | Tidak memakai database. File statis di `public/video/`, daftar hardcode di komponen                                               |

Pengambilan data: gunakan server component Next.js dengan ISR atau `revalidate`, dan panggil revalidate dari panel admin setelah simpan agar perubahan cepat tampil. Gambar ditampilkan lewat `next/image` agar ukurannya dioptimasi.

---

## 10. Catatan implementasi

- Kerangka: Next.js dengan App Router dan Tailwind CSS. Token warna di bagian 2 dipetakan ke konfigurasi Tailwind atau CSS variables.
- Animasi terorkestrasi menggunakan GSAP, ScrollTrigger, dan `@gsap/react`. Gunakan `useGSAP` untuk lifecycle dan cleanup pada komponen React yang membutuhkan animasi.
- Gunakan CSS transition untuk state sederhana. GSAP bukan pengganti semua transisi CSS.
- Dekorasi bingkai, garis titik, dan stempel murni CSS. Tidak ada tekstur gambar.
- Panel admin memakai tampilan netral yang sederhana, tidak perlu mengikuti gaya retro halaman publik. Animasi GSAP difokuskan pada pengalaman halaman publik kecuali ada kebutuhan admin yang jelas.
- Batasi ukuran upload dan kompres gambar di browser untuk menjaga storage gratis.
