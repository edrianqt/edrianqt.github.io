import { Suspense, lazy, useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { Footer, Header } from '../components/Chrome';
import { projectBySlug } from '../data/projects';
import { chapters } from '../data/site';
import { applyHead, headFor } from '../lib/meta';
import { BASE, Link, RouterProvider, useRouter } from '../lib/router';
import { startScrollTracking } from '../lib/scroll';
import { CaseStudy } from '../pages/CaseStudy';
import { Playground } from '../pages/Playground';
import { Capabilities } from '../sections/Capabilities';
import { Contact, Journey, Lab } from '../sections/Closing';
import { Engineer, Hero } from '../sections/Intro';
import { SelectedWork, type CarouselSelection, type GalleryView } from '../sections/SelectedWork';
import { Systems } from '../sections/Systems';
import { detectCapabilities, qualityStore } from '../three/performance/quality';

const Stage = lazy(() => import('../three/Stage'));

// useLayoutEffect warns during SSR; this is the standard isomorphic shim.
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const anchorIds = [...chapters.map((c) => c.id), 'work-track'] as const;

function useReveals(enabled: boolean) {
  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        entry.target.animate?.([{ transform: 'translateY(12px)' }, { transform: 'translateY(0)' }], {
          duration: 320,
          easing: 'ease-out',
        });
      }
    });
    document.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [enabled]);
}

function Home({ view, setView, turn, setTurn }: CarouselSelection & { view: GalleryView; setView: (view: GalleryView) => void }) {
  useEffect(() => startScrollTracking(anchorIds), []);
  const { tier } = useSyncExternalStore(qualityStore.subscribe, qualityStore.get, qualityStore.get);
  useReveals(tier !== 'off');
  return (
    <>
      <Hero />
      <Engineer />
      <SelectedWork view={view} setView={setView} turn={turn} setTurn={setTurn} />
      <Systems />
      <Capabilities />
      <Journey />
      <Lab />
      <Contact />
    </>
  );
}

function NotFound() {
  return (
    <div className="wrap nf">
      <p className="mono lime">404</p>
      <h1>Nothing here.</h1>
      <p className="soft">That page doesnâ€™t exist. The work does.</p>
      <p>
        <Link className="btn primary" to={BASE}>
          Back to the start â†’
        </Link>
      </p>
    </div>
  );
}

function Shell() {
  const { route, path } = useRouter();
  const { ready, tier } = useSyncExternalStore(qualityStore.subscribe, qualityStore.get, qualityStore.get);
  const home = route.name === 'home';
  const [view, setView] = useState<GalleryView>('list');
  const [turn, setTurn] = useState(0);
  const galleryView = view === 'spatial' && tier === 'off' ? 'list' : view;
  const graphicsRoute = home || route.name === 'playground';

  // 3D starts only after the page has loaded and the main thread is idle,
  // so text paints first (LCP) and the canvas never competes with it.
  useEffect(() => {
    if (!graphicsRoute || qualityStore.get().ready) return;
    let idle = 0;
    let timer = 0;
    const start = () => {
      qualityStore.init(detectCapabilities());
    };
    const schedule = () => {
      const ric = (
        window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
      ).requestIdleCallback;
      if (ric) idle = ric(start, { timeout: 2000 });
      else timer = window.setTimeout(start, 300);
    };
    if (document.readyState === 'complete') schedule();
    else addEventListener('load', schedule, { once: true });
    return () => {
      removeEventListener('load', schedule);
      clearTimeout(timer);
      (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(idle);
    };
  }, [graphicsRoute]);

  // After every route change: update head, then restore or reset scroll.
  useIsoLayoutEffect(() => {
    applyHead(headFor(route));
    const saved = (history.state as { scrollY?: number } | null)?.scrollY;
    const hash = location.hash.slice(1);
    if (hash && document.getElementById(hash)) {
      document.getElementById(hash)!.scrollIntoView();
    } else if (home && typeof saved === 'number' && saved > 0) {
      // Layout (work track) may need one frame to appear before the saved position exists.
      requestAnimationFrame(() => scrollTo(0, saved));
    } else {
      scrollTo(0, 0);
    }
  }, [path]);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      {ready && home && tier !== 'off' && (
        <Suspense fallback={null}>
          <Stage active={home} spatial={galleryView === 'spatial'} />
        </Suspense>
      )}
      <main id="main" tabIndex={-1} data-experience={tier === 'off' ? 'classic' : 'immersive'}>
        <span id="top" />
        {home && <Home view={galleryView} setView={setView} turn={turn} setTurn={setTurn} />}
        {route.name === 'work' &&
          (projectBySlug(route.slug) ? <CaseStudy slug={route.slug} /> : <NotFound />)}
        {route.name === 'playground' && <Playground />}
        {route.name === 'notfound' && <NotFound />}
      </main>
      <Footer />
    </>
  );
}

export function App({ path }: { path: string }) {
  return (
    <RouterProvider initialPath={path}>
      <Shell />
    </RouterProvider>
  );
}
