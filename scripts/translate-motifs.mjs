import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..', '..');
const storiesRoot = path.join(root, 'poignant-love-stories', 'stories');
const cachePath = path.join(root, 'core', 'data', 'motif-zh-cache.json');
fs.mkdirSync(path.dirname(cachePath), { recursive: true });
const cache = fs.existsSync(cachePath) ? JSON.parse(fs.readFileSync(cachePath, 'utf8')) : {};

const motifs = new Set();
for (const door of fs.readdirSync(storiesRoot)) {
  const doorDir = path.join(storiesRoot, door);
  if (!fs.statSync(doorDir).isDirectory()) continue;
  for (const slug of fs.readdirSync(doorDir)) {
    const metaPath = path.join(doorDir, slug, 'meta.json');
    if (!fs.existsSync(metaPath)) continue;
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    for (const motif of meta.motifs || []) if (motif) motifs.add(String(motif).trim());
  }
}

const normalize = (value) => value.toLowerCase().trim().replace(/[_\s]+/g, '-');
const getCached = (motif) => cache[normalize(motif)] ?? cache[motif];
const setCached = (motif, value) => {
  cache[normalize(motif)] = value;
};

const hasCjk = (value) => /[\u3400-\u9fff]/.test(value);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const pending = [...motifs].filter((motif) => getCached(motif) === undefined);
console.log(`motifs=${motifs.size} pending=${pending.length} cached=${Object.keys(cache).length}`);

async function translate(motif) {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(motif)}&langpair=en|zh-CN&de=archive@cnsex.org`;
      const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const json = await response.json();
      if (json.responseStatus !== 200) throw new Error(String(json.responseStatus));
      const text = String(json.responseData?.translatedText || '').trim();
      if (text && hasCjk(text) && text.toLowerCase() !== motif.toLowerCase()) return text;
      return null;
    } catch (error) {
      if (attempt === 3) {
        console.log(`FAIL ${motif} :: ${error.message}`);
        return null;
      }
      await sleep(1000 * attempt);
    }
  }
  return null;
}

for (const motif of pending) {
  setCached(motif, await translate(motif));
  await sleep(300);
  if (Object.keys(cache).length % 20 === 0) {
    fs.writeFileSync(cachePath, `${JSON.stringify(cache, null, 2)}\n`);
  }
}
fs.writeFileSync(cachePath, `${JSON.stringify(cache, null, 2)}\n`);
console.log(`done total=${Object.keys(cache).length} failed=${Object.values(cache).filter((value) => !value).length}`);
