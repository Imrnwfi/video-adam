// Style 1 (pixel) — full-resolution text & overlay components.
import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export const F_PIX = '"Pixelify Sans", monospace';
export const INK = '#1A1420';
export const YEL = '#FFD23F';

// story-time warp: components are written in the original VO timeline; the context maps real time → story time.
export const WarpCtx = React.createContext<(t: number) => number>((t) => t);
export const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inv = React.useContext(WarpCtx);
  return inv(f / fps);
};
export const makeWarp = (bp: number[][]) => {
  const map = (t: number, from: 0 | 1) => {
    const to = 1 - from;
    if (t <= bp[0][from]) return bp[0][to];
    for (let i = 1; i < bp.length; i++) {
      const a = bp[i - 1];
      const b = bp[i];
      if (t <= b[from]) {
        if (b[from] === a[from]) return b[to];
        return a[to] + ((t - a[from]) / (b[from] - a[from])) * (b[to] - a[to]);
      }
    }
    const l = bp[bp.length - 1];
    return l[to] + (t - l[from]);
  };
  // inv: in a cut gap, story time jumps; pick the end of the gap
  return {fwd: (t: number) => map(t, 0), inv: (t: number) => {
    for (let i = 1; i < bp.length; i++) if (bp[i][1] === bp[i - 1][1] && Math.abs(t - bp[i][1]) < 1e-6) return bp[i][0];
    return map(t, 1);
  }};
};
const cl = (v: number) => Math.max(0, Math.min(1, v));
// stepped pop: 0 → 1.15 → 1 in ~0.25s, quantized to frames (pixel feel)
export const popK = (t: number, at: number, d = 0.25) => {
  const x = cl((t - at) / d);
  if (x <= 0) return 0;
  const s = x < 0.6 ? (x / 0.6) * 1.15 : 1.15 - ((x - 0.6) / 0.4) * 0.15;
  return Math.round(s * 8) / 8;
};
export const outK = (t: number, to?: number, d = 0.15) => (to === undefined ? 1 : cl((to - t) / d));

const pixStroke = (w: number): React.CSSProperties => ({
  WebkitTextStroke: `${w}px ${INK}`,
  paintOrder: 'stroke fill',
  textShadow: `0 ${Math.round(w * 0.7)}px 0 ${INK}`,
});

// ---------- captions ----------
type Word = {text: string; start: number; end: number};
export type Phrase = {start: number; end: number; words: {t: string; s: number; k: boolean}[]};
export const buildPhrases = (W: Word[], keys: string[], max = 4): Phrase[] => {
  const K = new Set(keys.map((k) => k.toLowerCase()));
  const out: Phrase[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (!cur.length) return;
    let used = false;
    out.push({
      start: cur[0].start,
      end: cur[cur.length - 1].end,
      words: cur.map((w) => {
        const bare = w.text.replace(/[^\p{L}\p{N}-]/gu, '').toLowerCase();
        const k = !used && K.has(bare);
        if (k) used = true;
        return {t: w.text, s: w.start, k};
      }),
    });
    cur = [];
  };
  W.forEach((w, i) => {
    cur.push(w);
    const next = W[i + 1];
    const punct = /[.,!?]$/.test(w.text);
    const gap = next ? next.start - w.end > 0.35 : true;
    if (punct || gap || cur.length >= max) flush();
  });
  flush();
  return out;
};

export const Caption1: React.FC<{phrases: Phrase[]; y?: number | ((t: number) => number)}> = ({phrases, y = 1300}) => {
  const t = useT();
  const i = phrases.findIndex((p, j) => t >= p.start - 0.05 && t < Math.min(phrases[j + 1]?.start ?? 1e9, p.end + 0.6));
  if (i < 0) return null;
  const p = phrases[i];
  const k = popK(t, p.start - 0.05, 0.18);
  const top = typeof y === 'function' ? y(t) : y;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top, textAlign: 'center', transform: `scale(${0.85 + 0.15 * k})`, transformOrigin: '50% 50%'}}>
      <span style={{fontFamily: F_PIX, fontWeight: 700, fontSize: 64, lineHeight: 1.25, color: '#fff', letterSpacing: 1, ...pixStroke(11), background: 'rgba(26,20,32,0.55)', padding: '4px 22px 10px', borderRadius: 10, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone'}}>
        {p.words.map((w, j) => (
          <span key={j} style={{color: w.k ? YEL : '#fff', display: t >= w.s - 0.08 ? 'inline' : 'none'}}>
            {w.t}
            {j < p.words.length - 1 ? ' ' : ''}
          </span>
        ))}
      </span>
    </div>
  );
};

