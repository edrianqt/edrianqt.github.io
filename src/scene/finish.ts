// The last pass over the home scene on capable desktops: bloom, a blur that
// grows with speed and splits into colour, and a wake left by the pointer.
// Text is ordinary page content above the canvas, so it always stays sharp.
const head = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 frag;
`
const cover = `#version 300 es
out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(uv*2.-1.,0.,1.);
}`
// 13 taps in overlapping boxes keep small lights from flickering.
const down = `${head}
uniform sampler2D map;
uniform vec4 step_; // texel size, first pass, unused
void main(){
 vec2 t=step_.xy;
 vec3 e=texture(map,uv).rgb;
 vec3 a=texture(map,uv+t*vec2(-2.,2.)).rgb+texture(map,uv+t*vec2(2.,2.)).rgb+texture(map,uv+t*vec2(-2.,-2.)).rgb+texture(map,uv+t*vec2(2.,-2.)).rgb;
 vec3 b=texture(map,uv+t*vec2(0.,2.)).rgb+texture(map,uv+t*vec2(-2.,0.)).rgb+texture(map,uv+t*vec2(2.,0.)).rgb+texture(map,uv+t*vec2(0.,-2.)).rgb;
 vec3 c=texture(map,uv+t*vec2(-1.,1.)).rgb+texture(map,uv+t).rgb+texture(map,uv-t).rgb+texture(map,uv+t*vec2(1.,-1.)).rgb;
 vec3 s=e*.125+a*.03125+b*.0625+c*.125;
 if(step_.z>.5){
  float l=max(s.r,max(s.g,s.b));
  float k=clamp(l-.5,0.,.6);
  s*=max(k*k/1.2,l-.8)/max(l,1e-4);
  s=min(s,vec3(6.));
 }
 frag=vec4(s,1.);
}`
const up = `${head}
uniform sampler2D map;
uniform vec4 step_;
void main(){
 vec2 t=step_.xy;
 vec3 s=texture(map,uv).rgb*4.;
 s+=(texture(map,uv+vec2(-t.x,0.)).rgb+texture(map,uv+vec2(t.x,0.)).rgb+texture(map,uv+vec2(0.,t.y)).rgb+texture(map,uv-vec2(0.,t.y)).rgb)*2.;
 s+=texture(map,uv+t).rgb+texture(map,uv-t).rgb+texture(map,uv+vec2(t.x,-t.y)).rgb+texture(map,uv+vec2(-t.x,t.y)).rgb;
 frag=vec4(s/16.,1.);
}`
const wake = `${head}
uniform sampler2D map;
uniform vec4 pen; // position, velocity
uniform vec4 step_; // aspect, decay
void main(){
 vec2 v=texture(map,uv).xy;
 vec2 back=uv-v*.055;
 vec2 t=vec2(1.)/vec2(textureSize(map,0));
 v=(texture(map,back).xy*4.+texture(map,back+vec2(t.x,0.)).xy+texture(map,back-vec2(t.x,0.)).xy+texture(map,back+vec2(0.,t.y)).xy+texture(map,back-vec2(0.,t.y)).xy)*.125*step_.y;
 vec2 d=(uv-pen.xy)*vec2(step_.x,1.);
 float k=exp(-dot(d,d)*46.);
 frag=vec4(mix(v,pen.zw,k*min(1.,length(pen.zw)*3.)),0.,1.);
}`
const grade = `${head}
uniform sampler2D map,glow,flow;
uniform vec4 mix_; // time, speed, aspect, bloom
uniform vec4 rod; // centre, angle, presence
uniform vec4 focus; // centre and radius of the figure, presence
float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 shoulder(vec3 c){return mix(c,.78+.22*(1.-exp(-(c-.78)/.22)),step(.78,c));}
void main(){
 vec2 push=texture(flow,uv).xy,c=uv-.5;
 // Speed stretches the world around the figure and leaves him sharp.
 float keep=focus.w*smoothstep(1.45,.95,length((uv-focus.xy)*vec2(mix_.z,1.))/focus.z);
 vec2 at=uv-push*.05*(1.-.7*keep);
 // a lens that stretches from the centre as the journey speeds up
 float speed=mix_.y,r=dot(c,c);
 vec2 ray=(-c*(.0011+speed*.052)*(.25+r*3.)-push*.012)*(1.-keep);
 // A solid glass rod: it flips and magnifies whatever stands behind it.
 float inside=0.,across=0.;
 if(rod.w>.001){
  vec2 q=(uv-rod.xy)*vec2(mix_.z,1.);
  float cs=cos(rod.z),sn=sin(rod.z);
  q=vec2(cs*q.x+sn*q.y,-sn*q.x+cs*q.y);
  float R=.082*(.25+.75*rod.w),over=max(abs(q.y)-.74*rod.w,0.);
  across=length(vec2(q.x,over))/R*sign(q.x);
  float soft=fwidth(across)*1.2;
  inside=smoothstep(1.,1.-soft,abs(across));
  if(inside>0.){
   float n=clamp(across,-1.,1.),z=sqrt(1.-n*n*.985);
   float bend=-n*R*(1.35+1.5*(1.-z));
   vec2 o=vec2(cs*bend,sn*bend)/vec2(mix_.z,1.);
   at+=o*inside;
   ray+=o*(.1+.16*(1.-z))*inside;
  }
 }
 float jitter=noise(gl_FragCoord.xy+fract(mix_.x)*61.);
 vec3 s=vec3(0.),w=vec3(0.);
 for(int i=0;i<6;i++){
  float t=(float(i)+jitter*step(.02,speed))/6.;
  vec3 k=vec3(1.-t,1.-abs(t*2.-1.)*.8,t)+.12;
  s+=texture(map,at+ray*(t*2.-1.)).rgb*k;w+=k;
 }
 vec3 col=s/w;
 // Where nothing moves, sharpen by as much as the neighbours allow. This also
 // recovers the edges when the scene is drawn below the screen's resolution.
 vec2 t=1./vec2(textureSize(map,0));
 float calm=smoothstep(1.6,.6,length(ray/t))*(1.-inside);
 if(calm>0.){
  vec3 m=texture(map,at).rgb,a=texture(map,at+vec2(t.x,0.)).rgb,b=texture(map,at-vec2(t.x,0.)).rgb,d=texture(map,at+vec2(0.,t.y)).rgb,e=texture(map,at-vec2(0.,t.y)).rgb;
  vec3 lo=min(m,min(min(a,b),min(d,e))),hi=max(m,max(max(a,b),max(d,e)));
  vec3 k=-sqrt(clamp(min(lo,1.25-hi)/max(hi,1e-3),0.,1.))*.135;
  col=mix(col,max((m+(a+b+d+e)*k)/(1.+4.*k),0.),calm);
 }
 col+=texture(glow,at).rgb*mix_.w;
 if(inside>0.){
  float n=across,f=pow(abs(n),5.);
  float streak=exp(-abs(n+.58)*22.)*.75+exp(-abs(n-.72)*30.)*.4;
  vec3 tint=mix(vec3(.3,.95,.95),vec3(.5,.5,1.),n*.5+.5);
  vec3 lit=col*(1.04-.3*f)+tint*(f*.34+.012)+vec3(.86,.98,1.)*streak*(.5+.5*uv.y);
  col=mix(col,lit,inside);
 }
 col*=1.-.42*smoothstep(.16,.62,r*vec2(mix(.9,1.,step(1.,mix_.z))).x);
 col=shoulder(col);
 col+=(noise(gl_FragCoord.xy+mod(floor(mix_.x*24.),64.)*7.)-.5)*.022;
 frag=vec4(col,1.);
}`
type Target = { texture: WebGLTexture; frame: WebGLFramebuffer; w: number; h: number }
export function finish(gl: WebGL2RenderingContext) {
  if (!gl.getExtension('EXT_color_buffer_float')) return
  gl.getExtension('OES_texture_float_linear')
  const programs: WebGLProgram[] = []
  function compile(source: string) {
    const program = gl.createProgram()!
    programs.push(program)
    for (const [type, text] of [
      [gl.VERTEX_SHADER, cover],
      [gl.FRAGMENT_SHADER, source],
    ] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, text)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program) || 'Finish unavailable')
    const at = (name: string) => gl.getUniformLocation(program, name)
    return {
      program,
      map: at('map'),
      glow: at('glow'),
      flow: at('flow'),
      step: at('step_'),
      pen: at('pen'),
      mix: at('mix_'),
      rod: at('rod'),
      focus: at('focus'),
    }
  }
  const shrink = compile(down),
    grow = compile(up),
    drift = compile(wake),
    last = compile(grade)
  const blank = gl.createVertexArray()
  function target(w: number, h: number, format: number): Target {
    const texture = gl.createTexture()!,
      frame = gl.createFramebuffer()!
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texStorage2D(gl.TEXTURE_2D, 1, format, w, h)
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    gl.bindTexture(gl.TEXTURE_2D, null)
    return { texture, frame, w, h }
  }
  const drop = (t?: Target) => {
    if (!t) return
    gl.deleteTexture(t.texture)
    gl.deleteFramebuffer(t.frame)
  }
  let raw: WebGLFramebuffer | null = null,
    colour: WebGLRenderbuffer | null = null,
    depth: WebGLRenderbuffer | null = null,
    flat: Target | undefined,
    levels: Target[] = []
  let ripples = [target(160, 90, gl.RG16F), target(160, 90, gl.RG16F)]
  let width = 0,
    height = 0,
    wide = 0,
    high = 0,
    px = 0,
    py = 0,
    before = 0
  function clearSize() {
    gl.deleteFramebuffer(raw)
    gl.deleteRenderbuffer(colour)
    gl.deleteRenderbuffer(depth)
    drop(flat)
    levels.forEach(drop)
    levels = []
  }
  function size(w: number, h: number) {
    if (w === width && h === height) return
    clearSize()
    width = w
    height = h
    // Large canvases use the packed format to keep memory in check.
    const format = w * h > 1700000 ? gl.R11F_G11F_B10F : gl.RGBA16F
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES))
    raw = gl.createFramebuffer()
    colour = gl.createRenderbuffer()
    depth = gl.createRenderbuffer()
    gl.bindRenderbuffer(gl.RENDERBUFFER, colour)
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, w, h)
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth)
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, w, h)
    gl.bindRenderbuffer(gl.RENDERBUFFER, null)
    gl.bindFramebuffer(gl.FRAMEBUFFER, raw)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, colour)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth)
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      throw Error('Finish unavailable')
    flat = target(w, h, format)
    let a = w,
      b = h
    for (let i = 0; i < 6 && Math.min(a, b) > 16; i++) {
      a = Math.max(1, a >> 1)
      b = Math.max(1, b >> 1)
      levels.push(target(a, b, gl.R11F_G11F_B10F))
    }
  }
  const draw = (to: Target | null, texture: WebGLTexture) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, to?.frame ?? null)
    gl.viewport(0, 0, to?.w ?? wide, to?.h ?? high)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  return {
    // The scene may be drawn smaller than the canvas it ends up on.
    begin(w: number, h: number, across: number, down: number) {
      size(w, h)
      wide = across
      high = down
      gl.bindFramebuffer(gl.FRAMEBUFFER, raw)
    },
    end(
      time: number,
      speed: number,
      x: number,
      y: number,
      moving: boolean,
      rod: number[],
      focus: number[],
    ) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, raw)
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, flat!.frame)
      gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST)
      gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT])
      gl.bindVertexArray(blank)
      gl.disable(gl.DEPTH_TEST)
      gl.disable(gl.BLEND)
      gl.useProgram(shrink.program)
      gl.uniform1i(shrink.map, 0)
      let from: Target = flat!
      levels.forEach((level, i) => {
        gl.uniform4f(shrink.step, 1 / from.w, 1 / from.h, i ? 0 : 1, 0)
        draw(level, from.texture)
        from = level
      })
      gl.useProgram(grow.program)
      gl.uniform1i(grow.map, 0)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE)
      for (let i = levels.length - 1; i > 0; i--) {
        gl.uniform4f(grow.step, 1 / levels[i].w, 1 / levels[i].h, 0, 0)
        draw(levels[i - 1], levels[i].texture)
      }
      gl.disable(gl.BLEND)
      const dt = Math.min(0.05, Math.max(0.004, time - before))
      const vx = moving && before ? (x - px) / dt : 0,
        vy = moving && before ? (y - py) / dt : 0
      before = time
      px = x
      py = y
      const cap = Math.min(1, 1.4 / Math.max(0.001, Math.hypot(vx, vy)))
      gl.useProgram(drift.program)
      gl.uniform1i(drift.map, 0)
      gl.uniform4f(drift.pen, x, y, vx * cap * 0.5, vy * cap * 0.5)
      gl.uniform4f(drift.step, width / height, Math.exp(-dt * 2.3), 0, 0)
      draw(ripples[1], ripples[0].texture)
      ripples = [ripples[1], ripples[0]]
      gl.useProgram(last.program)
      gl.uniform1i(last.map, 0)
      gl.uniform1i(last.glow, 1)
      gl.uniform1i(last.flow, 2)
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, levels[0].texture)
      gl.activeTexture(gl.TEXTURE2)
      gl.bindTexture(gl.TEXTURE_2D, ripples[0].texture)
      gl.uniform4f(last.mix, time, speed, width / height, 0.3)
      gl.uniform4f(last.rod, rod[0], rod[1], rod[2], rod[3])
      gl.uniform4f(last.focus, focus[0], focus[1], focus[2], focus[3])
      draw(null, flat!.texture)
      for (const unit of [2, 1, 0]) {
        gl.activeTexture(gl.TEXTURE0 + unit)
        gl.bindTexture(gl.TEXTURE_2D, null)
      }
      gl.bindVertexArray(null)
    },
    dispose() {
      clearSize()
      ripples.forEach(drop)
      programs.forEach((p) => gl.deleteProgram(p))
      gl.deleteVertexArray(blank)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    },
  }
}
