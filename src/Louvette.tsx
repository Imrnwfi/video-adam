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
  dive: 4.55,
  field: ls(1),
  sec: wt(1, 'folikel') - 0.15,
  bat: ls(2),
  snap: wt(2, 'itu') - 0.1,
  hero: ls(3),
  drip: wt(3, 'masuk') - 0.4,
  boost: ls(4),
  shield: ls(5),
  steps: ls(6),
  cta: ls(7),
};
type St = 'fb' | 'sec' | 'bat' | 'bath' | 'hero';
type Shot = {t0: number; st: St; keys: Key[]};
const SHOTS: Shot[] = [
  {t0: 0, st: 'fb', keys: [[0, [FB + 0.4, 9.5, 6], [FB, 0.4, 1], 40], [T.field, [FB + 1.2, 5.6, 9.5], [FB, 0.6, 1], 42]]},
  {t0: T.field, st: 'fb', keys: [[T.field, [FB + 1.5, 4.2, 10.5], [FB, 0.6, 1], 42], [T.sec, [FB - 1.2, 2.2, 6.5], [FB, 0.8, 1], 38]]},
  {t0: T.sec, st: 'sec', keys: [[T.sec, [SEC_X + 4.5, 3.2, 15], [SEC_X, -1.2, 0], 38], [T.bat, [SEC_X + 1.5, 2.0, 12.5], [SEC_X + 0.6, -1.4, 0.5], 38]]},
  {t0: T.bat, st: 'bat', keys: [[T.bat, [BAT_X + 1.2, 2.4, 10], [BAT_X, 1.0, 0.6], 40], [T.snap, [BAT_X - 0.6, 1.6, 7.0], [BAT_X, 0.9, 0.8], 40]]},
  {t0: T.snap, st: 'fb', keys: [[T.snap, [FB + 2.0, 1.8, 5.2], [FB + 0.4, 0.9, 1.5], 36], [T.hero, [FB + 1.0, 1.4, 4.4], [FB + 0.4, 1.0, 1.5], 36]]},
  {t0: T.hero, st: 'hero', keys: [[T.hero, [FB + 0.4, 0.9, 11], [FB, 3.0, 1], 40], [T.drip, [FB + 0.2, 1.5, 11.5], [FB, 2.7, 1], 40], [T.boost, [FB + 0.5, 2.6, 11], [FB, 1.6, 1], 40]]},
  {t0: T.boost, st: 'fb', keys: [[T.boost, [FB + 2.2, 1.2, 5.0], [FB + 0.5, 0.3, 1.5], 36], [T.boost + 5, [FB + 1.0, 2.4, 6.0], [FB + 0.3, 1.2, 1.5], 38], [T.shield, [FB - 0.8, 3.6, 7.5], [FB, 1.5, 1], 40]]},
  {t0: T.shield, st: 'fb', keys: [[T.shield, [FB - 2.5, 3.4, 8.0], [FB, 1.0, 1], 40], [T.shield + 6, [FB + 0.5, 3.0, 9.0], [FB, 1.0, 1], 40], [T.steps, [FB + 2.8, 3.6, 8.0], [FB, 1.0, 1], 40]]},
  {t0: T.steps, st: 'bath', keys: [[T.steps, [BATH_X + 0.6, 3.6, 13.5], [BATH_X + 0.6, 3.0, 0], 42], [T.cta, [BATH_X + 0.6, 3.4, 12.5], [BATH_X + 0.6, 3.0, 0], 42]]},
  {t0: T.cta, st: 'bath', keys: [[T.cta, [BATH_X + 1.4, 3.0, 11.5], [BATH_X + 0.6, 2.4, 0], 40], [LOUVETTE_S, [BATH_X + 0.6, 2.8, 12.5], [BATH_X + 0.6, 2.4, 0], 40]]},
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
      {/* golden drops falling from the bottle tip */}
      {drip > 0 &&
        Array.from({length: 14}, (_, i) => {
          const age = (drip * 1.6 + rr(i)) % 1;
          if (drip * 1.6 < rr(i)) return null;
          const x = FB + (rr(i + 20) - 0.5) * 1.6;
          return <mesh key={i} material={goldMat} position={[x, y - h / 2 - 0.1 - age * (y - h / 2), 1 + (rr(i + 40) - 0.5)]} scale={[0.09, 0.13, 0.09]}>
            <sphereGeometry args={[1, 16, 12]} />
          </mesh>;
        })}
    </group>
  );
};
const World: React.FC<{t: number; cam: Cam}> = ({t, cam}) => {
  const si = shotAt(t);
  const st = SHOTS[si].st;
  const bath = st === 'bath';
  const gold = si === 5 ? 0.25 * ss(T.drip + 0.6, T.boost, t) : si === 6 ? 0.3 + 0.7 * ss(T.boost, wt(4, 'castor') + 1.5, t) : si === 7 ? 1 : 0;
  const soft = si === 6 ? ss(wt(4, 'castor'), wt(4, 'castor') + 2, t) * 0.25 : 0;
  return (
    <>
      <GlSetup />
      <Backdrop top={bath ? '#F1E6DA' : '#3A140E'} bot={bath ? '#FBF6EE' : '#D8946A'} />
      <XrayEnv i={bath ? 0.6 : 0.45} />
      <Post cam={cam} env="warm" t={t} bloom={st === 'hero' || gold > 0.5 ? 0.25 : 0.1} msaa={4} dofK={0.3} bloomR={0.3} bloomTh={0.92} />
      <hemisphereLight args={[bath ? '#FFFFFF' : '#FFE0C8', bath ? '#C0A890' : '#5A2010', bath ? 0.9 : 0.75]} />
      <directionalLight position={[-6, 10, -14]} intensity={bath ? 0.6 : 1.6} color="#FFC890" />
      <directionalLight position={[8, 12, 10]} intensity={bath ? 1.4 : 0.9} color="#FFF1E4" />
      {(st === 'fb' || st === 'hero') && (
        <>
          <Field t={t} cx={FB} long cream={gold} creamCol={GOLD} soft={soft} red={si === 4 ? 0.35 : 0} wet={gold * 0.6} />
          {st === 'hero' && <HeroBottle t={t} k={ss(T.hero, T.hero + 1.0, t)} drip={lin(t, T.drip, T.boost + 0.5)} />}
          <Horizon cx={FB} />
        </>
      )}
      {st === 'sec' && <Section t={t} t0={T.sec} scrape={-1} flakes={0} fray={1} />}
      {st === 'bat' && <Battle t={t} heat={0.6 + 0.4 * Math.sin(t * 5) ** 2} />}
      {bath && <Bath t={t} prod="louvette/bottle.png" prodAspect={BOT_AR} razorOut={1} prodK={1} splash={si === 9 ? lin(t, T.cta, T.cta + 1.2) : 0} ing={0} />}
    </>
  );
};

