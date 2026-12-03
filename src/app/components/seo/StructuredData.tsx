import type { FaqCategory, FaqGroups, SiteSettings } from '@/lib/types';

const SITE_URL = 'https://warungmennara.vercel.app';
const BUSINESS_NAME = 'Warung Mennara';
const FAQ_CATEGORIES: FaqCategory[] = ['Produk', 'Pengiriman', 'Pembayaran'];
const GEO_COORDINATES = {
  latitude: -8.643746787867133,
  longitude: 115.18483120934835,
};

interface StructuredDataProps {
  settings: SiteSettings;
  faqGroups: FaqGroups;
}

function normalizeTelephone(value: string): string | undefined {
  const digits = value.replace(/[^\d+]/g, '');
  if (!digits) return undefined;
  if (digits.startsWith('+')) return digits;
  if (digits.startsWith('0')) return `+62${digits.slice(1)}`;
  if (digits.startsWith('62')) return `+${digits}`;
  return `+${digits}`;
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
    return {
      '@type': 'PostalAddress',
      streetAddress: parts.slice(0, -2).join(', '),
      addressLocality: parts[parts.length - 2],
      addressRegion: parts[parts.length - 1],
      addressCountry: 'ID',
    };
  }

  return {
    '@type': 'PostalAddress',
    streetAddress: address,
    addressCountry: 'ID',
  };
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
  const telephone = normalizeTelephone(settings.phone || settings.wa_number || '');
  const address = (settings.address || '').trim();
  const sameAs = [
    settings.instagram_url,
    settings.tiktok_url,
    settings.facebook_url,
  ].filter(isHttpUrl);
  const questions = buildFaqQuestions(faqGroups);

  const businessSchema = {
    '@context': 'https://schema.org',
    '@type': 'FoodEstablishment',
    '@id': `${SITE_URL}/#business`,
    name: BUSINESS_NAME,
    url: SITE_URL,
    image: `${SITE_URL}/og-image.png`,
    ...(telephone ? { telephone } : {}),
    ...(address ? { address: buildPostalAddress(address) } : {}),
    geo: {
      '@type': 'GeoCoordinates',
      ...GEO_COORDINATES,
    },
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  const faqSchema =
    questions.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          '@id': `${SITE_URL}/#faq`,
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
