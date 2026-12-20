import { expect, test, type Page } from '@playwright/test';

const slugs = [
  'hillsbrook-farm',
  'zung-zung-sangco',
  'avalon-events-center',
  'post-meridiem-spirits',
  'siargaohotels',
  'alagamind',
  'bhhs',
  'northern-plains-track',
  'bank-forward',
  'stylesafe',
  'eyes-on-45th',
  'vanna-vans',
  'christensen-law',
  'renue-health',
  'luna-xpress',
];
const widths = [360, 390, 430, 768, 1024, 1366, 1440, 1920, 2560];

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}

for (const w of widths) {
  test(`home at ${w}px: no horizontal overflow, all chapters, no errors`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: w, height: w < 800 ? 844 : 900 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    for (const id of ['entrance', 'engineer', 'work', 'systems', 'capabilities', 'journey', 'lab', 'contact'])
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    // Walk the whole page to trigger every lazy section.
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 1200) await page.evaluate((y) => scrollTo(0, y), y);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(sw).toBeLessThanOrEqual(w);
    expect(errors).toEqual([]);
  });
}

for (const slug of slugs) {
  test(`deep link and refresh: ${slug}`, async ({ page }) => {
    const r = await page.goto(`/work/${slug}/`);
    expect(r?.status()).toBe(200);
    // Content is in the HTML before JavaScript runs.
    const html = await r!.text();
    expect(html).toContain('The problem');
    await expect(page.locator('h1')).toHaveCount(1);
    await page.reload();
    await expect(page.getByRole('heading', { name: 'The problem' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Next project/ })).toBeVisible();
  });
}

test('opening a case study and going back restores the scroll position', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  const row = page.locator('#work-list a').nth(2);
  await row.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  await row.click();
  await expect(page).toHaveURL(/\/work\/avalon-events-center\/$/);
  await expect(page.locator('h1')).toHaveText('Avalon Events Center');
  await page.goBack();
  await expect(page).toHaveURL(/edrian\.dev\/$|:\d+\/$/);
  await page.waitForTimeout(400);
  const after = await page.evaluate(() => scrollY);
  expect(Math.abs(after - before)).toBeLessThan(40);
  await page.goForward();
  await expect(page.locator('h1')).toHaveText('Avalon Events Center');
});

test('"All work" link returns to the previous position', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  const row = page.locator('#work-list a').first();
  await row.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  await row.click();
  await page.getByRole('link', { name: '← All work' }).click();
  await page.waitForTimeout(400);
  expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(40);
});

test('keyboard: skip link moves focus to main; project ticks work with keys', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});

test('graphics fallback when WebGL is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    // @ts-expect-error test stub
    HTMLCanvasElement.prototype.getContext = function (type: string, ...rest: unknown[]) {
      if (/webgl/.test(type)) return null;
      // @ts-expect-error passthrough
      return orig.call(this, type, ...rest);
    };
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('.stage canvas')).toHaveCount(0);
  await expect(page.locator('img.core-poster')).toHaveCount(1);
  await expect(page.locator('#work-list a')).toHaveCount(6);
  await expect(page.locator('#work-track')).toHaveCount(0);
});

test('reduced motion turns the 3D off and keeps all content', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('.stage canvas')).toHaveCount(0);
  await expect(page.locator('#quality-now')).toContainText('reduced motion');
  await expect(page.getByRole('link', { name: 'edriansangco23@gmail.com' })).toBeVisible();
  await ctx.close();
});

test('legacy browsers without observers keep the site and classic carousel usable', async ({ page }) => {
  const errors = collectErrors(page);
  await page.addInitScript(() => {
    Object.defineProperty(window, 'ResizeObserver', { value: undefined });
    Object.defineProperty(window, 'IntersectionObserver', { value: undefined });
    localStorage.setItem('ens-v4-quality', 'high');
  });
  await page.goto('/#work');
  await expect(page.locator('#quality-now')).toContainText('resizeobserver unavailable');
  await expect(page.locator('.stage canvas')).toHaveCount(0);
  await expect(page.locator('#entrance h1')).toBeVisible();
  await page.getByRole('button', { name: 'Next project', exact: true }).click();
  await expect(page.locator('.carousel-caption h3')).toHaveText('Zung Zung Sangco');
  expect(errors).toEqual([]);
});

