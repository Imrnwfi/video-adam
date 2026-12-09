// Style 1 art for the tokek (tokay gecko) video: the user's tokek photo (cutout, animated) + shaded sets/props.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {F_LABEL} from './ui1';

const OL = '#1C1712';
const O = {stroke: OL, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const ASPECT = 213 / 479; // tokek.png h/w
const TAIL_X = 0.27; // tail lies left of this fraction of the width

export const lerp = (t: number, a: number, b: number, x0: number, x1: number) => (t <= a ? x0 : t >= b ? x1 : x0 + ((t - a) / (b - a)) * (x1 - x0));

/**
 * The user's tokek photo (side view, facing right). breathe/bob idle; run: scurry wobble;
 * noTail: tail clipped off at its base; flip.
 */
export const Tokek: React.FC<{w?: number; run?: boolean; walk?: boolean; call?: boolean; noTail?: boolean; flip?: boolean; shadow?: boolean; rot?: number}> = ({
  w = 800,
  run = false,
  walk = false,
  call = false,
  noTail = false,
  flip = false,
  shadow = true,
  rot = 0,
}) => {
  const frame = useCurrentFrame();
  const h = w * ASPECT;
  const moving = run || walk;
  const sp = run ? 0.9 : 0.45;
  // whole-body crawl: bob + sway + slight skew, idle: breathing
  const bob = moving ? Math.abs(Math.sin(frame * sp)) * -(run ? 9 : 6) : Math.sin(frame * 0.07) * 2;
  const sway = moving ? Math.sin(frame * sp) * (run ? 2.5 : 1.5) : Math.sin(frame * 0.05) * 0.6;
  const skew = moving ? Math.sin(frame * sp) * 3 : 0;
  const breathe = 1 + Math.sin(frame * 0.12) * 0.012;
  // tail swings, head looks around / lifts up when calling
  const tail = Math.sin(frame * (moving ? sp : 0.09)) * (moving ? 8 : 4);
  const callLift = call ? -Math.max(0, Math.sin(frame * 0.32)) * 9 : 0;
  const head = callLift + (moving ? Math.sin(frame * sp + 1) * 2.5 : Math.sin(frame * 0.045) * 3.5);
  const src = staticFile('tokek/tokek.png');
  const layer = (x0: number, x1: number, origin: string, transform: string) => (
    <Img
      src={src}
      style={{position: 'absolute', left: 0, top: 0, width: w, height: h, clipPath: `polygon(${x0 * 100}% 0, ${x1 * 100}% 0, ${x1 * 100}% 100%, ${x0 * 100}% 100%)`, transformOrigin: origin, transform}}
    />
  );
  return (
    <div style={{position: 'relative', width: w, height: h, transform: `${flip ? 'scaleX(-1) ' : ''}rotate(${rot}deg)`}}>
      {shadow && <div style={{position: 'absolute', left: w * 0.18, top: h * 0.78, width: w * 0.78, height: h * 0.22, borderRadius: '50%', background: 'rgba(0,0,0,0.35)', filter: 'blur(8px)'}} />}
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${bob}px) rotate(${sway}deg) skewX(${skew}deg)`, transformOrigin: '60% 80%', filter: 'drop-shadow(0 10px 12px rgba(0,0,0,0.35))'}}>
        {!noTail && layer(0, TAIL_X + 0.03, `${TAIL_X * 100}% 32%`, `rotate(${tail}deg)`)}
        {layer(TAIL_X, 0.76, '50% 90%', `scaleY(${breathe})`)}
        {layer(0.72, 1, '72% 55%', `rotate(${head}deg)`)}
      </div>
    </div>
  );
};

/** the dropped tail on its own, wriggling */
export const LooseTail: React.FC<{w?: number}> = ({w = 800}) => {
  const frame = useCurrentFrame();
  const h = w * ASPECT;
  const wig = Math.sin(frame * 0.8) * 14;
  return (
    <div style={{position: 'relative', width: w * TAIL_X, height: h, overflow: 'visible'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: w * TAIL_X, height: h, overflow: 'hidden', transform: `rotate(${wig}deg)`, transformOrigin: '100% 30%'}}>
        <Img src={staticFile('tokek/tokek.png')} style={{width: w, height: h, filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.35))'}} />
      </div>
    </div>
  );
};

/** small wriggle lines around the tail */
export const Wiggle: React.FC<{size?: number}> = ({size = 120}) => {
  const frame = useCurrentFrame();
  const o = 0.5 + Math.abs(Math.sin(frame * 0.5)) * 0.5;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={{opacity: o}}>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${20 + i * 30} 20 q10 15 0 30 q-10 15 0 30`} fill="none" stroke="#FFE45C" strokeWidth={7} strokeLinecap="round" />
      ))}
    </svg>
  );
};

