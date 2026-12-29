// Лист карты: спиральная туманность, владения с «береговой» гравировкой, границы сегментумов, свет маяка, шторма и Великий Разлом.
import * as THREE from 'three'; import { NOISE } from './glsl.js'; import { territory, storms, rift, F } from '../data/index.js';
export const R = 50, SOLAR = [-21, -2, 14.6];
const MAXB = 110, NP = rift.pts.length, NS = storms.length;
const fsq = new THREE.PlaneGeometry(2, 2), VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
export const armPhase = `float arms(vec2 p,out float r){ r=length(p)/50.; float a=atan(p.y,p.x); float w=a*2.+log(r+.06)*6.2; return .5+.5*cos(w); }`;

export function makeChart(renderer) {
  const pass = (frag, rt, uniforms = {}) => { const m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false }); const s = new THREE.Scene(), c = new THREE.Camera(); s.add(new THREE.Mesh(fsq, m)); return { m, run() { const old = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(s, c); renderer.setRenderTarget(old); } }; };
  // Запечённая основа: R — рукава, G — крупный шум, B — пыль, A — мелкая бумага
  const base = new THREE.WebGLRenderTarget(2048, 2048, { type: THREE.HalfFloatType, wrapS: THREE.MirroredRepeatWrapping, wrapT: THREE.MirroredRepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  pass(`precision highp float; varying vec2 vUv; ${NOISE}${armPhase}
  void main(){ vec2 p=(vUv-.5)*120.; vec2 q=p+(vec2(fbm2(p*.09),fbm2(p*.09+40.))-.5)*13.; float r; float a=arms(q,r); float n=fbm2(p*.16+3.); float f=fbm2(p*.62+11.);
    float disc=smoothstep(1.02,.35,r); float arm=pow(max(a,0.),1.7)*disc*(.35+1.05*n)*(.55+.9*f); float bulge=exp(-r*r*34.)*1.5+exp(-r*r*7.)*.42;
    float dust=smoothstep(.46,.72,fbm2(q*.2+70.))*smoothstep(.02,.22,r)*disc; float lane=pow(max(0.,1.-abs(a*2.-1.)),3.)*disc;
    gl_FragColor=vec4(arm*(1.-dust*.62)+bulge,n,max(dust,lane*.5*f),f); }`, base).run();

  const terr = new THREE.WebGLRenderTarget(768, 768, { count: 2, type: THREE.HalfFloatType, depthBuffer: false });
  const uB = { uA: { value: Array.from({ length: MAXB }, () => new THREE.Vector4()) }, uC: { value: Array.from({ length: MAXB }, () => new THREE.Vector4()) }, uN: { value: 0 }, uBase: { value: base.texture } };
  const tp = pass(`precision highp float; layout(location=1) out vec4 o1; varying vec2 vUv; uniform vec4 uA[${MAXB}]; uniform vec4 uC[${MAXB}]; uniform int uN; uniform sampler2D uBase;
  void main(){ vec2 p=(vUv-.5)*120.; vec4 n0=texture2D(uBase,vUv*1.7), n1=texture2D(uBase,vUv*4.3+.31); vec2 w=(vec2(n0.g,n1.g)-.46)*vec2(7.,7.); p+=w; float nn=(n1.a-.45)*.24;
    float b=0.,s=0.; int bi=-1; float fid=-1.;
    for(int i=0;i<uN;i++){ vec4 a=uA[i]; vec2 d=p-a.xy; float v=a.w*(1.-dot(d,d)/(a.z*a.z)+nn); if(v>b){b=v;bi=i;fid=uC[i].w;} }
    for(int i=0;i<uN;i++){ if(uC[i].w==fid) continue; vec4 a=uA[i]; vec2 d=p-a.xy; float v=a.w*(1.-dot(d,d)/(a.z*a.z)+nn); s=max(s,v); }
    vec3 c=bi<0?vec3(0.):uC[bi].rgb; float edge=min(b*.9,b-s); gl_FragColor=vec4(c,smoothstep(0.,.16,b)); o1=vec4(edge,b,fract(fid*.6180339),1.); }`, terr, uB);
  const N = 256, idRT = new THREE.WebGLRenderTarget(N, N, { depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), idBuf = new Uint8Array(N * N * 4); let idYear = null;
  const ip = pass(tp.m.fragmentShader.replace('layout(location=1) out vec4 o1;', '').replace(/gl_FragColor=vec4\(c,.*$/s, 'gl_FragColor=vec4(mod(fid+1.,256.)/255.,floor((fid+1.)/256.)/255.,b>.06?1.:0.,1.); }'), idRT, uB);
  function ownerAt(x, y) { if (idYear !== last) { ip.run(); renderer.readRenderTargetPixels(idRT, 0, 0, N, N, idBuf); idYear = last; } const i = Math.floor((x / 120 + .5) * N), j = Math.floor((y / 120 + .5) * N); if (i < 0 || j < 0 || i >= N || j >= N || Math.hypot(x, y) > 50) return null; const k = (j * N + i) * 4; return idBuf[k + 2] ? ids[idBuf[k] + idBuf[k + 1] * 256 - 1] : null; }
  const col = {}; const factionColor = (id) => (col[id] ||= new THREE.Color(F[id].color)); const ids = Object.keys(F);
  let last = null;
  function setYear(y) {
    if (y === last) return; last = y; let n = 0;
    for (const [f, x, z, r, from, to, ramp, s] of territory) { if (y < from || (to != null && y > to)) continue; if (n >= MAXB) break;
      let k = Math.min(1, (y - from) / Math.max(ramp, 1e-6)); if (to != null) k = Math.min(k, (to - y) / Math.max(1e-6, Math.min(ramp * .5, (to - from) * .25))); k = Math.max(0, Math.min(1, k)); k = k * k * (3 - 2 * k); if (k < .01) continue;
      const c = factionColor(f); uB.uA.value[n].set(x, z, r * (.25 + .75 * k), s * (.35 + .65 * k)); uB.uC.value[n].set(c.r, c.g, c.b, ids.indexOf(f)); n++; }
    uB.uN.value = n; tp.run();
    U.uStorm.value.forEach((v, i) => { const [, x, z, r, a, b, p] = storms[i]; const ramp = (b == null ? 60 : Math.min(160, (b - a) * .2)) || 1; let k = y < a ? 0 : Math.min(1, (y - a) / (i < 3 ? 120 : ramp)); if (b != null) k = y > b ? 0 : Math.min(k, (b - y) / ramp); v.set(x, z, r, Math.max(0, k) * p); });
    U.uRift.value = y < rift.from ? 0 : Math.min(1, (y - rift.from) / .55 + .12);
    const dark = y > 40999.25 && y < 41000.1 ? 1 - Math.min(1, Math.abs(y - 40999.6) / .4) : 0, siege = y > 30014 && y < 30015 ? .55 : 0;
    U.uAstro.value = Math.min(1, Math.max(0, (y - 29800) / 60)) * (1 - dark) * (1 - siege);
  }
  const U = { uBase: { value: base.texture }, uT: { value: terr.textures[0] }, uM: { value: terr.textures[1] }, uTime: { value: 0 }, uDist: { value: 90 }, uLand: { value: 1 }, uSeg: { value: 1 }, uWarp: { value: 1 }, uAstroOn: { value: 1 }, uAstro: { value: 0 }, uRift: { value: 0 }, uFocus: { value: -1 },
    uP: { value: rift.pts.map(([x, y, w]) => new THREE.Vector3(x, y, w)) }, uStorm: { value: storms.map(() => new THREE.Vector4()) }, uSolar: { value: new THREE.Vector3(...SOLAR) } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `precision highp float; varying vec2 vUv; varying vec3 vW; uniform sampler2D uBase,uT,uM; uniform float uTime,uDist,uLand,uSeg,uWarp,uAstro,uAstroOn,uRift; uniform vec3 uP[${NP}]; uniform vec4 uStorm[${NS}]; uniform vec3 uSolar;
    ${NOISE}
    float seg(vec2 p,vec2 a,vec2 b,out float t){ vec2 pa=p-a,ba=b-a; t=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*t); }
    float N(vec2 u,float k){ vec4 t=texture2D(uBase,u+k); return clamp((mix(t.g,t.a,.45)-.47)*1.9+.5,0.,1.); }
    float qb(vec2 p,vec2 a,vec2 c,vec2 b){ float d=1e3; vec2 q=a; for(int i=1;i<=8;i++){ float t=float(i)/8.; vec2 n=mix(mix(a,c,t),mix(c,b,t),t); float u; d=min(d,seg(p,q,n,u)); q=n; } return d; }
    float line(float d,float w){ float f=fwidth(d)*1.1; return 1.-smoothstep(w,w+f,d); }
    void main(){ vec2 p=vec2(vW.x,-vW.z); float r=length(p); if(r>50.6) discard; float rim=smoothstep(50.6,47.,r); vec2 uv=vUv;
      vec4 b=texture2D(uBase,uv), b2=texture2D(uBase,uv*3.1+.17), b3=texture2D(uBase,uv*9.+.4); float fine=mix(b2.g,b3.g,.5);
      // Чернёный пергамент и туманность
      vec3 col=vec3(.010,.012,.020)+vec3(.022,.022,.028)*b.g*b2.a*1.5; float glow=b.r; float core=exp(-r*r*.012);
      vec3 neb=mix(vec3(.13,.17,.27),vec3(.50,.30,.15),smoothstep(24.,3.,r)); neb=mix(neb,vec3(.30,.13,.16),smoothstep(.5,.75,b2.g)*.45); neb=mix(neb,vec3(.98,.62,.30),core*.8);
      col+=neb*glow*(.40+.55*fine)*.62; col*=1.-b.b*.45;
      // Владения
      vec4 t=texture2D(uT,uv), m=texture2D(uM,uv); float own=t.a*uLand; vec3 ink=t.rgb*1.15; float e=max(m.r,0.);
      float inner=exp(-e*13.); float imp=smoothstep(.16,.0,distance(t.rgb,vec3(.584,.361,.069))); col=mix(col,col*mix(.62,.9,imp)+ink*mix(.13,.018,imp)*(.4+1.1*fine)+ink*inner*mix(.30,.16,imp)*(.35+fine),own*.95);
      float px=fwidth(e)+1e-5; float border=(1.-smoothstep(.006,.006+px*1.6,abs(m.r)))*step(.02,m.g);
      float iso=0.; for(int k=1;k<5;k++){ float lv=.028*float(k)*(1.+.22*float(k)); iso+=(1.-smoothstep(0.,px*1.15,abs(e-lv)))*(.62-.13*float(k)); }
      float lod=smoothstep(.05,.012,px); float ang=m.b*3.14159; vec2 hd=vec2(cos(ang),sin(ang)); float hs=dot(p,hd)*3.2+fine*1.1; float hatch=smoothstep(.36,.5,abs(fract(hs)-.5))*smoothstep(.55,.12,fwidth(hs));
      col+=t.rgb*own*(border*.80+iso*lod*.42+hatch*(mix(.055,.012,imp)+.10*inner));
      // Границы сегментумов: латунная врезка
      float ds=abs(length(p-uSolar.xy)-uSolar.z); vec2 o=uSolar.xy; float outS=step(uSolar.z,length(p-o));
      float dl=min(min(qb(p,o+uSolar.z*normalize(vec2(-12.,8.)),vec2(-38.,17.),vec2(-41.,28.6)),qb(p,o+uSolar.z*normalize(vec2(-9.,-12.)),vec2(-32.,-24.),vec2(-34.,-36.7))),min(qb(p,o+uSolar.z*normalize(vec2(14.,-7.)),vec2(-3.,-26.),vec2(6.,-49.6)),qb(p,o+uSolar.z*normalize(vec2(12.,11.)),vec2(1.,22.),vec2(9.,49.2))));
      float w=.008+uDist*.00055; float sl=max(line(ds,w),line(dl,w)*outS); float dash=max(line(abs(ds-.55-uDist*.002),w*.3),line(abs(dl-.55-uDist*.002),w*.3)*outS)*.5; col+=vec3(.86,.62,.30)*(sl*.62+dash*.4)*uSeg*(.7+.5*fine);
      // Градусная сетка от Терры
      vec2 tp=p-vec2(-24.,-2.); float tr=length(tp); float rings=line(abs(fract(tr/10.+.5)-.5)*10.,.012+uDist*.00022); col+=vec3(.5,.38,.2)*rings*.10*uSeg;
      // Разлом
      float dR=1e3,wR=1.,tt; for(int i=0;i<${NP - 1};i++){ float d=seg(p,uP[i].xy,uP[i+1].xy,tt); float ww=mix(uP[i].z,uP[i+1].z,tt); if(d/ww<dR/wR){dR=d;wR=ww;} }
      vec2 fl=vec2(uTime*.0011,-uTime*.0008); float nx=N(uv*3.4+fl,.0), ny=N(uv*7.7-fl*1.7+nx*.05,.5), nz=N(uv*21.+ny*.10+fl*2.3,.3);
      float reach=smoothstep(0.,1.,uRift*1.25-abs(p.x+22.)/72.*.6); float rf=(1.-dR/(wR*1.05)+ (nx-.5)*1.5+(ny-.5)*.8)*reach; rf=uRift>0.?rf:-1.;
      float st=-1.; float strife=0.; for(int i=0;i<${NS};i++){ vec4 s=uStorm[i]; if(s.w<=0.) continue; vec2 d=p-s.xy; float l=length(d)/s.z; float tw=atan(d.y,d.x)+3.4/(l+.25)-uTime*.05; float sw=.5+.5*sin(tw*3.+nx*5.); float v=(1.05-l)*1.15+(ny-.5)*1.1+(sw-.5)*.75; v=v*s.w-(1.-s.w)*.55; if(s.z>12.) strife=max(strife,clamp(v,0.,1.)*s.w*rim); else st=max(st,v); }
      float wv=max(rf,st); float ribs0=pow(max(0.,1.-abs(ny*2.-1.)),6.); float body=smoothstep(.0,.55,wv)*uWarp, edgeW=smoothstep(-.32,.10,wv)*(1.-smoothstep(.10,.46,wv))*uWarp;
      float heart=smoothstep(.35,1.25,wv); vec3 deep=mix(vec3(.05,.0,.045),vec3(.40,.02,.09),smoothstep(.25,.8,ny)); deep=mix(deep,vec3(.17,.05,.46),smoothstep(.45,.8,nx)*.75); deep+=vec3(1.1,.34,.10)*smoothstep(.62,.95,ny*.6+nz*.4)*(.25+heart); deep+=vec3(.75,.62,.95)*pow(heart,3.)*ribs0*.5; float ribs=pow(max(0.,1.-abs(nz*2.-1.)),5.);
      col=mix(col,deep*(.55+.7*nz)+vec3(1.2,.30,.22)*ribs*.16,body*.96); col+=vec3(1.25,.17,.13)*edgeW*(.16+.55*ribs);
      col=mix(col,vec3(.17,.025,.08)*(.35+1.4*ny)+vec3(.65,.10,.20)*ribs*.45,strife*.72*uWarp);
      // Свет маяка: лучи от Терры, север за Разломом его не видит
      float a=atan(tp.y,tp.x); float rays=mix(.8,.62+.38*sin(a*28.+nx*2.+uTime*.05)*sin(a*11.-uTime*.03),smoothstep(10.,34.,uDist)); float ry=uP[0].y; for(int i=0;i<${NP - 1};i++){ if(p.x>=uP[i].x&&p.x<uP[i+1].x) ry=mix(uP[i].y,uP[i+1].y,(p.x-uP[i].x)/(uP[i+1].x-uP[i].x)); } if(p.x>uP[${NP - 1}].x) ry=uP[${NP - 1}].y;
      float north=smoothstep(-.6,1.6,p.y-ry)*step(.001,uRift)*uRift; float ast=uAstro*uAstroOn*(1.-north*.96); float pulse=.5+.5*sin(tr*.55-uTime*.7);
      col+=vec3(1.,.80,.45)*ast*(exp(-tr*.11)*mix(.10,.27,smoothstep(8.,50.,uDist))*rays+exp(-tr*tr*.8)*mix(.25,.8,smoothstep(5.,40.,uDist))+pulse*pulse*.014*smoothstep(48.,8.,tr)); col*=1.-north*uWarp*.40; col=mix(col,vec3(dot(col,vec3(.33)))*vec3(.82,.90,1.08),north*.30*uWarp*(1.-body));
      col*=.55+.45*rim; gl_FragColor=vec4(col,smoothstep(50.6,50.2,r)); }` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), mat); mesh.rotation.x = -Math.PI / 2; mesh.renderOrder = 1;
  // Шторм или Разлом в точке: id шторма, «rift» или null
  function stormAt(x, y) { if (U.uRift.value > .2) { const p = rift.pts; for (let i = 0; i < p.length - 1; i++) { const [ax, ay, aw] = p[i], [bx, by, bw] = p[i + 1], t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))); if (Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t) < (aw + (bw - aw) * t) * .95) { const e = storms[0]; return Math.hypot(x - e[1], y - e[2]) < 4 ? 'eye' : 'rift'; } } } let big = null; for (let i = 0; i < storms.length; i++) { const s = storms[i]; if (U.uStorm.value[i].w < .3) continue; const l = Math.hypot(x - s[1], y - s[2]) / s[3]; if (l < .92) { if (s[3] > 12) big = s[0]; else return s[0]; } } return big; }
  const stormsNow = () => [...storms.filter((_, i) => U.uStorm.value[i].w > .3).map((s) => s[0]), ...(U.uRift.value > .2 ? ['rift'] : [])];
  return { mesh, U, setYear, base, ownerAt, stormAt, stormsNow };
}
export const riftNorth = (x, y) => { const p = rift.pts; let ry = p[0][1]; for (let i = 0; i < p.length - 1; i++) if (x >= p[i][0] && x < p[i + 1][0]) ry = p[i][1] + (p[i + 1][1] - p[i][1]) * (x - p[i][0]) / (p[i + 1][0] - p[i][0]); if (x > p[p.length - 1][0]) ry = p[p.length - 1][1]; return y > ry; };
