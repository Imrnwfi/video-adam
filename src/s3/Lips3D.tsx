// Macro 3D lips: cracked dry texture, peeling flake with attached fibres, raw patch,
// evaporating moisture, serum layer, healthy glossy lips. Own procedural assets.
import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

const hash = (x: number, y: number, z = 0) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export const LIP_A = 3.3; // half width
// lip surface point for (u in [-1,1], v in [0,1]); upper lip goes up from the mouth line, lower goes down
export const lipPoint = (upper: boolean, u: number, v: number, groove = 0, inflate = 0): [number, number, number] => {
  const e = Math.max(0, 1 - u * u);
  const bow = upper ? 1 + 0.16 * Math.exp(-(((Math.abs(u) - 0.17) / 0.09) ** 2)) - 0.12 * Math.exp(-((u / 0.07) ** 2)) : 1;
  const h = (upper ? 1.05 : 1.25) * Math.pow(e, 0.55) * bow + 0.02;
  const d = (upper ? 1.0 : 1.3) * Math.pow(e, 0.5) + 0.04;
  const phi = v * Math.PI;
  const sy = (1 - Math.cos(phi)) / 2;
  let z = d * Math.pow(Math.sin(phi), 0.75);
  // vertical lip lines / cracks
  const n = 15;
  const w = u * n + 0.35 * Math.sin(v * 5 + u * 9) + 0.5 * hash(Math.floor(u * n + 50), 1);
  const f = w - Math.floor(w) - 0.5;
  const g = Math.exp(-((f / 0.07) ** 2)) * Math.pow(Math.sin(phi), 0.6);
  z -= groove * 0.09 * g;
  z += inflate * Math.pow(Math.sin(phi), 0.5) + inflate * 0.3;
  const x = LIP_A * u * (1 - 0.05 * sy);
  const y = (upper ? 1 : -1) * h * sy * (1 + inflate * 0.15) + (upper ? 0.02 : -0.02);
  return [x, y, z];
};

