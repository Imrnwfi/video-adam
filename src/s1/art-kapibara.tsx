// Shaded (semi-realistic) vector art for the kapibara video — Style 1: gradients + thin dark outlines.
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {F_LABEL} from './ui1';

const OL = '#2A170B';
const O = {stroke: OL, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

const FurDefs: React.FC<{id: string}> = ({id}) => (
  <defs>
    <linearGradient id={`${id}f`} x1="0" y1="0" x2="0.3" y2="1">
      <stop offset="0" stopColor="#C08A55" />
      <stop offset="0.6" stopColor="#9A6636" />
      <stop offset="1" stopColor="#6B4220" />
    </linearGradient>
    <linearGradient id={`${id}d`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#8A5A30" />
      <stop offset="1" stopColor="#5A3618" />
    </linearGradient>
    <radialGradient id={`${id}s`} cx="40%" cy="20%" r="60%">
      <stop offset="0" stopColor="#fff" stopOpacity={0.3} />
      <stop offset="1" stopColor="#fff" stopOpacity={0} />
    </radialGradient>
  </defs>
);

/**
 * Capybara, side view facing right. viewBox 400x280.
 * eyes: chill | open | shock. swim: no legs / no shadow. orange: orange on head. bird: bird perched on back.
 */
export const Kapibara: React.FC<{
  size?: number;
  eyes?: 'chill' | 'open' | 'shock';
  swim?: boolean;
  orange?: boolean;
  bird?: boolean;
  flip?: boolean;
  bob?: boolean;
  walk?: number | null;
  id?: string;
}> = ({size = 400, eyes = 'chill', swim = false, orange = false, bird = false, flip = false, bob = true, walk = null, id = 'kp'}) => {
  const frame = useCurrentFrame();
  const y = bob ? Math.sin(frame * 0.12) * (swim ? 6 : 2.5) : 0;
  const ear = Math.sin(frame * 0.09) * 4;
  const blink = frame % 120 < 5;
  const leg = (i: number) => (walk === null ? 0 : Math.sin(walk * Math.PI * 2 + (i % 2) * Math.PI) * 14);
  return (
    <svg width={size} height={size * 0.7} viewBox="0 0 400 280" style={{overflow: 'visible', transform: `translateY(${y}px) scaleX(${flip ? -1 : 1})`}}>
      <FurDefs id={id} />
      {!swim && (
        <>
          <ellipse cx="200" cy="270" rx="170" ry="14" fill="rgba(0,0,0,0.28)" />
          {[72, 122, 232, 282].map((x, i) => (
            <g key={x} transform={`rotate(${leg(i)} ${x + 19} 206)`}>
              <rect x={x} y="196" width="38" height="70" rx="15" fill={i % 2 ? `url(#${id}f)` : `url(#${id}d)`} {...O} />
              <path d={`M${x + 6} 262 l6 6 M${x + 18} 264 l0 6 M${x + 30} 262 l-6 6`} stroke={OL} strokeWidth={2} />
            </g>
          ))}
        </>
      )}
      <path d="M38 160 Q26 70 140 58 L270 62 Q332 70 332 150 Q332 232 250 234 L110 234 Q42 232 38 160 Z" fill={`url(#${id}f)`} {...O} />
      {/* fur strokes */}
      {[70, 110, 150, 190, 230].map((x, i) => (
        <path key={x} d={`M${x} ${100 + (i % 2) * 20} q8 10 4 24`} stroke="#7A4C26" strokeWidth={2.5} fill="none" opacity={0.6} />
      ))}
      <ellipse cx="170" cy="110" rx="130" ry="50" fill={`url(#${id}s)`} />
      <path d="M262 62 Q300 24 352 38 Q394 50 394 104 L394 140 Q394 174 356 174 L300 174 Q262 172 256 130 Z" fill={`url(#${id}f)`} {...O} />
      <path d="M350 94 L394 98 L394 150 Q394 174 362 174 L334 174 Q328 130 350 94 Z" fill={`url(#${id}d)`} {...O} />
      <ellipse cx="384" cy="112" rx="4.5" ry="8" fill="#1A0E07" />
      <path d="M368 152 Q378 160 392 154" fill="none" stroke={OL} strokeWidth={3} strokeLinecap="round" />
      <g transform={`rotate(${ear} 300 44)`}>
        <ellipse cx="300" cy="40" rx="15" ry="13" fill={`url(#${id}d)`} {...O} />
        <ellipse cx="302" cy="42" rx="7" ry="6" fill="#4A2A12" />
      </g>
      {blink || eyes === 'chill' ? (
        <g>
          <path d="M318 78 Q332 72 346 78" fill="none" stroke={OL} strokeWidth={4} strokeLinecap="round" />
          {!blink && <path d="M321 80 Q332 90 343 80" fill="#120A05" />}
        </g>
      ) : eyes === 'shock' ? (
        <g>
          <circle cx="332" cy="78" r="12" fill="#fff" {...O} />
          <circle cx="334" cy="78" r="5" fill="#120A05" />
        </g>
      ) : (
        <g>
          <circle cx="332" cy="80" r="7.5" fill="#120A05" />
          <circle cx="335" cy="77" r="2.5" fill="#fff" />
        </g>
      )}
      {orange && (
        <g>
          <defs>
            <radialGradient id={`${id}o`} cx="35%" cy="30%" r="70%">
              <stop offset="0" stopColor="#FFC56A" />
              <stop offset="1" stopColor="#E77A10" />
            </radialGradient>
          </defs>
          <circle cx="322" cy="16" r="26" fill={`url(#${id}o)`} {...O} />
          <path d="M320 -8 Q330 -22 344 -16 Q338 -2 320 -8 Z" fill="#4E9A3A" {...O} strokeWidth={2} />
        </g>
      )}
      {bird && (
        <g transform="translate(140 -20)">
          <Bird />
        </g>
      )}
    </svg>
  );
};

/** perching bird (in-SVG group, ~90x80) */
const Bird: React.FC<{color?: string}> = ({color = '#3E8FD8'}) => {
  const frame = useCurrentFrame();
  const hop = Math.abs(Math.sin(frame * 0.25)) * -5;
  return (
    <g transform={`translate(0 ${hop})`}>
      <path d="M36 74 L34 88 M52 74 L54 88" stroke={OL} strokeWidth={3} strokeLinecap="round" />
      <ellipse cx="44" cy="56" rx="30" ry="22" fill={color} {...O} />
      <path d="M20 54 Q40 42 54 60" fill="none" stroke="#1F5E9A" strokeWidth={3} />
      <circle cx="64" cy="34" r="16" fill={color} {...O} />
      <ellipse cx="62" cy="42" rx="10" ry="6" fill="#F4E9D0" />
      <path d="M78 32 L92 37 L78 42 Z" fill="#F0A020" {...O} strokeWidth={2} />
      <circle cx="68" cy="30" r="3" fill="#111" />
    </g>
  );
};

export const BirdSvg: React.FC<{size?: number; color?: string}> = ({size = 120, color}) => (
  <svg width={size} height={size * 0.95} viewBox="0 0 96 92" style={{overflow: 'visible'}}>
    <Bird color={color} />
  </svg>
);

/** monkey, sitting, waving (shaded) */
export const Monkey: React.FC<{size?: number}> = ({size = 220}) => {
  const frame = useCurrentFrame();
  const wave = Math.sin(frame * 0.3) * 18;
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 200 240" style={{overflow: 'visible'}}>
      <defs>
        <radialGradient id="mk" cx="40%" cy="30%" r="70%">
          <stop offset="0" stopColor="#8C6038" />
          <stop offset="1" stopColor="#4E301A" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="234" rx="70" ry="8" fill="rgba(0,0,0,0.25)" />
      <path d="M40 200 Q-10 210 10 160" fill="none" stroke="#5A381E" strokeWidth={10} strokeLinecap="round" />
      <ellipse cx="100" cy="180" rx="62" ry="54" fill="url(#mk)" {...O} />
      <ellipse cx="100" cy="190" rx="34" ry="30" fill="#D9B38A" />
      <g transform={`rotate(${-30 + wave} 150 150)`}>
        <path d="M150 150 Q180 110 176 76" fill="none" stroke="#5A381E" strokeWidth={18} strokeLinecap="round" />
        <circle cx="176" cy="72" r="12" fill="#D9B38A" {...O} />
      </g>
      <circle cx="40" cy="80" r="22" fill="#D9B38A" {...O} />
      <circle cx="160" cy="80" r="22" fill="#D9B38A" {...O} />
      <circle cx="100" cy="82" r="56" fill="url(#mk)" {...O} />
      <path d="M62 92 Q60 56 100 58 Q140 56 138 92 Q138 128 100 130 Q62 128 62 92 Z" fill="#E2BE96" />
      <circle cx="84" cy="84" r="7" fill="#111" />
      <circle cx="116" cy="84" r="7" fill="#111" />
      <circle cx="86" cy="82" r="2" fill="#fff" />
      <circle cx="118" cy="82" r="2" fill="#fff" />
      <path d="M84 108 Q100 120 116 108" fill="none" stroke={OL} strokeWidth={4} strokeLinecap="round" />
    </svg>
  );
};

/** crocodile, side view (shaded). open 0..1 */
export const Croc: React.FC<{size?: number; open?: number}> = ({size = 380, open = 0}) => {
  const jaw = interpolate(open, [0, 1], [0, 22]);
  return (
    <svg width={size} height={size * 0.42} viewBox="0 0 380 160" style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id="cr" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6E9A4A" />
          <stop offset="1" stopColor="#35562A" />
        </linearGradient>
      </defs>
      <path d="M10 110 Q60 80 120 86 L220 84 Q250 84 260 96 L260 120 Q200 132 120 130 Q50 132 10 110 Z" fill="url(#cr)" {...O} />
      {[70, 110, 150, 190].map((x) => (
        <path key={x} d={`M${x} 86 l10 -16 l10 16`} fill="#3E5E2E" {...O} strokeWidth={2} />
      ))}
      <g transform={`rotate(${-jaw} 250 100)`}>
        <path d="M240 82 Q300 74 372 92 Q376 104 360 106 L250 104 Z" fill="url(#cr)" {...O} />
        <path d="M280 104 l6 -8 l6 8 M310 104 l6 -8 l6 8 M340 104 l6 -8 l6 8" fill="#fff" stroke={OL} strokeWidth={1.5} />
      </g>
      <path d="M250 104 L364 108 Q370 120 352 122 L256 122 Z" fill="#5E8A40" {...O} />
      <circle cx="262" cy="74" r="13" fill="#D9E36A" {...O} />
      <ellipse cx="264" cy="74" rx="3" ry="9" fill="#111" />
      {[60, 200].map((x) => (
        <rect key={x} x={x} y="120" width="26" height="30" rx="8" fill="#3E5E2E" {...O} />
      ))}
    </svg>
  );
};

/** small grey mouse */
export const Tikus: React.FC<{size?: number}> = ({size = 140}) => (
  <svg width={size} height={size * 0.7} viewBox="0 0 140 98" style={{overflow: 'visible'}}>
    <defs>
      <radialGradient id="ms" cx="40%" cy="30%" r="70%">
        <stop offset="0" stopColor="#C8CAD2" />
        <stop offset="1" stopColor="#7E8190" />
      </radialGradient>
    </defs>
    <path d="M20 70 Q-10 60 4 30" fill="none" stroke="#D98A96" strokeWidth={4} strokeLinecap="round" />
    <ellipse cx="70" cy="64" rx="48" ry="30" fill="url(#ms)" {...O} />
    <circle cx="92" cy="30" r="16" fill="#C9CBD4" {...O} />
    <circle cx="92" cy="30" r="8" fill="#E8A6B0" />
    <path d="M100 52 L136 66 L104 76 Z" fill="url(#ms)" {...O} />
    <circle cx="134" cy="66" r="4" fill="#D98A96" />
    <circle cx="108" cy="58" r="3.5" fill="#111" />
  </svg>
);

/** shaded human silhouette (for scale) */
export const Human: React.FC<{h?: number}> = ({h = 520}) => (
  <svg width={h * 0.42} height={h} viewBox="0 0 210 500" style={{overflow: 'visible'}}>
    <defs>
      <linearGradient id="hm" x1="0" x2="1">
        <stop offset="0" stopColor="#5A82D8" />
        <stop offset="1" stopColor="#2E4E9A" />
      </linearGradient>
    </defs>
    <ellipse cx="105" cy="494" rx="80" ry="8" fill="rgba(0,0,0,0.28)" />
    <circle cx="105" cy="60" r="48" fill="#E8B48C" {...O} />
    <path d="M60 50 Q60 8 105 10 Q152 8 150 50 Q130 30 105 36 Q80 30 60 50 Z" fill="#2B1C12" />
    <path d="M40 140 Q105 110 170 140 L180 300 L150 300 L150 490 L114 490 L110 330 L100 330 L96 490 L60 490 L60 300 L30 300 Z" fill="url(#hm)" {...O} />
    <path d="M60 300 L150 300 L150 360 L60 360 Z" fill="#26304E" {...O} />
  </svg>
);

/** water surface overlay (wavy, translucent), from `top` down */
export const Water: React.FC<{top: number; color?: string; opacity?: number}> = ({top, color = '#2F8FCB', opacity = 0.8}) => {
  const frame = useCurrentFrame();
  const d = Array.from({length: 13})
    .map((_, i) => `Q${i * 90 + 45} ${top + Math.sin(frame * 0.12 + i) * 10 - 12} ${(i + 1) * 90} ${top}`)
    .join(' ');
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <linearGradient id={`wt${color}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={opacity} />
          <stop offset="1" stopColor="#0B2A44" stopOpacity={0.95} />
        </linearGradient>
      </defs>
      <path d={`M0 ${top} ${d} L1080 1920 L0 1920 Z`} fill={`url(#wt${color})`} />
      <path d={`M0 ${top} ${d}`} fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth={5} />
    </svg>
  );
};

/** rising bubbles */
export const Bubbles: React.FC<{x: number; y: number}> = ({x, y}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const k = ((frame * 2.4 + i * 44) % 260) / 260;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x + Math.sin(frame * 0.1 + i) * 16 + i * 12,
              top: y - k * 300,
              width: 16 + (i % 3) * 10,
              height: 16 + (i % 3) * 10,
              borderRadius: '50%',
              border: '3px solid rgba(255,255,255,0.85)',
              background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.6), transparent 60%)',
              opacity: 1 - k,
            }}
          />
        );
      })}
    </>
  );
};

