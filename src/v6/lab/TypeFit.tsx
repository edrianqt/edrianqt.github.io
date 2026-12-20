import { useLayoutEffect, useRef, useState } from 'react';

const SAMPLE =
  'A booking page is read in a hurry: on a boat, in a queue, with one bar of signal. Lines that run too long make the eye lose its place; lines that are too short break every phrase in two.';
const DEFAULT = { measure: 62, weight: 450, size: 18, headline: 'Berkshire Hathaway HomeServices' };

/** Measures real line boxes with a Range, so the reported characters per line are what you see. */
function lineStats(el: HTMLElement | null) {
  if (!el?.firstChild) return null;
  const range = document.createRange();
  range.selectNodeContents(el);
  const tops = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
  const lines = Math.max(1, tops.size);
  return { lines, cpl: Math.round((el.textContent?.length ?? 0) / lines) };
}

export function TypeFit() {
  const [v, setV] = useState(DEFAULT);
  const [stats, setStats] = useState<{ lines: number; cpl: number } | null>(null);
  const [head, setHead] = useState<{ lines: number } | null>(null);
  const pRef = useRef<HTMLParagraphElement>(null);
  const hRef = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    setStats(lineStats(pRef.current));
    const h = lineStats(hRef.current);
    setHead(h ? { lines: h.lines } : null);
  }, [v]);

  const verdict = !stats ? '' : stats.cpl < 45 ? 'short: phrases break apart' : stats.cpl > 75 ? 'long: the eye loses the next line' : 'comfortable';
  return (
    <div className="tf">
      <div className="tf-controls">
        <label>
          Measure <output>{v.measure}ch</output>
          <input type="range" min={28} max={96} value={v.measure} onChange={(e) => setV({ ...v, measure: +e.target.value })} />
        </label>
        <label>
          Weight <output>{v.weight}</output>
          <input type="range" min={400} max={700} step={10} value={v.weight} onChange={(e) => setV({ ...v, weight: +e.target.value })} />
        </label>
        <label>
          Size <output>{v.size}px</output>
          <input type="range" min={15} max={22} value={v.size} onChange={(e) => setV({ ...v, size: +e.target.value })} />
        </label>
        <label className="tf-head-input">
          Headline
          <input value={v.headline} onChange={(e) => setV({ ...v, headline: e.target.value })} />
        </label>
        <button type="button" className="chip chip-quiet" onClick={() => setV(DEFAULT)}>
          Reset
        </button>
      </div>
      <div className="tf-stage" style={{ maxWidth: `${v.measure}ch`, fontWeight: v.weight, fontSize: `${v.size}px` }}>
        <h3 ref={hRef} className="tf-h">
          {v.headline || ' '}
        </h3>
        <p ref={pRef}>{SAMPLE}</p>
      </div>
      <p className="tf-read" role="status">
        {stats && `About ${stats.cpl} characters per line over ${stats.lines} lines: ${verdict}.`} {head && head.lines > 2 ? `The headline needs ${head.lines} lines here.` : ''}
      </p>
    </div>
  );
}