/**
 * Top-down gecko drawn to match the tokay colours (grey-blue, orange spots), head up.
 * walk: alternating legs; glowFeet: pads glow (setae working).
 */
export const GeckoTop: React.FC<{w?: number; walk?: boolean; glowFeet?: number}> = ({w = 300, walk = false, glowFeet = 0}) => {
  const frame = useCurrentFrame();
  const ph = walk ? Math.sin(frame * 0.5) : 0;
  const tail = Math.sin(frame * (walk ? 0.5 : 0.08)) * (walk ? 10 : 4);
  const leg = (x: number, y: number, side: 1 | -1, front: boolean, a: number) => {
    const ang = (front ? -30 : 30) * side + a * 22 * side;
    return (
      <g transform={`translate(${x} ${y}) rotate(${ang})`}>
        <path d={`M0 0 L${side * 70} ${front ? -10 : 10} L${side * 92} ${front ? -40 : 36}`} fill="none" stroke="#8D9CAD" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M0 0 L${side * 70} ${front ? -10 : 10} L${side * 92} ${front ? -40 : 36}`} fill="none" stroke="#B9C6D3" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        <g transform={`translate(${side * 92} ${front ? -40 : 36})`}>
          {[-50, -20, 10, 40, 70].map((d, i) => {
            const rr = ((front ? -90 : 90) + (side === 1 ? d : -d)) * (Math.PI / 180);
            const tx = Math.cos(rr) * 30 * side;
            const ty = Math.sin(rr) * 30;
            return (
              <g key={i}>
                <line x1="0" y1="0" x2={tx} y2={ty} stroke="#B9C6D3" strokeWidth={8} strokeLinecap="round" />
                <circle cx={tx} cy={ty} r="9" fill={glowFeet ? '#FFE9A8' : '#E7DCC4'} stroke={OL} strokeWidth={2} style={glowFeet ? {filter: `drop-shadow(0 0 ${12 * glowFeet}px #FFD23A)`} : undefined} />
              </g>
            );
          })}
        </g>
      </g>
    );
  };
  const spots: [number, number][] = [
    [-30, 210], [25, 230], [-10, 270], [35, 290], [-40, 320], [10, 340], [-25, 380], [30, 395], [0, 430], [-35, 450], [28, 470],
    [-15, 150], [18, 160], [0, 110],
  ];
  return (
    <svg width={w} height={w * 2.6} viewBox="-150 -20 300 780" style={{overflow: 'visible', filter: 'drop-shadow(0 18px 14px rgba(0,0,0,0.45))'}}>
      <defs>
        <linearGradient id="gkb" x1="0" x2="1">
          <stop offset="0" stopColor="#8E9DAE" />
          <stop offset="0.5" stopColor="#C3D0DC" />
          <stop offset="1" stopColor="#8E9DAE" />
        </linearGradient>
      </defs>
      {/* tail */}
      <path d={`M-24 470 Q${-10 + tail} 600 ${tail * 2} 740 Q${10 + tail} 600 24 470 Z`} fill="url(#gkb)" {...O} />
      {[520, 570, 620, 670].map((y) => (
        <path key={y} d={`M${-18 + (y - 470) * 0.06} ${y} Q${tail * ((y - 470) / 270)} ${y + 8} ${18 - (y - 470) * 0.06} ${y}`} fill="none" stroke="#F08A3A" strokeWidth={6} />
      ))}
      {leg(-38, 200, -1, true, ph)}
      {leg(38, 200, 1, true, -ph)}
      {leg(-40, 420, -1, false, -ph)}
      {leg(40, 420, 1, false, ph)}
      {/* body */}
      <ellipse cx="0" cy="320" rx="62" ry="170" fill="url(#gkb)" {...O} />
      {/* head */}
      <path d="M-58 120 Q-70 40 0 0 Q70 40 58 120 Q40 160 0 162 Q-40 160 -58 120 Z" fill="url(#gkb)" {...O} />
      {spots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i > 10 ? 8 : 11} fill="#F08A3A" />
      ))}
      {[[-45, 260], [45, 340], [-48, 400], [20, 200], [-20, 300]].map(([x, y], i) => (
        <circle key={`w${i}`} cx={x} cy={y} r="5" fill="#F4F2EA" />
      ))}
      {/* eyes */}
      <ellipse cx="-44" cy="70" rx="20" ry="24" fill="#E8C060" {...O} />
      <ellipse cx="44" cy="70" rx="20" ry="24" fill="#E8C060" {...O} />
      <ellipse cx="-44" cy="70" rx="4" ry="18" fill="#222" />
      <ellipse cx="44" cy="70" rx="4" ry="18" fill="#222" />
    </svg>
  );
};

