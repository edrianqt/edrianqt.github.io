import { GraphicsBoundary, useRenderVisibility } from '../three/GraphicsBoundary';
import { ContextGuard } from '../three/ContextGuard';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { projects } from '../data/projects';
import { techs } from '../data/skills';
import { simplex3 } from '../three/shaders/noise';
import { budgets, qualityStore } from '../three/performance/quality';

type P = { param: number };
const LIME = new THREE.Color('#FF5A36');

/** Pointer in the canvas, shared by experiments (touch included: it is the experiment's input). */
function usePointer() {
  const { gl } = useThree();
  const p = useRef(new THREE.Vector2(9, 9));
  useEffect(() => {
    const el = gl.domElement;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      p.current.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    };
    const leave = () => p.current.set(9, 9);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerdown', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerdown', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [gl]);
  return p;
}

/* 01 GPU particles: positions advected in the vertex shader. */
function Particles({ param }: P) {
  const tier = qualityStore.get().tier;
  const count = tier === 'off' ? 0 : budgets[tier].dust * 12;
  const ptr = usePointer();
  const { viewport } = useThree();
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      p[i * 3] = Math.random() * 2 - 1;
      p[i * 3 + 1] = Math.random() * 2 - 1;
      p[i * 3 + 2] = Math.random();
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    return g;
  }, [count]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uT: { value: 0 },
          uP: { value: new THREE.Vector2() },
          uS: { value: new THREE.Vector2(1, 1) },
          uK: { value: 0.5 },
          uLime: { value: LIME },
        },
        vertexShader: /* glsl */ `
          uniform float uT; uniform vec2 uP; uniform vec2 uS; uniform float uK; varying float vA; varying float vHot;
          ${simplex3}
          void main(){
            vec3 s = position;
            float life = fract(s.z + uT * .05);
            vec2 q = s.xy * 1.3;
            // advect along a noise field for "life" steps (cheap: two evaluations)
            for (int i = 0; i < 2; i++) {
              float a = snoise(vec3(q * 1.4, uT * .08 + float(i))) * 3.14159 * 2.;
              q += vec2(cos(a), sin(a)) * life * (.25 + uK * .6);
            }
            vec2 world = q * uS * .5;
            vec2 d = world - uP;
            float f = smoothstep(.9, 0., length(d));
            world += normalize(d + .0001) * f * .6;
            vHot = f;
            vA = sin(life * 3.14159);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(world, 0., 1.);
            gl_PointSize = 1.6 + f * 2.5;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uLime; varying float vA; varying float vHot;
          void main(){ vec3 c = mix(vec3(.75,.78,.8), uLime, vHot); gl_FragColor = vec4(c, vA * .5); }`,
      }),
    [],
  );
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);
  useFrame((s) => {
    mat.uniforms.uT!.value = s.clock.elapsedTime;
    mat.uniforms.uK!.value = param;
    mat.uniforms.uS!.value.set(viewport.width, viewport.height);
    mat.uniforms.uP!.value.set((ptr.current.x * viewport.width) / 2, (ptr.current.y * viewport.height) / 2);
  });
  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

/* 02 Procedural geometry: displaced sphere with derivative normals. */
function Geometry({ param }: P) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#c9ced6',
        metalness: 0.7,
        roughness: 0.25,
        flatShading: false,
      }),
    [],
  );
  const shaderRef = useRef<THREE.WebGLProgramParametersWithUniforms | null>(null);
  useMemo(() => {
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uT = { value: 0 };
      sh.uniforms.uK = { value: 0.5 };
      sh.vertexShader = sh.vertexShader
        .replace(
          '#include <common>',
          `#include <common>\nuniform float uT; uniform float uK;\n${simplex3}\nfloat h(vec3 p){ return snoise(p*1.4+uT*.25)*.22*uK + snoise(p*4.+uT*.4)*.05*uK; }`,
        )
        .replace(
          '#include <beginnormal_vertex>',
          `vec3 pp = normalize(position);
           vec3 t1 = normalize(cross(pp, vec3(0.,1.,.001)));
           vec3 t2 = cross(pp, t1);
           float e = .01;
           vec3 p0 = pp * (1. + h(pp));
           vec3 pa = normalize(pp + t1*e); pa *= 1. + h(pa);
           vec3 pb = normalize(pp + t2*e); pb *= 1. + h(pb);
           vec3 objectNormal = normalize(cross(pa - p0, pb - p0));`,
        )
        .replace('#include <begin_vertex>', 'vec3 transformed = p0;');
      shaderRef.current = sh;
    };
  }, [mat]);
  const geo = useMemo(() => new THREE.IcosahedronGeometry(1.4, 64), []);
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);
  useFrame((s, dt) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uT!.value = s.clock.elapsedTime;
      shaderRef.current.uniforms.uK!.value = 0.2 + param * 1.8;
    }
    if (ref.current) ref.current.rotation.y += dt * 0.15;
  });
  return <mesh ref={ref} geometry={geo} material={mat} scale={1.4 / 1.4} />;
}

