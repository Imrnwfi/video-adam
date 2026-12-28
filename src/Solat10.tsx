// Style 10 — Clay Science & Fiqh Explainer: "Kencing berdiri" → Buku Sempurnakan Solat Vol. 2.
// Our own clay character Haziq (kopiah, baju Melayu, kain pelikat) in a Malaysian tiled bathroom with
// palm-leaf gobo light; clean toilet cutaways with measurements; blue-water test lab; night graves
// citation; the real book cover on a desk. Figures/citation exactly as the user's script says.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {camPath, Cam, Env, Key, makeCam, Post, W, H} from './s5/world5';
import {Haziq, HExpr, HPose, RBox, clay} from './c10/clay';
import {useTexReady, Bathroom, BathLights, Book3D, Crown, Desk, DeskLights, Lab, LabLights, Motes, NightGraves, NightLights, Splash, Stream, Toilet, WATER_Y, ZincHail} from './c10/sets10';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';
import captions from './captions-solat10.json';

export const SOLAT10_S = 68.3;
type Word = {text: string; start: number; end: number; seg: number; who: string};
const words = captions as Word[];
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (k: number) => Easing.inOut(Easing.cubic)(k);
const haziqTalk = (t: number) => words.some((w) => w.who === 'H' && t >= w.start && t < w.end - 0.03);
const GOLD = '#F2C14E';
const SERIF = '"DM Serif Display", serif';

/* ---------- renderer setup ---------- */
const Setup: React.FC<{bg: string; fog?: number}> = ({bg, fog = 0.06}) => {
  const {gl, scene} = useThree();
  React.useMemo(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.VSMShadowMap;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
  }, [gl]);
  gl.toneMappingExposure = 1.0;
  scene.background = new THREE.Color(bg);
  scene.fog = new THREE.FogExp2(bg, fog);
  return null;
};
const toScreen = (c: Cam, p: [number, number, number]) => {
  const cam = makeCam(c);
  const q = new THREE.Vector3(...p).project(cam);
  return {x: ((q.x + 1) / 2) * W, y: ((1 - q.y) / 2) * H};
};

