// Style 3 art for the Alltou 2-in-1 Dual Head Shaver video: body-hair map, regrowth skin section,
// legs with growing hair (+ trimmer pass), invitation phone, wardrobe, tool pile, two trimmer heads
// (schematic), double-ring blades, RPM gauges, water splash, colour lineup, product hero.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_SANS, GREEN, INK, NAVY, RED} from './ui3';

const L = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const cl = (x: number) => Math.min(1, Math.max(0, x));
const easeO = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const back = (x: number) => {
  const k = cl(x);
  return 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
};
const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return [f / fps, f] as const;
};
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const FULL = {position: 'absolute' as const, left: 0, top: 0};
const SKIN = '#F6C9A6';
const HAIR = '#3A2A22';

/* ---------- product ---------- */
export const AT_ASP = 475 / 1638;
export const AT_COLORS: {file: string; name: string; hex: string}[] = [
  {file: 'alltou/c3.png', name: 'Pink', hex: '#F7B6C8'},
  {file: 'alltou/c4.png', name: 'Purple', hex: '#C9B2EE'},
  {file: 'alltou/c5.png', name: 'Biru', hex: '#A9DCEB'},
  {file: 'alltou/c2.png', name: 'Orange', hex: '#F59A3A'},
  {file: 'alltou/c1.png', name: 'Hitam', hex: '#2A2A2E'},
];
export const Clipper: React.FC<{h?: number; file?: string; from?: number; tilt?: number; spin?: boolean}> = ({h = 900, file = 'alltou/c3.png', from = -99, tilt = 0, spin = true}) => {
  const [t, f] = useT();
  const w = h * AT_ASP;
  const d = t - from;
  const sp = !spin ? 0 : d < 0 ? 90 : d < 0.8 ? 90 * Math.pow(1 - d / 0.8, 3) : 0;
  const ry = sp + Math.sin(t * 1.2) * 12;
  const sweep = ((f * 6) % 700) - 150;
  const src = staticFile(file);
  return (
    <div style={{width: w, height: h, perspective: 1600, transform: `translateY(${Math.sin(t * 2) * 10}px) rotate(${tilt}deg)`}}>
      <div style={{position: 'relative', width: w, height: h, transform: `rotateY(${ry}deg)`, filter: 'drop-shadow(0 30px 30px rgba(0,0,0,0.3))'}}>
        <Img src={src} style={{width: w, height: h}} />
        <div style={{position: 'absolute', inset: 0, WebkitMaskImage: `url(${src})`, WebkitMaskSize: '100% 100%', background: `linear-gradient(115deg, rgba(255,255,255,0) ${sweep / 7}%, rgba(255,255,255,0.55) ${sweep / 7 + 5}%, rgba(255,255,255,0) ${sweep / 7 + 10}%)`}} />
      </div>
    </div>
  );
};

