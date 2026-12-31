import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { projects } from '../src/work.ts'
// A phone scrolls the page at 60 or 120 frames a second while scripts may run at
// half of that. Between two script frames nothing may leave its place, so every
// check here scrolls and measures in one go, before any script can answer.
const base = process.env.BASE || 'http://127.0.0.1:4177'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
const passed = []
const count = projects.filter((p) => p.feature).length
const open = async (width, height, { path = '/', scene = false } = {}) => {
  const phone = width < 800
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone })
  page.setDefaultTimeout(30000)
  if (!scene)
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
        return /webgl/.test(kind) ? null : get.call(this, kind, ...rest)
      }
    })
  await page.goto(base + path)
  await page.waitForSelector('.ready', { state: 'attached' })
  await page.evaluate(() => document.fonts.ready.then(() => new Promise(requestAnimationFrame)))
  return page
}
const project = (page, at) =>
  page.evaluate((at) => {
    const first = document.querySelector('#feature-1')
    scrollTo({
      top: scrollY + first.getBoundingClientRect().top + at * first.offsetHeight,
      behavior: 'instant',
    })
  }, at)
// What a visitor sees of the gallery, and how far 24 px of scrolling carries it.
const carried = (page) =>
  page.evaluate(() => {
    const seen = [...document.querySelectorAll('.feature .cover')].filter(
      (n) => getComputedStyle(n).visibility !== 'hidden' && Number(getComputedStyle(n).opacity) > 0.05,
    )
    const tops = () => seen.map((n) => n.getBoundingClientRect().top)
    const before = tops()
    scrollBy({ top: 24, behavior: 'instant' })
    return tops().map((v, i) => Math.round((before[i] - v) * 10) / 10)
  })
// Larger letters and nothing else, as the text size setting of a phone does it.
const enlarge = (page, times) =>
  page.evaluate(async (times) => {
    const sizes = [...document.querySelectorAll('body *')].map((n) => [
      n,
      parseFloat(getComputedStyle(n).fontSize),
    ])
    for (const [n, px] of sizes)
      n.style.fontSize = n.matches('.dial span')
        ? '1em'
        : n.matches('.plate :is(span, h3), .dial')
          ? `calc(${px * times}px * var(--fit, 1))`
          : px * times + 'px'
    dispatchEvent(new Event('resize'))
    await new Promise((r) => setTimeout(r, 400))
  }, times)
