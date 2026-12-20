/**
 * The world behind every page (immersive view): a night drafting room you fly through.
 * - A chrome E monogram at the start, a giant one at the far end, and a corridor of blueprint
 *   frames between them, all over an endless glowing grid floor in fog.
 * - Scrolling moves the camera along one spline; each route owns a stretch of it, and changing
 *   page flies the camera to the new stretch (cinematic, 1.4s, interruptible by later input).
 * - The cursor carries a cobalt light; its pool and pulse rings run across the floor.
 * - The hero monogram tilts toward the cursor on springs and spins with inertia when dragged.
 * - It renders only while something changes, drops pixel ratio when frames run slow, and
 *   disposes everything when immersive view is turned off.
 */
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  CatmullRomCurve3,
  Color,
  DirectionalLight,
  DoubleSide,
  EdgesGeometry,
  ExtrudeGeometry,
  FogExp2,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Raycaster,
  Scene,
  ShaderMaterial,
  Shape,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { E_PIECES } from './monogram';

export type WorldRoute = 'home' | 'work' | 'study' | 'about' | 'lab' | 'contact' | 'notfound';

/** Which stretch of the flight path each page scrolls through (0 = hero, 1 = the far monument). */
export const STRETCH: Record<WorldRoute, [number, number]> = {
  home: [0, 1],
  work: [0.32, 0.72],
  study: [0.5, 0.92],
  about: [0.14, 0.45],
  lab: [0.62, 1],
  contact: [0.84, 1],
  notfound: [0.9, 1],
};

export type WorldApi = {
  setScroll: (p: number) => void;
  setRoute: (r: WorldRoute, instant?: boolean) => void;
  pulse: (strength?: number) => void;
  setHeroVisible: (v: boolean) => void;
  dispose: () => void;
};

function studio(): Scene {
  const s = new Scene();
  s.add(new Mesh(new BoxGeometry(12, 8, 12), new MeshBasicMaterial({ color: '#05070c', side: BackSide })));
  const panel = (w: number, h: number, color: string, x: number, y: number, z: number, ry = 0, rx = 0) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color, side: DoubleSide }));
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, 0);
    s.add(m);
  };
  panel(6, 2.2, '#f4f6ff', 0, 3.9, 0, 0, -Math.PI / 2);
  panel(0.6, 6, '#3d5cff', -5.9, 0.5, 1.5, Math.PI / 2);
  panel(0.5, 5, '#ffcf9a', 5.9, 0.2, -1, -Math.PI / 2);
  panel(4, 1, '#9fb2ff', 0, -1, -5.9);
  panel(11, 2.4, '#d6ddf2', 0, 1.7, 5.9);
  panel(11, 0.8, '#4d6bff', 0, -0.15, 5.9);
  panel(11, 0.25, '#ffffff', 0, 0.42, 5.9);
  panel(5, 3.2, '#d3dbf6', -5.9, 1.1, 3.2, Math.PI / 2);
  panel(0.35, 3.2, '#ffffff', -5.9, 1.1, 0.6, Math.PI / 2);
  panel(4, 2.6, '#6f86ff', 5.9, 0.6, 3, -Math.PI / 2);
  return s;
}

