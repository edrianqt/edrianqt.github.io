import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import { qualityStore } from './performance/quality';

export function ContextGuard({ hero = false }: { hero?: boolean }) {
  const { gl } = useThree();
  useEffect(() => {
    const el = gl.domElement;
    let timer = 0;
    const lost = (e: Event) => {
      e.preventDefault();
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
