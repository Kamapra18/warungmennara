
-- =====================================================
-- Warung Mennara: seed data
-- Jalankan manual di Supabase SQL Editor (bukan otomatis).
-- Aman dijalankan berulang:
-- - URL gambar produk diperbarui jika ID sudah ada.
-- - Data lainnya menggunakan ON CONFLICT DO NOTHING.
-- Berjalan dalam satu transaksi: jika ada error, semua perubahan dibatalkan.
-- =====================================================

begin;

-- ---------- Produk ----------
-- 12 produk dari src/app/components/menu/data.tsx.
-- Harga tunggal disimpan di price_min dengan price_max null.
-- Produk tanpa harga numerik di kartu memakai card_note.
-- URL gambar menggunakan Supabase Storage bucket media/menu.
insert into products (
  id, slug, name, thumbnail_url, price_min, price_max, size_label,
  description, card_note, wa_message, is_active, sort_order
) values
  ('10000000-0000-4000-8000-000000000001', 'pork-slice-marinasi-500gr', 'Pork Slice Marinasi 500gr', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu1.jpg', 70000, null, '500gr', null, null, null, true, 1),
  ('10000000-0000-4000-8000-000000000002', 'urutan-asap-urutan-majemuh', 'Urutan Asap & urutan majemuh', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu5.JPG', 77500, null, null, null, null, null, true, 2),
  ('10000000-0000-4000-8000-000000000003', 'bacon-selection-500gr', 'Bacon Selection (500gr)', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu2.jpg', null, null, '500gr', null, 'Klik untuk lihat varian harga', null, true, 3),
  ('10000000-0000-4000-8000-000000000004', 'samsam-guling', 'Samsam Guling', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu3.jpg', 85000, 160000, null, null, null, null, true, 4),
  ('10000000-0000-4000-8000-000000000005', 'samcam-kum-500gr', 'Samcam Kum 500gr', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu4.jpg', 72500, null, '500gr', null, null, null, true, 5),
  ('10000000-0000-4000-8000-000000000006', 'urutan-biasa-urutan-asap', 'Urutan Biasa & Urutan Asap', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu5-2.jpg', 70000, 75000, null, null, null, null, true, 6),
  ('10000000-0000-4000-8000-000000000007', 'dendeng-babi-asap-sambal-kecombrang', 'Dendeng Babi Asap Sambal Kecombrang', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu7-2.png', 75000, null, null, null, null, null, true, 7),
  ('10000000-0000-4000-8000-000000000008', 'lapchiong', 'Lapchiong', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu8.jpg', 75000, 86000, null, null, null, null, true, 8),
  ('10000000-0000-4000-8000-000000000009', 'bakso', 'Bakso', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu9.jpg', 53000, 58000, null, null, null, null, true, 9),
  ('10000000-0000-4000-8000-000000000010', 'sosis', 'Sosis', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu10.png', 54000, 58000, null, null, null, null, true, 10),
  ('10000000-0000-4000-8000-000000000011', 'babi-goreng-daun-jeruk', 'Babi Goreng Daun Jeruk', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu11.png', 70000, null, null, null, null, null, true, 11),
  ('10000000-0000-4000-8000-000000000012', 'babi-kumkum', 'Babi Kumkum', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu12.jpg', 70000, null, null, null, null, null, true, 12)
on conflict (id) do update
set thumbnail_url = excluded.thumbnail_url;

-- ---------- Gambar produk ----------
-- 25 gambar carousel dari array images pada menu/data.tsx.
-- product_id diambil lewat slug agar tetap benar bila produk sudah ada.
insert into product_images (id, product_id, image_url, alt, sort_order)
select v.id::uuid, p.id, v.image_url, v.alt, v.sort_order
from (values
  ('20000000-0000-4000-8000-000000000001', 'pork-slice-marinasi-500gr', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu1.jpg', 'Pork Slice Marinasi', 1),
  ('20000000-0000-4000-8000-000000000002', 'pork-slice-marinasi-500gr', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu1-1.jpg', 'Pork Slice Marinasi', 2),
  ('20000000-0000-4000-8000-000000000003', 'pork-slice-marinasi-500gr', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu1-2.jpg', 'Pork Slice Marinasi', 3),
  ('20000000-0000-4000-8000-000000000004', 'pork-slice-marinasi-500gr', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu1-3.jpg', 'Pork Slice Marinasi', 4),
  ('20000000-0000-4000-8000-000000000005', 'pork-slice-marinasi-500gr', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu1-4.jpg', 'Pork Slice Marinasi', 5),
  ('20000000-0000-4000-8000-000000000006', 'urutan-asap-urutan-majemuh', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu5.JPG', 'Urutan Babi', 1),
  ('20000000-0000-4000-8000-000000000007', 'urutan-asap-urutan-majemuh', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu6.png', 'Urutan Babi', 2),
  ('20000000-0000-4000-8000-000000000008', 'urutan-asap-urutan-majemuh', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu6-3.png', 'Urutan Babi', 3),
  ('20000000-0000-4000-8000-000000000009', 'bacon-selection-500gr', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu2.jpg', 'Chicken & Pork Bacon', 1),
  ('20000000-0000-4000-8000-000000000010', 'bacon-selection-500gr', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu2-3.png', 'Chicken & Pork Bacon', 2),
  ('20000000-0000-4000-8000-000000000011', 'samsam-guling', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu3.jpg', 'Samsam Guling', 1),
  ('20000000-0000-4000-8000-000000000012', 'samcam-kum-500gr', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu4.jpg', 'Samcam Kum', 1),
  ('20000000-0000-4000-8000-000000000013', 'samcam-kum-500gr', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu4-2.jpg', 'Samcam Kum', 2),
  ('20000000-0000-4000-8000-000000000014', 'urutan-biasa-urutan-asap', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu5-2.jpg', 'Urutan Ayam', 1),
  ('20000000-0000-4000-8000-000000000015', 'urutan-biasa-urutan-asap', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu5-3.jpg', 'Urutan Ayam', 2),
  ('20000000-0000-4000-8000-000000000016', 'dendeng-babi-asap-sambal-kecombrang', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu7-2.png', 'Dendeng Babi', 1),
  ('20000000-0000-4000-8000-000000000017', 'dendeng-babi-asap-sambal-kecombrang', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu7.png', 'Dendeng Babi', 2),
  ('20000000-0000-4000-8000-000000000018', 'lapchiong', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu8.jpg', 'Lapchiong', 1),
  ('20000000-0000-4000-8000-000000000019', 'bakso', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu9.jpg', 'Bakso', 1),
  ('20000000-0000-4000-8000-000000000020', 'bakso', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu9-2.jpg', 'Bakso', 2),
  ('20000000-0000-4000-8000-000000000021', 'sosis', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu10-2.jpg', 'Sosis', 1),
  ('20000000-0000-4000-8000-000000000022', 'sosis', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu10.png', 'Sosis', 2),
  ('20000000-0000-4000-8000-000000000023', 'babi-goreng-daun-jeruk', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu11.png', 'Babi Goreng Daun Jeruk', 1),
  ('20000000-0000-4000-8000-000000000024', 'babi-goreng-daun-jeruk', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu11-2.png', 'Babi Goreng Daun Jeruk', 2),
  ('20000000-0000-4000-8000-000000000025', 'babi-kumkum', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/menu/menu12.jpg', 'Babi Kumkum', 1)
) as v(id, slug, image_url, alt, sort_order)
join products p on p.slug = v.slug
on conflict (id) do update
set image_url = excluded.image_url;

-- ---------- Varian produk ----------
-- 21 varian dari array variants. Placeholder "-" tidak dimasukkan.
-- Varian pada Bacon Selection memiliki harga sendiri sesuai teks.
insert into product_variants (id, product_id, name, price, sort_order)
select v.id::uuid, p.id, v.name, v.price, v.sort_order
from (values
  ('30000000-0000-4000-8000-000000000001', 'pork-slice-marinasi-500gr', 'BBQ', null::numeric, 1),
  ('30000000-0000-4000-8000-000000000002', 'pork-slice-marinasi-500gr', 'BLACKPEPPER', null::numeric, 2),
  ('30000000-0000-4000-8000-000000000003', 'pork-slice-marinasi-500gr', 'TERIYAKI', null::numeric, 3),
  ('30000000-0000-4000-8000-000000000004', 'pork-slice-marinasi-500gr', 'BUMBU BALI PEDAS MANIS', null::numeric, 4),
  ('30000000-0000-4000-8000-000000000005', 'pork-slice-marinasi-500gr', 'BULGOGI', null::numeric, 5),
  ('30000000-0000-4000-8000-000000000006', 'urutan-asap-urutan-majemuh', 'Urutan Majemuh', null::numeric, 1),
  ('30000000-0000-4000-8000-000000000007', 'urutan-asap-urutan-majemuh', 'Urutan Asap Smoky', null::numeric, 2),
  ('30000000-0000-4000-8000-000000000008', 'urutan-asap-urutan-majemuh', 'Urutan Goreng', null::numeric, 3),
  ('30000000-0000-4000-8000-000000000009', 'bacon-selection-500gr', 'Streaky pork bacon', 57000, 1),
  ('30000000-0000-4000-8000-000000000010', 'bacon-selection-500gr', 'Chicken bacon rasher', 70000, 2),
  ('30000000-0000-4000-8000-000000000011', 'bacon-selection-500gr', 'Pork bacon slice', 94000, 3),
  ('30000000-0000-4000-8000-000000000012', 'samsam-guling', 'mini', null::numeric, 1),
  ('30000000-0000-4000-8000-000000000013', 'samsam-guling', 'jumbo', null::numeric, 2),
  ('30000000-0000-4000-8000-000000000014', 'urutan-biasa-urutan-asap', 'Urutan biasa', null::numeric, 1),
  ('30000000-0000-4000-8000-000000000015', 'urutan-biasa-urutan-asap', 'urutan asap', null::numeric, 2),
  ('30000000-0000-4000-8000-000000000016', 'lapchiong', 'Lapchiong BB 500gr', null::numeric, 1),
  ('30000000-0000-4000-8000-000000000017', 'lapchiong', 'Lapchiong Ayam 500gr', null::numeric, 2),
  ('30000000-0000-4000-8000-000000000018', 'bakso', 'Bakso Ayam', null::numeric, 1),
  ('30000000-0000-4000-8000-000000000019', 'bakso', 'Bakso Babi', null::numeric, 2),
  ('30000000-0000-4000-8000-000000000020', 'sosis', 'Sosis Ayam', null::numeric, 1),
  ('30000000-0000-4000-8000-000000000021', 'sosis', 'Sosis Babi', null::numeric, 2)
) as v(id, slug, name, price, sort_order)
join products p on p.slug = v.slug
on conflict do nothing;

-- ---------- Testimoni ----------
-- 5 screenshot yang dipakai di src/app/components/testimoni/data.tsx.
-- Caption memakai teks alt yang sudah ada. Ulasan berbentuk teks tidak di-seed.
-- Gambar testimonial masih menggunakan aset lokal.
insert into testimonials (id, image_url, caption, is_active, sort_order) values
  ('40000000-0000-4000-8000-000000000001', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/ulasan/ulasan1.png', 'Ulasan dari J Landa', true, 1),
  ('40000000-0000-4000-8000-000000000002', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/ulasan/ulasan3.png', 'Ulasan pelanggan lainnya', true, 2),
  ('40000000-0000-4000-8000-000000000003', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/ulasan/ulasan4.png', 'Ulasan pelanggan lainnya', true, 3),
  ('40000000-0000-4000-8000-000000000004', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/ulasan/ulasan5.png', 'Ulasan pelanggan lainnya', true, 4),
  ('40000000-0000-4000-8000-000000000005', 'https://bjtskmdyjteiiekcqypg.supabase.co/storage/v1/object/public/media/ulasan/testimoni1.png', 'Ulasan pelanggan lainnya', true, 5)
on conflict do nothing;

-- ---------- FAQ ----------
-- 10 FAQ dari src/app/components/faq/data.tsx, dikelompokkan per kategori.
-- sort_order dimulai dari 1 pada tiap kategori.
insert into faqs (id, category, question, answer, is_active, sort_order) values
  ('50000000-0000-4000-8000-000000000001', 'Produk', 'Produk mana yang paling diminati?', 'Yang paling banyak diminati saat ini adalah Urutan Smoky (urutan babi asap).', true, 1),
  ('50000000-0000-4000-8000-000000000002', 'Produk', 'Apakah tersedia versi halalnya(ayam)?', 'Ya, tersedia. Kami punya Urutan Ayam sebagai versi halalnya, jadi tetap bisa menikmati cita rasa khas Bali dengan tenang.', true, 2),
  ('50000000-0000-4000-8000-000000000003', 'Produk', 'Berapa lama masa simpan urutan dalam freezer?', 'Kalau kondisi kemasan masih tersegel dengan baik, bisa sampai 1 tahun, kalau sudah terbuka paling bagus di simpam selama 6 bulan', true, 3),
  ('50000000-0000-4000-8000-000000000004', 'Produk', 'Apakah produk sudah matang atau masih mentah?', 'Ada yang sudah matang dan ada yang belum matang (dalam kondisi sudah dilumuri bumbu).', true, 4),
  ('50000000-0000-4000-8000-000000000005', 'Pengiriman', 'Apakah pengiriman tersedia ke seluruh bali atau luar kota juga?', 'Ya, pengiriman tersedia ke seluruh Bali dan juga luar kota dengan menggunakan jasa ekspedisi.', true, 1),
  ('50000000-0000-4000-8000-000000000006', 'Pengiriman', 'Apa saja jasa pengiriman yang digunakan?', 'Kami menggunakan kurir sendiri, ojek online (ojol), dan juga jasa ekspedisi.', true, 2),
  ('50000000-0000-4000-8000-000000000007', 'Pengiriman', 'Bagaimana pengemasan produk agar tetap aman saat pengiriman?', 'Pengemasan disesuaikan dengan jarak tujuan pengiriman, mulai dari menggunakan tas plastik atau goodybag untuk jarak dekat, hingga menggunakan box styrofoam untuk pengiriman yang lebih jauh.', true, 3),
  ('50000000-0000-4000-8000-000000000008', 'Pengiriman', 'Berapa lama produk bisa tahan selama pengiriman?', 'Produk bisa tahan hingga 7 hari, asalkan dikemas dengan baik dan tetap dalam kondisi beku selama pengiriman.', true, 4),
  ('50000000-0000-4000-8000-000000000009', 'Pembayaran', 'Apa saja metode pembayaran yang tersedia?', 'Pembayaran bisa dilakukan secara tunai atau melalui transfer', true, 1),
  ('50000000-0000-4000-8000-000000000010', 'Pembayaran', 'Apakah harga sudah termasuk ongkos kirim?', 'harga belum termasuk ongkos kirim, jadi akan ada biaya tambahan sesuai dengan jarak pengiriman.', true, 2)
on conflict do nothing;

commit;
