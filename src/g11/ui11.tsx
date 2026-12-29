// Style 11 UI: blueprint grid world, white line-art Malaysian silhouettes, top kinetic caption (white +
// yellow keywords), checklist, red circle, stamp, labels with leader lines, burst rays, warning sign.
import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {INK} from './Amir';

export const BLUE = '#1F5296';
export const BLUE2 = '#173F78';
export const YEL = '#FFD23F';
export const RED = '#E63946';
export const GRN = '#2BB673';
export const ORG = '#FF8C42';
const ease = (k: number) => k * k * (3 - 2 * k);
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export const Pop: React.FC<{at: number; until?: number; children: React.ReactNode; from?: number; style?: React.CSSProperties}> = ({at, until = 999, children, from = 0.3, style}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < at * fps || f >= until * fps) return null;
  const s = spring({frame: f - Math.round(at * fps), fps, config: {damping: 11, mass: 0.5}});
  return <div style={{transform: `scale(${interpolate(s, [0, 1], [from, 1])})`, opacity: Math.min(1, s * 2.5), ...style}}>{children}</div>;
};

/* ---------- blueprint background ---------- */
type Sil = 'washer' | 'palm' | 'house' | 'chicken' | 'skyline' | 'shelf' | 'fan' | 'sun' | 'window' | 'sink';
const Silhouette: React.FC<{k: Sil; x: number; y: number; s?: number; t: number}> = ({k, x, y, s = 1, t}) => {
  const L = {stroke: '#FFFFFF', strokeWidth: 4, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  let g: React.ReactNode = null;
  switch (k) {
    case 'washer':
      g = (
        <g {...L}>
          <rect x={-110} y={-140} width={220} height={280} rx={14} />
          <line x1={-110} y1={-90} x2={110} y2={-90} />
          <circle cx={0} cy={20} r={70} />
          <circle cx={0} cy={20} r={50} />
          <circle cx={70} cy={-115} r={10} />
          <circle cx={40} cy={-115} r={10} />
        </g>
      );
      break;
    case 'palm':
      g = (
        <g {...L} transform={`rotate(${Math.sin(t * 1.2 + x) * 3})`}>
          <path d="M0 0 Q 10 -160 -4 -320" />
          {[-150, -110, -60, -20, 25, 70].map((a, i) => (
            <path key={i} d={`M-4 -320 q ${Math.cos((a * Math.PI) / 180) * 90} ${Math.sin((a * Math.PI) / 180) * 60 - 20} ${Math.cos((a * Math.PI) / 180) * 170} ${Math.sin((a * Math.PI) / 180) * 120 + 40}`} />
          ))}
        </g>
      );
      break;
    case 'house':
      g = (
        <g {...L}>
          <path d="M-160 0 L-160 -120 L0 -230 L160 -120 L160 0 Z" />
          <path d="M-190 -110 L0 -250 L190 -110" />
          <rect x={-40} y={-100} width={80} height={100} />
          <rect x={-130} y={-100} width={60} height={50} />
          <rect x={70} y={-100} width={60} height={50} />
          <path d="M-160 0 L-160 40 M160 0 L160 40 M-60 0 L-60 40 M60 0 L60 40" />
        </g>
      );
      break;
    case 'chicken':
      g = (
        <g {...L} transform={`translate(0 ${Math.abs(Math.sin(t * 5 + x)) * -6})`}>
          <path d="M-50 0 Q -60 -60 0 -60 Q 20 -100 40 -80 Q 60 -70 50 -50 L 64 -46 L 48 -38 Q 60 0 0 6 Z" />
          <path d="M30 -96 q 6 -14 14 -4 q 8 -10 12 4" />
          <path d="M-10 6 L -14 34 M14 6 L 16 34" />
          <path d="M-50 -10 q -30 -20 -20 -50" />
        </g>
      );
      break;
    case 'skyline':
      g = (
        <g {...L}>
          <path d="M-300 0 L-300 -120 L-240 -120 L-240 -200 L-180 -200 L-180 -90 L-120 -90 L-120 -260 L-90 -300 L-60 -260 L-60 -60 L0 -60 L0 -180 L60 -180 L60 -40" />
          <path d="M80 0 L80 -340 Q 100 -420 120 -340 L120 0 M150 0 L150 -340 Q 170 -420 190 -340 L190 0 M80 -200 L190 -200" />
          <path d="M210 0 L210 -150 L280 -150 L280 0 M-300 0 L300 0" />
        </g>
      );
      break;
    case 'shelf':
      g = (
        <g {...L}>
          <path d="M-160 0 L160 0 M-160 -140 L160 -140" />
          <rect x={-140} y={-70} width={40} height={70} rx={6} />
          <rect x={-90} y={-100} width={50} height={100} rx={8} />
          <ellipse cx={20} cy={-20} rx={50} ry={20} />
          <rect x={90} y={-60} width={40} height={60} rx={6} />
          <rect x={-120} y={-200} width={60} height={60} rx={6} />
          <path d="M10 -140 L10 -200 L80 -200 L80 -140" />
        </g>
      );
      break;
    case 'fan':
      g = (
        <g {...L}>
          <line x1={0} y1={-120} x2={0} y2={-30} />
          <circle cx={0} cy={-20} r={18} />
          <g transform={`translate(0 -20) rotate(${t * 220})`}>
            {[0, 120, 240].map((a) => (
              <ellipse key={a} cx={0} cy={0} rx={110} ry={16} transform={`rotate(${a}) translate(70 0)`} />
            ))}
          </g>
        </g>
      );
      break;
    case 'sun':
      g = (
        <g {...L}>
          <circle r={50} />
          {Array.from({length: 10}, (_, i) => (
            <line key={i} x1={0} y1={-70} x2={0} y2={-95} transform={`rotate(${i * 36 + t * 10})`} />
          ))}
        </g>
      );
      break;
    case 'window':
      g = (
        <g {...L}>
          <rect x={-120} y={-160} width={240} height={320} />
          <path d="M0 -160 L0 160 M-120 0 L120 0" />
          {[-130, -110, -90, -70, -50].map((y2) => (
            <path key={y2} d={`M-120 ${y2} L120 ${y2}`} opacity={0.5} />
          ))}
        </g>
      );
      break;
    case 'sink':
      g = (
        <g {...L}>
          <path d="M-150 0 L150 0 L120 80 L-120 80 Z" />
          <path d="M0 0 L0 -60 Q 0 -80 30 -80 L 60 -80" />
          <rect x={-120} y={-260} width={240} height={200} rx={20} />
        </g>
      );
      break;
  }
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{g}</g>;
};
export type SilSet = [Sil, number, number, number?][];
export const SETS: Record<string, SilSet> = {
  home: [['fan', 540, 140, 1], ['window', 860, 760, 0.9], ['shelf', 200, 1180, 1], ['palm', 980, 1500, 1.1]],
  bath: [['sink', 280, 1300, 1.1], ['window', 860, 560, 0.8], ['shelf', 840, 1200, 0.9]],
  laundry: [['washer', 230, 1250, 1], ['washer', 860, 1250, 1], ['sun', 880, 360, 1]],
  kampung: [['house', 300, 1480, 1.2], ['palm', 900, 1500, 1.2], ['chicken', 760, 1660, 1], ['sun', 850, 380, 1]],
  city: [['skyline', 540, 1560, 1.6], ['sun', 220, 360, 1]],
  kitchen: [['shelf', 300, 900, 1.2], ['shelf', 820, 1300, 1], ['fan', 540, 140, 1]],
  lab: [['window', 200, 700, 0.8], ['shelf', 860, 1350, 1]],
};
export const Blueprint: React.FC<{set?: string; t: number; px?: number; dark?: boolean}> = ({set = 'home', t, px = 0, dark}) => (
  <AbsoluteFill>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <defs>
        <radialGradient id="bpg" cx="0.5" cy="0.42" r="0.8">
          <stop offset="0" stopColor={dark ? '#1B3F70' : '#2961AA'} />
          <stop offset="1" stopColor={dark ? '#0D2142' : BLUE2} />
        </radialGradient>
        <pattern id="bpS" width={30} height={30} patternUnits="userSpaceOnUse">
          <path d="M30 0 L0 0 L0 30" fill="none" stroke="#FFFFFF" strokeWidth={1} opacity={0.1} />
        </pattern>
        <pattern id="bpL" width={150} height={150} patternUnits="userSpaceOnUse">
          <path d="M150 0 L0 0 L0 150" fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={0.2} />
        </pattern>
      </defs>
      <rect width={1080} height={1920} fill="url(#bpg)" />
      <rect width={1080} height={1920} fill="url(#bpS)" />
      <rect width={1080} height={1920} fill="url(#bpL)" />
      <g opacity={0.2} transform={`translate(${px} 0)`}>
        {(set === 'none' ? [] : SETS[set] ?? SETS.home).map(([k, x, y, s], i) => (
          <Silhouette key={i} k={k} x={x} y={y} s={s} t={t} />
        ))}
      </g>
      {/* drafting marks */}
      <g stroke="#FFFFFF" strokeWidth={2} opacity={0.25} fill="none">
        <path d="M40 1840 L40 1880 L80 1880" />
        <path d="M1040 1840 L1040 1880 L1000 1880" />
      </g>
    </svg>
  </AbsoluteFill>
);

/* ---------- top kinetic caption: phrase by phrase, keywords yellow ---------- */
export type CapWord = {text: string; start: number; end: number; line: number; phrase: number; key: boolean};
export const Caption11: React.FC<{t: number; words: CapWord[]; y?: number}> = ({t, words, y = 230}) => {
  let cur = -1;
  for (const w of words) if (t >= w.start - 0.05) cur = w.phrase;
  const ws = words.filter((w) => w.phrase === cur);
  if (!ws.length) return null;
  const last = ws[ws.length - 1];
  const next = words.find((w) => w.phrase === cur + 1);
  if (next && t > last.end + 0.5 && t < next.start - 0.05) return null;
  const s0 = ws[0].start;
  const k = spring({frame: Math.max(0, Math.round((t - s0) * 30)), fps: 30, config: {damping: 12, mass: 0.4}});
  return (
    <div style={{position: 'absolute', top: y, left: 60, right: 60, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', rowGap: 4, transform: `scale(${0.85 + 0.15 * k})`}}>
      {ws.map((w, i) => (
        <span key={i} style={{fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: ws.reduce((a, b) => a + b.text.length + 1, 0) > 22 ? 62 : 70, textTransform: 'uppercase', color: w.key ? YEL : '#FFFFFF', WebkitTextStroke: `12px ${INK}`, paintOrder: 'stroke', textShadow: '0 6px 0 rgba(10,14,30,0.55)', marginRight: 18, whiteSpace: 'nowrap', opacity: t >= w.start - 0.05 ? 1 : 0.0, letterSpacing: 1}}>
          {w.text}
        </span>
      ))}
    </div>
  );
};

/* ---------- elements ---------- */
export const RedCircle: React.FC<{t: number; at: number; x: number; y: number; rx: number; ry: number}> = ({t, at, x, y, rx, ry}) => {
  const k = ease(lin(t, at, at + 0.45));
  if (k <= 0) return null;
  const c = Math.PI * (rx + ry) * 1.05;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke={RED} strokeWidth={12} strokeDasharray={`${c * k} ${c}`} strokeLinecap="round" transform={`rotate(-12 ${x} ${y})`} />
    </svg>
  );
};
export const BigX: React.FC<{t: number; at: number; x: number; y: number; size?: number}> = ({t, at, x, y, size = 300}) => {
  const k1 = ease(lin(t, at, at + 0.18));
  const k2 = ease(lin(t, at + 0.12, at + 0.3));
  if (k1 <= 0) return null;
  const h = size / 2;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <line x1={x - h} y1={y - h} x2={x - h + size * k1} y2={y - h + size * k1} stroke={RED} strokeWidth={30} strokeLinecap="round" />
      {k2 > 0 && <line x1={x + h} y1={y - h} x2={x + h - size * k2} y2={y - h + size * k2} stroke={RED} strokeWidth={30} strokeLinecap="round" />}
    </svg>
  );
};
export const Tag: React.FC<{at: number; text: string; x: number; y: number; bg?: string; color?: string; rot?: number; size?: number; until?: number}> = ({at, text, x, y, bg = YEL, color = INK, rot = -4, size = 54, until}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg)`}}>
    <Pop at={at} until={until}>
      <div style={{background: bg, color, fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: size, padding: '10px 24px', border: `6px solid ${INK}`, borderRadius: 12, boxShadow: `8px 8px 0 ${INK}`, whiteSpace: 'nowrap', textTransform: 'uppercase'}}>{text}</div>
    </Pop>
  </div>
);
export const CheckRow: React.FC<{t: number; at: number; text: string; x: number; y: number; ok?: boolean}> = ({t, at, text, x, y, ok = true}) => {
  const k = ease(lin(t, at + 0.15, at + 0.4));
  return (
    <div style={{position: 'absolute', left: x, top: y}}>
      <Pop at={at}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22, background: '#FFFFFF', border: `6px solid ${INK}`, borderRadius: 16, padding: '14px 28px 14px 16px', boxShadow: `8px 8px 0 ${INK}`}}>
          <svg width={70} height={70} viewBox="0 0 70 70">
            <rect x={4} y={4} width={62} height={62} rx={10} fill={ok ? GRN : RED} stroke={INK} strokeWidth={5} />
            {ok ? (
              <path d="M16 36 L30 50 L56 20" fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${60 * k} 60`} />
            ) : (
              <path d="M20 20 L50 50 M50 20 L20 50" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" />
            )}
          </svg>
          <span style={{fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 56, color: INK, textTransform: 'uppercase'}}>{text}</span>
        </div>
      </Pop>
    </div>
  );
};
export const Label: React.FC<{t: number; at: number; text: string; x: number; y: number; tx: number; ty: number}> = ({t, at, text, x, y, tx, ty}) => {
  const k = ease(lin(t, at, at + 0.3));
  if (k <= 0) return null;
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <line x1={tx} y1={ty} x2={tx + (x - tx) * k} y2={ty + (y - ty) * k} stroke="#FFFFFF" strokeWidth={5} strokeDasharray="12 8" />
        <circle cx={tx} cy={ty} r={10} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
      </svg>
      <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: k}}>
        <div style={{background: '#FFFFFF', color: INK, fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 40, padding: '6px 18px', border: `5px solid ${INK}`, borderRadius: 10, whiteSpace: 'nowrap', textTransform: 'uppercase'}}>{text}</div>
      </div>
    </>
  );
};
export const Burst: React.FC<{t: number; x: number; y: number; color?: string; o?: number}> = ({t, x, y, color = '#7FB2F0', o = 0.35}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <g transform={`translate(${x} ${y}) rotate(${t * 12})`} opacity={o}>
      {Array.from({length: 16}, (_, i) => (
        <path key={i} d="M0 0 L -70 -1400 L 70 -1400 Z" fill={color} transform={`rotate(${i * 22.5})`} />
      ))}
    </g>
  </svg>
);
export const Warn: React.FC<{at: number; x: number; y: number; s?: number}> = ({at, x, y, s = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`}}>
    <Pop at={at}>
      <svg width={220} height={200} viewBox="0 0 220 200">
        <path d="M110 12 L208 186 L12 186 Z" fill={YEL} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <rect x={100} y={62} width={20} height={76} rx={8} fill={INK} />
        <circle cx={110} cy={160} r={12} fill={INK} />
      </svg>
    </Pop>
  </div>
);
export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: 0.12, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
      <svg width="100%" height="100%">
        <filter id={`g11${f % 4}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 17} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g11${f % 4})`} />
      </svg>
    </AbsoluteFill>
  );
};
