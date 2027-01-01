// Bevia17 — malay-cutaway-comedy-explainer: "Lif senyap bila Syafiq angkat tangan". BE'VIA Natural Deodorant 100ML.
// Bright flat-vector cutaways, own characters (Syafiq, Makcik, lift passengers), own green odour mascot.
// Claims only from the user's script + label. No prices, sold counts or reviews (none given).
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import captions from './captions-bevia17.json';
import {Handle3} from './s3/ui3';

export const BEVIA17_S = 58.6;
const W = 1080;
const H = 1920;
const SANS = 'Poppins';
const YEL = '#FFD23F';
const INK = '#1F2A36';
const GRN = '#22C55E';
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
type Cap = {text: string; start: number; end: number; line: number; phrase: number; key: boolean; spk: string};
const CAPS = captions as Cap[];
const ls = (l: number) => CAPS.find((w) => w.line === l)!.start;
const c = (txt: string, l: number, n = 0) => CAPS.filter((w) => w.line === l && w.text.toLowerCase().replace(/[^a-z0-9']/g, '').startsWith(txt))[n]?.start ?? ls(l);

const K = {
  s2: ls(1) - 0.1,
  s3: ls(2) - 0.1,
  tiga: c('tiga', 2),
  peluh: c('peluh', 2),
  menu: c('menu', 2),
  s4: ls(3) - 0.1,
  lap: c('lap', 3),
  kering: c('kering', 3),
  lembap: c('lembap', 3),
  s5: ls(4) - 0.1,
  sembur: c('sembur', 4),
  pedih: c('pedih', 4),
  balik: c('datang', 4),
  s6: ls(5) - 0.1,
  swiss: c('swiss', 5),
  natural: c('natural', 5, 1),
  tanpa: c('tanpa', 5),
  lembut: c('lembut', 5),
  s7: ls(6) - 0.1,
  names: [c('original', 6), c('gentlemen', 6), c('bloom', 6), c('berries', 6), c('woody', 6)],
  yakin: ls(7) - 0.1,
  s8: ls(8) - 0.15,
  turun: c('aku', 8),
};

/* ---------------- shared drawing ---------------- */
const Defs: React.FC = () => (
  <defs>
    <linearGradient id="hall" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#FEF3C7" />
      <stop offset="1" stopColor="#FDE68A" />
    </linearGradient>
    <linearGradient id="steel" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stopColor="#CBD5E1" />
      <stop offset="0.5" stopColor="#F1F5F9" />
      <stop offset="1" stopColor="#CBD5E1" />
    </linearGradient>
    <linearGradient id="tile" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#E0F7FA" />
      <stop offset="1" stopColor="#B2EBF2" />
    </linearGradient>
    <radialGradient id="studio" cx="0.5" cy="0.42" r="0.75">
      <stop offset="0" stopColor="#FFFFFF" />
      <stop offset="0.6" stopColor="#E8F7EE" />
      <stop offset="1" stopColor="#BDE7CF" />
    </radialGradient>
    <filter id="soft">
      <feGaussianBlur stdDeviation="5" />
    </filter>
    <filter id="big">
      <feGaussianBlur stdDeviation="28" />
    </filter>
    <clipPath id="liftclip">
      <rect x={110} y={400} width={860} height={1000} />
    </clipPath>
  </defs>
);
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    {children}
  </svg>
);
const Cam: React.FC<{z?: number; cx?: number; cy?: number; children: React.ReactNode}> = ({z = 1, cx = 540, cy = 960, children}) => (
  <g transform={`translate(540,960) scale(${z}) translate(${-cx},${-cy})`}>{children}</g>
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
const Label: React.FC<{text: string; bg?: string; fg?: string; size?: number}> = ({text, bg = '#fff', fg = INK, size = 34}) => {
  const w = text.length * size * 0.64 + 48;
  return (
    <g>
      <rect x={-w / 2 + 6} y={-size * 0.95 + 8} width={w} height={size * 1.9} rx={size * 0.4} fill={INK} />
      <rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.9} rx={size * 0.4} fill={bg} stroke={INK} strokeWidth={5} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={size} fill={fg}>
        {text}
      </text>
    </g>
  );
};
const Check: React.FC<{ok?: boolean; s?: number}> = ({ok = true, s = 1}) => (
  <g transform={`scale(${s})`}>
    <circle r={44} fill={ok ? GRN : '#EF4444'} stroke={INK} strokeWidth={5} />
    {ok ? <path d="M-20,0 L-6,16 L22,-16" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M-16,-16 L16,16 M16,-16 L-16,16" stroke="#fff" strokeWidth={10} strokeLinecap="round" />}
  </g>
);
const Sparkle: React.FC<{x: number; y: number; s: number; o: number}> = ({x, y, s, o}) => <path d="M0,-18 L4,-4 L18,0 L4,4 L0,18 L-4,4 L-18,0 L-4,-4 Z" fill="#fff" stroke={INK} strokeWidth={2} opacity={o} transform={`translate(${x},${y}) scale(${s})`} />;
const StinkWaves: React.FC<{x: number; y: number; t: number; n?: number; o?: number}> = ({x, y, t, n = 4, o = 1}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const u = (t * 0.7 + i / n) % 1;
      return <path key={i} d={`M${x + (i - n / 2) * 26},${y - u * 160} q18,-16 0,-32 q-18,-16 0,-32`} stroke="#65A30D" strokeWidth={7} fill="none" strokeLinecap="round" opacity={Math.sin(u * Math.PI) * o} />;
    })}
  </g>
);

