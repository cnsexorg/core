import type { APIRoute } from 'astro';
import site from 'virtual:shan-you-mu/site';
import { getPublishedStories } from '../content';
import { allCollections, regions } from '../taxonomy';
import {
  getArchiveLetters,
  getContemporaries,
  getMotifs,
  getObjects,
  getPaths,
  getPerformances,
  getRegionEssays,
  getSourcePacks,
} from '../editorial';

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
    for (const path of [
      '/', '/reading/', '/paths/', '/regions/', '/motifs/', '/objects/', '/archive/',
      '/performance/', '/contemporary/', '/series/', '/source-packs/', '/method/',
      '/standards/', '/corrections/', '/certification/', '/status/',
      '/sources/', '/map/', '/timeline/', '/about/', '/credits/',
    ]) add(path);
    for (const region of getRegionEssays()) add(`/regions/${region.key}/`);
    for (const path of getPaths()) add(`/paths/${path.slug}/`);
    for (const motif of getMotifs()) add(`/motifs/${motif.slug}/`);
    for (const object of getObjects()) add(`/objects/${object.slug}/`);
    for (const letter of getArchiveLetters()) add(`/archive/${letter.slug}/`);
    for (const performance of getPerformances()) add(`/performance/${performance.slug}/`);
    for (const contemporary of getContemporaries()) add(`/contemporary/${contemporary.slug}/`);
    for (const pack of getSourcePacks()) add(`/source-packs/${pack.slug}/`);
    for (const series of new Set(getPublishedStories(site).map((story) => story.series).filter(Boolean))) {
      add(`/series/${series}/`);
    }
  } else if (site.kind === 'door') {
    for (const path of ['/', '/collections/', '/regions/', '/stories/', '/about/']) add(path);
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
      const lastmodDate = story?.updated_at ?? story?.published_at;
      const lastmod = lastmodDate ? `\n    <lastmod>${lastmodDate}</lastmod>` : '';
      const zhPath = path.startsWith('/en/') ? path.replace(/^\/en/, '') : path;
      const enPath = path.startsWith('/en/') ? path : path === '/' ? '/en/' : `/en${path}`;
      const alternates = `\n    <xhtml:link rel="alternate" hreflang="zh-CN" href="${href(zhPath)}" />\n    <xhtml:link rel="alternate" hreflang="en" href="${href(enPath)}" />\n    <xhtml:link rel="alternate" hreflang="x-default" href="${href(zhPath)}" />`;
      return `  <url>\n    <loc>${href(path)}</loc>${lastmod}${alternates}\n  </url>`;
    })
    .join('\n');

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
