import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { BufferAttribute, BufferGeometry, ShaderMaterial, Vector2, Vector3 } from 'three';
import { scrollState } from '../../lib/scroll';
import { heroLag } from '../../lib/smoothScroll';
import { coreState, damp, pointer } from '../state';

const vertexShader = `
  uniform vec2 uPointer;
  uniform vec2 uViewport;
  uniform float uPixelRatio;
  uniform vec2 uCenter;
  uniform vec2 uScale;
  uniform float uProgress;
  uniform float uClock;
  uniform vec2 uCore;
  uniform float uCoreRadius;
  uniform float uAssemble;
  varying float vHeat;
  varying float vAlpha;
  void main() {
    float side = position.y < .5 ? -1. : 1.;
    float flight = fract(position.z + uClock * (.09 + .09 * position.x));
    float phase = position.y * 39.;
    // The starting line follows the jacket's piping, in fractions of the cutout's dimensions.
    vec2 seam = vec2(side * (.15 + .24 * position.x), .125 - .115 * position.x);
    vec2 drift = vec2(side * (.11 + .29 * position.y), .15 + .34 * position.z) * flight;
    drift.y += sin(flight * 4. + phase) * flight * .06;
    vec2 p = uCenter + (seam + drift) * uScale;
    float aspect = uViewport.x / uViewport.y;
    float angle = phase + 2.3 * uProgress + .12 * uClock;
    // Orbit around the hidden core, then spiral into it as the core assembles.
    float ring = uCoreRadius * (1.15 + .7 * position.x);
    vec2 orbit = uCore + vec2(cos(angle) / aspect, sin(angle)) * ring;
    p = mix(p, orbit, smoothstep(0., .86, uProgress));
    float arrive = clamp(uAssemble * 1.55 - position.z * .55, 0., 1.);
    float spin = angle + arrive * 2.6;
    vec2 inner = uCore + vec2(cos(spin) / aspect, sin(spin)) * ring * (1. - arrive) * (1. - arrive);
    p = mix(p, inner, smoothstep(0., 1., arrive));
    vec2 offset = (p - uPointer) * vec2(aspect, 1.);
    p += offset * vec2(1. / aspect, 1.) * exp(-20. * dot(offset, offset)) * .32;
    gl_Position = vec4(p, 0., 1.);
    gl_PointSize = clamp(uViewport.y / 360., 2., 3.4) * (.8 + .6 * position.y) * uPixelRatio;
    vHeat = mix(position.x, 1., arrive);
    vAlpha = mix(sin(3.14159 * flight), 1., smoothstep(.1, .6, arrive)) * (1. - smoothstep(.75, 1., arrive));
  }
`;
const fragmentShader = `
  varying float vHeat;
  varying float vAlpha;
  void main() {
    float disc = 1. - smoothstep(.16, .5, length(gl_PointCoord - .5));
    vec3 color = mix(vec3(.85, .30, .14), vec3(1., .78, .49), vHeat);
    gl_FragColor = vec4(color, disc * vAlpha);
  }
`;

export function ParticlePortrait({ budget }: { budget: number }) {
  const bounds = useRef({ left: 0, top: 0, width: 0, height: 0 });
  const geometry = useMemo(() => {
    let seed = 73;
    const seeds = Float32Array.from({ length: budget * 3 }, () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    });
    return new BufferGeometry().setAttribute('position', new BufferAttribute(seeds, 3));
  }, [budget]);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        uniforms: {
          uPointer: { value: new Vector2(4, 4) },
          uViewport: { value: new Vector2(1, 1) },
          uPixelRatio: { value: 1 },
          uCenter: { value: new Vector2() },
          uScale: { value: new Vector2() },
          uProgress: { value: 0 },
          uClock: { value: 0 },
          uCore: { value: new Vector2() },
          uCoreRadius: { value: 0.3 },
          uAssemble: { value: 0 },
        },
      }),
    [],
  );

  useEffect(() => {
    const portrait = document.querySelector('.core-poster');
    const hero = document.getElementById('entrance');
    if (!portrait || !hero) return;
    const measure = () => {
      const { left, top, width, height } = portrait.getBoundingClientRect();
      bounds.current = { left, top: top + window.scrollY, width, height };
    };
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(portrait);
    observer?.observe(hero);
    if (!observer) {
      window.addEventListener('resize', measure);
      portrait.addEventListener('load', measure);
    }
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
      portrait.removeEventListener('load', measure);
    };
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  const probe = useMemo(() => ({ c: new Vector3(), e: new Vector3() }), []);
  useFrame(({ size, clock, camera, viewport }, dt) => {
    const uniforms = material.uniforms;
    const { left, top, width, height } = bounds.current;
    uniforms.uCenter!.value.set(
      (2 * (left + width / 2)) / size.width - 1,
      1 - (2 * (top - scrollState.y + heroLag(scrollState.y, scrollState.vh) + height / 2)) / size.height,
    );
    uniforms.uScale!.value.set((2 * width) / size.width, (2 * height) / size.height);
    uniforms.uViewport!.value.set(size.width, size.height);
    uniforms.uPixelRatio!.value = viewport.dpr;
    uniforms.uClock!.value = clock.elapsedTime;
    // Where the core sits on screen, and how big its ring reads, so the swarm lands on it.
    probe.c.set(0, 0, 0).project(camera);
    probe.e.set(2.2, 0, 0).applyQuaternion(camera.quaternion).project(camera);
    uniforms.uCore!.value.set(probe.c.x, probe.c.y);
    uniforms.uCoreRadius!.value = Math.min(0.9, Math.hypot(probe.e.x - probe.c.x, probe.e.y - probe.c.y));
    uniforms.uAssemble!.value += (coreState.assemble - uniforms.uAssemble!.value) * damp(10, dt);
    const progress = Math.min(1, scrollState.y / Math.max(1, scrollState.vh * 0.92));
    uniforms.uProgress!.value += (progress - uniforms.uProgress!.value) * damp(8, dt);
    uniforms.uPointer!.value.set(pointer.active ? pointer.x : 4, pointer.active ? pointer.y : 4);
  });

  return (
    <points
      geometry={geometry}
      material={material}
      frustumCulled={false}
      renderOrder={20}
      onAfterRender={(renderer) => {
        if (!renderer.getContext().isContextLost() && !document.documentElement.dataset.coreRendered) {
          document.documentElement.dataset.coreRendered = 'true';
        }
      }}
    />
  );
}
