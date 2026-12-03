import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';
import { imageSchema, validateStoryMeta, type ImageMeta, type StoryMeta } from './schema';
import { doors, eras, getCollection, getRegion } from './taxonomy';
import type { SiteConfig } from './site';
import type { DoorKey, Language } from './types';

export type Story = StoryMeta & {
  slug: string;
  bodyZh: string;
  bodyEn: string;
};

const requireFromSite = createRequire(path.join(process.cwd(), 'package.json'));

function packageRoot(packageName: string, sibling: string): string {
  try {
    return path.dirname(requireFromSite.resolve(`${packageName}/package.json`));
  } catch {
    const fallback = path.resolve(process.cwd(), '..', sibling);
    if (fs.existsSync(path.join(fallback, 'package.json'))) return fallback;
    throw new Error(`无法定位 ${packageName}：既不在 node_modules，也不在 ${fallback}`);
  }
}

function readFileIfExists(filePath: string): string {
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : '';
}

function readJson(filePath: string): unknown {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    throw new Error(`无法读取 JSON：${filePath}\n${(error as Error).message}`);
  }
}

let storyCache: Story[] | undefined;
let imageCache: ImageMeta[] | undefined;

export function readAllStories(): Story[] {
  if (storyCache) return storyCache;

  const storiesRoot = path.join(packageRoot('@shan-you-mu/content', 'poignant-love-stories'), 'stories');
  if (!fs.existsSync(storiesRoot)) {
    storyCache = [];
    return storyCache;
  }

  const stories: Story[] = [];
  for (const doorDir of fs.readdirSync(storiesRoot, { withFileTypes: true })) {
    if (!doorDir.isDirectory()) continue;
    const doorPath = path.join(storiesRoot, doorDir.name);
    for (const slugDir of fs.readdirSync(doorPath, { withFileTypes: true })) {
      if (!slugDir.isDirectory()) continue;
      const storyDir = path.join(doorPath, slugDir.name);
      const metaPath = path.join(storyDir, 'meta.json');
      if (!fs.existsSync(metaPath)) continue;

      const meta = validateStoryMeta(readJson(metaPath), metaPath);
      stories.push({
        ...meta,
        slug: slugDir.name,
        bodyZh: readFileIfExists(path.join(storyDir, 'zh.md')),
        bodyEn: readFileIfExists(path.join(storyDir, 'en.md')),
      });
    }
  }

  storyCache = stories.sort((a, b) => {
    const aDate = a.published_at ?? '';
    const bDate = b.published_at ?? '';
    return bDate.localeCompare(aDate) || a.collection_order - b.collection_order;
  });
  return storyCache;
}

export function getPublishedStories(site: SiteConfig | null = null): Story[] {
  return readAllStories().filter((story) => {
    if (story.status !== 'published') return false;
    if (site?.kind === 'door' && site.door) return story.door === site.door;
    return true;
  });
}

export function getStoryBySlug(site: SiteConfig, slug: string): Story | undefined {
  return getPublishedStories(site).find((story) => story.slug === slug);
}

export function getStoriesForCollection(site: SiteConfig, collectionKey: string): Story[] {
  return getPublishedStories(site).filter((story) => story.collection === collectionKey);
}

export function getStoriesForCulture(site: SiteConfig, culture: string): Story[] {
  return getPublishedStories(site).filter((story) => story.culture === culture);
}

export function getLatestStories(site: SiteConfig, limit = 6): Story[] {
  return getPublishedStories(site).slice(0, limit);
}

