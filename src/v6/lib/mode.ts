/**
 * Immersive or simple ("recruiter") view.
 * index.html sets data-mode on <html> before first paint: the stored choice, otherwise simple only
 * for people who ask their device to reduce motion. Phones get the immersive view, rendered lighter. Components read it through useMode().
 */
import { useSyncExternalStore } from 'react';

export type Mode = 'immersive' | 'simple';
const listeners = new Set<() => void>();

export const getMode = (): Mode =>
  typeof document !== 'undefined' && document.documentElement.dataset.mode === 'simple' ? 'simple' : 'immersive';

export function setMode(m: Mode) {
  document.documentElement.dataset.mode = m;
  try {
    localStorage.setItem('v6:mode', m);
  } catch {
    /* not remembered, still applied */
  }
  listeners.forEach((l) => l());
}

export function useMode(): Mode {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getMode,
    () => 'immersive',
  );
}

/** The script index.html runs before paint (kept here so tests can read it). */
export const MODE_BOOT = `(function(){var m;try{m=localStorage.getItem('v6:mode')}catch(e){}if(m!=='simple'&&m!=='immersive'){m=matchMedia('(prefers-reduced-motion: reduce)').matches?'simple':'immersive'}document.documentElement.dataset.mode=m})()`;
