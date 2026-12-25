// anat8 — soft clay-style 3D anatomy for the nipple explainer: cut-away breast (half shell + cut face),
// fat lobules, milk ducts + lobules, smooth-muscle rings, Montgomery glands, plus props
// (shower head, snowflakes, feather, arrows, baby, brain, signal, hearts, milk drops, shape grid).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useFrame, useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const ss = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
export const nz = (v: number) => Math.max(1e-3, v); // never scale to 0 (NaN normals → black frame through bloom)
export const rr = (i: number) => {
  const x = Math.sin(i * 51.3 + 7.1) * 43758.5453;
  return x - Math.floor(x);
};
const useEnv = () => {
  const {gl} = useThree();
  return useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const e = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    return e;
  }, [gl]);
};
const soft = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.4, 'rgba(255,255,255,0.35)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
};

/* ---------- background: vertical gradient, new topic colour revealed by a growing circle ---------- */
export const BgGrad: React.FC<{from: [string, string]; to: [string, string]; k: number; cx?: number; cy?: number}> = ({from, to, k, cx = 0.5, cy = 0.45}) => {
  const {scene} = useThree();
  const W = 216,
    H = 384;
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const x = new THREE.CanvasTexture(c);
    x.colorSpace = THREE.SRGBColorSpace;
    return x;
  }, []);
  const g = (tex.image as HTMLCanvasElement).getContext('2d')!;
  const fill = (c: [string, string]) => {
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, c[0]);
    gr.addColorStop(1, c[1]);
    g.fillStyle = gr;
  };
  fill(from);
  g.fillRect(0, 0, W, H);
  if (k > 0) {
    const R = Math.hypot(W, H) * k;
    // soft leading ring
    g.beginPath();
    g.arc(W * cx, H * cy, R * 1.04 + 2, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.fill();
    g.beginPath();
    g.arc(W * cx, H * cy, R, 0, Math.PI * 2);
    fill(to);
    g.fill();
  }
  tex.needsUpdate = true;
  scene.background = tex;
  return null;
};

