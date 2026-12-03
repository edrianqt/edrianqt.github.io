import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { layers } from '../../data/layers';
import { damp, systemsState } from '../state';
import { LAYER_GAP, STACK_POS } from './layout';

const LIME = new THREE.Color('#FF5A36');
const IDLE = new THREE.Color('#3a414c');
const W = 3.6;
const D = 2.1;
const PACKETS = 28;
const COLUMNS = [-1.2, -0.4, 0.4, 1.2];

/** The SiargaoHotels rebuild as eight physical layers, with requests travelling through them. */
export function SystemStack() {
  const root = useRef<THREE.Group>(null);
  const slabs = useRef<(THREE.Group | null)[]>([]);
  const edgeMats = useMemo(() => layers.map(() => new THREE.LineBasicMaterial({ color: IDLE.clone() })), []);
  const slabGeo = useMemo(() => new THREE.BoxGeometry(W, 0.1, D), []);
  const edgeGeo = useMemo(() => new THREE.EdgesGeometry(slabGeo), [slabGeo]);
  const slabMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#161c24',
        metalness: 0.6,
        roughness: 0.45,
        transparent: true,
        opacity: 0.92,
      }),
    [],
  );
  const packetGeo = useMemo(() => new THREE.BoxGeometry(0.06, 0.06, 0.06), []);
  const packetMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#FF5A36' }), []);
  const packets = useRef<THREE.InstancedMesh>(null);
  const seeds = useMemo(
    () =>
      Array.from({ length: PACKETS }, (_, i) => ({
        col: i % COLUMNS.length,
        off: (i * 0.137) % 1,
        z: ((i * 37) % 7) / 7 - 0.5,
        up: i % 3 === 0,
      })),
    [],
  );
  const o = useMemo(() => new THREE.Object3D(), []);
  const top = ((layers.length - 1) * LAYER_GAP) / 2;

  useEffect(
    () => () => {
      slabGeo.dispose();
      edgeGeo.dispose();
      slabMat.dispose();
      packetGeo.dispose();
      packetMat.dispose();
      edgeMats.forEach((m) => m.dispose());
    },
    [slabGeo, edgeGeo, slabMat, packetGeo, packetMat, edgeMats],
  );

  useFrame((s, dt) => {
    const g = root.current;
    if (!g) return;
    g.visible = systemsState.presence > 0.01;
    if (!g.visible) return;
    const t = s.clock.elapsedTime;
    const k = damp(7, dt);
    g.rotation.y = Math.sin(t * 0.2) * 0.12 - 0.35;
    layers.forEach((l, i) => {
      const slab = slabs.current[i];
      if (!slab) return;
      const on = l.id === systemsState.selected;
      slab.position.x += ((on ? 0.55 : 0) - slab.position.x) * k;
      slab.position.y += (top - i * LAYER_GAP + (on ? 0.08 : 0) - slab.position.y) * k;
      edgeMats[i]!.color.lerp(on ? LIME : IDLE, k);
    });
    const m = packets.current;
    if (!m) return;
    const span = top * 2 + 0.6;
    seeds.forEach((p, i) => {
      const f = (t * 0.16 + p.off) % 1;
      const y = p.up ? -top - 0.3 + f * span : top + 0.3 - f * span;
      o.position.set(COLUMNS[p.col]!, y, p.z * D * 0.7);
      o.scale.setScalar(0.6 + Math.sin(f * Math.PI));
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={root} position={STACK_POS}>
      {layers.map((l, i) => (
        <group key={l.id} ref={(el) => void (slabs.current[i] = el)} position={[0, top - i * LAYER_GAP, 0]}>
          <mesh geometry={slabGeo} material={slabMat} />
          <lineSegments geometry={edgeGeo} material={edgeMats[i]} />
        </group>
      ))}
      <instancedMesh ref={packets} args={[packetGeo, packetMat, PACKETS]} frustumCulled={false} />
    </group>
  );
}
