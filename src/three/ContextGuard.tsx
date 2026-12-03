import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { qualityStore } from './performance/quality';

export function ContextGuard({ hero = false }: { hero?: boolean }) {
  const { gl } = useThree();
  const painted = useRef(false);
  useFrame(() => {
    if (hero && !painted.current && gl.info.render.frame > 0 && !gl.getContext().isContextLost()) {
      painted.current = true;
      document.documentElement.dataset.coreRendered = 'true';
    }
  });
  useEffect(() => {
    const el = gl.domElement;
    let timer = 0;
    const lost = (e: Event) => {
      e.preventDefault();
      painted.current = false;
      if (hero) delete document.documentElement.dataset.coreRendered;
      timer = window.setTimeout(() => qualityStore.fail('WebGL context lost'), 3000);
    };
    const restored = () => clearTimeout(timer);
    el.addEventListener('webglcontextlost', lost);
    el.addEventListener('webglcontextrestored', restored);
    return () => {
      clearTimeout(timer);
      if (hero) delete document.documentElement.dataset.coreRendered;
      el.removeEventListener('webglcontextlost', lost);
      el.removeEventListener('webglcontextrestored', restored);
    };
  }, [gl, hero]);
  return null;
}
