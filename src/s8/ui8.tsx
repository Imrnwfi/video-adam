// ui8 — soft "medical cartoon" overlay: big rounded title, colour pills, karaoke caption box, counter, icon cards.
import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export type Word8 = {text: string; start: number; end: number};
const F = 'Poppins, sans-serif';
export const NAVY = '#221B4A';
// story time (old VO timeline) can be supplied by the composition when the VO is time-warped
export const TimeCtx = React.createContext<number | null>(null);
const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = React.useContext(TimeCtx);
  return c ?? f / fps;
};
// exit: quick pop-out (scale up a bit then to 0) instead of a plain fade
const exitK = (t: number, until?: number) => {
  if (until === undefined) return 1;
  const x = Math.min(1, Math.max(0, (t - (until - 0.22)) / 0.22));
  return x <= 0 ? 1 : (1 + 0.15 * Math.sin(x * Math.PI)) * (1 - x * x);
};
export const popK = (t: number, at: number, d = 0.35) => {
  const x = Math.min(1, Math.max(0, (t - at) / d));
  if (x <= 0) return 0;
  const c = 1.7;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};
const fadeOut = (t: number, until?: number) => (until === undefined ? 1 : interpolate(t, [until - 0.2, until], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));

export const Title8: React.FC<{a: string; b: string; at: number; until?: number; strikeAt?: number; y?: number}> = ({a, b, at, until, strikeAt, y = 150}) => {
  const t = useT();
  const k = popK(t, at, 0.45);
  if (k <= 0 || (until !== undefined && t > until)) return null;
  const st = strikeAt === undefined ? 0 : interpolate(t, [strikeAt, strikeAt + 0.35], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: F, fontWeight: 800, lineHeight: 1.05, transform: `scale(${(0.6 + 0.4 * k) * exitK(t, until)})`, textShadow: '0 4px 14px rgba(255,255,255,0.6)'}}>
      <div style={{fontSize: 68, color: NAVY}}>
        {a.split(' ').map((w, i) => (
          <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - popK(t, at + i * 0.07, 0.35)) * 60}px) scale(${popK(t, at + i * 0.07, 0.35)})`, marginRight: 16}}>
            {w}
          </span>
        ))}
      </div>
      <div style={{display: 'inline-block', position: 'relative', fontSize: 92, color: '#C2185B', transform: `scale(${popK(t, at + 0.25, 0.4)}) rotate(${Math.sin((t - at) * 10) * 4 * Math.max(0, 1 - (t - at) / 0.8)}deg)`}}>
        {b}
        <div style={{position: 'absolute', left: -8, top: '54%', height: 10, borderRadius: 6, background: NAVY, width: `calc(${st * 100}% + ${st * 16}px)`}} />
      </div>
    </div>
  );
};

export const Pill8: React.FC<{text: string; at: number; until?: number; x?: number; y?: number; bg?: string; fg?: string; size?: number}> = ({text, at, until, x = 540, y = 300, bg = NAVY, fg = '#FFD84A', size = 50}) => {
  const t = useT();
  const k = popK(t, at);
  if (k <= 0 || (until !== undefined && t > until)) return null;
  const sx = (1 - Math.min(1, (t - at) / 0.3)) ** 3 * (x < 540 ? -260 : 260);
  const rot = Math.sin((t - at) * 14) * 7 * Math.max(0, 1 - (t - at) / 0.6);
  const bob = Math.sin((t - at) * 2.4) * 5;
  return (
    <div style={{position: 'absolute', left: x + sx, top: y + bob, transform: `translate(-50%,-50%) scale(${k * exitK(t, until)}) rotate(${rot}deg)`}}>
      <div style={{fontFamily: F, fontWeight: 800, fontSize: size, color: fg, background: bg, padding: '10px 34px 12px', borderRadius: 999, whiteSpace: 'nowrap', boxShadow: '0 8px 22px rgba(30,20,70,0.28)'}}>{text}</div>
    </div>
  );
};

/* karaoke caption: past words white, current word yellow, future words grey */
const chunk = (words: Word8[]) => {
  const out: Word8[][] = [];
  let cur: Word8[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const end = /[.,!?]$/.test(w.text);
    const next = words[i + 1];
    if (cur.length >= 7 || (end && cur.length >= 3) || (next && next.start - w.end > 0.45) || !next) {
      out.push(cur);
      cur = [];
    }
  });
  return out;
};
export const Caption8: React.FC<{words: Word8[]; y?: number}> = ({words, y = 1370}) => {
  const t = useT();
  const chunks = React.useMemo(() => chunk(words), [words]);
  const c = chunks.find((ch, i) => t >= ch[0].start - 0.1 && t < (chunks[i + 1] ? chunks[i + 1][0].start - 0.1 : ch[ch.length - 1].end + 0.6));
  if (!c) return null;
  const k = popK(t, c[0].start - 0.1, 0.25);
  return (
    <div style={{position: 'absolute', top: y + (1 - Math.min(1, (t - c[0].start + 0.1) / 0.2)) * 40, width: '100%', display: 'flex', justifyContent: 'center'}}>
      <div style={{maxWidth: 820, background: NAVY, borderRadius: 26, padding: '16px 30px 18px', textAlign: 'center', transform: `scale(${0.85 + 0.15 * k})`, boxShadow: '0 10px 28px rgba(30,20,70,0.3)'}}>
        {c.map((w, i) => {
          const col = t >= w.end ? '#FFFFFF' : t >= w.start ? '#FFD84A' : '#8C86AE';
          const sc = t >= w.start && t < w.end ? 1 + 0.08 * Math.sin(Math.min(1, (t - w.start) / 0.18) * Math.PI) : 1;
          return (
            <React.Fragment key={i}>
              <span style={{display: 'inline-block', fontFamily: F, fontWeight: 700, fontSize: 50, lineHeight: 1.25, color: col, transform: `scale(${sc})`, margin: '0 0.15em'}}>{w.text}</span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export const Counter8: React.FC<{from: number; to: number; at: number; dur: number; until: number; label: string; note?: string; prefix?: string; y?: number}> = ({from, to, at, dur, until, label, note, prefix = '±', y = 150}) => {
  const t = useT();
  const k = popK(t, at, 0.3);
  if (k <= 0 || t > until) return null;
  const v = Math.round(interpolate(t, [at, at + dur], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const done = t >= at + dur;
  return (
    <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: F, transform: `scale(${(0.7 + 0.3 * k) * exitK(t, until)})`}}>
      <div style={{fontSize: 150, fontWeight: 800, color: NAVY, lineHeight: 1, transform: `scale(${1 + 0.18 * Math.max(0, 1 - (((t - at) * 15) % 1) * 3) * (done ? Math.max(0, 1 - (t - at - dur) * 3) : 1)})`}}>
        {done ? prefix : ''}
        {v}
      </div>
      <div style={{fontSize: 44, fontWeight: 800, color: '#C2185B', marginTop: 4}}>{label}</div>
      {note && <div style={{fontSize: 26, fontWeight: 600, color: '#4A4470', marginTop: 4}}>{note}</div>}
    </div>
  );
};

export const IconCards8: React.FC<{at: number[]; until: number; items: {label: string; bg: string; icon: React.ReactNode}[]; y?: number}> = ({at, until, items, y = 330}) => {
  const t = useT();
  if (t > until) return null;
  return (
    <div style={{position: 'absolute', top: y, width: '100%', display: 'flex', justifyContent: 'center', gap: 26}}>
      {items.map((it, i) => {
        const k = popK(t, at[i]);
        return (
          <div key={i} style={{width: 210, height: 220, borderRadius: 34, background: it.bg, transform: `perspective(600px) rotateY(${(1 - Math.min(1, Math.max(0, (t - at[i]) / 0.35))) * 90}deg) scale(${k * exitK(t, until)}) translateY(${Math.sin(t * 3 + i) * 6}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 26px rgba(30,20,70,0.3)'}}>
            {it.icon}
            <div style={{fontFamily: F, fontWeight: 800, fontSize: 36, color: '#fff', marginTop: 8}}>{it.label}</div>
          </div>
        );
      })}
    </div>
  );
};

