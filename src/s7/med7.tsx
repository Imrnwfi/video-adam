// med7 — Style 7 realistic "medical render" sets (three.js): teeth + gums, toothbrush with foam/gel,
// tooth cross-section (enamel / dentin / pulp), enamel macro (hex rods, scratches, pits, coffee stains,
// hydroxyapatite crystals) and a product table. Sets live far apart; the composition picks one per shot.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useFrame, useThree} from '@react-three/fiber';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

export const TEETH = new THREE.Vector3(0, 0, 0);
export const SECTION = new THREE.Vector3(100, 0, 0);
export const MACRO = new THREE.Vector3(200, 0, 0);
export const PROD = new THREE.Vector3(300, 0, 0);

export const ss = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const rr = (i: number) => {
  const x = Math.sin(i * 51.3 + 7.1) * 43758.5453;
  return x - Math.floor(x);
};
const cnv = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
};
const softTex = () =>
  cnv(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.45, 'rgba(255,255,255,0.4)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });
const useEnv = () => {
  const {gl} = useThree();
  return useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const e = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    return e;
  }, [gl]);
};
const Bokeh: React.FC<{t: number; n?: number; spread?: [number, number, number]; c?: string[]; o?: number}> = ({t, n = 26, spread = [14, 10, 4], c = ['#FFC88A', '#FFE2B8', '#FF9A7A'], o = 0.5}) => {
  const soft = useMemo(softTex, []);
  return (
    <>
      {Array.from({length: n}, (_, i) => (
        <sprite key={i} position={[(rr(i + 3) - 0.5) * spread[0] + Math.sin(t * 0.2 + i) * 0.2, (rr(i + 5) - 0.5) * spread[1], -spread[2] - rr(i + 7) * 3]} scale={0.6 + rr(i + 9) * 1.4}>
          <spriteMaterial map={soft} color={c[i % c.length]} transparent opacity={o * (0.4 + rr(i) * 0.6)} depthWrite={false} toneMapped={false} />
        </sprite>
      ))}
    </>
  );
};

/* ================= TEETH + GUMS ================= */
export type TeethProps = {t: number; yellow?: number; stain?: number; bright?: number; scratch?: number; frost?: number; foam?: number; open?: number; noBg?: boolean};
type TK = {w: number; h: number; d: number; k: 'inc' | 'can' | 'pre'};
const half = (side: TK[]) => [...[...side].reverse(), ...side];
const UPPER: TK[] = half([
  {w: 0.84, h: 1.2, d: 0.5, k: 'inc'},
  {w: 0.66, h: 1.06, d: 0.48, k: 'inc'},
  {w: 0.7, h: 1.18, d: 0.68, k: 'can'},
  {w: 0.64, h: 1.0, d: 0.85, k: 'pre'},
  {w: 0.62, h: 0.95, d: 0.85, k: 'pre'},
  {w: 0.95, h: 1.0, d: 1.0, k: 'pre'},
  {w: 0.9, h: 0.92, d: 0.95, k: 'pre'},
]);
const LOWER: TK[] = half([
  {w: 0.5, h: 1.18, d: 0.44, k: 'inc'},
  {w: 0.55, h: 1.18, d: 0.46, k: 'inc'},
  {w: 0.62, h: 1.26, d: 0.64, k: 'can'},
  {w: 0.64, h: 1.05, d: 0.8, k: 'pre'},
  {w: 0.66, h: 1.0, d: 0.82, k: 'pre'},
  {w: 1.0, h: 0.92, d: 0.98, k: 'pre'},
  {w: 0.95, h: 0.86, d: 0.95, k: 'pre'},
]);
const GAP = 0.006;
const arc = (ts: TK[], R: number) => {
  const tot = ts.reduce((a, b) => a + b.w + GAP, 0);
  let s = -tot / 2;
  return ts.map((tk) => {
    const c = s + tk.w / 2;
    s += tk.w + GAP;
    const a = c / R;
    return {...tk, s: c, x: Math.sin(a) * R, z: -R * (1 - Math.cos(a)), a};
  });
};
const sgnp = (v: number, p: number) => Math.sign(v) * Math.pow(Math.abs(v), p);
const nz = (x: number, y: number, z: number, sd: number) => 0.5 + 0.25 * Math.sin(x * 9.1 + sd) * Math.sin(y * 7.3 + sd * 1.7) + 0.25 * Math.sin(z * 11.7 + x * 3.1 + sd * 0.7) * Math.sin(y * 13.1 - sd);
const C_EDGE = new THREE.Color('#CBD3D8'),
  C_BODY = new THREE.Color('#F8F7F3'),
  C_NECK = new THREE.Color('#EBDDC0'),
  C_STAIN = new THREE.Color('#7A4A1C'),
  C_STAIN2 = new THREE.Color('#B0852F');
