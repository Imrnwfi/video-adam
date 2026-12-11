// Style 3 art for the immortal jellyfish video: animated jellyfish, ocean, grandpa who turns young,
// cyst / polyp life stages, life-cycle ring, cells, lab, gene bars, predator fish.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_SANS, GREEN, INK, NAVY, RED} from './ui3';

const L = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const cl = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return [f / fps, f] as const;
};
const hex = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a);
  const B = p(b);
  return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], k))).join(',')})`;
};

/* ---------- jellyfish: pulsing bell + waving tentacles ---------- */
export const Jelly: React.FC<{
  size?: number;
  shrink?: number; // 0 normal → 1 blob (tentacles gone)
  hurt?: boolean;
  old?: boolean;
  sick?: boolean;
  tint?: string;
  speed?: number;
}> = ({size = 500, shrink = 0, hurt, old, sick, tint, speed = 1}) => {
  const [, f] = useT();
  const ph = f * 0.12 * speed;
  const pulse = Math.sin(ph);
  const sx = 1 + pulse * 0.07 * (1 - shrink);
  const sy = 1 - pulse * 0.08 * (1 - shrink);
  const bell = tint ?? (sick ? '#B8D98A' : old ? '#C9C3D6' : '#CDEBFF');
  const tl = (1 - shrink) * 300;
  const n = 14;
  return (
    <svg width={size} height={size * 1.4} viewBox="-250 -220 500 700" style={{overflow: 'visible'}}>
      <defs>
        <radialGradient id={`jg${bell}`} cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#fff" stopOpacity={0.95} />
          <stop offset="100%" stopColor={bell} stopOpacity={0.85} />
        </radialGradient>
      </defs>
      <circle cx="0" cy="0" r={220 * (1 - shrink * 0.6)} fill={bell} opacity={0.18} />
      {/* tentacles */}
      {tl > 2 &&
        Array.from({length: n}, (_, i) => {
          const x0 = -150 + (i / (n - 1)) * 300;
          const pts: string[] = [];
          for (let k = 0; k <= 12; k++) {
            const y = 60 + (k / 12) * tl;
            const x = x0 * (1 + (k / 12) * 0.35) + Math.sin(ph * 1.3 + i * 0.7 + k * 0.6) * (6 + k * 2.2);
            pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
          }
          return <polyline key={i} points={pts.join(' ')} fill="none" stroke={i % 2 ? '#fff' : bell} strokeWidth={i % 3 ? 5 : 8} strokeLinecap="round" opacity={0.95} />;
        })}
      {/* oral arms */}
      {tl > 2 && <path d={`M-30 60 Q${-40 + Math.sin(ph) * 14} ${60 + tl * 0.5} -20 ${60 + tl * 0.6} M30 60 Q${40 - Math.sin(ph) * 14} ${60 + tl * 0.5} 20 ${60 + tl * 0.6}`} fill="none" stroke="#FF9AA8" strokeWidth={12} strokeLinecap="round" opacity={0.85} />}
      {/* bell */}
      <g transform={`scale(${sx * (1 - shrink * 0.55)}, ${sy * (1 - shrink * 0.55)})`}>
        <path d="M-170 60 Q-180 -170 0 -180 Q180 -170 170 60 Q120 40 85 62 Q40 40 0 62 Q-40 40 -85 62 Q-120 40 -170 60 Z" fill={`url(#jg${bell})`} {...L} strokeWidth={6} />
        <path d="M-60 -60 Q0 -120 60 -60 Q70 0 0 20 Q-70 0 -60 -60 Z" fill={sick ? '#7FA34A' : '#FF5C5C'} opacity={0.9} stroke="#C8303A" strokeWidth={4} />
        <ellipse cx="-80" cy="-110" rx="34" ry="16" fill="#fff" opacity={0.8} transform="rotate(-30 -80 -110)" />
        {/* face */}
        <circle cx="-50" cy="-20" r="11" fill={INK} />
        <circle cx="50" cy="-20" r="11" fill={INK} />
        {hurt || sick ? <path d="M-24 22 Q0 6 24 22" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" /> : <path d="M-22 10 Q0 30 22 10" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
        {hurt && <rect x="70" y="-130" width="90" height="36" rx="10" fill="#F5D7A8" stroke={INK} strokeWidth={4} transform="rotate(30 115 -112)" />}
        {old && (
          <>
            <circle cx="-50" cy="-20" r="26" fill="none" stroke={INK} strokeWidth={5} />
            <circle cx="50" cy="-20" r="26" fill="none" stroke={INK} strokeWidth={5} />
            <line x1="-24" y1="-20" x2="24" y2="-20" stroke={INK} strokeWidth={5} />
          </>
        )}
      </g>
    </svg>
  );
};

