import fs from 'node:fs/promises';
import path from 'node:path';
import { startServer } from './server.mjs';

const args = process.argv.slice(2);
const dist = path.resolve(args.find((a) => a.startsWith('--dist='))?.split('=')[1] || 'dist');
const externalLimitArg = args.find((a) => a.startsWith('--external-limit='))?.split('=')[1] || '0';
const externalLimit = externalLimitArg === 'all' ? Infinity : Number(externalLimitArg);
const site = args.find((a) => a.startsWith('--site='))?.split('=')[1] || 'site';
const outDir = path.resolve(args.find((a) => a.startsWith('--out='))?.split('=').slice(1).join('=') || 'audit-artifacts');
const siteHosts = {
  main: 'cnsex.org',
  love: 'love.cnsex.org',
  vows: 'vows.cnsex.org',
  parting: 'parting.cnsex.org',
  memory: 'memory.cnsex.org',
  images: 'images.cnsex.org',
};
const ownHost = getArgHost(site);
function getArgHost(name) {
  return siteHosts[name] || `${name}.cnsex.org`;
}
function isOwnOrSibling(hostname) {
  return hostname === 'cnsex.org' || hostname.endsWith('.cnsex.org');
}

const files = [];
async function walk(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (entry.name.endsWith('.html')) files.push(full);
  }
}
await walk(dist);

const internal = new Map();
const external = new Set();
for (const file of files) {
  const html = await fs.readFile(file, 'utf8');
  const rel = `/${path.relative(dist, file).replaceAll('\\', '/')}`;
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const href = match[1].trim();
    if (!href || href.startsWith('#') || /^(mailto|tel|javascript|data):/i.test(href)) continue;
    if (/^https?:\/\//i.test(href)) {
      try {
        const u = new URL(href);
        if (u.hostname === ownHost) internal.set(u.pathname + u.search, rel);
        else if (isOwnOrSibling(u.hostname)) continue;
        else external.add(href);
      } catch {}
      continue;
    }
    if (href.startsWith('//')) continue;
    const base = rel.replace(/\/[^/]*$/, '/');
    const u = new URL(href, `https://local${base}`);
    internal.set(u.pathname + u.search, rel);
  }
}

function exists(route) {
  const clean = route.split('?')[0].split('#')[0];
  if (clean.includes('..')) return false;
  const candidate = path.join(dist, decodeURIComponent(clean));
  const options = clean.endsWith('/')
    ? [path.join(candidate, 'index.html')]
    : [candidate, `${candidate}.html`, path.join(candidate, 'index.html')];
  return options.some((p) => {
    try { return requireStat(p); } catch { return false; }
  });
}
function requireStat(p) {
  return path.extname(p) ? fsSyncStat(p) : fsSyncStat(p);
}
import fsSync from 'node:fs';
function fsSyncStat(p) {
  const stat = fsSync.statSync(p);
  if (!stat.isFile()) throw new Error('not file');
  return true;
}

const broken = [];
const checked = new Set();
for (const route of internal.keys()) {
  if (checked.has(route)) continue;
  checked.add(route);
  if (!exists(route)) broken.push({ route, found_on: internal.get(route) });
}

let externalResults = [];
if (externalLimit > 0) {
  const sample = [...external].slice(0, externalLimit);
  const queue = [...sample];
  const workers = Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const url = queue.shift();
      let status = 0;
      let note = '';
      for (let attempt = 1; attempt <= 2; attempt++) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 15000);
        try {
          const request = (method) => fetch(url, {
            method,
            redirect: 'follow',
            signal: controller.signal,
            headers: { 'user-agent': 'Mozilla/5.0 shan-you-mu-linkcheck/1.0' },
          });
          const res = await Promise.race([
            request('HEAD'),
            new Promise((_, reject) => setTimeout(() => reject(new Error('hard-timeout')), 16000)),
          ]);
          status = res.status;
          if (status === 405 || status === 403) {
            const get = await request('GET');
            status = get.status;
          }
          break;
        } catch (error) {
          note = error.name === 'AbortError' || error.name === 'TimeoutError'
            ? 'timeout'
            : error.message.slice(0, 80);
          await new Promise((r) => setTimeout(r, 500 * attempt));
        } finally {
          clearTimeout(timer);
        }
      }
      externalResults.push({ url, status, note });
    }
  });
  await Promise.all(workers);
}

const badExternal = externalResults.filter((r) => [404, 410].includes(r.status));
const warnings = externalResults.filter((r) => ![200, 201, 204, 301, 302, 304, 307, 308, 404, 410].includes(r.status));
const report = {
  site,
  pages: files.length,
  internal_routes: checked.size,
  broken,
  external_checked: externalResults.length,
  external_bad: badExternal,
  external_warnings: warnings,
};
await fs.mkdir(outDir, { recursive: true });
await fs.writeFile(path.join(outDir, `linkcheck-${site}.json`), JSON.stringify(report, null, 2));
console.log(`linkcheck ${site}: pages=${files.length} internal=${checked.size} broken=${broken.length} external=${externalResults.length} bad=${badExternal.length} warn=${warnings.length}`);
if (broken.length) console.log(JSON.stringify(broken.slice(0, 20), null, 2));
if (badExternal.length) console.log(JSON.stringify(badExternal.slice(0, 20), null, 2));
if (broken.length || badExternal.length) process.exitCode = 1;
