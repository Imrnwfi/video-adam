// Shared kit for the ICE LERSKIN toner videos (5 styles). Claims only from the user's scripts.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';

export const SANS = 'Poppins';
export const YEL = '#FFD23F';
export const ICE = '#2F6BE0';
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (k: number) => 1 - Math.pow(1 - clamp(k), 3);
export const eio = (k: number) => {
  const x = clamp(k);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const back = (k: number) => {
  const c = 1.7;
  const x = clamp(k) - 1;
  return 1 + (c + 1) * x * x * x + c * x * x;
};
export const lerp = (a: number, b: number, k: number) => a + (b - a) * clamp(k);
export const pop = (t: number, at: number, d = 0.3) => clamp(back((t - at) / d), 0, 1.2);
export const inout = (t: number, a: number, b: number, d = 0.25) => clamp(Math.min((t - a) / d, (b - t) / d));

export type Cap = {text: string; start: number; end: number; line: number; phrase: number; key: boolean; spk: string};
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9.%]/g, '').replace(/\.+$/, '');
export const timing = (caps: Cap[]) => ({
  w: (txt: string, n = 0) => caps.filter((c) => norm(c.text) === txt)[n]?.start ?? 0,
  wl: (txt: string, l: number) => caps.find((c) => c.line === l && norm(c.text) === txt)?.start ?? caps.find((c) => c.line === l)!.start,
  ls: (l: number) => caps.find((c) => c.line === l)!.start,
  le: (l: number) => [...caps].reverse().find((c) => c.line === l)!.end,
});

export type CapStyle = 'bold' | 'figma' | 'clean';
export const Captions: React.FC<{t: number; caps: Cap[]; y?: number; variant?: CapStyle; spk?: Record<string, [string, string]>; keyCol?: string}> = ({t, caps, y = 1380, variant = 'bold', spk, keyCol = YEL}) => {
  const cur = caps.find((c, i) => t >= c.start - 0.05 && t < Math.min((caps[i + 1]?.start ?? 999) - 0.02, c.end + 0.5));
  if (!cur) return null;
  const ph = caps.filter((c) => c.phrase === cur.phrase);
  const tag = spk?.[cur.spk];
  return (
    <>
      {tag && (
        <div style={{position: 'absolute', left: 0, right: 0, top: y - 54, display: 'flex', justifyContent: 'center'}}>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 26, color: '#111', background: tag[1], padding: '4px 16px', borderRadius: 8, letterSpacing: 2}}>{tag[0]}</div>
        </div>
      )}
      <div style={{position: 'absolute', left: 50, right: 50, top: y, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '6px 22px'}}>
        {ph.map((c, k) => {
          const on = t >= c.start - 0.05;
          const up = on ? -14 * Math.exp(-(t - c.start + 0.05) * 14) : 0;
          const txt = c.text.replace(/[,]+$/, '');
          if (variant === 'figma' && c.key && on)
            return (
              <span key={k} style={{position: 'relative', display: 'inline-block', transform: `translateY(${up}px)`, padding: '0 10px', border: '3px solid #3B82F6', background: 'rgba(59,130,246,0.18)', fontFamily: SANS, fontWeight: 800, fontSize: 62, color: '#fff', WebkitTextStroke: '8px #0B1020', paintOrder: 'stroke fill', lineHeight: 1.2}}>
                {txt}
                {[
                  [-8, -8],
                  [-8, 'r'],
                  ['b', -8],
                  ['b', 'r'],
                ].map(([a, b], i) => (
                  <span key={i} style={{position: 'absolute', width: 12, height: 12, background: '#fff', border: '3px solid #3B82F6', top: a === 'b' ? undefined : (a as number), bottom: a === 'b' ? -8 : undefined, left: b === 'r' ? undefined : (b as number), right: b === 'r' ? -8 : undefined}} />
                ))}
              </span>
            );
          return (
            <span key={k} style={{display: 'inline-block', transform: `translateY(${up}px)`, fontFamily: SANS, fontWeight: 800, fontSize: variant === 'clean' ? 58 : 64, color: c.key && on ? keyCol : '#fff', WebkitTextStroke: '9px #000', paintOrder: 'stroke fill', textShadow: '0 5px 10px rgba(0,0,0,0.6)', lineHeight: 1.2, opacity: on ? 1 : 0.4}}>
              {txt}
            </span>
          );
        })}
      </div>
    </>
  );
};

export const Footer: React.FC<{y?: number}> = ({y = 1800}) => (
  <div style={{position: 'absolute', left: 110, right: 110, top: y, textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 23, color: '#fff', background: 'rgba(0,0,0,0.5)', borderRadius: 12, padding: '6px 14px'}}>Kosmetik, bukan ubat · Kesan berbeza bagi setiap individu</div>
);