const makeGeo = (upper: boolean, groove: number, inflate: number, u0 = -1, u1 = 1, v0 = 0, v1 = 1, nu = 160, nv = 48) => {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const u = u0 + ((u1 - u0) * i) / nu;
      const v = v0 + ((v1 - v0) * j) / nv;
      pos.push(...lipPoint(upper, u, v, groove, inflate));
      uv.push((u + 1) / 2, upper ? 0.5 + v / 2 : 0.5 - v / 2);
    }
  }
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      const b = a + 1;
      const c = a + nu + 1;
      const d = c + 1;
      if (upper) idx.push(a, c, b, b, c, d);
      else idx.push(a, b, c, b, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

// ---------- procedural textures ----------
const texCache: Record<string, THREE.CanvasTexture> = {};
const makeTex = (kind: 'dry' | 'bump' | 'healthy') => {
  if (texCache[kind]) return texCache[kind];
  const W = 1024;
  const H = 512;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d')!;
  const img = ctx.createImageData(W, H);
  // jittered grid of cell seeds (elongated vertically)
  const GX = 30;
  const GY = 9;
  const seeds: [number, number][][] = [];
  for (let gy = 0; gy < GY; gy++) {
    seeds.push([]);
    for (let gx = 0; gx < GX; gx++) seeds[gy].push([(gx + 0.15 + 0.7 * hash(gx, gy, 1)) / GX, (gy + 0.15 + 0.7 * hash(gx, gy, 2)) / GY]);
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const px = x / W;
      const py = y / H;
      const cx = Math.floor(px * GX);
      const cy = Math.floor(py * GY);
      let d1 = 9;
      let d2 = 9;
      let id = 0;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const gx = cx + ox;
          const gy = cy + oy;
          if (gx < 0 || gy < 0 || gx >= GX || gy >= GY) continue;
          const s = seeds[gy][gx];
          const dx = (px - s[0]) * GX;
          const dy = ((py - s[1]) * GY) / 1.0;
          const dd = Math.sqrt(dx * dx + dy * dy * 0.55);
          if (dd < d1) {
            d2 = d1;
            d1 = dd;
            id = gx * 31 + gy;
          } else if (dd < d2) d2 = dd;
        }
      }
      const edge = d2 - d1; // 0 at crack
      const k = (y * W + x) * 4;
      const nz = hash(x * 0.37, y * 0.53, 3);
      const fine = 0.5 + 0.5 * Math.sin(px * 900 + Math.sin(py * 20) * 3);
      if (kind === 'dry') {
        const crack = clamp(1 - edge / 0.11);
        const tone = 0.85 + 0.15 * hash(id, 7);
        // pale flaky pink cells
        let r = (226 + 16 * nz) * tone;
        let g = (140 + 18 * nz) * tone;
        let b = (146 + 16 * nz) * tone;
        // whitish flake rims near crack edges
        const rim = clamp(1 - Math.abs(edge - 0.17) / 0.07) * 0.6 * (0.4 + 0.6 * hash(id, 9));
        r += (255 - r) * rim;
        g += (240 - g) * rim;
        b += (236 - b) * rim;
        // dark red crack
        r = r * (1 - crack) + 128 * crack;
        g = g * (1 - crack) + 12 * crack;
        b = b * (1 - crack) + 28 * crack;
        img.data[k] = r;
        img.data[k + 1] = g;
        img.data[k + 2] = b;
      } else if (kind === 'bump') {
        const crack = clamp(1 - edge / 0.13);
        const v = 200 - 190 * crack + 30 * nz + 25 * clamp(edge - 0.2);
        img.data[k] = img.data[k + 1] = img.data[k + 2] = clamp(v / 255) * 255;
      } else {
        // healthy: soft pink with faint vertical lip lines
        const line = Math.pow(fine, 6) * 0.12;
        img.data[k] = 222 - 20 * line + 6 * nz;
        img.data[k + 1] = 92 - 25 * line + 6 * nz;
        img.data[k + 2] = 116 - 20 * line + 6 * nz;
      }
      img.data[k + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  if (kind !== 'bump') t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  texCache[kind] = t;
  return t;
};

const blobTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const cv = document.createElement('canvas');
    cv.width = cv.height = 256;
    const ctx = cv.getContext('2d')!;
    const img = ctx.createImageData(256, 256);
    for (let y = 0; y < 256; y++)
      for (let x = 0; x < 256; x++) {
        const dx = (x - 128) / 118;
        const dy = (y - 128) / 112;
        const a = Math.atan2(dy, dx);
        const rr = 0.78 + 0.1 * Math.sin(a * 5 + 1) + 0.06 * Math.sin(a * 11 + 2) + 0.05 * (hash(Math.floor(a * 18), 3) - 0.5);
        const d = Math.sqrt(dx * dx + dy * dy);
        const v = clamp((rr - d) / 0.04);
        const k = (y * 256 + x) * 4;
        img.data[k] = img.data[k + 1] = img.data[k + 2] = v * 255;
        img.data[k + 3] = 255;
      }
    ctx.putImageData(img, 0, 0);
    t = new THREE.CanvasTexture(cv);
    return t;
  };
})();

const Env: React.FC = () => {
  const {gl, scene} = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  }, [gl, scene]);
  return null;
};

export type LipCam = {pos: [number, number, number]; at: [number, number, number]; fov: number};
const CamSet: React.FC<LipCam> = ({pos, at, fov}) => {
  const {camera} = useThree();
  camera.position.set(pos[0], pos[1], pos[2]);
  (camera as THREE.PerspectiveCamera).fov = fov;
  camera.lookAt(at[0], at[1], at[2]);
  camera.updateProjectionMatrix();
  return null;
};
// project a world point to screen px for HTML/SVG overlays
const tmpCam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.1, 100);
export const project = (cam: LipCam, p: [number, number, number], w = 1080, h = 1920): [number, number] => {
  tmpCam.aspect = w / h;
  tmpCam.fov = cam.fov;
  tmpCam.position.set(...cam.pos);
  tmpCam.lookAt(...cam.at);
  tmpCam.updateProjectionMatrix();
  tmpCam.updateMatrixWorld();
  const v = new THREE.Vector3(...p).project(tmpCam);
  return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h];
};

