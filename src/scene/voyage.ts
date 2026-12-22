import {
  astronaut,
  gaze,
  greet,
  loosen,
  perspective,
  pose,
  resting,
  studio,
  turn,
  type Light,
  type Pose,
  type Shot,
} from './astronaut.ts'
import { model } from './model.ts'

// The passage between Services and Contact. A shaft built from the slanted bar
// of the logo runs down the world's Y axis. The camera orbits from the side of
// the falling figure to directly above it, and back.
const CELL = 9,
  CELLS = 9,
  DEPTH = CELL * CELLS
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (v: number, a = 0, b = 1) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const random = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

const common = `#version 300 es
precision highp float;
uniform mat4 clip,view;
uniform vec4 run; // time, travel, speed, presence
uniform vec4 pane; // daylight window, pixels: centre and half size
uniform vec4 lens; // corner radius, frame strength, width, height
uniform vec3 hue,rare;
float hash(float x){return fract(sin(x*73.127+15.2)*4431.13);}
float dither(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))))-.5;}
float border(vec2 p){
 vec2 q=abs(p-pane.xy)-pane.zw+lens.x;
 return length(max(q,0.))+min(max(q.x,q.y),0.)-lens.x;
}
`
const plate = `${common}
out vec2 uv;
uniform vec4 frame;
void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
 uv=(p-frame.xy)/frame.zw;
 gl_Position=vec4(p,1.,1.);
}`
const backdrop = `${common}
in vec2 uv;
uniform float ringed;
out vec4 frag;
void main(){
 vec2 p=uv*vec2(lens.z/lens.w,1.);
 float r=length(p),a=atan(p.y,p.x);
 vec3 night=mix(vec3(.008,.02,.034),vec3(.016,.062,.086),smoothstep(1.3,-.7,uv.y));
 night+=hue*(.17*exp(-r*2.1)+.05*exp(-abs(r-.8)*3.));
 night+=rare*.1*exp(-length(p-vec2(.75,-.6))*1.8);
 night+=hue*.045*exp(-r*1.6)*(.5+.5*sin(a*9.+run.x*.2+r*3.));
 // the ring of the opening scene stands behind him at the start
 float ring=length(p-vec2(0.,.12))-.86;
 float lit=.55+.45*sin(a*1.-1.1);
 night+=ringed*(mix(hue,vec3(.8,.98,1.),.55)*exp(-abs(ring)*160.)*.75*lit+hue*exp(-abs(ring)*9.)*.2*lit+hue*.07*smoothstep(.05,-.5,ring));
 vec3 day=mix(vec3(.21,.5,.57),vec3(.76,.95,.96),exp(-r*1.05));
 day+=vec3(.05,.06,.1)*sin(a*7.+run.x*.16)*exp(-r*1.2);
 float d=border(gl_FragCoord.xy);
 vec3 c=mix(night,day,smoothstep(.7,-.7,d));
 frag=vec4(c+dither(gl_FragCoord.xy)*.014,1.)*run.w;
}`
const bar = `${common}
layout(location=0)in vec3 corner;
layout(location=1)in vec3 face;
layout(location=2)in vec4 seat; // x, along, z, spin
layout(location=3)in vec4 form; // half size, tilt
layout(location=4)in vec4 kind; // type, seed, power, slot
uniform vec4 hot[${CELLS * 2}];
uniform float free; // drifting shards live in view space
uniform float berth; // bars this close to the lens step aside
out vec3 at,normal,part;
flat out vec3 size;
flat out vec4 id;
flat out vec4 near,next;
flat out vec3 warm,cool;
mat2 rot(float r){float c=cos(r),s=sin(r);return mat2(c,s,-s,c);}
void main(){
 id=kind;
 vec3 p=corner,h=form.xyz,n=face;
 float grown=smoothstep(kind.y*.75,kind.y*.75+.25,run.w);
 if(free<.5){
  float a0=${DEPTH.toFixed(1)}-mod(seat.y-run.y,${DEPTH.toFixed(1)});
  vec3 m=(view*vec4(seat.x,a0-${(DEPTH - 7).toFixed(1)},-seat.z,1.)).xyz;
  grown*=smoothstep(berth*.55,berth,length(m)+h.z*.4);
 }
 if(kind.x>.5)h.z*=1.+run.z*(kind.x>2.5?5.:1.7);
 h*=grown;
 p*=h;part=corner*h;size=h;
 if(kind.x>.5&&kind.x<2.5||free>.5)p.x+=p.y*.68;
 if(free>.5){
  float t=run.x*(.16+.2*kind.y);
  p.xz=rot(form.w+t)*p.xz;n.xz=rot(form.w+t)*n.xz;
  p.xy=rot(seat.w+t*.7)*p.xy;n.xy=rot(seat.w+t*.7)*n.xy;
  float a=run.x*.07+kind.y*6.283;
  vec3 o=seat.xyz+vec3(sin(a*2.)*.09,cos(a*3.)*.07,0.);
  at=(view*vec4(o+p,1.)).xyz;
  normal=n;
 }else{
  p.xz=rot(form.w)*p.xz;n.xz=rot(form.w)*n.xz;
  p.xy=rot(seat.w)*p.xy;n.xy=rot(seat.w)*n.xy;
  float along=${DEPTH.toFixed(1)}-mod(seat.y-run.y,${DEPTH.toFixed(1)});
  // the shaft falls away along negative Y
  float y=along-${(DEPTH - 7).toFixed(1)}+p.z;
  float sway=(y*y)*.0011;
  vec3 w=vec3(seat.x+p.x+sin(run.y*.021)*sway*2.2,y,-(seat.z+p.y)+cos(run.y*.017)*sway*1.7);
  at=(view*vec4(w,1.)).xyz;
  normal=mat3(view)*vec3(n.x,n.z,-n.y);
 }
 int k=int(kind.w)*2;
 near=hot[k];next=hot[(k+1)%${CELLS * 2}];
 warm=mix(hue,rare,step(.5,hash(float(k)+1.7)));
 cool=mix(rare,hue,step(.5,hash(float(k)+8.1)));
 gl_Position=clip*vec4(at,1.);
}`
const steel = `${common}
in vec3 at,normal,part;
flat in vec3 size;
flat in vec4 id;
flat in vec4 near,next;
flat in vec3 warm,cool;
uniform float free;
out vec4 frag;
void main(){
 vec3 N=normalize(normal),V=normalize(-at);
 // distance from the nearest edge of the visible face
 vec3 rim=size-abs(part);
 float lo=min(rim.x,min(rim.y,rim.z)),hi=max(rim.x,max(rim.y,rim.z));
 float inset=rim.x+rim.y+rim.z-lo-hi,fine=max(fwidth(inset),1e-4);
 float lip=1.-smoothstep(.0035,.0035+fine*1.5,inset);
 lip*=clamp(.012/fine,0.,1.);
 float far=length(at),day=smoothstep(.7,-.7,border(gl_FragCoord.xy));
 float nv=abs(dot(N,V)),f=pow(1.-nv,3.);
 if(free>.5){
  // glass bars around the figure
  vec3 R=reflect(-V,N);
  float strip=exp(-abs(R.y-.35+R.x*.3)*7.)+exp(-abs(R.y+.5)*16.);
  vec3 c=vec3(.012,.04,.056)+mix(hue,rare,.5+.5*N.x)*(.1+.55*f)+vec3(.72,.97,1.)*strip*.8;
  frag=vec4(c,1.)*mix(.55,1.,f+strip*.5);
  return;
 }
 vec3 light=vec3(0.);
 vec3 l=near.xyz-at;float q=dot(l,l);
 light+=warm*near.w*max(dot(N,l)/sqrt(q)*.75+.25,0.)/(.35+q);
 l=next.xyz-at;q=dot(l,l);
 light+=cool*next.w*max(dot(N,l)/sqrt(q)*.75+.25,0.)/(.35+q);
 float fog=exp(-far*mix(.052,.06,day));
 vec3 night,morning;
 if(id.x<.5){
  float grit=.8+.2*hash(floor(part.x*3.)+floor(part.z*3.)*7.+id.y*91.);
  night=(vec3(.014,.026,.038)+vec3(.03,.075,.095)*max(N.y,0.)+light*1.5+hue*f*.1)*grit;
  night+=lip*(vec3(.05,.12,.15)+light*1.2);
  morning=mix(vec3(.2,.38,.43),vec3(.6,.82,.85),N.y*.5+.5)*grit+lip*.12;
 }else if(id.x<1.5){
  float seam=smoothstep(.45,.55,abs(fract(part.x*9.)-.5))*.35;
  night=(vec3(.016,.034,.05)+light*1.9)*(1.-seam)+f*hue*.2+lip*(vec3(.06,.15,.19)+light*2.4);
  morning=mix(vec3(.17,.42,.48),vec3(.82,.98,.98),N.y*.5+.5)+f*.2;
 }else{
  vec3 tone=id.y>.6?warm:cool;
  float beat=.72+.28*sin(run.x*(1.+id.y*4.)+id.y*50.);
  float core=smoothstep(.002,.002+fine*2.+.006,inset);
  night=tone*(.42+id.z*.9)*beat*mix(.25,1.,core)+vec3(.65,.97,1.)*core*(.1+id.z*(.5+.45*nv))*beat;
  morning=mix(tone,vec3(1.),.6)*(.9+.3*id.z);
 }
 vec3 back=mix(vec3(.01,.03,.047)+hue*.03,vec3(.68,.9,.92),day);
 vec3 c=mix(back,mix(night,morning,day),fog);
 frag=vec4(c,1.);
}`
const trail = `${common}
in vec3 at,normal,part;
flat in vec4 id;
out vec4 frag;
flat in vec4 near,next;
flat in vec3 warm,cool;
uniform float free;
void main(){
 float day=smoothstep(.7,-.7,border(gl_FragCoord.xy));
 float fog=exp(-length(at)*.05)*smoothstep(.9,2.4,-at.z);
 vec3 c=mix(id.y>.7?warm:cool,vec3(.7,.96,1.),.45*id.z);
 float power=(.12+.5*id.z)*(.35+run.z*1.3)*fog*run.w;
 frag=vec4(c*power*mix(1.,.5,day),0.);
}`
const flare = `${common}
layout(location=0)in vec3 corner;
uniform vec4 hot[${CELLS * 2}];
out vec2 uv;
out vec3 tone;
void main(){
 int i=gl_InstanceID;
 vec4 h=hot[i];
 uv=corner.xy;
 float slot=float(i/2)*2.;
 tone=(i%2==0?mix(hue,rare,step(.5,hash(slot+1.7))):mix(rare,hue,step(.5,hash(slot-1.+8.1))));
 tone*=h.w*exp(h.z*.045)*smoothstep(1.,3.,-h.z)*run.w;
 gl_Position=clip*vec4(h.xyz*.84+vec3(corner.xy*(1.9+run.z),0.),1.);
}`
const halo = `${common}
in vec2 uv;
in vec3 tone;
out vec4 frag;
void main(){
 float r=length(uv),day=smoothstep(.7,-.7,border(gl_FragCoord.xy));
 float g=exp(-r*4.6)*.7+exp(-r*17.)*.9+.16*exp(-abs(uv.y)*38.-abs(uv.x)*2.4);
 frag=vec4(tone*g*(1.-smoothstep(.72,1.,r))*mix(1.,.3,day),0.);
}`
const word = `${common}
layout(location=0)in vec2 uv_;
uniform vec4 line; // centre x, y, z, half width
uniform vec3 card; // aspect, bend, power
out vec2 uv;
out float depth;
void main(){
 uv=vec2(uv_.x*.5+.5,.5-uv_.y*.5);
 vec3 p=vec3(line.x+uv_.x*line.w,line.y+uv_.y*line.w*card.x,line.z-uv_.x*uv_.x*card.y);
 vec3 v=(view*vec4(p,1.)).xyz;
 depth=-v.z;
 gl_Position=clip*vec4(v,1.);
}`
const letters = `${common}
in vec2 uv;
in float depth;
uniform sampler2D face;
uniform vec3 card;
out vec4 frag;
void main(){
 vec2 shift=vec2(.0007+.0032*run.z,0.);
 float g=texture(face,uv).r,r=texture(face,uv-shift).r,b=texture(face,uv+shift).r;
 float day=smoothstep(.7,-.7,border(gl_FragCoord.xy));
 vec3 light=mix(vec3(.2,.5,.57),vec3(.84,.95,.97),smoothstep(1.05,.2,uv.y));
 vec3 c=vec3(r,g,b)*light;
 float a=max(g,max(r,b));
 c=mix(c,a*vec3(.02,.1,.14),day);
 float fade=card.z*smoothstep(1.2,3.,depth);
 frag=vec4(c,a)*fade;
}`
const edge = `${common}
in vec2 uv;
out vec4 frag;
void main(){
 float d=border(gl_FragCoord.xy);
 float w=max(1.,lens.w/900.);
 float line_=smoothstep(w*1.6,w*.4,abs(d-w));
 frag=vec4(vec3(.6,.96,.98)*line_*.55+hue*exp(-abs(d)*7./lens.w*22.)*.16,0.)*lens.y;
}`