/** webbed foot close-up, round lens */
export const WebFoot: React.FC<{size?: number}> = ({size = 340}) => (
  <svg width={size} height={size} viewBox="0 0 340 340" style={{filter: 'drop-shadow(0 12px 20px rgba(0,0,0,0.45))'}}>
    <defs>
      <radialGradient id="lens" cx="40%" cy="35%" r="70%">
        <stop offset="0" stopColor="#DCEFF8" />
        <stop offset="1" stopColor="#8FC2DA" />
      </radialGradient>
      <clipPath id="lensc">
        <circle cx="170" cy="170" r="150" />
      </clipPath>
    </defs>
    <circle cx="170" cy="170" r="156" fill="url(#lens)" stroke="#fff" strokeWidth={10} />
    <g clipPath="url(#lensc)">
      <path d="M170 20 L170 150" stroke="#6B4220" strokeWidth={70} strokeLinecap="round" />
      <path d="M80 280 L170 150 L130 286 Z M130 286 L170 150 L210 286 Z M210 286 L170 150 L260 280 Z" fill="#D9A47A" stroke={OL} strokeWidth={3} strokeLinejoin="round" opacity={0.9} />
      <path d="M170 150 L80 280 M170 150 L130 286 M170 150 L210 286 M170 150 L260 280" stroke="#6B4220" strokeWidth={18} strokeLinecap="round" />
      {[80, 130, 210, 260].map((x, i) => (
        <ellipse key={x} cx={x} cy={i === 0 || i === 3 ? 282 : 288} rx="18" ry="13" fill="#3A2412" />
      ))}
    </g>
  </svg>
);

