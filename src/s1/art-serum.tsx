// Style 1 art for the acne-serum video: user's character cutouts + shaded props.
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {F_LABEL, Grade} from './ui1';

const OL = '#2A170B';
const O = {stroke: OL, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

export const lerp = (t: number, a: number, b: number, x0: number, x1: number) =>
  interpolate(t, [a, b], [x0, x1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export type Who = 'yakin' | 'risau' | 'lelaki' | 'pakcik';
const CHAR: Record<Who, {file: string; aspect: number}> = {
  yakin: {file: 'serum/amina-yakin.png', aspect: 1190 / 1135},
  risau: {file: 'serum/amina-risau.png', aspect: 1222 / 1033},
  lelaki: {file: 'serum/lelaki.png', aspect: 1193 / 1090},
  pakcik: {file: 'serum/pakcik.png', aspect: 1465 / 1014},
};

/**
 * User's character (cutout bust). Bottom edge fades out so the cut-off body blends into the scene.
 * acne: 0..1 red bumps on cheeks (Amina only). talk: gentle bob.
 */
export const Char: React.FC<{who: Who; w?: number; acne?: number; acneSet?: number; flip?: boolean; talk?: boolean}> = ({who, w = 640, acne = 0, acneSet = 0, flip = false, talk = true}) => {
  const frame = useCurrentFrame();
  const c = CHAR[who];
  const h = w * c.aspect;
  const bob = talk ? Math.sin(frame * 0.12) * 5 : 0;
  // bump positions as fractions of the image box (cheeks / forehead / chin)
  const SPOTS: Record<string, [number, number, number][]> = {
    risau: [
      [0.3, 0.44, 1],
      [0.36, 0.5, 0.8],
      [0.74, 0.45, 1],
      [0.68, 0.52, 0.7],
      [0.5, 0.2, 0.8],
      [0.47, 0.58, 0.6],
    ],
    yakin: [
      [0.62, 0.37, 1],
      [0.67, 0.43, 0.8],
      [0.9, 0.38, 1],
      [0.75, 0.15, 0.8],
    ],
  };
  const spots = SPOTS[who] ?? [];
  return (
    <div style={{position: 'relative', width: w, height: h, transform: `translateY(${bob}px) ${flip ? 'scaleX(-1)' : ''}`}}>
      <Img
        src={staticFile(c.file)}
        style={{width: w, height: h, WebkitMaskImage: 'linear-gradient(180deg, #000 78%, transparent 100%)', maskImage: 'linear-gradient(180deg, #000 78%, transparent 100%)', filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.35))'}}
      />
      {acne > 0 &&
        spots.map(([x, y, s], i) => {
          // acneSet shifts which bumps are visible (for the "one heals, another pops" beat)
          const vis = acneSet === 0 ? 1 : acneSet === 1 ? (i % 2 ? 1 : 0) : i % 2 ? 0 : 1;
          const r = w * 0.022 * s;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x * w - r,
                top: y * h - r,
                width: r * 2,
                height: r * 2,
                borderRadius: '50%',
                background: 'radial-gradient(circle at 40% 35%, #FFB0A0 0%, #E0485A 45%, rgba(200,40,60,0.0) 100%)',
                boxShadow: `0 0 ${r * 1.2}px rgba(220,60,70,0.6)`,
                opacity: acne * vis,
                transition: 'none',
              }}
            />
          );
        })}
    </div>
  );
};

/** real product (cutout) floating with glow */
export const Serum: React.FC<{w?: number; glow?: boolean}> = ({w = 260, glow = true}) => {
  const frame = useCurrentFrame();
  const h = w * (2045 / 628);
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      {glow && <div style={{position: 'absolute', left: -w * 0.6, top: h * 0.2, width: w * 2.2, height: w * 2.2, borderRadius: '50%', background: 'radial-gradient(circle, rgba(140,255,120,0.55), transparent 65%)'}} />}
      <Img
        src={staticFile('serum/produk.png')}
        style={{position: 'absolute', width: w, height: h, transform: `translateY(${Math.sin(frame * 0.08) * 10}px) rotate(${Math.sin(frame * 0.05) * 3}deg)`, filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.45))'}}
      />
    </div>
  );
};

