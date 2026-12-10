import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Budget } from '../performance/quality';
import { simplex3 } from '../shaders/noise';
import { coreState, damp, pointer } from '../state';

const LIME = new THREE.Color('#FF5A36');

/** Even points on a sphere (Fibonacci lattice). */
function fibonacci(n: number, radius: number, out: THREE.Vector3[] = []) {
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = golden * i;
    out.push(new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r).multiplyScalar(radius));
  }
  return out;
}

/** Deterministic pseudo random, so server and client (and every reload) build the same object. */
function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/* ---------------- the living centre ---------------- */

function Heart({ detail, glow }: { detail: number; glow: boolean }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uLime: { value: LIME },
          uGlow: { value: glow ? 1 : 0.55 },
          uOpen: { value: 0 },
        },
        vertexShader: /* glsl */ `
          uniform float uTime; uniform float uOpen;
          varying vec3 vN; varying vec3 vView; varying float vNoise; varying vec3 vP;
          ${simplex3}
          void main(){
            float n = snoise(normal * 1.6 + vec3(uTime * .18));
            float ridges = 1. - abs(snoise(normal * 3.2 - vec3(uTime * .12)));
            vNoise = ridges;
            vec3 p = position * (1. + n * .08 + ridges * .05 + uOpen * .06);
            vP = p;
            vec4 mv = modelViewMatrix * vec4(p, 1.);
            vN = normalize(normalMatrix * normal);
            vView = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uLime; uniform float uGlow; uniform float uTime;
          varying vec3 vN; varying vec3 vView; varying float vNoise; varying vec3 vP;
          void main(){
            float fres = pow(1. - max(dot(vN, vView), 0.), 2.6);
            vec3 base = vec3(.045, .052, .062);
            // circuit veins: thin bands of the ridge field
            float vein = smoothstep(.93, .985, vNoise);
            float scan = .5 + .5 * sin(vP.y * 18. - uTime * 2.2);
            vec3 col = base + vec3(.10, .11, .12) * fres;
            col += uLime * vein * (.35 + .65 * scan) * uGlow;
            col += uLime * fres * .35 * uGlow;
            gl_FragColor = vec4(col, 1.);
          }`,
      }),
    [glow],
  );
  const geo = useMemo(() => new THREE.IcosahedronGeometry(0.82, detail), [detail]);
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);
  useFrame((s) => {
    mat.uniforms.uTime!.value = s.clock.elapsedTime;
    mat.uniforms.uOpen!.value = coreState.explode;
  });
  return <mesh geometry={geo} material={mat} />;
}

/* ---------------- armour plates ---------------- */

