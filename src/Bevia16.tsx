// Bevia16 — "Micro Skin Battlefield": perang bau bawah lengan, BE'VIA Natural Deodorant 100ML.
// Reuses the HanaCool 3D macro-skin engine (own procedural models) + own sweat-soldier / bacteria mascots.
// Claims only from the user's script + the product label.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {useLoader, useThree} from '@react-three/fiber';
import {camPath, Cam, H, Key, makeCam, Post, W} from './s5/world5';
import {XrayEnv, Backdrop, ss, V} from './x15/xray3d';
import {Field, Horizon, groundH} from './hc/skin3d';
import {Env} from './g11/env11';
import {A, AFace} from './GoSmell11';
import {AmirProps} from './g11/Amir';
import {Handle3} from './s3/ui3';
import caps from './captions-bevia16.json';

export const BEVIA16_S = 59.0;
type CW = {text: string; start: number; end: number; line: number; phrase: number; key: boolean; spk: string};
const WD = caps as CW[];
const ls = (l: number) => WD.find((w) => w.line === l)!.start;
const wt = (l: number, word: string, n = 0) => {
  const m = WD.filter((w) => w.line === l && w.text.toLowerCase().replace(/[^a-z0-9']/g, '').startsWith(word.toLowerCase()));
  return (m[n] ?? m[0] ?? WD.find((w) => w.line === l)!).start;
};
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const eo = (k: number) => 1 - Math.pow(1 - k, 3);
const rr = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ZAK: Partial<AmirProps> = {hair: 'spiky', skinTone: '#A86E44', bottom: 'slack', seed: 21};
const MINT = '#4FD6A0';
const BAR = 461 / 1626;

const T = {
  dive: 3.0,
  open: 3.9,
  hah: ls(1),
  sweat: ls(2),
  bac: ls(3),
  serbu: wt(3, 'serbu'),
  urai: wt(3, 'urai'),
  gas: wt(3, 'lepaskan'),
  eww: ls(4),
  alc: ls(5),
  shot: wt(5, 'tembak'),
  burn: wt(5, 'terbakar'),
  bev: ls(6),
  send: wt(6, 'hantar'),
  shield: ls(7),
  lima: ls(8),
  end: ls(9),
};

type Shot = {t0: number; keys: Key[]};
const SHOTS: Shot[] = [
  /* 0 dive into the armpit battlefield */ {t0: 0, keys: [[0, [0.4, 12, 7], [0, 0.4, 1], 40], [T.open, [0.6, 7.5, 7.5], [0, 0.4, 1], 40], [T.sweat, [1.4, 3.4, 9.0], [0, 0.6, 1], 40]]},
  /* 1 sweat soldiers rise */ {t0: T.sweat, keys: [[T.sweat, [2.6, 1.5, 7.0], [0, 0.6, 1.8], 38], [T.bac, [-1.6, 1.3, 6.2], [0, 0.6, 1.8], 36]]},
  /* 2 bacteria gang charges */ {t0: T.bac, keys: [[T.bac, [3.4, 2.8, 8.6], [0, 0.4, 1.5], 40], [T.serbu, [1.5, 2.0, 7.2], [0, 0.5, 1.6], 38], [T.eww, [-1.0, 1.6, 6.4], [0, 0.9, 1.6], 38]]},
  /* 3 sour gas rises */ {t0: T.eww, keys: [[T.eww, [0.8, 1.4, 6.6], [0, 1.6, 1.4], 38], [T.alc, [0.8, 2.6, 6.8], [0, 2.8, 1.4], 40]]},
  /* 4 harsh alcohol strike from above */ {t0: T.alc, keys: [[T.alc, [0.2, 7.5, 10.5], [0, 0.2, 1], 42], [T.burn, [1.2, 3.4, 8.2], [0, 0.3, 1.5], 40], [T.bev, [-0.6, 2.6, 7.2], [0, 0.3, 1.5], 38]]},
  /* 5 BE'VIA hero + fresh mist */ {t0: T.bev, keys: [[T.bev, [0.3, 2.0, 11.5], [0, 3.0, 1], 40], [wt(6, 'formula'), [1.4, 2.8, 11], [0, 2.4, 1], 40], [T.shield, [-1.2, 3.4, 9.5], [0, 1.0, 1], 40]]},
  /* 6 soft shield, free-moving sweat */ {t0: T.shield, keys: [[T.shield, [-4.5, 3.6, 9.2], [0, 1.0, 0.5], 40], [T.lima, [4.5, 3.2, 8.6], [0, 1.0, 0.5], 40]]},
];
const PATHS = SHOTS.map((s) => camPath(s.keys));
const shotAt = (t: number) => {
  let i = 0;
  while (i < SHOTS.length - 1 && t >= SHOTS[i + 1].t0) i++;
  return i;
};

/* ---------------- 3D world ---------------- */
const GlSetup: React.FC = () => {
  const {gl} = useThree();
  React.useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.95;
  }, [gl]);
  return null;
};
const glowTex = (() => {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();
const Glow: React.FC<{p: [number, number, number]; s: number; color: string; o: number; add?: boolean}> = ({p, s, color, o, add = true}) =>
  glowTex && o > 0.005 ? (
    <sprite position={p} scale={[s, s, 1]}>
      <spriteMaterial map={glowTex} color={color} transparent opacity={o} depthWrite={false} blending={add ? THREE.AdditiveBlending : THREE.NormalBlending} />
    </sprite>
  ) : null;

const sweatMat = new THREE.MeshPhysicalMaterial({color: '#7FC8FF', roughness: 0.03, transmission: 0.75, thickness: 0.6, ior: 1.33, clearcoat: 1, emissive: '#0A2A5A', emissiveIntensity: 0.35, envMapIntensity: 1.6});
const eyeW = new THREE.MeshPhysicalMaterial({color: '#FFFFFF', roughness: 0.15, clearcoat: 1});
const eyeB = new THREE.MeshStandardMaterial({color: '#111418', roughness: 0.2});
const bacMat = new THREE.MeshPhysicalMaterial({color: '#7E9A6A', roughness: 0.45, clearcoat: 0.5, sheen: 0.6, sheenColor: new THREE.Color('#C8E0A0'), emissive: '#1A2A10', emissiveIntensity: 0.25});
const browMat = new THREE.MeshStandardMaterial({color: '#1E2616', roughness: 0.5});
const mistMat = new THREE.MeshPhysicalMaterial({color: '#BFF5DC', roughness: 0.05, transmission: 0.6, thickness: 0.2, clearcoat: 1, transparent: true, opacity: 0.85, emissive: '#0A3A24', emissiveIntensity: 0.3});
const alcMat = new THREE.MeshBasicMaterial({color: '#FF3A2A', transparent: true, opacity: 0.9});
const shieldMat = new THREE.MeshPhysicalMaterial({color: '#BFFFE6', roughness: 0.05, transmission: 0.85, thickness: 0.2, transparent: true, opacity: 0.3, iridescence: 0.9, clearcoat: 1, emissive: '#0A3A28', emissiveIntensity: 0.35, side: THREE.DoubleSide, depthWrite: false});

const bacGeo = (() => {
  const g = new THREE.IcosahedronGeometry(1, 4);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const v = V(p.getX(i), p.getY(i), p.getZ(i));
    const k = 1 + 0.12 * Math.sin(v.x * 7) * Math.sin(v.y * 6) * Math.sin(v.z * 8) + 0.05 * Math.sin(v.x * 19 + v.z * 13);
    v.multiplyScalar(k);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
})();

/* sweat soldier: clear blue droplet with eyes */
const Drop: React.FC<{p: [number, number, number]; s: number; t: number; i: number; happy?: boolean}> = ({p, s, t, i, happy}) => {
  if (s <= 0.01) return null;
  const bob = Math.sin(t * 3 + i) * 0.04;
  return (
    <group position={[p[0], p[1] + bob, p[2]]} scale={s} rotation={[0, Math.sin(t + i) * 0.2, 0]}>
      <mesh material={sweatMat} position={[0, 0.34, 0]} scale={[0.34, 0.32, 0.34]}>
        <sphereGeometry args={[1, 32, 24]} />
      </mesh>
      <mesh material={sweatMat} position={[0, 0.78, 0]} scale={[0.34, 0.5, 0.34]}>
        <coneGeometry args={[0.62, 0.9, 32, 1, true]} />
      </mesh>
      {[-1, 1].map((k) => (
        <group key={k} position={[k * 0.11, 0.42, 0.29]}>
          <mesh material={eyeW} scale={[0.07, happy ? 0.05 : 0.08, 0.04]}>
            <sphereGeometry args={[1, 16, 12]} />
          </mesh>
          <mesh material={eyeB} position={[0, 0, 0.03]} scale={0.038}>
            <sphereGeometry args={[1, 12, 10]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
/* bacteria thug: bumpy green-grey blob, cilia, angry brows */
const Bac: React.FC<{p: [number, number, number]; s: number; t: number; i: number; face: number}> = ({p, s, t, i, face}) => {
  if (s <= 0.01) return null;
  const hop = Math.abs(Math.sin(t * 6 + i * 1.3)) * 0.12;
  return (
    <group position={[p[0], p[1] + hop, p[2]]} scale={s} rotation={[0, face, Math.sin(t * 5 + i) * 0.12]}>
      <mesh geometry={bacGeo} material={bacMat} position={[0, 0.42, 0]} scale={[0.44, 0.38, 0.4]} />
      {Array.from({length: 10}, (_, k) => {
        const a = (k / 10) * Math.PI * 2;
        return (
          <mesh key={k} material={bacMat} position={[Math.cos(a) * 0.46, 0.42 + Math.sin(a * 2 + t * 8) * 0.05, Math.sin(a) * 0.42]} rotation={[0, -a, Math.PI / 2 + 0.3 * Math.sin(t * 9 + k)]} scale={[0.025, 0.2, 0.025]}>
            <cylinderGeometry args={[1, 0.4, 1, 6]} />
          </mesh>
        );
      })}
      {[-1, 1].map((k) => (
        <group key={k} position={[k * 0.13, 0.5, 0.35]}>
          <mesh material={eyeW} scale={[0.08, 0.07, 0.04]}>
            <sphereGeometry args={[1, 16, 12]} />
          </mesh>
          <mesh material={eyeB} position={[0, -0.01, 0.03]} scale={0.04}>
            <sphereGeometry args={[1, 12, 10]} />
          </mesh>
          <mesh material={browMat} position={[0, 0.1, 0.02]} rotation={[0, 0, k * 0.5]} scale={[0.1, 0.022, 0.03]}>
            <boxGeometry args={[1, 1, 1]} />
          </mesh>
        </group>
      ))}
      <mesh material={browMat} position={[0, 0.33, 0.36]} rotation={[0, 0, Math.PI]} scale={[0.09, 0.05, 0.03]}>
        <torusGeometry args={[1, 0.25, 6, 16, Math.PI]} />
      </mesh>
    </group>
  );
};

const DROPS = Array.from({length: 9}, (_, i) => ({x: -2.6 + (i % 5) * 1.3 + (rr(i + 3) - 0.5) * 0.5, z: 0.6 + Math.floor(i / 5) * 1.5 + (rr(i + 4) - 0.5) * 0.6}));
const BACS = Array.from({length: 11}, (_, i) => {
  const side = i % 2 ? 1 : -1;
  return {x0: side * (5 + rr(i + 20) * 2.5), z0: -1 + rr(i + 21) * 4, tgt: i % DROPS.length};
});

const HeroBottle: React.FC<{t: number; k: number; spray: number}> = ({t, k, spray}) => {
  const tex = useLoader(THREE.TextureLoader, staticFile('bevia14/original.png'));
  tex.colorSpace = THREE.SRGBColorSpace;
  const h = 4.4;
  const y = 3.2 + (1 - k) * 7 + Math.sin(t * 1.6) * 0.06;
  return (
    <group>
      <mesh position={[0, y, 1]} rotation={[0, 0, 0.05 * Math.sin(t)]} scale={[h * BAR, h, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
      <Glow p={[0, y, 0.8]} s={7.5} color="#CFFFE8" o={0.32 * k} />
      {spray > 0 &&
        Array.from({length: 70}, (_, i) => {
          const age = (spray * 1.4 + rr(i + 300)) % 1;
          if (spray * 1.4 < rr(i + 300)) return null;
          const ang = (rr(i + 301) - 0.5) * 2.2;
          const d = age * 7;
          const x = Math.sin(ang) * d * 0.9;
          const yy = y + h * 0.42 - Math.cos(ang) * d * 0.55 - age * age * 2.5;
          return <Glow key={i} p={[x, Math.max(0.3, yy), 1.4 + (rr(i + 302) - 0.5) * 3]} s={0.2 + age * 0.5} color="#DFFFF0" o={0.6 * (1 - age)} />;
        })}
    </group>
  );
};

const World: React.FC<{t: number; cam: Cam}> = ({t, cam}) => {
  const si = shotAt(t);
  // scene parameters
  const rise = (i: number) => eo(lin(t, T.sweat + 0.3 + i * 0.18, T.sweat + 0.9 + i * 0.18));
  const charge = eo(lin(t, T.serbu - 1.2, T.serbu + 0.3));
  const eaten = lin(t, T.urai, T.urai + 1.2);
  const fresh = lin(t, T.send + 0.2, T.send + 2.2);
  const blast = lin(t, T.shot, T.shot + 0.5);
  const red = t < T.bev ? 0.9 * lin(t, T.shot + 0.4, T.burn + 0.6) : 0.9 * (1 - fresh);
  const gas = t < T.bev ? lin(t, T.gas - 0.2, T.gas + 0.8) * (t > T.shot ? 1 - 0.4 * blast : 1) : 1 - fresh;
  const bacOut = t > T.bev ? 1 - fresh : t > T.shot ? 1 - 0.6 * blast : 1; // alcohol scatters some, BE'VIA clears them
  const regrow = t > T.bev ? lin(t, wt(6, 'tenang'), wt(6, 'tenang') + 1.2) : 0; // clean new sweat, no smell
  const shake = t > T.shot && t < T.burn + 1 ? 1 : 0;
  const sweatS = (i: number) => (t < T.urai ? rise(i) : t < T.bev ? 0.55 * (1 - eaten) + 0.0 : regrow) * 1.0;
  return (
    <>
      <GlSetup />
      <Backdrop top={si === 4 ? '#3A0A06' : si >= 5 ? '#123A2E' : '#3A140E'} bot={si === 4 ? '#C8543A' : si >= 5 ? '#9ED8B8' : '#D8946A'} />
      <XrayEnv i={0.5} />
      <Post cam={cam} env="warm" t={t} bloom={si >= 5 ? 0.25 : 0.12} msaa={4} dofK={0.3} bloomR={0.3} bloomTh={0.9} />
      <hemisphereLight args={[si >= 5 ? '#E8FFF4' : '#FFE0C8', '#5A2010', 0.8]} />
      <directionalLight position={[-6, 10, -14]} intensity={1.5} color={si === 4 ? '#FF8060' : '#FFC890'} />
      <directionalLight position={[8, 12, 10]} intensity={0.95} color="#FFF1E4" />
      <Field t={t} cx={0} long red={red} wet={si >= 5 ? 0.4 * fresh + 0.2 : 0.15} />
      <Horizon cx={0} />
      {/* sweat soldiers */}
      {DROPS.map((d, i) => {
        const s = sweatS(i);
        const y = groundH(d.x, d.z) - 0.35 * (1 - Math.min(1, s * 1.4));
        const wander = si >= 6 ? Math.sin(t * 0.8 + i) * 0.6 : 0;
        return <Drop key={i} p={[d.x + wander, y, d.z]} s={0.9 * s} t={t} i={i} happy={si >= 5} />;
      })}
      {/* bacteria gang */}
      {t > T.bac - 0.2 &&
        BACS.map((b, i) => {
          const d = DROPS[b.tgt];
          const k = charge;
          const flung = t > T.shot && t < T.bev ? blast * (i % 3 === 0 ? 1 : 0) : 0;
          const x = b.x0 + (d.x + (i % 2 ? 0.45 : -0.45) - b.x0) * k + flung * (i % 2 ? 4 : -4);
          const z = b.z0 + (d.z + 0.2 - b.z0) * k;
          const s = eo(lin(t, T.bac + i * 0.1, T.bac + 0.5 + i * 0.1)) * bacOut * (flung > 0.9 ? 0 : 1);
          return <Bac key={i} p={[x, groundH(x, z) + flung * 2, z]} s={0.6 * s} t={t} i={i} face={x > d.x ? -0.5 : 0.5} />;
        })}
      {/* sour odour gas */}
      {gas > 0.01 &&
        Array.from({length: 40}, (_, i) => {
          const d = DROPS[i % DROPS.length];
          const age = (t * 0.35 + rr(i + 90)) % 1;
          return <Glow key={i} p={[d.x + Math.sin(age * 6 + i) * 0.4, 0.3 + age * 4.2, d.z]} s={0.9 + age * 1.8} color="#E8D040" o={0.3 * gas * (1 - age)} add={false} />;
        })}
      {/* harsh alcohol strike */}
      {si === 4 && t > T.shot - 0.3 && (
        <>
          {Array.from({length: 60}, (_, i) => {
            const st = T.shot - 0.3 + rr(i + 200) * 1.4;
            if (t < st) return null;
            const age = ((t - st) * 1.6) % 1;
            const x = (rr(i + 201) - 0.5) * 9, z = -1 + rr(i + 202) * 5;
            return (
              <mesh key={i} material={alcMat} position={[x, 7 - age * 7, z]} scale={[0.05, 0.45, 0.05]}>
                <sphereGeometry args={[1, 8, 6]} />
              </mesh>
            );
          })}
          {Array.from({length: 8}, (_, i) => {
            const at = T.shot + i * 0.55;
            const k = lin(t, at, at + 0.5);
            return k > 0 && k < 1 ? <Glow key={i} p={[(rr(i + 210) - 0.5) * 6, 0.5, rr(i + 211) * 4]} s={1 + k * 5} color="#FF6A2A" o={0.9 * (1 - k)} /> : null;
          })}
          {shake > 0 && <Glow p={[0, 0.4, 1.5]} s={14} color="#FF3010" o={0.25 * red} />}
        </>
      )}
      {/* BE'VIA hero + mist */}
      {si === 5 && <HeroBottle t={t} k={ss(T.bev, T.bev + 0.9, t)} spray={lin(t, T.send, T.send + 3)} />}
      {si >= 5 &&
        Array.from({length: 46}, (_, i) => {
          const age = (t * 0.25 + rr(i + 400)) % 1;
          return <Glow key={i} p={[(rr(i + 401) - 0.5) * 10, 0.3 + age * 3.5, -2 + rr(i + 402) * 4]} s={0.12 + rr(i + 403) * 0.2} color="#CFFFE6" o={0.6 * fresh * Math.sin(age * Math.PI)} />;
        })}
      {si === 5 &&
        Array.from({length: 24}, (_, i) => {
          const at = T.send + 0.4 + rr(i + 500) * 2;
          const k = lin(t, at, at + 0.8);
          if (k <= 0 || k >= 1) return null;
          return (
            <mesh key={i} material={mistMat} position={[(rr(i + 501) - 0.5) * 7, 5 - k * 4.8, rr(i + 502) * 4 - 0.5]} scale={0.06 + 0.04 * rr(i)}>
              <sphereGeometry args={[1, 12, 10]} />
            </mesh>
          );
        })}
      {/* soft shield */}
      {si === 6 && (
        <group position={[0, -0.2, 1]} scale={2.6 + 2.8 * ss(T.shield, T.shield + 1.2, t)}>
          <mesh material={shieldMat}>
            <sphereGeometry args={[1.25, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
        </group>
      )}
      {si === 6 && Array.from({length: 18}, (_, i) => <Glow key={i} p={[(rr(i + 5) - 0.5) * 8, 0.6 + rr(i + 6) * 3, 0.5 + (rr(i + 7) - 0.5) * 4]} s={0.25 + 0.2 * Math.sin(t * 4 + i) ** 2} color="#D8FFEE" o={0.8} />)}
    </>
  );
};

/* ---------------- 2D overlays ---------------- */
const proj = (cam: THREE.PerspectiveCamera, p: THREE.Vector3) => {
  const q = p.clone().project(cam);
  return {x: ((q.x + 1) / 2) * W, y: ((1 - q.y) / 2) * H, behind: p.clone().applyMatrix4(cam.matrixWorldInverse).z > 0};
};
const Tag: React.FC<{t: number; at: number; until: number; p: THREE.Vector3; cam: THREE.PerspectiveCamera; text: string; dx: number; dy: number; color?: string}> = ({t, at, until, p, cam, text, dx, dy, color = '#FFFFFF'}) => {
  if (t < at || t > until) return null;
  const s = proj(cam, p);
  if (s.behind) return null;
  const k = lin(t, at, at + 0.3) * (1 - lin(t, until - 0.25, until));
  const lx = Math.max(230, Math.min(850, s.x + dx)), ly = Math.max(420, Math.min(1230, s.y + dy));
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: k}}>
        <circle cx={s.x} cy={s.y} r={8} fill="#FFFFFF" />
        <line x1={s.x} y1={s.y} x2={s.x + (lx - s.x) * lin(t, at, at + 0.3)} y2={s.y + (ly - s.y) * lin(t, at, at + 0.3)} stroke="#FFFFFF" strokeWidth={3} />
      </svg>
      <div style={{position: 'absolute', left: lx, top: ly, transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * k})`, opacity: k, background: 'rgba(12,8,6,0.75)', border: '2px solid rgba(255,255,255,0.85)', borderRadius: 14, padding: '10px 22px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 38, color, whiteSpace: 'nowrap', letterSpacing: 1}}>{text}</div>
    </>
  );
};
const Big: React.FC<{t: number; at: number; until: number; x?: number; y?: number; text: string; color?: string; size?: number}> = ({t, at, until, x = 540, y = 420, text, color = '#FFFFFF', size = 96}) => {
  const {fps} = useVideoConfig();
  if (t < at || t > until) return null;
  const k = spring({frame: (t - at) * fps, fps, config: {damping: 11, stiffness: 180}}) * (1 - lin(t, until - 0.25, until));
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * k})`, opacity: Math.min(1, k * 1.5), textAlign: 'center', textShadow: '0 4px 18px rgba(0,0,0,0.6)', fontFamily: 'Montserrat', fontWeight: 900, fontSize: size, color, whiteSpace: 'pre', lineHeight: 1.05, WebkitTextStroke: '8px rgba(14,6,2,0.92)', paintOrder: 'stroke'}}>{text}</div>
  );
};
const Pill: React.FC<{t: number; at: number; until: number; x: number; y: number; text: string; bg?: string; fg?: string; size?: number}> = ({t, at, until, x, y, text, bg = MINT, fg = '#06301E', size = 46}) => {
  const {fps} = useVideoConfig();
  if (t < at || t > until) return null;
  const k = spring({frame: (t - at) * fps, fps, config: {damping: 10, stiffness: 200}}) * (1 - lin(t, until - 0.2, until));
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`, background: bg, color: fg, fontFamily: 'Montserrat', fontWeight: 900, fontSize: size, padding: '12px 30px', borderRadius: 999, boxShadow: '0 8px 24px rgba(0,0,0,0.35)', border: '4px solid #FFFFFF', whiteSpace: 'nowrap'}}>{text}</div>;
};
const Footer: React.FC = () => (
  <div style={{position: 'absolute', left: 140, right: 140, top: 1690, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 600, fontSize: 25, color: 'rgba(255,255,255,0.95)', background: 'rgba(0,0,0,0.38)', borderRadius: 12, padding: '8px 16px'}}>Produk kosmetik · Kesan berbeza bagi setiap individu</div>
);

/* hook: hot 2pm sun, Zack holds up a sweaty arm, then zoom into the armpit */
const Hook: React.FC<{t: number}> = ({t}) => {
  if (t > T.open) return null;
  const z = 1 + 0.05 * t + Math.pow(lin(t, T.dive, T.open), 2.4) * 9;
  const blur = lin(t, T.dive + 0.3, T.open) * 14;
  const o = 1 - lin(t, T.open - 0.3, T.open);
  return (
    <AbsoluteFill style={{opacity: o, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '364px 740px', filter: `blur(${blur}px)`}}>
        <Env k="street" t={t} />
        <AbsoluteFill style={{background: 'radial-gradient(circle at 80% 18%, rgba(255,230,120,0.75), rgba(255,150,40,0.25) 35%, rgba(0,0,0,0) 60%)'}} />
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <g transform={`translate(860 380) rotate(${t * 20})`}>
            {Array.from({length: 12}, (_, i) => <rect key={i} x={-8} y={-190} width={16} height={60} rx={8} fill="#FFD23F" transform={`rotate(${i * 30})`} />)}
            <circle r={110} fill="#FFD23F" stroke="#14161C" strokeWidth={10} />
          </g>
          {Array.from({length: 6}, (_, i) => <path key={i} d={`M${120 + i * 160} ${1600 - ((t * 120 + i * 40) % 200)} q 20 -30 0 -60 q -20 -30 0 -60`} stroke="#FFFFFF" strokeWidth={6} fill="none" opacity={0.35} />)}
        </svg>
        <A x={170} y={560} w={720} {...ZAK} outfit="tee" expr="worry" turn={0.2} tilt={4} poses={[{t: 0, h: 'armUp'}]} sweat={1} hot={1} />
      </AbsoluteFill>
      <Big t={t} at={0.2} until={T.open} y={400} text={'PERANG\nPUKUL 2 PETANG'} size={82} color="#FFE08A" />
      <Pill t={t} at={0.5} until={T.dive + 0.3} x={250} y={620} text="🕑 2:00 PTG" bg="#FFFFFF" fg="#14161C" size={40} />
    </AbsoluteFill>
  );
};

/* reaction inset: Zack in a circle with a speech bubble */
const Inset: React.FC<{t: number; at: number; until: number; text: string; expr: 'shock' | 'disgust'}> = ({t, at, until, text, expr}) => {
  const {fps} = useVideoConfig();
  if (t < at - 0.15 || t > until) return null;
  const k = spring({frame: (t - at + 0.15) * fps, fps, config: {damping: 11, stiffness: 170}}) * (1 - lin(t, until - 0.2, until));
  return (
    <div style={{position: 'absolute', left: 60, top: 560, transform: `scale(${k})`, transformOrigin: '150px 150px'}}>
      <div style={{width: 300, height: 300, borderRadius: 150, overflow: 'hidden', border: '8px solid #FFFFFF', boxShadow: '0 12px 30px rgba(0,0,0,0.45)', background: '#FFE7B0', position: 'relative'}}>
        <div style={{position: 'absolute', left: -390, top: -430, width: W, height: H}}>
          <AFace cx={540} cy={600} w={440} {...ZAK} outfit="tee" expr={expr} green={expr === 'disgust' ? 0.5 : 0} turn={0.2} poses={[{t: 0, h: expr === 'disgust' ? 'sniff' : 'shout'}]} shadow={false} />
        </div>
      </div>
      <div style={{position: 'absolute', left: 280, top: 30, background: '#FFFFFF', borderRadius: 30, padding: '14px 26px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 50, color: '#14161C', whiteSpace: 'nowrap', boxShadow: '0 8px 20px rgba(0,0,0,0.35)'}}>{text}</div>
    </div>
  );
};

/* clean studio lineup */
const VAR: [string, string, number][] = [
  ['original', 'ORIGINAL', wt(8, 'original')],
  ['gentlemen', 'GENTLEMEN', wt(8, 'gentlemen')],
  ['bloom', 'BLOOM', wt(8, 'bloom')],
  ['berries', 'BERRIES', wt(8, 'berries')],
  ['woody', 'WOODY FRESH', wt(8, 'woody')],
];
const Lineup: React.FC<{t: number}> = ({t}) => {
  const {fps} = useVideoConfig();
  if (t < T.lima - 0.3) return null;
  const inK = lin(t, T.lima - 0.3, T.lima + 0.1);
  const closing = t >= T.end;
  const y = closing ? 900 : 960, h = closing ? 520 : 560;
  return (
    <AbsoluteFill style={{opacity: inK, background: 'radial-gradient(circle at 50% 45%, #FFFFFF, #E6F4EE 55%, #BFE3D2)'}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <ellipse cx={540} cy={y + h / 2 + 20} rx={520} ry={60} fill="#9CCBB6" opacity={0.45} />
      </svg>
      {VAR.map(([k, name, a], i) => {
        const x = 540 + (i - 2) * 200;
        const p = closing ? T.end : a;
        const s = spring({frame: Math.max(0, (t - p + 0.1) * fps), fps, config: {damping: 10, stiffness: 180}});
        const show = closing || t >= a - 0.1;
        const act = !closing && t >= a && (i === 4 || t < VAR[i + 1][2]);
        return (
          <React.Fragment key={k}>
            <div style={{position: 'absolute', left: x - (h * BAR) / 2, top: y - h / 2 - (show ? 0 : 0), opacity: show ? 1 : 0.18, transform: `translateY(${show ? (1 - s) * 80 : 0}px) scale(${act ? 1.1 : 1})`, transformOrigin: '50% 100%'}}>
              <Img src={staticFile(`bevia14/${k}.png`)} style={{height: h, width: h * BAR, filter: 'drop-shadow(0 18px 18px rgba(20,60,40,0.35))'}} />
            </div>
            {!closing && (
              <div style={{position: 'absolute', left: x - 100, width: 200, top: y + h / 2 + 46, textAlign: 'center', opacity: show ? 1 : 0, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 26, color: act ? '#0A7A4A' : '#2A3A34'}}>{name}</div>
            )}
          </React.Fragment>
        );
      })}
      {!closing && <Big t={t} at={wt(8, 'senjata')} until={T.end} y={400} text="PILIH SENJATA BAU" size={76} color="#FFFFFF" />}
      {!closing && <Pill t={t} at={wt(8, 'semua')} until={T.end} x={540} y={580} text="SEMUA 100ML" bg="#14161C" fg="#FFFFFF" size={44} />}
      {closing && <Big t={t} at={T.end} until={BEVIA16_S + 1} y={400} text={'KAWAL BAU ·\nKULIT SELESA'} size={86} color="#FFFFFF" />}
      {closing && <Pill t={t} at={wt(9, 'perang')} until={BEVIA16_S + 1} x={540} y={1280} text="PERANG TAMAT ✓" bg={MINT} size={46} />}
    </AbsoluteFill>
  );
};

const Sub: React.FC<{t: number}> = ({t}) => {
  const cur = WD.find((w) => t >= w.start - 0.05 && t < w.end + 0.25) ?? null;
  if (!cur) return null;
  const ph = WD.filter((w) => w.phrase === cur.phrase);
  const v = cur.spk === 'V';
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1420, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 18}}>
      {ph.map((w, i) => (
        <span key={i} style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 70, color: v ? '#8FE3FF' : w.key ? '#FFD84A' : '#FFFFFF', opacity: t >= w.start - 0.05 ? 1 : 0.35, WebkitTextStroke: '9px rgba(15,5,2,0.92)', paintOrder: 'stroke', textShadow: '0 4px 14px rgba(0,0,0,0.6)', whiteSpace: 'nowrap', textTransform: 'uppercase'}}>
          {w.text.replace(/[.,]+$/, '')}
        </span>
      ))}
    </div>
  );
};

export const Bevia16Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  const si = shotAt(t);
  const cam = PATHS[si](t);
  const pc = makeCam(cam);
  const since = t - SHOTS[si].t0;
  const flash = si > 0 && since < 0.2 ? 1 - since / 0.2 : 0;
  const shakeK = t > T.shot && t < T.shot + 0.8 ? 1 - (t - T.shot) / 0.8 : t > T.burn - 0.1 && t < T.burn + 0.5 ? 0.6 : 0;
  const sx = Math.sin(t * 80) * 18 * shakeK, sy = Math.cos(t * 67) * 18 * shakeK;
  const in3d = t < T.lima + 0.2;
  return (
    <AbsoluteFill style={{background: '#1A0804'}}>
      {in3d && (
        <AbsoluteFill style={{transform: `translate(${sx}px,${sy}px)`}}>
          <ThreeCanvas width={width} height={height} camera={{fov: cam.fov, position: [cam.pos.x, cam.pos.y, cam.pos.z], near: 0.05, far: 600}} gl={{antialias: true, preserveDrawingBuffer: true} as never}>
            <World t={t} cam={cam} />
          </ThreeCanvas>
        </AbsoluteFill>
      )}
      <Hook t={t} />
      {/* labels */}
      <Big t={t} at={T.open} until={T.sweat} y={400} text="MEDAN PERANG MIKRO" size={70} color="#FFE08A" />
      <Tag t={t} cam={pc} at={wt(2, 'tentera')} until={wt(2, 'masalahnya') - 0.05} p={V(DROPS[2].x, 0.9, DROPS[2].z)} text="TENTERA PELUH" dx={-120} dy={-380} color="#8FE3FF" />
      <Pill t={t} at={wt(2, 'masalahnya')} until={T.bac} x={540} y={420} text="PELUH = TIADA BAU" bg="#8FE3FF" fg="#06243A" size={50} />
      <Tag t={t} cam={pc} at={wt(3, 'bakteria')} until={T.serbu} p={V(BACS[1].x0, 0.5, BACS[1].z0)} text="GENG BAKTERIA" dx={-150} dy={-360} color="#C8E88A" />
      <Big t={t} at={T.serbu} until={T.urai} y={420} text="SERBUUU!" size={120} color="#C8E88A" />
      <Big t={t} at={T.urai} until={T.alc} y={420} text={'BAKTERIA + PELUH\n= BAU'} size={74} color="#FFE060" />
      <Inset t={t} at={T.hah} until={T.sweat + 0.2} text="HAH? PERANG?" expr="shock" />
      <Inset t={t} at={T.eww} until={T.alc} text="EUUWW!" expr="disgust" />
      <Big t={t} at={wt(5, 'alkohol') - 0.1} until={T.burn - 0.3} y={420} text="ALKOHOL KERAS" size={100} color="#FF5A45" />
      <Big t={t} at={T.burn - 0.2} until={T.bev} y={420} text={'KULIT PEDIH\n+ KERING'} size={96} color="#FF5A45" />
      <Pill t={t} at={wt(6, 'swiss')} until={wt(6, 'natural', 1) - 0.05} x={540} y={1290} text="SWISS BASED" size={56} />
      <Pill t={t} at={wt(6, 'natural', 1)} until={wt(6, 'tanpa') - 0.05} x={540} y={1290} text="NATURAL EXTRACT" size={56} />
      <Pill t={t} at={wt(6, 'tanpa')} until={T.shield} x={540} y={1290} text="ALCOHOL FREE" size={56} />
      <Pill t={t} at={wt(7, 'kesegaran')} until={T.lima} x={540} y={430} text="GENTLE ON SKIN · TAHAN LAMA" bg="#FFFFFF" fg="#0A6A40" size={42} />
      <Tag t={t} cam={pc} at={wt(7, 'dia')} until={wt(7, 'kesegaran')} p={V(1.2, 2.6, 2.2)} text="PERISAI LEMBUT" dx={120} dy={-360} color="#CFFFE6" />
      <Lineup t={t} />
      <Sub t={t} />
      <Footer />
      <AbsoluteFill style={{background: '#FFFFFF', opacity: flash * 0.5, pointerEvents: 'none'}} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('bevia16/audio.mp3')} />
    </AbsoluteFill>
  );
};
