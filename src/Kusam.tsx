// WM Extra Collagen Firming Sleeping Mask, video 2: Bos Kusam (dry-skin micro villain) vs Nadia.
// Own characters. Claims only from the user's script.
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {KPose, Kusam3D, KusamSolo, Mood3, PoreWorld3D} from './s3/Komo3D';
import captions from './captions-kusam.json';
import {Handle3} from './s3/ui3';

export const KUS_S = 63.4;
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
const SPK_COL: Record<string, string> = {V: '#D6D3D1', D: '#FBCFE8', N: '#fff'};
const Captions: React.FC<{t: number}> = ({t}) => {
  const i = PHRASES.findIndex((p, k) => t >= p.start - 0.05 && t < Math.min((PHRASES[k + 1]?.start ?? 999) - 0.05, p.end + 0.6));
  if (i < 0) return null;
  const p = PHRASES[i];
  const spk = p.words[0].spk;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1490, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 16px'}}>
      {spk !== 'N' && (
        <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 30, color: '#1F2937', background: SPK_COL[spk], borderRadius: 30, padding: '4px 16px', alignSelf: 'center', marginRight: 6}}>{spk === 'V' ? 'BOS KUSAM' : 'NADIA'}</span>
      )}
      {p.words.map((w, k) => (
        <span key={k} style={{fontFamily: SANS, fontWeight: 800, fontSize: 64, color: w.key && t >= w.start - 0.04 ? YEL : '#fff', WebkitTextStroke: '10px rgba(20,12,10,0.85)', paintOrder: 'stroke fill', lineHeight: 1.2}}>
          {w.text}
        </span>
      ))}
    </div>
  );
};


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