/* ---------- ocean: depth 0 (sunny surface) → 1 (deep) ---------- */
export const Ocean: React.FC<{depth?: number; murky?: number}> = ({depth = 0.5, murky = 0}) => {
  const [, f] = useT();
  const top = hex('#5FC8F0', '#0B2A5A', depth);
  const bot = hex('#1C78B8', '#04102A', depth);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${top}, ${bot})`}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
        {Array.from({length: 6}, (_, i) => (
          <path key={i} d={`M${100 + i * 180} -20 L${40 + i * 180 + Math.sin(f * 0.02 + i) * 40} 1400 L${160 + i * 180 + Math.sin(f * 0.02 + i) * 40} 1400 L${170 + i * 180} -20 Z`} fill="#fff" opacity={0.06 * (1 - depth)} />
        ))}
        {Array.from({length: 22}, (_, i) => {
          const y = 1950 - ((f * (2 + (i % 4)) + i * 140) % 2100);
          return <circle key={i} cx={(i * 211) % 1080 + Math.sin(f * 0.05 + i) * 14} cy={y} r={6 + (i % 4) * 4} fill="none" stroke="#fff" strokeWidth={3} opacity={0.5} />;
        })}
        {Array.from({length: 40}, (_, i) => (
          <circle key={`m${i}`} cx={(i * 137 + f * 0.3) % 1080} cy={(i * 251) % 1920} r={2} fill="#fff" opacity={0.25} />
        ))}
        <path d="M-20 1700 Q200 1640 400 1690 Q640 1740 860 1670 Q980 1640 1100 1680 L1100 1940 L-20 1940 Z" fill={hex('#E8D49A', '#3A3550', depth)} {...L} />
        {[120, 300, 880].map((x, i) => (
          <path key={i} d={`M${x} 1700 Q${x + Math.sin(f * 0.06 + i) * 30} 1560 ${x - 10} 1440 M${x + 30} 1700 Q${x + 30 + Math.sin(f * 0.06 + i + 1) * 30} 1580 ${x + 40} 1500`} fill="none" stroke={hex('#3FAF6A', '#2A5A5A', depth)} strokeWidth={14} strokeLinecap="round" />
        ))}
      </svg>
      {murky > 0 && <AbsoluteFill style={{background: `rgba(90,110,40,${murky})`}} />}
    </AbsoluteFill>
  );
};

/* ---------- grandpa: age 1 (old, white hair, cane, hunched) → 0 (young) ---------- */
export const Atuk: React.FC<{age: number; w?: number; shocked?: boolean; mirror?: boolean}> = ({age, w = 420, shocked, mirror}) => {
  const [, f] = useT();
  const hair = hex('#2B2B2B', '#F2F2F2', age);
  const hunch = age * 14;
  const shake = age > 0.5 ? Math.sin(f * 1.6) * 2 * age : 0;
  const skin = hex('#F4C49A', '#E9B88E', age);
  return (
    <svg width={w} height={w * 2.2} viewBox="0 0 400 880" style={{overflow: 'visible', transform: `${mirror ? 'scaleX(-1) ' : ''}translateX(${shake}px)`}}>
      <g transform={`rotate(${hunch} 200 560)`}>
        {/* body */}
        <path d="M110 330 Q200 290 290 330 L300 600 L100 600 Z" fill={hex('#4E9AD8', '#9A8C78', age)} {...L} />
        <rect x="120" y="590" width="160" height="70" fill={NAVY} {...L} />
        {/* head */}
        <circle cx="200" cy="210" r="100" fill={skin} {...L} />
        {/* hair */}
        {age > 0.55 ? (
          <path d="M104 200 Q100 120 150 110 Q120 150 130 180 M296 200 Q300 120 250 110 Q280 150 270 180" fill={hair} stroke={INK} strokeWidth={4} />
        ) : (
          <path d="M100 200 Q96 100 200 96 Q304 100 300 200 Q270 140 200 140 Q130 140 100 200 Z" fill={hair} {...L} />
        )}
        {age > 0.3 && (
          <path d="M140 250 Q170 262 180 250 M220 250 Q230 262 260 250 M150 160 Q200 150 250 160" fill="none" stroke={INK} strokeWidth={3} opacity={age} />
        )}
        {/* eyes */}
        <circle cx="165" cy="210" r={shocked ? 14 : 9} fill={INK} />
        <circle cx="235" cy="210" r={shocked ? 14 : 9} fill={INK} />
        {age > 0.6 && <path d="M120 230 Q200 330 280 230 Q200 300 120 230 Z" fill="#F2F2F2" stroke={INK} strokeWidth={3} opacity={age} />}
        {shocked ? <ellipse cx="200" cy="268" rx="18" ry="24" fill={INK} /> : <path d="M175 265 Q200 280 225 265" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
        {/* arms */}
        <path d="M120 340 L90 460 L104 560" fill="none" stroke={skin} strokeWidth={34} strokeLinecap="round" />
        <path d="M280 340 L310 460 L300 560" fill="none" stroke={skin} strokeWidth={34} strokeLinecap="round" />
      </g>
      {/* legs */}
      <rect x="140" y="650" width="44" height="200" rx="16" fill={skin} {...L} />
      <rect x="216" y="650" width="44" height="200" rx="16" fill={skin} {...L} />
      <rect x="128" y="840" width="66" height="30" rx="12" fill={INK} />
      <rect x="208" y="840" width="66" height="30" rx="12" fill={INK} />
      {/* cane */}
      <g opacity={cl((age - 0.4) / 0.4)}>
        <path d="M340 560 Q340 520 315 520" fill="none" stroke="#8A5A36" strokeWidth={14} strokeLinecap="round" />
        <line x1="340" y1="560" x2="350" y2="870" stroke="#8A5A36" strokeWidth={14} strokeLinecap="round" />
      </g>
    </svg>
  );
};

/* ---------- cyst (tiny ball on the seabed) ---------- */
export const Cyst: React.FC<{size?: number}> = ({size = 200}) => {
  const [, f] = useT();
  const s = 1 + Math.sin(f * 0.15) * 0.03;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200">
      <circle cx="100" cy="100" r="96" fill="#FFB0B8" opacity={0.25} />
      <ellipse cx="100" cy="110" rx={70 * s} ry={60 / s} fill="#F7A6B0" {...L} strokeWidth={6} />
      <ellipse cx="80" cy="90" rx="18" ry="10" fill="#fff" opacity={0.7} />
      <circle cx="110" cy="115" r="14" fill="#E0606E" opacity={0.6} />
    </svg>
  );
};

/* ---------- polyp growing from a rock (grow 0..1) ---------- */
export const Polyp: React.FC<{grow: number; size?: number}> = ({grow, size = 520}) => {
  const [, f] = useT();
  const h = 60 + grow * 300;
  const n = 10;
  return (
    <svg width={size} height={size} viewBox="0 0 520 520" style={{overflow: 'visible'}}>
      <path d="M60 520 Q80 440 180 430 Q260 400 340 430 Q450 440 470 520 Z" fill="#8C8A9A" {...L} />
      {[0, 1, 2].map((i) => {
        const gx = 180 + i * 80;
        const gh = h * (i === 1 ? 1 : 0.7);
        return (
          <g key={i} transform={`rotate(${Math.sin(f * 0.05 + i) * 4} ${gx} 440)`}>
            <path d={`M${gx - 10} 440 Q${gx - 14} ${440 - gh / 2} ${gx - 8} ${440 - gh} L${gx + 8} ${440 - gh} Q${gx + 14} ${440 - gh / 2} ${gx + 10} 440 Z`} fill="#F7C6A8" {...L} strokeWidth={4} />
            {grow > 0.3 && (
              <g transform={`translate(${gx} ${440 - gh})`} opacity={cl((grow - 0.3) / 0.3)}>
                <ellipse cx="0" cy="-14" rx="26" ry="20" fill="#FF9AA8" {...L} strokeWidth={4} />
                {Array.from({length: n}, (_, k) => {
                  const a = -Math.PI + (k / (n - 1)) * Math.PI;
                  const r = 46 + Math.sin(f * 0.1 + k) * 6;
                  return <line key={k} x1={Math.cos(a) * 20} y1={-14 + Math.sin(a) * 16} x2={Math.cos(a) * r} y2={-14 + Math.sin(a) * r} stroke="#FFD0D8" strokeWidth={5} strokeLinecap="round" />;
                })}
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};

/* ---------- life cycle ring: polyp → muda → dewasa → tua; dot runs forward, reverses at `revAt` ---------- */
export const LifeRing: React.FC<{t0: number; revAt: number}> = ({t0, revAt}) => {
  const [t, f] = useT();
  const nodes = ['POLYP', 'MUDA', 'DEWASA', 'TUA'];
  const R = 330;
  const fwd = Math.min(t, revAt) - t0;
  let a = cl(fwd / 3) * 270; // degrees travelled clockwise from top
  const rev = t > revAt;
  if (rev) a = 270 - cl((t - revAt) / 1.6) * 270;
  const rad = ((a - 90) * Math.PI) / 180;
  return (
    <svg width="900" height="900" viewBox="-450 -450 900 900">
      <circle cx="0" cy="0" r={R} fill="none" stroke={rev ? RED : '#9AA6B2'} strokeWidth={14} strokeDasharray="30 22" strokeDashoffset={rev ? f * 3 : -f * 3} />
      {nodes.map((n, i) => {
        const na = ((i * 90 - 90) * Math.PI) / 180;
        const x = Math.cos(na) * R;
        const y = Math.sin(na) * R;
        return (
          <g key={n}>
            <circle cx={x} cy={y} r="78" fill="#fff" {...L} strokeWidth={6} />
            <text x={x} y={y + 12} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={n.length > 5 ? 28 : 34} fill={NAVY}>
              {n}
            </text>
          </g>
        );
      })}
      <circle cx={Math.cos(rad) * R} cy={Math.sin(rad) * R} r="34" fill={rev ? RED : GREEN} stroke={INK} strokeWidth={6} style={{filter: `drop-shadow(0 0 14px ${rev ? RED : GREEN})`}} />
      <text x="0" y="20" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={rev ? 120 : 90} fill={rev ? RED : NAVY}>
        {rev ? '⟲' : '⟳'}
      </text>
    </svg>
  );
};

/* ---------- cells: three types, one morphs into another, then all assemble ---------- */
export const Cells: React.FC<{morphAt: number; buildAt: number}> = ({morphAt, buildAt}) => {
  const [t, f] = useT();
  const m = cl((t - morphAt) / 0.8);
  const b = cl((t - buildAt) / 1.2);
  const cells = Array.from({length: 9}, (_, i) => i);
  return (
    <svg width="1000" height="1000" viewBox="0 0 1000 1000">
      {cells.map((i) => {
        const type = i % 3;
        const gx = 200 + (i % 3) * 300;
        const gy = 200 + Math.floor(i / 3) * 280;
        const ang = (i / 9) * Math.PI;
        const bx = 500 + Math.cos(Math.PI + ang) * 280;
        const by = 520 + Math.sin(Math.PI + ang) * -200 - 60;
        const x = mix(gx, bx, b) + Math.sin(f * 0.05 + i) * 6;
        const y = mix(gy, by, b) + Math.cos(f * 0.05 + i) * 6;
        const morphing = i === 4;
        const k = morphing ? m : 0;
        const c0 = ['#FF8A8A', '#B48CFF', '#7FD6FF'][type];
        const col = morphing ? hex('#B48CFF', '#FF8A8A', k) : c0;
        const rx = morphing ? mix(70, 110, k) : type === 0 ? 110 : type === 1 ? 70 : 80;
        const ry = morphing ? mix(70, 40, k) : type === 0 ? 40 : type === 1 ? 70 : 80;
        return (
          <g key={i}>
            {type === 2 && !morphing ? <rect x={x - 70} y={y - 70} width="140" height="140" rx="26" fill={col} {...L} /> : <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={col} {...L} />}
            {type === 1 && !morphing &&
              [0, 1, 2, 3, 4].map((s) => {
                const a = (s / 5) * Math.PI * 2;
                return <line key={s} x1={x + Math.cos(a) * 70} y1={y + Math.sin(a) * 70} x2={x + Math.cos(a) * 110} y2={y + Math.sin(a) * 110} stroke={INK} strokeWidth={6} strokeLinecap="round" />;
              })}
            <circle cx={x} cy={y} r="18" fill={INK} opacity={0.75} />
            {morphing && m > 0 && m < 1 && <circle cx={x} cy={y} r={130 + m * 40} fill="none" stroke="#FFE45C" strokeWidth={8} opacity={1 - m} />}
          </g>
        );
      })}
      {b > 0.6 && <path d="M220 460 Q500 120 780 460 Q500 430 220 460 Z" fill="none" stroke="#fff" strokeWidth={10} strokeDasharray="24 16" opacity={(b - 0.6) / 0.4} />}
    </svg>
  );
};

/* ---------- microscope ---------- */
export const Microscope: React.FC<{size?: number}> = ({size = 460}) => {
  const [, f] = useT();
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 400 480">
      <rect x="60" y="430" width="280" height="40" rx="10" fill={NAVY} {...L} />
      <path d="M260 430 Q320 300 240 200" fill="none" stroke={NAVY} strokeWidth={34} strokeLinecap="round" />
      <rect x="110" y="320" width="220" height="24" rx="6" fill="#9AA6B2" {...L} />
      <g transform="rotate(-25 200 180)">
        <rect x="170" y="60" width="64" height="200" rx="14" fill="#DDE6F0" {...L} />
        <rect x="160" y="30" width="84" height="40" rx="10" fill={NAVY} {...L} />
      </g>
      <circle cx="160" cy="300" r={14 + Math.sin(f * 0.3) * 4} fill="#FFE45C" opacity={0.8} />
    </svg>
  );
};

/* ---------- research paper card ---------- */
export const Paper: React.FC<{year: string}> = ({year}) => (
  <div style={{width: 520, height: 660, background: '#fff', border: `7px solid ${INK}`, borderRadius: 20, padding: 40, boxSizing: 'border-box', boxShadow: '0 16px 0 rgba(0,0,0,0.18)', transform: 'rotate(-4deg)', position: 'relative'}}>
    <div style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 34, color: NAVY}}>KAJIAN</div>
    {Array.from({length: 11}, (_, i) => (
      <div key={i} style={{height: 16, borderRadius: 8, background: '#DDE2EA', marginTop: 24, width: `${60 + ((i * 37) % 40)}%`}} />
    ))}
    <div style={{position: 'absolute', right: -40, bottom: -40, background: RED, color: '#fff', fontFamily: F_SANS, fontWeight: 900, fontSize: 80, padding: '6px 26px', borderRadius: 20, border: `6px solid ${INK}`, transform: 'rotate(8deg)'}}>{year}</div>
  </div>
);

/* ---------- gene activity bars (heat) ---------- */
export const GeneBars: React.FC = () => {
  const [, f] = useT();
  return (
    <svg width="900" height="620" viewBox="0 0 900 620">
      <rect x="4" y="4" width="892" height="612" rx="26" fill="#14182C" {...L} strokeWidth={8} />
      {Array.from({length: 14}, (_, i) => {
        const h = 120 + Math.abs(Math.sin(f * 0.08 + i * 0.9)) * 330;
        return <rect key={i} x={50 + i * 58} y={560 - h} width="40" height={h} rx="8" fill={['#4CD06E', '#FFD34A', '#FF6B6B', '#7FB3FF'][i % 4]} />;
      })}
      <text x="40" y="60" fontFamily="Montserrat" fontWeight={900} fontSize={34} fill="#fff">
        AKTIVITI GEN
      </text>
    </svg>
  );
};

/* ---------- predator fish that swims in and chomps (eat 0..1 progress) ---------- */
export const Predator: React.FC<{p: number}> = ({p}) => {
  const [, f] = useT();
  const open = p < 0.85 ? 0.5 + 0.5 * Math.sin(f * 0.5) : 0;
  const x = mix(1200, 420, cl(p / 0.85));
  return (
    <svg width="1080" height="800" viewBox="0 0 1080 800" style={{overflow: 'visible'}}>
      <g transform={`translate(${x} 400)`}>
        <path d="M0 0 Q80 -170 300 -120 Q420 -90 480 0 Q420 90 300 120 Q80 170 0 0 Z" fill="#7A8CA8" {...L} strokeWidth={7} />
        <path d="M470 0 L600 -110 L580 0 L600 110 Z" fill="#5E6E88" {...L} strokeWidth={6} />
        <path d={`M0 0 L120 ${-60 * open} L120 ${60 * open} Z`} fill="#3A1C2C" {...L} strokeWidth={5} />
        {Array.from({length: 4}, (_, i) => (
          <path key={i} d={`M${30 + i * 22} ${-14 * open - 4} l10 18 l10 -18`} fill="#fff" stroke={INK} strokeWidth={3} />
        ))}
        <circle cx="150" cy="-50" r="26" fill="#fff" {...L} />
        <circle cx="146" cy="-50" r="12" fill={INK} />
        <path d="M120 -86 L190 -70" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      </g>
    </svg>
  );
};
