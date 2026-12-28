// Style 10 sets v2 (matched to the user's reference look): dark-green bathroom with Peranakan tile
// wainscot, terrazzo floor, carved arched window glowing warm, palm-leaf gobo; orange-cut toilet with
// teal water; amber droplets; rusty zinc + hail; teal/orange crown splash; blue-water test lab;
// night graves with lantern, palms, mist; desk + the real book cover.
import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {continueRender, delayRender, staticFile} from 'remotion';
import {ceramic, clay, clayBump, goboTex, RBox} from './clay';

const rnd = (i: number) => {
  const v = Math.sin(i * 91.7 + 17.3) * 43758.5453;
  return v - Math.floor(v);
};
const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const ctex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1], srgb = true) => {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...rep);
  t.anisotropy = 8;
  return t;
};
const cache = new Map<string, THREE.Texture>();
const once = (k: string, f: () => THREE.Texture) => {
  if (!cache.has(k)) cache.set(k, f());
  return cache.get(k)!;
};

/* ---------------- textures ---------------- */
// fine silver stone mosaic (small irregular pebble-cut stones in a grey grout)
const mosaicDraw = (c: CanvasRenderingContext2D, S: number, seed: number) => {
  let x0 = seed;
  const R = () => {
    x0 = (x0 * 16807) % 2147483647;
    return x0 / 2147483647;
  };
  c.fillStyle = '#5E6266';
  c.fillRect(0, 0, S, S);
  const n = 14;
  const cs = S / n;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const w = cs * (0.78 + R() * 0.12);
      const h = cs * (0.78 + R() * 0.12);
      const cx = i * cs + cs / 2 + (R() - 0.5) * cs * 0.08;
      const cy = j * cs + cs / 2 + (R() - 0.5) * cs * 0.08;
      const v = 168 + R() * 62;
      const tint = R() < 0.18 ? -28 : 0;
      const g = c.createLinearGradient(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2);
      const base = `rgb(${v + tint},${v + tint + 3},${v + tint + 8})`;
      g.addColorStop(0, `rgb(${Math.min(255, v + 40)},${Math.min(255, v + 42)},${Math.min(255, v + 46)})`);
      g.addColorStop(0.45, base);
      g.addColorStop(1, `rgb(${v - 40},${v - 38},${v - 34})`);
      c.fillStyle = g;
      c.beginPath();
      c.roundRect(cx - w / 2, cy - h / 2, w, h, cs * (0.14 + R() * 0.16));
      c.fill();
      // fine stone grain
      for (let k = 0; k < 6; k++) {
        c.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '40,44,48'},${0.12 + R() * 0.15})`;
        c.beginPath();
        c.arc(cx + (R() - 0.5) * w * 0.8, cy + (R() - 0.5) * h * 0.8, 0.6 + R() * 1.4, 0, Math.PI * 2);
        c.fill();
      }
    }
};
export const peranakan = (rep: [number, number]) => once(`mos${rep}`, () => ctex(512, 512, (c) => mosaicDraw(c, 512, 7), rep));
export const mosaicBump = () => once('mosbump', () => ctex(512, 512, (c) => {
  c.fillStyle = '#000';
  c.fillRect(0, 0, 512, 512);
  const cs = 512 / 14;
  c.fillStyle = '#fff';
  for (let j = 0; j < 14; j++) for (let i = 0; i < 14; i++) {
    c.beginPath();
    c.roundRect(i * cs + cs * 0.1, j * cs + cs * 0.1, cs * 0.8, cs * 0.8, cs * 0.22);
    c.fill();
  }
}, [1, 1], false));
export const terrazzo = (rep: [number, number]) =>
  once(`ter${rep}`, () =>
    ctex(
      512,
      512,
      (c) => {
        c.fillStyle = '#DCCDB6';
        c.fillRect(0, 0, 512, 512);
        const cols = ['#B5553A', '#8C8478', '#F3EADB', '#6E6458', '#C98A62', '#A9A091', '#3E3832', '#E0B98F'];
        for (let i = 0; i < 2600; i++) {
          const x = rnd(i) * 512;
          const y = rnd(i + 5000) * 512;
          const r = 1.5 + Math.pow(rnd(i + 9000), 3) * 14;
          c.fillStyle = cols[Math.floor(rnd(i + 300) * cols.length)];
          c.beginPath();
          const n = 5 + Math.floor(rnd(i + 7) * 3);
          for (let k = 0; k < n; k++) {
            const a = (k / n) * Math.PI * 2 + rnd(i + k);
            const rr = r * (0.7 + rnd(i * 3 + k) * 0.5);
            if (k) c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
            else c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
          }
          c.closePath();
          c.fill();
        }
        c.strokeStyle = 'rgba(90,80,70,0.55)';
        c.lineWidth = 4;
        c.strokeRect(0, 0, 512, 512);
      },
      rep,
    ),
  );
const squareTile = (base: string, grout: string, rep: [number, number]) =>
  once(`sq${base}${grout}${rep}`, () =>
    ctex(
      128,
      128,
      (c) => {
        c.fillStyle = grout;
        c.fillRect(0, 0, 128, 128);
        const g = c.createLinearGradient(0, 0, 128, 128);
        g.addColorStop(0, '#FFFFFF');
        g.addColorStop(1, base);
        c.fillStyle = g;
        c.fillRect(4, 4, 120, 120);
      },
      rep,
    ),
  );
const paintTex = (col: string) =>
  once(`paint${col}`, () =>
    ctex(
      256,
      256,
      (c) => {
        c.fillStyle = col;
        c.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 400; i++) {
          c.fillStyle = `rgba(${rnd(i) > 0.5 ? '255,255,255' : '0,0,0'},0.035)`;
          c.beginPath();
          c.arc(rnd(i + 1) * 256, rnd(i + 2) * 256, 4 + rnd(i + 3) * 22, 0, Math.PI * 2);
          c.fill();
        }
      },
      [3, 2],
    ),
  );

/* ---------------- lights ---------------- */
const goboSpot = (pos: [number, number, number], tgt: [number, number, number], intensity: number, color = '#FFDDA6') => {
  const s = new THREE.SpotLight(color, intensity, 10, 0.6, 0.65, 1.2);
  s.position.set(...pos);
  s.map = goboTex();
  s.castShadow = true;
  s.shadow.mapSize.set(2048, 2048);
  s.shadow.bias = -0.0003;
  s.shadow.radius = 5;
  s.target.position.set(...tgt);
  return s;
};
export const BathLights: React.FC<{k?: number}> = ({k = 1}) => {
  const spot = useMemo(() => goboSpot([1.6, 2.6, 1.8], [-0.1, 0.7, -0.3], 7), []);
  spot.intensity = 7 * k;
  return (
    <>
      <primitive object={spot} />
      <primitive object={spot.target} />
      <hemisphereLight args={['#BFD6C6', '#4A3A2C', 0.45]} />
      <pointLight position={[0.5, 1.5, -0.4]} intensity={0.9} distance={2.6} decay={1.6} color="#FFB868" />
      <directionalLight position={[-2, 2.2, 2.5]} intensity={0.25} color="#BFD8FF" />
    </>
  );
};

/* ---------------- bathroom ---------------- */
export const WALL_Z = -0.62;
export const ArchWindow: React.FC<{p: [number, number, number]}> = ({p}) => {
  const glow = useMemo(
    () =>
      once('winglow', () =>
        ctex(256, 320, (c) => {
          const g = c.createRadialGradient(128, 210, 10, 128, 210, 220);
          g.addColorStop(0, '#FFF3C8');
          g.addColorStop(0.5, '#FFC56A');
          g.addColorStop(1, '#C9762E');
          c.fillStyle = g;
          c.fillRect(0, 0, 256, 320);
          c.fillStyle = 'rgba(150,80,30,0.55)';
          c.beginPath();
          c.arc(128, 220, 44, Math.PI, 0);
          c.fill();
          c.fillRect(84, 220, 88, 70);
          c.fillRect(40, 150, 14, 140);
          c.fillRect(202, 150, 14, 140);
          c.beginPath();
          c.arc(47, 150, 10, Math.PI, 0);
          c.arc(209, 150, 10, Math.PI, 0);
          c.fill();
          c.fillStyle = 'rgba(110,60,25,0.55)';
          for (let y = 18; y < 320; y += 22) c.fillRect(0, y, 256, 5);
        }),
      ),
    [],
  );
  const fan = useMemo(
    () =>
      once('winfan', () =>
        ctex(256, 128, (c) => {
          c.fillStyle = '#4A2E1C';
          c.fillRect(0, 0, 256, 128);
          c.fillStyle = '#FFD58A';
          for (let i = 0; i < 9; i++) {
            const a = Math.PI + (i + 0.5) * (Math.PI / 9);
            c.save();
            c.translate(128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70);
            c.rotate(a + Math.PI / 2);
            c.beginPath();
            c.ellipse(0, 0, 8, 22, 0, 0, Math.PI * 2);
            c.fill();
            c.restore();
          }
          for (let i = 0; i < 6; i++) {
            const a = Math.PI + (i + 0.5) * (Math.PI / 6);
            c.beginPath();
            c.arc(128 + Math.cos(a) * 36, 128 + Math.sin(a) * 36, 6, 0, Math.PI * 2);
            c.fill();
          }
        }),
      ),
    [],
  );
  const wood = clay('#4A2E1C', {rough: 0.6});
  return (
    <group position={p}>
      <mesh position={[0, 0.3, 0.01]}>
        <circleGeometry args={[0.27, 40, 0, Math.PI]} />
        <meshStandardMaterial map={fan} emissive="#FFB050" emissiveMap={fan} emissiveIntensity={1.4} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.3, 0.02]} material={wood}>
        <torusGeometry args={[0.28, 0.025, 10, 40, Math.PI]} />
      </mesh>
      <mesh position={[0, 0.0, 0.01]}>
        <planeGeometry args={[0.5, 0.58]} />
        <meshBasicMaterial map={glow} toneMapped={false} />
      </mesh>
      <RBox s={[0.6, 0.05, 0.08]} r={0.015} p={[0, 0.3, 0.02]} m={wood} />
      <RBox s={[0.64, 0.05, 0.12]} r={0.015} p={[0, -0.31, 0.04]} m={wood} />
      <RBox s={[0.05, 0.62, 0.08]} r={0.015} p={[-0.28, 0, 0.02]} m={wood} />
      <RBox s={[0.05, 0.62, 0.08]} r={0.015} p={[0.28, 0, 0.02]} m={wood} />
    </group>
  );
};
export const Bathroom: React.FC<{win?: boolean}> = ({win = true}) => {
  const per = peranakan([12, 2]);
  const perB = useMemo(() => {
    const t = mosaicBump().clone();
    t.repeat.set(12, 2);
    t.needsUpdate = true;
    return t;
  }, []);
  const ter = terrazzo([5, 3]);
  const green = paintTex('#2E4A3A');
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 1.0]}>
        <planeGeometry args={[6, 3.6]} />
        <meshStandardMaterial map={ter} roughness={0.45} bumpMap={clayBump()} bumpScale={0.004} />
      </mesh>
      <mesh position={[0, 0.48, WALL_Z]} receiveShadow>
        <planeGeometry args={[6, 0.96]} />
        <meshStandardMaterial map={per} roughness={0.28} metalness={0.35} bumpMap={perB} bumpScale={0.006} />
      </mesh>
      <RBox s={[6, 0.04, 0.04]} r={0.01} p={[0, 0.97, WALL_Z + 0.01]} m={clay('#6B5038', {rough: 0.5})} />
      <mesh position={[0, 2.0, WALL_Z]} receiveShadow>
        <planeGeometry args={[6, 2.1]} />
        <meshStandardMaterial map={green} roughness={0.85} bumpMap={clayBump()} bumpScale={0.01} />
      </mesh>
      {win && <ArchWindow p={[0.5, 1.48, WALL_Z]} />}
      <RBox s={[0.28, 0.025, 0.1]} r={0.008} p={[-0.95, 1.22, WALL_Z + 0.05]} m={clay('#6B5038')} />
      <mesh position={[-1.0, 1.28, WALL_Z + 0.05]} material={clay('#D85A3A', {rough: 0.4})} castShadow>
        <cylinderGeometry args={[0.025, 0.028, 0.1, 14]} />
      </mesh>
      <mesh position={[0.72, 0.13, -0.38]} material={clay('#3E6E8E', {rough: 0.55})} castShadow receiveShadow>
        <cylinderGeometry args={[0.13, 0.1, 0.26, 24]} />
      </mesh>
    </group>
  );
};

/* ---------------- toilet: one-piece pedestal, cut through the middle facing +z ---------------- */
const OUT: [number, number][] = [[0.12, 0], [0.13, 0.05], [0.14, 0.18], [0.19, 0.3], [0.245, 0.39], [0.26, 0.425]];
const INN: [number, number][] = [[0.225, 0.425], [0.21, 0.38], [0.155, 0.29], [0.095, 0.2], [0.05, 0.14], [0.0, 0.13]];
export const WATER_Y = 0.24;
export const innerR = (y: number) => {
  for (let i = 0; i < INN.length - 1; i++) {
    const [r0, y0] = INN[i];
    const [r1, y1] = INN[i + 1];
    if ((y <= y0 && y >= y1) || (y >= y0 && y <= y1)) return r0 + ((y - y0) / (y1 - y0)) * (r1 - r0);
  }
  return 0.1;
};
const capGeo = (loop: [number, number][]) =>
  [1, -1].map((sx) => {
    const sh = new THREE.Shape();
    loop.forEach(([r, y], i) => (i ? sh.lineTo(sx * r, y) : sh.moveTo(sx * r, y)));
    sh.closePath();
    return new THREE.ShapeGeometry(sh);
  });
export const Toilet: React.FC<{cut?: boolean; cutColor?: string; water?: string; tank?: boolean}> = ({cut = true, cutColor = '#F28A3C', water = '#4FB3A6', tank = true}) => {
  const prof = useMemo(() => [...OUT, ...INN].map(([r, y]) => new THREE.Vector2(r, y)), []);
  const bowl = useMemo(() => new THREE.LatheGeometry(prof, 72, cut ? Math.PI / 2 : 0, cut ? Math.PI : Math.PI * 2), [prof, cut]);
  const caps = useMemo(() => (cut ? capGeo([...OUT, ...INN, [0, 0]]) : []), [cut]);
  const wcap = useMemo(() => {
    if (!cut) return [];
    const pts: [number, number][] = [];
    for (let y = WATER_Y; y >= 0.13; y -= 0.01) pts.push([innerR(y), y]);
    pts.push([0, 0.13], [0, WATER_Y]);
    return capGeo(pts);
  }, [cut]);
  const mC = useMemo(() => {
    const m = ceramic('#F7F5EF');
    m.side = THREE.DoubleSide;
    return m;
  }, []);
  const mCut = useMemo(() => new THREE.MeshStandardMaterial({color: cutColor, roughness: 0.75, side: THREE.DoubleSide, bumpMap: clayBump(), bumpScale: 0.004}), [cutColor]);
  const mW = useMemo(() => new THREE.MeshPhysicalMaterial({color: water, roughness: 0.08, clearcoat: 1, side: THREE.DoubleSide, transparent: true, opacity: 0.92}), [water]);
  const rW = innerR(WATER_Y);
  const mSeat = clay('#FFFFFF', {rough: 0.35});
  return (
    <group>
      <mesh geometry={bowl} material={mC} castShadow receiveShadow />
      {caps.map((g, i) => (
        <mesh key={i} geometry={g} material={mCut} position={[0, 0, 0.001]} />
      ))}
      {wcap.map((g, i) => (
        <mesh key={`w${i}`} geometry={g} material={mW} position={[0, 0, 0.002]} />
      ))}
      <mesh position={[0, WATER_Y, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mW}>
        {cut ? <circleGeometry args={[rW, 48, 0, Math.PI]} /> : <circleGeometry args={[rW, 48]} />}
      </mesh>
      <mesh position={[0, 0.44, 0]} rotation={[Math.PI / 2, 0, 0]} material={mSeat} castShadow>
        <torusGeometry args={[0.235, 0.018, 10, 48, cut ? Math.PI : Math.PI * 2]} />
      </mesh>
      {tank && (
        <group>
          <RBox s={[0.44, 0.4, 0.18]} r={0.05} p={[0, 0.66, -0.42]} m={mC} />
          <RBox s={[0.46, 0.04, 0.2]} r={0.015} p={[0, 0.875, -0.42]} m={mC} />
          <RBox s={[0.4, 0.05, 0.14]} r={0.04} p={[0, 0.5, -0.3]} m={mC} />
          <RBox s={[0.42, 0.46, 0.03]} r={0.03} p={[0, 0.68, -0.32]} rot={[-0.08, 0, 0]} m={mSeat} />
        </group>
      )}
    </group>
  );
};

/* ---------------- amber stream + droplets ---------------- */
export const AMBER = '#F3B61F';
const amberM = new THREE.MeshPhysicalMaterial({color: AMBER, roughness: 0.08, clearcoat: 1, emissive: '#7A4A00', emissiveIntensity: 0.35, transparent: true, opacity: 0.95});
const blueM = new THREE.MeshPhysicalMaterial({color: '#29B6E8', roughness: 0.06, clearcoat: 1, emissive: '#0A4A70', emissiveIntensity: 0.3});
export const Stream: React.FC<{t: number; from: [number, number, number]; to: [number, number, number]; breakAt?: number; speed?: number; blue?: boolean; r?: number; arc?: number}> = ({t, from, to, breakAt = 0.45, speed = 1.4, blue, r = 0.011, arc = 0.08}) => {
  const m = blue ? blueM : amberM;
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const ctrl = a.clone().lerp(b, 0.3).add(new THREE.Vector3(0, arc, 0));
  const curve = new THREE.QuadraticBezierCurve3(a, ctrl, b);
  const cont = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length: 14}, (_, i) => curve.getPoint((i / 13) * breakAt))), 28, r, 10, false);
  const n = 34;
  return (
    <group>
      <mesh geometry={cont} material={m} />
      {Array.from({length: n}, (_, i) => {
        const u = breakAt + ((i / n + t * speed) % 1) * (1 - breakAt);
        const pp = curve.getPoint(u);
        const k = (u - breakAt) / (1 - breakAt);
        return (
          <mesh key={i} position={pp} material={m} scale={[1, 1.25 - k * 0.2, 1]}>
            <sphereGeometry args={[r * (1.0 + k * 0.5), 12, 10]} />
          </mesh>
        );
      })}
    </group>
  );
};
export const streamPoint = (from: [number, number, number], to: [number, number, number], u: number, arc = 0.08) => {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const ctrl = a.clone().lerp(b, 0.3).add(new THREE.Vector3(0, arc, 0));
  const p = new THREE.QuadraticBezierCurve3(a, ctrl, b).getPoint(u);
  return [p.x, p.y, p.z] as [number, number, number];
};
export const Splash: React.FC<{t: number; at: [number, number, number]; amount: number; spread?: number; power?: number; blue?: boolean; seed?: number; size?: number; up?: number}> = ({t, at, amount, spread = 1, power = 1, blue, seed = 0, size = 1, up = 1}) => {
  const m = blue ? blueM : amberM;
  const n = Math.round(70 * amount);
  return (
    <group>
      {Array.from({length: n}, (_, i) => {
        const T = 0.65 + rnd(i + seed) * 0.45;
        const age = (t + rnd(i + 30 + seed) * T) % T;
        const ang = rnd(i + 60 + seed) * Math.PI * 2;
        const v = (0.35 + rnd(i + 90 + seed) * 0.9) * power;
        const vy = (0.9 + rnd(i + 120 + seed) * 1.3) * power * up;
        const x = at[0] + Math.cos(ang) * v * age * spread;
        const z = at[2] + Math.sin(ang) * v * age * spread;
        const y = at[1] + vy * age - 4.9 * age * age;
        if (y < 0.004) return null;
        return (
          <mesh key={i} position={[x, y, z]} material={m}>
            <sphereGeometry args={[(0.006 + rnd(i) * 0.008) * size, 10, 8]} />
          </mesh>
        );
      })}
    </group>
  );
};
export const FloorBeads: React.FC<{k: number; c?: [number, number]; r0?: number; r1?: number; n?: number; blue?: boolean; size?: number; seed?: number}> = ({k, c = [0, 0], r0 = 0.28, r1 = 0.9, n = 220, blue, size = 1, seed = 0}) => {
  const m = blue ? blueM : amberM;
  const N = Math.round(n * Math.min(1, k));
  return (
    <group>
      {Array.from({length: N}, (_, i) => {
        const a = rnd(i * 3 + seed) * Math.PI * 2;
        const rr = r0 + Math.pow(rnd(i * 7 + 1 + seed), 1.6) * (r1 - r0);
        const s = (0.008 + rnd(i * 11 + seed) * 0.016) * size;
        return (
          <mesh key={i} position={[c[0] + Math.cos(a) * rr, 0.002, c[1] + Math.sin(a) * rr]} scale={[1, 0.45, 1]} material={m}>
            <sphereGeometry args={[s, 12, 8]} />
          </mesh>
        );
      })}
    </group>
  );
};
export const KainBeads: React.FC<{k: number; p: [number, number, number]; face: number; r?: number}> = ({k, p, face, r = 0.172}) => {
  const N = Math.round(46 * Math.min(1, k));
  return (
    <group position={p}>
      {Array.from({length: N}, (_, i) => {
        const a = face + (rnd(i + 3) - 0.5) * 1.4;
        const y = 0.08 + Math.pow(rnd(i + 9), 1.5) * 0.45;
        return (
          <mesh key={i} position={[Math.sin(a) * (r + 0.004), y, Math.cos(a) * (r + 0.004)]} scale={[1, 1.15, 0.6]} material={amberM}>
            <sphereGeometry args={[0.006 + rnd(i) * 0.006, 10, 8]} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ---------------- zinc roof + hail ---------------- */
export const ZincHail: React.FC<{t: number}> = ({t}) => {
  const rust = useMemo(
    () =>
      once('rust', () =>
        ctex(
          512,
          512,
          (c) => {
            c.fillStyle = '#B9AFA6';
            c.fillRect(0, 0, 512, 512);
            for (let i = 0; i < 160; i++) {
              const x = rnd(i) * 512;
              const y = rnd(i + 3) * 512;
              const g = c.createRadialGradient(x, y, 0, x, y, 6 + rnd(i + 5) * 40);
              g.addColorStop(0, 'rgba(120,52,24,0.75)');
              g.addColorStop(1, 'rgba(160,90,50,0)');
              c.fillStyle = g;
              c.fillRect(x - 50, y - 50, 100, 100);
            }
            for (let i = 0; i < 60; i++) {
              c.fillStyle = 'rgba(110,45,20,0.35)';
              c.fillRect(rnd(i + 70) * 512, 0, 2 + rnd(i) * 3, 512);
            }
          },
          [2, 2],
        ),
      ),
    [],
  );
  const g = useMemo(() => {
    const geo = new THREE.PlaneGeometry(3, 3, 240, 4);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 24) * 0.025);
    geo.computeVertexNormals();
    return geo;
  }, []);
  const ice = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#FFFFFF', roughness: 0.25, clearcoat: 0.6}), []);
  return (
    <group>
      <mesh geometry={g} rotation={[-Math.PI / 2, 0, Math.PI / 2]} receiveShadow>
        <meshStandardMaterial map={rust} roughness={0.45} metalness={0.65} />
      </mesh>
      {Array.from({length: 70}, (_, i) => {
        const T = 0.9;
        const age = (t * 1.1 + rnd(i) * T) % T;
        const x = (rnd(i + 3) - 0.5) * 1.6;
        const z = (rnd(i + 7) - 0.5) * 2.4;
        const fall = 1.4 - age * 5;
        const bounce = age > 0.27 ? Math.abs(Math.sin((age - 0.27) * 12)) * 0.12 * Math.max(0, 1 - (age - 0.27) * 1.8) : 0;
        const y = fall > 0.05 ? fall : 0.05 + bounce;
        return (
          <mesh key={i} position={[x, y, z]} material={ice} castShadow>
            <sphereGeometry args={[0.022 + rnd(i + 11) * 0.014, 14, 10]} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ---------------- crown splash: amber drop into teal water ---------------- */
export const Crown: React.FC<{k: number; pool?: boolean; color?: string}> = ({k, pool = true, color = '#E7782F'}) => {
  const water = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#3FB5A4', roughness: 0.05, clearcoat: 1}), []);
  const crownM = useMemo(() => new THREE.MeshPhysicalMaterial({color, roughness: 0.1, clearcoat: 1, side: THREE.DoubleSide}), [color]);
  const dropY = k < 0.22 ? 0.7 - (k / 0.22) * 0.7 : -1;
  const c = Math.max(0, (k - 0.22) / 0.78);
  const h = Math.sin(Math.min(1, c * 1.3) * Math.PI * 0.85) * 0.2;
  const r = 0.05 + c * 0.12;
  return (
    <group>
      {pool && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={water}>
          <circleGeometry args={[4, 64]} />
        </mesh>
      )}
      {dropY > 0 && (
        <mesh position={[0, dropY, 0]} scale={[1, 1.35, 1]} material={crownM}>
          <sphereGeometry args={[0.045, 24, 18]} />
        </mesh>
      )}
      {c > 0 && (
        <group>
          <mesh position={[0, h * 0.35, 0]} material={water}>
            <cylinderGeometry args={[r * 0.95, r * 1.6, h * 0.7, 48, 1, true]} />
          </mesh>
          <mesh position={[0, h * 0.75, 0]} material={crownM}>
            <cylinderGeometry args={[r * 1.32, r * 1.0, h * 0.5, 48, 1, true]} />
          </mesh>
          {Array.from({length: 22}, (_, i) => {
            const a = (i / 22) * Math.PI * 2 + rnd(i) * 0.15;
            const fly = Math.max(0, c - 0.25) * 1.5 * (0.7 + rnd(i + 5) * 0.6);
            const rr = r * 1.32;
            const len = (0.03 + rnd(i + 2) * 0.05) * Math.min(1, c * 2);
            const tilt = 0.45 + rnd(i + 9) * 0.3;
            const tipH = h + len * 0.8;
            return (
              <group key={i}>
                <mesh position={[Math.cos(a) * (rr + len * 0.3), h + len * 0.4, Math.sin(a) * (rr + len * 0.3)]} rotation={[Math.sin(a) * tilt, 0, -Math.cos(a) * tilt]} material={crownM}>
                  <capsuleGeometry args={[0.005, len, 4, 8]} />
                </mesh>
                {fly > 0.05 && (
                  <mesh position={[Math.cos(a) * (rr + len * 0.5 + fly * 0.18), tipH + fly * 0.3 - fly * fly * 0.28, Math.sin(a) * (rr + len * 0.5 + fly * 0.18)]} material={crownM}>
                    <sphereGeometry args={[0.007 + rnd(i + 3) * 0.006, 12, 10]} />
                  </mesh>
                )}
                {c < 0.5 && (
                  <mesh position={[Math.cos(a) * (rr + len * 0.55), tipH, Math.sin(a) * (rr + len * 0.55)]} material={crownM}>
                    <sphereGeometry args={[0.008, 10, 8]} />
                  </mesh>
                )}
              </group>
            );
          })}
        </group>
      )}
    </group>
  );
};

/* ---------------- blue-water test lab ---------------- */
export const LabLights: React.FC = () => (
  <>
    <hemisphereLight args={['#F2FAFF', '#8FA8B8', 1.2]} />
    <directionalLight position={[1.2, 3, 2.2]} intensity={2.4} color="#FFFDF6" castShadow shadow-mapSize={[2048, 2048]} shadow-radius={6} shadow-bias={-0.0003} shadow-camera-left={-2} shadow-camera-right={2} shadow-camera-top={2} shadow-camera-bottom={-2} />
  </>
);
export const Lab: React.FC = () => {
  const wall = squareTile('#E6EEF0', '#2F6F73', [24, 4]);
  const floor = squareTile('#EAF0F2', '#5E8E92', [16, 10]);
  const teal = paintTex('#3E6A67');
  const steel = clay('#20262B', {rough: 0.4});
  const box = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#5FA9D6', roughness: 0.15, transparent: true, opacity: 0.9, clearcoat: 1}), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 1.0]}>
        <planeGeometry args={[6, 3.6]} />
        <meshStandardMaterial map={floor} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.5, WALL_Z]} receiveShadow>
        <planeGeometry args={[6, 1.0]} />
        <meshStandardMaterial map={wall} roughness={0.3} />
      </mesh>
      <mesh position={[0, 2.0, WALL_Z]} receiveShadow>
        <planeGeometry args={[6, 2.0]} />
        <meshStandardMaterial map={teal} roughness={0.85} />
      </mesh>
      <RBox s={[6, 0.04, 0.04]} r={0.01} p={[0, 1.0, WALL_Z + 0.01]} m={clay('#244A48')} />
      {[-0.9, -0.4, 0.4, 0.9].map((x) => (
        <RBox key={x} s={[0.06, 0.08, 0.04]} r={0.01} p={[x, 1.07, WALL_Z + 0.03]} m={clay('#E2B04A')} />
      ))}
      <group position={[-0.62, 0, 0.12]}>
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2 + 0.4;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.1, 0.32, Math.sin(a) * 0.1]} rotation={[Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3]} material={steel} castShadow>
              <cylinderGeometry args={[0.009, 0.009, 0.68, 8]} />
            </mesh>
          );
        })}
        <mesh position={[0, 0.7, 0]} material={steel} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.1, 10]} />
        </mesh>
        <RBox s={[0.24, 0.13, 0.13]} r={0.025} p={[0.02, 0.81, 0]} rot={[0, 0, -0.18]} m={box} />
        <RBox s={[0.05, 0.05, 0.05]} r={0.012} p={[0.16, 0.79, 0]} m={clay('#2E5E86', {rough: 0.4})} />
      </group>
    </group>
  );
};
export const LAB_NOZZLE: [number, number, number] = [-0.43, 0.79, 0.12];
export const TEST_SPOTS: [number, number, number][] = [
  [0, 0.37, -0.17],
  [0, WATER_Y + 0.004, -0.05],
  [0.17, 0.36, -0.08],
  [-0.16, 0.33, -0.06],
];
export const TestRings: React.FC<{on: number}> = ({on}) => (
  <group>
    {TEST_SPOTS.map((p, i) => (
      <mesh key={i} position={p} rotation={i === 1 ? [-Math.PI / 2, 0, 0] : [0, i === 2 ? -0.9 : i === 3 ? 0.9 : 0, 0]}>
        <torusGeometry args={[0.032, 0.004, 8, 32]} />
        <meshBasicMaterial color={i === on ? '#FF3B30' : '#E06A5A'} transparent opacity={i === on ? 1 : 0.55} toneMapped={false} />
      </mesh>
    ))}
  </group>
);

/* ---------------- night graves ---------------- */
export const NightSet: React.FC<{t: number}> = ({t}) => {
  const sky = useMemo(
    () =>
      once('nsky', () =>
        ctex(512, 512, (c) => {
          const g = c.createLinearGradient(0, 0, 0, 512);
          g.addColorStop(0, '#06161E');
          g.addColorStop(0.55, '#0F3A44');
          g.addColorStop(0.8, '#2B6A6C');
          g.addColorStop(1, '#3E7C78');
          c.fillStyle = g;
          c.fillRect(0, 0, 512, 512);
          for (let i = 0; i < 260; i++) {
            c.fillStyle = `rgba(255,255,240,${0.3 + rnd(i) * 0.7})`;
            c.beginPath();
            c.arc(rnd(i + 1) * 512, rnd(i + 2) * 300, 0.5 + rnd(i + 3) * 1.4, 0, Math.PI * 2);
            c.fill();
          }
        }),
      ),
    [],
  );
  const palm = useMemo(
    () =>
      once('palm', () =>
        ctex(256, 512, (c) => {
          c.clearRect(0, 0, 256, 512);
          c.fillStyle = '#05141A';
          c.beginPath();
          c.moveTo(122, 512);
          c.quadraticCurveTo(110, 300, 132, 120);
          c.lineTo(140, 120);
          c.quadraticCurveTo(122, 300, 136, 512);
          c.fill();
          for (let f = 0; f < 9; f++) {
            const a = -Math.PI + (f / 8) * Math.PI + (rnd(f) - 0.5) * 0.3;
            c.save();
            c.translate(136, 120);
            c.rotate(a);
            for (let i = 0; i < 14; i++) {
              c.beginPath();
              c.ellipse(i * 7 + 10, (i % 2 ? 1 : -1) * 6 + i * i * 0.18, 12, 3, i % 2 ? 0.7 : -0.7, 0, Math.PI * 2);
              c.fill();
            }
            c.restore();
          }
        }),
      ),
    [],
  );
  const mist = useMemo(
    () =>
      once('mist', () =>
        ctex(128, 128, (c) => {
          const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
          g.addColorStop(0, 'rgba(200,190,185,0.6)');
          g.addColorStop(1, 'rgba(200,190,185,0)');
          c.fillStyle = g;
          c.fillRect(0, 0, 128, 128);
        }),
      ),
    [],
  );
  const soil = clay('#7A3A28', {rough: 0.95, bump: 0.04});
  const stone = clay('#4E8A88', {rough: 0.6, bump: 0.02});
  const leaf = clay('#6E9A3A', {rough: 0.6});
  const poleM = clay('#2A2420', {rough: 0.4});
  const pole = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(0.02, 0.6, 0), V3(0.06, 0.95, 0), V3(0.2, 1.05, 0), V3(0.3, 0.98, 0)]), 40, 0.014, 8, false), []);
  return (
    <group>
      <mesh position={[0, 1.6, -4]}>
        <planeGeometry args={[9, 5]} />
        <meshBasicMaterial map={sky} toneMapped={false} fog={false} />
      </mesh>
      {[[-1.7, -2.6, 2.4], [-1.0, -3.0, 2.8], [1.5, -2.7, 2.6], [2.2, -3.2, 3]].map(([x, z, h], i) => (
        <mesh key={i} position={[x, h / 2 - 0.1, z]}>
          <planeGeometry args={[h * 0.55, h]} />
          <meshBasicMaterial map={palm} transparent alphaTest={0.3} fog={false} color="#0A2228" />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={soil}>
        <planeGeometry args={[12, 12]} />
      </mesh>
      {[-0.42, 0.42].map((x, i) => (
        <group key={x} position={[x, 0, -0.5]} rotation={[0, i ? -0.08 : 0.06, 0]}>
          <mesh scale={[0.28, 0.12, 0.62]} material={soil} castShadow receiveShadow>
            <sphereGeometry args={[1, 32, 20]} />
          </mesh>
          <mesh position={[0, 0.14, 0.58]} scale={[0.1, 0.16, 0.07]} material={stone} castShadow>
            <sphereGeometry args={[1, 20, 14]} />
          </mesh>
          <mesh position={[0, 0.14, -0.58]} scale={[0.1, 0.16, 0.07]} material={stone} castShadow>
            <sphereGeometry args={[1, 20, 14]} />
          </mesh>
        </group>
      ))}
      {[[-0.75, 0.05, 0.25, 0.5], [0.8, 0.05, 0.2, -0.6], [0.55, 0.05, -0.05, -0.3]].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y + 0.22, z]} rotation={[0.3, r, r * 0.6]} scale={[0.09, 0.32, 0.02]} material={leaf} castShadow>
          <sphereGeometry args={[1, 16, 12]} />
        </mesh>
      ))}
      <group position={[-0.12, 0, 0.15]}>
        <mesh geometry={pole} material={poleM} castShadow />
        <group position={[0.3, 0.9, 0]}>
          <mesh>
            <cylinderGeometry args={[0.055, 0.05, 0.13, 6]} />
            <meshStandardMaterial color="#FFD07A" emissive="#FFAA40" emissiveIntensity={2.2} />
          </mesh>
          <mesh position={[0, 0.08, 0]} material={poleM}>
            <coneGeometry args={[0.07, 0.05, 6]} />
          </mesh>
          <mesh position={[0, -0.07, 0]} material={poleM}>
            <cylinderGeometry args={[0.06, 0.06, 0.015, 6]} />
          </mesh>
        </group>
        <pointLight position={[0.3, 0.88, 0.05]} intensity={4} distance={3.5} decay={1.5} color="#FFB45A" castShadow shadow-mapSize={[1024, 1024]} shadow-radius={5} />
      </group>
      {Array.from({length: 16}, (_, i) => (
        <sprite key={i} position={[(rnd(i) - 0.5) * 3 + Math.sin(t * 0.2 + i) * 0.15, 0.1 + rnd(i + 4) * 0.12, -1.2 + rnd(i + 8) * 1.8]} scale={[1.2, 0.35, 1]}>
          <spriteMaterial map={mist} transparent depthWrite={false} opacity={0.55} />
        </sprite>
      ))}
    </group>
  );
};
export const NightLights: React.FC = () => (
  <>
    <hemisphereLight args={['#4F8FA0', '#3A1E16', 1.0]} />
    <directionalLight position={[-2, 3, -3]} intensity={1.1} color="#8FD0E0" />
  </>
);

/* ---------------- floating dust ---------------- */
export const Motes: React.FC<{t: number; n?: number; c?: string; box?: [number, number, number]; at?: [number, number, number]}> = ({t, n = 60, c = '#FFE9C0', box = [2, 1.6, 1.4], at = [0, 1, 0]}) => {
  const g = useMemo(() => new THREE.BufferGeometry(), []);
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = at[0] + (rnd(i) - 0.5) * box[0] + Math.sin(t * 0.3 + i) * 0.04;
    pos[i * 3 + 1] = at[1] + (((rnd(i + 50) + t * 0.015 * (0.5 + rnd(i + 9))) % 1) - 0.5) * box[1];
    pos[i * 3 + 2] = at[2] + (rnd(i + 100) - 0.5) * box[2];
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return (
    <points geometry={g}>
      <pointsMaterial color={c} size={0.008} transparent opacity={0.75} depthWrite={false} />
    </points>
  );
};

/* ---------------- desk + the real book ---------------- */
const TEX = new Map<string, THREE.Texture>();
export const useTexReady = (files: string[]) => {
  const [ok, setOk] = useState(() => files.every((f) => TEX.has(f)));
  const [h] = useState(() => (ok ? null : delayRender('textures ' + files.join(','))));
  useEffect(() => {
    if (ok) return;
    let left = files.length;
    files.forEach((f) =>
      new THREE.TextureLoader().load(staticFile(f), (tx) => {
        tx.colorSpace = THREE.SRGBColorSpace;
        tx.anisotropy = 8;
        TEX.set(f, tx);
        if (--left === 0) {
          setOk(true);
          if (h !== null) continueRender(h);
        }
      }),
    );
  }, []);
  return ok;
};
export const BOOK_AR = 1053 / 1493;
export const Book3D: React.FC<{h?: number}> = ({h = 0.9}) => {
  const cover = TEX.get('solat10/cover.png') ?? null;
  const w = h * BOOK_AR;
  const d = 0.035;
  const pages = useMemo(
    () =>
      once('pages', () =>
        ctex(64, 256, (c) => {
          c.fillStyle = '#F4EEDF';
          c.fillRect(0, 0, 64, 256);
          c.strokeStyle = 'rgba(120,100,70,0.25)';
          for (let x = 0; x < 64; x += 2) {
            c.beginPath();
            c.moveTo(x, 0);
            c.lineTo(x, 256);
            c.stroke();
          }
        }),
      ),
    [],
  );
  const mats = useMemo(() => {
    const pg = new THREE.MeshStandardMaterial({map: pages, roughness: 0.9});
    const back = new THREE.MeshStandardMaterial({color: '#F2F2EE', roughness: 0.5});
    const spine = new THREE.MeshStandardMaterial({color: '#3D9A45', roughness: 0.5});
    const front = new THREE.MeshPhysicalMaterial({map: cover ?? undefined, color: cover ? '#FFFFFF' : '#3D9A45', roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.25});
    return [pg, spine, pg, pg, front, back];
  }, [cover, pages]);
  return (
    <mesh material={mats} castShadow receiveShadow>
      <boxGeometry args={[w, h, d]} />
    </mesh>
  );
};
export const DeskSet: React.FC = () => {
  const green = paintTex('#2E4A3A');
  return (
    <group>
      <mesh position={[0, 1.0, -1.2]} receiveShadow>
        <planeGeometry args={[6, 3.2]} />
        <meshStandardMaterial map={green} roughness={0.85} />
      </mesh>
      <ArchWindow p={[0.75, 0.95, -1.19]} />
    </group>
  );
};
export const DeskLights: React.FC = () => {
  const spot = useMemo(() => goboSpot([1.4, 2.4, 2.2], [0, 0.3, -0.6], 7), []);
  return (
    <>
      <primitive object={spot} />
      <primitive object={spot.target} />
      <hemisphereLight args={['#FFF1DC', '#4A3828', 0.5]} />
      <directionalLight position={[-1.5, 1, 2.5]} intensity={0.7} color="#FFF4E6" />
    </>
  );
};
