// Shaded (semi-realistic) vector art for the kangaroo video — gradients + thin dark outlines.
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {F_LABEL} from './ui1';

const OL = '#2A170B';

/**
 * Kangaroo, side view facing right. viewBox 400x500, rendered at width `size`.
 * hop: 0..1 phase of a hop cycle (null = standing). pouch: show pouch line. joey: joey head peeking.
 * glowTail: highlight the tail (cyan rim). walk: tail-planted slow walk pose.
 */
export const Kangaroo: React.FC<{
  size?: number;
  hop?: number | null;
  pouch?: boolean;
  joey?: boolean;
  glowTail?: boolean;
  flip?: boolean;
  look?: 'side' | 'cam';
}> = ({size = 400, hop = null, pouch = false, joey = false, glowTail = false, flip = false}) => {
  const frame = useCurrentFrame();
  const h = hop === null ? 0 : Math.sin(hop * Math.PI);
  const lift = -h * 70;
  const lean = hop === null ? 0 : 14 * h;
  const foot = hop === null ? 0 : -30 * h;
  const ear = Math.sin(frame * 0.07) * 3;
  const blink = frame % 110 < 4;
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 400 500" style={{overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}}>
      <defs>
        <linearGradient id="kfur" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#D08A4E" />
          <stop offset="0.55" stopColor="#A9622F" />
          <stop offset="1" stopColor="#6E3A19" />
        </linearGradient>
        <linearGradient id="kbelly" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F1D3AA" />
          <stop offset="1" stopColor="#D9AE7C" />
        </linearGradient>
        <radialGradient id="kshine" cx="35%" cy="25%" r="60%">
          <stop offset="0" stopColor="#fff" stopOpacity={0.35} />
          <stop offset="1" stopColor="#fff" stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* ground shadow */}
      <ellipse cx="190" cy="488" rx={150 - h * 40} ry={14 - h * 5} fill="rgba(0,0,0,0.3)" />
      <g transform={`translate(0 ${lift}) rotate(${lean} 200 360)`}>
        {/* tail */}
        <path
          d={hop === null ? 'M178 330 Q100 400 28 478 Q20 490 40 486 Q120 440 205 372 Z' : 'M178 330 Q90 360 10 390 Q0 398 16 402 Q110 392 205 372 Z'}
          fill="url(#kfur)"
          stroke={glowTail ? '#3DE3F2' : OL}
          strokeWidth={glowTail ? 9 : 3}
          style={glowTail ? {filter: 'drop-shadow(0 0 14px #3DE3F2)'} : undefined}
        />
        {/* far arm */}
        <path d="M262 214 Q280 244 272 268" fill="none" stroke="#7A4220" strokeWidth={14} strokeLinecap="round" />
        {/* body */}
        <path d="M168 350 Q132 250 196 168 Q236 118 272 146 Q304 196 288 290 Q270 370 206 388 Z" fill="url(#kfur)" stroke={OL} strokeWidth={3} />
        <path d="M232 170 Q284 190 282 280 Q276 350 226 370 Q246 290 232 170 Z" fill="url(#kbelly)" />
        {pouch && <path d="M214 316 Q252 340 282 300" fill="none" stroke="#8A5228" strokeWidth={5} strokeLinecap="round" />}
        {joey && (
          <g>
            <ellipse cx="262" cy="300" rx="22" ry="18" fill="#B87440" stroke={OL} strokeWidth={2.5} />
            <path d="M272 292 Q296 294 298 304 Q290 312 274 310 Z" fill="#B87440" stroke={OL} strokeWidth={2.5} />
            <path d="M250 286 Q244 262 256 266 Q262 276 260 290 Z" fill="#A8683A" stroke={OL} strokeWidth={2} />
            <circle cx="268" cy="296" r="3" fill="#111" />
          </g>
        )}
        {/* thigh + foot */}
        <ellipse cx="196" cy="360" rx="72" ry="54" transform="rotate(-24 196 360)" fill="url(#kfur)" stroke={OL} strokeWidth={3} />
        <g transform={`rotate(${foot} 214 404)`}>
          <path d="M200 398 L318 474 Q330 486 312 488 L190 476 Q172 446 200 398 Z" fill="#8C4E25" stroke={OL} strokeWidth={3} />
        </g>
        {/* near arm */}
        <path d="M280 222 Q306 246 300 274" fill="none" stroke="#9A5A2C" strokeWidth={15} strokeLinecap="round" />
        <path d="M300 274 l6 8 M300 274 l-4 9" stroke={OL} strokeWidth={4} strokeLinecap="round" />
        {/* neck + head */}
        <path d="M244 160 Q262 120 282 108 L300 140 Q280 160 270 176 Z" fill="url(#kfur)" />
        <g transform={`rotate(${ear} 280 100)`}>
          <path d="M262 96 Q244 24 272 34 Q290 64 284 100 Z" fill="#A9622F" stroke={OL} strokeWidth={3} />
          <path d="M266 88 Q258 44 272 48 Q280 70 278 92 Z" fill="#E3A57A" />
        </g>
        <path d="M282 98 Q290 30 312 44 Q314 74 298 104 Z" fill="#B86E38" stroke={OL} strokeWidth={3} />
        <ellipse cx="294" cy="120" rx="44" ry="34" fill="url(#kfur)" stroke={OL} strokeWidth={3} />
        <path d="M306 100 Q362 104 372 126 Q366 150 316 150 Z" fill="#B87440" stroke={OL} strokeWidth={3} />
        <ellipse cx="368" cy="124" rx="9" ry="7" fill="#1A0E07" />
        <path d="M352 142 Q340 148 326 146" fill="none" stroke={OL} strokeWidth={3} strokeLinecap="round" />
        {blink ? (
          <path d="M300 110 L316 110" stroke="#111" strokeWidth={4} strokeLinecap="round" />
        ) : (
          <>
            <ellipse cx="308" cy="110" rx="8" ry="9" fill="#120A05" />
            <circle cx="311" cy="106" r="3" fill="#fff" />
          </>
        )}
        <ellipse cx="230" cy="220" rx="70" ry="110" fill="url(#kshine)" />
      </g>
    </svg>
  );
};

