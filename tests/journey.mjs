import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const base = process.env.BASE || 'http://127.0.0.1:4177'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
const report = []
const directory = 'docs/evidence/'
try {
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
  ]) {
    const phone = width < 760
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone })
    const errors = []
    page.on('pageerror', (err) => errors.push(err.message))
    page.setDefaultTimeout(16000)
    await page.addInitScript(() => {
      const proto = WebGL2RenderingContext.prototype
      const find = proto.getUniformLocation,
        set = proto.uniform4f
      const names = new WeakMap(),
        contexts = new Set()
      window.capture = { draws: 0 }
      proto.getUniformLocation = function (program, key) {
        const u = find.call(this, program, key)
        if (u) names.set(u, key)
        return u
      }
      proto.uniform4f = function (u, ...values) {
        if (this.canvas.closest('.arrival')) {
          const name = names.get(u)
          if (name === 'view') {
            contexts.add(this)
            window.capture.draws++
            window.capture.contexts = contexts.size
            window.capture.distance = values[2]
          }
          if (name === 'course') window.capture.phase = values[0]
          // The passage takes over the same canvas while it fills the screen.
          if (name === 'run') {
            contexts.add(this)
            window.capture.draws++
            window.capture.contexts = contexts.size
            window.capture.travel = values[1]
            window.capture.presence = values[3]
          }
        }
        return set.call(this, u, ...values)
      }
    })
    await page.goto(base + '/#feature-1')
    const stops = [
      'feature-1',
      'feature-2',
      'feature-3',
      'feature-4',
      'feature-5',
      'feature-6',
      'feature-7',
      'feature-8',
      'ongoing-projects',
      'engineer',
      'journey',
      'capabilities',
      'services',
      'passage',
      'contact',
    ]
    const samples = []
    const cdp = await page.context().newCDPSession(page)
    const swipe = async () => {
      for (let i = 0; i <= 8; i++)
        await cdp.send('Input.dispatchTouchEvent', {
          type: i ? 'touchMove' : 'touchStart',
          touchPoints: [{ x: 186, y: 405 - 26 * i }],
        })
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
    for (const [index, id] of stops.entries()) {
      const sel = '#' + id
      await page.locator(sel).evaluate((n, end) => {
        if (end) scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
        else n.scrollIntoView({ block: 'center', behavior: 'instant' })
      }, id === 'contact')
      const flown = id === 'passage'
      await page.waitForFunction(
        ([i, flown]) =>
          flown
            ? window.capture.travel > 0 && window.capture.presence > 0.95
            : window.capture.distance > 0 && Math.abs(window.capture.phase - i) < 0.025,
        [index, flown],
      )
      const state = await page.evaluate(() => ({ ...window.capture, y: scrollY }))
      assert.equal(state.contexts, 1)
      if (index) {
        if (!flown) assert.ok(state.distance > samples.at(-1).distance)
        assert.ok(state.draws > samples.at(-1).draws)
      }
      samples.push({ id, ...state })
      if (index === 13) await page.screenshot({ path: directory + 'flight-' + width + '.jpg' })
      if (index >= 8) continue
      const anchor = page.locator(sel + ' .cover')
      const href = await anchor.getAttribute('href')
      const home = page.url()
      if (phone && index === 0) await page.screenshot({ path: directory + 'touch-reel.jpg' })
      if (!phone) {
        await anchor.hover()
        await page.waitForFunction(() => document.querySelector('.cover video')?.currentTime > 0.1)
        assert.ok(
          await anchor
            .locator('video')
            .evaluate((el) => el.src.endsWith(el.closest('a').dataset.reel + '.webm')),
        )
      }
      await anchor.evaluate((el) =>
        el.addEventListener(
          'click',
          () => {
            window.openY = scrollY
          },
          { once: true, capture: true },
        ),
      )
      if (phone) await anchor.tap()
      else if (index === 2) await anchor.press('Enter')
      else await anchor.click()
      await page.waitForSelector('.screening[open]')
      await page.waitForFunction(
        () => document.querySelector('.screening').style.getPropertyValue('--text') === '1',
      )
      assert.equal(new URL(page.url()).pathname, href)

      await page.waitForFunction(() => document.querySelector('.screen video')?.currentTime > 0.1)
      assert.equal(await page.textContent('.synopsis h2'), await page.textContent(sel + ' h3'))
      assert.ok(await page.locator('.screening .screen img').evaluate((n) => n.naturalWidth > 0))
      if (index === 0) {
        await page.screenshot({ path: directory + (phone ? 'touch-screening' : 'screening') + '.jpg' })
        if (phone) await swipe()
        else await page.mouse.wheel(0, 190)
      } else if (index === 1) await page.goBack()
      else if (index === 2) await page.keyboard.press('Escape')
      else await page.locator('.screening .leave').click()
      await page.waitForSelector('.screening', { state: 'hidden' })
      assert.equal(page.url(), home)
      const position = await page.evaluate(() => [window.openY, scrollY])
      console.log(width, id, state.y, position)
      assert.ok(Math.abs(position[0] - position[1]) < 2)
      assert.ok(await anchor.evaluate((n) => n === document.activeElement))
    }
    await page
      .locator('#feature-8')
      .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await page.waitForFunction(() => Math.abs(window.capture.phase - 7) < 0.05)
    assert.equal(await page.evaluate(() => window.capture.contexts), 1)
    assert.deepEqual(errors, [])
    report.push({ width, height, samples, errors })
    console.log(
      width,
      samples.map((s) => s.phase.toFixed(2)),
      'eight previews, return, scroll and continuous camera passed',
    )
    await page.close()
  }
  fs.writeFileSync(directory + 'journey.json', JSON.stringify(report, null, 2))
} finally {
  await browser.close()
}
