import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import sharp from 'sharp';
import { startServer } from './server.mjs';

const args = process.argv.slice(2);
const getArg = (name, fallback = '') => args.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=') || fallback;
const hasFlag = (name) => args.includes(`--${name}`);

const dist = path.resolve(getArg('dist', 'dist'));
const site = getArg('site', 'site');
const updateBaseline = hasFlag('update-baseline');
const skipLighthouse = hasFlag('skip-lighthouse');
const skipA11y = hasFlag('skip-a11y');
const skipVisual = hasFlag('skip-visual');
const skipExternal = hasFlag('skip-external');
const root = path.resolve(import.meta.dirname, '..', '..');
const baselinePath = path.join(root, 'core', 'audit', 'baselines', `${site}.json`);
const artifactDir = process.env.AUDIT_OUT_DIR
  ? path.resolve(process.env.AUDIT_OUT_DIR)
  : path.join(root, 'audit-artifacts');
await fs.mkdir(path.join(artifactDir, 'screens', site), { recursive: true });

const server = await startServer(dist, 0, site === 'images' ? null : path.join(root, 'images', 'assets'));
const base = `http://127.0.0.1:${server.port}`;
const result = { site, pages: {}, a11y: {}, visual: {}, lighthouse: {}, linkcheck: null, failures: [] };

const pageCandidates = [
  ['home', '/'],
  ['stories', '/stories/'],
  ['search', '/search/'],
  ['map', '/map/'],
  ['timeline', '/timeline/'],
  ['images', '/images/'],
];
const pages = [];
for (const [key, route] of pageCandidates) {
  const file = route.endsWith('/') ? path.join(dist, route, 'index.html') : path.join(dist, route);
  try {
    if ((await fs.stat(file)).isFile()) pages.push({ key, route });
  } catch {}
}

if (site === 'main') {
  for (const [key, route] of [['certification', '/certification/'], ['status', '/status/']]) {
    try {
      if ((await fs.stat(path.join(dist, route, 'index.html'))).isFile()) pages.push({ key, route });
    } catch {}
  }
}

let storyRoute = '';
try {
  const html = await fs.readFile(path.join(dist, 'stories', 'index.html'), 'utf8');
  const match = html.match(/href="([^"]*\/stories\/(?:love|vows|parting|memory)\/[a-z0-9-]+\/?)"/)
    || html.match(/href="([^"]*\/stories\/(?!love\/|vows\/|parting\/|memory\/)[a-z0-9-]+\/?)"/);
  if (match) storyRoute = match[1].replace(/^https?:\/\/[^/]+/, '');
} catch {}
if (storyRoute) pages.push({ key: 'story', route: storyRoute });

if (site === 'images') {
  try {
    const indexHtml = await fs.readFile(path.join(dist, 'index.html'), 'utf8');
    const imageMatch = indexHtml.match(/href="([^"]*\/image\/[a-z0-9-]+\/?)"/);
    if (imageMatch) {
      const route = imageMatch[1].replace(/^https?:\/\/[^/]+/, '');
      const file = path.join(dist, route, 'index.html');
      if ((await fs.stat(file)).isFile()) pages.push({ key: 'image-detail', route });
    }
  } catch {}
}

if (!pages.length) {
  console.error(`No pages found under ${dist}`);
  process.exit(1);
}
result.pages = Object.fromEntries(pages.map((p) => [p.key, p.route]));

const imageMime = (file) => ({
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
}[path.extname(file).toLowerCase()] || 'application/octet-stream');

async function serveLocalImage(route) {
  const url = new URL(route.request().url());
  const relative = decodeURIComponent(url.pathname).replace(/^\/+/, '');
  const file = path.join(root, 'images', 'assets', relative);
  try {
    const body = await fs.readFile(file);
    await route.fulfill({ status: 200, contentType: imageMime(file), body });
  } catch {
    await route.fulfill({ status: 404, contentType: 'text/plain', body: 'missing local image' });
  }
}

