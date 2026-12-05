import type { Metadata } from 'next';

import { ContactSection } from './components/contact/ContactSection';
import Footer from './components/Footer';
import Hero from './components/hero/Hero';
import HeroMenuDivider from './components/hero/HeroMenuDivider';
import Navbar from './components/navbar/Navbar';
import FaqSection from './components/faq/FaqSection';
import MenuSection from './components/menu/MenuSection';
import StructuredData from './components/seo/StructuredData';
import TestimoniSection from './components/testimoni/TestimoniSection';
import VideoUlasanPage from './components/video/video';
import WhatsAppFloatingButton from './components/wa';
import { getFaqs, getSiteSettings } from '@/lib/data';

export const revalidate = 3600;

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
};

export default async function HomePage() {
  const [settings, faqGroups] = await Promise.all([getSiteSettings(), getFaqs()]);
  const logoUrl = settings.logo_url || '/Logo_Mennara_Fiks.png';
  const heroImageUrl = settings.hero_image_url || '/menu/hero3.png';

  return (
    <main className="min-h-screen">
      <StructuredData settings={settings} faqGroups={faqGroups} />
      <Navbar logoUrl={logoUrl} />
      <Hero
        title={settings.hero_title}
        subtitle={settings.hero_subtitle}
        imageUrl={heroImageUrl}
        logoUrl={logoUrl}
        waNumber={settings.wa_number}
      />
      <HeroMenuDivider />
      <MenuSection settings={settings} />
      <TestimoniSection />
      <FaqSection settings={settings} faqGroups={faqGroups} />
      <VideoUlasanPage />
      <ContactSection settings={settings} />
      <WhatsAppFloatingButton waNumber={settings.wa_number} />
      <Footer settings={settings} />
    </main>
  );
}
