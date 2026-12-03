import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..', '..');
const storiesRoot = path.join(root, 'poignant-love-stories', 'stories');
const cachePath = path.join(root, 'poignant-love-stories', 'data', 'place-en-cache.json');
fs.mkdirSync(path.dirname(cachePath), { recursive: true });
const cache = fs.existsSync(cachePath) ? JSON.parse(fs.readFileSync(cachePath, 'utf8')) : {};

const places = new Set();
for (const door of fs.readdirSync(storiesRoot)) {
  const doorDir = path.join(storiesRoot, door);
  if (!fs.statSync(doorDir).isDirectory()) continue;
  for (const slug of fs.readdirSync(doorDir)) {
    const metaPath = path.join(doorDir, slug, 'meta.json');
    if (!fs.existsSync(metaPath)) continue;
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    if (meta.place && !meta.place_en) places.add(meta.place);
  }
}

const hasCjk = (value) => /[\u3400-\u9fff]/.test(value);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const pending = [...places].filter((place) => !(place in cache));
console.log(`places=${places.size} pending=${pending.length} cached=${Object.keys(cache).length}`);

async function translate(place) {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(place)}&langpair=zh-CN|en&de=archive@cnsex.org`;
      const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const json = await response.json();
      if (json.responseStatus !== 200) throw new Error(String(json.responseStatus));
      const text = String(json.responseData?.translatedText || '').trim();
      if (text && !hasCjk(text)) return text;
      return null;
    } catch (error) {
      if (attempt === 3) {
        console.log(`FAIL ${place} :: ${error.message}`);
        return null;
      }
      await sleep(1000 * attempt);
    }
  }
  return null;
}

for (const place of pending) {
  cache[place] = await translate(place);
  await sleep(300);
  if (Object.keys(cache).length % 10 === 0) {
    fs.writeFileSync(cachePath, `${JSON.stringify(cache, null, 2)}\n`);
  }
}
fs.writeFileSync(cachePath, `${JSON.stringify(cache, null, 2)}\n`);
console.log(`done total=${Object.keys(cache).length} failed=${Object.values(cache).filter((value) => !value).length}`);
