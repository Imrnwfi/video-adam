// nip3d — translucent medical CGI sets for "Puting susu" (Style 12 X-ray anatomy). All models procedural / own.
//  • Nip: cylindrical skin-core cross-section (realistic skin surface w/ areola pigment, wrinkled nipple, 9 pores, Montgomery
//    tubercles) with a wedge cutaway showing layered tissue (epidermis, dermis, smooth muscle, lactiferous ducts, fat lobules,
//    gland lobes), 3D lactiferous duct trees branching like roots into alveolar clusters, circular smooth-muscle rings, milk flow.
//  • Mel (melanocyte + keratinocytes + capillary loops), Alv (alveoli w/ myoepithelial basket cells + oxytocin),
//    Mont (Montgomery gland section w/ oil + aroma), Emb (embryo w/ milk line + DNA helix).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useSoft, tissue, grid, refresh, cat, tubeR, merge, put, blob, noiseTex, setT, fbm, rr, ss, V, NOISE_GLSL, VS, plat, sweep} from '../x15/xray3d';

type V3 = [number, number, number];
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerpC = (stops: [number, string][], k: number) => {
  const c = new THREE.Color();
  for (let i = 0; i < stops.length - 1; i++) {
    const [a, ca] = stops[i];
    const [b, cb] = stops[i + 1];
    if (k <= b || i === stops.length - 2) return c.set(ca).lerp(new THREE.Color(cb), clamp((k - a) / (b - a)));
  }
  return c.set(stops[0][1]);
};
export const NC = {milk: '#FFF6EA', duct: '#F2DCCB', muscle: '#8E1C28', fat: '#E8B54A', oil: '#F2B33D', oxy: '#E58CFF', blood: '#B0101C', lump: '#FF8A3A', cold: '#8FD8FF', dna: '#7CD4FF'};

/* ================= nipple core geometry ================= */
export const NR = 4; // core radius
export const NBOT = -5;
export type NipS = {shape: number; erect: number};
const PORES: [number, number][] = [[0, 0], ...[0, 1, 2, 3].map((i) => [0.17, i * (Math.PI / 2) + 0.4] as [number, number]), ...[0, 1, 2, 3].map((i) => [0.31, i * (Math.PI / 2) + 1.2] as [number, number])];
const MONT: [number, number][] = Array.from({length: 15}, (_, i) => [0.95 + rr(i + 400) * 0.55, (i / 15) * Math.PI * 2 + rr(i + 410) * 0.3] as [number, number]);
MONT[0] = [1.18, 0.62]; // the hero tubercle (macro push-in)
export const nipH = (r: number, th: number, S: NipS, mont = 1) => {
  const x = r * Math.cos(th), z = r * Math.sin(th);
  const sh = S.shape, e = S.erect;
  const H = sh >= 0 ? 0.12 + 0.6 * sh + 0.22 * e : 0.12 + 0.47 * sh;
  const rn = 0.52 - 0.08 * e;
  const q = r / rn;
  const ex = 2.5 + 3.5 * clamp(sh);
  const nm = Math.exp(-Math.pow(q, ex));
  let y = 0.3 * (1 - (r / NR) ** 2) + 0.06 * plat(r, 0, 1.65) + H * nm;
  if (sh < 0) y += -sh * 0.07 * Math.exp(-(((r - 0.5) / 0.14) ** 2)); // rolled rim of an inverted nipple
  // wrinkles on the nipple, fine grain on the areola
  y += (fbm(x * 9 + 3, z * 9 + 3, 1.3, 3) - 0.5) * (0.05 * Math.exp(-(q ** 4)) * (1 - 0.5 * e) + 0.012 * plat(r, 0, 1.7));
  for (const [pr, pt] of PORES) {
    const d2 = (x - pr * Math.cos(pt) * (rn / 0.52)) ** 2 + (z - pr * Math.sin(pt) * (rn / 0.52)) ** 2;
    y -= 0.022 * Math.exp(-d2 / 0.0011) * nm;
  }
  for (const [mr, mt] of MONT) {
    const d2 = (x - mr * Math.cos(mt)) ** 2 + (z - mr * Math.sin(mt)) ** 2;
    y += 0.05 * mont * Math.exp(-d2 / 0.0042);
  }
  return y;
};
export const porePos = (i: number, S: NipS) => {
  const [pr, pt] = PORES[i];
  const rn = 0.52 - 0.08 * S.erect;
  const r = pr * (rn / 0.52);
  return V(r * Math.cos(pt), nipH(r, pt, S), r * Math.sin(pt));
};
export const montPos = (i = 0, S: NipS = {shape: 1, erect: 0}) => {
  const [mr, mt] = MONT[i];
  return V(mr * Math.cos(mt), nipH(mr, mt, S) + 0.03, mr * Math.sin(mt));
};
const skinCol = (r: number, th: number, pig: number, S: NipS) => {
  const x = r * Math.cos(th), z = r * Math.sin(th);
  const n = fbm(x * 3 + 1, z * 3 + 1, 0.7, 3);
  const am = 1 / (1 + ((r + 0.12 * (n - 0.5)) / 1.62) ** 10);
  const rn = 0.52 - 0.08 * S.erect;
  const nm = Math.exp(-((r / rn) ** 4));
  const base = new THREE.Color('#D8A386');
  const ar = lerpC([[0, '#E39088'], [0.5, '#8E5039'], [1, '#2E1C16']], pig);
  const c = base.lerp(ar, am);
  c.multiplyScalar(1 - 0.13 * nm);
  let mb = 0;
  for (const [mr, mt] of MONT) mb = Math.max(mb, Math.exp(-((x - mr * Math.cos(mt)) ** 2 + (z - mr * Math.sin(mt)) ** 2) / 0.006));
  c.lerp(new THREE.Color('#E9B79C'), mb * 0.35 * am);
  c.multiplyScalar(0.86 + 0.26 * n + 0.04 * fbm(x * 30, z * 30, 2, 2));
  return c;
};

// cut-face / side-wall layered tissue shader (epidermis, dermis, smooth muscle, ducts, fat lobules, gland lobes)
const WORLEY = `
vec2 wor(vec3 p){ vec3 i=floor(p); vec3 f=fract(p); float d1=8.0,d2=8.0;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){ vec3 g=vec3(float(x),float(y),float(z));
    vec3 o=fract(sin(vec3(dot(i+g,vec3(127.1,311.7,74.7)),dot(i+g,vec3(269.5,183.3,246.1)),dot(i+g,vec3(113.5,271.9,124.6))))*43758.5453);
    float d=length(g+o-f); if(d<d1){d2=d1;d1=d;}else if(d<d2){d2=d;} }
  return vec2(d1,d2); }`;
export const layerMat = () =>
  new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    uniforms: {pig: {value: 0.5}, op: {value: 1}, lump: {value: 0}},
    vertexShader: `attribute vec2 lay; varying vec2 vL; varying vec3 vN; varying vec3 vV; varying vec3 vO;
void main(){ vL=lay; vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=-mv.xyz; vO=position; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float pig; uniform float op; uniform float lump; varying vec2 vL; varying vec3 vN; varying vec3 vV; varying vec3 vO;
${NOISE_GLSL}
${WORLEY}
void main(){
  float r=vL.x, d=vL.y;
  vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 v=normalize(vV);
  vec3 L=normalize(vec3(0.45,0.75,0.55));
  float dif=0.55+0.45*max(dot(n,L),0.0);
  float nz=snoise(vO*3.0)*0.5+0.5; float nz2=snoise(vO*14.0)*0.5+0.5;
  float am = 1.0/(1.0+pow(r/1.62,10.0));
  vec3 epi = mix(vec3(0.85,0.62,0.5), mix(mix(vec3(0.89,0.56,0.53),vec3(0.56,0.31,0.22),clamp(pig*2.0,0.0,1.0)),vec3(0.18,0.11,0.09),clamp(pig*2.0-1.0,0.0,1.0)), am);
  // dermis w/ capillary dots + collagen
  vec3 c = vec3(0.9,0.6,0.56)*(0.82+0.25*nz2);
  vec2 wc = wor(vO*vec3(9.0));
  c = mix(c, vec3(0.7,0.12,0.15), smoothstep(0.16,0.08,wc.x)*0.55);
  float dep = d + 0.12*(nz-0.5);
  // fat lobules (yellow cells, pale septa)
  vec2 wf = wor(vO*2.4); vec2 wf2 = wor(vO*9.0);
  vec3 fat = vec3(0.93,0.74,0.33)*(0.78+0.28*smoothstep(0.0,0.5,wf2.y-wf2.x));
  fat = mix(fat, vec3(0.97,0.86,0.7), smoothstep(0.1,0.0,wf.y-wf.x));
  fat = mix(fat, vec3(0.75,0.18,0.2), smoothstep(0.04,0.0,abs(wf.y-wf.x-0.05))*0.5);
  float fz = smoothstep(0.35,0.55,dep);
  c = mix(c, fat, fz);
  // gland lobes (pink-white, acini rosettes)
  float gz = smoothstep(2.9,2.4,r+0.25*nz)*smoothstep(1.3,1.8,dep)*smoothstep(4.8,4.2,dep);
  vec2 wg = wor(vO*6.5);
  vec3 gl = vec3(0.93,0.74,0.7)*(0.8+0.25*nz2);
  gl = mix(gl, vec3(0.75,0.4,0.42), smoothstep(0.22,0.12,wg.x)*0.8);
  gl = mix(gl, vec3(1.0,0.95,0.9), smoothstep(0.07,0.0,wg.x)*0.8);
  c = mix(c, gl, gz);
  // smooth muscle under the areola (deep red, fine circular fibres cut across = dots + bands)
  float mz = smoothstep(1.85,1.6,r)*smoothstep(0.16,0.24,dep)*smoothstep(0.95,0.8,dep);
  float fb = 0.5+0.5*sin(d*70.0+snoise(vO*6.0)*2.0);
  vec2 wm = wor(vO*vec3(26.0));
  vec3 mu = vec3(0.56,0.1,0.14)*(0.7+0.3*fb)*(0.85+0.3*smoothstep(0.3,0.1,wm.x));
  c = mix(c, mu, mz);
  // lactiferous ducts cut lengthwise near the axis (milky channels w/ sinus bulge)
  float dz = smoothstep(0.5,0.42,r)*smoothstep(2.2,1.6,dep)*(1.0-step(r,0.0));
  float ch = smoothstep(0.55,0.95,0.5+0.5*sin(r*42.0+1.0));
  c = mix(c, mix(vec3(0.85,0.55,0.55), vec3(1.0,0.95,0.88), ch), dz*0.9);
  // epidermis on top
  c = mix(epi*(0.85+0.2*nz2), c, smoothstep(0.03,0.07,d));
  vec3 col = c*dif;
  col += vec3(1.0,0.4,0.15)*lump*smoothstep(0.9,0.2,length(vO-vec3(0.3,-1.6,1.4)))*0.6;
  float sp=pow(max(dot(n,normalize(L+v)),0.0),40.0);
  gl_FragColor=vec4(col+vec3(1.0,0.92,0.88)*sp*0.12, op);
}`,
  });

