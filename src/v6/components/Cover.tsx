/**
 * Generated print cover: every study gets its own composition, computed from its slug, the image's
 * aspect ratio and the palette. The screenshot itself stays planar and readable; only the margins,
 * the plate behind it, the registration bar and the crop marks change.
 */
import type { CSSProperties } from 'react';
import type { Study } from '../content/schema';
import { media } from '../lib/media';
import { Picture } from './Picture';

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Small deterministic sequence from a seed (mulberry32). */
export function seq(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PLATES = ['var(--print-peri)', 'var(--print-alu)', 'var(--print-peri)', 'var(--print-chalk)'];
const BARS = ['top', 'left', 'bottom', 'right'] as const;

export function coverLayout(slug: string, ratio: number) {
  const r = seq(hash(slug));
  const tall = ratio < 1.2;
  return {
    padX: 7 + r() * 6, // % of width
    padTop: (tall ? 12 : 8) + r() * 6,
    plateX: (r() > 0.5 ? 1 : -1) * (2 + r() * 3),
    plateY: 2 + r() * 3,
    plate: PLATES[Math.floor(r() * PLATES.length)]!,
    bar: BARS[Math.floor(r() * BARS.length)]!,
    barAt: 8 + r() * 50,
    barLen: 18 + r() * 22,
    focus: `${Math.round(r() * 30)}% 0%`,
  };
}

type Props = { study: Study; sizes: string; eager?: boolean; vtKey?: string; className?: string; showTitle?: boolean };

export function Cover({ study, sizes, eager, vtKey, className, showTitle = true }: Props) {
  const m = study.media[0]!;
  const e = media(m.name);
  const L = coverLayout(study.slug, e.w / e.h);
  const style = {
    '--pad-x': `${L.padX}%`,
    '--pad-top': `${L.padTop}%`,
    '--plate-x': `${L.plateX}%`,
    '--plate-y': `${L.plateY}%`,
    '--plate': L.plate,
    '--bar-at': `${L.barAt}%`,
    '--bar-len': `${L.barLen}%`,
    '--focus': L.focus,
  } as CSSProperties;
  return (
    <div className={`cover cover-bar-${L.bar} ${className ?? ''}`} style={style}>
      <div className="cover-img">
        <span className="cover-plate" aria-hidden="true" />
        <Picture name={m.name} alt={m.alt} sizes={sizes} eager={eager} vtKey={vtKey} />
        <span className="cover-crop" aria-hidden="true" />
      </div>
      <span className="cover-reg" aria-hidden="true" />
      {showTitle && (
        <span className="cover-cap" aria-hidden="true">
          <span className="cover-n">No. {String(study.n).padStart(2, '0')}</span>
          <span className="cover-t">{study.title}</span>
        </span>
      )}
    </div>
  );
}