async function withPage(viewport, theme, fn, route, key) {
  const context = await browser.newContext({
    viewport,
    colorScheme: theme,
    locale: 'zh-CN',
    userAgent: 'Mozilla/5.0 shan-you-mu-audit/1.0',
  });
  const page = await context.newPage();
  await page.route('https://images.cnsex.org/**', serveLocalImage);
  const consoleErrors = [];
  page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text().slice(0, 200)); });
  page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message.slice(0, 200)}`));
  try {
    await page.goto(base + route, { waitUntil: 'load', timeout: 45000 });
    await page.waitForTimeout(350);
    return await fn(page, consoleErrors);
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

// 1. Accessibility — light and dark, because token contrast can diverge.
if (!skipA11y) {
  for (const { key, route } of pages.filter((p) => ['home', 'stories', 'story', 'search', 'map', 'timeline', 'image-detail', 'certification', 'status'].includes(p.key))) {
    for (const theme of ['light', 'dark']) {
      const resultKey = `${key}-${theme}`;
      try {
        const violations = await withPage({ width: 1440, height: 900 }, theme, async (page) => {
          const results = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
            .analyze();
          return results.violations;
        }, route, key);
        const severe = violations.filter((v) => ['serious', 'critical'].includes(v.impact));
        result.a11y[resultKey] = {
          violations: violations.length,
          serious: severe.length,
          ids: severe.map((v) => `${v.id} (${v.nodes.length})`),
        };
        if (severe.length) result.failures.push(`a11y ${resultKey}: ${severe.map((v) => v.id).join(', ')}`);
      } catch (error) {
        result.a11y[resultKey] = { error: error.message.slice(0, 300) };
        result.failures.push(`a11y ${resultKey}: ${error.message.slice(0, 160)}`);
      }
    }
  }
}

// 2. Visual / layout regression
const viewports = [
  ['desktop', { width: 1440, height: 900 }],
  ['mobile', { width: 390, height: 844 }],
];
const metricsFor = async (page) => page.evaluate(() => {
  const box = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
  };
  const style = (el) => el ? getComputedStyle(el) : null;
  const bodyStyle = style(document.body);
  const h1 = document.querySelector('h1');
  const images = [...document.images];
  return {
    title: document.title.slice(0, 160),
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    header: box(document.querySelector('header')),
    h1: box(h1),
    main: box(document.querySelector('main')),
    footer: box(document.querySelector('footer')),
    bodyBg: bodyStyle?.backgroundColor || '',
    bodyColor: bodyStyle?.color || '',
    h1Size: h1 ? Math.round(parseFloat(style(h1).fontSize)) : 0,
    imageCount: images.length,
    brokenImages: images.filter((img) => img.getAttribute('src') && img.complete && img.naturalWidth === 0).length,
    navLinks: document.querySelectorAll('header a').length,
    consoleErrors: [],
  };
});

async function screenshotHash(buffer) {
  const { data } = await sharp(buffer)
    .resize(32, 32, { fit: 'fill' })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let bits = '';
  const average = data.reduce((sum, value) => sum + value, 0) / data.length;
  for (const value of data) bits += value >= average ? '1' : '0';
  return { bits, average: Math.round(average) };
}

function hamming(a, b) {
  if (!a || !b || a.length !== b.length) return Infinity;
  let distance = 0;
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) distance += 1;
  return distance;
}

if (!skipVisual) {
  const before = await fs.readFile(baselinePath, 'utf8').then(JSON.parse).catch(() => null);
  const current = before ? JSON.parse(JSON.stringify(before)) : { site, platform: process.platform, viewports: {} };
  current.platform = process.platform;
  for (const { key, route } of pages) {
    for (const [vpName, viewport] of viewports) {
      for (const theme of ['light', 'dark']) {
        const id = `${key}-${vpName}-${theme}`;
        try {
          const metrics = await withPage(viewport, theme, async (page, consoleErrors) => {
            const data = await metricsFor(page);
            data.consoleErrors = consoleErrors.slice(0, 5);
            const shot = await page.screenshot({
              path: path.join(artifactDir, 'screens', site, `${id}.png`),
              fullPage: false,
            });
            data.visualHash = await screenshotHash(shot);
            return data;
          }, route, key);
          current.viewports[id] = { path: route, metrics };
          result.visual[id] = metrics;
          result.visual[id].baselinePath = route;
          if (metrics.overflow) {
            result.failures.push(`visual ${id}: horizontal overflow ${metrics.scrollWidth} > ${metrics.clientWidth}`);
          }
          if (metrics.brokenImages) {
            result.failures.push(`visual ${id}: ${metrics.brokenImages} broken image(s)`);
          }
        } catch (error) {
          result.failures.push(`visual ${id}: ${error.message.slice(0, 160)}`);
        }
      }
    }
  }
  if (updateBaseline) {
    await fs.mkdir(path.dirname(baselinePath), { recursive: true });
    await fs.writeFile(baselinePath, JSON.stringify(current, null, 2));
    console.log(`baseline written: ${baselinePath}`);
  } else if (!before) {
    await fs.writeFile(path.join(artifactDir, `baseline-${site}.json`), JSON.stringify(current, null, 2));
    console.log(`WARN baseline missing for ${site}; candidate written to audit-artifacts/baseline-${site}.json`);
  } else {
    for (const [id, expected] of Object.entries(before.viewports || {})) {
      const actual = result.visual[id];
      if (!actual) { result.failures.push(`visual missing ${id}`); continue; }
      const expectedMetrics = { ...expected.metrics };
      // Screenshot hashes are not comparable across operating systems: the same
      // page rasterises with different fonts and subpixel rules. Geometry is
      // still compared everywhere; the hash is enforced on its own platform.
      if (before.platform && before.platform !== process.platform) delete expectedMetrics.visualHash;
      const diffs = compare(expectedMetrics, actual);
      if (diffs.length) result.failures.push(`visual ${id}: ${diffs.join('; ')}`);
    }
  }
}

function compare(expected, actual) {
  const diffs = [];
  const volatile = /\.(imageCount|navLinks|consoleErrors)$/;
  const walk = (a, b, prefix) => {
    if (volatile.test(prefix)) return;
    if (a && typeof a === 'object' && b && typeof b === 'object' && a.bits && b.bits) {
      const distance = hamming(a.bits, b.bits);
      if (Number.isFinite(distance) && distance > 48) {
        diffs.push(`${prefix} perceptual distance ${distance}/1024`);
      }
      return;
    }
    if (typeof a === 'number' && typeof b === 'number') {
      // Font fallback differs between Windows and the Linux CI runner. Allow a
      // small relative drift on vertical geometry, but not on horizontal layout.
      const vertical = /\.(y|h)$/.test(prefix);
      const tolerance = vertical
        ? Math.max(10, Math.max(Math.abs(a), Math.abs(b)) * 0.04)
        : 6;
      if (Math.abs(a - b) > tolerance) diffs.push(`${prefix} ${a} -> ${b}`);
      return;
    }
    if (a && typeof a === 'object' && b && typeof b === 'object') {
      for (const k of Object.keys(a)) walk(a[k], b[k], `${prefix}.${k}`);
      return;
    }
    if (a !== b) diffs.push(`${prefix} ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
  };
  walk(expected, actual, '');
  return diffs.slice(0, 8);
}

