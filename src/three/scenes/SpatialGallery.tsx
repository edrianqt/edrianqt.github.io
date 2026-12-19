import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { projects } from '../../data/projects';
import { galleryAccent } from '../../data/gallery';
import { asset } from '../../lib/router';
import { damp, galleryState } from '../state';
import { FRAME_H, FRAME_W, framePositions, frameYaw } from './layout';

const vertex = /* glsl */ `
  varying vec2 vUv;
  uniform float uActive; uniform float uTime;
  void main(){
    vUv = uv;
    vec3 p = position;
    // Inactive frames bow slightly, like paper; the active one is flat.
    p.z += sin(uv.x * 3.14159) * (1. - uActive) * .18;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }`;

const fragment = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uTex; uniform float uHas; uniform float uActive; uniform float uTime; uniform vec3 uLime;
  void main(){
    vec2 uv = vUv;
    float inactive = 1. - uActive;
    // Fragment transition: a soft horizontal shear that settles as the frame becomes active.
    uv.x += sin(uv.y * 24. + uTime * 1.4) * .004 * inactive;
    vec3 tex = texture2D(uTex, uv).rgb;
    float grey = dot(tex, vec3(.299, .587, .114));
    vec3 col = mix(tex, vec3(grey) * .8, inactive * .85);
    col *= .42 + .58 * uActive;
    // Placeholder grid until the texture arrives.
    vec2 g = abs(fract(vUv * vec2(22., 14.)) - .5);
    float grid = 1. - smoothstep(.0, .04, min(g.x, g.y));
    vec3 empty = vec3(.06, .07, .08) + uLime * grid * .12;
    col = mix(empty, col, uHas);
    // Scan line that sweeps once when the frame becomes active.
    float scan = smoothstep(.012, 0., abs(vUv.y - fract(uTime * .25))) * uActive * .25;
    col += uLime * scan;
    gl_FragColor = vec4(col, 1.);
  }`;

function Frame({ index }: { index: number }) {
  const p = projects[index]!;
  const accent = galleryAccent(p.slug);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms: {
          uTex: { value: null },
          uHas: { value: 0 },
          uActive: { value: 0 },
          uTime: { value: 0 },
          uLime: { value: new THREE.Color(accent) },
        },
      }),
    [accent],
  );
  const geo = useMemo(() => new THREE.PlaneGeometry(FRAME_W, FRAME_H, 24, 1), []);
  const loaded = useRef<THREE.Texture | null>(null);
  const requested = useRef(false);
  const marker = useRef<THREE.Mesh>(null);
  const group = useRef<THREE.Group>(null);

  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
      loaded.current?.dispose();
    },
    [geo, mat],
  );

  useFrame((s, dt) => {
    // Frames the camera has flown past are hidden, so they never block the next one.
    if (group.current) group.current.visible = index > galleryState.f - 0.6;
    const dist = Math.abs(galleryState.f - index);
    // Lazy texture: only once the camera is within two frames.
    if (!requested.current && dist < 2.2 && galleryState.presence > 0) {
      requested.current = true;
      new THREE.TextureLoader().load(asset(`${p.image}-tex.webp`), (t) => {
        if (!group.current) {
          t.dispose();
          return;
        }
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        loaded.current = t;
        mat.uniforms.uTex!.value = t;
      });
    }
    const u = mat.uniforms;
    u.uTime!.value = s.clock.elapsedTime;
    u.uHas!.value += ((loaded.current ? 1 : 0) - u.uHas!.value) * damp(3, dt);
    const active = THREE.MathUtils.clamp(1 - dist * 1.6, 0, 1);
    u.uActive!.value += (active - u.uActive!.value) * damp(6, dt);
    if (marker.current) marker.current.scale.x = 0.001 + u.uActive!.value;
  });

  const pos = framePositions[index]!;
  return (
    <group ref={group} position={pos} rotation={[0, frameYaw[index]!, 0]}>
      {/* back plate gives the screenshot physical depth */}
      <mesh position={[0.12, -0.12, -0.08]}>
        <planeGeometry args={[FRAME_W, FRAME_H]} />
        <meshBasicMaterial color="#101217" />
      </mesh>
      <mesh geometry={geo} material={mat} />
      {/* The guide color follows the project's thumbnail and station. */}
      <mesh ref={marker} position={[-FRAME_W / 2 + 0.6, -FRAME_H / 2 - 0.16, 0]}>
        <planeGeometry args={[1.2, 0.025]} />
        <meshBasicMaterial color={accent} />
      </mesh>
      <lineSegments position={[0, 0, 0.002]}>
        <edgesGeometry args={[geo]} />
        <lineBasicMaterial color={accent} transparent opacity={0.55} />
      </lineSegments>
    </group>
  );
}

export function SpatialGallery() {
  const root = useRef<THREE.Group>(null);
  useFrame(() => {
    if (root.current) root.current.visible = galleryState.presence > 0.01;
  });
  return (
    <group ref={root}>
      {projects.map((p, i) => (
        <Frame key={p.slug} index={i} />
      ))}
    </group>
  );
}
