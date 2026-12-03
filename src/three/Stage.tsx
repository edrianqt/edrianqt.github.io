import { GraphicsBoundary, useRenderVisibility } from './GraphicsBoundary';
import { ContextGuard } from './ContextGuard';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CameraRig } from './cameras/CameraRig';
import { ParticlePortrait } from './core/ParticlePortrait';
import { EngineeringCore } from './core/EngineeringCore';
import { AdaptiveController, budgets, qualityStore, type Tier } from './performance/quality';
import { SpatialGallery } from './scenes/SpatialGallery';
import { SystemStack } from './scenes/SystemStack';
import { sceneFlags } from './state';

function Environment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    // Allow the direct-lit core to paint before generating its reflection environment.
    let target: THREE.WebGLRenderTarget | undefined;
    const generate = () => {
      const pmrem = new THREE.PMREMGenerator(gl);
      const room = new RoomEnvironment();
      try {
        target = pmrem.fromScene(room, 0.04, 0.1, 100, { size: 64 });
        scene.environment = target.texture;
      } finally {
        pmrem.dispose();
        room.dispose();
      }
    };
    const idle = window.requestIdleCallback?.(generate, { timeout: 1500 });
    const timer = idle === undefined ? window.setTimeout(generate, 150) : undefined;
    return () => {
      if (idle !== undefined) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
      scene.environment = null;
      target?.dispose();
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
  const ctl = useRef<AdaptiveController | null>(null);
  useFrame((_, dt) => {
    const { setting, detected } = qualityStore.get();
    if (setting !== 'auto') {
      ctl.current = null;
      return;
    }
    if (!ctl.current) ctl.current = new AdaptiveController(tier, detected);
    const next = ctl.current.sample(dt);
    if (next !== tier) qualityStore.adapt(next);
  });
  return null;
}

export default function Stage({ active, spatial }: { active: boolean; spatial: boolean }) {
  const { tier } = useSyncExternalStore(qualityStore.subscribe, qualityStore.get, qualityStore.get);
  const visible = useRenderVisibility();
  sceneFlags.running = active && visible;
  if (tier === 'off') return null;
  const budget = budgets[tier];
  return (
    <div className="stage" aria-hidden="true">
      <GraphicsBoundary>
        <Canvas
          dpr={[1, budget.dpr]}
          frameloop={active && visible ? 'always' : 'never'}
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
          <directionalLight position={[-6, -2, -4]} intensity={0.6} color="#FF5A36" />
          {tier !== 'low' && <Environment />}
          <EngineeringCore budget={budget} />
          <ParticlePortrait budget={budget.plates * 58} />
          {spatial && <SpatialGallery />}
          <SystemStack />
          <Dust key={budget.dust} count={budget.dust} />
          <CameraRig />
          <PerfMonitor tier={tier} />
          <ContextGuard hero />
        </Canvas>
      </GraphicsBoundary>
    </div>
  );
}
