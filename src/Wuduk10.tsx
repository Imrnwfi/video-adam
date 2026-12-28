// Style 10 — Wuduk video: same clay world and book as Solat10 (Haziq, dark-green bathroom, silver mosaic,
// serif captions with gold keywords). Claims and figures exactly as the user's script says.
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
import captions from './captions-wuduk10.json';
import {ArmMacro, FootMacro, Glasses, Sink, SINK_SPOUT} from './c10/wudu10';
import {clay, RBox} from './c10/clay';

export const WUDUK10_S = 55.7;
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
  const L = {x: P.x + (P.x > 540 ? -260 : 190), y: P.y - 130};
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
// real inside pages (user's screenshots) fan out of the book one by one, then slide away for the author line
const PAGES: [string, number][] = [
  ['solat10/page1.jpg', wt(14, 'bersuci')],
  ['solat10/page2.jpg', wt(15, 'air')],
  ['solat10/page3.jpg', wt(15, 'najis')],
];
const ease = (x: number) => Easing.inOut(Easing.cubic)(x);
const PageFan: React.FC<{t: number}> = ({t}) => {
  const out = 44.0;
  const gone = ease(lin(t, out, out + 0.45));
  if (gone >= 1) return null;
  return (
    <div style={{position: 'absolute', inset: 0, perspective: 1800}}>
      {PAGES.map(([src, at], i) => {
        if (t < at) return null;
        const k = Easing.out(Easing.back(1.3))(lin(t, at, at + 0.5));
        const later = PAGES.filter(([, a2], j) => j > i && t >= a2).length; // how many pages sit on top
        const push = PAGES.slice(i + 1).reduce((acc, [, a2]) => acc + ease(lin(t, a2, a2 + 0.45)), 0);
        const w = 720;
        const h = (w * 1491) / 1055;
        const x = 540 - w / 2 + push * -70 + (i - 1) * 6 + gone * (i % 2 ? 900 : -900);
        const y = 580 + (1 - k) * 380 - push * 30;
        const rot = (1 - k) * 18 + push * -4 + (i - 1) * 1.5 + Math.sin(t * 0.8 + i) * 0.6;
        const ry = (1 - k) * -55;
        return (
          <div key={src} style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `rotateY(${ry}deg) rotate(${rot}deg) scale(${0.45 + 0.55 * k - push * 0.05})`, transformOrigin: '50% 100%', boxShadow: '0 30px 60px rgba(0,0,0,0.55)', borderRadius: 10, overflow: 'hidden', filter: `brightness(${1 - later * 0.12})`, opacity: Math.min(1, k * 3)}}>
            <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </div>
        );
      })}
    </div>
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
type Shot = {from: number; to: number; mul?: number; env: Env; bg: string; fog?: number; whip?: boolean; palms?: 'both' | 'left' | 'right' | 'none'; cam: (t: number) => Cam; three: (t: number) => React.ReactNode; ui?: (t: number, c: Cam) => React.ReactNode};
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


