// Style 3 art for the acne video: face close-up on the user's 3D render with animated pimples / oil /
// dust / sweat, skin-pore cross-section (sebum + dead cells → clog → pimple → clear), reason title cards,
// phone scroll, germy hands, skin barrier, 6-action hexagon, routine week, tilting product.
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
const pop = (t: number, at: number, d = 0.18) => {
  const k = cl((t - at) / d);
  return k < 1 ? k * 1.25 - Math.max(0, k - 0.8) * 1.25 : 1;
};

/* ---------- face close-up of public/magnesium3/panik.png ---------- */
// face-space coordinates are pixels of the 965×1534 source; face centre ≈ (480, 410)
export const PIMPLES: [number, number][] = [
  [360, 440],
  [590, 435],
  [480, 278],
  [470, 522],
  [325, 395],
  [632, 372],
  [405, 495],
  [560, 497],
  [615, 470],
  [345, 470],
  [380, 512],
  [585, 515],
];
export const FaceZoom: React.FC<{
  k?: number; // zoom (source px → screen px)
  cx?: number; // screen point the face centre sits on
  cy?: number;
  pimples?: {at: number; n: number; gap?: number};
  swellAt?: number;
  oilAt?: number;
  dustAt?: number;
  sweatAt?: number;
  creamAt?: number;
  hands?: boolean;
}> = ({k = 2.4, cx = 540, cy = 760, pimples, swellAt, oilAt, dustAt, sweatAt, creamAt}) => {
  const [t, f] = useT();
  const X = (x: number) => cx + (x - 480) * k;
  const Y = (y: number) => cy + (y - 410) * k;
  const shake = Math.sin(f * 1.3) * 2;
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <Img src={staticFile('magnesium3/panik.png')} style={{position: 'absolute', left: X(0), top: Y(0), width: 965 * k, height: 1534 * k}} />
      {/* oil shine */}
      {oilAt !== undefined &&
        t > oilAt &&
        [
          [480, 300, 50],
          [480, 410, 30],
          [370, 440, 40],
          [590, 430, 40],
          [470, 520, 34],
        ].map(([x, y, r], i) => {
          const o = cl((t - oilAt - i * 0.12) / 0.3) * (0.55 + 0.45 * Math.sin(f * 0.25 + i));
          return <div key={i} style={{position: 'absolute', left: X(x) - r * k * 0.5, top: Y(y) - r * k * 0.25, width: r * k, height: r * k * 0.5, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,255,230,0.95), rgba(255,240,160,0) 70%)', opacity: o, transform: 'rotate(-20deg)'}} />;
        })}
      {oilAt !== undefined &&
        t > oilAt + 0.3 &&
        [0, 1, 2].map((i) => {
          const d = ((t - oilAt - 0.3 + i * 0.5) % 1.5) / 1.5;
          return <div key={`d${i}`} style={{position: 'absolute', left: X(400 + i * 80), top: Y(300 + i * 60) + d * 160, width: 26, height: 36, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: '#FFD86A', border: `4px solid ${INK}`, opacity: 1 - d}} />;
        })}
      {/* pimples */}
      {pimples &&
        PIMPLES.slice(0, pimples.n).map(([x, y], i) => {
          const at = pimples.at + i * (pimples.gap ?? 0.25);
          if (t < at) return null;
          const s = pop(t, at);
          const sw = swellAt !== undefined && t > swellAt ? 1 + cl((t - swellAt) / 0.8) * 0.6 + Math.sin(f * 0.4) * 0.08 : 1;
          const r = 15 * k * 0.6 * sw;
          return (
            <div key={i} style={{position: 'absolute', left: X(x) - r, top: Y(y) - r, width: r * 2, height: r * 2, transform: `scale(${s})`}}>
              {swellAt !== undefined && t > swellAt && <div style={{position: 'absolute', inset: -r * 0.8, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,60,60,0.55), rgba(255,60,60,0) 70%)'}} />}
              <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle at 40% 35%, #FFE0D0 0 18%, #F06A6A 30%, #D63A3A 75%)', border: `3px solid #A82828`}} />
            </div>
          );
        })}
      {/* dust */}
      {dustAt !== undefined &&
        t > dustAt &&
        Array.from({length: 26}, (_, i) => {
          const d = cl((t - dustAt - (i % 9) * 0.05) / 0.5);
          const sx = i % 2 ? -200 : 1280;
          const tx = X(330 + ((i * 53) % 300));
          const ty = Y(280 + ((i * 97) % 260));
          return <div key={i} style={{position: 'absolute', left: sx + (tx - sx) * d, top: ty - (1 - d) * 200, width: 14 + (i % 3) * 6, height: 14 + (i % 3) * 6, borderRadius: '50%', background: '#8A7A6A', opacity: 0.85}} />;
        })}
      {/* sweat drops */}
      {sweatAt !== undefined &&
        t > sweatAt &&
        [0, 1, 2, 3].map((i) => {
          const d = ((t - sweatAt + i * 0.4) % 1.6) / 1.6;
          return <div key={i} style={{position: 'absolute', left: X(340 + i * 90), top: Y(270) + d * 380, width: 30, height: 44, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: '#7FD0FF', border: `4px solid ${INK}`, opacity: 1 - d * 0.6}} />;
        })}
      {/* sunscreen smear */}
      {creamAt !== undefined && t > creamAt && (
        <>
          {[
            [380, 450],
            [580, 440],
            [480, 300],
          ].map(([x, y], i) => (
            <div key={i} style={{position: 'absolute', left: X(x) - 70, top: Y(y) - 26, width: 140 * cl((t - creamAt - i * 0.1) / 0.3), height: 52, borderRadius: 30, background: 'rgba(255,255,255,0.9)', border: '3px solid #D8DDE6'}} />
          ))}
        </>
      )}
    </AbsoluteFill>
  );
};

