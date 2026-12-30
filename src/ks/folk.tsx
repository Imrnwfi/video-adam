// Kit Sempurnakan Solat — our own storybook clay characters with a joint rig (no copied characters).
// Imran: young man, slate-blue hoodie, dark jeans, messy black hair. Tok Imam: white kopiah, white
// beard, cream baju Melayu, maroon-green kain pelikat. Faces +z. Poses are joint maps so any two can
// be blended (qiyam → rukuk → sujud etc).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {clay, clayBump} from '../c10/clay';

export type Who = 'imran' | 'tok';
export type Expr = 'neutral' | 'worried' | 'sad' | 'calm' | 'smile' | 'hope';
type V3 = [number, number, number];
export type Joints = {
  hip: V3;
  chest: V3;
  head: number; // extra head pitch (+ = look down)
  lk: V3;
  rk: V3;
  la: V3;
  ra: V3;
  le: V3;
  re: V3;
  lw: V3;
  rw: V3;
  toes?: number; // 0 flat foot forward, 1 toes on ground pointing forward (sujud / kneel)
  open?: number;
};
const V = (a: V3) => new THREE.Vector3(...a);

/* ---------- pose library ---------- */
const STAND: Joints = {hip: [0, 0.88, 0], chest: [0, 1.36, 0], head: 0, lk: [-0.09, 0.47, 0.03], rk: [0.09, 0.47, 0.03], la: [-0.09, 0.07, 0], ra: [0.09, 0.07, 0], le: [-0.24, 1.08, -0.01], re: [0.24, 1.08, -0.01], lw: [-0.24, 0.84, 0.04], rw: [0.24, 0.84, 0.04]};
export const POSES: Record<string, Joints> = {
  stand: STAND,
  qiyam: {...STAND, le: [-0.22, 1.1, 0.08], re: [0.22, 1.1, 0.08], lw: [-0.03, 1.16, 0.17], rw: [0.04, 1.18, 0.18], head: 0.25},
  takbir: {...STAND, le: [-0.3, 1.2, 0.08], re: [0.3, 1.2, 0.08], lw: [-0.22, 1.5, 0.1], rw: [0.22, 1.5, 0.1], open: 1, head: 0.1},
  rukuk: {hip: [0, 0.86, -0.12], chest: [0, 0.98, 0.36], head: 0.1, lk: [-0.09, 0.47, 0.0], rk: [0.09, 0.47, 0.0], la: [-0.09, 0.07, -0.03], ra: [0.09, 0.07, -0.03], le: [-0.22, 0.75, 0.25], re: [0.22, 0.75, 0.25], lw: [-0.12, 0.52, 0.08], rw: [0.12, 0.52, 0.08], open: 1},
  sujud: {hip: [0, 0.5, -0.02], chest: [0, 0.3, 0.45], head: 0.45, lk: [-0.1, 0.08, 0.2], rk: [0.1, 0.08, 0.2], la: [-0.09, 0.07, -0.26], ra: [0.09, 0.07, -0.26], le: [-0.3, 0.17, 0.48], re: [0.3, 0.17, 0.48], lw: [-0.19, 0.03, 0.64], rw: [0.19, 0.03, 0.64], toes: 1, open: 1},
  kneel: {hip: [0, 0.33, -0.06], chest: [0, 0.8, -0.02], head: 0.2, lk: [-0.1, 0.08, 0.36], rk: [0.1, 0.08, 0.36], la: [-0.09, 0.07, -0.12], ra: [0.09, 0.07, -0.12], le: [-0.23, 0.55, 0.06], re: [0.23, 0.55, 0.06], lw: [-0.14, 0.36, 0.3], rw: [0.14, 0.36, 0.3], toes: 1},
  kneelDown: {hip: [0, 0.33, -0.06], chest: [0, 0.76, 0.1], head: 0.55, lk: [-0.1, 0.08, 0.36], rk: [0.1, 0.08, 0.36], la: [-0.09, 0.07, -0.12], ra: [0.09, 0.07, -0.12], le: [-0.22, 0.5, 0.16], re: [0.22, 0.5, 0.16], lw: [-0.12, 0.34, 0.33], rw: [0.12, 0.34, 0.33], toes: 1},
  sila: {hip: [0, 0.16, 0], chest: [0, 0.64, 0.02], head: 0.05, lk: [-0.32, 0.12, 0.2], rk: [0.32, 0.12, 0.2], la: [0.1, 0.07, 0.3], ra: [-0.1, 0.07, 0.34], le: [-0.24, 0.38, 0.1], re: [0.24, 0.38, 0.1], lw: [-0.16, 0.2, 0.28], rw: [0.16, 0.2, 0.28]},
  silaReach: {hip: [0, 0.16, 0], chest: [0, 0.63, 0.07], head: 0.1, lk: [-0.32, 0.12, 0.2], rk: [0.32, 0.12, 0.2], la: [0.1, 0.07, 0.3], ra: [-0.1, 0.07, 0.34], le: [-0.24, 0.38, 0.1], re: [0.22, 0.45, 0.3], lw: [-0.16, 0.2, 0.28], rw: [0.12, 0.46, 0.56], open: 1},
  silaTalk: {hip: [0, 0.16, 0], chest: [0, 0.64, 0.02], head: 0, lk: [-0.32, 0.12, 0.2], rk: [0.32, 0.12, 0.2], la: [0.1, 0.07, 0.3], ra: [-0.1, 0.07, 0.34], le: [-0.24, 0.38, 0.1], re: [0.25, 0.4, 0.18], lw: [-0.16, 0.2, 0.28], rw: [0.15, 0.52, 0.34], open: 1},
  cup: {...STAND, chest: [0, 1.33, 0.1], head: 0.45, le: [-0.2, 1.1, 0.22], re: [0.2, 1.1, 0.22], lw: [-0.05, 1.04, 0.44], rw: [0.05, 1.04, 0.44], open: 1},
  wudu: {...STAND, chest: [0, 1.34, 0.08], head: 0.3, le: [-0.2, 1.16, 0.2], re: [0.2, 1.16, 0.2], lw: [-0.05, 1.42, 0.24], rw: [0.05, 1.42, 0.24], open: 1},
};
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const mixPose = (a: Joints, b: Joints, k: number): Joints => ({
  hip: lerp3(a.hip, b.hip, k),
  chest: lerp3(a.chest, b.chest, k),
  head: a.head + (b.head - a.head) * k,
  lk: lerp3(a.lk, b.lk, k),
  rk: lerp3(a.rk, b.rk, k),
  la: lerp3(a.la, b.la, k),
  ra: lerp3(a.ra, b.ra, k),
  le: lerp3(a.le, b.le, k),
  re: lerp3(a.re, b.re, k),
  lw: lerp3(a.lw, b.lw, k),
  rw: lerp3(a.rw, b.rw, k),
  toes: (a.toes ?? 0) + ((b.toes ?? 0) - (a.toes ?? 0)) * k,
  open: (a.open ?? 0) + ((b.open ?? 0) - (a.open ?? 0)) * k,
});
// pass through a list of poses at given times with smooth blends
export const posePath = (t: number, keys: [number, string][], blend = 0.35): Joints => {
  let i = 0;
  while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  const cur = POSES[keys[i][1]];
  const nxt = keys[i + 1];
  if (!nxt) return cur;
  const k = Math.min(1, Math.max(0, (t - (nxt[0] - blend)) / blend));
  const e = k * k * (3 - 2 * k);
  return mixPose(cur, POSES[nxt[1]], e);
};

