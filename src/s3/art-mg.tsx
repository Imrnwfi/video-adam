// Style 3 props for the magnesium video. Flat vector, INK outlines.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {F_SANS, GREEN, INK, NAVY, RED} from './ui3';

const L = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/** flat product bottle (drawn; no photo supplied) */
export const MgBottle: React.FC<{w?: number}> = ({w = 260}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'relative', width: w, height: w * 1.5, transform: `translateY(${Math.sin(frame * 0.08) * 6}px)`}}>
      <svg width={w} height={w * 1.5} viewBox="0 0 260 390" style={{position: 'absolute', overflow: 'visible'}}>
        <ellipse cx="130" cy="384" rx="110" ry="10" fill="rgba(0,0,0,0.15)" />
        <rect x="50" y="10" width="160" height="56" rx="10" fill={NAVY} {...L} />
        {[66, 86, 106, 126, 146, 166, 186].map((x) => (
          <line key={x} x1={x} y1="18" x2={x} y2="58" stroke="#46507A" strokeWidth={4} />
        ))}
        <path d="M30 80 Q30 62 50 62 L210 62 Q230 62 230 80 L230 360 Q230 380 210 380 L50 380 Q30 380 30 360 Z" fill="#fff" {...L} />
        <rect x="30" y="110" width="200" height="220" fill="#fff" stroke={INK} strokeWidth={3} />
        <circle cx="72" cy="140" r="18" fill={GREEN} />
        <path d="M64 146 Q72 128 82 134" fill="none" stroke="#fff" strokeWidth={4} />
      </svg>
      <div style={{position: 'absolute', left: w * 0.33, top: w * 0.48, fontFamily: F_SANS, fontWeight: 900, fontSize: w * 0.12, color: NAVY}}>NHF</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: w * 0.68, textAlign: 'center', fontFamily: F_SANS, fontWeight: 900, fontSize: w * 0.08, color: NAVY, lineHeight: 1.1}}>MAGNESIUM</div>
      <div style={{position: 'absolute', left: w * 0.2, right: w * 0.2, top: w * 0.8, textAlign: 'center', background: GREEN, color: '#fff', fontFamily: F_SANS, fontWeight: 900, fontSize: w * 0.05, borderRadius: 4, padding: '2px 0'}}>BISGLYCINATE</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: w * 0.9, textAlign: 'center', fontFamily: F_SANS, fontWeight: 900, fontSize: w * 0.13, color: INK}}>500mg</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: w * 1.08, textAlign: 'center', fontFamily: F_SANS, fontWeight: 800, fontSize: w * 0.05, color: INK}}>60 KAPSUL</div>
    </div>
  );
};

/** vertical Mg level tube: level 0..1, line at "CUKUP" */
export const MgMeter: React.FC<{level: number; h?: number}> = ({level, h = 440}) => {
  const ok = level >= 0.7;
  const c = ok ? GREEN : level > 0.35 ? '#F2B53A' : RED;
  return (
    <div style={{position: 'relative', width: 120, height: h + 80}}>
      <div style={{position: 'absolute', left: 20, top: 0, width: 80, height: 80, borderRadius: '50%', background: GREEN, border: `5px solid ${INK}`, color: '#fff', fontFamily: F_SANS, fontWeight: 900, fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box'}}>Mg</div>
      <div style={{position: 'absolute', left: 20, top: 86, width: 80, height: h, borderRadius: 40, background: '#fff', border: `5px solid ${INK}`, overflow: 'hidden', boxSizing: 'border-box'}}>
        <div style={{position: 'absolute', left: 8, right: 8, bottom: 8, height: `${Math.max(0, level) * (h - 26)}px`, background: c, borderRadius: 30}} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 86 + h * 0.3, width: 160, borderTop: `4px dashed ${INK}`}} />
      <div style={{position: 'absolute', left: 124, top: 86 + h * 0.3 - 30, fontFamily: F_SANS, fontWeight: 900, fontSize: 22, color: INK}}>CUKUP</div>
    </div>
  );
};

