// BiteHaus — 16:9 FYP app promo (30s). High-energy SaaS-style kinetic typography + 3D phone mockups of the user's own app screens.
// Palette from the app: navy header, clean white, warm orange primary buttons.
import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

export const BITEHAUS_S = 30;
const NAVY = '#1F2B5C';
const NAVY2 = '#2C3D82';
const ORANGE = '#F7801E';
const WHITE = '#FFFFFF';
const INK = '#16204A';
const F = 'Poppins';
const FPS = 30;

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], cl);
const eo = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
const ei = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...cl, easing: Easing.in(Easing.cubic)});
const eio = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
const sp = (t: number, at: number, damping = 10, stiffness = 170, mass = 0.6) => spring({frame: (t - at) * FPS, fps: FPS, config: {damping, mass, stiffness}});
// music: 117 BPM, first beat ≈ 0.348s → short decaying pulse on each beat
const BEAT = 60 / 117;
const beat = (t: number) => Math.exp(-((((t - 0.348) % BEAT) + BEAT) % BEAT) / 0.11);

/* timeline (s), from the VO silences */
const T = {
  hero: 3.4, split: 6.4, pick: 7.29, staying: 8.05, deliv: 8.91, live: 9.87,
  fan: 11.4, box: 12.42, ar: 13.4,
  pay: 16.4, fpx: 17.95, duit: 18.45, tap: 19.05, rewards: 19.4,
  punch: 21.8, tapw: 21.9, order: 22.2, done: 22.72,
  end: 24.4,
};

/* ---------- motion helpers ---------- */
// directional motion blur via SVG filter
const MB: React.FC<{id: string; x: number; y: number}> = ({id, x, y}) => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <filter id={id} x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation={`${x.toFixed(2)} ${y.toFixed(2)}`} />
    </filter>
  </svg>
);
const mbf = (id: string, x: number, y: number) => (x + y > 0.15 ? `url(#${id})` : undefined);

