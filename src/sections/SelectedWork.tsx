import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { scrollState } from '../lib/scroll';
import { clientProjects, projects, repos } from '../data/projects';
import { Link, asset, href, useRouter } from '../lib/router';
import { qualityStore } from '../three/performance/quality';
import { galleryAccent } from '../data/gallery';
import { ChapterHead } from './Intro';

const N = projects.length;
const views = ['list', 'carousel', 'spatial'] as const;
export type GalleryView = (typeof views)[number];
export type CarouselSelection = { turn: number; setTurn: React.Dispatch<React.SetStateAction<number>> };

function ProjectCarousel({ turn, setTurn }: CarouselSelection) {
  const index = ((turn % N) + N) % N;
  const step = 360 / N;
  const { navigate } = useRouter();
  const viewport = useRef<HTMLDivElement>(null);
  const suppressClick = useRef(false);
  const move = (delta: number) => setTurn((current) => current + delta);
  const gesture = useRef<{
    id: number;
    startX: number;
    distancePerCard: number;
    lastX: number;
    lastTime: number;
    velocity: number;
    moved: boolean;
  } | null>(null);
  const [dragTurns, setDragTurns] = useState<number | null>(null);
  const previewTurn = turn + (dragTurns ?? 0);
  const previewIndex = ((Math.round(previewTurn) % N) + N) % N;
  const project = projects[previewIndex]!;

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>, commit: boolean) => {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    gesture.current = null;
    setDragTurns(null);
    const distance = drag.startX - event.clientX;
    suppressClick.current = drag.moved;
    if (commit && drag.moved && Math.abs(distance) >= 24) {
      const velocity = event.timeStamp - drag.lastTime < 100 ? drag.velocity : 0;
      const momentum = Math.max(-drag.distancePerCard, Math.min(drag.distancePerCard, velocity * 95));
      const steps = Math.round(Math.abs(distance + momentum) / drag.distancePerCard);
      move(Math.sign(distance) * Math.max(1, steps));
    }
  };

  return (
    <section
      className="wrap project-carousel"
      aria-label="Project carousel"
      onKeyDown={(event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        if (event.target instanceof Element && event.target.closest('.carousel-card'))
          viewport.current?.focus();
        move(event.key === 'ArrowLeft' ? -1 : 1);
      }}
    >
      <div
        ref={viewport}
        className="carousel-viewport"
        tabIndex={0}
        role="group"
        aria-label="Project cards"
        aria-describedby="carousel-hint"
        data-dragging={dragTurns !== null}
        onKeyDown={(event) => {
          if (event.target === event.currentTarget && event.key === 'Enter') {
            navigate(href({ name: 'work', slug: projects[index]!.slug }));
          }
        }}
        onPointerDown={(event) => {
          if (gesture.current || !event.isPrimary || event.button !== 0) return;
          suppressClick.current = false;
          gesture.current = {
            id: event.pointerId,
            startX: event.clientX,
            lastX: event.clientX,
            lastTime: event.timeStamp,
            velocity: 0,
            moved: false,
            distancePerCard: Math.max(100, Math.min(240, event.currentTarget.clientWidth / 2)),
          };
        }}
        onPointerMove={(event) => {
          if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
            const stage = event.currentTarget;
            const { left, top, width, height } = stage.getBoundingClientRect();
            stage.style.setProperty('--tilt-x', (0.5 - (event.clientY - top) / height) * 10 + 'deg');
            stage.style.setProperty('--tilt-y', ((event.clientX - left) / width - 0.5) * 10 + 'deg');
          }
          const drag = gesture.current;
          if (drag?.id !== event.pointerId) return;
          const distance = drag.startX - event.clientX;
          if (!drag.moved && Math.abs(distance) < 6) return;
          if (!drag.moved) {
            drag.moved = true;
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          drag.velocity = (drag.lastX - event.clientX) / Math.max(8, event.timeStamp - drag.lastTime);
          drag.lastX = event.clientX;
          drag.lastTime = event.timeStamp;
          setDragTurns(distance / drag.distancePerCard);
        }}
        onPointerUp={(event) => finishDrag(event, true)}
        onPointerLeave={(event) => {
          event.currentTarget.style.removeProperty('--tilt-x');
          event.currentTarget.style.removeProperty('--tilt-y');
          if (!gesture.current?.moved) finishDrag(event, false);
        }}
        onPointerCancel={(event) => finishDrag(event, false)}
        onLostPointerCapture={(event) => {
          if (event.target === event.currentTarget) finishDrag(event, false);
        }}
      >
        <div
          className="carousel-ring"
          style={{ '--spin': -previewTurn * step + 'deg' } as React.CSSProperties}
        >
          {projects.map((item, i) => (
            <button
              key={item.slug}
              type="button"
              className="carousel-card"
              aria-label={i === index ? 'Open ' + item.title : 'Select ' + item.title}
              aria-current={i === index ? 'true' : undefined}
              data-front={i === previewIndex}
              tabIndex={i === index ? 0 : -1}
              onClick={(event) => {
                if (event.detail && suppressClick.current) return;
                if (i === index) navigate(href({ name: 'work', slug: item.slug }));
                else move(((((i - index + N * 2) % N) + Math.floor(N / 2)) % N) - Math.floor(N / 2));
              }}
              style={{ transform: 'rotateY(' + i * step + 'deg) translateZ(var(--radius))' }}
            >
              <img
                src={asset(item.image + '.webp')}
                alt=""
                width={1200}
                height={750}
                draggable={false}
                decoding="async"
              />
              <span>{item.title}</span>
            </button>
          ))}
        </div>
      </div>
      <p id="carousel-hint" className="carousel-hint mono soft">
        Drag, swipe, or use arrow keys to rotate
      </p>
      <div className="carousel-caption">
        <div aria-live={dragTurns === null ? 'polite' : 'off'} aria-atomic="true">
          <p className="mono soft">
            {previewIndex + 1} / {N} · {project.category}
          </p>
          <h3>{project.title}</h3>
          <p className="mono soft">{project.stack.join(' · ')}</p>
        </div>
        <div className="carousel-actions" role="group" aria-label="Carousel controls">
          <button className="round" type="button" aria-label="Previous project" onClick={() => move(-1)}>
            &#8592;
          </button>
          <button className="round" type="button" aria-label="Next project" onClick={() => move(1)}>
            &#8594;
          </button>
          <Link className="btn primary" to={href({ name: 'work', slug: projects[index]!.slug })}>
            Open case study
          </Link>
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

export function SelectedWork({
  view,
  setView,
  turn,
  setTurn,
}: CarouselSelection & { view: GalleryView; setView: (view: GalleryView) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<(typeof projects)[number] | null>(null);
  const [previewVisible, setPreviewVisible] = useState(false);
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

  const onKey = (event: React.KeyboardEvent<HTMLDivElement>, index: number) => {
    const targets: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      Home: 0,
      End: N - 1,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(N - 1, target));
    event.currentTarget.querySelectorAll('button')[next]?.focus({ preventScroll: true });
    goTo(next);
  };

  return (
    <section id="work" className="chapter selected-work" aria-labelledby="work-h">
      <div className="wrap">
        <ChapterHead
          n="02"
          id="work-h"
          title="Selected work"
          lede="Interactive websites, client builds, and applications."
        />
        <div className="work-toolbar">
          <div className="gallery-views" role="group" aria-label="Project view">
            {views.map((value) => (
              <button
                key={value}
                className="btn"
                type="button"
                aria-pressed={view === value}
                disabled={value === 'spatial' && tier === 'off'}
                onClick={() => setView(value)}
              >
                {value}
              </button>
            ))}
          </div>
          {view !== 'list' && (
            <a className="work-index-link" href="#work-list">
              Browse project index <span aria-hidden="true">↓</span>
            </a>
          )}
          <a className="work-index-link" href="#ongoing-projects">
            Ongoing projects <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>

      {view === 'carousel' && <ProjectCarousel turn={turn} setTurn={setTurn} />}
      {spatial && (
        <div id="work-track" className="work-track" ref={track} style={{ ['--n' as string]: N }}>
          <div className="work-sticky">
            <div className="wrap work-top">
              <div className="work-info" key={p.slug} style={{ '--project-accent': galleryAccent(p.slug) } as CSSProperties}>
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
                    <Link className="btn primary" to={href({ name: 'work', slug: p.slug })} aria-label={`Open ${p.title} case study`}>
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
              <div
                className="ticks spatial-stations"
                role="group"
                aria-label="Choose a project"
                onKeyDown={(event) => {
                  const buttons = Array.from(event.currentTarget.querySelectorAll('button'));
                  const index = buttons.indexOf(event.target as HTMLButtonElement);
                  if (index >= 0) onKey(event, index);
                }}
              >
                {projects.map((q, i) => (
                  <button
                    key={q.slug}
                    type="button"
                    aria-label={q.title}
                    aria-current={i === active ? 'true' : undefined}
                    title={q.title}
                    style={{ '--project-accent': galleryAccent(q.slug) } as CSSProperties}
                    onClick={() => goTo(i)}
                  >
                    <img src={asset(q.image + '-tex.webp')} alt="" width={320} height={200} loading="lazy" decoding="async" />
                    <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  </button>
                ))}
              </div>
              <div className="work-step-controls">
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
        <div className="wrap work-index" style={{ paddingTop: spatial ? 'clamp(48px, 6vw, 88px)' : 0 }}>
          <h3 id="work-list-h">Project index</h3>
          <ol
            className="work-list"
            id="work-list"
            aria-labelledby="work-list-h"
            onPointerMove={(event) => {
              event.currentTarget.style.setProperty('--preview-x', event.clientX + 'px');
              event.currentTarget.style.setProperty('--preview-y', event.clientY + 'px');
            }}
            onPointerLeave={() => setPreviewVisible(false)}
            style={{ listStyle: 'none', padding: 0, margin: 0 }}
          >
            {projects.map((q) => (
              <li key={q.slug}>
                <Link
                  className="work-row"
                  to={href({ name: 'work', slug: q.slug })}
                  onPointerEnter={(event) => {
                    if (
                      event.pointerType !== 'touch' &&
                      matchMedia('(any-hover: hover) and (any-pointer: fine)').matches
                    ) {
                      setPreview(q);
                      setPreviewVisible(true);
                    }
                  }}
                >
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
                  <span className="work-arrow" aria-hidden="true">
                    ↗
                  </span>
                </Link>
              </li>
            ))}
            {preview && (
              <li className="work-preview" data-visible={previewVisible} aria-hidden="true">
                <img src={asset(preview.image + '.webp')} alt="" width={1200} height={750} />
                <span>View</span>
              </li>
            )}
          </ol>
        </div>
        <div className="wrap" style={{ paddingBottom: 'clamp(96px, 14vw, 200px)' }}>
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
