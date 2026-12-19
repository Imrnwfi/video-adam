// Style 3 art for the DENGENIO Adaptogens Drink Mix video: product hero (pouch / sachet) with light sweep,
// pour-and-stir glass, raspberry-lemonade glass, 20-sachet fan, work-message phone, reading-loop paper,
// "bukan ubat" crossed pills. Backdrops are full rooms (ui3 Room / art-acne5 rooms), never plain fills.
import React from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_SANS, GREEN, INK, NAVY, RED} from './ui3';

const L = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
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

export const POUCH_ASP = 870 / 1144; // w/h
export const SACHET_ASP = 409 / 1505;

/* ---------- product image with spin-in, float and light sweep ---------- */
export const Prod: React.FC<{file?: 'pouch' | 'sachet' | 'sachets'; h: number; from?: number; tilt?: number}> = ({file = 'pouch', h, from = -99, tilt = 0}) => {
  const [t, f] = useT();
  const asp = file === 'pouch' ? POUCH_ASP : file === 'sachet' ? SACHET_ASP : 803 / 1505;
  const w = h * asp;
  const d = t - from;
  const spin = d < 0 ? 90 : d < 0.8 ? 90 * Math.pow(1 - d / 0.8, 3) : 0;
  const sweep = ((f * 6) % 600) - 150;
  const src = staticFile(`dengenio/${file}.png`);
  if (d < 0) return null;
  return (
    <div style={{width: w, height: h, perspective: 1600, transform: `translateY(${Math.sin(t * 2) * 10}px)`}}>
      <div style={{position: 'relative', width: w, height: h, transform: `rotateY(${spin + Math.sin(t * 1.1) * 10}deg) rotateZ(${tilt + Math.sin(t * 0.9) * 2.5}deg)`, filter: 'drop-shadow(0 30px 30px rgba(0,0,0,0.3))'}}>
        <Img src={src} style={{width: w, height: h}} />
        <div style={{position: 'absolute', inset: 0, WebkitMaskImage: `url(${src})`, WebkitMaskSize: '100% 100%', background: `linear-gradient(115deg, rgba(255,255,255,0) ${sweep / 6}%, rgba(255,255,255,0.6) ${sweep / 6 + 6}%, rgba(255,255,255,0) ${sweep / 6 + 12}%)`}} />
      </div>
    </div>
  );
};

/* ---------- glass of water: sachet pours (from t0), then spoon stirs, water turns pink ---------- */
export const PourGlass: React.FC<{t0: number; size?: number}> = ({t0, size = 520}) => {
  const [t, f] = useT();
  const pour = cl((t - t0) / 1.6);
  const pink = cl((t - t0 - 0.8) / 1.8);
  const stir = t > t0 + 1.6;
  const water = `rgb(${Math.round(200 + pink * 45)},${Math.round(232 - pink * 120)},${Math.round(250 - pink * 110)})`;
  return (
    <div style={{position: 'relative', width: size, height: size * 1.5}}>
      {/* sachet tipping in */}
      {pour < 1 && (
        <div style={{position: 'absolute', left: size * 0.55, top: -size * 0.45, transform: `rotate(${-100 + (1 - pour) * 40}deg)`, transformOrigin: '50% 90%'}}>
          <Img src={staticFile('dengenio/sachet.png')} style={{width: size * 0.16, height: (size * 0.16) / SACHET_ASP}} />
        </div>
      )}
      <svg width={size} height={size * 1.5} viewBox="0 0 400 600" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {/* powder stream */}
        {t > t0 && pour < 1 &&
          Array.from({length: 14}, (_, i) => {
            const d = ((f * 0.06 + i / 14) % 1);
            return <circle key={i} cx={210 + Math.sin(i * 3) * 8} cy={40 + d * 260} r={5} fill="#F28AA8" />;
          })}
        {/* glass */}
        <path d="M70 120 L330 120 L300 560 Q298 580 278 580 L122 580 Q102 580 100 560 Z" fill="rgba(220,240,255,0.55)" {...L} strokeWidth={7} />
        <path d={`M86 230 L314 230 L300 560 Q298 576 278 576 L122 576 Q102 576 100 560 Z`} fill={water} opacity={0.9} />
        <path d={`M86 230 Q200 ${222 + Math.sin(f * 0.3) * 6} 314 230`} fill="none" stroke="#fff" strokeWidth={6} opacity={0.8} />
        {/* swirl */}
        {stir &&
          [0, 1, 2].map((i) => (
            <ellipse key={i} cx={200} cy={300 + i * 80} rx={70 - i * 10} ry={14} fill="none" stroke="#fff" strokeWidth={5} opacity={0.5} strokeDasharray="60 40" strokeDashoffset={-f * 8 + i * 30} />
          ))}
        {/* spoon */}
        {stir && (
          <g transform={`translate(${200 + Math.sin(f * 0.5) * 50} 0) rotate(${Math.sin(f * 0.5) * 8} 0 300)`}>
            <rect x={-8} y={20} width={16} height={380} rx={8} fill="#C8CED6" {...L} strokeWidth={4} />
            <ellipse cx={0} cy={410} rx={26} ry={16} fill="#C8CED6" {...L} strokeWidth={4} />
          </g>
        )}
        <path d="M110 150 L98 520" stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={0.6} />
      </svg>
    </div>
  );
};

