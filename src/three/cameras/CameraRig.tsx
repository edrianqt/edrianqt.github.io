import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { projects } from '../../data/projects';
import { scrollState, type Anchor } from '../../lib/scroll';
import { FRAME_H, FRAME_W, STACK_POS, framePositions, frameYaw } from '../scenes/layout';
import { coreState, damp, galleryState, pointer, systemsState } from '../state';

export type Key = {
  y: number;
  pos: THREE.Vector3;
  target: THREE.Vector3;
  explode: number;
  align: number;
  f: number;
  core: number;
  gallery: number;
  systems: number;
};

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/**
 * Build the camera keyframes from section anchors. Pure function of layout, so it is
 * rebuilt only when anchors or aspect change, never per frame.
 */
export function buildKeys(anchors: Anchor[], vh: number, aspect: number, fovDeg: number): Key[] {
  const narrow = aspect < 0.9;
  const get = (id: string) => anchors.find((a) => a.id === id);
  const centre = (a: Anchor) => Math.max(0, a.top + a.height / 2 - vh / 2);
  const keys: Key[] = [];
  const base = { explode: 0.15, align: 0, f: 0, core: 1, gallery: 0, systems: 0 };

  keys.push({
    ...base,
    y: 0,
    core: 0,
    pos: narrow ? v(0, 0, 17) : v(0, 0.2, 11),
    target: narrow ? v(0, -2.6, 0) : v(-2.7, 0, 0),
  });

  const eng = get('engineer');
  if (eng)
    keys.push({
      ...base,
      y: centre(eng),
      explode: 1,
      pos: narrow ? v(0, 1.5, 15) : v(0.6, 1.2, 12.5),
      target: narrow ? v(0, -3.4, 0) : v(3.9, 0, 0),
    });

  const track = get('work-track');
  if (track) {
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(fovDeg / 2));
    const fill = narrow ? 0.88 : 0.46;
    const d = FRAME_W / fill / (2 * tanHalf * aspect);
    const n = projects.length;
    const span = Math.max(1, track.height - vh);
    framePositions.forEach((fp, i) => {
      const yaw = frameYaw[i]!;
      const shift = narrow ? v(0, -FRAME_H * 0.62, 0) : v(-FRAME_W * 0.36, 0, 0);
      shift.applyAxisAngle(v(0, 1, 0), yaw);
      const target = fp.clone().add(shift);
      const pos = target.clone().add(v(0, 0.25, d).applyAxisAngle(v(0, 1, 0), yaw));
      keys.push({
        ...base,
        y: track.top + (span * i) / (n - 1),
        explode: 0,
        f: i,
        core: 0,
        gallery: 1,
        pos,
        target,
      });
    });
  }

  const sys = get('systems');
  if (sys)
    keys.push({
      ...base,
      y: centre(sys),
      f: projects.length - 1,
      core: 0,
      systems: 1,
      pos: narrow ? STACK_POS.clone().add(v(0, 1.5, 17)) : STACK_POS.clone().add(v(-1.8, 2.2, 13.5)),
      target: narrow ? STACK_POS.clone().add(v(0, -3.4, 0)) : STACK_POS.clone().add(v(-3.3, -0.2, 0)),
    });

  const cap = get('capabilities');
  if (cap)
    keys.push({
      ...base,
      y: centre(cap),
      explode: 0.4,
      f: projects.length - 1,
      gallery: track ? 1 : 0,
      systems: 1,
      pos: v(17, 11, 7),
      target: v(0, -1, -42),
    });

  const jr = get('journey');
  if (jr)
    keys.push({
      ...base,
      y: centre(jr),
      explode: 0.3,
      pos: narrow ? v(0, 10, 18) : v(0, 1, 22),
      target: narrow ? v(0, 10, 0) : v(4.6, 0, 0),
    });

  const lab = get('lab');
  if (lab)
    keys.push({
      ...base,
      y: centre(lab),
      explode: 1,
      pos: narrow ? v(0, -10, 14) : v(-1.5, 0.6, 6.8),
      target: narrow ? v(0, -10, 0) : v(0, 0, 0),
    });

  const ct = get('contact');
  if (ct)
    keys.push({
      ...base,
      y: centre(ct),
      explode: 0,
      align: 1,
      pos: narrow ? v(0, 0, 17) : v(0, 0.3, 10.5),
      target: narrow ? v(0, -3.6, 0) : v(-2.7, 0, 0),
    });

  keys.sort((a, b) => a.y - b.y);
  // Guarantee strictly increasing y so interpolation never divides by zero.
  for (let i = 1; i < keys.length; i++) if (keys[i]!.y <= keys[i - 1]!.y) keys[i]!.y = keys[i - 1]!.y + 1;
  return keys;
}

