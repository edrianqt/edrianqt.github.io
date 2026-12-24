import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import sharp from 'sharp'
// The opening, the words over the flight and the ways past it.
const base = process.env.BASE || 'http://127.0.0.1:4177'
const dir = 'docs/evidence/'
fs.mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
const passed = []
const open = async (options = {}, before) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 }, ...options })
  page.setDefaultTimeout(30000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await before?.(page)
  await page.goto(base + '/')
  return { page, errors }
}
const jump = (page, id, share) =>
  page.locator(id).evaluate((n, share) => {
    const r = n.getBoundingClientRect()
    scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * share, behavior: 'instant' })
  }, share)
// How bright the mark's place is.
const glow = async (page) => {
  const { width, height } = page.viewportSize()
  const clip = { x: width * 0.42, y: height * 0.3, width: width * 0.16, height: height * 0.3 }
  const { channels } = await sharp(await page.screenshot({ clip })).stats()
  return (channels[0].mean + channels[1].mean + channels[2].mean) / 3
}
const landed = async (page) => {
  await page.waitForFunction(() => !document.querySelector('.dip'))
  await page.waitForFunction(() => scrollY + innerHeight > document.documentElement.scrollHeight - 4)
  assert.equal(await page.evaluate(() => location.hash), '#contact')
  assert.equal(await page.evaluate(() => document.activeElement.id), 'contact')
}
try {
  {
    const { page, errors } = await open()
    await page.waitForSelector('.rendering', { state: 'attached' })
    const dark = await glow(page)
    let lit = dark
    for (let i = 0; i < 40 && lit < dark * 1.6; i++) {
      await page.waitForTimeout(500)
      lit = await glow(page)
    }
    assert.ok(lit > dark * 1.6, `the mark lights up: ${dark.toFixed(1)} to ${lit.toFixed(1)}`)
    passed.push('the opening starts dark and draws the mark')

    // One line at a time, in order.
    await jump(page, '#passage', -0.04)
    const escape = page.locator('.escape')
    assert.equal(await escape.evaluate((n) => getComputedStyle(n).visibility), 'hidden')
    for (const [at, year] of [
      [0.3, '2018'],
      [0.43, null],
      [0.55, '2022'],
      [0.7, null],
      [0.85, 'Today'],
      [0.98, null],
    ]) {
      await jump(page, '#passage', at)
      await page.waitForTimeout(700)
      const on = await page.evaluate(() =>
        Array.from(document.querySelectorAll('.tale p.on'), (n) => n.firstElementChild.textContent),
      )
      assert.deepEqual(on, year ? [year] : [], 'line at ' + at)
    }
    passed.push('the story speaks one line at a time')

    // The way out works by mouse and by keyboard, and Back returns to the flight.
    await jump(page, '#passage', 0.5)
    await page.waitForFunction(
      () => getComputedStyle(document.querySelector('.escape')).visibility === 'visible',
    )
    const from = await page.evaluate(() => scrollY)
    await escape.click()
    await landed(page)
    await page.goBack()
    await page.waitForFunction((y) => Math.abs(scrollY - y) < innerHeight, from)
    await escape.focus()
    await page.keyboard.press('Enter')
    await landed(page)
    // A long jump from the top cuts, it does not race through every scene.
    await page.evaluate(() => {
      history.replaceState(null, '', '/')
      scrollTo({ top: 0, behavior: 'instant' })
    })
    await page.waitForTimeout(500)
    await page
      .locator('header .links a[href$="#contact"], header .links a[href*="contact"]')
      .first()
      .click()
    await page.waitForFunction(
      () => scrollY + innerHeight > document.documentElement.scrollHeight - innerHeight,
    )
    await page.waitForFunction(() => !document.querySelector('.dip'))
    passed.push('skip to contact and long jumps land, by mouse and keyboard')
    assert.deepEqual(errors, [])
    await page.close()
  }
  {
    // Without the scene there is nothing to tell a story over.
    const { page, errors } = await open({}, (p) =>
      p.addInitScript(() => {
        const get = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
          return /webgl/.test(kind) ? null : get.call(this, kind, ...rest)
        }
      }),
    )
    await page.waitForSelector('.no-flight', { state: 'attached' })
    assert.ok(await page.locator('.escape').isHidden())
    assert.ok(await page.locator('.tale').isHidden())
    assert.ok(await page.locator('.dial').isVisible())
    assert.deepEqual(errors, [])
    passed.push('no story without the flight')
    await page.close()
  }
  console.log(passed)
} finally {
  await browser.close()
}