/* ---------------- mascot: "Si Bau" (own design) ---------------- */
type BauMood = 'smirk' | 'laugh' | 'shock' | 'sulk';
const Bau: React.FC<{x: number; y: number; s?: number; t: number; mood?: BauMood; sit?: boolean; bag?: boolean; walk?: number}> = ({x, y, s = 1, t, mood = 'smirk', sit, bag, walk = 0}) => {
  const bob = mood === 'laugh' ? Math.abs(Math.sin(t * 14)) * 8 : Math.sin(t * 3) * 4;
  const wob = walk ? Math.sin(t * 10) * 8 : 0;
  return (
    <g transform={`translate(${x},${y - bob}) scale(${s}) rotate(${wob})`}>
      {/* legs */}
      {sit ? (
        <path d="M-60,70 Q-10,100 0,72 Q10,100 60,70" stroke="#3F8A1F" strokeWidth={22} fill="none" strokeLinecap="round" />
      ) : (
        <>
          <path d={`M-22,60 l${-6 + Math.sin(t * 10) * 10},46`} stroke="#3F8A1F" strokeWidth={18} strokeLinecap="round" />
          <path d={`M22,60 l${6 - Math.sin(t * 10) * 10},46`} stroke="#3F8A1F" strokeWidth={18} strokeLinecap="round" />
        </>
      )}
      {/* body: onion-drop ghost with a curly whiff on top and a wavy hem */}
      <path
        d={`M0,-118 C${18 + Math.sin(t * 4) * 6},-140 44,-130 30,-108 C80,-90 98,-30 96,20 C96,48 90,66 80,74 Q64,60 48,76 Q32,60 16,76 Q0,60 -16,76 Q-32,60 -48,76 Q-64,60 -80,74 C-92,62 -96,44 -96,20 C-96,-40 -60,-92 0,-118 Z`}
        fill="#9AD94F"
        stroke="#2F6B14"
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <path d="M-70,-10 C-66,-50 -40,-78 -14,-88" stroke="#C6F08A" strokeWidth={12} fill="none" strokeLinecap="round" />
      {[[-54, 46], [60, 40], [38, -60]].map(([sx, sy], i) => (
        <circle key={i} cx={sx} cy={sy} r={7} fill="#6FB22E" />
      ))}
      {/* arms */}
      {mood === 'laugh' ? (
        <>
          <path d="M-84,20 q-30,-10 -34,-40" stroke="#3F8A1F" strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d="M84,30 q26,10 20,38" stroke="#3F8A1F" strokeWidth={14} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M-86,24 q-24,20 -18,44" stroke="#3F8A1F" strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d={bag ? 'M86,24 q40,6 60,30' : 'M86,24 q24,20 18,44'} stroke="#3F8A1F" strokeWidth={14} fill="none" strokeLinecap="round" />
        </>
      )}
      {bag && (
        <g transform="translate(160,70) rotate(-8)">
          <path d="M-40,-10 q40,-40 80,0 Z" fill="none" stroke={INK} strokeWidth={6} />
          <rect x={-50} y={-10} width={100} height={70} rx={14} fill="#A16207" stroke={INK} strokeWidth={5} />
          <rect x={-50} y={10} width={100} height={12} fill="#CA8A04" />
          <circle cx={-30} cy={70} r={10} fill={INK} />
          <circle cx={30} cy={70} r={10} fill={INK} />
        </g>
      )}
      {/* face */}
      {mood === 'sulk' ? (
        <>
          <path d="M-42,-6 q14,-10 28,0 M14,-6 q14,-10 28,0" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M-22,38 q22,-16 44,0" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M40,4 q6,18 0,26" stroke="#38BDF8" strokeWidth={7} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d={mood === 'shock' ? 'M-50,-34 l26,-8 M50,-34 l-26,-8' : 'M-50,-26 l28,10 M50,-26 l-28,10'} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          {mood === 'laugh' ? (
            <path d="M-42,-4 q12,-12 24,0 M18,-4 q12,-12 24,0" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
          ) : (
            <>
              <ellipse cx={-28} cy={-2} rx={mood === 'shock' ? 14 : 11} ry={mood === 'shock' ? 16 : 9} fill="#fff" stroke={INK} strokeWidth={4} />
              <ellipse cx={28} cy={-2} rx={mood === 'shock' ? 14 : 11} ry={mood === 'shock' ? 16 : 9} fill="#fff" stroke={INK} strokeWidth={4} />
              <circle cx={-26} cy={0} r={5} fill={INK} />
              <circle cx={30} cy={0} r={5} fill={INK} />
            </>
          )}
          {mood === 'shock' ? (
            <ellipse cx={0} cy={38} rx={16} ry={20} fill={INK} />
          ) : mood === 'laugh' ? (
            <path d="M-36,22 Q0,74 36,22 Z" fill="#7F1D1D" stroke={INK} strokeWidth={5} />
          ) : (
            <path d="M-30,26 Q10,52 36,18" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
          )}
        </>
      )}
    </g>
  );
};

