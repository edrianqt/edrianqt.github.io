import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const SLUGS = [
  'hillsbrook-farm', 'zung-zung-sangco', 'avalon-events-center', 'post-meridiem-spirits', 'siargaohotels', 'alagamind', 'bhhs',
  'northern-plains-track', 'bank-forward', 'stylesafe', 'eyes-on-45th', 'vanna-vans', 'christensen-law', 'renue-health', 'luna-xpress',
];
const ROUTES = ['/', '/work/', ...SLUGS.map((s) => `/work/${s}/`), '/about/', '/playground/', '/contact/'];

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|Failed to load resource.*404/.test(m.text())) errors.push(m.text());
  });
  return errors;
}

const grip = (page: Page) => page.getByRole('slider', { name: /Width of the SiargaoHotels/ });
const summaryGuests = (page: Page) => page.locator('.bk-dl div', { hasText: 'Guests' }).locator('dd');

test.describe('first visit', () => {
  test('name, role and a one-action résumé', async ({ page, request }) => {
    const errors = watchErrors(page);
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Edrian Nathaniel');
    await expect(page.getByText('Full-stack developer specializing in frontend and UI/UX.')).toBeVisible();
    const cv = page.getByRole('banner').getByRole('link', { name: /Résumé/ }).or(page.locator('.hero-cta a', { hasText: 'Résumé' }));
    await expect(cv.first()).toHaveAttribute('href', '/documents/Edrian_Nathaniel_Resume.pdf');
    const pdf = await request.get('/documents/Edrian_Nathaniel_Resume.pdf');
    expect(pdf.status()).toBe(200);
    expect((await pdf.body()).subarray(0, 5).toString()).toBe('%PDF-');
    await expect(page.getByRole('link', { name: 'Read case study' })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('1366×768 first screen: the name, the role, the work and the résumé, without clipping', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto('/');
    const h1 = await page.getByRole('heading', { level: 1 }).boundingBox();
    expect(h1!.x + h1!.width).toBeLessThanOrEqual(1366);
    expect(h1!.y + h1!.height).toBeLessThan(768);
    for (const name of ['Selected work', 'Operate a demo']) expect((await page.locator('.hero-cta').getByRole('link', { name }).boundingBox())!.y).toBeLessThan(768);
  });

  test('the immersive hero renders the monogram, and simple view turns it off', async ({ page, browserName }) => {
    await page.addInitScript(() => {
      if (!localStorage.getItem('v6:mode')) localStorage.setItem('v6:mode', 'immersive');
    });
    await page.goto('/');
    const webgl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl'));
    if (webgl) await expect(page.locator('html')).toHaveAttribute('data-world', 'live', { timeout: 20_000 });
    await page.getByRole('button', { name: 'Simple view', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'simple');
    await expect(page.locator('html')).not.toHaveAttribute('data-world', 'live');
    await expect(page.locator('canvas.world')).toBeHidden();
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'simple');
    test.info().annotations.push({ type: 'webgl', description: `${browserName}: ${webgl}` });
  });

  test('phones land in the immersive view, and can switch to simple', async ({ browser, browserName }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: browserName !== 'firefox' });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'immersive');
    await page.getByRole('button', { name: 'Simple view', exact: true }).tap();
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'simple');
    await ctx.close();
  });
});

