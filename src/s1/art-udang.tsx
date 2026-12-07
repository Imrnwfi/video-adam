// Shaded vector art for the pistol-shrimp video — Style 1: gradients + thin dark outlines.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {F_COND, F_LABEL, Grade} from './ui1';

const OL = '#3A0E0A';
const O = {stroke: OL, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

export const lerp = (t: number, a: number, b: number, x0: number, x1: number) =>
  interpolate(t, [a, b], [x0, x1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/** underwater backdrop with light rays + reef floor */
export const Sea: React.FC<{dark?: boolean; floor?: boolean}> = ({dark, floor = true}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: dark ? 'linear-gradient(180deg, #123A5A 0%, #08203A 45%, #020A16 100%)' : 'linear-gradient(180deg, #2FA6D0 0%, #156A9A 40%, #0A2E4E 100%)'}}>
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: 100 + i * 250 + Math.sin(frame * 0.02 + i) * 40,
            top: -200,
            width: 90,
            height: 1700,
            background: `linear-gradient(180deg, rgba(255,255,255,${dark ? 0.1 : 0.26}), transparent 80%)`,
            transform: `rotate(${12 - i * 4}deg)`,
            filter: 'blur(14px)',
          }}
        />
      ))}
      {floor && (
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
          <defs>
            <linearGradient id="sand" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={dark ? '#5A5040' : '#D8C08A'} />
              <stop offset="1" stopColor={dark ? '#2A2418' : '#8A6E40'} />
            </linearGradient>
          </defs>
          <path d="M0 1130 Q200 1090 420 1120 Q700 1150 1080 1100 L1080 1920 L0 1920 Z" fill="url(#sand)" />
          {[
            [90, 1110, '#E0607A'],
            [960, 1090, '#F09A3A'],
            [180, 1130, '#8A5CD0'],
          ].map(([x, y, c], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              {[-30, -10, 10, 30].map((a, j) => (
                <path key={j} d={`M0 0 Q${a * 0.6} -60 ${a} ${-110 - j * 10 + Math.sin(frame * 0.05 + j) * 6}`} stroke={c as string} strokeWidth={16} strokeLinecap="round" fill="none" opacity={dark ? 0.5 : 0.9} />
              ))}
            </g>
          ))}
          <ellipse cx="760" cy="1130" rx="120" ry="40" fill={dark ? '#3A3428' : '#9A8458'} />
        </svg>
      )}
      <Grade />
    </AbsoluteFill>
  );
};

/**
 * Pistol shrimp, side view facing right, with one huge snapping claw (front) and one small claw.
 * snap: 0 = claw cocked open, 1 = shut. glow: highlight on the big claw.
 */