const toothGeo = (tk: TK, stain: number, sd: number) => {
  const g = new THREE.SphereGeometry(1, 44, 34);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const u = (y + 1) / 2; // 0 incisal → 1 neck
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const xr = ring > 1e-4 ? x / ring : 0,
      zr = ring > 1e-4 ? z / ring : 0;
    const xs = sgnp(xr, tk.k === 'can' ? 0.7 : 0.38);
    const zs = sgnp(zr, 0.8);
    let fw = 1;
    if (tk.k === 'inc') fw = 1 - 0.14 * Math.pow(u, 1.6);
    if (tk.k === 'pre') fw = 1 - 0.16 * Math.pow(u, 1.6);
    if (tk.k === 'can') fw = (0.3 + 0.7 * ss(0, 0.45, u)) * (1 - 0.15 * u * u);
    const cr = tk.k === "inc" ? 0.09 : 0.16; // rounded incisal corners
    const fe = u < cr ? Math.sqrt(Math.max(0, 1 - Math.pow((cr - u) / cr, 2))) : 1;
    const X = (xs * tk.w * fw * (0.55 + 0.45 * fe)) / 2;
    const Y = u * tk.h;
    let Z = (zs * tk.d * fe * (0.62 + 0.38 * Math.sin(Math.min(1, u * 1.3) * Math.PI * 0.5 + 0.3))) / 2;
    if (z > 0) Z = Z * 0.72 + 0.04 * (1 - xs * xs) * (1 - u * 0.5) * fe;
    pos.setXYZ(i, X, Y, Z);
    const c = u < 0.14 ? C_EDGE.clone().lerp(C_BODY, u / 0.14) : C_BODY.clone().lerp(C_NECK, ss(0.45, 1, u));
    // ambient occlusion toward the sides (interproximal) and the gum line
    const ao = 1 - 0.12 * Math.pow(Math.abs(xs), 8) - 0.15 * ss(0.88, 1, u);
    c.multiplyScalar(ao);
    if (stain > 0) {
      const n = nz(X * 4, Y * 4, Z * 4, sd);
      const s = Math.min(1, Math.max(0, (Math.pow(u, 2.2) * 1.0 + Math.pow(Math.abs(xs), 4) * 0.9 + (n - 0.5) * 0.9 - 0.25) * stain));
      c.lerp(C_STAIN2, Math.min(1, s * 1.2) * 0.55).lerp(C_STAIN, s * s * 0.6);
    }
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
};
// gum: a parametric sheet following the arch, scalloped over each tooth with papillae between
const gumGeo = (teeth: ReturnType<typeof arc>, R: number, up: 1 | -1, base: number, len: number) => {
  const NS = 320,
    NV = 30;
  const s0 = teeth[0].s - teeth[0].w / 2 - 0.1,
    s1 = teeth[teeth.length - 1].s + teeth[teeth.length - 1].w / 2 + 0.1;
  const pos: number[] = [],
    col: number[] = [],
    idx: number[] = [];
  const at = (s: number) => {
    let i = 0;
    while (i < teeth.length - 2 && s > teeth[i + 1].s) i++;
    const a = teeth[i],
      b = teeth[i + 1];
    const k = Math.min(1, Math.max(0, (s - a.s) / (b.s - a.s)));
    let j = teeth.findIndex((tt) => s >= tt.s - tt.w / 2 - GAP / 2 && s <= tt.s + tt.w / 2 + GAP / 2);
    const tj = teeth[j < 0 ? (s < 0 ? 0 : teeth.length - 1) : j];
    const f = Math.min(1, Math.max(0, (s - (tj.s - tj.w / 2 - GAP / 2)) / (tj.w + GAP)));
    return {h: a.h + (b.h - a.h) * k, d: a.d + (b.d - a.d) * k, f};
  };
  const pale = new THREE.Color('#EFA0AA'),
    deep = new THREE.Color('#D46C7C');
  for (let i = 0; i <= NS; i++) {
    const s = s0 + ((s1 - s0) * i) / NS;
    const {h, d, f} = at(s);
    const sc = Math.pow(Math.sin(Math.PI * f), 0.7);
    const yg = h - 0.5 + 0.36 * sc;
    for (let j = 0; j <= NV; j++) {
      const v = j / NV;
      const ph = v * Math.PI;
      const lift = ((1 - Math.cos(ph)) / 2) * len;
      const roll = 0.1 * ss(0, 0.08, v);
      const pil = 0.3 * Math.pow(Math.sin(ph), 0.8) - 0.3 * ss(0.75, 1, v);
      const emin = 0.06 * Math.pow(Math.sin(Math.PI * f), 2) * ss(0.04, 0.3, v) * (1 - ss(0.45, 0.8, v));
      const b = (d / 2) * 0.72 + 0.03 + roll + pil + emin - (j === 0 ? 0.08 : 0);
      const a = s / R;
      const n = nz(s * 3, v * 5, 0, 3);
      const y = base + up * (yg + lift + (j === 0 ? -0.03 : 0));
      pos.push(Math.sin(a) * (R + b), y, Math.cos(a) * (R + b) - R);
      const c = pale.clone().lerp(deep, ss(0.05, 0.5, v)).multiplyScalar(0.92 + n * 0.16);
      if (j <= 1) c.multiplyScalar(0.85);
      col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < NS; i++)
    for (let j = 0; j < NV; j++) {
      const a = i * (NV + 1) + j,
        b = a + NV + 1;
      if (up === 1) idx.push(a, b, a + 1, b, b + 1, a + 1);
      else idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};
const R_UP = 3.0,
  R_LO = 2.72,
  LO_BASE = 0.42,
  LO_Z = -0.36;
export const Teeth: React.FC<TeethProps> = ({t, yellow = 0.5, stain = 0, bright = 0, frost = 0, foam = 0, open = 0, noBg = false}) => {
  const env = useEnv();
  const up = useMemo(() => arc(UPPER, R_UP), []);
  const lo = useMemo(() => arc(LOWER, R_LO), []);
  const sk = Math.round(stain * 12) / 12;
  const geos = useMemo(() => ({up: up.map((tk, i) => toothGeo(tk, sk, i * 1.7)), lo: lo.map((tk, i) => toothGeo(tk, sk * 0.8, i * 2.3 + 5))}), [up, lo, sk]);
  const gums = useMemo(() => ({up: gumGeo(up, R_UP, 1, 0, 1.7), lo: gumGeo(lo, R_LO, -1, LO_BASE, 1.6)}), [up, lo]);
  const toothCol = new THREE.Color('#FFFFFF').lerp(new THREE.Color('#F2C866'), yellow * (1 - bright) * 0.62).lerp(new THREE.Color('#F6FAFF'), bright * 0.35);
  const toothMat = <meshPhysicalMaterial vertexColors color={toothCol} roughness={0.22} clearcoat={0.5} clearcoatRoughness={0.2} specularIntensity={0.6} envMap={env} envMapIntensity={0.22} />;
  const gumMat = <meshPhysicalMaterial vertexColors roughness={0.45} clearcoat={0.35} clearcoatRoughness={0.3} sheen={0.3} sheenColor="#FFC4CC" envMap={env} envMapIntensity={0.15} side={THREE.DoubleSide} />;
  return (
    <group position={[TEETH.x, TEETH.y, TEETH.z]}>
      {!noBg && <color attach="background" args={['#160405']} />}
      <hemisphereLight args={['#FFF0EA', '#3A1012', 0.3]} />
      <directionalLight position={[2.5, 4, 7]} color="#FFF4EA" intensity={1.25} />
      <pointLight position={[-1.5, 0.5, 4]} color="#FFE8D8" intensity={1.1} distance={10} decay={1.6} />
      <pointLight position={[-3, 3.5, -1.5]} color="#FF9AA0" intensity={6} distance={9} decay={1.5} />
      {/* mouth interior */}
      <mesh position={[0, 0, -3.2]}>
        <planeGeometry args={[30, 20]} />
        <meshStandardMaterial color="#2E0609" roughness={0.6} />
      </mesh>
      <mesh position={[0, -2.9, -2.8]} rotation={[-1.2, 0, 0]}>
        <sphereGeometry args={[2.6, 32, 16]} />
        <meshPhysicalMaterial color="#A9475A" roughness={0.35} clearcoat={0.8} clearcoatRoughness={0.1} />
      </mesh>
      {up.map((p, i) => (
        <mesh key={`u${i}`} geometry={geos.up[i]} position={[p.x, (rr(i + 60) - 0.5) * 0.04, p.z]} rotation={[0.04, p.a, (rr(i + 61) - 0.5) * 0.05]}>
          {toothMat}
        </mesh>
      ))}
      {lo.map((p, i) => (
        <mesh key={`l${i}`} geometry={geos.lo[i]} position={[p.x, LO_BASE - open + (rr(i + 70) - 0.5) * 0.04, p.z + LO_Z]} rotation={[-0.06, p.a, Math.PI + (rr(i + 71) - 0.5) * 0.06]}>
          {toothMat}
        </mesh>
      ))}
      <mesh geometry={gums.up}>{gumMat}</mesh>
      <mesh geometry={gums.lo} position={[0, -open, LO_Z]}>
        {gumMat}
      </mesh>
      {/* toothpaste foam clinging to the teeth */}
      {foam > 0 &&
        Array.from({length: 90}, (_, i) => {
          const s = -1.9 + rr(i + 200) * 2.8;
          const a = s / R_UP;
          const y = 0.05 + rr(i + 201) * 1.25;
          const sc = (0.025 + Math.pow(rr(i + 202), 2) * 0.09) * Math.min(1, foam * 1.5 - rr(i + 203) * 0.5);
          if (sc <= 0.004) return null;
          const r = R_UP + 0.27 + sc * 0.6;
          return (
            <mesh key={`fo${i}`} position={[Math.sin(a) * r, y, Math.cos(a) * r - R_UP]} scale={sc}>
              <sphereGeometry args={[1, 12, 10]} />
              <meshPhysicalMaterial color="#FFFFFF" roughness={0.12} clearcoat={1} envMap={env} envMapIntensity={0.5} />
            </mesh>
          );
        })}
      {frost > 0 &&
        Array.from({length: 30}, (_, i) => (
          <mesh key={`f${i}`} position={[(rr(i) - 0.5) * 3.4, 0.2 + rr(i + 1) * 1.6 - ((t * 0.6 + rr(i + 2)) % 1) * 0.6, 0.45]}>
            <octahedronGeometry args={[0.03 + rr(i + 3) * 0.04]} />
            <meshBasicMaterial color="#CFEFFF" transparent opacity={frost * 0.8} toneMapped={false} />
          </mesh>
        ))}
    </group>
  );
};

/* ================= TOOTHBRUSH ================= */
export type BrushProps = {t: number; p: [number, number, number]; rot?: [number, number, number]; scrub?: number; speed?: number; foam?: number; gel?: number; splash?: number};
const headShape = () => {
  const pts: [number, number][] = [
    [-0.8, 0],
    [-0.74, 0.2],
    [-0.5, 0.25],
    [0.2, 0.24],
    [0.62, 0.17],
    [0.82, 0.08],
    [0.82, -0.08],
    [0.62, -0.17],
    [0.2, -0.24],
    [-0.5, -0.25],
    [-0.74, -0.2],
  ];
  return smoothShape(pts);
};
export const Brush: React.FC<BrushProps> = ({t, p, rot = [0, 0, 0], scrub = 0, speed = 14, foam = 0, gel = 0, splash = 0}) => {
  const env = useEnv();
  const geo = useMemo(() => {
    const head = new THREE.ExtrudeGeometry(headShape(), {depth: 0.1, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 4, curveSegments: 8});
    const neck = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.7, 0, 0.06), new THREE.Vector3(1.4, 0, 0.12), new THREE.Vector3(2.2, 0, 0.3)]), 24, 0.085, 14);
    const handle = new THREE.CapsuleGeometry(0.2, 3.2, 10, 28);
    handle.rotateZ(Math.PI / 2);
    handle.scale(1, 1, 0.72);
    const grip = new THREE.CapsuleGeometry(0.17, 1.0, 8, 24);
    grip.rotateZ(Math.PI / 2);
    grip.scale(1, 1.08, 0.9);
    const fiber = new THREE.CylinderGeometry(0.011, 0.013, 1, 6, 1);
    fiber.translate(0, -0.5, 0);
    return {head, neck, handle, grip, fiber};
  }, []);
  const fib = useMemo(() => {
    const list: {x: number; y: number; c: number; l: number; sx: number; sy: number; row: number}[] = [];
    for (let cx = 0; cx < 11; cx++)
      for (let cy = 0; cy < 4; cy++)
        for (let k = 0; k < 9; k++) {
          const i = cx * 100 + cy * 10 + k;
          const ang = rr(i) * Math.PI * 2,
            rad = Math.sqrt(rr(i + 1)) * 0.035;
          const x = -0.63 + cx * 0.125,
            y = -0.15 + cy * 0.1;
          if (Math.abs(y) > 0.2 * (1 - Math.pow(Math.abs(x + 0.05) / 0.8, 4))) continue;
          list.push({x: x + Math.cos(ang) * rad, y: y + Math.sin(ang) * rad, c: cx % 3 === 1 ? 1 : 0, l: (cx === 0 || cx === 10 ? 0.47 : 0.42) + rr(i + 2) * 0.03, sx: (rr(i + 3) - 0.5) * 0.12, sy: (rr(i + 4) - 0.5) * 0.12, row: cy});
        }
    return list;
  }, []);
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const ref2 = React.useRef<THREE.InstancedMesh>(null);
  const blue = useMemo(() => fib.filter((f) => f.c === 1), [fib]),
    white = useMemo(() => fib.filter((f) => f.c === 0), [fib]);
  const dx = Math.sin(t * speed) * scrub * 0.32;
  const bend = -Math.cos(t * speed) * scrub * 0.42; // bristles trail the stroke
  const set = (m: THREE.InstancedMesh | null, arr: typeof fib) => {
    if (!m) return;
    const o = new THREE.Object3D();
    o.rotation.order = 'YXZ';
    arr.forEach((f, i) => {
      o.position.set(f.x, f.y, -0.03);
      o.rotation.set(Math.PI / 2 + f.sy + (f.row - 1.5) * 0.06 * scrub, bend * (0.8 + f.l) + f.sx, 0);
      o.scale.set(1, f.l, 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  };
  useFrame(() => {
    set(ref.current, blue);
    set(ref2.current, white);
  });
  const gelCurve = useMemo(() => {
    const pts = Array.from({length: 12}, (_, i) => new THREE.Vector3(-0.6 + i * 0.11, Math.sin(i * 1.3) * 0.03, -0.5 - Math.sin(i * 0.9) * 0.03));
    return new THREE.CatmullRomCurve3(pts);
  }, []);
  const gk = Math.max(0.02, Math.round(gel * 20) / 20);
  const gelGeo = useMemo(() => {
    const pts = gelCurve.getPoints(60).slice(0, Math.max(2, Math.round(60 * gk)));
    return {
      blue: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.12, 16),
      white: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((v) => v.clone().add(new THREE.Vector3(0, 0.06, -0.08)))), 60, 0.05, 10),
    };
  }, [gelCurve, gk]);
  const white0 = <meshPhysicalMaterial color="#E4EAF0" roughness={0.22} clearcoat={1} clearcoatRoughness={0.08} envMap={env} envMapIntensity={0.35} />;
  return (
    <group position={[p[0] + dx, p[1], p[2]]} rotation={rot}>
      <mesh geometry={geo.head} position={[0, 0, 0.02]}>
        {white0}
      </mesh>
      <mesh geometry={geo.neck}>{white0}</mesh>
      <mesh geometry={geo.handle} position={[4.0, 0, 0.32]}>
        <meshPhysicalMaterial color="#2C66C8" roughness={0.28} clearcoat={1} clearcoatRoughness={0.1} envMap={env} envMapIntensity={0.35} />
      </mesh>
      <mesh geometry={geo.grip} position={[3.05, 0, 0.36]}>
        <meshPhysicalMaterial color="#EEF3F8" roughness={0.6} sheen={0.4} envMap={env} envMapIntensity={0.2} />
      </mesh>
      <instancedMesh ref={ref} args={[geo.fiber, undefined, blue.length]}>
        <meshPhysicalMaterial color="#3A92DC" roughness={0.3} clearcoat={0.6} />
      </instancedMesh>
      <instancedMesh ref={ref2} args={[geo.fiber, undefined, white.length]}>
        <meshPhysicalMaterial color="#F1F4F7" roughness={0.3} clearcoat={0.6} />
      </instancedMesh>
      {foam > 0 &&
        Array.from({length: 80}, (_, i) => {
          const s = (0.02 + Math.pow(rr(i), 2) * 0.08) * Math.min(1, foam * 1.6 - rr(i + 1) * 0.6);
          if (s <= 0.004) return null;
          const wob = Math.sin(t * 3 + i) * 0.01;
          return (
            <mesh key={i} position={[-0.75 + rr(i + 2) * 1.5, -0.22 + rr(i + 3) * 0.44 + wob, -0.2 - rr(i + 4) * 0.32]} scale={s}>
              <sphereGeometry args={[1, 12, 10]} />
              <meshPhysicalMaterial color={gel > 0.5 && i % 3 === 0 ? '#A6D6FF' : '#FFFFFF'} roughness={0.1} clearcoat={1} envMap={env} envMapIntensity={0.5} />
            </mesh>
          );
        })}
      {/* droplets flicked off a hard scrub */}
      {splash > 0 &&
        Array.from({length: 22}, (_, i) => {
          const per = 0.55;
          const u = ((t + rr(i) * per) % per) / per;
          const vx = (rr(i + 5) - 0.5) * 3,
            vy = 1 + rr(i + 6) * 2,
            vz = 0.8 + rr(i + 7) * 1.5;
          return (
            <mesh key={`s${i}`} position={[vx * u * 0.6, vy * u * 0.6 - 2.2 * u * u * 0.6, -0.4 + vz * u * 0.6]} scale={(0.018 + rr(i + 8) * 0.03) * (1 - u)}>
              <sphereGeometry args={[1, 10, 8]} />
              <meshPhysicalMaterial color="#FFFFFF" roughness={0.05} clearcoat={1} transparent opacity={splash} />
            </mesh>
          );
        })}
      {gel > 0 && (
        <>
          <mesh geometry={gelGeo.blue}>
            <meshPhysicalMaterial color="#2F8CF0" roughness={0.04} clearcoat={1} transmission={0.45} thickness={0.25} ior={1.4} envMap={env} envMapIntensity={0.8} />
          </mesh>
          <mesh geometry={gelGeo.white}>
            <meshPhysicalMaterial color="#F6FAFF" roughness={0.15} clearcoat={1} envMap={env} envMapIntensity={0.5} />
          </mesh>
        </>
      )}
    </group>
  );
};

