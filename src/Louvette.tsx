// Louvette — "Micro Skin Battlefield" explainer for Dear Louvette Advanced Growth Lash & Brow Enhancer (9:16, ~70s).
// Reuses the HanaCool 3D macro-skin engine (own procedural models): long lash field, follicle cross-section,
// battlefield cells, bathroom vanity with the user's bottle photo. Claims only from the user's script + label.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {useLoader, useThree} from '@react-three/fiber';
import {camPath, Cam, H, Key, makeCam, Post, W} from './s5/world5';
import {XrayEnv, Backdrop, ss, V} from './x15/xray3d';
import {Field, Section, SEC_X, secPt, Battle, BAT_X, Horizon, Bath, BATH_X} from './hc/skin3d';
import {Handle3} from './s3/ui3';
import caps from './captions-louvette.json';

export const LOUVETTE_S = 70.2;
type CW = {text: string; start: number; end: number; line: number; phrase: number; key: boolean};
const WD = caps as CW[];
const ls = (l: number) => WD.find((w) => w.line === l)!.start;
const wt = (l: number, word: string) => {
  const m = WD.filter((w) => w.line === l && w.text.toLowerCase().replace(/[^a-z0-9-]/g, '').startsWith(word.toLowerCase()));
  return (m[0] ?? WD.find((w) => w.line === l)!).start;
};
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const FB = -80; // long-lash field
const GOLD = '#E8B53A';
const BOT_AR = 368 / 2029;
const T = {
  dive: 1.1,
  open: 2.0,
  field: ls(1),
  sec: wt(1, 'folikel') - 0.15,
  tw: ls(2),
  bat: wt(2, 'kasar') - 0.45,
  snap: wt(2, 'itu') - 0.1,
  hero: ls(3),
  drip: wt(3, 'masuk') - 0.4,
  boost: ls(4),
  root: wt(4, 'jojoba') - 0.1,
  castor: wt(4, 'castor') - 0.1,
  shield: ls(5),
  almond: wt(5, 'sweet') - 0.1,
  aloe: wt(5, 'aloe') - 0.2,
  steps: ls(6),
  prep: wt(6, 'prepare') - 0.15,
  apply: wt(6, 'apply') - 0.15,
  night: wt(6, 'lepas') - 0.15,
  cta: ls(7),
  pull: wt(7, 'kalau') - 0.2,
};
const TW_DOWN = T.tw + 0.4, TW_CLOSE = wt(2, 'pengepit') - 0.25, TW_SNAP = TW_CLOSE + 0.55;
type St = 'fb' | 'sec' | 'bat' | 'bath' | 'hero';
type Shot = {t0: number; st: St; keys: Key[]};
const SHOTS: Shot[] = [
  /* 0 dive down into the lash field */ {t0: 0, st: 'fb', keys: [[0, [FB + 0.4, 12, 7], [FB, 0.4, 1], 40], [T.open, [FB + 0.6, 7.5, 7], [FB, 0.4, 1], 40], [T.field, [FB + 1.4, 2.6, 8.2], [FB, 0.9, 1], 40]]},
  /* 1 low fly between lashes */ {t0: T.field, st: 'fb', keys: [[T.field, [FB + 2.5, 2.0, 8.0], [FB, 0.9, 1], 40], [T.sec, [FB - 1.8, 1.6, 6.0], [FB, 0.9, 1], 38]]},
  /* 2 follicle cross-section */ {t0: T.sec, st: 'sec', keys: [[T.sec, [SEC_X + 4.5, 3.2, 15], [SEC_X, -1.2, 0], 38], [T.tw, [SEC_X + 1.5, 2.0, 12.5], [SEC_X + 0.6, -1.4, 0.5], 38]]},
  /* 3 tweezers pluck & snap */ {t0: T.tw, st: 'fb', keys: [[T.tw, [FB + 1.0, 1.3, 6.6], [FB + 0.4, 1.3, 3.6], 38], [T.bat, [FB + 0.8, 1.7, 6.3], [FB + 0.4, 1.7, 3.6], 38]]},
  /* 4 cells panic (harsh remover) */ {t0: T.bat, st: 'bat', keys: [[T.bat, [BAT_X + 1.2, 2.4, 10], [BAT_X, 1.0, 0.6], 40], [T.snap, [BAT_X - 0.6, 1.6, 7.0], [BAT_X, 0.9, 0.8], 40]]},
  /* 5 thin, broken lashes */ {t0: T.snap, st: 'fb', keys: [[T.snap, [FB + 2.0, 1.8, 5.2], [FB + 0.4, 0.9, 1.5], 36], [T.hero, [FB + 1.0, 1.4, 4.4], [FB + 0.4, 1.0, 1.5], 36]]},
  /* 6 hero bottle drops in, golden drip, orbit for "7 bahan" */ {t0: T.hero, st: 'hero', keys: [[T.hero, [FB + 0.4, 0.9, 11], [FB, 3.0, 1], 40], [T.drip, [FB + 0.2, 1.5, 11.5], [FB, 2.7, 1], 40], [T.boost, [FB + 0.5, 2.6, 11], [FB, 1.8, 1], 40], [T.root, [FB - 3.0, 2.2, 10], [FB, 2.2, 1], 40]]},
  /* 7 root glowing gold (Jojoba/Argan) */ {t0: T.root, st: 'sec', keys: [[T.root, [SEC_X + 2.8, -0.4, 10.5], [SEC_X + 0.7, -2.2, 2.8], 36], [T.castor, [SEC_X + 1.4, -1.6, 8.5], [SEC_X + 0.7, -2.6, 2.8], 34]]},
  /* 8 track root → tip (Castor) */ {t0: T.castor, st: 'fb', keys: [[T.castor, [FB + 2.2, 0.5, 4.8], [FB + 0.5, 0.25, 1.5], 36], [T.shield, [FB + 1.4, 2.6, 5.4], [FB + 0.5, 2.0, 1.5], 36]]},
  /* 9 golden shield dome (Coconut/Vit E) */ {t0: T.shield, st: 'fb', keys: [[T.shield, [FB - 4.5, 3.6, 9.0], [FB, 1.2, 0], 40], [T.almond, [FB + 4.5, 3.2, 8.5], [FB, 1.2, 0], 40]]},
  /* 10 micro blood flow (Sweet Almond) */ {t0: T.almond, st: 'sec', keys: [[T.almond, [SEC_X - 1.5, -1.2, 9.5], [SEC_X + 0.5, -2.0, 3.0], 36], [T.aloe, [SEC_X + 2.0, -1.6, 9.0], [SEC_X + 0.5, -2.0, 3.0], 36]]},
  /* 11 fresh green splash (Aloe) */ {t0: T.aloe, st: 'fb', keys: [[T.aloe, [FB + 0.5, 3.4, 8.0], [FB, 1.0, 1], 40], [T.steps, [FB - 0.5, 2.6, 7.0], [FB, 1.0, 1], 40]]},
  /* 12 vanity intro */ {t0: T.steps, st: 'bath', keys: [[T.steps, [BATH_X + 2.6, 3.2, 12.5], [BATH_X + 0.6, 2.6, 0], 40], [T.prep, [BATH_X - 1.2, 2.9, 11.0], [BATH_X + 0.6, 2.4, 0], 40]]},
  /* 13 PREPARE: wash */ {t0: T.prep, st: 'fb', keys: [[T.prep, [FB + 1.5, 4.2, 10.0], [FB, 0.6, 1], 42], [T.apply, [FB - 1.0, 3.6, 9.0], [FB, 0.6, 1], 42]]},
  /* 14 APPLY: wand root → tip */ {t0: T.apply, st: 'fb', keys: [[T.apply, [FB + 2.4, 1.4, 5.8], [FB + 0.4, 1.0, 2.2], 36], [T.night, [FB + 1.6, 1.8, 5.2], [FB + 0.4, 1.2, 2.2], 36]]},
  /* 15 ROUTINE: overnight */ {t0: T.night, st: 'fb', keys: [[T.night, [FB - 2.0, 3.0, 9.0], [FB, 1.0, 1], 40], [T.cta, [FB + 2.0, 2.6, 8.0], [FB, 1.0, 1], 40]]},
  /* 16 CTA: zoom in hero then pull back */ {t0: T.cta, st: 'bath', keys: [[T.cta, [BATH_X + 0.6, 2.6, 7.5], [BATH_X + 0.6, 2.2, 0], 40], [T.pull, [BATH_X + 0.9, 2.7, 9.0], [BATH_X + 0.6, 2.3, 0], 40], [T.pull + 1.2, [BATH_X - 0.6, 3.0, 13.0], [BATH_X - 0.4, 2.6, 0], 42], [LOUVETTE_S, [BATH_X - 0.6, 3.0, 13.5], [BATH_X - 0.4, 2.6, 0], 42]]},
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
    gl.localClippingEnabled = true;
  }, [gl]);
  return null;
};
const rr = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const goldMat = new THREE.MeshPhysicalMaterial({color: GOLD, roughness: 0.05, clearcoat: 1, transmission: 0.35, thickness: 0.4, ior: 1.45, emissive: '#3A2400', emissiveIntensity: 0.35, envMapIntensity: 1.6});
const aloeMat = new THREE.MeshPhysicalMaterial({color: '#7FE08A', roughness: 0.04, clearcoat: 1, transmission: 0.6, thickness: 0.4, ior: 1.33, emissive: '#0A3A10', emissiveIntensity: 0.3});
const lashMat = new THREE.MeshPhysicalMaterial({color: '#2A1810', roughness: 0.3, clearcoat: 0.8, sheen: 0.5, sheenColor: new THREE.Color('#9A6A40')});
const steelMat = new THREE.MeshPhysicalMaterial({color: '#DDE3EA', metalness: 1, roughness: 0.15, envMapIntensity: 1.5});
const shieldMat = new THREE.MeshPhysicalMaterial({color: '#FFD86A', roughness: 0.05, transmission: 0.85, thickness: 0.2, transparent: true, opacity: 0.35, iridescence: 0.8, clearcoat: 1, emissive: '#3A2800', emissiveIntensity: 0.4, side: THREE.DoubleSide, depthWrite: false});
const bloodMat = new THREE.MeshPhysicalMaterial({color: '#C0141E', roughness: 0.25, clearcoat: 0.8, emissive: '#6A0008', emissiveIntensity: 0.8});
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
const Glow: React.FC<{p: [number, number, number]; s: number; color: string; o: number}> = ({p, s, color, o}) =>
  glowTex ? (
    <sprite position={p} scale={[s, s, 1]}>
      <spriteMaterial map={glowTex} color={color} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  ) : null;

