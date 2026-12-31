// WM Extra Collagen Firming Sleeping Mask — talking-micro-villain-explainer style.
// Own characters: Komo (comedone boss), Konco (sidekick), Dina. Claims only from the user's script / box label.
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Figurine3D, Mood3, PoreWorld3D} from './s3/Komo3D';
import captions from './captions-wm.json';
import {Handle3} from './s3/ui3';

export const WM_S = 64.5;
const W = 1080;
const H = 1920;
const SANS = 'Poppins';
const SERIF = 'DM Serif Display';
const YEL = '#FFD23F';
const INK = '#2B1D18';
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
type Cap = {text: string; start: number; end: number; seg: number; spk: string; key: boolean};
const CAPS = captions as Cap[];
const ss = (seg: number) => CAPS.find((w) => w.seg === seg)!.start;
const se = (seg: number) => [...CAPS].reverse().find((w) => w.seg === seg)!.end;
const c = (txt: string, seg: number, n = 0) => CAPS.filter((w) => w.seg === seg && w.text.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(txt))[n]?.start ?? ss(seg);
// is speaker currently talking (for mouth flap)
const talking = (t: number, spk: string) => CAPS.some((w) => w.spk === spk && t >= w.start && t < w.end + 0.05);

const K = {
  mirror: ss(1) - 0.1,
  strip: ss(2) - 0.1,
  scrub: ss(3) - 0.1,
  ice: ss(4) - 0.1,
  night: ss(7) - 0.1,
  prod: c('so', 7) - 0.15,
  gel: ss(8) - 0.1,
  panic: ss(10) - 0.1,
  mech: ss(11) - 0.1,
  box: c('kotak', 11) - 0.1,
  honest: ss(12) - 0.1,
  steps: ss(13) - 0.1,
  cta: ss(14) - 0.1,
  sting: ss(15) - 0.35,
};

/* ---------------- defs ---------------- */
const Defs: React.FC = () => (
  <defs>
    <linearGradient id="komo" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stopColor="#FBEFC8" />
      <stop offset="0.6" stopColor="#EED79E" />
      <stop offset="1" stopColor="#C9A66A" />
    </linearGradient>
    <linearGradient id="derm" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#EFA7A6" />
      <stop offset="1" stopColor="#D9767F" />
    </linearGradient>
    <linearGradient id="pore" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stopColor="#7E2E3A" />
      <stop offset="0.2" stopColor="#A94753" />
      <stop offset="0.8" stopColor="#A94753" />
      <stop offset="1" stopColor="#7E2E3A" />
    </linearGradient>
    <linearGradient id="dayroom" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#D9B77E" />
      <stop offset="1" stopColor="#B88A55" />
    </linearGradient>
    <linearGradient id="nightroom" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#0B1A3D" />
      <stop offset="1" stopColor="#1E3A8A" />
    </linearGradient>
    <linearGradient id="gel" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#FFF6DA" stopOpacity="0.95" />
      <stop offset="1" stopColor="#F6D58E" stopOpacity="0.55" />
    </linearGradient>
    <linearGradient id="hand" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stopColor="#C98C66" />
      <stop offset="0.5" stopColor="#E8B48F" />
      <stop offset="1" stopColor="#C98C66" />
    </linearGradient>
    <radialGradient id="lamp" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#FFD58A" stopOpacity="0.9" />
      <stop offset="1" stopColor="#FFD58A" stopOpacity="0" />
    </radialGradient>
    <filter id="blur8">
      <feGaussianBlur stdDeviation="8" />
    </filter>
    <filter id="blur3">
      <feGaussianBlur stdDeviation="3" />
    </filter>
    <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#000" floodOpacity="0.45" />
    </filter>
    {/* procedural noise grain */}
    <filter id="noise" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="3" />
      <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.12  0 0 0 0 0.12  0 0 0 -1.4 0.95" />
    </filter>
    {/* wood normal-map lighting */}
    <filter id="woodgrain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.003 0.09" numOctaves="3" seed="7" result="n" />
      <feDiffuseLighting in="n" surfaceScale="6" lightingColor="#FFE2B8" result="l">
        <feDistantLight azimuth="200" elevation="38" />
      </feDiffuseLighting>
      <feComposite in="l" in2="SourceGraphic" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" />
    </filter>
    {/* caustics */}
    <filter id="caustic" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="turbulence" baseFrequency="0.018 0.03" numOctaves="2" seed="11" />
      <feColorMatrix values="0 0 0 0 1  0 0 0 0 0.98  0 0 0 0 0.85  -9 0 0 0 1.2" />
    </filter>
    <filter id="bloom" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="14" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="softshadow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="22" />
    </filter>
    <radialGradient id="sss" cx="0.5" cy="0.6" r="0.55">
      <stop offset="0" stopColor="#FFB36B" stopOpacity="0.55" />
      <stop offset="1" stopColor="#FFB36B" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="rim" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stopColor="#FFF7E0" stopOpacity="0" />
      <stop offset="0.75" stopColor="#FFF7E0" stopOpacity="0" />
      <stop offset="1" stopColor="#FFF7E0" stopOpacity="1" />
    </linearGradient>
    <linearGradient id="ao" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#2A0A10" stopOpacity="0.75" />
      <stop offset="0.25" stopColor="#2A0A10" stopOpacity="0" />
      <stop offset="0.85" stopColor="#2A0A10" stopOpacity="0" />
      <stop offset="1" stopColor="#2A0A10" stopOpacity="0.7" />
    </linearGradient>
    <linearGradient id="reflfade" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
      <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
    </linearGradient>
    <mask id="reflmask" maskContentUnits="objectBoundingBox">
      <rect width="1" height="1" fill="url(#reflfade)" />
    </mask>
    <linearGradient id="fogG" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#9DB4E8" stopOpacity="0" />
      <stop offset="0.6" stopColor="#9DB4E8" stopOpacity="0.22" />
      <stop offset="1" stopColor="#9DB4E8" stopOpacity="0" />
    </linearGradient>
    <clipPath id="sachetBody">
      <rect x={-260} y={-345} width={520} height={820} />
    </clipPath>
    <clipPath id="sachetTop">
      <rect x={-260} y={-470} width={520} height={126} />
    </clipPath>
    <clipPath id="circ">
      <circle cx={0} cy={0} r={150} />
    </clipPath>
  </defs>
);
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    {children}
  </svg>
);
const Cam: React.FC<{z?: number; cx?: number; cy?: number; x?: number; y?: number; children: React.ReactNode}> = ({z = 1, cx = 540, cy = 960, x = 0, y = 0, children}) => (
  <g transform={`translate(${cx + x},${cy + y}) scale(${z}) translate(${-cx},${-cy})`}>{children}</g>
);
const Pill: React.FC<{text: string; bg?: string; fg?: string; size?: number}> = ({text, bg = '#fff', fg = '#1F2937', size = 30}) => {
  const w = text.length * size * 0.66 + 50;
  return (
    <g filter="url(#shadow)">
      <rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.9} rx={size * 0.95} fill={bg} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={size} fill={fg} letterSpacing={1}>
        {text}
      </text>
    </g>
  );
};
const Pop: React.FC<{t: number; at: number; until?: number; x: number; y: number; children: React.ReactNode}> = ({t, at, until = 999, x, y, children}) => {
  if (t < at || t > until) return null;
  return <g transform={`translate(${x},${y}) scale(${back((t - at) / 0.28)})`}>{children}</g>;
};

