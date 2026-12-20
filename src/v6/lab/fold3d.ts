/**
 * Fold study renderer (lazy-loaded; the only Three.js on the site).
 * One plane, 40×50 segments, spine fixed at x = 0. The fold line is the perpendicular bisector of
 * the corner and the pointer, pushed back so it never crosses the spine. Vertices past the line
 * wrap round a small cylinder and lie flat on the other side, so UVs stay continuous. The flat
 * paper under the flap is darkened near the crease as a simple self-shadow.
 * Renders on demand only: no loop runs while nothing changes.
 */
import {
  BufferAttribute,
  CanvasTexture,
  DoubleSide,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from 'three';

export const W = 1;
export const H = 1.25;
const R = 0.055;
const SEG_X = 40;
const SEG_Y = 50;

export type Vec = { x: number; y: number };
const C: Vec = { x: W, y: -H / 2 };
const FULL: Vec = { x: -W, y: -H / 2 };

/** Pointer target for a fold amount 0..1: the corner travels over the spine in a shallow arc. */
export function pointAt(t: number): Vec {
  return { x: C.x + (FULL.x - C.x) * t, y: C.y + (FULL.y - C.y) * t + 0.32 * Math.sin(Math.PI * t) };
}

/** Pure fold of one vertex; exported for tests. */
export function foldVertex(v: Vec, p: Vec): { x: number; y: number; z: number; d: number } {
  const dx = C.x - p.x;
  const dy = C.y - p.y;
  const len = Math.hypot(dx, dy);
  if (len < 1e-4) return { x: v.x, y: v.y, z: 0, d: -Infinity };
  const n = { x: dx / len, y: dy / len };
  let m = { x: (C.x + p.x) / 2, y: (C.y + p.y) / 2 };
  // Keep the spine on the flat side.
  const s0 = (0 - m.x) * n.x + (-H / 2 - m.y) * n.y;
  const s1 = (0 - m.x) * n.x + (H / 2 - m.y) * n.y;
  const push = Math.max(s0, s1);
  if (push > 0) m = { x: m.x + n.x * (push + 1e-4), y: m.y + n.y * (push + 1e-4) };
  const d = (v.x - m.x) * n.x + (v.y - m.y) * n.y;
  if (d <= 0) return { x: v.x, y: v.y, z: 0, d };
  const bx = v.x - n.x * d;
  const by = v.y - n.y * d;
  const arc = Math.PI * R;
  if (d < arc) {
    const th = d / R;
    return { x: bx + n.x * R * Math.sin(th), y: by + n.y * R * Math.sin(th), z: R * (1 - Math.cos(th)), d };
  }
  return { x: bx - n.x * (d - arc), y: by - n.y * (d - arc), z: 2 * R, d };
}

export type FoldApi = {
  setAmount: (t: number) => void;
  animateTo: (t: number, ms: number) => void;
  amount: () => number;
  dispose: () => void;
};

export function createFold(canvas: HTMLCanvasElement, front: HTMLCanvasElement, back: HTMLCanvasElement, onLost: () => void, onChange: (t: number) => void): FoldApi {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 20);
  camera.position.set(0.02, -0.55, 4.4);
  camera.lookAt(0, -0.02, 0);

  const geo = new PlaneGeometry(W, H, SEG_X, SEG_Y);
  geo.translate(W / 2, 0, 0);
  const base = (geo.attributes.position as BufferAttribute).array.slice() as Float32Array;
  const shade = new Float32Array(base.length / 3).fill(1);
  geo.setAttribute('shade', new BufferAttribute(shade, 1));

  const tf = new CanvasTexture(front);
  const tb = new CanvasTexture(back);
  tf.colorSpace = tb.colorSpace = SRGBColorSpace;
  tf.anisotropy = tb.anisotropy = 4;
  const mat = new ShaderMaterial({
    side: DoubleSide,
    uniforms: { front: { value: tf }, back: { value: tb }, light: { value: new Vector3(-0.5, 0.6, 1).normalize() } },
    vertexShader: `
      attribute float shade;
      varying vec2 vUv; varying vec3 vN; varying float vShade;
      void main(){ vUv = uv; vShade = shade; vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform sampler2D front; uniform sampler2D back; uniform vec3 light;
      varying vec2 vUv; varying vec3 vN; varying float vShade;
      void main(){
        vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
        vec4 c = gl_FrontFacing ? texture2D(front, vUv) : texture2D(back, vec2(1.0 - vUv.x, vUv.y));
        float diff = 0.74 + 0.26 * max(dot(n, light), 0.0);
        gl_FragColor = vec4(c.rgb * diff * vShade, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new Mesh(geo, mat);
  mesh.position.x = 0;
  scene.add(mesh);

  let t = 0;
  let raf = 0;
  let anim = 0;
  let disposed = false;

  const apply = () => {
    const p = pointAt(t);
    const pos = geo.attributes.position as BufferAttribute;
    const arr = pos.array as Float32Array;
    let maxD = 0;
    const ds = new Float32Array(shade.length);
    for (let i = 0; i < shade.length; i++) {
      const f = foldVertex({ x: base[i * 3]!, y: base[i * 3 + 1]! }, p);
      arr[i * 3] = f.x;
      arr[i * 3 + 1] = f.y;
      arr[i * 3 + 2] = f.z;
      ds[i] = f.d;
      if (f.d > maxD) maxD = f.d;
    }
    // Self-shadow on the flat paper just under the flap, strongest at the crease.
    for (let i = 0; i < shade.length; i++) {
      const d = ds[i]!;
      shade[i] = d <= 0 && maxD > 0 && -d < maxD ? 1 - 0.22 * Math.exp(d / 0.12) * Math.min(1, maxD / 0.2) : 1;
    }
    pos.needsUpdate = true;
    (geo.attributes.shade as BufferAttribute).needsUpdate = true;
    geo.computeVertexNormals();
  };

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Fit the full spread (-W..W) with margin.
    const fitW = (2.3 * W) / camera.aspect;
    const fitH = H * 1.35;
    const need = Math.max(fitW, fitH);
    camera.position.z = need / 2 / Math.tan((camera.fov * Math.PI) / 360) + 0.2;
    camera.updateProjectionMatrix();
  };

  const render = () => {
    raf = 0;
    if (!disposed) renderer.render(scene, camera);
  };
  const request = () => {
    if (!raf) raf = requestAnimationFrame(render);
  };

  const ro = new ResizeObserver(() => {
    resize();
    request();
  });
  ro.observe(canvas);
  const lost = (e: Event) => {
    e.preventDefault();
    onLost();
  };
  canvas.addEventListener('webglcontextlost', lost);

  resize();
  apply();
  request();

  const setAmount = (v: number) => {
    cancelAnimationFrame(anim);
    t = Math.max(0, Math.min(1, v));
    apply();
    request();
    onChange(t);
  };

  return {
    setAmount,
    amount: () => t,
    animateTo: (target, ms) => {
      cancelAnimationFrame(anim);
      const from = t;
      const t0 = performance.now();
      const step = (now: number) => {
        const k = ms <= 0 ? 1 : Math.min(1, (now - t0) / ms);
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        t = from + (target - from) * e;
        apply();
        render();
        onChange(t);
        if (k < 1 && !disposed) anim = requestAnimationFrame(step);
      };
      anim = requestAnimationFrame(step);
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(anim);
      ro.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      geo.dispose();
      mat.dispose();
      tf.dispose();
      tb.dispose();
      renderer.dispose();
    },
  };
}