const HeroBottle: React.FC<{t: number; k: number; drip: number}> = ({t, k, drip}) => {
  const tex = useLoader(THREE.TextureLoader, staticFile('louvette/bottle.png'));
  tex.colorSpace = THREE.SRGBColorSpace;
  const h = 4.6;
  const y = 2.9 + (1 - k) * 6 + Math.sin(t * 1.6) * 0.08;
  return (
    <group>
      <mesh position={[FB, y, 1]} rotation={[0, 0, 0.06 * Math.sin(t)]} scale={[h * BOT_AR, h, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
      <Glow p={[FB, y, 0.8]} s={7} color="#FFD27A" o={0.35 * k} />
      {drip > 0 &&
        Array.from({length: 14}, (_, i) => {
          const age = (drip * 1.6 + rr(i)) % 1;
          if (drip * 1.6 < rr(i)) return null;
          const x = FB + (rr(i + 20) - 0.5) * 1.6;
          return (
            <mesh key={i} material={goldMat} position={[x, y - h / 2 - 0.1 - age * (y - h / 2), 1 + (rr(i + 40) - 0.5)]} scale={[0.09, 0.13, 0.09]}>
              <sphereGeometry args={[1, 16, 12]} />
            </mesh>
          );
        })}
    </group>
  );
};
/* tweezers pluck one lash and it snaps */
const Pluck: React.FC<{t: number}> = ({t}) => {
  const x = FB + 0.4, z = 3.6;
  const down = ss(T.tw, TW_DOWN, t);
  const close = ss(TW_DOWN, TW_CLOSE, t);
  const pull = ss(TW_CLOSE, TW_SNAP, t);
  const after = Math.max(0, t - TW_SNAP);
  const tipY = 1.55 + (1 - down) * 3 + pull * 0.8 + after * 3.5;
  const open = 0.32 * (1 - close) + 0.05;
  const stretch = 1 + pull * 0.35;
  const snapped = t >= TW_SNAP;
  const L = 1.9;
  return (
    <group>
      {/* the lash: before snap a single strand (stretching), after snap a stub + flying top */}
      {!snapped ? (
        <mesh material={lashMat} position={[x, (L * stretch) / 2, z]} rotation={[0, 0, -0.06 * pull]} scale={[1.6, stretch, 1.6]}>
          <cylinderGeometry args={[0.02, 0.06, L, 12]} />
        </mesh>
      ) : (
        <>
          <mesh material={lashMat} position={[x, 0.28, z]}>
            <cylinderGeometry args={[0.05, 0.06, 0.56, 12]} />
          </mesh>
          <mesh material={lashMat} position={[x + after * 0.6, tipY - 0.8, z]} rotation={[0, 0, after * 3]}>
            <cylinderGeometry args={[0.02, 0.05, 1.4, 12]} />
          </mesh>
          {after < 0.5 && <Glow p={[x, 0.6, z]} s={1.6 * (1 - after * 2)} color="#FFE0A0" o={0.9} />}
        </>
      )}
      {!snapped && <Glow p={[x, 0.15, z]} s={1.1 + 0.25 * Math.sin(t * 8)} color="#FF6A4A" o={0.7 * ss(T.tw + 0.2, T.tw + 0.6, t)} />}
      {/* tweezers */}
      <group position={[x, tipY, z]} rotation={[0, 0, 0.08]} scale={0.42}>
        {[-1, 1].map((s) => (
          <mesh key={s} material={steelMat} position={[s * open, 1.6, 0]} rotation={[0, 0, s * (open * 0.35)]}>
            <boxGeometry args={[0.1, 3.2, 0.32]} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
/* applicator wand sweeping root → tip */
const Wand: React.FC<{t: number}> = ({t}) => {
  const u = ((t - T.apply) * 0.75) % 1;
  const x = FB + 0.4, z = 2.25;
  return (
    <group position={[x + 0.18, 0.15 + u * 1.7, z + 0.12]} rotation={[0, 0, 0.5]}>
      <mesh material={lashMat} position={[0, 0, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.7, 12]} />
      </mesh>
      {Array.from({length: 10}, (_, i) => (
        <mesh key={i} material={lashMat} position={[0, -0.3 + i * 0.065, 0]} rotation={[0, i, Math.PI / 2]}>
          <cylinderGeometry args={[0.008, 0.008, 0.34, 4]} />
        </mesh>
      ))}
      <mesh material={steelMat} position={[0, 1.4, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 1.4, 8]} />
      </mesh>
      <mesh material={goldMat} position={[0, 0, 0]} scale={[0.12, 0.38, 0.12]}>
        <sphereGeometry args={[1, 12, 10]} />
      </mesh>
    </group>
  );
};
const Drops: React.FC<{t: number; t0: number; mat: THREE.Material; n?: number; spread?: number}> = ({t, t0, mat, n = 26, spread = 7}) => (
  <>
    {Array.from({length: n}, (_, i) => {
      const st = t0 + rr(i + 70) * 1.2;
      if (t < st) return null;
      const age = (t - st) % 1.2;
      const x = FB + (rr(i + 71) - 0.5) * spread, z = 1 + (rr(i + 72) - 0.5) * 5;
      const fall = Math.min(1, age / 0.6);
      const y = 6 - fall * 5.8;
      const splash = age > 0.6 ? Math.min(1, (age - 0.6) / 0.4) : 0;
      return (
        <group key={i}>
          {splash < 1 && (
            <mesh material={mat} position={[x, y, z]} scale={splash > 0 ? [0.14 + splash * 0.4, 0.05, 0.14 + splash * 0.4] : [0.11, 0.16, 0.11]}>
              <sphereGeometry args={[1, 14, 10]} />
            </mesh>
          )}
          {splash > 0 && splash < 1 && (
            <mesh material={mat} position={[x, 0.25, z]} rotation={[-Math.PI / 2, 0, 0]} scale={0.2 + splash * 0.8}>
              <torusGeometry args={[0.5, 0.03, 6, 24]} />
            </mesh>
          )}
        </group>
      );
    })}
  </>
);
const World: React.FC<{t: number; cam: Cam}> = ({t, cam}) => {
  const si = shotAt(t);
  const st = SHOTS[si].st;
  const bath = st === 'bath';
  const night = si === 15;
  const gold =
    si === 6 ? 0.25 * ss(T.drip + 0.6, T.boost, t) : si === 8 ? 0.4 + 0.6 * ss(T.castor, T.castor + 2, t) : si === 9 || si === 11 || si === 15 ? 1 : si === 14 ? 0.15 + 0.85 * ss(T.apply + 0.3, T.night - 0.3, t) : 0;
  const soft = si === 8 ? ss(T.castor, T.castor + 2, t) * 0.25 : si >= 9 && si !== 13 && si !== 12 ? 0.2 : 0;
  const water = si === 13 ? ss(T.prep + 0.1, T.prep + 1.0, t) * (1 - ss(T.apply - 0.6, T.apply, t)) : 0;
  return (
    <>
      <GlSetup />
      <Backdrop top={bath ? '#F1E6DA' : night ? '#0C1430' : '#3A140E'} bot={bath ? '#FBF6EE' : night ? '#3A3A6A' : '#D8946A'} />
      <XrayEnv i={bath ? 0.6 : night ? 0.25 : 0.45} />
      <Post cam={cam} env="warm" t={t} bloom={st === 'hero' || gold > 0.5 ? 0.25 : 0.1} msaa={4} dofK={0.3} bloomR={0.3} bloomTh={0.92} />
      <hemisphereLight args={[bath ? '#FFFFFF' : night ? '#8CA0FF' : '#FFE0C8', bath ? '#C0A890' : night ? '#101830' : '#5A2010', bath ? 0.9 : night ? 0.45 : 0.75]} />
      <directionalLight position={[-6, 10, -14]} intensity={bath ? 0.6 : night ? 0.5 : 1.6} color={night ? '#A0B4FF' : '#FFC890'} />
      <directionalLight position={[8, 12, 10]} intensity={bath ? 1.4 : night ? 0.35 : 0.9} color="#FFF1E4" />
      {(st === 'fb' || st === 'hero') && (
        <>
          <Field t={t} cx={FB} long cream={gold} creamCol={GOLD} soft={soft} water={water} red={si === 5 ? 0.35 : 0} wet={gold * 0.6} />
          {st === 'hero' && <HeroBottle t={t} k={ss(T.hero, T.hero + 1.0, t)} drip={lin(t, T.drip, T.boost + 0.5)} />}
          {si === 3 && <Pluck t={t} />}
          {si === 14 && <Wand t={t} />}
          {si === 9 && (
            <group position={[FB, 0, 1]} scale={2.6 + 2.6 * ss(T.shield, T.shield + 1.2, t)}>
              <mesh material={shieldMat}>
                <sphereGeometry args={[1.2, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
              </mesh>
            </group>
          )}
          {si === 9 && Array.from({length: 18}, (_, i) => <Glow key={i} p={[FB + (rr(i + 5) - 0.5) * 8, 0.6 + rr(i + 6) * 3, 1 + (rr(i + 7) - 0.5) * 6]} s={0.5 + 0.4 * Math.sin(t * 4 + i) ** 2} color="#FFE7A0" o={0.8} />)}
          {si === 11 && <Drops t={t} t0={T.aloe} mat={aloeMat} />}
          {si === 13 && Array.from({length: 30}, (_, i) => <Glow key={i} p={[FB + (rr(i + 80) - 0.5) * 9, 0.3 + ((t * 0.5 + rr(i + 81)) % 1) * 4, 1 + (rr(i + 82) - 0.5) * 6]} s={0.3 + rr(i + 83) * 0.4} color="#CFF2FF" o={0.75} />)}
          {si === 15 && Array.from({length: 22}, (_, i) => <Glow key={i} p={[FB + (rr(i + 15) - 0.5) * 9, 0.4 + ((t * 0.3 + rr(i + 16)) % 1) * 3, 1 + (rr(i + 17) - 0.5) * 6]} s={0.35} color="#FFD86A" o={0.7} />)}
          <Horizon cx={FB} />
        </>
      )}
      {st === 'sec' && (
        <>
          <Section t={t} t0={T.sec} scrape={-1} flakes={0} fray={1} />
          {si === 7 && (
            <>
              {Array.from({length: 7}, (_, i) => {
                const k = ss(T.root + i * 0.25, T.root + i * 0.25 + 0.5, t);
                return <Glow key={i} p={[SEC_X + 0.75, -3.4 + i * 0.5, 3.1]} s={1.6 * k + 0.2 * Math.sin(t * 5 + i)} color="#FFC84A" o={0.75 * k} />;
              })}
              <Glow p={[SEC_X + 0.72, -3.4, 3.1]} s={2.6} color="#FFB020" o={0.6 * ss(T.root, T.root + 0.8, t)} />
              {Array.from({length: 4}, (_, i) => (
                <mesh key={i} material={goldMat} position={[SEC_X + 0.78, -3.0 + i * 0.7 + ((t * 0.6) % 0.7), 3.05]} rotation={[Math.PI / 2, 0, 0]} scale={ss(T.root + 0.4, T.root + 1.2, t)}>
                  <torusGeometry args={[0.32, 0.05, 8, 28]} />
                </mesh>
              ))}
            </>
          )}
          {si === 10 &&
            Array.from({length: 110}, (_, i) => {
              const u = (t * 0.35 + rr(i + 50)) % 1;
              const lane = i % 3;
              const x = SEC_X - 6 + u * 12;
              const y = -1.5 - lane * 0.35 + 0.15 * Math.sin(u * 14 + lane);
              return (
                <mesh key={i} material={bloodMat} position={[x, y, 3.06]} scale={[0.17, 0.1, 0.07]} rotation={[0, 0, u * 6]}>
                  <sphereGeometry args={[1, 12, 8]} />
                </mesh>
              );
            })}
          {si === 10 && <Glow p={[SEC_X + 0.7, -3.4, 3.1]} s={2.2} color="#FF6A5A" o={0.45 + 0.2 * Math.sin(t * 6)} />}
        </>
      )}
      {st === 'bat' && <Battle t={t} heat={0.6 + 0.4 * Math.sin(t * 5) ** 2} />}
      {bath && <Bath t={t} prod="louvette/bottle.png" prodAspect={BOT_AR} razorOut={1} prodK={1} splash={si === 16 ? lin(t, T.cta, T.cta + 1.2) : 0} ing={0} />}
    </>
  );
};

/* ---------------- 2D overlays ---------------- */
const proj = (cam: THREE.PerspectiveCamera, p: THREE.Vector3) => {
  const q = p.clone().project(cam);
  return {x: ((q.x + 1) / 2) * W, y: ((1 - q.y) / 2) * H, behind: p.clone().applyMatrix4(cam.matrixWorldInverse).z > 0};
};
const Tag: React.FC<{t: number; at: number; until: number; p: THREE.Vector3; cam: THREE.PerspectiveCamera; text: string; dx: number; dy: number; color?: string; warn?: boolean; minY?: number}> = ({t, at, until, p, cam, text, dx, dy, color = '#FFFFFF', warn, minY = 330}) => {
  if (t < at || t > until) return null;
  const s = proj(cam, p);
  if (s.behind) return null;
  const k = lin(t, at, at + 0.3) * (1 - lin(t, until - 0.25, until));
  const lx = Math.max(220, Math.min(860, s.x + dx)), ly = Math.max(minY, Math.min(1230, s.y + dy));
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: k}}>
        <circle cx={s.x} cy={s.y} r={8} fill="#FFFFFF" />
        <line x1={s.x} y1={s.y} x2={s.x + (lx - s.x) * lin(t, at, at + 0.3)} y2={s.y + (ly - s.y) * lin(t, at, at + 0.3)} stroke="#FFFFFF" strokeWidth={3} />
      </svg>
      <div style={{position: 'absolute', left: lx, top: ly, transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * k})`, opacity: k, background: 'rgba(20,8,4,0.72)', border: '2px solid rgba(255,255,255,0.8)', borderRadius: 14, padding: '10px 22px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 38, color, whiteSpace: 'nowrap', letterSpacing: 1}}>
        {warn && <span style={{color: '#FF5A4A'}}>⚠ </span>}
        {text}
      </div>
    </>
  );
};
const Big: React.FC<{t: number; at: number; until: number; x?: number; y?: number; text: string; sub?: string; color?: string; size?: number}> = ({t, at, until, x = 540, y = 420, text, sub, color = '#FFFFFF', size = 96}) => {
  if (t < at || t > until) return null;
  const {fps} = useVideoConfig();
  const k = spring({frame: (t - at) * fps, fps, config: {damping: 11, stiffness: 180}}) * (1 - lin(t, until - 0.25, until));
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * k})`, opacity: Math.min(1, k * 1.5), textAlign: 'center', textShadow: '0 4px 18px rgba(0,0,0,0.6)'}}>
      <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: size, color, whiteSpace: 'nowrap', lineHeight: 1.02, WebkitTextStroke: '7px rgba(20,6,2,0.9)', paintOrder: 'stroke'}}>{text}</div>
      {sub && <div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: Math.max(32, size * 0.42), color: '#FFF1E4', marginTop: 10, whiteSpace: 'nowrap', WebkitTextStroke: '5px rgba(20,6,2,0.9)', paintOrder: 'stroke'}}>{sub}</div>}
    </div>
  );
};
const Pill: React.FC<{t: number; at: number; until: number; x: number; y: number; text: string; bg?: string; fg?: string; size?: number}> = ({t, at, until, x, y, text, bg = '#FFFFFF', fg = '#6A4A10', size = 38}) => {
  if (t < at || t > until) return null;
  const {fps} = useVideoConfig();
  const k = spring({frame: (t - at) * fps, fps, config: {damping: 10, stiffness: 200}}) * (1 - lin(t, until - 0.25, until));
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`, background: bg, color: fg, fontFamily: 'Montserrat', fontWeight: 900, fontSize: size, padding: '12px 28px', borderRadius: 999, boxShadow: '0 8px 24px rgba(0,0,0,0.3)', border: `3px solid ${GOLD}`, whiteSpace: 'nowrap'}}>{text}</div>;
};
const Disclaimer: React.FC<{t: number; at: number; until: number}> = ({t, at, until}) =>
  t < at || t > until ? null : (
    <div style={{position: 'absolute', left: 120, right: 120, top: 1650, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 600, fontSize: 25, color: 'rgba(255,255,255,0.92)', background: 'rgba(0,0,0,0.38)', borderRadius: 12, padding: '8px 16px', opacity: lin(t, at, at + 0.3)}}>
      Produk kosmetik · Kesan berbeza bagi setiap individu
    </div>
  );

/* hook: cotton pad with fallen lashes, then dive into the skin */
const Lash: React.FC<{d: string}> = ({d}) => (
  <>
    <path d={d} stroke="#1A120E" strokeWidth={7} fill="none" strokeLinecap="round" />
    <path d={d} stroke="#4A3020" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.6} />
  </>
);
const StepIcon: React.FC<{i: number; t: number}> = ({i, t}) => (
  <svg width={150} height={130} viewBox="0 0 150 130">
    {i === 0 && (
      <>
        <circle cx={75} cy={65} r={44} fill="#FFFFFF" stroke="#6A4A10" strokeWidth={5} />
        {[0, 1, 2, 3].map((k) => (
          <circle key={k} cx={45 + k * 20 + Math.sin(t * 3 + k) * 3} cy={30 - ((t * 30 + k * 12) % 30)} r={6} fill="#BFE8FF" stroke="#6A4A10" strokeWidth={2} />
        ))}
        <path d="M55 70 Q75 85 95 70" stroke="#6A4A10" strokeWidth={5} fill="none" strokeLinecap="round" />
      </>
    )}
    {i === 1 && (
      <>
        <path d="M20 80 Q75 40 130 80" stroke="#1A120E" strokeWidth={6} fill="none" />
        {Array.from({length: 9}, (_, k) => (
          <path key={k} d={`M${30 + k * 11} ${72 - Math.sin((k / 8) * Math.PI) * 22} l ${-4 + k} -26`} stroke="#1A120E" strokeWidth={4} strokeLinecap="round" />
        ))}
        <g transform={`translate(${40 + ((t * 40) % 70)},${30}) rotate(-30)`}>
          <rect x={-6} y={-40} width={12} height={50} rx={5} fill="#1A1A1A" />
          <rect x={-8} y={10} width={16} height={22} rx={6} fill={GOLD} />
        </g>
      </>
    )}
    {i === 2 && (
      <>
        <path d="M95 20 A45 45 0 1 0 120 95 A36 36 0 1 1 95 20 Z" fill="#FFD86A" stroke="#6A4A10" strokeWidth={5} />
        <text x={40} y={40} fontFamily="Montserrat" fontWeight={900} fontSize={26} fill="#6A4A10">
          z
        </text>
        <text x={22} y={62} fontFamily="Montserrat" fontWeight={900} fontSize={20} fill="#6A4A10">
          z
        </text>
      </>
    )}
  </svg>
);
const Hook: React.FC<{t: number}> = ({t}) => {
  if (t > T.open) return null;
  const z = 1.25 + 0.08 * t + Math.pow(lin(t, T.dive, T.open), 2.4) * 12;
  const blur = lin(t, T.dive + 0.3, T.open) * 14;
  const o = 1 - lin(t, T.open - 0.35, T.open);
  const lashes: [string, number][] = [
    ['M 430 880 Q 500 820 600 836', 0.0],
    ['M 560 1000 Q 620 950 700 985', 0.18],
    ['M 400 1040 Q 440 975 530 968', 0.36],
  ];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #6A4A3A, #241612)', opacity: o}}>
      <svg width={W} height={H} style={{transform: `scale(${z})`, transformOrigin: '540px 930px', filter: `blur(${blur}px)`}}>
        <defs>
          <radialGradient id="pad" cx="0.45" cy="0.4" r="0.7">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.8" stopColor="#F1ECE6" />
            <stop offset="1" stopColor="#D9D1C8" />
          </radialGradient>
          <filter id="fluff">
            <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves={3} seed={3} />
            <feDisplacementMap in="SourceGraphic" scale={18} />
          </filter>
          <pattern id="fib" width={14} height={14} patternUnits="userSpaceOnUse">
            <path d="M0 7 Q 7 3 14 7" stroke="#E2DAD0" strokeWidth={1.5} fill="none" />
          </pattern>
        </defs>
        <ellipse cx={560} cy={960} rx={430} ry={400} fill="rgba(0,0,0,0.35)" filter="url(#fluff)" />
        <ellipse cx={540} cy={930} rx={420} ry={390} fill="url(#pad)" filter="url(#fluff)" />
        <ellipse cx={540} cy={930} rx={400} ry={370} fill="url(#fib)" opacity={0.6} />
        <ellipse cx={600} cy={920} rx={120} ry={44} fill="#2A2020" opacity={0.2} transform="rotate(-12 600 920)" />
        {lashes.map(([d, at], i) => {
          const k = ease3(lin(t, at, at + 0.45));
          return (
            <g key={i} transform={`translate(${(1 - k) * (i % 2 ? 60 : -50)},${-(1 - k) * 420}) rotate(${(1 - k) * (i % 2 ? 40 : -50)} 540 930)`} opacity={k > 0 ? 1 : 0}>
              <Lash d={d} />
            </g>
          );
        })}
      </svg>
      {t > 0.5 && (
        <div style={{position: 'absolute', left: 640, top: 640, transform: `rotate(-6deg) scale(${spring({frame: (t - 0.5) * 30, fps: 30, config: {damping: 10}})})`, fontFamily: 'Kalam', fontWeight: 700, fontSize: 72, color: '#FFFFFF', textShadow: '0 4px 14px rgba(0,0,0,0.7)', opacity: 1 - lin(t, T.dive, T.dive + 0.3)}}>Gugur lagi...</div>
      )}
    </AbsoluteFill>
  );
};
const ease3 = (k: number) => 1 - Math.pow(1 - k, 3);

/* one step at a time */
const STEPS: [string, string, string, number, number][] = [
  ['1', 'PREPARE', 'Bersihkan makeup', 0, 0],
  ['2', 'APPLY', 'Sapu akar → hujung', 0, 1],
  ['3', 'ROUTINE', 'Biar bekerja semalaman', 0, 2],
];
const Steps: React.FC<{t: number}> = ({t}) => {
  if (t < T.steps || t > T.cta) return null;
  const {fps} = useVideoConfig();
  const starts = [T.prep, T.apply, T.night];
  const cur = t >= T.night ? 2 : t >= T.apply ? 1 : t >= T.prep ? 0 : -1;
  return (
    <>
      <Pill t={t} at={T.steps + 0.1} until={T.prep + 0.1} x={540} y={420} text="🌙 3 LANGKAH SEBELUM TIDUR" bg="#2A1A40" fg="#FFFFFF" size={48} />
      {cur >= 0 && (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', gap: 16}}>
            {STEPS.map(([n, h], i) => (
              <div key={n} style={{padding: '6px 18px', borderRadius: 999, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 26, background: i === cur ? GOLD : 'rgba(255,255,255,0.85)', color: i === cur ? '#2A1A00' : '#7A6A5A', border: `3px solid ${GOLD}`}}>
                {i < cur ? '✓ ' : `${n}. `}
                {h}
              </div>
            ))}
          </div>
          {(() => {
            const k = spring({frame: (t - starts[cur]) * fps, fps, config: {damping: 11, stiffness: 190}});
            const [n, h, s] = STEPS[cur];
            return (
              <div key={cur} style={{position: 'absolute', left: 540, top: 470, transform: `translate(-50%,-50%) translateX(${(1 - k) * 500}px)`, display: 'flex', alignItems: 'center', gap: 22, background: 'rgba(255,255,255,0.95)', border: `5px solid ${GOLD}`, borderRadius: 30, padding: '18px 34px 18px 22px', boxShadow: '0 16px 40px rgba(0,0,0,0.3)'}}>
                <div style={{width: 96, height: 96, borderRadius: 48, background: GOLD, color: '#fff', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 60, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div>
                <StepIcon i={cur} t={t} />
                <div>
                  <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 60, color: '#2A1A10', lineHeight: 1}}>{h}</div>
                  <div style={{fontFamily: 'Montserrat', fontWeight: 700, fontSize: 30, color: '#6A5A4A', marginTop: 6}}>{s}</div>
                </div>
              </div>
            );
          })()}
          {cur === 2 && (
            <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: lin(t, T.night, T.night + 0.5)}}>
              <circle cx={850} cy={720} r={70} fill="#FFF2B8" />
              <circle cx={880} cy={700} r={62} fill="#18204A" opacity={0.95} />
              {Array.from({length: 12}, (_, i) => (
                <circle key={i} cx={100 + ((i * 173) % 880)} cy={640 + ((i * 97) % 240)} r={3 + (i % 3)} fill="#FFFFFF" opacity={0.5 + 0.5 * Math.sin(t * 3 + i)} />
              ))}
            </svg>
          )}
        </>
      )}
    </>
  );
};
const BeliBagSimple: React.FC = () => (
  <div style={{width: 150, height: 150, borderRadius: 26, background: '#FFD21E', boxShadow: '0 12px 30px rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <svg width={90} height={90} viewBox="0 0 90 90">
      <path d="M 15 30 L 75 30 L 70 82 L 20 82 Z" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth={5} strokeLinejoin="round" />
      <path d="M 32 32 C 32 12, 58 12, 58 32" fill="none" stroke="#1A1A1A" strokeWidth={5} />
    </svg>
  </div>
);
const Cta: React.FC<{t: number}> = ({t}) => {
  if (t < T.cta) return null;
  const {fps} = useVideoConfig();
  const gift = spring({frame: (t - wt(7, 'free') + 0.3) * fps, fps, config: {damping: 8, stiffness: 160}});
  const ph = t > wt(7, 'kalau') - 0.2 ? spring({frame: (t - wt(7, 'kalau') + 0.2) * fps, fps, config: {damping: 12, stiffness: 140}}) : 0;
  const bag = t > wt(7, 'tekan') - 0.3 ? spring({frame: (t - wt(7, 'tekan') + 0.3) * fps, fps, config: {damping: 9, stiffness: 180}}) : 0;
  return (
    <>
      {t > wt(7, 'free') - 0.3 && (
        <div style={{position: 'absolute', left: 760, top: 470, transform: `rotate(${8 + Math.sin(t * 3) * 4}deg) scale(${gift})`}}>
          <svg width={230} height={230} viewBox="0 0 230 230">
            <rect x={30} y={90} width={170} height={120} rx={10} fill="#E0262E" stroke="#5A0A0A" strokeWidth={5} />
            <rect x={20} y={64} width={190} height={40} rx={8} fill="#F04050" stroke="#5A0A0A" strokeWidth={5} />
            <rect x={102} y={64} width={26} height={146} fill={GOLD} />
            <path d="M115 64 C 80 20, 50 40, 80 64 M115 64 C 150 20, 180 40, 150 64" stroke={GOLD} strokeWidth={10} fill="none" />
          </svg>
          <div style={{marginTop: -18, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 44, color: '#FFFFFF', background: GOLD, borderRadius: 999, padding: '6px 18px', border: '4px solid #FFFFFF', boxShadow: '0 8px 20px rgba(0,0,0,0.3)'}}>FREE GIFT</div>
        </div>
      )}
      {ph > 0 && (
        <div style={{position: 'absolute', left: 70, top: 380, width: 330, height: 640, transform: `translateY(${(1 - ph) * 400}px) rotate(-4deg)`, background: '#111', borderRadius: 50, border: '6px solid #2A2A2A', boxShadow: '0 24px 50px rgba(0,0,0,0.4)'}}>
          <div style={{position: 'absolute', inset: 12, borderRadius: 40, overflow: 'hidden', background: '#FFFFFF'}}>
            <div style={{height: 330, background: 'linear-gradient(#F6EFE6,#EADCC8)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Img src={staticFile('louvette/bottle.png')} style={{height: 300}} />
            </div>
            <div style={{padding: '14px 16px'}}>
              <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 22, color: '#111'}}>Advanced Growth</div>
              <div style={{fontFamily: 'Montserrat', fontWeight: 700, fontSize: 18, color: '#555'}}>Lash & Brow Enhancer · Dear Louvette</div>
              <div style={{marginTop: 12, display: 'inline-block', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 18, color: '#FFFFFF', background: '#E0262E', borderRadius: 8, padding: '4px 10px'}}>🎁 FREE GIFT</div>
            </div>
            <div style={{position: 'absolute', left: 16, right: 16, bottom: 18, height: 54, borderRadius: 12, background: '#FE2C55', color: '#fff', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.05 * Math.sin(t * 8)})`}}>Beli sekarang</div>
          </div>
        </div>
      )}
      {bag > 0 && (
        <>
          <div style={{position: 'absolute', left: 90, top: 1480, transform: `scale(${bag * (1 + 0.06 * Math.sin(t * 7))})`}}>
            <BeliBagSimple />
          </div>
          <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
            <path d={`M 470 1360 C 380 1400, 300 1440, ${255 + Math.sin(t * 6) * 8} 1505`} fill="none" stroke="#FFD21E" strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray={`${bag} 2`} />
            <path d={`M ${230 + Math.sin(t * 6) * 8} 1480 L ${255 + Math.sin(t * 6) * 8} 1515 L ${290 + Math.sin(t * 6) * 8} 1492`} fill="none" stroke="#FFD21E" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" opacity={bag} />
          </svg>
        </>
      )}
    </>
  );
};
const Sub: React.FC<{t: number}> = ({t}) => {
  const cur = WD.find((w) => t >= w.start - 0.05 && t < w.end + 0.25) ?? null;
  if (!cur) return null;
  const ph = WD.filter((w) => w.phrase === cur.phrase);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1330, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 18}}>
      {ph.map((w, i) => (
        <span key={i} style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 70, color: w.key ? '#FFD84A' : '#FFFFFF', opacity: t >= w.start - 0.05 ? 1 : 0.35, WebkitTextStroke: '9px rgba(15,5,2,0.92)', paintOrder: 'stroke', textShadow: '0 4px 14px rgba(0,0,0,0.6)', whiteSpace: 'nowrap', textTransform: 'uppercase'}}>
          {w.text.replace(/[.,!?]+$/, '')}
        </span>
      ))}
    </div>
  );
};

