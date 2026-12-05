import { DEFAULT_SITE_SETTINGS, getSiteSettings, getTestimonials } from '@/lib/data';

import { LabelFrame } from '../ui/LabelFrame';
import TestimoniGallery from './TestimoniGallery';

export default async function TestimoniSection() {
  const [testimonials, settings] = await Promise.all([getTestimonials(), getSiteSettings()]);

  if (testimonials.length === 0) {
    return null;
  }

  const title = settings.testimonial_title || DEFAULT_SITE_SETTINGS.testimonial_title;

  return (
    <section id="testimonials" className="scroll-mt-24 border-t border-line/70 bg-cream py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4">
        <LabelFrame variant="single" surface="paper">
          <div className="p-1 md:p-2">
            <TestimoniGallery title={title} testimonials={testimonials} />
          </div>
        </LabelFrame>
      </div>
    </section>
  );
}