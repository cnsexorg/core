import type { APIRoute } from 'astro';
import site from 'virtual:shan-you-mu/site';

const domains = [
  'cnsex.org',
  'love.cnsex.org',
  'vows.cnsex.org',
  'parting.cnsex.org',
  'memory.cnsex.org',
  'images.cnsex.org',
];

export const GET: APIRoute = () => {
  if (site.kind !== 'main') return new Response('Not found', { status: 404 });
  const entries = domains
    .map((domain) => `  <sitemap>\n    <loc>https://${domain}/sitemap.xml</loc>\n  </sitemap>`)
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</sitemapindex>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
