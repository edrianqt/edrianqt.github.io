// Renders every V6 route to static HTML, plus 404.html, sitemap.xml and robots.txt.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const assets = readdirSync(join(dist, 'assets'));
// Preload only the text face used above the fold.
const fonts = assets.filter((f) => /^manrope-[\w-]+\.woff2$/.test(f) && !f.includes('peso'));
const preload = fonts.map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin>`).join('\n    ');
const template = readFileSync(join(dist, 'index.html'), 'utf8').replace('<!--app-head-->', preload + '\n    <!--app-head-->');
const { render, routes } = await import(pathToFileURL(join(root, 'dist-ssr', 'entry-server.js')).href);

const person = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Edrian Nathaniel R. Sangco',
  alternateName: 'Edrian Nathaniel',
  url: 'https://edrian.dev/',
  jobTitle: 'Full-stack developer',
  sameAs: ['https://github.com/edrianqt'],
});

for (const url of routes) {
  const { html, head } = render(url);
  const extra = url === '/' ? `\n    <script type="application/ld+json">${person}</script>` : '';
  const page = template.replace('<!--app-head-->', head + extra).replace('<!--app-html-->', html);
  const out = join(dist, url.replace(/^\//, ''), 'index.html');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, page);
  console.log('prerendered', url);
}

{
  const { html, head } = render('/404/');
  writeFileSync(join(dist, '404.html'), template.replace('<!--app-head-->', head).replace('<!--app-html-->', html));
  console.log('prerendered 404.html');
}

writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
    .map((r) => `  <url><loc>https://edrian.dev${r}</loc></url>`)
    .join('\n')}\n</urlset>\n`,
);
writeFileSync(join(dist, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: https://edrian.dev/sitemap.xml\n');
rmSync(join(root, 'dist-ssr'), { recursive: true, force: true });