/* ================= CROSS-SECTION ================= */
const OUTER: [number, number][] = [
  [0, -3.6],
  [0.55, -1.6],
  [0.95, 0.3],
  [0.98, 1.4],
  [0.62, 2.6],
  [0.18, 3.45],
  [-0.12, 3.5],
  [-0.58, 2.6],
  [-0.98, 1.4],
  [-0.95, 0.3],
  [-0.55, -1.6],
];
const smoothShape = (pts: [number, number][], sx = 1, sy = 1, dy = 0) => {
  const c = new THREE.CatmullRomCurve3(
    pts.map(([x, y]) => new THREE.Vector3(x * sx, y * sy + dy, 0)),
    true,
    'centripetal',
  );
  const sp = c.getPoints(120);
  const sh = new THREE.Shape();
  sh.moveTo(sp[0].x, sp[0].y);
  sp.slice(1).forEach((p) => sh.lineTo(p.x, p.y));
  return sh;
};
export const Section: React.FC<{t: number; thin?: number; cold?: number; glow?: number; children?: React.ReactNode; bg?: string}> = ({t, thin = 0, cold = 0, glow = 0, children, bg = '#1E1410'}) => {
  const tx = useMemo(() => {
    const dentin = cnv(256, 512, (g) => {
      g.fillStyle = '#EFC64E';
      g.fillRect(0, 0, 256, 512);
      for (let i = 0; i < 60; i++) {
        g.strokeStyle = `rgba(190,130,30,${0.18 + rr(i) * 0.2})`;
        g.lineWidth = 1.5;
        g.beginPath();
        const x = rr(i + 7) * 256;
        g.moveTo(x, 0);
        for (let y = 0; y <= 512; y += 32) g.lineTo(x + Math.sin(y * 0.03 + i) * 6, y);
        g.stroke();
      }
    });
    const pulp = cnv(128, 256, (g) => {
      g.fillStyle = '#C8323A';
      g.fillRect(0, 0, 128, 256);
      g.strokeStyle = 'rgba(255,190,120,0.5)';
      g.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        g.moveTo(20 + i * 18, 256);
        for (let y = 256; y >= 0; y -= 16) g.lineTo(20 + i * 18 + Math.sin(y * 0.08 + i) * 8, y);
        g.stroke();
      }
    });
    const gumT = cnv(256, 256, (g) => {
      g.fillStyle = '#E2959A';
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 900; i++) {
        g.fillStyle = `rgba(${200 + rr(i) * 40},${110 + rr(i + 1) * 40},${120 + rr(i + 2) * 30},0.5)`;
        g.fillRect(rr(i + 3) * 256, rr(i + 4) * 256, 2, 2);
      }
    });
    [dentin, pulp].forEach((x) => {
      x.wrapS = x.wrapT = THREE.RepeatWrapping;
      x.repeat.set(0.4, 0.15);
    });
    return {dentin, pulp, gumT};
  }, []);
  const th = 0.17 - 0.1 * thin; // enamel thickness
  const geos = useMemo(() => {
    const ext = (sh: THREE.Shape, d: number) => new THREE.ExtrudeGeometry(sh, {depth: d, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 4});
    return {
      enamel: ext(smoothShape(OUTER), 0.5),
      pulp: ext(
        smoothShape([
          [0, -3.3],
          [0.12, -1.6],
          [0.3, 0.6],
          [0.22, 1.8],
          [0.02, 2.3],
          [-0.2, 1.8],
          [-0.3, 0.6],
          [-0.12, -1.6],
        ]),
        0.52,
      ),
    };
  }, []);
  const dentinGeo = useMemo(() => new THREE.ExtrudeGeometry(smoothShape(OUTER, 1 - th, 1 - th * 0.28, -0.12), {depth: 0.51, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3}), [th]);
  const pulse = cold > 0 ? 0.5 + 0.5 * Math.sin(t * 22) : 0;
  return (
    <group position={[SECTION.x, SECTION.y, SECTION.z]}>
      <color attach="background" args={[bg]} />
      <hemisphereLight args={['#FFF2E6', '#3A2018', 0.55]} />
      <directionalLight position={[-3, 5, 6]} color="#FFF2E2" intensity={2.0} />
      <pointLight position={[2.5, 3, 2]} color="#FFD2B0" intensity={4} distance={10} decay={1.5} />
      <group position={[0, -0.4, 0]} rotation={[0, -0.18, 0.06]}>
        <mesh geometry={geos.enamel} position={[0, 0, -0.25]}>
          <meshPhysicalMaterial color="#F6F3EC" roughness={0.3} clearcoat={0.8} />
        </mesh>
        <mesh geometry={dentinGeo} position={[0, 0, -0.24]}>
          <meshStandardMaterial map={tx.dentin} roughness={0.55} />
        </mesh>
        <mesh geometry={geos.pulp} position={[0, 0, -0.23]}>
          <meshStandardMaterial map={tx.pulp} roughness={0.5} emissive="#FF2A2A" emissiveIntensity={0.15 + pulse * cold * 1.2} />
        </mesh>
        {/* gum around the root */}
        {[-1, 1].map((sd) => (
          <mesh key={sd} position={[sd * 1.55, -1.6, 0.05]} scale={[1.0, 1.9, 0.5]}>
            <sphereGeometry args={[1, 32, 20]} />
            <meshPhysicalMaterial map={tx.gumT} roughness={0.4} clearcoat={0.6} sheen={0.5} sheenColor="#FFC0C8" />
          </mesh>
        ))}
        <mesh position={[0, -3.2, -0.3]}>
          <boxGeometry args={[5, 2.6, 0.6]} />
          <meshPhysicalMaterial map={tx.gumT} roughness={0.4} clearcoat={0.5} />
        </mesh>
        {/* cold: frost falling on the crown, nerve pulses into the pulp */}
        {cold > 0 &&
          Array.from({length: 26}, (_, i) => {
            const u = (t * 0.8 + rr(i)) % 1;
            return (
              <mesh key={`c${i}`} position={[(rr(i + 1) - 0.5) * 2.4, 5.2 - u * 2.0, 0.4 + rr(i + 2) * 0.4]} rotation={[u * 4, u * 3, 0]}>
                <boxGeometry args={[0.12, 0.12, 0.12]} />
                <meshPhysicalMaterial color="#DDF4FF" transparent opacity={cold * 0.75 * (1 - u)} roughness={0.05} />
              </mesh>
            );
          })}
        {cold > 0 &&
          Array.from({length: 10}, (_, i) => {
            const u = (t * 1.4 + i / 10) % 1;
            const x = (i % 2 ? 1 : -1) * (0.5 - u * 0.35);
            return (
              <mesh key={`p${i}`} position={[x, 3.0 - u * 1.6, 0.32]}>
                <sphereGeometry args={[0.05, 10, 8]} />
                <meshBasicMaterial color="#8FD8FF" transparent opacity={cold * (1 - u)} toneMapped={false} />
              </mesh>
            );
          })}
        {children}
        {glow > 0 && (
          <mesh position={[0, 1.6, 0.3]}>
            <planeGeometry args={[2.6, 4]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={glow * 0.12} depthWrite={false} toneMapped={false} />
          </mesh>
        )}
      </group>
      <group position={[0, 0, 0]}>
        <Bokeh t={t} spread={[16, 12, 5]} />
      </group>
    </group>
  );
};