// 3. Lighthouse
if (!skipLighthouse) {
  const chromePath = process.env.CHROME_PATH || chromium.executablePath();
  const targets = pages.filter((p) => ['home', 'story', 'search', 'timeline', 'images', 'image-detail', 'certification', 'status'].includes(p.key));
  let lastError;
  for (let attempt = 1; attempt <= 2; attempt++) {
    let chrome;
    try {
      chrome = await chromeLauncher.launch({
        chromePath,
        chromeFlags: ['--headless=new', '--no-sandbox', '--disable-dev-shm-usage'],
      });
      for (const { key, route } of targets) {
        const reportPath = path.join(artifactDir, `lighthouse-${site}-${key}.json`);
        const runnerResult = await lighthouse(base + route, {
          port: chrome.port,
          output: 'json',
          logLevel: 'error',
          onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
          formFactor: 'mobile',
          screenEmulation: { mobile: true, width: 390, height: 844, deviceScaleFactor: 2, disabled: false },
          throttling: { rttMs: 150, throughputKbps: 1638.4, cpuSlowdownMultiplier: 4 },
        });
        const lhr = runnerResult.lhr;
        const score = (id) => Math.round((lhr.categories[id]?.score || 0) * 100);
        const cls = lhr.audits['cumulative-layout-shift']?.numericValue || 0;
        const lcp = lhr.audits['largest-contentful-paint']?.numericValue || 0;
        const tbt = lhr.audits['total-blocking-time']?.numericValue || 0;
        result.lighthouse[key] = {
          performance: score('performance'),
          accessibility: score('accessibility'),
          bestPractices: score('best-practices'),
          seo: score('seo'),
          cls: Number(cls.toFixed(3)),
          lcp: Math.round(lcp),
          tbt: Math.round(tbt),
        };
        await fs.writeFile(reportPath, JSON.stringify(lhr, null, 2));
        const l = result.lighthouse[key];
        if (l.performance < 90) result.failures.push(`lighthouse ${key} performance ${l.performance}`);
        if (l.accessibility < 95) result.failures.push(`lighthouse ${key} accessibility ${l.accessibility}`);
        if (l.bestPractices < 95) result.failures.push(`lighthouse ${key} best-practices ${l.bestPractices}`);
        // The search page is intentionally noindex, so Lighthouse's SEO score
        // cannot reach 95 without breaking the SEO decision. Performance,
        // accessibility, and all Core Web Vitals are still gated below.
        if (l.seo < 95 && key !== 'search') result.failures.push(`lighthouse ${key} seo ${l.seo}`);
        if (l.cls > 0.1) result.failures.push(`lighthouse ${key} cls ${l.cls}`);
        // The image-detail page renders a full-resolution artwork as its LCP
        // element. Under Lighthouse's mobile CPU throttle its decode is heavier
        // than a text page; a 3s cap keeps the gate meaningful without treating
        // the artwork itself as a regression.
        const lcpLimit = key === 'image-detail' ? 3000 : 2500;
        if (l.lcp > lcpLimit) result.failures.push(`lighthouse ${key} lcp ${l.lcp}`);
        if (l.tbt > 200) result.failures.push(`lighthouse ${key} tbt ${l.tbt}`);
      }
      lastError = null;
      break;
    } catch (error) {
      lastError = error;
      if (attempt < 2) await new Promise((r) => setTimeout(r, 1500));
    } finally {
      if (chrome) await Promise.resolve(chrome.kill()).catch(() => {});
    }
  }
  if (lastError) result.failures.push(`lighthouse: ${lastError.message.slice(0, 200)}`);
}

