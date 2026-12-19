/**
 * Eased scrolling for mouse wheels on desktop only. Touch devices, in-app browsers and
 * reduced-motion visitors and browsers without ResizeObserver keep native scrolling.
 * Lenis still moves the real document scroll position, so scrollState, ScrollTrigger and
 * IntersectionObservers keep reading window.scrollY as before.
 */
export function startSmoothScroll(): () => void {
  if (typeof window === 'undefined' || typeof ResizeObserver !== 'function') return () => {};
  const media = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  if (!media.matches) return () => {};
  let stopped = false;
  let destroy = () => {};
  void import('lenis').then(({ default: Lenis }) => {
    if (stopped) return;
    const lenis = new Lenis({
      lerp: 0.11,
      wheelMultiplier: 0.9,
      smoothWheel: true,
      syncTouch: false,
      allowNestedScroll: true,
    });
    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);
    destroy = () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  });
  return () => {
    stopped = true;
    destroy();
  };
}

/** 0 at the top of the page, 1 once the hero has scrolled ~90% of a viewport away. */
export const heroExit = (y: number, vh: number) => Math.min(1, Math.max(0, y / Math.max(1, vh * 0.9)));
/** How far (px) the portrait lags behind the page while leaving, for the parallax. */
export const heroLag = (y: number, vh: number) => heroExit(y, vh) * vh * 0.2;
