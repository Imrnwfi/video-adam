// GoSmell11 v2 — Style 11 Blueprint Mythbuster: "Bau ketiak masam bukan sebab peluh busuk".
// Every beat: own environment + mood, moving camera (push / pull / pan / dutch / whip), close-ups & inserts.
import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import caps from './captions-gosmell11.json';
import {Amir, AmirProps, INK} from './g11/Amir';
import {Env, EnvK} from './g11/env11';
import {BigX, Blueprint, Caption11, CapWord, CheckRow, GRN, Grain, Label, Pop, RED, RedCircle, Tag, Warn, YEL} from './g11/ui11';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';

export const GOSMELL11_S = 60.7;
const W = caps as CapWord[];
const wt = (line: number, word: string, n = 0) => {
  const m = W.filter((w) => w.line === line && w.text.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(word.toLowerCase()));
  return (m[n] ?? m[0] ?? W.find((w) => w.line === line)!).start;
};
const ls = (line: number) => W.find((w) => w.line === line)!.start;
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (k: number) => k * k * (3 - 2 * k);
const eo = (k: number) => 1 - Math.pow(1 - k, 3);
export const BOT = (k: string) => `gosmell11/${k}.png`;
export const BOT_AR = 1508 / 415;

/* Amir placement helpers: by top-left, by face centre, by left armpit */
type AP = AmirProps & {x: number; y: number; flip?: boolean};
export const A: React.FC<AP> = ({x, y, flip, ...p}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: flip ? 'scaleX(-1)' : undefined, transformOrigin: `${p.w / 2}px 0`}}>
    <Amir {...p} />
  </div>
);
export const AFace: React.FC<AmirProps & {cx: number; cy: number; flip?: boolean}> = ({cx, cy, ...p}) => <A x={cx - p.w / 2} y={cy - 0.38 * p.w} {...p} />;
export const APit: React.FC<AmirProps & {cx: number; cy: number}> = ({cx, cy, ...p}) => <A x={cx - 0.34 * p.w} y={cy - 0.7 * p.w} {...p} />;

export const Bottle: React.FC<{k?: string; x: number; y: number; h: number; t: number; rot?: number; float?: boolean; shadow?: boolean; o?: number}> = ({k = 'original', x, y, h, t, rot = 0, float = true, shadow = true, o = 1}) => {
  const fy = float ? Math.sin(t * 2.2) * 10 : 0;
  return (
    <div style={{position: 'absolute', left: x - h / BOT_AR / 2, top: y - h / 2 + fy, transform: `rotate(${rot}deg)`, opacity: o}}>
      {shadow && <div style={{position: 'absolute', left: '5%', right: '5%', bottom: -26 - fy, height: 36, borderRadius: '50%', background: 'rgba(5,15,40,0.5)', filter: 'blur(6px)'}} />}
      <Img src={staticFile(BOT(k))} style={{height: h, width: h / BOT_AR, filter: 'drop-shadow(0 0 26px rgba(255,255,255,0.35))'}} />
    </div>
  );
};
export const Mist: React.FC<{t: number; at: number; x: number; y: number; dir?: number; dur?: number; color?: string; n?: number; spread?: number}> = ({t, at, x, y, dir = 1, dur = 0.9, color = '#FFFFFF', n = 26, spread = 1}) => {
  if (t < at || t > at + dur + 0.9) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      {Array.from({length: n}, (_, i) => {
        const r = (Math.sin(i * 91.7) + 1) / 2;
        const r2 = (Math.sin(i * 37.3) + 1) / 2;
        const born = at + (i / n) * dur;
        const u = (t - born) / 0.9;
        if (u < 0 || u > 1) return null;
        const a = (r - 0.5) * 0.8;
        const d = (60 + u * (220 + r2 * 140)) * spread;
        return <circle key={i} cx={x + dir * Math.cos(a) * d} cy={y + Math.sin(a) * d - u * 30} r={6 + u * 26 * r2} fill={color} opacity={(1 - u) * 0.6} />;
      })}
    </svg>
  );
};
export const Bubble: React.FC<{at: number; text: string; x: number; y: number; tx: number; ty: number; size?: number; bg?: string}> = ({at, text, x, y, tx, ty, size = 96, bg = YEL}) => {
  const f = useCurrentFrame();
  if (f < at * 30) return null;
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d={`M${x - 40} ${y + 20} L ${tx} ${ty} L ${x + 40} ${y + 30} Z`} fill={bg} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      </svg>
      <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)'}}>
        <Pop at={at}>
          <div style={{background: bg, border: `8px solid ${INK}`, borderRadius: 60, padding: '16px 40px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: size, color: INK, whiteSpace: 'nowrap', boxShadow: `8px 8px 0 ${INK}`}}>{text}</div>
        </Pop>
      </div>
    </>
  );
};
export const Motion: React.FC<{t: number; t0: number; t1: number; x: number; y: number; h: number}> = ({t, t0, t1, x, y, h}) => {
  const o = 1 - lin(t, t0, t1);
  if (o <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: 7}, (_, i) => <line key={i} x1={x + 20 + (i % 3) * 40} y1={y + (i * h) / 7} x2={x + 220 + (i % 3) * 60} y2={y + (i * h) / 7} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={o * 0.8} />)}
    </svg>
  );
};