/* ---------- dreamy sky ---------- */
export const DreamSky: React.FC<{a?: string; b?: string}> = ({a = '#BFD9FF', b = '#FDE3F0'}) => {
  const [, f] = useT();
  return (
    <AbsoluteFill style={{background: `linear-gradient(${a}, ${b})`}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        {Array.from({length: 7}, (_, i) => {
          const x = ((rnd(i) * 1400 + f * (0.4 + rnd(i + 3) * 0.5)) % 1500) - 200;
          const y = 160 + rnd(i + 9) * 1500;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${0.7 + rnd(i + 5)})`} opacity={0.85}>
              <ellipse cx={0} cy={0} rx={110} ry={40} fill="#fff" />
              <ellipse cx={-40} cy={-26} rx={60} ry={40} fill="#fff" />
              <ellipse cx={40} cy={-34} rx={70} ry={48} fill="#fff" />
            </g>
          );
        })}
        {Array.from({length: 18}, (_, i) => (
          <circle key={`s${i}`} cx={rnd(i + 30) * 1080} cy={rnd(i + 60) * 1900} r={4 + rnd(i) * 5} fill="#fff" opacity={0.3 + 0.7 * Math.abs(Math.sin(f * 0.05 + i))} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- body-hair map: neutral mannequin + zone pins ---------- */
export type Zone = 'misai' | 'janggut' | 'dada' | 'ketiak' | 'tangan' | 'kaki' | 'belakang' | 'bikini' | 'muka' | 'badan';
const ZP: Record<Zone, [number, number, 'L' | 'R']> = {
  muka: [200, 120, 'R'],
  misai: [200, 150, 'L'],
  janggut: [200, 178, 'R'],
  dada: [200, 280, 'L'],
  ketiak: [126, 260, 'L'],
  tangan: [78, 400, 'L'],
  badan: [200, 360, 'R'],
  belakang: [250, 330, 'R'],
  bikini: [200, 470, 'R'],
  kaki: [160, 640, 'L'],
};
export const BodyMap: React.FC<{pins: {z: Zone; at: number; label?: string; color?: string}[]; w?: number; scan?: number}> = ({pins, w = 620, scan}) => {
  const [t] = useT();
  const s = w / 400;
  return (
    <div style={{position: 'relative', width: w, height: 820 * s}}>
      <svg width={w} height={820 * s} viewBox="0 0 400 820" style={{overflow: 'visible'}}>
        <defs>
          <linearGradient id="mann" x1="0" x2="1">
            <stop offset="0" stopColor="#DDE6F5" />
            <stop offset="1" stopColor="#B9C8E6" />
          </linearGradient>
        </defs>
        <g fill="url(#mann)" stroke={INK} strokeWidth={5} strokeLinejoin="round">
          <ellipse cx={200} cy={130} rx={60} ry={72} />
          <rect x={182} y={196} width={36} height={30} />
          <path d="M120 236 Q200 210 280 236 L300 430 Q296 500 260 520 L140 520 Q104 500 100 430 Z" />
          <path d="M120 240 Q86 260 80 340 L66 470 L92 476 L112 350 Z" />
          <path d="M280 240 Q314 260 320 340 L334 470 L308 476 L288 350 Z" />
          <path d="M142 516 L196 516 L190 790 L150 790 Z" />
          <path d="M204 516 L258 516 L250 790 L210 790 Z" />
        </g>
        {scan !== undefined && t >= scan && (
          <rect x={40} y={60 + (((t - scan) * 260) % 760)} width={320} height={10} fill="#6FE3FF" opacity={0.7} />
        )}
        {pins.map((p, i) => {
          if (t < p.at) return null;
          const [x, y] = ZP[p.z];
          const k = back((t - p.at) / 0.3);
          const pulse = 1 + 0.25 * Math.abs(Math.sin((t - p.at) * 4));
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle r={22 * pulse} fill={p.color ?? RED} opacity={0.25} />
              <circle r={11 * k} fill={p.color ?? RED} stroke="#fff" strokeWidth={3} />
            </g>
          );
        })}
      </svg>
      {pins.map((p, i) => {
        if (t < p.at || !p.label) return null;
        const [x, y, side] = ZP[p.z];
        const k = back((t - p.at - 0.05) / 0.3);
        return (
          <div
            key={`l${i}`}
            style={{
              position: 'absolute',
              top: y * s - 30,
              left: side === 'L' ? undefined : x * s + 30,
              right: side === 'L' ? w - x * s + 30 : undefined,
              transform: `scale(${k})`,
              transformOrigin: side === 'L' ? '100% 50%' : '0% 50%',
              background: '#fff',
              border: `5px solid ${INK}`,
              borderRadius: 999,
              padding: '6px 22px',
              fontFamily: F_SANS,
              fontWeight: 900,
              fontSize: 36,
              color: INK,
              whiteSpace: 'nowrap',
            }}
          >
            {p.label}
          </div>
        );
      })}
    </div>
  );
};

/* ---------- skin cross-section: hair cut then regrowing ---------- */
export const Regrow: React.FC<{cutAt: number; w?: number; dayAt?: number}> = ({cutAt, w = 900, dayAt}) => {
  const [t] = useT();
  const grow = t < cutAt ? 1 : cl((t - cutAt - 0.6) / 4.5);
  const day = dayAt === undefined ? 0 : Math.min(3, Math.max(0, Math.floor((t - dayAt) / 1.3) + 1));
  return (
    <svg width={w} height={w * 0.8} viewBox="0 0 900 720" style={{overflow: 'visible'}}>
      <rect x={0} y={300} width={900} height={120} fill="#F6C9A6" stroke={INK} strokeWidth={6} />
      <rect x={0} y={420} width={900} height={300} fill="#F2B190" stroke={INK} strokeWidth={6} />
      {Array.from({length: 7}, (_, i) => {
        const x = 70 + i * 125;
        const hgt = 40 + grow * 230;
        return (
          <g key={i}>
            <ellipse cx={x} cy={560} rx={34} ry={46} fill="#E58C6B" stroke={INK} strokeWidth={4} />
            <path d={`M${x} 540 L${x} 300 L${x + 6 * grow} ${300 - hgt}`} fill="none" stroke={HAIR} strokeWidth={10} strokeLinecap="round" />
          </g>
        );
      })}
      {t >= cutAt && t < cutAt + 0.8 && <rect x={(t - cutAt) * 1300 - 200} y={220} width={200} height={60} rx={20} fill="#B8C2CC" stroke={INK} strokeWidth={5} />}
      {dayAt !== undefined && t >= dayAt && (
        <g transform="translate(700 120)">
          <rect x={-110} y={-70} width={220} height={140} rx={18} fill="#fff" stroke={INK} strokeWidth={6} />
          <rect x={-110} y={-70} width={220} height={44} rx={18} fill={RED} />
          <text x={0} y={50} textAnchor="middle" fontFamily={F_SANS} fontWeight={900} fontSize={58} fill={INK}>
            HARI {day}
          </text>
        </g>
      )}
    </svg>
  );
};

/* ---------- legs (knee down) with hair growing, optional trimmer pass ---------- */
export const Legs: React.FC<{grow?: [number, number]; growT?: [number, number]; shaveAt?: number; shaveDur?: number; clipper?: string; w?: number; razor?: boolean; bleedAt?: number}> = ({grow = [1, 1], growT = [0, 1], shaveAt, shaveDur = 2.4, clipper = 'alltou/c3.png', w = 760, razor, bleedAt}) => {
  const [t] = useT();
  const g = grow[0] + (grow[1] - grow[0]) * cl((t - growT[0]) / (growT[1] - growT[0]));
  const sx = shaveAt === undefined ? -1 : cl((t - shaveAt) / shaveDur); // 0..1 down the leg
  const legs = [
    [250, 'M190 0 L310 0 Q318 300 300 600 L300 760 L200 760 L202 600 Q178 300 190 0 Z'],
    [530, 'M470 0 L590 0 Q600 300 580 600 L580 760 L480 760 L482 600 Q460 300 470 0 Z'],
  ] as const;
  const shavedY = sx < 0 ? -1 : sx * 700;
  return (
    <div style={{position: 'relative', width: w, height: w * 1.15}}>
      <svg width={w} height={w * 1.15} viewBox="0 0 780 900" style={{overflow: 'visible'}}>
        {legs.map(([, d], i) => (
          <path key={i} d={d} fill={SKIN} stroke={INK} strokeWidth={6} />
        ))}
        {[0, 1].map((i) => (
          <g key={`f${i}`}>
            <path d={`M${i ? 478 : 198} 760 L${i ? 590 : 310} 760 L${i ? 640 : 360} 840 Q${i ? 600 : 320} 870 ${i ? 478 : 198} 860 Z`} fill="#F7B6C8" stroke={INK} strokeWidth={6} />
          </g>
        ))}
        {g > 0.02 &&
          Array.from({length: 60}, (_, i) => {
            const leg = i % 2;
            const y = 30 + rnd(i) * 660;
            if (shavedY >= 0 && y < shavedY) return null;
            const x0 = (leg ? 470 : 190) + 14 + rnd(i + 7) * 92;
            const len = (12 + rnd(i + 3) * 18) * g;
            const a = (rnd(i + 11) - 0.5) * 1.2 + (leg ? 0.3 : -0.3);
            return <line key={i} x1={x0} y1={y} x2={x0 + Math.sin(a) * len} y2={y + Math.cos(a) * len} stroke={HAIR} strokeWidth={3.5} strokeLinecap="round" />;
          })}
        {shavedY > 0 && shavedY < 700 &&
          Array.from({length: 6}, (_, i) => (
            <circle key={`p${i}`} cx={260 + (rnd(i + Math.floor(t * 10)) - 0.5) * 260} cy={shavedY + 40 + rnd(i * 3 + Math.floor(t * 10)) * 50} r={4} fill={HAIR} opacity={0.6} />
          ))}
      </svg>
      {bleedAt !== undefined && t > bleedAt && shaveAt !== undefined && (() => {
        const cy = cl((bleedAt - shaveAt) / shaveDur) * 700 + 20;
        const a = t - bleedAt;
        return (
          <svg width={w} height={w * 1.15} viewBox="0 0 780 900" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            <path d={`M215 ${cy} L${215 + 70 * cl(a / 0.15)} ${cy + 8}`} stroke="#C8102E" strokeWidth={7} strokeLinecap="round" />
            {[0, 1, 2].map((i) => {
              const d = cl((a - 0.15 - i * 0.25) / 1.2);
              if (d <= 0) return null;
              return <path key={i} d={`M${232 + i * 20} ${cy + 6} L${232 + i * 20} ${cy + 6 + d * (60 + i * 30)}`} stroke="#C8102E" strokeWidth={9 - i} strokeLinecap="round" />;
            })}
          </svg>
        );
      })()}
      {razor && shaveAt !== undefined && sx > 0 && sx < 1 && (
        <div style={{position: 'absolute', left: (w * 250) / 780 - 40 + Math.sin(t * 7) * 6, top: ((shavedY + 10) / 900) * w * 1.15 - 120, transform: 'rotate(150deg)'}}>
          <Razor size={200} />
        </div>
      )}
      {!razor && shaveAt !== undefined && sx > 0 && sx < 1 && (
        <div style={{position: 'absolute', left: w * 0.3 + Math.sin(t * 9) * 8, top: ((shavedY + 30) / 900) * w * 1.15 - 840, transform: 'rotate(180deg)', transformOrigin: '50% 100%'}}>
          <Img src={staticFile(clipper)} style={{width: 420 * AT_ASP, height: 420}} />
        </div>
      )}
    </div>
  );
};

/* ---------- phone invitation ---------- */
export const Invite: React.FC<{t0: number; w?: number}> = ({t0, w = 440}) => {
  const [t, f] = useT();
  const k = back((t - t0) / 0.35);
  const ring = t > t0 && t < t0 + 1.2 ? Math.sin(f * 1.6) * 5 : 0;
  return (
    <div style={{position: 'relative', width: w, height: w * 1.9, transform: `rotate(${ring}deg)`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 50, background: '#1E2235', border: `8px solid ${INK}`}} />
      <div style={{position: 'absolute', left: 22, top: 22, right: 22, bottom: 22, borderRadius: 34, background: 'linear-gradient(#FFE3EC,#FFF6E8)'}} />
      {t >= t0 && (
        <div style={{position: 'absolute', left: 40, right: 40, top: 140, transform: `scale(${k})`, background: '#fff', borderRadius: 26, border: `5px solid ${INK}`, padding: '22px 20px', textAlign: 'center', fontFamily: F_SANS}}>
          <svg width={110} height={80} viewBox="0 0 110 80"><rect x={4} y={4} width={102} height={72} rx={8} fill="#FF8FB3" stroke={INK} strokeWidth={5} /><path d="M6 8 L55 46 L104 8" fill="none" stroke={INK} strokeWidth={5} /><path d="M55 30 C48 20 36 26 44 36 L55 46 L66 36 C74 26 62 20 55 30 Z" fill={RED} /></svg>
          <div style={{fontWeight: 900, fontSize: 40, color: RED}}>JEMPUTAN</div>
          <div style={{fontWeight: 700, fontSize: 30, color: INK, marginTop: 8}}>Jom keluar malam ni!</div>
          <div style={{marginTop: 18, background: GREEN, color: '#fff', fontWeight: 900, fontSize: 32, borderRadius: 999, padding: '8px 0'}}>JOM!</div>
        </div>
      )}
    </div>
  );
};

/* ---------- wardrobe with dresses cycling ---------- */
export const Wardrobe: React.FC<{t0: number}> = ({t0}) => {
  const [t] = useT();
  const cols = ['#F7B6C8', '#9DB8F2', '#FFD45C', '#C9B2EE', '#7FD0A0'];
  const sel = Math.max(0, Math.floor((t - t0) / 0.7)) % cols.length;
  return (
    <svg width={760} height={760} viewBox="0 0 760 760" style={{overflow: 'visible'}}>
      <rect x={20} y={20} width={720} height={720} rx={20} fill="#C98A5A" {...L} strokeWidth={8} />
      <rect x={60} y={60} width={640} height={640} fill="#7A4B2A" {...L} />
      <line x1={70} y1={130} x2={690} y2={130} stroke="#B8C2CC" strokeWidth={14} />
      {cols.map((c, i) => {
        const x = 130 + i * 125;
        const on = i === sel;
        return (
          <g key={i} transform={`translate(${x} ${130 + (on ? -20 : 0)}) rotate(${Math.sin(t * 2 + i) * 3})`}>
            <path d="M0 0 L0 30" stroke="#B8C2CC" strokeWidth={6} />
            <path d="M-34 40 L34 40 L30 90 L60 380 L-60 380 L-30 90 Z" fill={c} {...L} strokeWidth={on ? 7 : 4} />
            {on && <path d="M-60 380 L60 380" stroke="#FFD84A" strokeWidth={10} />}
          </g>
        );
      })}
    </svg>
  );
};

/* ---------- pile of different grooming tools ---------- */
export type Tool = 'razor' | 'tweezer' | 'wax' | 'scissors' | 'trimmer' | 'cream';
export const ToolIcon: React.FC<{k: Tool; size?: number}> = ({k, size = 180}) => (
  <svg width={size} height={size} viewBox="-100 -100 200 200" style={{overflow: 'visible'}}>
    <circle r={92} fill="#fff" stroke={INK} strokeWidth={6} />
    {k === 'razor' && (
      <g transform="rotate(-35)">
        <rect x={-10} y={-20} width={20} height={100} rx={8} fill="#7C9CE0" {...L} />
        <rect x={-50} y={-50} width={100} height={34} rx={8} fill="#DDE2EA" {...L} />
        <line x1={-40} y1={-34} x2={40} y2={-34} stroke={INK} strokeWidth={3} />
      </g>
    )}
    {k === 'tweezer' && (
      <g transform="rotate(30)">
        <path d="M-6 -70 L-14 60 L-4 62 L0 -60 L4 62 L14 60 L6 -70 Z" fill="#B8C2CC" {...L} />
      </g>
    )}
    {k === 'wax' && (
      <g transform="rotate(-15)">
        <rect x={-70} y={-26} width={140} height={52} rx={8} fill="#FFD45C" {...L} />
        <rect x={20} y={-26} width={50} height={52} rx={8} fill="#fff" {...L} />
      </g>
    )}
    {k === 'scissors' && (
      <g>
        <circle cx={-26} cy={40} r={20} fill="none" stroke={RED} strokeWidth={10} />
        <circle cx={26} cy={40} r={20} fill="none" stroke={RED} strokeWidth={10} />
        <path d="M-14 24 L30 -70 M14 24 L-30 -70" stroke="#B8C2CC" strokeWidth={12} strokeLinecap="round" />
      </g>
    )}
    {k === 'trimmer' && (
      <g transform="rotate(20)">
        <rect x={-14} y={-60} width={28} height={130} rx={12} fill="#2B3350" {...L} />
        <rect x={-10} y={-74} width={20} height={16} fill="#DDE2EA" {...L} strokeWidth={3} />
      </g>
    )}
    {k === 'cream' && (
      <g transform="rotate(-10)">
        <rect x={-36} y={-50} width={72} height={110} rx={18} fill="#9DE0C0" {...L} />
        <rect x={-18} y={-74} width={36} height={26} rx={6} fill="#fff" {...L} />
      </g>
    )}
  </svg>
);

export const ToolStorm: React.FC<{t0: number; out?: number}> = ({t0, out}) => {
  const [t] = useT();
  const tools: Tool[] = ['razor', 'tweezer', 'wax', 'scissors', 'trimmer', 'cream'];
  return (
    <>
      {tools.map((k, i) => {
        const at = t0 + i * 0.3;
        if (t < at) return null;
        const a = (i / tools.length) * Math.PI * 2 - Math.PI / 2;
        const r = 330;
        let x = 540 + Math.cos(a + (t - at) * 0.3) * r - 90;
        let y = 760 + Math.sin(a + (t - at) * 0.3) * r * 0.9 - 90;
        let s = back((t - at) / 0.35);
        let o = 1;
        if (out !== undefined && t >= out) {
          const k2 = easeO((t - out - i * 0.06) / 0.5);
          x += Math.cos(a) * 900 * k2;
          y += Math.sin(a) * 900 * k2;
          o = 1 - k2;
          s *= 1 - 0.4 * k2;
        }
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, transform: `scale(${s}) rotate(${Math.sin(t * 2 + i) * 8}deg)`, opacity: o}}>
            <ToolIcon k={k} />
          </div>
        );
      })}
    </>
  );
};

/* ---------- trimmer heads (schematic illustrations) ---------- */
export const HeadIcon: React.FC<{k: 'body' | 'detail'; size?: number; color?: string}> = ({k, size = 360, color = '#F7B6C8'}) => {
  const [t] = useT();
  const vib = Math.sin(t * 90) * 1.5;
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 300 420" style={{overflow: 'visible'}}>
      <g transform={`translate(${vib} 0)`}>
        {k === 'body' ? (
          <g>
            <path d="M40 140 L260 140 L240 260 L60 260 Z" fill={color} {...L} strokeWidth={7} />
            <rect x={30} y={90} width={240} height={56} rx={10} fill="#DDE2EA" {...L} strokeWidth={6} />
            {Array.from({length: 14}, (_, i) => <rect key={i} x={40 + i * 16.5} y={50} width={10} height={48} rx={4} fill="#B8C2CC" stroke={INK} strokeWidth={3} />)}
          </g>
        ) : (
          <g>
            <path d="M110 140 L190 140 L184 260 L116 260 Z" fill={color} {...L} strokeWidth={7} />
            <rect x={100} y={96} width={100} height={50} rx={10} fill="#DDE2EA" {...L} strokeWidth={6} />
            {Array.from({length: 7}, (_, i) => <rect key={i} x={106 + i * 13} y={66} width={8} height={36} rx={3} fill="#B8C2CC" stroke={INK} strokeWidth={3} />)}
          </g>
        )}
        <rect x={k === 'body' ? 60 : 116} y={256} width={k === 'body' ? 180 : 68} height={150} rx={20} fill={color} {...L} strokeWidth={7} />
      </g>
    </svg>
  );
};

/* ---------- double ring + multi blades ---------- */
export const BladeTech: React.FC<{t0: number; size?: number}> = ({t0, size = 700}) => {
  const [t] = useT();
  const sp = Math.max(0, t - t0);
  return (
    <svg width={size} height={size} viewBox="-350 -350 700 700" style={{overflow: 'visible'}}>
      <circle r={330} fill="rgba(111,227,255,0.12)" />
      {[300, 220].map((r, i) => (
        <g key={r} transform={`rotate(${sp * (i ? -160 : 120)})`}>
          <circle r={r} fill="none" stroke={i ? '#6FE3FF' : '#B8C2CC'} strokeWidth={26} />
          <circle r={r} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="30 18" />
        </g>
      ))}
      <g transform={`rotate(${sp * 540})`}>
        {Array.from({length: 8}, (_, i) => (
          <path key={i} transform={`rotate(${i * 45})`} d="M0 -30 L26 -150 L-6 -150 Z" fill="#DDE2EA" stroke={INK} strokeWidth={4} />
        ))}
      </g>
      <circle r={46} fill={NAVY} stroke={INK} strokeWidth={5} />
    </svg>
  );
};

/* ---------- RPM comparison bars ---------- */
export const RpmBars: React.FC<{t0: number; t1: number; w?: number}> = ({t0, t1, w = 900}) => {
  const [t] = useT();
  const a = easeO((t - t0) / 1.4);
  const b = easeO((t - t1) / 1.4);
  const Row = ({label, v, max, k, color, sub}: {label: string; v: number; max: number; k: number; color: string; sub: string}) => (
    <div style={{marginBottom: 46}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F_SANS, fontWeight: 900, fontSize: 40, color: INK, marginBottom: 12}}>
        <span>{label}</span>
        <span style={{color}}>{Math.round(v * k).toLocaleString('en-US')} RPM</span>
      </div>
      <div style={{height: 70, borderRadius: 40, background: '#fff', border: `6px solid ${INK}`, overflow: 'hidden'}}>
        <div style={{height: '100%', width: `${(v / max) * 100 * k}%`, background: `repeating-linear-gradient(45deg, ${color} 0 26px, ${color}CC 26px 52px)`}} />
      </div>
      <div style={{fontFamily: F_SANS, fontWeight: 700, fontSize: 26, color: '#555', marginTop: 8}}>{sub}</div>
    </div>
  );
  return (
    <div style={{width: w}}>
      <Row label="ALLTOU" v={10000} max={10000} k={a} color="#E8467A" sub="sehingga" />
      {t >= t1 && <Row label="PENCUKUR LAIN" v={5400} max={10000} k={b} color="#8A93A8" sub="perbandingan dalam gambar produk" />}
    </div>
  );
};

/* ---------- water splash (IPX7) ---------- */
export const Splash: React.FC<{t0: number}> = ({t0}) => {
  const [t] = useT();
  if (t < t0) return null;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
      {Array.from({length: 28}, (_, i) => {
        const d = ((t - t0) * (0.6 + rnd(i) * 0.6) + rnd(i + 4)) % 1;
        const x = 300 + rnd(i + 8) * 480;
        return <path key={i} transform={`translate(${x} ${-40 + d * 2000}) scale(${0.8 + rnd(i + 2)})`} d="M0 -18 Q12 0 8 8 Q0 16 -8 8 Q-12 0 0 -18 Z" fill="#8FD3F4" stroke="#3E7CC4" strokeWidth={2.5} opacity={0.85} />;
      })}
      {Array.from({length: 10}, (_, i) => {
        const d = ((t - t0) * 0.5 + i / 10) % 1;
        return <circle key={`b${i}`} cx={420 + rnd(i + 20) * 240} cy={1500 - d * 900} r={8 + rnd(i) * 14} fill="none" stroke="#fff" strokeWidth={3} opacity={1 - d} />;
      })}
    </svg>
  );
};

/* ---------- glow rays ---------- */
export const Rays: React.FC<{color?: string; y?: number}> = ({color = 'rgba(255,255,255,0.3)', y = 820}) => {
  const [, f] = useT();
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
      <g transform={`translate(540 ${y}) rotate(${f * 0.3})`}>
        {Array.from({length: 18}, (_, i) => <path key={i} transform={`rotate(${i * 20})`} d="M0 0 L60 -1500 L-60 -1500 Z" fill={color} />)}
      </g>
    </svg>
  );
};

/* ---------- small "back hard to reach" figure ---------- */
export const BackReach: React.FC<{size?: number}> = ({size = 560}) => {
  const [t] = useT();
  const reach = Math.sin(t * 3) * 14;
  return (
    <svg width={size} height={size * 1.3} viewBox="0 0 400 520" style={{overflow: 'visible'}}>
      <path d="M110 170 Q200 140 290 170 L310 470 L90 470 Z" fill="#9DB8F2" {...L} />
      <ellipse cx={200} cy={100} rx={70} ry={78} fill="#7C9CE0" {...L} />
      <path d={`M110 180 Q60 240 ${120 + reach} ${300 + reach}`} fill="none" stroke={INK} strokeWidth={40} strokeLinecap="round" />
      <path d={`M110 180 Q60 240 ${120 + reach} ${300 + reach}`} fill="none" stroke="#9DB8F2" strokeWidth={30} strokeLinecap="round" />
      <circle cx={120 + reach} cy={300 + reach} r={20} fill={SKIN} {...L} />
      <g transform="translate(230 270)">
        <circle r={46} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="14 10" />
        <path d="M-18 -18 L18 18 M18 -18 L-18 18" stroke={RED} strokeWidth={9} strokeLinecap="round" />
      </g>
    </svg>
  );
};

/* ---------- bare razor (no badge) ---------- */
export const Razor: React.FC<{size?: number}> = ({size = 200}) => (
  <svg width={size} height={size} viewBox="-100 -100 200 200" style={{overflow: 'visible'}}>
    <rect x={-12} y={-20} width={24} height={110} rx={9} fill="#7C9CE0" {...L} />
    <rect x={-58} y={-56} width={116} height={40} rx={9} fill="#DDE2EA" {...L} />
    <line x1={-46} y1={-36} x2={46} y2={-36} stroke={INK} strokeWidth={3} />
  </svg>
);

/* razor that vanishes in a poof at `gone` */
export const VanishRazor: React.FC<{gone: number; size?: number; rot?: number; jig?: number}> = ({gone, size = 200, rot = 0, jig = 1}) => {
  const [t] = useT();
  const k = 1 - cl((t - gone) / 0.25);
  const p = cl((t - gone) / 0.6);
  return (
    <div style={{position: 'relative', width: size, height: size}}>
      {k > 0 && (
        <div style={{transform: `rotate(${rot + Math.sin(t * 12) * 10 * jig}deg) scale(${k})`, opacity: k}}>
          <Razor size={size} />
        </div>
      )}
      {p > 0 && p < 1 && (
        <svg width={size * 2} height={size * 2} viewBox="-100 -100 200 200" style={{position: 'absolute', left: -size / 2, top: -size / 2, overflow: 'visible'}}>
          <circle r={20 + p * 70} fill="none" stroke="#fff" strokeWidth={10 * (1 - p)} />
          {Array.from({length: 8}, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <path key={i} d="M0 -12 L4 -4 L12 0 L4 4 L0 12 L-4 4 L-12 0 L-4 -4 Z" fill="#FFD34A" stroke={INK} strokeWidth={2} transform={`translate(${Math.cos(a) * p * 90} ${Math.sin(a) * p * 90}) scale(${1 - p * 0.6})`} />;
          })}
        </svg>
      )}
    </div>
  );
};

/* mirror glare overlay */
export const Glare: React.FC = () => {
  const [t] = useT();
  const x = ((t * 120) % 1600) - 400;
  return (
    <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
      <path d={`M${x} 200 L${x + 90} 200 L${x - 260} 1100 L${x - 350} 1100 Z`} fill="#fff" opacity={0.25} />
      <path d={`M${x + 140} 200 L${x + 170} 200 L${x - 180} 1100 L${x - 210} 1100 Z`} fill="#fff" opacity={0.3} />
    </svg>
  );
};

/* light bulb idea */
export const Bulb: React.FC<{at: number; size?: number}> = ({at, size = 160}) => {
  const [t, f] = useT();
  const k = back((t - at) / 0.35);
  if (k <= 0) return null;
  const glow = 0.5 + Math.sin(f * 0.4) * 0.2;
  return (
    <svg width={size} height={size * 1.4} viewBox="-70 -80 140 200" style={{overflow: 'visible', transform: `scale(${k})`}}>
      <circle r={70} fill="#FFE680" opacity={glow} />
      {Array.from({length: 8}, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <line key={i} x1={Math.cos(a) * 62} y1={Math.sin(a) * 62} x2={Math.cos(a) * 82} y2={Math.sin(a) * 82} stroke={INK} strokeWidth={5} strokeLinecap="round" />;
      })}
      <path d="M-40 -10 A44 44 0 1 1 40 -10 Q30 20 22 40 L-22 40 Q-30 20 -40 -10 Z" fill="#FFD34A" {...L} />
      <rect x={-22} y={40} width={44} height={30} rx={6} fill="#B8BCC8" {...L} />
      <path d="M-10 30 L-10 0 L0 10 L10 0 L10 30" fill="none" stroke={INK} strokeWidth={4} />
    </svg>
  );
};

/* living-room sofa (front layer — characters stand behind it so they read as seated) */
export const Sofa: React.FC<{y: number}> = ({y}) => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
    <rect x={60} y={y} width={960} height={250} rx={40} fill="#E07A5F" {...L} />
    <rect x={20} y={y - 60} width={130} height={370} rx={50} fill="#C9644C" {...L} />
    <rect x={930} y={y - 60} width={130} height={370} rx={50} fill="#C9644C" {...L} />
    <line x1={540} y1={y + 20} x2={540} y2={y + 200} stroke={INK} strokeWidth={5} />
    <rect x={110} y={y + 300} width={40} height={60} fill="#5A3A28" {...L} />
    <rect x={930} y={y + 300} width={40} height={60} fill="#5A3A28" {...L} />
  </svg>
);
export const LivingRoom: React.FC = () => (
  <AbsoluteFill style={{background: 'repeating-linear-gradient(90deg, #F4E7D3 0 70px, #EEDDC4 70px 140px)'}}>
    <div style={{position: 'absolute', left: 140, top: 250, width: 300, height: 220, background: '#BFE3F2', border: `14px solid #8A5A36`, boxShadow: `0 0 0 5px ${INK}`}} />
    <div style={{position: 'absolute', left: 640, top: 290, width: 260, height: 180, background: '#F6B8CC', border: `10px solid #fff`, boxShadow: `0 0 0 5px ${INK}`}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1330, bottom: 0, background: '#B9845A', borderTop: `5px solid ${INK}`}} />
  </AbsoluteFill>
);

/* stress scribble above head */
export const Scribble: React.FC<{at: number; size?: number}> = ({at, size = 200}) => {
  const [t, f] = useT();
  const k = cl((t - at) / 0.3);
  if (k <= 0) return null;
  return (
    <svg width={size} height={size * 0.7} viewBox="0 0 200 140" style={{overflow: 'visible', transform: `rotate(${Math.sin(f * 0.8) * 6}deg)`}}>
      <path d="M20 70 C40 10 80 130 100 60 C120 0 160 120 180 60 C170 20 120 30 110 80 C90 130 50 40 40 90 C30 120 90 120 150 100" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeDasharray={900} strokeDashoffset={900 * (1 - k)} />
    </svg>
  );
};