export const Shrimp: React.FC<{w?: number; snap?: number; glow?: number; smallGlow?: number; flip?: boolean; dizzy?: boolean}> = ({w = 700, snap = 0, glow = 0, smallGlow = 0, flip = false}) => {
  const frame = useCurrentFrame();
  const sw = Math.sin(frame * 0.25);
  const open = (1 - snap) * 34;
  return (
    <svg width={w} height={w * 0.62} viewBox="0 0 700 434" style={{overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}}>
      <defs>
        <linearGradient id="shb" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#FF9A6A" />
          <stop offset="0.55" stopColor="#E0583A" />
          <stop offset="1" stopColor="#9A2A1A" />
        </linearGradient>
        <linearGradient id="shc" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#FFB27A" />
          <stop offset="0.6" stopColor="#E86A3E" />
          <stop offset="1" stopColor="#A8301E" />
        </linearGradient>
      </defs>
      {/* tail fan */}
      <path d={`M40 ${250 + sw * 4} L-10 ${200 + sw * 6} L-4 ${300 + sw * 6} Z`} fill="url(#shb)" {...O} />
      <path d={`M40 ${250 + sw * 4} L0 ${250 + sw * 8} L-20 ${330} Z`} fill="#C8442C" {...O} />
      {/* body segments */}
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${40 + i * 52} ${236 - i * 6} Q${66 + i * 52} ${182 - i * 8} ${96 + i * 52} ${228 - i * 6} L${96 + i * 52} ${296} Q${66 + i * 52} ${308} ${40 + i * 52} 296 Z`} fill="url(#shb)" {...O} />
      ))}
      {/* carapace */}
      <path d="M290 210 Q330 150 430 160 Q500 170 520 220 Q520 290 470 300 L300 300 Q280 260 290 210 Z" fill="url(#shb)" {...O} />
      <path d="M310 200 Q380 168 470 186" stroke="#FFD0B0" strokeWidth={6} fill="none" opacity={0.7} />
      {/* legs */}
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${130 + i * 70} 298 l${-8 + Math.sin(frame * 0.4 + i) * 6} 50`} stroke="#B8402A" strokeWidth={6} strokeLinecap="round" />
      ))}
      {/* antennae */}
      <path d={`M500 200 Q620 ${90 + sw * 10} 700 ${60 + sw * 14}`} stroke="#E86A3E" strokeWidth={4} fill="none" />
      <path d={`M505 210 Q640 ${150 - sw * 10} 720 ${140 - sw * 10}`} stroke="#E86A3E" strokeWidth={4} fill="none" />
      {/* eye */}
      <circle cx="488" cy="196" r="15" fill="#111" stroke="#fff" strokeWidth={4} />
      <circle cx="493" cy="191" r="4" fill="#fff" />
      {/* small claw (back) */}
      <g style={{filter: smallGlow > 0 ? `drop-shadow(0 0 ${18 * smallGlow}px #7FE8FF)` : undefined}}>
        <path d="M470 290 Q520 320 560 312" stroke="#C8442C" strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M556 300 Q600 296 610 312 Q600 328 556 324 Z" fill="url(#shc)" {...O} />
      </g>
      {/* big claw (front) */}
      <g transform="translate(440 300) scale(1.45) translate(-440 -300)" style={{filter: glow > 0 ? `drop-shadow(0 0 ${26 * glow}px #FFE45C)` : undefined}}>
        <path d="M430 280 Q470 330 520 340" stroke="#B8402A" strokeWidth={22} fill="none" strokeLinecap="round" />
        <path d="M500 300 Q560 270 640 290 Q700 310 690 350 Q680 390 600 392 Q530 392 500 360 Z" fill="url(#shc)" {...O} />
        <path d="M520 310 Q580 296 640 306" stroke="#FFD8B8" strokeWidth={6} fill="none" opacity={0.7} />
        {/* movable finger (dactyl) */}
        <g transform={`rotate(${-open} 650 300)`}>
          <path d="M640 296 Q710 270 760 300 Q740 312 680 316 Z" fill="#E86A3E" {...O} />
        </g>
        <path d="M680 352 Q740 340 770 330 Q740 368 680 372 Z" fill="#D85A34" {...O} />
      </g>
    </svg>
  );
};

/** cartoon "BANG!" burst */
export const Bang: React.FC<{size?: number; text?: string; color?: string}> = ({size = 360, text = 'BANG!', color = '#FFE45C'}) => {
  const frame = useCurrentFrame();
  const s = 1 + Math.abs(Math.sin(frame * 0.5)) * 0.05;
  const pts = Array.from({length: 24}, (_, i) => {
    const r = i % 2 ? 110 : 170;
    const a = (i / 24) * Math.PI * 2;
    return `${180 + Math.cos(a) * r},${180 + Math.sin(a) * r}`;
  }).join(' ');
  return (
    <div style={{position: 'relative', width: size, height: size, transform: `scale(${s})`}}>
      <svg width={size} height={size} viewBox="0 0 360 360" style={{position: 'absolute', filter: `drop-shadow(0 0 24px ${color})`}}>
        <polygon points={pts} fill={color} stroke="#111" strokeWidth={7} strokeLinejoin="round" />
      </svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F_COND, fontSize: size * 0.24, color: '#E8263A', WebkitTextStroke: '6px #111', paintOrder: 'stroke fill', transform: 'rotate(-8deg)'}}>{text}</div>
    </div>
  );
};

/** high-speed water jet streaks, flowing right */
export const Jet: React.FC<{w?: number; p?: number}> = ({w = 520, p = 1}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={w} height={140} viewBox={`0 0 ${w} 140`} style={{overflow: 'visible'}}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const k = ((frame * 18 + i * 70) % w) / w;
        const y = 70 + (i - 2.5) * 16;
        return <line key={i} x1={k * w * p} y1={y} x2={Math.min(w * p, k * w * p + 120)} y2={y} stroke="#DDF8FF" strokeWidth={8 - Math.abs(i - 2.5) * 2} strokeLinecap="round" opacity={0.9} style={{filter: 'drop-shadow(0 0 8px #7FE8FF)'}} />;
      })}
      <path d={`M0 70 L${w * p} 40 L${w * p} 100 Z`} fill="rgba(160,240,255,0.25)" />
    </svg>
  );
};

