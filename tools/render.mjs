import fs from 'node:fs'
import { build } from 'vite'
import sharp from 'sharp'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
await build({
  configFile: false,
  logLevel: 'warn',
  build: { ssr: 'src/server.tsx', outDir: '.review/ssr', emptyOutDir: true },
})
const { pages, site, projects, documentFor } = await import(
  pathToFileURL(resolve('.review/ssr/server.js'))
)
const manifest = JSON.parse(fs.readFileSync('dist/.vite/manifest.json'))
const { file, css } = manifest['src/client.ts']
for (const path of [...pages, '/404.html']) {
  if (path.endsWith('/')) fs.mkdirSync('dist' + path, { recursive: true })
  fs.writeFileSync(
    'dist' + path + (path.endsWith('/') ? 'index.html' : ''),
    documentFor(path, file, css[0]),
  )
}
fs.writeFileSync(
  'dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    pages.map((p) => '<url><loc>' + site + p + '</loc></url>').join('') +
    '</urlset>',
)
fs.writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + site + '/sitemap.xml\n')
fs.mkdirSync('dist/share', { recursive: true })
for (const p of [...projects, { slug: 'edrian', title: 'Edrian Nathaniel' }]) {
  const home = p.slug === 'edrian'
  const media = await sharp('public/images/' + (home ? 'scene-0-mid' : p.slug + '-1440') + '.webp')
    .resize(550, 520, { fit: 'contain', background: '#101114' })
    .png()
    .toBuffer()
  const title = p.title.replaceAll('&', '&amp;')
  const lines = title.split(' ').reduce(
    (a, s) => {
      if (a.at(-1).length + s.length > 14) a.push('')
      a[a.length - 1] += ' ' + s
      return a
    },
    [''],
  )
  const svg =
    '<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><rect width="1200" height="630" fill="#101114"/><g font-family="Arial" fill="#ebe8e1"><text x="58" y="82" font-size="27">◢  edrian.dev</text>' +
    lines
      .map((l, i) => '<text x="55" y="' + (245 + i * 72) + '" font-size="60">' + l.trim() + '</text>')
      .join('') +
    '<text x="58" y="556" font-size="23" fill="#d9c9ad">' +
    (home ? 'Creative frontend &amp; full-stack developer' : 'Project study   /   Edrian Nathaniel') +
    '</text></g></svg>'
  await sharp(Buffer.from(svg))
    .composite([{ input: media, top: 55, left: 600 }])
    .jpeg({ quality: 88 })
    .toFile('dist/share/' + p.slug + '.jpg')
}
fs.mkdirSync('docs/evidence', { recursive: true })
fs.writeFileSync(
  'docs/INVENTORY.md',
  '# Published case studies\n\nAll original paths are retained. See evidence/urls.json for HTTP checks and evidence/media.json for original filenames and dimensions. Project archive screenshots supplied with the existing portfolio retain their respective owners’ rights. No broader license inferred.\n\n' +
    projects
      .map(
        (p) =>
          '## [' +
          p.title +
          '](' +
          site +
          caseUrlFor(p) +
          ')\n\n' +
          p.category +
          ' · ' +
          p.status +
          ' · ' +
          p.credit +
          '\n\n' +
          p.intro +
          '\n\n[Project](' +
          p.url +
          ')' +
          (p.source ? ' · [Rebuild](' + p.source + ')' : '') +
          ' · V7 ' +
          caseUrlFor(p) +
          ' · ' +
          p.linkState +
          '\n',
      )
      .join('\n'),
)
function caseUrlFor(p) {
  return '/work/' + p.slug + '/'
}
console.log(pages.length, 'routes plus 404 and', projects.length + 1, 'share images')