/* 03 Shader lab: fbm with domain warping and a moving light. */
function ShaderLab({ param }: P) {
  const { viewport } = useThree();
  const ptr = usePointer();
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uT: { value: 0 },
          uK: { value: 0.5 },
          uL: { value: new THREE.Vector2(0.3, 0.3) },
          uLime: { value: LIME },
        },
        vertexShader:
          'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
        fragmentShader: /* glsl */ `
          varying vec2 vUv; uniform float uT; uniform float uK; uniform vec2 uL; uniform vec3 uLime;
          ${simplex3}
          float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<5;i++){ s+=a*snoise(vec3(p,uT*.05)); p*=2.02; a*=.5; } return s; }
          float field(vec2 p){ vec2 q=vec2(fbm(p),fbm(p+5.2)); return fbm(p + q*(1.+uK*3.)); }
          void main(){
            vec2 p = vUv*3.;
            float h = field(p);
            float e = .01;
            vec3 n = normalize(vec3(field(p+vec2(e,0.))-h, field(p+vec2(0.,e))-h, .04));
            vec3 l = normalize(vec3(uL - vUv, .35));
            float diff = max(dot(n,l),0.);
            vec3 col = mix(vec3(.03,.035,.045), vec3(.55,.58,.62), diff);
            col += uLime * smoothstep(.55,.62,h*.5+.5) * .5;
            gl_FragColor = vec4(col,1.);
          }`,
      }),
    [],
  );
  const target = useMemo(() => new THREE.Vector2(), []);
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame((s) => {
    mat.uniforms.uT!.value = s.clock.elapsedTime;
    mat.uniforms.uK!.value = param;
    const t = s.clock.elapsedTime;
    if (ptr.current.x < 8) target.set(ptr.current.x * 0.5 + 0.5, ptr.current.y * 0.5 + 0.5);
    else target.set(0.5 + Math.cos(t * 0.4) * 0.35, 0.5 + Math.sin(t * 0.5) * 0.35);
    (mat.uniforms.uL!.value as THREE.Vector2).lerp(target, 0.08);
  });
  return (
    <mesh scale={[viewport.width, viewport.height, 1]}>
      <planeGeometry />
      <primitive object={mat} attach="material" />
    </mesh>
  );
}

