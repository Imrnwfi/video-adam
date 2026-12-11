// Style 3 — flat "storybook room" explainer: full-frame flat rooms, a main character standing centre,
// a doctor narrator in the bottom-right corner, one-word captions (white, keyword green/red),
// small rounded label pills and circular icon badges.
import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export const INK = '#1F2033';
export const F_SANS = 'Montserrat, sans-serif';
export const GREEN = '#33B25B';
export const RED = '#E8463A';
export const NAVY = '#2B3350';
export const FLOOR_Y = 1240;

export type W3 = {text: string; start: number; end: number};

export const useSec = () => {
  const {fps} = useVideoConfig();
  return useCurrentFrame() / fps;
};

/** hard cut scene with a tiny settle-in zoom */
export const Scene3: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (t < from || t >= to) return null;
  const k = interpolate(t, [from, from + 0.25], [1.04, 1], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{transform: `scale(${k})`}}>{children}</AbsoluteFill>;
};

export const Pop3: React.FC<{at: number; x: number; y: number; children: React.ReactNode; until?: number}> = ({at, x, y, children, until = 999}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < at * fps || frame >= until * fps) return null;
  const p = spring({frame: frame - Math.round(at * fps), fps, config: {damping: 12, mass: 0.5}});
  return <div style={{position: 'absolute', left: x, top: y, transform: `scale(${interpolate(p, [0, 1], [0.3, 1])})`, opacity: Math.min(1, p * 2)}}>{children}</div>;
};

/* ---------------- label pills & badges ---------------- */

export const Pill: React.FC<{text: string; color?: 'green' | 'red' | 'navy' | 'white'; size?: number}> = ({text, color = 'green', size = 38}) => {
  const bg = {green: GREEN, red: RED, navy: NAVY, white: '#fff'}[color];
  const fg = color === 'white' ? INK : '#fff';
  return (
    <div
      style={{
        background: bg,
        color: fg,
        borderRadius: 999,
        padding: `${size * 0.32}px ${size * 0.8}px`,
        fontFamily: F_SANS,
        fontWeight: 900,
        fontSize: size,
        whiteSpace: 'nowrap',
        textTransform: 'uppercase',
        border: `4px solid ${color === 'white' ? INK : 'rgba(255,255,255,0.9)'}`,
        boxShadow: '0 6px 12px rgba(0,0,0,0.18)',
      }}
    >
      {text}
    </div>
  );
};