/* ---------- microscopic skin with dividing bacteria ---------- */
const BAC: [number, number][] = [
  [420, 1080], [640, 1070], [300, 1050], [760, 1040], [520, 1020], [230, 1070], [860, 1075], [380, 1010],
  [700, 1000], [600, 1050], [470, 980], [820, 990], [280, 990], [560, 960], [350, 950], [740, 955],
];
export const Bac: React.FC<{x: number; y: number; s: number; t: number; i: number; mad?: boolean}> = ({x, y, s, t, i, mad}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 6 + i) * 4}) scale(${s}) rotate(${Math.sin(t * 2 + i) * 10})`}>
    {[0, 50, 100, 150, 200, 250, 300].map((a) => (
      <line key={a} x1={0} y1={0} x2={Math.cos(((a + t * 60) * Math.PI) / 180) * 46} y2={Math.sin(((a + t * 60) * Math.PI) / 180) * 46} stroke={INK} strokeWidth={5} strokeLinecap="round" />
    ))}
    <ellipse rx={36} ry={32} fill="#7BD650" stroke={INK} strokeWidth={6} />
    <ellipse cx={-12} cy={-14} rx={10} ry={6} fill="#B5F08F" />
    <circle cx={-11} cy={-4} r={8} fill="#FFF" stroke={INK} strokeWidth={3} />
    <circle cx={11} cy={-4} r={8} fill="#FFF" stroke={INK} strokeWidth={3} />
    <circle cx={-9} cy={-3} r={3.5} fill={INK} />
    <circle cx={13} cy={-3} r={3.5} fill={INK} />
    <path d={mad ? 'M-12 16 Q 0 6 12 16' : 'M-12 11 Q 0 24 12 11'} stroke={INK} strokeWidth={4} fill="none" />
  </g>
);
export const Skin: React.FC<{t: number; gen: number; sweat: number; cover?: number; iris?: number}> = ({t, gen, sweat, cover = 0, iris = 1}) => {
  // gen: 0..4 continuous → 1,2,4,8,16 bacteria with split animation
  const gi = Math.floor(gen);
  const fr = gen - gi;
  const n = Math.min(16, Math.pow(2, gi));
  const R = 430 * iris;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <clipPath id="lens">
          <circle cx={540} cy={1000} r={R} />
        </clipPath>
        <pattern id="cells" width={70} height={46} patternUnits="userSpaceOnUse">
          <path d="M0 23 L 18 0 L 52 0 L 70 23 L 52 46 L 18 46 Z" fill="none" stroke="#A9653A" strokeWidth={3} />
        </pattern>
      </defs>
      <circle cx={540} cy={1000} r={R + 14} fill="#0F2A52" stroke={INK} strokeWidth={14} />
      <g clipPath="url(#lens)">
        <rect x={0} y={500} width={1080} height={1000} fill="#E4F0FB" />
        {Array.from({length: 8}, (_, i) => <circle key={i} cx={150 + i * 110} cy={640 + Math.sin(t + i) * 30} r={20 + (i % 3) * 10} fill="#CFE2F4" />)}
        <path d="M100 1120 Q 300 1090 540 1120 T 980 1110 L 980 1500 L 100 1500 Z" fill="#D9925E" stroke={INK} strokeWidth={8} />
        <path d="M100 1120 Q 300 1090 540 1120 T 980 1110 L 980 1500 L 100 1500 Z" fill="url(#cells)" />
        <path d="M100 1250 Q 320 1225 540 1250 T 980 1235 L 980 1500 L 100 1500 Z" fill="#C27A47" stroke={INK} strokeWidth={5} />
        {/* sweat gland coil + duct */}
        <path d="M540 1430 q -40 -10 -30 20 q 10 30 50 10 q 40 -20 10 -40 q -30 -10 -30 20 L 540 1130" fill="none" stroke="#5FA8E0" strokeWidth={16} strokeLinecap="round" />
        <path d="M540 1430 q -40 -10 -30 20 q 10 30 50 10 q 40 -20 10 -40 q -30 -10 -30 20 L 540 1130" fill="none" stroke="#BFE6FF" strokeWidth={6} strokeLinecap="round" />
        {/* hair follicles */}
        {[280, 790].map((x) => (
          <g key={x}>
            <path d={`M${x} 1320 Q ${x - 10} 1180 ${x + 20} 1040 Q ${x + 50} 880 ${x + 30} 700`} stroke="#2A1E14" strokeWidth={12} fill="none" strokeLinecap="round" />
            <ellipse cx={x} cy={1330} rx={28} ry={36} fill="#A0592C" stroke={INK} strokeWidth={6} />
          </g>
        ))}
        {/* sweat droplets rising out of pore */}
        {Array.from({length: 6}, (_, i) => {
          const u = (t * 0.6 + i / 6) % 1;
          return sweat > 0 ? <path key={i} d={`M${540 + (i - 2.5) * 80 * u} ${1100 - u * 60} q 18 22 0 36 q -18 -14 0 -36 Z`} fill="#BFE6FF" stroke={INK} strokeWidth={4} opacity={sweat * Math.min(1, (1 - u) * 4)} /> : null;
        })}
        {/* bacteria: each splits into two */}
        {Array.from({length: Math.min(16, n * 2)}, (_, i) => {
          const parent = i % n;
          const child = i >= n;
          if (child && (gi >= 4 || fr < 0.55)) return null;
          const [px, py] = BAC[parent];
          const [cx, cy] = BAC[Math.min(15, parent + n)];
          const k = child ? ease(lin(fr, 0.55, 1)) : 0;
          const pinch = !child && gi < 4 && fr > 0.25 && fr < 0.6 ? Math.sin(((fr - 0.25) / 0.35) * Math.PI) : 0;
          return (
            <g key={i} transform={`scale(${1 + pinch * 0.12} ${1 - pinch * 0.1})`} style={{transformOrigin: `${px}px ${py}px`}}>
              <Bac x={child ? px + (cx - px) * k : px} y={child ? py + (cy - py) * k : py} s={child ? 0.6 + 0.4 * k : 1} t={t} i={i} mad={cover > 0} />
            </g>
          );
        })}
        {/* stink molecules rising */}
        {gen > 1.5 &&
          Array.from({length: 7}, (_, k) => {
            const u = (t * 0.45 + k / 7) % 1;
            const x = 220 + k * 105 + Math.sin(t * 3 + k) * 20;
            return (
              <g key={k} transform={`translate(${x} ${980 - u * 420})`} opacity={Math.min(1, (gen - 1.5)) * Math.sin(u * Math.PI)}>
                <circle r={22} fill="#A6D96A" stroke={INK} strokeWidth={4} />
                <circle cx={22} cy={-10} r={14} fill="#A6D96A" stroke={INK} strokeWidth={4} />
                <path d="M-8 2 q 8 -6 16 0" stroke={INK} strokeWidth={3} fill="none" />
              </g>
            );
          })}
        {/* thick perfume cloud covering */}
        {cover > 0 &&
          [0, 1, 2, 3, 4].map((k) => (
            <path key={k} d={`M80 ${1010 - k * 70} Q 240 ${950 - k * 70 + Math.sin(t * 2 + k) * 14} 380 ${1000 - k * 70} T 660 ${1000 - k * 70} T 1000 ${1000 - k * 70} L 1000 ${1060 - k * 70} L 80 ${1060 - k * 70} Z`} fill={['#F7C1DE', '#F2A7CE', '#EE92C1', '#F7C1DE', '#F2A7CE'][k]} opacity={(0.6 + k * 0.07) * cover} stroke={INK} strokeWidth={4} />
          ))}
      </g>
      <circle cx={540} cy={1000} r={R} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={0.6} />
      <path d="M250 720 Q 320 640 420 615" stroke="#FFFFFF" strokeWidth={14} fill="none" opacity={0.35 * iris} strokeLinecap="round" />
      {/* tick marks around the lens = blueprint instrument */}
      {Array.from({length: 36}, (_, i) => (
        <line key={i} x1={540 + Math.cos((i * 10 * Math.PI) / 180) * (R + 24)} y1={1000 + Math.sin((i * 10 * Math.PI) / 180) * (R + 24)} x2={540 + Math.cos((i * 10 * Math.PI) / 180) * (R + (i % 3 ? 36 : 50))} y2={1000 + Math.sin((i * 10 * Math.PI) / 180) * (R + (i % 3 ? 36 : 50))} stroke="#FFFFFF" strokeWidth={4} opacity={0.6 * iris} />
      ))}
      <text x={540} y={1520 + 30} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={32} fill="#FFFFFF" opacity={0.85 * iris}>ZOOM KULIT KETIAK · ILUSTRASI</text>
    </svg>
  );
};
export const Clock: React.FC<{t: number; t0: number; x: number; y: number}> = ({t, t0, x, y}) => {
  const h = interpolate(t, [t0, t0 + 1.2], [-90, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <svg width={260} height={260} viewBox="-130 -130 260 260" style={{position: 'absolute', left: x - 130, top: y - 130}}>
      <circle r={110} fill="#FFFFFF" stroke={INK} strokeWidth={12} />
      {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-92} x2={0} y2={-78} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={0} x2={0} y2={-56} stroke={INK} strokeWidth={12} strokeLinecap="round" transform={`rotate(${h})`} />
      <line x1={0} y1={0} x2={0} y2={-80} stroke={RED} strokeWidth={7} strokeLinecap="round" transform={`rotate(${h * 12})`} />
      <circle r={10} fill={INK} />
      <text y={52} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={26} fill={INK}>12:00</text>
    </svg>
  );
};
export const BigNum: React.FC<{n: string; x: number; y: number; at: number; color?: string; size?: number}> = ({n, x, y, at, color = YEL, size = 210}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)'}}>
    <Pop at={at}>
      <div style={{width: size, height: size, borderRadius: '50%', background: color, border: `10px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: size * 0.66, color: INK}}>{n}</div>
    </Pop>
  </div>
);
/* armpit cross-section block with deo layers (thin vs thick) */
export const Layers: React.FC<{t: number; at: number; x: number; y: number; n: number; bad?: boolean}> = ({t, at, x, y, n, bad}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <rect x={x - 200} y={y - 300} width={400} height={480} rx={30} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
    <rect x={x - 170} y={y} width={340} height={140} rx={20} fill="#D9925E" stroke={INK} strokeWidth={8} />
    <path d={`M${x - 150} ${y + 40} q 30 20 60 0 q 30 -20 60 0 q 30 20 60 0 q 30 -20 60 0`} stroke="#C27A47" strokeWidth={6} fill="none" />
    {Array.from({length: n}, (_, i) => {
      const k = ease(lin(t, at + i * 0.12, at + i * 0.12 + 0.2));
      return k > 0 ? <rect key={i} x={x - 160} y={y - 30 * (i + 1) - (1 - k) * 40} width={320} height={32} rx={12} fill={bad ? ['#F7C1DE', '#F2A7CE', '#EE92C1', '#E87DB5', '#E269A9'][i] : '#BFE6FF'} stroke={INK} strokeWidth={5} opacity={k} /> : null;
    })}
    {bad &&
      t > at + 0.8 &&
      [0, 1].map((k) => {
        const u = (t * 0.7 + k / 2) % 1;
        return <path key={k} d={`M${x - 40 + k * 80} ${y - 170 - u * 80} q -16 -16 0 -32 q 16 -16 0 -32`} stroke="#9B7A3A" strokeWidth={9} fill="none" strokeLinecap="round" opacity={1 - u} />;
      })}
    {!bad && t > at + 0.4 && <path d={`M${x - 60} ${y - 160} l 24 24 l 48 -56`} stroke={GRN} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    <text x={x} y={y + 230} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={52} fill="#FFFFFF" stroke={INK} strokeWidth={12} paintOrder="stroke">{bad ? '5 LAPIS' : 'NIPIS'}</text>
  </svg>
);
/* technical blueprint callouts around the bottle (draw-on lines) */
export const Spec: React.FC<{t: number; at: number; x1: number; y1: number; x2: number; y2: number; text: string; side?: number}> = ({t, at, x1, y1, x2, y2, text, side = 1}) => {
  const k = eo(lin(t, at, at + 0.35));
  if (k <= 0) return null;
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <circle cx={x1} cy={y1} r={9} fill="#FFFFFF" />
        <polyline points={`${x1},${y1} ${x1 + (x2 - x1) * Math.min(1, k * 1.6)},${y1 + (y2 - y1) * Math.min(1, k * 1.6)} ${k > 0.62 ? `${x2 + side * 90 * ((k - 0.62) / 0.38)},${y2}` : ''}`} fill="none" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
        <polyline points={`${x1},${y1} ${x1 + (x2 - x1) * Math.min(1, k * 1.6)},${y1 + (y2 - y1) * Math.min(1, k * 1.6)} ${k > 0.62 ? `${x2 + side * 90 * ((k - 0.62) / 0.38)},${y2}` : ''}`} fill="none" stroke="#FFFFFF" strokeWidth={5} />
      </svg>
      <div style={{position: 'absolute', left: side > 0 ? x2 + 20 : undefined, right: side < 0 ? 1080 - x2 + 20 : undefined, top: y2 - 64, opacity: lin(t, at + 0.25, at + 0.4), fontFamily: 'Montserrat', fontWeight: 900, fontSize: 38, color: '#FFFFFF', WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke', textTransform: 'uppercase', letterSpacing: 1}}>{text}</div>
    </>
  );
};
export const Fruit: React.FC<{k: string; size: number}> = ({k, size}) => {
  const S = {stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const};
  let g: React.ReactNode;
  switch (k) {
    case 'kiwi':
      g = (
        <>
          <circle r={80} fill="#8A6A3A" {...S} />
          <circle r={64} fill="#7CC242" />
          <circle r={22} fill="#F4F0C8" />
          {Array.from({length: 12}, (_, i) => <ellipse key={i} cx={Math.cos(i * 0.52) * 38} cy={Math.sin(i * 0.52) * 38} rx={4} ry={7} fill={INK} transform={`rotate(${i * 30} ${Math.cos(i * 0.52) * 38} ${Math.sin(i * 0.52) * 38})`} />)}
        </>
      );
      break;
    case 'berry':
      g = (
        <>
          {[[-30, 10], [30, 10], [0, -30], [0, 40]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={42} fill="#D6339A" {...S} />)}
          <path d="M-10 -70 q 10 -30 40 -30" stroke="#3B8C3A" strokeWidth={10} fill="none" />
        </>
      );
      break;
    case 'melon':
      g = (
        <>
          <path d="M-90 0 A 90 90 0 0 0 90 0 Z" fill="#3B8C3A" {...S} />
          <path d="M-74 0 A 74 74 0 0 0 74 0 Z" fill="#A6E3C9" />
          {[-40, 0, 40].map((x) => <ellipse key={x} cx={x} cy={30} rx={5} ry={9} fill="#F4F0C8" stroke={INK} strokeWidth={2} />)}
          <path d="M-60 -40 A 50 50 0 1 0 -20 -90 A 40 40 0 1 1 -60 -40 Z" fill="#FFE47A" {...S} strokeWidth={5} />
        </>
      );
      break;
    case 'lime':
      g = (
        <>
          <circle r={80} fill="#7CC242" {...S} />
          <circle r={64} fill="#D9F29A" />
          {Array.from({length: 8}, (_, i) => <line key={i} x1={0} y1={0} x2={Math.cos(i * 0.785) * 62} y2={Math.sin(i * 0.785) * 62} stroke="#7CC242" strokeWidth={6} />)}
        </>
      );
      break;
    case 'vanilla':
      g = (
        <>
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-46} rx={28} ry={48} fill="#FFF4D6" {...S} strokeWidth={5} transform={`rotate(${a})`} />)}
          <circle r={20} fill="#F2C14E" {...S} strokeWidth={5} />
          <path d="M60 60 q 40 30 60 90" stroke="#5A3A1A" strokeWidth={16} fill="none" strokeLinecap="round" />
        </>
      );
      break;
    default:
      g = (
        <>
          <circle r={80} fill="#FFFFFF" {...S} />
          <text y={22} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={54} fill="#1E4FC2">0%</text>
        </>
      );
  }
  return (
    <svg width={size} height={size} viewBox="-120 -120 240 240">
      {g}
    </svg>
  );
};

