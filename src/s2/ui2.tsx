// Style 2 — flat cartoon explainer: full-bleed coloured scene backgrounds, narrator at the bottom,
// phrase captions at the top (white sans + yellow serif italic keyword), slanted stickers.
import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export const INK = '#1F2033';
export const F_SANS = 'Montserrat, sans-serif';
export const F_SERIF = '"DM Serif Display", serif';

export type W2 = {text: string; start: number; end: number; p: number; k?: number};

export const useSec = () => {
  const {fps} = useVideoConfig();
  return useCurrentFrame() / fps;
};

export const Scene: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => {
  const t = useSec();
  if (t < from || t >= to) return null;
  return <AbsoluteFill>{children}</AbsoluteFill>;
};

/** springy pop-in, absolute-timed */
export const Pop2: React.FC<{
  at: number;
  x: number;
  y: number;
  rot?: number;
  from?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({at, x, y, rot = 0, from = 0.4, children, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < at * fps) return null;
  const p = spring({frame: frame - Math.round(at * fps), fps, config: {damping: 11, mass: 0.55}});
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `scale(${interpolate(p, [0, 1], [from, 1])}) rotate(${rot}deg)`,
        opacity: Math.min(1, p * 2),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/* ---------------- backgrounds ---------------- */

export type BgKind = 'grid' | 'stripes' | 'tiles' | 'plain' | 'room' | 'night';

export const Bg: React.FC<{kind: BgKind; color: string; color2?: string; floor?: string}> = ({
  kind,
  color,
  color2,
  floor,
}) => {
  const frame = useCurrentFrame();
  const c2 = color2 ?? 'rgba(255,255,255,0.08)';
  let pattern: React.ReactNode = null;
  if (kind === 'grid')
    pattern = (
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${c2} 2px, transparent 2px), linear-gradient(90deg, ${c2} 2px, transparent 2px)`,
          backgroundSize: '90px 90px',
        }}
      />
    );
  if (kind === 'stripes')
    pattern = (
      <AbsoluteFill
        style={{
          backgroundImage: `repeating-linear-gradient(-14deg, transparent 0 150px, ${c2} 150px 156px)`,
          backgroundPosition: `${frame * 0.6}px 0`,
        }}
      />
    );
  if (kind === 'tiles')
    pattern = (
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${c2} 4px, transparent 4px), linear-gradient(90deg, ${c2} 4px, transparent 4px)`,
          backgroundSize: '120px 120px',
          backgroundPosition: '-2px -2px',
        }}
      />
    );
  if (kind === 'night')
    pattern = (
      <AbsoluteFill>
        {Array.from({length: 26}).map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: (i * 397) % 1080,
              top: (i * 211) % 1150,
              width: 6,
              height: 6,
              borderRadius: 3,
              background: '#fff',
              opacity: 0.25 + 0.5 * Math.abs(Math.sin(frame * 0.05 + i)),
            }}
          />
        ))}
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{background: color}}>
      {pattern}
      {kind === 'room' && (
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(90deg, ${c2} 3px, transparent 3px)`,
            backgroundSize: '160px 100%',
          }}
        />
      )}
      {floor && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 1180,
            bottom: 0,
            background: floor,
            borderTop: `8px solid rgba(0,0,0,0.18)`,
          }}
        />
      )}
      {/* soft vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(0,0,0,0.22))'}} />
    </AbsoluteFill>
  );
};

/* ---------------- top progress bar ---------------- */
export const Progress: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <div style={{position: 'absolute', left: 0, top: 0, right: 0, height: 10, background: 'rgba(0,0,0,0.25)'}}>
      <div
        style={{
          width: `${(frame / durationInFrames) * 100}%`,
          height: '100%',
          background: 'linear-gradient(90deg, #FF5C8A, #FFB347, #FFE45C)',
        }}
      />
    </div>
  );
};

/* ---------------- phrase captions ---------------- */
export const Caption2: React.FC<{words: W2[]}> = ({words}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  let cur = -1;
  for (let i = 0; i < words.length; i++) if (words[i].start <= t) cur = i;
  if (cur < 0) return null;
  const pid = words[cur].p;
  const last = words.filter((w) => w.p === pid).at(-1)!;
  const next = words.find((w) => w.p === pid + 1);
  // hide during long pauses after the phrase ends
  if (t > last.end + 0.6 && (!next || next.start - last.end > 0.9)) return null;
  const shown = words.filter((w) => w.p === pid && w.start <= t);
  return (
    <div
      style={{
        position: 'absolute',
        top: 190,
        left: 70,
        right: 70,
        textAlign: 'center',
        lineHeight: 1.05,
      }}
    >
      {shown.map((w, i) => {
        const age = (t - w.start) * fps;
        const s = interpolate(age, [0, 3, 6], [0.6, 1.12, 1], {extrapolateRight: 'clamp'});
        const o = interpolate(age, [0, 2], [0, 1], {extrapolateRight: 'clamp'});
        const key = !!w.k;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              margin: '0 12px',
              transform: `scale(${s})`,
              opacity: o,
              fontFamily: key ? F_SERIF : F_SANS,
              fontStyle: key ? 'italic' : 'normal',
              fontWeight: key ? 400 : 800,
              fontSize: key ? 104 : 80,
              color: key ? '#FFD84A' : '#fff',
              textShadow: '0 6px 0 rgba(20,20,40,0.55), 0 0 22px rgba(0,0,0,0.35)',
              WebkitTextStroke: key ? '10px #1F2033' : '8px #1F2033',
              paintOrder: 'stroke fill',
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

/* ---------------- slanted sticker ---------------- */
const STICKER = {
  cyan: ['#7FE3F2', INK],
  yellow: ['#FFD84A', INK],
  red: ['#F0435A', '#fff'],
  green: ['#5BE08A', INK],
  pink: ['#FF8FB8', INK],
  white: ['#FFFFFF', INK],
} as const;

export const Sticker: React.FC<{
  at: number;
  x: number;
  y: number;
  text: string;
  color?: keyof typeof STICKER;
  rot?: number;
  size?: number;
}> = ({at, x, y, text, color = 'yellow', rot = -4, size = 54}) => {
  const [bg, fg] = STICKER[color];
  return (
    <Pop2 at={at} x={x} y={y} rot={rot} from={0.2}>
      <div
        style={{
          background: bg,
          color: fg,
          border: `5px solid ${INK}`,
          borderRadius: 16,
          padding: '6px 24px 4px',
          fontFamily: F_SANS,
          fontWeight: 900,
          fontStyle: 'italic',
          fontSize: size,
          letterSpacing: -0.5,
          whiteSpace: 'nowrap',
          boxShadow: `6px 7px 0 rgba(0,0,0,0.3)`,
          textTransform: 'uppercase',
        }}
      >
        {text}
      </div>
    </Pop2>
  );
};

/** watermark handle, small, centre bottom over the narrator */
export const Handle: React.FC<{text: string; opacity?: number; pos?: 'top' | 'bottom'}> = ({
  text,
  opacity = 0.92,
  pos = 'bottom',
}) => (
  <div
    style={{
      position: 'absolute',
      top: pos === 'top' ? 40 : 1846,
      width: '100%',
      textAlign: 'center',
      fontFamily: F_SANS,
      fontWeight: 800,
      fontSize: 40,
      color: '#fff',
      opacity,
      textShadow: '0 3px 6px rgba(0,0,0,0.6)',
    }}
  >
    {text}
  </div>
);
