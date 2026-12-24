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
  await page.setContent('<canvas></canvas>')
  await page.addScriptTag({ content: result[0].output[0].code })
  const quick = process.argv.includes('--quick')
  // The opening frames itself for wide and for upright screens.
  const frames = [
    [0, 2400, 1500, 1600, ''],
    [0, 1300, 2600, 900, '-tall'],
    ...(quick ? [] : [1, 2, 3].map((id) => [id, 1800, 1800, 960, ''])),
  ]
  const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7)
  for (const [id, wide, high, width, suffix] of frames) {
    if (only && String(id) !== only) continue
    await page.evaluate(
      ([id, wide, high]) => {
        const canvas = document.querySelector('canvas')
        window.scene?.destroy()
        canvas.width = wide
        canvas.height = high
        window.scene = window.Studio.renderer(canvas, id, false)
      },
      [id, wide, high],
    )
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
      const filename = quick
        ? '.review/art' + suffix
        : 'public/images/scene-' +
          id +
          '-' +
          (position === 0 ? 'mid' : position < 0 ? 'left' : 'right') +
          suffix
      const file = await sharp(buffer)
        .resize(quick ? 680 : position || id ? Math.min(width, 960) : width)
        .webp({ quality: id ? 91 : 86 })
        .toFile(filename + '.webp')
      console.log(filename, file.size)
    }
  }
} finally {
  await browser.close()
}