// word-by-word kinetic headline: vertical mask reveal, spring overshoot, motion blur, beat pop
type Wd = string | [string, string];
const KText: React.FC<{t: number; at: number; words: Wd[]; size: number; color: string; x?: number; y: number; align?: 'center' | 'left'; stagger?: number; id: string; out?: number; weight?: number; pop?: number; lh?: number}> = ({t, at, words, size, color, x = 960, y, align = 'center', stagger = 0.09, id, out, weight = 800, pop = 0.035, lh = 1.08}) => {
  if (t < at - 0.05) return null;
  if (out !== undefined && t > out + 0.6) return null;
  const sc = 1 + pop * beat(t) * lin(t, at, at + 0.3);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(${align === 'center' ? '-50%' : '0'},-50%) scale(${sc})`, transformOrigin: align === 'center' ? '50% 50%' : '0% 50%', whiteSpace: 'nowrap', fontFamily: F, fontWeight: weight, fontSize: size, letterSpacing: -size * 0.035, lineHeight: lh, textAlign: align}}>
      {words.map((w, i) => {
        const [txt, col] = typeof w === 'string' ? [w, color] : w;
        if (txt === '\n') return <br key={i} />;
        const a = at + i * stagger;
        const s = sp(t, a, 9, 190, 0.55);
        const s0 = sp(t - 1 / FPS, a, 9, 190, 0.55);
        const o = out !== undefined ? ei(t, out + i * 0.04, out + i * 0.04 + 0.22) : 0;
        const vy = Math.min(14, (Math.abs(s - s0) * size * 0.9 + (o > 0 && o < 1 ? size * 0.25 : 0)) * 0.35);
        const fid = `${id}-${i}`;
        return (
          <span key={i} style={{display: 'inline-block', overflow: 'hidden', padding: `${size * 0.08}px ${size * 0.04}px ${size * 0.18}px`, margin: `-${size * 0.08}px 0 -${size * 0.18}px`, verticalAlign: 'top'}}>
            <MB id={fid} x={0} y={vy} />
            <span style={{display: 'inline-block', color: col, transform: `translateY(${(1 - s) * 115 - o * 125}%) scale(${0.82 + 0.18 * s})`, transformOrigin: '50% 100%', filter: mbf(fid, 0, vy)}}>
              {txt}
              {i < words.length - 1 && words[i + 1] !== '\n' ? '\u00A0' : ''}
            </span>
          </span>
        );
      })}
    </div>
  );
};

// slow camera push / drift so nothing is ever frozen
const Cam: React.FC<{t: number; a: number; b: number; k?: number; children: React.ReactNode}> = ({t, a, b, k = 1, children}) => {
  const p = lin(t, a, b);
  const s = 1 + 0.055 * k * p + 0.006 * beat(t);
  return <AbsoluteFill style={{transform: `translate(${Math.sin(t * 0.7) * 14 * k}px, ${Math.cos(t * 0.55) * 9 * k}px) scale(${s}) rotate(${Math.sin(t * 0.45) * 0.35 * k}deg)`}}>{children}</AbsoluteFill>;
};

// drifting parallax particles (soft dots + rings)
const Floaters: React.FC<{t: number; seed: string; n?: number; colors: string[]; op?: number}> = ({t, seed, n = 18, colors, op = 1}) => (
  <AbsoluteFill style={{pointerEvents: 'none', opacity: op}}>
    {Array.from({length: n}, (_, i) => {
      const r = (k: string) => random(`${seed}${i}${k}`);
      const size = 8 + r('s') * 46;
      const speed = 18 + size * 1.4;
      const y = (((r('y') * 1300 - t * speed) % 1300) + 1300) % 1300 - 110;
      const x = r('x') * 1920 + Math.sin(t * (0.5 + r('f')) + r('p') * 6) * 30;
      const ring = r('r') > 0.6;
      const c = colors[Math.floor(r('c') * colors.length)];
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: ring ? 'transparent' : c, border: ring ? `${Math.max(3, size * 0.12)}px solid ${c}` : undefined, opacity: 0.18 + r('o') * 0.35, boxSizing: 'border-box'}} />;
    })}
  </AbsoluteFill>
);

// tap ripple: finger press + expanding ring (coords in the parent's space)
const Ripple: React.FC<{t: number; at: number; x: number; y: number; s?: number; color?: string}> = ({t, at, x, y, s = 1, color = ORANGE}) => {
  if (t < at - 0.25 || t > at + 0.7) return null;
  const press = eo(t, at - 0.25, at - 0.05) * (1 - eo(t, at + 0.05, at + 0.3));
  const r = eo(t, at, at + 0.6);
  return (
    <>
      <div style={{position: 'absolute', left: x - 110 * s * r, top: y - 110 * s * r, width: 220 * s * r, height: 220 * s * r, borderRadius: '50%', border: `${14 * s}px solid ${color}`, opacity: (1 - r) * 0.9, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: x - 60 * s * r, top: y - 60 * s * r, width: 120 * s * r, height: 120 * s * r, borderRadius: '50%', background: color, opacity: (1 - r) * 0.35}} />
      <div style={{position: 'absolute', left: x - 34 * s, top: y - 34 * s, width: 68 * s, height: 68 * s, borderRadius: '50%', background: 'rgba(255,255,255,0.85)', border: `${4 * s}px solid ${INK}`, boxShadow: '0 8px 18px rgba(0,0,0,0.3)', opacity: press, transform: `scale(${1.25 - 0.3 * press})`, boxSizing: 'border-box'}} />
    </>
  );
};

/* ---------- phone ---------- */
// screen content lives in the screenshot's own pixel space (1080 × 2220) via `ui`
const Phone: React.FC<{src?: string; w?: number; ui?: React.ReactNode; glare?: number}> = ({src, w = 380, ui, glare = 0}) => {
  const h = w * 2.06;
  const b = w * 0.035;
  const k = (w - 2 * b) / 1080;
  const dark = src === 'checkout.jpg';
  return (
    <div style={{position: 'relative', width: w, height: h, borderRadius: w * 0.14, background: '#0D0F17', boxShadow: '0 40px 80px rgba(10,16,50,0.38), 0 10px 24px rgba(10,16,50,0.25), inset 0 0 0 2px #3A3E4C'}}>
      <div style={{position: 'absolute', left: b, top: b, right: b, bottom: b, borderRadius: w * 0.115, overflow: 'hidden', background: WHITE}}>
        <div style={{position: 'absolute', left: 0, top: w * 0.07, width: 1080, height: 2220, transform: `scale(${k})`, transformOrigin: '0 0'}}>
          {src && <Img src={staticFile(`bitehaus/${src}`)} style={{position: 'absolute', left: 0, top: 0, width: 1080}} />}
          {ui}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: w * 0.075, background: dark ? '#1E2A5A' : WHITE, display: 'flex', alignItems: 'center', padding: `0 ${w * 0.09}px`, justifyContent: 'space-between', fontFamily: F, fontWeight: 600, fontSize: w * 0.034, color: dark ? WHITE : '#111'}}>
          <span>9:41</span>
          <span style={{letterSpacing: 2}}>▮▮▮ ▰</span>
        </div>
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(115deg, transparent ${20 + glare * 50}%, rgba(255,255,255,0.2) ${28 + glare * 50}%, transparent ${38 + glare * 50}%)`, pointerEvents: 'none'}} />
      </div>
      <div style={{position: 'absolute', left: '50%', top: b + w * 0.018, width: w * 0.28, height: w * 0.075, marginLeft: -w * 0.14, borderRadius: 999, background: '#0D0F17'}} />
    </div>
  );
};
// 3D-posed phone wrapper
const P3: React.FC<{x: number; y: number; ry: number; rx?: number; rz?: number; s?: number; z?: number; op?: number; children: React.ReactNode}> = ({x, y, ry, rx = 0, rz = 0, s = 1, z, op = 1, children}) => (
  <div style={{position: 'absolute', left: x, top: y, perspective: 1600, zIndex: z, opacity: op}}>
    <div style={{transform: `rotateY(${ry}deg) rotateX(${rx}deg) rotateZ(${rz}deg) scale(${s})`, transformStyle: 'preserve-3d'}}>{children}</div>
  </div>
);
// Home/Menu screen with a fast scroll of the list between header and nav (body strip is tiled twice → seamless)
const MenuScroll: React.FC<{t: number; a: number; b: number}> = ({t, a, b}) => {
  const u = eio(t, a, b);
  const blur = Math.min(30, Math.abs(eio(t + 1 / FPS, a, b) - u) * 1650 * 0.25);
  const id = `ms${Math.round(a * 10)}`;
  return (
    <>
      <div style={{position: 'absolute', left: 0, top: 340, width: 1080, height: 1650, overflow: 'hidden', background: WHITE}}>
        <MB id={id} x={0} y={blur} />
        <Img src={staticFile('bitehaus/menu_body.jpg')} style={{position: 'absolute', left: 0, top: -1650 * u, width: 1080, filter: mbf(id, 0, blur)}} />
      </div>
      <Img src={staticFile('bitehaus/menu_head.jpg')} style={{position: 'absolute', left: 0, top: 0, width: 1080}} />
      <Img src={staticFile('bitehaus/menu_nav.jpg')} style={{position: 'absolute', left: 0, top: 1990, width: 1080}} />
    </>
  );
};

