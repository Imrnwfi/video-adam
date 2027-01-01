// Mata7 — golden-listicle-hybrid: "7 Tabiat Mata Segar" (habits #1–#6 free, #7 = CHARMIX Eye Mask).
// Own 2D flat-ink character (Farah) + warm golden-hour backgrounds, all drawn here in SVG.
// Product beats use the user's own real clips/photos (charmix/). Claims only from listing (Biru Hydrating, Emas
// Revitalizing, 4.8 / 35.3K, 232.4K sold) + the user's real buyer review.
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import captions from './captions-mata7.json';
import {Handle3} from './s3/ui3';

export const MATA7_S = 55.3;
const SANS = 'Poppins';
const SERIF = 'DM Serif Display';
const YEL = '#FFD23F';
const GOLD = '#E8B84A';
const BURG = '#8E1B2E';
const CREAM = '#FFF3D6';
const INK = '#2A1E16';
const SKIN = '#E9B98F';
const SKIN_D = '#C98F66';
const TUD = '#F1E4CC';
const TUD_D = '#D8C39E';
const BAJU = '#6E7B3C';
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
type Cap = {text: string; start: number; end: number; line: number; phrase: number; key: boolean};
const CAPS = captions as Cap[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const w = (txt: string, n = 0) => CAPS.filter((c) => norm(c.text) === txt)[n]?.start ?? 0;
const ls = (l: number) => CAPS.find((c) => c.line === l)!.start;

const T = {
  lapan: w('8'),
  berat: w('berat'),
  kering: w('kering'),
  ni: w('ni'),
  segar: w('segar'),
  l1: ls(1),
  kotak: w('kotak'),
  tunggu: w('tunggu'),
  l2: ls(2),
  setiap: w('setiap'),
  pandang: w('pandang'),
  saat: w('saat'),
  dua: w('dua', 5),
  kelip: w('kelip'),
  depan: w('depan', 1),
  berkelip: w('berkelip'),
  tiga: w('tiga'),
  tenyeh: w('tenyeh'),
  lap: w('lap'),
  tisu: w('tisu'),
  empat: w('empat'),
  sehasta: w('sehasta'),
  cerah: w('cerah'),
  lima: w('lima'),
  telefon: w('telefon'),
  enam: w('enam'),
  panas: w('panas'),
  cermin: w('cermin'),
  l3: ls(3),
  charmix: w('charmix'),
  l4: ls(4),
  biru: w('biru'),
  emas: w('emas'),
  tampal: w('tampal'),
  gel: w('gel'),
  sejuk: w('sejuk'),
  l5: ls(5),
  k232: w('232k'),
  rating: w('rating'),
  ada: w('ada', 1),
  adjust: w('adjust'),
  l6: ls(6),
  tekan: w('tekan'),
};
const KEYS = CAPS.filter((c) => c.key).map((c) => c.start);
// habit #n becomes active at HAB[n-1]
const HAB = [T.l2 - 0.1, T.dua - 0.1, T.tiga - 0.1, T.empat - 0.1, T.lima - 0.1, T.enam - 0.1, T.l3 - 0.1];
const HAB_T = ['20 · 20 · 20', 'KELIP DENGAN SENGAJA', 'JANGAN TENYEH', 'SKRIN SEHASTA', 'TELEFON JAUH', 'CERMIN MATA HITAM', 'CHARMIX EYE MASK'];

/* ---------------- Farah (own character) ---------------- */
type Face = 'tired' | 'calm' | 'happy' | 'smirk' | 'sleep' | 'closed';
type Arm = 'none' | 'temple' | 'tissue' | 'thumb' | 'box';
const Hand: React.FC<{x: number; y: number; r?: number; rot?: number}> = ({x, y, r = 34, rot = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <ellipse rx={r} ry={r * 1.12} fill={SKIN} stroke={INK} strokeWidth={5} />
    <path d={`M${-r * 0.45},${-r * 0.7} L${-r * 0.45},${-r * 0.2} M0,${-r * 0.85} L0,${-r * 0.25} M${r * 0.45},${-r * 0.7} L${r * 0.45},${-r * 0.2}`} stroke={SKIN_D} strokeWidth={4} strokeLinecap="round" />
  </g>
);
const Sleeve: React.FC<{d: string}> = ({d}) => (
  <>
    <path d={d} stroke={INK} strokeWidth={92} fill="none" strokeLinecap="round" />
    <path d={d} stroke={BAJU} strokeWidth={80} fill="none" strokeLinecap="round" />
  </>
);
const Farah: React.FC<{x: number; y: number; s?: number; t: number; face?: Face; arm?: Arm; shades?: boolean; patch?: number; look?: number; shut?: number; rot?: number}> = ({x, y, s = 1, t, face = 'calm', arm = 'none', shades, patch = 0, look = 0, shut = 0, rot = 0}) => {
  const bp = (t + 0.7) % 3.1;
  const bl = bp < 0.16 ? Math.sin((bp / 0.16) * Math.PI) : 0;
  const base = face === 'tired' ? 0.55 : 1;
  const open = face === 'sleep' || face === 'closed' ? 0 : base * (1 - Math.max(bl, shut));
  const brow = {tired: [-34, -26, -20], calm: [-28, -34, -26], happy: [-34, -42, -32], smirk: [-28, -34, -26], sleep: [-26, -30, -24], closed: [-30, -38, -28]}[face];
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      {/* body */}
      <path d="M-245,700 L-228,320 Q-218,236 -125,222 L125,222 Q218,236 228,320 L245,700 Z" fill={BAJU} stroke={INK} strokeWidth={6} />
      <path d="M-60,240 L0,330 L60,240" stroke="#56612D" strokeWidth={5} fill="none" />
      {/* tudung */}
      <path d="M-150,-60 Q-178,-192 0,-198 Q178,-192 150,-60 Q192,110 208,252 Q112,334 0,340 Q-112,334 -208,252 Q-192,110 -150,-60 Z" fill={TUD} stroke={INK} strokeWidth={6} />
      <path d="M-170,140 Q-140,250 -70,300 M170,140 Q140,250 70,300 M-120,200 Q-60,270 0,282" stroke={TUD_D} strokeWidth={5} fill="none" strokeLinecap="round" />
      {/* face */}
      <ellipse cx={0} cy={14} rx={90} ry={108} fill={SKIN} stroke={INK} strokeWidth={5} />
      <path d="M-120,14 Q-118,-152 0,-154 Q118,-152 120,14 Q72,-66 0,-70 Q-72,-66 -120,14 Z" fill={TUD} stroke={INK} strokeWidth={5} />
      <ellipse cx={-54} cy={64} rx={18} ry={9} fill="#F08F7A" opacity={0.45} />
      <ellipse cx={54} cy={64} rx={18} ry={9} fill="#F08F7A" opacity={0.45} />
      {/* eyes */}
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${sd * 38},16)`}>
          {open > 0.12 ? (
            <g transform={`scale(1,${open})`}>
              <path d="M-25,0 Q0,-19 25,0 Q0,14 -25,0 Z" fill="#fff" stroke={INK} strokeWidth={3} />
              <circle cx={look * 7} cy={0} r={12.5} fill="#5A3520" />
              <circle cx={look * 7} cy={0} r={6} fill="#170D07" />
              <circle cx={look * 7 + 4} cy={-4} r={3.5} fill="#fff" />
              <path d="M-27,1 Q0,-22 28,-3" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
            </g>
          ) : face === 'happy' || face === 'closed' ? (
            <path d="M-22,4 Q0,-12 22,4" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
          ) : (
            <path d="M-23,0 Q0,12 23,0 M-18,6 L-22,12 M0,9 L0,15 M18,6 L22,12" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
          )}
          {face === 'tired' && <path d="M-22,16 Q0,27 22,16" stroke="#A77588" strokeWidth={3.5} fill="none" opacity={0.75} />}
          {patch > 0 && (
            <g opacity={patch} transform={`translate(${sd * 4},10)`}>
              <path d="M-36,12 Q0,66 36,10 Q0,26 -36,12 Z" fill="#F2C24F" stroke="#B8862A" strokeWidth={3} opacity={0.9} />
              <path d="M-20,24 Q0,40 16,26" stroke="#FFF7D6" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.9} />
              <circle cx={22} cy={22} r={3} fill="#fff" />
            </g>
          )}
          <path d={`M-20,${brow[0]} Q2,${brow[1]} 24,${brow[2]}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" transform={`scale(${sd},1)`} />
        </g>
      ))}
      {shades && (
        <g>
          <rect x={-74} y={-6} width={70} height={42} rx={15} fill="#1B1B1F" stroke={INK} strokeWidth={4} />
          <rect x={4} y={-6} width={70} height={42} rx={15} fill="#1B1B1F" stroke={INK} strokeWidth={4} />
          <path d="M-4,8 Q0,2 4,8" stroke={INK} strokeWidth={5} fill="none" />
          <path d="M-62,4 L-44,-2 M16,4 L34,-2" stroke="#fff" strokeWidth={4} opacity={0.6} strokeLinecap="round" />
        </g>
      )}
      <path d="M3,38 Q-8,56 5,60" stroke={SKIN_D} strokeWidth={4} fill="none" strokeLinecap="round" />
      {face === 'happy' ? (
        <path d="M-30,72 Q0,110 30,72 Q0,84 -30,72 Z" fill="#8E2B2B" stroke={INK} strokeWidth={4} />
      ) : face === 'tired' ? (
        <path d="M-18,82 Q-6,76 4,82 Q12,86 18,80" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
      ) : face === 'smirk' ? (
        <path d="M-18,80 Q8,88 28,70" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      ) : face === 'sleep' ? (
        <ellipse cx={0} cy={82} rx={6} ry={7} fill="#8E2B2B" stroke={INK} strokeWidth={3} />
      ) : (
        <path d="M-20,76 Q0,90 20,76" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      )}
      {/* arms */}
      {arm === 'temple' && (
        <>
          <Sleeve d="M-205,640 Q-250,300 -150,80" />
          <Hand x={-118} y={30} rot={-20} />
        </>
      )}
      {arm === 'tissue' && (
        <>
          <Sleeve d="M-190,660 Q-190,300 -70,120" />
          <Hand x={-40} y={74} rot={-30} />
          <path d="M-52,18 L-6,8 L4,50 L-40,64 Z" fill="#fff" stroke={INK} strokeWidth={4} />
        </>
      )}
      {arm === 'thumb' && (
        <g transform="scale(-1,1)">
          <Sleeve d="M205,320 Q300,260 270,120" />
          <g transform="translate(268,80)">
            <rect x={-8} y={-78} width={26} height={60} rx={13} fill={SKIN} stroke={INK} strokeWidth={5} />
            <rect x={-34} y={-30} width={68} height={70} rx={22} fill={SKIN} stroke={INK} strokeWidth={5} />
            <path d="M-34,-6 L20,-6 M-34,14 L20,14" stroke={SKIN_D} strokeWidth={4} />
          </g>
        </g>
      )}
      {arm === 'box' && (
        <>
          <Sleeve d="M-215,300 Q-260,440 -170,500" />
          <Sleeve d="M215,300 Q260,440 170,500" />
        </>
      )}
    </g>
  );
};

