// Camera + transitions for Style 3 "sinematik" videos: every scene gets a camera move (slow zoom in/out
// or pan), an entry transition (zoom-blur, whip, flash, slide, spin) and optional punch-in bumps on keywords.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export type CamMove = 'in' | 'out' | 'panL' | 'panR' | 'up' | 'down' | 'none';
export type Enter = 'zoom' | 'whip' | 'whipL' | 'flash' | 'slide' | 'spin' | 'cut' | 'iris';

const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

export const Scene4: React.FC<{
  from: number;
  to: number;
  cam?: CamMove;
  enter?: Enter;
  punch?: number[];
  ox?: number; // transform origin (fraction)
  oy?: number;
  amt?: number; // camera strength
  children: React.ReactNode;
}> = ({from, to, cam = 'in', enter = 'zoom', punch = [], ox = 0.5, oy = 0.45, amt = 1, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (t < from || t >= to) return null;
  const p = (t - from) / Math.max(0.01, to - from);
  const e = ease((t - from) / 0.32); // entry progress
  let s = 1;
  let tx = 0;
  let ty = 0;
  const k = 0.1 * amt;
  if (cam === 'in') s = 1 + k * p;
  if (cam === 'out') s = 1 + k * 1.3 * (1 - p);
  if (cam === 'panL' || cam === 'panR') {
    s = 1 + k * 0.8;
    tx = (cam === 'panL' ? 1 : -1) * (p - 0.5) * 90 * amt;
  }
  if (cam === 'up' || cam === 'down') {
    s = 1 + k * 0.8;
    ty = (cam === 'up' ? 1 : -1) * (p - 0.5) * 110 * amt;
  }
  // punch-in bumps
  for (const pt of punch) {
    const d = t - pt;
    if (d >= 0 && d < 0.6) s += 0.09 * (d < 0.08 ? d / 0.08 : Math.pow(1 - (d - 0.08) / 0.52, 2));
  }
  let rot = 0;
  let blur = 0;
  let clip: string | undefined;
  if (enter === 'zoom') {
    s *= interpolate(e, [0, 1], [1.35, 1]);
    blur = (1 - e) * 14;
  } else if (enter === 'whip' || enter === 'whipL') {
    tx += (enter === 'whip' ? 1 : -1) * (1 - e) * 1080;
    blur = (1 - e) * 22;
  } else if (enter === 'slide') {
    ty += (1 - e) * 1920;
  } else if (enter === 'spin') {
    rot = (1 - e) * -25;
    s *= interpolate(e, [0, 1], [0.6, 1]);
    blur = (1 - e) * 10;
  } else if (enter === 'iris') {
    clip = `circle(${e * 120}% at 50% 45%)`;
  }
  const flash = enter === 'flash' ? Math.max(0, 1 - (t - from) / 0.22) : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden', clipPath: clip}}>
      <AbsoluteFill
        style={{
          transform: `translate(${tx}px, ${ty}px) scale(${s}) rotate(${rot}deg)`,
          transformOrigin: `${ox * 100}% ${oy * 100}%`,
          filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{background: '#fff', opacity: flash}} />}
    </AbsoluteFill>
  );
};

/** dark corner vignette */
export const Vignette: React.FC<{k?: number}> = ({k = 0.45}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,10,30,${k}) 100%)`, pointerEvents: 'none'}} />
);

/** speed lines radiating from the centre (manga burst) for emphasis */
export const SpeedBurst: React.FC<{at: number; dur?: number; color?: string}> = ({at, dur = 0.6, color = 'rgba(255,255,255,0.85)'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const d = frame / fps - at;
  if (d < 0 || d > dur) return null;
  const o = d < 0.1 ? d / 0.1 : 1 - (d - 0.1) / (dur - 0.1);
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      {Array.from({length: 36}, (_, i) => {
        const a = (i / 36) * Math.PI * 2 + (frame % 3) * 0.03;
        const r0 = 420 + ((i * 37) % 120);
        return <line key={i} x1={540 + Math.cos(a) * r0} y1={860 + Math.sin(a) * r0} x2={540 + Math.cos(a) * 1500} y2={860 + Math.sin(a) * 1500} stroke={color} strokeWidth={6 + (i % 3) * 4} />;
      })}
    </svg>
  );
};

/** eyelids closing (black bars from top & bottom) — "mata mula terpejam" */
export const Eyelids: React.FC<{start: number; end: number; max?: number}> = ({start, end, max = 0.5}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const p = Math.min(1, Math.max(0, (t - start) / (end - start)));
  // two slow blinks then close
  const blink = p < 0.66 ? Math.sin(p * 3 * Math.PI) ** 2 * 0.7 * p : 0.7 + (p - 0.66) / 0.34 * 0.3;
  const h = blink * max * 1920;
  return (
    <>
      <div style={{position: 'absolute', left: -40, right: -40, top: -40, height: h + 40, background: '#0B0B18', borderRadius: '0 0 50% 50% / 0 0 120px 120px'}} />
      <div style={{position: 'absolute', left: -40, right: -40, bottom: -40, height: h + 40, background: '#0B0B18', borderRadius: '50% 50% 0 0 / 120px 120px 0 0'}} />
    </>
  );
};

/** VHS-style freeze/rewind look: desaturate + scan lines + "⏪" label */
export const Rewind: React.FC<{label?: string}> = ({label = '◀◀ REALITI'}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.12) 0 3px, rgba(0,0,0,0) 3px 7px)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: ((frame * 37) % 1920), height: 60, background: 'rgba(255,255,255,0.08)'}} />
      <div style={{position: 'absolute', left: 60, top: 150, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 54, color: '#fff', textShadow: '3px 0 #f0f, -3px 0 #0ff'}}>{label}</div>
    </AbsoluteFill>
  );
};
