import { fileURLToPath } from 'node:url';

const VIRTUAL_ID = 'virtual:shan-you-mu/site';
const RESOLVED_ID = `\0${VIRTUAL_ID}`;

function routeFile(name) {
  const file = name.endsWith('.ts') ? name : `${name}.astro`;
  return fileURLToPath(new URL(`./src/routes/${file}`, import.meta.url));
}

function siteConfigPlugin(site) {
  return {
    name: 'shan-you-mu-site-config',
    enforce: 'pre',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
      return null;
    },
    load(id) {
      if (id === RESOLVED_ID) {
        return `export default ${JSON.stringify(site)};`;
      }
      return null;
    },
  };
}

export default function shanYouMu(options) {
  const { site } = options;

  return {
    name: 'shan-you-mu',
    hooks: {
      'astro:config:setup': ({ injectRoute, updateConfig }) => {
        updateConfig({ vite: { plugins: [siteConfigPlugin(site)] } });

        const add = (pattern, route) =>
          injectRoute({ pattern, entrypoint: routeFile(route), prerender: true });

        if (site.kind === 'main') {
          add('/', 'home');
          add('/en', 'home');
          add('/reading', 'reading');
          add('/en/reading', 'reading');
          add('/paths', 'paths');
          add('/en/paths', 'paths');
          add('/paths/[path]', 'path');
          add('/en/paths/[path]', 'path');
          add('/regions', 'regions-main');
          add('/en/regions', 'regions-main');
          add('/regions/[region]', 'region-main');
          add('/en/regions/[region]', 'region-main');
          add('/motifs', 'motifs');
          add('/en/motifs', 'motifs');
          add('/motifs/[motif]', 'motif');
          add('/en/motifs/[motif]', 'motif');
          add('/objects', 'objects');
          add('/en/objects', 'objects');
          add('/objects/[object]', 'object-page');
          add('/en/objects/[object]', 'object-page');
          add('/archive', 'archive');
          add('/en/archive', 'archive');
          add('/archive/[letter]', 'archive-letter');
          add('/en/archive/[letter]', 'archive-letter');
          add('/performance', 'performances');
          add('/en/performance', 'performances');
          add('/performance/[performance]', 'performance-page');
          add('/en/performance/[performance]', 'performance-page');
          add('/contemporary', 'contemporaries');
          add('/en/contemporary', 'contemporaries');
          add('/contemporary/[contemporary]', 'contemporary-page');
          add('/en/contemporary/[contemporary]', 'contemporary-page');
          add('/series', 'series-index');
          add('/en/series', 'series-index');
          add('/series/[series]', 'series');
          add('/en/series/[series]', 'series');
          add('/source-packs', 'source-packs');
          add('/en/source-packs', 'source-packs');
          add('/source-packs/[pack]', 'source-pack');
          add('/en/source-packs/[pack]', 'source-pack');
          add('/method', 'method');
          add('/en/method', 'method');
          add('/standards', 'standards');
          add('/en/standards', 'standards');
          add('/corrections', 'corrections');
          add('/en/corrections', 'corrections');
          add('/certification', 'certification');
          add('/en/certification', 'certification');
          add('/status', 'status');
          add('/en/status', 'status');
          add('/sources', 'sources');
          add('/en/sources', 'sources');
          add('/map', 'map');
          add('/en/map', 'map');
          add('/timeline', 'timeline');
          add('/en/timeline', 'timeline');
          add('/search', 'search');
          add('/en/search', 'search');
          add('/search-index.json', 'search-index.json.ts');
          add('/en/search-index.json', 'search-index.json.ts');
          add('/library-index.json', 'library-index.json.ts');
          add('/en/library-index.json', 'library-index.json.ts');
          add('/about', 'about');
          add('/en/about', 'about');
          add('/credits', 'credits');
          add('/en/credits', 'credits');
          add('/sitemap.xml', 'sitemap.xml.ts');
          add('/sitemap-index.xml', 'sitemap-index.xml.ts');
          add('/rss.xml', 'rss.xml.ts');
          add('/robots.txt', 'robots.txt.ts');
          add('/404', '404');
          add('/en/404', '404');
        }

        if (site.kind === 'door') {
          add('/', 'home');
          add('/en', 'home');
          add('/collections', 'collections');
          add('/en/collections', 'collections');
          add('/collections/[collection]', 'collection');
          add('/en/collections/[collection]', 'collection');
          add('/regions', 'regions');
          add('/en/regions', 'regions');
          add('/regions/[region]', 'region');
          add('/en/regions/[region]', 'region');
          add('/stories', 'stories');
          add('/en/stories', 'stories');
          add('/stories/[slug]', 'story');
          add('/en/stories/[slug]', 'story');
          add('/about', 'about');
          add('/en/about', 'about');
          add('/search', 'search');
          add('/en/search', 'search');
          add('/search-index.json', 'search-index.json.ts');
          add('/en/search-index.json', 'search-index.json.ts');
          add('/library-index.json', 'library-index.json.ts');
          add('/en/library-index.json', 'library-index.json.ts');
          add('/sitemap.xml', 'sitemap.xml.ts');
          add('/rss.xml', 'rss.xml.ts');
          add('/robots.txt', 'robots.txt.ts');
          add('/404', '404');
          add('/en/404', '404');
        }
      },
    },
  };
}
