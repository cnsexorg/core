import type { APIRoute } from 'astro';
import site from 'virtual:shan-you-mu/site';
import { getPublishedStories } from '../content';
import { allCollections, regions } from '../taxonomy';

function href(path: string): string {
  return new URL(path, `https://${site.domain}`).href;
}

export const GET: APIRoute = () => {
  const paths = new Set<string>();
  const add = (path: string) => {
    paths.add(path);
    paths.add(path === '/' ? '/en/' : `/en${path}`);
  };

  if (site.kind === 'main') {
    for (const path of ['/', '/paths/', '/map/', '/timeline/', '/search/', '/about/', '/credits/']) add(path);
  } else if (site.kind === 'door') {
    for (const path of ['/', '/collections/', '/regions/', '/stories/', '/about/', '/search/']) add(path);
    for (const collection of allCollections.filter((item) => item.door === site.door)) {
      add(`/collections/${collection.key}/`);
    }
    for (const region of regions) add(`/regions/${region.key}/`);
    for (const story of getPublishedStories(site)) add(`/stories/${story.slug}/`);
  }

  const urls = [...paths]
    .sort()
    .map((path) => {
      const storySlug = path.match(/\/stories\/([^/]+)\/$/)?.[1];
      const story = storySlug ? getPublishedStories(site).find((item) => item.slug === storySlug) : undefined;
      const lastmod = story?.published_at ? `\n    <lastmod>${story.published_at}</lastmod>` : '';
      return `  <url>\n    <loc>${href(path)}</loc>${lastmod}\n  </url>`;
    })
    .join('\n');

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
