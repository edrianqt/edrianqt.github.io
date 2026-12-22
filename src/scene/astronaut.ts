// Joint IDs are packed into the material attribute. Each part uses a rounded
// superellipsoid with its analytic normal, in the same depth buffer as the rails.
type V = [number, number, number]
type Grid = (w: number, h: number, kind: number, point: (u: number, v: number) => [V, V]) => void
export function suit(grid: Grid, low: boolean) {
  const pow = (v: number, n: number) => Math.sign(v) * Math.pow(Math.abs(v), n)
  function part(
    bone: number,
    finish: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    q = 0.6,
    fine = false,
  ) {
    const steps = fine ? (low ? 22 : 32) : low ? 8 : 12
    grid(steps, steps / 2, 20 + 10 * bone + finish, (u, v) => {
      const a = u * 2 * Math.PI,
        b = (v - 0.5) * Math.PI
      const coord = (n: number): V => [
        pow(Math.cos(a) * Math.cos(b), n),
        pow(Math.sin(b), n),
        pow(Math.sin(a) * Math.cos(b), n),
      ]
      const [i, j, k] = coord(q),
        [r, s, t] = coord(2 - q)
      return [
        [x + w * i, y + h * j, z + d * k],
        [r / w, s / h, t / d],
      ]
    })
  }
  // Life support pack, pressure garment and instrument panel.
  part(0, 1, 0, 0.19, -0.24, 0.29, 0.362, 0.145, 0.22)
  part(0, 0, 0, 0.2, -0.31, 0.275, 0.33, 0.12, 0.26)
  part(0, 0, 0, 0.11, 0, 0.258, 0.321, 0.175, 0.62, true)
  part(0, 1, 0, -0.098, 0.006, 0.266, 0.046, 0.183, 0.4)
  part(0, 3, 0, -0.096, 0.19, 0.077, 0.034, 0.017, 0.18)
  part(0, 1, 0, 0.217, 0.167, 0.166, 0.119, 0.042, 0.25)
  part(0, 0, 0, 0.222, 0.191, 0.151, 0.102, 0.037, 0.21)
  part(0, 1, 0, 0.238, 0.226, 0.117, 0.043, 0.01, 0.15)
  for (let j = -2; j <= 2; j++) part(0, j < 1 ? 4 : 3, 0.04 * j, 0.161, 0.225, 0.012, 0.012, 0.007)
  for (let j = 0; j < 3; j++)
    part(0, 4, -0.053, 0.254 - 0.016 * j, 0.237, 0.043 - 0.006 * j, 0.004, 0.003)
  // Pressure seals, helmet dome, gasket, ion-coated visor and comms.
  part(0, 1, 0, 0.446, 0, 0.232, 0.076, 0.212, 0.68, true)
  part(0, 3, 0, 0.454, 0, 0.234, 0.019, 0.218)
  part(1, 0, 0, 0.695, 0, 0.301, 0.29, 0.274, 0.92, true)
  part(1, 1, 0, 0.69, 0.102, 0.293, 0.24, 0.207, 0.79, true)
  part(1, 2, 0, 0.69, 0.124, 0.278, 0.218, 0.21, 0.84, true)
  for (const s of [-1, 1]) {
    const arm = s < 0 ? 2 : 4,
      leg = s < 0 ? 6 : 8
    part(1, 1, s * 0.29, 0.688, 0, 0.046, 0.11, 0.103)
    part(1, 0, s * 0.316, 0.688, 0, 0.033, 0.094, 0.081)
    part(1, 4, s * 0.344, 0.688, 0, 0.009, 0.046, 0.018)
    part(0, 0, s * 0.242, 0.235, -0.2, 0.094, 0.316, 0.12, 0.4)
    part(0, 4, s * 0.309, 0.39, -0.114, 0.011, 0.093, 0.013)
    part(arm, 1, s * 0.28, 0.307, 0, 0.104, 0.126, 0.129)
    part(arm, 0, s * 0.308, 0.178, 0, 0.104, 0.188, 0.12)
    part(arm, 3, s * 0.308, 0.24, 0, 0.108, 0.032, 0.124)
    part(arm, 1, s * 0.31, 0.014, 0, 0.084, 0.078, 0.094)
    part(arm + 1, 0, s * 0.31, -0.127, 0, 0.091, 0.132, 0.101)
    part(arm + 1, 1, s * 0.31, -0.254, 0, 0.094, 0.043, 0.102)
    part(arm + 1, 3, s * 0.31, -0.256, 0, 0.095, 0.015, 0.103)
    part(arm + 1, 0, s * 0.31, -0.354, 0.01, 0.077, 0.089, 0.089)
    part(arm + 1, 0, s * 0.25, -0.335, 0.078, 0.033, 0.055, 0.04)
    for (let j = 0; j < 4; j++)
      part(arm + 1, 1, s * (0.256 + j * 0.035), -0.42, 0.032, 0.018, 0.057, 0.048)
    part(leg, 0, s * 0.135, -0.307, 0, 0.128, 0.202, 0.145)
    part(leg, 0, s * 0.135, -0.333, 0.135, 0.094, 0.083, 0.024, 0.25)
    part(leg, 1, s * 0.135, -0.511, 0, 0.108, 0.065, 0.112)
    part(leg + 1, 0, s * 0.135, -0.674, 0, 0.108, 0.157, 0.123)
    part(leg + 1, 3, s * 0.135, -0.619, 0, 0.111, 0.029, 0.128)
    part(leg + 1, 1, s * 0.135, -0.806, 0, 0.116, 0.039, 0.131)
    part(leg + 1, 0, s * 0.135, -0.884, 0.046, 0.117, 0.094, 0.176, 0.4)
    part(leg + 1, 1, s * 0.135, -0.968, 0.046, 0.125, 0.034, 0.181, 0.26)
    for (let j = 0; j < 3; j++) {
      part(arm, 0, s * 0.308, 0.07 + j * 0.03, 0, 0.101, 0.028, 0.116)
      part(leg, 0, s * 0.135, -0.458 + j * 0.025, 0, 0.121, 0.026, 0.143)
      part(leg + 1, 0, s * 0.135, -0.765 + j * 0.029, 0, 0.109, 0.028, 0.123)
    }
  }
  // Staggered ribs and debris are recycled along the travel axis.
  for (let j = 0; j < 22; j++)
    grid(56, 6, 130 + j, (u, v) => [
      [u * Math.PI * 2, v * Math.PI * 2, 0],
      [0, 1, 0],
    ])
  for (let j = 0; j < 83; j++)
    grid(1, 1, 160 + j, (u, v) => [
      [u * (1 - 0.9 * v) - 0.35, v - 0.45, 0],
      [0, 0, 1],
    ])
}
export const orbitVertex = `
float gate=smoothstep(10.25,10.73,course.x)*(1.-smoothstep(11.33,11.78,course.x));
float u=course.x-11.;
float tick=view.y*.72;
vec2 origin=vec2(.16*sin(u*6.)+.089*aim.x,.065*sin(tick)+.056*aim.y);
if(material>=130.){
 if(material<159.){
 float j=material-130.;
 float z=mod(j-u*20.-view.y*.17+220.,22.);
 float theta=a+.23*z+.85*sin(u*4.)+.1*tick;
 float radius=1.25+.025*sin(a*12.);
 vec2 ring=vec2(cos(theta),sin(theta));
 float squircle=pow(pow(abs(cos(a)),5.)+pow(abs(sin(a)),5.),-.2);
 p=vec3(ring*(radius*squircle+.056*cos(b)),1.92-z*.72+.095*sin(b));
 p.xy*=1.+10.*pow(1.-gate,3.);
 p.xy+=origin*(1.-p.z*.33);
 N=vec3(ring*cos(b),sin(b));st=vec2(a,z);
 }else{
 float i=material-160.;
 float angle=i*2.4+u*1.67;
 float z=fract(hash(i)+u*1.34+view.y*.018);
 vec2 dir=vec2(cos(angle),sin(angle));
 p=vec3(rot(angle+tick+i)*pt.xy*(.05+.22*hash(i+1.)),0.);
 p.yz=rot(tick*2.+i+u*13.)*p.yz;
 p*=gate;
 p+=vec3(dir*(.63+1.53*hash(i+.7)),-4.+z*6.);
 N=vec3(dir,sin(tick+i));st=vec2(z,i);
 }
}else{
 float bone=floor((material-20.)*.1+.001);
 float side=pt.x<0.?-1.:1.;
 float swing=sin(tick*2.1+u*13.);
 p=pt;N=normal;
 if(bone==1.){
 float yaw=.25*sin(tick+u*8.)+.25*aim.x;
 p.xz=rot(yaw)*p.xz;N.xz=rot(yaw)*N.xz;
 }else if(bone>=2.){
 bool arm=bone<6.;
 vec3 joint=arm?vec3(side*.30,.307,0.):vec3(side*.135,-.16,0.);
 if(mod(bone,2.)>.5){
 vec3 hinge=arm?vec3(side*.31,.014,0.):vec3(side*.135,-.511,0.);
 float angle=arm?-.68+.35*side*swing:.59+.4*side*swing;
 p-=hinge;p.yz=rot(angle)*p.yz;N.yz=rot(angle)*N.yz;p+=hinge;
 }
 float lift=arm?side*(.68+.21*sin(tick*1.3+side)+.34*cos(u*7.)):.13*side;
 float bend=arm?-.28+side*swing*.62:-.38-side*swing*.44;
 p-=joint;p.xy=rot(lift)*p.xy;N.xy=rot(lift)*N.xy;
 p.yz=rot(bend)*p.yz;N.yz=rot(bend)*N.yz;p+=joint;
 }
 float yaw=.37*sin(tick*.53)+u*5.+aim.x*.55;
 float roll=.25*sin(tick*.87)+.54*sin(u*6.)+effect.w*.27;
 float pitch=.15+.12*cos(tick)+aim.y*.26;
 p.yz=rot(pitch)*p.yz;N.yz=rot(pitch)*N.yz;
 p.xz=rot(yaw)*p.xz;N.xz=rot(yaw)*N.xz;
 p.xy=rot(roll)*p.xy;N.xy=rot(roll)*N.xy;
 p*=min(.66,.82*view.x)*gate;
 p.z+=.08+1.36*sin(u*3.7);
 p.xy+=origin*(1.-p.z*.33);
 p.x+=smoothstep(.26,.73,u)*view.x*1.34;
}
`
export const orbitSurface = `
 float u=course.x-11.;
 float gate=smoothstep(10.25,10.73,course.x)*(1.-smoothstep(11.33,11.78,course.x));
 vec3 ice=vec3(.3,.89,1.28),rose=vec3(1.18,.25,.65);
 vec3 key=mix(ice,rose,.5+.5*sin(st.x*3.+u*5.));
 if(kind>=130.){
 if(kind<159.){
 float gap=abs(sin(st.x*4.));
 if(gap<.065)discard;
 float bulb=pow(max(0.,cos(st.x*8.)),22.);
 float arc=pow(max(0.,cos(st.x*4.+view.y+st.y*.45)),6.);
 float rim=pow(1.-abs(N.z),2.);
 c=.16*c+key*(bulb*1.65+arc*.71+rim*.65+.095);
 c*=gate*smoothstep(0.,1.5,st.y)*(1.-smoothstep(10.,21.,st.y));
 }else{
 c=(c*.7+key*.32)*gate*sin(3.14159*st.x);
 }
 }else{
 float mat=mod(floor(kind+.5),10.);
 float diff=max(0.,dot(N,normalize(vec3(-.62,.81,.38))));
 float fill=max(0.,dot(N,normalize(vec3(.8,.13,-.56))));
 vec3 rim=mix(ice,rose,.5+.5*N.x);
 vec3 suit=vec3(.105,.15,.24)+diff*vec3(.93,.95,.99)+fill*rose*.47;
 suit+=rim*(.57*f+.25*max(-N.x,0.));
 if(mat<.5)c=suit+.047*c;
 else if(mat<1.5)c=suit*.084+c*.14+f*.19;
 else if(mat<2.5){
 vec3 ray=reflect(-V,N);
 float rings=max(abs(ray.x),abs(ray.y));
 float arch=strip(fract(rings*3.7+.3*view.y)-.5,28.);
 c=vec3(.019,.031,.067)+.086*c+rim*(.14+arch*.6)*smoothstep(.29,.92,rings);
 c+=vec3(1.,.58,.18)*pow(max(0.,ray.y),3.)+.72*f*ice;
 }else if(mat<3.5)c=vec3(.96,.24,.044)*(.37+diff)+rim*f;
 else c=ice*1.68;
 c+=.024*(grain(gl_FragCoord.xy)-.5);
 }
`