/* ---------- raspberry lemonade glass with fruit + bubbles ---------- */
export const LemonadeGlass: React.FC<{size?: number}> = ({size = 460}) => {
  const [, f] = useT();
  return (
    <svg width={size} height={size * 1.5} viewBox="0 0 400 600" style={{overflow: 'visible'}}>
      {/* straw */}
      <path d="M250 40 L220 420" stroke="#E8467A" strokeWidth={18} strokeLinecap="round" />
      <path d="M250 40 L220 420" stroke="#fff" strokeWidth={6} strokeDasharray="20 20" strokeLinecap="round" />
      <path d="M70 120 L330 120 L300 560 Q298 580 278 580 L122 580 Q102 580 100 560 Z" fill="rgba(220,240,255,0.5)" {...L} strokeWidth={7} />
      <path d="M84 170 L316 170 L300 560 Q298 576 278 576 L122 576 Q102 576 100 560 Z" fill="#F7779A" opacity={0.92} />
      {/* bubbles */}
      {Array.from({length: 10}, (_, i) => {
        const d = ((f * 0.012 + i / 10) % 1);
        return <circle key={i} cx={120 + ((i * 53) % 170)} cy={560 - d * 380} r={5 + (i % 3) * 3} fill="#fff" opacity={0.6 * (1 - d)} />;
      })}
      {/* lemon slice */}
      <g transform={`translate(150 ${250 + Math.sin(f * 0.08) * 8}) rotate(${f * 0.6})`}>
        <circle r={48} fill="#FFE25A" {...L} strokeWidth={5} />
        <circle r={38} fill="#FFF3A0" />
        {Array.from({length: 8}, (_, i) => (
          <line key={i} x1={0} y1={0} x2={Math.cos((i / 8) * Math.PI * 2) * 36} y2={Math.sin((i / 8) * Math.PI * 2) * 36} stroke="#FFE25A" strokeWidth={4} />
        ))}
      </g>
      {/* raspberries */}
      {[
        [250, 330],
        [200, 430],
        [270, 480],
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y + Math.sin(f * 0.07 + i) * 8})`}>
          {Array.from({length: 7}, (_, k) => (
            <circle key={k} cx={Math.cos(k) * 12} cy={Math.sin(k) * 14} r={10} fill="#D6265A" stroke={INK} strokeWidth={2.5} />
          ))}
        </g>
      ))}
      {/* rim garnish */}
      <path d="M300 120 Q340 80 360 120 Q340 140 300 120 Z" fill="#FFE25A" {...L} strokeWidth={4} />
    </svg>
  );
};

/* ---------- 20 sachets fanning out of the pouch, counting up ---------- */
export const SachetFan: React.FC<{t0: number; n?: number}> = ({t0, n = 20}) => {
  const [t] = useT();
  const shown = Math.floor(cl((t - t0) / 1.4) * n);
  return (
    <div style={{position: 'relative', width: 1000, height: 900}}>
      {Array.from({length: n}, (_, i) => {
        if (i >= shown) return null;
        const a = -70 + (i / (n - 1)) * 140;
        return (
          <div key={i} style={{position: 'absolute', left: 500 - 45, top: 520, transform: `rotate(${a}deg) translateY(-330px)`, transformOrigin: '45px 330px'}}>
            <Img src={staticFile('dengenio/sachet.png')} style={{width: 90, height: 90 / SACHET_ASP}} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 500 - 120, top: 600, width: 240, height: 240, borderRadius: '50%', background: '#fff', border: `10px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', boxShadow: '0 12px 0 rgba(0,0,0,0.2)'}}>
        <span style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 110, color: '#E8467A', lineHeight: 1, WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill'}}>{shown}</span>
        <span style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 30, color: NAVY}}>SACHET</span>
      </div>
    </div>
  );
};

