// Hair7 — Style 7 (oyster_crabb): realistic 3D macro explainer for Hana Femme Ice-Cool Hair Removal Cream.
// Claims only as the VO says them; shop figures from the user's own listing screenshot (4.6★, 76.2K sold).
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, continueRender, delayRender, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {camPath, Cam, Env, Key, makeCam, Post} from './s5/world5';
import {CLOCK, ClockSet, PROD, ProdSet, SECT, Section, SkinMacro, SkinProps, WaxSet, WAX} from './s7/hair7';
import {Callout7, Caption7, Disclaimer7, Grade7, Pill7, TopLabel7, Word7} from './s7/ui7';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';
import captions from './captions-hair7.json';

export const HAIR7_S = 64.4;
const words = captions as Word7[];
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const kick = (at: number, a = 0.05, d = 0.5) => (t: number) => (t > at && t < at + d ? a * (1 - (t - at) / d) : 0);
type V3 = [number, number, number];
const S = (x: number, y: number, z: number): V3 => [SECT.x + x, y, SECT.z + z];
const W = (x: number, y: number, z: number): V3 => [WAX.x + x, y, WAX.z + z];
const C = (x: number, y: number, z: number): V3 => [CLOCK.x + x, y, CLOCK.z + z];
const P = (x: number, y: number, z: number): V3 => [PROD.x + x, y, PROD.z + z];
const sp = (cam: THREE.PerspectiveCamera, p: V3): [number, number] => {
  const v = new THREE.Vector3(...p).project(cam);
  return [((v.x + 1) / 2) * 1080, ((1 - v.y) / 2) * 1920];
};

type Set =
  | {kind: 'skin'; s: (t: number) => Omit<SkinProps, 't'>}
  | {kind: 'sect'; stub: number; regrow?: (t: number) => number; red?: (t: number) => number; heat?: (t: number) => number; lines?: (t: number) => number}
  | {kind: 'wax'; pull: (t: number) => number}
  | {kind: 'clock'; speed: number; dim?: (t: number) => number}
  | {kind: 'prod'; spin?: (t: number) => number; sweep?: (t: number) => number; rise?: (t: number) => number; float?: number};
type Shot = {from: number; to: number; keys: Key[]; set: Set; ui?: (t: number, cam: THREE.PerspectiveCamera) => React.ReactNode; shake?: (t: number) => number};

const RX = (t: number, a: number, b: number, x0 = -4.6, x1 = 4.6) => x0 + (x1 - x0) * lin(t, a, b);
const SAFE = 'Buat ujian tampalan dulu. Jangan guna pada kulit luka. Maksimum 10 minit.';