/* ---------------- sets ---------------- */

/** house wall at night: warm lamp pool, painted wall, picture frame, switch, skirting */
export const HouseWall: React.FC<{lamp?: boolean}> = ({lamp = true}) => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, #3D4A52 0%, #56656B 45%, #45525A 100%)'}}>
    {lamp && <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 18%, rgba(255,214,140,0.85) 0%, rgba(255,190,110,0.35) 26%, transparent 55%)'}} />}
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
      {lamp && (
        <g>
          <rect x="525" y="0" width="30" height="210" fill="#2A2A2A" />
          <path d="M470 210 L610 210 L580 280 L500 280 Z" fill="#E8D2A0" stroke="#3A2C1A" strokeWidth={3} />
          <circle cx="540" cy="290" r="26" fill="#FFF3C8" style={{filter: 'drop-shadow(0 0 30px #FFE39A)'}} />
        </g>
      )}
      <rect x="780" y="520" width="200" height="260" rx="6" fill="#6B4A2E" />
      <rect x="800" y="540" width="160" height="220" fill="#8FB2C4" />
      <path d="M800 700 L860 640 L910 690 L960 650 L960 760 L800 760 Z" fill="#5E8A60" />
      <rect x="110" y="980" width="70" height="110" rx="10" fill="#E9E4DA" stroke="#2A2A2A" strokeWidth={3} />
      <rect x="132" y="1010" width="26" height="46" rx="5" fill="#CFC8BA" />
      <rect x="0" y="1660" width="1080" height="260" fill="#2E2620" />
      <rect x="0" y="1640" width="1080" height="24" fill="#5A4636" />
    </svg>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, transparent 50%, rgba(0,0,0,0.5))'}} />
  </AbsoluteFill>
);

