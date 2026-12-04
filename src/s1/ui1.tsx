// Style 1 (baharu) — cinematic "3D explainer": full-bleed world with a moving camera (fly-over ground,
// parallax hills/clouds, whip-zoom cuts), condensed uppercase captions low-centre (white + one cyan
// keyword), cyan handle just above the captions, white/yellow top labels.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export const F_COND = 'Anton, Impact, sans-serif';
export const F_LABEL = 'Montserrat, sans-serif';
export const CYAN = '#3DE3F2';
export const F_SERIF = '"DM Serif Display", serif';
export const GOLD = '#FFD21F';

export type W1 = {text: string; start: number; end: number; p: number; k?: number};

export const useSec = () => {
  const {fps} = useVideoConfig();
  return useCurrentFrame() / fps;
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ramp = (t: number, a: number, d = 0.5) => interpolate(t, [a, a + d], [0, 1], clamp);
export const ease = (x: number) => 1 - Math.pow(1 - x, 3);

/**
 * A camera shot. Cuts in with a whip-zoom (scale + motion blur), then keeps pushing in slowly.
 * push: scale gained over the shot; pan: px drift in x over the shot; tilt: deg roll.
 */
export const Shot: React.FC<{
  from: number;
  to: number;
  push?: number;
  pan?: number;
  rise?: number;
  tilt?: number;
  children: React.ReactNode;
}> = ({from, to, push = 0.08, pan = 0, rise = 0, tilt = 0, children}) => {
  const t = useSec();
  if (t < from || t >= to) return null;
  const k = (t - from) / Math.max(0.01, to - from);
  const inP = ramp(t, from, 0.28);
  const whip = 1 - ease(inP);
  const s = 1 + push * k + whip * 0.35;
  const blur = whip * 14;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          transform: `translate(${pan * k}px, ${rise * k}px) scale(${s}) rotate(${tilt * k + whip * 2}deg)`,
          filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------- world ---------------- */

export type Sky = 'day' | 'sunset' | 'night' | 'dawn';
const SKY: Record<Sky, [string, string, string]> = {
  day: ['#2D6FC4', '#7EB6E8', '#D9ECF7'],
  sunset: ['#2B2A5E', '#C8556A', '#F6B062'],
  night: ['#05070F', '#101A36', '#22355E'],
  dawn: ['#3C5C9A', '#E59A86', '#F8D9A8'],
};

/**
 * Outback world: sky gradient, sun, drifting clouds, two layers of hills, and a perspective ground
 * plane that scrolls toward the camera (speed px/s) to give a fly-over feel.
 */
export const World: React.FC<{sky?: Sky; speed?: number; horizon?: number; ground?: 'outback' | 'grass'; sun?: boolean}> = ({
  sky = 'day',
  speed = 260,
  horizon = 900,
  ground = 'outback',
  sun = true,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const [c0, c1, c2] = SKY[sky];
  const g =
    ground === 'outback'
      ? {base: '#B8643A', dot: 'rgba(90,40,18,0.55)', tuft: '#8C9A4A', haze: '#E7A777'}
      : {base: '#5E9A3A', dot: 'rgba(30,70,20,0.5)', tuft: '#9BCB5A', haze: '#BFD9A0'};
  const night = sky === 'night';
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${c0} 0%, ${c1} ${horizon * 0.06}%, ${c2} ${(horizon / 1920) * 100}%)`}}>
      {sun && !night && (
        <div
          style={{
            position: 'absolute',
            left: sky === 'day' ? 760 : 420,
            top: sky === 'day' ? 180 : horizon - 260,
            width: 240,
            height: 240,
            borderRadius: 120,
            background: sky === 'day' ? '#FFF6D6' : '#FFD08A',
            boxShadow: `0 0 120px 70px ${sky === 'day' ? 'rgba(255,246,214,0.55)' : 'rgba(255,170,90,0.6)'}`,
          }}
        />
      )}
      {night &&
        Array.from({length: 60}).map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: (i * 397) % 1080,
              top: (i * 173) % (horizon - 60),
              width: i % 7 === 0 ? 5 : 3,
              height: i % 7 === 0 ? 5 : 3,
              borderRadius: 3,
              background: '#fff',
              opacity: 0.3 + 0.6 * Math.abs(Math.sin(frame * 0.04 + i)),
            }}
          />
        ))}
      {/* clouds */}
      {!night &&
        [0, 1, 2, 3].map((i) => {
          const x = ((i * 360 + t * (18 + i * 6)) % 1500) - 300;
          return (
            <div key={i} style={{position: 'absolute', left: x, top: 120 + i * 120, opacity: 0.85}}>
              <Cloud w={220 + (i % 2) * 120} tint={sky === 'sunset' ? '#F6C7B0' : '#FFFFFF'} />
            </div>
          );
        })}
      {/* far hills */}
      <svg width="1080" height="300" viewBox="0 0 1080 300" style={{position: 'absolute', left: 0, top: horizon - 230}}>
        <path
          d={`M0 300 L0 ${200} Q140 120 280 180 T560 150 Q700 90 840 170 T1080 160 L1080 300 Z`}
          fill={night ? '#1A2440' : sky === 'sunset' ? '#7A4A6A' : '#9C8FB2'}
          opacity={0.85}
        />
        <path d="M0 300 L0 240 Q200 190 380 236 T760 220 Q920 200 1080 236 L1080 300 Z" fill={night ? '#22304E' : sky === 'sunset' ? '#9A5A52' : '#B78A6A'} />
      </svg>
      {/* ground plane in perspective */}
      <div style={{position: 'absolute', left: 0, right: 0, top: horizon, bottom: 0, perspective: 700, perspectiveOrigin: '50% 0%', overflow: 'hidden'}}>
        <div
          style={{
            position: 'absolute',
            left: -1600,
            width: 4280,
            top: 0,
            height: 3200,
            transformOrigin: '50% 0%',
            transform: 'rotateX(72deg)',
            background: g.base,
            backgroundImage: [
              `radial-gradient(${g.dot} 3px, transparent 4px)`,
              `radial-gradient(${g.tuft} 7px, transparent 9px)`,
              `radial-gradient(rgba(255,255,255,0.12) 2px, transparent 3px)`,
            ].join(','),
            backgroundSize: '46px 46px, 170px 130px, 90px 70px',
            backgroundPosition: `0 ${t * speed}px, 30px ${t * speed}px, 10px ${t * speed}px`,
            filter: night ? 'brightness(0.35) saturate(0.6)' : undefined,
          }}
        />
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${night ? '#22355E' : g.haze} 0%, transparent 22%)`}} />
      </div>
      <Grade />
    </AbsoluteFill>
  );
};