// ---------- HUD (VCR) ----------
const Tri: React.FC<{dir: 1 | -1; size: number}> = ({dir, size}) => (
  <div style={{width: size * 0.8, height: size, background: '#fff', clipPath: dir > 0 ? 'polygon(0 0,100% 50%,0 100%)' : 'polygon(100% 0,0 50%,100% 100%)', filter: `drop-shadow(0 3px 0 ${INK})`}} />
);
export const Hud: React.FC<{kind: 'ff' | 'rw' | 'play'; label: string; from: number; to: number}> = ({kind, label, from, to}) => {
  const t = useT();
  if (t < from || t > to) return null;
  const blink = Math.floor((t - from) * 4) % 2 === 0 || t - from > 1;
  const n = kind === 'play' ? 1 : 2;
  const dir = kind === 'rw' ? -1 : 1;
  return (
    <div style={{position: 'absolute', left: 64, top: 150, display: 'flex', alignItems: 'center', gap: 4}}>
      <div style={{display: 'flex', gap: 2, opacity: blink ? 1 : 0.2, outline: `0px solid ${INK}`}}>
        {Array.from({length: n}, (_, i) => (
          <Tri key={i} dir={dir} size={44} />
        ))}
      </div>
      <span style={{marginLeft: 16, fontFamily: F_PIX, fontWeight: 700, fontSize: 52, color: '#fff', ...pixStroke(9)}}>{label}</span>
    </div>
  );
};

// ---------- labels ----------
export const PointerLabel: React.FC<{text: string; at: number; to?: number; x: number; y: number; px: number; py: number; size?: number}> = ({text, at, to, x, y, px, py, size = 40}) => {
  const t = useT();
  const k = popK(t, at) * outK(t, to);
  if (k <= 0) return null;
  const lk = cl((t - at) / 0.2);
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={x} y1={y} x2={x + (px - x) * lk} y2={y + (py - y) * lk} stroke={INK} strokeWidth={10} strokeLinecap="square" />
        <line x1={x} y1={y} x2={x + (px - x) * lk} y2={y + (py - y) * lk} stroke="#fff" strokeWidth={4} strokeLinecap="square" />
        {lk >= 1 && <rect x={px - 8} y={py - 8} width={16} height={16} fill="#fff" stroke={INK} strokeWidth={4} />}
      </svg>
      <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) scale(${k})`, transformOrigin: '50% 100%', paddingBottom: 6, fontFamily: F_PIX, fontWeight: 700, fontSize: size, color: '#fff', whiteSpace: 'nowrap', ...pixStroke(9)}}>{text}</div>
    </>
  );
};

const NoIcon: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 20 20" style={{shapeRendering: 'crispEdges'}}>
    <circle cx={10} cy={10} r={7.5} fill="none" stroke="#fff" strokeWidth={2.6} />
    <line x1={5} y1={5} x2={15} y2={15} stroke="#fff" strokeWidth={2.6} />
  </svg>
);
const CheckIcon: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 20 20">
    <polyline points="3,10 8,15 17,4" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="square" />
  </svg>
);
const AlertIcon: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 20 20">
    <polygon points="10,2 19,18 1,18" fill="#FFD23F" stroke={INK} strokeWidth={1.6} />
    <rect x={9} y={7} width={2} height={6} fill={INK} />
    <rect x={9} y={14.5} width={2} height={2} fill={INK} />
  </svg>
);
export const BADGE = {red: '#C8323C', blue: '#2E6FC8', navy: '#2A2F6B', green: '#3E9A3A', pink: '#D9437A'};
export const Badge: React.FC<{text: string; at: number; to?: number; x: number; y: number; color?: keyof typeof BADGE; icon?: 'no' | 'check' | 'alert'; size?: number; rot?: number}> = ({text, at, to, x, y, color = 'red', icon, size = 44, rot = 0}) => {
  const t = useT();
  const k = popK(t, at) * outK(t, to);
  if (k <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${k})`,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        background: BADGE[color],
        border: `6px solid ${INK}`,
        borderRadius: 14,
        boxShadow: `0 8px 0 ${INK}, inset 0 -6px 0 rgba(0,0,0,0.22), inset 0 5px 0 rgba(255,255,255,0.25)`,
        padding: `${size * 0.22}px ${size * 0.5}px`,
        whiteSpace: 'nowrap',
      }}
    >
      {icon === 'no' && <NoIcon size={size} />}
      {icon === 'check' && <CheckIcon size={size} />}
      {icon === 'alert' && <AlertIcon size={size} />}
      <span style={{fontFamily: F_PIX, fontWeight: 700, fontSize: size, color: '#fff', textShadow: `0 4px 0 ${INK}`}}>{text}</span>
    </div>
  );
};

