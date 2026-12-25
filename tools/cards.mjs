// The pictures that appear when a page is shared: one per project and one for
// the site, 1200 by 630. Run after changing a title, a screenshot or a colour.
import fs from 'node:fs'
import { chromium } from 'playwright'
import sharp from 'sharp'
import { projects } from '../src/work.ts'

const data = (path, type) => `data:${type};base64,` + fs.readFileSync('public/' + path).toString('base64')
const webp = (name) => data('images/' + name + '.webp', 'image/webp')
const safe = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
const mark = fs.readFileSync('public/favicon.svg', 'utf8')
const style = `
@font-face{font-family:Manrope;src:url(${data('fonts/manrope.woff2', 'font/woff2')});font-weight:200 800}
@font-face{font-family:DM;src:url(${data('fonts/dm-sans.woff2', 'font/woff2')});font-weight:100 1000}
@font-face{font-family:Label;src:url(${data('fonts/label-mono.woff2', 'font/woff2')})}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;position:relative;background:#060910;color:#f5fbff;font-family:DM}
.brand{position:absolute;left:62px;top:50px;display:flex;align-items:center;gap:14px;font:600 28px Manrope;letter-spacing:-.05em}
.brand svg{width:46px;height:46px;border-radius:10px}
h1{font:470 84px/1 Manrope;letter-spacing:-.065em;text-wrap:balance}
`
// The light of the home gallery: two colours thrown on a dark room.
const project = (p) => `<style>${style}
body{background:
 radial-gradient(ellipse 60% 78% at 74% 44%,color-mix(in srgb,${p.tones[0]} 62%,#04070c),transparent 72%),
 radial-gradient(ellipse 46% 60% at 8% 104%,color-mix(in srgb,${p.tones[1]} 36%,#04070c),transparent 74%),#050910}
.words{position:absolute;left:62px;bottom:58px;width:520px}
.words small{display:block;font:500 21px/1.35 Label;letter-spacing:.03em;text-transform:uppercase;color:color-mix(in srgb,${p.tones[0]} 62%,white);margin-bottom:20px}
.words p{margin-top:24px;font-size:25px;color:#c9d6df}
.room{position:absolute;inset:0;perspective:1500px}
.shot{position:absolute;left:584px;top:88px;width:664px;border-radius:26px;overflow:hidden;border:4px solid color-mix(in srgb,${p.tones[0]} 66%,#3d5566);
 box-shadow:0 0 110px color-mix(in srgb,${p.tones[0]} 46%,transparent),0 40px 80px #0009;transform:rotateY(-15deg) rotateX(3deg) rotateZ(1.6deg)}
.shot img{display:block;width:100%;aspect-ratio:1.6;object-fit:cover;object-position:top}
</style><div class="room"><div class="shot"><img src="${webp((p.art ?? p.slug) + '-1440')}"></div></div>
<div class="brand">${mark}Edrian Nathaniel</div>
<div class="words"><small>${safe(p.category)}</small><h1 style="font-size:${p.title.length > 22 ? 58 : p.title.length > 15 ? 70 : 80}px">${safe(p.title)}</h1><p>Case study</p></div>`
const home = `<style>${style}
body{background:radial-gradient(ellipse 52% 82% at 74% 50%,#0c4a52,transparent 72%),radial-gradient(ellipse 50% 66% at 0 0,#1b3a4d,transparent 72%),#050910}
.ring{position:absolute;left:622px;top:14px;width:560px;height:560px;border-radius:50%;border:3px solid #9ff6fb;box-shadow:0 0 60px #46e6e688,inset 0 0 90px #35d8d833}
.ring:after{content:'';position:absolute;inset:-16px;border-radius:50%;border:1px solid #aab4ff55}
.man{position:absolute;left:600px;top:16px;width:640px;filter:drop-shadow(0 26px 50px #000a)}
.fade{position:absolute;inset:0;background:linear-gradient(90deg,#050910 26%,transparent 62%),linear-gradient(transparent 74%,#050910)}
.dust{position:absolute;inset:0;background-image:radial-gradient(circle,#d9fbff 0 1.4px,transparent 2px),radial-gradient(circle,#8fd9ff 0 1px,transparent 1.6px),radial-gradient(circle,#b8b4ff 0 1.2px,transparent 1.8px);background-size:213px 187px,131px 149px,277px 239px;background-position:31px 47px,90px 12px,140px 160px;opacity:.55}
.words{position:absolute;left:62px;bottom:56px}
h1{font-size:104px;line-height:.95}
.words p{margin-top:26px;font-size:32px;color:#dcebf2;letter-spacing:-.02em}
</style><div class="dust"></div><div class="ring"></div><img class="man" src="${webp('form-5')}"><div class="fade"></div>
<div class="brand">${mark}edrian.dev</div>
<div class="words"><h1>Edrian<br>Nathaniel</h1><p>Creative frontend &amp; full-stack developer</p></div>`

const only = process.argv[2]
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
fs.mkdirSync('public/share', { recursive: true })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  for (const [name, html] of [['edrian', home], ...projects.map((p) => [p.slug, project(p)])]) {
    if (only && only !== name) continue
    await page.setContent(html)
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map((i) => i.decode()))
    })
    const file = await sharp(await page.screenshot())
      .jpeg({ quality: 86, mozjpeg: true })
      .toFile('public/share/' + name + '.jpg')
    console.log(name, file.size)
  }
} finally {
  await browser.close()
}