/* ---------- textures ---------- */
const ctex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, rep: [number, number]) => {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...rep);
  t.anisotropy = 8;
  return t;
};
let PLAID: THREE.Texture | null = null;
const plaidTex = () =>
  (PLAID ??= ctex(
    256,
    256,
    (c) => {
      c.fillStyle = '#5A2430';
      c.fillRect(0, 0, 256, 256);
      const band = (p: number, w: number, col: string, a: number) => {
        c.globalAlpha = a;
        c.fillStyle = col;
        c.fillRect(p, 0, w, 256);
        c.fillRect(0, p, 256, w);
      };
      band(0, 80, '#2E5A44', 0.6);
      band(140, 36, '#1E3A2E', 0.6);
      band(110, 5, '#E9D9B0', 0.75);
      band(210, 4, '#E9D9B0', 0.6);
      c.globalAlpha = 0.08;
      c.fillStyle = '#000';
      for (let i = 0; i < 256; i += 2) c.fillRect(i, 0, 1, 256);
      c.globalAlpha = 1;
    },
    [3, 3],
  ));
let DENIM: THREE.Texture | null = null;
const denimTex = () =>
  (DENIM ??= ctex(
    128,
    128,
    (c) => {
      c.fillStyle = '#2C3550';
      c.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 400; i++) {
        c.fillStyle = `rgba(255,255,255,${0.02 + (i % 5) * 0.008})`;
        c.fillRect((i * 37) % 128, (i * 53) % 128, 1, 3);
      }
    },
    [4, 4],
  ));

