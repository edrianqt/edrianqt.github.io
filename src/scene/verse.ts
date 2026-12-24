// The line under his name, set very large between the opening and the work.
// It shares the depth buffer with the cables, so they pass through the words.
const vertex = `#version 300 es
precision highp float;
layout(location=0)in vec2 corner;
uniform vec4 place; // centre, half size
uniform vec4 turn_; // pitch, yaw, distance, aspect
out vec2 uv;
void main(){
 uv=vec2(corner.x*.5+.5,.5-corner.y*.5);
 vec3 p=vec3(corner*place.zw,0.);
 float c=cos(turn_.x),s=sin(turn_.x);
 p.yz=vec2(c*p.y,s*p.y);
 c=cos(turn_.y);s=sin(turn_.y);
 p.xz=vec2(c*p.x,-s*p.x);
 p.xy+=place.xy;
 p.z+=turn_.z;
 float w=1.-p.z*.42;
 // On a phone only the nearest loops may pass in front of the words.
 gl_Position=vec4(p.x/turn_.w,p.y,(turn_.w<.8?-.2:.04)*w,w);
}`
const fragment = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D face;
uniform vec4 tone; // sweep start and length for this line, opacity, time
uniform vec3 accent;
out vec4 frag;
void main(){
 vec4 t=texture(face,uv);
 float a=max(t.r,t.g);
 float lit=smoothstep(0.,.09,tone.x-uv.x*tone.y);
 float edge=exp(-abs(tone.x-.045-uv.x*tone.y)*26.);
 vec3 c=mix(vec3(.93,.97,1.),accent,step(t.r,t.g*.99));
 c=c*mix(.17,1.,lit)+accent*edge*.5*step(.001,tone.x)*step(tone.x,tone.y+.1);
 frag=vec4(c*a,a)*tone.z;
}`
type Line = { texture: WebGLTexture; w: number; h: number; x: number }
const ease = (v: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
// [text, emphasised] runs, broken for wide and narrow screens
const wide: [string, boolean][][] = [
  [
    ['I build ', false],
    ['3D', true],
  ],
  [
    ['websites', true],
    [' and', false],
  ],
  [['booking platforms.', false]],
]
const tall: [string, boolean][][] = [
  [['I build', false]],
  [['3D', true]],
  [['websites', true]],
  [['and booking', false]],
  [['platforms.', false]],
]
export function verse(gl: WebGL2RenderingContext, low: boolean) {
  const program = gl.createProgram()!
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program) || 'Type unavailable')
  const [place, turn, face, tone, accent] = ['place', 'turn_', 'face', 'tone', 'accent'].map((k) =>
    gl.getUniformLocation(program, k),
  )
  const vao = gl.createVertexArray(),
    corners = gl.createBuffer()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, corners)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0)
  gl.bindVertexArray(null)
  let lines: Line[] = [],
    shape = ''
  function clear() {
    lines.forEach((l) => gl.deleteTexture(l.texture))
    lines = []
  }
  // Red holds the plain words, green everything, so the italics take colour.
  function set(narrow: boolean) {
    clear()
    const size = low || narrow ? 190 : 330
    const page = document.createElement('canvas'),
      ink = page.getContext('2d', { willReadFrequently: false })!
    const plain = '500 ' + size + 'px Manrope, Arial, sans-serif',
      italic = 'italic 400 ' + size * 1.07 + 'px Georgia, Gelasio, serif'
    for (const runs of narrow ? tall : wide) {
      const style = (slanted: boolean) => {
        ink.font = slanted ? italic : plain
        ink.letterSpacing = (slanted ? -0.07 : -0.075) * size + 'px'
        ink.wordSpacing = size * 0.07 + 'px'
        ink.fillStyle = slanted ? '#0f0' : '#ff0'
      }
      // Older Safari has no letter spacing on canvas, so place each letter.
      const spaced = typeof (ink as { letterSpacing?: string }).letterSpacing === 'string'
      const run = (text: string, slanted: boolean, x: number, y: number, paint: boolean) => {
        style(slanted)
        if (spaced) {
          if (paint) ink.fillText(text, x, y)
          return ink.measureText(text).width
        }
        let at = 0
        for (const letter of text) {
          if (paint) ink.fillText(letter, x + at, y)
          at += ink.measureText(letter).width - 0.072 * size + (letter === ' ' ? 0.07 * size : 0)
        }
        return at
      }
      let across = 0
      for (const [text, slanted] of runs) across += run(text, slanted, 0, 0, false)
      const pad = size * 0.12
      page.width = Math.ceil(across + pad * 2)
      page.height = Math.ceil(size * 1.34)
      // An opaque page keeps the soft edge of each letter in the colour channels.
      ink.fillStyle = '#000'
      ink.fillRect(0, 0, page.width, page.height)
      let x = pad
      for (const [text, slanted] of runs) x += run(text, slanted, x, size * 0.98, true)
      const texture = gl.createTexture()!
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, gl.RG, gl.UNSIGNED_BYTE, page)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      lines.push({ texture, w: page.width / size, h: page.height / size, x: across / size })
    }
    gl.bindTexture(gl.TEXTURE_2D, null)
  }
  return {
    draw(q: number, aspect: number, time: number, x: number, y: number, speed: number) {
      if (q <= 0 || q >= 1) return
      const narrow = aspect < 0.85,
        key = (narrow ? 'tall' : 'wide') + document.fonts.status
      if (shape !== key) {
        shape = key
        set(narrow)
      }
      const widest = Math.max(...lines.map((l) => l.x)),
        count = lines.length
      // em size in half screens: limited by the longest line and by the height
      const em = Math.min((1.8 * aspect) / widest, (narrow ? 1.5 : 1.56) / count),
        left = (-widest * em) / 2
      gl.useProgram(program)
      gl.bindVertexArray(vao)
      gl.enable(gl.DEPTH_TEST)
      gl.depthMask(false)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      gl.activeTexture(gl.TEXTURE0)
      gl.uniform1i(face, 0)
      gl.uniform3f(accent, 0.71, 0.97, 1)
      const sweep = ease(q, 0.1, 0.66) * (count + 0.12)
      lines.forEach((line, i) => {
        const enter = ease(q, 0.02 + i * 0.045, 0.24 + i * 0.045),
          leave = ease(q, 0.72 + i * 0.03, 0.96 + i * 0.012)
        const away = 1 - enter
        const centre = ((count - 1) / 2 - i) * em * 0.98
        gl.uniform4f(
          place,
          left +
            (line.w * em) / 2 -
            0.12 * em +
            (i % 2 ? 1 : -1) * (away * 0.5 - leave * 0.34) +
            x * 0.02,
          centre - away * (0.8 + i * 0.12) + leave * (1.7 + i * 0.1) - y * 0.015 + (q - 0.45) * 0.22,
          (line.w * em) / 2,
          (line.h * em) / 2,
        )
        gl.uniform4f(
          turn,
          away * 1.05 - leave * 0.9 + speed * 0.22 - y * 0.05,
          x * 0.07 + (i % 2 ? -1 : 1) * (away - leave) * 0.3,
          -0.15 - away * 0.7 + leave * 0.5,
          aspect,
        )
        gl.uniform4f(tone, sweep - i, 1, enter * (1 - ease(leave, 0.45, 1)), time)
        gl.bindTexture(gl.TEXTURE_2D, line.texture)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      })
      gl.bindTexture(gl.TEXTURE_2D, null)
      gl.bindVertexArray(null)
      gl.depthMask(true)
      gl.disable(gl.BLEND)
    },
    // The glass rod: centre in screen units, angle and presence.
    rod(q: number, aspect: number, time: number, x: number, y: number) {
      const show = ease(q, 0.06, 0.2) * (1 - ease(q, 0.8, 0.94))
      const across = q * 1.34 - 0.17
      return [
        0.5 + (across - 0.5) * (aspect < 0.85 ? 1.3 : 1) + x * 0.02,
        0.5 + Math.sin(q * 4.2 - 1.9) * 0.05 + y * 0.02,
        0.52 - q * 1.05 + Math.sin(time * 0.35) * 0.05 + x * 0.05,
        show,
      ]
    },
    dispose() {
      clear()
      gl.deleteProgram(program)
      gl.deleteVertexArray(vao)
      gl.deleteBuffer(corners)
    },
  }
}
