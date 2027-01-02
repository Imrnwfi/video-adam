// Bos Sembap — procedural 3D under-eye world (three.js): own textured villain, skin surface with pores and
// wrinkles, puffy eye-bag ridge, lash forest, giant eyeball, finger, tissue, droplets, gel patch, skin slab, pillow.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';

const GOLD = '#E8B84A';
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * clamp(k);
/* ---------------- 3D villain ---------------- */
export type Mood = 'smug' | 'laugh' | 'panic' | 'whisper';
export type Pose = 'idle' | 'lounge' | 'clap' | 'thumb' | 'slip' | 'peek';
let BUMP: THREE.DataTexture | null = null;
const bump = () => {
  if (BUMP) return BUMP;
  const n = 256;
  const g = 24;
  let seed = 11;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const grid = Array.from({length: g * g}, rnd);
  const at = (x: number, y: number) => grid[((y % g) + g) % g * g + (((x % g) + g) % g)];
  const data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const fx = (x / n) * g;
      const fy = (y / n) * g;
      const x0 = Math.floor(fx);
      const y0 = Math.floor(fy);
      const sx = fx - x0;
      const sy = fy - y0;
      const a = at(x0, y0) * (1 - sx) + at(x0 + 1, y0) * sx;
      const b = at(x0, y0 + 1) * (1 - sx) + at(x0 + 1, y0 + 1) * sx;
      const v = (a * (1 - sy) + b * sy) * 0.75 + rnd() * 0.25;
      const i = (y * n + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = Math.round(v * 255);
      data[i + 3] = 255;
    }
  BUMP = new THREE.DataTexture(data, n, n);
  BUMP.wrapS = BUMP.wrapT = THREE.RepeatWrapping;
  BUMP.repeat.set(3, 3);
  BUMP.needsUpdate = true;
  return BUMP;
};
const BODY = '#8E7BA6';
const Eye: React.FC<{x: number; lid: number; look: number; pupil: number; tilt: number}> = ({x, lid, look, pupil, tilt}) => (
  <group position={[x, 0.2, 0.84]} rotation={[0, x * 0.5, tilt * Math.sign(x)]}>
    <mesh>
      <sphereGeometry args={[0.24, 32, 32]} />
      <meshPhysicalMaterial color="#FBF7F0" roughness={0.25} clearcoat={0.8} />
    </mesh>
    <mesh position={[look * 0.08, -0.02, 0.19]}>
      <sphereGeometry args={[0.11 * pupil, 24, 24]} />
      <meshStandardMaterial color="#2B1B10" roughness={0.3} />
    </mesh>
    <mesh position={[look * 0.08 + 0.04, 0.03, 0.27]}>
      <sphereGeometry args={[0.03, 12, 12]} />
      <meshBasicMaterial color="#fff" />
    </mesh>
    {lid > 0.02 && (
      <mesh scale={[1.06, 1.06, 1.06]}>
        <sphereGeometry args={[0.245, 32, 24, 0, Math.PI * 2, 0, Math.PI * lid]} />
        <meshPhysicalMaterial color={BODY} roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
    )}
    {/* puffy eye bag */}
    <mesh position={[0, -0.24, 0.02]} rotation={[0.2, 0, 0]} scale={[1.1, 0.55, 0.7]}>
      <sphereGeometry args={[0.22, 24, 16]} />
      <meshPhysicalMaterial color="#6E5A88" roughness={0.7} />
    </mesh>
  </group>
);
const Limb: React.FC<{from: [number, number, number]; to: [number, number, number]; r?: number}> = ({from, to, r = 0.11}) => {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const dir = b.clone().sub(a);
  const len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return (
    <group>
      <mesh position={mid} quaternion={q}>
        <capsuleGeometry args={[r, len, 8, 16]} />
        <meshPhysicalMaterial color={BODY} roughness={0.6} bumpMap={bump()} bumpScale={0.6} />
      </mesh>
      <mesh position={b}>
        <sphereGeometry args={[r * 1.45, 20, 20]} />
        <meshPhysicalMaterial color="#9C89B4" roughness={0.55} />
      </mesh>
    </group>
  );
};
export const VilMesh: React.FC<{t: number; mood: Mood; pose: Pose; bag?: boolean; lit?: boolean}> = ({t, mood, pose, bag, lit = true}) => {
  const tex = bump();
  const sq = 1 + Math.sin(t * 5) * 0.03 + (mood === 'laugh' ? Math.abs(Math.sin(t * 14)) * 0.06 : 0);
  const lid = {smug: 0.56, laugh: 1, panic: 0.08, whisper: 0.42}[mood];
  const look = mood === 'whisper' ? -0.8 : mood === 'panic' ? Math.sin(t * 9) * 0.6 : 0.15;
  const pupil = mood === 'panic' ? 0.6 : 1;
  const shiver = mood === 'panic' ? Math.sin(t * 60) * 0.03 : 0;
  const clap = Math.abs(Math.sin(t * 9));
  let L: [number, number, number] = [-0.95, -0.75, 0.2];
  let R: [number, number, number] = [0.95, -0.75, 0.2];
  if (pose === 'lounge') {
    L = [-0.55, 0.95, -0.2];
    R = [0.55, 0.95, -0.2];
  } else if (pose === 'clap') {
    L = [-0.12 - clap * 0.35, -0.2, 1.0];
    R = [0.12 + clap * 0.35, -0.2, 1.0];
  } else if (pose === 'thumb') {
    R = [1.05, 0.55 + Math.sin(t * 4) * 0.05, 0.6];
  } else if (pose === 'slip') {
    L = [-1.3, 0.6 + Math.sin(t * 16) * 0.4, 0.3];
    R = [1.3, 0.6 + Math.cos(t * 16) * 0.4, 0.3];
  } else if (pose === 'peek') {
    L = [-0.7, 0.1, 0.9];
    R = [0.95, -0.55, 0.5];
  }
  return (
    <group position={[shiver, 0, 0]} rotation={[0, pose === 'peek' ? 0.5 : Math.sin(t * 1.3) * 0.15, pose === 'lounge' ? 0.22 : 0]}>
      {lit && (
        <>
          <ambientLight intensity={0.5} />
          <directionalLight position={[3, 4, 5]} intensity={1.7} color="#FFE8D0" />
          <directionalLight position={[-4, 2, -3]} intensity={1.4} color="#9FD3FF" />
        </>
      )}
      <pointLight position={[0, -1.5, 2.5]} intensity={4} color="#C9A7FF" distance={6} />
      <group scale={[1.15 * sq, 0.95 / sq, 1]}>
        <mesh>
          <sphereGeometry args={[1, 96, 96]} />
          <meshPhysicalMaterial color={BODY} roughness={0.58} bumpMap={tex} bumpScale={1.2} clearcoat={0.3} clearcoatRoughness={0.5} sheen={0.6} sheenColor="#EBDDFF" />
        </mesh>
      </group>
      <Eye x={-0.36} lid={lid} look={look} pupil={pupil} tilt={mood === 'smug' ? -0.12 : 0} />
      <Eye x={0.36} lid={mood === 'smug' ? 0.48 : lid} look={look} pupil={pupil} tilt={mood === 'smug' ? -0.12 : 0} />
      {/* brows */}
      {[-1, 1].map((s) => {
        const raise = mood === 'panic' ? 0.14 : mood === 'smug' && s > 0 ? 0.1 : 0;
        const tilt = mood === 'panic' ? -0.5 * s : mood === 'laugh' ? 0.3 * s : 0.25 * s;
        return (
          <mesh key={s} position={[s * 0.36, 0.55 + raise, 0.86]} rotation={[0, 0, Math.PI / 2 + tilt]}>
            <capsuleGeometry args={[0.05, 0.26, 6, 12]} />
            <meshStandardMaterial color="#3A2A4A" roughness={0.6} />
          </mesh>
        );
      })}
      {/* mouth */}
      {mood === 'smug' && (
        <mesh position={[0.08, -0.32, 0.92]} rotation={[0, 0, Math.PI + 0.35]}>
          <torusGeometry args={[0.2, 0.045, 10, 30, Math.PI * 0.75]} />
          <meshStandardMaterial color="#4A1830" />
        </mesh>
      )}
      {mood === 'laugh' && (
        <group position={[0, -0.34, 0.9]}>
          <mesh scale={[1.5, 0.9 + Math.abs(Math.sin(t * 14)) * 0.3, 0.5]}>
            <sphereGeometry args={[0.2, 24, 24]} />
            <meshStandardMaterial color="#4A1830" />
          </mesh>
          <mesh position={[0, -0.08, 0.06]} scale={[1.1, 0.5, 0.5]}>
            <sphereGeometry args={[0.13, 16, 16]} />
            <meshStandardMaterial color="#E27A9A" />
          </mesh>
        </group>
      )}
      {mood === 'panic' && (
        <mesh position={[0, -0.36, 0.9]} scale={[0.8, 1.1 + Math.sin(t * 20) * 0.15, 0.5]}>
          <sphereGeometry args={[0.14, 20, 20]} />
          <meshStandardMaterial color="#4A1830" />
        </mesh>
      )}
      {mood === 'whisper' && (
        <mesh position={[-0.12, -0.32, 0.92]}>
          <torusGeometry args={[0.07, 0.03, 8, 20]} />
          <meshStandardMaterial color="#4A1830" />
        </mesh>
      )}
      {/* crown */}
      <group position={[0.12, mood === 'panic' ? 0.98 + Math.sin(t * 30) * 0.04 : 0.93, 0]} rotation={[0, 0, mood === 'panic' ? -0.55 : -0.22]}>
        <mesh>
          <cylinderGeometry args={[0.36, 0.32, 0.22, 32, 1, true]} />
          <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.25} side={THREE.DoubleSide} />
        </mesh>
        {Array.from({length: 6}, (_, i) => (
          <mesh key={i} position={[Math.cos((i / 6) * Math.PI * 2) * 0.34, 0.2, Math.sin((i / 6) * Math.PI * 2) * 0.34]}>
            <coneGeometry args={[0.07, 0.2, 12]} />
            <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.25} />
          </mesh>
        ))}
        <mesh position={[0, 0.02, 0.34]}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color="#C81E5B" metalness={0.3} roughness={0.2} />
        </mesh>
      </group>
      {/* arms + feet */}
      <Limb from={[-0.95, -0.05, 0.1]} to={L} />
      <Limb from={[0.95, -0.05, 0.1]} to={R} />
      {pose === 'thumb' && (
        <mesh position={[R[0], R[1] + 0.22, R[2]]}>
          <capsuleGeometry args={[0.06, 0.14, 6, 12]} />
          <meshPhysicalMaterial color="#9C89B4" roughness={0.55} />
        </mesh>
      )}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.42, -0.95, 0.25]} scale={[1.2, 0.55, 1.6]}>
          <sphereGeometry args={[0.2, 20, 20]} />
          <meshPhysicalMaterial color="#6E5A88" roughness={0.6} />
        </mesh>
      ))}
      {mood === 'panic' && (
        <mesh position={[0.95, 0.7, 0.5]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshPhysicalMaterial color="#BFE9FF" transmission={0.6} roughness={0.05} />
        </mesh>
      )}
      {bag && (
        <group position={[R[0] + 0.1, R[1] - 0.25, R[2]]}>
          <mesh>
            <boxGeometry args={[0.42, 0.32, 0.24]} />
            <meshStandardMaterial color="#8A5A3B" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <torusGeometry args={[0.1, 0.025, 8, 20, Math.PI]} />
            <meshStandardMaterial color="#4A3020" />
          </mesh>
        </group>
      )}
    </group>
  );
};

