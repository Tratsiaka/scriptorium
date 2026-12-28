// Звёзды: 150 тысяч точек по рукавам. Севернее Разлома они гаснут, в Эпоху Раздора мутнеют.
import * as THREE from 'three'; import { riftNorth } from './chart.js';
export function makeStars(count = 150000) {
  let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, g = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2832 * rnd());
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3), siz = new Float32Array(count), nor = new Float32Array(count), c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    let x, y, h; const k = rnd();
    if (k < .16) { x = g() * 4.1; y = g() * 4.1; const r = Math.hypot(x, y); h = g() * 1.9 * Math.exp(-r * .12); }
    else { const r = 4 + 46 * Math.pow(rnd(), .72); const arm = Math.floor(rnd() * 2) * Math.PI; const loose = k > .72; const a = -Math.log(r / 50 + .06) * 3.1 + arm + (loose ? rnd() * 6.2832 : g() * (.30 + 2.2 / r)); x = Math.cos(a) * r + g() * 1.1; y = Math.sin(a) * r + g() * 1.1; h = g() * (.28 + 1.1 * Math.exp(-r * .12)); }
    if (x * x + y * y > 2480) { x *= .9; y *= .9; }
    pos.set([x, h, -y], i * 3); const r = Math.hypot(x, y), t = rnd();
    if (t < .60) c.setRGB(1, .80, .56); else if (t < .86) c.setRGB(.92, .92, 1); else if (t < .95) c.setRGB(1, .52, .30); else c.setRGB(.62, .78, 1);
    const b = (.35 + rnd() * .65) * (r < 9 ? 1.1 : .9); col.set([c.r * b, c.g * b, c.b * b], i * 3); siz[i] = Math.pow(rnd(), 7) * 3.6 + .75; nor[i] = riftNorth(x, y) ? 1 : 0;
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('aS', new THREE.BufferAttribute(siz, 1)); geo.setAttribute('aN', new THREE.BufferAttribute(nor, 1));
  const U = { uPx: { value: 1 }, uTime: { value: 0 }, uRift: { value: 0 }, uStrife: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    vertexShader: `attribute float aS,aN; uniform float uPx,uTime,uRift,uStrife; varying vec3 vC; varying float vA; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; float d=-mv.z; float s=aS*uPx*(26./d+.62); float tw=.82+.18*sin(uTime*(.6+aS)+position.x*7.+position.z*3.); vA=min(1.,s/(1.3*uPx))*tw*(1.-aN*uRift*.62)*(1.-uStrife*.55); vC=mix(color,vec3(dot(color,vec3(.33)))*vec3(.75,.86,1.1),aN*uRift*.7); vC=mix(vC,vec3(.9,.3,.25)*dot(color,vec3(.33)),uStrife*.55); vA*=smoothstep(.3,3.,d); gl_PointSize=clamp(s,1.2*uPx,9.*uPx); }`,
    fragmentShader: `varying vec3 vC; varying float vA; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=exp(-r*r*3.8)*smoothstep(1.,.6,r); gl_FragColor=vec4(vC*a*vA*.92,1.); }` });
  const p = new THREE.Points(geo, mat); p.renderOrder = 2; p.frustumCulled = false; return { mesh: p, U };
}
