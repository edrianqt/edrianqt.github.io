/**
 * Small history router for prerendered static routes.
 * - Paths and query strings come from one external store (useSyncExternalStore), so the hydration
 *   render matches the prerendered HTML and the query is applied right after.
 * - Push navigation scrolls to the top and moves focus to the page heading.
 * - Back/Forward restore the saved scroll position and the link that was used to leave.
 * - Same-document view transitions are used where supported and motion is allowed.
 */
import {
  createContext,
  useContext,
  useSyncExternalStore,
  type AnchorHTMLAttributes,
  type MouseEvent,
} from 'react';
import { flushSync } from 'react-dom';

export type Route =
  | { name: 'home' }
  | { name: 'work' }
  | { name: 'study'; slug: string }
  | { name: 'about' }
  | { name: 'lab' }
  | { name: 'contact' }
  | { name: 'notfound' };

export function parseRoute(pathname: string): Route {
  const p = pathname.replace(/index\.html$/, '').replace(/\/+$/, '').replace(/^\/+/, '');
  if (p === '') return { name: 'home' };
  if (p === 'work') return { name: 'work' };
  if (p === 'about') return { name: 'about' };
  if (p === 'playground') return { name: 'lab' };
  if (p === 'contact') return { name: 'contact' };
  const m = /^work\/([a-z0-9-]+)$/.exec(p);
  if (m?.[1]) return { name: 'study', slug: m[1] };
  return { name: 'notfound' };
}

export const paths = {
  home: '/',
  work: '/work/',
  study: (slug: string) => `/work/${slug}/`,
  about: '/about/',
  lab: '/playground/',
  contact: '/contact/',
};

type NavKind = 'initial' | 'push' | 'pop' | 'replace';
const listeners = new Set<() => void>();
let navKind: NavKind = 'initial';
export const lastNavKind = () => navKind;

function emit() {
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  listeners.add(l);
  if (listeners.size === 1 && typeof window !== 'undefined') {
    window.addEventListener('popstate', onPop);
  }
  return () => {
    listeners.delete(l);
  };
}
function onPop() {
  navKind = 'pop';
  runTransition(() => emit());
}

export const SsrUrl = createContext<{ path: string; search: string }>({ path: '/', search: '' });

export function usePath() {
  const ssr = useContext(SsrUrl);
  return useSyncExternalStore(subscribe, () => location.pathname, () => ssr.path);
}

export function useSearch() {
  const ssr = useContext(SsrUrl);
  return useSyncExternalStore(subscribe, () => location.search, () => ssr.search);
}

export const prefersReducedMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

type DocWithVT = Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };

function runTransition(update: () => void) {
  const doc = document as DocWithVT;
  if (doc.startViewTransition && !prefersReducedMotion()) {
    doc.startViewTransition(() => flushSync(update));
  } else {
    update();
  }
}

/** Remember where we are before leaving. */
function saveState(focusHref?: string) {
  const state = { ...(history.state ?? {}), scrollY: window.scrollY, focusHref: focusHref ?? history.state?.focusHref };
  history.replaceState(state, '');
}

export function navigate(to: string, opts: { replace?: boolean; from?: string } = {}) {
  const url = new URL(to, location.href);
  if (url.origin !== location.origin) {
    location.href = to;
    return;
  }
  const next = url.pathname + url.search + url.hash;
  if (opts.replace) {
    navKind = 'replace';
    history.replaceState({ ...(history.state ?? {}) }, '', next);
    emit();
    return;
  }
  saveState(opts.from);
  navKind = 'push';
  const from = location.pathname + location.search;
  runTransition(() => {
    history.pushState({ from }, '', next);
    emit();
  });
}

/** Update query parameters without adding a history entry (filters, compare selection). */
export function setQuery(params: Record<string, string | null>) {
  const url = new URL(location.href);
  for (const [k, v] of Object.entries(params)) {
    if (v === null || v === '') url.searchParams.delete(k);
    else url.searchParams.set(k, v);
  }
  navKind = 'replace';
  history.replaceState(history.state, '', url.pathname + url.search.replace(/%2C/gi, ',') + url.hash);
  emit();
}

export function Link({ to, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  return (
    <a
      {...rest}
      href={to}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (rest.target && rest.target !== '_self') return;
        const url = new URL(to, location.href);
        if (url.origin !== location.origin || /\.(pdf|xml|txt)$/.test(url.pathname)) return;
        e.preventDefault();
        // Image-led transition: the clicked study's print becomes the case-study hero.
        const source = (e.currentTarget as HTMLElement).dataset.vtSource;
        if (source) {
          const scope = (e.currentTarget as HTMLElement).closest('li, article, section, .pv-card') ?? document;
          const img = scope.querySelector<HTMLElement>(`[data-vt="${source}"] img`) ?? document.querySelector<HTMLElement>(`[data-vt="${source}"] img`);
          if (img) img.style.viewTransitionName = 'study-hero';
        }
        if (url.pathname === location.pathname && url.search === location.search && url.hash) {
          history.pushState(history.state, '', url.hash);
          document.getElementById(url.hash.slice(1))?.scrollIntoView();
          return;
        }
        navigate(to, { from: to });
      }}
    />
  );
}

/** After a route renders: scroll and focus according to how we arrived. */
export function settleAfterNavigation() {
  const kind = navKind;
  if (kind === 'initial' || kind === 'replace') return;
  if (kind === 'pop') {
    const y = history.state?.scrollY;
    window.scrollTo(0, typeof y === 'number' ? y : 0);
    const href = history.state?.focusHref as string | undefined;
    const back = href ? document.querySelector<HTMLElement>(`a[href="${CSS.escape(href)}"]`) : null;
    (back ?? document.getElementById('page-title'))?.focus({ preventScroll: true });
    return;
  }
  if (location.hash) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  } else {
    window.scrollTo(0, 0);
  }
  document.getElementById('page-title')?.focus({ preventScroll: true });
}

/** Go back to a section (e.g. the filtered archive) with its scroll and focus, or open it fresh. */
export function backTo(prefix: string, fallback: string) {
  const from = history.state?.from as string | undefined;
  if (from && from.startsWith(prefix)) history.back();
  else navigate(fallback);
}
