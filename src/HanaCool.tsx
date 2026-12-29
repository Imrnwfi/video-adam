// HanaCool — "Micro Skin Battlefield" explainer for Hana Femme Ice-Cool Hair Removal Cream (9:16, ~76s).
// 3D macro skin landscape (own procedural models) + glossy skin-cell soldier mascots + bathroom vanity product beats.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {camPath, Cam, H, Key, makeCam, Post, W} from './s5/world5';
import {XrayEnv, Backdrop, ss, V} from './x15/xray3d';
import {Field, Razor, razorZ, wipeRef, Section, SEC_X, secPt, Gag, GAG_X, gagPt, Battle, BAT_X, Cell, Horizon, Bath, BATH_X} from './hc/skin3d';
import {Handle3} from './s3/ui3';
import caps from './captions-hanacool.json';

export const HANACOOL_S = 76.6;
type CW = {text: string; start: number; end: number; line: number; phrase: number; key: boolean};
const WD = caps as CW[];
const ls = (l: number) => WD.find((w) => w.line === l)!.start;
const wt = (l: number, word: string) => {
  const m = WD.filter((w) => w.line === l && w.text.toLowerCase().replace(/[^a-z0-9-]/g, '').startsWith(word.toLowerCase()));
  return (m[0] ?? WD.find((w) => w.line === l)!).start;
};
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const FA = 0; // shaving field
const FB = -80; // long-hair field (water + cream demo)
const T = {
  hook: 0,
  red: ls(1),
  sec: ls(2),
  tip: ls(3),
  gag: wt(3, 'macam') - 0.1,
  bat: ls(4),
  straw: ls(5),
  water: ls(6),
  pus: ls(7),
  flag: ls(8),
  rev: ls(9),
  cream: ls(10),
  timer: ls(11),
  ing: ls(12),
  body: ls(13),
  cta: ls(14),
};
type St = 'fa' | 'fb' | 'sec' | 'gag' | 'bat' | 'bath';
type Shot = {t0: number; st: St; keys: Key[]};
const SHOTS: Shot[] = [
  {t0: T.hook, st: 'fa', keys: [[0, [2.8, 2.3, -7.8], [0, 0.4, -11.5], 40], [0.95, [2.8, 2.3, 2.6], [0, 0.4, -1.8], 40], [T.red, [2.6, 3.2, 11], [0, 0.3, 5], 42]]},
  {t0: T.red, st: 'fa', keys: [[T.red, [2.2, 4.0, 11], [0, 0.0, 1], 40], [T.red + 2.2, [0.5, 2.8, 8.5], [0, 0, 1.5], 40], [T.sec, [-1.2, 1.8, 6.4], [0, 0.0, 1.5], 40]]},
  {t0: T.sec, st: 'sec', keys: [[T.sec, [SEC_X + 4.5, 3.2, 15], [SEC_X, -1.2, 0], 38], [T.sec + 3, [SEC_X + 1.5, 2.0, 12.5], [SEC_X, -1.0, 0.5], 38], [T.tip, [SEC_X - 2.5, 1.6, 11.5], [SEC_X, -1.0, 1], 38]]},
  {t0: T.tip, st: 'sec', keys: [[T.tip, [SEC_X + 3.0, 1.8, 3.8], [SEC_X + 0.8, 0.42, 0], 36], [T.gag, [SEC_X + 1.7, 1.05, 1.5], [SEC_X + 0.8, 0.45, 0], 36]]},
  {t0: T.gag, st: 'gag', keys: [[T.gag, [GAG_X + 4, 4.5, 9], [GAG_X, 0.6, 0], 40], [T.bat, [GAG_X - 1.5, 2.6, 6.5], [GAG_X, 0.7, 0], 40]]},
  {t0: T.bat, st: 'bat', keys: [[T.bat, [BAT_X + 1.2, 2.4, 10], [BAT_X, 1.0, 0.6], 40], [T.straw, [BAT_X - 0.6, 1.6, 7.0], [BAT_X, 0.9, 0.8], 40]]},
  {t0: T.straw, st: 'fa', keys: [[T.straw, [2.6, 3.2, 7.5], [0, 0, 0.5], 40], [T.water, [0.6, 2.0, 4.8], [0, 0, 0.8], 40]]},
  {t0: T.water, st: 'fb', keys: [[T.water, [FB + 1.5, 4.2, 10.5], [FB, 0.6, 1], 42], [T.pus, [FB - 1.5, 4.6, 9.5], [FB, 0.6, 1], 42]]},
  {t0: T.pus, st: 'fa', keys: [[T.pus, [2.0, 1.4, 4.2], [0.6, 0.1, 1.5], 36], [T.flag, [1.3, 0.8, 2.8], [0.6, 0.12, 1.5], 36]]},
  {t0: T.flag, st: 'fa', keys: [[T.flag, [2.2, 2.6, 10.5], [0, 0.6, 3.6], 40], [T.rev, [0.6, 2.0, 9.0], [0, 0.6, 3.6], 40]]},
  {t0: T.rev, st: 'bath', keys: [[T.rev, [BATH_X - 1.5, 3.2, 14], [BATH_X + 0.3, 2.6, 0], 40], [T.cream, [BATH_X + 0.6, 2.9, 11.5], [BATH_X + 0.6, 2.7, 0], 40]]},
  {t0: T.cream, st: 'fb', keys: [[T.cream, [FB + 2, 4.6, 10.5], [FB, 0.3, 1], 42], [T.timer, [FB - 1.2, 5.0, 10.0], [FB, 0.3, 1], 42]]},
  {t0: T.timer, st: 'fb', keys: [[T.timer, [FB + 0.5, 5.2, 9.0], [FB, 0.2, 1], 40], [T.ing, [FB - 0.5, 4.4, 8.0], [FB, 0.2, 1], 40]]},
  {t0: T.ing, st: 'bath', keys: [[T.ing, [BATH_X + 2.5, 3.4, 12], [BATH_X + 0.4, 2.8, 0], 40], [T.ing + 4.5, [BATH_X - 2.0, 3.0, 12.5], [BATH_X + 0.4, 2.8, 0], 40], [T.body, [BATH_X + 0.6, 2.8, 13], [BATH_X + 0.6, 2.8, 0], 40]]},
  {t0: T.body, st: 'bath', keys: [[T.body, [BATH_X + 0.6, 4.2, 15], [BATH_X + 0.6, 4.4, 0], 42], [T.cta, [BATH_X + 0.6, 4.0, 14], [BATH_X + 0.6, 4.2, 0], 42]]},
  {t0: T.cta, st: 'bath', keys: [[T.cta, [BATH_X + 1.5, 3.0, 13.5], [BATH_X + 0.6, 2.6, 0], 40], [HANACOOL_S, [BATH_X + 0.6, 2.8, 12], [BATH_X + 0.6, 2.6, 0], 40]]},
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
const Spatula: React.FC<{x: number; t: number}> = ({x, t}) => (
  <group position={[x, 0.7, 0.5]} rotation={[0, 0, 0.55 + Math.sin(t * 3) * 0.03]}>
    <mesh position={[0, 3.2, 0]}>
      <boxGeometry args={[0.35, 6.5, 9]} />
      <meshPhysicalMaterial color="#AFD0EC" roughness={0.35} clearcoat={0.7} />
    </mesh>
  </group>
);
const World: React.FC<{t: number; cam: Cam}> = ({t, cam}) => {
  const si = shotAt(t);
  const st = SHOTS[si].st;
  const field = st === 'fa' || st === 'fb';
  const bath = st === 'bath';
  const razorU = si === 0 ? lin(t, 0.25, 1.85) : -1;
  // FB state
  const water = si === 7 ? ss(T.water + 0.1, T.water + 1.4, t) : 0;
  const cream = si === 11 ? ss(T.cream + 0.1, T.cream + 1.0, t) : si === 12 ? 1 : 0;
  const soft = si === 7 ? 0.25 * water : si === 11 ? ss(wt(10, 'lembutkan') - 0.4, wt(10, 'lembutkan') + 1.2, t) : si === 12 ? 1 : 0;
  const wipe = si === 11 ? lin(t, wt(10, 'spatula') - 0.4, wt(10, 'spatula') + 1.6) : 0;
  return (
    <>
      <GlSetup />
      <Backdrop top={bath ? '#CFE3D2' : '#4A1A10'} bot={bath ? '#EEF3EC' : '#E9A672'} />
      <XrayEnv i={bath ? 0.6 : 0.45} />
      <Post cam={cam} env="warm" t={t} bloom={0.1} msaa={4} dofK={0.3} bloomR={0.3} bloomTh={0.95} />
      <hemisphereLight args={[bath ? '#FFFFFF' : '#FFE0C8', bath ? '#A8C0A8' : '#5A2010', bath ? 0.9 : 0.75]} />
      <directionalLight position={[-6, 10, -14]} intensity={bath ? 0.6 : 1.6} color="#FFC890" />
      <directionalLight position={[8, 12, 10]} intensity={bath ? 1.4 : 0.9} color="#FFF1E4" />
      {st === 'fa' && (
        <>
          <Field t={t} cx={FA} razor={razorU} red={si === 1 ? ss(wt(1, 'bintik') - 0.6, wt(1, 'bintik') + 0.8, t) : si === 6 ? 1 : si === 8 ? 0.6 : si === 9 ? 0.5 : 0} strawberry={si === 6 ? ss(wt(5, 'strawberry') - 0.8, wt(5, 'strawberry'), t) : 0} pus={si === 8 ? ss(T.pus + 0.2, T.pus + 1.2, t) : 0} />
          {si === 0 && razorU > 0 && razorU < 1 && <Razor p={[0, 0.25, razorZ(razorU)]} r={[0, Math.PI, 0]} s={0.38} />}
          {si === 9 && (
            <>
              <Cell p={[-0.9, 0.05, 3.8]} s={0.9} t={t} mood="tired" i={0} fan={false} lying={1} />
              <Cell p={[0.6, 0.05, 4.2]} s={0.85} t={t} mood="tired" i={1} fan={false} lying={0.8} />
              <Cell p={[-0.1, 0.0, 3.0]} s={1.0} t={t} mood="tired" i={2} fan={false} flag />
            </>
          )}
          <Horizon cx={FA} />
        </>
      )}
      {st === 'fb' && (
        <>
          <Field t={t} cx={FB} long water={water} cream={cream} soft={soft} wipe={wipe} blade={si === 7 ? lin(t, wt(6, 'blade') - 0.4, wt(6, 'blade') + 0.8) : -1} />
          {si === 11 && wipe > 0 && wipe < 1 && <Spatula x={wipeRef.x} t={t} />}
          <Horizon cx={FB} />
        </>
      )}
      {st === 'sec' && <Section t={t} t0={T.sec} scrape={si === 2 ? lin(t, wt(2, 'pisau') - 0.2, wt(2, 'kikis') + 1.0) : 1.2} flakes={si === 2 ? ss(wt(2, 'pisau'), wt(2, 'pisau') + 0.6, t) : 0} fray={si === 3 ? 1 : 0} />}
      {st === 'gag' && <Gag t={t} rub={ss(T.gag, T.gag + 0.4, t)} />}
      {st === 'bat' && <Battle t={t} heat={0.6 + 0.4 * Math.sin(t * 5) ** 2} />}
      {bath && <Bath t={t} razorOut={si === 10 ? ss(T.rev + 0.1, T.rev + 1.1, t) : 1} prodK={si === 10 ? ss(wt(9, 'cuba') - 0.5, wt(9, 'cuba') + 0.3, t) : 1} splash={si === 10 ? lin(t, wt(9, 'cuba') - 0.4, wt(9, 'cuba') + 1.2) : 0} ing={si === 13 ? ss(T.ing + 0.2, T.ing + 1.5, t) : 0} />}
    </>
  );
};

/* ---------------- 2D overlays ---------------- */
const proj = (cam: THREE.PerspectiveCamera, p: THREE.Vector3) => {
  const q = p.clone().project(cam);
  return {x: ((q.x + 1) / 2) * W, y: ((1 - q.y) / 2) * H, behind: p.clone().applyMatrix4(cam.matrixWorldInverse).z > 0};
};
const ICE = '#7FD3FF';
const PINK = '#FF4F9A';
const Tag: React.FC<{t: number; at: number; until: number; p: THREE.Vector3; cam: THREE.PerspectiveCamera; text: string; dx: number; dy: number; color?: string}> = ({t, at, until, p, cam, text, dx, dy, color = '#FFFFFF'}) => {
  if (t < at || t > until) return null;
  const s = proj(cam, p);
  if (s.behind) return null;
  const k = lin(t, at, at + 0.3) * (1 - lin(t, until - 0.25, until));
  const lx = Math.max(140, Math.min(940, s.x + dx)), ly = Math.max(330, Math.min(1230, s.y + dy));
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: k}}>
        <circle cx={s.x} cy={s.y} r={8} fill="#FFFFFF" />
        <line x1={s.x} y1={s.y} x2={s.x + (lx - s.x) * lin(t, at, at + 0.3)} y2={s.y + (ly - s.y) * lin(t, at, at + 0.3)} stroke="#FFFFFF" strokeWidth={3} />
      </svg>
      <div style={{position: 'absolute', left: lx, top: ly, transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * k})`, opacity: k, background: 'rgba(20,8,4,0.72)', border: '2px solid rgba(255,255,255,0.8)', borderRadius: 14, padding: '10px 22px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 40, color, whiteSpace: 'nowrap', letterSpacing: 1}}>{text}</div>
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
      {sub && <div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: Math.max(32, size * 0.38), color: '#FFF1E4', marginTop: 10, whiteSpace: 'nowrap', WebkitTextStroke: '5px rgba(20,6,2,0.9)', paintOrder: 'stroke'}}>{sub}</div>}
    </div>
  );
};
const Pill: React.FC<{t: number; at: number; until: number; x: number; y: number; text: string; bg?: string; fg?: string; size?: number}> = ({t, at, until, x, y, text, bg = '#FFFFFF', fg = '#16406A', size = 38}) => {
  if (t < at || t > until) return null;
  const {fps} = useVideoConfig();
  const k = spring({frame: (t - at) * fps, fps, config: {damping: 10, stiffness: 200}}) * (1 - lin(t, until - 0.25, until));
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`, background: bg, color: fg, fontFamily: 'Montserrat', fontWeight: 900, fontSize: size, padding: '12px 28px', borderRadius: 999, boxShadow: '0 8px 24px rgba(0,0,0,0.25)', whiteSpace: 'nowrap'}}>{text}</div>;
};
const Disclaimer: React.FC<{t: number; at: number; until: number}> = ({t, at, until}) =>
  t < at || t > until ? null : (
    <div style={{position: 'absolute', left: 90, right: 90, top: 1640, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 600, fontSize: 25, lineHeight: 1.35, color: 'rgba(255,255,255,0.92)', background: 'rgba(0,0,0,0.38)', borderRadius: 12, padding: '8px 16px', opacity: lin(t, at, at + 0.3)}}>
      Produk kosmetik · Uji dulu pada kulit · Jangan biar lebih 10 minit · Jangan guna atas kulit luka atau meradang
    </div>
  );
