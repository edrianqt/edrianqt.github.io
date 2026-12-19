export type Experiment = {
  id: string;
  n: string;
  title: string;
  what: string;
  technique: string;
  buildNote: string;
};

/** Portfolio experiments, not client work. Each runs alone, in its own lazily loaded canvas. */
export const experiments: Experiment[] = [
  {
    id: 'particles',
    n: '01',
    title: 'Particle intelligence',
    what: 'Thousands of particles that flow through a noise field and part around your pointer or finger.',
    technique:
      'The vertex shader computes each particle’s position from time, noise, and the pointer.',
    buildNote: 'Send pointer position and intensity as shader uniforms so the CPU doesn’t have to move each particle.',
  },
  {
    id: 'geometry',
    n: '02',
    title: 'Procedural geometry',
    what: 'A sphere deforms in real time. Adjust intensity to change how far the surface moves.',
    technique: 'The shader displaces the vertices and estimates surface normals from nearby points.',
    buildNote: 'Inject the deformation into Three.js’s standard material so its normal lighting can still shade the moving surface.',
  },
  {
    id: 'shader',
    n: '03',
    title: 'Shader laboratory',
    what: 'A full-screen fragment shader: layered noise, domain warping and a moving light.',
    technique: 'Layered noise and domain warping form a height field. A derived normal lights the surface.',
    buildNote: 'A single plane renders the whole effect. The fragment shader creates detail and lighting without a modeled surface.',
  },
  {
    id: 'graph',
    n: '04',
    title: 'Data visualization',
    what: 'The projects and technologies on this site as a spatial graph. Each edge is a verified use.',
    technique:
      'A small force layout solved in 3D on load, rendered with instanced nodes and one line buffer.',
    buildNote: 'Reuse one sphere mesh for every node and batch links into one buffer. The graph stays tied to the portfolio’s project and skill data.',
  },
  {
    id: 'materials',
    n: '05',
    title: 'Material studies',
    what: 'Physically based materials under the same light: metal, clearcoat, glass, rubber and anodised aluminium.',
    technique: 'MeshPhysicalMaterial with a prefiltered room environment for reflections and transmission.',
    buildNote: 'Keep the lighting and geometry consistent to isolate what roughness, clearcoat, and transmission do to the material.',
  },
];
