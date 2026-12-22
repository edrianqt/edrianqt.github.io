import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { gzipSync } from 'node:zlib'
import sharp from 'sharp'
const dir = 'docs/evidence/'
const base = process.env.BASE || 'http://127.0.0.1:4177'
const b = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
const out = { engine: b.version(), recorded: new Date().toISOString() }
try {
  const p = await b.newPage({ viewport: { width: 1366, height: 768 } })
  const session = await p.context().newCDPSession(p)
  await session.send('Network.enable')
  await session.send('Network.setCacheDisabled', { cacheDisabled: true })
  await p.addInitScript(() => {
    window.profile = { lcp: 0, cls: 0, long: [], draws: 0 }
    const proto = WebGL2RenderingContext.prototype
    for (const method of ['drawArrays', 'drawArraysInstanced', 'drawElements', 'drawElementsInstanced']) {
      const original = proto[method]
      proto[method] = function (...args) {
        window.profile.draws++
        return original.apply(this, args)
      }
    }
    for (const type of ['largest-contentful-paint', 'layout-shift', 'longtask']) {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (type === 'layout-shift') {
            if (!e.hadRecentInput) window.profile.cls += e.value
          } else if (type === 'longtask') window.profile.long.push(Math.round(e.duration))
          else window.profile.lcp = Math.round(e.startTime)
        }
      }).observe({ type, buffered: true })
    }
  })
  await p.goto(base + '/')
  await p.waitForSelector('.rendering')
  await p.waitForTimeout(450)
  out.desktop = await p.evaluate(() => ({
    ...window.profile,
    gpu: (() => {
      const gl = document.querySelector('canvas').getContext('webgl2')
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      return ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
    })(),
  }))
  out.animation = await p.evaluate(async () => {
    const input = document.querySelector('#light')
    const samples = [],
      latencies = []
    const frame = () => new Promise(requestAnimationFrame)
    let last = await frame()
    for (let i = 0; i < 100; i++) {
      const start = performance.now()
      input.value = String(Math.round(88 * Math.sin(i * 0.08)))
      input.dispatchEvent(new Event('input'))
      const time = await frame()
      samples.push(time - last)
      latencies.push(performance.now() - start)
      last = time
    }
    const mean = samples.reduce((a, b) => a + b) / samples.length
    return {
      frames: samples.length,
      avgFPS: Math.round(1000 / mean),
      tailFPS: Math.round((1000 * 50) / samples.slice(-50).reduce((a, b) => a + b)),
      p95Ms: samples.sort((a, b) => a - b)[94],
      over33ms: samples.filter((x) => x > 33.5).length,
      inputToFrameP95: latencies.sort((a, b) => a - b)[94],
      mode: document.querySelector('#mode').textContent,
    }
  })
  await p.click('.freeze')
  await p.waitForTimeout(1650)
  const draws = () => p.evaluate(() => window.profile.draws)
  const idle = await draws()
  await p.waitForTimeout(400)
  assert.equal(await draws(), idle)
  await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await p.waitForTimeout(2000)
  assert.equal(await p.locator('.arrival .rendering canvas').count(), 1)
  const atEnd = await draws()
  assert.ok(atEnd > idle)
  await p.waitForTimeout(450)
  assert.equal(await draws(), atEnd)
  out.draws = { idle, pausedEnd: atEnd }
  out.cycles = []
  for (let i = 0; i < 3; i++) {
    for (const path of ['/work/', '/playground/fold/', '/']) {
      await p.goto(base + path)
      if (path !== '/work/') await p.waitForSelector('.rendering')
      assert.equal(await p.locator('canvas').count(), path === '/work/' ? 0 : 1)
    }
    await session.send('HeapProfiler.collectGarbage')
    const heap = await session.send('Runtime.getHeapUsage')
    out.cycles.push(heap.usedSize)
  }
  await p.setViewportSize({ width: 390, height: 844 })
  await session.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await session.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: 1600000 / 8,
    uploadThroughput: 750000 / 8,
  })
  await p.goto(base + '/', { waitUntil: 'load' })
  await p.waitForTimeout(2800)
  out.throttled = await p.evaluate(() => ({
    ...window.profile,
    files: performance.getEntriesByType('resource').map((e) => [e.name.split('/').pop(), e.transferSize]),
  }))
  await session.send('Network.emulateNetworkConditions', {
    offline: true,
    latency: 0,
    downloadThroughput: 0,
    uploadThroughput: 0,
  })
  await p.locator('#light').press('End')
  assert.equal(await p.inputValue('#light'), '100')
  await p.locator('.reset').click()
  await session.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 0,
    downloadThroughput: -1,
    uploadThroughput: -1,
  })
  await session.send('Emulation.setCPUThrottlingRate', { rate: 1 })
  await p.setViewportSize({ width: 680, height: 480 })
  await p.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
  await p.goto(base + '/work/bhhs/')
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await p.screenshot({ path: dir + 'contrast.png' })
  out.gzip = Object.fromEntries(
    fs.readdirSync('dist/assets').map((f) => [f, gzipSync(fs.readFileSync('dist/assets/' + f)).length]),
  )
  const before = await sharp('docs/studies/edrian.dev1440.jpg').greyscale().resize(680).toBuffer()
  const after = await sharp(dir + 'arrival-1440.jpg')
    .greyscale()
    .resize(680)
    .toBuffer()
  await sharp({ create: { width: 1360, height: 425, channels: 3, background: '#111' } })
    .composite([
      { input: before, left: 0, top: 0 },
      { input: after, left: 680, top: 0 },
    ])
    .jpeg({ quality: 90 })
    .toFile(dir + 'comparison.jpg')
  fs.writeFileSync(dir + 'profile.json', JSON.stringify(out, null, 2))
  console.log(out)
} finally {
  await b.close()
}