export const Cloud: React.FC<{w?: number; tint?: string}> = ({w = 260, tint = '#fff'}) => (
  <svg width={w} height={w * 0.45} viewBox="0 0 260 117">
    <defs>
      <radialGradient id={`cg${tint}`} cx="50%" cy="30%" r="70%">
        <stop offset="0" stopColor={tint} />
        <stop offset="1" stopColor={tint} stopOpacity={0.7} />
      </radialGradient>
    </defs>
    <path d="M30 100 Q0 100 10 76 Q20 52 52 60 Q60 20 104 26 Q130 0 164 22 Q206 14 214 52 Q252 50 252 80 Q252 104 220 104 Z" fill={`url(#cg${tint})`} />
  </svg>
);

/** cinematic grade: vignette + faint grain */
export const Grade: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.45))'}} />
      <AbsoluteFill
        style={{
          opacity: 0.07,
          backgroundImage: 'radial-gradient(#fff 1px, transparent 1.5px)',
          backgroundSize: '5px 5px',
          backgroundPosition: `${(frame * 7) % 5}px ${(frame * 3) % 5}px`,
        }}
      />
    </>
  );
};

/** landscape photo in portrait: blurred cover fill + sharp full-width photo (slow push) */
export const PhotoFit: React.FC<{src: string; from: number; to: number; aspect: number; top?: number; z0?: number; z1?: number; ox?: string}> = ({
  src,
  from,
  to,
  aspect,
  top = 420,
  z0 = 1,
  z1 = 1.12,
  ox = '50%',
}) => {
  const t = useSec();
  const z = interpolate(t, [from, to], [z0, z1], clamp);
  const h = 1080 / aspect;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <img src={src} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(40px) brightness(0.55)', transform: 'scale(1.2)'}} />
      <div style={{position: 'absolute', left: 0, top, width: 1080, height: h, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.6)'}}>
        <img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: `${ox} 50%`}} />
      </div>
      <Grade />
    </AbsoluteFill>
  );
};

/** real photo, full-bleed, slow Ken Burns push (from/to = time window for the motion) */
export const PhotoBg: React.FC<{src: string; from: number; to: number; z0?: number; z1?: number; x?: number; y?: number}> = ({
  src,
  from,
  to,
  z0 = 1.05,
  z1 = 1.3,
  x = 0,
  y = 0,
}) => {
  const t = useSec();
  const z = interpolate(t, [from, to], [z0, z1], clamp);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <img src={src} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', transform: `translate(${x}px, ${y}px) scale(${z})`}} />
      <Grade />
    </AbsoluteFill>
  );
};

/* ---------------- text ---------------- */