/** circular timer badge */
export const Timer: React.FC<{p: number; n?: string; label: string}> = ({p, n = '5', label}) => {
  const r = 110;
  const c = 2 * Math.PI * r;
  return (
    <svg width="300" height="300" viewBox="0 0 300 300" style={{filter: 'drop-shadow(0 0 18px rgba(255,216,74,0.7))'}}>
      <circle cx="150" cy="150" r="132" fill="rgba(10,14,24,0.78)" stroke="#FFD84A" strokeWidth={6} />
      <circle cx="150" cy="150" r={r} fill="none" stroke="#FFD84A" strokeWidth={22} strokeDasharray={`${c * Math.min(1, p)} ${c}`} transform="rotate(-90 150 150)" strokeLinecap="round" />
      <text x="150" y="160" textAnchor="middle" fontFamily={F_LABEL} fontWeight={900} fontSize={96} fill="#fff">
        {n}
      </text>
      <text x="150" y="208" textAnchor="middle" fontFamily={F_LABEL} fontWeight={900} fontSize={34} fill="#FFD84A">
        {label}
      </text>
    </svg>
  );
};

/** capybara head close-up with highlighted top features; water 0..1 rises */
export const HeadTop: React.FC<{water: number; show: [number, number, number]}> = ({water, show}) => {
  const frame = useCurrentFrame();
  const wy = interpolate(water, [0, 1], [640, 300]);
  const ring = (x: number, y: number, s: number) =>
    s > 0 ? (
      <circle cx={x} cy={y} r={30 + Math.abs(Math.sin(frame * 0.2)) * 6} fill="none" stroke="#FFD84A" strokeWidth={7} opacity={s} style={{filter: 'drop-shadow(0 0 10px #FFD84A)'}} />
    ) : null;
  return (
    <svg width="900" height="620" viewBox="0 0 900 620" style={{overflow: 'visible'}}>
      <FurDefs id="ht" />
      <path d="M80 330 Q80 180 260 150 L560 140 Q760 150 800 260 L830 330 Q840 420 760 440 L620 450 Q560 620 300 620 L80 620 Z" fill="url(#htf)" {...O} strokeWidth={4} />
      <ellipse cx="420" cy="260" rx="300" ry="90" fill="url(#hts)" />
      <path d="M690 220 L830 260 Q850 350 790 420 L700 430 Q650 330 690 220 Z" fill="url(#htd)" {...O} />
      <ellipse cx="300" cy="150" rx="44" ry="38" fill="url(#htd)" {...O} />
      <ellipse cx="304" cy="156" rx="20" ry="16" fill="#3A2210" />
      <path d="M520 212 Q560 194 600 212" fill="none" stroke={OL} strokeWidth={6} strokeLinecap="round" />
      <path d="M526 216 Q560 236 594 216" fill="#120A05" />
      <ellipse cx="812" cy="262" rx="8" ry="15" fill="#120A05" />
      {ring(300, 150, show[0])}
      {ring(560, 214, show[1])}
      {ring(812, 262, show[2])}
      {water > 0 && (
        <>
          <path
            d={`M-100 ${wy} ${Array.from({length: 12})
              .map((_, i) => `Q${-100 + i * 100 + 50} ${wy + Math.sin(frame * 0.12 + i) * 9 - 11} ${-100 + (i + 1) * 100} ${wy}`)
              .join(' ')} L1000 1500 L-100 1500 Z`}
            fill="rgba(36,120,180,0.82)"
          />
          <path
            d={`M-100 ${wy} ${Array.from({length: 12})
              .map((_, i) => `Q${-100 + i * 100 + 50} ${wy + Math.sin(frame * 0.12 + i) * 9 - 11} ${-100 + (i + 1) * 100} ${wy}`)
              .join(' ')}`}
            fill="none"
            stroke="rgba(255,255,255,0.8)"
            strokeWidth={5}
          />
        </>
      )}
    </svg>
  );
};

