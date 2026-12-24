// The still that stands in for the live astronaut. tools/forms.mjs renders it.
import { astronaut, greet, perspective, resting, studio } from '../../src/scene/astronaut.ts'
import { unpack } from '../../src/scene/unpack.ts'
export async function portrait(canvas: HTMLCanvasElement, packed: string, side: number) {
  canvas.width = canvas.height = side
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, preserveDrawingBuffer: true })!
  const bytes = Uint8Array.from(atob(packed), (c) => c.charCodeAt(0))
  const raw = await new Response(
    new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')),
  ).arrayBuffer()
  const man = astronaut(gl, unpack(raw), true)
  while (!man.compiled()) await new Promise((r) => setTimeout(r, 20))
  const pose = resting.slice(),
    view = 0.46
  greet(pose, 0.85, 0.2)
  const shot = {
    clip: perspective(view, 1, 0.2, 30),
    eye: [0, 0, 0],
    at: [0.02, -0.02, -1.13 / Math.tan(view / 2)],
    angles: [0.08, -0.24, -0.04],
    size: 1,
    pose,
    time: 1,
    travel: 0.2,
    daylight: 0,
    reveal: 1,
    glow: 1.1,
    light: studio(),
  }
  man.shade(shot)
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  gl.viewport(0, 0, side, side)
  gl.clearColor(0, 0, 0, 0)
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
  man.draw(shot)
  return canvas.toDataURL()
}