/* ---------- wuduk-specific overlays ---------- */
const NumBadge: React.FC<{n: number; t: number; at: number}> = ({n, t, at}) => (
  <div style={{position: 'absolute', left: 70, top: 440}}>
    <Pop at={at} t={t}>
      <div style={{width: 120, height: 120, borderRadius: 999, background: GOLD, color: '#1E3324', fontFamily: SERIF, fontSize: 84, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 26px rgba(0,0,0,0.45)', border: '5px solid #FFFFFF'}}>{n}</div>
    </Pop>
  </div>
);
const Ring: React.FC<{c: Cam; p: [number, number, number]; r: number; t: number; at: number; label: string; side?: 1 | -1; dy?: number}> = ({c, p, r, t, at, label, side = 1, dy = -150}) => {
  if (t < at) return null;
  const P = toScreen(c, p);
  const k = Easing.out(Easing.cubic)(lin(t, at, at + 0.45));
  const C = 2 * Math.PI * r;
  const L = {x: P.x + side * (r + 90), y: P.y + dy};
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.6))'}}>
      <circle cx={P.x} cy={P.y} r={r} fill="none" stroke="#FF5A4A" strokeWidth={8} strokeDasharray={`${C * k} ${C}`} strokeLinecap="round" transform={`rotate(-90 ${P.x} ${P.y})`} />
      {k > 0.6 && (
        <>
          <line x1={P.x + side * r * 0.75} y1={P.y - r * 0.6} x2={L.x} y2={L.y + 14} stroke="#FFFFFF" strokeWidth={3} />
          <text x={L.x + side * 8} y={L.y} textAnchor={side > 0 ? 'start' : 'end'} fontFamily="DM Serif Display" fontSize={62} fill={GOLD} stroke="rgba(0,0,0,0.45)" strokeWidth={7} paintOrder="stroke">
            {label}
          </text>
        </>
      )}
    </svg>
  );
};
const Tag: React.FC<{text: string; ok?: boolean; bad?: boolean}> = ({text, ok, bad}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 12, fontFamily: SERIF, fontSize: 46, color: '#FFFFFF', background: 'rgba(20,32,26,0.78)', padding: '10px 24px', borderRadius: 16, border: `3px solid ${ok ? '#7BE0A0' : bad ? '#FF6B5B' : 'rgba(255,255,255,0.7)'}`, whiteSpace: 'nowrap', boxShadow: '0 8px 20px rgba(0,0,0,0.4)'}}>
    {ok && <span style={{color: '#7BE0A0', fontSize: 56}}>✓</span>}
    {bad && <span style={{color: '#FF6B5B', fontSize: 56}}>✗</span>}
    {text}
  </div>
);
const QMarks: React.FC<{t: number; from: number}> = ({t, from}) => (
  <>
    {Array.from({length: 7}, (_, i) => {
      const a = from + i * 0.55;
      if (t < a) return null;
      const u = (t - a) % 2.6;
      const x = 540 + Math.cos(i * 2.1 + t * 0.6) * (260 + (i % 3) * 60);
      const y = 900 - u * 120 + Math.sin(i * 1.7) * 200;
      return (
        <div key={i} style={{position: 'absolute', left: x, top: y, fontFamily: SERIF, fontSize: 90 + (i % 3) * 30, color: i % 2 ? GOLD : '#FFFFFF', opacity: Math.min(1, u * 3) * (1 - u / 2.6), transform: `rotate(${Math.sin(i + t) * 14}deg)`, textShadow: '0 4px 16px rgba(0,0,0,0.6)'}}>?</div>
      );
    })}
  </>
);
const HZW: [number, number, number] = [-0.42, 0, 0.0]; // Haziq at the sink, facing +x
const atSink = (t: number, pose: HPose, extra?: React.ReactNode) => (
  <>
    <BathLights />
    <Bathroom />
    <group position={[0.02, 0, 0.12]}>
      <Sink t={t} />
    </group>
    <Haziq p={HZW} ry={Math.PI / 2} pose={pose} expr="calm" look={[0, 0.15]} t={t * (pose === 'washFace' ? 1.6 : 1)} />
    {extra}
  </>
);