test.describe('the resize study', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => sessionStorage.clear());
    await page.reload();
  });

  test('three guests survive a pointer drag into the compact layout', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit' && !!process.env.CI, 'pointer capture timing differs on CI WebKit');
    await page.getByRole('button', { name: 'One guest more' }).click();
    await expect(page.getByLabel('Guests')).toHaveValue('3');
    const box = (await page.locator('.rf-grip-body').boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    for (let i = 1; i <= 30; i++) await page.mouse.move(box.x - i * 40, box.y + box.height / 2);
    await page.mouse.up();
    await expect(page.locator('.rf')).toHaveAttribute('data-tier', 'compact');
    await expect(page.locator('.ex-note')).toContainText('folded into a total bar');
    await expect(page.locator('.ex-note')).toContainText('3 guests');
    const toggle = page.getByRole('button', { name: /Show summary/ });
    await expect(toggle).toContainText('₱');
    await toggle.click();
    await expect(summaryGuests(page)).toHaveText('3 guests');
    await expect(page.getByLabel('Guests')).toHaveValue('3');
    await expect(page.getByRole('radio', { name: /Garden Loft/ })).toBeChecked();
  });

  test('keyboard: the grip is a slider with Home, End and arrows; focus stays on it', async ({ page }) => {
    await page.getByLabel('Guests').fill('3');
    await grip(page).focus();
    await page.keyboard.press('Home');
    await expect(page.locator('.rf')).toHaveAttribute('data-tier', 'compact');
    await expect(grip(page)).toBeFocused();
    await expect(grip(page)).toHaveAttribute('aria-valuetext', /Compact layout/);
    for (let i = 0; i < 11; i++) await page.keyboard.press('ArrowRight');
    await expect(page.locator('.rf')).toHaveAttribute('data-tier', 'medium');
    await expect(page.locator('.ex-note')).toContainText('3 guests');
    await page.keyboard.press('End');
    await expect(page.locator('.rf')).toHaveAttribute('data-tier', 'wide');
    await expect(summaryGuests(page)).toHaveText('3 guests');
  });

  test('touch: presets reach the same outcome', async ({ browser, browserName }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: browserName !== 'firefox' });
    const page = await ctx.newPage();
    await page.goto('/');
    await page.getByRole('button', { name: 'One guest more' }).tap();
    await page.getByRole('button', { name: 'Compact', exact: true }).tap();
    await expect(page.locator('.rf')).toHaveAttribute('data-tier', 'compact');
    await page.getByRole('button', { name: /Show summary/ }).tap();
    await expect(summaryGuests(page)).toHaveText('3 guests');
    await page.getByRole('button', { name: 'Roomy' }).tap();
    await expect(page.locator('.rf')).toHaveAttribute('data-tier', 'medium');
    await page.getByRole('button', { name: /Wide reference/ }).tap();
    await expect(page.getByText(/Reference capture of the wide layout/)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await ctx.close();
  });

  test('invalid values are kept, explained and survive a resize; the calculation is itemised', async ({ page }) => {
    await page.getByRole('radio', { name: /Lagoon Room/ }).check();
    await page.getByLabel('Guests').fill('5');
    await expect(page.getByText(/Lagoon Room sleeps up to 3/)).toBeVisible();
    await expect(page.locator('.bk-total dd')).toHaveText('Fix the marked field');
    await grip(page).focus();
    await page.keyboard.press('Home');
    await expect(page.getByLabel('Guests')).toHaveValue('5');
    await page.keyboard.press('End');
    await page.getByLabel('Guests').fill('3');
    await page.getByRole('button', { name: 'See the calculation' }).click();
    const calc = page.locator('.bk-calc');
    await expect(calc).toContainText(/Lagoon Room, 2\s+nights/);
    await expect(calc).toContainText(/1\s+extra guest beyond 2/);
    await expect(calc).toContainText('₱6,510.00');
    await page.getByRole('button', { name: 'Request booking' }).click();
    await expect(page.getByText('Sample only: nothing was sent')).toBeVisible();
  });

  test('each study keeps its state when you switch away and back', async ({ page }) => {
    await page.getByLabel('Guests').fill('3');
    await page.locator('.ex-pick-b', { hasText: 'AlagaMind' }).click();
    await page.getByRole('button', { name: 'Resources' }).click();
    await page.getByRole('button', { name: /\+70%/ }).click();
    await expect(page.locator('.lg-tab[aria-current="page"]')).toContainText('·');
    await expect(page.locator('.lg-tabs .lg-tab').nth(3)).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('.ex-note')).toContainText('Resources is still selected');
    await page.locator('.ex-pick-b', { hasText: 'Hillsbrook' }).click();
    await page.locator('.st-steps button').nth(2).click();
    await page.getByRole('button', { name: /^Light/ }).click();
    await expect(page.locator('.st-steps button').nth(2)).toHaveAttribute('aria-current', 'step');
    await expect(page.locator('.st-body img')).toHaveCount(0);
    await page.getByRole('button', { name: /Show the picture/ }).click();
    await expect(page.locator('.st-body img')).toHaveCount(1);
    await page.locator('.ex-pick-b', { hasText: 'SiargaoHotels' }).click();
    await expect(page.getByLabel('Guests')).toHaveValue('3');
    await page.locator('.ex-pick-b', { hasText: 'AlagaMind' }).click();
    await expect(page.locator('.lg-tabs .lg-tab').nth(3)).toHaveAttribute('aria-current', 'page');
  });

  test('Why this layout? opens inline and links to the study', async ({ page }) => {
    await page.getByRole('button', { name: 'Why this layout?' }).click();
    await expect(page.getByText('The constraint')).toBeVisible();
    await expect(page.locator('.ex-why').getByRole('link')).toHaveAttribute('href', '/work/siargaohotels/');
  });
});