/* ---------- confetti burst (clay balls + stars) ---------- */
export const Burst: React.FC<{t: number; at: number; p: [number, number, number]; n?: number; spread?: number; cols?: string[]}> = ({t, at, p, n = 18, spread = 2.6, cols = ['#FFD84A', '#FF7FAE', '#7FD6C8', '#9C7BE6', '#FFFFFF']}) => {
  const u = (t - at) / 0.9;
  if (u <= 0 || u >= 1) return null;
  const e = 1 - Math.pow(1 - u, 3);
  return (
    <group position={p}>
      {Array.from({length: n}, (_, i) => {
        const a = (i / n) * Math.PI * 2 + rr(i + at) * 0.4;
        const d = spread * (0.6 + rr(i + 9 + at) * 0.5) * e;
        const sc = nz(0.09 * (1 - u) * (0.7 + rr(i + 3) * 0.6));
        return (
          <mesh key={i} position={[Math.cos(a) * d, Math.sin(a) * d - u * u * 0.6, rr(i + 5) * 0.6]} scale={sc} rotation={[u * 6 + i, u * 4, 0]}>
            {i % 3 === 0 ? <octahedronGeometry args={[1.3, 0]} /> : <sphereGeometry args={[1, 10, 8]} />}
            <meshPhysicalMaterial color={cols[i % cols.length]} roughness={0.35} clearcoat={0.7} emissive={cols[i % cols.length]} emissiveIntensity={0.15} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ---------- profile of the breast surface (r, y), nipple on +y ---------- */
export const A = 2.2; // areola height
export type Shape = {e?: number; inv?: number; flat?: number};
export const profile = ({e = 1, inv = 0, flat = 0}: Shape): [number, number][] => {
  const nr = 0.62 * (1 - 0.18 * (e - 1) / 0.4) * (1 - 0.1 * flat);
  const H = (1.0 * e - 0.55 * flat) * (1 - inv) + -0.35 * inv;
  const base: [number, number][] = [
    [0, A + H],
    [nr * 0.5, A + H - 0.03 * Math.sign(H || 1)],
    [nr * 0.82, A + H - 0.16 * (1 - inv)],
    [nr * 0.97, A + H * 0.62],
    [nr, A + 0.22 * (1 - inv) + 0.05 * inv],
    [nr + 0.08, A + 0.04],
    [0.88, A - 0.02],
    [1.3, A - 0.12],
    [1.8, A - 0.35],
    [2.5, A - 0.85],
    [3.2, A - 1.6],
    [3.8, A - 2.6],
    [4.2, A - 3.8],
    [4.35, A - 5.2],
  ];
  return base;
};
export const yAt = (prof: [number, number][], r: number) => {
  for (let i = 0; i < prof.length - 1; i++) {
    const [r0, y0] = prof[i],
      [r1, y1] = prof[i + 1];
    if (r >= r0 && r <= r1) return y0 + ((y1 - y0) * (r - r0)) / Math.max(1e-4, r1 - r0);
  }
  return prof[prof.length - 1][1];
};
const smooth = (prof: [number, number][]) => new THREE.SplineCurve(prof.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(90);

const SKIN = '#EBA08F',
  SKIN_IN = '#F1B2A2',
  RIM = '#9A4E40';

/* ---------- the cut-away breast ---------- */
export type AnatProps = {
  t: number;
  shape?: Shape;
  pores?: number; // 0 = one hole, 1 = many
  ducts?: number; // draw progress
  glow?: number; // ducts glow yellow
  rings?: number;
  bumps?: number;
  glands?: number;
  oil?: number;
  blood?: number;
  milk?: number;
};
export const Anatomy: React.FC<AnatProps> = ({t, shape = {}, pores = 0, ducts = 0, glow = 0, rings = 0, bumps = 0, glands = 0, oil = 0, blood = 0, milk = 0}) => {
  const env = useEnv();
  const q = (v: number) => Math.round(v * 40) / 40;
  const sh = {e: q(shape.e ?? 1), inv: q(shape.inv ?? 0), flat: q(shape.flat ?? 0)};
  const prof = useMemo(() => profile(sh), [sh.e, sh.inv, sh.flat]);
  const geo = useMemo(() => {
    const pts = smooth(prof);
    const shell = new THREE.LatheGeometry(pts, 72, Math.PI / 2, Math.PI);
    // rim tube along the cut
    const rim = new THREE.CatmullRomCurve3([...[...pts].reverse().map((p) => new THREE.Vector3(-p.x, p.y, 0.02)), ...pts.slice(1).map((p) => new THREE.Vector3(p.x, p.y, 0.02))]);
    const rimGeo = new THREE.TubeGeometry(rim, 300, 0.055, 10);
    // cut face of nipple + sub-areolar tissue (salmon)
    const capPts = pts.filter((p) => p.x <= 1.55);
    const s = new THREE.Shape();
    [...capPts].reverse().forEach((p, i) => (i === 0 ? s.moveTo(-p.x, p.y) : s.lineTo(-p.x, p.y)));
    capPts.slice(1).forEach((p) => s.lineTo(p.x, p.y));
    const last = capPts[capPts.length - 1];
    s.quadraticCurveTo(0.9, A - 1.25, 0, A - 1.3);
    s.quadraticCurveTo(-0.9, A - 1.25, -last.x, last.y);
    const cap = new THREE.ExtrudeGeometry(s, {depth: 0.2, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3, curveSegments: 24});
    cap.translate(0, 0, -0.26);
    return {shell, rimGeo, cap};
  }, [prof]);

  // fat lobules (instanced, two layers)
  const fat = useMemo(() => {
    const list: {x: number; y: number; z: number; r: number; c: number}[] = [];
    const p0 = profile({});
    for (let layer = 0; layer < 2; layer++)
      for (let j = 0; j < 22; j++)
        for (let i = 0; i < 24; i++) {
          const x = -4.4 + i * 0.4 + (j % 2) * 0.2 + layer * 0.2,
            y = -3.0 + j * 0.34 + layer * 0.17;
          const top = yAt(p0, Math.abs(x)) - 0.24;
          if (y > top) continue;
          const inCap = Math.abs(x) < 1.55 && y > A - 1.3 + 0.55 * Math.pow(Math.abs(x) / 1.55, 2) - 0.12;
          if (inCap) continue;
          const id = layer * 1000 + j * 30 + i;
          list.push({x: x + (rr(id) - 0.5) * 0.06, y: y + (rr(id + 1) - 0.5) * 0.05, z: layer === 0 ? -0.12 : -0.42, r: 0.2 + rr(id + 2) * 0.05, c: rr(id + 3)});
        }
    return list;
  }, []);
  const fatRef = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => {
    const m = fatRef.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const c1 = new THREE.Color('#F7C64B'),
      c2 = new THREE.Color('#E7A12C');
    fat.forEach((f, i) => {
      o.position.set(f.x, f.y, f.z);
      o.scale.setScalar(f.r);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, c1.clone().lerp(c2, f.c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [fat]);

  // milk ducts: 9 tubes from pores to lobule clusters
  const tipY = prof[0][1];
  const DUCTS = 9;
  const ductData = useMemo(() => {
    return Array.from({length: DUCTS}, (_, i) => {
      const u = i / (DUCTS - 1) - 0.5; // -0.5..0.5
      const px = u * 0.62;
      const cx = u * 4.2,
        cy = 0.3 + Math.abs(u) * 1.0 + (rr(i + 40) - 0.5) * 0.2;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(px, tipY - 0.06, 0.12),
        new THREE.Vector3(px * 0.95, (tipY + A) / 2, 0.12),
        new THREE.Vector3(px * 1.4, A - 0.2, 0.12),
        new THREE.Vector3(cx * 0.45, A - 1.1, 0.12),
        new THREE.Vector3(cx * 0.85, cy + 0.5, 0.1),
        new THREE.Vector3(cx, cy, 0.1),
      ]);
      return {curve, cx, cy, geo: new THREE.TubeGeometry(curve, 90, 0.045, 8)};
    });
  }, [tipY]);
  const dk = Math.round(ss(0.12, 1, ducts) * 90);
  ductData.forEach((d) => d.geo.setDrawRange(0, Math.min(90, dk) * 8 * 6));
  const ductCol = new THREE.Color('#F09AA4').lerp(new THREE.Color('#FFD13F'), glow);
  const halo = useMemo(soft, []);

  // ring radius at height y inside the nipple
  const nrAt = (y: number) => {
    for (let i = 0; i < 5; i++) if (prof[i + 1][1] <= y) return prof[i][0] + ((prof[i + 1][0] - prof[i][0]) * (prof[i][1] - y)) / (prof[i][1] - prof[i + 1][1] || 1);
    return prof[4][0];
  };
  const NR = 6;
  return (
    <group>
      <mesh geometry={geo.shell}>
        <meshPhysicalMaterial color={SKIN_IN} roughness={0.55} sheen={0.6} sheenColor="#FFD8CF" side={THREE.DoubleSide} envMap={env} envMapIntensity={0.25} />
      </mesh>
      <mesh geometry={geo.rimGeo}>
        <meshPhysicalMaterial color={RIM} roughness={0.5} clearcoat={0.3} envMap={env} envMapIntensity={0.2} />
      </mesh>
      <mesh geometry={geo.cap}>
        <meshPhysicalMaterial color={SKIN} roughness={0.55} sheen={0.7} sheenColor="#FFD6CC" envMap={env} envMapIntensity={0.25} />
      </mesh>
      <instancedMesh ref={fatRef} args={[undefined, undefined, fat.length]}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshPhysicalMaterial roughness={0.42} clearcoat={0.4} clearcoatRoughness={0.3} sheen={0.4} sheenColor="#FFF0B0" envMap={env} envMapIntensity={0.3} />
      </instancedMesh>
      {/* pores along the top outline (in front of the rim) */}
      {Array.from({length: 9}, (_, i) => {
        const one = i === 4;
        const k = one ? 1 : ss(0, 0.25, pores - Math.abs(i - 4) * 0.06);
        if (k <= 0) return null;
        const x = (i / 8 - 0.5) * 0.78;
        const y = yAt(prof, Math.abs(x)) + 0.005;
        const big = one && pores < 0.3;
        return (
          <group key={i} position={[x, y, 0.08]} scale={k}>
            <mesh scale={big ? 0.11 : 0.055}>
              <sphereGeometry args={[1, 14, 10]} />
              <meshStandardMaterial color="#FFF1E8" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.03]} scale={big ? 0.07 : 0.033}>
              <sphereGeometry args={[1, 12, 8]} />
              <meshStandardMaterial color="#3A140E" roughness={0.6} />
            </mesh>
          </group>
        );
      })}
      {/* milk lobules (grape clusters) */}
      {ductData.map((d, i) =>
        Array.from({length: 7}, (_, j) => {
          const k = ss(0, 0.12, ducts - 0.02 - Math.abs(i - 4) * 0.025 - j * 0.008);
          if (k <= 0) return null;
          const a = (j / 7) * Math.PI * 2;
          const pulse = 1 + 0.06 * Math.sin(t * 5 + i + j);
          return (
            <mesh key={`${i}-${j}`} position={[d.cx + Math.cos(a) * 0.2 * (j ? 1 : 0), d.cy + Math.sin(a) * 0.18 * (j ? 1 : 0), 0.16]} scale={nz(0.15 * k * pulse)}>
              <sphereGeometry args={[1, 14, 10]} />
              <meshPhysicalMaterial color={new THREE.Color('#EE8DA0').lerp(new THREE.Color('#FFE07A'), glow * 0.7)} roughness={0.35} clearcoat={0.6} sheen={0.5} emissive="#FFC23A" emissiveIntensity={glow * 0.35} envMap={env} envMapIntensity={0.3} />
            </mesh>
          );
        }),
      )}
      {ducts > 0 &&
        ductData.map((d, i) => (
          <mesh key={`d${i}`} geometry={d.geo}>
            <meshPhysicalMaterial color={ductCol} roughness={0.35} clearcoat={0.7} emissive="#FFC23A" emissiveIntensity={glow * 0.22} envMap={env} envMapIntensity={0.3} />
          </mesh>
        ))}
      {/* milk droplets travelling down→up the ducts when it flows */}
      {milk > 0 &&
        ductData.map((d, i) =>
          [0, 1, 2].map((j) => {
            const u = 1 - ((t * 0.55 + j / 3 + rr(i) * 0.3) % 1);
            const p = d.curve.getPoint(u);
            return (
              <mesh key={`m${i}-${j}`} position={[p.x, p.y, p.z + 0.04]} scale={nz(0.06 * milk)}>
                <sphereGeometry args={[1, 10, 8]} />
                <meshBasicMaterial color="#FFFDF2" toneMapped={false} />
              </mesh>
            );
          }),
        )}
      {glow > 0 && (
        <sprite position={[0, A - 0.6, 0.4]} scale={[5.5, 5.5, 1]}>
          <spriteMaterial map={halo} color="#FFD84A" transparent opacity={glow * 0.1} depthWrite={false} toneMapped={false} />
        </sprite>
      )}
      {/* smooth-muscle rings (flattened tori across the nipple) */}
      {rings > 0 &&
        Array.from({length: NR}, (_, i) => {
          const y = A + 0.12 + ((tipY - 0.2 - (A + 0.12)) * i) / (NR - 1);
          const k = ss(0, 0.2, rings - i * 0.07);
          if (k <= 0) return null;
          const r = nrAt(y) * 0.9;
          return (
            <mesh key={`r${i}`} position={[0, y, 0.0]} rotation={[Math.PI / 2, 0, 0]} scale={[r * k, r * k, 1]}>
              <torusGeometry args={[1, 0.032 / Math.max(0.3, r), 10, 48]} />
              <meshPhysicalMaterial color="#D8344A" roughness={0.4} clearcoat={0.6} envMap={env} envMapIntensity={0.3} />
            </mesh>
          );
        })}
      {rings > 0 &&
        [-1, 1].map((sd) =>
          [0, 1, 2].map((j) => (
            <mesh key={`m${sd}${j}`} position={[sd * (1.25 + j * 0.05), A - 0.32 - j * 0.16, 0.1]} rotation={[0, 0, sd * (0.32 + j * 0.03)]} scale={[nz(ss(0, 0.3, rings - 0.4)), 1, 1]}>
              <capsuleGeometry args={[0.04, 1.0, 6, 10]} />
              <meshPhysicalMaterial color="#D8344A" roughness={0.4} clearcoat={0.6} />
            </mesh>
          )),
        )}
      {/* Montgomery bumps on the areola + glands underneath */}
      {bumps > 0 &&
        [0.98, 1.22, 1.46].flatMap((r, i) =>
          [0, 0.35, 0.7].map((ph, j) => {
            const phi = Math.PI / 2 + ph;
            const y = yAt(prof, r);
            const k = ss(0, 0.25, bumps - (i + j) * 0.06);
            return (
              <mesh key={`b${i}${j}`} position={[Math.sin(phi) * r, y + 0.02, Math.cos(phi) * r]} scale={[nz(0.11 * k), nz(0.08 * k), nz(0.11 * k)]}>
                <sphereGeometry args={[1, 16, 12]} />
                <meshPhysicalMaterial color="#D9897A" roughness={0.45} sheen={0.6} envMap={env} envMapIntensity={0.25} />
              </mesh>
            );
          }),
        )}
      {glands > 0 &&
        [0.98, 1.22, 1.46].map((r, i) => {
          const y = yAt(prof, r);
          const k = ss(0, 0.3, glands - i * 0.12);
          return (
            <group key={`g${i}`} position={[r, y - 0.42, 0.16]} scale={nz(k)}>
              {Array.from({length: 7}, (_, j) => {
                const a = (j / 7) * Math.PI * 2;
                return (
                  <mesh key={j} position={[Math.cos(a) * 0.1 * (j ? 1 : 0), Math.sin(a) * 0.09 * (j ? 1 : 0) - 0.05, 0]} scale={0.075}>
                    <sphereGeometry args={[1, 12, 10]} />
                    <meshPhysicalMaterial color="#F5B83A" roughness={0.35} clearcoat={0.8} emissive="#FFB020" emissiveIntensity={0.15 + oil * 0.3} envMap={env} envMapIntensity={0.3} />
                  </mesh>
                );
              })}
              <mesh position={[0, 0.2, 0]}>
                <cylinderGeometry args={[0.025, 0.03, 0.36, 8]} />
                <meshPhysicalMaterial color="#F5B83A" roughness={0.35} clearcoat={0.8} />
              </mesh>
            </group>
          );
        })}
      {/* protective oil sheen over the areola */}
      {oil > 0 && (
        <mesh position={[0, 0, 0]}>
          <latheGeometry args={[smooth(prof).filter((p) => p.x > 0.75 && p.x < 1.75).map((p) => new THREE.Vector2(p.x, p.y + 0.06)), 48, Math.PI / 2, Math.PI]} />
          <meshPhysicalMaterial color="#FFE7A0" roughness={0.1} clearcoat={1} transparent opacity={0.35 * oil} side={THREE.DoubleSide} envMap={env} envMapIntensity={0.6} />
        </mesh>
      )}
      {/* blood drop forming at the tip */}
      {blood > 0 && (
        <mesh position={[0.08, tipY + 0.06 + 0.12 * blood, 0.05]} scale={[nz(0.13 * blood), nz(0.17 * blood), nz(0.13 * blood)]}>
          <sphereGeometry args={[1, 20, 16]} />
          <meshPhysicalMaterial color="#C8102E" roughness={0.08} clearcoat={1} envMap={env} envMapIntensity={0.6} />
        </mesh>
      )}
    </group>
  );
};

/* ---------- shower head with water ---------- */
export const Shower: React.FC<{t: number; water: number}> = ({t, water}) => {
  const env = useEnv();
  return (
    <group rotation={[0.25, 0, -0.15]}>
      <mesh position={[0, 1.3, 0]}>
        <cylinderGeometry args={[0.16, 0.18, 2.2, 24]} />
        <meshPhysicalMaterial color="#C9D0D8" metalness={1} roughness={0.18} envMap={env} envMapIntensity={1} />
      </mesh>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.25, 1.25, 0.5, 48]} />
        <meshPhysicalMaterial color="#D5DBE2" metalness={1} roughness={0.15} envMap={env} envMapIntensity={1} />
      </mesh>
      <mesh position={[0, -0.12, 0]}>
        <cylinderGeometry args={[1.25, 1.25, 0.08, 48]} />
        <meshPhysicalMaterial color="#5C6670" metalness={0.6} roughness={0.35} envMap={env} envMapIntensity={0.6} />
      </mesh>
      {Array.from({length: 19}, (_, i) => {
        const ring = i === 0 ? 0 : i < 7 ? 0.45 : 0.9;
        const n = i === 0 ? 1 : i < 7 ? 6 : 12;
        const a = ((i < 7 ? i - 1 : i - 7) / n) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * ring, -0.17, Math.sin(a) * ring]} scale={[0.06, 0.03, 0.06]}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color="#1E2328" />
          </mesh>
        );
      })}
      {water > 0 &&
        Array.from({length: 60}, (_, i) => {
          const ring = rr(i) < 0.3 ? 0.45 : 0.9;
          const a = rr(i + 1) * Math.PI * 2;
          const u = (t * 2.2 + rr(i + 2)) % 1;
          return (
            <mesh key={`w${i}`} position={[Math.cos(a) * ring * (1 + u * 0.4), -0.3 - u * 3.2, Math.sin(a) * ring * (1 + u * 0.4)]} scale={[1, 1, 1]}>
              <cylinderGeometry args={[0.045, 0.045, 0.5, 6]} />
              <meshBasicMaterial color="#4FB0E8" transparent opacity={water * 0.95 * (1 - u * 0.5)} />
            </mesh>
          );
        })}
    </group>
  );
};

/* ---------- snowflakes, feather, squeeze arrows ---------- */
export const Snow: React.FC<{t: number; k: number}> = ({t, k}) => (
  <>
    {Array.from({length: 26}, (_, i) => {
      const u = (t * 0.18 + rr(i)) % 1;
      return (
        <group key={i} position={[(rr(i + 1) - 0.5) * 7, 6.2 - u * 6.5, -0.5 + rr(i + 2) * 2]} rotation={[0.4, t * 0.8 + i, t * 0.5]} scale={nz((0.14 + rr(i + 3) * 0.14) * k)}>
          {[0, 1, 2].map((j) => (
            <mesh key={j} rotation={[0, 0, (j * Math.PI) / 3]}>
              <boxGeometry args={[0.16, 2, 0.12]} />
              <meshPhysicalMaterial color="#DDF2FF" roughness={0.2} clearcoat={1} emissive="#9FD8FF" emissiveIntensity={0.2} />
            </mesh>
          ))}
        </group>
      );
    })}
  </>
);
export const Feather: React.FC<{t: number; k: number; p: [number, number, number]}> = ({t, k, p}) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -1);
    s.bezierCurveTo(0.45, -0.5, 0.42, 0.6, 0, 1.1);
    s.bezierCurveTo(-0.42, 0.6, -0.45, -0.5, 0, -1);
    return new THREE.ExtrudeGeometry(s, {depth: 0.04, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3});
  }, []);
  return (
    <group position={p} rotation={[0, 0, 0.6 + Math.sin(t * 3) * 0.25]} scale={nz(k)}>
      <mesh geometry={geo}>
        <meshPhysicalMaterial color="#9C7BE6" roughness={0.45} sheen={1} sheenColor="#E6DAFF" />
      </mesh>
      <mesh position={[0, -0.6, 0.06]}>
        <cylinderGeometry args={[0.025, 0.025, 1.6, 8]} />
        <meshStandardMaterial color="#F4F0FF" />
      </mesh>
    </group>
  );
};
export const Arrow3: React.FC<{p: [number, number, number]; dir: 1 | -1; k: number}> = ({p, dir, k}) => (
  <group position={p} rotation={[0, 0, dir === 1 ? -Math.PI / 2 : Math.PI / 2]} scale={nz(k)}>
    <mesh position={[0, -0.25, 0]}>
      <cylinderGeometry args={[0.09, 0.09, 0.6, 16]} />
      <meshPhysicalMaterial color="#E64A6A" roughness={0.35} clearcoat={0.8} />
    </mesh>
    <mesh position={[0, 0.17, 0]}>
      <coneGeometry args={[0.24, 0.34, 20]} />
      <meshPhysicalMaterial color="#E64A6A" roughness={0.35} clearcoat={0.8} />
    </mesh>
  </group>
);