const setLay = (g: THREE.BufferGeometry, S: NipS) => {
  const p = g.attributes.position.array as Float32Array;
  const n = p.length / 3;
  let a = g.attributes.lay as THREE.BufferAttribute | undefined;
  if (!a) {
    a = new THREE.BufferAttribute(new Float32Array(n * 2), 2);
    g.setAttribute('lay', a);
  }
  const arr = a.array as Float32Array;
  for (let i = 0; i < n; i++) {
    const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2];
    const r = Math.hypot(x, z);
    arr[i * 2] = r;
    arr[i * 2 + 1] = nipH(r, Math.atan2(z, x), S, 0) - y;
  }
  a.needsUpdate = true;
};

// duct trees: 9 trunks (pore → sinus) + root-like branches ending in alveolar clusters
type Br = {a: THREE.Vector3; b: THREE.Vector3; r: number; lv: number};
let TREE: {roots: THREE.BufferGeometry; alv: THREE.BufferGeometry; sinus: THREE.Vector3[]; paths: THREE.Vector3[][]; ends: THREE.Vector3[]} | null = null;
const getTree = () => {
  if (TREE) return TREE;
  const brs: Br[] = [];
  const ends: THREE.Vector3[] = [];
  const sinus: THREE.Vector3[] = [];
  const paths: THREE.Vector3[][] = [];
  let seed = 1;
  const grow = (a: THREE.Vector3, dir: THREE.Vector3, len: number, r: number, lv: number, path: THREE.Vector3[] | null) => {
    const b = a.clone().add(dir.clone().multiplyScalar(len));
    const rb = Math.hypot(b.x, b.z);
    if (rb > 3.55) b.multiplyScalar(3.55 / rb).setY(b.y);
    b.y = Math.max(b.y, NBOT + 0.45);
    brs.push({a, b, r, lv});
    if (path) path.push(b);
    if (lv >= 4) {
      ends.push(b);
      return;
    }
    const k = lv === 0 ? 3 : 2;
    for (let j = 0; j < k; j++) {
      seed++;
      const out = V(dir.x, 0, dir.z);
      if (out.lengthSq() < 1e-4) out.set(Math.cos(seed), 0, Math.sin(seed));
      out.normalize();
      const side = V(-out.z, 0, out.x);
      const sp = (j - (k - 1) / 2) * 0.9 + (rr(seed) - 0.5) * 0.5;
      const nd = dir.clone().multiplyScalar(0.8).add(side.multiplyScalar(sp)).add(out.multiplyScalar(0.35)).add(V(0, -0.25, 0)).normalize();
      grow(b, nd, len * (0.74 + rr(seed + 50) * 0.12), r * 0.68, lv + 1, path && j === 0 ? path : null);
    }
  };
  for (let i = 0; i < 9; i++) {
    const [pr, pt] = PORES[i];
    const ang = i === 0 ? 4.4 : pt;
    const rs = 0.12 + pr * 0.7;
    const s = V(rs * Math.cos(ang), -0.75, rs * Math.sin(ang));
    sinus.push(s);
    const out = V(Math.cos(ang), 0, Math.sin(ang));
    const path: THREE.Vector3[] = [];
    grow(s, out.multiplyScalar(0.45).add(V(0, -1, 0)).normalize(), 1.05, 0.075, 0, path);
    paths.push(path);
  }
  const G: THREE.BufferGeometry[] = [];
  for (const B of brs) {
    const m = B.a.clone().lerp(B.b, 0.5).add(V((rr(B.a.x * 7) - 0.5) * 0.12, 0, (rr(B.a.z * 9) - 0.5) * 0.12));
    G.push(tubeR([B.a.toArray() as V3, m.toArray() as V3, B.b.toArray() as V3], (u) => B.r * (1 - 0.25 * u) + 0.006, 10, 8));
  }
  const A: THREE.BufferGeometry[] = [];
  const sph = new THREE.IcosahedronGeometry(1, 2);
  ends.forEach((e, i) => {
    for (let j = 0; j < 9; j++) {
      const d = V(rr(i * 31 + j) - 0.5, rr(i * 17 + j + 3) - 0.6, rr(i * 13 + j + 7) - 0.5).normalize();
      const s = 0.05 + rr(i + j * 3) * 0.035;
      A.push(put(sph, e.clone().add(d.multiplyScalar(0.09)).toArray() as V3, [0, 0, 0], [s, s, s]));
    }
  });
  TREE = {roots: merge(G), alv: merge(A), sinus, paths, ends};
  return TREE;
};
const trunkCurve = (i: number, S: NipS) => {
  const T = getTree();
  const p = porePos(i, S);
  const s = T.sinus[i];
  return cat([p.toArray() as V3, [p.x * 0.9 + s.x * 0.1, p.y - 0.25, p.z * 0.9 + s.z * 0.1], [(p.x + s.x) / 2, (p.y + s.y) / 2 - 0.1, (p.z + s.z) / 2], s.toArray() as V3]);
};
export const nipPt = (k: 'muscle' | 'duct' | 'gland' | 'fat' | 'pore' | 'areola' | 'mont' | 'lump' | 'root' | 'alv', S: NipS = {shape: 1, erect: 0}) => {
  const w = 0.95;
  const t0 = Math.PI / 2 + w, t1 = Math.PI / 2 - w;
  const on = (r: number, th: number, d: number) => V(r * Math.cos(th), nipH(r, th, S, 0) - d, r * Math.sin(th));
  switch (k) {
    case 'muscle': return on(1.15, t1, 0.5);
    case 'duct': return getTree().sinus[3].clone().add(V(0, 0.2, 0));
    case 'gland': return on(1.9, t0, 3.0);
    case 'fat': return on(3.0, t1, 1.6);
    case 'pore': return porePos(1, S);
    case 'areola': return on(1.3, 1.9, -0.02);
    case 'mont': return montPos(0, S);
    case 'lump': return V(0.3, -1.6, 1.4);
    case 'root': return getTree().paths[2][2].clone();
    case 'alv': return getTree().ends[6].clone();
  }
};

