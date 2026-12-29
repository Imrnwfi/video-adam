// xray3d — photoreal-leaning translucent medical CGI sets for the X-ray anatomy explainer (Style 12). All models procedural / own.
//  • XBody: glass skin shell + anatomical skeleton (sculpted skull w/ orbits, nasal aperture, mandible, teeth; flat curved ribs +
//    costal cartilage + sternum; vertebrae w/ processes; pelvis wings; long bones w/ epiphyses; hands, feet) + fibrous lungs w/
//    bronchial + arterial trees, heart, liver, stomach, coiled small intestine, haustra-folded colon w/ mesenteric vessels.
//  • Lift (brushed-metal elevator), Micro (wet colon mucosa w/ crypts + hairy bacteria), Cyl (glass cylinder), Rect (layered
//    sphincter cross-section w/ glowing nerves), Mol (H2S), Breath (breath-test tube).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {mergeGeometries, mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const ss = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
export const rr = (i: number) => {
  const x = Math.sin(i * 51.3 + 7.1) * 43758.5453;
  return x - Math.floor(x);
};
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type V3 = [number, number, number];

export const C = {
  coral: '#FF7B6B',
  peach: '#FF8C61',
  blue: '#7CD4FF',
  sulfur: '#F5E960',
  olive: '#8E9B3A',
  gold: '#FFC94A',
  ivory: '#F2E8D5',
  red: '#FF2A2A',
};

/* ================= math helpers ================= */
const h3 = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
export const vn = (x: number, y: number, z: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const L = (a: number, b: number, k: number) => a + (b - a) * k;
  return L(
    L(L(h3(xi, yi, zi), h3(xi + 1, yi, zi), u), L(h3(xi, yi + 1, zi), h3(xi + 1, yi + 1, zi), u), v),
    L(L(h3(xi, yi, zi + 1), h3(xi + 1, yi, zi + 1), u), L(h3(xi, yi + 1, zi + 1), h3(xi + 1, yi + 1, zi + 1), u), v),
    w,
  );
};
export const fbm = (x: number, y: number, z: number, o = 4) => {
  let a = 0.5, f = 1, s = 0;
  for (let i = 0; i < o; i++) {
    s += a * vn(x * f, y * f, z * f);
    f *= 2.03;
    a *= 0.5;
  }
  return s;
};
// smooth (cosine) interpolation through a table of [x, y]
export const crT = (tb: number[][], x: number) => {
  if (x <= tb[0][0]) return tb[0][1];
  for (let i = 0; i < tb.length - 1; i++) {
    const [x0, y0] = tb[i];
    const [x1, y1] = tb[i + 1];
    if (x <= x1) {
      const k = (x - x0) / (x1 - x0);
      return y0 + ((y1 - y0) * (1 - Math.cos(Math.PI * k))) / 2;
    }
  }
  return tb[tb.length - 1][1];
};
export const bmp = (y: number, c: number, w: number) => Math.exp(-(((y - c) / w) ** 2));
export const plat = (y: number, c: number, w: number) => 1 / (1 + ((y - c) / w) ** 4);

/* ================= geometry builders ================= */
type F3 = (u: number, v: number) => V3;
export const grid = (nu: number, nv: number, f: F3, shade?: (u: number, v: number) => number) => {
  const n = (nu + 1) * (nv + 1);
  const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 3);
  const idx: number[] = [];
  for (let i = 0; i <= nu; i++)
    for (let j = 0; j <= nv; j++) {
      const k = i * (nv + 1) + j;
      const p = f(i / nu, j / nv);
      pos[k * 3] = p[0];
      pos[k * 3 + 1] = p[1];
      pos[k * 3 + 2] = p[2];
      uv[k * 2] = i / nu;
      uv[k * 2 + 1] = j / nv;
      const s = shade ? shade(i / nu, j / nv) : 1;
      col[k * 3] = col[k * 3 + 1] = col[k * 3 + 2] = s;
    }
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j;
      const b = a + nv + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.userData = {nu, nv, f};
  return g;
};
export const refresh = (g: THREE.BufferGeometry) => {
  const {nu, nv, f} = g.userData as {nu: number; nv: number; f: F3};
  const pos = g.attributes.position.array as Float32Array;
  for (let i = 0; i <= nu; i++)
    for (let j = 0; j <= nv; j++) {
      const k = i * (nv + 1) + j;
      const p = f(i / nu, j / nv);
      pos[k * 3] = p[0];
      pos[k * 3 + 1] = p[1];
      pos[k * 3 + 2] = p[2];
    }
  g.attributes.position.needsUpdate = true;
  g.computeVertexNormals();
  g.computeBoundingSphere();
};
export const sweep = (curve: THREE.Curve<THREE.Vector3>, nu: number, nv: number, sec: (u: number, a: number) => [number, number], ref?: (u: number, P: THREE.Vector3) => THREE.Vector3, shade?: (u: number, v: number) => number) => {
  const Ps: THREE.Vector3[] = [], Ns: THREE.Vector3[] = [], Bs: THREE.Vector3[] = [];
  let prev: THREE.Vector3 | null = null;
  for (let i = 0; i <= nu; i++) {
    const u = i / nu;
    const P = curve.getPointAt(u);
    const T = curve.getTangentAt(u).normalize();
    const R: THREE.Vector3 = ref ? ref(u, P) : prev ?? (Math.abs(T.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0));
    let N: THREE.Vector3 = R.clone().sub(T.clone().multiplyScalar(R.dot(T)));
    if (N.lengthSq() < 1e-8) N = prev ? prev.clone() : V(1, 0, 0);
    N.normalize();
    const B = new THREE.Vector3().crossVectors(T, N).normalize();
    Ps.push(P);
    Ns.push(N);
    Bs.push(B);
    prev = N;
  }
  return grid(
    nu,
    nv,
    (u, v) => {
      const i = Math.round(u * nu);
      const [x, y] = sec(u, v * Math.PI * 2);
      const P = Ps[i], N = Ns[i], B = Bs[i];
      return [P.x + N.x * x + B.x * y, P.y + N.y * x + B.y * y, P.z + N.z * x + B.z * y];
    },
    shade,
  );
};
export const cat = (pts: V3[], closed = false) => new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), closed, 'centripetal');
export const endTaper = (u: number, e = 0.035) => Math.sqrt(Math.max(0, Math.min(1, Math.min(u, 1 - u) / e)));
// long bone with epiphysis flare at both ends, closed caps
const lbone = (pts: V3[], r: number, flare = 0.7, nu = 26) =>
  sweep(pts.length === 2 ? new THREE.LineCurve3(V(...pts[0]), V(...pts[1])) : cat(pts), nu, 14, (u, a) => {
    const R = r * (1 + flare * bmp(u, 0, 0.1) + flare * bmp(u, 1, 0.1)) * endTaper(u);
    return [R * Math.cos(a), R * Math.sin(a)];
  });
export const tubeR = (pts: V3[], r: (u: number) => number, nu = 40, nv = 12, closed = false) =>
  sweep(cat(pts, closed), nu, nv, (u, a) => {
    const R = r(u) * (closed ? 1 : endTaper(u, 0.02));
    return [R * Math.cos(a), R * Math.sin(a)];
  });
const withCol = (g: THREE.BufferGeometry, shade = 1) => {
  if (!g.attributes.color) {
    const n = g.attributes.position.count;
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(shade), 3));
  }
  return g;
};
export const put = (g: THREE.BufferGeometry, p: V3, r: V3 = [0, 0, 0], s: V3 = [1, 1, 1], shade = 1) => {
  const m = new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V(...s));
  return withCol(g.clone().applyMatrix4(m), shade);
};
// orient a geometry whose axis is +Y from a to b
export const along = (g: THREE.BufferGeometry, a: V3, b: V3, shade = 1) => {
  const A = V(...a), B = V(...b);
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize());
  const m = new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), q, V(1, 1, 1));
  return withCol(g.clone().applyMatrix4(m), shade);
};
export const merge = (gs: THREE.BufferGeometry[]) => {
  const clean = gs.map((g) => {
    const c0 = withCol(g);
    const c = c0.index ? c0.toNonIndexed() : c0;
    for (const k of Object.keys(c.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) c.deleteAttribute(k);
    return c;
  });
  return mergeGeometries(clean, false)!;
};
// deformed sphere: fn(dir) -> point
export const blob = (nu: number, nv: number, fn: (d: THREE.Vector3) => V3, shade?: (d: THREE.Vector3) => number) => {
  const dir = (u: number, v: number) => {
    const th = u * Math.PI, ph = v * Math.PI * 2;
    return V(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph));
  };
  return grid(nu, nv, (u, v) => fn(dir(u, v)), shade ? (u, v) => shade(dir(u, v)) : undefined);
};
const ang = (a: THREE.Vector3, b: THREE.Vector3) => Math.acos(Math.min(1, Math.max(-1, a.dot(b))));

/* ================= textures + materials ================= */
let NOISE: THREE.CanvasTexture | null = null;
export const noiseTex = () => {
  if (NOISE) return NOISE;
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  const img = g.createImageData(512, 512);
  for (let y = 0; y < 512; y++)
    for (let x = 0; x < 512; x++) {
      const v = fbm(x / 22, y / 22, 0.5, 5) * 0.7 + h3(x, y, 3) * 0.3;
      const k = (y * 512 + x) * 4;
      img.data[k] = img.data[k + 1] = img.data[k + 2] = Math.round(v * 255);
      img.data[k + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  NOISE = new THREE.CanvasTexture(c);
  NOISE.wrapS = NOISE.wrapT = THREE.RepeatWrapping;
  NOISE.repeat.set(3, 3);
  return NOISE;
};
let BRUSH: THREE.CanvasTexture | null = null;
const brushTex = () => {
  if (BRUSH) return BRUSH;
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const y = h3(i, 1, 2) * 512;
    const w = h3(i, 4, 5) > 0.5 ? 255 : 0;
    g.strokeStyle = `rgba(${w},${w},${w},${0.04 + h3(i, 7, 1) * 0.08})`;
    g.beginPath();
    const x0 = h3(i, 2, 9) * 512;
    g.moveTo(x0 - 200, y);
    g.lineTo(x0 + 200, y);
    g.stroke();
  }
  BRUSH = new THREE.CanvasTexture(c);
  BRUSH.wrapS = BRUSH.wrapT = THREE.RepeatWrapping;
  return BRUSH;
};
let SOFT: THREE.CanvasTexture | null = null;
export const useSoft = () => {
  if (!SOFT) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.35, 'rgba(255,255,255,0.55)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    SOFT = new THREE.CanvasTexture(c);
  }
  return SOFT;
};

export const NOISE_GLSL = `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;
export const VS = `varying vec3 vN; varying vec3 vV; varying vec3 vO;
void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = -mv.xyz; vO = position; gl_Position = projectionMatrix*mv; }`;

// translucent living tissue: fresnel rim + diffuse + noise mottling + ridged-noise blood vessels + optional fibres
type TisOpt = {col: string; vcol?: string; a: number; base?: number; pw?: number; nsc?: number; vein?: number; fib?: number; fibDir?: V3; add?: boolean; spec?: number; side?: THREE.Side};
export const tissue = (o: TisOpt) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: o.side ?? THREE.DoubleSide,
    blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: {
      col: {value: new THREE.Color(o.col)},
      vcol: {value: new THREE.Color(o.vcol ?? '#7A0E1E')},
      alpha: {value: o.a},
      base: {value: o.base ?? 0.25},
      pw: {value: o.pw ?? 1.8},
      gain: {value: 1},
      nsc: {value: o.nsc ?? 3},
      vein: {value: o.vein ?? 0.6},
      fib: {value: o.fib ?? 0},
      fibDir: {value: V(...(o.fibDir ?? [0, 1, 0])).normalize()},
      spec: {value: o.spec ?? 0.35},
    },
    vertexShader: VS,
    fragmentShader: `uniform vec3 col; uniform vec3 vcol; uniform float alpha; uniform float base; uniform float pw; uniform float gain; uniform float nsc; uniform float vein; uniform float fib; uniform vec3 fibDir; uniform float spec;
