import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { chapters, person } from '../data/site';
import { BASE, Link, href, useRouter } from '../lib/router';
import { qualityStore, type Setting } from '../three/performance/quality';

export function Mark({ size = 26 }: { size?: number }) {
  // The Engineering Core reduced to a glyph: core, one plate ring, one orbit.
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="5" fill="#FF5A36" />
      <circle
        cx="16"
        cy="16"
        r="9.5"
        fill="none"
        stroke="#F5F5F1"
        strokeWidth="1.6"
        strokeDasharray="4 2.2"
      />
      <ellipse
        cx="16"
        cy="16"
        rx="15"
        ry="5.5"
        fill="none"
        stroke="#F5F5F1"
        strokeWidth="1"
        transform="rotate(-24 16 16)"
      />
    </svg>
  );
}

/** Manila time, rendered after hydration so server and client markup match. */
export function Clock({ prefix = '' }: { prefix?: string }) {
  const [t, setT] = useState('');
  useEffect(() => {
    const f = () =>
      setT(
        new Date().toLocaleTimeString('en-US', {
          timeZone: person.timezone,
          hour: '2-digit',
          minute: '2-digit',
        }),
      );
    f();
    const id = setInterval(f, 30_000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="mono">
      {prefix}
      {/* Placeholder has the same length as the real time, so nothing re-wraps (no layout shift). */}
      {t ? `${t} PHT` : '--:-- -- PHT'}
    </span>
  );
}

const navItems = [
  { id: 'work', label: 'Work' },
  { id: 'services', label: 'Services' },
  { id: 'systems', label: 'Systems' },
  { id: 'capabilities', label: 'Capabilities' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
];

function useCurrentChapter(enabled: boolean) {
  const [current, setCurrent] = useState<string>('entrance');
  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    chapters.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [enabled]);
  return current;
}

export function Header() {
  const { route } = useRouter();
  const home = route.name === 'home';
  const current = useCurrentChapter(home);
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const chapter = chapters.find((c) => c.id === current);
  const to = (id: string) => (home ? `#${id}` : `${BASE}#${id}`);

  useEffect(() => {
    if (!open) return;
    const trigger = btn.current;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', onKey);
    document.documentElement.style.overflow = 'hidden';
    return () => {
      removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
      trigger?.focus();
    };
  }, [open]);

  return (
    <header className="site-header">
      <div className="wrap bar">
        <Link className="brand" to={BASE} aria-label={`${person.name}, home`}>
          <Mark />
          <span>{person.name}</span>
        </Link>
        {home && chapter && (
          <p className="now mono" aria-hidden="true">
            <b>{chapter.n}</b>
            <span>{chapter.label}</span>
          </p>
        )}
        <nav className="nav" aria-label="Primary">
          {navItems.map((n) => (
            <Link key={n.id} to={to(n.id)} aria-current={home && current === n.id ? 'true' : undefined}>
              {n.label}
            </Link>
          ))}
          <Link to={href({ name: 'playground' })}>Lab</Link>
          <a href={BASE + person.resume} target="_blank" rel="noopener">
            Résumé
          </a>
        </nav>
        <ExperienceSwitch />
        <button
          ref={btn}
          className="menu-btn mono"
          type="button"
          aria-expanded={open}
          aria-controls="drawer"
          onClick={() => setOpen(true)}
        >
          Menu
        </button>
      </div>
      {open && (
        <div className="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="Menu">
          <button className="menu-btn mono close" type="button" onClick={() => setOpen(false)} autoFocus>
            Close
          </button>
          <Link to={to('services')} onClick={() => setOpen(false)}>
            Services
          </Link>
          {chapters.map((c) => (
            <Link key={c.id} to={to(c.id)} onClick={() => setOpen(false)}>
              <span>{c.n}</span>
              {c.label}
            </Link>
          ))}
          <Link to={href({ name: 'playground' })} onClick={() => setOpen(false)}>
            <span>↗</span>Playground
          </Link>
          <a href={BASE + person.resume} target="_blank" rel="noopener">
            <span>PDF</span>Résumé
          </a>
        </div>
      )}
    </header>
  );
}

function ExperienceSwitch() {
  const q = useSyncExternalStore(qualityStore.subscribe, qualityStore.get, qualityStore.get);
  const classic = q.setting === 'off' || (q.ready && q.detected === 'off');
  return (
    <button
      type="button"
      className="btn experience-switch"
      aria-label="Classic mode"
      aria-pressed={classic}
      disabled={q.ready && q.detected === 'off'}
      onClick={() => qualityStore.set(classic ? 'auto' : 'off')}
    >
      {classic ? 'Classic' : 'Immersive'}
    </button>
  );
}

export function QualityControl() {
  const q = useSyncExternalStore(qualityStore.subscribe, qualityStore.get, qualityStore.get);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <label className="quality">
      <span>Graphics</span>
      <select
        value={q.setting}
        disabled={!mounted}
        onChange={(e) => qualityStore.set(e.target.value as Setting)}
        aria-describedby="quality-now"
      >
        <option value="auto">Auto</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
        <option value="off">Off (static)</option>
      </select>
      <span id="quality-now" className="mono">
        {mounted ? (q.tier === 'off' ? `static · ${q.reason.toLowerCase()}` : q.tier) : ''}
      </span>
    </label>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <span>© 2026 {person.name}</span>
        <Clock prefix="Socorro · " />
        <QualityControl />
        <a
          href="https://github.com/edrianqt/edrianqt.github.io/tree/v4-source"
          target="_blank"
          rel="noopener"
        >
          Source on GitHub ↗
        </a>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
