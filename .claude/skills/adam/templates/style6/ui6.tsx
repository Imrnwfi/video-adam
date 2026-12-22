// Style 6 — quiet night silhouette animation: maroon world, black silhouettes, one gold accent,
// big condensed caption text at the top with gold highlight blocks and serif-italic emotion words.
// Our own figure design; everything is SVG/DOM, no 3D.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export const C6 = {
  bgTop: '#0B1A35',
  bgMid: '#173462',
  bgLow: '#050B18',
  floor: '#060D1C',
  sil: '#04070F',
  silRim: 'rgba(242,190,110,0.28)',
  gold: '#F2C35A',
  goldSoft: 'rgba(242,195,90,0.35)',
  ink: '#0B1630',
  white: '#FBF4EA',
};
export const F_COND = 'Anton, Impact, sans-serif';
export const F_ITAL = '"DM Serif Display", Georgia, serif';

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ease = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
export const k = (t: number, a: number, b: number) => ease((t - a) / (b - a));
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ---------- background: maroon night with stars, drifting dust, vignette ---------- */
export const NightBg: React.FC<{t: number; floorY?: number; moon?: {x: number; y: number; r: number} | null; glow?: number}> = ({t, floorY = 1380, moon, glow = 0}) => (
  <AbsoluteFill>
    <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 90% 60% at 50% 55%, ${C6.bgMid} 0%, ${C6.bgTop} 55%, ${C6.bgLow} 100%)`}} />
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: 70}, (_, i) => {
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.8 + rnd(i) * 1.6) + i));
        return <circle key={i} cx={rnd(i + 1) * 1080} cy={rnd(i + 2) * floorY * 0.95} r={0.8 + rnd(i + 3) * 1.8} fill="#FFE9C8" opacity={0.25 + tw * 0.45} />;
      })}
      {Array.from({length: 26}, (_, i) => {
        const y = ((rnd(i + 50) * 1900 - t * (8 + rnd(i) * 14)) % 1900 + 1900) % 1900;
        const x = rnd(i + 60) * 1080 + Math.sin(t * 0.5 + i) * 20;
        return <circle key={`d${i}`} cx={x} cy={y} r={1.5 + rnd(i + 70) * 2.5} fill={C6.gold} opacity={0.18 + rnd(i + 80) * 0.25} />;
      })}
      {moon && <Moon {...moon} />}
      {glow > 0 && <ellipse cx={540} cy={floorY - 300} rx={520} ry={420} fill="url(#warmGlow)" opacity={glow} />}
      <defs>
        <radialGradient id="warmGlow">
          <stop offset="0" stopColor="#F7B866" stopOpacity={0.55} />
          <stop offset="1" stopColor="#F7B866" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="floorG" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#0E1D3A" />
          <stop offset="1" stopColor="#030812" />
        </linearGradient>
      </defs>
      <rect x={0} y={floorY} width={1080} height={1920 - floorY} fill="url(#floorG)" />
      <line x1={0} x2={1080} y1={floorY} y2={floorY} stroke="#24427A" strokeWidth={3} />
    </svg>
  </AbsoluteFill>
);

export const Vignette: React.FC = () => <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 65% at 50% 50%, rgba(0,0,0,0) 55%, rgba(1,3,10,0.75) 100%)', pointerEvents: 'none'}} />;

export const Moon: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <g>
    <circle cx={x} cy={y} r={r * 3} fill="url(#moonGlow)" />
    <defs>
      <radialGradient id="moonGlow">
        <stop offset="0" stopColor="#FFE2B0" stopOpacity={0.35} />
        <stop offset="1" stopColor="#FFE2B0" stopOpacity={0} />
      </radialGradient>
      <mask id={`mm${x}${y}`}>
        <circle cx={x} cy={y} r={r} fill="#fff" />
        <circle cx={x + r * 0.42} cy={y - r * 0.2} r={r * 0.9} fill="#000" />
      </mask>
    </defs>
    <circle cx={x} cy={y} r={r} fill="#FFF1D6" mask={`url(#mm${x}${y})`} />
  </g>
);

