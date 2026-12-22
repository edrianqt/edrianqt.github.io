import { build } from 'vite'
import { chromium } from 'playwright'
import sharp from 'sharp'

const result = await build({
  configFile: false,
  logLevel: 'warn',
  build: { write: false, lib: { entry: 'src/scene/render.ts', name: 'Studio', formats: ['iife'] } },
})
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage()
  await page.setContent('<canvas width=1800 height=1800></canvas>')
  await page.addScriptTag({ content: result[0].output[0].code })
  const quick = process.argv.includes('--quick')
  for (let id = 0; id < (quick ? 1 : 4); id++) {
    await page.evaluate((id) => {
      window.scene?.destroy()
      window.scene = window.Studio.renderer(document.querySelector('canvas'), id, false)
    }, id)
    for (const position of quick ? [0] : [-75, 0, 75]) {
      const src = await page.evaluate(
        ({ id, position }) => {
          const light = position,
            side = position / 75
          window.scene.draw(
            {
              light,
              roughness: id === 1 ? 42 + side * 32 : id === 3 ? 32 + side * 21 : 36,
              metalness: id === 3 ? 45 + side * 32 : 94,
              bend: 55 + side * 35,
              angle: 70 + side * 29,
            },
            light / 100,
            id === 1 ? 1 : 0,
          )
          return document.querySelector('canvas').toDataURL()
        },
        { id, position },
      )
      const buffer = Buffer.from(src.split(',')[1], 'base64')
      for (const w of quick ? [680] : id === 0 && !position ? [720, 1500] : [960]) {
        const filename = quick
          ? '.review/art'
          : 'public/images/scene-' +
            id +
            '-' +
            (position === 0 ? 'mid' : position < 0 ? 'left' : 'right') +
            (w === 720 ? '-sm' : '')
        const file = await sharp(buffer)
          .resize(w)
          .webp({ quality: 91 })
          .toFile(filename + '.webp')
        console.log(filename, file.size)
      }
    }
  }
} finally {
  await browser.close()
}