const SHOTS: Shot[] = [
  /* 1 HOOK: low macro pan across thick coarse hair */
  {
    from: 0,
    to: 2.5,
    keys: [
      [0, [-4.4, 0.5, 2.9], [-3.4, 0.32, 0], 36],
      [2.5, [1.6, 0.48, 2.6], [2.6, 0.3, 0], 34],
    ],
    set: {kind: 'skin', s: () => ({})},
    ui: () => (
      <>
        <TopLabel7 strong text="Bulu ketiak" at={0.3} />
        <Pill7 text="Aiman" at={1.0} x={540} y={440} />
      </>
    ),
  },
  /* razor glides and cuts at the surface */
  {
    from: 2.5,
    to: 4.0,
    keys: [
      [2.5, [-3.0, 1.1, 3.4], [-2.4, 0.2, 0], 36],
      [4.0, [2.4, 1.0, 3.2], [3.0, 0.2, 0], 36],
    ],
    set: {kind: 'skin', s: (t) => ({cut: RX(t, 2.55, 3.9, -4.6, 5), razor: [RX(t, 2.55, 3.9, -4.6, 5), 0, 0]})},
    ui: () => <TopLabel7 strong text="Baru cukur" at={2.6} />,
  },
  /* 2–3 days later: blunt, coarse regrowth */
  {
    from: 4.0,
    to: 5.7,
    keys: [
      [4.0, [-0.9, 0.5, 2.4], [0, 0.12, 0], 34],
      [5.7, [-0.3, 0.38, 1.7], [0, 0.1, 0], 32],
    ],
    set: {kind: 'skin', s: (t) => ({cut: 99, regrow: lin(t, 4.05, 5.2)})},
    ui: () => <TopLabel7 strong text="2–3 hari kemudian" at={4.05} />,
  },
  /* cut at the surface, root stays under the skin */
  {
    from: 5.7,
    to: 7.9,
    keys: [
      [5.7, S(0.9, -0.9, 7.6), S(0, -1.2, 0), 36],
      [7.9, S(0.3, -1.0, 6.6), S(0, -1.2, 0), 34],
    ],
    set: {kind: 'sect', stub: 1, regrow: () => 1},
    ui: (t, cam) => {
      const b = sp(cam, S(0, -1.85, 1.15));
      const s = sp(cam, S(1.3, 0.25, 1.15));
      return (
        <>
          <Callout7 text="Akar masih di bawah kulit" at={5.82} from={b} to={[b[0] + 60, b[1] - 170]} align="left" />
          <Callout7 text="Dipotong di permukaan" at={6.36} from={s} to={[s[0] - 40, s[1] - 150]} align="left" />
        </>
      );
    },
  },
  /* 2 stinging & itch: redness spreads, heat particles rise */
  {
    from: 7.9,
    to: 12.2,
    keys: [
      [7.9, S(-1.2, 0.6, 4.6), S(0, -0.35, 0), 36],
      [12.2, S(0.2, 0.3, 3.2), S(0, -0.3, 0), 34],
    ],
    set: {kind: 'sect', stub: 1, regrow: () => 1, red: (t) => lin(t, 8.6, 10.6), heat: (t) => lin(t, 9.6, 10.8)},
    ui: (t, cam) => {
      const e = sp(cam, S(-0.6, -0.14, 1.12));
      return (
        <>
          <Callout7 text="Kulit kemerahan" at={9.9} from={e} to={[e[0] + 60, e[1] + 260]} align="right" />
          <TopLabel7 strong text="Pedih & gatal" at={10.78} />
          <Disclaimer7 text="Gatal atau ruam berpanjangan? Jumpa doktor." from={10.4} to={12.2} />
        </>
      );
    },
  },
  /* 3 friction: side-profile tracking with the blade, pass 1 */
  {
    from: 12.2,
    to: 15.6,
    keys: [
      [12.2, [-3.6, 0.42, 2.0], [-3.0, 0.12, 0], 34],
      [15.6, [3.0, 0.42, 2.0], [3.6, 0.12, 0], 34],
    ],
    set: {kind: 'skin', s: (t) => ({cut: 99, regrow: 0.5, razor: [RX(t, 12.3, 15.5, -4.4, 4.8), 0, 0], lines: 0.5 * lin(t, 12.6, 15.4), redness: 0.25})},
    ui: () => <TopLabel7 strong text="Kulit sensitif" at={13.8} />,
  },
  /* passes 2 & 3: thin red friction lines build up */
  {
    from: 15.6,
    to: 19.5,
    keys: [
      [15.6, [1.6, 2.6, 3.3], [0, 0, 0.2], 38],
      [19.5, [-0.4, 2.0, 2.6], [0, 0, 0.2], 36],
    ],
    set: {
      kind: 'skin',
      s: (t) => ({cut: 99, regrow: 0.5, razor: t < 17.4 ? [RX(t, 15.7, 17.3, -4.6, 4.8), 0, 0] : [RX(t, 17.5, 19.2, -4.6, 4.8), 0, 0], lines: 0.5 + 0.5 * lin(t, 15.8, 19), redness: 0.25 + 0.45 * lin(t, 15.8, 19)}),
    },
    ui: (t, cam) => {
      const l = sp(cam, [0.1, 0.0, 0.4]);
      return (
        <>
          <TopLabel7 strong text="Geseran pisau" at={15.6} until={16.6} />
          <TopLabel7 strong text="Rasa tegang" at={16.68} />
          <Callout7 text="Kesan halus" at={17.44} from={l} to={[l[0] - 80, l[1] + 300]} align="right" />
        </>
      );
    },
  },
  /* 4 wax: strip pulls up, sharp shake */
  {
    from: 19.5,
    to: 22.7,
    shake: kick(21.45, 0.05, 0.5),
    keys: [
      [19.5, W(1.0, 3.0, 3.8), W(0.2, 0.2, 0), 38],
      [22.7, W(0.4, 2.7, 3.2), W(0.2, 0.4, 0), 36],
    ],
    set: {kind: 'wax', pull: (t) => lin(t, 21.35, 21.75)},
    ui: () => (
      <>
        <TopLabel7 strong text="Wax" at={20.6} until={21.8} />
        <TopLabel7 strong text="Sakit" at={21.82} />
      </>
    ),
  },
  /* time wasted: wall clock time-lapse (short) */
  {
    from: 22.7,
    to: 25.3,
    keys: [
      [22.7, C(1.3, 0.7, 5.2), C(0, 0, 0), 34],
      [25.3, C(0.3, 0.2, 3.9), C(0, 0, 0), 32],
    ],
    set: {kind: 'clock', speed: 14},
    ui: () => (
      <>
        <TopLabel7 strong text="Ambil masa lama" at={22.78} until={24.4} />
        <TopLabel7 strong text="Leceh" at={24.48} />
      </>
    ),
  },
  /* inconsistent: patchy result, half still long */
  {
    from: 25.3,
    to: 28.9,
    keys: [
      [25.3, [-3.2, 1.3, 3.3], [-0.6, 0.2, 0], 36],
      [28.9, [2.2, 1.1, 3.0], [0.6, 0.2, 0], 36],
    ],
    set: {kind: 'skin', s: () => ({cut: 0.2, regrow: 0.35})},
    ui: () => (
      <>
        <TopLabel7 strong text="Tak konsisten" at={25.4} until={27.5} />
        <TopLabel7 strong text="Tunggu mood…" at={27.6} />
      </>
    ),
  },
  /* put off till the event's over: hair grows back, party lights go out */
  {
    from: 28.9,
    to: 31.8,
    keys: [
      [28.9, [-0.6, 0.55, 2.4], [0, 0.35, 0], 36],
      [31.8, [0.4, 0.6, 2.9], [0, 0.45, 0], 36],
    ],
    set: {kind: 'skin', s: (t) => ({cut: 99, regrow: 0.4 + 2.2 * lin(t, 29.0, 31.4), party: 1 - lin(t, 30.6, 31.5)})},
    ui: () => (
      <>
        <TopLabel7 strong text="Tangguh" at={29.98} until={30.8} />
        <TopLabel7 strong text="Acara dah habis" at={30.82} />
      </>
    ),
  },
  /* 5 HERO reveal: icy set, tube rises and spins, light sweep */
  {
    from: 31.8,
    to: 36.1,
    keys: [
      [31.8, P(1.8, 2.3, 6.8), P(0.2, 1.5, 0), 36],
      [36.1, P(-0.6, 1.9, 5.4), P(0.2, 1.5, 0), 34],
    ],
    set: {kind: 'prod', spin: (t) => -1.4 + 1.4 * lin(t, 31.85, 33.6), rise: (t) => lin(t, 31.85, 32.5), sweep: (t) => -1 + 2 * lin(t, 33.7, 35.0)},
    ui: () => (
      <>
        <Pill7 text="Hana Femme Ice-Cool Hair Removal Cream" at={32.8} x={540} y={330} />
        <Disclaimer7 text={SAFE} from={32.8} to={36.1} />
      </>
    ),
  },
  /* 6 botanicals over the cream-covered skin (orbit) */
  {
    from: 36.1,
    to: 40.4,
    keys: [
      [36.1, [-2.6, 1.7, 3.2], [0, 0.4, 0], 38],
      [38.3, [0, 1.8, 3.7], [0, 0.4, 0], 38],
      [40.4, [2.5, 1.7, 3.0], [0, 0.4, 0], 38],
    ],
    set: {kind: 'skin', s: (t) => ({cream: [-6, 6], soften: 0.15, leaves: lin(t, 36.3, 40.2)})},
    ui: () => (
      <>
        <TopLabel7 strong text="Kompleks botani 3 pelembut" at={36.4} until={38.3} />
        <TopLabel7 strong text="Centella Asiatica" at={38.32} until={39.76} />
        <TopLabel7 strong text="Bisabolol" at={39.78} />
      </>
    ),
  },
  /* moisturising spheres settle into a soft shield */
  {
    from: 40.4,
    to: 44.4,
    keys: [
      [40.4, [1.0, 2.2, 2.6], [0, 0.3, 0], 38],
      [44.4, [0.2, 1.7, 2.0], [0, 0.25, 0], 36],
    ],
    set: {kind: 'skin', s: (t) => ({cream: [-6, 6], soften: 0.15, spheres: lin(t, 40.5, 43.0), shield: lin(t, 42.2, 44.0)})},
    ui: () => (
      <>
        <TopLabel7 strong text="Niacinamide" at={40.54} until={41.52} />
        <TopLabel7 strong text="Glycerin" at={41.54} until={42.22} />
        <TopLabel7 strong text="Trehalose" at={42.24} until={43.28} />
        <TopLabel7 strong text="Ekstrak tumbuhan" at={43.3} />
        <Disclaimer7 text="Kesan berbeza bagi setiap individu." from={40.4} to={44.4} />
      </>
    ),
  },
  /* 7 how to use: cream spreads evenly */
  {
    from: 44.4,
    to: 48.2,
    keys: [
      [44.4, [-2.4, 1.4, 3.3], [-0.6, 0.2, 0], 36],
      [48.2, [0.6, 1.2, 3.0], [0.6, 0.2, 0], 34],
    ],
    set: {kind: 'skin', s: (t) => ({cream: [-5.5, -5.5 + 11 * lin(t, 44.5, 47.6)], soften: 0.15})},
    ui: () => (
      <>
        <TopLabel7 strong text="Bawah lengan · Lengan · Kaki" at={45.46} />
        <Disclaimer7 text={SAFE} from={44.4} to={48.2} />
      </>
    ),
  },
  /* leave it on — timer, never past 10 minutes */
  {
    from: 48.2,
    to: 51.2,
    keys: [
      [48.2, [1.8, 1.0, 2.8], [0, 0.15, 0], 36],
      [51.2, [0.6, 0.8, 2.2], [0, 0.15, 0], 34],
    ],
    set: {kind: 'skin', s: (t) => ({cream: [-6, 6], soften: 0.15 + 0.85 * lin(t, 48.6, 51.0)})},
    ui: (t) => (
      <>
        <Timer t={t} at={48.5} />
        <Disclaimer7 text={SAFE} from={48.2} to={51.2} />
      </>
    ),
  },
  /* spatula sweeps the cream away together with the hair */
  {
    from: 51.2,
    to: 52.9,
    keys: [
      [51.2, [-3.2, 0.85, 3.0], [-2.4, 0.15, 0], 34],
      [52.9, [2.6, 0.85, 3.0], [3.2, 0.15, 0], 34],
    ],
    set: {kind: 'skin', s: (t) => ({soften: 1, cream: [-6, 6], spat: [RX(t, 51.3, 52.8, -4.4, 5.2), 0.02, 0], cleared: RX(t, 51.3, 52.8, -4.4, 5.2)})},
    ui: () => <TopLabel7 strong text="Spatula" at={52.2} />,
  },
  /* rinse: clear drops, smooth glossy skin */
  {
    from: 52.9,
    to: 54.5,
    keys: [
      [52.9, [0.4, 1.6, 3.0], [0, 0.1, 0], 36],
      [54.5, [-0.2, 1.1, 2.3], [0, 0.05, 0], 34],
    ],
    set: {kind: 'skin', s: (t) => ({cleared: 99, rinse: 1 - lin(t, 53.9, 54.4), wet: lin(t, 53.0, 53.8)})},
    ui: () => <TopLabel7 strong text="Atau bilas" at={52.9} />,
  },
  /* 8 proof: shop listing card from the user's screenshot */
  {
    from: 54.5,
    to: 59.4,
    keys: [
      [54.5, P(-1.7, 2.1, 6.4), P(0.2, 1.4, 0), 38],
      [59.4, P(0.8, 1.9, 5.6), P(0.2, 1.5, 0), 36],
    ],
    set: {kind: 'prod', spin: (t) => -0.25 + 0.5 * lin(t, 54.5, 59.4), float: 1},
    ui: (t) => (
      <>
        <SS t={t} at={54.7} y={300} />
        <Disclaimer7 text={SAFE} from={54.5} to={59.4} />
      </>
    ),
  },
  /* CTA: gentle zoom-out, yellow bag bouncing */
  {
    from: 59.4,
    to: HAIR7_S + 1,
    keys: [
      [59.4, P(0.3, 1.8, 4.9), P(0.2, 1.45, 0), 36],
      [HAIR7_S, P(0.4, 2.1, 6.4), P(0.2, 1.4, 0), 38],
    ],
    set: {kind: 'prod', spin: (t) => 0.15 * Math.sin(t * 0.8), float: 1},
    ui: (t) => (
      <>
        <div style={{position: 'absolute', left: 770, top: 1300, transform: `translateY(${-Math.abs(Math.sin(t * 4)) * 14}px)`, opacity: lin(t, 62.2, 62.5)}}>
          <BeliBag size={190} />
        </div>
        <div style={{position: 'absolute', left: 820, top: 1170, opacity: lin(t, 62.3, 62.6)}}>
          <DownArrow size={110} />
        </div>
        <Disclaimer7 text={SAFE} from={59.4} to={HAIR7_S + 1} />
      </>
    ),
  },
];

