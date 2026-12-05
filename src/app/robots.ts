import type { MetadataRoute } from 'next';

const SITE_URL = 'https://warungmennara.vercel.app';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/dev'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
