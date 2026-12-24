import fs from 'node:fs'
import { build } from 'vite'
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