/** cavitation bubble: grows (r 0..1), collapses (c 0..1) with optional flash */
export const CavBubble: React.FC<{size?: number; r?: number; c?: number; flash?: number}> = ({size = 320, r = 1, c = 0, flash = 0}) => {
  const rad = 140 * r * (1 - c * 0.92);
  return (
    <svg width={size} height={size} viewBox="0 0 320 320" style={{overflow: 'visible'}}>
      <defs>
        <radialGradient id="cb" cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="rgba(255,255,255,0.85)" />
          <stop offset="0.5" stopColor="rgba(160,230,255,0.25)" />
          <stop offset="1" stopColor="rgba(120,200,255,0.55)" />
        </radialGradient>
        <radialGradient id="fl" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.3" stopColor="#FFF4B0" />
          <stop offset="1" stopColor="rgba(255,220,80,0)" />
        </radialGradient>
      </defs>
      {rad > 1 && <circle cx="160" cy="160" r={rad} fill="url(#cb)" stroke="#fff" strokeWidth={4} />}
      {flash > 0 && <circle cx="160" cy="160" r={60 + flash * 120} fill="url(#fl)" opacity={flash} />}
    </svg>
  );
};

/** expanding shockwave rings */
export const Shock: React.FC<{size?: number; color?: string}> = ({size = 600, color = '#FFFFFF'}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 600 600" style={{overflow: 'visible'}}>
      {[0, 1, 2].map((i) => {
        const k = ((frame + i * 12) % 36) / 36;
        return <circle key={i} cx="300" cy="300" r={30 + k * 270} fill="none" stroke={color} strokeWidth={10 * (1 - k) + 2} opacity={1 - k} />;
      })}
    </svg>
  );
};

/** small fish (prey); stunned = upside-down with dizzy marks */
export const Fish: React.FC<{size?: number; stunned?: boolean}> = ({size = 220, stunned = false}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 220 132" style={{overflow: 'visible', transform: stunned ? `rotate(${170 + Math.sin(frame * 0.2) * 8}deg)` : `translateY(${Math.sin(frame * 0.15) * 6}px)`}}>
      <defs>
        <linearGradient id="fi" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#FFE07A" />
          <stop offset="1" stopColor="#3FA4D8" />
        </linearGradient>
      </defs>
      <path d="M30 66 L-10 30 L-10 102 Z" fill="#3FA4D8" {...O} />
      <ellipse cx="110" cy="66" rx="90" ry="50" fill="url(#fi)" {...O} />
      <path d="M90 20 Q110 0 140 20" fill="#3FA4D8" {...O} />
      {stunned ? (
        <path d="M150 50 l16 16 m0 -16 l-16 16" stroke="#111" strokeWidth={5} strokeLinecap="round" />
      ) : (
        <circle cx="158" cy="56" r="10" fill="#111" />
      )}
      {stunned &&
        [0, 1, 2].map((i) => {
          const a = frame * 0.2 + (i * Math.PI * 2) / 3;
          return <text key={i} x={110 + Math.cos(a) * 60} y={150 + Math.sin(a) * 14} fontSize={30} fill="#FFE45C" transform="rotate(180 110 150)">★</text>;
        })}
    </svg>
  );
};

/** journal paper card (real study: Nature, 2001) */
export const Paper: React.FC<{w?: number}> = ({w = 520}) => (
  <div style={{width: w, background: '#FBF8F0', borderRadius: 12, padding: 34, boxShadow: '0 20px 40px rgba(0,0,0,0.5)', transform: 'rotate(-4deg)', boxSizing: 'border-box'}}>
    <div style={{fontFamily: '"DM Serif Display", serif', fontSize: 72, color: '#B0182E', lineHeight: 1}}>nature</div>
    <div style={{fontFamily: F_LABEL, fontWeight: 800, fontSize: 34, color: '#333', marginTop: 8}}>2001</div>
    {[0.95, 0.8, 0.9, 0.7, 0.85, 0.6].map((k, i) => (
      <div key={i} style={{height: 14, width: `${k * 100}%`, background: '#C8C2B4', borderRadius: 7, marginTop: 16}} />
    ))}
  </div>
);