const Photo: React.FC<{src: string; w: number; style?: React.CSSProperties}> = ({src, w, style}) => (
  <div style={{position: 'absolute', width: w, height: w * 0.72, borderRadius: 28, overflow: 'hidden', border: '8px solid #fff', boxShadow: '0 30px 60px rgba(16,22,60,0.3)', ...style}}>
    <Img src={staticFile(`bitehaus/${src}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
  </div>
);
// thick curved ribbon drawn along a path; d(w) gets a wobble value so it undulates continuously
const Ribbon: React.FC<{t: number; t0: number; dur: number; color: string; d: (w: number) => string; width?: number; tail?: number; opacity?: number}> = ({t, t0, dur, color, d, width = 220, tail, opacity = 1}) => {
  const k = eio(t, t0, t0 + dur);
  const k2 = tail !== undefined ? eio(t, tail, tail + dur) : 0;
  if (k <= 0 || k2 >= 1) return null;
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, opacity, overflow: 'visible'}}>
      <path d={d(Math.sin(t * 1.6))} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={`${k - k2} 3`} strokeDashoffset={-k2} />
    </svg>
  );
};

/* ---------- scenes ---------- */
const HOOK = [
  {at: 0, bg: WHITE, fg: INK, words: ['dessert.'] as Wd[], size: 300},
  {at: 0.62, bg: NAVY, fg: WHITE, words: ['craving', ['dessert', ORANGE]] as Wd[], size: 200},
  {at: 1.34, bg: WHITE, fg: INK, words: ['but', 'tired', 'of'] as Wd[], size: 230},
  {at: 1.92, bg: ORANGE, fg: WHITE, words: ['messy', '\n', 'WhatsApp', 'orders?'] as Wd[], size: 170},
];
const Hook: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: WHITE}}>
    {HOOK.map((b, i) => {
      if (t < b.at) return null;
      if (i < HOOK.length - 1 && t > HOOK[i + 1].at + 0.35) return null;
      const r = eo(t, b.at - 0.02, b.at + 0.3) * 2300;
      const ox = [960, 1500, 420, 1600][i];
      const oy = [540, 800, 280, 300][i];
      return (
        <AbsoluteFill key={i} style={{background: b.bg, clipPath: i === 0 ? undefined : `circle(${r}px at ${ox}px ${oy}px)`}}>
          <Floaters t={t} seed={`h${i}`} n={12} colors={b.bg === WHITE ? [ORANGE, NAVY] : [WHITE]} op={0.6} />
          <Cam t={t} a={b.at} b={b.at + 1.4} k={1.6}>
            <KText t={t} at={b.at + 0.04} words={b.words} size={b.size} color={b.fg} y={540} id={`hk${i}`} stagger={0.1} pop={0.05} lh={1.0} />
          </Cam>
          {i === 3 &&
            [0, 1, 2].map((j) => {
              const s = sp(t, 2.55 + j * 0.2, 8, 200);
              if (t < 2.55 + j * 0.2) return null;
              return (
                <div key={j} style={{position: 'absolute', left: [200, 1380, 1400][j], top: [110, 90, 850][j] + Math.sin(t * 2 + j) * 12, transform: `scale(${s}) rotate(${[-8, 6, -4][j] + Math.sin(t * 9 + j) * 2}deg)`, background: '#DCF8C6', color: '#1A2A1A', fontFamily: F, fontWeight: 600, fontSize: 32, padding: '16px 26px', borderRadius: 22, boxShadow: '0 12px 30px rgba(0,0,0,0.18)'}}>
                  {['Kak, brownie ada lagi?', 'Bila boleh pickup ya?', 'Dah transfer, check ye!'][j]}
                  <span style={{display: 'block', fontSize: 18, opacity: 0.5, textAlign: 'right'}}>✓✓ 11:4{j}</span>
                </div>
              );
            })}
        </AbsoluteFill>
      );
    })}
  </AbsoluteFill>
);

const Hero: React.FC<{t: number}> = ({t}) => {
  const ph = eo(t, T.hero, T.hero + 0.75);
  const sw = sp(t, T.hero + 0.05, 12, 120, 0.8);
  const bob = (p: number, a = 12) => Math.sin((t + p) * 2.0) * a;
  return (
    <AbsoluteFill style={{background: WHITE, overflow: 'hidden'}}>
      <Floaters t={t} seed="hero" n={16} colors={[ORANGE, NAVY]} op={0.5} />
      <Cam t={t} a={T.hero} b={T.split + 0.4} k={1.2}>
        <div style={{position: 'absolute', left: 960 - 520, top: 300, width: 1040, height: 1040, borderRadius: '50%', background: `radial-gradient(circle, ${NAVY2} 0%, ${NAVY} 70%)`, transform: `scale(${(0.4 + 0.6 * eo(t, T.hero, T.hero + 0.8)) * (1 + 0.015 * Math.sin(t * 2.2) + 0.012 * beat(t))})`}} />
        <Ribbon t={t} t0={T.hero} dur={0.9} color={ORANGE} width={150} opacity={0.92} d={(w) => `M -200 ${980 + w * 30} C 300 ${700 - w * 40}, 600 ${1150 + w * 30}, 960 ${900 - w * 20} S 1600 ${620 + w * 40}, 2150 ${820 - w * 30}`} />
        <KText t={t} at={T.hero + 0.2} words={[['BiteHaus', ORANGE], 'solved', 'it.']} size={100} color={INK} y={135} id="hero" stagger={0.14} />
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${Math.sin(t * 0.8) * -18}px)`}}>
          <Photo src="pandan.jpg" w={380} style={{left: 250 - (1 - eo(t, T.hero + 0.3, T.hero + 0.9)) * 600, top: 430 + bob(0), transform: `perspective(900px) rotateY(${14 + Math.sin(t * 1.3) * 6}deg) rotate(${-8 + Math.sin(t * 1.1) * 2}deg)`}} />
          <Photo src="tiramisu.jpg" w={360} style={{left: 1300 + (1 - eo(t, T.hero + 0.4, T.hero + 1.0)) * 600, top: 470 + bob(1.3), transform: `perspective(900px) rotateY(${-14 + Math.sin(t * 1.2 + 1) * 6}deg) rotate(${7 + Math.sin(t * 1.3) * 2}deg)`}} />
        </div>
        <P3 x={960 - 190} y={225 + (1 - ph) * 900 + bob(0.6, 8)} ry={(1 - sw) * 45 - 7 + Math.sin(t * 1.1) * 5} rx={(1 - sw) * 25 + 4} rz={(1 - sw) * -8}>
          <Phone w={380} glare={lin(t, T.hero, T.split)} ui={<><MenuScroll t={t} a={4.15} b={5.6} /><Ripple t={t} at={5.95} x={540} y={560} s={1.8} /></>} />
        </P3>
      </Cam>
    </AbsoluteFill>
  );
};