export type NipP = {t: number; shape: number; erect: number; pig: number; cut: number; xray: number; duct?: number; muscle?: number; contract?: number; milk?: number; milkT0?: number; fat?: number; mont?: number; lump?: number; blood?: number; cold?: number; glow?: number};
const NT = 220, NRS = 150;
export const Nip: React.FC<NipP> = (P) => {
  const {t, shape, erect, pig, cut, xray, duct = 0, muscle = 0, contract = 0, milk = 0, milkT0 = 0, fat = 0, mont = 1, lump = 0, blood = 0, cold = 0, glow = 0} = P;
  const soft = useSoft();
  const S: NipS = {shape, erect};
  const w = cut * 0.95;
  const full = w < 0.01;
  const th0 = Math.PI / 2 + w, th1 = Math.PI / 2 + Math.PI * 2 - w;
  const M = useMemo(
    () => ({
      skin: new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.52, sheen: 0.45, sheenColor: new THREE.Color('#FFB8A8'), sheenRoughness: 0.5, clearcoat: 0.18, clearcoatRoughness: 0.45, bumpMap: noiseTex(), bumpScale: 0.5, envMapIntensity: 0.55, transparent: true, side: THREE.DoubleSide}),
      xskin: tissue({col: '#FFB3A8', a: 0.5, base: 0.05, pw: 2.6, nsc: 3, vein: 0.35, spec: 0.3, add: true}),
      lay: layerMat(),
      bot: new THREE.MeshStandardMaterial({color: '#3A0F16', roughness: 0.9, transparent: true}),
      duct: new THREE.MeshPhysicalMaterial({color: NC.duct, roughness: 0.35, clearcoat: 0.6, sheen: 0.4, sheenColor: new THREE.Color('#FFFFFF'), transparent: true, opacity: 0.92, envMapIntensity: 0.6, emissive: '#3A2018', emissiveIntensity: 0.4}),
      dglow: tissue({col: '#FFE6C8', a: 0.9, base: 0.2, pw: 1.6, nsc: 6, vein: 0, add: true, spec: 0.2}),
      alv: tissue({col: '#F7C9B8', vcol: '#B0505A', a: 0.75, base: 0.35, pw: 1.4, nsc: 14, vein: 0.3, add: true, spec: 0.3}),
      fat: tissue({col: '#E8B54A', vcol: '#B0505A', a: 0.4, base: 0.12, pw: 1.8, nsc: 9, vein: 0.25, add: true, spec: 0.2}),
      mus: new THREE.MeshPhysicalMaterial({color: '#7E1622', roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3, bumpMap: noiseTex(), bumpScale: 2.0, emissive: '#5A0810', emissiveIntensity: 0.0, envMapIntensity: 0.6}),
      milk: new THREE.MeshPhysicalMaterial({color: NC.milk, roughness: 0.18, clearcoat: 1, sheen: 0.4, emissive: '#5A5048', emissiveIntensity: 0.5, envMapIntensity: 0.8}),
      lump: new THREE.MeshPhysicalMaterial({color: NC.lump, roughness: 0.4, clearcoat: 0.5, emissive: '#A0400C', emissiveIntensity: 0.6, transparent: true}),
      blood: new THREE.MeshPhysicalMaterial({color: '#8E0A14', roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.02, emissive: '#2A0004', envMapIntensity: 1.2, transparent: true}),
    }),
    [],
  );
  const tree = getTree();
  // geometries (rebuilt in place when shape / cut changes)
  const G = useMemo(() => {
    const top = grid(NRS, NT, () => [0, 0, 0]);
    const wall = grid(NT, 30, () => [0, 0, 0]);
    const c0 = grid(80, 60, () => [0, 0, 0]);
    const c1 = grid(80, 60, () => [0, 0, 0]);
    const bot = grid(40, NT, () => [0, 0, 0]);
    const fatI = new THREE.IcosahedronGeometry(1, 3);
    const FG: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 230; i++) {
      const r = 0.7 + Math.sqrt(rr(i + 900)) * 2.75, a = rr(i + 901) * Math.PI * 2, y = -0.9 - rr(i + 902) * 3.7;
      const s = 0.22 + rr(i + 903) * 0.2;
      FG.push(put(fatI, [r * Math.cos(a), y, r * Math.sin(a)], [rr(i) * 3, rr(i + 1) * 3, 0], [s, s * 0.8, s * 0.9]));
    }
    const MR: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 7; k++) {
      const rk = 0.34 + 0.19 * k;
      for (let f = 0; f < 4; f++) {
        const tor = new THREE.TorusGeometry(rk + (f % 2) * 0.03, 0.018 + 0.006 * (f % 3), 7, 96);
        MR.push(put(tor, [0, 0.18 - 0.22 - 0.06 * k - (f >> 1) * 0.07, 0], [Math.PI / 2 + (rr(k * 4 + f) - 0.5) * 0.06, 0, (rr(k * 7 + f) - 0.5) * 0.06]));
      }
    }
    return {top, wall, c0, c1, bot, fat: merge(FG), rings: merge(MR), key: ''};
  }, []);
  const key = `${shape.toFixed(3)}|${erect.toFixed(3)}|${w.toFixed(3)}|${pig.toFixed(3)}|${mont.toFixed(2)}`;
  if (G.key !== key) {
    G.key = key;
    const span = full ? Math.PI * 2 : th1 - th0;
    const a0 = full ? 0 : th0;
    const rOf = (u: number) => NR * Math.pow(u, 1.7);
    G.top.userData.f = (u: number, v: number): V3 => {
      const r = rOf(u), th = a0 + span * v;
      return [r * Math.cos(th), nipH(r, th, S, mont), r * Math.sin(th)];
    };
    refresh(G.top);
    const col = G.top.attributes.color.array as Float32Array;
    for (let i = 0; i <= NRS; i++)
      for (let j = 0; j <= NT; j++) {
        const k = i * (NT + 1) + j;
        const c = skinCol(rOf(i / NRS), a0 + span * (j / NT), pig, S);
        col[k * 3] = c.r;
        col[k * 3 + 1] = c.g;
        col[k * 3 + 2] = c.b;
      }
    G.top.attributes.color.needsUpdate = true;
    G.wall.userData.f = (u: number, v: number): V3 => {
      const th = a0 + span * u;
      const yt = nipH(NR, th, S, 0);
      return [NR * Math.cos(th), yt + (NBOT - yt) * v, NR * Math.sin(th)];
    };
    refresh(G.wall);
    setLay(G.wall, S);
    const face = (g: THREE.BufferGeometry, th: number) => {
      g.userData.f = (u: number, v: number): V3 => {
        const r = NR * Math.pow(u, 1.25);
        const yt = nipH(r, th, S, 0);
        return [r * Math.cos(th), yt + (NBOT - yt) * Math.pow(v, 1.3), r * Math.sin(th)];
      };
      refresh(g);
      setLay(g, S);
    };
    face(G.c0, th0);
    face(G.c1, th1);
    G.bot.userData.f = (u: number, v: number): V3 => {
      const r = NR * u, th = a0 + span * v;
      return [r * Math.cos(th), NBOT, r * Math.sin(th)];
    };
    refresh(G.bot);
  }
  const trunks = useMemo(() => ({g: [] as THREE.BufferGeometry[], key: ''}), []);
  const tk = `${shape.toFixed(3)}|${erect.toFixed(3)}`;
  if (trunks.key !== tk) {
    trunks.key = tk;
    trunks.g.forEach((g) => g.dispose());
    trunks.g = Array.from({length: 9}, (_, i) =>
      sweep(trunkCurve(i, S), 40, 10, (u, a) => {
        const R = 0.032 + 0.075 * Math.exp(-(((u - 0.72) / 0.16) ** 2)) + 0.03 * u;
        return [R * Math.cos(a), R * Math.sin(a)];
      }),
    );
  }
  // material states
  const sk = 1 - xray;
  M.skin.opacity = sk;
  M.skin.depthWrite = sk > 0.95;
  M.skin.visible = sk > 0.01;
  setT(M.xskin, 0.42 * xray, 1);
  M.lay.uniforms.pig.value = pig;
  M.lay.uniforms.op.value = sk;
  M.lay.uniforms.lump.value = lump * (0.6 + 0.4 * Math.sin(t * 6));
  M.lay.depthWrite = sk > 0.95;
  M.bot.opacity = sk;
  const dk = Math.max(duct, xray);
  setT(M.dglow, (0.18 + 0.3 * glow) * xray * (0.85 + 0.15 * Math.sin(t * 3)), 1);
  M.duct.opacity = 0.92 * dk;
  setT(M.alv, (0.4 - 0.22 * xray) * dk, 1);
  setT(M.fat, 0.22 * fat, 1);
  M.mus.emissiveIntensity = 0.8 * contract;
  M.lump.opacity = lump;
  M.blood.opacity = blood > 0.01 ? 1 : 0;
  const ringS = 1 - 0.2 * contract;
  // milk flow particles (alveoli → roots → sinus → pore → spray)
  const milkP = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 12, 8);
    return new THREE.InstancedMesh(g, M.milk, 9 * 14 + 9 * 18);
  }, [M]);
  if (milk > 0.01) {
    const m4 = new THREE.Matrix4();
    let n = 0;
    const tt = t - milkT0;
    for (let i = 0; i < 9; i++) {
      const pts = [...[...tree.paths[i]].reverse(), tree.sinus[i]];
      const pore = porePos(i, S);
      const cv = cat([...pts.map((p) => p.toArray() as V3), [pore.x * 0.5 + tree.sinus[i].x * 0.5, (pore.y + tree.sinus[i].y) / 2, pore.z * 0.5 + tree.sinus[i].z * 0.5], pore.toArray() as V3]);
      for (let j = 0; j < 14; j++) {
        const u = (tt * 0.45 + j / 14 + rr(i * 9 + j) * 0.03) % 1;
        const p = cv.getPointAt(u);
        const s = 0.035 * milk * (0.7 + 0.3 * rr(i + j * 5));
        m4.compose(p, new THREE.Quaternion(), V(s, s, s));
        milkP.setMatrixAt(n++, m4);
      }
      // spray out of the pore
      const dir = pore.clone().setY(0).multiplyScalar(0.9).add(V(0, 1, 0)).normalize();
      for (let j = 0; j < 18; j++) {
        const age = (tt * 1.4 + j / 18 + rr(i * 3 + j) * 0.05) % 1;
        const sp = 1.6 + rr(i * 11 + j) * 0.6;
        const jit = V(rr(j + i * 7) - 0.5, 0, rr(j * 3 + i) - 0.5).multiplyScalar(0.25);
        const p = pore.clone().add(dir.clone().add(jit).multiplyScalar(sp * age)).add(V(0, -1.3 * age * age, 0));
        const s = 0.03 * milk * (1 - age * 0.6) * (tt > 0.6 ? 1 : 0);
        m4.compose(p, new THREE.Quaternion(), V(s, s * 1.3, s));
        milkP.setMatrixAt(n++, m4);
      }
    }
    milkP.count = n;
    milkP.instanceMatrix.needsUpdate = true;
  }
  const tip = porePos(0, S);
  return (
    <group>
      <mesh geometry={G.top} material={M.skin} renderOrder={2} />
      {xray > 0.01 && <mesh geometry={G.top} material={M.xskin} renderOrder={6} />}
      <mesh geometry={G.wall} material={M.lay} renderOrder={2} visible={sk > 0.01} />
      {!full && (
        <>
          <mesh geometry={G.c0} material={M.lay} renderOrder={2} visible={sk > 0.01} />
          <mesh geometry={G.c1} material={M.lay} renderOrder={2} visible={sk > 0.01} />
        </>
      )}
      <mesh geometry={G.bot} material={M.bot} visible={sk > 0.01} />
      {dk > 0.01 && (
        <>
          {trunks.g.map((g, i) => (
            <React.Fragment key={i}>
              <mesh geometry={g} material={M.duct} renderOrder={3} />
              {xray > 0.01 && <mesh geometry={g} material={M.dglow} renderOrder={7} />}
            </React.Fragment>
          ))}
          <mesh geometry={tree.roots} material={M.duct} renderOrder={3} />
          {xray > 0.01 && <mesh geometry={tree.roots} material={M.dglow} renderOrder={7} />}
          <mesh geometry={tree.alv} material={M.alv} renderOrder={7} />
        </>
      )}
      {fat > 0.01 && <mesh geometry={G.fat} material={M.fat} renderOrder={5} />}
      {muscle > 0.01 && (
        <group scale={[ringS, 1 + 0.15 * contract, ringS]} position={[0, 0.05 * contract, 0]}>
          <mesh geometry={G.rings} material={M.mus} renderOrder={3} />
        </group>
      )}
      {milk > 0.01 && <primitive object={milkP} />}
      {lump > 0.01 && (
        <group position={[0.3, -1.6, 1.4]}>
          <mesh material={M.lump} scale={[0.34 * lump, 0.28 * lump, 0.3 * lump]} rotation={[0.4, 0.8, 0]}>
            <dodecahedronGeometry args={[1, 3]} />
          </mesh>
          <sprite scale={[1.6 * lump, 1.6 * lump, 1]}>
            <spriteMaterial map={soft} color={NC.lump} transparent opacity={0.25 * lump * (0.7 + 0.3 * Math.sin(t * 6))} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        </group>
      )}
      {blood > 0.01 && (
        <group position={[tip.x + 0.05, tip.y, tip.z + 0.12]}>
          <mesh material={M.blood} position={[0, 0.02 - 0.45 * ss(0.6, 1, blood), 0.08 * blood]} scale={[0.14 * Math.min(1, blood * 1.6), 0.18 * Math.min(1, blood * 1.6), 0.14 * Math.min(1, blood * 1.6)]}>
            <sphereGeometry args={[1, 24, 16]} />
          </mesh>
        </group>
      )}
      {cold > 0.01 && <Cold t={t} k={cold} />}
    </group>
  );
};
const Cold: React.FC<{t: number; k: number}> = ({t, k}) => {
  const soft = useSoft();
  return (
    <group>
      {Array.from({length: 40}, (_, i) => {
        const a = rr(i + 70) * Math.PI * 2, r = 0.5 + rr(i + 71) * 2.6;
        const y = 3.2 - ((t * (0.35 + rr(i + 72) * 0.3) + rr(i + 73) * 4) % 4);
        const s = (0.05 + rr(i + 74) * 0.06) * k;
        return (
          <group key={i} position={[r * Math.cos(a + t * 0.2), y, r * Math.sin(a + t * 0.2)]}>
            <mesh scale={s} rotation={[t + i, t * 0.7, i]}>
              <octahedronGeometry args={[1, 0]} />
              <meshPhysicalMaterial color="#DDF6FF" roughness={0.05} transmission={0} clearcoat={1} emissive={NC.cold} emissiveIntensity={0.4} transparent opacity={0.9 * k} />
            </mesh>
            <sprite scale={[s * 6, s * 6, 1]}>
              <spriteMaterial map={soft} color={NC.cold} transparent opacity={0.2 * k} depthWrite={false} blending={THREE.AdditiveBlending} />
            </sprite>
          </group>
        );
      })}
    </group>
  );
};

