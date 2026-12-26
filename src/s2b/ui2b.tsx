// ui2b — Style 2 (new) text layer: top captions revealed word-by-word (grey → white) with ONE keyword
// span per phrase inside a dark box with blue selection handles; coloured UPPERCASE pill labels;
// white name tags; dark callout tags; small disclaimer.
import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export type W2 = {text: string; start: number; end: number; line: number};
const FONT = 'Inter, system-ui, sans-serif';
/* optional time override (a composition can play its scene timeline on a warped clock) */
export const TimeCtx = React.createContext<number | null>(null);
export const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const o = React.useContext(TimeCtx);
  return o ?? f / fps;
};
const k01 = (t: number, a: number, d: number) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/* split each VO line into phrases of ≤ max words, breaking after punctuation */
export const phrases2 = (words: W2[], max = 6) => {
  const out: W2[][] = [];
  let cur: W2[] = [];
  words.forEach((w, i) => {
    if (cur.length && (w.line !== cur[0].line || cur.length >= max)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    const nx = words[i + 1];
    if (/[.,!?]$/.test(w.text) && cur.length >= 2 && (!nx || nx.line === w.line)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  // merge a dangling single word into the previous phrase of the same line
  return out.reduce<W2[][]>((acc, p) => {
    const last = acc[acc.length - 1];
    if (p.length === 1 && last && last[0].line === p[0].line && last.length < max + 1) last.push(...p);
    else acc.push(p);
    return acc;
  }, []);
};

const Handle: React.FC<{x: string; y: string}> = ({x, y}) => (
  <span style={{position: 'absolute', left: x, top: y, width: 12, height: 12, marginLeft: -6, marginTop: -6, borderRadius: 6, background: '#FFFFFF', border: '3px solid #3D7BFF', boxSizing: 'border-box'}} />
);

export const CaptionSel: React.FC<{words: W2[]; keys: string[][]; y?: number}> = ({words, keys, y = 300}) => {
  const t = useT();
  const ph = React.useMemo(() => phrases2(words), [words]);
  const idx = ph.findIndex((p, i) => t >= p[0].start - 0.05 && t < (ph[i + 1] ? Math.min(ph[i + 1][0].start - 0.05, p[p.length - 1].end + 1.2) : p[p.length - 1].end + 1.2));
  if (idx < 0) return null;
  const p = ph[idx];
  // keyword span: first key (sequence of normalised tokens) found in this phrase
  let ks = -1,
    ke = -1;
  for (const k of keys) {
    for (let i = 0; i + k.length <= p.length; i++) {
      if (k.every((kk, j) => norm(p[i + j].text) === norm(kk))) {
        ks = i;
        ke = i + k.length - 1;
        break;
      }
    }
    if (ks >= 0) break;
  }
  const o = k01(t, p[0].start - 0.05, 0.12);
  const pieces: React.ReactNode[] = [];
  let i = 0;
  while (i < p.length) {
    if (i === ks) {
      const said = t >= p[ks].start;
      const pop = k01(t, p[ks].start, 0.15);
      pieces.push(
        <span key={i} style={{position: 'relative', display: 'inline-block', margin: '0 6px', padding: '0 12px', fontWeight: 700, color: said ? '#FFFFFF' : 'rgba(255,255,255,0.45)', background: said ? 'rgba(18,28,60,0.82)' : 'transparent', transform: `scale(${0.94 + 0.06 * pop})`}}>
          {p.slice(ks, ke + 1).map((w) => w.text).join(' ')}
          {said && (
            <>
              <span style={{position: 'absolute', inset: 0, border: '2.5px solid #3D7BFF', pointerEvents: 'none'}} />
              <Handle x="0%" y="0%" />
              <Handle x="100%" y="100%" />
            </>
          )}
        </span>,
      );
      i = ke + 1;
    } else {
      const w = p[i];
      pieces.push(
        <span key={i} style={{margin: '0 6px', color: t >= w.start ? '#FFFFFF' : 'rgba(255,255,255,0.45)'}}>
          {w.text}
        </span>,
      );
      i++;
    }
  }
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: y, textAlign: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 54, lineHeight: 1.32, opacity: o, textShadow: '0 2px 6px rgba(0,0,0,0.55), 0 0 18px rgba(0,0,0,0.35)'}}>
      {pieces}
    </div>
  );
};

export const PILL = {yellow: ['#F2B92B', '#2A1D05'], purple: ['#7B4BE0', '#FFFFFF'], red: ['#D8333F', '#FFFFFF'], green: ['#1F9A6E', '#FFFFFF'], blue: ['#2E7BD6', '#FFFFFF'], dark: ['#2A2622', '#FFFFFF'], white: ['#FFFFFF', '#1F1F1F']} as const;
export type PillC = keyof typeof PILL;

export const Pill2: React.FC<{text: string; c: PillC; at: number; until?: number; y?: number; x?: number; size?: number}> = ({text, c, at, until = 1e9, y = 1500, x = 540, size = 32}) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const k = k01(t, at, 0.2);
  const [bg, fg] = PILL[c];
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * k})`, opacity: k, background: bg, color: fg, fontFamily: FONT, fontWeight: 800, fontSize: size, letterSpacing: 1.5, padding: '10px 30px', borderRadius: 999, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(0,0,0,0.35)'}}>
      {text}
    </div>
  );
};

export const NameTag: React.FC<{text: string; at: number; x: number; y: number; until?: number; c?: PillC}> = ({text, at, x, y, until, c = 'white'}) => <Pill2 text={text} c={c} at={at} until={until} x={x} y={y} size={26} />;

/* callout: dot + thin line to a dark tag */
export const Callout2: React.FC<{text: string; at: number; from: [number, number]; to: [number, number]; until?: number}> = ({text, at, from, to, until = 1e9}) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const k = k01(t, at, 0.35);
  const x = from[0] + (to[0] - from[0]) * k,
    y = from[1] + (to[1] - from[1]) * k;
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <circle cx={from[0]} cy={from[1]} r={7} fill="#FFFFFF" />
        <line x1={from[0]} y1={from[1]} x2={x} y2={y} stroke="#FFFFFF" strokeWidth={3} />
      </svg>
      <div style={{position: 'absolute', left: to[0], top: to[1], transform: 'translate(-50%, -50%)', opacity: ss01(k), background: 'rgba(30,26,22,0.88)', color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 30, letterSpacing: 1.5, padding: '8px 22px', borderRadius: 999, whiteSpace: 'nowrap'}}>{text}</div>
    </>
  );
};
const ss01 = (k: number) => Math.min(1, Math.max(0, (k - 0.6) / 0.4));

export const Disclaimer2: React.FC<{text: string; from: number; to: number; y?: number}> = ({text, from, to, y = 1610}) => {
  const t = useT();
  if (t < from || t >= to) return null;
  return <div style={{position: 'absolute', left: 60, right: 60, top: y, textAlign: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 24, color: 'rgba(255,255,255,0.78)', textShadow: '0 1px 3px rgba(0,0,0,0.6)'}}>{text}</div>;
};
