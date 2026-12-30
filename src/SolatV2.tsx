// Sempurnakan Solat Vol. 2 — 2D storybook (Aiman + Tok Deris) like KitSolat2: was-was at the wudu
// taps, AIR/HADAS/NAJIS cards, kolah under the moon, kitab Bab Bersuci, mosque steps, four doors of
// bersuci, then the user's real book (cover + pages 1, 3, 7). Claims as the user's script/cover.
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
import captions from './captions-solatv2.json';
import * as V from './ks2d/scenes3';
import {Cliff, GiantPhone, SejadahRack} from './ks/sets2';
import * as S2 from './ks2d/scenes';

export const SOLATV2_S = 68.9;
const KITSOLAT_S = SOLATV2_S;
const SV_FILES = ['solatv2/b_cover.jpg', 'solatv2/b_spine.jpg', 'solatv2/b_s1.jpg', 'solatv2/b_s2.jpg'];
const BK = 'solatv2/b';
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
        <Person who="imran" j={posePath(t, [[16.4, 'sila'], [20.6, 'silaTalk']])} p={[0.62, 0, 0]} ry={-Math.PI / 2 + 0.15} t={t} expr="worried" talk={talking('F', t)} look={[0, -0.05]} />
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


/* ---------- extra poses for #2 ---------- */
const P2: Record<string, Joints> = {
  teeter: {...POSES.stand, hip: [0, 0.88, -0.06], chest: [0, 1.28, -0.34], head: -0.35, le: [-0.32, 1.3, -0.08], lw: [-0.46, 1.55, -0.05], re: [0.3, 1.26, 0.02], rw: [0.36, 1.48, 0.18], open: 1},
  grabbed: {...POSES.stand, hip: [0, 0.88, 0], chest: [0, 1.35, -0.06], head: -0.1, le: [-0.24, 1.18, 0.16], lw: [-0.15, 1.22, 0.4], re: [0.3, 1.2, -0.02], rw: [0.4, 1.36, 0.08], open: 1},
  tokReach: {...POSES.stand, chest: [0, 1.35, 0.08], head: 0.15, re: [0.2, 1.18, 0.24], rw: [0.15, 1.22, 0.47], open: 1},
  headHold: {...POSES.stand, head: -0.35, le: [-0.34, 1.42, 0.1], lw: [-0.14, 1.62, 0.04], re: [0.34, 1.42, 0.1], rw: [0.14, 1.62, 0.04], open: 1},
};
const ColdLights: React.FC = () => (
  <>
    <hemisphereLight args={['#5A6AA8', '#141428', 1.3]} />
    <directionalLight position={[-2, 4, -3]} intensity={2.4} color="#9DB4FF" />
    <directionalLight position={[2.5, 2, 3]} intensity={1.3} color="#8E9FE0" />
    <pointLight position={[0.6, 1.6, 1.2]} intensity={1.2} color="#FFD8A8" distance={4} />
  </>
);
const EXTRA: Shot[] = [
  /* A3 — Farhan bows before a giant glowing phone */
  {
    from: 5.4,
    to: 9.7,
    env: 'roomNight',
    exp: 1.2,
    bg: '#07081A',
    fog: 0.05,
    bloom: 0.75,
    cam: camPath([
      [5.4, [1.9, 1.9, 3.4], [0, 0.95, -0.55], 40],
      [9.7, [1.4, 1.6, 2.9], [0, 0.95, -0.55], 40],
    ]),
    three: (t) => (
      <>
        <hemisphereLight args={['#2A2A60', '#05050C', 0.6]} />
        <directionalLight position={[2, 3, 3]} intensity={0.5} color="#8890FF" />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#14142A" roughness={0.4} metalness={0.2} />
        </mesh>
        <GiantPhone t={t} p={[0, 0, -1.25]} h={2.2} />
        <Sejadah p={[0, 0, 0.05]} ry={Math.PI} />
        <Person who="imran" j={posePath(t, [[5.4, 'kneel'], [6.6, 'sujud']], 0.9)} p={[0, 0, 0.45]} ry={Math.PI} t={t} expr="sad" />
        <Motes t={t} n={90} c="#A9A0FF" box={[3, 2.4, 2]} at={[0, 1.2, -0.4]} size={0.01} />
      </>
    ),
  },
  /* B1 — empty mosque veranda at night, lantern swaying (Sahih Muslim 82) */
  {
    from: 9.7,
    to: 14.4,
    env: 'roomNight',
    bg: '#0A1024',
    fog: 0.035,
    bloom: 0.55,
    cam: camPath([
      [9.7, [0.4, 1.4, 5.2], [0, 1.0, 0], 34],
      [14.4, [0.1, 1.2, 3.6], [0, 0.9, 0], 32],
    ]),
    three: (t) => (
      <>
        <CandleLights />
        <NightSky />
        <Palms z={-6} xs={[-4, -2.6, 2.4, 4.2]} />
        <Anjung t={t} />
        <Candle t={t} p={[0, 0.0, 0.1]} s={1.3} />
      </>
    ),
  },
  /* B2 — candle close-up under the hadith card */
  {
    from: 14.4,
    to: 19.3,
    env: 'roomNight',
    bg: '#120A08',
    fog: 0.02,
    bloom: 0.7,
    cam: camPath([
      [14.4, [0.0, 0.45, 1.5], [0, 0.25, 0], 30],
      [19.3, [0.25, 0.4, 1.2], [0, 0.25, 0], 30],
    ]),
    three: (t) => (
      <>
        <hemisphereLight args={['#5A3A30', '#120A08', 0.35]} />
        <Anjung t={t} />
        <Candle t={t} p={[0, 0.0, 0.1]} s={1.6} />
        <Motes t={t} n={60} c="#FFC070" box={[1.6, 1.2, 1]} at={[0, 0.4, 0]} size={0.008} />
      </>
    ),
  },
  /* C1 — Farhan teeters on a dark cliff edge; Tok Deris strides in */
  {
    from: 19.3,
    to: 22.6,
    env: 'roomNight',
    exp: 1.25,
    bg: '#0A0C1A',
    fog: 0.07,
    bloom: 0.5,
    flash: true,
    cam: camPath([
      [19.3, [6.4, 1.7, 0.9], [0, 0.95, 0.5], 38],
      [22.6, [5.6, 1.6, 0.8], [0, 1.0, 0.45], 36],
    ]),
    three: (t) => {
      const sway = Math.sin(t * 4) * 0.25 + 0.75;
      const k = lin(t, 21.2, 22.3);
      return (
        <>
          <ColdLights />
          <NightSky />
          <Cliff t={t} />
          <Person who="imran" j={mixPose(mixPose(POSES.stand, P2.teeter, sway), P2.grabbed, ease(k))} p={[0, 0, -0.1 + ease(k) * 0.1]} t={t} expr="worried" talk={talking('F', t)} />
          <Person who="tok" j={mixPose(POSES.stand, P2.tokReach, ease(lin(t, 20.4, 21.4)))} p={[0, 0, 2.4 - ease(lin(t, 19.3, 21.3)) * 1.55]} ry={Math.PI} t={t} expr="calm" />
        </>
      );
    },
  },
  /* C2 — hands locked, Farhan pleads */
  {
    from: 22.6,
    to: 26.0,
    env: 'roomNight',
    exp: 1.25,
    bg: '#0A0C1A',
    fog: 0.06,
    bloom: 0.5,
    cam: camPath([
      [22.6, [3.3, 1.45, 0.75], [0, 1.2, 0.42], 32],
      [26.0, [3.0, 1.42, 0.6], [0, 1.22, 0.42], 30],
    ]),
    three: (t) => (
      <>
        <ColdLights />
        <NightSky />
        <Cliff t={t} />
        <Person who="imran" j={P2.grabbed} p={[0, 0, 0]} t={t} expr="worried" talk={talking('F', t)} look={[0, -0.1]} />
        <Person who="tok" j={P2.tokReach} p={[0, 0, 0.85]} ry={Math.PI} t={t} expr="calm" />
      </>
    ),
  },
  /* E1 — shelf of rolled sejadah tagged 2015–2026; Farhan overwhelmed */
  {
    from: 38.7,
    to: 41.6,
    env: 'roomNight',
    exp: 1.2,
    bg: '#120C0A',
    fog: 0.03,
    bloom: 0.4,
    cam: camPath([
      [38.7, [0.3, 1.0, 4.4], [0, 1.2, 0], 34],
      [41.6, [0.2, 1.3, 3.9], [0, 1.45, -0.4], 34],
    ]),
    three: (t) => (
      <>
        <hemisphereLight args={['#6A5040', '#140C08', 0.9]} />
        <directionalLight position={[1.5, 3, 3]} intensity={1.6} color="#FFD2A0" castShadow />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[12, 12]} />
          <meshStandardMaterial color="#2A1A12" roughness={0.9} />
        </mesh>
        <SejadahRack t={t} p={[0, 0, -0.9]} />
        <Person who="imran" j={mixPose(POSES.stand, P2.headHold, ease(lin(t, 39.2, 40.2)))} p={[0.05, 0, 0.55]} ry={Math.PI} t={t} expr="worried" />
      </>
    ),
  },
  /* E2 — slow pan across the year tags */
  {
    from: 41.6,
    to: 44.6,
    env: 'roomNight',
    exp: 1.2,
    bg: '#120C0A',
    fog: 0.02,
    bloom: 0.35,
    cam: camPath([
      [41.6, [-0.8, 1.85, 1.0], [-0.4, 1.6, -0.9], 30],
      [44.6, [0.8, 1.1, 1.0], [0.4, 0.9, -0.9], 30],
    ]),
    three: (t) => (
      <>
        <hemisphereLight args={['#6A5040', '#140C08', 0.9]} />
        <directionalLight position={[1.5, 3, 3]} intensity={1.6} color="#FFD2A0" />
        <SejadahRack t={t} p={[0, 0, -0.9]} />
      </>
    ),
  },
];