/** small floating feature label (white pill) */
export const Tag: React.FC<{text: string}> = ({text}) => (
  <div
    style={{
      background: 'rgba(255,255,255,0.95)',
      borderRadius: 999,
      padding: '8px 26px',
      fontFamily: F_LABEL,
      fontWeight: 900,
      fontSize: 36,
      color: '#111',
      boxShadow: '0 8px 16px rgba(0,0,0,0.35)',
      whiteSpace: 'nowrap',
    }}
  >
    {text}
  </div>
);

/** ginger cat, sitting front (shaded) */
export const Kucing: React.FC<{size?: number}> = ({size = 260}) => {
  const frame = useCurrentFrame();
  const tail = Math.sin(frame * 0.15) * 12;
  const blink = frame % 100 < 4;
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 240 264" style={{overflow: 'visible'}}>
      <defs>
        <radialGradient id="ct" cx="40%" cy="30%" r="75%">
          <stop offset="0" stopColor="#FFC07A" />
          <stop offset="1" stopColor="#D9782A" />
        </radialGradient>
      </defs>
      <ellipse cx="120" cy="258" rx="90" ry="8" fill="rgba(0,0,0,0.28)" />
      <g transform={`rotate(${tail} 180 230)`}>
        <path d="M180 230 Q240 210 220 140" fill="none" stroke="#D9782A" strokeWidth={18} strokeLinecap="round" />
      </g>
      <ellipse cx="120" cy="196" rx="76" ry="64" fill="url(#ct)" {...O} />
      <ellipse cx="120" cy="206" rx="40" ry="40" fill="#FFE8CC" />
      <path d="M50 80 L60 10 L104 52 Z M190 80 L180 10 L136 52 Z" fill="url(#ct)" {...O} />
      <path d="M62 60 L66 30 L88 50 Z M178 60 L174 30 L152 50 Z" fill="#F7A8B6" />
      <ellipse cx="120" cy="96" rx="76" ry="62" fill="url(#ct)" {...O} />
      <path d="M90 50 L96 70 M120 44 L120 66 M150 50 L144 70" stroke="#B85E1E" strokeWidth={5} strokeLinecap="round" />
      {blink ? (
        <path d="M80 98 L104 98 M136 98 L160 98" stroke="#111" strokeWidth={4} strokeLinecap="round" />
      ) : (
        <>
          <ellipse cx="92" cy="98" rx="11" ry="13" fill="#2E5E2A" />
          <ellipse cx="148" cy="98" rx="11" ry="13" fill="#2E5E2A" />
          <ellipse cx="92" cy="98" rx="4" ry="11" fill="#111" />
          <ellipse cx="148" cy="98" rx="4" ry="11" fill="#111" />
          <circle cx="95" cy="93" r="3" fill="#fff" />
          <circle cx="151" cy="93" r="3" fill="#fff" />
        </>
      )}
      <path d="M114 116 L126 116 L120 124 Z" fill="#E86A7A" />
      <path d="M120 124 Q110 134 102 128 M120 124 Q130 134 138 128" fill="none" stroke={OL} strokeWidth={3} strokeLinecap="round" />
      <path d="M60 118 L30 112 M60 126 L30 132 M180 118 L210 112 M180 126 L210 132" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" />
    </svg>
  );
};

