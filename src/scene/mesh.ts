// UV grid for the procedural pleat study. Normals are analytic in the vertex shader.
export function mesh(low: boolean) {
  const nu = low ? 125 : 260,
    nv = low ? 34 : 92
  const vertices = new Float32Array((nu + 1) * (nv + 1) * 2),
    indices = new Uint16Array(nu * nv * 6)
  let index = 0,
    offset = 0
  for (let i = 0; i <= nu; i++) {
    for (let j = 0; j <= nv; j++) {
      const u = i / nu,
        v = 0.5 - 0.5 * Math.cos((Math.PI * j) / nv)
      vertices[offset++] = u
      vertices[offset++] = v
      if (i < nu && j < nv) {
        const a = i * (nv + 1) + j,
          b = a + nv + 1
        indices.set([a, b, b + 1, a, b + 1, a + 1], index)
        index += 6
      }
    }
  }
  return { vertices, indices }
}