function Plates({ count }: { count: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const { camera } = useThree();
  const data = useMemo(() => {
    const rand = rng(7);
    const normals = fibonacci(count, 1).map((v) => v.normalize());
    const sizes = normals.map(() => 0.17 + rand() * 0.13);
    const delay = normals.map(() => rand());
    const lift = new Float32Array(count);
    return { normals, sizes, delay, lift };
  }, [count]);
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 0.09), []);
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2b313a',
        metalness: 0.9,
        roughness: 0.34,
        envMapIntensity: 1.1,
      }),
    [],
  );
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);

  // Scratch objects reused every frame (no per-frame allocation).
  const tmp = useMemo(
    () => ({
      o: new THREE.Object3D(),
      ray: new THREE.Raycaster(),
      ndc: new THREE.Vector2(),
      sphere: new THREE.Sphere(new THREE.Vector3(), 1.25),
      hit: new THREE.Vector3(),
      hitDir: new THREE.Vector3(),
      inv: new THREE.Matrix4(),
      world: new THREE.Vector3(),
    }),
    [],
  );

  useFrame((_, dt) => {
    const mesh = ref.current;
    if (!mesh || coreState.presence < 0.02) return;
    const { o, ray, ndc, sphere, hit, hitDir, inv } = tmp;

    // Pointer ray against the core's bounding sphere, in the plates' local space.
    let hasHit = false;
    if (pointer.active) {
      ndc.set(pointer.x, pointer.y);
      ray.setFromCamera(ndc, camera);
      mesh.getWorldPosition(sphere.center);
      if (ray.ray.intersectSphere(sphere, hit)) {
        inv.copy(mesh.matrixWorld).invert();
        hitDir.copy(hit).applyMatrix4(inv).normalize();
        hasHit = true;
      }
    }

    const e = coreState.explode;
    const k = damp(9, dt);
    for (let i = 0; i < data.normals.length; i++) {
      const n = data.normals[i]!;
      const target = hasHit ? THREE.MathUtils.smoothstep(n.dot(hitDir), 0.86, 0.985) * 0.42 : 0;
      data.lift[i]! += (target - data.lift[i]!) * k;
      // Staggered opening: each plate starts at its own delay.
      const open = THREE.MathUtils.clamp((e * 1.5 - data.delay[i]! * 0.5) / 1, 0, 1);
      // Assembly: each plate flies in from outside on its own delay and grows into place.
      const arrive = THREE.MathUtils.clamp(coreState.assemble * 1.6 - data.delay[i]! * 0.6, 0, 1);
      const settle = arrive * arrive * (3 - 2 * arrive);
      const r = 1.18 + open * 0.95 + data.lift[i]! + (1 - settle) * (2.6 + data.delay[i]! * 3.2);
      o.position.copy(n).multiplyScalar(r);
      o.lookAt(0, 0, 0);
      const s = data.sizes[i]! * (1 - open * 0.25) * Math.max(0.001, settle);
      o.scale.set(s, s, 1);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={ref} args={[geo, mat, count]} frustumCulled={false} />;
}

/* ---------------- orbital rings ---------------- */

const ringAxes = [
  new THREE.Euler(1.2, 0.2, 0),
  new THREE.Euler(-0.4, 0.9, 0.5),
  new THREE.Euler(0.3, -0.7, 1.1),
  new THREE.Euler(1.9, 0.4, -0.6),
];
const aligned = new THREE.Euler(Math.PI / 2 - 0.25, 0, 0.18);

function Rings({ extra }: { extra: boolean }) {
  const groups = useRef<(THREE.Group | null)[]>([]);
  const radii = useMemo(() => (extra ? [2.05, 2.45, 2.9, 3.35] : [2.05, 2.45, 2.9]), [extra]);
  const ringMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({ color: '#F5F5F1', transparent: true, opacity: 0.32, depthWrite: false }),
    [],
  );
  const tickMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#FF5A36' }), []);
  const geos = useMemo(() => radii.map((r) => new THREE.TorusGeometry(r, 0.006, 4, 220)), [radii]);
  const tickGeo = useMemo(() => new THREE.BoxGeometry(0.012, 0.09, 0.012), []);
  const ticks = useRef<THREE.InstancedMesh>(null);
  const TICKS = 48;

  useEffect(() => {
    const m = ticks.current;
    if (!m) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < TICKS; i++) {
      const a = (i / TICKS) * Math.PI * 2;
      o.position.set(Math.cos(a) * radii[0]!, Math.sin(a) * radii[0]!, 0);
      o.rotation.set(0, 0, a);
      o.scale.setScalar(i % 6 === 0 ? 1.8 : 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [radii]);

  useEffect(
    () => () => (geos.forEach((g) => g.dispose()), tickGeo.dispose(), ringMat.dispose(), tickMat.dispose()),
    [geos, tickGeo, ringMat, tickMat],
  );

  const q = useMemo(
    () => ({
      a: new THREE.Quaternion(),
      b: new THREE.Quaternion(),
      spin: new THREE.Quaternion(),
      z: new THREE.Vector3(0, 0, 1),
    }),
    [],
  );

  useFrame((s, dt) => {
    if (coreState.presence < 0.02) return;
    const t = s.clock.elapsedTime;
    const al = coreState.align;
    groups.current.forEach((g, i) => {
      if (!g) return;
      q.a.setFromEuler(ringAxes[i]!);
      q.b.setFromEuler(aligned);
      q.a.slerp(q.b, al);
      // Spin around the ring's own axis; aligned rings spin together, like gears meshing.
      q.spin.setFromAxisAngle(q.z, t * (0.12 + i * 0.05) * (i % 2 ? -1 : 1) * (1 - al * 0.7));
      q.a.multiply(q.spin);
      g.quaternion.slerp(q.a, damp(6, dt));
      // Rings draw outward from the core as it assembles, outer rings last.
      const grow = THREE.MathUtils.clamp(coreState.assemble * 1.5 - i * 0.15, 0, 1);
      g.scale.setScalar(Math.max(0.001, grow * grow * (3 - 2 * grow)));
    });
  });

  return (
    <>
      {radii.map((_, i) => (
        <group key={i} ref={(el) => void (groups.current[i] = el)}>
          <mesh geometry={geos[i]} material={ringMat} />
          {i === 0 && <instancedMesh ref={ticks} args={[tickGeo, tickMat, TICKS]} />}
        </group>
      ))}
    </>
  );
}

/* ---------------- network nodes and data paths ---------------- */

function Network({ count }: { count: number }) {
  const group = useRef<THREE.Group>(null);
  const { nodes, lineGeo } = useMemo(() => {
    const rand = rng(3);
    const nodes = fibonacci(count, 1).map((v) => v.multiplyScalar(2.0 + rand() * 1.3));
    const pos: number[] = [];
    const along: number[] = [];
    const seed: number[] = [];
    const seen = new Set<string>();
    nodes.forEach((a, i) => {
      const nearest = nodes
        .map((b, j) => ({ j, d: a.distanceToSquared(b) }))
        .filter((x) => x.j !== i)
        .sort((x, y) => x.d - y.d)
        .slice(0, 2);
      for (const { j } of nearest) {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const b = nodes[j]!;
        // Circuit-like: route through a corner point instead of a straight chord.
        const corner = new THREE.Vector3(b.x, a.y, (a.z + b.z) / 2);
        const s = rand();
        const segs: [THREE.Vector3, THREE.Vector3, number, number][] = [
          [a, corner, 0, 0.5],
          [corner, b, 0.5, 1],
        ];
        for (const [p, q2, t0, t1] of segs) {
          pos.push(p.x, p.y, p.z, q2.x, q2.y, q2.z);
          along.push(t0, t1);
          seed.push(s, s);
        }
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aT', new THREE.Float32BufferAttribute(along, 1));
    g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1));
    return { nodes, lineGeo: g };
  }, [count]);

  const lineMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uLime: { value: LIME } },
        vertexShader: /* glsl */ `
          attribute float aT; attribute float aSeed; varying float vT; varying float vSeed;
          void main(){ vT = aT; vSeed = aSeed; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform vec3 uLime; varying float vT; varying float vSeed;
          void main(){
            float head = fract(uTime * (.18 + vSeed * .35) + vSeed * 7.);
            float d = vT - head;
            float pulse = smoothstep(.14, 0., abs(d)) * step(d, 0.02) * step(.35, vSeed);
            vec3 col = mix(vec3(.55, .58, .62) * .22, uLime, pulse);
            gl_FragColor = vec4(col, .3 + pulse * .9);
          }`,
      }),
    [],
  );
  const nodeGeo = useMemo(() => new THREE.SphereGeometry(0.017, 8, 6), []);
  const nodeMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#b9bec6' }), []);
  const inst = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const m = inst.current;
    if (!m) return;
    const o = new THREE.Object3D();
    nodes.forEach((n, i) => {
      o.position.copy(n);
      o.scale.setScalar(i % 9 === 0 ? 1.6 : 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, [nodes]);
  useEffect(
    () => () => (lineGeo.dispose(), lineMat.dispose(), nodeGeo.dispose(), nodeMat.dispose()),
    [lineGeo, lineMat, nodeGeo, nodeMat],
  );

  useFrame((s, dt) => {
    if (coreState.presence < 0.02) return;
    lineMat.uniforms.uTime!.value = s.clock.elapsedTime;
    const g = group.current;
    if (g) {
      g.rotation.y += dt * 0.035;
      const sc = (1 + coreState.explode * 0.35) * Math.max(0.001, coreState.assemble);
      g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, sc, damp(4, dt)));
    }
  });

  return (
    <group ref={group}>
      <lineSegments geometry={lineGeo} material={lineMat} />
      <instancedMesh ref={inst} args={[nodeGeo, nodeMat, nodes.length]} />
    </group>
  );
}

/* ---------------- assembly ---------------- */

export function EngineeringCore({ budget }: { budget: Budget }) {
  const root = useRef<THREE.Group>(null);
  useFrame((s, dt) => {
    const g = root.current;
    if (!g) return;
    g.visible = coreState.presence > 0.02;
    if (!g.visible) return;
    const a = coreState.assemble;
    g.scale.setScalar(0.25 + 0.75 * a * a * (3 - 2 * a));
    const t = s.clock.elapsedTime;
    // Ambient drift plus a lean toward the pointer.
    const k = damp(2.5, dt);
    g.rotation.y += (t * 0.06 + pointer.x * 0.35 - g.rotation.y) * k;
    g.rotation.x += (Math.sin(t * 0.3) * 0.06 - pointer.y * 0.22 - g.rotation.x) * k;
  });
  return (
    <group ref={root}>
      <Heart detail={budget.coreDetail} glow={budget.glow} />
      <Plates key={budget.plates} count={budget.plates} />
      <Rings extra={budget.extraRings} />
      <Network key={budget.nodes} count={budget.nodes} />
    </group>
  );
}