varying vec3 vN; varying vec3 vV; varying vec3 vO;
${NOISE_GLSL}
void main(){
  vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; vec3 v = normalize(vV);
  float ndv = abs(dot(n,v)); float fr = pow(1.0-ndv, pw);
  vec3 L = normalize(vec3(0.45,0.75,0.55));
  float dif = 0.42 + 0.58*max(dot(n,L),0.0);
  float sp = pow(max(dot(n, normalize(L+v)),0.0), 48.0);
  float n1 = snoise(vO*nsc)*0.5+0.5;
  float n2 = snoise(vO*nsc*3.7+1.3)*0.5+0.5;
  float r1 = 1.0-abs(snoise(vO*nsc*0.8+3.0));
  float r2 = 1.0-abs(snoise(vO*nsc*2.1+7.0));
  float veins = pow(r1,22.0) + 0.7*pow(r2,26.0);
  vec3 c = col*(0.62+0.55*n2*n1+0.2*n1)*dif;
  if(fib>0.0){ float fb = 0.5+0.5*sin(dot(vO,fibDir)*fib + snoise(vO*nsc*0.6)*2.5); c *= 0.82+0.36*fb; }
  c = mix(c, vcol, clamp(veins*vein,0.0,0.85));
  c += col*fr*0.55 + vec3(1.0,0.92,0.88)*sp*spec*0.6;
  float a = alpha*(base+(1.0-base)*fr)*(0.8+0.35*n1) + veins*vein*0.3*alpha;
  gl_FragColor = vec4(c*gain, clamp(a,0.0,1.0));
}`,
  });
export const setT = (m: THREE.ShaderMaterial, a: number, gain = 1) => {
  m.uniforms.alpha.value = a;
  m.uniforms.gain.value = gain;
};
// opaque lit cut-face (muscle / tissue cross-section) with fibre striations
export const capMat = (col: string, axis: V3, freq: number, dots = 0) =>
  new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {col: {value: new THREE.Color(col)}, axis: {value: V(...axis).normalize()}, freq: {value: freq}, dots: {value: dots}},
    vertexShader: VS,
    fragmentShader: `uniform vec3 col; uniform vec3 axis; uniform float freq; uniform float dots; varying vec3 vN; varying vec3 vV; varying vec3 vO;
