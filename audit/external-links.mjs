#!/usr/bin/env node
/**
 * Full external-link audit for the six built sites.
 *
 * The regular audit samples 20 links per site so CI stays quick. This script
 * checks every unique external URL in the built output, with a per-host cap so
 * one museum or archive cannot be hammered by the whole queue.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..', '..');
const sites = ['main', 'love', 'vows', 'parting', 'memory', 'images'];
const outFile = path.join(root, 'audit-artifacts', 'external-links.json');
const globalLimit = Number(process.env.EXTERNAL_CONCURRENCY || 24);
const hostLimit = Number(process.env.EXTERNAL_HOST_CONCURRENCY || 8);
const timeoutMs = Number(process.env.EXTERNAL_TIMEOUT_MS || 8000);

async function htmlFiles(dir) {
  const files = [];
  async function walk(current) {
    for (const entry of await fs.readdir(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (entry.name.endsWith('.html')) files.push(full);
    }
  }
  await walk(dir);
  return files;
}

const urls = new Set();
for (const site of sites) {
  const dist = path.join(root, site, 'dist');
  let files;
  try {
    files = await htmlFiles(dist);
  } catch {
    continue;
  }
  for (const file of files) {
    const html = await fs.readFile(file, 'utf8');
    for (const match of html.matchAll(/(?:href|src)="(https?:\/\/[^"]+)"/g)) {
      try {
        const url = new URL(match[1]);
        if (!url.hostname.endsWith('cnsex.org')) urls.add(url.href);
      } catch {}
    }
  }
}

const queue = [...urls];
const activeHosts = new Map();
const results = [];
let cursor = 0;

async function fetchStatus(url, withRange) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const headers = {
      'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
    };
    if (withRange) headers.range = 'bytes=0-2047';
    const response = await Promise.race([
      fetch(url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers,
      }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('hard-timeout')), timeoutMs + 1000)),
    ]);
    return { status: response.status, note: '' };
  } catch (error) {
    return {
      status: 0,
      note: error.name === 'AbortError' || error.message === 'hard-timeout'
        ? 'timeout'
        : String(error.message || error).slice(0, 90),
    };
  } finally {
    clearTimeout(timer);
  }
}

async function probe(url) {
  const ranged = await fetchStatus(url, true);
  // Some CDNs (NEA among them) answer a Range request with 410/415 even
  // though the page itself is live. Re-check only these ambiguous statuses
  // with a normal GET before recording a hard failure.
  if ([404, 405, 410, 416, 501].includes(ranged.status)) {
    const plain = await fetchStatus(url, false);
    if (plain.status >= 200 && plain.status < 400) return plain;
    if (plain.status !== 0) return plain;
  }
  return ranged;
}

async function worker() {
  while (true) {
    const index = cursor++;
    if (index >= queue.length) return;
    const url = queue[index];
    const host = new URL(url).hostname;
    while ((activeHosts.get(host) || 0) >= hostLimit) {
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
    activeHosts.set(host, (activeHosts.get(host) || 0) + 1);
    try {
      const result = await probe(url);
      results.push({ url, host, ...result });
    } finally {
      activeHosts.set(host, (activeHosts.get(host) || 1) - 1);
    }
  }
}

const started = Date.now();
await Promise.all(Array.from({ length: globalLimit }, () => worker()));
const bad = results.filter((item) => [404, 410].includes(item.status));
const warnings = results.filter((item) => ![200, 201, 202, 203, 204, 206, 301, 302, 303, 304, 307, 308].includes(item.status));
const report = {
  generated_at: new Date().toISOString(),
  urls: results.length,
  ok: results.length - warnings.length,
  bad,
  warnings,
  hosts: [...new Set(results.map((item) => item.host))].sort(),
  elapsed_seconds: Math.round((Date.now() - started) / 1000),
  results: results.sort((a, b) => a.url.localeCompare(b.url)),
};
await fs.mkdir(path.dirname(outFile), { recursive: true });
await fs.writeFile(outFile, JSON.stringify(report, null, 2));
console.log(`external-links: urls=${report.urls} ok=${report.ok} bad=${bad.length} warn=${warnings.length} hosts=${report.hosts.length} elapsed=${report.elapsed_seconds}s`);
if (bad.length) console.log(JSON.stringify(bad.slice(0, 20), null, 2));
process.exit(bad.length ? 1 : 0);