/** white circular icon badge with a small navy label under it */
export const Badge: React.FC<{label: string; children: React.ReactNode; size?: number}> = ({label, children, size = 150}) => (
  <div style={{width: size, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
    <div style={{width: size, height: size, borderRadius: '50%', background: '#fff', border: `5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 14px rgba(0,0,0,0.18)'}}>{children}</div>
    <div style={{marginTop: -12, background: NAVY, color: '#fff', borderRadius: 999, padding: '4px 14px', fontFamily: F_SANS, fontWeight: 900, fontSize: 20, whiteSpace: 'nowrap'}}>{label}</div>
  </div>
);

/* ---------------- one-word captions ---------------- */

export const Caption3: React.FC<{words: W3[]; good: Set<string>; bad: Set<string>; top?: number}> = ({words, good, bad, top = 1360}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  let cur = -1;
  for (let i = 0; i < words.length; i++) if (words[i].start <= t) cur = i;
  if (cur < 0) return null;
  const w = words[cur];
  if (t > w.end + 0.5) return null;
  const key = w.text.toLowerCase().replace(/[^a-z0-9-]/g, '');
  const color = good.has(key) ? '#4CD06E' : bad.has(key) ? '#FF5446' : '#fff';
  const age = (t - w.start) * fps;
  const s = interpolate(age, [0, 3, 6], [0.7, 1.1, 1], {extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, textAlign: 'center'}}>
      <span
        style={{
          display: 'inline-block',
          transform: `scale(${s})`,
          fontFamily: F_SANS,
          fontWeight: 900,
          fontSize: (color === '#fff' ? 84 : 96) * Math.min(1, 13 / Math.max(1, w.text.length)),
          color,
          WebkitTextStroke: `12px ${INK}`,
          paintOrder: 'stroke fill',
          textShadow: '0 6px 0 rgba(20,20,40,0.35)',
        }}
      >
        {w.text}
      </span>
    </div>
  );
};

/* ---------------- rooms ---------------- */

export type RoomKind = 'bath' | 'gym' | 'office' | 'clinic' | 'kitchen' | 'bedroom' | 'bedroomDay' | 'store';

const L = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const};

const Floor: React.FC<{color: string; tiles?: boolean; planks?: boolean}> = ({color, tiles, planks}) => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
    <rect x="0" y={FLOOR_Y} width="1080" height={1920 - FLOOR_Y} fill={color} />
    <line x1="0" y1={FLOOR_Y} x2="1080" y2={FLOOR_Y} stroke={INK} strokeWidth={5} />
    {tiles &&
      Array.from({length: 10}, (_, i) => <line key={`v${i}`} x1={i * 120} y1={FLOOR_Y} x2={i * 120} y2={1920} stroke="rgba(0,0,0,0.08)" strokeWidth={3} />).concat(
        Array.from({length: 6}, (_, i) => <line key={`h${i}`} x1={0} y1={FLOOR_Y + 120 * (i + 1)} x2={1080} y2={FLOOR_Y + 120 * (i + 1)} stroke="rgba(0,0,0,0.08)" strokeWidth={3} />),
      )}
    {planks && Array.from({length: 5}, (_, i) => <line key={i} x1={0} y1={FLOOR_Y + 130 * (i + 1)} x2={1080} y2={FLOOR_Y + 130 * (i + 1)} stroke="rgba(0,0,0,0.12)" strokeWidth={3} />)}
  </svg>
);

const CityWindow: React.FC<{x: number; y: number; w?: number; h?: number}> = ({x, y, w = 380, h = 300}) => (
  <svg width={w} height={h} viewBox="0 0 380 300" style={{position: 'absolute', left: x, top: y}}>
    <rect x="4" y="4" width="372" height="292" rx="6" fill="#CFE6F2" {...L} />
    {[
      [40, 120, 60, 176],
      [120, 70, 70, 226],
      [210, 140, 50, 156],
      [280, 100, 70, 196],
    ].map(([bx, by, bw, bh], i) => (
      <rect key={i} x={bx} y={by} width={bw} height={bh} fill="#9DB4C8" stroke="#7E96AC" strokeWidth={3} />
    ))}
    <line x1="190" y1="4" x2="190" y2="296" {...L} />
  </svg>
);

const ChartFrame: React.FC<{x: number; y: number}> = ({x, y}) => (
  <svg width="180" height="130" viewBox="0 0 180 130" style={{position: 'absolute', left: x, top: y}}>
    <rect x="4" y="4" width="172" height="122" rx="4" fill="#fff" {...L} />
    <path d="M24 100 L70 60 L100 80 L156 28" fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Blinds: React.FC<{x: number; y: number}> = ({x, y}) => (
  <svg width="230" height="260" viewBox="0 0 230 260" style={{position: 'absolute', left: x, top: y}}>
    <rect x="4" y="4" width="222" height="252" rx="6" fill="#BFD8E8" {...L} />
    {Array.from({length: 11}, (_, i) => (
      <line key={i} x1="10" y1={24 + i * 21} x2="220" y2={24 + i * 21} stroke="#8FA8BC" strokeWidth={6} />
    ))}
  </svg>
);

const HeartPoster: React.FC<{x: number; y: number}> = ({x, y}) => (
  <svg width="160" height="200" viewBox="0 0 160 200" style={{position: 'absolute', left: x, top: y}}>
    <rect x="4" y="4" width="152" height="192" rx="6" fill="#fff" {...L} />
    <rect x="30" y="24" width="100" height="12" rx="6" fill={GREEN} />
    <path d="M80 150 C20 110 30 60 62 66 Q76 70 80 84 Q84 70 98 66 C130 60 140 110 80 150 Z" fill={RED} {...L} strokeWidth={4} />
  </svg>
);

const NightWindow: React.FC<{x: number; y: number; day?: boolean}> = ({x, y, day}) => (
  <svg width="300" height="300" viewBox="0 0 300 300" style={{position: 'absolute', left: x, top: y}}>
    <rect x="4" y="4" width="292" height="292" rx="6" fill={day ? '#BFE6FA' : '#263457'} {...L} />
    {day ? (
      <>
        <circle cx="210" cy="90" r="42" fill="#FFD34A" stroke={INK} strokeWidth={4} />
        <path d="M40 190 Q60 160 90 176 Q110 150 140 170 Q170 160 176 190 Z" fill="#fff" stroke={INK} strokeWidth={4} />
      </>
    ) : (
      <>
        <path d="M100 70 A44 44 0 1 0 140 140 A36 36 0 1 1 100 70 Z" fill="#F6E8A8" stroke={INK} strokeWidth={4} />
        {[
          [220, 60],
          [240, 200],
          [60, 220],
        ].map(([sx, sy], i) => (
          <circle key={i} cx={sx} cy={sy} r="5" fill="#fff" />
        ))}
      </>
    )}
    <line x1="150" y1="4" x2="150" y2="296" {...L} />
    <line x1="4" y1="150" x2="296" y2="150" {...L} />
  </svg>
);

const Bed: React.FC<{x: number; y: number}> = ({x, y}) => (
  <svg width="520" height="300" viewBox="0 0 520 300" style={{position: 'absolute', left: x, top: y}}>
    <rect x="10" y="40" width="40" height="250" rx="8" fill="#8A5A36" {...L} />
    <rect x="40" y="150" width="470" height="110" rx="10" fill="#fff" {...L} />
    <rect x="60" y="110" width="140" height="60" rx="24" fill="#fff" {...L} />
    <rect x="200" y="140" width="310" height="120" rx="10" fill="#4E7BC8" {...L} />
    <rect x="40" y="250" width="470" height="30" fill="#8A5A36" {...L} />
  </svg>
);

const Desk: React.FC<{x: number; y: number}> = ({x, y}) => (
  <svg width="440" height="420" viewBox="0 0 440 420" style={{position: 'absolute', left: x, top: y}}>
    <rect x="120" y="20" width="230" height="160" rx="10" fill="#2E3A52" {...L} />
    <rect x="136" y="36" width="198" height="128" rx="4" fill="#5B8FD8" />
    <rect x="220" y="180" width="30" height="40" fill="#2E3A52" {...L} />
    <rect x="10" y="220" width="430" height="30" rx="4" fill="#B9845A" {...L} />
    <rect x="30" y="250" width="22" height="170" fill="#8A5A36" {...L} />
    <rect x="400" y="250" width="22" height="170" fill="#8A5A36" {...L} />
  </svg>
);

export const Room: React.FC<{kind: RoomKind}> = ({kind}) => {
  switch (kind) {
    case 'bath':
      return (
        <AbsoluteFill style={{background: '#DDEFF2'}}>
          <div style={{position: 'absolute', left: 120, top: 220, width: 840, height: 860, borderRadius: 16, border: `22px solid #8A5A36`, background: 'linear-gradient(160deg, #EAF6FA, #CFE6EE)', boxSizing: 'border-box', boxShadow: `inset 0 0 0 5px ${INK}`}}>
            <div style={{position: 'absolute', left: 30, top: 0, width: 160, height: '100%', background: 'repeating-linear-gradient(90deg, #F6B8CC 0 24px, #EFA0BA 24px 40px)', opacity: 0.85}} />
            <div style={{position: 'absolute', right: 60, top: 60, width: 130, height: 16, background: INK, borderRadius: 8}} />
          </div>
          <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
            <rect x="0" y="1100" width="1080" height="70" fill="#F4F4F4" {...L} />
            <rect x="0" y="1170" width="1080" height="750" fill="#B9845A" {...L} />
            <line x1="540" y1="1200" x2="540" y2="1920" stroke={INK} strokeWidth={5} />
            <ellipse cx="540" cy="1110" rx="200" ry="22" fill="#fff" {...L} />
            <rect x="880" y="1000" width="50" height="100" rx="8" fill="#4E9AD8" {...L} />
          </svg>
        </AbsoluteFill>
      );
    case 'gym':
      return (
        <AbsoluteFill style={{background: '#E4EAF0'}}>
          <div style={{position: 'absolute', left: 560, top: 300, width: 420, height: 520, background: '#fff', border: `5px solid ${INK}`, borderRadius: 6}} />
          <div style={{position: 'absolute', left: 60, top: 300, background: '#1F2033', color: '#FFD34A', padding: '18px 22px', fontFamily: F_SANS, fontWeight: 900, fontSize: 34, lineHeight: 1.1, borderRadius: 6}}>
            NO PAIN
            <br />
            <span style={{color: '#fff'}}>NO GAIN</span>
          </div>
          <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
            <rect x="820" y="1060" width="220" height="180" fill="none" stroke={INK} strokeWidth={6} />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <rect key={i} x={830 + i * 34} y="1030" width="24" height="44" rx="6" fill="#3A3A48" />
            ))}
          </svg>
          <Floor color="#5C6270" />
          <div style={{position: 'absolute', left: 140, top: 1300, width: 300, height: 26, borderRadius: 13, background: GREEN, border: `4px solid ${INK}`}} />
        </AbsoluteFill>
      );
    case 'office':
      return (
        <AbsoluteFill style={{background: '#EFE6D8'}}>
          <CityWindow x={600} y={260} />
          <ChartFrame x={70} y={300} />
          <Desk x={640} y={840} />
          <Floor color="#8E9AAC" planks />
        </AbsoluteFill>
      );
    case 'clinic':
      return (
        <AbsoluteFill style={{background: '#DCEBEE'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1000, height: 240, background: '#C6DEE2', borderTop: `5px solid ${INK}`}} />
          <Blinds x={50} y={280} />
          <HeartPoster x={460} y={260} />
          <div style={{position: 'absolute', left: 1000, top: 560, width: 120, height: 680, background: '#fff', border: `5px solid ${INK}`}} />
          <Floor color="#F2F4F6" tiles />
        </AbsoluteFill>
      );
    case 'kitchen':
      return (
        <AbsoluteFill style={{background: '#FBE8E4'}}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{position: 'absolute', left: 420 + i * 220, top: 220, width: 200, height: 260, background: '#F0B8C8', border: `5px solid ${INK}`, borderRadius: 6}}>
              <div style={{position: 'absolute', left: 70, bottom: 26, width: 60, height: 10, background: INK, borderRadius: 5}} />
            </div>
          ))}
          <div style={{position: 'absolute', left: 0, top: 360, width: 240, height: 880, background: '#fff', border: `5px solid ${INK}`, borderRadius: 8}} />
          <div style={{position: 'absolute', left: 300, top: 980, width: 780, height: 260, background: '#F6CAD6', border: `5px solid ${INK}`}} />
          <div style={{position: 'absolute', left: 290, top: 960, width: 800, height: 30, background: '#fff', border: `5px solid ${INK}`}} />
          <Floor color="#E6C6A0" planks />
        </AbsoluteFill>
      );
    case 'bedroom':
    case 'bedroomDay':
      return (
        <AbsoluteFill style={{background: kind === 'bedroom' ? 'repeating-linear-gradient(90deg, #CFC4E2 0 60px, #C4B8DA 60px 120px)' : 'repeating-linear-gradient(90deg, #E8E0F2 0 60px, #DED4EC 60px 120px)'}}>
          <NightWindow x={70} y={300} day={kind === 'bedroomDay'} />
          <Bed x={560} y={960} />
          <Floor color="#9A6A42" planks />
          {kind === 'bedroom' && <AbsoluteFill style={{background: 'rgba(20,20,60,0.18)'}} />}
        </AbsoluteFill>
      );
    case 'store':
    default:
      return (
        <AbsoluteFill style={{background: '#FFF3D6'}}>
          <Floor color="#F2DFA8" />
        </AbsoluteFill>
      );
  }
};

/** watermark, small top centre */
export const Handle3: React.FC<{text: string; opacity?: number}> = ({text, opacity = 0.92}) => (
  <div style={{position: 'absolute', top: 60, width: '100%', textAlign: 'center', fontFamily: F_SANS, fontWeight: 800, fontSize: 40, color: '#fff', opacity, WebkitTextStroke: '7px rgba(31,32,51,0.75)', paintOrder: 'stroke fill', textShadow: '0 3px 6px rgba(0,0,0,0.4)'}}>{text}</div>
);
