// Style 1 art for the platypus video: the user's platypus image (animated) + shaded props.
import React from 'react';
import {Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {F_LABEL} from './ui1';

const OL = '#2A170B';
const O = {stroke: OL, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const ASPECT = 498 / 1483;

/**
 * The user's platypus (cutout), facing right. walk: waddle; swim: gentle tilt + no shadow;
 * eyesClosed: lid over the eye; spur: glowing spur on the back foot; flip.
 */
export const Platipus: React.FC<{
  w?: number;
  walk?: boolean;
  swim?: boolean;
  eyesClosed?: boolean;
  spur?: number;
  flip?: boolean;
  shadow?: boolean;
}> = ({w = 700, walk = false, swim = false, eyesClosed = false, spur = 0, flip = false, shadow = true}) => {
  const frame = useCurrentFrame();
  const h = w * ASPECT;
  const bob = walk ? Math.abs(Math.sin(frame * 0.35)) * -10 : swim ? Math.sin(frame * 0.1) * 10 : Math.sin(frame * 0.08) * 3;
  const rot = walk ? Math.sin(frame * 0.35) * 2.5 : swim ? Math.sin(frame * 0.07) * 3 : 0;
  return (
    <div style={{position: 'relative', width: w, height: h, transform: flip ? 'scaleX(-1)' : undefined}}>
      {shadow && !swim && <div style={{position: 'absolute', left: w * 0.1, top: h * 0.88, width: w * 0.8, height: h * 0.16, borderRadius: '50%', background: 'rgba(0,0,0,0.3)'}} />}
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${bob}px) rotate(${rot}deg)`}}>
        <Img src={staticFile('platipus/platipus.png')} style={{width: w, height: h, filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.25))'}} />
        {eyesClosed && (
          <svg width={w} height={h} viewBox="0 0 1483 498" style={{position: 'absolute', left: 0, top: 0}}>
            <circle cx="1137" cy="188" r="40" fill="#6E4E40" />
            <path d="M1102 190 Q1137 214 1172 190" fill="none" stroke="#111" strokeWidth={9} strokeLinecap="round" />
          </svg>
        )}
        {spur > 0 && (
          <svg width={w} height={h} viewBox="0 0 1483 498" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            <path d="M575 392 L505 445 L590 425 Z" fill="#F2E6C8" stroke="#111" strokeWidth={7} opacity={spur} style={{filter: `drop-shadow(0 0 ${20 * spur}px #B05CFF)`}} />
            <circle cx="545" cy="420" r={70 + Math.abs(Math.sin(frame * 0.2)) * 14} fill="none" stroke="#B05CFF" strokeWidth={10} opacity={spur * 0.9} />
          </svg>
        )}
      </div>
    </div>
  );
};

/** duck head (shaded) */
export const DuckHead: React.FC<{size?: number}> = ({size = 280}) => (
  <svg width={size} height={size} viewBox="0 0 280 280" style={{overflow: 'visible'}}>
    <defs>
      <radialGradient id="dk" cx="40%" cy="30%" r="70%">
        <stop offset="0" stopColor="#5FBF6A" />
        <stop offset="1" stopColor="#1E6A3A" />
      </radialGradient>
      <linearGradient id="bill" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#FFC95A" />
        <stop offset="1" stopColor="#E08A1E" />
      </linearGradient>
    </defs>
    <path d="M70 280 Q70 200 110 190 L170 190 Q200 200 200 280 Z" fill="#F4F0E6" {...O} />
    <path d="M90 200 L180 200" stroke="#fff" strokeWidth={14} />
    <circle cx="130" cy="120" r="78" fill="url(#dk)" {...O} />
    <path d="M190 120 Q270 110 272 140 Q262 166 190 156 Z" fill="url(#bill)" {...O} />
    <path d="M196 140 Q240 142 266 140" stroke="#B86A10" strokeWidth={3} fill="none" />
    <circle cx="160" cy="100" r="12" fill="#111" />
    <circle cx="164" cy="96" r="4" fill="#fff" />
  </svg>
);

