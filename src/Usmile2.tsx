// Usmile2 — Style 2 in full 3D (three.js): glossy toy-like mouth close-ups (Farah & Aiman), tooth cross-section,
// enamel "stage" with particles, warm product room with the real packshot tubes, lab-report desk.
// Every shot moves (push-through, whip, dive, tilt, pan, track, pull-out). Top captions with the selected-word box,
// coloured pill labels. Claims only as the user's script says them; the report sheet is deliberately unreadable.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, continueRender, delayRender, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import captions from './captions-usmile2.json';
import {camPath, Cam, Env, Key, makeCam, Post} from './s5/world5';
import {GLASS, Macro, MACRO, SECTION, TehAis} from './s7/med7';
import {DESK, Desk, Magnifier3, MOUTH, Mouth3D, Mouth3DProps, MOUTH_B, ROOM, Room, Section2, ss, StageFX, FXProps, useImgTex} from './s2b/med2';
import {Callout2, CaptionSel, Disclaimer2, NameTag, Pill2, TimeCtx, W2} from './s2b/ui2b';
import {Grade7} from './s7/ui7';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';

export const USMILE2_S = 59.8;
/* scene timeline laid out on the first VO; the final VO is tighter → map real time to scene time per VO line */
const OLD: [number, number][] = [[0.0, 4.97], [5.28, 7.07], [7.39, 11.65], [11.97, 15.86], [16.18, 22.47], [22.79, 25.87], [26.19, 31.49], [31.81, 34.07], [34.39, 37.09], [37.41, 42.64], [42.96, 48.47], [48.79, 56.13], [56.45, 60.23], [60.54, 62.6], [62.92, 64.34], [64.66, 67.24], [67.55, 69.72]];
const NEW: [number, number][] = [[0.0, 4.404], [4.517, 6.1], [6.213, 10.0], [10.113, 13.561], [13.674, 19.254], [19.367, 22.104], [22.217, 26.918], [27.031, 29.04], [29.153, 31.546], [31.659, 36.304], [36.417, 41.304], [41.417, 47.93], [48.042, 51.394], [51.507, 53.33], [53.443, 54.705], [54.818, 57.104], [57.217, 59.139]];
const warp = (t: number, A: [number, number][], B: [number, number][]) => {
  const xs = A.flat(),
    ys = B.flat();
  if (t <= xs[0]) return ys[0] + (t - xs[0]);
  for (let i = 0; i < xs.length - 1; i++) if (t <= xs[i + 1]) return ys[i] + ((t - xs[i]) * (ys[i + 1] - ys[i])) / Math.max(1e-6, xs[i + 1] - xs[i]);
  return ys[ys.length - 1] + (t - xs[xs.length - 1]) * ((ys[ys.length - 1] - ys[ys.length - 2]) / (xs[xs.length - 1] - xs[xs.length - 2]));
};
const toScene = (t: number) => warp(t, NEW, OLD);
const toReal = (t: number) => warp(t, OLD, NEW);

const words = captions as W2[];
const KEYS = ['empat kali', 'belah', 'Belah?', 'enamel.', 'kuning.', 'teh.', 'celah halus', 'Optical White', 'tiga jenis', 'leraikan', 'tembus', 'Zarah ungu', 'lawan', 'cerah.', 'melekit.', 'plak!', 'Bakteria', 'asid.', 'larut', 'Strength White.', 'Baking soda,', 'pH.', 'Pirofosfat', 'Fluorida', 'tahan asid.', 'laporan', '10 hari', 'ungu!', 'putih!', 'doktor gigi', 'sale', 'beg'].map((k) => k.split(' '));
const A_OPT = 719 / 2016,
  A_STR = 717 / 1990;