/* ---------------- 2D overlays ---------------- */
const proj = (cam: THREE.PerspectiveCamera, p: THREE.Vector3) => {
  const q = p.clone().project(cam);
  return {x: ((q.x + 1) / 2) * W, y: ((1 - q.y) / 2) * H, behind: p.clone().applyMatrix4(cam.matrixWorldInverse).z > 0};
};
const Tag: React.FC<{t: number; at: number; until: number; p: THREE.Vector3; cam: THREE.PerspectiveCamera; text: string; dx: number; dy: number; color?: string; warn?: boolean}> = ({t, at, until, p, cam, text, dx, dy, color = '#FFFFFF', warn}) => {
  if (t < at || t > until) return null;
  const s = proj(cam, p);
  if (s.behind) return null;
  const k = lin(t, at, at + 0.3) * (1 - lin(t, until - 0.25, until));
  const lx = Math.max(220, Math.min(860, s.x + dx)), ly = Math.max(330, Math.min(1230, s.y + dy));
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
const Hook: React.FC<{t: number}> = ({t}) => {
  if (t > T.field) return null;
  const z = 1 + 0.05 * t + Math.pow(lin(t, T.dive, T.field), 2.2) * 9;
  const o = 1 - lin(t, T.dive + 0.5, T.field);
  const lashes = ['M 470 900 Q 520 850 600 860', 'M 560 1000 Q 610 960 680 990', 'M 420 1030 Q 450 980 520 975'];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #6A4A3A, #241612)', opacity: o}}>
      <svg width={W} height={H} style={{transform: `scale(${z})`, transformOrigin: '540px 930px'}}>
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
        <ellipse cx={560} cy={960} rx={330} ry={300} fill="rgba(0,0,0,0.35)" filter="url(#fluff)" />
        <ellipse cx={540} cy={930} rx={320} ry={290} fill="url(#pad)" filter="url(#fluff)" />
        <ellipse cx={540} cy={930} rx={300} ry={270} fill="url(#fib)" opacity={0.6} />
        {/* mascara smudge */}
        <ellipse cx={600} cy={920} rx={90} ry={34} fill="#2A2020" opacity={0.18} transform="rotate(-12 600 920)" />
        {lashes.map((d, i) => (t > 2.9 + i * 0.25 ? <Lash key={i} d={d} /> : null))}
      </svg>
      {t > wt(0, 'gugur') - 0.2 && t < T.dive + 0.2 && (
        <div style={{position: 'absolute', left: 700, top: 700, transform: `rotate(-6deg) scale(${spring({frame: (t - wt(0, 'gugur') + 0.2) * 30, fps: 30, config: {damping: 10}})})`, fontFamily: 'Kalam', fontWeight: 700, fontSize: 64, color: '#FFFFFF', textShadow: '0 4px 14px rgba(0,0,0,0.7)'}}>Gugur lagi...</div>
      )}
    </AbsoluteFill>
  );
};