/* ---------------- people (own designs) ---------------- */
const SKIN = '#C08458';
type SyPose = 'hold' | 'down' | 'spray' | 'wince' | 'proud';
type SyFace = 'panic' | 'frown' | 'wince' | 'grin' | 'neutral';
// Syafiq: young office guy, light-blue kemeja, navy tie, side-parted hair
const Syafiq: React.FC<{x: number; y: number; s?: number; t: number; face?: SyFace; pose?: SyPose; sweat?: number}> = ({x, y, s = 1, t, face = 'neutral', pose = 'down', sweat = 0}) => {
  const SH = '#93C5FD';
  const armUp = pose === 'hold' || pose === 'proud' || pose === 'spray' || pose === 'wince';
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {/* torso */}
      <path d="M-180,420 Q-176,150 0,140 Q176,150 180,420 Z" fill={SH} stroke={INK} strokeWidth={6} />
      <path d="M-40,150 L0,200 L40,150" fill="#fff" stroke={INK} strokeWidth={5} />
      <path d="M-14,196 L14,196 L22,330 L0,360 L-22,330 Z" fill="#1E3A8A" stroke={INK} strokeWidth={4} />
      {/* left arm down */}
      {pose !== 'spray' && <><path d="M-150,200 Q-200,300 -186,400" stroke={INK} strokeWidth={60} fill="none" strokeLinecap="round" />
      <path d="M-150,200 Q-200,300 -186,400" stroke={SH} strokeWidth={48} fill="none" strokeLinecap="round" /></>}
      {/* right arm */}
      {armUp ? (
        <g>
          {sweat > 0 && <ellipse cx={142} cy={236} rx={46 * sweat} ry={40 * sweat} fill="#60A5FA" opacity={0.75} />}
          {pose === 'wince' ? (
            <>
              <path d="M150,210 L250,120 L170,60" stroke={INK} strokeWidth={60} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M150,210 L250,120 L170,60" stroke={SH} strokeWidth={48} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={166} cy={56} r={34} fill={SKIN} stroke={INK} strokeWidth={5} />
            </>
          ) : (
            <>
              {(() => {
                const bent = pose === 'spray';
                const sw = Math.sin(t * 2.6) * (bent ? 5 : 2);
                const e = bent ? [262, -10] : [205, -40];
                const h = bent ? [176, -196] : [212, -250];
                return (
                  <g transform={`rotate(${sw},148,200)`}>
                    <path d={`M148,200 L${e[0]},${e[1]} L${h[0]},${h[1]}`} stroke={INK} strokeWidth={60} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    <path d={`M148,200 L${e[0]},${e[1]}`} stroke={SH} strokeWidth={48} fill="none" strokeLinecap="round" />
                    <path d={`M${e[0]},${e[1]} L${h[0]},${h[1]}`} stroke={SH} strokeWidth={48} fill="none" strokeLinecap="round" />
                    <ellipse cx={h[0]} cy={h[1] - 24} rx={36} ry={32} fill={SKIN} stroke={INK} strokeWidth={5} />
                  </g>
                );
              })()}
              {pose === 'spray' && (
                <g>
                  <path d="M-150,200 Q-60,340 40,290" stroke={INK} strokeWidth={60} fill="none" strokeLinecap="round" />
                  <path d="M-150,200 Q-60,340 40,290" stroke={SH} strokeWidth={48} fill="none" strokeLinecap="round" />
                  {/* generic old aerosol can (no brand), nozzle aimed at the raised underarm */}
                  <g transform="translate(60,250) rotate(-35)">
                    <rect x={-27} y={-100} width={54} height={110} rx={10} fill="#9CA3AF" stroke={INK} strokeWidth={5} />
                    <rect x={-27} y={-60} width={54} height={30} fill="#EF4444" />
                    <rect x={-11} y={-124} width={22} height={24} rx={4} fill="#374151" stroke={INK} strokeWidth={4} />
                  </g>
                  <circle cx={44} cy={276} r={34} fill={SKIN} stroke={INK} strokeWidth={5} />
                </g>
              )}
            </>
          )}
        </g>
      ) : (
        <>
          <path d="M150,200 Q200,300 186,400" stroke={INK} strokeWidth={60} fill="none" strokeLinecap="round" />
          <path d="M150,200 Q200,300 186,400" stroke={SH} strokeWidth={48} fill="none" strokeLinecap="round" />
        </>
      )}
      {/* head */}
      <rect x={-32} y={90} width={64} height={70} fill={SKIN} stroke={INK} strokeWidth={5} />
      <g transform={`rotate(${face === 'panic' ? Math.sin(t * 20) * 3 : Math.sin(t * 2) * 2})`}>
        <ellipse cx={0} cy={0} rx={118} ry={136} fill={SKIN} stroke={INK} strokeWidth={6} />
        <ellipse cx={-118} cy={12} rx={20} ry={30} fill={SKIN} stroke={INK} strokeWidth={5} />
        <ellipse cx={118} cy={12} rx={20} ry={30} fill={SKIN} stroke={INK} strokeWidth={5} />
        <path d="M-122,-20 Q-138,-160 10,-150 Q140,-146 120,-30 Q110,-96 50,-104 Q-30,-120 -70,-60 Q-100,-90 -122,-20 Z" fill="#1C1917" stroke={INK} strokeWidth={4} />
        {face === 'wince' ? (
          <path d="M-62,-8 l34,10 l-34,10 M62,-8 l-34,10 l34,10" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        ) : face === 'grin' ? (
          <path d="M-60,-4 q16,-18 32,0 M28,-4 q16,-18 32,0" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
        ) : (
          <>
            <ellipse cx={-40} cy={-4} rx={18} ry={face === 'panic' ? 26 : 20} fill="#fff" stroke={INK} strokeWidth={4} />
            <ellipse cx={40} cy={-4} rx={18} ry={face === 'panic' ? 26 : 20} fill="#fff" stroke={INK} strokeWidth={4} />
            <circle cx={face === 'panic' ? -34 + Math.sin(t * 8) * 6 : -38} cy={0} r={8} fill={INK} />
            <circle cx={face === 'panic' ? 46 + Math.sin(t * 8) * 6 : 42} cy={0} r={8} fill={INK} />
          </>
        )}
        <path d={face === 'panic' ? 'M-66,-50 l40,-12 M66,-50 l-40,-12' : face === 'frown' || face === 'wince' ? 'M-66,-44 l40,10 M66,-44 l-40,10' : 'M-64,-40 l40,-4 M64,-40 l-40,-4'} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <path d="M-6,16 q-14,26 4,32" stroke="#7A4A2E" strokeWidth={5} fill="none" />
        {face === 'panic' ? (
          <path d="M-36,80 Q0,60 36,80 Q20,104 0,104 Q-20,104 -36,80 Z" fill="#7F1D1D" stroke={INK} strokeWidth={5} />
        ) : face === 'grin' ? (
          <path d="M-46,70 Q0,120 46,70 Z" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        ) : face === 'wince' ? (
          <path d="M-40,84 l14,-10 l14,10 l14,-10 l14,10 l14,-10" stroke={INK} strokeWidth={6} fill="none" strokeLinejoin="round" />
        ) : face === 'frown' ? (
          <path d="M-32,92 Q0,70 32,92" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        ) : (
          <path d="M-26,88 L26,88" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        )}
        {face === 'panic' && (
          <>
            <path d="M92,-76 q18,28 0,44 q-18,-16 0,-44 Z" fill="#7DD3FC" stroke="#0284C7" strokeWidth={3} />
            <path d="M-96,-40 q14,22 0,34 q-14,-12 0,-34 Z" fill="#7DD3FC" stroke="#0284C7" strokeWidth={3} />
          </>
        )}
      </g>
    </g>
  );
};
// Makcik: maroon tudung, glasses, floral baju kurung; holds breath and fans with a file
const Makcik: React.FC<{x: number; y: number; s?: number; t: number; face?: 'hold' | 'deadpan' | 'happy'; fan?: boolean}> = ({x, y, s = 1, t, face = 'deadpan', fan}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-190,420 Q-180,150 0,140 Q180,150 190,420 Z" fill="#FDE68A" stroke={INK} strokeWidth={6} />
    {Array.from({length: 7}, (_, i) => (
      <g key={i} transform={`translate(${-130 + i * 44},${260 + (i % 2) * 70})`}>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx={0} cy={-10} rx={7} ry={12} fill="#F472B6" transform={`rotate(${a})`} />
        ))}
      </g>
    ))}
    <g transform={`rotate(${Math.sin(t * 2 + 1) * 1.5})`}>
      <path d="M-160,80 Q-175,-170 0,-180 Q175,-170 160,80 Q170,200 110,220 L-110,220 Q-170,200 -160,80 Z" fill="#9F1239" stroke={INK} strokeWidth={6} />
      <ellipse cx={0} cy={0} rx={100} ry={118} fill={SKIN} stroke={INK} strokeWidth={5} />
      <path d="M-104,-30 Q-104,-150 0,-150 Q104,-150 104,-30 Q80,-110 0,-112 Q-80,-110 -104,-30 Z" fill="#9F1239" />
      {/* cheeks puffed when holding breath */}
      {face === 'hold' && (
        <>
          <ellipse cx={-76} cy={44} rx={34} ry={30} fill={SKIN} stroke={INK} strokeWidth={5} />
          <ellipse cx={76} cy={44} rx={34} ry={30} fill={SKIN} stroke={INK} strokeWidth={5} />
          <circle cx={-76} cy={44} r={16} fill="#F87171" opacity={0.6} />
          <circle cx={76} cy={44} r={16} fill="#F87171" opacity={0.6} />
        </>
      )}
      {face === 'happy' ? (
        <path d="M-58,-8 q16,-16 32,0 M26,-8 q16,-16 32,0" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      ) : face === 'hold' ? (
        <path d="M-58,-6 l32,0 M26,-6 l32,0" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      ) : (
        <>
          <path d="M-58,-14 L-22,-14" stroke={INK} strokeWidth={5} />
          <path d="M22,-14 L58,-14" stroke={INK} strokeWidth={5} />
          <circle cx={-40} cy={-4} r={7} fill={INK} />
          <circle cx={40} cy={-4} r={7} fill={INK} />
        </>
      )}
      {/* glasses */}
      <circle cx={-40} cy={-6} r={28} fill="none" stroke={INK} strokeWidth={5} />
      <circle cx={40} cy={-6} r={28} fill="none" stroke={INK} strokeWidth={5} />
      <path d="M-12,-8 L12,-8" stroke={INK} strokeWidth={5} />
      <path d="M-6,10 q-12,26 4,30" stroke="#7A4A2E" strokeWidth={5} fill="none" />
      {face === 'hold' ? (
        <ellipse cx={0} cy={74} rx={14} ry={8} fill="#7F1D1D" stroke={INK} strokeWidth={4} />
      ) : face === 'happy' ? (
        <path d="M-34,62 Q0,98 34,62 Z" fill="#fff" stroke={INK} strokeWidth={5} />
      ) : (
        <path d="M-26,72 L26,72" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      )}
    </g>
    {fan && (
      <g transform={`translate(150,120) rotate(${-20 + Math.sin(t * 16) * 22})`}>
        <rect x={-30} y={-170} width={150} height={190} rx={8} fill="#60A5FA" stroke={INK} strokeWidth={5} />
        <rect x={-30} y={-170} width={150} height={30} fill="#1D4ED8" stroke={INK} strokeWidth={5} />
        <rect x={0} y={-120} width={90} height={10} fill="#fff" />
        <rect x={0} y={-96} width={70} height={10} fill="#fff" />
        <circle cx={0} cy={20} r={32} fill={SKIN} stroke={INK} strokeWidth={5} />
      </g>
    )}
  </g>
);
// background passenger (silent, eyes on the floor)
const Pax: React.FC<{x: number; y: number; s?: number; t: number; shirt: string; hair: string; happy?: boolean; tudung?: boolean}> = ({x, y, s = 1, t, shirt, hair, happy, tudung}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-170,420 Q-160,150 0,140 Q160,150 170,420 Z" fill={shirt} stroke={INK} strokeWidth={6} />
    <g transform={`rotate(${Math.sin(t * 1.5 + x) * 1.5})`}>
      {tudung && <path d="M-150,80 Q-165,-160 0,-170 Q165,-160 150,80 Q160,190 100,210 L-100,210 Q-160,190 -150,80 Z" fill={hair} stroke={INK} strokeWidth={6} />}
      <ellipse cx={0} cy={0} rx={104} ry={122} fill={SKIN} stroke={INK} strokeWidth={6} />
      {tudung ? (
        <path d="M-108,-30 Q-108,-150 0,-150 Q108,-150 108,-30 Q84,-110 0,-112 Q-84,-110 -108,-30 Z" fill={hair} />
      ) : (
        <path d="M-108,-30 Q-116,-140 0,-138 Q116,-140 108,-30 Q96,-96 0,-96 Q-96,-96 -108,-30 Z" fill={hair} stroke={INK} strokeWidth={4} />
      )}
      {happy ? (
        <>
          <path d="M-52,-2 q14,-14 28,0 M24,-2 q14,-14 28,0" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M-30,56 Q0,86 30,56" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M-52,14 q14,8 28,0 M24,14 q14,8 28,0" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M-22,66 L22,66" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d="M-56,-24 l30,8 M56,-24 l-30,8" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </>
      )}
    </g>
  </g>
);

