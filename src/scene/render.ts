export { projector } from './lens.ts'
import { flight } from './flight.ts'
import { profile, ribbons, steel } from './iris.ts'
import { mesh } from './mesh.ts'
import { vertex, alloy, plain, slit } from './shaders.ts'

export type Params = { light: number; roughness: number; metalness: number; bend: number; angle: number }
export function renderer(canvas: HTMLCanvasElement, study: number, low: boolean) {
  if (study === 0) return flight(canvas, low)
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, preserveDrawingBuffer: false })
  if (!gl) throw Error('WebGL2 unavailable')
  const program = gl.createProgram()
  if (!program) throw Error('Program unavailable')
  function compile(type: number, src: string) {
    const s = gl!.createShader(type)
    if (!s) throw Error('Shader unavailable')
    gl!.shaderSource(s, src)
    gl!.compileShader(s)
    if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS)) {
      const msg = gl!.getShaderInfoLog(s)
      gl!.deleteShader(s)
      throw Error(msg || 'Shader failed')
    }
    gl!.attachShader(program, s)
    gl!.deleteShader(s)
  }
  const buffers: WebGLBuffer[] = []
  function destroy() {
    for (let i = 0; i < 4; i++) gl!.disableVertexAttribArray(i)
    buffers.forEach((b) => gl!.deleteBuffer(b))
    gl!.useProgram(null)
    gl!.deleteProgram(program)
  }
  const iris = study < 2
  let count = 0,
    quickCount = 0,
    quickOffset = 0
  try {
    compile(gl.VERTEX_SHADER, study === 3 ? plain : iris ? ribbons : vertex)
    compile(gl.FRAGMENT_SHADER, study === 3 ? slit : iris ? steel : alloy)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program) || 'Link failed')
    gl.useProgram(program)
    if (study !== 3) {
      let { vertices, indices } = iris ? profile(low) : mesh(low)
      count = indices.length
      if (iris && low) {
        // Pack both detail levels once. Only the index range changes during interaction.
        const quick = profile(true, true)
        quickOffset = indices.byteLength
        quickCount = quick.indices.length
        indices = new Uint16Array([...indices, ...quick.indices.map((i) => i + vertices.length / 3)])
        vertices = new Float32Array([...vertices, ...quick.vertices])
      }
      for (const [target, arr] of [
        [gl.ARRAY_BUFFER, vertices],
        [gl.ELEMENT_ARRAY_BUFFER, indices],
      ] as const) {
        const b = gl.createBuffer()
        if (!b) throw Error('Buffer unavailable')
        buffers.push(b)
        gl.bindBuffer(target, b)
        gl.bufferData(target, arr, gl.STATIC_DRAW)
      }
      gl.enableVertexAttribArray(0)
      gl.vertexAttribPointer(0, iris ? 3 : 2, gl.FLOAT, false, 0, 0)
      gl.enable(gl.DEPTH_TEST)
    }
  } catch (e) {
    destroy()
    throw e
  }
  const loc = (name: string) => gl.getUniformLocation(program, name)
  const finish = loc('finish'),
    spin = loc('spin'),
    lens = loc('lens'),
    pose = loc('pose'),
    shape = loc('shape'),
    metal = loc('metal')
  gl.uniform1i(loc('study'), study)
  return {
    destroy,
    draw(
      params: Params,
      flex: number,
      zoom: number,
      movement = [0, 0, 0, 0, 1, 0, 0, 0],
      moving = false,
    ) {
      const w = canvas.width,
        h = canvas.height,
        s = Math.min(w, h) * (study === 2 ? 0.84 : 1 + zoom * 0.56)
      gl.viewport(0, 0, w, h)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniform4f(pose, params.light / 100, flex, s / w, s / h)
      gl.uniform3f(shape, params.bend / 100, params.angle / 100, zoom)
      gl.uniform3f(metal, params.roughness / 100, params.metalness / 100, low ? 0.55 : 1)
      if (iris) {
        gl.uniform3f(finish, movement[8] ?? 0, movement[9] ?? 0, movement[10] ?? 0)
        gl.uniform4fv(spin, movement.slice(0, 4))
        gl.uniform4fv(lens, movement.slice(4, 8))
        const fast = low && moving
        gl.drawElementsInstanced(
          gl.TRIANGLES,
          fast ? quickCount : count,
          gl.UNSIGNED_SHORT,
          fast ? quickOffset : 0,
          27,
        )
      } else if (study === 3) gl.drawArrays(gl.TRIANGLES, 0, 3)
      else gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0)
    },
  }
}
