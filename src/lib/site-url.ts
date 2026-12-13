/**
 * Absolute origin of the deployed site, used for canonical URLs, share images,
 * robots.txt and the sitemap.
 *
 * Order: an explicit NEXT_PUBLIC_SITE_URL → Netlify's main site URL (`URL`, set
 * automatically in every Netlify build) → Vercel's production domain → the live
 * domain in production builds → localhost in development.
 */
export const SITE_URL = (() => {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, '');
  const netlify = process.env.URL;
  if (netlify && /^https?:\/\//.test(netlify)) return netlify.replace(/\/+$/, '');
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return process.env.NODE_ENV === 'production' ? 'https://lovejeet.dev' : 'http://localhost:3000';
})();
