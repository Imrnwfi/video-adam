// Farah — our own 2D comic/anime character for Style 8 (Golden Listicle Hybrid).
// Cel-shaded: crisp dark ink lines, flat base + one hard shadow tone on the side away from the light
// (light comes from the window on the LEFT unless `lightFrom="right"`). Cream tudung, forest-green baju
// kurung with gold trim, thin gold bracelet. 500×700 artboard, waist-up.
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';

export const INK8 = '#2B1D14';
const S = {stroke: INK8, strokeWidth: 6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
export type FExpr = 'neutral' | 'smile' | 'grin' | 'wink' | 'shock' | 'sleep' | 'bliss' | 'curious';
export type FProp = 'none' | 'box7' | 'boxOpen' | 'sunscreen' | 'glass' | 'spoon' | 'pillow' | 'phone' | 'tube' | 'tubeG' | 'brush' | 'bag';
type P = [number, number];
// hand targets (left = character's right side on screen-left)
export const FHAND = {
  down: [[150, 690], [350, 690]],
  wave: [[150, 690], [430, 300]],
  point: [[150, 690], [450, 420]],
  pointDown: [[150, 690], [400, 640]],
  hold: [[200, 560], [300, 560]],
  holdUp: [[190, 470], [310, 470]],
  cheek: [[150, 690], [320, 330]],
  cheekL: [[180, 330], [350, 690]],
  drink: [[150, 690], [290, 340]],
  phone: [[150, 690], [400, 300]],
  pat: [[170, 330], [330, 330]],
  chin: [[150, 690], [270, 380]],
  brush: [[150, 690], [330, 320]],
} satisfies Record<string, [P, P]>;
export type FHand = keyof typeof FHAND;
export type FPose = {t: number; h: FHand};

export type FarahProps = {
  w: number;
  expr?: FExpr;
  poses?: FPose[];
  talk?: boolean;
  prop?: FProp;
  look?: number; // -1..1 pupils
  aunty?: boolean;
  mask?: number;
  maskGloss?: number;
  peel?: number;
  glow?: number;
  frost?: number;
  dull?: number;
  lightFrom?: 'left' | 'right';
  seed?: number;
  green?: boolean;
};

export const TubeG2D: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M-30 -120 L30 -120 L22 40 Q0 48 -22 40 Z" fill="#FFFFFF" {...S} strokeWidth={5} />
    <path d="M-30 -120 L30 -120 L26 -50 L-26 -50 Z" fill="#5DB83A" {...S} strokeWidth={4} />
    <path d="M-30 -120 L30 -120 L29 -108 L-29 -108 Z" fill="#3F8F26" {...S} strokeWidth={3} />
    <rect x={-16} y={-40} width={32} height={5} fill="#2B1D14" opacity={0.75} />
    <rect x={-16} y={-30} width={32} height={8} fill="#5DB83A" />
    <rect x={-10} y={40} width={20} height={26} rx={5} fill="#FFFFFF" {...S} strokeWidth={4} />
  </g>
);
const Tube2D: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M-30 -120 L30 -120 L24 40 Q0 50 -24 40 Z" fill="#E5197F" {...S} strokeWidth={5} />
    <path d="M-30 -120 L30 -120 L28 -104 L-28 -104 Z" fill="#C3106A" {...S} strokeWidth={4} />
    <rect x={-18} y={-92} width={36} height={56} fill="#FFFFFF" stroke={INK8} strokeWidth={3} />
    <rect x={-12} y={-80} width={24} height={6} fill="#E5197F" />
    <rect x={-12} y={-68} width={24} height={3} fill="#2B1D14" opacity={0.6} />
    <rect x={-22} y={40} width={44} height={22} rx={6} fill="#FFFFFF" {...S} strokeWidth={5} />
  </g>
);
export const Brush2D: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <rect x={-9} y={0} width={18} height={100} rx={9} fill="#FF7FB3" {...S} strokeWidth={4} />
    <path d="M-22 2 Q -24 -52 0 -62 Q 24 -52 22 2 Z" fill="#F4F1FA" stroke={INK8} strokeWidth={4} />
    <path d="M-10 -10 L-10 -44 M0 -10 L0 -50 M10 -10 L10 -44" stroke="#CFCBE0" strokeWidth={3} />
  </g>
);
export const Box7: React.FC<{open?: number; s?: number; blurTube?: boolean; green?: boolean}> = ({open = 0, s = 1, blurTube, green}) => (
  <g transform={`scale(${s})`}>
    {open > 0 && (
      <g transform={`translate(0 ${-40 - open * 30})`} style={{filter: blurTube ? 'blur(6px)' : undefined}}>
        {green ? <TubeG2D s={0.75} /> : <Tube2D s={0.75} />}
      </g>
    )}
    <path d="M-110 -40 L110 -40 L110 80 L-110 80 Z" fill="#D9A46A" {...S} />
    <path d="M-110 -40 L110 -40 L110 -10 L-110 -10 Z" fill="#C88E54" />
    <path d="M60 -40 L110 -40 L110 80 L60 80 Z" fill="#B57E48" opacity={0.6} />
    <path d="M-110 -40 L110 -40 L110 80 L-110 80 Z" fill="none" {...S} />
    {/* flaps */}
    <path d={`M-110 -40 L${-110 + 10 * open} ${-40 - 70 * (1 - open) * 0 - 60 * open} L0 ${-40 - 60 * open} L0 -40 Z`} fill="#E2B27C" {...S} strokeWidth={5} opacity={open > 0 ? 1 : 0} />
    <path d={`M110 -40 L${110 - 10 * open} ${-40 - 60 * open} L0 ${-40 - 60 * open} L0 -40 Z`} fill="#D49C62" {...S} strokeWidth={5} opacity={open > 0 ? 1 : 0} />
    {open === 0 && <path d="M-110 -40 L110 -40" {...S} />}
    <rect x={-14} y={-40} width={28} height={120} fill="#C9A06E" opacity={0.8} />
    <text x={-60} y={52} fontFamily="'DM Serif Display', serif" fontSize={72} fill="#8B1E2D" stroke={INK8} strokeWidth={2}>
      7
    </text>
  </g>
);