/** glowing #1 medal */
export const Medal: React.FC<{size?: number}> = ({size = 200}) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 200 260" style={{filter: 'drop-shadow(0 0 20px rgba(255,210,31,0.7))'}}>
    <defs>
      <radialGradient id="md" cx="35%" cy="30%" r="70%">
        <stop offset="0" stopColor="#FFF1A8" />
        <stop offset="1" stopColor="#D9A400" />
      </radialGradient>
    </defs>
    <path d="M60 0 L100 90 L140 0 L180 0 L120 120 L80 120 L20 0 Z" fill="#C8242E" {...O} />
    <circle cx="100" cy="170" r="76" fill="url(#md)" {...O} strokeWidth={4} />
    <circle cx="100" cy="170" r="56" fill="none" stroke="#B88A00" strokeWidth={5} />
    <text x="100" y="192" textAnchor="middle" fontFamily={F_LABEL} fontWeight={900} fontSize={60} fill="#5A3E00">
      #1
    </text>
  </svg>
);

/** sunglasses overlay for the capybara (place on head) */
export const Shades: React.FC<{w?: number}> = ({w = 120}) => (
  <svg width={w} height={w * 0.35} viewBox="0 0 120 42">
    <path d="M4 8 L116 8" stroke="#111" strokeWidth={6} />
    <rect x="10" y="8" width="44" height="30" rx="10" fill="#111" />
    <rect x="66" y="8" width="44" height="30" rx="10" fill="#111" />
    <path d="M18 16 L30 16" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
  </svg>
);

export const lerp = (t: number, a: number, b: number, x0: number, x1: number) =>
  interpolate(t, [a, b], [x0, x1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