/* ---------------- Kusam scenes ---------------- */
const SURF3 = 633;
const mouth = (T: number, spk: string) => (talking(T, spk) ? 0.25 + 0.75 * Math.abs(Math.sin(T * 15)) : 0);
const K = {
  tissue: ss(1) - 0.1,
  clap: ss(2) - 0.1,
  splash: ss(3) - 0.1,
  crack: ss(4) - 0.1,
  aircond: c('lagilagi', 4) - 0.1,
  evap: c('waktu', 5) - 0.1,
  split: c('bila', 5) - 0.1,
  reveal: ss(6) - 0.1,
  tear: c('koyak', 6) - 0.1,
  finger: ss(7) - 0.1,
  ingr: c('hydrolyzed', 7) - 0.1,
  apply: c('satu', 7) - 0.1,
  flood: ss(8) - 0.1,
  morning: ss(9) - 0.1,
  prod: c('kesan', 9) - 0.1,
  sting: ss(10) - 0.4,
};
type SP = {t: number; T: number};
type KW = {T: number; night: number; zoom?: number; ox?: number; oy?: number; camZ?: number; camY?: number; dry?: number; lines?: number; evap?: number; flood?: number; gel?: number; red?: number; children?: React.ReactNode; k: {x?: number; y?: number; s?: number; mood: Mood3; pose?: KPose; shades?: number; shadesOff?: number; sofa?: boolean} | null};
// SVG room behind, 3D dry pore world with Bos Kusam, SVG overlay on top
const World: React.FC<KW> = (p) => (
  <AbsoluteFill style={{transform: `scale(${p.zoom ?? 1})`, transformOrigin: `${p.ox ?? 540}px ${p.oy ?? 900}px`}}>
    <Svg>
      <Room night={p.night} t={p.T} />
    </Svg>
    <PoreWorld3D T={p.T} night={p.night} komo="calm" konco="calm" talkK={0} talkC={0} hideCast dry={p.dry ?? 1} lines={p.lines} evap={p.evap} flood={p.flood} gel={p.gel} red={p.red} camZ={p.camZ} camY={p.camY}>
      {p.k && <Kusam3D {...p.k} talk={mouth(p.T, 'V')} T={p.T} />}
    </PoreWorld3D>
    <Svg>{p.children}</Svg>
  </AbsoluteFill>
);
const Tag: React.FC<{T: number; at: number; text: string; y?: number; x?: number; bg?: string; size?: number}> = ({T, at, text, y = 420, x = 540, bg = YEL, size = 40}) => (
  <Pop t={T} at={at} x={x} y={y}>
    <Pill text={text} bg={bg} size={size} />
  </Pop>
);
// S1: Bos Kusam lounging on a dry-skin sofa inside the pore
const Lounge: React.FC<SP> = ({t, T}) => (
  <World T={T} night={0.15} zoom={lerp(1.08, 1, ease(t / 1.5))} camZ={8.6} camY={0.95} k={{mood: T > c('baguslah', 0) - 0.1 ? 'laugh' : 'smug', pose: 'lean', sofa: true}}>
    <Tag T={T} at={0.4} text="BOS KUSAM" y={360} bg="#D6D3D1" size={44} />
  </World>
);
// S2: Nadia rubbing hard with tissue
const Tissue: React.FC<SP> = ({t, T}) => {
  const jx = Math.sin(t * 38) * 6;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `translate(${jx}px,${Math.cos(t * 31) * 4}px)`}}>
        <Photo file="kusam/tissue.jpg" t={t} z0={1.06} z1={1.16} dur={4} />
      </AbsoluteFill>
      <Svg>
        <Tag T={T} at={c('tisu', 1) - 0.05} text="GOSOK KUAT = KERING" y={380} bg="#FCA5A5" size={44} />
      </Svg>
    </AbsoluteFill>
  );
};
// S3: Kusam claps while fine lines deepen, dim blue
const Clap: React.FC<SP> = ({t, T}) => (
  <World T={T} night={1} camZ={11} camY={1.2} lines={ease(t / 3.2)} k={{mood: 'laugh', pose: 'clap', sofa: true}}>
    <Tag T={T} at={c('kering', 2) - 0.05} text="GARISAN HALUS ↑" y={380} bg="#fff" size={40} />
  </World>
);
// S4: cold water splash
const Splash: React.FC<SP> = ({t, T}) => (
  <AbsoluteFill>
    <Photo file="kusam/splash.jpg" t={t} z0={1.1} z1={1.02} dur={5} />
    <Svg>
      <Tag T={T} at={c('sejuk', 3) - 0.05} text="AIR SEJUK" y={380} bg="#BAE6FD" size={40} />
      <Tag T={T} at={c('tegang', 3) - 0.05} text="TEGANG?" y={500} bg="#fff" size={40} />
    </Svg>
  </AbsoluteFill>
);
// S5a: cracked surface, Kusam points
const Crack: React.FC<SP> = ({t, T}) => (
  <World T={T} night={0.6} camZ={11} camY={1.2} lines={1} red={0.2} zoom={lerp(1.15, 1.05, ease(t / 1))} oy={640} k={{mood: 'tease', pose: 'point', sofa: true}}>
    <Tag T={T} at={c('merekah', 4) - 0.05} text="KERING MEREKAH" y={380} bg="#FCA5A5" size={44} />
  </World>
);
// S5b: sleeping in front of aircond, push in to the cheek
const Aircond: React.FC<SP> = ({t, T}) => {
  const z = lerp(1.02, 1.9, eio(t / (K.evap - K.aircond)));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{overflow: 'hidden'}}>
        <Img src={staticFile('kusam/sleep.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: '560px 1080px'}} />
      </AbsoluteFill>
      <Svg>
        {Array.from({length: 9}, (_, i) => {
          const u = (T * 0.8 + i / 9) % 1;
          return <path key={i} d={`M${120 + i * 100},${60 + u * 700} q30,60 0,120 t0,120`} stroke="#BFE9FF" strokeWidth={6} fill="none" strokeLinecap="round" opacity={Math.sin(u * Math.PI) * 0.55} />;
        })}
        <Tag T={T} at={c('aircond', 4) - 0.05} text="❄ AIRCOND SAMPAI PAGI" y={380} bg="#BAE6FD" size={40} />
      </Svg>
    </AbsoluteFill>
  );
};
// S6a: moisture leaving, Kusam pops out of the pore and points
const Evap: React.FC<SP> = ({t, T}) => (
  <World T={T} night={1} camZ={11} camY={1.2} lines={0.8} evap={ease(t / 0.8)} k={{y: lerp(-1.2, 0.9, back(t / 0.6)), mood: 'smug', pose: 'point'}}>
    <Tag T={T} at={c('kelembapan', 5) - 0.05} text="KELEMBAPAN LESAP 💧" y={380} bg="#BAE6FD" size={40} />
  </World>
);
// S6b: split screen
const Split: React.FC<SP> = ({t, T}) => {
  const k = ease(t / 0.5);
  return (
    <AbsoluteFill style={{background: '#0B1330'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 540, height: 1920, overflow: 'hidden', transform: `translateX(${(1 - k) * -540}px)`}}>
        <PoreWorld3D T={T} night={1} komo="calm" konco="calm" talkK={0} talkC={0} hideCast dry={1} lines={1} evap={1} w={540} h={1920} camZ={9} camY={0.9}>
          <Kusam3D mood="smug" pose="lean" sofa talk={0} T={T} />
        </PoreWorld3D>
      </div>
      <div style={{position: 'absolute', left: 540, top: 0, width: 540, height: 1920, overflow: 'hidden', transform: `translateX(${(1 - k) * 540}px)`}}>
        <PoreWorld3D T={T} night={1} komo="calm" konco="calm" talkK={0} talkC={0} hideCast dry={0} gel={1} w={540} h={1920} camZ={9} camY={0.9} />
      </div>
      <Svg>
        <rect x={536} y={0} width={8} height={H} fill="#fff" />
        <GelFx T={T} gel={1} />
        <Tag T={T} at={c('bila', 5) + 0.2} text="MUKA KOSONG + AIRCOND" x={270} y={760} bg="#FCA5A5" size={24} />
        <Tag T={T} at={c('bila', 5) + 0.5} text="MALAM BERKUNCI LEMBAPAN" x={810} y={760} bg="#BAE6FD" size={24} />
        <g transform={`translate(810,1050) scale(${back((t - 0.8) / 0.4)})`}>
          <rect x={-60} y={-30} width={120} height={95} rx={16} fill={YEL} stroke="#1F2937" strokeWidth={6} />
          <path d="M-36,-30 v-30 a36,36 0 0 1 72,0 v30" fill="none" stroke="#1F2937" strokeWidth={10} />
        </g>
        <Tag T={T} at={c('kusam', 5) - 0.1} text="MALAM = FASA KULIT HILANG LEMBAPAN" y={380} bg="#fff" size={30} />
      </Svg>
    </AbsoluteFill>
  );
};
// S7a: product reveal on night table
const Reveal: React.FC<SP> = ({t, T}) => (
  <Svg>
    <NightTable T={T} />
    <Cam z={lerp(1.15, 1, eio(t / 3))} cy={1000}>
      <BoxImg x={500} y={lerp(1160, 1180 - (760 * BOXAR) / 2, ease(t / 0.8))} w={760} refl={t > 0.6} />
      <Sachet x={880} y={lerp(700, 1020, ease((t - 0.3) / 0.7))} h={540} r={lerp(-30, 12, ease((t - 0.3) / 0.7))} />
    </Cam>
    <Tag T={T} at={c('tukar', 6) - 0.05} text="MALAM NI TUKAR CARA" y={420} bg={YEL} size={40} />
  </Svg>
);
// S7b: tear one sachet with real hands
const Tear: React.FC<SP> = ({t, T}) => {
  const tear = ease((t - 0.25) / 0.35);
  return (
    <Svg>
      <NightTable T={T} />
      <g transform="translate(540,1000) rotate(-6)">
        <g clipPath="url(#sachetBody)">
          <image href={staticFile('wm/sachet.png')} x={-438 / 2} y={-450} width={438} height={900} />
        </g>
        <g transform={`translate(${tear * 70},${-tear * 120}) rotate(${tear * 28},180,-360)`} clipPath="url(#sachetTop)">
          <image href={staticFile('wm/sachet.png')} x={-438 / 2} y={-450} width={438} height={900} />
        </g>
        <g transform={`translate(${190 + tear * 70},${-410 - tear * 120}) rotate(${-15 + tear * 20})`}>
          <image href={staticFile('wm/pinch.png')} x={-0.24 * 640} y={-0.4 * 640} width={640} height={640} />
        </g>
        <g transform="translate(-170,-300) scale(-1,1) rotate(-10)">
          <image href={staticFile('wm/pinch.png')} x={-0.24 * 640} y={-0.4 * 640} width={640} height={640} />
        </g>
      </g>
      <Tag T={T} at={c('wm', 6) - 0.05} text="WM EXTRA COLLAGEN FIRMING SLEEPING MASK" y={330} bg="#fff" size={26} />
    </Svg>
  );
};
// S7c: clear gel on the fingertip
const Finger: React.FC<SP> = ({t, T}) => (
  <AbsoluteFill>
    <Photo file="kusam/gel.jpg" t={t} z0={1.0} z1={1.12} dur={1.5} />
  </AbsoluteFill>
);
// S8: gel coats the skin + 3 ingredient icons in turn
const ING: [string, string][] = [
  ['hydrolyzed', 'Hydrolyzed Collagen'],
  ['niacinamide', 'Niacinamide'],
  ['centella', 'Centella Asiatica'],
];
const IngIcon: React.FC<{i: number}> = ({i}) =>
  i === 0 ? (
    <g stroke="#B45309" strokeWidth={7} fill="none" strokeLinecap="round">
      <path d="M-40,-50 C40,-30 -40,10 40,30 C-40,50 40,70 -40,90" transform="translate(0,-20)" />
      <path d="M40,-50 C-40,-30 40,10 -40,30 C40,50 -40,70 40,90" transform="translate(0,-20)" stroke="#F59E0B" />
    </g>
  ) : i === 1 ? (
    <g stroke="#1D4ED8" strokeWidth={7} fill="#DBEAFE">
      <path d="M0,-55 L48,-28 L48,28 L0,55 L-48,28 L-48,-28 Z" />
      <circle cx={0} cy={0} r={14} fill="#1D4ED8" />
      <path d="M48,-28 L80,-48 M-48,28 L-80,48" />
    </g>
  ) : (
    <g>
      <path d="M0,60 C-70,20 -60,-50 0,-70 C60,-50 70,20 0,60 Z" fill="#86EFAC" stroke="#15803D" strokeWidth={7} />
      <path d="M0,60 L0,-50 M0,-10 L-28,-34 M0,20 L28,-6" stroke="#15803D" strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  );