/* ---------------- sets ---------------- */
// office lift in cutaway: outer wall sliced to show the car, shaft cables, floor display
const Lift: React.FC<{t: number; floor: string; door?: number; warm?: number; children?: React.ReactNode}> = ({t, floor, door = 0, warm = 0, children}) => (
  <g>
    <rect width={W} height={H} fill="url(#hall)" />
    {/* building slice: concrete wall cut + floor slab */}
    <rect x={40} y={300} width={1000} height={1200} fill="#94A3B8" stroke={INK} strokeWidth={6} />
    {Array.from({length: 40}, (_, i) => (
      <circle key={i} cx={60 + ((i * 97) % 960)} cy={320 + ((i * 53) % 1160)} r={4} fill="#64748B" />
    ))}
    {/* shaft cables */}
    <path d="M450,300 L450,400 M630,300 L630,400" stroke={INK} strokeWidth={6} />
    <rect x={400} y={300} width={280} height={40} fill="#475569" stroke={INK} strokeWidth={5} />
    {/* car */}
    <rect x={110} y={400} width={860} height={1000} fill="url(#steel)" stroke={INK} strokeWidth={8} />
    <g clipPath="url(#liftclip)">
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={120 + i * 212} y={470} width={200} height={920} fill="none" stroke="#94A3B8" strokeWidth={3} />
      ))}
      {/* ceiling light */}
      <rect x={110} y={400} width={860} height={60} fill="#E2E8F0" stroke={INK} strokeWidth={5} />
      <rect x={300} y={420} width={480} height={20} rx={10} fill={warm > 0 ? '#FEF9C3' : '#FFFFFF'} />
      {/* overhead grab bar */}
      <rect x={160} y={640} width={760} height={18} rx={9} fill="#475569" stroke={INK} strokeWidth={4} />
      {[220, 540, 860].map((x) => (
        <rect key={x} x={x - 6} y={460} width={12} height={182} fill="#475569" />
      ))}
      {children}
      {/* floor */}
      <rect x={110} y={1340} width={860} height={60} fill="#64748B" />
    </g>
    {/* floor display above the car */}
    <rect x={470} y={330} width={140} height={60} rx={10} fill="#111827" stroke={INK} strokeWidth={4} />
    <text x={540} y={375} textAnchor="middle" fontFamily="monospace" fontWeight={900} fontSize={42} fill="#F87171">
      {floor}
    </text>
    {/* sliding doors (front) */}
    {door < 1 && (
      <g>
        <rect x={110} y={400} width={430 * (1 - door)} height={1000} fill="#CBD5E1" stroke={INK} strokeWidth={6} opacity={door > 0 ? 1 : 0} />
        <rect x={540 + 430 * door} y={400} width={430 * (1 - door)} height={1000} fill="#CBD5E1" stroke={INK} strokeWidth={6} opacity={door > 0 ? 1 : 0} />
      </g>
    )}
    <rect x={40} y={1400} width={1000} height={100} fill="#475569" stroke={INK} strokeWidth={6} />
    {/* "cutaway" tag */}
    <g transform="translate(905,1450)">
      <rect x={-90} y={-22} width={180} height={44} rx={8} fill="#fff" stroke={INK} strokeWidth={3} />
      <text x={0} y={10} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={22} fill={INK}>
        KERATAN LIF
      </text>
    </g>
  </g>
);
const Bathroom: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={W} height={H} fill="url(#tile)" />
    {Array.from({length: 11}, (_, i) => (
      <line key={`v${i}`} x1={i * 110} y1={0} x2={i * 110} y2={1400} stroke="#80DEEA" strokeWidth={3} />
    ))}
    {Array.from({length: 13}, (_, i) => (
      <line key={`h${i}`} x1={0} y1={i * 110} x2={W} y2={i * 110} stroke="#80DEEA" strokeWidth={3} />
    ))}
    {/* shower head + steam */}
    <path d="M900,300 L900,420 L820,440" stroke="#94A3B8" strokeWidth={16} fill="none" strokeLinecap="round" />
    <ellipse cx={800} cy={450} rx={50} ry={18} fill="#CBD5E1" stroke={INK} strokeWidth={4} />
    {Array.from({length: 5}, (_, i) => {
      const u = (t * 0.4 + i / 5) % 1;
      return <path key={i} d={`M${120 + i * 80},${700 - u * 250} q20,-20 0,-40 q-20,-20 0,-40`} stroke="#fff" strokeWidth={8} fill="none" opacity={Math.sin(u * Math.PI) * 0.8} />;
    })}
    <rect x={0} y={1400} width={W} height={520} fill="#F1F5F9" />
    <rect x={0} y={1400} width={W} height={14} fill="#CBD5E1" />
    {/* towel rail */}
    <rect x={60} y={560} width={220} height={14} rx={7} fill="#94A3B8" />
    <path d="M90,574 L90,760 L250,760 L250,574" fill="#F9A8D4" stroke={INK} strokeWidth={4} />
  </g>
);
const Studio: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={W} height={H} fill="url(#studio)" />
    <g transform={`translate(540,900) rotate(${t * 5})`} opacity={0.5}>
      {Array.from({length: 16}, (_, i) => (
        <path key={i} d="M0,0 L-80,-1300 L80,-1300 Z" fill="#FFFFFF" transform={`rotate(${i * 22.5})`} />
      ))}
    </g>
    <ellipse cx={540} cy={1250} rx={470} ry={60} fill="#9CCBB6" opacity={0.5} />
  </g>
);