/* ---------- skin pore cross-section ---------- */
export const Pore: React.FC<{sebumAt?: number; cellsAt?: number; clogAt?: number; pimpleAt?: number; clearAt?: number; residueAt?: number}> = ({sebumAt = 999, cellsAt = 999, clogAt = 999, pimpleAt = 999, clearAt = 999, residueAt = 999}) => {
  const [t, f] = useT();
  const clear = cl((t - clearAt) / 1.2);
  const seb = cl((t - sebumAt) / 1.5) * (1 - clear);
  const cells = cl((t - cellsAt) / 1.2) * (1 - clear);
  const clog = cl((t - clogAt) / 0.4) * (1 - clear);
  const pim = cl((t - pimpleAt) / 0.8) * (1 - clear);
  const res = cl((t - residueAt) / 1.4) * (1 - clear);
  const bump = pim * 90;
  return (
    <svg width="1000" height="1000" viewBox="0 0 1000 1000" style={{transform: 'scale(1.25)', transformOrigin: '50% 35%', overflow: 'visible'}}>
      {/* layers */}
      <path d={`M0 300 L340 300 Q380 300 400 ${300 - bump * 0.2} Q500 ${300 - bump * 1.6} 600 ${300 - bump * 0.2} Q620 300 660 300 L1000 300 L1000 1000 L0 1000 Z`} fill="#F7C9A8" {...L} strokeWidth={7} />
      <path d="M0 360 L1000 360" stroke="#E8A888" strokeWidth={6} />
      <rect x="0" y="620" width="1000" height="380" fill="#F4E2C8" />
      <path d="M0 620 L1000 620" stroke="#E0C49E" strokeWidth={6} />
      {/* pore tube */}
      <path d="M430 300 Q420 500 450 700 L550 700 Q580 500 570 300 Z" fill="#FFE8D8" {...L} />
      {/* gland */}
      <ellipse cx="600" cy="680" rx="90" ry="60" fill="#FFD86A" {...L} />
      <text x="600" y="690" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize="26" fill={INK}>
        SEBUM
      </text>
      {/* hair */}
      <path d={`M500 690 Q${500 + Math.sin(f * 0.05) * 6} 400 ${510 + Math.sin(f * 0.05) * 20} 80`} fill="none" stroke="#3A2A20" strokeWidth={10} strokeLinecap="round" />
      {/* sebum filling */}
      {seb > 0 && <path d={`M452 700 L548 700 Q560 ${700 - seb * 380} 560 ${700 - seb * 380} L440 ${700 - seb * 380} Q440 ${700 - seb * 380} 452 700 Z`} fill="#FFD86A" opacity={0.9} />}
      {/* rising sebum droplets */}
      {seb > 0 &&
        seb < 1 &&
        [0, 1, 2].map((i) => {
          const d = ((f * 0.02 + i / 3) % 1);
          return <circle key={i} cx={480 + i * 20} cy={690 - d * 380} r="14" fill="#FFD86A" stroke={INK} strokeWidth={3} />;
        })}
      {/* residue (dust/sweat/sunscreen) */}
      {res > 0 &&
        Array.from({length: 12}, (_, i) => (
          <circle key={i} cx={450 + (i % 4) * 30} cy={-60 + res * (360 + Math.floor(i / 4) * 40)} r={14} fill={['#8A7A6A', '#7FD0FF', '#fff'][i % 3]} stroke={INK} strokeWidth={3} />
        ))}
      {/* dead skin cells */}
      {cells > 0 &&
        Array.from({length: 7}, (_, i) => (
          <rect key={i} x={440 + (i % 3) * 38} y={-40 + cells * (330 + Math.floor(i / 3) * 34)} width="40" height="22" rx="6" fill="#C8B8A8" stroke={INK} strokeWidth={3} transform={`rotate(${(i * 37) % 50 - 25} ${460 + (i % 3) * 38} ${cells * 330})`} />
        ))}
      {/* clog plug */}
      {clog > 0 && <ellipse cx="500" cy={300 - bump * 0.6} rx={70 * clog} ry={34 * clog} fill="#5A4A3A" {...L} />}
      {/* inflammation */}
      {pim > 0 && <ellipse cx="500" cy={460} rx={150 * pim} ry={180 * pim} fill={RED} opacity={0.35 + Math.sin(f * 0.3) * 0.1} />}
      {/* cleansing sparkles */}
      {clear > 0 &&
        clear < 1 &&
        Array.from({length: 8}, (_, i) => {
          const a = (i / 8) * Math.PI * 2 + f * 0.1;
          return <text key={i} x={500 + Math.cos(a) * 140} y={460 + Math.sin(a) * 180} fontSize="50" fill="#7FE0A0" stroke={INK} strokeWidth={2}>✦</text>;
        })}
    </svg>
  );
};

