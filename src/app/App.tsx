import { Suspense, lazy, useEffect, useLayoutEffect, useState } from 'react';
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
import { SelectedWork } from '../sections/SelectedWork';
import { Systems } from '../sections/Systems';
import { detectCapabilities, qualityStore } from '../three/performance/quality';

const Stage = lazy(() => import('../three/Stage'));

// useLayoutEffect warns during SSR; this is the standard isomorphic shim.
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const anchorIds = [...chapters.map((c) => c.id), 'work-track'] as const;

function useReveals(enabled: boolean) {
  useEffect(() => {
    if (!enabled || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;
    void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      // Mobile toolbars resize the viewport; do not recompute triggers for height-only changes.
      ScrollTrigger.config({
        ignoreMobileResize: true,
        autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load',
      });
      ctx = gsap.context(() => {
        const vh = document.documentElement.clientHeight;
        gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
          // Never hide content that is already on screen.
          if (el.getBoundingClientRect().top < vh) return;
          gsap.from(el, {
            y: 36,
            opacity: 0,
            duration: 1.1,
            ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 92%', once: true },
          });
        });
      });
    });
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [enabled]);
}

function Home() {
  useEffect(() => startScrollTracking(anchorIds), []);
  useReveals(true);
  return (
    <>
      <Hero />
      <Engineer />
      <SelectedWork />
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
      <p className="soft">That page doesn’t exist. The work does.</p>
      <p>
        <Link className="btn primary" to={BASE}>
          Back to the start →
        </Link>
      </p>
    </div>
  );
}

function Shell() {
  const { route, path } = useRouter();
  const [ready, setReady] = useState(false);
  const home = route.name === 'home';
  // The 3D stage is only loaded once the home route has been shown; case studies never pay for it.
  const [stageWanted, setStageWanted] = useState(home);
  useEffect(() => {
    if (home) setStageWanted(true);
  }, [home]);

  // 3D starts only after the page has loaded and the main thread is idle,
  // so text paints first (LCP) and the canvas never competes with it.
  useEffect(() => {
    let idle = 0;
    let timer = 0;
    const start = () => {
      qualityStore.init(detectCapabilities());
      setReady(true);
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
  }, []);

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
      {ready && stageWanted && (
        <Suspense fallback={null}>
          <Stage active={home} />
        </Suspense>
      )}
      <main id="main" tabIndex={-1}>
        <span id="top" />
        {home && <Home />}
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