/** otter, sitting upright (shaded) */
export const Otter: React.FC<{size?: number}> = ({size = 280}) => {
  const frame = useCurrentFrame();
  const blink = frame % 110 < 4;
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 240 300" style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id="ot" x1="0" x2="0.3" y1="0" y2="1">
          <stop offset="0" stopColor="#9A6A42" />
          <stop offset="1" stopColor="#5A3A20" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="292" rx="80" ry="8" fill="rgba(0,0,0,0.28)" />
      <path d="M180 270 Q236 250 224 200" fill="none" stroke="#5A3A20" strokeWidth={20} strokeLinecap="round" />
      <path d="M50 290 Q40 160 120 140 Q200 160 190 290 Z" fill="url(#ot)" {...O} />
      <ellipse cx="120" cy="230" rx="44" ry="56" fill="#D9B48A" />
      <circle cx="120" cy="96" r="66" fill="url(#ot)" {...O} />
      <circle cx="64" cy="58" r="14" fill="#5A3A20" {...O} />
      <circle cx="176" cy="58" r="14" fill="#5A3A20" {...O} />
      <ellipse cx="120" cy="120" rx="44" ry="32" fill="#E8CBA6" />
      {blink ? (
        <path d="M84 88 L104 88 M136 88 L156 88" stroke="#111" strokeWidth={5} strokeLinecap="round" />
      ) : (
        <>
          <circle cx="94" cy="88" r="9" fill="#111" />
          <circle cx="146" cy="88" r="9" fill="#111" />
          <circle cx="97" cy="85" r="3" fill="#fff" />
          <circle cx="149" cy="85" r="3" fill="#fff" />
        </>
      )}
      <ellipse cx="120" cy="108" rx="12" ry="8" fill="#2A170B" />
      <path d="M108 126 Q120 134 132 126" fill="none" stroke={OL} strokeWidth={3} />
      <path d="M80 120 L50 114 M80 128 L50 132 M160 120 L190 114 M160 128 L190 132" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
      <ellipse cx="88" cy="196" rx="16" ry="12" fill="#5A3A20" {...O} />
      <ellipse cx="152" cy="196" rx="16" ry="12" fill="#5A3A20" {...O} />
    </svg>
  );
};

