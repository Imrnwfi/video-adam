// Style 8 HUD + finishing: serif gold title, numbered diamond progress bar, captions, compliance micro-text,
// golden grade, film grain/halftone, floating dust motes, parallax camera.
import React, {createContext, useContext} from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export const GOLD = '#E9C27A';
export const CREAM = '#FFF4DC';
export const BURG = '#8B1E2D';
const SERIF = "'DM Serif Display', serif";

export const Pop8: React.FC<{at: number; until?: number; children: React.ReactNode; from?: number}> = ({at, until = 999, children, from = 0.5}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < at * fps || f >= until * fps) return null;
  const s = spring({frame: f - Math.round(at * fps), fps, config: {damping: 12, mass: 0.5}});
  return <div style={{transform: `scale(${interpolate(s, [0, 1], [from, 1])})`, opacity: Math.min(1, s * 2)}}>{children}</div>;
};

export const Title8: React.FC<{text: string; key2?: string}> = ({text}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top: 118, left: 40, right: 40, textAlign: 'center'}}>
      <div
        key={text}
        style={{
          display: 'inline-block',
          fontFamily: SERIF,
          fontSize: text.length > 26 ? 54 : text.length > 20 ? 62 : 76,
          letterSpacing: 1,
          whiteSpace: 'nowrap',
          color: CREAM,
          textTransform: 'uppercase',
          lineHeight: 1.05,
          textShadow: `0 0 18px rgba(233,194,122,0.55), 0 4px 0 #6B3E14, 0 6px 14px rgba(40,20,5,0.6)`,
          opacity: 0.98 + Math.sin(f * 0.2) * 0.02,
        }}
      >
        {text}
      </div>
    </div>
  );
};

