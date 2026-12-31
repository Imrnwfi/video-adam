// Acechace Aroma crystal car freshener — malay-cutaway-comedy-explainer style.
// Bright sunny flat-vector cutaways, own characters (Razak, Kak Nina), green "BAU TAPAU" mascot, orange cat gag.
// No prices, sold counts or reviews (none given).
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import captions from './captions-acechace.json';
import {Handle3} from './s3/ui3';

export const ACECHACE_S = 63.0;
const W = 1080;
const H = 1920;
const SANS = 'Poppins';
const YEL = '#FFD23F';
const INK = '#1F2A36';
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
type Cap = {text: string; start: number; end: number; seg: number; key: boolean};
const CAPS = captions as Cap[];
const ss = (seg: number) => CAPS.find((w) => w.seg === seg)!.start;
const c = (txt: string, seg: number, n = 0) => CAPS.filter((w) => w.seg === seg && w.text.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(txt))[n]?.start ?? ss(seg);

const K = {
  lekat: c('lekat', 0),
  razak: ss(1) - 0.1,
  sembur: c('sembur', 1),
  pening: c('pening', 1),
  nina: ss(2) - 0.1,
  razakSay: c('razak', 2),
  loop: ss(3) - 0.1,
  tip: ss(4) - 0.1,
  buang: c('buang', 4),
  product: ss(5) - 0.1,
  bateri: c('bateri', 5),
  crystal: ss(6) - 0.1,
  cup: c('cup', 6),
  rooms: ss(7) - 0.1,
  esok: ss(8) - 0.1,
  bukan: c('bukan', 8),
  cta: ss(9) - 0.1,
  tekan: c('tekan', 9),
};