// ---------- poses ----------
const POSES: Record<string, Pose> = {
  portrait: pose({
    chest: [0.05, 0, 0],
    head: [0.03, 0, 0.03],
    armA: [-0.42, 0.1, -0.12],
    elbowA: [-1.05, 0.15, 0.2],
    handA: [-0.1, 0, 0.12],
    armB: [-0.28, -0.1, 0.24],
    elbowB: [-0.7, 0, -0.12],
    legA: [-0.3, 0, 0.06],
    kneeA: [0.6, 0, 0],
    legB: [-0.1, 0, -0.06],
    kneeB: [0.4, 0, 0],
  }),
  drift: pose({
    chest: [0.05, 0.06, -0.03],
    head: [0.08, 0.16, 0.05],
    armA: [-0.35, 0.2, 0.42],
    elbowA: [-0.55, 0.3, 0.7],
    handA: [0, 0, 0.15],
    armB: [-0.25, 0.1, 0.12],
    elbowB: [-0.6, 0.1, -0.25],
    legA: [-0.42, 0, 0.06],
    kneeA: [0.75, 0, 0],
    footA: [0.35, 0, 0],
    legB: [-0.12, 0, -0.08],
    kneeB: [0.42, 0, 0],
    footB: [0.4, 0, 0],
  }),
  spread: pose({
    pelvis: [0, 0, 0],
    chest: [-0.12, 0, 0.05],
    head: [-0.12, 0, 0],
    armA: [-0.3, 0, 0.92],
    elbowA: [-0.4, 0, 0.3],
    armB: [-0.42, 0, -0.78],
    elbowB: [-0.6, 0, -0.35],
    legA: [0.1, 0, 0.3],
    kneeA: [0.72, 0, 0],
    footA: [0.5, 0, 0],
    legB: [-0.16, 0, -0.27],
    kneeB: [0.85, 0, 0],
    footB: [0.5, 0, 0],
  }),
  tuck: pose({
    chest: [0.22, 0, 0.05],
    head: [0.24, 0.1, 0],
    armA: [-0.75, -0.1, -0.1],
    elbowA: [-1.2, 0.1, 0.1],
    armB: [-0.6, 0.1, 0.18],
    elbowB: [-1.35, 0, -0.1],
    legA: [-1.02, 0.05, 0.08],
    kneeA: [1.3, 0, 0],
    footA: [0.3, 0, 0],
    legB: [-0.7, 0, -0.1],
    kneeB: [1.15, 0, 0],
    footB: [0.35, 0, 0],
  }),
  glide: pose({
    chest: [-0.16, 0, 0],
    head: [-0.32, 0, 0],
    armA: [0.3, 0, 0.22],
    elbowA: [-0.2, 0, 0.12],
    armB: [0.36, 0, -0.16],
    elbowB: [-0.25, 0, -0.1],
    legA: [0.16, 0, 0.09],
    kneeA: [0.22, 0, 0],
    footA: [0.7, 0, 0],
    legB: [-0.06, 0, -0.07],
    kneeB: [0.42, 0, 0],
    footB: [0.7, 0, 0],
  }),
  rest: resting,
}
// Progress, position and rotation in view space, then the pose.
type Key = [number, number, number, number, number, number, number, keyof typeof POSES]
const PATH: Key[] = [
  [-0.12, 0, -0.9, -2, 0.02, -0.4, 0.03, 'portrait'],
  [0.0, 0, -0.7, -1.85, 0.02, -0.18, 0, 'portrait'],
  [0.085, 0.05, -0.62, -2.7, -0.12, 0.25, 0.1, 'drift'],
  [0.16, 0.7, -0.5, -7.9, -0.55, 0.85, 0.42, 'spread'],
  [0.25, -1, 0.4, -8.4, -0.3, 1.9, -0.35, 'spread'],
  [0.335, 0.7, -0.35, -7.2, 0.35, 2.7, -0.55, 'tuck'],
  [0.43, -0.75, 0.16, -5.1, 0.62, 3.45, 0.25, 'glide'],
  [0.53, 0.62, -0.2, -4.7, 0.2, 4.6, 0.75, 'tuck'],
  [0.62, -0.45, 0.05, -3.9, -0.5, 5.7, 0.5, 'spread'],
  [0.71, 0.3, -0.04, -2.75, -0.62, 6.5, -0.28, 'spread'],
  [0.8, -0.18, 0.02, -2.5, 0.12, 6.9, -0.62, 'drift'],
  [0.9, 0.62, -0.02, -3.3, 0.18, 6.62, -0.2, 'drift'],
  [1, 0.98, 0, -3.7, 0.08, 6.05, -0.04, 'rest'],
]
const spline = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
function station(p: number, out: Pose) {
  let i = PATH.findIndex((k) => k[0] > p)
  if (i < 0) i = PATH.length - 1
  i = Math.max(1, i)
  const b = PATH[i - 1],
    c = PATH[i],
    a = PATH[Math.max(0, i - 2)],
    d = PATH[Math.min(PATH.length - 1, i + 1)]
  const t = clamp((p - b[0]) / (c[0] - b[0])),
    s = t * t * (3 - 2 * t)
  const at = [1, 2, 3, 4, 5, 6].map((k) =>
    spline(a[k] as number, b[k] as number, c[k] as number, d[k] as number, t),
  )
  const from = POSES[b[7]],
    to = POSES[c[7]]
  for (let k = 0; k < 45; k++) out[k] = mix(from[k], to[k], s)
  return at
}
export type Frame = {
  progress: number // through the passage, below 0 before it
  arrive: number // 0 to 1 as Contact takes over
  reveal: number
  card: number[] // the opening window: centre and half size, normalised device units
  signal: number[] // where he settles, same units
  clock: number
  speed: number
  x: number
  y: number
  spin: number
  tilt: number
  wave: number
}