/* ---------- silhouette figure (our own design: slim, white kopiah) ---------- */
type P = [number, number];
export type Joints = {head: P; neck: P; hip: P; lElb: P; lHand: P; rElb: P; rHand: P; lKnee: P; lFoot: P; rKnee: P; rFoot: P};
export const POSE: Record<string, Joints> = {
  stand: {head: [100, 62], neck: [100, 104], hip: [100, 250], lElb: [90, 178], lHand: [86, 246], rElb: [110, 178], rHand: [114, 246], lKnee: [95, 350], lFoot: [93, 446], rKnee: [105, 350], rFoot: [108, 446]},
  slump: {head: [110, 80], neck: [104, 116], hip: [100, 250], lElb: [96, 188], lHand: [94, 256], rElb: [108, 188], rHand: [110, 256], lKnee: [95, 350], lFoot: [93, 446], rKnee: [105, 350], rFoot: [108, 446]},
  sit: {head: [96, 182], neck: [94, 220], hip: [88, 346], lElb: [110, 290], lHand: [150, 334], rElb: [104, 292], rHand: [144, 330], lKnee: [168, 344], lFoot: [170, 446], rKnee: [162, 350], rFoot: [160, 446]},
  sitPhone: {head: [104, 190], neck: [96, 222], hip: [88, 346], lElb: [118, 304], lHand: [146, 272], rElb: [112, 306], rHand: [142, 276], lKnee: [168, 344], lFoot: [170, 446], rKnee: [162, 350], rFoot: [160, 446]},
  sitSlump: {head: [112, 204], neck: [100, 232], hip: [88, 346], lElb: [114, 300], lHand: [150, 336], rElb: [108, 300], rHand: [146, 334], lKnee: [168, 344], lFoot: [170, 446], rKnee: [162, 350], rFoot: [160, 446]},
  read: {head: [106, 188], neck: [98, 222], hip: [88, 346], lElb: [116, 300], lHand: [156, 288], rElb: [110, 302], rHand: [150, 292], lKnee: [168, 344], lFoot: [170, 446], rKnee: [162, 350], rFoot: [160, 446]},
  hug: {head: [86, 296], neck: [86, 332], hip: [76, 440], lElb: [112, 392], lHand: [142, 388], rElb: [106, 398], rHand: [136, 394], lKnee: [138, 380], lFoot: [164, 446], rKnee: [132, 386], rFoot: [158, 446]},
};
export const mixPose = (a: Joints, b: Joints, u: number): Joints => {
  const o = {} as Joints;
  (Object.keys(a) as (keyof Joints)[]).forEach((key) => {
    o[key] = [a[key][0] + (b[key][0] - a[key][0]) * u, a[key][1] + (b[key][1] - a[key][1]) * u];
  });
  return o;
};
export const walkPose = (ph: number): Joints => {
  const s = Math.sin(ph),
    c = Math.cos(ph);
  const b = POSE.stand;
  return {
    ...b,
    head: [b.head[0] + 4, b.head[1] + Math.abs(c) * 4],
    neck: [b.neck[0] + 3, b.neck[1] + Math.abs(c) * 4],
    lElb: [100 + s * 18, 178],
    lHand: [100 + s * 34, 240],
    rElb: [100 - s * 18, 178],
    rHand: [100 - s * 34, 240],
    lKnee: [100 + s * 26 + 8, 348],
    lFoot: [100 + s * 44, 446 - Math.max(0, -c) * 14],
    rKnee: [100 - s * 26 + 8, 348],
    rFoot: [100 - s * 44, 446 - Math.max(0, c) * 14],
  };
};

