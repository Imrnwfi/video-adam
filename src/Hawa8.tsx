// Hawa8 — Style 8 (Golden Listicle Hybrid): "7 Tabiat Bebas Jerawat Sampai Raya" with Hawa (our own refined
// adult 2D cel-shaded character, src/g8/Hawa.tsx), a new location + camera angle per habit, mystery box open loop for #7, diamond progress bar, golden-hour
// grade, product #7 = Y.O.U AcnePlus Spot Care Pro Serum (real pack photo + 3D tube from its silhouette).
// No live-action clips were given, so those beats are illustrated. No sold counts / ratings / reviews are
// shown (none given). Claims on screen only as the VO says them.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {Hawa, HawaProps, INKH} from './g8/Hawa';
import {ArmsTop, BathWall, BedTop, CamUI, CarCabin, CarDash, CarOutside, HeadBack, MirrorGlass, Park, SinkFront, TableTop} from './g8/setsH';
import {Badge8, Caption8, Diamonds, Finish, FogCtx, GOLD, CREAM, BURG, Layer, Micro, Motes, Pop8, Shot8, Title8} from './g8/ui8';
import {Kampung, LivingFront, LivingRoom, MorningRoom, Rays, TubePhoto} from './g8/sets8';
import {YouTube3D, useYouTex} from './g8/tube8';
import {camPath, Key, Post} from './s5/world5';
import {rim} from './s5/pdrn5';
import {brushedMaps, cardMaps, ContactAO, fbm, floorMaps, paint, ReflectFloor, rimSSS, tex as mkTex, woodMaps} from './g8/fx3d';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';
import captions from './captions-hawa8.json';

export const HAWA8_S = 58.4;
type Word = {text: string; start: number; end: number; line: number};
const words = captions as Word[];
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (k: number) => k * k * (3 - 2 * k);
const wt = (line: number, prefix: string) => words.find((w) => w.line === line && w.text.toLowerCase().replace(/[^a-z0-9%]/g, '').startsWith(prefix.toLowerCase()))?.start ?? 0;
const TUBE = 'hawa8/tube.png';

/* ---------- 3D hero: golden podium, key light from a visible window on the left ---------- */
const Hero3D: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const {scene, gl} = useThree();
  React.useMemo(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.VSMShadowMap;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
  }, [gl]);
  scene.background = new THREE.Color('#E9B878');
  scene.fog = new THREE.FogExp2('#E9B878', 0.05);
  const path = React.useMemo(
    () =>
      camPath([
        [t0, [-1.9, 1.05, 2.9], [0, 0.8, 0], 38],
        [t0 + 1.7, [-0.6, 1.0, 3.25], [0, 0.82, 0], 38],
        [t0 + 3.5, [0.85, 1.05, 3.0], [0, 0.85, 0], 37],
      ] as Key[]),
    [t0],
  );
  const cam = path(t);
  const tgt = React.useMemo(() => new THREE.Object3D(), []);
  tgt.position.set(0, 0.6, 0);
  const y = 0.42 + 2.4 * Math.pow(1 - ease(lin(t, t0 + 0.1, t0 + 1.2)), 2);
  const M = React.useMemo(
    () => ({
      floor: floorMaps(),
      metal: brushedMaps(),
      wallBump: mkTex(paint(256, (u, v) => {
        const q = 255 * fbm(u * 12, v * 12, 61);
        return [q, q, q];
      }), false, 3),
    }),
    [],
  );
  return (
    <>
      <Post cam={cam} env="warm" t={t} ao={1} bloom={0.32} />
      <primitive object={tgt} />
      <hemisphereLight args={['#FFF1D6', '#8A5A2A', 0.7]} />
      <directionalLight target={tgt} position={[-3.5, 3.2, 2]} color="#FFE0A8" intensity={3.0} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} shadow-bias={-0.0004} shadow-radius={14} shadow-blurSamples={24} />
      <directionalLight target={tgt} position={[3, 2.5, -3]} color="#FFC890" intensity={1.4} />
      <mesh position={[-3.2, 2.2, -1.5]} rotation={[0, 0.9, 0]}>
        <planeGeometry args={[1.6, 2.4]} />
        <meshBasicMaterial color={new THREE.Color(2.4, 2.1, 1.6)} toneMapped={false} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <mesh key={k} position={[-3.15, 1.2 + k * 0.38, -1.45]} rotation={[0, 0.9, 0]}>
          <planeGeometry args={[1.7, 0.12]} />
          <meshBasicMaterial color="#9C6A3C" />
        </mesh>
      ))}
      <ReflectFloor size={8} round maps={M.floor} opacity={0.8} />
      <ContactAO w={1.9} d={1.9} strength={0.7} />
      <mesh position={[0, 4, -3]}>
        <planeGeometry args={[14, 8]} />
        <meshStandardMaterial color="#D9A066" roughness={0.9} bumpMap={M.wallBump} bumpScale={1.5} />
      </mesh>
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.62, 0.66, 0.3, 64]} />
        <meshPhysicalMaterial color="#E8B65A" metalness={0.85} roughness={0.22} {...M.metal} bumpScale={0.4} clearcoat={1} onBeforeCompile={rim('#FFF0C0', 0.5)} customProgramCacheKey={() => 'gpod2'} />
      </mesh>
      <ContactAO w={0.5} d={0.32} y={0.425} strength={0.55} pos={[0.02, 0.02]} />
      {/* emissive glints on the podium rim (bloom) */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
        <mesh key={`gl${k}`} position={[Math.cos(k * 0.785 + t * 0.4) * 0.645, 0.3, Math.sin(k * 0.785 + t * 0.4) * 0.645]}>
          <sphereGeometry args={[0.008, 10, 8]} />
          <meshBasicMaterial color={new THREE.Color(3, 2.6, 1.6)} toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.46, 0.48, 0.12, 64]} />
        <meshPhysicalMaterial color="#FFF4DC" roughness={0.15} clearcoat={1} />
      </mesh>
      <group position={[0, y, 0]} rotation={[0, Math.sin(t * 0.7) * 0.25, 0]}>
        <YouTube3D h={1.0} />
      </group>
      {/* centella leaves drifting (product's own motif) */}
      {Array.from({length: 10}, (_, i) => {
        const a = i * 2.4;
        const r = 0.75 + (i % 4) * 0.16;
        return (
          <mesh key={i} position={[Math.cos(a + t * 0.3) * r, 0.5 + ((i * 0.37 + t * 0.15) % 1.5), Math.sin(a + t * 0.3) * r * 0.6]} rotation={[t * 0.6 + i, i, t * 0.4]}>
            <circleGeometry args={[0.06 + (i % 3) * 0.02, 20]} />
            <meshPhysicalMaterial color="#6FC24A" roughness={0.4} side={THREE.DoubleSide} clearcoat={0.6} transmission={0.35} thickness={0.02} attenuationColor="#B8F070" attenuationDistance={0.05} onBeforeCompile={rimSSS('#FFF0C0', 0.2, '#D8FF90', 0.6)} customProgramCacheKey={() => 'leafSSS'} />
          </mesh>
        );
      })}
      {Array.from({length: 10}, (_, i) => {
        const a = i * 1.9 + 1;
        const r = 0.7 + (i % 3) * 0.2;
        return (
          <mesh key={`b${i}`} position={[Math.cos(a - t * 0.25) * r, 0.6 + ((i * 0.41 + t * 0.12) % 1.4), Math.sin(a - t * 0.25) * r * 0.6]}>
            <sphereGeometry args={[0.03 + (i % 3) * 0.012, 20, 14]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0} transmission={0.9} thickness={0.05} clearcoat={1} onBeforeCompile={rim('#FFE6A8', 0.9, 2)} customProgramCacheKey={() => 'bub'} />
          </mesh>
        );
      })}
    </>
  );
};

