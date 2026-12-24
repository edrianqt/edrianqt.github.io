import { chromium } from 'playwright'
import fs from 'node:fs'
import { pages, resume, site } from '../src/content.ts'
import { createRequire } from 'node:module'
import sharp from 'sharp'
const require = createRequire(import.meta.url)
const dir = 'docs/evidence/'
const base = process.env.BASE || 'http://127.0.0.1:4177'
const errors = [],
  audit = [],
  links = new Set(),
  screens = []
const b = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({ reducedMotion: 'reduce' })
  p.on('pageerror', (e) => errors.push([p.url(), e.stack || e.message]))
  p.setDefaultTimeout(9000)
  for (const route of [...pages, '/not-here/']) {
    const missing = route === '/not-here/'
    const key = missing ? '404' : route.slice(1, -1).replaceAll('/', '-') || 'home'
    const res = await p.goto(base + route)
    if (res.status() !== (missing ? 404 : 200)) errors.push([route, res.status()])
    await p.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(
        [...document.images].map((i) => {
          i.loading = 'eager'
          return i.decode().catch(() => null)
        }),
      )
    })
    const details = await p.evaluate(() => ({
      count: document.querySelectorAll('h1').length,
      canonical: document.querySelector('link[rel=canonical]')?.href,
      invalid: [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src),
      links: [...document.links]
        .filter((a) => a.origin === location.origin)
        .map((a) => a.pathname + a.hash),
      schema: JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)[
        '@graph'
      ].length,
    }))
    if (
      details.count !== 1 ||
      (!missing && details.canonical !== site + route) ||
      details.invalid.length ||
      !details.schema
    )
      errors.push([route, details.invalid, details.canonical])
    details.links.forEach((l) => links.add(l))
    await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') }).catch(() => {})
    if (!(await p.evaluate(() => !!window.axe)))
      await p.evaluate(fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'))
    const violations = await p.evaluate(async () =>
      (
        await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        })
      ).violations.map((v) => [v.id, v.nodes.map((n) => n.target), v.nodes[0].failureSummary]),
    )
    audit.push([route, violations])
    for (const [width, height] of [
      [1440, 900],
      [1024, 768],
      [768, 1024],
      [390, 844],
      [320, 720],
      [844, 390],
      [2560, 1100],
    ]) {
      await p.setViewportSize({ width, height })
      const bad = await p.evaluate(() => {
        const w = document.documentElement.clientWidth
        const nodes = [
          ...document.querySelectorAll(
            'h1,h2,h3,.btn,.textlink,.brand,code,button,summary,dd,.intro>*,.email,select,.layer,p',
          ),
        ]
          .filter(
            (n) =>
              n.getBoundingClientRect().right > w + 1 ||
              (n.scrollWidth > n.clientWidth + 3 && n.clientWidth > 1 && !n.classList.contains('sr')),
          )
          .map((e) => [e.tagName, e.className, e.textContent.slice(0, 22)])
        return document.body.scrollWidth > w + 1 || nodes.length
          ? [document.body.scrollWidth, nodes]
          : null
      })
      if (bad) errors.push([route, width, ...bad])
      if (width === 390 || width === 1440) {
        const file = dir + key + '-' + width + '.jpg'
        await p.screenshot({ path: file, quality: 84, animations: 'disabled' })
        screens.push(file)
        if (['home', 'work', 'work-siargaohotels', 'about', 'contact', 'work-bhhs'].includes(key))
          await p.screenshot({ path: dir + key + '-long-' + width + '.jpg', quality: 79, fullPage: true })
      }
    }
  }
  for (const link of links) {
    const [path, hash] = link.split('#')
    if (path === resume) continue
    const filename = 'dist' + (path === '/not-here/' ? '/404.html' : path + 'index.html')
    if (
      !fs.existsSync(filename) ||
      (hash && !fs.readFileSync(filename, 'utf8').includes('id="' + hash + '"'))
    )
      errors.push(['internal link', link])
  }
  for (const width of [390, 1440]) {
    const files = screens.filter((f) => f.endsWith('-' + width + '.jpg'))
    const w = width === 390 ? 145 : 278,
      h = width === 390 ? 314 : 174,
      cols = width === 390 ? 8 : 5
    const images = await Promise.all(
      files.map(async (f, i) => ({
        input: await sharp(f).resize(w, h).toBuffer(),
        left: (i % cols) * w,
        top: Math.floor(i / cols) * h,
      })),
    )
    await sharp({
      create: {
        width: w * cols,
        height: h * Math.ceil(images.length / cols),
        channels: 3,
        background: '#111',
      },
    })
      .composite(images)
      .jpeg({ quality: 88 })
      .toFile(dir + 'overview-' + width + '.jpg')
  }
  fs.writeFileSync(
    dir + 'audit.json',
    JSON.stringify({ browser: b.version(), links: [...links], errors, audit }, null, 2),
  )
  const failures = audit.filter((a) => a[1].length)
  console.log(
    'Routes',
    audit.length,
    'links',
    links.size,
    'layout and route errors',
    errors.length,
    'axe failures',
    failures.length,
    JSON.stringify(errors.slice(0, 5)),
    JSON.stringify(failures.slice(0, 2)),
  )
  if (errors.length || failures.length) process.exitCode = 1
} finally {
  await b.close()
}