test.describe('archive and comparison', () => {
  test('filters, compare, open a study, go back to the same context', async ({ page }) => {
    await page.goto('/work/');
    await page.getByRole('button', { name: /Booking & inquiries/ }).click();
    await expect(page).toHaveURL(/need=booking/);
    await expect(page.getByRole('status').filter({ hasText: /of 15 studies/ })).toHaveText(/^7 of 15/);
    await page.getByRole('button', { name: 'Compare two projects' }).click();
    await page.getByRole('button', { name: 'Compare SiargaoHotels.ph' }).click();
    await page.getByRole('button', { name: 'Compare StyleSafe Bath & Shower' }).click();
    await expect(page).toHaveURL(/compare=siargaohotels,stylesafe/);
    await expect(page.locator('.cmp-row')).toHaveCount(6);
    await page.getByRole('button', { name: 'Compare Vanna Vans' }).click();
    await page.getByRole('group', { name: 'Two projects are already chosen' }).getByRole('button', { name: 'StyleSafe Bath & Shower' }).click();
    await expect(page).toHaveURL(/compare=siargaohotels,vanna-vans/);
    await page.getByRole('button', { name: 'Swap' }).click();
    await expect(page).toHaveURL(/compare=vanna-vans,siargaohotels/);
    const shared = page.url();
    await page.locator('.cmp-links').getByRole('link', { name: /Open Vanna Vans/ }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Vanna Vans');
    await page.goBack();
    await expect(page).toHaveURL(shared);
    await expect(page.locator('.cmp-row').first()).toBeVisible();
    await expect(page.getByRole('button', { name: /Booking & inquiries/ })).toHaveAttribute('aria-pressed', 'true');
    // The shared link reproduces the comparison on a fresh load.
    await page.goto(shared);
    await expect(page.locator('.ct-name')).toHaveText(['Vanna Vans', 'SiargaoHotels.ph']);
  });

  test('an empty filter combination offers a way out', async ({ page }) => {
    await page.goto('/work/?need=interactive&tech=wordpress');
    await expect(page.getByText('No study matches both filters.')).toBeVisible();
    await page.locator('.empty').getByRole('button', { name: 'Clear filters' }).click();
    await expect(page).toHaveURL(/\/work\/$/);
  });

  test('Back to work restores filters from a study', async ({ page }) => {
    await page.goto('/work/?need=apps');
    await page.locator('.wi-title', { hasText: 'Northern Plains Track' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Northern Plains Track');
    await page.getByRole('link', { name: 'Back to work' }).click();
    await expect(page).toHaveURL(/need=apps/);
  });
});

test.describe('routes', () => {
  for (const r of ROUTES) {
    test(`direct load and refresh ${r}`, async ({ page }) => {
      const errors = watchErrors(page);
      const res = await page.goto(r);
      expect(res!.status()).toBe(200);
      await page.reload();
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(errors).toEqual([]);
    });
  }
  test('missing trailing slash, /v4/ and unknown paths', async ({ page, request }) => {
    await page.goto('/work/bhhs');
    await expect(page).toHaveURL(/\/work\/bhhs\/$/);
    await page.goto('/v4/work/stylesafe/');
    await expect(page).toHaveURL(/\/work\/stylesafe\/$/);
    const res = await request.get('/no-such-page/');
    expect(res.status()).toBe(404);
    expect(await res.text()).toContain('This page is not here');
  });
  test('old home anchors land on their new homes', async ({ page }) => {
    await page.goto('/#engineer');
    await expect(page).toHaveURL(/\/about\/$/);
    await page.goto('/playground/#particles');
    await expect(page.getByText(/“particles” experiment .* has been retired/)).toBeVisible();
  });
});

test.describe('contact', () => {
  test('prefill from a study, edit, validate without losing text', async ({ page }) => {
    await page.goto('/work/vanna-vans/');
    await page.getByRole('link', { name: 'Write to me about it' }).click();
    await expect(page.getByText(/Mentions/)).toContainText('Vanna Vans');
    await page.getByRole('textbox', { name: 'Message' }).fill('Too short');
    await page.getByRole('button', { name: 'Open email draft' }).click();
    await expect(page.getByText('Tell me your name')).toBeVisible();
    await expect(page.getByLabel('Your name')).toBeFocused();
    await expect(page.getByRole('textbox', { name: 'Message' })).toHaveValue('Too short');
    await page.getByRole('button', { name: /Remove/ }).click();
    await expect(page.getByText(/Mentions/)).toHaveCount(0);
    await expect(page.locator('.direct-mail').getByRole('link')).toHaveAttribute('href', 'mailto:edriansangco23@gmail.com');
  });
});

test.describe('resilience', () => {
  test('works without JavaScript', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Edrian Nathaniel');
    await expect(page.locator('a[href="/documents/Edrian_Nathaniel_Resume.pdf"]').first()).toBeVisible();
    await expect(page.locator('.bk-total dd')).toHaveText('₱7,980.00');
    await page.goto('/work/');
    await expect(page.locator('.wi-title')).toHaveCount(15);
    await page.goto('/work/siargaohotels/');
    await expect(page.getByText('One booking through the Flask rebuild')).toBeVisible();
    await ctx.close();
  });

  test('reduced motion: nothing animates on arrival', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto('/');
    await page.waitForTimeout(1200);
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'simple');
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)).toBe(0);
    await grip(page).focus();
    await page.keyboard.press('Home');
    await expect(page.locator('.rf')).toHaveAttribute('data-tier', 'compact');
    await ctx.close();
  });

  test('without WebGL the fold study is shown flat with both sides', async ({ page }) => {
    await page.addInitScript(() => {
      const proto = HTMLCanvasElement.prototype as unknown as { getContext: (type: string, ...rest: unknown[]) => unknown };
      const orig = proto.getContext;
      proto.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        if (/webgl/.test(type)) return null;
        return orig.call(this, type, ...rest);
      };
    });
    await page.goto('/playground/#fold');
    await expect(page.getByText('WebGL is not available')).toBeVisible();
    await expect(page.locator('.fold-face-back')).toContainText('Design note');
  });

  test('blocked storage does not break the studies', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'sessionStorage', { get() { throw new Error('denied'); } });
    });
    const errors = watchErrors(page);
    await page.goto('/');
    await page.getByRole('button', { name: 'One guest more' }).click();
    await expect(page.getByLabel('Guests')).toHaveValue('3');
    expect(errors).toEqual([]);
  });

  test('no horizontal overflow at 320px on any route', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const r of ['/', '/work/', '/work/bhhs/', '/work/siargaohotels/', '/about/', '/playground/', '/contact/']) {
      await page.goto(r);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), r).toBeLessThanOrEqual(320);
    }
  });
});

