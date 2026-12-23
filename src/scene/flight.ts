import { route, show } from './journey.ts'
import type { Params } from './render.ts'
import type { voyage } from './voyage.ts'
import { finish } from './finish.ts'
import { verse } from './verse.ts'

// Coordinates are world units. At the focus plane two units span the screen height.
// The glass paths, logo, dust and pointer strokes share one projection and depth buffer.
const header = `#version 300 es
precision highp float;
uniform vec4 view; // aspect, time, distance, viewport height
uniform vec4 aim; // look x, y, rotation, gesture
uniform vec4 effect; // bevel, zoom, light, velocity
uniform vec3 tint;
float sat(float v){return clamp(v,0.,1.);}
mat2 rot(float r){float c=cos(r),s=sin(r);return mat2(c,s,-s,c);}
float hash(float x){return fract(sin(x*73.127+15.2)*4431.13);}
float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
uniform vec4 course; // chapter position, pitch blend, optical centre, roll
// The view turns down the negative Y axis of the original twin helix.
// Keep the focus near its winding centre as the track opens up.
vec2 focusPoint(){
 return vec2(course.z*view.x, .12*sin(course.x*2.21)+.06*cos(view.y*.31)) + aim.xy*.097;
}
vec3 project(vec3 p){
 float d=view.z;
 float k=course.y;
 p.y+=d;
 p.x-=.34*sin(d*1.8);
 vec3 side=p;
 side.xy=rot(sin(d*.9)*.37+effect.w*.07)*side.xy;
 side.xz=rot(aim.x*.29+.22*sin(d*1.56))*side.xz;
 side.yz=rot(-aim.y*.24+.21*sin(d*1.9))*side.yz;
 side.xy-=aim.xy*.058;
 side.z+=.48*sin(d*2.1);
 if(k<.00001)return side;
 p.x-=.18*sin(.83*d);
 p.z-=.19*cos(.77*d);
 // A real rotation, including during the handover to the forward view.
 p.xz=rot(.16*sin(d*.89)+aim.x*.26)*p.xz;
 p.yz=rot(1.5*k+aim.y*.095+.09*sin(course.x*2.5))*p.yz;
 p.xy=rot(course.w+effect.w*.21)*p.xy;
 p.z+=.31*sin(course.x*2.)+.45*effect.w;
 p.xy+=focusPoint()*(1.-p.z*.33);
 // Blend the two camera offsets before banking through the tunnel.
 vec3 start=side;
 start.yz=rot(k*1.5)*start.yz;
 return mix(start,p,k);
}
vec4 screen(vec3 p){
 float w=1.-p.z*.33;
 return vec4(p.x/view.x,p.y,-p.z*.28,w);
}
`
const sky = `
out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
 gl_Position=vec4(uv,1.,1.);
}`
const air = `
in vec2 uv;
out vec4 frag;
void main(){
 vec2 p=uv-aim.xy*.08;
 float d=view.z;
 float l=exp(-length((p-vec2(-1.11,.99))*vec2(1.55,1.28))*2.7);
 float h=exp(-length((p-vec2(1.,.88))*vec2(2.4,1.3))*2.25);
 vec3 c=vec3(.022,.031,.047)+vec3(.24,.43,.57)*l+vec3(.1,.34,.32)*h;
 c+=tint*(.024+.03*abs(sin(d*1.1)))*exp(-length(p)*1.65);
 c+=vec3(.11,.17,.23)*exp(-length(p-vec2(-.95,-1.13))*3.9);
 c+=vec3(.15,.075,.17)*exp(-length(p-vec2(.92,-1.18))*2.45);
 vec2 q=(uv-aim.xy)*vec2(view.x,1.);
 c+=.088*(tint+.3)*exp(-length(q)*5.)*(.5+aim.w);
 c+=.045*vec3(.35,.55,.67)*exp(-abs(length(vec2(uv.x*view.x,uv.y-.04))-.205)*33.)*(1.-smoothstep(0.,.45,d));
 if(course.y>.0){
   vec2 ray=uv*vec2(view.x,1.)-focusPoint();
   float radius=length(ray);
   float theta=atan(ray.y,ray.x);
   float beams=.5+.5*sin(8.*theta+view.y*.23+radius*2.3);
   float halo=exp(-9.*abs(radius-.35));
   float pulse=pow(.5+.5*cos(6.283185*course.x+3.14159),5.);
   vec3 mist=tint*(.085*halo+.1*exp(-1.3*radius)*(.6+.4*beams));
   mist+=tint*exp(-6.*radius)*(.095+.18*pulse);
   mist+=vec3(.42,.22,.61)*.09*exp(-4.*abs(radius-1.28));
   c=mix(c,c*.67+mist,course.y);
 }
 frag=vec4(c+(grain(gl_FragCoord.xy)-.5)*.018,1.);
}`
const metal = `
layout(location=0)in vec3 pt;
layout(location=1)in vec3 normal;
layout(location=2)in float material;
out vec3 n,pos;
out float kind;
out vec2 st;
vec3 rail(float t,float s){
 float d=view.z;
 float phase=2.85*t-.22+.25*sin(4.25*t)+sin(view.y*.71)*.66*smoothstep(.04,.39,t)+view.y*.19*smoothstep(.67,1.72,t);
 float swing=smoothstep(.06,1.8,t);
 float width=mix(.162,.74,swing)*min(1.,view.x*.95+.21);
 float front=sin(phase)*width*s;
 float alive=aim.w*.32*sin(t*5.-view.y*2.);
 vec3 p=vec3((cos(phase)+alive)*width*s+.34*sin(1.8*t)*swing,-t,front-.052);
 p.x+=sin(t*3.+view.y)*.06*swing;
 p.z+=.7*swing*sin(t*2.22)+swing*.32;
 p.x+=aim.x*swing*.25;
 // Continue the two glass paths into the forward-facing part of the trip.
 float a=t*1.19+.18*sin(t*2.1)+view.y*.19;
 float r=(1.03+.22*sin(t*1.6))*(.78+.22*min(view.x,1.));
 vec3 longPath=vec3(.34*sin(1.8*t)+.18*sin(.83*t)+s*r*cos(a),-t,.19*cos(.77*t)+s*r*sin(a));
 return mix(p,longPath,course.y);
}
void main(){
 float a=pt.x,b=pt.y;
 kind=material;st=pt.xy;
 vec3 p,N;
 if(material>11.5){
  // A fluted spinal column. Sample the radial and axial derivatives in
  // object space so highlights wrap around each independently twisted thorn.
  float path=smoothstep(2.35,3.8,view.z)*(1.-smoothstep(.01,.53,course.y));
  if(path<.001){gl_Position=vec4(2.,2.,2.,1.);return;}
  float t=a+floor(view.z*4.)*.25-2.5;
  float theta=b+view.y*.32+t*2.2+view.z*.61;
  vec3 axis=vec3(cos(theta),0.,sin(theta));
  vec3 tangent=vec3(-sin(theta),0.,cos(theta));
  float q=sin(t*31.+.6*sin(3.*b));
  float v=.5+.5*cos(7.*b-3.*t);
  float teeth=pow(v,4.)*pow(.5+.5*q,3.);
  float r=(.16+.036*sin(t*7.)+.019*q+.18*teeth)*path;
  float slope=.25*cos(t*7.)+(.59+8.37*pow(v,4.)*pow(.5+.5*q,2.))*cos(t*31.+.6*sin(3.*b));
  float dr=-2.52*pow(v,3.)*pow(.5+.5*q,3.)*sin(7.*b-3.*t);
  N=normalize(axis+vec3(0.,slope,0.)-dr*tangent);
  p=project(vec3(.34*sin(1.8*t),-t,-.12)+axis*r);
  st.x=t;st.y=theta;
 }else if(material>6.5){
   // A set of machined irises along the same world axis. Their world-space
   // locations remain fixed while the finite mesh is recycled behind the eye.
   if(course.y<.001){gl_Position=vec4(2.,2.,2.,1.);return;}
   float slot=material-7.;
   float t=(floor(view.z/2.7)+slot-1.)*2.7;
   float angle=pt.x+sin(t*.7)*.5+view.y*.079;
   float r=1.26+.18*cos(.91*t)+.027*cos(pt.x*9.);
   vec3 axis=vec3(cos(angle),0.,sin(angle));
   vec3 radial=axis*cos(b)+vec3(0.,sin(b),0.);
   vec3 origin=vec3(.34*sin(t*1.8)+.18*sin(.83*t),-t,.19*cos(.77*t));
   p=project(origin+axis*r+radial*.026);
   N=radial;st.x=pt.x;st.y=t;
 }else if(material<1.5){
  float t=a*(1.+course.y*1.23)+max(0.,floor(view.z*4.)*.25-2.75);
  float s=material==0.?-1.:1.;
  vec3 c=rail(t,s),T=normalize(rail(t+.002,s)-c);
  vec3 X=normalize(cross(T,vec3(0.,0.,1.))),Y=cross(X,T);
  float rad=.011+.019*smoothstep(.1,1.3,t)+.01*effect.x+.022*course.y;
  N=normalize(cos(b)*X+sin(b)*Y);
  p=project(c+N*rad);
  st.x=t;
 }else{
  p=pt;N=normal;
  float r=aim.z+.18*sin(view.y*.86)+aim.x*.58+view.z*1.4;
  float tilt=aim.y*-.48+.095*sin(view.y*1.13);
  if(material>3.5){
   float layer=material-5.;
   p.y+=layer*effect.x*.053;
   p.z+=layer*effect.x*.075;
   p.xy=rot(layer*effect.x*.6)*p.xy;
  }else{
   r*=.49;
   if(material>2.5){tilt+=.27*effect.x;r+=.24*effect.x;}
  }
  r+=effect.x*.33;
  p.xz=rot(r)*p.xz;N.xz=rot(r)*N.xz;
  p.yz=rot(tilt)*p.yz;N.yz=rot(tilt)*N.yz;
  float size=(1.+effect.y*1.05+aim.w*.1)*(1.+.035*sin(view.y*1.7));
  p*=size;
  p=project(p+vec3(0.,.038+.009*sin(view.y*1.26),.13));
 }
 n=N;pos=p;
 gl_Position=screen(p);
}`
const surface = `
in vec3 n,pos;
in float kind;
in vec2 st;
out vec4 frag;
float strip(float x,float a){return exp(-abs(x)*a);}
void main(){
 vec3 V=normalize(vec3(0.,0.,3.)-pos),N=normalize(n);
 vec3 R=reflect(-V,N);
 float f=pow(1.-abs(dot(N,V)),2.);
 float t=view.y*.55+effect.z*2.4;
 R.xz=rot(t+aim.x)*R.xz;
 float h=R.y+.4*R.x;
 float a=R.z-.35*R.y;
 vec3 cold=vec3(.28,.87,1.26),warm=vec3(1.08,.58,.49);
 vec3 c=vec3(.065,.085,.115);
 c+=strip(h-.37,5.)*mix(cold,warm,.5+.5*R.x);
 c+=strip(a+.65,12.)*vec3(.92,.91,.93)*1.65;
 c+=strip(h+.5,4.)*mix(vec3(.18,.13,.46),tint,.5+.5*sin(pos.y*4.));
 c+=strip(h-.66,22.)*vec3(1.5);
 c+=strip(a-.84,12.)*vec3(.5,.93,1.);
 c+=f*(.23+tint*.27);
 if(kind>11.5){
  vec3 iridescence=.43+.29*cos(vec3(.0,2.1,4.15)+st.x*4.+N.z*5.+st.y*1.9);
  c=vec3(.021,.024,.041)+c*(.096+.37*iridescence)*(.35+.53*f)+pow(f,3.)*.21*tint;
 }else if(kind>6.5){
   float gap=abs(sin(st.x*3.));
   if(gap<.13 || pos.z>2.04)discard;
   float edge=pow(sat(1.-abs(N.z)),2.);
   float needle=pow(abs(sin(st.x*65.)),22.);
   float pulse=pow(.5+.5*cos(st.x*3.+view.y*1.3+st.y),13.);
   float range=smoothstep(-9.,-1.3,pos.z)*(1.-smoothstep(1.1,2.04,pos.z));
   vec3 glass=mix(c*.38,tint*(.21+edge*.22+needle*.39+pulse*1.4),.76);
   if(gap<.175)glass+=tint*.84;
   c=mix(vec3(.025,.044,.072),glass,range*course.y*.77);
 }else if(kind<1.5){
   float pulse=strip(fract((st.x-.57*view.y+kind)*.55)-.5,30.);
   c*=(.53+.2*cos(st.y*4.))*(1.-.54*smoothstep(2.1,3.9,view.z)*(1.-course.y));
   c+=pulse*(.4+f)*tint*2.4;
   c+=vec3(.6,.84,.95)*pow(abs(sin(st.y)),12.)*.27;
   c*=.8+.16*sin(st.x*7.);
   float fade=smoothstep(-9.,-1.8,pos.z)*(1.-smoothstep(1.28,2.1,pos.z));
   c*=mix(1.-smoothstep(1.1,3.,abs(pos.y)),fade*.7,course.y);
   if(pos.z>2.09)discard;
 }else if(kind>3.5){
   vec2 uv=st*9.;
   float band=sin(uv.x*2.+uv.y*3.+t*1.6);
   vec3 film=mix(vec3(.24,.29,.91),vec3(.15,1.1,1.35),smoothstep(-.9,.55,band));
   film=mix(film,vec3(1.,.68,.62),smoothstep(.58,.99,cos(uv.y*4.-uv.x*2.+t)));
   c=c*.65+film*(.27+.78*smoothstep(-.65,.84,uv.x+uv.y))+.55*strip(band,6.);
   c+=.7*pow(1.-abs(N.z),3.);
   c=mix(c,vec3(1.45,.61,.24)*(.44+c.x),sat(-effect.z));
   c=mix(c,vec3(.58,.21,1.1)*(.5+c.z),sat(effect.z));
 }else c+=.19*f;
 c=mix(vec3(.032,.054,.065),c,smoothstep(-2.,.24,pos.z)*.84+.16);
 frag=vec4(c,1.);
}`
const dust = `
out vec4 mote;
void main(){
 float id=float(gl_VertexID);
 float t=hash(id+.47)*7.-2.;
 t+=floor((view.z-t+4.)/7.)*7.;
 float angle=hash(id+34.)*6.283+view.y*.12;
 float radius=pow(hash(id*2.+.96),2.4);
 float cloud=smoothstep(-.38,.52,t);
 float weight=hash(id+12.3);
 vec3 p=vec3((radius*.54+.19)*cos(angle),-t,(radius+.13)*sin(angle));
 p.x+=.34*sin(t*1.8)+.16*sin(t*2.28+view.y*.17)*cloud;
 p.z-=.16;
 if(weight>.82){
   p=vec3((hash(id+4.23)-.5)*5.7,-t,hash(id+.72)*3.7-1.7);
 }
 float gallery=smoothstep(2.1,3.94,view.z)*(1.-course.y);
 if(weight<.78){
  float a=t*3.13+view.y*.31+angle*radius*.44+step(.397,weight)*3.14159;
  float r=.66+.12*sin(t*2.65)+.17*radius;
  vec3 tail=vec3(.34*sin(t*1.8)+r*cos(a),-t,r*sin(a));
  p=mix(p,tail,gallery*.87);
 }
 p.y+=sin(view.y*.45+id)*.047;
 p.x+=sin(view.y*.53+id)*.038;
 if(course.y>0.){
   float z=hash(id+2.47)*12.-9.;
   z+=floor((view.z-z+3.)/12.)*12.;
   float phase=1.19*z+view.y*.19+3.14159*step(.5,hash(id*3.5));
   float a=mix(phase+.19*sin(2.1*z),angle+.37*z,weight>.63?1.:radius);
   float r=weight>.63?.27+radius*2.85:(1.03+.22*sin(z*1.6))*(.78+.22*min(view.x,1.))+.45*(weight-.33);
   vec3 swirl=vec3(.34*sin(1.8*z)+.18*sin(.83*z)+cos(a)*r,-z,.19*cos(.77*z)+sin(a)*r);
   p=mix(p,swirl,smoothstep(.05,.84,course.y));
 }
 p=project(p);
 vec2 delta=p.xy-aim.xy*vec2(view.x,1.)*(1.-p.z*.33);
 p.xy+=delta*(.87+aim.w*2.)*exp(-dot(delta,delta)*9.);
 float pulse=sin(length(delta)*12.-view.y*5.)*aim.w;
 p.z+=pulse*.52;
 p.y+=.06*pulse;
 float coc=pow(abs(p.z)*.57,2.);
 float big=pow(hash(id+7.73),15.);
 float size=(1.35+big*6.+coc*7.)*max(view.w/760.,.82);
 gl_Position=screen(p);
 gl_PointSize=clamp((size+gallery*1.39)/gl_Position.w,1.,25.);
 float opacity=(.38+big*.68)*(.82+.18*sin(view.y*1.38+id));
 opacity*=weight>.82?1.55:cloud*1.95;
 opacity*=mix(1.-smoothstep(1.7,3.,abs(p.y)),smoothstep(-8.7,-2.,p.z)*(1.-smoothstep(1.3,2.13,p.z))*.66,course.y);
 vec3 c=mix(vec3(.89,1.,.33),tint,hash(id+.13));
 c=mix(c,.33+.61*cos(vec3(1.2,3.,5.1)+id*42.)+vec3(.2,.06,.24),gallery*.86);
 if(weight>.82)c=mix(tint,vec3(.94,.97,1.),.84);
 c=mix(c,tint*.73+vec3(.18,.2,.24),course.y);
 mote=vec4(c*opacity,coc);
}`
const bokeh = `
in vec4 mote;
out vec4 color;
void main(){
 float r=length(gl_PointCoord*2.-1.);
 float a=1.-smoothstep(.47,1.,r);
 float lens=exp(-abs(r-.73)*13.);
 color=vec4(mote.rgb*(a+lens*mote.w)/(1.+mote.w*1.9),1.);
}`
const ink = `
layout(location=0)in vec4 pen;
layout(location=1)in vec2 side;
out vec2 uv;
out float hue;
void main(){
 vec2 t=normalize(pen.zw+vec2(.00001));
 float w=.078*sqrt(max(0.,sin(side.y*3.14159)))*(.68+aim.w);
 float drift=sin(view.y*4.+side.y*7.)*.037*(1.-side.y);
 vec2 p=pen.xy+vec2(-t.y,t.x)*(w*side.x+drift);
 uv=side;hue=view.y*2.3;
 gl_Position=vec4(p.x/view.x,p.y,-.99,1.);
}`
const pigment = `
in vec2 uv;
in float hue;
out vec4 color;
void main(){
 float x=abs(uv.x);
 vec3 c=.55+.45*cos(uv.y*5.+hue+vec3(.4,2.,4.));
 // In the passage the trail keeps to the colours around it.
 float wave=.5+.5*sin(uv.y*5.+hue);
 c=mix(c,mix(vec3(.12,.85,.86),mix(vec3(.62,.94,1.),vec3(.42,.42,1.),wave),abs(wave*2.-1.)),smoothstep(10.35,10.8,course.x));
 float f=.44*exp(-x*4.)+1.4*exp(-abs(x-.25)*28.)+.52*exp(-x*11.);
 color=vec4((c+.09)*f*min(uv.y*2.8,1.)+.67*exp(-abs(uv.x-.275)*62.),1.);
}`

