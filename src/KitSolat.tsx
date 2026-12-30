// Kit Sempurnakan Solat — atmospheric dakwah hybrid (9:16). Our own clay storybook characters
// (Imran + Tok Imam) in a dark-rain → candle → golden-morning arc, then the user's two real books
// (covers + page spreads from the user's images) on a wooden rehal. Claims exactly as the user's script.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {camPath, Cam, Env, makeCam, Post, W, H} from './s5/world5';
import {Person, POSES, posePath, mixPose, Joints} from './ks/folk';
import {Anjung, Bookmark, Candle, ClosedBook, Hourglass, KS_FILES, Motes, NightRoom, NightSky, OpenBook, Palms, PrayerHall, RehalUnder, Sejadah, TapSet, useTexReady, woodMat} from './ks/sets';
import {Handle3} from './s3/ui3';
import {BeliBag} from './s3/art-mg';
import captions from './captions-kitsolat.json';

export const KITSOLAT_S = 60.4;
type Word = {text: string; start: number; end: number; seg: number; who: string};
const words = captions as Word[];
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (x: number) => Easing.inOut(Easing.cubic)(x);
const AMBER = '#FFB547';
const SERIF = '"DM Serif Display", serif';
const SANS = 'Montserrat, sans-serif';
const wt = (seg: number, prefix: string, nth = 0) => words.filter((w) => w.seg === seg && w.text.toLowerCase().startsWith(prefix.toLowerCase()))[nth]?.start ?? 0;
// shots are authored on their own clock; NOW is the real timeline time (for mouth sync)
let NOW = 0;
const talking = (who: string, _t: number) => words.some((w) => w.who === who && NOW >= w.start && NOW < w.end - 0.03);

/* ---------- world setup ---------- */
const Setup: React.FC<{bg: string; fog?: number; exp?: number}> = ({bg, fog = 0.06, exp = 1.0}) => {
  const {gl, scene} = useThree();
  React.useMemo(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.VSMShadowMap;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
  }, [gl]);
  gl.toneMappingExposure = exp;
  scene.background = new THREE.Color(bg);
  scene.fog = new THREE.FogExp2(bg, fog);
  return null;
};
const Sun: React.FC<{p: [number, number, number]; c: string; i: number; target?: [number, number, number]; size?: number}> = ({p, c, i, target = [0, 0.5, 0], size = 3}) => {
  const ref = React.useRef<THREE.DirectionalLight>(null);
  React.useLayoutEffect(() => {
    if (!ref.current) return;
    ref.current.target.position.set(...target);
    ref.current.target.updateMatrixWorld();
    const cam = ref.current.shadow.camera;
    cam.left = -size;
    cam.right = size;
    cam.top = size;
    cam.bottom = -size;
    cam.updateProjectionMatrix();
  });
  return <directionalLight ref={ref} position={p} color={c} intensity={i} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0004} shadow-radius={6} />;
};
const toScreen = (c: Cam, p: [number, number, number]) => {
  const q = new THREE.Vector3(...p).project(makeCam(c));
  return {x: ((q.x + 1) / 2) * W, y: ((1 - q.y) / 2) * H};
};
const ghostMat = (o: number) => new THREE.MeshBasicMaterial({color: '#6F88E0', transparent: true, opacity: o, depthWrite: false, depthFunc: THREE.LessDepth});
const GHOST = [ghostMat(0.1), ghostMat(0.05)];

/* ---------- lighting kits ---------- */
const NightLights: React.FC<{flash?: number}> = ({flash = 0}) => (
  <>
    <hemisphereLight args={['#5A6EA6', '#2A1E16', 1.3 + flash]} />
    <Sun p={[0.6, 2.6, -3]} c="#9EB4FF" i={2.6 + flash * 4} target={[0, 0.4, 0]} />
    <directionalLight position={[1.5, 1.6, 2.5]} color="#A8B8F0" intensity={1.1} />
    <pointLight position={[1.2, 0.8, 1.4]} color="#FF9A50" intensity={1.4} distance={4} />
  </>
);
const CandleLights: React.FC = () => (
  <>
    <hemisphereLight args={['#33446E', '#20140C', 0.5]} />
    <Sun p={[2.5, 5, -6]} c="#8FA4E8" i={0.8} target={[0, 0.4, 0]} />
  </>
);
const MorningLights: React.FC<{k?: number}> = ({k = 1}) => (
  <>
    <hemisphereLight args={['#FFF0D8', '#8A6A50', 1.4 * k]} />
    <directionalLight position={[2, 2, 3]} color="#FFE6C8" intensity={1.2 * k} />
    <Sun p={[0.6, 3.6, -4]} c="#FFD7A0" i={3.2 * k} target={[0, 0.3, 0.8]} size={3} />
    <pointLight position={[0, 1.2, 2.2]} color="#FFE4C0" intensity={0.6} distance={6} />
  </>
);
const BookLights: React.FC = () => (
  <>
    <hemisphereLight args={['#FFF2DC', '#5A3A22', 0.75]} />
    <Sun p={[-2.4, 3.2, 1.2]} c="#FFDDA8" i={3.0} target={[0, 0.3, 0]} size={1.6} />
    <pointLight position={[1.2, 0.8, 1.4]} color="#FFE8C8" intensity={0.8} distance={5} />
  </>
);

