/**
 * The single reader of scroll position for the 3D scene. The browser owns scrolling;
 * this module only reads `scrollY` and caches section offsets.
 *
 * Offsets are recomputed when the document width changes or when the document height changes
 * (images, fonts). Height-only viewport changes (mobile toolbars) do not trigger a recompute,
 * which keeps camera anchors stable inside Facebook/Messenger/Instagram in-app browsers.
 */
export type Anchor = { id: string; top: number; height: number };

export const scrollState = {
  y: 0,
  vh: 800,
  anchors: [] as Anchor[],
  /** Increments whenever anchors change, so consumers can rebuild cached curves. */
  version: 0,
};

let lastWidth = -1;
let lastDocHeight = -1;
let ro: ResizeObserver | null = null;

export function measureAnchors(ids: readonly string[]) {
  const anchors: Anchor[] = [];
  for (const id of ids) {
    const el = document.getElementById(id);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    anchors.push({ id, top: r.top + scrollY, height: r.height });
  }
  scrollState.anchors = anchors;
  // Keep the height recorded for this layout width across toolbar resizes.
  scrollState.version++;
}

export function startScrollTracking(ids: readonly string[]) {
  const onScroll = () => {
    scrollState.y = scrollY;
  };
  const check = () => {
    const w = document.documentElement.clientWidth;
    const h = document.documentElement.scrollHeight;
    if (w !== lastWidth || h !== lastDocHeight) {
      if (w !== lastWidth) {
        const probe = document.createElement('div');
        probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;height:100svh';
        document.body.appendChild(probe);
        scrollState.vh = probe.offsetHeight || document.documentElement.clientHeight;
        probe.remove();
      }
      lastWidth = w;
      lastDocHeight = h;
      measureAnchors(ids);
    }
  };
  onScroll();
  check();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', check);
  ro = new ResizeObserver(check);
  ro.observe(document.body);
  return () => {
    removeEventListener('scroll', onScroll);
    removeEventListener('resize', check);
    ro?.disconnect();
    lastWidth = lastDocHeight = -1;
  };
}

/** Progress (0..1) of the viewport centre through an anchor. */
export function progressThrough(a: Anchor, y = scrollState.y, vh = scrollState.vh) {
  const span = Math.max(1, a.height - vh);
  return Math.min(1, Math.max(0, (y - a.top) / span));
}
