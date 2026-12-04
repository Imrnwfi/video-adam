import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {INK} from './ui2';

const L = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/**
 * Cartoon mosquito, side view facing right. ~ 360x300 at size 360.
 * kind: female (thin antennae + proboscis) | male (feathery antennae).
 * mood: normal | smug | x. glow: glowing eyes (dark scenes). sip: proboscis dips (feeding).
 */
export const Nyamuk: React.FC<{
  size?: number;
  kind?: 'female' | 'male';
  mood?: 'normal' | 'smug' | 'x';
  glow?: boolean;
  hover?: boolean;
  flip?: boolean;
}> = ({size = 360, kind = 'female', mood = 'normal', glow = false, hover = true, flip = false}) => {
  const frame = useCurrentFrame();
  const flap = Math.abs(Math.sin(frame * 1.6));
  const bob = hover ? Math.sin(frame * 0.18) * 10 : 0;
  return (
    <svg
      width={size}
      height={size * (300 / 360)}
      viewBox="0 0 360 300"
      style={{overflow: 'visible', transform: `translateY(${bob}px) scaleX(${flip ? -1 : 1})`}}
    >
      {/* legs */}
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M${170 + i * 18} 170 L${150 + i * 34} 230 L${130 + i * 50} 290`}
          fill="none"
          stroke={INK}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {/* wings */}
      <g opacity={0.75}>
        <ellipse cx="170" cy={110 - flap * 20} rx="70" ry={22 + flap * 10} transform={`rotate(${-30 - flap * 25} 190 140)`} fill="#DDF3FF" {...L} strokeWidth={4} />
        <ellipse cx="200" cy={110 - flap * 20} rx="64" ry={20 + flap * 10} transform={`rotate(${-12 - flap * 25} 200 140)`} fill="#EAF8FF" {...L} strokeWidth={4} />
      </g>
      {/* abdomen (striped) */}
      <path d="M150 150 C110 150 40 170 20 196 C40 214 120 196 158 176 Z" fill="#2B2D38" {...L} />
      {[50, 80, 110].map((x) => (
        <path key={x} d={`M${x} ${182 - (x - 50) * 0.12} L${x + 8} ${200 - (x - 50) * 0.14}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      ))}
      {/* thorax */}
      <ellipse cx="190" cy="152" rx="44" ry="34" fill="#3A3D4C" {...L} />
      <path d="M176 128 L176 176 M198 124 L198 180" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      {/* head */}
      <circle cx="250" cy="128" r="34" fill="#3A3D4C" {...L} />
      {/* antennae */}
      {kind === 'male' ? (
        <g>
          {[0, 1].map((k) => (
            <g key={k} transform={`rotate(${k ? -18 : -40} 260 100)`}>
              <path d="M260 100 L260 30" stroke={INK} strokeWidth={4} />
              {[40, 52, 64, 76, 88].map((y) => (
                <path key={y} d={`M244 ${y} L276 ${y - 6}`} stroke="#6A6E80" strokeWidth={4} strokeLinecap="round" />
              ))}
            </g>
          ))}
        </g>
      ) : (
        <path d="M262 98 C270 70 282 52 296 40 M252 96 C254 70 260 50 268 34" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      )}
      {/* proboscis */}
      <path d={kind === 'female' ? 'M280 140 L348 176' : 'M280 140 L322 160'} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      {/* eye */}
      {mood === 'x' ? (
        <path d="M248 112 L268 132 M268 112 L248 132" {...L} stroke="#fff" />
      ) : (
        <>
          <circle cx="258" cy="122" r="15" fill={glow ? '#FF4D5E' : '#fff'} {...L} strokeWidth={4} />
          {!glow && <circle cx="262" cy="124" r="7" fill={INK} />}
          {glow && <circle cx="258" cy="122" r="26" fill="#FF4D5E" opacity={0.35} />}
          {mood === 'smug' && <path d="M240 110 L276 108" stroke={INK} strokeWidth={8} strokeLinecap="round" />}
        </>
      )}
      {kind === 'female' && mood !== 'x' && <path d="M268 106 L276 98 M262 104 L266 95" stroke={INK} strokeWidth={3} strokeLinecap="round" />}
    </svg>
  );
};

export const Drop: React.FC<{size?: number; color?: string}> = ({size = 120, color = '#E23A4A'}) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 100 130">
    <path d="M50 6 C66 40 92 62 92 86 C92 110 72 124 50 124 C28 124 8 110 8 86 C8 62 34 40 50 6 Z" fill={color} {...L} />
    <path d="M30 86 C30 74 36 66 42 62" stroke="rgba(255,255,255,0.6)" strokeWidth={8} fill="none" strokeLinecap="round" />
  </svg>
);

export const NoSign: React.FC<{size?: number; p?: number}> = ({size = 200, p = 1}) => (
  <svg width={size} height={size} viewBox="0 0 200 200" style={{overflow: 'visible'}}>
    <circle cx="100" cy="100" r="84" fill="none" stroke="#F0435A" strokeWidth={16} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    <path d="M42 42 L158 158" stroke="#F0435A" strokeWidth={16} strokeLinecap="round" opacity={p > 0.9 ? 1 : 0} />
  </svg>
);

