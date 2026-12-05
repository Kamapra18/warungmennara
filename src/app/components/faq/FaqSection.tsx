import { DEFAULT_SITE_SETTINGS } from '@/lib/data';
import type { FaqCategory, FaqGroups, SiteSettings } from '@/lib/types';

import { LabelFrame } from '../ui/LabelFrame';
import FaqTabs, { type FaqGroup } from './FaqTabs';

const FAQ_CATEGORIES: FaqCategory[] = ['Produk', 'Pengiriman', 'Pembayaran'];

interface FaqSectionProps {
  settings: SiteSettings;
  faqGroups: FaqGroups;
}

export default function FaqSection({ settings, faqGroups }: FaqSectionProps) {
  const groups: FaqGroup[] = FAQ_CATEGORIES.map((category) => ({
    category,
    items: faqGroups[category],
  })).filter((group) => group.items.length > 0);

  if (groups.length === 0) {
    return null;
  }

  const title = settings.faq_title || DEFAULT_SITE_SETTINGS.faq_title;

  return (
    <section id="faq" className="scroll-mt-24 border-t border-line/70 bg-sand py-16 md:py-24">
      <div className="mx-auto max-w-4xl px-4">
        <LabelFrame variant="single" surface="paper">
          <div className="p-1 md:p-2">
            <FaqTabs title={title} groups={groups} />
          </div>
        </LabelFrame>
      </div>
    </section>
  );
}