/* ---------- "SEBAB #n" title card ---------- */
export const ReasonTitle: React.FC<{n: number; text: string; color: string; at: number}> = ({n, text, color, at}) => {
  const [t, f] = useT();
  const s = pop(t, at, 0.25);
  const bar = cl((t - at - 0.25) / 0.3);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, ${color} 0%, #1F2033 130%)`}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
        <g transform={`translate(540 720) rotate(${f * 0.5})`}>
          {Array.from({length: 16}, (_, i) => (
            <path key={i} transform={`rotate(${i * 22.5})`} d="M0 0 L70 -1300 L-70 -1300 Z" fill="rgba(255,255,255,0.12)" />
          ))}
        </g>
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontFamily: F_SANS, fontWeight: 900, fontSize: 70, color: '#fff', WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', opacity: cl((t - at) / 0.2)}}>SEBAB</div>
      <div style={{position: 'absolute', left: 290, top: 420, width: 500, height: 500, borderRadius: '50%', background: '#fff', border: `14px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s}) rotate(${(1 - cl((t - at) / 0.3)) * -180}deg)`, boxShadow: '0 20px 0 rgba(0,0,0,0.25)'}}>
        <span style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 330, color, WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1}}>{n}</span>
      </div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 1010, display: 'flex', justifyContent: 'center', transform: `scaleX(${bar})`}}>
        <div style={{background: '#fff', border: `8px solid ${INK}`, borderRadius: 28, padding: '18px 36px', fontFamily: F_SANS, fontWeight: 900, fontSize: 62, color: INK, textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.25)'}}>{text}</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- five numbered cards, #5 glowing ---------- */
export const FiveCards: React.FC<{t0: number; hl: number}> = ({t0, hl}) => {
  const [t, f] = useT();
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'center'}}>
      {[1, 2, 3, 4, 5].map((n, i) => {
        const s = pop(t, t0 + i * 0.25);
        const on = n === 5 && t > hl;
        return (
          <div key={n} style={{width: 760, height: 150, borderRadius: 30, background: on ? '#FFD34A' : '#fff', border: `7px solid ${INK}`, display: 'flex', alignItems: 'center', gap: 30, padding: '0 30px', boxSizing: 'border-box', transform: `scale(${s * (on ? 1.06 + Math.sin(f * 0.3) * 0.02 : 1)})`, boxShadow: on ? '0 0 50px rgba(255,211,74,0.9)' : '0 8px 0 rgba(0,0,0,0.2)'}}>
            <div style={{width: 100, height: 100, borderRadius: '50%', background: on ? RED : NAVY, color: '#fff', fontFamily: F_SANS, fontWeight: 900, fontSize: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `5px solid ${INK}`}}>{n}</div>
            <div style={{flex: 1, height: 26, borderRadius: 13, background: on ? 'transparent' : '#DDE2EA'}} />
            {on && <div style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 90, color: INK, position: 'absolute', left: 330}}>???</div>}
          </div>
        );
      })}
    </div>
  );
};