const DISC = 'Ilustrasi. Kesan berbeza bagi setiap individu.';
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const speaking = (t: number, line: number) => (words.some((w) => w.line === line && t >= w.start - 0.03 && t <= w.end + 0.03) ? 1 : 0);
/* lip movement while a line is spoken */
const talk = (t: number, line: number) => speaking(t, line) * (0.1 + 0.3 * Math.abs(Math.sin(t * 17)) * Math.abs(Math.sin(t * 5.3 + 1)));

type V3 = [number, number, number];
const O = (o: THREE.Vector3) => (x: number, y: number, z: number): V3 => [o.x + x, o.y + y, o.z + z];
const S = O(SECTION),
  M = O(MACRO),
  G = O(GLASS),
  R = O(ROOM),
  D = O(DESK),
  U = O(MOUTH);
const sp = (cam: THREE.PerspectiveCamera, p: V3): [number, number] => {
  const v = new THREE.Vector3(...p).project(cam);
  return [((v.x + 1) / 2) * 1080, ((1 - v.y) / 2) * 1920];
};
type Tex = {opt: THREE.Texture | null; str: THREE.Texture | null};
type Set =
  | {kind: 'mouth'; m: (t: number, tx: Tex) => Omit<Mouth3DProps, 't'>}
  | {kind: 'split'}
  | {kind: 'section'; s: (t: number) => {glow?: number; yellow?: number; plaque?: number; cavity?: number; bact?: number}; mag?: (t: number) => V3 | null}
  | {kind: 'macro'; m: (t: number) => {coffee?: number; lift?: number; pits?: number; fill?: number; t0Coffee?: number; scratch?: number}; fx: (t: number) => Omit<FXProps, 't'>}
  | {kind: 'glass'}
  | {kind: 'room'; r: (t: number, tx: Tex) => {tubes: {tex: THREE.Texture | null; aspect: number; x: number; rot?: number; z?: number}[]; enzymes?: number; sparkle?: number; morning?: boolean}}
  | {kind: 'desk'; hl: (t: number) => number};
type FX = {blur?: number; flash?: number; tint?: string; tintO?: number};
type Shot = {from: number; to: number; keys: Key[]; set: Set; ui?: (t: number, cam: THREE.PerspectiveCamera) => React.ReactNode; shake?: (t: number) => number; fx?: (t: number) => FX};

/* mouth framings */
const WIDE = (dz = 0): [V3, V3, number] => [U(0, 0.45, 19 - dz), U(0, 0.2, 0), 32];
const k = (tt: number, [p, l, f]: [V3, V3, number]): Key => [tt, p, l, f];
/* one continuous lateral track along the enamel columns over three shots */
const TRACK = (tt: number): Key => {
  const u = (tt - 45.25) / (56.35 - 45.25);
  return [tt, M(-4.5 + 9 * u, 2.0, 6.0), M(-3.5 + 7 * u, 0, 0.4), 40];
};
const whipOut = (to: number) => (t: number) => ({blur: 26 * ss(to - 0.25, to, t)});
const whipIn = (from: number) => (t: number) => ({blur: 26 * (1 - ss(from, from + 0.3, t))});