/* ---------- baby (clay head) ---------- */
export const Baby: React.FC<{t: number; awake: number; mouth: number; smile?: number}> = ({t, awake, mouth, smile = 0}) => {
  const env = useEnv();
  const skin = <meshPhysicalMaterial color="#F2BE97" roughness={0.5} sheen={0.8} sheenColor="#FFE0C8" envMap={env} envMapIntensity={0.3} />;
  const blink = awake > 0.5 && (t % 3.1) < 0.12 ? 0.15 : 1;
  return (
    <group rotation={[0, -0.25, Math.sin(t * 1.3) * 0.05]}>
      <mesh>
        <sphereGeometry args={[1, 40, 30]} />
        {skin}
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.98, 0, 0]} scale={[0.18, 0.26, 0.16]}>
          <sphereGeometry args={[1, 16, 12]} />
          {skin}
        </mesh>
      ))}
      <mesh position={[0.05, 0.98, 0.1]} rotation={[0, 0, 0.6]}>
        <torusGeometry args={[0.16, 0.05, 10, 24, Math.PI * 1.4]} />
        <meshPhysicalMaterial color="#7A4A2A" roughness={0.6} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={`e${s}`} position={[s * 0.33, 0.1, 0.9]}>
          {awake < 0.5 ? (
            <mesh rotation={[0, 0, Math.PI]} scale={[1, 0.7, 1]}>
              <torusGeometry args={[0.11, 0.025, 8, 20, Math.PI]} />
              <meshStandardMaterial color="#3A2018" />
            </mesh>
          ) : (
            <group scale={[1, blink, 1]}>
              <mesh scale={[0.1, 0.13, 0.06]}>
                <sphereGeometry args={[1, 16, 12]} />
                <meshPhysicalMaterial color="#2A1A14" roughness={0.1} clearcoat={1} />
              </mesh>
              <mesh position={[0.03, 0.04, 0.05]} scale={0.03}>
                <sphereGeometry args={[1, 8, 6]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
            </group>
          )}
        </group>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={`c${s}`} position={[s * 0.55, -0.18, 0.8]} scale={[0.16, 0.09, 0.05]}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshStandardMaterial color="#F28A8A" transparent opacity={0.7} />
        </mesh>
      ))}
      <mesh position={[0, -0.05, 0.99]} scale={0.07}>
        <sphereGeometry args={[1, 10, 8]} />
        {skin}
      </mesh>
      {smile > 0.5 ? (
        <mesh position={[0, -0.36, 0.92]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.16, 0.035, 8, 20, Math.PI]} />
          <meshStandardMaterial color="#7A2A2A" />
        </mesh>
      ) : (
        <mesh position={[0, -0.38, 0.93]} scale={[0.1 + 0.04 * mouth, 0.04 + 0.1 * mouth, 0.05]}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshStandardMaterial color="#7A2A2A" />
        </mesh>
      )}
    </group>
  );
};