/** frog (amphibian), sitting (shaded) */
export const Frog: React.FC<{size?: number}> = ({size = 260}) => {
  const frame = useCurrentFrame();
  const throat = 1 + Math.abs(Math.sin(frame * 0.3)) * 0.12;
  return (
    <svg width={size} height={size * 0.85} viewBox="0 0 260 220" style={{overflow: 'visible'}}>
      <defs>
        <radialGradient id="fg" cx="40%" cy="30%" r="75%">
          <stop offset="0" stopColor="#9BE07A" />
          <stop offset="1" stopColor="#3E8E3A" />
        </radialGradient>
      </defs>
      <ellipse cx="130" cy="212" rx="110" ry="8" fill="rgba(0,0,0,0.28)" />
      {[
        [20, 190],
        [190, 190],
      ].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y} l20 -30 l20 30 l14 -24 l10 24 Z`} fill="#3E8E3A" {...O} />
      ))}
      <ellipse cx="130" cy="140" rx="100" ry="70" fill="url(#fg)" {...O} />
      <ellipse cx="130" cy="176" rx={50 * throat} ry={26 * throat} fill="#E6F4C8" />
      <circle cx="80" cy="76" r="30" fill="url(#fg)" {...O} />
      <circle cx="180" cy="76" r="30" fill="url(#fg)" {...O} />
      <circle cx="80" cy="72" r="16" fill="#fff" />
      <circle cx="180" cy="72" r="16" fill="#fff" />
      <circle cx="82" cy="74" r="8" fill="#111" />
      <circle cx="182" cy="74" r="8" fill="#111" />
      <path d="M90 140 Q130 160 170 140" fill="none" stroke={OL} strokeWidth={4} strokeLinecap="round" />
    </svg>
  );
};

/** leathery eggs in a nest */
export const Eggs: React.FC<{n?: number; size?: number; crack?: number}> = ({n = 2, size = 300, crack = 0}) => (
  <svg width={size} height={size * 0.6} viewBox="0 0 300 180" style={{overflow: 'visible'}}>
    <defs>
      <radialGradient id="egg" cx="35%" cy="30%" r="70%">
        <stop offset="0" stopColor="#FFFBF0" />
        <stop offset="1" stopColor="#D8CBB0" />
      </radialGradient>
    </defs>
    <ellipse cx="150" cy="150" rx="140" ry="30" fill="#8A6A3E" {...O} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <path key={i} d={`M${20 + i * 40} ${140 + (i % 2) * 10} q20 -14 40 4`} stroke="#5E4422" strokeWidth={4} fill="none" />
    ))}
    {Array.from({length: n}).map((_, i) => (
      <g key={i} transform={`translate(${150 + (i - (n - 1) / 2) * 90} 92) rotate(${(i - 0.5) * 14})`}>
        <ellipse rx="40" ry="54" fill="url(#egg)" {...O} />
        {crack > 0 && <path d="M-30 -4 l14 -10 l10 12 l12 -12 l10 10 l14 -8" fill="none" stroke={OL} strokeWidth={3} opacity={crack} />}
      </g>
    ))}
  </svg>
);

/** milk drop */
export const MilkDrop: React.FC<{size?: number}> = ({size = 120}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size * 1.3} viewBox="0 0 120 156" style={{transform: `translateY(${Math.sin(frame * 0.15) * 6}px)`, filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.3))'}}>
      <path d="M60 8 Q108 80 108 104 Q108 148 60 148 Q12 148 12 104 Q12 80 60 8 Z" fill="#FDFBF4" {...O} />
      <ellipse cx="42" cy="102" rx="9" ry="18" fill="#fff" />
    </svg>
  );
};

/** round magnifier lens showing the spur + a venom drop */
export const SpurLens: React.FC<{size?: number; venom?: number}> = ({size = 340, venom = 0}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 340 340" style={{filter: 'drop-shadow(0 12px 20px rgba(0,0,0,0.45))', overflow: 'visible'}}>
      <defs>
        <clipPath id="sl">
          <circle cx="170" cy="170" r="150" />
        </clipPath>
        <radialGradient id="slb" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#CFE8F2" />
          <stop offset="1" stopColor="#7AAFC6" />
        </radialGradient>
      </defs>
      <circle cx="170" cy="170" r="156" fill="url(#slb)" stroke="#fff" strokeWidth={10} />
      <g clipPath="url(#sl)">
        <path d="M-20 120 Q120 90 230 150 Q260 200 220 250 L-20 260 Z" fill="#6E4C3C" stroke="#111" strokeWidth={8} />
        <path d="M150 240 Q200 250 240 300 L120 320 Z" fill="#6E6870" stroke="#111" strokeWidth={8} />
        <path d="M190 160 L290 120 L210 200 Z" fill="#F2E6C8" stroke="#111" strokeWidth={8} style={{filter: 'drop-shadow(0 0 16px #B05CFF)'}} />
      </g>
      {venom > 0 && (
        <g transform={`translate(286 ${130 + venom * 60 + Math.sin(frame * 0.2) * 4})`} opacity={venom}>
          <path d="M0 -26 Q22 6 22 16 Q22 36 0 36 Q-22 36 -22 16 Q-22 6 0 -26 Z" fill="#B05CFF" stroke="#fff" strokeWidth={4} style={{filter: 'drop-shadow(0 0 14px #B05CFF)'}} />
        </g>
      )}
    </svg>
  );
};

/** reaching human hand */
export const Hand: React.FC<{size?: number}> = ({size = 300}) => (
  <svg width={size} height={size * 0.8} viewBox="0 0 300 240" style={{overflow: 'visible'}}>
    <defs>
      <linearGradient id="hd" x1="0" x2="1">
        <stop offset="0" stopColor="#D99B72" />
        <stop offset="1" stopColor="#F6CDA8" />
      </linearGradient>
    </defs>
    <rect x="-200" y="110" width="240" height="90" rx="20" fill="#3C5EA8" {...O} />
    <path d="M30 110 Q120 90 180 100 L270 96 Q290 98 288 114 Q286 126 268 126 L200 128 L262 140 Q282 144 278 160 Q274 172 256 170 L196 162 L246 182 Q262 190 254 204 Q246 214 230 208 L180 190 Q200 210 190 222 Q180 230 166 220 L120 200 L30 200 Z" fill="url(#hd)" {...O} />
  </svg>
);

/** expanding electric rings (the bill's electroreception) */
export const ElecRings: React.FC<{size?: number; color?: string}> = ({size = 420, color = '#7FE8FF'}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 420 420" style={{overflow: 'visible'}}>
      {[0, 1, 2].map((i) => {
        const k = ((frame + i * 20) % 60) / 60;
        return <circle key={i} cx="210" cy="210" r={30 + k * 180} fill="none" stroke={color} strokeWidth={8 * (1 - k) + 2} opacity={1 - k} style={{filter: `drop-shadow(0 0 10px ${color})`}} />;
      })}
    </svg>
  );
};

/** small zigzag spark */
export const Zap: React.FC<{size?: number}> = ({size = 90}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 90 90" style={{opacity: 0.6 + 0.4 * Math.abs(Math.sin(frame * 0.6)), filter: 'drop-shadow(0 0 10px #FFE45C)'}}>
      <path d="M50 4 L20 50 L42 50 L32 86 L72 34 L48 34 Z" fill="#FFE45C" stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
    </svg>
  );
};

/** shrimp (prey) */
export const Shrimp: React.FC<{size?: number}> = ({size = 200}) => {
  const frame = useCurrentFrame();
  const k = Math.sin(frame * 0.4) * 6;
  return (
    <svg width={size} height={size * 0.7} viewBox="0 0 200 140" style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id="sh" x1="0" x2="1">
          <stop offset="0" stopColor="#FFB08A" />
          <stop offset="1" stopColor="#E0603A" />
        </linearGradient>
      </defs>
      <path d={`M40 80 Q60 20 130 30 Q180 40 170 80 Q150 110 110 100 L70 112 Q40 ${120 + k} 20 100 Z`} fill="url(#sh)" {...O} />
      {[80, 104, 128].map((x) => (
        <path key={x} d={`M${x} 34 Q${x + 8} 70 ${x - 4} 100`} stroke="#B84A2A" strokeWidth={3} fill="none" />
      ))}
      <circle cx="150" cy="50" r="6" fill="#111" />
      <path d={`M165 44 Q200 ${10 + k} 196 0 M160 40 Q186 ${0 - k} 170 -10`} stroke="#B84A2A" strokeWidth={3} fill="none" />
      {[90, 110, 130].map((x) => (
        <path key={x} d={`M${x} 100 l-4 ${16 + k * 0.5}`} stroke="#B84A2A" strokeWidth={3} />
      ))}
    </svg>
  );
};

/** TV remote */
export const Remote: React.FC<{size?: number}> = ({size = 120}) => (
  <svg width={size} height={size * 2.4} viewBox="0 0 100 240" style={{filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.4))'}}>
    <rect x="10" y="6" width="80" height="228" rx="26" fill="#2B2D38" {...O} />
    <circle cx="50" cy="40" r="12" fill="#E8435A" />
    {[0, 1, 2, 3].map((r) =>
      [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={28 + c * 22} cy={90 + r * 30} r="8" fill="#5A5E70" />),
    )}
    <rect x="30" y="206" width="40" height="10" rx="5" fill="#5A5E70" />
  </svg>
);

/** living-room backdrop (sofa + table), shaded */
export const LivingRoom: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #E8D2B0 0%, #D9B88E 60%, #8A5E3A 60%, #6E4628 100%)'}}>
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <linearGradient id="sofa" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#4C7BE8" />
          <stop offset="1" stopColor="#2E4E9A" />
        </linearGradient>
      </defs>
      <rect x="140" y="420" width="260" height="200" rx="10" fill="#fff" stroke="#6E4628" strokeWidth={10} />
      <rect x="160" y="440" width="220" height="160" fill="#BFE4F5" />
      <rect x="60" y="760" width="960" height="320" rx="60" fill="url(#sofa)" {...O} />
      <rect x="20" y="860" width="140" height="280" rx="50" fill="#3A62C0" {...O} />
      <rect x="920" y="860" width="140" height="280" rx="50" fill="#3A62C0" {...O} />
      <rect x="140" y="940" width="800" height="160" rx="30" fill="#5A8AF0" {...O} />
      <ellipse cx="540" cy="1230" rx="300" ry="50" fill="#A8743F" {...O} />
    </svg>
  </div>
);

/** answer pill (option) */
export const Option: React.FC<{text: string; color?: string}> = ({text, color = '#fff'}) => (
  <div
    style={{
      background: color,
      borderRadius: 999,
      padding: '14px 40px',
      fontFamily: F_LABEL,
      fontWeight: 900,
      fontSize: 52,
      color: '#111',
      boxShadow: '0 10px 20px rgba(0,0,0,0.4)',
      whiteSpace: 'nowrap',
      border: '5px solid #111',
    }}
  >
    {text}
  </div>
);

export const lerp = (t: number, a: number, b: number, x0: number, x1: number) =>
  interpolate(t, [a, b], [x0, x1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
