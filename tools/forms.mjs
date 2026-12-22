import fs from 'node:fs'
import { build } from 'vite'
import { chromium } from 'playwright'
import sharp from 'sharp'
const bundle = await build({
  configFile: false,
  logLevel: 'warn',
  build: { write: false, lib: { entry: 'src/scene/forge.ts', name: 'Forms', formats: ['iife'] } },
})
const b = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({ viewport: { width: 1200, height: 1000 } })
  await p.setContent('<canvas></canvas>')
  await p.addScriptTag({ content: bundle[0].output[0].code })
  for (let id = 1; id < 5; id++) {
    const url = await p.evaluate((id) => {
      const c = document.querySelector('canvas')
      const r = window.Forms.forge(c)
      r.begin(960, 960)
      r.draw(id, new DOMRect(0, 0, 960, 960), 1, 1.25, 0.1, 0, 0, 0, 0, 1, false)
      const data = c.toDataURL()
      r.dispose()
      return data
    }, id)
    const file = await sharp(Buffer.from(url.split(',')[1], 'base64'))
      .resize(720)
      .webp({ quality: 87 })
      .toFile('public/images/form-' + id + '.webp')
    console.log(id, file.size)
  }
  // The astronaut beside the invitation, supersampled instead of multisampled.
  const figure = await build({
    configFile: false,
    logLevel: 'warn',
    publicDir: false,
    build: {
      write: false,
      lib: { entry: 'tools/astronaut/portrait.ts', name: 'Figure', formats: ['iife'] },
    },
  })
  const q = await b.newPage({ viewport: { width: 1200, height: 1000 } })
  await q.setContent('<canvas></canvas>')
  await q.addScriptTag({ content: figure[0].output[0].code })
  const url = await q.evaluate(
    (packed) => window.Figure.portrait(document.querySelector('canvas'), packed, 2700),
    fs.readFileSync('src/scene/astronaut.bin').toString('base64'),
  )
  const file = await sharp(Buffer.from(url.split(',')[1], 'base64'))
    .resize(900, 900, { kernel: 'lanczos3' })
    .webp({ quality: 86, alphaQuality: 90 })
    .toFile('public/images/form-5.webp')
  console.log(5, file.size)
} finally {
  await b.close()
}
