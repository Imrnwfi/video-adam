// Style 3 art for "5 sebab muka naik jerawat" (Y.O.U Acneplus): reason header over the scene,
// bed + pillow that gets dirty, vanity table full of generic skincare, laundry room, car interior with a
// rear-view mirror, whitehead skin section (squeeze → red → scar), clinic monitor, action chips.
// Every backdrop is a full scene — no plain colour / gradient frames.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_SANS, GREEN, INK, NAVY, RED} from './ui3';

const L = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const FULL: React.CSSProperties = {position: 'absolute', left: 0, top: 0};
const cl = (x: number) => Math.min(1, Math.max(0, x));
const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return [f / fps, f] as const;
};
const pop = (t: number, at: number, d = 0.2) => {
  const k = cl((t - at) / d);
  return k < 1 ? k * 1.25 - Math.max(0, k - 0.8) * 1.25 : 1;
};

/* ---------- "NOMBOR n" header that drops in over the scene ---------- */
export const NumHead: React.FC<{n: number; text: string; at: number; color?: string; y?: number}> = ({n, text, at, color = RED, y = 170}) => {
  const [t, f] = useT();
  const s = pop(t, at, 0.3);
  const bar = cl((t - at - 0.3) / 0.3);
  if (t < at) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{width: 190, height: 190, borderRadius: '50%', background: color, border: `10px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s}) rotate(${(1 - cl((t - at) / 0.35)) * -200 + Math.sin(f * 0.12) * 4}deg)`, boxShadow: '0 12px 0 rgba(0,0,0,0.25)'}}>
        <span style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 130, color: '#fff', WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1}}>{n}</span>
      </div>
      <div style={{marginTop: 18, transform: `scaleX(${bar})`, background: '#fff', border: `7px solid ${INK}`, borderRadius: 24, padding: '10px 30px', fontFamily: F_SANS, fontWeight: 900, fontSize: 50, color: INK, boxShadow: '0 10px 0 rgba(0,0,0,0.22)', whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};

/* ---------- bedroom at night with bed + pillow (pillow dirt 0..1) ---------- */
export const Pillow: React.FC<{dirt?: number; w?: number; clean?: boolean}> = ({dirt = 0, w = 420}) => {
  const [, f] = useT();
  const c = `rgb(${Math.round(255 - dirt * 150)},${Math.round(255 - dirt * 155)},${Math.round(250 - dirt * 165)})`;
  return (
    <svg width={w} height={w * 0.55} viewBox="0 0 400 220" style={{overflow: 'visible'}}>
      <path d="M20 40 Q10 10 50 14 Q200 0 350 14 Q392 10 382 44 Q396 110 382 176 Q392 210 350 206 Q200 220 50 206 Q8 210 20 176 Q4 110 20 40 Z" fill={c} {...L} strokeWidth={6} />
      {dirt > 0.05 &&
        Array.from({length: 10}, (_, i) => (
          <ellipse key={i} cx={80 + ((i * 97) % 250)} cy={60 + ((i * 53) % 110)} rx={18 + (i % 3) * 10} ry={10 + (i % 2) * 8} fill="#6B5A40" opacity={dirt * 0.55} />
        ))}
      {dirt > 0.6 &&
        [0, 1, 2].map((i) => (
          <path key={i} d={`M${140 + i * 60} 20 Q${130 + i * 60 + Math.sin(f * 0.2 + i) * 8} -10 ${140 + i * 60} -40`} fill="none" stroke="#8BB04A" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
        ))}
    </svg>
  );
};
export const BedRoom: React.FC<{night?: boolean; dirt?: number}> = ({night = true, dirt = 0.2}) => {
  const [, f] = useT();
  return (
    <AbsoluteFill style={{background: night ? 'repeating-linear-gradient(90deg, #4B4F7A 0 70px, #444870 70px 140px)' : 'repeating-linear-gradient(90deg, #E8E0F2 0 70px, #DED4EC 70px 140px)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        {/* window */}
        <rect x="620" y="240" width="340" height="300" fill={night ? '#1E2A4A' : '#BFE6FA'} {...L} strokeWidth={8} />
        {night && <circle cx="880" cy="320" r="44" fill="#FFF3B0" />}
        {night && [0, 1, 2, 3].map((i) => <circle key={i} cx={660 + i * 70} cy={400 + (i % 2) * 60} r={4 + (f + i * 9) % 20 / 10} fill="#fff" />)}
        <line x1="790" y1="240" x2="790" y2="540" stroke={INK} strokeWidth={6} />
        {/* lamp */}
        <rect x="70" y="860" width="170" height="200" fill="#8A5A3A" {...L} />
        <path d="M110 760 L200 760 L220 830 L90 830 Z" fill="#FFD45C" {...L} />
        <rect x="148" y="830" width="14" height="30" fill={INK} />
        {night && <circle cx="155" cy="800" r="120" fill="#FFE680" opacity={0.18} />}
        {/* floor */}
        <rect x="0" y="1300" width="1080" height="620" fill={night ? '#5A4636' : '#C48A5A'} />
        <line x1="0" y1="1300" x2="1080" y2="1300" stroke={INK} strokeWidth={5} />
        {/* bed */}
        <rect x="260" y="780" width="760" height="120" rx="20" fill="#8A5A3A" {...L} />
        <rect x="260" y="900" width="760" height="260" fill="#F2F2F8" {...L} />
        <rect x="260" y="1160" width="760" height="60" fill="#8A5A3A" {...L} />
        <rect x="280" y="1220" width="40" height="80" fill="#6A4028" {...L} />
        <rect x="960" y="1220" width="40" height="80" fill="#6A4028" {...L} />
        <path d="M520 930 L1020 930 L1020 1160 L520 1160 Q500 1040 520 930 Z" fill="#7C9CE0" {...L} />
      </svg>
      <div style={{position: 'absolute', left: 290, top: 820}}>
        <Pillow dirt={dirt} w={250} />
      </div>
      {night && <AbsoluteFill style={{background: 'rgba(20,20,60,0.18)'}} />}
    </AbsoluteFill>
  );
};

/* ---------- vanity table full of generic skincare (no brands) ---------- */
const BOT: [string, string, number, number, string][] = [
  // colour, cap, w, h, label
  ['#FFB3C7', '#E8467A', 70, 170, ''],
  ['#B8E0FF', '#3A7BD5', 90, 130, ''],
  ['#FFF1A8', '#E8A93A', 60, 190, ''],
  ['#C9F2C7', '#33B25B', 100, 110, ''],
  ['#E2D4FF', '#7C5CD6', 70, 150, ''],
  ['#FFD9B8', '#E07A3A', 80, 120, ''],
  ['#F6F6F6', '#9AA6B2', 60, 160, ''],
  ['#FFC2E6', '#C24C9A', 90, 100, ''],
];
export const Bottle: React.FC<{c: string; cap: string; w: number; h: number; label?: string}> = ({c, cap, w, h, label}) => (
  <svg width={w + 10} height={h + 40} viewBox={`-5 -40 ${w + 10} ${h + 40}`} style={{overflow: 'visible'}}>
    <rect x={w * 0.3} y={-36} width={w * 0.4} height={40} rx={6} fill={cap} {...L} strokeWidth={4} />
    <rect x={0} y={0} width={w} height={h} rx={Math.min(24, w * 0.3)} fill={c} {...L} strokeWidth={4} />
    <rect x={w * 0.15} y={h * 0.35} width={w * 0.7} height={h * 0.3} rx={6} fill="#fff" opacity={0.85} />
    {label && (
      <text x={w / 2} y={h * 0.35 + h * 0.3 * 0.78} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={h * 0.25} fill={INK}>
        {label}
      </text>
    )}
  </svg>
);
export const VanityRoom: React.FC<{n?: number; children?: React.ReactNode}> = ({n = 8, children}) => {
  const [, f] = useT();
  return (
    <AbsoluteFill style={{background: 'repeating-linear-gradient(90deg, #FCE4EC 0 70px, #F8D7E3 70px 140px)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        {/* round mirror with bulbs */}
        <circle cx="540" cy="560" r="300" fill="#D6EEF8" {...L} strokeWidth={10} />
        <path d="M400 420 L470 350 M400 520 L560 360" stroke="#fff" strokeWidth={18} strokeLinecap="round" opacity={0.7} />
        {Array.from({length: 12}, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <circle key={i} cx={540 + Math.cos(a) * 330} cy={560 + Math.sin(a) * 330} r={20} fill={f % 40 < 20 || i % 2 ? '#FFF3B0' : '#FFE680'} {...L} strokeWidth={4} />;
        })}
      </svg>
      {children}
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        {/* table */}
        <rect x="40" y="1110" width="1000" height="60" fill="#F6F0E6" {...L} />
        <rect x="80" y="1170" width="920" height="200" fill="#EADFCC" {...L} />
        <rect x="120" y="1200" width="380" height="140" rx="10" fill="#F6F0E6" {...L} />
        <rect x="580" y="1200" width="380" height="140" rx="10" fill="#F6F0E6" {...L} />
        <circle cx="310" cy="1270" r="10" fill={INK} />
        <circle cx="770" cy="1270" r="10" fill={INK} />
        <rect x="0" y="1370" width="1080" height="550" fill="#C48A5A" />
        <line x1="0" y1="1370" x2="1080" y2="1370" stroke={INK} strokeWidth={5} />
      </svg>
      <div style={{position: 'absolute', left: 50, top: 1110, display: 'flex', alignItems: 'flex-end', gap: 10, transform: 'translateY(-100%)'}}>
        {BOT.slice(0, n).map(([c, cap, w, h], i) => (
          <div key={i} style={{transform: `translateY(${Math.sin(f * 0.1 + i) * 2}px)`, marginRight: i === 3 ? 330 : 0}}>
            <Bottle c={c} cap={cap} w={w} h={h} />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- laundry room + washing machine with a spinning pillowcase ---------- */
export const Laundry: React.FC<{spin?: number; dirt?: number}> = ({spin = 1, dirt = 0.6}) => {
  const [, f] = useT();
  return (
    <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, #E6F3F7 0 90px, #D6EAF0 90px 94px)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        <rect x="0" y="1300" width="1080" height="620" fill="#9FB6C2" />
        <line x1="0" y1="1300" x2="1080" y2="1300" stroke={INK} strokeWidth={5} />
        {/* shelf with detergent */}
        <rect x="80" y="380" width="380" height="24" fill="#8A5A3A" {...L} />
        <rect x="110" y="270" width="90" height="110" rx="10" fill="#7FD0FF" {...L} />
        <rect x="220" y="300" width="70" height="80" rx="10" fill="#FFD45C" {...L} />
        <rect x="310" y="250" width="100" height="130" rx="14" fill="#FF8FB1" {...L} />
        {/* bubbles */}
        {Array.from({length: 10}, (_, i) => {
          const d = ((f * 0.01 + i / 10) % 1);
          return <circle key={i} cx={300 + ((i * 83) % 520) + Math.sin(f * 0.1 + i) * 20} cy={1000 - d * 800} r={14 + (i % 3) * 8} fill="#fff" opacity={0.7 * (1 - d)} stroke="#9FD3EA" strokeWidth={3} />;
        })}
        {/* machine */}
        <g transform={`translate(${Math.sin(f * 1.7) * 3 * spin} 0)`}>
          <rect x="260" y="560" width="560" height="740" rx="30" fill="#F6F8FA" {...L} strokeWidth={8} />
          <rect x="260" y="560" width="560" height="130" rx="30" fill="#E4EAF0" {...L} strokeWidth={8} />
          <circle cx="720" cy="625" r="30" fill="#B8C2CC" {...L} />
          <rect x="310" y="605" width="200" height="40" rx="10" fill="#9FE0B0" {...L} />
          <circle cx="540" cy="980" r="220" fill="#C8D2DC" {...L} strokeWidth={10} />
          <circle cx="540" cy="980" r="175" fill="#9FD3EA" {...L} />
          <g transform={`rotate(${f * 14 * spin} 540 980)`}>
            <path d="M440 940 Q540 880 640 940 Q660 1020 540 1060 Q420 1020 440 940 Z" fill={`rgb(${Math.round(255 - dirt * 150)},${Math.round(255 - dirt * 155)},${Math.round(250 - dirt * 165)})`} {...L} />
            <circle cx="480" cy="1010" r="16" fill="#fff" opacity={0.8} />
            <circle cx="600" cy="930" r="12" fill="#fff" opacity={0.8} />
          </g>
          <path d="M430 880 Q480 830 540 830" fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" opacity={0.7} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- inside a car: windshield + road, dashboard, rear-view mirror (children = reflection) ---------- */
export const CarInside: React.FC<{children?: React.ReactNode; mirrorK?: number}> = ({children, mirrorK = 1}) => {
  const [, f] = useT();
  const off = (f * 18) % 240;
  return (
    <AbsoluteFill style={{background: '#2E3446'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        {/* windshield view */}
        <path d="M60 300 Q540 200 1020 300 L1060 1100 L20 1100 Z" fill="#9FD8FF" {...L} strokeWidth={10} />
        <rect x="40" y="760" width="1000" height="340" fill="#8FCB6E" />
        <path d="M340 1100 L500 760 L580 760 L740 1100 Z" fill="#8A8F98" />
        {Array.from({length: 6}, (_, i) => {
          const y = 770 + ((i * 60 + off / 4) % 330);
          const k = (y - 760) / 340;
          return <rect key={i} x={540 - 4 - k * 6} y={y} width={8 + k * 12} height={18 + k * 30} fill="#fff" />;
        })}
        {Array.from({length: 4}, (_, i) => {
          const d = ((f * 0.01 + i / 4) % 1);
          return (
            <g key={i} transform={`translate(${d < 0.5 ? 280 - d * 500 : 800 + (d - 0.5) * 500} ${760 - 40 - d * 80}) scale(${0.5 + d})`}>
              <rect x={-10} y={0} width={20} height={60} fill="#8A5A3A" />
              <circle cy={-10} r={50} fill="#5DBB63" {...L} strokeWidth={4} />
            </g>
          );
        })}
        <circle cx="880" cy="420" r="60" fill="#FFE07A" />
        {/* dashboard */}
        <path d="M0 1080 Q540 980 1080 1080 L1080 1920 L0 1920 Z" fill="#3A4152" {...L} strokeWidth={8} />
        <rect x="380" y="1120" width="320" height="150" rx="20" fill="#1E2235" {...L} />
        <text x="540" y="1215" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize="56" fill="#7FE0A0">
          8:15
        </text>
        {/* steering wheel */}
        <g transform="translate(260 1500)">
          <circle r="230" fill="none" stroke="#1E2235" strokeWidth={46} />
          <circle r="230" fill="none" stroke={INK} strokeWidth={6} />
          <path d="M-220 20 L-70 40 L0 120 L70 40 L220 20" fill="none" stroke="#1E2235" strokeWidth={46} />
          <circle r="70" fill="#1E2235" {...L} />
        </g>
        {/* mirror stalk */}
        <rect x="528" y="170" width="24" height="90" fill="#1E2235" {...L} />
      </svg>
      {/* rear-view mirror */}
      <div style={{position: 'absolute', left: 540 - 330 * mirrorK, top: 240, width: 660 * mirrorK, height: 300 * mirrorK, borderRadius: 60 * mirrorK, background: '#1E2235', border: `10px solid ${INK}`, boxShadow: '0 16px 0 rgba(0,0,0,0.3)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 14 * mirrorK, borderRadius: 46 * mirrorK, overflow: 'hidden', background: 'linear-gradient(#6E7A90, #8A96AC)'}}>
          {children}
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(120deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.25) 40%, rgba(255,255,255,0) 50%)'}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- whitehead skin section: bump → squeeze → red/inflamed → scar ---------- */
export const Whitehead: React.FC<{squeezeAt?: number; redAt?: number; scarAt?: number; size?: number}> = ({squeezeAt = 999, redAt = 999, scarAt = 999, size = 700}) => {
  const [t, f] = useT();
  const sq = cl((t - squeezeAt) / 0.6);
  const red = cl((t - redAt) / 0.8);
  const scar = cl((t - scarAt) / 0.8);
  const fx = sq > 0 && red < 1 ? Math.sin(f * 0.9) * 6 : 0;
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 1000 800" style={{overflow: 'visible'}}>
      <path d="M0 400 Q300 380 400 380 Q440 300 500 260 Q560 300 600 380 Q700 380 1000 400 L1000 800 L0 800 Z" fill="#F7C9A8" {...L} strokeWidth={8} />
      {red > 0 && <ellipse cx="500" cy="420" rx={260 * red} ry={160 * red} fill={RED} opacity={(0.35 + Math.sin(f * 0.3) * 0.08) * (1 - scar * 0.6)} />}
      {/* white head */}
      {scar < 0.5 && <circle cx="500" cy={300 - sq * 20} r={46 * (1 - red * 0.5)} fill="#FFFDF2" {...L} strokeWidth={6} />}
      {/* scar */}
      {scar > 0 && <path d="M420 390 Q500 360 580 390" fill="none" stroke="#B05A4A" strokeWidth={22 * scar} strokeLinecap="round" />}
      {/* fingers */}
      {sq > 0 && (
        <>
          <g transform={`translate(${220 + sq * 110 + fx} 250) rotate(25)`}>
            <rect x={-70} y={-60} width={140} height={260} rx={70} fill="#F4C49A" {...L} strokeWidth={7} />
            <path d="M-40 -40 Q0 -60 40 -40" fill="none" stroke="#FFE9DA" strokeWidth={10} strokeLinecap="round" />
          </g>
          <g transform={`translate(${780 - sq * 110 - fx} 250) rotate(-25)`}>
            <rect x={-70} y={-60} width={140} height={260} rx={70} fill="#F4C49A" {...L} strokeWidth={7} />
            <path d="M-40 -40 Q0 -60 40 -40" fill="none" stroke="#FFE9DA" strokeWidth={10} strokeLinecap="round" />
          </g>
        </>
      )}
    </svg>
  );
};

/* ---------- clinic room with a big monitor (children on screen) ---------- */
export const ClinicMonitor: React.FC<{children?: React.ReactNode}> = ({children}) => {
  const [, f] = useT();
  return (
    <AbsoluteFill style={{background: 'repeating-linear-gradient(90deg, #EAF4F2 0 80px, #E0EEEB 80px 160px)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        <rect x="0" y="1320" width="1080" height="600" fill="#C9D6DE" />
        <line x1="0" y1="1320" x2="1080" y2="1320" stroke={INK} strokeWidth={5} />
        <rect x="490" y="1180" width="100" height="140" fill="#B8C2CC" {...L} />
        <rect x="380" y="1300" width="320" height="30" rx="10" fill="#B8C2CC" {...L} />
        {/* cabinet + plant */}
        <rect x="830" y="1080" width="200" height="240" fill="#FFFFFF" {...L} />
        <path d="M880 1080 Q860 980 900 940 M930 1080 Q940 960 990 930 M905 1080 Q910 1000 940 990" fill="none" stroke="#33B25B" strokeWidth={14} strokeLinecap="round" />
        <rect x="50" y="1100" width="190" height="220" fill="#FFFFFF" {...L} />
        <path d="M100 1160 L190 1160 M145 1120 L145 1200" stroke={RED} strokeWidth={22} />
        <circle cx={160 + Math.sin(f * 0.05) * 0} cy="1250" r="0" />
      </svg>
      <div style={{position: 'absolute', left: 60, top: 240, width: 960, height: 950, borderRadius: 40, background: '#1E2235', border: `10px solid ${INK}`, boxShadow: '0 20px 0 rgba(0,0,0,0.25)'}}>
        <div style={{position: 'absolute', inset: 26, borderRadius: 24, overflow: 'hidden', background: 'linear-gradient(#FFFFFF, #EEF6FA)'}}>{children}</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- bathroom shelf for the product ---------- */
export const BathShelf: React.FC = () => {
  const [, f] = useT();
  return (
    <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, #E8F6F0 0 110px, #D2EADF 110px 114px), #E8F6F0'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        {Array.from({length: 10}, (_, c) => <line key={c} x1={c * 110} y1="0" x2={c * 110} y2="1920" stroke="#D2EADF" strokeWidth={4} />)}
        {/* leaves */}
        <path d="M60 200 Q160 300 120 460 M60 200 Q200 220 260 330" fill="none" stroke="#33B25B" strokeWidth={18} strokeLinecap="round" />
        <ellipse cx={130 + Math.sin(f * 0.05) * 6} cy="330" rx="50" ry="22" fill="#5DBB63" transform="rotate(50 130 330)" {...L} strokeWidth={4} />
        <ellipse cx={230} cy={300 + Math.sin(f * 0.06) * 6} rx="50" ry="22" fill="#5DBB63" transform="rotate(20 230 300)" {...L} strokeWidth={4} />
        {/* shelf */}
        <rect x="60" y="1280" width="960" height="40" rx="8" fill="#F6F0E6" {...L} />
        <rect x="100" y="1320" width="30" height="60" fill="#C8B8A8" {...L} strokeWidth={4} />
        <rect x="950" y="1320" width="30" height="60" fill="#C8B8A8" {...L} strokeWidth={4} />
        <rect x="0" y="1460" width="1080" height="460" fill="#B9D4C8" />
        <line x1="0" y1="1460" x2="1080" y2="1460" stroke={INK} strokeWidth={5} />
        {/* towel + cup */}
        <rect x="120" y="1150" width="150" height="130" rx="20" fill="#FFB3C7" {...L} />
        <rect x="820" y="1180" width="90" height="100" rx="14" fill="#7FD0FF" {...L} />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- ingredient chip ---------- */
export const IngChip5: React.FC<{name: string; sub?: string; color: string; icon: 'leaf' | 'drop' | 'shield'}> = ({name, sub, color, icon}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 22, background: '#fff', border: `7px solid ${INK}`, borderRadius: 34, padding: '16px 30px 16px 16px', boxShadow: '0 10px 0 rgba(0,0,0,0.2)'}}>
    <svg width="110" height="110" viewBox="-60 -60 120 120">
      <circle r="54" fill={color} {...L} />
      {icon === 'leaf' && <path d="M-26 26 Q-30 -30 30 -30 Q30 30 -26 26 Z M-26 26 L14 -14" fill="#fff" {...L} strokeWidth={4} />}
      {icon === 'drop' && <path d="M0 -34 Q30 4 22 18 Q14 34 0 34 Q-14 34 -22 18 Q-30 4 0 -34 Z" fill="#fff" {...L} strokeWidth={4} />}
      {icon === 'shield' && <path d="M0 -34 L28 -22 L28 4 Q28 24 0 34 Q-28 24 -28 4 L-28 -22 Z" fill="#fff" {...L} strokeWidth={4} />}
    </svg>
    <div>
      <div style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 52, color: INK, lineHeight: 1.05}}>{name}</div>
      {sub && <div style={{fontFamily: F_SANS, fontWeight: 800, fontSize: 30, color: NAVY}}>{sub}</div>}
    </div>
  </div>
);

/* ---------- "6 tindakan" core + the four the script names ---------- */
export const ActionWheel: React.FC<{t0: number; items: {at: number; text: string}[]}> = ({t0, items}) => {
  const [t, f] = useT();
  return (
    <div style={{position: 'relative', width: 1000, height: 1000}}>
      <div style={{position: 'absolute', left: 340, top: 340, width: 320, height: 320, borderRadius: '50%', background: GREEN, border: `10px solid ${INK}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 ${50 + Math.sin(f * 0.2) * 20}px rgba(76,208,110,0.8)`, transform: `scale(${pop(t, t0, 0.3)})`}}>
        <span style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 190, color: '#fff', WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', lineHeight: 0.9}}>6</span>
        <span style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 34, color: '#fff', WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill'}}>TINDAKAN</span>
      </div>
      {items.map((it, i) => {
        const a = (i / items.length) * Math.PI * 2 - Math.PI * 0.75;
        const s = pop(t, it.at);
        return (
          <div key={it.text} style={{position: 'absolute', left: 500 + Math.cos(a) * 360 - 160, top: 500 + Math.sin(a) * 360 - 80, width: 320, height: 160, borderRadius: 26, background: '#fff', border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: F_SANS, fontWeight: 900, fontSize: 38, lineHeight: 1.1, color: NAVY, transform: `scale(${s})`, boxShadow: '0 8px 0 rgba(0,0,0,0.18)', padding: '0 14px', boxSizing: 'border-box'}}>
            ✓ {it.text}
          </div>
        );
      })}
    </div>
  );
};

/* person lying on the bed (head on the pillow), or falling onto it from standing (fall 0..1) */
export const OnBed: React.FC<{fall?: number; children: React.ReactNode}> = ({fall = 1, children}) => {
  const L0 = 420,
    T0 = 1290 - 615; // standing beside the bed
  const L = L0 + (443 - L0) * fall,
    T = T0 + (573 - T0) * fall;
  return <div style={{position: 'absolute', left: L, top: T, width: 300, height: 615, transform: `rotate(${-90 * fall}deg)`, transformOrigin: '50% 50%'}}>{children}</div>;
};
export const Blanket: React.FC<{up?: number}> = ({up = 1}) => (
  <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0}}>
    <path d={`M${1020 - 420 * up} 900 Q${1020 - 450 * up} 1040 ${1020 - 420 * up} 1170 L1020 1170 L1020 900 Z`} fill="#7C9CE0" stroke="#1F2033" strokeWidth={5} strokeLinejoin="round" opacity={up > 0.02 ? 1 : 0} />
  </svg>
);

