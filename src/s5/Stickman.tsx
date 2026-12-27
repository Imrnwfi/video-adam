// Stickman (Style 5) — our own 2D character: big round head, capsule body, stick legs.
// 400×820 box, feet at the bottom. Camping edition: tees/flannel/hoodie, caps, sitting, carrying,
// held props (box, marshmallow stick, guitar, ball, torch, product image), stink lines, flies, crown.
import React from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

const INK = '#141414';
export type SExpr = 'neutral' | 'happy' | 'smug' | 'shock' | 'angry' | 'sad' | 'think' | 'blank' | 'disgust' | 'laugh' | 'nervous';
type P = [number, number];
export const SHAND = {
  down: [[120, 520], [280, 520]],
  hips: [[118, 440], [282, 440]],
  wave: [[120, 520], [340, 190]],
  wave2: [[60, 190], [340, 190]],
  point: [[120, 520], [380, 330]],
  hold: [[120, 520], [285, 400]],
  holdBoth: [[150, 410], [250, 410]],
  cheeks: [[92, 215], [308, 215]],
  scratch: [[120, 520], [300, 70]],
  chin: [[120, 520], [215, 300]],
  cross: [[245, 390], [155, 390]],
  up: [[70, 150], [330, 150]],
  nose: [[120, 520], [205, 228]],
  nose2: [[180, 232], [222, 228]],
  sniff: [[120, 520], [240, 318]],
  carry: [[140, 330], [260, 330]],
  boxCarry: [[96, 330], [312, 330]],
  reach: [[120, 380], [330, 300]],
  marsh: [[150, 450], [300, 300]],
  guitar: [[52, 312], [262, 436]],
  belly: [[160, 470], [240, 470]],
  fan: [[120, 520], [300, 230]],
  spray: [[120, 520], [300, 250]],
  dig: [[150, 520], [260, 520]],
  torch: [[120, 520], [240, 290]],
  dab: [[120, 520], [262, 236]],
  dabBoth: [[142, 236], [262, 236]],
  phone: [[150, 420], [250, 330]],
  scold: [[118, 440], [350, 210]],
  pointDown: [[120, 520], [345, 600]],
  pitUp: [[120, 520], [300, 40]],
} satisfies Record<string, [P, P]>;
export type Hand = keyof typeof SHAND;
export type Pose = {t: number; h: Hand};
type Outfit = {body: string; pattern?: 'stripes' | 'armor' | 'plain' | 'check'; trim?: string; belt?: string; collar?: 'v' | 'round'};
export const OUTFITS: Record<string, Outfit> = {
  ronin: {body: '#3FBFA0', pattern: 'stripes', trim: '#2A8C74', belt: '#5A3A22', collar: 'v'},
  teeOrange: {body: '#F08A3C', pattern: 'plain', collar: 'round'},
  teeBlue: {body: '#4F86D9', pattern: 'plain', collar: 'round'},
  teeYellow: {body: '#F2C94C', pattern: 'plain', collar: 'round'},
  flannel: {body: '#C8433A', pattern: 'check', trim: '#7E241E', collar: 'v'},
  hoodie: {body: '#4E9C6E', pattern: 'stripes', trim: '#43875F', collar: 'round'},
  kurung: {body: '#9A63C4', pattern: 'plain', collar: 'round'},
  pyjama: {body: '#7FA8E0', pattern: 'stripes', trim: '#5E86C4', collar: 'v'},
  blouse: {body: '#E8909E', pattern: 'plain', collar: 'round'},
  sage: {body: '#79AC8A', pattern: 'plain', collar: 'round'},
  pjPink: {body: '#F4B6CA', pattern: 'stripes', trim: '#E596AE', collar: 'v'},
};
export type Hat = 'topknot' | 'band' | 'bald' | 'hair' | 'cap' | 'beanie' | 'curly' | 'hijab';
export type Holding = 'none' | 'box' | 'stick' | 'guitar' | 'ball' | 'torch' | 'logs' | 'pot' | 'product' | 'garlic' | 'honey' | 'toothpaste' | 'phone' | 'ladle' | 'ice' | 'shirt' | 'coffee' | 'tissue' | 'puff' | 'thumb' | 'razor' | 'razorBroken';

// pimple spots relative to the head centre [x, dy, r]
const ACNE: [number, number, number][] = [
  [140, 22, 8],
  [262, 30, 9],
  [176, -62, 7],
  [246, -70, 6],
  [122, 48, 6],
  [282, 4, 6],
  [214, 92, 6],
  [160, 84, 5],
  [232, -40, 5],
];
const S = {stroke: INK, strokeWidth: 9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};

export type StickProps = {
  w: number;
  expr?: SExpr;
  outfit?: keyof typeof OUTFITS;
  hat?: Hat;
  hatColor?: string;
  poses?: Pose[];
  look?: number;
  talk?: boolean;
  sweat?: boolean;
  wet?: number; // 0..1 sweat patches on the shirt
  blush?: boolean;
  walk?: number; // walk cycle speed (0 = still)
  jump?: number; // bounce height px
  flip?: boolean;
  seed?: number;
  sit?: boolean;
  tilt?: number; // head tilt deg
  holding?: Holding;
  product?: string; // staticFile path when holding="product"
  stink?: number; // 0..1 green stink lines
  flies?: boolean;
  crown?: number; // 0..1 pop
  shake?: number; // body shiver px
  acne?: number; // 0..1 pimples on the face
  pain?: number; // 0..1 red irritated cheeks
  dry?: number; // 0..1 cracked dry skin
  paste?: number; // 0..1 thick white toothpaste dabs
  honey?: number; // 0..1 golden honey smears
  garlic?: number; // 0..1 garlic pieces on pimples
  lean?: number; // whole-body bend in degrees (pivot at the feet), + = forward/right
  hopAt?: number; // one surprised jump starting at this time (s)
  sting?: number; // 0..1 red pain sparks bursting from the cheeks
  steam?: number; // 0..1 hot steam wisps rising from the face
  sheen?: number; // 0..1 oily shine glints on the face
  screen?: number; // 0..1 phone-screen glow on the face
  sparkle?: number; // 0..1 sparkles around the held product
  zit?: number; // 0..1 size of ONE big angry pimple
  zitGlow?: number; // 0..1 red pulsing glow around it ("lampu isyarat")
  zitAt?: 'cheek' | 'forehead' | 'nose';
  makeup?: number; // 0..1 foundation tone on the face
  crack?: number; // 0..1 cement-like cracks spreading over cheeks + sides of the nose
  cakey?: number; // 0..1 thick patchy blotches
  melt?: number; // 0..1 foundation melting into drips
  velvet?: number; // 0..1 soft-focus velvet glow (even, smooth skin)
  fur?: number; // 0..1 body hair length (armpits, arms, calves): 0.1 fine fuzz → 1 absurdly long strands
  furWind?: number; // 0..1 strands blow sideways (dramatic wind)
  bun?: number; // 0..1 armpit hair tied into a bun (visible when the arm is up)
  bird?: number; // 0..1 little bird perched on the head
  glowUp?: number; // 0..1 smooth glowing skin aura
  spread?: number; // 0..1 legs wide open (starfish)
  belly?: number; // 0..1 round pregnant belly
  girth?: number; // body width scale (1 = normal)
};

