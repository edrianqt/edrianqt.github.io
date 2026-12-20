// Captures fresh 1440×900 stills of the in-progress sites for the "In progress" spread.
// Usage: node scripts/v6/capture-ongoing.mjs <outDir>. Run by hand; output is then encoded by media.py.
import { chromium } from '@playwright/test';
const out = process.argv[2] || 'media-src/ongoing';
const sites = [
  ['aura', 'https://aura.edrian.dev/'],
  ['discover-siargao', 'https://siargao.edrian.dev/'],
  ['terra', 'https://terra.edrian.dev/'],
];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [id, url] of sites) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url, { waitUntil: 'networkidle', timeout: 90_000 }).catch(() => {});
  await page.waitForTimeout(9000);
  await page.screenshot({ path: `${out}/${id}.png` });
  console.log('captured', id, await page.title());
  await page.close();
}
await browser.close();
