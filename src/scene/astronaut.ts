import { STRIDE, type Model } from './unpack.ts'

// The figure is sculpted by tools/astronaut and posed here. Fifteen joints,
// two influences per vertex, every surface detail painted in object space.
type V3 = readonly number[]
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const S = [0.256, 0.45, -0.008],
  E = [0.43, 0.224, -0.02],
  W = [0.582, 0.018, 0.034],
  H = [0.118, -0.11, 0],
  K = [0.15, -0.49, 0.014],
  A = [0.166, -0.85, -0.012]
const flip = (v: V3) => [-v[0], v[1], v[2]]
const pivots: V3[] = [
  [0, 0, 0],
  [0, 0.1, 0],
  [0, 0.6, 0.006],
  ...[S, E, W],
  ...[S, E, W].map(flip),
  ...[H, K, A],
  ...[H, K, A].map(flip),
]
const parents = [-1, 0, 1, 1, 3, 4, 1, 6, 7, 0, 9, 10, 0, 12, 13]
export const JOINT = {
  pelvis: 0,
  chest: 1,
  head: 2,
  armA: 3,
  elbowA: 4,
  handA: 5,
  armB: 6,
  elbowB: 7,
  handB: 8,
  legA: 9,
  kneeA: 10,
  footA: 11,
  legB: 12,
  kneeB: 13,
  footB: 14,
}
export type Pose = Float32Array
export function pose(joints: Partial<Record<keyof typeof JOINT, V3>>): Pose {
  const out = new Float32Array(45)
  for (const [name, value] of Object.entries(joints))
    out.set(value, JOINT[name as keyof typeof JOINT] * 3)
  return out
}
// Weightless motion: slow, out of phase, larger towards the hands and feet.
const LOOSE = [0.03, 0.045, 0.05, 0.1, 0.12, 0.08, 0.1, 0.12, 0.08, 0.09, 0.1, 0.08, 0.09, 0.1, 0.08]
export function loosen(out: Pose, time: number, drag: number, amount = 1) {
  for (let i = 0; i < 15; i++)
    for (let k = 0; k < 3; k++)
      out[i * 3 + k] +=
        amount *
        LOOSE[i] *
        (k === 1 ? 0.55 : 1) *
        Math.sin(time * (0.55 + 0.09 * ((i * 7 + k * 5) % 6)) + i * 2.1 + k * 1.7)
  // limbs trail behind a change of speed
  out[9] -= drag * 0.42
  out[18] -= drag * 0.42
  out[12] -= drag * 0.3
  out[21] -= drag * 0.3
  out[27] += drag * 0.34
  out[36] += drag * 0.34
  return out
}
export const resting = pose({
  chest: [0.07, 0.08, 0.02],
  head: [0.2, 0.1, 0.05],
  armA: [-0.2, 0.05, -0.3],
  elbowA: [-0.6, 0.1, 0.02],
  handA: [-0.1, 0, 0],
  armB: [-0.42, 0, 0.3],
  elbowB: [-0.95, 0, -0.1],
  legA: [-0.44, 0, 0.05],
  kneeA: [0.86, 0, 0],
  footA: [0.35, 0, 0],
  legB: [-0.06, 0, -0.06],
  kneeB: [0.38, 0, 0],
  footB: [0.45, 0, 0],
})
export function greet(out: Pose, wave: number, time: number) {
  if (wave < 0.001) return
  // Shoulder, elbow, then a turn of the wrist that shows the palm.
  const hand = [-0.35, 0.1, 0.82, -0.3, 0.2, 1.12 + 0.34 * Math.sin(time * 7.4), -0.41, 0.85, -0.4]
  for (let i = 0; i < 9; i++) out[9 + i] = mix(out[9 + i], hand[i], wave)
}