/* ================= melanocyte station ================= */
export const MEL_X = 60;
const KX = 14, KZ = 5, KY = 4;
export const melPt = (k: 'mel' | 'gran' | 'cap' | 'ker') => {
  switch (k) {
    case 'mel': return V(MEL_X, 0.25, 2.05);
    case 'gran': return V(MEL_X + 0.75, 1.15, 2.0);
    case 'cap': return V(MEL_X + 1.6, -0.55, 1.9);
    case 'ker': return V(MEL_X - 1.75, 1.6, 1.9);
  }
};
let MEL: {cells: THREE.InstancedMesh; gran: THREE.InstancedMesh; dend: THREE.BufferGeometry; body: THREE.BufferGeometry; caps: THREE.BufferGeometry; mem: THREE.BufferGeometry; dPaths: THREE.CatmullRomCurve3[]; tint: Float32Array} | null = null;
const getMel = () => {
  if (MEL) return MEL;
  const cg0 = new THREE.IcosahedronGeometry(1, 3);
  const pa = cg0.attributes.position;
  for (let i = 0; i < pa.count; i++) {
    const v = V(pa.getX(i), pa.getY(i), pa.getZ(i));
    v.multiplyScalar(1 + (fbm(v.x * 2 + 5, v.y * 2, v.z * 2, 3) - 0.5) * 0.25);
    pa.setXYZ(i, v.x, v.y, v.z);
  }
  cg0.computeVertexNormals();
  const cellMat = new THREE.MeshPhysicalMaterial({color: '#FFFFFF', roughness: 0.38, sheen: 0.6, sheenColor: new THREE.Color('#FFE0D6'), clearcoat: 0.4, clearcoatRoughness: 0.3, bumpMap: noiseTex(), bumpScale: 1.2, envMapIntensity: 0.6});
  const cells = new THREE.InstancedMesh(cg0, cellMat, KX * KZ * KY);
  const m4 = new THREE.Matrix4();
  let n = 0;
  for (let ly = 0; ly < KY; ly++)
    for (let ix = 0; ix < KX; ix++)
      for (let iz = 0; iz < KZ; iz++) {
        const flat = 1 - ly * 0.18;
        const x = MEL_X + (ix - (KX - 1) / 2) * 0.62 + (ly % 2) * 0.31 + (rr(n) - 0.5) * 0.08;
        const z = (iz - (KZ - 1) / 2) * 0.62 + (rr(n + 3) - 0.5) * 0.08 + (ly % 2) * 0.15;
        const y = 0.62 + ly * 0.5 + (rr(n + 5) - 0.5) * 0.05;
        if (Math.abs(x - MEL_X) < 0.45 && z > 0.9 && ly === 0) {
          m4.compose(V(0, -50, 0), new THREE.Quaternion(), V(0.001, 0.001, 0.001));
        } else m4.compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rr(n) * 3, rr(n + 1) * 3, 0)), V(0.34, 0.27 * flat, 0.34));
        cells.setMatrixAt(n, m4);
        n++;
      }
  // basal row (cuboidal)
  const tint = new Float32Array(cells.count);
  for (let i = 0; i < cells.count; i++) tint[i] = rr(i + 77);
  // melanocyte: body + branching dendrites up between front-row cells
  const body = blob(40, 48, (d) => {
    const s = 1 + 0.18 * Math.sin(d.x * 5) * Math.cos(d.y * 4) + (fbm(d.x * 3, d.y * 3, d.z * 3, 3) - 0.5) * 0.3;
    return [MEL_X + d.x * 0.42 * s, 0.25 + d.y * 0.27 * s, 2.05 + d.z * 0.3 * s];
  });
  const dPaths: THREE.CatmullRomCurve3[] = [];
  const DG: THREE.BufferGeometry[] = [];
  let seed = 0;
  const dend = (a: V3, b: V3, mid: V3, r0: number, depth: number) => {
    // 6-point wavy path → soft, curving, finger-like process (not a straight stick)
    const pts: V3[] = [];
    const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const side = V(-d.y, d.x, 0).normalize();
    for (let i = 0; i <= 5; i++) {
      const u = i / 5;
      const q = i < 3 ? V(...a).lerp(V(...mid), u / 0.5) : V(...mid).lerp(V(...b), (u - 0.5) / 0.5);
      const w = Math.sin(u * Math.PI) * (0.06 + 0.05 * rr(seed + i)) * (rr(seed) > 0.5 ? 1 : -1) * Math.sin(u * 5 + seed);
      q.add(side.clone().multiplyScalar(w)).add(V(0, 0, (rr(seed + i + 9) - 0.5) * 0.08 * u));
      pts.push(q.toArray() as V3);
    }
    seed += 7;
    dPaths.push(cat(pts));
    DG.push(tubeR(pts, (u) => r0 * (1 - 0.55 * u) * (1 + 0.18 * Math.sin(u * 9 + seed)) + 0.022, 48, 12));
    // rounded, slightly swollen tip
    const tr = r0 * 0.32 + 0.022;
    DG.push(put(new THREE.SphereGeometry(1, 16, 12), b, [0, 0, 0], [tr * 1.15, tr * 1.3, tr * 1.1]));
    if (depth > 0)
      for (const s of [-1, 1]) {
        const ang = 0.55 + rr(seed + s) * 0.35;
        const len = 0.28 + rr(seed + s * 3) * 0.14;
        const e: V3 = [b[0] + s * Math.sin(ang) * len, b[1] + Math.cos(ang) * len, b[2] + (rr(b[0] * 9 + s) - 0.5) * 0.12];
        dend(b, e, [(b[0] + e[0]) / 2 + s * 0.05, (b[1] + e[1]) / 2 + 0.06, (b[2] + e[2]) / 2], r0 * 0.6, depth - 1);
      }
  };
  for (const [dx, dy] of [[-0.9, 0.55], [-0.35, 0.8], [0.3, 0.85], [0.85, 0.5], [1.3, 0.25]] as [number, number][])
    dend([MEL_X + dx * 0.2, 0.3, 2.08], [MEL_X + dx * 0.95, 0.32 + dy * 0.95, 2.08], [MEL_X + dx * 0.5 + 0.06 * Math.sign(dx), 0.32 + dy * 0.5, 2.13], 0.085, 1);
  // capillary loops in dermal papillae
  const CG: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 7; i++) {
    const x = MEL_X - 3.6 + i * 1.2, z = 1.75 - (i % 2) * 0.35;
    CG.push(tubeR([[x - 0.18, -2.2, z], [x - 0.16, -0.7, z], [x - 0.08, -0.22, z], [x + 0.08, -0.22, z], [x + 0.16, -0.7, z], [x + 0.18, -2.2, z]], () => 0.05, 60, 8));
  }
  // wavy basement membrane (dermal papillae)
  const mem = grid(160, 40, (u, v) => {
    const x = MEL_X - 4.6 + 9.2 * u, z = -1.7 + 3.8 * v;
    return [x, 0.18 + 0.16 * Math.sin((x - MEL_X) * 2.6) * Math.cos(z * 1.7) + (fbm(x * 2, z * 2, 1, 2) - 0.5) * 0.1, z];
  });
  // granules: instanced
  const gran = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({color: '#FFFFFF', roughness: 0.85, metalness: 0, envMapIntensity: 0.25}), 900);
  for (let i = 0; i < 900; i++) gran.setColorAt(i, lerpC([[0, '#5A3020'], [0.5, '#7A4A2E'], [1, '#9A6640']], rr(i + 333)));
  MEL = {cells, gran, dend: merge(DG), body, caps: merge(CG), mem, dPaths, tint};
  return MEL;
};
export const Mel: React.FC<{t: number; pig: number; t0: number; capK: number}> = ({t, pig, t0, capK}) => {
  const soft = useSoft();
  const MM = getMel();
  const M = useMemo(
    () => ({
      body: new THREE.MeshPhysicalMaterial({color: '#6A3A26', roughness: 0.55, clearcoat: 0.15, sheen: 0.8, sheenRoughness: 0.6, sheenColor: new THREE.Color('#C88A66'), transmission: 0.15, thickness: 0.3, bumpMap: noiseTex(), bumpScale: 0.6, emissive: '#2A0E06', emissiveIntensity: 0.35}),
      cap: new THREE.MeshPhysicalMaterial({color: '#C4121E', roughness: 0.3, clearcoat: 0.8, emissive: '#6A0008', emissiveIntensity: 0.6}),
      mem: new THREE.MeshPhysicalMaterial({color: '#E9B3A6', roughness: 0.4, clearcoat: 0.4, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false}),
      derm: tissue({col: '#F0A8A0', vcol: '#9A2030', a: 0.5, base: 0.4, pw: 1.4, nsc: 5, vein: 0.35, fib: 30, fibDir: [1, 0.3, 0.2], spec: 0.2}),
    }),
    [],
  );
  // keratinocyte tint by pigment
  const c = new THREE.Color();
  for (let i = 0; i < MM.cells.count; i++) {
    const k = clamp(pig * (0.75 + 0.5 * MM.tint[i]));
    c.copy(lerpC([[0, '#F3CFC4'], [0.5, '#B98466'], [1, '#5A3424']], k));
    MM.cells.setColorAt(i, c);
  }
  MM.cells.instanceColor!.needsUpdate = true;
  // granules: inside dendrites travelling to tips, then capping the front-row cells
  const m4 = new THREE.Matrix4();
  let n = 0;
  const N = Math.round(60 + 840 * pig);
  for (let i = 0; i < N && n < 900; i++) {
    let p: THREE.Vector3;
    if (i < 140) {
      const cv = MM.dPaths[i % MM.dPaths.length];
      const u = ((t - t0) * 0.25 + rr(i + 3)) % 1;
      p = cv.getPointAt(u).add(V(0, 0, 0.05));
    } else {
      const ix = Math.floor(rr(i + 11) * KX), ly = Math.floor(rr(i + 12) * 3);
      const x = MEL_X + (ix - (KX - 1) / 2) * 0.62 + (ly % 2) * 0.31;
      const y = 0.62 + ly * 0.5 + 0.08;
      const a = rr(i + 13) * Math.PI * 2, rad = Math.sqrt(rr(i + 14)) * 0.16;
      p = V(x + rad * Math.cos(a), y + rad * Math.sin(a) * 0.7, 1.24 + 0.36 + 0.02 * rr(i));
    }
    const s = 0.02 + rr(i + 9) * 0.012;
    m4.compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(rr(i + 41) * 3, rr(i + 42) * 3, rr(i + 43) * 3)), V(s * 1.6, s, s));
    MM.gran.setMatrixAt(n++, m4);
  }
  MM.gran.count = n;
  MM.gran.instanceMatrix.needsUpdate = true;
  M.cap.emissiveIntensity = 0.3 + 0.9 * capK;
  M.cap.color.set('#C4121E').multiplyScalar(0.55 + 0.6 * capK);
  return (
    <group>
      <primitive object={MM.cells} />
      <primitive object={MM.gran} />
      <mesh geometry={MM.body} material={M.body} />
      <mesh geometry={MM.dend} material={M.body} />
      <mesh geometry={MM.caps} material={M.cap} />
      <mesh geometry={MM.mem} material={M.mem} renderOrder={4} />
      <mesh position={[MEL_X, -1.2, 0]} material={M.derm} renderOrder={5}>
        <boxGeometry args={[9.2, 2.6, 3.8, 40, 12, 16]} />
      </mesh>
      <sprite position={[MEL_X, 0.3, 2.3]} scale={[1.4, 1.4, 1]}>
        <spriteMaterial map={soft} color="#C08050" transparent opacity={0.12} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
};

