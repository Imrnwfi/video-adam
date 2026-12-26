// Usmile2 — Style 2 (new): warm illustrated explainer, two toothpastes (usmile Optical White + Strength White).
// Characters Farah & Aiman shown as mouth close-ups. Hard cuts every ~2–3s with slow push-ins (Ken Burns),
// particles moving on the "enamel stage", top captions with a selected-text keyword box, coloured pill labels.
// Claims only as the user's script/plan says them. The lab report sheet is deliberately unreadable.
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import captions from './captions-usmile2.json';
import {Bact, Ball, BallDefs, Bokeh, Enzyme, KopitiamBg, Magnifier, Mouth, ReportSheet, rr, ss, Stage, STAGE_TOP, Sugar, Svg, TableBg, ToothSection, TubeImg, Vignette, WarmDarkBg, WindowBg} from './s2b/art2';
import {Callout2, CaptionSel, Disclaimer2, NameTag, Pill2, TimeCtx, W2} from './s2b/ui2b';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';

export const USMILE2_S = 59.8;
/* scene timeline was laid out on the first VO (1.1x, 0.35s gaps). The final VO is tighter (1.24x, 0.14s gaps):
   map real time → scene time per VO line so every hard-coded cue stays on its word. */
const OLD: [number, number][] = [[0.0, 4.97], [5.28, 7.07], [7.39, 11.65], [11.97, 15.86], [16.18, 22.47], [22.79, 25.87], [26.19, 31.49], [31.81, 34.07], [34.39, 37.09], [37.41, 42.64], [42.96, 48.47], [48.79, 56.13], [56.45, 60.23], [60.54, 62.6], [62.92, 64.34], [64.66, 67.24], [67.55, 69.72]];
const NEW: [number, number][] = [[0.0, 4.404], [4.517, 6.1], [6.213, 10.0], [10.113, 13.561], [13.674, 19.254], [19.367, 22.104], [22.217, 26.918], [27.031, 29.04], [29.153, 31.546], [31.659, 36.304], [36.417, 41.304], [41.417, 47.93], [48.042, 51.394], [51.507, 53.33], [53.443, 54.705], [54.818, 57.104], [57.217, 59.139]];
const warp = (t: number, A: [number, number][], B: [number, number][]) => {
  const xs = A.flat(),
    ys = B.flat();
  if (t <= xs[0]) return ys[0] + (t - xs[0]);
  for (let i = 0; i < xs.length - 1; i++) if (t <= xs[i + 1]) return ys[i] + ((t - xs[i]) * (ys[i + 1] - ys[i])) / Math.max(1e-6, xs[i + 1] - xs[i]);
  return ys[ys.length - 1] + (t - xs[xs.length - 1]) * ((ys[ys.length - 1] - ys[ys.length - 2]) / (xs[xs.length - 1] - xs[xs.length - 2]));
};
export const toScene = (t: number) => warp(t, NEW, OLD);
const toReal = (t: number) => warp(t, OLD, NEW);
const words = captions as W2[];
const KEYS = ['empat kali', 'belah', 'Belah?', 'enamel.', 'kuning.', 'teh.', 'celah halus', 'Optical White', 'tiga jenis', 'leraikan', 'tembus', 'Zarah ungu', 'lawan', 'cerah.', 'melekit.', 'plak!', 'Bakteria', 'asid.', 'larut', 'Strength White.', 'Baking soda,', 'pH.', 'Pirofosfat', 'Fluorida', 'tahan asid.', 'laporan', '10 hari', 'ungu!', 'putih!', 'doktor gigi', 'sale', 'beg'].map((k) => k.split(' '));
const OPT = staticFile('usmile2/optical.png');
const STR = staticFile('usmile2/strength.png');
const A_OPT = 719 / 2016,
  A_STR = 717 / 1990;
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const DISC = 'Ilustrasi. Kesan berbeza bagi setiap individu.';
/* 0…1 while a VO line's words are being spoken (drives lip movement) */
const speaking = (t: number, line: number) => (words.some((w) => w.line === line && t >= w.start - 0.03 && t <= w.end + 0.03) ? 1 : 0);

/* falling particle: from y0 to y1 between t0 and t0+d (eased), then rests */
const fall = (t: number, t0: number, d: number, y0: number, y1: number) => y0 + (y1 - y0) * ss(t0, t0 + d, t);

