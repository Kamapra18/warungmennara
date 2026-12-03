import { Metadata } from 'next';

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

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bg-gray-50 min-h-screen antialiased">
      {children}
    </div>
  );
}