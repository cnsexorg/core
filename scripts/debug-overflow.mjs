import { chromium } from 'playwright';
import { startServer } from 'file:///C:/Users/yuyan/Desktop/cnsex/shan-you-mu/core/audit/server.mjs';

const dist = 'C:/Users/yuyan/Desktop/cnsex/shan-you-mu/images/dist';
const server = await startServer(dist, 0, null);
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto(`http://127.0.0.1:${server.port}/image/met-446560-archive/`, { waitUntil: 'load' });
const out = await page.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  const items = [];
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.right > vw + 1) {
      items.push({ tag: el.tagName, cls: el.className?.toString().slice(0, 80), left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width), text: (el.textContent || '').trim().slice(0, 60) });
    }
  }
  return { scrollWidth: document.documentElement.scrollWidth, clientWidth: vw, items: items.slice(0, 25) };
});
console.log(JSON.stringify(out, null, 2));
await browser.close();
await server.close();