/* ---------- small extra art ---------- */
const TeaGlass: React.FC<{t: number}> = ({t}) => (
  <g transform="translate(540 1180)">
    <defs>
      <linearGradient id="tea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#C8864A" />
        <stop offset="1" stopColor="#7A4320" />
      </linearGradient>
    </defs>
    <ellipse cx={0} cy={330} rx={260} ry={40} fill="#000" opacity={0.25} style={{filter: 'blur(10px)'}} />
    <path d="M -210 -360 L 210 -360 L 175 320 Q 0 350 -175 320 Z" fill="#FFFFFF" opacity={0.18} stroke="#FFFFFF" strokeWidth={6} strokeOpacity={0.5} />
    <path d="M -196 -230 L 196 -230 L 172 300 Q 0 330 -172 300 Z" fill="url(#tea)" />
    <path d="M -196 -230 L 196 -230 L 194 -190 Q 0 -165 -194 -190 Z" fill="#E9C9A0" />
    {Array.from({length: 18}, (_, i) => (
      <circle key={i} cx={-170 + rr(i + 5) * 340} cy={-215 + rr(i + 6) * 20} r={5 + rr(i + 7) * 7} fill="#F6E4C8" />
    ))}
    <rect x={-170} y={-340} width={26} height={620} rx={13} fill="#FFFFFF" opacity={0.25} />
    {/* steam */}
    {[0, 1, 2].map((k) => (
      <path key={k} d={`M ${-60 + k * 60} -380 q 30 -60 0 -120 q -30 -60 0 -120`} stroke="#FFFFFF" strokeWidth={14} fill="none" opacity={0.18 + 0.1 * Math.sin(t * 2 + k)} style={{filter: 'blur(6px)'}} transform={`translate(${Math.sin(t * 1.5 + k) * 10} 0)`} />
    ))}
  </g>
);
const Kuih: React.FC = () => (
  <g transform="translate(540 1720)">
    <ellipse cx={0} cy={60} rx={520} ry={90} fill="#F4F1EA" />
    <ellipse cx={0} cy={50} rx={480} ry={70} fill="#FFFFFF" />
    {[-260, -90, 80, 250].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={-10} r={78} fill={i % 2 ? '#7DBE4A' : '#5FA436'} />
        <circle cx={x - 24} cy={-34} r={20} fill="#FFFFFF" opacity={0.3} />
        {Array.from({length: 26}, (_, k) => (
          <rect key={k} x={x - 60 + rr(k + i * 30) * 110} y={-80 + rr(k + i * 30 + 1) * 120} width={14} height={4} rx={2} fill="#FFFFFF" transform={`rotate(${rr(k + i) * 180} ${x} ${-10})`} />
        ))}
      </g>
    ))}
  </g>
);
const Laser: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const k = ss(t0, t0 + 0.6, t);
  if (t < t0) return null;
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <rect x={530} y={0} width={20} height={1920 * k} fill="#FFFFFF" style={{filter: 'blur(10px)'}} />
      <rect x={536} y={0} width={8} height={1920 * k} fill="#FFFFFF" />
      <circle cx={540} cy={1920 * k} r={40} fill="#FFFFFF" opacity={0.8} style={{filter: 'blur(12px)'}} />
    </g>
  );
};
const Sparkles: React.FC<{t: number; o: number; n?: number; seed?: number; area?: [number, number, number, number]}> = ({t, o, n = 10, seed = 0, area = [140, 700, 800, 600]}) => (
  <>
    {Array.from({length: n}, (_, i) => {
      const s = Math.abs(Math.sin(t * 3 + i * 1.7 + seed));
      return (
        <g key={i} opacity={o * s} transform={`translate(${area[0] + rr(i + seed * 50) * area[2]} ${area[1] + rr(i + seed * 50 + 1) * area[3]}) scale(${0.6 + s})`}>
          <path d="M 0 -30 L 6 -6 L 30 0 L 6 6 L 0 30 L -6 6 L -30 0 L -6 -6 Z" fill="#FFFFFF" />
        </g>
      );
    })}
  </>
);