const Ingr: React.FC<SP> = ({t, T}) => {
  const i = ING.filter(([w]) => T >= c(w, 7) - 0.1).length - 1;
  const at = c(ING[Math.max(0, i)][0], 7) - 0.1;
  const k = back((T - at) / 0.3);
  return (
    <World T={T} night={1} camZ={11} camY={1.2} gel={ease(t / 1)} lines={lerp(0.8, 0.2, t / 5)} dry={lerp(1, 0.2, t / 4)} k={{mood: 'surprised', pose: 'idle', sofa: true}}>
      <GelFx T={T} gel={ease(t / 1)} />
      <g transform={`translate(540,330) scale(${clamp(k, 0, 1.2)})`}>
        <rect x={-380} y={-100} width={760} height={200} rx={40} fill="#fff" opacity={0.95} />
        <g transform="translate(-280,0) scale(1.1)">
          <IngIcon i={Math.max(0, i)} />
        </g>
        <text x={-180} y={14} fontFamily={SANS} fontWeight={800} fontSize={40} fill="#1F2937">
          {ING[Math.max(0, i)][1]}
        </text>
      </g>
    </World>
  );
};
// S8b: applying gel, 4ml + non-sticky
const Apply: React.FC<SP> = ({t, T}) => (
  <AbsoluteFill>
    <Photo file="kusam/apply.jpg" t={t} z0={1.04} z1={1.14} dur={4} />
    <Svg>
      <Tag T={T} at={c('satu', 7) + 0.1} text="1 SACHET · 4ml" y={380} bg={YEL} size={42} />
      <Tag T={T} at={c('melekit', 7) - 0.05} text="TAK MELEKIT" y={500} bg="#fff" size={40} />
    </Svg>
  </AbsoluteFill>
);
// S9: gel wave floods the pore, Kusam loses his shades and is pushed out
const Flood: React.FC<SP> = ({t, T}) => {
  const fl = ease(t / 3.2) * 0.95;
  const top = -2.7 + fl * 5.2;
  const y = Math.max(0.9, top + 1.0) + (t > 3 ? (t - 3) * 3 : 0);
  return (
    <World T={T} night={1} camZ={11} camY={1.2} gel={1} dry={0.2} lines={0.2} flood={fl} zoom={lerp(1, 1.12, t / 4)} oy={700} k={{y, mood: 'panic', pose: 'flail', shadesOff: ease((t - 1.2) / 0.7)}}>
      <GelFx T={T} gel={1} />
      <Tag T={T} at={c('barrier', 8) - 0.05} text="SKIN BARRIER TENANG" y={380} bg="#BAE6FD" size={40} />
    </World>
  );
};
// S10: bright morning
const Morning: React.FC<SP> = ({t, T}) => (
  <AbsoluteFill>
    <Photo file="kusam/morning.jpg" t={t} z0={1.02} z1={1.1} dur={4} />
    <Svg>
      <Tag T={T} at={c('lembap', 9) - 0.05} text="RASA LEBIH LEMBAP" y={380} bg={YEL} size={40} />
      <Tag T={T} at={c('lembut', 9) - 0.05} text="& LEMBUT" y={500} bg="#fff" size={40} />
    </Svg>
  </AbsoluteFill>
);
const Product: React.FC<SP> = ({t, T}) => (
  <AbsoluteFill>
    <Img src={staticFile('kusam/morning.jpg')} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px) brightness(1.05)', transform: 'scale(1.1)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,240,220,0.15), rgba(80,50,30,0.35))'}} />
    <Svg>
      <ellipse cx={540} cy={1250} rx={520} ry={60} fill="#000" opacity={0.25} filter="url(#blur8)" />
      <Cam z={lerp(1.1, 1, eio(t / 2))} cy={1000}>
        <BoxImg x={470} y={1250 - (700 * BOXAR) / 2} w={700} />
        <Sachet x={870} y={1110} h={460} r={8} />
        <Sachet x={950} y={1130} h={440} r={18} />
      </Cam>
      <g transform={`translate(250,640) rotate(-8) scale(${back((t - 0.3) / 0.3)})`}>
        <circle r={110} fill={YEL} stroke="#1F2937" strokeWidth={7} />
        <text y={-6} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={66} fill="#1F2937">
          4ml
        </text>
        <text y={44} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={32} fill="#1F2937">
          Sachet
        </text>
      </g>
    </Svg>
  </AbsoluteFill>
);
// stinger: tiny Bos Kusam sneaking off the pillow with his bag
const Sting: React.FC<SP> = ({t, T}) => (
  <AbsoluteFill>
    <Photo file="kusam/pillow.jpg" t={t} z0={1.05} z1={1.12} dur={3} />
    <div style={{position: 'absolute', left: lerp(560, 300, t / 3), top: 960, width: 420, height: 520}}>
      <KusamSolo T={T} w={420} h={520} mood="smug" talk={mouth(T, 'V')} pose="bag" night />
    </div>
  </AbsoluteFill>
);
const PLAN: [number, number, React.FC<SP>][] = [
  [0, K.tissue, Lounge],
  [K.tissue, K.clap, Tissue],
  [K.clap, K.splash, Clap],
  [K.splash, K.crack, Splash],
  [K.crack, K.aircond, Crack],
  [K.aircond, K.evap, Aircond],
  [K.evap, K.split, Evap],
  [K.split, K.reveal, Split],
  [K.reveal, K.tear, Reveal],
  [K.tear, K.finger, Tear],
  [K.finger, K.ingr, Finger],
  [K.ingr, K.apply, Ingr],
  [K.apply, K.flood, Apply],
  [K.flood, K.morning, Flood],
  [K.morning, K.prod, Morning],
  [K.prod, K.sting, Product],
  [K.sting, 99, Sting],
];

export const KusamVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const fade = clamp((t - (KUS_S - 0.4)) / 0.4);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{filter: 'contrast(1.08) saturate(1.12) brightness(0.98)'}}>
        {PLAN.map(([a, b, Scene], i) => (t >= a && t < b ? <Scene key={i} t={t - a} T={t} /> : null))}
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,6,20,0.45) 100%)'}} />
      </AbsoluteFill>
      <Footer />
      <Captions t={t} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile('kusam/audio.mp3')} />
    </AbsoluteFill>
  );
};