/* ================= alveoli station ================= */
export const ALV_X = 120;
type Alv = {c: THREE.Vector3; r: number};
let ALV: {alv: Alv[]; duct: THREE.BufferGeometry; myo: THREE.BufferGeometry[]; paths: THREE.CatmullRomCurve3[]} | null = null;
const getAlv = () => {
  if (ALV) return ALV;
  const alv: Alv[] = [];
  const DG: THREE.BufferGeometry[] = [];
  const paths: THREE.CatmullRomCurve3[] = [];
  const top: V3 = [ALV_X, 5.5, 0];
  const mid: V3 = [ALV_X, 3.0, 0];
  DG.push(tubeR([top, [ALV_X + 0.05, 4.2, 0], mid], (u) => 0.32 - 0.06 * u, 30, 16));
  const twigs: V3[] = [[ALV_X - 2.0, 0.9, 0.4], [ALV_X + 0.1, 0.2, 0.9], [ALV_X + 2.1, 1.0, -0.3]];
  twigs.forEach((e, ti) => {
    const m: V3 = [(mid[0] + e[0]) / 2, (mid[1] + e[1]) / 2 + 0.2, (mid[2] + e[2]) / 2];
    DG.push(tubeR([mid, m, e], (u) => 0.24 - 0.08 * u, 30, 14));
    for (let j = 0; j < 9; j++) {
      const d = V(rr(ti * 31 + j) - 0.5, rr(ti * 17 + j + 3) - 0.75, rr(ti * 13 + j + 7) - 0.5).normalize();
      const r = 0.42 + rr(ti + j * 3) * 0.14;
      const c = V(...e).add(d.multiplyScalar(0.62 + rr(j + ti) * 0.25));
      alv.push({c, r});
      const neck = V(...e).lerp(c, 0.55);
      DG.push(tubeR([e, neck.toArray() as V3, c.toArray() as V3], () => 0.1, 10, 8));
      paths.push(cat([c.toArray() as V3, e, m, mid, [ALV_X, 4.2, 0], top]));
    }
  });
  // myoepithelial basket cells: star-shaped processes wrapping each alveolus
  const myo = alv.map((A, ai) => {
    const G: THREE.BufferGeometry[] = [];
    for (let s = 0; s < 3; s++) {
      const cdir = V(rr(ai * 7 + s) - 0.5, rr(ai * 5 + s + 1) - 0.5, rr(ai * 3 + s + 2) - 0.2).normalize();
      const ax1 = V(0, 1, 0).cross(cdir).normalize();
      const ax2 = cdir.clone().cross(ax1).normalize();
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + s;
        const pts: V3[] = [];
        for (let q = 0; q <= 6; q++) {
          const ang = (q / 6) * 1.25;
          const dir = cdir.clone().multiplyScalar(Math.cos(ang)).add(ax1.clone().multiplyScalar(Math.sin(ang) * Math.cos(a))).add(ax2.clone().multiplyScalar(Math.sin(ang) * Math.sin(a)));
          pts.push(A.c.clone().add(dir.multiplyScalar(A.r * 1.04)).toArray() as V3);
        }
        G.push(tubeR(pts, (u) => 0.035 * (1 - 0.6 * u) + 0.008, 16, 6));
      }
      G.push(put(new THREE.SphereGeometry(0.075, 10, 8), A.c.clone().add(cdir.clone().multiplyScalar(A.r * 1.05)).toArray() as V3, [0, 0, 0], [1, 0.6, 1]));
    }
    return merge(G);
  });
  ALV = {alv, duct: merge(DG), myo, paths};
  return ALV;
};
export const alvPt = (k: 'alv' | 'myo' | 'duct') => {
  const A = getAlv();
  if (k === 'alv') return A.alv[11].c.clone().add(V(0, 0, A.alv[11].r));
  if (k === 'myo') return A.alv[4].c.clone().add(V(0.2, 0.2, A.alv[4].r));
  return V(ALV_X, 4.3, 0.3);
};
export const Alveoli: React.FC<{t: number; sq: number; oxy: number; milk: number; t0: number}> = ({t, sq, oxy, milk, t0}) => {
  const soft = useSoft();
  const A = getAlv();
  const M = useMemo(
    () => ({
      wall: tissue({col: '#F4B8A8', vcol: '#A0303C', a: 0.55, base: 0.3, pw: 1.5, nsc: 7, vein: 0.45, spec: 0.5}),
      milk: new THREE.MeshPhysicalMaterial({color: '#FFF4E6', roughness: 0.25, clearcoat: 0.8, transparent: true, opacity: 0.85, emissive: '#3A3028', emissiveIntensity: 0.4}),
      duct: new THREE.MeshPhysicalMaterial({color: '#E9B8A8', roughness: 0.35, clearcoat: 0.6, sheen: 0.5, bumpMap: noiseTex(), bumpScale: 1.4, transparent: true, opacity: 0.8, envMapIntensity: 0.6}),
      myo: new THREE.MeshPhysicalMaterial({color: '#9A2632', roughness: 0.4, clearcoat: 0.5, emissive: '#6A0810', emissiveIntensity: 0.2, bumpMap: noiseTex(), bumpScale: 1}),
      drop: new THREE.MeshPhysicalMaterial({color: '#FFFFFF', roughness: 0.12, clearcoat: 1, emissive: '#6A6058', emissiveIntensity: 0.5}),
      oxy: new THREE.MeshPhysicalMaterial({color: '#F2B8FF', roughness: 0.2, clearcoat: 1, emissive: NC.oxy, emissiveIntensity: 0.5, transparent: true}),
    }),
    [],
  );
  const pulse = sq * (0.5 + 0.5 * Math.sin((t - t0) * 5));
  M.myo.emissiveIntensity = 0.2 + 0.9 * pulse;
  M.oxy.opacity = oxy;
  return (
    <group>
      <mesh geometry={A.duct} material={M.duct} renderOrder={2} />
      {A.alv.map((a, i) => {
        const s = 1 - 0.14 * pulse * (0.8 + 0.2 * rr(i));
        return (
          <group key={i} position={a.c} scale={s}>
            <group position={[-a.c.x, -a.c.y, -a.c.z]}>
              <mesh geometry={A.myo[i]} material={M.myo} renderOrder={3} />
            </group>
            <mesh material={M.milk} scale={a.r * (0.82 - 0.25 * milk * sq)} renderOrder={1}>
              <icosahedronGeometry args={[1, 4]} />
            </mesh>
            <mesh material={M.wall} scale={a.r} renderOrder={5}>
              <icosahedronGeometry args={[1, 5]} />
            </mesh>
          </group>
        );
      })}
      {/* milk droplets flowing out along the ductules */}
      {milk > 0.01 &&
        A.paths.flatMap((cv, i) =>
          [0, 1, 2].map((j) => {
            const u = ((t - t0) * 0.22 + j / 3 + rr(i) * 0.3) % 1;
            const p = cv.getPointAt(u);
            const s = 0.09 * milk * (0.8 + 0.4 * rr(i + j));
            return (
              <mesh key={`${i}-${j}`} position={p} scale={s} material={M.drop}>
                <sphereGeometry args={[1, 12, 8]} />
              </mesh>
            );
          }),
        )}
      {/* oxytocin molecules drifting in and docking */}
      {oxy > 0.01 &&
        Array.from({length: 26}, (_, i) => {
          const target = A.alv[i % A.alv.length];
          const k = ss(0, 1.6, t - t0 - rr(i) * 0.8);
          const start = V(ALV_X - 7 + rr(i + 3) * 2, 4 + rr(i + 4) * 4, 2 + rr(i + 5) * 2);
          const end = target.c.clone().add(V(rr(i + 6) - 0.5, rr(i + 7) - 0.5, 1).normalize().multiplyScalar(target.r * 1.15));
          const p = start.lerp(end, k).add(V(0, 0.08 * Math.sin(t * 3 + i), 0));
          return (
            <group key={i} position={p} rotation={[t + i, t * 0.6 + i, 0]}>
              <mesh material={M.oxy} scale={0.085}>
                <dodecahedronGeometry args={[1, 0]} />
              </mesh>
              <mesh material={M.oxy} position={[0.1, 0.03, 0]} scale={0.05}>
                <sphereGeometry args={[1, 10, 8]} />
              </mesh>
              <sprite scale={[0.5, 0.5, 1]}>
                <spriteMaterial map={soft} color={NC.oxy} transparent opacity={0.22 * oxy} depthWrite={false} blending={THREE.AdditiveBlending} />
              </sprite>
            </group>
          );
        })}
    </group>
  );
};

