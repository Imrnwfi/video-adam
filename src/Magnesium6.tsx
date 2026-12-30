// NHF Magnesium Bisglycinate — puppet-science-gag-explainer style.
// 2D cutout puppet (Afiq) on warm espresso sets + black neon-wireframe science + ball-and-stick molecules
// + Figma selection-box captions. Our own drawings; product = user's packshot.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import captions from './captions-magnesium6.json';
import {Handle3} from './s3/ui3';

// Scene/caption times are on the original 66s VO timeline; the narrator was later sped up 1.12x.
// WARP maps output time -> original time (piecewise linear) so everything stays in sync.
const ORIG_S = 66.0;
const WARP: [number, number][] = [[0.0000, 0.0000], [0.1000, 0.1000], [4.9637, 4.4426], [5.1100, 4.5889], [9.6623, 8.6534], [9.8200, 8.8111], [15.2150, 13.6281], [15.3600, 13.7731], [22.1862, 19.8679], [22.3900, 20.0717], [27.1488, 24.3207], [28.7800, 25.9519], [34.2362, 30.8235], [34.4300, 31.0173], [41.7161, 37.5227], [41.9200, 37.7266], [45.8287, 41.2166], [45.9300, 41.3178], [47.5877, 42.7979], [47.8400, 43.0502], [54.2075, 48.7355], [54.4000, 48.9280], [59.8319, 53.7779], [60.0400, 53.9860], [65.4079, 58.7788], [66.0000, 59.3709]];
export const MAGNESIUM6_S = 59.4;
const unwarp = (tn: number) => {
  for (let i = 1; i < WARP.length; i++) {
    const [o0, n0] = WARP[i - 1];
    const [o1, n1] = WARP[i];
    if (tn <= n1) return o0 + ((tn - n0) / (n1 - n0)) * (o1 - o0);
  }
  return ORIG_S;
};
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

/* ---------------- product ---------------- */
const BW = 597;
const BH = 1197;
const Bottle: React.FC<{x: number; y: number; h: number; r?: number; shadow?: boolean}> = ({x, y, h, r = 0, shadow = true}) => {
  const w = (h * BW) / BH;
  return (
    <g transform={`translate(${x},${y}) rotate(${r})`}>
      {shadow && <ellipse cx={0} cy={h / 2 - 6} rx={w * 0.48} ry={h * 0.035} fill="#000" opacity={0.45} filter="url(#soft)" />}
      <image href={staticFile('magnesium6/bottle.png')} x={-w / 2} y={-h / 2} width={w} height={h} />
    </g>
  );
};

/* ---------------- puppet: Afiq ---------------- */
const Limb: React.FC<{a: [number, number]; b: [number, number]; w: number; fill?: string}> = ({a, b, w, fill = 'url(#skin)'}) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI - 90;
  return <rect x={-w / 2} y={-w * 0.15} width={w} height={len + w * 0.3} rx={w / 2} fill={fill} stroke={OUT} strokeWidth={2} transform={`translate(${a[0]},${a[1]}) rotate(${ang})`} />;
};
const Joint: React.FC<{p: [number, number]; r: number; fill?: string}> = ({p, r, fill = 'url(#skinHead)'}) => <circle cx={p[0]} cy={p[1]} r={r} fill={fill} stroke={OUT} strokeWidth={2} />;