/* ---------- 2D overlay pieces ---------- */
const Pop: React.FC<{at: number; until?: number; children: React.ReactNode}> = ({at, until = 999, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  if (t < at || t >= until) return null;
  const k = Easing.out(Easing.back(2))(lin(t, at, at + 0.25));
  return <div style={{transform: `scale(${0.4 + 0.6 * k})`, opacity: Math.min(1, k * 2), transformOrigin: '50% 50%'}}>{children}</div>;
};
const Tag: React.FC<{text: string; gold?: boolean; size?: number; dark?: boolean}> = ({text, gold, size = 50, dark = true}) => (
  <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: size, letterSpacing: 1, color: gold ? '#2A1E0A' : dark ? '#FFFFFF' : '#1B2A33', background: gold ? GOLD : dark ? 'rgba(14,28,34,0.82)' : '#FFFFFF', padding: '12px 28px', borderRadius: 18, boxShadow: '0 10px 24px rgba(0,0,0,0.35)', border: gold ? 'none' : `3px solid ${GOLD}`, whiteSpace: 'nowrap'}}>{text}</div>
);
const At: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)'}}>{children}</div>;
const Row: React.FC<{y: number; children: React.ReactNode}> = ({y, children}) => <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 18, flexWrap: 'wrap', padding: '0 40px'}}>{children}</div>;
const Count: React.FC<{t: number; a: number; b: number; to: number; dec?: number; suffix?: string; prefix?: string; size?: number; color?: string}> = ({t, a, b, to, dec = 0, suffix = '', prefix = '', size = 120, color = '#FFFFFF'}) => {
  if (t < a) return null;
  const v = to * Easing.out(Easing.cubic)(lin(t, a, b));
  const s = dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US');
  return <div style={{fontFamily: SERIF, fontSize: size, color, lineHeight: 1, textShadow: '0 6px 22px rgba(0,0,0,0.55)', whiteSpace: 'nowrap'}}>{prefix + s + suffix}</div>;
};
const Bubble: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'relative', background: '#FFFFFF', color: '#1B2A33', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 54, padding: '22px 34px', borderRadius: 40, boxShadow: '0 12px 30px rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>
    {text}
    <div style={{position: 'absolute', left: 80, bottom: -26, width: 0, height: 0, borderLeft: '22px solid transparent', borderRight: '22px solid transparent', borderTop: '30px solid #FFFFFF'}} />
  </div>
);
// dimension line drawn in screen space between two projected 3D points
const Dim: React.FC<{c: Cam; a: [number, number, number]; b: [number, number, number]; k: number; label?: string; side?: number}> = ({c, a, b, k, label, side = 1}) => {
  const A = toScreen(c, a);
  const B = toScreen(c, b);
  const Bk = {x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k};
  const off = 70 * side;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <g stroke={GOLD} strokeWidth={6} strokeLinecap="round" fill="none" opacity={k > 0 ? 1 : 0}>
        <path d={`M${A.x + off - 24} ${A.y} L${A.x + off + 24} ${A.y}`} />
        <path d={`M${A.x + off} ${A.y} L${Bk.x + off} ${Bk.y}`} strokeDasharray="2 0" />
        {k >= 1 && <path d={`M${B.x + off - 24} ${B.y} L${B.x + off + 24} ${B.y}`} />}
      </g>
      {label && k >= 1 && (
        <text x={(A.x + B.x) / 2 + off + 30 * side} y={(A.y + B.y) / 2 + 18} textAnchor={side > 0 ? 'start' : 'end'} fontFamily="DM Serif Display" fontSize={84} fill="#FFFFFF" stroke="rgba(0,0,0,0.45)" strokeWidth={8} paintOrder="stroke">
          {label}
        </text>
      )}
    </svg>
  );
};
// the stakes card (our own note card, not a page of the book)
const NoteCard: React.FC<{t: number}> = ({t}) => {
  const h1 = Easing.out(Easing.cubic)(lin(t, 10.7, 11.2));
  const h2 = Easing.out(Easing.cubic)(lin(t, 11.86, 12.4));
  const Line = ({children, h}: {children: React.ReactNode; h: number}) => (
    <span style={{position: 'relative', display: 'inline-block'}}>
      <span style={{position: 'absolute', left: -8, right: `${(1 - h) * 100}%`, top: '18%', bottom: '4%', background: 'rgba(255,221,60,0.85)', borderRadius: 6, zIndex: 0}} />
      <span style={{position: 'relative'}}>{children}</span>
    </span>
  );
  return (
    <div style={{width: 860, background: '#F7F1E3', borderRadius: 18, padding: '56px 60px', boxShadow: '0 30px 60px rgba(0,0,0,0.5)', transform: 'rotate(-2deg)', fontFamily: SERIF, color: '#2B241A', backgroundImage: 'repeating-linear-gradient(0deg, transparent 0 68px, rgba(120,100,70,0.18) 68px 70px)'}}>
      <div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 30, letterSpacing: 4, color: '#8A7048', marginBottom: 20}}>HUKUM PERCIKAN</div>
      <div style={{fontSize: 64, lineHeight: 1.35}}>
        Percikan air kencing dikira <Line h={h1}>najis</Line>.
      </div>
      <div style={{fontSize: 64, lineHeight: 1.35, marginTop: 10}}>
        Kalau kena, boleh buat <Line h={h2}>solat tak sah</Line>.
      </div>
    </div>
  );
};

