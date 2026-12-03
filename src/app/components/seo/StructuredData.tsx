import { BUSINESS_HOURS, BUSINESS_INFO } from '@/lib/business';
import type { FaqCategory, FaqGroups, SiteSettings } from '@/lib/types';
import { parseCoordinates } from '@/lib/maps';

const FAQ_CATEGORIES: FaqCategory[] = ['Produk', 'Pengiriman', 'Pembayaran'];

interface StructuredDataProps {
  settings: SiteSettings;
  faqGroups: FaqGroups;
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function buildPostalAddress(address: string) {
  const parts = address
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length >= 3) {
    const regionPart = parts[parts.length - 1];
    const postalMatch = regionPart.match(/^(.*?)\s+(\d{5})$/);
    const addressRegion = postalMatch?.[1].trim() || regionPart;

    return {
      '@type': 'PostalAddress',
      streetAddress: parts.slice(0, -2).join(', '),
      addressLocality: parts[parts.length - 2],
      addressRegion,
      ...(postalMatch ? { postalCode: postalMatch[2] } : {}),
      addressCountry: 'ID',
    };
  }

  return {
    '@type': 'PostalAddress',
    streetAddress: address,
    addressCountry: 'ID',
  };
}

function buildOpeningHoursSpecification() {
  const grouped = new Map<
    string,
    { opens: string; closes: string; days: string[] }
  >();

  for (const hour of BUSINESS_HOURS) {
    if (!hour.opens || !hour.closes) continue;

    const key = `${hour.opens}-${hour.closes}`;
    const group = grouped.get(key);

    if (group) {
      group.days.push(hour.dayOfWeek);
    } else {
      grouped.set(key, {
        opens: hour.opens,
        closes: hour.closes,
        days: [hour.dayOfWeek],
      });
    }
  }

  return Array.from(grouped.values()).map(({ opens, closes, days }) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: days,
    opens,
    closes,
  }));
}

function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function buildFaqQuestions(faqGroups: FaqGroups) {
  const seen = new Set<string>();
  const questions: Array<{
    '@type': 'Question';
    name: string;
    acceptedAnswer: { '@type': 'Answer'; text: string };
  }> = [];

  for (const category of FAQ_CATEGORIES) {
    for (const faq of faqGroups[category] ?? []) {
      const questionKey = faq.question.trim().toLocaleLowerCase('id-ID');
      const answerKey = faq.answer.trim();

      if (!questionKey || !answerKey || seen.has(questionKey)) continue;

      seen.add(questionKey);
      questions.push({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      });
    }
  }

  return questions;
}

export default function StructuredData({ settings, faqGroups }: StructuredDataProps) {
  const sameAs = [
    settings.instagram_url,
    settings.tiktok_url,
    settings.facebook_url,
  ].filter(isHttpUrl);
  const questions = buildFaqQuestions(faqGroups);

  const businessSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'FoodEstablishment',
    '@id': `${BUSINESS_INFO.website}/#business`,
    name: BUSINESS_INFO.name,
    url: BUSINESS_INFO.website,
    image: `${BUSINESS_INFO.website}/og-image.png`,
    openingHoursSpecification: buildOpeningHoursSpecification(),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  if (settings.address) {
    businessSchema.address = buildPostalAddress(settings.address);
  }
  if (settings.phone) {
    businessSchema.telephone = settings.phone;
  }

  const parsed = parseCoordinates(settings.map_coordinates ?? '');
  if (parsed.valid && parsed.coords) {
    businessSchema.geo = {
      '@type': 'GeoCoordinates',
      latitude: parsed.coords.lat,
      longitude: parsed.coords.lng,
    };
  }

  const faqSchema =
    questions.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          '@id': `${BUSINESS_INFO.website}/#faq`,
          mainEntity: questions,
        }
      : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(businessSchema) }}
      />
      {faqSchema ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
        />
      ) : null}
    </>
  );
}
