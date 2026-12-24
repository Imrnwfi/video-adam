// Ritta7 — Style 7 (oyster_crabb): realistic 3D "medical render" explainer for Dr.Ritta SP68 toothpaste.
// Hard cuts every ~2–3s, every shot moving; Inter captions, top labels, leader-line callouts, small disclaimers.
// Claims only as the VO says them (10% hydroxyapatite, tetrasodium pyrophosphate, blue gel, 1.2 juta terjual, 4.8).
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, continueRender, delayRender, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {camPath, Cam, Env, Key, makeCam, Post} from './s5/world5';
import {Brush, BrushProps, GLASS, Macro, MacroProps, MACRO, PROD, ProductTable, Section, SECTION, Sink, SINK, Squeeze, SQUEEZE, TehAis, Teeth, TeethProps} from './s7/med7';
import {Callout7, Caption7, Disclaimer7, Grade7, Pill7, TopLabel7, Word7} from './s7/ui7';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';
import captions from './captions-ritta7.json';

export const RITTA7_S = 72.4;
const words = captions as Word7[];
const TUBE = 'ritta7/tube.png';
const T_ASP = 703 / 2111;
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const kick = (at: number, a = 0.05, d = 0.5) => (t: number) => (t > at && t < at + d ? a * (1 - (t - at) / d) : 0);
const M = (x: number, y: number, z: number): [number, number, number] => [MACRO.x + x, y, MACRO.z + z];
const S = (x: number, y: number, z: number): [number, number, number] => [SECTION.x + x, y, SECTION.z + z];
const P = (x: number, y: number, z: number): [number, number, number] => [PROD.x + x, y, PROD.z + z];
const G = (x: number, y: number, z: number): [number, number, number] => [GLASS.x + x, y, GLASS.z + z];
const Q = (x: number, y: number, z: number): [number, number, number] => [SQUEEZE.x + x, y, SQUEEZE.z + z];
const K = (x: number, y: number, z: number): [number, number, number] => [SINK.x + x, y, SINK.z + z];
// world point → screen px
const sp = (cam: THREE.PerspectiveCamera, p: [number, number, number]): [number, number] => {
  const v = new THREE.Vector3(...p).project(cam);
  return [((v.x + 1) / 2) * 1080, ((1 - v.y) / 2) * 1920];
};

type Set =
  | {kind: 'teeth'; teeth: (t: number) => Omit<TeethProps, 't'>; brush?: (t: number) => Omit<BrushProps, 't'> | null}
  | {kind: 'section'; thin: (t: number) => number; cold?: (t: number) => number}
  | {kind: 'macro'; bw?: boolean; m: (t: number) => Omit<MacroProps, 't'>}
  | {kind: 'prod'; spin?: (t: number) => number; mint?: (t: number) => number}
  | {kind: 'glass'}
  | {kind: 'squeeze'; k: (t: number) => number}
  | {kind: 'sink'; t0: number};
type Shot = {from: number; to: number; keys: Key[]; set: Set; ui?: (t: number, cam: THREE.PerspectiveCamera) => React.ReactNode; shake?: (t: number) => number};

