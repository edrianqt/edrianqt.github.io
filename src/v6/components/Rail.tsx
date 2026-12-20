/**
 * Selected work as a colonnade of prints. It is a native horizontal scroller (touch, trackpad,
 * keyboard and the arrow buttons all work); each print turns toward the centre in 3D according to
 * its distance from it. Mouse users can also drag the rail. Simple view lays it flat as a grid.
 */
import { useEffect, useRef } from 'react';
import type { Study } from '../content/schema';
import { Link, paths } from '../lib/router';
import { Cover } from './Cover';

export function Rail({ items }: { items: Study[] }) {
  const track = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const layout = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const mid = r.left + r.width / 2;
      for (const li of el.children as HTMLCollectionOf<HTMLElement>) {
        const b = li.getBoundingClientRect();
        const raw = (b.left + b.width / 2 - mid) / (r.width / 2);
        // Prints well outside the viewport stay flat: projecting them through the perspective would
        // only stretch invisible boxes across their neighbours.
        const o = Math.abs(raw) > 1.45 ? 0 : raw;
        li.style.setProperty('--o', o.toFixed(3));
        li.style.setProperty('--a', Math.abs(o).toFixed(3));
        // Nearer prints paint over farther ones, never the other way round.
        li.style.zIndex = String(100 - Math.round(Math.abs(o) * 40));
      }
    };
    const req = () => {
      if (!raf) raf = requestAnimationFrame(layout);
    };
    layout();
    el.addEventListener('scroll', req, { passive: true });
    const ro = new ResizeObserver(req);
    ro.observe(el);

    // Mouse drag to scroll, with click suppression after a real drag.
    let down = false;
    let moved = 0;
    let sx = 0;
    let sl = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true;
      moved = 0;
      sx = e.clientX;
      sl = el.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      moved = Math.abs(e.clientX - sx);
      if (moved > 4) {
        el.classList.add('is-dragging');
        el.scrollLeft = sl - (e.clientX - sx);
      }
    };
    const onUp = () => {
      down = false;
      el.classList.remove('is-dragging');
    };
    const onClick = (e: MouseEvent) => {
      if (moved > 6) {
        e.preventDefault();
        e.stopPropagation();
        moved = 0;
      }
    };
    // Pointer tilt and sheen on the print under the cursor.
    const onHover = (e: PointerEvent) => {
      const print = (e.target as HTMLElement).closest<HTMLElement>('.rail-print');
      if (!print || e.pointerType !== 'mouse') return;
      const b = print.getBoundingClientRect();
      print.style.setProperty('--tx', (((e.clientX - b.left) / b.width) * 2 - 1).toFixed(3));
      print.style.setProperty('--ty', (((e.clientY - b.top) / b.height) * 2 - 1).toFixed(3));
    };
    const onLeave = (e: PointerEvent) => {
      const print = (e.target as HTMLElement).closest<HTMLElement>('.rail-print');
      print?.style.removeProperty('--tx');
      print?.style.removeProperty('--ty');
    };
    el.addEventListener('pointermove', onHover);
    el.addEventListener('pointerout', onLeave);
    el.addEventListener('pointerdown', onDown);
    addEventListener('pointermove', onMove);
    addEventListener('pointerup', onUp);
    el.addEventListener('click', onClick, true);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener('scroll', req);
      el.removeEventListener('pointermove', onHover);
      el.removeEventListener('pointerout', onLeave);
      el.removeEventListener('pointerdown', onDown);
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerup', onUp);
      el.removeEventListener('click', onClick, true);
    };
  }, []);

  const step = (dir: number) => {
    const el = track.current;
    if (!el) return;
    const first = el.children[0] as HTMLElement | undefined;
    el.scrollBy({ left: dir * (first?.offsetWidth ?? 300) * 1.1, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  return (
    <div className="rail">
      <ul className="rail-track" ref={track} tabIndex={0} aria-label="Selected work, scroll sideways">
        {items.map((s) => (
          <li key={s.slug} className={`rail-item${s.flagship ? ' is-flagship' : ''}`}>
            <Link to={paths.study(s.slug)} className="rail-link" data-vt-source={`rail-${s.slug}`}>
              <span className="rail-print">
                <Cover study={s} sizes="(min-width: 900px) 34vw, 78vw" vtKey={`rail-${s.slug}`} showTitle={false} />
              </span>
              <span className="rail-meta">
                <span className="rail-n">{String(s.n).padStart(2, '0')}</span>
                <span className="rail-title">{s.title}</span>
                <span className="rail-cat">
                  {s.category}
                  {s.demo ? ' · working demo' : ''}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="rail-nav">
        <button type="button" className="chip" onClick={() => step(-1)}>
          Previous
        </button>
        <button type="button" className="chip" onClick={() => step(1)}>
          Next
        </button>
        <Link to={paths.work} className="arrow-link">
          Filter all fifteen, or compare two
        </Link>
      </div>
    </div>
  );
}