/** human thumb, pointing up, for size comparison */
export const Thumb: React.FC<{size?: number}> = ({size = 300}) => (
  <svg width={size} height={size * 1.6} viewBox="0 0 200 320" style={{overflow: 'visible'}}>
    <defs>
      <linearGradient id="skin" x1="0" x2="1">
        <stop offset="0" stopColor="#F6C9A4" />
        <stop offset="1" stopColor="#D79A72" />
      </linearGradient>
    </defs>
    <path d="M60 320 L60 90 Q60 20 100 20 Q140 20 140 90 L140 320 Z" fill="url(#skin)" stroke="#6E4127" strokeWidth={4} />
    <path d="M76 70 Q76 36 100 36 Q124 36 124 70 L124 104 Q100 112 76 104 Z" fill="#F8DCCB" stroke="#B37A5A" strokeWidth={3} />
    <path d="M70 170 Q100 180 130 170 M72 200 Q100 208 128 200" fill="none" stroke="#B37A5A" strokeWidth={3} strokeLinecap="round" />
  </svg>
);

/** tiny newborn joey (pink bean), crawl: 0..1 wiggle */
export const Joey: React.FC<{size?: number}> = ({size = 120}) => {
  const frame = useCurrentFrame();
  const w = Math.sin(frame * 0.5) * 6;
  return (
    <svg width={size} height={size * 0.75} viewBox="0 0 120 90" style={{overflow: 'visible'}}>
      <defs>
        <radialGradient id="jg" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#FFD0D2" />
          <stop offset="1" stopColor="#E2737E" />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="50" rx="44" ry="30" fill="url(#jg)" stroke="#8A3A44" strokeWidth={2.5} />
      <circle cx="92" cy="40" r="7" fill="#7A6C80" opacity={0.7} />
      <path d={`M80 64 q8 ${12 + w} 18 ${10 - w}`} stroke="#C2505E" strokeWidth={7} strokeLinecap="round" fill="none" />
      <path d={`M60 72 q4 ${10 - w} 14 ${12 + w}`} stroke="#C2505E" strokeWidth={6} strokeLinecap="round" fill="none" />
    </svg>
  );
};

