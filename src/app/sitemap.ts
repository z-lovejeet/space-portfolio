import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site-url';
import { site } from '@/data/content';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: 'monthly', priority: 1 },
    ...(site.resumeUrl ? [{ url: `${SITE_URL}${site.resumeUrl}`, changeFrequency: 'monthly' as const, priority: 0.6 }] : []),
  ];
}