/* ---------------- room backdrop (blurred bathroom / bedroom) ---------------- */
const Room: React.FC<{night: number; t: number}> = ({night, t}) => (
  <g>
    <rect width={W} height={700} fill="url(#dayroom)" />
    <g filter="url(#blur8)">
      <rect x={300} y={40} width={480} height={560} fill="#F6E3B4" />
      {Array.from({length: 14}, (_, i) => (
        <rect key={i} x={300} y={60 + i * 40} width={480} height={18} fill="#9B6A3C" opacity={0.7} />
      ))}
      <rect x={40} y={120} width={160} height={500} fill="#8A5A33" opacity={0.6} />
      <rect x={880} y={160} width={160} height={460} fill="#8A5A33" opacity={0.6} />
    </g>
    {/* day light shafts through the blinds (volumetric) */}
    <path d="M300,60 L780,60 L1000,700 L420,700 Z" fill="#FFF1C9" opacity={0.18 * (1 - night)} filter="url(#blur8)" />
    <rect width={W} height={700} fill="url(#nightroom)" opacity={night * 0.92} />
    {night > 0 && (
      <g opacity={night}>
        <circle cx={140} cy={430} r={160} fill="url(#lamp)" />
        <circle cx={140} cy={430} r={60} fill="#FFC86B" opacity={0.85} filter="url(#bloom)" />
        <rect x={-100} y={380 + Math.sin(t * 0.5) * 30} width={1300} height={260} fill="url(#fogG)" />
        {[0, 1, 2].map((i) => {
          const u = (t * 0.25 + i / 3) % 1;
          return (
            <text key={i} x={820 + i * 50} y={420 - u * 200} fontFamily={SANS} fontWeight={800} fontSize={40 + i * 10} fill="#BFDBFE" opacity={Math.sin(u * Math.PI)}>
              Z
            </text>
          );
        })}
      </g>
    )}
  </g>
);

/* ---------------- skin cross-section ---------------- */
const SURF = 700;
type Act = 'none' | 'picit' | 'strip' | 'scrub' | 'ice' | 'gel';
const Skin: React.FC<{t: number; T: number; act: Act; k?: number; night: number; red?: number; frost?: number; gel?: number; children?: React.ReactNode}> = ({t, T, night, red = 0, frost = 0, gel = 0, children}) => {
  const surf = (x: number) => SURF + Math.sin(x / 90) * 10;
  const top = `M0,${surf(0)} ` + Array.from({length: 28}, (_, i) => `L${i * 40},${surf(i * 40)}`).join(' ') + ` L1080,${surf(1080)} L1080,1920 L0,1920 Z`;
  return (
    <g>
      <path d={top} fill="url(#derm)" />
      {/* collagen fibres */}
      {Array.from({length: 14}, (_, i) => (
        <path key={i} d={`M-20,${1000 + i * 38} q270,${-30 + (i % 3) * 20} 560,0 t560,0`} stroke="#F7C1C3" strokeWidth={4} fill="none" opacity={0.35} />
      ))}
      {/* fat globules */}
      {Array.from({length: 22}, (_, i) => (
        <circle key={i} cx={(i * 97) % 1100} cy={1560 + ((i * 53) % 300)} r={42 + (i % 4) * 10} fill="#F3C65A" stroke="#D89C2E" strokeWidth={4} opacity={0.95} />
      ))}
      <path d={`M-20,1480 q200,40 400,0 t400,0 t400,0`} stroke="#5B6CD6" strokeWidth={10} fill="none" opacity={0.7} />
      <path d={`M-20,1520 q240,-30 480,0 t480,0 t480,0`} stroke="#D83A4A" strokeWidth={10} fill="none" opacity={0.7} />
      {/* epidermis band */}
      <path d={top} fill="#F6C4B3" transform="translate(0,0)" clipPath="" opacity={0} />
      <path d={`M0,${surf(0)} ` + Array.from({length: 28}, (_, i) => `L${i * 40},${surf(i * 40)}`).join(' ') + ` L1080,${surf(1080) + 110} ` + Array.from({length: 28}, (_, i) => `L${1080 - i * 40},${surf(1080 - i * 40) + 110}`).join(' ') + ' Z'} fill="#F6C4B3" />
      {Array.from({length: 26}, (_, i) => (
        <path key={i} d={`M${i * 42},${surf(i * 42) + 40} q20,-14 40,0`} stroke="#E3A395" strokeWidth={3} fill="none" />
      ))}
      <path d={`M0,${surf(0)} ` + Array.from({length: 28}, (_, i) => `L${i * 40},${surf(i * 40)}`).join(' ')} stroke="#FFF1EA" strokeWidth={14} fill="none" />
      {red > 0 && <path d={`M0,${surf(0) - 4} ` + Array.from({length: 28}, (_, i) => `L${i * 40},${surf(i * 40) - 4}`).join(' ') + ` L1080,${surf(1080) + 60} L0,${surf(0) + 60} Z`} fill="#E0313F" opacity={0.55 * red} />}
      {frost > 0 && <path d={`M0,${surf(0) - 4} ` + Array.from({length: 28}, (_, i) => `L${i * 40},${surf(i * 40) - 4}`).join(' ') + ` L1080,${surf(1080) + 80} L0,${surf(0) + 80} Z`} fill="#DBEAFE" opacity={0.75 * frost} />}
      {/* pores */}
      {[[200, 150, 0], [540, 300, 1], [880, 150, 0], [40, 90, 0], [1040, 90, 0]].map(([x, w, main], i) => (
        <g key={i}>
          <path d={`M${x - w / 2 - 20},${SURF - 6} Q${x - w / 2},${SURF + 30} ${x - w / 2},${SURF + 80} L${x - w / 2 + 10},${main ? 1380 : 1180} Q${x},${main ? 1440 : 1240} ${x + w / 2 - 10},${main ? 1380 : 1180} L${x + w / 2},${SURF + 80} Q${x + w / 2},${SURF + 30} ${x + w / 2 + 20},${SURF - 6} Z`} fill="url(#pore)" stroke="#6B2230" strokeWidth={4} />
        </g>
      ))}
      {/* ambient occlusion inside pores */}
      {[[200, 150, 0], [540, 300, 1], [880, 150, 0]].map(([x, w, main], i) => (
        <rect key={i} x={x - w / 2} y={SURF + 10} width={w} height={(main ? 1440 : 1240) - SURF - 10} fill="url(#ao)" />
      ))}
      {/* subsurface scattering: warm light under the epidermis */}
      <path d={`M0,${surf(0) + 20} ` + Array.from({length: 28}, (_, i) => `L${i * 40},${surf(i * 40) + 20}`).join(' ')} stroke="#FF6F6F" strokeWidth={34} fill="none" opacity={0.35} filter="url(#blur8)" />
      {/* procedural noise on skin */}
      <rect x={0} y={SURF - 20} width={W} height={H - SURF + 20} filter="url(#noise)" opacity={0.55} style={{mixBlendMode: 'multiply'}} />
      {children}
      {gel > 0 && (
        <g opacity={clamp(gel)}>
          <path d={`M0,${surf(0) - 40 * gel} ` + Array.from({length: 28}, (_, i) => `L${i * 40},${surf(i * 40) - 34 * gel + Math.sin(i + T * 2) * 4}`).join(' ') + ` L1080,${surf(1080) + 6} L0,${surf(0) + 6} Z`} fill="url(#gel)" />
          <path d={`M0,${surf(0) - 40 * gel} ` + Array.from({length: 28}, (_, i) => `L${i * 40},${surf(i * 40) - 34 * gel + Math.sin(i + T * 2) * 4}`).join(' ')} stroke="#FFFBEB" strokeWidth={6} fill="none" opacity={0.9} />
          {/* wet = low roughness: sharp moving specular glints */}
          {[0, 1, 2].map((j) => {
            const x0 = ((T * 140 + j * 380) % 1300) - 110;
            return <ellipse key={j} cx={x0} cy={surf(x0) - 30 * gel} rx={70} ry={7} fill="#fff" opacity={0.85 * gel} />;
          })}
          {/* caustic light dancing through the gel */}
          <g transform={`translate(${-60 + Math.sin(T * 0.7) * 40},${Math.cos(T * 0.9) * 20})`} opacity={0.45 * gel} style={{mixBlendMode: 'screen'}}>
            <rect x={0} y={SURF - 30} width={W + 120} height={160} filter="url(#caustic)" />
          </g>
        </g>
      )}
      <rect width={W} height={H} fill="#1E3A8A" opacity={night * 0.28} style={{mixBlendMode: 'multiply'}} />
    </g>
  );
};