/* ================= Montgomery gland station ================= */
export const MONT_X = 180;
const montMat = () =>
  new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {pig: {value: 0.55}, oil: {value: 0}},
    vertexShader: VS,
    fragmentShader: `uniform float pig; uniform float oil; varying vec3 vN; varying vec3 vV; varying vec3 vO;
${NOISE_GLSL}
${WORLEY}
float topY(float x, float z){ return 0.32*exp(-(x*x+z*z)/0.35) + 0.03*sin(x*3.0)*cos(z*2.0); }
void main(){
  vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 v=normalize(vV); vec3 L=normalize(vec3(0.45,0.75,0.55));
  float dif=0.55+0.45*max(dot(n,L),0.0);
  vec3 p=vO-vec3(${MONT_X.toFixed(1)},0.0,0.0);
  float d=topY(p.x,p.z)-p.y;
  float nz=snoise(vO*3.0)*0.5+0.5, nz2=snoise(vO*14.0)*0.5+0.5;
  vec3 epi=mix(vec3(0.85,0.5,0.42),vec3(0.42,0.24,0.17),pig)*(0.85+0.25*nz2);
  vec2 wc=wor(vO*9.0);
  vec3 c=vec3(0.9,0.6,0.56)*(0.82+0.25*nz2);
  c=mix(c,vec3(0.7,0.12,0.15),smoothstep(0.16,0.08,wc.x)*0.5);
  vec2 wf=wor(vO*2.6); vec2 wf2=wor(vO*9.0);
  vec3 fat=vec3(0.93,0.74,0.33)*(0.78+0.28*smoothstep(0.0,0.5,wf2.y-wf2.x));
  fat=mix(fat,vec3(0.97,0.86,0.7),smoothstep(0.1,0.0,wf.y-wf.x));
  c=mix(c,fat,smoothstep(1.9,2.2,d+0.2*nz));
  // gland: lobulated acini cluster centred (0,-1.25) + duct to the tubercle
  vec2 q=vec2(p.x,p.y+1.25);
  float gl=smoothstep(1.05,0.9,length(q*vec2(0.85,1.15))+0.15*(nz-0.5));
  vec2 wg=wor(vec3(p.xy*4.2,1.0));
  vec3 gcol=vec3(0.96,0.82,0.55)*(0.75+0.3*smoothstep(0.0,0.4,wg.y-wg.x));
  gcol=mix(gcol,vec3(0.8,0.45,0.3),smoothstep(0.08,0.0,wg.y-wg.x));
  gcol=mix(gcol,vec3(1.0,0.78,0.3),smoothstep(0.28,0.1,wg.x)*0.6*(0.6+0.4*oil));
  c=mix(c,gcol,gl);
  float du=0.55*smoothstep(0.1,0.05,abs(p.x+0.04*sin(p.y*3.0)))*step(-0.6,p.y)*step(p.y,topY(0.0,0.0)-0.02);
  c=mix(c,mix(vec3(0.95,0.72,0.4),vec3(1.0,0.82,0.35),oil),du);
  c=mix(epi,c,smoothstep(0.05,0.1,d));
  float sp=pow(max(dot(n,normalize(L+v)),0.0),40.0);
  gl_FragColor=vec4(c*dif+vec3(1.0,0.9,0.85)*sp*0.12,1.0);
}`,
  });
