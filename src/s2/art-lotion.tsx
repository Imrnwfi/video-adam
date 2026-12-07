// Flat Style 2 doodles for the PDRN lotion video. INK 5px outlines.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {F_SANS, INK} from './ui2';

const L = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/** rotating DNA helix (PDRN = salmon DNA) */
export const Dna: React.FC<{size?: number}> = ({size = 300}) => {
  const frame = useCurrentFrame();
  const ph = frame * 0.12;
  const rows = Array.from({length: 11}, (_, i) => i);
  return (
    <svg width={size * 0.6} height={size} viewBox="0 0 180 300" style={{overflow: 'visible'}}>
      {rows.map((i) => {
        const y = 20 + i * 26;
        const a = Math.sin(ph + i * 0.6) * 60;
        const front = Math.cos(ph + i * 0.6) > 0;
        return (
          <g key={i}>
            <line x1={90 - a} y1={y} x2={90 + a} y2={y} stroke={INK} strokeWidth={5} />
            <circle cx={90 - a} cy={y} r={13} fill={front ? '#FF6B9A' : '#C9476F'} {...L} strokeWidth={4} />
            <circle cx={90 + a} cy={y} r={13} fill={front ? '#7FE3F2' : '#4FAFC0'} {...L} strokeWidth={4} />
          </g>
        );
      })}
    </svg>
  );
};

/** water droplet (moisture) with a smile */
export const Droplet: React.FC<{size?: number}> = ({size = 220}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 200 250" style={{overflow: 'visible', transform: `translateY(${Math.sin(frame * 0.12) * 8}px)`}}>
      <path d="M100 10 Q180 120 180 160 Q180 240 100 240 Q20 240 20 160 Q20 120 100 10 Z" fill="#6EC8FF" {...L} strokeWidth={7} />
      <ellipse cx="62" cy="150" rx="14" ry="30" fill="#fff" opacity={0.7} />
      <circle cx="80" cy="170" r="8" fill={INK} />
      <circle cx="124" cy="170" r="8" fill={INK} />
      <path d="M84 196 Q102 212 120 196" fill="none" {...L} />
    </svg>
  );
};

/** generic skincare pile (jar + tube + dropper), all un-branded */
export const SkincarePile: React.FC<{size?: number}> = ({size = 420}) => (
  <svg width={size} height={size * 0.75} viewBox="0 0 400 300" style={{overflow: 'visible'}}>
    <ellipse cx="200" cy="288" rx="180" ry="12" fill="rgba(0,0,0,0.25)" />
    <rect x="30" y="130" width="120" height="150" rx="16" fill="#FFE1EC" {...L} />
    <rect x="22" y="104" width="136" height="40" rx="10" fill="#FF8FB8" {...L} />
    <rect x="170" y="40" width="70" height="240" rx="14" fill="#E9F9EE" {...L} />
    <rect x="184" y="10" width="42" height="38" rx="8" fill="#5BE08A" {...L} />
    <rect x="262" y="150" width="110" height="130" rx="20" fill="#FFF3C9" {...L} />
    <path d="M300 150 L300 90 Q300 70 317 70 Q334 70 334 90 L334 150" fill="#F2B53A" {...L} />
  </svg>
);

/** big text pill for ingredients/specs */
export const Pill: React.FC<{text: string; sub?: string; color?: string}> = ({text, sub, color = '#fff'}) => (
  <div style={{background: color, border: `6px solid ${INK}`, borderRadius: 30, padding: '16px 34px', boxShadow: `10px 12px 0 rgba(0,0,0,0.25)`, textAlign: 'center', fontFamily: F_SANS, color: INK}}>
    <div style={{fontWeight: 900, fontSize: 64, lineHeight: 1}}>{text}</div>
    {sub && <div style={{fontWeight: 800, fontSize: 36, marginTop: 6}}>{sub}</div>}
  </div>
);