/* ---------- brain (clay, folded surface, face) ---------- */
export const Brain: React.FC<{t: number; glow: number; happy: number; doctor?: number}> = ({t, glow, happy, doctor = 0}) => {
  const env = useEnv();
  const halo = useMemo(soft, []);
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 96, 72);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i));
      const f = 0.045 * Math.sin(v.x * 11 + Math.sin(v.y * 7) * 2.2) * Math.cos(v.y * 9 + v.z * 5) + 0.03 * Math.sin(v.z * 13 + v.x * 4);
      const fiss = -0.08 * Math.exp(-Math.pow(v.x / 0.07, 2)) * Math.max(0, v.y + 0.3);
      v.multiplyScalar(1 + f + fiss);
      p.setXYZ(i, v.x * 1.22, v.y * 0.92, v.z * 0.95);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const bob = Math.sin(t * 2) * 0.05;
  return (
    <group position={[0, bob, 0]}>
      <mesh geometry={geo}>
        <meshPhysicalMaterial color="#F6A6BC" roughness={0.38} clearcoat={0.5} clearcoatRoughness={0.3} sheen={0.6} sheenColor="#FFD6E2" emissive="#FF7FAA" emissiveIntensity={glow * 0.45} envMap={env} envMapIntensity={0.3} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.36, -0.02, 0.9]} scale={[0.09, 0.12 * (happy > 0.5 ? 0.4 : 1), 0.05]}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshPhysicalMaterial color="#2A1420" roughness={0.1} clearcoat={1} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={`b${s}`} position={[s * 0.62, -0.22, 0.75]} scale={[0.15, 0.08, 0.05]}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshStandardMaterial color="#F0607E" transparent opacity={0.7} />
        </mesh>
      ))}
      <mesh position={[0, -0.28, 0.9]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.14 + happy * 0.04, 0.03, 8, 20, Math.PI]} />
        <meshStandardMaterial color="#7A1F3A" />
      </mesh>
      {doctor > 0 && (
        <group scale={nz(doctor)}>
          {/* headband */}
          <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2 - 0.12, 0, 0]} scale={[1.22, 0.96, 1]}>
            <torusGeometry args={[1.0, 0.07, 12, 64]} />
            <meshPhysicalMaterial color="#F4F6FA" roughness={0.4} clearcoat={0.5} envMap={env} envMapIntensity={0.3} />
          </mesh>
          {/* head mirror */}
          <group position={[0, 0.62, 0.98]} rotation={[-0.35, 0, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.36, 0.36, 0.08, 40]} />
              <meshPhysicalMaterial color="#CFD6DE" metalness={0.9} roughness={0.25} envMap={env} envMapIntensity={0.8} />
            </mesh>
            <mesh position={[0, 0, 0.045]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.3, 0.3, 0.02, 40]} />
              <meshPhysicalMaterial color="#EAF4FF" metalness={1} roughness={0.08} envMap={env} envMapIntensity={1} />
            </mesh>
            <mesh position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.07, 0.07, 0.03, 20]} />
              <meshStandardMaterial color="#3A4450" />
            </mesh>
          </group>
          {/* stethoscope hanging below */}
          <mesh position={[0, -0.8, 0.55]} rotation={[0.3, 0, Math.PI]}>
            <torusGeometry args={[0.6, 0.05, 10, 40, Math.PI]} />
            <meshPhysicalMaterial color="#3C8DDC" roughness={0.35} clearcoat={0.7} />
          </mesh>
          <mesh position={[0, -1.42, 0.78]} rotation={[Math.PI / 2 + 0.3, 0, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.08, 28]} />
            <meshPhysicalMaterial color="#C9D0D8" metalness={1} roughness={0.2} envMap={env} envMapIntensity={1} />
          </mesh>

        </group>
      )}
      {glow > 0 && (
        <sprite scale={[4.4, 4.4, 1]} position={[0, 0, -0.3]}>
          <spriteMaterial map={halo} color="#FF9CC4" transparent opacity={glow * 0.55} depthWrite={false} toneMapped={false} />
        </sprite>
      )}
    </group>
  );
};