// flake patch on the lower lip
export const FLAKE = {u0: -0.07, u1: 0.09, v0: 0.22, v1: 0.52};
const flakeLift = (u: number, v: number, lift: number): [number, number, number] => {
  const [x, y, z] = lipPoint(false, u, v, 0.4, 0.012);
  // attached along the lower edge (v1); free edge (v0) lifts up and out towards the camera
  const s = clamp((FLAKE.v1 - v) / (FLAKE.v1 - FLAKE.v0));
  const curl = s * s * lift;
  return [x + Math.sin(u * 30) * 0.015 * curl, y + 0.22 * s * lift + 0.25 * s * s * lift, z + 0.55 * Math.pow(s, 1.5) * lift + 0.015 * s];
};
export const flakeTip = (lift: number) => flakeLift(-0.02, FLAKE.v0, lift);
const makeFlakeGeo = (lift: number, side: number) => {
  const nu = 50;
  const nv = 24;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      let u = FLAKE.u0 + ((FLAKE.u1 - FLAKE.u0) * i) / nu;
      let v = FLAKE.v0 + ((FLAKE.v1 - FLAKE.v0) * j) / nv;
      // ragged outline
      if (i === 0 || i === nu) u += (hash(j, i, 4) - 0.5) * 0.03;
      if (j === 0) v += (hash(i, 9, 4) - 0.5) * 0.05;
      const p = flakeLift(u, v, lift);
      pos.push(p[0], p[1], p[2] + side * 0.006);
      uv.push((u + 1) / 2, 0.5 - v / 2);
    }
  }
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      const b = a + 1;
      const c = a + nu + 1;
      const d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

const Fibre: React.FC<{a: THREE.Vector3; b: THREE.Vector3; r: number; color: string}> = ({a, b, r, color}) => {
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const dir = b.clone().sub(a);
  const len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return (
    <mesh position={mid} quaternion={q}>
      <cylinderGeometry args={[r * 0.6, r, len, 6]} />
      <meshStandardMaterial color={color} roughness={0.5} transparent opacity={0.92} />
    </mesh>
  );
};

export type LipState = {
  T: number;
  cam: LipCam;
  dry?: number; // 1 = cracked, 0 = healthy
  deep?: number; // deeper cracks
  lift?: number; // flake lift 0..1 (-1 = no flake)
  snap?: number; // fibres snapped 0..1
  flakeAway?: number; // flake carried out of frame 0..1
  raw?: number; // red raw patch
  evap?: number; // moisture bubbles
  serum?: number; // serum coverage 0..1 (sweep from left)
  serumGlow?: number;
  fingers?: FingerSpec[];
};

const rq = (v: number, n = 60) => Math.round(v * n) / n;