/** HPA axis gear box; broken = gears stop + red X */
export const Gears: React.FC<{broken?: boolean; w?: number}> = ({broken = false, w = 340}) => {
  const frame = useCurrentFrame();
  const a = broken ? 0 : frame * 3;
  const gear = (cx: number, cy: number, r: number, rot: number, color: string) => (
    <g transform={`rotate(${rot} ${cx} ${cy})`}>
      {Array.from({length: 8}, (_, i) => (
        <rect key={i} x={cx - 9} y={cy - r - 14} width="18" height="24" rx="3" fill={color} stroke={INK} strokeWidth={4} transform={`rotate(${i * 45} ${cx} ${cy})`} />
      ))}
      <circle cx={cx} cy={cy} r={r} fill={color} stroke={INK} strokeWidth={5} />
      <circle cx={cx} cy={cy} r={r * 0.35} fill="#fff" stroke={INK} strokeWidth={4} />
    </g>
  );
  return (
    <svg width={w} height={w * 0.82} viewBox="0 0 340 280" style={{overflow: 'visible'}}>
      <rect x="6" y="30" width="328" height="244" rx="14" fill="#F4F6F8" {...L} />
      <rect x="120" y="6" width="100" height="40" rx="8" fill={NAVY} />
      <text x="170" y="34" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={22} fill="#fff">
        HPA AXIS
      </text>
      {gear(120, 160, 56, a, broken ? '#9AA0AA' : '#8C94A6')}
      {gear(226, 190, 40, -a * 1.4 + 20, broken ? '#C8B060' : '#F2B53A')}
      {broken && <path d="M236 70 L290 124 M290 70 L236 124" stroke={RED} strokeWidth={14} strokeLinecap="round" />}
      {broken &&
        [0, 1].map((i) => {
          const k = ((frame + i * 20) % 40) / 40;
          return <circle key={i} cx={110 + i * 40} cy={80 - k * 60} r={12 + k * 14} fill="#C8C8C8" opacity={1 - k} />;
        })}
    </svg>
  );
};

/** x-ray style body scan with glowing gland points */
export const BodyScan: React.FC<{w?: number}> = ({w = 420}) => {
  const frame = useCurrentFrame();
  const g = 0.6 + 0.4 * Math.abs(Math.sin(frame * 0.15));
  return (
    <svg width={w} height={w * 1.6} viewBox="0 0 420 672" style={{overflow: 'visible'}}>
      <rect x="6" y="6" width="408" height="660" rx="30" fill="#1E3A5A" stroke="#5FC8F0" strokeWidth={6} />
      <circle cx="210" cy="150" r="80" fill="#2A5070" stroke="#5FC8F0" strokeWidth={4} />
      <path d="M90 600 L100 300 Q210 250 320 300 L330 600 Z" fill="#2A5070" stroke="#5FC8F0" strokeWidth={4} />
      {[320, 360, 400, 440].map((y) => (
        <path key={y} d={`M140 ${y} Q210 ${y - 16} 280 ${y}`} fill="none" stroke="#5FC8F0" strokeWidth={3} opacity={0.7} />
      ))}
      <line x1="210" y1="140" x2="210" y2="440" stroke="#F2C94A" strokeWidth={4} strokeDasharray="8 8" />
      {[
        [210, 130],
        [210, 185],
        [170, 450],
        [250, 450],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={30 * g} fill="rgba(242,201,74,0.3)" />
          <circle cx={x} cy={y} r="16" fill="#F2C94A" stroke={INK} strokeWidth={3} />
        </g>
      ))}
    </svg>
  );
};

