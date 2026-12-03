import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';

/** Public base path. Matches vite.config.ts `base`. */
export const BASE = '/v4/';

export type Route =
  { name: 'home' } | { name: 'work'; slug: string } | { name: 'playground' } | { name: 'notfound' };

/** Parse a pathname (with or without the base) into a route. Pure, unit-tested. */
export function parseRoute(pathname: string): Route {
  let p = pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname.replace(/^\//, '');
  p = p.replace(/index\.html$/, '').replace(/\/+$/, '');
  if (p === '') return { name: 'home' };
  if (p === 'playground') return { name: 'playground' };
  const m = /^work\/([a-z0-9-]+)$/.exec(p);
  if (m?.[1]) return { name: 'work', slug: m[1] };
  return { name: 'notfound' };
}

export function href(route: Route): string {
  switch (route.name) {
    case 'home':
      return BASE;
    case 'work':
      return `${BASE}work/${route.slug}/`;
    case 'playground':
      return `${BASE}playground/`;
    default:
      return BASE;
  }
}

/** Asset URL under the base (public/ files). */
export const asset = (path: string) => BASE + path.replace(/^\//, '');

type Ctx = { route: Route; path: string; navigate: (to: string, opts?: { hash?: string }) => void };
const RouterCtx = createContext<Ctx>({ route: { name: 'home' }, path: BASE, navigate: () => {} });

export function RouterProvider({ initialPath, children }: { initialPath: string; children: ReactNode }) {
  const [path, setPath] = useState(initialPath);

  useEffect(() => {
    const onPop = () => setPath(location.pathname);
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to: string, opts?: { hash?: string }) => {
    const url = new URL(to, location.href);
    const hash = opts?.hash ? '#' + opts.hash : url.hash;
    if (url.pathname === location.pathname) {
      if (hash) {
        if (location.hash !== hash) history.pushState(history.state, '', url.pathname + hash);
        document.getElementById(hash.slice(1))?.scrollIntoView();
      } else {
        if (location.hash) history.pushState(history.state, '', url.pathname);
        window.scrollTo(0, 0);
      }
      return;
    }
    // Remember where the visitor was so Back (browser or in-page) returns them there.
    history.replaceState({ ...(history.state ?? {}), scrollY: scrollY }, '');
    history.pushState({ scrollY: 0, from: parseRoute(location.pathname).name }, '', url.pathname + hash);
    setPath(url.pathname);
    dispatchEvent(new CustomEvent('routechange'));
  }, []);

  const value = useMemo(() => ({ route: parseRoute(path), path, navigate }), [path, navigate]);
  return <RouterCtx.Provider value={value}>{children}</RouterCtx.Provider>;
}

export const useRouter = () => useContext(RouterCtx);

/** "Back to all work": returns to the exact previous position when the visitor came from home. */
export function BackToWork({ children, className }: { children: ReactNode; className?: string }) {
  const { navigate } = useRouter();
  return (
    <a
      className={className}
      href={BASE + '#work'}
      onClick={(e) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        if ((history.state as { from?: string } | null)?.from === 'home') history.back();
        else navigate(BASE, { hash: 'work' });
      }}
    >
      {children}
    </a>
  );
}

/** Anchor that navigates in-app for plain left clicks, and behaves like a normal link otherwise. */
export function Link({ to, children, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { navigate } = useRouter();
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    rest.onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to);
  };
  return (
    <a href={to} {...rest} onClick={onClick}>
      {children}
    </a>
  );
}
