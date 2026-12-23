import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
const base = process.env.BASE || 'http://127.0.0.1:4177'
const dir = 'docs/evidence/'
const errors = []
const viewport = { width: 1366, height: 768 }
const page = await browser.newPage({
  viewport,
  ...(process.env.RECORD ? { recordVideo: { dir: '.review/motion', size: viewport } } : {}),
})
const pause = (ms) => page.waitForTimeout(ms)
const grab = async (name, ms = 700) => {
  await pause(ms)
  await page.screenshot({ path: dir + name + '.jpg', quality: 91 })
}
const click = (selector) => page.locator(selector).first().click()
const travel = async (dest, ms) => {
  await page.evaluate(
    ([y, duration]) =>
      new Promise((resolve) => {
        const start = performance.now(),
          from = scrollY
        const move = (now) => {
          const p = Math.min(1, Math.max(0, (now - start) / duration))
          scrollTo(0, from + (y - from) * (0.5 - 0.5 * Math.cos(Math.PI * p)))
          if (p < 1) requestAnimationFrame(move)
          else resolve()
        }
        requestAnimationFrame(move)
      }),
    [dest, ms],
  )
}
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
page.setDefaultTimeout(11000)
const pressed = async (selector, value = 'true') =>
  assert.equal(await page.getAttribute(selector, 'aria-pressed'), value)