/* ---------- hormone cues: period calendar / puberty / hormone wave ---------- */
export const HormoneCue: React.FC<{kind: 'haid' | 'baligh' | 'hormon'; size?: number}> = ({kind, size = 280}) => {
  const [, f] = useT();
  let g: React.ReactNode;
  if (kind === 'haid')
    g = (
      <g>
        <rect x="30" y="40" width="140" height="130" rx="14" fill="#fff" {...L} />
        <rect x="30" y="40" width="140" height="34" rx="10" fill={RED} {...L} />
        {Array.from({length: 9}, (_, i) => (
          <circle key={i} cx={58 + (i % 3) * 42} cy={98 + Math.floor(i / 3) * 26} r="8" fill={i === 4 ? RED : '#DDE2EA'} />
        ))}
        <circle cx="100" cy="124" r={20 + Math.sin(f * 0.3) * 3} fill="none" stroke={RED} strokeWidth={5} />
      </g>
    );
  else if (kind === 'baligh')
    g = (
      <g>
        <rect x="40" y="110" width="30" height="60" rx="6" fill="#7FB3FF" {...L} strokeWidth={4} />
        <rect x="85" y="80" width="30" height="90" rx="6" fill="#7FD6A0" {...L} strokeWidth={4} />
        <rect x="130" y="40" width="30" height="130" rx="6" fill="#FFB0C8" {...L} strokeWidth={4} />
        <path d="M40 90 L150 30" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <path d="M150 30 L130 30 M150 30 L146 50" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      </g>
    );
  else {
    const pts = Array.from({length: 30}, (_, i) => `${25 + i * 5},${105 + Math.sin(i * 0.5 + f * 0.15) * 40}`).join(' ');
    g = (
      <g>
        <polyline points={pts} fill="none" stroke="#B48CFF" strokeWidth={9} strokeLinecap="round" />
        <circle cx="100" cy="105" r="70" fill="none" stroke="rgba(180,140,255,0.3)" strokeWidth={4} />
      </g>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 200 200">
      <circle cx="100" cy="100" r="94" fill="#FFF4F7" {...L} strokeWidth={6} />
      {g}
    </svg>
  );
};

/* ---------- oil meter (droplet filling) ---------- */
export const OilMeter: React.FC<{t0: number; t1: number; size?: number}> = ({t0, t1, size = 360}) => {
  const [t, f] = useT();
  const lv = 0.2 + 0.8 * cl((t - t0) / (t1 - t0));
  return (
    <svg width={size} height={size * 1.3} viewBox="0 0 200 260">
      <defs>
        <clipPath id="oilc">
          <path d="M100 10 Q190 130 170 180 Q150 250 100 250 Q50 250 30 180 Q10 130 100 10 Z" />
        </clipPath>
      </defs>
      <path d="M100 10 Q190 130 170 180 Q150 250 100 250 Q50 250 30 180 Q10 130 100 10 Z" fill="#fff" />
      <g clipPath="url(#oilc)">
        <path d={`M0 ${250 - lv * 240} Q50 ${244 - lv * 240 + Math.sin(f * 0.2) * 6} 100 ${250 - lv * 240} T200 ${250 - lv * 240} L200 260 L0 260 Z`} fill="#FFC83D" />
      </g>
      <path d="M100 10 Q190 130 170 180 Q150 250 100 250 Q50 250 30 180 Q10 130 100 10 Z" fill="none" {...L} strokeWidth={7} />
      <text x="100" y="200" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize="40" fill={INK}>
        {Math.round(lv * 100)}%
      </text>
    </svg>
  );
};

/* ---------- phone with scrolling feed ---------- */
export const PhoneScroll: React.FC<{w?: number}> = ({w = 460}) => {
  const [, f] = useT();
  const off = (f * 9) % 300;
  return (
    <div style={{width: w, height: w * 1.9, borderRadius: 60, background: '#1E2235', border: `8px solid ${INK}`, padding: 22, boxSizing: 'border-box', boxShadow: '0 24px 30px rgba(0,0,0,0.3)'}}>
      <div style={{width: '100%', height: '100%', borderRadius: 40, background: '#fff', overflow: 'hidden', position: 'relative'}}>
        {Array.from({length: 6}, (_, i) => (
          <div key={i} style={{position: 'absolute', left: 20, right: 20, top: i * 300 - off, height: 270, borderRadius: 20, background: ['#FFD6E0', '#D6F0FF', '#E2FFD6', '#FFF1C6'][i % 4], border: `4px solid ${INK}`}}>
            <div style={{position: 'absolute', left: 20, top: 20, width: 60, height: 60, borderRadius: '50%', background: '#9AA6B2'}} />
            <div style={{position: 'absolute', left: 100, top: 34, width: 180, height: 20, borderRadius: 10, background: '#9AA6B2'}} />
            <div style={{position: 'absolute', left: 20, right: 20, top: 100, bottom: 20, borderRadius: 14, background: 'rgba(0,0,0,0.08)'}} />
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------- hand that touched many things (germs orbiting) ---------- */
export const GermHand: React.FC<{t0: number}> = ({t0}) => {
  const [t, f] = useT();
  const items = ['📱', '🚪', '💵', '⌨️', '🛒', '🚌'];
  const labels = ['Telefon', 'Pintu', 'Duit', 'Keyboard', 'Troli', 'Bas'];
  return (
    <svg width="1000" height="1000" viewBox="0 0 1000 1000">
      {/* hand */}
      <g transform={`translate(500 520) rotate(${Math.sin(f * 0.06) * 4})`}>
        <path d="M-110 220 L-120 -10 Q-122 -40 -96 -40 Q-70 -40 -70 -10 L-70 -110 Q-70 -140 -44 -140 Q-18 -140 -18 -110 L-18 -140 Q-18 -170 8 -170 Q34 -170 34 -140 L34 -110 Q34 -138 60 -138 Q86 -138 86 -110 L86 -60 Q86 -86 110 -86 Q134 -86 134 -56 L130 100 Q120 220 0 230 Z" fill="#F4C49A" {...L} strokeWidth={7} />
      </g>
      {/* touched things */}
      {labels.map((lb, i) => {
        const a = (i / labels.length) * Math.PI * 2 + f * 0.012;
        const s = pop(t, t0 + i * 0.25);
        const x = 500 + Math.cos(a) * 380;
        const y = 500 + Math.sin(a) * 380;
        return (
          <g key={lb} transform={`translate(${x} ${y}) scale(${s})`}>
            <circle r="78" fill="#fff" {...L} strokeWidth={6} />
            <text y="-4" textAnchor="middle" fontSize="60">{items[i]}</text>
            <text y="48" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize="22" fill={NAVY}>{lb}</text>
          </g>
        );
      })}
      {/* germs */}
      {Array.from({length: 14}, (_, i) => {
        const s = cl((t - t0 - 1 - i * 0.08) / 0.3);
        const x = 380 + ((i * 71) % 260);
        const y = 330 + ((i * 113) % 380);
        return (
          <g key={i} transform={`translate(${x + Math.sin(f * 0.2 + i) * 6} ${y}) scale(${s})`}>
            <circle r="20" fill="#7CD86A" stroke={INK} strokeWidth={3} />
            {Array.from({length: 6}, (_, k) => {
              const a = (k / 6) * Math.PI * 2;
              return <line key={k} x1={Math.cos(a) * 20} y1={Math.sin(a) * 20} x2={Math.cos(a) * 30} y2={Math.sin(a) * 30} stroke={INK} strokeWidth={3} />;
            })}
            <circle cx="-6" cy="-4" r="3" fill={INK} />
            <circle cx="6" cy="-4" r="3" fill={INK} />
          </g>
        );
      })}
    </svg>
  );
};

/* ---------- skin barrier brick wall with shield glow ---------- */
export const Barrier: React.FC<{t0: number}> = ({t0}) => {
  const [t, f] = useT();
  const g = cl((t - t0) / 0.6);
  return (
    <svg width="900" height="700" viewBox="0 0 900 700">
      {Array.from({length: 5}, (_, r) =>
        Array.from({length: 6}, (_, c) => {
          const x = 30 + c * 140 + (r % 2) * 70 - 70;
          const y = 330 + r * 70;
          const k = cl((t - t0 - (r * 6 + c) * 0.02) / 0.3);
          return <rect key={`${r}${c}`} x={x} y={y + (1 - k) * -300} width="130" height="60" rx="12" fill="#F7C9A8" {...L} opacity={k} />;
        }),
      )}
      <path d="M450 40 L620 100 L620 220 Q620 300 450 340 Q280 300 280 220 L280 100 Z" fill={GREEN} {...L} strokeWidth={8} opacity={g} transform={`scale(${0.8 + g * 0.2})`} style={{transformOrigin: '450px 200px'}} />
      <path d="M380 190 L430 240 L530 140" fill="none" stroke="#fff" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" opacity={g} />
      <circle cx="450" cy="200" r={170 + Math.sin(f * 0.2) * 10} fill="none" stroke="rgba(76,208,110,0.5)" strokeWidth={8} opacity={g} />
    </svg>
  );
};

/* ---------- six anti-acne actions hexagon ---------- */
export const SixActions: React.FC<{t0: number}> = ({t0}) => {
  const [t, f] = useT();
  const lab = ['Lawan jerawat', 'Kurang minyak', 'Tenangkan', 'Bersih pori', 'Skin barrier', 'Pudar parut'];
  return (
    <div style={{position: 'relative', width: 1000, height: 1000}}>
      <div style={{position: 'absolute', left: 350, top: 350, width: 300, height: 300, borderRadius: '50%', background: GREEN, border: `10px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 ${50 + Math.sin(f * 0.2) * 20}px rgba(76,208,110,0.8)`, transform: `scale(${pop(t, t0)})`}}>
        <span style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 220, color: '#fff', WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill'}}>6</span>
      </div>
      {lab.map((l, i) => {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
        const s = pop(t, t0 + 0.4 + i * 0.22);
        return (
          <div key={l} style={{position: 'absolute', left: 500 + Math.cos(a) * 370 - 140, top: 500 + Math.sin(a) * 370 - 85, width: 280, height: 170, borderRadius: 26, background: '#fff', border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: F_SANS, fontWeight: 900, fontSize: 40, lineHeight: 1.1, color: NAVY, transform: `scale(${s})`, boxShadow: '0 8px 0 rgba(0,0,0,0.18)'}}>
            ✓ {l}
          </div>
        );
      })}
    </div>
  );
};

/* ---------- routine week: 7 ticks ---------- */
export const RoutineWeek: React.FC<{t0: number}> = ({t0}) => {
  const [t] = useT();
  const d = ['I', 'S', 'R', 'K', 'J', 'S', 'A'];
  return (
    <div style={{display: 'flex', gap: 14, background: '#fff', border: `7px solid ${INK}`, borderRadius: 30, padding: 26}}>
      {d.map((x, i) => {
        const on = t > t0 + i * 0.3;
        return (
          <div key={i} style={{width: 100, height: 140, borderRadius: 20, background: on ? GREEN : '#EEF1F5', border: `5px solid ${INK}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: F_SANS, fontWeight: 900, color: on ? '#fff' : INK}}>
            <div style={{fontSize: 34}}>{x}</div>
            <div style={{fontSize: 50, transform: `scale(${on ? pop(t, t0 + i * 0.3) : 0})`}}>✓</div>
          </div>
        );
      })}
    </div>
  );
};

/* ---------- product tube with 3D tilt + light sweep ---------- */
export const ProductTilt: React.FC<{h?: number; from?: number}> = ({h = 1000, from = 0}) => {
  const [t, f] = useT();
  const w = h * (628 / 2043);
  const d = t - from;
  const spin = d < 0 ? 90 : d < 0.9 ? 90 * Math.pow(1 - d / 0.9, 3) : 0;
  const ry = spin + Math.sin(t * 1.2) * 16;
  const sweep = ((f * 6) % 600) - 150;
  return (
    <div style={{width: w, height: h, perspective: 1600, transform: `translateY(${Math.sin(t * 2) * 10}px)`}}>
      <div style={{position: 'relative', width: w, height: h, transform: `rotateY(${ry}deg) rotateZ(${Math.sin(t * 0.9) * 3}deg)`, filter: 'drop-shadow(0 30px 30px rgba(0,0,0,0.3))'}}>
        <Img src={staticFile('acne/produk.png')} style={{width: w, height: h}} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            WebkitMaskImage: `url(${staticFile('acne/produk.png')})`,
            WebkitMaskSize: '100% 100%',
            background: `linear-gradient(115deg, rgba(255,255,255,0) ${sweep / 6}%, rgba(255,255,255,0.75) ${sweep / 6 + 6}%, rgba(255,255,255,0) ${sweep / 6 + 12}%)`,
          }}
        />
      </div>
    </div>
  );
};

/* ---------- shopping mall backdrop ---------- */
export const Mall: React.FC = () => {
  const [, f] = useT();
  const shops = [
    ['#FF8FB1', 'FASHION'],
    ['#7FD0FF', 'BEAUTY'],
    ['#FFD45C', 'SALE'],
    ['#8BE08A', 'CAFE'],
  ];
  const off = (f * 3) % 520;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#F4F1EA, #E9E3D6)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
        {/* ceiling lights */}
        {Array.from({length: 6}, (_, i) => (
          <g key={i}>
            <rect x={i * 200 - off / 3} y={40} width={120} height={16} rx={8} fill="#FFF6C8" stroke={INK} strokeWidth={3} />
          </g>
        ))}
        {/* shopfronts */}
        {Array.from({length: 4}, (_, i) => {
          const x = i * 520 - off;
          const [c, n] = shops[i % 4];
          return (
            <g key={i}>
              <rect x={x + 20} y={200} width={480} height={1000} fill="#FFFFFF" {...L} />
              <rect x={x + 20} y={200} width={480} height={120} fill={c} {...L} />
              <text x={x + 260} y={282} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize="56" fill="#fff" stroke={INK} strokeWidth={3}>
                {n}
              </text>
              <rect x={x + 60} y={380} width={400} height={700} fill="#CDEBF7" {...L} />
              <path d={`M${x + 90} 420 L${x + 200} 420 L${x + 150} 700 Z`} fill="rgba(255,255,255,0.6)" />
              {[0, 1, 2].map((k) => (
                <g key={k}>
                  <rect x={x + 100 + k * 120} y={820} width={80} height={180} rx={14} fill={c} {...L} strokeWidth={4} />
                  <circle cx={x + 140 + k * 120} cy={790} r={30} fill={SKIN_C} {...L} strokeWidth={4} />
                </g>
              ))}
            </g>
          );
        })}
        {/* floor */}
        <rect x="0" y="1180" width="1080" height="740" fill="#D8CFBE" />
        {Array.from({length: 8}, (_, i) => (
          <line key={i} x1={(i * 180 - off) % 1440} y1={1180} x2={(i * 180 - off) % 1440 - 300} y2={1920} stroke="rgba(0,0,0,0.08)" strokeWidth={4} />
        ))}
        <line x1="0" y1="1180" x2="1080" y2="1180" stroke={INK} strokeWidth={5} />
        {/* plant */}
        <rect x="900" y="1060" width="120" height="130" fill="#C27C4A" {...L} />
        <path d="M960 1060 Q900 900 930 820 Q970 920 960 1060 Q1000 900 1050 860 Q1020 980 960 1060" fill="#5DBB63" {...L} />
      </svg>
    </AbsoluteFill>
  );
};
const SKIN_C = '#E9B38E';

/* ---------- particles flying onto a point (dust / sweat / oil / sunscreen) ---------- */
export const Hits: React.FC<{x: number; y: number; items: {at: number; kind: 'dust' | 'sweat' | 'oil' | 'cream'}[]; r?: number}> = ({x, y, items, r = 120}) => {
  const [t] = useT();
  return (
    <>
      {items.map(({at, kind}, j) =>
        t < at
          ? null
          : Array.from({length: 9}, (_, i) => {
              const d = cl((t - at - i * 0.03) / 0.45);
              const a = (i / 9) * Math.PI * 2 + j;
              const sx = x + Math.cos(a) * 700;
              const sy = y + Math.sin(a) * 700;
              const tx = x + Math.cos(a * 3 + j) * r * 0.6 * ((i % 3) / 3 + 0.3);
              const ty = y + Math.sin(a * 2 + j) * r * 0.7 * ((i % 3) / 3 + 0.3);
              const c = {dust: '#8A7A6A', sweat: '#7FD0FF', oil: '#FFD86A', cream: '#FFFFFF'}[kind];
              const s = kind === 'cream' ? 34 : kind === 'dust' ? 18 : 24;
              return <div key={`${j}-${i}`} style={{position: 'absolute', left: sx + (tx - sx) * d - s / 2, top: sy + (ty - sy) * d - s / 2, width: s, height: kind === 'cream' ? s * 0.6 : s, borderRadius: kind === 'sweat' || kind === 'oil' ? '50% 50% 50% 50% / 60% 60% 40% 40%' : '50%', background: c, border: `3px solid ${INK}`, opacity: 0.95}} />;
            }),
      )}
    </>
  );
};

/* ---------- round magnifier with a pore cross-section inside ---------- */
export const Magnifier: React.FC<{size?: number; children: React.ReactNode}> = ({size = 460, children}) => (
  <div style={{position: 'relative', width: size, height: size}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', background: '#fff', border: `12px solid ${INK}`, boxShadow: '0 14px 0 rgba(0,0,0,0.2)'}}>
      <div style={{position: 'absolute', left: (size - 1000 * (size / 900)) / 2, top: -size * 0.12, transform: `scale(${size / 900})`, transformOrigin: '0 0'}}>{children}</div>
    </div>
    <div style={{position: 'absolute', left: size * 0.8, top: size * 0.82, width: size * 0.16, height: size * 0.42, background: INK, borderRadius: 20, transform: 'rotate(-40deg)', transformOrigin: '50% 0'}} />
  </div>
);

/* ---------- face-wash bottle with a big red X ---------- */
export const NoWash: React.FC<{size?: number}> = ({size = 260}) => (
  <svg width={size} height={size} viewBox="0 0 200 200">
    <rect x="70" y="20" width="60" height="26" rx="6" fill="#7FD0FF" {...L} />
    <rect x="50" y="44" width="100" height="140" rx="26" fill="#fff" {...L} />
    <text x="100" y="120" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize="26" fill={NAVY}>
      FACE
    </text>
    <text x="100" y="148" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize="26" fill={NAVY}>
      WASH
    </text>
    <path d="M20 20 L180 180 M180 20 L20 180" stroke={RED} strokeWidth={22} strokeLinecap="round" />
  </svg>
);

/* ---------- hot water bottle ---------- */
export const HotBottle: React.FC<{size?: number}> = ({size = 220}) => {
  const [, f] = useT();
  return (
    <svg width={size} height={size} viewBox="0 0 200 200">
      <rect x="80" y="10" width="40" height="30" rx="6" fill="#B8C2CC" {...L} />
      <rect x="30" y="36" width="140" height="150" rx="40" fill="#FF8FB1" {...L} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${70 + i * 30} 0 Q${60 + i * 30 + Math.sin(f * 0.2 + i) * 8} -20 ${70 + i * 30} -40`} fill="none" stroke="#fff" strokeWidth={6} opacity={0.8} transform="translate(0 60)" />
      ))}
      <path d="M100 90 Q100 70 120 74 Q140 80 100 130 Q60 80 80 74 Q100 70 100 90 Z" fill="#fff" />
    </svg>
  );
};

/* ---------- digital clock 3:00 AM ---------- */
export const NightClock: React.FC<{text?: string}> = ({text = '3:00'}) => {
  const [, f] = useT();
  return (
    <div style={{background: '#1E2235', border: `8px solid ${INK}`, borderRadius: 26, padding: '10px 30px', fontFamily: F_SANS, fontWeight: 900, fontSize: 110, color: '#FF5446', textShadow: '0 0 24px rgba(255,84,70,0.8)', fontVariantNumeric: 'tabular-nums', display: 'flex', alignItems: 'baseline', gap: 14}}>
      <span style={{opacity: f % 30 < 15 ? 1 : 0.7}}>{text}</span>
      <span style={{fontSize: 44}}>AM</span>
    </div>
  );
};

/* ---------- dining table front with bowl ---------- */
export const DiningTable: React.FC = () => {
  const [, f] = useT();
  return (
    <svg width="1080" height="700" viewBox="0 0 1080 700">
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${640 + i * 40} 150 Q${620 + i * 40 + Math.sin(f * 0.15 + i) * 14} 90 ${640 + i * 40} 30`} fill="none" stroke="#fff" strokeWidth={8} opacity={0.7} strokeLinecap="round" />
      ))}
      <path d="M560 170 L820 170 Q800 290 690 290 Q580 290 560 170 Z" fill="#7FD0FF" {...L} />
      <ellipse cx="690" cy="170" rx="130" ry="26" fill="#FFF1C6" {...L} />
      <circle cx="660" cy="166" r="14" fill="#E8463A" />
      <circle cx="720" cy="172" r="12" fill="#5DBB63" />
      <rect x="0" y="280" width="1080" height="60" fill="#C27C4A" {...L} />
      <rect x="0" y="340" width="1080" height="360" fill="#A8693E" />
    </svg>
  );
};
