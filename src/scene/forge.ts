import type { Astronaut, Shot } from './astronaut.ts'
import { route } from './journey.ts'
// Sweep elliptic cross sections along analytic curves. All visible windows
// share one transparent drawing buffer, one shader and one animation clock.
const vertex = `#version 300 es
precision highp float;
uniform vec4 state; // time, pointer x and y, focus
uniform vec4 path; // form, scroll, current skill, previous skill
uniform vec4 opt; // interpolation, subdivisions, facets, aspect
uniform float spin;
uniform bool sparks;
out vec3 normal;
out vec3 world;
out vec3 info;
const float tau=6.28318530718;
mat2 turn(float x){float a=cos(x), b=sin(x);return mat2(a,b,-b,a);}
float rand(float v){return fract(sin(v*41.213)*43758.716);}
vec3 knot(float a, float kind){
 float u=2.,v=3.;
 if(kind<.5){u=1.;v=4.;}
 else if(kind<1.5){u=2.;v=3.;}
 else if(kind<2.5){u=1.;v=2.;}
 else if(kind<3.5){u=3.;v=4.;}
 else if(kind<4.5){u=2.;v=5.;}
 else if(kind<5.5){u=3.;v=2.;}
 else {u=1.;v=7.;}
 float r=.57+.212*cos(v*a);
 return vec3(r*cos(u*a),r*sin(u*a),.31*sin(v*a));
}
vec3 center(float a,float k) {
 float time=state.x, x=state.y,y=state.z,l=state.w,d=path.y;
 int mode=int(path.x);
 vec3 p;
 if(mode==0){
   float r=.875+k*.038+.024*sin(4.*a+time+k);
   p=vec3(r*cos(a),r*sin(a),0.);
   p.yz*=turn(.18*sin(time*.3+k)+.16*y);
   p.xz*=turn(.26*cos(time*.4+k)+.15*x);
   p.xy*=turn(.18*time+d);
 }else if(mode==1){
   p=mix(knot(a,path.w),knot(a,path.z),opt.x);
   p.xy*=turn(time*.23+d*.95);
   p.xz*=turn(.48*sin(time*.46)+x*.72+d*.65);
   p.yz*=turn(-.29+.4*y+.24*cos(time*.7));
 }else if(mode==2){
   vec2 q=vec2(cos(a),sin(a));
   q=q/pow(pow(abs(q.x),6.)+pow(abs(q.y),6.),1./6.);
   p=vec3(q*.54,(k-1.)*(.30+.11*l));
   p.xy*=turn(.60+x*.7+.18*time+.18*k*l);
   p.yz*=turn(1.08+.28*y+d*.62+.1*cos(time));
 }else if(mode==3){
   p=vec3(.645*cos(a),.645*sin(a),0.);
   p.xz*=turn(.98);
   p.xy*=turn(tau*k/3.+.5*time);
   p.yz*=turn(time*.32+x+.35);
   p.xy*=turn(y*.47+d);
 }else if(mode==4){
   float t=(a-3.14159)*.212;
   p=vec3(.36*cos(1.42*a+time+k*3.14159),t,.36*sin(1.42*a+time+k*3.14159));
   p.xy*=turn(-.75+d*.55+x*.5);
   p.yz*=turn(y*.6+.2*sin(time));
 }else{
   // dust orbiting the astronaut
   p=vec3(.96*cos(a),.2*sin(a),.9*sin(a));
   p.xy*=turn(.32+.08*sin(time*.4)+.1*y);
 }
 if(mode>=2){p.xz*=turn(spin);p.yz*=turn(.35*sin(spin));}
 return p;
}
void main(){
 int mode=int(path.x);
 float id=float(gl_VertexID);
 float side=mod(float(gl_InstanceID),opt.z);
 float k=floor(float(gl_InstanceID)/opt.z);
 float a=floor(id*.5)*tau/opt.y;
 if(sparks){
    a=tau*fract(rand(id)+state.x*(.05+rand(id+.2)*.045));
    if(mode==0) k=mod(id,3.);
    if(mode==4) k=mod(id,2.);
 }
 vec3 p=center(a,k);
 normal=vec3(0.,0.,1.);
 float f=(side+mod(id,2.))/opt.z*tau;
 if(sparks){
    float r=pow(rand(id+3.4),3.);
    p+=(vec3(rand(id+1.),rand(id+.3),rand(id+7.))-.5)*(.22+r*(.85+.42*state.w));
    if(mode==0 && length(p.xy)<.775) p.xy=normalize(p.xy)*.785;
    gl_PointSize=(1.2+5.*pow(rand(id+5.),9.))*(.73+.28*sin(state.x*2.6+id));
    info=vec3(rand(id+44.),r,0.);
 }else{
    vec3 tangent=normalize(center(a+.002,k)-center(a-.002,k));
    vec3 b=normalize(cross(tangent,vec3(.001,.002,1.)));
    vec3 n=cross(tangent,b);
    float w=.11,h=.044,twist=a*2.+state.x*.77;
    if(mode==0){w=.006;h=.005;}
    if(mode==1){w=.078;h=.033;}
    if(mode==2){w=.061;h=.044;twist=.18;}
    if(mode==3){w=.103;h=.033;twist=a+state.x*.78;}
    if(mode==4){w=.109;h=.068;twist=1.1*a;w*=.16+.84*pow(max(0.,sin(a*.5)),.36);}
    vec3 U=cos(twist)*b+sin(twist)*n,V=cross(tangent,U);
    p+=w*cos(f)*U+h*sin(f)*V;
    normal=normalize(h*cos(f)*U+w*sin(f)*V);
    info=vec3(a,cos(f),k);
 }
 world=p;
 float depth=1.-p.z*(mode==0?.03:.19);
 vec2 scale=vec2(1./opt.w,1.)*min(opt.w,1.);
 gl_Position=vec4(p.xy*scale,-p.z*.53,depth);
}`
const fragment = `#version 300 es
precision highp float;
uniform vec4 state;
uniform vec4 path;
uniform bool sparks;
in vec3 normal;
in vec3 world;
in vec3 info;
out vec4 color;
void main(){
 float t=state.x;
 float s=.5+.5*sin(path.x*1.7+path.z*.7+world.y*3.+world.x*1.6+t*.84);
 vec3 tint=mix(vec3(.23,.82,1.),vec3(.69,.41,1.),s);
 if(path.x==2.) tint=mix(vec3(.21,.88,1.),vec3(.28,.37,.98),s);
 if(path.x==4.) tint=mix(vec3(.93,.54,.79),vec3(1.,.84,.62),s);
 if(sparks){
    float r=length(gl_PointCoord-.5);
    float power=(1.-smoothstep(.0,.5,r))*(.27+.62*info.x);
    color=vec4(tint+.34, power);
    return;
 }
 vec3 n=normalize(normal),v=normalize(vec3(-world.xy*.18,1.));
 vec3 r=reflect(-v,n);
 float edge=pow(1.-abs(dot(v,n)),2.6);
 float angle=r.y+.42*r.x+.23*r.z+.24*state.y;
 float broad=exp(-6.*abs(angle-.18));
 float strip=exp(-44.*abs(angle+.55))+exp(-33.*abs(angle-.8));
 float silk=pow(max(0.,dot(r,normalize(vec3(-.85,.24,.43)))),8.);
 float shine=pow(.5+.5*sin(3.*info.x-t*1.75+info.z*1.8),14.);
 vec3 spectrum=.54+.46*cos(vec3(0.,2.,4.)+5.*r.x+world.y*3.+.87*t);
 vec3 metal=vec3(.021,.037,.072)+tint*(.08+.5*broad+.28*r.z*r.z)+spectrum*(.055+.23*edge+.14*shine);
 metal+=vec3(.69,.94,1.)*(.82*edge+1.8*broad+strip*1.65+silk);
 metal+=tint*shine*(.23+.36*state.w);
 metal*=.88+.16*world.z;
 color=vec4(metal,1.);
}`