const BR: [number, number, number] = [-0.15, 0.42, 0.74];
const BROT: [number, number, number] = [0.55, -0.25, 0.06]; // brush on the front teeth
const SHOTS: Shot[] = [
  /* HOOK: scrubbing hard, foam splattering */
  {
    from: 0,
    to: 2.3,
    shake: (t) => 0.012,
    keys: [
      [0, [1.3, 0.55, 2.5], [-0.1, 0.42, 0], 38],
      [2.3, [1.0, 0.5, 2.0], [-0.1, 0.42, 0], 34],
    ],
    set: {kind: 'teeth', teeth: (t) => ({yellow: 0.55, foam: lin(t, 0.3, 1.8)}), brush: (t) => ({p: BR, rot: BROT, scrub: 1, speed: 24, foam: lin(t, 0, 1.4), splash: 1})},
  },
  /* "makin kuning gigi kau nanti!" */
  {
    from: 2.3,
    to: 4.3,
    shake: kick(3.52, 0.04, 0.4),
    keys: [
      [2.3, [0, 0.5, 3.6], [0, 0.4, 0], 36],
      [4.3, [0, 0.48, 2.5], [0, 0.42, 0], 34],
    ],
    set: {kind: 'teeth', teeth: (t) => ({yellow: 0.55 + 0.35 * lin(t, 2.4, 3.6), scratch: 0.5})},
  },
  /* abrasive paste: rough chunks drag across the enamel */
  {
    from: 4.3,
    to: 8.0,
    keys: [
      [4.3, M(-2, 1.9, 5.6), M(0, 0, 0.5), 40],
      [8.0, M(1, 1.3, 4.4), M(0.5, 0, 0.8), 38],
    ],
    set: {kind: 'macro', m: (t) => ({color: true, abrasive: 1, scratch: 0.15 + 0.5 * lin(t, 4.6, 7.8)})},
    ui: () => <TopLabel7 text="Partikel kasar" at={5.84} />,
  },
  /* brushing too hard — side close-up */
  {
    from: 8.0,
    to: 10.5,
    shake: () => 0.006,
    keys: [
      [8.0, [-1.7, 0.6, 2.1], [0.2, 0.45, 0], 40],
      [10.5, [-1.35, 0.55, 1.65], [0.2, 0.45, 0], 38],
    ],
    set: {kind: 'teeth', teeth: () => ({yellow: 0.7, foam: 0.8}), brush: (t) => ({p: BR, rot: BROT, scrub: 1, speed: 22, foam: 0.7 + 0.3 * lin(t, 8, 10), splash: 0.7})},
  },
  /* enamel surface (B&W, microscope): scratches + thinning */
  {
    from: 10.5,
    to: 13.8,
    keys: [
      [10.5, M(0.6, 2.6, 6.8), M(0.5, -0.2, 1.4), 40],
      [13.8, M(0.2, 1.6, 5.2), M(0.5, -0.2, 1.6), 38],
    ],
    set: {kind: 'macro', bw: true, m: (t) => ({scratch: 0.5 + 0.5 * lin(t, 10.6, 12.6), pits: lin(t, 12.4, 13.6) * 0.5})},
    ui: (t, cam) => (
      <>
        <TopLabel7 text="Permukaan enamel" at={10.58} />
        <Callout7 text="Calar enamel" at={11.8} from={sp(cam, M(1, -0.15, 2.42))} to={[sp(cam, M(1, -0.15, 2.42))[0] - 160, sp(cam, M(1, -0.15, 2.42))[1] - 230]} />
      </>
    ),
  },
  /* cross-section: enamel thins, yellow dentin shows */
  {
    from: 13.8,
    to: 18.0,
    keys: [
      [13.8, S(0.6, 1.4, 6.6), S(0, 1.0, 0), 40],
      [18.0, S(0.3, 1.3, 5.6), S(0, 1.05, 0), 38],
    ],
    set: {kind: 'section', thin: (t) => lin(t, 14.0, 15.4)},
    ui: (t, cam) => {
      const e = sp(cam, S(-0.9, 1.0, 0.3)),
        d = sp(cam, S(0.4, 0.4, 0.3));
      return (
        <>
          <Callout7 text="Enamel" at={13.95} from={e} to={[e[0] - 150, e[1] - 260]} />
          <Callout7 text="Dentin" at={15.14} from={d} to={[d[0] + 170, d[1] + 120]} />
        </>
      );
    },
  },
  /* "Bukan setakat tu je!" punch-in */
  {
    from: 18.0,
    to: 19.6,
    keys: [
      [18.0, [0.6, 0.3, 2.9], [0, 0.4, 0], 36],
      [19.6, [0.3, 0.35, 2.0], [0, 0.42, 0], 34],
    ],
    set: {kind: 'teeth', teeth: () => ({yellow: 0.9, scratch: 0.6, stain: 0.3})},
  },
  /* coffee / tea drops settle into the scratches */
  {
    from: 19.6,
    to: 21.7,
    keys: [
      [19.6, M(-1, 1.5, 4.8), M(0.5, -0.1, 1.6), 40],
      [21.7, M(0.2, 1.1, 4.0), M(0.6, -0.2, 1.8), 38],
    ],
    set: {kind: 'macro', m: () => ({color: true, scratch: 1, pits: 0.5, coffee: 1, t0Coffee: 19.7})},
  },
  /* b-roll: iced teh tarik */
  {
    from: 21.7,
    to: 24.1,
    keys: [
      [21.7, G(1.8, 1.8, 3.6), G(0, 1.15, 0), 38],
      [24.1, G(0.9, 1.5, 2.8), G(0, 1.15, 0), 36],
    ],
    set: {kind: 'glass'},
    ui: () => <TopLabel7 text="Kesan teh & kopi" at={21.88} />,
  },
  /* brushed but still dull: stains stay */
  {
    from: 24.1,
    to: 27.4,
    keys: [
      [24.1, [0.9, 0.6, 2.7], [0, 0.45, 0], 36],
      [27.4, [-0.4, 0.5, 2.3], [0, 0.45, 0], 34],
    ],
    set: {kind: 'teeth', teeth: (t) => ({yellow: 0.9, scratch: 0.6, stain: 0.4 + 0.6 * lin(t, 24.2, 25.4)}), brush: (t) => (t < 25.8 ? {p: [BR[0] + 0.4, BR[1], BR[2]], rot: BROT, scrub: 0.6, speed: 12, foam: 0.3} : null)},
  },
  /* cold water: sensitivity */
  {
    from: 27.4,
    to: 29.2,
    shake: (t) => (t > 27.8 ? 0.02 : 0),
    keys: [
      [27.4, S(0.3, 2.2, 5.6), S(0, 1.6, 0), 38],
      [29.2, S(0.1, 2.0, 4.8), S(0, 1.5, 0), 36],
    ],
    set: {kind: 'section', thin: () => 1, cold: (t) => lin(t, 27.5, 27.9)},
    ui: () => (
      <>
        <TopLabel7 text="Air sejuk" at={28.56} />
        <Disclaimer7 text="Ngilu berpanjangan? Jumpa doktor gigi." from={27.4} to={29.2} />
      </>
    ),
  },
  /* the right way: gentle */
  {
    from: 29.2,
    to: 32.1,
    keys: [
      [29.2, [-1.2, 0.7, 2.8], [0.1, 0.45, 0], 38],
      [32.1, [-0.7, 0.6, 2.3], [0.1, 0.45, 0], 36],
    ],
    set: {kind: 'teeth', teeth: () => ({yellow: 0.85, stain: 0.6, scratch: 0.5}), brush: () => ({p: BR, rot: BROT, scrub: 0.4, speed: 5, foam: 0.4})},
  },
  /* "tampal semula permukaan tu" */
  {
    from: 32.1,
    to: 34.3,
    keys: [
      [32.1, M(1.5, 2.4, 5.6), M(0.5, -0.2, 1.4), 40],
      [34.3, M(0.3, 1.7, 4.8), M(0.5, -0.2, 1.4), 38],
    ],
    set: {kind: 'macro', bw: true, m: (t) => ({scratch: 1, pits: 0.5, fill: 0.5 * lin(t, 32.4, 34.2), crystals: 1, t0Crystal: 32.0})},
  },
  /* the product */
  {
    from: 34.3,
    to: 38.5,
    keys: [
      [34.3, P(1.6, 2.0, 5.4), P(0, 1.6, 0), 38],
      [38.5, P(-0.4, 1.8, 4.4), P(0, 1.7, 0), 36],
    ],
    set: {kind: 'prod'},
    ui: () => (
      <>
        <Pill7 text="Dr.Ritta SP68" at={34.68} x={540} y={360} until={36.3} />
        <TopLabel7 text="Hydroxyapatite 10%" at={36.42} />
        <Disclaimer7 text="Kesan berbeza bagi setiap individu." from={34.3} to={38.5} />
      </>
    ),
  },
  /* hydroxyapatite crystals fill the gaps */
  {
    from: 38.5,
    to: 42.9,
    keys: [
      [38.5, M(-0.5, 2.2, 5.4), M(0.5, 0.2, 1.4), 40],
      [42.9, M(0.8, 1.2, 4.2), M(0.5, -0.1, 1.6), 38],
    ],
    set: {kind: 'macro', m: (t) => ({color: true, scratch: 1, pits: 0.5, fill: lin(t, 39.8, 42.6), crystals: 1, t0Crystal: 38.3})},
    ui: (t, cam) => {
      const c = sp(cam, M(0.5, 0.9, 1.6));
      return (
        <>
          <Callout7 text="Hydroxyapatite" at={38.6} from={c} to={[c[0] + 130, c[1] - 300]} />
          <Disclaimer7 text="Kesan berbeza bagi setiap individu." from={38.5} to={42.9} />
        </>
      );
    },
  },
  /* tetrasodium pyrophosphate lifts drink stains (blue particles) */
  {
    from: 42.9,
    to: 46.7,
    keys: [
      [42.9, M(-1.2, 1.3, 4.4), M(0.4, 0, 1.6), 40],
      [46.7, M(0.4, 1.9, 4.8), M(0.4, 0.4, 1.6), 40],
    ],
    set: {kind: 'macro', m: (t) => ({color: true, scratch: 1, pits: 0.5, fill: 0.6, coffee: 1, t0Coffee: 30, lift: lin(t, 44.4, 46.4)})},
    ui: () => (
      <>
        <TopLabel7 text="Tetrasodium Pyrophosphate" at={43.04} />
        <Disclaimer7 text="Kesan berbeza bagi setiap individu." from={42.9} to={46.7} />
      </>
    ),
  },
  /* blue gel: teeth look brighter after brushing */
  {
    from: 46.7,
    to: 49.3,
    keys: [
      [46.7, Q(-1.2, 2.4, 4.2), Q(-0.1, 1.4, 0), 40],
      [49.3, Q(-0.2, 2.1, 3.6), Q(0.2, 1.4, 0), 38],
    ],
    set: {kind: 'squeeze', k: (t) => lin(t, 46.9, 48.9)},
    ui: () => <TopLabel7 text="Gel biru" at={47.14} />,
  },
  {
    from: 49.3,
    to: 52.0,
    keys: [
      [49.3, [0.5, 0.5, 2.7], [0, 0.42, 0], 36],
      [52.0, [0, 0.45, 2.3], [0, 0.42, 0], 34],
    ],
    set: {kind: 'teeth', teeth: (t) => ({yellow: 0.8 - 0.45 * lin(t, 49.4, 51.4), bright: lin(t, 49.6, 51.6), stain: 0.25 * (1 - lin(t, 49.3, 51))})},
    ui: () => <Disclaimer7 text="Kesan berbeza bagi setiap individu." from={49.3} to={52.0} />,
  },
  /* gentle, morning and night */
  {
    from: 52.0,
    to: 54.1,
    keys: [
      [52.0, [-1.3, 0.65, 2.4], [0.1, 0.45, 0], 38],
      [54.1, [-1.0, 0.6, 2.1], [0.1, 0.45, 0], 36],
    ],
    set: {kind: 'teeth', teeth: () => ({yellow: 0.4, bright: 1}), brush: () => ({p: BR, rot: BROT, scrub: 0.35, speed: 5, foam: 0.6, gel: 1})},
    ui: () => (
      <>
        <TopLabel7 text="Pagi" at={52.92} until={53.44} />
        <TopLabel7 text="Malam" at={53.44} />
      </>
    ),
  },
  /* b-roll: spit the blue foam into the sink */
  {
    from: 54.1,
    to: 55.8,
    keys: [
      [54.1, K(0.6, 2.6, 2.6), K(0.3, -0.6, 0.3), 42],
      [55.8, K(0.3, 2.2, 2.0), K(0.2, -0.8, 0.2), 40],
    ],
    set: {kind: 'sink', t0: 54.95},
  },
  /* don't rinse too much — minerals stay */
  {
    from: 55.8,
    to: 60.4,
    keys: [
      [55.8, M(-1.4, 1.6, 4.8), M(0.4, -0.1, 1.6), 40],
      [60.4, M(1.2, 1.1, 4.2), M(0.4, -0.1, 1.6), 38],
    ],
    set: {kind: 'macro', m: () => ({color: true, scratch: 1, pits: 0.5, fill: 1, crystals: 1, t0Crystal: 30})},
    ui: () => <TopLabel7 text="Jangan terus berkumur" at={55.82} />,
  },
  /* proof: sold + rating (from the VO) */
  {
    from: 60.4,
    to: 65.6,
    keys: [
      [60.4, P(-1.4, 1.7, 5.2), P(0, 1.5, 0), 40],
      [65.6, P(0.6, 1.8, 4.6), P(0, 1.6, 0), 38],
    ],
    set: {kind: 'prod', spin: (t) => -0.2 + 0.4 * lin(t, 60.4, 65.6)},
    ui: (t) => (
      <>
        <SS src="ss5471" t={t} at={60.9} y={560} />
        <Disclaimer7 text="Kesan berbeza bagi setiap individu." from={60.4} to={65.6} />
      </>
    ),
  },
  /* fresh breath, nice taste (what the VO says people praise) */
  {
    from: 65.6,
    to: 69.8,
    keys: [
      [65.6, P(1.4, 2.6, 4.8), P(0, 2.0, 0), 40],
      [69.8, P(0.4, 2.2, 4.2), P(0, 1.9, 0), 38],
    ],
    set: {kind: 'prod', mint: () => 1},
    ui: (t) => (
      <>
        <SS src="ss5472" t={t} at={65.68} y={400} h={313} />
        <SS src="ss5473" t={t} at={66.9} y={660} h={252} />
        <SS src="ss5474" t={t} at={68.1} y={870} h={357} />
        <Disclaimer7 text="Kesan berbeza bagi setiap individu." from={65.6} to={69.8} />
      </>
    ),
  },
  /* CTA: bright teeth + yellow bag */
  {
    from: 69.8,
    to: RITTA7_S + 1,
    keys: [
      [69.8, [0, 0.5, 3.4], [0, 0.4, 0], 38],
      [72.4, [0, 0.45, 2.7], [0, 0.42, 0], 36],
    ],
    set: {kind: 'teeth', teeth: () => ({yellow: 0.3, bright: 1})},
    ui: () => (
      <>
        <div style={{position: 'absolute', left: 800, top: 1600}}>
          <BeliBag size={200} />
        </div>
        <div style={{position: 'absolute', left: 840, top: 1460}}>
          <DownArrow size={110} />
        </div>
      </>
    ),
  },
];