const Timer: React.FC<{t: number}> = ({t}) => {
  const a = T.timer;
  if (t < a || t > T.ing) return null;
  const k = lin(t, a, a + 0.3) * (1 - lin(t, T.ing - 0.25, T.ing));
  const coarse = t > wt(11, 'kasar') - 0.2;
  const warn = t > wt(11, 'jangan') - 0.2;
  const sweep = ((t - a) * 0.35) % 1;
  const R = 150;
  return (
    <div style={{position: 'absolute', left: 540, top: 640, transform: 'translate(-50%,-50%)', opacity: k, textAlign: 'center'}}>
      <svg width={400} height={400} viewBox="-200 -200 400 400">
        <circle r={R + 26} fill="rgba(8,24,40,0.86)" stroke="#FFFFFF" strokeWidth={4} />
        <circle r={R} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={22} />
        <circle r={R} fill="none" stroke={coarse ? '#FFFFFF' : ICE} strokeWidth={22} strokeLinecap="round" strokeDasharray={`${sweep * 2 * Math.PI * R} 2000`} transform="rotate(-90)" />
        <text y={-8} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={86} fill="#FFFFFF">{coarse ? '8–10' : '5–8'}</text>
        <text y={52} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={40} fill="#FFFFFF">MINIT</text>
      </svg>
      <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 50, color: '#FFFFFF', WebkitTextStroke: '9px rgba(8,24,40,0.95)', paintOrder: 'stroke', marginTop: -6}}>{coarse ? 'BULU KASAR' : 'BULU HALUS'}</div>
      {warn && <div style={{marginTop: 14, display: 'inline-block', background: '#E0262E', color: '#FFFFFF', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 38, padding: '10px 26px', borderRadius: 999, transform: `scale(${0.9 + 0.1 * Math.sin(t * 10)})`}}>⚠ MAKS. 10 MINIT</div>}
    </div>
  );
};
const BodyCards: React.FC<{t: number}> = ({t}) => {
  if (t < T.body || t > T.cta) return null;
  const {fps} = useVideoConfig();
  const icons = [
    // leg, arm, underarm — simple line icons
    'M 40 10 C 34 40 30 70 36 100 L 30 150 L 58 150 L 58 140 L 48 138 L 54 100 C 62 70 64 40 60 10 Z',
    'M 20 40 C 50 30 90 40 120 60 L 150 64 L 150 84 L 118 82 C 90 70 50 64 24 70 Z',
    'M 30 150 L 40 60 C 44 30 70 20 90 26 C 110 34 124 50 140 40 L 150 52 C 128 74 106 60 88 54 C 76 52 70 64 68 80 L 60 150 Z',
  ];
  const lbl = ['KAKI', 'TANGAN', 'KETIAK'];
  const at = [wt(13, 'kaki'), wt(13, 'tangan'), wt(13, 'ketiak')];
  const out = 1 - lin(t, T.cta - 0.3, T.cta);
  return (
    <>
      <Pill t={t} at={wt(13, 'sensitif') - 0.2} until={T.cta} x={540} y={290} text="UNTUK KULIT SENSITIF" bg={PINK} fg="#FFFFFF" size={44} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 400, display: 'flex', justifyContent: 'center', gap: 30, opacity: out}}>
        {lbl.map((l, i) => {
          const k = t < at[i] - 0.15 ? 0 : spring({frame: (t - at[i] + 0.15) * fps, fps, config: {damping: 10, stiffness: 200}});
          return (
            <div key={l} style={{width: 250, height: 290, borderRadius: 28, background: 'rgba(255,255,255,0.95)', boxShadow: '0 14px 40px rgba(0,0,0,0.25)', transform: `translateY(${(1 - k) * 80}px) scale(${k})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12}}>
              <svg width={150} height={160} viewBox="0 0 160 160">
                <path d={icons[i]} fill="#D7ECFA" stroke="#1E5A8A" strokeWidth={5} strokeLinejoin="round" />
              </svg>
              <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 40, color: '#1E3A6A'}}>{l}</div>
            </div>
          );
        })}
      </div>
      {t > wt(13, 'patch') - 0.2 && (
        <div style={{position: 'absolute', left: 760, top: 650, transform: `rotate(-12deg) scale(${1.6 - 0.6 * lin(t, wt(13, 'patch') - 0.2, wt(13, 'patch') + 0.1)})`, opacity: lin(t, wt(13, 'patch') - 0.2, wt(13, 'patch') + 0.05) * out, border: '7px solid #E0262E', color: '#E0262E', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 44, padding: '8px 20px', borderRadius: 12, background: 'rgba(255,255,255,0.85)', textAlign: 'center', lineHeight: 1}}>
          PATCH TEST
          <br />
          DULU
        </div>
      )}
    </>
  );
};
const Cta: React.FC<{t: number}> = ({t}) => {
  if (t < T.cta) return null;
  const {fps} = useVideoConfig();
  const wa = spring({frame: (t - T.cta) * fps, fps, config: {damping: 12, stiffness: 140}});
  const waOut = lin(t, wt(14, 'kalau') - 0.3, wt(14, 'kalau') + 0.2);
  const tag = t > wt(14, 'tekan') - 0.6 ? spring({frame: (t - wt(14, 'tekan') + 0.6) * fps, fps, config: {damping: 8, stiffness: 160}}) : 0;
  const bag = t > wt(14, 'beg') - 0.3 ? spring({frame: (t - wt(14, 'beg') + 0.3) * fps, fps, config: {damping: 9, stiffness: 180}}) : 0;
  return (
    <>
      {/* WhatsApp share card */}
      {waOut < 1 && (
        <div style={{position: 'absolute', left: 540, top: 620, width: 640, transform: `translate(-50%,-50%) translateY(${(1 - wa) * 300 - waOut * 900}px) rotate(${-3 + Math.sin(t * 1.5) * 1.5}deg)`, borderRadius: 30, overflow: 'hidden', background: '#ECE5DD', boxShadow: '0 30px 60px rgba(0,0,0,0.35)'}}>
          <div style={{background: '#075E54', color: '#FFFFFF', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 36, padding: '22px 28px', display: 'flex', alignItems: 'center', gap: 18}}>
            <div style={{width: 58, height: 58, borderRadius: '50%', background: '#F7C6D8', color: '#7A1E4A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32}}>F</div>
            Farah
          </div>
          <div style={{padding: 24}}>
            <div style={{background: '#DCF8C6', borderRadius: 18, padding: 14, marginLeft: 70}}>
              <div style={{height: 220, borderRadius: 12, background: 'radial-gradient(circle at 40% 45%, #C8281E 0 6%, transparent 7%), radial-gradient(circle at 62% 60%, #C8281E 0 5%, transparent 6%), radial-gradient(circle at 30% 70%, #C8281E 0 4%, transparent 5%), linear-gradient(160deg, #B5654A, #7A3A2A)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <div style={{width: 84, height: 84, borderRadius: '50%', background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF', fontSize: 40}}>▶</div>
              </div>
              <div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 36, color: '#1A2A1A', marginTop: 12}}>Farah, tengok ni! 😆</div>
            </div>
          </div>
        </div>
      )}
      <Big t={t} at={T.cta + 0.3} until={wt(14, 'kalau')} y={300} text="HANTAR DEKAT KAWAN!" size={72} color="#FFFFFF" />
      {/* SALE tag + yellow bag */}
      {tag > 0 && (
        <div style={{position: 'absolute', left: 860, top: 420, transform: `rotate(${10 + Math.sin(t * 3) * 6}deg) scale(${tag})`, transformOrigin: '50% 0%'}}>
          <div style={{width: 3, height: 70, background: '#444', margin: '0 auto'}} />
          <div style={{background: '#E0262E', color: '#FFFFFF', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 50, padding: '14px 26px', borderRadius: 14, textAlign: 'center', lineHeight: 1, boxShadow: '0 10px 24px rgba(0,0,0,0.3)'}}>
            SALE
            <div style={{fontSize: 26, marginTop: 6}}>SEKARANG</div>
          </div>
        </div>
      )}
      {bag > 0 && (
        <>
          <div style={{position: 'absolute', left: 90, top: 1560, transform: `scale(${bag})`, width: 150, height: 150, borderRadius: 26, background: '#FFD21E', boxShadow: '0 12px 30px rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <svg width={90} height={90} viewBox="0 0 90 90">
              <path d="M 15 30 L 75 30 L 70 82 L 20 82 Z" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth={5} strokeLinejoin="round" />
              <path d="M 32 32 C 32 12, 58 12, 58 32" fill="none" stroke="#1A1A1A" strokeWidth={5} />
            </svg>
          </div>
          <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
            <path d={`M 470 1420 C 380 1460, 300 1520, ${255 + Math.sin(t * 6) * 8} 1585`} fill="none" stroke="#FFD21E" strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray={`${bag} 2`} />
            <path d={`M ${230 + Math.sin(t * 6) * 8} 1560 L ${255 + Math.sin(t * 6) * 8} 1595 L ${290 + Math.sin(t * 6) * 8} 1572`} fill="none" stroke="#FFD21E" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" opacity={bag} />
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
          {w.text}
        </span>
      ))}
    </div>
  );
};

export const HanaCoolVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  const si = shotAt(t);
  const cam = PATHS[si](t);
  const pc = makeCam(cam);
  const since = t - SHOTS[si].t0;
  const flash = si > 0 && SHOTS[si].st !== SHOTS[si - 1].st && since < 0.22 ? 1 - since / 0.22 : 0;
  const fade = lin(t, HANACOOL_S - 0.6, HANACOOL_S);
  return (
    <AbsoluteFill style={{background: '#1A0804'}}>
      <ThreeCanvas width={width} height={height} camera={{fov: cam.fov, position: [cam.pos.x, cam.pos.y, cam.pos.z], near: 0.05, far: 600}} gl={{antialias: true, preserveDrawingBuffer: true, localClippingEnabled: true} as never}>
        <World t={t} cam={cam} />
      </ThreeCanvas>
      {/* labels with leader lines */}
      <Tag t={t} cam={pc} at={wt(2, 'lapisan')} until={T.tip} p={secPt('cor')} text="LAPISAN ATAS KULIT" dx={-120} dy={-330} />
      <Tag t={t} cam={pc} at={wt(3, 'keras') - 0.2} until={T.gag} p={V(SEC_X + 0.8, 0.56, 0)} text="HUJUNG TUMPUL & KERAS" dx={-60} dy={-320} />
      <Tag t={t} cam={pc} at={T.gag + 0.3} until={T.bat} p={gagPt()} text="GESEL!" dx={180} dy={-300} color="#FFB070" />
      <Tag t={t} cam={pc} at={wt(10, 'lembutkan')} until={T.timer} p={V(FB + 2, 1.2, 1)} text="BULU JADI LEMBUT" dx={-120} dy={-330} color={ICE} />
      {/* big text beats */}
      <Big t={t} at={0.25} until={T.red} text="FARAH CUKUR KERING" size={74} />
      <Big t={t} at={wt(1, 'bintik') - 0.1} until={wt(1, 'kertas') - 0.1} text="BINTIK MERAH!" color="#FF6A55" />
      <Big t={t} at={wt(1, 'kertas') - 0.1} until={T.sec} text="MACAM KERTAS PASIR" size={74} color="#FFD8B0" />
      <Big t={t} at={wt(2, 'kikis') - 0.1} until={T.tip} y={300} text="KULIT TERKIKIS" size={80} color="#FFB08A" />
      <Big t={t} at={T.gag + 0.1} until={wt(3, 'seluar')} text="MACAM BERUS DAWAI" size={74} />
      <Big t={t} at={wt(3, 'seluar')} until={T.bat} text="SELUAR KETAT" sub="GESEL KULIT NIPIS" size={84} color="#9CC4FF" />
      <Big t={t} at={T.bat + 0.1} until={wt(4, 'siapa')} y={330} text="WEH PANAS!" size={96} color="#FFB050" />
      <Big t={t} at={wt(4, 'lapisan') - 0.1} until={T.straw} y={470} text="LAPISAN PELINDUNG BOCOR!" size={58} color="#FFFFFF" />
      <Big t={t} at={wt(5, 'radang') - 0.1} until={wt(5, 'strawberry') - 0.1} text="RADANG + PEDIH" size={84} color="#FF6A55" />
      <Big t={t} at={wt(5, 'strawberry') - 0.1} until={T.water} text="STRAWBERRY SKIN" size={84} color="#FF8A9A" />
      <Pill t={t} at={wt(6, 'air') - 0.1} until={T.pus} x={540} y={360} text="💧 AIR SUAM" bg="#FFFFFF" fg="#1E5A8A" size={46} />
      <Pill t={t} at={wt(6, 'blade') - 0.1} until={T.pus} x={540} y={460} text="🪒 BLADE BARU" bg="#FFFFFF" fg="#1E5A8A" size={46} />
      <Big t={t} at={wt(7, 'bernanah') - 0.1} until={T.flag} y={380} text="⚠ BERNANAH" sub="= TERUS JUMPA DOKTOR" size={86} color="#FF5A4A" />
      <Big t={t} at={T.flag + 0.2} until={T.rev} y={360} text="“BAGI KAMI YANG" sub="SEJUK-SEJUK!”" size={70} color="#BFE8FF" />
      <Pill t={t} at={wt(9, 'hana') - 0.1} until={T.cream} x={540} y={240} text="3x SOOTHING COMPLEX" bg={PINK} fg="#FFFFFF" size={44} />
      <Big t={t} at={wt(10, 'tak') - 0.1} until={wt(10, 'lembutkan') - 0.2} y={330} text="TAK HIRIS KULIT" size={78} color={ICE} />
      <Timer t={t} />
      {/* ingredients */}
      {[
        ['CENTELLA', 'centella', 250, 250],
        ['BISABOLOL', 'bisabolol', 820, 250],
        ['ALOE VERA', 'aloe', 250, 340],
        ['NIACINAMIDE', 'niacinamide', 800, 340],
        ['GLYCERIN', 'glycerin', 250, 430],
        ['TREHALOSE', 'trehalose', 820, 430],
        ['🌹 SPRING ROSE', 'spring', 540, 520],
      ].map(([txt, w, x, y]) => (
        <Pill key={txt as string} t={t} at={wt(12, w as string) - 0.1} until={T.body} x={x as number} y={y as number} text={txt as string} bg={txt === '🌹 SPRING ROSE' ? PINK : '#FFFFFF'} fg={txt === '🌹 SPRING ROSE' ? '#FFFFFF' : '#1E5A8A'} size={36} />
      ))}
      <BodyCards t={t} />
      <Cta t={t} />
      <Disclaimer t={t} at={T.cream} until={T.cta} />
      <Sub t={t} />
      <AbsoluteFill style={{background: '#FFFFFF', opacity: flash * 0.55, pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: '#000000', opacity: fade}} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('hanacool/audio.mp3')} />
    </AbsoluteFill>
  );
};
