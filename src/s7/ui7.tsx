// ui7 — Style 7 overlays: realistic 3D medical/macro explainer (clean, clinical, Inter type).
// Captions: short sentence-case chunks, white Inter 600, soft shadow, centred low (y≈1400).
// Top label naming what's on screen, name pill, thin leader-line callouts, small disclaimer line.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export type Word7 = {text: string; start: number; end: number};
const FONT = 'Inter, system-ui, sans-serif';
const SHADOW = '0 2px 6px rgba(0,0,0,0.55), 0 0 18px rgba(0,0,0,0.25)';
const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return f / fps;
};
const fadeIn = (t: number, at: number, d = 0.18) => interpolate(t, [at, at + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/* captions: chunks of 2–4 words, split at punctuation / pauses > 0.35s / max 4 words */
export const chunks7 = (words: Word7[], max = 4) => {
  const out: Word7[] = [];
  let cur: Word7[] = [];
  const flush = () => {
    if (cur.length) out.push({text: cur.map((w) => w.text).join(' '), start: cur[0].start, end: cur[cur.length - 1].end});
    cur = [];
  };
  words.forEach((w, i) => {
    const prev = words[i - 1];
    if (cur.length && (cur.length >= max || (prev && w.start - prev.end > 0.35))) flush();
    cur.push(w);
    if (/[.,!?;:]$/.test(w.text)) flush();
  });
  flush();
  return out;
};
export const Caption7: React.FC<{words: Word7[]; y?: number; size?: number; strong?: boolean}> = ({words, y = 1372, size = 54, strong}) => {
  const t = useT();
  const cs = React.useMemo(() => chunks7(words), [words]);
  const i = cs.findIndex((c, k) => t >= c.start - 0.05 && t < (cs[k + 1]?.start ?? c.end + 0.5) - 0.02 && t < c.end + 0.8);
  if (i < 0) return null;
  const c = cs[i];
  const o = fadeIn(t, c.start - 0.05, 0.12);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: y, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: size, lineHeight: 1.15, color: '#fff', textShadow: strong ? '0 2px 4px rgba(0,0,0,0.85), 0 0 14px rgba(0,0,0,0.7), 0 0 30px rgba(0,0,0,0.45)' : SHADOW, opacity: o, transform: `translateY(${(1 - o) * 8}px)`}}>
      {c.text}
    </div>
  );
};

/* label at the top naming the subject ("Permukaan enamel", "Malam") */
export const TopLabel7: React.FC<{text: string; at: number; until?: number; y?: number; strong?: boolean}> = ({text, at, until = 1e9, y = 340, strong}) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const o = fadeIn(t, at, 0.25) * (1 - fadeIn(t, until - 0.2, 0.2));
  return <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 40, color: '#fff', textShadow: strong ? '0 2px 4px rgba(0,0,0,0.85), 0 0 14px rgba(0,0,0,0.7), 0 0 30px rgba(0,0,0,0.45)' : SHADOW, opacity: o}}>{text}</div>;
};

/* small white pill with dark text (character name, product name) */
export const Pill7: React.FC<{text: string; at: number; x: number; y: number; until?: number}> = ({text, at, x, y, until = 1e9}) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const o = fadeIn(t, at, 0.2);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.9 + 0.1 * o})`, opacity: o, background: 'rgba(255,255,255,0.94)', color: '#1A1A1A', fontFamily: FONT, fontWeight: 600, fontSize: 30, padding: '8px 22px', borderRadius: 999, boxShadow: '0 4px 14px rgba(0,0,0,0.25)', whiteSpace: 'nowrap'}}>
      {text}
    </div>
  );
};

/* thin leader line from a point on the subject to a text label ("Enamel", "Dentin") */
export const Callout7: React.FC<{text: string; at: number; from: [number, number]; to: [number, number]; until?: number; align?: 'left' | 'right'}> = ({text, at, from, to, until = 1e9, align}) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const k = fadeIn(t, at, 0.35);
  const ex = from[0] + (to[0] - from[0]) * k,
    ey = from[1] + (to[1] - from[1]) * k;
  const right = align ? align === 'right' : to[0] >= from[0];
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.5))'}}>
        <circle cx={from[0]} cy={from[1]} r={7} fill="#fff" opacity={Math.min(1, k * 3)} />
        <line x1={from[0]} y1={from[1]} x2={ex} y2={ey} stroke="#fff" strokeWidth={3} />
      </svg>
      <div style={{position: 'absolute', left: right ? to[0] + 12 : undefined, right: right ? undefined : 1080 - to[0] + 12, top: to[1] - 26, fontFamily: FONT, fontWeight: 600, fontSize: 38, color: '#fff', textShadow: SHADOW, opacity: fadeIn(t, at + 0.25, 0.2)}}>
        {text}
      </div>
    </>
  );
};

/* small disclaimer line under the captions ("Kesan berbeza bagi setiap individu.") */
export const Disclaimer7: React.FC<{text: string; from: number; to: number}> = ({text, from, to}) => {
  const t = useT();
  if (t < from || t >= to) return null;
  return <div style={{position: 'absolute', left: 0, right: 0, top: 1568, textAlign: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 25, color: 'rgba(255,255,255,0.82)', textShadow: SHADOW}}>{text}</div>;
};

/* product info card — ONLY with real figures the user gives (title, rating, sold) */
export const ShopCard7: React.FC<{title: string; rating?: string; sold?: string; at: number; until?: number}> = ({title, rating, sold, at, until = 1e9}) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const o = fadeIn(t, at, 0.25);
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 260, opacity: o, transform: `translateY(${(1 - o) * -20}px)`, background: '#fff', borderRadius: 26, padding: '26px 32px', boxShadow: '0 10px 30px rgba(0,0,0,0.3)', fontFamily: FONT}}>
      <div style={{fontWeight: 600, fontSize: 36, color: '#161616', lineHeight: 1.25, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical'}}>{title}</div>
      {(rating || sold) && (
        <div style={{marginTop: 12, display: 'flex', gap: 18, alignItems: 'center', fontSize: 30, fontWeight: 600}}>
          {rating && <span style={{color: '#161616'}}>★ {rating}</span>}
          {sold && <span style={{background: '#FFE14D', color: '#161616', padding: '2px 10px', borderRadius: 6}}>{sold}</span>}
        </div>
      )}
    </div>
  );
};

/* clean grade on top of the 3D: soft vignette + very light grain */
export const Grade7: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)'}} />
      <AbsoluteFill style={{opacity: 0.05, backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence baseFrequency='0.9' seed='${f % 9}'/></filter><rect width='200' height='200' filter='url(%23n)'/></svg>")`}} />
    </AbsoluteFill>
  );
};

/* camera for macro shots: slow continuous push-in, every shot moves (never static) */
export const push = (t: number, from: number, to: number, a = 1.0, b = 1.12) => a + (b - a) * Math.min(1, Math.max(0, (t - from) / (to - from)));