export const Farah: React.FC<FarahProps> = ({w, expr = 'smile', poses = [{t: 0, h: 'down'}], talk, prop = 'none', look = 0, aunty, mask = 0, maskGloss = 0, peel = 0, glow = 0, frost = 0, dull = 0, lightFrom = 'left', seed = 0, green}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let i = 0;
  while (i < poses.length - 1 && t >= poses[i + 1].t) i++;
  const cur = FHAND[poses[i].h];
  const prev = FHAND[poses[Math.max(0, i - 1)].h];
  const kk = Math.min(1, Math.max(0, (t - poses[i].t) / 0.25));
  const e = kk * kk * (3 - 2 * kk);
  const mix = (a: readonly number[], b: readonly number[]): P => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
  const br = Math.sin(t * 2.2 + seed) * 3;
  const wav = poses[i].h === 'wave' ? Math.sin(t * 9) * 14 : 0;
  const pat = poses[i].h === 'pat' ? Math.abs(Math.sin(t * 10)) * 10 : 0;
  const L = mix(prev[0], cur[0]);
  const R = mix(prev[1], cur[1]);
  const hL: P = [L[0], L[1] + br + pat];
  const hR: P = [R[0] + wav, R[1] + br + pat];
  const blink = expr !== 'sleep' && expr !== 'bliss' && (t + seed * 0.7) % 3.3 < 0.1;
  const mouthOpen = talk ? (Math.sin(t * 21) + Math.sin(t * 13)) * 0.5 > -0.1 : false;
  const hy = 250 + br * 0.4;
  const px = look * 8;
  const sh = lightFrom === 'left' ? 1 : -1; // shadow side

  const skinBase = aunty ? '#E8B894' : '#F6CDAE';
  const skin = dull > 0 ? mixHex(skinBase, '#B8ABA3', dull) : skinBase;
  const skinSh = aunty ? '#C98F6C' : '#DFA383';
  const tud = aunty ? '#9C6FA8' : '#F3E6CF';
  const tudSh = aunty ? '#7A5288' : '#D9C4A2';
  const baju = aunty ? '#8C2E3C' : '#2F5D46';
  const bajuSh = aunty ? '#6A1F2B' : '#22463A';
  const gold = '#D9A441';

  const arm = (hx: number, hyv: number, side: number) => {
    const sx = 250 + side * 92;
    const sy = 455;
    const mx = sx + side * 34;
    const my = (sy + hyv) / 2 + 30;
    return (
      <g>
        <path d={`M${sx} ${sy} Q ${mx} ${my} ${hx} ${hyv}`} stroke={INK8} strokeWidth={50} fill="none" strokeLinecap="round" />
        <path d={`M${sx} ${sy} Q ${mx} ${my} ${hx} ${hyv}`} stroke={side * sh > 0 ? bajuSh : baju} strokeWidth={38} fill="none" strokeLinecap="round" />
        <circle cx={hx} cy={hyv - 6} r={17} fill="none" stroke={gold} strokeWidth={5} opacity={side > 0 ? 1 : 0} />
        <ellipse cx={hx} cy={hyv + 8} rx={22} ry={24} fill={skin} {...S} strokeWidth={5} />
      </g>
    );
  };
  const held = (p: FProp, x: number, y: number) => {
    switch (p) {
      case 'box7':
        return <g transform={`translate(${(hL[0] + hR[0]) / 2} ${(hL[1] + hR[1]) / 2 - 10})`}><Box7 s={0.95} /></g>;
      case 'boxOpen':
        return <g transform={`translate(${(hL[0] + hR[0]) / 2} ${(hL[1] + hR[1]) / 2 - 10})`}><Box7 s={0.95} open={1} green={green} /></g>;
      case 'sunscreen':
        return (
          <g transform={`translate(${x} ${y - 30}) rotate(-12)`}>
            <rect x={-22} y={-80} width={44} height={110} rx={12} fill="#FFF3C9" {...S} strokeWidth={5} />
            <rect x={-14} y={-104} width={28} height={26} rx={6} fill="#F2A541" {...S} strokeWidth={5} />
            <circle cx={0} cy={-30} r={12} fill="#F2A541" />
            <text x={-16} y={8} fontFamily="Montserrat" fontWeight={900} fontSize={16} fill={INK8}>SPF</text>
          </g>
        );
      case 'glass':
        return (
          <g transform={`translate(${x - 10} ${y - 40})`}>
            <path d="M-26 -50 L26 -50 L20 40 L-20 40 Z" fill="#DDF2FF" opacity={0.85} {...S} strokeWidth={5} />
            <path d="M-23 -20 L23 -20 L20 38 L-20 38 Z" fill="#9FD6F5" opacity={0.8} />
            <path d="M-16 -40 L-14 30" stroke="#FFFFFF" strokeWidth={5} opacity={0.8} />
          </g>
        );
      case 'spoon':
        return (
          <g transform={`translate(${x} ${y - 20}) rotate(-30)`}>
            <rect x={-5} y={0} width={10} height={90} rx={5} fill="#D8D8D8" {...S} strokeWidth={4} />
            <ellipse cx={0} cy={-14} rx={20} ry={26} fill="#E6E6E6" {...S} strokeWidth={4} />
            <ellipse cx={0} cy={-16} rx={14} ry={12} fill="#FFFFFF" />
            <circle cx={0} cy={-16} r={7} fill="#F7C23E" />
          </g>
        );
      case 'phone':
        return (
          <g transform={`translate(${x} ${y - 70}) rotate(8)`}>
            <rect x={-48} y={-90} width={96} height={180} rx={16} fill="#2A2A35" {...S} strokeWidth={5} />
            <rect x={-40} y={-80} width={80} height={160} rx={10} fill="#BFD9F2" />
            <circle cx={0} cy={-70} r={4} fill="#000" />
          </g>
        );
      case 'tube':
        return <g transform={`translate(${x} ${y - 70}) rotate(10)`}><Tube2D s={1.1} /></g>;
      case 'tubeG':
        return <g transform={`translate(${x} ${y - 70}) rotate(160)`}><TubeG2D s={0.9} /></g>;
      case 'brush':
        return <g transform={`translate(${x} ${y - 10}) rotate(-30)`}><Brush2D s={1.0} /></g>;
      case 'bag':
        return (
          <g transform={`translate(${x} ${y + 40})`}>
            <path d="M-50 -30 Q 0 -90 50 -30" fill="none" {...S} strokeWidth={8} />
            <rect x={-70} y={-30} width={140} height={110} rx={12} fill="#C9A06E" {...S} />
          </g>
        );
      default:
        return null;
    }
  };

  const Eye = ({x, wink}: {x: number; wink?: boolean}) => {
    const yy = hy + 10;
    if (expr === 'sleep' || expr === 'bliss' || blink || wink)
      return <path d={expr === 'bliss' || wink ? `M${x - 26} ${yy + 4} Q ${x} ${yy - 16} ${x + 26} ${yy + 4}` : `M${x - 26} ${yy} Q ${x} ${yy + 14} ${x + 26} ${yy}`} {...S} strokeWidth={6} fill="none" />;
    const big = expr === 'shock' ? 1.15 : aunty ? 0.8 : 1;
    const ry = 30 * big;
    return (
      <g>
        <ellipse cx={x} cy={yy} rx={22 * big} ry={ry} fill="#FFFFFF" stroke={INK8} strokeWidth={3} />
        <ellipse cx={x + px} cy={yy + 3} rx={16 * big} ry={ry * 0.82} fill="#5A3420" />
        <ellipse cx={x + px} cy={yy + 10} rx={12 * big} ry={ry * 0.45} fill="#8A5A34" />
        <circle cx={x + px} cy={yy + 2} r={7 * big} fill="#1A0F08" />
        <circle cx={x + px - 6} cy={yy - 10} r={6 * big} fill="#FFFFFF" />
        <circle cx={x + px + 6} cy={yy + 12} r={3} fill="#FFFFFF" />
        <path d={`M${x - 28} ${yy - ry + 6} Q ${x} ${yy - ry - 10} ${x + 30} ${yy - ry + 2}`} {...S} strokeWidth={8} fill="none" />
        <path d={`M${x + 24} ${yy - ry + 2} l 10 -8`} {...S} strokeWidth={5} />
      </g>
    );
  };
  const brows = expr === 'shock' ? -12 : expr === 'curious' ? -6 : 0;
  const Mouth = () => {
    const my = hy + 78;
    if (expr === 'shock') return <ellipse cx={250} cy={my} rx={13} ry={mouthOpen ? 20 : 16} fill="#9C3A3A" {...S} strokeWidth={5} />;
    if (talk && mouthOpen) return <path d={`M228 ${my - 6} Q 250 ${my + 26} 272 ${my - 6} Z`} fill="#9C3A3A" {...S} strokeWidth={5} />;
    if (expr === 'grin' || expr === 'bliss') return <path d={`M224 ${my - 8} Q 250 ${my + 24} 276 ${my - 8} Z`} fill="#FFFFFF" {...S} strokeWidth={5} />;
    if (expr === 'sleep') return <path d={`M240 ${my} Q 250 ${my + 6} 260 ${my}`} {...S} strokeWidth={4} fill="none" />;
    if (expr === 'neutral' || expr === 'curious') return <path d={`M236 ${my} L 264 ${my}`} {...S} strokeWidth={5} />;
    return <path d={`M228 ${my - 6} Q 250 ${my + 14} 272 ${my - 6}`} {...S} strokeWidth={5} fill="none" />;
  };
  // mask covers forehead + cheeks + nose + chin, NOT eyes, brows or lips
  const id = `fm${seed}`;
  const fx0 = 145;
  const fw = 210;
  const covered = fx0 + fw * mask;
  const peelX = fx0 + fw * peel;

  return (
    <svg width={w} height={w * 1.4} viewBox="0 0 500 700" style={{overflow: 'visible'}}>
      <defs>
        <clipPath id={`${id}face`}>
          <ellipse cx={250} cy={hy + 10} rx={104} ry={126} />
        </clipPath>
        <mask id={`${id}m`}>
          <rect x={Math.max(fx0, peelX)} y={0} width={Math.max(0, covered - Math.max(fx0, peelX))} height={700} fill="#fff" />
          {[200, 300].map((x) => (
            <ellipse key={x} cx={x} cy={hy + 6} rx={36} ry={42} fill="#000" />
          ))}
          {[200, 300].map((x) => (
            <ellipse key={`b${x}`} cx={x} cy={hy - 46 + brows} rx={38} ry={13} fill="#000" />
          ))}
          <ellipse cx={250} cy={hy + 78} rx={34} ry={20} fill="#000" />
        </mask>
        <radialGradient id={`${id}g`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.7} />
          <stop offset="1" stopColor="#FFE9D6" stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* tudung back + drape */}
      <path d={`M100 ${hy - 20} C 90 ${hy - 190}, 410 ${hy - 190}, 400 ${hy - 20} C 410 ${hy + 120}, 380 ${hy + 190}, 420 ${hy + 250} L 80 ${hy + 250} C 120 ${hy + 190}, 90 ${hy + 120}, 100 ${hy - 20} Z`} fill={tud} {...S} />
      {/* body: baju kurung */}
      <path d={`M120 ${hy + 230} Q 250 ${hy + 200} 380 ${hy + 230} L 430 720 L 70 720 Z`} fill={baju} {...S} />
      <path d={sh > 0 ? `M300 ${hy + 215} Q 360 ${hy + 225} 380 ${hy + 230} L 430 720 L 330 720 Z` : `M200 ${hy + 215} Q 140 ${hy + 225} 120 ${hy + 230} L 70 720 L 170 720 Z`} fill={bajuSh} />
      <path d={`M210 ${hy + 236} Q 250 ${hy + 300} 290 ${hy + 236}`} fill="none" stroke={gold} strokeWidth={6} />
      {[0, 1, 2].map((k) => (
        <circle key={k} cx={250} cy={hy + 320 + k * 60} r={6} fill={gold} stroke={INK8} strokeWidth={2} />
      ))}
      {/* tudung front drape over shoulders (in front of body) */}
      <path d={`M118 ${hy + 60} C 120 ${hy + 170}, 170 ${hy + 240}, 250 ${hy + 250} C 330 ${hy + 240}, 380 ${hy + 170}, 382 ${hy + 60} C 360 ${hy + 160}, 320 ${hy + 200}, 250 ${hy + 205} C 180 ${hy + 200}, 140 ${hy + 160}, 118 ${hy + 60} Z`} fill={tud} {...S} />
      <path d={sh > 0 ? `M300 ${hy + 200} C 340 ${hy + 190}, 370 ${hy + 150}, 382 ${hy + 60} C 384 ${hy + 160}, 350 ${hy + 225}, 290 ${hy + 245} Z` : `M200 ${hy + 200} C 160 ${hy + 190}, 130 ${hy + 150}, 118 ${hy + 60} C 116 ${hy + 160}, 150 ${hy + 225}, 210 ${hy + 245} Z`} fill={tudSh} />
      {hL[1] > 440 && arm(hL[0], hL[1], -1)}
      {hR[1] > 440 && arm(hR[0], hR[1], 1)}
      {/* face */}
      <ellipse cx={250} cy={hy + 10} rx={104} ry={126} fill={skin} {...S} />
      <g clipPath={`url(#${id}face)`}>
        <path d={sh > 0 ? `M330 ${hy - 120} Q 300 ${hy + 20} 330 ${hy + 140} L 400 ${hy + 140} L 400 ${hy - 120} Z` : `M170 ${hy - 120} Q 200 ${hy + 20} 170 ${hy + 140} L 100 ${hy + 140} L 100 ${hy - 120} Z`} fill={skinSh} opacity={0.75 * (1 - glow * 0.6)} />
        {glow > 0 && <ellipse cx={250} cy={hy + 10} rx={104} ry={126} fill={`url(#${id}g)`} opacity={glow} />}
        {frost > 0 && <ellipse cx={250} cy={hy + 10} rx={104} ry={126} fill="#BFE6FF" opacity={0.35 * frost} />}
      </g>
      {/* tudung framing band over forehead */}
      <path d={`M126 ${hy - 10} C 130 ${hy - 150}, 370 ${hy - 150}, 374 ${hy - 10} C 360 ${hy - 90}, 300 ${hy - 112}, 250 ${hy - 112} C 200 ${hy - 112}, 140 ${hy - 90}, 126 ${hy - 10} Z`} fill={tud} {...S} />
      <path d={sh > 0 ? `M300 ${hy - 140} C 350 ${hy - 120}, 372 ${hy - 70}, 374 ${hy - 10} C 360 ${hy - 70}, 330 ${hy - 100}, 296 ${hy - 110} Z` : `M200 ${hy - 140} C 150 ${hy - 120}, 128 ${hy - 70}, 126 ${hy - 10} C 140 ${hy - 70}, 170 ${hy - 100}, 204 ${hy - 110} Z`} fill={tudSh} />
      <ellipse cx={252} cy={hy - 128} rx={34} ry={10} fill="#FFFFFF" opacity={0.5} />
      {/* blush */}
      <ellipse cx={180} cy={hy + 58} rx={24} ry={11} fill="#F08A8A" opacity={0.4 * (1 - dull)} />
      <ellipse cx={320} cy={hy + 58} rx={24} ry={11} fill="#F08A8A" opacity={0.4 * (1 - dull)} />
      {/* peel-off mask layer */}
      {mask > 0 && (
        <g mask={`url(#${id}m)`} clipPath={`url(#${id}face)`}>
          <ellipse cx={250} cy={hy + 10} rx={104} ry={126} fill="#FFFFFF" opacity={0.8 - maskGloss * 0.2} />
          {maskGloss > 0 && (
            <>
              <ellipse cx={190} cy={hy + 60} rx={30} ry={10} fill="#FFFFFF" opacity={maskGloss} transform={`rotate(-25 190 ${hy + 60})`} />
              <ellipse cx={316} cy={hy + 50} rx={22} ry={8} fill="#FFFFFF" opacity={maskGloss} transform={`rotate(-25 316 ${hy + 50})`} />
              <path d={`M170 ${hy - 80} Q 250 ${hy - 100} 330 ${hy - 80}`} stroke="#FFFFFF" strokeWidth={6} fill="none" opacity={maskGloss} />
            </>
          )}
        </g>
      )}
      {peel > 0 && peel < 0.97 && mask > 0 && (
        <path d={`M${peelX} ${hy - 90} Q ${peelX - 40} ${hy + 10} ${peelX} ${hy + 110} Q ${peelX - 26} ${hy + 10} ${peelX} ${hy - 90} Z`} fill="#FFFFFF" stroke="#D8C2B0" strokeWidth={3} opacity={0.95} />
      )}
      {/* brows, eyes, nose, mouth */}
      <path d={`M172 ${hy - 46 + brows} Q 200 ${hy - 58 + brows} 228 ${hy - 48 + brows}`} {...S} strokeWidth={7} fill="none" />
      <path d={`M328 ${hy - 46 + brows} Q 300 ${hy - 58 + brows} 272 ${hy - 48 + brows}`} {...S} strokeWidth={7} fill="none" />
      <Eye x={200} />
      <Eye x={300} wink={expr === 'wink'} />
      <path d={`M252 ${hy + 32} q -6 14 4 16`} {...S} strokeWidth={4} fill="none" />
      <Mouth />
      {aunty && (
        <g>
          <circle cx={200} cy={hy + 10} r={38} fill="none" {...S} strokeWidth={5} />
          <circle cx={300} cy={hy + 10} r={38} fill="none" {...S} strokeWidth={5} />
          <path d="M238 260 L262 260" {...S} strokeWidth={5} />
        </g>
      )}
      {frost > 0 &&
        [
          [140, hy - 60],
          [360, hy - 20],
          [150, hy + 100],
          [350, hy + 110],
          [250, hy - 140],
        ].map(([x, y], j) => {
          const s = (0.6 + 0.4 * Math.sin(t * 7 + j)) * frost;
          return <path key={j} d={`M${x} ${y - 20 * s} L${x} ${y + 20 * s} M${x - 20 * s} ${y} L${x + 20 * s} ${y} M${x - 13 * s} ${y - 13 * s} L${x + 13 * s} ${y + 13 * s} M${x + 13 * s} ${y - 13 * s} L${x - 13 * s} ${y + 13 * s}`} stroke="#9FD8FF" strokeWidth={5} strokeLinecap="round" />;
        })}
      {glow > 0 &&
        [
          [130, hy - 90],
          [370, hy - 50],
          [140, hy + 120],
          [372, hy + 100],
        ].map(([x, y], j) => {
          const s = (0.5 + 0.5 * Math.sin(t * 6 + j * 2)) * glow;
          return <path key={j} d={`M${x} ${y - 22 * s} L${x + 6 * s} ${y - 6 * s} L${x + 22 * s} ${y} L${x + 6 * s} ${y + 6 * s} L${x} ${y + 22 * s} L${x - 6 * s} ${y + 6 * s} L${x - 22 * s} ${y} L${x - 6 * s} ${y - 6 * s} Z`} fill="#FFF6D8" stroke="#E8B64A" strokeWidth={2} />;
        })}
      {held(prop, hR[0], hR[1])}
      {hL[1] <= 440 && arm(hL[0], hL[1], -1)}
      {hR[1] <= 440 && arm(hR[0], hR[1], 1)}
      {prop === 'brush' && hR[1] <= 440 && held('brush', hR[0], hR[1])}
    </svg>
  );
};

function mixHex(a: string, b: string, k: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(',')})`;
}