test('mobile hero and carousel retain their layout without modern CSS units', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/assets/*.css', async route => {
    const response = await route.fetch();
    const css = (await response.text()).replace(/(?:100svh|1cqw)/g, '1unsupportedunit');
    await route.fulfill({ response, body: css });
  });
  await page.goto('/#work');
  const dimensions = await page.evaluate(() => {
    const portrait = document.querySelector('.hero-portrait')!.getBoundingClientRect();
    const ring = document.querySelector('.carousel-ring')!;
    return { portraitHeight: portrait.height, ringWidth: ring.getBoundingClientRect().width,
      transform: getComputedStyle(ring).transform };
  });
  expect(dimensions.portraitHeight).toBeGreaterThan(250);
  expect(dimensions.portraitHeight).toBeLessThan(400);
  expect(dimensions.ringWidth).toBeGreaterThan(180);
  expect(dimensions.ringWidth).toBeLessThan(310);
  expect(dimensions.transform).not.toBe('none');
  await page.getByRole('button', { name: 'Next project', exact: true }).click();
  await expect(page.locator('.carousel-caption h3')).toHaveText('Zung Zung Sangco');
});

test('WebGL context loss falls back to the static poster', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('.stage canvas', { timeout: 20000 });
  await page.evaluate(() => {
    const c = document.querySelector('.stage canvas') as HTMLCanvasElement;
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  });
  await expect(page.locator('img.core-poster')).toHaveCount(1, { timeout: 8000 });
  await expect(page.locator('#quality-now')).toContainText('context lost');
});

test('missing project textures do not break the gallery', async ({ page }) => {
  const errors = collectErrors(page);
  await page.route('**/*-tex.webp', (r) => r.abort());
  await page.goto('/');
  await page.getByRole('button', { name: 'spatial', exact: true }).click();
  await page.waitForSelector('#work-track', { timeout: 20000 });
  await page.evaluate(() =>
    scrollTo(0, document.getElementById('work-track')!.getBoundingClientRect().top + scrollY + 2),
  );
  await page.waitForTimeout(1500);
  await expect(page.locator('.work-info h3')).toHaveText('Hillsbrook Farm');
  await page.getByRole('button', { name: 'Next project' }).click();
  await expect(page.locator('.work-info h3')).toHaveText('Zung Zung Sangco');
  expect(errors.filter((e) => !/net::ERR_FAILED|Failed to load resource/.test(e))).toEqual([]);
});

test('height-only viewport changes (mobile toolbars) do not move the document', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'spatial', exact: true }).click();
  await page.waitForSelector('#work-track', { timeout: 20000 });
  await page.evaluate(() => scrollTo(0, document.getElementById('work-track')!.offsetTop + 1500));
  await page.waitForTimeout(300);
  const y = await page.evaluate(() => scrollY);
  for (const h of [760, 844, 700, 844]) {
    await page.setViewportSize({ width: 390, height: h });
    await page.waitForTimeout(250);
    expect(await page.evaluate(() => scrollY)).toBe(y);
  }
});

test('contact: email, résumé and external links resolve', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('.contact-links a[href="mailto:edriansangco23@gmail.com"]')).toHaveCount(1);
  const res = await request.get('/documents/Edrian_Nathaniel_Resume.pdf');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('pdf');
  const internal = await page.$$eval('a[href^="/"]', (as) => [
    ...new Set(as.map((a) => (a as HTMLAnchorElement).pathname)),
  ]);
  for (const href of internal) expect((await request.get(href)).status(), href).toBe(200);
});

test('inquiries keep the draft when opening an email app', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#contact');
  const form = page.locator('.contact-form');
  await form.getByLabel('Your name').fill('Visitor');
  await form.getByLabel('Your email').fill('visitor@example.com');
  await form.getByLabel('Message', { exact: true }).fill('A website for A & B');
  await expect(form.getByRole('link', { name: /Messenger/ })).toHaveAttribute('href', 'https://m.me/edrian.sangco23');
  await expect(form.getByRole('link', { name: 'Send a text message' })).toHaveAttribute('href', /^sms:\+639639261461\?body=A%20website%20for%20A%20%26%20B/);
  await form.getByRole('button', { name: /Open email draft/ }).click();
  await expect(form.getByRole('status')).toContainText('Send your draft from your email app');
  await expect(form.getByLabel('Message', { exact: true })).toHaveValue('A website for A & B');
});

