import { createClient } from '@/lib/supabase/server';
import ProductsContent from './ProductsContent';

export const metadata = {
  title: 'Kelola Produk | Admin Warung Mennara',
  robots: 'noindex, nofollow',
};

export default async function ProdukPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: adminData, error: adminError } = await supabase
    .from('admins')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (adminError || !adminData) {
    return null;
  }

  const { data: products, error } = await supabase
    .from('products')
    .select(`
      *,
      product_images (*),
      product_variants (*)
    `)
    .order('sort_order', { ascending: true });

  if (error) {
    console.error('[admin/produk] Gagal mengambil produk:', error);
  }

  return <ProductsContent initialProducts={products ?? []} />;
}