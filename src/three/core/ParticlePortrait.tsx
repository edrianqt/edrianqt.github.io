import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useState } from 'react';
import { BufferAttribute, BufferGeometry, ShaderMaterial, Vector2 } from 'three';
import { asset } from '../../lib/router';
import { scrollState } from '../../lib/scroll';
import { damp, pointer } from '../state';

const sampleSize = 160;
const vertexShader = `
  attribute vec3 photoColor;
  uniform vec2 uPointer;
  uniform vec2 uViewport;
  uniform float uProgress;
  uniform float uClock;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    bool narrow = uViewport.x < 760.0;
    float aspect = uViewport.x / uViewport.y;
    vec2 center = narrow ? vec2(0., .35) : vec2(.48, .07);
    float height = narrow ? min(.59, aspect * 1.14) : .76;
    vec2 p = position.xy;
    float radius = length(p);
    float angle = atan(p.y, p.x) + .45 * uProgress;
    vec2 orbit = vec2(cos(angle), sin(angle)) * (.47 + .37 * radius);
    p = mix(p, orbit, smoothstep(0., .83, uProgress));
    center = mix(center, vec2(0.), uProgress);
    p = center + p * vec2(height / aspect, height);
    vec2 offset = (p - uPointer) * vec2(aspect, 1.);
    float force = exp(-19. * dot(offset, offset));
    p += offset * vec2(1. / aspect, 1.) * force * .38;
    p += vec2(sin(uClock * .7 + position.y * 19.), cos(uClock * .6 + position.x * 13.)) * .0017;
    gl_Position = vec4(p, 0., 1.);
    gl_PointSize = clamp(uViewport.y / 375., 1.5, 4.2) + position.z * .45;
    vColor = mix(photoColor, vec3(1., .36, .21), uProgress * .7);
    vAlpha = 1. - smoothstep(.48, 1., uProgress);
  }
`;
const fragmentShader = `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float alpha = 1. - smoothstep(.22, .5, length(gl_PointCoord - .5));
    gl_FragColor = vec4(pow(vColor, vec3(.84)), alpha * vAlpha);
  }
`;

function samplePhoto(image: HTMLImageElement) {
  const width = Math.round(sampleSize * image.naturalWidth / image.naturalHeight);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = sampleSize;
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.drawImage(image, 0, 0, width, sampleSize);
  const pixels = context.getImageData(0, 0, width, sampleSize).data;
  const positions: number[] = [];
  const colors: number[] = [];
  // Interleaved rows ensure every quality tier samples the full portrait.
  for (let pass = 0; pass < 4; pass++) {
    for (let y = 0; y < sampleSize; y++) {
      for (let x = 0; x < width; x++) {
        if ((x + y * 3) % 4 !== pass) continue;
        const i = (x + y * width) * 4;
        const [r, g, b] = [pixels[i]!, pixels[i + 1]!, pixels[i + 2]!];
        if (Math.min(r, g, b) > 217 && Math.max(r, g, b) - Math.min(r, g, b) < 20) continue;
        const jitterX = (((x * 19 + y * 31) % 17) / 17 - .5) * 1.4;
        const jitterY = (((x * 37 + y * 13) % 23) / 23 - .5) * 1.4;
        positions.push((2 * x - width + jitterX) / sampleSize, 1 - (2 * y + jitterY) / sampleSize, (r + g + b) / 765);
        colors.push(Math.max(.14, r / 225), Math.max(.12, g / 225), Math.max(.1, b / 225));
      }
    }
  }
  if (!positions.length) return null;
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute('photoColor', new BufferAttribute(new Float32Array(colors), 3));
  return geometry;
}

export function ParticlePortrait({ budget }: { budget: number }) {
  const [geometry, setGeometry] = useState<BufferGeometry | null>(null);
  const material = useMemo(() => new ShaderMaterial({
    vertexShader, fragmentShader, transparent: true, depthWrite: false, depthTest: false,
    uniforms: {
      uPointer: { value: new Vector2(4, 4) },
      uViewport: { value: new Vector2(1, 1) },
      uProgress: { value: 0 },
      uClock: { value: 0 },
    },
  }), []);

  useEffect(() => {
    const image = new Image();
    let sampled: BufferGeometry | null = null;
    image.onload = () => {
      try {
        sampled = samplePhoto(image);
        setGeometry(sampled);
      } catch {
        // Keep the HTML fallback visible if the browser cannot read the pixels.
      }
    };
    image.src = asset('images/edrian.webp');
    return () => {
      image.onload = null;
      sampled?.dispose();
      delete document.documentElement.dataset.coreRendered;
    };
  }, []);
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => geometry?.setDrawRange(0, Math.min(budget, geometry.attributes.position!.count)), [geometry, budget]);

  useFrame(({ size, clock }, dt) => {
    const uniforms = material.uniforms;
    uniforms.uViewport!.value.set(size.width, size.height);
    uniforms.uClock!.value = clock.elapsedTime;
    const progress = Math.min(1, scrollState.y / Math.max(1, scrollState.vh * .92));
    uniforms.uProgress!.value += (progress - uniforms.uProgress!.value) * damp(8, dt);
    uniforms.uPointer!.value.set(pointer.active ? pointer.x : 4, pointer.active ? pointer.y : 4);
  });

  return geometry && (
    <points geometry={geometry} material={material} frustumCulled={false} renderOrder={20}
      onAfterRender={(renderer) => {
        if (!renderer.getContext().isContextLost() && !document.documentElement.dataset.coreRendered) {
          document.documentElement.dataset.coreRendered = 'true';
        }
      }}
    />
  );
}
