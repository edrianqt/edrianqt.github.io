import type { ReactNode } from 'react'
import { email, git, resume, caseUrl } from './content.ts'
import { picture, type Project } from './work.ts'
const paths = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  out: 'M5 19 19 5M6 5h13v13',
  down: 'M12 3v18m-7-7 7 7 7-7',
  file: 'M6 2h8l5 5v15H5V2h1M14 2v6h5M9 13h6m-6 4h6',
  light:
    'M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
  reset: 'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  inspect: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M9 12h6m-3-3v6',
  menu: 'M2 8h20M2 16h20',
  close: 'M5 5l14 14M19 5 5 19',
  adjust:
    'M3 7h4m5 0h9M3 17h10m5 0h3M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
  copy: 'M8 8h13v13H8zM16 5V3H3v13h2',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2c6 4 6 16 0 20-6-4-6-16 0-20',
}
export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}
export function Brand() {
  return (
    <a className="brand" href="/" aria-label="edrian.dev — Edrian Nathaniel home">
      <svg viewBox="0 0 44 36" width="42" height="36" aria-hidden="true">
        <path d="M11 2H43L37 10H5ZM5 14H35L29 22H0ZM0 26H27L21 34H6Z" fill="currentColor" />
      </svg>
      edrian.dev
    </a>
  )
}
export function Header({ path }: { path: string }) {
  return (
    <>
      <a tabIndex={0} className="skip" href="#main">
        Skip to content
      </a>
      <header className="wrap">
        <Brand />
        <div className="links">
          <a href="/work/">Work</a>
          <i />
          <a href="/contact/">Contact</a>
        </div>
        <div className="tools">
          <button
            className="round js"
            aria-expanded="false"
            aria-label="Graphics settings"
            aria-controls="prefs"
            title="Graphics settings"
          >
            <Icon name="adjust" />
          </button>
          <div hidden id="prefs" className="popover">
            <label>
              Graphics
              <select defaultValue="auto" id="quality">
                <option value="auto">Auto</option>
                <option value="low">Low</option>
                <option value="static">Static</option>
              </select>
            </label>
            <p id="mode" role="status">
              Auto
            </p>
          </div>
          <a
            href="/contact/"
            className="btn small"
            aria-current={path === '/contact/' ? 'page' : undefined}
          >
            Contact <Icon name="out" />
          </a>
          <button
            className="round js hamburger"
            aria-controls="nav"
            aria-expanded="false"
            aria-label="Menu"
          >
            <Icon name="menu" />
          </button>
        </div>
        <nav id="nav" aria-label="Main">
          {[
            ['Work', '/work/'],
            ['About', '/about/'],

            ['Résumé', resume],
          ].map(([label, href]) => (
            <a key={href} href={href} aria-current={path.startsWith(href) ? 'page' : undefined}>
              {label}
              {href === resume && <Icon name="out" />}
            </a>
          ))}
        </nav>
      </header>
      <a className="return js" href="#top" aria-label="Back to navigation">
        <Icon name="down" />
        <svg viewBox="0 0 52 52" aria-hidden="true">
          <circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" pathLength="1" />
        </svg>
      </a>
    </>
  )
}
export function Footer({ contact = false }: { contact?: boolean }) {
  return (
    <footer className="wrap">
      {!contact && (
        <div className="closing" id="contact">
          <div>
            <span className="kicker">Get in touch</span>
            <h2>
              Let’s work <em>together.</em>
            </h2>
            <div className="actions">
              <a className="btn solid" href="/contact/">
                Start a conversation <Icon name="out" />
              </a>
              <a className="textlink" href={resume}>
                Résumé <Icon name="out" />
              </a>
            </div>
            <Email />
          </div>
          <div className="signal" data-form="5" aria-hidden="true">
            <img loading="lazy" width="900" height="900" alt="" src="/images/form-5.webp" />
          </div>
        </div>
      )}
      <div className="base">
        <Brand />
        <div className="actions">
          <a href={git}>
            GitHub <Icon name="out" />
          </a>
          <a href="https://www.facebook.com/edrian.sangco23/">
            Facebook <Icon name="out" />
          </a>
          <a href="https://github.com/edrianqt/edrianqt.github.io/tree/v4-source">
            V4 source <Icon name="out" />
          </a>
          <a href="https://webhiveph.com/our-work/">
            Web Hive PH <Icon name="out" />
          </a>
        </div>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  )
}
export function Email() {
  return (
    <div className="email">
      <a href={'mailto:' + email}>{email}</a>
      <button className="js round copy" aria-label="Copy email" data-copy={email}>
        <Icon name="copy" />
      </button>
      <span role="status" />
    </div>
  )
}
export function Actions({ children }: { children: ReactNode }) {
  return <div className="actions">{children}</div>
}
export function StudyLink({ p }: { p: Project }) {
  return (
    <a className="textlink" href={caseUrl(p.slug)}>
      Read case study <Icon name="arrow" />
    </a>
  )
}
export function Live({ p }: { p: Project }) {
  return p.linkState === 'offline' ? (
    <span>Original domain unavailable</span>
  ) : (
    <a className="external" href={p.url}>
      {p.linkState === 'challenge' ? 'Visit website' : 'Visit live site'} <Icon name="out" />
    </a>
  )
}
export function Shot({
  p,
  priority = false,
  shared = false,
  thumb = false,
}: {
  p: { slug: string; alt: string; art?: string }
  priority?: boolean
  shared?: boolean
  thumb?: boolean
}) {
  const url = picture(p)
  return (
    <div className="shot" data-handoff={shared ? p.slug : undefined}>
      <img
        src={url + '-1440.webp'}
        srcSet={url + '-320.webp 320w, ' + url + '-640.webp 640w, ' + url + '-1440.webp 1200w'}
        sizes={
          thumb ? '(max-width:760px) 22vw, 9vw' : priority ? '94vw' : 'auto, (max-width:760px) 88vw, 55vw'
        }
        width="1440"
        height="900"
        loading={priority ? 'eager' : 'lazy'}
        alt={p.alt}
      />
      <span hidden>Image unavailable. {p.alt}</span>
    </div>
  )
}
