// Flat Style 2 doodles for the setting-powder (bedak) video. INK 5px outlines.
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {F_SANS, INK} from './ui2';

const L = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const SKIN = '#F4C9A8';

/**
 * Woman's face (front). All overlays 0..1: shine (oily gloss), pores, patchy (cakey makeup),
 * redness, blemish. mood: happy | sad | shock | smug.
 */
export const Face: React.FC<{
  size?: number;
  shine?: number;
  pores?: number;
  patchy?: number;
  redness?: number;
  blemish?: number;
  sparkle?: boolean;
  mood?: 'happy' | 'sad' | 'shock' | 'smug';
}> = ({size = 420, shine = 0, pores = 0, patchy = 0, redness = 0, blemish = 0, sparkle = false, mood = 'happy'}) => {
  const frame = useCurrentFrame();
  const blink = frame % 100 < 4;
  const mouth =
    mood === 'happy'
      ? <path d="M170 300 Q210 336 250 300 Q210 318 170 300 Z" fill="#D9485E" {...L} strokeWidth={4} />
      : mood === 'shock'
        ? <ellipse cx="210" cy="312" rx="22" ry="28" fill="#7A1E2E" {...L} strokeWidth={4} />
        : mood === 'smug'
          ? <path d="M178 306 Q214 322 246 298" fill="none" stroke="#D9485E" strokeWidth={9} strokeLinecap="round" />
          : <path d="M176 316 Q210 296 244 316" fill="none" stroke="#D9485E" strokeWidth={9} strokeLinecap="round" />;
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 420 483" style={{overflow: 'visible'}}>
      {/* hair back */}
      <path d="M50 230 Q30 60 210 40 Q390 60 370 230 L380 470 L40 470 Z" fill="#3A2418" {...L} />
      {/* neck + shoulders */}
      <rect x="170" y="370" width="80" height="70" fill={SKIN} {...L} />
      <path d="M60 483 Q80 420 210 420 Q340 420 360 483 Z" fill="#FF8FB8" {...L} />
      {/* face */}
      <path d="M90 200 Q90 80 210 80 Q330 80 330 200 Q330 330 210 390 Q90 330 90 200 Z" fill={SKIN} {...L} strokeWidth={6} />
      {/* fringe */}
      <path d="M86 210 Q90 70 210 64 Q320 66 336 190 Q290 120 220 116 Q150 120 120 170 Q100 190 86 210 Z" fill="#3A2418" {...L} />
      {/* brows, eyes */}
      <path d={mood === 'sad' ? 'M132 176 L176 166 M244 166 L288 176' : 'M132 168 Q154 156 178 166 M242 166 Q266 156 288 168'} stroke="#3A2418" strokeWidth={7} strokeLinecap="round" fill="none" />
      {blink ? (
        <path d="M138 206 L172 206 M248 206 L282 206" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      ) : mood === 'shock' ? (
        <>
          <circle cx="155" cy="206" r="20" fill="#fff" {...L} strokeWidth={4} />
          <circle cx="265" cy="206" r="20" fill="#fff" {...L} strokeWidth={4} />
          <circle cx="155" cy="206" r="8" fill={INK} />
          <circle cx="265" cy="206" r="8" fill={INK} />
        </>
      ) : (
        <>
          <ellipse cx="155" cy="206" rx="12" ry="15" fill={INK} />
          <ellipse cx="265" cy="206" rx="12" ry="15" fill={INK} />
          <circle cx="159" cy="200" r="4" fill="#fff" />
          <circle cx="269" cy="200" r="4" fill="#fff" />
          <path d="M136 196 L128 188 M284 196 L292 188" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        </>
      )}
      {/* nose */}
      <path d="M210 220 Q200 258 194 266 Q210 274 226 266" fill="none" stroke="#C98A6A" strokeWidth={5} strokeLinecap="round" />
      {/* blush */}
      <ellipse cx="140" cy="268" rx="30" ry="16" fill="#FF8FA3" opacity={0.45} />
      <ellipse cx="280" cy="268" rx="30" ry="16" fill="#FF8FA3" opacity={0.45} />
      {/* redness */}
      <g opacity={redness * 0.7}>
        <ellipse cx="150" cy="262" rx="44" ry="30" fill="#E8435A" />
        <ellipse cx="272" cy="262" rx="44" ry="30" fill="#E8435A" />
        <ellipse cx="210" cy="252" rx="20" ry="16" fill="#E8435A" />
      </g>
      {/* blemish marks */}
      <g opacity={blemish}>
        {[
          [126, 290],
          [292, 296],
          [246, 140],
          [168, 330],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={7} fill="#B0485A" />
        ))}
      </g>
      {/* pores */}
      <g opacity={pores}>
        {Array.from({length: 26}).map((_, i) => (
          <circle key={i} cx={176 + ((i * 37) % 70)} cy={232 + ((i * 23) % 40)} r={2.6} fill="#9A6048" />
        ))}
        {Array.from({length: 18}).map((_, i) => (
          <circle key={`c${i}`} cx={(i % 2 ? 118 : 260) + ((i * 29) % 44)} cy={250 + ((i * 17) % 36)} r={2.4} fill="#9A6048" />
        ))}
      </g>
      {/* patchy / cakey */}
      <g opacity={patchy}>
        <path d="M180 250 q-14 10 -6 24 q10 6 18 -4 Z" fill="#E2B08E" stroke="#C98A6A" strokeWidth={3} />
        <path d="M236 256 q16 6 10 22 q-12 6 -18 -6 Z" fill="#FFE3CC" stroke="#C98A6A" strokeWidth={3} />
        <path d="M150 230 l10 4 M160 240 l-8 6 M262 228 l-8 6 M270 240 l10 2" stroke="#B87A5A" strokeWidth={3} strokeLinecap="round" />
      </g>
      {/* oily shine */}
      <g opacity={shine}>
        <ellipse cx="210" cy="132" rx="46" ry="14" fill="#fff" opacity={0.85} transform="rotate(-6 210 132)" />
        <ellipse cx="214" cy="246" rx="9" ry="22" fill="#fff" opacity={0.9} />
        <ellipse cx="132" cy="242" rx="20" ry="9" fill="#fff" opacity={0.75} transform="rotate(-20 132 242)" />
        <ellipse cx="290" cy="242" rx="20" ry="9" fill="#fff" opacity={0.75} transform="rotate(20 290 242)" />
        <ellipse cx="210" cy="352" rx="16" ry="7" fill="#fff" opacity={0.7} />
        <path d={`M330 140 q10 ${18 + Math.sin(frame * 0.3) * 3} 0 26 q-10 -8 0 -26 Z`} fill="#7FD0F5" {...L} strokeWidth={3} />
      </g>
      {sparkle &&
        [
          [70, 120, 0],
          [350, 300, 1],
          [330, 90, 2],
        ].map(([x, y, i]) => {
          const s = 0.6 + Math.abs(Math.sin(frame * 0.2 + i)) * 0.6;
          return <path key={i} d={`M${x} ${y - 22 * s} L${x + 6 * s} ${y - 6 * s} L${x + 22 * s} ${y} L${x + 6 * s} ${y + 6 * s} L${x} ${y + 22 * s} L${x - 6 * s} ${y + 6 * s} L${x - 22 * s} ${y} L${x - 6 * s} ${y - 6 * s} Z`} fill="#FFD84A" {...L} strokeWidth={3} />;
        })}
      {mouth}
    </svg>
  );
};