export const Pill: React.FC<{t: number; at: number; until?: number; text: string; x: number; y: number; bg?: string; fg?: string; size?: number; rot?: number; border?: string}> = ({t, at, until = 999, text, x, y, bg = 'rgba(0,0,0,0.6)', fg = '#fff', size = 40, rot = 0, border}) => {
  if (t < at || t > until) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${pop(t, at)})`, background: bg, color: fg, fontFamily: SANS, fontWeight: 800, fontSize: size, padding: '10px 28px', borderRadius: 999, whiteSpace: 'nowrap', boxShadow: '0 8px 24px rgba(0,0,0,0.4)', border, opacity: clamp((until - t) / 0.15)}}>
      {text}
    </div>
  );
};
export const Head: React.FC<{t: number; at: number; until?: number; text: string; y: number; size?: number; col?: string; font?: string}> = ({t, at, until = 999, text, y, size = 64, col = '#fff', font = SANS}) => {
  if (t < at || t > until) return null;
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: y, textAlign: 'center', transform: `scale(${clamp(back((t - at) / 0.35), 0, 1.15)})`, fontFamily: font, fontWeight: 800, fontSize: size, color: col, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', textShadow: '0 6px 16px rgba(0,0,0,0.6)', lineHeight: 1.1, whiteSpace: 'pre-line', opacity: clamp((until - t) / 0.15)}}>
      {text}
    </div>
  );
};
export const Stamp: React.FC<{t: number; at: number; text: string; x: number; y: number; col?: string; size?: number; rot?: number}> = ({t, at, text, x, y, col = '#E0323F', size = 80, rot = -8}) => {
  if (t < at) return null;
  const k = clamp((t - at) / 0.18);
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${lerp(2.2, 1, k)})`, opacity: k, border: `8px solid ${col}`, color: col, fontFamily: SANS, fontWeight: 900, fontSize: size, padding: '4px 30px', borderRadius: 16, background: 'rgba(255,255,255,0.9)', whiteSpace: 'nowrap'}}>{text}</div>;
};

// real product bottle (user's photo, cut out). h = on-screen height; cx,cy = centre.
export const BOTTLE_AR = 576 / 1879;
export const Bottle: React.FC<{t: number; at?: number; cx: number; cy: number; h: number; float?: boolean; rot?: number; glow?: string; from?: 'bottom' | 'scale' | 'right'}> = ({t, at = -1, cx, cy, h, float = true, rot = 0, glow = 'rgba(120,180,255,0.55)', from = 'scale'}) => {
  if (t < at) return null;
  const k = ease((t - at) / 0.5);
  const w = h * BOTTLE_AR;
  const dy = float ? Math.sin(t * 2) * 10 : 0;
  const tr = from === 'bottom' ? `translateY(${(1 - k) * 900}px)` : from === 'right' ? `translateX(${(1 - k) * 800}px)` : `scale(${clamp(back((t - at) / 0.45), 0, 1.15)})`;
  return (
    <div style={{position: 'absolute', left: cx - w / 2, top: cy - h / 2 + dy, width: w, height: h, transform: `${tr} rotate(${rot}deg)`}}>
      <div style={{position: 'absolute', left: -w * 0.5, right: -w * 0.5, top: h * 0.1, bottom: -h * 0.05, background: `radial-gradient(ellipse, ${glow}, rgba(0,0,0,0) 65%)`}} />
      <div style={{position: 'absolute', left: w * 0.05, right: w * 0.05, bottom: -h * 0.03, height: h * 0.05, borderRadius: '50%', background: 'rgba(0,0,0,0.35)', filter: 'blur(10px)'}} />
      <Img src={staticFile('ice/bottle.png')} style={{position: 'absolute', inset: 0, width: w, height: h, filter: 'drop-shadow(0 18px 30px rgba(0,0,0,0.35))'}} />
    </div>
  );
};