export function forge(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true })
  if (!gl) throw Error('WebGL unavailable')
  const program = gl.createProgram()
  if (!program) throw Error('Program unavailable')
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, src)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program)
    gl.deleteProgram(program)
    throw Error(message || 'Material unavailable')
  }
  gl.useProgram(program)
  const [state, path, opt, sparks] = ['state', 'path', 'opt', 'sparks'].map((k) =>
    gl.getUniformLocation(program, k),
  )
  const spin = gl.getUniformLocation(program, 'spin')
  gl.depthFunc(gl.LEQUAL)
  // ---------- the figure, for every page without the flight ----------
  let man: Astronaut | undefined,
    kit: typeof import('./astronaut.ts') | undefined,
    shot: Shot | undefined,
    asked = false,
    ended = false,
    reveal = 0,
    above = 0
  async function summon(low: boolean) {
    const [module, { model }] = await Promise.all([import('./astronaut.ts'), import('./model.ts')])
    const data = await model()
    if (ended) return
    kit = module
    man = module.astronaut(gl!, data, !low)
  }
  return {
    companion(
      rect: DOMRect,
      ratio: number,
      time: number,
      x: number,
      y: number,
      dt: number,
      low: boolean,
    ) {
      if (!asked) {
        asked = true
        summon(low).catch(() => {})
      }
      try {
        if (!man || !kit || !man.compiled()) return false
      } catch {
        // His still stays in place if the shaders do not suit this driver.
        man = undefined
        return false
      }
      reveal = Math.min(1, reveal + Math.min(0.05, dt) / 1.7)
      // A little wider than the element, so his arms have room.
      const w = Math.round(rect.width * ratio * 1.24),
        h = Math.round(rect.height * ratio * 1.16)
      const left = Math.round((rect.left + rect.width / 2) * ratio - w / 2),
        top = canvas.height - Math.round((rect.top + above + rect.height / 2) * ratio + h / 2)
      if (w < 2 || h < 2) return false
      const aspect = w / h,
        view = 0.46,
        away = Math.max(1.22, 1 / aspect) / Math.tan(view / 2)
      const pose = kit.loosen(kit.resting.slice(), time, 0)
      kit.gaze(pose, x, y, Math.max(0, Math.cos(route.spin)))
      kit.greet(pose, route.wave, time)
      shot = {
        clip: kit.perspective(view, aspect, 0.2, 30),
        eye: [0, 0, 0],
        at: [0, Math.sin(time * 0.8) * 0.035 - 0.02, -away],
        angles: [
          0.08 + route.tilt + Math.sin(time * 0.37) * 0.05,
          -0.24 + route.spin + Math.sin(time * 0.29) * 0.08 + x * 0.1,
          Math.sin(time * 0.43) * 0.04 - 0.04,
        ],
        size: 1,
        pose,
        time,
        travel: time * 0.2,
        daylight: 0,
        reveal,
        glow: 1 + 0.25 * Math.sin(time * 1.6),
        light: shot?.light ?? kit.studio(),
      }
      man.shade(shot)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.disable(gl.SCISSOR_TEST)
      gl.viewport(left, top, w, h)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      const shown = man.draw(shot)
      gl.useProgram(program)
      return shown
    },
    // The canvas may start above the window, by this many pixels of the page.
    begin(w: number, h: number, over: number) {
      above = over
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      gl.disable(gl.SCISSOR_TEST)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    },
    draw(
      mode: number,
      rect: DOMRect,
      ratio: number,
      time: number,
      x: number,
      y: number,
      hover: number,
      now: number,
      before: number,
      mix: number,
      low: boolean,
      angle = 0,
    ) {
      const w = Math.round(rect.width * ratio),
        h = Math.round(rect.height * ratio)
      if (w < 1 || h < 1) return
      const left = Math.round(rect.left * ratio),
        under = canvas.height - Math.round((rect.bottom + above) * ratio)
      gl.enable(gl.SCISSOR_TEST)
      gl.scissor(left, under, w, h)
      gl.viewport(left, under, w, h)
      const facets = low ? 8 : 14,
        steps = (mode === 1 ? 288 : 160) / (low ? 2 : 1)
      gl.uniform1f(spin, angle)
      gl.uniform4f(state, time, x, y, hover)
      gl.uniform4f(path, mode, (rect.top + rect.height * 0.5) / innerHeight - 0.5, now, before)
      gl.uniform4f(opt, mix, steps, facets, w / h)
      gl.uniform1i(sparks, 0)
      gl.enable(gl.DEPTH_TEST)
      gl.disable(gl.BLEND)
      if (mode < 5)
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (steps + 1) * 2, facets * [3, 1, 3, 3, 2][mode])
      gl.disable(gl.DEPTH_TEST)
      gl.enable(gl.BLEND)
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      gl.uniform1i(sparks, 1)
      gl.drawArrays(gl.POINTS, 0, low ? 620 : 1750)
    },
    dispose() {
      ended = true
      man?.dispose()
      gl.deleteProgram(program)
    },
  }
}