type Arm = {e: [number, number]; h: [number, number]};
type FaceT = 'deadpan' | 'smile' | 'stress' | 'sleep' | 'calm' | 'wince';
const Head: React.FC<{face: FaceT; t: number}> = ({face, t}) => {
  const blink = (t % 3.3) < 0.12;
  const closed = face === 'sleep' || face === 'calm' || blink;
  return (
    <g>
      <rect x={-46} y={-640} width={92} height={90} rx={30} fill="url(#skin)" stroke={OUT} strokeWidth={2} />
      <circle cx={-98} cy={-690} r={24} fill="url(#skinHead)" stroke={OUT} strokeWidth={2} />
      <circle cx={98} cy={-690} r={24} fill="url(#skinHead)" stroke={OUT} strokeWidth={2} />
      <ellipse cx={0} cy={-700} rx={100} ry={120} fill="url(#skinHead)" stroke={OUT} strokeWidth={2} />
      <path d="M-102,-720 Q-108,-830 0,-832 Q108,-830 102,-720 Q96,-770 40,-784 Q-30,-770 -102,-720 Z" fill="#1B120C" />
      {/* brows */}
      {face === 'stress' ? (
        <path d="M-62,-736 L-18,-722 M18,-722 L62,-736" stroke="#1B120C" strokeWidth={8} strokeLinecap="round" />
      ) : (
        <path d="M-62,-730 L-18,-730 M18,-730 L62,-730" stroke="#1B120C" strokeWidth={7} strokeLinecap="round" />
      )}
      {closed ? (
        <path d="M-52,-698 Q-38,-690 -24,-698 M24,-698 Q38,-690 52,-698" stroke="#1B120C" strokeWidth={6} fill="none" strokeLinecap="round" />
      ) : (
        <>
          <circle cx={-38} cy={-698} r={9} fill="#1B120C" />
          <circle cx={38} cy={-698} r={9} fill="#1B120C" />
        </>
      )}
      <path d="M-6,-680 Q-12,-652 4,-650" stroke="rgba(90,45,20,0.6)" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M-34,-630 Q0,-642 34,-630" stroke="#1B120C" strokeWidth={6} fill="none" strokeLinecap="round" />
      {face === 'smile' || face === 'calm' ? (
        <path d="M-24,-612 Q0,-596 24,-612" stroke="#5A2A18" strokeWidth={6} fill="none" strokeLinecap="round" />
      ) : face === 'wince' ? (
        <path d="M-22,-606 L-8,-612 L6,-604 L22,-610" stroke="#5A2A18" strokeWidth={5} fill="none" strokeLinecap="round" />
      ) : (
        <path d="M-20,-608 L20,-608" stroke="#5A2A18" strokeWidth={6} strokeLinecap="round" />
      )}
    </g>
  );
};
/* front puppet; origin = waist centre. */
const Afiq: React.FC<{x: number; y: number; s?: number; t: number; outfit?: 'singlet' | 'shirt'; face?: FaceT; armL?: Arm; armR?: Arm; squish?: number; headTilt?: number}> = ({x, y, s = 1, t, outfit = 'singlet', face = 'deadpan', armL, armR, squish = 0, headTilt = 0}) => {
  const aL: Arm = armL ?? {e: [-215, -320], h: [-205, -140]};
  const aR: Arm = armR ?? {e: [215, -320], h: [205, -140]};
  const cloth = outfit === 'shirt' ? 'url(#shirt)' : 'url(#singlet)';
  const sx = 1 + squish;
  const breathe = Math.sin(t * 2) * 4;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {/* back arm parts */}
      <Limb a={[-178, -488]} b={aL.e} w={68} fill={outfit === 'shirt' ? 'url(#shirt)' : 'url(#skin)'} />
      <Limb a={aL.e} b={aL.h} w={60} />
      <Limb a={[178, -488]} b={aR.e} w={68} fill={outfit === 'shirt' ? 'url(#shirt)' : 'url(#skin)'} />
      <Limb a={aR.e} b={aR.h} w={60} />
      <g transform={`translate(0,${breathe}) scale(${sx},1)`}>
        {/* skin torso */}
        <path d="M-165,-520 Q-190,-320 -196,-170 Q-205,-20 -150,0 L150,0 Q205,-20 196,-170 Q190,-320 165,-520 Q0,-566 -165,-520 Z" fill="url(#skin)" stroke={OUT} strokeWidth={2} />
        {outfit === 'singlet' ? (
          <>
            <path d="M-152,-432 Q-182,-250 -194,-170 Q-205,-20 -150,0 L150,0 Q205,-20 194,-170 Q182,-250 152,-432 Q100,-372 60,-452 Q0,-404 -60,-452 Q-100,-372 -152,-432 Z" fill={cloth} stroke={OUT} strokeWidth={2} />
            <path d="M-128,-440 L-118,-530 M128,-440 L118,-530" stroke="#EDEAE4" strokeWidth={22} strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M-170,-520 Q-196,-320 -200,-170 Q-208,-20 -152,0 L152,0 Q208,-20 200,-170 Q196,-320 170,-520 Q0,-560 -170,-520 Z" fill={cloth} stroke={OUT} strokeWidth={2} />
            <path d="M-60,-552 L0,-480 L60,-552 L30,-560 L0,-520 L-30,-560 Z" fill="#E7F0FB" stroke={OUT} strokeWidth={2} />
            <path d="M0,-480 L0,0" stroke="rgba(60,80,110,0.35)" strokeWidth={3} />
            {[-420, -320, -220, -120].map((yy) => (
              <circle key={yy} cx={0} cy={yy} r={6} fill="#F4F8FD" stroke="rgba(60,80,110,0.4)" strokeWidth={2} />
            ))}
          </>
        )}
        {/* moobs + belly shading */}
        <path d="M-160,-330 Q-90,-262 -12,-326" stroke="rgba(0,0,0,0.2)" strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d="M160,-330 Q90,-262 12,-326" stroke="rgba(0,0,0,0.2)" strokeWidth={8} fill="none" strokeLinecap="round" />
        <ellipse cx={-80} cy={-370} rx={60} ry={40} fill="#fff" opacity={0.18} />
        <ellipse cx={80} cy={-370} rx={60} ry={40} fill="#fff" opacity={0.12} />
        <path d="M-180,-150 Q0,-60 180,-150" stroke="rgba(0,0,0,0.14)" strokeWidth={8} fill="none" />
      </g>
      {/* shoulder joints (detached look) */}
      <Joint p={aL.e} r={32} />
      <Joint p={aR.e} r={32} />
      <Joint p={aL.h} r={36} />
      <Joint p={aR.h} r={36} />
      <g transform={`rotate(${headTilt} 0 -560)`}>
        <Head face={face} t={t} />
      </g>
    </g>
  );
};
/* side profile, facing right; origin = feet */
const AfiqSide: React.FC<{x: number; y: number; s?: number; t: number; belly?: number}> = ({x, y, s = 1, t, belly = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <Limb a={[-10, -560]} b={[0, -20]} w={74} />
    <Limb a={[30, -560]} b={[40, -20]} w={74} />
    <ellipse cx={20} cy={-10} rx={70} ry={22} fill="#2A1A10" />
    {/* shorts */}
    <path d="M-60,-700 L110,-700 L120,-520 L-70,-520 Z" fill="#3B5A3A" stroke={OUT} strokeWidth={2} />
    <path d="M-60,-660 L115,-660 M-65,-600 L118,-600 M0,-700 L0,-520 M60,-700 L62,-520" stroke="rgba(0,0,0,0.25)" strokeWidth={4} />
    {/* torso + belly */}
    <path d="M-70,-1180 Q-90,-950 -70,-700 L110,-700 Q120,-900 90,-1180 Z" fill="url(#skin)" stroke={OUT} strokeWidth={2} />
    <g transform={`translate(110,-860) scale(${belly})`}>
      <ellipse cx={0} cy={0} rx={150} ry={175} fill="url(#skinHead)" stroke={OUT} strokeWidth={2} />
      {Array.from({length: 22}, (_, i) => {
        const a = -0.9 + (i / 22) * 1.8;
        const r = 95 + (i % 4) * 14;
        const px = Math.cos(a) * r * 0.9;
        const py = Math.sin(a) * r;
        return <path key={i} d={`M${px},${py} q${6 + (i % 3) * 3},-${8 + (i % 2) * 6} ${10},-${14}`} stroke="#3A2416" strokeWidth={2.5} fill="none" opacity={0.75} />;
      })}
      <ellipse cx={70} cy={30} rx={9} ry={13} fill="#5A2E18" />
    </g>
    {/* singlet rolled up + strap */}
    <path d="M-80,-1180 Q-96,-1080 -80,-990 L100,-990 Q150,-1080 96,-1180 Z" fill="url(#singlet)" stroke={OUT} strokeWidth={2} />
    <Limb a={[10, -1160]} b={[20, -880]} w={60} />
    <Limb a={[20, -880]} b={[40, -640]} w={54} />
    <Joint p={[10, -1160]} r={44} />
    <Joint p={[20, -880]} r={28} />
    <Joint p={[40, -640]} r={32} />
    {/* head (side) */}
    <rect x={-30} y={-1260} width={80} height={90} rx={30} fill="url(#skin)" stroke={OUT} strokeWidth={2} />
    <ellipse cx={20} cy={-1330} rx={100} ry={115} fill="url(#skinHead)" stroke={OUT} strokeWidth={2} />
    <path d="M-80,-1360 Q-60,-1460 40,-1448 Q120,-1430 118,-1370 Q60,-1400 -10,-1380 Q-50,-1340 -80,-1300 Z" fill="#1B120C" />
    <path d="M116,-1330 Q140,-1310 118,-1296" stroke={OUT} strokeWidth={3} fill="url(#skinHead)" />
    <circle cx={74} cy={-1340} r={8} fill="#1B120C" opacity={(t % 3) < 0.12 ? 0.1 : 1} />
    <path d="M84,-1268 Q104,-1270 112,-1262" stroke="#1B120C" strokeWidth={5} fill="none" />
    <circle cx={-34} cy={-1326} r={22} fill="url(#skinHead)" stroke={OUT} strokeWidth={2} />
  </g>
);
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

/* ---------------- sets ---------------- */
const Office: React.FC<{t: number; dark?: boolean}> = ({t}) => (
  <g>
    <rect width={W} height={H} fill="#1C2230" />
    <rect x={0} y={0} width={W} height={1400} fill="#26303F" />
    {/* blinds */}
    <g opacity={0.9}>
      <rect x={60} y={260} width={560} height={760} fill="#3A4658" />
      {Array.from({length: 19}, (_, i) => (
        <rect key={i} x={60} y={262 + i * 40} width={560} height={26} fill="#59687E" />
      ))}
    </g>
    <rect x={760} y={420} width={240} height={340} rx={8} fill="#202838" />
    <rect x={0} y={1390} width={W} height={530} fill="url(#wood)" />
    <rect x={0} y={1390} width={W} height={14} fill="#6E4422" />
    {/* paper stacks */}
    {[0, 1, 2, 3, 4].map((i) => (
      <rect key={i} x={40} y={1360 - i * 22} width={220} height={22} fill={i % 2 ? '#E8E4DA' : '#F6F3EC'} stroke="rgba(0,0,0,0.2)" strokeWidth={1.5} />
    ))}
    {/* laptop */}
    <path d="M700,1390 L1040,1390 L1000,1180 L740,1180 Z" fill="#4A4F5A" stroke="#2A2E36" strokeWidth={3} />
    <rect x={660} y={1386} width={420} height={18} rx={6} fill="#6A707C" />
    <circle cx={870} cy={1285} r={14} fill="#9AA0AA" opacity={0.5} />
    {/* mug */}
    <g transform="translate(320,1430)">
      <path d="M-40,-60 L40,-60 L34,10 L-34,10 Z" fill="#F1ECE4" stroke="rgba(0,0,0,0.25)" strokeWidth={2} />
      <path d="M40,-46 Q66,-36 38,-10" stroke="#F1ECE4" strokeWidth={10} fill="none" />
      {[0, 1].map((i) => (
        <path key={i} d={`M${-12 + i * 20},-72 q-10,-20 0,-40 q10,-20 0,-40`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.25 + 0.2 * Math.sin(t * 2 + i)} />
      ))}
    </g>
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

/* ---------------- wireframe ---------------- */
const BODY_PATH =
  'M540,250 m-95,0 a95,110 0 1,0 190,0 a95,110 0 1,0 -190,0 M500,355 L500,410 Q380,420 330,470 Q290,520 280,700 L250,1100 Q245,1160 270,1170 L300,1100 L330,760 L350,760 Q350,900 380,1050 L380,1250 L400,1820 L500,1820 L520,1300 L540,1250 L560,1300 L580,1820 L680,1820 L700,1250 L700,1050 Q730,900 730,760 L750,760 L780,1100 L810,1170 Q835,1160 830,1100 L800,700 Q790,520 750,470 Q700,420 580,410 L580,355';
const Wire: React.FC<{t: number; ribs?: boolean; belly?: number; stomach?: boolean}> = ({t, ribs = true, belly = 0, stomach}) => (
  <g>
    <path d={BODY_PATH} stroke="#fff" strokeWidth={3} fill="none" opacity={0.9} filter="url(#glow)" />
    {ribs &&
      Array.from({length: 7}, (_, i) => (
        <path key={i} d={`M${450 - i * 6},${560 + i * 50} Q540,${600 + i * 50} ${630 + i * 6},${560 + i * 50}`} stroke="#fff" strokeWidth={1.5} fill="none" opacity={0.25} />
      ))}
    <path d="M540,470 L540,1180" stroke="#fff" strokeWidth={1.5} strokeDasharray="10 12" opacity={0.3} />
    {belly > 0 && (
      <g opacity={belly}>
        <ellipse cx={540} cy={930} rx={170} ry={150} fill="none" stroke="#fff" strokeWidth={2.5} opacity={0.8} />
        {Array.from({length: 14}, (_, i) => (
          <path key={i} d={`M${380 + i * 24},800 L${380 + i * 24 - 60},1070`} stroke="#fff" strokeWidth={1.2} opacity={0.3} />
        ))}
      </g>
    )}
    {stomach !== undefined && null}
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

/* ---------------- molecules ---------------- */
type Atom = [number, number, number, number, number]; // x,y,z,r,colorIdx
const ringPts = (cx: number, cy: number, n: number, r: number, rot = 0) => Array.from({length: n}, (_, i) => [cx + Math.cos(rot + (i / n) * Math.PI * 2) * r, cy + Math.sin(rot + (i / n) * Math.PI * 2) * r]);
const STEROID: {atoms: Atom[]; bonds: [number, number][]} = (() => {
  const atoms: Atom[] = [];
  const bonds: [number, number][] = [];
  const add = (x: number, y: number, z: number, r: number, c: number) => {
    const k = atoms.findIndex((a) => Math.hypot(a[0] - x, a[1] - y) < 8);
    if (k >= 0) return k;
    atoms.push([x, y, z, r, c]);
    return atoms.length - 1;
  };
  const rings = [
    [-150, 40, 6],
    [-20, -35, 6],
    [110, 40, 6],
    [225, -20, 5],
  ];
  rings.forEach(([cx, cy, n], ri) => {
    const pts = ringPts(cx, cy, n, n === 6 ? 75 : 66, n === 6 ? Math.PI / 6 : 0.3);
    const ids = pts.map(([x, y], i) => add(x, y, Math.sin(i + ri) * 22, 26, 0));
    ids.forEach((id, i) => bonds.push([id, ids[(i + 1) % ids.length]]));
  });
  const extra: [number, number, number, number][] = [
    [-280, 110, 0, 2],
    [300, -110, 10, 2],
    [340, -40, -10, 2],
    [-40, -160, 20, 2],
    [140, -100, -20, 2],
  ];
  extra.forEach(([x, y, z, c]) => {
    const id = add(x, y, z, 22, c);
    let best = 0;
    let bd = 1e9;
    atoms.forEach((a, i) => {
      if (i === id) return;
      const d = Math.hypot(a[0] - x, a[1] - y);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    bonds.push([id, best]);
  });
  const n0 = atoms.length;
  for (let i = 0; i < n0; i++) {
    const a = atoms[i];
    if (a[4] !== 0 || i % 2) continue;
    const id = add(a[0] * 1.08, a[1] * 1.25 + (i % 4 ? 40 : -40), a[2] + 70, 14, 1);
    bonds.push([i, id]);
  }
  return {atoms, bonds};
})();
const MGLY: {atoms: Atom[]; bonds: [number, number][]} = (() => {
  const atoms: Atom[] = [[0, 0, 0, 62, 4]];
  const bonds: [number, number][] = [];
  [0, Math.PI].forEach((base) => {
    const p = (r: number, a: number, z: number): [number, number, number] => [Math.cos(base + a) * r, Math.sin(base + a) * r * 0.7, z];
    const pts: [number, number, number, number][] = [
      [...p(120, 0.5, 40), 3],
      [...p(120, -0.5, -40), 2],
      [...p(210, 0.35, 30), 0],
      [...p(210, -0.35, -30), 0],
      [...p(290, -0.55, -50), 2],
      [...p(260, 0.75, 70), 1],
      [...p(150, 0.95, 80), 1],
    ];
    const ids = pts.map(([x, y, z, c]) => {
      atoms.push([x, y, z, c === 1 ? 18 : 32, c]);
      return atoms.length - 1;
    });
    bonds.push([0, ids[0]], [0, ids[1]], [ids[0], ids[2]], [ids[1], ids[3]], [ids[2], ids[3]], [ids[3], ids[4]], [ids[2], ids[5]], [ids[0], ids[6]]);
  });
  return {atoms, bonds};
})();
const Molecule: React.FC<{m: {atoms: Atom[]; bonds: [number, number][]}; x: number; y: number; s?: number; ry: number; rx?: number}> = ({m, x, y, s = 1, ry, rx = 0.35}) => {
  const P = m.atoms.map(([ax, ay, az, r, c]) => {
    const x1 = ax * Math.cos(ry) + az * Math.sin(ry);
    const z1 = -ax * Math.sin(ry) + az * Math.cos(ry);
    const y1 = ay * Math.cos(rx) - z1 * Math.sin(rx);
    const z2 = ay * Math.sin(rx) + z1 * Math.cos(rx);
    const k = 900 / (900 - z2);
    return {x: x1 * k, y: y1 * k, z: z2, r: r * k, c};
  });
  const order = P.map((_, i) => i).sort((a, b) => P[a].z - P[b].z);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {m.bonds.map(([a, b], i) => (
        <line key={i} x1={P[a].x} y1={P[a].y} x2={P[b].x} y2={P[b].y} stroke="#D9D9D9" strokeWidth={12} strokeLinecap="round" opacity={0.85} />
      ))}
      {order.map((i) => (
        <circle key={i} cx={P[i].x} cy={P[i].y} r={P[i].r} fill={`url(#atom${P[i].c})`} />
      ))}
    </g>
  );
};

/* ---------------- scenes ---------------- */
type SP = {t: number; d: number; T: number};

// 0.0–2.25 chest stretch close-up
const H1: React.FC<SP> = ({t, T}) => {
  const sq = Math.max(0, Math.sin(t * 7)) * 0.07;
  const pull = Math.max(0, Math.sin(t * 7)) * 40;
  return (
    <Svg>
      <Espresso />
      <Cam z={2.6} cy={1180} y={-420}>
        <Afiq x={540} y={1500} t={T} squish={sq} armL={{e: [-260, -330], h: [-150 - pull, -380]}} armR={{e: [260, -330], h: [150 + pull, -380]}} />
      </Cam>
    </Svg>
  );
};
// 2.25–3.85 side profile belly
const H2: React.FC<SP> = ({t, T}) => {
  const whip = clamp(1 - t / 0.25);
  return (
    <Svg blur={whip * 18}>
      <Espresso />
      <Bokeh t={T} />
      <Cam z={1.15 + ease(t / 1.6) * 0.1} x={whip * -600} cy={1100}>
        <AfiqSide x={430} y={2060} s={0.95} t={T} belly={1 + Math.sin(t * 6) * 0.02} />
      </Cam>
    </Svg>
  );
};
// 3.85–5.0 zoom into belly + blur out
const H3: React.FC<SP> = ({t, d, T}) => {
  const z = 1.3 + eio(t / d) * 2.6;
  return (
    <Svg blur={clamp((t - d + 0.45) / 0.45) * 30}>
      <Espresso />
      <Cam z={z} cx={560} cy={1230} x={-20} y={-270}>
        <AfiqSide x={430} y={2060} s={0.95} t={T} />
      </Cam>
    </Svg>
  );
};
// 5.0–6.7 Afiq deadpan + bottle peek
const S2a: React.FC<SP> = ({t, T}) => (
  <Svg blur={clamp(1 - t / 0.3) * 20}>
    <Espresso />
    <Bokeh t={T} />
    <Cam z={1.25 - ease(t / 1.7) * 0.15} cy={1200}>
      <Afiq x={560} y={1950} s={1.35} t={T} face="deadpan" />
    </Cam>
    <g transform={`translate(${lerp(-60, 150, ease((t - 0.3) / 0.4))},1560) rotate(-8)`}>
      <Bottle x={0} y={0} h={360} />
    </g>
    <Pop t={T} at={6.19} x={860} y={1320} rot={-4}>
      <text x={0} y={0} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={40} fill="#fff" opacity={0.85}>
        LEMAK?
      </text>
    </Pop>
  </Svg>
);
// 6.7–9.75 wireframe X LEMAK + cortisol meter
const S2b: React.FC<SP> = ({t, T}) => {
  const glitch = t < 0.18;
  const xk = back((T - 7.05) / 0.25);
  const adr = clamp((T - 8.2) / 0.4);
  const [sx, sy] = shake(T, 7.05, 16);
  return (
    <Svg>
      <Black />
      <Cam z={1.05 + ease(t / 3) * 0.06} x={sx + (glitch ? Math.sin(t * 200) * 30 : 0)} y={sy} cy={900}>
        <Wire t={T} belly={1} />
        {T > 7.05 && (
          <g transform={`translate(540,930) scale(${xk})`} filter="url(#glow)">
            <path d="M-110,-110 L110,110 M110,-110 L-110,110" stroke={RED} strokeWidth={22} strokeLinecap="round" />
          </g>
        )}
        <Lbl x={760} y={940} text="LEMAK" anchor="start" o={clamp((T - 6.9) * 4)} />
        {adr > 0 &&
          [470, 610].map((x) => (
            <g key={x} filter="url(#bigglow)">
              <circle cx={x} cy={800} r={26 + Math.sin(T * 8) * 4} fill={RED} opacity={adr} />
            </g>
          ))}
        {adr > 0 && <Lbl x={540} y={740} text="ADRENAL" size={22} o={adr} />}
        {adr > 0 &&
          Array.from({length: 10}, (_, i) => {
            const u = ((T - 8.2) * 0.7 + i / 10) % 1;
            return <circle key={i} cx={(i % 2 ? 470 : 610) + Math.sin(i) * 40} cy={820 + u * 380} r={7} fill={RED} opacity={adr * (1 - u)} filter="url(#glow)" />;
          })}
      </Cam>
      <Meter x={280} y={1560} label="KORTISOL" v={lerp(0.15, 0.95, (T - 8.4) / 0.9)} col={RED} tag={T > 9.15 ? 'TINGGI' : undefined} />
    </Svg>
  );
};
// 9.75–12.0 cortisol molecule on red bokeh
const S3a: React.FC<SP> = ({t, T}) => (
  <Svg>
    <rect width={W} height={H} fill="url(#redBg)" />
    <Bokeh t={T} col="#FF9A7A" n={16} />
    <Cam z={1 + ease(t / 2.2) * 0.08}>
      <Molecule m={STEROID} x={540} y={960} s={1.35} ry={0.4 + t * 0.55} rx={0.5 + Math.sin(t) * 0.1} />
    </Cam>
    <path d="M540,1260 L540,1340" stroke="#fff" strokeWidth={2} opacity={0.6} />
    <Lbl x={540} y={1370} text="KORTISOL" size={22} />
    <Pill x={540} y={1440} text="C₂₁H₃₀O₅" />
  </Svg>
);
// 12.0–15.3 HPA axis: head → tilt down to adrenals
const S3b: React.FC<SP> = ({t, T}) => {
  const tilt = eio((T - 13.2) / 1.6);
  const hyp = clamp((T - 12.2) / 0.3);
  const pit = clamp((T - 12.6) / 0.3);
  const line = clamp((T - 13.3) / 1.2);
  return (
    <Svg>
      <Black />
      <Cam z={lerp(2.3, 1.15, tilt)} cy={lerp(330, 900, tilt)} y={lerp(630, 60, tilt)}>
        <Wire t={T} />
        <path d="M480,260 Q540,200 600,260" stroke="#fff" strokeWidth={2} fill="none" opacity={0.4} />
        <g filter="url(#glow)">
          <circle cx={540} cy={240} r={22} fill="none" stroke={AMBER} strokeWidth={4} opacity={hyp} />
          <circle cx={540} cy={240} r={10} fill={AMBER} opacity={hyp} />
          <circle cx={540} cy={290} r={18} fill="none" stroke={AMBER} strokeWidth={4} opacity={pit} />
          <circle cx={540} cy={290} r={8} fill={AMBER} opacity={pit} />
          <path d="M540,300 L540,780 M540,780 L470,800 M540,780 L610,800" stroke={AMBER} strokeWidth={6} fill="none" strokeDasharray="700" strokeDashoffset={700 * (1 - line)} />
          {line > 0.95 &&
            [470, 610].map((x) => (
              <circle key={x} cx={x} cy={805} r={18} fill={AMBER} />
            ))}
        </g>
        <g opacity={hyp * (1 - tilt)}>
          <path d="M562,240 L640,215" stroke="#fff" strokeWidth={1.5} />
          <Lbl x={646} y={220} text="HIPOTALAMUS" size={15} anchor="start" />
        </g>
        <g opacity={pit * (1 - tilt)}>
          <path d="M558,292 L640,312" stroke="#fff" strokeWidth={1.5} />
          <Lbl x={646} y={318} text="PITUITARI" size={15} anchor="start" />
        </g>
        <g opacity={clamp((T - 14.6) * 4)}>
          <Lbl x={300} y={812} text="ADRENAL" size={22} anchor="start" />
        </g>
      </Cam>
      <g opacity={clamp((T - 13.85) * 4)}>
        <Pill x={540} y={1640} text="HPA AXIS" w={260} />
      </g>
    </Svg>
  );
};
// 15.3–22.3 magnesium dots feed HPA, then red when low + dual meters
const S4: React.FC<SP> = ({t, T}) => {
  const low = clamp((T - 19.4) / 0.5);
  const blink = low > 0 ? 0.55 + 0.45 * Math.abs(Math.sin(T * 9)) : 1;
  const col = low > 0.5 ? RED : AMBER;
  const mgIn = clamp((T - 17.8) / 0.4);
  const mgV = low > 0 ? lerp(0.85, 0.18, (T - 19.6) / 0.8) : lerp(0.1, 0.85, (T - 18.0) / 1.0);
  const kV = low > 0 ? lerp(0.25, 0.92, (T - 21.0) / 0.8) : 0.25;
  const pts: [number, number][] = [
    [540, 240],
    [540, 290],
    [540, 520],
    [540, 780],
    [470, 805],
    [610, 805],
  ];
  return (
    <Svg>
      <Black />
      <Cam z={1.1 + ease(t / 7) * 0.05 + (T > 21 ? ease((T - 21) / 1) * 0.06 : 0)} cy={700}>
        <Wire t={T} />
        <g filter="url(#glow)" opacity={blink}>
          <path d="M540,250 L540,780 M540,780 L470,800 M540,780 L610,800" stroke={col} strokeWidth={6} fill="none" />
          {[
            [540, 240],
            [540, 290],
            [470, 805],
            [610, 805],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i < 2 ? 12 : 18} fill={col} />
          ))}
        </g>
        <Lbl x={505} y={250} text="H" size={18} anchor="end" />
        <Lbl x={505} y={300} text="P" size={18} anchor="end" />
        <Lbl x={330} y={812} text="ADRENAL" size={18} anchor="start" />
        {mgIn > 0 &&
          low < 1 &&
          Array.from({length: 16}, (_, i) => {
            const u = ((T - 17.8) * 0.35 + i / 16) % 1;
            const seg = Math.floor(u * 5);
            const f = u * 5 - seg;
            const a = pts[Math.min(seg, 5)];
            const b = pts[Math.min(seg + 1, 5)];
            const jx = Math.sin(i * 3.1) * 24;
            return <circle key={i} cx={lerp(a[0], b[0], f) + jx} cy={lerp(a[1], b[1], f)} r={9} fill={MINT} opacity={mgIn * (1 - low)} filter="url(#glow)" />;
          })}
        {mgIn > 0 && (
          <g opacity={mgIn * (1 - low)}>
            <Lbl x={700} y={1000} text="MAGNESIUM" col={MINT} size={22} anchor="start" />
          </g>
        )}
      </Cam>
      <Meter x={280} y={1480} label="MAGNESIUM" v={mgV} col={MINT} />
      <Meter x={280} y={1590} label="KORTISOL" v={kV} col={RED} tag={kV > 0.8 ? 'TINGGI' : undefined} />
    </Svg>
  );
};
// 22.3–28.6 office stress + "Eh... kak?"
const S5: React.FC<SP> = ({t, T}) => {
  const iris = ease(t / 0.5);
  const stress = clamp((T - 23.3) / 0.4);
  const [sx, sy] = T > 23.3 && T < 26.4 ? [Math.sin(T * 30) * 3, Math.cos(T * 26) * 3] : [0, 0];
  const hand = ease((T - 26.4) / 0.5);
  return (
    <Svg>
      <defs>
        <clipPath id="iris">
          <circle cx={540} cy={900} r={iris * 1300} />
        </clipPath>
      </defs>
      <Black />
      <g clipPath="url(#iris)">
        <Cam z={1.08 + ease(t / 6) * 0.06} x={sx} y={sy} cy={1100}>
          <Office t={T} />
          <Afiq x={540} y={1650} s={1.05} t={T} outfit="shirt" face={stress > 0 ? 'stress' : 'deadpan'} squish={T > 24.3 && T < 25.4 ? Math.max(0, Math.sin((T - 24.3) * 9)) * 0.05 : 0} armL={{e: [-230, -300], h: [-150, -230]}} armR={{e: [230, -300], h: [150, -230]}} />
          {/* desk front edge over body */}
          <rect x={0} y={1470} width={W} height={450} fill="url(#wood)" />
          <rect x={0} y={1470} width={W} height={12} fill="#6E4422" />
          {/* sweat + steam */}
          {stress > 0 &&
            [0, 1, 2].map((i) => {
              const u = ((T - 23.3) * 0.8 + i / 3) % 1;
              return <path key={i} d={`M${430 + i * 110},${600 - u * 300} q-30,-40 0,-80 q30,-40 0,-80`} stroke="#FF5A4A" strokeWidth={14} fill="none" strokeLinecap="round" opacity={stress * Math.sin(u * Math.PI) * 0.85} filter="url(#glow)" />;
            })}
          {stress > 0 &&
            [0, 1].map((i) => {
              const u = ((T - 23.3) * 0.9 + i * 0.5) % 1;
              return <ellipse key={`s${i}`} cx={i ? 640 : 450} cy={880 + u * 120} rx={9} ry={14} fill="#9AD7FF" opacity={stress * (1 - u)} />;
            })}
        </Cam>
        {hand > 0 && (
          <g>
            <Limb a={[1400, 1120]} b={[lerp(1330, 1010, hand), 1070]} w={84} fill="#E9A6B8" />
            <Hand x={lerp(1250, 930, hand)} y={1060} s={1.0} r={-90} tone="#E8B590" />
          </g>
        )}
        <Pop t={T} at={27.15} x={800} y={880}>
          <rect x={-170} y={-60} width={340} height={120} rx={28} fill="#fff" />
          <path d="M-40,58 L-80,110 L10,58 Z" fill="#fff" />
          <text x={0} y={16} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={46} fill="#111">
            Eh... kak?
          </text>
        </Pop>
      </g>
    </Svg>
  );
};
// plate top-down
const Plate: React.FC<{t: number}> = () => (
  <g>
    <circle cx={0} cy={0} r={330} fill="#000" opacity={0.35} transform="translate(14,20)" filter="url(#soft)" />
    <circle cx={0} cy={0} r={330} fill="#F4F2EE" />
    <circle cx={0} cy={0} r={260} fill="#FBFAF7" stroke="#E6E2DA" strokeWidth={4} />
    {/* rice */}
    <g transform="translate(-70,-40)">
      <path d="M-130,0 Q-140,-110 -30,-130 Q90,-140 110,-40 Q130,60 20,90 Q-110,110 -130,0 Z" fill="#FFFFFF" stroke="#E2DED6" strokeWidth={3} />
      {Array.from({length: 40}, (_, i) => (
        <ellipse key={i} cx={-100 + ((i * 37) % 200)} cy={-100 + ((i * 53) % 170)} rx={9} ry={4} fill="#EFEBE3" transform={`rotate(${(i * 47) % 180} ${-100 + ((i * 37) % 200)} ${-100 + ((i * 53) % 170)})`} />
      ))}
    </g>
    {/* spinach */}
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d="M0,0 Q40,-70 0,-130 Q-40,-70 0,0 Z" fill={['#2F7A2A', '#3A8E33', '#256B22', '#347F2E'][i]} stroke="#1C4F18" strokeWidth={2} transform={`translate(${130 + i * 18},${-120 + i * 10}) rotate(${-30 + i * 28})`} />
    ))}
    {/* banana slices */}
    {Array.from({length: 7}, (_, i) => (
      <g key={i} transform={`translate(${-120 + (i % 4) * 56 + (i > 3 ? 28 : 0)},${150 + (i > 3 ? 50 : 0)})`}>
        <circle r={26} fill="#F5E27A" stroke="#D9B84A" strokeWidth={3} />
        <circle r={7} fill="#C9A848" opacity={0.6} />
      </g>
    ))}
    {/* almonds */}
    {Array.from({length: 8}, (_, i) => (
      <ellipse key={i} cx={150 + (i % 3) * 34} cy={60 + Math.floor(i / 3) * 40} rx={26} ry={14} fill="#9A5A2E" stroke="#6A3A18" strokeWidth={2} transform={`rotate(${30 + i * 25} ${150 + (i % 3) * 34} ${60 + Math.floor(i / 3) * 40})`} />
    ))}
  </g>
);
const VTube: React.FC<{x: number; y: number; v: number; label?: string; tag?: string; col?: string}> = ({x, y, v, label = 'MAGNESIUM', tag, col = MINT}) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-38} y={-420} width={76} height={440} rx={38} fill="rgba(0,0,0,0.5)" stroke="rgba(255,255,255,0.5)" strokeWidth={3} />
    <rect x={-28} y={-410 + 420 * (1 - clamp(v))} width={56} height={420 * clamp(v)} rx={28} fill={col} filter="url(#glow)" />
    <Lbl x={0} y={70} text={label} size={20} />
    {tag && <Lbl x={0} y={-450} text={tag} col={col === MINT && v > 0.9 ? MINT : '#FFB4A8'} size={30} />}
  </g>
);
// 28.6–34.35 plate → bottle drop, meter fills
const S6: React.FC<SP> = ({t, T}) => {
  const drop = T >= 32.1;
  const fall = ease((T - 32.1) / 0.35);
  const bounce = T > 32.45 && T < 32.8 ? Math.sin(((T - 32.45) / 0.35) * Math.PI) * 30 : 0;
  const v = drop ? lerp(0.48, 1, (T - 33.4) / 0.6) : lerp(0.05, 0.48, (T - 30.6) / 1.0);
  const [sx, sy] = shake(T, 32.45, 14);
  return (
    <Svg>
      {!drop ? (
        <Cam z={1.05 + ease(t / 3.5) * 0.05} cy={900}>
          <Planks />
          <g transform="translate(460,900)">
            <Plate t={T} />
          </g>
          <VTube x={900} y={1300} v={v} tag={T > 31.5 ? 'TAK CUKUP' : undefined} col={T > 31.5 ? '#F87171' : MINT} />
        </Cam>
      ) : (
        <Cam z={1.04} x={sx} y={sy}>
          <Espresso />
          <rect x={0} y={1380} width={W} height={540} fill="url(#wood)" />
          <rect x={0} y={1380} width={W} height={12} fill="#7A4C26" />
          <Bottle x={420} y={lerp(-400, 1120, fall) - bounce} h={560} />
          <VTube x={850} y={1350} v={v} tag={v > 0.95 ? 'CUKUP' : undefined} />
        </Cam>
      )}
    </Svg>
  );
};
// 34.35–41.85 hero → Mg molecule → villi → stomach
const S7: React.FC<SP> = ({T}) => {
  if (T < 37.0) {
    const k = (T - 34.35) / 2.65;
    return (
      <Svg>
        <rect width={W} height={H} fill="url(#amberBg)" />
        <Bokeh t={T} col="#FFE2A8" n={16} />
        <Cam z={1.0 + ease(k) * 0.12} cy={1000}>
          <Bottle x={540} y={1130} h={960} r={Math.sin(T * 1.2) * 1.5} />
        </Cam>
      </Svg>
    );
  }
  if (T < 38.5) {
    const k = T - 37.0;
    return (
      <Svg>
        <rect width={W} height={H} fill="url(#amberBg)" />
        <Bokeh t={T} col="#FFE2A8" />
        <Cam z={1.0 + ease(k / 1.5) * 0.25}>
          <Molecule m={MGLY} x={540} y={980} s={1.3} ry={k * 0.9} rx={0.4} />
        </Cam>
        <Pill x={540} y={620} text="Mg²⁺" w={160} />
        <Lbl x={540} y={1400} text="MAGNESIUM BISGLYCINATE" size={26} />
      </Svg>
    );
  }
  if (T < 40.1) {
    const k = T - 38.5;
    return (
      <Svg>
        <rect width={W} height={H} fill="#5A1A14" />
        <rect width={W} height={H} fill="url(#amberBg)" opacity={0.35} />
        <Cam z={1.15 + ease(k / 1.6) * 0.35} cy={1100}>
          <rect x={0} y={1350} width={W} height={570} fill="#8E2B26" />
          <path d="M0,1500 L1080,1500" stroke="#B83A30" strokeWidth={60} />
          {Array.from({length: 7}, (_, i) => (
            <g key={i} transform={`translate(${80 + i * 155},1360)`}>
              <path d="M-55,0 L-55,-560 Q0,-650 55,-560 L55,0 Z" fill="#E87A7A" stroke="#B5463F" strokeWidth={4} />
              <path d="M-25,0 L-25,-520 Q0,-570 25,-520 L25,0" stroke="#C23A3A" strokeWidth={6} fill="none" />
            </g>
          ))}
          {Array.from({length: 24}, (_, i) => {
            const u = ((k * 0.7 + i / 24) % 1);
            const x = 80 + (i % 7) * 155 + Math.sin(i) * 20;
            return <circle key={i} cx={x} cy={600 + u * 900} r={8} fill={MINT} filter="url(#glow)" opacity={Math.sin(u * Math.PI)} />;
          })}
        </Cam>
        <Lbl x={80} y={1620} text="DINDING USUS" size={22} anchor="start" />
        <Lbl x={1000} y={1620} text="→ SALUR DARAH" size={22} anchor="end" o={clamp((k - 0.5) * 3)} />
      </Svg>
    );
  }
  const k = T - 40.1;
  return (
    <Svg>
      <Black />
      <Dust t={T} />
      <Cam z={1.25} cy={820}>
        <Wire t={T} ribs />
        <path d="M540,470 Q520,560 560,620" stroke="#fff" strokeWidth={2} fill="none" opacity={0.6} />
        <g filter="url(#bigglow)" opacity={clamp(k * 3)}>
          <path d="M560,620 Q650,610 640,720 Q630,820 520,810 Q470,800 480,760 Q560,760 570,700 Q575,660 540,650 Z" fill={MINT} opacity={0.85} />
        </g>
        <path d="M560,620 Q650,610 640,720 Q630,820 520,810 Q470,800 480,760 Q560,760 570,700 Q575,660 540,650 Z" fill="none" stroke="#fff" strokeWidth={2.5} />
        <path d="M480,860 Q600,880 600,940 Q480,960 480,1010 Q600,1030 600,1080" stroke="#fff" strokeWidth={2} fill="none" opacity={0.4} />
        <path d="M640,700 L760,640" stroke="#fff" strokeWidth={1.5} />
        <Lbl x={770} y={640} text="PERUT" size={20} anchor="start" />
      </Cam>
      <Pop t={T} at={40.95} x={540} y={1500}>
        <Chip text="Tak meragam" w={330} />
      </Pop>
    </Svg>
  );
};
// 41.85–47.75 top-down sleep + dream + towel
const S8: React.FC<SP> = ({t, T}) => {
  const dim = T > 45.85 && T < 46.15 ? 0.6 : 0;
  const towel = ease((T - 46.35) / 0.3);
  const breathe = Math.sin(T * 1.6) * 6;
  return (
    <Svg>
      <rect width={W} height={H} fill="#141A2A" />
      <Cam z={1.05 + ease(t / 5.9) * 0.15} cy={900}>
        {/* bed */}
        <rect x={140} y={340} width={800} height={1500} rx={30} fill="#D9DDE6" />
        <ellipse cx={540} cy={560} rx={300} ry={130} fill="#F7F8FB" stroke="#C9CDD8" strokeWidth={3} />
        {/* nightstand + clock */}
        <rect x={-40} y={420} width={150} height={200} rx={12} fill="#4A3020" />
        <circle cx={35} cy={500} r={40} fill="#F1EDE6" stroke="#222" strokeWidth={4} />
        <path d="M35,500 L35,474 M35,500 L54,510" stroke="#222" strokeWidth={4} />
        {/* arms */}
        <Limb a={[380, 780]} b={[330, 1240]} w={70} />
        <Limb a={[700, 780]} b={[750, 1240]} w={70} />
        {/* head top-down */}
        <g transform={`translate(540,${600 + breathe * 0.2})`}>
          <ellipse cx={0} cy={0} rx={110} ry={125} fill="url(#skinHead)" stroke={OUT} strokeWidth={2} />
          <path d="M-110,-20 Q-100,-130 0,-132 Q100,-130 110,-20 Q60,-80 0,-80 Q-60,-80 -110,-20 Z" fill="#1B120C" />
          <path d="M-52,10 Q-38,18 -24,10 M24,10 Q38,18 52,10" stroke="#1B120C" strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M-30,62 Q0,52 30,62" stroke="#1B120C" strokeWidth={5} fill="none" />
          <path d="M-14,82 Q0,92 14,82" stroke="#5A2A18" strokeWidth={5} fill="none" />
        </g>
        {towel > 0 && (
          <g transform={`translate(540,${lerp(200, 560, towel)}) rotate(${lerp(-25, -8, towel)})`}>
            <rect x={-150} y={-60} width={300} height={110} rx={14} fill="#D1342C" />
            {[-120, -90, 90, 120].map((x) => (
              <path key={x} d={`M${x},-60 L${x},50`} stroke="#B02822" strokeWidth={6} />
            ))}
          </g>
        )}
        {/* blanket */}
        <path d={`M150,${760 + breathe} Q540,${730 + breathe} 930,${760 + breathe} L930,1840 L150,1840 Z`} fill="#3A4E86" />
        <path d={`M150,${760 + breathe} Q540,${730 + breathe} 930,${760 + breathe}`} stroke="#5068A8" strokeWidth={26} fill="none" />
        {Array.from({length: 5}, (_, i) => (
          <path key={i} d={`M${200 + i * 140},900 Q${240 + i * 140},1300 ${190 + i * 140},1800`} stroke="rgba(0,0,0,0.15)" strokeWidth={8} fill="none" />
        ))}
      </Cam>
      {/* dream bubble */}
      {T > 44.75 && (
        <g opacity={clamp((T - 44.75) * 4) * (T > 46.35 ? clamp(1 - (T - 46.35) * 3) : 1)}>
          <circle cx={700} cy={470} r={18} fill="#fff" />
          <circle cx={760} cy={400} r={28} fill="#fff" />
          <g transform={`translate(860,270) scale(${back((T - 44.9) / 0.3)})`}>
            <ellipse cx={0} cy={0} rx={160} ry={130} fill="#FCE7F3" />
            {[
              [-50, -20, 1.2],
              [50, 10, 0.9],
              [0, 50, 0.7],
              [-80, 50, 0.5],
            ].map(([x, y, s], i) => (
              <path key={i} d="M0,12 C-30,-12 -18,-40 0,-24 C18,-40 30,-12 0,12 Z" fill="#EC4899" transform={`translate(${x},${y + Math.sin(T * 4 + i) * 6}) scale(${(s as number) * 2})`} />
            ))}
          </g>
        </g>
      )}
      <rect width={W} height={H} fill="#000" opacity={dim} />
    </Svg>
  );
};
// 47.75–54.3 morning stretch → calm office
const S9: React.FC<SP> = ({T}) => {
  if (T < 50.0) {
    const k = T - 47.75;
    const up = eio(k / 0.7);
    const ring = (T * 20) % 2 < 1 ? 1 : -1;
    return (
      <Svg>
        <rect width={W} height={H} fill="#E8D7B8" />
        <rect x={120} y={200} width={520} height={640} fill="#FFF6DA" />
        <rect x={120} y={200} width={520} height={640} fill="url(#amberBg)" opacity={0.18} />
        <path d="M380,200 L380,840 M120,520 L640,520" stroke="#C9B48E" strokeWidth={14} />
        <Cam z={1.04 + ease(k / 2.2) * 0.05} cy={1200}>
          <Afiq x={540} y={1500} s={1.0} t={T} face={up > 0.8 ? 'smile' : 'sleep'} armL={{e: [lerp(-215, -260, up), lerp(-320, -700, up)], h: [lerp(-205, -170, up), lerp(-140, -900, up)]}} armR={{e: [lerp(215, 260, up), lerp(-320, -700, up)], h: [lerp(205, 170, up), lerp(-140, -900, up)]}} />
          <rect x={0} y={1380} width={W} height={540} fill="#E9ECF2" />
          <path d="M0,1380 Q540,1330 1080,1380" stroke="#C7CDD8" strokeWidth={30} fill="none" />
          <g transform={`translate(880,1300) rotate(${ring * 6})`}>
            <circle cx={-40} cy={-110} r={26} fill="#D32F2F" />
            <circle cx={40} cy={-110} r={26} fill="#D32F2F" />
            <circle cx={0} cy={-30} r={90} fill="#E53935" stroke="#7A1010" strokeWidth={5} />
            <circle cx={0} cy={-30} r={70} fill="#FFFDF7" />
            <path d="M0,-30 L0,-80 M0,-30 L34,-14" stroke="#222" strokeWidth={6} strokeLinecap="round" />
          </g>
        </Cam>
      </Svg>
    );
  }
  const poke = T > 52.0 && T < 52.9 ? Math.sin(((T - 52.0) / 0.9) * Math.PI) : 0;
  const calm = clamp((T - 53.2) / 0.4);
  return (
    <Svg>
      <Cam z={1.08} cy={1100}>
        <Office t={T} />
        {calm > 0 && <circle cx={540} cy={920} r={260} fill={MINT} opacity={0.18 * calm} filter="url(#bigglow)" />}
        <Afiq x={540} y={1650} s={1.05} t={T} outfit="shirt" face={T > 52.3 ? 'calm' : 'smile'} headTilt={-poke * 6} armL={{e: [-230, -300], h: [-150, -230]}} armR={{e: [230, -300], h: [150, -230]}} />
        <rect x={0} y={1470} width={W} height={450} fill="url(#wood)" />
        <rect x={0} y={1470} width={W} height={12} fill="#6E4422" />
        {poke > 0 && <Hand x={lerp(1200, 770, poke)} y={900} s={0.9} r={180} point tone="#E8B590" />}
      </Cam>
      <Pop t={T} at={53.3} x={540} y={1560}>
        <Chip text="Relax je" w={260} />
      </Pop>
    </Svg>
  );
};
const Capsule: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${r})`}>
    <rect x={-17} y={-40} width={34} height={80} rx={17} fill="#F4F1EA" stroke="rgba(0,0,0,0.25)" strokeWidth={2} />
    <rect x={-17} y={-40} width={34} height={40} rx={17} fill="#FFFFFF" />
    <rect x={-8} y={-30} width={8} height={50} rx={4} fill="#fff" opacity={0.8} />
  </g>
);
const Calendar: React.FC<{x: number; y: number; s?: number; label: string; t: number}> = ({x, y, s = 1, label}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-120} y={-110} width={240} height={220} rx={16} fill="#fff" />
    <rect x={-120} y={-110} width={240} height={60} rx={16} fill="#E53935" />
    <rect x={-120} y={-70} width={240} height={20} fill="#E53935" />
    <text x={0} y={-68} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={26} fill="#fff">
      {label}
    </text>
    {Array.from({length: 20}, (_, i) => (
      <rect key={i} x={-100 + (i % 5) * 42} y={-36 + Math.floor(i / 5) * 34} width={30} height={22} rx={4} fill="#E5E7EB" />
    ))}
  </g>
);
// 54.3–59.95 capsule counter → hero + halal/KKM
const S10: React.FC<SP> = ({T}) => {
  if (T < 57.5) {
    const n = Math.round(lerp(0, 60, (T - 54.6) / 1.4));
    return (
      <Svg>
        <Planks />
        <Bottle x={760} y={1520} h={400} r={-70} shadow={false} />
        {Array.from({length: n}, (_, i) => (
          <Capsule key={i} x={220 + (i % 10) * 62} y={760 + Math.floor(i / 10) * 100} r={(i * 13) % 9 - 4} />
        ))}
        <g transform="translate(880,640)">
          <text x={0} y={-20} textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={22} fill="#fff" letterSpacing={3}>
            KAPSUL
          </text>
          <text x={0} y={60} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={90} fill="#fff">
            {n}
          </text>
        </g>
        <Pop t={T} at={56.7} x={290} y={1540} rot={-6}>
          <Calendar x={0} y={0} label="BULAN 2" t={T} />
        </Pop>
      </Svg>
    );
  }
  const k = T - 57.5;
  const z = k < 1.2 ? 1 + ease(k / 1.2) * 0.12 : lerp(1.12, 2.3, eio((k - 1.2) / 0.6));
  // halal logo approx at bottle-local (281-298, 372-598) of 597x1197 -> centre offset
  const h = 900;
  const hx = ((281 - BW / 2) * h) / BH;
  const hy = ((372 - BH / 2) * h) / BH;
  const zk = eio((k - 1.2) / 0.6);
  return (
    <Svg>
      <Espresso />
      <Bokeh t={T} />
      <rect x={0} y={1500} width={W} height={420} fill="url(#wood)" />
      <Cam z={z} cx={540 + hx * zk} cy={1130 + hy * zk}>
        <Bottle x={540} y={1130} h={h} />
        {k > 1.5 && <circle cx={540 + hx} cy={1130 + hy} r={46} fill="none" stroke={MINT} strokeWidth={5} filter="url(#glow)" opacity={clamp((k - 1.5) * 4)} />}
      </Cam>
      <Pop t={T} at={58.05} x={540} y={1640}>
        <Chip text="Lulus KKM" w={290} />
      </Pop>
      <Pop t={T} at={58.85} x={540} y={1740}>
        <Chip text="Halal" w={210} />
      </Pop>
    </Svg>
  );
};
const Box: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-120} y={-100} width={240} height={200} fill="#C9935A" stroke="#8A5E30" strokeWidth={4} />
    <path d="M-120,-100 L-90,-130 L150,-130 L120,-100 Z" fill="#DDAA70" stroke="#8A5E30" strokeWidth={4} />
    <path d="M120,-100 L150,-130 L150,70 L120,100 Z" fill="#A87640" stroke="#8A5E30" strokeWidth={4} />
    <rect x={-22} y={-100} width={44} height={200} fill="#E7C69A" opacity={0.7} />
  </g>
);
// 59.95–66 pre-order → ready stock → phone
const S11: React.FC<SP> = ({T}) => {
  if (T < 63.3) {
    const drops = [61.7, 61.9, 62.1, 62.3];
    const pos: [number, number][] = [
      [400, 1450],
      [660, 1450],
      [530, 1250],
      [530, 1050],
    ];
    const [sx, sy] = shake(T, 62.55, 12);
    return (
      <Svg>
        <Cam x={sx} y={sy}>
          <Espresso />
          <rect x={0} y={1550} width={W} height={370} fill="url(#wood)" />
          <Calendar x={230} y={560} s={1.1} label="PRE-ORDER" t={T} />
          <g opacity={clamp((T - 60.6) * 3)}>
            <Lbl x={230} y={720} text="2 BULAN" size={28} />
          </g>
          {T > 61.4 && (
            <path d="M110,450 L350,690 M350,450 L110,690" stroke={RED} strokeWidth={16} strokeLinecap="round" opacity={clamp((T - 61.4) * 5)} />
          )}
          {drops.map((at, i) =>
            T > at ? <Box key={i} x={pos[i][0]} y={lerp(-200, pos[i][1], ease((T - at) / 0.22))} s={1.05} /> : null,
          )}
          {T > 62.55 && (
            <g transform={`translate(560,1300) rotate(-12) scale(${lerp(1.6, 1, ease((T - 62.55) / 0.15))})`} opacity={0.92}>
              <rect x={-250} y={-60} width={500} height={120} rx={14} fill="none" stroke="#16A34A" strokeWidth={10} />
              <text x={0} y={22} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={66} fill="#16A34A" letterSpacing={3}>
                READY STOCK
              </text>
            </g>
          )}
        </Cam>
      </Svg>
    );
  }
  const k = T - 63.3;
  const z = lerp(1.25, 1.0, ease(k / 0.8));
  const glow = T > 64.7 ? 0.5 + 0.5 * Math.sin(T * 10) : 0;
  return (
    <Svg>
      <Espresso />
      <Bokeh t={T} />
      <Cam z={z} cy={1050}>
        {/* hand + phone */}
        <rect x={300} y={1450} width={480} height={600} rx={200} fill="url(#skin)" />
        <g transform="translate(540,1000)">
          <rect x={-250} y={-500} width={500} height={1000} rx={60} fill="#111" stroke="#333" strokeWidth={6} />
          <rect x={-228} y={-478} width={456} height={956} rx={44} fill="#1E1A17" />
          <rect x={-228} y={-478} width={456} height={620} rx={44} fill="url(#amberBg)" />
          <Bottle x={0} y={-170} h={520} />
          <rect x={-228} y={150} width={456} height={328} fill="#fff" />
          <text x={-200} y={210} fontFamily={SANS} fontWeight={700} fontSize={28} fill="#111">
            Magnesium Bisglycinate
          </text>
          <text x={-200} y={248} fontFamily={SANS} fontWeight={500} fontSize={24} fill="#555">
            500mg Plus · NHF
          </text>
          <rect x={-200} y={280} width={180} height={44} rx={10} fill="#FE2C55" />
          <text x={-110} y={311} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={22} fill="#fff">
            Harga best
          </text>
          {/* yellow bag */}
          <g transform="translate(-160,410)">
            <circle r={52 + glow * 10} fill="#FACC15" opacity={0.35 * glow} filter="url(#glow)" />
            <rect x={-38} y={-30} width={76} height={64} rx={10} fill="#F59E0B" />
            <path d="M-18,-30 Q-18,-54 0,-54 Q18,-54 18,-30" stroke="#F59E0B" strokeWidth={8} fill="none" />
          </g>
        </g>
        <rect x={250} y={1270} width={120} height={70} rx={35} fill="url(#skinHead)" transform="rotate(-20 310 1305)" />
      </Cam>
      {T > 64.5 && (
        <g transform={`translate(${380 + Math.sin(T * 8) * 10},${1300 - Math.sin(T * 8) * 10})`}>
          <path d="M0,0 L60,-60 L60,-30 L130,-30 L130,30 L60,30 L60,60 Z" fill="#FACC15" stroke="#7A5A00" strokeWidth={4} transform="rotate(135)" />
        </g>
      )}
    </Svg>
  );
};

const PLAN: [number, number, React.FC<SP>][] = [
  [0, 2.25, H1],
  [2.25, 3.85, H2],
  [3.85, 5.0, H3],
  [5.0, 6.7, S2a],
  [6.7, 9.75, S2b],
  [9.75, 12.0, S3a],
  [12.0, 15.3, S3b],
  [15.3, 22.3, S4],
  [22.3, 28.6, S5],
  [28.6, 34.35, S6],
  [34.35, 41.85, S7],
  [41.85, 47.75, S8],
  [47.75, 54.3, S9],
  [54.3, 59.95, S10],
  [59.95, 99, S11],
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

export const Magnesium6Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = unwarp(f / fps);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {PLAN.map(([a, b, Scene], i) =>
        t >= a && t < b ? <Scene key={i} t={t - a} d={Math.min(b, ORIG_S) - a} T={t} /> : null,
      )}
      <Captions t={t} />
      <div style={{position: 'absolute', bottom: 40, width: '100%', textAlign: 'center', fontFamily: SANS, fontWeight: 500, fontSize: 22, color: '#fff', opacity: 0.6, letterSpacing: 1}}>
        Suplemen makanan · Kesan berbeza bagi setiap individu
      </div>
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('magnesium6/audio.mp3')} />
    </AbsoluteFill>
  );
};
