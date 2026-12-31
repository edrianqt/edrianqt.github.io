import assert from 'node:assert/strict'
import fs from 'node:fs'
import { chromium, webkit, firefox } from 'playwright'
import { labs, resume } from '../src/content.ts'
import { projects } from '../src/work.ts'
const base = process.env.BASE || 'http://127.0.0.1:4177'
const dir = 'docs/evidence/'
const report = []
const shots = async (p, name) => {
  await p.evaluate(() => document.fonts.ready)
  await p.screenshot({ path: dir + name + '.jpg', quality: 90 })
}
const open = async (p, path) => {
  const r = await p.goto(base + path)
  assert.equal(r.status(), 200, path)
  await p.waitForSelector('html.ready', { state: 'attached' })
}
const graphics = async (p) => p.waitForSelector('.rendering', { state: 'attached', timeout: 7000 })
const delay = (ms) => new Promise((r) => setTimeout(r, ms))
function check(p, errors) {
  p.setDefaultTimeout(6000)
  p.on('pageerror', (e) => errors.push([p.url(), e.message]))
  p.on('request', (r) => {
    // WebKit also reports the videos that the page holds in memory as requests.
    if (
      r.method() !== 'GET' ||
      !r
        .url()
        .replace(/^blob:/, '')
        .startsWith(base)
    )
      errors.push(r.method() + ' ' + r.url())
  })
}
async function journeys(browser, engine) {
  const errors = []
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 } })
  check(p, errors)
  await open(p, '/')
  await p.keyboard.press('Tab')
  assert.equal(await p.evaluate(() => document.activeElement.className), 'skip')
  await p.keyboard.press('Enter')
  assert.equal(await p.evaluate(() => document.activeElement.id), 'main')
  await p.locator('.inspect').focus()
  await p.keyboard.press('Enter')
  await p.keyboard.press('Escape')
  assert.ok(await p.locator('.inspect').evaluate((n) => n === document.activeElement))
  await p.locator('#light').press('ArrowRight')
  assert.equal(await p.inputValue('#light'), '1')
  await p.locator('.reset').click()
  assert.equal(await p.inputValue('#light'), '0')
  assert.equal(await p.locator('#systems,.tracebox,a[href$="#systems"]').count(), 0)
  assert.deepEqual(await p.locator('.feature h3').allTextContents(), [
    'Amihan House',
    'Avalon Events Center',
    'Post Meridiem Spirits',
    'Vanna Vans',
    'SiargaoHotels.ph',
    'Zung Zung Sangco',
    'Hillsbrook Farm',
    'AURA',
  ])
  await p.locator('.years button').last().click()
  await p.waitForFunction(() => document.activeElement?.getAttribute('data-year') === '2018–2020')
  await p.fill('#skill', 'django')
  assert.equal(await p.locator('details:visible a').getAttribute('href'), '/work/siargaohotels/')
  assert.equal(await p.locator('details:visible').count(), 1)
  await p.fill('#skill', 'absent')
  assert.equal(await p.locator('details:visible').count(), 0)
  await p.fill('#skill', '')
  await open(p, '/work/')
  await p.locator('[data-filter="Applications"]').click()
  assert.equal(await p.locator('.workrow:visible').count(), 2)
  await p.fill('#search', 'Flask')
  // Reloading before the new address is committed would reload the old one.
  await p.waitForURL(/q=Flask/)
  await p.reload()
  assert.equal(await p.locator('.workrow:visible').count(), 1)
  await p.locator('.workrow:visible .entry').click()
  await p.waitForURL('**/work/siargaohotels/')
  await p.goBack()
  assert.equal(await p.inputValue('#search'), 'Flask')
  await p.goForward()
  await p.waitForURL('**/work/siargaohotels/')
  await p.goBack()
  // The same-document history change occurs before the reverse flight ends.
  await p.waitForSelector('.screening', { state: 'hidden' })
  assert.equal(await p.inputValue('#search'), 'Flask')
  assert.equal(await p.locator('.workrow:visible').count(), 1)
  await p.fill('#search', '<img src=x>')
  assert.equal(await p.inputValue('#search'), '<img src=x>')
  assert.ok(await p.isVisible('#empty'))
  if (engine === 'chromium') {
    await delay(500)
    await shots(p, 'work-empty')
  }
  await p.click('#empty button')
  assert.equal(await p.locator('.workrow:visible').count(), projects.length)
  await p.locator('.entry').nth(3).focus()
  assert.equal(await p.textContent('#preview p'), 'Vanna Vans')
  await p.locator('.entry').first().focus()
  assert.equal(await p.textContent('#preview p'), 'Amihan House')
  await open(p, '/contact/?project=zung-zung-sangco')
  assert.match(await p.inputValue('textarea[name=message]'), /Zung/)
  assert.equal(await p.inputValue('select[name=topic]'), 'Interactive 3D site')
  await p.click('form>button')
  assert.equal(await p.locator('[aria-invalid=true]').count(), 2)
  if (engine === 'chromium') await shots(p, 'contact-errors')
  await p.fill('[name=name]', 'Test & Co')
  await p.fill('[name=email]', 'bad')
  await p.click('form>button')
  assert.equal(await p.locator('[aria-invalid=true]').count(), 1)
  await p.fill('[name=email]', 'qa@example.org')
  await p.fill('[name=message]', 'A+B & ? # ü')
  await p.click('form>button')
  assert.ok(await p.isVisible('#draft'))
  const link = new URL(await p.getAttribute('#draft a', 'href'))
  assert.equal(link.protocol, 'mailto:')
  assert.match(link.searchParams.get('body'), /A\+B & \? # ü/)
  await p.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async () => {
          throw Error('denied')
        },
      },
    }),
  )
  await p.click('#copydraft')
  await p.waitForSelector('#draft textarea')
  await p.click('.copy')
  assert.match(await p.textContent('.email span'), /manually/)
  await p.fill('[name=name]', 'X')
  assert.ok(!(await p.isVisible('#draft')))
  await p.setViewportSize({ width: 390, height: 844 })
  await open(p, '/')
  await p.click('.hamburger')
  if (engine === 'chromium') await shots(p, 'phone-menu')
  assert.ok(await p.isVisible('#nav'))
  await p.keyboard.press('Escape')
  assert.ok(!(await p.isVisible('#nav')))
  assert.ok(await p.locator('.hamburger').evaluate((n) => n === document.activeElement))
  for (const lab of labs) {
    await open(p, '/playground/' + lab.slug + '/?light=900&angle=NaN&roughness=Infinity')
    assert.equal(await p.inputValue('#light'), '100')
    for (const input of await p.locator('.exhibit input').all()) {
      const before = await input.inputValue()
      await input.press('ArrowLeft')
      assert.notEqual(await input.inputValue(), before)
    }
    await p.click('[data-preset="-1"]')
    assert.equal(await p.inputValue('#light'), '-75')
    await p.reload()
    assert.equal(await p.inputValue('#light'), '-75')
    await p.click('[data-preset="1"]')
    await p.click('.reset')
    assert.equal(await p.inputValue('#light'), '0')
    assert.equal(new URL(p.url()).search, '')
    if (engine === 'chromium') {
      await graphics(p)
      await p.click('.pause')
      assert.ok(await p.isDisabled('#light'))
      await p.click('.pause')
      await p.locator('.controlbox').scrollIntoViewIfNeeded()
      await shots(p, 'phone-' + lab.slug)
    }
  }
  const r = await p.request.get(base + resume)
  assert.equal((await r.body()).subarray(0, 5).toString(), '%PDF-')
  assert.equal((await p.request.get(base + '/v4/work/bhhs/')).url(), base + '/work/bhhs/')
  assert.equal((await p.request.get(base + '/documents/Edrian_Sangco_Resume.pdf')).url(), base + resume)
  for (const slug of projects.map((p) => p.slug)) {
    const path = '/work/' + slug + '/'
    await open(p, path)
    assert.equal((await p.reload()).status(), 200)
    const item = projects.find((project) => project.slug === slug)
    if (item.detail) assert.equal(await p.textContent('.showcase h2'), item.detail[0])
    assert.equal(await p.locator('.tracebox,#systems').count(), 0)
  }
  assert.deepEqual(errors, [])
  await p.close()
  report.push([
    engine,
    browser.version(),
    'keyboard, filter history, selected work, timeline, capability search, contact, lab, legacy URLs, all case refreshes',
  ])
}
async function advanced(b) {
  const errors = []
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
  check(p, errors)
  await open(p, '/')
  await graphics(p)
  for (const [width, height] of [
    [320, 720],
    [390, 844],
    [430, 932],
    [768, 1024],
    [1024, 768],
    [1366, 768],
    [1440, 900],
    [1920, 1080],
    [2560, 1080],
  ]) {
    await p.setViewportSize({ width, height })
    await delay(230)
    await shots(p, 'arrival-' + width)
    assert.ok(
      await p.evaluate(
        () =>
          document.body.scrollWidth <= innerWidth &&
          document.querySelector('.intro .actions').getBoundingClientRect().bottom <= innerHeight,
      ),
    )
  }
  await p.setViewportSize({ width: 1440, height: 900 })
  await delay(230)
  const rect = await p.locator('.object').boundingBox()
  await p.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2)
  await p.mouse.down()
  await p.mouse.move(rect.x + rect.width * 0.89, rect.y + rect.height * 0.45, { steps: 6 })
  assert.ok(Number(await p.inputValue('#light')) > 70)
  await shots(p, 'drag')
  await p.keyboard.press('Escape')
  await p.mouse.up()
  assert.equal(await p.inputValue('#light'), '0')
  await p.click('.inspect')
  await delay(660)
  await shots(p, 'inspect')
  await p.keyboard.press('Escape')
  await p.click('[aria-controls=prefs]')
  await p.selectOption('#quality', 'low')
  await graphics(p)
  assert.match(await p.textContent('#mode'), /Low/)
  await p.selectOption('#quality', 'static')
  assert.equal(await p.locator('.rendering').count(), 0)
  await p.reload()
  assert.equal(await p.inputValue('#quality'), 'static')
  await p.locator('#light').press('End')
  assert.match(await p.getAttribute('.poster', 'src'), /right/)
  await p.click('[aria-controls=prefs]')
  await p.selectOption('#quality', 'auto')
  await graphics(p)
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.waitForSelector('.rendering', { state: 'detached' })
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  await graphics(p)
  await p.evaluate(() => {
    window.lose = document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context')
    window.lose.loseContext()
  })
  await p.waitForSelector('.rendering', { state: 'detached' })
  await p.evaluate(() => window.lose.restoreContext())
  await graphics(p)
  await p.evaluate(() => window.lose.loseContext())
  await p.waitForSelector('.rendering', { state: 'detached' })
  assert.ok(await p.isVisible('.poster'))
  await p.close()
  for (const scenario of ['blocked', 'shader', 'no-js', 'images', 'storage']) {
    const page = await b.newPage({ javaScriptEnabled: scenario !== 'no-js' })
    check(page, errors)
    if (scenario === 'blocked')
      await page.addInitScript(() => {
        HTMLCanvasElement.prototype.getContext = () => null
      })
    if (scenario === 'shader')
      await page.addInitScript(() => {
        WebGL2RenderingContext.prototype.getShaderParameter = () => false
      })
    if (scenario === 'images') await page.route('**/images/amihan-house*', (r) => r.abort())
    if (scenario === 'storage')
      await page.addInitScript(() => {
        Object.defineProperty(window, 'localStorage', {
          get() {
            throw Error('blocked')
          },
        })
      })
    await page.goto(base + '/')
    if (scenario === 'no-js') {
      assert.equal(await page.locator('nav a:visible').count(), 3)
      assert.equal(await page.locator('nav a[href^=\"/playground/\"]').count(), 0)
      assert.ok(!(await page.isVisible('.inspect')))
      await shots(page, 'no-js')
      await page.goto(base + '/work/')
      assert.equal(await page.locator('.workrow:visible').count(), projects.length)
      await page.goto(base + '/contact/')
      assert.ok(await page.isVisible('.email a'))
    } else if (scenario === 'images') {
      await page
        .locator('#feature-1')
        .evaluate((n) => n.scrollIntoView({ block: 'center', behavior: 'instant' }))
      // Under load the picture can break before the page's script runs.
      await page.waitForSelector('.shot span:not([hidden])', { timeout: 20000 })
    } else if (scenario === 'storage') {
      await graphics(page)
    } else {
      await page.waitForFunction(() =>
        document.querySelector('.feedback').textContent.includes('unavailable'),
      )
      assert.equal(await page.locator('.rendering').count(), 0)
      await page.click('.inspect')
      assert.ok(await page.isVisible('#craft'))
    }
    await page.close()
  }
  const touch = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  })
  await open(touch, '/')
  assert.equal(await touch.locator('.rendering').count(), 0)
  await touch.tap('.inspect')
  await graphics(touch)
  await delay(620)
  await shots(touch, 'mobile-inspection')
  await touch.tap('#craft button')
  const cdp = await touch.context().newCDPSession(touch)
  const box = await touch.locator('.object').boundingBox()
  const dispatch = (type, x, y) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
  await dispatch('touchStart', 200, box.y + 200)
  for (let i = 1; i <= 7; i++) await dispatch('touchMove', 200, box.y + 200 - i * 24)
  await dispatch('touchEnd')
  await delay(200)
  assert.ok(await touch.evaluate(() => scrollY > 40))
  await touch.close()
  assert.deepEqual(errors, [])
  report.push([
    'Chromium',
    'responsive, drag, inspect, pause, quality, context loss, unavailable graphics, JS and media failure, blocked storage, native touch scroll',
  ])
}
for (const [engine, type] of Object.entries({ chromium, firefox, webkit })) {
  if (process.env.ENGINE && process.env.ENGINE !== engine) continue
  let b
  try {
    b = await type.launch(
      engine === 'chromium'
        ? { executablePath: process.env.CHROME_PATH, args: ['--enable-unsafe-swiftshader'] }
        : {},
    )
    if (!process.env.ONLY_ADVANCED) await journeys(b, engine)
    if (engine === 'chromium') await advanced(b)
    console.log('PASS', engine)
  } catch (e) {
    console.error(engine, e.stack)
    process.exitCode = 1
  } finally {
    await b?.close()
  }
}
console.log(report)
if (!process.env.ENGINE) fs.writeFileSync(dir + 'journeys.json', JSON.stringify(report, null, 2))
