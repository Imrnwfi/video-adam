// GoSmell13 — Style 11 Blueprint Mythbuster #3: "Sembur perfume dekat ketiak takkan hilangkan bau badan".
// Character Hakim (own rig variant: neat hair, tee → kemeja). Scene/camera plan follows the user's storyboard.
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import caps from './captions-gosmell13.json';
import {AmirProps, INK} from './g11/Amir';
import {Env, EnvK} from './g11/env11';
import {BigX, Blueprint, Caption11, CapWord, CheckRow, GRN, Grain, Label, Pop, RED, Tag, YEL} from './g11/ui11';
import {A, AFace, APit, BigNum, Bottle, Bubble, Fruit, Mist, Motion, Skin, Spec} from './GoSmell11';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';

export const GOSMELL13_S = 63.0;
const W = caps as CapWord[];
const wt = (line: number, word: string, n = 0) => {
  const m = W.filter((w) => w.line === line && w.text.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(word.toLowerCase()));
  return (m[n] ?? m[0] ?? W.find((w) => w.line === line)!).start;
};
const ls = (line: number) => W.find((w) => w.line === line)!.start;
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (k: number) => k * k * (3 - 2 * k);
const eo = (k: number) => 1 - Math.pow(1 - k, 3);
const GOLD = '#F3C44F';

/* Hakim = our rig with his own look */
const HAK: Partial<AmirProps> = {hair: 'neat', skinTone: '#B47A4E', bottom: 'slack', outfit: 'tee', seed: 11};
/* the friend in the car */
const KAWAN: Partial<AmirProps> = {hair: 'spiky', skinTone: '#D9A27A', bottom: 'slack', outfit: 'kemeja', seed: 3};

/* expensive faceted perfume bottle (own drawing) */
const Perfume: React.FC<{x: number; y: number; s?: number; rot?: number; t?: number}> = ({x, y, s = 1, rot = 0, t = 0}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
    <g transform={`translate(${x} ${y + Math.sin(t * 2) * 6}) rotate(${rot}) scale(${s})`}>
      <ellipse cx={0} cy={150} rx={120} ry={18} fill="#000" opacity={0.25} />
      <path d="M-110 -40 L -80 -90 L 80 -90 L 110 -40 L 110 120 Q 110 150 80 150 L -80 150 Q -110 150 -110 120 Z" fill={GOLD} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <path d="M-80 -90 L -60 -40 L -60 110 L -110 120 M80 -90 L 60 -40 L 60 110 L 110 120 M-60 -40 L 60 -40" stroke="#C9962A" strokeWidth={6} fill="none" />
      <path d="M-86 -30 L -86 100" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" opacity={0.7} />
      <rect x={-50} y={10} width={100} height={60} rx={8} fill="#FFF6D8" stroke={INK} strokeWidth={6} />
      <text x={0} y={50} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={26} fill={INK}>EAU</text>
      <rect x={-28} y={-130} width={56} height={42} fill="#C9962A" stroke={INK} strokeWidth={8} />
      <rect x={-46} y={-210} width={92} height={84} rx={14} fill="#2B2B33" stroke={INK} strokeWidth={8} />
      <path d="M-30 -196 L -30 -146" stroke="#FFFFFF" strokeWidth={8} opacity={0.4} strokeLinecap="round" />
    </g>
  </svg>
);
/* cartoon sparkle */
const Spark: React.FC<{x: number; y: number; s: number; t: number; at: number}> = ({x, y, s, t, at}) => {
  const k = t < at ? 0 : Math.sin(Math.min(1, (t - at) / 0.5) * Math.PI * 0.5) * (0.85 + 0.15 * Math.sin(t * 9 + x));
  if (k <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <path d={`M${x} ${y - 60 * s * k} Q ${x} ${y} ${x + 60 * s * k} ${y} Q ${x} ${y} ${x} ${y + 60 * s * k} Q ${x} ${y} ${x - 60 * s * k} ${y} Q ${x} ${y} ${x} ${y - 60 * s * k} Z`} fill="#FFF6B0" stroke={INK} strokeWidth={5} />
    </svg>
  );
};
/* "PSSHT!" pop */
const Pssht: React.FC<{t: number; at: number; x: number; y: number; r: number}> = ({t, at, x, y, r}) => {
  if (t < at) return null;
  const k = eo(lin(t, at, at + 0.18));
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${r}deg) scale(${0.4 + 0.6 * k})`, fontFamily: 'Montserrat', fontWeight: 900, fontStyle: 'italic', fontSize: 76, color: YEL, WebkitTextStroke: `12px ${INK}`, paintOrder: 'stroke', textShadow: `6px 6px 0 ${INK}`}}>PSSHT!</div>;
};
/* green dizzy fog creeping over the screen */
const Fog: React.FC<{k: number; t: number}> = ({k, t}) =>
  k <= 0 ? null : (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <filter id="fogb">
          <feGaussianBlur stdDeviation={26} />
        </filter>
      </defs>
      <g filter="url(#fogb)" opacity={0.62 * k}>
        {Array.from({length: 10}, (_, i) => <circle key={i} cx={100 + i * 100 + Math.sin(t * 1.3 + i) * 40} cy={500 + (i % 3) * 180 + Math.cos(t + i) * 30} r={150 + (i % 4) * 30} fill={i % 2 ? '#8FD15A' : '#B7E07A'} />)}
      </g>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${220 + i * 320} ${620 + (i % 2) * 120}) rotate(${t * 140 + i * 60})`} opacity={k}>
          <path d="M0 -36 A 36 36 0 1 1 -30 20 A 22 22 0 1 0 0 -12" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
