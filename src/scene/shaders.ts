export const vertex = `#version 300 es
layout(location=0) in vec2 uv;
out vec3 normal;
uniform vec4 pose;
uniform vec3 shape;

out vec3 world;
out vec2 st;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 st=uv;
 vec3 p;
   // Single valued in local XY, rounded ridges in height.
   float x=uv.x*2.-1.,y=uv.y*2.-1.;
   float phase=(x*2.45+y*.65+shape.x*y*y*.6)*3.14159;
   float wave=asin(.985*sin(phase));
   p=vec3(x*.88,y*.74,shape.y*wave*.22);
   p.yz=turn(-.63)*p.yz;
   p.xz=turn(.44)*p.xz;
   p.xy=turn(.38)*p.xy;
 float slope=shape.y*.22*3.14159*.985*cos(phase)/sqrt(1.-pow(.985,2.)*sin(phase)*sin(phase));
 normal=vec3(-slope*2.45/.88,-slope*(.65+shape.x*y*1.2)/.74,1.);
 normal.yz=turn(-.63)*normal.yz;
 normal.xz=turn(.44)*normal.xz;
 normal.xy=turn(.38)*normal.xy;
 world=p;
 gl_Position=vec4((p.xy-shape.z*vec2(-.085,.08))*pose.zw,-p.z*.6,1.);
}`
const head = `#version 300 es
precision highp float;
uniform vec4 pose;
uniform vec3 metal;
out vec4 frag;
float hash(vec2 p){
 vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float bell(float v,float width){return exp(-v*v/(width*width));}
`
export const alloy =
  head +
  `
in vec3 normal;
in vec3 world;
in vec2 st;
void main(){
 vec3 p=world;
 vec3 n=normalize(length(normal)>.00001?normal:cross(dFdx(p),dFdy(p)));
 if(n.z<0.) n=-n;
 float d=min(st.y,1.-st.y);
 float aa=max(.0001,fwidth(st.y)*.58);
 float rim=1.-smoothstep(.009-aa,.009+aa,d);
 float inlay=1.-smoothstep(.001-aa,.001+aa,abs(d-.02));
 float s=abs(st.y-.695);
 float line=1.-smoothstep(.002-aa,.002+aa,s);
 float grooves=smoothstep(.70,.72,st.y)*(1.-smoothstep(.76,.78,st.y));
 float teeth=.5+.5*cos(st.y*430.);
 float silver=max(line,max(rim,inlay*.8));
 float r=mix(metal.x,.13,silver);
 float a=pose.x;
 float grain=hash(floor(st*vec2(140.,2700.)))-.5;
 float etch=metal.z<.7?0.:hash(floor(st*vec2(34.,1200.)))-.5;
 float speck=metal.z<.7?0.:hash(floor(st*vec2(2400.,800.)))-.5;
 vec3 V=normalize(vec3(-p.xy*.1,1.));
 vec3 R=reflect(-V,n);
 vec3 L=normalize(vec3(-.65+a*1.6,1.2,1.1));
 vec3 H=normalize(V+L);
 float NoV=clamp(dot(n,V),0.,1.),NoL=max(.0,dot(n,L)),NoH=max(.0,dot(n,H));
 float F=.04+(.96)*pow(1.-NoV,5.);
 float m=metal.y;
 vec3 base=mix(vec3(.122,.127,.136),vec3(.73),silver);
 vec3 fres=mix(vec3(F),base+(1.-base)*pow(1.-NoV,5.),m);
 // GGX distribution and Schlick masking for the warm key.
 float alpha=max(.045,r*r), a2=alpha*alpha,k=(r+1.)*(r+1.)*.125;
 float den=NoH*NoH*(a2-1.)+1.;
 float spec=a2/(3.14159*den*den*4.*mix(NoV,1.,k)*mix(NoL,1.,k));
 // Analytic reflections of studio softboxes. Convolve strip width with roughness.
 float stripe=R.x*.73+R.y*.57+p.y*.54-p.x*.26-a*.65;
 float cut=R.y-.42*R.x+.47*p.x-a*.46;
 float w=.035+.25*r;
 float broad=bell(stripe-.17,w*1.6);
 float strip=bell(cut-.76,w);
 float side=bell(stripe+.86,w*.75);
 float grazing=pow(1.-NoV,3.);
 vec3 warm=vec3(1.,.886,.73),cool=vec3(.83,.91,1.);
 vec3 env=vec3(.016)+cool*(broad*1.8+side*3.5)+warm*(strip*7.8+grazing*.16);
 float bar=R.x*.4+R.y*.31+p.x*.58-p.y*.32-a*.69;
 env+=warm*bell(bar-.21,.025+r*.125)*4.2;
 env+=cool*bell(bar+.46,.07+r*.25)*.67;
 float occl=smoothstep(-.52,.45,p.z)*.8+.2;
 vec3 c=(env*fres+NoL*(warm*fres*spec*2.25+base*(1.-m)*.68))*occl;
 c*=1.-grooves*teeth*.87;
 c+=silver*(.34+2.3*bell(p.x-.35*a+.25,.35)+strip)*warm;
 c*=1.+(.27*grain+.38*etch+.12*speck)*metal.z;
 c=pow(c/(c+.89),vec3(.56));
 frag=vec4(c,1.);
}`
export const plain = `#version 300 es
out vec2 coord;
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);coord=p*2.-1.;gl_Position=vec4(coord,0.,1.);}`
export const slit =
  head +
  `
in vec2 coord;
void main(){
 vec2 p=coord/pose.zw;
 float y=.55-p.y;
 float x=p.x+.52*p.y-.11;
 float aperture=.008+.17*metal.x;
 float falloff=.01+metal.y*.45;
 float spread=aperture+falloff*max(0.,y);
 float beam=bell((x-pose.x*y*.65)/spread,1.);
 float blade=bell(x,aperture+.18)*bell(y,.008);
 float plane=1.-smoothstep(-.88,-.86,p.y);
 float shaft=beam*step(.0,y)*exp(-1.45*y)*aperture/spread;
 shaft*=.84+.10*sin(x/spread*13.)+.06*sin(x/spread*32.);
 shaft+=.15*bell(x-pose.x*y*.65,spread*2.)*bell(y,.72);
 vec3 gold=vec3(1.,.86,.63);
 vec3 c=vec3(.004,.006,.009)+gold*(shaft*2.7+blade*6.+.16*bell(y,.14)*bell(x,spread*2.));
 c+=plane*gold*beam*.34;
 frag=vec4(pow(c/(1.+c),vec3(.48))+(hash(floor(gl_FragCoord.xy))-.5)/120.,1.);
}`
