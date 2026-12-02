import AdminNav from './AdminNav';

export default function AdminDashboardPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNav />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg border border-gray-200 p-6 md:p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Dashboard Admin</h1>
          <p className="text-gray-600">
            Selamat datang di panel administrasi Warung Mennara.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <LinkAdminCard
              title="Pengaturan"
              description="Kelola judul, kontak, media sosial, dan pengaturan umum."
              href="/admin/pengaturan"
            />
            <LinkAdminCard
              title="Produk"
              description="Kelola daftar produk, varian, gambar, dan urutan tampil."
              href="/admin/produk"
            />
            <LinkAdminCard
              title="Testimoni"
              description="Kelola screenshot testimoni pelanggan dan caption."
              href="/admin/testimoni"
            />
            <LinkAdminCard
              title="FAQ"
              description="Kelola pertanyaan jawab per kategori (Produk, Pengiriman, Pembayaran)."
              href="/admin/faq"
            />
          </div>
        </div>
      </main>
    </div>
  );
}

function LinkAdminCard({
  title,
  description,
  href,
}: {
  title: string;
  description: string;
  href: string;
}) {
  return (
    <a
      href={href}
      className="block p-5 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-md transition-all"
    >
      <h3 className="font-semibold text-gray-900">{title}</h3>
      <p className="mt-1 text-sm text-gray-600">{description}</p>
    </a>
  );
}