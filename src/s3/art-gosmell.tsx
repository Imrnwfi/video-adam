// Style 3 art for the GoSmell deodorant story: money rain, car, kampung house, LRT (outside + inside),
// TV at home, empty wallet with a moth, alum crystal, armpit brightening, scent wheel, speech bubbles.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_SANS, GREEN, INK, NAVY, RED} from './ui3';

const L = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const cl = (x: number) => Math.min(1, Math.max(0, x));
const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return [f / fps, f] as const;
};
const FULL = {position: 'absolute' as const, left: 0, top: 0};
export const GS_ASP = 582 / 2130;

/* ---------- product bottle with tilt + light sweep ---------- */
export const GoBottle: React.FC<{h?: number; from?: number}> = ({h = 1000, from = 0}) => {
  const [t, f] = useT();
  const w = h * GS_ASP;
  const d = t - from;
  const spin = d < 0 ? 90 : d < 0.9 ? 90 * Math.pow(1 - d / 0.9, 3) : 0;
  const ry = spin + Math.sin(t * 1.2) * 14;
  const sweep = ((f * 6) % 600) - 150;
  const src = staticFile('gosmell/produk.png');
  return (
    <div style={{width: w, height: h, perspective: 1600, transform: `translateY(${Math.sin(t * 2) * 10}px)`}}>
      <div style={{position: 'relative', width: w, height: h, transform: `rotateY(${ry}deg) rotateZ(${Math.sin(t * 0.9) * 3}deg)`, filter: 'drop-shadow(0 30px 30px rgba(0,0,0,0.3))'}}>
        <Img src={src} style={{width: w, height: h}} />
        <div style={{position: 'absolute', inset: 0, WebkitMaskImage: `url(${src})`, WebkitMaskSize: '100% 100%', background: `linear-gradient(115deg, rgba(255,255,255,0) ${sweep / 6}%, rgba(255,255,255,0.6) ${sweep / 6 + 6}%, rgba(255,255,255,0) ${sweep / 6 + 12}%)`}} />
      </div>
    </div>
  );
};