/* ---------------- product ---------------- */
const BAR = 1626 / 461;
const VAR: [string, string][] = [
  ['original', 'ORIGINAL'],
  ['gentlemen', 'GENTLEMEN'],
  ['bloom', 'BLOOM'],
  ['berries', 'BERRIES'],
  ['woody', 'WOODY FRESH'],
];
// real bottle photo with a thin sticker outline so it sits on the flat art
const Bottle: React.FC<{k: string; x: number; y: number; h: number; r?: number}> = ({k, x, y, h, r = 0}) => {
  const w = h / BAR;
  return (
    <g transform={`translate(${x},${y}) rotate(${r})`}>
      <ellipse cx={0} cy={h / 2 - 4} rx={w * 0.7} ry={16} fill="#000" opacity={0.28} filter="url(#soft)" />
      <image href={staticFile(`bevia14/${k}.png`)} x={-w / 2} y={-h / 2} width={w} height={h} style={{filter: `drop-shadow(0 0 0 #fff) drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff)`}} />
    </g>
  );
};

/* ---------------- HUD ---------------- */
const Badge: React.FC<{t: number}> = ({t}) => {
  if (t > K.turun + 0.9) return null;
  const txt = t < K.s4 ? 'LIF PEJABAT · PAGI' : t < K.s5 ? 'TIP SEBELUM KELUAR' : t < K.s6 ? 'MASALAH BIASA' : t < K.s8 ? 'TUKAR KE BE\u2019VIA' : 'TINGKAT 2';
  return <div style={{position: 'absolute', left: 60, top: 150, background: YEL, border: `5px solid ${INK}`, borderRadius: 12, padding: '8px 20px', fontFamily: SANS, fontWeight: 900, fontSize: 34, color: INK, letterSpacing: 1, boxShadow: `6px 6px 0 ${INK}`}}>{txt}</div>;
};
const SPK: Record<string, string> = {S: 'SYAFIQ', M: 'MAKCIK', B: 'SI BAU', N: ''};
const SPKC: Record<string, string> = {S: '#93C5FD', M: '#FDA4AF', B: '#8BD35A', N: ''};
const Captions: React.FC<{t: number}> = ({t}) => {
  const cur = CAPS.find((w, i) => t >= w.start - 0.05 && t < Math.min((CAPS[i + 1]?.start ?? 999) - 0.02, w.end + 0.5)) ?? null;
  if (!cur) return null;
  const ph = CAPS.filter((w) => w.phrase === cur.phrase);
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 1530, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      {SPK[cur.spk] && t < K.turun + 0.9 && <div style={{background: SPKC[cur.spk], border: `4px solid ${INK}`, borderRadius: 10, padding: '2px 14px', fontFamily: SANS, fontWeight: 900, fontSize: 26, color: INK, marginBottom: 6}}>{SPK[cur.spk]}</div>}
      <div style={{display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 18px'}}>
        {ph.map((w, k) => (
          <span key={k} style={{fontFamily: SANS, fontWeight: 900, fontSize: 66, color: w.key && t >= w.start - 0.04 ? YEL : '#fff', WebkitTextStroke: `12px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1.15, opacity: t >= w.start - 0.05 ? 1 : 0.4}}>
            {w.text.replace(/[.,]+$/, '')}
          </span>
        ))}
      </div>
    </div>
  );
};
const Footer: React.FC = () => (
  <div style={{position: 'absolute', left: 150, right: 150, top: 1790, textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 24, color: '#fff', background: 'rgba(31,42,54,0.72)', borderRadius: 12, padding: '7px 14px'}}>Produk kosmetik · Kesan berbeza bagi setiap individu</div>
);

/* ---------------- scenes ---------------- */
type SP = {t: number; d: number; T: number};
const PAX = [
  {x: 250, shirt: '#F59E0B', hair: '#1C1917'},
  {x: 830, shirt: '#A78BFA', hair: '#0E7490', tudung: true},
];
// 1: crowded lift, Syafiq grabs the overhead bar, everyone goes silent
const S1: React.FC<SP> = ({t, T}) => (
  <Svg>
    <Cam z={lerp(1.0, 1.08, t / 4)} cy={900}>
      <Lift t={T} floor="8">
        {PAX.map((p, i) => (
          <Pax key={i} x={p.x} y={880} s={0.95} t={T} shirt={p.shirt} hair={p.hair} tudung={p.tudung} />
        ))}
        <Makcik x={770} y={980} s={0.9} t={T} face={t > 2.2 ? 'hold' : 'deadpan'} />
        <Syafiq x={420} y={940} s={1.05} t={T} face="panic" pose="hold" sweat={ease((t - 0.6) / 0.6)} />
        <StinkWaves x={560} y={1120} t={T} o={ease((t - 1.2) / 0.5)} />
      </Lift>
    </Cam>
    <Pop t={T} at={c('senyap', 0) - 0.05} x={780} y={660} rot={6}>
      <Label text="...SENYAP" bg="#fff" size={40} />
    </Pop>
  </Svg>
);
// 2: makcik close-up holding breath and fanning with an office file
const S2: React.FC<SP> = ({t, T}) => (
  <Svg>
    <Cam z={lerp(1.9, 2.05, t / 5)} cx={700} cy={960}>
      <Lift t={T} floor="7">
        <Makcik x={700} y={980} s={0.9} t={T} face={T < c('dik', 1) + 0.6 || T > c('yang', 1) ? 'hold' : 'deadpan'} fan />
        <StinkWaves x={420} y={940} t={T} n={5} />
      </Lift>
    </Cam>
    <Pop t={T} at={c('aircond', 1) - 0.1} x={540} y={420}>
      <Label text="LIF OKAY, HIDUNG TAK OKAY" bg="#FECACA" size={40} />
    </Pop>
  </Svg>
);
// 3: cut to Syafiq's shoulder — Si Bau sits cross-legged, laughing, thin green smoke
const S3: React.FC<SP> = ({t, T}) => {
  const laugh = T > K.menu - 0.1 || (T > ls(2) && T < ls(2) + 0.8);
  return (
    <Svg>
      <rect width={W} height={H} fill="#DBEAFE" />
      <Cam z={1} cy={960}>
        {/* giant shoulder/kemeja */}
        <path d="M-100,1920 L-100,1060 Q200,860 700,900 Q1000,930 1180,1120 L1180,1920 Z" fill="#93C5FD" stroke={INK} strokeWidth={8} />
        <path d="M700,900 Q680,1200 640,1920" stroke="#60A5FA" strokeWidth={10} fill="none" />
        <ellipse cx={820} cy={1250} rx={200} ry={160} fill="#60A5FA" opacity={0.8} />
        <path d="M-100,1060 Q-20,760 140,700 Q200,690 220,760 Q160,860 200,920" fill={SKIN} stroke={INK} strokeWidth={8} />
        {Array.from({length: 14}, (_, i) => {
          const u = (T * 0.3 + i / 14) % 1;
          return <circle key={i} cx={540 + Math.sin(u * 7 + i) * 220} cy={900 - u * 600} r={40 + u * 80} fill="#A3E635" opacity={Math.sin(u * Math.PI) * 0.22} />;
        })}
        <Bau x={540} y={800} s={1.5} t={T} mood={laugh ? 'laugh' : 'smirk'} sit />
      </Cam>
      <Pop t={T} at={K.tiga - 0.1} until={K.peluh - 0.1} x={540} y={460}>
        <Label text="MINYAK WANGI × 3" bg="#FBCFE8" size={42} />
      </Pop>
      <Pop t={T} at={K.peluh - 0.1} x={540} y={460}>
        <Label text="PELUH = MENU TENGAH HARI" bg="#D9F99D" size={38} />
      </Pop>
    </Svg>
  );
};
// 4: bathroom cutaway tip — towel dries the underarm, checks pop, Si Bau shrinks
const S4: React.FC<SP> = ({t, T}) => {
  const rub = Math.sin(T * 12) * 30 * (T > K.lap - 0.2 && T < K.lembap ? 1 : 0);
  const dry = ease((T - K.kering) / 0.8);
  const zk = eio((T - K.lap + 0.3) / 0.6) * (1 - eio((T - K.lembap + 0.3) / 0.7));
  return (
    <Svg>
      <Cam z={1 + 1.0 * zk} cx={lerp(540, 650, zk)} cy={lerp(960, 1140, zk)}>
      <Bathroom t={T} />
      <g transform="translate(0,40)">
        <Syafiq x={470} y={880} s={1.1} t={T} face="neutral" pose="proud" />
        {/* bath towel over the raised arm's pit */}
        <g transform={`translate(${640 + rub},${1120 + rub * 0.3}) rotate(-20)`}>
          <rect x={-90} y={-60} width={180} height={120} rx={20} fill="#F9A8D4" stroke={INK} strokeWidth={5} />
          <path d="M-90,-20 L90,-20 M-90,20 L90,20" stroke="#EC4899" strokeWidth={5} />
        </g>
        {/* water droplets fly off while drying */}
        {T > K.lap &&
          T < K.lembap &&
          Array.from({length: 8}, (_, i) => {
            const u = (T * 1.4 + i / 8) % 1;
            return <path key={i} d="M0,-14 q12,16 0,26 q-12,-10 0,-26 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth={2} transform={`translate(${640 + Math.cos(i) * u * 240},${1100 - u * 200 + Math.sin(i) * 60})`} opacity={1 - u} />;
          })}
      </g>
      <g transform={`translate(880,1120) scale(${lerp(0.9, 0.35, dry)})`} opacity={1 - dry * 0.5}>
        <Bau x={0} y={0} t={T} mood={dry > 0.3 ? 'shock' : 'smirk'} />
      </g>
      </Cam>
      <Pop t={T} at={K.lap - 0.1} x={540} y={420}>
        <Label text="LAP KERING LEPAS MANDI" bg="#fff" size={44} />
      </Pop>
      <Pop t={T} at={K.kering} x={960} y={560}>
        <Check />
      </Pop>
      <Pop t={T} at={K.lembap - 0.1} x={540} y={560}>
        <Label text="LEMBAP = BAU CEPAT NAIK" bg="#FEF08A" size={34} />
      </Pop>
    </Svg>
  );
};
// 5: old deodorant spray → sting face, holds underarm; odour waves return
const S5: React.FC<SP> = ({t, T}) => {
  const spraying = T > K.sembur - 0.1 && T < K.sembur + 1.2;
  const sting = T > c('kejap', 4) - 0.1;
  return (
    <Svg>
      <rect width={W} height={H} fill="#FEF3C7" />
      <g transform={`translate(540,900) rotate(${T * 4})`} opacity={0.5}>
        {Array.from({length: 12}, (_, i) => (
          <path key={i} d="M0,0 L-90,-1300 L90,-1300 Z" fill="#FDE68A" transform={`rotate(${i * 30})`} />
        ))}
      </g>
      <g transform={sting ? `translate(${Math.sin(T * 60) * (T < c('kejap', 4) + 0.6 ? 8 : 0)},0)` : undefined}>
        <Syafiq x={520} y={880} s={1.15} t={T} face={sting ? 'wince' : 'frown'} pose={sting ? 'wince' : 'spray'} />
      </g>
      {spraying &&
        Array.from({length: 18}, (_, i) => {
          const u = ((T - K.sembur) * 2.5 + i / 18) % 1;
          return <circle key={i} cx={640 + u * 110 + Math.sin(i * 3) * 18} cy={1080 - u * 40 + Math.cos(i) * 30} r={6 + u * 14} fill="#E5E7EB" stroke="#9CA3AF" strokeWidth={2} opacity={1 - u} />;
        })}
      {sting && (
        <g>
          {[0, 1, 2].map((i) => (
            <path key={i} d="M0,0 l20,-40 l10,30 l20,-30" stroke="#EF4444" strokeWidth={8} fill="none" strokeLinejoin="round" transform={`translate(${740 + i * 50},${1060 - i * 40})`} opacity={0.6 + 0.4 * Math.sin(T * 10 + i)} />
          ))}
        </g>
      )}
      {T > K.balik - 0.3 && (
        <>
          <StinkWaves x={700} y={1100} t={T} n={5} />
          <g transform={`translate(${lerp(1200, 880, ease((T - K.balik + 0.3) / 0.5))},1280)`}>
            <Bau x={0} y={0} s={0.8} t={T} mood="laugh" />
          </g>
        </>
      )}
      <Pop t={T} at={c('deodorant', 4) - 0.1} x={260} y={560} rot={-6}>
        <Label text="DEODORANT BIASA" bg="#E5E7EB" size={34} />
      </Pop>
      <Pop t={T} at={c('pedih', 4) - 0.1} x={540} y={420}>
        <Label text="PEDIH + BAU BALIK" bg="#FECACA" fg="#991B1B" size={48} />
      </Pop>
    </Svg>
  );
};
// 6: real BE'VIA Original 100ml hero with 3 leader labels
const S6: React.FC<SP> = ({t, T}) => {
  const drop = ease((t - 0.1) / 0.6);
  const land = t > 0.7 ? Math.max(0, Math.sin((t - 0.7) * 16) * 14 * Math.exp(-(t - 0.7) * 5)) : 0;
  const by = lerp(200, 960, drop) - land;
  const labels: [number, string, number, number, number, number][] = [
    [K.swiss, 'SWISS BASED', 250, 640, 480, 760],
    [K.natural, 'NATURAL EXTRACT', 840, 880, 600, 960],
    [K.tanpa, 'ALCOHOL FREE · GENTLE ON SKIN', 540, 1330, 540, 1180],
  ];
  return (
    <Svg>
      <Studio t={T} />
      {Array.from({length: 10}, (_, i) => {
        const ph = (T * 0.8 + i * 0.37) % 1;
        return <Sparkle key={i} x={200 + ((i * 197) % 700)} y={500 + ((i * 131) % 700)} s={0.6 + Math.sin(ph * Math.PI)} o={Math.sin(ph * Math.PI) * drop} />;
      })}
      <Bottle k="original" x={540} y={by} h={640} />
      {labels.map(([at, txt, lx, ly, px, py], i) =>
        T > at - 0.1 ? (
          <g key={i}>
            <line x1={px} y1={py} x2={lerp(px, lx, ease((T - at + 0.1) / 0.3))} y2={lerp(py, ly, ease((T - at + 0.1) / 0.3))} stroke={INK} strokeWidth={6} />
            <circle cx={px} cy={py} r={10} fill={YEL} stroke={INK} strokeWidth={4} />
          </g>
        ) : null,
      )}
      {labels.map(([at, txt, lx, ly], i) => (
        <Pop key={i} t={T} at={at - 0.1} x={lx} y={ly}>
          <Label text={txt} bg={i === 2 ? '#BBF7D0' : '#fff'} size={i === 2 ? 34 : 38} />
        </Pop>
      ))}
      <Pop t={T} at={ls(5) + 0.4} x={540} y={420}>
        <Label text="BE'VIA NATURAL DEODORANT 100ML" bg={YEL} size={34} />
      </Pop>
    </Svg>
  );
};
// 7a: five real bottles pop on each name
const S7: React.FC<SP> = ({t, T}) => (
  <Svg>
    <Studio t={T} />
    {VAR.map(([k, name], i) => {
      const at = K.names[i];
      const kk = clamp(back((T - at + 0.1) / 0.3), 0, 1.2);
      const x = 540 + (i - 2) * 200;
      const act = T >= at && (i === 4 || T < K.names[i + 1]);
      return (
        <g key={k} opacity={T > at - 0.1 ? 1 : 0.18}>
          <g transform={`translate(${x},960) scale(${T > at - 0.1 ? kk * (act ? 1.08 : 1) : 1}) translate(${-x},-960)`}>
            <Bottle k={k} x={x} y={960} h={520} />
          </g>
          <text x={x} y={1280} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={27} fill={act ? '#0A7A4A' : INK} opacity={T > at - 0.1 ? 1 : 0}>
            {name}
          </text>
        </g>
      );
    })}
    <Pop t={T} at={ls(6)} x={540} y={430}>
      <Label text="5 BAU IKUT MOOD" bg={YEL} size={48} />
    </Pop>
  </Svg>
);
// 7b: back in the lift — confident arm up, everyone smiles, sparkles
const S7b: React.FC<SP> = ({t, T}) => (
  <Svg>
    <Lift t={T} floor="3" warm={1}>
      {PAX.map((p, i) => (
        <Pax key={i} x={p.x} y={880} s={0.95} t={T} shirt={p.shirt} hair={p.hair} tudung={p.tudung} happy />
      ))}
      <Makcik x={770} y={980} s={0.9} t={T} face="happy" />
      <Syafiq x={420} y={940} s={1.05} t={T} face="grin" pose="proud" />
      {Array.from({length: 12}, (_, i) => {
        const ph = (T * 0.9 + i * 0.29) % 1;
        return <Sparkle key={i} x={300 + ((i * 173) % 560)} y={560 + ((i * 97) % 560)} s={0.8 + Math.sin(ph * Math.PI)} o={Math.sin(ph * Math.PI)} />;
      })}
      {Array.from({length: 8}, (_, i) => {
        const u = (T * 0.5 + i / 8) % 1;
        return <path key={i} d={`M${560 + Math.sin(i) * 60},${1120 - u * 260} q16,-16 0,-32 q-16,-16 0,-32`} stroke="#4FD6A0" strokeWidth={7} fill="none" strokeLinecap="round" opacity={Math.sin(u * Math.PI)} />;
      })}
    </Lift>
    <Pop t={T} at={c('yakin', 7) - 0.1} x={540} y={640}>
      <Label text="YAKIN ANGKAT TANGAN ✓" bg="#BBF7D0" size={40} />
    </Pop>
  </Svg>
);
// 8: doors open at floor 2, Si Bau waddles out dragging its bag, sulking; close on the 5-bottle lineup
const S8: React.FC<SP> = ({t, T}) => {
  const door = ease(t / 0.8);
  const lineup = T > K.turun + 0.9;
  if (lineup) {
    const k = ease((T - K.turun - 0.9) / 0.5);
    return (
      <Svg>
        <Studio t={T} />
        {VAR.map(([key], i) => {
          const x = 540 + (i - 2) * 200;
          return (
            <g key={key} transform={`translate(0,${(1 - clamp(back((T - K.turun - 0.9 - i * 0.06) / 0.35), 0, 1.2)) * 120})`} opacity={k}>
              <Bottle k={key} x={x} y={960} h={520} />
            </g>
          );
        })}
        <Pop t={T} at={K.turun + 1.0} x={540} y={430}>
          <Label text="BE'VIA · 5 PILIHAN BAU" bg={YEL} size={46} />
        </Pop>
      </Svg>
    );
  }
  const walk = clamp((t - 0.7) / 4.2);
  return (
    <Svg>
      {/* corridor behind the open doors */}
      <Lift t={T} floor="2" door={door}>
        {PAX.map((p, i) => (
          <Pax key={i} x={p.x} y={880} s={0.95} t={T} shirt={p.shirt} hair={p.hair} tudung={p.tudung} happy />
        ))}
        <Makcik x={770} y={980} s={0.9} t={T} face="happy" />
        <Syafiq x={420} y={940} s={1.05} t={T} face="grin" pose="proud" />
      </Lift>
      {/* doors slide open towards the hall, mascot exits to the right */}
      <g transform={`translate(${lerp(420, 860, walk)},${1290})`}>
        <Bau x={0} y={0} s={1.15} t={T} mood={T > c('kering', 8) ? 'sulk' : 'shock'} bag walk={walk > 0 && walk < 1 ? 1 : 0} />
      </g>
      <Pop t={T} at={c('turun', 8) - 0.1} x={620} y={1060} rot={-4}>
        <Label text="TURUN TINGKAT 2 😤" bg="#fff" size={34} />
      </Pop>
    </Svg>
  );
};

const PLAN: [number, number, React.FC<SP>][] = [
  [0, K.s2, S1],
  [K.s2, K.s3, S2],
  [K.s3, K.s4, S3],
  [K.s4, K.s5, S4],
  [K.s5, K.s6, S5],
  [K.s6, K.s7, S6],
  [K.s7, K.yakin, S7],
  [K.yakin, K.s8, S7b],
  [K.s8, 99, S8],
];

export const Bevia17Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const si = PLAN.findIndex(([a, b]) => t >= a && t < b);
  const since = si >= 0 ? t - PLAN[si][0] : 9;
  const flash = si > 0 && since < 0.15 ? 1 - since / 0.15 : 0;
  return (
    <AbsoluteFill style={{background: '#FEF3C7'}}>
      {PLAN.map(([a, b, Scene], i) => (t >= a && t < b ? <Scene key={i} t={t - a} d={Math.min(b, BEVIA17_S) - a} T={t} /> : null))}
      <Badge t={t} />
      <Captions t={t} />
      <Footer />
      <AbsoluteFill style={{background: '#fff', opacity: flash * 0.6, pointerEvents: 'none'}} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('bevia17/audio.mp3')} />
    </AbsoluteFill>
  );
};
