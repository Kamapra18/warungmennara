import { Suspense } from 'react';

import { DEFAULT_SITE_SETTINGS, getProducts } from '@/lib/data';
import type { SiteSettings } from '@/lib/types';

import { LabelFrame } from '../ui/LabelFrame';
import { SectionHeader } from '../ui/SectionHeader';
import ProductGrid from './ProductGrid';

interface MenuSectionProps {
  settings: SiteSettings;
}

export default function MenuSection({ settings }: MenuSectionProps) {
  const menuTitle = settings.menu_title || DEFAULT_SITE_SETTINGS.menu_title;
  const menuSubtitle = settings.menu_subtitle || DEFAULT_SITE_SETTINGS.menu_subtitle;
  const waNumber = settings.wa_number || DEFAULT_SITE_SETTINGS.wa_number;
  const waMessageTemplate =
    settings.wa_message_template || DEFAULT_SITE_SETTINGS.wa_message_template;

  return (
    <section
      id="menu"
      className="scroll-mt-24 border-t border-line/70 bg-cream pb-16 pt-20 md:pb-24 md:pt-28"
    >
      <div className="mx-auto max-w-6xl px-4">
        <SectionHeader
          title={menuTitle}
          subtitle={menuSubtitle}
          subtitleClassName="text-brown"
          className="mb-8 md:mb-10"
        />

        <Suspense fallback={<ProductGridSkeleton />}>
          <MenuProducts
            waNumber={waNumber}
            waMessageTemplate={waMessageTemplate}
          />
        </Suspense>
      </div>
    </section>
  );
}

async function MenuProducts({
  waNumber,
  waMessageTemplate,
}: {
  waNumber: string;
  waMessageTemplate: string;
}) {
  const products = await getProducts();

  if (products.length === 0) {
    return (
      <LabelFrame surface="paper" innerClassName="px-6 py-10 text-center">
        <p className="font-heading text-2xl leading-none tracking-[0.5px] text-espresso">
          Menu belum tersedia
        </p>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Silakan cek kembali nanti.
        </p>
      </LabelFrame>
    );
  }

  return (
    <ProductGrid
      products={products}
      waMessageTemplate={waMessageTemplate}
      waNumber={waNumber}
    />
  );
}

function ProductGridSkeleton() {
  return (
    <div role="status" aria-label="Memuat menu">
      <div
        aria-hidden="true"
        className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 xl:grid-cols-4"
      >
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="rounded-lg border-2 border-line bg-paper p-1">
            <div className="rounded border border-dashed border-line p-3 sm:p-4">
              <div className="aspect-square rounded-md bg-sand" />
              <div className="mt-3 h-5 w-3/4 rounded bg-sand" />
              <div className="mt-2 h-4 w-1/2 rounded bg-sand" />
              <div className="mt-3 h-11 rounded bg-sand" />
            </div>
          </div>
        ))}
      </div>
      <span className="sr-only">Memuat menu...</span>
    </div>
  );
}
