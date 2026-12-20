// Screenshot helper for visual review: node scripts/v6/shoot.mjs <url>=<out.png>@<W>x<H>[:full] ...
import { chromium } from '@playwright/test';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const p of process.argv.slice(2)) {
  const i = p.lastIndexOf('=');
  const url = p.slice(0, i);
  const rest = p.slice(i + 1);
  const [out, spec] = rest.split('@');
  const [size, full] = spec.split(':');
  const [w, h] = size.split('x').map(Number);
  const pg = await b.newPage({ viewport: { width: w, height: h } });
  const errs = [];
  pg.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  pg.on('pageerror', (e) => errs.push(String(e)));
  await pg.goto(url, { waitUntil: 'networkidle' });
  if (full === 'full') {
    // Bring lazy images in, as a reader scrolling would.
    await pg.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
    });
    await pg.waitForLoadState('networkidle');
  }
  await pg.waitForTimeout(400);
  await pg.screenshot({ path: out, fullPage: full === 'full' });
  if (errs.length) console.log(out, 'ERRORS', errs.join(' | '));
  await pg.close();
}
await b.close();