const Card: React.FC<{t: number; x: number; on: number; title: string; sub: string; icon: React.ReactNode; enter: number; side: number}> = ({t, x, on, title, sub, icon, enter, side}) => {
  const k = sp(t, enter, 11, 150);
  const float = Math.sin(t * 1.8 + side * 2) * 10;
  const glow = on * (0.5 + 0.5 * beat(t));
  return (
    <div style={{position: 'absolute', left: x, top: 330 + float, perspective: 1400}}>
      <div style={{position: 'relative', width: 560, height: 470, borderRadius: 40, background: WHITE, border: `5px solid ${on > 0.5 ? ORANGE : '#E6E8F0'}`, boxShadow: `0 ${20 + 24 * on}px ${50 + 40 * on}px rgba(31,43,92,${0.12 + 0.18 * on}), 0 0 ${60 * glow}px rgba(247,128,30,${0.45 * glow})`, transform: `translateY(${(1 - k) * 260 - on * 18}px) rotateY(${(1 - k) * side * 40 + side * (8 - 8 * on) + Math.sin(t * 1.2 + side) * 3}deg) rotateX(${(1 - k) * 25 + 4}deg) scale(${(0.94 + 0.08 * on) * (0.7 + 0.3 * k)})`, opacity: Math.min(1, k * 1.5) * (0.6 + 0.4 * Math.max(on, 0.35)), overflow: 'hidden'}}>
        {icon}
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 70, textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 64, color: on > 0.5 ? ORANGE : INK, letterSpacing: 2}}>{title}</div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 34, textAlign: 'center', fontFamily: F, fontWeight: 600, fontSize: 28, color: '#6A7094'}}>{sub}</div>
      </div>
    </div>
  );
};
const Split: React.FC<{t: number}> = ({t}) => {
  const pick = eio(t, T.pick - 0.1, T.pick + 0.2) * (1 - eio(t, T.staying - 0.1, T.staying + 0.2));
  const del = eio(t, T.staying - 0.1, T.staying + 0.2);
  const route = eio(t, T.deliv, T.fan - 0.2);
  const rp = (u: number) => ({x: 90 + 380 * u, y: 230 - 120 * Math.sin(u * Math.PI * 0.9) + 40 * u});
  const sc = rp(route);
  return (
    <AbsoluteFill style={{background: '#F5F6FB', overflow: 'hidden'}}>
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(#DCE0EE 3px, transparent 3px)', backgroundSize: '48px 48px', backgroundPosition: `${-t * 30}px ${-t * 18}px`, opacity: 0.8}} />
      <Floaters t={t} seed="split" n={14} colors={[ORANGE, NAVY]} op={0.45} />
      <Cam t={t} a={T.split} b={T.fan + 0.4} k={1.1}>
        <Ribbon t={t} t0={T.split + 0.35} dur={0.9} tail={T.split + 1.1} color={NAVY} width={160} opacity={0.9} d={(w) => `M -200 ${900 + w * 30} C 500 ${650 - w * 40}, 700 ${1000 + w * 30}, 1100 ${760 - w * 30} S 1700 ${600 + w * 40}, 2150 860`} />
        <Ribbon t={t} t0={T.staying - 0.2} dur={0.9} tail={T.staying + 0.5} color={ORANGE} width={140} opacity={0.85} d={(w) => `M 2150 ${200 + w * 30} C 1500 ${420 - w * 40}, 1200 ${80 + w * 30}, 900 ${300 - w * 30} S 300 ${420 + w * 40}, -200 250`} />
        <KText t={t} at={T.split + 0.1} out={T.staying - 0.32} words={['Heading', 'out?', ['Pick', ORANGE], ['it', ORANGE], ['up.', ORANGE]]} size={76} color={INK} y={160} id="sp1" stagger={0.12} />
        <KText t={t} at={T.staying} words={['Staying', 'in?', ['Get', ORANGE], ['it', ORANGE], ['delivered.', ORANGE]]} size={76} color={INK} y={160} id="sp2" stagger={0.14} />
        <Card t={t} x={330} side={1} on={pick} enter={T.split + 0.15} title="PICKUP" sub="Ready at the counter"
          icon={
            <svg width={560} height={330} viewBox="0 0 560 330">
              <circle cx={280} cy={170} r={110 * (1 + 0.05 * pick * beat(t))} fill={pick > 0.5 ? ORANGE : NAVY} />
              <g fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" transform={`rotate(${Math.sin(t * 3) * 6 * pick} 280 170)`}>
                <path d="M 240 110 L 240 150 M 222 110 L 222 145 Q 222 170 240 170 Q 258 170 258 145 L 258 110 M 240 170 L 240 240" />
                <path d="M 320 240 L 320 110 Q 352 135 344 185 L 320 190" />
              </g>
            </svg>
          }
        />
        <Card t={t} x={1030} side={-1} on={del} enter={T.split + 0.3} title="DELIVERY" sub="Tracked live on the map"
          icon={
            <svg width={560} height={330} viewBox="0 0 560 330">
              <rect x={40} y={40} width={480} height={260} rx={26} fill="#EEF1FA" />
              {[0, 1, 2, 3].map((i) => (
                <path key={i} d={`M 40 ${90 + i * 60} L 520 ${70 + i * 66}`} stroke="#DDE2F2" strokeWidth={10} />
              ))}
              <path d={`M 90 230 ${Array.from({length: 21}, (_, i) => `L ${rp(i / 20).x} ${rp(i / 20).y}`).join(' ')}`} fill="none" stroke={ORANGE} strokeWidth={8} strokeDasharray="4 14" strokeDashoffset={-t * 40} strokeLinecap="round" opacity={0.4 + 0.6 * del} />
              <path d={`M 90 230 ${Array.from({length: 21}, (_, i) => `L ${rp((i / 20) * route).x} ${rp((i / 20) * route).y}`).join(' ')}`} fill="none" stroke={ORANGE} strokeWidth={8} strokeLinecap="round" />
              <g transform={`translate(${rp(1).x} ${rp(1).y - 30 - Math.abs(Math.sin(t * 4)) * 8 * del})`}>
                <path d="M 0 30 C -26 0 -22 -24 0 -24 C 22 -24 26 0 0 30 Z" fill={NAVY} />
                <circle cx={0} cy={-6} r={8} fill="#fff" />
              </g>
              <g transform={`translate(${sc.x} ${sc.y})`}>
                <circle r={30 + 10 * beat(t) * del} fill={ORANGE} opacity={0.25 * del} />
                <circle r={24} fill={del > 0.5 ? ORANGE : NAVY} />
                <g fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round">
                  <circle cx={-9} cy={7} r={5} />
                  <circle cx={10} cy={7} r={5} />
                  <path d="M -9 7 L 2 7 L 6 -8 L 12 -8 M 2 -1 L -6 -1" />
                </g>
              </g>
              {t > T.live - 0.1 && (
                <g transform={`translate(405 81) scale(${sp(t, T.live - 0.1, 8, 220)}) translate(-405 -81)`}>
                  <rect x={310} y={58} width={190} height={46} rx={23} fill={NAVY} />
                  <circle cx={334} cy={81} r={7 + 3 * beat(t)} fill="#4ADE80" />
                  <text x={350} y={90} fontFamily={F} fontWeight={700} fontSize={22} fill="#fff">LIVE · 8 min</text>
                </g>
              )}
            </svg>
          }
        />
        <Ripple t={t} at={T.pick + 0.05} x={610} y={560} s={0.9} />
        <Ripple t={t} at={T.staying + 0.1} x={1310} y={560} s={0.9} />
      </Cam>
    </AbsoluteFill>
  );
};

// Build-a-Box slots (box.jpg source px): centres of the 4 empty slots
const SLOTS = [
  {x: 308, y: 794, src: 'pandan.jpg', name: 'Pandan Layer', at: T.box + 0.15},
  {x: 770, y: 794, src: 'tiramisu.jpg', name: 'Tiramisu', at: T.box + 0.42},
  {x: 308, y: 1278, src: 'brownie.jpg', name: 'Brownie', at: T.box + 0.69},
  {x: 770, y: 1278, src: 'lava.jpg', name: 'Choc Lava', at: T.box + 0.96},
];
const BoxUI: React.FC<{t: number}> = ({t}) => {
  const n = SLOTS.filter((s) => t >= s.at).length;
  const full = eo(t, SLOTS[3].at + 0.2, SLOTS[3].at + 0.5);
  return (
    <>
      {SLOTS.map((s, i) => {
        if (t < s.at) return null;
        const k = sp(t, s.at, 8, 220, 0.5);
        return (
          <div key={i} style={{position: 'absolute', left: s.x - 195, top: s.y - 205, width: 390, height: 410, borderRadius: 34, background: WHITE, boxShadow: '0 10px 24px rgba(0,0,0,0.12)', transform: `scale(${k})`, overflow: 'hidden'}}>
            <Img src={staticFile(`bitehaus/${s.src}`)} style={{position: 'absolute', left: 18, top: 18, width: 354, height: 300, objectFit: 'cover', borderRadius: 24}} />
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 30, textAlign: 'center', fontFamily: F, fontWeight: 600, fontSize: 36, color: INK}}>{s.name}</div>
          </div>
        );
      })}
      {SLOTS.map((s, i) => (
        <Ripple key={i} t={t} at={s.at} x={s.x} y={s.y} s={2.2} />
      ))}
      <div style={{position: 'absolute', left: 770, top: 484, width: 250, height: 48, background: '#FDEBDD', fontFamily: F, fontWeight: 600, fontSize: 30, color: n === 4 ? ORANGE : '#8A7F78', textAlign: 'right'}}>{n} of 4 filled</div>
      <div style={{position: 'absolute', left: 46, top: 1994, width: 988, height: 150, borderRadius: 80, background: ORANGE, opacity: full, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F, fontWeight: 700, fontSize: 46, color: WHITE, transform: `scale(${0.9 + 0.1 * full})`}}>Add box to cart</div>
    </>
  );
};
const Fan: React.FC<{t: number}> = ({t}) => {
  const fan = (i: number) => sp(t, T.fan + 0.3 + i * 0.1, 11, 120, 0.8);
  const marks = [T.fan + 0.6, T.box - 0.05, T.ar - 0.05, 99];
  const focus = t < marks[1] ? 0 : t < marks[2] ? 1 : 2;
  const fk = (i: number) => eio(t, marks[i], marks[i] + 0.35) * (1 - eio(t, marks[i + 1], marks[i + 1] + 0.35));
  const cfg = [
    {x: -470, r: -13, y: 70, side: -1},
    {x: 0, r: 0, y: 0, side: 0},
    {x: 470, r: 13, y: 70, side: 1},
  ];
  const order = focus === 0 ? [2, 1, 0] : focus === 1 ? [0, 2, 1] : [0, 1, 2];
  const cheese = sp(t, T.ar + 0.45, 10, 120, 0.8);
  const wave = (w: number) => `M 0 ${860 + w * 30} C 500 ${780 - w * 30}, 1300 ${960 + w * 25}, 1920 ${840 - w * 20} L 1920 1080 L 0 1080 Z`;
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, ${NAVY2} 0%, ${NAVY} 65%)`, overflow: 'hidden'}}>
      <Floaters t={t} seed="fan" n={22} colors={[WHITE, ORANGE]} op={0.5} />
      <Cam t={t} a={T.fan} b={T.pay + 0.4} k={1.1}>
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <path d={wave(Math.sin(t * 1.4))} fill="#F5F6FB" />
        </svg>
        <KText t={t} at={T.fan + 0.15} out={T.box - 0.3} words={['pick', 'your', ['favorite', ORANGE]]} size={88} color={WHITE} y={130} id="f1" />
        <KText t={t} at={T.box} out={T.ar - 0.3} words={['build', 'your', ['box', ORANGE]]} size={88} color={WHITE} y={130} id="f2" />
        <KText t={t} at={T.ar} words={['view', 'it', 'in', ['3D', ORANGE], ['&', ORANGE], ['AR', ORANGE]]} size={88} color={WHITE} y={130} id="f3" stagger={0.08} />
        {order.map((i) => {
          const c = cfg[i];
          const k = fan(i);
          const f = fk(i);
          const bob = Math.sin(t * 1.7 + i * 1.9) * 10;
          return (
            <P3 key={i} x={960 - 170 + c.x * k} y={230 + c.y + (1 - k) * 800 - f * 40 + bob} ry={c.side * (1 - k) * 60 + c.side * 10 * (1 - f) + Math.sin(t * 1.1 + i) * 4} rx={(1 - k) * 30 + 3} rz={c.r * k * (1 - 0.7 * f)} s={0.92 + 0.14 * f} z={f > 0.5 ? 5 : i === 1 ? 3 : 1} op={Math.min(1, k * 2)}>
              {i === 0 && <Phone w={340} glare={lin(t, T.fan, T.pay)} ui={<MenuScroll t={t} a={T.fan + 0.6} b={T.box - 0.15} />} />}
              {i === 1 && <Phone w={340} src="box.jpg" glare={lin(t, T.fan, T.pay)} ui={<BoxUI t={t} />} />}
              {i === 2 && (
                <Phone w={340} src="ar.jpg" glare={lin(t, T.fan, T.pay)}
                  ui={t > T.ar + 0.2 ? <div style={{position: 'absolute', left: 160, top: 1160, width: 760, height: 240, borderRadius: '50%', border: `10px solid ${ORANGE}`, opacity: 0.6 * eo(t, T.ar + 0.2, T.ar + 0.5), transform: `scale(${0.9 + 0.1 * Math.sin(t * 5)})`}} /> : undefined}
                />
              )}
            </P3>
          );
        })}
        {t > T.ar + 0.4 && (
          <>
            <div style={{position: 'absolute', left: 1260, top: 905, width: 420, height: 64, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(8,12,40,0.55) 0%, rgba(8,12,40,0.28) 45%, rgba(8,12,40,0) 72%)', filter: 'blur(6px)', opacity: Math.min(1, cheese) * (0.85 - 0.2 * Math.sin(t * 2.4)), transform: `scale(${(0.6 + 0.4 * Math.min(1, cheese)) * (1 - 0.08 * Math.sin(t * 2.4))}, 1)`, zIndex: 8}} />
            <div style={{position: 'absolute', left: 1230, top: 470, width: 460, zIndex: 9, perspective: 1100, transform: `translateY(${(1 - cheese) * 220 - Math.sin(t * 2.4) * 12}px) scale(${0.3 + 0.7 * cheese})`, opacity: Math.min(1, cheese * 1.5)}}>
              <div style={{transform: `rotateY(${-28 + 56 * (0.5 + 0.5 * Math.sin((t - T.ar) * 1.5))}deg) rotateX(${8 + Math.sin(t * 1.9) * 6}deg) rotateZ(${Math.sin(t * 1.3) * 3}deg)`, filter: 'drop-shadow(0 14px 14px rgba(0,0,0,0.25))'}}>
                <Img src={staticFile('bitehaus/cheese.png')} style={{width: '100%'}} />
              </div>
              <div style={{position: 'absolute', left: -40, top: -50, background: ORANGE, color: WHITE, fontFamily: F, fontWeight: 700, fontSize: 30, padding: '10px 24px', borderRadius: 999, transform: `scale(${sp(t, T.ar + 0.7, 8, 220)})`, boxShadow: `0 0 ${30 * beat(t)}px rgba(247,128,30,0.8)`}}>3D · AR</div>
            </div>
          </>
        )}
      </Cam>
    </AbsoluteFill>
  );
};

const TIERS = ['Petite', 'Douce', 'Délice', 'Prestige', 'Elite'];
const tierAt = (i: number) => T.rewards + 0.45 + i * 0.36;
const Pay: React.FC<{t: number}> = ({t}) => {
  const sl = Math.min(1, sp(t, T.pay + 0.05, 12, 110, 0.8));
  const flip = eio(t, T.rewards - 0.2, T.rewards + 0.25);
  const lvl = TIERS.reduce((a, _, i) => (t >= tierAt(i) ? i : a), -1);
  const shape = (w: number) => `M ${1920 - 900 * sl} -50 C ${1500 - 400 * sl + w * 40} 300, ${1900 - 700 * sl - w * 50} 700, ${1500 - 300 * sl + w * 30} 1130 L 2000 1130 L 2000 -50 Z`;
  return (
    <AbsoluteFill style={{background: NAVY, overflow: 'hidden'}}>
      <Floaters t={t} seed="pay" n={16} colors={[WHITE, ORANGE]} op={0.4} />
      <Cam t={t} a={T.pay} b={T.punch + 0.4} k={1}>
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <path d={shape(Math.sin(t * 1.3))} fill={WHITE} />
        </svg>
        <KText t={t} at={T.pay + 0.15} words={['Make', 'it', '\n', ['yours.', ORANGE]]} size={140} color={WHITE} x={150} y={430} align="left" id="pay" stagger={0.13} lh={1.02} />
        {t < T.rewards + 0.15 ? (
          <div style={{position: 'absolute', left: 150, top: 640, display: 'flex', gap: 22, opacity: 1 - eo(t, T.rewards - 0.1, T.rewards + 0.15)}}>
            {[
              ['FPX Online Banking', T.fpx],
              ['DuitNow QR', T.duit],
            ].map(([s, at]) => {
              const k = sp(t, at as number, 8, 220);
              return (
                <div key={s as string} style={{transform: `translateY(${(1 - Math.min(1, k)) * 30}px) scale(${k})`, background: ORANGE, color: WHITE, fontFamily: F, fontWeight: 700, fontSize: 34, padding: '14px 30px', borderRadius: 999, boxShadow: `0 0 ${36 * beat(t)}px rgba(247,128,30,0.7)`}}>
                  {s as string}
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{position: 'absolute', left: 150, top: 640}}>
            <div style={{position: 'absolute', left: 60, top: 27, height: 6, width: 600, background: 'rgba(255,255,255,0.2)', borderRadius: 3}} />
            <div style={{position: 'absolute', left: 60, top: 27, height: 6, width: 600 * eio(t, tierAt(0), tierAt(4)), background: ORANGE, borderRadius: 3, boxShadow: '0 0 12px rgba(247,128,30,0.9)'}} />
            {TIERS.map((s, i) => {
              const k = sp(t, T.rewards + 0.15 + i * 0.07, 9, 200);
              const on = t >= tierAt(i);
              const cur = lvl === i;
              const pulse = eo(t, tierAt(i), tierAt(i) + 0.5);
              const sc = (cur ? 1.1 + 0.1 * (1 - pulse) : 1) * k;
              return (
                <div key={s} style={{position: 'absolute', left: i * 150, top: 0, transform: `scale(${sc})`}}>
                  {on && pulse < 1 && <div style={{position: 'absolute', left: -14, top: -14, right: -14, bottom: -14, borderRadius: 999, border: `4px solid ${ORANGE}`, opacity: 1 - pulse, transform: `scale(${1 + 0.5 * pulse})`}} />}
                  <div style={{background: on ? ORANGE : NAVY, border: `2px solid ${on ? ORANGE : 'rgba(255,255,255,0.35)'}`, color: WHITE, fontFamily: F, fontWeight: 700, fontSize: 26, width: 136, textAlign: 'center', padding: '12px 0', borderRadius: 999, boxShadow: cur ? `0 0 ${30 + 30 * beat(t)}px rgba(247,128,30,0.85)` : on ? '0 0 14px rgba(247,128,30,0.4)' : undefined}}>{s}</div>
                </div>
              );
            })}
          </div>
        )}
        <KText t={t} at={T.rewards + 0.2} words={['Earn', 'rewards', 'every', 'tier']} size={36} weight={600} color="#C9D0EE" x={150} y={760} align="left" id="earn" stagger={0.07} pop={0} />
        <P3 x={1180} y={110 + (1 - sl) * 900 + Math.sin(t * 1.6) * 9} ry={-18 + Math.sin(t * 0.9) * 6 + (1 - sl) * -40 + 180 * flip} rx={4 + Math.sin(t * 1.2) * 3} rz={6 - 12 * flip}>
          <div style={{position: 'relative', width: 400, height: 824, transformStyle: 'preserve-3d'}}>
            <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden'}}>
              <Phone src="checkout.jpg" w={400} glare={lin(t, T.pay, T.rewards)} ui={<Ripple t={t} at={T.tap} x={748} y={2062} s={2.2} color={WHITE} />} />
            </div>
            <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)'}}>
              <Phone src="rewards.jpg" w={400} glare={lin(t, T.rewards, T.punch)}
                ui={TIERS.map((_, i) => {
                  if (t < tierAt(i)) return null;
                  const r = eo(t, tierAt(i), tierAt(i) + 0.45);
                  return <div key={i} style={{position: 'absolute', left: 180 + i * 180 - 56, top: 700 - 56, width: 112, height: 112, borderRadius: '50%', border: `8px solid ${ORANGE}`, boxShadow: `0 0 ${40 * (1 - r) + 16}px rgba(247,128,30,0.9)`, transform: `scale(${1 + 0.4 * (1 - r)})`, boxSizing: 'border-box'}} />;
                })}
              />
            </div>
          </div>
        </P3>
      </Cam>
    </AbsoluteFill>
  );
};

const PUNCH = [
  {w: 'tap', at: T.tapw, bg: NAVY, fg: WHITE, ox: 960, oy: 540},
  {w: 'order', at: T.order, bg: WHITE, fg: INK, ox: 1500, oy: 300},
  {w: 'done', at: T.done, bg: ORANGE, fg: WHITE, ox: 400, oy: 800},
];
const Punch: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: NAVY}}>
    {PUNCH.map((b, i) => {
      if (t < b.at - 0.08) return null;
      if (i < 2 && t > PUNCH[i + 1].at + 0.3) return null;
      const r = eo(t, b.at - 0.08, b.at + 0.2) * 2300;
      const s = sp(t, b.at - 0.04, 8, 230, 0.5);
      const s0 = sp(t - 1 / FPS, b.at - 0.04, 8, 230, 0.5);
      const blur = Math.min(18, Math.abs(s - s0) * 60);
      return (
        <AbsoluteFill key={i} style={{background: b.bg, clipPath: i === 0 ? undefined : `circle(${r}px at ${b.ox}px ${b.oy}px)`}}>
          <Floaters t={t} seed={`p${i}`} n={10} colors={b.bg === WHITE ? [ORANGE, NAVY] : [WHITE]} op={0.5} />
          <Cam t={t} a={b.at} b={b.at + 0.8} k={2}>
            <MB id={`pu${i}`} x={blur} y={blur * 0.3} />
            <div style={{position: 'absolute', left: 960, top: 540, transform: `translate(-50%,-50%) scale(${(2.2 - 1.2 * s) * (1 + 0.05 * beat(t))})`, fontFamily: F, fontWeight: 800, fontSize: 360, color: b.fg, letterSpacing: -14, lineHeight: 1, filter: mbf(`pu${i}`, blur, blur * 0.3), opacity: Math.min(1, s * 2)}}>{b.w}</div>
          </Cam>
          {i === 0 && <Ripple t={t} at={T.tapw + 0.05} x={1250} y={680} s={1.4} />}
          {i === 2 && (
            <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
              <path d="M 1430 560 L 1490 620 L 1610 480" fill="none" stroke={WHITE} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${eo(t, T.done + 0.15, T.done + 0.45)} 2`} />
            </svg>
          )}
        </AbsoluteFill>
      );
    })}
  </AbsoluteFill>
);

