import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {INK} from './ui2';

const L = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const BODY = '#8A4B2A';
const BODY_L = '#B0663C';
const WING = '#A55A31';

/**
 * Cartoon cockroach, top view, facing up. ~ 260x380 at size 260.
 * squish: 0..1 flattens (scaleY smaller + wider). headless: 0..1 head pops away.
 * shades: sunglasses. crown. holes: show breathing spiracles. walk: leg animation.
 */
export const Lipas: React.FC<{
  size?: number;
  squish?: number;
  headless?: number;
  shades?: boolean;
  crown?: boolean;
  holes?: number;
  walk?: boolean;
  eyes?: 'normal' | 'x' | 'happy';
}> = ({size = 260, squish = 0, headless = 0, shades, crown, holes = 0, walk = true, eyes = 'normal'}) => {
  const frame = useCurrentFrame();
  const leg = walk ? Math.sin(frame * 0.6) * 10 : 0;
  const sy = 1 - squish * 0.55;
  const sx = 1 + squish * 0.25;
  const headY = -headless * 120;
  const headR = headless * 25;
  const ant = Math.sin(frame * 0.15) * 6;
  return (
    <svg width={size} height={size * (380 / 260)} viewBox="0 0 260 380" style={{overflow: 'visible'}}>
      <g transform={`translate(130 230) scale(${sx} ${sy}) translate(-130 -230)`}>
        {/* legs */}
        {[0, 1, 2].map((i) => {
          const y = 190 + i * 50;
          const d = (i % 2 ? leg : -leg);
          return (
            <g key={i}>
              <path d={`M90 ${y} L40 ${y - 20 + d} L14 ${y + 20 + d}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
              <path d={`M170 ${y} L220 ${y - 20 - d} L246 ${y + 20 - d}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        })}
        {/* body */}
        <ellipse cx="130" cy="240" rx="72" ry="118" fill={BODY} {...L} />
        {/* wings */}
        <path d="M130 150 C90 160 70 220 74 300 C90 340 120 350 130 352 Z" fill={WING} {...L} />
        <path d="M130 150 C170 160 190 220 186 300 C170 340 140 350 130 352 Z" fill={WING} {...L} />
        <path d="M96 200 C92 240 94 280 104 310" stroke={BODY_L} strokeWidth={8} fill="none" strokeLinecap="round" />
        {/* spiracle holes */}
        {holes > 0 &&
          [0, 1, 2, 3].map((i) =>
            [-1, 1].map((s) => (
              <circle key={`${i}${s}`} cx={130 + s * 48} cy={196 + i * 34} r={9 * holes} fill="#2a1408" stroke="#FFD84A" strokeWidth={4 * holes} />
            ))
          )}
        {/* pronotum */}
        <ellipse cx="130" cy="140" rx="64" ry="36" fill={BODY_L} {...L} />
      </g>
      {/* head (can pop off) */}
      <g transform={`translate(0 ${headY * sy}) rotate(${headR} 130 100)`} opacity={headless > 0.95 ? 1 : 1}>
        <g transform={`translate(130 ${230 - (230 - 100) * sy}) scale(${sx} ${sy}) translate(-130 -100)`}>
          <path d={`M110 80 C90 40 70 10 ${40 + ant} -30`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d={`M150 80 C170 40 190 10 ${220 - ant} -30`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <ellipse cx="130" cy="100" rx="40" ry="32" fill={BODY} {...L} />
          {eyes === 'normal' && !shades && (
            <>
              <circle cx="114" cy="96" r="12" fill="#fff" {...L} strokeWidth={4} />
              <circle cx="146" cy="96" r="12" fill="#fff" {...L} strokeWidth={4} />
              <circle cx="116" cy="98" r="5" fill={INK} />
              <circle cx="148" cy="98" r="5" fill={INK} />
            </>
          )}
          {eyes === 'happy' && !shades && <path d="M104 98 Q114 86 124 98 M136 98 Q146 86 156 98" fill="none" {...L} />}
          {eyes === 'x' && <path d="M106 90 L122 104 M122 90 L106 104 M138 90 L154 104 M154 90 L138 104" {...L} />}
          {shades && (
            <>
              <rect x="96" y="86" width="30" height="20" rx="8" fill={INK} />
              <rect x="134" y="86" width="30" height="20" rx="8" fill={INK} />
              <path d="M126 94 L134 94" {...L} />
            </>
          )}
          {crown && <path d="M100 74 L106 40 L120 60 L130 34 L140 60 L154 40 L160 74 Z" fill="#FFD84A" {...L} />}
        </g>
      </g>
    </svg>
  );
};

export const Globe: React.FC<{size?: number}> = ({size = 420}) => {
  const frame = useCurrentFrame();
  const off = (frame * 1.2) % 200;
  return (
    <svg width={size} height={size} viewBox="0 0 400 400">
      <defs>
        <clipPath id="gc">
          <circle cx="200" cy="200" r="180" />
        </clipPath>
      </defs>
      <circle cx="200" cy="200" r="180" fill="#4FB3E8" />
      <g clipPath="url(#gc)" fill="#6CCB6A">
        {[-200, 0, 200].map((dx) => (
          <g key={dx} transform={`translate(${dx + off} 0)`}>
            <path d="M40 120 C80 80 140 90 150 140 C160 190 110 210 80 190 C50 170 20 160 40 120 Z" />
            <path d="M170 230 C210 200 260 220 250 270 C240 320 190 330 170 300 Z" />
            <path d="M120 40 C150 30 180 50 170 70 C150 80 120 70 120 40 Z" />
          </g>
        ))}
      </g>
      <circle cx="200" cy="200" r="180" fill="none" {...L} strokeWidth={7} />
      <path d="M90 100 C120 70 160 60 190 62" stroke="rgba(255,255,255,0.6)" strokeWidth={12} fill="none" strokeLinecap="round" />
    </svg>
  );
};

/** tear-off calendar that counts up */
export const Calendar: React.FC<{label: string; sub: string; fs?: number}> = ({label, sub, fs = 110}) => (
  <svg width="300" height="320" viewBox="0 0 300 320">
    <rect x="10" y="30" width="280" height="280" rx="24" fill="#fff" {...L} strokeWidth={7} />
    <path d="M10 54 Q10 30 34 30 L266 30 Q290 30 290 54 L290 110 L10 110 Z" fill="#F0435A" {...L} strokeWidth={7} />
    <rect x="70" y="8" width="20" height="48" rx="10" fill="#C9CED6" {...L} />
    <rect x="210" y="8" width="20" height="48" rx="10" fill="#C9CED6" {...L} />
    <text x="150" y="88" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize="34" fill="#fff">
      {sub}
    </text>
    <text x="150" y={210 + fs * 0.36} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={fs} fill={INK}>
      {label}
    </text>
  </svg>
);

/** side-view human head; nose & mouth can be crossed out */
export const HumanHead: React.FC<{cross?: number}> = ({cross = 0}) => (
  <svg width="300" height="320" viewBox="0 0 300 320">
    <path d="M70 300 L70 240 C30 220 20 160 40 110 C60 50 130 20 190 40 C240 56 262 110 250 150 L274 196 L250 204 L256 234 C250 256 226 262 200 258 L200 300 Z" fill="#E7B38E" {...L} />
    <path d="M40 110 C60 40 150 10 210 50 C190 70 120 80 70 140 Z" fill="#2B211C" {...L} />
    <circle cx="196" cy="128" r="9" fill={INK} />
    <path d="M232 236 L254 232" {...L} />
    {cross > 0 && (
      <g opacity={cross} transform={`translate(250 214) scale(${0.6 + cross * 0.4})`}>
        <circle cx="0" cy="0" r="52" fill="none" stroke="#F0435A" strokeWidth={10} />
        <path d="M-36 -36 L36 36" stroke="#F0435A" strokeWidth={10} strokeLinecap="round" />
      </g>
    )}
  </svg>
);

/** airflow arrows into holes */
export const Air: React.FC<{w?: number}> = ({w = 160}) => {
  const frame = useCurrentFrame();
  const p = (frame * 0.04) % 1;
  return (
    <svg width={w} height="60" viewBox="0 0 160 60" style={{overflow: 'visible'}}>
      {[0, 1].map((i) => {
        const q = (p + i * 0.5) % 1;
        return (
          <g key={i} opacity={1 - q} transform={`translate(${q * 60} 0)`}>
            <path d="M0 30 C30 10 50 50 80 30" fill="none" stroke="#BFF2FF" strokeWidth={8} strokeLinecap="round" />
            <path d="M74 18 L92 30 L74 42" fill="none" stroke="#BFF2FF" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}
    </svg>
  );
};

/** kitchen cabinet with a narrow gap at the bottom */
export const Cabinet: React.FC = () => (
  <svg width="760" height="460" viewBox="0 0 760 460">
    <rect x="40" y="20" width="680" height="380" rx="10" fill="#F3E3C3" {...L} strokeWidth={7} />
    <path d="M380 20 L380 400" {...L} strokeWidth={7} />
    <circle cx="350" cy="200" r="12" fill="#C9CED6" {...L} />
    <circle cx="410" cy="200" r="12" fill="#C9CED6" {...L} />
    <rect x="40" y="400" width="680" height="16" fill="#1a1a1a" />
    <path d="M60 416 L60 452 M700 416 L700 452" {...L} strokeWidth={10} />
  </svg>
);

export const House: React.FC<{night?: boolean}> = ({night}) => (
  <svg width="560" height="480" viewBox="0 0 560 480">
    <path d="M60 220 L280 40 L500 220" fill="#F0435A" {...L} strokeWidth={8} />
    <rect x="100" y="210" width="360" height="250" fill="#FFF1D6" {...L} strokeWidth={8} />
    <rect x="240" y="320" width="80" height="140" rx="8" fill="#8A5A3C" {...L} />
    <rect x="140" y="260" width="70" height="70" fill={night ? '#FFE27A' : '#9FDCF5'} {...L} />
    <rect x="350" y="260" width="70" height="70" fill={night ? '#FFE27A' : '#9FDCF5'} {...L} />
    <path d="M175 260 L175 330 M140 295 L210 295 M385 260 L385 330 M350 295 L420 295" {...L} strokeWidth={4} />
  </svg>
);

export const Moon: React.FC = () => (
  <svg width="160" height="160" viewBox="0 0 160 160">
    <circle cx="80" cy="80" r="64" fill="#FFE9A3" {...L} />
    <circle cx="60" cy="64" r="10" fill="#F2D27A" />
    <circle cx="96" cy="100" r="14" fill="#F2D27A" />
  </svg>
);

/** horizontal timeline arrow with dots */
export const Timeline: React.FC<{p: number}> = ({p}) => (
  <svg width="900" height="120" viewBox="0 0 900 120">
    <path d="M30 60 L860 60" stroke="rgba(255,255,255,0.35)" strokeWidth={14} strokeLinecap="round" />
    <path d={`M30 60 L${30 + 830 * p} 60`} stroke="#FFD84A" strokeWidth={14} strokeLinecap="round" />
    <path d={`M${30 + 830 * p - 20} 36 L${30 + 830 * p + 12} 60 L${30 + 830 * p - 20} 84`} fill="none" stroke="#FFD84A" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={p > 0.02 ? 1 : 0} />
    {[0, 0.33, 0.66].map((d) => (
      <circle key={d} cx={30 + 830 * d} cy="60" r="16" fill={p >= d ? '#FFD84A' : '#fff'} {...L} />
    ))}
  </svg>
);

/** simple standing person (tiny, for the timeline end) */
export const TinyHuman: React.FC = () => (
  <svg width="120" height="220" viewBox="0 0 120 220">
    <circle cx="60" cy="40" r="30" fill="#E7B38E" {...L} />
    <path d="M30 24 C40 0 90 0 92 30 C80 20 50 20 30 24 Z" fill="#2B211C" {...L} />
    <rect x="28" y="72" width="64" height="80" rx="18" fill="#5B8DBE" {...L} />
    <rect x="34" y="148" width="22" height="64" rx="8" fill="#2F3B55" {...L} />
    <rect x="64" y="148" width="22" height="64" rx="8" fill="#2F3B55" {...L} />
  </svg>
);

/** cute dinosaur; dead = X eyes, faded */
export const Dino: React.FC<{dead?: number}> = ({dead = 0}) => {
  const frame = useCurrentFrame();
  const tilt = dead * 14;
  return (
    <svg width="460" height="400" viewBox="0 0 460 400" style={{filter: `grayscale(${dead})`, opacity: 1 - dead * 0.25}}>
      <g transform={`rotate(${tilt} 230 360)`}>
        <path d="M60 280 C20 270 10 230 40 220 C80 240 110 250 140 240" fill="#6CCB6A" {...L} />
        <ellipse cx="220" cy="260" rx="120" ry="80" fill="#6CCB6A" {...L} />
        <rect x="150" y="310" width="40" height="70" rx="14" fill="#6CCB6A" {...L} />
        <rect x="250" y="310" width="40" height="70" rx="14" fill="#6CCB6A" {...L} />
        <path d="M290 220 C300 150 320 90 360 80 C410 70 440 100 430 130 C420 160 380 160 360 160 C350 200 340 230 320 250 Z" fill="#6CCB6A" {...L} />
        {[150, 190, 230, 270].map((x, i) => (
          <path key={i} d={`M${x} 186 L${x + 16} 160 L${x + 32} 188`} fill="#F5A742" {...L} strokeWidth={4} />
        ))}
        {dead > 0.5 ? (
          <path d="M378 98 L398 118 M398 98 L378 118" {...L} />
        ) : (
          <>
            <circle cx="388" cy="108" r="12" fill="#fff" {...L} strokeWidth={4} />
            <circle cx={390 + Math.sin(frame * 0.1) * 2} cy="110" r="5" fill={INK} />
          </>
        )}
        <path d="M400 140 Q420 146 430 136" fill="none" {...L} strokeWidth={4} />
      </g>
    </svg>
  );
};

export const Meteor: React.FC<{p: number}> = ({p}) => {
  const x = interpolate(p, [0, 1], [260, -40]);
  const y = interpolate(p, [0, 1], [-260, 40]);
  return (
    <svg width="320" height="320" viewBox="-160 -160 320 320" style={{overflow: 'visible'}}>
      <g transform={`translate(${x} ${y})`} opacity={p < 1 ? 1 : 0}>
        <path d="M30 -30 L180 -170" stroke="#FFB347" strokeWidth={36} strokeLinecap="round" opacity={0.6} />
        <path d="M20 -20 L150 -140" stroke="#FFE45C" strokeWidth={16} strokeLinecap="round" />
        <circle cx="0" cy="0" r="46" fill="#7A6A63" {...L} strokeWidth={6} />
        <circle cx="-12" cy="-8" r="10" fill="#5E5049" />
        <circle cx="14" cy="14" r="7" fill="#5E5049" />
      </g>
    </svg>
  );
};

export const Podium: React.FC = () => (
  <svg width="520" height="300" viewBox="0 0 520 300">
    <rect x="170" y="40" width="180" height="250" fill="#FFD84A" {...L} strokeWidth={7} />
    <text x="260" y="170" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize="110" fill={INK}>
      1
    </text>
    <rect x="10" y="130" width="160" height="160" fill="#D7DDE6" {...L} strokeWidth={7} />
    <rect x="350" y="170" width="160" height="120" fill="#E3A16A" {...L} strokeWidth={7} />
  </svg>
);

export const Spark: React.FC<{size?: number; color?: string}> = ({size = 60, color = '#FFD84A'}) => {
  const frame = useCurrentFrame();
  const s = 0.8 + Math.abs(Math.sin(frame * 0.2)) * 0.3;
  return (
    <svg width={size} height={size} viewBox="-30 -30 60 60" style={{transform: `scale(${s})`}}>
      <path d="M0 -26 L7 -7 L26 0 L7 7 L0 26 L-7 7 L-26 0 L-7 -7 Z" fill={color} {...L} strokeWidth={3} />
    </svg>
  );
};