/* minimal timer ring: 5 MINIT → 10 MINIT (never longer) */
const Timer: React.FC<{t: number; at: number}> = ({t, at}) => {
  const o = lin(t, at, at + 0.25);
  if (o <= 0) return null;
  const k = lin(t, at + 0.2, at + 2.2);
  const mins = k < 0.5 ? 5 : 10;
  const R = 120,
    c = 2 * Math.PI * R;
  return (
    <div style={{position: 'absolute', left: 540 - 160, top: 360, width: 320, height: 320, opacity: o, transform: `scale(${0.92 + 0.08 * o})`}}>
      <svg width={320} height={320} style={{filter: 'drop-shadow(0 6px 18px rgba(0,0,0,0.45))'}}>
        <circle cx={160} cy={160} r={R + 22} fill="rgba(255,255,255,0.14)" />
        <circle cx={160} cy={160} r={R} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth={14} />
        <circle cx={160} cy={160} r={R} fill="none" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" strokeDasharray={`${c * k} ${c}`} transform="rotate(-90 160 160)" />
      </svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter, sans-serif', color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.5)'}}>
        <div style={{fontWeight: 700, fontSize: 96, lineHeight: 1}}>{mins}</div>
        <div style={{fontWeight: 600, fontSize: 34, letterSpacing: 4}}>MINIT</div>
      </div>
      <div style={{position: 'absolute', left: -60, right: -60, top: 340, textAlign: 'center', fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 36, color: '#fff', opacity: lin(t, 50.0, 50.3), textShadow: '0 2px 8px rgba(0,0,0,0.55)'}}>Jangan lebih 10 minit</div>
    </div>
  );
};

