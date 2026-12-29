// Amir — our own flat bold-ink vector character for Style 11 (Blueprint Mythbuster).
// Thick black outlines, flat fills + one hard shadow tone, tan skin, messy black hair, kain pelikat.
// 500×1000 artboard, full body. Arms = 2-bone IK with mitten hands.
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export const INK = '#14161C';
type P = [number, number];
export type AExpr = 'normal' | 'smile' | 'grin' | 'shock' | 'shout' | 'disgust' | 'confused' | 'sad' | 'wink';
export type AOutfit = 'singlet' | 'baju' | 'tee';
export type AProp = 'none' | 'deo' | 'gosmell' | 'towel' | 'perfume' | 'shirt';
export const AHAND = {
  down: [[150, 575], [350, 575]],
  scratch: [[150, 575], [300, 95]],
  armUp: [[120, 70], [350, 575]],
  spray: [[120, 70], [190, 345]],
  pat: [[120, 70], [185, 350]],
  shout: [[165, 200], [335, 200]],
  point: [[150, 575], [470, 260]],
  thumbs: [[150, 575], [390, 400]],
  hold: [[215, 470], [285, 470]],
  shrug: [[80, 420], [420, 420]],
  sniff: [[120, 70], [230, 260]],
  holdUp: [[150, 575], [380, 300]],
} satisfies Record<string, [P, P]>;
export type AHandK = keyof typeof AHAND;
export type APose = {t: number; h: AHandK};

export type AmirProps = {
  w: number;
  expr?: AExpr;
  poses?: APose[];
  talk?: boolean;
  outfit?: AOutfit;
  prop?: AProp;
  propSrc?: string;
  look?: number;
  sweat?: number; // wet armpit patches
  stink?: number; // green stink waves
  friend?: boolean; // the friend variant (different hair/clothes)
  seed?: number;
};