export const Bubble8: React.FC<{text: string; at: number; until: number; x: number; y: number; xAt?: number}> = ({text, at, until, x, y, xAt}) => {
  const t = useT();
  const k = popK(t, at);
  if (k <= 0 || t > until) return null;
  const xk = xAt === undefined ? 0 : interpolate(t, [xAt, xAt + 0.3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${k * exitK(t, until)}) rotate(${xk > 0 ? Math.sin((t - (xAt ?? 0)) * 30) * 6 * Math.max(0, 1 - (t - (xAt ?? 0)) / 0.5) : Math.sin(t * 3) * 3}deg)`}}>
      <div style={{position: 'relative', fontFamily: F, fontWeight: 800, fontSize: 56, color: NAVY, background: '#fff', padding: '12px 38px 14px', borderRadius: 999, boxShadow: '0 10px 24px rgba(30,20,70,0.25)'}}>
        {text}
        <svg width={150} height={150} viewBox="0 0 100 100" style={{position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)'}}>
          <path d="M18 18 L82 82" stroke="#E0244A" strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, xk * 2)} fill="none" />
          <path d="M82 18 L18 82" stroke="#E0244A" strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.max(0, xk * 2 - 1)} fill="none" />
        </svg>
      </div>
    </div>
  );
};

export const Check8: React.FC<{at: number; x: number; y: number; until?: number}> = ({at, x, y, until}) => {
  const t = useT();
  const k = popK(t, at);
  if (k <= 0 || (until !== undefined && t > until)) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${k * exitK(t, until)}) rotate(${(1 - Math.min(1, (t - at) / 0.35)) * -120}deg)`}}>
      <svg width={110} height={110} viewBox="0 0 100 100">
        <circle cx={50} cy={50} r={46} fill="#2EB872" />
        <path d="M28 52 L44 67 L73 35" stroke="#fff" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    </div>
  );
};

export const IcoSnow = () => (
  <svg width={110} height={110} viewBox="-50 -50 100 100">
    {[0, 60, 120].map((a) => (
      <g key={a} transform={`rotate(${a})`} stroke="#fff" strokeWidth={8} strokeLinecap="round">
        <line x1={0} y1={-40} x2={0} y2={40} />
        <line x1={0} y1={-26} x2={-12} y2={-36} />
        <line x1={0} y1={-26} x2={12} y2={-36} />
        <line x1={0} y1={26} x2={-12} y2={36} />
        <line x1={0} y1={26} x2={12} y2={36} />
      </g>
    ))}
  </svg>
);
export const IcoFeather = () => (
  <svg width={110} height={110} viewBox="0 0 100 100">
    <path d="M78 10 C40 18 22 52 26 84 C52 78 80 52 78 10 Z" fill="#fff" />
    <path d="M74 16 L22 92" stroke="#6E4CC2" strokeWidth={5} strokeLinecap="round" />
  </svg>
);
export const IcoHeart = () => (
  <svg width={110} height={110} viewBox="0 0 100 100">
    <path d="M50 86 C18 62 8 44 16 28 C24 12 44 14 50 30 C56 14 76 12 84 28 C92 44 82 62 50 86 Z" fill="#fff" />
  </svg>
);
