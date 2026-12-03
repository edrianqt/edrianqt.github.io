import { describe, expect, it } from 'vitest';
import { AdaptiveController, initialTier } from '../three/performance/quality';

const base = { webgl: true, reducedMotion: false, coarsePointer: false, cores: 8 };

describe('initialTier', () => {
  it('turns 3D off without WebGL or with reduced motion', () => {
    expect(initialTier({ ...base, webgl: false })).toBe('off');
    expect(initialTier({ ...base, reducedMotion: true })).toBe('off');
  });
  it('uses low for software renderers and weak devices', () => {
    expect(initialTier({ ...base, renderer: 'Google SwiftShader' })).toBe('low');
    expect(initialTier({ ...base, memoryGb: 2 })).toBe('low');
    expect(initialTier({ ...base, cores: 2 })).toBe('low');
  });
  it('is conservative on touch devices and generous on discrete GPUs', () => {
    expect(initialTier({ ...base, coarsePointer: true })).toBe('medium');
    expect(initialTier({ ...base, renderer: 'NVIDIA GeForce RTX 3060' })).toBe('ultra');
    expect(initialTier({ ...base, cores: 4 })).toBe('medium');
  });
});

describe('AdaptiveController', () => {
  const run = (c: AdaptiveController, ms: number, seconds: number) => {
    let t = c.tier;
    for (let i = 0; i < (seconds * 1000) / ms; i++) t = c.sample(ms / 1000);
    return t;
  };
  it('drops a tier after sustained slow frames', () => {
    expect(run(new AdaptiveController('high'), 40, 2.1)).toBe('medium');
  });
  it('never drops below low', () => {
    expect(run(new AdaptiveController('low'), 60, 10)).toBe('low');
  });
  it('raises only after 6 s of fast frames and at most once after a drop', () => {
    const c = new AdaptiveController('high');
    run(c, 40, 2.1); // -> medium
    expect(run(c, 8, 4)).toBe('medium');
    expect(run(c, 8, 4)).toBe('high');
    run(c, 40, 2.1); // -> medium again
    expect(run(c, 8, 20)).toBe('medium'); // no oscillation
  });
  it('ignores huge gaps such as a hidden tab', () => {
    const c = new AdaptiveController('high');
    expect(c.sample(5)).toBe('high');
  });
});