/** red pimple icon (shaded) */
export const Pimple: React.FC<{size?: number}> = ({size = 200}) => (
  <svg width={size} height={size} viewBox="0 0 200 200" style={{overflow: 'visible', filter: 'drop-shadow(0 10px 14px rgba(0,0,0,0.35))'}}>
    <defs>
      <radialGradient id="pskin" cx="50%" cy="40%" r="60%">
        <stop offset="0" stopColor="#F9D2B6" />
        <stop offset="1" stopColor="#D9A07C" />
      </radialGradient>
      <radialGradient id="pimp" cx="40%" cy="30%" r="70%">
        <stop offset="0" stopColor="#FFE4D0" />
        <stop offset="0.35" stopColor="#F06A6A" />
        <stop offset="1" stopColor="#B02A3A" />
      </radialGradient>
    </defs>
    <circle cx="100" cy="100" r="96" fill="url(#pskin)" {...O} />
    <ellipse cx="100" cy="108" rx="52" ry="46" fill="url(#pimp)" />
    <circle cx="92" cy="96" r="12" fill="#FFF6D8" />
  </svg>
);

/** foundation bottle */
export const Foundation: React.FC<{size?: number}> = ({size = 200}) => (
  <svg width={size} height={size * 1.5} viewBox="0 0 200 300" style={{overflow: 'visible', filter: 'drop-shadow(0 10px 14px rgba(0,0,0,0.35))'}}>
    <defs>
      <linearGradient id="fdn" x1="0" x2="1">
        <stop offset="0" stopColor="#C88A64" />
        <stop offset="0.5" stopColor="#F2C3A0" />
        <stop offset="1" stopColor="#B87A54" />
      </linearGradient>
    </defs>
    <rect x="70" y="10" width="60" height="70" rx="10" fill="#2B2B33" {...O} />
    <rect x="30" y="80" width="140" height="210" rx="26" fill="url(#fdn)" {...O} />
    <rect x="52" y="150" width="96" height="60" rx="8" fill="rgba(255,255,255,0.75)" />
  </svg>
);

/** concealer stick */
export const Concealer: React.FC<{size?: number}> = ({size = 160}) => (
  <svg width={size} height={size * 1.8} viewBox="0 0 160 288" style={{overflow: 'visible', filter: 'drop-shadow(0 10px 14px rgba(0,0,0,0.35))', transform: 'rotate(12deg)'}}>
    <defs>
      <linearGradient id="cnc" x1="0" x2="1">
        <stop offset="0" stopColor="#E0A880" />
        <stop offset="0.5" stopColor="#FAD6BA" />
        <stop offset="1" stopColor="#D09A72" />
      </linearGradient>
    </defs>
    <path d="M56 20 Q80 0 104 20 L104 90 L56 90 Z" fill="url(#cnc)" {...O} />
    <rect x="44" y="90" width="72" height="190" rx="12" fill="#E8E2EE" {...O} />
    <rect x="44" y="90" width="72" height="30" fill="#C8C0D4" {...O} />
  </svg>
);

/** phone showing a selfie frame of the confident Amina */
export const SelfiePhone: React.FC<{w?: number}> = ({w = 330}) => {
  const frame = useCurrentFrame();
  const h = w * 1.9;
  return (
    <div style={{width: w, height: h, borderRadius: 46, background: '#16161C', padding: 16, boxSizing: 'border-box', boxShadow: '0 24px 40px rgba(0,0,0,0.5)', transform: `rotate(${-6 + Math.sin(frame * 0.05) * 2}deg)`}}>
      <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 32, overflow: 'hidden', background: 'linear-gradient(180deg, #FFD6E6, #F7A8C8)'}}>
        <Img src={staticFile('serum/amina-yakin.png')} style={{position: 'absolute', left: -w * 0.05, bottom: -10, width: w * 1.05}} />
        <div style={{position: 'absolute', left: '50%', bottom: 22, width: 64, height: 64, marginLeft: -32, borderRadius: '50%', border: '6px solid #fff', background: 'rgba(255,255,255,0.35)'}} />
      </div>
    </div>
  );
};

/** cartoon bacteria (wobbly) */
export const Bacteria: React.FC<{size?: number; color?: string}> = ({size = 160, color = '#7ED957'}) => {
  const frame = useCurrentFrame();
  const pts = Array.from({length: 14}, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    const r = 60 + Math.sin(frame * 0.2 + i * 1.7) * 6;
    return `${80 + Math.cos(a) * r},${80 + Math.sin(a) * r}`;
  }).join(' ');
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" style={{overflow: 'visible', filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.35))'}}>
      <polygon points={pts} fill={color} stroke={OL} strokeWidth={4} strokeLinejoin="round" />
      <circle cx="62" cy="72" r="10" fill="#fff" />
      <circle cx="98" cy="72" r="10" fill="#fff" />
      <circle cx="64" cy="74" r="5" fill="#111" />
      <circle cx="100" cy="74" r="5" fill="#111" />
      <path d="M60 104 Q80 92 100 104" fill="none" stroke={OL} strokeWidth={4} strokeLinecap="round" />
    </svg>
  );
};