// thin leader line + label pointing at a spot
export const Leader: React.FC<{t: number; at: number; x1: number; y1: number; x2: number; y2: number; text: string; col?: string; bg?: string; fg?: string; size?: number}> = ({t, at, x1, y1, x2, y2, text, col = '#fff', bg = '#fff', fg = '#0B1B3A', size = 34}) => {
  if (t < at) return null;
  const k = ease((t - at) / 0.35);
  const mx = lerp(x1, x2, k);
  const my = lerp(y1, y2, k);
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <circle cx={x1} cy={y1} r={10} fill={col} />
        <line x1={x1} y1={y1} x2={mx} y2={my} stroke={col} strokeWidth={4} />
      </svg>
      {k > 0.9 && <div style={{position: 'absolute', left: x2, top: y2, transform: `translate(-50%,-50%) scale(${pop(t, at + 0.3)})`, transformOrigin: 'center center', background: bg, color: fg, fontFamily: SANS, fontWeight: 800, fontSize: size, padding: '8px 20px', borderRadius: 12, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(0,0,0,0.35)'}}>{text}</div>}
    </>
  );
};

export const Sparks: React.FC<{t: number; col?: string; n?: number; up?: boolean; area?: [number, number, number, number]}> = ({t, col = '#BFE6FF', n = 18, up = true, area = [0, 0, 1080, 1920]}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {Array.from({length: n}, (_, i) => {
      const u = (t * (0.05 + (i % 5) * 0.02) + i * 0.137) % 1;
      const r = 5 + (i % 4) * 6;
      const [x0, y0, w, h] = area;
      return <div key={i} style={{position: 'absolute', left: x0 + ((i * 173) % w) + Math.sin(t + i) * 30, top: up ? y0 + h - u * h : y0 + u * h, width: r * 2, height: r * 2, borderRadius: r, background: `radial-gradient(circle, ${col}, rgba(0,0,0,0) 70%)`, opacity: Math.sin(u * Math.PI) * 0.85}} />;
    })}
  </AbsoluteFill>
);

// yellow bag CTA arrow (bottom centre)
export const BagArrow: React.FC<{t: number; at: number; y?: number}> = ({t, at, y = 1560}) => {
  if (t < at) return null;
  const b = Math.sin(t * 8) * 10;
  const pulse = 1 + 0.07 * Math.sin(t * 9);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: clamp((t - at) / 0.2)}}>
      <path d={`M540,${y} L540,${y + 100 + b}`} stroke={YEL} strokeWidth={18} strokeLinecap="round" />
      <path d={`M500,${y + 65 + b} L540,${y + 108 + b} L580,${y + 65 + b}`} stroke={YEL} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <g transform={`translate(540,${y + 175}) scale(${pulse})`}>
        <rect x={-42} y={-34} width={84} height={70} rx={12} fill={YEL} stroke="#111" strokeWidth={5} />
        <path d="M-18,-34 Q-18,-58 0,-58 Q18,-58 18,-34" fill="none" stroke="#111" strokeWidth={5} />
      </g>
    </svg>
  );
};

// ---------- hyper camera rig: snap-zoom shot cycling, keyword punch-ins, handheld shake, whip-in ----------
export type Shot = [number, number, number]; // focal x, focal y, zoom
export const HyperCam: React.FC<{t: number; a: number; caps: Cap[]; shots?: Shot[]; every?: number; children: React.ReactNode}> = ({t, a, caps, shots = [[540, 820, 1], [540, 760, 1.22], [540, 900, 1.12]], every = 1.6, children}) => {
  const st = Math.max(0, t - a);
  const idx = Math.floor(st / every);
  const cur = shots[idx % shots.length];
  const prev = shots[(idx + shots.length - 1) % shots.length];
  const k = idx === 0 ? 1 : ease((st - idx * every) / 0.18);
  const fx = lerp(prev[0], cur[0], k);
  const fy = lerp(prev[1], cur[1], k);
  let s = (1 + (lerp(prev[2], cur[2], k) - 1) * 0.55) * (1 + 0.03 * ((st % every) / every));
  // keyword punch-in
  const hit = [...caps].reverse().find((c) => c.key && c.start <= t);
  if (hit) s *= 1 + 0.08 * Math.exp(-(t - hit.start) * 9);
  // whip-in on scene entry
  const wk = clamp(st / 0.22);
  const whip = a > 0.05 ? (1 - ease(wk)) : 0;
  const sx = Math.sin(t * 13.1) * 3 + Math.sin(t * 7.3) * 3;
  const sy = Math.cos(t * 11.7) * 3 + Math.sin(t * 5.1) * 2;
  const rot = Math.sin(t * 1.7) * 0.6 + whip * 4;
  return (
    <AbsoluteFill style={{transform: `translate(${sx + whip * 320}px, ${sy}px) rotate(${rot}deg)`, filter: whip > 0.05 ? `blur(${whip * 14}px)` : undefined}}>
      <AbsoluteFill style={{transformOrigin: `${540 + (fx - 540) * 0.35}px ${fy}px`, transform: `scale(${s})`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
export const SpeedLines: React.FC<{t: number; a: number}> = ({t, a}) => {
  const st = t - a;
  if (a < 0.05 || st > 0.3 || st < 0) return null;
  const o = 1 - st / 0.3;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: o}}>
      {Array.from({length: 22}, (_, i) => {
        const y = (i * 89) % 1920;
        return <line key={i} x1={-200 + st * 4000} y1={y} x2={300 + st * 4000 + (i % 3) * 200} y2={y} stroke="#fff" strokeWidth={4 + (i % 3) * 3} strokeOpacity={0.7} />;
      })}
    </svg>
  );
};