export async function voyage(gl: WebGL2RenderingContext, low: boolean) {
  const data = await model()
  const man = astronaut(gl, data, !low)
  const programs: WebGLProgram[] = [],
    buffers: WebGLBuffer[] = [],
    arrays: WebGLVertexArrayObject[] = []
  const names = 'clip,view,run,pane,lens,hue,rare,hot,free,line,card,face,frame,berth,ringed'.split(',')
  type Program = { id: WebGLProgram; u: Record<string, WebGLUniformLocation | null> }
  function compile(a: string, b: string): Program {
    const id = gl.createProgram()!
    programs.push(id)
    for (const [type, source] of [
      [gl.VERTEX_SHADER, a],
      [gl.FRAGMENT_SHADER, b],
    ] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(id, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(id)
    return { id, u: {} }
  }
  const sky = compile(plate, backdrop),
    solid = compile(bar, steel),
    streak = compile(bar, trail),
    glow = compile(flare, halo),
    type = compile(word, letters),
    rim = compile(plate, edge)
  const all = [sky, solid, streak, glow, type, rim]
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  let linked = false
  function ready() {
    if (linked) return man.compiled()
    if (parallel)
      for (const p of all) if (!gl.getProgramParameter(p.id, parallel.COMPLETION_STATUS_KHR)) return false
    for (const p of all) {
      if (!gl.getProgramParameter(p.id, gl.LINK_STATUS))
        throw Error(
          (gl.getProgramInfoLog(p.id) || '') +
            (gl.getAttachedShaders(p.id) || []).map((s) => gl.getShaderInfoLog(s)).join('\n'),
        )
      p.u = Object.fromEntries(names.map((k) => [k, gl.getUniformLocation(p.id, k)]))
    }
    linked = true
    return man.compiled()
  }
  function buffer(target: number, bytes: Float32Array | Uint16Array) {
    const b = gl.createBuffer()!
    buffers.push(b)
    gl.bindBuffer(target, b)
    gl.bufferData(target, bytes, gl.STATIC_DRAW)
    return b
  }
  // ---------- one box, many bars ----------
  const box: number[] = [],
    order: number[] = []
  for (let axis = 0; axis < 3; axis++)
    for (const s of [-1, 1]) {
      const base = box.length / 6
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const p = [0, 0, 0],
          n = [0, 0, 0]
        p[axis] = n[axis] = s
        p[(axis + 1) % 3] = a
        p[(axis + 2) % 3] = b
        box.push(...p, ...n)
      }
      order.push(...(s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map((i) => i + base))
    }
  // hot spots first: every lit bar gathers around one
  const spots: number[][] = []
  for (let c = 0; c < CELLS; c++)
    for (let k = 0; k < 2; k++) {
      const a = random(c * 2 + k + 3.1) * 1.7 + (k ? Math.PI : 0) + c * 1.13,
        r = 2.5 + random(c * 5 + k) * 0.9
      spots.push([Math.cos(a) * r, (c + 0.3 + k * 0.42) * CELL, Math.sin(a) * r])
    }
  const solids: number[] = [],
    lines: number[] = [],
    shards: number[] = []
  // place: x, position along the shaft, z, spin. size: half width, height and
  // depth, tilt. kind: 0 beam, 1 bar, 2 lit bar, 3 streak, then seed, power, cell.
  const add = (list: number[], place: number[], size: number[], kind: number[]) =>
    list.push(...place, ...size, ...kind)
  const tau = Math.PI * 2,
    sides = 6,
    wide = 3.9,
    flat = Math.cos(Math.PI / sides) * wide,
    half = Math.sin(Math.PI / sides) * wide
  for (let c = 0; c < CELLS; c++) {
    const base = c * CELL
    for (let i = 0; i < sides; i++) {
      const a = ((i + 0.5) / sides) * tau,
        m = ((i + 1) / sides) * tau,
        seed = random(c * 17 + i)
      const wall = (y: number) => [Math.cos(m) * flat, base + y, Math.sin(m) * flat, m + tau / 4]
      // corner rails, rings, then braces
      add(
        solids,
        [Math.cos(a) * wide, base + CELL / 2, Math.sin(a) * wide, a],
        [0.07, 0.07, CELL / 2, 0],
        [0, seed * 0.5, 0, c],
      )
      for (const h of [0, 0.5])
        if (random(c * 31 + i * 7 + h) > 0.2)
          add(solids, wall(CELL * h), [half, 0.05, 0.06, 0], [0, seed, 0, c])
      if (random(c * 13 + i * 3) > 0.34) {
        const lean = (random(c + i * 9) > 0.5 ? 1 : -1) * Math.atan2(CELL / 2, half * 2)
        add(
          solids,
          wall(CELL * 0.25),
          [Math.hypot(half, CELL / 4), 0.032, 0.032, lean],
          [0, 0.3 + seed * 0.6, 0, c],
        )
      }
    }
    // beams that cross the shaft outside the flight line
    for (let i = 0; i < 5; i++) {
      const a = random(c * 41 + i) * tau,
        r = 2 + random(c * 43 + i) * 1.5,
        spin = a + tau / 4 + (random(c + i) - 0.5) * 0.5
      add(
        solids,
        [Math.cos(a) * r, base + random(c * 47 + i) * CELL, Math.sin(a) * r, spin],
        [
          1.3 + random(i + c * 3) * 1.7,
          0.045 + random(i * 3 + c) * 0.05,
          0.05,
          (random(c * 3 + i) - 0.5) * 0.6,
        ],
        [0, 0.2 + random(i * 5 + c) * 0.8, 0, c],
      )
    }
    for (let i = 0; i < (low ? 60 : 150); i++) {
      const s = c * 1000 + i,
        spot = spots[c * 2 + (i % 2)],
        away = 0.25 + Math.pow(random(s + 0.11), 1.6) * 1.9,
        a = random(s + 0.27) * tau
      let x = spot[0] + Math.cos(a) * away,
        z = spot[2] + Math.sin(a) * away
      // keep the middle of the shaft clear for him
      const clear = Math.max(1, 1.75 / Math.max(Math.hypot(x, z), 0.01))
      x *= clear
      z *= clear
      const y = (spot[1] + (random(s + 0.43) - 0.5) * 7.2 + DEPTH) % DEPTH,
        spin = Math.round(random(s + 0.83) * 4) * (tau / 4) + (random(s + 0.9) - 0.5) * 0.3,
        lit = random(s + 0.59) > 0.7 - 0.34 * Math.exp(-away * 1.6),
        big = Math.pow(random(s + 0.71), 6)
      add(
        solids,
        [x, y, z, spin],
        [
          0.035 + big * 0.4 + random(s) * 0.12,
          0.01 + random(s + 0.33) * 0.03 + big * 0.05,
          0.03 + Math.pow(random(s + 0.21), 2) * 0.42,
          0,
        ],
        [lit ? 2 : 1, random(s + 0.97), Math.pow(random(s + 0.13), 2), c],
      )
    }
    for (let i = 0; i < (low ? 14 : 34); i++) {
      const s = c * 700 + i + 0.5,
        a = random(s) * tau,
        r = 1.5 + Math.pow(random(s + 0.2), 0.7) * 3.6,
        fine = 0.0035 + random(s + 0.4) * 0.008
      add(
        lines,
        [Math.cos(a) * r, random(s + 0.6) * DEPTH, Math.sin(a) * r, a],
        [fine, fine, 0.25 + random(s + 0.8) * 0.9, 0],
        [3, random(s + 0.9), random(s + 0.35), c],
      )
    }
  }
  // loose bars that drift around him at the end
  for (let i = 0; i < 11; i++) {
    const a = i * 2.399 + 0.6,
      r = 0.82 + random(i + 0.4) * 0.66,
      size = 0.032 + Math.pow(random(i + 0.7), 2) * 0.075
    add(
      shards,
      [Math.cos(a) * r, Math.sin(a) * r * 0.92, (random(i + 0.2) - 0.55) * 1.3, a * 1.7],
      [size * (1.5 + random(i) * 0.9), size * 0.42, size * 0.2, a],
      [1, random(i + 0.1), 0, 0],
    )
  }
  const cube = buffer(gl.ARRAY_BUFFER, new Float32Array(box))
  gl.bindVertexArray(null)
  function instances(list: number[]) {
    const vao = gl.createVertexArray()!
    arrays.push(vao)
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, cube)
    for (const i of [0, 1]) {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12)
    }
    buffer(gl.ARRAY_BUFFER, new Float32Array(list))
    for (const i of [0, 1, 2]) {
      gl.enableVertexAttribArray(i + 2)
      gl.vertexAttribPointer(i + 2, 4, gl.FLOAT, false, 48, i * 16)
      gl.vertexAttribDivisor(i + 2, 1)
    }
    buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order))
    gl.bindVertexArray(null)
    return { vao, count: list.length / 12 }
  }
  const frameSet = instances(solids),
    lineSet = instances(lines),
    shardSet = instances(shards)
  const quad = gl.createVertexArray()!
  arrays.push(quad)
  gl.bindVertexArray(quad)
  const strip: number[] = []
  for (let i = 0; i <= 24; i++) strip.push(i / 12 - 1, -1, i / 12 - 1, 1)
  buffer(gl.ARRAY_BUFFER, new Float32Array(strip))
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0)
  const spriteArray = gl.createVertexArray()!
  arrays.push(spriteArray)
  gl.bindVertexArray(spriteArray)
  buffer(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]))
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0)
  const empty = gl.createVertexArray()!
  arrays.push(empty)
  gl.bindVertexArray(null)

  // ---------- giant type ----------
  const textures: WebGLTexture[] = []
  const words = ['FROM', 'SOCORRO', 'TO THE', 'WEB'].map((text) => {
    const page = document.createElement('canvas'),
      ink = page.getContext('2d')!
    page.width = low ? 1024 : 2048
    const family = getComputedStyle(document.querySelector('h1,h2') ?? document.body).fontFamily
    ink.font = '700 400px ' + family
    const box_ = ink.measureText(text),
      left = box_.actualBoundingBoxLeft,
      across = left + box_.actualBoundingBoxRight,
      rise = box_.actualBoundingBoxAscent,
      tall = rise + box_.actualBoundingBoxDescent
    const k = (page.width - 24) / across
    page.height = Math.ceil(tall * k + 24)
    // opaque, so the soft edges survive in the red channel
    ink.fillStyle = '#000'
    ink.fillRect(0, 0, page.width, page.height)
    ink.setTransform(k, 0, 0, k, 12 + left * k, 12 + rise * k)
    ink.font = '700 400px ' + family
    ink.fillStyle = '#fff'
    ink.fillText(text, 0, 0)
    const t = gl.createTexture()!
    textures.push(t)
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, page)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.bindTexture(gl.TEXTURE_2D, null)
    return { texture: t, ratio: page.height / page.width }
  })

  const hot = new Float32Array(CELLS * 8),
    light: Light = studio(),
    calm = studio(),
    figure = new Float32Array(45),
    ghostPose = new Float32Array(45)
  const rotation = new Float32Array(9)
  let shot: Shot | undefined,
    state: ReturnType<typeof prepare> | undefined,
    scene: ReturnType<typeof stage> | undefined

  let drift = 0,
    before = 0
  // Everything that depends on scroll lives here, so one place sets the pacing.
  function stage(f: Frame, width: number, height: number) {
    const p = f.progress,
      aspect = width / height
    const open = ease(p, -0.02, 0.1)
    const above = ease(p, 0.27, 0.4) * (1 - ease(p, 0.84, 1))
    const presence = ease(p, 0.262, 0.385) * (1 - ease(p, 0.85, 0.995))
    const rushing = ease(p, 0.26, 0.42) * (1 - ease(p, 0.78, 0.96))
    // Idle drift adds up over time, so a long visit never changes the speed.
    drift += Math.min(0.1, Math.max(0, f.clock - before)) * (0.35 + 0.9 * rushing)
    before = f.clock
    const travel = 30 * ease(p, 0.02, 0.4) + 118 * clamp((p - 0.05) / 0.95) + drift
    const speed = clamp(Math.abs(f.speed) * 0.9 + rushing * 0.16)
    // the bright window opens behind him, then closes around him
    const day = ease(p, 0.63, 0.74) * (1 - ease(p, 0.83, 0.95))
    const cover = 1 - ease(p, 0.9, 1.02)
    const violet = ease(p, 0.36, 0.52) * (1 - ease(p, 0.62, 0.72))
    const hue = [mix(0.13, 0.34, violet), mix(0.82, 0.5, violet), mix(0.82, 1, violet)],
      rare = [mix(0.24, 0.12, violet), mix(0.5, 0.8, violet), mix(0.98, 0.9, violet)]
    return { p, aspect, open, above, presence, travel, speed, day, cover, hue, rare, rushing }
  }
  function prepare(f: Frame, width: number, height: number) {
    const s = stage(f, width, height)
    const narrow = s.aspect < 0.85
    const fov = mix(0.82, 1.02, s.rushing * 0.6 + s.speed * 0.4) * (narrow ? 1.16 : 1)
    // The scene is a picture inside a window until the window fills the screen.
    const [cx, cy, hw, hh] = f.card
    const fx = mix(cx, 0, s.open),
      fy = mix(cy, 0, s.open),
      zoom = mix(hh * (narrow ? 1.32 : 1.06), 1, s.open)
    const windowX = mix(hw, 1.02, s.open),
      windowY = mix(hh, 1.02, s.open)
    const projection = perspective(fov, s.aspect, 0.12, 90)
    const clip = projection.slice()
    for (let c = 0; c < 4; c++) {
      clip[c * 4] = projection[c * 4] * zoom + projection[c * 4 + 3] * fx
      clip[c * 4 + 1] = projection[c * 4 + 1] * zoom + projection[c * 4 + 3] * fy
    }
    // orbit from the side to above, with a slow bank and a little pointer sway
    const pitch = s.above * (Math.PI / 2 - 0.1) - f.y * 0.07,
      yaw = f.x * 0.09 + Math.sin(f.clock * 0.21) * 0.02,
      roll = s.above * (0.5 * Math.sin(s.p * 8.2 + 0.4) + f.speed * 0.1)
    turn(rotation, pitch, yaw, 0)
    const c = Math.cos(roll),
      d = Math.sin(roll),
      r = rotation
    const back = mix(8.6, 4.4, s.above)
    const view = new Float32Array([
      ...[c * r[0] - d * r[3], d * r[0] + c * r[3], r[6], 0],
      ...[c * r[1] - d * r[4], d * r[1] + c * r[4], r[7], 0],
      ...[c * r[2] - d * r[5], d * r[2] + c * r[5], r[8], 0],
      ...[0, 0, -back, 1],
    ])
    const toView = (x: number, y: number, z: number) => [
      view[0] * x + view[4] * y + view[8] * z,
      view[1] * x + view[5] * y + view[9] * z,
      view[2] * x + view[6] * y + view[10] * z - back,
    ]
    for (let i = 0; i < CELLS * 2; i++) {
      const q = spots[i]
      const along = DEPTH - ((((q[1] - s.travel) % DEPTH) + DEPTH) % DEPTH)
      const y = along - (DEPTH - 7),
        sway = y * y * 0.0011
      const v = toView(
        q[0] + Math.sin(s.travel * 0.021) * sway * 2.2,
        y,
        -q[2] + Math.cos(s.travel * 0.017) * sway * 1.7,
      )
      const beat = 0.75 + 0.25 * Math.sin(f.clock * (1.1 + (i % 5) * 0.4) + i)
      hot.set([...v, (0.55 + random(i + 0.5) * 0.75) * beat * s.presence], i * 4)
    }
    // ---------- the figure ----------
    const at = station(s.p, figure)
    if (narrow) {
      at[0] *= 0.42
      at[2] *= mix(1, 1.12, ease(s.p, 0.06, 0.16))
    }
    const land = ease(f.arrive)
    loosen(figure, f.clock, f.speed * (1 - land * 0.6))
    // settle on the element beside the invitation
    if (land > 0) {
      const [sx, sy, , sh] = f.signal
      const tall = Math.tan(fov / 2),
        z = -1.06 / Math.max(0.05, sh * tall)
      const from = [at[0], at[1], at[2]]
      const to = [sx * s.aspect * tall * -z, sy * tall * -z + Math.sin(f.clock * 0.8) * 0.03, z]
      // interpolate on screen, so he never crosses the text
      const depth = 1 / mix(1 / from[2], 1 / to[2], land)
      at[0] = mix(from[0] / from[2], to[0] / to[2], land) * depth
      at[1] = mix(from[1] / from[2], to[1] / to[2], land) * depth
      at[2] = depth
    }
    const angles = [
      at[3] + Math.sin(f.clock * 0.37) * 0.05 + f.tilt,
      at[4] + Math.sin(f.clock * 0.29) * 0.08 + f.spin,
      at[5] + Math.sin(f.clock * 0.43) * 0.04 - f.speed * 0.12,
    ]
    // eyes on the pointer whenever he faces the visitor
    const facing =
      Math.max(0, Math.cos(angles[1])) * Math.max(ease(0.1 - s.p, 0, 0.1), ease(s.p, 0.7, 0.8))
    const reachX = -at[2] * Math.tan(fov / 2) * s.aspect,
      reachY = -at[2] * Math.tan(fov / 2)
    gaze(figure, f.x - at[0] / reachX, f.y + at[1] / reachY, facing)
    greet(figure, f.wave, f.clock)

    // three nearest hot spots sweep over the suit
    const nearest = Array.from({ length: CELLS * 2 }, (_, i) => i)
      .map((i) => ({
        i,
        d: Math.hypot(hot[i * 4] - at[0], hot[i * 4 + 1] - at[1], hot[i * 4 + 2] - at[2]),
      }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 3)
    nearest.forEach(({ i }, k) => {
      light.sparks.set([hot[i * 4], hot[i * 4 + 1], hot[i * 4 + 2], hot[i * 4 + 3] * 5.2], k * 4)
      const slot = Math.floor(i / 2) * 2,
        h = (v: number) => {
          const x = Math.sin(v * 73.127 + 15.2) * 4431.13
          return x - Math.floor(x)
        }
      const main = i % 2 ? h(slot + 8.1) < 0.5 : h(slot + 1.7) >= 0.5
      light.tones.set(main ? s.rare : s.hue, k * 3)
    })
    const dim = 1 - s.presence * 0.62
    for (let k = 0; k < 16; k++)
      light.lamps[k] =
        k % 4 === 3
          ? calm.lamps[k] * (k === 3 ? dim : 1 - s.presence * 0.2)
          : mix(calm.lamps[k], calm.lamps[k] * (0.45 + 0.8 * s.hue[k % 4]), s.presence * 0.8)
    shot = {
      clip,
      eye: [0, 0, 0],
      at: [at[0], at[1], at[2]],
      angles,
      size: 1,
      pose: figure,
      time: f.clock,
      travel: s.travel * 0.4,
      daylight: s.day * 0.9 * ease(windowGrow(s.day), 0.3, 0.8),
      reveal: f.reveal,
      glow: 1 + 0.25 * Math.sin(f.clock * 1.6),
      light,
    }
    // the daylight window, in pixels
    const grow = windowGrow(s.day)
    const px = [
      (0.5 + (at[0] / (-at[2] * Math.tan(fov / 2) * s.aspect)) * 0.5 * (1 - grow) * 0.7) * width,
      (0.5 + (at[1] / (-at[2] * Math.tan(fov / 2))) * 0.5 * (1 - grow) * 0.7) * height,
    ]
    const pane = [
      ...px,
      (narrow ? 0.47 : 0.36) * width * (s.p > 0.78 ? mix(0.72, 1, grow) : grow) - 2,
      (narrow ? 0.3 : 0.37) * height * (s.p > 0.78 ? Math.pow(grow, 1.4) : grow * grow) - 2,
    ]
    return {
      f,
      s,
      fov,
      clip,
      view,
      back,
      fx,
      fy,
      windowX,
      windowY,
      zoom,
      pane,
      land,
      at,
      tall: Math.tan(fov / 2),
    }
  }
  const windowGrow = (day: number) => ease(day, 0, 1)

  function mask(x: number, y: number, w: number, h: number, radius: number, aspect: number) {
    // Everything outside the opening gets the nearest depth, so later draws skip it.
    const points: number[] = []
    const n = 10
    const corner = (cx: number, cy: number, from: number, ox: number, oy: number) => {
      for (let i = 0; i <= n; i++) {
        const a = from + (i / n) * (Math.PI / 2)
        points.push(ox, oy, cx + (Math.cos(a) * radius) / aspect, cy + Math.sin(a) * radius)
      }
    }
    const rx = radius / aspect
    corner(x + w - rx, y + h - radius, 0, 1.01, 1.01)
    corner(x - w + rx, y + h - radius, Math.PI / 2, -1.01, 1.01)
    corner(x - w + rx, y - h + radius, Math.PI, -1.01, -1.01)
    corner(x + w - rx, y - h + radius, Math.PI * 1.5, 1.01, -1.01)
    points.push(...points.slice(0, 4))
    return new Float32Array(points)
  }
  const stencil = compile(
    `#version 300 es
layout(location=0)in vec2 p;
void main(){gl_Position=vec4(p,-1.,1.);}`,
    `#version 300 es
precision mediump float;
void main(){}`,
  )
  const maskArray = gl.createVertexArray()!
  arrays.push(maskArray)
  gl.bindVertexArray(maskArray)
  const maskBuffer = buffer(gl.ARRAY_BUFFER, new Float32Array(180))
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0)
  gl.bindVertexArray(null)

  return {
    ready,
    // Shadow map first; it needs its own framebuffer.
    prepare(f: Frame, width: number, height: number) {
      if (!ready()) return false
      state = prepare(f, width, height)
      scene = state.s
      man.shade(shot!)
      return true
    },
    covers: () => !!state && state.s.open > 0.999 && state.s.cover > 0.999,
    haste: () => (state ? state.s.rushing * 0.16 * (1 - state.s.day * 0.6) : 0),
    draw(width: number, height: number) {
      if (!state || !scene || !shot) return
      const { s, clip, view, f, pane } = state
      const uniforms = (p: Program) => {
        gl.useProgram(p.id)
        gl.uniformMatrix4fv(p.u.clip, false, clip)
        gl.uniformMatrix4fv(p.u.view, false, view)
        gl.uniform4f(p.u.run, f.clock, s.travel, s.speed, s.presence)
        gl.uniform4f(p.u.pane, pane[0], pane[1], Math.max(0, pane[2]), Math.max(0, pane[3]))
        gl.uniform4f(
          p.u.lens,
          Math.min(28, height * 0.03),
          s.day > 0 ? ease(s.day, 0, 0.12) : 0,
          width,
          height,
        )
        gl.uniform3f(p.u.hue, s.hue[0], s.hue[1], s.hue[2])
        gl.uniform3f(p.u.rare, s.rare[0], s.rare[1], s.rare[2])
        gl.uniform4fv(p.u.hot, hot)
        gl.uniform1f(p.u.free, 0)
        gl.uniform1f(p.u.berth, mix(Math.max(9, 1.6 - state!.at[2]), 1.5, ease(s.above, 0.6, 1)))
        gl.uniform1f(p.u.ringed, 1 - ease(s.p, 0.06, 0.16))
        gl.uniform4f(p.u.frame, state!.fx, state!.fy, state!.zoom, state!.zoom)
      }
      gl.depthMask(true)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      gl.enable(gl.DEPTH_TEST)
      gl.depthFunc(gl.LEQUAL)
      if (s.open < 0.999) {
        gl.useProgram(stencil.id)
        gl.colorMask(false, false, false, false)
        gl.bindVertexArray(maskArray)
        gl.bindBuffer(gl.ARRAY_BUFFER, maskBuffer)
        const shape = mask(
          state.fx,
          state.fy,
          state.windowX,
          state.windowY,
          mix(0.05, 0.02, s.open),
          s.aspect,
        )
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, shape)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, shape.length / 2)
        gl.colorMask(true, true, true, true)
      }
      if (s.cover > 0) {
        gl.bindVertexArray(empty)
        uniforms(sky)
        gl.uniform4f(sky.u.run, f.clock, s.travel, s.speed, s.cover)
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
        gl.depthMask(false)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        gl.depthMask(true)
        gl.disable(gl.BLEND)
      }
      if (s.presence > 0.001) {
        uniforms(solid)
        gl.enable(gl.CULL_FACE)
        gl.bindVertexArray(frameSet.vao)
        gl.drawElementsInstanced(gl.TRIANGLES, order.length, gl.UNSIGNED_SHORT, 0, frameSet.count)
        gl.disable(gl.CULL_FACE)
      }
      if (s.day > 0.001) {
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.ONE, gl.ONE)
        gl.disable(gl.DEPTH_TEST)
        uniforms(rim)
        gl.bindVertexArray(empty)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        gl.disable(gl.BLEND)
        gl.enable(gl.DEPTH_TEST)
      }
      man.draw(shot)
      gl.enable(gl.BLEND)
      gl.depthMask(false)
      if (!low && s.rushing > 0.02 && s.day < 0.98) {
        // echoes follow the same path a moment behind
        for (let i = 1; i <= 2; i++) {
          const q = station(s.p - i * 0.022, ghostPose)
          loosen(ghostPose, f.clock - i * 0.6, f.speed)
          const side = i === 1 ? 1 : -1
          man.draw(
            {
              ...shot,
              pose: ghostPose,
              at: [
                q[0] + side * (0.75 + 0.15 * Math.sin(f.clock * 0.7 + i)),
                q[1] + 0.22 * side,
                q[2] - 0.9 * i,
              ],
              angles: [q[3], q[4] + side * 0.5, q[5]],
            },
            {
              hue: i === 1 ? 0.15 : 0.85,
              power: s.rushing * (1 - s.day) * (0.62 / i),
              seed: i * 3.7 + Math.floor(f.clock * 9) * 0.13,
            },
          )
        }
        gl.enable(gl.BLEND)
        gl.depthMask(false)
        gl.enable(gl.DEPTH_TEST)
      }
      // letters he falls past
      const fall = (s.p - 0.085) / 0.2
      if (fall > -0.3 && fall < 1.7 && s.above < 0.98) {
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
        uniforms(type)
        gl.activeTexture(gl.TEXTURE0)
        gl.uniform1i(type.u.face, 0)
        gl.bindVertexArray(quad)
        const reach = state.tall * (state.back + 0.6) * s.aspect
        let y = -state.tall * state.back * 1.2 + fall * 15.5
        words.forEach((w, i) => {
          const half = Math.min(reach * 0.93, 6.6) * (i === 0 ? 0.62 : i === 3 ? 0.72 : 1)
          const tallness = half * w.ratio
          y -= tallness
          const x = (i % 2 ? 1 : -1) * (Math.min(reach * 0.93, 6.6) - half)
          gl.bindTexture(gl.TEXTURE_2D, w.texture)
          gl.uniform4f(type.u.line, x, y, -0.6 - (i % 2) * 0.5, half)
          gl.uniform3f(type.u.card, w.ratio, 0.35, 1 - ease(s.above, 0.5, 0.98))
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 50)
          y -= tallness + 0.5
        })
      }
      gl.blendFunc(gl.ONE, gl.ONE)
      if (s.presence > 0.001) {
        uniforms(streak)
        gl.bindVertexArray(lineSet.vao)
        gl.drawElementsInstanced(gl.TRIANGLES, order.length, gl.UNSIGNED_SHORT, 0, lineSet.count)
        uniforms(glow)
        gl.bindVertexArray(spriteArray)
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, CELLS * 2)
      }
      if (state.land > 0.02) {
        // bars from the mark drift around him
        gl.depthMask(true)
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
        uniforms(solid)
        gl.uniform1f(solid.u.free, 1)
        gl.uniform4f(solid.u.run, f.clock, 0, 0, state.land * 1.1)
        gl.uniformMatrix4fv(solid.u.view, false, [
          1,
          0,
          0,
          0,
          0,
          1,
          0,
          0,
          0,
          0,
          1,
          0,
          state.at[0],
          state.at[1],
          state.at[2],
          1,
        ])
        gl.bindVertexArray(shardSet.vao)
        gl.drawElementsInstanced(gl.TRIANGLES, order.length, gl.UNSIGNED_SHORT, 0, shardSet.count)
        gl.depthMask(false)
      }
      gl.bindVertexArray(null)
      gl.bindTexture(gl.TEXTURE_2D, null)
      gl.depthMask(true)
      gl.disable(gl.BLEND)
      gl.enable(gl.DEPTH_TEST)
      gl.depthFunc(gl.LESS)
    },
    dispose() {
      man.dispose()
      programs.forEach((p) => gl.deleteProgram(p))
      buffers.forEach((b) => gl.deleteBuffer(b))
      arrays.forEach((a) => gl.deleteVertexArray(a))
      textures.forEach((t) => gl.deleteTexture(t))
    },
  }
}
