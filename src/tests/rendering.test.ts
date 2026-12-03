import { afterEach, describe, expect, it, vi } from 'vitest';
import { detectCapabilities, qualityStore } from '../three/performance/quality';
import { scrollState, startScrollTracking } from '../lib/scroll';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('graphics compatibility', () => {
  it('does not accept a WebGL 1-only device', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    const context = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    expect(detectCapabilities().webgl).toBe(false);
    expect(context.mock.calls.map(([kind]) => kind)).toEqual(['webgl2']);
  });

  it('keeps the classic fallback when a manual setting exceeds capabilities', () => {
    qualityStore.init({ webgl: false, reducedMotion: false, coarsePointer: false, cores: 8 });
    qualityStore.set('high');
    expect(qualityStore.get().tier).toBe('off');
  });
});

describe('stable camera viewport', () => {
  it('preserves its layout height during toolbar and content height changes at the same width', () => {
    const dimension = (key: 'clientWidth' | 'clientHeight' | 'scrollHeight', value: number) =>
      vi.spyOn(Element.prototype, key, 'get').mockReturnValue(value);
    dimension('clientWidth', 390);
    const height = dimension('clientHeight', 780);
    const content = dimension('scrollHeight', 2500);
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    );
    const stop = startScrollTracking([]);
    try {
      expect(scrollState.vh).toBe(780);
      height.mockReturnValue(840);
      content.mockReturnValue(2650);
      dispatchEvent(new Event('resize'));
      expect(scrollState.vh).toBe(780);
    } finally {
      stop();
    }
  });
});