export const Figure: React.FC<{
  x: number;
  y: number; // feet line
  h?: number; // px height of the 460 box
  j: Joints;
  flip?: boolean;
  t?: number;
  rim?: boolean;
  glow?: number; // golden outline glow 0..1
  hijab?: boolean;
  children?: React.ReactNode; // extra svg in local coords (props held)
}> = ({x, y, h = 560, j, flip, t = 0, rim = true, glow = 0, hijab, children}) => {
  const s = h / 460;
  const br = Math.sin(t * 1.6) * 2.2;
  const J = {...j, head: [j.head[0], j.head[1] + br] as P, neck: [j.neck[0], j.neck[1] + br * 0.6] as P};
  const limb = (a: P, b: P, c: P, w: number) => <path d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${c[0]} ${c[1]}`} fill="none" stroke={C6.sil} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
  const sh: P = [J.neck[0], J.neck[1] + 14];
  return (
    <g transform={`translate(${x} ${y - 446 * s}) scale(${flip ? -s : s} ${s}) translate(${flip ? -200 : 0} 0)`} style={{filter: glow > 0 ? `drop-shadow(0 0 ${14 * glow}px rgba(242,195,90,${0.8 * glow}))` : rim ? 'drop-shadow(3px 0 3px rgba(242,180,110,0.22))' : undefined}}>
      {limb(sh, J.lElb, J.lHand, 17)}
      {limb(J.hip, J.lKnee, J.lFoot, 20)}
      <path d={`M${J.neck[0]} ${J.neck[1] + 6} L${J.hip[0]} ${J.hip[1]}`} stroke={C6.sil} strokeWidth={50} strokeLinecap="round" />
      {limb(J.hip, J.rKnee, J.rFoot, 20)}
      <ellipse cx={J.lFoot[0] + 8} cy={J.lFoot[1] + 2} rx={16} ry={7} fill={C6.sil} />
      <ellipse cx={J.rFoot[0] + 8} cy={J.rFoot[1] + 2} rx={16} ry={7} fill={C6.sil} />
      {hijab ? (
        <path d={`M${J.head[0] - 32} ${J.head[1] + 40} Q${J.head[0] - 36} ${J.head[1] - 36} ${J.head[0]} ${J.head[1] - 34} Q${J.head[0] + 36} ${J.head[1] - 36} ${J.head[0] + 34} ${J.head[1] + 30} Q${J.head[0] + 20} ${J.head[1] + 60} ${J.neck[0]} ${J.neck[1] + 40} Z`} fill={C6.sil} />
      ) : (
        <>
          <circle cx={J.head[0]} cy={J.head[1]} r={28} fill={C6.sil} />
          <path d={`M${J.head[0] - 27} ${J.head[1] - 6} Q${J.head[0] - 26} ${J.head[1] - 34} ${J.head[0]} ${J.head[1] - 34} Q${J.head[0] + 26} ${J.head[1] - 34} ${J.head[0] + 27} ${J.head[1] - 6} Z`} fill="#F4EEE4" />
        </>
      )}
      {children}
      {limb(sh, J.rElb, J.rHand, 17)}
    </g>
  );
};

/* ---------- small UI pieces ---------- */
export const Pill: React.FC<{x: number; y: number; text: string; at: number; t: number; size?: number; solid?: boolean; anchor?: 'c' | 'l'}> = ({x, y, text, at, t, size = 30, solid, anchor = 'c'}) => {
  const u = k(t, at, at + 0.35);
  if (u <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(${anchor === 'c' ? '-50%' : '0'}, ${(1 - u) * 14}px)`,
        opacity: u,
        fontFamily: F_COND,
        fontSize: size,
        letterSpacing: 1.5,
        color: solid ? C6.ink : C6.gold,
        background: solid ? C6.gold : 'rgba(8,16,34,0.65)',
        border: `3px solid ${C6.gold}`,
        borderRadius: 999,
        padding: `${size * 0.22}px ${size * 0.7}px`,
        whiteSpace: 'nowrap',
        boxShadow: `0 0 ${20 * u}px rgba(242,195,90,0.35)`,
      }}
    >
      {text}
    </div>
  );
};

