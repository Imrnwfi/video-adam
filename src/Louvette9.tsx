// Dear Louvette Advanced Growth Lash & Brow Enhancer — puppet-science-gag-explainer style.
// 2D cutout puppet (Lina, our own) on warm espresso sets + black neon-wireframe eyelid/follicle science
// + Figma selection-box captions. Our own drawings; product = user's bottle photo. Claims only from the user's script.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import captions from './captions-louvette9.json';
import {Handle3} from './s3/ui3';

export const LOUVETTE9_S = 44.8;
const W = 1080;
const H = 1920;
const SANS = 'Poppins';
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
type Cap = {text: string; start: number; end: number; seg: number; who: string; key: boolean};
const CAPS = captions as Cap[];

const AMBER = '#F59E0B';
const RED = '#EF4444';
const MINT = '#34D399';
const BLUE = '#3B82F6';
const OUT = 'rgba(20,10,4,0.55)';

/* ---------------- shared ---------------- */
const Defs: React.FC = () => (
  <defs>
    <linearGradient id="skin" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stopColor="#8E5634" />
      <stop offset="0.3" stopColor="#D49468" />
      <stop offset="0.55" stopColor="#E2A57A" />
      <stop offset="1" stopColor="#7E4A2C" />
    </linearGradient>
    <radialGradient id="skinHead" cx="0.4" cy="0.38" r="0.7">
      <stop offset="0" stopColor="#E6AA80" />
      <stop offset="0.6" stopColor="#C88758" />
      <stop offset="1" stopColor="#8A5233" />
    </radialGradient>
    <linearGradient id="singlet" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stopColor="#B9B4AC" />
      <stop offset="0.35" stopColor="#F4F1EC" />
      <stop offset="0.6" stopColor="#FFFFFF" />
      <stop offset="1" stopColor="#A7A29A" />
    </linearGradient>
    <linearGradient id="shirt" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stopColor="#7E9CC4" />
      <stop offset="0.35" stopColor="#BCD3EF" />
      <stop offset="0.6" stopColor="#CFE0F5" />
      <stop offset="1" stopColor="#6F8DB5" />
    </linearGradient>
    <linearGradient id="wood" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#5A3418" />
      <stop offset="1" stopColor="#2E1A0C" />
    </linearGradient>
    <radialGradient id="espresso" cx="0.5" cy="0.4" r="0.75">
      <stop offset="0" stopColor="#5A3216" />
      <stop offset="0.55" stopColor="#2E1A0C" />
      <stop offset="1" stopColor="#120904" />
    </radialGradient>
    <radialGradient id="amberBg" cx="0.5" cy="0.45" r="0.7">
      <stop offset="0" stopColor="#E9A43A" />
      <stop offset="0.6" stopColor="#A4561A" />
      <stop offset="1" stopColor="#3A1A08" />
    </radialGradient>
    <radialGradient id="redBg" cx="0.5" cy="0.45" r="0.7">
      <stop offset="0" stopColor="#D2432E" />
      <stop offset="0.65" stopColor="#7A1C12" />
      <stop offset="1" stopColor="#220604" />
    </radialGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="6" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="bigglow" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="22" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="soft">
      <feGaussianBlur stdDeviation="3" />
    </filter>
    {['#9AA0A6', '#E5E7EB', '#EF4444', '#3B82F6', '#34D399', '#F3F4F6'].map((c, i) => (
      <radialGradient key={c} id={`atom${i}`} cx="0.35" cy="0.32" r="0.75">
        <stop offset="0" stopColor="#fff" />
        <stop offset="0.25" stopColor={c} />
        <stop offset="1" stopColor="#111" />
      </radialGradient>
    ))}
  </defs>
);
const Svg: React.FC<{children: React.ReactNode; blur?: number}> = ({children, blur = 0}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, filter: blur > 0.1 ? `blur(${blur}px)` : undefined}}>
    <Defs />
    {children}
  </svg>
);
const Cam: React.FC<{z?: number; x?: number; y?: number; cx?: number; cy?: number; r?: number; children: React.ReactNode}> = ({z = 1, x = 0, y = 0, cx = 540, cy = 960, r = 0, children}) => (
  <g transform={`translate(${cx + x},${cy + y}) rotate(${r}) scale(${z}) translate(${-cx},${-cy})`}>{children}</g>
);
const shake = (t: number, at: number, amp = 14, dur = 0.4) => {
  const k = t - at;
  if (k < 0 || k > dur) return [0, 0];
  const a = amp * (1 - k / dur);
  return [Math.sin(k * 90) * a, Math.cos(k * 77) * a];
};
const Pop: React.FC<{t: number; at: number; until?: number; x: number; y: number; rot?: number; children: React.ReactNode}> = ({t, at, until = 999, x, y, rot = 0, children}) => {
  if (t < at || t > until) return null;
  const k = back((t - at) / 0.28);
  const o = clamp((until - t) / 0.15);
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${k * o})`} opacity={o}>
      {children}
    </g>
  );
};
const Espresso: React.FC = () => <rect width={W} height={H} fill="url(#espresso)" />;
const Black: React.FC = () => <rect width={W} height={H} fill="#000" />;
const Bokeh: React.FC<{t: number; col?: string; n?: number}> = ({t, col = '#FFD08A', n = 12}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const x = (i * 263) % W;
      const y = (i * 431) % H;
      const r = 30 + ((i * 37) % 70);
      return <circle key={i} cx={x + Math.sin(t * 0.5 + i) * 20} cy={y + Math.cos(t * 0.4 + i) * 20} r={r} fill={col} opacity={0.06 + (i % 3) * 0.03} filter="url(#soft)" />;
    })}
  </g>
);
const Dust: React.FC<{t: number; col?: string}> = ({t, col = MINT}) => (
  <g>
    {Array.from({length: 26}, (_, i) => {
      const u = (t * 0.08 + i / 26) % 1;
      return <circle key={i} cx={(i * 211) % W} cy={H * (1 - u)} r={3 + (i % 3)} fill={col} opacity={0.6 * Math.sin(u * Math.PI)} filter="url(#glow)" />;
    })}
  </g>
);
const Chip: React.FC<{text: string; w?: number}> = ({text, w = 300}) => (
  <g>
    <rect x={-w / 2} y={-38} width={w} height={76} rx={38} fill="#fff" stroke="rgba(0,0,0,0.15)" strokeWidth={2} />
    <circle cx={-w / 2 + 40} cy={0} r={22} fill="#22C55E" />
    <path d={`M${-w / 2 + 29},0 L${-w / 2 + 37},9 L${-w / 2 + 52},-9`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <text x={22} y={11} textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={30} fill="#111">
      {text}
    </text>
  </g>
);
const Lbl: React.FC<{x: number; y: number; text: string; col?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; o?: number}> = ({x, y, text, col = '#fff', size = 24, anchor = 'middle', o = 1}) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={SANS} fontWeight={600} fontSize={size} fill={col} opacity={o} letterSpacing={2}>
    {text}
  </text>
);
const Pill: React.FC<{x: number; y: number; text: string; w?: number}> = ({x, y, text, w = 220}) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-w / 2} y={-30} width={w} height={60} rx={30} fill="#141414" stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
    <text x={0} y={11} textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={30} fill="#fff">
      {text}
    </text>
  </g>
);

const Limb: React.FC<{a: [number, number]; b: [number, number]; w: number; fill?: string}> = ({a, b, w, fill = 'url(#skin)'}) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI - 90;
  return <rect x={-w / 2} y={-w * 0.15} width={w} height={len + w * 0.3} rx={w / 2} fill={fill} stroke={OUT} strokeWidth={2} transform={`translate(${a[0]},${a[1]}) rotate(${ang})`} />;
};
const Joint: React.FC<{p: [number, number]; r: number; fill?: string}> = ({p, r, fill = 'url(#skinHead)'}) => <circle cx={p[0]} cy={p[1]} r={r} fill={fill} stroke={OUT} strokeWidth={2} />;

const Hand: React.FC<{x: number; y: number; s?: number; r?: number; point?: boolean; tone?: string}> = ({x, y, s = 1, r = 0, point, tone = 'url(#skinHead)'}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    {point ? (
      <>
        <rect x={-260} y={-34} width={240} height={68} rx={34} fill="url(#skin)" stroke={OUT} strokeWidth={2} />
        <rect x={-50} y={-40} width={110} height={80} rx={36} fill={tone} stroke={OUT} strokeWidth={2} />
        <rect x={40} y={-16} width={110} height={32} rx={16} fill={tone} stroke={OUT} strokeWidth={2} />
      </>
    ) : (
      <>
        <rect x={-55} y={-60} width={110} height={120} rx={40} fill={tone} stroke={OUT} strokeWidth={2} />
        {[-36, -12, 12, 36].map((fx) => (
          <rect key={fx} x={fx - 11} y={-120} width={22} height={80} rx={11} fill={tone} stroke={OUT} strokeWidth={2} />
        ))}
        <rect x={-90} y={-30} width={60} height={26} rx={13} fill={tone} stroke={OUT} strokeWidth={2} transform="rotate(-30 -60 -17)" />
      </>
    )}
  </g>
);

const Planks: React.FC = () => (
  <g>
    <rect width={W} height={H} fill="#4A2A12" />
    {Array.from({length: 7}, (_, i) => (
      <g key={i}>
        <rect x={i * 160 - 20} y={0} width={156} height={H} fill={['#5A3418', '#4E2C14', '#62391B'][i % 3]} />
        {Array.from({length: 6}, (_, j) => (
          <path key={j} d={`M${i * 160 + 20 + j * 20},0 Q${i * 160 + 40 + j * 18},960 ${i * 160 + 10 + j * 22},1920`} stroke="rgba(0,0,0,0.12)" strokeWidth={3} fill="none" />
        ))}
      </g>
    ))}
    <rect width={W} height={H} fill="url(#espresso)" opacity={0.35} />
  </g>
);

const Meter: React.FC<{x: number; y: number; w?: number; label: string; v: number; col: string; tag?: string}> = ({x, y, w = 520, label, v, col, tag}) => (
  <g transform={`translate(${x},${y})`}>
    <text x={0} y={-16} fontFamily={SANS} fontWeight={600} fontSize={24} fill="#fff" letterSpacing={3}>
      {label}
    </text>
    <rect x={0} y={0} width={w} height={22} rx={11} fill="rgba(255,255,255,0.12)" />
    <rect x={0} y={0} width={w * clamp(v)} height={22} rx={11} fill={col} filter="url(#glow)" />
    {tag && (
      <text x={w} y={-16} textAnchor="end" fontFamily={SANS} fontWeight={700} fontSize={26} fill={col}>
        {tag}
      </text>
    )}
  </g>
);

/* ---------------- puppet: Lina (tudung + baju kurung) ---------------- */
type Arm = {e: [number, number]; h: [number, number]};
type FaceL = 'deadpan' | 'pasrah' | 'smile' | 'sleep' | 'side';
const TUD = '#C98A9A';
const TUD2 = '#A86A7C';
const KUR = '#2F6F6A';
const LinaHead: React.FC<{face: FaceL; t: number; brow?: number; lashes?: number}> = ({face, t, brow = 1, lashes = 1}) => {
  const blink = t % 3.1 < 0.12;
  const closed = face === 'sleep' || blink;
  return (
    <g>
      {/* tudung back drape */}
      <path d="M-150,-720 Q-170,-560 -210,-470 L210,-470 Q170,-560 150,-720 Z" fill={TUD2} stroke={OUT} strokeWidth={2} />
      {/* face */}
      <ellipse cx={0} cy={-690} rx={92} ry={110} fill="url(#skinHead)" stroke={OUT} strokeWidth={2} />
      {/* tudung frame */}
      <path d="M-128,-700 Q-130,-860 0,-866 Q130,-860 128,-700 Q126,-610 70,-566 Q120,-590 112,-700 Q108,-800 0,-806 Q-108,-800 -112,-700 Q-120,-590 -70,-566 Q-126,-610 -128,-700 Z" fill={TUD} stroke={OUT} strokeWidth={2} />
      <path d="M-70,-566 Q0,-520 70,-566 Q90,-520 0,-500 Q-90,-520 -70,-566 Z" fill={TUD} stroke={OUT} strokeWidth={2} />
      <path d="M-100,-790 Q0,-830 100,-790" stroke="#fff" strokeWidth={6} opacity={0.25} fill="none" />
      {/* brows: thickness shrinks with `brow` */}
      {brow > 0.05 && <path d="M-64,-734 L-20,-736 M20,-736 L64,-734" stroke="#1B120C" strokeWidth={2 + 7 * brow} strokeLinecap="round" opacity={0.5 + 0.5 * brow} />}
      {closed ? (
        <path d="M-52,-698 Q-38,-688 -24,-698 M24,-698 Q38,-688 52,-698" stroke="#1B120C" strokeWidth={6} fill="none" strokeLinecap="round" />
      ) : (
        <>
          <ellipse cx={-38} cy={-698} rx={14} ry={face === 'pasrah' ? 6 : 11} fill="#fff" stroke={OUT} strokeWidth={2} />
          <ellipse cx={38} cy={-698} rx={14} ry={face === 'pasrah' ? 6 : 11} fill="#fff" stroke={OUT} strokeWidth={2} />
          <circle cx={-36} cy={-697} r={7} fill="#1B120C" />
          <circle cx={40} cy={-697} r={7} fill="#1B120C" />
          {face === 'pasrah' && <path d="M-56,-704 L-20,-704 M20,-704 L56,-704" stroke="url(#skinHead)" strokeWidth={8} />}
        </>
      )}
      {/* lashes */}
      {lashes > 0.05 &&
        [-1, 1].map((s) =>
          [0, 1, 2].map((i) => (i / 3 < lashes ? <path key={`${s}${i}`} d={`M${s * (26 + i * 12)},-708 l${s * 6},-10`} stroke="#1B120C" strokeWidth={3} strokeLinecap="round" /> : null)),
        )}
      <path d="M-4,-680 Q-10,-656 4,-654" stroke="rgba(90,45,20,0.6)" strokeWidth={5} fill="none" strokeLinecap="round" />
      <ellipse cx={-58} cy={-650} rx={16} ry={9} fill="#E77B6A" opacity={face === 'smile' ? 0.5 : 0.25} />
      <ellipse cx={58} cy={-650} rx={16} ry={9} fill="#E77B6A" opacity={face === 'smile' ? 0.5 : 0.25} />
      {face === 'smile' ? (
        <path d="M-24,-620 Q0,-602 24,-620" stroke="#8A2A28" strokeWidth={6} fill="none" strokeLinecap="round" />
      ) : face === 'pasrah' ? (
        <path d="M-18,-612 Q0,-620 18,-612" stroke="#8A2A28" strokeWidth={6} fill="none" strokeLinecap="round" />
      ) : face === 'sleep' ? (
        <ellipse cx={0} cy={-614} rx={8} ry={6} fill="#8A2A28" />
      ) : (
        <path d="M-18,-616 L18,-616" stroke="#8A2A28" strokeWidth={6} strokeLinecap="round" />
      )}
    </g>
  );
};
const Lina: React.FC<{x: number; y: number; s?: number; t: number; face?: FaceL; armL?: Arm; armR?: Arm; headTilt?: number; brow?: number; lashes?: number}> = ({x, y, s = 1, t, face = 'deadpan', armL, armR, headTilt = 0, brow = 1, lashes = 1}) => {
  const aL: Arm = armL ?? {e: [-215, -320], h: [-205, -140]};
  const aR: Arm = armR ?? {e: [215, -320], h: [205, -140]};
  const breathe = Math.sin(t * 2) * 4;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <Limb a={[-170, -470]} b={aL.e} w={72} fill={KUR} />
      <Limb a={aL.e} b={aL.h} w={64} fill={KUR} />
      <Limb a={[170, -470]} b={aR.e} w={72} fill={KUR} />
      <Limb a={aR.e} b={aR.h} w={64} fill={KUR} />
      <g transform={`translate(0,${breathe})`}>
        <path d="M-170,-500 Q-196,-320 -204,-170 Q-212,-20 -156,0 L156,0 Q212,-20 204,-170 Q196,-320 170,-500 Q0,-540 -170,-500 Z" fill={KUR} stroke={OUT} strokeWidth={2} />
        {Array.from({length: 10}, (_, i) => (
          <circle key={i} cx={-150 + ((i * 97) % 300)} cy={-420 + ((i * 61) % 380)} r={10} fill="#F4D27A" opacity={0.55} />
        ))}
        {/* tudung front drape over chest */}
        <path d="M-190,-490 Q-200,-360 -120,-300 Q0,-250 120,-300 Q200,-360 190,-490 Q0,-560 -190,-490 Z" fill={TUD} stroke={OUT} strokeWidth={2} />
        <path d="M-120,-300 Q0,-270 120,-300" stroke={TUD2} strokeWidth={6} fill="none" />
      </g>
      <Joint p={aL.e} r={32} fill={KUR} />
      <Joint p={aR.e} r={32} fill={KUR} />
      <Joint p={aL.h} r={34} />
      <Joint p={aR.h} r={34} />
      <g transform={`rotate(${headTilt} 0 -560)`}>
        <LinaHead face={face} t={t} brow={brow} lashes={lashes} />
      </g>
    </g>
  );
};

/* ---------------- props ---------------- */
const BAR = 368 / 2029;
const Bottle: React.FC<{x: number; y: number; h: number; r?: number; glow?: number}> = ({x, y, h, r = 0, glow = 0}) => {
  const w = h * BAR;
  return (
    <g transform={`translate(${x},${y}) rotate(${r})`}>
      {glow > 0 && <ellipse cx={0} cy={0} rx={w * 1.6} ry={h * 0.62} fill="#FFD27A" opacity={0.35 * glow} filter="url(#bigglow)" />}
      <ellipse cx={0} cy={h / 2 - 6} rx={w * 0.9} ry={h * 0.03} fill="#000" opacity={0.45} filter="url(#soft)" />
      <image href={staticFile('louvette9/bottle.png')} x={-w / 2} y={-h / 2} width={w} height={h} />
    </g>
  );
};
const Pad: React.FC<{x: number; y: number; s?: number; lashes?: number; t: number}> = ({x, y, s = 1, lashes = 0, t}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={6} cy={10} rx={150} ry={130} fill="#000" opacity={0.3} filter="url(#soft)" />
    <ellipse cx={0} cy={0} rx={150} ry={130} fill="#FBF8F2" stroke={OUT} strokeWidth={3} />
    <ellipse cx={0} cy={0} rx={150} ry={130} fill="none" stroke="#E6DED2" strokeWidth={10} strokeDasharray="3 9" />
    <ellipse cx={20} cy={-10} rx={70} ry={26} fill="#222" opacity={0.3} transform="rotate(-12 20 -10)" />
    {Array.from({length: 7}, (_, i) => {
      const k = clamp((lashes - i * 0.1) / 0.3);
      if (k <= 0) return null;
      const px = -90 + ((i * 53) % 170), py = -60 + ((i * 37) % 120);
      return <path key={i} d={`M${px},${py - (1 - k) * 80} q30,-22 64,-10`} stroke="#120A06" strokeWidth={5} fill="none" strokeLinecap="round" opacity={k} transform={`rotate(${(i * 41) % 70 - 35} ${px} ${py})`} />;
    })}
  </g>
);
const Tweezers: React.FC<{x: number; y: number; s?: number; r?: number; close?: number; neon?: boolean}> = ({x, y, s = 1, r = 0, close = 0, neon}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`} filter={neon ? 'url(#glow)' : undefined}>
    {[-1, 1].map((k) => (
      <path key={k} d={`M${k * 10},0 L${k * (14 + 40 * (1 - close))},300 L${k * (4 + 40 * (1 - close))},320 Z`} fill={neon ? 'none' : '#D9E0E8'} stroke={neon ? '#fff' : OUT} strokeWidth={neon ? 3 : 3} />
    ))}
    <rect x={-22} y={-26} width={44} height={36} rx={10} fill={neon ? 'none' : '#B8C2CC'} stroke={neon ? '#fff' : OUT} strokeWidth={3} />
  </g>
);
const Calc: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-130} y={-190} width={260} height={380} rx={26} fill="#3A3F48" stroke={OUT} strokeWidth={3} />
    <rect x={-104} y={-164} width={208} height={80} rx={10} fill="#B8D4A8" />
    <text x={90} y={-108} textAnchor="end" fontFamily={SANS} fontWeight={700} fontSize={50} fill="#203020">
      −
    </text>
    {Array.from({length: 12}, (_, i) => {
      const cx = -78 + (i % 3) * 78, cy = -40 + Math.floor(i / 3) * 56;
      const minus = i === 5;
      return (
        <g key={i}>
          <rect x={cx - 30} y={cy - 22} width={60} height={44} rx={10} fill={minus ? AMBER : '#5A606C'} />
          {minus && (
            <text x={cx} y={cy + 13} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={38} fill="#fff">
              −
            </text>
          )}
        </g>
      );
    })}
  </g>
);
const OilB: React.FC<{x: number; y: number; c: string; s?: number; r?: number}> = ({x, y, c, s = 1, r = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <rect x={-16} y={-120} width={32} height={30} rx={6} fill="#2A2A2A" />
    <path d="M-36,-90 L36,-90 L42,60 Q42,70 32,70 L-32,70 Q-42,70 -42,60 Z" fill={c} stroke={OUT} strokeWidth={3} opacity={0.92} />
    <rect x={-30} y={-30} width={60} height={46} rx={6} fill="#FFF7E6" />
    <rect x={-22} y={-18} width={44} height={6} fill="#999" />
    <rect x={-22} y={-4} width={30} height={6} fill="#BBB" />
  </g>
);
const Gift: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <rect x={-90} y={-30} width={180} height={124} rx={10} fill="#E0262E" stroke={OUT} strokeWidth={4} />
    <rect x={-100} y={-60} width={200} height={42} rx={8} fill="#F04050" stroke={OUT} strokeWidth={4} />
    <rect x={-14} y={-60} width={28} height={154} fill="#F5C542" />
    <path d="M0,-60 C -36,-106 -70,-88 -36,-60 M0,-60 C 36,-106 70,-88 36,-60" stroke="#F5C542" strokeWidth={12} fill="none" />
    <rect x={-110} y={110} width={220} height={56} rx={28} fill="#F5C542" stroke="#fff" strokeWidth={4} />
    <text x={0} y={149} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={34} fill="#5A2A00">
      FREE GIFT
    </text>
  </g>
);
const Glitch: React.FC<{t: number; at: number}> = ({t, at}) => {
  const k = t - at;
  if (k < 0 || k > 0.3) return null;
  return (
    <g>
      {Array.from({length: 9}, (_, i) => (
        <rect key={i} x={0} y={((i * 211 + Math.floor(k * 60) * 97) % H)} width={W} height={20 + (i % 3) * 30} fill={i % 2 ? '#22D3EE' : '#EF4444'} opacity={0.35} />
      ))}
    </g>
  );
};
/* neon eyelid cross-section with lash follicles */
const EyeWire: React.FC<{t: number; dry: number; snap?: number; zoomLash?: boolean}> = ({t, dry, snap = -1}) => {
  const col = dry > 0.5 ? '#FB923C' : '#fff';
  return (
    <g filter="url(#glow)">
      {/* eyeball arc + lid */}
      <path d="M140,1120 Q540,760 940,1120" stroke="#fff" strokeWidth={4} fill="none" />
      <path d="M140,1120 Q540,1300 940,1120" stroke="#fff" strokeWidth={2} fill="none" opacity={0.5} />
      <circle cx={540} cy={1110} r={120} stroke="#22D3EE" strokeWidth={3} fill="none" opacity={0.8} />
      <circle cx={540} cy={1110} r={48} stroke="#22D3EE" strokeWidth={2} fill="none" opacity={0.6} />
      {/* skin layer */}
      <path d="M80,880 Q540,560 1000,880" stroke="#fff" strokeWidth={2} fill="none" opacity={0.35} strokeDasharray="12 10" />
      {/* follicles + lashes */}
      {Array.from({length: 9}, (_, i) => {
        const u = 0.1 + (i / 8) * 0.8;
        const x = (1 - u) * (1 - u) * 140 + 2 * u * (1 - u) * 540 + u * u * 940;
        const y = (1 - u) * (1 - u) * 1120 + 2 * u * (1 - u) * 760 + u * u * 1120;
        const ang = (u - 0.5) * 1.2;
        const len = 300 + Math.sin(u * Math.PI) * 80;
        const broken = snap >= 0 && i % 3 === 1 && t > snap + i * 0.05;
        const L = broken ? len * 0.35 : len;
        const crack = dry > 0.3;
        return (
          <g key={i}>
            <ellipse cx={x + Math.sin(ang) * 30} cy={y - Math.cos(ang) * 30 + 60} rx={20} ry={44} transform={`rotate(${(ang * 180) / Math.PI} ${x} ${y + 30})`} stroke={col} strokeWidth={3} fill={dry > 0.5 ? 'rgba(251,146,60,0.12)' : 'none'} />
            <path d={`M${x},${y + 60} L${x + Math.sin(ang) * L},${y - Math.cos(ang) * L}`} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
            {crack && <path d={`M${x + Math.sin(ang) * 70 - 10},${y - Math.cos(ang) * 70} l14,-8 l-10,-8 l14,-6`} stroke="#EF4444" strokeWidth={3} fill="none" opacity={dry} />}
            {broken && <path d={`M${x + Math.sin(ang) * L * 2.2},${y - Math.cos(ang) * L * 2.2 + (t - snap) * 600} l${Math.sin(ang) * 150},${-Math.cos(ang) * 150}`} stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={clamp(1 - (t - snap) * 0.8)} />}
          </g>
        );
      })}
    </g>
  );
};
const Bubble: React.FC<{x: number; y: number; text: string; w?: number}> = ({x, y, text, w = 640}) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-w / 2} y={-60} width={w} height={120} rx={60} fill="#fff" stroke={OUT} strokeWidth={4} />
    <path d="M-80,56 L-120,120 L-30,58 Z" fill="#fff" stroke={OUT} strokeWidth={4} />
    <rect x={-74} y={50} width={60} height={14} fill="#fff" />
    <text x={0} y={14} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={40} fill="#1B120C">
      {text}
    </text>
  </g>
);
const Vanity: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={W} height={H} fill="url(#espresso)" />
    <rect x={200} y={180} width={680} height={900} rx={340} fill="#3A2414" stroke="#C8A060" strokeWidth={14} />
    <rect x={220} y={200} width={640} height={860} rx={320} fill="#24160C" />
    {[0, 1, 2, 3, 4].map((i) => (
      <circle key={i} cx={260 + i * 140} cy={170} r={26} fill="#FFE4A8" filter="url(#glow)" opacity={0.85 + 0.1 * Math.sin(t * 3 + i)} />
    ))}
    <rect x={0} y={1420} width={W} height={500} fill="url(#wood)" />
    <rect x={0} y={1420} width={W} height={14} fill="#6E4422" />
  </g>
);