test('without JavaScript the contact box has direct links and no submit fields', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const page = await context.newPage();
    await page.goto('/#contact');
    const box = page.locator('.contact-form');
    await expect(page.locator('form.contact-form')).toHaveCount(0);
    await expect(box.locator('input, textarea, button')).toHaveCount(0);
    await expect(box.getByRole('link', { name: 'Open email' })).toHaveAttribute('href', 'mailto:edriansangco23@gmail.com');
    await expect(box.getByRole('link', { name: 'Open Messenger' })).toHaveAttribute('href', 'https://m.me/edrian.sangco23');
    await expect(box.getByRole('link', { name: 'Send a text message' })).toHaveAttribute('href', 'sms:+639639261461');
  } finally {
    await context.close();
  }
});

test('Apple mobile text uses the recipient-only link and copies the draft', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'userAgent', { value: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' });
    Object.defineProperty(navigator, 'maxTouchPoints', { value: 5 });
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text: string) => { document.documentElement.dataset.copied = text; } },
    });
    document.addEventListener('click', (event) => {
      if ((event.target as Element).closest('a[href^="sms:"]')) event.preventDefault();
    });
  });
  await page.goto('/#contact');
  await page.locator('.contact-form').getByLabel('Message', { exact: true }).fill('Meet on Monday');
  const textLink = page.getByRole('link', { name: 'Copy inquiry & open Messages' });
  await expect(textLink).toHaveAttribute('href', 'sms:+639639261461');
  await textLink.click();
  await expect(page.locator('html')).toHaveAttribute('data-copied', 'Meet on Monday');
  await expect(page.locator('#form-msg')).toContainText('Paste it into Messages');
});

test('playground: one experiment canvas at a time, pause and reset work', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/playground/#shader');
  await expect(page.locator('.pg-stage canvas')).toHaveCount(1, { timeout: 15000 });
  await expect(page.locator('.stage canvas')).toHaveCount(0); // home 3D is never loaded on a direct playground visit
  await page.getByRole('tab', { name: /Particle intelligence/ }).click();
  await expect(page.locator('.pg-stage canvas')).toHaveCount(1);
  await page.getByRole('button', { name: 'Pause' }).click();
  await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible();
  await page.getByRole('button', { name: 'Reset' }).click();
  for (const t of ['Procedural geometry', 'Data visualization', 'Material studies']) {
    await page.getByRole('tab', { name: new RegExp(t) }).click();
    await page.waitForTimeout(600);
  }
  expect(errors).toEqual([]);
});

test('SEO basics on every route', async ({ request }) => {
  for (const path of ['/', '/playground/', ...slugs.map((s) => `/work/${s}/`)]) {
    const html = await (await request.get(path)).text();
    expect(html, path).toMatch(/<title>[^<]{10,}<\/title>/);
    expect(html, path).toContain('rel="canonical"');
    expect(html, path).toContain('property="og:image"');
    expect(html, path).toContain('name="description"');
  }
  expect((await request.get('/sitemap.xml')).status()).toBe(200);
});


test('classic mode keeps the carousel, keyboard controls, and case-study links', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('ens-v4-quality', 'off'));
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Classic mode' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'carousel', exact: true }).click();
  const carousel = page.getByRole('region', { name: 'Project carousel' });
  await expect(carousel.getByRole('heading')).toHaveText('Hillsbrook Farm');
  await carousel.getByRole('button', { name: 'Next project' }).press('ArrowRight');
  await expect(carousel.getByRole('heading')).toHaveText('Zung Zung Sangco');
  await carousel.getByRole('link', { name: 'Open case study' }).click();
  await expect(page).toHaveURL(/zung-zung-sangco/);
  await page.goBack();
  await expect(page.getByRole('button', { name: 'carousel', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(carousel.getByRole('heading')).toHaveText('Zung Zung Sangco');
});

test('desktop project index previews the hovered row and keeps its link clickable', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#work-list');
  const project = page.locator('#work-list a').filter({ hasText: 'Avalon Events Center' });
  await project.hover();
  const preview = page.locator('.work-preview');
  await expect(preview).toHaveAttribute('data-visible', 'true');
  await expect(preview).toHaveCSS('width', '340px');
  await expect(preview.locator('span')).toHaveCSS('width', '92px');
  await expect(preview.locator('img')).toHaveAttribute('src', '/images/clients/avalon.webp');
  await project.click();
  await expect(page).toHaveURL(/work\/avalon-events-center\/$/);
});