/** looking up at the ceiling: panels, ceiling fan, lamp */
export const Ceiling: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 55%, #F2E9D6 0%, #C8BFAE 55%, #6E675C 100%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
        {Array.from({length: 6}, (_, i) => (
          <line key={`v${i}`} x1={i * 216} y1="0" x2={i * 216} y2="1920" stroke="rgba(0,0,0,0.12)" strokeWidth={4} />
        ))}
        {Array.from({length: 9}, (_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 240} x2="1080" y2={i * 240} stroke="rgba(0,0,0,0.12)" strokeWidth={4} />
        ))}
        <g transform={`translate(860 1000) rotate(${frame * 9})`}>
          {[0, 90, 180, 270].map((a) => (
            <rect key={a} x="-18" y="30" width="36" height="190" rx="14" fill="#7A5534" transform={`rotate(${a})`} />
          ))}
          <circle r="40" fill="#D8D2C4" stroke="#555" strokeWidth={4} />
        </g>
        <circle cx="540" cy="500" r="70" fill="#FFF6D8" style={{filter: 'drop-shadow(0 0 40px #FFE7A0)'}} />
      </svg>
    </AbsoluteFill>
  );
};

/** night window glass: dark garden behind, frame, reflection streaks */
export const GlassPane: React.FC = () => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, #0B1426 0%, #16283E 60%, #0E1A2A 100%)'}}>
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
      <circle cx="820" cy="380" r="60" fill="#EDE6C8" opacity={0.85} />
      {[[60, 1300, 200], [260, 1200, 260], [600, 1260, 220], [860, 1180, 280]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#0F2A22" />
      ))}
      {Array.from({length: 18}, (_, i) => (
        <circle key={`s${i}`} cx={(i * 211) % 1080} cy={(i * 137) % 900} r="3" fill="#fff" opacity={0.6} />
      ))}
      <path d="M-50 1600 L520 -50 L640 -50 L70 1600 Z" fill="#fff" opacity={0.07} />
      <path d="M260 1900 L900 -50 L960 -50 L320 1900 Z" fill="#fff" opacity={0.05} />
      <rect x="0" y="0" width="1080" height="1920" fill="none" stroke="#D8D2C4" strokeWidth={60} />
      {Array.from({length: 10}, (_, i) => (
        <circle key={`d${i}`} cx={80 + ((i * 97) % 900)} cy={200 + ((i * 173) % 1300)} r={6 + (i % 3) * 3} fill="#BFD8F0" opacity={0.35} />
      ))}
    </svg>
  </AbsoluteFill>
);

/** busy night street (noisy): buildings with lit windows, cars with headlights */
export const NoisyStreet: React.FC = () => {
  const frame = useCurrentFrame();
  const cx = (frame * 14) % 1600;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #120E26 0%, #2B2050 50%, #3B2A50 100%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
        {[[0, 500, 260], [270, 380, 220], [500, 560, 260], [770, 420, 310]].map(([x, y, w], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={1300 - y} fill="#1C1836" />
            {Array.from({length: 24}, (_, j) => (
              <rect key={j} x={x + 24 + (j % 4) * (w / 4.4)} y={y + 30 + Math.floor(j / 4) * 110} width="34" height="50" fill={(j * 7 + i) % 3 ? '#FFD87A' : '#2A2548'} opacity={0.9} />
            ))}
          </g>
        ))}
        <rect x="0" y="1300" width="1080" height="620" fill="#2A2A30" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={i * 260 + 40} y="1500" width="140" height="16" fill="#E8D86A" />
        ))}
        {[0, 1].map((k) => {
          const x = ((cx + k * 800) % 1600) - 400;
          return (
            <g key={k} transform={`translate(${x} ${k ? 1380 : 1580})`}>
              <rect x="0" y="0" width="300" height="90" rx="26" fill={k ? '#E8463A' : '#3D7BE8'} />
              <rect x="50" y="-50" width="170" height="64" rx="18" fill={k ? '#C33A30' : '#2E5EB8'} />
              <circle cx="60" cy="92" r="28" fill="#111" />
              <circle cx="240" cy="92" r="28" fill="#111" />
              <path d="M300 30 L520 -10 L520 90 Z" fill="#FFF4B8" opacity={0.35} />
            </g>
          );
        })}
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, transparent 50%, rgba(0,0,0,0.5))'}} />
    </AbsoluteFill>
  );
};

/* ---------------- props ---------------- */

