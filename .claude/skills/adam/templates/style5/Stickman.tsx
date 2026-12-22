// Stickman — our own 2D character in the "big round head + capsule body + stick legs" style.
// Same 400×820 box as Girl (feet at the bottom), so it drops into Placed/Ch layouts.
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';

const INK = '#141414';
export type SExpr = 'neutral' | 'happy' | 'smug' | 'shock' | 'angry' | 'sad' | 'think';
type P = [number, number];
export const SHAND: Record<string, [P, P]> = {
  down: [[120, 520], [280, 520]],
  hips: [[118, 440], [282, 440]],
  wave: [[120, 520], [340, 190]],
  point: [[120, 520], [380, 330]],
  hold: [[120, 520], [285, 400]],
  holdBoth: [[150, 410], [250, 410]],
  cheeks: [[92, 215], [308, 215]],
  scratch: [[120, 520], [300, 70]],
  chin: [[120, 520], [215, 300]],
  cross: [[245, 390], [155, 390]],
  up: [[70, 150], [330, 150]],
};
export type Pose = {t: number; h: keyof typeof SHAND};
type Outfit = {body: string; pattern?: 'stripes' | 'armor' | 'plain' | 'check'; trim?: string; belt?: string};
export const OUTFITS: Record<string, Outfit> = {
  ronin: {body: '#3FBFA0', pattern: 'stripes', trim: '#2A8C74', belt: '#5A3A22'},
  armor: {body: '#C8432E', pattern: 'armor', trim: '#1A1A1A', belt: '#E8C35A'},
  lord: {body: '#6B2E6E', pattern: 'plain', trim: '#E8C35A', belt: '#C8432E'},
  villager: {body: '#C9B48A', pattern: 'check', trim: '#8A7450', belt: '#5A3A22'},
  navy: {body: '#2E3E66', pattern: 'stripes', trim: '#1B2644', belt: '#C8432E'},
};
export type Hat = 'topknot' | 'kasa' | 'band' | 'bald' | 'hair';

const S = {stroke: INK, strokeWidth: 9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};