/* ---------- captions: big condensed lines at the top, words blur-in, gold highlight sweep, serif italics ---------- */
export type W6 = {text: string; start: number; end: number};
export type Emph = [string, number, 'hl' | 'it'];
const norm = (s: string) => s.toLowerCase().replace(/[.,?!"“”]/g, '');
export const buildCards = (words: W6[]) => {
  const cards: {i0: number; i1: number}[] = [];
  let i0 = 0;
  for (let i = 0; i < words.length; i++) {
    const w = words[i].text;
    const n = i - i0 + 1;
    const end = /[.?!]$/.test(w) || (/,$/.test(w) && n >= 5) || n >= 11 || (i + 1 < words.length && words[i + 1].start - words[i].end > 0.7);
    if (end || i === words.length - 1) {
      cards.push({i0, i1: i});
      i0 = i + 1;
    }
  }
  return cards;
};
export const resolveEmph = (words: W6[], list: Emph[]) => {
  const st: ('hl' | 'it' | undefined)[] = words.map(() => undefined);
  list.forEach(([txt, at, style]) => {
    let best = -1,
      bd = 4;
    words.forEach((w, i) => {
      if (norm(w.text) === norm(txt) && Math.abs(w.start - at) < bd) {
        bd = Math.abs(w.start - at);
        best = i;
      }
    });
    if (best >= 0) st[best] = style;
  });
  return st;
};

export const Captions6: React.FC<{words: W6[]; emph: Emph[]; top?: number}> = ({words, emph, top = 230}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const cards = React.useMemo(() => buildCards(words), [words]);
  const st = React.useMemo(() => resolveEmph(words, emph), [words, emph]);
  const ci = cards.findIndex((c, i) => t >= words[c.i0].start - 0.12 && (i === cards.length - 1 || t < words[cards[i + 1].i0].start - 0.12));
  if (ci < 0) return null;
  const c = cards[ci];
  const nextStart = ci < cards.length - 1 ? words[cards[ci + 1].i0].start - 0.12 : 1e9;
  const out = clamp01((nextStart - t) / 0.12);
  const lastEnd = words[c.i1].end;
  const linger = clamp01(1 - (t - lastEnd - 2.2) / 0.4);
  const items: React.ReactNode[] = [];
  for (let i = c.i0; i <= c.i1; i++) {
    const w = words[i];
    const u = clamp01((t - (w.start - 0.1)) / 0.24);
    const s = st[i];
    const nextHl = i < c.i1 && st[i + 1] === 'hl';
    if (s === 'it') {
      items.push(
        <span key={i} style={{fontFamily: F_ITAL, fontStyle: 'italic', textTransform: 'none', fontSize: '1.12em', color: C6.gold, letterSpacing: 0, opacity: u, filter: `blur(${(1 - u) * 8}px)`, textShadow: '0 0 18px rgba(242,195,90,0.45)', marginRight: '0.28em'}}>
          {w.text}
        </span>,
      );
    } else if (s === 'hl') {
      const sw = clamp01((t - w.start) / 0.3);
      items.push(
        <span key={i} style={{display: 'inline-block', marginRight: '0.28em', color: sw > 0.5 ? C6.gold : C6.white, opacity: u, filter: `blur(${(1 - u) * 8}px)`, transform: `scale(${1 + 0.08 * Math.sin(Math.PI * sw)})`, textShadow: sw > 0.5 ? '0 0 22px rgba(242,195,90,0.55), 0 4px 18px rgba(0,0,0,0.55)' : undefined}}>
          {w.text}
        </span>,
      );
    } else {
      items.push(
        <span key={i} style={{opacity: u, filter: `blur(${(1 - u) * 8}px)`, marginRight: '0.28em', display: 'inline-block'}}>
          {w.text}
        </span>,
      );
    }
  }
  return (
    <div style={{position: 'absolute', top, left: 70, right: 70, textAlign: 'center', fontFamily: F_COND, fontSize: 72, lineHeight: 1.18, textTransform: 'uppercase', color: C6.white, letterSpacing: 1, opacity: out * linger, textShadow: '0 4px 18px rgba(0,0,0,0.55)'}}>
      {items}
    </div>
  );
};

/* camera: slow push / pan for a scene */
export const Cam: React.FC<{s: number; x?: number; y?: number; children: React.ReactNode}> = ({s, x = 0, y = 0, children}) => (
  <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: '540px 1000px'}}>{children}</AbsoluteFill>
);

export const lerp = (t: number, ts: number[], vs: number[]) => interpolate(t, ts, vs, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => x * x * (3 - 2 * x)});

export const Handle6: React.FC<{text: string; opacity?: number; bottom?: number}> = ({text, opacity = 0.92, bottom = 110}) => (
  <div style={{position: 'absolute', bottom, width: '100%', textAlign: 'center', fontFamily: 'Poppins, sans-serif', fontWeight: 800, fontSize: 40, color: '#fff', opacity, WebkitTextStroke: '7px rgba(5,11,24,0.75)', paintOrder: 'stroke fill', textShadow: '0 3px 6px rgba(0,0,0,0.4)'}}>{text}</div>
);