/* ---------- floor puddle droplets (grow with k) ---------- */
const FloorDrops: React.FC<{k: number; c?: [number, number]; r?: number; blue?: boolean; n?: number}> = ({k, c = [0, 0], r = 0.55, blue, n = 160}) => {
  const m = React.useMemo(() => new THREE.MeshPhysicalMaterial({color: blue ? '#2F7BFF' : '#E8D36A', roughness: 0.05, transparent: true, opacity: 0.8, clearcoat: 1}), [blue]);
  const N = Math.round(n * k);
  return (
    <group>
      {Array.from({length: N}, (_, i) => {
        const a = Math.sin(i * 12.9898) * 43758.5;
        const u = a - Math.floor(a);
        const b = Math.sin(i * 78.233) * 43758.5;
        const v = b - Math.floor(b);
        const rr = 0.27 + v * r;
        return (
          <mesh key={i} position={[c[0] + Math.cos(u * 6.283) * rr, 0.003, c[1] + Math.sin(u * 6.283) * rr]} scale={[1, 0.25, 1]} material={m}>
            <sphereGeometry args={[0.008 + v * 0.01, 8, 6]} />
          </mesh>
        );
      })}
    </group>
  );
};
const KainSpots: React.FC<{k: number; p: [number, number, number]}> = ({k, p}) => {
  const m = React.useMemo(() => new THREE.MeshPhysicalMaterial({color: '#E8D36A', roughness: 0.05, transparent: true, opacity: 0.9, clearcoat: 1}), []);
  const N = Math.round(40 * k);
  return (
    <group position={p}>
      {Array.from({length: N}, (_, i) => {
        const a = Math.PI + (((Math.sin(i * 3.7) * 43758.5) % 1) - 0.5) * 1.6;
        const y = 0.04 + (((Math.sin(i * 9.1) * 1000) % 1) + 1) % 1 * 0.22;
        const r = 0.25 - y * 0.1 + 0.004;
        return (
          <mesh key={i} position={[Math.sin(a) * r, y, Math.cos(a) * r]} material={m}>
            <sphereGeometry args={[0.006, 6, 5]} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ---------- shots ---------- */
type Shot = {from: number; to: number; env: Env; mul?: number; bg: string; fog?: number; cam: (t: number) => Cam; three: (t: number, c: Cam) => React.ReactNode; ui?: (t: number, c: Cam) => React.ReactNode; whip?: boolean};
const STAND: [number, number, number] = [0, 0, 0.55];
const STREAM_FROM: [number, number, number] = [0, 0.62, 0.3];
const STREAM_TO: [number, number, number] = [0, WATER_Y, 0.04];
const SIDE_STREAM_FROM: [number, number, number] = [-0.02, 0.62, 0.3];
const SIDE_STREAM_TO: [number, number, number] = [-0.02, WATER_Y, 0.04];

const SHOTS: Shot[] = [
  /* HOOK — standing at the toilet (seen from behind), droplets everywhere, 2,300 counter */
  {
    from: 0,
    to: 5.48,
    mul: 1.9,
    env: 'room',
    bg: '#E8D7BE',
    cam: camPath([
      [0, [-1.15, 1.0, 1.75], [0, 0.42, 0.1], 34],
      [5.48, [-0.85, 0.78, 1.35], [0, 0.32, 0.15], 34],
    ]),
    three: (t) => (
      <>
        <BathLights />
        <Bathroom />
        <Toilet />
        <Haziq p={STAND} ry={Math.PI} pose="standToilet" t={t} />
        <Stream t={t} from={STREAM_FROM} to={STREAM_TO} on={t > 0.2 ? 1 : 0} />
        <Splash t={t} at={[0, WATER_Y + 0.02, 0.04]} amount={0.3 + 0.7 * lin(t, 1, 4)} />
        <FloorDrops k={lin(t, 0.6, 5.2)} />
        <Motes t={t} />
      </>
    ),
    ui: (t) => (
      <>
        <Row y={300}>
          <Pop at={1.12}>
            <Tag text="UJIAN DI JEPUN" />
          </Pop>
        </Row>
        <At x={540} y={560}>
          <Count t={t} a={2.5} b={3.9} to={2300} prefix="> " size={170} color={GOLD} />
        </At>
        <Row y={660}>
          <Pop at={3.94}>
            <Tag text="TITIS SEHARI" gold />
          </Pop>
        </Row>
      </>
    ),
  },
  /* macro on the kain pelikat hem — tiny droplets land */
  {
    from: 5.48,
    to: 7.88,
    mul: 1.0,
    env: 'room',
    bg: '#E8D7BE',
    cam: camPath([
      [5.48, [1.25, 0.5, 0.75], [0.0, 0.24, 0.35], 30],
      [7.88, [1.05, 0.42, 0.68], [0.0, 0.2, 0.38], 27],
    ]),
    three: (t) => (
      <>
        <BathLights />
        <Bathroom />
        <Toilet />
        <Haziq p={STAND} ry={Math.PI} pose="standToilet" t={t} />
        <Stream t={t} from={STREAM_FROM} to={STREAM_TO} />
        <Splash t={t} at={[0, WATER_Y + 0.02, 0.04]} amount={1} spread={0.9} />
        <KainSpots k={lin(t, 5.6, 7.6)} p={STAND} />
        <FloorDrops k={1} />
      </>
    ),
    ui: () => (
      <Row y={320}>
        <Pop at={7.08}>
          <Tag text="HALUS SANGAT..." />
        </Pop>
      </Row>
    ),
  },
  /* "Eh? Tak rasa apa pun!" — Haziq turns to camera */
  {
    from: 7.88,
    to: 9.1,
    mul: 1.6,
    env: 'room',
    bg: '#E8D7BE',
    cam: camPath([
      [7.88, [-0.75, 1.02, 1.55], [0, 0.95, 0.55], 30],
      [9.1, [-0.7, 1.0, 1.45], [0, 0.97, 0.55], 28],
    ]),
    three: (t) => (
      <>
        <BathLights />
        <Bathroom />
        <Toilet />
        <Haziq p={STAND} ry={Math.PI - 2.3 * ease(lin(t, 7.88, 8.2))} pose="shrug" expr="confused" t={t} talk={haziqTalk(t)} />
        <Motes t={t} />
      </>
    ),
    ui: () => (
      <Row y={330}>
        <Pop at={7.9}>
          <Bubble text="Eh? Tak rasa apa pun!" />
        </Pop>
      </Row>
    ),
  },
  /* stakes — our note card with yellow highlighter over a dimmed bathroom */
  {
    from: 9.1,
    to: 12.7,
    mul: 1.8,
    env: 'roomNight',
    bg: '#3A2E26',
    cam: camPath([
      [9.1, [-1.6, 1.2, 2.1], [0, 0.5, 0], 36],
      [12.7, [-1.4, 1.1, 1.9], [0, 0.5, 0], 36],
    ]),
    three: (t) => (
      <>
        <BathLights />
        <Bathroom />
        <Toilet />
        <Haziq p={STAND} ry={Math.PI} pose="standToilet" t={t} />
      </>
    ),
    ui: (t) => (
      <>
        <AbsoluteFill style={{background: 'rgba(10,16,20,0.55)'}} />
        <At x={540} y={820}>
          <Pop at={9.15}>
            <NoteCard t={t} />
          </Pop>
        </At>
        <Row y={300}>
          <Pop at={9.66}>
            <Tag text="DALAM ISLAM" gold />
          </Pop>
        </Row>
      </>
    ),
  },
  /* WHY? — clean cutaway, side view */
  {
    from: 12.7,
    to: 19.44,
    mul: 1.9,
    env: 'toilet',
    bg: '#DDE7EA',
    whip: true,
    cam: camPath([
      [12.7, [-2.4, 0.75, 0.25], [0, 0.55, 0.25], 30],
      [14.0, [-2.1, 0.62, 0.2], [0, 0.45, 0.18], 28],
      [19.44, [-1.85, 0.5, 0.15], [0, 0.42, 0.15], 26],
    ]),
    three: (t) => (
      <>
        <BathLights />
        <Bathroom />
        <Toilet cut />
        <Haziq p={STAND} ry={Math.PI} pose="standToilet" t={t} />
        <Stream t={t} from={SIDE_STREAM_FROM} to={SIDE_STREAM_TO} breakAt={0.4} />
        <Splash t={t} at={[0, WATER_Y + 0.02, 0.04]} amount={t > 16.8 ? 1 : 0.4} power={t > 16.8 ? 1.15 : 0.8} />
      </>
    ),
    ui: (t, c) => (
      <>
        <Row y={300}>
          <Pop at={12.7} until={14.02}>
            <Tag text="KENAPA SENANG MEMERCIK?" />
          </Pop>
          <Pop at={14.02}>
            <Tag text="1. SEBAB TINGGI" gold />
          </Pop>
        </Row>
        <Dim c={c} a={SIDE_STREAM_FROM} b={SIDE_STREAM_TO} k={lin(t, 15.42, 15.9)} label="60 cm" side={-1} />
        <At x={540} y={1150}>
          <Count t={t} a={17.74} b={18.6} to={3.5} dec={1} suffix=" m/s" size={150} color={GOLD} />
        </At>
      </>
    ),
  },
  /* RULE 2 — stream breaks into drops after 15 cm */
  {
    from: 19.44,
    to: 22.8,
    mul: 1.45,
    env: 'toilet',
    bg: '#DDE7EA',
    cam: camPath([
      [19.44, [-1.05, 0.5, 0.2], [0, 0.44, 0.18], 26],
      [22.8, [-0.9, 0.46, 0.17], [0, 0.42, 0.16], 24],
    ]),
    three: (t) => (
      <>
        <BathLights />
        <Bathroom />
        <Toilet cut />
        <Haziq p={STAND} ry={Math.PI} pose="standToilet" t={t} />
        <Stream t={t} from={SIDE_STREAM_FROM} to={SIDE_STREAM_TO} breakAt={0.4} speed={0.8} />
      </>
    ),
    ui: (t, c) => (
      <>
        <Row y={300}>
          <Pop at={19.44}>
            <Tag text="2. ALIRAN PUTUS JADI TITIS" gold />
          </Pop>
        </Row>
        <Dim c={c} a={SIDE_STREAM_FROM} b={[-0.02, 0.62 - 0.38 * 0.4, 0.3 - 0.26 * 0.4]} k={lin(t, 20.16, 20.6)} label="15 cm" side={-1} />
      </>
    ),
  },
  /* insert: hail on a zinc roof */
  {
    from: 22.8,
    to: 24.3,
    mul: 1.3,
    env: 'day',
    bg: '#9FB8C8',
    fog: 0.03,
    whip: true,
    cam: camPath([
      [22.8, [0, 1.1, 1.6], [0, 0.1, 0], 34],
      [24.3, [0.2, 0.9, 1.35], [0, 0.1, 0], 32],
    ]),
    three: (t) => (
      <>
        <hemisphereLight args={['#DCEBFF', '#6A7480', 1.1]} />
        <directionalLight position={[2, 4, 2]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} />
        <ZincHail t={t} />
      </>
    ),
    ui: () => (
      <Row y={300}>
        <Pop at={22.85}>
          <Tag text="MACAM HUJAN BATU ATAS ZINK!" />
        </Pop>
      </Row>
    ),
  },
  /* slow-mo crown splash macro */
  {
    from: 24.3,
    to: 27.42,
    mul: 1.7,
    env: 'ice',
    bg: '#CFE4EC',
    fog: 0.05,
    cam: camPath([
      [24.3, [0, 0.32, 0.9], [0, 0.1, 0], 30],
      [27.42, [0.1, 0.24, 0.72], [0, 0.12, 0], 28],
    ]),
    three: (t) => (
      <>
        <hemisphereLight args={['#FFFFFF', '#8FB4C4', 1.2]} />
        <directionalLight position={[-1, 2, 1.5]} intensity={2} />
        <Crown k={lin(t, 24.3, 27.2)} />
      </>
    ),
    ui: () => (
      <>
        <Row y={300}>
          <Pop at={24.6}>
            <Tag text="TITIS TEBUK AIR" />
          </Pop>
        </Row>
        <Row y={420}>
          <Pop at={25.86}>
            <Tag text="JADI MAHKOTA" gold />
          </Pop>
        </Row>
        <Row y={1150}>
          <Pop at={26.42}>
            <Tag text="TERBANG BALIK KE KAIN" />
          </Pop>
        </Row>
      </>
    ),
  },
  /* blue-water test lab: worst spot (back) vs best spot */
  {
    from: 27.42,
    to: 34.36,
    mul: 1.6,
    env: 'med',
    bg: '#E6F0F6',
    whip: true,
    cam: camPath([
      [27.42, [1.3, 1.25, 1.45], [0, 0.25, 0.1], 34],
      [34.36, [1.0, 1.05, 1.2], [0, 0.25, 0.1], 32],
    ]),
    three: (t) => {
      const best = t >= 32.08;
      const rig: [number, number] = best ? [0, 0.55] : [0, 0.62];
      return (
        <>
          <LabLights />
          <Lab rig={rig} />
          <Toilet />
          <Stream t={t} blue from={[rig[0], 0.72, rig[1] - 0.06]} to={best ? [0, WATER_Y, 0.02] : [0, WATER_Y + 0.12, 0.2]} breakAt={0.35} />
          <Splash t={t} color="#2F7BFF" at={best ? [0, WATER_Y + 0.02, 0.02] : [0, WATER_Y + 0.14, 0.2]} amount={best ? 0.15 : 1.4} power={best ? 0.6 : 1.2} />
          <FloorDrops blue k={best ? 0.12 : lin(t, 27.8, 31.8) * 1.6} n={best ? 120 : 260} />
          {/* four test spots marked on the bowl rim */}
          {[0, 1, 2, 3].map((i) => {
            const a = [Math.PI / 2, 0, Math.PI, -Math.PI / 2][i];
            const on = best ? i === 3 : i === 0;
            return (
              <mesh key={i} position={[Math.sin(a) * 0.2, 0.44, Math.cos(a) * 0.2]} material={clay(on ? (best ? '#22C55E' : '#EF4444') : '#9AA6B2', {emissive: on ? (best ? '#22C55E' : '#EF4444') : undefined, ei: on ? 0.6 : 0})}>
                <sphereGeometry args={[0.022, 12, 10]} />
              </mesh>
            );
          })}
        </>
      );
    },
    ui: (t) => (
      <>
        <Row y={300}>
          <Pop at={27.42}>
            <Tag text="UJIAN AIR BIRU • 4 TEMPAT" dark={false} />
          </Pop>
        </Row>
        {t < 32.08 ? (
          <>
            <At x={540} y={560}>
              <Count t={t} a={30.48} b={31.6} to={7500} prefix="> " size={150} color="#EF4444" />
            </At>
            <Row y={660}>
              <Pop at={29.72}>
                <Tag text="BELAKANG" />
              </Pop>
            </Row>
          </>
        ) : (
          <>
            <At x={540} y={560}>
              <Count t={t} a={33.06} b={33.7} to={277} size={150} color="#22C55E" />
            </At>
            <Row y={660}>
              <Pop at={32.28}>
                <Tag text="TEMPAT PALING ELOK" />
              </Pop>
            </Row>
          </>
        )}
      </>
    ),
  },
  /* sit down — cutaway: 15 cm, 1.7 m/s, splash stays in the bowl */
  {
    from: 34.36,
    to: 41.32,
    mul: 1.9,
    env: 'room',
    bg: '#E8D7BE',
    whip: true,
    cam: camPath([
      [34.36, [-2.0, 0.75, 0.3], [0, 0.55, 0.15], 30],
      [41.32, [-1.6, 0.55, 0.22], [0, 0.4, 0.12], 26],
    ]),
    three: (t) => (
      <>
        <BathLights />
        <Bathroom />
        <Toilet cut />
        <Haziq p={[0, 0, 0.02]} pose="sit" expr="calm" t={t} />
        <Stream t={t} from={[-0.02, 0.39, 0.08]} to={[-0.02, WATER_Y, 0.06]} breakAt={0.9} speed={1} on={t > 34.6 ? 1 : 0} />
        <Splash t={t} at={[-0.02, WATER_Y + 0.01, 0.06]} amount={0.12} power={0.35} />
        <Motes t={t} />
      </>
    ),
    ui: (t, c) => (
      <>
        <Row y={300}>
          <Pop at={34.74}>
            <Tag text="CUBA DUDUK" gold />
          </Pop>
        </Row>
        <Dim c={c} a={[-0.02, 0.39, 0.08]} b={[-0.02, WATER_Y, 0.06]} k={lin(t, 36.1, 36.5)} label="15 cm" side={-1} />
        <At x={540} y={600}>
          <Count t={t} a={38.34} b={39.2} to={1.7} dec={1} suffix=" m/s" size={150} color={GOLD} />
        </At>
        <Row y={420}>
          <Pop at={37.76} until={40.0}>
            <Tag text="LAJU TURUN SEPARUH" />
          </Pop>
          <Pop at={40.0}>
            <Tag text="KEKAL DALAM MANGKUK" />
          </Pop>
        </Row>
      </>
    ),
  },
  /* night citation — two graves, lantern, mist */
  {
    from: 41.32,
    to: 47.68,
    mul: 2.1,
    env: 'night',
    bg: '#0F2A33',
    fog: 0.06,
    cam: camPath([
      [41.32, [0.2, 0.55, 2.4], [0, 0.2, -0.4], 32],
      [47.68, [0.1, 0.42, 1.75], [0, 0.22, -0.4], 30],
    ]),
    three: (t) => (
      <>
        <NightLights lantern={[0, 0.09, 0.35]} />
        <NightGraves t={t} lantern={[0, 0.09, 0.35]} />
      </>
    ),
    ui: () => (
      <>
        <Row y={300}>
          <Pop at={41.4}>
            <Tag text="NABI ﷺ LALU DUA KUBUR" />
          </Pop>
        </Row>
        <Row y={420}>
          <Pop at={44.14}>
            <Tag text="TAK JAGA DIRI DARIPADA AIR KENCING" size={40} />
          </Pop>
        </Row>
        <At x={540} y={1150}>
          <Pop at={46.52}>
            <div style={{fontFamily: SERIF, fontSize: 92, color: GOLD, textShadow: '0 0 30px rgba(242,193,78,0.6)', whiteSpace: 'nowrap'}}>HR Bukhari 216</div>
          </Pop>
        </At>
      </>
    ),
  },
  {
    from: 47.68,
    to: 51.78,
    mul: 1.8,
    env: 'night',
    bg: '#0F2A33',
    fog: 0.06,
    cam: camPath([
      [47.68, [0.35, 1.0, 1.9], [0, 0.85, 0.45], 30],
      [51.78, [0.3, 0.98, 1.75], [0, 0.86, 0.45], 28],
    ]),
    three: (t) => (
      <>
        <NightLights lantern={[0.4, 0.09, 0.75]} />
        <NightGraves t={t} lantern={[0.4, 0.09, 0.75]} />
        <Haziq p={[0, 0, 0.45]} ry={0.15} pose="stand" expr="calm" t={t} />
      </>
    ),
    ui: () => (
      <>
        <Row y={300}>
          <Pop at={47.68}>
            <Tag text="BERDIRI TAK HARAM" />
          </Pop>
        </Row>
        <Row y={420}>
          <Pop at={48.82}>
            <Tag text="ASAL TAK TERPERCIK" gold />
          </Pop>
        </Row>
        <Row y={1160}>
          <Pop at={49.92}>
            <Tag text="DUDUK" size={44} />
          </Pop>
          <Pop at={50.54}>
            <Tag text="JAGA KAIN" size={44} />
          </Pop>
          <Pop at={51.22}>
            <Tag text="JAGA SOLAT" gold size={44} />
          </Pop>
        </Row>
      </>
    ),
  },
  /* bridge question — Haziq with a gayung */
  {
    from: 51.78,
    to: 56.52,
    mul: 1.7,
    env: 'room',
    bg: '#E8D7BE',
    cam: camPath([
      [51.78, [-0.9, 1.05, 1.6], [0.1, 0.9, 0.2], 32],
      [56.52, [-0.7, 1.0, 1.35], [0.1, 0.92, 0.25], 28],
    ]),
    three: (t) => (
      <>
        <BathLights />
        <Bathroom />
        <Toilet />
        <Haziq p={[0.2, 0, 0.35]} ry={-0.5} pose="gayung" expr={t > 54.7 ? 'hmm' : 'neutral'} t={t} talk={haziqTalk(t)} />
        <Motes t={t} />
      </>
    ),
    ui: () => (
      <>
        <Row y={300}>
          <Pop at={51.78} until={54.72}>
            <Tag text="CARA BETUL NAK SUCIKAN?" gold />
          </Pop>
        </Row>
        <Row y={330}>
          <Pop at={54.72}>
            <Bubble text="Err... simbah air je, kan?" />
          </Pop>
        </Row>
      </>
    ),
  },
  /* the real book on a desk */
  {
    from: 56.52,
    to: 63.44,
    mul: 1.7,
    env: 'cafe',
    bg: '#E9D6B8',
    whip: true,
    cam: camPath([
      [56.52, [-0.9, 0.75, 1.6], [0, 0.45, 0], 30],
      [60.0, [0.2, 0.6, 1.5], [0, 0.45, 0], 30],
      [63.44, [0.7, 0.55, 1.35], [0, 0.45, 0], 28],
    ]),
    three: () => (
      <>
        <DeskLights />
        <Desk />
        <group rotation={[0, 0, 0]}>
          <Book3D h={0.9} />
        </group>
        <RBox s={[0.7, 0.04, 0.5]} r={0.02} p={[0, 0.0, -0.05]} m={clay('#2E5E3E')} />
      </>
    ),
    ui: () => (
      <>
        <Row y={300}>
          <Pop at={56.6}>
            <Tag text="SEMPURNAKAN SOLAT VOL. 2" gold />
          </Pop>
        </Row>
        <Row y={1180}>
          <Pop at={58.78}>
            <Tag text="NAJIS" size={42} />
          </Pop>
          <Pop at={59.44}>
            <Tag text="WUDUK" size={42} />
          </Pop>
          <Pop at={59.94}>
            <Tag text="MANDI" size={42} />
          </Pop>
          <Pop at={60.42}>
            <Tag text="PRAKTIKAL SOLAT" size={42} />
          </Pop>
        </Row>
        <Row y={420}>
          <Pop at={61.3} until={62.16}>
            <Tag text="SIAP BERGAMBAR!" />
          </Pop>
          <Pop at={62.16}>
            <Tag text="SUSUNAN USTAZ FAKHRI AJMAL" size={42} />
          </Pop>
        </Row>
      </>
    ),
  },
  /* 700,000 + sale + CTA */
  {
    from: 63.44,
    to: SOLAT10_S + 1,
    mul: 1.6,
    env: 'cafe',
    bg: '#E9D6B8',
    cam: camPath([
      [63.44, [0.35, 0.62, 1.25], [0, 0.5, 0], 30],
      [SOLAT10_S, [0.15, 0.58, 1.15], [0, 0.5, 0], 30],
    ]),
    three: () => (
      <>
        <DeskLights />
        <Desk />
        <Book3D h={0.9} />
        <RBox s={[0.7, 0.04, 0.5]} r={0.02} p={[0, 0.0, -0.05]} m={clay('#2E5E3E')} />
      </>
    ),
    ui: (t) => (
      <>
        <At x={540} y={380}>
          <Count t={t} a={64.82} b={65.6} to={700000} suffix="" size={150} color={GOLD} />
        </At>
        <Row y={470}>
          <Pop at={65.1}>
            <Tag text="NASKHAH VOL. 1 TERJUAL" />
          </Pop>
        </Row>
        <At x={850} y={1060}>
          <Pop at={66.04}>
            <div style={{transform: 'rotate(10deg)', background: '#E8203A', color: '#FFFFFF', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 70, padding: '14px 34px', borderRadius: 16, boxShadow: '0 12px 26px rgba(0,0,0,0.4)'}}>SALE!</div>
          </Pop>
        </At>
        <div style={{position: 'absolute', left: 600, top: 1250}}>
          <Pop at={66.86}>
            <BeliBag size={250} />
          </Pop>
        </div>
        <div style={{position: 'absolute', left: 860, top: 1320}}>
          <Pop at={66.9}>
            <DownArrow />
          </Pop>
        </div>
      </>
    ),
  },
];

/* ---------- serif kinetic captions (gold keywords) ---------- */
const KEY = /^(2,300|najis|sah|60|3\.5|15|mahkota|7,500|277|duduk|1\.7|Bukhari|haram|terpercik|solat|700,000|sale|beg|tinggi|titis|sucikan)/i;
const phrases = (() => {
  const out: {ws: Word[]; start: number; end: number}[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) out.push({ws: cur, start: cur[0].start, end: cur[cur.length - 1].end});
    cur = [];
  };
  words.forEach((w, i) => {
    if (cur.length && (cur.length >= 4 || cur[0].seg !== w.seg)) flush();
    cur.push(w);
    if (/[,.!?]$/.test(w.text) || i === words.length - 1) flush();
  });
  return out;
})();
const Caption10: React.FC<{t: number; y: number}> = ({t, y}) => {
  const i = phrases.findIndex((q, k) => t >= q.start && t < Math.min(phrases[k + 1]?.start ?? 999, q.end + 0.5));
  if (i < 0) return null;
  const p = phrases[i];
  return (
    <div style={{position: 'absolute', top: y, left: 50, right: 50, textAlign: 'center', fontFamily: SERIF, fontSize: 80, lineHeight: 1.1}}>
      {p.ws.map((w, k) => {
        const on = t >= w.start;
        const key = KEY.test(w.text.replace(/["(]/g, ''));
        return (
          <span key={k} style={{color: key ? GOLD : '#FFFFFF', opacity: on ? 1 : 0.0, textShadow: '0 4px 18px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.9)', marginRight: 18, display: 'inline-block', transform: `translateY(${on ? 0 : 12}px)`}}>
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

const SFX: [string, number, number][] = [
  ['sfx3', 3.94, 0.35], // counter lands
  ['sfx1', 12.7, 0.3], // whip to cutaway
  ['sfx3', 18.6, 0.3], // 3.5 m/s
  ['sfx1', 22.8, 0.25], // whip to zinc
  ['sfx1', 27.42, 0.25], // whip to lab
  ['sfx3', 31.6, 0.35], // 7,500
  ['sfx1', 34.36, 0.3], // whip to seated
  ['sfx4', 46.52, 0.3], // citation
  ['sfx1', 56.52, 0.3], // whip to book
  ['sfx3', 66.86, 0.6], // beg
];

export const Solat10Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  const si = SHOTS.findIndex((s) => t >= s.from && t < s.to);
  const shot = SHOTS[si < 0 ? SHOTS.length - 1 : si];
  const c0 = shot.cam(t);
  const cam = {...c0, pos: c0.look.clone().add(c0.pos.clone().sub(c0.look).multiplyScalar(shot.mul ?? 1))};
  const since = t - shot.from;
  const whipK = shot.whip ? Math.max(0, 1 - since / 0.22) : 0;
  const capY = t > 66.0 ? 1560 : 1400;
  const texOk = useTexReady(['solat10/cover.png']);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{filter: whipK > 0 ? `blur(${whipK * 18}px)` : undefined, transform: whipK > 0 ? `translateX(${-whipK * 260}px)` : undefined}}>
        {texOk && <ThreeCanvas key={si} width={width} height={height} camera={{fov: cam.fov, position: [cam.pos.x, cam.pos.y, cam.pos.z], near: 0.02, far: 100}} gl={{antialias: true, preserveDrawingBuffer: true, localClippingEnabled: true} as never}>
          <Setup bg={shot.bg} fog={shot.fog} />
          <Post cam={cam} env={shot.env} t={t} />
          {shot.three(t, cam)}
        </ThreeCanvas>}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.45) 100%)'}} />
      {shot.ui?.(t, cam)}
      <Caption10 t={t} y={capY} />
      {watermark && (
        <div style={{transform: 'translateY(-34px) scale(0.85)'}}>
          <Handle3 text={watermark} opacity={watermarkOpacity} />
        </div>
      )}
      <Audio src={staticFile('solat10/voice.mp3')} />
      {SFX.map(([s, at, v], i) => (
        <Sequence key={i} from={Math.round(at * 30)} durationInFrames={90}>
          <Audio src={staticFile(`alltou/${s}.mp3`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
