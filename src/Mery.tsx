// MeryCode Lip Repair Serum: "Jangan kupas bibir kering" macro habit-loop explainer.
// Own 3D lips (src/s3/Lips3D). Claims only from the user's script.
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FLAKE, FingerSpec, LipCam, LipState, Lips3D, flakeTip, lipPoint, project} from './s3/Lips3D';
import captions from './captions-mery.json';
import {Handle3} from './s3/ui3';

export const MERY_S = 38.0;
const SANS = 'Poppins';
const PEACH = '#FFD2B0';
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (k: number) => 1 - Math.pow(1 - clamp(k), 3);
const eio = (k: number) => {
  const x = clamp(k);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const back = (k: number) => {
  const c = 1.7;
  const x = clamp(k) - 1;
  return 1 + (c + 1) * x * x * x + c * x * x;
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * clamp(k);
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => lerp(v, b[i], k)) as [number, number, number];

type Cap = {text: string; start: number; end: number; seg: number; spk: string; key: boolean};
const CAPS = captions as Cap[];
const ss = (seg: number) => CAPS.find((w) => w.seg === seg)!.start;
const c = (txt: string, seg: number, n = 0) => CAPS.filter((w) => w.seg === seg && w.text.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(txt))[n]?.start ?? ss(seg);

const OFF = [0.12, 1.77, 6.82, 12.15, 19.47, 24.98, 31.64];
const B = [0, OFF[1] - 0.08, OFF[2] - 0.08, OFF[3] - 0.08, OFF[4] - 0.08, OFF[5] - 0.08, OFF[6] - 0.08, MERY_S - 0.45, MERY_S];
const sceneOf = (t: number) => {
  for (let i = B.length - 2; i >= 0; i--) if (t >= B[i]) return i;
  return 0;
};

const K = {
  melekat: c('melekat', 1),
  tarik: c('tarik', 2),
  koyak: c('koyak', 2),
  merah: c('bibir', 3),
  pedih: c('pedih', 3),
  lembap: c('kelembapan', 3),
  merekah: c('merekah', 3),
  sapu: c('sapu', 4),
  mery: c('merycode', 4),
  kunci: c('kunci', 5),
  pagi: c('pagi', 5),
  lembut: c('lembut', 6),
};

/* ---------------- 3D fingers ---------------- */
type V3 = [number, number, number];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const pinch = (P: V3, open = 0): FingerSpec[] => [
  {tip: add(P, [0.06, 0.29 + open, 0.05]), dir: [-1.3, -1.25, -1.0], dorsal: [-0.2, 1, 0.5], r: 0.27, L: 3.2},
  {tip: add(P, [0.08, -0.33 - open, 0.07]), dir: [-1.5, 0.55, -1.0], dorsal: [0.1, -1, 0.6], r: 0.33, L: 2.6},
];
const pinchL = (P: V3, open = 0): FingerSpec[] => [
  {tip: add(P, [-0.05, 0.29 + open, 0.04]), dir: [0.95, -1.15, -0.25], dorsal: [0.3, 1, 0.5], r: 0.27, L: 3.2},
  {tip: add(P, [-0.05, -0.33 - open, 0.06]), dir: [1.0, 0.55, -0.3], dorsal: [-0.1, -1, 0.6], r: 0.33, L: 2.6},
];
const lipTipWorld = (lift: number, away: number): V3 => add(flakeTip(lift) as V3, [0, away * 2.6, away * 1.5]);
const serumFinger = (u: number, inK: number): FingerSpec => {
  const E = lipPoint(false, u, 0.4, 0, 0.05) as V3;
  return {tip: add(E, [0, 0.12 + (1 - inK) * 2.6, 0.28 + (1 - inK) * 0.8]), dir: [0.75, -0.7, -0.35], dorsal: [0, 0.45, 1], r: 0.3, L: 3.6};
};

/* ---------------- per-time 3D state ---------------- */
const SPLIT1 = 4.25;
const SPLIT2 = 9.55;
const S1CAM = (t: number): LipCam => ({pos: [0.35, -0.15, lerp(7.3, 6.9, t / 1.7)], at: [0.1, -0.4, 0], fov: 40});
export const meryState = (T: number) => state(T);
const state = (T: number): LipState & {scene: number; t: number} => {
  let s = sceneOf(T);
  if (s === 7) s = 0; // loop frame = opening
  const t = s === 0 && T > B[7] ? 0.05 : T - B[s];
  if (s === 0) {
    const lift = 0.3 + 0.03 * Math.sin(T * 9);
    return {scene: 0, t, T, cam: S1CAM(t), lift, raw: 0.5, fingers: pinch(lipTipWorld(lift, 0))};
  }
  if (s === 1) {
    const L = 0.7 + 0.04 * Math.sin(T * 7);
    if (T < SPLIT1) {
      const k = (T - B[1]) / (SPLIT1 - B[1]);
      return {scene: 1, t, T, cam: {pos: lerp3([2.3, -1.7, 2.9], [2.0, -1.5, 2.55], k), at: [0.02, -0.42, 1.2], fov: 38}, aperture: 0.004, lift: L, raw: 0.8, fingers: pinchL(lipTipWorld(L, 0))};
    }
    const k = (T - SPLIT1) / (B[2] - SPLIT1);
    return {scene: 1, t, T, cam: {pos: lerp3([-1.5, 0.5, 3.3], [-1.25, 0.35, 2.85], k), at: [0.02, -0.4, 1.25], fov: 38}, aperture: 0.004, lift: L, raw: 0.8, fingers: pinch(lipTipWorld(L, 0))};
  }
  if (s === 2) {
    const p = eio((T - K.tarik + 0.2) / (K.koyak + 0.5 - K.tarik));
    const away = ease((T - K.koyak - 0.6) / 1.3);
    const L = lerp(0.7, 1.6, p);
    const base = {scene: 2, t, T, lift: L, snap: clamp((p - 0.3) / 0.6), raw: lerp(0.8, 1, p), flakeAway: away};
    if (T < SPLIT2) {
      const k = (T - B[2]) / (SPLIT2 - B[2]);
      return {...base, cam: {pos: lerp3([0.35, -0.45, 4.7], [0.3, -0.25, 4.2], k), at: [0, -0.3, 0.9], fov: 38}, aperture: 0.002, fingers: pinch(lipTipWorld(L, 0))};
    }
    const k = (T - SPLIT2) / (B[3] - SPLIT2);
    return {...base, cam: {pos: lerp3([1.7, -1.25, 2.6], [1.3, -0.8, 3.5], k), at: lerp3([0.02, -0.42, 1.15], [0, -0.3, 1.0], k), fov: 38}, aperture: 0.0035, fingers: away < 0.98 ? pinchL(lipTipWorld(L, away)) : []};
  }
  if (s === 3) {
    const k = eio(t / (B[4] - B[3]));
    return {scene: 3, t, T, cam: {pos: lerp3([0.2, -0.45, 5.0], [0, 0.4, 7.8], k), at: lerp3([0, -0.35, 0.4], [0, 0.55, 0], k), fov: 40}, raw: 1, evap: clamp((T - K.lembap + 0.2) / 0.5) * (1 - clamp((T - K.merekah - 1.5) / 1)), deep: ease((T - K.merekah + 0.15) / 0.8)};
  }
  if (s === 4) {
    const k = t / (B[5] - B[4]);
    const sw = eio((T - K.sapu - 0.1) / 2.4);
    const fin = ease((T - (K.sapu - 0.7)) / 0.6) * (1 - ease((T - K.sapu - 2.6) / 0.6));
    return {scene: 4, t, T, bg: 'blue', bottle: T > K.mery - 0.1 ? {pos: [0.9, -1.45, 1.3], h: 0.9, rotY: lerp(-0.5, 0.25, (T - K.mery) / 1.5), tilt: -0.15, k: back((T - K.mery + 0.1) / 0.4)} : undefined, cam: {pos: [lerp(-0.3, 0.3, k), -0.1, 7.2], at: [0, -0.25, 0], fov: 40}, raw: lerp(1, 0.55, sw), deep: 1, serum: fin > 0.02 ? lerp(0.27, 0.73, sw) : sw > 0.5 ? 1 : 0, serumGlow: 0.5, fingers: fin > 0.001 ? [serumFinger(-0.45 + 0.9 * sw, fin)] : []};
  }
  if (s === 5) {
    const k = t / (B[6] - B[5]);
    const heal = eio((T - K.kunci + 0.3) / (K.pagi - K.kunci + 0.8));
    return {scene: 5, t, T, bg: 'pink', cam: {pos: [0, 0, lerp(7.2, 6.3, k)], at: [0, -0.2, 0], fov: 40}, raw: 0.55 * (1 - heal), deep: 1 - heal, dry: 1 - heal, serum: 1, serumGlow: 0.6 + 0.4 * Math.sin(T * 3)};
  }
  // scene 6: healthy payoff
  const k = t / (B[7] - B[6]);
  return {scene: 6, t, T, cam: {pos: [1.15, 0.05, lerp(8.6, 8.0, k)], at: [1.15, -0.15, 0], fov: 40}, dry: 0, focus: 7.6, aperture: 0.0012, bottle: {pos: [1.95, -0.3, 1.5], h: 1.75, rotY: lerp(-0.35, 0.2, k), k: back(t / 0.45)}};
};

/* ---------------- 2D overlays ---------------- */
const BG: Record<string, string> = {
  red: 'radial-gradient(circle at 50% 38%, #E8172F 0%, #A8081C 52%, #5A0310 100%)',
  blue: 'radial-gradient(circle at 50% 38%, #3563FF 0%, #1733BE 52%, #0A1662 100%)',
  pink: 'radial-gradient(circle at 30% 26%, #F25AA6 0%, #C41A74 50%, #6E0846 100%)',
};
const Moon: React.FC<{t: number}> = ({t}) => (
  <div style={{position: 'absolute', left: 110 + t * 6, top: 250 - t * 4, width: 210, height: 210, borderRadius: '50%', background: 'radial-gradient(circle at 40% 38%, #FFFFFF 0%, #FDF2F8 60%, #F9D3E6 100%)', boxShadow: '0 0 80px 30px rgba(255,220,240,0.45)'}} />
);

const Title: React.FC<{t: number}> = ({t}) => {
  const k = back(t / 0.35);
  const st: React.CSSProperties = {fontFamily: SANS, fontWeight: 900, fontSize: 118, lineHeight: 1.02, letterSpacing: 1, textShadow: '0 6px 18px rgba(60,0,10,0.55), 0 2px 0 rgba(60,0,10,0.6)'};
  return (
    <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', transform: `scale(${0.85 + 0.15 * k})`, opacity: clamp(t / 0.15)}}>
      <div style={{...st, color: '#fff'}}>JANGAN KUPAS</div>
      <div style={{...st, color: PEACH}}>BIBIR KERING</div>
    </div>
  );
};

const PillBox: React.FC<{text: string; green?: boolean; size?: number}> = ({text, green, size = 46}) => (
  <div
    style={{
      fontFamily: SANS,
      fontWeight: 800,
      fontSize: size,
      color: '#fff',
      letterSpacing: 1.5,
      padding: `${size * 0.28}px ${size * 0.75}px`,
      borderRadius: 999,
      background: green ? 'linear-gradient(#2F8F4E, #1F6B38)' : 'rgba(28,10,14,0.62)',
      border: `3px solid ${green ? 'rgba(220,255,225,0.9)' : 'rgba(255,255,255,0.88)'}`,
      boxShadow: '0 10px 26px rgba(0,0,0,0.35)',
      whiteSpace: 'nowrap',
      backdropFilter: 'blur(6px)',
    }}
  >
    {text}
  </div>
);
// pill with optional leader line to a screen target
const Callout: React.FC<{T: number; at: number; until?: number; x: number; y: number; text: string; target?: [number, number]; green?: boolean; fade?: boolean}> = ({T, at, until = 999, x, y, text, target, green, fade}) => {
  if (T < at || T > until) return null;
  const k = back((T - at) / 0.3);
  const line = clamp((T - at - 0.15) / 0.35);
  const op = fade ? clamp((T - at) / 0.4) * (1 - clamp((T - at - 1.4) / 1.6) * 0.55) : clamp((T - at) / 0.12);
  return (
    <>
      {target && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <line x1={x} y1={y + 40} x2={lerp(x, target[0], line)} y2={lerp(y + 40, target[1], line)} stroke="#fff" strokeWidth={4} strokeLinecap="round" />
          {line >= 1 && <circle cx={target[0]} cy={target[1]} r={9} fill="#fff" stroke="rgba(0,0,0,0.35)" strokeWidth={2} />}
        </svg>
      )}
      <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`, opacity: op}}>
        <PillBox text={text} green={green} />
      </div>
    </>
  );
};

const PINCH_W = 1250; // pinch.png is 900x900, pinch point ≈ (190,492)
const Pinch: React.FC<{x: number; y: number; s?: number; r?: number; op?: number}> = ({x, y, s = 1, r = -8, op = 1}) => {
  const w = PINCH_W * s;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, transform: `rotate(${r}deg)`, opacity: op}}>
      <Img src={staticFile('wm/pinch.png')} style={{position: 'absolute', left: -w * (190 / 900), top: -w * (492 / 900), width: w, height: w, filter: 'drop-shadow(0 30px 30px rgba(40,0,8,0.45)) saturate(1.05)'}} />
    </div>
  );
};
const FAR = 1165 / 400;
const Finger: React.FC<{x: number; y: number; w?: number; r?: number}> = ({x, y, w = 360, r = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, transform: `rotate(${r}deg)`}}>
    <Img src={staticFile('wm/finger.png')} style={{position: 'absolute', left: -w * 0.25, top: -w * FAR + 10, width: w, height: w * FAR, filter: 'drop-shadow(0 26px 26px rgba(0,0,20,0.45))'}} />
  </div>
);
const BOT_AR = 2101 / 499;
const Bottle: React.FC<{x: number; y: number; h: number; r?: number; k?: number}> = ({x, y, h, r = 0, k = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, transform: `rotate(${r}deg) scale(${k})`}}>
    <div style={{position: 'absolute', left: -h / BOT_AR / 2 - 40, top: h / 2 - 30, width: h / BOT_AR + 80, height: 60, borderRadius: '50%', background: 'rgba(40,0,8,0.45)', filter: 'blur(18px)'}} />
    <Img src={staticFile('mery/bottle.png')} style={{position: 'absolute', left: -h / BOT_AR / 2, top: -h / 2, width: h / BOT_AR, height: h}} />
  </div>
);

type Phrase = {words: Cap[]; start: number; end: number};
const PHRASES: Phrase[] = (() => {
  const out: Phrase[] = [];
  let cur: Cap[] = [];
  const flush = () => {
    if (cur.length) out.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end});
    cur = [];
  };
  CAPS.forEach((w, i, arr) => {
    const prev = arr[i - 1];
    if (cur.length && (cur.length >= 3 || w.seg !== prev.seg || w.start - prev.end > 0.3 || /[.,!?…—:]$/.test(prev.text))) flush();
    cur.push(w);
  });
  flush();
  return out;
})();
const Captions: React.FC<{t: number}> = ({t}) => {
  const i = PHRASES.findIndex((p, k) => t >= p.start - 0.05 && t < Math.min((PHRASES[k + 1]?.start ?? 999) - 0.05, p.end + 0.5));
  if (i < 0) return null;
  const p = PHRASES[i];
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1500, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 14px'}}>
      {p.words.map((w, k) => (
        <span key={k} style={{fontFamily: SANS, fontWeight: 800, fontSize: 58, color: w.key && t >= w.start - 0.04 ? PEACH : '#fff', WebkitTextStroke: '9px rgba(25,8,12,0.85)', paintOrder: 'stroke fill', lineHeight: 1.2, opacity: t >= w.start - 0.04 ? 1 : 0.0}}>
          {w.text}
        </span>
      ))}
    </div>
  );
};
const Footer: React.FC = () => (
  <div style={{position: 'absolute', bottom: 70, width: '100%', textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 25, color: 'rgba(255,255,255,0.88)', textShadow: '0 2px 4px rgba(0,0,0,0.6)'}}>Produk kosmetik · Kesan berbeza bagi setiap individu</div>
);

/* ---------------- composition ---------------- */
// Blender version: layer 'bg' = background gradient only, 'fg' = transparent text/caption layer (3D comes from Blender frames)
const BGB: Record<string, string> = {
  red: 'radial-gradient(circle at 50% 40%, #EC1E35 0%, #A6081C 50%, #4E020D 100%)',
  blue: 'radial-gradient(circle at 50% 40%, #3A68FF 0%, #1834C0 50%, #08125A 100%)',
  pink: 'radial-gradient(circle at 50% 31%, #F45DA9 0%, #C21A73 50%, #62063F 100%)',
};
export const MeryLayer: React.FC<{layer: 'bg' | 'fg'; watermark?: string; watermarkOpacity?: number}> = ({layer, watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const T = f / fps;
  const st = state(T);
  const {scene, cam} = st;
  if (layer === 'bg') {
    const bg = st.bg ?? 'red';
    return (
      <AbsoluteFill style={{background: BGB[bg]}}>
        {bg === 'pink' && <div style={{position: 'absolute', left: 168, top: 268, width: 224, height: 224, borderRadius: '50%', background: 'radial-gradient(circle at 40% 38%, #FFFFFF 0%, #FCEAF4 80%, #F6CFE4 100%)', boxShadow: '0 0 120px 60px rgba(255,235,245,0.45)'}} />}
      </AbsoluteFill>
    );
  }
  const fib = project(cam, lipPoint(false, -0.02, 0.4, 0, 0.1));
  const rawEdge = project(cam, lipPoint(false, FLAKE.u1 - 0.04, 0.32, 0, 0.01));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(20,0,8,0.42) 100%)'}} />
      {scene === 0 && <Title t={T > B[7] ? 1 : T} />}
      <Callout T={T} at={K.melekat - 0.15} until={B[2]} x={340} y={430} text="MASIH MELEKAT" target={fib} />
      <Callout T={T} at={K.koyak - 0.05} until={B[3]} x={560} y={430} text="LAPISAN KOYAK" target={rawEdge} />
      <Callout T={T} at={K.pedih - 0.1} until={B[4]} x={540} y={470} text="PEDIH" fade />
      <Callout T={T} at={K.mery - 0.1} until={B[5]} x={540} y={430} text="MERYCODE 10ML" />
      <Callout T={T} at={B[5] + 0.25} until={B[6]} x={650} y={380} text="SETIAP MALAM" />
      <Callout T={T} at={K.lembut - 0.1} until={B[7]} x={540} y={440} text="BIBIR LEMBUT" green />
      <Footer />
      {scene !== 0 && <Captions t={T} />}
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
    </AbsoluteFill>
  );
};

export const MeryVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const T = f / fps;
  const st = state(T);
  const {scene, t, cam} = st;
  // screen anchors
  const tip = project(cam, flakeTip(Math.max(0, st.lift ?? 0)));
  const fib = project(cam, lipPoint(false, -0.02, 0.4, 0, 0.1));
  const rawEdge = project(cam, lipPoint(false, FLAKE.u1 - 0.04, 0.32, 0, 0.01));
  // serum finger: tip rides the leading edge of the serum sweep on the lower lip
  const sw = st.serum ?? 0;
  const edge = project(cam, lipPoint(false, -1 + 2 * Math.max(0.03, sw), 0.35, 0, 0.05));
  const fingerIn = scene === 4 ? ease((T - (K.sapu - 0.7)) / 0.6) * (1 - ease((T - K.sapu - 2.6) / 0.6)) : 0;
  const pinchOp = scene <= 2 ? 1 - clamp((T - K.koyak - 0.9) / 0.5) : 0;
  const pullOff = scene === 2 ? ease((T - K.koyak - 0.9) / 1.4) : 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: scene === 3 && T > K.merekah - 0.1 && T < K.merekah + 0.25 ? `translate(${Math.sin(T * 90) * 6}px,0)` : undefined}}>
        <Lips3D {...st} />
      </AbsoluteFill>
      {/* vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(20,0,8,0.42) 100%)'}} />

      {/* text layers */}
      {scene === 0 && <Title t={T > B[7] ? 1 : T} />}
      <Callout T={T} at={K.melekat - 0.15} until={B[2]} x={340} y={430} text="MASIH MELEKAT" target={fib} />
      <Callout T={T} at={K.koyak - 0.05} until={B[3]} x={560} y={430} text="LAPISAN KOYAK" target={rawEdge} />
      <Callout T={T} at={K.pedih - 0.1} until={B[4]} x={540} y={470} text="PEDIH" fade />
      <Callout T={T} at={K.mery - 0.1} until={B[5]} x={540} y={430} text="MERYCODE 10ML" />
      <Callout T={T} at={B[5] + 0.25} until={B[6]} x={650} y={380} text="SETIAP MALAM" />
      <Callout T={T} at={K.lembut - 0.1} until={B[7]} x={540} y={440} text="BIBIR LEMBUT" green />

      <Footer />
      {scene !== 0 && <Captions t={T} />}
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('mery/audio.mp3')} />
    </AbsoluteFill>
  );
};
