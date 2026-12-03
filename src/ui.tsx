import React from 'react';
import {
  AbsoluteFill,
  Img,
  staticFile,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export const C = {
  bg: '#EEE8DA',
  paper: '#FBF9F3',
  ink: '#2A2622',
  yellow: '#F6DB4C',
  green: '#DCEBD0',
  pink: '#F2C9C4',
  skin: '#C98E63',
  shirt: '#5B8DBE',
  purple: '#6B5BA8',
  midnight: '#2F2A5A',
  lavender: '#CFC4EE',
  red: '#D9473F',
};

export const FONT_HAND = 'Kalam, cursive';
export const FONT_CAP = 'Poppins, sans-serif';
export const FONT_BODY = 'Inter, sans-serif';
export const FONT_MONO = '"Courier New", monospace';

/** seconds -> frames, relative to the scene start */
export const useT = () => {
  const {fps} = useVideoConfig();
  return (s: number) => Math.round(s * fps);
};

/** pop-in progress (0..1, springy) for an element appearing at `at` seconds (scene-relative) */
export const usePop = (at: number, damping = 12) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - Math.round(at * fps), fps, config: {damping, mass: 0.6}});
};

export const Pop: React.FC<{
  at: number;
  x: number;
  y: number;
  rot?: number;
  origin?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({at, x, y, rot = 0, origin = 'center', children, style}) => {
  const p = usePop(at);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < at * fps) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `scale(${interpolate(p, [0, 1], [0.6, 1])}) rotate(${rot}deg)`,
        transformOrigin: origin,
        opacity: Math.min(1, p * 1.5),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** cream paper background with subtle grain */
export const PaperBg: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <svg width="100%" height="100%" style={{position: 'absolute', opacity: 0.45}}>
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="4" />
        <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.40  0 0 0 0 0.32  0 0 0 0.35 0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.35), rgba(0,0,0,0.06) 90%)',
      }}
    />
  </AbsoluteFill>
);

// deterministic jagged edge for torn paper
const torn = (seed: number) => {
  const pts: string[] = ['0% 0%', '100% 0%'];
  const n = 46;
  for (let i = 0; i <= n; i++) {
    const r = Math.abs(Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453) % 1;
    pts.push(`${100 - (i / n) * 100}% ${100 - r * 2.2}%`);
  }
  return `polygon(${pts.join(',')})`;
};

/** torn paper card with a strip of tape on top */
export const Card: React.FC<{
  at?: number;
  x?: number;
  y: number;
  w?: number;
  seed?: number;
  rot?: number;
  pad?: string;
  children: React.ReactNode;
}> = ({at = 0, x = 70, y, w = 940, seed = 1, rot = 0, pad = '44px 52px 54px', children}) => (
  <Pop at={at} x={x} y={y} rot={rot}>
    <div style={{position: 'relative', width: w, filter: 'drop-shadow(0 6px 10px rgba(60,45,20,0.18))'}}>
      <div style={{background: C.paper, padding: pad, clipPath: torn(seed)}}>{children}</div>
      <div
        style={{
          position: 'absolute',
          top: -18,
          left: w / 2 - 110,
          width: 220,
          height: 40,
          background: 'rgba(222,210,180,0.75)',
          transform: `rotate(${seed % 2 ? -2 : 2}deg)`,
        }}
      />
    </div>
  </Pop>
);