/* ---------------- props / backgrounds ---------------- */
const Box7: React.FC<{x: number; y: number; s?: number; open?: number; glow?: number}> = ({x, y, s = 1, open = 0, glow = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {glow > 0 && <ellipse cx={0} cy={-40} rx={260} ry={150} fill="url(#glow)" opacity={glow} />}
    <path d={`M-170,-40 L${-170 - open * 60},${-40 - 110 * open} L-40,${-40 - 30 * open} L0,-40 Z`} fill="#B98550" stroke={INK} strokeWidth={5} />
    <path d={`M170,-40 L${170 + open * 60},${-40 - 110 * open} L40,${-40 - 30 * open} L0,-40 Z`} fill="#B98550" stroke={INK} strokeWidth={5} />
    <rect x={-170} y={-40} width={340} height={230} fill="#C9955E" stroke={INK} strokeWidth={6} />
    <rect x={-170} y={-40} width={340} height={30} fill="#B07E4B" />
    <rect x={-30} y={-40} width={60} height={230} fill="#E2C59A" opacity={0.7} />
    <text x={0} y={140} textAnchor="middle" fontFamily={SERIF} fontSize={150} fill={BURG} stroke={CREAM} strokeWidth={4} paintOrder="stroke">7</text>
  </g>
);
const Defs: React.FC = () => (
  <defs>
    <radialGradient id="glow">
      <stop offset="0" stopColor="#FFE7A3" stopOpacity={1} />
      <stop offset="1" stopColor="#FFE7A3" stopOpacity={0} />
    </radialGradient>
    <linearGradient id="sunset" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#F49A6A" />
      <stop offset="0.6" stopColor="#F9C67F" />
      <stop offset="1" stopColor="#FCE3A6" />
    </linearGradient>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#F4D9A6" />
      <stop offset="1" stopColor="#E4B47A" />
    </linearGradient>
    <linearGradient id="day" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#7CC6EA" />
      <stop offset="1" stopColor="#FFE9A8" />
    </linearGradient>
    <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#1B2446" />
      <stop offset="1" stopColor="#2E3A63" />
    </linearGradient>
  </defs>
);
const Monstera: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {[-40, -10, 25, 55].map((a, i) => (
      <g key={i} transform={`rotate(${a + Math.sin(t * 1.2 + i) * 3})`}>
        <path d="M0,0 L0,-220" stroke="#2F5D3A" strokeWidth={7} />
        <path d="M0,-200 Q-90,-260 -10,-330 Q80,-270 0,-200 Z" fill="#3D7A4A" stroke={INK} strokeWidth={5} />
        <path d="M0,-210 L0,-320 M-6,-250 L-46,-270 M6,-270 L40,-285" stroke="#2A5536" strokeWidth={4} />
      </g>
    ))}
    <path d="M-70,0 L70,0 L55,120 L-55,120 Z" fill="#C8693F" stroke={INK} strokeWidth={6} />
  </g>
);
const Office: React.FC<{t: number}> = ({t}) => (
  <>
    <rect width={1080} height={1920} fill="url(#wall)" />
    <g>
      <rect x={560} y={260} width={440} height={640} fill="url(#sunset)" stroke={INK} strokeWidth={8} />
      <circle cx={800} cy={700} r={80} fill="#FFE2A0" opacity={0.9} />
      {Array.from({length: 11}, (_, i) => (
        <rect key={i} x={560} y={280 + i * 56} width={440} height={22} fill="#F6E6C6" opacity={0.85} />
      ))}
      <path d="M560,900 L1000,900" stroke={INK} strokeWidth={10} />
    </g>
    <Monstera x={140} y={1100} s={1.1} t={t} />
    <rect x={0} y={1180} width={1080} height={740} fill="#8A5A3B" />
    <rect x={0} y={1180} width={1080} height={26} fill="#A8714B" stroke={INK} strokeWidth={4} />
  </>
);
const LaptopBack: React.FC<{glow?: number}> = ({glow = 1}) => (
  <g>
    <rect x={300} y={990} width={480} height={300} rx={20} fill="#BFC5CE" stroke={INK} strokeWidth={7} />
    <circle cx={540} cy={1130} r={26} fill="#E5E9EF" />
    <rect x={270} y={1286} width={540} height={28} rx={10} fill="#9AA1AB" stroke={INK} strokeWidth={6} />
    <ellipse cx={540} cy={900} rx={300} ry={260} fill="#BFE3FF" opacity={0.16 * glow} />
  </g>
);
const Skyline: React.FC<{t: number}> = ({t}) => (
  <>
    <rect width={1080} height={1920} fill="#E7C28E" />
    <rect x={60} y={300} width={960} height={1050} fill="url(#sunset)" stroke={INK} strokeWidth={10} />
    <circle cx={760} cy={1010} r={90} fill="#FFE7B0" />
    <g fill="#B0617A" stroke={INK} strokeWidth={4}>
      <rect x={90} y={1050} width={110} height={300} />
      <rect x={210} y={980} width={90} height={370} />
      <path d="M560,1350 L560,760 L575,740 L575,700 L585,680 L595,700 L595,740 L610,760 L610,1350 Z" />
      <path d="M650,1350 L650,760 L665,740 L665,700 L675,680 L685,700 L685,740 L700,760 L700,1350 Z" />
      <rect x={598} y={930} width={60} height={14} />
      <rect x={760} y={1060} width={120} height={290} />
      <path d="M900,1350 L900,900 L935,880 L970,900 L970,1350 Z" />
      <path d="M935,880 L935,820" strokeWidth={5} />
    </g>
    <g fill="#8C4A64">
      <rect x={60} y={1200} width={960} height={150} />
    </g>
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${300 + ((t * 40 + i * 90) % 500)},${560 + i * 40} q12,-10 24,0 q12,-10 24,0`} stroke={INK} strokeWidth={4} fill="none" />
    ))}
    <path d="M60,820 L1020,820" stroke={INK} strokeWidth={8} />
    <path d="M540,300 L540,1350" stroke={INK} strokeWidth={8} />
    <rect x={0} y={1350} width={1080} height={570} fill="#D6A06A" />
  </>
);
const Bedroom: React.FC<{t: number}> = ({t}) => (
  <>
    <rect width={1080} height={1920} fill="url(#night)" />
    <rect x={90} y={330} width={300} height={380} fill="#101733" stroke="#C7B48A" strokeWidth={8} />
    <circle cx={290} cy={430} r={55} fill="#F6E7B8" />
    <circle cx={270} cy={415} r={55} fill="#101733" />
    {[0, 1, 2, 3].map((i) => (
      <circle key={i} cx={130 + i * 60} cy={560 + (i % 2) * 60} r={3} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t * 3 + i)} />
    ))}
    {/* dresser far right */}
    <rect x={700} y={720} width={300} height={300} fill="#5B4636" stroke={INK} strokeWidth={6} />
    <rect x={720} y={800} width={260} height={80} fill="#4A3829" stroke={INK} strokeWidth={4} />
    <rect x={720} y={900} width={260} height={80} fill="#4A3829" stroke={INK} strokeWidth={4} />
    <rect x={800} y={690} width={110} height={30} rx={8} fill="#222" stroke={INK} strokeWidth={4} />
    <ellipse cx={855} cy={690} rx={70} ry={14} fill="#8FB7FF" opacity={0.18 + 0.08 * Math.sin(t * 4)} />
    {/* lamp glow */}
    <ellipse cx={200} cy={1000} rx={260} ry={200} fill="#FFC978" opacity={0.12} />
    {/* bed */}
    <rect x={0} y={1060} width={1080} height={860} fill="#3A3F68" />
    <rect x={0} y={1060} width={1080} height={40} fill="#4B5286" />
  </>
);
const Street: React.FC<{t: number}> = ({t}) => (
  <>
    <rect width={1080} height={1920} fill="url(#day)" />
    <g transform={`translate(880,420) rotate(${t * 20})`}>
      {Array.from({length: 12}, (_, i) => (
        <rect key={i} x={-8} y={-230} width={16} height={70} rx={8} fill="#FFD86B" transform={`rotate(${i * 30})`} />
      ))}
    </g>
    <circle cx={880} cy={420} r={120} fill="#FFE27A" stroke="#F4B942" strokeWidth={10} />
    {[120, 980].map((px, i) => (
      <g key={i} transform={`translate(${px},1250)`}>
        <path d="M0,0 Q-20,-300 10,-560" stroke="#7A5232" strokeWidth={26} fill="none" />
        {[-60, -20, 20, 60, 100].map((a, j) => (
          <path key={j} d="M10,-560 Q90,-600 170,-520" stroke="#2F7D4A" strokeWidth={22} fill="none" strokeLinecap="round" transform={`rotate(${a * 1.6 + 30 + Math.sin(t * 1.5 + j) * 4},10,-560)`} />
        ))}
      </g>
    ))}
    <rect x={0} y={1180} width={1080} height={740} fill="#8C8C94" />
    <rect x={0} y={1180} width={1080} height={30} fill="#C9C2B4" />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={((i * 300 - t * 260) % 1200 + 1200) % 1200 - 100} y={1560} width={160} height={22} fill="#F3F0E6" />
    ))}
  </>
);
const Living: React.FC<{t: number}> = ({t}) => (
  <>
    <rect width={1080} height={1920} fill="url(#wall)" />
    <g>
      <rect x={150} y={520} width={220} height={170} rx={10} fill="#F6E9CF" stroke={INK} strokeWidth={6} />
      <path d="M170,670 L230,590 L280,640 L320,600 L350,670 Z" fill="#8BAF7A" />
      <circle cx={320} cy={565} r={18} fill="#F4C66B" />
      <rect x={700} y={560} width={200} height={14} rx={6} fill="#8A5A3B" stroke={INK} strokeWidth={4} />
      <rect x={720} y={500} width={40} height={60} fill="#C8693F" stroke={INK} strokeWidth={4} />
      <rect x={775} y={480} width={30} height={80} fill="#4F6B3A" stroke={INK} strokeWidth={4} />
      <circle cx={850} cy={530} r={28} fill="#E8D8B0" stroke={INK} strokeWidth={4} />
    </g>
    <Monstera x={960} y={1130} s={1.2} t={t} />
    <rect x={0} y={1250} width={1080} height={670} fill="#B7834F" />
    <path d="M60,1250 L60,1000 Q60,930 140,930 L940,930 Q1020,930 1020,1000 L1020,1250 Z" fill="#4F6B3A" stroke={INK} strokeWidth={7} opacity={0.95} />
  </>
);

/* ---------------- camera ---------------- */
const Shot: React.FC<{t: number; d: number; z0?: number; z1?: number; ox?: number; oy?: number; over?: React.ReactNode; children?: React.ReactNode}> = ({t, d, z0 = 1, z1 = 1.08, ox = 540, oy = 900, over, children}) => {
  const tt = useCurrentFrame() / 30;
  const kick = KEYS.reduce((acc, p) => (tt >= p && tt < p + 1 ? acc + 0.035 * Math.exp(-(tt - p) * 5) : acc), 0);
  const hx = Math.sin(tt * 1.5) * 5;
  const hy = Math.cos(tt * 1.2) * 4;
  const z = lerp(z0, z1, eio(t / d)) * (1 + kick);
  return (
    <AbsoluteFill style={{transform: `translate(${hx}px,${hy}px) scale(${z})`, transformOrigin: `${ox}px ${oy}px`}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Defs />
        {children}
      </svg>
      {over}
    </AbsoluteFill>
  );
};
const Photo: React.FC<{src: string; z?: number; fx?: number; fy?: number; filter?: string}> = ({src, z = 1, fx = 0.5, fy = 0.5, filter}) => (
  <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: `${fx * 100}% ${fy * 100}%`}}>
    <Img src={staticFile(src)} style={{width: 1080, height: 1920, objectFit: 'cover', filter}} />
  </AbsoluteFill>
);
const Clip: React.FC<{src: string; at: number; z?: number}> = ({src, at, z = 1.04}) => {
  const tt = useCurrentFrame() / 30;
  const kick = KEYS.reduce((acc, p) => (tt >= p && tt < p + 1 ? acc + 0.04 * Math.exp(-(tt - p) * 5) : acc), 0);
  return (
    <Sequence from={Math.round(at * 30)} layout="none">
      <AbsoluteFill style={{transform: `translate(${Math.sin(tt * 1.5) * 5}px,${Math.cos(tt * 1.2) * 4}px) scale(${z * (1 + kick)})`}}>
        <OffthreadVideo src={staticFile(src)} muted style={{width: 1080, height: 1920, objectFit: 'cover'}} />
      </AbsoluteFill>
    </Sequence>
  );
};

/* ---------------- overlays ---------------- */
const Pill: React.FC<{t: number; at: number; until?: number; text: string; x: number; y: number; bg?: string; fg?: string; size?: number; rot?: number}> = ({t, at, until = 999, text, x, y, bg = CREAM, fg = INK, size = 40, rot = 0}) => {
  if (t < at || t > until) return null;
  const k = back((t - at) / 0.3);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${clamp(k, 0, 1.2)})`, background: bg, color: fg, fontFamily: SANS, fontWeight: 800, fontSize: size, padding: '10px 28px', borderRadius: 999, border: `4px solid ${INK}`, boxShadow: '0 6px 0 rgba(0,0,0,0.35)', whiteSpace: 'nowrap', opacity: clamp((until - t) / 0.15)}}>
      {text}
    </div>
  );
};
const Big: React.FC<{t: number; at: number; until?: number; text: string; y: number; size?: number; col?: string}> = ({t, at, until = 999, text, y, size = 110, col = GOLD}) => {
  if (t < at || t > until) return null;
  const k = back((t - at) / 0.35);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', transform: `scale(${clamp(k, 0, 1.2)})`, fontFamily: SERIF, fontSize: size, color: col, textShadow: '3px 3px 0 #2A1E16, -3px 3px 0 #2A1E16, 3px -3px 0 #2A1E16, -3px -3px 0 #2A1E16, 0 4px 0 #2A1E16, 0 -4px 0 #2A1E16, 4px 0 0 #2A1E16, -4px 0 0 #2A1E16, 0 10px 12px rgba(0,0,0,0.45)', whiteSpace: 'pre-line', lineHeight: 1.05, opacity: clamp((until - t) / 0.15)}}>
      {text}
    </div>
  );
};
// ✕ / ✓ mark drawn in svg (fonts may lack the glyphs)
const Mark: React.FC<{t: number; at: number; x: number; y: number; ok?: boolean; text: string}> = ({t, at, x, y, ok, text}) => {
  if (t < at) return null;
  const k = back((t - at) / 0.3);
  const col = ok ? '#22A45D' : '#E0323F';
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${clamp(k, 0, 1.2)}) rotate(${ok ? 0 : -6}deg)`, display: 'flex', alignItems: 'center', gap: 14, background: '#fff', border: `5px solid ${col}`, borderRadius: 22, padding: '10px 26px 10px 14px', boxShadow: '0 8px 0 rgba(0,0,0,0.3)'}}>
      <svg width={56} height={56} viewBox="0 0 56 56">
        <circle cx={28} cy={28} r={26} fill={col} />
        {ok ? <path d="M15,29 L24,38 L41,19" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17,17 L39,39 M39,17 L17,39" stroke="#fff" strokeWidth={7} strokeLinecap="round" />}
      </svg>
      <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 40, color: col, whiteSpace: 'nowrap'}}>{text}</span>
    </div>
  );
};

/* ---------------- HUD: title + numbered diamond bar ---------------- */
const Hud: React.FC<{t: number}> = ({t}) => {
  const show = t >= T.ni - 0.1;
  const act = HAB.filter((a) => t >= a).length; // 0..7
  const tease = t >= T.l1 - 0.1 && t < HAB[0];
  const title = show ? '7 TABIAT MATA SEGAR' : 'MATA BERAT LEPAS KERJA?';
  const tk = back((t - (show ? T.ni - 0.1 : 0.2)) / 0.35);
  const sub = act > 0 ? HAB_T[act - 1] : '';
  const sk = act > 0 ? back((t - HAB[act - 1]) / 0.3) : 0;
  return (
    <>
      <AbsoluteFill style={{background: 'linear-gradient(rgba(25,12,5,0.62), rgba(25,12,5,0.25) 250px, rgba(25,12,5,0) 400px)', pointerEvents: 'none'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 122, textAlign: 'center', transform: `scale(${clamp(tk, 0, 1.15)})`, fontFamily: SERIF, fontSize: 62, color: GOLD, textShadow: '3px 3px 0 #2A1E16, -3px 3px 0 #2A1E16, 3px -3px 0 #2A1E16, -3px -3px 0 #2A1E16, 0 4px 0 #2A1E16, 0 -4px 0 #2A1E16, 4px 0 0 #2A1E16, -4px 0 0 #2A1E16, 0 10px 12px rgba(0,0,0,0.45)', letterSpacing: 2}}>{title}</div>
      {show && (
        <svg width={1080} height={120} style={{position: 'absolute', left: 0, top: 200}} viewBox="0 0 1080 120">
          <path d="M180,60 L900,60" stroke={CREAM} strokeWidth={4} opacity={0.6} />
          {act > 0 && <path d={`M180,60 L${180 + (act - 1) * 120},60`} stroke={GOLD} strokeWidth={7} />}
          {Array.from({length: 7}, (_, i) => {
            const n = i + 1;
            const x = 180 + i * 120;
            const on = n === act;
            const done = n < act;
            const pulse = tease && n === 7 ? 1 + 0.12 * Math.sin(t * 10) : 1;
            const pop = on ? clamp(back((t - HAB[i]) / 0.3), 0, 1.25) : 1;
            const sz = (on ? 64 : 44) * pop * pulse;
            return (
              <g key={n} transform={`translate(${x},60)`}>
                {on && <circle r={52} fill={BURG} opacity={0.35} />}
                <rect x={-sz / 2} y={-sz / 2} width={sz} height={sz} transform="rotate(45)" fill={on ? BURG : done ? GOLD : tease && n === 7 ? BURG : 'rgba(0,0,0,0.45)'} stroke={on ? GOLD : CREAM} strokeWidth={on ? 5 : 3} />
                <text y={on ? 13 : 10} textAnchor="middle" fontFamily={SERIF} fontSize={on ? 38 : 28} fill={on || (tease && n === 7) ? '#fff' : done ? INK : CREAM}>{tease && n === 7 ? '?' : n}</text>
              </g>
            );
          })}
        </svg>
      )}
      {act > 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center'}}>
          <div style={{transform: `scale(${clamp(sk, 0, 1.2)})`, background: BURG, color: CREAM, fontFamily: SERIF, fontSize: 50, padding: '6px 34px 10px', borderRadius: 14, border: `4px solid ${GOLD}`, boxShadow: '0 8px 0 rgba(0,0,0,0.35)'}}>
            #{act} · {sub}
          </div>
        </div>
      )}
    </>
  );
};

const Captions: React.FC<{t: number}> = ({t}) => {
  const cur = CAPS.find((c, i) => t >= c.start - 0.05 && t < Math.min((CAPS[i + 1]?.start ?? 999) - 0.02, c.end + 0.5));
  if (!cur) return null;
  const ph = CAPS.filter((c) => c.phrase === cur.phrase);
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 1400, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 22px'}}>
      {ph.map((c, k) => (
        <span key={k} style={{display: 'inline-block', transformOrigin: '50% 80%', transform: `translateY(${t >= c.start - 0.05 ? -14 * Math.exp(-(t - c.start + 0.05) * 14) : 0}px)`, fontFamily: SANS, fontWeight: 800, fontSize: 64, color: c.key && t >= c.start - 0.04 ? YEL : '#fff', WebkitTextStroke: '9px #000', paintOrder: 'stroke fill', textShadow: '0 5px 8px rgba(0,0,0,0.6)', lineHeight: 1.2, opacity: t >= c.start - 0.05 ? 1 : 0.4}}>
          {c.text.replace(/[,]+$/, '')}
        </span>
      ))}
    </div>
  );
};
const Grain: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'multiply', opacity: 0.16}}>
    <svg width={1080} height={1920}>
      <filter id="gr">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(t * 12) % 7} />
        <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.15  0 0 0 0.9 0" />
      </filter>
      <rect width={1080} height={1920} filter="url(#gr)" />
    </svg>
  </AbsoluteFill>
);
const Motes: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {Array.from({length: 14}, (_, i) => {
      const u = (t * (0.02 + (i % 5) * 0.01) + i * 0.137) % 1;
      const r = 5 + (i % 4) * 5;
      return <div key={i} style={{position: 'absolute', left: ((i * 173) % 1080) + Math.sin(t * 0.7 + i) * 40, top: 1900 - u * 1900, width: r * 2, height: r * 2, borderRadius: r, background: 'radial-gradient(circle, rgba(255,226,160,0.8), rgba(255,226,160,0) 70%)', opacity: Math.sin(u * Math.PI) * 0.8}} />;
    })}
  </AbsoluteFill>
);
const Micro: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', left: 40, top: 1800, fontFamily: SANS, fontWeight: 600, fontSize: 22, color: '#fff', background: 'rgba(0,0,0,0.45)', borderRadius: 10, padding: '5px 14px'}}>{text}</div>
);

/* ---------------- scenes ---------------- */
type SP = {t: number; T: number; d: number};
// hook: Farah tired at the office desk → smiles at "7 tabiat"
const S0: React.FC<SP> = ({t, T: tt, d}) => {
  const shot = tt < T.berat - 0.5 ? 0 : tt < T.ni - 0.1 ? 1 : 2;
  return (
    <>
      {shot === 0 && (
        <Shot t={t} d={T.berat - 0.5} z0={1} z1={1.1} oy={900}>
          <Office t={tt} />
          <Farah x={540} y={800} s={1.45} t={tt} face="tired" />
          <LaptopBack />
        </Shot>
      )}
      {shot === 1 && (
        <Shot t={tt - T.berat + 0.5} d={4.5} z0={1.5} z1={1.7} ox={540} oy={820}>
          <Office t={tt} />
          <Farah x={540} y={800} s={1.45} t={tt} face="tired" arm="temple" />
          <LaptopBack />
        </Shot>
      )}
      {shot === 2 && (
        <Shot t={tt - T.ni + 0.1} d={2.8} z0={1.2} z1={1.1} oy={850}>
          <Office t={tt} />
          <Farah x={540} y={800} s={1.45} t={tt} face="happy" />
          <LaptopBack glow={0.5} />
        </Shot>
      )}
      <Pill t={tt} at={T.lapan - 0.05} until={T.berat - 0.55} text="8 JAM / HARI" x={540} y={560} bg={YEL} size={52} rot={-3} />
      <Pill t={tt} at={T.berat - 0.05} until={T.ni - 0.15} text="BERAT" x={270} y={640} bg="#FFD9C2" rot={-6} />
      <Pill t={tt} at={T.kering - 0.05} until={T.ni - 0.15} text="KERING" x={810} y={640} bg="#FFD9C2" rot={5} />
      <Big t={tt} at={T.segar - 0.1} text="SEGAR BALIK!" y={520} size={96} />
    </>
  );
};
// #7 tease: mystery box, blurred real jar peeking
const S1: React.FC<SP> = ({t, T: tt}) => {
  const open = ease((tt - T.kotak + 0.1) / 0.5) * 0.8;
  const wob = Math.sin(tt * 18) * 3 * (1 - open);
  return (
    <>
      <Shot
        t={t}
        d={2.9}
        z0={1.05}
        z1={1.25}
        oy={950}
        over={
          open > 0.05 && (
            <div style={{position: 'absolute', left: 400, top: 830, width: 280, height: 150, overflow: 'hidden', borderRadius: 30, opacity: open}}>
              <Img src={staticFile('charmix/emas.jpg')} style={{width: 280, height: 500, objectFit: 'cover', marginTop: -230, filter: 'blur(14px) brightness(1.2)'}} />
            </div>
          )
        }
      >
        <rect width={1080} height={1920} fill="#D9B27C" />
        <rect x={0} y={1050} width={1080} height={870} fill="#9A6A42" />
        <ellipse cx={540} cy={1200} rx={330} ry={50} fill="#000" opacity={0.25} />
        <g transform={`rotate(${wob},540,1100)`}>
          <Box7 x={540} y={1000} s={1.5} open={open} glow={open} />
        </g>
        {[0, 1, 2].map((i) => (
          <text key={i} x={300 + i * 240} y={680 - Math.abs(Math.sin(tt * 4 + i)) * 40} textAnchor="middle" fontFamily={SERIF} fontSize={110} fill={BURG} stroke={CREAM} strokeWidth={5} paintOrder="stroke">?</text>
        ))}
      </Shot>
      <Big t={tt} at={T.tunggu - 0.1} text="TUNGGU..." y={1180} size={90} col={CREAM} />
    </>
  );
};
// #1 20-20-20: window, look far
const H1: React.FC<SP> = ({t, T: tt}) => {
  const close = tt >= T.setiap - 0.1;
  const left = clamp(Math.ceil(20 - (tt - T.saat) * 6), 0, 20);
  return (
    <>
      <Shot t={close ? tt - T.setiap : t} d={close ? 3 : 2.7} z0={close ? 1.35 : 1} z1={close ? 1.45 : 1.08} ox={close ? 360 : 540} oy={close ? 1000 : 900}>
        <Skyline t={tt} />
        <Farah x={300} y={1120} s={1.35} t={tt} face="calm" look={1} />
        {tt > T.pandang && <path d={`M${370},1120 Q640,${960} ${lerp(420, 900, ease((tt - T.pandang) / 0.8))},${lerp(1100, 900, ease((tt - T.pandang) / 0.8))}`} stroke={CREAM} strokeWidth={8} strokeDasharray="22 16" fill="none" />}
      </Shot>
      <Big t={tt} at={HAB[0] + 0.1} until={T.setiap - 0.15} text={'20 · 20 · 20'} y={620} size={120} />
      <Pill t={tt} at={T.setiap - 0.05} text="SETIAP 20 MINIT" x={540} y={540} bg={CREAM} size={46} />
      <Pill t={tt} at={T.pandang - 0.05} text="PANDANG JAUH" x={760} y={700} bg={YEL} rot={4} />
      {tt >= T.saat - 0.1 && (
        <div style={{position: 'absolute', left: 740, top: 800, width: 180, height: 180, borderRadius: 90, background: BURG, border: `6px solid ${GOLD}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${clamp(back((tt - T.saat + 0.1) / 0.3), 0, 1.2)})`, boxShadow: '0 8px 0 rgba(0,0,0,0.35)'}}>
          <div style={{fontFamily: SERIF, fontSize: 80, color: CREAM, lineHeight: 1}}>{left}</div>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 26, color: GOLD}}>SAAT</div>
        </div>
      )}
    </>
  );
};
// #2 blink on purpose: face close-up at the laptop
const H2: React.FC<SP> = ({t, T: tt}) => {
  const forced = Math.max(...[T.kelip, T.berkelip].map((p) => (tt >= p - 0.05 && tt < p + 0.75 ? Math.sin(clamp((tt - p + 0.05) / 0.8) * Math.PI) : 0)));
  return (
    <>
      <Shot t={t} d={3.6} z0={2.1} z1={2.3} ox={540} oy={800}>
        <Office t={tt} />
        <Farah x={540} y={800} s={1.45} t={tt} face="calm" shut={forced} />
        <ellipse cx={540} cy={820} rx={260} ry={220} fill="#BFE3FF" opacity={0.15} />
      </Shot>
      <Pill t={tt} at={T.kelip - 0.05} text="KELIP PENUH · PERLAHAN" x={540} y={1240} bg={YEL} />
      <Pill t={tt} at={T.depan - 0.05} text="DEPAN SKRIN = KURANG KELIP" x={540} y={520} bg={CREAM} size={36} />
    </>
  );
};
// #3 don't rub; dab gently with a clean tissue
const H3: React.FC<SP> = ({t, T: tt}) => {
  const dab = tt > T.lap ? Math.sin(tt * 7) * 4 : 0;
  return (
    <>
      <Shot t={t} d={3.6} z0={1.9} z1={2.15} ox={470} oy={820}>
        <Office t={tt} />
        <g transform={`translate(0,${dab})`}>
          <Farah x={540} y={800} s={1.45} t={tt} face="calm" arm={tt > T.lap - 0.2 ? 'tissue' : 'none'} />
        </g>
        {tt > T.tisu && <circle cx={500} cy={850} r={90 + Math.sin(tt * 8) * 6} fill="none" stroke={YEL} strokeWidth={8} />}
      </Shot>
      <Mark t={tt} at={T.tenyeh - 0.05} x={540} y={540} text="JANGAN TENYEH" />
      <Mark t={tt} at={T.lap - 0.05} x={540} y={1250} ok text="LAP PERLAHAN · TISU BERSIH" />
    </>
  );
};
// #4 screen an arm's length away, brightness like the room
const H4: React.FC<SP> = ({t, T: tt}) => {
  const dim = ease((tt - T.cerah) / 0.6);
  return (
    <>
      <Shot t={t} d={3.3} z0={1.05} z1={1.15} oy={1000}>
        <Office t={tt} />
        <Farah x={290} y={880} s={1.15} t={tt} face="calm" look={1} />
        {/* side-view laptop on the desk */}
        <g>
          <path d="M700,1180 L980,1180 L990,1196 L690,1196 Z" fill="#9AA1AB" stroke={INK} strokeWidth={6} />
          <path d="M700,1182 L760,880 L790,886 L732,1182 Z" fill="#BFC5CE" stroke={INK} strokeWidth={6} />
          <path d="M790,886 L732,1182" stroke={`rgba(160,210,255,${0.9 - dim * 0.5})`} strokeWidth={10} />
          <ellipse cx={700} cy={1000} rx={180} ry={200} fill="#BFE3FF" opacity={0.28 - dim * 0.18} />
        </g>
        {/* lamp */}
        <g transform="translate(980,1180)">
          <path d="M0,0 L0,-220 L-80,-300" stroke={INK} strokeWidth={10} fill="none" />
          <path d="M-130,-330 L-40,-270 L-90,-230 Z" fill={GOLD} stroke={INK} strokeWidth={5} />
        </g>
        {tt > T.sehasta - 0.2 && (
          <g opacity={ease((tt - T.sehasta + 0.2) / 0.3)}>
            <path d="M380,900 L720,900" stroke={YEL} strokeWidth={8} />
            <path d="M380,875 L380,925 M720,875 L720,925" stroke={YEL} strokeWidth={8} />
          </g>
        )}
      </Shot>
      <Pill t={tt} at={T.sehasta - 0.1} text="SEHASTA" x={550} y={800} bg={YEL} size={46} />
      <Pill t={tt} at={T.cerah - 0.05} text="CERAH = IKUT BILIK" x={540} y={1250} bg={CREAM} />
    </>
  );
};
// #5 phone away before sleep
const H5: React.FC<SP> = ({t, T: tt}) => (
  <>
    <Shot t={t} d={2.3} z0={1.0} z1={1.1} oy={1000}>
      <Bedroom t={tt} />
      <ellipse cx={260} cy={1150} rx={190} ry={70} fill="#F3EEE2" stroke={INK} strokeWidth={6} />
      <Farah x={290} y={1100} s={0.95} t={tt} face="sleep" rot={-78} />
      <path d="M380,1120 Q700,1060 1080,1110 L1080,1920 L360,1920 Z" fill="#6C77B8" stroke={INK} strokeWidth={6} />
      <path d="M420,1200 Q700,1150 1080,1190" stroke="#8D97D2" strokeWidth={6} fill="none" />
      {tt > T.telefon && <path d="M420,1000 Q640,760 800,700" stroke={CREAM} strokeWidth={7} strokeDasharray="18 14" fill="none" />}
      {[0, 1, 2].map((i) => {
        const u = (tt * 0.6 + i / 3) % 1;
        return (
          <text key={i} x={360 + u * 90} y={960 - u * 200} fontFamily={SERIF} fontSize={50 + i * 10} fill={CREAM} opacity={Math.sin(u * Math.PI)}>z</text>
        );
      })}
    </Shot>
    <Pill t={tt} at={T.telefon - 0.05} text="TELEFON JAUH DARI KATIL" x={640} y={560} bg={YEL} size={38} />
  </>
);
// #6 sunglasses in the hot sun
const H6: React.FC<SP> = ({t, T: tt}) => {
  const bob = Math.abs(Math.sin(tt * 5)) * -12;
  return (
    <>
      <Shot t={t} d={2.8} z0={1.0} z1={1.12} oy={1000}>
        <Street t={tt} />
        <Farah x={540} y={960 + bob} s={1.35} t={tt} face="happy" shades={tt > T.cermin - 0.2} />
      </Shot>
      <Pill t={tt} at={T.panas - 0.05} text="PANAS TERIK" x={820} y={700} bg="#FF9F43" rot={5} />
      <Pill t={tt} at={T.cermin - 0.05} text="CERMIN MATA HITAM" x={540} y={1250} bg={YEL} />
    </>
  );
};
// callback: Farah with the box → #7 reveal (real jar photo pops out)
const C7: React.FC<SP> = ({t, T: tt}) => {
  const open = ease((tt - T.charmix + 0.3) / 0.4);
  const k = clamp(back((tt - T.charmix + 0.1) / 0.4), 0, 1.15);
  return (
    <>
      <Shot
        t={t}
        d={3.6}
        z0={1.0}
        z1={1.12}
        oy={1000}
        over={
          tt > T.charmix - 0.1 && (
            <div style={{position: 'absolute', left: 820, top: 620, width: 340, height: 340, transform: `translate(-50%,-50%) scale(${k}) rotate(${-4 + Math.sin(tt * 2) * 2}deg)`, borderRadius: 40, overflow: 'hidden', border: `8px solid ${GOLD}`, boxShadow: '0 0 60px rgba(255,220,130,0.9), 0 12px 0 rgba(0,0,0,0.35)'}}>
              <Img src={staticFile('charmix/emas.jpg')} style={{width: 340, height: 604, objectFit: 'cover', marginTop: -160}} />
            </div>
          )
        }
      >
        <Living t={tt} />
        <Farah x={540} y={860} s={1.25} t={tt} face="smirk" arm="box" />
        <Box7 x={540} y={1400} s={0.95} open={open} glow={open} />
      </Shot>
    </>
  );
};
// demo: real photos/clips
const D1: React.FC<SP> = ({t, T: tt}) => (
  <>
    <Photo src="charmix/dua.jpg" z={lerp(1.0, 1.12, t / 2.8)} fy={0.55} />
    <Pill t={tt} at={T.emas - 0.05} text="EMAS · SEGAR" x={300} y={620} bg={GOLD} size={44} rot={-4} />
    <Pill t={tt} at={T.biru - 0.05} text="BIRU · LEMBAP" x={790} y={760} bg="#9ED8FF" size={44} rot={4} />
  </>
);
const D2: React.FC<SP> = ({T: tt}) => (
  <>
    <Clip src="charmix/v_emas.mp4" at={T.tampal - 0.1} />
    <Pill t={tt} at={T.tampal - 0.05} text="TAMPAL MASA REHAT" x={540} y={560} bg={YEL} size={44} />
  </>
);
const D3: React.FC<SP> = ({T: tt}) => (
  <>
    <Clip src="charmix/v_patch.mp4" at={T.gel - 0.1} />
    <Pill t={tt} at={T.gel - 0.05} text="IKUT LENGKUNG" x={540} y={540} bg={CREAM} size={44} />
    <Pill t={tt} at={T.sejuk - 0.05} text="SEJUK" x={540} y={1250} bg="#9ED8FF" size={56} />
  </>
);
// social proof
const Star: React.FC<{s?: number}> = ({s = 26}) => <span style={{color: '#FBBF24', fontSize: s}}>★</span>;
const P1: React.FC<SP> = ({t, T: tt}) => {
  const up = ease((tt - T.ada + 0.2) / 0.4);
  return (
    <>
      <Photo src="charmix/dua.jpg" z={lerp(1.15, 1.25, t / 7)} filter="blur(6px) brightness(0.55)" />
      <div style={{position: 'absolute', left: 0, right: 0, top: lerp(640, 470, up), textAlign: 'center', transform: `scale(${clamp(back((tt - T.k232 + 0.1) / 0.35), 0, 1.15) * lerp(1, 0.7, up)})`}}>
        <div style={{fontFamily: SERIF, fontSize: 170, color: GOLD, textShadow: '3px 3px 0 #2A1E16, -3px 3px 0 #2A1E16, 3px -3px 0 #2A1E16, -3px -3px 0 #2A1E16, 0 4px 0 #2A1E16, 0 -4px 0 #2A1E16, 4px 0 0 #2A1E16, -4px 0 0 #2A1E16, 0 10px 12px rgba(0,0,0,0.45)', lineHeight: 1}}>{(Math.round(lerp(0, 232.4, ease((tt - T.k232) / 1.3)) * 10) / 10).toFixed(1)}K</div>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 56, color: CREAM, WebkitTextStroke: `7px ${INK}`, paintOrder: 'stroke fill'}}>TERJUAL</div>
      </div>
      {tt > T.rating - 0.1 && (
        <div style={{position: 'absolute', left: 90, right: 90, top: lerp(1000, 800, up), transform: `scale(${clamp(back((tt - T.rating + 0.1) / 0.3), 0, 1.1)})`, background: '#fff', borderRadius: 22, padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 16, fontFamily: SANS, boxShadow: '0 10px 30px rgba(0,0,0,0.4)'}}>
          <div style={{width: 64, height: 64, borderRadius: 32, background: '#0B74D1', color: '#fff', fontWeight: 900, fontSize: 32, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>C</div>
          <div>
            <div style={{fontWeight: 800, fontSize: 30, color: '#111'}}>CHARMIX Eye Mask</div>
            <div style={{fontSize: 27, color: '#444'}}>
              <Star s={27} /> <b>4.8</b> (35.3K penilaian)
            </div>
          </div>
        </div>
      )}
      {tt > T.ada - 0.15 && (
        <div style={{position: 'absolute', left: 70, right: 70, top: 980, transform: `translateY(${(1 - clamp(back((tt - T.ada + 0.15) / 0.35), 0, 1.1)) * 80}px)`, opacity: clamp((tt - T.ada + 0.15) / 0.15), background: '#fff', borderRadius: 24, padding: '22px 28px', boxShadow: '0 16px 40px rgba(0,0,0,0.45)', fontFamily: SANS}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
            <div style={{width: 52, height: 52, borderRadius: 26, background: '#CBD5E1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 24, color: '#334155'}}>H</div>
            <div>
              <div style={{fontWeight: 800, fontSize: 28, color: '#111'}}>H**y D**e</div>
              <div style={{fontSize: 20, color: '#666'}}>
                <Star s={22} />
                <Star s={22} />
                <Star s={22} />
                <Star s={22} />
                <Star s={22} /> · Hydra Blue
              </div>
            </div>
          </div>
          <div style={{marginTop: 12, fontSize: 30, lineHeight: 1.45, color: '#222', fontWeight: 500}}>
            first pakai mmng <span style={{background: 'linear-gradient(transparent 20%, #FDE047 20%)', fontWeight: 700}}>rasa sgt sejuk kat mata</span>. 1pcs tu sgt{' '}
            <span style={{background: 'linear-gradient(transparent 20%, #FDE047 20%)', fontWeight: 700}}>ringan dan mudah di adjust</span> bila dah pkai kt bawah mata...
          </div>
        </div>
      )}
      <Micro text="Keputusan individu mungkin berbeza-beza" />
    </>
  );
};
// CTA: Farah with gold patches points down to the bag
const E1: React.FC<SP> = ({t, T: tt}) => {
  const pulse = 1 + 0.07 * Math.sin(tt * 9);
  const bag = tt > T.tekan - 0.3;
  return (
    <>
      <Shot
        t={t}
        d={3.5}
        z0={1.08}
        z1={1.0}
        oy={1000}
        over={
          <div style={{position: 'absolute', left: 700, top: 760, width: 300, height: 380, transform: `rotate(6deg) scale(${clamp(back(t / 0.4), 0, 1.1)})`, borderRadius: 24, overflow: 'hidden', border: `7px solid ${CREAM}`, boxShadow: '0 12px 0 rgba(0,0,0,0.3)'}}>
            <Img src={staticFile('charmix/dua.jpg')} style={{width: 300, height: 533, objectFit: 'cover', marginTop: -80}} />
          </div>
        }
      >
        <Living t={tt} />
        <Farah x={420} y={880} s={1.25} t={tt} face="happy" patch={1} arm="thumb" />
      </Shot>
      <Big t={tt} at={T.l6 - 0.05} text={'KAU NAK MULA\nNOMBOR BERAPA?'} y={470} size={78} col={CREAM} />
      {bag && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <path d={`M540,1560 L540,${1660 + Math.sin(tt * 8) * 10}`} stroke={YEL} strokeWidth={18} strokeLinecap="round" />
          <path d={`M500,${1625 + Math.sin(tt * 8) * 10} L540,${1668 + Math.sin(tt * 8) * 10} L580,${1625 + Math.sin(tt * 8) * 10}`} stroke={YEL} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <g transform={`translate(540,1735) scale(${pulse})`}>
            <rect x={-42} y={-34} width={84} height={70} rx={12} fill={YEL} stroke="#111" strokeWidth={5} />
            <path d="M-18,-34 Q-18,-58 0,-58 Q18,-58 18,-34" fill="none" stroke="#111" strokeWidth={5} />
          </g>
        </svg>
      )}
    </>
  );
};

const PLAN: [number, number, React.FC<SP>][] = [
  [0, T.l1 - 0.1, S0],
  [T.l1 - 0.1, HAB[0], S1],
  [HAB[0], HAB[1], H1],
  [HAB[1], HAB[2], H2],
  [HAB[2], HAB[3], H3],
  [HAB[3], HAB[4], H4],
  [HAB[4], HAB[5], H5],
  [HAB[5], HAB[6], H6],
  [HAB[6], T.l4 - 0.1, C7],
  [T.l4 - 0.1, T.tampal - 0.1, D1],
  [T.tampal - 0.1, T.gel - 0.1, D2],
  [T.gel - 0.1, T.l5 - 0.1, D3],
  [T.l5 - 0.1, T.l6 - 0.1, P1],
  [T.l6 - 0.1, 99, E1],
];

export const Mata7Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const si = PLAN.findIndex(([a, b]) => t >= a && t < b);
  const since = si >= 0 ? t - PLAN[si][0] : 9;
  const whip = si > 0 && since < 0.2 ? Math.pow(1 - since / 0.2, 2) : 0;
  const flash = si > 0 && since < 0.1 ? 1 - since / 0.1 : 0;
  const live = si >= 9 && si <= 12;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${1 + whip * 0.22})`, filter: whip > 0.02 ? `blur(${whip * 12}px)` : undefined}}>
        {PLAN.map(([a, b, Scene], i) => (t >= a && t < b ? <Scene key={i} t={t - a} T={t} d={b - a} /> : null))}
      </AbsoluteFill>
      {!live && <Grain t={t} />}
      <Motes t={t} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(40,20,5,0.5) 100%)', pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: '#FFF3D6', opacity: flash * 0.35, pointerEvents: 'none'}} />
      <Hud t={t} />
      <Captions t={t} />
      {!(si === 12) && <Micro text="Kesan berbeza bagi setiap individu" />}
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('mata7/audio.mp3')} />
    </AbsoluteFill>
  );
};