/** simple circular icons for badges */
export const Icon: React.FC<{kind: 'alarm' | 'volcano' | 'battery' | 'batteryLow' | 'cup' | 'moon' | 'sun' | 'bulb' | 'leaf' | 'cool' | 'fuel' | 'plate'}> = ({kind}) => {
  const frame = useCurrentFrame();
  const s = {width: 96, height: 96, viewBox: '0 0 96 96'};
  switch (kind) {
    case 'alarm':
      return (
        <svg {...s}>
          <path d="M24 70 L24 46 Q24 22 48 22 Q72 22 72 46 L72 70 Z" fill={frame % 20 < 10 ? RED : '#B82A2A'} {...L} />
          <rect x="16" y="70" width="64" height="12" rx="3" fill={INK} />
          <path d="M14 30 L6 24 M82 30 L90 24 M48 10 L48 2" stroke={RED} strokeWidth={5} strokeLinecap="round" />
        </svg>
      );
    case 'volcano':
      return (
        <svg {...s}>
          <path d="M10 82 L38 30 L58 30 L86 82 Z" fill="#8A5A36" {...L} />
          <path d="M38 30 Q48 6 58 30 Z" fill={RED} {...L} strokeWidth={4} />
        </svg>
      );
    case 'battery':
    case 'batteryLow':
      return (
        <svg {...s}>
          <rect x="14" y="28" width="62" height="40" rx="6" fill="#fff" {...L} />
          <rect x="76" y="40" width="8" height="16" fill={INK} />
          <rect x="20" y="34" width={kind === 'battery' ? 50 : 12} height="28" rx="3" fill={kind === 'battery' ? GREEN : RED} />
          <text x="45" y="56" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={18} fill={INK}>
            Mg
          </text>
        </svg>
      );
    case 'cup':
      return (
        <svg {...s}>
          <path d="M26 24 L70 24 L64 80 L32 80 Z" fill="#CFEAFA" {...L} />
          <path d="M30 50 L66 50 L64 80 L32 80 Z" fill="#5BB8F0" />
          <circle cx="48" cy={86 + (frame % 20) * 0.4} r="4" fill="#5BB8F0" />
        </svg>
      );
    case 'moon':
      return (
        <svg {...s}>
          <path d="M40 16 A34 34 0 1 0 80 62 A28 28 0 1 1 40 16 Z" fill="#F6D84A" {...L} />
        </svg>
      );
    case 'sun':
      return (
        <svg {...s}>
          {Array.from({length: 8}, (_, i) => (
            <line key={i} x1="48" y1="8" x2="48" y2="20" stroke="#F2B53A" strokeWidth={6} strokeLinecap="round" transform={`rotate(${i * 45 + frame} 48 48)`} />
          ))}
          <circle cx="48" cy="48" r="22" fill="#FFD34A" {...L} />
        </svg>
      );
    case 'bulb':
      return (
        <svg {...s}>
          <path d="M48 12 Q76 12 76 40 Q76 54 62 64 L62 74 L34 74 L34 64 Q20 54 20 40 Q20 12 48 12 Z" fill="#FFE45C" {...L} />
          <rect x="34" y="74" width="28" height="12" rx="3" fill="#9AA0AA" {...L} strokeWidth={4} />
        </svg>
      );
    case 'leaf':
      return (
        <svg {...s}>
          <path d="M16 80 Q16 20 80 16 Q80 76 16 80 Z" fill="#7ED957" {...L} />
          <path d="M20 76 L64 32" stroke={INK} strokeWidth={4} />
        </svg>
      );
    case 'cool':
      return (
        <svg {...s}>
          <rect x="16" y="16" width="64" height="64" rx="16" fill="#CFEAFA" {...L} />
          <circle cx="36" cy="42" r="5" fill={INK} />
          <circle cx="60" cy="42" r="5" fill={INK} />
          <path d="M36 60 Q48 68 60 60" fill="none" {...L} strokeWidth={4} />
        </svg>
      );
    case 'fuel':
      return (
        <svg {...s}>
          <rect x="20" y="20" width="44" height="62" rx="6" fill={RED} {...L} />
          <rect x="28" y="28" width="28" height="18" fill="#fff" />
          <path d="M64 36 L76 46 L76 72" fill="none" {...L} />
        </svg>
      );
    case 'plate':
    default:
      return (
        <svg {...s}>
          <ellipse cx="48" cy="60" rx="38" ry="16" fill="#fff" {...L} />
          <circle cx="36" cy="52" r="10" fill="#7ED957" {...L} strokeWidth={3} />
          <circle cx="56" cy="52" r="10" fill="#C8884A" {...L} strokeWidth={3} />
        </svg>
      );
  }
};