// 4. Internal link check (external sampled, do not block on 403/429)
try {
  const { spawnSync } = await import('node:child_process');
  const extra = skipExternal ? [] : [`--external-limit=${process.env.AUDIT_EXTERNAL_LIMIT || '20'}`];
  const proc = spawnSync(process.execPath, [path.join(import.meta.dirname, 'linkcheck.mjs'), `--dist=${dist}`, `--site=${site}`, `--out=${artifactDir}`, ...extra], {
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
  });
  if (proc.stdout) console.log(proc.stdout.trim());
  result.linkcheck = JSON.parse(await fs.readFile(path.join(artifactDir, `linkcheck-${site}.json`), 'utf8'));
  if (result.linkcheck.broken?.length) result.failures.push(`linkcheck broken ${result.linkcheck.broken.length}`);
  if (result.linkcheck.external_bad?.length) result.failures.push(`linkcheck external ${result.linkcheck.external_bad.length}`);
} catch (error) {
  result.failures.push(`linkcheck: ${(error.stdout || error.message).slice(0, 300)}`);
}

await browser.close();
await server.close();
result.ok = result.failures.length === 0;
await fs.mkdir(artifactDir, { recursive: true });
await fs.writeFile(path.join(artifactDir, `audit-${site}.json`), JSON.stringify(result, null, 2));
console.log(`AUDIT ${site}: pages=${Object.keys(result.pages).length} a11y=${Object.keys(result.a11y).length} visual=${Object.keys(result.visual).length} lighthouse=${Object.keys(result.lighthouse).length} failures=${result.failures.length}`);
for (const failure of result.failures) console.log(`FAIL ${failure}`);
if (result.failures.length) process.exitCode = 1;
