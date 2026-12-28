// Style 9 character "Aina" — our own modern 2D comic/anime-pop design (NOT the reference's character):
// long dark-brown wavy hair with side locks, brown anime eyes, mint cardigan over a white top, gold studs.
// Bold black ink outlines, flat cel shading; key light from the upper-left so shade sits on her right side.
// Artboard 700×1000 (waist-up). Hands are real hands (palm + fingers) that grip props: the prop is drawn
// between the palm and the wrapped fingers so it sits *in* the hand.
import React from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export const INK = '#141414';
const SK = '#FFD9C2';
const SK_SH = '#F2B396';
const HAIR = '#3A2216';
const HAIR_SH = '#24140C';
const HAIR_HI = '#7A4B30';
const CARD = '#7FD8BE';
const CARD_SH = '#4FB497';
const O = {stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

export type AExpr = 'smile' | 'grin' | 'wink' | 'shock' | 'scream' | 'worried' | 'cheeky' | 'bliss' | 'excited' | 'ouch' | 'proud';
export type APose = 'down' | 'holdBottle' | 'holdPoint' | 'phone' | 'paddles' | 'cheeks' | 'spread' | 'pump' | 'clasp' | 'pointDown' | 'thumbs' | 'roller' | 'wave' | 'pointUp';
export type AinaProps = {
  w: number;
  expr?: AExpr;
  pose?: APose;
  talk?: boolean;
  crack?: number;
  cream?: number; // thick white primer blobs (wrong way)
  foam?: number;
  spread?: number;
  red?: boolean;
  glow?: boolean;
  layerY?: number;
  pumps?: number; // 0..4 foam in palm
  seed?: number;
};

type HandKind = 'open' | 'grip' | 'point' | 'thumb' | 'fist' | 'cup';
type Prop = 'bottle' | 'phone' | 'roller' | 'ok' | 'no' | null;

// ---------- hand (wrist at 0,0; fingers point to -y before rotation) ----------
const Finger: React.FC<{x: number; y: number; w?: number; h: number; r?: number}> = ({x, y, w = 17, h, r = 0}) => (
  <rect x={x - w / 2} y={y - h} width={w} height={h + 6} rx={w / 2} fill={SK} {...O} strokeWidth={5} transform={`rotate(${r} ${x} ${y})`} />
);
const Nails: React.FC<{pts: [number, number][]}> = ({pts}) => (
  <g>
    {pts.map(([x, y], i) => (
      <ellipse key={i} cx={x} cy={y} rx={5} ry={6} fill="#E8506A" />
    ))}
  </g>
);
const PropEl: React.FC<{p: Prop}> = ({p}) => {
  if (p === 'bottle')
    return (
      <g>
        <image href={staticFile('aztk9/bottle.png')} x={-68} y={-372} width={136} height={384} />
      </g>
    );
  if (p === 'phone')
    return (
      <g>
        <rect x={-62} y={-250} width={124} height={236} rx={20} fill="#2C2C3C" {...O} />
        <circle cx={-30} cy={-222} r={10} fill="#111" stroke="#666" strokeWidth={3} />
        <circle cx={-8} cy={-222} r={10} fill="#111" stroke="#666" strokeWidth={3} />
        <path d="M-44 -180 L-44 -40" stroke="#FFFFFF" strokeWidth={6} opacity={0.25} strokeLinecap="round" />
      </g>
    );
  if (p === 'roller')
    return (
      <g>
        <path d="M0 -10 L0 -150 L70 -150 L70 -210" stroke={INK} strokeWidth={10} fill="none" strokeLinejoin="round" />
        <rect x={-20} y={-30} width={40} height={90} rx={14} fill="#FFD31A" {...O} />
        <rect x={-40} y={-270} width={220} height={70} rx={30} fill="#FF4FA3" {...O} />
        <path d="M-20 -255 L160 -255" stroke="#FFFFFF" strokeWidth={6} opacity={0.5} />
      </g>
    );
  if (p === 'ok' || p === 'no')
    return (
      <g>
        <rect x={-9} y={-150} width={18} height={180} rx={7} fill="#C98A4B" {...O} strokeWidth={5} />
        <g transform="translate(0 -220)">
          <circle r={88} fill={p === 'ok' ? '#22C55E' : '#EF4444'} {...O} strokeWidth={8} />
          {p === 'ok' ? <path d="M-40 0 L-10 32 L44 -34" stroke="#FFF" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M-32 -32 L32 32 M32 -32 L-32 32" stroke="#FFF" strokeWidth={22} strokeLinecap="round" />}
        </g>
      </g>
    );
  return null;
};
const Hand: React.FC<{x: number; y: number; r?: number; kind: HandKind; prop?: Prop; flip?: boolean; foam?: number}> = ({x, y, r = 0, kind, prop = null, flip, foam = 0}) => {
  const sx = flip ? -1 : 1;
  const palm = <path d="M-30 0 L-32 -52 Q -32 -74 -8 -76 L 12 -76 Q 34 -74 33 -50 L 30 0 Z" fill={SK} {...O} strokeWidth={6} />;
  let body: React.ReactNode;
  if (kind === 'grip') {
    // prop sits between thumb (behind) and the wrapped fingers (in front)
    body = (
      <g>
        <path d="M24 -40 Q 50 -70 40 -100 Q 34 -112 24 -100 Q 22 -80 10 -62 Z" fill={SK_SH} {...O} strokeWidth={5} />
        <g transform={`scale(${sx} 1)`}>
          <PropEl p={prop} />
        </g>
        <path d="M-36 -4 L-38 -40 Q -38 -56 -22 -56 L 34 -56 Q 46 -56 46 -40 L 44 -4 Z" fill={SK} {...O} strokeWidth={6} />
        {[-46, -74, -102, -128].map((yy, i) => (
          <rect key={i} x={-46 + i * 2} y={yy - 14} width={88 - i * 6} height={30} rx={15} fill={SK} {...O} strokeWidth={5} />
        ))}
        <Nails pts={[[36 - 0, -46], [34, -74], [32, -102], [30, -128]]} />
      </g>
    );
  } else if (kind === 'open' || kind === 'cup') {
    body = (
      <g>
        {palm}
        <Finger x={-22} y={-66} h={46} r={-6} />
        <Finger x={-6} y={-72} h={56} r={-2} />
        <Finger x={10} y={-72} h={54} r={2} />
        <Finger x={25} y={-64} h={42} r={8} />
        <Nails pts={[[-26, -106], [-8, -122], [12, -120], [30, -100]]} />
        <Finger x={-28} y={-24} h={46} r={-58} w={19} />
        {kind === 'cup' && foam > 0 &&
          Array.from({length: Math.ceil(foam * 4) * 3}, (_, i) => <circle key={i} cx={-20 + (i % 5) * 11} cy={-98 - Math.floor(i / 5) * 16 - (i % 2) * 6} r={13} fill="#FFF7FB" stroke="#E79BBE" strokeWidth={3} />)}
      </g>
    );
  } else if (kind === 'point') {
    body = (
      <g>
        {palm}
        <Finger x={-8} y={-72} h={78} r={-2} />
        <Nails pts={[[-11, -144]]} />
        {[-60, -42, -24].map((yy, i) => (
          <rect key={i} x={0} y={yy - 12} width={42} height={24} rx={12} fill={SK} {...O} strokeWidth={5} />
        ))}
        <Finger x={-30} y={-26} h={36} r={-50} w={19} />
      </g>
    );
  } else if (kind === 'thumb') {
    body = (
      <g>
        <path d="M-34 0 L-36 -60 Q -36 -74 -20 -74 L 30 -74 Q 42 -74 42 -60 L 40 0 Z" fill={SK} {...O} strokeWidth={6} />
        {[-62, -44, -26, -8].map((yy, i) => (
          <rect key={i} x={-4} y={yy - 11} width={48} height={22} rx={11} fill={SK} {...O} strokeWidth={5} />
        ))}
        <Finger x={-22} y={-70} h={62} r={-4} w={22} />
        <Nails pts={[[-26, -126]]} />
      </g>
    );
  } else {
    body = (
      <g>
        {palm}
        {[-74, -56, -38].map((yy, i) => (
          <rect key={i} x={-30} y={yy - 12} width={64} height={24} rx={12} fill={SK} {...O} strokeWidth={5} />
        ))}
      </g>
    );
  }
  return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${sx} 1)`}>{body}</g>;
};

// ---------- arm (shoulder → elbow → wrist; outlined sleeve tube + cuff) ----------
const Arm: React.FC<{s: [number, number]; e: [number, number]; w: [number, number]; side: 'L' | 'R'}> = ({s, e, w, side}) => {
  const d = `M${s[0]} ${s[1]} L${e[0]} ${e[1]} L${w[0]} ${w[1]}`;
  // cuff sits a little before the wrist
  const k = 0.82;
  const cx = e[0] + (w[0] - e[0]) * k;
  const cy = e[1] + (w[1] - e[1]) * k;
  const fx = e[0] + (w[0] - e[0]) * 0.86;
  const fy = e[1] + (w[1] - e[1]) * 0.86;
  return (
    <g>
      <path d={d} stroke={INK} strokeWidth={84} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${fx} ${fy} L${w[0]} ${w[1]}`} stroke={SK} strokeWidth={50} strokeLinecap="round" />
      <path d={`M${s[0]} ${s[1]} L${e[0]} ${e[1]} L${cx} ${cy}`} stroke={side === 'L' ? CARD : CARD_SH} strokeWidth={70} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${s[0]} ${s[1]} L${e[0]} ${e[1]}`} stroke="#FFFFFF" strokeWidth={8} opacity={side === 'L' ? 0.35 : 0} strokeLinecap="round" transform="translate(-16 0)" />
    </g>
  );
};

type ArmDef = {e: [number, number]; w: [number, number]; r: number; kind: HandKind; prop?: Prop} | null;
const SH_L: [number, number] = [178, 700];
const SH_R: [number, number] = [522, 700];

const poseArms = (pose: APose, t: number, spread: number): {L: ArmDef; R: ArmDef} => {
  const wob = Math.sin(t * 5);
  switch (pose) {
    case 'holdBottle':
      return {L: null, R: {e: [640, 900], w: [585, 720], r: -8, kind: 'grip', prop: 'bottle'}};
    case 'holdPoint':
      return {L: {e: [120, 880], w: [215, 760], r: 62, kind: 'point'}, R: {e: [640, 900], w: [585, 720], r: -8, kind: 'grip', prop: 'bottle'}};
    case 'phone':
      return {L: null, R: {e: [660, 820], w: [600, 600], r: -14, kind: 'grip', prop: 'phone'}};
    case 'paddles':
      return {L: {e: [90, 860], w: [120 + wob * 6, 690], r: -12, kind: 'grip', prop: 'ok'}, R: {e: [610, 860], w: [580 - wob * 6, 690], r: 12, kind: 'grip', prop: 'no'}};
    case 'cheeks': {
      const s = Math.sin(t * 18) * 14;
      return {L: {e: [140, 900], w: [250 + s, 600], r: 22, kind: 'open'}, R: {e: [560, 900], w: [450 - s, 600], r: -22, kind: 'open'}};
    }
    case 'spread': {
      const u = spread;
      return {L: {e: [150, 900], w: [300 - u * 70, 590], r: 18 + u * 10, kind: 'open'}, R: {e: [550, 900], w: [400 + u * 70, 590], r: -18 - u * 10, kind: 'open'}};
    }
    case 'pump':
      return {L: {e: [150, 920], w: [380, 700], r: 8, kind: 'cup'}, R: {e: [660, 980], w: [560, 880], r: -4, kind: 'grip', prop: 'bottle'}};
    case 'clasp': {
      const b = Math.sin(t * 9) * 8;
      return {L: {e: [170, 900], w: [318, 650 + b], r: 34, kind: 'fist'}, R: {e: [530, 900], w: [382, 650 + b], r: -34, kind: 'fist'}};
    }
    case 'pointDown':
      return {L: {e: [110, 900], w: [170, 760], r: 6, kind: 'grip', prop: 'bottle'}, R: {e: [640, 760], w: [610, 880], r: 176, kind: 'point'}};
    case 'thumbs':
      return {L: null, R: {e: [640, 900], w: [590, 740], r: -6, kind: 'thumb'}};
    case 'roller':
      return {L: null, R: {e: [650, 900], w: [560 + Math.sin(t * 16) * 50, 760], r: -20, kind: 'grip', prop: 'roller'}};
    case 'wave':
      return {L: null, R: {e: [650, 800], w: [600, 560], r: -10 + wob * 12, kind: 'open'}};
    case 'pointUp':
      return {L: null, R: {e: [650, 860], w: [600, 640], r: 6, kind: 'point'}};
    default:
      return {L: null, R: null};
  }
};

export const Aina: React.FC<AinaProps> = ({w, expr = 'smile', pose = 'down', talk, crack = 0, cream = 0, foam = 0, spread = 0, red, glow, layerY = 0, pumps = 0, seed = 0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const bob = Math.sin(t * 2.6 + seed) * 4;
  const blink = !['wink', 'bliss', 'ouch'].includes(expr) && (t + seed) % 3.2 < 0.08;
  const open = talk ? (Math.sin(t * 23) + Math.sin(t * 13.7)) * 0.5 > -0.15 : false;
  const arms = poseArms(pose, t, spread);
  const face = red ? '#FFB4A2' : SK;

  // ---------- eyes ----------
  const Eye = ({cx, right}: {cx: number; right?: boolean}) => {
    const cy = 352;
    const m = right ? -1 : 1;
    if (blink || expr === 'bliss' || (expr === 'wink' && right))
      return <path d={`M${cx - 34} ${cy + 2} Q ${cx} ${cy - 26} ${cx + 34} ${cy + 2}`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />;
    if (expr === 'ouch') return <path d={`M${cx - 28 * m} ${cy - 22} L${cx + 24 * m} ${cy} L${cx - 28 * m} ${cy + 22}`} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    const wide = expr === 'shock' || expr === 'scream' ? 1.15 : 1;
    const ir = expr === 'scream' ? 0.45 : expr === 'shock' ? 0.7 : 1;
    return (
      <g>
        <path d={`M${cx - 36} ${cy - 4} Q ${cx - 30} ${cy - 44 * wide} ${cx} ${cy - 44 * wide} Q ${cx + 32} ${cy - 44 * wide} ${cx + 38} ${cy - 2} Q ${cx + 30} ${cy + 36 * wide} ${cx} ${cy + 38 * wide} Q ${cx - 30} ${cy + 36 * wide} ${cx - 36} ${cy - 4} Z`} fill="#FFFFFF" />
        <ellipse cx={cx + 2} cy={cy + 4} rx={25 * ir} ry={33 * ir} fill="#6B3A1E" />
        <ellipse cx={cx + 2} cy={cy + 14 * ir} rx={21 * ir} ry={20 * ir} fill="#B8743E" />
        <ellipse cx={cx + 2} cy={cy + 4} rx={11 * ir} ry={15 * ir} fill={INK} />
        {expr === 'excited' ? (
          <path d={`M${cx - 6} ${cy - 22} l5 12 l13 1 l-10 8 l3 13 l-11 -7 l-11 7 l3 -13 l-10 -8 l13 -1 Z`} fill="#FFFFFF" />
        ) : (
          <>
            <circle cx={cx - 8} cy={cy - 10} r={9 * ir} fill="#FFFFFF" />
            <circle cx={cx + 12} cy={cy + 16} r={4 * ir} fill="#FFFFFF" />
          </>
        )}
        {/* upper lid + lashes */}
        <path d={`M${cx - 40} ${cy} Q ${cx - 32} ${cy - 46 * wide} ${cx} ${cy - 46 * wide} Q ${cx + 34} ${cy - 46 * wide} ${cx + 42} ${cy - 4}`} stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />
        <path d={`M${cx + 40 * m} ${cy - 8} l ${14 * m} -10 M${cx + 34 * m} ${cy - 22} l ${12 * m} -14`} stroke={INK} strokeWidth={6} strokeLinecap="round" transform={right ? '' : `translate(${-74} 0) scale(1 1)`} />
        <path d={`M${cx - 26} ${cy + 36 * wide} Q ${cx} ${cy + 44 * wide} ${cx + 26} ${cy + 36 * wide}`} stroke={INK} strokeWidth={4} fill="none" opacity={0.7} />
      </g>
    );
  };
  const browY = expr === 'shock' || expr === 'scream' ? -16 : expr === 'excited' ? -8 : 0;
  const Brows = () => {
    const wr = expr === 'worried' || expr === 'ouch';
    const ch = expr === 'cheeky' || expr === 'proud';
    return (
      <g>
        <path d={wr ? `M248 ${290 + browY} Q 280 ${270 + browY} 316 ${282 + browY}` : `M248 ${292 + browY} Q 282 ${276 + browY} 318 ${286 + browY}`} stroke={HAIR} strokeWidth={10} fill="none" strokeLinecap="round" transform={wr ? 'rotate(8 282 285)' : ''} />
        <path d={wr ? `M452 ${290 + browY} Q 420 ${270 + browY} 384 ${282 + browY}` : ch ? `M452 ${280 + browY} Q 420 ${270 + browY} 384 ${292 + browY}` : `M452 ${292 + browY} Q 418 ${276 + browY} 382 ${286 + browY}`} stroke={HAIR} strokeWidth={10} fill="none" strokeLinecap="round" transform={wr ? 'rotate(-8 418 285)' : ''} />
      </g>
    );
  };
  const Mouth = () => {
    const y = 452;
    if (expr === 'scream') return <path d={`M318 ${y - 12} Q 350 ${y - 22} 382 ${y - 12} Q 392 ${y + 50} 350 ${y + 56} Q 308 ${y + 50} 318 ${y - 12} Z`} fill="#7A1626" {...O} />;
    if (expr === 'shock' || expr === 'ouch') return <ellipse cx={350} cy={y + 8} rx={18} ry={open ? 26 : 20} fill="#7A1626" {...O} strokeWidth={6} />;
    if (talk && open)
      return (
        <g>
          <path d={`M322 ${y - 6} Q 350 ${y + 44} 378 ${y - 6} Z`} fill="#7A1626" {...O} strokeWidth={6} />
          <path d={`M334 ${y + 18} Q 350 ${y + 10} 366 ${y + 18}`} stroke="#F06A80" strokeWidth={8} fill="none" />
        </g>
      );
    if (expr === 'worried') return <path d={`M326 ${y + 10} Q 350 ${y - 6} 374 ${y + 10}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />;
    if (expr === 'cheeky' || expr === 'proud') return <path d={`M322 ${y} Q 356 ${y + 22} 382 ${y - 10}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />;
    if (expr === 'grin' || expr === 'excited' || expr === 'bliss' || expr === 'wink')
      return (
        <g>
          <path d={`M316 ${y - 8} Q 350 ${y + 50} 384 ${y - 8} Z`} fill="#7A1626" {...O} strokeWidth={6} />
          <path d={`M320 ${y - 6} L 380 ${y - 6} L 376 ${y + 4} L 324 ${y + 4} Z`} fill="#FFFFFF" />
          <path d={`M334 ${y + 24} Q 350 ${y + 14} 366 ${y + 24}`} stroke="#F06A80" strokeWidth={8} fill="none" />
        </g>
      );
    return <path d={`M326 ${y} Q 350 ${y + 18} 374 ${y}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />;
  };
  // cracks like state borders + potholes + tiny traffic cones
  const Crack = () => {
    if (crack <= 0) return null;
    const L = 900 * crack;
    const paths = ['M250 330 L 274 372 L 258 410 L 290 440 L 280 480', 'M350 200 L 340 246 L 368 274 L 350 312', 'M452 320 L 426 362 L 446 400 L 416 438 L 434 478', 'M282 232 L 306 252 L 296 286', 'M380 492 L 352 504 L 322 498'];
    return (
      <g>
        {paths.map((d, i) => (
          <path key={i} d={d} stroke="#7A4A2E" strokeWidth={6} fill="none" strokeDasharray={`${L} 900`} strokeLinejoin="round" />
        ))}
        {crack > 0.5 && [[268, 392, 13], [432, 420, 11], [350, 240, 9]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.6} fill="#5A3420" />)}
        {crack > 0.7 &&
          [[292, 482], [410, 470]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${Math.min(1, (crack - 0.7) * 4)})`}>
              <path d="M0 -26 L12 6 L-12 6 Z" fill="#FF8A1E" stroke={INK} strokeWidth={3} />
              <path d="M-5 -10 L5 -10" stroke="#FFFFFF" strokeWidth={4} />
              <rect x={-16} y={6} width={32} height={6} fill="#FF8A1E" stroke={INK} strokeWidth={3} />
            </g>
          ))}
      </g>
    );
  };
  const Cream = () =>
    cream > 0 ? (
      <g opacity={Math.min(1, cream * 2)}>
        {[[270, 448, 36], [430, 448, 36], [350, 232, 50], [350, 500, 20]].map(([x, y, r], i) => (
          <path key={i} d={`M${x - r} ${y} Q ${x - r} ${y - r * 0.8} ${x} ${y - r * 0.7} Q ${x + r} ${y - r * 0.8} ${x + r} ${y} Q ${x + r * 0.6} ${y + r * 0.7} ${x} ${y + r * 0.6} Q ${x - r * 0.7} ${y + r * 0.7} ${x - r} ${y} Z`} fill="#F4F0EA" stroke="#B9AFA4" strokeWidth={4} transform={`scale(1) translate(0 0)`} opacity={cream > i * 0.2 ? 1 : 0} />
        ))}
      </g>
    ) : null;
  const Foam = () => {
    if (foam <= 0) return null;
    const spots: [number, number][] = [[278, 420], [422, 420], [350, 238]];
    return (
      <g>
        {spots.map(([x, y], i) =>
          Array.from({length: 9}, (_, k) => {
            const a = k * 0.7 + i;
            const g = Math.max(0, Math.min(1, foam * 3 - i * 0.6));
            const r = (7 + (k % 3) * 5) * g;
            const d = 14 + spread * (34 + k * 4);
            return r > 0.5 ? <circle key={`${i}-${k}`} cx={x + Math.cos(a) * d * (k ? 1 : 0)} cy={y + Math.sin(a) * d * 0.6 * (k ? 1 : 0)} r={r * (1 - spread * 0.5)} fill="#FFF7FB" stroke="#E79BBE" strokeWidth={3} opacity={1 - spread * 0.75} /> : null;
          }),
        )}
      </g>
    );
  };

  const armEl = (a: ArmDef, side: 'L' | 'R') =>
    a ? (
      <g key={side}>
        <Arm s={side === 'L' ? SH_L : SH_R} e={a.e} w={a.w} side={side} />
        <Hand x={a.w[0]} y={a.w[1]} r={a.r} kind={a.kind} prop={a.prop} flip={side === 'L'} foam={pumps / 4} />
      </g>
    ) : null;

  return (
    <svg width={w} height={w * (1000 / 700)} viewBox="0 0 700 1000" style={{overflow: 'visible'}}>
      <g transform={`translate(0 ${bob * 0.4})`}>
        {/* back hair */}
        <path d="M200 300 C 170 110, 530 110, 500 300 C 520 450, 580 640, 556 830 C 520 860, 480 850, 468 830 C 476 660, 452 540, 440 470 L 260 470 C 248 540, 224 660, 232 830 C 220 850, 180 860, 144 830 C 120 640, 180 450, 200 300 Z" fill={HAIR} {...O} strokeWidth={8} />
        <path d="M470 470 C 500 600, 540 700, 540 820 L 500 830 C 500 700, 480 600, 450 480 Z" fill={HAIR_SH} />
        {/* torso: mint cardigan over white top */}
        <path d="M100 1160 C 100 790, 190 680, 350 670 C 510 680, 600 790, 600 1160 Z" fill={CARD} {...O} strokeWidth={8} />
        <path d="M430 690 C 540 720, 600 820, 600 1160 L 500 1160 C 500 860, 470 760, 430 690 Z" fill={CARD_SH} />
        <path d="M282 676 L 350 860 L 418 676 Q 350 700 282 676 Z" fill="#FFFFFF" {...O} strokeWidth={6} />
        <path d="M282 676 L 260 1160 M418 676 L 440 1160" stroke={INK} strokeWidth={6} />
        {[880, 950].map((y) => (
          <circle key={y} cx={258} cy={y} r={9} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
        ))}
        {/* neck */}
        <path d="M312 470 L 312 610 Q 350 650 388 610 L 388 470 Z" fill={SK} {...O} strokeWidth={6} />
        <path d="M312 520 Q 350 560 388 520 L 388 560 Q 350 590 312 560 Z" fill={SK_SH} />
      </g>
      <g transform={`translate(0 ${bob})`}>
        {/* ears */}
        <ellipse cx={218} cy={372} rx={22} ry={34} fill={face} {...O} strokeWidth={6} />
        <ellipse cx={482} cy={372} rx={22} ry={34} fill={face} {...O} strokeWidth={6} />
        <circle cx={216} cy={404} r={7} fill="#F5B71A" stroke={INK} strokeWidth={3} />
        <circle cx={484} cy={404} r={7} fill="#F5B71A" stroke={INK} strokeWidth={3} />
        {/* face */}
        <path d="M220 290 C 220 160, 480 160, 480 290 L 476 380 C 468 452, 410 510, 350 522 C 290 510, 232 452, 224 380 Z" fill={face} {...O} strokeWidth={8} />
        <path d="M440 220 C 470 260, 478 330, 474 382 C 466 452, 412 508, 352 520 C 420 470, 452 400, 440 220 Z" fill={SK_SH} opacity={glow ? 0.35 : 0.75} />
        {glow && (
          <g>
            <ellipse cx={270} cy={270} rx={40} ry={16} fill="#FFFFFF" opacity={0.75} transform="rotate(-24 270 270)" />
            <ellipse cx={262} cy={420} rx={22} ry={9} fill="#FFFFFF" opacity={0.7} transform="rotate(-24 262 420)" />
            <ellipse cx={350} cy={392} rx={7} ry={12} fill="#FFFFFF" opacity={0.8} />
          </g>
        )}
        {layerY !== 0 && <path d="M222 290 C 222 162, 478 162, 478 290 L 474 380 C 466 450, 410 508, 350 520 C 290 508, 234 450, 226 380 Z" fill="#F1C7A4" opacity={0.85} stroke="#C98A60" strokeWidth={5} strokeDasharray="14 10" transform={`translate(0 ${layerY})`} />}
        <Crack />
        {/* blush: pop-art hatch */}
        <g opacity={red ? 1 : 0.8}>
          <ellipse cx={262} cy={420} rx={34} ry={16} fill="#FF8C9A" opacity={red ? 0.9 : 0.5} />
          <ellipse cx={438} cy={420} rx={34} ry={16} fill="#FF8C9A" opacity={red ? 0.9 : 0.5} />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <path d={`M${246 + i * 14} 428 l 10 -16`} stroke="#E0526A" strokeWidth={4} strokeLinecap="round" />
              <path d={`M${424 + i * 14} 428 l 10 -16`} stroke="#E0526A" strokeWidth={4} strokeLinecap="round" />
            </g>
          ))}
        </g>
        <Brows />
        <Eye cx={286} />
        <Eye cx={414} right />
        <path d="M352 386 L 344 412 L 356 414" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Mouth />
        <Cream />
        <Foam />
        {/* bangs with strands + side locks */}
        <path d="M206 330 C 192 170, 320 120, 420 148 C 494 170, 516 250, 498 336 Q 488 290 470 262 Q 466 300 452 318 Q 446 262 422 232 Q 414 282 394 300 Q 392 246 372 214 Q 360 262 336 288 Q 334 240 316 218 Q 300 270 270 300 Q 272 262 262 246 Q 246 300 206 330 Z" fill={HAIR} {...O} strokeWidth={8} />
        <path d="M220 250 C 196 330, 196 420, 214 500 C 226 470, 232 400, 236 330 Z" fill={HAIR} {...O} strokeWidth={6} />
        <path d="M480 250 C 504 330, 504 420, 486 500 C 474 470, 468 400, 464 330 Z" fill={HAIR} {...O} strokeWidth={6} />
        <path d="M250 196 Q 300 166 362 168" stroke={HAIR_HI} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M384 172 Q 420 176 446 196" stroke={HAIR_HI} strokeWidth={10} fill="none" strokeLinecap="round" />
        <path d="M300 214 L 318 250 M 376 210 L 388 246" stroke={HAIR_SH} strokeWidth={5} strokeLinecap="round" />
        {/* pink scrunchie clip */}
        <path d="M466 196 q 20 -24 40 0 q -20 24 -40 0 Z" fill="#FF7BB8" {...O} strokeWidth={5} />
        {glow &&
          [[170, 200], [540, 300], [160, 520]].map(([x, y], i) => {
            const s = 0.6 + 0.4 * Math.sin(t * 7 + i * 2);
            return <path key={i} d={`M${x} ${y - 26 * s} L${x + 7 * s} ${y - 7 * s} L${x + 26 * s} ${y} L${x + 7 * s} ${y + 7 * s} L${x} ${y + 26 * s} L${x - 7 * s} ${y + 7 * s} L${x - 26 * s} ${y} L${x - 7 * s} ${y - 7 * s} Z`} fill="#FFFFFF" stroke={INK} strokeWidth={4} />;
          })}
      </g>
      {armEl(arms.L, 'L')}
      {armEl(arms.R, 'R')}
    </svg>
  );
};
