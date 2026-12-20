import { useEffect, useRef } from 'react';
import { person } from '../content/site';
import { Link, paths, usePath } from '../lib/router';
import { setMode, useMode } from '../lib/mode';

/** E built from crop marks: two corner marks and a floating middle bar. Reads at 16px. */
export function Mark({ size = 18 }: { size?: number }) {
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M2.5 6.5V1.5h11M2.5 9.5v5h11M5.5 8h6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
    </svg>
  );
}

const NAV = [
  { to: paths.work, label: 'Work', match: (p: string) => p.startsWith('/work') },
  { to: paths.about, label: 'About', match: (p: string) => p.startsWith('/about') },
  { to: paths.lab, label: 'Lab', match: (p: string) => p.startsWith('/playground') },
  { to: paths.contact, label: 'Contact', match: (p: string) => p.startsWith('/contact') },
];

function ModeToggle() {
  const mode = useMode();
  return (
    <button
      type="button"
      className="hd-mode"
      aria-pressed={mode === 'simple'}
      title={mode === 'simple' ? 'Turn the 3D and motion back on' : 'A fast, plain version of every page'}
      onClick={() => setMode(mode === 'simple' ? 'immersive' : 'simple')}
    >
      <span className="hd-mode-dot" aria-hidden="true" />
      Simple view
    </button>
  );
}

export function Header() {
  const path = usePath();
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (menu.current) menu.current.open = false;
  }, [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menu.current?.open) {
        menu.current.open = false;
        menu.current.querySelector('summary')?.focus();
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);
  const links = (
    <>
      {NAV.map((n) => (
        <Link key={n.to} to={n.to} aria-current={n.match(path) ? 'page' : undefined}>
          {n.label}
        </Link>
      ))}
      <a className="nav-cv" href={person.resume} target="_blank" rel="noopener">
        Résumé<span className="sr-only"> (PDF, opens in a new tab)</span>
      </a>
    </>
  );
  return (
    <header className="hd">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Link to={paths.home} className="hd-home" aria-current={path === '/' ? 'page' : undefined}>
        <Mark />
        <span>edrian.dev</span>
        <span className="sr-only">, home</span>
      </Link>
      <nav className="hd-nav" aria-label="Main">
        {links}
      </nav>
      <ModeToggle />
      <details className="hd-menu" ref={menu}>
        <summary>
          <span>Menu</span>
        </summary>
        <nav className="hd-menu-panel" aria-label="Main">
          {links}
        </nav>
      </details>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="ft">
      <div className="ft-grid">
        <div className="ft-id">
          <Mark size={22} />
          <p>
            Edrian Nathaniel
            <br />
            <span>{person.location}</span>
          </p>
        </div>
        <nav className="ft-nav" aria-label="Footer">
          <Link to={paths.work}>Work</Link>
          <Link to={paths.about}>About</Link>
          <Link to={paths.lab}>Lab</Link>
          <Link to={paths.contact}>Contact</Link>
          <a href={person.resume} target="_blank" rel="noopener">
            Résumé (PDF)
          </a>
        </nav>
        <div className="ft-ext">
          <a href={`mailto:${person.email}`}>{person.email}</a>
          <a href={person.github} rel="me noopener" target="_blank">
            GitHub
          </a>
          <a href={person.source} target="_blank" rel="noopener">
            Source of this site
          </a>
        </div>
      </div>
      <p className="ft-colophon">Set in Manrope and Newsreader. Prerendered pages; the demos run in your browser and send nothing.</p>
    </footer>
  );
}