// Head first, then a little of the shoulders.
export function gaze(out: Pose, x: number, y: number, amount = 1) {
  const a = Math.min(0.62, Math.max(-0.62, x * 0.6)) * amount,
    b = Math.min(0.45, Math.max(-0.4, y * 0.42)) * amount
  out[6] += b
  out[7] += a
  out[3] += b * 0.14
  out[4] += a * 0.24
}
// Rotations are applied yaw, then pitch, then roll.
export function turn(out: Float32Array, x: number, y: number, z: number) {
  const a = Math.cos(x),
    b = Math.sin(x),
    c = Math.cos(y),
    d = Math.sin(y),
    e = Math.cos(z),
    f = Math.sin(z)
  out[0] = c * e + d * b * f
  out[1] = -c * f + d * b * e
  out[2] = d * a
  out[3] = a * f
  out[4] = a * e
  out[5] = -b
  out[6] = -d * e + c * b * f
  out[7] = d * f + c * b * e
  out[8] = c * a
  return out
}
const local = new Float32Array(9),
  spin = new Float32Array(15 * 9),
  seat = new Float32Array(45)
export function skeleton(out: Float32Array, angles: Pose) {
  for (let i = 0; i < 15; i++) {
    const p = parents[i],
      q = i * 9
    turn(local, angles[i * 3], angles[i * 3 + 1], angles[i * 3 + 2])
    if (p < 0) {
      spin.set(local, q)
      seat.set(pivots[i], i * 3)
    } else
      for (let r = 0; r < 3; r++) {
        const o = p * 9 + r * 3
        for (let c = 0; c < 3; c++)
          spin[q + r * 3 + c] =
            spin[o] * local[c] + spin[o + 1] * local[c + 3] + spin[o + 2] * local[c + 6]
        let v = seat[p * 3 + r]
        for (let c = 0; c < 3; c++) v += spin[o + c] * (pivots[i][c] - pivots[p][c])
        seat[i * 3 + r] = v
      }
    for (let r = 0; r < 3; r++) {
      const o = q + r * 3
      out.set(spin.subarray(o, o + 3), i * 12 + r * 4)
      out[i * 12 + r * 4 + 3] =
        seat[i * 3 + r] -
        (spin[o] * pivots[i][0] + spin[o + 1] * pivots[i][1] + spin[o + 2] * pivots[i][2])
    }
  }
  return out
}
// Column-major 4x4 helpers.
export function perspective(view: number, aspect: number, near: number, far: number) {
  const f = 1 / Math.tan(view / 2)
  return new Float32Array([
    f / aspect,
    0,
    0,
    0,
    0,
    f,
    0,
    0,
    0,
    0,
    (far + near) / (near - far),
    -1,
    0,
    0,
    (2 * far * near) / (near - far),
    0,
  ])
}
export function place(position: V3, angles: V3, size: number) {
  const m = turn(new Float32Array(9), angles[0], angles[1], angles[2])
  return new Float32Array([
    ...[m[0] * size, m[3] * size, m[6] * size, 0],
    ...[m[1] * size, m[4] * size, m[7] * size, 0],
    ...[m[2] * size, m[5] * size, m[8] * size, 0],
    ...[position[0], position[1], position[2], 1],
  ])
}
// The key light sits up and to the left of the viewer.
const KEY = [-0.541, 0.61, 0.579]
function sunlight(centre: V3, size: number) {
  const r = 1.24 * size,
    [x, y, z] = KEY
  const l = Math.hypot(x, z),
    t = [z / l, 0, -x / l],
    b = [y * t[2], z * t[0] - x * t[2], -y * t[0]]
  const dot = (v: V3) => v[0] * centre[0] + v[1] * centre[1] + v[2] * centre[2]
  return new Float32Array([
    ...[t[0] / r, b[0] / r, -x / (r * 1.6), 0],
    ...[t[1] / r, b[1] / r, -y / (r * 1.6), 0],
    ...[t[2] / r, b[2] / r, -z / (r * 1.6), 0],
    ...[-dot(t) / r, -dot(b) / r, dot(KEY) / (r * 1.6), 1],
  ])
}