export const montSPt = (k: 'gland' | 'bump' | 'oil') => {
  if (k === 'gland') return V(MONT_X - 0.55, -1.25, 1.52);
  if (k === 'bump') return V(MONT_X, 0.34, 0.3);
  return V(MONT_X + 0.1, 0.7, 1.5);
};
export const Mont: React.FC<{t: number; t0: number; oil: number; aroma: number}> = ({t, t0, oil, aroma}) => {
  const soft = useSoft();
  const M = useMemo(() => ({sec: montMat(), skin: new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.5, sheen: 0.45, sheenColor: new THREE.Color('#FFB8A8'), clearcoat: 0.2, bumpMap: noiseTex(), bumpScale: 0.6, envMapIntensity: 0.5}), drop: new THREE.MeshPhysicalMaterial({color: NC.oil, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02, emissive: '#5A3000', emissiveIntensity: 0.35, envMapIntensity: 0.8, transparent: true, opacity: 0.85}), ductW: new THREE.MeshPhysicalMaterial({color: '#F4D9B8', roughness: 0.3, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false})}), []);
  const G = useMemo(() => {
    const ty = (x: number, z: number) => 0.32 * Math.exp(-(x * x + z * z) / 0.35) + 0.03 * Math.sin(x * 3) * Math.cos(z * 2);
    const top = grid(160, 80, (u, v) => {
      const x = -3.2 + 6.4 * u, z = -1.5 + 3 * v;
      return [MONT_X + x, ty(x, z) + (fbm(x * 8, z * 8, 1, 3) - 0.5) * 0.02, z];
    });
    const col = top.attributes.color.array as Float32Array;
    const pc = top.attributes.position.array as Float32Array;
    for (let i = 0; i < col.length / 3; i++) {
      const x = pc[i * 3] - MONT_X, z = pc[i * 3 + 2];
      const c = new THREE.Color('#8E5039').multiplyScalar(0.85 + 0.3 * fbm(x * 3, z * 3, 0.5, 3)).lerp(new THREE.Color('#C08A70'), 0.35 * Math.exp(-(x * x + z * z) / 0.3));
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    const front = grid(160, 60, (u, v) => {
      const x = -3.2 + 6.4 * u;
      const yt = ty(x, 1.5);
      return [MONT_X + x, yt + (-3.5 - yt) * v, 1.5];
    });
    const side = grid(60, 60, (u, v) => {
      const z = -1.5 + 3 * u;
      const yt = ty(3.2, z);
      return [MONT_X + 3.2, yt + (-3.5 - yt) * v, z];
    });
    return {top, front, side};
  }, []);
  M.sec.uniforms.oil.value = oil;
  return (
    <group>
      <mesh geometry={G.top} material={M.skin} />
      <mesh geometry={G.front} material={M.sec} />
      <mesh geometry={G.side} material={M.sec} />
      {/* oil droplets rising through the duct and pooling on the tubercle */}
      <mesh position={[MONT_X + 0.02, -0.08, 1.53]} material={M.ductW} renderOrder={6}>
        <cylinderGeometry args={[0.085, 0.11, 1.0, 20, 1, true]} />
      </mesh>
      {oil > 0.01 &&
        Array.from({length: 6}, (_, i) => {
          const u = ((t - t0) * 0.22 + i / 6) % 1;
          const y = -0.55 + u * 1.15;
          const out = u > 0.75;
          const spread = out ? (u - 0.75) * 4 : 0;
          const a = rr(i) * Math.PI * 2;
          const p: V3 = [MONT_X + 0.02 + spread * 0.5 * Math.cos(a), out ? 0.38 + 0.04 * spread : y, out ? 0.2 + 0.6 * spread * Math.sin(a) + 1.1 * (1 - spread) : 1.53];
          const s = (0.045 + rr(i + 5) * 0.015) * oil * (out ? 1.3 - spread * 0.5 : 1);
          return (
            <mesh key={i} position={p} scale={[s, s * (out ? 0.45 : 1.25), s]} material={M.drop}>
              <sphereGeometry args={[1, 16, 12]} />
            </mesh>
          );
        })}
      {/* aroma wisps rising */}
      {aroma > 0.01 &&
        Array.from({length: 26}, (_, i) => {
          const age = ((t - t0) * 0.18 + rr(i + 20)) % 1;
          const x = MONT_X + (rr(i + 21) - 0.5) * 1.2 + Math.sin(t * 0.8 + i) * 0.35 * age;
          const y = 0.5 + age * 4.5;
          const z = 0.3 + (rr(i + 22) - 0.5) * 1.2;
          const s = 0.25 + age * 0.9;
          return (
            <sprite key={i} position={[x, y, z]} scale={[s, s, 1]}>
              <spriteMaterial map={soft} color={i % 3 ? '#FFD38A' : '#FFB070'} transparent opacity={0.16 * aroma * Math.sin(Math.PI * age)} depthWrite={false} blending={THREE.AdditiveBlending} />
            </sprite>
          );
        })}
    </group>
  );
};

/* ================= embryo + DNA station ================= */
export const EMB_X = 240;
const SPINE = () =>
  cat([
    [EMB_X + 0.2, 2.25, 0],
    [EMB_X + 1.25, 1.75, 0],
    [EMB_X + 1.75, 0.6, 0],
    [EMB_X + 1.5, -0.7, 0],
    [EMB_X + 0.7, -1.55, 0],
    [EMB_X - 0.2, -1.6, 0],
    [EMB_X - 0.55, -1.05, 0],
  ]);
