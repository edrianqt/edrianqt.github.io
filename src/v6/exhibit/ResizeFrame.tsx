/**
 * The resize instrument: a live interface in a bounded frame with a cobalt grip on its right edge.
 *
 * - The grip is a slider (role="slider"): pointer drag is 1:1, keys move it (Arrows, Shift+Arrows,
 *   Page Up/Down, Home, End), Escape cancels a drag. Presets and Reset are ordinary buttons.
 * - During a drag the width is written to a CSS variable once per animation frame; React is not
 *   re-rendered per frame. Container queries inside the frame do the layout work.
 * - The layout tier is measured from the frame's real content width (ResizeObserver). Crossing a
 *   tier is reported to the parent, which writes the change note.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { prefersReducedMotion } from '../lib/router';
import { MOTION } from '../lib/motion';
import { worldPulse } from '../hero/World';

export type Tier = { id: string; label: string; min: number };
/** width(max) returns the target width, or null when this layout cannot fit the available space. */
export type Preset = { tier: string; label: (max: number) => string; width: (max: number) => number | null };

type Props = {
  id: string;
  label: string;
  tiers: Tier[];
  presets: Preset[];
  minWidth: number;
  /** Width to restore; 'max' follows the available width. */
  width: number | 'max';
  onWidth: (w: number | 'max') => void;
  onTier: (from: string | null, to: string, via: 'pointer' | 'key' | 'preset' | 'resize') => void;
  children: ReactNode;
  /** Shown when a preset tier cannot fit (phones): opens a labelled reference capture. */
  onReference?: (tier: string) => void;
};

const GRIP = 26; // px reserved to the right of the frame for the grip

export const tierFor = (tiers: Tier[], w: number) => [...tiers].reverse().find((t) => w >= t.min) ?? tiers[0]!;