export const Flower: React.FC<{size?: number}> = ({size = 300}) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.06) * 3;
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 300 420">
      <g transform={`rotate(${sway} 150 420)`}>
        <path d="M150 420 C150 330 140 260 150 180" fill="none" stroke="#3E9B4F" strokeWidth={14} strokeLinecap="round" />
        <path d="M148 330 C100 300 70 310 60 330 C90 350 120 350 148 330 Z" fill="#5BC46B" {...L} />
        <path d="M152 280 C200 250 230 260 240 280 C210 300 180 300 152 280 Z" fill="#5BC46B" {...L} />
        {Array.from({length: 7}).map((_, i) => (
          <ellipse key={i} cx="150" cy="105" rx="34" ry="62" fill="#FF8FB8" transform={`rotate(${i * (360 / 7)} 150 150)`} {...L} />
        ))}
        <circle cx="150" cy="150" r="40" fill="#FFD84A" {...L} />
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={136 + (i % 3) * 14} cy={140 + Math.floor(i / 3) * 18} r="4" fill="#E0A800" />
        ))}
      </g>
    </svg>
  );
};

/** cluster of eggs that pops in progressively (p 0..1) */
export const Eggs: React.FC<{p: number; n?: number}> = ({p, n = 60}) => (
  <svg width="620" height="300" viewBox="0 0 620 300">
    <ellipse cx="310" cy="250" rx="300" ry="40" fill="#4FA3D9" opacity={0.6} />
    {Array.from({length: n}).map((_, i) => {
      const show = interpolate(p, [i / n, i / n + 0.05], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      const row = Math.floor(i / 15);
      const x = 40 + (i % 15) * 37 + (row % 2) * 18;
      const y = 230 - row * 30;
      return <ellipse key={i} cx={x} cy={y} rx={14 * show} ry={22 * show} fill="#F4EBD6" stroke={INK} strokeWidth={3} />;
    })}
  </svg>
);

/** puffs of CO2 from left to right */
export const Co2: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg width="520" height="260" viewBox="0 0 520 260" style={{overflow: 'visible'}}>
      {[0, 1, 2].map((i) => {
        const q = ((frame * 0.012 + i / 3) % 1);
        const x = 20 + q * 420;
        const s = 0.6 + q * 0.7;
        return (
          <g key={i} transform={`translate(${x} ${130 - q * 40}) scale(${s})`} opacity={1 - q * 0.7}>
            <path d="M-60 20 C-80 0 -60 -30 -36 -24 C-30 -50 10 -54 20 -30 C46 -40 70 -14 56 8 C70 30 40 44 20 34 C0 50 -40 46 -60 20 Z" fill="#E8EEF5" {...L} strokeWidth={4} />
            <text x="0" y="12" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize="30" fill={INK}>
              CO₂
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/** forearm with heat waves (red) + smell squiggles (green) */
export const Arm: React.FC<{heat: number; smell: number}> = ({heat, smell}) => {
  const frame = useCurrentFrame();
  return (
    <svg width="760" height="420" viewBox="0 0 760 420" style={{overflow: 'visible'}}>
      <path d="M0 300 C200 270 420 260 560 270 C620 274 680 290 700 320 C690 350 620 360 560 350 C420 340 200 360 0 380 Z" fill="#F2C29A" {...L} strokeWidth={6} />
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M${180 + i * 140} 250 c-20 -30 20 -50 0 -80 c-20 -30 20 -50 0 -80`}
          fill="none"
          stroke="#F0435A"
          strokeWidth={8}
          strokeLinecap="round"
          opacity={heat}
          transform={`translate(0 ${-Math.sin(frame * 0.1 + i) * 6})`}
        />
      ))}
      {[0, 1].map((i) => (
        <path
          key={i}
          d={`M${250 + i * 160} 250 q20 -30 40 -10 q20 20 40 -10 q20 -30 40 -10`}
          fill="none"
          stroke="#3BC46A"
          strokeWidth={8}
          strokeLinecap="round"
          opacity={smell}
          transform={`translate(${Math.sin(frame * 0.08 + i) * 8} ${-60 - i * 40})`}
        />
      ))}
    </svg>
  );
};

/** big ear (side) with buzzing sound lines */
export const Ear: React.FC<{buzz: number}> = ({buzz}) => {
  const frame = useCurrentFrame();
  return (
    <svg width="380" height="420" viewBox="0 0 380 420" style={{overflow: 'visible'}}>
      <path d="M120 40 C240 0 340 90 320 200 C300 300 220 300 200 380 C190 420 120 410 120 360 C120 320 160 300 160 260" fill="#F2C29A" {...L} strokeWidth={7} />
      <path d="M150 120 C220 90 270 150 250 210 C236 250 200 250 196 290" fill="none" {...L} strokeWidth={6} />
      {buzz > 0 &&
        [0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M${-20 - i * 40} ${150 + i * 10} l-30 -20 l30 -20 l-30 -20`}
            fill="none"
            stroke="#FFD84A"
            strokeWidth={9}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={buzz * (0.6 + 0.4 * Math.abs(Math.sin(frame * 0.8 + i)))}
          />
        ))}
    </svg>
  );
};

export const Bulb: React.FC<{on: boolean}> = ({on}) => (
  <svg width="240" height="320" viewBox="0 0 240 320" style={{overflow: 'visible'}}>
    {on &&
      Array.from({length: 8}).map((_, i) => (
        <path key={i} d="M120 -10 L120 -50" stroke="#FFD84A" strokeWidth={10} strokeLinecap="round" transform={`rotate(${i * 45 - 157} 120 120)`} />
      ))}
    <circle cx="120" cy="120" r="90" fill={on ? '#FFE45C' : '#D7DDE6'} {...L} strokeWidth={7} />
    {on && <circle cx="120" cy="120" r="130" fill="#FFE45C" opacity={0.25} />}
    <path d="M96 150 L110 120 L130 150 L144 120" fill="none" stroke={on ? '#E08A00' : '#8C94A3'} strokeWidth={6} />
    <rect x="80" y="210" width="80" height="60" rx="10" fill="#8C94A3" {...L} />
    <path d="M80 230 L160 230 M80 250 L160 250" {...L} strokeWidth={4} />
  </svg>
);

export const Poof: React.FC<{p: number}> = ({p}) => (
  <svg width="320" height="320" viewBox="-160 -160 320 320" style={{overflow: 'visible'}}>
    {Array.from({length: 7}).map((_, i) => {
      const a = (i / 7) * Math.PI * 2;
      const r = 30 + p * 90;
      return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={40 * (1 - p) + 6} fill="#fff" opacity={1 - p} {...L} strokeWidth={4} />;
    })}
  </svg>
);

/** small container of standing water with wriggling larvae */
export const Bekas: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg width="520" height="360" viewBox="0 0 520 360">
      <path d="M60 80 L460 80 L420 330 L100 330 Z" fill="#E7EEF5" {...L} strokeWidth={7} />
      <path d="M76 140 L444 140 L420 330 L100 330 Z" fill="#7CC6E8" opacity={0.85} />
      <path d={`M76 140 Q160 ${130 + Math.sin(frame * 0.1) * 6} 260 140 T444 140`} fill="none" stroke="#3C8DBF" strokeWidth={6} />
      {[150, 230, 310, 380].map((x, i) => (
        <path
          key={i}
          d={`M${x} ${190 + (i % 2) * 50} q10 ${10 + Math.sin(frame * 0.4 + i) * 8} 0 20 q-10 10 0 20`}
          fill="none"
          stroke={INK}
          strokeWidth={6}
          strokeLinecap="round"
        />
      ))}
      <path d="M60 80 L460 80" {...L} strokeWidth={9} />
    </svg>
  );
};