/* ---------------- timeline ---------------- */
const L = {
  hook: 0,
  pelik: ls(1) - 0.1,
  mandi: ls(2),
  tonyoh: wt(2, 'tonyoh') - 0.15,
  bau: ls(3),
  mak: ls(4) - 0.1,
  jernih: ls(5),
  bakt: ls(6),
  salah: ls(7),
  punca: ls(8),
  campur: ls(9),
  dua: ls(10),
  satu: ls(11),
  nipis: ls(12),
  gs: ls(13),
  spray: ls(14),
  step: ls(15),
  kulit: ls(16),
  six: ls(17),
  ingat: ls(20),
  sale: ls(22),
  share: wt(23, 'dan'),
};
type Cam = {s: number; x: number; y: number; r: number};
type Sc = {from: number; env: EnvK | 'none'; cam?: (u: number, t: number) => Partial<Cam>; render: (t: number) => React.ReactNode; hud?: (t: number) => React.ReactNode};
const push = (a: number, b: number) => (u: number) => ({s: a + (b - a) * ease(u)});

const SC: Sc[] = [
  /* 0 — hook: ECU armpit pull-back */
  {
    from: L.hook,
    env: 'room',
    cam: (u, t) => ({s: 1.45 - 0.45 * eo(lin(t, 0.1, 1.5)), x: 40 * (1 - eo(lin(t, 0.1, 1.5))), y: -60 * (1 - eo(lin(t, 0.1, 1.5)))}),
    render: (t) => (
      <>
        <APit cx={470} cy={1020} w={1380} expr={t < 1.5 ? 'sniff' : 'shock'} turn={-0.55} tilt={-8} lean={-3} poses={[{t: 0, h: 'armUp'}]} sweat={1} stink={1} outfit="singlet" shadow={false} />
        <RedCircle t={t} at={0.25} x={470} y={1020} rx={150} ry={175} />
      </>
    ),
    hud: (t) => (
      <>
        <Tag at={1.0} text="BUKAN" x={800} y={1150} bg={RED} color="#FFFFFF" rot={8} size={84} />
        <Tag at={wt(0, 'busuk')} text="PELUH BUSUK?" x={540} y={1500} rot={-3} />
        <BigX t={t} at={wt(0, 'busuk') + 0.3} x={540} y={1500} size={170} />
      </>
    ),
  },
  /* 1 — confused, low dutch angle */
  {
    from: L.pelik,
    env: 'room',
    cam: (u) => ({s: 1.08 + 0.06 * u, r: -4 + 2 * u, y: 40}),
    render: (t) => (
      <>
        <A x={140} y={400} w={820} expr="confused" turn={0.45} tilt={7} lean={2} poses={[{t: 0, h: 'scratch'}]} outfit="singlet" look={-1} />
        {[0, 1, 2].map((k) => (
          <div key={k} style={{position: 'absolute', left: 760 + k * 70, top: 520 - k * 60 - ((t * 60) % 30), fontFamily: 'Montserrat', fontWeight: 900, fontSize: 90 + k * 20, color: k === 1 ? YEL : '#FFFFFF', WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke', transform: `rotate(${Math.sin(t * 3 + k) * 12}deg)`, opacity: lin(t, L.pelik + k * 0.15, L.pelik + k * 0.15 + 0.1)}}>?</div>
        ))}
      </>
    ),
  },
  /* 2a — after shower, towel on head, steam */
  {
    from: L.mandi,
    env: 'bath',
    cam: (u) => ({s: 1 + 0.06 * u, x: -20 * u}),
    render: () => <A x={150} y={430} w={780} expr="smile" turn={-0.3} tilt={-5} poses={[{t: 0, h: 'towelHead'}]} prop="towel" outfit="singlet" talk />,
    hud: () => <Tag at={L.mandi + 0.2} text="BARU MANDI ✓" x={540} y={1500} bg={GRN} color="#FFFFFF" />,
  },
  /* 2b — insert: spray deo on armpit, repeatedly */
  {
    from: L.tonyoh,
    env: 'bath',
    cam: (u, t) => ({s: 1.0 + 0.1 * u, x: Math.sin(t * 25) * 3}),
    render: (t) => (
      <>
        <APit cx={430} cy={1060} w={1500} expr="grin" turn={-0.4} tilt={-6} poses={[{t: 0, h: 'armUp'}, {t: L.tonyoh + 0.05, h: 'spray'}]} prop="deo" outfit="singlet" shadow={false} />
        {[0, 1, 2, 3].map((k) => <Mist key={k} t={t} at={L.tonyoh + 0.25 + k * 0.5} x={540} y={930} dir={-1} dur={0.3} color="#FBD3EA" n={16} spread={1.3} />)}
      </>
    ),
    hud: (t) => (
      <>
        <Tag at={wt(2, 'wangi')} text="WANGI SATU KETIAK" x={600} y={1480} bg={YEL} rot={-4} size={50} />
        <div style={{position: 'absolute', left: 860, top: 1120, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 90, color: '#FFFFFF', WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke', transform: 'rotate(8deg)'}}>×{Math.max(1, Math.min(4, Math.floor((t - L.tonyoh - 0.25) / 0.5) + 1))}</div>
      </>
    ),
  },
  /* 3 — noon street walking, heat, stink */
  {
    from: L.bau,
    env: 'street',
    cam: (u) => ({s: 1.02 + 0.08 * u, x: 30 - 60 * u}),
    render: (t) => (
      <A x={170} y={470} w={760} expr={t < wt(3, 'naik') ? 'sad' : 'disgust'} turn={0.5} lean={4} walk={1.1} hot={1} poses={[{t: 0, h: 'down'}]} sweat={ease(lin(t, L.bau, L.bau + 0.8))} stink={ease(lin(t, L.bau + 0.5, L.bau + 1.1))} outfit="tee" green={ease(lin(t, wt(3, 'naik'), wt(3, 'naik') + 0.4)) * 0.6} />
    ),
    hud: (t) => (
      <>
        <Clock t={t} t0={L.bau} x={230} y={520} />
        <Tag at={wt(3, 'naik')} text="NAIK BAU!" x={780} y={1480} bg={RED} color="#FFFFFF" rot={-6} />
      </>
    ),
  },
  /* 4 — "MAK!" low-angle close-up, shake */
  {
    from: L.mak,
    env: 'kampung',
    cam: (u, t) => ({s: 1.05 + 0.05 * u, x: Math.sin(t * 50) * 6 * (1 - u), y: Math.cos(t * 47) * 6 * (1 - u), r: 3}),
    render: () => <AFace cx={430} cy={800} w={1300} expr="shout" turn={0.45} tilt={6} poses={[{t: 0, h: 'holdUp'}]} prop="deo" outfit="tee" sweat={1} shadow={false} />,
    hud: () => (
      <>
        <Bubble at={L.mak + 0.05} text="MAK!" x={800} y={470} tx={620} ty={880} size={110} />
        <Tag at={wt(4, 'function')} text="ROSAK KE?!" x={300} y={1520} bg="#FFFFFF" rot={-6} size={56} />
      </>
    ),
  },
  /* 5 — sweat drop falls in, bounces, labels */
  {
    from: L.jernih,
    env: 'lab',
    cam: push(1, 1.08),
    render: (t) => {
      const u = lin(t, L.jernih, L.jernih + 0.45);
      const y = -300 + 1260 * eo(u);
      const land = t - L.jernih - 0.45;
      const sq = land > 0 && land < 0.4 ? Math.sin((land / 0.4) * Math.PI) * 0.18 : 0;
      return (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <ellipse cx={540} cy={1330} rx={240 * (1 + sq)} ry={40} fill="#06142E" opacity={0.35 * u} />
          <g transform={`translate(540 ${y + Math.sin(t * 2) * 10 * (land > 0.4 ? 1 : 0)}) scale(${1 + sq} ${1 - sq})`}>
            <path d="M0 -330 C 60 -200 230 -40 230 110 C 230 250 125 330 0 330 C -125 330 -230 250 -230 110 C -230 -40 -60 -200 0 -330 Z" fill="#9BD3F5" stroke={INK} strokeWidth={14} opacity={0.95} />
            <path d="M-120 40 C -130 160 -80 230 -10 250" stroke="#FFFFFF" strokeWidth={26} fill="none" strokeLinecap="round" opacity={0.8} />
            <ellipse cx={-80} cy={-50} rx={28} ry={48} fill="#FFFFFF" opacity={0.85} />
            <ellipse cx={20} cy={190} rx={150} ry={40} fill="#6FB7E8" opacity={0.45} />
            <path d="M-40 90 q 40 30 80 0" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" opacity={lin(t, L.jernih + 0.6, L.jernih + 0.8)} />
            <circle cx={-50} cy={40} r={10} fill={INK} opacity={lin(t, L.jernih + 0.6, L.jernih + 0.8)} />
            <circle cx={50} cy={40} r={10} fill={INK} opacity={lin(t, L.jernih + 0.6, L.jernih + 0.8)} />
          </g>
        </svg>
      );
    },
    hud: (t) => (
      <>
        <Label t={t} at={wt(5, 'jernih')} text="HAMPIR JERNIH" x={790} y={560} tx={650} ty={760} />
        <Label t={t} at={wt(5, 'berbau')} text="TAK BERBAU" x={280} y={1500} tx={420} ty={1200} />
      </>
    ),
  },
  /* 6 — microscope: bacteria meet sweat and multiply */
  {
    from: L.bakt,
    env: 'lab',
    cam: push(1, 1.1),
    render: (t) => <Skin t={t} gen={4 * ease(lin(t, wt(6, 'jumpa'), wt(6, 'membiak') + 0.8))} sweat={t > wt(6, 'jumpa') - 0.3 ? 1 : 0} iris={eo(lin(t, L.bakt, L.bakt + 0.35))} />,
    hud: (t) => {
      const g = Math.floor(4 * ease(lin(t, wt(6, 'jumpa'), wt(6, 'membiak') + 0.8)));
      return (
        <>
          <Label t={t} at={wt(6, 'bakteria')} text="BAKTERIA KULIT" x={780} y={500} tx={640} ty={1040} />
          <Label t={t} at={wt(6, 'jumpa')} text="PELUH" x={290} y={500} tx={540} ty={1090} />
          {t > wt(6, 'jumpa') && (
            <div style={{position: 'absolute', left: 860, top: 1400, transform: 'rotate(8deg)', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 96, color: YEL, WebkitTextStroke: `12px ${INK}`, paintOrder: 'stroke'}}>×{Math.pow(2, g)}</div>
          )}
          <Tag at={wt(6, 'membiak')} text="MEMBIAK = BAU" x={430} y={1590} bg={GRN} color="#FFFFFF" rot={-3} />
        </>
      );
    },
  },
  /* 7 — mistake: thick perfume in front of mirror, pink cloud fills */
  {
    from: L.salah,
    env: 'mirror',
    cam: push(1, 1.14),
    render: (t) => {
      const c = ease(lin(t, wt(7, 'tebal') - 0.4, wt(7, 'tutup') + 0.6));
      return (
        <>
          <A x={110} y={480} w={860} expr="grin" turn={-0.35} tilt={-6} poses={[{t: 0, h: 'spray'}]} prop="perfume" outfit="singlet" sweat={1} />
          {[0, 1, 2, 3, 4, 5].map((k) => <Mist key={k} t={t} at={L.salah + 0.3 + k * 0.55} x={560} y={900} dir={-1} dur={0.35} color="#F7A8D2" n={16} spread={1.4} />)}
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            {Array.from({length: 9}, (_, i) => <circle key={i} cx={120 + ((i * 140) % 860)} cy={1000 + ((i * 230) % 500) + Math.sin(t + i) * 20} r={140 + (i % 3) * 50} fill="#F7A8D2" opacity={0.42 * c} />)}
          </svg>
        </>
      );
    },
    hud: (t) => (
      <>
        <Warn at={L.salah + 0.05} x={190} y={520} s={0.7} />
        <Tag at={wt(7, 'tebal')} text="TEBAL-TEBAL" x={800} y={560} bg="#F7A8D2" rot={6} />
        <Tag at={wt(7, 'tutup')} text="TUTUP BAU JE" x={540} y={1500} bg="#FFFFFF" rot={-3} />
      </>
    ),
  },
  /* 8 — microscope: perfume on top, bacteria still there */
  {
    from: L.punca,
    env: 'lab',
    cam: push(1.12, 1.0),
    render: (t) => <Skin t={t} gen={4} sweat={1} cover={eo(lin(t, L.punca, L.punca + 0.4))} />,
    hud: (t) => (
      <>
        <Label t={t} at={L.punca + 0.1} text="WANGI DI ATAS" x={780} y={500} tx={640} ty={760} />
        <Label t={t} at={wt(8, 'punca')} text="PUNCA MASIH ADA" x={420} y={1590} tx={440} ty={1060} />
      </>
    ),
  },
  /* 9 — mix: close-up disgusted face, clouds swirl into brown "??" */
  {
    from: L.campur,
    env: 'room',
    cam: (u) => ({s: 1 + 0.1 * u, r: 3 * Math.sin(u * 3)}),
    render: (t) => {
      const k = ease(lin(t, L.campur + 0.3, wt(9, 'pelik')));
      return (
        <>
          <AFace cx={540} cy={1150} w={1500} expr="disgust" green={0.4 + 0.6 * k} turn={0.15} tilt={-4} poses={[{t: 0, h: 'sniff'}]} outfit="tee" sweat={1} shadow={false} />
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const a = t * 2.2 + i * 0.8;
              const r = 380 - 200 * k;
              return <circle key={i} cx={540 + Math.cos(a) * r} cy={720 + Math.sin(a) * r * 0.45} r={70} fill={i % 2 ? '#7BD650' : '#F7A8D2'} opacity={0.75 * (1 - k)} stroke={INK} strokeWidth={5} />;
            })}
            <circle cx={540} cy={680} r={190 * k} fill="#A88A4A" opacity={0.92} stroke={INK} strokeWidth={8} />
            {k > 0.6 && <text x={540} y={725} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={140} fill="#FFFFFF" stroke={INK} strokeWidth={12} paintOrder="stroke">??</text>}
          </svg>
        </>
      );
    },
    hud: () => (
      <>
        <Tag at={L.campur + 0.1} text="WANGI + PELUH" x={260} y={420} bg="#FFFFFF" rot={-5} size={44} />
        <Tag at={wt(9, 'pelik')} text="LAGI PELIK!" x={800} y={1520} bg={RED} color="#FFFFFF" rot={7} />
      </>
    ),
  },
  /* 10 — "two things": whip-in, two fingers */
  {
    from: L.dua,
    env: 'room',
    cam: (u, t) => ({x: 500 * (1 - eo(lin(t, L.dua, L.dua + 0.3))), s: 1.04 + 0.05 * u}),
    render: (t) => (
      <>
        <Motion t={t} t0={L.dua} t1={L.dua + 0.35} x={-100} y={500} h={900} />
        <A x={60} y={440} w={860} expr="smile" turn={0.25} tilt={4} poses={[{t: 0, h: 'down'}, {t: wt(10, 'dua') - 0.1, h: 'two'}]} outfit="baju" talk />
      </>
    ),
    hud: () => (
      <>
        <BigNum n="2" x={860} y={700} at={wt(10, 'dua')} />
        <Tag at={wt(10, 'dulu')} text="PERCUMA, BUAT DULU" x={680} y={1520} bg="#FFFFFF" rot={-3} size={46} />
      </>
    ),
  },
  /* 11 — #1 dry: insert armpit patting with towel */
  {
    from: L.satu,
    env: 'bath',
    cam: push(1.08, 1),
    render: (t) => (
      <APit cx={440} cy={1040} w={1450} expr="smile" turn={-0.4} tilt={-6} poses={[{t: 0, h: 'armUp'}, {t: L.satu + 0.3, h: 'pat'}]} prop="towel" outfit="singlet" sweat={0} shadow={false} />
    ),
    hud: (t) => (
      <>
        <BigNum n="1" x={180} y={520} at={L.satu} />
        {t > wt(11, 'kering') + 0.3 &&
          [0, 1, 2, 3].map((k) => <div key={k} style={{position: 'absolute', left: 300 + k * 90, top: 900 - k * 40, fontSize: 70, color: '#FFFFFF', transform: `scale(${0.6 + 0.4 * Math.abs(Math.sin(t * 5 + k))})`, fontFamily: 'Montserrat', fontWeight: 900}}>✦</div>)}
        <CheckRow t={t} at={wt(11, 'kering')} text="KERING BETUL" x={180} y={1440} />
      </>
    ),
  },
  /* 12 — #2 thin vs 5 layers */
  {
    from: L.nipis,
    env: 'laundry',
    cam: push(1, 1.06),
    render: (t) => (
      <>
        <Layers t={t} at={wt(12, 'nipis') - 0.1} x={290} y={1000} n={1} />
        <Layers t={t} at={wt(12, 'lapis') - 0.6} x={790} y={1000} n={5} bad />
        <BigX t={t} at={wt(12, 'lapis') + 0.1} x={790} y={880} size={300} />
      </>
    ),
    hud: (t) => (
      <>
        <BigNum n="2" x={540} y={520} at={L.nipis} size={180} />
        <CheckRow t={t} at={wt(12, 'nipis')} text="NIPIS JE" x={300} y={1470} />
      </>
    ),
  },
  /* 13 — product reveal: spotlight stage, bottle drops on pedestal, blueprint spec callouts */
  {
    from: L.gs,
    env: 'stage',
    cam: (u) => ({s: 1.08 - 0.08 * eo(u), y: -30 * u}),
    render: (t) => {
      const d = eo(lin(t, wt(13, 'gosmell') - 0.35, wt(13, 'gosmell') + 0.1));
      const land = t - wt(13, 'gosmell') - 0.1;
      const ring = land > 0 && land < 0.6 ? land / 0.6 : 0;
      return (
        <>
          {ring > 0 && (
            <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
              <ellipse cx={540} cy={1520} rx={210 + ring * 300} ry={42 + ring * 60} fill="none" stroke="#FFFFFF" strokeWidth={8} opacity={1 - ring} />
            </svg>
          )}
          <Bottle k="original" x={540} y={-700 + 1840 * d} h={760} t={t} float={false} shadow={d > 0.95} />
          <A x={-250} y={960} w={760} expr="proud" turn={0.6} tilt={-6} poses={[{t: 0, h: 'thumbs'}]} outfit="baju" shadow={false} />
        </>
      );
    },
    hud: (t) => (
      <>
        <Spec t={t} at={wt(13, 'gosmell') + 0.3} x1={560} y1={790} x2={720} y2={620} text="SPRAY" />
        <Spec t={t} at={wt(13, 'natural')} x1={600} y1={1110} x2={760} y2={1000} text="NATURAL" />
        <Spec t={t} at={wt(13, '90')} x1={630} y1={1400} x2={780} y2={1330} text="90 ML" />
      </>
    ),
  },
  /* 14 — insert: spraying GoSmell thin on armpit */
  {
    from: L.spray,
    env: 'bath',
    cam: push(1, 1.1),
    render: (t) => {
      const k = ease(lin(t, wt(14, 'ratakan'), wt(14, 'nipis') + 0.3));
      return (
        <>
          <APit cx={420} cy={1060} w={1500} expr="smile" turn={-0.4} tilt={-6} poses={[{t: 0, h: 'armUp'}, {t: L.spray + 0.05, h: 'spray'}]} prop="gosmell" outfit="singlet" shadow={false} />
          <Mist t={t} at={L.spray + 0.35} x={540} y={930} dir={-1} dur={1.4} n={40} color="#E9F6FF" spread={1.2} />
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <ellipse cx={420} cy={1060} rx={150 * k} ry={180 * k} fill="#BFE6FF" opacity={0.45} />
            <ellipse cx={420} cy={1060} rx={150 * k} ry={180 * k} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeDasharray="14 10" opacity={k} />
          </svg>
        </>
      );
    },
    hud: () => (
      <>
        <Tag at={wt(14, 'spray')} text="SPRAY" x={860} y={1120} bg="#FFFFFF" rot={8} />
        <Tag at={wt(14, 'nipis')} text="RATA & NIPIS" x={560} y={1500} bg={GRN} color="#FFFFFF" rot={-4} />
      </>
    ),
  },
  /* 15 — steps: Amir acts out shake → spray → wait; step cards */
  {
    from: L.step,
    env: 'bath',
    cam: (u) => ({s: 1.02 + 0.04 * u, x: -20 * u}),
    render: () => (
      <A
        x={-60}
        y={470}
        w={760}
        expr="smile"
        turn={0.3}
        tilt={4}
        poses={[
          {t: 0, h: 'shake'},
          {t: wt(15, 'sembur') - 0.1, h: 'spray'},
          {t: wt(15, 'tunggu') - 0.1, h: 'hips'},
          {t: wt(15, 'baju'), h: 'thumbs'},
        ]}
        prop="gosmell"
        outfit="singlet"
      />
    ),
    hud: (t) => {
      const steps: [string, number][] = [
        ['GONCANG', wt(15, 'goncang')],
        ['SEMBUR', wt(15, 'sembur')],
        ['TUNGGU KERING', wt(15, 'tunggu')],
      ];
      return (
        <>
          {steps.map(([s, at], i) => {
            const act = t >= at && (i === 2 || t < steps[i + 1][1]);
            return (
              <div key={s} style={{position: 'absolute', left: 620, top: 560 + i * 200, transform: `scale(${act ? 1.08 : 0.94})`, transformOrigin: 'left center'}}>
                <Pop at={at}>
                  <div style={{display: 'flex', alignItems: 'center', gap: 14, background: act ? YEL : '#FFFFFF', border: `7px solid ${INK}`, borderRadius: 18, padding: '12px 22px', boxShadow: `8px 8px 0 ${INK}`, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 40, color: INK, width: 340}}>
                    <span style={{width: 56, height: 56, borderRadius: '50%', background: INK, color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, flex: 'none'}}>{i + 1}</span>
                    {s}
                  </div>
                </Pop>
              </div>
            );
          })}
          {t > wt(15, 'tunggu') && t < wt(15, 'baju') + 0.3 && <Clock t={t} t0={wt(15, 'tunggu')} x={820} y={1240} />}
          <CheckRow t={t} at={wt(15, 'baju')} text="BARU PAKAI BAJU" x={160} y={1470} />
        </>
      );
    },
  },
  /* 16 — all skin types: bottle on pedestal + 3 skin swatches */
  {
    from: L.kulit,
    env: 'stage',
    cam: push(1, 1.05),
    render: (t) => <Bottle k="original" x={540} y={1140} h={760} t={t} float={false} />,
    hud: (t) => (
      <>
        {['#F1C9A5', '#C98B5E', '#7A4A2A'].map((c, i) => (
          <div key={c} style={{position: 'absolute', left: 90 + i * 330, top: 520}}>
            <Pop at={wt(16, 'semua') + i * 0.12}>
              <div style={{width: 240, height: 120, borderRadius: 60, background: c, border: `7px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 14}}>
                <div style={{width: 64, height: 64, borderRadius: 14, background: GRN, border: `5px solid ${INK}`, color: '#FFF', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✓</div>
              </div>
            </Pop>
          </div>
        ))}
        <Tag at={wt(16, 'semua')} text="SEMUA JENIS KULIT" x={540} y={1500} bg={YEL} rot={-3} />
      </>
    ),
  },
  /* 17 — six scents carousel */
  {
    from: L.six,
    env: 'none',
    render: (t) => {
      const keys: [string, string, number, string, string][] = [
        ['original', 'ORIGINAL', wt(18, 'original'), '#1E4FC2', 'TANPA PEWANGI'],
        ['kiwi', 'KING KIWI', wt(18, 'king'), '#3DBE2A', ''],
        ['berry', 'BUZZ BERRY', wt(18, 'buzz'), '#D6339A', ''],
        ['melon', 'MOON MELON', wt(19, 'moon'), '#1DB0DC', ''],
        ['lime', 'LUST LIME', wt(19, 'lust'), '#F2941C', ''],
        ['vanilla', 'VOGUE VANILLA', wt(19, 'vogue'), '#7A4E22', ''],
      ];
      let cur = -1;
      keys.forEach(([, , at], i) => {
        if (t >= at - 0.12) cur = i;
      });
      const intro = cur < 0;
      const c = cur >= 0 ? keys[cur] : null;
      const ct = c ? t - (c[2] - 0.12) : 0;
      const slide = eo(Math.min(1, ct / 0.25));
      return (
        <>
          {/* colour wash behind active scent */}
          {c && (
            <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
              <circle cx={540} cy={900} r={380 + 30 * Math.sin(t * 2)} fill={c[3]} opacity={0.85} stroke={INK} strokeWidth={10} />
              <circle cx={540} cy={900} r={300} fill="#FFFFFF" opacity={0.18} />
              {Array.from({length: 12}, (_, i) => <circle key={i} cx={540 + Math.cos(i * 0.52 + t * 0.6) * 470} cy={900 + Math.sin(i * 0.52 + t * 0.6) * 470} r={14} fill={c[3]} stroke={INK} strokeWidth={4} />)}
            </svg>
          )}
          {intro && (
            <div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center'}}>
              <Pop at={wt(17, '6')}>
                <div style={{display: 'inline-block', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 300, color: YEL, WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke', textShadow: `12px 12px 0 ${INK}`}}>6</div>
                <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 80, color: '#FFFFFF', WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke'}}>PILIHAN</div>
              </Pop>
            </div>
          )}
          {c && (
            <>
              <div style={{position: 'absolute', left: 120 + (1 - slide) * 200, top: 560, opacity: slide}}>
                <Fruit k={c[0]} size={260} />
              </div>
              <Bottle k={c[0]} x={600 + (1 - slide) * 500} y={920} h={700} t={t} rot={(1 - slide) * 20} />
            </>
          )}
          {/* row of all six at the bottom: visited = bright, upcoming = dim */}
          {keys.map(([k], i) => (
            <div key={k} style={{position: 'absolute', left: 95 + i * 160 - 45, top: 1330, opacity: i <= cur ? 1 : 0.3, transform: `translateY(${i === cur ? -24 : 0}px) scale(${i === cur ? 1.15 : 1})`}}>
              <Img src={staticFile(BOT(k))} style={{height: 250}} />
            </div>
          ))}
        </>
      );
    },
    hud: (t) => {
      const keys: [string, number, string][] = [
        ['ORIGINAL (TANPA PEWANGI)', wt(18, 'original'), '#1E4FC2'],
        ['KING KIWI', wt(18, 'king'), '#3DBE2A'],
        ['BUZZ BERRY', wt(18, 'buzz'), '#D6339A'],
        ['MOON MELON', wt(19, 'moon'), '#1DB0DC'],
        ['LUST LIME', wt(19, 'lust'), '#F2941C'],
        ['VOGUE VANILLA', wt(19, 'vogue'), '#7A4E22'],
      ];
      let cur = -1;
      keys.forEach(([, at], i) => {
        if (t >= at - 0.12) cur = i;
      });
      return cur >= 0 ? (
        <div style={{position: 'absolute', top: 1660, width: '100%', textAlign: 'center'}}>
          <span style={{background: keys[cur][2], color: '#FFFFFF', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 50, padding: '8px 26px', border: `6px solid ${INK}`, borderRadius: 14, boxShadow: `6px 6px 0 ${INK}`}}>{cur + 1}/6 · {keys[cur][0]}</span>
        </div>
      ) : null;
    },
  },
  /* 18 — honest reminder: close-up, hand on chest */
  {
    from: L.ingat,
    env: 'kampung',
    cam: push(1, 1.1),
    render: (t) => <AFace cx={680} cy={820} w={1100} expr={t < wt(21, 'sapu') ? 'normal' : 'wink'} turn={-0.35} tilt={-4} poses={[{t: 0, h: 'chest'}, {t: wt(21, 'sapu'), h: 'thumbs'}]} outfit="baju" talk shadow={false} />,
    hud: (t) => (
      <>
        <Tag at={L.ingat + 0.1} text="JUJURNYA..." x={260} y={480} bg="#FFFFFF" rot={-5} size={54} />
        <Tag at={wt(20, 'petua')} text="PETUA TETAP KENA BUAT" x={540} y={1250} bg={YEL} rot={-2} size={44} />
        <CheckRow t={t} at={wt(21, 'nipis')} text="NIPIS JE" x={60} y={1360} />
        <CheckRow t={t} at={wt(21, 'kering')} text="TUNGGU KERING" x={60} y={1520} />
      </>
    ),
  },
  /* 19 — sale: stage + swinging SALE tag + bag */
  {
    from: L.sale,
    env: 'stage',
    cam: push(1.06, 1),
    render: (t) => (
      <>
        <Bottle k="original" x={540} y={1140} h={760} t={t} float={false} />
        {Array.from({length: 22}, (_, i) => {
          const u = ((t - L.sale) * 0.7 + (i % 7) / 7) % 1;
          return <div key={i} style={{position: 'absolute', left: (i * 97) % 1060, top: 300 + u * 1400, width: 22, height: 34, background: ['#FFD23F', '#E63946', '#2BB673', '#FFFFFF'][i % 4], border: `3px solid ${INK}`, transform: `rotate(${t * 300 + i * 40}deg)`}} />;
        })}
      </>
    ),
    hud: (t) => (
      <>
        <div style={{position: 'absolute', left: 760, top: 470, transformOrigin: '50% 0', transform: `rotate(${Math.sin((t - wt(22, 'sale')) * 5) * 14 * Math.exp(-Math.max(0, t - wt(22, 'sale')) * 0.8)}deg)`}}>
          {t >= wt(22, 'sale') && (
            <>
              <div style={{position: 'absolute', left: 104, top: -80, width: 6, height: 90, background: INK}} />
              <div style={{background: RED, color: '#FFFFFF', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 84, padding: '10px 34px', border: `8px solid ${INK}`, borderRadius: 18, boxShadow: `8px 8px 0 ${INK}`}}>SALE</div>
            </>
          )}
        </div>
        <Pop at={wt(22, 'beg')} style={{position: 'absolute', left: 90, top: 1250}}>
          <BeliBag size={300} />
        </Pop>
        <Pop at={wt(22, 'beg') + 0.15} style={{position: 'absolute', left: 470, top: 1440}}>
          <div style={{transform: `translateY(${Math.abs(Math.sin(t * 6)) * 22}px)`}}>
            <DownArrow size={150} />
          </div>
        </Pop>
      </>
    ),
  },
  /* 20 — share: friend at mirror sprays perfume on wet pit; Amir runs in, shared floor, pan */
  {
    from: L.share,
    env: 'bath',
    cam: (u, t) => {
      const k = eo(lin(t, L.share + 0.5, L.share + 1.2));
      return {s: 1.18 - 0.18 * k, x: 140 * (1 - k)};
    },
    render: (t) => {
      const run = eo(lin(t, L.share + 0.45, L.share + 0.95));
      const arrived = run >= 1;
      return (
        <>
          <A x={-10} y={420} w={620} expr={t < L.share + 0.9 ? 'grin' : 'shock'} turn={t < L.share + 0.9 ? -0.5 : 0.6} poses={[{t: 0, h: 'spray'}]} prop="perfume" outfit="tee" friend sweat={1} seed={3} />
          {[0, 1, 2].map((k) => <Mist key={k} t={t} at={L.share + 0.05 + k * 0.4} x={200} y={720} dir={-1} dur={0.25} color="#F7A8D2" n={12} />)}
          <Motion t={t} t0={L.share + 0.9} t1={L.share + 1.3} x={900} y={700} h={700} />
          <A x={460 + (1 - run) * 700} y={470} w={660} expr="shout" turn={-0.6} lean={arrived ? -4 : -12} walk={arrived ? 0 : 2.5} poses={[{t: 0, h: 'down'}, {t: L.share + 0.9, h: 'stop'}]} outfit="baju" flip />
        </>
      );
    },
    hud: (t) => (
      <>
        <Label t={t} at={L.share + 0.1} text="KAWAN KAU" x={190} y={1180} tx={250} ty={1000} />
        <Bubble at={L.share + 0.95} text="TUNGGU DULU!" x={680} y={470} tx={760} ty={720} size={70} />
        <Tag at={wt(23, 'basah')} text="↗ SHARE KAT DIA" x={540} y={1560} bg="#FFFFFF" rot={-3} />
      </>
    ),
  },
];

const SFX: [string, number, number][] = [
  ['sfx3', 0.25, 0.3],
  ['sfx3', L.mak, 0.35],
  ['sfx3', wt(11, 'kering'), 0.3],
  ['sfx3', wt(12, 'nipis'), 0.3],
  ['sfx4', wt(13, 'gosmell') - 0.25, 0.45],
  ['sfx3', wt(22, 'beg'), 0.6],
  ['sfx3', L.share + 0.95, 0.35],
];

export const GoSmell11Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let si = 0;
  while (si < SC.length - 1 && t >= SC[si + 1].from) si++;
  const sc = SC[si];
  const end = si < SC.length - 1 ? SC[si + 1].from : GOSMELL11_S;
  const u = Math.min(1, Math.max(0, (t - sc.from) / Math.max(0.5, end - sc.from)));
  const c: Cam = {s: 1, x: 0, y: 0, r: 0, ...(sc.cam ? sc.cam(u, t) : {s: 1 + 0.04 * u})};
  const cut = t - sc.from < 0.1 ? 1 - (t - sc.from) / 0.1 : 0; // tiny cut punch
  const world = `translate(${c.x}px, ${c.y}px) rotate(${c.r}deg) scale(${c.s * (1 + cut * 0.03)})`;
  const par = `translate(${c.x * 0.5}px, ${c.y * 0.5}px) rotate(${c.r * 0.5}deg) scale(${1 + (c.s - 1) * 0.5})`;
  return (
    <AbsoluteFill style={{background: '#173F78', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: par, transformOrigin: '50% 55%'}}>
        <Blueprint set="none" t={t} dark={sc.env === 'stage' || sc.env === 'lab'} />
      </AbsoluteFill>
      <AbsoluteFill style={{transform: world, transformOrigin: '50% 55%'}}>
        {sc.env !== 'none' && <Env k={sc.env} t={t} />}
        {/* blueprint grid kept faintly over every environment (brand) */}
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: sc.env === 'none' ? 0 : 0.5}}>
          <defs>
            <pattern id="gOver" width={60} height={60} patternUnits="userSpaceOnUse">
              <path d="M60 0 L0 0 L0 60" fill="none" stroke="#FFFFFF" strokeWidth={1.5} opacity={0.35} />
            </pattern>
          </defs>
          <rect width={1080} height={1920} fill="url(#gOver)" />
        </svg>
        {sc.render(t)}
      </AbsoluteFill>
      {/* vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(4,12,30,0.45) 100%)'}} />
      {sc.hud && sc.hud(t)}
      <Grain />
      <Caption11 t={t} words={W} y={200} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('gosmell11/voice.mp3')} />
      {SFX.map(([s, at, v], i) => (
        <Sequence key={i} from={Math.round(at * fps)}>
          <Audio src={staticFile(`alltou/${s}.mp3`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