/* ---------- parts ---------- */
const Limb: React.FC<{a: THREE.Vector3; b: THREE.Vector3; r: number; r2?: number; m: THREE.Material}> = ({a, b, r, r2, m}) => {
  const len = Math.max(0.001, a.distanceTo(b));
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return (
    <group position={mid} quaternion={q}>
      <mesh material={m} castShadow receiveShadow>
        <cylinderGeometry args={[r2 ?? r, r, len, 18, 1]} />
      </mesh>
      <mesh position={[0, -len / 2, 0]} material={m} castShadow>
        <sphereGeometry args={[r, 14, 10]} />
      </mesh>
      <mesh position={[0, len / 2, 0]} material={m} castShadow>
        <sphereGeometry args={[r2 ?? r, 14, 10]} />
      </mesh>
    </group>
  );
};
// smooth bent limb: a tapered tube along a curve through shoulder→elbow→wrist (or hip→knee→ankle)
const SoftLimb: React.FC<{pts: THREE.Vector3[]; r0: number; r1: number; m: THREE.Material}> = ({pts, r0, r1, m}) => {
  const key = pts.map((v) => `${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`).join('|') + r0 + r1;
  const geo = useMemo(() => {
    // pull the middle control point slightly toward the chord so the joint reads as a soft bend
    const [a, b, c] = pts;
    const mid = a.clone().add(c).multiplyScalar(0.5);
    const b2 = b.clone().lerp(mid, 0.12);
    const curve = new THREE.CatmullRomCurve3([a, a.clone().lerp(b2, 0.5), b2, b2.clone().lerp(c, 0.5), c], false, 'centripetal');
    const seg = 28;
    const rad = 14;
    const g = new THREE.TubeGeometry(curve, seg, 1, rad, false);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const tmp = new THREE.Vector3();
    for (let i = 0; i <= seg; i++) {
      const u = i / seg;
      const c0 = curve.getPointAt(u);
      // taper + slight bulge at the joint (muscle / fabric fold)
      const r = r0 + (r1 - r0) * u + Math.sin(u * Math.PI) * 0.006;
      for (let k = 0; k <= rad; k++) {
        const idx = i * (rad + 1) + k;
        tmp.fromBufferAttribute(pos, idx).sub(c0).multiplyScalar(r).add(c0);
        pos.setXYZ(idx, tmp.x, tmp.y, tmp.z);
      }
    }
    g.computeVertexNormals();
    return g;
  }, [key]);
  React.useEffect(() => () => geo.dispose(), [geo]);
  return (
    <group>
      <mesh geometry={geo} material={m} castShadow receiveShadow />
      <mesh position={pts[0]} material={m} castShadow>
        <sphereGeometry args={[r0, 14, 10]} />
      </mesh>
      <mesh position={pts[2]} material={m} castShadow>
        <sphereGeometry args={[r1, 14, 10]} />
      </mesh>
    </group>
  );
};
const Hand: React.FC<{at: THREE.Vector3; dir: THREE.Vector3; m: THREE.Material; side: number; open?: number}> = ({at, dir, m, side, open = 0}) => {
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize());
  const o = open > 0.5;
  return (
    <group position={at} quaternion={q}>
      <mesh position={[0, -0.045, 0]} scale={[o ? 1.05 : 0.9, 1.15, o ? 0.42 : 0.62]} material={m} castShadow>
        <sphereGeometry args={[0.046, 16, 12]} />
      </mesh>
      {[-0.024, -0.008, 0.008, 0.024].map((x, i) => (
        <mesh key={i} position={[x * (o ? 1.2 : 1), -0.097, o ? 0 : 0.012]} rotation={[o ? 0 : 0.5, 0, 0]} material={m} castShadow>
          <capsuleGeometry args={[0.0098, o ? 0.042 : 0.026, 4, 8]} />
        </mesh>
      ))}
      <mesh position={[side * 0.042, -0.04, 0.012]} rotation={[0.3, 0, side * 0.7]} material={m} castShadow>
        <capsuleGeometry args={[0.011, 0.03, 4, 8]} />
      </mesh>
    </group>
  );
};