/* ---------- phone with a work message popping in ---------- */
export const PhoneMsg: React.FC<{t0: number; w?: number}> = ({t0, w = 380}) => {
  const [t, f] = useT();
  const k = pop(t, t0, 0.3);
  const buzz = t > t0 && t < t0 + 1 ? Math.sin(f * 2) * 6 : 0;
  return (
    <div style={{position: 'relative', width: w, height: w * 1.9, transform: `rotate(${buzz}deg)`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 50, background: '#1E2235', border: `8px solid ${INK}`}} />
      <div style={{position: 'absolute', left: 20, top: 20, right: 20, bottom: 20, borderRadius: 34, background: 'linear-gradient(#C9D8F2,#EAF0FA)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: F_SANS, fontWeight: 900, fontSize: w * 0.2, color: '#fff', WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill'}}>10:42</div>
      <div style={{position: 'absolute', left: 34, right: 34, top: w * 0.75, transform: `scale(${k})`, transformOrigin: '50% 0', background: '#fff', border: `5px solid ${INK}`, borderRadius: 22, padding: 14, boxShadow: '0 8px 0 rgba(0,0,0,0.18)'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
          <div style={{width: 40, height: 40, borderRadius: 10, background: GREEN, border: `3px solid ${INK}`}} />
          <div style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 24, color: INK}}>BOS</div>
        </div>
        <div style={{fontFamily: F_SANS, fontWeight: 700, fontSize: 26, color: INK, marginTop: 8}}>Boleh call kejap? Ada hal sikit…</div>
      </div>
    </div>
  );
};

/* ---------- paper being read again and again (scan line + loop counter) ---------- */
export const ReadLoop: React.FC<{t0: number; w?: number}> = ({t0, w = 560}) => {
  const [t] = useT();
  const d = Math.max(0, t - t0);
  const loop = Math.floor(d / 1.2);
  const y = ((d % 1.2) / 1.2) * 0.75;
  return (
    <div style={{position: 'relative', width: w, height: w * 1.25, background: '#fff', border: `7px solid ${INK}`, borderRadius: 16, boxShadow: '0 14px 0 rgba(0,0,0,0.18)', transform: 'rotate(-3deg)'}}>
      {Array.from({length: 11}, (_, i) => (
        <div key={i} style={{position: 'absolute', left: 40, right: i % 3 === 2 ? 160 : 40, top: 60 + i * 58, height: 18, borderRadius: 9, background: '#C9D0DA'}} />
      ))}
      {t > t0 && <div style={{position: 'absolute', left: 20, right: 20, top: 40 + y * w * 1.25, height: 40, borderRadius: 10, background: 'rgba(255,211,74,0.5)'}} />}
      {loop > 0 && (
        <div style={{position: 'absolute', right: -40, top: -40, width: 130, height: 130, borderRadius: '50%', background: RED, border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F_SANS, fontWeight: 900, fontSize: 56, color: '#fff', transform: 'rotate(8deg)'}}>×{loop + 1}</div>
      )}
    </div>
  );
};

/* ---------- crossed-out tag ("bukan ubat untuk …") ---------- */
export const CrossTag: React.FC<{text: string; at: number}> = ({text, at}) => {
  const [t] = useT();
  const k = cl((t - at - 0.25) / 0.25);
  return (
    <div style={{position: 'relative', display: 'inline-block', background: '#fff', border: `6px solid ${INK}`, borderRadius: 999, padding: '10px 30px', fontFamily: F_SANS, fontWeight: 900, fontSize: 46, color: INK, boxShadow: '0 8px 0 rgba(0,0,0,0.18)'}}>
      {text}
      <div style={{position: 'absolute', left: 10, right: 10, top: '46%', height: 10, background: RED, borderRadius: 5, transform: `scaleX(${k}) rotate(-4deg)`, transformOrigin: '0 50%'}} />
    </div>
  );
};

/* ---------- ingredient row: icon chip + role line ---------- */
export const IngRow: React.FC<{name: string; role: string; color: string; amt?: string}> = ({name, role, color, amt}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 20, width: 900, background: '#fff', border: `6px solid ${INK}`, borderRadius: 30, padding: '14px 24px', boxSizing: 'border-box', boxShadow: '0 10px 0 rgba(0,0,0,0.18)'}}>
    <div style={{width: 90, height: 90, flex: '0 0 90px', borderRadius: '50%', background: color, border: `5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <svg width="54" height="54" viewBox="-30 -30 60 60">
        <path d="M-16 16 Q-20 -20 20 -20 Q20 20 -16 16 Z M-16 16 L10 -10" fill="#fff" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      </svg>
    </div>
    <div style={{flex: 1}}>
      <div style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 42, color: INK, lineHeight: 1.05}}>{name}</div>
      <div style={{fontFamily: F_SANS, fontWeight: 700, fontSize: 28, color: NAVY, lineHeight: 1.15}}>{role}</div>
    </div>
    {amt && <div style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 52, color: '#E8467A', WebkitTextStroke: `3px ${INK}`, paintOrder: 'stroke fill'}}>{amt}</div>}
  </div>
);
