// A single image texture follows the active photograph. The glass lens is
// evaluated in aspect-correct coordinates so it stays round during resize.
export function projector(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false })
  if (!gl) throw Error('No graphics context')
  const program = gl.createProgram()
  const texture = gl.createTexture()
  if (!program || !texture) throw Error('No graphics resources')
  function dispose() {
    gl!.deleteTexture(texture)
    gl!.deleteProgram(program)
  }
  try {
    const vertex = `#version 300 es
 out vec2 uv;
 void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 uv=vec2(p.x,1.-p.y);
 gl_Position=vec4(p*2.-1.,0.,1.);
 }`
    const fragment = `#version 300 es
 precision highp float;
 uniform sampler2D image;
 uniform vec4 lens;
 uniform vec2 offset;
 in vec2 uv;
 out vec4 frag;
 void main(){
 vec2 aspect=vec2(lens.w,1.);
 vec2 p=uv-lens.xy;
 float d=length(p*aspect);
 float t=1.-smoothstep(.135,.26,d);
 float edge=exp(-abs(d-.201)*62.);
 vec2 sampleAt=uv-p*t*.38*lens.z-offset*t*.085;
 vec2 shift=(edge*.041+t*.004)*p*lens.z;
 vec3 c=vec3(texture(image,sampleAt-shift).r,texture(image,sampleAt).g,texture(image,sampleAt+shift).b);
 c+=vec3(.47,.86,1.)*edge*lens.z*(.12+.4*max(0.,-p.y));
 frag=vec4(c,1.);
 }`
    for (const [type, text] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)
      if (!shader) throw Error('No shader')
      gl.shaderSource(shader, text)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error('Lens failed')
    gl.useProgram(program)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    for (const coord of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, coord, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    const lens = gl.getUniformLocation(program, 'lens'),
      offset = gl.getUniformLocation(program, 'offset')
    return {
      dispose,
      load(img: HTMLImageElement) {
        canvas.width = Math.min(1320, img.naturalWidth)
        canvas.height = Math.round((canvas.width * img.clientHeight) / Math.max(1, img.clientWidth))
        gl.viewport(0, 0, canvas.width, canvas.height)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      },
      draw(x: number, y: number, power: number, dx: number, dy: number) {
        gl.uniform4f(lens, x, y, power, canvas.width / canvas.height)
        gl.uniform2f(offset, dx, dy)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      },
    }
  } catch (e) {
    dispose()
    throw e
  }
}
