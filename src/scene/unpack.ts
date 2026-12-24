// Reads the file written by tools/astronaut/pack.py. Vertices are stored as
// deltas in cache order; most normals are rebuilt here instead of downloaded.
export type Model = { vertices: ArrayBuffer; indices: Uint16Array; low: number[]; span: number }
export const STRIDE = 20
export function unpack(raw: ArrayBuffer): Model {
  const head = new DataView(raw),
    bytes = new Uint8Array(raw)
  if (head.getUint32(0, true) !== 0x4e524445 || head.getUint32(4, true) !== 1)
    throw Error('Unexpected model')
  const n = head.getUint32(8, true),
    m = head.getUint32(12, true)
  const low = [16, 20, 24].map((i) => head.getFloat32(i, true)),
    span = head.getFloat32(28, true)
  let at = 32
  const indices = new Uint16Array(m)
  let top = 0
  for (let i = 0; i < m; i++) {
    const v = top - (bytes[at + i] | (bytes[at + m + i] << 8))
    indices[i] = v
    if (v === top) top++
  }
  at += m * 2
  const vertices = new ArrayBuffer(n * STRIDE)
  const place = new Uint16Array(vertices),
    fine = new Uint8Array(vertices),
    wide = new Uint32Array(vertices)
  for (let axis = 0; axis < 3; axis++) {
    let v = 0
    for (let i = 0; i < n; i++) {
      const z = bytes[at + i] | (bytes[at + n + i] << 8)
      v += (z >>> 1) ^ -(z & 1)
      place[i * 10 + axis] = v
    }
    at += n * 2
  }
  // open sky, creases, paint field
  for (let k = 0; k < 3; k++) {
    let v = 0
    for (let i = 0; i < n; i++) fine[i * STRIDE + 12 + k] = v = (v + bytes[at + i]) & 255
    at += n
  }
  const carried: number[] = []
  for (let i = 0; i < n; i++) {
    const o = i * STRIDE,
      kind = bytes[at + n + i],
      bones = bytes[at + 2 * n + i]
    if (kind & 128) carried.push(i)
    fine[o + 15] = bytes[at + i]
    fine[o + 16] = kind & 127
    fine[o + 17] = bones & 15
    fine[o + 18] = bones >> 4
  }
  at += n * 3
  const normal = new Float32Array(n * 3)
  for (let i = 0; i < m; i += 3) {
    const a = indices[i] * 10,
      b = indices[i + 1] * 10,
      c = indices[i + 2] * 10
    const ux = place[b] - place[a],
      uy = place[b + 1] - place[a + 1],
      uz = place[b + 2] - place[a + 2]
    const vx = place[c] - place[a],
      vy = place[c + 1] - place[a + 1],
      vz = place[c + 2] - place[a + 2]
    const x = uy * vz - uz * vy,
      y = uz * vx - ux * vz,
      z = ux * vy - uy * vx
    for (let k = 0; k < 3; k++) {
      const j = indices[i + k] * 3
      normal[j] += x
      normal[j + 1] += y
      normal[j + 2] += z
    }
  }
  let u = 0,
    v = 0
  carried.forEach((i, j) => {
    // sculpted parts keep the normals of the full-resolution surface
    u = ((u + bytes[at + j]) << 24) >> 24
    v = ((v + bytes[at + carried.length + j]) << 24) >> 24
    let x = u / 127,
      y = v / 127
    const z = 1 - Math.abs(x) - Math.abs(y)
    if (z < 0) {
      const a = (1 - Math.abs(y)) * (x < 0 ? -1 : 1)
      y = (1 - Math.abs(x)) * (y < 0 ? -1 : 1)
      x = a
    }
    normal.set([x, y, z], i * 3)
  })
  for (let i = 0; i < n; i++) {
    const x = normal[i * 3],
      y = normal[i * 3 + 1],
      z = normal[i * 3 + 2]
    const k = 511 / (Math.hypot(x, y, z) || 1)
    wide[i * 5 + 2] =
      (Math.round(x * k) & 1023) | ((Math.round(y * k) & 1023) << 10) | ((Math.round(z * k) & 1023) << 20)
  }
  return { vertices, indices, low, span }
}