/** Deterministic pseudo-random sequence so the corridor is the same on every visit. */
function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWorld(
  canvas: HTMLCanvasElement,
  opts: { route: WorldRoute; intro: boolean; onLost: () => void; onTooSlow?: () => void },
): WorldApi {
  // Phones and touch tablets: fewer pixels, shorter view, no idle animation loop.
  const light = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
  const renderer = new WebGLRenderer({ canvas, antialias: !light, alpha: false, powerPreference: light ? 'low-power' : 'high-performance' });
  let dpr = Math.min(window.devicePixelRatio || 1, light ? 1.25 : 1.75);
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.setClearColor('#07090e');

  const scene = new Scene();
  scene.fog = new FogExp2('#07090e', light ? 0.075 : 0.055);
  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(studio(), 0.02).texture;
  scene.environment = env;

  const camera = new PerspectiveCamera(34, 1, 0.1, 120);

  // ——— Monograms ———
  const shapes = E_PIECES.map((pts) => {
    const s = new Shape();
    pts.forEach(([x, y], i) => (i ? s.lineTo((x - 8) / 8, (8 - y) / 8) : s.moveTo((x - 8) / 8, (8 - y) / 8)));
    s.closePath();
    return s;
  });
  const eGeo = new ExtrudeGeometry(shapes, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.045, bevelSegments: 6, curveSegments: 4 });
  eGeo.center();
  const rim = { uRim: { value: new Color('#5b7bff') }, uGlow: { value: 0.35 } };
  const chrome = new MeshPhysicalMaterial({ color: '#e8ecf6', metalness: 1, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.6 });
  chrome.onBeforeCompile = (shader) => {
    shader.uniforms.uRim = rim.uRim;
    shader.uniforms.uGlow = rim.uGlow;
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'uniform vec3 uRim;\nuniform float uGlow;\nvoid main() {')
      .replace(
        '#include <dithering_fragment>',
        'float fr = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);\ngl_FragColor.rgb += uRim * fr * uGlow;\n#include <dithering_fragment>',
      );
  };
  const hero = new Group();
  const heroE = new Mesh(eGeo, chrome);
  heroE.scale.setScalar(0.82);
  hero.add(heroE);
  scene.add(hero);
  const far = new Mesh(eGeo, chrome);
  far.scale.setScalar(2.8);
  far.position.set(6.8, 2.6, -40);
  scene.add(far);

  // ——— Corridor of blueprint frames ———
  const r = rng(7);
  const frameMat = new LineBasicMaterial({ color: '#5b7bff', transparent: true, opacity: 0.55 });
  const paneMat = new MeshBasicMaterial({ color: '#3352f0', transparent: true, opacity: 0.05, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
  const frames = new Group();
  const frameGeos: (BoxGeometry | EdgesGeometry | PlaneGeometry)[] = [];
  for (let i = 0; i < (light ? 14 : 26); i++) {
    const side = i % 2 ? 1 : -1;
    const h = 1.6 + r() * 3.4;
    const w = 0.8 + r() * 2.2;
    const box = new BoxGeometry(w, h, 0.02);
    const edges = new EdgesGeometry(box);
    const pane = new PlaneGeometry(w, h);
    frameGeos.push(box, edges, pane);
    const g = new Group();
    g.add(new LineSegments(edges, frameMat));
    g.add(new Mesh(pane, paneMat));
    g.position.set(side * (2.6 + r() * 3.2), -1.25 + h / 2, -3 - i * 1.25 - r() * 0.8);
    g.rotation.y = side * (0.4 + r() * 0.7);
    frames.add(g);
  }
  scene.add(frames);

  // ——— Lights ———
  const key = new DirectionalLight('#fff4e8', 1.4);
  key.position.set(-3, 4, 5);
  scene.add(key);
  const cursorLight = new PointLight('#6f8bff', 10, 10, 1.6);
  scene.add(cursorLight);

  // ——— Floor: endless blueprint grid with a light pool and pulse rings ———
  const floorU = {
    uLight: { value: new Vector2(0, 0) },
    uRing: { value: new Vector2(0, 0) },
    uRingT: { value: 10 },
    uRingK: { value: 1 },
    uCam: { value: new Vector2(0, 0) },
  };
  const floorGeo = new PlaneGeometry(90, 90);
  const floorMat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: floorU,
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      uniform vec2 uLight; uniform vec2 uRing; uniform float uRingT; uniform float uRingK; uniform vec2 uCam; varying vec3 vW;
      float grid(vec2 p, float s, float w){ vec2 q = p / s; vec2 g = abs(fract(q - 0.5) - 0.5) / (fwidth(q) * w); return 1.0 - min(min(g.x, g.y), 1.0); }
      void main(){
        vec2 p = vW.xz;
        float fine = grid(p, 0.25, 1.0) * 0.45;
        float major = grid(p, 1.0, 1.3) * 1.1;
        float d = length(p - uLight);
        float pool = exp(-d * d * 0.8);
        float rd = length(p - uRing);
        float ring = exp(-pow((rd - uRingT * 6.0) * 2.2, 2.0)) * exp(-uRingT * 1.4) * uRingK;
        float fade = exp(-length(p - uCam) * 0.07);
        float lines = (fine + major) * (0.34 + pool * 1.5 + ring * 3.0);
        vec3 col = vec3(0.36, 0.48, 1.0) * lines + vec3(0.2, 0.3, 0.95) * (pool * 0.18 + ring * 0.5);
        gl_FragColor = vec4(col, clamp(lines * 0.9 + pool * 0.35 + ring * 0.4, 0.0, 1.0) * fade);
      }`,
  });
  const floor = new Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.25;
  scene.add(floor);

  // ——— Flight path ———
  const path = new CatmullRomCurve3([
    new Vector3(0, 0.15, 5.2),
    new Vector3(-1.6, 1.5, 1.4),
    new Vector3(0.6, 1.1, -5),
    new Vector3(-0.8, 1.6, -13),
    new Vector3(0.9, 1.2, -21),
    new Vector3(0, 2.2, -27),
  ]);
  const look = new CatmullRomCurve3([
    new Vector3(0.35, 0, 0),
    new Vector3(0.6, -0.1, -4),
    new Vector3(-0.2, 0.2, -12),
    new Vector3(0.3, 0.4, -20),
    new Vector3(0.6, 1.5, -30),
    new Vector3(1.6, 2.4, -38),
  ]);

  // ——— State ———
  let disposed = false;
  let route = opts.route;
  let scroll = 0;
  let heroVisible = true;
  const pointer = { x: 0.35, y: 0.1, last: performance.now() };
  const rot = { y: -0.62, x: 0.1, vy: 0, vx: 0 };
  const drag = { on: false, x: 0, id: -1 };
  const camPos = new Vector3();
  const camLook = new Vector3();
  const fly = { on: false, start: 0, dur: 1400, fromPos: new Vector3(), fromLook: new Vector3() };
  const target = (s: number) => {
    const [a, b] = STRETCH[route];
    const t = a + (b - a) * Math.max(0, Math.min(1, s));
    return { pos: path.getPointAt(t), look: look.getPointAt(t), t };
  };
  {
    const t0 = target(0);
    camPos.copy(t0.pos);
    camLook.copy(t0.look);
    if (opts.intro && route === 'home') {
      fly.on = true;
      fly.start = performance.now();
      fly.dur = 2200;
      fly.fromPos.set(0, -1.4, 11);
      fly.fromLook.copy(t0.look);
    }
  }

  const ray = new Raycaster();
  const floorPlane = new Plane(new Vector3(0, 1, 0), 1.25);
  const hit = new Vector3();
  let wakeUntil = performance.now() + 3000;
  let raf = 0;
  let last = performance.now();
  const frameTimes: number[] = [];

  const wake = (ms = 1200) => {
    wakeUntil = Math.max(wakeUntil, performance.now() + ms);
    if (!raf && !disposed) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };

  const onMove = (e: PointerEvent) => {
    pointer.x = (e.clientX / innerWidth) * 2 - 1;
    pointer.y = -((e.clientY / innerHeight) * 2 - 1);
    pointer.last = performance.now();
    if (drag.on && e.pointerId === drag.id) {
      rot.vy += (e.clientX - drag.x) * 0.0016;
      drag.x = e.clientX;
    }
    wake();
  };
  const onDown = (e: PointerEvent) => {
    // Drag the monogram from anywhere on the hero that is not a control.
    if (e.button !== 0 || !heroVisible) return;
    const t = e.target as HTMLElement;
    if (!t.closest('.hero') || t.closest('a,button,input,select,textarea,[role="slider"]')) return;
    drag.on = true;
    drag.x = e.clientX;
    drag.id = e.pointerId;
    api.pulse(0.6);
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerId === drag.id) drag.on = false;
  };
  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('pointerdown', onDown);
  addEventListener('pointerup', onUp);
  addEventListener('pointercancel', onUp);

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    hero.position.x = w > 900 ? 0.85 : 0;
    // On narrow screens the sculpture sits smaller, above the name.
    hero.scale.setScalar(w < 700 ? 0.62 : 1);
    hero.position.y = w < 700 ? 0.7 : 0;
    wake();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  function tick(now: number) {
    raf = 0;
    if (disposed) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    frameTimes.push(dt);
    if (frameTimes.length > 90) {
      const avg = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
      frameTimes.length = 0;
      if (avg > 0.025 && dpr > 1) {
        dpr = 1;
        renderer.setPixelRatio(1);
        resize();
      } else if (avg > 0.025 && dpr > 0.75) {
        dpr = 0.75;
        renderer.setPixelRatio(0.75);
        resize();
      } else if (avg > 0.045 && opts.onTooSlow) {
        // Still under ~22 fps at the lowest setting: hand over to the still poster.
        opts.onTooSlow();
        return;
      }
    }

    const idle = now - pointer.last > 2000;
    const tx = idle ? Math.sin(now / 2600) * 0.25 : pointer.x;
    const ty = idle ? Math.cos(now / 3100) * 0.12 : pointer.y;

    // Camera: either flying to a new stretch, or following the scroll.
    const tg = target(scroll);
    if (fly.on) {
      const k = Math.min(1, (now - fly.start) / fly.dur);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      camPos.lerpVectors(fly.fromPos, tg.pos, e);
      camLook.lerpVectors(fly.fromLook, tg.look, e);
      if (k >= 1) fly.on = false;
    } else {
      camPos.lerp(tg.pos, 1 - Math.pow(0.0008, dt)); // critically damped follow of the scroll
      camLook.lerp(tg.look, 1 - Math.pow(0.0008, dt));
    }
    // A little parallax from the cursor.
    camera.position.set(camPos.x + tx * 0.18, camPos.y + ty * 0.1, camPos.z);
    camera.lookAt(camLook);

    // Hero monogram: springs toward the cursor while the hero is on screen, slow turn otherwise.
    const k = 18;
    const c = 7;
    const tiltX = heroVisible ? -ty * 0.32 : 0.1;
    rot.vx += (k * (tiltX - rot.x) - c * rot.vx) * dt;
    rot.x += rot.vx * dt;
    const targetY = heroVisible ? -0.62 + tx * 0.45 : rot.y + dt * 0.3;
    rot.vy += k * 0.4 * (targetY - rot.y) * dt;
    rot.vy *= drag.on ? 0.9 : 0.94;
    rot.y += rot.vy;
    hero.rotation.set(rot.x, rot.y, 0);
    far.rotation.y = now / 9000;

    // The cursor's light, in front of the camera; its pool where the cursor ray meets the floor.
    ray.setFromCamera(new Vector2(tx, ty), camera);
    const dir = ray.ray.direction;
    cursorLight.position.copy(camera.position).addScaledVector(dir, 3.2);
    if (ray.ray.intersectPlane(floorPlane, hit)) floorU.uLight.value.set(hit.x, hit.z);
    floorU.uCam.value.set(camera.position.x, camera.position.z - 4);
    floor.position.set(Math.round(camera.position.x), -1.25, Math.round(camera.position.z) - 20);
    floorU.uRingT.value += dt;
    const near = 1 - Math.min(1, Math.hypot(tx - hero.position.x * 0.5, ty) / 1.4);
    rim.uGlow.value += (0.25 + (heroVisible ? near * 0.9 : 0.4) - rim.uGlow.value) * 0.08;

    renderer.render(scene, camera);

    const moving = fly.on || drag.on || Math.abs(rot.vy) > 0.0005 || camPos.distanceTo(tg.pos) > 0.002 || floorU.uRingT.value < 2;
    // On phones the hero does not idle-animate: it renders while you touch or scroll, then rests.
    if ((heroVisible && !light) || moving || now < wakeUntil) raf = requestAnimationFrame(tick);
  }

  const lost = (e: Event) => {
    e.preventDefault();
    opts.onLost();
  };
  canvas.addEventListener('webglcontextlost', lost);

  const api: WorldApi = {
    setScroll: (p) => {
      scroll = Math.max(0, Math.min(1, p));
      wake(600);
    },
    setRoute: (next, instant) => {
      if (next === route) return;
      route = next;
      if (instant) return wake();
      fly.on = true;
      fly.start = performance.now();
      fly.dur = 1400;
      fly.fromPos.copy(camPos);
      fly.fromLook.copy(camLook);
      api.pulse(1);
      wake(1600);
    },
    pulse: (strength = 1) => {
      floorU.uRing.value.copy(floorU.uLight.value);
      floorU.uRingT.value = 0;
      floorU.uRingK.value = strength;
      wake(2000);
    },
    setHeroVisible: (v) => {
      heroVisible = v;
      wake();
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerdown', onDown);
      removeEventListener('pointerup', onUp);
      removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('webglcontextlost', lost);
      eGeo.dispose();
      chrome.dispose();
      frameMat.dispose();
      paneMat.dispose();
      frameGeos.forEach((g) => g.dispose());
      floorGeo.dispose();
      floorMat.dispose();
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
  raf = requestAnimationFrame(tick);
  return api;
}