/* ================= ENAMEL MACRO ================= */
export type MacroProps = {t: number; scratch?: number; pits?: number; fill?: number; coffee?: number; lift?: number; crystals?: number; abrasive?: number; color?: boolean; t0Crystal?: number; t0Coffee?: number};
const NX = 38,
  NZ = 34,
  CELL = 0.5;
const SCRATCHES: [number, number, number, number][] = [
  [-8, -1.5, 8, 0.6],
  [-8, 1.8, 8, 2.9],
  [-8, -4.4, 8, -3.0],
];
const segD = (px: number, pz: number, [ax, az, bx, bz]: [number, number, number, number]) => {
  const vx = bx - ax,
    vz = bz - az;
  const k = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz)));
  return {d: Math.hypot(px - ax - vx * k, pz - az - vz * k), k};
};
export const Macro: React.FC<MacroProps> = ({t, scratch = 0, pits = 0, fill = 0, coffee = 0, lift = 0, crystals = 0, abrasive = 0, color = false, t0Crystal = 0, t0Coffee = 0}) => {
  const env = useEnv();
  const cells = useMemo(() => {
    const list: {x: number; z: number; h: number; pit: number; sd: number; sk: number}[] = [];
    for (let i = 0; i < NX; i++)
      for (let j = 0; j < NZ; j++) {
        const x = (i - NX / 2) * CELL * 0.88 + (j % 2) * CELL * 0.44,
          z = (j - NZ / 2) * CELL * 0.76;
        const id = i * 100 + j;
        let sd = 9,
          sk = 0;
        SCRATCHES.forEach((s) => {
          const r = segD(x, z, s);
          if (r.d < sd) {
            sd = r.d;
            sk = r.k;
          }
        });
        list.push({x, z, h: 1 + rr(id) * 0.08, pit: rr(id + 77) < 0.07 ? 1 : 0, sd, sk});
      }
    return list;
  }, []);
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const capRef = React.useRef<THREE.InstancedMesh>(null);
  const heightAt = (c: (typeof cells)[0]) => {
    let h = c.h;
    if (c.sd < 0.42 && c.sk < scratch) h -= 0.42 * (1 - c.sd / 0.42) * (1 - fill);
    if (c.pit) h -= 0.55 * pits * (1 - fill);
    return h;
  };
  useFrame(() => {
    const m = ref.current,
      cm = capRef.current;
    if (!m || !cm) return;
    const o = new THREE.Object3D();
    cells.forEach((c, i) => {
      const h = heightAt(c);
      o.position.set(c.x, h / 2 - 1, c.z);
      o.rotation.set(0, Math.PI / 6, 0);
      o.scale.set(1, h, 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      o.position.set(c.x, h - 1, c.z);
      o.scale.set(1, 0.42, 1);
      o.updateMatrix();
      cm.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    cm.instanceMatrix.needsUpdate = true;
  });
  const base = color ? '#EADCC2' : '#C8C8C8';
  // targets: low cells (grooves / pits) where coffee and crystals land
  const glowTex = useMemo(softTex, []);
  const hexGeo = useMemo(() => {
    const sh = new THREE.Shape();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      if (i === 0) sh.moveTo(Math.cos(a) * 0.5, Math.sin(a) * 0.5);
      else sh.lineTo(Math.cos(a) * 0.5, Math.sin(a) * 0.5);
    }
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, {depth: 1.1, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.12, bevelSegments: 4});
    g.center();
    return g;
  }, []);
  const targets = useMemo(() => cells.map((c, i) => ({c, k: rr(i * 3.7 + 1)})).filter(({c}) => (c.pit || c.sd < 0.25) && Math.abs(c.x) < 4.5 && Math.abs(c.z) < 5).sort((a, b) => a.k - b.k).map(({c}) => c).slice(0, 140), [cells]);
  return (
    <group position={[MACRO.x, MACRO.y, MACRO.z]}>
      <color attach="background" args={[color ? '#2A1E16' : '#1A1A1A']} />
      <hemisphereLight args={['#FFFFFF', '#2A2420', 0.5]} />
      <directionalLight position={[-4, 6, 3]} color="#FFF6EC" intensity={2.4} />
      <pointLight position={[4, 2.5, -4]} color={color ? '#FFD0A0' : '#FFFFFF'} intensity={8} distance={14} decay={1.4} />
      <instancedMesh ref={ref} args={[undefined, undefined, cells.length]}>
        <cylinderGeometry args={[CELL * 0.46, CELL * 0.5, 1, 6]} />
        <meshStandardMaterial color={color ? '#B8A98F' : '#8E8E8E'} roughness={0.5} />
      </instancedMesh>
      <instancedMesh ref={capRef} args={[undefined, undefined, cells.length]}>
        <sphereGeometry args={[CELL * 0.46, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color={base} roughness={0.3} clearcoat={0.4} clearcoatRoughness={0.2} specularIntensity={0.6} envMap={env} envMapIntensity={0.15} />
      </instancedMesh>
      {/* abrasive chunks dragging across */}
      {abrasive > 0 &&
        Array.from({length: 7}, (_, i) => {
          const x = -7 + ((t * 2.2 + i * 2.3) % 14);
          return (
            <mesh key={`a${i}`} position={[x, 0.35 + rr(i) * 0.2, SCRATCHES[i % 3][1] + (SCRATCHES[i % 3][3] - SCRATCHES[i % 3][1]) * ((x + 8) / 16)]} rotation={[t * 2 + i, t * 1.5, i]} scale={0.35 + rr(i + 1) * 0.3}>
              <dodecahedronGeometry args={[1, 0]} />
              <meshStandardMaterial color="#8E8A84" roughness={0.95} flatShading transparent opacity={abrasive} />
            </mesh>
          );
        })}
      {/* coffee / tea stains: glossy brown blobs falling into the grooves */}
      {coffee > 0 &&
        targets.slice(0, 70).map((c, i) => {
          const td = t0Coffee + rr(i) * 1.6;
          const fall = ss(td, td + 0.9, t);
          const up = ss(0, 1, lift - rr(i + 4) * 0.4);
          const h = heightAt(c) - 1;
          const y = h + 0.12 + (1 - fall) * 3.5 + up * 2.4;
          if (fall <= 0) return null;
          return (
            <mesh key={`k${i}`} position={[c.x + (rr(i + 3) - 0.5) * 0.2, y, c.z]} scale={[0.1 + rr(i + 1) * 0.07, 0.06 * (fall > 0.95 ? 0.7 : 1), 0.1 + rr(i + 2) * 0.07]} rotation={[0, rr(i) * 3, 0]}>
              <sphereGeometry args={[1, 16, 10]} />
              <meshPhysicalMaterial color="#5A2E14" roughness={0.12} clearcoat={1} envMap={env} envMapIntensity={0.7} transparent opacity={coffee * (1 - up)} />
            </mesh>
          );
        })}
      {/* lift bubbles (teal) */}
      {lift > 0 &&
        Array.from({length: 50}, (_, i) => {
          const u = (t * 0.5 + rr(i + 30)) % 1;
          return (
            <mesh key={`b${i}`} position={[(rr(i + 31) - 0.5) * 9, -0.1 + u * 3, (rr(i + 32) - 0.5) * 7]} scale={0.06 + rr(i + 33) * 0.12}>
              <sphereGeometry args={[1, 16, 12]} />
              <meshPhysicalMaterial color="#4FA3F0" roughness={0.08} clearcoat={1} transparent opacity={Math.min(1, lift * 1.5) * Math.sin(u * Math.PI)} envMap={env} envMapIntensity={0.6} />
            </mesh>
          );
        })}
      {/* hydroxyapatite crystals drifting down into the gaps */}
      {crystals > 0 &&
        targets.map((c, i) => {
          const td = t0Crystal + rr(i + 11) * 2.2;
          const k = ss(td, td + 1.6, t);
          if (k <= 0) return null;
          const h = heightAt(c) - 1;
          return (
            <mesh key={`x${i}`} position={[c.x + Math.sin(t + i) * 0.1 * (1 - k), h + 0.15 + (1 - k) * 4, c.z]} rotation={[(1 - k) * 3 + i, (1 - k) * 2, 0]} scale={(0.12 + rr(i + 12) * 0.12) * (1 - 0.35 * k)}>
              <primitive object={hexGeo} attach="geometry" />
              <meshPhysicalMaterial color="#EEF2F6" roughness={0.35} clearcoat={0.5} clearcoatRoughness={0.25} envMap={env} envMapIntensity={0.2} transparent opacity={crystals} />
              <sprite scale={3.2}>
                <spriteMaterial map={glowTex} color="#D8ECFF" transparent opacity={0.22 * crystals} depthWrite={false} toneMapped={false} />
              </sprite>
            </mesh>
          );
        })}
    </group>
  );
};

/* ================= PRODUCT TABLE ================= */
export const ProductTable: React.FC<{t: number; img: HTMLImageElement | null; aspect: number; spin?: number; mint?: number}> = ({t, img, aspect, spin = 0, mint = 0}) => {
  const env = useEnv();
  const tex = useMemo(() => {
    if (!img) return null;
    const x = new THREE.Texture(img);
    x.colorSpace = THREE.SRGBColorSpace;
    x.needsUpdate = true;
    return x;
  }, [img]);
  const wood = useMemo(
    () =>
      cnv(512, 512, (g) => {
        g.fillStyle = '#C9A57E';
        g.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 90; i++) {
          g.strokeStyle = `rgba(120,80,40,${0.08 + rr(i) * 0.12})`;
          g.lineWidth = 1 + rr(i + 1) * 3;
          g.beginPath();
          const y = rr(i + 2) * 512;
          g.moveTo(0, y);
          g.bezierCurveTo(170, y + 8, 340, y - 8, 512, y + 4);
          g.stroke();
        }
      }),
    [],
  );
  const soft = useMemo(softTex, []);
  const H = 3.2;
  return (
    <group position={[PROD.x, PROD.y, PROD.z]}>
      <color attach="background" args={['#24303E']} />
      <hemisphereLight args={['#E8F0FF', '#4A3828', 0.55]} />
      <directionalLight position={[-3, 6, 5]} color="#FFF4E8" intensity={2.2} />
      <pointLight position={[2.5, 2.5, 2.5]} color="#BFD8FF" intensity={6} distance={10} decay={1.4} />
      {/* bathroom backdrop, far + blurred */}
      <mesh position={[0, 3, -6]}>
        <planeGeometry args={[24, 14]} />
        <meshStandardMaterial color="#5C6E86" roughness={0.9} />
      </mesh>
      {Array.from({length: 7}, (_, i) => (
        <mesh key={`w${i}`} position={[-6 + i * 2, 3, -5.95]}>
          <planeGeometry args={[0.04, 14]} />
          <meshBasicMaterial color="#8496AE" />
        </mesh>
      ))}
      <mesh position={[3.4, 4.2, -5.9]}>
        <planeGeometry args={[3, 4]} />
        <meshBasicMaterial color="#F4E6CC" toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[30, 20]} />
        <meshStandardMaterial map={wood} roughness={0.55} />
      </mesh>
      {tex && (
        <group position={[0, H / 2 + 0.02, 0]} rotation={[0, Math.sin(t * 0.4) * 0.12 + spin, 0]}>
          <TubeMesh tex={tex} aspect={aspect} H={H} env={env} />
        </group>
      )}
      {/* soft contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0.05]}>
        <planeGeometry args={[2.2, 1.2]} />
        <meshBasicMaterial map={soft} color="#000" transparent opacity={0.45} depthWrite={false} />
      </mesh>
      {/* mint freshness wisps */}
      {mint > 0 &&
        Array.from({length: 24}, (_, i) => {
          const u = (t * 0.25 + rr(i)) % 1;
          return (
            <sprite key={`m${i}`} position={[(rr(i + 1) - 0.5) * 4, 0.5 + u * 4, (rr(i + 2) - 0.5) * 2 + 0.6]} scale={0.4 + u * 0.8}>
              <spriteMaterial map={soft} color="#7FE6D8" transparent opacity={mint * 0.4 * Math.sin(u * Math.PI)} depthWrite={false} toneMapped={false} />
            </sprite>
          );
        })}
      <group position={[0, 2, 0]}>
        <Bokeh t={t} spread={[14, 8, 4]} c={['#FFE6C0', '#CFE0FF', '#FFFFFF']} o={0.35} />
      </group>
    </group>
  );
};

export const TubeMesh: React.FC<{tex: THREE.Texture; aspect: number; H: number; env: THREE.Texture}> = ({tex, aspect, H, env}) => {
  const theta = 1.5;
  const R = (H * aspect) / theta;
  return (
    <>
      <mesh rotation={[0, Math.PI, 0]}>
        <cylinderGeometry args={[R, R, H, 48, 1, true, -theta / 2 + Math.PI, theta]} />
        <meshPhysicalMaterial map={tex} roughness={0.28} clearcoat={0.8} envMap={env} envMapIntensity={0.35} alphaTest={0.4} />
      </mesh>
      <mesh position={[0, 0, -R * 0.35]} scale={[1, 1, 0.55]}>
        <cylinderGeometry args={[R * 0.92, R * 0.92, H * 0.97, 40, 1, false, Math.PI / 2, Math.PI]} />
        <meshPhysicalMaterial color="#C9CDD3" metalness={0.6} roughness={0.3} envMap={env} envMapIntensity={0.6} />
      </mesh>
    </>
  );
};
const useTex = (img: HTMLImageElement | null) =>
  useMemo(() => {
    if (!img) return null;
    const x = new THREE.Texture(img);
    x.colorSpace = THREE.SRGBColorSpace;
    x.needsUpdate = true;
    return x;
  }, [img]);

/* ================= B-ROLL: ICED TEH TARIK ON A MAMAK TABLE ================= */
export const GLASS = new THREE.Vector3(400, 0, 0);
export const TehAis: React.FC<{t: number; drink?: number}> = ({t, drink = 0}) => {
  const env = useEnv();
  const marble = useMemo(
    () =>
      cnv(512, 512, (g) => {
        g.fillStyle = '#E9E6E0';
        g.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 40; i++) {
          g.strokeStyle = `rgba(120,120,130,${0.05 + rr(i) * 0.12})`;
          g.lineWidth = 0.6 + rr(i + 1) * 2;
          g.beginPath();
          let x = rr(i + 2) * 512,
            y = 0;
          g.moveTo(x, y);
          while (y < 512) {
            x += (rr(i * 7 + y) - 0.5) * 40;
            y += 20;
            g.lineTo(x, y);
          }
          g.stroke();
        }
      }),
    [],
  );
  const lvl = 1.9 - drink * 0.5;
  const glassProfile = useMemo(() => {
    const pts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.52, 0), new THREE.Vector2(0.56, 0.06), new THREE.Vector2(0.72, 2.6), new THREE.Vector2(0.73, 2.62)];
    return new THREE.LatheGeometry(pts, 64);
  }, []);
  const drops = useMemo(
    () =>
      Array.from({length: 90}, (_, i) => {
        const a = rr(i + 300) * Math.PI * 2,
          y = 0.15 + rr(i + 301) * 2.2;
        const r = 0.56 + (0.16 * y) / 2.6 + 0.012;
        return {x: Math.cos(a) * r, z: Math.sin(a) * r, y, s: 0.01 + Math.pow(rr(i + 302), 3) * 0.035, a};
      }).filter((d) => Math.sin(d.a) > -0.2),
    [],
  );
  const soft = useMemo(softTex, []);
  return (
    <group position={[GLASS.x, GLASS.y, GLASS.z]}>
      <color attach="background" args={['#2A1A10']} />
      <hemisphereLight args={['#FFE8CC', '#3A2618', 0.55]} />
      <directionalLight position={[-3, 5, 4]} color="#FFE2B8" intensity={2.0} />
      <pointLight position={[2, 2.5, -2]} color="#FFB060" intensity={10} distance={8} decay={1.4} />
      <pointLight position={[-1.5, 1.5, 3]} color="#FFFFFF" intensity={2.5} distance={7} decay={1.8} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 14]} />
        <meshPhysicalMaterial map={marble} roughness={0.25} clearcoat={0.8} envMap={env} envMapIntensity={0.3} />
      </mesh>
      {/* glass */}
      <mesh geometry={glassProfile}>
        <meshPhysicalMaterial color="#FFFFFF" roughness={0.04} transmission={1} thickness={0.15} ior={1.5} transparent opacity={0.35} side={THREE.DoubleSide} envMap={env} envMapIntensity={0.8} />
      </mesh>
      {/* teh tarik + froth */}
      <mesh position={[0, lvl / 2 + 0.04, 0]}>
        <cylinderGeometry args={[0.52 + (0.16 * lvl) / 2.6, 0.52, lvl, 48]} />
        <meshPhysicalMaterial color="#B8763C" roughness={0.2} transmission={0.25} thickness={1} clearcoat={0.6} />
      </mesh>
      <mesh position={[0, lvl + 0.08, 0]}>
        <cylinderGeometry args={[0.535 + (0.16 * lvl) / 2.6, 0.53 + (0.16 * lvl) / 2.6, 0.12, 48]} />
        <meshStandardMaterial color="#E4C192" roughness={0.75} />
      </mesh>
      {/* ice cubes */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[(rr(i + 40) - 0.5) * 0.5, lvl - 0.05 + rr(i + 41) * 0.15, (rr(i + 42) - 0.5) * 0.4]} rotation={[rr(i) * 2, rr(i + 1) * 2 + t * 0.05, rr(i + 2)]}>
          <boxGeometry args={[0.32, 0.3, 0.3]} />
          <meshPhysicalMaterial color="#F4FAFF" roughness={0.08} transmission={0.85} thickness={0.3} ior={1.31} envMap={env} envMapIntensity={0.7} />
        </mesh>
      ))}
      {/* straw */}
      <mesh position={[0.2, 2.1, 0.05]} rotation={[0, 0, -0.2]}>
        <cylinderGeometry args={[0.045, 0.045, 3.2, 16, 1, true]} />
        <meshPhysicalMaterial color="#E8443A" roughness={0.3} clearcoat={0.8} side={THREE.DoubleSide} />
      </mesh>
      {/* condensation */}
      {drops.map((d, i) => {
        const slide = i % 9 === 0 ? ((t * 0.25 + rr(i)) % 1) * 0.8 : 0;
        return (
          <mesh key={`d${i}`} position={[d.x, d.y - slide, d.z]} scale={[d.s, d.s * 1.3, d.s * 0.6]} rotation={[0, -d.a + Math.PI / 2, 0]}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshPhysicalMaterial color="#D8C0A8" roughness={0.02} transmission={1} thickness={0.05} ior={1.33} transparent opacity={0.7} envMap={env} envMapIntensity={0.3} />
          </mesh>
        );
      })}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, 0.01, 0.1]}>
        <planeGeometry args={[2.2, 2.2]} />
        <meshBasicMaterial map={soft} color="#3A1E08" transparent opacity={0.45} depthWrite={false} />
      </mesh>
      {/* mamak background: warm bulbs, blurred */}
      <group position={[0, 2.5, -3]}>
        <Bokeh t={t} n={30} spread={[14, 8, 3]} c={['#FFB060', '#FFD08A', '#FF8A40', '#FFF0D0']} o={0.7} />
      </group>
    </group>
  );
};

