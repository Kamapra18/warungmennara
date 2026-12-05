import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/react"; // ⬅️ Tambahkan ini
import "./globals.css";

const bebasNeue = localFont({
  src: "./fonts/BebasNeue-Regular-latin.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-bebas-neue",
});
const dmSans = localFont({
  src: "./fonts/DMSans-Variable-latin.woff2",
  weight: "400 500",
  style: "normal",
  variable: "--font-dm-sans",
});

const SITE_URL = "https://warungmennara.vercel.app";

export const metadata: Metadata = {
  title: {
    default: "Warung Mennara | Frozen Food Siap Masak di Denpasar, Bali",
    template: "%s | Warung Mennara",
  },
  description:
    "Warung Mennara menyediakan frozen food siap masak di Denpasar, Bali. Lihat pilihan menu, lalu pesan langsung melalui WhatsApp.",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    title: "Warung Mennara | Frozen Food Siap Masak di Denpasar",
    description:
      "Frozen food siap masak dari Warung Mennara, Denpasar, Bali. Lihat menu dan pesan langsung melalui WhatsApp.",
    url: SITE_URL,
    siteName: "Warung Mennara",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Warung Mennara, frozen food siap masak di Denpasar, Bali",
      },
    ],
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Warung Mennara | Frozen Food Siap Masak di Denpasar",
    description:
      "Frozen food siap masak dari Warung Mennara, Denpasar, Bali. Lihat menu dan pesan langsung melalui WhatsApp.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <head />
      <body
        className={`
        ${bebasNeue.variable}
        ${dmSans.variable}
        antialiased
      `}
      >
        {children}
        <Analytics /> 
      </body>
    </html>
  );
}