/** expanding sound arcs (call); strong = thicker/faster */
export const SoundWaves: React.FC<{size?: number; strong?: boolean; color?: string}> = ({size = 360, strong = false, color = '#FFE45C'}) => {
  const frame = useCurrentFrame();
  const sp = strong ? 0.09 : 0.05;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{overflow: 'visible'}}>
      {[0, 1, 2, 3].map((i) => {
        const p = (frame * sp + i / 4) % 1;
        return <path key={i} d={`M${20 + p * 140} ${100 - 30 - p * 60} Q${50 + p * 160} 100 ${20 + p * 140} ${100 + 30 + p * 60}`} fill="none" stroke={color} strokeWidth={strong ? 12 : 8} strokeLinecap="round" opacity={1 - p} />;
      })}
    </svg>
  );
};

/** glue bottle (shaded) */
export const Glue: React.FC<{size?: number}> = ({size = 260}) => (
  <svg width={size} height={size * 1.6} viewBox="0 0 160 256" style={{overflow: 'visible', filter: 'drop-shadow(0 14px 18px rgba(0,0,0,0.45))'}}>
    <defs>
      <linearGradient id="gl1" x1="0" x2="1">
        <stop offset="0" stopColor="#D8DCE2" />
        <stop offset="0.5" stopColor="#FFFFFF" />
        <stop offset="1" stopColor="#B8BEC8" />
      </linearGradient>
    </defs>
    <path d="M66 10 L94 10 L100 60 L60 60 Z" fill="#E8463A" {...O} />
    <rect x="20" y="60" width="120" height="190" rx="22" fill="url(#gl1)" {...O} />
    <rect x="30" y="110" width="100" height="70" rx="10" fill="#F6C343" {...O} />
    <text x="80" y="157" textAnchor="middle" fontFamily={F_LABEL} fontWeight={900} fontSize="34" fill="#111">GAM</text>
  </svg>
);

/** big close-up of a gecko toe pad: lamellae stripes */
export const FootPad: React.FC<{size?: number}> = ({size = 760}) => (
  <svg width={size} height={size} viewBox="0 0 400 400" style={{overflow: 'visible', filter: 'drop-shadow(0 20px 24px rgba(0,0,0,0.5))'}}>
    <defs>
      <radialGradient id="fp" cx="45%" cy="35%" r="70%">
        <stop offset="0" stopColor="#F3E7CF" />
        <stop offset="1" stopColor="#C7B494" />
      </radialGradient>
    </defs>
    <rect x="150" y="260" width="100" height="160" rx="40" fill="#B9C6D3" {...O} />
    {[-60, -30, 0, 30, 60].map((a, i) => (
      <g key={i} transform={`rotate(${a} 200 300)`}>
        <rect x="178" y="70" width="44" height="230" rx="22" fill="#B9C6D3" {...O} />
        <ellipse cx="200" cy="100" rx="40" ry="62" fill="url(#fp)" {...O} />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <path key={k} d={`M168 ${62 + k * 14} Q200 ${70 + k * 14} 232 ${62 + k * 14}`} fill="none" stroke="#A8916E" strokeWidth={3} />
        ))}
      </g>
    ))}
  </svg>
);