try {
  for (const [w, h] of [
    [440, 840],
    [1440, 900],
  ]) {
    const page = await open(w, h)
    for (const at of [0.02, 0.3, 1, 2.6, count - 1.1]) {
      await project(page, at)
      await page.waitForTimeout(700)
      const moved = await carried(page)
      assert.ok(moved.length > 1, 'panels on screen')
      assert.ok(
        moved.every((v) => Math.abs(v) < 0.6),
        `project ${at + 1} at ${w}: the scroll drags it ${moved}`,
      )
    }
    for (const at of [-0.4, count - 0.7]) {
      await project(page, at)
      await page.waitForTimeout(700)
      const moved = await carried(page)
      assert.ok(moved.length && moved.every((v) => Math.abs(v - 24) < 0.6), `outside at ${w}: ${moved}`)
    }
    await page.close()
  }
  passed.push('the gallery stands still while the page scrolls, and leaves with it')
  {
    // Down the whole page: a script may add a little parallax to the words, never a jump.
    const page = await open(440, 840)
    const length = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
    for (let y = 0; y < length - 40; y += 380) {
      await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y)
      await page.waitForTimeout(650)
      const pushed = await page.evaluate(async () => {
        const words = [
          ...document.querySelectorAll('main :is(h1, h2, h3, p, a, li, small), footer :is(h2, p, a)'),
        ].filter((n) => {
          const r = n.getBoundingClientRect()
          return (
            r.height && r.bottom > 0 && r.top < innerHeight && !n.closest('.cover, .plate, [data-off]')
          )
        })
        const tops = () => words.map((n) => n.getBoundingClientRect().top)
        scrollBy({ top: 24, behavior: 'instant' })
        const before = tops()
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
        return tops()
          .map((v, i) => [Math.abs(v - before[i]), words[i].textContent.trim().slice(0, 30)])
          .filter(([v]) => v > 6)
      })
      assert.deepEqual(pushed, [], 'a script pushes words around at ' + y)
    }
    passed.push('no words are pushed against the scroll anywhere on the page')

    // Each project comes to the middle of the window, with nothing in front of it.
    for (const i of Array(count).keys()) {
      await project(page, i)
      await page.waitForTimeout(700)
      const [off, own] = await page.evaluate((i) => {
        const cover = document.querySelectorAll('.feature .cover')[i],
          r = cover.getBoundingClientRect()
        const spots = [0.12, 0.5, 0.88].map((t) =>
          document.elementFromPoint(r.left + r.width / 2, r.top + r.height * t),
        )
        return [
          (r.top + r.height / 2) / innerHeight - 0.5,
          spots.every((n) => n && n.closest('.cover') === cover),
        ]
      }, i)
      assert.ok(Math.abs(off) < 0.06, `project ${i + 1} sits ${off} of a window from the middle`)
      assert.ok(own, `something covers project ${i + 1}`)
    }
    await project(page, 1.45)
    await page.waitForTimeout(700)
    const order = await page.evaluate(() =>
      [...document.querySelectorAll('.feature')].map((n) => Number(n.style.zIndex)),
    )
    assert.equal(order.indexOf(Math.max(...order)), 1, 'order ' + order)
    assert.equal(new Set(order).size, order.length, 'no two share a place: ' + order)
    passed.push('every project comes to the middle, and nothing jumps in front of it')

    // A project is one link with its picture, kind and title. The sentence about it
    // and the way to the live site are inside, one click away.
    const plain = await page.evaluate(() =>
      [...document.querySelectorAll('.feature')].map((n) => [
        n.querySelectorAll('a').length,
        n.querySelectorAll('h3').length,
        n.querySelectorAll('p, button').length,
      ]),
    )
    assert.deepEqual(plain, Array(count).fill([1, 1, 0]))
    await project(page, 1)
    await page.waitForTimeout(700)
    await page.locator('#feature-2 .cover').click()
    await page.waitForSelector('.screening[open] .synopsis p')
    const inside = page.locator('.screening .synopsis')
    assert.equal(
      await inside.locator('h2').textContent(),
      await page.locator('#feature-2 h3').textContent(),
    )
    assert.ok((await inside.locator('p').textContent()).length > 40)
    const links = await inside.locator('a').evaluateAll((all) => all.map((a) => new URL(a.href)))
    assert.ok(
      links[0].pathname.startsWith('/work/') && links[1].host !== new URL(base).host,
      String(links),
    )
    passed.push('a project opens to its sentence, its case study and the live site')
    await page.close()
  }
  for (const [w, h, times] of [
    [320, 640, 1],
    [440, 840, 1],
    [440, 840, 1.25],
    [375, 667, 1.25],
    [440, 840, 2],
    [375, 667, 2],
  ]) {
    const page = await open(w, h)
    await project(page, 0)
    await enlarge(page, times)
    const odd = await page.evaluate((times) => {
      const box = (s) => document.querySelector(s).getBoundingClientRect(),
        wrong = []
      const reel = document.querySelector('#work').matches('.reel')
      for (const plate of reel ? document.querySelectorAll('.plate') : []) {
        const title = plate.querySelector('h3'),
          label = plate.querySelector('span'),
          name = title.textContent
        if (title.scrollWidth > plate.offsetWidth * 0.94) wrong.push(name + ' is wider than its panel')
        if (parseFloat(getComputedStyle(label).fontSize) < 11.95)
          wrong.push(label.textContent + ' is under 12 px')
        if (label.scrollWidth > plate.offsetWidth)
          wrong.push(label.textContent + ' is wider than its panel')
        if (title.offsetHeight > parseFloat(getComputedStyle(title).fontSize) * 1.5)
          wrong.push(name + ' breaks')
        if (title.offsetTop + title.offsetHeight > plate.offsetHeight)
          wrong.push(name + ' hangs out of its strip')
        if (label.offsetTop < plate.offsetWidth / 1.6 - 9)
          wrong.push(label.textContent + ' covers the picture')
      }
      if (!reel && times < 1.5) wrong.push('the gallery gave up too early')
      if (
        document.querySelector('.dial span').scrollWidth >
        document.querySelector('.dial').clientWidth + 1
      )
        wrong.push('the years are cut off')
      if (box('.hamburger').right > innerWidth) wrong.push('the menu is off the screen')
      if (document.documentElement.scrollWidth > innerWidth) wrong.push('the page slides sideways')
      return wrong
    }, times)
    assert.deepEqual(odd, [], `text ${times} times the size at ${w}`)
    await page.close()
  }
  passed.push('larger text fits up to double size: titles, years and menu')
  // The same view opens from the gallery, from the plain list a phone on its side
  // shows, and from both lists on the work page.
  for (const [w, h, path, tile] of [
    [844, 390, '/', '#feature-3 .cover'],
    [1440, 900, '/work/', '.wall a'],
    [1440, 900, '/work/', '.entry'],
    [440, 840, '/work/', '.wall a'],
    [440, 840, '/work/', '.entry'],
  ]) {
    const page = await open(w, h, { path })
    const link = page.locator(tile).first()
    await link.evaluate((n) => n.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await page.waitForTimeout(500)
    await link.click()
    await page.waitForSelector('.screening[open] .synopsis p', { timeout: 6000 }).catch(() => {
      throw Error(`${tile} at ${w} does not open in place`)
    })
    await page.keyboard.press('Escape')
    await page.waitForSelector('.screening', { state: 'hidden' })
    await page.close()
  }
  passed.push('projects open in place from every list')
  {
    const page = await open(440, 840, { path: '/about/', scene: true })
    await page
      .locator('.instrument')
      .evaluate((n) => n.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await page.waitForSelector('canvas.metals:visible')
    await page.waitForTimeout(900)
    const [shape, place] = await page.evaluate(() => {
      const both = [document.querySelector('canvas.metals'), document.querySelector('.instrument')]
      const tops = () => both.map((n) => n.getBoundingClientRect().top)
      const before = tops()
      scrollBy({ top: 24, behavior: 'instant' })
      return tops().map((v, i) => before[i] - v)
    })
    assert.ok(Math.abs(shape - place) < 0.6, `shapes move ${shape}, their place ${place}`)
    // It never makes the page longer, not even at the very end.
    await page.evaluate(() => scrollTo({ top: 1e6, behavior: 'instant' }))
    await page.waitForTimeout(900)
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollHeight <= document.body.offsetHeight + 1),
    )
    passed.push('the metal shapes scroll with their sections')
    await page.close()
  }
  console.log(passed)
} finally {
  await browser.close()
}
