// Generates derived V6 assets from the running preview (node scripts/serve.mjs):
//  - media-src/ref/booking-wide.png: reference capture of the live booking study in its wide layout
//  - public-v6/og/*.png: social images (home + one per study)
//  - public-v6/favicon-32.png and apple-touch-icon.png from the crop-mark favicon
// Usage: node scripts/v6/assets.mjs [baseURL]. Then run `npm run media` to encode the reference capture.
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execSync } from 'node:child_process';

const root = fileURLToPath(new URL('../..', import.meta.url));
const base = process.argv[2] || 'http://127.0.0.1:4173';
const media = JSON.parse(readFileSync(join(root, 'src/v6/content/media.json'), 'utf8'));
const font = (f) => 'data:font/woff2;base64,' + readFileSync(join(root, 'src/v6/fonts', f)).toString('base64');
mkdirSync(join(root, 'media-src/ref'), { recursive: true });
mkdirSync(join(root, 'public-v6/og'), { recursive: true });

const b = await chromium.launch();

// 1. Reference capture of the wide booking layout (760px frame).
{
  const pg = await b.newPage({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 1 });
  await pg.goto(base + '/', { waitUntil: 'networkidle' });
  await pg.evaluate(() => sessionStorage.clear());
  await pg.reload({ waitUntil: 'networkidle' });
  const grip = pg.getByRole('slider', { name: /SiargaoHotels/ });
  await grip.focus();
  await pg.keyboard.press('Home');
  for (let w = 240; w < 760; w += 8) await pg.keyboard.press('ArrowRight');
  await pg.evaluate(() => document.activeElement?.blur());
  await pg.waitForTimeout(300);
  const box = await pg.locator('.rf-frame').first().boundingBox();
  await pg.screenshot({ path: join(root, 'media-src/ref/booking-wide.png'), clip: { x: box.x, y: box.y, width: Math.floor(box.width) - 3, height: box.height } });
  await pg.close();
}

// 1b. Hero poster: a still of the live monogram scene, shown before WebGL starts and in simple view.
{
  const pg = await b.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
  await pg.addInitScript(() => {
    try {
      localStorage.setItem('v6:mode', 'immersive');
      sessionStorage.setItem('v6:hero-intro', 'true');
    } catch {
      /* storage blocked: the poster is still captured */
    }
  });
  await pg.goto(base + '/', { waitUntil: 'networkidle' });
  await pg.waitForSelector('.hero.is-live');
  await pg.mouse.move(1150, 380);
  await pg.waitForTimeout(2500);
  await pg.addStyleTag({ content: '.hero-copy,.hero-annot,.hero-mode,.hd,.hero-stage::after{visibility:hidden!important} .hero-stage::after{display:none!important}' });
  await pg.waitForTimeout(300);
  await pg.locator('.hero-stage').screenshot({ path: join(root, 'media-src/ref/hero-poster.png') });
  await pg.close();
}

// 2. Social images.
const css = `
@font-face{font-family:M;src:url(${font('manrope.woff2')})}
@font-face{font-family:N;src:url(${font('newsreader.woff2')})}
@font-face{font-family:N;font-style:italic;src:url(${font('newsreader-italic.woff2')})}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#F7F7F2;color:#18212A;font-family:M;position:relative;overflow:hidden}
.mark{position:absolute;left:64px;top:56px;width:44px;height:44px}
.bar{position:absolute;left:64px;bottom:64px;width:180px;height:10px;background:#2345D8}
.url{position:absolute;right:64px;bottom:58px;font-size:24px;font-weight:600}
h1{position:absolute;left:58px;top:170px;font-size:150px;font-weight:640;letter-spacing:-.058em;line-height:.9}
p{position:absolute;left:64px;top:360px;font-size:34px;font-weight:500;max-width:860px;line-height:1.3}
.t{position:absolute;left:64px;top:150px;width:560px;font-family:N;font-size:76px;line-height:1;font-weight:450;letter-spacing:-.015em}
.c{position:absolute;left:64px;top:420px;width:540px;font-size:24px;line-height:1.35;color:#47515E}
.print{position:absolute;right:-40px;top:96px;width:560px;background:#fff;padding:34px 34px 60px;box-shadow:16px 20px 40px -18px rgba(24,33,42,.4)}
.plate{position:absolute;inset:34px 34px 60px;transform:translate(14px,12px);background:#E7EBFF}
.print img{position:relative;display:block;width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top}
`;
const mark = `<svg class="mark" viewBox="0 0 16 16"><path d="M2.5 6.5V1.5h11M2.5 9.5v5h11M5.5 8h6" fill="none" stroke="#18212A" stroke-width="2" stroke-linecap="square"/></svg>`;
const pages = [['home', `${mark}<h1>Edrian Nathaniel</h1><p>Full-stack developer specializing in frontend and UI/UX.</p><span class="bar"></span><span class="url">edrian.dev</span>`]];
execSync('npx vite build --ssr src/v6/entry-server.tsx --outDir node_modules/.cache/v6-ssr --logLevel error', { cwd: root, stdio: 'inherit' });
const { ogData } = await import(pathToFileURL(join(root, 'node_modules/.cache/v6-ssr/entry-server.js')).href);
for (const s of ogData) {
  const m = media[s.media];
  const img = m.files.find((f) => f.type === 'webp' && f.w === 800) ?? m.files[0];
  const src = 'data:image/webp;base64,' + readFileSync(join(root, 'public-v6', img.src)).toString('base64');
  pages.push([s.slug, `${mark}<div class="t">${s.title}</div><div class="c">${s.category}</div><div class="print"><span class="plate"></span><img src="${src}"></div><span class="bar"></span><span class="url">edrian.dev/work/${s.slug}/</span>`]);
}
const pg = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, body] of pages) {
  await pg.setContent(`<!doctype html><style>${css}</style><body>${body}</body>`);
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: join(root, 'public-v6/og', `${name}.png`) });
}

// 3. Favicons.
const svg = readFileSync(join(root, 'public-v6/favicon.svg'), 'utf8');
for (const [size, out] of [[32, 'favicon-32.png'], [180, 'apple-touch-icon.png']]) {
  const p = await b.newPage({ viewport: { width: size, height: size } });
  await p.setContent(`<style>*{margin:0}svg{width:${size}px;height:${size}px;display:block}</style>${svg}`);
  await p.screenshot({ path: join(root, 'public-v6', out), omitBackground: true });
  await p.close();
}
await b.close();
console.log('assets written:', pages.length, 'social images');