const joints = `
layout(location=0)in vec3 point;
layout(location=1)in vec4 normal;
layout(location=2)in vec4 baked; // occlusion, creases, paint, blend
layout(location=3)in vec4 tag; // material, two joints
uniform vec4 bones[45];
uniform vec4 grid;
uniform mat4 body;
vec3 skin(vec4 p){
 int a=int(tag.y+.5)*3,b=int(tag.z+.5)*3;
 vec3 u=vec3(dot(bones[a],p),dot(bones[a+1],p),dot(bones[a+2],p));
 if(baked.w==0.)return u;
 return mix(u,vec3(dot(bones[b],p),dot(bones[b+1],p),dot(bones[b+2],p)),baked.w);
}`
const vertex = `#version 300 es
precision highp float;
${joints}
uniform mat4 clip,sun;
out vec3 rest,world;
// Smoothed edges also shade pixels whose middle lies outside the triangle.
// Reading these inside it keeps the light from running past its range.
centroid out vec3 n,veil,lit;
// The visor is a dome that squares off below the middle. Its exact slope
// keeps reflections smooth where a mesh normal would show its facets.
float dome(vec3 q){
 float a=length(q),e=2.+1.1*smoothstep(0.,.8,-q.y/a);
 return pow(pow(length(q.xz),e)+pow(abs(q.y)+1e-5,e),1./e);
}
flat out int mat;
void main(){
 rest=grid.xyz+point*grid.w;
 world=(body*vec4(skin(vec4(rest,1.)),1.)).xyz;
 mat=int(tag.x+.5);
 vec3 slope=normal.xyz;
 if(mat==4){
  vec3 k=vec3(.205,.212,.212),q=(rest-vec3(0.,.806,.014))/k;
  float h=.004;
  slope=normalize(vec3(dome(q+vec3(h,0.,0.))-dome(q-vec3(h,0.,0.)),dome(q+vec3(0.,h,0.))-dome(q-vec3(0.,h,0.)),dome(q+vec3(0.,0.,h))-dome(q-vec3(0.,0.,h)))/k);
  slope=normalize(slope+vec3(q.xy*.1,0.));
 }
 n=mat3(body)*skin(vec4(slope,0.));
 veil=baked.xyz;
 lit=(sun*vec4(world+normalize(n)*.004,1.)).xyz*.5+.5;
 gl_Position=clip*vec4(world,1.);
}`
const caster = `#version 300 es
precision highp float;
${joints}
uniform mat4 sun;
void main(){
 gl_Position=sun*(body*vec4(skin(vec4(grid.xyz+point*grid.w,1.)),1.));
}`
const nothing = `#version 300 es
precision mediump float;
void main(){}`
const shared = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 rest,world;
centroid in vec3 n,veil,lit;
flat in int mat;
uniform vec3 eye;
uniform vec4 mood; // time, travel, daylight, reveal
uniform vec4 lamp[4]; // key, violet rim, teal rim, fill
uniform vec4 spark[3]; // passing lights
uniform vec3 tone[3];
uniform vec3 trim; // glow, size, shadows
out vec4 frag;
const vec3 teal=vec3(.13,.93,.87),violet=vec3(.44,.42,1.),ice=vec3(.74,.97,1.);
float hash(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){
 vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
}`
const fragment = `${shared}
uniform sampler2DShadow depth;
const vec3 A=vec3(-.541,.61,.579),B=vec3(.702,.296,-.648),C=vec3(-.742,.07,-.667),D=vec3(.47,-.52,.713);
const vec3 base[10]=vec3[](vec3(.66,.73,.785),vec3(.7,.77,.82),vec3(.017,.038,.064),vec3(.4,.49,.55),vec3(.002,.007,.012),
 vec3(.05,.9,.82),vec3(.012,.021,.033),vec3(.25,.75,.85),vec3(.015,.34,.35),vec3(.017,.036,.06));
