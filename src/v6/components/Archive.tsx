/**
 * Work index with one stable preview, plus the optional "Compare two projects" surface.
 * Pointer users may drag a print onto the comparison tray; every drag has a button alternative.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Study } from '../content/schema';
import { studyBySlug } from '../content/studies';
import { addCompare, removeCompare, swapCompare } from '../lib/archive';
import { MOTION } from '../lib/motion';
import { Link, paths, prefersReducedMotion } from '../lib/router';
import { Cover } from './Cover';

type CompareApi = {
  on: boolean;
  chosen: string[];
  set: (next: string[]) => void;
};

function PreviewCard({ s, compare }: { s: Study; compare?: CompareApi }) {
  return (
    <div className="pv-card">
      <div className="pv-print" data-drag-slug={compare?.on ? s.slug : undefined} title={compare?.on ? 'Drag onto the comparison tray' : undefined}>
        <Cover study={s} sizes="(min-width: 1100px) 34vw, 90vw" vtKey={`print-${s.slug}`} showTitle={false} />
      </div>
      <p className="pv-cat">
        {s.category} · {s.place}
      </p>
      <p className="pv-title">{s.title}</p>
      <p className="pv-role">{s.role[0]}</p>
      <p className="pv-credit">{s.credit}</p>
      <Link to={paths.study(s.slug)} className="arrow-link" data-vt-source={`print-${s.slug}`}>
        Open the {s.title} study
      </Link>
    </div>
  );
}

export function WorkIndex({ items, compare, label = 'Projects' }: { items: Study[]; compare?: CompareApi; label?: string }) {
  const [active, setActive] = useState<string>(items[0]?.slug ?? '');
  const [inline, setInline] = useState<string | null>(null);
  const [ask, setAsk] = useState<string | null>(null);
  useEffect(() => {
    if (!items.some((s) => s.slug === active) && items[0]) setActive(items[0].slug);
  }, [items, active]);
  const current = items.find((s) => s.slug === active) ?? items[0];

  const choose = (slug: string) => {
    if (!compare) return;
    if (compare.chosen.includes(slug)) compare.set(removeCompare(compare.chosen, slug));
    else if (compare.chosen.length < 2) compare.set(addCompare(compare.chosen, slug));
    else setAsk(slug);
  };

  return (
    <div className="wi">
      <ol className="wi-list" aria-label={label}>
        {items.map((s) => {
          const picked = compare?.chosen.includes(s.slug);
          return (
            <li key={s.slug} className={`wi-row${s.slug === current?.slug ? ' is-active' : ''}${picked ? ' is-picked' : ''}`} onPointerEnter={() => setActive(s.slug)}>
              <span className="wi-n" aria-hidden="true">
                {String(s.n).padStart(2, '0')}
              </span>
              <Link to={paths.study(s.slug)} className="wi-title" onFocus={() => setActive(s.slug)} data-vt-source={`print-${s.slug}`}>
                {s.title}
              </Link>
              <span className="wi-cat">{s.category}</span>
              <span className="wi-place">{s.place}</span>
              <span className="wi-actions">
                <button type="button" className="wi-peek" aria-expanded={inline === s.slug} onClick={() => setInline(inline === s.slug ? null : s.slug)}>
                  Preview<span className="sr-only"> {s.title}</span>
                </button>
                {compare?.on && (
                  <button type="button" className="wi-cmp" aria-pressed={!!picked} onClick={() => choose(s.slug)}>
                    {picked ? 'Chosen' : 'Compare'}
                    <span className="sr-only"> {s.title}</span>
                  </button>
                )}
              </span>
              {ask === s.slug && compare && (
                <span className="wi-ask" role="group" aria-label="Two projects are already chosen">
                  Replace
                  {compare.chosen.map((c, i) => (
                    <button
                      key={c}
                      type="button"
                      className="chip"
                      onClick={() => {
                        compare.set(addCompare(compare.chosen, s.slug, i as 0 | 1));
                        setAsk(null);
                      }}
                    >
                      {studyBySlug(c)?.title}
                    </button>
                  ))}
                  <button type="button" className="text-b" onClick={() => setAsk(null)}>
                    Keep both
                  </button>
                </span>
              )}
              {inline === s.slug && (
                <div className="wi-inline">
                  <PreviewCard s={s} compare={compare} />
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <aside className="wi-preview" aria-label="Preview">
        {current && <PreviewCard s={current} compare={compare} />}
      </aside>
    </div>
  );
}

/** Pointer drag of any [data-drag-slug] print onto the tray. Keyboard and touch use the buttons. */
export function useDragToTray(enabled: boolean, tray: React.RefObject<HTMLElement | null>, onDrop: (slug: string) => void) {
  useEffect(() => {
    if (!enabled) return;
    let ghost: HTMLElement | null = null;
    let slug = '';
    let start = { x: 0, y: 0 };
    let last = { x: 0, t: 0 };
    let id = -1;
    let over = false;
    const cleanup = () => {
      ghost?.remove();
      ghost = null;
      id = -1;
      tray.current?.classList.remove('is-over');
      document.body.classList.remove('is-dragging-print');
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-drag-slug]');
      if (!el) return;
      slug = el.dataset.dragSlug!;
      start = { x: e.clientX, y: e.clientY };
      id = e.pointerId;
      e.preventDefault();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      if (!ghost) {
        if (Math.hypot(e.clientX - start.x, e.clientY - start.y) < 6) return;
        const src = document.querySelector<HTMLElement>(`[data-drag-slug="${slug}"] .cover`);
        ghost = (src?.cloneNode(true) as HTMLElement) ?? document.createElement('div');
        ghost.classList.add('print-ghost');
        ghost.style.width = `${Math.min(220, src?.offsetWidth ?? 220)}px`;
        document.body.append(ghost);
        document.body.classList.add('is-dragging-print');
        last = { x: e.clientX, t: performance.now() };
      }
      const now = performance.now();
      const vx = (e.clientX - last.x) / Math.max(1, now - last.t);
      last = { x: e.clientX, t: now };
      const turn = prefersReducedMotion() ? 0 : Math.max(-8, Math.min(8, vx * 6));
      ghost.style.transform = `translate(${e.clientX - 40}px, ${e.clientY - 30}px) translateY(-4px) perspective(600px) rotateY(${turn}deg)`;
      const r = tray.current?.getBoundingClientRect();
      over = !!r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      tray.current?.classList.toggle('is-over', over);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const dropped = !!ghost && over;
      cleanup();
      if (dropped) onDrop(slug);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && ghost) cleanup();
    };
    document.addEventListener('pointerdown', down);
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
    document.addEventListener('pointercancel', cleanup);
    document.addEventListener('keydown', key);
    return () => {
      cleanup();
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      document.removeEventListener('pointercancel', cleanup);
      document.removeEventListener('keydown', key);
    };
  }, [enabled, tray, onDrop]);
}