/* ---------- signal along a dotted path ---------- */
export const Signal: React.FC<{from: THREE.Vector3; to: THREE.Vector3; k: number; dots: number}> = ({from, to, k, dots}) => {
  const halo = useMemo(soft, []);
  const curve = useMemo(() => {
    const mid = from.clone().lerp(to, 0.5).add(new THREE.Vector3(-1.4, 0.2, 0));
    return new THREE.QuadraticBezierCurve3(from, mid, to);
  }, [from, to]);
  const N = 26;
  const p = curve.getPoint(Math.min(1, k));
  return (
    <>
      {Array.from({length: N}, (_, i) => {
        const u = i / (N - 1);
        if (u > dots) return null;
        const q = curve.getPoint(u);
        return (
          <mesh key={i} position={q} scale={0.035}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshBasicMaterial color="#F6E9FF" transparent opacity={0.8} />
          </mesh>
        );
      })}
      {k > 0 && k < 1 && (
        <group position={p}>
          <mesh scale={0.11}>
            <sphereGeometry args={[1, 14, 10]} />
            <meshBasicMaterial color="#FFF3A0" toneMapped={false} />
          </mesh>
          <sprite scale={[0.9, 0.9, 1]}>
            <spriteMaterial map={halo} color="#FFE45A" transparent opacity={0.9} depthWrite={false} toneMapped={false} />
          </sprite>
        </group>
      )}
    </>
  );
};