/** low-centre phrase captions, Style 2 look: Montserrat 800 white + one DM Serif italic yellow keyword */
export const Caption1: React.FC<{words: W1[]; top?: number}> = ({words, top = 1340}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  let cur = -1;
  for (let i = 0; i < words.length; i++) if (words[i].start <= t) cur = i;
  if (cur < 0) return null;
  const pid = words[cur].p;
  const last = words.filter((w) => w.p === pid).at(-1)!;
  const next = words.find((w) => w.p === pid + 1);
  if (t > last.end + 0.6 && (!next || next.start - last.end > 0.9)) return null;
  const shown = words.filter((w) => w.p === pid && w.start <= t);
  return (
    <div style={{position: 'absolute', top, left: 90, right: 90, textAlign: 'center', lineHeight: 1.02}}>
      {shown.map((w, i) => {
        const age = (t - w.start) * fps;
        const s = interpolate(age, [0, 2, 4], [0.8, 1.06, 1], {extrapolateRight: 'clamp'});
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              margin: '0 10px',
              transform: `scale(${s})`,
              fontFamily: w.k ? F_SERIF : F_LABEL,
              fontStyle: w.k ? 'italic' : 'normal',
              fontWeight: w.k ? 400 : 800,
              fontSize: w.k ? 104 : 80,
              color: w.k ? '#FFD84A' : '#fff',
              WebkitTextStroke: w.k ? '10px #1F2033' : '8px #1F2033',
              paintOrder: 'stroke fill',
              textShadow: '0 5px 10px rgba(0,0,0,0.55)',
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

/** creator handle, cyan, just above the captions */
export const Handle1: React.FC<{text: string; opacity?: number; top?: number}> = ({text, opacity = 1, top = 1262}) => (
  <div
    style={{
      position: 'absolute',
      top,
      width: '100%',
      textAlign: 'center',
      fontFamily: F_LABEL,
      fontWeight: 900,
      fontSize: 40,
      color: CYAN,
      opacity,
      textTransform: 'uppercase',
      WebkitTextStroke: '7px #000',
      paintOrder: 'stroke fill',
      letterSpacing: 0.5,
    }}
  >
    {text}
  </div>
);

/** top label: white words, gold highlight words (wrap gold words in [brackets]) */
export const TopLabel: React.FC<{at: number; until?: number; text: string; top?: number; size?: number}> = ({at, until = 999, text, top = 400, size = 76}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (t < at || t >= until) return null;
  const age = (t - at) * fps;
  const s = interpolate(age, [0, 3, 6], [0.5, 1.1, 1], {extrapolateRight: 'clamp'});
  const parts = text.split(/(\[[^\]]+\])/).filter(Boolean);
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 70,
        right: 70,
        textAlign: 'center',
        lineHeight: 1.05,
        transform: `scale(${s})`,
        opacity: Math.min(1, age / 2),
        fontFamily: F_LABEL,
        fontWeight: 900,
        fontSize: size,
        textTransform: 'uppercase',
        letterSpacing: -0.5,
        WebkitTextStroke: '8px #000',
        paintOrder: 'stroke fill',
        textShadow: '0 6px 14px rgba(0,0,0,0.5)',
      }}
    >
      {parts.map((p, i) =>
        p.startsWith('[') ? (
          <span key={i} style={{color: GOLD}}>
            {p.slice(1, -1)}
          </span>
        ) : (
          <span key={i} style={{color: '#fff'}}>
            {p}
          </span>
        ),
      )}
    </div>
  );
};

/** white speech bubble (like the reference's "TOO LOUD!") */
export const Bubble: React.FC<{at: number; x: number; y: number; text: string; tail?: 'left' | 'right'}> = ({at, x, y, text, tail = 'left'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < at * fps) return null;
  const age = frame - at * fps;
  const s = interpolate(age, [0, 3, 6], [0.3, 1.12, 1], {extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: tail === 'left' ? '10% 100%' : '90% 100%'}}>
      <div
        style={{
          position: 'relative',
          background: '#fff',
          border: '5px solid #111',
          borderRadius: 40,
          padding: '14px 30px',
          fontFamily: F_LABEL,
          fontWeight: 900,
          fontSize: 44,
          color: '#111',
          whiteSpace: 'nowrap',
          boxShadow: '0 8px 18px rgba(0,0,0,0.35)',
        }}
      >
        {text}
        <svg width="50" height="40" viewBox="0 0 50 40" style={{position: 'absolute', bottom: -34, [tail]: 34}}>
          <path d={tail === 'left' ? 'M4 0 L10 36 L40 0' : 'M46 0 L40 36 L10 0'} fill="#fff" stroke="#111" strokeWidth={5} />
          <rect x="0" y="0" width="50" height="5" fill="#fff" />
        </svg>
      </div>
    </div>
  );
};

/** pop-in wrapper (absolute seconds) */
export const Pop: React.FC<{at: number; x: number; y: number; children: React.ReactNode; until?: number; from?: number}> = ({
  at,
  x,
  y,
  children,
  until = 999,
  from = 0.3,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (t < at || t >= until) return null;
  const age = frame - at * fps;
  const s = interpolate(age, [0, 4, 8], [from, 1.08, 1], {extrapolateRight: 'clamp'});
  return <div style={{position: 'absolute', left: x, top: y, transform: `scale(${s})`, opacity: Math.min(1, age / 3)}}>{children}</div>;
};