/* ---------- 3D unboxing (cardboard box on a wooden table, window light, shallow DOF) ---------- */
const Box3D: React.FC<{t: number; t0: number; t1: number}> = ({t, t0, t1}) => {
  const {scene, gl} = useThree();
  React.useMemo(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.VSMShadowMap;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
  }, [gl]);
  scene.background = new THREE.Color('#5A3B24');
  scene.fog = new THREE.Fog('#6A4628', 1.6, 4.2);
  const tex = React.useMemo(() => ({front: cardMaps(1, true), side: cardMaps(2), flap: cardMaps(3), wood: woodMaps(3)}), []);
  const path = React.useMemo(
    () =>
      camPath([
        [t0, [0.18, 0.95, 1.55], [0, 0.2, 0.1], 34],
        [t1, [-0.1, 0.9, 1.2], [0, 0.22, 0.12], 34],
      ] as Key[]),
    [t0, t1],
  );
  const cam = path(t);
  const open = ease(lin(t, t0 + 0.25, t0 + 1.0));
  const W = 0.5;
  const H = 0.28;
  const D = 0.38;
  const th = 0.008;
  const tgt = React.useMemo(() => new THREE.Object3D(), []);
  const card = (m: ReturnType<typeof cardMaps>) => <meshStandardMaterial {...m} bumpScale={0.8} side={THREE.DoubleSide} onBeforeCompile={rimSSS('#FFE2B0', 0.18, '#FFB070', 0.25)} customProgramCacheKey={() => 'cardSSS'} />;
  return (
    <>
      <Post cam={cam} env="room" t={t} ao={1} bloom={0.3} />
      <primitive object={tgt} />
      <hemisphereLight args={['#FFF1D6', '#5A3A1A', 0.55]} />
      <directionalLight target={tgt} position={[-2.2, 2.4, 0.8]} color="#FFE2B0" intensity={3.2} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-1.5} shadow-camera-right={1.5} shadow-camera-top={1.5} shadow-camera-bottom={-1.5} shadow-bias={-0.0004} shadow-radius={10} shadow-blurSamples={20} />
      <pointLight position={[0.4, 0.6, 0.6]} intensity={0.25} color="#FFD6A0" />
      <mesh position={[-2.4, 1.5, -1.6]} rotation={[0, 0.8, 0]}>
        <planeGeometry args={[1.6, 2]} />
        <meshBasicMaterial color={new THREE.Color(2.4, 2.1, 1.6)} toneMapped={false} fog={false} />
      </mesh>
      <ReflectFloor size={8} maps={tex.wood} opacity={0.88} />
      <ContactAO w={0.8} d={0.62} strength={0.75} />
      <mesh position={[0, 1.6, -2.2]}>
        <planeGeometry args={[8, 4]} />
        <meshStandardMaterial color="#C9925A" roughness={1} />
      </mesh>
      <group position={[0, 0, 0]} rotation={[0, -0.18, 0]}>
        <mesh position={[0, th / 2, 0]} receiveShadow castShadow>
          <boxGeometry args={[W, th, D]} />
          {card(tex.side)}
        </mesh>
        <mesh position={[0, H / 2, D / 2]} castShadow receiveShadow>
          <boxGeometry args={[W, H, th]} />
          {card(tex.front)}
        </mesh>
        <mesh position={[0, H / 2, -D / 2]} castShadow receiveShadow>
          <boxGeometry args={[W, H, th]} />
          {card(tex.side)}
        </mesh>
        {[-1, 1].map((sd) => (
          <mesh key={sd} position={[(sd * W) / 2, H / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[th, H, D]} />
            {card(tex.side)}
          </mesh>
        ))}
        {/* long flaps hinged at front/back top edges */}
        <group position={[0, H, D / 2]} rotation={[open * 2.3, 0, 0]}>
          <mesh position={[0, 0, -D / 4]} castShadow>
            <boxGeometry args={[W, th, D / 2]} />
            {card(tex.flap)}
          </mesh>
          <mesh position={[0, th, -D / 2 + 0.01]} visible={open < 0.05}>
            <boxGeometry args={[W, 0.002, 0.06]} />
            <meshStandardMaterial color="#D8C49A" roughness={0.4} transparent opacity={0.85} />
          </mesh>
        </group>
        <group position={[0, H, -D / 2]} rotation={[-open * 2.3, 0, 0]}>
          <mesh position={[0, 0, D / 4]} castShadow>
            <boxGeometry args={[W, th, D / 2]} />
            {card(tex.flap)}
          </mesh>
        </group>
        {/* tissue paper + tube inside, kept soft (the reveal is at #7) */}
        <group position={[0.04, 0.02 + open * 0.05, -0.06]} rotation={[0.35, 0.5, 0.1]}>
          <YouTube3D h={0.34} />
        </group>
        {open > 0 &&
          [0, 1, 2, 3, 4].map((k) => (
            <mesh key={k} position={[-0.16 + k * 0.08, H - 0.02 + (k % 2) * 0.03, 0.02 + (k % 3) * 0.03]} rotation={[-1.1 + k * 0.3, k * 0.7, k * 0.4]}>
              <planeGeometry args={[0.24, 0.18, 4, 4]} />
              <meshStandardMaterial color="#FFF6EC" roughness={0.8} side={THREE.DoubleSide} transparent opacity={0.9} onBeforeCompile={rimSSS('#FFFFFF', 0.15, '#FFE6C8', 0.6)} customProgramCacheKey={() => 'tissueSSS'} />
            </mesh>
          ))}
      </group>
    </>
  );
};

