import type { APIRoute } from 'astro';
import site from 'virtual:shan-you-mu/site';

export const GET: APIRoute = () => {
  const sitemap = site.kind === 'main' ? 'sitemap-index.xml' : 'sitemap.xml';
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: https://${site.domain}/${sitemap}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
