// Bake the live cover and type into one surface. Inverse radial sampling
// opens a hole through that surface without tessellating a DOM screenshot.
export function refraction(source: HTMLElement, image: HTMLImageElement, canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false })
  if (!gl || !image.naturalWidth) return
  const program = gl.createProgram(),
    tex = gl.createTexture()
  if (!program || !tex) return
  const dispose = () => {
    gl.deleteTexture(tex)
    gl.deleteProgram(program)
  }
  for (const [type, code] of [
    [
      gl.VERTEX_SHADER,
      `#version 300 es
 out vec2 uv;
 void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 uv=vec2(p.x,1.-p.y);
 gl_Position=vec4(p*2.-1.,0.,1.);
 }`,
    ],
    [
      gl.FRAGMENT_SHADER,
      `#version 300 es
 precision highp float;
 in vec2 uv;
 uniform sampler2D poster;
 uniform vec2 power;
 out vec4 frag;
 void main(){
 vec2 ratio=vec2(power.y,1.);
 vec2 p=(uv-.5)*ratio;
 float r=length(p);
 float k=power.x;
 float hole=.69*k*k;
 float arc=smoothstep(0.,.08,r-hole);
 vec2 n=p/max(.001,r);
 float wave=exp(-abs(r-hole)*8.);
 float theta=atan(p.y,p.x);
 float grain=fract(dot(gl_FragCoord.xy,vec2(.75487,.56984)));
 float lens=pow(max(.0,r-hole),1.+k*.84);
 vec2 v=.5+(n*lens*(1.+k*.6)+k*wave*.023*vec2(sin(theta*6.),cos(theta*4.)))/ratio;
 vec2 fringe=k*(.002+.011*wave)*n;
 vec3 color=vec3(texture(poster,v-fringe).r,texture(poster,v).g,texture(poster,v+fringe).b);
 color+=vec3(.32,.66,.83)*wave*k+(.035*grain-.017);
 float a=mix(1.,arc,smoothstep(.0,.19,k));
 frag=vec4(color*a,a);
 }`,
    ],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) {
      dispose()
      return
    }
    gl.shaderSource(shader, code)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    dispose()
    return
  }
  const page = document.createElement('canvas')
  const w = (canvas.width = page.width = innerWidth <= 760 ? 720 : 1280)
  const h =
    (canvas.height =
    page.height =
      Math.round((w * source.offsetHeight) / Math.max(1, source.offsetWidth)))
  const ctx = page.getContext('2d')
  if (!ctx) {
    dispose()
    return
  }
  const plate = source.querySelector('.plate')
  const titled = !!plate && getComputedStyle(plate).position === 'absolute'
  // The title strip is drawn once and laid over each picture or video frame.
  const strip = document.createElement('canvas')
  strip.width = w
  strip.height = h
  const pen = titled ? strip.getContext('2d') : null
  const paint = (media: CanvasImageSource, wide: number, high: number) => {
    // A titled panel shows its whole picture; the others fill their frame.
    const size = Math.max(w / wide, (titled ? w / 1.6 : h) / high)
    ctx.drawImage(media, (w - wide * size) * 0.5, 0, wide * size, high * size)
    if (pen) ctx.drawImage(strip, 0, 0)
  }
  if (plate && pen) {
    // As in screening.css.
    const color = pen.createLinearGradient(0, 0, 0, h)
    const edge = Math.min(0.99, w / 1.6 / h)
    color.addColorStop(edge - 0.08, '#070d1c00')
    color.addColorStop(edge - 0.005, '#070d1cd9')
    color.addColorStop(edge + 0.005, '#070d1c')
    pen.fillStyle = color
    pen.fillRect(0, 0, w, h)
    pen.textAlign = 'center'
    pen.fillStyle = '#f5faff'
    // Preserve the actual line breaks and metrics of the selected title,
    // including narrow layouts. Group words by line before applying distortion.
    const ratio = w / source.offsetWidth
    for (const element of plate.querySelectorAll<HTMLElement>('span,h3')) {
      const style = getComputedStyle(element)
      const fontSize = parseFloat(style.fontSize) * ratio
      pen.font = style.fontWeight + ' ' + fontSize + 'px ' + style.fontFamily
      pen.letterSpacing = (parseFloat(style.letterSpacing) || 0) * ratio + 'px'
      const wordRange = document.createRange()
      const text = element.firstChild!
      const lines: string[] = []
      let previous = NaN
      for (const match of text.textContent!.matchAll(/\S+/g)) {
        wordRange.setStart(text, match.index)
        wordRange.setEnd(text, match.index + match[0].length)
        const box = wordRange.getBoundingClientRect()
        // Projected lines restart on the left edge of the panel.
        if (!lines.length || box.left <= previous) lines.push(match[0])
        else lines[lines.length - 1] += ' ' + match[0]
        previous = box.left
      }
      // A phone may show larger letters than its styles report. One line of type
      // is matched to the width it really has.
      if (lines.length === 1) {
        const drawn = pen.measureText(lines[0].toUpperCase()).width,
          real = (element.scrollWidth * ratio) / Math.max(1, drawn)
        if (drawn && Math.abs(real - 1) > 0.04) {
          pen.font = style.fontWeight + ' ' + fontSize * real + 'px ' + style.fontFamily
          pen.letterSpacing = (parseFloat(style.letterSpacing) || 0) * ratio * real + 'px'
        }
      }
      const lineHeight = (element.offsetHeight * ratio) / Math.max(1, lines.length)
      const top = (element.offsetTop + (plate as HTMLElement).offsetTop) * ratio
      pen.textBaseline = 'middle'
      lines.forEach((line, i) =>
        pen.fillText(line.toUpperCase(), w * 0.5, top + lineHeight * (i + 0.5), w * 0.92),
      )
    }
  }
  paint(image, image.naturalWidth, image.naturalHeight)
  gl.viewport(0, 0, w, h)
  gl.useProgram(program)
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, page)
  const power = gl.getUniformLocation(program, 'power')
  // Retain the playing element through its move into the top layer.
  // Upload only a freshly decoded frame.
  const movie = source.querySelector<HTMLVideoElement>('video.running')
  let stamp = -1
  return {
    dispose,
    draw(k: number) {
      if (movie && movie.readyState >= 2 && movie.videoWidth && movie.currentTime !== stamp) {
        paint(movie, movie.videoWidth, movie.videoHeight)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, page)
        stamp = movie.currentTime
      }
      gl.uniform2f(power, k, w / h)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