/** framed vanity mirror (children rendered inside) */
export const Mirror: React.FC<{w?: number; h?: number; children?: React.ReactNode; bulbs?: boolean}> = ({w = 560, h = 660, children, bulbs = true}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: w / 2,
          background: '#F7E2C2',
          border: `7px solid ${INK}`,
          boxShadow: '10px 12px 0 rgba(0,0,0,0.3)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 34,
          borderRadius: w / 2,
          background: 'linear-gradient(160deg, #DDF2FA, #A9D4E8)',
          border: `5px solid ${INK}`,
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
        }}
      >
        {children}
        <div style={{position: 'absolute', left: 40, top: 60, width: 30, height: 160, borderRadius: 15, background: 'rgba(255,255,255,0.6)', transform: 'rotate(20deg)'}} />
      </div>
      {bulbs &&
        Array.from({length: 8}).map((_, i) => {
          const a = (Math.PI * (i + 0.5)) / 8 + Math.PI;
          const cx = w / 2 + Math.cos(a) * (w / 2 - 4);
          const cy = w / 2 + Math.sin(a) * (w / 2 - 4);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: cx - 16,
                top: cy - 16,
                width: 32,
                height: 32,
                borderRadius: 16,
                background: '#FFF6C9',
                border: `4px solid ${INK}`,
                boxShadow: `0 0 ${14 + Math.abs(Math.sin(frame * 0.2 + i)) * 10}px #FFE45C`,
              }}
            />
          );
        })}
    </div>
  );
};