/** Find the segment for scroll y and its eased local t. Pure, unit-tested. */
export function segment(keys: { y: number }[], y: number): [number, number, number] {
  if (keys.length === 0) return [0, 0, 0];
  if (y <= keys[0]!.y) return [0, 0, 0];
  const last = keys.length - 1;
  if (y >= keys[last]!.y) return [last, last, 0];
  let i = 0;
  while (i < last && keys[i + 1]!.y < y) i++;
  const a = keys[i]!;
  const b = keys[i + 1]!;
  const t = (y - a.y) / (b.y - a.y);
  return [i, i + 1, t * t * (3 - 2 * t)];
}

export function CameraRig() {
  const { camera, size } = useThree();
  const state = useRef({
    keys: [] as Key[],
    version: -1,
    aspect: 0,
    handoffEnd: Infinity,
    handoffFade: false,
  });
  const tmp = useMemo(
    () => ({
      pos: new THREE.Vector3(),
      target: new THREE.Vector3(),
      look: new THREE.Vector3(0, 0, 0),
      first: true,
    }),
    [],
  );

  useFrame((_, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / Math.max(1, size.height);
    const s = state.current;
    if (s.version !== scrollState.version || Math.abs(s.aspect - aspect) > 0.01) {
      s.keys = buildKeys(scrollState.anchors, scrollState.vh, aspect, cam.fov);
      s.version = scrollState.version;
      s.aspect = aspect;
      // The hero hand-off (portrait particles -> core) runs until the next section that owns the camera.
      const track = scrollState.anchors.find((x) => x.id === 'work-track');
      const eng = scrollState.anchors.find((x) => x.id === 'engineer');
      // Spatial gallery: the core disassembles before the flight. Otherwise it holds until the keyframes take over.
      s.handoffFade = !!track;
      s.handoffEnd = track
        ? track.top
        : eng
          ? Math.max(0, eng.top + eng.height / 2 - scrollState.vh / 2)
          : Infinity;
    }
    if (s.keys.length === 0) return;
    const [ia, ib, t] = segment(s.keys, scrollState.y);
    const a = s.keys[ia]!;
    const b = s.keys[ib]!;
    const L = THREE.MathUtils.lerp;
    tmp.pos.lerpVectors(a.pos, b.pos, t);
    tmp.target.lerpVectors(a.target, b.target, t);
    coreState.explode = L(a.explode, b.explode, t);
    coreState.align = L(a.align, b.align, t);
    const keyed = L(a.core, b.core, t);
    // After the hero, the core assembles where the portrait was, as its particles stream in.
    const vh = Math.max(1, scrollState.vh);
    const y = scrollState.y;
    const S = THREE.MathUtils.smoothstep;
    const fade = s.handoffFade ? 1 - S(y, s.handoffEnd - vh * 0.7, s.handoffEnd) : 1;
    const handoff = y < s.handoffEnd ? S(y, vh * 0.42, vh * 1.25) * fade : 0;
    coreState.presence = Math.max(keyed, handoff);
    coreState.assemble = Math.max(S(keyed, 0, 1), handoff);
    galleryState.f = L(a.f, b.f, t);
    galleryState.presence = L(a.gallery, b.gallery, t);
    systemsState.presence = L(a.systems, b.systems, t);

    // Pointer parallax (desktop only; pointer stays at 0 on touch).
    tmp.pos.x += pointer.x * 0.45;
    tmp.pos.y += pointer.y * 0.28;

    if (tmp.first) {
      cam.position.copy(tmp.pos);
      tmp.look.copy(tmp.target);
      tmp.first = false;
    } else {
      const k = damp(4.2, dt);
      cam.position.lerp(tmp.pos, k);
      tmp.look.lerp(tmp.target, k);
    }
    cam.lookAt(tmp.look);
  });
  return null;
}
