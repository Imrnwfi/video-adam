// Chibi (Style 5 variant) — our own 2D character "Aina": big round head, ponytail, big shiny eyes,
// pastel pink/white dress. 400×600 box, feet at the bottom. Skincare edition: dull / hot skin tones,
// peel-off mask layer, glow, tears, sweat, props (wallet, silicone brush).
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';

const INK = '#2A1E26';
const S = {stroke: INK, strokeWidth: 7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
export type CExpr = 'neutral' | 'happy' | 'cry' | 'shock' | 'smug' | 'laugh' | 'tired' | 'wow';
type P = [number, number];
export const CHAND = {
  down: [[118, 430], [282, 430]],
  wave: [[118, 430], [330, 250]],
  cheer: [[70, 250], [330, 250]],
  wallet: [[168, 400], [232, 400]],
  brush: [[118, 430], [262, 262]],
  forehead: [[118, 430], [236, 92]],
  cheeks: [[118, 250], [282, 250]],
  hips: [[128, 400], [272, 400]],
  point: [[118, 430], [350, 330]],
  pat: [[124, 262], [276, 262]],
} satisfies Record<string, [P, P]>;
export type CHand = keyof typeof CHAND;
export type CPose = {t: number; h: CHand};

export type ChibiProps = {
  w: number;
  expr?: CExpr;
  poses?: CPose[];
  talk?: boolean;
  tone?: 'normal' | 'dull' | 'hot';
  toneK?: number; // 0..1 how strong the dull/hot tone is
  sweat?: boolean;
  tears?: number; // 0..1 watery eyes + tear streams
  mask?: number; // 0..1 peel-off mask coverage (spreads left→right)
  maskGloss?: number; // 0..1 the mask dries into a glossy film
  peel?: number; // 0..1 mask peeled away from the left edge
  glow?: number; // 0..1 glass-skin glow + sparkles
  holding?: 'none' | 'wallet' | 'brush';
  sit?: boolean;
  hopAt?: number;
  look?: number;
  flip?: boolean;
  seed?: number;
};

const hy = 190; // head centre y
const HR = 150; // head radius

export const Chibi: React.FC<ChibiProps> = ({w, expr = 'neutral', poses = [{t: 0, h: 'down'}], talk, tone = 'normal', toneK = 1, sweat, tears = 0, mask = 0, maskGloss = 0, peel = 0, glow = 0, holding = 'none', sit, hopAt, look = 0, flip, seed = 0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let i = 0;
  while (i < poses.length - 1 && t >= poses[i + 1].t) i++;
  const cur = CHAND[poses[i].h];
  const prev = CHAND[poses[Math.max(0, i - 1)].h];
  const kk = Math.min(1, Math.max(0, (t - poses[i].t) / 0.22));
  const e = kk * kk * (3 - 2 * kk);
  const mix = (a: readonly number[], b: readonly number[]): P => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
  const br = Math.sin(t * 2.4 + seed) * 4;
  const wav = poses[i].h === 'wave' ? Math.sin(t * 10) * 16 : 0;
  const pat = poses[i].h === 'pat' || poses[i].h === 'forehead' ? Math.abs(Math.sin(t * 9)) * 10 : 0;
  const L = mix(prev[0], cur[0]);
  const R = mix(prev[1], cur[1]);
  const sitD = sit ? 70 : 0;
  const hL: P = [L[0], L[1] + br + sitD + pat];
  const hR: P = [R[0], R[1] + br + wav + sitD + pat];
  const hu = hopAt !== undefined ? (t - hopAt) / 0.45 : -1;
  const hop = hu > 0 && hu < 1 ? Math.sin(hu * Math.PI) * 90 : 0;
  const blink = (t + seed * 0.7) % 3.1 < 0.11;
  const mouthOpen = talk ? (Math.sin(t * 22) + Math.sin(t * 13)) * 0.5 > 0 : false;
  const hyy = hy + br * 0.4 + sitD;
  const px = look * 12;

  // skin colour
  const base: [number, number, number] = [255, 226, 210];
  const tgt: [number, number, number] = tone === 'dull' ? [196, 188, 186] : tone === 'hot' ? [255, 150, 140] : base;
  const k = tone === 'normal' ? 0 : toneK;
  const skin = `rgb(${base.map((b, j) => Math.round(b + (tgt[j] - b) * k)).join(',')})`;

  const shY = 330 + sitD;
  const arm = (hx: number, hyv: number, side: number) => {
    const sx = 200 + side * 62;
    return (
      <g>
        <path d={`M${sx} ${shY} Q ${sx + side * 30} ${(shY + hyv) / 2 + 10} ${hx} ${hyv}`} {...S} strokeWidth={26} fill="none" stroke={INK} />
        <path d={`M${sx} ${shY} Q ${sx + side * 30} ${(shY + hyv) / 2 + 10} ${hx} ${hyv}`} strokeWidth={14} fill="none" stroke="#FFFFFF" strokeLinecap="round" />
        <circle cx={hx} cy={hyv} r={20} fill={skin} {...S} strokeWidth={6} />
      </g>
    );
  };

  const Eyes = () => {
    if (expr === 'laugh' || expr === 'happy' || blink)
      return (
        <g>
          {[140, 260].map((x) => (
            <path key={x} d={expr === 'laugh' || expr === 'happy' ? `M${x - 26} ${hyy + 14} Q ${x} ${hyy - 18} ${x + 26} ${hyy + 14}` : `M${x - 24} ${hyy + 6} L${x + 24} ${hyy + 6}`} {...S} strokeWidth={9} fill="none" />
          ))}
        </g>
      );
    const big = expr === 'shock' || expr === 'wow' ? 1.15 : 1;
    const ry = (expr === 'tired' ? 18 : 40) * big;
    return (
      <g>
        {[140, 260].map((x) => (
          <g key={x}>
            <ellipse cx={x + px} cy={hyy + 8} rx={30 * big} ry={ry} fill={INK} />
            <ellipse cx={x + px} cy={hyy + 8 + ry * 0.35} rx={22 * big} ry={ry * 0.45} fill="#7A3E66" />
            {expr !== 'tired' && (
              <>
                <circle cx={x + px - 10} cy={hyy - 8} r={11 * big} fill="#FFFFFF" />
                <circle cx={x + px + 10} cy={hyy + 22} r={5 * big} fill="#FFFFFF" />
              </>
            )}
            {expr === 'tired' && <path d={`M${x - 32} ${hyy - 8} L${x + 32} ${hyy - 8}`} {...S} strokeWidth={8} />}
            {tears > 0 && <ellipse cx={x + px} cy={hyy + 30} rx={30 * big} ry={14 * tears} fill="#9FDCFF" opacity={0.8} />}
          </g>
        ))}
      </g>
    );
  };
  const Brows = () => {
    const d = expr === 'cry' || expr === 'tired' ? [10, -6] : expr === 'shock' || expr === 'wow' ? [-14, -14] : expr === 'smug' ? [-4, 6] : [0, 0];
    return (
      <g>
        <path d={`M108 ${hyy - 52 + d[0]} Q 138 ${hyy - 66 + d[1]} 168 ${hyy - 56 + d[0] * -0.4}`} {...S} strokeWidth={8} fill="none" />
        <path d={`M292 ${hyy - 52 + d[0]} Q 262 ${hyy - 66 + d[1]} 232 ${hyy - 56 + d[0] * -0.4}`} {...S} strokeWidth={8} fill="none" />
      </g>
    );
  };
  const Mouth = () => {
    const my = hyy + 74;
    if (expr === 'shock' || expr === 'wow') return <ellipse cx={200} cy={my} rx={18} ry={mouthOpen ? 26 : 20} fill="#B0384E" {...S} strokeWidth={6} />;
    if (expr === 'laugh' || (talk && mouthOpen)) return <path d={`M172 ${my - 8} Q 200 ${my + 34} 228 ${my - 8} Z`} fill="#B0384E" {...S} strokeWidth={6} />;
    if (expr === 'cry') return <path d={`M176 ${my + 10} Q 200 ${my - 12} 224 ${my + 10}`} {...S} strokeWidth={7} fill="none" />;
    if (expr === 'smug') return <path d={`M180 ${my} Q 206 ${my + 14} 228 ${my - 8}`} {...S} strokeWidth={7} fill="none" />;
    if (expr === 'tired') return <path d={`M184 ${my + 4} L216 ${my + 4}`} {...S} strokeWidth={7} />;
    return <path d={`M178 ${my - 4} Q 200 ${my + 18} 222 ${my - 4}`} {...S} strokeWidth={7} fill="none" />;
  };
  // peel-off mask: covers forehead + cheeks + nose + chin, NOT eyes, brows or lips
  const maskId = `mk${seed}`;
  const maskW = 400 * mask;
  const peelX = 400 * peel;
  const Mask = () =>
    mask > 0 ? (
      <g>
        <defs>
          <clipPath id={maskId}>
            <rect x={Math.max(0, peelX)} y={0} width={Math.max(0, maskW - peelX)} height={600} />
          </clipPath>
          <mask id={`${maskId}h`}>
            <circle cx={200} cy={hyy} r={HR - 4} fill="#fff" />
            {[140, 260].map((x) => (
              <ellipse key={x} cx={x} cy={hyy + 6} rx={46} ry={54} fill="#000" />
            ))}
            {[138, 262].map((x) => (
              <ellipse key={x} cx={x} cy={hyy - 58} rx={44} ry={16} fill="#000" />
            ))}
            <ellipse cx={200} cy={hyy + 74} rx={42} ry={26} fill="#000" />
            <rect x={0} y={0} width={400} height={hyy - 118} fill="#000" />
          </mask>
          <linearGradient id={`${maskId}g`} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.95} />
            <stop offset="0.5" stopColor="#FFF4FA" stopOpacity={0.82} />
            <stop offset="1" stopColor="#FFE6F2" stopOpacity={0.9} />
          </linearGradient>
        </defs>
        <g clipPath={`url(#${maskId})`} mask={`url(#${maskId}h)`}>
          <circle cx={200} cy={hyy} r={HR} fill={`url(#${maskId}g)`} opacity={0.92 - maskGloss * 0.25} />
          {maskGloss > 0 && (
            <>
              <ellipse cx={150} cy={hyy + 60} rx={40} ry={16} fill="#FFFFFF" opacity={0.9 * maskGloss} transform={`rotate(-25 150 ${hyy + 60})`} />
              <ellipse cx={262} cy={hyy + 52} rx={30} ry={10} fill="#FFFFFF" opacity={0.8 * maskGloss} transform={`rotate(-25 262 ${hyy + 52})`} />
              <path d={`M110 ${hyy - 96} Q 200 ${hyy - 122} 290 ${hyy - 96}`} stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.8 * maskGloss} />
            </>
          )}
        </g>
        {peel > 0 && peel < 0.98 && (
          // curled edge of the peeling film
          <path d={`M${peelX} ${hyy - 110} Q ${peelX - 50} ${hyy} ${peelX} ${hyy + 110} Q ${peelX - 34} ${hyy} ${peelX} ${hyy - 110} Z`} fill="#FFFFFF" opacity={0.85} stroke="#E8B8CF" strokeWidth={3} />
        )}
      </g>
    ) : null;

  return (
    <svg width={w} height={w * 1.5} viewBox="0 0 400 600" style={{overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}}>
      <g transform={`translate(0 ${-hop})`}>
        {/* ponytail (behind the head) */}
        <path d={`M300 ${hyy - 90} C 400 ${hyy - 110}, 410 ${hyy + 40}, 360 ${hyy + 150} C 350 ${hyy + 60}, 330 ${hyy - 10}, 290 ${hyy - 40} Z`} fill="#4A2B22" {...S} strokeWidth={7} transform={`rotate(${Math.sin(t * 3 + seed) * 4} 300 ${hyy - 80})`} />
        <circle cx={306} cy={hyy - 82} r={20} fill="#FF6FA8" {...S} strokeWidth={6} />
        {/* legs */}
        {sit ? (
          <>
            <path d={`M170 ${500} Q 150 560 110 572`} {...S} strokeWidth={22} fill="none" />
            <path d={`M230 ${500} Q 250 560 290 572`} {...S} strokeWidth={22} fill="none" />
            <path d={`M170 ${500} Q 150 560 110 572`} stroke={skin} strokeWidth={12} fill="none" strokeLinecap="round" />
            <path d={`M230 ${500} Q 250 560 290 572`} stroke={skin} strokeWidth={12} fill="none" strokeLinecap="round" />
            <ellipse cx={100} cy={574} rx={26} ry={16} fill="#FF8FB8" {...S} strokeWidth={6} />
            <ellipse cx={300} cy={574} rx={26} ry={16} fill="#FF8FB8" {...S} strokeWidth={6} />
          </>
        ) : (
          <>
            {[172, 228].map((x) => (
              <g key={x}>
                <path d={`M${x} 470 L${x} 572`} {...S} strokeWidth={24} />
                <path d={`M${x} 470 L${x} 572`} stroke={skin} strokeWidth={13} strokeLinecap="round" />
                <ellipse cx={x + (x < 200 ? -6 : 6)} cy={582} rx={30} ry={16} fill="#FF8FB8" {...S} strokeWidth={6} />
              </g>
            ))}
          </>
        )}
        {/* dress */}
        <path d={`M150 ${316 + sitD} Q 200 ${300 + sitD} 250 ${316 + sitD} L 300 ${490 + sitD * 0.2} Q 200 ${520 + sitD * 0.2} 100 ${490 + sitD * 0.2} Z`} fill="#FFB8D2" {...S} strokeWidth={7} />
        <path d={`M108 ${470 + sitD * 0.2} Q 200 ${500 + sitD * 0.2} 292 ${470 + sitD * 0.2}`} stroke="#FFFFFF" strokeWidth={10} fill="none" />
        <path d={`M168 ${312 + sitD} L200 ${350 + sitD} L232 ${312 + sitD}`} fill="#FFFFFF" {...S} strokeWidth={6} />
        <circle cx={200} cy={366 + sitD} r={9} fill="#FF6FA8" {...S} strokeWidth={4} />
        {hL[1] > 360 && arm(hL[0], hL[1], -1)}
        {hR[1] > 360 && arm(hR[0], hR[1], 1)}
        {/* head */}
        <circle cx={200} cy={hyy} r={HR} fill={skin} {...S} strokeWidth={8} />
        {glow > 0 && (
          <>
            <circle cx={200} cy={hyy} r={HR} fill="url(#cglow)" opacity={glow} />
            <ellipse cx={130} cy={hyy - 70} rx={40} ry={18} fill="#FFFFFF" opacity={0.7 * glow} transform={`rotate(-30 130 ${hyy - 70})`} />
          </>
        )}
        <defs>
          <radialGradient id="cglow" cx="0.4" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.55} />
            <stop offset="1" stopColor="#FFD6E8" stopOpacity={0} />
          </radialGradient>
        </defs>
        {/* blush */}
        <ellipse cx={112} cy={hyy + 58} rx={30} ry={16} fill="#FF7FA8" opacity={tone === 'dull' ? 0.15 : tone === 'hot' ? 0.8 : 0.45} />
        <ellipse cx={288} cy={hyy + 58} rx={30} ry={16} fill="#FF7FA8" opacity={tone === 'dull' ? 0.15 : tone === 'hot' ? 0.8 : 0.45} />
        <Mask />
        <Eyes />
        <Brows />
        <Mouth />
        {/* bangs */}
        <path d={`M52 ${hyy - 10} C 50 ${hyy - 170}, 350 ${hyy - 170}, 348 ${hyy - 10} C 330 ${hyy - 70}, 300 ${hyy - 96}, 260 ${hyy - 100} C 250 ${hyy - 70}, 220 ${hyy - 76}, 210 ${hyy - 104} C 190 ${hyy - 70}, 150 ${hyy - 66}, 140 ${hyy - 100} C 100 ${hyy - 90}, 70 ${hyy - 60}, 52 ${hyy - 10} Z`} fill="#5A3328" {...S} strokeWidth={8} />
        <path d={`M120 ${hyy - 130} Q 170 ${hyy - 150} 220 ${hyy - 140}`} stroke="#8A5446" strokeWidth={10} fill="none" strokeLinecap="round" />
        {sweat && (
          <g>
            {[0, 1].map((j) => {
              const u = (t * 0.8 + j * 0.5) % 1;
              return <path key={j} d={`M${330 + j * 20} ${hyy - 40 + u * 80} q 12 22 0 30 q -12 -8 0 -30 Z`} fill="#8FD3FF" {...S} strokeWidth={4} opacity={1 - u * 0.6} />;
            })}
          </g>
        )}
        {tears > 0.3 &&
          [140, 260].map((x, j) => {
            const u = (t * 1.4 + j * 0.4) % 1;
            return <ellipse key={x} cx={x + (j ? 26 : -26)} cy={hyy + 50 + u * 70} rx={8} ry={12} fill="#9FDCFF" stroke={INK} strokeWidth={3} opacity={1 - u} />;
          })}
        {glow > 0 &&
          [
            [70, hyy - 120],
            [330, hyy - 70],
            [90, hyy + 110],
            [320, hyy + 120],
          ].map(([x, y], j) => {
            const s = (0.6 + 0.4 * Math.sin(t * 6 + j * 2)) * glow;
            return <path key={j} d={`M${x} ${y - 26 * s} L${x + 7 * s} ${y - 7 * s} L${x + 26 * s} ${y} L${x + 7 * s} ${y + 7 * s} L${x} ${y + 26 * s} L${x - 7 * s} ${y + 7 * s} L${x - 26 * s} ${y} L${x - 7 * s} ${y - 7 * s} Z`} fill="#FFFFFF" stroke="#FFC2DD" strokeWidth={3} />;
          })}
        {/* raised arms + props in front of the head */}
        {holding === 'wallet' && (
          <g transform={`translate(200 ${400 + sitD})`}>
            <rect x={-62} y={-40} width={124} height={80} rx={14} fill="#C98A5A" {...S} strokeWidth={6} />
            <path d="M-62 -10 L62 -10" {...S} strokeWidth={5} />
            <rect x={-30} y={-46} width={60} height={20} rx={6} fill="#F4E2C8" {...S} strokeWidth={4} />
            {/* moth flying out of the empty wallet */}
            <g transform={`translate(${20 + Math.sin(t * 3) * 14} ${-70 - ((t * 30) % 60)})`}>
              <path d="M0 0 q -16 -14 -24 2 q 12 8 24 -2 q 16 -14 24 2 q -12 8 -24 -2" fill="#DCD2C4" stroke={INK} strokeWidth={3} />
            </g>
          </g>
        )}
        {hL[1] <= 360 && arm(hL[0], hL[1], -1)}
        {hR[1] <= 360 && arm(hR[0], hR[1], 1)}
        {holding === 'brush' && (
          <g transform={`translate(${hR[0]} ${hR[1]}) rotate(-35)`}>
            <rect x={-12} y={0} width={24} height={120} rx={12} fill="#FF8FB8" {...S} strokeWidth={5} />
            <path d="M-26 0 Q -28 -60 0 -70 Q 28 -60 26 0 Z" fill="#F4F4FA" stroke={INK} strokeWidth={5} opacity={0.95} />
            <path d="M-12 -14 L -12 -50 M0 -14 L0 -56 M12 -14 L12 -50" stroke="#D6D6E6" strokeWidth={4} />
          </g>
        )}
      </g>
    </svg>
  );
};