const SHOTS: Shot[] = [
  /* 0 — wide: Haziq at the sink taking wuduk, tap running; three red marks pop on "tiga" */
  {
    palms: 'left',
    from: 0,
    mul: 1.35,
    to: 4.6,
    env: 'room',
    bg: '#2E4A3A',
    cam: camPath([
      [0, [0.35, 1.15, 3.0], [-0.12, 0.85, -0.1], 38],
      [4.6, [0.25, 1.1, 2.5], [-0.15, 0.88, -0.1], 36],
    ]),
    three: (t) => atSink(t, t < 2.4 ? 'washFace' : 'washArm'),
    ui: (t) => (
      <div style={{position: 'absolute', left: 0, right: 0, top: 1480, display: 'flex', justifyContent: 'center', gap: 40}}>
        {[0, 1, 2].map((i) => (
          <Pop key={i} at={wt(0, 'tiga') + i * 0.22} t={t}>
            <div style={{width: 130, height: 130, borderRadius: 999, background: '#E8403A', color: '#FFFFFF', fontFamily: SERIF, fontSize: 86, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '5px solid #FFFFFF', boxShadow: '0 10px 24px rgba(0,0,0,0.45)'}}>{i + 1}</div>
          </Pop>
        ))}
      </div>
    ),
  },
  /* 1 — "Laju je bilas muka" : fast face splash, closer */
  {
    from: 4.6,
    mul: 2.0,
    to: 7.4,
    env: 'room',
    bg: '#2E4A3A',
    palms: 'right',
    whip: true,
    cam: camPath([
      [4.6, [0.3, 1.5, 0.9], [-0.4, 1.45, 0.0], 32],
      [7.4, [0.25, 1.48, 0.75], [-0.4, 1.45, 0.0], 30],
    ]),
    three: (t) => atSink(t, 'washFace', <Splash t={t} at={[-0.3, 1.5, 0.0]} amount={0.5} spread={0.25} power={0.5} blue seed={3} size={0.5} />),
  },
  /* 2 — "air sampai siku pun cukup-cukup syarat" : rubbing the forearm */
  {
    from: 7.4,
    mul: 2.7,
    to: 9.4,
    env: 'room',
    bg: '#2E4A3A',
    palms: 'left',
    cam: camPath([
      [7.4, [0.2, 1.3, 0.95], [-0.32, 1.12, 0.1], 32],
      [9.4, [0.15, 1.28, 0.88], [-0.32, 1.12, 0.1], 30],
    ]),
    three: (t) => atSink(t, 'washArm'),
  },
  /* 3 — "Alah, basah je kan?" : confident shrug to camera */
  {
    from: 9.4,
    mul: 1.65,
    to: 11.1,
    env: 'room',
    bg: '#2E4A3A',
    palms: 'left',
    cam: camPath([
      [9.4, [0.14, 1.5, 0.92], [0.0, 1.5, 0.0], 30],
      [11.1, [0.1, 1.5, 0.82], [0.0, 1.52, 0.0], 28],
    ]),
    three: (t) => (
      <>
        <BathLights />
        <Bathroom />
        <Haziq p={[0, 0, 0]} ry={0.12} pose="shrug" expr={haziqTalk(t) ? 'neutral' : 'smile'} look={[Math.sin(t * 2) * 0.04, 0.02]} eyes={[0, 0]} t={t} talk={haziqTalk(t)} />
        <Motes t={t} at={[0, 1.5, 0.3]} box={[1, 0.8, 0.6]} />
      </>
    ),
  },
  /* 4 — ONE: macro arm, water film stops short of the elbow */
  {
    from: 11.1,
    mul: 1.0,
    to: 14.8,
    env: 'room',
    bg: '#2E4A3A',
    palms: 'none',
    whip: true,
    cam: camPath([
      [11.1, [0.3, 1.2, 2.5], [-0.02, 1.18, 0.2], 34],
      [14.8, [0.2, 1.16, 2.2], [-0.02, 1.14, 0.2], 32],
    ]),
    three: (t) => (
      <>
        <BathLights />
        <Bathroom win={false} />
        <pointLight position={[0.6, 0.6, 0.8]} intensity={0.6} color="#FFE8C8" />
        <group position={[0, 0.9, 0.2]}>
          <ArmMacro t={t} rot={Math.PI / 2 - 0.22} wet={0.84 * Easing.out(Easing.cubic)(lin(t, 11.3, 13.2))} />
        </group>
      </>
    ),
    ui: (t, c) => (
      <>
        <NumBadge n={1} t={t} at={11.16} />
        <Ring c={c} p={[0.0, 0.89, 0.28]} r={120} t={t} at={wt(6, 'siku')} label="Siku kering" side={-1} dy={-200} />
      </>
    ),
  },
  /* 5 — ...and the heel stays dry */
  {
    from: 14.8,
    mul: 1.0,
    to: 17.0,
    env: 'room',
    bg: '#2E4A3A',
    palms: 'none',
    cam: camPath([
      [14.8, [0.75, 0.55, 0.85], [0.1, 0.1, 0], 34],
      [17.0, [0.65, 0.5, 0.75], [0.1, 0.1, 0], 32],
    ]),
    three: (t) => (
      <>
        <BathLights />
        <Bathroom win={false} />
        <pointLight position={[0.6, 0.6, 0.8]} intensity={0.5} color="#FFE8C8" />
        <FootMacro t={t} wet={0.62 * Easing.out(Easing.cubic)(lin(t, 14.9, 16.0))} />
      </>
    ),
    ui: (t, c) => (
      <>
        <NumBadge n={1} t={t} at={0} />
        <Ring c={c} p={[-0.05, 0.06, 0.03]} r={95} t={t} at={wt(6, 'tumit')} label="Tumit kering" side={1} dy={-260} />
      </>
    ),
  },
  /* 6 — TWO: air mutlak vs water that changed */
  {
    from: 17.0,
    mul: 1.0,
    to: 25.1,
    env: 'cafe',
    bg: '#2E4A3A',
    palms: 'right',
    whip: true,
    cam: camPath([
      [17.0, [0.0, 0.5, 2.4], [0, 0.17, 0], 32],
      [25.1, [0.0, 0.46, 2.1], [0, 0.17, 0], 30],
    ]),
    three: (t) => (
      <>
        <DeskLights />
        <DeskSet />
        <RBox s={[1.6, 0.05, 0.8]} r={0.015} p={[0, -0.025, 0]} m={clay('#7A5636', {rough: 0.55})} />
        <Glasses t={t} change={lin(t, wt(7, 'berubah'), wt(7, 'berubah') + 1.4)} />
      </>
    ),
    ui: (t) => {
      const col = (x: number, kids: React.ReactNode) => <div style={{position: 'absolute', left: x - 260, width: 520, top: 1290, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>{kids}</div>;
      return (
        <>
          <NumBadge n={2} t={t} at={17.04} />
          {col(290, (
            <>
              <Pop at={wt(7, 'mutlak')} t={t}>
                <Tag text="Air mutlak" ok={t >= wt(8, 'suci')} />
              </Pop>
              <Pop at={wt(8, 'suci')} t={t}>
                <SerifLabel text="Suci lagi menyucikan" size={40} color="#7BE0A0" />
              </Pop>
            </>
          ))}
          {col(790, (
            <>
              <Pop at={wt(7, 'berubah')} t={t}>
                <Tag text="Berubah sifat" bad={t >= wt(8, 'dah')} />
              </Pop>
              <Pop at={wt(8, 'dah')} t={t}>
                <SerifLabel text="Tak boleh bersuci" size={40} color="#FF8B7B" />
              </Pop>
            </>
          ))}
        </>
      );
    },
  },
  /* 7 — THREE: was-was — Haziq unsure, eyes darting, question marks drift */
  {
    from: 25.1,
    mul: 1.6,
    to: 30.7,
    env: 'roomNight',
    bg: '#22362B',
    palms: 'left',
    whip: true,
    cam: camPath([
      [25.1, [0.2, 1.48, 0.95], [0.0, 1.5, 0.0], 30],
      [30.7, [0.12, 1.5, 0.78], [0.0, 1.52, 0.0], 28],
    ]),
    three: (t) => {
      const dart = Math.sin(t * 2.6) > 0 ? 1 : -1;
      return (
        <>
          <BathLights />
          <Bathroom />
          <Haziq p={[0, 0, 0]} ry={0.1 + dart * 0.12} pose={t < 28.36 ? 'chest' : 'stand'} expr={t < 27.6 ? 'hmm' : 'side'} look={[dart * 0.12, 0.04]} eyes={[dart * 0.3, 0.05]} t={t} />
          <Motes t={t} at={[0, 1.5, 0.3]} box={[1, 0.8, 0.6]} />
        </>
      );
    },
    ui: (t) => (
      <>
        <NumBadge n={3} t={t} at={25.22} />
        <QMarks t={t} from={wt(9, 'was')} />
      </>
    ),
  },
  /* 8 — the book */
  {
    from: 30.7,
    mul: 1.0,
    to: 35.7,
    env: 'cafe',
    bg: '#2E4A3A',
    whip: true,
    palms: 'right',
    cam: camPath([
      [30.7, [0.0, 0.05, 1.9], [0, 0.0, 0], 30],
      [35.7, [0.0, 0.03, 1.55], [0, 0.0, 0], 30],
    ]),
    three: (t) => (
      <>
        <DeskLights />
        <DeskSet />
        <group rotation={[0.06 + Math.sin(t * 0.7) * 0.03, -0.5 + Easing.out(Easing.cubic)(lin(t, wt(13, 'buku') - 0.3, wt(13, 'buku') + 0.9)) * 0.42 + Math.sin(t * 0.5) * 0.04, 0.04]} position={[0, Math.sin(t * 1.1) * 0.01 - (1 - lin(t, 30.7, 31.4)) * 0.25, 0]}>
          <group position={[0, -0.06, 0]}><Book3D h={0.46} /></group>
        </group>
      </>
    ),
  },
  /* 9 — inside pages + topic chips */
  {
    from: 35.7,
    mul: 1.0,
    to: 44.2,
    env: 'cafe',
    bg: '#2E4A3A',
    palms: 'right',
    cam: camPath([
      [35.7, [0.0, 0.03, 1.55], [0, 0.0, 0], 30],
      [44.2, [0.0, 0.02, 1.4], [0, 0.0, 0], 30],
    ]),
    three: (t) => (
      <>
        <DeskLights />
        <DeskSet />
        <group rotation={[0.06 + Math.sin(t * 0.7) * 0.03, -0.08 + Math.sin(t * 0.5) * 0.04, 0.04]}>
          <group position={[0, -0.06, 0]}><Book3D h={0.46} /></group>
        </group>
      </>
    ),
    ui: (t) => {
      const chips: [string, number][] = [
        ['Najis', wt(15, 'najis')],
        ['Wuduk', wt(15, 'wuduk')],
        ['Tayammum', wt(15, 'tayammum')],
        ['Mandi wajib', wt(15, 'mandi')],
        ['Praktikal solat', wt(15, 'praktikal')],
      ];
      return (
        <>
          <PageFan t={t} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 410, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12, padding: '0 50px'}}>
            {chips.map(([s, a]) => (
              <Pop key={s} at={a} t={t}>
                <div style={{fontFamily: SERIF, fontSize: 40, color: '#1E3324', background: '#F6F1E4', padding: '6px 22px', borderRadius: 999, boxShadow: '0 8px 20px rgba(0,0,0,0.35)', borderLeft: '10px solid #3D9A45'}}>{s}</div>
              </Pop>
            ))}
          </div>
        </>
      );
    },
  },
  /* 10 — bonus */
  {
    from: 44.2,
    mul: 1.0,
    to: 48.85,
    env: 'cafe',
    bg: '#2E4A3A',
    palms: 'right',
    whip: true,
    cam: camPath([
      [44.2, [0.0, 0.08, 1.75], [0, 0.06, 0], 30],
      [48.85, [0.0, 0.06, 1.55], [0, 0.06, 0], 30],
    ]),
    three: (t) => (
      <>
        <DeskLights />
        <DeskSet />
        <group rotation={[0.05 + Math.sin(t * 0.7) * 0.03, 0.22 + Math.sin(t * 0.5) * 0.04, 0.03]} position={[0, 0.16, 0]}>
          <Book3D h={0.42} />
        </group>
      </>
    ),
    ui: (t) => (
      <div style={{position: 'absolute', left: 60, right: 60, top: 1220, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
        <Pop at={wt(17, 'bonus')} t={t}>
          <div style={{fontFamily: 'Anton', fontSize: 64, color: '#1E3324', background: GOLD, padding: '4px 34px', borderRadius: 12, transform: 'rotate(-3deg)', boxShadow: '0 10px 24px rgba(0,0,0,0.45)', border: '4px solid #FFFFFF'}}>BONUS</div>
        </Pop>
        <Pop at={wt(17, 'al')} t={t}>
          <Tag text="▶ Bacaan tepat Al-Fatihah (video)" />
        </Pop>
        <Pop at={wt(18, 'cara')} t={t}>
          <Tag text="Cara tahu masuk waktu solat" />
        </Pop>
      </div>
    ),
  },
  /* 11 — best-seller + sale + CTA */
  {
    from: 48.85,
    mul: 1.0,
    to: WUDUK10_S + 1,
    env: 'cafe',
    bg: '#2E4A3A',
    palms: 'right',
    cam: camPath([
      [48.85, [0.0, 0.04, 1.6], [0, 0.0, 0], 30],
      [WUDUK10_S, [0.0, 0.03, 1.4], [0, 0.0, 0], 30],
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
          <Pop at={wt(20, 'vol')} t={t}>
            <div style={{display: 'flex', alignItems: 'stretch', transform: 'rotate(-4deg)', boxShadow: '0 14px 30px rgba(0,0,0,0.45)', borderRadius: 14, overflow: 'hidden', border: '4px solid #FFFFFF'}}>
              <div style={{background: '#2F8A3A', color: '#FFFFFF', fontFamily: 'Anton', fontSize: 62, padding: '8px 26px', lineHeight: 1.1}}>BEST SELLER</div>
              <div style={{background: '#FFFFFF', color: '#2F8A3A', padding: '6px 22px', textAlign: 'center'}}>
                <div style={{fontFamily: 'Anton', fontSize: 56, lineHeight: 1}}>
                  <Count t={t} a={wt(20, '700')} b={wt(20, '700') + 0.9} to={700000} />
                </div>
                <div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 18, letterSpacing: 1}}>NASKHAH VOL. 1 TERJUAL</div>
              </div>
            </div>
          </Pop>
        </At>
        <At x={800} y={600}>
          <Pop at={wt(21, 'sale')} t={t}>
            <div style={{transform: 'rotate(12deg)', background: '#E8203A', color: '#FFFFFF', fontFamily: SERIF, fontSize: 64, padding: '8px 30px', borderRadius: 12, border: '4px solid #FFFFFF', boxShadow: '0 10px 24px rgba(0,0,0,0.45)'}}>SALE</div>
          </Pop>
        </At>
        <div style={{position: 'absolute', left: 790, top: 1330}}>
          <Pop at={wt(22, 'beg')} t={t}>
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
const KEY = /^(wuduk|tiga|sah|laju|siku|syarat|satu|celah|tumit|kering|dua|berubah|mutlak|suci|menyucikan|bersuci|was-was|tertinggal|sempurnakan|solat|huraian|step-by-step|najis|tayammum|mandi|bergambar|bonus|al-fatihah|waktu|fakhri|ajmal|700,000|naskhah|sale|beg)/i;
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
            const key = quote ? /basah/i.test(raw) : KEY.test(raw);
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
  ['sfx3', wt(0, 'tiga'), 0.3],
  ['sfx1', 11.16, 0.25],
  ['sfx1', 17.04, 0.22],
  ['sfx1', 25.22, 0.22],
  ['sfx1', 30.76, 0.25],
  ['sfx3', wt(22, 'beg'), 0.5],
];

export const Wuduk10Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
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
        {texOk && (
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
      <Audio src={staticFile('wuduk10/voice.mp3')} />
      {SFX.map(([s, at, v], i) => (
        <Sequence key={i} from={Math.round(at * 30)} durationInFrames={90}>
          <Audio src={staticFile(`alltou/${s}.mp3`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
