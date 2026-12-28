// Style 10 v2 — Clay Science & Fiqh Explainer, matched to the user's reference: dark-green Malaysian
// bathroom (Peranakan tiles, terrazzo, glowing carved arch window, palm-leaf shadows + blurred palm
// fronds in the foreground), our own clay character Haziq, orange-cut toilet with teal water, amber
// droplets, rusty-zinc hail, crown splash, blue-water test lab with a 4-column counter, night graves
// with a lantern + the hadith text, then the real book. Serif captions on top with gold keywords.
// Figures/citation exactly as the user's script says; Tengah/Tepi columns stay "–" (no figure given).
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {camPath, Cam, Env, makeCam, Post, W, H} from './s5/world5';
import {Haziq, HExpr, HPose} from './c10/haziq';
import {
  BathLights,
  Bathroom,
  Book3D,
  Crown,
  DeskLights,
  DeskSet,
  FloorBeads,
  KainBeads,
  Lab,
  LabLights,
  LAB_NOZZLE,
  Motes,
  NightLights,
  NightSet,
  Splash,
  Stream,
  streamPoint,
  TEST_SPOTS,
  TestRings,
  Toilet,
  useTexReady,
  WATER_Y,
  ZincHail,
} from './c10/sets10';
import {Handle3} from './s3/ui3';
import {BeliBag} from './s3/art-mg';
import captions from './captions-solat10.json';

export const SOLAT10_S = 68.3;
type Word = {text: string; start: number; end: number; seg: number; who: string};
const words = captions as Word[];
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const GOLD = '#F4C25B';
const SERIF = '"DM Serif Display", serif';
const wt = (seg: number, prefix: string) => words.find((w) => w.seg === seg && w.text.toLowerCase().replace(/[^a-z0-9,.]/g, '').startsWith(prefix.toLowerCase()))?.start ?? 0;
const haziqTalk = (t: number) => words.some((w) => w.who === 'H' && t >= w.start && t < w.end - 0.03);

/* ---------- world setup ---------- */
const Setup: React.FC<{bg: string; fog?: number}> = ({bg, fog = 0.08}) => {
  const {gl, scene} = useThree();
  React.useMemo(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.VSMShadowMap;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
  }, [gl]);
  gl.toneMappingExposure = 1.05;
  scene.background = new THREE.Color(bg);
  scene.fog = new THREE.FogExp2(bg, fog);
  return null;
};
const toScreen = (c: Cam, p: [number, number, number]) => {
  const q = new THREE.Vector3(...p).project(makeCam(c));
  return {x: ((q.x + 1) / 2) * W, y: ((1 - q.y) / 2) * H};
};

/* ---------- character placements ---------- */
const HZ: [number, number, number] = [-0.5, 0, 0.05]; // standing at the toilet, facing +x
const GROIN: [number, number, number] = [-0.31, 0.79, 0.05];
const WATER_HIT: [number, number, number] = [-0.02, WATER_Y, -0.02];
const BREAK = 0.27; // stream breaks into drops ~15 cm out
const SIT_FROM: [number, number, number] = [0, 0.47, 0.06];
const SIT_TO: [number, number, number] = [0, WATER_Y, 0.04];