/* ---------------- procedural under-eye world ---------------- */
const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const CACHE: Record<string, any> = {};
const canvasTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, rep = 1, color = false) => {
  if (CACHE[key]) return CACHE[key] as THREE.CanvasTexture;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep, rep);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  CACHE[key] = t;
  return t;
};
const skinMap = () =>
  canvasTex(
    'skin',
    1024,
    1024,
    (g, w, h) => {
      g.fillStyle = '#C98F6C';
      g.fillRect(0, 0, w, h);
      const r = rng(3);
      for (let i = 0; i < 2600; i++) {
        const x = r() * w;
        const y = r() * h;
        const s = 20 + r() * 90;
        const gr = g.createRadialGradient(x, y, 0, x, y, s);
        const a = 0.07 * r();
        gr.addColorStop(0, r() > 0.5 ? `rgba(150,80,60,${a})` : `rgba(235,185,155,${a})`);
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr;
        g.fillRect(x - s, y - s, 2 * s, 2 * s);
      }
      for (let i = 0; i < 7000; i++) {
        g.fillStyle = `rgba(100,50,35,${0.12 + r() * 0.2})`;
        g.beginPath();
        g.arc(r() * w, r() * h, 0.8 + r() * 1.8, 0, 7);
        g.fill();
      }
    },
    3,
    true,
  );