/* ---------- hearts (hormone) + milk droplets arc ---------- */
export const Hearts: React.FC<{t: number; t0: number; from: THREE.Vector3; to: THREE.Vector3; n?: number}> = ({t, t0, from, to, n = 7}) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.35);
    s.bezierCurveTo(-0.6, 0.05, -0.35, 0.55, 0, 0.25);
    s.bezierCurveTo(0.35, 0.55, 0.6, 0.05, 0, -0.35);
    return new THREE.ExtrudeGeometry(s, {depth: 0.12, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3});
  }, []);
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const u = ((t - t0) * 0.45 + i / n) % 1;
        if (t < t0 + (i / n) * 0.5) return null;
        const p = from.clone().lerp(to, u).add(new THREE.Vector3(Math.sin(u * 6 + i) * 0.25, 0, 0));
        return (
          <mesh key={i} geometry={geo} position={p} scale={nz(0.32 * Math.sin(u * Math.PI))} rotation={[0, Math.sin(t * 2 + i) * 0.5, 0]}>
            <meshPhysicalMaterial color="#FF7FAE" roughness={0.3} clearcoat={1} emissive="#FF5C9A" emissiveIntensity={0.3} />
          </mesh>
        );
      })}
    </>
  );
};
export const MilkArc: React.FC<{t: number; from: THREE.Vector3; to: THREE.Vector3; k: number}> = ({t, from, to, k}) => {
  const curve = useMemo(() => new THREE.QuadraticBezierCurve3(from, from.clone().lerp(to, 0.5).add(new THREE.Vector3(0, 1.4, 0)), to), [from, to]);
  if (k <= 0) return null;
  return (
    <>
      {Array.from({length: 10}, (_, i) => {
        const u = (t * 0.7 + i / 10) % 1;
        const p = curve.getPoint(u);
        return (
          <mesh key={i} position={p} scale={[nz(0.09 * k), nz(0.12 * k), nz(0.09 * k)]}>
            <sphereGeometry args={[1, 12, 10]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0.1} clearcoat={1} emissive="#FFFFFF" emissiveIntensity={0.2} />
          </mesh>
        );
      })}
    </>
  );
};

