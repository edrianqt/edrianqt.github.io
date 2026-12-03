export type Experiment = { id: string; n: string; title: string; what: string; technique: string };

/** Portfolio experiments, not client work. Each runs alone, in its own lazily loaded canvas. */
export const experiments: Experiment[] = [
  {
    id: 'particles',
    n: '01',
    title: 'Particle intelligence',
    what: 'Thousands of particles that flow through a noise field and part around your pointer or finger.',
    technique:
      'GPU particle animation: positions computed in the vertex shader from curl-like noise, no CPU loop.',
  },
  {
    id: 'geometry',
    n: '02',
    title: 'Procedural geometry',
    what: 'A surface defined by a formula, deformed in real time. Drag the sliders to change its shape.',
    technique: 'Vertex displacement on a high-resolution sphere, recomputed normals from finite differences.',
  },
  {
    id: 'shader',
    n: '03',
    title: 'Shader laboratory',
    what: 'A full-screen fragment shader: layered noise, domain warping and a moving light.',
    technique: 'Fractal Brownian motion with domain warping, lit by a normal derived from the height field.',
  },
  {
    id: 'graph',
    n: '04',
    title: 'Data visualization',
    what: 'The projects and technologies on this site as a spatial graph. Each edge is a verified use.',
    technique:
      'A small force layout solved in 3D on load, rendered with instanced nodes and one line buffer.',
  },
  {
    id: 'materials',
    n: '05',
    title: 'Material studies',
    what: 'Physically based materials under the same light: metal, clearcoat, glass, rubber and anodised aluminium.',
    technique: 'MeshPhysicalMaterial with a prefiltered room environment for reflections and transmission.',
  },
];