const SFX: [string, number, number?, number?][] = [
  ['ritta7/sfx/brush-hard', 0.0, 0.45, 2.3], // sental kuat
  ['ritta7/sfx/brush-hard', 8.0, 0.4, 2.5],
  ['ritta7/sfx/brush-soft', 24.1, 0.45, 1.7], // gosok biasa
  ['ritta7/sfx/brush-soft', 29.2, 0.5, 2.9], // gosok perlahan
  ['ritta7/sfx/brush-soft', 52.0, 0.5, 2.1],
  ['gosmell5/sfx2', 3.52, 0.35, 0.6], // "nanti!"
  ['skintint5/sfx/mk2945', 27.82, 0.3, 1.0], // ngilu
  ['skintint5/sfx/mk871', 50.7, 0.35], // brighter
  ['gosmell5/sfx3', 71.22, 0.8], // beg kuning
];

// real Shop screenshots from the user's folder (no edits to the text)
const SS: React.FC<{src: string; t: number; at: number; y: number; h?: number}> = ({src, t, at, y, h = 210}) => {
  const k = lin(t, at, at + 0.35);
  if (k <= 0) return null;
  const w = 980;
  return (
    <img
      src={staticFile(`ritta7/${src}.png`)}
      style={{position: 'absolute', left: 50, top: y + (1 - k) * 40, width: w, height: (w * h) / 1320, borderRadius: 22, opacity: k, boxShadow: '0 18px 50px rgba(0,0,0,0.55)', border: '1px solid rgba(255,255,255,0.12)'}}
    />
  );
};