/** digital kitchen scale reading `grams` */
export const ScaleG: React.FC<{grams: string; size?: number}> = ({grams, size = 380}) => (
  <svg width={size} height={size * 0.62} viewBox="0 0 380 236">
    <defs>
      <linearGradient id="sc" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F4F6F8" />
        <stop offset="1" stopColor="#AEB6C0" />
      </linearGradient>
    </defs>
    <ellipse cx="190" cy="40" rx="150" ry="26" fill="#DDE3EA" stroke="#333" strokeWidth={4} />
    <path d="M30 80 L350 80 L330 220 L50 220 Z" fill="url(#sc)" stroke="#333" strokeWidth={4} />
    <rect x="120" y="120" width="140" height="64" rx="10" fill="#0E1A14" stroke="#333" strokeWidth={3} />
    <text x="190" y="168" textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={grams.length > 5 ? 34 : 44} fill="#5BFF9A">
      {grams}
    </text>
  </svg>
);

/** glowing 3D-ish arrow (like the reference's blue arrow). dir right/left/up/down */
export const GlowArrow: React.FC<{dir?: 'right' | 'left' | 'up' | 'down'; size?: number; color?: string}> = ({dir = 'right', size = 300, color = '#7FD6FF'}) => {
  const rot = {right: 0, down: 90, left: 180, up: -90}[dir];
  const frame = useCurrentFrame();
  const pulse = 0.85 + 0.15 * Math.abs(Math.sin(frame * 0.15));
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 300 180" style={{transform: `rotate(${rot}deg)`, filter: `drop-shadow(0 0 ${18 * pulse}px ${color})`, overflow: 'visible'}}>
      <defs>
        <linearGradient id={`ga${color}`} x1="0" x2="1">
          <stop offset="0" stopColor={color} stopOpacity={0.35} />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
      </defs>
      <path d="M10 60 L180 60 L180 14 L292 90 L180 166 L180 120 L10 120 Z" fill={`url(#ga${color})`} stroke="#fff" strokeWidth={4} opacity={0.95} />
    </svg>
  );
};

/** red prohibition sign */
export const NoSign: React.FC<{size?: number}> = ({size = 220}) => (
  <svg width={size} height={size} viewBox="0 0 220 220" style={{filter: 'drop-shadow(0 8px 12px rgba(0,0,0,0.4))'}}>
    <circle cx="110" cy="110" r="96" fill="#E02B2B" stroke="#fff" strokeWidth={10} />
    <rect x="40" y="92" width="140" height="36" rx="6" fill="#fff" />
  </svg>
);

/** pause / play badge */
export const MediaBadge: React.FC<{kind: 'pause' | 'play'; size?: number}> = ({kind, size = 200}) => (
  <svg width={size} height={size} viewBox="0 0 200 200" style={{filter: `drop-shadow(0 0 20px ${kind === 'pause' ? '#FFD21F' : '#5BFF9A'})`}}>
    <circle cx="100" cy="100" r="90" fill="rgba(10,14,24,0.75)" stroke={kind === 'pause' ? '#FFD21F' : '#5BFF9A'} strokeWidth={10} />
    {kind === 'pause' ? (
      <>
        <rect x="64" y="56" width="24" height="88" rx="6" fill="#FFD21F" />
        <rect x="112" y="56" width="24" height="88" rx="6" fill="#FFD21F" />
      </>
    ) : (
      <path d="M76 52 L152 100 L76 148 Z" fill="#5BFF9A" />
    )}
  </svg>
);