export function getRelatedStories(site: SiteConfig, story: Story, limit = 3): Story[] {
  const motifSet = new Set(story.motifs);
  return getPublishedStories(site)
    .filter((candidate) => candidate.id !== story.id)
    .map((candidate) => {
      const sharedMotifs = candidate.motifs.filter((motif) => motifSet.has(motif)).length;
      const score =
        sharedMotifs * 4 +
        (candidate.culture === story.culture ? 2 : 0) +
        (candidate.collection === story.collection ? 2 : 0) +
        (candidate.era === story.era ? 1 : 0) +
        (candidate.door === story.door ? 1 : 0);
      return { candidate, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.candidate.collection_order - b.candidate.collection_order)
    .slice(0, limit)
    .map((entry) => entry.candidate);
}

export function renderMarkdown(markdown: string): string {
  const withoutTitle = markdown.replace(/^\s*#\s+.+(?:\r?\n)+/, '');
  return String(marked.parse(withoutTitle, { async: false }));
}

export function storyTitle(story: Story, lang: Language): string {
  return lang === 'en' ? story.title_en || story.title_zh : story.title_zh;
}

export function storyDescription(story: Story, lang: Language, max = 160): string {
  const editorial = (lang === 'en' ? story.summary_en : story.summary_zh).trim();
  const body = lang === 'en' ? story.bodyEn : story.bodyZh;
  const paragraph = editorial || (
    body
      .split(/\n\s*\n/)
      .map((block) => block.trim())
      .find((block) => block && !block.startsWith('#') && !block.startsWith('!') && !block.startsWith('>')) ?? ''
  );
  const plain = paragraph
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return plain.length > max ? `${plain.slice(0, max - 1).trimEnd()}…` : plain;
}

function eraName(story: Story, lang: Language): string {
  const era = eras.find((item) => item.key === story.era);
  return era ? (lang === 'en' ? era.nameEn : era.nameZh) : story.era;
}

function formatEnglishYear(story: Story): string {
  if (typeof story.year_start !== 'number') {
    return /^[\x00-\x7F]+$/.test(story.year_label) ? story.year_label : eraName(story, 'en');
  }
  const approximate = /^\s*(约|c\.|ca\.|circa)/i.test(story.year_label);
  const label = (value: number) => `${Math.abs(value)}${value < 0 ? ' BCE' : ''}`;
  if (typeof story.year_end === 'number' && story.year_end !== story.year_start) {
    return `${approximate ? 'c. ' : ''}${label(story.year_start)}–${label(story.year_end)}`;
  }
  return `${approximate ? 'c. ' : ''}${label(story.year_start)}`;
}

export function storyPlace(story: Story, lang: Language = 'zh'): string {
  const region = getRegion(story.culture);
  if (lang === 'en') return story.place_en || region?.nameEn || '';
  return story.place || region?.nameZh || '';
}

export function storyYear(story: Story, lang: Language = 'zh'): string {
  if (lang === 'en') return formatEnglishYear(story);
  return story.year_label || eraName(story, 'zh');
}

export function storySummary(story: Story, lang: Language): string {
  return (lang === 'en' ? story.summary_en : story.summary_zh).trim();
}

export function doorDomain(door: DoorKey): string {
  return doors[door].domain;
}

export function storyUrl(story: Story, lang: Language): string {
  const prefix = lang === 'en' ? '/en' : '';
  return `https://${doorDomain(story.door)}${prefix}/stories/${story.slug}/`;
}

export function collectionUrl(door: DoorKey, collection: string, lang: Language): string {
  const prefix = lang === 'en' ? '/en' : '';
  return `https://${doors[door].domain}${prefix}/collections/${collection}/`;
}

export function regionUrl(door: DoorKey, region: string, lang: Language): string {
  const prefix = lang === 'en' ? '/en' : '';
  return `https://${doors[door].domain}${prefix}/regions/${region}/`;
}

export function getCollectionName(door: DoorKey, key: string, lang: Language): string {
  const collection = getCollection(door, key);
  if (!collection) return key;
  return lang === 'en' ? collection.nameEn : collection.nameZh;
}

export function readImages(): ImageMeta[] {
  if (imageCache) return imageCache;
  const imagesPath = path.join(packageRoot('@shan-you-mu/images', 'images'), 'data', 'images.jsonl');
  if (!fs.existsSync(imagesPath)) {
    imageCache = [];
    return imageCache;
  }

  const records = fs
    .readFileSync(imagesPath, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const result = imageSchema.safeParse(JSON.parse(line));
      if (!result.success) {
        throw new Error(`images.jsonl 第 ${index + 1} 行不符合 schema：${result.error.message}`);
      }
      return result.data;
    });

  imageCache = records;
  return imageCache;
}

export function getImageById(id: string): ImageMeta | undefined {
  return readImages().find((image) => image.id === id);
}

export type ImageCandidate = { file: string; width: number };

/**
 * Return only derivatives that actually exist, with the width the browser can
 * trust. The image pipeline uses `withoutEnlargement`, so a file named
 * `-1440` can be narrower when the museum original is smaller.
 */
export function imageCandidates(
  image: ImageMeta,
  format: 'avif' | 'webp' = 'webp',
  widths: number[] = [480, 720, 960, 1440, 1920],
): ImageCandidate[] {
  const byWidth = new Map<number, ImageCandidate>();
  for (const requested of widths) {
    const file = image.files[`${requested}-${format}`];
    if (!file) continue;
    const actual = image.width ? Math.min(requested, image.width) : requested;
    if (!byWidth.has(actual)) byWidth.set(actual, { file, width: actual });
  }
  return [...byWidth.values()].sort((a, b) => a.width - b.width);
}

/**
 * Keep the archival description, but let the Chinese alt text use the Chinese
 * title we curated instead of leaking the museum's English title to a Chinese
 * screen reader. English alt text is already native and is left untouched.
 */
export function imageAlt(image: ImageMeta, lang: 'zh' | 'en' = 'zh'): string {
  const alt = lang === 'en' ? image.alt_en : image.alt_zh;
  if (lang === 'zh' && image.title_zh && image.title) {
    return alt.replace(image.title, image.title_zh);
  }
  return alt;
}
