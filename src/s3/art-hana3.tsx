// Style 3 art for the Hana Femme story video (Aina vs Kak Long): night hallway with doors + creaky floor,
// laundry basket hide-out, PLAN stamp card, mission card, bathroom shelf "treasure", face-mask + cucumber
// overlay for a lying character, scent waves filling a room, pH balance seesaw, name-label sticker.
// Full backdrops only — no plain colour frames.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_SANS, INK, NAVY, RED} from './ui3';

const L = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const FULL: React.CSSProperties = {position: 'absolute', left: 0, top: 0};
const cl = (x: number) => Math.min(1, Math.max(0, x));
const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return [f / fps, f] as const;
};
const pop = (t: number, at: number, d = 0.22) => {
  const k = cl((t - at) / d);
  return k < 1 ? k * 1.25 - Math.max(0, k - 0.8) * 1.25 : 1;
};

/* ---------- night hallway: two doors, family photos, floorboards; door 2 opens (0..1) ---------- */
export const NightHall: React.FC<{open?: number; creakAt?: number; dark?: number}> = ({open = 0, creakAt = 999, dark = 0.35}) => {
  const [t, f] = useT();
  const creak = t > creakAt && t < creakAt + 0.9;
  return (
    <AbsoluteFill style={{background: 'repeating-linear-gradient(90deg, #E9DCC6 0 80px, #E2D3BA 80px 160px)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        {/* door 1 (bathroom) */}
        <rect x="70" y="380" width="300" height="840" fill="#B07A4E" {...L} strokeWidth={7} />
        <rect x="100" y="420" width="240" height="340" fill="#C08A5E" {...L} />
        <rect x="100" y="800" width="240" height="380" fill="#C08A5E" {...L} />
        <circle cx="330" cy="820" r="14" fill="#E2B84A" {...L} strokeWidth={4} />
        <rect x="150" y="320" width="140" height="44" rx="10" fill="#fff" {...L} strokeWidth={4} />
        <text x="220" y="351" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize="22" fill={NAVY}>
          TANDAS
        </text>
        {/* door 2 (Kak Long) with light spill */}
        <rect x="660" y="380" width="320" height="840" fill={open > 0 ? '#FFE9A8' : '#5A4030'} {...L} strokeWidth={7} />
        {open > 0 && <path d={`M660 1220 L980 1220 L1080 1600 L${560 - open * 80} 1600 Z`} fill="#FFE9A8" opacity={0.5 * open} />}
        <g transform={`translate(660 0) scale(${1 - open * 0.75} 1)`}>
          <rect x="0" y="380" width="320" height="840" fill="#B07A4E" {...L} strokeWidth={7} />
          <rect x="30" y="420" width="260" height="340" fill="#C08A5E" {...L} />
          <rect x="30" y="800" width="260" height="380" fill="#C08A5E" {...L} />
          <circle cx="40" cy="820" r="14" fill="#E2B84A" {...L} strokeWidth={4} />
        </g>
        <rect x="720" y="320" width="200" height="44" rx="10" fill="#FFB3C7" {...L} strokeWidth={4} />
        <text x="820" y="351" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize="22" fill={INK}>
          KAK LONG
        </text>
        {/* frames */}
        <rect x="430" y="470" width="170" height="130" fill="#fff" {...L} />
        <circle cx="490" cy="525" r="22" fill="#F6C9A6" />
        <circle cx="545" cy="530" r="18" fill="#F6C9A6" />
        <rect x="455" y="640" width="120" height="150" fill="#fff" {...L} />
        <path d="M470 760 L515 700 L560 760 Z" fill="#8FCB6E" />
        {/* floor */}
        <rect x="0" y="1220" width="1080" height="700" fill="#9A6A44" />
        {Array.from({length: 7}, (_, i) => (
          <line key={i} x1="0" y1={1260 + i * 95} x2="1080" y2={1260 + i * 95} stroke="#7E5434" strokeWidth={5} />
        ))}
        <line x1="0" y1="1220" x2="1080" y2="1220" stroke={INK} strokeWidth={6} />
        {/* creak */}
        {creak &&
          [0, 1, 2].map((i) => (
            <path key={i} d={`M${500 + i * 40} ${1330 - i * 10} q10 -30 0 -60`} fill="none" stroke="#FFF3B0" strokeWidth={8} strokeLinecap="round" opacity={0.9} transform={`translate(${Math.sin(f * 2 + i) * 4} 0)`} />
          ))}
      </svg>
      {creak && (
        <div style={{position: 'absolute', left: 430, top: 1080, fontFamily: F_SANS, fontWeight: 900, fontSize: 80, color: '#FFE14A', WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', transform: `rotate(-8deg) scale(${pop(t, creakAt)})`}}>KRIIIK!</div>
      )}
      <AbsoluteFill style={{background: `rgba(20,20,60,${dark})`}} />
    </AbsoluteFill>
  );
};

/* ---------- laundry basket (front layer); child is whoever hides inside ---------- */
export const Basket: React.FC<{x: number; y: number; w?: number}> = ({x, y, w = 360}) => {
  const [, f] = useT();
  return (
    <svg width={w} height={w * 0.85} viewBox="0 0 360 300" style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
      {/* clothes peeking */}
      <path d={`M40 40 Q80 ${-10 + Math.sin(f * 0.2) * 4} 130 30 Q190 -20 240 30 Q290 0 320 40`} fill="#F59BB0" {...L} />
      <path d="M90 40 Q150 0 220 40" fill="#7C9CE0" {...L} />
      <path d="M20 40 L340 40 L310 290 L50 290 Z" fill="#E2C48A" {...L} strokeWidth={6} />
      {Array.from({length: 5}, (_, i) => (
        <line key={i} x1={40 + i * 2} y1={90 + i * 45} x2={320 - i * 2} y2={90 + i * 45} stroke="#B8955A" strokeWidth={6} />
      ))}
      {Array.from({length: 7}, (_, i) => (
        <line key={`v${i}`} x1={70 + i * 38} y1={45} x2={75 + i * 35} y2={285} stroke="#B8955A" strokeWidth={6} />
      ))}
    </svg>
  );
};

/* ---------- big "PLAN A/B/C" stamp ---------- */
export const PlanStamp: React.FC<{at: number; letter: string; color?: string; sub?: string}> = ({at, letter, color = RED, sub}) => {
  const [t] = useT();
  if (t < at) return null;
  const k = cl((t - at) / 0.25);
  const s = 2.2 - 1.2 * k;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${s}) rotate(-8deg)`, opacity: k}}>
      <div style={{border: `12px solid ${color}`, borderRadius: 30, padding: '10px 50px', background: 'rgba(255,255,255,0.92)', fontFamily: F_SANS, fontWeight: 900, fontSize: 130, color, letterSpacing: 6, lineHeight: 1, boxShadow: '0 14px 0 rgba(0,0,0,0.25)'}}>PLAN {letter}</div>
      {sub && <div style={{marginTop: 18, background: INK, color: '#fff', borderRadius: 18, padding: '8px 26px', fontFamily: F_SANS, fontWeight: 900, fontSize: 40}}>{sub}</div>}
    </div>
  );
};

/* ---------- mission file card ---------- */
export const MissionCard: React.FC<{at: number}> = ({at}) => {
  const [t] = useT();
  const s = pop(t, at, 0.3);
  return (
    <div style={{width: 640, background: '#F4E2B8', border: `8px solid ${INK}`, borderRadius: 20, padding: '26px 34px', transform: `scale(${s}) rotate(-4deg)`, boxShadow: '0 16px 0 rgba(0,0,0,0.25)', position: 'relative'}}>
      <div style={{position: 'absolute', right: 26, top: 20, border: `6px solid ${RED}`, color: RED, fontFamily: F_SANS, fontWeight: 900, fontSize: 30, padding: '2px 14px', borderRadius: 10, transform: 'rotate(10deg)'}}>RAHSIA</div>
      <div style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 40, color: NAVY}}>FAIL MISI #1</div>
      <div style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 52, color: INK, marginTop: 12, lineHeight: 1.1}}>Pinjam botol pink Kak Long</div>
      <div style={{fontFamily: F_SANS, fontWeight: 800, fontSize: 32, color: RED, marginTop: 10}}>✓ Tanpa Kak Long tahu</div>
    </div>
  );
};

/* ---------- bottle image helper (public/hana/hijau.png, merah.png) ---------- */
export const B3_ASP = 450 / 1320;
export const Bot: React.FC<{which: 'hijau' | 'merah'; h: number; glow?: boolean; tilt?: number; label?: string}> = ({which, h, glow, tilt = 0, label}) => {
  const [t, f] = useT();
  const w = h * B3_ASP;
  return (
    <div style={{position: 'relative', width: w, height: h, transform: `rotate(${tilt + Math.sin(t * 1.3 + (which === 'hijau' ? 1 : 0)) * 2}deg)`}}>
      {glow && <div style={{position: 'absolute', left: -w * 0.6, top: -h * 0.15, width: w * 2.2, height: h * 1.3, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,230,120,0.75) 0%, rgba(255,230,120,0) 65%)', transform: `scale(${1 + Math.sin(f * 0.15) * 0.06})`}} />}
      <Img src={staticFile(`hana/${which}.png`)} style={{position: 'relative', width: w, height: h, filter: 'drop-shadow(0 16px 14px rgba(0,0,0,0.25))'}} />
      {label && (
        <div style={{position: 'absolute', left: w * 0.12, top: h * 0.62, width: w * 0.76, background: '#FFF7D6', border: `4px solid ${INK}`, borderRadius: 10, textAlign: 'center', fontFamily: 'Kalam, cursive', fontWeight: 700, fontSize: h * 0.075, color: RED, transform: 'rotate(-6deg)'}}>{label}</div>
      )}
    </div>
  );
};

/* ---------- treasure sparkles + chain/lock over bottles ---------- */
export const Treasure: React.FC<{w?: number}> = ({w = 600}) => {
  const [, f] = useT();
  return (
    <svg width={w} height={w * 0.7} viewBox="0 0 600 420" style={{overflow: 'visible'}}>
      {Array.from({length: 9}, (_, i) => {
        const a = (i / 9) * Math.PI * 2 + f * 0.03;
        const r = 230 + Math.sin(f * 0.1 + i) * 14;
        return <path key={i} d="M0 -16 L5 -5 L16 0 L5 5 L0 16 L-5 5 L-16 0 L-5 -5 Z" fill="#FFD34A" stroke={INK} strokeWidth={2.5} transform={`translate(${300 + Math.cos(a) * r} ${210 + Math.sin(a) * r * 0.6}) scale(${1 + Math.sin(f * 0.3 + i) * 0.3})`} />;
      })}
    </svg>
  );
};

/* ---------- face mask + cucumbers (drawn in the Girl's 400×820 space; put inside the same box) ---------- */
export const MaskCucumber: React.FC<{w: number; dropAt?: number; maskAt?: number; cucAt?: number}> = ({w, dropAt = 999, maskAt = -99, cucAt = -99}) => {
  const [t] = useT();
  const d = cl((t - dropAt) / 0.5);
  const m = cl((t - maskAt) / 0.4);
  const c = pop(t, cucAt, 0.25);
  return (
    <svg width={w} height={w * 2.05} viewBox="0 0 400 820" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <ellipse cx={200} cy={180} rx={66} ry={74} fill="#B8E0B0" opacity={0.85 * m} />
      {[171, 229].map((x, i) => (
        <g key={x} transform={`translate(${x + (i ? 1 : -1) * d * 60} ${166 + d * 120}) rotate(${d * (i ? 120 : -120)}) scale(${c})`} opacity={1 - d * 0.2}>
          <circle r={26} fill="#5DBB63" stroke={INK} strokeWidth={4} />
          <circle r={19} fill="#DFF5C8" />
          {[0, 1, 2, 3, 4].map((k) => (
            <circle key={k} cx={Math.cos(k * 1.26) * 9} cy={Math.sin(k * 1.26) * 9} r={2.5} fill="#9CCB7A" />
          ))}
        </g>
      ))}
    </svg>
  );
};

/* ---------- scent waves + petals filling the room from a point ---------- */
export const ScentFill: React.FC<{t0: number; x: number; y: number}> = ({t0, x, y}) => {
  const [t, f] = useT();
  const k = cl((t - t0) / 2.5);
  if (t < t0) return null;
  return (
    <svg width="1080" height="1920" style={FULL}>
      <circle cx={x} cy={y} r={k * 1300} fill="rgba(255,182,210,0.18)" />
      {Array.from({length: 7}, (_, i) => {
        const r = ((f * 6 + i * 120) % 900) * k;
        return <path key={i} d={`M${x - r} ${y - r * 0.4} Q${x} ${y - r * 0.9} ${x + r} ${y - r * 0.4}`} fill="none" stroke="#F58AB4" strokeWidth={8} strokeLinecap="round" opacity={0.6 * (1 - r / 900)} strokeDasharray="30 22" />;
      })}
      {Array.from({length: 16}, (_, i) => {
        const a = (i / 16) * Math.PI * 2 + f * 0.01;
        const r = (120 + ((i * 97) % 600)) * k;
        return <ellipse key={`p${i}`} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r * 0.8} rx={14} ry={8} fill="#FF9EC0" stroke={INK} strokeWidth={2} transform={`rotate(${f * 3 + i * 40} ${x + Math.cos(a) * r} ${y + Math.sin(a) * r * 0.8})`} />;
      })}
    </svg>
  );
};

/* ---------- pH balance seesaw (no numbers) ---------- */
export const PhBalance: React.FC<{t0: number; w?: number}> = ({t0, w = 700}) => {
  const [t] = useT();
  const k = cl((t - t0) / 1.2);
  const tilt = (1 - k) * 18 * Math.cos((t - t0) * 6) * (1 - k);
  return (
    <svg width={w} height={w * 0.75} viewBox="0 0 700 520" style={{overflow: 'visible'}}>
      <path d="M350 300 L290 470 L410 470 Z" fill="#7C9CE0" {...L} strokeWidth={7} />
      <rect x="230" y="470" width="240" height="30" rx="10" fill="#5A6FA8" {...L} />
      <g transform={`rotate(${tilt} 350 300)`}>
        <rect x="40" y="285" width="620" height="30" rx="15" fill="#fff" {...L} strokeWidth={6} />
        <line x1="120" y1="300" x2="120" y2="180" stroke={INK} strokeWidth={6} />
        <line x1="580" y1="300" x2="580" y2="180" stroke={INK} strokeWidth={6} />
        <path d="M50 180 Q120 250 190 180 Z" fill="#FFB3C7" {...L} />
        <path d="M510 180 Q580 250 650 180 Z" fill="#B8E0B0" {...L} />
      </g>
      <circle cx="350" cy="300" r="22" fill="#FFD34A" {...L} />
      <rect x="270" y="90" width="160" height="90" rx="20" fill={k > 0.95 ? '#33B25B' : '#fff'} {...L} strokeWidth={6} />
      <text x="350" y="152" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize="52" fill={k > 0.95 ? '#fff' : INK}>
        pH
      </text>
    </svg>
  );
};

/* ---------- small refill bottle ---------- */
export const SmallBottle: React.FC<{size?: number}> = ({size = 120}) => (
  <svg width={size} height={size * 1.5} viewBox="0 0 100 150">
    <rect x="35" y="5" width="30" height="22" rx="5" fill="#B8C2CC" {...L} strokeWidth={4} />
    <rect x="15" y="25" width="70" height="118" rx="18" fill="#E9F6FF" {...L} strokeWidth={4} />
    <rect x="20" y="80" width="60" height="58" rx="12" fill="#FFD3E4" />
  </svg>
);
