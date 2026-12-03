import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..', '..');
const storiesRoot = path.join(root, 'poignant-love-stories', 'stories');
const cache = JSON.parse(fs.readFileSync(path.join(root, 'poignant-love-stories', 'data', 'place-en-cache.json'), 'utf8'));

let updated = 0;
let missing = 0;
for (const door of fs.readdirSync(storiesRoot)) {
  const doorDir = path.join(storiesRoot, door);
  if (!fs.statSync(doorDir).isDirectory()) continue;
  for (const slug of fs.readdirSync(doorDir)) {
    const metaPath = path.join(doorDir, slug, 'meta.json');
    if (!fs.existsSync(metaPath)) continue;
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    if (!meta.place || String(meta.place_en || '').trim()) continue;
    const value = cache[meta.place];
    if (!value) {
      missing += 1;
      console.log(`MISSING ${door}/${slug} :: ${meta.place}`);
      continue;
    }
    meta.place_en = value;
    fs.writeFileSync(metaPath, `${JSON.stringify(meta, null, 2)}\n`);
    updated += 1;
  }
}
console.log(`updated=${updated} missing=${missing}`);