/** poll option card */
export const OptionCard: React.FC<{label: string; icon: 'search' | 'blanket'; color: string}> = ({label, icon, color}) => (
  <div
    style={{
      width: 400,
      height: 470,
      background: color,
      border: `6px solid ${INK}`,
      borderRadius: 30,
      boxShadow: '10px 12px 0 rgba(0,0,0,0.3)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '30px 20px',
      boxSizing: 'border-box',
    }}
  >
    <svg width="240" height="240" viewBox="0 0 240 240">
      {icon === 'search' ? (
        <>
          <circle cx="100" cy="100" r="62" fill="#DDF3FF" {...L} strokeWidth={10} />
          <path d="M146 146 L210 210" stroke={INK} strokeWidth={22} strokeLinecap="round" />
          <path d="M72 84 C80 68 96 60 110 62" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M20 120 C60 80 180 80 220 120 L220 210 L20 210 Z" fill="#7FA8E8" {...L} strokeWidth={8} />
          <path d="M40 150 L200 150 M40 180 L200 180" stroke="#5B83C4" strokeWidth={8} />
          <circle cx="120" cy="80" r="34" fill="#2B211C" {...L} strokeWidth={6} />
        </>
      )}
    </svg>
    <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontStyle: 'italic', fontSize: 46, color: INK, textAlign: 'center', lineHeight: 1.05, textTransform: 'uppercase'}}>
      {label}
    </div>
  </div>
);

export const Comment: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg width="520" height="420" viewBox="0 0 520 420">
      <path d="M40 40 L480 40 Q500 40 500 60 L500 280 Q500 300 480 300 L180 300 L90 380 L110 300 L40 300 Q20 300 20 280 L20 60 Q20 40 40 40 Z" fill="#fff" {...L} strokeWidth={8} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={180 + i * 80} cy="170" r="24" fill={INK} opacity={0.3 + 0.7 * Math.abs(Math.sin(frame * 0.15 - i * 0.6))} />
      ))}
    </svg>
  );
};