/** magnifier lens showing setae (hair forest) branching into spatulae */
export const SetaeLens: React.FC<{size?: number; reveal?: number}> = ({size = 520, reveal = 1}) => {
  const frame = useCurrentFrame();
  const n = Math.round(26 * reveal);
  return (
    <svg width={size} height={size} viewBox="0 0 300 300" style={{overflow: 'visible', filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.5))'}}>
      <defs>
        <clipPath id="lens">
          <circle cx="150" cy="150" r="128" />
        </clipPath>
        <radialGradient id="lbg" cx="50%" cy="40%" r="70%">
          <stop offset="0" stopColor="#E9DCC2" />
          <stop offset="1" stopColor="#B49E7A" />
        </radialGradient>
      </defs>
      <circle cx="150" cy="150" r="128" fill="url(#lbg)" />
      <g clipPath="url(#lens)">
        {Array.from({length: n}, (_, i) => {
          const x = 20 + i * 10.5;
          const sw = Math.sin(frame * 0.08 + i) * 3;
          return (
            <g key={i}>
              <path d={`M${x} 300 Q${x + sw} 200 ${x + 4 + sw} 120`} fill="none" stroke="#8A7350" strokeWidth={3} />
              {[-8, -3, 2, 7].map((d) => (
                <path key={d} d={`M${x + 4 + sw} 120 L${x + 4 + sw + d} 104`} fill="none" stroke="#8A7350" strokeWidth={1.6} />
              ))}
              {[-8, -3, 2, 7].map((d) => (
                <rect key={`s${d}`} x={x + 2 + sw + d} y="99" width="5" height="3" fill="#5E4A2E" />
              ))}
            </g>
          );
        })}
      </g>
      <circle cx="150" cy="150" r="128" fill="none" stroke="#2A2A2A" strokeWidth={14} />
      <circle cx="150" cy="150" r="128" fill="none" stroke="#9AA0AA" strokeWidth={6} />
      <path d="M90 60 Q130 36 180 44" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.5} />
      <rect x="236" y="236" width="34" height="110" rx="14" fill="#2A2A2A" transform="rotate(-45 253 291)" />
    </svg>
  );
};

/** lab microscope (shaded) */
export const Microscope: React.FC<{size?: number}> = ({size = 440}) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 300 390" style={{overflow: 'visible', filter: 'drop-shadow(0 20px 24px rgba(0,0,0,0.5))'}}>
    <defs>
      <linearGradient id="ms" x1="0" x2="1">
        <stop offset="0" stopColor="#E9ECF2" />
        <stop offset="1" stopColor="#A8B0BC" />
      </linearGradient>
    </defs>
    <rect x="40" y="340" width="220" height="40" rx="14" fill="#2E3440" {...O} />
    <path d="M200 340 Q250 220 190 120 L160 140 Q210 220 170 340 Z" fill="#2E3440" {...O} />
    <rect x="70" y="250" width="170" height="20" rx="6" fill="#3E4656" {...O} />
    <rect x="98" y="30" width="56" height="200" rx="12" fill="url(#ms)" {...O} transform="rotate(-18 126 130)" />
    <rect x="86" y="10" width="40" height="40" rx="8" fill="#2E3440" {...O} transform="rotate(-18 106 30)" />
    <rect x="120" y="200" width="30" height="50" rx="6" fill="#5E6676" {...O} />
    <circle cx="215" cy="220" r="22" fill="#5E6676" {...O} />
  </svg>
);