/* ---------------- characters ---------------- */
type Mood = 'cocky' | 'smug' | 'laugh' | 'curious' | 'surprised' | 'panic' | 'calm' | 'sleep' | 'sad' | 'shiver' | 'tease';
const Face: React.FC<{mood: Mood; talk: boolean; T: number; s?: number}> = ({mood, talk, T}) => {
  const open = talk ? 0.35 + 0.65 * Math.abs(Math.sin(T * 16)) : 0;
  const eyeR = mood === 'surprised' || mood === 'panic' ? 30 : 24;
  const closed = mood === 'sleep';
  const happyEye = mood === 'laugh' || mood === 'tease';
  return (
    <g>
      {/* eyes */}
      {[-52, 52].map((ex, i) =>
        closed ? (
          <path key={i} d={`M${ex - 24},6 q24,16 48,0`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
        ) : happyEye ? (
          <path key={i} d={`M${ex - 24},10 q24,-26 48,0`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
        ) : (
          <g key={i}>
            <ellipse cx={ex} cy={0} rx={eyeR - 4} ry={eyeR} fill="#fff" stroke={INK} strokeWidth={5} />
            <circle cx={ex + (mood === 'smug' || mood === 'cocky' ? 6 : 0)} cy={mood === 'sad' ? 8 : 4} r={mood === 'panic' ? 8 : 12} fill={INK} />
            <circle cx={ex + 4} cy={-4} r={4} fill="#fff" />
            {(mood === 'smug' || mood === 'cocky' || mood === 'calm') && <path d={`M${ex - 28},-6 L${ex + 28},-6 L${ex + 28},-30 L${ex - 28},-30 Z`} fill="#EED79E" />}
            {(mood === 'smug' || mood === 'cocky' || mood === 'calm') && <line x1={ex - 26} y1={-6} x2={ex + 26} y2={-6} stroke={INK} strokeWidth={5} />}
          </g>
        ),
      )}
      {/* brows */}
      {mood === 'cocky' || mood === 'smug' ? (
        <path d="M-80,-44 L-26,-34 M80,-50 L26,-34" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      ) : mood === 'sad' || mood === 'panic' || mood === 'shiver' ? (
        <path d="M-80,-34 L-26,-50 M80,-34 L26,-50" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      ) : mood === 'surprised' || mood === 'curious' ? (
        <path d="M-78,-54 Q-52,-70 -26,-54 M78,-58 Q52,-74 26,-58" stroke={INK} strokeWidth={10} strokeLinecap="round" fill="none" />
      ) : (
        <path d="M-78,-44 L-26,-44 M78,-44 L26,-44" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      )}
      {/* mouth */}
      {mood === 'laugh' || mood === 'tease' ? (
        <path d={`M-50,50 Q0,${110 + open * 20} 50,50 Z`} fill="#7A2532" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      ) : mood === 'panic' || mood === 'surprised' ? (
        <ellipse cx={0} cy={66} rx={22 + open * 6} ry={18 + open * 16} fill="#7A2532" stroke={INK} strokeWidth={6} />
      ) : mood === 'sad' ? (
        <path d={`M-36,${74 - open * 6} Q0,${44 - open * 10} 36,${74 - open * 6}`} stroke={INK} strokeWidth={7} fill={open > 0.3 ? '#7A2532' : 'none'} strokeLinecap="round" />
      ) : mood === 'shiver' ? (
        <g>
          <rect x={-40} y={52} width={80} height={26} rx={6} fill="#fff" stroke={INK} strokeWidth={5} />
          {[-20, 0, 20].map((x) => (
            <line key={x} x1={x} y1={52} x2={x} y2={78} stroke={INK} strokeWidth={4} />
          ))}
        </g>
      ) : mood === 'sleep' ? (
        <ellipse cx={0} cy={60} rx={10} ry={8} fill="#7A2532" />
      ) : open > 0.1 ? (
        <path d={`M-44,54 Q0,${60 + open * 46} 44,54 Q0,60 -44,54 Z`} fill="#7A2532" stroke={INK} strokeWidth={6} />
      ) : (
        <path d="M-44,58 Q10,84 46,46" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
      )}
      {mood === 'panic' &&
        [0, 1].map((i) => <path key={i} d={`M${100 + i * 16},${-40 + ((T * 120 + i * 50) % 100)} q12,18 0,28 q-12,-10 0,-28 Z`} fill="#7DD3FC" stroke="#0369A1" strokeWidth={3} />)}
    </g>
  );
};
const NightCap: React.FC<{w: number}> = ({w}) => (
  <g>
    <path d={`M${-w / 2 - 10},0 Q0,-30 ${w / 2 + 10},0 L${w / 2 - 10},-40 Q${w * 0.2},-${w * 0.9} ${w * 0.75},-${w * 0.55} Q${w * 0.1},-${w * 0.6} ${-w / 2 + 10},-40 Z`} fill="#3B82F6" stroke={INK} strokeWidth={5} />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${-w / 2 + 20 + i * 40},-${30 + i * 26} L${w / 2 - 30 - i * 10},-${30 + i * 26}`} stroke="#fff" strokeWidth={14} opacity={0.9} />
    ))}
    <circle cx={w * 0.78} cy={-w * 0.55} r={26} fill="#fff" stroke={INK} strokeWidth={5} />
    <rect x={-w / 2 - 14} y={-14} width={w + 28} height={26} rx={12} fill="#fff" stroke={INK} strokeWidth={5} />
  </g>
);
// plug-shaped comedone character
const Plug: React.FC<{x: number; y: number; w: number; h: number; mood: Mood; talk: boolean; T: number; cap?: boolean; shake?: number; blue?: number; arms?: 'grip' | 'up' | 'none'}> = ({x, y, w, h, mood, talk, T, cap, shake = 0, blue = 0, arms = 'grip'}) => {
  const sx = shake ? Math.sin(T * 70) * shake : 0;
  const bob = Math.sin(T * 3) * 4 + (talk ? Math.abs(Math.sin(T * 8)) * -6 : 0);
  return (
    <g transform={`translate(${x + sx},${y + bob})`}>
      {arms === 'grip' && (
        <g stroke="#8B5A2B" strokeWidth={12} strokeLinecap="round" fill="none">
          <path d={`M${-w / 2 + 10},${h * 0.45} l-40,-30 l-14,-30`} />
          <path d={`M${w / 2 - 10},${h * 0.45} l40,-30 l14,-30`} />
        </g>
      )}
      {arms === 'up' && (
        <g stroke="#8B5A2B" strokeWidth={12} strokeLinecap="round" fill="none">
          <path d={`M${-w / 2 + 10},${h * 0.4} l-50,-60 l-10,-50`} />
          <path d={`M${w / 2 - 10},${h * 0.4} l50,-60 l10,-50`} />
        </g>
      )}
      <path d={`M${-w / 2},${h * 0.1} Q${-w / 2},${-h * 0.02} 0,${-h * 0.02} Q${w / 2},${-h * 0.02} ${w / 2},${h * 0.1} L${w / 2 - 8},${h * 0.92} Q0,${h * 1.04} ${-w / 2 + 8},${h * 0.92} Z`} fill="url(#komo)" stroke="#A07A40" strokeWidth={5} />
      {/* soft directional shadow on pore wall (light from top-left) */}
      <path d={`M${-w / 2},${h * 0.1} Q0,${-h * 0.02} ${w / 2},${h * 0.1} L${w / 2 - 8},${h * 0.92} Q0,${h * 1.04} ${-w / 2 + 8},${h * 0.92} Z`} fill="#2A0A10" opacity={0.35} transform={`translate(${w * 0.08},${h * 0.03})`} filter="url(#blur8)" />
      {/* lumpy sebum texture */}
      {Array.from({length: Math.round((w * h) / 2600)}, (_, i) => (
        <circle key={i} cx={-w / 2 + 20 + ((i * 53) % (w - 40))} cy={h * 0.42 + ((i * 37) % (h * 0.5))} r={9 + (i % 3) * 4} fill="#F7E6B8" stroke="#D9BC80" strokeWidth={3} />
      ))}
      {/* oxidised dark tip (reads like hair) */}
      <path d={`M${-w / 2 - 4},${h * 0.12} Q${-w / 2},${-h * 0.06} 0,${-h * 0.07} Q${w / 2},${-h * 0.06} ${w / 2 + 4},${h * 0.12} Q${w * 0.3},${h * 0.06} ${w * 0.1},${h * 0.1} Q${-w * 0.2},${h * 0.04} ${-w / 2 - 4},${h * 0.12} Z`} fill="#3A2A22" />
      {/* subsurface scattering: light glowing through the sebum */}
      <ellipse cx={0} cy={h * 0.6} rx={w * 0.45} ry={h * 0.35} fill="url(#sss)" style={{mixBlendMode: 'screen'}} />
      {/* fresnel rim light */}
      <path d={`M${-w / 2},${h * 0.1} Q${-w / 2},${-h * 0.02} 0,${-h * 0.02} Q${w / 2},${-h * 0.02} ${w / 2},${h * 0.1} L${w / 2 - 8},${h * 0.92} Q0,${h * 1.04} ${-w / 2 + 8},${h * 0.92} Z`} fill="none" stroke="url(#rim)" strokeWidth={9} opacity={0.85} />
      <g transform={`translate(0,${h * 0.28}) scale(${w / 300})`}>
        <Face mood={mood} talk={talk} T={T} />
      </g>
      {blue > 0 && <path d={`M${-w / 2},${h * 0.1} Q0,${-h * 0.05} ${w / 2},${h * 0.1} L${w / 2 - 8},${h * 0.92} Q0,${h * 1.04} ${-w / 2 + 8},${h * 0.92} Z`} fill="#93C5FD" opacity={0.4 * blue} />}
      {cap && (
        <g transform={`translate(0,${-h * 0.02})`}>
          <NightCap w={w * 0.9} />
        </g>
      )}
    </g>
  );
};
// cast placed in the skin
const Cast: React.FC<{T: number; komo: Mood; konco?: Mood; cap?: boolean; shake?: number; blue?: number; komoArms?: 'grip' | 'up'}> = ({T, komo, konco = 'laugh', cap, shake = 0, blue = 0, komoArms = 'grip'}) => (
  <g>
    <Plug x={200} y={SURF + 60} w={124} h={330} mood={konco} talk={talking(T, 'C')} T={T + 0.7} cap={cap} shake={shake} blue={blue} />
    <Plug x={880} y={SURF + 60} w={124} h={330} mood={konco} talk={talking(T, 'C')} T={T + 1.3} cap={cap} shake={shake} blue={blue} />
    <Plug x={540} y={SURF + 40} w={270} h={600} mood={komo} talk={talking(T, 'K')} T={T} cap={cap} arms={komoArms} blue={blue * 0.4} />
  </g>
);

/* ---------------- hands from top ---------------- */
const Finger: React.FC<{x: number; y: number; r?: number; len?: number}> = ({x, y, r = 0, len = 520}) => (
  <g transform={`translate(${x},${y}) rotate(${r})`}>
    <rect x={-46} y={-len} width={92} height={len} rx={46} fill="url(#hand)" stroke="#9A6544" strokeWidth={3} />
    <path d="M-28,-60 Q0,-80 28,-60 L24,-14 Q0,0 -24,-14 Z" fill="#F4D2C0" stroke="#C99A82" strokeWidth={3} opacity={0.9} transform="scale(1,-1) translate(0,-90)" />
    <path d="M-30,-150 q30,10 60,0 M-30,-170 q30,10 60,0" stroke="#A86F4E" strokeWidth={3} fill="none" opacity={0.6} />
  </g>
);
const Palm: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${r})`}>
    <path d="M-170,-700 L-170,-120 Q-170,0 -60,0 L130,0 Q190,0 190,-80 L190,-700 Z" fill="url(#hand)" stroke="#9A6544" strokeWidth={3} />
    {[-120, -40, 40, 120].map((fx) => (
      <rect key={fx} x={fx - 38} y={-70} width={76} height={110} rx={38} fill="url(#hand)" stroke="#9A6544" strokeWidth={3} />
    ))}
  </g>
);

/* ---------------- HUD ---------------- */
const Headline: React.FC<{text: string; t: number; at: number}> = ({text, t, at}) => {
  const k = back((t - at) / 0.3);
  return (
    <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', transform: `scale(${clamp(k, 0, 1.2)})`, fontFamily: SERIF, fontSize: 120, color: '#fff', textShadow: '0 6px 18px rgba(0,0,0,0.55), 0 0 2px #000'}}>{text}</div>
  );
};
const Footer: React.FC = () => (
  <div style={{position: 'absolute', bottom: 70, width: '100%', textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 24, color: 'rgba(255,255,255,0.85)', textShadow: '0 2px 4px rgba(0,0,0,0.6)'}}>Kosmetik, bukan ubat · Kesan berbeza bagi setiap individu</div>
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
const SPK_COL: Record<string, string> = {K: '#FDE68A', C: '#A7F3D0', N: '#fff'};
const Captions: React.FC<{t: number}> = ({t}) => {
  const i = PHRASES.findIndex((p, k) => t >= p.start - 0.05 && t < Math.min((PHRASES[k + 1]?.start ?? 999) - 0.05, p.end + 0.6));
  if (i < 0) return null;
  const p = PHRASES[i];
  const spk = p.words[0].spk;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1490, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 16px'}}>
      {spk !== 'N' && (
        <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 30, color: '#1F2937', background: SPK_COL[spk], borderRadius: 30, padding: '4px 16px', alignSelf: 'center', marginRight: 6}}>{spk === 'K' ? 'KOMO' : 'KONCO'}</span>
      )}
      {p.words.map((w, k) => (
        <span key={k} style={{fontFamily: SANS, fontWeight: 800, fontSize: 64, color: w.key && t >= w.start - 0.04 ? YEL : '#fff', WebkitTextStroke: '10px rgba(20,12,10,0.85)', paintOrder: 'stroke fill', lineHeight: 1.2}}>
          {w.text}
        </span>
      ))}
    </div>
  );
};