const ROWS: { key: string; label: string; get: (s: Study) => string | undefined }[] = [
  { key: 'problem', label: 'The problem', get: (s) => s.problem },
  { key: 'role', label: 'My role', get: (s) => s.role.slice(0, 2).join('. ') + '.' },
  { key: 'decision', label: 'One frontend decision', get: (s) => s.compare.decision },
  { key: 'detail', label: 'One implementation detail', get: (s) => s.compare.detail },
  { key: 'outcome', label: 'Verified outcome', get: (s) => s.compare.outcome },
];

export function CompareTray({
  chosen,
  set,
  onClose,
  trayRef,
  status,
  onShare,
}: {
  chosen: string[];
  set: (n: string[]) => void;
  onClose: () => void;
  trayRef: React.RefObject<HTMLDivElement | null>;
  status: string;
  onShare: () => void;
}) {
  const a = chosen[0] ? studyBySlug(chosen[0]) : undefined;
  const b = chosen[1] ? studyBySlug(chosen[1]) : undefined;
  const tableRef = useRef<HTMLDivElement>(null);
  const prev = useRef(chosen.join());
  useEffect(() => {
    if (chosen.length === 2 && prev.current !== chosen.join()) {
      tableRef.current?.animate(
        [
          { opacity: 0, transform: 'translateY(10px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: prefersReducedMotion() ? 0 : MOTION.place.duration, easing: MOTION.place.easing },
      );
    }
    prev.current = chosen.join();
  }, [chosen]);
  const slot = (s: Study | undefined, i: number): ReactNode =>
    s ? (
      <div className="ct-slot is-full">
        <span className="ct-k">{i === 0 ? 'A' : 'B'}</span>
        <span className="ct-name">{s.title}</span>
        <button type="button" className="text-b" onClick={() => set(removeCompare(chosen, s.slug))}>
          Remove<span className="sr-only"> {s.title}</span>
        </button>
      </div>
    ) : (
      <div className="ct-slot">
        <span className="ct-k">{i === 0 ? 'A' : 'B'}</span>
        <span className="ct-empty">Choose a project with Compare, or drag a print here</span>
      </div>
    );
  return (
    <section className="ct" aria-labelledby="ct-h">
      <div className="ct-tray" ref={trayRef}>
        <h2 className="ct-h" id="ct-h">
          Compare two projects
        </h2>
        <div className="ct-slots">
          {slot(a, 0)}
          {slot(b, 1)}
        </div>
        <div className="ct-actions">
          <button type="button" className="chip" disabled={chosen.length < 2} onClick={() => set(swapCompare(chosen))}>
            Swap
          </button>
          <button type="button" className="chip" disabled={chosen.length < 2} onClick={onShare}>
            Copy link to this comparison
          </button>
          <button type="button" className="chip chip-quiet" onClick={onClose}>
            Close comparison
          </button>
          <span className="ct-status" role="status">
            {status}
          </span>
        </div>
      </div>
      {a && b && (
        <div className="cmp" ref={tableRef}>
          <div className="cmp-head" aria-hidden="true">
            <span />
            <span>{a.title}</span>
            <span>{b.title}</span>
          </div>
          {ROWS.map((r) => {
            const va = r.get(a);
            const vb = r.get(b);
            if (!va && !vb) return null;
            return (
              <section key={r.key} className="cmp-row">
                <h3>{r.label}</h3>
                <div className="cmp-cell">
                  <span className="cmp-who">{a.title}</span>
                  {va ?? <span className="muted">Not documented</span>}
                </div>
                <div className="cmp-cell">
                  <span className="cmp-who">{b.title}</span>
                  {vb ?? <span className="muted">Not documented</span>}
                </div>
              </section>
            );
          })}
          <div className="cmp-row cmp-links">
            <span />
            <Link to={paths.study(a.slug)} className="arrow-link">
              Open {a.title}
            </Link>
            <Link to={paths.study(b.slug)} className="arrow-link">
              Open {b.title}
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