const skinBump = () =>
  canvasTex(
    'bump',
    1024,
    1024,
    (g, w, h) => {
      g.fillStyle = '#9a9a9a';
      g.fillRect(0, 0, w, h);
      const r = rng(5);
      for (let i = 0; i < 9000; i++) {
        g.fillStyle = `rgba(30,30,30,${0.4 + r() * 0.4})`;
        g.beginPath();
        g.arc(r() * w, r() * h, 0.8 + r() * 2.2, 0, 7);
        g.fill();
      }
      for (let i = 0; i < 260; i++) {
        g.strokeStyle = `rgba(40,40,40,${0.25 + r() * 0.3})`;
        g.lineWidth = 1 + r() * 2;
        g.beginPath();
        let x = r() * w;
        let y = r() * h;
        g.moveTo(x, y);
        for (let k = 0; k < 7; k++) {
          x += 20 + r() * 40;
          y += (r() - 0.5) * 18;
          g.lineTo(x, y);
        }
        g.stroke();
      }
    },
    3,
  );
const printBump = () =>
  canvasTex('print', 512, 512, (g, w, h) => {
    g.fillStyle = '#888';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#333';
    g.lineWidth = 3;
    for (let i = 1; i < 40; i++) {
      g.beginPath();
      g.ellipse(w / 2, h / 2, i * 7, i * 11, 0.2, 0, 7);
      g.stroke();
    }
  });