/** wall clock; spin: hours elapsed animation (0..1 = one full turn of the hour hand quarter) */
export const Clock: React.FC<{size?: number; spin?: number; label?: string}> = ({size = 260, spin = 0, label}) => {
  const m = spin * 360 * 3;
  const hh = 300 + spin * 90;
  return (
    <svg width={size} height={size} viewBox="0 0 260 260" style={{overflow: 'visible'}}>
      <circle cx="130" cy="130" r="118" fill="#fff" {...L} strokeWidth={8} />
      {Array.from({length: 12}).map((_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        return <path key={i} d={`M${130 + 96 * Math.sin(a)} ${130 - 96 * Math.cos(a)} L${130 + 106 * Math.sin(a)} ${130 - 106 * Math.cos(a)}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />;
      })}
      <path d={`M130 130 L${130 + 56 * Math.sin((hh * Math.PI) / 180)} ${130 - 56 * Math.cos((hh * Math.PI) / 180)}`} stroke={INK} strokeWidth={11} strokeLinecap="round" />
      <path d={`M130 130 L${130 + 86 * Math.sin((m * Math.PI) / 180)} ${130 - 86 * Math.cos((m * Math.PI) / 180)}`} stroke="#F0435A" strokeWidth={7} strokeLinecap="round" />
      <circle cx="130" cy="130" r="10" fill={INK} />
      {label && (
        <text x="130" y="290" textAnchor="middle" fontFamily={F_SANS} fontWeight={900} fontSize={54} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">
          {label}
        </text>
      )}
    </svg>
  );
};

/** restroom door sign */
export const ToiletSign: React.FC = () => (
  <svg width="240" height="300" viewBox="0 0 240 300">
    <rect x="10" y="10" width="220" height="280" rx="24" fill="#2F5FD0" {...L} strokeWidth={7} />
    <circle cx="120" cy="80" r="26" fill="#fff" />
    <path d="M120 112 L76 220 L164 220 Z" fill="#fff" />
    <rect x="100" y="218" width="14" height="50" fill="#fff" />
    <rect x="126" y="218" width="14" height="50" fill="#fff" />
  </svg>
);

/** phone camera (selfie) */
export const Phone: React.FC<{size?: number}> = ({size = 240}) => (
  <svg width={size} height={size * 1.6} viewBox="0 0 200 320">
    <rect x="10" y="10" width="180" height="300" rx="30" fill="#2B2D38" {...L} strokeWidth={7} />
    <rect x="26" y="40" width="148" height="230" rx="12" fill="#BFE4F5" />
    <circle cx="100" cy="150" r="40" fill="none" stroke="#fff" strokeWidth={6} />
    <circle cx="100" cy="290" r="10" fill="#fff" />
    <circle cx="100" cy="24" r="5" fill="#555" />
  </svg>
);

/** big oil drop */
export const OilDrop: React.FC<{size?: number}> = ({size = 200}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 160 200" style={{transform: `translateY(${Math.sin(frame * 0.15) * 6}px)`}}>
      <path d="M80 10 Q140 100 140 130 Q140 190 80 190 Q20 190 20 130 Q20 100 80 10 Z" fill="#F5C842" {...L} strokeWidth={7} />
      <ellipse cx="58" cy="130" rx="12" ry="24" fill="#fff" opacity={0.7} />
    </svg>
  );
};

/** feature badge: round icon + label below */
export const Badge: React.FC<{icon: 'sweat' | 'blur' | 'red' | 'feather' | 'clock'; label: string; color?: string}> = ({icon, label, color = '#fff'}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{width: 280, textAlign: 'center'}}>
      <div
        style={{
          width: 220,
          height: 220,
          margin: '0 auto',
          borderRadius: 110,
          background: color,
          border: `6px solid ${INK}`,
          boxShadow: '8px 10px 0 rgba(0,0,0,0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width="150" height="150" viewBox="0 0 150 150">
          {icon === 'sweat' && (
            <>
              <path d="M75 14 Q118 74 118 96 Q118 136 75 136 Q32 136 32 96 Q32 74 75 14 Z" fill="#7FD0F5" {...L} strokeWidth={6} />
              <path d="M20 130 L130 20" stroke="#F0435A" strokeWidth={14} strokeLinecap="round" />
            </>
          )}
          {icon === 'blur' && (
            <>
              <circle cx="75" cy="75" r="56" fill="#F4C9A8" {...L} strokeWidth={6} />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <circle key={i} cx={50 + (i % 3) * 25} cy={60 + Math.floor(i / 3) * 30} r={6} fill="#9A6048" opacity={0.5 + 0.5 * Math.cos(frame * 0.1 + i)} />
              ))}
            </>
          )}
          {icon === 'red' && (
            <>
              <circle cx="75" cy="75" r="56" fill="#F4C9A8" {...L} strokeWidth={6} />
              <ellipse cx="75" cy="80" rx="34" ry="22" fill="#E8435A" opacity={0.3 + 0.4 * Math.abs(Math.cos(frame * 0.08))} />
            </>
          )}
          {icon === 'feather' && (
            <g transform={`rotate(${-30 + Math.sin(frame * 0.1) * 8} 75 75)`}>
              <path d="M75 10 Q120 50 90 120 L75 140 L60 120 Q30 50 75 10 Z" fill="#E6F7FF" {...L} strokeWidth={5} />
              <path d="M75 20 L75 140" stroke={INK} strokeWidth={5} />
            </g>
          )}
          {icon === 'clock' && (
            <>
              <circle cx="75" cy="75" r="60" fill="#fff" {...L} strokeWidth={6} />
              <path d="M75 75 L75 34 M75 75 L104 90" stroke={INK} strokeWidth={8} strokeLinecap="round" />
            </>
          )}
        </svg>
      </div>
      <div style={{marginTop: 14, fontFamily: F_SANS, fontWeight: 900, fontStyle: 'italic', fontSize: 40, color: '#fff', WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke fill', textTransform: 'uppercase', lineHeight: 1.05}}>{label}</div>
    </div>
  );
};

/** big number badge e.g. "12 JAM", "16 G" */
export const BigNum: React.FC<{n: string; unit: string; color?: string; p?: number}> = ({n, unit, color = '#FFD84A', p = 1}) => (
  <div
    style={{
      width: 330,
      height: 330,
      borderRadius: 165,
      background: color,
      border: `8px solid ${INK}`,
      boxShadow: '10px 12px 0 rgba(0,0,0,0.3)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: F_SANS,
      color: INK,
      transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})`,
    }}
  >
    <div style={{fontWeight: 900, fontSize: 150, lineHeight: 0.95}}>{n}</div>
    <div style={{fontWeight: 900, fontSize: 48}}>{unit}</div>
  </div>
);

/** sun (midday) */
export const Sun: React.FC<{size?: number}> = ({size = 220}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 220 220" style={{transform: `rotate(${frame * 0.8}deg)`}}>
      {Array.from({length: 10}).map((_, i) => (
        <path key={i} d="M110 6 L122 40 L98 40 Z" fill="#FFB347" {...L} strokeWidth={4} transform={`rotate(${i * 36} 110 110)`} />
      ))}
      <circle cx="110" cy="110" r="62" fill="#FFD84A" {...L} strokeWidth={6} />
    </svg>
  );
};

/** heart */
export const Heart: React.FC<{size?: number}> = ({size = 120}) => {
  const frame = useCurrentFrame();
  const s = 1 + Math.abs(Math.sin(frame * 0.2)) * 0.1;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={{transform: `scale(${s})`}}>
      <path d="M60 104 C10 70 12 26 40 22 Q54 20 60 36 Q66 20 80 22 C108 26 110 70 60 104 Z" fill="#F0435A" {...L} strokeWidth={6} />
    </svg>
  );
};

/** briefcase */
export const Briefcase: React.FC<{size?: number}> = ({size = 160}) => (
  <svg width={size} height={size * 0.8} viewBox="0 0 160 128">
    <path d="M56 30 L56 14 Q56 8 62 8 L98 8 Q104 8 104 14 L104 30" fill="none" stroke={INK} strokeWidth={7} />
    <rect x="8" y="30" width="144" height="90" rx="14" fill="#8C5A2E" {...L} strokeWidth={6} />
    <path d="M8 66 L152 66" stroke={INK} strokeWidth={5} />
    <rect x="70" y="58" width="20" height="16" rx="3" fill="#FFD84A" {...L} strokeWidth={3} />
  </svg>
);

/** makeup brush */
export const Brush: React.FC<{size?: number}> = ({size = 220}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 220 220" style={{transform: `rotate(${-30 + Math.sin(frame * 0.35) * 14}deg)`}}>
      <rect x="96" y="100" width="28" height="110" rx="12" fill="#2B2D38" {...L} />
      <rect x="92" y="86" width="36" height="24" fill="#D9D9D9" {...L} />
      <path d="M92 86 Q70 40 110 10 Q150 40 128 86 Z" fill="#F7C9B0" {...L} />
    </svg>
  );
};
