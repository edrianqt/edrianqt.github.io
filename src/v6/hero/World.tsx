/**
 * Mounts the persistent 3D world behind every page in immersive view. It feeds the world the
 * document scroll, the current route and whether the hero is on screen, and tells the page when
 * the world is live (html[data-world="live"]) so posters can step aside.
 */
import { useEffect, useRef } from 'react';
import { useMode } from '../lib/mode';
import { parseRoute, prefersReducedMotion, usePath } from '../lib/router';
import { load, save } from '../lib/store';
import type { WorldApi, WorldRoute } from './world3d';

const routeOf = (path: string): WorldRoute => {
  const r = parseRoute(path).name;
  return r === 'lab' ? 'lab' : r === 'notfound' ? 'notfound' : r;
};

/** Other parts of the page (the resize grip, section entries) can ripple the floor. */
export const worldPulse = (strength = 1) => dispatchEvent(new CustomEvent('world:pulse', { detail: strength }));

export function World() {
  const mode = useMode();
  const path = usePath();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const api = useRef<WorldApi | null>(null);

  useEffect(() => {
    if (mode !== 'immersive') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const probe = document.createElement('canvas');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return;
    let cancelled = false;
    let raf = 0;
    const root = document.documentElement;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => api.current?.setScroll(scrollY / Math.max(1, root.scrollHeight - innerHeight)));
    };
    const onPulse = (e: Event) => api.current?.pulse((e as CustomEvent<number>).detail);
    let heroIo: IntersectionObserver | null = null;
    const watchHero = () => {
      heroIo?.disconnect();
      const hero = document.querySelector('.hero');
      api.current?.setHeroVisible(!!hero);
      if (!hero) return;
      heroIo = new IntersectionObserver(([e]) => api.current?.setHeroVisible(!!e?.isIntersecting));
      heroIo.observe(hero);
    };
    const sections = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && api.current?.pulse(0.7)),
      { rootMargin: '-45% 0px -45% 0px' },
    );
    const watchSections = () => {
      sections.disconnect();
      document.querySelectorAll('main section[id], main article > header').forEach((s) => sections.observe(s));
    };
    (async () => {
      try {
        const { createWorld } = await import('./world3d');
        if (cancelled) return;
        api.current = createWorld(canvas, {
          route: routeOf(location.pathname),
          intro: !load<boolean>('hero-intro') && !prefersReducedMotion(),
          onLost: () => {
            api.current?.dispose();
            api.current = null;
            delete root.dataset.world;
          },
          onTooSlow: () => {
            api.current?.dispose();
            api.current = null;
            delete root.dataset.world;
            root.dataset.worldSlow = 'true';
          },
        });
        save('hero-intro', true);
        root.dataset.world = 'live';
        addEventListener('scroll', onScroll, { passive: true });
        addEventListener('world:pulse', onPulse);
        watchHero();
        watchSections();
        onScroll();
      } catch {
        delete root.dataset.world;
      }
    })();
    const onRoute = () => {
      // After the new page renders: re-aim the camera, re-watch hero and sections.
      requestAnimationFrame(() => {
        api.current?.setRoute(routeOf(location.pathname));
        watchHero();
        watchSections();
        onScroll();
      });
    };
    addEventListener('world:route', onRoute);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      removeEventListener('scroll', onScroll);
      removeEventListener('world:pulse', onPulse);
      removeEventListener('world:route', onRoute);
      heroIo?.disconnect();
      sections.disconnect();
      api.current?.dispose();
      api.current = null;
      delete root.dataset.world;
    };
  }, [mode]);

  useEffect(() => {
    dispatchEvent(new Event('world:route'));
  }, [path]);

  return <canvas ref={canvasRef} className="world" aria-hidden="true" />;
}