/* ---------- falling banknotes ---------- */
export const MoneyRain: React.FC<{t0: number}> = ({t0}) => {
  const [t] = useT();
  if (t < t0) return null;
  return (
    <AbsoluteFill>
      {Array.from({length: 22}, (_, i) => {
        const d = t - t0 - (i % 7) * 0.08;
        if (d < 0) return null;
        const y = -200 + d * (700 + (i % 5) * 120);
        const x = ((i * 157) % 1000) + Math.sin(d * 4 + i) * 40;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: 150, height: 74, background: '#7FD6A0', border: `5px solid ${INK}`, borderRadius: 8, transform: `rotate(${Math.sin(d * 5 + i) * 40}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F_SANS, fontWeight: 900, fontSize: 34, color: '#1F6B3A'}}>
            RM
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------- height ruler ---------- */
export const Ruler: React.FC<{t0: number; h?: number}> = ({t0, h = 900}) => {
  const [t] = useT();
  const k = cl((t - t0) / 0.6);
  return (
    <svg width="160" height={h} viewBox={`0 0 160 ${h}`}>
      <rect x="40" y="0" width="70" height={h} fill="#FFE07A" {...L} />
      {Array.from({length: Math.floor(h / 30)}, (_, i) => (
        <line key={i} x1="40" y1={h - i * 30} x2={i % 5 ? 70 : 95} y2={h - i * 30} stroke={INK} strokeWidth={4} />
      ))}
      <path d={`M140 ${h - k * (h - 40)} L120 ${h - k * (h - 40) + 30} L160 ${h - k * (h - 40) + 30} Z`} fill={RED} stroke={INK} strokeWidth={4} transform="translate(-10 0)" />
    </svg>
  );
};

/* ---------- house front with car ---------- */
export const CarScene: React.FC<{drive?: number}> = ({drive = 0}) => {
  const [, f] = useT();
  const wob = Math.sin(f * 0.8) * 2;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#9FD8FF, #DFF3FF 60%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        <circle cx={880} cy={240} r={80} fill="#FFE07A" />
        <rect x="80" y="420" width="920" height="560" fill="#F4E3C3" {...L} />
        <path d="M40 440 L540 180 L1040 440 Z" fill="#C8553D" {...L} />
        <rect x="170" y="560" width="200" height="160" fill="#BFE6FA" {...L} />
        <rect x="700" y="600" width="180" height="380" fill="#8A5A3A" {...L} />
        <rect x="0" y="980" width="1080" height="940" fill="#8FCB6E" />
        <rect x="0" y="1060" width="1080" height="260" fill="#B8B8B8" />
        <line x1="0" y1="1060" x2="1080" y2="1060" stroke={INK} strokeWidth={5} />
        <g transform={`translate(${160 + drive} ${830 + wob})`}>
          <path d="M0 220 L0 140 Q10 100 60 96 L170 40 Q200 26 260 26 L480 26 Q540 30 600 110 L700 130 Q740 140 740 190 L740 220 Z" fill="#E8463A" {...L} strokeWidth={6} />
          <path d="M190 60 L250 50 L330 50 L330 110 L130 110 Z" fill="#CFEFFF" {...L} />
          <path d="M360 50 L470 50 Q510 54 550 110 L360 110 Z" fill="#CFEFFF" {...L} />
          <rect x="690" y="150" width="40" height="24" rx="6" fill="#FFF2A8" {...L} strokeWidth={4} />
          {[150, 580].map((x) => (
            <g key={x} transform={`translate(${x} 222)`}>
              <circle r="64" fill="#2A2A2A" {...L} />
              <circle r="28" fill="#C8CED6" />
              <line x1="-26" y1="0" x2="26" y2="0" stroke={INK} strokeWidth={5} transform={`rotate(${f * (drive ? 12 : 0)})`} />
            </g>
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- kampung wooden house on stilts ---------- */
export const KampungHouse: React.FC = () => {
  const [, f] = useT();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#FFD9A0, #FFF1D6 60%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        {/* palm trees */}
        {[60, 960].map((x, i) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <path d="M0 1200 Q20 900 10 620" fill="none" stroke="#8A5A3A" strokeWidth={30} strokeLinecap="round" />
            {Array.from({length: 6}, (_, k) => (
              <path key={k} transform={`translate(10 620) rotate(${k * 60 + Math.sin(f * 0.05 + i) * 6})`} d="M0 0 Q90 -40 180 20 Q90 0 0 0 Z" fill="#4FA35A" {...L} strokeWidth={4} />
            ))}
          </g>
        ))}
        {/* stilts */}
        {[220, 380, 540, 700, 860].map((x) => (
          <rect key={x} x={x} y={1000} width={30} height={240} fill="#7A4B2A" {...L} strokeWidth={4} />
        ))}
        {/* body: wood planks */}
        <rect x="180" y="640" width="720" height="380" fill="#B8784A" {...L} strokeWidth={6} />
        {Array.from({length: 9}, (_, i) => (
          <line key={i} x1={180 + i * 80} y1={640} x2={180 + i * 80} y2={1020} stroke="#8A5A3A" strokeWidth={6} />
        ))}
        {/* roof */}
        <path d="M120 660 L540 330 L960 660 Z" fill="#7A3B2A" {...L} strokeWidth={6} />
        <path d="M540 330 L560 290 L520 290 Z" fill="#7A3B2A" {...L} />
        {/* windows + door */}
        <rect x="250" y="720" width="160" height="170" fill="#5A3420" {...L} />
        <path d="M250 720 L330 720 L330 890 L250 890 Z" fill="#D9A066" {...L} />
        <rect x="660" y="720" width="160" height="300" fill="#5A3420" {...L} />
        {/* stairs */}
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={680 - i * 10} y={1030 + i * 44} width={130 + i * 20} height={22} fill="#A06A40" {...L} strokeWidth={4} />
        ))}
        <rect x="0" y="1240" width="1080" height="680" fill="#9ACD6A" />
        <line x1="0" y1="1240" x2="1080" y2="1240" stroke={INK} strokeWidth={5} />
        {/* chicken */}
        <g transform={`translate(${300 + Math.sin(f * 0.05) * 60} 1190)`}>
          <ellipse cx="0" cy="0" rx="40" ry="30" fill="#fff" {...L} strokeWidth={4} />
          <circle cx="34" cy="-26" r="18" fill="#fff" {...L} strokeWidth={4} />
          <path d="M50 -28 L64 -24 L50 -20 Z" fill="#FFB020" />
          <path d="M30 -44 Q36 -54 42 -44" fill={RED} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- elevated LRT passing over a traffic jam ---------- */
export const LrtOutside: React.FC<{t0: number}> = ({t0}) => {
  const [t, f] = useT();
  const x = 1300 - (t - t0) * 700;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#8FD0FF, #E3F4FF 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        {[80, 300, 560, 820].map((bx, i) => (
          <rect key={i} x={bx} y={300 + (i % 2) * 120} width={180} height={700} fill={['#B8C4D8', '#C9D3E4', '#AEBCD2', '#C2CDE0'][i]} {...L} strokeWidth={4} />
        ))}
        {/* track */}
        <rect x="0" y="760" width="1080" height="50" fill="#9AA6B2" {...L} />
        {[150, 540, 930].map((px) => (
          <rect key={px} x={px - 30} y={810} width={60} height={420} fill="#B8C2CC" {...L} />
        ))}
        {/* train */}
        <g transform={`translate(${x} 0)`}>
          {[0, 1, 2].map((c) => (
            <g key={c} transform={`translate(${c * 470} 0)`}>
              <rect x="0" y="590" width="450" height="170" rx="30" fill="#fff" {...L} strokeWidth={6} />
              <rect x="0" y="700" width="450" height="26" fill="#1E5BBF" />
              {[30, 140, 250, 360].map((wx) => (
                <rect key={wx} x={wx} y={620} width={70} height={60} rx="10" fill="#7FC8F0" {...L} strokeWidth={4} />
              ))}
            </g>
          ))}
          <text x="225" y="575" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize="44" fill={NAVY}>
            LRT
          </text>
        </g>
        {/* road with jam */}
        <rect x="0" y="1230" width="1080" height="690" fill="#7D8590" />
        <line x1="0" y1="1230" x2="1080" y2="1230" stroke={INK} strokeWidth={5} />
        {Array.from({length: 8}, (_, i) => {
          const cx = (i % 4) * 280 + (i >= 4 ? 120 : 0) + Math.sin(f * 0.05 + i) * 4;
          const cy = 1290 + (i >= 4 ? 150 : 0);
          return (
            <g key={i} transform={`translate(${cx} ${cy})`}>
              <rect x="0" y="20" width="220" height="80" rx="20" fill={['#E8463A', '#FFB020', '#4AA8E0', '#5DBB63'][i % 4]} {...L} />
              <rect x="40" y="0" width="130" height="40" rx="12" fill="#CFEFFF" {...L} strokeWidth={4} />
              <circle cx="50" cy="104" r="20" fill="#2A2A2A" />
              <circle cx="170" cy="104" r="20" fill="#2A2A2A" />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- inside the LRT carriage (scenery streaming past) ---------- */
export const LrtInside: React.FC = () => {
  const [, f] = useT();
  const off = (f * 22) % 600;
  return (
    <AbsoluteFill style={{background: '#E9EEF4'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        {/* window band with moving city */}
        <rect x="0" y="260" width="1080" height="560" fill="#9FD8FF" />
        {Array.from({length: 5}, (_, i) => {
          const x = ((i * 300 - off) % 1500) + 1500 * (i * 300 - off < -300 ? 1 : 0) - 300;
          return <rect key={i} x={x} y={420 + (i % 3) * 60} width={200} height={400} fill={['#B8C4D8', '#AEBCD2', '#C9D3E4'][i % 3]} />;
        })}
        {Array.from({length: 4}, (_, i) => (
          <rect key={`w${i}`} x={i * 280 - 10} y={260} width={40} height={560} fill="#DDE3EA" {...L} strokeWidth={4} />
        ))}
        <rect x="0" y="250" width="1080" height="20" fill="#C8D0DA" />
        <rect x="0" y="810" width="1080" height="30" fill="#C8D0DA" />
        {/* handrail + straps */}
        <rect x="0" y="110" width="1080" height="18" fill="#B8C2CC" {...L} strokeWidth={3} />
        {[160, 420, 680, 940].map((x, i) => (
          <g key={x} transform={`rotate(${Math.sin(f * 0.12 + i) * 6} ${x} 120)`}>
            <line x1={x} y1={120} x2={x} y2={210} stroke="#8A96A6" strokeWidth={8} />
            <path d={`M${x - 28} 210 L${x + 28} 210 L${x + 20} 250 L${x - 20} 250 Z`} fill="#FFD45C" {...L} strokeWidth={4} />
          </g>
        ))}
        {/* poles */}
        <rect x="40" y="110" width="22" height="1400" fill="#B8C2CC" {...L} strokeWidth={3} />
        <rect x="1018" y="110" width="22" height="1400" fill="#B8C2CC" {...L} strokeWidth={3} />
        {/* seats */}
        <rect x="0" y="1060" width="1080" height="160" fill="#1E5BBF" {...L} />
        <rect x="0" y="1220" width="1080" height="700" fill="#C8CED6" />
        <line x1="0" y1="1220" x2="1080" y2="1220" stroke={INK} strokeWidth={5} />
        <text x="1000" y="80" textAnchor="end" fontFamily="Montserrat" fontWeight={900} fontSize="36" fill={NAVY}>
          ▶ KLCC
        </text>
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- TV on a cabinet (flickering) ---------- */
export const TV: React.FC<{w?: number}> = ({w = 520}) => {
  const [, f] = useT();
  const hue = (f * 9) % 360;
  return (
    <svg width={w} height={w * 0.8} viewBox="0 0 520 416">
      <rect x="20" y="10" width="480" height="300" rx="20" fill="#1E2235" {...L} strokeWidth={6} />
      <rect x="40" y="30" width="440" height="260" rx="10" fill={`hsl(${hue}, 70%, 65%)`} />
      <circle cx={140 + Math.sin(f * 0.1) * 60} cy={150} r={50} fill="#fff" opacity={0.6} />
      <rect x={260} y={180 + Math.sin(f * 0.2) * 30} width={160} height={60} rx={10} fill="#fff" opacity={0.5} />
      <rect x="200" y="310" width="120" height="30" fill="#2A2A2A" />
      <rect x="40" y="340" width="440" height="70" rx="10" fill="#8A5A3A" {...L} />
    </svg>
  );
};

/* ---------- open wallet, a moth flutters out ---------- */
export const EmptyWallet: React.FC<{t0: number; size?: number}> = ({t0, size = 560}) => {
  const [t, f] = useT();
  const d = Math.max(0, t - t0);
  const mx = 280 + d * 120 + Math.sin(d * 6) * 30;
  const my = 160 - d * 160 + Math.cos(d * 7) * 20;
  const wing = Math.sin(f * 1.4) * 0.6 + 0.4;
  return (
    <svg width={size} height={size} viewBox="0 0 560 560" style={{overflow: 'visible'}}>
      <path d="M60 240 L500 240 L480 470 Q470 500 440 500 L120 500 Q90 500 80 470 Z" fill="#8A5A3A" {...L} strokeWidth={7} />
      <path d="M60 240 L120 160 L440 160 L500 240" fill="#6E4428" {...L} strokeWidth={7} />
      <rect x="110" y="210" width="340" height="40" rx="6" fill="#4A2C18" />
      <rect x="400" y="320" width="100" height="70" rx="14" fill="#B8784A" {...L} />
      <circle cx="450" cy="355" r="10" fill="#FFD45C" />
      {t >= t0 && (
        <g transform={`translate(${mx} ${my})`}>
          <ellipse cx={-22} cy={0} rx={26} ry={18 * wing + 4} fill="#C8B8A8" {...L} strokeWidth={4} />
          <ellipse cx={22} cy={0} rx={26} ry={18 * wing + 4} fill="#C8B8A8" {...L} strokeWidth={4} />
          <ellipse cx={0} cy={0} rx={8} ry={20} fill="#6E5A4A" />
        </g>
      )}
      {t >= t0 + 0.3 &&
        [0, 1, 2].map((i) => {
          const k = ((t - t0) * 0.8 + i / 3) % 1;
          return <circle key={i} cx={240 + i * 40} cy={200 - k * 160} r={10 + k * 14} fill="#D8D0C4" opacity={1 - k} />;
        })}
    </svg>
  );
};

/* ---------- speech bubble ---------- */
export const Speech: React.FC<{text: string; tail?: 'L' | 'R'; color?: string; w?: number; size?: number}> = ({text, tail = 'L', color = '#fff', w = 560, size = 46}) => (
  <div style={{position: 'relative', width: w}}>
    <div style={{background: color, border: `7px solid ${INK}`, borderRadius: 40, padding: '22px 30px', fontFamily: F_SANS, fontWeight: 900, fontSize: size, color: INK, lineHeight: 1.15, textAlign: 'center', boxShadow: '0 10px 0 rgba(0,0,0,0.18)'}}>{text}</div>
    <svg width="80" height="70" viewBox="0 0 80 70" style={{position: 'absolute', top: '100%', marginTop: -10, [tail === 'L' ? 'left' : 'right']: 70}}>
      <path d={tail === 'L' ? 'M0 0 L60 0 L10 64 Z' : 'M80 0 L20 0 L70 64 Z'} fill={color} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={tail === 'L' ? 'M4 -2 L56 -2' : 'M76 -2 L24 -2'} stroke={color} strokeWidth={10} />
    </svg>
  </div>
);

/* ---------- alum crystal (tawas) ---------- */
export const Tawas: React.FC<{size?: number}> = ({size = 420}) => {
  const [, f] = useT();
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{transform: `rotate(${Math.sin(f * 0.06) * 8}deg)`, overflow: 'visible'}}>
      <path d="M100 14 L170 60 L160 150 L100 188 L40 150 L30 60 Z" fill="#EAF4FF" {...L} strokeWidth={6} />
      <path d="M100 14 L100 100 L170 60 M100 100 L160 150 M100 100 L40 150 M100 100 L30 60 M100 100 L100 188" fill="none" stroke="#9CC4E8" strokeWidth={4} />
      <path d="M100 14 L170 60 L100 100 Z" fill="#fff" opacity={0.8} />
      {[0, 1, 2].map((i) => {
        const a = f * 0.08 + i * 2.1;
        return <text key={i} x={100 + Math.cos(a) * 110} y={100 + Math.sin(a) * 110} fontSize="28" fill="#7FD0FF" stroke={INK} strokeWidth={1.5} textAnchor="middle">✦</text>;
      })}
    </svg>
  );
};

/* ---------- armpit brightening: dark patch fades to even tone ---------- */
export const ArmpitGlow: React.FC<{t0: number; size?: number}> = ({t0, size = 520}) => {
  const [t, f] = useT();
  const k = cl((t - t0) / 1.2);
  return (
    <svg width={size} height={size} viewBox="0 0 260 260">
      <defs>
        <clipPath id="apc">
          <circle cx="130" cy="130" r="120" />
        </clipPath>
      </defs>
      <g clipPath="url(#apc)">
        <rect width="260" height="260" fill="#F2C49E" />
        <path d="M-10 40 Q120 120 270 60 L270 -10 L-10 -10 Z" fill="#E8B48C" stroke={INK} strokeWidth={4} />
        <ellipse cx="130" cy="140" rx="70" ry="46" fill="#8A6048" opacity={0.65 * (1 - k)} />
        {k > 0 && k < 1 && <rect x={-260 + k * 520} y="0" width="80" height="260" fill="#fff" opacity={0.6} transform="skewX(-20)" />}
        {k >= 1 && [0, 1, 2].map((i) => <text key={i} x={70 + i * 60} y={110 + Math.sin(f * 0.2 + i) * 10} fontSize="30" fill="#fff" stroke={INK} strokeWidth={1.5}>✦</text>)}
      </g>
      <circle cx="130" cy="130" r="120" fill="none" stroke={INK} strokeWidth={8} />
    </svg>
  );
};

/* ---------- scent chips ---------- */
export const SCENTS: [string, string, number][] = [
  ['Original', '#E9DFC9', 80.26],
  ['Raspberry', '#E8467A', 81.16],
  ['Moon Melon', '#8EE08A', 82.04],
  ['Lust Lime', '#C8E64A', 82.92],
  ['King Kiwi', '#7BB043', 83.64],
  ['Vogue Vanilla', '#F2D8A0', 84.48],
];
export const ScentChip: React.FC<{name: string; color: string}> = ({name, color}) => {
  const [, f] = useT();
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 16, background: '#fff', border: `6px solid ${INK}`, borderRadius: 999, padding: '10px 28px 10px 10px', boxShadow: '0 8px 0 rgba(0,0,0,0.18)', transform: `rotate(${Math.sin(f * 0.08 + name.length) * 2}deg)`}}>
      <div style={{width: 70, height: 70, borderRadius: '50%', background: color, border: `5px solid ${INK}`}} />
      <div style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 42, color: INK, whiteSpace: 'nowrap'}}>{name}</div>
    </div>
  );
};

/* ---------- crossed-out icon (no alcohol / no aerosol) ---------- */
export const NoIcon: React.FC<{kind: 'alkohol' | 'aerosol'; size?: number}> = ({kind, size = 220}) => (
  <svg width={size} height={size} viewBox="0 0 200 200">
    <circle cx="100" cy="100" r="90" fill="#fff" {...L} strokeWidth={7} />
    {kind === 'alkohol' ? (
      <g>
        <path d="M86 30 L114 30 L114 60 Q140 74 140 110 L140 168 L60 168 L60 110 Q60 74 86 60 Z" fill="#BFE6FA" {...L} />
        <text x="100" y="130" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize="22" fill={NAVY}>
          ALK
        </text>
      </g>
    ) : (
      <g>
        <rect x="70" y="60" width="60" height="110" rx="14" fill="#C8CED6" {...L} />
        <rect x="84" y="36" width="32" height="26" fill="#8A96A6" {...L} />
        <circle cx="140" cy="44" r="8" fill="#DDE2EA" />
        <circle cx="156" cy="34" r="6" fill="#DDE2EA" />
      </g>
    )}
    <path d="M40 40 L160 160" stroke={RED} strokeWidth={18} strokeLinecap="round" />
  </svg>
);

/* ---------- size comparison: bottle fits in bag ---------- */
export const BagIcon: React.FC<{size?: number}> = ({size = 300}) => (
  <svg width={size} height={size} viewBox="0 0 200 200">
    <path d="M60 70 Q60 20 100 20 Q140 20 140 70" fill="none" stroke={INK} strokeWidth={10} />
    <rect x="30" y="66" width="140" height="120" rx="20" fill="#3B4256" {...L} strokeWidth={6} />
    <rect x="60" y="100" width="80" height="16" rx="6" fill="#FFD45C" stroke={INK} strokeWidth={3} />
  </svg>
);

/* ---------- audience icons ---------- */
export const AudIcon: React.FC<{kind: 'peluh' | 'keluar' | 'outdoor'; size?: number}> = ({kind, size = 220}) => {
  const [, f] = useT();
  return (
    <svg width={size} height={size} viewBox="0 0 200 200">
      <circle cx="100" cy="100" r="90" fill={kind === 'peluh' ? '#DFF3FF' : kind === 'keluar' ? '#FFF1D6' : '#FFF6C8'} {...L} strokeWidth={7} />
      {kind === 'peluh' && <path d={`M100 ${40 + Math.sin(f * 0.2) * 4} Q140 96 130 126 Q120 156 100 156 Q80 156 70 126 Q60 96 100 ${40 + Math.sin(f * 0.2) * 4} Z`} fill="#7FD0FF" {...L} />}
      {kind === 'keluar' && (
        <g>
          <rect x="60" y="40" width="80" height="130" fill="#8A5A3A" {...L} />
          <path d={`M60 40 L${100 - Math.abs(Math.sin(f * 0.08)) * 30} 52 L${100 - Math.abs(Math.sin(f * 0.08)) * 30} 158 L60 170 Z`} fill="#B8784A" {...L} />
        </g>
      )}
      {kind === 'outdoor' && (
        <g transform={`rotate(${f * 1.5} 100 100)`}>
          <circle cx="100" cy="100" r="38" fill="#FFD45C" {...L} />
          {Array.from({length: 8}, (_, i) => (
            <line key={i} x1="100" y1="44" x2="100" y2="26" stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`rotate(${i * 45} 100 100)`} />
          ))}
        </g>
      )}
    </svg>
  );
};

/* ---------- broken heart ---------- */
export const BrokenHeart: React.FC<{t0: number; size?: number}> = ({t0, size = 260}) => {
  const [t] = useT();
  const k = cl((t - t0 - 0.3) / 0.4);
  const heart = 'M100 170 Q20 120 20 70 Q20 30 60 30 Q90 30 100 60 Q110 30 140 30 Q180 30 180 70 Q180 120 100 170 Z';
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{overflow: 'visible'}}>
      <defs>
        <clipPath id="bhL">
          <path d="M0 0 L100 0 L88 60 L110 100 L90 140 L100 200 L0 200 Z" />
        </clipPath>
        <clipPath id="bhR">
          <path d="M100 0 L200 0 L200 200 L100 200 L90 140 L110 100 L88 60 Z" />
        </clipPath>
      </defs>
      <g transform={`translate(${-k * 24} ${k * 10}) rotate(${-k * 14} 100 100)`} clipPath="url(#bhL)">
        <path d={heart} fill={RED} {...L} strokeWidth={6} />
      </g>
      <g transform={`translate(${k * 24} ${k * 10}) rotate(${k * 14} 100 100)`} clipPath="url(#bhR)">
        <path d={heart} fill={RED} {...L} strokeWidth={6} />
      </g>
    </svg>
  );
};

/* ---------- bedroom mirror (getting ready) ---------- */
export const MirrorRoom: React.FC = () => (
  <AbsoluteFill style={{background: 'repeating-linear-gradient(90deg, #D7E8F4 0 70px, #CCE0EE 70px 140px)'}}>
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
      <rect x="640" y="200" width="340" height="760" rx="160" fill="#BFE6FA" {...L} strokeWidth={8} />
      <path d="M700 320 L760 260 M700 400 L820 280" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
      <rect x="0" y="1240" width="1080" height="680" fill="#C48A5A" />
      <line x1="0" y1="1240" x2="1080" y2="1240" stroke={INK} strokeWidth={5} />
      <rect x="60" y="1000" width="300" height="240" fill="#8A5A3A" {...L} />
      <rect x="90" y="940" width="60" height="60" rx="10" fill="#E8463A" {...L} />
      <rect x="170" y="950" width="40" height="50" rx="8" fill="#7FD0FF" {...L} />
    </svg>
  </AbsoluteFill>
);

/* ---------- calendar page ---------- */
export const DayCal: React.FC<{day: string; sub?: string; color?: string; size?: number}> = ({day, sub, color = RED, size = 260}) => (
  <div style={{width: size, background: '#fff', border: `7px solid ${INK}`, borderRadius: 20, overflow: 'hidden', boxShadow: '0 10px 0 rgba(0,0,0,0.18)', transform: 'rotate(6deg)'}}>
    <div style={{background: color, color: '#fff', fontFamily: F_SANS, fontWeight: 900, fontSize: size * 0.16, textAlign: 'center', padding: '6px 0'}}>{sub ?? 'HARI'}</div>
    <div style={{fontFamily: F_SANS, fontWeight: 900, fontSize: size * 0.24, textAlign: 'center', color: INK, padding: '14px 0'}}>{day}</div>
  </div>
);

void GREEN;

/* ---------- sunny city street (clouds drift) ---------- */
export const CityDay: React.FC = () => {
  const [, f] = useT();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#7CC8FF, #DFF3FF 65%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        <circle cx={860} cy={250} r={90} fill="#FFE07A" />
        {[0, 1, 2].map((i) => {
          const x = ((i * 420 + f * 1.2) % 1500) - 300;
          return (
            <g key={i} transform={`translate(${x} ${160 + i * 110})`} fill="#fff">
              <ellipse cx="0" cy="0" rx="90" ry="40" />
              <ellipse cx="60" cy="-20" rx="70" ry="44" />
              <ellipse cx="120" cy="0" rx="80" ry="36" />
            </g>
          );
        })}
        {[
          [0, 520, 200, '#B8C4D8'],
          [190, 380, 220, '#9FB0CC'],
          [400, 600, 180, '#C9D3E4'],
          [570, 300, 240, '#AEBCD2'],
          [800, 480, 280, '#B8C4D8'],
        ].map(([x, y, w, c], i) => (
          <g key={i}>
            <rect x={x as number} y={y as number} width={w as number} height={1300 - (y as number)} fill={c as string} {...L} strokeWidth={4} />
            {Array.from({length: 12}, (_, k) => (
              <rect key={k} x={(x as number) + 26 + (k % 3) * ((w as number) / 3.4)} y={(y as number) + 40 + Math.floor(k / 3) * 110} width={34} height={56} fill={(k + i + Math.floor(f / 40)) % 5 === 0 ? '#FFF2A8' : '#E6F4FF'} />
            ))}
          </g>
        ))}
        <rect x="0" y="1240" width="1080" height="680" fill="#D8CFBE" />
        <line x1="0" y1="1240" x2="1080" y2="1240" stroke={INK} strokeWidth={5} />
        {[120, 940].map((x) => (
          <g key={x}>
            <rect x={x - 10} y={980} width={20} height={260} fill="#8A5A3A" />
            <circle cx={x} cy={960} r={90} fill="#5DBB63" {...L} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- stage with curtains + sweeping spotlights ---------- */
export const Stage: React.FC = () => {
  const [, f] = useT();
  const a = Math.sin(f * 0.05) * 14;
  return (
    <AbsoluteFill style={{background: '#3A1E4A'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        <defs>
          <linearGradient id="spot" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFF6C8" stopOpacity="0.7" />
            <stop offset="1" stopColor="#FFF6C8" stopOpacity="0.05" />
          </linearGradient>
        </defs>
        <path d={`M300 0 L${540 + a * 8 - 260} 1300 L${540 + a * 8 + 260} 1300 L420 0 Z`} fill="url(#spot)" />
        <path d={`M780 0 L${540 - a * 8 - 260} 1300 L${540 - a * 8 + 260} 1300 L660 0 Z`} fill="url(#spot)" />
        {/* curtains */}
        {[0, 1].map((side) => (
          <g key={side} transform={side ? 'translate(1080 0) scale(-1 1)' : ''}>
            <path d={`M0 0 L240 0 Q${200 + Math.sin(f * 0.06) * 10} 600 160 1300 L0 1300 Z`} fill="#C8283C" {...L} strokeWidth={6} />
            {[50, 110, 170].map((x) => (
              <path key={x} d={`M${x} 0 Q${x - 20} 600 ${x - 40} 1300`} fill="none" stroke="#A01E30" strokeWidth={10} />
            ))}
          </g>
        ))}
        <path d="M0 0 L1080 0 L1080 120 Q810 180 540 120 Q270 180 0 120 Z" fill="#E8463A" {...L} strokeWidth={6} />
        <rect x="0" y="1240" width="1080" height="680" fill="#8A5A3A" />
        <ellipse cx="540" cy="1260" rx="360" ry="50" fill="#FFF6C8" opacity={0.35} />
        <line x1="0" y1="1240" x2="1080" y2="1240" stroke={INK} strokeWidth={5} />
        {Array.from({length: 8}, (_, i) => (
          <circle key={i} cx={(i * 150 + 60) % 1080} cy={180 + ((i * 97 + f * 2) % 900)} r={6} fill="#FFE07A" opacity={0.6} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- bank vault with gold + cash stacks ---------- */
export const Vault: React.FC = () => {
  const [, f] = useT();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #E9F2E4 0%, #9FB89A 100%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        {/* vault door */}
        <circle cx="540" cy="560" r="360" fill="#B8C2CC" {...L} strokeWidth={10} />
        <circle cx="540" cy="560" r="300" fill="#C8D0DA" {...L} strokeWidth={6} />
        <g transform={`rotate(${f * 0.6} 540 560)`}>
          {Array.from({length: 6}, (_, i) => (
            <line key={i} x1="540" y1="560" x2="540" y2="380" stroke="#8A96A6" strokeWidth={22} strokeLinecap="round" transform={`rotate(${i * 60} 540 560)`} />
          ))}
          <circle cx="540" cy="560" r="60" fill="#8A96A6" {...L} />
        </g>
        {/* floor + stacks */}
        <rect x="0" y="1060" width="1080" height="860" fill="#6E7A70" />
        <line x1="0" y1="1060" x2="1080" y2="1060" stroke={INK} strokeWidth={5} />
        {[60, 820].map((x, s) => (
          <g key={x}>
            {Array.from({length: 5}, (_, k) => (
              <rect key={k} x={x + (k % 2) * 10} y={1180 - k * 46} width={200} height={42} rx={6} fill="#7FD6A0" {...L} strokeWidth={4} />
            ))}
            {[0, 1, 2].map((k) => (
              <path key={`g${k}`} d={`M${x + 20 + k * 60 + (s ? 0 : 0)} 1240 L${x + 70 + k * 60} 1240 L${x + 60 + k * 60} 1210 L${x + 30 + k * 60} 1210 Z`} fill="#FFD45C" stroke={INK} strokeWidth={3} />
            ))}
          </g>
        ))}
        {Array.from({length: 6}, (_, i) => (
          <text key={i} x={(i * 190 + 80) % 1080} y={200 + ((i * 140 + f * 3) % 900)} fontSize="40" fill="#FFD45C" stroke={INK} strokeWidth={1.5}>✦</text>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
