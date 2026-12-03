import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..', '..');
const storiesRoot = path.join(root, 'poignant-love-stories', 'stories');
const cachePath = path.join(root, 'poignant-love-stories', 'data', 'place-en-cache.json');
const dryRun = process.argv.includes('--dry-run');

const placeCache = fs.existsSync(cachePath)
  ? JSON.parse(fs.readFileSync(cachePath, 'utf8'))
  : {};

const metas = [];
for (const door of fs.readdirSync(storiesRoot)) {
  const doorDir = path.join(storiesRoot, door);
  if (!fs.statSync(doorDir).isDirectory()) continue;
  for (const slug of fs.readdirSync(doorDir)) {
    const dir = path.join(doorDir, slug);
    const metaPath = path.join(dir, 'meta.json');
    if (!fs.existsSync(metaPath)) continue;
    metas.push({ dir, slug, metaPath, meta: JSON.parse(fs.readFileSync(metaPath, 'utf8')) });
  }
}

const existingPlacePairs = new Map();
for (const { meta } of metas) {
  if (meta.place && meta.place_en) existingPlacePairs.set(meta.place, meta.place_en);
}

const cleanMarkdown = (value) => value
  .replace(/^#{1,6}\s+.*$/gm, '')
  .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
  .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  .replace(/<[^>]+>/g, '')
  .replace(/[*_`>#]/g, '')
  .replace(/\s+/g, ' ')
  .trim();

function firstParagraph(file) {
  const text = fs.readFileSync(file, 'utf8');
  const blocks = text.split(/\n\s*\n/).map((block) => cleanMarkdown(block)).filter(Boolean);
  return blocks.find((block) => !block.startsWith('#')) || blocks[0] || '';
}

function summarizeZh(text) {
  const sentences = text.match(/[^。！？]+[。！？]?/g)?.map((item) => item.trim()).filter(Boolean) || [];
  let output = '';
  for (const sentence of sentences) {
    if (!sentence) continue;
    if (output && output.length >= 60) break;
    if (output && output.length + sentence.length > 150) break;
    output += sentence;
  }
  if (!output) output = text.slice(0, 140);
  return output.length > 160 ? `${output.slice(0, 158).replace(/[，、；：]$/, '')}…` : output;
}

function summarizeEn(text) {
  const sentences = text.match(/[^.!?]+[.!?]?/g)?.map((item) => item.trim()).filter(Boolean) || [];
  let output = '';
  for (const sentence of sentences) {
    if (!sentence) continue;
    const words = output ? output.split(/\s+/).length : 0;
    const nextWords = sentence.split(/\s+/).length;
    if (output && words >= 25) break;
    if (output && words + nextWords > 55) break;
    output += `${output ? ' ' : ''}${sentence}`;
  }
  if (!output) output = text.slice(0, 280);
  const words = output.split(/\s+/);
  return words.length > 60 ? `${words.slice(0, 58).join(' ').replace(/[,;:]$/, '')}…` : output;
}

const normalizePlace = (value) => value
  .replace(/Changan/g, "Chang'an")
  .replace(/Xian/g, "Xi'an")
  .replace(/Shaanxi Province/g, 'Shaanxi');

const changes = [];
for (const item of metas) {
  const { meta } = item;
  let changed = false;
  if (meta.place === '中国·柏林') {
    meta.place = '德国·柏林';
    changed = true;
  }
  if (!meta.summary_zh) {
    meta.summary_zh = summarizeZh(firstParagraph(path.join(item.dir, 'zh.md')));
    changed = true;
  }
  if (!meta.summary_en) {
    meta.summary_en = summarizeEn(firstParagraph(path.join(item.dir, 'en.md')));
    changed = true;
  }
  if (!meta.place_en) {
    const translated = placeCache[meta.place] || existingPlacePairs.get(meta.place);
    if (translated) {
      meta.place_en = normalizePlace(String(translated).trim());
      changed = true;
    }
  }
  if (changed) {
    changes.push({ slug: item.slug, place: meta.place, place_en: meta.place_en, summary_zh: meta.summary_zh });
    if (!dryRun) fs.writeFileSync(item.metaPath, `${JSON.stringify(meta, null, 2)}\n`);
  }
}

const missingPlace = metas.filter(({ meta }) => !meta.place_en).length;
const missingSummaryZh = metas.filter(({ meta }) => !meta.summary_zh).length;
const missingSummaryEn = metas.filter(({ meta }) => !meta.summary_en).length;
console.log(`metas=${metas.length} changed=${changes.length} missing_place_en=${missingPlace} missing_summary_zh=${missingSummaryZh} missing_summary_en=${missingSummaryEn}`);
if (missingPlace) {
  console.log('missing places:');
  for (const place of [...new Set(metas.filter(({ meta }) => !meta.place_en).map(({ meta }) => meta.place))]) {
    console.log(`- ${place}`);
  }
}