/** big red "?" mark */
export const QMark: React.FC<{size?: number}> = ({size = 120}) => (
  <div style={{fontFamily: F_SANS, fontWeight: 900, fontSize: size, color: RED, WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke fill', transform: 'rotate(-10deg)'}}>?</div>
);

/** big red X stroke */
export const BigX: React.FC<{size?: number}> = ({size = 260}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M14 14 L86 86 M86 14 L14 86" stroke={INK} strokeWidth={22} strokeLinecap="round" />
    <path d="M14 14 L86 86 M86 14 L14 86" stroke={RED} strokeWidth={14} strokeLinecap="round" />
  </svg>
);

/** snack plate (vegetables / nuts) */
export const Food: React.FC<{kind: 'sayur' | 'kacang' | 'snack'; size?: number}> = ({kind, size = 220}) => (
  <svg width={size} height={size * 0.7} viewBox="0 0 220 154" style={{overflow: 'visible'}}>
    <ellipse cx="110" cy="120" rx="100" ry="28" fill="#fff" {...L} />
    {kind === 'sayur' &&
      [
        [70, 90, '#4CAF50'],
        [110, 80, '#7ED957'],
        [150, 92, '#3E8E3A'],
      ].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r="30" fill={c as string} {...L} strokeWidth={4} />)}
    {kind === 'kacang' &&
      Array.from({length: 9}, (_, i) => <ellipse key={i} cx={60 + (i % 5) * 26} cy={92 + Math.floor(i / 5) * 18} rx="14" ry="10" fill="#C8884A" {...L} strokeWidth={3} />)}
    {kind === 'snack' && (
      <>
        <circle cx="80" cy="96" r="26" fill="#C8884A" {...L} strokeWidth={4} />
        <circle cx="76" cy="90" r="4" fill="#5A3A20" />
        <circle cx="88" cy="100" r="4" fill="#5A3A20" />
        <path d="M120 110 L150 60 L180 110 Z" fill="#F2B53A" {...L} strokeWidth={4} />
      </>
    )}
  </svg>
);

/** calendar page */
export const Calendar: React.FC<{n: string; size?: number}> = ({n, size = 170}) => (
  <div style={{width: size, height: size * 1.05, background: '#fff', border: `5px solid ${INK}`, borderRadius: 14, overflow: 'hidden', boxShadow: '0 8px 16px rgba(0,0,0,0.2)'}}>
    <div style={{background: RED, color: '#fff', fontFamily: F_SANS, fontWeight: 900, fontSize: size * 0.16, textAlign: 'center', padding: '6px 0'}}>HARI</div>
    <div style={{fontFamily: F_SANS, fontWeight: 900, fontSize: size * 0.5, textAlign: 'center', color: INK, lineHeight: 1.3}}>{n}</div>
  </div>
);

/** capsule pile */
export const Capsules: React.FC<{rows?: number; cols?: number}> = ({rows = 3, cols = 10}) => (
  <svg width={cols * 80} height={rows * 46} viewBox={`0 0 ${cols * 80} ${rows * 46}`}>
    {Array.from({length: rows * cols}, (_, i) => {
      const x = (i % cols) * 80 + 6;
      const y = Math.floor(i / cols) * 46 + 6;
      return (
        <g key={i}>
          <rect x={x} y={y} width="66" height="30" rx="15" fill="#F4F0E6" stroke={INK} strokeWidth={3} />
          <path d={`M${x + 33} ${y} L${x + 33} ${y + 30}`} stroke={INK} strokeWidth={2} />
        </g>
      );
    })}
  </svg>
);

/** round seal with text */
export const Seal: React.FC<{text: string; sub?: string; color?: string; size?: number}> = ({text, sub, color = NAVY, size = 200}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{width: size, height: size, borderRadius: '50%', background: color, border: `6px solid ${INK}`, boxShadow: `inset 0 0 0 8px rgba(255,255,255,0.4)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: F_SANS, fontWeight: 900, transform: `rotate(${-8 + Math.sin(frame * 0.05) * 3}deg)`}}>
      <div style={{fontSize: size * 0.22, lineHeight: 1}}>{text}</div>
      {sub && <div style={{fontSize: size * 0.1, marginTop: 4}}>{sub}</div>}
    </div>
  );
};

/** yellow BELI bag */
export const BeliBag: React.FC<{size?: number}> = ({size = 360}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'relative', width: size, height: size, transform: `rotate(${Math.sin(frame * 0.1) * 3}deg)`}}>
      <svg width={size} height={size} viewBox="0 0 300 300" style={{position: 'absolute'}}>
        <path d="M100 90 Q100 30 150 30 Q200 30 200 90" fill="none" stroke={INK} strokeWidth={14} />
        <path d="M50 90 L250 90 L270 280 L30 280 Z" fill="#FFD34A" {...L} strokeWidth={7} />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: size * 0.46, textAlign: 'center', fontFamily: F_SANS, fontWeight: 900, fontSize: size * 0.2, color: INK}}>BELI</div>
    </div>
  );
};

/** hanging PROMO sign */
export const PromoSign: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{transform: `rotate(${Math.sin(frame * 0.08) * 4}deg)`, transformOrigin: '50% -60px'}}>
      <div style={{position: 'absolute', left: '50%', top: -60, height: 60, borderLeft: `4px solid ${INK}`}} />
      <div style={{background: RED, color: '#fff', fontFamily: F_SANS, fontWeight: 900, fontSize: 48, padding: '10px 26px', border: `5px solid ${INK}`}}>PROMO</div>
    </div>
  );
};

/** big down arrow */
export const DownArrow: React.FC<{size?: number}> = ({size = 140}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{transform: `translateY(${Math.abs(Math.sin(frame * 0.15)) * 16}px)`}}>
      <path d="M32 6 L68 6 L68 50 L90 50 L50 94 L10 50 L32 50 Z" fill="#FFD34A" {...L} strokeWidth={5} />
    </svg>
  );
};

/** kortisol gauge */
export const Gauge: React.FC<{p: number; size?: number}> = ({p, size = 220}) => (
  <svg width={size} height={size * 0.75} viewBox="0 0 220 165" style={{overflow: 'visible'}}>
    <path d="M20 140 A90 90 0 0 1 200 140" fill="none" stroke="#7ED957" strokeWidth={22} strokeDasharray="95 400" />
    <path d="M20 140 A90 90 0 0 1 200 140" fill="none" stroke="#F2B53A" strokeWidth={22} strokeDasharray="0 95 95 400" />
    <path d="M20 140 A90 90 0 0 1 200 140" fill="none" stroke={RED} strokeWidth={22} strokeDasharray="0 190 95 400" />
    <g transform={`rotate(${-90 + p * 180} 110 140)`}>
      <line x1="110" y1="140" x2="110" y2="62" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    </g>
    <circle cx="110" cy="140" r="12" fill={INK} />
    <text x="110" y="168" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={22} fill={INK}>
      KORTISOL
    </text>
  </svg>
);