/* ---------- the character ---------- */
export const Person: React.FC<{
  who: Who;
  j: Joints;
  p?: V3;
  ry?: number;
  t: number;
  expr?: Expr;
  talk?: boolean;
  look?: [number, number];
  eyes?: [number, number];
  s?: number;
  ghost?: THREE.Material;
  tear?: number;
}> = ({who, j, p = [0, 0, 0], ry = 0, t, expr = 'neutral', talk, look = [0, 0], eyes = [0, 0], s = 1, ghost, tear = 0}) => {
  const tok = who === 'tok';
  const M = useMemo(() => {
    const skin = clay(tok ? '#C98E6A' : '#D99A72', {rough: 0.62, bump: 0.006});
    const top = tok ? clay('#EFE6D2', {rough: 0.85, bump: 0.01}) : clay('#4F6286', {rough: 0.92, bump: 0.014});
    const legs = tok ? new THREE.MeshPhysicalMaterial({map: plaidTex(), roughness: 0.9, bumpMap: clayBump(), bumpScale: 0.01, sheen: 0.4, sheenColor: new THREE.Color('#ffffff')}) : new THREE.MeshPhysicalMaterial({map: denimTex(), roughness: 0.9, bumpMap: clayBump(), bumpScale: 0.01});
    return {
      skin,
      top,
      legs,
      hair: clay(tok ? '#EDEBE6' : '#1B1412', {rough: tok ? 0.95 : 0.7, bump: 0.02}),
      brow: clay(tok ? '#E8E4DC' : '#1B1412', {rough: 0.8}),
      dark: clay('#160E0A', {rough: 0.4}),
      white: clay('#FBF8F2', {rough: 0.25, bump: 0.002}),
      iris: clay(tok ? '#3A2414' : '#4A2A16', {rough: 0.2, bump: 0}),
      lip: clay(tok ? '#8A4A3E' : '#9A5242', {rough: 0.5}),
      mouth: clay('#2A0A0A', {rough: 0.6}),
      kop: clay('#F7F4EC', {rough: 0.9, bump: 0.015}),
      string: clay('#E9E4DA', {rough: 0.6}),
      ear: clay(tok ? '#B07656' : '#C2805E', {rough: 0.7}),
      tear: new THREE.MeshPhysicalMaterial({color: '#DDEEFF', roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.85}),
    };
  }, [tok]);
  const m = ghost ? {...M, skin: ghost, top: ghost, legs: ghost, hair: ghost, brow: ghost, dark: ghost, white: ghost, iris: ghost, lip: ghost, mouth: ghost, kop: ghost, string: ghost, ear: ghost} : M;

  const br = Math.sin(t * 2.1) * 0.006;
  const hip = V(j.hip);
  const chest = V(j.chest).add(new THREE.Vector3(0, br, 0));
  const tdir = chest.clone().sub(hip).normalize();
  const pitch = Math.atan2(tdir.z, tdir.y); // forward lean
  const tq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tdir);
  const tlen = chest.distanceTo(hip);
  const sh = (sx: number) => chest.clone().add(new THREE.Vector3(sx * 0.19, 0, 0)).sub(tdir.clone().multiplyScalar(0.05));
  const LS = sh(-1);
  const RS = sh(1);
  const neck = chest.clone().add(tdir.clone().multiplyScalar(0.05));
  const hp = pitch + j.head + look[1];
  const hdir = new THREE.Vector3(0, Math.cos(hp), Math.sin(hp));
  const headC = neck.clone().add(hdir.clone().multiplyScalar(0.2));
  const blink = (t * 1.1 + (tok ? 1.7 : 0.3)) % 3.6 < 0.09;
  const mo = talk ? 0.35 + 0.65 * Math.abs(Math.sin(t * 16)) : 0;
  const brow = {neutral: [0, 0], worried: [0.35, 0.35], sad: [0.45, 0.45], calm: [0, 0], smile: [0.05, 0.05], hope: [0.2, 0.2]}[expr];
  const lid = blink ? 1 : expr === 'sad' ? 0.6 : expr === 'calm' ? 0.4 : expr === 'smile' ? 0.3 : expr === 'worried' ? 0.12 : 0.15;
  const toes = j.toes ?? 0;
  const open = j.open ?? 0;
  const hipL = hip.clone().add(new THREE.Vector3(-0.09, 0, 0));
  const hipR = hip.clone().add(new THREE.Vector3(0.09, 0, 0));
  const legR = tok ? 0.085 : 0.072;

  const Foot = ({a, k}: {a: THREE.Vector3; k: THREE.Vector3}) => {
    // flat: foot points +z from ankle; toes: foot points -z behind the knee line, sole up-ish
    const fwd = toes > 0.5 ? k.clone().sub(a).setY(0).normalize().multiplyScalar(-1) : new THREE.Vector3(0, 0, 1);
    const c = a.clone().add(fwd.clone().multiplyScalar(0.06)).setY(Math.max(0.035, a.y - 0.03));
    const yaw = Math.atan2(fwd.x, fwd.z);
    return (
      <mesh position={c} rotation={[toes > 0.5 ? -0.5 : 0, yaw, 0]} scale={[0.85, 0.5, 1.75]} material={m.skin} castShadow>
        <sphereGeometry args={[0.05, 14, 10]} />
      </mesh>
    );
  };
  const kneeMid = V(j.lk).add(V(j.rk)).multiplyScalar(0.5);

  return (
    <group position={p} rotation={[0, ry, 0]} scale={s}>
      {/* legs */}
      <SoftLimb pts={[hipL, V(j.lk), V(j.la)]} r0={legR + 0.016} r1={legR - 0.016} m={m.legs} />
      <SoftLimb pts={[hipR, V(j.rk), V(j.ra)]} r0={legR + 0.016} r1={legR - 0.016} m={m.legs} />
      <Foot a={V(j.la)} k={V(j.lk)} />
      <Foot a={V(j.ra)} k={V(j.rk)} />
      {/* kain skirt (tok): cone hip → knees */}
      {tok && kneeMid.y < hip.y - 0.25 && (
        <group position={hip.clone().add(kneeMid).multiplyScalar(0.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), kneeMid.clone().sub(hip).normalize())}>
          <mesh material={m.legs} castShadow receiveShadow>
            <cylinderGeometry args={[0.195, 0.2, hip.distanceTo(kneeMid) + 0.1, 24, 1]} />
          </mesh>
        </group>
      )}
      {/* pelvis */}
      <mesh position={hip.clone().add(tdir.clone().multiplyScalar(0.03))} quaternion={tq} scale={[1.12, 0.72, 0.8]} material={m.top} castShadow>
        <sphereGeometry args={[0.165, 20, 14]} />
      </mesh>
      {/* torso */}
      <group position={hip.clone().add(chest).multiplyScalar(0.5)} quaternion={tq}>
        <mesh scale={[1.22, 1, 0.86]} material={m.top} castShadow receiveShadow>
          <capsuleGeometry args={[0.15, Math.max(0.05, tlen - 0.12), 8, 20]} />
        </mesh>
        {!tok && (
          <>
            {/* kangaroo pocket */}
            <mesh position={[0, -tlen * 0.22, 0.125]} rotation={[0.05, 0, 0]} scale={[1, 1, 0.25]} material={clay('#45567A', {rough: 0.92, bump: 0.014})} castShadow>
              <boxGeometry args={[0.2, 0.1, 0.05]} />
            </mesh>
            {/* drawstrings */}
            {[-0.04, 0.04].map((x) => (
              <mesh key={x} position={[x, tlen * 0.18, 0.14]} rotation={[0.1, 0, 0]} material={m.string}>
                <capsuleGeometry args={[0.006, 0.1, 3, 6]} />
              </mesh>
            ))}
          </>
        )}
        {tok &&
          [0.06, 0.0, -0.06].map((dy, i) => (
            <mesh key={i} position={[0, tlen * 0.25 + dy, 0.135]} material={clay('#C9A24A', {rough: 0.35})}>
              <sphereGeometry args={[0.01, 8, 6]} />
            </mesh>
          ))}
      </group>
      {/* hood behind the neck */}
      {!tok && (
        <group position={neck.clone().sub(new THREE.Vector3(0, 0.02, 0)).add(new THREE.Vector3(0, 0, -0.06).applyQuaternion(tq))} quaternion={tq}>
          <mesh rotation={[Math.PI / 2 + 0.25, 0, 0]} scale={[1, 1, 0.75]} material={m.top} castShadow>
            <torusGeometry args={[0.11, 0.045, 10, 24]} />
          </mesh>
        </group>
      )}
      {/* arms */}
      <SoftLimb pts={[LS, V(j.le), V(j.lw).add(V(j.le).sub(V(j.lw)).normalize().multiplyScalar(0.02))]} r0={0.066} r1={0.05} m={m.top} />
      <SoftLimb pts={[RS, V(j.re), V(j.rw).add(V(j.re).sub(V(j.rw)).normalize().multiplyScalar(0.02))]} r0={0.066} r1={0.05} m={m.top} />
      <Hand at={V(j.lw)} dir={V(j.lw).sub(V(j.le))} m={m.skin} side={-1} open={open} />
      <Hand at={V(j.rw)} dir={V(j.rw).sub(V(j.re))} m={m.skin} side={1} open={open} />
      {/* neck */}
      <Limb a={chest} b={neck.clone().add(hdir.clone().multiplyScalar(0.06))} r={0.05} m={m.skin} />
      {/* head */}
      <group position={headC} rotation={[hp, look[0], 0]} scale={1.08}>
        <mesh material={m.skin} castShadow receiveShadow scale={[0.92, 1.04, 0.96]}>
          <sphereGeometry args={[0.13, 40, 30]} />
        </mesh>
        <mesh position={[0, -0.05, 0.012]} material={m.skin} scale={[0.84, 0.72, 0.86]} castShadow>
          <sphereGeometry args={[0.1, 28, 20]} />
        </mesh>
        {/* ears */}
        {[-1, 1].map((sx) => (
          <group key={sx}>
            <mesh position={[sx * 0.122, 0.0, -0.005]} rotation={[0, sx * 0.35, 0]} scale={[0.42, 1, 0.8]} material={m.skin} castShadow>
              <sphereGeometry args={[0.05, 14, 10]} />
            </mesh>
            <mesh position={[sx * 0.135, 0.0, 0.004]} rotation={[0, sx * 0.35, 0]} scale={[0.2, 0.6, 0.45]} material={m.ear}>
              <sphereGeometry args={[0.05, 10, 8]} />
            </mesh>
          </group>
        ))}
        {/* nose */}
        <mesh position={[0, -0.012, 0.128]} scale={[0.9, 1.15, 1]} material={m.skin} castShadow>
          <sphereGeometry args={[0.027, 14, 10]} />
        </mesh>
        {/* cheeks */}
        {[-1, 1].map((sx) => (
          <mesh key={`ck${sx}`} position={[sx * 0.075, -0.035, 0.088]} scale={[1, 0.7, 0.4]}>
            <sphereGeometry args={[0.026, 12, 10]} />
            <meshStandardMaterial color="#E0786A" transparent opacity={tok ? 0.25 : 0.38} roughness={0.8} depthWrite={false} />
          </mesh>
        ))}
        {/* eyes */}
        {[-1, 1].map((sx) => (
          <group key={sx} position={[sx * 0.047, 0.028, 0.098]} rotation={[0, 0, -sx * (expr === 'sad' ? 0.2 : expr === 'worried' ? 0.12 : 0)]}>
            <mesh material={m.white} scale={[1, 1.12, 0.8]}>
              <sphereGeometry args={[0.032, 20, 16]} />
            </mesh>
            <group rotation={[-eyes[1], eyes[0], 0]}>
              <mesh position={[0, 0, 0.023]} scale={[1, 1, 0.5]} material={m.iris}>
                <sphereGeometry args={[0.0205, 16, 12]} />
              </mesh>
              <mesh position={[0, 0, 0.031]} scale={[1, 1, 0.4]} material={m.dark}>
                <sphereGeometry args={[0.0085, 10, 8]} />
              </mesh>
              <mesh position={[0.007, 0.009, 0.036]} material={m.white}>
                <sphereGeometry args={[0.0062, 8, 6]} />
              </mesh>
              <mesh position={[-0.006, -0.007, 0.035]} material={m.white}>
                <sphereGeometry args={[0.0028, 6, 5]} />
              </mesh>
            </group>
            <group rotation={[-Math.PI / 2 + 0.35 + lid * 1.25, 0, 0]} scale={[1.08, 1.2, 0.9]}>
              <mesh material={m.skin}>
                <sphereGeometry args={[0.034, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
              </mesh>
              {/* lash line along the lid edge */}
              <mesh rotation={[Math.PI / 2, 0, Math.PI]} material={m.dark}>
                <torusGeometry args={[0.0342, 0.0034, 6, 20, Math.PI]} />
              </mesh>
            </group>
            <mesh position={[0, -0.03, 0.012]} rotation={[0.2, 0, 0]} material={m.skin}>
              <torusGeometry args={[0.025, 0.006, 6, 14, Math.PI]} />
            </mesh>
            {/* brows: worried = inner ends up */}
            <mesh position={[sx * 0.004, 0.052 + brow[sx < 0 ? 0 : 1] * 0.014, 0.026]} rotation={[0, 0, Math.PI / 2 - sx * (0.1 + brow[sx < 0 ? 0 : 1] * 0.7)]} material={m.brow}>
              <capsuleGeometry args={[tok ? 0.012 : 0.0105, 0.046, 4, 8]} />
            </mesh>
            {/* tear */}
            {tear > 0 && sx === 1 && (
              <mesh position={[0.012, -0.04 - tear * 0.05, 0.03]} scale={[1, 1.3, 1]} material={m.tear}>
                <sphereGeometry args={[0.009, 10, 8]} />
              </mesh>
            )}
          </group>
        ))}
        {/* mouth */}
        {mo > 0 ? (
          <group position={[0, -0.08, 0.106]}>
            <mesh scale={[1.25, 0.3 + mo * 0.6, 0.35]} material={m.mouth}>
              <sphereGeometry args={[0.019, 14, 10]} />
            </mesh>
            <mesh scale={[1.25, 0.3 + mo * 0.6, 1]} material={m.lip}>
              <torusGeometry args={[0.019, 0.0042, 6, 18]} />
            </mesh>
          </group>
        ) : expr === 'worried' || expr === 'sad' ? (
          <mesh position={[0, -0.094, 0.108]} rotation={[0.25, 0, Math.PI * 0.22]} material={m.lip}>
            <torusGeometry args={[0.024, 0.0058, 6, 16, Math.PI * 0.56]} />
          </mesh>
        ) : (
          <mesh position={[0, -0.066, 0.112]} rotation={[0.25, 0, Math.PI]} material={m.lip}>
            <torusGeometry args={[0.03, 0.006, 6, 16, Math.PI * (expr === 'smile' || expr === 'calm' || expr === 'hope' ? 0.85 : 0.5)]} />
          </mesh>
        )}
        {tok ? (
          <>
            {/* white beard + moustache */}
            <mesh position={[0, -0.1, 0.05]} scale={[0.95, 0.9, 0.75]} material={m.hair} castShadow>
              <sphereGeometry args={[0.1, 24, 18]} />
            </mesh>
            <mesh position={[0, -0.16, 0.07]} scale={[0.7, 1, 0.6]} material={m.hair} castShadow>
              <sphereGeometry args={[0.07, 18, 14]} />
            </mesh>
            {[-1, 1].map((sx) => (
              <mesh key={sx} position={[sx * 0.025, -0.045, 0.122]} rotation={[0, 0, sx * 1.25]} material={m.hair}>
                <capsuleGeometry args={[0.012, 0.03, 4, 8]} />
              </mesh>
            ))}
            {/* mouth gap in the beard (keeps talking visible) */}
            {/* kopiah */}
            <group position={[0, 0.098, -0.008]} rotation={[-0.12, 0, 0]}>
              <mesh material={m.kop} castShadow>
                <cylinderGeometry args={[0.125, 0.133, 0.09, 36]} />
              </mesh>
            </group>
            {/* grey hair at temples */}
            {[-1, 1].map((sx) => (
              <mesh key={sx} position={[sx * 0.115, 0.03, -0.03]} scale={[0.45, 0.8, 0.9]} material={m.hair}>
                <sphereGeometry args={[0.06, 12, 10]} />
              </mesh>
            ))}
          </>
        ) : (
          <>
            {/* messy black hair: cap + tufts */}
            <mesh position={[0, 0.03, -0.02]} scale={[1.0, 0.95, 0.96]} material={m.hair} castShadow>
              <sphereGeometry args={[0.133, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            </mesh>
            <mesh position={[0, 0.0, -0.04]} scale={[0.98, 0.9, 0.9]} material={m.hair} castShadow>
              <sphereGeometry args={[0.13, 24, 18]} />
            </mesh>
            {Array.from({length: 14}, (_, i) => {
              const a = (i / 14) * Math.PI * 2;
              const r = 0.08 + (i % 3) * 0.015;
              return (
                <mesh key={i} position={[Math.sin(a) * r, 0.13 + (i % 2) * 0.012, Math.cos(a) * r * 0.9 - 0.01]} rotation={[Math.cos(a) * 0.9 + 0.2, 0, -Math.sin(a) * 0.9]} material={m.hair} castShadow>
                  <coneGeometry args={[0.035, 0.08, 8]} />
                </mesh>
              );
            })}
            {Array.from({length: 6}, (_, i) => {
              const x = -0.075 + i * 0.03;
              return (
                <mesh key={`f${i}`} position={[x, 0.1, 0.1]} rotation={[1.25, 0, x * 3]} material={m.hair} castShadow>
                  <coneGeometry args={[0.026, 0.07, 7]} />
                </mesh>
              );
            })}
          </>
        )}
      </group>
    </group>
  );
};
