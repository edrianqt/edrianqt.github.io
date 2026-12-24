import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
// The statement, the passage and the astronaut, plus what happens without them.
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
  page.setDefaultTimeout(20000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await before?.(page)
  await page.goto(base + (options.path ?? '/'))
  return { page, errors }
}
const height = (page, id) => page.locator(id).evaluate((n) => n.getBoundingClientRect().height)
const jump = (page, id, share) =>
  page.locator(id).evaluate((n, share) => {
    const r = n.getBoundingClientRect()
    scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * share, behavior: 'instant' })
  }, share)
const bottom = (page) =>
  page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
try {
  {
    const { page, errors } = await open()
    await page.waitForSelector('.rendering')
    // One wheel step is spread over several frames and lands exactly.
    await page.mouse.move(640, 300)
    const trail = page.evaluate(
      () =>
        new Promise((resolve) => {
          const seen = []
          addEventListener('scroll', () => seen.push(scrollY))
          setTimeout(() => resolve(seen), 1900)
        }),
    )
    await page.mouse.wheel(0, 640)
    const seen = await trail
    assert.ok(seen.length > 3, 'wheel steps ' + seen.length)
    assert.ok(seen.every((v, i) => !i || v >= seen[i - 1] - 0.6))
    assert.ok(Math.abs(seen.at(-1) - 640) < 2, 'landed at ' + seen.at(-1))
    // The keyboard takes over at once and Home still means the top.
    await page.mouse.wheel(0, 900)
    await page.keyboard.press('Home')
    await page.waitForFunction(() => scrollY === 0)
    await page.waitForTimeout(400)
    assert.equal(await page.evaluate(() => scrollY), 0)
    passed.push('weighted wheel, exact landing, keyboard takeover')

    assert.ok((await height(page, '#statement')) > 1200)
    assert.equal(await page.locator('#statement').getAttribute('aria-hidden'), 'true')
    await jump(page, '#statement', 0.45)
    await page.waitForTimeout(900)
    await page.screenshot({ path: dir + 'statement.jpg', quality: 88 })
    passed.push('statement')

    assert.ok((await height(page, '#passage')) > 3800)
    for (const [name, share] of [
      ['window', 0.02],
      ['words', 0.15],
      ['void', 0.3],
      ['shaft', 0.55],
      ['burst', 0.72],
      ['hall', 0.84],
    ]) {
      await jump(page, '#passage', share)
      await page.waitForTimeout(name === 'window' ? 3200 : 1100)
      await page.screenshot({ path: dir + 'voyage-' + name + '.jpg', quality: 88 })
    }
    passed.push('passage')

    await bottom(page)
    await page.waitForSelector('.signal.alive')
    const hail = page.getByRole('button', { name: 'Wave to the astronaut' }),
      spin = page.getByRole('button', { name: 'Spin the astronaut' })
    await hail.focus()
    await page.keyboard.press('Enter')
    await spin.press('Enter')
    for (const button of [hail, spin]) {
      const box = await button.boundingBox()
      assert.ok(box.width >= 44 && box.height >= 44)
    }
    // The figure never covers the invitation.
    const [text, seat] = await Promise.all([
      page.locator('.closing > div').first().boundingBox(),
      page.locator('.signal').boundingBox(),
    ])
    assert.ok(text.x + text.width <= seat.x + 1)
    await page.waitForTimeout(900)
    await page.screenshot({ path: dir + 'voyage-contact.jpg', quality: 88 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 1280)
    await page.locator('footer a[href="#top"]').click()
    await page.waitForFunction(() => scrollY === 0)
    await bottom(page)
    await page.waitForSelector('.signal.alive')
    assert.deepEqual(errors, [])
    passed.push('contact figure and controls')

    // Static graphics put the still back and close both long sections.
    await page.selectOption('#quality', 'static', { force: true })
    await page.waitForSelector('.signal:not(.alive)')
    assert.equal(await height(page, '#passage'), 0)
    assert.equal(await height(page, '#statement'), 0)
    assert.ok(await page.locator('.signal img').evaluate((n) => n.complete && n.naturalWidth > 0))
    passed.push('static setting')
    await page.close()
  }
  for (const [name, before] of [
    ['model blocked', (page) => page.route('**/astronaut-*.bin', (r) => r.abort())],
    [
      'no decompression',
      (page) => page.addInitScript(() => Reflect.deleteProperty(window, 'DecompressionStream')),
    ],
  ]) {
    const { page, errors } = await open({}, before)
    await page.waitForSelector('.rendering')
    await jump(page, '#services', 0.5)
    await page.waitForSelector('html.no-voyage')
    assert.equal(await height(page, '#passage'), 0)
    await bottom(page)
    await page.waitForTimeout(500)
    assert.equal(await page.locator('.signal.alive').count(), 0)
    assert.ok(await page.locator('.signal img').evaluate((n) => n.naturalWidth > 0))
    assert.ok(await page.isVisible('.closing .solid'))
    assert.deepEqual(errors, [])
    await page.close()
    passed.push(name + ' leaves the still and closes the passage')
  }
  {
    // A driver that rejects the passage's shaders loses the passage only.
    const { page, errors } = await open({}, (page) =>
      page.addInitScript(() => {
        const proto = WebGL2RenderingContext.prototype,
          source = proto.shaderSource
        proto.shaderSource = function (shader, text) {
          return source.call(this, shader, text.includes('uniform vec4 pane') ? 'broken' : text)
        }
      }),
    )
    await page.waitForSelector('.rendering')
    await jump(page, '#passage', 0.3)
    await page.waitForSelector('html.no-voyage')
    await page.waitForTimeout(600)
    assert.equal(await page.locator('.rendering').count(), 1)
    assert.equal(await page.locator('.signal.alive').count(), 0)
    assert.deepEqual(errors, [])
    await page.close()
    passed.push('rejected shaders close the passage and nothing else')
  }
  {
    const { page, errors } = await open({ reducedMotion: 'reduce' })
    await page.waitForTimeout(500)
    assert.equal(await height(page, '#passage'), 0)
    assert.equal(await height(page, '#statement'), 0)
    await page.mouse.move(600, 300)
    await page.mouse.wheel(0, 500)
    await page.waitForFunction(() => scrollY > 450)
    await bottom(page)
    assert.equal(await page.locator('.signal button:visible').count(), 0)
    assert.deepEqual(errors, [])
    await page.close()
    passed.push('reduced motion')
  }
  {
    const { page, errors } = await open({ path: '/about/' })
    await page.locator('.closing').evaluate((n) => n.scrollIntoView({ block: 'center' }))
    await page.waitForSelector('.signal.alive')
    await page.locator('.signal .spin').click()
    await page.waitForTimeout(700)
    await page.screenshot({ path: dir + 'about-figure.jpg', quality: 88 })
    assert.deepEqual(errors, [])
    await page.close()
    passed.push('figure on other pages')
  }
  {
    const { page, errors } = await open({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    })
    await page.evaluate(() => scrollTo({ top: 80, behavior: 'instant' }))
    await page.waitForSelector('.rendering')
    await jump(page, '#passage', 0.5)
    await page.waitForTimeout(3000)
    await page.screenshot({ path: dir + 'voyage-phone.jpg', quality: 88 })
    await page.locator('.signal').evaluate((n) => n.scrollIntoView({ block: 'center' }))
    await page.waitForSelector('.signal.alive')
    await page.locator('.signal .hail').tap()
    for (const control of ['a.return', 'footer a[href="#top"]']) {
      await bottom(page)
      await page.locator(control).tap()
      await page.waitForFunction(() => scrollY === 0)
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390)
    assert.deepEqual(errors, [])
    await page.close()
    passed.push('phone')
  }
  {
    const { page, errors } = await open(
      { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
      (page) =>
        page.addInitScript(() => {
          Object.defineProperty(Navigator.prototype, 'vendor', { get: () => 'Apple Computer, Inc.' })
        }),
    )
    // Chromium builds without H.264 cannot play the copy that Apple devices get.
    const playable = await page.evaluate(
      () => document.createElement('video').canPlayType('video/mp4; codecs="avc1.64001f"') !== '',
    )
    if (playable) {
      const card = page.locator('#feature-1 .cover')
      await card.evaluate((n) =>
        n.closest('article').scrollIntoView({ block: 'center', behavior: 'instant' }),
      )
      await page.waitForTimeout(900)
      await card.tap({ force: true })
      await page.waitForFunction(() => {
        const movie = document.querySelector('.screening .reel-film.running')
        return movie && movie.currentTime > 0.3 && movie.src.startsWith('blob:')
      })
      passed.push('project clips on Apple devices')
    }
    assert.deepEqual(errors, [])
    await page.close()
  }
  // Real shaders, but nothing is drawn and the clock follows a script, so each
  // kind of device can be played back in a moment.
  const scripted = async (options) => {
    const { page, errors } = await open(options, (page) =>
      page.addInitScript(() => {
        const gl = WebGL2RenderingContext.prototype,
          extension = gl.getExtension
        gl.getExtension = function (name) {
          return name === 'WEBGL_debug_renderer_info' ? null : extension.call(this, name)
        }
        for (const call of ['clear', 'drawArrays', 'drawElements', 'drawArraysInstanced'])
          gl[call] = () => {}
        let clock = 1000,
          id = 0,
          passes = 0
        gl.blitFramebuffer = () => passes++
        const queue = new Map()
        window.requestAnimationFrame = (run) => (queue.set(++id, run), id)
        window.cancelAnimationFrame = (key) => queue.delete(key)
        const advance = (ms) => {
          clock += ms
          const due = [...queue.values()]
          queue.clear()
          for (const run of due) run(clock)
        }
        window.play = async (gaps, frames) => {
          for (let i = 0; i < frames; i++) {
            const point = { clientX: 300 + ((i * 7) % 400), clientY: 300 }
            document.dispatchEvent(new PointerEvent('pointermove', point))
            advance(gaps[i % gaps.length])
            if (i % 6 === 5) await new Promise((next) => setTimeout(next))
          }
          passes = 0
          advance(16.7)
          advance(16.7)
          const canvas = document.querySelector(
            document.querySelector('[data-scene]') ? '[data-scene] canvas' : '.metals',
          )
          const sharp = canvas && !canvas.hidden && canvas.width / document.documentElement.clientWidth
          return !sharp ? 'waiting' : sharp < 1.2 ? 'low' : passes ? 'full' : 'plain'
        }
      }),
    )
    const play = (gaps, frames) => page.evaluate(([g, n]) => window.play(g, n), [gaps, frames])
    const until = async (state, gaps) => {
      for (let i = 0; i < 60; i++) {
        if ((await play(gaps, 12)) === state) return
        await page.waitForTimeout(60)
      }
      assert.fail('never reached ' + state)
    }
    return { page, errors, play, until }
  }
  const quick = Array(70).fill(16.7)
  const harmless = Object.entries({
    'sixty frames': [16.7],
    'thirty frames': [33.4],
    'a covered window': [1016],
    hitches: [220, 90, 310, 140, 60, ...quick],
  })
  {
    const { page, errors, play, until } = await scripted({ deviceScaleFactor: 1.5 })
    await until('full', quick)
    for (const [name, gaps] of harmless) assert.equal(await play(gaps, 450), 'full', name)
    // A slow card loses the last pass first and detail second. A crawl skips a step.
    await until('plain', [55])
    await until('low', [55])
    await page.evaluate(() => document.dispatchEvent(new Event('graphics')))
    await until('full', quick)
    await play([300], 14)
    assert.notEqual(await play(quick, 12), 'plain')
    await until('low', quick)
    assert.deepEqual(errors, [])
    await page.close()
    passed.push('detail holds through hitches and steps down when slow')
  }
  {
    // Other pages have no last pass, so full detail there reads as plain.
    const { page, errors, play, until } = await scripted({ path: '/about/', deviceScaleFactor: 1.5 })
    await page.locator('.closing').evaluate((n) => n.scrollIntoView({ block: 'center' }))
    await until('plain', quick)
    for (const [name, gaps] of harmless) assert.equal(await play(gaps, 450), 'plain', name)
    await until('low', [55])
    await page.evaluate(() => document.dispatchEvent(new Event('graphics')))
    await until('plain', quick)
    assert.deepEqual(errors, [])
    await page.close()
    passed.push('the same rule on other pages')
  }
  fs.writeFileSync(dir + 'voyage.json', JSON.stringify({ browser: browser.version(), passed }, null, 2))
  console.log('Voyage tests passed:', passed.length, passed)
} finally {
  await browser.close()
}