/* ---------------- scenes ---------------- */
type SP = {t: number; T: number};
const SURF3 = 633; // screen y of the 3D skin surface
const mouth = (T: number, spk: string) => (talking(T, spk) ? 0.25 + 0.75 * Math.abs(Math.sin(T * 15)) : 0);
// wrapper: SVG room behind, 3D pore world, SVG overlay on top; CSS zoom keeps overlays aligned
const P3: React.FC<{T: number; night: number; zoom?: number; ox?: number; oy?: number; komo: Mood3; konco: Mood3; cap?: boolean; shake?: number; frost?: number; red?: number; gel?: number; komoArms?: 'grip' | 'up'; pimple?: number; squeeze?: number; children?: React.ReactNode; under?: React.ReactNode}> = (p) => (
  <AbsoluteFill style={{transform: `scale(${p.zoom ?? 1})`, transformOrigin: `${p.ox ?? 540}px ${p.oy ?? 900}px`}}>
    <Svg>
      <Room night={p.night} t={p.T} />
    </Svg>
    <PoreWorld3D T={p.T} night={p.night} komo={p.komo} konco={p.konco} talkK={mouth(p.T, 'K')} talkC={mouth(p.T, 'C')} cap={p.cap} shake={p.shake} frost={p.frost} red={p.red} gel={p.gel} komoArms={p.komoArms} pimple={p.pimple} squeeze={p.squeeze} />
    <Svg>{p.children}</Svg>
  </AbsoluteFill>
);
// real photo hands (tip at bottom)
const FAR = 1165 / 400;
const PAR = 1178 / 438;
const FingerImg: React.FC<{x: number; y: number; r?: number; w?: number; flip?: boolean}> = ({x, y, r = 0, w = 300, flip}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${flip ? -1 : 1},1)`}>
    <ellipse cx={0} cy={6} rx={w * 0.18} ry={10} fill="#000" opacity={0.35} filter="url(#blur8)" />
    <image href={staticFile('wm/finger.png')} x={-w * 0.25} y={-w * FAR + 8} width={w} height={w * FAR} />
  </g>
);
const PalmImg: React.FC<{x: number; y: number; r?: number; w?: number}> = ({x, y, r = 0, w = 460}) => (
  <g transform={`translate(${x},${y}) rotate(${r})`}>
    <ellipse cx={0} cy={6} rx={w * 0.45} ry={14} fill="#000" opacity={0.35} filter="url(#blur8)" />
    <image href={staticFile('wm/palm.png')} x={-w * 0.55} y={-w * PAR + 10} width={w} height={w * PAR} />
  </g>
);
const Photo: React.FC<{file: string; t: number; z0?: number; z1?: number; dur?: number; filter?: string}> = ({file, t, z0 = 1.02, z1 = 1.12, dur = 4, filter}) => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Img src={staticFile(file)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${lerp(z0, z1, t / dur)})`, filter}} />
  </AbsoluteFill>
);
const Picit: React.FC<SP> = ({t, T}) => {
  // fingers come in (0–0.5s), then squeeze the pimple in pulses
  const enter = ease(t / 0.5);
  const press = t > 0.5 ? Math.max(0, Math.sin((t - 0.5) * 5)) : 0;
  const half = 260 * (1 - press * 0.25); // visible half-width of the bump on screen
  const gap = lerp(half + 200, half - 50, enter);
  const bumpTop = SURF3 - (0.85 + press * 0.4) * 192;
  return (
    <P3 T={T} night={0} zoom={lerp(1.12, 1.04, ease(t / 1.2))} oy={640} komo={T > c('tekan', 0) ? 'laugh' : 'cocky'} konco="laugh" red={0.1 + press * 0.25} pimple={1} squeeze={press}>
      <FingerImg x={540 - gap} y={SURF3 - 6} r={-28 + press * 8} flip />
      <FingerImg x={540 + gap} y={SURF3 - 6} r={28 - press * 8} />
      {press > 0.6 &&
        [-1, 1].map((d) => <path key={d} d={`M${540 + d * 70},${bumpTop - 20} l${d * 30},-40 M${540 + d * 110},${bumpTop + 10} l${d * 45},-20`} stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={(press - 0.6) / 0.4} />)}
      <Pop t={T} at={0.6} x={540} y={1330}>
        <Pill text="KOMEDO" bg={YEL} />
      </Pop>
      <Pop t={T} at={0.9} x={850} y={470}>
        <Pill text="BENJOLAN" bg="#FCA5A5" size={26} />
      </Pop>
    </P3>
  );
};
const Mirror: React.FC<SP> = ({t, T}) => {
  const k = back((t - 0.4) / 0.3);
  return (
    <AbsoluteFill>
      <Photo file="wm/dina_mirror.jpg" t={t} />
      <div style={{position: 'absolute', left: 820 - 170, top: 430 - 170, width: 340, height: 340, borderRadius: '50%', overflow: 'hidden', border: '10px solid #fff', boxShadow: '0 12px 30px rgba(0,0,0,0.45)', transform: `scale(${clamp(k, 0, 1.2)})`, background: '#9C3846'}}>
        <PoreWorld3D T={T} night={0} komo="smug" konco="laugh" talkK={0} talkC={0} w={340} h={340} camX={0} camY={1.1} camZ={4.2} look={[0, 0.6, 0]} />
      </div>
      <Svg>
        <g transform={`translate(820,640) scale(${clamp(k, 0, 1.2)})`}>
          <Pill text="KOMO" bg={YEL} size={32} />
        </g>
      </Svg>
    </AbsoluteFill>
  );
};
const Strip: React.FC<SP> = ({t, T}) => {
  const lay = ease(t / 0.6);
  const peel = clamp((T - c('punca', 2) + 0.9) / 1.0);
  const px = 140 + peel * 640;
  return (
    <P3 T={T} night={0} komo={T > c('punca', 2) ? 'laugh' : 'smug'} konco="laugh">
      <g opacity={lay}>
        <rect x={px} y={SURF3 - 26} width={Math.max(0, 940 - px)} height={26} rx={6} fill="#F8FAFC" stroke="#CBD5E1" strokeWidth={3} />
        {peel > 0 && <path d={`M${px},${SURF3 - 24} Q${px - 30},${SURF3 - 200 * peel} ${px + 60},${SURF3 - 380 * peel}`} stroke="#F1F5F9" strokeWidth={26} fill="none" strokeLinecap="round" />}
      </g>
      {peel > 0 && <FingerImg x={px + 60} y={SURF3 - 380 * peel} r={-140} w={260} />}
      {peel <= 0 && lay > 0.5 && <PalmImg x={540} y={SURF3 - 30 + (1 - lay) * -200} r={0} w={420} />}
    </P3>
  );
};
const Scrub: React.FC<SP> = ({t, T}) => {
  const rub = Math.sin(t * 9) * 150;
  const red = clamp((T - c('kulit', 3) + 0.6) / 0.6);
  return (
    <P3 T={T} night={0} komo={T > c('kami', 3, 1) - 0.2 ? 'smug' : 'laugh'} konco="laugh" red={red}>
      {Array.from({length: 46}, (_, i) => (
        <circle key={i} cx={(i * 47 + rub * (i % 2 ? 0.3 : -0.3) + 1080) % 1080} cy={SURF3 - 8 - (i % 3) * 6} r={6 + (i % 3)} fill="#4A2E1A" />
      ))}
      <PalmImg x={560 + rub} y={SURF3 - 4} w={480} />
    </P3>
  );
};
const Ice: React.FC<SP> = ({t, T}) => {
  const press = ease(t / 0.6);
  const frost = clamp(t / 2);
  const shiverOn = T > ss(5) - 0.3 && T < ss(6) + 0.6;
  const z = shiverOn ? lerp(1, 1.8, ease((T - ss(5) + 0.3) / 0.4)) : T > ss(6) ? lerp(1.8, 1, ease((T - ss(6) - 0.6) / 0.5)) : 1;
  return (
    <P3 T={T} night={0} zoom={z} ox={108} oy={760} komo={T > ss(6) ? 'laugh' : 'curious'} konco={shiverOn || T > ss(6) ? 'shiver' : 'curious'} shake={shiverOn ? 4 : 1} frost={frost}>
      <g transform={`translate(560,${lerp(200, SURF3 - 100, press)}) rotate(-6)`}>
        <rect x={-140} y={-110} width={280} height={210} rx={34} fill="#E0F2FE" opacity={0.75} stroke="#fff" strokeWidth={6} />
        <path d="M-110,-80 L-20,-92 L-120,20 Z" fill="#fff" opacity={0.6} />
        <rect x={-120} y={60} width={240} height={30} rx={14} fill="#fff" opacity={0.35} />
        <FingerImg x={-20} y={-96} r={4} w={280} />
      </g>
      {frost > 0.3 &&
        Array.from({length: 8}, (_, i) => <path key={i} d="M0,-14 L0,14 M-12,-7 L12,7 M-12,7 L12,-7" stroke="#fff" strokeWidth={4} transform={`translate(${80 + i * 130},${SURF3 - 20 - (i % 2) * 30})`} opacity={frost} />)}
    </P3>
  );
};
const BOXAR = 1002 / 1494;
const SACAR = 1759 / 856;
const BoxImg: React.FC<{x: number; y: number; w: number; r?: number; refl?: boolean}> = ({x, y, w, r = 0, refl}) => (
  <g transform={`translate(${x},${y}) rotate(${r})`}>
    {refl && (
      <>
        {/* soft directional shadow (lamp at left) */}
        <ellipse cx={w * 0.12} cy={(w * BOXAR) / 2 + 4} rx={w * 0.55} ry={26} fill="#000" opacity={0.55} filter="url(#softshadow)" />
        {/* planar reflection on glossy table */}
        <g mask="url(#reflmask)">
          <image href={staticFile('wm/box.png')} x={-w / 2} y={(w * BOXAR) / 2} width={w} height={w * BOXAR} transform={`scale(1,-1) translate(0,${-w * BOXAR})`} />
        </g>
      </>
    )}
    <image href={staticFile('wm/box.png')} x={-w / 2} y={(-w * BOXAR) / 2} width={w} height={w * BOXAR} filter={refl ? undefined : 'url(#shadow)'} />
  </g>
);
const Sachet: React.FC<{x: number; y: number; h: number; r?: number}> = ({x, y, h, r = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${r})`} filter="url(#shadow)">
    <image href={staticFile('wm/sachet.png')} x={-h / SACAR / 2} y={-h / 2} width={h / SACAR} height={h} />
  </g>
);
const NightTable: React.FC<{T: number}> = ({T}) => (
  <g>
    <rect width={W} height={H} fill="url(#nightroom)" />
    <g filter="url(#blur8)">
      {Array.from({length: 12}, (_, i) => (
        <rect key={i} x={560} y={180 + i * 48} width={460} height={22} fill="#3B5BA9" opacity={0.6} />
      ))}
    </g>
    {/* volumetric fog + lamp light shafts */}
    <path d="M150,700 L-200,1180 L700,1180 Z" fill="#FFD58A" opacity={0.12} filter="url(#blur8)" />
    {[0, 1].map((i) => (
      <rect key={i} x={-200 + ((T * (12 + i * 8) + i * 300) % 400) - 200} y={500 + i * 260} width={1600} height={320} fill="url(#fogG)" />
    ))}
    {/* emissive bloom lamp */}
    <circle cx={150} cy={760} r={300} fill="url(#lamp)" />
    <ellipse cx={150} cy={760} rx={90} ry={120} fill="#FFC86B" opacity={0.9} filter="url(#bloom)" />
    <path d="M-20,1180 L1100,1180 L1100,1920 L-20,1920 Z" fill="#5A3D2E" />
    {/* wood grooves via normal-map lighting */}
    <rect x={-20} y={1180} width={1120} height={740} fill="#C28A62" filter="url(#woodgrain)" opacity={0.55} style={{mixBlendMode: 'multiply'}} />
    <path d="M-20,1180 L1100,1180" stroke="#8A6248" strokeWidth={8} />
    <rect x={-20} y={1180} width={1120} height={740} fill="#1E3A8A" opacity={0.22} />
    <path d="M-20,1180 L600,1180 L-20,1500 Z" fill="#FFD58A" opacity={0.08} />
  </g>
);
const Pivot: React.FC<SP> = ({t, T}) => {
  if (T < K.prod) {
    const wipe = clamp((T - c('so', 7) + 1.0) / 0.7);
    return (
      <AbsoluteFill>
        <Photo file="wm/dina_night.jpg" t={t} z0={1.04} z1={1.16} dur={5} filter={`brightness(${lerp(1.25, 1, wipe)}) saturate(${lerp(0.75, 1, wipe)}) sepia(${lerp(0.35, 0, wipe)})`} />
        <AbsoluteFill style={{background: '#1E3A8A', opacity: wipe * 0.18, mixBlendMode: 'multiply'}} />
        <Svg>
          <Pop t={T} at={c('penat', 7) - 0.05} x={250} y={560}>
            <Pill text="PENAT" bg="#fff" size={30} />
          </Pop>
          <Pop t={T} at={c('kering', 7) - 0.05} x={820} y={520}>
            <Pill text="KERING" bg="#fff" size={30} />
          </Pop>
          <Pop t={T} at={c('tegang', 7) - 0.05} x={800} y={740}>
            <Pill text="TEGANG" bg="#fff" size={30} />
          </Pop>
        </Svg>
      </AbsoluteFill>
    );
  }
  const k = T - K.prod;
  return (
    <Svg>
      <NightTable T={T} />
      <Cam z={lerp(1.15, 1, eio(k / 3))} cy={1000}>
        <BoxImg x={500} y={lerp(1160, 1180 - (760 * BOXAR) / 2, ease(k / 0.8))} w={760} refl={k > 0.6} />
        <Sachet x={880} y={lerp(700, 1020, ease((k - 0.3) / 0.7))} h={540} r={lerp(-30, 12, ease((k - 0.3) / 0.7))} />
      </Cam>
      {Array.from({length: 8}, (_, i) => {
        const ph = (T * 1.1 + i * 0.3) % 1;
        return <path key={i} d="M0,-16 L4,-4 L16,0 L4,4 L0,16 L-4,4 L-16,0 L-4,-4 Z" fill="#FFF3C4" filter="url(#bloom)" opacity={Math.sin(ph * Math.PI)} transform={`translate(${160 + ((i * 131) % 760)},${700 + ((i * 89) % 500)})`} />;
      })}
      <Pop t={T} at={c('wm', 7) - 0.05} x={540} y={520}>
        <Pill text="WM EXTRA COLLAGEN FIRMING SLEEPING MASK" bg="#fff" size={26} />
      </Pop>
    </Svg>
  );
};
const GelFx: React.FC<{T: number; gel: number}> = ({T, gel}) => (
  <g opacity={gel}>
    {[0, 1, 2].map((j) => {
      const x0 = ((T * 140 + j * 380) % 1300) - 110;
      return <ellipse key={j} cx={x0} cy={SURF3 - 36} rx={80} ry={6} fill="#fff" opacity={0.8} />;
    })}
    <g transform={`translate(${-60 + Math.sin(T * 0.7) * 40},${Math.cos(T * 0.9) * 14})`} opacity={0.4} style={{mixBlendMode: 'screen'}}>
      <rect x={0} y={SURF3 - 60} width={W + 120} height={110} filter="url(#caustic)" />
    </g>
  </g>
);
const Gel: React.FC<SP> = ({t, T}) => {
  const gel = ease((T - K.gel) / 1.2);
  const panic = T > K.panic;
  const z = panic ? lerp(1, 1.6, eio((T - K.panic) / 0.35)) : 1;
  const ing = (w: string, seg: number) => T > c(w, seg) - 0.1;
  return (
    <AbsoluteFill>
      <P3 T={T} night={1} zoom={z} oy={760} gel={gel} komo={panic ? 'panic' : T > ss(9) ? 'curious' : 'surprised'} konco={panic ? 'panic' : 'surprised'} komoArms={panic ? 'up' : 'grip'}>
        <GelFx T={T} gel={gel} />
        {ing('gliserin', 9) &&
          Array.from({length: 7}, (_, i) => {
            const u = (T * 0.6 + i / 7) % 1;
            return <path key={i} d="M0,-22 Q16,0 0,14 Q-16,0 0,-22 Z" fill="#7DD3FC" stroke="#0284C7" strokeWidth={3} transform={`translate(${100 + i * 140},${SURF3 - 220 + u * 170}) scale(1.2)`} opacity={Math.sin(u * Math.PI)} />;
          })}
        {ing('kolagen', 9) &&
          Array.from({length: 6}, (_, i) => (
            <path key={i} d={`M-20,${SURF3 - 50 - i * 9} q135,${-24 + Math.sin(T * 2 + i) * 10} 270,0 t270,0 t270,0 t270,0`} stroke="#FDE68A" strokeWidth={5} fill="none" opacity={0.85 * clamp((T - c('kolagen', 9)) / 0.6)} />
          ))}
      </P3>
      <Svg>
        <Pop t={T} at={c('gliserin', 9) - 0.1} x={260} y={400}>
          <Pill text="GLISERIN" bg="#fff" />
        </Pop>
        <Pop t={T} at={c('kolagen', 9) - 0.1} x={780} y={400}>
          <Pill text="KOLAGEN LAUT" bg="#fff" />
        </Pop>
        <Pop t={T} at={c('niacinamide', 9) - 0.1} x={540} y={530}>
          <Pill text="NIACINAMIDE" bg={YEL} size={36} />
        </Pop>
      </Svg>
    </AbsoluteFill>
  );
};
const Mech: React.FC<SP> = ({t, T}) => {
  if (T < K.box) {
    return (
      <AbsoluteFill>
        <P3 T={T} night={1} zoom={1.2} oy={900} komo="smug" konco="curious">
          {Array.from({length: 10}, (_, i) => {
            const u = clamp(t / 2.2 - i * 0.06);
            const oil = i % 2 === 0;
            return oil ? (
              <circle key={i} cx={540 + Math.sin(i * 1.7) * 90} cy={lerp(1400, SURF3 + 120 + i * 26, u)} r={28} fill="#FACC15" stroke="#CA8A04" strokeWidth={4} opacity={0.92} />
            ) : (
              <path key={i} d="M-30,-10 L20,-18 L32,8 L-18,16 Z" fill="#F5F5F4" stroke="#A8A29E" strokeWidth={3} transform={`translate(${540 + Math.cos(i) * 100},${lerp(SURF3 - 200, SURF3 + 60 + i * 22, u)}) rotate(${i * 30})`} />
            );
          })}
        </P3>
        <Svg>
          <Pop t={T} at={c('minyak', 11) - 0.1} x={300} y={400}>
            <Pill text="MINYAK" bg={YEL} />
          </Pop>
          <Pop t={T} at={c('sel', 11) - 0.1} x={780} y={400}>
            <Pill text="+ SEL MATI" bg="#fff" />
          </Pop>
          <Pop t={T} at={c('tersumbat', 11) - 0.1} x={540} y={520}>
            <Pill text="= TERSUMBAT" bg="#FCA5A5" size={36} />
          </Pop>
        </Svg>
      </AbsoluteFill>
    );
  }
  const k = T - K.box;
  // zoom into the "HELPS: ... DRY SKIN, OILY SKIN" line of the real box
  const z = lerp(1, 2.3, eio(k / 0.8));
  return (
    <Svg>
      <NightTable T={T} />
      <Cam z={z} cx={lerp(540, 765, eio(k / 0.8))} cy={lerp(1000, 1177, eio(k / 0.8))} x={lerp(0, -3, eio(k / 0.8))} y={lerp(0, 119, eio(k / 0.8))}>
        <BoxImg x={540} y={1000} w={900} />
      </Cam>
      <rect x={532} y={1250} width={lerp(0, 300, ease((k - 0.9) / 0.6))} height={50} rx={8} fill={YEL} opacity={0.38} />
      <Pop t={T} at={c('kering', 11) - 0.4} x={300} y={560}>
        <Pill text="✔ OILY SKIN" bg="#fff" size={40} />
      </Pop>
      <Pop t={T} at={c('kering', 11) - 0.1} x={760} y={560}>
        <Pill text="✔ DRY SKIN" bg="#fff" size={40} />
      </Pop>
    </Svg>
  );
};
const Honest: React.FC<SP> = ({t, T}) => (
  <AbsoluteFill>
    <P3 T={T} night={1} gel={1} komo="calm" konco="curious">
      <GelFx T={T} gel={1} />
      {Array.from({length: 10}, (_, i) => {
        const ph = (T * 0.8 + i * 0.27) % 1;
        return <path key={i} d="M0,-14 L3,-3 L14,0 L3,3 L0,14 L-3,3 L-14,0 L-3,-3 Z" fill="#FFF7D6" filter="url(#bloom)" opacity={Math.sin(ph * Math.PI)} transform={`translate(${60 + i * 100},${SURF3 - 70 - (i % 3) * 20})`} />;
      })}
    </P3>
    <Svg>
      <Pop t={T} at={c('cabut', 12) - 0.1} x={540} y={400}>
        <Pill text="✘ TAK CABUT KOMO" bg="#fff" size={34} />
      </Pop>
      <Pop t={T} at={c('jaga', 12) - 0.1} x={540} y={520}>
        <Pill text="✔ JAGA KULIT" bg={YEL} size={40} />
      </Pop>
    </Svg>
  </AbsoluteFill>
);
const PINAR = 1;
const Steps: React.FC<SP> = ({t, T}) => {
  const at = [ss(13), c('koyak', 13), c('sapu', 13), c('terus', 13)];
  const i = at.filter((a) => T >= a - 0.1).length - 1;
  const k = T - at[Math.max(0, i)];
  const labels = ['1  CUCI MUKA', '2  KOYAK 1 SACHET', '3  SAPU NIPIS', '4  TERUS TIDUR'];
  const tear = ease((k - 0.25) / 0.35);
  return (
    <AbsoluteFill>
      {i <= 0 && <Photo file="wm/dina_wash.jpg" t={k} z0={1.05} z1={1.12} dur={1.5} />}
      {i === 1 && (
        <Svg>
          <NightTable T={T} />
          <g transform="translate(540,1000) rotate(-6)">
            {/* sachet body (below tear line) */}
            <g clipPath="url(#sachetBody)">
              <image href={staticFile('wm/sachet.png')} x={-438 / 2} y={-450} width={438} height={900} />
            </g>
            {/* torn-off top strip */}
            <g transform={`translate(${tear * 70},${-tear * 120}) rotate(${tear * 28},180,-360)`} clipPath="url(#sachetTop)">
              <image href={staticFile('wm/sachet.png')} x={-438 / 2} y={-450} width={438} height={900} />
            </g>
            {/* pinching hands (real photo); image offset puts the thumb-finger pinch at the group origin */}
            <g transform={`translate(${190 + tear * 70},${-410 - tear * 120}) rotate(${-15 + tear * 20})`}>
              <image href={staticFile('wm/pinch.png')} x={-0.24 * 640} y={-0.4 * 640} width={640} height={640} />
            </g>
            <g transform="translate(-170,-300) scale(-1,1) rotate(-10)">
              <image href={staticFile('wm/pinch.png')} x={-0.24 * 640} y={-0.4 * 640} width={640} height={640} />
            </g>
          </g>
        </Svg>
      )}
      {i >= 2 && (
        <P3 T={T} night={1} gel={i === 2 ? ease(k / 0.8) : 1} komo={i === 3 ? 'sleep' : 'calm'} konco={i === 3 ? 'sleep' : 'curious'} cap={i === 3}>
          <GelFx T={T} gel={i === 2 ? ease(k / 0.8) : 1} />
          {i === 2 && <FingerImg x={lerp(880, 200, ease(k / 1))} y={SURF3 - 30} r={-60} w={300} />}
        </P3>
      )}
      <Svg>
        <g transform={`translate(540,400) scale(${back(k / 0.25)})`}>
          <Pill text={labels[Math.max(0, i)]} bg={YEL} size={44} />
        </g>
      </Svg>
    </AbsoluteFill>
  );
};
const Cta: React.FC<SP> = ({t, T}) => {
  const pulse = 1 + 0.07 * Math.sin(T * 9);
  return (
    <AbsoluteFill>
    <Svg>
      <NightTable T={T} />
      <Cam z={lerp(1.1, 1, ease(t / 2))} cy={1050}>
        <BoxImg x={470} y={1180 - (700 * BOXAR) / 2} w={700} refl />
        <Sachet x={870} y={1060} h={460} r={8} />
        <Sachet x={940} y={1080} h={440} r={18} />
      </Cam>
      <g transform={`translate(830,720) rotate(-10) scale(${back((T - c('sale', 14) + 0.1) / 0.3)})`}>
        <path d="M-130,-50 L110,-50 L150,0 L110,50 L-130,50 Z" fill="#DC2626" stroke="#fff" strokeWidth={6} />
        <circle cx={108} cy={0} r={10} fill="#fff" />
        <text x={-10} y={20} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={58} fill="#fff">
          SALE
        </text>
      </g>
      {T > c('tekan', 14) - 0.3 && (
        <g>
          <g transform={`translate(860,1730) scale(${pulse})`}>
            <rect x={-80} y={-80} width={160} height={160} rx={30} fill="#FFD21E" stroke="#1F2937" strokeWidth={6} />
            <path d="M-40,-20 L40,-20 L34,50 L-34,50 Z" fill="#fff" stroke="#1F2937" strokeWidth={5} />
            <path d="M-20,-20 Q-20,-50 0,-50 Q20,-50 20,-20" fill="none" stroke="#1F2937" strokeWidth={5} />
          </g>
          <path d={`M600,1450 Q760,1520 ${780 + Math.sin(T * 6) * 8},1650`} stroke={YEL} strokeWidth={16} fill="none" strokeLinecap="round" />
          <path d={`M${748 + Math.sin(T * 6) * 8},1648 L${788 + Math.sin(T * 6) * 8},1672 L${802 + Math.sin(T * 6) * 8},1626`} stroke={YEL} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </Svg>
    <div style={{position: 'absolute', left: 10, top: 900, width: 320, height: 400}}>
      <Figurine3D T={T} w={320} h={400} mood="smug" />
    </div>
    </AbsoluteFill>
  );
};
const Sting: React.FC<SP> = ({t, T}) => (
  <AbsoluteFill>
    <P3 T={T} night={1} gel={1} zoom={lerp(1.1, 1.3, t / 3)} oy={800} komo="sad" konco={T > ss(16) - 0.1 ? 'tease' : 'curious'} cap />
    <AbsoluteFill style={{background: '#000', opacity: 0.25}} />
  </AbsoluteFill>
);
const PLAN: [number, number, React.FC<SP>, string | null][] = [
  [0, K.mirror, Picit, 'Picit?'],
  [K.mirror, K.strip, Mirror, null],
  [K.strip, K.scrub, Strip, 'Pore strip?'],
  [K.scrub, K.ice, Scrub, 'Scrub?'],
  [K.ice, K.night, Ice, 'Ais?'],
  [K.night, K.gel, Pivot, null],
  [K.gel, K.mech, Gel, null],
  [K.mech, K.honest, Mech, null],
  [K.honest, K.steps, Honest, null],
  [K.steps, K.cta, Steps, null],
  [K.cta, K.sting, Cta, null],
  [K.sting, 99, Sting, null],
];

export const WmVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const fade = clamp((t - (WM_S - 0.4)) / 0.4);
  const cur = PLAN.find(([a, b]) => t >= a && t < b)!;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{filter: 'contrast(1.08) saturate(1.12) brightness(0.98)'}}>
        {PLAN.map(([a, b, Scene], i) => (t >= a && t < b ? <Scene key={i} t={t - a} T={t} /> : null))}
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,6,20,0.45) 100%)'}} />
      </AbsoluteFill>
      {cur?.[3] && <Headline text={cur[3]} t={t} at={cur[0] + 0.1} />}
      {t > K.prod && t < K.sting && <Footer />}
      <Captions t={t} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile('wm/audio.mp3')} />
    </AbsoluteFill>
  );
};