// 1 — 2 — 3 — 4 — 5 — 6 — 7 with the active one inside a glowing burgundy diamond
export const Diamonds: React.FC<{active: number; t: number; changedAt: number; all?: boolean; n?: number}> = ({active, t, changedAt, all, n: count = 7}) => {
  const k = Math.min(1, Math.max(0, (t - changedAt) / 0.3));
  const pop = 1 + Math.sin(k * Math.PI) * 0.25;
  return (
    <div style={{position: 'absolute', top: 232, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
      {Array.from({length: count}, (_, i) => {
        const n = i + 1;
        const on = n === active || (all && n <= count);
        const done = n < active;
        return (
          <React.Fragment key={n}>
            {i > 0 && <div style={{width: count < 5 ? 120 : 46, height: 4, background: done || on ? GOLD : 'rgba(255,244,220,0.45)', borderRadius: 2, boxShadow: '0 2px 4px rgba(0,0,0,0.4)'}} />}
            <div style={{width: 86, height: 86, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'}}>
              {on && (
                <div
                  style={{
                    position: 'absolute',
                    width: 62,
                    height: 62,
                    transform: `rotate(45deg) scale(${n === active ? pop : 1})`,
                    background: `linear-gradient(135deg, #C2384A, ${BURG})`,
                    border: `4px solid ${GOLD}`,
                    boxShadow: `0 0 24px rgba(220,60,70,0.75), 0 4px 8px rgba(0,0,0,0.5)`,
                  }}
                />
              )}
              <div style={{position: 'relative', fontFamily: SERIF, fontSize: on ? 48 : 40, color: on ? CREAM : done ? GOLD : 'rgba(255,244,220,0.8)', textShadow: '0 2px 6px rgba(0,0,0,0.6)'}}>{n}</div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

type Word = {text: string; start: number; end: number; line: number};
export const Caption8: React.FC<{t: number; words: Word[]; y?: number}> = ({t, words, y = 1330}) => {
  // phrase of up to 3 words that belong to the same line, shown while spoken
  const groups: {text: string; start: number; end: number}[] = [];
  let g: Word[] = [];
  const flush = () => {
    if (g.length) groups.push({text: g.map((w) => w.text).join(' '), start: g[0].start, end: g[g.length - 1].end});
    g = [];
  };
  words.forEach((w, i) => {
    if (g.length && (g[0].line !== w.line || g.length >= 3 || /[.,?!]$/.test(g[g.length - 1].text) || g.map((x) => x.text).join(' ').length + w.text.length > 18)) flush();
    g.push(w);
    if (i === words.length - 1) flush();
  });
  let cur = '';
  for (let i = 0; i < groups.length; i++) {
    const c = groups[i];
    const next = groups[i + 1]?.start ?? c.end + 0.6;
    if (t >= c.start && t < Math.min(next, c.end + 0.5)) cur = c.text;
  }
  if (!cur) return null;
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: y, textAlign: 'center', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 74, lineHeight: 1.1, color: '#FFFFFF', WebkitTextStroke: '5px #1A120C', paintOrder: 'stroke fill', textShadow: '0 4px 10px rgba(0,0,0,0.55)'}}>
      {cur}
    </div>
  );
};

export const Micro: React.FC<{text?: string}> = ({text = 'Keputusan individu mungkin berbeza-beza'}) => (
  <div style={{position: 'absolute', left: 36, bottom: 330, fontFamily: 'Inter, sans-serif', fontWeight: 500, fontSize: 26, color: 'rgba(255,244,220,0.85)', textShadow: '0 1px 3px rgba(0,0,0,0.8)'}}>{text}</div>
);

export const Badge8: React.FC<{at: number; text: string; x?: number; y: number; color?: string; until?: number; size?: number}> = ({at, text, x, y, color = BURG, until, size = 54}) => (
  <div style={{position: 'absolute', top: y, left: x ?? 0, right: x === undefined ? 0 : undefined, display: 'flex', justifyContent: 'center'}}>
    <Pop8 at={at} until={until}>
      <div style={{background: color, color: CREAM, fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: size, padding: '10px 30px', borderRadius: 16, border: `4px solid ${GOLD}`, boxShadow: '0 8px 18px rgba(0,0,0,0.45)', whiteSpace: 'nowrap', letterSpacing: 1}}>{text}</div>
    </Pop8>
  </div>
);

// golden grade + vignette + animated grain + halftone dots
export const Finish: React.FC<{warm?: number; night?: boolean}> = ({warm = 1, night}) => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{background: night ? 'linear-gradient(180deg, rgba(20,30,70,0.25), rgba(10,10,30,0.35))' : `linear-gradient(160deg, rgba(255,190,100,${0.16 * warm}) 0%, rgba(255,160,80,${0.06 * warm}) 50%, rgba(90,40,10,${0.18 * warm}) 100%)`, mixBlendMode: night ? 'multiply' : 'soft-light'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(30,14,4,0.55) 100%)'}} />
      <AbsoluteFill style={{opacity: 0.07, mixBlendMode: 'multiply', backgroundImage: 'radial-gradient(#3A2410 1.2px, transparent 1.4px)', backgroundSize: '9px 9px'}} />
      <AbsoluteFill style={{opacity: 0.16, mixBlendMode: 'overlay'}}>
        <svg width="100%" height="100%">
          <filter id={`gr${f % 4}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 23} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#gr${f % 4})`} />
        </svg>
      </AbsoluteFill>
    </>
  );
};

export const Motes: React.FC<{n?: number; color?: string; x0?: number}> = ({n = 26, color = '#FFE2A6', x0 = 0}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={1080} height={1920}>
        {Array.from({length: n}, (_, i) => {
          const r = (k: number) => {
            const x = Math.sin(i * 91.7 + k * 13.1) * 43758.5;
            return x - Math.floor(x);
          };
          const x = x0 + ((r(1) * 1080 + t * (8 + r(2) * 14)) % 1080);
          const y = (r(3) * 1920 - t * (10 + r(4) * 18) + 1920 * 4) % 1920;
          const s = 2 + r(5) * 5;
          return <circle key={i} cx={x} cy={y} r={s} fill={color} opacity={0.25 + 0.45 * Math.abs(Math.sin(t * 1.5 + i))} style={{filter: 'blur(1px)'}} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// parallax camera: each Layer reacts to the shot camera by its depth
type CamS = {s: number; x: number; y: number; r: number};
const CamCtx = createContext<CamS>({s: 1, x: 0, y: 0, r: 0});
// distance fog: layers with depth d < 0.6 get an atmospheric haze (0 = off, default for older videos)
export const FogCtx = createContext<{k: number; color: string}>({k: 0, color: '#F3D9AE'});
export const Shot8: React.FC<{cam: CamS; children: React.ReactNode}> = ({cam, children}) => <CamCtx.Provider value={cam}>{children}</CamCtx.Provider>;
export const Layer: React.FC<{d: number; children: React.ReactNode; style?: React.CSSProperties}> = ({d, children, style}) => {
  const c = useContext(CamCtx);
  const fog = useContext(FogCtx);
  const s = 1 + (c.s - 1) * d;
  const fk = fog.k * Math.max(0, (0.6 - d) / 0.6);
  return (
    <AbsoluteFill style={{transform: `translate(${c.x * d}px, ${c.y * d}px) scale(${s}) rotate(${c.r * d}deg)`, transformOrigin: '50% 45%', ...style}}>
      {children}
      {fk > 0 && <AbsoluteFill style={{background: `linear-gradient(180deg, ${fog.color} 0%, ${fog.color} 45%, transparent 100%)`, opacity: fk}} />}
    </AbsoluteFill>
  );
};
