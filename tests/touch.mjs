import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
const dir = 'docs/evidence/'
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 1,
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const base = process.env.BASE || 'http://127.0.0.1:4177'
  await p.goto(base + '/#ongoing-projects')
  p.setDefaultTimeout(8000)
  const move = async (sel) => {
    await p
      .locator(sel)
      .first()
      .evaluate((n) => n.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await p.waitForTimeout(540)
  }
  const grab = async (name) => {
    await p.waitForTimeout(710)
    await p.screenshot({ path: dir + 'touch-' + name + '.jpg', quality: 86 })
  }
  await p.locator('#ongoing-projects button').last().tap()
  await p.waitForTimeout(1450)
  assert.ok(await p.locator('.deck .spot').evaluate((n) => n.id === 'preview-terra'))
  await grab('spotlight')
  await move('.halo')
  await p.waitForSelector('canvas.metals:visible')
  await grab('portrait')
  await move('.years')
  await p.locator('.years button').nth(1).tap()
  await p.waitForTimeout(1250)
  assert.equal(await p.textContent('.dial span'), '2025')
  await grab('timeline')
  await move('.instrument')
  await p.locator('#capabilities summary').nth(1).tap()
  await grab('skills')
  await move('.service:nth-child(2)')
  await p.locator('.service .spin').nth(1).tap()
  await grab('spin')
  await move('#passage')
  await grab('astronaut')
  await move('.closing')
  // The flight draws the astronaut here, so he survives the sculptures' canvas.
  await p.waitForSelector('.signal.alive')
  await p.locator('.signal .hail').tap()
  await p.locator('.signal .spin').tap()
  await grab('contact')
  await p
    .locator('.metals')
    .evaluate((c) => c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await p.waitForSelector('.metals', { state: 'detached' })
  await p.waitForFunction(() => document.querySelector('.signal img').naturalWidth > 0)
  assert.ok(await p.isVisible('.signal img'))
  assert.equal(await p.locator('.service .spin:visible').count(), 0)
  assert.equal(await p.locator('.signal .spin:visible').count(), 1)
  await grab('fallback')
  assert.deepEqual(errors, [])
  const log = {
    browser: browser.version(),
    viewport: p.viewportSize(),
    touchEmulation: true,
    errors,
    passed: [
      'mobile project spotlight',
      'portrait rendering',
      'timeline jump',
      'skill changes',
      'service spin',
      'astronaut corridor',
      'contact spin',
      'lower WebGL loss fallback',
    ],
  }
  fs.writeFileSync(dir + 'touch.json', JSON.stringify(log, null, 2))
  console.log(log)
} finally {
  await browser.close()
}