/* ---------- book table set (warm morning by a window) ---------- */
const BookRoom: React.FC<{t: number}> = ({t}) => {
  const top = woodMat('table', '#6A4026', '#2E1A0C', [2, 1], 0.45);
  const wall = woodMat('bwall', '#C9A57E', '#7A5A3A', [2, 1], 0.9);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={top} receiveShadow>
        <planeGeometry args={[6, 4]} />
      </mesh>
      <mesh position={[0, 1.2, -1.4]} material={wall} receiveShadow>
        <boxGeometry args={[8, 3, 0.1]} />
      </mesh>
      {/* bright window behind, out of focus */}
      <mesh position={[-1.1, 1.25, -1.33]}>
        <planeGeometry args={[1.3, 1.6]} />
        <meshBasicMaterial color="#FFF0D0" toneMapped={false} />
      </mesh>
      <mesh position={[-1.1, 1.25, -1.31]}>
        <boxGeometry args={[0.04, 1.6, 0.03]} />
        <meshStandardMaterial color="#4A2E1A" />
      </mesh>
      {/* folded sejadah + tasbih-like beads */}
      <mesh position={[0.75, 0.03, -0.35]} rotation={[0, 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.5, 0.06, 0.34]} />
        <meshStandardMaterial color="#7E1C24" roughness={0.95} />
      </mesh>
      {Array.from({length: 22}, (_, i) => {
        const a = (i / 22) * Math.PI * 2;
        return (
          <mesh key={i} position={[-0.6 + Math.cos(a) * 0.12, 0.012, 0.35 + Math.sin(a) * 0.08]} castShadow>
            <sphereGeometry args={[0.012, 10, 8]} />
            <meshStandardMaterial color="#5A2E14" roughness={0.3} />
          </mesh>
        );
      })}
      <Motes t={t} n={90} box={[2.4, 1.4, 1.6]} at={[0, 0.7, 0]} size={0.006} />
    </group>
  );
};

/* ---------- shots ---------- */
type Shot = {from: number; to: number; env: Env; bg: string; fog?: number; exp?: number; bloom?: number; cam: (t: number) => Cam; three: (t: number) => React.ReactNode; flash?: boolean};
const cycle = (t: number, t0: number, per: number): Joints => {
  const u = (((t - t0) / per) % 1 + 1) % 1;
  const seq = ['qiyam', 'rukuk', 'sujud', 'kneel'];
  const s = u * 4;
  const i = Math.floor(s);
  const k = ease(Math.min(1, (s - i) * 1.6));
  return mixPose(POSES[seq[i]], POSES[seq[(i + 1) % 4]], k);
};
const flashAt = (t: number, at: number) => Math.max(0, 1 - Math.abs(t - at) / 0.08) + Math.max(0, 1 - Math.abs(t - at - 0.22) / 0.06) * 0.6;

const T_TURN1 = 57.0;
const T_TURN2 = 74.5;

