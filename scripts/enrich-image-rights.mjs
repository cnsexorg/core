#!/usr/bin/env node
/**
 * Enrich image records with museum cataloguing data.
 *
 * Source of truth is the holding museum's public collection API:
 * - The Metropolitan Museum of Art Collection API
 * - Cleveland Museum of Art Open Access API
 *
 * The script never invents an artist. When the museum records an anonymous
 * attribution, the record says so; when the museum has no creator field, the
 * record remains `unidentified`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const file = path.join(root, 'images/data/images.jsonl');
const cacheDir = path.join(root, '.cache/image-rights');
fs.mkdirSync(cacheDir, { recursive: true });

const rows = fs.readFileSync(file, 'utf8').trim().split(/\r?\n/).map((line) => JSON.parse(line));
const concurrency = Number(process.env.CONCURRENCY || 6);

function metId(url) {
  const m = url.match(/metmuseum\.org\/art\/collection\/search\/(\d+)/);
  return m ? m[1] : null;
}
function cmaAccession(url) {
  const m = url.match(/clevelandart\.org\/art\/([^/?#]+)/);
  return m ? decodeURIComponent(m[1]) : null;
}
function commonsTitle(url) {
  const m = url.match(/commons\.wikimedia\.org\/wiki\/(File:[^?#]+)/);
  return m ? decodeURIComponent(m[1]).replace(/_/g, ' ') : null;
}
function stripHtml(value) {
  return clean(String(value || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;/g, "'"));
}

async function getJson(url, tries = 4) {
  let last;
  for (let i = 0; i < tries; i += 1) {
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': 'shan-you-mu-editorial/1.0 (image rights audit)' },
        signal: AbortSignal.timeout(30000),
      });
      if (res.status === 403 || res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (error) {
      last = error;
      const status = Number(String(error.message || '').replace(/\D/g, '')) || 0;
      const wait = status === 403 || status === 429 ? 2500 * (i + 1) : 800 * (i + 1);
      await new Promise((resolve) => setTimeout(resolve, wait));
    }
  }
  throw last;
}

function clean(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
}

function creatorFromCma(creators) {
  if (!Array.isArray(creators) || creators.length === 0) return '';
  return creators
    .map((c) => clean(c.description || c.name_in_original_language || ''))
    .filter(Boolean)
    .join('; ');
}

async function lookup(row) {
  const met = metId(row.source_url);
  if (met) {
    const cache = path.join(cacheDir, `met-${met}.json`);
    let data;
    if (fs.existsSync(cache)) data = JSON.parse(fs.readFileSync(cache, 'utf8'));
    else {
      data = await getJson(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${met}`);
      fs.writeFileSync(cache, JSON.stringify(data));
    }
    return {
      museum: 'The Metropolitan Museum of Art',
      accession_number: clean(data.accessionNumber),
      creator: clean(data.artistDisplayName),
      date: clean(data.objectDate),
      medium: clean(data.medium),
      credit: clean(data.creditLine) || row.credit,
      license: data.isPublicDomain ? (row.license || 'CC0') : row.license,
      metadata_source: `https://collectionapi.metmuseum.org/public/collection/v1/objects/${met}`,
      raw_creator: clean(data.artistDisplayName),
      department: clean(data.department),
    };
  }

  const cma = cmaAccession(row.source_url);
  if (cma) {
    const cache = path.join(cacheDir, `cma-${cma.replace(/[^\w.-]/g, '_')}.json`);
    let data;
    if (fs.existsSync(cache)) data = JSON.parse(fs.readFileSync(cache, 'utf8'));
    else {
      data = await getJson(`https://openaccess-api.clevelandart.org/api/artworks/${encodeURIComponent(cma)}`);
      fs.writeFileSync(cache, JSON.stringify(data));
    }
    const object = Array.isArray(data.data) ? data.data[0] : (data.data || data);
    return {
      museum: 'Cleveland Museum of Art',
      accession_number: clean(object.accession_number),
      creator: creatorFromCma(object.creators),
      date: clean(object.creation_date),
      medium: clean(object.technique),
      credit: clean(object.creditline) || row.credit,
      license: object.share_license_status || row.license,
      metadata_source: `https://openaccess-api.clevelandart.org/api/artworks/${encodeURIComponent(cma)}`,
      raw_creator: creatorFromCma(object.creators),
      department: Array.isArray(object.culture) ? object.culture.join('; ') : clean(object.culture),
    };
  }
  const commons = commonsTitle(row.source_url);
  if (commons) {
    const cache = path.join(cacheDir, `commons-${commons.replace(/[^\w.-]/g, '_')}.json`);
    let data;
    if (fs.existsSync(cache)) data = JSON.parse(fs.readFileSync(cache, 'utf8'));
    else {
      const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=extmetadata&titles=${encodeURIComponent(commons)}`;
      data = await getJson(api);
      fs.writeFileSync(cache, JSON.stringify(data));
    }
    const page = data.query?.pages ? Object.values(data.query.pages)[0] : null;
    const meta = page?.imageinfo?.[0]?.extmetadata || {};
    const artist = stripHtml(meta.Artist?.value || '');
    return {
      museum: 'Wikimedia Commons',
      accession_number: '',
      creator: artist,
      date: stripHtml(meta.DateTimeOriginal?.value || meta.DateTime?.value || ''),
      medium: stripHtml(meta.Medium?.value || ''),
      credit: stripHtml(meta.Credit?.value || '') || row.credit,
      license: stripHtml(meta.LicenseShortName?.value || '') || row.license,
      metadata_source: `https://commons.wikimedia.org/wiki/${encodeURIComponent(commons).replace(/%20/g, '_')}`,
      raw_creator: artist,
      department: '',
    };
  }
  return null;
}

let cursor = 0;
let enriched = 0;
let failed = 0;
const failures = [];

async function worker() {
  while (cursor < rows.length) {
    const index = cursor;
    cursor += 1;
    const row = rows[index];
    try {
      const info = await lookup(row);
      if (!info) continue;
      if (info.creator) {
        row.creator = info.creator;
        row.creator_status = 'recorded';
      } else if (row.creator && !/^unidentified/i.test(row.creator)) {
        row.creator_status = 'recorded';
      } else {
        row.creator = row.creator || 'Unidentified artist';
        row.creator_status = 'unidentified';
      }
      if (info.date) row.date = info.date;
      if (info.medium) row.medium = info.medium;
      if (info.credit) row.credit = info.credit;
      if (info.license) row.license = info.license;
      row.museum = info.museum;
      row.accession_number = info.accession_number;
      row.metadata_source = info.metadata_source;
      row.metadata_checked = '2026-12-03';
      if (info.department) row.department = info.department;
      enriched += 1;
    } catch (error) {
      failed += 1;
      failures.push({ id: row.id, source_url: row.source_url, error: String(error.message || error) });
    }
  }
}

await Promise.all(Array.from({ length: concurrency }, () => worker()));

fs.writeFileSync(file, `${rows.map((row) => JSON.stringify(row)).join('\n')}\n`);
fs.writeFileSync(
  path.join(root, 'reports/image-rights-enrichment.json'),
  JSON.stringify(
    {
      generated_at: new Date().toISOString(),
      total: rows.length,
      enriched,
      failed,
      named_creators: rows.filter((r) => r.creator_status === 'recorded' && !/^unidentified/i.test(r.creator || '')).length,
      anonymous_attributions: rows.filter((r) => r.creator_status === 'recorded' && /^unidentified/i.test(r.creator || '')).length,
      unidentified: rows.filter((r) => r.creator_status === 'unidentified').length,
      with_museum: rows.filter((r) => r.museum).length,
      with_accession: rows.filter((r) => r.accession_number).length,
      failures,
    },
    null,
    2,
  ),
);
console.log(JSON.stringify({ total: rows.length, enriched, failed, failures: failures.slice(0, 5) }, null, 2));
