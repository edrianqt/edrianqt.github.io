// Small versions of every project picture for the thumbnail walls: npm run thumbs
import sharp from 'sharp'
import { readdirSync } from 'node:fs'
const dir = 'public/images/'
let total = 0
for (const file of readdirSync(dir).filter((f) => f.endsWith('-640.webp'))) {
  const name = file.replace('-640.webp', '')
  const { size } = await sharp(dir + name + '-1440.webp')
    .resize(320)
    .webp({ quality: 72, effort: 6 })
    .toFile(dir + name + '-320.webp')
  total += size
}
console.log(Math.round(total / 1024) + ' KB')