/* 04 Data visualization: projects and technologies as a 3D force graph. */
function Graph({ param }: P) {
  const group = useRef<THREE.Group>(null);
  const { nodes, edges } = useMemo(() => {
    const names = [
      ...projects.map((p) => p.slug),
      ...techs.filter((t) => t.used.some((u) => projects.some((p) => p.slug === u))).map((t) => t.name),
    ];
    const isProject = (n: string) => projects.some((p) => p.slug === n);
    const edges: [number, number][] = [];
    techs.forEach((t) =>
      t.used.forEach((u) => {
        const a = names.indexOf(t.name);
        const b = names.indexOf(u);
        if (a >= 0 && b >= 0) edges.push([a, b]);
      }),
    );
    let s = 5;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647 - 0.5;
    const pos = names.map(() => new THREE.Vector3(r() * 4, r() * 4, r() * 4));
    const vel = names.map(() => new THREE.Vector3());
    const d = new THREE.Vector3();
    for (let it = 0; it < 260; it++) {
      for (let i = 0; i < pos.length; i++)
        for (let j = i + 1; j < pos.length; j++) {
          d.subVectors(pos[i]!, pos[j]!);
          const l2 = Math.max(0.05, d.lengthSq());
          d.multiplyScalar(0.02 / l2);
          vel[i]!.add(d);
          vel[j]!.sub(d);
        }
      for (const [a, b] of edges) {
        d.subVectors(pos[b]!, pos[a]!).multiplyScalar(0.012);
        vel[a]!.add(d);
        vel[b]!.sub(d);
      }
      pos.forEach((p, i) => {
        vel[i]!.addScaledVector(p, -0.004);
        p.add(vel[i]!);
        vel[i]!.multiplyScalar(0.82);
      });
    }
    return { nodes: names.map((n, i) => ({ n, p: pos[i]!, project: isProject(n) })), edges };
  }, []);
  const lineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const a: number[] = [];
    edges.forEach(([i, j]) => a.push(...nodes[i]!.p.toArray(), ...nodes[j]!.p.toArray()));
    g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3));
    return g;
  }, [nodes, edges]);
  const inst = useRef<THREE.InstancedMesh>(null);
  const sphere = useMemo(() => new THREE.SphereGeometry(1, 16, 12), []);
  useEffect(() => {
    const m = inst.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    nodes.forEach((n, i) => {
      o.position.copy(n.p);
      o.scale.setScalar(n.project ? 0.13 : 0.06);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, c.set(n.project ? '#FF5A36' : '#F5F5F1'));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [nodes]);
  useEffect(() => () => (lineGeo.dispose(), sphere.dispose()), [lineGeo, sphere]);
  useFrame((_, dt) => {
    if (group.current) {
      group.current.rotation.y += dt * (0.05 + param * 0.4);
      group.current.rotation.x = Math.sin(group.current.rotation.y * 0.5) * 0.2;
    }
  });
  return (
    <group ref={group}>
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial color="#3a414c" />
      </lineSegments>
      <instancedMesh ref={inst} args={[sphere, undefined, nodes.length]}>
        <meshBasicMaterial />
      </instancedMesh>
    </group>
  );
}

/* 05 Material studies. */
function Materials({ param }: P) {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pm.fromScene(room, 0.04, 0.1, 100, { size: 64 });
    scene.environment = env.texture;
    return () => {
      scene.environment = null;
      env.dispose();
      pm.dispose();
      room.dispose();
    };
  }, [gl, scene]);
  const mats = useMemo(
    () => [
      new THREE.MeshPhysicalMaterial({ color: '#d8dbe0', metalness: 1, roughness: 0.15 }),
      new THREE.MeshPhysicalMaterial({
        color: '#1b2a14',
        metalness: 0,
        roughness: 0.4,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
      }),
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        metalness: 0,
        roughness: 0.05,
        transmission: 1,
        thickness: 1.2,
        ior: 1.5,
      }),
      new THREE.MeshPhysicalMaterial({ color: '#202226', metalness: 0, roughness: 0.9 }),
      new THREE.MeshPhysicalMaterial({ color: '#FF5A36', metalness: 0.85, roughness: 0.35 }),
    ],
    [],
  );
  const geo = useMemo(() => new THREE.SphereGeometry(0.62, 64, 48), []);
  const group = useRef<THREE.Group>(null);
  useEffect(() => () => (mats.forEach((m) => m.dispose()), geo.dispose()), [mats, geo]);
  useFrame((s) => {
    mats.forEach((m, i) => {
      if (i !== 2)
        m.roughness = THREE.MathUtils.clamp([0.15, 0.4, 0.05, 0.9, 0.35][i]! * (0.3 + param * 1.4), 0.02, 1);
    });
    if (group.current) group.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.3) * 0.3;
  });
  return (
    <group ref={group}>
      {mats.map((m, i) => (
        <mesh key={i} geometry={geo} material={m} position={[(i - 2) * 1.45, i % 2 ? -0.35 : 0.35, 0]} />
      ))}
      <directionalLight position={[3, 4, 5]} intensity={1.2} />
    </group>
  );
}

const map = {
  particles: Particles,
  geometry: Geometry,
  shader: ShaderLab,
  graph: Graph,
  materials: Materials,
} as const;

export default function Experiment({ id, paused, param }: { id: string; paused: boolean; param: number }) {
  const container = useRef<HTMLDivElement>(null);
  const visible = useRenderVisibility(container);
  const Comp = map[id as keyof typeof map] ?? Particles;
  const tier = qualityStore.get().tier;
  const dpr = tier === 'off' ? 1 : budgets[tier].dpr;
  return (
    <div ref={container} style={{ width: '100%', height: '100%' }}>
      <GraphicsBoundary>
        <Canvas
          dpr={[1, dpr]}
          frameloop={paused || !visible ? 'never' : 'always'}
          camera={{ position: [0, 0, id === 'particles' || id === 'shader' ? 5 : 6.5], fov: 40 }}
          gl={{ antialias: true, alpha: false }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
          }}
        >
          <color attach="background" args={['#101217']} />
          <ambientLight intensity={0.3} />
          <directionalLight position={[4, 5, 6]} intensity={1.4} />
          <ContextGuard />
          <Comp param={param} />
        </Canvas>
      </GraphicsBoundary>
    </div>
  );
}