/* ---------- shots ---------- */
type Shot = {from: number; to: number; kb?: [number, number, number, number, number, number]; draw: (t: number) => React.ReactNode; ui?: (t: number, W: (x: number, y: number) => [number, number]) => React.ReactNode};
const SHOTS: Shot[] = [
  /* 1 hook: Farah brushing 4x a day, still yellow */
  {
    from: 0,
    to: 2.3,
    kb: [1.0, 1.07, 0, 0, 0, -20],
    draw: (t) => <Mouth t={t} who="farah" yellow={0.75} brush={1} zoom={1.05} />,
    ui: () => (
      <>
        <NameTag text="FARAH" at={0.1} x={540} y={1400} />
        <Pill2 text="4X SEHARI" c="dark" at={0.9} y={1470} size={28} />
      </>
    ),
  },
  {
    from: 2.3,
    to: 3.7,
    kb: [1.0, 1.1, 0, 0, 0, 0],
    draw: (t) => <Mouth t={t} who="farah" yellow={0.8} zoom={1.75} cy={1150} />,
    ui: () => <Pill2 text="MASIH KUNING" c="yellow" at={2.9} y={1500} />,
  },
  /* laser splits the tooth */
  {
    from: 3.7,
    to: 5.25,
    kb: [1.05, 1.2, 0, 0, 0, 0],
    draw: (t) => (
      <>
        <Mouth t={t} who="farah" yellow={0.8} zoom={2.6} cy={1290} />
        <Laser t={t} t0={4.2} />
        <rect width={1080} height={1920} fill="#FFFFFF" opacity={ss(4.85, 5.1, t) * 0.85} />
      </>
    ),
  },
  /* "Hah? Belah?" */
  {
    from: 5.25,
    to: 7.2,
    kb: [1.0, 1.12, 0, 0, 0, 10],
    draw: (t) => <Mouth t={t} who="farah" yellow={0.75} open={ss(5.25, 5.45, t)} zoom={1.05} />,
    ui: () => <NameTag text="FARAH" at={5.3} x={540} y={1470} />,
  },
  /* 2 cross-section: enamel outside, dentin inside */
  {
    from: 7.2,
    to: 11.85,
    kb: [1.0, 1.16, 0, 0, 0, 120],
    draw: (t) => (
      <>
        <WarmDarkBg t={t} />
        <ToothSection t={t} />
      </>
    ),
    ui: (t, W) => (
      <>
        <Callout2 text="ENAMEL" at={7.86} from={W(820, 420)} to={[900, 560]} />
        <Callout2 text="DENTIN" at={9.4} from={W(700, 640)} to={[880, 820]} />
        <Pill2 text="WARNA ASAL: KUNING" c="yellow" at={11.0} y={1500} />
      </>
    ),
  },
  /* problem 1: tea */
  {
    from: 11.85,
    to: 13.6,
    kb: [1.0, 1.12, 0, 0, 0, 0],
    draw: (t) => (
      <>
        <KopitiamBg t={t} />
        <TeaGlass t={t} />
      </>
    ),
    ui: () => <Pill2 text="TEH" c="dark" at={13.08} y={1500} />,
  },
  {
    from: 13.6,
    to: 16.05,
    kb: [1.0, 1.12, 0, 0, 0, 40],
    draw: (t) => (
      <>
        <WarmDarkBg t={t} tint="#3A2416" />
        <Stage t={t} tea={ss(13.6, 14.3, t)} />
      </>
    ),
    ui: (t, W) => (
      <>
        <Pill2 text="KESAN MELEKAT" c="dark" at={14.16} y={1500} until={14.84} />
        <Callout2 text="CELAH HALUS" at={14.84} from={W(505, 1300)} to={[560, 1000]} />
      </>
    ),
  },
  /* Optical White + 3 enzymes */
  {
    from: 16.05,
    to: 19.5,
    kb: [1.0, 1.08, 0, 0, 0, 0],
    draw: (t) => (
      <>
        <g transform={`translate(0 ${-0.5 * tiltY(t)})`}>
          <WindowBg t={t} />
        </g>
        <TubeImg src={OPT} x={540} y={980 - 40 * ss(16.05, 16.6, t)} h={1000} aspect={A_OPT} rot={-3} />
        <Sparkles t={t} o={ss(16.2, 16.8, t) * (1 - ss(18.0, 18.5, t))} seed={3} area={[300, 500, 500, 900]} />
        {t > 18.2 &&
          [
            ['#F2B33D', 290, 760],
            ['#3EC1D3', 800, 640],
            ['#E8507A', 780, 1180],
          ].map(([c, x, y], i) => <Enzyme key={i} x={(x as number) + Math.sin(t * 1.4 + i) * 16} y={(y as number) + Math.cos(t * 1.2 + i) * 14} r={70 * ss(18.2 + i * 0.15, 18.6 + i * 0.15, t)} c={c as string} rot={t * 40 + i * 60} id={`ez${i}`} />)}
      </>
    ),
    ui: () => (
      <>
        <Pill2 text="USMILE OPTICAL WHITE" c="purple" at={17.02} until={18.76} y={1560} />
        <Pill2 text="3 JENIS ENZIM" c="purple" at={18.76} y={1560} />
      </>
    ),
  },
  {
    from: 19.5,
    to: 22.65,
    kb: [1.0, 1.1, 0, 0, 0, 30],
    draw: (t) => {
      const clean = ss(19.9, 22.0, t);
      return (
        <>
          <WarmDarkBg t={t} tint="#3A2416" />
          <Stage t={t} tea={1 - clean} shine={ss(21.5, 22.3, t)} />
          {[
            ['#F2B33D', 0],
            ['#3EC1D3', 1],
            ['#E8507A', 2],
          ].map(([c, i]) => {
            const k = i as number;
            const x = -120 + ((t - 19.5) * 380 + k * 330) % 1400;
            return <Enzyme key={k} x={x} y={STAGE_TOP - 150 - Math.abs(Math.sin(t * 5 + k)) * 40} r={80} c={c as string} rot={t * 220 + k * 50} id={`ezs${k}`} />;
          })}
        </>
      );
    },
    ui: () => <Pill2 text="BANTU LERAIKAN KESAN" c="green" at={20.34} y={1500} />,
  },
  /* problem 2: yellow dentin shows through */
  {
    from: 22.65,
    to: 26.05,
    kb: [1.05, 1.2, 0, 0, 0, 160],
    draw: (t) => (
      <>
        <WarmDarkBg t={t} />
        <ToothSection t={t} glow={ss(23.6, 24.8, t)} />
      </>
    ),
    ui: (t, W) => (
      <>
        <Callout2 text="DENTIN" at={24.36} from={W(700, 640)} to={[880, 860]} />
        <Pill2 text="KUNING DENTIN TEMBUS" c="yellow" at={24.82} y={1500} />
      </>
    ),
  },
  /* purple particles settle on enamel */
  {
    from: 26.05,
    to: 29.45,
    kb: [1.0, 1.1, 0, 0, 0, 20],
    draw: (t) => (
      <>
        <WarmDarkBg t={t} tint="#2E1E3A" />
        <Stage t={t} purpleLayer={ss(27.6, 28.6, t)} />
        <defs>
          <BallDefs id="pp" c="#8B5CF6" />
        </defs>
        {Array.from({length: 46}, (_, i) => {
          const t0 = 26.1 + rr(i + 300) * 1.8;
          const y = fall(t, t0, 0.9, 380 + rr(i + 301) * 200, STAGE_TOP - 40 - rr(i + 302) * 40);
          const o = 1 - ss(28.4, 28.8, t);
          return <circle key={i} cx={rr(i + 303) * 1080} cy={y} r={18 + rr(i + 304) * 14} fill="url(#pp)" opacity={o * ss(t0 - 0.2, t0, t)} />;
        })}
        <g style={{mixBlendMode: 'screen'}}>
          <rect x={0} y={STAGE_TOP + 100} width={1080} height={400} fill="#FFD84A" opacity={0.18 * (1 - ss(28.4, 29.4, t))} style={{filter: 'blur(40px)'}} />
        </g>
      </>
    ),
    ui: () => (
      <>
        <Pill2 text="ZARAH UNGU" c="purple" at={26.16} until={28.44} y={1500} />
        <Pill2 text="UNGU LAWAN KUNING" c="purple" at={28.44} y={1500} />
      </>
    ),
  },
  {
    from: 29.45,
    to: 31.75,
    kb: [1.0, 1.08, 0, 0, 0, -10],
    draw: (t) => (
      <>
        <Mouth t={t} who="farah" yellow={0.12} zoom={1.05} />
        <Sparkles t={t} o={ss(29.8, 30.4, t)} seed={6} area={[260, 880, 560, 300]} />
      </>
    ),
    ui: () => (
      <>
        <NameTag text="FARAH" at={29.5} x={540} y={1400} />
        <Pill2 text="NAMPAK LEBIH CERAH" c="green" at={30.46} y={1490} />
      </>
    ),
  },
  /* Aiman: sticky plaque */
  {
    from: 31.75,
    to: 34.3,
    kb: [1.0, 1.08, 0, 0, 0, -20],
    draw: (t) => (
      <>
        <Mouth t={t} who="aiman" yellow={0.3} plaque={1} zoom={1.05} cy={900} talk={speaking(t, 8)} />
        <Kuih />
      </>
    ),
    ui: () => (
      <>
        <NameTag text="AIMAN" at={31.8} x={540} y={1310} />
        <Pill2 text="MELEKIT" c="dark" at={33.48} y={1385} size={28} />
      </>
    ),
  },
  {
    from: 34.3,
    to: 37.25,
    kb: [1.0, 1.22, 0, 0, 0, 260],
    draw: (t) => (
      <>
        <WarmDarkBg t={t} />
        <ToothSection t={t} molar plaque={1} />
      </>
    ),
    ui: (t, W) => <Callout2 text="PLAK" at={36.3} from={W(360, 820)} to={[200, 1180]} />,
  },
  /* bacteria eat sugar → acid → minerals dissolve */
  {
    from: 37.25,
    to: 42.85,
    kb: [1.0, 1.12, 0, 0, 0, 40],
    draw: (t) => {
      const eat = ss(38.6, 40.6, t) * 0.75;
      const er = ss(40.9, 42.6, t);
      return (
        <>
          <WarmDarkBg t={t} tint="#2A3416" />
          <Stage t={t} erode={er} stickyLayer={0.75} />
          {[150, 400, 640, 900].map((x, i) => (
            <Sugar key={i} x={x} y={fall(t, 37.3 + i * 0.18, 0.6, 300, STAGE_TOP - 150)} s={2.2 * (1 - eat)} rot={i * 20 + 10} />
          ))}
          {Array.from({length: 16}, (_, i) => (
            <Bact key={i} x={rr(i + 400) * 1080 + Math.sin(t * 2 + i) * 14} y={STAGE_TOP - 70 - rr(i + 401) * 100} rot={rr(i + 402) * 180 + Math.sin(t * 3 + i) * 12} s={0.9 + 0.2 * eat} />
          ))}
          <defs>
            <BallDefs id="acid" c="#B6E83A" />
            <BallDefs id="min" c="#F4F4F0" />
          </defs>
          {t > 39.7 &&
            Array.from({length: 24}, (_, i) => {
              const t0 = 39.8 + rr(i + 410) * 0.8;
              return <circle key={i} cx={rr(i + 411) * 1080} cy={fall(t, t0, 0.5, STAGE_TOP - 140, STAGE_TOP - 30)} r={12 + rr(i + 412) * 8} fill="url(#acid)" opacity={ss(t0 - 0.1, t0, t) * (1 - ss(41.6, 42.2, t))} />;
            })}
          {t > 40.9 &&
            Array.from({length: 36}, (_, i) => {
              const t0 = 40.9 + rr(i + 420) * 1.4;
              const u = clamp((t - t0) / 1.6);
              return <circle key={i} cx={rr(i + 421) * 1080 + Math.sin(t * 2 + i) * 20} cy={STAGE_TOP - 20 - u * 700} r={10 + rr(i + 422) * 10} fill="url(#min)" opacity={u > 0 ? (1 - u) * 0.95 : 0} />;
            })}
        </>
      );
    },
    ui: () => (
      <>
        <Pill2 text="BAKTERIA + GULA" c="dark" at={37.32} until={39.8} y={1500} />
        <Pill2 text="ASID" c="green" at={39.8} until={41.8} y={1500} />
        <Pill2 text="MINERAL LARUT" c="dark" at={41.8} y={1500} />
      </>
    ),
  },
  /* Strength White */
  {
    from: 42.85,
    to: 45.25,
    kb: [1.0, 1.08, 0, 0, 0, 0],
    draw: (t) => (
      <>
        <WindowBg t={t} />
        <TubeImg src={STR} x={540} y={980 - 40 * ss(42.85, 43.4, t)} h={1000} aspect={A_STR} rot={2} />
        <Sparkles t={t} o={ss(43.0, 43.6, t)} seed={9} area={[300, 500, 500, 900]} />
      </>
    ),
    ui: () => <Pill2 text="USMILE STRENGTH WHITE" c="red" at={44.4} y={1560} />,
  },
  {
    from: 45.25,
    to: 48.65,
    kb: [1.0, 1.1, 0, 0, 0, 20],
    draw: (t) => (
      <>
        <WarmDarkBg t={t} tint="#1E3036" />
        <Stage t={t} erode={0.55} shine={ss(46.3, 47.0, t) * 0.8} />
        {/* baking soda powder swirl */}
        {Array.from({length: 70}, (_, i) => {
          const a = t * 2 + i * 0.6;
          const x = ((rr(i + 500) * 1300 + (t - 45.25) * 260) % 1300) - 100;
          return <circle key={i} cx={x} cy={STAGE_TOP - 90 - rr(i + 501) * 160 + Math.sin(a) * 18} r={4 + rr(i + 502) * 7} fill="#FFFFFF" opacity={0.85 * ss(45.3, 45.8, t)} />;
        })}
        <defs>
          <BallDefs id="ph" c="#4BA3F0" />
        </defs>
        {t > 47.0 &&
          Array.from({length: 18}, (_, i) => {
            const t0 = 47.0 + rr(i + 510) * 0.9;
            return <circle key={i} cx={rr(i + 511) * 1080} cy={fall(t, t0, 0.8, 360, STAGE_TOP - 70 - rr(i + 512) * 80)} r={18 + rr(i + 513) * 10} fill="url(#ph)" opacity={ss(t0 - 0.1, t0, t)} />;
          })}
      </>
    ),
    ui: () => (
      <>
        <Pill2 text="BAKING SODA" c="red" at={45.3} until={47.5} y={1500} />
        <Pill2 text="PH LEBIH SEIMBANG" c="blue" at={47.5} y={1500} />
      </>
    ),
  },
  /* pyrophosphate chain pushes plaque away */
  {
    from: 48.65,
    to: 51.75,
    kb: [1.0, 1.1, 0, 0, 0, 20],
    draw: (t) => {
      const grow = ss(48.7, 49.9, t);
      const push = ss(50.2, 51.5, t);
      return (
        <>
          <WarmDarkBg t={t} tint="#36201C" />
          <Stage t={t} erode={0.55} />
          {Array.from({length: 14}, (_, i) => (
            <ellipse key={i} cx={rr(i + 600) * 1080} cy={STAGE_TOP - 70 - push * (300 + rr(i + 601) * 400)} rx={34} ry={24} fill={['#E8E2B0', '#C9A35A', '#8A5A2A'][i % 3]} opacity={1 - push} />
          ))}
          <defs>
            <BallDefs id="py1" c="#E0453A" />
            <BallDefs id="py2" c="#F5B83D" />
          </defs>
          {Array.from({length: 30}, (_, i) => {
            if (i / 30 > grow) return null;
            const x = 20 + i * 36;
            const y = STAGE_TOP - 55 + Math.sin(i * 0.9 + t * 3) * 14;
            return (
              <g key={i}>
                {i > 0 && i / 30 <= grow && <line x1={x - 36} y1={STAGE_TOP - 55 + Math.sin((i - 1) * 0.9 + t * 3) * 14} x2={x} y2={y} stroke="#C9C2B4" strokeWidth={5} />}
                <circle cx={x} cy={y} r={i % 3 === 0 ? 22 : 15} fill={`url(#py${i % 3 === 0 ? 1 : 2})`} />
              </g>
            );
          })}
        </>
      );
    },
    ui: () => <Pill2 text="PIROFOSFAT" c="red" at={48.72} y={1500} />,
  },
  /* fluoride refills minerals; acid-resistant glow */
  {
    from: 51.75,
    to: 56.35,
    kb: [1.0, 1.12, 0, 0, 0, 20],
    draw: (t) => (
      <>
        <WarmDarkBg t={t} tint="#16323A" />
        <Stage t={t} erode={0.55 * (1 - ss(52.6, 54.2, t))} glowLine={ss(54.3, 54.8, t)} />
        <defs>
          <BallDefs id="fl" c="#2EC4B6" />
        </defs>
        {Array.from({length: 34}, (_, i) => {
          const t0 = 51.85 + rr(i + 700) * 1.6;
          const y = fall(t, t0, 0.8, 380 + rr(i + 701) * 150, STAGE_TOP - 30);
          return <circle key={i} cx={rr(i + 702) * 1080} cy={y} r={16 + rr(i + 703) * 10} fill="url(#fl)" opacity={ss(t0 - 0.1, t0, t) * (1 - ss(t0 + 0.8, t0 + 1.1, t))} />;
        })}
      </>
    ),
    ui: () => (
      <>
        <Pill2 text="FLUORIDA 1450 PPM" c="red" at={51.84} until={54.3} y={1500} />
        <Pill2 text="ENAMEL LAGI TAHAN ASID" c="green" at={54.3} y={1500} />
      </>
    ),
  },
  /* lab report (unreadable sheet; claim as said in VO) */
  {
    from: 56.35,
    to: 60.35,
    kb: [1.0, 1.1, 0, 0, 0, 0],
    draw: (t) => (
      <>
        <TableBg t={t} />
        <ReportSheet x={460} y={960} hl={ss(58.86, 59.4, t)} />
        <TubeImg src={STR} x={870} y={1080} h={760} aspect={A_STR} rot={8} />
      </>
    ),
    ui: () => (
      <>
        <Pill2 text="LAPORAN UJIAN MAKMAL" c="dark" at={56.92} until={58.86} y={1560} />
        <Pill2 text="UJIAN: 10 HARI BERTURUT-TURUT" c="red" at={58.86} y={1560} size={30} />
      </>
    ),
  },
  /* split screen: Farah (top) purple, Aiman (bottom) white */
  {
    from: 60.35,
    to: 64.4,
    draw: (t) => (
      <>
        <defs>
          <clipPath id="top">
            <rect x={0} y={0} width={1080} height={960} />
          </clipPath>
          <clipPath id="bot">
            <rect x={0} y={960} width={1080} height={960} />
          </clipPath>
        </defs>
        <g clipPath="url(#top)">
          <Mouth t={t} who="farah" yellow={0.12} zoom={0.82} cy={560} cx={460} talk={speaking(t, 14)} />
          <TubeImg src={OPT} x={880} y={560} h={720} aspect={A_OPT} rot={10 - 4 * ss(60.4, 60.9, t)} />
        </g>
        <g clipPath="url(#bot)" opacity={0.55 + 0.45 * ss(62.6, 62.9, t)}>
          <Mouth t={t} who="aiman" yellow={0.15} zoom={0.82} cy={1500} cx={620} talk={speaking(t, 15)} />
          <TubeImg src={STR} x={200} y={1500} h={720} aspect={A_STR} rot={-10 + 4 * ss(62.7, 63.2, t)} />
        </g>
        <rect x={0} y={954} width={1080} height={12} fill="#FFFFFF" />
      </>
    ),
    ui: () => (
      <>
        <NameTag text="FARAH" at={60.4} x={320} y={880} />
        <NameTag text="AIMAN" at={62.7} x={760} y={1830} />
      </>
    ),
  },
  /* warning: cavity → see a dentist */
  {
    from: 64.4,
    to: 67.4,
    kb: [1.0, 1.15, 0, 0, 0, 120],
    draw: (t) => (
      <>
        <WarmDarkBg t={t} />
        <ToothSection t={t} cavity={1} />
        <Magnifier x={360 + 200 * ss(64.6, 66.0, t)} y={420 - 60 * ss(64.6, 66.0, t)} r={170} />
      </>
    ),
    ui: () => (
      <>
        <Pill2 text="DAH BERLUBANG?" c="dark" at={65.0} until={65.9} y={1500} />
        <Pill2 text="JUMPA DOKTOR GIGI" c="red" at={65.9} y={1500} />
      </>
    ),
  },
  /* CTA: both tubes, morning window */
  {
    from: 67.4,
    to: 99,
    kb: [1.0, 1.06, 0, 0, 0, 0],
    draw: (t) => (
      <>
        <WindowBg t={t} morning />
        <TubeImg src={OPT} x={360} y={900 + Math.sin(t * 1.6) * 8} h={880} aspect={A_OPT} rot={-6} />
        <TubeImg src={STR} x={720} y={900 + Math.sin(t * 1.6 + 2) * 8} h={880} aspect={A_STR} rot={6} />
        <Sparkles t={t} o={0.6} seed={12} area={[200, 400, 700, 900]} />
      </>
    ),
    ui: (t) => (
      <>
        <Pill2 text="TENGAH SALE SEKARANG" c="red" at={67.84} until={68.67} y={1460} />
        <Pill2 text="TEKAN BEG DI BAWAH" c="red" at={68.67} y={1460} />
        {t >= 68.67 && (
          <>
            <div style={{position: 'absolute', left: 445, top: 1220 - Math.abs(Math.sin((t - 68.67) * 4)) * 26}}>
              <BeliBag size={190} />
            </div>
            <div style={{position: 'absolute', left: 490, top: 1110 + Math.sin(t * 6) * 8}}>
              <DownArrow size={100} />
            </div>
          </>
        )}
      </>
    ),
  },
];


