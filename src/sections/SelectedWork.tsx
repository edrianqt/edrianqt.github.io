import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { clientSites, projects, repos } from '../data/projects';
import { Link, asset, href } from '../lib/router';
import { qualityStore } from '../three/performance/quality';
import { ChapterHead } from './Intro';

const N = projects.length;

/** Index of the project in view, from native scroll position. Updates React only on change. */
function useActiveIndex(track: React.RefObject<HTMLDivElement | null>) {
  const [i, setI] = useState(0);
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = track.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = Math.max(1, r.height - document.documentElement.clientHeight);
      const p = Math.min(1, Math.max(0, -r.top / span));
      const next = Math.round(p * (N - 1));
      setI((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    addEventListener('scroll', onScroll, { passive: true });
    return () => {
      removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [track]);
  return i;
}

export function SelectedWork() {
  const track = useRef<HTMLDivElement>(null);
  const active = useActiveIndex(track);
  const { tier, ready } = useSyncExternalStore(qualityStore.subscribe, qualityStore.get, qualityStore.get);
  const spatial = ready && tier !== 'off';
  const p = projects[active]!;

  /** One programmatic scroll per explicit user action; native scrolling does the rest. */
  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + scrollY;
    const span = el.offsetHeight - document.documentElement.clientHeight;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({
      top: top + (span * Math.max(0, Math.min(N - 1, i))) / (N - 1) + 2,
      behavior: reduce ? 'auto' : 'smooth',
    });
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      goTo(active + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      goTo(active - 1);
    }
  };

  return (
    <section id="work" className="chapter" aria-labelledby="work-h" style={{ paddingBottom: 0 }}>
      <div className="wrap">
        <ChapterHead
          n="03"
          id="work-h"
          title="Selected work"
          lede={`Six case studies, each built for a real business, town or team, and ${clientSites.length} more client sites below. Keep scrolling to fly past the case studies, or jump to the list.`}
        />
      </div>

      {spatial && (
        <div id="work-track" className="work-track" ref={track} style={{ ['--n' as string]: N }}>
          <div className="work-sticky">
            <div className="wrap work-top">
              <div className="work-info" key={p.slug}>
                <p className="count mono">
                  <span className="lime">{String(active + 1).padStart(2, '0')}</span>
                  <span className="soft">/ {String(N).padStart(2, '0')}</span>
                </p>
                <div className="work-swap">
                  <h3>{p.title}</h3>
                  <p className="cat">{p.category}</p>
                  <p className="stack mono soft">{p.stack.join(' · ')}</p>
                  <p className="status mono">{p.status}</p>
                  <div className="work-actions">
                    <Link className="btn primary" to={href({ name: 'work', slug: p.slug })}>
                      Open case study <span className="arrow">→</span>
                    </Link>
                    {p.live && (
                      <a className="btn" href={p.live.href} target="_blank" rel="noopener">
                        Visit {p.live.label} ↗
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="wrap work-bottom">
              <div className="ticks" role="group" aria-label="Choose a project" onKeyDown={onKey}>
                {projects.map((q, i) => (
                  <button
                    key={q.slug}
                    type="button"
                    aria-current={i === active ? 'true' : undefined}
                    onClick={() => goTo(i)}
                  >
                    <span>{String(i + 1).padStart(2, '0')}</span>
                    <span className="sr-only">{q.title}</span>
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="round"
                  type="button"
                  aria-label="Previous project"
                  onClick={() => goTo(active - 1)}
                  disabled={active === 0}
                >
                  ←
                </button>
                <button
                  className="round"
                  type="button"
                  aria-label="Next project"
                  onClick={() => goTo(active + 1)}
                  disabled={active === N - 1}
                >
                  →
                </button>
                <a className="btn" href="#work-list">
                  List view
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="work-after">
        <div
          className="wrap"
          style={{
            paddingTop: spatial ? 'clamp(48px, 6vw, 88px)' : 0,
            paddingBottom: 'clamp(96px, 14vw, 200px)',
          }}
        >
          <h3 className="sr-only" id="work-list-h">
            All projects
          </h3>
          <ol
            className="work-list"
            id="work-list"
            aria-labelledby="work-list-h"
            style={{ listStyle: 'none', padding: 0, margin: 0 }}
          >
            {projects.map((q, i) => (
              <li key={q.slug}>
                <Link className="work-row" to={href({ name: 'work', slug: q.slug })}>
                  <span className="mono soft">{String(i + 1).padStart(2, '0')}</span>
                  <b>{q.title}</b>
                  <span className="c3 soft">{q.category}</span>
                  <span className="c4 mono soft">{q.stack.slice(0, 3).join(' · ')}</span>
                  <picture>
                    <source srcSet={asset(q.image + '.webp')} type="image/webp" />
                    <img
                      src={asset(q.image + '.jpg')}
                      alt=""
                      width={1200}
                      height={750}
                      loading="lazy"
                      decoding="async"
                    />
                  </picture>
                </Link>
              </li>
            ))}
          </ol>

          <div className="clients" id="clients">
            <div className="clients-head">
              <h3>More client sites</h3>
              <p className="soft">
                {clientSites.length} more live websites I built for businesses in the U.S. and the
                Philippines. Each opens the live site.
              </p>
            </div>
            <ul className="client-grid">
              {clientSites.map((c, i) => (
                <li key={c.slug}>
                  <a href={c.url} target="_blank" rel="noopener" className="client">
                    <span className="shot">
                      {c.image ? (
                        <picture>
                          <source srcSet={asset(c.image + '.webp')} type="image/webp" />
                          <img
                            src={asset(c.image + '.jpg')}
                            alt={`${c.name} homepage`}
                            width={1200}
                            height={750}
                            loading="lazy"
                            decoding="async"
                          />
                        </picture>
                      ) : (
                        <span className="no-shot" aria-hidden="true">
                          <b>{c.domain}</b>
                        </span>
                      )}
                    </span>
                    <span className="meta">
                      <span className="mono lime">{String(projects.length + i + 1).padStart(2, '0')}</span>
                      <b>{c.name}</b>
                      <span className="soft">{c.industry}</span>
                      <span className="mono soft">
                        {c.place}
                        {c.platform.length > 0 && ` · ${c.platform.join(', ')}`}
                      </span>
                      <span className="mono dom">{c.domain} ↗</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="archive">
            <h3>Code archive</h3>
            <p className="soft" style={{ maxWidth: '60ch', marginBottom: 20 }}>
              Public repositories, linked to the source. Rebuilds and practice projects included, each
              labelled as what it is.
            </p>
            <ul>
              {repos.map((r) => (
                <li key={r.name}>
                  <a href={r.href} target="_blank" rel="noopener">
                    <span className="nm">{r.name} ↗</span>
                    <span>{r.what}</span>
                    <span className="mono soft">{r.stack.join(' · ')}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