/* ---------- overlays ---------- */
const PalmFront: React.FC<{t: number; side?: 'both' | 'left' | 'right'}> = ({t, side = 'both'}) => {
  const sway = Math.sin(t * 0.9) * 2.5;
  const frond = (key: string, x: number, y: number, rot: number, s: number, flip: boolean) => (
    <g key={key} transform={`translate(${x} ${y}) rotate(${rot + sway}) scale(${flip ? -s : s} ${s})`}>
      <path d="M0 0 C 120 40 260 120 420 260" stroke="#183A28" strokeWidth={10} fill="none" />
      {Array.from({length: 13}, (_, i) => {
        const u = i / 12;
        const px = 30 + u * 380;
        const py = 10 + u * u * 240;
        const len = 150 - u * 70;
        return (
          <g key={i}>
            <path d={`M${px} ${py} q ${len * 0.5} ${-len * 0.55} ${len} ${-len * 0.35} q ${-len * 0.55} ${len * 0.15} ${-len} ${len * 0.35}z`} fill="#1F4A30" />
            <path d={`M${px} ${py} q ${-len * 0.15} ${len * 0.65} ${len * 0.15} ${len * 0.95} q ${-len * 0.05} ${-len * 0.6} ${-len * 0.15} ${-len * 0.95}z`} fill="#1A4029" />
          </g>
        );
      })}
    </g>
  );
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, filter: 'blur(14px)', opacity: 0.92}}>
      {side !== 'right' && frond('l', -60, -40, 12, 1.25, false)}
      {side !== 'left' && frond('r', W + 60, -20, -14, 1.15, true)}
    </svg>
  );
};
const Grain: React.FC<{f: number}> = ({f}) => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: 0.16, pointerEvents: 'none'}}>
    <filter id="gr">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 50} />
    </filter>
    <rect width={W} height={H} filter="url(#gr)" />
  </svg>
);
const Pop: React.FC<{at: number; until?: number; t: number; children: React.ReactNode}> = ({at, until = 999, t, children}) => {
  if (t < at || t >= until) return null;
  const k = Easing.out(Easing.back(1.8))(lin(t, at, at + 0.3));
  return <div style={{transform: `scale(${0.5 + 0.5 * k})`, opacity: Math.min(1, k * 2)}}>{children}</div>;
};
const At: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)'}}>{children}</div>;
const SerifLabel: React.FC<{text: string; size?: number; color?: string}> = ({text, size = 64, color = '#FFFFFF'}) => (
  <div style={{fontFamily: SERIF, fontSize: size, color, whiteSpace: 'nowrap', textShadow: '0 4px 18px rgba(0,0,0,0.6), 0 0 3px rgba(0,0,0,0.6)'}}>{text}</div>
);
const Measure: React.FC<{c: Cam; a: [number, number, number]; b: [number, number, number]; k: number; label?: string; dx?: number; labelSide?: 1 | -1}> = ({c, a, b, k, label, dx = 0, labelSide = 1}) => {
  if (k <= 0) return null;
  const A = toScreen(c, a);
  const B = toScreen(c, b);
  A.x += dx;
  B.x += dx;
  const E = {x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k};
  const nx = -(B.y - A.y);
  const ny = B.x - A.x;
  const nl = Math.hypot(nx, ny) || 1;
  const tx = (nx / nl) * 18;
  const ty = (ny / nl) * 18;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.6))'}}>
      <g stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round">
        <line x1={A.x - tx} y1={A.y - ty} x2={A.x + tx} y2={A.y + ty} />
        <line x1={A.x} y1={A.y} x2={E.x} y2={E.y} />
        {k >= 1 && <line x1={B.x - tx} y1={B.y - ty} x2={B.x + tx} y2={B.y + ty} />}
      </g>
      {label && k >= 1 && (
        <text x={(A.x + B.x) / 2 + labelSide * 28} y={(A.y + B.y) / 2 + 20} textAnchor={labelSide > 0 ? 'start' : 'end'} fontFamily="DM Serif Display" fontSize={64} fill={GOLD} stroke="rgba(0,0,0,0.35)" strokeWidth={6} paintOrder="stroke">
          {label}
        </text>
      )}
    </svg>
  );
};
const Arrow2: React.FC<{c: Cam; a: [number, number, number]; b: [number, number, number]; k: number}> = ({c, a, b, k}) => {
  if (k <= 0) return null;
  const A = toScreen(c, a);
  const B = toScreen(c, b);
  const E = {x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k};
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.6))'}}>
      <g stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round">
        <line x1={A.x} y1={A.y} x2={E.x} y2={E.y} />
        <path d={`M${A.x - 16} ${A.y + 16} L${A.x} ${A.y} L${A.x + 16} ${A.y + 16}`} />
        {k >= 1 && <path d={`M${B.x - 16} ${B.y - 16} L${B.x} ${B.y} L${B.x + 16} ${B.y - 16}`} />}
      </g>
    </svg>
  );
};
const Pointer: React.FC<{c: Cam; p: [number, number, number]; text: string; t: number; at: number}> = ({c, p, text, t, at}) => {
  if (t < at) return null;
  const P = toScreen(c, p);
  const k = lin(t, at, at + 0.35);
  const L = {x: P.x + 190, y: P.y - 130};
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: k, filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.6))'}}>
      <line x1={P.x} y1={P.y} x2={P.x + (L.x - P.x) * k} y2={P.y + (L.y - P.y) * k} stroke="#FFFFFF" strokeWidth={3} />
      <circle cx={P.x} cy={P.y} r={7} fill="#FFFFFF" />
      <text x={L.x + 10} y={L.y - 6} fontFamily="DM Serif Display" fontSize={46} fill="#FFFFFF">
        {text}
      </text>
    </svg>
  );
};
const Pointer2D: React.FC<{x: number; y: number; lx: number; ly: number; text: string; t: number; at: number}> = ({x, y, lx, ly, text, t, at}) => {
  if (t < at) return null;
  const k = lin(t, at, at + 0.35);
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: k, filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.6))'}}>
      <line x1={x} y1={y} x2={x + (lx - x) * k} y2={y + (ly - y) * k} stroke="#FFFFFF" strokeWidth={3} />
      <circle cx={x} cy={y} r={7} fill="#FFFFFF" />
      <text x={lx} y={ly - 14} textAnchor="middle" fontFamily="DM Serif Display" fontSize={50} fill="#FFFFFF">
        {text}
      </text>
    </svg>
  );
};
const rr = (i: number) => {
  const v = Math.sin(i * 127.1 + 31.7) * 43758.5453;
  return v - Math.floor(v);
};
// 2D amber droplets jumping out of the bowl in the wide plate + beads gathering on the floor
const Spray2D: React.FC<{t: number; ox: number; oy: number; amount: number; floor: number}> = ({t, ox, oy, amount, floor}) => {
  const n = Math.round(46 * amount);
  const drops = Array.from({length: n}, (_, i) => {
    const T = 0.55 + rr(i) * 0.4;
    const age = (t + rr(i + 9) * T) % T;
    const vx = (rr(i + 3) - 0.55) * 900;
    const vy = -(500 + rr(i + 5) * 650);
    const x = ox + (rr(i + 7) - 0.5) * 90 + vx * age;
    const y = oy + vy * age + 2600 * age * age;
    return {x, y, r: 5 + rr(i + 11) * 6, a: y < 1880};
  });
  const beads = Array.from({length: Math.round(130 * floor)}, (_, i) => {
    const a = rr(i + 40) * Math.PI;
    const d = 40 + Math.pow(rr(i + 41), 1.4) * 330;
    return {x: ox + Math.cos(a) * d * 1.4 - 40, y: 1560 + Math.sin(a) * d * 0.55 + rr(i + 42) * 60, r: 4 + rr(i + 43) * 7};
  });
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs>
        <radialGradient id="amb" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFF4B0" />
          <stop offset="45%" stopColor="#F3B61F" />
          <stop offset="100%" stopColor="#B87808" />
        </radialGradient>
      </defs>
      {beads.map((b, i) => (
        <ellipse key={`b${i}`} cx={b.x} cy={b.y} rx={b.r} ry={b.r * 0.55} fill="url(#amb)" opacity={0.95} />
      ))}
      {drops.filter((d) => d.a).map((d, i) => (
        <ellipse key={i} cx={d.x} cy={d.y} rx={d.r} ry={d.r * 1.2} fill="url(#amb)" />
      ))}
    </svg>
  );
};
const Measure2D: React.FC<{x: number; y1: number; y2: number; k: number; label: string}> = ({x, y1, y2, k, label}) => {
  if (k <= 0) return null;
  const e = y1 + (y2 - y1) * k;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.7))'}}>
      <g stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round">
        <line x1={x - 18} y1={y1} x2={x + 18} y2={y1} />
        <line x1={x} y1={y1} x2={x} y2={e} />
        {k >= 1 && <line x1={x - 18} y1={y2} x2={x + 18} y2={y2} />}
      </g>
      {k >= 1 && (
        <text x={x - 30} y={(y1 + y2) / 2 + 22} textAnchor="end" fontFamily="DM Serif Display" fontSize={66} fill={GOLD} stroke="rgba(0,0,0,0.55)" strokeWidth={8} paintOrder="stroke">
          {label}
        </text>
      )}
    </svg>
  );
};
const Plate: React.FC<{t: number; from: number; to: number; p: NonNullable<Shot['plate']>; talk: boolean}> = ({t, from, to, p, talk}) => {
  const k = Easing.inOut(Easing.sin)(lin(t, from, to));
  const z = p.z0 + (p.z1 - p.z0) * k;
  const sx = Math.sin(t * 1.7) * 3 + Math.sin(t * 3.1) * 1.5;
  const sy = Math.cos(t * 1.3) * 3;
  const bob = talk ? 1 + Math.abs(Math.sin(t * 15)) * 0.006 : 1;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#1E2E24'}}>
      <div style={{position: 'absolute', width: W, height: H, transform: `translate(${(p.ox ?? 0) + sx}px, ${(p.oy ?? 0) + sy}px) scale(${(p.flip ? -1 : 1) * z * bob}, ${z * bob})`, transformOrigin: '50% 45%'}}>
        <Img src={staticFile(p.src)} style={{position: 'absolute', width: W, height: H, objectFit: 'cover'}} />
        {p.over?.(t)}
      </div>
    </AbsoluteFill>
  );
};
const fmt = (v: number, dec: number) => (dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US'));
const Count: React.FC<{t: number; a: number; b: number; to: number; dec?: number}> = ({t, a, b, to, dec = 0}) => <>{t < a ? '–' : fmt(to * Easing.out(Easing.cubic)(lin(t, a, b)), dec)}</>;
const LabHeader: React.FC<{t: number}> = ({t}) => {
  const cols: {name: string; node: React.ReactNode; hot: boolean}[] = [
    {name: 'Belakang', node: <><Count t={t} a={30.48} b={31.5} to={7500} />{t > 31.5 ? '+' : ''}</>, hot: t >= 30.48 && t < 32.08},
    {name: 'Tengah', node: '–', hot: false},
    {name: 'Tepi', node: '–', hot: false},
    {name: 'Depan', node: <Count t={t} a={33.06} b={33.7} to={277} />, hot: t >= 33.06},
  ];
  return (
    <div style={{position: 'absolute', top: 470, left: 60, right: 60, display: 'flex', justifyContent: 'space-around', opacity: lin(t, 27.6, 28.0)}}>
      {cols.map((c, i) => (
        <div key={i} style={{textAlign: 'center', flex: 1, borderLeft: i ? '2px solid rgba(255,255,255,0.35)' : 'none'}}>
          <div style={{fontFamily: SERIF, fontSize: 72, color: c.hot ? (i === 3 ? '#7BE0A0' : '#FF6B5B') : '#FFFFFF', textShadow: '0 4px 14px rgba(0,0,0,0.45)'}}>{c.node}</div>
          <div style={{fontFamily: SERIF, fontSize: 34, color: 'rgba(255,255,255,0.9)'}}>{c.name}</div>
        </div>
      ))}
    </div>
  );
};

/* ---------- shots ---------- */
type Shot = {plate?: {src: string; flip?: boolean; z0: number; z1: number; ox?: number; oy?: number; over?: (t: number) => React.ReactNode}; from: number; to: number; mul?: number; env: Env; bg: string; fog?: number; whip?: boolean; palms?: 'both' | 'left' | 'right' | 'none'; cam: (t: number) => Cam; three: (t: number) => React.ReactNode; ui?: (t: number, c: Cam) => React.ReactNode};
const standing = (t: number, extra?: React.ReactNode, o: {kain?: number; floor?: number; splash?: number; power?: number} = {}) => (
  <>
    <BathLights />
    <Bathroom />
    <Toilet />
    <Haziq p={HZ} ry={Math.PI / 2} pose="standToilet" expr="calm" look={[0, 0.25]} t={t} />
    <Stream t={t} from={GROIN} to={WATER_HIT} breakAt={BREAK} />
    <Splash t={t} at={[WATER_HIT[0], WATER_Y + 0.02, WATER_HIT[2]]} amount={o.splash ?? 0.9} power={o.power ?? 1} />
    <FloorBeads k={o.floor ?? 1} c={[-0.05, 0.05]} r0={0.2} r1={0.85} n={240} />
    {o.kain !== undefined && <KainBeads k={o.kain} p={HZ} face={Math.PI / 2} />}
    <Motes t={t} />
    {extra}
  </>
);
const sitting = (t: number, amount: number) => (
  <>
    <BathLights />
    <Bathroom win={false} />
    <group rotation={[0, Math.PI / 2, 0]}>
      <Toilet />
    </group>
    <Haziq p={[0, 0, -0.02]} pose="sit" expr="calm" look={[0, 0.15]} t={t} />
    <Stream t={t} from={SIT_FROM} to={SIT_TO} breakAt={0.95} speed={0.9} arc={0} r={0.009} />
    <Splash t={t} at={[SIT_TO[0], WATER_Y + 0.01, SIT_TO[2]]} amount={amount} power={0.32} />
    <Motes t={t} />
  </>
);

const SHOTS: Shot[] = [
  /* 0 — wide (user's plate, from behind): droplets jump out of the bowl */
  {
    plate: {src: 'solat10/haziq-wide.jpg', z0: 1.0, z1: 1.07, over: (t) => <Spray2D t={t} ox={725} oy={1262} amount={0.6 + 0.4 * lin(t, 0.3, 2.0)} floor={lin(t, 0.4, 2.5) * 0.6} />},
    palms: 'left',
    from: 0,
    mul: 1.35,
    to: 2.56,
    env: 'room',
    bg: '#2E4A3A',
    cam: camPath([
      [0, [0.2, 1.05, 3.0], [-0.12, 0.78, -0.1], 38],
      [2.56, [0.15, 1.0, 2.6], [-0.12, 0.76, -0.1], 37],
    ]),
    three: (t) => standing(t, null, {floor: lin(t, 0.3, 2.5) * 0.5}),
  },
  /* 1 — macro floor: amber beads raining & piling on terrazzo */
  {
    from: 2.56,
    mul: 1.6,
    to: 5.48,
    env: 'room',
    bg: '#2E4A3A',
    cam: camPath([
      [2.56, [0.42, 0.32, 0.95], [-0.08, 0.03, 0.18], 40],
      [5.48, [0.34, 0.26, 0.8], [-0.08, 0.03, 0.18], 38],
    ]),
    three: (t) => standing(t, null, {floor: 0.35 + 0.65 * lin(t, 2.56, 5.2), splash: 1.4, power: 1.1}),
  },
  /* 2 — kain hem & selipar get hit */
  {
    from: 5.48,
    mul: 1.7,
    to: 7.08,
    env: 'room',
    bg: '#2E4A3A',
    cam: camPath([
      [5.48, [-0.05, 0.3, 0.72], [-0.4, 0.22, 0.05], 34],
      [7.08, [-0.1, 0.28, 0.64], [-0.4, 0.22, 0.05], 32],
    ]),
    three: (t) => standing(t, null, {kain: lin(t, 5.5, 6.9), splash: 1.2}),
  },
  /* 3 — Haziq close-up (user's ChatGPT plate): "Halus sangat…" → "Eh? Tak rasa apa pun!" */
  {
    from: 7.08,
    to: 9.1,
    env: 'room',
    bg: '#2E4A3A',
    plate: {src: 'solat10/haziq-confused.jpg', z0: 1.0, z1: 1.09, oy: -20},
    palms: 'left',
    cam: camPath([[7.08, [0, 1.5, 1], [0, 1.5, 0], 30]]),
    three: () => null,
    ui: (t) => <Pointer2D x={300} y={760} lx={150} ly={600} text="Haziq" t={t} at={7.3} />,
  },
  /* 4 — the stakes: our own note card with highlighter, over the dim wide plate */
  {
    plate: {src: 'solat10/haziq-wide.jpg', z0: 1.07, z1: 1.12, over: (t) => <Spray2D t={t} ox={725} oy={1262} amount={0.8} floor={1} />},
    palms: 'left',
    from: 9.1,
    mul: 1.3,
    to: 12.7,
    env: 'roomNight',
    bg: '#22362B',
    cam: camPath([
      [9.1, [0.2, 1.05, 3.0], [-0.12, 0.78, -0.1], 38],
      [12.7, [0.15, 1.0, 2.7], [-0.12, 0.78, -0.1], 38],
    ]),
    three: (t) => standing(t),
    ui: (t) => {
      const h1 = Easing.out(Easing.cubic)(lin(t, wt(3, 'najis'), wt(3, 'najis') + 0.45));
      const h2 = Easing.out(Easing.cubic)(lin(t, wt(4, 'tak'), wt(4, 'tak') + 0.5));
      const HL = ({children, h}: {children: React.ReactNode; h: number}) => (
        <span style={{position: 'relative', display: 'inline-block'}}>
          <span style={{position: 'absolute', left: -6, right: `${(1 - h) * 100}%`, top: '20%', bottom: '2%', background: 'rgba(214,255,60,0.85)', borderRadius: 4}} />
          <span style={{position: 'relative'}}>{children}</span>
        </span>
      );
      return (
        <>
          <AbsoluteFill style={{background: 'rgba(8,14,10,0.5)'}} />
          <At x={540} y={980}>
            <Pop at={9.15} t={t}>
              <div style={{width: 840, background: '#F6F1E4', borderRadius: 10, padding: '54px 58px', boxShadow: '0 40px 70px rgba(0,0,0,0.55)', transform: `rotate(-3deg) translateY(${(1 - lin(t, 9.1, 9.5)) * 60}px)`, color: '#24302A', fontFamily: SERIF}}>
                <div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 28, letterSpacing: 5, color: '#3D8A4A', marginBottom: 18}}>NAJIS &amp; PERCIKAN</div>
                <div style={{fontSize: 62, lineHeight: 1.32}}>
                  Percikan air kencing dikira <HL h={h1}>najis</HL>.
                </div>
                <div style={{fontSize: 62, lineHeight: 1.32, marginTop: 12}}>
                  Kalau terkena, solat boleh jadi <HL h={h2}>tak sah</HL>.
                </div>
              </div>
            </Pop>
          </At>
        </>
      );
    },
  },
  /* 5 — low angle up at Haziq: "Kenapa…?" / "Satu, tinggi!" */
  {
    from: 12.7,
    mul: 1.4,
    to: 15.42,
    env: 'room',
    bg: '#2E4A3A',
    whip: true,
    cam: camPath([
      [12.7, [0.55, 0.12, 1.15], [-0.35, 1.0, -0.05], 44],
      [15.42, [0.5, 0.1, 1.0], [-0.35, 0.95, -0.05], 44],
    ]),
    three: (t) => standing(t),
    ui: (t, c) => (
      <>
        <At x={760} y={720}>
          <Pop at={12.9} until={14.02} t={t}>
            <div style={{fontFamily: SERIF, fontSize: 150, color: GOLD, textShadow: '0 6px 20px rgba(0,0,0,0.5)', transform: `rotate(${Math.sin(t * 4) * 6}deg)`}}>?</div>
          </Pop>
        </At>
        <Arrow2 c={c} a={[-0.31, 0.79, 0.2]} b={[-0.31, 0.0, 0.2]} k={lin(t, wt(6, 'tinggi'), wt(6, 'tinggi') + 0.4)} />
      </>
    ),
  },
  /* 6 — front cutaway: 60 cm drop, 3.5 m/s impact */
  {
    from: 15.42,
    mul: 1.5,
    to: 19.44,
    env: 'room',
    bg: '#2E4A3A',
    cam: camPath([
      [15.42, [0.02, 0.6, 1.5], [-0.06, 0.5, -0.1], 36],
      [19.44, [0.0, 0.52, 1.3], [-0.05, 0.45, -0.1], 34],
    ]),
    three: (t) => standing(t, null, {splash: t > 16.8 ? 1.6 : 0.8, power: t > 16.8 ? 1.25 : 0.9}),
    ui: (t, c) => (
      <>
        <Measure c={c} a={[-0.42, 0.79, 0.25]} b={[-0.42, WATER_Y, 0.25]} k={lin(t, 15.6, 16.1)} label="60 cm" labelSide={-1} dx={-10} />
        <At x={toScreen(c, WATER_HIT).x + 150} y={toScreen(c, WATER_HIT).y - 70}>
          <Pop at={wt(8, '3.5')} t={t}>
            <SerifLabel text="3.5 m/s" size={70} color={GOLD} />
          </Pop>
        </At>
      </>
    ),
  },
  /* 7 — macro: the stream breaks into beads after 15 cm */
  {
    from: 19.44,
    mul: 1.5,
    to: 22.8,
    env: 'room',
    bg: '#2E4A3A',
    cam: camPath([
      [19.44, [-0.02, 0.6, 0.58], [-0.2, 0.68, 0.04], 32],
      [22.8, [-0.06, 0.6, 0.5], [-0.2, 0.67, 0.04], 30],
    ]),
    three: (t) => (
      <>
        <BathLights />
        <Bathroom />
        <Toilet />
        <Stream t={t} from={GROIN} to={WATER_HIT} breakAt={BREAK} speed={0.55} r={0.012} />
      </>
    ),
    ui: (t, c) => <Measure c={c} a={streamPoint(GROIN, WATER_HIT, 0.0)} b={streamPoint(GROIN, WATER_HIT, BREAK)} k={lin(t, wt(9, '15') - 0.1, wt(9, '15') + 0.35)} label="15 cm" />,
  },
  /* 8 — hail on a rusty zinc roof */
  {
    from: 22.8,
    mul: 1.5,
    to: 24.3,
    env: 'cafe',
    bg: '#5A4A40',
    fog: 0.12,
    whip: true,
    palms: 'none',
    cam: camPath([
      [22.8, [0.0, 0.42, 1.35], [0, 0.0, -0.1], 38],
      [24.3, [0.05, 0.36, 1.2], [0, 0.0, -0.1], 36],
    ]),
    three: (t) => (
      <>
        <hemisphereLight args={['#FFE7C8', '#5A4636', 1.0]} />
        <directionalLight position={[1.5, 2.5, -1]} intensity={2.2} color="#FFE2B0" castShadow shadow-mapSize={[1024, 1024]} />
        <ZincHail t={t} />
      </>
    ),
  },
  /* 9 — crown splash (slow-mo) */
  {
    from: 24.3,
    mul: 2.2,
    to: 26.42,
    env: 'ice',
    bg: '#E8E0CC',
    fog: 0.12,
    palms: 'none',
    cam: camPath([
      [24.3, [0, 0.24, 0.95], [0, 0.1, 0], 30],
      [26.42, [0.04, 0.2, 0.75], [0, 0.12, 0], 28],
    ]),
    three: (t) => (
      <>
        <hemisphereLight args={['#FFF6E6', '#7FB8B0', 1.2]} />
        <directionalLight position={[-1, 2, 1.5]} intensity={2.2} />
        <pointLight position={[0.4, 0.5, 0.4]} intensity={1.2} color="#FFE2B0" />
        <Crown k={lin(t, 24.3, 26.3)} />
      </>
    ),
  },
  /* 10 — drops fly back onto the kain */
  {
    from: 26.42,
    mul: 1.6,
    to: 27.42,
    env: 'room',
    bg: '#2E4A3A',
    cam: camPath([
      [26.42, [-0.02, 0.36, 0.7], [-0.36, 0.3, 0.05], 34],
      [27.42, [-0.06, 0.34, 0.62], [-0.36, 0.3, 0.05], 32],
    ]),
    three: (t) => standing(t, <Splash t={t * 0.8} at={[-0.15, 0.3, 0.05]} amount={0.8} power={0.6} seed={7} size={1.3} />, {kain: 1, splash: 1.4}),
  },
  /* 11 — blue-water test lab */
  {
    from: 27.42,
    mul: 1.25,
    to: 34.36,
    env: 'med',
    bg: '#3E6A67',
    whip: true,
    palms: 'none',
    cam: camPath([
      [27.42, [0.25, 0.85, 1.9], [-0.18, 0.5, -0.1], 36],
      [30.2, [0.2, 0.75, 1.5], [-0.12, 0.45, -0.1], 34],
      [32.08, [0.15, 0.62, 1.05], [-0.04, 0.38, -0.1], 34],
      [34.36, [0.1, 0.7, 1.4], [-0.1, 0.42, -0.1], 34],
    ]),
    three: (t) => {
      const best = t >= 32.08;
      const spot = best ? TEST_SPOTS[3] : TEST_SPOTS[0];
      const on = t > 28.2;
      return (
        <>
          <LabLights />
          <Lab />
          <Toilet cutColor="#E5B04C" water="#BFE6EE" tank={false} />
          <TestRings on={best ? 3 : 0} />
          {on && <Stream t={t} blue from={LAB_NOZZLE} to={spot} breakAt={0.35} arc={0.06} r={0.009} />}
          {on && <Splash t={t} blue at={spot} amount={best ? 0.25 : 1.8} power={best ? 0.5 : 1.3} size={1.2} />}
          <FloorBeads blue k={best ? 0.25 : lin(t, 28.4, 31.6)} c={[0, 0.05]} r0={0.24} r1={1.1} n={best ? 80 : 300} size={1.3} />
        </>
      );
    },
    ui: (t) => <LabHeader t={t} />,
  },
  /* 12a — "Sekarang cuba duduk" (user's plate) + 15 cm drop marked beside the bowl */
  {
    plate: {src: 'solat10/haziq-sit.jpg', z0: 1.0, z1: 1.08, oy: -20, over: (t) => <Measure2D x={985} y1={1352} y2={1528} k={lin(t, wt(15, '15') - 0.1, wt(15, '15') + 0.3)} label="15 cm" />},
    palms: 'left',
    from: 34.36,
    to: 37.34,
    whip: true,
    env: 'room',
    bg: '#2E4A3A',
    cam: camPath([[34.36, [0, 1.5, 1], [0, 1.5, 0], 30]]),
    three: () => null,
  },
  /* 12 — side cutaway: 1.7 m/s */
  {
    from: 37.34,
    mul: 1.5,
    to: 40.0,
    env: 'room',
    bg: '#2E4A3A',
    whip: true,
    cam: camPath([
      [34.36, [1.6, 0.85, 0.25], [0, 0.62, 0.2], 38],
      [40.0, [1.3, 0.62, 0.15], [0, 0.48, 0.15], 34],
    ]),
    three: (t) => sitting(t, 0.15),
    ui: (t, c) => (
      <>
        <Measure c={c} a={[0, 0.46, 0.14]} b={[0, WATER_Y, 0.14]} k={lin(t, wt(15, '15') - 0.1, wt(15, '15') + 0.3)} label="15 cm" />
        <At x={toScreen(c, SIT_TO).x - 40} y={toScreen(c, SIT_TO).y + 140}>
          <Pop at={wt(16, '1.7')} t={t}>
            <SerifLabel text="1.7 m/s" size={70} color={GOLD} />
          </Pop>
        </At>
      </>
    ),
  },
  /* 13 — close on the bowl: splash stays in */
  {
    from: 40.0,
    mul: 1.7,
    to: 41.32,
    env: 'room',
    bg: '#2E4A3A',
    cam: camPath([
      [40.0, [0.75, 0.42, 0.12], [0, 0.3, 0.06], 32],
      [41.32, [0.65, 0.38, 0.1], [0, 0.3, 0.06], 30],
    ]),
    three: (t) => sitting(t, 0.2),
  },
  /* 14 — night: two graves, lantern, hadith text */
  {
    from: 41.32,
    mul: 1.45,
    to: 47.68,
    env: 'night',
    bg: '#0F2A33',
    fog: 0.05,
    whip: true,
    palms: 'none',
    cam: camPath([
      [41.32, [0.05, 0.62, 2.3], [0, 0.42, -0.3], 38],
      [47.68, [0.0, 0.5, 1.8], [0, 0.45, -0.3], 36],
    ]),
    three: (t) => (
      <>
        <NightLights />
        <NightSet t={t} />
      </>
    ),
    ui: (t) => (
      <At x={540} y={640}>
        <Pop at={wt(19, 'diazab')} t={t}>
          <div style={{textAlign: 'center'}}>
            <div style={{fontFamily: '"Amiri", "FreeSerif", serif', fontWeight: 700, direction: 'rtl', fontSize: 96, color: GOLD, textShadow: '0 0 24px rgba(244,194,91,0.55), 0 4px 12px rgba(0,0,0,0.6)'}}>لَا يَسْتَتِرُ مِنْ بَوْلِهِ</div>
            <div style={{fontFamily: SERIF, fontSize: 38, color: '#FFFFFF', opacity: lin(t, 46.4, 46.8)}}>HR Bukhari 216</div>
          </div>
        </Pop>
      </At>
    ),
  },
  /* 15 — Haziq talks to camera (user's plate) */
  {
    plate: {src: 'solat10/haziq-talk.jpg', z0: 1.0, z1: 1.06, oy: 10},
    palms: 'left',
    from: 47.68,
    mul: 1.25,
    to: 51.78,
    env: 'room',
    bg: '#2E4A3A',
    whip: true,
    cam: camPath([
      [47.68, [0.1, 1.32, 1.75], [0.05, 1.22, 0.1], 32],
      [51.78, [0.08, 1.34, 1.55], [0.05, 1.24, 0.1], 31],
    ]),
    three: (t) => {
      const pose: HPose = t < 49.82 ? 'talk' : t < 50.9 ? 'talk2' : 'chest';
      return (
        <>
          <BathLights />
          <Bathroom />
          <Haziq p={[0.05, 0, 0.1]} ry={-0.12} pose={pose} expr="smile" t={t} talk={t > 47.7 && t < 51.7 && Math.sin(t * 9) > -0.6} />
          <Motes t={t} at={[0, 1.3, 0.4]} />
        </>
      );
    },
  },
  /* 16 — close-up: "kau tahu tak…?" (user's plate) */
  {
    plate: {src: 'solat10/haziq-side.jpg', z0: 1.02, z1: 1.1},
    palms: 'left',
    from: 51.78,
    mul: 1.6,
    to: 54.72,
    env: 'room',
    bg: '#2E4A3A',
    cam: camPath([
      [51.78, [0.28, 1.5, 0.85], [0.02, 1.52, 0.05], 30],
      [56.52, [0.2, 1.52, 0.72], [0.02, 1.53, 0.05], 28],
    ]),
    three: (t) => {
      const ex: HExpr = t < 54.72 ? 'side' : 'hmm';
      return (
        <>
          <BathLights />
          <Bathroom />
          <Haziq p={[0, 0, 0]} ry={t < 54.72 ? -0.55 : 0.12} pose="stand" expr={ex} look={t < 54.72 ? [0, 0.12] : [0.05, -0.05]} eyes={t < 54.72 ? [-0.2, 0.1] : [0.15, 0.05]} t={t} talk={haziqTalk(t)} />
          <Motes t={t} at={[0, 1.5, 0.3]} box={[1, 0.8, 0.6]} />
        </>
      );
    },
  },
  /* 16b — "Err… simbah air je, kan?" (plate, mirrored, tighter) */
  {
    from: 54.72,
    to: 56.52,
    env: 'room',
    bg: '#2E4A3A',
    plate: {src: 'solat10/haziq-confused.jpg', flip: true, z0: 1.12, z1: 1.2, oy: 60},
    palms: 'right',
    cam: camPath([[54.72, [0, 1.5, 1], [0, 1.5, 0], 30]]),
    three: () => null,
  },
  /* 17 — the real book */
  {
    from: 56.52,
    mul: 1.0,
    to: 63.44,
    env: 'cafe',
    bg: '#2E4A3A',
    whip: true,
    palms: 'right',
    cam: camPath([
      [56.52, [0.0, 0.05, 1.75], [0, 0.0, 0], 30],
      [63.44, [0.0, 0.03, 1.45], [0, 0.0, 0], 30],
    ]),
    three: (t) => (
      <>
        <DeskLights />
        <DeskSet />
        <group rotation={[0.06 + Math.sin(t * 0.7) * 0.03, -0.32 + lin(t, 56.52, 58.2) * 0.22 + Math.sin(t * 0.5) * 0.04, 0.04]} position={[0, Math.sin(t * 1.1) * 0.01, 0]}>
          <group position={[0, -0.06, 0]}><Book3D h={0.46} /></group>
        </group>
      </>
    ),
    ui: (t) => {
      const chips: [string, number][] = [
        ['Najis', wt(26, 'najis')],
        ['Wuduk', wt(26, 'wuduk')],
        ['Mandi', wt(26, 'mandi')],
        ['Praktikal solat', wt(26, 'praktikal')],
      ];
      return (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1400, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16, padding: '0 60px'}}>
          {chips.map(([s, a]) => (
            <Pop key={s} at={a} t={t}>
              <div style={{fontFamily: SERIF, fontSize: 46, color: '#1E3324', background: '#F6F1E4', padding: '10px 28px', borderRadius: 999, boxShadow: '0 8px 20px rgba(0,0,0,0.35)', borderLeft: '10px solid #3D9A45'}}>{s}</div>
            </Pop>
          ))}
        </div>
      );
    },
  },
  /* 18 — best-seller + sale + CTA */
  {
    from: 63.44,
    mul: 1.0,
    to: SOLAT10_S + 1,
    env: 'cafe',
    bg: '#2E4A3A',
    palms: 'right',
    cam: camPath([
      [63.44, [0.0, 0.03, 1.5], [0, 0.0, 0], 30],
      [SOLAT10_S, [0.0, 0.03, 1.35], [0, 0.0, 0], 30],
    ]),
    three: (t) => (
      <>
        <DeskLights />
        <DeskSet />
        <group rotation={[0.05 + Math.sin(t * 0.7) * 0.03, -0.1 + Math.sin(t * 0.5) * 0.05, 0.03]}>
          <group position={[0, -0.06, 0]}><Book3D h={0.46} /></group>
        </group>
      </>
    ),
    ui: (t) => (
      <>
        <At x={450} y={1400}>
          <Pop at={wt(29, 'vol')} t={t}>
            <div style={{display: 'flex', alignItems: 'stretch', transform: 'rotate(-4deg)', boxShadow: '0 14px 30px rgba(0,0,0,0.45)', borderRadius: 14, overflow: 'hidden', border: '4px solid #FFFFFF'}}>
              <div style={{background: '#2F8A3A', color: '#FFFFFF', fontFamily: 'Anton', fontSize: 62, padding: '8px 26px', lineHeight: 1.1}}>BEST SELLER</div>
              <div style={{background: '#FFFFFF', color: '#2F8A3A', padding: '6px 22px', textAlign: 'center'}}>
                <div style={{fontFamily: 'Anton', fontSize: 56, lineHeight: 1}}>
                  <Count t={t} a={wt(29, '700')} b={wt(29, '700') + 0.9} to={700000} />
                </div>
                <div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 18, letterSpacing: 1}}>NASKHAH VOL. 1 TERJUAL</div>
              </div>
            </div>
          </Pop>
        </At>
        <At x={800} y={600}>
          <Pop at={66.04} t={t}>
            <div style={{transform: 'rotate(12deg)', background: '#E8203A', color: '#FFFFFF', fontFamily: SERIF, fontSize: 64, padding: '8px 30px', borderRadius: 12, border: '4px solid #FFFFFF', boxShadow: '0 10px 24px rgba(0,0,0,0.45)'}}>SALE</div>
          </Pop>
        </At>
        <div style={{position: 'absolute', left: 790, top: 1330}}>
          <Pop at={wt(30, 'beg')} t={t}>
            <div style={{transform: `translateY(${Math.sin(t * 6) * 8}px)`}}>
              <BeliBag size={170} />
            </div>
          </Pop>
        </div>
      </>
    ),
  },
];