/* the user's own Star Shop listing screenshot (text untouched) */
const SS: React.FC<{t: number; at: number; y: number}> = ({t, at, y}) => {
  const k = lin(t, at, at + 0.35);
  if (k <= 0) return null;
  const w = 980;
  return <Img src={staticFile('hair7/ss.jpg')} style={{position: 'absolute', left: 50, top: y + (1 - k) * 40, width: w, height: (w * 217) / 1320, borderRadius: 22, opacity: k, boxShadow: '0 18px 50px rgba(0,0,0,0.45)'}} />;
};

const SFX: [string, number, number, number?][] = [
  ['razor', 2.55, 0.55, 1.4],
  ['razor', 12.3, 0.45, 3.2],
  ['razor', 15.7, 0.45, 1.6],
  ['razor', 17.5, 0.45, 1.7],
  ['rip', 21.35, 0.55, 1.0],
  ['clockfast', 22.75, 0.4, 2.5],
  ['sparkle', 33.7, 0.3, 1.8],
  ['bubbles', 44.6, 0.35, 1.7],
  ['splash', 52.95, 0.25, 1.6],
  ['pop', 62.3, 0.5],
];

const World: React.FC<{t: number; set: Set; cam: Cam; tube: HTMLImageElement | null; box: HTMLImageElement | null}> = ({t, set, cam, tube, box}) => {
  const env: Env = set.kind === 'prod' ? 'ice' : 'med';
  return (
    <>
      <Post cam={cam} env={env} t={t} />
      {set.kind === 'skin' && <SkinMacro t={t} {...set.s(t)} />}
      {set.kind === 'sect' && <Section t={t} stub={set.stub} regrow={set.regrow?.(t) ?? 0} redness={set.red?.(t) ?? 0} heat={set.heat?.(t) ?? 0} lines={set.lines?.(t) ?? 0} />}
      {set.kind === 'wax' && <WaxSet t={t} pull={set.pull(t)} />}
      {set.kind === 'clock' && <ClockSet t={t} speed={set.speed} dim={set.dim?.(t) ?? 0} />}
      {set.kind === 'prod' && <ProdSet t={t} tube={tube} box={box} spin={set.spin?.(t) ?? 0} sweep={set.sweep?.(t) ?? -1} rise={set.rise?.(t) ?? 1} float={set.float ?? 0} />}
    </>
  );
};