/* ---------- 2x2 grid of shape variations ---------- */
const Mini: React.FC<{shape: Shape}> = ({shape}) => {
  const env = useEnv();
  const geo = useMemo(() => {
    const pts = smooth(profile(shape));
    return {mound: new THREE.LatheGeometry(pts.filter((p) => p.x > 0.85 && p.x < 2.0), 64), areola: new THREE.LatheGeometry(pts.filter((p) => p.x <= 0.9), 64)};
  }, [shape]);
  return (
    <>
      <mesh geometry={geo.mound}>
        <meshPhysicalMaterial color="#F0B09E" roughness={0.5} sheen={0.7} sheenColor="#FFD8CF" side={THREE.DoubleSide} envMap={env} envMapIntensity={0.3} />
      </mesh>
      <mesh geometry={geo.areola}>
        <meshPhysicalMaterial color="#C8705E" roughness={0.45} sheen={0.6} side={THREE.DoubleSide} envMap={env} envMapIntensity={0.3} />
      </mesh>
    </>
  );
};
export const ShapeGrid: React.FC<{t: number; at: number}> = ({t, at}) => {
  const env = useEnv();
  const tiles: {p: [number, number]; c: string; s: Shape}[] = [
    {p: [-0.92, 0.95], c: '#FFF2D9', s: {}},
    {p: [0.92, 0.95], c: '#E2F1FF', s: {e: 1.4}},
    {p: [-0.92, -0.95], c: '#E3F7EA', s: {flat: 1}},
    {p: [0.92, -0.95], c: '#FDE6EE', s: {inv: 1}},
  ];
  const tile = useMemo(() => new RoundedBoxGeometry(1.7, 1.7, 0.2, 5, 0.18), []);
  return (
    <>
      {tiles.map((tl, i) => {
        const x = Math.min(1, Math.max(0, (t - at - i * 0.15) / 0.4));
        const c = 1.7;
        const k = x <= 0 ? 0 : 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
        if (k <= 0) return null;
        return (
          <group key={i} position={[tl.p[0], tl.p[1] + Math.sin(t * 2 + i * 1.3) * 0.04, 0]} scale={nz(k)} rotation={[0, (1 - x) * Math.PI * 0.9, 0]}>
            <mesh geometry={tile}>
              <meshPhysicalMaterial color={tl.c} roughness={0.5} clearcoat={0.4} envMap={env} envMapIntensity={0.2} />
            </mesh>
            <group position={[0, -0.95, 0.55]} scale={0.4} rotation={[0.45, t * 0.4 + i, 0]}>
              <Mini shape={tl.s} />
            </group>
          </group>
        );
      })}
    </>
  );
};