export function ResizeFrame({ id, label, tiers, presets, minWidth, width, onWidth, onTier, children, onReference }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const gripRef = useRef<HTMLDivElement>(null);
  const [max, setMax] = useState(0); // 0 until measured (prerender shows the full width)
  const [tier, setTier] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const live = useRef({ w: width as number | 'max', raf: 0, pending: null as number | null, startX: 0, startW: 0, pointer: -1, via: 'resize' as 'pointer' | 'key' | 'preset' | 'resize', tween: 0 });
  const tierRef = useRef<string | null>(null);

  const resolved = useCallback((w: number | 'max', m = max) => (w === 'max' ? m : Math.max(minWidth, Math.min(m, w))), [max, minWidth]);

  const write = useCallback(
    (w: number) => {
      const f = frameRef.current;
      if (!f) return;
      f.style.setProperty('--frame-w', `${Math.round(w)}px`);
      const g = gripRef.current;
      if (g && max) {
        g.setAttribute('aria-valuenow', String(Math.round(w)));
        const t = tierFor(tiers, w);
        g.setAttribute('aria-valuetext', `${t.label} layout, ${Math.round((w / max) * 100)}% of the available width`);
      }
    },
    [max, tiers],
  );

  // Measure the available width, follow window resizes and orientation changes.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const m = Math.max(minWidth, Math.floor(stage.clientWidth - GRIP));
      setMax(m);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [minWidth]);

  // Apply the stored width whenever max or the stored width changes.
  useLayoutEffect(() => {
    if (!max) return;
    live.current.w = width;
    write(resolved(width));
    // Know the starting layout before the first observation, so the first crossing always has a "from".
    if (tierRef.current === null) tierRef.current = tierFor(tiers, resolved(width)).id;
  }, [max, width, resolved, write, tiers]);

  // Tier from the frame's real content box.
  useEffect(() => {
    const f = frameRef.current;
    if (!f) return;
    const ro = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const w = entry.contentRect.width;
      const next = tierFor(tiers, w).id;
      if (next !== tierRef.current) {
        const prev = tierRef.current;
        tierRef.current = next;
        setTier(next);
        onTier(prev, next, live.current.via);
        if (prev !== null) worldPulse(1);
      }
    });
    ro.observe(f);
    return () => ro.disconnect();
  }, [tiers, onTier]);

  // Reserve vertical room: while the width is being changed the stage only grows, so the page
  // below does not jump. Other changes (a different layout mode) let it fit the content again.
  const resizing = useRef(false);
  useEffect(() => {
    const f = frameRef.current;
    const s = stageRef.current;
    if (!f || !s) return;
    let tallest = 0;
    const ro = new ResizeObserver(() => {
      const h = f.offsetHeight;
      if (!resizing.current) tallest = h;
      else tallest = Math.max(tallest, h);
      s.style.minHeight = `${tallest}px`;
    });
    ro.observe(f);
    return () => ro.disconnect();
  }, []);
  const holdHeight = () => {
    resizing.current = true;
    window.clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => (resizing.current = live.current.pointer !== -1), 1200);
  };
  const holdTimer = useRef(0);

  // First paint: the grip settles by 3px once after hydration.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    gripRef.current?.animate([{ transform: 'translateX(3px)' }, { transform: 'translateX(0)' }], {
      duration: MOTION.settle.duration,
      easing: MOTION.settle.easing,
    });
  }, []);

  const commit = (w: number) => {
    const v: number | 'max' = w >= max - 1 ? 'max' : Math.round(w);
    live.current.w = v;
    onWidth(v);
  };

  const tweenTo = (target: number) => {
    holdHeight();
    cancelAnimationFrame(live.current.tween);
    const from = resolved(live.current.w);
    if (prefersReducedMotion() || Math.abs(target - from) < 2) {
      write(target);
      commit(target);
      return;
    }
    const t0 = performance.now();
    const dur = MOTION.snap.duration;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      write(from + (target - from) * e);
      if (k < 1) live.current.tween = requestAnimationFrame(step);
      else commit(target);
    };
    live.current.tween = requestAnimationFrame(step);
  };

  const release = (cancelled: boolean) => {
    const L = live.current;
    cancelAnimationFrame(L.raf);
    // Apply the last pointer position even if its frame has not been painted yet.
    if (L.pending !== null && !cancelled) write(L.pending);
    L.pending = null;
    setDragging(false);
    if (L.pointer !== -1) {
      try {
        gripRef.current?.releasePointerCapture(L.pointer);
      } catch {
        /* capture already lost */
      }
    }
    L.pointer = -1;
    holdHeight();
    if (cancelled) {
      write(L.startW);
      commit(L.startW);
    } else {
      const now = parseFloat(frameRef.current?.style.getPropertyValue('--frame-w') || '0') || L.startW;
      // Snap gently only when the release lands within 12px of a preset.
      const near = presets.map((p) => p.width(max)).find((pw): pw is number => pw !== null && Math.abs(pw - now) <= 12);
      if (near !== undefined) tweenTo(near);
      else commit(now);
    }
    if (!prefersReducedMotion()) {
      gripRef.current?.animate(
        [{ transform: 'translateX(1px) scaleX(0.9)' }, { transform: 'translateX(-0.5px) scaleX(1.04)' }, { transform: 'none' }],
        { duration: MOTION.release.duration, easing: MOTION.release.easing },
      );
    }
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !max) return;
    e.preventDefault();
    cancelAnimationFrame(live.current.tween);
    const L = live.current;
    L.via = 'pointer';
    L.pointer = e.pointerId;
    L.startX = e.clientX;
    L.startW = resolved(L.w);
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.focus({ preventScroll: true });
    holdHeight();
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const L = live.current;
    if (e.pointerId !== L.pointer) return;
    const target = Math.max(minWidth, Math.min(max, L.startW + (e.clientX - L.startX)));
    cancelAnimationFrame(L.raf);
    L.pending = target;
    L.raf = requestAnimationFrame(() => {
      write(target);
      L.pending = null;
    });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!max) return;
    if (e.key === 'Escape' && live.current.pointer !== -1) {
      e.preventDefault();
      release(true);
      return;
    }
    const cur = resolved(live.current.w);
    const big = Math.max(24, Math.round(max / 10));
    const map: Record<string, number> = {
      ArrowLeft: cur - (e.shiftKey ? big : 8),
      ArrowDown: cur - (e.shiftKey ? big : 8),
      ArrowRight: cur + (e.shiftKey ? big : 8),
      ArrowUp: cur + (e.shiftKey ? big : 8),
      PageDown: cur - big,
      PageUp: cur + big,
      Home: minWidth,
      End: max,
    };
    const next = map[e.key];
    if (next === undefined) return;
    e.preventDefault();
    holdHeight();
    live.current.via = 'key';
    const w = Math.max(minWidth, Math.min(max, next));
    write(w);
    commit(w);
  };

  const applyWidth = (w: number) => {
    live.current.via = 'preset';
    tweenTo(Math.max(minWidth, Math.min(max, w)));
  };

  const current = max ? resolved(width) : null;
  const tierNow = tier ?? (current !== null ? tierFor(tiers, current).id : null);

  return (
    <div className={`rf${dragging ? ' is-dragging' : ''}`} data-tier={tierNow ?? undefined}>
      <div className="rf-ruler" aria-hidden="true">
        {tiers.map((t, i) => {
          const next = tiers[i + 1];
          return (
            <span
              key={t.id}
              className={`rf-zone${t.id === tierNow ? ' is-on' : ''}`}
              style={{ left: t.id === tiers[0]!.id ? 0 : `${t.min}px`, width: next ? `${next.min - (i === 0 ? 0 : t.min)}px` : undefined, right: next ? undefined : 0 }}
            >
              {t.label}
            </span>
          );
        })}
      </div>
      <div className="rf-stage" ref={stageRef}>
        <div className="rf-frame" ref={frameRef} id={`${id}-frame`}>
          {children}
          <div
            ref={gripRef}
            className="rf-grip"
            role="slider"
            tabIndex={0}
            aria-label={label}
            aria-controls={`${id}-frame`}
            aria-orientation="horizontal"
            aria-valuemin={minWidth}
            aria-valuemax={max || undefined}
            aria-valuenow={current ?? undefined}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={() => live.current.pointer !== -1 && release(false)}
            onPointerCancel={() => live.current.pointer !== -1 && release(false)}
            onLostPointerCapture={() => live.current.pointer !== -1 && release(false)}
            onKeyDown={onKeyDown}
          >
            <span className="rf-grip-body" aria-hidden="true" />
          </div>
        </div>
      </div>
      <div className="rf-controls" role="group" aria-label="Layout presets">
        {presets.map((p) => {
          const pw = max ? p.width(max) : null;
          const label = p.label(max || 10000);
          if (max && pw === null) {
            return onReference ? (
              <button key={p.tier} type="button" className="chip chip-ref" onClick={() => onReference(p.tier)}>
                {label} <span className="chip-note">reference</span>
              </button>
            ) : null;
          }
          return (
            <button
              key={p.tier}
              type="button"
              className="chip"
              aria-pressed={pw !== null && current !== null && Math.abs(pw - current) < 2}
              onClick={() => pw !== null && applyWidth(pw)}
            >
              {label}
            </button>
          );
        })}
        <button type="button" className="chip chip-quiet" onClick={() => max && applyWidth(max)}>
          Reset
        </button>
      </div>
    </div>
  );
}