const Logo: React.FC<{s: number}> = ({s}) => (
  <div style={{width: 300 * s, height: 300 * s, borderRadius: 76 * s, background: NAVY, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 30px 60px rgba(31,43,92,0.3)', position: 'relative'}}>
    <svg width={190 * s} height={190 * s} viewBox="0 0 100 100">
      <path d="M 18 44 L 82 44 L 82 84 Q 82 88 78 88 L 22 88 Q 18 88 18 84 Z" fill={ORANGE} />
      <path d="M 14 36 L 86 36 L 86 46 L 14 46 Z" fill="#FFB36B" />
      <path d="M 50 36 C 40 18 26 22 34 32 M 50 36 C 60 18 74 22 66 32" fill="none" stroke="#FFB36B" strokeWidth={6} strokeLinecap="round" />
      <path d="M 18 66 L 82 66" stroke="#FFFFFF" strokeWidth={4} opacity={0.7} />
      <circle cx={84} cy={88} r={12} fill={NAVY} />
      <circle cx={74} cy={92} r={7} fill={NAVY} />
    </svg>
  </div>
);
const End: React.FC<{t: number}> = ({t}) => {
  const lg = sp(t, T.end + 0.15, 9, 150, 0.7);
  const BITE = 27.47; // crunch SFX onset
  const bt = t - BITE;
  const squash = bt > 0 ? Math.exp(-bt * 7) * Math.sin(bt * 40) * 0.06 : 0;
  return (
    <AbsoluteFill style={{background: WHITE, overflow: 'hidden'}}>
      <Floaters t={t} seed="end" n={14} colors={[ORANGE, NAVY]} op={0.35} />
      <Cam t={t} a={T.end} b={30} k={1}>
        <Ribbon t={t} t0={T.end} dur={1.2} color="#FDE3CC" width={120} d={(w) => `M 1500 -100 C ${1300 + w * 60} 300, ${1900 - w * 60} 500, 1650 1200`} />
        <Ribbon t={t} t0={T.end + 0.2} dur={1.2} color="#E4E8F6" width={120} d={(w) => `M 1780 -100 C ${1600 - w * 50} 400, ${2100 + w * 50} 600, 1900 1200`} />
        <Ribbon t={t} t0={T.end + 0.1} dur={1.2} color="#FDE3CC" width={100} d={(w) => `M -100 900 C ${200 + w * 40} 700, ${250 - w * 40} 1100, 500 1200`} />
        <div style={{position: 'absolute', left: 390, top: 370 + Math.sin(t * 2) * 10, transform: `scale(${lg * (1 + 0.02 * beat(t)) * (1 - squash)}, ${lg * (1 + 0.02 * beat(t)) * (1 + squash)}) rotate(${(1 - Math.min(1, lg)) * -25 + Math.sin(t * 1.4) * 2.5}deg)`}}>
          <div style={{position: 'relative', width: 340, height: 340, borderRadius: 96, overflow: 'hidden', boxShadow: '0 30px 60px rgba(31,43,92,0.3)'}}>
            <Img src={staticFile('bitehaus/logo.jpg')} style={{width: '100%', height: '100%'}} />
            {/* bite taken out of the top-right corner on the crunch */}
            {bt > 0 &&
              [
                [318, 22, 58],
                [262, -8, 46],
                [350, 82, 46],
              ].map(([x, y, r], i) => {
                const k = sp(t, BITE + i * 0.02, 14, 400, 0.4);
                return <div key={i} style={{position: 'absolute', left: x - r * k, top: y - r * k, width: 2 * r * k, height: 2 * r * k, borderRadius: '50%', background: WHITE}} />;
              })}
          </div>
          {bt > 0 &&
            bt < 1.2 &&
            Array.from({length: 14}, (_, i) => {
              const ang = -Math.PI * 0.15 - random(`cr${i}`) * Math.PI * 0.7;
              const v = 280 + random(`cv${i}`) * 380;
              const x = 330 + Math.cos(ang) * v * bt;
              const y = 30 + Math.sin(ang) * v * bt + 900 * bt * bt;
              const sz = 8 + random(`cs${i}`) * 14;
              return <div key={i} style={{position: 'absolute', left: x, top: y, width: sz, height: sz * 0.8, borderRadius: '40%', background: i % 3 ? '#D9A066' : '#B87A40', transform: `rotate(${bt * 600 * (i % 2 ? 1 : -1)}deg)`, opacity: 1 - lin(bt, 0.8, 1.2)}} />;
            })}
        </div>
        <KText t={t} at={T.end + 0.35} words={['BiteHaus']} size={56} color={ORANGE} x={820} y={420} align="left" id="e0" pop={0} />
        <KText t={t} at={25.8} words={['Your', 'dessert.']} size={110} color={INK} x={820} y={515} align="left" id="e1" stagger={0.15} />
        <KText t={t} at={26.74} words={['Your', 'way.']} size={110} color={ORANGE} x={820} y={630} align="left" id="e2" stagger={0.15} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ---------- scene stack + transitions ---------- */
const Layer: React.FC<{style?: React.CSSProperties; children: React.ReactNode}> = ({style, children}) => <AbsoluteFill style={{overflow: 'hidden', ...style}}>{children}</AbsoluteFill>;

export const BiteHausVideo: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const L: React.ReactNode[] = [];
  // Hero → Split wipe: a wavy orange slab with navy edges sweeps left → right; scenes swap when it is centred
  const off = interpolate(t, [6.1, 6.76], [-3000, 3000], {...cl, easing: Easing.inOut(Easing.sin)});
  const swapped = t >= 6.43 && off >= 0;

  // Hook → Hero: zoom-through (hook blasts toward the camera, hero settles in from 1.35×)
  if (t >= 3.28 && !swapped && t < 6.8) {
    const zi = eo(t, 3.3, 3.8);
    L.push(<Layer key="hero" style={{transform: `scale(${1.35 - 0.35 * zi})`}}><Hero t={t} /></Layer>);
  }
  if (t < 3.5) {
    const z = ei(t, 3.18, 3.5);
    L.push(<Layer key="hook" style={{transform: `scale(${1 + 5 * z})`, transformOrigin: '50% 52%', opacity: 1 - lin(t, 3.34, 3.48), filter: z > 0.02 ? `blur(${z * 14}px)` : undefined}}><Hook t={t} /></Layer>);
  }
  // Hero → Split: orange ribbon wipe (overlay below), swap at full cover (6.45)
  // Split → Fan: navy circle grows out of the delivery pin and becomes the next background
  const circ = eio(t, 11.22, 11.7);
  if (swapped && t < 11.72) L.push(<Layer key="split" style={{transform: `scale(${1 + 0.08 * circ})`}}><Split t={t} /></Layer>);
  // Fan → Pay: whip-pan with horizontal motion blur
  const w = eio(t, 16.22, 16.58);
  const bx = Math.min(60, Math.abs(w - eio(t - 1 / fps, 16.22, 16.58)) * 900);
  if (t >= 11.22 && t < 16.6) {
    L.push(
      <Layer key="fan" style={{clipPath: circ < 1 ? `circle(${circ * 2100}px at 1500px 560px)` : undefined, transform: w > 0 ? `translateX(${-2100 * w}px)` : undefined, filter: mbf('whf', bx, 0)}}>
        <MB id="whf" x={bx} y={0} />
        <Fan t={t} />
      </Layer>,
    );
  }
  // Pay → Punch: zoom into the phone screen
  if (t >= 16.22 && t < 22) {
    const zp = ei(t, 21.6, 21.95);
    L.push(
      <Layer key="pay" style={{transform: `translateX(${2100 * (1 - w)}px) scale(${1 + 7 * zp})`, transformOrigin: '1390px 520px', filter: mbf('whp', bx, 0)}}>
        <MB id="whp" x={bx} y={0} />
        <Pay t={t} />
      </Layer>,
    );
  }
  if (t >= 21.82 && t < 24.72) L.push(<Layer key="punch" style={{opacity: lin(t, 21.82, 21.94), transform: `scale(${1 - 0.12 * ei(t, 24.2, 24.65)})`}}><Punch t={t} /></Layer>);
  // Punch → End: white circle expands from the checkmark
  if (t >= 24.22) {
    const c = eio(t, 24.22, 24.7);
    L.push(<Layer key="end" style={{clipPath: c < 1 ? `circle(${c * 2200}px at 1520px 540px)` : undefined}}><End t={t} /></Layer>);
  }

  const fade = lin(t, BITEHAUS_S - 0.45, BITEHAUS_S);
  return (
    <AbsoluteFill style={{background: WHITE}}>
      {L}
      {t > 6.1 && t < 6.76 && (
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <g transform={`translate(${960 + off} 0)`}>
            <path d="M -2000 -100 C -1800 300, -2200 700, -1950 1180 L -1600 1180 C -1850 700, -1450 300, -1650 -100 Z" fill={NAVY} />
            <path d="M -1700 -100 C -1500 300, -1900 700, -1650 1180 L 1650 1180 C 1900 700, 1500 300, 1700 -100 Z" fill={ORANGE} />
            <path d="M 1650 -100 C 1850 300, 1450 700, 1700 1180 L 2050 1180 C 1800 700, 2200 300, 2000 -100 Z" fill={NAVY} />
          </g>
        </svg>
      )}
      <AbsoluteFill style={{background: WHITE, opacity: fade}} />
      <Audio src={staticFile('bitehaus/audio.mp3')} />
    </AbsoluteFill>
  );
};
