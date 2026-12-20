/**
 * Hero copy over the world's opening shot. The poster (a render of that shot) shows until the world
 * is live, and is all that simple view, no-JS and no-WebGL see.
 */
import { useEffect, useRef } from 'react';
import { Picture } from '../components/Picture';
import { person } from '../content/site';
import { hasMedia } from '../lib/media';
import { useMode, setMode } from '../lib/mode';
import { Link } from '../lib/router';

export function Hero() {
  const mode = useMode();
  const portrait = useRef<HTMLElement>(null);
  // A little parallax against the cursor, so the portrait stands in front of the sculpture.
  useEffect(() => {
    if (mode !== 'immersive' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = portrait.current;
        if (!el) return;
        el.style.setProperty('--px', ((e.clientX / innerWidth) * 2 - 1).toFixed(3));
        el.style.setProperty('--py', ((e.clientY / innerHeight) * 2 - 1).toFixed(3));
      });
    };
    addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('pointermove', onMove);
    };
  }, [mode]);
  return (
    <section className="hero" aria-labelledby="page-title">
      <div className="hero-stage" aria-hidden="true">
        {hasMedia('hero-poster') && <Picture name="hero-poster" alt="" sizes="100vw" eager className="hero-poster" />}
      </div>
      {hasMedia('portrait-cutout') && (
        <figure className="hero-portrait" ref={portrait}>
          <Picture name="portrait-cutout" alt="Edrian Nathaniel, in a charcoal overshirt" sizes="(min-width: 900px) 34vw, 70vw" eager />
        </figure>
      )}
      <div className="hero-annot" aria-hidden="true">
        <span className="annot annot-a">E-01 · monogram · chrome · 1:1</span>
        <span className="annot annot-b">Drag to turn · the light follows your cursor · scroll to fly</span>
      </div>
      <div className="hero-copy">
        <p className="hero-k">Portfolio · Socorro, Surigao del Norte, Philippines</p>
        <h1 className="hero-name" id="page-title" tabIndex={-1}>
          Edrian Nathaniel
        </h1>
        <p className="hero-role">
          {person.role} <span>{person.line}</span>
        </p>
        <p className="hero-cta">
          <Link to="#work" className="btn">
            Selected work
          </Link>
          <Link to="#engineering" className="btn btn-ghost">
            Operate a demo
          </Link>
          <a href={person.resume} target="_blank" rel="noopener" className="arrow-link">
            Résumé <span className="sr-only">(PDF)</span>
          </a>
        </p>
      </div>
      <button type="button" className="hero-mode" onClick={() => setMode(mode === 'simple' ? 'immersive' : 'simple')}>
        {mode === 'simple' ? 'Enter the immersive view' : 'Switch to simple view'}
      </button>
    </section>
  );
}