const SHOTS: Shot[] = [
  /* HOOK: Farah brushing */
  {
    from: 0,
    to: 2.3,
    shake: () => 0.01,
    keys: [k(0, WIDE(-1)), k(2.3, WIDE(3))],
    set: {kind: 'mouth', m: (t) => ({who: 'farah', yellow: 0.75, brush: true, foam: lin(t, 0.2, 1.6)})},
    ui: () => (
      <>
        <NameTag text="FARAH" at={0.1} x={540} y={1400} />
        <Pill2 text="4X SEHARI" c="dark" at={0.9} y={1470} size={28} />
      </>
    ),
  },
  /* "tapi tetap kuning" */
  {
    from: 2.3,
    to: 3.7,
    keys: [
      [2.3, U(-1.2, 0.6, 11), U(0, 0.3, 0), 32],
      [3.7, U(0.3, 0.5, 9.5), U(0, 0.3, 0), 32],
    ],
    set: {kind: 'mouth', m: () => ({who: 'farah', yellow: 0.85, stain: 0.35})},
    ui: () => <Pill2 text="MASIH KUNING" c="yellow" at={2.9} y={1500} />,
  },
  /* laser splits the tooth */
  {
    from: 3.7,
    to: 5.25,
    keys: [
      [3.7, U(0.6, 0.7, 8.5), U(0, 0.5, 0), 30],
      [5.25, U(0, 0.55, 6.8), U(0, 0.5, 0), 30],
    ],
    set: {kind: 'mouth', m: (t) => ({who: 'farah', yellow: 0.85, stain: 0.35, laser: t >= 4.2 && t < 4.85 ? lin(t, 4.2, 4.85) : -1, split: lin(t, 4.6, 4.95)})},
    fx: (t) => ({flash: 0.85 * ss(4.85, 5.0, t) * (1 - ss(5.0, 5.25, t))}),
  },
  /* "Hah? Belah?" — mouth drops open, then the camera dives into the split */
  {
    from: 5.25,
    to: 7.2,
    keys: [k(5.25, WIDE(1)), [6.65, U(0, 0.45, 15.5), U(0, 0.3, 0), 32], [7.2, U(0, 0.55, 0.9), U(0, 0.55, -2), 34]],
    set: {kind: 'mouth', m: (t) => ({who: 'farah', yellow: 0.8, stain: 0.3, open: ss(5.25, 5.5, t)})},
    fx: (t) => ({blur: 12 * ss(6.85, 7.2, t), flash: 0.85 * ss(7.0, 7.2, t)}),
    ui: () => <NameTag text="FARAH" at={5.3} x={540} y={1560} />,
  },
  /* cross-section — lands from the push-through, settles, whips out */
  {
    from: 7.2,
    to: 11.85,
    keys: [
      [7.2, S(0, 2.0, 3.2), S(0, 1.6, 0), 40],
      [7.8, S(1.2, 1.9, 13.5), S(0, 1.0, 0), 40],
      [11.6, S(0.4, 1.7, 11.8), S(0, 1.05, 0), 38],
      [11.85, S(0.4, 1.7, 11.8), S(5.5, 1.05, 0), 38],
    ],
    set: {kind: 'section', s: () => ({})},
    fx: (t) => ({blur: Math.max(10 * (1 - ss(7.2, 7.75, t)), whipOut(11.85)(t).blur), flash: 0.8 * (1 - ss(7.2, 7.45, t))}),
    ui: (t, cam) => {
      const e = sp(cam, S(0.75, 2.2, 0.3)),
        d = sp(cam, S(0.3, 1.0, 0.3));
      return (
        <>
          <Callout2 text="ENAMEL" at={7.86} from={e} to={[900, 560]} until={11.6} />
          <Callout2 text="DENTIN" at={9.4} from={d} to={[880, 860]} until={11.6} />
          <Pill2 text="WARNA ASAL: KUNING" c="yellow" at={11.0} y={1500} />
        </>
      );
    },
  },
  /* teh — whip in, then dolly into the tea */
  {
    from: 11.85,
    to: 13.6,
    keys: [
      [11.85, G(1.0, 2.3, 7.0), G(-4.5, 1.3, 0), 40],
      [12.2, G(1.0, 2.3, 7.0), G(0, 1.3, 0), 40],
      [13.05, G(0.5, 2.0, 5.6), G(0, 1.25, 0), 38],
      [13.6, G(-0.3, 1.0, 0.2), G(-0.3, 0.9, -1), 36],
    ],
    set: {kind: 'glass'},
    fx: (t) => ({blur: Math.max(whipIn(11.85)(t).blur, 8 * ss(13.3, 13.6, t)), tint: '#6A3A18', tintO: ss(13.2, 13.6, t)}),
    ui: () => <Pill2 text="TEH" c="dark" at={13.08} y={1500} />,
  },
  /* tea stain settles into the enamel grooves */
  {
    from: 13.6,
    to: 16.05,
    keys: [
      [13.6, M(-0.4, 0.9, 2.4), M(0, 0, 0.5), 40],
      [14.2, M(-1.8, 2.1, 6.2), M(0, 0, 0.5), 40],
      [16.05, M(-0.6, 1.7, 5.2), M(0.5, 0, 0.8), 38],
    ],
    set: {kind: 'macro', m: () => ({coffee: 1, t0Coffee: 13.6, scratch: 0.4}), fx: () => ({})},
    fx: (t) => ({tint: '#6A3A18', tintO: 1 - ss(13.6, 14.05, t), blur: 8 * (1 - ss(13.6, 14.0, t))}),
    ui: (t, cam) => (
      <>
        <Pill2 text="KESAN MELEKAT" c="dark" at={14.16} y={1500} until={14.84} />
        <Callout2 text="CELAH HALUS" at={14.84} from={sp(cam, M(0.2, 0.0, 0.6))} to={[560, 1000]} />
      </>
    ),
  },
  /* Optical White — slow tilt-up + push-in, parallax on the window */
  {
    from: 16.05,
    to: 19.5,
    keys: [
      [16.05, R(0.4, 1.2, 9.4), R(0, 0.5, 0), 38],
      [19.5, R(-0.2, 2.6, 7.6), R(0, 2.1, 0), 36],
    ],
    set: {kind: 'room', r: (t, tx) => ({tubes: [{tex: tx.opt, aspect: A_OPT, x: 0, rot: -0.15}], enzymes: lin(t, 18.2, 18.9), sparkle: lin(t, 16.2, 16.8) * (1 - lin(t, 18.0, 18.5))})},
    ui: () => (
      <>
        <Pill2 text="USMILE OPTICAL WHITE" c="purple" at={17.02} until={18.76} y={1560} />
        <Pill2 text="3 JENIS ENZIM" c="purple" at={18.76} y={1560} />
      </>
    ),
  },
  /* enzymes drop in and roll, stain lifts — camera pans down with them */
  {
    from: 19.5,
    to: 22.65,
    keys: [
      [19.5, M(-1, 5.2, 6.6), M(0, 4.0, 0.5), 40],
      [21.0, M(-1.6, 2.3, 6.2), M(0, 0.3, 0.5), 40],
      [22.65, M(-0.4, 1.8, 5.2), M(0.8, 0, 0.6), 38],
    ],
    set: {kind: 'macro', m: (t) => ({coffee: 1, t0Coffee: 0, lift: lin(t, 20.2, 22.4), scratch: 0.4}), fx: (t) => ({enzymes: [19.6, ss(20.0, 22.6, t)]})},
    ui: () => <Pill2 text="BANTU LERAIKAN KESAN" c="green" at={20.34} y={1500} />,
  },
  /* yellow dentin shining through */
  {
    from: 22.65,
    to: 26.05,
    keys: [
      [22.65, S(-1.2, 1.4, 13), S(0, 1.0, 0), 40],
      [26.05, S(0.2, 1.8, 10), S(0, 1.3, 0), 38],
    ],
    set: {kind: 'section', s: (t) => ({yellow: ss(23.6, 24.8, t)})},
    ui: (t, cam) => (
      <>
        <Callout2 text="DENTIN" at={24.36} from={sp(cam, S(0.3, 1.0, 0.3))} to={[880, 860]} />
        <Pill2 text="KUNING DENTIN TEMBUS" c="yellow" at={24.82} y={1500} />
      </>
    ),
  },
  /* purple particles rain down — camera follows them to the surface */
  {
    from: 26.05,
    to: 29.45,
    keys: [
      [26.05, M(0.5, 7.2, 7.0), M(0, 5.5, 0.5), 40],
      [27.4, M(-0.8, 2.6, 6.4), M(0, 0.4, 0.5), 40],
      [29.45, M(-1.6, 1.7, 5.0), M(0, 0, 0.5), 38],
    ],
    set: {kind: 'macro', m: () => ({scratch: 0.2}), fx: (t) => ({purple: 26.1, purpleLayer: ss(27.6, 28.6, t)})},
    ui: () => (
      <>
        <Pill2 text="ZARAH UNGU" c="purple" at={26.16} until={28.44} y={1500} />
        <Pill2 text="UNGU LAWAN KUNING" c="purple" at={28.44} y={1500} />
      </>
    ),
  },
  /* brighter smile — then slide up to Aiman */
  {
    from: 29.45,
    to: 31.75,
    keys: [k(29.45, WIDE(-1)), [31.45, U(0, 0.4, 16.5), U(0, 0.2, 0), 32], [31.75, U(0, 4.5, 16.5), U(0, 5.5, 0), 32]],
    set: {kind: 'mouth', m: (t) => ({who: 'farah', yellow: 0.12, bright: 1, sparkle: lin(t, 29.6, 30.0)})},
    fx: (t) => ({blur: 22 * ss(31.45, 31.75, t)}),
    ui: () => (
      <>
        <NameTag text="FARAH" at={29.5} x={540} y={1400} />
        <Pill2 text="NAMPAK LEBIH CERAH" c="green" at={30.46} y={1490} />
      </>
    ),
  },
  /* Aiman: sticky plaque (lips move while he talks) */
  {
    from: 31.75,
    to: 34.3,
    keys: [
      [31.75, U(0, -4.5, 19), U(0, -5.2, 0), 32],
      [32.1, U(0, 0.45, 19), U(0, 0.2, 0), 32],
      [34.3, U(0.6, 0.4, 15.5), U(0, 0.2, 0), 32],
    ],
    set: {kind: 'mouth', m: (t) => ({who: 'aiman', yellow: 0.45, stain: 0.55, plaque: 1, open: talk(t, 8)})},
    fx: (t) => ({blur: 22 * (1 - ss(31.75, 32.1, t))}),
    ui: () => (
      <>
        <NameTag text="AIMAN" at={31.8} x={540} y={1400} />
        <Pill2 text="MELEKIT" c="dark" at={33.48} y={1470} size={28} />
      </>
    ),
  },
  /* plaque on the tooth */
  {
    from: 34.3,
    to: 37.25,
    keys: [
      [34.3, S(-2.5, 1.2, 11), S(-0.4, 0.8, 0), 38],
      [37.25, S(-1.6, 1.0, 8.6), S(-0.5, 0.7, 0), 36],
    ],
    set: {kind: 'section', s: (t) => ({plaque: ss(34.5, 35.6, t), bact: ss(35.8, 36.6, t)})},
    ui: (t, cam) => <Callout2 text="PLAK" at={36.3} from={sp(cam, S(-0.95, 0.3, 0.35))} to={[200, 1180]} />,
  },
  /* bacteria eat sugar, release acid, minerals leave */
  {
    from: 37.25,
    to: 42.85,
    shake: (t) => 0.02 + 0.03 * ss(39.8, 40.2, t),
    keys: [
      [37.25, M(-2.2, 2.6, 6.6), M(0, 0.2, 0.5), 40],
      [42.85, M(0.8, 1.9, 5.0), M(0.6, 0.2, 0.6), 38],
    ],
    set: {kind: 'macro', m: (t) => ({pits: ss(40.4, 42.6, t) * 0.9, scratch: 0.3}), fx: (t) => ({sugar: 37.4, bact: ss(37.3, 37.9, t), acid: ss(39.6, 40.2, t), minerals: ss(41.4, 42.0, t)})},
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
    keys: [
      [42.85, R(-2.2, 2.4, 8.4), R(0, 1.9, 0), 38],
      [45.25, R(0.8, 2.2, 7.4), R(0, 1.9, 0), 36],
    ],
    set: {kind: 'room', r: (t, tx) => ({tubes: [{tex: tx.str, aspect: A_STR, x: 0, rot: 0.1}], sparkle: lin(t, 43.0, 43.5)})},
    ui: () => <Pill2 text="USMILE STRENGTH WHITE" c="red" at={44.4} y={1560} />,
  },
  /* lateral track along the columns: soda + pH → pyrophosphate chain → fluoride */
  {
    from: 45.25,
    to: 48.65,
    keys: [TRACK(45.25), TRACK(48.65)],
    set: {kind: 'macro', m: () => ({pits: 0.9, scratch: 0.3}), fx: () => ({soda: 45.4, ph: 47.4, plaqueBlobs: 0.6})},
    ui: () => (
      <>
        <Pill2 text="BAKING SODA" c="red" at={45.3} until={47.5} y={1500} />
        <Pill2 text="PH LEBIH SEIMBANG" c="blue" at={47.5} y={1500} />
      </>
    ),
  },
  {
    from: 48.65,
    to: 51.75,
    keys: [TRACK(48.65), TRACK(51.75)],
    set: {kind: 'macro', m: () => ({pits: 0.9, scratch: 0.3}), fx: (t) => ({chain: lin(t, 48.75, 51.6), plaqueBlobs: 1, bact: 0.8})},
    ui: () => <Pill2 text="PIROFOSFAT" c="red" at={48.72} y={1500} />,
  },
  {
    from: 51.75,
    to: 56.35,
    keys: [TRACK(51.75), TRACK(56.35)],
    set: {kind: 'macro', m: (t) => ({pits: 0.9, fill: ss(53.0, 55.0, t), scratch: 0.3}), fx: (t) => ({fluoride: 51.85, glowLine: ss(54.2, 54.8, t)})},
    ui: () => (
      <>
        <Pill2 text="FLUORIDA 1450 PPM" c="red" at={51.84} until={54.3} y={1500} />
        <Pill2 text="ENAMEL LAGI TAHAN ASID" c="green" at={54.3} y={1500} />
      </>
    ),
  },
  /* lab report — angled zoom onto the highlighted row */
  {
    from: 56.35,
    to: 60.35,
    keys: [
      [56.35, D(-0.6, 7.6, 4.2), D(-0.4, 0, 0.2), 44],
      [57.4, D(-0.4, 7.0, 3.8), D(-0.4, 0, 0.1), 44],
      [59.4, D(1.0, 2.6, 1.9), D(-0.5, 0, -0.05), 40],
      [60.35, D(1.1, 2.3, 1.7), D(-0.5, 0, -0.05), 40],
    ],
    set: {kind: 'desk', hl: (t) => ss(58.86, 59.4, t)},
    ui: () => (
      <>
        <Pill2 text="LAPORAN UJIAN MAKMAL" c="dark" at={56.92} until={58.86} y={1560} />
        <Pill2 text="UJIAN: 10 HARI BERTURUT-TURUT" c="red" at={58.86} y={1560} size={30} />
      </>
    ),
  },
  /* split screen */
  {
    from: 60.35,
    to: 64.4,
    keys: [k(60.35, WIDE())],
    set: {kind: 'split'},
    ui: () => (
      <>
        <NameTag text="FARAH" at={60.4} x={300} y={880} />
        <NameTag text="AIMAN" at={62.7} x={300} y={1840} />
      </>
    ),
  },
  /* cavity + magnifier */
  {
    from: 64.4,
    to: 67.4,
    keys: [
      [64.4, S(1.0, 2.6, 9.5), S(0, 1.9, 0), 38],
      [67.4, S(0.2, 2.4, 7.4), S(0, 2.0, 0), 36],
    ],
    set: {kind: 'section', s: () => ({cavity: 1}), mag: (t) => S(-1.0 + 1.25 * ss(64.6, 66.0, t), 1.6 + 0.75 * ss(64.6, 66.0, t), 1.6)},
    ui: () => (
      <>
        <Pill2 text="DAH BERLUBANG?" c="dark" at={65.0} until={65.9} y={1500} />
        <Pill2 text="JUMPA DOKTOR GIGI" c="red" at={65.9} y={1500} />
      </>
    ),
  },
  /* CTA — slow pull-out revealing both tubes */
  {
    from: 67.4,
    to: 99,
    keys: [
      [67.4, R(0.9, 2.5, 4.4), R(0.7, 2.3, 0), 34],
      [69.9, R(0, 2.5, 10.5), R(0, 1.9, 0), 38],
    ],
    set: {kind: 'room', r: (t, tx) => ({tubes: [{tex: tx.opt, aspect: A_OPT, x: -1.0, rot: 0.25, z: 0.2}, {tex: tx.str, aspect: A_STR, x: 1.0, rot: -0.25}], sparkle: 0.6, morning: true})},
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

const SFX: [string, number, number, number?][] = [
  ['brush-soft', 0.1, 0.35, 2.2],
  ['whoosh', 4.2, 0.35, 1.0],
  ['sparkle', 16.3, 0.3, 1.8],
  ['sparkle', 29.8, 0.3, 1.6],
  ['sparkle', 43.0, 0.3, 1.6],
  ['ding', 54.3, 0.25, 1.2],
  ['pop', 68.7, 0.5],
];

const World: React.FC<{t: number; set: Set; cam: Cam; tex: Tex}> = ({t, set, cam, tex}) => {
  const env: Env = set.kind === 'room' ? 'clear' : 'med';
  return (
    <>
      <Post cam={cam} env={env} t={t} />
      {set.kind === 'mouth' && <Mouth3D t={t} {...set.m(t, tex)} />}
      {set.kind === 'section' && (
        <>
          <Section2 t={t} {...set.s(t)} />
          {set.mag?.(t) && <Magnifier3 p={set.mag(t) as V3} />}
        </>
      )}
      {set.kind === 'macro' && (
        <>
          <Macro t={t} color {...set.m(t)} />
          <StageFX t={t} {...set.fx(t)} />
        </>
      )}
      {set.kind === 'glass' && <TehAis t={t} />}
      {set.kind === 'room' && <Room t={t} {...set.r(t, tex)} />}
      {set.kind === 'desk' && <Desk t={t} hl={set.hl(t)} tube={tex.str} aspect={A_STR} />}
    </>
  );
};
const TexWorld: React.FC<{img: {opt: HTMLImageElement | null; str: HTMLImageElement | null}; children: (tx: Tex) => React.ReactNode}> = ({img, children}) => {
  const opt = useImgTex(img.opt),
    str = useImgTex(img.str);
  return <>{children({opt, str})}</>;
};

const camAt = (shot: Shot, t: number) => {
  const c0 = camPath(shot.keys)(t);
  const sh = shot.shake?.(t) ?? 0;
  if (!sh) return c0;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  return {pos: c0.pos.clone().add(V(Math.sin(t * 61) * sh, Math.sin(t * 47) * sh, 0)), look: c0.look.clone().add(V(Math.sin(t * 53) * sh, Math.sin(t * 41) * sh, 0)), fov: c0.fov};
};

export const Usmile2Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = toScene(f / fps);
  const shot = SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];
  const cam = camAt(shot, t);
  const pcam = makeCam(cam);
  const fx = shot.fx?.(t) ?? {};
  const [img, setImg] = React.useState<{opt: HTMLImageElement | null; str: HTMLImageElement | null}>({opt: null, str: null});
  React.useEffect(() => {
    const h = delayRender('tubes');
    const load = (src: string) =>
      new Promise<HTMLImageElement | null>((res) => {
        const im = new Image();
        im.onload = () => res(im);
        im.onerror = () => res(null);
        im.src = staticFile(src);
      });
    Promise.all([load('usmile2/optical.png'), load('usmile2/strength.png')]).then(([opt, str]) => {
      setImg({opt, str});
      continueRender(h);
    });
  }, []);
  const gl = {antialias: true, preserveDrawingBuffer: true};
  // split screen: two half-height canvases (Farah top / Aiman bottom), each with its own camera
  const splitCam = (who: 'a' | 'b'): Cam => {
    const o = who === 'a' ? MOUTH : MOUTH_B;
    const u = lin(t, 60.35, 64.4);
    return {pos: new THREE.Vector3(o.x + 1.6 - 0.6 * u, o.y + 0.5, 15.5 - 1.5 * u), look: new THREE.Vector3(o.x + 1.3, o.y + 0.4, 0), fov: 34};
  };
  return (
    <TimeCtx.Provider value={t}>
      <AbsoluteFill style={{background: '#000'}}>
        {shot.set.kind !== 'split' ? (
          <AbsoluteFill style={{filter: fx.blur && fx.blur > 0.5 ? `blur(${fx.blur}px)` : undefined}}>
            <ThreeCanvas width={width} height={height} camera={{fov: cam.fov, position: [cam.pos.x, cam.pos.y, cam.pos.z], near: 0.05, far: 400}} gl={gl}>
              <TexWorld img={img}>{(tx) => <World t={t} set={shot.set} cam={cam} tex={tx} />}</TexWorld>
            </ThreeCanvas>
          </AbsoluteFill>
        ) : (
          <>
            {(['a', 'b'] as const).map((w) => {
              const c = splitCam(w);
              const dim = w === 'b' ? 1 - ss(62.4, 62.8, t) : 0;
              return (
                <div key={w} style={{position: 'absolute', left: 0, top: w === 'a' ? 0 : 966, width: 1080, height: 954, overflow: 'hidden'}}>
                  <ThreeCanvas width={1080} height={954} camera={{fov: c.fov, position: [c.pos.x, c.pos.y, c.pos.z], near: 0.05, far: 400}} gl={gl}>
                    <TexWorld img={img}>
                      {(tx) => (
                        <>
                          <Post cam={c} env="med" t={t} />
                          {w === 'a' ? (
                            <Mouth3D t={t} who="farah" yellow={0.15} bright={1} open={talk(t, 14)} tube={tx.opt ? {tex: tx.opt, aspect: A_OPT} : null} sparkle={0.5} />
                          ) : (
                            <Mouth3D t={t} who="aiman" yellow={0.2} bright={0.6} open={talk(t, 15)} at={MOUTH_B} tube={tx.str ? {tex: tx.str, aspect: A_STR} : null} />
                          )}
                        </>
                      )}
                    </TexWorld>
                  </ThreeCanvas>
                  <AbsoluteFill style={{background: '#000', opacity: dim * 0.55}} />
                </div>
              );
            })}
            <div style={{position: 'absolute', left: 0, top: 954, width: 1080, height: 12, background: '#F4F1EA'}} />
          </>
        )}
        <Grade7 />
        {fx.tintO ? <AbsoluteFill style={{background: fx.tint, opacity: fx.tintO}} /> : null}
        {fx.flash ? <AbsoluteFill style={{background: '#FFFFFF', opacity: fx.flash}} /> : null}
        {shot.ui?.(t, pcam)}
        <CaptionSel words={words} keys={KEYS} />
        <Disclaimer2 text={DISC} from={16.05} to={31.75} y={1640} />
        <Disclaimer2 text={DISC} from={42.85} to={60.35} y={1640} />
        {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
        <AbsoluteFill style={{background: '#000', opacity: interpolate(f / fps, [0, 0.2], [1, 0], {extrapolateRight: 'clamp'})}} />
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
