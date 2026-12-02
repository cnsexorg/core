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
          add('/paths', 'paths');
          add('/en/paths', 'paths');
          add('/map', 'map');
          add('/en/map', 'map');
          add('/timeline', 'timeline');
          add('/en/timeline', 'timeline');
          add('/search', 'search');
          add('/en/search', 'search');
          add('/about', 'about');
          add('/en/about', 'about');
          add('/credits', 'credits');
          add('/en/credits', 'credits');
          add('/sitemap.xml', 'sitemap.xml.ts');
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
          add('/sitemap.xml', 'sitemap.xml.ts');
          add('/robots.txt', 'robots.txt.ts');
          add('/404', '404');
          add('/en/404', '404');
        }
      },
    },
  };
}
