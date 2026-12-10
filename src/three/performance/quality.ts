/**
 * Centralized rendering quality. One store, read by the scene each frame (no React re-renders)
 * and by React through useSyncExternalStore for the settings control.
 */
export type Tier = 'ultra' | 'high' | 'medium' | 'low' | 'off';
export type Setting = 'auto' | Exclude<Tier, 'ultra'>;

export const TIERS: Tier[] = ['off', 'low', 'medium', 'high', 'ultra'];

export type Budget = {
  dpr: number;
  plates: number;
  nodes: number;
  dust: number;
  coreDetail: number;
  glow: boolean;
  extraRings: boolean;
};

export const budgets: Record<Exclude<Tier, 'off'>, Budget> = {
  ultra: { dpr: 2, plates: 320, nodes: 180, dust: 2400, coreDetail: 24, glow: true, extraRings: true },
  high: { dpr: 1.75, plates: 240, nodes: 140, dust: 1600, coreDetail: 18, glow: true, extraRings: false },
  medium: { dpr: 1.25, plates: 160, nodes: 100, dust: 900, coreDetail: 12, glow: false, extraRings: false },
  low: { dpr: 1, plates: 96, nodes: 60, dust: 400, coreDetail: 8, glow: false, extraRings: false },
};

export type Capabilities = {
  webgl: boolean;
  resizeObserver?: boolean;
  reducedMotion: boolean;
  coarsePointer: boolean;
  cores: number;
  memoryGb?: number;
  renderer?: string;
};

/** Initial guess from capabilities. Pure, unit-tested. Never relies on screen width or user agent. */
export function initialTier(c: Capabilities): Tier {
  if (!c.webgl || c.resizeObserver === false || c.reducedMotion) return 'off';
  const r = (c.renderer ?? '').toLowerCase();
  const software = /swiftshader|llvmpipe|software|basic render/.test(r);
  if (software) return 'low';
  const discrete = /nvidia|geforce|rtx|radeon rx|apple m[2-9]|apple m1 (pro|max|ultra)/.test(r);
  const weakMemory = c.memoryGb !== undefined && c.memoryGb <= 2;
  if (weakMemory || c.cores <= 2) return 'low';
  if (c.coarsePointer) return c.cores >= 8 && !weakMemory ? 'medium' : 'low';
  if (discrete && c.cores >= 8) return 'ultra';
  if (c.cores >= 8) return 'high';
  return 'medium';
}

/**
 * Adaptive controller with hysteresis. Feed it frame times; it returns a new tier only when
 * the measured average justifies it. Drops quickly (2 s above 24 ms), rises slowly (6 s below
 * 12 ms) and at most once after any drop, so it cannot oscillate.
 */
export class AdaptiveController {
  private acc = 0;
  private frames = 0;
  private window = 0;
  private goodFor = 0;
  private dropped = false;
  private raisedAfterDrop = false;

  constructor(
    public tier: Tier,
    private ceiling: Tier = 'ultra',
  ) {}

  /** @param dt seconds since last frame. Returns the tier to use now. */
  sample(dt: number): Tier {
    if (this.tier === 'off' || dt <= 0 || dt > 0.5) return this.tier; // ignore tab switches
    this.acc += dt;
    this.frames++;
    this.window += dt;
    if (this.window < 2) return this.tier;
    const avgMs = (this.acc / this.frames) * 1000;
    this.acc = this.frames = this.window = 0;
    const i = TIERS.indexOf(this.tier);
    if (avgMs > 24 && i > 1) {
      this.tier = TIERS[i - 1] as Tier;
      this.dropped = true;
      this.goodFor = 0;
    } else if (avgMs < 12) {
      this.goodFor += 2;
      const canRaise = !this.dropped || !this.raisedAfterDrop;
      if (this.goodFor >= 6 && canRaise && i < TIERS.indexOf(this.ceiling)) {
        this.tier = TIERS[i + 1] as Tier;
        if (this.dropped) this.raisedAfterDrop = true;
        this.goodFor = 0;
      }
    } else {
      this.goodFor = 0;
    }
    return this.tier;
  }
}

/* ---------- store ---------- */

type State = { ready: boolean; setting: Setting; tier: Tier; detected: Tier; reason: string };
const KEY = 'ens-v4-quality';

// Not ready until init() runs in the browser, so prerendered and hydrated markup match.
let state: State = { ready: false, setting: 'auto', tier: 'off', detected: 'off', reason: 'pending' };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const qualityStore = {
  get: () => state,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  /** Called once on the client. */
  init(c: Capabilities) {
    let saved: Setting = 'auto';
    try {
      const v = localStorage.getItem(KEY);
      if (v === 'auto' || v === 'high' || v === 'medium' || v === 'low' || v === 'off') saved = v;
    } catch {
      /* storage unavailable (private mode, in-app browsers) */
    }
    const detected = initialTier(c);
    const reason =
      c.resizeObserver === false
        ? 'ResizeObserver unavailable'
        : !c.webgl
          ? 'WebGL unavailable'
          : c.reducedMotion
            ? 'Reduced motion preferred'
            : 'Detected';
    state = {
      ready: true,
      setting: saved,
      detected,
      tier: detected === 'off' || saved === 'auto' ? detected : saved,
      reason,
    };
    emit();
  },
  set(setting: Setting) {
    try {
      localStorage.setItem(KEY, setting);
    } catch {
      /* ignore */
    }
    state = {
      ...state,
      setting,
      tier: state.detected === 'off' || setting === 'auto' ? state.detected : setting,
    };
    emit();
  },
  /** Adaptive updates from the render loop (only in auto). */
  adapt(tier: Tier) {
    if (state.setting !== 'auto' || tier === state.tier) return;
    state = { ...state, tier };
    emit();
  },
  /** WebGL context lost and not restored. */
  fail(reason: string) {
    state = { ...state, tier: 'off', detected: 'off', reason };
    emit();
  },
};

export function detectCapabilities(): Capabilities {
  let webgl = false;
  let renderer: string | undefined;
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2');
    if (gl) {
      webgl = true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      if (ext) renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    webgl = false;
  }
  const nav = navigator as Navigator & { deviceMemory?: number };
  return {
    webgl,
    resizeObserver: typeof ResizeObserver !== 'undefined',
    renderer,
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    coarsePointer: matchMedia('(pointer: coarse)').matches,
    cores: nav.hardwareConcurrency || 4,
    memoryGb: nav.deviceMemory,
  };
}
