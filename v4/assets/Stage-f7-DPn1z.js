import{A as e,C as t,D as n,E as r,F as i,M as a,N as o,O as s,P as c,S as l,T as u,_ as d,a as f,c as p,d as m,f as h,g,h as _,i as ee,j as te,k as ne,l as v,m as y,n as re,o as b,p as x,r as ie,s as ae,t as oe,u as S,v as C,w,x as T,y as E}from"./noise-CEI3amSZ.js";import{_ as se,a as ce,d as le,f as ue,g as de,h as D,i as O,l as k,n as A,o as j,p as M,r as N,s as P,t as F,u as I,x as fe}from"./index-CBZoGFDE.js";var L=fe(se(),1),R=4.4,z=2.75,B=I.map((e,t)=>new o(Math.sin(t*1.25)*1.5,Math.cos(t*.9)*.45-.1,-26-t*12)),V=B.map(e=>-e.x*.12),pe=B[B.length-1],H=new o(0,-3,pe.z-22),U=.78,W=(e,t,n)=>new o(e,t,n);function me(e,t,n,r){let i=n<.9,a=t=>e.find(e=>e.id===t),o=e=>Math.max(0,e.top+e.height/2-t/2),s=[],c={explode:.15,align:0,f:0,core:1,gallery:0,systems:0};s.push({...c,y:0,core:0,pos:i?W(0,0,17):W(0,.2,11),target:i?W(0,-2.6,0):W(-2.7,0,0)});let l=a(`engineer`);l&&s.push({...c,y:o(l),explode:1,pos:i?W(0,1.5,15):W(.6,1.2,12.5),target:i?W(0,-3.4,0):W(3.9,0,0)});let u=a(`work-track`);if(u){let e=Math.tan(d.degToRad(r/2)),a=R/(i?.88:.46)/(2*e*n),o=I.length,l=Math.max(1,u.height-t);B.forEach((e,t)=>{let n=V[t],r=i?W(0,-z*.62,0):W(-R*.36,0,0);r.applyAxisAngle(W(0,1,0),n);let d=e.clone().add(r),f=d.clone().add(W(0,.25,a).applyAxisAngle(W(0,1,0),n));s.push({...c,y:u.top+l*t/(o-1),explode:0,f:t,core:0,gallery:1,pos:f,target:d})})}let f=a(`systems`);f&&s.push({...c,y:o(f),f:I.length-1,core:0,systems:1,pos:i?H.clone().add(W(0,1.5,17)):H.clone().add(W(-1.8,2.2,13.5)),target:i?H.clone().add(W(0,-3.4,0)):H.clone().add(W(-3.3,-.2,0))});let p=a(`capabilities`);p&&s.push({...c,y:o(p),explode:.4,f:I.length-1,gallery:+!!u,systems:1,pos:W(17,11,7),target:W(0,-1,-42)});let m=a(`journey`);m&&s.push({...c,y:o(m),explode:.3,pos:i?W(0,10,18):W(0,1,22),target:i?W(0,10,0):W(4.6,0,0)});let h=a(`lab`);h&&s.push({...c,y:o(h),explode:1,pos:i?W(0,-10,14):W(-1.5,.6,6.8),target:i?W(0,-10,0):W(0,0,0)});let g=a(`contact`);g&&s.push({...c,y:o(g),explode:0,align:1,pos:i?W(0,0,17):W(0,.3,10.5),target:i?W(0,-3.6,0):W(-2.7,0,0)}),s.sort((e,t)=>e.y-t.y);for(let e=1;e<s.length;e++)s[e].y<=s[e-1].y&&(s[e].y=s[e-1].y+1);return s}function he(e,t){if(e.length===0||t<=e[0].y)return[0,0,0];let n=e.length-1;if(t>=e[n].y)return[n,n,0];let r=0;for(;r<n&&e[r+1].y<t;)r++;let i=e[r],a=e[r+1],o=(t-i.y)/(a.y-i.y);return[r,r+1,o*o*(3-2*o)]}function ge(){let{camera:e,size:t}=b(),n=(0,L.useRef)({keys:[],version:-1,aspect:0}),r=(0,L.useMemo)(()=>({pos:new o,target:new o,look:new o(0,0,0),first:!0}),[]);return f((i,a)=>{let o=e,s=t.width/Math.max(1,t.height),c=n.current;if((c.version!==k.version||Math.abs(c.aspect-s)>.01)&&(c.keys=me(k.anchors,k.vh,s,o.fov),c.version=k.version,c.aspect=s),c.keys.length===0)return;let[l,u,f]=he(c.keys,k.y),p=c.keys[l],m=c.keys[u],h=d.lerp;if(r.pos.lerpVectors(p.pos,m.pos,f),r.target.lerpVectors(p.target,m.target,f),F.explode=h(p.explode,m.explode,f),F.align=h(p.align,m.align,f),F.presence=h(p.core,m.core,f),N.f=h(p.f,m.f,f),N.presence=h(p.gallery,m.gallery,f),j.presence=h(p.systems,m.systems,f),r.pos.x+=O.x*.45,r.pos.y+=O.y*.28,r.first)o.position.copy(r.pos),r.look.copy(r.target),r.first=!1;else{let e=A(4.2,a);o.position.lerp(r.pos,e),r.look.lerp(r.target,e)}o.lookAt(r.look)}),null}var G=de(),_e=`
  uniform vec2 uPointer;
  uniform vec2 uViewport;
  uniform vec2 uCenter;
  uniform vec2 uScale;
  uniform float uProgress;
  uniform float uClock;
  varying float vHeat;
  varying float vAlpha;
  void main() {
    float side = position.y < .5 ? -1. : 1.;
    float flight = fract(position.z + uClock * (.09 + .09 * position.x));
    float phase = position.y * 39.;
    // The starting line follows the jacket's piping, in fractions of the cutout's dimensions.
    vec2 seam = vec2(side * (.24 + .23 * position.x), -.178 - .069 * position.x);
    vec2 drift = vec2(side * (.08 + .23 * position.y), .15 + .34 * position.z) * flight;
    drift.y += sin(flight * 4. + phase) * flight * .06;
    vec2 p = uCenter + (seam + drift) * uScale;
    float aspect = uViewport.x / uViewport.y;
    float angle = phase + 2.3 * uProgress + .12 * uClock;
    vec2 orbit = vec2(cos(angle) / aspect, sin(angle)) * (.29 + .17 * position.x);
    p = mix(p, orbit, smoothstep(0., .86, uProgress));
    vec2 offset = (p - uPointer) * vec2(aspect, 1.);
    p += offset * vec2(1. / aspect, 1.) * exp(-20. * dot(offset, offset)) * .32;
    gl_Position = vec4(p, 0., 1.);
    gl_PointSize = clamp(uViewport.y / 500., 1.3, 2.5) * (.75 + position.y);
    vHeat = position.x;
    vAlpha = sin(3.14159 * flight) * (1. - smoothstep(.58, 1., uProgress));
  }
`,ve=`
  varying float vHeat;
  varying float vAlpha;
  void main() {
    float disc = 1. - smoothstep(.1, .5, length(gl_PointCoord - .5));
    vec3 color = mix(vec3(.62, .20, .11), vec3(1., .67, .39), vHeat);
    gl_FragColor = vec4(color, disc * vAlpha * .85);
  }
`;function ye({budget:e}){let t=(0,L.useRef)({left:0,top:0,width:0,height:0}),r=(0,L.useMemo)(()=>{let t=73,n=Float32Array.from({length:e*3},()=>(t=t*16807%0x7fffffff,t/0x7fffffff));return new S().setAttribute(`position`,new v(n,3))},[e]),i=(0,L.useMemo)(()=>new n({vertexShader:_e,fragmentShader:ve,transparent:!0,depthWrite:!1,depthTest:!1,uniforms:{uPointer:{value:new a(4,4)},uViewport:{value:new a(1,1)},uCenter:{value:new a},uScale:{value:new a},uProgress:{value:0},uClock:{value:0}}}),[]);return(0,L.useEffect)(()=>{let e=document.querySelector(`.hero-portrait`),n=document.getElementById(`entrance`);if(!e||!n)return;let r=()=>{let{left:n,top:r,width:i,height:a}=e.getBoundingClientRect();t.current={left:n,top:r+window.scrollY,width:i,height:a}};r();let i=new ResizeObserver(r);return i.observe(e),i.observe(n),()=>i.disconnect()},[]),(0,L.useEffect)(()=>()=>r.dispose(),[r]),(0,L.useEffect)(()=>()=>i.dispose(),[i]),f(({size:e,clock:n},r)=>{let a=i.uniforms,{left:o,top:s,width:c,height:l}=t.current;a.uCenter.value.set(2*(o+c/2)/e.width-1,1-2*(s-k.y+l/2)/e.height),a.uScale.value.set(2*c/e.width,2*l/e.height),a.uViewport.value.set(e.width,e.height),a.uClock.value=n.elapsedTime;let u=Math.min(1,k.y/Math.max(1,k.vh*.92));a.uProgress.value+=(u-a.uProgress.value)*A(8,r),a.uPointer.value.set(O.active?O.x:4,O.active?O.y:4)}),(0,G.jsx)(`points`,{geometry:r,material:i,frustumCulled:!1,renderOrder:20,onAfterRender:e=>{!e.getContext().isContextLost()&&!document.documentElement.dataset.coreRendered&&(document.documentElement.dataset.coreRendered=`true`)}})}var K=new m(`#FF5A36`);function q(e,t,n=[]){let r=Math.PI*(3-Math.sqrt(5));for(let i=0;i<e;i++){let a=1-i/(e-1)*2,s=Math.sqrt(1-a*a),c=r*i;n.push(new o(Math.cos(c)*s,a,Math.sin(c)*s).multiplyScalar(t))}return n}function J(e){let t=e;return()=>(t=t*16807%0x7fffffff)/0x7fffffff}function be({detail:e,glow:t}){let r=(0,L.useMemo)(()=>new n({uniforms:{uTime:{value:0},uLime:{value:K},uGlow:{value:t?1:.55},uOpen:{value:0}},vertexShader:`
          uniform float uTime; uniform float uOpen;
          varying vec3 vN; varying vec3 vView; varying float vNoise; varying vec3 vP;
          ${oe}
          void main(){
            float n = snoise(normal * 1.6 + vec3(uTime * .18));
            float ridges = 1. - abs(snoise(normal * 3.2 - vec3(uTime * .12)));
            vNoise = ridges;
            vec3 p = position * (1. + n * .08 + ridges * .05 + uOpen * .06);
            vP = p;
            vec4 mv = modelViewMatrix * vec4(p, 1.);
            vN = normalize(normalMatrix * normal);
            vView = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }`,fragmentShader:`
          uniform vec3 uLime; uniform float uGlow; uniform float uTime;
          varying vec3 vN; varying vec3 vView; varying float vNoise; varying vec3 vP;
          void main(){
            float fres = pow(1. - max(dot(vN, vView), 0.), 2.6);
            vec3 base = vec3(.045, .052, .062);
            // circuit veins: thin bands of the ridge field
            float vein = smoothstep(.93, .985, vNoise);
            float scan = .5 + .5 * sin(vP.y * 18. - uTime * 2.2);
            vec3 col = base + vec3(.10, .11, .12) * fres;
            col += uLime * vein * (.35 + .65 * scan) * uGlow;
            col += uLime * fres * .35 * uGlow;
            gl_FragColor = vec4(col, 1.);
          }`}),[t]),i=(0,L.useMemo)(()=>new _(.82,e),[e]);return(0,L.useEffect)(()=>()=>(i.dispose(),r.dispose()),[i,r]),f(e=>{r.uniforms.uTime.value=e.clock.elapsedTime,r.uniforms.uOpen.value=F.explode}),(0,G.jsx)(`mesh`,{geometry:i,material:r})}function xe({count:e}){let t=(0,L.useRef)(null),{camera:n}=b(),r=(0,L.useMemo)(()=>{let t=J(7),n=q(e,1).map(e=>e.normalize());return{normals:n,sizes:n.map(()=>.17+t()*.13),delay:n.map(()=>t()),lift:new Float32Array(e)}},[e]),i=(0,L.useMemo)(()=>new p(1,1,.09),[]),c=(0,L.useMemo)(()=>new T({color:`#2b313a`,metalness:.9,roughness:.34,envMapIntensity:1.1}),[]);(0,L.useEffect)(()=>()=>(i.dispose(),c.dispose()),[i,c]);let m=(0,L.useMemo)(()=>({o:new l,ray:new u,ndc:new a,sphere:new s(new o,1.25),hit:new o,hitDir:new o,inv:new C,world:new o}),[]);return f((e,i)=>{let a=t.current;if(!a||F.presence<.02)return;let{o,ray:s,ndc:c,sphere:l,hit:u,hitDir:f,inv:p}=m,h=!1;O.active&&(c.set(O.x,O.y),s.setFromCamera(c,n),a.getWorldPosition(l.center),s.ray.intersectSphere(l,u)&&(p.copy(a.matrixWorld).invert(),f.copy(u).applyMatrix4(p).normalize(),h=!0));let g=F.explode,_=A(9,i);for(let e=0;e<r.normals.length;e++){let t=r.normals[e],n=h?d.smoothstep(t.dot(f),.86,.985)*.42:0;r.lift[e]+=(n-r.lift[e])*_;let i=d.clamp(g*1.5-r.delay[e]*.5,0,1),s=1.18+i*.95+r.lift[e];o.position.copy(t).multiplyScalar(s),o.lookAt(0,0,0);let c=r.sizes[e]*(1-i*.25);o.scale.set(c,c,1),o.updateMatrix(),a.setMatrixAt(e,o.matrix)}a.instanceMatrix.needsUpdate=!0}),(0,G.jsx)(`instancedMesh`,{ref:t,args:[i,c,e],frustumCulled:!1})}var Se=[new x(1.2,.2,0),new x(-.4,.9,.5),new x(.3,-.7,1.1),new x(1.9,.4,-.6)],Ce=new x(Math.PI/2-.25,0,.18);function we({extra:e}){let t=(0,L.useRef)([]),n=(0,L.useMemo)(()=>e?[2.05,2.45,2.9,3.35]:[2.05,2.45,2.9],[e]),r=(0,L.useMemo)(()=>new E({color:`#F5F5F1`,transparent:!0,opacity:.32,depthWrite:!1}),[]),i=(0,L.useMemo)(()=>new E({color:`#FF5A36`}),[]),a=(0,L.useMemo)(()=>n.map(e=>new te(e,.006,4,220)),[n]),s=(0,L.useMemo)(()=>new p(.012,.09,.012),[]),c=(0,L.useRef)(null);(0,L.useEffect)(()=>{let e=c.current;if(!e)return;let t=new l;for(let r=0;r<48;r++){let i=r/48*Math.PI*2;t.position.set(Math.cos(i)*n[0],Math.sin(i)*n[0],0),t.rotation.set(0,0,i),t.scale.setScalar(r%6==0?1.8:1),t.updateMatrix(),e.setMatrixAt(r,t.matrix)}e.instanceMatrix.needsUpdate=!0},[n]),(0,L.useEffect)(()=>()=>(a.forEach(e=>e.dispose()),s.dispose(),r.dispose(),i.dispose()),[a,s,r,i]);let u=(0,L.useMemo)(()=>({a:new w,b:new w,spin:new w,z:new o(0,0,1)}),[]);return f((e,n)=>{if(F.presence<.02)return;let r=e.clock.elapsedTime,i=F.align;t.current.forEach((e,t)=>{e&&(u.a.setFromEuler(Se[t]),u.b.setFromEuler(Ce),u.a.slerp(u.b,i),u.spin.setFromAxisAngle(u.z,r*(.12+t*.05)*(t%2?-1:1)*(1-i*.7)),u.a.multiply(u.spin),e.quaternion.slerp(u.a,A(6,n)))})}),(0,G.jsx)(G.Fragment,{children:n.map((e,n)=>(0,G.jsxs)(`group`,{ref:e=>void(t.current[n]=e),children:[(0,G.jsx)(`mesh`,{geometry:a[n],material:r}),n===0&&(0,G.jsx)(`instancedMesh`,{ref:c,args:[s,i,48]})]},n))})}function Te({count:e}){let t=(0,L.useRef)(null),{nodes:r,lineGeo:i}=(0,L.useMemo)(()=>{let t=J(3),n=q(e,1).map(e=>e.multiplyScalar(2+t()*1.3)),r=[],i=[],a=[],s=new Set;n.forEach((e,c)=>{let l=n.map((t,n)=>({j:n,d:e.distanceToSquared(t)})).filter(e=>e.j!==c).sort((e,t)=>e.d-t.d).slice(0,2);for(let{j:u}of l){let l=c<u?`${c}-${u}`:`${u}-${c}`;if(s.has(l))continue;s.add(l);let d=n[u],f=new o(d.x,e.y,(e.z+d.z)/2),p=t(),m=[[e,f,0,.5],[f,d,.5,1]];for(let[e,t,n,o]of m)r.push(e.x,e.y,e.z,t.x,t.y,t.z),i.push(n,o),a.push(p,p)}});let c=new S;return c.setAttribute(`position`,new y(r,3)),c.setAttribute(`aT`,new y(i,1)),c.setAttribute(`aSeed`,new y(a,1)),{nodes:n,lineGeo:c}},[e]),a=(0,L.useMemo)(()=>new n({transparent:!0,depthWrite:!1,blending:2,uniforms:{uTime:{value:0},uLime:{value:K}},vertexShader:`
          attribute float aT; attribute float aSeed; varying float vT; varying float vSeed;
          void main(){ vT = aT; vSeed = aSeed; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,fragmentShader:`
          uniform float uTime; uniform vec3 uLime; varying float vT; varying float vSeed;
          void main(){
            float head = fract(uTime * (.18 + vSeed * .35) + vSeed * 7.);
            float d = vT - head;
            float pulse = smoothstep(.14, 0., abs(d)) * step(d, 0.02) * step(.35, vSeed);
            vec3 col = mix(vec3(.55, .58, .62) * .22, uLime, pulse);
            gl_FragColor = vec4(col, .3 + pulse * .9);
          }`}),[]),s=(0,L.useMemo)(()=>new ne(.017,8,6),[]),c=(0,L.useMemo)(()=>new E({color:`#b9bec6`}),[]),u=(0,L.useRef)(null);return(0,L.useEffect)(()=>{let e=u.current;if(!e)return;let t=new l;r.forEach((n,r)=>{t.position.copy(n),t.scale.setScalar(r%9==0?1.6:1),t.updateMatrix(),e.setMatrixAt(r,t.matrix)}),e.instanceMatrix.needsUpdate=!0},[r]),(0,L.useEffect)(()=>()=>(i.dispose(),a.dispose(),s.dispose(),c.dispose()),[i,a,s,c]),f((e,n)=>{if(F.presence<.02)return;a.uniforms.uTime.value=e.clock.elapsedTime;let r=t.current;if(r){r.rotation.y+=n*.035;let e=1+F.explode*.35;r.scale.setScalar(d.lerp(r.scale.x,e,A(4,n)))}}),(0,G.jsxs)(`group`,{ref:t,children:[(0,G.jsx)(`lineSegments`,{geometry:i,material:a}),(0,G.jsx)(`instancedMesh`,{ref:u,args:[s,c,r.length]})]})}function Ee({budget:e}){let t=(0,L.useRef)(null);return f((e,n)=>{let r=t.current;if(!r||(r.visible=F.presence>.02,!r.visible))return;let i=e.clock.elapsedTime,a=A(2.5,n);r.rotation.y+=(i*.06+O.x*.35-r.rotation.y)*a,r.rotation.x+=(Math.sin(i*.3)*.06-O.y*.22-r.rotation.x)*a}),(0,G.jsxs)(`group`,{ref:t,children:[(0,G.jsx)(be,{detail:e.coreDetail,glow:e.glow}),(0,G.jsx)(xe,{count:e.plates},e.plates),(0,G.jsx)(we,{extra:e.extraRings}),(0,G.jsx)(Te,{count:e.nodes},e.nodes)]})}var De=`
  varying vec2 vUv;
  uniform float uActive; uniform float uTime;
  void main(){
    vUv = uv;
    vec3 p = position;
    // Inactive frames bow slightly, like paper; the active one is flat.
    p.z += sin(uv.x * 3.14159) * (1. - uActive) * .18;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }`,Oe=`
  varying vec2 vUv;
  uniform sampler2D uTex; uniform float uHas; uniform float uActive; uniform float uTime; uniform vec3 uLime;
  void main(){
    vec2 uv = vUv;
    float inactive = 1. - uActive;
    // Fragment transition: a soft horizontal shear that settles as the frame becomes active.
    uv.x += sin(uv.y * 24. + uTime * 1.4) * .004 * inactive;
    vec3 tex = texture2D(uTex, uv).rgb;
    float grey = dot(tex, vec3(.299, .587, .114));
    vec3 col = mix(tex, vec3(grey) * .8, inactive * .85);
    col *= .42 + .58 * uActive;
    // Placeholder grid until the texture arrives.
    vec2 g = abs(fract(vUv * vec2(22., 14.)) - .5);
    float grid = 1. - smoothstep(.0, .04, min(g.x, g.y));
    vec3 empty = vec3(.06, .07, .08) + uLime * grid * .12;
    col = mix(empty, col, uHas);
    // Scan line that sweeps once when the frame becomes active.
    float scan = smoothstep(.012, 0., abs(vUv.y - fract(uTime * .25))) * uActive * .25;
    col += uLime * scan;
    gl_FragColor = vec4(col, 1.);
  }`;function ke({index:i}){let a=I[i],o=(0,L.useMemo)(()=>new n({vertexShader:De,fragmentShader:Oe,uniforms:{uTex:{value:null},uHas:{value:0},uActive:{value:0},uTime:{value:0},uLime:{value:new m(`#FF5A36`)}}}),[]),s=(0,L.useMemo)(()=>new t(R,z,24,1),[]),c=(0,L.useRef)(null),l=(0,L.useRef)(!1),u=(0,L.useRef)(null),p=(0,L.useRef)(null);(0,L.useEffect)(()=>()=>{s.dispose(),o.dispose(),c.current?.dispose()},[s,o]),f((t,n)=>{p.current&&(p.current.visible=i>N.f-.6);let s=Math.abs(N.f-i);!l.current&&s<2.2&&N.presence>0&&(l.current=!0,new e().load(D(`${a.image}-tex.webp`),e=>{p.current?(e.colorSpace=r,e.anisotropy=4,c.current=e,o.uniforms.uTex.value=e):e.dispose()}));let f=o.uniforms;f.uTime.value=t.clock.elapsedTime,f.uHas.value+=(+!!c.current-f.uHas.value)*A(3,n);let m=d.clamp(1-s*1.6,0,1);f.uActive.value+=(m-f.uActive.value)*A(6,n),u.current&&(u.current.scale.x=.001+f.uActive.value)});let h=B[i];return(0,G.jsxs)(`group`,{ref:p,position:h,rotation:[0,V[i],0],children:[(0,G.jsxs)(`mesh`,{position:[.12,-.12,-.08],children:[(0,G.jsx)(`planeGeometry`,{args:[R,z]}),(0,G.jsx)(`meshBasicMaterial`,{color:`#101217`})]}),(0,G.jsx)(`mesh`,{geometry:s,material:o}),(0,G.jsxs)(`mesh`,{ref:u,position:[-R/2+.6,-z/2-.16,0],children:[(0,G.jsx)(`planeGeometry`,{args:[1.2,.025]}),(0,G.jsx)(`meshBasicMaterial`,{color:`#FF5A36`})]}),(0,G.jsxs)(`lineSegments`,{position:[0,0,.002],children:[(0,G.jsx)(`edgesGeometry`,{args:[new t(R,z)]}),(0,G.jsx)(`lineBasicMaterial`,{color:`#3a414c`})]})]})}function Ae(){let e=(0,L.useRef)(null);return f(()=>{e.current&&(e.current.visible=N.presence>.01)}),(0,G.jsx)(`group`,{ref:e,children:I.map((e,t)=>(0,G.jsx)(ke,{index:t},e.slug))})}var je=new m(`#FF5A36`),Y=new m(`#3a414c`),Me=3.6,X=2.1,Z=28,Q=[-1.2,-.4,.4,1.2];function Ne(){let e=(0,L.useRef)(null),t=(0,L.useRef)([]),n=(0,L.useMemo)(()=>P.map(()=>new g({color:Y.clone()})),[]),r=(0,L.useMemo)(()=>new p(Me,.1,X),[]),i=(0,L.useMemo)(()=>new h(r),[r]),a=(0,L.useMemo)(()=>new T({color:`#161c24`,metalness:.6,roughness:.45,transparent:!0,opacity:.92}),[]),o=(0,L.useMemo)(()=>new p(.06,.06,.06),[]),s=(0,L.useMemo)(()=>new E({color:`#FF5A36`}),[]),c=(0,L.useRef)(null),u=(0,L.useMemo)(()=>Array.from({length:Z},(e,t)=>({col:t%Q.length,off:t*.137%1,z:t*37%7/7-.5,up:t%3==0})),[]),d=(0,L.useMemo)(()=>new l,[]),m=(P.length-1)*U/2;return(0,L.useEffect)(()=>()=>{r.dispose(),i.dispose(),a.dispose(),o.dispose(),s.dispose(),n.forEach(e=>e.dispose())},[r,i,a,o,s,n]),f((r,i)=>{let a=e.current;if(!a||(a.visible=j.presence>.01,!a.visible))return;let o=r.clock.elapsedTime,s=A(7,i);a.rotation.y=Math.sin(o*.2)*.12-.35,P.forEach((e,r)=>{let i=t.current[r];if(!i)return;let a=e.id===j.selected;i.position.x+=((a?.55:0)-i.position.x)*s,i.position.y+=(m-r*U+(a?.08:0)-i.position.y)*s,n[r].color.lerp(a?je:Y,s)});let l=c.current;if(!l)return;let f=m*2+.6;u.forEach((e,t)=>{let n=(o*.16+e.off)%1,r=e.up?-m-.3+n*f:m+.3-n*f;d.position.set(Q[e.col],r,e.z*X*.7),d.scale.setScalar(.6+Math.sin(n*Math.PI)),d.updateMatrix(),l.setMatrixAt(t,d.matrix)}),l.instanceMatrix.needsUpdate=!0}),(0,G.jsxs)(`group`,{ref:e,position:H,children:[P.map((e,o)=>(0,G.jsxs)(`group`,{ref:e=>void(t.current[o]=e),position:[0,m-o*U,0],children:[(0,G.jsx)(`mesh`,{geometry:r,material:a}),(0,G.jsx)(`lineSegments`,{geometry:i,material:n[o]})]},e.id)),(0,G.jsx)(`instancedMesh`,{ref:c,args:[o,s,Z],frustumCulled:!1})]})}function $(){let{gl:e,scene:t}=b();return(0,L.useEffect)(()=>{let n,r=()=>{let r=new ae(e),i=new re;try{n=r.fromScene(i,.04,.1,100,{size:64}),t.environment=n.texture}finally{r.dispose(),i.dispose()}},i=window.requestIdleCallback?.(r,{timeout:1500}),a=i===void 0?window.setTimeout(r,150):void 0;return()=>{i!==void 0&&window.cancelIdleCallback(i),window.clearTimeout(a),t.environment=null,n?.dispose()}},[e,t]),null}function Pe({count:e}){let t=(0,L.useMemo)(()=>{let t=11,n=()=>(t=t*16807%0x7fffffff)/0x7fffffff,r=new Float32Array(e*3);for(let t=0;t<e;t++)r[t*3]=(n()-.5)*40,r[t*3+1]=(n()-.5)*22,r[t*3+2]=14-n()*150;let i=new S;return i.setAttribute(`position`,new v(r,3)),i},[e]);return(0,L.useEffect)(()=>()=>t.dispose(),[t]),(0,G.jsx)(`points`,{geometry:t,frustumCulled:!1,children:(0,G.jsx)(`pointsMaterial`,{color:`#6d737c`,size:.035,sizeAttenuation:!0,transparent:!0,opacity:.7,depthWrite:!1})})}function Fe({tier:e}){let t=(0,L.useRef)(null);return f((n,r)=>{let{setting:i,detected:a}=M.get();if(i!==`auto`){t.current=null;return}t.current||(t.current=new le(e,a));let o=t.current.sample(r);o!==e&&M.adapt(o)}),null}function Ie({active:e,spatial:t}){let{tier:n}=(0,L.useSyncExternalStore)(M.subscribe,M.get,M.get),r=i();if(ce.running=e&&r,n===`off`)return null;let a=ue[n];return(0,G.jsx)(`div`,{className:`stage`,"aria-hidden":`true`,children:(0,G.jsx)(c,{children:(0,G.jsxs)(ee,{dpr:[1,a.dpr],frameloop:e&&r?`always`:`never`,gl:{antialias:n!==`low`,powerPreference:`high-performance`,alpha:!1},camera:{fov:35,near:.1,far:220,position:[0,0,11]},onCreated:({gl:e})=>{e.toneMapping=4,e.toneMappingExposure=1.05},children:[(0,G.jsx)(`color`,{attach:`background`,args:[`#08090C`]}),(0,G.jsx)(`fog`,{attach:`fog`,args:[`#08090C`,16,52]}),(0,G.jsx)(`ambientLight`,{intensity:.25}),(0,G.jsx)(`directionalLight`,{position:[5,6,8],intensity:1.6}),(0,G.jsx)(`directionalLight`,{position:[-6,-2,-4],intensity:.6,color:`#FF5A36`}),n!==`low`&&(0,G.jsx)($,{}),(0,G.jsx)(Ee,{budget:a}),(0,G.jsx)(ye,{budget:a.plates*4}),t&&(0,G.jsx)(Ae,{}),(0,G.jsx)(Ne,{}),(0,G.jsx)(Pe,{count:a.dust},a.dust),(0,G.jsx)(ge,{}),(0,G.jsx)(Fe,{tier:n}),(0,G.jsx)(ie,{hero:!0})]})})})}export{Ie as default};