const ING: [string, number, string, number, number, number][] = [
  // text, line, word, x, y, until
  ['JOJOBA OIL', 4, 'jojoba', 300, 330, T.castor],
  ['ARGAN OIL', 4, 'argan', 780, 330, T.castor],
  ['CASTOR OIL', 4, 'castor', 540, 450, T.shield],
  ['COCONUT OIL', 5, 'coconut', 300, 330, T.almond],
  ['VITAMIN E', 5, 'vitamin', 780, 330, T.almond],
  ['SWEET ALMOND OIL', 5, 'sweet', 540, 330, T.aloe],
];

export const LouvetteVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  const si = shotAt(t);
  const cam = PATHS[si](t);
  const pc = makeCam(cam);
  const since = t - SHOTS[si].t0;
  const flash = si > 0 && SHOTS[si].st !== SHOTS[si - 1].st && since < 0.22 ? 1 - since / 0.22 : 0;
  const shakeK = si === 4 || si === 5 ? Math.max(0, 1 - (t - SHOTS[si].t0) / 0.6) : t > TW_SNAP && t < TW_SNAP + 0.4 ? 1 - (t - TW_SNAP) / 0.4 : 0;
  const sx = Math.sin(t * 80) * 16 * shakeK, sy = Math.cos(t * 67) * 16 * shakeK;
  const fade = lin(t, LOUVETTE_S - 0.6, LOUVETTE_S);
  return (
    <AbsoluteFill style={{background: '#1A0804'}}>
      <AbsoluteFill style={{transform: `translate(${sx}px,${sy}px)`}}>
        <ThreeCanvas width={width} height={height} camera={{fov: cam.fov, position: [cam.pos.x, cam.pos.y, cam.pos.z], near: 0.05, far: 600}} gl={{antialias: true, preserveDrawingBuffer: true, localClippingEnabled: true} as never}>
          <World t={t} cam={cam} />
        </ThreeCanvas>
      </AbsoluteFill>
      <Hook t={t} />
      {/* labels */}
      <Tag t={t} cam={pc} at={wt(1, 'medan') - 0.2} until={T.sec} p={V(FB + 0.3, 1.2, 1.2)} text="MEDAN PERANG MIKRO" dx={-100} dy={-420} />
      <Tag t={t} cam={pc} at={wt(1, 'kering') - 0.3} until={T.tw} p={secPt('hair')} text="FOLIKEL KERING & RAPUH" dx={-140} dy={-340} warn />
      <Big t={t} at={T.tw + 0.2} until={TW_SNAP} y={420} text="PENGEPIT!" size={92} color="#FFB050" />
      <Big t={t} at={TW_SNAP} until={T.bat} y={420} text="SNAP!" size={120} color="#FF6A55" />
      <Big t={t} at={T.bat + 0.1} until={T.snap} y={420} text="REMOVER KASAR" size={78} color="#FFB050" />
      <Big t={t} at={wt(2, 'akar') - 0.1} until={T.snap} y={540} text="AKAR LEMAH!" size={80} color="#FF6A55" />
      <Big t={t} at={T.snap + 0.1} until={T.hero} y={400} text="PATAH & NIPIS" size={96} color="#FF6A55" />
      <Big t={t} at={wt(3, 'penyelamat') - 0.2} until={T.boost} y={300} text="PASUKAN PENYELAMAT" size={66} color="#FFE08A" />
      <Pill t={t} at={wt(4, 'tujuh') - 0.1} until={T.root} x={540} y={300} text="✓ 7 GROWTH BOOSTING INGREDIENTS" bg="#FFFFFF" fg="#6A4A10" size={38} />
      {ING.map(([txt, l, w, x, y, until]) => (
        <Pill key={txt} t={t} at={wt(l, w) - 0.1} until={until} x={x} y={y} text={txt} bg={GOLD} fg="#2A1A00" size={44} />
      ))}
      <Tag t={t} cam={pc} at={wt(4, 'akar') - 0.2} until={T.castor} p={V(SEC_X + 0.75, -2.4, 3.1)} text="AKAR LEBIH KUAT" dx={-160} dy={-360} color="#FFE08A" />
      <Tag t={t} cam={pc} at={wt(4, 'panjangkan') - 0.2} until={T.shield} p={V(FB + 0.5, 1.6, 1.5)} text="NAMPAK LEBIH PENUH" dx={-140} dy={-120} color="#FFE08A" />
      <Tag t={t} cam={pc} at={wt(5, 'perisai') - 0.2} until={T.almond} p={V(FB + 1.5, 2.6, 2.0)} text="PERISAI ANTIOKSIDAN" dx={-60} dy={-330} minY={470} color="#FFE08A" />
      <Tag t={t} cam={pc} at={wt(5, 'aliran') - 0.2} until={T.aloe} p={V(SEC_X + 0.7, -1.8, 3.1)} text="ALIRAN DARAH KE FOLIKEL" dx={-80} dy={-380} color="#FFB0A0" />
      <Pill t={t} at={wt(5, 'aloe') - 0.1} until={T.steps} x={540} y={420} text="✓ ALOE VERA · KULIT SENSITIF" bg="#3FAE5A" fg="#FFFFFF" size={44} />
      <Steps t={t} />
      <Cta t={t} />
      <Disclaimer t={t} at={0.2} until={T.field} />
      <Disclaimer t={t} at={T.hero} until={LOUVETTE_S} />
      <Sub t={t} />
      <AbsoluteFill style={{background: '#FFFFFF', opacity: flash * 0.55, pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: '#000000', opacity: fade}} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('louvette/audio.mp3')} />
    </AbsoluteFill>
  );
};
