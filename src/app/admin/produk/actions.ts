'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { Product, ProductImage, ProductVariant } from '@/lib/types';

export interface ProductFormData {
  name: string;
  slug: string;
  thumbnail_url: string | null;
  price_min: number | null;
  price_max: number | null;
  size_label: string | null;
  description: string | null;
  card_note: string | null;
  wa_message: string | null;
  is_active: boolean;
  sort_order: number;
  images: ProductImageInput[];
  variants: ProductVariantInput[];
}

export interface ProductImageInput {
  id?: string;
  image_url: string;
  alt: string | null;
  sort_order: number;
  _delete?: boolean;
}

export interface ProductVariantInput {
  id?: string;
  name: string;
  price: number | null;
  sort_order: number;
  _delete?: boolean;
}

export interface ProductsListResult {
  products: (Product & { product_images: ProductImage[]; product_variants: ProductVariant[] })[];
  error?: string;
}

export interface ProductActionResult {
  success: boolean;
  product?: Product;
  error?: string;
}

async function verifyAdmin(supabase: Awaited<ReturnType<typeof createClient>>) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Tidak terautentikasi');
  }

  const { data: adminData, error: adminError } = await supabase
    .from('admins')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (adminError || !adminData) {
    throw new Error('Akses ditolak: bukan admin');
  }

  return user;
}

