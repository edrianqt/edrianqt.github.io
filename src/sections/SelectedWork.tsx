import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { scrollState } from '../lib/scroll';
import { clientProjects, projects, repos } from '../data/projects';
import { Link, asset, href } from '../lib/router';
import { qualityStore } from '../three/performance/quality';
import { ChapterHead } from './Intro';

const N = projects.length;
const views = ['list', 'carousel', 'spatial'] as const;
export type GalleryView = (typeof views)[number];
export type CarouselSelection = { turn: number; setTurn: React.Dispatch<React.SetStateAction<number>> };

function ProjectCarousel({ turn, setTurn }: CarouselSelection) {
  const index = ((turn % N) + N) % N;
  const project = projects[index]!;
  const step = 360 / N;
  const move = (delta: number) => setTurn((current) => current + delta);
  const gesture = useRef<{ id: number; startX: number; distancePerCard: number } | null>(null);
  const [dragTurns, setDragTurns] = useState<number | null>(null);

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>, commit: boolean) => {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    gesture.current = null;
    setDragTurns(null);
    const distance = drag.startX - event.clientX;
    if (commit && Math.abs(distance) >= 24) {
      move(Math.sign(distance) * Math.max(1, Math.round(Math.abs(distance) / drag.distancePerCard)));
    }
  };

  return (
    <section className="wrap project-carousel" aria-label="Project carousel">
      <div
        className="carousel-viewport"
        aria-hidden="true"
        data-dragging={dragTurns !== null}
        onPointerDown={(event) => {
          if (gesture.current || !event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          gesture.current = {
            id: event.pointerId,
            startX: event.clientX,
            distancePerCard: Math.max(100, Math.min(240, event.currentTarget.clientWidth / 2)),
          };
          setDragTurns(0);
        }}
        onPointerMove={(event) => {
          const drag = gesture.current;
          if (drag?.id === event.pointerId) setDragTurns((drag.startX - event.clientX) / drag.distancePerCard);
        }}
        onPointerUp={(event) => finishDrag(event, true)}
        onPointerCancel={(event) => finishDrag(event, false)}
        onLostPointerCapture={(event) => finishDrag(event, false)}
      >
        <div className="carousel-ring" style={{ transform: 'translateZ(calc(-1 * var(--radius))) rotateY(' + (-(turn + (dragTurns ?? 0)) * step) + 'deg)' }}>
          {projects.map((item, i) => (
            <img key={item.slug} src={asset(item.image + '.webp')} alt="" width={1200} height={750} draggable={false}
              decoding="async" style={{ transform: 'rotateY(' + (i * step) + 'deg) translateZ(var(--radius))' }} />
          ))}
        </div>
      </div>
      <p className="carousel-hint mono soft">Drag or swipe to rotate</p>
      <div className="carousel-caption">
        <div aria-live="polite" aria-atomic="true">
          <p className="mono soft">{index + 1} / {N} · {project.category}</p>
          <h3>{project.title}</h3>
        </div>
        <div className="carousel-actions" role="group" aria-label="Carousel controls" onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          move(e.key === 'ArrowLeft' ? -1 : 1);
        }}>
          <button className="round" type="button" aria-label="Previous project" onClick={() => move(-1)}>&#8592;</button>
          <button className="round" type="button" aria-label="Next project" onClick={() => move(1)}>&#8594;</button>
          <Link className="btn primary" to={href({ name: 'work', slug: project.slug })}>Open case study</Link>
        </div>
      </div>
    </section>
  );
}

/** Index of the project in view, from native scroll position. Updates React only on change. */
function useActiveIndex(track: React.RefObject<HTMLDivElement | null>, spatial: boolean) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!spatial) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = track.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = Math.max(1, r.height - scrollState.vh);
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
  }, [track, spatial]);
  return i;
}

export function SelectedWork({ view, setView, turn, setTurn }: CarouselSelection & { view: GalleryView; setView: (view: GalleryView) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<(typeof projects)[number] | null>(null);
  const { tier } = useSyncExternalStore(qualityStore.subscribe, qualityStore.get, qualityStore.get);
  const spatial = view === 'spatial';
  const active = useActiveIndex(track, spatial);
  const p = projects[active]!;

  /** One programmatic scroll per explicit user action; native scrolling does the rest. */
  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + scrollY;
    const span = el.offsetHeight - scrollState.vh;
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
          lede={`Six case studies, each built for a real business, town or team, and ${clientProjects.length} more client sites below.`}
        />
        <div className="gallery-views" role="group" aria-label="Project view">
          {views.map((value) => (
            <button key={value} className="btn" type="button" aria-pressed={view === value}
              disabled={value === 'spatial' && tier === 'off'} onClick={() => setView(value)}>{value}</button>
          ))}
        </div>
      </div>

      {view === 'carousel' && <ProjectCarousel turn={turn} setTurn={setTurn} />}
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
                  Project index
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
          <h3 id="work-list-h">
            Project index
          </h3>
          <ol
            className="work-list"
            id="work-list"
            aria-labelledby="work-list-h"
            onPointerMove={(event) => {
              event.currentTarget.style.setProperty('--preview-x', event.clientX + 'px');
              event.currentTarget.style.setProperty('--preview-y', event.clientY + 'px');
            }}
            onPointerLeave={() => setPreview(null)}
            style={{ listStyle: 'none', padding: 0, margin: 0 }}
          >
            {projects.map((q, i) => (
              <li key={q.slug}>
                <Link
                  className="work-row"
                  to={href({ name: 'work', slug: q.slug })}
                  onPointerEnter={(event) => {
                    if (event.pointerType !== 'touch' && matchMedia('(any-hover: hover) and (any-pointer: fine)').matches) {
                      setPreview(q);
                    }
                  }}
                  onFocus={() => setPreview(q)}
                  onBlur={() => setPreview(null)}
                >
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
            {preview && (
              <li className="work-preview" aria-hidden="true">
                <img src={asset(preview.image + '.webp')} alt="" width={1200} height={750} />
                <span>View</span>
              </li>
            )}
          </ol>

          <div className="clients" id="clients">
            <div className="clients-head">
              <h3>More client sites</h3>
              <p className="soft">
                {clientProjects.length} more live websites I built for businesses in the U.S. and the
                Philippines, each with a case study.
              </p>
            </div>
            <ul className="client-grid">
              {clientProjects.map((c, i) => (
                <li key={c.slug}>
                  <Link to={href({ name: 'work', slug: c.slug })} className="client">
                    <span className="shot">
                      <picture>
                        <source srcSet={asset(c.image + '.webp')} type="image/webp" />
                        <img
                          src={asset(c.image + '.jpg')}
                          alt={`${c.title} homepage`}
                          width={1200}
                          height={750}
                          loading="lazy"
                          decoding="async"
                        />
                      </picture>
                    </span>
                    <span className="meta">
                      <span className="mono lime">{String(projects.length + i + 1).padStart(2, '0')}</span>
                      <b>{c.title}</b>
                      <span className="soft">{c.category}</span>
                      <span className="mono soft">
                        {c.place} · {c.stack.slice(0, 2).join(', ')}
                      </span>
                      <span className="mono dom">Case study →</span>
                    </span>
                  </Link>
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
