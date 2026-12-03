import type { APIRoute } from 'astro';
import site from 'virtual:shan-you-mu/site';
import { getPublishedStories, storyDescription, storyTitle, storyUrl } from '../content';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = () => {
  const stories = getPublishedStories(site).slice(0, 40);
  const items = stories
    .map((story) => {
      const title = storyTitle(story, 'zh');
      const description = storyDescription(story, 'zh', 220);
      const link = storyUrl(story, 'zh');
      const pubDate = story.published_at ? new Date(`${story.published_at}T00:00:00+08:00`).toUTCString() : '';
      return `    <item>\n      <title>${escapeXml(title)}</title>\n      <link>${link}</link>\n      <guid>${link}</guid>\n      ${pubDate ? `<pubDate>${pubDate}</pubDate>` : ''}\n      <description>${escapeXml(description)}</description>\n    </item>`;
    })
    .join('\n');

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n  <channel>\n    <title>${escapeXml(site.nameZh)}</title>\n    <link>https://${site.domain}/</link>\n    <description>${escapeXml(site.descriptionZh)}</description>\n    <language>zh-CN</language>\n${items}\n  </channel>\n</rss>\n`,
    { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } },
  );
};