/* ---------- serif captions on top, gold keywords, numbers count up ---------- */
const KEY = /^(kencing|berdiri|titis|terpercik|kena|najis|sah|memercik|tinggi|60|sentimeter|3\.5|meter|15|putus|hujan|batu|zink|tebuk|mahkota|terbang|biru|7,500|277|duduk|separuh|1\.7|nabi|kubur|diazab|haram|kain|solat|sucikan|sempurnakan|bergambar|fakhri|ajmal|700,000|naskhah|sale|beg)/i;
type Line = {ws: Word[]; seg: number; start: number; end: number};
const LINES: Line[] = (() => {
  const out: Line[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) out.push({ws: cur, seg: cur[0].seg, start: cur[0].start, end: cur[cur.length - 1].end});
    cur = [];
  };
  words.forEach((w) => {
    if (cur.length && (cur[0].seg !== w.seg || cur.length >= 5 || cur.map((x) => x.text).join(' ').length + w.text.length > 26)) flush();
    cur.push(w);
    if (/[,!?]$/.test(w.text) && cur.length >= 2) flush();
  });
  flush();
  return out;
})();
const Captions: React.FC<{t: number}> = ({t}) => {
  const i = LINES.findIndex((l, k) => t >= l.start && t < (LINES[k + 1]?.start ?? 999));
  if (i < 0) return null;
  const L = LINES[i];
  const prev = i > 0 && LINES[i - 1].seg === L.seg && t - LINES[i - 1].end < 2.5 ? LINES[i - 1] : null;
  const show = prev ? [prev, L] : [L];
  const quote = L.ws[0].who === 'H';
  return (
    <div style={{position: 'absolute', top: 220, left: 40, right: 40, textAlign: 'center'}}>
      {show.map((l, li) => (
        <div key={li} style={{fontFamily: SERIF, fontSize: 66, lineHeight: 1.16, whiteSpace: 'nowrap'}}>
          {l.ws.map((w, k) => {
            const on = t >= w.start;
            const raw = w.text.replace(/["“”(]/g, '');
            const key = quote ? /tak|rasa|simbah/i.test(raw) : KEY.test(raw);
            const num = /\d/.test(raw) && /^[\d,.]+[,.!]?$/.test(raw);
            let txt: string = w.text;
            if (num && on) {
              const trail = /[,!]$/.test(raw) ? raw.slice(-1) : '';
              const clean = trail ? raw.slice(0, -1) : raw;
              const val = parseFloat(clean.replace(/,/g, ''));
              const dec = clean.includes('.') ? clean.split('.')[1].length : 0;
              const k2 = Easing.out(Easing.cubic)(lin(t, w.start, w.start + 0.7));
              txt = fmt(val * k2, dec) + trail;
            }
            return (
              <span key={k} style={{color: key ? GOLD : '#FFFFFF', opacity: on ? 1 : 0, marginRight: 16, display: 'inline-block', transform: `translateY(${on ? 0 : 10}px)`, textShadow: '0 3px 14px rgba(0,0,0,0.65), 0 0 2px rgba(0,0,0,0.7)'}}>
                {txt}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const SFX: [string, number, number][] = [
  ['sfx1', 12.7, 0.25],
  ['sfx1', 22.8, 0.22],
  ['sfx1', 27.42, 0.22],
  ['sfx3', 31.5, 0.3],
  ['sfx1', 34.36, 0.25],
  ['sfx1', 41.32, 0.2],
  ['sfx4', 46.52, 0.25],
  ['sfx1', 56.52, 0.25],
  ['sfx3', 67.06, 0.5],
];

export const Solat10Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  const si = SHOTS.findIndex((s) => t >= s.from && t < s.to);
  const shot = SHOTS[si < 0 ? SHOTS.length - 1 : si];
  const c0 = shot.cam(t);
  const cam = {...c0, pos: c0.look.clone().add(c0.pos.clone().sub(c0.look).multiplyScalar(shot.mul ?? 1))};
  const since = t - shot.from;
  const whipK = shot.whip ? Math.max(0, 1 - since / 0.25) : 0;
  const texOk = useTexReady(['solat10/cover.png']);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{filter: whipK > 0 ? `blur(${whipK * 22}px)` : undefined, transform: whipK > 0 ? `translateX(${-whipK * 300}px) scale(${1 + whipK * 0.08})` : undefined}}>
        {shot.plate && <Plate t={t} from={shot.from} to={shot.to} p={shot.plate} talk={haziqTalk(t)} />}
        {texOk && !shot.plate && (
          <ThreeCanvas key={si} width={width} height={height} camera={{fov: cam.fov, position: [cam.pos.x, cam.pos.y, cam.pos.z], near: 0.02, far: 100}} gl={{antialias: true, preserveDrawingBuffer: true}}>
            <Setup bg={shot.bg} fog={shot.fog} />
            <Post cam={cam} env={shot.env} t={t} />
            {shot.three(t)}
          </ThreeCanvas>
        )}
        {shot.palms !== 'none' && <PalmFront t={t} side={shot.palms ?? 'both'} />}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.12) 22%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 80%, rgba(0,0,0,0.3) 100%)'}} />
      {shot.ui?.(t, cam)}
      <Captions t={t} />
      <Grain f={f} />
      {watermark && (
        <div style={{transform: 'translateY(-34px) scale(0.85)'}}>
          <Handle3 text={watermark} opacity={watermarkOpacity} />
        </div>
      )}
      <Audio src={staticFile('solat10/voice.mp3')} />
      {SFX.map(([s, at, v], i) => (
        <Sequence key={i} from={Math.round(at * 30)} durationInFrames={90}>
          <Audio src={staticFile(`alltou/${s}.mp3`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