/* ---------------- scenes ---------------- */
type SP = {t: number; d: number; T: number};
const c = (txt: string, seg: number) => CAPS.find((w) => w.seg === seg && w.text.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(txt))?.start ?? 0;
const segStart = (seg: number) => CAPS.find((w) => w.seg === seg)!.start;
const K = {
  kapas: c('kapas', 0),
  bulu: c('bulu', 0),
  brow: segStart(1) - 0.1,
  tolak: c('tolak', 1),
  sci: segStart(2) - 0.1,
  bila: c('bila', 2),
  pengepit: c('pengepit', 2),
  remover: c('remover', 2),
  kering: c('kering', 2),
  keanjalan: c('keanjalan', 2),
  patah: segStart(3) - 0.1,
  snap: c('patah', 3),
  nipis: c('nipis', 3),
  fridge: segStart(4) - 0.1,
  peti: c('peti', 4),
  tapi: c('tapi', 4),
  swap: segStart(5) - 0.1,
  dear: c('dear', 5),
  ing: segStart(6) - 0.1,
  seven: c('7', 6),
  castor: c('castor', 6),
  jojoba: c('jojoba', 6),
  aloe: c('aloe', 6),
  steps: segStart(7) - 0.1,
  cuci: c('cuci', 7),
  sapu: c('sapu', 7),
  tidur: c('tidur', 7) > c('sapu', 7) ? CAPS.filter((w) => w.seg === 7 && w.text.startsWith('tidur'))[1]?.start ?? c('biar', 7) - 0.4 : c('biar', 7) - 0.4,
  cta: segStart(8) - 0.1,
  tekan: c('tekan', 8),
};