const float grit[10]=float[](.88,.33,.48,.24,.03,.5,.72,.3,.4,.46);
// A studio softbox seen in direction d. Rough surfaces widen its edge.
float card(vec3 d,vec3 l,vec2 h,float r){
 float k=dot(d,l);
 if(k<.02)return 0.;
 vec3 t=normalize(cross(vec3(0.,1.,0.),l)),b=cross(l,t);
 vec2 q=abs(vec2(dot(d,t),dot(d,b))/k)-h;
 float s=.012+r*1.15;
 vec2 e=smoothstep(vec2(s),vec2(-s),q);
 return e.x*e.y*h.x*h.y/((h.x+s*.45)*(h.y+s*.45))*smoothstep(.02,.3,k);
}
// Edrian's mark as a window light, so it appears in curved glass.
float window(vec3 d){
 vec3 l=normalize(vec3(-.3,.22,.93));
 float k=dot(d,l);
 if(k<.1)return 0.;
 vec3 t=normalize(cross(vec3(0.,1.,0.),l)),b=cross(l,t);
 vec2 p=vec2(-dot(d,t),dot(d,b))/k*1.55;
 float s=0.;
 for(int i=0;i<3;i++){
  float y=.36-.36*float(i),w=i==0?.46:i==1?.36:.3;
  float shift=(p.y-y)*.62+(i==0?.06:i==1?-.06:-.12);
  s+=smoothstep(.02,-.02,abs(p.y-y)-.115)*smoothstep(.02,-.02,abs(p.x-shift)-w);
 }
 return s;
}
vec3 rush(vec3 d){
 vec2 g=vec2(atan(d.y,d.x)*3.5,d.z/max(length(d.xy),.1)*1.7+mood.y*1.3),i=floor(g),f=abs(fract(g)-.5);
 float h=hash(vec3(i,3.));
 return step(.76,h)*smoothstep(.46,.3,f.x)*smoothstep(.48,.1,f.y)*mix(teal,violet,step(.5,fract(h*41.)))*(.5+fract(h*17.));
}
vec3 around(vec3 d,float r){
 vec3 c=mix(vec3(.003,.011,.019),vec3(.012,.066,.085),smoothstep(-.3,1.,d.y));
 c+=vec3(.012,.07,.085)*exp(-abs(d.y+.08)*5.);
 c+=lamp[0].rgb*lamp[0].w*card(d,A,vec2(.2,.6),r)*1.5;
 c+=lamp[1].rgb*lamp[1].w*card(d,B,vec2(.26,.9),r)*1.3;
 c+=lamp[2].rgb*lamp[2].w*card(d,C,vec2(.3,.8),r)*1.2;
 return c+mood.z*mix(vec3(.05,.3,.36),vec3(.62,1.,1.),smoothstep(-.5,.8,d.y));
}
vec3 bump(vec3 N,float h){
 vec3 x=dFdx(world),y=dFdy(world),u=cross(y,N),v=cross(N,x);
 float k=dot(x,u);
 return normalize(abs(k)*N-sign(k)*(dFdx(h)*u+dFdy(h)*v));
}
float shade(){
 if(trim.z<.5)return 1.;
 float s=0.;
 for(int i=0;i<4;i++)s+=texture(depth,lit+vec3((float(i&1)-.5)*.0021,(float(i>>1)-.5)*.0021,-.0016));
 return s*.25;
}
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 vec3 V=normalize(eye-world),N=normalize(n);
 float sky=clamp(1.-veil.x,0.,1.),crease=clamp(1.-veil.y,0.,1.),d=(veil.z*255.-128.)/127.*.08;
 vec3 col=base[mat];
 float r=grit[mat],size=trim.y,emit=0.;
 float px=length(fwidth(rest));
 if(mat==0){
  float w=max(fwidth(d),1e-5);
  float dark=smoothstep(w,-w,d),pipe=1.-smoothstep(.0014,.0014+w*1.4,abs(d-.004));
  float cloth=noise(rest*74.)*.00055+noise(rest*170.)*.0003*smoothstep(.006,.002,px);
  // twin stitching just inside each panel edge
  float stitch=(1.-smoothstep(.0008,.0008+w,abs(d-.0115)))*smoothstep(.0045,.0015,px);
  col=mix(col*(.97+.06*noise(rest*17.)),vec3(.02,.05,.083),dark);
  col=mix(col,base[8],pipe*.85)*(1.-.32*stitch);
  N=bump(N,(cloth-stitch*.0007)*size);
 }else if(mat==1){
  if(rest.y>.62){
   // twin stripes over the crown
   float x=abs(rest.x),w=fwidth(rest.x)+1e-5;
   float line=smoothstep(w,-w,abs(x-.034)-.0055)*step(.9,rest.y);
   col=mix(col,base[8],line*.92);
   float seam=smoothstep(w*1.6,0.,abs(rest.z+.062)-.0006)*step(rest.y,1.2);
   col*=1.-.45*seam;
  }
  col*=.97+.06*noise(rest*9.);
 }else if(mat==9){
  float t=d*820.;
  N=bump(N,sin(t)*.0021*size);
  col*=.55+.45*smoothstep(-.9,.4,sin(t));
 }else if(mat==2)N=bump(N,noise(rest*170.)*.0005*size*smoothstep(.006,.002,px));
 float nv=max(dot(N,V),.001),f=pow(1.-nv,5.);
 vec3 R=reflect(-V,N);
 float sun=shade(),open=mix(.35,1.,crease);
 vec3 light=mix(vec3(.012,.034,.052),vec3(.055,.17,.205),N.y*.5+.5)*(1.+mood.z*7.)*sky;
 float wrap=mat==0?.16:.06;
 light+=lamp[0].rgb*lamp[0].w*max((dot(N,A)+wrap)/(1.+wrap),0.)*sun*mix(.62,1.,sky);
 light+=lamp[1].rgb*lamp[1].w*max(dot(N,B)+.08,0.)*sqrt(sky)*1.1;
 light+=lamp[2].rgb*lamp[2].w*max(dot(N,C)+.08,0.)*sqrt(sky);
 light+=lamp[3].rgb*lamp[3].w*max(dot(N,D)*.5+.5,0.)*sky;
 light+=mood.z*mix(vec3(.2,.5,.56),vec3(1.05,1.5,1.55),N.y*.5+.5)*mix(.45,1.,sky);
 for(int i=0;i<3;i++){
  vec3 l=spark[i].xyz-world;
  float q=dot(l,l);
  light+=tone[i]*spark[i].w*max(dot(N,l)/sqrt(q)+.12,0.)/(.3*size*size+q)*sky;
 }
 vec3 c;
 if(mat==4){
  // Coated glass: dark inside, sharp studio reflections outside.
  float edge=1.-nv;
  vec3 coat=mix(teal,violet,smoothstep(.25,.85,edge+.18*N.x));
  c=mix(vec3(.0012,.005,.0085),vec3(.004,.04,.05),pow(edge,2.5));
  // the studio key gives way to the mark; the rims stay
  vec3 key=lamp[0].rgb*lamp[0].w*card(R,A,vec2(.2,.6),.03)*1.5;
  c+=max(around(R,.03)-key,0.)*(.09+.91*f)*mix(ice,coat,.35)*2.6;
  c+=window(R)*mix(ice,teal,.25+.3*R.y)*(.3+.6*mood.z);
  c+=coat*pow(edge,3.)*.22;
  c+=rush(R)*(.05+.5*f)*min(spark[0].w+spark[1].w+spark[2].w,1.);
 }else if(mat==3){
  c=col*(light*.12+around(R,r)*1.5*mix(.45,1.,sky))+f*around(R,.1)*.5;
 }else{
  c=col*light*open;
  float F=(mat==0?.022:.04)+(mat==0?.12:.8)*f;
  c+=around(R,r)*F*mix(.3,1.,sky)*open*(mat==1?1.35:1.);
  if(mat==0)c+=pow(1.-nv,3.)*vec3(.06,.14,.17)*sky*(lamp[1].w+lamp[2].w)*.5;
 }
 if(mat==5)emit=1.;
 if(mat==7)emit=.55;
 if(mat==8)emit=.1*trim.x;
 c=pow(film(c*1.12),vec3(1./2.2));
 vec3 bright=mat==7?ice:mix(teal,ice,.42);
 c=mix(c,bright*(.8+.45*trim.x),emit);
 if(mood.w<1.){
  float h=rest.y*.5+.5+(noise(rest*19.)-.5)*.16,e=mood.w*1.3-.12-h;
  if(e<0.)discard;
  c+=teal*exp(-e*34.)*1.6;
 }
 frag=vec4(c,1.);
}`
const hologram = `${shared}
void main(){
 vec3 V=normalize(eye-world),N=normalize(n);
 float e=1.-abs(dot(N,V));
 float bands=.62+.38*sin(world.y*70./trim.y+mood.x*5.);
 float gap=step(.16,noise(vec3(rest.y*26.,mood.x*3.,trim.z)));
 vec3 c=mix(teal,violet,trim.x);
 frag=vec4(c*(pow(e,2.)*.95+.05+(mat==5?.8:0.))*bands*(.5+.5*gap)*mood.w,0.);
}`

export type Astronaut = ReturnType<typeof astronaut>
export type Light = { lamps: Float32Array; sparks: Float32Array; tones: Float32Array }
export type Shot = {
  clip: Float32Array
  eye: V3
  at: V3
  angles: V3
  size: number
  pose: Pose
  time: number
  travel: number
  daylight: number
  reveal: number
  glow: number
  light: Light
}
// Linear colours. Alpha is strength.
export const studio = (): Light => ({
  lamps: new Float32Array([
    ...[0.76, 0.98, 1, 2.5],
    ...[0.42, 0.4, 1, 3],
    ...[0.08, 0.86, 0.8, 1.7],
    ...[0.1, 0.32, 0.5, 0.2],
  ]),
  sparks: new Float32Array(12),
  tones: new Float32Array(9),
})
export function astronaut(gl: WebGL2RenderingContext, data: Model, shadows: boolean) {
  const programs: WebGLProgram[] = [],
    buffers: WebGLBuffer[] = []
  const names = 'clip,sun,body,grid,bones,eye,mood,lamp,spark,tone,trim,depth'.split(',')
  function compile(a: string, b: string) {
    const program = gl.createProgram()!
    programs.push(program)
    for (const [type, source] of [
      [gl.VERTEX_SHADER, a],
      [gl.FRAGMENT_SHADER, b],
    ] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    return program
  }
  const wire = (program: WebGLProgram) =>
    Object.fromEntries(names.map((k) => [k, gl.getUniformLocation(program, k)])) as Record<
      string,
      WebGLUniformLocation | null
    >
  const solid = compile(vertex, fragment),
    ghost = compile(vertex, hologram),
    shadow = shadows ? compile(caster, nothing) : undefined
  let ready = false
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  let links: Record<string, WebGLUniformLocation | null>[] = []
  // Drivers compile in the background; the first frames simply skip him.
  function compiled() {
    if (ready) return true
    if (parallel)
      for (const p of programs)
        if (!gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR)) return false
    for (const p of programs)
      if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw Error(
          gl.getProgramInfoLog(p) +
            (gl.getAttachedShaders(p) || []).map((s) => gl.getShaderInfoLog(s)).join('\n'),
        )
    links = programs.map(wire)
    return (ready = true)
  }
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  for (const [target, bytes] of [
    [gl.ARRAY_BUFFER, data.vertices],
    [gl.ELEMENT_ARRAY_BUFFER, data.indices],
  ] as const) {
    const b = gl.createBuffer()!
    buffers.push(b)
    gl.bindBuffer(target, b)
    gl.bufferData(target, bytes, gl.STATIC_DRAW)
  }
  for (const [i, size, type, unit, offset] of [
    [0, 3, gl.UNSIGNED_SHORT, false, 0],
    [1, 4, gl.INT_2_10_10_10_REV, true, 8],
    [2, 4, gl.UNSIGNED_BYTE, true, 12],
    [3, 4, gl.UNSIGNED_BYTE, false, 16],
  ] as const) {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i, size, type, unit, STRIDE, offset)
  }
  gl.bindVertexArray(null)
  const SIDE = 1024
  let map: WebGLTexture | null = null,
    frame: WebGLFramebuffer | null = null
  const blank = gl.createTexture()
  function depthTexture(texture: WebGLTexture | null, side: number) {
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, side, side)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  }
  if (shadows) {
    map = gl.createTexture()
    depthTexture(map, SIDE)
    frame = gl.createFramebuffer()
    const before = gl.getParameter(gl.FRAMEBUFFER_BINDING) as WebGLFramebuffer | null
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0)
    gl.bindFramebuffer(gl.FRAMEBUFFER, before)
  } else depthTexture(blank, 1)
  gl.bindTexture(gl.TEXTURE_2D, null)
  const bones = new Float32Array(180),
    step = data.span / 16383
  let sun = sunlight([0, 0, 0], 1),
    posed: Shot | undefined
  function common(u: Record<string, WebGLUniformLocation | null>, s: Shot) {
    gl.uniformMatrix4fv(u.body, false, place(s.at, s.angles, s.size))
    gl.uniform4f(u.grid, data.low[0], data.low[1], data.low[2], step)
    gl.uniform4fv(u.bones, bones)
    gl.uniformMatrix4fv(u.sun, false, sun)
  }
  return {
    compiled,
    // Call before the main target is bound; leaves the framebuffer changed.
    shade(s: Shot) {
      if (!compiled()) return
      posed = s
      skeleton(bones, s.pose)
      if (!shadow) return
      sun = sunlight(s.at, s.size)
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
      gl.viewport(0, 0, SIDE, SIDE)
      gl.useProgram(shadow)
      gl.enable(gl.DEPTH_TEST)
      gl.disable(gl.BLEND)
      gl.depthMask(true)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      common(links[2], s)
      gl.bindVertexArray(vao)
      gl.drawElements(gl.TRIANGLES, data.indices.length, gl.UNSIGNED_SHORT, 0)
      gl.bindVertexArray(null)
    },
    draw(s: Shot, echo?: { hue: number; power: number; seed: number }) {
      if (!compiled()) return false
      if (posed !== s) skeleton(bones, s.pose)
      posed = undefined
      const u = links[echo ? 1 : 0]
      gl.useProgram(echo ? ghost : solid)
      common(u, s)
      gl.uniformMatrix4fv(u.clip, false, s.clip)
      gl.uniform3f(u.eye, s.eye[0], s.eye[1], s.eye[2])
      gl.enable(gl.DEPTH_TEST)
      gl.enable(gl.CULL_FACE)
      if (echo) {
        gl.uniform4f(u.mood, s.time, s.travel, 0, echo.power)
        gl.uniform3f(u.trim, echo.hue, s.size, echo.seed)
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.ONE, gl.ONE)
        gl.depthMask(false)
      } else {
        gl.uniform4f(u.mood, s.time, s.travel, s.daylight, s.reveal)
        gl.uniform3f(u.trim, s.glow, s.size, shadow ? 1 : 0)
        gl.uniform4fv(u.lamp, s.light.lamps)
        gl.uniform4fv(u.spark, s.light.sparks)
        gl.uniform3fv(u.tone, s.light.tones)
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, map ?? blank)
        gl.uniform1i(u.depth, 0)
        gl.disable(gl.BLEND)
      }
      gl.bindVertexArray(vao)
      gl.drawElements(gl.TRIANGLES, data.indices.length, gl.UNSIGNED_SHORT, 0)
      gl.bindVertexArray(null)
      gl.disable(gl.CULL_FACE)
      gl.disable(gl.BLEND)
      gl.depthMask(true)
      return true
    },
    dispose() {
      programs.forEach((p) => gl.deleteProgram(p))
      buffers.forEach((b) => gl.deleteBuffer(b))
      gl.deleteVertexArray(vao)
      gl.deleteTexture(map)
      gl.deleteTexture(blank)
      gl.deleteFramebuffer(frame)
    },
  }
}
