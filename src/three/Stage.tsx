import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CameraRig } from './cameras/CameraRig';
import { EngineeringCore } from './core/EngineeringCore';
import { AdaptiveController, budgets, qualityStore, type Tier } from './performance/quality';
import { SpatialGallery } from './scenes/SpatialGallery';
import { SystemStack } from './scenes/SystemStack';
import { sceneFlags } from './state';

function Environment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04).texture;
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
      room.dispose();
    };
  }, [gl, scene]);
  return null;
}

function Dust({ count }: { count: number }) {
  const geo = useMemo(() => {
    let s = 11;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      p[i * 3] = (r() - 0.5) * 40;
      p[i * 3 + 1] = (r() - 0.5) * 22;
      p[i * 3 + 2] = 14 - r() * 150;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    return g;
  }, [count]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <points geometry={geo} frustumCulled={false}>
      <pointsMaterial
        color="#6d737c"
        size={0.035}
        sizeAttenuation
        transparent
        opacity={0.7}
        depthWrite={false}
      />
    </points>
  );
}

/** Feeds frame times to the adaptive controller (auto mode only). */
function PerfMonitor({ tier }: { tier: Tier }) {
  const ctl = useRef(new AdaptiveController(tier));
  useEffect(() => {
    ctl.current = new AdaptiveController(tier, qualityStore.get().detected === 'ultra' ? 'ultra' : 'high');
  }, [tier]);
  useFrame((_, dt) => {
    const next = ctl.current.sample(dt);
    if (next !== tier) qualityStore.adapt(next);
  });
  return null;
}

function ContextGuard() {
  const { gl } = useThree();
  useEffect(() => {
    const el = gl.domElement;
    let timer = 0;
    const lost = (e: Event) => {
      e.preventDefault();
      timer = window.setTimeout(() => qualityStore.fail('WebGL context lost'), 3000);
    };
    const restored = () => clearTimeout(timer);
    el.addEventListener('webglcontextlost', lost);
    el.addEventListener('webglcontextrestored', restored);
    return () => {
      clearTimeout(timer);
      el.removeEventListener('webglcontextlost', lost);
      el.removeEventListener('webglcontextrestored', restored);
    };
  }, [gl]);
  return null;
}

export default function Stage({ active }: { active: boolean }) {
  const { tier } = useSyncExternalStore(qualityStore.subscribe, qualityStore.get, qualityStore.get);
  sceneFlags.running = active;
  if (tier === 'off') return null;
  const budget = budgets[tier];
  return (
    <div className="stage" aria-hidden="true">
      <Canvas
        dpr={[1, budget.dpr]}
        frameloop={active ? 'always' : 'never'}
        gl={{ antialias: tier !== 'low', powerPreference: 'high-performance', alpha: false }}
        camera={{ fov: 35, near: 0.1, far: 220, position: [0, 0, 11] }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
        }}
      >
        <color attach="background" args={['#08090C']} />
        <fog attach="fog" args={['#08090C', 16, 52]} />
        <ambientLight intensity={0.25} />
        <directionalLight position={[5, 6, 8]} intensity={1.6} />
        <directionalLight position={[-6, -2, -4]} intensity={0.6} color="#BAFF66" />
        <Environment />
        <EngineeringCore budget={budget} />
        <SpatialGallery />
        <SystemStack />
        <Dust key={budget.dust} count={budget.dust} />
        <CameraRig />
        <PerfMonitor tier={tier} />
        <ContextGuard />
      </Canvas>
    </div>
  );
}