const World7: React.FC<{t: number; set: Set; cam: Cam; img: HTMLImageElement | null}> = ({t, set, cam, img}) => {
  const env: Env = set.kind === 'macro' && set.bw ? 'medBW' : 'med';
  return (
    <>
      <Post cam={cam} env={env} t={t} />
      {set.kind === 'teeth' && (
        <>
          <Teeth t={t} {...set.teeth(t)} />
          {set.brush && set.brush(t) && <Brush t={t} {...(set.brush(t) as Omit<BrushProps, 't'>)} />}
        </>
      )}
      {set.kind === 'section' && <Section t={t} thin={set.thin(t)} cold={set.cold?.(t) ?? 0} />}
      {set.kind === 'macro' && <Macro t={t} {...set.m(t)} />}
      {set.kind === 'glass' && <TehAis t={t} />}
      {set.kind === 'squeeze' && <Squeeze t={t} img={img} aspect={T_ASP} k={set.k(t)} />}
      {set.kind === 'sink' && <Sink t={t} t0={set.t0} />}
      {set.kind === 'prod' && <ProductTable t={t} img={img} aspect={T_ASP} spin={set.spin?.(t) ?? 0} mint={set.mint?.(t) ?? 0} />}
    </>
  );
};

export const Ritta7Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  const shot = SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];
  const path = React.useMemo(() => {
    const k = {teeth: 2.7, section: 2.1, prod: 1.5, macro: 1.15, glass: 2.3, squeeze: 1.3, sink: 1.9}[shot.set.kind];
    return camPath(shot.keys.map(([tt, p, l, fv]) => [tt, [l[0] + (p[0] - l[0]) * k, l[1] + (p[1] - l[1]) * k, l[2] + (p[2] - l[2]) * k], l, fv] as Key));
  }, [shot]);
  const cam0 = path(t);
  const sh = shot.shake?.(t) ?? 0;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const cam: Cam = sh ? {pos: cam0.pos.clone().add(V(Math.sin(t * 61) * sh, Math.sin(t * 47) * sh, 0)), look: cam0.look.clone().add(V(Math.sin(t * 53) * sh, Math.sin(t * 41) * sh, 0)), fov: cam0.fov} : cam0;
  const pcam = makeCam(cam);
  const [img, setImg] = React.useState<HTMLImageElement | null>(null);
  React.useEffect(() => {
    const h = delayRender('tube');
    const im = new Image();
    im.onload = () => {
      setImg(im);
      continueRender(h);
    };
    im.onerror = () => continueRender(h);
    im.src = staticFile(TUBE);
  }, []);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={width} height={height} camera={{fov: cam.fov, position: [cam.pos.x, cam.pos.y, cam.pos.z], near: 0.05, far: 400}} gl={{antialias: true, preserveDrawingBuffer: true}}>
        <World7 t={t} set={shot.set} cam={cam} img={img} />
      </ThreeCanvas>
      <Grade7 />
      {shot.ui?.(t, pcam)}
      <Caption7 words={words} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <AbsoluteFill style={{background: '#000', opacity: interpolate(t, [0, 0.25], [1, 0], {extrapolateRight: 'clamp'})}} />
      <Audio src={staticFile('ritta7/voice.mp3')} />
      {SFX.map(([s, at, v, len], i) => (
        <Sequence key={i} from={Math.round(at * 30)} durationInFrames={Math.round((len ?? 3) * 30)}>
          <Audio src={staticFile(`${s}.mp3`)} volume={(fr) => (v ?? 0.5) * (len ? Math.min(1, Math.max(0, (len * 30 - fr) / 10)) : 1)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