// real-time [from, to] for each shot (60 s cut); shots keep their authored clock inside
const NEW: [number, number][] = [
  [0, 2.9], [2.9, 5.1], [5.1, 7.5], [7.5, 9.7], [9.7, 11.0], [11.0, 14.8], [14.8, 20.0], [20.0, 23.9], [23.9, 25.4], [25.4, 27.6],
  [27.6, 32.2], [32.2, 34.6], [34.6, 37.4], [37.4, 39.38], [39.38, 42.2], [42.2, 44.6], [44.6, 46.73], [46.73, 52.5], [52.5, 57.9], [57.9, 999],
];
const SHOTS: Shot[] = [
  /* 0 — rain window → Imran on the sejadah, head down */
  {
    from: 0,
    to: 3.5,
    env: 'roomNight',
    exp: 1.25,
    bg: '#0B1022',
    fog: 0.05,
    bloom: 0.45,
    cam: camPath([
      [0, [0.1, 1.75, 0.2], [0, 1.6, -1.2], 40],
      [3.5, [0.8, 1.2, 2.9], [0, 0.5, -0.1], 34],
    ]),
    three: (t) => (
      <>
        <NightLights flash={flashAt(t, 1.2)} />
        <NightRoom t={t} flash={flashAt(t, 1.2)} />
        <Sejadah p={[0, 0, 0]} />
        <Person who="imran" j={POSES.kneelDown} p={[0, 0, -0.25]} t={t} expr="sad" />
      </>
    ),
  },
  /* 1 — close: worried face, moon rim */
  {
    from: 3.5,
    to: 6.9,
    env: 'roomNight',
    exp: 1.25,
    bg: '#0B1022',
    fog: 0.04,
    bloom: 0.4,
    cam: camPath([
      [3.5, [0.6, 0.98, 1.75], [0.0, 0.8, -0.15], 30],
      [6.9, [0.4, 0.95, 1.45], [0.0, 0.82, -0.15], 30],
    ]),
    three: (t) => (
      <>
        <NightLights />
        <NightRoom t={t} />
        <Sejadah p={[0, 0, 0]} />
        <Person who="imran" j={POSES.kneel} p={[0, 0, -0.25]} t={t} expr="worried" look={[0, 0.15]} eyes={[0.0, -0.15]} />
      </>
    ),
  },
  /* 2 — rushed prayer: fast qiyam→rukuk→sujud cycles with ghost trails */
  {
    from: 6.9,
    to: 10.1,
    env: 'roomNight',
    exp: 1.25,
    bg: '#0B1022',
    fog: 0.04,
    bloom: 0.45,
    cam: camPath([
      [6.9, [4.2, 0.85, 0.4], [0, 0.5, -0.3], 26],
      [10.1, [3.9, 0.8, 1.1], [0, 0.5, -0.3], 26],
    ]),
    three: (t) => (
      <>
        <NightLights />
        <NightRoom t={t} />
        <Sejadah p={[0, 0, 0]} />
        <Person who="imran" j={cycle(t, 6.9, 1.15)} p={[0, 0, -0.35]} t={t} expr="worried" />
        <Person who="imran" j={cycle(t - 0.07, 6.9, 1.15)} p={[0, 0, -0.35]} t={t} ghost={GHOST[0]} />
        <Person who="imran" j={cycle(t - 0.14, 6.9, 1.15)} p={[0, 0, -0.35]} t={t} ghost={GHOST[1]} />
      </>
    ),
  },
  /* 3 — unsure: kneeling, slow orbit, thunder flash */
  {
    from: 10.1,
    to: 14.1,
    env: 'roomNight',
    exp: 1.25,
    bg: '#0B1022',
    fog: 0.05,
    bloom: 0.45,
    cam: camPath([
      [10.1, [-1.2, 1.1, 1.9], [0, 0.7, -0.2], 34],
      [14.1, [-0.4, 1.0, 2.1], [0, 0.7, -0.2], 32],
    ]),
    three: (t) => (
      <>
        <NightLights flash={flashAt(t, 11.0)} />
        <NightRoom t={t} flash={flashAt(t, 11.0)} />
        <Sejadah p={[0, 0, 0]} />
        <Person who="imran" j={POSES.kneel} p={[0, 0, -0.25]} t={t} expr="worried" look={[0.25, -0.05]} eyes={[0.2, 0.1]} />
      </>
    ),
  },
  /* 4 — glowing hourglass, sand falling fast */
  {
    from: 14.1,
    to: 16.4,
    env: 'roomNight',
    bg: '#120A08',
    fog: 0.02,
    bloom: 0.7,
    cam: camPath([
      [14.1, [0.0, 0.2, 3.6], [0, 0, 0], 34],
      [16.4, [0.4, 0.1, 3.1], [0, 0, 0], 33],
    ]),
    three: (t) => (
      <>
        <hemisphereLight args={['#5A3A30', '#120A08', 0.4]} />
        <Sun p={[2, 3, 2]} c="#FFB070" i={1.2} target={[0, 0, 0]} />
        <Hourglass t={t} k={0.25 + lin(t, 14.1, 16.4) * 0.5} />
        <Motes t={t} n={80} c="#FFC070" box={[2.4, 2, 1.2]} at={[0, 0, -0.4]} size={0.012} />
      </>
    ),
  },
  /* 5 — candlelit veranda: Imran asks Tok */
  {
    from: 16.4,
    to: 22.6,
    env: 'roomNight',
    bg: '#0A1024',
    fog: 0.035,
    bloom: 0.55,
    cam: camPath([
      [16.4, [0.2, 1.5, 3.8], [0, 0.55, 0], 34],
      [19.0, [-0.9, 1.0, 1.7], [0.35, 0.65, 0], 32],
      [22.6, [-1.0, 0.95, 1.35], [0.4, 0.7, 0], 30],
    ]),
    three: (t) => (
      <>
        <CandleLights />
        <NightSky />
        <Palms z={-6} xs={[-4, -2.6, 2.4, 4.2]} />
        <Anjung t={t} />
        <Candle t={t} p={[0, 0.0, 0.1]} s={1.3} />
        <Person who="tok" j={POSES.sila} p={[-0.62, 0, 0]} ry={Math.PI / 2} t={t} expr="calm" />
        <Person who="imran" j={posePath(t, [[16.4, 'sila'], [20.6, 'silaTalk']])} p={[0.62, 0, 0]} ry={-Math.PI / 2 + 0.15} t={t} expr="worried" talk={talking('I', t)} look={[0, -0.05]} />
      </>
    ),
  },
  /* 6 — Tok answers, over Imran's shoulder */
  {
    from: 22.6,
    to: 28.0,
    env: 'roomNight',
    bg: '#0A1024',
    fog: 0.035,
    bloom: 0.55,
    cam: camPath([
      [22.6, [1.25, 1.0, -0.45], [-0.6, 0.78, 0.05], 30],
      [28.0, [1.1, 0.95, -0.3], [-0.6, 0.8, 0.05], 28],
    ]),
    three: (t) => (
      <>
        <CandleLights />
        <NightSky />
        <Palms z={-6} xs={[-4, -2.6, 2.4, 4.2]} />
        <Anjung t={t} />
        <Candle t={t} p={[0, 0.0, 0.1]} s={1.3} />
        <Person who="tok" j={POSES.silaTalk} p={[-0.62, 0, 0]} ry={Math.PI / 2} t={t} expr="smile" talk={talking('T', t)} />
        <Person who="imran" j={POSES.sila} p={[0.62, 0, 0]} ry={-Math.PI / 2 + 0.15} t={t} expr="worried" />
      </>
    ),
  },
  /* 7 — Tok reaches out a hand; Imran softens. Candle between them */
  {
    from: 28.0,
    to: 32.1,
    env: 'roomNight',
    bg: '#0A1024',
    fog: 0.035,
    bloom: 0.6,
    cam: camPath([
      [28.0, [0.2, 1.0, 4.0], [0, 0.5, 0], 34],
      [32.1, [0.05, 0.95, 3.5], [0, 0.5, 0], 32],
    ]),
    three: (t) => (
      <>
        <CandleLights />
        <NightSky />
        <Palms z={-6} xs={[-4, -2.6, 2.4, 4.2]} />
        <Anjung t={t} />
        <Candle t={t} p={[0, 0.0, 0.25]} s={1.3} />
        <Person who="tok" j={posePath(t, [[28.0, 'silaTalk'], [29.0, 'silaReach']], 0.6)} p={[-0.62, 0, 0]} ry={Math.PI / 2} t={t} expr="smile" talk={talking('T', t)} />
        <Person who="imran" j={POSES.sila} p={[0.62, 0, 0]} ry={-Math.PI / 2 + 0.15} t={t} expr={t > 29.6 ? 'hope' : 'worried'} />
      </>
    ),
  },
  /* 8 — morning: Imran takes wudu at the tap — cups water, washes his face */
  {
    from: 32.1,
    to: 35.2,
    env: 'dawn',
    bg: '#B8C8D8',
    fog: 0.03,
    bloom: 0.25,
    cam: camPath([
      [32.1, [2.9, 1.45, 0.9], [0, 1.0, -0.15], 34],
      [35.2, [2.6, 1.4, 1.1], [0, 1.05, -0.15], 32],
    ]),
    three: (t) => {
      const u = ((t - 32.1) / 1.5) % 1;
      const k = u < 0.35 ? 0 : u < 0.5 ? (u - 0.35) / 0.15 : u < 0.85 ? 1 : 1 - (u - 0.85) / 0.15;
      const j = mixPose(POSES.cup, POSES.wudu, ease(k));
      const rub = k > 0.9 ? Math.sin(t * 13) * 0.035 : 0;
      const jj = {...j, lw: [j.lw[0], j.lw[1] + rub, j.lw[2]] as [number, number, number], rw: [j.rw[0], j.rw[1] + rub, j.rw[2]] as [number, number, number]};
      return (
        <>
          <hemisphereLight args={['#DDE8FF', '#7A6A58', 0.9]} />
          <Sun p={[2.5, 4, 2.5]} c="#FFE6C8" i={2.2} target={[0, 0.8, 0]} />
          <TapSet t={t} />
          <Person who="imran" j={jj} p={[0, 0, 0.14]} ry={Math.PI} t={t} expr="calm" />
        </>
      );
    },
  },
  /* 9 — prayer hall in sunbeams: takbir */
  {
    from: 35.2,
    to: 38.1,
    env: 'warm',
    exp: 1.15,
    bg: '#2A1C12',
    fog: 0.04,
    bloom: 0.35,
    cam: camPath([
      [35.2, [2.0, 1.0, 4.4], [0, 0.95, 0.1], 36],
      [38.1, [1.6, 1.0, 3.8], [0, 1.0, 0.1], 34],
    ]),
    three: (t) => (
      <>
        <MorningLights />
        <PrayerHall t={t} />
        <Sejadah p={[0, 0, 0.3]} ry={Math.PI} />
        <Person who="imran" j={posePath(t, [[35.2, 'qiyam'], [35.9, 'takbir']], 0.4)} p={[0, 0, 0.55]} ry={Math.PI} t={t} expr="calm" />
        <Motes t={t} n={120} box={[3, 2.4, 2]} at={[0, 1.2, 0.2]} size={0.012} />
      </>
    ),
  },
  /* 10 — glow into the real books on a table by the window */
  {
    from: 38.1,
    to: 45.8,
    env: 'warm',
    bg: '#3A2616',
    fog: 0.02,
    bloom: 0.3,
    cam: camPath([
      [38.1, [0.4, 0.7, 2.9], [0, 0.25, 0], 30],
      [45.8, [0.2, 0.55, 2.2], [0, 0.25, 0], 30],
    ]),
    three: (t) => (
      <>
        <BookLights />
        <BookRoom t={t} />
        <ClosedBook which={2} h={0.5} p={[-0.17, 0, -0.08]} rot={[-0.08, 0.28, 0]} />
        <ClosedBook which={1} h={0.48} p={[0.19, 0, 0.06]} rot={[-0.08, -0.22, 0]} />
      </>
    ),
  },
  /* 11 — book 1 hero */
  {
    from: 45.8,
    to: 51.3,
    env: 'warm',
    bg: '#3A2616',
    fog: 0.02,
    bloom: 0.28,
    cam: camPath([
      [45.8, [0.6, 0.42, 1.75], [0.0, 0.25, 0], 30],
      [51.3, [0.15, 0.36, 1.55], [0.0, 0.25, 0], 30],
    ]),
    three: (t) => (
      <>
        <BookLights />
        <BookRoom t={t} />
        <ClosedBook which={1} h={0.48} p={[0, 0, 0]} rot={[-0.06, 0, 0]} />
      </>
    ),
  },
  /* 12 — book 1 open on the rehal: contents page, then flip to Niat */
  {
    from: 51.3,
    to: 57.9,
    env: 'warm',
    bg: '#3A2616',
    fog: 0.02,
    bloom: 0.25,
    cam: camPath([
      [51.3, [0.0, 1.3, 1.2], [0, 0.3, -0.02], 34],
      [57.9, [0.05, 1.1, 0.95], [0.04, 0.3, -0.02], 34],
    ]),
    three: (t) => (
      <>
        <BookLights />
        <BookRoom t={t} />
        <group position={[0, 0.31, 0]}>
          <RehalUnder w={0.72} tilt={0.55} />
          <OpenBook spread="kitsolat/b1_toc.jpg" next="kitsolat/b1_niat.jpg" turn={lin(t, T_TURN1, T_TURN1 + 0.8)} w={0.72} tilt={0.55} />
        </group>
      </>
    ),
  },
  /* 13 — Niat page close pan */
  {
    from: 57.9,
    to: 64.2,
    env: 'warm',
    bg: '#3A2616',
    fog: 0.02,
    bloom: 0.25,
    cam: camPath([
      [57.9, [0.18, 1.0, 0.85], [0.12, 0.3, -0.02], 32],
      [64.2, [-0.1, 1.0, 0.85], [-0.1, 0.3, -0.02], 32],
    ]),
    three: (t) => (
      <>
        <BookLights />
        <BookRoom t={t} />
        <group position={[0, 0.31, 0]}>
          <RehalUnder w={0.72} tilt={0.55} />
          <OpenBook spread="kitsolat/b1_niat.jpg" w={0.72} tilt={0.55} />
        </group>
      </>
    ),
  },
  /* 14 — book 2 hero */
  {
    from: 64.2,
    to: 70.0,
    env: 'warm',
    bg: '#2E1A12',
    fog: 0.02,
    bloom: 0.28,
    cam: camPath([
      [64.2, [-0.6, 0.42, 1.75], [0.0, 0.26, 0], 30],
      [70.0, [-0.12, 0.36, 1.55], [0.0, 0.26, 0], 30],
    ]),
    three: (t) => (
      <>
        <BookLights />
        <BookRoom t={t} />
        <ClosedBook which={2} h={0.5} p={[0, 0, 0]} rot={[-0.06, 0, 0]} />
      </>
    ),
  },
  /* 15 — book 2 contents, flip to M/S 57 */
  {
    from: 70.0,
    to: 75.4,
    env: 'warm',
    bg: '#2E1A12',
    fog: 0.02,
    bloom: 0.25,
    cam: camPath([
      [70.0, [0.0, 1.3, 1.2], [0, 0.3, -0.02], 34],
      [75.4, [-0.05, 1.1, 0.95], [-0.04, 0.3, -0.02], 34],
    ]),
    three: (t) => (
      <>
        <BookLights />
        <BookRoom t={t} />
        <group position={[0, 0.31, 0]}>
          <RehalUnder w={0.72} tilt={0.55} />
          <OpenBook spread="kitsolat/b2_toc.jpg" next="kitsolat/b2_57.jpg" turn={lin(t, T_TURN2, T_TURN2 + 0.8)} w={0.72} tilt={0.55} />
        </group>
      </>
    ),
  },
  /* 16 — M/S 57 Tutorial Qada page */
  {
    from: 75.4,
    to: 80.6,
    env: 'warm',
    bg: '#2E1A12',
    fog: 0.02,
    bloom: 0.25,
    cam: camPath([
      [75.4, [-0.16, 1.0, 0.85], [-0.12, 0.3, -0.02], 32],
      [80.6, [0.14, 1.0, 0.85], [0.12, 0.3, -0.02], 32],
    ]),
    three: (t) => (
      <>
        <BookLights />
        <BookRoom t={t} />
        <group position={[0, 0.31, 0]}>
          <RehalUnder w={0.72} tilt={0.55} />
          <OpenBook spread="kitsolat/b2_57.jpg" w={0.72} tilt={0.55} />
        </group>
      </>
    ),
  },
  /* 17 — bonus: both books + 2 bookmarks */
  {
    from: 80.6,
    to: 91.5,
    env: 'warm',
    bg: '#3A2616',
    fog: 0.02,
    bloom: 0.28,
    cam: camPath([
      [80.6, [-0.7, 0.6, 2.6], [0, 0.24, 0], 32],
      [86.0, [0.0, 0.5, 2.4], [0, 0.24, 0], 32],
      [91.5, [0.6, 0.55, 2.5], [0, 0.24, 0], 32],
    ]),
    three: (t) => (
      <>
        <BookLights />
        <BookRoom t={t} />
        <ClosedBook which={1} h={0.48} p={[-0.2, 0, 0]} rot={[-0.07, 0.12, 0]} />
        <ClosedBook which={2} h={0.5} p={[0.2, 0, -0.02]} rot={[-0.07, -0.12, 0]} />
        <Bookmark p={[-0.47, 0.11, 0.08]} rot={[0, 0.3, 0.05]} color="#E8B64A" accent="#7A4A10" />
        <Bookmark p={[0.47, 0.11, 0.08]} rot={[0, -0.3, -0.05]} color="#9C1C28" accent="#F2D08A" />
      </>
    ),
  },
  /* 18 — Imran in sujud in golden sunbeams */
  {
    from: 91.5,
    to: 99.9,
    env: 'warm',
    exp: 1.15,
    bg: '#2A1C12',
    fog: 0.04,
    bloom: 0.38,
    cam: camPath([
      [91.5, [2.4, 0.9, 3.0], [0, 0.4, 0.2], 34],
      [99.9, [1.8, 0.8, 2.4], [0, 0.4, 0.2], 32],
    ]),
    three: (t) => (
      <>
        <MorningLights k={1.1} />
        <PrayerHall t={t} warm={1.3} />
        <Sejadah p={[0, 0, 0.3]} ry={Math.PI} />
        <Person who="imran" j={posePath(t, [[91.5, 'kneel'], [92.6, 'sujud']], 0.9)} p={[0, 0, 0.75]} ry={Math.PI} t={t} expr="calm" />
        <Motes t={t} n={140} box={[3, 2.4, 2]} at={[0, 1.2, 0.2]} size={0.012} />
      </>
    ),
  },
  /* 19 — hero: both books on the rehal by the window + SALE + bag */
  {
    from: 99.9,
    to: 999,
    env: 'warm',
    bg: '#3A2616',
    fog: 0.02,
    bloom: 0.3,
    cam: camPath([
      [99.9, [0.0, 0.6, 2.9], [0.05, 0.26, 0], 32],
      [105.6, [0.0, 0.55, 2.5], [0.05, 0.26, 0], 32],
    ]),
    three: (t) => (
      <>
        <BookLights />
        <BookRoom t={t} />
        <ClosedBook which={2} h={0.5} p={[-0.17, 0, -0.08]} rot={[-0.08, 0.22, 0]} />
        <ClosedBook which={1} h={0.48} p={[0.19, 0, 0.06]} rot={[-0.08, -0.2, 0]} />
      </>
    ),
  },
];