export const Lips3D: React.FC<LipState & {w?: number; h?: number}> = ({T, cam, dry = 1, deep = 0, lift = -1, snap = 0, flakeAway = 0, raw = 0, evap = 0, serum = 0, serumGlow = 0, fingers = [], w = 1080, h = 1920}) => {
  const groove = rq(0.5 + deep * 1.3, 20) * clamp(dry * 1.2);
  const geoU = useMemo(() => makeGeo(true, groove, 0), [groove]);
  const geoL = useMemo(() => makeGeo(false, groove, 0), [groove]);
  const geoUh = useMemo(() => makeGeo(true, 0, 0.006), []);
  const geoLh = useMemo(() => makeGeo(false, 0, 0.006), []);
  const dryTex = useMemo(() => makeTex('dry'), []);
  const bumpTex = useMemo(() => makeTex('bump'), []);
  const healthyTex = useMemo(() => makeTex('healthy'), []);
  const sv = rq(serum, 80);
  const geoSU = useMemo(() => (sv > 0.001 ? makeGeo(true, 0, 0.045, -1, -1 + 2 * sv, 0.04, 1, 120, 30) : null), [sv]);
  const geoSL = useMemo(() => (sv > 0.001 ? makeGeo(false, 0, 0.045, -1, -1 + 2 * sv, 0.04, 1, 120, 30) : null), [sv]);
  const lq = rq(Math.max(0, lift), 90);
  const flakeTop = useMemo(() => (lift >= 0 ? makeFlakeGeo(lq, 1) : null), [lq, lift >= 0]);
  const rawGeo = useMemo(() => {
    const g = makeGeo(false, 0, 0.004, FLAKE.u0 - 0.03, FLAKE.u1 + 0.03, FLAKE.v0 - 0.02, FLAKE.v1 + 0.04, 40, 20);
    const uvA = g.getAttribute('uv') as THREE.BufferAttribute;
    for (let j = 0; j <= 20; j++) for (let i = 0; i <= 40; i++) uvA.setXY(j * 41 + i, i / 40, j / 20);
    uvA.needsUpdate = true;
    return g;
  }, []);
  const healthy = clamp(1 - dry);
  // fibres between flake underside and lip
  const fibres = useMemo(() => {
    if (lift < 0) return [];
    const out: {a: THREE.Vector3; b: THREE.Vector3; r: number; k: number}[] = [];
    for (let i = 0; i < 26; i++) {
      const u = FLAKE.u0 + 0.03 + (FLAKE.u1 - FLAKE.u0 - 0.06) * hash(i, 2, 8);
      const v = FLAKE.v0 + (FLAKE.v1 - FLAKE.v0) * (0.25 + 0.4 * hash(i, 3, 8));
      const a = new THREE.Vector3(...flakeLift(u, v, lq));
      const b = new THREE.Vector3(...lipPoint(false, u + (hash(i, 5) - 0.5) * 0.02, v + 0.02, 0, 0.004));
      out.push({a, b, r: 0.005 + 0.006 * hash(i, 6), k: hash(i, 7)});
    }
    return out;
  }, [lq, lift >= 0]);
  const away = flakeAway;
  return (
    <ThreeCanvas width={w} height={h} style={{position: 'absolute', inset: 0}} gl={{antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.82, preserveDrawingBuffer: true}} camera={{position: cam.pos, fov: cam.fov}}>
      <CamSet {...cam} />
      <Env />
      <hemisphereLight args={['#FFF4EC', '#5A1E22', 0.45]} />
      <directionalLight position={[-4, 6, 8]} intensity={2.0} color="#FFF1E6" />
      <directionalLight position={[5, -2, 5]} intensity={0.9} color="#FFD3D8" />
      <directionalLight position={[0, 4, -6]} intensity={1.6} color="#FFFFFF" />
      {/* mouth gap */}
      <mesh position={[0, 0, -0.15]}>
        <planeGeometry args={[LIP_A * 2, 0.16]} />
        <meshBasicMaterial color="#2A060B" />
      </mesh>
      {/* dry lips */}
      <mesh geometry={geoU}>
        <meshPhysicalMaterial color="#F2B3B6" map={dryTex} bumpMap={bumpTex} bumpScale={1.4 + deep * 2.5} roughness={0.72} clearcoat={0.15} clearcoatRoughness={0.6} envMapIntensity={0.55} sheen={0.4} sheenColor="#FFE4E0" side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geoL}>
        <meshPhysicalMaterial color="#F2B3B6" map={dryTex} bumpMap={bumpTex} bumpScale={1.4 + deep * 2.5} roughness={0.72} clearcoat={0.15} clearcoatRoughness={0.6} envMapIntensity={0.55} sheen={0.4} sheenColor="#FFE4E0" side={THREE.DoubleSide} />
      </mesh>
      {/* raw exposed patch under the flake */}
      {raw > 0.001 && (
        <mesh geometry={rawGeo} renderOrder={1}>
          <meshPhysicalMaterial color="#D0192E" emissive="#7A0614" emissiveIntensity={0.45} roughness={0.45} clearcoat={0} envMapIntensity={0.3} transparent alphaMap={blobTex()} opacity={clamp(raw)} side={THREE.DoubleSide} />
        </mesh>
      )}
      {/* healthy glossy lips crossfade */}
      {healthy > 0.001 && (
        <>
          <mesh geometry={geoUh} renderOrder={2}>
            <meshPhysicalMaterial color="#F08FA2" map={healthyTex} roughness={0.3} clearcoat={1} clearcoatRoughness={0.1} envMapIntensity={0.45} sheen={0.15} sheenColor="#FFC9D2" transparent opacity={healthy} depthWrite={healthy > 0.98} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={geoLh} renderOrder={2}>
            <meshPhysicalMaterial color="#F08FA2" map={healthyTex} roughness={0.3} clearcoat={1} clearcoatRoughness={0.1} envMapIntensity={0.45} sheen={0.15} sheenColor="#FFC9D2" transparent opacity={healthy} depthWrite={healthy > 0.98} side={THREE.DoubleSide} />
          </mesh>
        </>
      )}
      {/* peeling flake + fibres */}
      {flakeTop && away < 1 && (
        <group position={[0, away * 2.6, away * 1.5]} rotation={[-away * 0.6, 0, away * 0.3]}>
          <mesh geometry={flakeTop} renderOrder={3}>
            <meshPhysicalMaterial map={dryTex} color="#FFFFFF" emissive="#5A2A2A" emissiveIntensity={0.25} roughness={0.8} side={THREE.DoubleSide} sheen={0.6} sheenColor="#FFFFFF" />
          </mesh>
        </group>
      )}
      {away < 0.05 &&
        fibres.map((f, i) => {
          if (f.k < snap) return null;
          const b = f.b.clone();
          return <Fibre key={i} a={f.a} b={b} r={f.r} color={i % 3 === 0 ? '#F7D6D2' : '#E99AA0'} />;
        })}
      {/* evaporating moisture bubbles */}
      {evap > 0.001 &&
        Array.from({length: 34}, (_, i) => {
          const u = -0.8 + 1.6 * hash(i, 1, 9);
          const base = lipPoint(hash(i, 4, 9) > 0.5, u, 0.5, 0, 0.05);
          const per = 1.6 + hash(i, 2, 9) * 1.2;
          const ph = ((T + hash(i, 3, 9) * per) % per) / per;
          const y = base[1] + ph * ph * 4.2;
          const r = 0.05 + 0.08 * hash(i, 5, 9);
          const op = evap * Math.sin(Math.PI * ph) * 0.85;
          return (
            <mesh key={i} position={[base[0] + Math.sin(ph * 6 + i) * 0.12, y, base[2] + 0.2]}>
              <sphereGeometry args={[r * (0.6 + ph * 0.6), 20, 14]} />
              <meshPhysicalMaterial color="#FFFFFF" roughness={0.02} metalness={0} clearcoat={1} transparent opacity={op} envMapIntensity={2} />
            </mesh>
          );
        })}
      {fingers.map((f, i) => (
        <Finger3D key={i} {...f} />
      ))}
      {/* serum layer */}
      {geoSU && geoSL && (
        <>
          <mesh geometry={geoSU} renderOrder={4}>
            <meshPhysicalMaterial color="#F7C98B" emissive="#F2A65A" emissiveIntensity={0.15 + serumGlow * 0.3} roughness={0.02} clearcoat={1} clearcoatRoughness={0.02} transparent opacity={0.58} depthWrite={false} envMapIntensity={2.2} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={geoSL} renderOrder={4}>
            <meshPhysicalMaterial color="#F7C98B" emissive="#F2A65A" emissiveIntensity={0.15 + serumGlow * 0.3} roughness={0.02} clearcoat={1} clearcoatRoughness={0.02} transparent opacity={0.58} depthWrite={false} envMapIntensity={2.2} side={THREE.DoubleSide} />
          </mesh>
        </>
      )}
    </ThreeCanvas>
  );
};