/** thermometer rising to p (0..1) */
export const Thermo: React.FC<{p: number; size?: number}> = ({p, size = 520}) => (
  <svg width={size * 0.34} height={size} viewBox="0 0 120 420" style={{overflow: 'visible', filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.5))'}}>
    <rect x="35" y="10" width="50" height="330" rx="25" fill="#F4F4F4" stroke="#111" strokeWidth={6} />
    <rect x="47" y={30 + 300 * (1 - p)} width="26" height={310 - 300 * (1 - p)} rx="13" fill="#E8263A" />
    <circle cx="60" cy="360" r="50" fill="#E8263A" stroke="#111" strokeWidth={6} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <line key={i} x1="85" y1={50 + i * 50} x2="100" y2={50 + i * 50} stroke="#111" strokeWidth={4} />
    ))}
  </svg>
);

/** laser beam from the claw tip */
export const Laser: React.FC<{w?: number}> = ({w = 600}) => {
  const frame = useCurrentFrame();
  const fl = 0.8 + Math.abs(Math.sin(frame * 0.7)) * 0.2;
  return (
    <svg width={w} height={80} viewBox={`0 0 ${w} 80`} style={{overflow: 'visible'}}>
      <rect x="0" y="22" width={w} height="36" rx="18" fill="#FF3B6B" opacity={0.45 * fl} style={{filter: 'blur(8px)'}} />
      <rect x="0" y="32" width={w} height="16" rx="8" fill="#FFE0EA" opacity={fl} style={{filter: 'drop-shadow(0 0 16px #FF3B6B)'}} />
    </svg>
  );
};

/** mineral water bottle with a straining hand */
export const BottleStruggle: React.FC<{size?: number}> = ({size = 360}) => {
  const frame = useCurrentFrame();
  const sh = Math.sin(frame * 1.2) * 3;
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 300 420" style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id="bt" x1="0" x2="1">
          <stop offset="0" stopColor="rgba(180,230,255,0.7)" />
          <stop offset="0.5" stopColor="rgba(240,252,255,0.9)" />
          <stop offset="1" stopColor="rgba(150,210,240,0.7)" />
        </linearGradient>
      </defs>
      <rect x="120" y={20 + sh} width="60" height="44" rx="8" fill="#2F6FD0" stroke="#111" strokeWidth={5} />
      <path d="M110 64 L190 64 Q230 100 230 150 L230 390 Q230 410 210 410 L90 410 Q70 410 70 390 L70 150 Q70 100 110 64 Z" fill="url(#bt)" stroke="#111" strokeWidth={5} />
      <rect x="70" y="200" width="160" height="90" fill="#5BB8F0" stroke="#111" strokeWidth={4} />
      <path d={`M150 ${10 + sh} Q210 -10 230 ${30 + sh} Q240 60 200 ${70 + sh} L150 ${60 + sh} Z`} fill="#F6CDA8" stroke="#111" strokeWidth={5} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${245 + i * 4} ${20 + i * 22} l20 -6`} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      ))}
    </svg>
  );
};

/** shark (side view, facing left) */
export const Shark: React.FC<{w?: number}> = ({w = 620}) => {
  const frame = useCurrentFrame();
  const t = Math.sin(frame * 0.15) * 6;
  return (
    <svg width={w} height={w * 0.5} viewBox="0 0 620 310" style={{overflow: 'visible', transform: `translateY(${Math.sin(frame * 0.07) * 8}px)`}}>
      <defs>
        <linearGradient id="sk" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#7A90A8" />
          <stop offset="0.55" stopColor="#4E6480" />
          <stop offset="0.56" stopColor="#E8EEF2" />
          <stop offset="1" stopColor="#C8D2DA" />
        </linearGradient>
      </defs>
      <path d={`M540 150 L620 ${70 + t} L600 150 L620 ${240 + t} Z`} fill="#4E6480" stroke="#111" strokeWidth={4} />
      <path d="M20 160 Q80 90 260 90 Q440 92 560 150 Q440 220 260 220 Q90 220 20 160 Z" fill="url(#sk)" stroke="#111" strokeWidth={4} />
      <path d="M250 92 L300 10 L340 96 Z" fill="#4E6480" stroke="#111" strokeWidth={4} />
      <path d="M220 200 L180 270 L280 210 Z" fill="#4E6480" stroke="#111" strokeWidth={4} />
      <circle cx="110" cy="138" r="9" fill="#111" />
      <path d="M40 172 Q90 196 150 176" fill="#fff" stroke="#111" strokeWidth={4} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${54 + i * 16} ${178 + Math.sin(i) * 2} l6 10 l6 -10`} fill="#fff" stroke="#111" strokeWidth={2} />
      ))}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${180 + i * 14} 130 q-6 20 0 40`} stroke="#2E3E52" strokeWidth={4} fill="none" />
      ))}
    </svg>
  );
};