/* ---------- 2D helpers ---------- */
type Cam2 = {s: number; x: number; y: number; r: number};
const cam2 = (t: number, a: number, b: number, from: Partial<Cam2>, to: Partial<Cam2>): Cam2 => {
  const k = ease(lin(t, a, b));
  const g = (key: keyof Cam2, d: number) => (from[key] ?? d) + ((to[key] ?? d) - (from[key] ?? d)) * k;
  return {s: g('s', 1), x: g('x', 0), y: g('y', 0), r: g('r', 0)};
};
// Hawa placed on the 1080×1920 frame (500×700 artboard scaled to w)
const H: React.FC<Partial<HawaProps> & {x?: number; y?: number; w?: number; flip?: boolean; shadow?: boolean}> = ({x = 40, y = 520, w = 1000, flip, shadow = true, ...p}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: flip ? 'scaleX(-1)' : undefined, filter: shadow ? 'drop-shadow(16px 12px 14px rgba(60,25,5,0.35))' : undefined}}>
    <Hawa w={w} {...p} />
  </div>
);
const Bubble: React.FC<{at: number; text: string; x: number; y: number}> = ({at, text, x, y}) => (
  <div style={{position: 'absolute', left: x, top: y}}>
    <Pop8 at={at}>
      <div style={{position: 'relative', background: '#FFFDF6', border: '5px solid #2A1A12', borderRadius: 40, padding: '22px 34px', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 50, color: '#2A1A12', boxShadow: '0 10px 20px rgba(0,0,0,0.35)', maxWidth: 820, lineHeight: 1.15}}>
        {text}
        <div style={{position: 'absolute', right: 120, bottom: -40, width: 0, height: 0, borderLeft: '22px solid transparent', borderRight: '22px solid transparent', borderTop: '40px solid #2A1A12'}} />
      </div>
    </Pop8>
  </div>
);
const Chips: React.FC<{items: [number, string, string][]; y: number}> = ({items, y}) => (
  <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap', padding: '0 40px'}}>
    {items.map(([at, txt, c]) => (
      <Pop8 key={txt} at={at}>
        <div style={{background: c, color: CREAM, fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 46, padding: '8px 22px', borderRadius: 14, border: `4px solid ${GOLD}`, boxShadow: '0 8px 14px rgba(0,0,0,0.4)'}}>{txt}</div>
      </Pop8>
    ))}
  </div>
);
const Flash: React.FC<{t: number; at: number; dur?: number; color?: string}> = ({t, at, dur = 0.35, color = '#FFFFFF'}) => {
  const u = (t - at) / dur;
  if (u < 0 || u > 1) return null;
  return <AbsoluteFill style={{background: color, opacity: 1 - u}} />;
};
const BigX: React.FC<{at: number; t: number; size?: number}> = ({at, t, size = 260}) => {
  const k = ease(lin(t, at, at + 0.35));
  if (k <= 0) return null;
  const L2 = size * 0.8 * k;
  return (
    <svg width={size} height={size} viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`} style={{overflow: 'visible', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.45))'}}>
      <circle r={size * 0.46} fill="none" stroke="#D8343E" strokeWidth={22} strokeDasharray={`${Math.PI * size * 0.92 * k} 9999`} />
      <line x1={-L2 / 2} y1={-L2 / 2} x2={L2 / 2} y2={L2 / 2} stroke="#D8343E" strokeWidth={24} strokeLinecap="round" />
    </svg>
  );
};
// phone screen with oily smudges wiped by a microfibre cloth
const PhoneWipe: React.FC<{t: number; a: number; b: number}> = ({t, a, b}) => {
  const k = ease(lin(t, a, b));
  return (
    <svg width={520} height={900} viewBox="0 0 520 900" style={{overflow: 'visible'}}>
      <defs>
        <clipPath id="scr">
          <rect x={40} y={40} width={440} height={820} rx={50} />
        </clipPath>
      </defs>
      <rect x={10} y={10} width={500} height={880} rx={70} fill="#2A2A35" stroke={INKH} strokeWidth={6} />
      <rect x={40} y={40} width={440} height={820} rx={50} fill="#BFD9F2" />
      <g clipPath="url(#scr)">
        {[[140, 220, 60], [330, 340, 75], [200, 520, 90], [360, 640, 55], [160, 720, 50]].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.6} fill="#C9A35A" opacity={0.42} transform={`rotate(${i * 30} ${x} ${y})`} />
        ))}
        <rect x={40} y={40} width={440} height={820 * k} fill="#CFE6FA" />
        <path d="M60 60 L 260 60 L 60 400 Z" fill="#FFFFFF" opacity={0.25 * k} />
      </g>
      <g transform={`translate(${260 + Math.sin(t * 14) * 70} ${40 + 820 * k})`}>
        <rect x={-210} y={-60} width={420} height={110} rx={30} fill="#7FB7E8" stroke={INKH} strokeWidth={5} />
        {[-150, -90, -30, 30, 90, 150].map((x) => (
          <line key={x} x1={x} y1={-50} x2={x} y2={40} stroke="#5E9BD0" strokeWidth={5} />
        ))}
      </g>
    </svg>
  );
};

// weekly selfies in a phone gallery (same window light), cards pop in one by one
const HawaGrid: React.FC<{t: number; t0: number}> = ({t, t0}) => (
  <div style={{position: 'absolute', left: 200, top: 380, width: 680, height: 1060, background: '#1E1E26', borderRadius: 60, border: '6px solid #2A1A12', boxShadow: '0 20px 40px rgba(0,0,0,0.4)'}}>
    <div style={{position: 'absolute', left: 24, top: 40, right: 24, bottom: 40, background: '#F4EEE4', borderRadius: 36, overflow: 'hidden', display: 'flex', flexWrap: 'wrap', gap: 18, padding: 22, alignContent: 'flex-start'}}>
      {[1, 0.6, 0.3, 0.1].map((sp, k) => (
        <div key={k} style={{position: 'absolute', left: 22 + (k % 2) * 300, top: 22 + Math.floor(k / 2) * 400, width: 284, height: 380}}>
        <Pop8 at={t0 + k * 0.25}>
          <div style={{width: 276, height: 372, borderRadius: 18, overflow: 'hidden', position: 'relative', background: '#F2D3A0', border: '4px solid #C9A55A'}}>
            <div style={{position: 'absolute', left: -208, top: -70}}>
              <Hawa w={700} expr="smile" spots={sp} seed={k + 3} />
            </div>
            <div style={{position: 'absolute', bottom: 8, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 30, color: CREAM, textShadow: '0 2px 4px #000'}}>MINGGU {k + 1}</div>
          </div>
        </Pop8>
        </div>
      ))}
    </div>
  </div>
);

type Shot = {from: number; to: number; title: string; night?: boolean; three?: 'box' | 'hero'; draw: (t: number) => React.ReactNode};
const HOOK = '7 Tabiat Bebas Jerawat Sampai Raya';
const L = {
  hook: 0, kampung: 3.36, aunty: 5.58, ikut: 8.0, box: wt(4, 'nombor') - 0.1,
  h1: 12.0, h1b: 14.6, h2: 16.28, h3: 21.06, h3b: 24.5, h4: 25.66, h4b: wt(11, 'minum') - 0.15, h5: 29.32, h5b: wt(12, 'sebelum') - 0.1, h6: 32.5, h6b: 35.8,
  cb: 37.12, hero: 39.82, ing: 43.26, ben: 49.5, cta: 54.24,
};
const SHOTS: Shot[] = [
  {
    from: 0,
    to: L.kampung,
    title: HOOK,
    draw: (t) => (
      <Shot8 cam={cam2(t, 0, L.kampung, {s: 1.0}, {s: 1.12, y: 40})}>
        <Layer d={0.3}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}><H expr="grin" poses={[{t: 0, h: 'wave'}]} talk turn={0.1} /></Layer>
        <Layer d={1.5}><LivingFront /></Layer>
      </Shot8>
    ),
  },
  /* in the car, balik kampung */
  {
    from: L.kampung,
    to: L.aunty,
    title: 'Balik Kampung',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.kampung, L.aunty, {s: 1.06, x: 20}, {s: 1.0, x: -20})}>
        <Layer d={0.15}><CarOutside t={t} /></Layer>
        <Layer d={0.5}><CarCabin /></Layer>
        <Rays x={40} y={400} w={600} h={600} color="#FFD9A0" o={0.3} ang={20} />
        <Layer d={1}><H x={130} y={560} w={900} expr="smile" talk turn={0.28} look={0.4} belt /></Layer>
        <Layer d={1.4}><CarDash /></Layer>
      </Shot8>
    ),
  },
  {
    from: L.aunty,
    to: L.ikut,
    title: 'Balik Kampung',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.aunty, L.ikut, {s: 1.0}, {s: 1.1, y: 30})}>
        <Layer d={0.4}><Kampung /></Layer>
        <Layer d={1}><H x={-20} y={620} w={1100} aunty expr="curious" talk turn={-0.3} look={-0.4} poses={[{t: 0, h: 'chin'}]} /></Layer>
        <Bubble at={L.aunty} text="Eh, Hawa buat apa muka makin bersih ni?" x={80} y={380} />
      </Shot8>
    ),
  },
  {
    from: L.ikut,
    to: L.box,
    title: 'Ikut Hawa',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.ikut, L.box, {s: 1.15, y: 80}, {s: 1.0, y: 0})}>
        <Layer d={0.3}><Kampung /></Layer>
        <Rays x={0} y={600} w={300} h={500} color="#FFD79A" o={0.3} ang={12} />
        <Layer d={1}><H x={-110} y={420} w={1300} expr={t > 9.3 ? 'wink' : 'smile'} talk turn={0.15} poses={[{t: 0, h: 'down'}, {t: 9.3, h: 'point'}]} /></Layer>
      </Shot8>
    ),
  },
  /* mystery box — 3D, photographic */
  {from: L.box, to: L.h1, title: 'Nombor 7?', three: 'box', draw: () => null},
  /* #1 don't pop pimples — bathroom mirror, over-the-shoulder */
  {
    from: L.h1,
    to: L.h1b,
    title: 'Jangan Picit',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.h1, L.h1b, {s: 1.0, x: 30}, {s: 1.12, x: -20, y: 40})}>
        <Layer d={0.4}><BathWall /></Layer>
        <Layer d={0.6}>
          <div style={{position: 'absolute', left: 150, top: 330, width: 780, height: 960, borderRadius: 40, overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: -150, top: -330, width: 1080, height: 1920}}>
              <H x={90} y={420} w={900} flip shadow={false} expr={t > wt(5, 'jangan') ? 'shock' : 'worry'} spots={1} poses={[{t: 0, h: 'down'}, {t: 12.3, h: 'pick'}]} turn={0.1} />
            </div>
            <div style={{position: 'absolute', inset: 0, background: 'rgba(200,230,235,0.12)'}} />
          </div>
          <MirrorGlass />
        </Layer>
        <Layer d={1.3}><HeadBack x={160} y={1280} s={1.25} /></Layer>
        <div style={{position: 'absolute', left: 600, top: 600}}>
          <BigX at={wt(5, 'jangan')} t={t} />
        </div>
        <Badge8 at={wt(5, 'tangan')} text="TANGAN ✕" y={1180} />
      </Shot8>
    ),
  },
  {
    from: L.h1b,
    to: L.h2,
    title: 'Jangan Picit',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.h1b, L.h2, {s: 1.0}, {s: 1.08, x: 20})}>
        <Layer d={0.3}><div style={{position: 'absolute', inset: 0, filter: 'blur(10px)'}}><BathWall /></div></Layer>
        <Layer d={1}><H x={-830} y={-260} w={2600} expr="worry" turn={0.35} marks={ease(lin(t, L.h1b + 0.2, L.h1b + 1.0))} spots={1 - ease(lin(t, L.h1b, L.h1b + 0.8))} /></Layer>
        <Badge8 at={wt(6, 'parut')} text="PARUT GELAP" y={1180} />
      </Shot8>
    ),
  },
  /* #2 pillowcase — night bed, top-down */
  {
    from: L.h2,
    to: L.h3,
    title: 'Tukar Sarung Bantal',
    night: true,
    draw: (t) => {
      const sw = ease(lin(t, wt(7, 'seminggu') - 0.4, wt(7, 'seminggu') + 0.8));
      const newY = 760 + (1 - Math.min(1, sw * 1.6)) * -700;
      return (
        <Shot8 cam={cam2(t, L.h2, L.h3, {s: 1.12, r: -3}, {s: 1.0, r: 2})}>
          <Layer d={1}><BedTop swap={sw} /></Layer>
          <Layer d={1.1}><ArmsTop lx={360} ly={newY + 170} rx={Math.min(1060, 870 + sw * 700)} ry={780} /></Layer>
          <Badge8 at={wt(7, 'seminggu')} text="SEMINGGU SEKALI" y={1180} />
          <Chips items={[[wt(8, 'minyak'), 'MINYAK ✕', '#6B4A2A'], [wt(8, 'kotoran'), 'KOTORAN ✕', '#6B4A2A']]} y={1060} />
        </Shot8>
      );
    },
  },
  /* #3 wash face — bathroom sink */
  {
    from: L.h3,
    to: L.h3b,
    title: 'Cuci Muka 2× Sehari',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.h3, L.h3b, {s: 1.08, x: -30}, {s: 1.0, x: 30})}>
        <Layer d={0.3}><BathWall mirror={false} win /></Layer>
        <Rays x={40} y={180} w={300} h={420} color="#FFF1CC" o={0.35} />
        <Layer d={1}><H x={40} y={420} w={1000} expr="closed" foam={ease(lin(t, L.h3, L.h3 + 0.6))} poses={[{t: 0, h: 'pat'}]} /></Layer>
        <Layer d={1.25}><SinkFront t={t} /></Layer>
        <Chips items={[[wt(9, 'dua'), 'PAGI ☀', '#B07A1E'], [wt(9, 'kali') + 0.2, 'MALAM ☾', '#3D4F8F']]} y={1060} />
        <Badge8 at={wt(9, 'pencuci')} text="PENCUCI LEMBUT" y={1200} color="#2F5D46" />
      </Shot8>
    ),
  },
  {
    from: L.h3b,
    to: L.h4,
    title: 'Jangan Sental Kasar',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.h3b, L.h4, {s: 1.0}, {s: 1.06})}>
        <Layer d={0.3}><div style={{position: 'absolute', inset: 0, filter: 'blur(10px)'}}><BathWall mirror={false} win /></div></Layer>
        <Layer d={1}><H x={-560} y={-120} w={2200} expr="bliss" foam={1} poses={[{t: 0, h: 'pat'}]} /></Layer>
        <Badge8 at={L.h3b + 0.05} text="JANGAN SENTAL KASAR" y={1180} />
      </Shot8>
    ),
  },
  /* #4 less sugar — dining table overhead, then park walk with water */
  {
    from: L.h4,
    to: L.h4b,
    title: 'Kurang Air Manis',
    draw: (t) => {
      const push = ease(lin(t, wt(11, 'air') - 0.1, wt(11, 'air') + 0.7));
      return (
        <Shot8 cam={cam2(t, L.h4, L.h4b, {s: 1.1, r: -2}, {s: 1.0, r: 1})}>
          <Layer d={1}><TableTop push={push} t={t} /></Layer>
          <Layer d={1.1}><ArmsTop lx={-9999} ly={0} rx={520 - push * 520} ry={900} /></Layer>
          <div style={{position: 'absolute', left: 200 - push * 520, top: 630, opacity: 1 - push}}><BigX at={wt(11, 'kurangkan')} t={t} size={280} /></div>
        </Shot8>
      );
    },
  },
  {
    from: L.h4b,
    to: L.h5,
    title: 'Minum Air Kosong',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.h4b, L.h5, {s: 1.0, x: 40}, {s: 1.1, x: -20})}>
        <Layer d={0.3}><Park t={t} /></Layer>
        <Layer d={1} style={{transform: `translateY(${Math.abs(Math.sin(t * 6)) * -14}px)`}}><H x={90} y={560} w={900} expr="smile" turn={-0.15} prop="bottle" poses={[{t: 0, h: 'drink'}]} /></Layer>
        <Badge8 at={wt(11, 'cukup')} text="CUKUP SEPANJANG HARI" y={1200} size={48} />
      </Shot8>
    ),
  },
  /* #5 wipe phone — insert, then phone at the ear */
  {
    from: L.h5,
    to: L.h5b,
    title: 'Lap Skrin Telefon',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.h5, L.h5b, {s: 1.1, r: -4}, {s: 1.0, r: 3})}>
        <Layer d={0.3}><div style={{position: 'absolute', inset: 0, filter: 'blur(8px)'}}><MorningRoom /></div></Layer>
        <Rays x={40} y={300} w={520} h={720} color="#FFF4D0" o={0.4} />
        <Layer d={1}>
          <div style={{position: 'absolute', left: 280, top: 380, transform: 'rotate(-6deg)'}}><PhoneWipe t={t} a={L.h5 + 0.3} b={L.h5b - 0.1} /></div>
        </Layer>
      </Shot8>
    ),
  },
  {
    from: L.h5b,
    to: L.h6,
    title: 'Sebelum Tekap Pipi',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.h5b, L.h6, {s: 1.0}, {s: 1.08, x: -20})}>
        <Layer d={0.3}><MorningRoom /></Layer>
        <Rays x={40} y={300} w={520} h={720} color="#FFF4D0" o={0.4} />
        <Layer d={1}><H x={-210} y={260} w={1500} expr="smile" talk turn={0.3} prop="phoneEar" poses={[{t: 0, h: 'phoneEar'}]} /></Layer>
        <Badge8 at={wt(12, 'tekap')} text="SKRIN BERSIH ✓" y={1200} color="#2F5D46" />
      </Shot8>
    ),
  },
  /* #6 weekly photo — phone camera POV */
  {
    from: L.h6,
    to: L.h6b,
    title: 'Gambar Tiap Minggu',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.h6, L.h6b, {s: 1.0}, {s: 1.05})}>
        <Layer d={0.3}><MorningRoom /></Layer>
        <Rays x={40} y={300} w={520} h={720} color="#FFF4D0" o={0.45} />
        <Layer d={1}><H x={-210} y={300} w={1500} expr={t > wt(13, 'gambar') ? 'grin' : 'smile'} turn={-0.1} /></Layer>
        <CamUI t={t} shot={t > wt(13, 'gambar') && t < wt(13, 'gambar') + 0.25 ? 1 : 0} />
        <Badge8 at={wt(13, 'cahaya')} text="CAHAYA SAMA" y={1260} />
      </Shot8>
    ),
  },
  {
    from: L.h6b,
    to: L.cb,
    title: 'Senang Nampak Beza',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.h6b, L.cb, {s: 1.1}, {s: 1.0})}>
        <Layer d={0.2}><MorningRoom /></Layer>
        <Layer d={1}>
          <HawaGrid t={t} t0={L.h6b + 0.06} />
        </Layer>
      </Shot8>
    ),
  },
  /* callback */
  {
    from: L.cb,
    to: L.hero,
    title: 'Masih Ingat?',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.cb, L.hero, {s: 1.0}, {s: 1.15, y: 60})}>
        <Layer d={0.3}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}><H expr={t > 39.24 ? 'grin' : 'wink'} prop={t > 39.24 ? 'boxOpen' : 'box7'} poses={[{t: 0, h: 'hold'}]} talk /></Layer>
        <Layer d={1.5}><LivingFront /></Layer>
      </Shot8>
    ),
  },
  /* #7 3D hero */
  {from: L.hero, to: L.ing, title: 'Y.O.U AcnePlus', three: 'hero', draw: () => null},
  /* ingredients — exactly as the VO says */
  {
    from: L.ing,
    to: L.ben,
    title: 'Spot Care Pro Serum',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.ing, L.ben, {s: 1.0}, {s: 1.1})}>
        <Layer d={0.3}><div style={{position: 'absolute', inset: 0, filter: 'blur(9px)'}}><BathWall mirror={false} win /></div></Layer>
        <Rays x={40} y={180} w={300} h={420} color="#FFF1CC" o={0.4} />
        <Layer d={1}>
          <div style={{position: 'absolute', left: 400, top: 330}}><TubePhoto src={TUBE} h={680} rot={-4} /></div>
        </Layer>
        <Chips items={[[wt(18, '4'), '4% NIACINAMIDE', '#3F8F26'], [wt(19, '4d'), '4D CENTELLA', '#2F5D46']]} y={1050} />
        <Chips items={[[wt(20, 'acnextract'), 'ACNEXTRACT™', BURG], [wt(20, '6'), '6 TINDAKAN ANTI-JERAWAT', '#B07A1E']]} y={1150} />
      </Shot8>
    ),
  },
  /* benefits: Hawa dabs it on a spot (close-up) */
  {
    from: L.ben,
    to: L.cta,
    title: 'Titik Pada Jerawat',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.ben, L.cta, {s: 1.1, y: 60}, {s: 1.0, y: 0})}>
        <Layer d={0.3}><div style={{position: 'absolute', inset: 0, filter: 'blur(9px)'}}><BathWall /></div></Layer>
        <Layer d={1}><H x={-360} y={80} w={1800} expr="smile" turn={0.25} prop="tube" spots={1 - 0.6 * ease(lin(t, L.ben + 1, L.cta))} poses={[{t: 0, h: 'pick'}]} /></Layer>
        <Chips
          items={[
            [wt(21, 'unclog'), 'UNCLOG PORES', '#2F5D46'],
            [wt(21, 'kurangkan'), 'KURANG MINYAK', '#6B4A2A'],
            [wt(22, 'tenangkan'), 'TENANGKAN KULIT', '#3F8F26'],
            [wt(22, 'kuatkan'), 'KUATKAN SKIN BARRIER', BURG],
          ]}
          y={1100}
        />
      </Shot8>
    ),
  },
  /* CTA */
  {
    from: L.cta,
    to: HAWA8_S + 1,
    title: 'Kau Nak Mula Nombor Berapa?',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.cta, HAWA8_S, {s: 1.12, y: 40}, {s: 1.0, y: 0})}>
        <Layer d={0.3}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}>
          <H x={-120} y={500} w={900} expr="grin" talk={t < 57.7} turn={0.2} poses={[{t: 0, h: 'wave'}, {t: wt(24, 'tekan'), h: 'pointDown'}]} />
          <div style={{position: 'absolute', left: 690, top: 560}}><TubePhoto src={TUBE} h={720} rot={4} /></div>
        </Layer>
        <Layer d={1.5}><LivingFront /></Layer>
        <div style={{position: 'absolute', left: 620, top: 1290}}>
          <Pop8 at={wt(24, 'tekan')}><BeliBag size={250} /></Pop8>
        </div>
        <div style={{position: 'absolute', left: 870, top: 1370}}>
          <Pop8 at={wt(24, 'tekan') + 0.1}><DownArrow /></Pop8>
        </div>
      </Shot8>
    ),
  },
];

const DIA: [number, number][] = [
  [L.h1, 1],
  [L.h2, 2],
  [L.h3, 3],
  [L.h4, 4],
  [L.h5, 5],
  [L.h6, 6],
  [L.hero, 7],
];
const SFX: [string, number, number][] = [
  ['sfx3', L.box + 0.3, 0.4], // box pops open
  ...DIA.map(([at]) => ['sfx3', at, 0.28] as [string, number, number]), // progress tick
  ['sfx3', wt(13, 'gambar'), 0.35], // camera shutter
  ['sfx4', L.hero, 0.45], // hero reveal
  ['sfx3', wt(24, 'tekan'), 0.7], // beg kuning
];

/* ---------- 2D "renderer" passes: emissive bloom + ACES filmic tone mapping as one SVG filter,
   and a procedural surface (fbm noise height → bump-lit diffuse + roughness-modulated specular) ---------- */
const ACES_EXPOSURE = 0.8;
const aces = (x: number) => (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
const acesTable = Array.from({length: 33}, (_, i) => {
  const lin = Math.pow(i / 32, 2.2);
  const y = (aces(lin * ACES_EXPOSURE) / aces(ACES_EXPOSURE)) * 0.97;
  const srgb = Math.pow(Math.min(1, Math.max(0, y)), 1 / 2.2);
  return (0.5 * (i / 32) + 0.5 * srgb).toFixed(4);
}).join(' ');
const PostDefs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <filter id="h8post" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feComponentTransfer in="SourceGraphic" result="bright">
        <feFuncR type="linear" slope={5} intercept={-4.3} />
        <feFuncG type="linear" slope={5} intercept={-4.3} />
        <feFuncB type="linear" slope={5} intercept={-4.3} />
      </feComponentTransfer>
      <feGaussianBlur in="bright" stdDeviation={22} result="glow" />
      <feComposite in="SourceGraphic" in2="glow" operator="arithmetic" k1={0} k2={1} k3={0.3} k4={0} result="bloomed" />
      <feComponentTransfer in="bloomed">
        <feFuncR type="table" tableValues={acesTable} />
        <feFuncG type="table" tableValues={acesTable} />
        <feFuncB type="table" tableValues={acesTable} />
      </feComponentTransfer>
    </filter>
  </svg>
);
const Surface: React.FC<{az?: number; night?: boolean}> = ({az = 200, night}) => (
  <AbsoluteFill style={{mixBlendMode: 'overlay', opacity: 0.24, pointerEvents: 'none'}}>
    <svg width={1080} height={1920}>
      <filter id={`h8surf${az}`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={4} seed={7} result="height" />
        <feTurbulence type="fractalNoise" baseFrequency="0.004" numOctaves={2} seed={11} result="roughness" />
        <feDiffuseLighting in="height" surfaceScale={2.2} diffuseConstant={1} lightingColor={night ? '#9FB0FF' : '#FFE6B8'} result="diffuse">
          <feDistantLight azimuth={az} elevation={38} />
        </feDiffuseLighting>
        <feSpecularLighting in="height" surfaceScale={2.2} specularConstant={0.9} specularExponent={22} lightingColor="#FFFFFF" result="spec">
          <feDistantLight azimuth={az} elevation={38} />
        </feSpecularLighting>
        <feComposite in="spec" in2="roughness" operator="arithmetic" k1={1.4} k2={0} k3={0} k4={0} result="specR" />
        <feComposite in="diffuse" in2="specR" operator="arithmetic" k1={0} k2={1} k3={0.6} k4={0} />
      </filter>
      <rect width={1080} height={1920} filter={`url(#h8surf${az})`} />
    </svg>
  </AbsoluteFill>
);

export const Hawa8Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  const shot = SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];
  let active = 0;
  let changedAt = -9;
  for (const [at, n] of DIA)
    if (t >= at) {
      active = n;
      changedAt = at;
    }
  const texOk = useYouTex();
  const hero = !!shot.three;
  const fade = interpolate(t, [0, 0.25], [1, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#2B1D14', overflow: 'hidden'}}>
      <PostDefs />
      {hero ? (
        texOk && <ThreeCanvas width={width} height={height} camera={{fov: 38, position: [0, 1, 2.6], near: 0.05, far: 100}} gl={{antialias: true, preserveDrawingBuffer: true}}>
          {shot.three === 'hero' ? <Hero3D t={t} t0={L.hero} /> : <Box3D t={t} t0={L.box} t1={L.h1} />}
        </ThreeCanvas>
      ) : (
        <AbsoluteFill style={{filter: 'url(#h8post)'}}>
          <FogCtx.Provider value={{k: shot.night ? 0.22 : 0.16, color: shot.night ? '#2E3458' : '#F6DDB2'}}>{shot.draw(t)}</FogCtx.Provider>
          <Surface night={shot.night} />
          <Motes n={22} />
        </AbsoluteFill>
      )}
      <Finish night={shot.night} warm={hero ? 0.6 : shot.night ? 0.5 : 1} />
      <Flash t={t} at={wt(13, 'gambar')} color="#FFFFFF" />
      <Flash t={t} at={39.24} color="#FFF1C8" dur={0.4} />
      <Flash t={t} at={L.hero} color="#FFE6B0" dur={0.3} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(30,14,4,0.55) 0%, rgba(30,14,4,0) 22%)'}} />
      <Title8 text={shot.title} />
      <Diamonds active={t >= L.cta ? 7 : active} all={t >= L.cta} t={t} changedAt={changedAt} />
      {shot.three === 'box' && <Badge8 at={L.box + 0.6} text="NOMBOR 7?" y={1200} />}
      {shot.three === 'hero' && <Badge8 at={L.hero + 0.6} text="Y.O.U ACNEPLUS SPOT CARE PRO SERUM" y={1250} size={38} />}
      {t >= L.ing && t < L.cta && <Micro text="Kesan berbeza bagi setiap individu" />}
      <Caption8 t={t} words={words} y={t > 57 ? 1560 : 1400} />
      {watermark && (
        <div style={{transform: 'translateY(-34px) scale(0.85)'}}>
          <Handle3 text={watermark} opacity={watermarkOpacity} />
        </div>
      )}
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile('hawa8/voice.mp3')} />
      {SFX.map(([s, at, v], i) => (
        <Sequence key={i} from={Math.round(at * 30)} durationInFrames={90}>
          <Audio src={staticFile(`alltou/${s}.mp3`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
