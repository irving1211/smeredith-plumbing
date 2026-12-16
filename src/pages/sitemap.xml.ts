import type { APIRoute } from 'astro';
import services from '../services.json';
import areas from '../areas.json';
import { isPrivacyPublished } from '../lib/privacy.js';
import { liveStories } from '../lib/stories.js';
import lastmod from '../lastmod.json';

// Indexable pages only. Utility pages (thank-you, 404) are excluded.
// <lastmod> is the date the page's own content last changed (scripts/lastmod.mjs fingerprints <main> text,
// links and JSON-LD; header, footer and build hashes do not count). Pages with no known date get none.
// Google uses lastmod only when accurate and ignores priority/changefreq (GCRAWL-295); Bing re-crawls by it (BING-003).
const dateFor = (loc: string): string | null => (lastmod as Record<string, { date: string | null }>)[new URL(loc).pathname]?.date ?? null;
export const GET: APIRoute = ({ site }) => {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
  const origin = (site?.toString() || 'https://smeredithplumbing.com').replace(/\/$/, '');

  const urls = [
    { loc: `${origin}${base}/`, priority: '1.0', changefreq: 'weekly' },
    { loc: `${origin}${base}/heating/`, priority: '0.9', changefreq: 'monthly' },
    { loc: `${origin}${base}/commercial/`, priority: '0.9', changefreq: 'monthly' },
    { loc: `${origin}${base}/services/`, priority: '0.9', changefreq: 'monthly' },
    ...services.map((s) => ({
      loc: `${origin}${base}/services/${s.slug}/`,
      priority: '0.9',
      changefreq: 'monthly',
    })),
    ...areas.map((a) => ({
      loc: `${origin}${base}/areas/${a.slug}/`,
      priority: '0.8',
      changefreq: 'monthly',
    })),
    { loc: `${origin}${base}/service-area/`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${origin}${base}/work/`, priority: '0.7', changefreq: 'monthly' },
    // Live job stories only (drafts are preview-only and noindex).
    ...liveStories().map((s) => ({ loc: `${origin}${base}/work/${s.slug}/`, priority: '0.7', changefreq: 'yearly' })),
    { loc: `${origin}${base}/about/`, priority: '0.7', changefreq: 'monthly' },
    { loc: `${origin}${base}/contact/`, priority: '0.7', changefreq: 'monthly' },
    // The privacy notice is in the sitemap while it is published (the default; PUBLIC_PRIVACY_PUBLISHED=0 withdraws it).
    ...(isPrivacyPublished(import.meta.env) ? [{ loc: `${origin}${base}/privacy/`, priority: '0.3', changefreq: 'yearly' }] : []),
  ];

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls
      .map(
        (u) =>
          `  <url>\n    <loc>${u.loc}</loc>\n${dateFor(u.loc) ? `    <lastmod>${dateFor(u.loc)}</lastmod>\n` : ''}    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`,
      )
      .join('\n') +
    `\n</urlset>\n`;

  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