// ---------- 3D CGI finger with long white nail ----------
const fingerTex = (() => {
  const cache: Record<string, THREE.CanvasTexture> = {};
  return (kind: 'map' | 'bump') => {
    if (cache[kind]) return cache[kind];
    const W = 512;
    const H = 1024;
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const ctx = cv.getContext('2d')!;
    const img = ctx.createImageData(W, H);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const u = x / W;
        const v = y / H; // 0 = base, 1 = tip
        const n = hash(x * 0.71, y * 0.37, 5);
        // knuckle crease bands (dorsal side = u around 0.5)
        let crease = 0;
        for (const kv of [0.38, 0.66]) {
          for (let m = -2; m <= 2; m++) {
            const yy = kv + m * 0.012 + 0.006 * Math.sin(u * 40 + m);
            crease = Math.max(crease, Math.exp(-(((v - yy) / 0.0025) ** 2)) * (1 - Math.abs(m) * 0.25));
          }
        }
        const fine = Math.exp(-((((((v * 140 + Math.sin(u * 25) * 0.6) % 1) - 0.5) / 0.08) ** 2))) * 0.25;
        const k = (y * W + x) * 4;
        if (kind === 'map') {
          const blush = clamp((v - 0.8) / 0.2) * 0.25;
          img.data[k] = 212 - 40 * crease + 8 * n + 6 * blush;
          img.data[k + 1] = 152 - 45 * crease + 8 * n - 30 * blush;
          img.data[k + 2] = 124 - 40 * crease + 8 * n - 20 * blush;
        } else {
          const val = 200 - 150 * crease - 50 * fine + 20 * n;
          img.data[k] = img.data[k + 1] = img.data[k + 2] = clamp(val / 255) * 255;
        }
        img.data[k + 3] = 255;
      }
    ctx.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(cv);
    if (kind === 'map') t.colorSpace = THREE.SRGBColorSpace;
    cache[kind] = t;
    return t;
  };
})();