/* ---------------- shared drawing ---------------- */
const Defs: React.FC = () => (
  <defs>
    <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#7CC6F0" />
      <stop offset="0.55" stopColor="#FCE7A8" />
      <stop offset="1" stopColor="#FDBA74" />
    </linearGradient>
    <linearGradient id="road" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#5B6470" />
      <stop offset="1" stopColor="#3B434D" />
    </linearGradient>
    <radialGradient id="bokeh" cx="0.5" cy="0.4" r="0.8">
      <stop offset="0" stopColor="#B7895E" />
      <stop offset="1" stopColor="#4A2E1A" />
    </radialGradient>
    <linearGradient id="wood" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#8B5A32" />
      <stop offset="1" stopColor="#5C3A1E" />
    </linearGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="6" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="soft">
      <feGaussianBlur stdDeviation="5" />
    </filter>
    <filter id="big">
      <feGaussianBlur stdDeviation="28" />
    </filter>
    <clipPath id="rearwin">
      <path d="M150,420 Q540,370 930,420 L980,830 Q540,800 100,830 Z" />
    </clipPath>
    <filter id="sharp">
      <feConvolveMatrix order="3" kernelMatrix="0 -0.6 0 -0.6 3.4 -0.6 0 -0.6 0" />
    </filter>
    <clipPath id="inset">
      <circle cx={0} cy={0} r={210} />
    </clipPath>
  </defs>
);
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    {children}
  </svg>
);
const Cam: React.FC<{z?: number; x?: number; y?: number; cx?: number; cy?: number; children: React.ReactNode}> = ({z = 1, x = 0, y = 0, cx = 540, cy = 960, children}) => (
  <g transform={`translate(${cx + x},${cy + y}) scale(${z}) translate(${-cx},${-cy})`}>{children}</g>
);
const Pop: React.FC<{t: number; at: number; until?: number; x: number; y: number; rot?: number; children: React.ReactNode}> = ({t, at, until = 999, x, y, rot = 0, children}) => {
  if (t < at || t > until) return null;
  const k = back((t - at) / 0.28);
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`} opacity={clamp((until - t) / 0.15)}>
      {children}
    </g>
  );
};
const Label: React.FC<{text: string; bg?: string; fg?: string; size?: number}> = ({text, bg = '#fff', fg = INK, size = 30}) => {
  const w = text.length * size * 0.62 + 44;
  return (
    <g>
      <rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.9} rx={size * 0.4} fill={bg} stroke={INK} strokeWidth={4} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={size} fill={fg}>
        {text}
      </text>
    </g>
  );
};
const Bubble: React.FC<{w: number; lines: string[]; tail?: 'left' | 'right'}> = ({w, lines, tail = 'left'}) => {
  const h = 36 + lines.length * 56;
  return (
    <g>
      <path d={tail === 'left' ? `M${-w / 2 + 60},${h / 2 - 4} l-30,50 l70,-46 Z` : `M${w / 2 - 60},${h / 2 - 4} l30,50 l-70,-46 Z`} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={34} fill="#fff" stroke={INK} strokeWidth={5} />
      <rect x={tail === 'left' ? -w / 2 + 40 : w / 2 - 110} y={h / 2 - 8} width={70} height={14} fill="#fff" />
      {lines.map((l, i) => (
        <text key={i} x={0} y={-h / 2 + 66 + i * 56} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={46} fill={INK}>
          {l}
        </text>
      ))}
    </g>
  );
};
const Sun: React.FC<{t: number; x?: number; y?: number}> = ({t, x = 840, y = 330}) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={150} fill="#FDE047" opacity={0.35} filter="url(#big)" />
    <g transform={`rotate(${t * 12})`}>
      {Array.from({length: 12}, (_, i) => (
        <path key={i} d="M-10,-130 L0,-175 L10,-130 Z" fill="#FACC15" transform={`rotate(${i * 30})`} />
      ))}
    </g>
    <circle r={95} fill="#FDE047" stroke="#F59E0B" strokeWidth={5} />
  </g>
);
const Palm: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M0,0 Q-20,-180 10,-360" stroke="#8B5E34" strokeWidth={22} fill="none" strokeLinecap="round" />
    <g transform={`translate(10,-360) rotate(${Math.sin(t * 1.5) * 4})`}>
      {[-150, -110, -60, -20, 30, 80, 130].map((a, i) => (
        <path key={i} d="M0,0 Q70,-40 150,10 Q80,-10 0,0 Z" fill={i % 2 ? '#22A05B' : '#2DBE6C'} stroke="#15803D" strokeWidth={3} transform={`rotate(${a})`} />
      ))}
    </g>
  </g>
);
const Street: React.FC<{t: number; heat?: number}> = ({t, heat = 1}) => (
  <g>
    <rect width={W} height={H} fill="url(#sky)" />
    <Sun t={t} />
    {/* far city */}
    {[40, 150, 260, 360, 700, 820, 940].map((x, i) => (
      <rect key={i} x={x} y={640 - (i % 3) * 70} width={90} height={320} fill="#F3D9A8" opacity={0.7} />
    ))}
    <rect x={0} y={900} width={W} height={60} fill="#E9C48A" />
    <Palm x={120} y={960} s={1.1} t={t} />
    <Palm x={980} y={960} s={0.9} t={t + 1} />
    <rect x={0} y={950} width={W} height={970} fill="url(#road)" />
    <rect x={0} y={950} width={W} height={14} fill="#E5E7EB" />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={((i * 300 - t * 60) % 1200) - 120} y={1420} width={160} height={16} rx={8} fill="#F8FAFC" opacity={0.8} />
    ))}
    <rect x={740} y={1640} width={130} height={40} rx={6} fill="#2B3138" />
    {[0, 1, 2, 3, 4].map((i) => (
      <rect key={i} x={752 + i * 24} y={1648} width={10} height={24} fill="#4B5563" />
    ))}
    {/* heat waves */}
    {Array.from({length: 6}, (_, i) => (
      <path key={i} d={`M${100 + i * 170},${940 - ((t * 80 + i * 40) % 200)} q14,-16 0,-32 q-14,-16 0,-32`} stroke="#F97316" strokeWidth={5} fill="none" opacity={0.55 * heat} strokeLinecap="round" />
    ))}
  </g>
);
// orange cat fanning itself on the hot road (background gag)
const Cat: React.FC<{x: number; y: number; t: number; happy?: boolean}> = ({x, y, t, happy}) => (
  <g transform={`translate(${x},${y})`}>
    <ellipse cx={0} cy={40} rx={110} ry={16} fill="#000" opacity={0.2} />
    <ellipse cx={0} cy={0} rx={100} ry={42} fill="#F59E0B" stroke="#B45309" strokeWidth={4} />
    {[-50, -10, 30].map((sx) => (
      <path key={sx} d={`M${sx},-38 q8,20 0,40`} stroke="#D97706" strokeWidth={6} fill="none" />
    ))}
    <path d={`M95,0 q60,-${10 + Math.sin(t * 3) * 10} 70,-50`} stroke="#F59E0B" strokeWidth={14} fill="none" strokeLinecap="round" />
    <g transform="translate(-100,-14)">
      <circle r={44} fill="#F59E0B" stroke="#B45309" strokeWidth={4} />
      <path d="M-34,-28 l-6,-34 l26,18 Z M34,-28 l6,-34 l-26,18 Z" fill="#F59E0B" stroke="#B45309" strokeWidth={4} />
      {happy ? (
        <path d="M-22,-6 q8,-8 16,0 M6,-6 q8,-8 16,0" stroke={INK} strokeWidth={4} fill="none" />
      ) : (
        <path d="M-22,-4 l16,4 M22,-4 l-16,4" stroke={INK} strokeWidth={4} />
      )}
      <path d="M-6,14 q6,8 12,0" stroke={INK} strokeWidth={4} fill="none" />
      {!happy && <path d="M0,20 q0,18 6,22" stroke="#EF4444" strokeWidth={8} strokeLinecap="round" fill="none" />}
    </g>
    {/* paper fan */}
    <g transform={`translate(-30,-70) rotate(${Math.sin(t * 12) * 20})`}>
      <path d="M0,0 L-60,-80 Q0,-110 60,-80 Z" fill="#F472B6" stroke="#BE185D" strokeWidth={4} />
    </g>
  </g>
);
// grinning green odour mascot
const Stink: React.FC<{x: number; y: number; s?: number; t: number; mood?: 'grin' | 'sad' | 'shock'}> = ({x, y, s = 1, t, mood = 'grin'}) => (
  <g transform={`translate(${x},${y + Math.sin(t * 3) * 6}) scale(${s})`}>
    {[[-50, 10, 60], [0, -20, 70], [50, 10, 60], [-20, 40, 55], [30, 40, 55]].map(([cx, cy, r], i) => (
      <circle key={i} cx={cx} cy={cy} r={r} fill="#8BD35A" stroke="#3F8A1F" strokeWidth={5} />
    ))}
    {[[-50, 10, 56], [0, -20, 66], [50, 10, 56], [-20, 40, 51], [30, 40, 51]].map(([cx, cy, r], i) => (
      <circle key={i} cx={cx} cy={cy} r={r} fill="#8BD35A" />
    ))}
    {mood === 'sad' ? (
      <>
        <path d="M-40,0 q14,-10 28,0 M12,0 q14,-10 28,0" stroke={INK} strokeWidth={5} fill="none" />
        <path d="M-20,46 q20,-16 40,0" stroke={INK} strokeWidth={5} fill="none" />
        <path d="M34,10 q4,16 0,22" stroke="#38BDF8" strokeWidth={6} fill="none" />
      </>
    ) : (
      <>
        <path d="M-46,-16 l26,8 M46,-16 l-26,8" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <circle cx={-28} cy={2} r={mood === 'shock' ? 12 : 9} fill={INK} />
        <circle cx={28} cy={2} r={mood === 'shock' ? 12 : 9} fill={INK} />
        {mood === 'shock' ? <ellipse cx={0} cy={44} rx={16} ry={20} fill={INK} /> : <path d="M-34,30 Q0,66 34,30 Q0,46 -34,30 Z" fill="#fff" stroke={INK} strokeWidth={5} />}
      </>
    )}
  </g>
);
// car side view; cut=true shows interior through cutaway
const Car: React.FC<{x: number; y: number; s?: number; t: number; cut?: boolean; win?: number; children?: React.ReactNode}> = ({x, y, s = 1, t, cut = true, win = 0, children}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={170} rx={430} ry={26} fill="#000" opacity={0.25} />
    <path d="M-420,120 L-420,20 Q-410,-20 -360,-30 L-250,-40 L-170,-150 Q-150,-170 -110,-170 L230,-170 Q270,-170 300,-140 L380,-40 Q420,-30 425,10 L425,120 Q425,140 400,140 L-400,140 Q-420,140 -420,120 Z" fill="#F1F5F9" stroke={INK} strokeWidth={6} />
    {cut ? (
      <g>
        <path d="M-380,110 L-380,-10 L-240,-20 L-160,-140 L280,-140 L360,-30 L390,-10 L390,110 Z" fill="#F97316" />
        {/* seats */}
        {[-230, 0, 220].map((sx, i) => (
          <g key={i}>
            <path d={`M${sx - 40},100 L${sx - 40},20 Q${sx - 40},-90 ${sx},-100 L${sx + 20},-100 L${sx + 10},20 L${sx + 80},20 L${sx + 80},100 Z`} fill="#FDE6CC" stroke="#C2410C" strokeWidth={4} />
          </g>
        ))}
      </g>
    ) : (
      <g>
        {[[-150, -140, 160], [30, -140, 160], [210, -140, 110]].map(([wx, wy, ww], i) => (
          <path key={i} d={`M${wx},${-30} L${wx + 10},${wy} L${wx + ww},${wy} L${wx + ww + 20},${-30} Z`} fill="#93C5FD" stroke={INK} strokeWidth={4} opacity={1} />
        ))}
      </g>
    )}
    {children}
    {/* window glass sliding down */}
    {!cut &&
      win > 0 &&
      [[-150, 160], [30, 160], [210, 110]].map(([wx, ww], i) => <rect key={i} x={wx + 8} y={-140 + 110 * win} width={ww + 10} height={6} fill={INK} />)}
    <rect x={-420} y={60} width={845} height={18} fill="#CBD5E1" />
    {[-250, 250].map((wx) => (
      <g key={wx} transform={`translate(${wx},140) rotate(${t * 200})`}>
        <circle r={74} fill="#1F2937" />
        <circle r={40} fill="#CBD5E1" stroke={INK} strokeWidth={4} />
        {[0, 60, 120].map((a) => (
          <line key={a} x1={-36} y1={0} x2={36} y2={0} stroke={INK} strokeWidth={5} transform={`rotate(${a})`} />
        ))}
      </g>
    ))}
    <rect x={395} y={20} width={30} height={30} rx={6} fill="#FDE047" stroke={INK} strokeWidth={3} />
    <rect x={-420} y={20} width={24} height={30} rx={6} fill="#EF4444" stroke={INK} strokeWidth={3} />
  </g>
);
// people (own designs): Razak – short hair, moustache, orange polo; Kak Nina – lilac tudung, teal baju
const SKIN = '#B9784F';
const Razak: React.FC<{x: number; y: number; s?: number; t: number; face?: 'smug' | 'sweat' | 'proud' | 'neutral'; arm?: 'spray' | 'down' | 'thumb'}> = ({x, y, s = 1, t, face = 'neutral', arm = 'down'}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-190,400 Q-180,150 0,140 Q180,150 190,400 Z" fill="#F97316" stroke={INK} strokeWidth={6} />
    <path d="M-40,150 L0,210 L40,150" fill="#FDBA74" stroke={INK} strokeWidth={5} />
    <path d="M-150,200 L120,400" stroke="#334155" strokeWidth={22} />
    {arm === 'spray' && (
      <g>
        <path d="M150,230 L215,140 L235,20" stroke={INK} strokeWidth={58} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M215,140 L235,20" stroke={SKIN} strokeWidth={46} fill="none" strokeLinecap="round" />
        <path d="M150,230 L215,140" stroke="#F97316" strokeWidth={50} fill="none" strokeLinecap="round" />
        <path d="M188,198 L240,150" stroke={INK} strokeWidth={5} />
        <rect x={212} y={-80} width={44} height={74} rx={10} fill="#F472B6" stroke={INK} strokeWidth={4} />
        <rect x={224} y={-100} width={20} height={22} rx={4} fill="#E5E7EB" stroke={INK} strokeWidth={4} />
        <ellipse cx={234} cy={0} rx={34} ry={30} fill={SKIN} stroke={INK} strokeWidth={5} />
        <path d="M206,-14 q28,-8 56,0 M208,4 q26,-6 52,0" stroke={INK} strokeWidth={3} fill="none" />
      </g>
    )}
    {arm === 'thumb' && (
      <g>
        <path d="M150,230 L230,190 L240,90" stroke={INK} strokeWidth={58} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M230,190 L240,90" stroke={SKIN} strokeWidth={46} fill="none" strokeLinecap="round" />
        <path d="M150,230 L230,190" stroke="#F97316" strokeWidth={50} fill="none" strokeLinecap="round" />
        <circle cx={240} cy={80} r={36} fill={SKIN} stroke={INK} strokeWidth={5} />
        <rect x={228} y={20} width={22} height={46} rx={10} fill={SKIN} stroke={INK} strokeWidth={4} />
      </g>
    )}
    <rect x={-34} y={90} width={68} height={70} fill={SKIN} stroke={INK} strokeWidth={5} />
    <g transform={`rotate(${Math.sin(t * 2) * 2})`}>
      <ellipse cx={0} cy={0} rx={120} ry={140} fill={SKIN} stroke={INK} strokeWidth={6} />
      <ellipse cx={-120} cy={10} rx={20} ry={32} fill={SKIN} stroke={INK} strokeWidth={5} />
      <ellipse cx={120} cy={10} rx={20} ry={32} fill={SKIN} stroke={INK} strokeWidth={5} />
      <path d="M-120,-40 Q-130,-150 0,-150 Q130,-150 120,-40 Q110,-100 40,-100 Q-20,-80 -60,-100 Q-110,-100 -120,-40 Z" fill="#1F1A17" />
      <ellipse cx={-42} cy={-6} rx={16} ry={face === 'sweat' ? 22 : 18} fill="#fff" stroke={INK} strokeWidth={4} />
      <ellipse cx={42} cy={-6} rx={16} ry={face === 'sweat' ? 22 : 18} fill="#fff" stroke={INK} strokeWidth={4} />
      <circle cx={-40} cy={-2} r={8} fill={INK} />
      <circle cx={44} cy={-2} r={8} fill={INK} />
      <path d={face === 'smug' ? 'M-64,-40 l40,8 M64,-36 l-40,0' : 'M-64,-36 l40,-4 M64,-36 l-40,-4'} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path d="M-8,10 q-14,30 4,34" stroke="#7A4A2E" strokeWidth={5} fill="none" />
      <path d="M-50,62 Q0,44 50,62 Q30,76 0,70 Q-30,76 -50,62 Z" fill="#1F1A17" />
      {face === 'proud' || face === 'smug' ? <path d="M-34,88 Q0,112 34,88" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" /> : <path d="M-24,92 L24,92" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
      {face === 'sweat' && <path d="M96,-70 q16,26 0,40 q-16,-14 0,-40 Z" fill="#7DD3FC" stroke="#0284C7" strokeWidth={3} />}
    </g>
  </g>
);
const KakNina: React.FC<{x: number; y: number; s?: number; t: number; face?: 'shock' | 'happy' | 'neutral'; pinch?: boolean}> = ({x, y, s = 1, t, face = 'neutral', pinch}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-190,400 Q-180,150 0,140 Q180,150 190,400 Z" fill="#0E9F8E" stroke={INK} strokeWidth={6} />
    {Array.from({length: 6}, (_, i) => (
      <circle key={i} cx={-130 + i * 52} cy={300 + (i % 2) * 50} r={12} fill="#FBCFE8" />
    ))}
    <g transform={`rotate(${Math.sin(t * 2 + 1) * 2})`}>
      <path d="M-160,80 Q-175,-170 0,-180 Q175,-170 160,80 Q170,180 110,200 L-110,200 Q-170,180 -160,80 Z" fill="#A78BFA" stroke={INK} strokeWidth={6} />
      <ellipse cx={0} cy={0} rx={100} ry={120} fill={SKIN} stroke={INK} strokeWidth={5} />
      <path d="M-104,-30 Q-104,-150 0,-150 Q104,-150 104,-30 Q80,-110 0,-112 Q-80,-110 -104,-30 Z" fill="#A78BFA" />
      {face === 'happy' ? (
        <path d="M-56,-8 q16,-16 32,0 M24,-8 q16,-16 32,0" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      ) : (
        <>
          <ellipse cx={-38} cy={-8} rx={16} ry={face === 'shock' ? 22 : 18} fill="#fff" stroke={INK} strokeWidth={4} />
          <ellipse cx={38} cy={-8} rx={16} ry={face === 'shock' ? 22 : 18} fill="#fff" stroke={INK} strokeWidth={4} />
          <circle cx={-36} cy={-4} r={8} fill={INK} />
          <circle cx={40} cy={-4} r={8} fill={INK} />
        </>
      )}
      <path d={face === 'shock' ? 'M-60,-46 l36,-10 M60,-46 l-36,-10' : 'M-60,-42 l36,-4 M60,-42 l-36,-4'} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <path d="M-6,8 q-12,26 4,30" stroke="#7A4A2E" strokeWidth={5} fill="none" />
      {face === 'shock' ? <ellipse cx={0} cy={74} rx={22} ry={18} fill="#7F1D1D" stroke={INK} strokeWidth={4} /> : <path d="M-34,62 Q0,96 34,62" stroke={INK} strokeWidth={6} fill={face === 'happy' ? '#fff' : 'none'} strokeLinecap="round" />}
      <circle cx={-64} cy={40} r={16} fill="#F9A8D4" opacity={0.6} />
      <circle cx={64} cy={40} r={16} fill="#F9A8D4" opacity={0.6} />
    </g>
    {pinch && (
      <g>
        <path d="M120,230 L175,345 L62,92" stroke={INK} strokeWidth={60} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M120,230 L175,345 L62,92" stroke="#0E9F8E" strokeWidth={48} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M44,112 L84,96" stroke={INK} strokeWidth={5} />
        <path d="M48,100 Q66,62 42,40 Q24,24 8,34 L-2,30 Q-14,36 -6,46 L8,50 Q4,58 10,64 Q14,96 48,100 Z" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M10,48 Q24,44 30,52 M12,62 Q26,58 34,66" stroke={INK} strokeWidth={3} fill="none" />
      </g>
    )}
  </g>
);
const BAR = 827 / 489;
const Jar: React.FC<{x: number; y: number; h: number; r?: number; glow?: number}> = ({x, y, h, r = 0, glow = 0}) => {
  const w = h / BAR;
  return (
    <g transform={`translate(${x},${y}) rotate(${r})`}>
      {glow > 0 && <ellipse cx={0} cy={0} rx={w * 0.9} ry={h * 0.6} fill="#FDA4AF" opacity={0.35 * glow} filter="url(#big)" />}
      <ellipse cx={0} cy={h / 2 - 2} rx={w * 0.55} ry={14} fill="#000" opacity={0.35} filter="url(#soft)" />
      <image href={staticFile('acechace/bottle.png')} x={-w / 2} y={-h / 2} width={w} height={h} />
    </g>
  );
};
const Petals: React.FC<{t: number; n?: number}> = ({t, n = 14}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const u = (t * 0.18 + i / n) % 1;
      return <ellipse key={i} cx={(i * 197) % 1080 + Math.sin(u * 6 + i) * 40} cy={420 + u * 1100} rx={16} ry={9} fill={i % 2 ? '#FB7185' : '#FDA4AF'} transform={`rotate(${u * 360 + i * 40},${(i * 197) % 1080},${420 + u * 1100})`} opacity={Math.sin(u * Math.PI)} />;
    })}
  </g>
);
const Console: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={W} height={H} fill="url(#bokeh)" />
    {Array.from({length: 9}, (_, i) => (
      <circle key={i} cx={(i * 233) % 1080} cy={300 + ((i * 131) % 500)} r={40 + (i % 3) * 30} fill="#FDE68A" opacity={0.12} filter="url(#soft)" />
    ))}
    <path d="M-40,1180 Q540,1080 1120,1180 L1120,1920 L-40,1920 Z" fill="url(#wood)" />
    <ellipse cx={540} cy={1230} rx={190} ry={46} fill="#2A1A0E" />
    <ellipse cx={540} cy={1222} rx={170} ry={36} fill="#3A2414" />
  </g>
);

/* ---------------- HUD ---------------- */
const Badge: React.FC<{t: number}> = ({t}) => {
  const txt = t < K.tip ? 'TIP KERETA' : t < K.product ? 'TIP KERETA · CARA BETUL' : t < K.esok ? 'TIP KERETA' : 'ESOK, BALIK KERJA';
  return (
    <div style={{position: 'absolute', left: 60, top: 190, background: YEL, border: `4px solid ${INK}`, borderRadius: 10, padding: '8px 18px', fontFamily: SANS, fontWeight: 900, fontSize: 34, color: INK, letterSpacing: 1}}>{txt}</div>
  );
};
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
  const i = PHRASES.findIndex((p, k) => t >= p.start - 0.05 && t < Math.min((PHRASES[k + 1]?.start ?? 999) - 0.05, p.end + 0.6));
  if (i < 0) return null;
  const p = PHRASES[i];
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1470, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 18px'}}>
      {p.words.map((w, k) => (
        <span key={k} style={{fontFamily: SANS, fontWeight: 900, fontSize: 66, color: w.key && t >= w.start - 0.04 ? YEL : '#fff', WebkitTextStroke: `12px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1.2}}>
          {w.text}
        </span>
      ))}
    </div>
  );
};

