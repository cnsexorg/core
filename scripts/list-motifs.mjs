import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..', '..');
const taxonomy = fs.readFileSync(path.join(root, 'core', 'src', 'taxonomy.ts'), 'utf8');
const motifSection = taxonomy.slice(taxonomy.indexOf('export const motifRegistry'));
const normalize = (value) => value.toLowerCase().trim().replace(/[_\s]+/g, '-');
const aliasMap = new Map();
const entryRe = /\{ key: '([^']+)', zh: '([^']+)', en: '([^']+)', aliases: \[([^\]]*)\] \}/g;
for (const match of motifSection.matchAll(entryRe)) {
  const [, key, zh, en, aliasesRaw] = match;
  for (const value of [key, ...aliasesRaw.split(',').map((v) => v.trim().replace(/^'|'$/g, '')).filter(Boolean)]) {
    const normalized = normalize(value);
    if (!aliasMap.has(normalized)) aliasMap.set(normalized, { key, zh, en });
  }
}

const storiesRoot = path.join(root, 'poignant-love-stories', 'stories');
const motifs = new Map();
for (const door of fs.readdirSync(storiesRoot)) {
  const doorDir = path.join(storiesRoot, door);
  if (!fs.statSync(doorDir).isDirectory()) continue;
  for (const slug of fs.readdirSync(doorDir)) {
    const metaPath = path.join(doorDir, slug, 'meta.json');
    if (!fs.existsSync(metaPath)) continue;
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    for (const motif of meta.motifs || []) {
      if (!motif) continue;
      const raw = String(motif).trim();
      const normalized = normalize(raw);
      motifs.set(normalized, { raw, count: (motifs.get(normalized)?.count || 0) + 1 });
    }
  }
}

const covered = [];
const missing = [];
for (const [normalized, info] of motifs) {
  const entry = aliasMap.get(normalized);
  if (entry) covered.push(`${normalized}\t${entry.zh}\t${info.raw}\t${info.count}`);
  else missing.push(`${normalized}\t${info.raw}\t${info.count}`);
}
covered.sort((a, b) => b.split('\t')[3] - a.split('\t')[3]);
missing.sort((a, b) => b.split('\t')[2] - a.split('\t')[2]);
fs.writeFileSync(path.join(root, 'core', 'data', 'motif-covered.tsv'), `${covered.join('\n')}\n`);
fs.writeFileSync(path.join(root, 'core', 'data', 'motif-missing.tsv'), `${missing.join('\n')}\n`);
console.log(`unique=${motifs.size} covered=${covered.length} missing=${missing.length} registry=${aliasMap.size}`);