/* perfume (gold) vs sweat+bacteria (green) collision */
const Collide: React.FC<{t: number; t0: number; hit: number}> = ({t, t0, hit}) => {
  const k = ease(lin(t, t0, hit));
  const wave = (x0: number, dir: number, c: string, ph: number) =>
    Array.from({length: 4}, (_, j) => {
      const pts = Array.from({length: 40}, (_, i) => {
        const x = x0 + dir * i * 9 * k;
        const y = 700 + j * 70 + Math.sin(i * 0.5 + t * 6 * dir + ph + j) * 22;
        return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
      }).join(' ');
      return <path key={j} d={pts} stroke={c} strokeWidth={10} fill="none" strokeLinecap="round" />;
    });
  const b = ease(lin(t, hit, hit + 0.35));
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <rect x={60} y={480} width={960} height={720} rx={24} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeDasharray="16 10" opacity={0.6} />
      {wave(90, 1, GOLD, 0)}
      {wave(990, -1, '#7BD650', 1)}
      {b > 0 && (
        <g transform={`translate(540 805) scale(${0.5 + 0.5 * b}) rotate(${Math.sin(t * 20) * 4})`}>
          <path d="M0 -170 L 40 -60 L 160 -80 L 70 10 L 150 120 L 20 70 L -40 170 L -60 60 L -170 70 L -80 -20 L -150 -110 L -40 -70 Z" fill="#B49A3C" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          <circle r={86} fill="#8FB84A" stroke={INK} strokeWidth={8} />
          <path d="M-40 -14 l 20 14 l -20 14 M40 -14 l -20 14 l 20 14" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M-36 44 q 12 -16 24 0 q 12 16 24 0 q 12 -16 24 0" stroke={INK} strokeWidth={7} fill="none" />
        </g>
      )}
      <text x={110} y={540} fontFamily="Montserrat" fontWeight={900} fontSize={34} fill={GOLD}>WANGI MAHAL →</text>
      <text x={970} y={540} textAnchor="end" fontFamily="Montserrat" fontWeight={900} fontSize={34} fill="#7BD650">← PELUH MASAM</text>
    </svg>
  );
};
/* perfume vs deodorant layer diagram */
const TwoLayer: React.FC<{t: number; at: number; bad: number}> = ({t, at, bad}) => {
  const k = (d: number) => eo(lin(t, at + d, at + d + 0.4));
  const card = (x: number, title: string, col: string, i: number) => (
    <g transform={`translate(${x} ${560 + (1 - k(i * 0.3)) * 80})`} opacity={k(i * 0.3)}>
      <rect x={0} y={0} width={440} height={760} rx={30} fill="#FFFFFF" stroke={INK} strokeWidth={9} />
      <rect x={0} y={0} width={440} height={110} rx={30} fill={col} stroke={INK} strokeWidth={9} />
      <text x={220} y={74} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={50} fill="#FFFFFF" stroke={INK} strokeWidth={8} paintOrder="stroke">{title}</text>
      {/* skin block */}
      <rect x={40} y={540} width={360} height={170} rx={16} fill="#D9925E" stroke={INK} strokeWidth={7} />
      <path d="M40 600 L 400 600" stroke="#A9653A" strokeWidth={5} strokeDasharray="20 14" />
    </g>
  );
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {card(60, 'PERFUME', '#C9962A', 0)}
      {card(580, 'DEODORAN', '#1E4FC2', 1)}
      {/* perfume: cloud floating ABOVE skin */}
      <g opacity={k(0.3)} transform={`translate(280 ${860 + Math.sin(t * 2) * 12})`}>
        {[-90, -30, 30, 90].map((dx, i) => <circle key={i} cx={dx} cy={i % 2 ? -20 : 0} r={62} fill={GOLD} stroke={INK} strokeWidth={6} />)}
        <rect x={-150} y={-10} width={300} height={60} fill={GOLD} />
        <path d="M-150 50 L 150 50" stroke={INK} strokeWidth={6} />
      </g>
      <g opacity={k(0.3)}>
        <path d="M280 960 L 280 1060" stroke="#FFFFFF" strokeWidth={0} />
        <text x={280} y={1080} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={34} fill={INK}>ATAS PERMUKAAN</text>
      </g>
      {/* deodorant: thin shield ON skin */}
      <g opacity={k(0.6)}>
        <rect x={620} y={1080} width={360} height={26} rx={8} fill="#7FC8FF" stroke={INK} strokeWidth={6} />
        {[700, 800, 900].map((x) => <path key={x} d={`M${x} 1170 L ${x} 1112`} stroke={INK} strokeWidth={6} markerEnd="" />)}
        {[700, 800, 900].map((x) => <path key={x + 'h'} d={`M${x - 14} 1124 L ${x} 1108 L ${x + 14} 1124`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />)}
        <text x={800} y={1050} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={34} fill={INK}>KAWAL DI KULIT</text>
      </g>
      {/* sweat + bacteria still under perfume */}
      {bad > 0 && (
        <g opacity={bad}>
          {[160, 260, 380].map((x, i) => (
            <path key={x} d={`M${x} ${1160 - ((t * 0.8 + i / 3) % 1) * 80} q 16 20 0 32 q -16 -12 0 -32 Z`} fill="#BFE6FF" stroke={INK} strokeWidth={4} />
          ))}
          {[210, 330].map((x, i) => (
            <g key={x} transform={`translate(${x} ${1190 + Math.sin(t * 5 + i) * 6})`}>
              <ellipse rx={28} ry={18} fill="#7BD650" stroke={INK} strokeWidth={5} />
              <circle cx={-8} cy={-3} r={4} fill={INK} />
              <circle cx={8} cy={-3} r={4} fill={INK} />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
};

/* ---------------- timeline ---------------- */
const L = {
  hook: 0,
  kereta: ls(1),
  intro: ls(2),
  bila: ls(3),
  keluar: ls(4),
  sembur: ls(5),
  cun: ls(6),
  masalah: ls(8),
  perm: ls(9),
  campur: ls(11),
  jadi: ls(14),
  s1: ls(15),
  s2: ls(17),
  sebab: ls(19),
  ringan: ls(21),
  kulit: ls(23),
  ori: ls(24),
  buah: ls(26),
  ingat: ls(29),
  cta: ls(31),
};
type Cam = {s: number; x: number; y: number; r: number};
type Sc = {from: number; env: EnvK | 'none'; cam?: (u: number, t: number) => Partial<Cam>; render: (t: number) => React.ReactNode; hud?: (t: number) => React.ReactNode; wipe?: boolean};
const push = (a: number, b: number) => (u: number) => ({s: a + (b - a) * ease(u)});

const VAR: [string, string, string, number][] = [
  ['kiwi', 'KING KIWI', '#3DBE2A', wt(27, 'king')],
  ['berry', 'BUZZ BERRY', '#D6339A', wt(27, 'buzz')],
  ['melon', 'MOON MELON', '#1DB0DC', wt(27, 'moon')],
  ['lime', 'LUST LIME', '#F2941C', wt(28, 'lust')],
  ['vanilla', 'VOGUE VANILLA', '#7A4E22', wt(28, 'vogue')],
];
const HIT = wt(13, 'baru') - 0.15;

const SC: Sc[] = [
  /* 0 — hook in the car: crash zoom on perfume spraying under the arm, gold cloud turns green */
  {
    from: L.hook,
    env: 'car',
    cam: (u, t) => ({s: 1 + 0.4 * eo(lin(t, 0, 0.45)), x: 80 * eo(lin(t, 0, 0.45)), y: 60 * eo(lin(t, 0, 0.45))}),
    render: (t) => (
      <>
        <APit cx={480} cy={1060} w={1350} {...HAK} expr="grin" turn={-0.4} tilt={-6} poses={[{t: 0, h: 'armUp'}, {t: 0.15, h: 'spray'}]} prop="perfume" shadow={false} />
        <Mist t={t} at={0.35} x={470} y={1000} dir={-1} dur={1.3} n={34} color={GOLD} spread={1.2} />
        <Mist t={t} at={1.1} x={470} y={980} dir={1} dur={1.3} n={30} color="#9BD65A" spread={1.4} />
      </>
    ),
    hud: (t) => (
      <>
        <Tag at={wt(0, 'mahal')} text="PERFUME MAHAL" x={560} y={1480} bg={GOLD} rot={-4} size={56} />
        <BigX t={t} at={wt(0, 'bau') - 0.05} x={560} y={1480} size={160} />
      </>
    ),
  },
  /* 0b — whip-pan to the friend holding his nose, green dizzy fog fills the windscreen */
  {
    from: L.kereta,
    env: 'car',
    cam: (u, t) => ({x: 700 * (1 - eo(lin(t, L.kereta, L.kereta + 0.28))), s: 1.06, r: Math.sin(t * 3) * 1.5}),
    render: (t) => (
      <>
        <Motion t={t} t0={L.kereta} t1={L.kereta + 0.4} x={-80} y={500} h={900} />
        <AFace cx={560} cy={960} w={1200} {...KAWAN} expr="disgust" turn={-0.35} tilt={-7} green={lin(t, L.kereta + 0.4, wt(1, 'pening'))} poses={[{t: 0, h: 'sniff'}]} shadow={false} />
        <Fog k={lin(t, L.kereta + 0.2, wt(1, 'pening'))} t={t} />
      </>
    ),
    hud: () => <Tag at={wt(1, 'pening')} text="1 KERETA PENING" x={540} y={1500} bg={GRN} color="#FFFFFF" rot={-3} size={58} />,
  },
  /* 1 — Hakim at the mamak */
  {
    from: L.intro,
    env: 'mamak',
    cam: (u) => ({s: 1.02 + 0.06 * u, x: 20 - 40 * u}),
    render: () => <A x={150} y={460} w={760} {...HAK} expr="smile" turn={0.35} tilt={3} poses={[{t: 0, h: 'down'}]} talk />,
    hud: (t) => (
      <>
        <Label t={t} at={wt(2, 'hakim')} text="HAKIM" x={900} y={760} tx={700} ty={720} />
        <Tag at={wt(2, 'lupa')} text="LUPA DEODORAN" x={560} y={1500} bg={YEL} rot={-3} size={50} />
      </>
    ),
  },
  /* 2 — notices smell: glances at armpit, handheld wobble */
  {
    from: L.bila,
    env: 'mamak',
    cam: (u, t) => ({s: 1.12 + 0.06 * u, y: -60, x: Math.sin(t * 7) * 8, r: Math.sin(t * 5) * 1.2}),
    render: (t) => <A x={150} y={460} w={760} {...HAK} expr="worry" turn={-0.5} tilt={-12} poses={[{t: 0, h: 'scratch'}, {t: wt(3, 'perasan') - 0.1, h: 'sniff'}]} stink={lin(t, wt(3, 'bau'), wt(3, 'naik') + 0.3)} green={0.25 * lin(t, wt(3, 'bau'), wt(3, 'naik'))} />,
    hud: () => <Tag at={wt(3, 'bau')} text="ALAMAK, BAU!" x={780} y={1480} bg={RED} color="#FFFFFF" rot={6} size={52} />,
  },
  /* 3 — pulls perfume out of the bag */
  {
    from: L.keluar,
    env: 'mamak',
    cam: push(1.02, 1.1),
    render: () => <A x={150} y={460} w={760} {...HAK} expr="grin" turn={0.4} tilt={4} poses={[{t: 0, h: 'hips'}, {t: wt(4, 'perfume') - 0.1, h: 'holdUp'}]} prop="perfume" />,
    hud: () => <Tag at={wt(4, 'perfume')} text="SENJATA KECEMASAN" x={560} y={1500} bg={GOLD} rot={-3} size={48} />,
  },
  /* 4 — PSSHT ×3 straight under the arm */
  {
    from: L.sembur,
    env: 'mamak',
    cam: (u, t) => ({s: 1.04 + 0.08 * u, x: Math.sin(t * 23) * 6, y: Math.cos(t * 19) * 5}),
    render: (t) => (
      <>
        <APit cx={460} cy={1060} w={1400} {...HAK} expr="grin" turn={-0.4} tilt={-6} poses={[{t: 0, h: 'armUp'}, {t: L.sembur + 0.1, h: 'spray'}]} prop="perfume" shadow={false} />
        {[wt(5, 'tiga'), wt(5, 'das'), wt(5, 'tepat')].map((a, i) => <Mist key={i} t={t} at={a} x={470} y={1000} dir={-1} dur={0.45} n={16} color={GOLD} />)}
      </>
    ),
    hud: (t) => (
      <>
        <Pssht t={t} at={wt(5, 'tiga')} x={810} y={560} r={-8} />
        <Pssht t={t} at={wt(5, 'das')} x={760} y={740} r={6} />
        <Pssht t={t} at={wt(5, 'tepat')} x={820} y={920} r={-4} />
      </>
    ),
  },
  /* 5 — "Okay cun, settle" low-angle push-in, sparkles */
  {
    from: L.cun,
    env: 'mamak',
    cam: (u) => ({s: 1.05 + 0.18 * ease(u), y: 80 * ease(u), r: -3}),
    render: (t) => (
      <>
        <A x={160} y={420} w={800} {...HAK} expr="proud" turn={0.3} tilt={5} lean={-4} poses={[{t: 0, h: 'thumbs'}, {t: ls(7), h: 'chest'}]} talk />
        <Spark x={300} y={760} s={1} t={t} at={L.cun + 0.1} />
        <Spark x={780} y={720} s={0.8} t={t} at={L.cun + 0.3} />
        <Spark x={850} y={900} s={0.6} t={t} at={L.cun + 0.5} />
      </>
    ),
    hud: (t) => (
      <>
        <Bubble at={L.cun + 0.05} text={t < ls(7) ? 'OKAY CUN, SETTLE!' : 'WANGI MACAM MALL!'} x={640} y={520} tx={560} ty={720} size={58} bg="#FFFFFF" />
      </>
    ),
  },
  /* 6 — circle wipe into blueprint: perfume vs deodorant, two different things */
  {
    from: L.masalah,
    env: 'lab',
    wipe: true,
    cam: (u) => ({s: 1 + 0.05 * ease(u)}),
    render: (t) => <TwoLayer t={t} at={L.masalah + 0.2} bad={0} />,
    hud: () => <Tag at={wt(8, 'berbeza')} text="2 BENDA BERBEZA" x={540} y={1500} bg={YEL} rot={-3} size={56} />,
  },
  /* 7 — dolly-in: perfume only sits on top, sweat + bacteria untouched */
  {
    from: L.perm,
    env: 'lab',
    cam: (u) => ({s: 1.0 + 0.1 * ease(u), x: 40 * ease(u), y: -60 * ease(u)}),
    render: (t) => <TwoLayer t={t} at={L.masalah - 5} bad={lin(t, wt(10, 'peluh') - 0.2, wt(10, 'peluh') + 0.3)} />,
    hud: () => (
      <>
        <Tag at={wt(9, 'permukaan')} text="CUMA WANGI DI ATAS" x={540} y={1430} bg={GOLD} rot={-3} size={48} />
        <Tag at={wt(10, 'bakteria')} text="PELUH + BAKTERIA ✗ KAWAL" x={540} y={1560} bg={RED} color="#FFFFFF" rot={3} size={44} />
      </>
    ),
  },
  /* 8 — gold vs green collision with camera shake → BAU BARU (PELIK!) */
  {
    from: L.campur,
    env: 'lab',
    cam: (u, t) => {
      const sh = t > HIT && t < HIT + 0.45 ? (1 - (t - HIT) / 0.45) * 14 : 0;
      return {s: 1 + 0.06 * ease(u), x: Math.sin(t * 60) * sh, y: Math.cos(t * 50) * sh};
    },
    render: (t) => <Collide t={t} t0={L.campur + 0.1} hit={HIT} />,
    hud: (t) => (
      <>
        <Tag at={wt(12, 'wangi')} text="TAK JADI WANGI..." x={540} y={1320} bg="#FFFFFF" rot={-3} size={50} />
        <Tag at={HIT + 0.1} text="BAU BARU (PELIK!)" x={540} y={1440} bg={RED} color="#FFFFFF" rot={2} size={62} />
        <AFace cx={540} cy={1700} w={500} {...HAK} expr="disgust" green={lin(t, HIT, HIT + 0.4)} poses={[{t: 0, h: 'sniff'}]} shadow={false} />
      </>
    ),
  },
  /* 9 — two steps: Hakim profile-ish, numbers beside face */
  {
    from: L.jadi,
    env: 'mamak',
    cam: (u, t) => ({x: -400 * (1 - eo(lin(t, L.jadi, L.jadi + 0.3))), s: 1.04 + 0.04 * u}),
    render: (t) => (
      <>
        <Motion t={t} t0={L.jadi} t1={L.jadi + 0.35} x={700} y={500} h={900} />
        <A x={-20} y={440} w={820} {...HAK} expr="smile" turn={0.55} tilt={4} poses={[{t: 0, h: 'down'}, {t: wt(14, 'dua') - 0.1, h: 'two'}]} talk />
      </>
    ),
    hud: () => (
      <>
        <BigNum n="01" x={880} y={640} at={wt(14, 'dua')} size={170} />
        <BigNum n="02" x={880} y={860} at={wt(14, 'langkah')} size={170} color="#FFFFFF" />
      </>
    ),
  },
  /* 10 — split: 01 clean + dry in bathroom / 02 perfume on shirt & pulse, X on armpit. Each slides in left→right */
  {
    from: L.s1,
    env: 'none',
    render: (t) => {
      const two = t >= L.s2 - 0.1;
      const inTop = eo(lin(t, L.s1, L.s1 + 0.3));
      const inBot = eo(lin(t, L.s2 - 0.15, L.s2 + 0.15));
      return (
        <>
          <div style={{position: 'absolute', left: 30 - 1100 * (1 - inTop), top: 330, width: 1020, height: 640, overflow: 'hidden', borderRadius: 30, border: `8px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, opacity: two ? 0.55 : 1}}>
            <div style={{position: 'absolute', left: -30 - 40 * lin(t, L.s1, L.s2), top: -330, width: 1080, height: 1920}}>
              <Env k="bath" t={t} />
              <APit cx={460} cy={720} w={1150} {...HAK} outfit="singlet" bottom="kain" expr="smile" turn={-0.4} tilt={-6} poses={[{t: 0, h: 'armUp'}, {t: L.s1 + 0.2, h: 'pat'}, {t: wt(15, 'deodoran') - 0.1, h: 'spray'}]} prop={t > wt(15, 'deodoran') - 0.1 ? 'gosmell' : 'towel'} propSrc="gosmell11/original.png" shadow={false} />
            </div>
            <div style={{position: 'absolute', left: 20, top: 20}}>
              <Pop at={L.s1}>
                <div style={{background: YEL, border: `6px solid ${INK}`, borderRadius: 14, padding: '4px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 56}}>01</div>
              </Pop>
            </div>
            <div style={{position: 'absolute', right: 24, bottom: 24, display: 'flex', gap: 12}}>
              {[['BERSIH ✓', wt(15, 'bersih')], ['KERING ✓', wt(15, 'kering')]].map(([s, a]) => (
                <Pop key={s as string} at={a as number}>
                  <div style={{background: GRN, color: '#FFFFFF', border: `6px solid ${INK}`, borderRadius: 14, padding: '8px 16px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 44, boxShadow: `0 0 30px ${GRN}`}}>{s}</div>
                </Pop>
              ))}
            </div>
            <div style={{position: 'absolute', right: 24, top: 24}}>
              <Pop at={wt(16, 'berpeluh')}>
                <div style={{background: '#FFFFFF', border: `5px solid ${INK}`, borderRadius: 12, padding: '6px 14px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 32, color: RED}}>BUKAN LEPAS BERPELUH</div>
              </Pop>
            </div>
          </div>
          <div style={{position: 'absolute', left: 30 - 1100 * (1 - inBot), top: 1000, width: 1020, height: 620, overflow: 'hidden', borderRadius: 30, border: `8px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, background: '#1F5296', opacity: two ? 1 : 0}}>
            {/* shirt / wrist icons with perfume = OK */}
            <svg width={1020} height={620} style={{position: 'absolute', inset: 0}}>
              <g transform="translate(150 300)">
                <path d="M-110 -100 L -50 -130 Q 0 -100 50 -130 L 110 -100 L 140 -20 L 90 0 L 90 150 L -90 150 L -90 0 L -140 -20 Z" fill="#FFFFFF" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                <text y={210} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={40} fill="#FFFFFF" stroke={INK} strokeWidth={7} paintOrder="stroke">BAJU ✓</text>
              </g>
              <g transform="translate(420 300)">
                <rect x={-60} y={-120} width={120} height={260} rx={50} fill="#B47A4E" stroke={INK} strokeWidth={8} />
                <circle cx={0} cy={-20} r={18} fill="#E3584B" stroke={INK} strokeWidth={5} opacity={0.6 + 0.4 * Math.sin(t * 8)} />
                <text y={210} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={40} fill="#FFFFFF" stroke={INK} strokeWidth={7} paintOrder="stroke">NADI ✓</text>
              </g>
              <g transform="translate(800 300)">
                <path d="M-120 -40 Q -60 -160 60 -120 Q 140 -80 120 40 Q 40 20 -20 60 Q -80 80 -120 -40 Z" fill="#B47A4E" stroke={INK} strokeWidth={8} />
                <path d="M-40 -40 q 30 30 60 0" stroke="#5A3A22" strokeWidth={6} fill="none" />
                <text y={210} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={40} fill="#FFFFFF" stroke={INK} strokeWidth={7} paintOrder="stroke">KETIAK</text>
              </g>
            </svg>
            <Mist t={t} at={wt(17, 'baju') - 0.1} x={150} y={280} dir={-1} dur={0.5} n={14} color={GOLD} />
            <Mist t={t} at={wt(17, 'nadi') - 0.1} x={420} y={260} dir={-1} dur={0.5} n={14} color={GOLD} />
            <div style={{position: 'absolute', left: 0, top: -1000}}>
              <BigX t={t} at={wt(18, 'emergency')} x={800} y={1290} size={230} />
            </div>
            <div style={{position: 'absolute', left: 20, top: 20}}>
              <Pop at={L.s2}>
                <div style={{background: YEL, border: `6px solid ${INK}`, borderRadius: 14, padding: '4px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 56}}>02</div>
              </Pop>
            </div>
          </div>
        </>
      );
    },
  },
  /* 11 — reveal: clean counter, slow upward tilt base → nozzle */
  {
    from: L.sebab,
    env: 'counter',
    cam: (u) => ({s: 1.12 + 0.06 * ease(u), y: -260 + 520 * ease(u)}),
    render: (t) => {
      const d = eo(lin(t, wt(20, 'gosmell') - 0.4, wt(20, 'gosmell') + 0.15));
      return (
        <>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: 'scale(1,-1)', transformOrigin: '540px 1610px', opacity: 0.18 * d}}>
            <Bottle k="original" x={540} y={1150} h={920} t={t} float={false} shadow={false} />
          </div>
          <Bottle k="original" x={540} y={1150 + (1 - d) * 160} h={920} t={t} float={false} shadow={false} o={d} />
        </>
      );
    },
    hud: (t) => (
      <>
        <Spec t={t} at={wt(20, 'natural')} x1={470} y1={1120} x2={300} y2={1000} text="NATURAL" side={-1} />
        <Spec t={t} at={wt(20, '90ml')} x1={610} y1={1520} x2={780} y2={1400} text="90 ML" />
        <Tag at={wt(20, 'rutin')} text="RUTIN PAGI" x={820} y={560} bg={YEL} rot={5} size={48} />
      </>
    ),
  },
  /* 12 — macro push-in on the nozzle: light fine mist + 3 steps */
  {
    from: L.ringan,
    env: 'counter',
    cam: (u) => ({s: 1.25 + 0.2 * ease(u), y: 260, x: 40}),
    render: (t) => (
      <>
        <Bottle k="original" x={540} y={1150 + (t > wt(22, 'goncang') && t < wt(22, 'sembur') ? Math.sin(t * 40) * 14 : 0)} h={920} t={t} float={false} shadow={false} rot={t > wt(22, 'goncang') && t < wt(22, 'sembur') ? Math.sin(t * 40) * 6 : 0} />
        <Mist t={t} at={wt(21, 'spray')} x={560} y={760} dir={1} dur={1.0} n={30} color="#E9F6FF" spread={1.2} />
        <Mist t={t} at={wt(22, 'sembur')} x={560} y={760} dir={1} dur={1.0} n={30} color="#E9F6FF" spread={1.2} />
      </>
    ),
    hud: (t) => {
      const st: [string, number][] = [
        ['GONCANG', wt(22, 'goncang')],
        ['SEMBUR', wt(22, 'sembur')],
        ['TUNGGU KERING', wt(22, 'tunggu')],
      ];
      return (
        <>
          <Tag at={wt(21, 'ringan')} text="RINGAN · NIPIS" x={300} y={560} bg={GRN} color="#FFFFFF" rot={-5} size={48} />
          {st.map(([s, at], i) => {
            const act = t >= at && (i === 2 || t < st[i + 1][1]);
            return (
              <div key={s} style={{position: 'absolute', left: 40 + i * 345, top: 1440, transform: `scale(${act ? 1.06 : 0.94})`}}>
                <Pop at={at}>
                  <div style={{width: 310, textAlign: 'center', background: act ? YEL : '#FFFFFF', border: `7px solid ${INK}`, borderRadius: 18, padding: '12px 6px', boxShadow: `7px 7px 0 ${INK}`, fontFamily: 'Montserrat', fontWeight: 900, fontSize: s.length > 10 ? 34 : 42}}>
                    {i + 1}. {s}
                  </div>
                </Pop>
              </div>
            );
          })}
        </>
      );
    },
  },
  /* 13 — all skin types */
  {
    from: L.kulit,
    env: 'counter',
    cam: push(1.06, 1),
    render: (t) => <Bottle k="original" x={540} y={1150} h={920} t={t} float={false} shadow={false} />,
    hud: () => (
      <>
        {['#F1C9A5', '#C98B5E', '#7A4A2A'].map((c, i) => (
          <div key={c} style={{position: 'absolute', left: 90 + i * 330, top: 470}}>
            <Pop at={wt(23, 'semua') + i * 0.1}>
              <div style={{width: 240, height: 110, borderRadius: 55, background: c, border: `7px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 12}}>
                <div style={{width: 60, height: 60, borderRadius: 12, background: GRN, border: `5px solid ${INK}`, color: '#FFF', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✓</div>
              </div>
            </Pop>
          </div>
        ))}
        <Tag at={wt(23, 'semua')} text="ALL SKIN TYPE" x={540} y={680} bg={YEL} rot={-3} />
      </>
    ),
  },
  /* 14 — Original beside the perfume: a match, doesn't clash */
  {
    from: L.ori,
    env: 'none',
    cam: push(1.08, 1),
    render: (t) => (
      <>
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <rect x={40} y={340} width={1000} height={1300} rx={50} fill="#1E4FC2" stroke={INK} strokeWidth={10} />
          <circle cx={540} cy={1000} r={360} fill="#FFFFFF" opacity={0.15} />
        </svg>
        <Bottle k="original" x={360} y={1000} h={720} t={t} />
        <Perfume x={760} y={1080} s={1.15} t={t + 1} />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <path d="M440 650 Q 560 560 690 820" stroke="#FFFFFF" strokeWidth={8} fill="none" strokeDasharray="18 14" opacity={lin(t, wt(24, 'ganggu'), wt(24, 'ganggu') + 0.3)} />
        </svg>
      </>
    ),
    hud: () => (
      <>
        <Tag at={wt(24, 'ganggu')} text="TAK GANGGU PERFUME ✓" x={540} y={460} bg={GRN} color="#FFFFFF" rot={-3} size={48} />
        <Tag at={wt(25, 'original')} text="ORIGINAL · TANPA PEWANGI" x={540} y={1530} bg={YEL} rot={2} size={46} />
      </>
    ),
  },
  /* 15 — five fruity variants: horizontal tracking pan, colour per fruit */
  {
    from: L.buah,
    env: 'none',
    render: (t) => {
      let cur = -1;
      VAR.forEach((v, i) => {
        if (t >= v[3] - 0.15) cur = i;
      });
      let px = -1080;
      if (cur >= 0) {
        const k = eo(lin(t, VAR[cur][3] - 0.15, VAR[cur][3] + 0.12));
        px = (cur - 1) * 1080 + 1080 * k;
      }
      return (
        <>
          <div style={{position: 'absolute', left: -px, top: 0, width: 1080 * 6, height: 1920}}>
            <div style={{position: 'absolute', left: -1080, top: 0, width: 1080, height: 1920, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
              <Pop at={wt(26, 'buah')}>
                <div style={{display: 'flex', flexWrap: 'wrap', columnGap: 90, rowGap: 110, justifyContent: 'center', width: 900, marginBottom: 80}}>
                  {VAR.map(([k], i) => (
                    <div key={k} style={{width: 220, height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateY(${Math.sin(i * 1.3) * 14}px) scale(1.35)`}}>
                      <Fruit k={k} size={220} />
                    </div>
                  ))}
                </div>
                <div style={{marginTop: 30, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 84, color: '#FFFFFF', WebkitTextStroke: `11px ${INK}`, paintOrder: 'stroke', textAlign: 'center'}}>BUAH / MANIS?</div>
              </Pop>
            </div>
            {VAR.map(([k, name, col], i) => (
              <div key={k} style={{position: 'absolute', left: i * 1080, top: 0, width: 1080, height: 1920, overflow: 'hidden'}}>
                <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
                  <rect x={40} y={340} width={1000} height={1300} rx={50} fill={col} stroke={INK} strokeWidth={10} />
                  <defs>
                    <pattern id={`vg13${i}`} width={50} height={50} patternUnits="userSpaceOnUse">
                      <path d="M50 0 L0 0 L0 50" fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={0.25} />
                    </pattern>
                  </defs>
                  <rect x={40} y={340} width={1000} height={1300} rx={50} fill={`url(#vg13${i})`} />
                  <circle cx={540} cy={1000} r={330} fill="#FFFFFF" opacity={0.2} />
                </svg>
                <div style={{position: 'absolute', left: 90, top: 420}}>
                  <Fruit k={k} size={230} />
                </div>
                <Bottle k={k} x={600} y={1010} h={720} t={t + i} />
                <div style={{position: 'absolute', left: 0, right: 0, top: 1400, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: name.length > 11 ? 92 : 108, color: '#FFFFFF', WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke'}}>{name}</div>
                <div style={{position: 'absolute', right: 80, top: 380, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 50, color: '#FFFFFF', WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke'}}>{i + 2}/6</div>
              </div>
            ))}
          </div>
          {cur >= 0 && t - (VAR[cur][3] - 0.15) < 0.25 && (
            <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
              {Array.from({length: 8}, (_, i) => <line key={i} x1={0} y1={400 + i * 150} x2={1080} y2={400 + i * 150} stroke="#FFFFFF" strokeWidth={6} opacity={0.25} />)}
            </svg>
          )}
        </>
      );
    },
  },
  /* 16 — Hakim walks out of the house, 3/4, confident; disclaimer + "jangan harap perfume" */
  {
    from: L.ingat,
    env: 'porch',
    cam: push(1.08, 1.0),
    render: (t) => <A x={170 + 90 * ease(lin(t, L.ingat, L.ingat + 1.6))} y={440} w={740} {...HAK} outfit="kemeja" expr="smile" turn={-0.5} tilt={-4} lean={-2} walk={t < L.ingat + 1.6 ? 1.4 : 0} poses={[{t: 0, h: 'down'}, {t: L.ingat + 1.6, h: 'wave'}]} talk />,
    hud: (t) => (
      <>
        <div style={{position: 'absolute', left: 40, top: 470}}>
          <Pop at={wt(29, 'kesan')}>
            <div style={{background: '#FFFFFF', border: `5px solid ${INK}`, borderRadius: 12, padding: '10px 18px', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 30, color: INK, boxShadow: `5px 5px 0 ${INK}`, maxWidth: 360}}>Kesan berbeza bagi setiap individu</div>
          </Pop>
        </div>
        <CheckRow t={t} at={wt(30, 'perfume')} text="PERFUME ≠ TUTUP PELUH" x={40} y={1380} />
      </>
    ),
  },
  /* 17 — CTA: slow pull-back to clean full frame, bottle on the right, bag + arrow */
  {
    from: L.cta,
    env: 'porch',
    cam: (u) => ({s: 1.3 - 0.3 * eo(u), x: 140 * (1 - eo(u)), y: 120 * (1 - eo(u))}),
    render: (t) => (
      <>
        <A x={-40} y={470} w={700} {...HAK} outfit="kemeja" expr="proud" turn={0.45} tilt={4} poses={[{t: 0, h: 'thumbs'}]} />
        <Bottle k="original" x={860} y={1120} h={640} t={t} />
      </>
    ),
    hud: (t) => (
      <>
        <Pop at={wt(31, 'beg')} style={{position: 'absolute', left: 540, top: 1380}}>
          <BeliBag size={230} />
        </Pop>
        <Pop at={wt(31, 'beg') + 0.15} style={{position: 'absolute', left: 800, top: 1480}}>
          <div style={{transform: `translateY(${Math.abs(Math.sin(t * 6)) * 22}px)`}}>
            <DownArrow size={150} />
          </div>
        </Pop>
        <Tag at={wt(32, 'share')} text="↗ SHARE KAT KAWAN" x={760} y={560} bg="#FFFFFF" rot={5} size={46} />
      </>
    ),
  },
];

const SFX: [string, number, number][] = [
  ['sfx3', wt(0, 'bau') - 0.05, 0.3],
  ['sfx3', wt(5, 'tiga'), 0.25],
  ['sfx3', HIT + 0.1, 0.35],
  ['sfx4', wt(20, 'gosmell') - 0.4, 0.45],
  ['sfx3', wt(31, 'beg'), 0.6],
];

export const GoSmell13Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let si = 0;
  while (si < SC.length - 1 && t >= SC[si + 1].from) si++;
  const sc = SC[si];
  const end = si < SC.length - 1 ? SC[si + 1].from : GOSMELL13_S;
  const u = Math.min(1, Math.max(0, (t - sc.from) / Math.max(0.5, end - sc.from)));
  const c: Cam = {s: 1, x: 0, y: 0, r: 0, ...(sc.cam ? sc.cam(u, t) : {s: 1 + 0.03 * u})};
  const cut = t - sc.from < 0.1 ? 1 - (t - sc.from) / 0.1 : 0;
  const world = `translate(${c.x}px, ${c.y}px) rotate(${c.r}deg) scale(${c.s * (1 + cut * 0.03)})`;
  const par = `translate(${c.x * 0.5}px, ${c.y * 0.5}px) rotate(${c.r * 0.5}deg) scale(${1 + (c.s - 1) * 0.5})`;
  const wr = sc.wipe ? 1500 * eo(lin(t, sc.from, sc.from + 0.45)) : 0;
  return (
    <AbsoluteFill style={{background: '#173F78', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: par, transformOrigin: '50% 55%'}}>
        <Blueprint set="none" t={t} dark={sc.env === 'lab'} />
      </AbsoluteFill>
      <AbsoluteFill style={{transform: world, transformOrigin: '50% 55%'}}>
        {sc.env !== 'none' && <Env k={sc.env} t={t} />}
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: sc.env === 'none' ? 0 : 0.5}}>
          <defs>
            <pattern id="gOver13" width={60} height={60} patternUnits="userSpaceOnUse">
              <path d="M60 0 L0 0 L0 60" fill="none" stroke="#FFFFFF" strokeWidth={1.5} opacity={0.35} />
            </pattern>
          </defs>
          <rect width={1080} height={1920} fill="url(#gOver13)" />
        </svg>
        {sc.render(t)}
      </AbsoluteFill>
      {/* circle wipe: previous scene (mamak) shrinks away as a hole opens */}
      {sc.wipe && wr < 1500 && (
        <AbsoluteFill style={{WebkitMaskImage: `radial-gradient(circle at 50% 50%, transparent ${wr}px, black ${wr + 2}px)`, maskImage: `radial-gradient(circle at 50% 50%, transparent ${wr}px, black ${wr + 2}px)`}}>
          <Env k="mamak" t={t} />
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <circle cx={540} cy={960} r={wr} fill="none" stroke={INK} strokeWidth={14} />
          </svg>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(4,12,30,0.45) 100%)'}} />
      {sc.hud && sc.hud(t)}
      <Grain />
      <Caption11 t={t} words={W} y={200} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('gosmell13/voice.mp3')} />
      {SFX.map(([s, at, v], i) => (
        <Sequence key={i} from={Math.round(at * fps)}>
          <Audio src={staticFile(`alltou/${s}.mp3`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
