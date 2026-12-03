#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const hit = args.find((value) => value.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};

const dist = path.resolve(arg('dist', 'main/dist'));
const cases = [];

function load(lang) {
  const file = path.join(dist, lang === 'en' ? 'en/search-index.json' : 'search-index.json');
  if (!fs.existsSync(file)) throw new Error(`missing search index: ${file}`);
  const items = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!Array.isArray(items) || items.length < 20) throw new Error(`short search index: ${file}`);
  return items;
}

function pick(items, lang, count) {
  const seen = new Set();
  const unique = items.filter((item) => {
    const title = String(item.title || '').trim();
    if (title.length < 2 || seen.has(title)) return false;
    seen.add(title);
    return true;
  });
  const step = Math.max(1, Math.floor(unique.length / count));
  const picked = [];
  for (let index = 0; index < unique.length && picked.length < count; index += step) {
    picked.push(unique[index]);
  }
  return picked.map((item) => ({
    lang,
    query: String(item.title).trim(),
    expected: item.slug,
    items,
  }));
}

for (const lang of ['zh', 'en']) {
  const items = load(lang);
  cases.push(...pick(items, lang, 10));
}

let failures = 0;
function rank(item, query) {
  const title = String(item.title || '').toLowerCase();
  if (title === query) return 3;
  if (title.startsWith(query)) return 2;
  if (title.includes(query)) return 1;
  return 0;
}

for (const testCase of cases) {
  const query = testCase.query.toLowerCase();
  const ranked = testCase.items
    .filter((item) => String(item.text || '').toLowerCase().includes(query))
    .sort((a, b) => rank(b, query) - rank(a, query))
    .slice(0, 5);
  const ok = ranked.some((item) => item.slug === testCase.expected);
  if (!ok) {
    failures += 1;
    console.error(`FAIL [${testCase.lang}] ${testCase.query} -> ${testCase.expected}`);
  }
}

console.log(`search-check: ${cases.length - failures}/${cases.length} exact-title queries in top 5`);
if (failures > 0) process.exit(1);