// 0 – brow: deadpan Lina holds the cotton pad, zoom to the pad
const B1: React.FC<SP> = ({t, T}) => {
  const zin = ease((T - K.bulu + 0.2) / 0.5);
  return (
    <Svg>
      <Vanity t={T} />
      <Bokeh t={T} />
      <Cam z={1.35 + 0.05 * t + zin * 1.1} cy={1150} x={-zin * 250} y={-zin * 120}>
        <Lina x={540} y={1900} s={1.05} t={T} face="deadpan" armR={{e: [250, -380], h: [150, -560]}} />
        <Pad x={700} y={1300} s={0.9} t={T} lashes={(T - K.kapas + 0.2) * 1.5} />
      </Cam>
    </Svg>
  );
};
// brow side view: thin brow like a minus sign, calculator, whip in + blur out
const B2: React.FC<SP> = ({t, d, T}) => {
  const whip = clamp(1 - t / 0.22);
  const out = clamp((T - (K.sci - 0.45)) / 0.45);
  return (
    <Svg blur={whip * 18 + out * 24}>
      <Vanity t={T} />
      <Cam z={2.6 + ease(t / d) * 0.6} cy={1210} x={whip * 700}>
        <Lina x={540} y={1900} s={1.05} t={T} face="deadpan" brow={0.15} lashes={0.4} />
      </Cam>
      <Pop t={T} at={K.tolak - 0.15} x={830} y={1300}>
        <Calc x={0} y={0} s={0.9} />
      </Pop>
      {T > K.tolak && (
        <g>
          <rect x={250} y={560} width={300} height={22} rx={11} fill="none" stroke={BLUE} strokeWidth={4} />
          <text x={400} y={640} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={36} fill="#fff">
            = "−"
          </text>
        </g>
      )}
    </Svg>
  );
};
// neon wireframe eyelid; mascara label stamped X by tweezers; dry & brittle; elasticity bar drops
const B3: React.FC<SP> = ({t, T}) => {
  const dry = clamp((T - K.kering + 0.2) / 0.6);
  const stamp = clamp((T - (segStart(2) + 0.9)) / 0.25);
  return (
    <Svg>
      <Black />
      <Dust t={T} col="#22D3EE" />
      <Cam z={1 + 0.06 * t} cy={1000} y={170}>
        <EyeWire t={T} dry={dry} />
      </Cam>
      {/* mascara label + stamp */}
      {T < K.bila + 0.4 && (
        <g transform="translate(540,660)">
          <rect x={-170} y={-50} width={340} height={100} rx={14} fill="none" stroke="#fff" strokeWidth={4} filter="url(#glow)" />
          <Lbl x={0} y={18} text="MASKARA" size={54} />
          <g opacity={stamp} transform={`scale(${lerp(2, 1, stamp)})`}>
            <path d="M-120,-90 L120,90 M120,-90 L-120,90" stroke={RED} strokeWidth={20} strokeLinecap="round" filter="url(#glow)" />
          </g>
          <Tweezers x={150} y={-420 + stamp * 260} s={0.9} r={20} close={stamp} neon />
        </g>
      )}
      {T >= K.bila && (
        <>
          <Pop t={T} at={K.pengepit - 0.1} x={230} y={700}>
            <Tweezers x={0} y={-180} s={0.7} r={-20} close={clamp((T - K.pengepit) * 3)} neon />
            <Lbl x={0} y={110} text="PENGEPIT" size={30} />
          </Pop>
          <Pop t={T} at={K.remover - 0.1} x={830} y={700}>
            <ellipse cx={0} cy={0} rx={90} ry={74} fill="none" stroke="#fff" strokeWidth={4} filter="url(#glow)" />
            <Lbl x={0} y={120} text="REMOVER KASAR" size={30} />
          </Pop>
        </>
      )}
      <Pop t={T} at={K.kering - 0.1} x={540} y={1500}>
        <rect x={-330} y={-46} width={660} height={92} rx={14} fill="rgba(251,146,60,0.12)" stroke="#FB923C" strokeWidth={4} filter="url(#glow)" />
        <Lbl x={0} y={16} text="AKAR KERING & RAPUH" size={44} col="#FDBA74" />
      </Pop>
      {T > K.keanjalan - 0.3 && <Meter x={280} y={1620} label="KEANJALAN" v={lerp(0.9, 0.18, (T - K.keanjalan + 0.3) / 0.9)} col={RED} tag={T > K.keanjalan + 0.4 ? 'LOW' : undefined} />}
      <Glitch t={T} at={K.sci} />
    </Svg>
  );
};
// push-in on a lash: cracks and snaps out of the follicle
const B4: React.FC<SP> = ({t, d, T}) => {
  const [sx, sy] = shake(T, K.snap, 18);
  return (
    <Svg>
      <Black />
      <Dust t={T} col="#FB923C" />
      <Cam z={1.25 + eio(t / d) * 0.7} cy={1000} x={sx} y={sy + 120}>
        <EyeWire t={T} dry={1} snap={K.snap} />
      </Cam>
      <Pop t={T} at={K.snap} x={540} y={1520}>
        <Pill x={0} y={0} text="SENANG PATAH" w={380} />
      </Pop>
      <Pop t={T} at={K.nipis - 0.1} x={540} y={1610}>
        <Lbl x={0} y={0} text="berbulan-bulan… masih nipis" size={34} col="#FDBA74" />
      </Pop>
    </Svg>
  );
};
// fridge full of oil bottles, iris reveal, resigned Lina
const B5: React.FC<SP> = ({t, T}) => {
  const iris = ease(t / 0.6) * 1300;
  const open = ease((T - K.peti + 0.3) / 0.5);
  const [sx, sy] = [Math.sin(T * 13) * 4, Math.cos(T * 11) * 4];
  const cols = ['#E8B030', '#C9822E', '#E6D27A', '#B8D48A', '#D9A066', '#E2B85A', '#A8C070', '#D08A40'];
  return (
    <Svg>
      <defs>
        <clipPath id="iris9">
          <circle cx={540} cy={960} r={iris} />
        </clipPath>
      </defs>
      <rect width={W} height={H} fill="#000" />
      <g clipPath="url(#iris9)">
        <Cam z={1.05} x={sx} y={sy}>
          <rect width={W} height={H} fill="#2C3A44" />
          <rect x={0} y={1500} width={W} height={420} fill="#5A6670" />
          {/* fridge */}
          <rect x={380} y={300} width={600} height={1250} rx={30} fill="#E8EEF2" stroke={OUT} strokeWidth={4} />
          <rect x={410} y={340} width={540} height={1170} rx={18} fill="#CFE7F2" opacity={open} />
          {[0, 1, 2].map((r) => (
            <g key={r} opacity={open}>
              <rect x={410} y={640 + r * 300} width={540} height={10} fill="#fff" />
              {Array.from({length: 6}, (_, i) => (
                <OilB key={i} x={460 + i * 90} y={560 + r * 300} c={cols[(i + r * 3) % 8]} s={0.75} r={((i + r) % 3) * 6 - 6} />
              ))}
            </g>
          ))}
          {/* door swinging open */}
          <path d={`M380,300 L${380 - 380 * open},${330 - 30 * open} L${380 - 380 * open},${1520 + 30 * open} L380,1550 Z`} fill="#F4F8FA" stroke={OUT} strokeWidth={4} />
          <Lina x={280} y={1950} s={1.05} t={T} face="pasrah" headTilt={-6} armR={{e: [230, -330], h: [330, -470]}} />
        </Cam>
      </g>
      <Pop t={T} at={K.tapi - 0.2} x={520} y={660}>
        <Bubble x={0} y={0} text="Malasnya nak sapu 5 botol..." w={700} />
      </Pop>
    </Svg>
  );
};
// one bottle drops on a wooden table, bounce
const B6: React.FC<SP> = ({t, T}) => {
  const fall = T - K.swap;
  const y = fall < 0.35 ? -600 + (fall / 0.35) * 1530 : 930 - Math.abs(Math.sin((fall - 0.35) * 9)) * 60 * Math.exp(-(fall - 0.35) * 4);
  const [sx, sy] = shake(T, K.swap + 0.35, 12, 0.3);
  return (
    <Svg>
      <Planks />
      <Bokeh t={T} />
      <rect x={0} y={1280} width={W} height={640} fill="url(#wood)" />
      <Cam z={1 + 0.06 * t} cy={1100} x={sx} y={sy}>
        <Bottle x={540} y={y} h={760} glow={clamp((T - K.dear) * 2)} />
      </Cam>
      <Pop t={T} at={K.dear} x={540} y={1460}>
        <rect x={-380} y={-44} width={760} height={88} rx={44} fill="#141414" stroke="#F5C542" strokeWidth={3} />
        <text x={0} y={14} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={38} fill="#fff">
          Advanced Growth · Lash & Brow
        </text>
      </Pop>
    </Svg>
  );
};
// 7 oils: bottle + 3 pills, neon lashes getting a golden coat
const B7: React.FC<SP> = ({t, T}) => {
  const gold = clamp((T - K.castor) / 2.5);
  return (
    <Svg>
      <Black />
      <Dust t={T} col="#F5C542" />
      <g opacity={0.55}>
        <Cam z={0.9} cy={900} y={-120}>
          <EyeWire t={T} dry={0} />
        </Cam>
      </g>
      <g filter="url(#glow)" opacity={gold}>
        <path d="M140,1000 Q540,640 940,1000" stroke="#F5C542" strokeWidth={10} fill="none" />
      </g>
      <Bottle x={240} y={1180} h={640} r={-6} glow={0.8} />
      <Pop t={T} at={K.seven - 0.1} x={540} y={640}>
        <rect x={-300} y={-52} width={600} height={104} rx={52} fill="#22C55E" />
        <text x={0} y={16} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={46} fill="#fff">
          ✔ 7 BAHAN MINYAK
        </text>
      </Pop>
      <Pop t={T} at={K.castor - 0.1} x={720} y={960}>
        <Chip text="Castor Oil" w={330} />
      </Pop>
      <Pop t={T} at={K.jojoba - 0.1} x={720} y={1080}>
        <Chip text="Jojoba Oil" w={330} />
      </Pop>
      <Pop t={T} at={K.aloe - 0.1} x={680} y={1210}>
        <Chip text="Aloe Vera · Kulit sensitif" w={500} />
      </Pop>
    </Svg>
  );
};
// steps: CUCI → SAPU → TIDUR with horizontal wipes
const B8: React.FC<SP> = ({T}) => {
  const p2 = ease((T - K.sapu + 0.1) / 0.3), p3 = ease((T - K.tidur + 0.1) / 0.3);
  const panel = (n: string, label: string, bg: string, content: React.ReactNode, x: number) => (
    <g transform={`translate(${x},0)`}>
      <rect width={W} height={H} fill={bg} />
      {content}
      <g transform="translate(540,1460)">
        <rect x={-260} y={-60} width={520} height={120} rx={22} fill="#141414" stroke="rgba(255,255,255,0.4)" strokeWidth={3} />
        <circle cx={-190} cy={0} r={40} fill={AMBER} />
        <text x={-190} y={16} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={44} fill="#fff">
          {n}
        </text>
        <text x={40} y={22} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={64} fill="#fff" letterSpacing={4}>
          {label}
        </text>
      </g>
    </g>
  );
  return (
    <Svg>
      {panel(
        '1',
        'CUCI',
        '#2E5A66',
        <g>
          <Pad x={540} y={980} s={1.8} t={T} lashes={0} />
          {Array.from({length: 10}, (_, i) => {
            const u = (T * 0.7 + i / 10) % 1;
            return <circle key={i} cx={320 + ((i * 83) % 440)} cy={1240 - u * 600} r={16 + (i % 3) * 10} fill="rgba(255,255,255,0.25)" stroke="#BFE8FF" strokeWidth={3} opacity={Math.sin(u * Math.PI)} />;
          })}
        </g>,
        0,
      )}
      {panel(
        '2',
        'SAPU',
        '#5A3418',
        <g>
          <path d="M200,1080 Q540,820 880,1080" stroke="#1B120C" strokeWidth={14} fill="none" />
          {Array.from({length: 12}, (_, i) => {
            const u = i / 11;
            const x = 200 + u * 680, y = 1080 - Math.sin(u * Math.PI) * 190;
            return <path key={i} d={`M${x},${y} l${(u - 0.5) * 60},-150`} stroke="#1B120C" strokeWidth={9} strokeLinecap="round" />;
          })}
          {(() => {
            const u = ((T - K.sapu) * 0.8) % 1;
            return (
              <g transform={`translate(${300 + u * 480},${980 - Math.sin(u * Math.PI) * 140 - u * 60}) rotate(-30)`}>
                <rect x={-14} y={-280} width={28} height={240} rx={10} fill="#111" />
                <rect x={-26} y={-40} width={52} height={110} rx={22} fill="#F5C542" stroke={OUT} strokeWidth={3} />
              </g>
            );
          })()}
          <text x={540} y={700} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={40} fill="#FDE68A">
            akar → hujung
          </text>
        </g>,
        (1 - p2) * W,
      )}
      {panel(
        '3',
        'TIDUR',
        '#161C3A',
        <g>
          <g transform="translate(80,260)"><path d="M760,420 A140,140 0 1,0 860,640 A110,110 0 1,1 760,420 Z" fill="#FFE7A0" filter="url(#glow)" /></g>
          <rect x={100} y={1180} width={880} height={140} rx={30} fill="#3A4A7A" />
          <rect x={120} y={1060} width={260} height={130} rx={50} fill="#E8ECF8" />
          <g transform="translate(250,1110) rotate(-80) scale(0.8) translate(0,690)">
            <LinaHead face="sleep" t={T} />
          </g>
          <rect x={300} y={1100} width={660} height={140} rx={40} fill="#6A7AB0" />
          {[0, 1, 2].map((i) => (
            <text key={i} x={420 + i * 50} y={940 - i * 60 - ((T * 30) % 30)} fontFamily={SANS} fontWeight={800} fontSize={44 + i * 10} fill="#fff" opacity={0.8}>
              z
            </text>
          ))}
        </g>,
        (1 - p3) * W,
      )}
      <Pop t={T} at={c('10', 7) - 0.1} x={540} y={600}>
        <rect x={-130} y={-46} width={260} height={92} rx={14} fill="rgba(59,130,246,0.2)" stroke={BLUE} strokeWidth={4} />
        <text x={0} y={16} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={44} fill="#fff">
          &lt;10 saat
        </text>
      </Pop>
    </Svg>
  );
};
// CTA: hero bottle + gift → zoom out to phone, yellow bag pulse
const B9: React.FC<SP> = ({t, T}) => {
  const out = ease((T - (K.tekan - 1.6)) / 0.8);
  const glow = T > K.tekan ? 0.5 + 0.5 * Math.sin(T * 10) : 0;
  const [sx, sy] = shake(T, K.tekan, 10, 0.3);
  return (
    <Svg>
      <Espresso />
      <Bokeh t={T} />
      <g opacity={1 - out}>
        <Cam z={1.15 - 0.1 * clamp(t / 2)} cy={1000}>
          <Bottle x={420} y={1000} h={820} glow={0.8} />
          <Pop t={T} at={c('free', 8) - 0.2} x={770} y={900} rot={8}>
            <Gift x={0} y={0} s={1.2} />
          </Pop>
        </Cam>
      </g>
      {out > 0 && (
        <Cam z={lerp(1.6, 1, out)} cy={1000} x={sx} y={sy}>
          <rect x={300} y={1450} width={480} height={600} rx={200} fill="url(#skin)" />
          <g transform="translate(540,1000)">
            <rect x={-250} y={-500} width={500} height={1000} rx={60} fill="#111" stroke="#333" strokeWidth={6} />
            <rect x={-228} y={-478} width={456} height={956} rx={44} fill="#1E1A17" />
            <rect x={-228} y={-478} width={456} height={620} rx={44} fill="url(#amberBg)" />
            <Bottle x={0} y={-170} h={540} />
            <rect x={-228} y={150} width={456} height={328} fill="#fff" />
            <text x={-200} y={210} fontFamily={SANS} fontWeight={700} fontSize={30} fill="#111">
              Advanced Growth
            </text>
            <text x={-200} y={248} fontFamily={SANS} fontWeight={500} fontSize={22} fill="#555">
              Lash & Brow Enhancer · Dear Louvette
            </text>
            <rect x={-200} y={272} width={150} height={36} rx={8} fill="#E0262E" />
            <text x={-125} y={298} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={20} fill="#fff">
              FREE GIFT
            </text>
            <g transform="translate(-160,410)">
              <circle r={52 + glow * 10} fill="#FACC15" opacity={0.35 * glow} filter="url(#glow)" />
              <rect x={-38} y={-30} width={76} height={64} rx={10} fill="#F59E0B" />
              <path d="M-18,-30 Q-18,-54 0,-54 Q18,-54 18,-30" stroke="#F59E0B" strokeWidth={8} fill="none" />
            </g>
          </g>
          <rect x={250} y={1270} width={120} height={70} rx={35} fill="url(#skinHead)" transform="rotate(-20 310 1305)" />
        </Cam>
      )}
      {T > K.tekan && (
        <g transform={`translate(${380 + Math.sin(T * 8) * 10},${1300 - Math.sin(T * 8) * 10})`}>
          <path d="M0,0 L60,-60 L60,-30 L130,-30 L130,30 L60,30 L60,60 Z" fill="#FACC15" stroke="#7A5A00" strokeWidth={4} transform="rotate(135)" />
        </g>
      )}
      {T > K.tekan - 0.1 && (
        <g transform={`translate(780,560) rotate(-10) scale(${lerp(1.6, 1, ease((T - K.tekan + 0.1) / 0.15))})`}>
          <rect x={-210} y={-50} width={420} height={100} rx={14} fill="rgba(0,0,0,0.35)" stroke="#FACC15" strokeWidth={8} />
          <text x={0} y={20} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={48} fill="#FACC15" letterSpacing={2}>
            BEG KUNING ↓
          </text>
        </g>
      )}
    </Svg>
  );
};