${NOISE_GLSL}
void main(){
  vec3 n = normalize(vN); if(!gl_FrontFacing) n=-n; vec3 v = normalize(vV);
  vec3 L = normalize(vec3(0.45,0.75,0.55));
  float dif = 0.5 + 0.5*max(dot(n,L),0.0);
  float s = 0.5+0.5*sin(dot(vO,axis)*freq + snoise(vO*5.0)*1.8);
  float s2 = 0.5+0.5*sin(dot(vO,axis)*freq*2.7 + snoise(vO*9.0)*1.2);
  float nz = snoise(vO*16.0)*0.5+0.5;
  float d = dots>0.0 ? smoothstep(0.72,0.9, snoise(vO*22.0)*0.5+0.5)*dots : 0.0;
  vec3 c = col*(0.66+0.26*s+0.12*s2)*(0.82+0.3*nz);
  c = mix(c, vec3(0.75,0.12,0.16), d);
  float sp = pow(max(dot(n, normalize(L+v)),0.0), 30.0);
  gl_FragColor = vec4(c*dif + vec3(1.0,0.9,0.85)*sp*0.25, 1.0);
}`,
  });
// ivory bone with porous bump + x-ray rim glow
const boneMat = () => {
  const m = new THREE.MeshStandardMaterial({color: '#DCCDB4', roughness: 0.55, metalness: 0, vertexColors: true, bumpMap: noiseTex(), bumpScale: 1.6, emissive: '#1E120C', emissiveIntensity: 1, side: THREE.DoubleSide, envMapIntensity: 0.35});
  m.onBeforeCompile = (s) => {
    s.uniforms.rimK = {value: 0.28};
    s.fragmentShader = 'uniform float rimK;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += vec3(1.0,0.9,0.84) * pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.4) * rimK;\n#include <opaque_fragment>');
  };
  return m;
};

/* ================= scene setup ================= */
export const XrayEnv: React.FC<{i?: number}> = ({i = 0.55}) => {
  const {gl, scene} = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
  }, [gl, scene]);
  scene.environmentIntensity = i;
  return null;
};
export const Backdrop: React.FC<{top: string; bot: string}> = ({top, bot}) => {
  const {scene} = useThree();
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  const g = (tex.image as HTMLCanvasElement).getContext('2d')!;
  const gr = g.createRadialGradient(256, 220, 10, 256, 256, 400);
  gr.addColorStop(0, top);
  gr.addColorStop(1, bot);
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 512);
  tex.needsUpdate = true;
  scene.background = tex;
  scene.fog = null;
  return null;
};

/* ================= anatomy constants (feet y=0, head top ≈ 17.4) ================= */
export const COLON_PTS: V3[] = [
  [-1.25, 8.0, 0.3],
  [-1.3, 9.8, 0.35],
  [-0.9, 10.45, 0.5],
  [0, 10.3, 0.6],
  [0.9, 10.45, 0.5],
  [1.3, 9.8, 0.35],
  [1.25, 8.4, 0.3],
  [0.9, 7.75, 0.3],
  [0.3, 7.5, 0.2],
  [0.02, 7.0, 0.05],
  [0, 6.3, -0.1],
];
export const COLON = cat(COLON_PTS);
export const ESO = new THREE.CatmullRomCurve3([V(0, 15.7, 0.55), V(0, 15.0, 0.2), V(0.05, 13.6, -0.05), V(0.3, 11.9, 0.05), V(0.6, 11.2, 0.3)], false, 'centripetal');
export const VESSEL = new THREE.CatmullRomCurve3([V(0, 10.3, 0.6), V(-0.3, 10.8, 0.4), V(-0.8, 11.3, 0.35), V(-0.2, 12.1, 0.25), V(0.15, 12.5, 0.2), V(-0.5, 12.9, 0.2), V(-0.9, 13.3, 0.15)], false, 'centripetal');
export const BREATH = new THREE.CatmullRomCurve3([V(-0.9, 13.3, 0.15), V(-0.4, 13.9, 0.25), V(0, 14.4, 0.3), V(0, 15.2, 0.4), V(0, 15.75, 0.95), V(0, 15.9, 2.6), V(0, 16.2, 4.4)], false, 'centripetal');
export const PTS = {
  colon: V(-1.3, 9.6, 0.35),
  rectum: V(0, 6.6, 0),
  lungs: V(-1.05, 13.0, 0.35),
  eso: V(0.05, 13.6, -0.05),
  stomach: V(0.7, 11.1, 0.3),
  mouth: V(0, 15.75, 0.95),
  vessel: V(-0.8, 11.3, 0.35),
};
const HEAD: V3 = [0, 16.38, 0.02];
const spz = (y: number) => crT([[8.4, -0.62], [9.3, -0.42], [10.5, -0.45], [11.5, -0.62], [12.8, -0.75], [14.0, -0.68], [14.8, -0.45], [15.6, -0.3]], y);

/* ---------- skeleton ---------- */
const buildSkull = () => {
  const eyes = [-1, 1].map((s) => V(s * 0.37, 0.06, 0.93).normalize());
  const nose = V(0, -0.3, 0.95).normalize();
  const cheeks = [-1, 1].map((s) => V(s * 0.66, -0.22, 0.72).normalize());
  const temp = [-1, 1].map((s) => V(s * 0.98, 0.08, 0.15).normalize());
  const disp = (d: THREE.Vector3) => {
    let r = 1, dep = 0;
    for (const e of eyes) {
      const a = ang(d, e);
      const k = 0.4 * Math.exp(-((a / 0.22) ** 4));
      r -= k;
      dep += k;
      if (d.y > e.y - 0.02) r += 0.05 * bmp(a, 0.25, 0.06);
    }
    {
      const a = ang(d, nose);
      const k = 0.28 * Math.exp(-((a / 0.12) ** 2)) * (d.y < nose.y + 0.08 ? 1 : 0.5);
      r -= k;
      dep += k;
    }
    for (const c of cheeks) r += 0.07 * Math.exp(-((ang(d, c) / 0.2) ** 2));
    for (const c of temp) r -= 0.06 * Math.exp(-((ang(d, c) / 0.35) ** 2));
    if (d.y < -0.3 && d.z > 0.2) r += 0.04;
    if (d.y < -0.45 && d.z < 0.3) r *= 0.86;
    if (d.y < -0.55 && d.z > 0) r *= 0.78;
    r += (fbm(d.x * 6 + 3, d.y * 6 + 3, d.z * 6 + 3, 3) - 0.5) * 0.03;
    return {r, dep};
  };
  const skull = blob(
    110,
    140,
    (d) => {
      const {r} = disp(d);
      return [d.x * r * 0.86 + HEAD[0], d.y * r * 1.0 + HEAD[1], d.z * r * 1.04 + HEAD[2]];
    },
    (d) => Math.max(0.06, 1 - disp(d).dep * 4.5),
  );
  const mand = sweep(
    cat([
      [-0.62, -0.25, -0.12],
      [-0.64, -0.72, -0.02],
      [-0.45, -0.98, 0.42],
      [0, -1.08, 0.74],
      [0.45, -0.98, 0.42],
      [0.64, -0.72, -0.02],
      [0.62, -0.25, -0.12],
    ]),
    70,
    12,
    (u, a) => {
      const e = endTaper(u, 0.04);
      const h = (0.15 + 0.05 * bmp(u, 0.5, 0.08)) * e;
      return [0.055 * Math.cos(a) * e, h * Math.sin(a)];
    },
    (u, P) => V(P.x, 0, P.z - 0.1).normalize(),
  );
  mand.translate(HEAD[0], HEAD[1], HEAD[2]);
  const teeth: THREE.BufferGeometry[] = [];
  const tb = new RoundedBoxGeometry(0.075, 0.15, 0.07, 2, 0.025);
  for (const [yy, rz] of [
    [-0.66, 0.0],
    [-0.86, 0.04],
  ])
    for (let i = 0; i < 14; i++) {
      const ph = -1.25 + (i / 13) * 2.5;
      const x = 0.42 * Math.sin(ph);
      const z = 0.38 + 0.36 * Math.cos(ph) - rz;
      teeth.push(put(tb, [HEAD[0] + x, HEAD[1] + yy, HEAD[2] + z], [0, ph, 0], [Math.abs(ph) > 0.8 ? 1.4 : 1, 1, 1], 1.08));
    }
  return [skull, mand, ...teeth];
};
const THOR = Array.from({length: 12}, (_, i) => 13.98 - i * 0.27);
const buildSkeleton = () => {
  const G: THREE.BufferGeometry[] = [];
  const cart: THREE.BufferGeometry[] = [];
  G.push(...buildSkull());
  const verts: [number, number, number, number][] = [];
  for (let i = 0; i < 7; i++) verts.push([15.55 - i * 0.22, 0.12, 0.22, 0.3]);
  for (let i = 0; i < 12; i++) verts.push([THOR[i], 0.16 + i * 0.006, 0.38, 0.48]);
  for (let i = 0; i < 5; i++) verts.push([10.6 - i * 0.42, 0.23, 0.32, 0.62]);
  const cyl = new THREE.LatheGeometry([[0, -0.5], [0.92, -0.5], [1.0, -0.42], [0.86, 0], [1.0, 0.42], [0.92, 0.5], [0, 0.5]].map(([x, y]) => new THREE.Vector2(x, y)), 24);
  const discG = new THREE.CylinderGeometry(1, 1, 1, 20, 1);
  const spG = new RoundedBoxGeometry(0.07, 0.13, 1, 2, 0.03);
  const trG = new THREE.CapsuleGeometry(0.045, 1, 4, 8);
  const lam = new THREE.TorusGeometry(1, 0.045, 6, 16, Math.PI);
  verts.forEach(([y, r, sp, tr], i) => {
    const z = spz(y);
    const h = i < 7 ? 0.13 : i < 19 ? 0.17 : 0.24;
    G.push(put(cyl, [0, y, z], [0, 0, 0], [r, h, r * 0.86], 0.97));
    if (i < verts.length - 1) cart.push(put(discG, [0, y - h / 2 - 0.035, z], [0, 0, 0], [r * 0.95, 0.06, r * 0.82]));
    G.push(put(lam, [0, y, z - r * 0.85], [Math.PI / 2, 0, Math.PI], [r * 0.75, r * 0.75, 1]));
    G.push(put(spG, [0, y - sp * 0.3, z - r - sp * 0.45], [i < 7 ? 0.25 : i < 19 ? 0.85 : 0.15, 0, 0], [1, 1, sp]));
    G.push(put(trG, [0, y, z - r * 0.55], [0, 0, Math.PI / 2], [1, tr, 1]));
  });
  G.push(
    grid(18, 14, (u, v) => {
      const top = V(-0.45 + u * 0.9, 8.42, -0.62);
      const tip = V(0, 7.15, -0.5);
      const p = top.clone().lerp(tip, v);
      p.x *= 1 - 0.15 * v;
      p.z -= 0.18 * Math.sin(Math.PI * v) + 0.05 * Math.cos((u - 0.5) * Math.PI);
      return [p.x, p.y, p.z];
    }, (u, v) => 0.5 + 0.5 * Math.abs(Math.sin(v * 5 * Math.PI)) * 0.6 + 0.2 * (1 - Math.sin(Math.PI * u))),
  );
  for (let i = 0; i < 4; i++) G.push(put(new THREE.SphereGeometry(0.07 - i * 0.012, 10, 8), [0, 7.05 - i * 0.12, -0.45 + i * 0.04]));
  for (let i = 0; i < 12; i++)
    for (const sd of [-1, 1]) {
      const yb = THOR[i] + 0.02;
      const rx = crT([[0, 0.72], [2, 1.15], [4, 1.42], [6, 1.55], [8, 1.55], [10, 1.45], [11, 1.35]], i);
      const rz = crT([[0, 0.62], [3, 0.86], [6, 0.95], [11, 0.9]], i);
      const cz = 0.1;
      const f1 = i < 7 ? 2.62 : i < 10 ? 2.42 : i === 10 ? 1.75 : 1.35;
      const drop = 0.45 + i * 0.09;
      const pts: V3[] = [];
      for (let k = 0; k <= 14; k++) {
        const ph = 0.2 + (f1 - 0.2) * (k / 14);
        pts.push([sd * rx * Math.sin(ph), yb + 0.14 * Math.sin(ph) - drop * Math.pow(ph / Math.PI, 1.5), cz - rz * Math.cos(ph)]);
      }
      const crv = cat(pts);
      G.push(
        sweep(
          crv,
          44,
          10,
          (u, a) => {
            const e = endTaper(u, 0.03);
            return [0.042 * Math.cos(a) * e, (0.11 + 0.05 * Math.sin(u * Math.PI)) * Math.sin(a) * e];
          },
          (u, P) => V(P.x, 0, P.z - cz).normalize(),
          () => 0.96,
        ),
      );
      if (i < 10) {
        const E = crv.getPointAt(1);
        const S = i < 7 ? V(sd * 0.17, 14.25 - i * 0.32, 1.0) : V(sd * (0.62 + (i - 7) * 0.14), 11.85 - (i - 7) * 0.12, 0.95);
        const Mm = E.clone().lerp(S, 0.5).add(V(0, -0.05, 0.12));
        cart.push(
          sweep(
            cat([
              [E.x, E.y, E.z],
              [Mm.x, Mm.y, Mm.z],
              [S.x, S.y, S.z],
            ]),
            14,
            8,
            (u, a) => [0.035 * Math.cos(a) * endTaper(u, 0.05), 0.085 * Math.sin(a) * endTaper(u, 0.05)],
            (u, P) => V(P.x, 0, P.z - cz).normalize(),
          ),
        );
      }
    }
  G.push(put(new RoundedBoxGeometry(0.28, 2.3, 0.07, 3, 0.03), [0, 13.05, 1.0], [-0.18, 0, 0], [0.8, 1, 1], 0.45));
  G.push(put(new RoundedBoxGeometry(0.5, 0.45, 0.08, 3, 0.04), [0, 14.28, 0.92], [-0.25, 0, 0], [1, 1, 1], 0.62));
  G.push(put(new RoundedBoxGeometry(0.16, 0.32, 0.06, 2, 0.03), [0, 11.78, 1.12], [-0.3, 0, 0]));
  for (const sd of [-1, 1]) {
    G.push(lbone([[sd * 0.2, 14.55, 0.9], [sd * 0.9, 14.64, 0.78], [sd * 1.5, 14.6, 0.35], [sd * 1.98, 14.55, 0.05]], 0.065, 0.5));
    G.push(
      grid(16, 16, (u, v) => {
        const A = V(sd * 0.75, 14.45, -0.98), B = V(sd * 1.92, 14.45, -0.55), Cc = V(sd * 0.88, 12.4, -0.95);
        const p = A.clone().add(B.clone().sub(A).multiplyScalar(u * (1 - v))).add(Cc.clone().sub(A).multiplyScalar(v));
        p.z -= 0.12 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v);
        return [p.x, p.y, p.z];
      }, (u, v) => 0.25 + 0.5 * (1 - Math.pow(Math.sin(Math.PI * u) * Math.sin(Math.PI * v), 0.5))),
    );
    G.push(lbone([[sd * 0.8, 14.12, -1.05], [sd * 1.95, 14.42, -0.62]], 0.045, 0.4));
    G.push(put(new THREE.SphereGeometry(0.22, 18, 14), [sd * 2.0, 14.1, 0]));
    G.push(lbone([[sd * 2.05, 14.0, 0], [sd * 2.68, 11.5, 0.0]], 0.1, 0.9));
    G.push(lbone([[sd * 2.64, 11.4, 0.1], [sd * 2.84, 9.15, 0.38]], 0.055, 0.8));
    G.push(lbone([[sd * 2.8, 11.45, -0.04], [sd * 2.98, 9.15, 0.24]], 0.06, 0.8));
    for (let k = 0; k < 8; k++) G.push(put(new THREE.SphereGeometry(0.065, 10, 8), [sd * (2.86 + (k % 2) * 0.08), 8.98 - Math.floor(k / 4) * 0.13, 0.18 + (k % 4) * 0.09]));
    for (let k = 0; k < 4; k++) {
      const z = 0.12 + k * 0.12;
      const x = sd * 2.93;
      G.push(lbone([[x, 8.85, z], [x, 8.25, z + 0.02]], 0.03, 0.6, 12));
      G.push(lbone([[x, 8.2, z + 0.02], [x, 7.86, z + 0.04]], 0.026, 0.5, 10));
      G.push(lbone([[x, 7.83, z + 0.04], [x, 7.62 + k * 0.03, z + 0.05]], 0.022, 0.5, 8));
      G.push(lbone([[x, 7.6 + k * 0.03, z + 0.05], [x, 7.48 + k * 0.04, z + 0.05]], 0.018, 0.5, 8));
    }
    G.push(lbone([[sd * 2.84, 8.9, 0.55], [sd * 2.8, 8.5, 0.72]], 0.03, 0.6, 12));
    G.push(lbone([[sd * 2.8, 8.46, 0.74], [sd * 2.78, 8.2, 0.82]], 0.025, 0.5, 10));
    const crest = cat([[sd * 0.42, 8.55, -0.62], [sd * 1.05, 8.98, -0.55], [sd * 1.52, 8.86, -0.1], [sd * 1.4, 8.42, 0.45]]);
    const ac = V(sd * 0.95, 7.45, 0.1);
    G.push(
      grid(30, 18, (u, v) => {
        const c = crest.getPointAt(u);
        const p = c.clone().lerp(ac.clone().add(c.clone().sub(ac).multiplyScalar(0.18)), Math.pow(v, 1.15));
        p.x += sd * 0.14 * Math.sin(Math.PI * v) * Math.sin(Math.PI * u);
        p.z += 0.12 * Math.sin(Math.PI * u) * (1 - v);
        return [p.x, p.y, p.z];
      }, (u, v) => 0.38 + 0.62 * (1 - Math.pow(Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, v * 1.2)), 0.6))),
    );
    G.push(sweep(crest, 30, 10, (u, a) => [0.06 * Math.cos(a) * endTaper(u, 0.05), 0.06 * Math.sin(a) * endTaper(u, 0.05)]));
    G.push(tubeR([[sd * 0.95, 7.4, 0.15], [sd * 0.5, 7.35, 0.55], [sd * 0.12, 7.1, 0.6], [sd * 0.3, 6.85, 0.4], [sd * 0.7, 6.8, 0.0], [sd * 0.95, 7.1, -0.05]], () => 0.08, 50, 10, true));
    G.push(put(new THREE.SphereGeometry(0.21, 18, 14), [sd * 0.95, 7.45, 0.1]));
    G.push(lbone([[sd * 0.95, 7.45, 0.1], [sd * 1.25, 7.25, 0.05]], 0.09, 0.4, 12));
    G.push(put(new THREE.SphereGeometry(0.15, 14, 10), [sd * 1.28, 7.28, 0.02], [0, 0, 0], [1, 1.3, 1]));
    G.push(lbone([[sd * 1.22, 7.22, 0.05], [sd * 1.02, 4.2, 0.12]], 0.11, 0.9));
    G.push(put(new THREE.SphereGeometry(0.15, 14, 10), [sd * 0.92, 4.08, 0.08]));
    G.push(put(new THREE.SphereGeometry(0.15, 14, 10), [sd * 1.13, 4.08, 0.08]));
    G.push(put(new THREE.SphereGeometry(0.15, 14, 10), [sd * 1.02, 4.18, 0.42], [0, 0, 0], [0.9, 1.1, 0.45]));
    G.push(lbone([[sd * 1.0, 3.95, 0.1], [sd * 1.0, 0.75, 0.02]], 0.1, 0.85));
    G.push(lbone([[sd * 1.24, 3.85, -0.02], [sd * 1.2, 0.72, -0.04]], 0.04, 0.6));
    G.push(put(new THREE.SphereGeometry(0.15, 14, 10), [sd * 1.0, 0.52, 0.0], [0, 0, 0], [1, 0.8, 1.2]));
    G.push(lbone([[sd * 1.0, 0.4, -0.05], [sd * 1.0, 0.25, -0.4]], 0.11, 0.3, 12));
    for (let k = 0; k < 5; k++) {
      const x0 = sd * (0.82 + k * 0.09), x1 = sd * (0.72 + k * 0.13);
      G.push(lbone([[x0, 0.36, 0.2], [x1, 0.13, 0.82]], 0.035 - k * 0.002, 0.6, 12));
      G.push(lbone([[x1, 0.12, 0.86], [x1, 0.08, 1.12 - k * 0.04]], 0.028, 0.5, 8));
    }
  }
  return {bones: merge(G), cart: merge(cart)};
};

/* ---------- skin ---------- */
const buildSkin = () => {
  const W = [[6.55, 0.4], [6.9, 1.45], [7.4, 1.78], [8.2, 1.75], [9.1, 1.55], [9.9, 1.45], [10.8, 1.52], [11.8, 1.72], [12.8, 1.88], [13.7, 1.98], [14.25, 2.0], [14.65, 1.55], [14.95, 0.85], [15.15, 0.5]];
  const DF = [[6.55, 0.35], [6.9, 0.75], [7.4, 0.9], [8.2, 0.95], [9.1, 0.98], [9.9, 0.95], [10.8, 0.95], [11.8, 1.0], [12.8, 1.1], [13.7, 0.98], [14.25, 0.8], [14.65, 0.65], [14.95, 0.5], [15.15, 0.45]];
  const DB = [[6.55, 0.35], [6.9, 0.9], [7.4, 1.12], [8.2, 1.0], [9.1, 0.85], [9.9, 0.8], [10.8, 0.85], [11.8, 0.95], [12.8, 1.0], [13.7, 1.0], [14.25, 0.85], [14.65, 0.65], [14.95, 0.5], [15.15, 0.45]];
  const n = 2.5;
  const torso = grid(100, 72, (u, v) => {
    const y = 6.55 + u * (15.15 - 6.55);
    const a = v * Math.PI * 2;
    const c = Math.cos(a), s = Math.sin(a);
    const w = crT(W, y), d = s > 0 ? crT(DF, y) : crT(DB, y);
    return [w * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), y, 0.05 + d * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)];
  });
  const G: THREE.BufferGeometry[] = [torso];
  G.push(tubeR([[0, 14.85, 0.0], [0, 15.4, 0.05], [0, 15.95, 0.1]], (u) => 0.5 - 0.06 * u, 20, 28));
  const nosed = V(0, -0.15, 1).normalize();
  const ears = [-1, 1].map((s) => V(s, 0.02, -0.05).normalize());
  G.push(
    blob(70, 90, (d) => {
      let r = 1;
      r += 0.2 * Math.exp(-((ang(d, nosed) / 0.12) ** 2));
      for (const e of ears) r += 0.1 * Math.exp(-((ang(d, e) / 0.14) ** 2));
      let x = d.x * 1.0 * r;
      const y = d.y * 1.2 * r;
      let z = d.z * 1.12 * r;
      if (d.y < -0.2) x *= 1 - 0.38 * (-d.y - 0.2);
      if (d.y < -0.5 && d.z > 0.2) z += 0.08;
      return [x + HEAD[0], y + HEAD[1] - 0.02, z + HEAD[2] + 0.05];
    }),
  );
  for (const sd of [-1, 1]) {
    G.push(tubeR([[sd * 2.0, 14.2, 0], [sd * 2.55, 12.6, -0.1], [sd * 2.75, 11.1, 0.05], [sd * 2.85, 9.8, 0.28], [sd * 2.9, 9.0, 0.33]], (u) => crT([[0, 0.5], [0.15, 0.46], [0.35, 0.4], [0.55, 0.31], [0.7, 0.35], [1, 0.22]], u), 50, 28));
    G.push(put(new THREE.SphereGeometry(1, 28, 20), [sd * 2.92, 8.5, 0.32], [0, 0, 0], [0.13, 0.52, 0.32]));
    for (let k = 0; k < 4; k++) G.push(along(new THREE.CapsuleGeometry(0.065, 0.62 - Math.abs(k - 1.5) * 0.1, 6, 12), [sd * 2.93, 8.1, 0.12 + k * 0.12], [sd * 2.93, 7.45 + Math.abs(k - 1.5) * 0.08, 0.17 + k * 0.12]));
    G.push(along(new THREE.CapsuleGeometry(0.075, 0.45, 6, 12), [sd * 2.84, 8.85, 0.55], [sd * 2.79, 8.2, 0.84]));
    G.push(tubeR([[sd * 0.95, 7.6, 0], [sd * 1.0, 5.6, 0.05], [sd * 1.0, 4.0, 0.1], [sd * 1.0, 2.0, 0], [sd * 1.0, 0.45, 0]], (u) => crT([[0, 0.84], [0.15, 0.78], [0.42, 0.56], [0.5, 0.5], [0.63, 0.56], [0.78, 0.46], [1, 0.3]], u), 70, 30));
    G.push(put(new THREE.SphereGeometry(1, 28, 20), [sd * 1.0, 0.26, 0.38], [0.08, 0, 0], [0.4, 0.27, 0.85]));
  }
  return merge(G);
};

/* ---------- organs ---------- */
const branchTree = (out: THREE.BufferGeometry[], start: THREE.Vector3, dir: THREE.Vector3, len: number, r: number, depth: number, seed: number, center: THREE.Vector3, rad: THREE.Vector3, spread = 0.62) => {
  let d = dir.clone().normalize();
  const end0 = start.clone().add(d.clone().multiplyScalar(len));
  const loc = end0.clone().sub(center).divide(rad);
  if (loc.length() > 0.88) d = d.lerp(center.clone().sub(start).normalize(), 0.65).normalize();
  const end = start.clone().add(d.clone().multiplyScalar(len));
  const mid = start.clone().lerp(end, 0.5).add(V(rr(seed) - 0.5, rr(seed + 1) - 0.5, rr(seed + 2) - 0.5).multiplyScalar(len * 0.18));
  out.push(
    sweep(new THREE.CatmullRomCurve3([start, mid, end]), 5, 6, (u, a) => {
      const R = r * (1 - 0.25 * u);
      return [R * Math.cos(a), R * Math.sin(a)];
    }),
  );
  if (depth <= 0) return;
  const ax = new THREE.Vector3(rr(seed + 3) - 0.5, rr(seed + 4) - 0.5, rr(seed + 5) - 0.5).cross(d).normalize();
  for (const s of [-1, 1]) {
    const nd = d
      .clone()
      .applyAxisAngle(ax, s * spread * (0.7 + 0.6 * rr(seed + 6 + s)))
      .applyAxisAngle(d, rr(seed + 9) * 3);
    branchTree(out, end, nd, len * (0.7 + 0.1 * rr(seed + 7)), r * 0.72, depth - 1, seed * 2 + (s > 0 ? 13 : 29), center, rad, spread);
  }
};
const buildOrgans = () => {
  const lungs: THREE.BufferGeometry[] = [];
  const bron: THREE.BufferGeometry[] = [];
  const art: THREE.BufferGeometry[] = [];
  for (const sd of [-1, 1]) {
    const c = V(sd * 1.0, 12.95, 0.12);
    lungs.push(
      blob(64, 84, (d) => {
        let x = d.x * 0.9, y = d.y * 1.5, z = d.z * 0.78;
        if (d.y > 0) {
          const k = 1 - 0.4 * d.y * d.y;
          x *= k;
          z *= k;
        }
        if (d.y < -0.1) y += 0.55 * Math.max(0, -d.y - 0.1) * Math.max(0, 1 - (d.x * d.x + d.z * d.z) * 1.15);
        if (d.x * -sd > 0) x *= 0.5;
        if (sd === 1 && d.x < 0 && d.y < 0.15 && d.z > 0) x *= 0.75;
        const g = d.y + 0.45 * d.z;
        const fis = 0.06 * Math.exp(-(((g + 0.05) / 0.05) ** 2));
        const nz = 1 + (fbm(d.x * 3 + sd + 5, d.y * 3 + 5, d.z * 3 + 5, 3) - 0.5) * 0.08 - fis;
        return [c.x + x * nz, c.y + y * nz, c.z + z * nz];
      }),
    );
    const hil = V(sd * 0.55, 13.25, 0.15);
    for (const [dx, dy, seed] of [
      [0.5, -0.7, 3],
      [0.6, 0.55, 17],
      [0.8, -0.1, 41],
    ] as V3[]) {
      branchTree(bron, hil, V(sd * dx, dy, 0.08), 0.42, 0.055, 5, seed + (sd > 0 ? 100 : 0), c, V(0.82, 1.42, 0.72));
      branchTree(art, hil.clone().add(V(0, 0.05, -0.08)), V(sd * dx, dy + 0.08, -0.1), 0.42, 0.04, 5, seed + 300 + (sd > 0 ? 100 : 0), c, V(0.82, 1.42, 0.72), 0.7);
    }
  }
  const trachea: THREE.BufferGeometry[] = [tubeR([[0, 15.55, 0.42], [0, 14.6, 0.3], [0, 13.6, 0.2]], () => 0.12, 40, 16)];
  for (let i = 0; i < 14; i++) trachea.push(put(new THREE.TorusGeometry(0.128, 0.022, 6, 24), [0, 15.4 - i * 0.13, 0.4 - i * 0.015], [Math.PI / 2 - 0.08, 0, 0]));
  for (const sd of [-1, 1]) trachea.push(tubeR([[0, 13.62, 0.2], [sd * 0.3, 13.45, 0.17], [sd * 0.58, 13.25, 0.15]], () => 0.08, 20, 12));
  const heart = blob(48, 64, (d) => {
    let x = d.x * 0.58;
    const y = d.y * 0.72;
    let z = d.z * 0.5;
    if (d.y < 0) {
      const k = 1 + d.y * 0.5;
      x *= k;
      z *= k;
    }
    const p = V(x, y, z).applyEuler(new THREE.Euler(0.2, 0, 0.55));
    return [p.x, p.y, p.z];
  });
  const liver = blob(40, 64, (d) => {
    const x = d.x * 1.3, z = d.z * 0.78;
    const y = d.y * 0.62 * (1 - 0.5 * ((d.x + 1) / 2));
    const nz = 1 + (fbm(d.x * 2 + 9, d.y * 2 + 9, d.z * 2 + 9, 2) - 0.5) * 0.06;
    return [-0.55 + x * nz, 11.35 + y * nz, 0.3 + z * nz];
  });
  const stomach = tubeR([[0.55, 11.78, 0.18], [0.95, 11.5, 0.28], [1.02, 11.0, 0.36], [0.75, 10.62, 0.42], [0.28, 10.62, 0.45], [-0.08, 10.82, 0.4]], (u) => crT([[0, 0.25], [0.12, 0.42], [0.4, 0.38], [0.75, 0.22], [1, 0.12]], u), 50, 24);
  const sPts: V3[] = [];
  for (let s = 0; s <= 62; s += 0.45) sPts.push([0.78 * Math.sin(0.83 * s) + 0.1 * Math.sin(3.1 * s), 9.15 + 0.58 * Math.cos(0.61 * s) + 0.12 * Math.sin(2.3 * s), 0.42 + 0.2 * Math.sin(1.7 * s)]);
  const small = sweep(cat(sPts), 1400, 10, (u, a) => {
    const R = 0.1 * (1 + 0.07 * Math.sin(u * 900)) * endTaper(u, 0.005);
    return [R * Math.cos(a), R * Math.sin(a)];
  });
  const colon = sweep(COLON, 460, 30, (u, a) => {
    let r: number;
    if (u < 0.84) {
      const hz = Math.pow(Math.abs(Math.sin(u * 36 * Math.PI)), 0.45);
      r = 0.3 * (0.74 + 0.32 * hz);
      for (let k = 0; k < 3; k++) {
        let dd = Math.abs(a - (k * Math.PI * 2) / 3 - 0.3) % (Math.PI * 2);
        if (dd > Math.PI) dd = Math.PI * 2 - dd;
        r -= 0.055 * Math.exp(-((dd / 0.16) ** 2));
      }
    } else r = 0.3 * (0.95 - (0.25 * (u - 0.84)) / 0.16);
    r *= Math.sqrt(Math.min(1, u / 0.012));
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  const appx = tubeR([[-1.22, 7.92, 0.35], [-1.0, 7.65, 0.42], [-0.9, 7.35, 0.38]], () => 0.045, 16, 8);
  const mes: THREE.BufferGeometry[] = [];
  const root = V(0.1, 9.6, 0.0);
  for (let k = 0; k < 30; k++) {
    const u = 0.02 + (k / 29) * 0.82;
    const P = COLON.getPointAt(u);
    const T = P.clone().lerp(root, 0.12);
    const Mm = root.clone().lerp(T, 0.5).add(V(rr(k) - 0.5, rr(k + 5) - 0.5, 0.2 * rr(k + 9)).multiplyScalar(0.5));
    mes.push(tubeR([[root.x, root.y, root.z], [Mm.x, Mm.y, Mm.z], [T.x, T.y, T.z]], (q) => 0.028 - 0.014 * q, 16, 6));
    for (const s of [-1, 1]) {
      const Q = COLON.getPointAt(Math.min(0.99, Math.max(0.01, u + s * 0.018)));
      const E = Q.clone().add(Q.clone().sub(root).normalize().multiplyScalar(0.12));
      mes.push(tubeR([[T.x, T.y, T.z], [(T.x + E.x) / 2, (T.y + E.y) / 2 + 0.05, (T.z + E.z) / 2 + 0.08], [E.x, E.y, E.z]], () => 0.011, 10, 5));
    }
  }
  return {
    lungs: merge(lungs),
    bron: merge(bron),
    art: merge(art),
    trachea: merge(trachea),
    heart,
    liver,
    stomach,
    small,
    colon: merge([colon, appx]),
    mes: merge(mes),
    eso: sweep(ESO, 60, 14, (u, a) => [0.11 * Math.cos(a), 0.11 * Math.sin(a)]),
    vessel: sweep(VESSEL, 60, 10, (u, a) => [0.065 * Math.cos(a), 0.065 * Math.sin(a)]),
  };
};
let BODY: {skin: THREE.BufferGeometry; bones: THREE.BufferGeometry; cart: THREE.BufferGeometry; o: ReturnType<typeof buildOrgans>} | null = null;
const getBody = () => {
  if (!BODY) {
    const s = buildSkeleton();
    BODY = {skin: buildSkin(), bones: s.bones, cart: s.cart, o: buildOrgans()};
  }
  return BODY;
};

export type Hi = {colon?: number; lungs?: number; eso?: number; rect?: number; red?: number; vessel?: number};
export const XBody: React.FC<{p?: V3; s?: number; k?: number; hi?: Hi; yaw?: number; head?: number; simple?: boolean; t: number}> = ({p = [0, 0, 0], s = 1, k = 1, hi = {}, yaw = 0, simple, t}) => {
  const B = getBody();
  const M = useMemo(
    () => ({
      skin: tissue({col: '#F7D9E0', a: 0.42, base: 0.0, pw: 3.2, nsc: 2.5, vein: 0, add: true, spec: 0.2, side: THREE.FrontSide}),
      bone: boneMat(),
      cart: tissue({col: '#B9CCDA', a: 0.45, base: 0.2, pw: 1.8, nsc: 8, vein: 0, spec: 0.4}),
      lungs: tissue({col: '#FF8A80', vcol: '#B0202E', a: 0.5, base: 0.16, pw: 1.7, nsc: 7, vein: 0.85}),
      bron: tissue({col: '#F2C8BC', a: 0.5, base: 0.3, pw: 1.4, nsc: 10, vein: 0, add: true, spec: 0.3}),
      art: tissue({col: '#E04A56', vcol: '#7A0E1E', a: 0.7, base: 0.4, pw: 1.4, nsc: 10, vein: 0.2}),
      trachea: tissue({col: '#FFCBBB', a: 0.75, base: 0.3, pw: 1.5, nsc: 6, vein: 0.2}),
      heart: tissue({col: '#E2414E', vcol: '#FFD0B0', a: 0.75, base: 0.35, pw: 1.6, nsc: 3.5, vein: 0.9}),
      liver: tissue({col: '#B8434A', vcol: '#5A0A16', a: 0.55, base: 0.3, pw: 1.6, nsc: 4, vein: 0.5}),
      stomach: tissue({col: '#FF9F86', vcol: '#A3202E', a: 0.55, base: 0.25, pw: 1.6, nsc: 5, vein: 0.8, fib: 30, fibDir: [0.6, 0.8, 0]}),
      small: tissue({col: '#FFB09A', vcol: '#A3202E', a: 0.5, base: 0.28, pw: 1.5, nsc: 7, vein: 0.7}),
      colon: tissue({col: '#FF7B6B', vcol: '#8A1222', a: 0.72, base: 0.3, pw: 1.5, nsc: 5, vein: 1.0}),
      mes: tissue({col: '#E0404E', vcol: '#600A18', a: 0.8, base: 0.5, pw: 1.3, nsc: 10, vein: 0.1}),
      eso: tissue({col: '#FF9A80', vcol: '#A3202E', a: 0.6, base: 0.3, pw: 1.5, nsc: 6, vein: 0.5, fib: 90, fibDir: [0.05, 1, 0]}),
      vessel: tissue({col: C.blue, a: 0.8, base: 0.5, pw: 1.2, nsc: 8, vein: 0, add: true}),
    }),
    [],
  );
  const red = hi.red ?? 0;
  setT(M.skin, 0.3 * k);
  M.bone.opacity = k;
  M.bone.transparent = k < 0.999;
  M.bone.depthWrite = k > 0.5;
  setT(M.cart, 0.45 * k);
  const lh = hi.lungs ?? 0;
  setT(M.lungs, (0.55 + 0.3 * lh) * k, 1 + lh * 0.9);
  setT(M.bron, (0.32 + 0.3 * lh) * k, 1 + lh * 0.5);
  setT(M.art, 0.6 * k);
  setT(M.trachea, 0.7 * k);
  setT(M.heart, 0.7 * k, 1 + 0.08 * Math.sin(t * 7));
  setT(M.liver, 0.5 * k);
  setT(M.stomach, 0.5 * k);
  setT(M.small, (0.42 + 0.15 * red) * k);
  (M.colon.uniforms.col.value as THREE.Color).set(C.coral).lerp(new THREE.Color('#FF1E1E'), red);
  const ch = Math.max(hi.colon ?? 0, red * (0.7 + 0.3 * Math.sin(t * 6)));
  setT(M.colon, (0.68 + 0.3 * ch) * k, 1 + ch * 1.1);
  setT(M.mes, 0.7 * k);
  setT(M.eso, (0.5 + 0.45 * (hi.eso ?? 0)) * k, 1 + (hi.eso ?? 0) * 0.9);
  setT(M.vessel, (hi.vessel ?? 0) * 0.85 * k, 1 + (hi.vessel ?? 0) * 0.5);
  const o = B.o;
  const hb = 1 + 0.025 * Math.sin(t * 7);
  return (
    <group position={p} scale={s} rotation={[0, yaw, 0]}>
      <mesh geometry={B.bones} material={M.bone} />
      <mesh geometry={B.cart} material={M.cart} renderOrder={1} />
      {!simple && (
        <>
          <mesh geometry={o.lungs} material={M.lungs} renderOrder={1} />
          <mesh geometry={o.art} material={M.art} renderOrder={1} />
          <mesh geometry={o.bron} material={M.bron} renderOrder={2} />
          <mesh geometry={o.trachea} material={M.trachea} renderOrder={1} />
          <mesh geometry={o.heart} material={M.heart} position={[0.28, 12.4, 0.45]} scale={hb} renderOrder={1} />
          <mesh geometry={o.liver} material={M.liver} renderOrder={1} />
          <mesh geometry={o.stomach} material={M.stomach} renderOrder={1} />
          <mesh geometry={o.small} material={M.small} renderOrder={1} />
          <mesh geometry={o.mes} material={M.mes} renderOrder={1} />
          <mesh geometry={o.eso} material={M.eso} renderOrder={1} />
          {(hi.vessel ?? 0) > 0 && <mesh geometry={o.vessel} material={M.vessel} renderOrder={2} />}
        </>
      )}
      <mesh geometry={o.colon} material={M.colon} renderOrder={1} />
      <mesh geometry={B.skin} material={M.skin} renderOrder={3} />
    </group>
  );
};

/* ================= FX ================= */
export const Flow: React.FC<{curve: THREE.Curve<THREE.Vector3>; t: number; t0: number; dur: number; n: number; color: string; size?: number; spread?: number; off?: V3; s?: number; k?: number; loop?: boolean}> = ({curve, t, t0, dur, n, color, size = 0.2, spread = 0.12, off = [0, 0, 0], s = 1, k = 1, loop}) => {
  const soft = useSoft();
  if (t < t0 || k <= 0) return null;
  return (
    <group position={off} scale={s}>
      {Array.from({length: n}, (_, i) => {
        let u = (t - t0) / dur - (i / n) * 0.35;
        if (loop) u = ((u % 1) + 1) % 1;
        if (u < 0 || u > 1) return null;
        const q = curve.getPointAt(u);
        const j = V((rr(i) - 0.5) * spread * 2, (rr(i + 3) - 0.5) * spread * 2, (rr(i + 7) - 0.5) * spread * 2);
        const fade = Math.min(1, u * 8, (1 - u) * 6);
        return (
          <group key={i} position={q.add(j)} rotation={[i, t * 2 + i, 0]}>
            {[-1, 1].map((sd) => (
              <mesh key={sd} position={[sd * size * 0.28, 0, 0]}>
                <sphereGeometry args={[size * 0.38, 16, 12]} />
                <meshPhysicalMaterial color={color} emissive={color} emissiveIntensity={0.45} roughness={0.2} clearcoat={0.6} transparent opacity={0.9 * fade * k} />
              </mesh>
            ))}
            <sprite scale={[size * 2.6, size * 2.6, 1]}>
              <spriteMaterial map={soft} color={color} transparent opacity={0.25 * fade * k} depthWrite={false} blending={THREE.AdditiveBlending} />
            </sprite>
          </group>
        );
      })}
    </group>
  );
};
export const Rings: React.FC<{p: V3; t: number; t0: number; t1: number; rate?: number; s?: number; rot?: V3; k?: number}> = ({p, t, t0, t1, rate = 3, s = 1, rot = [0, 0, 0], k = 1}) => {
  if (t < t0 || t > t1 + 1 || k <= 0) return null;
  const n = 5;
  return (
    <group position={p} rotation={rot}>
      {Array.from({length: n}, (_, i) => {
        const u = (((t - t0) * rate) / n + i / n) % 1;
        const born = t - u * (n / rate);
        if (born < t0 || born > t1) return null;
        return (
          <mesh key={i} scale={0.2 + u * 2.2 * s}>
            <torusGeometry args={[1, 0.03, 8, 96]} />
            <meshBasicMaterial color={C.gold} transparent opacity={(1 - u) * 0.95 * k} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};
export const Haze: React.FC<{p: V3; t: number; t0: number; k: number; color: string; n?: number; s?: number; up?: number}> = ({p, t, t0, k, color, n = 26, s = 1, up = 1}) => {
  const soft = useSoft();
  if (k <= 0 || t < t0) return null;
  return (
    <group position={p}>
      {Array.from({length: n}, (_, i) => {
        const u = ((t - t0) * 0.25 + rr(i)) % 1;
        const x = (rr(i + 1) - 0.5) * 1.6 * s + Math.sin(u * 6 + i) * 0.4 * s;
        return (
          <sprite key={i} position={[x, (u * 3.2 - 0.6) * s * up, (rr(i + 2) - 0.5) * s]} scale={[(1 + u * 2.4) * s, (1 + u * 2.4) * s, 1]}>
            <spriteMaterial map={soft} color={color} transparent opacity={k * 0.38 * Math.sin(u * Math.PI)} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};

/* ================= LIFT ================= */
export const LIFT_X = 60;
export const Lift: React.FC<{t: number; k?: number; ringK: number; hazeK: number; sweatK: number; look: number; dim?: number}> = ({t, k = 1, ringK, hazeK, sweatK, dim = 0}) => {
  const soft = useSoft();
  const M = useMemo(() => {
    const br = brushTex();
    return {
      wall: new THREE.MeshStandardMaterial({color: '#3A1A22', metalness: 0.85, roughness: 0.4, roughnessMap: br, envMapIntensity: 0.7}),
      floor: new THREE.MeshPhysicalMaterial({color: '#1A0A0E', metalness: 0.2, roughness: 0.18, clearcoat: 1, envMapIntensity: 0.8}),
      seam: new THREE.MeshStandardMaterial({color: '#12060A', roughness: 0.6}),
      chrome: new THREE.MeshStandardMaterial({color: '#8A7676', metalness: 1, roughness: 0.35}),
      light: new THREE.MeshBasicMaterial({color: '#FFE6D8', toneMapped: false}),
    };
  }, []);
  M.light.color.set('#FFE6D8').multiplyScalar(1 - dim * 0.9);
  return (
    <group position={[LIFT_X, 0, 0]}>
      <mesh position={[0, 11, -4.6]} material={M.wall}>
        <planeGeometry args={[14, 22]} />
      </mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 7, 11, 0]} rotation={[0, (-sd * Math.PI) / 2, 0]} material={M.wall}>
          <planeGeometry args={[9.2, 22]} />
        </mesh>
      ))}
      {[-2.33, 2.33].map((x) => (
        <mesh key={x} position={[x, 11, -4.55]} material={M.seam}>
          <boxGeometry args={[0.06, 22, 0.05]} />
        </mesh>
      ))}
      <mesh position={[0, 9.2, -4.25]} rotation={[0, 0, Math.PI / 2]} material={M.chrome}>
        <cylinderGeometry args={[0.1, 0.1, 12.5, 20]} />
      </mesh>
      {[-6, 6].map((x) => (
        <mesh key={x} position={[x, 9.2, -4.42]} rotation={[Math.PI / 2, 0, 0]} material={M.chrome}>
          <cylinderGeometry args={[0.07, 0.07, 0.35, 12]} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.floor}>
        <planeGeometry args={[14, 9.2]} />
      </mesh>
      <mesh position={[0, 21.95, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.wall}>
        <planeGeometry args={[14, 9.2]} />
      </mesh>
      {[-3, 0, 3].map((x) => (
        <mesh key={x} position={[x, 21.9, -0.5]} rotation={[Math.PI / 2, 0, 0]} material={M.light}>
          <planeGeometry args={[2.2, 5.5]} />
        </mesh>
      ))}
      <mesh position={[6.95, 11.5, 2.5]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.2, 3]} />
        <meshStandardMaterial color="#2A1418" metalness={0.8} roughness={0.25} />
      </mesh>
      {Array.from({length: 8}, (_, i) => (
        <mesh key={i} position={[6.9, 12.6 - Math.floor(i / 2) * 0.6, 2.2 + (i % 2) * 0.6]} rotation={[0, -Math.PI / 2, 0]}>
          <circleGeometry args={[0.14, 20]} />
          <meshBasicMaterial color={i === 3 ? '#FFB27A' : '#9A6A60'} toneMapped={false} />
        </mesh>
      ))}
      <pointLight position={[0, 20, 1]} intensity={70 * (1 - dim)} distance={40} color="#FFE2D2" />
      <XBody t={t} p={[-4.2, 0, 0]} s={0.92} k={k} simple />
      <XBody t={t} p={[0, 0, 0.4]} s={0.95} k={k} hi={{colon: 0.5}} />
      <XBody t={t} p={[4.2, 0, 0]} s={0.9} k={k} simple />
      <Rings p={[-4.2, 6.6, -1.2]} t={t} t0={0} t1={999} rate={3.4} k={ringK} />
      {sweatK > 0 &&
        Array.from({length: 8}, (_, i) => {
          const u = (t * 0.6 + rr(i)) % 1;
          return (
            <mesh key={i} position={[(rr(i + 4) - 0.5) * 1.8, 16.9 - u * 1.6, 1.25]} scale={[1, 1.35, 1]}>
              <sphereGeometry args={[0.09, 14, 10]} />
              <meshPhysicalMaterial color={C.blue} roughness={0.05} clearcoat={1} transparent opacity={sweatK * (1 - u)} emissive={C.blue} emissiveIntensity={0.4} />
            </mesh>
          );
        })}
      <Haze p={[4.2, 6.2, -0.8]} t={t} t0={0} k={hazeK} color={C.olive} s={1.3} />
      <sprite position={[0, 21, -0.5]} scale={[12, 3, 1]}>
        <spriteMaterial map={soft} color="#FFD9C8" transparent opacity={0.25 * (1 - dim)} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
};

/* ================= MICRO: colon mucosa ================= */
export const MICRO_X = 120;
const microH = (x: number, z: number) => {
  const fold = 0.55 * Math.pow(0.5 + 0.5 * Math.sin(x * 0.42 + Math.sin(z * 0.33) * 0.9), 3);
  const cs = 0.36;
  const gx = Math.floor(x / cs), gz = Math.floor(z / cs);
  let m = 9;
  for (let dx = -1; dx <= 1; dx++)
    for (let dz = -1; dz <= 1; dz++) {
      const cx = gx + dx, cz = gz + dz;
      const px = (cx + 0.2 + 0.6 * h3(cx, cz, 1)) * cs, pz = (cz + 0.2 + 0.6 * h3(cx, cz, 2)) * cs;
      m = Math.min(m, Math.hypot(x - px, z - pz));
    }
  const pit = 0.13 * Math.exp(-((m / 0.08) ** 2));
  return fold - pit + (fbm(x * 0.7 + 20, 0.3, z * 0.7 + 20, 3) - 0.5) * 0.25;
};
type Bug = {x: number; z: number; rot: number; tilt: number; kind: number; sc: number};
const BUGS: Bug[] = Array.from({length: 34}, (_, i) => ({x: (rr(i * 3 + 1) - 0.5) * 9, z: (rr(i * 3 + 2) - 0.5) * 6 + 0.5, rot: rr(i * 3 + 3) * 6.28, tilt: (rr(i + 77) - 0.5) * 0.6, kind: i % 5 === 4 ? 1 : 0, sc: 0.8 + rr(i + 50) * 0.5}));
const BUGCOL = ['#B89A6A', '#98986A', '#C49478', '#A88A7A'];
export const Micro: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const soft = useSoft();
  const G = useMemo(() => {
    const floor = grid(
      220,
      150,
      (u, v) => {
        const x = (u - 0.5) * 28, z = (v - 0.5) * 20;
        return [x, microH(x, z), z];
      },
      (u, v) => {
        const x = (u - 0.5) * 28, z = (v - 0.5) * 20;
        return 0.35 + 0.65 * Math.min(1, Math.max(0, (microH(x, z) + 0.15) * 1.8));
      },
    );
    const mucus = grid(110, 80, (u, v) => {
      const x = (u - 0.5) * 28, z = (v - 0.5) * 20;
      return [x, microH(x, z) * 0.6 + 0.16 + 0.05 * Math.sin(x * 1.3 + z), z];
    });
    const rod = new THREE.CapsuleGeometry(0.2, 0.85, 10, 20);
    {
      const pa = rod.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pa.count; i++) {
        const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i);
        const n = 1 + (fbm(x * 7 + 4, y * 7 + 4, z * 7 + 4, 4) - 0.5) * 0.32 + 0.03 * Math.sin(y * 40);
        pa.setXYZ(i, x * n + 0.08 * y * y, y, z * n);
      }
      rod.computeVertexNormals();
    }
    const core = rod.clone().scale(0.55, 0.8, 0.55);
    const coc = new THREE.SphereGeometry(0.2, 20, 14);
    const hp: number[] = [];
    const pa = rod.attributes.position as THREE.BufferAttribute;
    const na = rod.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < 750; i++) {
      const k = Math.floor(rr(i + 900) * pa.count);
      const p = V(pa.getX(k), pa.getY(k), pa.getZ(k));
      const n = V(na.getX(k), na.getY(k), na.getZ(k));
      const L = 0.1 + rr(i + 1300) * 0.16;
      const q = p.clone().add(n.clone().multiplyScalar(L)).add(V(rr(i) - 0.5, rr(i + 2) - 0.5, rr(i + 4) - 0.5).multiplyScalar(0.06));
      hp.push(p.x, p.y, p.z, q.x, q.y, q.z);
    }
    const hairs = new THREE.BufferGeometry();
    hairs.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3));
    const food0 = new THREE.IcosahedronGeometry(1, 5);
    food0.deleteAttribute('uv');
    food0.deleteAttribute('normal');
    const food = mergeVertices(food0);
    {
      const fa = food.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < fa.count; i++) {
        const v = V(fa.getX(i), fa.getY(i), fa.getZ(i));
        const n = 0.7 + fbm(v.x * 2.5 + 7, v.y * 2.5 + 7, v.z * 2.5 + 7, 5) * 0.6 + 0.04 * Math.sin(v.y * 40 + v.x * 6);
        fa.setXYZ(i, v.x * n * 1.3, v.y * n * 0.8, v.z * n);
      }
      food.computeVertexNormals();
    }
    return {floor, mucus, rod, core, coc, hairs, food};
  }, []);
  const FL = useMemo(() => {
    const st = {t: 0};
    const fl = BUGS.flatMap((b, bi) =>
      b.kind === 0
        ? [0, 1].map((j) =>
            grid(36, 5, (u, v) => {
              const a = v * Math.PI * 2;
              const L = 1.6 + 0.4 * rr(bi + j);
              const w = Math.sin(u * 9 - st.t * (8 + j) + bi) * 0.14 * u;
              const w2 = Math.cos(u * 7 - st.t * 7 + bi * 2) * 0.1 * u;
              const r = 0.014 * (1 - 0.5 * u);
              return [w + r * Math.cos(a) + (j - 0.5) * 0.1, -0.62 - u * L, w2 + r * Math.sin(a)];
            }),
          )
        : [],
    );
    return {st, fl};
  }, []);
  FL.st.t = t;
  FL.fl.forEach(refresh);
  const M = useMemo(
    () => ({
      floor: new THREE.MeshPhysicalMaterial({color: '#B8443F', roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.25, sheen: 0.25, sheenColor: new THREE.Color('#FFB3A0'), bumpMap: noiseTex(), bumpScale: 2.5, vertexColors: true, emissive: '#2A0505', emissiveIntensity: 0.5, envMapIntensity: 0.9, side: THREE.DoubleSide}),
      mucus: new THREE.MeshPhysicalMaterial({color: '#FFD8CC', roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.06, depthWrite: false, envMapIntensity: 2, side: THREE.DoubleSide}),
      bugs: BUGCOL.map((c) => tissue({col: c, vcol: '#4A3A22', a: 0.78, base: 0.3, pw: 1.6, nsc: 16, vein: 0.5, spec: 0.9, fib: 120, fibDir: [0.2, 1, 0.1]})),
      cores: BUGCOL.map((c) => new THREE.MeshStandardMaterial({color: new THREE.Color(c).multiplyScalar(0.55), roughness: 0.6})),
      hair: new THREE.LineBasicMaterial({color: '#F3E4C4', transparent: true, opacity: 0.7}),
      flag: new THREE.MeshStandardMaterial({color: '#B8A888', roughness: 0.6, transparent: true, opacity: 0.7}),
      food: new THREE.MeshPhysicalMaterial({color: '#7E5A32', roughness: 0.62, clearcoat: 0.4, bumpMap: noiseTex(), bumpScale: 3, envMapIntensity: 0.8}),
      bub: tissue({col: C.blue, a: 0.55, base: 0.08, pw: 2.2, nsc: 3, vein: 0, add: true, spec: 0.6}),
    }),
    [],
  );
  let fi = 0;
  return (
    <group position={[MICRO_X, 0, 0]}>
      <pointLight position={[2, 6, 5]} intensity={60} distance={30} color="#FFE3D8" />
      <mesh geometry={G.floor} material={M.floor} />
      <mesh geometry={G.mucus} material={M.mucus} renderOrder={2} />
      {Array.from({length: 6}, (_, i) => {
        const sh = 1 - 0.72 * ss(t0 + 0.4 + i * 0.25, t0 + 3.4 + i * 0.25, t);
        const x = (rr(i + 20) - 0.5) * 6, z = (rr(i + 30) - 0.5) * 3.5 + 1;
        return <mesh key={i} geometry={G.food} material={M.food} position={[x, microH(x, z) + 0.5 * sh + 0.1, z]} scale={0.5 * sh * (0.8 + rr(i) * 0.5)} rotation={[i, i * 2, 0]} />;
      })}
      {BUGS.map((b, i) => {
        const dx = Math.sin(t * 0.5 + i) * 0.25, dz = Math.cos(t * 0.4 + i * 2) * 0.25;
        const x = b.x + dx, z = b.z + dz;
        const y = microH(x, z) + 0.32 + Math.sin(t * 3 + i) * 0.04;
        const ci = i % 4;
        if (b.kind === 1)
          return (
            <group key={i} position={[x, y, z]} scale={b.sc}>
              {Array.from({length: 4}, (_, j) => (
                <mesh key={j} geometry={G.coc} material={M.bugs[ci]} position={[(j % 2) * 0.36 - 0.18, 0, Math.floor(j / 2) * 0.36 - 0.18]} renderOrder={1} />
              ))}
            </group>
          );
        const flags = [FL.fl[fi++], FL.fl[fi++]];
        return (
          <group key={i} position={[x, y, z]} rotation={[Math.PI / 2 + b.tilt, 0, b.rot + Math.sin(t * 0.8 + i) * 0.3]} scale={b.sc}>
            <mesh geometry={G.core} material={M.cores[ci]} />
            <mesh geometry={G.rod} material={M.bugs[ci]} renderOrder={1} />
            <lineSegments geometry={G.hairs} material={M.hair} />
            {flags.map((g, j) => (
              <mesh key={j} geometry={g} material={M.flag} />
            ))}
          </group>
        );
      })}
      {Array.from({length: 30}, (_, i) => {
        if (t < t0 + 0.6) return null;
        const u = ((t - t0) * 0.33 + rr(i + 60)) % 1;
        const x = (rr(i + 61) - 0.5) * 8, z = (rr(i + 62) - 0.5) * 4 + 1;
        const sz = 0.14 + rr(i + 63) * 0.16 + u * 0.1;
        return (
          <group key={i} position={[x, microH(x, z) + 0.4 + u * 6, z]}>
            <mesh material={M.bub} scale={sz} renderOrder={3}>
              <sphereGeometry args={[1, 24, 16]} />
            </mesh>
            <sprite scale={[sz * 2.2, sz * 2.2, 1]}>
              <spriteMaterial map={soft} color={C.blue} transparent opacity={0.4 * Math.sin(u * Math.PI)} depthWrite={false} blending={THREE.AdditiveBlending} />
            </sprite>
          </group>
        );
      })}
      {Array.from({length: 40}, (_, i) => (
        <sprite key={i} position={[(rr(i + 400) - 0.5) * 12, 0.8 + rr(i + 401) * 5, (rr(i + 402) - 0.5) * 8 + Math.sin(t * 0.3 + i) * 0.3]} scale={[0.08, 0.08, 1]}>
          <spriteMaterial map={soft} color="#FFE8D8" transparent opacity={0.6} depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
};

/* ================= CYLINDER ================= */
export const CYL_X = 180;
export const CYL_H = 9;
let BEAN: THREE.BufferGeometry | null = null;
const getBean = () =>
  BEAN ??
  (BEAN = blob(16, 24, (d) => {
    const x = d.x * 0.36, y = d.y * 0.2, z = d.z * 0.22;
    return [x, y - 0.06 * Math.exp(-((d.x / 0.35) ** 2)) * (d.y > 0 ? 1 : 0), z];
  }));
export const Cyl: React.FC<{t: number; level: number}> = ({t, level}) => {
  const soft = useSoft();
  const M = useMemo(
    () => ({
      glass: new THREE.MeshPhysicalMaterial({color: '#FFFFFF', roughness: 0.08, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.12, envMapIntensity: 1.2, side: THREE.DoubleSide, depthWrite: false}),
      rim: tissue({col: '#FFFFFF', a: 0.25, base: 0, pw: 3.5, nsc: 1, vein: 0, add: true, spec: 0.4}),
      gas: tissue({col: C.blue, a: 0.5, base: 0.12, pw: 2.0, nsc: 2, vein: 0, add: true}),
      bub: tissue({col: C.blue, a: 0.55, base: 0.08, pw: 2.2, nsc: 3, vein: 0, add: true, spec: 0.6}),
      beans: ['#8E2F1E', '#B04A28', '#A23A22'].map((c) => new THREE.MeshPhysicalMaterial({color: c, roughness: 0.28, clearcoat: 0.8, bumpMap: noiseTex(), bumpScale: 0.6})),
      tick: new THREE.MeshBasicMaterial({color: '#FFFFFF', toneMapped: false}),
    }),
    [],
  );
  const bean = getBean();
  const lv = level * 5;
  return (
    <group position={[CYL_X, 0, 0]}>
      <mesh material={M.glass} position={[0, CYL_H / 2, 0]}>
        <cylinderGeometry args={[2, 2, CYL_H, 72, 1, true]} />
      </mesh>
      <mesh material={M.rim} position={[0, CYL_H / 2, 0]} renderOrder={3}>
        <cylinderGeometry args={[2.02, 2.02, CYL_H, 72, 1, true]} />
      </mesh>
      <mesh position={[0, CYL_H, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.tick}>
        <torusGeometry args={[2.0, 0.03, 8, 96]} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[2.3, 2.4, 0.4, 72]} />
        <meshPhysicalMaterial color="#2A0E14" roughness={0.15} clearcoat={1} />
      </mesh>
      {Array.from({length: 31}, (_, i) => {
        const y = 0.5 + i * 0.25;
        const big = i % 10 === 0 && i > 0;
        const a = Math.PI / 2 - 0.5;
        return (
          <mesh key={i} position={[Math.cos(a) * 2.03, y, Math.sin(a) * 2.03]} rotation={[0, -a + Math.PI / 2, 0]} material={M.tick}>
            <boxGeometry args={[big ? 0.7 : i % 2 === 0 ? 0.4 : 0.22, 0.025, 0.01]} />
          </mesh>
        );
      })}
      {lv > 0.02 && (
        <mesh position={[0, 0.4 + lv / 2, 0]} material={M.gas} renderOrder={2}>
          <cylinderGeometry args={[1.94, 1.94, lv, 60]} />
        </mesh>
      )}
      {Array.from({length: 46}, (_, i) => {
        const a = rr(i) * 6.28, r = Math.sqrt(rr(i + 5)) * 1.65;
        return <mesh key={i} geometry={bean} material={M.beans[i % 3]} position={[Math.cos(a) * r, 0.55 + (i % 4) * 0.2 + rr(i + 9) * 0.1, Math.sin(a) * r]} rotation={[i, i * 0.7, i * 1.3]} />;
      })}
      {Array.from({length: 50}, (_, i) => {
        const u = (t * 0.45 + rr(i + 80)) % 1;
        const y = 1.0 + u * Math.max(0.5, lv);
        const sz = 0.07 + rr(i) * 0.12;
        return (
          <mesh key={i} position={[(rr(i + 81) - 0.5) * 3, y, (rr(i + 82) - 0.5) * 3]} scale={sz * (0.6 + 0.4 * Math.sin(u * Math.PI))} material={M.bub} renderOrder={3}>
            <sphereGeometry args={[1, 18, 12]} />
          </mesh>
        );
      })}
      <sprite position={[0, 0.4 + lv, 0]} scale={[5, 1.4, 1]}>
        <spriteMaterial map={soft} color={C.blue} transparent opacity={lv > 0.1 ? 0.35 : 0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      {Array.from({length: 10}, (_, i) => (
        <XBody key={i} t={t} p={[(i - 4.5) * 4.2, -2, -30 - (i % 2) * 3]} s={0.75} simple k={0.55} />
      ))}
    </group>
  );
};

/* ================= RECTUM layered cross-section ================= */
export const RECT_X = 240;
const TH0 = Math.PI * 0.75, TH1 = Math.PI * 2.25;
const LUM = [[-3.25, 0.05], [-2.4, 0.06], [-1.5, 0.08], [-0.6, 0.12], [0.2, 0.55], [1.0, 1.0], [2.2, 1.25], [3.8, 1.25], [5, 1.1], [6.2, 0.95]];
type RS = {inner: number; outer: number; vib: number};
const lumR = (S: RS, y: number, th: number) => {
  let r = crT(LUM, y);
  r += 0.42 * S.inner * plat(y, -0.9, 0.55);
  r += 0.36 * S.outer * plat(y, -2.35, 0.7);
  r -= 0.25 * bmp(y, 1.3, 0.16) * (0.5 + 0.5 * Math.cos(th - 4.4));
  r -= 0.22 * bmp(y, 3.2, 0.16) * (0.5 + 0.5 * Math.cos(th - 1.2));
  r += 0.03 * Math.sin(th * 10) * plat(y, -1.0, 0.6);
  r += 0.012 * Math.sin(th * 23 + y * 9) * (y > 0 ? 1 : 0);
  r += S.vib * plat(y, -2.4, 0.7);
  return Math.max(0.03, r);
};
const ti = (y: number) => 0.16 + 0.42 * plat(y, -1.05, 0.5);
const te = (y: number) => 0.05 + 0.5 * plat(y, -2.25, 0.62) + 0.08 * bmp(y, -2.9, 0.2);
type RF = (y: number, th: number) => number;
const shellGeo = (rin: RF, rout: RF, y0: number, y1: number, ny: number, nt: number) => {
  const P = (r: number, y: number, th: number): V3 => [r * Math.cos(th), y, r * Math.sin(th)];
  const Y = (u: number) => y1 + (y0 - y1) * u;
  const TH = (v: number) => TH0 + (TH1 - TH0) * v;
  const walls = [grid(ny, nt, (u, v) => P(rout(Y(u), TH(v)), Y(u), TH(v))), grid(ny, nt, (u, v) => P(rin(Y(u), TH(v)), Y(u), TH(v)))];
  const caps = [TH0, TH1].map((th) =>
    grid(ny, 6, (u, v) => {
      const y = Y(u);
      const a = rin(y, th), b = rout(y, th);
      return P(a + (b - a) * v, y, th);
    }),
  );
  caps.push(
    grid(6, nt, (u, v) => {
      const a = rin(y0, TH(v)), b = rout(y0, TH(v));
      return P(a + (b - a) * u, y0, TH(v));
    }),
  );
  return {walls, caps};
};
export const rectPt = (kind: 'int' | 'ext' | 'nerve' | 'rect', inner = 1, outer = 0) => {
  const S = {inner, outer, vib: 0};
  const at = (r: number, y: number, th: number) => V(RECT_X + r * Math.cos(th), y, r * Math.sin(th));
  if (kind === 'int') return at(lumR(S, -1.05, TH0) + 0.3 + ti(-1.05) / 2, -1.05, TH0);
  if (kind === 'ext') return at(lumR(S, -2.3, TH0) + 0.3 + ti(-2.3) + 0.12 + te(-2.3) / 2, -2.3, TH0);
  if (kind === 'nerve') return at(lumR(S, -0.25, Math.PI * 1.5), -0.25, Math.PI * 1.5);
  return at(lumR(S, 3.0, TH1) + 0.15, 3.0, TH1);
};
const NERVES: [number, number][][] = (() => {
  const out: [number, number][][] = [];
  const grow = (y: number, th: number, dy: number, dth: number, depth: number, seed: number) => {
    const pts: [number, number][] = [[y, th]];
    let cy = y, ct = th;
    for (let k = 0; k < 5; k++) {
      cy += dy / 5 + (rr(seed + k) - 0.5) * 0.05;
      ct += dth / 5 + (rr(seed + k + 9) - 0.5) * 0.04;
      pts.push([cy, ct]);
    }
    out.push(pts);
    if (depth > 0) for (const s of [-1, 1]) grow(cy, ct, dy * 0.7, dth * 0.6 + s * 0.22, depth - 1, seed * 3 + (s > 0 ? 7 : 19));
  };
  for (let i = 0; i < 7; i++) grow(-1.5, Math.PI * (1.12 + i * 0.12), 0.75, (rr(i + 200) - 0.5) * 0.3, 3, i * 11 + 5);
  return out;
})();
export const Rect: React.FC<{t: number; inner: number; outer: number; nerve: number; gasY: number; gasK: number; lump: number; vib: number; mist: number; balloon: number}> = ({t, inner, outer, nerve, gasY, gasK, lump, vib, mist, balloon}) => {
  const soft = useSoft();
  const D = useMemo(() => {
    const S: RS = {inner: 0, outer: 0, vib: 0};
    const L = (y: number, th: number) => lumR(S, y, th);
    const layers = {
      muc: shellGeo(L, (y, th) => L(y, th) + 0.12, -3.25, 6.2, 120, 90),
      sub: shellGeo((y, th) => L(y, th) + 0.12, (y, th) => L(y, th) + 0.3, -3.25, 6.2, 120, 90),
      circ: shellGeo((y, th) => L(y, th) + 0.3, (y, th) => L(y, th) + 0.3 + ti(y), -1.85, 6.2, 110, 90),
      long: shellGeo((y, th) => L(y, th) + 0.3 + ti(y), (y, th) => L(y, th) + 0.42 + ti(y), -2.0, 6.2, 110, 90),
      ext: shellGeo((y, th) => L(y, th) + 0.42 + ti(y) + 0.02, (y, th) => L(y, th) + 0.44 + ti(y) + te(y) + 0.015 * Math.sin(th * 30 + y * 4), -3.25, -0.25, 70, 90),
    };
    const nerves = NERVES.map((pth) => {
      const crv = (u: number): [number, number] => {
        const f = u * (pth.length - 1);
        const i = Math.min(pth.length - 2, Math.floor(f));
        const k = f - i;
        return [pth[i][0] + (pth[i + 1][0] - pth[i][0]) * k, pth[i][1] + (pth[i + 1][1] - pth[i][1]) * k];
      };
      return grid(24, 5, (u, v) => {
        const [y, th] = crv(u);
        const [y2, th2] = crv(Math.min(1, u + 0.02));
        const r = L(y, th) - 0.012;
        const p = V(r * Math.cos(th), y, r * Math.sin(th));
        const q = V(L(y2, th2) * Math.cos(th2), y2, L(y2, th2) * Math.sin(th2));
        const dir = q.sub(p);
        if (dir.lengthSq() < 1e-9) dir.set(0, 1, 0);
        dir.normalize();
        const n = V(Math.cos(th), 0, Math.sin(th));
        const b = new THREE.Vector3().crossVectors(dir, n).normalize();
        const a = v * Math.PI * 2;
        const rad = 0.028 * (1 - 0.5 * u);
        return [p.x + n.x * Math.cos(a) * rad + b.x * Math.sin(a) * rad, p.y + n.y * Math.cos(a) * rad + b.y * Math.sin(a) * rad, p.z + n.z * Math.cos(a) * rad + b.z * Math.sin(a) * rad];
      });
    });
    return {S, layers, nerves, key: ''};
  }, []);
  const vv = vib * 0.05 * Math.sin(t * 70);
  const key = `${inner.toFixed(3)}|${outer.toFixed(3)}|${vv.toFixed(4)}`;
  if (D.key !== key) {
    D.S.inner = inner;
    D.S.outer = outer;
    D.S.vib = vv;
    for (const l of Object.values(D.layers)) [...l.walls, ...l.caps].forEach(refresh);
    D.nerves.forEach(refresh);
    D.key = key;
  }
  const M = useMemo(() => {
    const wet = (c: string, r = 0.3) => new THREE.MeshPhysicalMaterial({color: c, roughness: r + 0.15, clearcoat: 0.6, clearcoatRoughness: 0.32, bumpMap: noiseTex(), bumpScale: 1.4, side: THREE.DoubleSide, envMapIntensity: 0.6, sheen: 0.3, sheenColor: new THREE.Color('#FFC0B0')});
    return {
      w: {muc: wet('#E36A72', 0.22), sub: wet('#EBC4B0'), circ: wet('#D0584C'), long: wet('#DB7462'), ext: wet('#A82A36', 0.4)},
      c: {
        muc: capMat('#E8707A', [1, 0.2, 0], 60, 0),
        sub: capMat('#F0D2BC', [0, 1, 0], 20, 0.6),
        circ: capMat('#D35A4E', [0, 1, 0], 70, 0),
        long: capMat('#E08068', [1, 0, 1], 90, 0),
        ext: capMat('#A92834', [0, 1, 0], 55, 0),
      },
      nerve: new THREE.MeshBasicMaterial({color: C.sulfur, toneMapped: false, transparent: true}),
      bub: tissue({col: C.blue, a: 0.5, base: 0.1, pw: 2.2, nsc: 3, vein: 0, add: true, spec: 0.6}),
    };
  }, []);
  M.nerve.opacity = 0.25 + 0.75 * nerve;
  M.nerve.color.set(C.sulfur).multiplyScalar(0.5 + 0.9 * nerve);
  const ends = NERVES.map((p) => p[p.length - 1]);
  return (
    <group position={[RECT_X, 0, 0]}>
      <pointLight position={[0, 2, 5]} intensity={35} distance={20} color="#FFE2D6" />
      {(Object.keys(D.layers) as (keyof typeof D.layers)[]).map((k) => (
        <group key={k}>
          {D.layers[k].walls.map((g, i) => (
            <mesh key={i} geometry={g} material={M.w[k]} />
          ))}
          {D.layers[k].caps.map((g, i) => (
            <mesh key={i} geometry={g} material={M.c[k]} />
          ))}
        </group>
      ))}
      {D.nerves.map((g, i) => (
        <mesh key={i} geometry={g} material={M.nerve} />
      ))}
      {nerve > 0.02 &&
        ends.map(([y, th], i) => {
          const r = lumR(D.S, y, th) - 0.02;
          const pul = 0.6 + 0.4 * Math.sin(t * 8 + i * 1.7);
          return (
            <sprite key={i} position={[r * Math.cos(th), y, r * Math.sin(th)]} scale={[0.13 * pul, 0.13 * pul, 1]}>
              <spriteMaterial map={soft} color={C.sulfur} transparent opacity={0.35 * nerve} depthWrite={false} blending={THREE.AdditiveBlending} />
            </sprite>
          );
        })}
      {nerve > 0.02 &&
        [TH0, TH1].flatMap((th, j) =>
          Array.from({length: 7}, (_, i) => {
            const y = -1.5 + i * 0.3;
            const r = lumR(D.S, y, th) + 0.2;
            return (
              <sprite key={`${j}-${i}`} position={[r * Math.cos(th), y, r * Math.sin(th)]} scale={[0.16, 0.16, 1]}>
                <spriteMaterial map={soft} color={C.sulfur} transparent opacity={0.4 * nerve * (0.6 + 0.4 * Math.sin(t * 9 + i))} depthWrite={false} blending={THREE.AdditiveBlending} />
              </sprite>
            );
          }),
        )}
      {gasK > 0 &&
        Array.from({length: 16}, (_, i) => (
          <group key={i} position={[(rr(i) - 0.5) * 1.0, gasY + (rr(i + 1) - 0.5) * 0.9, (rr(i + 2) - 0.5) * 0.6 - 0.2]}>
            <mesh scale={(0.1 + rr(i + 3) * 0.12) * Math.max(0.01, gasK)} material={M.bub} renderOrder={4}>
              <sphereGeometry args={[1, 24, 16]} />
            </mesh>
            <sprite scale={[0.35, 0.35, 1]}>
              <spriteMaterial map={soft} color={C.blue} transparent opacity={0.22 * gasK} depthWrite={false} blending={THREE.AdditiveBlending} />
            </sprite>
          </group>
        ))}
      {lump > 0 && (
        <mesh position={[0.2, 2.8, -0.2]} scale={[0.75, 0.6, 0.6]}>
          <icosahedronGeometry args={[1, 4]} />
          <meshPhysicalMaterial color="#6E4424" roughness={0.6} clearcoat={0.3} transparent opacity={0.6 * lump} />
        </mesh>
      )}
      <Rings p={[0, -3.35, 0]} t={t} t0={0} t1={999} rate={4} k={vib} rot={[Math.PI / 2, 0, 0]} s={1.4} />
      <Haze p={[0, -4.0, 0]} t={t} t0={0} k={mist * 0.5} color={C.blue} s={0.8} up={-1} />
      {balloon > 0 && (
        <group position={[6, -1.4, 0]} scale={balloon}>
          <mesh scale={[1.5, 1.8, 1.5]} position={[0, 1.6, 0]}>
            <sphereGeometry args={[1, 48, 36]} />
            <meshPhysicalMaterial color="#E8505A" roughness={0.18} clearcoat={1} clearcoatRoughness={0.05} sheen={0.4} transparent opacity={0.92} />
          </mesh>
          <mesh position={[0, -0.6, 0]} scale={[1 + Math.sin(t * 70) * 0.25 * vib, 1, 1 - Math.sin(t * 70) * 0.25 * vib]}>
            <cylinderGeometry args={[0.18, 0.28, 0.9, 24]} />
            <meshPhysicalMaterial color="#E8505A" roughness={0.22} clearcoat={1} />
          </mesh>
          {[-1, 1].map((sd) => (
            <mesh key={sd} position={[sd * 0.5, -1.0, 0]} rotation={[0, 0, sd * 0.4]}>
              <capsuleGeometry args={[0.16, 0.5, 8, 16]} />
              <meshPhysicalMaterial color="#F0C2A8" roughness={0.5} sheen={0.6} sheenColor="#FFD8C8" />
            </mesh>
          ))}
          <Rings p={[0, -1.3, 0]} t={t} t0={0} t1={999} rate={4} k={vib} rot={[Math.PI / 2, 0, 0]} s={1.1} />
        </group>
      )}
    </group>
  );
};

/* ================= MOLECULES ================= */
export const MOL_X = 300;
export const Mol: React.FC<{t: number; s: number; blueK: number; ringK: number; split: number}> = ({t, s, blueK, ringK, split}) => {
  const soft = useSoft();
  const M = useMemo(
    () => ({
      s: new THREE.MeshPhysicalMaterial({color: C.sulfur, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05, emissive: '#4A3E04', emissiveIntensity: 0.4, envMapIntensity: 1.2, iridescence: 0.25}),
      h: new THREE.MeshPhysicalMaterial({color: '#FFFFFF', roughness: 0.18, clearcoat: 1, emissive: '#3A3A3A', emissiveIntensity: 0.4, envMapIntensity: 1.4}),
      b: new THREE.MeshPhysicalMaterial({color: C.blue, roughness: 0.12, clearcoat: 1, emissive: '#1A4A6A', emissiveIntensity: 0.7, transparent: true, opacity: 0.92, envMapIntensity: 1.5}),
      bond: new THREE.MeshPhysicalMaterial({color: '#E8E0C0', roughness: 0.25, clearcoat: 1}),
      cloud: tissue({col: C.sulfur, a: 0.12, base: 0, pw: 3, nsc: 3, vein: 0, add: true}),
    }),
    [],
  );
  const a = (92 * Math.PI) / 180;
  return (
    <group position={[MOL_X + split * 2.6, 0, 0]}>
      <group rotation={[0.3, t * 0.5, 0.2]} scale={s}>
        <mesh material={M.s}>
          <sphereGeometry args={[1.2, 64, 48]} />
        </mesh>
        <mesh material={M.cloud} scale={1.9} renderOrder={2}>
          <sphereGeometry args={[1, 48, 32]} />
        </mesh>
        {[-a / 2, a / 2].map((an, i) => (
          <group key={i}>
            <mesh material={M.h} position={[Math.sin(an) * 1.55, -Math.cos(an) * 1.55, 0]}>
              <sphereGeometry args={[0.62, 48, 36]} />
            </mesh>
            <mesh material={M.bond} position={[Math.sin(an) * 0.8, -Math.cos(an) * 0.8, 0]} rotation={[0, 0, an]}>
              <cylinderGeometry args={[0.15, 0.15, 0.9, 24]} />
            </mesh>
          </group>
        ))}
        <sprite scale={[6, 6, 1]}>
          <spriteMaterial map={soft} color={C.sulfur} transparent opacity={0.1} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      </group>
      {blueK > 0 &&
        Array.from({length: 18}, (_, i) => {
          const r = 4 + rr(i) * 4;
          const an = i * 1.9 + t * 0.2;
          return (
            <group key={i} position={[Math.cos(an) * r, (rr(i + 3) - 0.5) * 6, Math.sin(an) * r - 2]} rotation={[i, t * 0.6 + i, 0]} scale={blueK}>
              <mesh material={M.b} position={[-0.28, 0, 0]}>
                <sphereGeometry args={[0.36, 32, 24]} />
              </mesh>
              <mesh material={M.b} position={[0.28, 0, 0]}>
                <sphereGeometry args={[0.36, 32, 24]} />
              </mesh>
            </group>
          );
        })}
      <Rings p={[-5.6, 0, 0]} t={t} t0={0} t1={999} rate={3} k={ringK} rot={[0, 0.5, 0]} s={1.3} />
    </group>
  );
};

/* ================= BREATH TEST ================= */
export const BREATH_X = -40;
export const Breath: React.FC<{t: number; k: number}> = ({t, k}) => {
  const soft = useSoft();
  const M = useMemo(
    () => ({
      glass: new THREE.MeshPhysicalMaterial({color: '#FFFFFF', roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.18, envMapIntensity: 2.4, side: THREE.DoubleSide, depthWrite: false}),
      rim: tissue({col: '#CFEFFF', a: 0.22, base: 0, pw: 3.5, nsc: 1, vein: 0, add: true, spec: 0.5}),
      bub: tissue({col: C.blue, a: 0.55, base: 0.1, pw: 2.2, nsc: 3, vein: 0, add: true, spec: 0.6}),
    }),
    [],
  );
  return (
    <group position={[BREATH_X, 0, 0]}>
      <group position={[0, 2, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh material={M.glass}>
          <capsuleGeometry args={[0.55, 3.2, 16, 48]} />
        </mesh>
        <mesh material={M.rim} renderOrder={3}>
          <capsuleGeometry args={[0.56, 3.2, 16, 48]} />
        </mesh>
      </group>
      <mesh position={[2.25, 2, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.3, 0.42, 0.9, 32]} />
        <meshPhysicalMaterial color="#F2ECE4" roughness={0.35} clearcoat={0.6} />
      </mesh>
      {Array.from({length: 26}, (_, i) => {
        const u = (t * 0.7 + rr(i)) % 1;
        const sz = 0.08 + rr(i + 3) * 0.1;
        return (
          <mesh key={i} position={[1.8 - u * 3.6, 2 + (rr(i + 1) - 0.5) * 0.6, (rr(i + 2) - 0.5) * 0.6]} scale={Math.max(0.001, sz * k * Math.sin(u * Math.PI))} material={M.bub} renderOrder={4}>
            <sphereGeometry args={[1, 16, 12]} />
          </mesh>
        );
      })}
      <sprite position={[0, 2, 0]} scale={[5, 2, 1]}>
        <spriteMaterial map={soft} color={C.blue} transparent opacity={0.08 * k} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
};

/* bubble ring orbiting the body */
export const Orbit: React.FC<{t: number; k: number; n: number; y: number; r: number}> = ({t, k, n, y, r}) => {
  const soft = useSoft();
  const mat = useMemo(() => tissue({col: C.blue, a: 0.55, base: 0.1, pw: 2.2, nsc: 3, vein: 0, add: true, spec: 0.6}), []);
  if (k <= 0) return null;
  return (
    <group>
      {Array.from({length: n}, (_, i) => {
        const a = (i / n) * Math.PI * 2 + t * 0.6;
        const p: V3 = [Math.cos(a) * r, y + Math.sin(a * 2 + t) * 0.6, Math.sin(a) * r];
        return (
          <group key={i} position={p}>
            <mesh material={mat} scale={0.32 * k} renderOrder={4}>
              <sphereGeometry args={[1, 20, 14]} />
            </mesh>
            <sprite scale={[0.9 * k, 0.9 * k, 1]}>
              <spriteMaterial map={soft} color={C.blue} transparent opacity={0.5 * k} depthWrite={false} blending={THREE.AdditiveBlending} />
            </sprite>
          </group>
        );
      })}
    </group>
  );
};