export async function getAdminProducts(): Promise<ProductsListResult> {
  const supabase = await createClient();
  await verifyAdmin(supabase);

  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      product_images (*),
      product_variants (*)
    `)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[admin/products] Gagal mengambil produk:', error);
    return { products: [], error: error.message };
  }

  return { products: data as ProductsListResult['products'] };
}

export async function createProduct(formData: ProductFormData): Promise<ProductActionResult> {
  const supabase = await createClient();
  await verifyAdmin(supabase);

  const { images, variants, ...productData } = formData;

  // Validasi
  if (!productData.name || !productData.slug) {
    return { success: false, error: 'Nama dan slug wajib diisi' };
  }

  // Validasi harga
  if (productData.price_min !== null && productData.price_min < 0) {
    return { success: false, error: 'Harga minimum tidak boleh negatif' };
  }
  if (productData.price_max !== null && productData.price_max < 0) {
    return { success: false, error: 'Harga maksimum tidak boleh negatif' };
  }
  if (productData.price_min !== null && productData.price_max !== null && productData.price_max < productData.price_min) {
    return { success: false, error: 'Harga maksimum tidak boleh lebih kecil dari harga minimum' };
  }

  // Insert product
  const { data: product, error: productError } = await supabase
    .from('products')
    .insert({
      ...productData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (productError) {
    if (productError.code === '23505') {
      return { success: false, error: 'Slug sudah digunakan. Gunakan slug lain.' };
    }
    console.error('[admin/products] Gagal membuat produk:', productError);
    return { success: false, error: productError.message };
  }

  // Insert images
  if (images.length > 0) {
    const imagesToInsert = images
      .filter((img) => !img._delete)
      .map((img, index) => ({
        product_id: product.id,
        image_url: img.image_url,
        alt: img.alt,
        sort_order: img.sort_order ?? index,
      }));

    const { error: imagesError } = await supabase.from('product_images').insert(imagesToInsert);
    if (imagesError) {
      console.error('[admin/products] Gagal menyimpan gambar:', imagesError);
      // Rollback product
      await supabase.from('products').delete().eq('id', product.id);
      return { success: false, error: imagesError.message };
    }
  }

  // Insert variants
  if (variants.length > 0) {
    const variantsToInsert = variants
      .filter((v) => !v._delete)
      .map((v, index) => ({
        product_id: product.id,
        name: v.name,
        price: v.price,
        sort_order: v.sort_order ?? index,
      }));

    const { error: variantsError } = await supabase.from('product_variants').insert(variantsToInsert);
    if (variantsError) {
      console.error('[admin/products] Gagal menyimpan varian:', variantsError);
      // Rollback
      await supabase.from('products').delete().eq('id', product.id);
      return { success: false, error: variantsError.message };
    }
  }

  revalidatePath('/admin/produk');
  revalidatePath('/');

  return { success: true, product };
}

export async function updateProduct(id: string, formData: ProductFormData): Promise<ProductActionResult> {
  const supabase = await createClient();
  await verifyAdmin(supabase);

  const { images, variants, ...productData } = formData;

  // Validasi
  if (!productData.name || !productData.slug) {
    return { success: false, error: 'Nama dan slug wajib diisi' };
  }

  if (productData.price_min !== null && productData.price_min < 0) {
    return { success: false, error: 'Harga minimum tidak boleh negatif' };
  }
  if (productData.price_max !== null && productData.price_max < 0) {
    return { success: false, error: 'Harga maksimum tidak boleh negatif' };
  }
  if (productData.price_min !== null && productData.price_max !== null && productData.price_max < productData.price_min) {
    return { success: false, error: 'Harga maksimum tidak boleh lebih kecil dari harga minimum' };
  }

  // Update product
  const { data: product, error: productError } = await supabase
    .from('products')
    .update({
      ...productData,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (productError) {
    if (productError.code === '23505') {
      return { success: false, error: 'Slug sudah digunakan. Gunakan slug lain.' };
    }
    console.error('[admin/products] Gagal mengupdate produk:', productError);
    return { success: false, error: productError.message };
  }

  // Handle images - delete marked ones
  const imagesToDelete = images.filter((img) => img._delete && img.id);
  if (imagesToDelete.length > 0) {
    const imageIds = imagesToDelete.map((img) => img.id!);
    const { error: deleteImagesError } = await supabase
      .from('product_images')
      .delete()
      .in('id', imageIds);

    if (deleteImagesError) {
      console.error('[admin/products] Gagal menghapus gambar:', deleteImagesError);
      // Note: We don't rollback here as product is already updated
    }
  }

  // Update/Insert images
  const imagesToUpsert = images
    .filter((img) => !img._delete)
    .map((img, index) => ({
      id: img.id,
      product_id: product.id,
      image_url: img.image_url,
      alt: img.alt,
      sort_order: img.sort_order ?? index,
    }));

  if (imagesToUpsert.length > 0) {
    const { error: imagesError } = await supabase.from('product_images').upsert(imagesToUpsert, {
      onConflict: 'id',
    });
    if (imagesError) {
      console.error('[admin/products] Gagal menyimpan gambar:', imagesError);
      return { success: false, error: imagesError.message };
    }
  }

  // Handle variants - delete marked ones
  const variantsToDelete = variants.filter((v) => v._delete && v.id);
  if (variantsToDelete.length > 0) {
    const variantIds = variantsToDelete.map((v) => v.id!);
    const { error: deleteVariantsError } = await supabase
      .from('product_variants')
      .delete()
      .in('id', variantIds);

    if (deleteVariantsError) {
      console.error('[admin/products] Gagal menghapus varian:', deleteVariantsError);
    }
  }

  // Update/Insert variants
  const variantsToUpsert = variants
    .filter((v) => !v._delete)
    .map((v, index) => ({
      id: v.id,
      product_id: product.id,
      name: v.name,
      price: v.price,
      sort_order: v.sort_order ?? index,
    }));

  if (variantsToUpsert.length > 0) {
    const { error: variantsError } = await supabase.from('product_variants').upsert(variantsToUpsert, {
      onConflict: 'id',
    });
    if (variantsError) {
      console.error('[admin/products] Gagal menyimpan varian:', variantsError);
      return { success: false, error: variantsError.message };
    }
  }

  revalidatePath('/admin/produk');
  revalidatePath('/');

  return { success: true, product };
}

export async function deleteProduct(id: string): Promise<ProductActionResult> {
  const supabase = await createClient();
  await verifyAdmin(supabase);

  // Get product images first to delete from storage
  const { data: images, error: imagesError } = await supabase
    .from('product_images')
    .select('image_url')
    .eq('product_id', id);

  if (imagesError) {
    console.error('[admin/products] Gagal mengambil gambar untuk dihapus:', imagesError);
  }

  // Delete product (cascade will delete images and variants)
  const { error: productError } = await supabase.from('products').delete().eq('id', id);

  if (productError) {
    console.error('[admin/products] Gagal menghapus produk:', productError);
    return { success: false, error: productError.message };
  }

  // Delete images from storage
  if (images) {
    for (const img of images) {
      try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
        if (supabaseUrl && anonKey && img.image_url) {
          const urlObj = new URL(img.image_url);
          const pathMatch = urlObj.pathname.match(/\/storage\/v1\/object\/public\/media\/(.+)/);
          if (pathMatch) {
            const path = pathMatch[1];
            await fetch(`${supabaseUrl}/storage/v1/object/media/${path}`, {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${anonKey}` },
            });
          }
        }
      } catch (e) {
        console.warn('[admin/products] Gagal hapus file storage:', e);
      }
    }
  }

  revalidatePath('/admin/produk');
  revalidatePath('/');

  return { success: true };
}

export async function toggleProductActive(id: string, isActive: boolean): Promise<ProductActionResult> {
  const supabase = await createClient();
  await verifyAdmin(supabase);

  const { error } = await supabase
    .from('products')
    .update({ is_active: isActive, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('[admin/products] Gagal toggle status:', error);
    return { success: false, error: error.message };
  }

  revalidatePath('/admin/produk');
  revalidatePath('/');

  return { success: true };
}

export async function updateProductSortOrder(updates: { id: string; sort_order: number }[]): Promise<ProductActionResult> {
  const supabase = await createClient();
  await verifyAdmin(supabase);

  const upserts = updates.map((u) => ({
    id: u.id,
    sort_order: u.sort_order,
    updated_at: new Date().toISOString(),
  }));

  const { error } = await supabase.from('products').upsert(upserts, { onConflict: 'id' });

  if (error) {
    console.error('[admin/products] Gagal update urutan:', error);
    return { success: false, error: error.message };
  }

  revalidatePath('/admin/produk');
  revalidatePath('/');

  return { success: true };
}