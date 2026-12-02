import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import AdminNav from '../AdminNav';

export const metadata: Metadata = {
  title: {
    default: 'Admin - Warung Mennara',
    template: '%s | Admin Warung Mennara',
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/admin/login');
  }

  console.log('[admin/auth] Checking admin status for user:', user.id, user.email);

  const { data: adminData, error: adminError } = await supabase
    .from('admins')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();

  console.log('[admin/auth] Query result:', { adminData, adminError });

  if (adminError) {
    console.error('[admin/auth] Database error:', adminError);
    // Jangan signOut di sini, biarkan error jelas
    redirect('/admin/login?error=server_error');
  }

  if (!adminData) {
    console.warn('[admin/auth] User not in admins table:', user.id);
    await supabase.auth.signOut();
    redirect('/admin/login?error=unauthorized');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNav />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}