const useImg = (src: string) => {
  const [img, setImg] = React.useState<HTMLImageElement | null>(null);
  React.useEffect(() => {
    const h = delayRender(src);
    const im = new Image();
    im.onload = () => {
      setImg(im);
      continueRender(h);
    };
    im.onerror = () => continueRender(h);
    im.src = staticFile(src);
  }, [src]);
  return img;
};

export const Hair7Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  const shot = SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];
  const path = React.useMemo(() => {
    const k = {skin: 2.1, sect: 1.35, wax: 1.25, clock: 2.0, prod: 1.45}[shot.set.kind];
    return camPath(shot.keys.map(([tt, p, l, fv]) => [tt, [l[0] + (p[0] - l[0]) * k, l[1] + (p[1] - l[1]) * k, l[2] + (p[2] - l[2]) * k], l, fv] as Key));
  }, [shot]);
  const cam0 = path(t);
  const sh = shot.shake?.(t) ?? 0;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const cam: Cam = sh ? {pos: cam0.pos.clone().add(V(Math.sin(t * 61) * sh, Math.sin(t * 47) * sh, 0)), look: cam0.look.clone().add(V(Math.sin(t * 53) * sh, Math.sin(t * 41) * sh, 0)), fov: cam0.fov} : cam0;
  const pcam = makeCam(cam);
  const tube = useImg('hair7/tube.png');
  const box = useImg('hair7/boxfront.png');
  const flash = Math.max(0, 1 - Math.abs(t - 31.8) / 0.18);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={width} height={height} camera={{fov: cam.fov, position: [cam.pos.x, cam.pos.y, cam.pos.z], near: 0.05, far: 400}} gl={{antialias: true, preserveDrawingBuffer: true}}>
        <World t={t} set={shot.set} cam={cam} tube={tube} box={box} />
      </ThreeCanvas>
      <Grade7 />
      {shot.ui?.(t, pcam)}
      <Caption7 words={words} strong y={t >= 62.2 ? 1100 : 1372} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <AbsoluteFill style={{background: '#fff', opacity: flash * 0.8}} />
      <AbsoluteFill style={{background: '#000', opacity: interpolate(t, [0, 0.25], [1, 0], {extrapolateRight: 'clamp'})}} />
      <Audio src={staticFile('hair7/voice.mp3')} />
      {SFX.map(([s, at, v, len], i) => (
        <Sequence key={i} from={Math.round(at * fps)} durationInFrames={Math.round((len ?? 3) * fps)}>
          <Audio src={staticFile(`hair7/sfx/${s}.mp3`)} volume={(fr) => v * (len ? Math.min(1, Math.max(0, (len * fps - fr) / 10)) : 1)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