export const Amir: React.FC<AmirProps> = ({w, expr = 'normal', poses = [{t: 0, h: 'down'}], talk, outfit = 'singlet', prop = 'none', propSrc = 'gosmell11/original.png', look = 0, sweat = 0, stink = 0, friend, seed = 0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let i = 0;
  while (i < poses.length - 1 && t >= poses[i + 1].t) i++;
  const cur = AHAND[poses[i].h];
  const prev = AHAND[poses[Math.max(0, i - 1)].h];
  const kk = Math.min(1, Math.max(0, (t - poses[i].t) / 0.22));
  const e = kk * kk * (3 - 2 * kk);
  const lerp = (a: readonly number[], b: readonly number[]): P => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
  const hn = poses[i].h;
  const bob = Math.sin(t * 2.4 + seed) * 3;
  const jit = hn === 'shout' ? Math.sin(t * 40) * 4 : 0;
  const scr = hn === 'scratch' ? Math.sin(t * 18) * 8 : 0;
  const pat = hn === 'pat' ? Math.sin(t * 14) * 10 : 0;
  const L = lerp(prev[0], cur[0]);
  const R = lerp(prev[1], cur[1]);
  const hL: P = [L[0] + jit, L[1] + bob];
  const hR: P = [R[0] + scr + jit, R[1] + bob + pat];
  const hy = 190 + bob * 0.5;
  const blink = (t + seed * 0.9) % 3.2 < 0.09 && expr !== 'wink';
  const mouthOpen = talk ? (Math.sin(t * 22) + Math.sin(t * 13.7)) * 0.5 > -0.1 : false;

  const skin = friend ? '#A86A3F' : '#B97B4C';
  const skinSh = friend ? '#8A522C' : '#9A5F36';
  const top = outfit === 'baju' ? '#FBFBF7' : outfit === 'tee' ? (friend ? '#7A4FBF' : '#F28C38') : '#FBFBF7';
  const topSh = outfit === 'tee' ? (friend ? '#5E3A99' : '#C96A22') : '#D9DDE4';
  const S = {stroke: INK, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
  const id = `am${seed}${friend ? 'f' : ''}`;

  const arm = (H: P, side: number, sleeve: boolean) => {
    const Sh: P = [250 + side * 92, hy + 140];
    const l1 = 150;
    const l2 = 140;
    let dx = H[0] - Sh[0];
    let dy = H[1] - Sh[1];
    let d = Math.hypot(dx, dy);
    const dm = l1 + l2 - 2;
    let Hc: P = H;
    if (d > dm) {
      Hc = [Sh[0] + (dx / d) * dm, Sh[1] + (dy / d) * dm];
      dx = Hc[0] - Sh[0];
      dy = Hc[1] - Sh[1];
      d = dm;
    }
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const ux = dx / d;
    const uy = dy / d;
    const bx = Sh[0] + ux * a;
    const by = Sh[1] + uy * a;
    const e1: P = [bx - uy * h, by + ux * h];
    const e2: P = [bx + uy * h, by - ux * h];
    const sc = (q: P) => q[1] * 0.6 + Math.abs(q[0] - 250);
    const E = sc(e1) > sc(e2) ? e1 : e2;
    const ang = (Math.atan2(Hc[1] - E[1], Hc[0] - E[0]) * 180) / Math.PI - 90;
    const fill = sleeve ? top : skin;
    return (
      <g>
        <path d={`M${Sh[0]} ${Sh[1]} L${E[0]} ${E[1]} L${Hc[0]} ${Hc[1]}`} stroke={INK} strokeWidth={56} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M${Sh[0]} ${Sh[1]} L${E[0]} ${E[1]}`} stroke={fill} strokeWidth={42} fill="none" strokeLinecap="round" />
        <path d={`M${E[0]} ${E[1]} L${Hc[0]} ${Hc[1]}`} stroke={sleeve ? top : skin} strokeWidth={40} fill="none" strokeLinecap="round" />
        {!sleeve && <path d={`M${Sh[0]} ${Sh[1]} L${E[0]} ${E[1]}`} stroke={skinSh} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.5} transform={`translate(${side * 8} 4)`} />}
        <g transform={`translate(${Hc[0]} ${Hc[1]}) rotate(${ang})`}>
          {sleeve && <rect x={-24} y={-14} width={48} height={14} rx={5} fill={top} {...S} strokeWidth={6} />}
          <ellipse cx={0} cy={22} rx={27} ry={30} fill={skin} {...S} strokeWidth={7} />
          <path d={`M${side * -18} 8 q ${side * -22} 10 ${side * -12} 30`} fill={skin} {...S} strokeWidth={7} />
          <path d="M-10 40 L -10 50 M0 42 L 0 52 M10 40 L 10 50" stroke={INK} strokeWidth={4} />
        </g>
      </g>
    );
  };
  const held = () => {
    const [x, y] = hR;
    switch (prop) {
      case 'deo':
        return (
          <g transform={`translate(${x} ${y - 30}) rotate(${hn === 'spray' ? -40 : -8})`}>
            <rect x={-26} y={-80} width={52} height={130} rx={10} fill="#F2793A" {...S} strokeWidth={7} />
            <rect x={-18} y={-104} width={36} height={28} rx={6} fill="#E8E8E8" {...S} strokeWidth={6} />
            <rect x={-26} y={-30} width={52} height={36} fill="#FFFFFF" {...S} strokeWidth={5} />
            <text x={0} y={-6} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={17} fill={INK}>DEO</text>
          </g>
        );
      case 'perfume':
        return (
          <g transform={`translate(${x} ${y - 30}) rotate(-35)`}>
            <rect x={-30} y={-50} width={60} height={80} rx={14} fill="#F7B6D2" opacity={0.95} {...S} strokeWidth={7} />
            <rect x={-10} y={-76} width={20} height={28} rx={4} fill="#D9A441" {...S} strokeWidth={6} />
            <path d="M-18 -36 L-14 18" stroke="#FFFFFF" strokeWidth={6} opacity={0.7} />
          </g>
        );
      case 'gosmell':
        return (
          <g transform={`translate(${x} ${y - 60}) rotate(${hn === 'spray' ? -50 : -6})`}>
            <image href={staticFile(propSrc)} x={-40} y={-145} width={80} height={290} />
          </g>
        );
      case 'towel':
        return <path d={`M${x - 46} ${y - 40} q 40 -26 90 -4 q 14 50 -6 90 q -50 14 -88 -10 q -10 -40 4 -76 Z`} fill="#FFFFFF" {...S} strokeWidth={7} />;
      case 'shirt':
        return (
          <g transform={`translate(${x} ${y + 20})`}>
            <path d="M-80 -60 L-30 -80 Q 0 -60 30 -80 L80 -60 L90 0 L60 0 L60 90 L-60 90 L-60 0 L-90 0 Z" fill="#FBFBF7" {...S} strokeWidth={7} />
            <ellipse cx={-48} cy={-6} rx={22} ry={28} fill="#F2D24B" opacity={0.75} />
          </g>
        );
      default:
        return null;
    }
  };

  /* face */
  const ex = 250 + look * 6;
  const Eye = ({x}: {x: number}) => {
    if (blink || (expr === 'wink' && x > 250))
      return <path d={`M${x - 18} ${hy - 6} Q ${x} ${hy + 4} ${x + 18} ${hy - 6}`} {...S} strokeWidth={7} fill="none" />;
    const big = expr === 'shock' || expr === 'shout' ? 1.3 : 1;
    return (
      <g>
        <ellipse cx={x} cy={hy - 8} rx={17 * big} ry={21 * big} fill="#FFFFFF" {...S} strokeWidth={6} />
        <circle cx={x + (ex - 250)} cy={hy - 6} r={expr === 'shock' ? 6 : 9} fill={INK} />
        <circle cx={x + (ex - 250) - 3} cy={hy - 10} r={3} fill="#FFFFFF" />
      </g>
    );
  };
  const brow = expr === 'shout' || expr === 'disgust' ? 8 : expr === 'shock' ? -14 : expr === 'confused' ? -6 : expr === 'sad' ? -4 : 0;
  const Mouth = () => {
    const my = hy + 58;
    if (expr === 'shock') return <ellipse cx={250} cy={my + 4} rx={22} ry={30} fill="#6A1F1F" {...S} strokeWidth={7} />;
    if (expr === 'shout' || (talk && mouthOpen))
      return (
        <g>
          <path d={`M210 ${my - 10} Q 250 ${my - 16} 290 ${my - 10} Q 286 ${my + (expr === 'shout' ? 44 : 30)} 250 ${my + (expr === 'shout' ? 46 : 32)} Q 214 ${my + (expr === 'shout' ? 44 : 30)} 210 ${my - 10} Z`} fill="#6A1F1F" {...S} strokeWidth={7} />
          <path d={`M218 ${my - 8} L 282 ${my - 8} L 278 ${my + 2} L 222 ${my + 2} Z`} fill="#FFFFFF" />
          <ellipse cx={250} cy={my + (expr === 'shout' ? 32 : 22)} rx={16} ry={7} fill="#E36B6B" />
        </g>
      );
    if (expr === 'grin') return <path d={`M206 ${my - 8} Q 250 ${my + 40} 294 ${my - 8} Z`} fill="#FFFFFF" {...S} strokeWidth={7} />;
    if (expr === 'disgust') return <path d={`M216 ${my + 6} q 12 -14 24 0 q 12 14 24 0 q 12 -14 22 -2`} {...S} strokeWidth={7} fill="none" />;
    if (expr === 'confused') return <path d={`M224 ${my + 4} Q 250 ${my - 8} 278 ${my + 8}`} {...S} strokeWidth={7} fill="none" />;
    if (expr === 'sad') return <path d={`M222 ${my + 10} Q 250 ${my - 8} 278 ${my + 10}`} {...S} strokeWidth={7} fill="none" />;
    return <path d={`M220 ${my} Q 250 ${my + 24} 280 ${my}`} {...S} strokeWidth={7} fill="none" />;
  };

  const sleeves = outfit === 'baju';
  const lUp = hL[1] < hy + 200;
  return (
    <svg width={w} height={w * 2} viewBox="0 0 500 1000" style={{overflow: 'visible'}}>
      <defs>
        <pattern id={`${id}plaid`} width={60} height={60} patternUnits="userSpaceOnUse">
          <rect width={60} height={60} fill={friend ? '#3B4F8C' : '#2F6B4F'} />
          <rect x={0} y={20} width={60} height={14} fill={friend ? '#5D74B8' : '#4C8B62'} opacity={0.8} />
          <rect x={22} y={0} width={14} height={60} fill={friend ? '#5D74B8' : '#4C8B62'} opacity={0.8} />
          <rect x={0} y={45} width={60} height={4} fill="#B23A3A" opacity={0.85} />
          <rect x={48} y={0} width={4} height={60} fill="#B23A3A" opacity={0.85} />
          <rect x={0} y={8} width={60} height={3} fill="#E8D9A8" opacity={0.6} />
        </pattern>
      </defs>
      {/* legs + kain pelikat */}
      <path d={`M176 ${hy + 360} L 324 ${hy + 360} L 350 ${hy + 720} L 150 ${hy + 720} Z`} fill={`url(#${id}plaid)`} {...S} strokeWidth={8} />
      <path d={`M250 ${hy + 420} L 256 ${hy + 720}`} stroke={INK} strokeWidth={4} opacity={0.5} />
      <path d={`M150 ${hy + 720} L 350 ${hy + 720}`} stroke={INK} strokeWidth={8} />
      <rect x={176} y={hy + 350} width={148} height={26} fill={friend ? '#2C3C6C' : '#245640'} {...S} strokeWidth={7} />
      {[195, 305].map((x) => (
        <g key={x}>
          <rect x={x - 22} y={hy + 720} width={44} height={60} fill={skin} {...S} strokeWidth={7} />
          <path d={`M${x - 40} ${hy + 790} Q ${x - 40} ${hy + 770} ${x} ${hy + 768} Q ${x + 44} ${hy + 770} ${x + 44} ${hy + 790} Z`} fill="#5A3A26" {...S} strokeWidth={7} />
        </g>
      ))}
      {/* torso */}
      <path d={`M158 ${hy + 125} Q 250 ${hy + 105} 342 ${hy + 125} L 334 ${hy + 370} L 166 ${hy + 370} Z`} fill={outfit === 'singlet' ? skin : top} {...S} strokeWidth={8} />
      {outfit === 'singlet' && (
        <>
          <path d={`M188 ${hy + 120} Q 204 ${hy + 200} 172 ${hy + 236} L 166 ${hy + 370} L 334 ${hy + 370} L 328 ${hy + 236} Q 296 ${hy + 200} 312 ${hy + 120} Q 250 ${hy + 190} 188 ${hy + 120} Z`} fill={top} {...S} strokeWidth={7} />
          <path d={`M300 ${hy + 220} Q 320 ${hy + 300} 330 ${hy + 368} L 300 ${hy + 368} Z`} fill={topSh} />
        </>
      )}
      {outfit === 'baju' && (
        <>
          <path d={`M300 ${hy + 130} L 334 ${hy + 370} L 296 ${hy + 370} Z`} fill={topSh} />
          <path d={`M232 ${hy + 112} L 232 ${hy + 150} L 268 ${hy + 150} L 268 ${hy + 112}`} fill="none" {...S} strokeWidth={6} />
          {[0, 1, 2].map((k) => (
            <circle key={k} cx={250} cy={hy + 172 + k * 32} r={7} fill="#D9A441" {...S} strokeWidth={3} />
          ))}
        </>
      )}
      {outfit === 'tee' && <path d={`M300 ${hy + 130} L 334 ${hy + 370} L 296 ${hy + 370} Z`} fill={topSh} />}
      {/* wet armpit patches + stink */}
      {sweat > 0 &&
        [-1, 1].map((sd) => (
          <g key={sd} opacity={sweat}>
            <ellipse cx={250 + sd * 74} cy={hy + 182} rx={30} ry={40} fill="#8EC9F2" opacity={0.65} />
            <path d={`M${250 + sd * 70} ${hy + 200} q -6 12 0 20 q 6 -8 0 -20`} fill="#BFE6FF" stroke={INK} strokeWidth={3} />
          </g>
        ))}
      {/* neck + head */}
      <rect x={226} y={hy + 70} width={48} height={50} fill={skinSh} {...S} strokeWidth={7} />
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <ellipse cx={250 + sd * 82} cy={hy + 4} rx={18} ry={26} fill={skin} {...S} strokeWidth={7} />
          <path d={`M${250 + sd * 84} ${hy - 6} q ${sd * 6} 10 0 20`} stroke={skinSh} strokeWidth={5} fill="none" />
        </g>
      ))}
      <path d={`M170 ${hy - 40} Q 168 ${hy + 70} 210 ${hy + 96} Q 250 ${hy + 116} 290 ${hy + 96} Q 332 ${hy + 70} 330 ${hy - 40} Q 330 ${hy - 120} 250 ${hy - 122} Q 170 ${hy - 120} 170 ${hy - 40} Z`} fill={skin} {...S} strokeWidth={8} />
      <path d={`M300 ${hy - 60} Q 336 ${hy + 10} 300 ${hy + 90} Q 330 ${hy + 60} 330 ${hy - 40} Z`} fill={skinSh} opacity={0.7} />
      {/* hair: messy spikes (friend = neat side part) */}
      {friend ? (
        <path d={`M166 ${hy - 30} Q 160 ${hy - 140} 250 ${hy - 144} Q 342 ${hy - 140} 334 ${hy - 30} Q 320 ${hy - 90} 280 ${hy - 92} Q 230 ${hy - 70} 190 ${hy - 86} Q 172 ${hy - 70} 166 ${hy - 30} Z`} fill="#1A1410" {...S} strokeWidth={7} />
      ) : (
        <path d={`M164 ${hy - 20} L 150 ${hy - 90} L 182 ${hy - 104} L 172 ${hy - 150} L 216 ${hy - 140} L 222 ${hy - 180} L 256 ${hy - 150} L 286 ${hy - 182} L 296 ${hy - 140} L 340 ${hy - 150} L 324 ${hy - 104} L 352 ${hy - 86} L 336 ${hy - 20} Q 320 ${hy - 70} 290 ${hy - 76} L 270 ${hy - 96} L 250 ${hy - 74} L 220 ${hy - 96} L 206 ${hy - 70} Q 176 ${hy - 66} 164 ${hy - 20} Z`} fill="#1A1410" {...S} strokeWidth={7} />
      )}
      <path d={`M${200} ${hy - 34 + brow} L ${232} ${hy - 30 + (expr === 'shout' || expr === 'disgust' ? 8 : 0)}`} {...S} strokeWidth={10} />
      <path d={`M${300} ${hy - 34 + (expr === 'confused' ? 6 : brow)} L ${268} ${hy - 30 + (expr === 'shout' || expr === 'disgust' ? 8 : 0)}`} {...S} strokeWidth={10} />
      <Eye x={215} />
      <Eye x={285} />
      <path d={`M250 ${hy + 6} Q 262 ${hy + 30} 246 ${hy + 34}`} {...S} strokeWidth={6} fill="none" />
      <Mouth />
      {(expr === 'shock' || expr === 'shout') && <path d={`M338 ${hy - 70} q 10 16 0 26 q -10 -10 0 -26 Z`} fill="#8EC9F2" {...S} strokeWidth={4} />}
      {expr === 'disgust' && <path d={`M196 ${hy + 30} l 20 0 M284 ${hy + 30} l 20 0`} stroke="#6FB24A" strokeWidth={6} strokeLinecap="round" />}
      {/* arms */}
      {arm(hL, -1, sleeves)}
      {arm(hR, 1, sleeves)}
      {lUp && sweat > 0 && <ellipse cx={176} cy={hy + 150} rx={24} ry={30} fill="#8EC9F2" opacity={0.6 * sweat} />}
      {held()}
      {stink > 0 &&
        [0, 1, 2].map((k) => {
          const u = (t * 0.8 + k / 3) % 1;
          return <path key={k} d={`M${150 + k * 20} ${hy + 160 - u * 160} q -20 -20 0 -40 q 20 -20 0 -40 q -20 -20 0 -40`} stroke="#7BD650" strokeWidth={9} fill="none" strokeLinecap="round" opacity={stink * (1 - u)} />;
        })}
    </svg>
  );
};