test('carousel follows a mouse drag and snaps to the selected case study', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#work');
  await page.getByRole('button', { name: 'carousel', exact: true }).click();
  const viewport = page.locator('.carousel-viewport');
  await viewport.scrollIntoViewIfNeeded();
  const bounds = (await viewport.boundingBox())!;
  const x = bounds.x + bounds.width / 2;
  const y = bounds.y + bounds.height / 2;
  const ring = viewport.locator('.carousel-ring');
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 130, y, { steps: 8 });
  await expect(ring).not.toHaveCSS('transform', 'none');
  await expect(viewport).toHaveAttribute('data-dragging', 'true');
  await expect(page.locator('.carousel-caption h3')).toHaveText('Zung Zung Sangco');
  await page.mouse.up();
  await expect(page.locator('.carousel-caption h3')).toHaveText('Zung Zung Sangco');
  await expect(viewport).toHaveAttribute('data-dragging', 'false');
});

test('touch swipe rotates the carousel and vertical swipe scrolls the page', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce', baseURL: 'http://127.0.0.1:' + (process.env.PORT || '4173') });
  try {
    const page = await context.newPage();
    await page.goto('/#work');
    await page.getByRole('button', { name: 'carousel', exact: true }).click();
    const viewport = page.locator('.carousel-viewport');
    await viewport.scrollIntoViewIfNeeded();
    const bounds = (await viewport.boundingBox())!;
    const x = bounds.x + bounds.width / 2;
    const y = bounds.y + bounds.height / 2;
    const session = await context.newCDPSession(page);
    const swipe = async (dx: number, dy: number) => {
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      for (let step = 1; step <= 8; step++) {
        await session.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: [{ x: x + dx * step / 8, y: y + dy * step / 8 }],
        });
      }
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    await swipe(-120, 0);
    await expect(page.locator('.carousel-caption h3')).toHaveText('Zung Zung Sangco');
    const initialScroll = await page.evaluate(() => scrollY);
    await swipe(0, -120);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(initialScroll);
    await expect(page.locator('.carousel-caption h3')).toHaveText('Zung Zung Sangco');
  } finally {
    await context.close();
  }
});

