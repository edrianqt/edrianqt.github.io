import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { BufferAttribute, BufferGeometry, ShaderMaterial, Vector2 } from 'three';
import { scrollState } from '../../lib/scroll';
import { heroLag } from '../../lib/smoothScroll';
import { damp, pointer } from '../state';

const vertexShader = `
  uniform vec2 uPointer;
  uniform vec2 uViewport;
  uniform vec2 uCenter;
  uniform vec2 uScale;
  uniform float uProgress;
  uniform float uClock;
  varying float vHeat;
  varying float vAlpha;
  void main() {
    float side = position.y < .5 ? -1. : 1.;
    float flight = fract(position.z + uClock * (.09 + .09 * position.x));
    float phase = position.y * 39.;
    // The starting line follows the jacket's piping, in fractions of the cutout's dimensions.
    vec2 seam = vec2(side * (.15 + .24 * position.x), .125 - .115 * position.x);
    vec2 drift = vec2(side * (.08 + .23 * position.y), .15 + .34 * position.z) * flight;
    drift.y += sin(flight * 4. + phase) * flight * .06;
    vec2 p = uCenter + (seam + drift) * uScale;
    float aspect = uViewport.x / uViewport.y;
    float angle = phase + 2.3 * uProgress + .12 * uClock;
    vec2 orbit = vec2(cos(angle) / aspect, sin(angle)) * (.29 + .17 * position.x);
    p = mix(p, orbit, smoothstep(0., .86, uProgress));
    vec2 offset = (p - uPointer) * vec2(aspect, 1.);
    p += offset * vec2(1. / aspect, 1.) * exp(-20. * dot(offset, offset)) * .32;
    gl_Position = vec4(p, 0., 1.);
    gl_PointSize = clamp(uViewport.y / 500., 1.3, 2.5) * (.75 + position.y);
    vHeat = position.x;
    vAlpha = sin(3.14159 * flight) * (1. - smoothstep(.58, 1., uProgress));
  }
`;
const fragmentShader = `
  varying float vHeat;
  varying float vAlpha;
  void main() {
    float disc = 1. - smoothstep(.1, .5, length(gl_PointCoord - .5));
    vec3 color = mix(vec3(.62, .20, .11), vec3(1., .67, .39), vHeat);
    gl_FragColor = vec4(color, disc * vAlpha * .85);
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
          uCenter: { value: new Vector2() },
          uScale: { value: new Vector2() },
          uProgress: { value: 0 },
          uClock: { value: 0 },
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

  useFrame(({ size, clock }, dt) => {
    const uniforms = material.uniforms;
    const { left, top, width, height } = bounds.current;
    uniforms.uCenter!.value.set(
      (2 * (left + width / 2)) / size.width - 1,
      1 - (2 * (top - scrollState.y + heroLag(scrollState.y, scrollState.vh) + height / 2)) / size.height,
    );
    uniforms.uScale!.value.set((2 * width) / size.width, (2 * height) / size.height);
    uniforms.uViewport!.value.set(size.width, size.height);
    uniforms.uClock!.value = clock.elapsedTime;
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