// finger along +y, tip hemisphere centre at origin, dorsal side = +z
const makeFingerGeo = (r: number, L: number) => {
  const nu = 48;
  const nv = 90;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++) {
    const v = j / nv; // 0 base .. 1 tip pole
    // profile: cylinder part for v<0.8, hemisphere for v>=0.8
    let y: number;
    let rad: number;
    if (v < 0.8) {
      y = -L + (v / 0.8) * L;
      const kn = 1 + 0.05 * Math.exp(-(((y + L * 0.62) / 0.12) ** 2)) + 0.04 * Math.exp(-(((y + L * 0.3) / 0.1) ** 2));
      rad = r * (1.12 - 0.12 * (v / 0.8)) * kn;
    } else {
      const a = ((v - 0.8) / 0.2) * (Math.PI / 2);
      y = Math.sin(a) * r * 1.05;
      rad = r * Math.cos(a);
    }
    for (let i = 0; i <= nu; i++) {
      const th = (i / nu) * Math.PI * 2;
      const pad = Math.cos(th) < 0 ? 1 + 0.08 * -Math.cos(th) : 1; // fleshier pad on palmar side
      pos.push(rad * Math.sin(th), y, rad * Math.cos(th) * 0.86 * pad);
      uv.push(i / nu, v);
    }
  }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      const b = a + 1;
      const c = a + nu + 1;
      const d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};
// long almond nail on the dorsal side, extending past the tip
const makeNailGeo = (r: number) => {
  const na = 24;
  const nl = 40;
  const pos: number[] = [];
  const idx: number[] = [];
  const y0 = -r * 1.5;
  const len = r * 2.9;
  for (let j = 0; j <= nl; j++) {
    const l = j / nl;
    const wl = l < 0.55 ? 0.85 + 0.15 * Math.sin((l / 0.55) * Math.PI * 0.5) : Math.sqrt(Math.max(0, 1 - ((l - 0.55) / 0.45) ** 2));
    const half = 0.95 * Math.max(0.02, wl);
    const y = y0 + l * len;
    // follow the finger, then go straight past the tip with a slight downward curve
    const beyond = Math.max(0, y - 0);
    for (let i = 0; i <= na; i++) {
      const a = (i / na) * 2 - 1;
      const th = a * half;
      const rr = (y < 0 ? r * 0.86 : r * 0.86 - beyond * 0.18) + 0.025;
      const z = rr * Math.cos(th) * 0.95 - beyond * 0.12 * (0.6 + 0.4 * Math.cos(th));
      pos.push(rr * Math.sin(th), y, z);
    }
  }
  for (let j = 0; j < nl; j++)
    for (let i = 0; i < na; i++) {
      const a = j * (na + 1) + i;
      const b = a + 1;
      const c = a + na + 1;
      const d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};
const basis = (dir: [number, number, number], dorsal: [number, number, number]) => {
  const y = new THREE.Vector3(...dir).normalize();
  const h = new THREE.Vector3(...dorsal);
  const z = h.sub(y.clone().multiplyScalar(h.dot(y))).normalize();
  const x = new THREE.Vector3().crossVectors(y, z);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
};
export type FingerSpec = {tip: [number, number, number]; dir: [number, number, number]; dorsal: [number, number, number]; r?: number; L?: number};
export const Finger3D: React.FC<FingerSpec> = ({tip, dir, dorsal, r = 0.3, L = 3.2}) => {
  const geo = useMemo(() => makeFingerGeo(r, L), [r, L]);
  const nail = useMemo(() => makeNailGeo(r), [r]);
  const q = basis(dir, dorsal);
  return (
    <group position={tip} quaternion={q}>
      <mesh geometry={geo}>
        <meshPhysicalMaterial map={fingerTex('map')} bumpMap={fingerTex('bump')} bumpScale={2} roughness={0.45} clearcoat={0.2} clearcoatRoughness={0.4} sheen={0.4} sheenColor="#FFD9C4" envMapIntensity={0.45} />
      </mesh>
      <mesh geometry={nail}>
        <meshPhysicalMaterial color="#FBF7F2" roughness={0.12} clearcoat={1} clearcoatRoughness={0.04} envMapIntensity={1.4} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};