const eyeMap = () =>
  canvasTex(
    'eye',
    2048,
    1024,
    (g, w, h) => {
      g.fillStyle = '#F4EEE6';
      g.fillRect(0, 0, w, h);
      const r = rng(9);
      g.strokeStyle = 'rgba(200,70,70,0.35)';
      for (let i = 0; i < 60; i++) {
        g.lineWidth = 1 + r() * 2;
        g.beginPath();
        let x = r() * w;
        let y = r() * h;
        g.moveTo(x, y);
        for (let k = 0; k < 6; k++) {
          x += (r() - 0.5) * 80;
          y += (r() - 0.5) * 80;
          g.lineTo(x, y);
        }
        g.stroke();
      }
      const cx = w * 0.25;
      const cy = h * 0.5;
      const gr = g.createRadialGradient(cx, cy, 10, cx, cy, 120);
      gr.addColorStop(0, '#2A160A');
      gr.addColorStop(0.35, '#6B3A1C');
      gr.addColorStop(0.85, '#4A2712');
      gr.addColorStop(1, '#1E0F06');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(cx, cy, 120, 0, 7);
      g.fill();
      g.strokeStyle = 'rgba(190,130,70,0.5)';
      for (let a = 0; a < 90; a++) {
        const an = (a / 90) * Math.PI * 2;
        g.beginPath();
        g.moveTo(cx + Math.cos(an) * 45, cy + Math.sin(an) * 45);
        g.lineTo(cx + Math.cos(an) * 115, cy + Math.sin(an) * 115);
        g.stroke();
      }
      g.fillStyle = '#080402';
      g.beginPath();
      g.arc(cx, cy, 44, 0, 7);
      g.fill();
    },
    1,
    true,
  );
const quiltBump = () =>
  canvasTex(
    'quilt',
    512,
    512,
    (g, w, h) => {
      g.fillStyle = '#999';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#555';
      g.lineWidth = 1;
      for (let i = 0; i < w; i += 4) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i, h);
        g.stroke();
      }
      g.setLineDash([10, 8]);
      g.lineWidth = 4;
      g.strokeStyle = '#333';
      g.strokeRect(20, 20, w - 40, h - 40);
    },
    4,
  );

// skin plane displacement: base undulation + wrinkles + the puffy eye-bag ridge ("sofa")
const bagZ = (x: number) => -2.6 + 0.03 * x * x;
const baseH = (x: number, z: number) => 0.22 * Math.sin(x * 0.35 + z * 0.2) + 0.08 * Math.sin(x * 0.9 - z * 0.7);
const wrH = (x: number, z: number) => 0.05 * Math.sin(z * 6 + 0.8 * Math.sin(x * 0.8));
const bulgeH = (x: number, z: number) => Math.exp(-((z - bagZ(x)) ** 2) / 1.3) * Math.exp(-(x * x) / 110);
export const surfY = (x: number, z: number, puff: number, smooth = 0) => baseH(x, z) + puff * 1.15 * bulgeH(x, z) + (1 - smooth) * wrH(x, z);
const skinGeo = () => {
  if (CACHE.geo) return CACHE.geo as THREE.PlaneGeometry;
  const g = new THREE.PlaneGeometry(30, 20, 240, 170);
  g.rotateX(-Math.PI / 2);
  CACHE.geo = g;
  return g;
};
let lastKey = '';
const shapeSkin = (puff: number, smooth: number) => {
  const g = skinGeo();
  const key = `${puff.toFixed(3)}_${smooth.toFixed(3)}`;
  if (key === lastKey) return g;
  lastKey = key;
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, surfY(x, z, puff, smooth));
  }
  pos.needsUpdate = true;
  g.computeVertexNormals();
  return g;
};
const gelGeo = () => {
  if (CACHE.gel) return CACHE.gel as THREE.ExtrudeGeometry;
  const sh = new THREE.Shape();
  sh.moveTo(-5.5, 0);
  sh.quadraticCurveTo(0, -4.2, 5.5, 0);
  sh.quadraticCurveTo(0, -1.6, -5.5, 0);
  const g = new THREE.ExtrudeGeometry(sh, {depth: 0.3, bevelEnabled: true, bevelThickness: 0.18, bevelSize: 0.25, bevelSegments: 6, curveSegments: 48});
  CACHE.gel = g;
  return g;
};
const tissueGeo = () => {
  if (CACHE.tissue) return CACHE.tissue as THREE.PlaneGeometry;
  const g = new THREE.PlaneGeometry(9, 6, 90, 60);
  g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const r = rng(21);
  const ph = Array.from({length: 8}, () => [r() * 6, r() * 6, 0.5 + r() * 1.5]);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    let y = 0;
    for (const [a, b, f] of ph) y += 0.05 * Math.sin(x * f + a) * Math.cos(z * f + b);
    pos.setY(i, y - 0.02 * (x * x) * 0.1);
  }
  g.computeVertexNormals();
  CACHE.tissue = g;
  return g;
};
const LASH = (() => {
  const r = rng(33);
  return Array.from({length: 64}, (_, i) => {
    const x = -11 + i * 0.35 + (r() - 0.5) * 0.15;
    const root = new THREE.Vector3(x, 0.9, -6.1);
    const curl = 0.6 + r() * 0.6;
    const pts = [root, root.clone().add(new THREE.Vector3((r() - 0.5) * 0.3, 0.9, 0.5)), root.clone().add(new THREE.Vector3((r() - 0.5) * 0.5, 1.9 * curl + 0.6, 0.6)), root.clone().add(new THREE.Vector3((r() - 0.5) * 0.7, 2.6 * curl + 0.8, 0.2))];
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.045, 6, false);
  });
})();
const PTS = (n: number, seed: number) => {
  const r = rng(seed);
  return Array.from({length: n}, () => [r(), r(), r(), r()]);
};
const DROPS = PTS(16, 41);
let _fg: THREE.LatheGeometry | null = null;
const fingerGeo = () => {
  if (_fg) return _fg;
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 40; i++) {
    const y = (i / 40) * 9;
    let r = y < 1.15 ? Math.sqrt(Math.max(0, 1.15 * 1.15 - (1.15 - y) * (1.15 - y))) : 1.15 + Math.min(1, (y - 1.15) / 3) * 0.05;
    r += Math.exp(-((y - 4.3) ** 2) / 0.5) * 0.12; // knuckle bulge
    pts.push(new THREE.Vector2(Math.max(0.001, r), y));
  }
  _fg = new THREE.LatheGeometry(pts, 48);
  return _fg;
};
const PORES: [number, number][] = [[-3.2, -1.6], [0.4, -2.4], [3.4, -1.2], [-1.2, 0.6], [2.0, 1.2], [-4.4, 1.4], [5.2, -2.8]];
const FLAKES = PTS(34, 51);
const SPARK = PTS(40, 61);
const VAPOR = PTS(46, 71);