// shot order for #2: [real from, real to, shot]
const ex = (i: number) => EXTRA[i];
type Scene2 = React.FC<S2.SP>;
const bookShot = (from: number, to: number, cam: Shot['cam'], body: (t: number) => React.ReactNode, bloom = 0.28): Shot => ({
  from,
  to,
  env: 'warm',
  bg: '#3A2616',
  fog: 0.02,
  bloom,
  cam,
  three: (t) => (
    <>
      <BookLights />
      <BookRoom t={t} />
      {body(t)}
    </>
  ),
});
const T_FLIP = 55.5;
const BV: Shot[] = [
  bookShot(42.4, 46.0, camPath([[42.4, [0.5, 0.5, 2.1], [0, 0.26, 0], 30], [46.0, [0.15, 0.38, 1.6], [0, 0.26, 0], 30]]), () => <ClosedBook which={BK} backCol="#2F7D3A" h={0.5} p={[0, 0, 0]} rot={[-0.06, 0, 0]} />),
  bookShot(46.0, 50.0, camPath([[46.0, [-0.55, 0.32, 1.35], [0, 0.27, 0], 30], [50.0, [-0.3, 0.3, 1.2], [0, 0.27, 0], 30]]), () => <ClosedBook which={BK} backCol="#2F7D3A" h={0.5} p={[0, 0, 0]} rot={[-0.06, 0.2, 0]} />),
  bookShot(50.0, 55.2, camPath([[50.0, [-0.2, 1.05, 0.85], [-0.17, 0.3, -0.02], 34], [55.2, [0.2, 1.05, 0.85], [0.17, 0.3, -0.02], 34]]), () => (
    <group position={[0, 0.31, 0]}>
      <RehalUnder w={0.72} tilt={0.55} />
      <OpenBook spread="solatv2/b_s1.jpg" w={0.72} tilt={0.55} />
    </group>
  ), 0.25),
  bookShot(55.2, 58.2, camPath([[55.2, [0.0, 1.25, 1.15], [0, 0.3, -0.02], 34], [58.2, [0.15, 1.05, 0.9], [0.12, 0.3, -0.02], 34]]), (t) => (
    <group position={[0, 0.31, 0]}>
      <RehalUnder w={0.72} tilt={0.55} />
      <OpenBook spread="solatv2/b_s1.jpg" next="solatv2/b_s2.jpg" turn={lin(t, T_FLIP, T_FLIP + 0.8)} w={0.72} tilt={0.55} />
    </group>
  ), 0.25),
  bookShot(58.2, 60.3, camPath([[58.2, [-0.35, 0.3, 1.7], [0, 0.22, 0], 30], [60.3, [-0.2, 0.28, 1.5], [0, 0.22, 0], 30]]), () => <ClosedBook which={BK} backCol="#2F7D3A" h={0.5} p={[0, 0, 0]} rot={[-0.06, 0.1, 0]} />),
  bookShot(65.4, 999, camPath([[65.4, [0.0, 0.5, 2.2], [0.0, 0.26, 0], 32], [71.1, [0.0, 0.45, 1.85], [0.0, 0.26, 0], 32]]), () => (
    <>
      <ClosedBook which={BK} backCol="#2F7D3A" h={0.5} p={[0, 0, 0]} rot={[-0.07, -0.1, 0]} />
    </>
  ), 0.3),
];
const fix = (C: React.FC<S2.SP>, extra: Partial<S2.SP> = {}): Scene2 => (p) => <C {...p} {...extra} />;
const PLAN: [number, number, Shot | Scene2][] = [
  [0, 3.0, ((p) => <V.V0Hook {...p} crack={2.45} />) as Scene2],
  [3.0, 4.8, V.V1Wudu],
  [4.8, 9.5, ((p) => <V.V2Cards {...p} cues={[2.74, 3.38, 3.92]} />) as Scene2],
  [9.5, 13.5, V.V3Kolah],
  [13.5, 17.2, V.V4Kitab],
  [17.2, 21.2, V.V5Steps],
  [21.2, 26.0, V.V6Aiman],
  [26.0, 31.0, S2.S9Tok],
  [31.0, 36.5, ((p) => <V.V5Steps {...p} calm />) as Scene2],
  [36.5, 42.4, V.V9Doors],
  [42.4, 46.0, BV[0]],
  [46.0, 50.0, BV[1]],
  [
    50.0,
    55.2,
    ((p) => (
      <V.PageZoom
        {...p}
        img="solatv2/p1.jpg"
        keys={[[0, 527, 745, 0.72], [0.9, 527, 700, 0.8], [2.0, 527, 1140, 1.16], [5.2, 527, 1140, 1.24]]}
        hls={[
          {at: 0.5, x0: 335, y0: 322, x1: 608, y1: 366},
          {at: 2.5, x0: 118, y0: 1068, x1: 315, y1: 1215, dur: 0.3},
          {at: 3.45, x0: 326, y0: 1068, x1: 523, y1: 1215, dur: 0.3},
          {at: 4.0, x0: 535, y0: 1068, x1: 732, y1: 1215, dur: 0.3},
          {at: 4.5, x0: 744, y0: 1068, x1: 940, y1: 1215, dur: 0.3},
        ]}
      />
    )) as Scene2,
  ],
  [
    55.2,
    57.0,
    ((p) => (
      <V.PageZoom
        {...p}
        img="solatv2/p3.jpg"
        keys={[[0, 527, 600, 0.95], [0.6, 690, 556, 1.6], [1.8, 700, 560, 1.7]]}
        hls={[{at: 0.75, x0: 520, y0: 535, x1: 935, y1: 558, dur: 0.4}]}
        tag={{at: 1.05, x: 760, y: 640, text: '≈ 270 LITER'}}
      />
    )) as Scene2,
  ],
  [
    57.0,
    58.2,
    ((p) => (
      <V.PageZoom
        {...p}
        img="solatv2/p7.jpg"
        keys={[[0, 527, 360, 1.02], [1.2, 527, 330, 1.14]]}
        hls={[
          {at: 0.3, x0: 112, y0: 172, x1: 940, y1: 265, dur: 0.25},
          {at: 0.55, x0: 112, y0: 278, x1: 940, y1: 372, dur: 0.25},
          {at: 0.8, x0: 112, y0: 388, x1: 940, y1: 508, dur: 0.25},
        ]}
      />
    )) as Scene2,
  ],
  [58.2, 60.3, BV[4]],
  [60.3, 63.0, fix(S2.S12Relief, {hood: V.AIMAN, neat: true})],
  [63.0, 65.4, fix(S2.S13Unroll, {hood: V.AIMAN})],
  [65.4, 999, BV[5]],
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
const Hadith: React.FC<{t: number}> = ({t}) => (
  <At x={540} y={560}>
    <Pop at={wt(1, 'antara')} until={19.3} t={t}>
      <div style={{width: 860, background: 'rgba(24,14,8,0.82)', border: '3px solid #C99A3A', borderRadius: 24, padding: '34px 40px', boxShadow: '0 16px 40px rgba(0,0,0,0.55)', textAlign: 'center'}}>
        <div style={{fontFamily: SERIF, fontSize: 50, color: '#FFE2A8', lineHeight: 1.25}}>“Antara seseorang dengan syirik dan kufur ialah meninggalkan solat.”</div>
        <div style={{marginTop: 18, fontFamily: SANS, fontWeight: 800, fontSize: 26, color: AMBER, letterSpacing: 3}}>HADIS JABIR · RIWAYAT MUSLIM (82)</div>
      </div>
    </Pop>
  </At>
);
const UI: React.FC<{t: number; c: Cam}> = ({t}) => (
  <>
    <At x={540} y={230}>
      <Pop at={0.3} until={9.5} t={t}>
        <Pill text="PENDAPAT SEBAHAGIAN ULAMA" />
      </Pop>
    </At>
    <At x={540} y={330}>
      <Pop at={wt(0, 'sah')} until={4.8} t={t}>
        <Title text="WUDUK TAK SAH?" size={70} />
      </Pop>
    </At>
    <At x={540} y={330}>
      <Pop at={wt(1, 'kunci')} until={17.2} t={t}>
        <Title text="WUDUK = KUNCI SOLAT" size={64} />
      </Pop>
    </At>
    <At x={540} y={330}>
      <Pop at={wt(3, 'ilmu')} until={36.5} t={t}>
        <Title text="ILMU HILANGKAN WAS-WAS" size={60} />
      </Pop>
    </At>
    <At x={540} y={300}>
      <Pop at={wt(4, 'segan')} until={42.4} t={t}>
        <Title text="SEGAN NAK SEMAK BALIK?" size={60} />
      </Pop>
    </At>
    {/* book */}
    <At x={540} y={230}>
      <Pop at={wt(5, 'sempurnakan')} until={wt(5, 'best') - 0.05} t={t}>
        <Pill ms="VOL. 2" text="Ustaz Fakhri Ajmal" />
      </Pop>
    </At>
    <At x={540} y={230}>
      <Pop at={wt(5, 'best')} until={50.0} t={t}>
        <Pill ms="BEST SELLER" text="700,000 naskhah Vol. 1 terjual" />
      </Pop>
    </At>
    <At x={540} y={230}>
      <Pop at={50.0} until={wt(5, 'wuduk') - 0.05} t={t}>
        <Pill ms="M/S 1" text="Bersuci · Hadas · Najis" />
      </Pop>
    </At>
    <At x={540} y={230}>
      <Pop at={wt(5, 'wuduk')} until={55.2} t={t}>
        <Pill ms="4 KOMPONEN" text="Bersuci · Wuduk · Mandi · Tayammum" />
      </Pop>
    </At>
    <At x={540} y={230}>
      <Pop at={55.2} until={57.0} t={t}>
        <Pill ms="M/S 3" text="Ukuran 2 Qullah · Sifat Air" />
      </Pop>
    </At>
    <At x={540} y={230}>
      <Pop at={57.0} until={58.2} t={t}>
        <Pill ms="M/S 7" text="Contoh Air Mutlak" />
      </Pop>
    </At>
    <At x={540} y={230}>
      <Pop at={58.2} until={60.3} t={t}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
          <Pill ms="BONUS" text="Video Bacaan Tepat Al-Fatihah" />
          <Pill ms="BONUS" text="Cara Mengetahui Masuk Waktu Solat" />
        </div>
      </Pop>
    </At>
    {/* closing */}
    <At x={540} y={300}>
      <Pop at={wt(6, 'sempurnakan')} until={65.4} t={t}>
        <Title text="SEMPURNAKAN SOLAT HARI NI" size={60} />
      </Pop>
    </At>
    <At x={800} y={480}>
      <Pop at={65.6} t={t}>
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
const KEY = /^(was-was|wuduk|sah|air|hadas|najis|kunci|tenang|takbir|yakin|ilmu|semak|segan|bersuci|tayammum|qullah|mutlak|700|bonus|al-fatihah|sempurnakan|beg|kuning)/i;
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

export const SolatV2Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  NOW = t;
  let si = PLAN.findIndex(([a, b]) => t >= a && t < b);
  if (si < 0) si = PLAN.length - 1;
  const [nf, nt, entry] = PLAN[si];
  const is2d = typeof entry === 'function';
  const shot = (is2d ? SHOTS[10] : entry) as Shot;
  const Scene = (is2d ? entry : null) as Scene2 | null;
  const span = (nt > 900 ? KITSOLAT_S + 0.5 : nt) - nf;
  const ot = shot.to > 900 ? shot.from + 5.7 : shot.to;
  const tS = shot.from + ((t - nf) / span) * (ot - shot.from);
  const cam = shot.cam(tS);
  const texOk = useTexReady([...KS_FILES, ...SV_FILES]);
  const since = t - nf;
  // golden glow wipe into the book world, soft dip between shots
  const glow = Math.max(0, 1 - Math.abs(t - 42.4) / 0.4);
  const dip = Math.max(0, 1 - since / 0.18) * 0.5;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {Scene && <Scene t={t - nf} d={nt - nf} talkF={talking('F', t)} talkT={talking('T', t)} />}
      {!Scene && texOk && (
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
      <Audio src={staticFile('solatv2/audio.mp3')} />
    </AbsoluteFill>
  );
};