/* ================= CAMERA =================
   screen = C + R·S·(p − F): F = focus point in the scene, C = where the focus sits on screen */
type Cam = {sc: number; tx: number; ty: number; rot: number; fx: number; fy: number; blur: number; flash: number; tint: string; tintO: number};
const camT = (c: Cam) => {
  const cx = c.fx + (540 - c.fx) * clamp((c.sc - 1) / 1.5) + c.tx,
    cy = c.fy + (960 - c.fy) * clamp((c.sc - 1) / 1.5) + c.ty;
  return `translate(${cx} ${cy}) rotate(${c.rot}) scale(${c.sc}) translate(${-c.fx} ${-c.fy})`;
};
const camMap = (c: Cam, x: number, y: number): [number, number] => {
  const k = clamp((c.sc - 1) / 1.5);
  const cx = c.fx + (540 - c.fx) * k + c.tx,
    cy = c.fy + (960 - c.fy) * k + c.ty;
  const a = (c.rot * Math.PI) / 180;
  const dx = (x - c.fx) * c.sc,
    dy = (y - c.fy) * c.sc;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
};
const sm = (x: number) => {
  const k = clamp(x);
  return k * k * (3 - 2 * k);
};
const noise = (t: number, s: number) => Math.sin(t * 13.1 + s) * 0.5 + Math.sin(t * 23.7 + s * 2) * 0.3 + Math.sin(t * 41.3 + s * 3) * 0.2;
/* Optical White: slow tilt-up (scene slides down), background moves half as much → parallax */
const tiltY = (t: number) => -220 + 300 * sm((t - 16.05) / 3.45);
/* how each shot is entered (keyed by shot start) */
const ENTER: Record<number, string> = {7.2: 'landPush', 11.85: 'whipIn', 13.6: 'landTea', 31.75: 'slideUp'};
const HANDOFF: Record<string, [number, number, number]> = {slideUp: [0, -1920, 0.4], whipIn: [-1080, 0, 0.32]};
const EXIT: Record<number, string> = {5.25: 'pushThrough', 11.85: 'dive'};
function camOf(si: number, t: number): Cam {
  const shot = SHOTS[si];
  const [s0, s1, , , , dy] = shot.kb ?? [1, 1.06, 0, 0, 0, 0];
  const dur = shot.to - shot.from;
  const k = clamp((t - shot.from) / dur);
  const e = k * k * (3 - 2 * k) * 0.4 + k * 0.6;
  const dir = si % 2 ? 1 : -1;
  const c: Cam = {sc: s0 + Math.max(0.12, (s1 - s0) * 1.8) * e, tx: dir * 38 * (e - 0.5) + Math.sin(t * 0.9 + 1) * 5, ty: dy * e + Math.sin(t * 1.3) * 5, rot: dir * 1.2 * (e - 0.5), fx: 540, fy: 960, blur: 0, flash: 0, tint: '#000', tintO: 0};
  const enter = ENTER[shot.from];
  const exit = EXIT[shot.from];
  const age = t - shot.from;
  // default cut: small punch-in + whip
  if (!enter) {
    const p = Math.pow(1 - clamp(age / 0.4), 3);
    const w = dir * 150 * Math.pow(1 - clamp(age / 0.28), 3);
    c.sc += 0.1 * p;
    c.tx += w;
    c.blur = Math.abs(w) / 30;
  }
  const f = shot.from;
  /* --- per-shot moves --- */
  if (f === 16.05) {
    // tilt-up + push-in
    c.sc = 1.12 + 0.14 * sm(k);
    c.ty = tiltY(t);
    c.tx = 0;
    c.rot = 0;
  }
  if (f === 19.5 || f === 26.05) {
    // pan down with the falling enzymes / particles to the enamel surface
    const u = sm((t - (f + 0.1)) / (f === 26.05 ? 2.2 : 1.6));
    c.sc = 1.45 - 0.2 * u;
    c.ty = 380 - 420 * u;
    c.tx = 0;
    c.rot = 0;
  }
  if (f === 37.25) {
    // micro handheld shake, harder once the acid hits
    const a = 1 + 1.6 * ss(40.0, 40.4, t);
    c.tx += noise(t, 1) * 9 * a;
    c.ty += noise(t, 7) * 8 * a;
    c.rot += noise(t, 3) * 0.35 * a;
  }
  if (f === 45.25 || f === 48.65 || f === 51.75) {
    // slow lateral track along the enamel columns (one continuous move across the three shots)
    const u = (t - 45.25) / (56.35 - 45.25);
    c.sc = 1.32;
    c.tx = 170 - 340 * u;
    c.ty = 40;
    c.rot = -1.5 + 3 * u;
  }
  if (f === 56.35) {
    // angled zoom-in onto the yellow highlight row
    const u = sm((t - 57.4) / 1.9);
    c.fx = 449;
    c.fy = 942;
    c.sc = 1.05 + 1.0 * u;
    c.rot = -2 + 7 * u;
    c.tx = 0;
    c.ty = 0;
  }
  if (f === 67.4) {
    // slow pull-out revealing both tubes
    const u = sm(age / 2.4);
    c.fx = 540;
    c.fy = 900;
    c.sc = 1.75 - 0.75 * u;
    c.tx = 0;
    c.ty = 0;
    c.rot = 2 * (1 - u);
  }
  /* --- entries --- */
  if (enter === 'landPush') {
    // arriving from the push-through: still very close, settles back
    const u = 1 - Math.pow(1 - clamp(age / 0.55), 3);
    c.sc *= 1 + 2.2 * (1 - u);
    c.blur = 10 * (1 - u);
    c.flash = 0.7 * (1 - clamp(age / 0.25));
  }
  if (enter === 'whipIn') c.blur = 24 * Math.sin(Math.PI * clamp(age / 0.32));
  if (enter === 'landTea') {
    const u = 1 - Math.pow(1 - clamp(age / 0.5), 3);
    c.sc *= 1 + 1.4 * (1 - u);
    c.blur = 8 * (1 - u);
    c.tint = '#7A4320';
    c.tintO = 1 - clamp(age / 0.45);
  }
  /* --- exits --- */
  const left = shot.to - t;
  if (exit === 'pushThrough') {
    // fast zoom straight into the split between Farah's front teeth
    const u = clamp(1 - left / 0.5);
    c.fx = 540;
    c.fy = 905;
    c.sc *= Math.exp(3.2 * u * u);
    c.rot = 0;
    c.blur = 12 * u * u;
    c.flash = 0.8 * clamp((u - 0.75) / 0.25);
  }
  if (exit === 'whipOut') {
    const u = clamp(1 - left / 0.25);
    c.tx -= 1150 * u * u;
    c.blur = 22 * u;
  }
  if (exit === 'dive') {
    // dolly into the tea surface
    const u = clamp(1 - left / 0.55);
    c.fx = 540;
    c.fy = 1060;
    c.sc *= Math.exp(2.4 * u * u);
    c.blur = 8 * u * u;
    c.tint = '#7A4320';
    c.tintO = clamp((u - 0.55) / 0.45);
  }
  return c;
}