/* ---------------- scenes ---------------- */
type SP = {t: number; d: number; T: number};
// hot street, car cutaway, mascot wakes on back seat; snap zoom
const S1: React.FC<SP> = ({t, T}) => {
  const grow = ease((t - 0.8) / 1.2);
  const zoom = eio((T - K.lekat + 0.2) / 0.4);
  return (
    <Svg>
      <Cam z={lerp(1, 1.7, zoom)} cx={765} cy={1090} x={(540 - 765) * zoom} y={(960 - 1090) * zoom}>
        <Street t={T} />
        <Car x={540} y={1110} s={1.05} t={0} cut>
          <g transform="translate(225,-20)">
            <Stink x={0} y={0} s={lerp(0.3, 0.95, grow)} t={T} />
          </g>
          {/* nasi lemak bungkus */}
          <path d="M150,70 l60,-30 l60,30 l-60,24 Z" fill="#D6A35C" stroke={INK} strokeWidth={4} />
        </Car>
        <Cat x={300} y={1740} t={T} />
      </Cam>
      <Pop t={T} at={c('bau', 0) - 0.1} x={720} y={680}>
        <Label text="BAU TAPAU 8 PAGI" bg="#BBF7D0" />
      </Pop>
    </Svg>
  );
};
// interior: Razak sprays cheap perfume; pink + green mix into grey cloud, shake
const Interior: React.FC<{t: number}> = ({t}) => (
  <g>
    {/* roof lining + pillars */}
    <rect width={W} height={H} fill="#CBC3B5" />
    <path d="M0,0 L1080,0 L1080,330 Q540,290 0,330 Z" fill="#E7E1D6" stroke={INK} strokeWidth={6} />
    <rect x={480} y={150} width={120} height={50} rx={18} fill="#F8FAFC" stroke={INK} strokeWidth={5} />
    <rect x={500} y={162} width={80} height={26} rx={10} fill="#FEF9C3" />
    {/* rear windshield */}
    <path d="M150,420 Q540,370 930,420 L980,830 Q540,800 100,830 Z" fill="#7DD3FC" stroke={INK} strokeWidth={8} />
    <g clipPath="url(#rearwin)">
      <rect x={100} y={600} width={880} height={240} fill="#FDE68A" opacity={0.6} />
      {[160, 300, 640, 780].map((x, i) => (
        <rect key={i} x={x} y={560 - (i % 2) * 60} width={90} height={300} fill="#E0F2FE" opacity={0.8} />
      ))}
      <Palm x={260} y={840} s={0.6} t={t} />
      <Palm x={860} y={840} s={0.5} t={t + 2} />
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1={140} y1={480 + i * 70} x2={940} y2={470 + i * 70} stroke="#B45309" strokeWidth={3} opacity={0.5} />
      ))}
      <path d="M200,450 L320,440 L180,620 Z" fill="#fff" opacity={0.35} />
    </g>
    {/* C pillars + side glass */}
    <path d="M0,330 L150,420 L100,830 L0,880 Z" fill="#9C9384" stroke={INK} strokeWidth={6} />
    <path d="M1080,330 L930,420 L980,830 L1080,880 Z" fill="#9C9384" stroke={INK} strokeWidth={6} />
    <rect x={20} y={470} width={50} height={18} rx={9} fill="#57534E" />
    <rect x={1010} y={470} width={50} height={18} rx={9} fill="#57534E" />
    {/* rear bench seat */}
    <path d="M40,1000 Q40,840 140,830 L940,830 Q1040,840 1040,1000 L1040,1400 L40,1400 Z" fill="#6B7280" stroke={INK} strokeWidth={6} />
    {[300, 540, 780].map((x) => (
      <path key={x} d={`M${x},850 L${x},1380`} stroke="#4B5563" strokeWidth={5} strokeDasharray="14 10" />
    ))}
    {[200, 540, 880].map((x) => (
      <rect key={x} x={x - 80} y={760} width={160} height={90} rx={30} fill="#4B5563" stroke={INK} strokeWidth={5} />
    ))}
    {/* front seat headrests behind the two front passengers */}
    {[300, 790].map((x) => (
      <g key={x}>
        <rect x={x - 30} y={980} width={14} height={90} fill="#9CA3AF" stroke={INK} strokeWidth={3} />
        <rect x={x + 16} y={980} width={14} height={90} fill="#9CA3AF" stroke={INK} strokeWidth={3} />
        <path d={`M${x - 210},1500 L${x - 200},1080 Q${x - 190},1020 ${x - 120},1020 L${x + 120},1020 Q${x + 190},1020 ${x + 200},1080 L${x + 210},1500 Z`} fill="#374151" stroke={INK} strokeWidth={6} />
      </g>
    ))}
    <rect x={0} y={1400} width={W} height={520} fill="#78716C" />
    <path d="M380,1920 L420,1520 Q540,1480 660,1520 L700,1920 Z" fill="#57534E" stroke={INK} strokeWidth={6} />
  </g>
);
const S2: React.FC<SP> = ({t, T}) => {
  const mix = clamp((T - K.pening + 0.4) / 0.6);
  const sh = T > K.pening && T < K.pening + 0.5 ? Math.sin(T * 60) * 14 : 0;
  return (
    <Svg>
      <g transform={`translate(${sh},0)`}>
        <Interior t={T} />
        <Razak x={420} y={1000} s={1.4} t={T} face={mix > 0.5 ? 'sweat' : 'smug'} arm={T > K.sembur - 0.2 && mix < 0.5 ? 'spray' : 'down'} />
        {T > K.sembur &&
          Array.from({length: 18}, (_, i) => {
            const u = ((T - K.sembur) * 0.8 + i / 18) % 1;
            return <circle key={i} cx={750 + Math.cos(i) * u * 200} cy={850 - u * 260} r={14 + u * 20} fill={mix > 0.5 ? '#9CA3AF' : '#F9A8D4'} opacity={0.8 * (1 - u)} />;
          })}
        <Stink x={830} y={600} s={0.8} t={T} mood={mix > 0.5 ? 'shock' : 'grin'} />
        {mix > 0 && (
          <g opacity={mix}>
            {[[640, 600, 120], [760, 560, 140], [880, 620, 110], [720, 680, 130]].map(([cx, cy, r], i) => (
              <circle key={i} cx={cx} cy={cy} r={r * back(mix)} fill="#9CA3AF" opacity={0.75} stroke="#6B7280" strokeWidth={5} />
            ))}
            <text x={760} y={640} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={48} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">
              MANIS + SAMBAL?!
            </text>
          </g>
        )}
      </g>
    </Svg>
  );
};
// Kak Nina pinches nose; Razak deadpan denial
const S3: React.FC<SP> = ({t, T}) => {
  const raz = T > K.razakSay - 0.15;
  return (
    <Svg>
      <Interior t={T} />
      <Cam z={raz ? 1.08 : 1} cx={raz ? 330 : 750} cy={1100}>
        <Razak x={300} y={1000} s={1.3} t={T} face={raz ? 'sweat' : 'neutral'} />
        <KakNina x={790} y={1000} s={1.3} t={T} face="shock" pinch />
      </Cam>
      {!raz && (
        <Pop t={T} at={K.nina + 0.6} x={600} y={560}>
          <Bubble w={820} lines={['Bang! Ni kereta ke', 'kedai makan bergerak?!']} tail="right" />
        </Pop>
      )}
      {raz && (
        <Pop t={T} at={K.razakSay} x={480} y={560}>
          <Bubble w={760} lines={['Mana ada...', 'tu bau pagi tadi punya.']} tail="left" />
        </Pop>
      )}
    </Svg>
  );
};
// top-down: aircond recirculates the same air
const S4: React.FC<SP> = ({t, T}) => (
  <Svg>
    <rect width={W} height={H} fill="#FDE68A" />
    <g transform="translate(540,1000)">
      {[[-320, -300], [300, -300], [-320, 300], [300, 300]].map(([x, y], i) => (
        <rect key={i} x={x - 20} y={y - 70} width={40} height={140} rx={14} fill={INK} />
      ))}
      <rect x={-300} y={-520} width={600} height={1040} rx={160} fill="#F1F5F9" stroke={INK} strokeWidth={8} />
      <path d="M-240,-470 Q0,-540 240,-470 L220,-420 Q0,-470 -220,-420 Z" fill="#93C5FD" stroke={INK} strokeWidth={4} />
      <rect x={-250} y={-400} width={500} height={800} rx={60} fill="#F97316" />
      {[[-120, -220], [120, -220], [-120, 40], [120, 40], [0, 260]].map(([x, y], i) => (
        <rect key={i} x={x - 80} y={y - 70} width={160} height={i === 4 ? 120 : 150} rx={30} fill="#FDE6CC" stroke="#C2410C" strokeWidth={4} />
      ))}
      {/* recirculating loop */}
      <g transform={`rotate(${T * 60})`}>
        {Array.from({length: 8}, (_, i) => (
          <path key={i} d="M0,-300 q40,0 60,-10" stroke="#38BDF8" strokeWidth={14} fill="none" strokeLinecap="round" transform={`rotate(${i * 45})`} />
        ))}
        {Array.from({length: 8}, (_, i) => (
          <path key={i} d="M60,-310 l-16,-14 M60,-310 l-18,12" stroke="#38BDF8" strokeWidth={12} strokeLinecap="round" transform={`rotate(${i * 45})`} />
        ))}
      </g>
      <Stink x={-130} y={-100} s={0.5} t={T} />
      <Stink x={140} y={150} s={0.45} t={T + 1} />
    </g>
    <Pop t={T} at={c('pusingkan', 3) - 0.1} x={540} y={400}>
      <Label text="UDARA PUSING DALAM" bg="#fff" size={36} />
    </Pop>
  </Svg>
);
// tip: 4 windows down 2 min, wind blows mascot out; throw away damp trash
const S5: React.FC<SP> = ({t, T}) => {
  const win = ease((t - 0.6) / 0.8);
  const blow = clamp((T - c('keluar', 4) + 0.6) / 1.2);
  const trash = T > K.buang - 0.2;
  return (
    <Svg>
      <Street t={T} heat={0.4} />
      <Car x={540} y={1110} s={1.05} t={T} cut={false} win={win}>
        <g transform={`translate(${lerp(225, -720, blow)},${lerp(-40, -260, blow)}) rotate(${blow * -80})`}>
          <Stink x={0} y={0} s={0.7} t={T} mood={blow > 0.1 ? 'shock' : 'grin'} />
        </g>
      </Car>
      {win > 0.5 &&
        Array.from({length: 10}, (_, i) => {
          const u = (T * 0.9 + i / 10) % 1;
          return <path key={i} d={`M${1100 - u * 1300},${900 + (i % 5) * 40} q40,-14 80,0 q40,14 80,0`} stroke="#38BDF8" strokeWidth={10} fill="none" strokeLinecap="round" opacity={Math.sin(u * Math.PI)} />;
        })}
      <Pop t={T} at={c('turunkan', 4) - 0.1} x={820} y={640}>
        <Label text="ANGIN MASUK" bg="#BAE6FD" />
      </Pop>
      <Pop t={T} at={c('keluar', 4) - 0.1} x={290} y={640}>
        <Label text="BAU LAMA KELUAR" bg="#BBF7D0" />
      </Pop>
      <Pop t={T} at={c('2', 4) - 0.1} x={540} y={520}>
        <Label text="⏱ 2 MINIT" bg={YEL} size={40} />
      </Pop>
      {trash && (
        <g transform={`translate(${lerp(400, 180, ease((T - K.buang) / 0.8))},${lerp(1150, 1640, ease((T - K.buang) / 0.8))}) rotate(${(T - K.buang) * 200})`}>
          <path d="M-50,-40 L50,-40 L40,50 L-40,50 Z" fill="#D6A35C" stroke={INK} strokeWidth={4} />
          <path d="M-10,-60 q10,-20 20,0" stroke="#86EFAC" strokeWidth={5} fill="none" />
        </g>
      )}
      {trash && (
        <Pop t={T} at={K.buang} x={540} y={1340}>
          <Label text="BUANG SAMPAH LEMBAP" bg="#FECACA" />
        </Pop>
      )}
    </Svg>
  );
};
// product drops into cup holder; no battery / no wire
const S6: React.FC<SP> = ({t, T}) => {
  const drop = ease((t - 0.2) / 0.7);
  const land = t > 0.85 ? Math.max(0, Math.sin((t - 0.85) * 18) * 12 * Math.exp(-(t - 0.85) * 5)) : 0;
  return (
    <Svg>
      <Console t={T} />
      <Cam z={lerp(1.08, 1, eio(t / 3))} cy={1000}>
        <Jar x={540} y={lerp(300, 1000, drop) - land} h={470} glow={0.6} />
      </Cam>
      <Pop t={T} at={K.bateri - 0.1} x={540} y={520}>
        <Label text="✔ TANPA BATERI · TANPA WAYAR" bg="#fff" size={34} />
      </Pop>
    </Svg>
  );
};
// crystal close-up inset: releases aroma without power
const S7: React.FC<SP> = ({t, T}) => {
  const inset = back((t - 0.3) / 0.4);
  return (
    <Svg>
      <Console t={T} />
      <Jar x={540} y={1000} h={470} glow={0.6} />
      {Array.from({length: 12}, (_, i) => {
        const u = (T * 0.35 + i / 12) % 1;
        return <path key={i} d={`M${520 + Math.sin(i) * 30},${760 - u * 300} q20,-20 0,-40 q-20,-20 0,-40`} stroke="#FDA4AF" strokeWidth={5} fill="none" opacity={Math.sin(u * Math.PI) * 0.8} />;
      })}
      <g transform={`translate(800,640) scale(${clamp(inset, 0, 1.2)})`}>
        <circle r={228} fill="#fff" stroke={INK} strokeWidth={8} />
        <g clipPath="url(#inset)">
          <rect x={-220} y={-220} width={440} height={440} fill="#FCE7EA" />
          {(() => {
            const z = lerp(1.75, 1.95, t / 7);
            const fx = 220, fy = lerp(285, 270, t / 7);
            return <image href={staticFile('acechace/bottle.png')} x={-fx * z} y={-fy * z} width={489 * z} height={827 * z} filter="url(#sharp)" />;
          })()}
          <path d={`M${-260 + ((t * 160) % 700)},-240 l90,0 l-200,480 l-90,0 Z`} fill="#fff" opacity={0.28} />
          {Array.from({length: 7}, (_, i) => {
            const ph = (T * 1.3 + i * 0.37) % 1;
            const sc = Math.sin(ph * Math.PI);
            return <path key={i} d="M0,-18 L4,-4 L18,0 L4,4 L0,18 L-4,4 L-18,0 L-4,-4 Z" fill="#fff" opacity={sc} transform={`translate(${-150 + ((i * 97) % 300)},${-140 + ((i * 131) % 280)}) scale(${0.6 + sc * 0.7})`} />;
          })}
          {Array.from({length: 10}, (_, i) => {
            const u = (T * 0.5 + i / 10) % 1;
            return <path key={i} d={`M${-150 + ((i * 71) % 300)},${160 - u * 340} q12,-12 0,-24 q-12,-12 0,-24`} stroke="#fff" strokeWidth={5} fill="none" opacity={Math.sin(u * Math.PI) * 0.8} />;
          })}
        </g>
        <path d="M-150,250 L-300,340" stroke={INK} strokeWidth={6} />
      </g>
      <Pop t={T} at={c('kristal', 6) - 0.1} x={360} y={520}>
        <Label text="✔ KRISTAL BERKUALITI TINGGI" bg="#fff" size={30} />
      </Pop>
      <Pop t={T} at={c('kuasa', 6) - 0.1} x={540} y={1360}>
        <Label text="TANPA KUASA" bg={YEL} size={36} />
      </Pop>
      <Pop t={T} at={K.cup - 0.1} x={760} y={1260}>
        <Label text="MUAT CUP HOLDER" bg="#fff" size={28} />
      </Pop>
    </Svg>
  );
};
// one bottle, car + home: 4 cards
const RoomIcon: React.FC<{kind: number}> = ({kind}) => {
  if (kind === 0)
    return (
      <g>
        <path d="M-110,30 L-110,-10 L-60,-20 L-30,-60 L50,-60 L90,-20 L110,-10 L110,30 Z" fill="#F1F5F9" stroke={INK} strokeWidth={5} />
        <circle cx={-60} cy={34} r={22} fill={INK} />
        <circle cx={60} cy={34} r={22} fill={INK} />
      </g>
    );
  if (kind === 1)
    return (
      <g>
        <rect x={-90} y={-20} width={180} height={60} rx={20} fill="#60A5FA" stroke={INK} strokeWidth={5} />
        <rect x={-100} y={-50} width={40} height={90} rx={14} fill="#3B82F6" stroke={INK} strokeWidth={5} />
        <rect x={60} y={-50} width={40} height={90} rx={14} fill="#3B82F6" stroke={INK} strokeWidth={5} />
      </g>
    );
  if (kind === 2)
    return (
      <g>
        <path d="M-90,-10 L90,-10 Q90,50 0,50 Q-90,50 -90,-10 Z" fill="#E0F2FE" stroke={INK} strokeWidth={5} />
        <path d="M-60,-10 L-60,-60 Q-60,-80 -40,-80" stroke={INK} strokeWidth={6} fill="none" />
        {[0, 1, 2].map((i) => <circle key={i} cx={-20 + i * 30} cy={-40 - i * 10} r={8} fill="#7DD3FC" />)}
      </g>
    );
  return (
    <g>
      <rect x={-90} y={-60} width={180} height={110} fill="#D6A35C" stroke={INK} strokeWidth={5} />
      <line x1={-90} y1={-5} x2={90} y2={-5} stroke={INK} strokeWidth={5} />
      <path d="M-70,-20 q30,-20 50,0 Z M10,-20 q30,-20 50,0 Z M-60,40 q30,-20 50,0 Z" fill="#F97316" stroke={INK} strokeWidth={4} />
    </g>
  );
};
const S8: React.FC<SP> = ({t, T}) => {
  const cards = [
    ['DALAM KERETA', 540, 820, 1.45],
    ['RUANG TAMU', 200, 1230, 0.95],
    ['BILIK MANDI', 540, 1230, 0.95],
    ['RAK KASUT', 880, 1230, 0.95],
  ] as const;
  const at = [ss(7), c('ruang', 7), c('bilik', 7), c('rak', 7)];
  return (
    <Svg>
      <rect width={W} height={H} fill="#FDE68A" />
      <g transform={`translate(540,900) rotate(${T * 6})`}>
        {Array.from({length: 16}, (_, i) => (
          <path key={i} d="M0,0 L-90,-1300 L90,-1300 Z" fill="#FEF3C7" opacity={0.6} transform={`rotate(${i * 22.5})`} />
        ))}
      </g>
      {/* home + street silhouettes */}
      <g opacity={0.9}>
        {[[0, 1500, 260, '#FBBF24'], [230, 1440, 300, '#F59E0B'], [500, 1520, 240, '#FBBF24'], [720, 1460, 360, '#F59E0B']].map(([x, y, w, col], i) => (
          <g key={i}>
            <path d={`M${x},${y} L${(x as number) + (w as number) / 2},${(y as number) - 130} L${(x as number) + (w as number)},${y} Z`} fill={col as string} />
            <rect x={x as number} y={y as number} width={w as number} height={500} fill={col as string} />
            <rect x={(x as number) + 40} y={(y as number) + 40} width={60} height={60} fill="#FEF3C7" opacity={0.7} />
          </g>
        ))}
      </g>
      <Petals t={T} n={10} />
      {at.slice(1).map((a, i) =>
        T > a ? (
          <path key={i} d={`M540,${820 + 210} Q${[200, 540, 880][i]},${1060} ${[200, 540, 880][i]},${1230 - 150}`} stroke={INK} strokeWidth={6} strokeDasharray="16 12" fill="none" opacity={clamp((T - a) / 0.3)} />
        ) : null,
      )}
      {cards.map(([name, x, y, s], i) => {
        const k = back((T - at[i] + 0.1) / 0.3);
        return (
          <g key={name} transform={`translate(${x},${y}) scale(${clamp(k, 0, 1.2) * s})`}>
            <rect x={-150} y={-150} width={300} height={300} rx={30} fill="#fff" stroke={INK} strokeWidth={6} />
            <g transform="translate(-40,-30)">
              <RoomIcon kind={i} />
            </g>
            <Jar x={95} y={20} h={110} />
            <text x={0} y={120} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={30} fill={INK}>
              {name}
            </text>
          </g>
        );
      })}
      <Pop t={T} at={ss(7) + 0.2} x={540} y={500}>
        <Label text="1 BOTOL · KERETA & RUMAH" bg={YEL} size={40} />
      </Pop>
    </Svg>
  );
};
// callback: next day, door opens to floral scent; mascot sad on the roadside
const S9: React.FC<SP> = ({t, T}) => {
  const inside = T > c('haruman', 8) - 0.3;
  if (!inside) {
    return (
      <Svg>
        <Street t={T} />
        <Car x={540} y={1110} s={1.05} t={0} cut>
          <g transform="translate(-200,-10)">
            <Jar x={0} y={60} h={90} />
          </g>
          {Array.from({length: 8}, (_, i) => {
            const u = (T * 0.5 + i / 8) % 1;
            return <ellipse key={i} cx={-200 + Math.sin(i) * 60} cy={0 - u * 120} rx={14} ry={8} fill="#FB7185" opacity={1 - u} />;
          })}
        </Car>
        <Stink x={880} y={1760} s={0.55} t={T} mood="sad" />
        <Cat x={300} y={1740} t={T} happy />
      </Svg>
    );
  }
  return (
    <Svg>
      <Interior t={T} />
      <Petals t={T} />
      <Razak x={300} y={1000} s={1.3} t={T} face="proud" arm="thumb" />
      <KakNina x={790} y={1000} s={1.3} t={T} face="happy" />
      <Pop t={T} at={c('haruman', 8)} x={540} y={540}>
        <Label text="HARUMAN BUNGA PREMIUM" bg="#FECDD3" size={36} />
      </Pop>
      <Pop t={T} at={K.bukan - 0.1} x={600} y={720}>
        <Bubble w={640} lines={['Bukan bau ikan masin!']} tail="left" />
      </Pop>
    </Svg>
  );
};
// CTA: hero jar with rose petals + yellow arrow to the bag
const S10: React.FC<SP> = ({t, T}) => {
  const pulse = 1 + 0.08 * Math.sin(T * 9);
  return (
    <Svg>
      <Console t={T} />
      <Petals t={T} n={18} />
      <Cam z={lerp(1.1, 0.95, ease(t / 2))} cy={1000}>
        <Jar x={540} y={960} h={560} glow={0.8} />
      </Cam>
      <Pop t={T} at={ss(9) + 0.1} x={540} y={520}>
        <Label text="TENGAH ADA STOK" bg={YEL} size={40} />
      </Pop>
      {T > K.tekan - 0.4 && (
        <g>
          <g transform={`translate(860,1700) scale(${pulse})`}>
            <rect x={-80} y={-80} width={160} height={160} rx={30} fill="#FFD21E" stroke={INK} strokeWidth={6} />
            <path d="M-40,-20 L40,-20 L34,50 L-34,50 Z" fill="#fff" stroke={INK} strokeWidth={5} />
            <path d="M-20,-20 Q-20,-50 0,-50 Q20,-50 20,-20" fill="none" stroke={INK} strokeWidth={5} />
          </g>
          <path d={`M560,1440 Q720,1520 ${770 + Math.sin(T * 6) * 8},1640`} stroke={YEL} strokeWidth={16} fill="none" strokeLinecap="round" />
          <path d={`M${738 + Math.sin(T * 6) * 8},1640 L${780 + Math.sin(T * 6) * 8},1662 L${792 + Math.sin(T * 6) * 8},1614`} stroke={YEL} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </Svg>
  );
};

const PLAN: [number, number, React.FC<SP>][] = [
  [0, K.razak, S1],
  [K.razak, K.nina, S2],
  [K.nina, K.loop, S3],
  [K.loop, K.tip, S4],
  [K.tip, K.product, S5],
  [K.product, K.crystal, S6],
  [K.crystal, K.rooms, S7],
  [K.rooms, K.esok, S8],
  [K.esok, K.cta, S9],
  [K.cta, 99, S10],
];

export const AcechaceVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const fade = clamp((t - (ACECHACE_S - 0.4)) / 0.4);
  return (
    <AbsoluteFill style={{background: '#FDE68A'}}>
      {PLAN.map(([a, b, Scene], i) => (t >= a && t < b ? <Scene key={i} t={t - a} d={Math.min(b, ACECHACE_S) - a} T={t} /> : null))}
      <Badge t={t} />
      <Captions t={t} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile('acechace/audio.mp3')} />
    </AbsoluteFill>
  );
};