const PLAN: [number, number, React.FC<SP>][] = [
  [0, K.brow, B1],
  [K.brow, K.sci, B2],
  [K.sci, K.patah, B3],
  [K.patah, K.fridge, B4],
  [K.fridge, K.swap, B5],
  [K.swap, K.ing, B6],
  [K.ing, K.steps, B7],
  [K.steps, K.cta, B8],
  [K.cta, 99, B9],
];
/* ---------------- captions (Figma selection box) ---------------- */
type Phrase = {words: Cap[]; start: number; end: number};
const PHRASES: Phrase[] = (() => {
  const out: Phrase[] = [];
  let cur: Cap[] = [];
  const flush = () => {
    if (cur.length) out.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end});
    cur = [];
  };
  CAPS.filter((c) => c.who !== 'F').forEach((c, i, arr) => {
    const prev = arr[i - 1];
    if (cur.length && (cur.length >= 3 || c.seg !== prev.seg || c.start - prev.end > 0.28)) flush();
    cur.push(c);
  });
  flush();
  return out;
})();
const Captions: React.FC<{t: number}> = ({t}) => {
  const i = PHRASES.findIndex((p, k) => t >= p.start - 0.05 && t < (PHRASES[k + 1]?.start ?? p.end + 0.6) - 0.05 && t < p.end + 0.6);
  if (i < 0) return null;
  const p = PHRASES[i];
  const keyIdx = Math.max(
    0,
    p.words.findIndex((w) => w.key),
  );
  const hasKey = p.words.some((w) => w.key);
  const boxIdx = hasKey ? keyIdx : p.words.reduce((b, w, k) => (w.text.length > p.words[b].text.length ? k : b), 0);
  const whisper = p.words[0].who === 'W';
  const pk = back((t - p.start) / 0.18);
  return (
    <div style={{position: 'absolute', top: 360, width: '100%', display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 18px', padding: '0 90px', boxSizing: 'border-box', transform: `scale(${0.9 + 0.1 * pk})`}}>
      {p.words.map((w, k) => {
        const on = t >= w.start - 0.04;
        const boxed = k === boxIdx && t >= w.start - 0.06;
        return (
          <span key={k} style={{position: 'relative', fontFamily: SANS, fontWeight: 600, fontSize: 64, fontStyle: whisper ? 'italic' : 'normal', color: '#fff', opacity: on ? 1 : 0.55, textShadow: '0 3px 14px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.95)', WebkitTextStroke: '2px rgba(0,0,0,0.55)', paintOrder: 'stroke fill', padding: '2px 10px', lineHeight: 1.25}}>
            {w.text}
            {boxed && (
              <span style={{position: 'absolute', inset: 0, border: `3px solid ${BLUE}`, background: 'rgba(59,130,246,0.18)'}}>
                {[
                  [-7, -7],
                  [-7, 'r'],
                  ['b', -7],
                  ['b', 'r'],
                ].map(([a, b], j) => (
                  <span key={j} style={{position: 'absolute', width: 12, height: 12, background: '#fff', border: `2.5px solid ${BLUE}`, top: a === 'b' ? undefined : (a as number), bottom: a === 'b' ? -7 : undefined, left: b === 'r' ? undefined : (b as number), right: b === 'r' ? -7 : undefined}} />
                ))}
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
};

export const Louvette9Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {PLAN.map(([a, b, Scene], i) => (t >= a && t < b ? <Scene key={i} t={t - a} d={Math.min(b, LOUVETTE9_S) - a} T={t} /> : null))}
      <Captions t={t} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1700, textAlign: 'center', fontFamily: SANS, fontWeight: 500, fontSize: 24, color: 'rgba(255,255,255,0.8)'}}>Produk kosmetik · Kesan berbeza bagi setiap individu</div>
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('louvette9/audio.mp3')} />
    </AbsoluteFill>
  );
};