/** pouch cross-section: older joey inside + a tiny embryo dot (paused/growing) */
export const PouchSection: React.FC<{embryo: number; paused: boolean}> = ({embryo, paused}) => {
  const frame = useCurrentFrame();
  const beat = paused ? 1 : 1 + Math.sin(frame * 0.3) * 0.06;
  return (
    <svg width="760" height="620" viewBox="0 0 760 620" style={{overflow: 'visible'}}>
      <defs>
        <radialGradient id="ps" cx="50%" cy="40%" r="65%">
          <stop offset="0" stopColor="#F2C8A0" />
          <stop offset="1" stopColor="#B0693A" />
        </radialGradient>
        <radialGradient id="emb" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#FFE3E6" />
          <stop offset="1" stopColor="#E06A7A" />
        </radialGradient>
      </defs>
      <path d="M40 120 Q20 560 380 600 Q740 560 720 120 Q560 200 380 190 Q200 200 40 120 Z" fill="url(#ps)" stroke={OL} strokeWidth={5} />
      <path d="M90 150 Q380 250 670 150" fill="none" stroke="#7A4220" strokeWidth={8} strokeDasharray="20 14" />
      {/* older joey curled */}
      <g transform="translate(150 230)">
        <ellipse cx="170" cy="170" rx="160" ry="120" fill="#B87440" stroke={OL} strokeWidth={4} />
        <ellipse cx="270" cy="110" rx="70" ry="56" fill="#C07C48" stroke={OL} strokeWidth={4} />
        <path d="M300 90 Q360 90 370 116 Q356 136 316 132 Z" fill="#B87440" stroke={OL} strokeWidth={4} />
        <path d="M240 64 Q226 0 252 10 Q266 40 262 70 Z" fill="#A8683A" stroke={OL} strokeWidth={3} />
        <ellipse cx="292" cy="100" rx="7" ry="5" fill="#111" />
      </g>
      {/* embryo */}
      <g transform={`translate(600 420) scale(${(0.6 + embryo * 0.8) * beat})`}>
        <circle r="44" fill="url(#emb)" stroke="#8A3A44" strokeWidth={4} />
        <path d="M-14 -6 Q0 -24 16 -6 Q22 14 0 20 Q-16 16 -14 -6 Z" fill="#C2505E" opacity={0.7} />
      </g>
    </svg>
  );
};

/** Australian flag on a pole, waving (simplified) */
export const AusFlag: React.FC<{size?: number}> = ({size = 420}) => {
  const frame = useCurrentFrame();
  const wave = (i: number) => Math.sin(frame * 0.18 - i * 0.9) * 10;
  const star = (cx: number, cy: number, r: number, k = 7) => {
    const pts: string[] = [];
    for (let i = 0; i < k * 2; i++) {
      const a = (Math.PI * i) / k - Math.PI / 2;
      const rr = i % 2 ? r * 0.45 : r;
      pts.push(`${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`);
    }
    return <polygon points={pts.join(' ')} fill="#fff" />;
  };
  return (
    <svg width={size} height={size * 1.6} viewBox="0 0 420 670" style={{overflow: 'visible'}}>
      <rect x="20" y="0" width="12" height="670" fill="#D8DDE2" stroke="#555" strokeWidth={2} />
      <g style={{transform: `skewY(${wave(0) * 0.25}deg)`}}>
        <svg x="32" y="20" width="380" height="190" viewBox="0 0 380 190">
          <rect width="380" height="190" fill="#14277A" />
          <g>
            <path d="M0 0 L190 95 M190 0 L0 95" stroke="#fff" strokeWidth={18} />
            <path d="M0 0 L190 95 M190 0 L0 95" stroke="#D0202E" strokeWidth={7} />
            <path d="M95 0 V95 M0 47.5 H190" stroke="#fff" strokeWidth={26} />
            <path d="M95 0 V95 M0 47.5 H190" stroke="#D0202E" strokeWidth={15} />
          </g>
          {star(95, 145, 26)}
          {star(285, 150, 12)}
          {star(250, 85, 12)}
          {star(320, 70, 12)}
          {star(285, 30, 12)}
          {star(305, 105, 6, 5)}
          <path d={`M0 0 Q95 ${wave(1)} 190 0 T380 0 L380 -10 L0 -10 Z`} fill="rgba(0,0,0,0)" />
        </svg>
      </g>
    </svg>
  );
};