/** oil drop */
export const Oil: React.FC<{size?: number}> = ({size = 140}) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 120 156" style={{filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.35))'}}>
    <defs>
      <radialGradient id="oil" cx="35%" cy="55%" r="65%">
        <stop offset="0" stopColor="#FFF2A0" />
        <stop offset="1" stopColor="#E0A820" />
      </radialGradient>
    </defs>
    <path d="M60 8 Q108 80 108 104 Q108 148 60 148 Q12 148 12 104 Q12 80 60 8 Z" fill="url(#oil)" {...O} />
    <ellipse cx="42" cy="100" rx="9" ry="18" fill="#fff" opacity={0.8} />
  </svg>
);

/** hormone wave icon */
export const Hormone: React.FC<{size?: number}> = ({size = 170}) => {
  const frame = useCurrentFrame();
  const d = Array.from({length: 9}, (_, i) => `${i === 0 ? 'M' : 'L'}${10 + i * 20} ${85 + Math.sin(frame * 0.2 + i) * 40 * (i % 2 ? 1 : -1)}`).join(' ');
  return (
    <svg width={size} height={size} viewBox="0 0 180 170" style={{filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.35))'}}>
      <circle cx="90" cy="85" r="80" fill="#F4E6FF" stroke={OL} strokeWidth={4} />
      <path d={d} fill="none" stroke="#9A4CE0" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** clogged pore cross-section */
export const Pore: React.FC<{size?: number}> = ({size = 190}) => (
  <svg width={size} height={size} viewBox="0 0 190 190" style={{filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.35))'}}>
    <circle cx="95" cy="95" r="88" fill="#F6CDB0" stroke={OL} strokeWidth={4} />
    <path d="M20 70 Q95 60 170 70" stroke="#D99A78" strokeWidth={6} fill="none" />
    <path d="M78 66 Q72 130 95 160 Q118 130 112 66 Z" fill="#E8B090" stroke={OL} strokeWidth={4} />
    <circle cx="95" cy="80" r="16" fill="#3A2A20" />
    <ellipse cx="95" cy="122" rx="14" ry="22" fill="#F2D070" />
  </svg>
);

/** night sky backdrop (moon + stars) */
export const Night: React.FC<{p?: number}> = ({p = 0}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${p > 0.5 ? '#6FB6E8' : '#0E1838'} 0%, ${p > 0.5 ? '#FFD9A8' : '#2A2E5A'} 100%)`}}>
      {p <= 0.5 &&
        Array.from({length: 26}, (_, i) => (
          <div key={i} style={{position: 'absolute', left: (i * 137) % 1040, top: 120 + ((i * 251) % 900), width: 6, height: 6, borderRadius: 3, background: '#fff', opacity: 0.4 + 0.6 * Math.abs(Math.sin(frame * 0.05 + i))}} />
        ))}
      <div style={{position: 'absolute', left: 760, top: 300, width: 170, height: 170, borderRadius: '50%', background: p > 0.5 ? '#FFE58A' : '#F4F0D8', boxShadow: `0 0 80px ${p > 0.5 ? '#FFD84A' : '#F4F0D8'}`}} />
      <Grade />
    </AbsoluteFill>
  );
};

/** bedroom with mirror light */
export const Bedroom: React.FC = () => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, #FFE7CF 0%, #F7CFA8 62%, #B98A62 62%, #8A603E 100%)'}}>
    <div style={{position: 'absolute', left: 80, top: 360, width: 300, height: 400, borderRadius: 20, background: 'linear-gradient(160deg, #BFE8FF, #FFF6E0)', border: '14px solid #fff', boxShadow: '0 0 80px rgba(255,240,200,0.9)'}} />
    <div style={{position: 'absolute', left: 120, top: 380, width: 90, height: 360, background: 'linear-gradient(90deg, rgba(255,255,255,0.6), transparent)', transform: 'skewX(-12deg)'}} />
    <Grade />
  </AbsoluteFill>
);

/** text chip with strike-through (✕ list) */
export const XChip: React.FC<{text: string; struck?: number}> = ({text, struck = 1}) => (
  <div style={{position: 'relative', display: 'inline-block', background: 'rgba(255,255,255,0.95)', borderRadius: 999, padding: '12px 34px', fontFamily: F_LABEL, fontWeight: 900, fontSize: 46, color: '#111', boxShadow: '0 10px 20px rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>
    <span style={{color: '#E8263A', marginRight: 14}}>✕</span>
    {text}
    <div style={{position: 'absolute', left: 80, top: '52%', height: 6, width: `calc(${struck * 100}% - 110px)`, background: '#E8263A', borderRadius: 3}} />
  </div>
);