/* 3 steps cards */
const STEPS: [string, string, string, string][] = [
  ['1', 'PREPARE', 'Bersihkan makeup', 'prepare'],
  ['2', 'APPLY', 'Akar → hujung', 'apply'],
  ['3', 'ROUTINE', 'Biar semalaman', 'lepas'],
];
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
const Steps: React.FC<{t: number}> = ({t}) => {
  if (t < T.steps || t > T.cta) return null;
  const {fps} = useVideoConfig();
  const out = 1 - lin(t, T.cta - 0.3, T.cta);
  return (
    <>
      <Pill t={t} at={T.steps + 0.1} until={T.cta} x={540} y={300} text="🌙 3 LANGKAH SEBELUM TIDUR" bg="#2A1A40" fg="#FFFFFF" size={44} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 400, display: 'flex', justifyContent: 'center', gap: 22, opacity: out}}>
        {STEPS.map(([n, h, s, w], i) => {
          const at = wt(6, w) - 0.15;
          const k = t < at ? 0 : spring({frame: (t - at) * fps, fps, config: {damping: 10, stiffness: 200}});
          return (
            <div key={h} style={{width: 300, height: 360, borderRadius: 28, background: 'rgba(255,255,255,0.96)', border: `4px solid ${GOLD}`, boxShadow: '0 14px 40px rgba(0,0,0,0.25)', transform: `translateX(${(1 - k) * -120}px) scale(${k})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8}}>
              <div style={{width: 64, height: 64, borderRadius: 32, background: GOLD, color: '#FFFFFF', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div>
              <StepIcon i={i} t={t} />
              <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 42, color: '#2A1A10'}}>{h}</div>
              <div style={{fontFamily: 'Montserrat', fontWeight: 700, fontSize: 26, color: '#6A5A4A'}}>{s}</div>
            </div>
          );
        })}
      </div>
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
  ['JOJOBA OIL', 4, 'jojoba', 280, 330, 0],
  ['ARGAN OIL', 4, 'argan', 790, 330, 0],
  ['CASTOR OIL', 4, 'castor', 540, 430, 0],
  ['COCONUT OIL', 5, 'coconut', 280, 330, 1],
  ['VITAMIN E', 5, 'vitamin', 790, 330, 1],
  ['SWEET ALMOND OIL', 5, 'sweet', 540, 430, 1],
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
  const shakeK = si === 3 || si === 4 ? Math.max(0, 1 - (t - SHOTS[si].t0) / 0.6) : 0;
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
      <Tag t={t} cam={pc} at={wt(1, 'kering') - 0.3} until={T.bat} p={secPt('hair')} text="FOLIKEL KERING & RAPUH" dx={-140} dy={-340} warn />
      <Big t={t} at={T.bat + 0.1} until={T.snap} y={420} text="PENGEPIT + REMOVER KASAR" size={56} color="#FFB050" />
      <Big t={t} at={wt(2, 'akar') - 0.1} until={T.snap} y={540} text="AKAR LEMAH!" size={80} color="#FF6A55" />
      <Big t={t} at={T.snap + 0.1} until={T.hero} y={400} text="PATAH & NIPIS" size={96} color="#FF6A55" />
      <Big t={t} at={wt(3, 'penyelamat') - 0.2} until={T.boost} y={300} text="PASUKAN PENYELAMAT" size={66} color="#FFE08A" />
      <Pill t={t} at={wt(4, 'tujuh') - 0.1} until={T.shield} x={540} y={240} text="✓ 7 GROWTH BOOSTING INGREDIENTS" bg="#FFFFFF" fg="#6A4A10" size={36} />
      {ING.map(([txt, l, w, x, y, k]) => (
        <Pill key={txt} t={t} at={wt(l, w) - 0.1} until={k ? T.steps : T.shield} x={x} y={y} text={txt} bg={GOLD} fg="#2A1A00" size={40} />
      ))}
      <Tag t={t} cam={pc} at={wt(4, 'akar') - 0.2} until={wt(4, 'castor')} p={V(FB + 0.6, 0.15, 1.5)} text="AKAR LEBIH KUAT" dx={160} dy={-360} color="#FFE08A" />
      <Tag t={t} cam={pc} at={wt(4, 'panjangkan') - 0.2} until={T.shield} p={V(FB + 0.3, 1.6, 1.5)} text="NAMPAK LEBIH PENUH" dx={-120} dy={-300} color="#FFE08A" />
      <Pill t={t} at={wt(5, 'aloe') - 0.1} until={T.steps} x={540} y={540} text="✓ ALOE VERA · KULIT SENSITIF" bg="#3FAE5A" fg="#FFFFFF" size={40} />
      <Steps t={t} />
      <Cta t={t} />
      <Disclaimer t={t} at={0.3} until={T.field} />
      <Disclaimer t={t} at={T.hero} until={LOUVETTE_S} />
      <Sub t={t} />
      <AbsoluteFill style={{background: '#FFFFFF', opacity: flash * 0.55, pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: '#000000', opacity: fade}} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('louvette/audio.mp3')} />
    </AbsoluteFill>
  );
};