/* ================= B-ROLL: SQUEEZE BLUE GEL ONTO THE BRUSH ================= */
export const SQUEEZE = new THREE.Vector3(500, 0, 0);
export const Squeeze: React.FC<{t: number; img: HTMLImageElement | null; aspect: number; k: number}> = ({t, img, aspect, k}) => {
  const env = useEnv();
  const tex = useTex(img);
  const soft = useMemo(softTex, []);
  return (
    <group position={[SQUEEZE.x, SQUEEZE.y, SQUEEZE.z]}>
      <color attach="background" args={['#1E2A36']} />
      <hemisphereLight args={['#E8F2FF', '#30302C', 0.55]} />
      <directionalLight position={[-3, 6, 4]} color="#FFF6EC" intensity={2.0} />
      <pointLight position={[2.5, 2, 2]} color="#BFD8FF" intensity={6} distance={9} decay={1.4} />
      {/* counter */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 14]} />
        <meshPhysicalMaterial color="#D8DCE0" roughness={0.2} clearcoat={1} envMap={env} envMapIntensity={0.4} />
      </mesh>
      <mesh position={[0, 3, -4]}>
        <planeGeometry args={[20, 10]} />
        <meshStandardMaterial color="#58708C" roughness={0.9} />
      </mesh>
      {/* brush lying down, bristles up */}
      <Brush t={t} p={[-0.3, 0.75, 0.2]} rot={[Math.PI / 2, 0, 0]} gel={k} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.5, 0.01, 0.2]}>
        <planeGeometry args={[6, 1.2]} />
        <meshBasicMaterial map={soft} color="#000" transparent opacity={0.35} depthWrite={false} />
      </mesh>
      {/* tube above, cap end down, moving along the head as it squeezes */}
      {tex && (
        <group position={[-0.9 + 1.21 * k - 0.3, 2.7 + 0.03 * Math.sin(t * 6), 0.2]} rotation={[0, 0.35, 0.25]} scale={[0.75 * (1 - 0.06 * k), 0.75, 0.75 * (1 - 0.18 * k)]}>
          <TubeMesh tex={tex} aspect={aspect} H={3.2} env={env} />
        </group>
      )}
      {/* gel stream from nozzle to bristles */}
      {k > 0 && k < 0.98 && (
        <mesh position={[-0.9 + 1.21 * k, 1.38, 0.2]}>
          <cylinderGeometry args={[0.08, 0.11, 0.3, 14]} />
          <meshPhysicalMaterial color="#2F8CF0" roughness={0.04} clearcoat={1} transmission={0.45} thickness={0.25} envMap={env} envMapIntensity={0.8} />
        </mesh>
      )}
      <group position={[0, 2, -2]}>
        <Bokeh t={t} n={18} spread={[12, 6, 2]} c={['#FFFFFF', '#CFE0FF']} o={0.35} />
      </group>
    </group>
  );
};

