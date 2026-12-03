import * as THREE from 'three';
import { projects } from '../../data/projects';

/** World-space layout shared by the scene and the camera rig. */
export const FRAME_W = 4.4;
export const FRAME_H = 2.75;
export const GALLERY_START = -26;
export const GALLERY_SPACING = 12;

export const framePositions = projects.map(
  (_, i) =>
    new THREE.Vector3(
      Math.sin(i * 1.25) * 1.5,
      Math.cos(i * 0.9) * 0.45 - 0.1,
      GALLERY_START - i * GALLERY_SPACING,
    ),
);

/** Each frame turns slightly toward the path's centre line. */
export const frameYaw = framePositions.map((p) => -p.x * 0.12);

const last = framePositions[framePositions.length - 1]!;
export const STACK_POS = new THREE.Vector3(0, -3, last.z - 22);
export const LAYER_GAP = 0.78;