test.describe('quality', () => {
  for (const r of ['/', '/work/', '/work/siargaohotels/', '/work/alagamind/', '/about/', '/playground/', '/contact/', '/no-such-page/']) {
    test(`axe: no serious or critical issues on ${r}`, async ({ page }) => {
      await page.goto(r);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(300); // let hydration-time state changes finish their 120ms colour transition
      const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      const bad = res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ') + ' ' + n.failureSummary).slice(0, 3).join(', ')}`)).toEqual([]);
    });
  }

  test('critical JavaScript stays under 170 KB compressed, initial transfer under 1 MB on a phone', async ({ browser, browserName }) => {
    test.skip(browserName !== 'chromium', 'measured once');
    const html = readFileSync('dist/index.html', 'utf8');
    const scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g), ...html.matchAll(/<link rel="modulepreload"[^>]+href="([^"]+)"/g)].map((m) => m[1]!);
    const js = scripts.reduce((t, s) => t + gzipSync(readFileSync('dist' + s)).length, 0);
    expect(js).toBeLessThan(170 * 1024);
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true });
    const page = await ctx.newPage();
    let bytes = 0;
    page.on('response', async (r) => {
      const b = await r.body().catch(() => null);
      if (!b) return;
      const t = r.headers()['content-type'] ?? '';
      bytes += /javascript|css|html|json/.test(t) ? gzipSync(b).length : b.length;
    });
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(bytes).toBeLessThan(1024 * 1024);
    console.log(`critical JS ${(js / 1024).toFixed(1)} KB gz; initial mobile transfer ${(bytes / 1024).toFixed(0)} KB`);
    await ctx.close();
  });

  test('the fold renderer cleans up when you leave the Lab', async ({ page }) => {
    await page.goto('/playground/#fold');
    const webgl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl'));
    test.skip(!webgl, 'No WebGL in this headless browser; the flat fallback is covered above');
    await expect(page.getByRole('button', { name: 'Show reverse' })).toBeVisible({ timeout: 20_000 });
    await page.getByRole('button', { name: 'Show reverse' }).click();
    await expect(page.getByRole('button', { name: 'Show front' })).toBeVisible({ timeout: 20_000 });
    await page.getByRole('banner').getByRole('link', { name: 'Work' }).click();
    await expect(page.locator('canvas.fold-canvas')).toHaveCount(0);
  });
});