/** spatula tips meeting a surface: molecules + weak attraction (van der Waals) */
export const VdW: React.FC<{size?: number; touch: number; pull: number}> = ({size = 900, touch, pull}) => {
  const frame = useCurrentFrame();
  const gap = 140 - touch * 110;
  return (
    <svg width={size} height={size * 0.9} viewBox="0 0 500 450" style={{overflow: 'visible'}}>
      {/* surface molecules */}
      {Array.from({length: 11}, (_, i) =>
        [0, 1].map((r) => <circle key={`${i}-${r}`} cx={20 + i * 46 + r * 23} cy={340 + r * 40} r="20" fill="#4E7BC8" stroke="#22355E" strokeWidth={3} />),
      )}
      {/* spatula tips */}
      {Array.from({length: 7}, (_, i) => {
        const x = 50 + i * 66;
        const y = 300 - gap;
        return (
          <g key={i}>
            <path d={`M${x} 0 Q${x + 6} ${y / 2} ${x} ${y - 20}`} fill="none" stroke="#C49A6A" strokeWidth={10} />
            <path d={`M${x - 24} ${y} L${x + 24} ${y} L${x + 8} ${y - 24} L${x - 8} ${y - 24} Z`} fill="#E8B27A" stroke="#7A5530" strokeWidth={3} />
            {pull > 0 && (
              <g opacity={pull * (0.55 + Math.abs(Math.sin(frame * 0.2 + i)) * 0.45)}>
                {[-12, 0, 12].map((d) => (
                  <line key={d} x1={x + d} y1={y + 4} x2={x + d} y2={318} stroke="#FFE45C" strokeWidth={3} strokeDasharray="5 5" />
                ))}
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};

/** strength bar filling up */
export const PowerBar: React.FC<{p: number; label: string}> = ({p, label}) => (
  <div style={{width: 160, height: 620, background: 'rgba(0,0,0,0.5)', borderRadius: 30, border: '6px solid #fff', position: 'relative', overflow: 'hidden', boxShadow: '0 14px 30px rgba(0,0,0,0.5)'}}>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${p * 100}%`, background: 'linear-gradient(0deg, #FF6A2A, #FFD23A)'}} />
    <div style={{position: 'absolute', top: 20, width: '100%', textAlign: 'center', fontFamily: F_LABEL, fontWeight: 900, fontSize: 30, color: '#fff'}}>{label}</div>
  </div>
);

/** many glowing dots = millions of setae working together */
export const SetaeField: React.FC<{p: number; size?: number}> = ({p, size = 640}) => {
  const n = 18 * 18;
  return (
    <svg width={size} height={size} viewBox="0 0 360 360">
      {Array.from({length: n}, (_, i) => {
        const on = i / n < p;
        return <circle key={i} cx={10 + (i % 18) * 20} cy={10 + Math.floor(i / 18) * 20} r={on ? 6 : 4} fill={on ? '#FFD23A' : '#5E6676'} style={on ? {filter: 'drop-shadow(0 0 4px #FFB020)'} : undefined} />;
      })}
    </svg>
  );
};

export const Heart: React.FC<{size?: number}> = ({size = 200}) => {
  const frame = useCurrentFrame();
  const s = 1 + Math.abs(Math.sin(frame * 0.2)) * 0.08;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{transform: `scale(${s})`, filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.4))'}}>
      <path d="M50 88 C10 60 6 30 26 20 C38 14 48 22 50 32 C52 22 62 14 74 20 C94 30 90 60 50 88 Z" fill="#FF4F7A" stroke="#7A1030" strokeWidth={3} />
      <path d="M30 32 Q34 26 40 28" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    </svg>
  );
};

export const Warn: React.FC<{size?: number}> = ({size = 220}) => (
  <svg width={size} height={size} viewBox="0 0 100 92" style={{filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.4))'}}>
    <path d="M50 4 L96 88 L4 88 Z" fill="#FFD23A" stroke="#111" strokeWidth={5} strokeLinejoin="round" />
    <rect x="45" y="30" width="10" height="34" rx="4" fill="#111" />
    <circle cx="50" cy="75" r="6" fill="#111" />
  </svg>
);

/** journal page (only what the voiceover states: journal name + year) */
export const Journal: React.FC<{w?: number}> = ({w = 560}) => (
  <div style={{width: w, background: '#FBF8F0', borderRadius: 12, padding: 34, boxShadow: '0 20px 40px rgba(0,0,0,0.5)', transform: 'rotate(-4deg)', boxSizing: 'border-box'}}>
    <div style={{fontFamily: '"DM Serif Display", serif', fontSize: 54, color: '#1F3A6B', lineHeight: 1.05}}>Journal Royal Society</div>
    <div style={{fontFamily: F_LABEL, fontWeight: 800, fontSize: 36, color: '#333', marginTop: 10}}>2017</div>
    {[0.95, 0.8, 0.9, 0.7, 0.85, 0.6].map((k, i) => (
      <div key={i} style={{height: 14, width: `${k * 100}%`, background: '#C8C2B4', borderRadius: 7, marginTop: 16}} />
    ))}
  </div>
);

/** call pattern graph: bars changing (quiet vs noisy) */
export const CallGraph: React.FC<{noisy: number; w?: number}> = ({noisy, w = 620}) => {
  const frame = useCurrentFrame();
  const bars = 14;
  return (
    <div style={{width: w, padding: 26, background: 'rgba(10,12,24,0.75)', borderRadius: 26, border: '4px solid rgba(255,255,255,0.8)', boxSizing: 'border-box'}}>
      <div style={{display: 'flex', alignItems: 'flex-end', gap: 10, height: 220}}>
        {Array.from({length: bars}, (_, i) => {
          const base = i % 3 === 0 ? 0.8 : 0.25;
          const h = base * (1 - noisy) + (i % 2 === 0 ? 0.95 : 0.35) * noisy;
          const wob = 0.9 + Math.abs(Math.sin(frame * 0.2 + i)) * 0.1;
          return <div key={i} style={{flex: 1, height: `${h * wob * 100}%`, background: noisy > 0.5 ? 'linear-gradient(0deg,#FF6A2A,#FFD23A)' : 'linear-gradient(0deg,#2FA8E8,#7FE8FF)', borderRadius: 8}} />;
        })}
      </div>
    </div>
  );
};

/** volume / tone knobs (adjusting the voice) */
export const Mixer: React.FC<{size?: number}> = ({size = 520}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 300 180" style={{filter: 'drop-shadow(0 16px 20px rgba(0,0,0,0.5))'}}>
      <rect x="4" y="4" width="292" height="172" rx="20" fill="#2A2E3A" stroke="#111" strokeWidth={4} />
      {[0, 1, 2, 3, 4].map((i) => {
        const y = 40 + (Math.sin(frame * 0.12 + i * 1.3) * 0.5 + 0.5) * 90;
        return (
          <g key={i}>
            <rect x={40 + i * 55} y="30" width="8" height="120" rx="4" fill="#111" />
            <rect x={28 + i * 55} y={y} width="32" height="20" rx="5" fill={i === 2 ? '#FFD23A' : '#E8E8E8'} />
          </g>
        );
      })}
    </svg>
  );
};

/** question marks floating (confused predator) */
export const Confused: React.FC<{size?: number}> = ({size = 160}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'relative', width: size, height: size}}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: i * size * 0.32, top: Math.sin(frame * 0.15 + i) * 12 + (i % 2) * 30, fontFamily: F_LABEL, fontWeight: 900, fontSize: size * 0.5, color: '#FFE45C', WebkitTextStroke: '4px #111', paintOrder: 'stroke fill'}}>
          ?
        </div>
      ))}
    </div>
  );
};

/** small person silhouette for scale */
export const Person: React.FC<{h?: number}> = ({h = 700}) => (
  <svg width={h * 0.4} height={h} viewBox="0 0 160 400" style={{filter: 'drop-shadow(0 10px 16px rgba(0,0,0,0.5))'}}>
    <circle cx="80" cy="50" r="40" fill="#E4B48C" stroke="#111" strokeWidth={4} />
    <path d="M40 30 Q80 -10 120 30 Q110 14 80 14 Q50 14 40 30 Z" fill="#222" />
    <ellipse cx="66" cy="50" rx="6" ry="9" fill="#111" />
    <ellipse cx="94" cy="50" rx="6" ry="9" fill="#111" />
    <ellipse cx="80" cy="74" rx="10" ry="8" fill="#7A2A2A" />
    <path d="M30 100 Q80 86 130 100 L140 250 L20 250 Z" fill="#3D7BE8" stroke="#111" strokeWidth={4} />
    <path d="M30 104 L0 60 M130 104 L160 60" stroke="#E4B48C" strokeWidth={22} strokeLinecap="round" />
    <rect x="34" y="250" width="40" height="140" rx="12" fill="#2A2E3A" stroke="#111" strokeWidth={4} />
    <rect x="86" y="250" width="40" height="140" rx="12" fill="#2A2E3A" stroke="#111" strokeWidth={4} />
  </svg>
);