const EMBR = (u: number) => 0.3 + 0.85 * Math.exp(-(((u - 0.04) / 0.16) ** 2)) * 0.85 + 0.62 * Math.exp(-(((u - 0.42) / 0.3) ** 2)) - 0.28 * u;
export const embPt = (k: 'line' | 'bud' | 'dna' | 'emb') => {
  if (k === 'dna') return V(EMB_X - 3.6, 1.6, 0.6);
  if (k === 'emb') return V(EMB_X + 0.8, 0.3, 0.9);
  const cv = SPINE();
  const u = k === 'bud' ? 0.34 : 0.45;
  const p = cv.getPointAt(u);
  const tg = cv.getTangentAt(u);
  const nrm = V(-tg.y, tg.x, 0).normalize().multiplyScalar(-1);
  return p.add(nrm.multiplyScalar(EMBR(u) * 0.75)).add(V(0, 0, EMBR(u) * 0.62));
};
export const Emb: React.FC<{t: number; k: number; line: number; dna: number; dnaT0: number}> = ({t, k, line, dna, dnaT0}) => {
  const soft = useSoft();
  const G = useMemo(() => {
    const cv = SPINE();
    const body = sweep(cv, 90, 32, (u, a) => {
      const cap = Math.sqrt(Math.max(0, Math.min(1, u / 0.05)));
      const R = EMBR(u) * cap * Math.sqrt(Math.max(0, Math.min(1, (1 - u) / 0.06))) * (1 + 0.04 * Math.sin(a * 3 + u * 40));
      return [R * Math.cos(a), R * Math.sin(a) * 0.9];
    });
    // limb buds
    const bud = (u: number, s: number) => {
      const p = cv.getPointAt(u);
      const tg = cv.getTangentAt(u);
      const nrm = V(-tg.y, tg.x, 0).normalize().multiplyScalar(-1);
      return put(new THREE.SphereGeometry(1, 20, 14), p.add(nrm.multiplyScalar(EMBR(u) * 0.55)).add(V(0, 0, EMBR(u) * 0.55)).toArray() as V3, [0, 0, 0.6], [s, s * 0.6, s * 0.75]);
    };
    // somites along the back
    const som: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 22; i++) {
      const u = 0.18 + i * 0.035;
      const p = cv.getPointAt(u);
      const tg = cv.getTangentAt(u);
      const nrm = V(-tg.y, tg.x, 0).normalize();
      som.push(put(new THREE.SphereGeometry(1, 10, 8), p.add(nrm.multiplyScalar(EMBR(u) * 0.82)).toArray() as V3, [0, 0, 0], [0.12, 0.09, 0.2]));
    }
    // milk line: ridge on the ventro-lateral surface from arm bud to leg bud
    const lpts: V3[] = [];
    for (let i = 0; i <= 12; i++) {
      const u = 0.3 + i * 0.03;
      const p = cv.getPointAt(u);
      const tg = cv.getTangentAt(u);
      const nrm = V(-tg.y, tg.x, 0).normalize().multiplyScalar(-1);
      lpts.push(p.add(nrm.multiplyScalar(EMBR(u) * 0.55)).add(V(0, 0, EMBR(u) * 0.72)).toArray() as V3);
    }
    const mline = tubeR(lpts, () => 0.05, 60, 8);
    const buds = [0.34, 0.39, 0.44].map((u) => {
      const p = cv.getPointAt(u);
      const tg = cv.getTangentAt(u);
      const nrm = V(-tg.y, tg.x, 0).normalize().multiplyScalar(-1);
      return p.add(nrm.multiplyScalar(EMBR(u) * 0.55)).add(V(0, 0, EMBR(u) * 0.74));
    });
    // umbilical cord
    const cord = tubeR([[EMB_X + 1.0, -0.6, 0.3], [EMB_X - 0.2, -0.3, 0.9], [EMB_X - 1.6, -1.4, 0.6], [EMB_X - 2.6, -2.6, -0.4]], () => 0.13, 60, 12);
    // DNA helix
    const H = 4.2, turns = 2.6, R = 0.55;
    const hel = (ph: number) => {
      const p: V3[] = [];
      for (let i = 0; i <= 80; i++) {
        const u = i / 80, a = u * turns * Math.PI * 2 + ph;
        p.push([R * Math.cos(a), -H / 2 + H * u, R * Math.sin(a)]);
      }
      return p;
    };
    const s1 = tubeR(hel(0), () => 0.075, 240, 10);
    const s2 = tubeR(hel(Math.PI * 0.8), () => 0.075, 240, 10);
    const bp: THREE.BufferGeometry[] = [];
    const bp2: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 34; i++) {
      const u = (i + 0.5) / 34, a = u * turns * Math.PI * 2;
      const A = V(R * Math.cos(a), -H / 2 + H * u, R * Math.sin(a));
      const B = V(R * Math.cos(a + Math.PI * 0.8), -H / 2 + H * u, R * Math.sin(a + Math.PI * 0.8));
      const M = A.clone().lerp(B, 0.5);
      (i % 2 ? bp : bp2).push(tubeR([A.toArray() as V3, A.clone().lerp(M, 0.5).toArray() as V3, M.toArray() as V3], () => 0.04, 6, 6));
      (i % 2 ? bp2 : bp).push(tubeR([M.toArray() as V3, M.clone().lerp(B, 0.5).toArray() as V3, B.toArray() as V3], () => 0.04, 6, 6));
    }
    // big rounded head (brain vesicles) over the cranial end + 3 pharyngeal arches under it
    const hp = cv.getPointAt(0.05);
    const head = merge([
      put(new THREE.SphereGeometry(1, 40, 28), hp.toArray() as V3, [0, 0, 0.35], [1.05, 0.95, 0.88]),
      put(new THREE.SphereGeometry(1, 28, 20), hp.clone().add(V(-0.35, 0.35, 0)).toArray() as V3, [0, 0, 0], [0.62, 0.55, 0.6]),
      ...[0, 1, 2].map((i) => {
        const q = cv.getPointAt(0.11 + i * 0.035);
        const tg = cv.getTangentAt(0.11 + i * 0.035);
        const nrm = V(-tg.y, tg.x, 0).normalize().multiplyScalar(-1);
        return put(new THREE.SphereGeometry(1, 16, 12), q.add(nrm.multiplyScalar(EMBR(0.11) * 0.7)).toArray() as V3, [0, 0, 0], [0.2, 0.13, 0.42]);
      }),
    ]);
    return {head, body, buds: merge([bud(0.3, 0.28), bud(0.66, 0.26)]), som: merge(som), mline, nip: buds, cord, s1, s2, bp: merge(bp), bp2: merge(bp2)};
  }, []);
  const M = useMemo(
    () => ({
      body: tissue({col: '#F7B9AE', vcol: '#B03A48', a: 0.6, base: 0.35, pw: 1.5, nsc: 4, vein: 0.5, spec: 0.5}),
      bodyIn: new THREE.MeshPhysicalMaterial({color: '#E7958C', roughness: 0.35, clearcoat: 0.6, sheen: 0.6, sheenColor: new THREE.Color('#FFD0C4'), transparent: true, opacity: 0.55, envMapIntensity: 0.6, depthWrite: false}),
      som: new THREE.MeshPhysicalMaterial({color: '#D0706A', roughness: 0.4, transparent: true, opacity: 0.6, depthWrite: false}),
      line: new THREE.MeshBasicMaterial({color: '#FFE3B0', transparent: true, toneMapped: false}),
      sac: tissue({col: '#FFC8BE', a: 0.25, base: 0.02, pw: 3, nsc: 2, vein: 0.2, add: true, spec: 0.3}),
      cord: tissue({col: '#E8A6B0', vcol: '#7A1A40', a: 0.6, base: 0.3, pw: 1.6, nsc: 6, vein: 0.7, spec: 0.4}),
      s1: new THREE.MeshPhysicalMaterial({color: '#9FDFFF', roughness: 0.15, clearcoat: 1, emissive: NC.dna, emissiveIntensity: 0.55}),
      bp: new THREE.MeshPhysicalMaterial({color: '#FFB0D0', roughness: 0.2, clearcoat: 1, emissive: '#C04080', emissiveIntensity: 0.4}),
      bp2: new THREE.MeshPhysicalMaterial({color: '#FFE08A', roughness: 0.2, clearcoat: 1, emissive: '#A07010', emissiveIntensity: 0.4}),
    }),
    [],
  );
  setT(M.body, 0.6 * k, 1);
  M.bodyIn.opacity = 0.55 * k;
  M.line.opacity = line * (0.75 + 0.25 * Math.sin(t * 4));
  const beat = 1 + 0.04 * Math.sin(t * 9);
  return (
    <group>
      <group position={[EMB_X + 0.5, 0.2, 0]} scale={beat * 0.0 + 1}>
        <mesh scale={2.7} position={[-0.3, -0.1, 0]} material={M.sac} renderOrder={8}>
          <icosahedronGeometry args={[1, 5]} />
        </mesh>
      </group>
      <mesh geometry={G.body} material={M.bodyIn} renderOrder={3} />
      <mesh geometry={G.body} material={M.body} renderOrder={5} />
      <mesh geometry={G.head} material={M.bodyIn} renderOrder={3} />
      <mesh geometry={G.head} material={M.body} renderOrder={5} />
      <mesh geometry={G.buds} material={M.bodyIn} renderOrder={3} />
      <mesh geometry={G.som} material={M.som} renderOrder={4} />
      <mesh geometry={G.cord} material={M.cord} renderOrder={4} />
      <mesh position={[EMB_X + 0.95, 1.25, 0.15]} scale={[0.32 * beat, 0.3 * beat, 0.3 * beat]}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshPhysicalMaterial color="#C2202E" emissive="#6A0010" emissiveIntensity={0.5} roughness={0.3} transparent opacity={0.8 * k} />
      </mesh>
      <mesh position={[EMB_X - 0.05, 2.05, 0.55]} scale={0.12}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshStandardMaterial color="#2A0A10" roughness={0.3} transparent opacity={k} />
      </mesh>
      {line > 0.01 && (
        <>
          <mesh geometry={G.mline} material={M.line} renderOrder={9} />
          {G.nip.map((p, i) => (
            <sprite key={i} position={p} scale={[0.7 * line, 0.7 * line, 1]}>
              <spriteMaterial map={soft} color="#FFD9A0" transparent opacity={0.6 * line} depthWrite={false} blending={THREE.AdditiveBlending} />
            </sprite>
          ))}
        </>
      )}
      {dna > 0.01 && (
        <group position={[EMB_X - 3.6, 1.0, 0]} rotation={[0.15, (t - dnaT0) * 0.9, 0.12]} scale={[dna, dna, dna]}>
          <mesh geometry={G.s1} material={M.s1} />
          <mesh geometry={G.s2} material={M.s1} />
          <mesh geometry={G.bp} material={M.bp} />
          <mesh geometry={G.bp2} material={M.bp2} />
          <sprite scale={[3.5, 5.5, 1]}>
            <spriteMaterial map={soft} color={NC.dna} transparent opacity={0.08 * dna} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        </group>
      )}
    </group>
  );
};
