import { renderToStaticMarkup } from 'react-dom/server'
import { pages, labs, caseUrl, site, git } from './content.ts'
import { projects } from './work.ts'
import { Header, Footer } from './ui.tsx'
import { Page } from './pages.tsx'
export { pages, site, projects }
export function documentFor(path: string, js: string, css: string) {
  const project = projects.find((p) => caseUrl(p.slug) === path)
  const lab = labs.find((l) => path === '/playground/' + l.slug + '/')
  const home = path === '/'
  const section: Record<string, string> = {
    '/': 'Creative frontend & full-stack developer',
    '/work/': 'Work',
    '/contact/': 'Contact',
    '/about/': 'About',
    '/playground/': 'The Lab',
  }
  const label = project?.title || lab?.title || section[path] || 'Page unavailable'
  const title = home ? 'Edrian Nathaniel — ' + label : label + ' — Edrian Nathaniel'
  const description =
    project?.intro ||
    lab?.intro ||
    (
      {
        '/work/':
          'Browse my website, interactive and application case studies, ongoing projects and code archive.',
        '/about/':
          'From network support in Socorro to building websites, interactive 3D and booking platforms.',
        '/contact/':
          'Get in touch with Edrian Nathaniel about a role, a website or an interactive 3D project.',
        '/playground/': 'Explore WebGL experiments in graphite, folding metal and soft light.',
      } as Record<string, string>
    )[path] ||
    'Edrian Nathaniel, creative frontend and full-stack developer in the Philippines. Interactive websites, 3D experiences and booking systems.'
  const image = site + '/share/' + (project?.slug || 'edrian') + '.jpg'
  const person = { '@type': 'Person', name: 'Edrian Nathaniel', url: site + '/', sameAs: [git] }
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      person,
      { '@type': 'WebSite', name: 'Edrian Nathaniel', url: site + '/', author: person },
      ...(project
        ? [
            {
              '@type': 'CreativeWork',
              name: label + ' case study',
              description,
              url: site + path,
              author: person,
            },
          ]
        : []),
    ],
  }
  return (
    '<!doctype html>' +
    renderToStaticMarkup(
      <html lang="en">
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
          <meta name="theme-color" content="#0b0c0e" />
          <meta name="referrer" content="strict-origin-when-cross-origin" />
          <title>{title}</title>
          <meta name="description" content={description} />
          {path === '/404.html' ? (
            <meta name="robots" content="noindex" />
          ) : (
            <link rel="canonical" href={site + path} />
          )}
          <link rel="icon" href="/favicon.ico" sizes="32x32" />
          <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
          <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
          <link
            rel="preload"
            href="/fonts/manrope.woff2"
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
          />
          <link
            rel="preload"
            href="/fonts/dm-sans.woff2"
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
          />
          <link rel="stylesheet" href={'/' + css} />
          <meta property="og:title" content={title} />
          <meta property="og:type" content={project ? 'article' : 'website'} />
          <meta property="og:description" content={description} />
          <meta property="og:url" content={site + path} />
          <meta property="og:image" content={image} />
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:image" content={image} />
          <script type="application/ld+json">{JSON.stringify(data).replace(/</g, '\\u003c')}</script>
          <script type="module" src={'/' + js} />
        </head>
        {/* The header stays on screen at home, so links to the top aim at the page. */}
        <body id="top" className={home ? 'home' : ''}>
          <Header path={path} />
          <main className="wrap" id="main" tabIndex={-1}>
            <Page path={path} />
          </main>
          <Footer contact={path === '/contact/'} />
        </body>
      </html>,
    )
  )
}