/* ---------- overlays ---------- */
const Pop: React.FC<{at: number; until?: number; t: number; children: React.ReactNode}> = ({at, until = 999, t, children}) => {
  if (t < at || t >= until) return null;
  const k = Easing.out(Easing.back(1.6))(lin(t, at, at + 0.32));
  const out = lin(t, until - 0.2, until);
  return <div style={{transform: `scale(${0.6 + 0.4 * k})`, opacity: Math.min(1, k * 2) * (1 - out)}}>{children}</div>;
};
const At: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)'}}>{children}</div>;
const Pill: React.FC<{ms?: string; text: string}> = ({ms, text}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(18,12,10,0.62)', border: '1.5px solid rgba(255,220,170,0.35)', borderRadius: 40, padding: '12px 28px', backdropFilter: 'blur(6px)', whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(0,0,0,0.35)'}}>
    {ms && <span style={{fontFamily: SANS, fontWeight: 900, fontSize: 30, color: AMBER, letterSpacing: 1}}>{ms}</span>}
    {ms && <span style={{width: 2, height: 28, background: 'rgba(255,255,255,0.35)'}} />}
    <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 30, color: '#FFFFFF'}}>{text}</span>
  </div>
);
const Title: React.FC<{text: string; size?: number}> = ({text, size = 76}) => (
  <div style={{fontFamily: SERIF, fontSize: size, color: '#FFE2A8', letterSpacing: 2, whiteSpace: 'nowrap', textShadow: '0 4px 22px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.8)'}}>{text}</div>
);
const Question: React.FC<{t: number; c: Cam}> = ({t, c}) => {
  if (t < 7.6 || t > 9.7) return null;
  const P = toScreen(c, [0, 1.1, -0.25]);
  return (
    <>
      {[0, 1, 2].map((i) => {
        const k = lin(t, 7.6 + i * 0.35, 8.0 + i * 0.35);
        const x = P.x + (i - 1) * 150 + Math.sin(t * 1.5 + i) * 12;
        const y = P.y - 150 - i * 40 - (t - 7.6) * 14;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, opacity: k * 0.85, transform: `scale(${0.6 + k * 0.4}) rotate(${(i - 1) * 12}deg)`, fontFamily: SERIF, fontSize: 110 - i * 14, color: '#C9D6FF', textShadow: '0 0 24px rgba(120,150,255,0.7)'}}>
            ?
          </div>
        );
      })}
    </>
  );
};
const UI: React.FC<{t: number; c: Cam}> = ({t, c}) => (
  <>
    {/* scene 1 titles */}
    <At x={540} y={300}>
      <Pop at={wt(0, 'bertahun')} until={wt(0, 'kosong') - 0.05} t={t}>
        <Title text="SOLAT BERTAHUN…" />
      </Pop>
    </At>
    <At x={540} y={300}>
      <Pop at={wt(0, 'kosong')} until={5.1} t={t}>
        <Title text="TAPI RASA KOSONG?" />
      </Pop>
    </At>
    <Question t={t} c={c} />
    {/* scene 3 */}
    <At x={540} y={300}>
      <Pop at={wt(2, 'balik')} until={27.6} t={t}>
        <Title text="BALIK HIDUP BERTUHAN" size={70} />
      </Pop>
    </At>
    {/* book 1 */}
    <At x={540} y={230}>
      <Pop at={wt(3, 'dua')} until={wt(3, 'buku', 1) - 0.05} t={t}>
        <Pill text="KIT SEMPURNAKAN SOLAT · 2 BUKU" />
      </Pop>
    </At>
    <At x={540} y={230}>
      <Pop at={wt(3, 'buku', 1)} until={wt(3, 'apa') - 0.05} t={t}>
        <Pill ms="BUKU 1" text="Jom Belajar Solat" />
      </Pop>
    </At>
    <At x={540} y={230}>
      <Pop at={wt(3, 'apa')} until={wt(3, 'rukun') - 0.05} t={t}>
        <Pill ms="M/S 01" text="Apa Itu Solat" />
      </Pop>
    </At>
    <At x={540} y={230}>
      <Pop at={wt(3, 'rukun')} until={wt(3, 'langkah') - 0.05} t={t}>
        <Pill ms="M/S 59" text="Rukun Solat" />
      </Pop>
    </At>
    <At x={540} y={230}>
      <Pop at={wt(3, 'langkah')} until={wt(3, 'niat') - 0.05} t={t}>
        <Pill ms="M/S 63" text="Langkah Demi Langkah" />
      </Pop>
    </At>
    <At x={540} y={230}>
      <Pop at={wt(3, 'niat')} until={39.38} t={t}>
        <Pill text="CARA NIAT SOLAT" />
      </Pop>
    </At>
    {/* book 2 */}
    <At x={540} y={230}>
      <Pop at={wt(4, 'kedua')} until={wt(4, 'taubat') - 0.05} t={t}>
        <Pill ms="BUKU 2" text="Tutorial Qada Solat Sempurna" />
      </Pop>
    </At>
    <At x={540} y={230}>
      <Pop at={wt(4, 'taubat')} until={wt(4, 'tutorial', 1) - 0.05} t={t}>
        <Pill ms="M/S 01" text="Mulakan Dengan Taubat Nasuha" />
      </Pop>
    </At>
    <At x={540} y={230}>
      <Pop at={wt(4, 'tutorial', 1)} until={46.73} t={t}>
        <Pill ms="M/S 57" text="Tutorial Qada Solat" />
      </Pop>
    </At>
    {/* credibility + bonus: stacked in the top band, clear of the books */}
    <At x={540} y={250}>
      <Pop at={wt(5, 'disemak')} until={52.5} t={t}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, background: '#FFF6E6', borderRadius: 18, padding: '14px 26px', boxShadow: '0 10px 26px rgba(0,0,0,0.4)', border: '3px solid #C99A3A'}}>
          <div style={{width: 46, height: 46, borderRadius: 23, background: '#2F7A4A', color: '#fff', fontSize: 30, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS}}>✓</div>
          <div style={{fontFamily: SANS, lineHeight: 1.15}}>
            <div style={{fontWeight: 800, fontSize: 22, color: '#8A6420', letterSpacing: 2}}>DISEMAK & DISYORKAN</div>
            <div style={{fontWeight: 900, fontSize: 34, color: '#2A1A10'}}>USTAZ ABDULLAH KHAIRI</div>
          </div>
        </div>
      </Pop>
    </At>
    <At x={330} y={410}>
      <Pop at={wt(5, 'bookmark')} until={52.5} t={t}>
        <div style={{transform: 'rotate(-3deg)', background: '#9C1C28', color: '#FFE9C0', fontFamily: SANS, fontWeight: 900, fontSize: 28, padding: '10px 20px', borderRadius: 14, border: '3px solid #FFE9C0', boxShadow: '0 8px 20px rgba(0,0,0,0.4)', textAlign: 'center', lineHeight: 1.1}}>
          2× BOOKMARK
          <br />
          <span style={{color: '#FFD27A'}}>PERCUMA</span>
        </div>
      </Pop>
    </At>
    <At x={760} y={410}>
      <Pop at={wt(5, 'bonus')} until={52.5} t={t}>
        <div style={{transform: 'rotate(3deg)', display: 'flex', alignItems: 'center', gap: 12, background: '#FFFFFF', padding: '10px 16px', borderRadius: 14, boxShadow: '0 8px 20px rgba(0,0,0,0.4)'}}>
          <svg width={58} height={58} viewBox="0 0 70 70">
            <rect x={2} y={2} width={22} height={22} rx={4} fill="none" stroke="#2A1A10" strokeWidth={5} />
            <rect x={46} y={2} width={22} height={22} rx={4} fill="none" stroke="#2A1A10" strokeWidth={5} />
            <rect x={2} y={46} width={22} height={22} rx={4} fill="none" stroke="#2A1A10" strokeWidth={5} />
            <rect x={9} y={9} width={8} height={8} fill="#2A1A10" />
            <rect x={53} y={9} width={8} height={8} fill="#2A1A10" />
            <rect x={9} y={53} width={8} height={8} fill="#2A1A10" />
            <rect x={46} y={46} width={8} height={8} fill="#2A1A10" />
            <rect x={60} y={58} width={8} height={10} fill="#2A1A10" />
            <rect x={32} y={30} width={8} height={8} fill="#2A1A10" />
          </svg>
          <div style={{fontFamily: SANS, lineHeight: 1.1}}>
            <div style={{fontWeight: 900, fontSize: 26, color: '#2A1A10'}}>BONUS</div>
            <div style={{fontWeight: 800, fontSize: 20, color: '#8A6420'}}>AUDIO & VIDEO</div>
            <div style={{fontWeight: 700, fontSize: 17, color: '#555'}}>imbas QR</div>
          </div>
        </div>
      </Pop>
    </At>
    {/* closing */}
    <At x={540} y={300}>
      <Pop at={wt(6, 'mulakan')} until={57.9} t={t}>
        <Title text="MULAKAN SATU SOLAT HARI NI" size={60} />
      </Pop>
    </At>
    <At x={800} y={480}>
      <Pop at={57.9 + 0.2} t={t}>
        <div style={{transform: `rotate(${10 + Math.sin(t * 3) * 3}deg)`, transformOrigin: '50% 0%', background: '#D81E2C', color: '#FFFFFF', fontFamily: SANS, fontWeight: 900, fontSize: 52, padding: '6px 26px', borderRadius: 12, border: '4px solid #FFFFFF', boxShadow: '0 10px 24px rgba(0,0,0,0.45)'}}>SALE</div>
      </Pop>
    </At>
    <div style={{position: 'absolute', right: 70, top: 1500}}>
      <Pop at={wt(6, 'tekan')} t={t}>
        <div style={{transform: `translateY(${Math.sin(t * 6) * 6}px)`}}>
          <BeliBag size={180} />
        </div>
      </Pop>
    </div>
  </>
);