export const NameTag: React.FC<{text: string; at: number; to?: number; x: number; y: number}> = ({text, at, to, x, y}) => {
  const t = useT();
  const k = popK(t, at) * outK(t, to);
  if (k <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) scale(${k})`, transformOrigin: '50% 100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{background: BADGE.red, border: `6px solid ${INK}`, padding: '6px 22px', fontFamily: F_PIX, fontWeight: 700, fontSize: 42, color: '#fff', textShadow: `0 4px 0 ${INK}`, boxShadow: `inset 0 -5px 0 rgba(0,0,0,0.25)`}}>{text}</div>
      <div style={{width: 0, height: 0, borderLeft: '16px solid transparent', borderRight: '16px solid transparent', borderTop: `18px solid ${INK}`}} />
    </div>
  );
};

export const SectionTag: React.FC<{n: number; from: number; to: number}> = ({n, from, to}) => {
  const t = useT();
  const k = popK(t, from) * outK(t, to);
  if (k <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 540, top: 250, transform: `translate(-50%,-50%) scale(${k})`, display: 'flex', alignItems: 'stretch', border: `6px solid ${INK}`, boxShadow: `0 8px 0 ${INK}`}}>
      <div style={{background: BADGE.navy, padding: '8px 22px', fontFamily: F_PIX, fontWeight: 700, fontSize: 50, color: '#fff', textShadow: `0 4px 0 ${INK}`}}>SEBAB</div>
      <div style={{background: YEL, padding: '8px 22px', fontFamily: F_PIX, fontWeight: 700, fontSize: 56, color: INK, borderLeft: `6px solid ${INK}`}}>#{n}</div>
    </div>
  );
};

// big red X that slams down
export const BigX: React.FC<{at: number; to?: number; x: number; y: number; size?: number}> = ({at, to, x, y, size = 380}) => {
  const t = useT();
  if (t < at || (to !== undefined && t > to)) return null;
  const u = cl((t - at) / 0.18);
  const s = 2.2 - 1.2 * u;
  const op = cl(u * 3);
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" style={{position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s}) rotate(${-8 + 8 * u}deg)`, opacity: op, filter: `drop-shadow(0 10px 0 ${INK})`}}>
      <g strokeLinecap="square">
        <line x1={3} y1={3} x2={17} y2={17} stroke={INK} strokeWidth={5.4} />
        <line x1={17} y1={3} x2={3} y2={17} stroke={INK} strokeWidth={5.4} />
        <line x1={3} y1={3} x2={17} y2={17} stroke="#E22B3A" strokeWidth={3.4} />
        <line x1={17} y1={3} x2={3} y2={17} stroke="#E22B3A" strokeWidth={3.4} />
      </g>
    </svg>
  );
};

export const ZoomBracket: React.FC<{at: number; x: number; y: number; w?: number; dur?: number}> = ({at, x, y, w = 260, dur = 0.5}) => {
  const t = useT();
  const u = (t - at) / dur;
  if (u < 0 || u > 1) return null;
  const s = w * (1.4 - 0.5 * Math.min(1, u * 2));
  const L = 50;
  const c = (sx: number, sy: number) => (
    <polyline points={`${x + sx * s / 2},${y + sy * (s / 2 - L)} ${x + sx * s / 2},${y + sy * s / 2} ${x + sx * (s / 2 - L)},${y + sy * s / 2}`} fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="square" />
  );
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, filter: `drop-shadow(0 4px 0 ${INK})`}}>
      {c(-1, -1)}
      {c(1, -1)}
      {c(-1, 1)}
      {c(1, 1)}
    </svg>
  );
};

export const Burst: React.FC<{at: number; x: number; y: number; dur?: number; col?: string; n?: number}> = ({at, x, y, dur = 0.4, col = '#fff', n = 14}) => {
  const t = useT();
  const u = (t - at) / dur;
  if (u < 0 || u > 1) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      {Array.from({length: n}, (_, i) => {
        const a = (i / n) * Math.PI * 2 + i * 0.3;
        const r0 = 120 + u * 260;
        const r1 = r0 + 90 * (1 - u) + (i % 3) * 30;
        return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke={col} strokeWidth={12 * (1 - u) + 2} strokeLinecap="square" />;
      })}
    </svg>
  );
};

export const ChevronWipe: React.FC<{at: number; dur?: number}> = ({at, dur = 0.7}) => {
  const t = useT();
  const u = (t - at) / dur;
  if (u < 0 || u > 1) return null;
  const x = interpolate(u, [0, 1], [-1400, 1400]);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', top: 0, left: x + i * 300 - 400, width: 520, height: 1920, background: 'rgba(255,255,255,0.55)', clipPath: 'polygon(0 0,45% 0,100% 50%,45% 100%,0 100%,55% 50%)'}} />
      ))}
    </div>
  );
};

export const Flash: React.FC<{at: number; dur?: number; col?: string; max?: number}> = ({at, dur = 0.12, col = '#fff', max = 0.85}) => {
  const t = useT();
  const u = (t - at) / dur;
  if (u < 0 || u > 1) return null;
  return <div style={{position: 'absolute', inset: 0, background: col, opacity: max * (1 - u)}} />;
};

export const Halftone: React.FC<{opacity?: number}> = ({opacity = 0.1}) => (
  <div style={{position: 'absolute', inset: 0, opacity, mixBlendMode: 'multiply', backgroundImage: `radial-gradient(${INK} 28%, transparent 30%)`, backgroundSize: '12px 12px', pointerEvents: 'none'}} />
);

export const Disclaimer: React.FC<{text: string; at: number; to?: number; y?: number; size?: number}> = ({text, at, to, y = 1420, size = 30}) => {
  const t = useT();
  if (t < at || (to !== undefined && t > to)) return null;
  return <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: F_PIX, fontWeight: 700, fontSize: size, color: '#fff', letterSpacing: 2, ...pixStroke(6)}}>{text}</div>;
};