const Rig: React.FC<{pos: [number, number, number]; look: [number, number, number]; fov: number}> = ({pos, look, fov}) => {
  const {camera} = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(...pos);
  cam.fov = fov;
  cam.updateProjectionMatrix();
  cam.lookAt(...look);
  return null;
};
export type Light = 'night' | 'dull' | 'morning' | 'bright';
export type VilSpec = {p: [number, number, number]; s?: number; mood: Mood; pose: Pose; rot?: [number, number, number]; bag?: boolean; t: number};
export type WorldProps = {
  t: number;
  light: Light;
  cam: [number, number, number];
  look: [number, number, number];
  fov?: number;
  puff?: number;
  smooth?: number;
  red?: number;
  dry?: number;
  finger?: number | null;
  tissue?: number | null;
  glass?: boolean;
  drops?: number | null;
  gel?: number | null;
  vapor?: number;
  slab?: boolean;
  pillow?: boolean;
  sparkle?: number;
  vil?: VilSpec | null;
  noEye?: boolean;
  fingerY?: number;
  plug?: number | null;
  oil?: number;
  wave?: number | null;
  bgCol?: string;
};
const LIGHTS: Record<Light, {bg: string; amb: [string, number]; key: [number[], string, number]; rim: [number[], string, number]}> = {
  night: {bg: '#070B1A', amb: ['#6C7FB8', 0.25], key: [[1, 7, 8], '#8EC0FF', 2.6], rim: [[-6, 3, -4], '#B48CFF', 1.6]},
  dull: {bg: '#231D19', amb: ['#CFC2B6', 0.5], key: [[4, 6, 6], '#E6D6C4', 1.4], rim: [[-5, 3, -5], '#B9B0A8', 0.6]},
  morning: {bg: '#3B2A1E', amb: ['#FFE8D0', 0.5], key: [[-6, 5, 6], '#FFD8A8', 2.8], rim: [[5, 3, -6], '#FFF0D8', 1.2]},
  bright: {bg: '#4A3222', amb: ['#FFF1E0', 0.7], key: [[-5, 6, 7], '#FFE3BC', 3.2], rim: [[5, 2, 5], '#FFFFFF', 1]},
};
export const World: React.FC<WorldProps> = (p) => {
  const {t, light, puff = 0.8, smooth = 0, red = 0, dry = 0, vapor = 0, sparkle = 0} = p;
  const L = LIGHTS[light];
  const skinCol = new THREE.Color('#FFFFFF').lerp(new THREE.Color('#FF8A80'), red * 0.6);
  if (light === 'dull') skinCol.lerp(new THREE.Color('#B9B2AA'), 0.35);
  const geo = p.slab || p.pillow ? null : shapeSkin(puff, smooth);
  const sy = (x: number, z: number) => (p.pillow || p.slab ? 0.02 : surfY(x, z, puff, smooth));
  return (
    <ThreeCanvas width={1080} height={1920} camera={{fov: p.fov ?? 40, position: p.cam}} gl={{antialias: true, preserveDrawingBuffer: true}} style={{position: 'absolute', inset: 0}}>
      <Rig pos={p.cam} look={p.look} fov={p.fov ?? 40} />
      <color attach="background" args={[p.bgCol ?? L.bg]} />
      <fog attach="fog" args={[p.bgCol ?? L.bg, 12, 36]} />
      <ambientLight color={L.amb[0]} intensity={L.amb[1]} />
      <directionalLight position={L.key[0] as [number, number, number]} color={L.key[1]} intensity={L.key[2]} />
      <directionalLight position={L.rim[0] as [number, number, number]} color={L.rim[1]} intensity={L.rim[2]} />
      <hemisphereLight args={['#ffffff', '#5a3020', 0.25]} />
      {geo && (
        <>
          <mesh geometry={geo}>
            <meshPhysicalMaterial map={skinMap()} color={skinCol} bumpMap={skinBump()} bumpScale={smooth > 0.5 ? 1.2 : 2.5} roughness={0.5 - smooth * 0.2} clearcoat={0.15 + smooth * 0.5} clearcoatRoughness={0.35} sheen={0.6} sheenColor="#FFD9C4" sheenRoughness={0.5} />
          </mesh>
          {!p.noEye && (<>
          {/* lower lid margin + lash forest + giant eyeball behind */}
          <mesh position={[0, 0.55, -6.2]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.7, 26, 12, 32]} />
            <meshPhysicalMaterial color="#D9897A" roughness={0.3} clearcoat={1} clearcoatRoughness={0.1} />
          </mesh>
          {LASH.map((g, i) => (
            <mesh key={i} geometry={g}>
              <meshStandardMaterial color="#1A120C" roughness={0.4} />
            </mesh>
          ))}
          <mesh position={[0, 4.6, -15]} rotation={[0.3, 0, 0]}>
            <sphereGeometry args={[6, 64, 64]} />
            <meshPhysicalMaterial map={eyeMap()} roughness={0.08} clearcoat={1} clearcoatRoughness={0.02} />
          </mesh>
          </>)}
        </>
      )}
      {dry > 0 &&
        geo &&
        FLAKES.map(([a, b, c, d], i) => {
          const x = (a - 0.5) * 10;
          const z = bagZ(x) + (b - 0.5) * 3.5;
          return (
            <mesh key={i} position={[x, sy(x, z) + 0.05, z]} rotation={[(c - 0.5) * 0.8, d * 6, (c - 0.5) * 0.6]} scale={dry}>
              <boxGeometry args={[0.35 + c * 0.4, 0.02, 0.25 + d * 0.3]} />
              <meshStandardMaterial color="#EAD8C8" roughness={0.9} transparent opacity={0.85} />
            </mesh>
          );
        })}
      {p.plug != null &&
        PORES.map(([x, z], i) => {
          const y = sy(x, z);
          const k = clamp(p.plug! * 1.4 - (i % 3) * 0.2);
          return (
            <group key={'pore' + i} position={[x, y, z]}>
              <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.55, 32]} />
                <meshStandardMaterial color="#3A1E14" roughness={0.9} />
              </mesh>
              {k > 0.02 &&
                [0, 1, 2, 3, 4].map((j) => (
                  <mesh key={j} position={[Math.cos(j * 1.3 + i) * 0.28 * (j ? 1 : 0), 0.18 + j * 0.05 + (1 - k) * 1.2, Math.sin(j * 1.3 + i) * 0.28 * (j ? 1 : 0)]} rotation={[j * 0.5, j * 0.9 + i, j * 0.3]} scale={k}>
                    <dodecahedronGeometry args={[0.32 - j * 0.03, 0]} />
                    <meshStandardMaterial color={j % 2 ? '#8E8A86' : '#A9A39C'} roughness={1} flatShading />
                  </mesh>
                ))}
              {(p.oil ?? 0) > 0 &&
                [0, 1, 2].map((j) => (
                  <mesh key={'o' + j} position={[Math.cos(j * 2.1 + i) * 0.45, 0.35 + j * 0.08, Math.sin(j * 2.1 + i) * 0.45]} scale={p.oil! * k}>
                    <sphereGeometry args={[0.16, 20, 20]} />
                    <meshPhysicalMaterial color="#F3C84B" transmission={0.5} roughness={0.05} clearcoat={1} thickness={0.3} />
                  </mesh>
                ))}
            </group>
          );
        })}
      {p.wave != null && (
        <group position={[lerp(-22, 4, p.wave), 0, 0]}>
          <mesh position={[0, 0.5, -2.5]} scale={[6, 1.1, 7]}>
            <sphereGeometry args={[1, 48, 32]} />
            <meshPhysicalMaterial color="#A8DCFF" transmission={0.85} roughness={0.03} thickness={1.2} ior={1.33} clearcoat={1} transparent opacity={0.85} />
          </mesh>
          {SPARK.map(([a, b, c], i) => (
            <mesh key={i} position={[(a - 0.5) * 12 + 2, 0.6 + c * 1.4, -2.5 + (b - 0.5) * 8]}>
              <sphereGeometry args={[0.05 + c * 0.05, 8, 8]} />
              <meshBasicMaterial color="#E8F6FF" />
            </mesh>
          ))}
        </group>
      )}
      {p.finger != null && (
        <group position={[p.finger, p.fingerY ?? 1.9, -2.3]} rotation={[-0.55, 0.1, -0.38]} scale={[0.62, 0.62, 0.52]}>
          <mesh geometry={fingerGeo()}>
            <meshPhysicalMaterial map={skinMap()} color="#F7D2BA" emissive="#5A2A1A" emissiveIntensity={0.15} bumpMap={printBump()} bumpScale={2.2} roughness={0.55} sheen={0.6} sheenColor="#FFD9C4" />
          </mesh>
          {/* nail plate + pale free edge + cuticle */}
          <mesh position={[0, 1.5, 1.0]} rotation={[-0.06, 0, 0]} scale={[0.82, 1.15, 0.22]}>
            <sphereGeometry args={[1, 32, 24]} />
            <meshPhysicalMaterial color="#F9D8D2" roughness={0.1} clearcoat={1} clearcoatRoughness={0.05} />
          </mesh>
          <mesh position={[0, 0.42, 0.95]} scale={[0.86, 0.22, 0.16]}>
            <sphereGeometry args={[1, 24, 12]} />
            <meshPhysicalMaterial color="#FFF6EE" roughness={0.3} clearcoat={0.6} />
          </mesh>
          <mesh position={[0, 2.72, 0.93]} rotation={[Math.PI / 2 - 0.1, 0, 0]} scale={[1, 1, 0.5]}>
            <torusGeometry args={[0.78, 0.07, 8, 32, Math.PI]} />
            <meshStandardMaterial color="#D99C84" roughness={0.8} />
          </mesh>
          {[4.0, 4.3, 4.55].map((y, i) => (
            <mesh key={i} position={[0, y, 0.55]} rotation={[Math.PI / 2 - 0.2, 0, 0]} scale={[1, 1, 0.5]}>
              <torusGeometry args={[1.12, 0.035, 6, 32, Math.PI]} />
              <meshStandardMaterial color="#C98E76" roughness={0.9} />
            </mesh>
          ))}
        </group>
      )}
      {p.tissue != null && (
        <mesh geometry={tissueGeo()} position={[-0.5, lerp(5, sy(-0.5, -2.2) + 0.9, p.tissue), -2.2]} rotation={[0.08, 0.2, 0.05]}>
          <meshPhysicalMaterial color="#F7FAFC" roughness={0.95} sheen={1} sheenColor="#DDEBFF" side={THREE.DoubleSide} transmission={0.15} thickness={0.2} />
        </mesh>
      )}
      {p.glass && (
        <group position={[2.8, sy(2.8, -4.0), -4.0]}>
          <mesh position={[0, 1.6, 0]}>
            <cylinderGeometry args={[1.15, 1.0, 3.2, 48, 1, true]} />
            <meshPhysicalMaterial color="#ffffff" transmission={1} roughness={0.04} thickness={0.15} ior={1.5} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 1.1, 0]}>
            <cylinderGeometry args={[1.05, 0.95, 2.1, 48]} />
            <meshPhysicalMaterial color="#BFE6FF" transmission={0.9} roughness={0.05} thickness={1.5} ior={1.33} />
          </mesh>
        </group>
      )}
      {p.drops != null &&
        DROPS.map(([a, b, c], i) => {
          const x = (a - 0.5) * 8;
          const z = bagZ(x) + (b - 0.5) * 3;
          const r = (0.18 + c * 0.28) * p.drops!;
          if (r < 0.01) return null;
          return (
            <mesh key={i} position={[x, sy(x, z) + r * 0.55, z]} scale={[1, 0.7, 1]}>
              <sphereGeometry args={[r, 24, 24]} />
              <meshPhysicalMaterial color="#DDF3FF" transmission={1} roughness={0.02} thickness={0.6} ior={1.33} clearcoat={1} />
            </mesh>
          );
        })}
      {p.gel != null && (
        <group position={[lerp(-17, 0, p.gel), 0, 0]}>
          <mesh geometry={gelGeo()} position={[0, sy(0, -2.6) + 0.35, -3.7]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.85, 0.85, 0.85]}>
            <meshPhysicalMaterial color="#F4C350" transmission={0.55} roughness={0.08} thickness={0.6} ior={1.4} clearcoat={1} clearcoatRoughness={0.05} attenuationColor="#E8A820" attenuationDistance={1.2} />
          </mesh>
          {SPARK.map(([a, b, c], i) => (
            <mesh key={i} position={[(a - 0.5) * 9, sy(0, -2.6) + 0.7 + c * 0.2, -2.6 + (b - 0.5) * 2.2]}>
              <sphereGeometry args={[0.04 + c * 0.04, 8, 8]} />
              <meshBasicMaterial color="#FFF6C8" />
            </mesh>
          ))}
        </group>
      )}
      {vapor > 0 &&
        VAPOR.map(([a, b, c, d], i) => {
          const u = (t * (0.18 + c * 0.2) + d) % 1;
          const x = (a - 0.5) * 12;
          const z = p.slab ? (b - 0.5) * 3 : bagZ(x) + (b - 0.5) * 4;
          return (
            <mesh key={i} position={[x + Math.sin(t * 2 + i) * 0.2, sy(x, z) + 0.2 + u * 4.5, z]}>
              <sphereGeometry args={[0.1 + c * 0.16, 12, 12]} />
              <meshBasicMaterial color="#BFE6FF" transparent opacity={vapor * 0.7 * Math.sin(u * Math.PI)} />
            </mesh>
          );
        })}
      {sparkle > 0 &&
        SPARK.map(([a, b, c, d], i) => {
          const x = (a - 0.5) * 12;
          const z = bagZ(x) + (b - 0.5) * 5;
          const tw = Math.max(0, Math.sin(t * (3 + c * 4) + d * 6));
          return (
            <mesh key={i} position={[x, sy(x, z) + 0.1, z]} scale={tw * sparkle}>
              <sphereGeometry args={[0.07, 8, 8]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
          );
        })}
      {p.slab && (
        <group position={[0, 0, 0]}>
          <mesh position={[0, -0.12, 0]}>
            <boxGeometry args={[12, 0.24, 5]} />
            <meshPhysicalMaterial map={skinMap()} bumpMap={skinBump()} bumpScale={2} color="#FFE2CC" roughness={0.45} sheen={0.6} sheenColor="#FFD9C4" />
          </mesh>
          <mesh position={[0, -1.2, 0]}>
            <boxGeometry args={[12, 1.9, 5]} />
            <meshPhysicalMaterial color="#D97E76" roughness={0.6} />
          </mesh>
          <mesh position={[0, -3.3, 0]}>
            <boxGeometry args={[12, 2.3, 5]} />
            <meshPhysicalMaterial color="#F0CF7E" roughness={0.5} clearcoat={0.4} />
          </mesh>
          {[-3, -0.5, 2.5].map((x, i) => (
            <mesh key={i} position={[x, -1.3, 2.52]} rotation={[0, 0, Math.PI / 2 + i * 0.3]}>
              <torusGeometry args={[0.35 + i * 0.1, 0.05, 8, 24, Math.PI * 1.2]} />
              <meshStandardMaterial color="#B3202E" />
            </mesh>
          ))}
          {/* ±0.5 MM bracket on the thin top layer */}
          <mesh position={[-6.3, -0.12, 2.5]}>
            <boxGeometry args={[0.08, 0.5, 0.08]} />
            <meshBasicMaterial color="#FFD23F" />
          </mesh>
          <mesh position={[-6.05, 0.13, 2.5]}>
            <boxGeometry args={[0.5, 0.06, 0.06]} />
            <meshBasicMaterial color="#FFD23F" />
          </mesh>
          <mesh position={[-6.05, -0.37, 2.5]}>
            <boxGeometry args={[0.5, 0.06, 0.06]} />
            <meshBasicMaterial color="#FFD23F" />
          </mesh>
        </group>
      )}
      {p.pillow && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[30, 20, 8, 8]} />
          <meshPhysicalMaterial color="#3B4A7A" bumpMap={quiltBump()} bumpScale={2} roughness={0.85} sheen={1} sheenColor="#8FA2E0" />
        </mesh>
      )}
      {p.vil && (
        <group position={p.vil.p} rotation={p.vil.rot ?? [0, 0, 0]} scale={p.vil.s ?? 1}>
          <VilMesh t={p.vil.t} mood={p.vil.mood} pose={p.vil.pose} bag={p.vil.bag} lit={false} />
        </group>
      )}
    </ThreeCanvas>
  );
};
