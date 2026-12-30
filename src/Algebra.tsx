// Kuasai Algebra FastMaths — puppet-science-gag-explainer style.
// 2D cutout puppet (Afiq) on warm espresso sets + black neon-wireframe science + ball-and-stick molecules
// + Figma selection-box captions. Our own drawings; product = user's book cover + review screenshots.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import captions from './captions-algebra.json';
import {Handle3} from './s3/ui3';

export const ALGEBRA_S = 64.0;
const ORIG_S = ALGEBRA_S;
const unwarp = (x: number) => x;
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
const BW = 1119;
const BH = 1368;
const Book: React.FC<{x: number; y: number; h: number; r?: number; shadow?: boolean}> = ({x, y, h, r = 0, shadow = true}) => {
  const w = (h * BW) / BH;
  return (
    <g transform={`translate(${x},${y}) rotate(${r})`}>
      {shadow && <ellipse cx={0} cy={h / 2 - 10} rx={w * 0.5} ry={h * 0.035} fill="#000" opacity={0.45} filter="url(#soft)" />}
      <image href={staticFile('algebra/book.png')} x={-w / 2} y={-h / 2} width={w} height={h} />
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
const Head: React.FC<{face: FaceT; t: number; kid?: boolean}> = ({face, t, kid}) => {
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
      {!kid && <path d="M-34,-630 Q0,-642 34,-630" stroke="#1B120C" strokeWidth={6} fill="none" strokeLinecap="round" />}
      {face === 'smile' && <ellipse cx={-62} cy={-640} rx={18} ry={10} fill="#E77B6A" opacity={0.45} />}
      {face === 'smile' && <ellipse cx={62} cy={-640} rx={18} ry={10} fill="#E77B6A" opacity={0.45} />}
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
const Afiq: React.FC<{x: number; y: number; s?: number; t: number; outfit?: 'singlet' | 'shirt' | 'school'; face?: FaceT; kid?: boolean; armL?: Arm; armR?: Arm; squish?: number; headTilt?: number}> = ({x, y, s = 1, t, outfit = 'singlet', face = 'deadpan', armL, armR, squish = 0, headTilt = 0, kid = true}) => {
  const aL: Arm = armL ?? {e: [-215, -320], h: [-205, -140]};
  const aR: Arm = armR ?? {e: [215, -320], h: [205, -140]};
  const cloth = outfit === 'shirt' ? 'url(#shirt)' : 'url(#singlet)';
  const sleeve = outfit === 'singlet' ? 'url(#skin)' : cloth;
  const sx = 1 + squish;
  const breathe = Math.sin(t * 2) * 4;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {/* back arm parts */}
      <Limb a={[-178, -488]} b={aL.e} w={68} fill={sleeve} />
      <Limb a={aL.e} b={aL.h} w={60} />
      <Limb a={[178, -488]} b={aR.e} w={68} fill={sleeve} />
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
            {outfit === 'school' && <rect x={60} y={-440} width={90} height={26} rx={4} fill="#1E3A8A" />}
            {outfit === 'school' && <text x={105} y={-421} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={16} fill="#fff">AIMAN</text>}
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
        <Head face={face} t={t} kid={kid} />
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

const Classroom: React.FC<{t: number}> = () => (
  <g>
    <rect width={W} height={H} fill="#2A3A34" />
    <rect x={0} y={0} width={W} height={1450} fill="#34483F" />
    <rect x={0} y={1450} width={W} height={470} fill="url(#wood)" />
    <rect x={0} y={1450} width={W} height={12} fill="#6E4422" />
  </g>
);
const Whiteboard: React.FC<{x: number; y: number; w?: number; h?: number; children: React.ReactNode}> = ({x, y, w = 900, h = 520, children}) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-w / 2 - 22} y={-h / 2 - 22} width={w + 44} height={h + 44} rx={14} fill="#9AA3AD" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill="#F7F8F6" />
    <rect x={-w / 2 + 40} y={h / 2 + 10} width={w - 80} height={20} rx={6} fill="#7C858E" />
    {children}
  </g>
);
const Marker: React.FC<{x: number; y: number; text: string; size?: number; col?: string; k?: number}> = ({x, y, text, size = 96, col = '#1F3A8A', k = 1}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Kalam" fontWeight={700} fontSize={size} fill={col} opacity={clamp(k)}>
    {text}
  </text>
);
const Cricket: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => (
  <g transform={`translate(${x},${y + Math.abs(Math.sin(t * 9)) * -14}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={50} ry={22} fill="#3E5A1E" />
    <circle cx={46} cy={-6} r={18} fill="#4C6B26" />
    <path d="M56,-18 Q100,-70 130,-60 M50,-20 Q80,-80 110,-90" stroke="#2A3A12" strokeWidth={4} fill="none" />
    <path d="M-20,10 L-50,46 M10,12 L-10,50 M-36,-6 L-90,40" stroke="#2A3A12" strokeWidth={6} strokeLinecap="round" />
  </g>
);

// 0–4.75 easy equation, Aiman smiles
const A1: React.FC<SP> = ({t, T}) => {
  const face = T > 3.4 ? 0 : 1;
  return (
    <Svg>
      <Classroom t={T} />
      <Cam z={face ? 1.05 + ease(t / 3.4) * 0.05 : 1.9} cy={face ? 1000 : 1250}>
        <Whiteboard x={540} y={800} h={480}>
          <Marker x={0} y={40} text="2x + 5 = 15" size={120} k={face ? (T - 0.5) * 2 : 0} />
        </Whiteboard>
        <Afiq x={540} y={1860} s={1.0} t={T} outfit="school" face="smile" armL={{e: [-230, -300], h: [-150, -230]}} armR={{e: [240, -360], h: [180, -560]}} />
      </Cam>
      {T > 3.3 && T < 4.75 && (
        <g transform={`translate(800,1000) scale(${back((T - 3.4) / 0.3)})`}>
          <path d="M0,-40 L10,-10 L42,-10 L16,8 L26,40 L0,20 L-26,40 L-16,8 L-42,-10 L-10,-10 Z" fill="#FFD84A" filter="url(#glow)" />
        </g>
      )}
    </Svg>
  );
};
// 4.75–10.0 nasty fractions → blank eyes + crickets
const A2: React.FC<SP> = ({t, d, T}) => {
  const whip = clamp(1 - t / 0.25);
  if (T < 8.0) {
    return (
      <Svg blur={whip * 18}>
        <Classroom t={T} />
        <Cam z={1.1 + ease(t / 3) * 0.1} x={whip * 600} cy={900}>
          <Whiteboard x={540} y={900} w={940} h={600}>
            <Marker x={0} y={-150} text="3(2x − 1) − ½[4 − (x + 3)]" size={58} k={(T - 5.5) * 3} />
            <Marker x={-200} y={30} text="2x − 3" size={64} k={(T - 5.9) * 3} />
            <path d="M-320,50 L-80,50" stroke="#1F3A8A" strokeWidth={6} opacity={clamp((T - 5.9) * 3)} />
            <Marker x={-200} y={120} text="x + 4" size={64} k={(T - 5.9) * 3} />
            <Marker x={30} y={80} text="−" size={80} k={(T - 6.3) * 3} />
            <Marker x={240} y={30} text="5(x − 2)" size={64} k={(T - 6.3) * 3} />
            <path d="M110,50 L370,50" stroke="#1F3A8A" strokeWidth={6} opacity={clamp((T - 6.3) * 3)} />
            <Marker x={240} y={120} text="3x" size={64} k={(T - 6.3) * 3} />
            <Marker x={0} y={240} text="= ?" size={80} col="#DC2626" k={(T - 7.1) * 3} />
          </Whiteboard>
        </Cam>
      </Svg>
    );
  }
  const k = T - 8.0;
  const z = 1.5 + eio(k / (d - 3.25)) * 1.6;
  return (
    <Svg blur={clamp((T - 9.6) / 0.4) * 26}>
      <Classroom t={T} />
      <Cam z={z} cy={1060} y={-60}>
        <Afiq x={540} y={1780} s={1.0} t={T} outfit="school" face="deadpan" />
        {/* blank eyes overlay */}
        <circle cx={502} cy={1082} r={20} fill="#fff" stroke={OUT} strokeWidth={2} />
        <circle cx={578} cy={1082} r={20} fill="#fff" stroke={OUT} strokeWidth={2} />
      </Cam>
      {T > 9.2 && <Cricket x={200} y={1500} t={T} s={1.3} />}
      {T > 9.3 &&
        [0, 1, 2].map((i) => (
          <text key={i} x={300 + i * 40} y={1380 - i * 30} fontFamily={SANS} fontWeight={700} fontSize={34} fill="#fff" opacity={0.7 * Math.abs(Math.sin(T * 8 + i))}>
            krik
          </text>
        ))}
    </Svg>
  );
};
// 10.0–17.2 deadpan + book peek → wireframe brain, X LEMBAP, ASAS BOCOR
const BRAIN = 'M540,360 m-150,0 a150,130 0 1,0 300,0 a150,130 0 1,0 -300,0';
const A3: React.FC<SP> = ({t, T}) => {
  if (T < 12.55) {
    return (
      <Svg blur={clamp(1 - t / 0.3) * 20}>
        <Espresso />
        <Bokeh t={T} />
        <Cam z={1.25 - ease(t / 2.5) * 0.15} cy={1200}>
          <Afiq x={560} y={1950} s={1.35} t={T} outfit="school" face="deadpan" />
        </Cam>
        <g transform={`translate(${lerp(-80, 170, ease((t - 0.3) / 0.4))},1560) rotate(-8)`}>
          <Book x={0} y={0} h={430} />
        </g>
      </Svg>
    );
  }
  const glitch = T < 12.75;
  const xk = back((T - 13.9) / 0.25);
  const leak = clamp((T - 15.95) / 0.3);
  const bar = T < 15.95 ? 0.8 : lerp(0.8, 0.15, (T - 15.95) / 1.0);
  const [sx, sy] = shake(T, 13.9, 16);
  return (
    <Svg>
      <Black />
      <Cam z={1.0 + ease((T - 12.55) / 4.6) * 0.06} x={sx + (glitch ? Math.sin(T * 200) * 30 : 0)} y={sy + 330} cy={800}>
        <Wire t={T} ribs={false} />
        {/* brain lobes */}
        <g filter="url(#glow)">
          <path d="M440,230 Q540,170 640,230 Q700,280 660,330 Q600,360 540,340 Q470,360 420,320 Q390,270 440,230 Z" fill="none" stroke="#fff" strokeWidth={2.5} opacity={0.85} />
          <path d="M540,190 L540,340 M470,250 Q500,280 470,310 M610,250 Q580,280 610,310" stroke="#fff" strokeWidth={1.5} fill="none" opacity={0.5} />
        </g>
        <g opacity={clamp((T - 13.4) * 4)}>
          <rect x={700} y={430} width={210} height={64} rx={8} fill="none" stroke="#fff" strokeWidth={2} />
          <Lbl x={805} y={472} text="LEMBAP" size={28} />
          {T > 13.9 && (
            <g transform={`translate(805,462) scale(${xk})`} filter="url(#glow)">
              <path d="M-90,-50 L90,50 M90,-50 L-90,50" stroke={RED} strokeWidth={16} strokeLinecap="round" />
            </g>
          )}
        </g>
        {leak > 0 && (
          <g>
            <g filter="url(#bigglow)" opacity={0.6 + 0.4 * Math.abs(Math.sin(T * 7))}>
              <circle cx={540} cy={330} r={26} fill={RED} opacity={leak} />
            </g>
            {Array.from({length: 12}, (_, i) => {
              const u = ((T - 15.95) * 0.9 + i / 12) % 1;
              return <circle key={i} cx={540 + Math.sin(i * 2.3) * 30} cy={340 + u * 420} r={7} fill={RED} opacity={leak * (1 - u)} filter="url(#glow)" />;
            })}
            <g transform="translate(540,620)" opacity={leak * (0.55 + 0.45 * Math.abs(Math.sin(T * 6)))} filter="url(#glow)">
              <rect x={-170} y={-42} width={340} height={84} rx={12} fill="none" stroke={RED} strokeWidth={4} />
              <text x={0} y={16} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={46} fill={RED} letterSpacing={4}>
                ASAS BOCOR
              </text>
            </g>
          </g>
        )}
      </Cam>
      <Meter x={280} y={1600} label="KEFAHAMAN" v={bar} col={bar < 0.4 ? RED : MINT} tag={bar < 0.3 ? 'RENDAH' : undefined} />
    </Svg>
  );
};
// 17.2–24.1 tangled topic wires
const NODES: [string, number, number, number][] = [
  ['KEMBANGAN', 270, 620, 18.75],
  ['PEMFAKTORAN', 810, 860, 19.55],
  ['PERSAMAAN LINEAR', 400, 1160, 20.9],
];
const A4: React.FC<SP> = ({t, T}) => {
  const tangle = clamp((T - 21.6) / 0.8);
  const spark = T > 21.6 && (T * 7) % 1 < 0.3;
  return (
    <Svg>
      <Black />
      <Cam z={1.0 + ease(t / 6.9) * 0.08} y={280}>
        {/* root node */}
        <g filter="url(#glow)">
          <rect x={390} y={300} width={300} height={80} rx={40} fill="none" stroke={AMBER} strokeWidth={4} />
        </g>
        <Lbl x={540} y={350} text="ASAS ALGEBRA" col={AMBER} size={26} />
        {NODES.map(([n, x, y, at], i) => {
          const k = clamp((T - at) / 0.4);
          const prev: [number, number] = i === 0 ? [540, 380] : [NODES[i - 1][1], NODES[i - 1][2]];
          const wob = tangle * 120;
          const d = `M${prev[0]},${prev[1]} C${prev[0] + Math.sin(T * 3 + i) * wob + 200},${prev[1] + 100 - wob} ${x - 200 + Math.cos(T * 2.6 + i) * wob},${y - 120 + wob} ${x},${y}`;
          return (
            <g key={n} opacity={k}>
              <path d={d} stroke={tangle > 0 ? RED : '#fff'} strokeWidth={4} fill="none" strokeDasharray="900" strokeDashoffset={900 * (1 - k)} filter="url(#glow)" />
              {tangle > 0 &&
                [0, 1, 2].map((j) => (
                  <path key={j} d={`M${prev[0] + j * 30},${prev[1]} C${700 - j * 200 + Math.sin(T * 4 + j) * 200},${600 + j * 120} ${200 + j * 250},${900 - j * 100 + Math.cos(T * 3 + j) * 150} ${x - j * 20},${y + j * 10}`} stroke={['#F87171', '#FBBF24', '#FFFFFF'][j]} strokeWidth={3} fill="none" opacity={tangle * 0.7} />
                ))}
              <g filter="url(#glow)">
                <rect x={x - 180} y={y - 40} width={360} height={80} rx={40} fill="#000" stroke={tangle > 0 ? RED : '#fff'} strokeWidth={3} />
              </g>
              <Lbl x={x} y={y + 10} text={n} size={26} />
            </g>
          );
        })}
        {spark && <circle cx={540 + Math.sin(T * 13) * 200} cy={900 + Math.cos(T * 11) * 200} r={14} fill="#FFF7AE" filter="url(#bigglow)" />}
      </Cam>
    </Svg>
  );
};
// 24.1–29.3 desk stare, smoke, jungle
const Jungle: React.FC<{o: number; t: number}> = ({o, t}) => (
  <g opacity={o}>
    {Array.from({length: 8}, (_, i) => (
      <g key={i} transform={`translate(${i * 150 - 40},${1400 + Math.sin(t + i) * 6})`}>
        <rect x={-14} y={-600} width={28} height={600} fill="#0F2A14" />
        {[0, 1, 2, 3, 4].map((j) => (
          <path key={j} d={`M0,-600 Q${(j - 2) * 90},-${700 - Math.abs(j - 2) * 30} ${(j - 2) * 170},-${560 - Math.abs(j - 2) * 60}`} stroke="#14381A" strokeWidth={34} fill="none" strokeLinecap="round" />
        ))}
      </g>
    ))}
  </g>
);
const A5: React.FC<SP> = ({t, T}) => {
  const iris = ease(t / 0.5);
  const smoke = clamp((T - 25.0) / 0.5);
  const jungle = clamp((T - 28.3) / 0.4);
  const [sx, sy] = T > 25 ? [Math.sin(T * 30) * 3, Math.cos(T * 26) * 3] : [0, 0];
  return (
    <Svg>
      <defs>
        <clipPath id="iris2">
          <circle cx={540} cy={900} r={iris * 1300} />
        </clipPath>
      </defs>
      <Black />
      <g clipPath="url(#iris2)">
        <Cam z={1.08 + ease(t / 5) * 0.06} x={sx} y={sy} cy={1100}>
          <rect width={W} height={H} fill="#28323C" />
          <Jungle o={jungle} t={T} />
          <Afiq x={540} y={1650} s={1.05} t={T} outfit="school" face={smoke > 0 ? 'stress' : 'deadpan'} armL={{e: [-230, -300], h: [-150, -230]}} armR={{e: [230, -300], h: [150, -230]}} />
          <rect x={0} y={1470} width={W} height={450} fill="url(#wood)" />
          <rect x={0} y={1470} width={W} height={12} fill="#6E4422" />
          <g transform="translate(540,1600) rotate(-3)">
            <rect x={-260} y={-90} width={520} height={200} rx={6} fill="#FBFAF5" />
            <text x={0} y={30} textAnchor="middle" fontFamily="Kalam" fontWeight={700} fontSize={90} fill="#1F3A8A">
              x + y = ?
            </text>
          </g>
          {smoke > 0 &&
            [0, 1, 2, 3].map((i) => {
              const u = ((T - 25) * 0.6 + i / 4) % 1;
              return <circle key={i} cx={500 + i * 30 + Math.sin(u * 6 + i) * 30} cy={830 - u * 420} r={40 + u * 60} fill="#B8BCC2" opacity={smoke * 0.55 * Math.sin(u * Math.PI)} filter="url(#soft)" />;
            })}
        </Cam>
        <Pop t={T} at={27.85} x={790} y={760}>
          <rect x={-210} y={-56} width={420} height={112} rx={28} fill="#fff" />
          <path d="M-60,54 L-110,104 L0,54 Z" fill="#fff" />
          <text x={0} y={14} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={40} fill="#111">
            Pindah hutan jela...
          </text>
        </Pop>
      </g>
    </Svg>
  );
};
// 29.3–35.75 book drop → zoom badge + Fly High
const A6: React.FC<SP> = ({T}) => {
  const fall = ease((T - 29.4) / 0.35);
  const bounce = T > 29.75 && T < 30.1 ? Math.sin(((T - 29.75) / 0.35) * Math.PI) * 26 : 0;
  const [sx, sy] = shake(T, 29.75, 12);
  const h = 1000;
  const toBadge = eio((T - 32.4) / 0.5);
  const toLogo = eio((T - 34.1) / 0.5);
  // badge ~(176,160), logo ~(546,158) in 1119x1368
  const bx = ((176 - BW / 2) * h) / BH;
  const by = ((160 - BH / 2) * h) / BH;
  const lx = ((546 - BW / 2) * h) / BH;
  const ly = ((158 - BH / 2) * h) / BH;
  const fx = lerp(bx, lx, toLogo) * toBadge;
  const fy = lerp(by, ly, toLogo) * toBadge;
  const z = lerp(1, 2.6, toBadge);
  return (
    <Svg>
      <Cam x={sx} y={sy}>
        <Espresso />
        <Bokeh t={T} />
        <rect x={0} y={1520} width={W} height={400} fill="url(#wood)" />
        <rect x={0} y={1520} width={W} height={12} fill="#7A4C26" />
        <Cam z={z} cx={540 + fx} cy={1080 + fy} x={-fx} y={-fy - (z - 1) * 0}>
          <Book x={540} y={lerp(-600, 1080, fall) - bounce} h={h} />
        </Cam>
      </Cam>
      <Pop t={T} at={32.6} x={540} y={1700}>
        <Chip text="Bestseller 2024" w={380} />
      </Pop>
    </Svg>
  );
};
// open book drawing (generic, not the real interior)
const OpenBook: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-440,-280 Q-220,-320 0,-270 L0,300 Q-220,250 -440,290 Z" fill="#FBF8F1" stroke="rgba(0,0,0,0.25)" strokeWidth={3} />
    <path d="M440,-280 Q220,-320 0,-270 L0,300 Q220,250 440,290 Z" fill="#F6F2E8" stroke="rgba(0,0,0,0.25)" strokeWidth={3} />
    <path d="M0,-270 L0,300" stroke="rgba(0,0,0,0.25)" strokeWidth={6} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <rect key={i} x={-390} y={-200 + i * 70} width={i % 2 ? 260 : 320} height={14} rx={7} fill="#D6D0C2" />
    ))}
    <text x={-220} y={-210} textAnchor="middle" fontFamily="Kalam" fontWeight={700} fontSize={46} fill="#B91C1C">
      2x + 5 = 15
    </text>
    <g transform="translate(220,0)">
      <rect x={-150} y={-110} width={300} height={200} rx={16} fill="#111" />
      <circle cx={0} cy={-10} r={46} fill="#FE2C55" />
      <path d="M-14,-34 L22,-10 L-14,14 Z" fill="#fff" />
      <text x={0} y={140} textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={26} fill="#444">
        Video tutorial
      </text>
    </g>
    {t > 0 && null}
  </g>
);
// 35.75–44.2 open book → hologram steps → phone
const A7: React.FC<SP> = ({T}) => {
  if (T < 40.85) {
    const k = T - 35.75;
    const holo = clamp((T - 38.2) / 0.5);
    return (
      <Svg>
        <Espresso />
        <Bokeh t={T} />
        <rect x={0} y={1380} width={W} height={540} fill="url(#wood)" />
        <Cam z={1.0 + ease(k / 5) * 0.12} cy={1200}>
          <g transform="translate(540,1420) scale(1,0.55)">
            <OpenBook x={0} y={0} s={1.1} t={T} />
          </g>
          {holo > 0 && (
            <g opacity={holo}>
              <path d="M780,1380 L540,600 L1040,600 Z" fill={MINT} opacity={0.08} />
              <g transform={`translate(790,${820 - holo * 40})`} filter="url(#glow)">
                <rect x={-220} y={-220} width={440} height={400} rx={24} fill="rgba(52,211,153,0.12)" stroke={MINT} strokeWidth={3} />
                {['2x + 5 = 15', '2x = 15 − 5', '2x = 10', 'x = 5'].map((l, i) => (
                  <text key={l} x={0} y={-130 + i * 90} textAnchor="middle" fontFamily="Kalam" fontWeight={700} fontSize={52} fill="#fff" opacity={clamp((T - 38.5 - i * 0.45) * 4)}>
                    {l}
                  </text>
                ))}
              </g>
            </g>
          )}
          <Afiq x={250} y={1380} s={0.62} t={T} outfit="school" face={holo > 0.5 ? 'smile' : 'deadpan'} />
        </Cam>
        <Pop t={T} at={38.3} x={540} y={1640}>
          <g>
            <rect x={-230} y={-44} width={460} height={88} rx={14} fill="#111" stroke={MINT} strokeWidth={3} />
            <text x={0} y={14} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={40} fill={MINT} letterSpacing={3}>
              KELAS BERGERAK
            </text>
          </g>
        </Pop>
      </Svg>
    );
  }
  const k = T - 40.85;
  const step = Math.min(3, Math.floor(k / 0.75));
  return (
    <Svg>
      <Espresso />
      <Bokeh t={T} />
      <Cam z={lerp(1.15, 1, ease(k / 0.6))} cy={960}>
        <g transform="translate(540,1050)">
          <rect x={-300} y={-560} width={600} height={1120} rx={70} fill="#111" stroke="#333" strokeWidth={6} />
          <rect x={-276} y={-536} width={552} height={1072} rx={52} fill="#0E1116" />
          <rect x={-276} y={-536} width={552} height={620} rx={52} fill="#F7F8F6" />
          {['2x + 5 = 15', '2x = 10', 'x = 5'].map((l, i) => (
            <text key={l} x={0} y={-380 + i * 150} textAnchor="middle" fontFamily="Kalam" fontWeight={700} fontSize={72} fill={i === 2 ? '#16A34A' : '#1F3A8A'} opacity={step >= i ? 1 : 0.15}>
              {l}
            </text>
          ))}
          <rect x={-240} y={120} width={480} height={10} rx={5} fill="#333" />
          <rect x={-240} y={120} width={480 * clamp(k / 3.3)} height={10} rx={5} fill="#FE2C55" />
          <circle cx={-240 + 480 * clamp(k / 3.3)} cy={125} r={14} fill="#FE2C55" />
          <text x={-240} y={200} fontFamily={SANS} fontWeight={600} fontSize={30} fill="#fff">
            Persamaan Linear · Langkah 1–3
          </text>
          <g transform="translate(0,330)">
            <circle r={60} fill="none" stroke="#fff" strokeWidth={5} opacity={0.6} />
            <path d="M-24,-34 L34,0 L-24,34 Z" fill="#fff" opacity={0.85} />
          </g>
        </g>
      </Cam>
      <Pop t={T} at={41.0} x={540} y={1700}>
        <Chip text="Video tutorial" w={350} />
      </Pop>
    </Svg>
  );
};
// 44.2–51.6 reviews + 90%
const Review: React.FC<{src: string; x: number; y: number; w: number; ar: number; k: number; from: number}> = ({src, x, y, w, ar, k, from}) => {
  const h = w * ar;
  return (
    <g transform={`translate(${lerp(from, x, ease(k))},${y}) rotate(${lerp(from > 0 ? 8 : -8, from > 0 ? 2 : -2, ease(k))})`} opacity={clamp(k * 3)}>
      <rect x={-w / 2 - 8} y={-h / 2 - 8} width={w + 16} height={h + 16} rx={28} fill="#000" stroke="rgba(255,255,255,0.25)" strokeWidth={2} />
      <image href={staticFile(src)} x={-w / 2} y={-h / 2} width={w} height={h} />
    </g>
  );
};
const A8: React.FC<SP> = ({T}) => {
  if (T < 47.9 || T > 50.3) {
    const k1 = (T - 44.3) / 0.45;
    const k2 = (T - 45.3) / 0.45;
    const hl = clamp((T - 48.2) / 0.3);
    return (
      <Svg>
        <Espresso />
        <Bokeh t={T} />
        <Cam z={1 + (T > 50.3 ? ease((T - 50.3) / 1.2) * 0.08 : 0)}>
          <Review src="algebra/rev1.jpg" x={540} y={840} w={960} ar={369 / 1320} k={k1} from={-900} />
          <Review src="algebra/rev2.jpg" x={540} y={1210} w={960} ar={306 / 1320} k={k2} from={1900} />
          {T > 50.3 && (
            <g transform="translate(540,1210)">
              <rect x={-488} y={-125} width={976} height={250} rx={28} fill="none" stroke="#FACC15" strokeWidth={5} opacity={0.6 + 0.4 * Math.sin(T * 8)} />
            </g>
          )}
          {hl > 0 && T < 47.9 && <rect x={100} y={880} width={620 * hl} height={6} fill="#FACC15" />}
        </Cam>
        <Pop t={T} at={44.8} x={540} y={1560}>
          <Chip text="Repeat customer" w={380} />
        </Pop>
      </Svg>
    );
  }
  const k = T - 47.9;
  return (
    <Svg>
      <Espresso />
      <Bokeh t={T} col="#FFE2A8" />
      <Cam z={1.05 + ease(k / 2.4) * 0.12} cy={1150}>
        <Afiq x={540} y={1800} s={1.05} t={T} outfit="school" face="smile" armL={{e: [-250, -300], h: [-210, -380]}} armR={{e: [250, -300], h: [210, -380]}} />
        <g transform="translate(540,1470) rotate(-4)">
          <rect x={-250} y={-150} width={500} height={300} rx={8} fill="#FBFAF5" stroke="rgba(0,0,0,0.2)" strokeWidth={2} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={-210} y={-90 + i * 60} width={240} height={14} rx={7} fill="#D6D0C2" />
          ))}
          <g transform={`translate(140,0) scale(${back((T - 48.25) / 0.3)})`}>
            <circle r={100} fill="none" stroke="#DC2626" strokeWidth={10} />
            <text x={0} y={30} textAnchor="middle" fontFamily="Kalam" fontWeight={700} fontSize={96} fill="#DC2626">
              90%
            </text>
          </g>
        </g>
      </Cam>
    </Svg>
  );
};
// 51.6–58.8 100+ questions, online class, 4 levels
const LEVELS: [string, string, number][] = [
  ['SEKOLAH MENENGAH', '🏫', 55.4],
  ['MATRIKULASI', '📘', 56.3],
  ['KOLEJ', '🎒', 57.3],
  ['UNIVERSITI', '🎓', 58.0],
];
const A9: React.FC<SP> = ({T}) => {
  const n = Math.round(lerp(0, 100, (T - 51.9) / 1.4));
  const pull = ease((T - 54.2) / 0.6);
  return (
    <Svg>
      <Planks />
      <Cam z={lerp(1.0, 0.8, pull)} cy={760}>
        {Array.from({length: Math.min(Math.round(n * 0.48), 48)}, (_, i) => (
          <g key={i} transform={`translate(${130 + (i % 6) * 120},${530 + Math.floor(i / 6) * 90}) rotate(${((i * 7) % 9) - 4})`}>
            <rect x={-50} y={-34} width={100} height={68} rx={6} fill="#FBFAF5" />
            <text x={0} y={10} textAnchor="middle" fontFamily="Kalam" fontWeight={700} fontSize={24} fill="#1F3A8A">
              {['2x+3', 'x²−4', '(a+b)²', '3y=9', '½x', 'x−y'][i % 6]}
            </text>
          </g>
        ))}
        <g transform="translate(900,520)">
          <text x={0} y={60} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={90} fill="#fff">
            {n}
            {n >= 100 ? '+' : ''}
          </text>
          <Lbl x={0} y={110} text="SOALAN" size={24} />
        </g>
      </Cam>
      {pull > 0 && (
        <g opacity={pull}>
          <g transform="translate(540,1330)">
            <rect x={-200} y={-130} width={400} height={250} rx={14} fill="#2E3440" stroke="#111" strokeWidth={4} />
            <rect x={-180} y={-112} width={360} height={210} rx={6} fill="#0E1116" />
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={-168 + (i % 2) * 172} y={-100 + Math.floor(i / 2) * 102} width={164} height={94} rx={6} fill={['#3B82F6', '#22C55E', '#F59E0B', '#EC4899'][i]} opacity={0.5} />
            ))}
            <rect x={-250} y={120} width={500} height={24} rx={8} fill="#5A606B" />
          </g>
          {LEVELS.map(([l, e, at], i) => (
            <Pop key={l} t={T} at={at} x={[190, 890, 190, 890][i]} y={[1180, 1180, 1520, 1520][i]}>
              <rect x={-170} y={-70} width={340} height={140} rx={24} fill="#fff" />
              <text x={0} y={-6} textAnchor="middle" fontSize={56}>
                {e}
              </text>
              <text x={0} y={50} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={l.length > 12 ? 22 : 28} fill="#111">
                {l}
              </text>
            </Pop>
          ))}
        </g>
      )}
      <Pop t={T} at={54.3} x={540} y={1730}>
        <Chip text="Kelas Online" w={320} />
      </Pop>
    </Svg>
  );
};
// 58.8–64 phone + yellow bag + READY STOCK
const A10: React.FC<SP> = ({t, T}) => {
  const z = lerp(1.25, 1.0, ease(t / 0.8));
  const glow = T > 61.5 ? 0.5 + 0.5 * Math.sin(T * 10) : 0;
  return (
    <Svg>
      <Espresso />
      <Bokeh t={T} />
      <Cam z={z} cy={1050}>
        <rect x={300} y={1450} width={480} height={600} rx={200} fill="url(#skin)" />
        <g transform="translate(540,1000)">
          <rect x={-250} y={-500} width={500} height={1000} rx={60} fill="#111" stroke="#333" strokeWidth={6} />
          <rect x={-228} y={-478} width={456} height={956} rx={44} fill="#1E1A17" />
          <rect x={-228} y={-478} width={456} height={620} rx={44} fill="url(#amberBg)" />
          <Book x={0} y={-170} h={520} />
          <rect x={-228} y={150} width={456} height={328} fill="#fff" />
          <text x={-200} y={210} fontFamily={SANS} fontWeight={700} fontSize={30} fill="#111">
            Kuasai Algebra
          </text>
          <text x={-200} y={248} fontFamily={SANS} fontWeight={500} fontSize={24} fill="#555">
            FastMaths · Fly High
          </text>
          <g transform="translate(-160,410)">
            <circle r={52 + glow * 10} fill="#FACC15" opacity={0.35 * glow} filter="url(#glow)" />
            <rect x={-38} y={-30} width={76} height={64} rx={10} fill="#F59E0B" />
            <path d="M-18,-30 Q-18,-54 0,-54 Q18,-54 18,-30" stroke="#F59E0B" strokeWidth={8} fill="none" />
          </g>
        </g>
        <rect x={250} y={1270} width={120} height={70} rx={35} fill="url(#skinHead)" transform="rotate(-20 310 1305)" />
      </Cam>
      {T > 61.4 && (
        <g transform={`translate(${380 + Math.sin(T * 8) * 10},${1300 - Math.sin(T * 8) * 10})`}>
          <path d="M0,0 L60,-60 L60,-30 L130,-30 L130,30 L60,30 L60,60 Z" fill="#FACC15" stroke="#7A5A00" strokeWidth={4} transform="rotate(135)" />
        </g>
      )}
      {T > 62.85 && (
        <g transform={`translate(760,560) rotate(-12) scale(${lerp(1.6, 1, ease((T - 62.85) / 0.15))})`} opacity={0.95}>
          <rect x={-220} y={-56} width={440} height={112} rx={14} fill="rgba(0,0,0,0.35)" stroke="#22C55E" strokeWidth={10} />
          <text x={0} y={22} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={60} fill="#22C55E" letterSpacing={3}>
            READY STOCK
          </text>
        </g>
      )}
    </Svg>
  );
};

const PLAN: [number, number, React.FC<SP>][] = [
  [0, 4.75, A1],
  [4.75, 10.0, A2],
  [10.0, 17.2, A3],
  [17.2, 24.1, A4],
  [24.1, 29.3, A5],
  [29.3, 35.75, A6],
  [35.75, 44.2, A7],
  [44.2, 51.6, A8],
  [51.6, 58.8, A9],
  [58.8, 99, A10],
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

export const AlgebraVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = unwarp(f / fps);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {PLAN.map(([a, b, Scene], i) =>
        t >= a && t < b ? <Scene key={i} t={t - a} d={Math.min(b, ORIG_S) - a} T={t} /> : null,
      )}
      <Captions t={t} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('algebra/audio.mp3')} />
    </AbsoluteFill>
  );
};
