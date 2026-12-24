// Each instance is one closed, rolled sheet. Two periodic coordinates run
// around its spine and around its bevelled cross section respectively.
export function profile(low: boolean, moving = false) {
  const steps = moving ? 76 : low ? 96 : 240,
    vertices = [],
    indices = []
  const bevel = moving
    ? [
        [-1, 2],
        [1, 2],
      ]
    : low
      ? [
          [-1, 0],
          [-0.94, 1],
          [0.94, 1],
          [1, 0],
          [0.94, -1],
          [-0.94, -1],
        ]
      : [
          [-1, 0],
          [-0.992, 0.7],
          [-0.94, 1],
          [0, 1],
          [0.94, 1],
          [0.992, 0.7],
          [1, 0],
          [0.992, -0.7],
          [0.94, -1],
          [0, -1],
          [-0.94, -1],
          [-0.992, -0.7],
        ]
  for (let i = 0; i <= steps; i++)
    for (let j = 0; j < bevel.length; j++) {
      const a = i * bevel.length + j,
        b = i * bevel.length + ((j + 1) % bevel.length)
      vertices.push((i / steps) * Math.PI * 2, ...bevel[j])
      if (i < steps && (!moving || j === 0))
        indices.push(a, b, a + bevel.length, b, b + bevel.length, a + bevel.length)
    }
  return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) }
}
export const ribbons = `#version 300 es
precision highp float;
layout(location=0) in vec3 section;
uniform vec4 pose;
uniform vec3 shape;
uniform vec4 spin;
uniform vec4 lens;
uniform vec3 finish;
out vec3 p,n;
out vec4 coord;
mat2 rotate(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 fold(float t, float k, vec2 edge){
 float open=spin.z, roll=spin.w;
 float theta=t+finish.x*k*.42+.24*sin(2.*t-.6)+.18*sin(t)+roll;
 float turn=2.*t+.75*sin(t*3.+.6)+.57+pose.y*.95+roll*.8+finish.x*(.9+sin(t*3.));
 float r=.62+.10*sin(t*3.+1.2)+.043*cos(2.*t);
 float z=.21*sin(2.*t+.65)+.08*cos(3.*t);
 vec2 offset=rotate(turn)*vec2(.267*k*(1.+open*1.45)+edge.y*.007,edge.x*.081+.05*(1.-k*k));
 r+=offset.x;
 z+=offset.y;
 theta+=.14*k+.08*sin(turn)*k+open*.32*k;
 vec3 point=vec3(r*cos(theta), r*sin(theta)*1.02,z);
 point.yz=rotate(.36+spin.y)*point.yz;
 point.xz=rotate(-.47+spin.x+.15*pose.y)*point.xz;
 point.xy=rotate(-.21+open*k*.48)*point.xy;
 return point;
}
void main(){
 float t=section.x, k=float(gl_InstanceID)/13.-1.;
 bool lean=section.z>1.5;
 vec2 edge=lean?vec2(section.y,0.):section.yz;
 p=fold(t,k,edge);
 vec3 du=fold(t+.002,k,edge)-fold(t-.002,k,edge);
 vec2 tangent=vec2(edge.y,-edge.x*(.02+smoothstep(.93,1.,abs(edge.x))*13.));
 vec3 dv=fold(t,k,edge+.01*(lean?vec2(1.,0.):tangent))-p;
 n=normalize(cross(du,dv));
 coord=vec4(t,k,edge.x,section.z);
 float scale=.85*(1.+shape.z*.78)*lens.x/(1.+spin.z*.36);
 float w=1.-p.z*.23;
 gl_Position=vec4((p.xy+vec2(-.12,.1)*shape.z)*scale+vec2(lens.y,lens.z)*w, -p.z*.52, w);
}`
export const steel = `#version 300 es
precision highp float;
in vec3 p,n;
in vec4 coord;
uniform vec4 pose;
uniform vec3 metal;
uniform vec4 spin;
uniform vec4 lens;
uniform vec3 finish;
out vec4 color;
float panel(float d,float w,float b){return 1.-smoothstep(w,w+b,abs(d));}
float noise(vec2 uv){return fract(52.982*fract(dot(uv,vec2(.06711056,.00583715))));}
void main(){
 vec3 N=normalize(n),V=normalize(vec3(0.,0.,4.35)-p);
 N=faceforward(N,-V,N);
 float f=pow(1.-max(0.,dot(N,V)),3.);
 vec3 r=reflect(-V,N);
 float a=pose.x*1.35+lens.w;
 r.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*r.xz;
 float h=r.y+.36*r.x-.12*r.z;
 float g=r.z-.38*r.x+.22*r.y;
 float b=.012+.48*metal.x*metal.x;
 vec3 ice=vec3(.75,.88,1.),sun=vec3(1.,.74,.43);
 vec3 light=vec3(.003,.005,.009)+ice*(.004+.038*max(h,0.));
 light+=ice*(panel(h-.53,.15,b+.15)*.48+panel(h-.71,.015,b)*1.9);
 light+=sun*(panel(g-.52,.12,b+.08)*1.75+panel(g-.38,.009,b)*3.);
 light+=ice*panel(g+.87,.073,b+.11)*.41;
 light+=sun*panel(h+.21,.01,b*.7)*.87;
 light+=vec3(2.9)*panel(h-.91,.06,b)*smoothstep(-.4,.2,r.x);
 float rim=smoothstep(.92,1.,abs(coord.z));
 float outer=smoothstep(.85,1.,abs(coord.y));
 float ao=mix(.07+.56*abs(coord.z),1.,max(outer,spin.z*.79));
 float grain=noise(gl_FragCoord.xy)-.5;
 float brush=sin(coord.z*128.+3.*sin(coord.x*5.))*.014*metal.z;
 vec3 c=mix(vec3(.17,.19,.23)*(.55+.45*N.y),light,metal.y);
 c*=ao*(.92+f*1.1+brush);
 if(coord.w>1.5)c+=rim*(.54+f)*ice;
 c+=rim*(.014+.25*f)*ice;
 c+=vec3(1.,.4,.08)*rim*(.18+spin.z*.87)*smoothstep(.83,.999,cos(coord.y*9.+.2));
 c+=sun*pow(max(0.,dot(r,normalize(vec3(.6,.98,.32)))),55.)*3.2;
 vec3 oxide=mix(vec3(.11,.33,1.9),vec3(.82,.21,.96),.5+.5*sin(5.*N.y+3.*N.x+2.*p.y));
 vec3 copper=mix(vec3(1.85,.53,.16),vec3(1.75,1.,.55),f);
 c=mix(c,c*copper,finish.y);
 c=mix(c,c*oxide+vec3(.01,.018,.065)*f,finish.z);
 c=pow(1.-exp(-c*1.27),vec3(.65));
 color=vec4(c+grain*.032,1.);
}`