/* Ken-Burns helpers (legacy) */
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const kbAt = (t: number, from: number, to: number, s0: number, s1: number) => s0 + (s1 - s0) * clamp((t - from) / (to - from));
function sx(t: number, x: number, from: number, to: number, _dy: number, s0 = 1.0, s1 = 1.16, _d = 0) {
  const s = kbAt(t, from, to, s0, s1);
  return 540 + (x - 540) * s;
}
function sy(t: number, y: number, from: number, to: number, dy: number, s0 = 1.0, s1 = 1.16) {
  const s = kbAt(t, from, to, s0, s1);
  const d = dy * clamp((t - from) / (to - from));
  return 960 + (y - 960 + d) * s;
}

const SFX: [string, number, number, number?][] = [
  ['brush-soft', 0.1, 0.35, 2.2],
  ['whoosh', 4.2, 0.35, 1.0],
  ['sparkle', 16.3, 0.3, 1.8],
  ['sparkle', 29.8, 0.3, 1.6],
  ['sparkle', 43.0, 0.3, 1.6],
  ['ding', 54.3, 0.25, 1.2],
  ['pop', 68.7, 0.5],
];

export const Usmile2Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = toScene(f / fps);
  const shot = SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];
  const si = SHOTS.indexOf(shot);
  const c = camOf(si, t);
  // slide-up hand-off (Farah → Aiman): previous shot leaves upward while this one rises in
  const ho = HANDOFF[ENTER[shot.from]];
  const sl = ho ? clamp((t - shot.from) / ho[2]) : 1;
  const slE = ho?.[0] ? sm(sl) : 1 - Math.pow(1 - sl, 3);
  const prev = sl < 1 ? SHOTS[si - 1] : null;
  const W = (x: number, y: number) => camMap(c, x, y);
  return (
    <TimeCtx.Provider value={t}>
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Svg>
        <defs>
          <radialGradient id="vign" cx="0.5" cy="0.5" r="0.75">
            <stop offset="0.6" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.5" />
          </radialGradient>
        </defs>
        {prev && (
          <g transform={`translate(${ho[0] * slE} ${ho[1] * slE})`} style={{filter: ho[0] ? `blur(${24 * Math.sin(Math.PI * sl)}px)` : undefined}}>
            <g transform={camT(camOf(si - 1, prev.to - 0.001))}>{prev.draw(t)}</g>
          </g>
        )}
        <g transform={`translate(${-(ho?.[0] ?? 0) * (1 - slE)} ${-(ho?.[1] ?? 0) * (1 - slE)})`}>
          <g transform={camT(c)} style={{filter: c.blur > 0.5 ? `blur(${c.blur}px)` : undefined}}>
            {shot.draw(t)}
          </g>
        </g>
        {c.tintO > 0 && <rect width={1080} height={1920} fill={c.tint} opacity={c.tintO} />}
        {c.flash > 0 && <rect width={1080} height={1920} fill="#FFFFFF" opacity={c.flash} />}
        <Vignette />
      </Svg>
      {sl >= 1 && shot.ui?.(t, W)}
      <CaptionSel words={words} keys={KEYS} />
      <Disclaimer2 text={DISC} from={16.05} to={31.75} y={1640} />
      <Disclaimer2 text={DISC} from={42.85} to={60.35} y={1640} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <AbsoluteFill style={{background: '#000', opacity: interpolate(t, [0, 0.2], [1, 0], {extrapolateRight: 'clamp'})}} />
      <Audio src={staticFile('usmile2/voice.mp3')} />
      {SFX.map(([s, at, v, len], i) => (
        <Sequence key={i} from={Math.round(toReal(at) * fps)} durationInFrames={Math.round((len ?? 3) * fps)}>
          <Audio src={staticFile(`usmile2/sfx/${s}.mp3`)} volume={(fr) => v * (len ? Math.min(1, Math.max(0, (len * fps - fr) / 10)) : 1)} />
        </Sequence>
      ))}
    </AbsoluteFill>
    </TimeCtx.Provider>
  );
};