/** yellow marker highlight that sweeps in at `at` seconds */
export const Hl: React.FC<{at: number; children: React.ReactNode; color?: string}> = ({
  at,
  children,
  color = C.yellow,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = interpolate(frame, [at * fps, at * fps + 8], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <span
      style={{
        backgroundImage: `linear-gradient(${color}, ${color})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: `${p}% 78%`,
        backgroundPosition: '0 70%',
        boxDecorationBreak: 'clone',
        WebkitBoxDecorationBreak: 'clone',
        padding: '0 4px',
      }}
    >
      {children}
    </span>
  );
};

/** small hand-written label tag */
export const Tag: React.FC<{
  at: number;
  x: number;
  y: number;
  text: string;
  color?: string;
  rot?: number;
  size?: number;
}> = ({at, x, y, text, color = '#F4F0E4', rot = -2, size = 40}) => (
  <Pop at={at} x={x} y={y} rot={rot}>
    <div
      style={{
        background: color,
        border: `3px solid ${C.ink}`,
        borderRadius: 4,
        padding: '4px 18px 2px',
        fontFamily: FONT_HAND,
        fontWeight: 700,
        fontSize: size,
        color: C.ink,
        whiteSpace: 'nowrap',
        boxShadow: '3px 3px 0 rgba(42,38,34,0.15)',
      }}
    >
      {text}
    </div>
  </Pop>
);

export const IlusTag: React.FC<{x: number; y: number; at?: number}> = ({x, y, at = 0}) => (
  <Pop at={at} x={x} y={y}>
    <div
      style={{
        border: `2px solid ${C.ink}`,
        background: '#F6F2E8',
        fontFamily: FONT_MONO,
        fontWeight: 700,
        fontSize: 24,
        letterSpacing: 2,
        padding: '3px 10px',
        color: C.ink,
      }}
    >
      ILUSTRASI
    </div>
  </Pop>
);

/** red rubber stamp */
export const Stamp: React.FC<{at: number; x: number; y: number; text: string; rot?: number}> = ({
  at,
  x,
  y,
  text,
  rot = -8,
}) => {
  const p = usePop(at, 9);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < at * fps) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `rotate(${rot}deg) scale(${interpolate(p, [0, 1], [1.8, 1])})`,
        opacity: Math.min(1, p * 2),
        border: `5px solid ${C.red}`,
        borderRadius: 10,
        padding: '6px 22px',
        color: C.red,
        fontFamily: FONT_HAND,
        fontWeight: 700,
        fontSize: 50,
        letterSpacing: 3,
        background: 'rgba(255,255,255,0.35)',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

/** small source/footer line like the reference */
export const Footer: React.FC<{text: string}> = ({text}) => (
  <div
    style={{
      position: 'absolute',
      left: 70,
      top: 1560,
      fontFamily: FONT_MONO,
      fontSize: 26,
      fontWeight: 700,
      color: '#5d5548',
      background: 'rgba(255,255,255,0.45)',
      padding: '4px 12px',
    }}
  >
    {text}
  </div>
);

/** draw-on stroke progress helper for SVG paths */
export const useDraw = (at: number, dur = 0.5) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return interpolate(frame, [at * fps, (at + dur) * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

/** gentle idle wobble so drawings feel alive */
export const useWobble = (amp = 1.2, speed = 0.08) => {
  const frame = useCurrentFrame();
  return Math.sin(frame * speed) * amp;
};

/** real product photo as a taped polaroid-style card (like the reference's product photos) */
export const Photo: React.FC<{
  src: string;
  at: number;
  x: number;
  y: number;
  w: number;
  rot?: number;
  blob?: boolean;
}> = ({src, at, x, y, w, rot = -3, blob = false}) => {
  const frame = useCurrentFrame();
  const float = Math.sin(frame * 0.07) * 4;
  return (
    <Pop at={at} x={x} y={y} rot={rot}>
      <div style={{position: 'relative', transform: `translateY(${float}px)`}}>
        {blob && (
          <div
            style={{
              position: 'absolute',
              left: -w * 0.12,
              top: -w * 0.1,
              width: w * 1.24,
              height: w * 1.24,
              borderRadius: '46% 54% 42% 58% / 52% 44% 56% 48%',
              background: '#F7E7A0',
              zIndex: -1,
            }}
          />
        )}
        <div
          style={{
            background: '#fff',
            padding: 14,
            paddingBottom: 18,
            boxShadow: '0 10px 22px rgba(60,45,20,0.28)',
          }}
        >
          <Img src={staticFile(src)} style={{width: w, display: 'block'}} />
        </div>
        <div
          style={{
            position: 'absolute',
            top: -16,
            left: w / 2 - 70,
            width: 160,
            height: 36,
            background: 'rgba(222,210,180,0.8)',
            transform: 'rotate(3deg)',
          }}
        />
      </div>
    </Pop>
  );
};

/** cut-out product shot on a soft yellow blob (like the reference's product scenes) */
export const Product: React.FC<{at: number; x: number; y: number; w: number; rot?: number}> = ({
  at,
  x,
  y,
  w,
  rot = 0,
}) => {
  const frame = useCurrentFrame();
  const float = Math.sin(frame * 0.07) * 5;
  const h = w * (999 / 906);
  return (
    <Pop at={at} x={x} y={y} rot={rot}>
      <div style={{position: 'relative', width: w, height: h}}>
        <div
          style={{
            position: 'absolute',
            left: -w * 0.14,
            top: -h * 0.06,
            width: w * 1.28,
            height: h * 1.12,
            borderRadius: '46% 54% 42% 58% / 52% 44% 56% 48%',
            background: '#F7E7A0',
            transform: `rotate(${frame * 0.15}deg)`,
          }}
        />
        <Img
          src={staticFile('produk.png')}
          style={{
            position: 'relative',
            width: w,
            transform: `translateY(${float}px)`,
            filter: 'drop-shadow(0 14px 16px rgba(60,40,90,0.30))',
          }}
        />
      </div>
    </Pop>
  );
};

export type Word = {text: string; start: number; end: number};

/** word-by-word captions (one word on screen at a time) */
export const Captions: React.FC<{words: Word[]}> = ({words}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cur = words.find((w, i, arr) => t >= w.start && t < (arr[i + 1]?.start ?? w.end + 0.3));
  if (!cur) return null;
  const local = (t - cur.start) * fps;
  const s = interpolate(local, [0, 3, 6], [0.82, 1.08, 1], {extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        top: 1400,
        width: '100%',
        textAlign: 'center',
        fontFamily: FONT_CAP,
        fontWeight: 800,
        fontSize: 92,
        color: '#fff',
        WebkitTextStroke: '14px #111',
        paintOrder: 'stroke fill',
        transform: `scale(${s})`,
        letterSpacing: -1,
        textShadow: '0 6px 0 rgba(0,0,0,0.25)',
      }}
    >
      {cur.text}
    </div>
  );
};

/** creator handle watermark, centred near the bottom, visible the whole video */
export const Watermark: React.FC<{text: string}> = ({text}) => (
  <div
    style={{
      position: 'absolute',
      top: 1700,
      width: '100%',
      textAlign: 'center',
      fontFamily: FONT_CAP,
      fontWeight: 800,
      fontSize: 44,
      letterSpacing: 1,
      color: 'rgba(255,255,255,0.9)',
      WebkitTextStroke: '6px rgba(42,38,34,0.55)',
      paintOrder: 'stroke fill',
    }}
  >
    {text}
  </div>
);
