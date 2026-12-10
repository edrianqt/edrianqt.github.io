/**
 * Plain mutable objects shared between DOM code and the render loop.
 * Written by input handlers and the camera rig, read inside useFrame. Never React state.
 */
export const pointer = { x: 0, y: 0, active: false };

export const coreState = {
  /** 0 = plates closed, 1 = fully opened. */
  explode: 0.15,
  /** 0 = rings on their own axes, 1 = rings aligned into one plane. */
  align: 0,
  /** 0..1 how close the camera is to the core (used to skip updates when far). */
  presence: 1,
  /** 0..1 how assembled the core is after the hero (plates fly in, particles converge). */
  assemble: 1,
};

export const galleryState = {
  /** Continuous project index the camera is at. */
  f: 0,
  presence: 0,
};

export const systemsState = {
  selected: 'routes',
  presence: 0,
};

export const sceneFlags = {
  /** True while the home route is shown. */
  running: true,
};

if (typeof window !== 'undefined') {
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      pointer.x = (e.clientX / innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / innerHeight) * 2 + 1;
      pointer.active = true;
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', () => {
    pointer.active = false;
  });
}

/** Frame-rate independent damping factor. */
export const damp = (k: number, dt: number) => 1 - Math.exp(-k * dt);
