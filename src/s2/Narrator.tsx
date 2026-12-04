// Original narrator character for style 2 (flat cartoon, waist-up, holds a pointer stick).
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {INK} from './ui2';

export type Expr = 'normal' | 'shock' | 'smug' | 'think' | 'grin';
export type Gesture = 'up' | 'wave' | 'point' | 'down';

const SK = '#B9784F';
const SK_D = '#9A5F3B';
const HOOD = '#2E8C7A';
const HOOD_D = '#236E60';
const HAIR = '#1E1A1C';
const L = {stroke: INK, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

const Hand: React.FC<{g: Gesture; x: number; y: number; flip?: boolean}> = ({g, x, y, flip}) => {
  const sx = flip ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${sx} 1)`}>
      {g === 'up' && (
        <>
          <rect x={-34} y={-20} width={68} height={70} rx={26} fill={SK} {...L} />
          <rect x={-6} y={-92} width={26} height={84} rx={13} fill={SK} {...L} />
          <path d="M-34 8 Q-50 -6 -40 -24 Q-26 -26 -20 -12" fill={SK} {...L} />
        </>
      )}
      {g === 'wave' && (
        <>
          <rect x={-40} y={-30} width={80} height={80} rx={26} fill={SK} {...L} />
          {[-30, -10, 10, 30].map((fx, i) => (
            <rect key={i} x={fx - 10} y={-96 + Math.abs(i - 1.5) * 10} width={22} height={76} rx={11} fill={SK} {...L} />
          ))}
          <path d="M-40 10 Q-70 -10 -62 -34 Q-48 -36 -38 -14" fill={SK} {...L} />
        </>
      )}
      {g === 'point' && (
        <>
          <rect x={-34} y={-20} width={68} height={70} rx={26} fill={SK} {...L} />
          <rect x={4} y={-74} width={26} height={90} rx={13} fill={SK} transform="rotate(38 17 -30)" {...L} />
        </>
      )}
    </g>
  );
};

export const Narrator: React.FC<{
  expr?: Expr;
  gesture?: Gesture;
  talking?: boolean;
  width?: number;
}> = ({expr = 'normal', gesture = 'up', talking = false, width = 640}) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame * 0.12) * 4;
  const blink = frame % 105 < 4;
  const mouthOpen = talking ? 0.35 + 0.65 * Math.abs(Math.sin(frame * 0.9)) : 0;
  const stickSway = Math.sin(frame * 0.07) * 3;
  const browY = expr === 'shock' ? -14 : expr === 'think' ? -6 : 0;

  const eyes = () => {
    if (blink && expr !== 'shock')
      return <path d="M228 268 L268 268 M332 268 L372 268" fill="none" {...L} />;
    if (expr === 'smug')
      return (
        <>
          <path d="M226 270 Q248 256 270 270" fill="none" {...L} />
          <path d="M330 270 Q352 256 374 270" fill="none" {...L} />
          <path d="M228 262 L270 262 M330 262 L372 262" stroke={INK} strokeWidth={4} />
        </>
      );
    const r = expr === 'shock' ? 26 : 22;
    return (
      <>
        <ellipse cx={248} cy={268} rx={r} ry={r + 4} fill="#fff" {...L} strokeWidth={5} />
        <ellipse cx={352} cy={268} rx={r} ry={r + 4} fill="#fff" {...L} strokeWidth={5} />
        <circle cx={expr === 'think' ? 256 : 250} cy={expr === 'think' ? 260 : 270} r={expr === 'shock' ? 8 : 10} fill={INK} />
        <circle cx={expr === 'think' ? 360 : 354} cy={expr === 'think' ? 260 : 270} r={expr === 'shock' ? 8 : 10} fill={INK} />
      </>
    );
  };

  const mouth = () => {
    if (expr === 'shock') return <ellipse cx={300} cy={370} rx={26} ry={30 + mouthOpen * 6} fill="#5A1F25" {...L} />;
    if (mouthOpen > 0.05)
      return (
        <g>
          <path d={`M262 352 Q300 ${352 + 60 * mouthOpen} 338 352 Z`} fill="#5A1F25" {...L} />
          <path d={`M272 354 L328 354`} stroke="#fff" strokeWidth={8} />
        </g>
      );
    if (expr === 'smug') return <path d="M262 362 Q300 372 340 348" fill="none" {...L} />;
    if (expr === 'think') return <path d="M276 364 L324 360" fill="none" {...L} />;
    return <path d="M262 352 Q300 392 338 352 Z" fill="#5A1F25" {...L} />; // grin / normal
  };

  return (
    <svg width={width} height={width * (700 / 600)} viewBox="0 0 600 700" style={{overflow: 'visible'}}>
      <g transform={`translate(0 ${bob})`}>
        {/* pointer stick (behind hand) */}
        <g transform={`rotate(${-14 + stickSway} 118 520)`}>
          <rect x={110} y={120} width={16} height={420} rx={8} fill="#C9CED6" {...L} strokeWidth={5} />
          <rect x={106} y={110} width={24} height={34} rx={8} fill="#E8455A" {...L} strokeWidth={5} />
          <rect x={108} y={470} width={20} height={70} rx={8} fill="#E8455A" {...L} strokeWidth={5} />
        </g>
        {/* body / hoodie */}
        <path d="M50 700 C60 520 150 450 300 450 C450 450 540 520 550 700 Z" fill={HOOD} {...L} />
        <path d="M200 470 Q300 560 400 470" fill={HOOD_D} {...L} />
        <path d="M262 520 L256 600 M338 520 L344 600" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
        <circle cx={256} cy={606} r={8} fill="#fff" />
        <circle cx={344} cy={606} r={8} fill="#fff" />
        <path d="M190 640 L410 640" stroke={HOOD_D} strokeWidth={6} />
        {/* neck */}
        <path d="M255 390 L255 470 Q300 492 345 470 L345 390 Z" fill={SK_D} {...L} />
        {/* ears */}
        <ellipse cx={170} cy={290} rx={22} ry={34} fill={SK} {...L} />
        <ellipse cx={430} cy={290} rx={22} ry={34} fill={SK} {...L} />
        {/* head */}
        <path d="M178 240 C178 150 230 112 300 112 C370 112 422 150 422 240 C422 330 386 412 300 418 C214 412 178 330 178 240 Z" fill={SK} {...L} />
        {/* hair: curly top */}
        <path
          d="M172 248 C150 170 190 92 260 86 C276 60 330 58 350 82 C410 82 448 140 428 248 C414 210 402 186 380 172 C350 186 300 180 268 168 C240 186 206 196 172 248 Z"
          fill={HAIR}
          {...L}
        />
        {[200, 240, 282, 324, 366, 404].map((x, i) => (
          <circle key={i} cx={x} cy={110 + Math.abs(i - 2.5) * 14} r={26} fill={HAIR} />
        ))}
        {/* brows */}
        <path d={`M220 ${226 + browY} Q248 ${212 + browY} 274 ${224 + browY}`} fill="none" stroke={HAIR} strokeWidth={12} strokeLinecap="round" />
        <path
          d={`M326 ${224 + browY + (expr === 'smug' ? 8 : 0)} Q352 ${212 + browY} 380 ${226 + browY}`}
          fill="none"
          stroke={HAIR}
          strokeWidth={12}
          strokeLinecap="round"
        />
        {eyes()}
        {/* nose */}
        <path d="M298 284 Q284 322 296 330 Q308 334 316 326" fill="none" {...L} strokeWidth={5} />
        {mouth()}
        {/* cheeks */}
        <ellipse cx={218} cy={330} rx={18} ry={10} fill="#E0866B" opacity={0.45} />
        <ellipse cx={382} cy={330} rx={18} ry={10} fill="#E0866B" opacity={0.45} />
        {/* left forearm (holding stick) */}
        <path d="M86 700 L96 560 L160 560 L166 700 Z" fill={HOOD} {...L} />
        <rect x={84} y={480} width={76} height={92} rx={30} fill={SK} {...L} />
        <path d="M92 506 L152 506 M92 532 L152 532" stroke={SK_D} strokeWidth={4} />
        {/* right forearm + gesture */}
        {gesture !== 'down' && (
          <>
            <path d="M440 700 L450 560 L514 560 L520 700 Z" fill={HOOD} {...L} />
            <Hand g={gesture} x={482} y={520} />
          </>
        )}
      </g>
    </svg>
  );
};
