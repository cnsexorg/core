import {
  getCollectionName,
  readAllStories,
  storyDescription,
  storyPlace,
  storyTitle,
  storyYear,
} from './content';
import { doors, getRegion } from './taxonomy';
import type { Language } from './types';

export type SearchItem = {
  slug: string;
  title: string;
  titleZh: string;
  titleEn: string;
  url: string;
  door: string;
  doorName: string;
  collection: string;
  region: string;
  regionName: string;
  era: string;
  eraName: string;
  year: string;
  place: string;
  summary: string;
  text: string;
};

const eraNames = {
  ancient: { zh: '古代', en: 'Ancient' },
  medieval: { zh: '中世纪', en: 'Medieval' },
  'early-modern': { zh: '近代早期', en: 'Early modern' },
  modern: { zh: '现代', en: 'Modern' },
  contemporary: { zh: '当代', en: 'Contemporary' },
} as const;

const plain = (text: string) => text
  .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
  .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  .replace(/[#>*_`\[\]()~-]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

export function buildSearchIndex(lang: Language): SearchItem[] {
  const prefix = lang === 'en' ? '/en' : '';
  return readAllStories()
    .filter((story) => story.status === 'published')
    .map((story) => {
      const region = getRegion(story.culture);
      const regionName = region ? (lang === 'en' ? region.nameEn : region.nameZh) : story.culture;
      const year = storyYear(story, lang);
      const place = storyPlace(story, lang);
      const summary = storyDescription(story, lang, 220);
      const bodyZh = plain(story.bodyZh).slice(0, 1400);
      const bodyEn = plain(story.bodyEn).slice(0, 1800);
      return {
        slug: story.slug,
        title: storyTitle(story, lang),
        titleZh: story.title_zh,
        titleEn: story.title_en,
        url: `https://${doors[story.door].domain}${prefix}/stories/${story.slug}/`,
        door: story.door,
        doorName: lang === 'en' ? doors[story.door].nameEn : doors[story.door].nameZh,
        collection: getCollectionName(story.door, story.collection, lang),
        region: story.culture,
        regionName,
        era: story.era,
        eraName: eraNames[story.era]?.[lang] ?? story.era,
        year,
        place,
        summary,
        text: [
          story.title_zh,
          story.title_en,
          story.place,
          story.place_en,
          summary,
          regionName,
          ...story.motifs,
          bodyZh,
          bodyEn,
        ].filter(Boolean).join(' ').toLowerCase(),
      };
    })
    .sort((a, b) => a.title.localeCompare(b.title, lang === 'en' ? 'en' : 'zh-CN'));
}