export const Stickman: React.FC<{
  w: number;
  expr?: SExpr;
  outfit?: keyof typeof OUTFITS;
  hat?: Hat;
  poses?: Pose[];
  look?: number;
  talk?: boolean;
  sweat?: boolean;
  blush?: boolean;
  walk?: number; // walk cycle speed (0 = still)
  flip?: boolean;
  seed?: number;
}> = ({w, expr = 'neutral', outfit = 'ronin', hat = 'topknot', poses = [{t: 0, h: 'down'}], look = 0, talk, sweat, blush, walk = 0, flip, seed = 0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const o = OUTFITS[outfit];

  // pose blending (ease over 0.25s from previous pose)
  let i = 0;
  for (let k = 0; k < poses.length; k++) if (t >= poses[k].t) i = k;
  const cur = SHAND[poses[i].h];
  const prev = SHAND[poses[Math.max(0, i - 1)].h];
  const kk = Math.min(1, (t - poses[i].t) / 0.25);
  const e = kk * kk * (3 - 2 * kk);
  const mix = (a: P, b: P): P => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
  const L = mix(prev[0], cur[0]);
  const R = mix(prev[1], cur[1]);
  // idle breathing / hand sway
  const br = Math.sin(t * 2.2 + seed) * 4;
  const sw = Math.sin(t * 1.7 + seed) * 5;
  const hL: P = [L[0] + sw * 0.5, L[1] + br];
  const hR: P = [R[0] - sw * 0.5, R[1] + br + (poses[i].h === 'wave' ? Math.sin(t * 9) * 14 : 0)];

  // walk cycle
  const ph = t * walk * 7;
  const lx = walk ? Math.sin(ph) * 38 : 0;
  const lift = (a: number) => (walk ? Math.max(0, Math.sin(a)) * 18 : 0);
  const bob = walk ? Math.abs(Math.sin(ph)) * 10 : 0;

  // blink + talk
  const blink = (t + seed * 0.7) % 3.3 < 0.12;
  const mouthOpen = talk ? (Math.sin(t * 22) + Math.sin(t * 13)) * 0.5 > 0 : false;
  const px = look * 10;
  const hy = 172 + br * 0.4 - bob; // head centre y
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
    if (blink || expr === 'happy')
      return (
        <>
          {[158, 242].map((x) => (
            <path key={x} d={expr === 'happy' ? `M${x - 18} ${ey + 6} Q${x} ${ey - 16} ${x + 18} ${ey + 6}` : `M${x - 16} ${ey} L${x + 16} ${ey}`} fill="none" {...S} strokeWidth={7} />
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
    const b = (x: number, d: number, tilt: number) => <path key={x} d={`M${x - 22} ${ey - 30 + d + tilt} L${x + 22} ${ey - 30 + d - tilt}`} {...S} strokeWidth={7} />;
    if (expr === 'angry') return <>{[b(158, 6, -9), b(242, 6, 9)]}</>;
    if (expr === 'sad') return <>{[b(158, -2, 7), b(242, -2, -7)]}</>;
    if (expr === 'shock') return <>{[b(155, -18, 0), b(245, -18, 0)]}</>;
    if (expr === 'smug') return <>{[b(158, 2, 0), b(242, -8, 5)]}</>;
    if (expr === 'think') return <>{[b(158, 0, -4), b(242, -6, 4)]}</>;
    return <>{[b(158, 0, 0), b(242, 0, 0)]}</>;
  };
  const Mouth = () => {
    const my = hy + 58;
    if (expr === 'shock') return <ellipse cx={200} cy={my + 4} rx={16} ry={mouthOpen ? 24 : 20} fill={INK} />;
    if (expr === 'angry')
      return (
        <g>
          <path d={`M168 ${my - 6} Q200 ${my - 16} 232 ${my - 6} L228 ${my + 20} Q200 ${my + 28} 172 ${my + 20} Z`} fill="#7A1E1E" {...S} strokeWidth={6} />
          <path d={`M172 ${my - 4} L228 ${my - 4} L224 ${my + 6} L176 ${my + 6} Z`} fill="#fff" />
        </g>
      );
    if (mouthOpen) return <path d={`M176 ${my - 6} Q200 ${my - 8} 224 ${my - 6} Q200 ${my + 26} 176 ${my - 6} Z`} fill="#7A1E1E" {...S} strokeWidth={6} />;
    if (expr === 'happy') return <path d={`M170 ${my - 8} Q200 ${my + 26} 230 ${my - 8}`} fill="none" {...S} strokeWidth={7} />;
    if (expr === 'smug') return <path d={`M178 ${my} Q205 ${my + 10} 228 ${my - 10}`} fill="none" {...S} strokeWidth={7} />;
    if (expr === 'sad') return <path d={`M178 ${my + 8} Q200 ${my - 10} 222 ${my + 8}`} fill="none" {...S} strokeWidth={7} />;
    return <path d={`M184 ${my} L216 ${my}`} {...S} strokeWidth={7} />;
  };
  const Hair = () => {
    if (hat === 'topknot')
      return (
        <g>
          <path d={`M90 ${hy - 43} A118 118 0 0 1 310 ${hy - 43} Q262 ${hy - 70} 200 ${hy - 66} Q138 ${hy - 70} 90 ${hy - 43} Z`} fill={INK} />
          <rect x={184} y={hy - 156} width={32} height={44} rx={12} fill={INK} />
          <rect x={178} y={hy - 128} width={40} height={10} rx={4} fill="#E8C35A" />
        </g>
      );
    if (hat === 'hair')
      return <path d={`M92 ${hy - 20} Q100 ${hy - 140} 210 ${hy - 128} Q300 ${hy - 120} 306 ${hy - 40} Q260 ${hy - 90} 200 ${hy - 84} Q150 ${hy - 70} 120 ${hy - 40} Z`} fill={INK} />;
    if (hat === 'band')
      return (
        <g>
          <path d={`M84 ${hy - 50} Q200 ${hy - 92} 316 ${hy - 50} L316 ${hy - 26} Q200 ${hy - 66} 84 ${hy - 26} Z`} fill="#fff" {...S} strokeWidth={6} />
          <circle cx={200} cy={hy - 62} r={11} fill="#D83A2E" />
          <path d={`M312 ${hy - 40} l40 ${12 + Math.sin(t * 6) * 6} M312 ${hy - 36} l34 ${28 + Math.sin(t * 6 + 1) * 6}`} {...S} strokeWidth={7} stroke="#fff" />
        </g>
      );
    if (hat === 'kasa')
      return (
        <g>
          <path d={`M40 ${hy - 70} L200 ${hy - 175} L360 ${hy - 70} Q200 ${hy - 50} 40 ${hy - 70} Z`} fill="#D8B46A" {...S} strokeWidth={7} />
          {[0, 1, 2, 3].map((k) => (
            <path key={k} d={`M200 ${hy - 175} L${90 + k * 75} ${hy - 64}`} stroke="#A9843E" strokeWidth={4} />
          ))}
        </g>
      );
    return null;
  };

  // body pattern
  const pat = () => {
    if (o.pattern === 'stripes') return Array.from({length: 7}, (_, k) => <line key={k} x1={148 + k * 17} y1={280} x2={148 + k * 17} y2={560} stroke={o.trim} strokeWidth={5} />);
    if (o.pattern === 'armor')
      return Array.from({length: 6}, (_, r) => (
        <g key={r}>
          <line x1={130} y1={300 + r * 40} x2={270} y2={300 + r * 40} stroke={o.trim} strokeWidth={5} />
          {Array.from({length: 7}, (_, c) => (
            <circle key={c} cx={150 + c * 17} cy={318 + r * 40} r={3.5} fill="#F2E2B0" />
          ))}
        </g>
      ));
    if (o.pattern === 'check')
      return Array.from({length: 6}, (_, k) => (
        <g key={k}>
          <line x1={130} y1={300 + k * 45} x2={270} y2={300 + k * 45} stroke={o.trim} strokeWidth={4} />
          <line x1={150 + k * 22} y1={270} x2={150 + k * 22} y2={570} stroke={o.trim} strokeWidth={4} />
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
  const shY = 320 - bob;
  return (
    <svg width={w} height={w * 2.05} viewBox="0 0 400 820" style={{overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}}>
      {/* legs */}
      <path d={`M178 ${560 - bob} L${172 + lx} ${800 - lift(ph)}`} {...S} strokeWidth={10} fill="none" />
      <path d={`M222 ${560 - bob} L${228 - lx} ${800 - lift(ph + Math.PI)}`} {...S} strokeWidth={10} fill="none" />
      <ellipse cx={164 + lx} cy={804 - lift(ph)} rx={20} ry={9} fill={INK} />
      <ellipse cx={236 - lx} cy={804 - lift(ph + Math.PI)} rx={20} ry={9} fill={INK} />
      {/* back arm (left) */}
      {arm(140, shY, hL, -1)}
      {/* body */}
      <g transform={`translate(0 ${-bob})`}>
        <clipPath id={`bc${seed}`}>
          <rect x={130} y={265} width={140} height={310} rx={66} />
        </clipPath>
        <rect x={130} y={265} width={140} height={310} rx={66} fill={o.body} />
        <g clipPath={`url(#bc${seed})`}>
          {pat()}
          <path d="M150 265 L200 340 L250 265" fill="none" stroke="#F4EEDD" strokeWidth={12} />
          <rect x={130} y={455} width={140} height={22} fill={o.belt} />
        </g>
        <rect x={130} y={265} width={140} height={310} rx={66} fill="none" {...S} strokeWidth={8} />
      </g>
      {/* head */}
      <circle cx={200} cy={hy} r={118} fill="#FBF8F2" {...S} strokeWidth={9} />
      <Hair />
      <Brows />
      <Eyes />
      <Mouth />
      {blush && [148, 252].map((x) => <ellipse key={x} cx={x} cy={hy + 36} rx={20} ry={9} fill="#F08A8A" opacity={0.7} />)}
      {sweat && <path d={`M300 ${hy - 50} q14 24 0 34 q-14 -10 0 -34 Z`} fill="#7CC8F2" {...S} strokeWidth={5} transform={`translate(0 ${(t * 40) % 30})`} />}
      {/* front arm (right) */}
      {arm(260, shY, hR, 1)}
    </svg>
  );
};
