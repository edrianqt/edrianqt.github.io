/**
 * Fold study: drag the print's corner over the spine to read the note on its back.
 * A range input and a Show reverse button do the same thing. Without WebGL, or with the static view
 * chosen, both sides are shown flat.
 */
import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/router';
import type { FoldApi } from './fold3d';

const NOTE_TITLE = 'Design note';
const NOTE =
  'Every print on this site is generated: the screenshot keeps its own proportions, and a seed taken from the project’s name decides the margins, the plate behind it and where the blue registration bar sits. No two studies share a cover, and none was drawn by hand.';

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number) {
  let line = '';
  for (const w of text.split(' ')) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > max && line) {
      ctx.fillText(line, x, y);
      y += lh;
      line = w;
    } else line = t;
  }
  ctx.fillText(line, x, y);
}

function paint(): { front: HTMLCanvasElement; back: HTMLCanvasElement } {
  const mk = () => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 1280;
    return c;
  };
  const front = mk();
  let g = front.getContext('2d')!;
  g.fillStyle = '#FBFBF7';
  g.fillRect(0, 0, 1024, 1280);
  g.fillStyle = '#E7EBFF';
  g.fillRect(120, 190, 790, 560);
  g.fillStyle = '#18212A';
  g.fillRect(96, 166, 790, 560);
  g.fillStyle = '#2345D8';
  g.fillRect(96, 120, 260, 18);
  // crop marks
  g.strokeStyle = '#18212A';
  g.lineWidth = 3;
  for (const [x, y, dx, dy] of [
    [96, 166, -1, -1],
    [886, 166, 1, -1],
    [96, 726, -1, 1],
    [886, 726, 1, 1],
  ] as const) {
    g.beginPath();
    g.moveTo(x + dx * 14, y);
    g.lineTo(x + dx * 54, y);
    g.moveTo(x, y + dy * 14);
    g.lineTo(x, y + dy * 54);
    g.stroke();
  }
  g.fillStyle = '#F7F7F2';
  g.font = '500 54px Newsreader, Georgia, serif';
  g.fillText('Fold study', 150, 640);
  g.fillStyle = '#18212A';
  g.font = '600 30px Manrope, system-ui, sans-serif';
  g.fillText('Proof No. 01', 96, 840);
  g.font = 'italic 400 44px Newsreader, Georgia, serif';
  g.fillText('Exhibition print', 96, 900);
  g.font = '450 28px Manrope, system-ui, sans-serif';
  g.fillStyle = '#4D5866';
  wrap(g, 'Drag this corner over the spine to read the back.', 96, 970, 780, 40);
  // corner tab
  g.fillStyle = '#2345D8';
  g.beginPath();
  g.moveTo(1024, 1280);
  g.lineTo(904, 1280);
  g.lineTo(1024, 1160);
  g.fill();

  const back = mk();
  g = back.getContext('2d')!;
  g.fillStyle = '#E7EBFF';
  g.fillRect(0, 0, 1024, 1280);
  g.fillStyle = '#2345D8';
  g.fillRect(96, 140, 18, 200);
  g.fillStyle = '#18212A';
  g.font = '600 34px Manrope, system-ui, sans-serif';
  g.fillText(NOTE_TITLE, 150, 180);
  g.font = '400 50px Newsreader, Georgia, serif';
  wrap(g, NOTE, 150, 280, 760, 70);
  return { front, back };
}

export function FoldStudy() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const api = useRef<FoldApi | null>(null);
  const [mode, setMode] = useState<'loading' | '3d' | 'static'>('loading');
  const [amount, setAmount] = useState(0);
  const [why, setWhy] = useState('');
  const drag = useRef({ id: -1, x: 0, t: 0 });

  useEffect(() => {
    let cancelled = false;
    const probe = document.createElement('canvas');
    const ok = !!(probe.getContext('webgl2') || probe.getContext('webgl'));
    if (!ok) {
      setMode('static');
      setWhy('WebGL is not available in this browser, so the print is shown flat.');
      return;
    }
    // Load the renderer only when the study is near the viewport.
    const el = canvasRef.current!;
    const io = new IntersectionObserver(
      async ([e]) => {
        if (!e?.isIntersecting || api.current) return;
        io.disconnect();
        try {
          await document.fonts?.ready;
          const { createFold } = await import('./fold3d');
          if (cancelled) return;
          const { front, back } = paint();
          api.current = createFold(
            el,
            front,
            back,
            () => {
              api.current?.dispose();
              api.current = null;
              setMode('static');
              setWhy('The graphics context was lost, so the print is shown flat.');
            },
            (t) => setAmount(t),
          );
          setMode('3d');
        } catch {
          setMode('static');
          setWhy('The 3D renderer could not load, so the print is shown flat.');
        }
      },
      { rootMargin: '200px' },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      api.current?.dispose();
      api.current = null;
    };
  }, []);

  const go = (t: number) => {
    if (!api.current) return;
    api.current.animateTo(t, prefersReducedMotion() ? 0 : 520);
  };

  return (
    <div className="fold">
      <div className={`fold-stage${mode === '3d' ? ' is-3d' : ''}`} hidden={mode === 'static'}>
        <canvas
          ref={canvasRef}
          className="fold-canvas"
          role="img"
          aria-label={`An exhibition print with a design note on its back, folded ${Math.round(amount * 100)}% over its spine`}
          onPointerDown={(e) => {
            if (!api.current) return;
            drag.current = { id: e.pointerId, x: e.clientX, t: api.current.amount() };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (e.pointerId !== drag.current.id || !api.current) return;
            const w = e.currentTarget.clientWidth * 0.5;
            api.current.setAmount(drag.current.t + (drag.current.x - e.clientX) / w);
          }}
          onPointerUp={(e) => {
            if (e.pointerId !== drag.current.id) return;
            drag.current.id = -1;
            // The paper settles to whichever side is nearer.
            go(amount > 0.5 ? 1 : 0);
          }}
          onPointerCancel={() => {
            drag.current.id = -1;
            go(drag.current.t);
          }}
        />
        {mode === 'loading' && <p className="fold-loading">Preparing the print…</p>}
      </div>
      {mode === 'static' && (
        <div className="fold-static">
          <figure className="fold-face">
            <div className="fold-face-front">
              <span className="ff-plate" />
              <span className="ff-title">Fold study</span>
              <span className="ff-n">Proof No. 01 · Exhibition print</span>
            </div>
            <figcaption>Front</figcaption>
          </figure>
          <figure className="fold-face">
            <div className="fold-face-back">
              <strong>{NOTE_TITLE}</strong>
              <p>{NOTE}</p>
            </div>
            <figcaption>Reverse</figcaption>
          </figure>
          {why && <p className="fold-why">{why}</p>}
        </div>
      )}
      <div className="fold-controls">
        {mode === '3d' && (
          <>
            <label>
              Fold <output>{Math.round(amount * 100)}%</output>
              <input type="range" min={0} max={100} value={Math.round(amount * 100)} onChange={(e) => api.current?.setAmount(+e.target.value / 100)} />
            </label>
            <button type="button" className="chip" onClick={() => go(amount > 0.5 ? 0 : 1)}>
              {amount > 0.5 ? 'Show front' : 'Show reverse'}
            </button>
            <button
              type="button"
              className="chip chip-quiet"
              onClick={() => {
                api.current?.dispose();
                api.current = null;
                setMode('static');
                setWhy('');
              }}
            >
              Static view
            </button>
          </>
        )}
        {mode !== 'static' && (
          <p className="sr-only">
            {NOTE_TITLE}: {NOTE}
          </p>
        )}
      </div>
    </div>
  );
}
