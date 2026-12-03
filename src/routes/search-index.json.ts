import type { APIRoute } from 'astro';
import { buildSearchIndex } from '../search';

export const prerender = true;

export const GET: APIRoute = ({ url }) => {
  const lang = url.pathname.startsWith('/en/') ? 'en' : 'zh';
  return new Response(JSON.stringify(buildSearchIndex(lang)), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=300',
    },
  });
};
