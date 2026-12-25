import fs from 'node:fs'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { pages, site, resume } from '../src/content.ts'
import { media, projects } from '../src/work.ts'
const read = (path) => fs.readFileSync('dist/' + path)
const files = fs
  .readdirSync('dist', { recursive: true })
  .filter((f) => fs.statSync('dist/' + f).isFile())
  .map((f) => f.replaceAll('\\', '/'))
const html = files.filter((f) => f.endsWith('.html'))
const scripts = files.filter((f) => f.endsWith('.js'))
const css = files.filter((f) => f.endsWith('.css'))
const menu = read('sitemap.xml').toString()
assert.equal(html.length, pages.length + 1)
assert.equal(files.filter((n) => n.startsWith('share/')).length, projects.length + 1)
// client, home scene, sculptures, passage and the shared astronaut
assert.ok(scripts.length <= 8)
for (const kind of ['.webm', '.mp4'])
  assert.equal(files.filter((n) => n.endsWith(kind)).length, projects.filter((p) => p.feature).length)
for (const project of projects.filter((p) => p.feature)) {
  const bytes = read('reels/' + media(project) + '.webm')
  assert.equal(bytes.readUInt32BE(0), 0x1a45dfa3)
  // The index has to come before the pictures for a quick start.
  const copy = read('reels/' + media(project) + '.mp4')
  assert.equal(copy.toString('latin1', 4, 8), 'ftyp')
  assert.ok(copy.indexOf('moov') < copy.indexOf('mdat'))
}
assert.doesNotMatch(read('index.html').toString(), /id="lab"|in the lab/i)
assert.equal(css.length, 1)
for (const route of html)
  assert.doesNotMatch(read(route).toString(), /trace a request|#systems|tracebox/i)
for (const name of files) {
  assert.doesNotMatch(
    name,
    /\.map$|\.env|\.pem$|lab\/|legacy|portrait-|particle|core-poster|portfolio-preview|old-scene|node_modules/i,
  )
  if (/\.(html|css|js)$/.test(name))
    assert.doesNotMatch(
      read(name).toString(),
      /innerHTML\s*=|document\.write\(|process\.env\.|VITE_SECRET|BEGIN PRIVATE KEY|SpatialGallery|ParticlePortrait|lenis|images\/lab\//i,
    )
}
for (const route of pages) {
  const page = read(route.slice(1) + 'index.html').toString()
  assert.ok(menu.includes('<loc>' + site + route + '</loc>'))
  assert.ok(page.includes('rel="canonical" href="' + site + route + '"'))
  assert.match(page, /<meta name="description" content="[^"]+"/)
  assert.match(page, /<meta property="og:image" content="https:\/\/edrian\.dev\/share\//)
  for (const [, url] of page.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (!url.startsWith('/')) {
      assert.match(url, /^(?:https:\/\/|#|mailto:|sms:|tel:)/)
      continue
    }
    const path = url.split(/[?#]/)[0].slice(1)
    assert.ok(files.includes(path.endsWith('/') || !path ? path + 'index.html' : path), url)
  }
  for (const [, url] of page.matchAll(/(?:srcSet|imageSrcSet)="([^"]+)"/g)) {
    for (const src of url.split(',')) assert.ok(files.includes(src.trim().split(' ')[0].slice(1)))
  }
}
assert.equal(
  createHash('sha256')
    .update(read(resume.slice(1)))
    .digest('hex'),
  '8417508e4f409e3d54243f779ebdc42b72eeee6e094f6e48ebcc24b2e9e6c405'.toLowerCase(),
)
const bytes = Object.fromEntries([...scripts, ...css].map((name) => [name, gzipSync(read(name)).length]))
assert.ok(Object.values(bytes).reduce((a, b) => a + b, 0) < 180000)
for (const still of ['mid', 'mid-tall'])
  assert.ok(read('images/scene-0-' + still + '.webp').length < 190000)
const figure = files.filter((n) => /^assets\/astronaut-.*\.bin$/.test(n))
assert.equal(figure.length, 1)
assert.ok(read(figure[0]).length < 420000)
fs.writeFileSync(
  'docs/evidence/distribution.json',
  JSON.stringify({ bytes, assets: files.map((name) => [name, read(name).length]) }, null, 2),
)
console.log('Verified', html.length, 'HTML pages,', files.length, 'files. Gzip', bytes)
