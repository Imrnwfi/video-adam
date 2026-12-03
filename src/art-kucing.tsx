import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C} from './ui';

const S = {stroke: C.ink, strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
const ORANGE = '#EBA75E';
const STRIPE = '#C47A35';
const CREAM = '#FBEBD3';

/**
 * Sitting orange cat (front view).
 * blink: 0 open .. 1 closed. perk: ears taller (0..1). whiskers: highlight whiskers in yellow.
 * face: crop to the head only (close-up). look: pupil offset x (-1..1).
 */
export const Cat: React.FC<{
  size?: number;
  blink?: number;
  perk?: number;
  whiskers?: boolean;
  face?: boolean;
  look?: number;
  tail?: boolean;
}> = ({size = 420, blink = 0, perk = 0, whiskers = false, face = false, look = 0, tail = true}) => {
  const frame = useCurrentFrame();
  const wag = Math.sin(frame * 0.08) * 8;
  const vb = face ? '50 10 300 270' : '0 0 400 460';
  const h = face ? size * (270 / 300) : size * (460 / 400);
  const earH = 70 + perk * 26;
  const eyeRy = Math.max(0.01, 1 - blink);
  const Eye = ({cx}: {cx: number}) =>
    blink > 0.92 ? (
      <path d={`M${cx - 22} 150 Q${cx} 164 ${cx + 22} 150`} fill="none" {...S} />
    ) : (
      <g transform={`translate(${cx} 148) scale(1 ${eyeRy})`}>
        <ellipse cx={0} cy={0} rx={22} ry={24} fill="#D8E86A" {...S} strokeWidth={4} />
        <ellipse cx={look * 8} cy={0} rx={7} ry={18} fill={C.ink} />
        <circle cx={look * 8 + 5} cy={-8} r={4} fill="#fff" />
      </g>
    );
  return (
    <svg width={size} height={h} viewBox={vb} style={{overflow: 'visible'}}>
      {!face && (
        <>
          {/* tail */}
          {tail && (
            <path
              d={`M300 420 C380 420 ${390 + wag} 340 ${350 + wag} 290`}
              fill="none"
              stroke={C.ink}
              strokeWidth={34}
              strokeLinecap="round"
            />
          )}
          {tail && (
            <path
              d={`M300 420 C380 420 ${390 + wag} 340 ${350 + wag} 290`}
              fill="none"
              stroke={ORANGE}
              strokeWidth={24}
              strokeLinecap="round"
            />
          )}
          {/* body */}
          <path d="M110 430 C90 330 120 240 200 240 C280 240 310 330 290 430 Z" fill={ORANGE} {...S} />
          <path d="M160 430 C150 350 170 290 200 290 C230 290 250 350 240 430 Z" fill={CREAM} />
          <path d="M120 330 L150 336 M116 370 L148 372 M284 330 L252 336 M286 370 L254 372" stroke={STRIPE} strokeWidth={7} strokeLinecap="round" />
          {/* paws */}
          <ellipse cx="165" cy="430" rx="34" ry="20" fill={CREAM} {...S} />
          <ellipse cx="235" cy="430" rx="34" ry="20" fill={CREAM} {...S} />
        </>
      )}
      {/* ears */}
      <path d={`M98 120 L92 ${120 - earH} L170 82 Z`} fill={ORANGE} {...S} />
      <path d={`M302 120 L308 ${120 - earH} L230 82 Z`} fill={ORANGE} {...S} />
      <path d={`M110 108 L108 ${118 - earH * 0.7} L152 88 Z`} fill="#F2B3A8" />
      <path d={`M290 108 L292 ${118 - earH * 0.7} L248 88 Z`} fill="#F2B3A8" />
      {/* head */}
      <ellipse cx="200" cy="160" rx="112" ry="96" fill={ORANGE} {...S} />
      <path d="M176 72 L182 100 M200 66 L200 98 M224 72 L218 100" stroke={STRIPE} strokeWidth={7} strokeLinecap="round" />
      <ellipse cx="200" cy="208" rx="52" ry="36" fill={CREAM} />
      <Eye cx={156} />
      <Eye cx={244} />
      {/* nose + mouth */}
      <path d="M190 190 L210 190 L200 202 Z" fill="#E98A8A" {...S} strokeWidth={3} />
      <path d="M200 202 Q200 216 186 218 M200 202 Q200 216 214 218" fill="none" {...S} strokeWidth={4} />
      {/* whiskers */}
      {[
        'M150 200 L40 186',
        'M150 210 L34 214',
        'M152 220 L46 240',
        'M250 200 L360 186',
        'M250 210 L366 214',
        'M248 220 L354 240',
      ].map((d) => (
        <g key={d}>
          {whiskers && <path d={d} stroke="#F6DB4C" strokeWidth={16} strokeLinecap="round" opacity={0.85} />}
          <path d={d} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
};

/** expanding sound-wave arcs, emitted to the right of (0,0) */
export const Waves: React.FC<{strength?: number; dir?: 1 | -1}> = ({strength = 1, dir = 1}) => {
  const frame = useCurrentFrame();
  return (
    <svg width="260" height="260" viewBox="-130 -130 260 260" style={{overflow: 'visible'}}>
      {[0, 1, 2].map((i) => {
        const p = ((frame * 0.03 + i / 3) % 1);
        const r = 20 + p * 100;
        return (
          <path
            key={i}
            d={`M${dir * r * 0.5} ${-r * 0.85} A ${r} ${r} 0 0 ${dir === 1 ? 1 : 0} ${dir * r * 0.5} ${r * 0.85}`}
            fill="none"
            stroke="#6B5BA8"
            strokeWidth={6}
            strokeLinecap="round"
            opacity={(1 - p) * strength}
          />
        );
      })}
    </svg>
  );
};

/** tiny mouse doodle */
export const Mouse: React.FC = () => (
  <svg width="150" height="100" viewBox="0 0 150 100">
    <path d="M20 80 C10 90 0 70 10 64" fill="none" {...S} strokeWidth={4} />
    <path d="M20 80 C30 40 90 34 120 64 L136 72 L118 82 Z" fill="#B9B3AC" {...S} strokeWidth={4} />
    <circle cx="88" cy="46" r="16" fill="#D6CFC7" {...S} strokeWidth={4} />
    <circle cx="112" cy="68" r="4" fill={C.ink} />
  </svg>
);

/** comparison bar ("sensitiviti") – no numbers, just relative */
export const Bars: React.FC<{a: number; b: number}> = ({a, b}) => (
  <svg width="760" height="260" viewBox="0 0 760 260">
    <text x="0" y="70" fontFamily="Kalam, cursive" fontWeight={700} fontSize="44" fill={C.ink}>
      manusia
    </text>
    <rect x="200" y="30" width={300 * a} height="56" rx="10" fill="#CFC4EE" {...S} />
    <text x="0" y="190" fontFamily="Kalam, cursive" fontWeight={700} fontSize="44" fill={C.ink}>
      kucing
    </text>
    <rect x="200" y="150" width={540 * b} height="56" rx="10" fill="#EBA75E" {...S} />
  </svg>
);

/** two boxes with a gap; cat whisker-width guide lines */
export const Gap: React.FC<{fit: number}> = ({fit}) => (
  <svg width="900" height="420" viewBox="0 0 900 420">
    <rect x="80" y="60" width="300" height="340" fill="#D9B98C" {...S} />
    <path d="M80 120 L380 120" stroke="#B8946A" strokeWidth={5} />
    <rect x="560" y="60" width="300" height="340" fill="#D9B98C" {...S} />
    <path d="M560 120 L860 120" stroke="#B8946A" strokeWidth={5} />
    {/* gap measurement */}
    <path d="M392 230 L548 230" stroke={fit > 0.5 ? '#3E9B4F' : C.red} strokeWidth={6} strokeDasharray="14 10" opacity={fit > 0 ? 1 : 0} />
    <path d="M392 210 L392 250 M548 210 L548 250" stroke={fit > 0.5 ? '#3E9B4F' : C.red} strokeWidth={6} opacity={fit > 0 ? 1 : 0} />
  </svg>
);

export const Heart: React.FC<{size?: number}> = ({size = 70}) => {
  const frame = useCurrentFrame();
  const s = 1 + Math.sin(frame * 0.2) * 0.06;
  return (
    <svg width={size} height={size} viewBox="0 0 70 64" style={{transform: `scale(${s})`}}>
      <path d="M35 60 C10 42 2 30 4 18 C6 6 22 0 35 14 C48 0 64 6 66 18 C68 30 60 42 35 60 Z" fill="#E9706A" {...S} strokeWidth={4} />
    </svg>
  );
};

/** thought bubble with content */
export const Thought: React.FC<{children?: React.ReactNode; w?: number}> = ({children, w = 300}) => (
  <div style={{position: 'relative', width: w}}>
    <div
      style={{
        background: '#fff',
        border: `5px solid ${C.ink}`,
        borderRadius: '50%',
        height: w * 0.62,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Kalam, cursive',
        fontWeight: 700,
        fontSize: 70,
        color: C.ink,
      }}
    >
      {children}
    </div>
    <div style={{position: 'absolute', left: 30, bottom: -36, width: 34, height: 34, borderRadius: '50%', background: '#fff', border: `5px solid ${C.ink}`}} />
    <div style={{position: 'absolute', left: 4, bottom: -66, width: 20, height: 20, borderRadius: '50%', background: '#fff', border: `4px solid ${C.ink}`}} />
  </div>
);