/** panda, sitting, front-facing (semi-realistic shading) */
export const Panda: React.FC<{size?: number}> = ({size = 360}) => {
  const frame = useCurrentFrame();
  const blink = frame % 100 < 4;
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 360 396" style={{overflow: 'visible'}}>
      <defs>
        <radialGradient id="pw" cx="40%" cy="30%" r="75%">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#CFCFCF" />
        </radialGradient>
      </defs>
      <ellipse cx="180" cy="384" rx="140" ry="12" fill="rgba(0,0,0,0.3)" />
      <ellipse cx="180" cy="290" rx="130" ry="100" fill="url(#pw)" stroke="#222" strokeWidth={3} />
      <ellipse cx="80" cy="340" rx="46" ry="36" fill="#1A1A1A" />
      <ellipse cx="280" cy="340" rx="46" ry="36" fill="#1A1A1A" />
      <path d="M70 230 Q40 300 100 320 Q130 280 120 230 Z" fill="#1A1A1A" />
      <path d="M290 230 Q320 300 260 320 Q230 280 240 230 Z" fill="#1A1A1A" />
      <circle cx="90" cy="70" r="40" fill="#1A1A1A" />
      <circle cx="270" cy="70" r="40" fill="#1A1A1A" />
      <ellipse cx="180" cy="140" rx="110" ry="95" fill="url(#pw)" stroke="#222" strokeWidth={3} />
      <ellipse cx="136" cy="130" rx="30" ry="40" transform="rotate(30 136 130)" fill="#1A1A1A" />
      <ellipse cx="224" cy="130" rx="30" ry="40" transform="rotate(-30 224 130)" fill="#1A1A1A" />
      {blink ? (
        <path d="M128 132 L146 132 M214 132 L232 132" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
      ) : (
        <>
          <circle cx="140" cy="130" r="9" fill="#fff" />
          <circle cx="220" cy="130" r="9" fill="#fff" />
          <circle cx="142" cy="132" r="5" fill="#111" />
          <circle cx="218" cy="132" r="5" fill="#111" />
        </>
      )}
      <ellipse cx="180" cy="176" rx="18" ry="12" fill="#1A1A1A" />
      <path d="M164 196 Q180 208 196 196" fill="none" stroke="#1A1A1A" strokeWidth={4} strokeLinecap="round" />
    </svg>
  );
};

/** comment card with typing dots */
export const CommentCard: React.FC<{name: string; text: string; w?: number}> = ({name, text, w = 760}) => (
  <div
    style={{
      width: w,
      background: 'rgba(255,255,255,0.96)',
      borderRadius: 30,
      padding: '24px 30px',
      boxShadow: '0 14px 30px rgba(0,0,0,0.4)',
      display: 'flex',
      gap: 22,
      alignItems: 'center',
      boxSizing: 'border-box',
    }}
  >
    <div style={{width: 84, height: 84, borderRadius: 42, background: 'linear-gradient(135deg,#3DE3F2,#7A5CFF)', flexShrink: 0}} />
    <div>
      <div style={{fontFamily: F_LABEL, fontWeight: 800, fontSize: 30, color: '#777'}}>{name}</div>
      <div style={{fontFamily: F_LABEL, fontWeight: 800, fontSize: 44, color: '#111'}}>{text}</div>
    </div>
  </div>
);

export const VsBadge: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 1 + Math.abs(Math.sin(frame * 0.2)) * 0.08;
  return (
    <div
      style={{
        transform: `scale(${s}) rotate(-8deg)`,
        fontFamily: 'Anton, Impact, sans-serif',
        fontSize: 170,
        color: '#FFD21F',
        WebkitTextStroke: '12px #000',
        paintOrder: 'stroke fill',
        textShadow: '0 0 40px rgba(255,210,31,0.8)',
      }}
    >
      VS
    </div>
  );
};

export const hopPhase = (t: number, period = 0.7) => ((t % period) + period) % period / period;
export const lerp = (t: number, a: number, b: number, x0: number, x1: number) =>
  interpolate(t, [a, b], [x0, x1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