type V = [number, number, number]
function geometry(low: boolean) {
  const data: number[] = [],
    indices: number[] = []
  function grid(w: number, h: number, kind: number, point: (x: number, y: number) => [V, V]) {
    const start = data.length / 7
    for (let i = 0; i <= w; i++)
      for (let j = 0; j <= h; j++) {
        const [p, n] = point(i / w, j / h)
        data.push(...p, ...n, kind)
        if (i < w && j < h) {
          const a = start + i * (h + 1) + j,
            b = a + h + 1
          indices.push(a, b, a + 1, a + 1, b, b + 1)
        }
      }
  }
  const tau = Math.PI * 2
  for (const kind of [0, 1])
    grid(low ? 138 : 310, low ? 7 : 14, kind, (u, v) => [
      [u * 5.75, tau * v, 0],
      [0, 0, 1],
    ])
  // The outer lip and inner edge of a polished lens.
  for (const kind of [2, 3])
    grid(low ? 92 : 166, low ? 8 : 16, kind, (u, v) => {
      const x = Math.cos(tau * u),
        y = Math.sin(tau * u),
        z = Math.cos(tau * v),
        s = Math.sin(tau * v)
      const width = kind === 2 ? 0.011 : 0.0021,
        r = (kind === 2 ? 0.201 : 0.176) + width * z
      return [
        [x * r, y * r, s * width + 0.005],
        [x * z, y * z, s],
      ]
    })
  // Edrian's three brushed facets with milled shoulders.
  for (let j = 0; j < 3; j++) {
    const width = 0.101 - j * 0.015,
      base = 0.075 - j * 0.073
    const poly = [
      [-width + 0.027, base + 0.027],
      [width + 0.014, base + 0.027],
      [width - 0.014, base - 0.027],
      [-width - 0.001, base - 0.027],
    ]
    for (let i = 0; i < 4; i++) {
      const a = poly[i],
        b = poly[(i + 1) % 4],
        len = Math.hypot(b[0] - a[0], b[1] - a[1])
      const nx = -(b[1] - a[1]) / len,
        ny = (b[0] - a[0]) / len
      const levels = [
        [0.001, 0.035, 0],
        [0.89, 0.035, 0.18],
        [1, 0.026, 1],
        [1, -0.006, 1],
        [0.89, -0.015, 0.18],
        [0.001, -0.015, 0],
      ]
      grid(1, levels.length - 1, 4 + j, (u, v) => {
        const [s, z, m] = levels[Math.round(v * (levels.length - 1))]
        const x = a[0] * (1 - u) + b[0] * u,
          y = a[1] * (1 - u) + b[1] * u
        return [
          [s * x - 0.006, base + (y - base) * s, z + 0.026],
          [nx * m, ny * m, (1 - m) * (v > 0.5 ? -1 : 1)],
        ]
      })
    }
  }
  const introCount = indices.length
  grid(low ? 164 : 264, low ? 30 : 52, 12, (u, v) => [
    [u * 5.5, tau * v, 0],
    [0, 1, 0],
  ])
  const baseCount = indices.length
  for (let i = 0; i < 5; i++)
    grid(low ? 128 : 240, low ? 5 : 9, 7 + i, (u, v) => [
      [tau * u, tau * v, 0],
      [0, 1, 0],
    ])
  if (data.length / 7 >= 65536) throw Error('Geometry budget exceeded')
  return { introCount, baseCount, data: new Float32Array(data), indices: new Uint16Array(indices) }
}
// Linear light and horizontal vanishing point at each chapter centre.
const palette = [
  [0.3, 0.86, 1, 0],
  [0.37, 0.92, 0.93, 0.16],
  [0.46, 0.71, 1, -0.53],
  [0.69, 0.43, 1, -0.16],
  [0.32, 0.86, 1, -0.54],
  [1, 0.56, 0.45, 0.24],
  [0.54, 0.55, 1, 0.04],
  [0.33, 1, 0.92, 0.54],
]
function lightPath(phase: number) {
  const index = Math.min(palette.length - 1, Math.max(0, phase - 5))
  const a = Math.floor(index),
    b = Math.min(a + 1, palette.length - 1)
  const t = index - a,
    blend = t * t * (3 - 2 * t)
  return palette[a].map((v, i) => v + (palette[b][i] - v) * blend)
}
export function flight(canvas: HTMLCanvasElement, low: boolean) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, preserveDrawingBuffer: false })
  if (!gl) throw Error('WebGL unavailable')
  const programs: WebGLProgram[] = []
  const buffers: WebGLBuffer[] = []
  const profile = geometry(low)
  let time = 0,
    distance = 0,
    dx = 0,
    dy = 0,
    spin = 0,
    press = 0,
    material = 0,
    zoom = 0,
    light = 0,
    velocity = 0,
    share = 0, // of the canvas size that the scene is drawn at
    phase = 0,
    turn = 0,
    centre = 0,
    bank = 0
  const compile = (a: string, b: string) => {
    const prog = gl.createProgram()
    if (!prog) throw Error('Missing GL program')
    programs.push(prog)
    for (const [t, body] of [
      [gl.VERTEX_SHADER, a],
      [gl.FRAGMENT_SHADER, b],
    ] as const) {
      const shader = gl.createShader(t)
      if (!shader) throw Error('Missing shader')
      gl.shaderSource(shader, header + body)
      gl.compileShader(shader)
      gl.attachShader(prog, shader)
      gl.deleteShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(shader) || 'Bad shader')
    }
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(prog) || 'Link failed')
    const u = ['view', 'aim', 'effect', 'tint', 'course'].map((k) => gl.getUniformLocation(prog, k))
    return () => {
      gl.useProgram(prog)
      gl.uniform4f(u[0], canvas.width / canvas.height, time, distance, canvas.height * share)
      gl.uniform4f(u[1], dx, dy, spin, press)
      gl.uniform4f(u[2], material, zoom, light, velocity)
      const f = 0.5 + 0.5 * Math.sin(distance * 1.68)
      gl.uniform4f(u[4], phase, turn, centre, bank)
      const color = lightPath(phase)
      gl.uniform3f(
        u[3],
        (0.31 + 0.55 * f) * (1 - turn) + color[0] * turn,
        (0.92 - 0.23 * f) * (1 - turn) + color[1] * turn,
        (1 - 0.35 * f) * (1 - turn) + color[2] * turn,
      )
    }
  }
  let ended = false,
    release = () => {}
  const destroy = () => {
    ended = true
    release()
    gl.useProgram(null)
    gl.disable(gl.BLEND)
    gl.disable(gl.DEPTH_TEST)
    for (const i of [0, 1, 2]) gl.disableVertexAttribArray(i)
    programs.forEach((p) => gl.deleteProgram(p))
    buffers.forEach((p) => gl.deleteBuffer(p))
  }
  try {
    const back = compile(sky, air),
      chrome = compile(metal, surface),
      spray = compile(dust, bokeh),
      drawStroke = compile(ink, pigment)
    const create = (target: number, data: Float32Array | Uint16Array, usage: number = gl.STATIC_DRAW) => {
      const b = gl.createBuffer()
      if (!b) throw Error('Missing buffer')
      buffers.push(b)
      gl.bindBuffer(target, b)
      gl.bufferData(target, data, usage)
      return b
    }
    // The passage and its figure arrive as a separate download.
    let trip: Awaited<ReturnType<typeof voyage>> | undefined,
      asked = false,
      seen = 0
    const signal = document.querySelector<HTMLElement>('.signal')
    // Bloom, speed blur and the pointer's wake are for desktops with headroom.
    let polish: ReturnType<typeof finish>
    if (!low && !route.plain && matchMedia('(min-width:761px) and (pointer:fine)').matches)
      try {
        polish = finish(gl)
      } catch {
        polish = undefined
      }
    // The scene is drawn at the screen's own resolution where the graphics card
    // keeps up, and a little smaller, then sharpened, where it does not.
    const timer = polish! && gl.getExtension('EXT_disjoint_timer_query_webgl2')
    const costs: number[] = []
    let area = 0,
      raised = 0,
      query: WebGLQuery | null = null
    function budget() {
      const pixels = canvas.width * canvas.height
      if (pixels !== area) {
        area = pixels
        share = Math.min(1, Math.sqrt(5200000 / pixels))
        costs.length = raised = 0
      }
      if (!timer || !query || !gl!.getQueryParameter(query, gl!.QUERY_RESULT_AVAILABLE)) return
      const cost = gl!.getQueryParameter(query, gl!.QUERY_RESULT) / 1e6
      gl!.deleteQuery(query)
      query = null
      if (gl!.getParameter(timer.GPU_DISJOINT_EXT) || cost < 0.05) return
      if (costs.push(cost) < 24) return
      const middle = costs.sort((a, b) => a - b)[12]
      costs.length = 0
      // Sixty frames a second leave 16.7 ms. Trim only close to that limit, never
      // far on ordinary screens, and take the detail back once there is room.
      const least = pixels > 4200000 ? 0.6 : 0.85
      if (middle > 15.4)
        share = Math.max(Math.min(share, least), share * Math.max(0.8, Math.sqrt(14.2 / middle)))
      else if (share < 1 && raised < 6) {
        const next = Math.min(1, share * 1.12)
        if (middle * (next / share) ** 2 < 13) {
          raised++
          share = next
        }
      }
    }
    const words = document.querySelector('#statement') ? verse(gl, low) : undefined
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    async function summon() {
      try {
        const link = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
        if (link?.saveData) throw Error('Data saver')
        const { voyage } = await import('./voyage.ts')
        const next = await voyage(gl!, low)
        if (ended) next.dispose()
        else trip = next
      } catch {
        document.documentElement.classList.add('no-voyage')
      }
    }
    release = () => {
      trip?.dispose()
      trip = undefined
      polish?.dispose()
      polish = undefined
      words?.dispose()
      show(false)
    }
    // Where the opening window and the resting place are on screen, in the
    // drawing's own units: the centre is zero and the edges are one.
    function sight(ratio: number, now: number) {
      const narrow = ratio < 0.85
      const spot = [0, 0, 0.4, 0.7]
      if (route.arrive > 0 && signal) {
        const box = signal.getBoundingClientRect()
        spot[0] = ((box.left + box.width / 2) / innerWidth) * 2 - 1
        spot[1] = 1 - ((box.top + box.height / 2) / innerHeight) * 2
        spot[2] = box.width / innerWidth
        spot[3] = box.height / innerHeight
      }
      // He materialises if the visitor got here before the download did.
      if (!seen) seen = route.passage > -0.1 ? now : now - 9
      return {
        progress: route.passage,
        arrive: route.arrive,
        reveal: Math.min(1, (now - seen) / 1.5),
        card: [0, -route.lift, narrow ? 0.88 : 0.6, narrow ? 0.44 : 0.68],
        signal: spot,
        clock: now,
        speed: velocity,
        x: dx,
        y: -dy,
        spin: route.spin,
        tilt: route.tilt,
        wave: route.wave,
      }
    }
    // Trouble in the passage closes the passage, never the rest of the scene.
    function voyaging(ratio: number, wide: number, high: number) {
      if (!trip || route.passage <= -0.42) return false
      try {
        return trip.prepare(sight(ratio, time), wide, high)
      } catch {
        trip.dispose()
        trip = undefined
        document.documentElement.classList.add('no-voyage')
        return false
      }
    }
    const solid = create(gl.ARRAY_BUFFER, profile.data)
    create(gl.ELEMENT_ARRAY_BUFFER, profile.indices)
    const samples = 54
    const stream = new Float32Array(samples * 12)
    const pen = create(gl.ARRAY_BUFFER, stream, gl.DYNAMIC_DRAW)
    const trace = Array.from({ length: samples }, () => [0, 0])
    let first = true
    const stroke = (ratio: number, m: number[], moving: boolean) => {
      if (!moving) {
        first = true
        return
      }
      const x = (m[17] ?? dx) * ratio,
        y = -(m[18] ?? -dy)
      if (first)
        for (const p of trace) {
          p[0] = x
          p[1] = y
        }
      first = false
      trace.push(trace.shift()!)
      trace[samples - 1][0] = x
      trace[samples - 1][1] = y
      for (let i = samples - 2; i >= 0; i--) {
        const a = trace[i],
          b = trace[i + 1]
        a[0] = a[0] * 0.67 + b[0] * 0.33
        a[1] = a[1] * 0.67 + b[1] * 0.33
      }
      for (let i = 0; i < samples; i++) {
        const a = trace[Math.max(i - 1, 0)],
          p = trace[i],
          b = trace[Math.min(i + 1, samples - 1)]
        for (let j = 0; j < 2; j++)
          stream.set(
            [p[0], p[1], b[0] - a[0], b[1] - a[1], j ? 1 : -1, i / (samples - 1)],
            i * 12 + j * 6,
          )
      }
      gl.disable(gl.DEPTH_TEST)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE)
      drawStroke()
      gl.bindBuffer(gl.ARRAY_BUFFER, pen)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, stream)
      gl.enableVertexAttribArray(0)
      gl.enableVertexAttribArray(1)
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0)
      gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, samples * 2)
      gl.disableVertexAttribArray(0)
      gl.disableVertexAttribArray(1)
    }
    return {
      destroy,
      draw(params: Params, flex: number, close: number, m = [0, 0, 0, 0, 1, 0, 0, 0], moving = false) {
        const ratio = canvas.width / canvas.height
        time = m[11] || 0
        distance = m[12] || 0
        dx = m[13] || 0
        dy = -(m[14] || 0)
        spin = (m[0] || 0) + (m[8] || 0) * 0.65
        press = m[15] || 0
        material = m[2]
        zoom = close
        light = flex + (m[10] || 0) - (m[9] || 0)
        velocity = m[16] || 0
        phase = m[19] || 0
        if (!asked && route.passage > -1.5 && route.passage > -8) {
          asked = true
          void summon()
        }
        if (polish) budget()
        else share = 1
        const wide = Math.round(canvas.width * share),
          high = Math.round(canvas.height * share)
        const timed = !!timer && !!polish && !query
        if (timed) {
          query = gl.createQuery()
          gl.beginQuery(timer.TIME_ELAPSED_EXT, query!)
        }
        const flying = voyaging(ratio, wide, high)
        show(flying)
        if (polish) polish.begin(wide, high, canvas.width, canvas.height)
        else gl.bindFramebuffer(gl.FRAMEBUFFER, null)
        const settle = () => {
          polish?.end(
            time,
            Math.min(1, Math.abs(velocity) * 0.55 + (flying ? trip!.haste() : 0)),
            0.5 + (m[17] ?? dx) / 2,
            0.5 - (m[18] ?? -dy) / 2,
            moving,
            words?.rod(route.verse, ratio, time, dx, dy) ?? [0, 0, 0, 0],
            flying ? trip!.focus() : [0.5, 0.5, 1, 0],
          )
          if (timed) gl.endQuery(timer.TIME_ELAPSED_EXT)
        }
        const k = Math.max(0, Math.min(1, (phase - 5.01) / 1.12))
        turn = k * k * (3 - 2 * k)
        centre = lightPath(phase)[3] * (ratio < 0.85 ? 0.42 : 1)
        bank = 0.46 * Math.sin(phase * 1.34) + 0.23 * (phase - 5) + 0.1 * Math.sin(time * 0.28)
        gl.viewport(0, 0, wide, high)
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
        if (flying && trip!.covers()) {
          trip!.draw(wide, high)
          stroke(ratio, m, moving)
          settle()
          return
        }
        gl.disable(gl.DEPTH_TEST)
        gl.disable(gl.BLEND)
        back()
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.ONE, gl.ONE)
        spray()
        gl.drawArrays(gl.POINTS, 0, low ? (distance < 1.6 ? 4300 : 7200) : 21300)
        gl.disable(gl.BLEND)
        gl.enable(gl.DEPTH_TEST)
        chrome()
        gl.bindBuffer(gl.ARRAY_BUFFER, solid)
        for (let i = 0; i < 3; i++) {
          gl.enableVertexAttribArray(i)
          gl.vertexAttribPointer(i, i === 2 ? 1 : 3, gl.FLOAT, false, 28, 12 * i)
        }
        gl.drawElements(
          gl.TRIANGLES,
          turn > 0.001
            ? profile.indices.length
            : distance > 2.35
              ? profile.baseCount
              : profile.introCount,
          gl.UNSIGNED_SHORT,
          0,
        )
        for (let i = 0; i < 3; i++) gl.disableVertexAttribArray(i)
        words?.draw(route.verse, ratio, time, dx, dy, velocity)
        if (flying) trip!.draw(wide, high)
        stroke(ratio, m, moving)
        settle()
      },
      // First answer to a slow graphics card, before lowering the detail.
      lighten() {
        if (!polish) return false
        if (share > 0.62) {
          share = Math.max(0.6, share * 0.75)
          raised = 3
          return true
        }
        polish.dispose()
        polish = undefined
        return (route.plain = true)
      },
    }
  } catch (e) {
    destroy()
    throw e
  }
}