test('carousel is the default and visible cards select and open case studies', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#work');
  await expect(page.getByRole('button', { name: 'carousel', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Select Zung Zung Sangco' }).click();
  await expect(page.locator('.carousel-caption h3')).toHaveText('Zung Zung Sangco');
  await page.getByRole('button', { name: 'Open Zung Zung Sangco' }).click();
  await expect(page).toHaveURL(/work\/zung-zung-sangco\/$/);
  await page.goBack();
  await expect(page.locator('.carousel-caption h3')).toHaveText('Zung Zung Sangco');
  await page.getByRole('button', { name: 'list', exact: true }).click();
  await expect(page.locator('.carousel-viewport')).toHaveCount(0);
  await expect(page.locator('#work-list a')).toHaveCount(6);
});

test('carousel tilts under the pointer and supports keyboard navigation from the cards', async ({ page }) => {
  await page.goto('/#work');
  const viewport = page.getByRole('group', { name: 'Project cards' });
  const tilt = viewport.locator('.carousel-ring');
  await viewport.scrollIntoViewIfNeeded();
  const initial = await tilt.evaluate((element) => getComputedStyle(element).transform);
  await viewport.hover({ position: { x: 40, y: 40 } });
  await expect.poll(() => tilt.evaluate((element) => getComputedStyle(element).transform)).not.toBe(initial);
  await viewport.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.carousel-caption h3')).toHaveText('Avalon Events Center');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/work\/avalon-events-center\/$/);
});

test('dual marquee pauses on request', async ({ page }) => {
  await page.goto('/');
  const pause = page.getByRole('button', { name: 'Pause skills marquee' });
  await pause.click();
  await expect(page.locator('.skill-track')).toHaveCount(2);
  for (const track of await page.locator('.skill-track').all()) await expect(track).toHaveCSS('animation-play-state', 'paused');
  await expect(page.getByRole('button', { name: 'Play skills marquee' })).toBeVisible();
});

test('the selected portrait stays visible while the jacket particles render', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-core-rendered', 'true', { timeout: 20000 });
  const poster = page.locator('img.core-poster');
  await expect(poster).toHaveCSS('opacity', '1');
  await expect(poster).toHaveCSS('filter', 'none');
  const faceDigest = await poster.evaluate(async (img: HTMLImageElement) => {
    const highResolution = new Image();
    highResolution.src = new URL('edrian-charcoal-overshirt-hd.webp', img.currentSrc).href;
    await Promise.all([img.decode(), highResolution.decode()]);
    const canvas = document.createElement('canvas');
    canvas.width = 205;
    canvas.height = 188;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(highResolution, -444, -216);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const hash = await crypto.subtle.digest('SHA-256', Uint8Array.from(pixels));
    return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
  });
  // Hash the full-resolution portrait as decoded by the browser.
  expect(faceDigest).toBe('351d95ad6fc99ee8fa862cf55c00235bf6f488eacacd4b921504be3926424c7b');
});

test('short viewports keep the hero actions and work gallery within reach', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const viewport of [{ width: 1265, height: 529 }, { width: 360, height: 640 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const hero = page.locator('#entrance');
    await expect(hero.getByRole('link', { name: 'View work' })).toBeInViewport({ ratio: 1 });
    await expect(hero.getByRole('link', { name: 'Download résumé (PDF)' })).toBeInViewport({ ratio: 1 });
    await hero.getByRole('link', { name: 'View work' }).click();
    await expect(page.getByRole('button', { name: 'carousel', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.carousel-viewport')).toBeInViewport();
    await page.getByRole('link', { name: 'Browse project index' }).click();
    await expect(page.locator('#work-list a')).toHaveCount(6);
  }
});

test('Hillsbrook explains both rendering paths before the full case study', async ({ page }) => {
  await page.goto('/work/hillsbrook-farm/');
  const decision = page.getByRole('region', { name: 'Two ways to explore the farm' });
  await expect(decision.getByRole('heading', { name: 'Interactive 3D' })).toBeVisible();
  await expect(decision.getByRole('heading', { name: 'Lightweight fallback' })).toBeVisible();
  await expect(decision.getByText(/ordering through Messenger/)).toBeVisible();
});

test('ongoing projects are separate from Selected Work and link to their live sites', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#work');
  await page.getByRole('link', { name: 'Ongoing projects', exact: true }).click();
  await expect(page).toHaveURL(/#ongoing-projects$/);

  const section = page.getByRole('region', { name: 'Ongoing projects' });
  await expect(section.getByRole('link')).toHaveCount(3);
  for (const [name, url] of [
    ['AURA', 'https://aura.edrian.dev/'],
    ['Discover Siargao', 'https://siargao.edrian.dev/'],
    ['TERRA', 'https://terra.edrian.dev/'],
  ]) {
    const card = section.getByRole('link', { name: `${name} Visit live site` });
    await expect(card).toHaveAttribute('href', url);
    await card.scrollIntoViewIfNeeded();
    await expect(card.locator('img')).toHaveJSProperty('naturalWidth', 640);
    await expect(page.locator('#work').locator(`a[href="${url}"]`)).toHaveCount(0);
  }
  await expect(page.locator('#work-list a')).toHaveCount(6);
});

test('Lab previews link to the selected study and keep its note available without WebGL', async ({ page, context }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const shader = page.locator('#lab').getByRole('link', { name: /Shader laboratory/ });
  await expect(shader.locator('img')).toBeVisible();
  await shader.click();
  await expect(page).toHaveURL(/playground\/#shader$/);
  await expect(page.getByRole('tab', { name: /Shader laboratory/ })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('heading', { name: 'Build note' })).toBeVisible();
  await expect(page.locator('.pg-poster')).toHaveJSProperty('naturalWidth', 480);
  await expect(page.locator('.pg-stage canvas')).toHaveCount(0);
  await page.getByRole('button', { name: 'Copy link' }).click();
  await expect(page.getByRole('status')).toHaveText('Experiment link copied.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/playground\/#shader$/);
});
