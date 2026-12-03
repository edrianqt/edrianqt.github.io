import { useEffect, useMemo, useRef, useState } from 'react';
import { projectBySlug, repos } from '../data/projects';
import { categories, techs, type Category, type Tech } from '../data/skills';
import { Link, href } from '../lib/router';
import { ChapterHead } from './Intro';

type Placed = Tech & { x: number; y: number; z: number };

/** Lay categories out on a ring and their technologies around each cluster centre. Deterministic. */
function place(): { stars: Placed[]; centres: Record<Category, { x: number; y: number; z: number }> } {
  // Two staggered rows of clusters, each cluster a short column of stars at its own depth.
  const slots = [
    [-0.36, -0.2],
    [-0.12, -0.25],
    [0.12, -0.17],
    [0.36, -0.25],
    [-0.24, 0.27],
    [0, 0.25],
    [0.24, 0.27],
  ] as const;
  const centres = {} as Record<Category, { x: number; y: number; z: number }>;
  const size = (c: Category) => techs.filter((t) => t.category === c).length;
  categories.forEach((c, i) => {
    const [x, y] = slots[i % slots.length]!;
    centres[c.id] = { x, y, z: [30, -40, 60, -20, 45, -60, 15][i] ?? 0 };
  });
  const counts: Partial<Record<Category, number>> = {};
  const stars = techs.map((t) => {
    const k = (counts[t.category] = (counts[t.category] ?? 0) + 1) - 1;
    const c = centres[t.category];
    const n = size(t.category);
    return {
      ...t,
      x: c.x + Math.sin(k * 2.1) * 0.025,
      y: c.y + (k - (n - 1) / 2) * 0.056,
      z: c.z + Math.sin(k * 1.7) * 20,
    };
  });
  return { stars, centres };
}

const label = (slug: string) =>
  projectBySlug(slug)?.title ?? repos.find((r) => r.name === slug)?.name ?? slug;

export function Capabilities() {
  const { stars, centres } = useMemo(place, []);
  const size = (c: Category) => techs.filter((t) => t.category === c).length;
  const [cat, setCat] = useState<Category | 'All'>('All');
  const [sel, setSel] = useState<string>('Three.js');
  const tech = techs.find((t) => t.name === sel)!;
  const sky = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);

  // Pointer-driven rotation of the constellation (transform only; no layout reads per frame).
  useEffect(() => {
    const el = box.current;
    const s = sky.current;
    if (!el || !s || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let tx = 0,
      ty = 0,
      cx = 0,
      cy = 0,
      raf = 0,
      running = false;
    const loop = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      s.style.transform = `rotateX(${cy.toFixed(2)}deg) rotateY(${cx.toFixed(2)}deg)`;
      raf =
        Math.abs(tx - cx) + Math.abs(ty - cy) > 0.01 ? requestAnimationFrame(loop) : ((running = false), 0);
    };
    const kick = () => {
      if (!running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const r = el.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 22;
      ty = -((e.clientY - r.top) / r.height - 0.5) * 16;
      kick();
    };
    const leave = () => {
      tx = ty = 0;
      kick();
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, []);

  const pos = (x: number, y: number) => ({ left: `${(x + 0.5) * 100}%`, top: `${(y + 0.5) * 100}%` });
  const selStar = stars.find((s) => s.name === sel)!;

  return (
    <section id="capabilities" className="chapter" aria-labelledby="cap-h">
      <div className="wrap">
        <ChapterHead
          n="05"
          id="cap-h"
          title="Capabilities"
          lede="No skill bars. Each technology links to the projects where it was actually used. Pick one."
        />
        <div className="cap">
          <div className="cats" role="group" aria-label="Filter by category">
            {(['All', ...categories.map((c) => c.id)] as const).map((c) => (
              <button
                key={c}
                type="button"
                className="chip"
                aria-pressed={cat === c}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="constellation" ref={box}>
            <div className="sky" ref={sky}>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                {stars
                  .filter((s) => s.category === selStar.category)
                  .map((s, i, arr) => {
                    const nx = arr[i + 1];
                    if (!nx) return null;
                    const hot = s.name === sel || nx.name === sel;
                    return (
                      <line
                        key={s.name}
                        x1={(s.x + 0.5) * 100}
                        y1={(s.y + 0.5) * 100}
                        x2={(nx.x + 0.5) * 100}
                        y2={(nx.y + 0.5) * 100}
                        stroke={hot ? '#BAFF66' : '#3a414c'}
                        strokeWidth={1}
                        vectorEffect="non-scaling-stroke"
                      />
                    );
                  })}
              </svg>
              {categories.map((c) => (
                <span
                  key={c.id}
                  className="cluster-label"
                  style={{
                    ...pos(centres[c.id].x, centres[c.id].y - ((size(c.id) - 1) / 2) * 0.056 - 0.048),
                    transform: `translate(-50%,-50%) translateZ(${centres[c.id].z}px)`,
                  }}
                  aria-hidden="true"
                >
                  {c.id}
                </span>
              ))}
              {stars.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  className={'star' + (cat !== 'All' && s.category !== cat ? ' dim' : '')}
                  style={{ ...pos(s.x, s.y), transform: `translate(-50%,-50%) translateZ(${s.z}px)` }}
                  aria-pressed={s.name === sel}
                  onClick={() => setSel(s.name)}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div className="tech-panel" aria-live="polite">
            <p className="mono lime">{tech.category}</p>
            <h3>{tech.name}</h3>
            <p>{tech.practice}</p>
            {tech.used.length > 0 ? (
              <ul aria-label={`Where ${tech.name} was used`}>
                {tech.used.map((u) => {
                  const p = projectBySlug(u);
                  const r = repos.find((x) => x.name === u);
                  return (
                    <li key={u}>
                      {p ? (
                        <Link to={href({ name: 'work', slug: p.slug })}>
                          <span>{p.title}</span>
                          <span className="mono soft">Case study →</span>
                        </Link>
                      ) : r ? (
                        <a href={r.href} target="_blank" rel="noopener">
                          <span>{r.name}</span>
                          <span className="mono soft">Repository ↗</span>
                        </a>
                      ) : (
                        <span>{label(u)}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mono soft" style={{ fontSize: 13 }}>
                From his résumé; no public project to link yet.
              </p>
            )}
          </div>

          <details className="tech-list">
            <summary className="mono">Show every technology as a list</summary>
            <dl>
              {techs.map((t) => (
                <div key={t.name} style={{ display: 'contents' }}>
                  <dt>{t.name}</dt>
                  <dd>
                    {t.category}. {t.practice}
                  </dd>
                </div>
              ))}
            </dl>
          </details>
        </div>
      </div>
    </section>
  );
}