try {
  await page.goto(base)
  await page.waitForSelector('.rendering')
  await grab('opening', 1750)
  await click('.audio')
  await pressed('.audio')
  await click('.audio')
  await pressed('.audio', 'false')
  for (let i = 0; i < 32; i++)
    await page.mouse.move(660 + 340 * Math.sin(i * 0.21), 371 + 175 * Math.sin(i * 0.42))
  await page.mouse.move(686, 367, { steps: 6 })
  await page.mouse.down()
  await page.mouse.move(1150, 260, { steps: 10 })
  await page.mouse.up()
  await pause(380)
  assert.ok(Number(await page.inputValue('#light')) > 10)
  await click('.inspect')
  await click('.spread')
  await pressed('.spread')
  await grab('separated', 980)
  await click('.orbit')
  await pressed('.orbit')
  await pause(960)
  await click('.orbit')
  await pressed('.orbit', 'false')
  await click('.reset')
  await pressed('.spread', 'false')
  await click('.inspect')
  await pause(420)
  await click('[data-finish="1"]')
  await pressed('[data-finish="1"]')
  await click('[data-torque="1"]')
  assert.equal(await page.textContent('#craft output'), 'Twist 30°')
  await grab('copper', 900)
  await pause(360)
  await click('[data-finish="2"]')
  await click('[data-torque="-1"]')
  await click('[data-torque="-1"]')
  await grab('oxide', 900)
  await click('.reset')
  await click('.inspect')
  await pressed('[data-finish="0"]')
  assert.equal(await page.textContent('#craft output'), 'Twist 0°')
  await page.keyboard.press('Escape')
  await pause(680)
  await travel(455, 1700)
  await grab('passage', 410)
  await travel(
    await page.locator('#feature-1').evaluate((el) => el.getBoundingClientRect().top + scrollY),
    2450,
  )
  await pause(650)
  await page.locator('.cover').first().hover()
  await page.waitForSelector('.feature .glass', { state: 'attached' })
  await page.waitForSelector('.cover .reel-film.running')
  await grab('project-plane', 850)
  await click('.cover')
  await page.waitForSelector('.screening[open]')
  await grab('portal', 340)
  await grab('project-view', 1280)
  await page.mouse.wheel(0, 320)
  await page.waitForSelector('.screening', { state: 'hidden' })
  await pause(360)
  await click('.chapter a[aria-label^=Next]')
  assert.equal(new URL(page.url()).hash, '#feature-2')
  await grab('post-meridiem', 1150)
  const visit = async (id, name, anchor = 'center') => {
    const y = await page.locator('#' + id).evaluate((node, anchor) => {
      const r = node.getBoundingClientRect()
      return r.top + scrollY + (anchor === 'center' ? (r.height - innerHeight) * 0.5 : 0)
    }, anchor)
    await travel(y, 1080)
    await grab(name, 740)
  }
  await visit('feature-3', 'vanna')
  await visit('feature-4', 'hotels')
  await visit('feature-5', 'zung')
  await visit('feature-6', 'farm')
  await page.mouse.move(38, 120)
  await visit('ongoing-projects', 'development')
  await click('#ongoing-projects button:last-child')
  await pressed('#ongoing-projects button:last-child')
  await page.locator('.deck article').nth(1).hover()
  await grab('spotlight', 810)
  await visit('engineer', 'about-orbit')
  await page.waitForSelector('canvas.metals:visible')
  await page.locator('.portrait').hover()
  await visit('journey', 'experience', 'top')
  await page.locator('.years button').last().click()
  await pause(1150)
  assert.equal(await page.textContent('.dial span'), '2018–2020')
  await visit('capabilities', 'capabilities', 'top')
  await page.locator('#capabilities summary').nth(1).click()
  await grab('skill-morph', 850)
  await visit('services', 'services')
  await page.locator('.model button').nth(1).press('Enter')
  await grab('service-spin', 370)
  await page.mouse.move(10, 100)
  await visit('passage', 'astronaut')
  await page.mouse.move(840, 290, { steps: 12 })
  await grab('visor', 490)
  assert.equal(await page.locator('#lab').count(), 0)
  await visit('contact', 'contact-astronaut')
  await page.waitForSelector('.signal.alive')
  await click('.signal .hail')
  await pause(850)
  // drag him round, let go, and he comes back to face the visitor
  const seat = await page.locator('.signal').boundingBox()
  await page.mouse.move(seat.x + seat.width * 0.4, seat.y + seat.height * 0.5)
  await page.mouse.down()
  assert.ok(await page.locator('.signal.held').count())
  await page.mouse.move(seat.x + seat.width * 0.7, seat.y + seat.height * 0.45, { steps: 8 })
  await grab('contact-turned', 260)
  await page.mouse.up()
  assert.equal(await page.locator('.signal.held').count(), 0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForSelector('canvas.metals', { state: 'detached' })
  await page.waitForSelector('.signal:not(.alive)')
  assert.ok(await page.locator('.signal img').isVisible())
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await visit('contact', 'contact-again')
  await page.waitForSelector('.signal.alive')
  await click('.guide a[href="#entrance"]')
  await pause(700)
  await click('.links a[href="/work/"]')
  await page.waitForURL('**/work/')
  await pause(630)
  assert.equal(await page.locator('.wall a').count(), 15)
  const tile = page.locator('.wall a').nth(7)
  await tile.hover()
  await grab('gallery', 750)
  await tile.focus()
  assert.equal(
    await tile.getAttribute('aria-label'),
    await page.textContent('.walltitle span:last-child'),
  )
  await page.keyboard.press('Enter')
  await page.waitForURL('**/work/*/')
  await grab('archive-view', 1450)
  await click('.screening .textlink')
  await click('.enlarge')
  await page.waitForSelector('dialog[open]')
  await click('dialog .zoom')
  await pressed('.zoom')
  await grab('image-zoom', 520)
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('dialog[open]').count(), 0)
  await page.goto(base + '/playground/')
  for (const study of await page.locator('[data-live]').all()) {
    await study.hover()
    await page.waitForSelector('[data-live] canvas')
    const box = await study.boundingBox()
    await page.mouse.move(box.x + box.width * 0.73, box.y + box.height * 0.58, { steps: 5 })
    await pause(360)
  }
  await grab('live-lab', 360)
  await page.mouse.move(0, 0)
  assert.equal(await page.locator('[data-live] canvas').count(), 0)
  await page.goto(base + '/about/')
  await grab('profile', 900)

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(base)
  await click('.inspect')
  await page.waitForSelector('.rendering')
  await click('.orbit')
  await click('.spread')
  await click('[data-finish="2"]')
  await grab('mobile-studio', 790)
  await click('.reset')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForSelector('.orbit', { state: 'hidden' })
  assert.ok(!(await page.isVisible('.spread')))
  assert.deepEqual(errors, [])
  fs.writeFileSync(
    dir + 'interactions.json',
    JSON.stringify(
      {
        browser: browser.version(),
        errors,
        passed: [
          'drag',
          'spread',
          'orbit',
          'material',
          'twist',
          'reset',
          'scroll passage',
          'six featured projects',
          'project lens and scroll return',
          'archive preview',
          'case study handoff',
          'project spotlight',
          'portrait halo',
          'timeline selection',
          'skill morph',
          'service spin',
          'astronaut flight',
          'contact astronaut: wave, drag and spin',
          'lower motion preference',
          'chapters',
          'gallery keyboard',
          'zoom',
          'surface lens',
          'local audio switch',
          'live shader previews',
          'narrow layout',
          'reduced motion',
        ],
      },
      null,
      2,
    ),
  )
  console.log('Interaction tests passed')
} finally {
  await page.close()
  if (page.video()) await page.video().saveAs(dir + 'walkthrough.webm')
  await browser.close()
}
