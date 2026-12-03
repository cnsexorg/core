import type { APIRoute } from 'astro';
import site from 'virtual:shan-you-mu/site';
import {
  getPublishedStories,
  readImages,
  storyTitle,
  storyUrl,
} from '../content';

const langOf = (pathname: string) => (pathname.startsWith('/en') ? 'en' : 'zh');

export const GET: APIRoute = ({ url }) => {
  const lang = langOf(url.pathname);
  const stories = getPublishedStories(site);
  const seen = new Set<string>();
  const sources = [];
  for (const story of stories) {
    for (const source of story.sources) {
      const key = `${source.citation}|${source.url || ''}`;
      if (seen.has(key)) continue;
      seen.add(key);
      sources.push({
        citation: source.citation,
        url: source.url || '',
        note: source.note || '',
        primary: Boolean(source.primary),
        story: storyTitle(story, lang),
        storyUrl: storyUrl(story, lang),
        culture: story.culture,
        search: `${story.title_zh} ${story.title_en} ${source.citation} ${source.note || ''}`.toLowerCase(),
      });
    }
  }
  sources.sort((a, b) => Number(b.primary) - Number(a.primary) || a.citation.localeCompare(b.citation, 'zh'));

  const images = readImages()
    .filter((image) => image.status === 'published' || image.status === 'cleared')
    .map((image) => ({
      title: lang === 'zh' && image.title_zh ? image.title_zh : image.title,
      credit: image.credit || '',
      license: image.license || '',
      source: image.source_url || '',
    }))
    .sort((a, b) => a.title.localeCompare(b.title, lang === 'zh' ? 'zh' : 'en'));

  return new Response(JSON.stringify({ lang, sources, images }), {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
};
