import { Component, useEffect, useState, type ReactNode, type RefObject } from 'react';
import { qualityStore } from './performance/quality';

/** Canvas creation can fail even after a successful temporary capability probe. */
export class GraphicsBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    qualityStore.fail('Graphics initialization failed');
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function useRenderVisibility(container?: RefObject<HTMLDivElement | null>) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    let onScreen = true;
    const update = () => setVisible(!document.hidden && onScreen);
    const observer =
      container?.current && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(([entry]) => {
            onScreen = !!entry?.isIntersecting;
            update();
          })
        : null;
    if (container?.current) observer?.observe(container.current);
    document.addEventListener('visibilitychange', update);
    update();
    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, [container]);
  return visible;
}