/* ---------- captions: lower centre, white bold, amber keywords ---------- */
const KEY = /^(kosong|laju|cepat|rukun|malu|sempurna|perbaiki|bertuhan|basic|segan|dua|kit|sempurnakan|niat|qada|taubat|tutorial|disemak|bookmark|percuma|bonus|qr|bernafas|terlambat|tenang|beg|kuning)/i;
type Line = {ws: Word[]; seg: number; start: number; end: number};
const LINES: Line[] = (() => {
  const out: Line[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) out.push({ws: cur, seg: cur[0].seg, start: cur[0].start, end: cur[cur.length - 1].end});
    cur = [];
  };
  words.forEach((w, i) => {
    if (cur.length && (cur[0].seg !== w.seg || cur.length >= 4 || cur.map((x) => x.text).join(' ').length + w.text.length > 22 || w.start - words[i - 1].end > 0.45)) flush();
    cur.push(w);
  });
  flush();
  return out;
})();
const Captions: React.FC<{t: number}> = ({t}) => {
  const i = LINES.findIndex((l, k) => t >= l.start - 0.05 && t < Math.min(l.end + 0.6, LINES[k + 1]?.start ?? 999));
  if (i < 0) return null;
  const L = LINES[i];
  const quote = L.ws[0].who !== 'N';
  return (
    <div style={{position: 'absolute', top: 1270, left: 30, right: 30, textAlign: 'center'}}>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 58, lineHeight: 1.15, whiteSpace: 'nowrap', fontStyle: quote ? 'italic' : 'normal'}}>
        {L.ws.map((w, k) => {
          const on = t >= w.start - 0.03;
          const key = KEY.test(w.text);
          return (
            <span key={k} style={{color: key ? AMBER : '#FFFFFF', opacity: on ? 1 : 0.35, marginRight: 16, display: 'inline-block', transform: `scale(${on ? 1 : 0.96})`, textShadow: '0 3px 12px rgba(0,0,0,0.85), 0 0 3px rgba(0,0,0,0.9)'}}>
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const KitSolatVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  NOW = t;
  let si = NEW.findIndex(([a, b]) => t >= a && t < b);
  if (si < 0) si = SHOTS.length - 1;
  const shot = SHOTS[si];
  const [nf, nt] = NEW[si];
  const span = (nt > 900 ? KITSOLAT_S + 0.5 : nt) - nf;
  const ot = shot.to > 900 ? shot.from + 5.7 : shot.to;
  const tS = shot.from + ((t - nf) / span) * (ot - shot.from);
  const cam = shot.cam(tS);
  const texOk = useTexReady(KS_FILES);
  const since = t - nf;
  // golden glow wipe into the book world, soft dip between shots
  const glow = Math.max(0, 1 - Math.abs(t - 27.6) / 0.4);
  const dip = Math.max(0, 1 - since / 0.18) * 0.5;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {texOk && (
        <ThreeCanvas key={si} width={width} height={height} camera={{fov: cam.fov, position: [cam.pos.x, cam.pos.y, cam.pos.z], near: 0.02, far: 100}} gl={{antialias: true, preserveDrawingBuffer: true}}>
          <Setup bg={shot.bg} fog={shot.fog} exp={shot.exp} />
          <Post cam={cam} env={shot.env} t={t} bloom={shot.bloom} />
          {shot.three(tS)}
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.0) 22%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.5) 78%, rgba(0,0,0,0.35) 100%)'}} />
      {dip > 0 && si > 0 && <AbsoluteFill style={{background: '#000', opacity: dip}} />}
      {glow > 0 && <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #FFF4D8 0%, #FFC870 45%, rgba(255,170,80,0) 80%)', opacity: glow, mixBlendMode: 'screen'}} />}
      <UI t={t} c={cam} />
      <Captions t={t} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('kitsolat/audio.mp3')} />
    </AbsoluteFill>
  );
};