/* ================= B-ROLL: SPIT BLUE FOAM INTO THE SINK ================= */
export const SINK = new THREE.Vector3(600, 0, 0);
export const Sink: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const env = useEnv();
  const basin = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      pts.push(new THREE.Vector2(0.15 + Math.sin(u * Math.PI * 0.5) * 2.2, -1.1 * Math.cos(u * Math.PI * 0.5)));
    }
    pts.push(new THREE.Vector2(2.5, 0.0));
    return new THREE.LatheGeometry(pts, 80);
  }, []);
  const k = ss(t0, t0 + 1.4, t);
  const counter = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-8, -6);
    sh.lineTo(8, -6);
    sh.lineTo(8, 6);
    sh.lineTo(-8, 6);
    sh.closePath();
    const hole = new THREE.Path();
    hole.absellipse(0, 0, 2.47, 2.47 * 0.75, 0, Math.PI * 2, false, 0);
    sh.holes.push(hole);
    return new THREE.ShapeGeometry(sh, 64);
  }, []);
  const spout = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 1.55, -2.75), new THREE.Vector3(0, 1.85, -2.3), new THREE.Vector3(0, 1.6, -1.6), new THREE.Vector3(0, 1.3, -1.55)]), 30, 0.08, 16), []);
  const marble = useMemo(
    () =>
      cnv(512, 512, (g) => {
        g.fillStyle = '#C9CDD2';
        g.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 40; i++) {
          g.strokeStyle = `rgba(90,96,104,${0.06 + rr(i + 9) * 0.12})`;
          g.lineWidth = 0.6 + rr(i + 1) * 2;
          g.beginPath();
          let x = rr(i + 2) * 512,
            y = 0;
          g.moveTo(x, y);
          while (y < 512) {
            x += (rr(i * 7 + y) - 0.5) * 40;
            y += 20;
            g.lineTo(x, y);
          }
          g.stroke();
        }
      }),
    [],
  );
  const tiles = useMemo(() => {
    const x = cnv(512, 256, (g) => {
      g.fillStyle = '#9FB3C6';
      g.fillRect(0, 0, 512, 256);
      g.strokeStyle = '#D8E2EA';
      g.lineWidth = 4;
      for (let i = 0; i <= 8; i++) {
        g.beginPath();
        g.moveTo(i * 64, 0);
        g.lineTo(i * 64, 256);
        g.stroke();
      }
      for (let j = 0; j <= 8; j++) {
        g.beginPath();
        g.moveTo(0, j * 32);
        g.lineTo(512, j * 32);
        g.stroke();
      }
    });
    x.wrapS = x.wrapT = THREE.RepeatWrapping;
    x.repeat.set(2, 2);
    return x;
  }, []);
  return (
    <group position={[SINK.x, SINK.y, SINK.z]}>
      <color attach="background" args={['#202A34']} />
      <hemisphereLight args={['#F0F6FF', '#3A3A3A', 0.35]} />
      <directionalLight position={[-3, 5, 2]} color="#FFF6EC" intensity={1.1} />
      <pointLight position={[1.5, 2.0, 1.0]} color="#DDEBFF" intensity={1.5} distance={7} decay={1.6} />
      <mesh geometry={basin} scale={[1, 1, 0.75]}>
        <meshPhysicalMaterial color="#DADDE0" roughness={0.14} clearcoat={1} clearcoatRoughness={0.05} side={THREE.DoubleSide} envMap={env} envMapIntensity={0.25} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} geometry={counter}>
        <meshPhysicalMaterial map={marble} roughness={0.22} clearcoat={1} clearcoatRoughness={0.1} envMap={env} envMapIntensity={0.2} />
      </mesh>
      {/* tiled backsplash */}
      <mesh position={[0, 3, -3.4]}>
        <planeGeometry args={[16, 8]} />
        <meshPhysicalMaterial map={tiles} roughness={0.2} clearcoat={0.8} envMap={env} envMapIntensity={0.2} />
      </mesh>
      {/* running water from the spout + ripples + film toward the drain */}
      <mesh position={[0, 0.42 + Math.sin(t * 40) * 0.01, -1.55]}>
        <cylinderGeometry args={[0.045, 0.06, 1.7, 14, 1, true]} />
        <meshPhysicalMaterial color="#DCEBFF" roughness={0.05} clearcoat={1} transparent opacity={0.45} envMap={env} envMapIntensity={0.6} />
      </mesh>
      {[0, 1, 2, 3].map((i) => {
        const u = (t * 1.2 + i / 4) % 1;
        return (
          <mesh key={`rp${i}`} position={[0, -0.42, -1.55]} rotation={[-Math.PI / 2 + 0.45, 0, 0]} scale={0.1 + u * 0.6}>
            <ringGeometry args={[0.9, 1, 40]} />
            <meshBasicMaterial color="#EAF4FF" transparent opacity={0.35 * (1 - u)} depthWrite={false} />
          </mesh>
        );
      })}
      {Array.from({length: 7}, (_, i) => {
        const u = (t * 0.6 + i / 7) % 1;
        const a = -Math.PI / 2 + (i - 3) * 0.12;
        const r = 1.45 * (1 - u) + 0.25;
        const y = -1.1 * Math.cos(Math.asin(Math.min(1, Math.max(0, (r - 0.15) / 2.2)))) + 0.02;
        return (
          <mesh key={`fl${i}`} position={[Math.cos(a) * r, y, Math.sin(a) * r * 0.75]} rotation={[-Math.PI / 2, 0, a + Math.PI / 2]} scale={[0.04, 0.35, 1]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial color="#F2F8FF" transparent opacity={0.25 * Math.sin(u * Math.PI)} depthWrite={false} />
          </mesh>
        );
      })}
      {Array.from({length: 26}, (_, i) => {
        const a = rr(i + 700) * Math.PI * 2,
          r = 0.6 + rr(i + 701) * 1.6;
        const y = -1.1 * Math.cos(Math.asin(Math.min(1, (r - 0.15) / 2.2))) + 0.02;
        return (
          <mesh key={`wd${i}`} position={[Math.cos(a) * r, y, Math.sin(a) * r * 0.75]} scale={[0.03 + rr(i) * 0.04, 0.015, 0.03 + rr(i + 1) * 0.04]}>
            <sphereGeometry args={[1, 10, 6]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0.02} clearcoat={1} transparent opacity={0.5} envMap={env} envMapIntensity={0.6} />
          </mesh>
        );
      })}
      {/* drain */}
      <mesh position={[0, -1.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.25, 32]} />
        <meshPhysicalMaterial color="#A8AEB4" metalness={1} roughness={0.2} envMap={env} envMapIntensity={1} />
      </mesh>
      {/* faucet */}
      <mesh position={[0, 0.8, -2.75]}>
        <cylinderGeometry args={[0.13, 0.17, 1.6, 24]} />
        <meshPhysicalMaterial color="#C8CED4" metalness={1} roughness={0.15} envMap={env} envMapIntensity={0.8} />
      </mesh>
      <mesh geometry={spout}>
        <meshPhysicalMaterial color="#C8CED4" metalness={1} roughness={0.15} envMap={env} envMapIntensity={0.8} />
      </mesh>
      {/* blue + white foam blob sliding to the drain */}
      {k > 0 &&
        Array.from({length: 46}, (_, i) => {
          const ang = rr(i + 500) * Math.PI * 2,
            rad = Math.sqrt(rr(i + 501)) * 0.45;
          const r0 = 0.9 + rad * Math.cos(ang),
            slide = ss(t0 + 0.6, t0 + 3.5, t) * 0.75;
          const r = Math.max(0.05, r0 * (1 - slide));
          const a = 0.6 + rad * Math.sin(ang);
          const yb = -1.1 * Math.cos(Math.asin(Math.min(1, (r - 0.15) / 2.2))) + 0.05;
          const sc = (0.04 + Math.pow(rr(i + 502), 2) * 0.12) * ss(0, 0.3, k - rr(i + 503) * 0.4);
          return (
            <mesh key={i} position={[Math.cos(a) * r, yb + sc * 0.6, Math.sin(a) * r * 0.75]} scale={sc}>
              <sphereGeometry args={[1, 12, 10]} />
              <meshPhysicalMaterial color={i % 3 === 0 ? '#4FA3F0' : i % 3 === 1 ? '#BFE0FF' : '#FFFFFF'} roughness={0.08} clearcoat={1} envMap={env} envMapIntensity={0.6} />
            </mesh>
          );
        })}
      {/* falling foam drop */}
      {t > t0 - 0.2 && t < t0 + 0.4 && (
        <mesh position={[0.6, 2.5 - ss(t0 - 0.2, t0 + 0.4, t) * 3.3, 0.5]} scale={[0.22, 0.3, 0.22]}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshPhysicalMaterial color="#8CC6FF" roughness={0.08} clearcoat={1} envMap={env} envMapIntensity={0.6} />
        </mesh>
      )}
    </group>
  );
};