export const Stickman: React.FC<StickProps> = ({w, expr = 'neutral', outfit = 'teeOrange', hat = 'hair', hatColor = '#D83A2E', poses = [{t: 0, h: 'down'}], look = 0, talk, sweat, wet = 0, blush, walk = 0, jump = 0, flip, seed = 0, sit, tilt = 0, holding = 'none', product, stink = 0, flies, crown = 0, shake = 0, acne = 0, pain = 0, dry = 0, paste = 0, honey = 0, garlic = 0, lean = 0, hopAt, sting = 0, steam = 0, sheen = 0, screen = 0, sparkle = 0, zit = 0, zitGlow = 0, zitAt = 'cheek', makeup = 0, crack = 0, cakey = 0, melt = 0, velvet = 0, fur = 0, furWind = 0, bun = 0, bird = 0, glowUp = 0, spread = 0, belly = 0, girth = 1}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const o = OUTFITS[outfit];

  // pose blending (ease over 0.25s from the previous pose)
  let i = 0;
  for (let k = 0; k < poses.length; k++) if (t >= poses[k].t) i = k;
  const cur = SHAND[poses[i].h];
  const prev = SHAND[poses[Math.max(0, i - 1)].h];
  const kk = Math.min(1, Math.max(0, (t - poses[i].t) / 0.25));
  const e = kk * kk * (3 - 2 * kk);
  const mix = (a: readonly number[], b: readonly number[]): P => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
  const L = mix(prev[0], cur[0]);
  const R = mix(prev[1], cur[1]);
  const br = Math.sin(t * 2.2 + seed) * 4;
  const sw = Math.sin(t * 1.7 + seed) * 5;
  const wav = poses[i].h === 'wave' || poses[i].h === 'wave2' ? Math.sin(t * 9 + seed) * 14 : 0;
  const fan = poses[i].h === 'fan' ? Math.sin(t * 14) * 18 : 0;
  const sitD = sit ? 150 : 0;
  const shx = shake ? Math.sin(t * 50 + seed) * shake : 0;
  const hL: P = [L[0] + sw * 0.5, L[1] + br + sitD + (poses[i].h === 'wave2' ? -wav : 0)];
  const hR: P = [R[0] - sw * 0.5 + fan, R[1] + br + wav + sitD];

  const ph = t * walk * 7 + seed;
  const lx = walk ? Math.sin(ph) * 38 : 0;
  const lift = (a: number) => (walk ? Math.max(0, Math.sin(a)) * 18 : 0);
  const bob = (walk ? Math.abs(Math.sin(ph)) * 10 : 0) + (jump ? Math.abs(Math.sin(t * 7 + seed)) * jump : 0);

  const hu = hopAt !== undefined ? (t - hopAt) / 0.5 : -1;
  const hop = hu > 0 && hu < 1 ? Math.sin(hu * Math.PI) * 150 : 0;
  const blink = (t + seed * 0.7) % 3.3 < 0.12;
  const mouthOpen = talk ? (Math.sin(t * 22) + Math.sin(t * 13)) * 0.5 > 0 : false;
  const px = look * 10;
  const hy = 172 + br * 0.4 - bob + sitD; // head centre y
  const ey = hy - 4;

  const Eyes = () => {
    if (expr === 'shock')
      return (
        <>
          {[155, 245].map((x) => (
            <g key={x}>
              <circle cx={x} cy={ey} r={26} fill="#fff" {...S} strokeWidth={6} />
              <circle cx={x + px * 0.8} cy={ey + 2} r={9} fill={INK} />
            </g>
          ))}
        </>
      );
    if (expr === 'disgust')
      return (
        <>
          {[158, 242].map((x, k) => (
            <path key={x} d={`M${x - 18} ${ey + (k ? -6 : 6)} L${x + 18} ${ey} L${x - 18} ${ey + (k ? 6 : -6)}`} fill="none" {...S} strokeWidth={7} transform={k ? `translate(${2 * x} 0) scale(-1 1)` : undefined} />
          ))}
        </>
      );
    if (expr === 'blank')
      return (
        <>
          {[160, 240].map((x) => (
            <circle key={x} cx={x} cy={ey} r={5} fill={INK} />
          ))}
        </>
      );
    if (blink || expr === 'happy' || expr === 'laugh')
      return (
        <>
          {[158, 242].map((x) => (
            <path key={x} d={expr === 'happy' || expr === 'laugh' ? `M${x - 18} ${ey + 6} Q${x} ${ey - 16} ${x + 18} ${ey + 6}` : `M${x - 16} ${ey} L${x + 16} ${ey}`} fill="none" {...S} strokeWidth={7} />
          ))}
        </>
      );
    if (expr === 'smug')
      return (
        <>
          {[158, 242].map((x) => (
            <g key={x}>
              <path d={`M${x - 20} ${ey - 4} L${x + 18} ${ey - 4}`} {...S} strokeWidth={7} />
              <ellipse cx={x + px} cy={ey + 6} rx={7} ry={6} fill={INK} />
            </g>
          ))}
        </>
      );
    return (
      <>
        {[158, 242].map((x) => (
          <ellipse key={x} cx={x + px} cy={ey} rx={8} ry={11} fill={INK} />
        ))}
      </>
    );
  };
  const Brows = () => {
    const b = (x: number, d: number, tl: number) => <path key={x} d={`M${x - 22} ${ey - 30 + d + tl} L${x + 22} ${ey - 30 + d - tl}`} {...S} strokeWidth={7} />;
    if (expr === 'angry' || expr === 'disgust') return <>{[b(158, 6, -9), b(242, 6, 9)]}</>;
    if (expr === 'sad' || expr === 'nervous') return <>{[b(158, -2, 7), b(242, -2, -7)]}</>;
    if (expr === 'shock') return <>{[b(155, -18, 0), b(245, -18, 0)]}</>;
    if (expr === 'smug') return <>{[b(158, 2, 0), b(242, -8, 5)]}</>;
    if (expr === 'think') return <>{[b(158, 0, -4), b(242, -6, 4)]}</>;
    if (expr === 'blank') return null;
    return <>{[b(158, 0, 0), b(242, 0, 0)]}</>;
  };
  const Mouth = () => {
    const my = hy + 58;
    if (expr === 'shock') return <ellipse cx={200} cy={my + 4} rx={16} ry={mouthOpen ? 24 : 20} fill={INK} />;
    if (expr === 'laugh') return <path d={`M166 ${my - 10} Q200 ${my - 14} 234 ${my - 10} Q200 ${my + 40} 166 ${my - 10} Z`} fill="#7A1E1E" {...S} strokeWidth={6} />;
    if (expr === 'angry' || (expr === 'disgust' && mouthOpen))
      return (
        <g>
          <path d={`M168 ${my - 6} Q200 ${my - 16} 232 ${my - 6} L228 ${my + 20} Q200 ${my + 28} 172 ${my + 20} Z`} fill="#7A1E1E" {...S} strokeWidth={6} />
          <path d={`M172 ${my - 4} L228 ${my - 4} L224 ${my + 6} L176 ${my + 6} Z`} fill="#fff" />
        </g>
      );
    if (expr === 'disgust') return <path d={`M172 ${my} q10 -10 20 0 t20 0 t20 0`} fill="none" {...S} strokeWidth={7} />;
    if (expr === 'nervous') return <path d={`M170 ${my} q8 -8 15 0 t15 0 t15 0 t15 0`} fill="none" {...S} strokeWidth={6} />;
    if (mouthOpen) return <path d={`M176 ${my - 6} Q200 ${my - 8} 224 ${my - 6} Q200 ${my + 26} 176 ${my - 6} Z`} fill="#7A1E1E" {...S} strokeWidth={6} />;
    if (expr === 'happy') return <path d={`M170 ${my - 8} Q200 ${my + 26} 230 ${my - 8}`} fill="none" {...S} strokeWidth={7} />;
    if (expr === 'smug') return <path d={`M178 ${my} Q205 ${my + 10} 228 ${my - 10}`} fill="none" {...S} strokeWidth={7} />;
    if (expr === 'sad') return <path d={`M178 ${my + 8} Q200 ${my - 10} 222 ${my + 8}`} fill="none" {...S} strokeWidth={7} />;
    if (expr === 'blank') return <path d={`M190 ${my} L210 ${my}`} {...S} strokeWidth={6} />;
    return <path d={`M184 ${my} L216 ${my}`} {...S} strokeWidth={7} />;
  };
  const Hair = () => {
    const cap = `M90 ${hy - 43} A118 118 0 0 1 310 ${hy - 43}`;
    if (hat === 'topknot')
      return (
        <g>
          <path d={`${cap} Q262 ${hy - 70} 200 ${hy - 66} Q138 ${hy - 70} 90 ${hy - 43} Z`} fill={INK} />
          <rect x={184} y={hy - 156} width={32} height={44} rx={12} fill={INK} />
        </g>
      );
    if (hat === 'hair') return <path d={`M86 ${hy - 30} A118 118 0 0 1 314 ${hy - 30} Q300 ${hy - 70} 250 ${hy - 72} Q215 ${hy - 50} 180 ${hy - 76} Q120 ${hy - 70} 86 ${hy - 30} Z`} fill={INK} />;
    if (hat === 'curly')
      return (
        <g fill={INK}>
          {Array.from({length: 9}, (_, k) => {
            const a = Math.PI + (k / 8) * Math.PI;
            return <circle key={k} cx={200 + Math.cos(a) * 108} cy={hy - 10 + Math.sin(a) * 108} r={30} />;
          })}
        </g>
      );
    if (hat === 'cap')
      return (
        <g>
          <path d={`M86 ${hy - 36} A118 118 0 0 1 314 ${hy - 36} Z`} fill={hatColor} {...S} strokeWidth={7} />
          <path d={`M200 ${hy - 40} L360 ${hy - 46} Q372 ${hy - 30} 352 ${hy - 26} L200 ${hy - 30} Z`} fill={hatColor} {...S} strokeWidth={7} />
          <circle cx={200} cy={hy - 154} r={9} fill={hatColor} {...S} strokeWidth={5} />
        </g>
      );
    if (hat === 'beanie')
      return (
        <g>
          <path d={`M84 ${hy - 26} A118 118 0 0 1 316 ${hy - 26} Z`} fill={hatColor} {...S} strokeWidth={7} />
          <rect x={80} y={hy - 52} width={240} height={34} rx={14} fill={hatColor} {...S} strokeWidth={7} />
          <circle cx={200} cy={hy - 150} r={22} fill="#fff" {...S} strokeWidth={6} />
        </g>
      );
    if (hat === 'band')
      return (
        <g>
          <path d={`M84 ${hy - 50} Q200 ${hy - 92} 316 ${hy - 50} L316 ${hy - 26} Q200 ${hy - 66} 84 ${hy - 26} Z`} fill="#fff" {...S} strokeWidth={6} />
          <circle cx={200} cy={hy - 62} r={11} fill="#D83A2E" />
        </g>
      );
    return null;
  };
  const pat = () => {
    if (o.pattern === 'stripes') return Array.from({length: 7}, (_, k) => <line key={k} x1={148 + k * 17} y1={280} x2={148 + k * 17} y2={560} stroke={o.trim} strokeWidth={5} />);
    if (o.pattern === 'check')
      return Array.from({length: 7}, (_, k) => (
        <g key={k}>
          <line x1={130} y1={290 + k * 42} x2={270} y2={290 + k * 42} stroke={o.trim} strokeWidth={8} opacity={0.7} />
          <line x1={140 + k * 24} y1={265} x2={140 + k * 24} y2={575} stroke={o.trim} strokeWidth={8} opacity={0.7} />
        </g>
      ));
    return null;
  };
  const arm = (sx: number, sy: number, h: P, side: 1 | -1) => {
    const mx = (sx + h[0]) / 2 + side * 30;
    const my = (sy + h[1]) / 2 + 10;
    return (
      <g>
        <path d={`M${sx} ${sy} Q${mx} ${my} ${h[0]} ${h[1]}`} fill="none" {...S} strokeWidth={10} />
        <circle cx={h[0]} cy={h[1]} r={11} fill={INK} />
      </g>
    );
  };
  const shY = 320 - bob + sitD;
  const by = -bob + sitD;
  const HAIR = '#3B2A20';
  // hair strands along a quadratic curve (a0 → ctrl → a1); side alternates; length grows with fur, sways in wind
  const strands = (a0: P, c: P, a1: P, n: number, key: string, scale = 1) => {
    if (fur <= 0) return null;
    const L = (4 + fur * fur * 120) * scale;
    const out: React.ReactNode[] = [];
    for (let k = 0; k < n; k++) {
      const u = 0.12 + (0.84 * (k + 0.5)) / n;
      const x = (1 - u) * (1 - u) * a0[0] + 2 * u * (1 - u) * c[0] + u * u * a1[0];
      const y = (1 - u) * (1 - u) * a0[1] + 2 * u * (1 - u) * c[1] + u * u * a1[1];
      const dx = 2 * (1 - u) * (c[0] - a0[0]) + 2 * u * (a1[0] - c[0]);
      const dy = 2 * (1 - u) * (c[1] - a0[1]) + 2 * u * (a1[1] - c[1]);
      const dl = Math.hypot(dx, dy) || 1;
      const side = k % 2 ? 1 : -1;
      let nx = (-dy / dl) * side,
        ny = (dx / dl) * side;
      const l = L * (0.7 + ((k * 37 + seed * 11) % 10) / 22);
      const wv = Math.sin(t * 6 + k * 1.7 + seed) * (fur > 0.6 ? 0.35 : 0.08) + furWind * (0.9 + 0.25 * Math.sin(t * 9 + k));
      // wind pushes strands towards +x (screen right)
      nx = nx * (1 - furWind * 0.7) + furWind * 0.9;
      ny = ny * (1 - furWind * 0.5) + furWind * 0.15;
      const ex = x + nx * l,
        ey = y + ny * l;
      const cx2 = x + nx * l * 0.5 - ny * l * 0.25 * wv,
        cy2 = y + ny * l * 0.5 + nx * l * 0.25 * wv;
      out.push(<path key={key + k} d={`M${x} ${y} Q${cx2} ${cy2} ${ex} ${ey}`} fill="none" stroke={HAIR} strokeWidth={fur > 0.5 ? 3.6 : 2.6} strokeLinecap="round" />);
    }
    return <g>{out}</g>;
  };
  const armCtl = (sx: number, sy: number, h: P, side: 1 | -1): P => [(sx + h[0]) / 2 + side * 30, (sy + h[1]) / 2 + 10];
  // armpit tuft (or bun) at the shoulder joint, pointing away from the body
  const pit = (sx: number, side: 1 | -1, h: P) => {
    if (fur <= 0 && bun <= 0) return null;
    const up = h[1] < shY + 40; // arm raised → armpit shows
    const vis = up ? 1 : 0.45;
    const x0 = sx + side * 2,
      y0 = shY + 18;
    const L = (6 + fur * fur * 110) * vis;
    const tuft = Array.from({length: 9}, (_, k) => {
      const a = (side > 0 ? -0.2 : Math.PI + 0.2) + (k - 4) * 0.16 * side;
      const wv = Math.sin(t * 7 + k) * 0.12 * fur + furWind * 0.8;
      const l = L * (0.75 + (k % 3) * 0.15);
      const ex = x0 + Math.cos(a + wv * side) * l + furWind * l * 0.6,
        ey = y0 + Math.sin(a) * l * 0.4 + l * 0.55;
      return <path key={k} d={`M${x0} ${y0} Q${x0 + Math.cos(a) * l * 0.5} ${y0 + l * 0.1} ${ex} ${ey}`} fill="none" stroke={HAIR} strokeWidth={3.4} strokeLinecap="round" />;
    });
    return (
      <g>
        {bun < 1 && fur > 0 && <g opacity={1 - bun}>{tuft}</g>}
        {bun > 0 && up && (
          <g transform={`translate(${x0 + side * 34} ${y0 - 6}) scale(${bun})`}>
            <path d={`M${-side * 30} 10 Q${-side * 10} -6 0 0`} stroke={HAIR} strokeWidth={14} fill="none" strokeLinecap="round" />
            <circle cx={0} cy={0} r={32} fill={HAIR} stroke={INK} strokeWidth={5} />
            {[0, 1, 2, 3].map((k) => (
              <path key={k} d={`M${-26 + k * 4} ${-14 + k * 9} Q0 ${-26 + k * 9} ${26 - k * 4} ${-14 + k * 9}`} fill="none" stroke="#5A4232" strokeWidth={4} strokeLinecap="round" />
            ))}
            <path d="M-12 -30 L0 -22 L12 -30 L12 -18 L0 -22 L-12 -18 Z" fill="#E8457A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          </g>
        )}
      </g>
    );
  };

  const held = () => {
    if (holding === 'box')
      return (
        <g transform={`translate(0 ${by})`}>
          {/* cardboard box held out in front, hands on its sides */}
          <path d="M92 262 L308 262 L308 410 L92 410 Z" fill="#B57B45" {...S} strokeWidth={7} />
          <path d="M92 262 L120 238 L336 238 L308 262 Z" fill="#CF9A62" {...S} strokeWidth={7} strokeLinejoin="round" />
          <path d="M308 262 L336 238 L336 386 L308 410 Z" fill="#8F5C2E" {...S} strokeWidth={7} strokeLinejoin="round" />
          <path d="M200 238 L228 238 L200 262 L172 262 Z" fill="#E8D7A8" />
          <rect x={186} y={262} width={28} height={56} fill="#E8D7A8" />
          <path d="M120 360 l16 -20 l16 20 M136 340 v34 M164 360 l16 -20 l16 20 M180 340 v34" fill="none" stroke="#5A3A1C" strokeWidth={5} strokeLinecap="round" />
          <circle cx={96} cy={330} r={13} fill={INK} />
          <circle cx={312} cy={330} r={13} fill={INK} />
        </g>
      );
    if (holding === 'logs')
      return (
        <g transform={`translate(0 ${by})`}>
          {[0, 1, 2].map((k) => (
            <g key={k}>
              <rect x={110} y={300 + k * 34} width={180} height={30} rx={14} fill="#8A5A34" {...S} strokeWidth={6} />
              <circle cx={115} cy={315 + k * 34} r={12} fill="#D9A86A" {...S} strokeWidth={5} />
            </g>
          ))}
        </g>
      );
    if (holding === 'pot')
      return (
        <g transform={`translate(0 ${by})`}>
          <path d="M120 330 L280 330 L268 420 Q200 440 132 420 Z" fill="#8C939C" {...S} strokeWidth={7} />
          <rect x={112} y={318} width={176} height={18} rx={8} fill="#A9B0B8" {...S} strokeWidth={6} />
        </g>
      );
    if (holding === 'stick')
      return (
        <g>
          <path d={`M${hR[0]} ${hR[1]} L${hR[0] + 80} ${hR[1] - 150}`} stroke="#7A5230" strokeWidth={8} strokeLinecap="round" />
          <rect x={hR[0] + 66} y={hR[1] - 186} width={34} height={40} rx={12} fill="#FFF3E6" stroke={INK} strokeWidth={5} transform={`rotate(28 ${hR[0] + 83} ${hR[1] - 166})`} />
        </g>
      );
    if (holding === 'guitar')
      return (
        <g transform={`translate(0 ${by})`}>
          <g transform="translate(240 450) rotate(-52)">
            {/* neck, headstock, pegs */}
            <rect x={-12} y={-330} width={24} height={250} rx={4} fill="#6A4226" {...S} strokeWidth={5} />
            {Array.from({length: 9}, (_, k) => (
              <line key={k} x1={-11} x2={11} y1={-110 - k * 24} y2={-110 - k * 24} stroke="#C9B48A" strokeWidth={2.5} />
            ))}
            <path d="M-16 -330 L-20 -392 Q0 -404 20 -392 L16 -330 Z" fill="#3E2614" {...S} strokeWidth={5} />
            {[-352, -368, -384].map((y) => (
              <g key={y}>
                <circle cx={-27} cy={y} r={6} fill="#D9D2C2" {...S} strokeWidth={3} />
                <circle cx={27} cy={y} r={6} fill="#D9D2C2" {...S} strokeWidth={3} />
              </g>
            ))}
            {/* body: figure-eight acoustic */}
            <path d="M0 -100 C46 -100 58 -68 48 -44 C42 -30 92 -14 92 38 C92 98 48 118 0 118 C-48 118 -92 98 -92 38 C-92 -14 -42 -30 -48 -44 C-58 -68 -46 -100 0 -100 Z" fill="#C97C34" {...S} strokeWidth={7} />
            <path d="M0 -84 C34 -84 42 -62 34 -42 C30 -28 74 -12 74 36 C74 86 40 102 0 102 C-40 102 -74 86 -74 36 C-74 -12 -30 -28 -34 -42 C-42 -62 -34 -84 0 -84 Z" fill="#E9A85A" />
            <ellipse cx={-22} cy={44} rx={30} ry={40} fill="#F6C98A" opacity={0.55} />
            {/* sound hole + rosette, pickguard, bridge */}
            <path d="M14 -8 Q46 4 40 34 Q24 30 18 14 Z" fill="#5A3218" opacity={0.85} />
            <circle cx={0} cy={-14} r={30} fill="none" stroke="#7A4A22" strokeWidth={6} />
            <circle cx={0} cy={-14} r={22} fill="#24150C" />
            <rect x={-30} y={60} width={60} height={14} rx={5} fill="#3E2614" {...S} strokeWidth={4} />
            {/* strings */}
            {[-7.5, -4.5, -1.5, 1.5, 4.5, 7.5].map((x) => (
              <line key={x} x1={x * 1.6} y1={66} x2={x} y2={-336} stroke="#F2EEE4" strokeWidth={1.6} />
            ))}
          </g>
          <circle cx={hL[0]} cy={hL[1]} r={12} fill={INK} />
        </g>
      );
    if (holding === 'ball')
      return (
        <g>
          <circle cx={hR[0] + 10} cy={hR[1] - 30} r={40} fill="#fff" {...S} strokeWidth={6} />
          <path d={`M${hR[0] + 10} ${hR[1] - 44} l12 9 -5 14 -14 0 -5 -14 Z`} fill={INK} />
        </g>
      );
    if (holding === 'garlic')
      return (
        <g transform={`translate(${hR[0] + 6} ${hR[1] - 38})`}>
          <path d="M0 -40 Q4 -30 6 -22 Q40 -16 38 14 Q34 40 0 42 Q-34 40 -38 14 Q-40 -16 -6 -22 Q-4 -30 0 -40 Z" fill="#F6F0DC" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M0 -20 Q-14 10 -4 40 M0 -20 Q14 10 6 40 M-6 -20 Q-30 6 -22 34 M6 -20 Q30 6 22 34" fill="none" stroke="#D8CDA8" strokeWidth={4} />
          <path d="M-16 40 l-4 8 M0 42 l0 9 M16 40 l4 8" stroke="#B9A878" strokeWidth={3} />
        </g>
      );
    if (holding === 'honey')
      return (
        <g transform={`translate(${hR[0]} ${hR[1] - 60})`}>
          <rect x={-42} y={-50} width={84} height={100} rx={18} fill="#F2A81E" stroke={INK} strokeWidth={6} />
          <rect x={-36} y={-44} width={20} height={80} rx={8} fill="#FFD06A" opacity={0.7} />
          <rect x={-46} y={-70} width={92} height={24} rx={8} fill="#E8C060" stroke={INK} strokeWidth={6} />
          <rect x={-30} y={-12} width={60} height={30} rx={4} fill="#F6E7B8" stroke={INK} strokeWidth={3} />
          <text x={0} y={9} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight={900} fontSize={17} fill="#7A4A10">MADU</text>
        </g>
      );
    if (holding === 'toothpaste')
      return (
        <g transform={`translate(${hR[0]} ${hR[1] - 20}) rotate(-60)`}>
          <path d="M-70 -22 L40 -18 L40 18 L-70 22 Q-76 0 -70 -22 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <rect x={-40} y={-18} width={50} height={36} fill="#3C7DD9" />
          <path d="M-30 -6 Q-15 -14 0 -6 Q-15 2 -30 -6 Z M-30 8 Q-15 0 0 8" fill="none" stroke="#fff" strokeWidth={3} />
          <rect x={40} y={-13} width={26} height={26} rx={5} fill="#E85D4A" stroke={INK} strokeWidth={5} />
        </g>
      );
    if (holding === 'phone')
      return (
        <g transform={`translate(${hR[0] - 18} ${hR[1] - 100}) rotate(-8)`}>
          <rect x={-46} y={-80} width={92} height={170} rx={16} fill="#1E1E24" stroke={INK} strokeWidth={6} />
          <rect x={-38} y={-68} width={76} height={146} rx={8} fill="#2A3A5A" />
          <circle cx={0} cy={-14} r={22} fill="#FBF8F2" />
          <circle cx={-8} cy={-18} r={3} fill={INK} />
          <circle cx={8} cy={-18} r={3} fill={INK} />
          <ellipse cx={0} cy={-6} rx={9} ry={5} fill="#FFFFFF" stroke="#C9D2DA" strokeWidth={2} />
          <path d="M-4 30 L10 40 L-4 50 Z" fill="#FFFFFF" />
          <path d="M26 34 q4 -6 8 0 q4 -6 8 0 q-8 10 -8 10 q0 0 -8 -10 Z" fill="#E8463A" transform="translate(-8 0)" />
          <rect x={-30} y={62} width={44} height={5} rx={2} fill="#FFFFFF" opacity={0.7} />
        </g>
      );
    if (holding === 'ice')
      return (
        <g transform={`translate(${hR[0]} ${hR[1] - 30})`}>
          <path d="M-52 -30 Q-60 -62 -20 -58 Q0 -76 24 -58 Q62 -64 54 -26 Q70 6 44 30 Q20 52 -10 40 Q-50 48 -56 14 Q-74 -6 -52 -30 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M-30 -30 Q-10 -10 -26 14 M14 -40 Q30 -14 18 18" fill="none" stroke="#D8DEE4" strokeWidth={4} />
          <rect x={-22} y={-74} width={30} height={30} rx={5} fill="#BFE6FF" stroke="#5B9BD5" strokeWidth={4} transform="rotate(-14)" />
          <rect x={10} y={-70} width={26} height={26} rx={5} fill="#D8F1FF" stroke="#5B9BD5" strokeWidth={4} transform="rotate(12)" />
          {[0, 1, 2, 3].map((k) => (
            <path key={k} d={`M${-40 + k * 26} ${-92 - (k % 2) * 12} l4 8 l8 4 l-8 4 l-4 8 l-4 -8 l-8 -4 l8 -4 Z`} fill="#E6F7FF" opacity={0.5 + 0.5 * Math.sin(t * 6 + k)} />
          ))}
        </g>
      );
    if (holding === 'thumb')
      return (
        <g transform={`translate(${hR[0]} ${hR[1]})`}>
          <rect x={-20} y={-14} width={40} height={34} rx={12} fill={INK} />
          <rect x={-9} y={-46} width={17} height={38} rx={8} fill={INK} />
          {[0, 1, 2].map((k) => (
            <path key={k} d={`M${28 + k * 4} ${-40 - k * 16} l14 -8`} stroke="#F4C430" strokeWidth={6} strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(t * 8 + k)} />
          ))}
        </g>
      );
    if (holding === 'tissue')
      return (
        <g transform={`translate(${hR[0]} ${hR[1] - 20}) rotate(${Math.sin(t * 5) * 6})`}>
          <path d="M-40 -36 Q-10 -52 34 -40 Q48 -6 40 30 Q6 44 -36 34 Q-52 0 -40 -36 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M-24 -30 Q-12 0 -22 26 M10 -36 Q22 -4 14 28" fill="none" stroke="#D8DEE4" strokeWidth={3.5} />
        </g>
      );
    if (holding === 'puff')
      return (
        <g transform={`translate(${hR[0]} ${hR[1] - 18})`}>
          <ellipse cx={0} cy={0} rx={38} ry={30} fill="#F1D3B4" stroke={INK} strokeWidth={5} />
          <ellipse cx={-8} cy={-8} rx={16} ry={9} fill="#FFF0E0" opacity={0.8} />
          <path d="M-26 -22 Q0 -40 26 -22" fill="none" stroke="#E07A8E" strokeWidth={8} strokeLinecap="round" />
          {[0, 1, 2, 3, 4, 5].map((k) => {
            const u = (t * 1.6 + k / 6) % 1;
            return <circle key={k} cx={-30 + k * 12 + Math.sin(k + t) * 8} cy={-30 - u * 70} r={6 + u * 10} fill="#F4E2CC" opacity={0.55 * (1 - u)} />;
          })}
        </g>
      );
    if (holding === 'shirt')
      return (
        <g transform={`translate(${hR[0]} ${hR[1] - 6})`}>
          <path d="M0 0 q0 -22 16 -22 q14 0 14 14" fill="none" stroke="#8A8F96" strokeWidth={6} />
          <path d="M-70 40 L0 14 L70 40" fill="none" stroke="#8A8F96" strokeWidth={6} />
          <path d="M-62 40 L-26 26 L0 44 L26 26 L62 40 L84 92 L58 102 L52 80 L52 200 L-52 200 L-52 80 L-58 102 L-84 92 Z" fill="#F4F7FB" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M-26 26 L0 64 L26 26" fill="#DDE6F0" stroke={INK} strokeWidth={4} />
          <path d="M0 64 L0 196" stroke="#C9D2DA" strokeWidth={4} />
          {[90, 120, 150, 180].map((y) => (
            <circle key={y} cx={0} cy={y} r={4} fill="#8A8F96" />
          ))}
          <path d="M-8 64 L8 64 L12 150 L0 168 L-12 150 Z" fill="#2F4E8C" stroke={INK} strokeWidth={4} />
        </g>
      );
    if (holding === 'coffee')
      return (
        <g transform={`translate(${hR[0] + 10} ${hR[1] - 40})`}>
          <path d="M-34 -30 L34 -30 L28 34 Q0 44 -28 34 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M34 -16 Q58 -14 54 6 Q50 22 30 20" fill="none" stroke={INK} strokeWidth={6} />
          <ellipse cx={0} cy={-30} rx={34} ry={8} fill="#6B3E1E" stroke={INK} strokeWidth={5} />
          <rect x={-30} y={-6} width={58} height={14} fill="#E8A85A" />
          {[0, 1].map((k) => (
            <path key={k} d={`M${-10 + k * 20} -44 q-10 -14 0 -28 q10 -14 0 -28`} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.6 + 0.3 * Math.sin(t * 3 + k)} />
          ))}
        </g>
      );
    if (holding === 'razor' || holding === 'razorBroken') {
      const br = holding === 'razorBroken';
      const fall = br ? 1 : 0;
      return (
        <g transform={`translate(${hR[0]} ${hR[1]}) rotate(-30)`}>
          <rect x={-8} y={-150} width={16} height={170} rx={7} fill="#3C7DD9" stroke={INK} strokeWidth={5} />
          <rect x={-8} y={-60} width={16} height={40} fill="#2A5DAA" />
          {!br && (
            <g>
              <rect x={-38} y={-178} width={76} height={30} rx={8} fill="#E9EEF2" stroke={INK} strokeWidth={5} />
              <path d="M-32 -170 L32 -170 M-32 -162 L32 -162 M-32 -154 L32 -154" stroke="#8A96A0" strokeWidth={3} />
            </g>
          )}
          {br && (
            <g>
              <path d="M-8 -150 L-3 -160 L2 -150 L6 -158 L8 -150" fill="none" stroke={INK} strokeWidth={4} />
              <g transform={`translate(${40 + fall * 20} ${-200 + fall * 30}) rotate(${50 + fall * 40})`}>
                <rect x={-38} y={-15} width={76} height={30} rx={8} fill="#E9EEF2" stroke={INK} strokeWidth={5} />
                <path d="M-30 -6 L30 -6 M-30 2 L30 2" stroke="#8A96A0" strokeWidth={3} />
              </g>
            </g>
          )}
        </g>
      );
    }
    if (holding === 'ladle')
      return (
        <g transform={`translate(${hR[0]} ${hR[1]}) rotate(20)`}>
          <rect x={-7} y={-170} width={14} height={180} rx={6} fill="#B98A5C" stroke={INK} strokeWidth={5} />
          <ellipse cx={0} cy={-190} rx={36} ry={28} fill="#C99A6C" stroke={INK} strokeWidth={6} />
        </g>
      );
    if (holding === 'torch')
      return (
        <g>
          <path d={`M${hR[0]} ${hR[1]} L${hR[0] - 70} ${hR[1] - 300} L${hR[0] + 70} ${hR[1] - 300} Z`} fill="rgba(255,240,180,0.35)" />
          <rect x={hR[0] - 14} y={hR[1] - 40} width={28} height={60} rx={6} fill="#333" {...S} strokeWidth={5} />
        </g>
      );
    return null;
  };

  return (
    <svg width={w} height={w * 2.05} viewBox="0 0 400 820" style={{overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}}>
      {/* stink lines (behind) */}
      {stink > 0 &&
        Array.from({length: 6}, (_, k) => {
          const x = 70 + k * 52;
          const y0 = 560 - ((t * 60 + k * 70) % 260);
          return <path key={k} d={`M${x} ${y0} q-18 -30 0 -60 q18 -30 0 -60`} fill="none" stroke="#8BC34A" strokeWidth={10} strokeLinecap="round" opacity={0.75 * stink * Math.min(1, (y0 - 200) / 120)} />;
        })}
      <g transform={`translate(${shx} ${-hop}) rotate(${lean} 200 800)`}>
        {/* legs */}
        {sit ? (
          <>
            <path d={`M178 ${560 + by} L132 ${700 + by * 0} L142 800`} {...S} strokeWidth={10} fill="none" />
            <path d={`M222 ${560 + by} L268 700 L258 800`} {...S} strokeWidth={10} fill="none" />
            <ellipse cx={136} cy={804} rx={20} ry={9} fill={INK} />
            <ellipse cx={264} cy={804} rx={20} ry={9} fill={INK} />
          </>
        ) : (
          <>
            <path d={`M${200 - 22 * girth} ${560 + by} L${172 + lx - spread * 150} ${800 - lift(ph) - (jump ? bob : 0) - spread * 70}`} {...S} strokeWidth={10} fill="none" />
            <path d={`M${200 + 22 * girth} ${560 + by} L${228 - lx + spread * 150} ${800 - lift(ph + Math.PI) - (jump ? bob : 0) - spread * 70}`} {...S} strokeWidth={10} fill="none" />
            <ellipse cx={164 + lx - spread * 150} cy={804 - lift(ph) - (jump ? bob : 0) - spread * 70} rx={20} ry={9} fill={INK} />
            <ellipse cx={236 - lx + spread * 150} cy={804 - lift(ph + Math.PI) - (jump ? bob : 0) - spread * 70} rx={20} ry={9} fill={INK} />
          </>
        )}
        {!sit && fur > 0 && (
          <>
            {strands([178, 600 + by], [176, 700], [172 + lx, 790 - lift(ph)], fur > 0.6 ? 12 : 9, 'lg', 1)}
            {strands([222, 600 + by], [224, 700], [228 - lx, 790 - lift(ph + Math.PI)], fur > 0.6 ? 12 : 9, 'rg', 1)}
          </>
        )}
        {hL[1] >= 300 && arm(140, shY, hL, -1)}
        {hL[1] >= 300 && strands([140, shY], armCtl(140, shY, hL, -1), hL, 7, 'la', 0.7)}
        {/* body */}
        <g transform={`translate(0 ${by}) translate(200 0) scale(${girth} 1) translate(-200 0)`}>
          <clipPath id={`bc${seed}`}>
            <rect x={130} y={265} width={140} height={310} rx={66} />
          </clipPath>
          <rect x={130} y={265} width={140} height={310} rx={66} fill={o.body} />
          <g clipPath={`url(#bc${seed})`}>
            {pat()}
            {o.collar === 'v' ? <path d="M150 265 L200 340 L250 265" fill="none" stroke="#F4EEDD" strokeWidth={12} /> : <path d="M160 266 Q200 300 240 266" fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth={8} />}
            {o.belt && <rect x={130} y={455} width={140} height={22} fill={o.belt} />}
            <defs>
              <linearGradient id={`bs${seed}`} x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#fff" stopOpacity={0.16} />
                <stop offset="0.45" stopColor="#fff" stopOpacity={0} />
                <stop offset="1" stopColor="#000" stopOpacity={0.3} />
              </linearGradient>
            </defs>
            <rect x={130} y={265} width={140} height={310} fill={`url(#bs${seed})`} />
            {wet > 0 && (
              <g fill="rgba(40,30,10,0.28)" opacity={wet}>
                <ellipse cx={142} cy={340} rx={30} ry={46} />
                <ellipse cx={258} cy={340} rx={30} ry={46} />
                <path d="M170 275 Q200 330 230 275 Q240 380 200 400 Q160 380 170 275 Z" />
              </g>
            )}
          </g>
          <rect x={130} y={265} width={140} height={310} rx={66} fill="none" {...S} strokeWidth={8} />
        </g>
        {belly > 0 && (
          <g transform={`translate(0 ${by})`}>
            <circle cx={200} cy={470} r={88 * belly} fill={o.body} {...S} strokeWidth={8} />
            <circle cx={200} cy={470} r={88 * belly} fill={`url(#bs${seed})`} />
            <ellipse cx={176} cy={440} rx={26 * belly} ry={16 * belly} fill="#FFFFFF" opacity={0.35} />
            {poses[i].h === 'belly' && (
              <>
                <path d={`M140 ${shY - by} Q 110 400 ${200 - 70 * belly} 480`} {...S} strokeWidth={9} fill="none" />
                <path d={`M260 ${shY - by} Q 290 400 ${200 + 70 * belly} 480`} {...S} strokeWidth={9} fill="none" />
                <circle cx={200 - 70 * belly} cy={480} r={12} fill={INK} />
                <circle cx={200 + 70 * belly} cy={480} r={12} fill={INK} />
              </>
            )}
          </g>
        )}
        {(holding === 'logs' || holding === 'pot' || holding === 'guitar') && held()}
        {/* head */}
        <g transform={`rotate(${tilt} 200 ${hy + 80})`}>
          <defs>
            <radialGradient id="zitGlow">
              <stop offset="0" stopColor="#FF3A20" stopOpacity={0.9} />
              <stop offset="1" stopColor="#FF3A20" stopOpacity={0} />
            </radialGradient>
            <radialGradient id={`hs${seed}`} cx="0.38" cy="0.32" r="0.75">
              <stop offset="0.45" stopColor="#000" stopOpacity={0} />
              <stop offset="1" stopColor="#5A3E2A" stopOpacity={0.3} />
            </radialGradient>
            <radialGradient id={`hl${seed}`} cx="0.36" cy="0.28" r="0.32">
              <stop offset="0" stopColor="#fff" stopOpacity={0.8} />
              <stop offset="1" stopColor="#fff" stopOpacity={0} />
            </radialGradient>
          </defs>
          {hat === 'hijab' ? (
            <>
              <path d={`M200 ${hy - 128} C${300} ${hy - 128} ${334} ${hy - 40} ${326} ${hy + 40} C${320} ${hy + 120} ${300} ${hy + 170} ${296} ${hy + 200} L104 ${hy + 200} C${100} ${hy + 170} ${80} ${hy + 120} ${74} ${hy + 40} C${66} ${hy - 40} ${100} ${hy - 128} 200 ${hy - 128} Z`} fill={hatColor} {...S} strokeWidth={9} />
              <path d={`M200 ${hy - 120} C280 ${hy - 120} 300 ${hy - 60} 300 ${hy - 20}`} fill="none" stroke="#fff" strokeOpacity={0.25} strokeWidth={10} />
              <ellipse cx={200} cy={hy + 14} rx={92} ry={100} fill="#FBF8F2" />
              <ellipse cx={200} cy={hy + 14} rx={92} ry={100} fill={`url(#hs${seed})`} />
              <ellipse cx={200} cy={hy + 14} rx={92} ry={100} fill="none" {...S} strokeWidth={7} />
            </>
          ) : (
            <>
              <circle cx={200} cy={hy} r={118} fill="#FBF8F2" />
              <circle cx={200} cy={hy} r={118} fill={`url(#hs${seed})`} />
              <circle cx={200} cy={hy} r={118} fill={`url(#hl${seed})`} />
              <circle cx={200} cy={hy} r={118} fill="none" {...S} strokeWidth={9} />
            </>
          )}
          {(makeup > 0 || crack > 0 || cakey > 0 || melt > 0 || velvet > 0) &&
            (() => {
              const fc = hat === 'hijab' ? {cx: 200, cy: hy + 14, rx: 92, ry: 100} : {cx: 200, cy: hy, rx: 118, ry: 118};
              const cid = `face${seed}`;
              const L = (x: number) => x;
              const R = (x: number) => 400 - x;
              const net = (m: (x: number) => number) =>
                `M${m(140)} ${hy + 40} L${m(118)} ${hy + 26} L${m(104)} ${hy + 31} M${m(140)} ${hy + 40} L${m(128)} ${hy + 62} L${m(112)} ${hy + 70} M${m(140)} ${hy + 40} L${m(160)} ${hy + 30} L${m(170)} ${hy + 14} M${m(140)} ${hy + 40} L${m(158)} ${hy + 58} L${m(168)} ${hy + 78} M${m(118)} ${hy + 26} L${m(114)} ${hy + 8} M${m(128)} ${hy + 62} L${m(142)} ${hy + 84} M${m(186)} ${hy - 2} L${m(180)} ${hy + 18} L${m(186)} ${hy + 36} L${m(178)} ${hy + 50} M${m(160)} ${hy + 30} L${m(176)} ${hy + 40}`;
              const blot: [number, number, number, number][] = [
                [140, 44, 34, 24],
                [262, 44, 34, 24],
                [200, 92, 26, 14],
                [176, -56, 30, 16],
                [232, -50, 24, 14],
                [200, 24, 14, 22],
              ];
              const drips: [number, number, number][] = [
                [132, 52, 1],
                [270, 50, 0.8],
                [168, -40, 0.6],
                [238, -36, 0.9],
                [212, 66, 0.7],
              ];
              return (
                <g>
                  <clipPath id={cid}>
                    <ellipse {...fc} />
                  </clipPath>
                  <g clipPath={`url(#${cid})`}>
                    {makeup > 0 && <ellipse {...fc} fill="#EDCDA8" opacity={0.42 * makeup} />}
                    {velvet > 0 && (
                      <>
                        <defs>
                          <radialGradient id={`vel${seed}`} cx="0.42" cy="0.4" r="0.7">
                            <stop offset="0" stopColor="#FFF8EE" stopOpacity={0.75} />
                            <stop offset="0.6" stopColor="#F6E0C6" stopOpacity={0.25} />
                            <stop offset="1" stopColor="#F6E0C6" stopOpacity={0} />
                          </radialGradient>
                        </defs>
                        <ellipse {...fc} fill={`url(#vel${seed})`} opacity={velvet} />
                      </>
                    )}
                    {cakey > 0 &&
                      blot.map(([x, y, rx, ry], k) => (
                        <g key={k} opacity={Math.min(1, cakey * 1.4 - k * 0.08)}>
                          <path d={`M${x - rx} ${hy + y} Q${x - rx * 0.8} ${hy + y - ry * 1.1} ${x} ${hy + y - ry} Q${x + rx * 1.1} ${hy + y - ry * 0.9} ${x + rx} ${hy + y + 2} Q${x + rx * 0.7} ${hy + y + ry * 1.1} ${x - 2} ${hy + y + ry} Q${x - rx * 1.05} ${hy + y + ry * 0.8} ${x - rx} ${hy + y} Z`} fill="#E0B88E" stroke="#C49670" strokeWidth={2.5} />
                          {[0, 1, 2, 3, 4].map((d) => (
                            <circle key={d} cx={x - rx * 0.6 + ((d * 29 + k * 13) % (rx * 1.2))} cy={hy + y - ry * 0.5 + ((d * 17 + k * 7) % ry)} r={2.2} fill="#C9A07A" />
                          ))}
                        </g>
                      ))}
                    {melt > 0 &&
                      drips.map(([x, y, sp], k) => {
                        const len = 6 + melt * sp * 60;
                        return (
                          <g key={k} opacity={Math.min(1, melt * 2)}>
                            <path d={`M${x - 7} ${hy + y} L${x - 4} ${hy + y + len} Q${x} ${hy + y + len + 10} ${x + 4} ${hy + y + len} L${x + 7} ${hy + y} Z`} fill="#D9AE84" />
                            <ellipse cx={x - 1.5} cy={hy + y + len - 2} rx={2} ry={3.5} fill="#FFF4E0" opacity={0.8} />
                          </g>
                        );
                      })}
                    {crack > 0 && (
                      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                        {[L, R].map((m, k) => (
                          <g key={k}>
                            <path d={net(m)} stroke="#F7E6D0" strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - crack} transform="translate(1.6 1.6)" />
                            <path d={net(m)} stroke="#6E5240" strokeWidth={3.6} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - crack} />
                          </g>
                        ))}
                        {crack > 0.6 &&
                          [0, 1, 2, 3, 4, 5].map((k) => {
                            const u = ((t * 0.6 + k / 6) % 1) * ((crack - 0.6) / 0.4);
                            const x = (k % 2 ? 262 : 140) + ((k * 13) % 30) - 15;
                            return <path key={k} d={`M${x} ${hy + 50 + u * 160} l7 -3 l3 6 l-6 4 Z`} fill="#E6C8A4" stroke="#8A6A52" strokeWidth={1.5} opacity={1 - u} transform={`rotate(${u * 300 + k * 40} ${x} ${hy + 50 + u * 160})`} />;
                          })}
                      </g>
                    )}
                  </g>
                </g>
              );
            })()}
          <Hair />
          <Brows />
          <Eyes />
          <Mouth />
          {pain > 0 && [138, 262].map((x) => <ellipse key={x} cx={x} cy={hy + 28} rx={40} ry={26} fill="#E8463A" opacity={0.45 * pain} />)}
          {dry > 0 && (
            <g opacity={dry} stroke="#B9876A" strokeWidth={3.5} fill="none" strokeLinecap="round">
              <path d={`M112 ${hy + 10} l14 8 l-6 12 l16 6 M272 ${hy + 4} l12 10 l-8 10 l14 8 M180 ${hy - 70} l10 6 l-4 10 l12 4`} />
              {[0, 1, 2, 3, 4, 5].map((k) => (
                <rect key={k} x={120 + ((k * 37) % 170)} y={hy + 30 + ((k * 23) % 30)} width={6} height={4} fill="#E8DCCF" stroke="none" />
              ))}
            </g>
          )}
          {zit > 0 &&
            (() => {
              const [zx, zy] = zitAt === 'forehead' ? [214, hy - 78] : zitAt === 'nose' ? [206, hy + 8] : [266, hy + 50];
              const zr = 7 + zit * 15;
              const pulse = 0.7 + 0.3 * Math.sin(t * 7);
              return (
                <g>
                  {zitGlow > 0 && <circle cx={zx} cy={zy} r={zr * 2.6} fill="url(#zitGlow)" opacity={zitGlow * pulse} />}
                  <circle cx={zx} cy={zy} r={zr * 1.35} fill="#F08070" opacity={0.5} />
                  <circle cx={zx} cy={zy} r={zr} fill={zitGlow > 0.5 ? '#FF2A1A' : '#D4302A'} stroke="#A01E18" strokeWidth={3} />
                  {zit > 0.45 && <circle cx={zx} cy={zy - zr * 0.15} r={zr * 0.32} fill="#FFF0DC" />}
                  <ellipse cx={zx - zr * 0.4} cy={zy - zr * 0.45} rx={zr * 0.22} ry={zr * 0.13} fill="#FFFFFF" opacity={0.85} />
                </g>
              );
            })()}
          {acne > 0 &&
            ACNE.slice(0, Math.max(1, Math.round(acne * ACNE.length))).map(([x, y, rr], k) => (
              <g key={k} opacity={Math.min(1, acne * 2)}>
                <circle cx={x} cy={hy + y} r={rr + 5} fill="#F09A8A" opacity={0.6} />
                <circle cx={x} cy={hy + y} r={rr} fill="#D8443A" />
                <circle cx={x - rr * 0.3} cy={hy + y - rr * 0.35} r={rr * 0.3} fill="#FFE6D8" />
              </g>
            ))}
          {garlic > 0 &&
            ACNE.slice(0, 4).map(([x, y], k) => (
              <g key={k} opacity={garlic} transform={`translate(${x} ${hy + y}) rotate(${k * 40})`}>
                <path d="M-12 6 Q-14 -10 0 -14 Q14 -10 12 6 Q0 12 -12 6 Z" fill="#F6F0DC" stroke={INK} strokeWidth={3.5} />
                <path d="M0 -12 L0 8" stroke="#D8CDA8" strokeWidth={2.5} />
              </g>
            ))}
          {honey > 0 &&
            ACNE.slice(0, 5).map(([x, y], k) => (
              <g key={k} opacity={honey}>
                <path d={`M${x - 20} ${hy + y - 8} Q${x} ${hy + y - 22} ${x + 20} ${hy + y - 8} Q${x + 24} ${hy + y + 14} ${x + 6} ${hy + y + 30 + (k % 2) * 14} Q${x} ${hy + y + 36} ${x - 6} ${hy + y + 22} Q${x - 24} ${hy + y + 12} ${x - 20} ${hy + y - 8} Z`} fill="#F2A81E" fillOpacity={0.78} stroke="#B8720A" strokeWidth={3} />
                <ellipse cx={x - 7} cy={hy + y - 6} rx={6} ry={3} fill="#FFF3C8" opacity={0.85} />
              </g>
            ))}
          {paste > 0 &&
            ACNE.map(([x, y], k) => (
              <g key={k} opacity={paste}>
                <ellipse cx={x} cy={hy + y} rx={26 + (k % 3) * 4} ry={18} fill="#FFFFFF" stroke="#C9D2DA" strokeWidth={3} />
                <ellipse cx={x + 4} cy={hy + y - 4} rx={12} ry={6} fill="#DFF3F8" />
              </g>
            ))}
          {sheen > 0 &&
            [
              [150, -50],
              [252, -40],
              [200, 20],
              [136, 30],
            ].map(([x, y], k) => {
              const tw = 0.5 + 0.5 * Math.sin(t * 5 + k * 1.7);
              return (
                <g key={k} opacity={sheen * tw} transform={`translate(${x} ${hy + y})`}>
                  <ellipse rx={16} ry={7} fill="#FFFBE0" opacity={0.7} />
                  <path d="M0 -16 L3 -3 L16 0 L3 3 L0 16 L-3 3 L-16 0 L-3 -3 Z" fill="#FFFFFF" />
                </g>
              );
            })}
          {screen > 0 && <ellipse cx={220} cy={hy + 30} rx={130} ry={120} fill="url(#scr)" opacity={screen} />}
          {screen > 0 && (
            <defs>
              <radialGradient id="scr" cx="0.62" cy="0.75" r="0.7">
                <stop offset="0" stopColor="#9FD4FF" stopOpacity={0.55} />
                <stop offset="1" stopColor="#9FD4FF" stopOpacity={0} />
              </radialGradient>
            </defs>
          )}
          {blush && [148, 252].map((x) => <ellipse key={x} cx={x} cy={hy + 36} rx={20} ry={9} fill="#F08A8A" opacity={0.7} />)}
          {sweat && <path d={`M300 ${hy - 50} q14 24 0 34 q-14 -10 0 -34 Z`} fill="#7CC8F2" {...S} strokeWidth={5} transform={`translate(0 ${(t * 40) % 30})`} />}
          {crown > 0 && (
            <g transform={`translate(200 ${hy - 120}) scale(${crown}) translate(-200 ${-(hy - 120)})`}>
              <path d={`M128 ${hy - 110} L140 ${hy - 190} L172 ${hy - 140} L200 ${hy - 205} L228 ${hy - 140} L260 ${hy - 190} L272 ${hy - 110} Z`} fill="#F4C430" {...S} strokeWidth={7} />
              {[150, 200, 250].map((x) => (
                <circle key={x} cx={x} cy={hy - 128} r={9} fill="#D83A2E" />
              ))}
            </g>
          )}
        </g>
        {hL[1] < 300 && arm(140, shY, hL, -1)}
        {hL[1] < 300 && strands([140, shY], armCtl(140, shY, hL, -1), hL, 7, 'la', 0.7)}
        {arm(260, shY, hR, 1)}
        {strands([260, shY], armCtl(260, shY, hR, 1), hR, 7, 'ra', 0.7)}
        {pit(140, -1, hL)}
        {pit(260, 1, hR)}
        {(holding === 'stick' || holding === 'ball' || holding === 'torch' || holding === 'box' || holding === 'garlic' || holding === 'honey' || holding === 'toothpaste' || holding === 'phone' || holding === 'ladle' || holding === 'ice' || holding === 'shirt' || holding === 'coffee' || holding === 'tissue' || holding === 'puff' || holding === 'thumb' || holding === 'razor' || holding === 'razorBroken') && held()}
        {(holding === 'garlic' || holding === 'honey' || holding === 'toothpaste' || holding === 'phone' || holding === 'ladle' || holding === 'ice' || holding === 'shirt' || holding === 'coffee' || holding === 'tissue' || holding === 'puff' || holding === 'razor' || holding === 'razorBroken') && <circle cx={hR[0]} cy={hR[1]} r={12} fill={INK} />}
        {holding === 'product' && <circle cx={hR[0]} cy={hR[1]} r={13} fill={INK} />}
        {holding === 'product' && product && (
          <g transform={`rotate(24 ${hR[0]} ${hR[1]})`}>
            <foreignObject x={hR[0] - 40} y={hR[1] - 200} width={80} height={290} style={{overflow: 'visible'}}>
              <div style={{position: 'relative', height: 260, transform: 'translateX(-4px)'}}>
                <Img src={staticFile(product)} style={{height: 260, width: 'auto', display: 'block'}} />
                {/* moving light sweep, masked to the tube's shape */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    WebkitMaskImage: `url(${staticFile(product)})`,
                    WebkitMaskSize: '100% 100%',
                    maskImage: `url(${staticFile(product)})`,
                    maskSize: '100% 100%',
                    background: `linear-gradient(115deg, rgba(255,255,255,0) ${((t * 0.7) % 1.6) * 100 - 40}%, rgba(255,255,255,0.85) ${((t * 0.7) % 1.6) * 100 - 25}%, rgba(255,255,255,0) ${((t * 0.7) % 1.6) * 100 - 10}%)`,
                    mixBlendMode: 'screen',
                  }}
                />
              </div>
            </foreignObject>
          </g>
        )}
      </g>
      {sting > 0 &&
        Array.from({length: 14}, (_, k) => {
          const u = (t * 1.8 + k / 14) % 1;
          const side = k % 2 ? 1 : -1;
          const a = (k * 0.9) % 1.6 - 0.8;
          const x0 = 200 + side * 80;
          const x = x0 + side * Math.cos(a) * u * 170;
          const y = hy + 20 - Math.sin(a + 0.6) * u * 150 + u * u * 60 - hop;
          return <path key={k} d={`M${x} ${y} l${side * 10} -6 l-4 10 Z`} fill={k % 3 ? '#FF4A2E' : '#FFB02E'} opacity={sting * (1 - u)} transform={`rotate(${k * 40} ${x} ${y})`} />;
        })}
      {sting > 0 &&
        [-1, 1].map((sd) => (
          <g key={sd} opacity={sting * (0.6 + 0.4 * Math.sin(t * 20))} stroke="#FF3A2A" strokeWidth={8} strokeLinecap="round" fill="none">
            <path d={`M${200 + sd * 150} ${hy - 10 - hop} l${sd * 34} -22 M${200 + sd * 156} ${hy + 30 - hop} l${sd * 40} 0 M${200 + sd * 150} ${hy + 70 - hop} l${sd * 34} 22`} />
          </g>
        ))}
      {steam > 0 &&
        Array.from({length: 5}, (_, k) => {
          const u = (t * 0.7 + k / 5) % 1;
          const x = 130 + k * 35 + Math.sin(t * 2 + k) * 14;
          return <path key={k} d={`M${x} ${hy - 100 - u * 140 - hop} q-14 -20 0 -40 q14 -20 0 -40`} fill="none" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={steam * 0.6 * Math.sin(u * Math.PI)} />;
        })}
      {sparkle > 0 &&
        holding === 'product' &&
        Array.from({length: 8}, (_, k) => {
          const a = t * 2 + (k / 8) * Math.PI * 2;
          const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 6 + k));
          const x = hR[0] + Math.cos(a) * (70 + (k % 3) * 20);
          const y = hR[1] - 110 + Math.sin(a) * 140 - hop;
          return <path key={k} d={`M${x} ${y - 16} L${x + 4} ${y - 4} L${x + 16} ${y} L${x + 4} ${y + 4} L${x} ${y + 16} L${x - 4} ${y + 4} L${x - 16} ${y} L${x - 4} ${y - 4} Z`} fill={k % 2 ? '#FFFFFF' : '#C8FF9A'} opacity={sparkle * tw} />;
        })}
      {flies &&
        [0, 1, 2].map((k) => {
          const a = t * (4 + k) + k * 2;
          return (
            <g key={k} transform={`translate(${200 + Math.cos(a) * (150 + k * 20)} ${hy - 40 + Math.sin(a * 1.3) * 90})`}>
              <circle r={7} fill={INK} />
              <ellipse cx={-6} cy={-8} rx={7} ry={4} fill="rgba(255,255,255,0.8)" transform={`rotate(${Math.sin(t * 60) * 30})`} />
              <ellipse cx={6} cy={-8} rx={7} ry={4} fill="rgba(255,255,255,0.8)" transform={`rotate(${-Math.sin(t * 60) * 30})`} />
            </g>
          );
        })}
      {bird > 0 && (
        <g transform={`translate(${236} ${hy - 112 - hop + (1 - bird) * -260 + Math.abs(Math.sin(t * 5)) * 4}) scale(${0.8 + 0.2 * bird})`}>
          <ellipse cx={0} cy={0} rx={34} ry={26} fill="#F2C94C" stroke={INK} strokeWidth={6} />
          <circle cx={26} cy={-16} r={18} fill="#F2C94C" stroke={INK} strokeWidth={6} />
          <circle cx={31} cy={-20} r={4} fill={INK} />
          <path d="M43 -16 L58 -11 L43 -6 Z" fill="#E8901E" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d={`M-10 -6 Q-30 ${-30 + Math.sin(t * 30) * (bird < 1 ? 16 : 2)} -40 -4 Q-24 6 -10 -6 Z`} fill="#E8B23A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M-32 4 L-50 14 L-34 14" fill="#E8B23A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M-6 24 L-8 36 M8 24 L6 36" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        </g>
      )}
      {glowUp > 0 &&
        Array.from({length: 10}, (_, k) => {
          const a = t * 1.4 + (k / 10) * Math.PI * 2;
          const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 5 + k * 1.3));
          const x = 200 + Math.cos(a) * (170 + (k % 3) * 30);
          const y = 420 + Math.sin(a) * 360 - hop;
          const r = 14 + (k % 3) * 6;
          return <path key={'g' + k} d={`M${x} ${y - r} L${x + r * 0.25} ${y - r * 0.25} L${x + r} ${y} L${x + r * 0.25} ${y + r * 0.25} L${x} ${y + r} L${x - r * 0.25} ${y + r * 0.25} L${x - r} ${y} L${x - r * 0.25} ${y - r * 0.25} Z`} fill={k % 2 ? '#FFFFFF' : '#FFF2B0'} opacity={glowUp * tw} />;
        })}
    </svg>
  );
};
