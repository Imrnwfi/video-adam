// Belloss5 — Style 5 (oyster_crabb): Belloss Fiber ad. 8 beats from the user's script:
// gut push-in (stool stuck) → macro pan (hardens, water pulled out, failed squeeze) → pull-back through a translucent
// body (toxin mist, hunched, nauseous) → whip-pan to a fresh studio (box spins in) → 360° orbit of the drink with exploded
// fruit dropping in → sachet pour + dive back into the gut (flow clears it, gut turns pink) → floating box + sachet + HALAL
// → push-in, box tilts with light sweep, yellow bag bounces. Claims only as the VO says them.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, continueRender, delayRender, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {camPath, Cam, Env, H, Key, makeCam, Post, W} from './s5/world5';
import {Backdrop, Body, BOX, FRUITS, fruitPos, GLASS_X, GlassSet, Gut, gutFrame, LIQ_Y, ProductBox, Sachet, ss, Studio, STUDIO_X, U_BEND} from './s5/gut5';
import {Stickman} from './s5/Stickman';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';
import captions from './captions-belloss5.json';

export const BELLOSS5_S = 52.4;
type Word = {text: string; start: number; end: number};
const words = captions as Word[];
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const A3 = (v: THREE.Vector3): [number, number, number] => [v.x, v.y, v.z];

const B = gutFrame(U_BEND);
const at = (du: number, off: [number, number, number] = [0, 0, 0]) => {
  const f = gutFrame(U_BEND + du);
  return A3(f.p.clone().add(V(...off)));
};

type Shot = {from: number; to: number; env: Env; keys?: Key[]; cam?: (t: number) => Cam; shake?: (t: number) => number};
const SX = STUDIO_X,
  GX = GLASS_X;
const glassOrbit = (t: number): Cam => {
  const a = ((t - 26.58) / 10.16) * Math.PI * 2;
  return {pos: V(GX + Math.sin(a) * 7.6, 3.9 + 0.3 * Math.sin(a * 2), Math.cos(a) * 7.6), look: V(GX, 2.75, 0), fov: 42};
};
const flowFront = (t: number) => ss(38.8, 40.4, t) * (U_BEND + 0.03) + ss(41.0, 42.3, t) * (1.1 - U_BEND - 0.03);
const SHOTS: Shot[] = [
  // 1 push-in to the stuck stool
  {
    from: 0,
    to: 4.9,
    env: 'gut',
    keys: [
      [0, [0.5, 0.6, 30], [0.4, 0.4, 0], 40],
      [1.9, at(-0.02, [-0.6, 0.8, 11]), at(0, [0, 0, -0.3]), 38],
      [4.9, at(-0.03, [-0.15, 0.4, 4.6]), at(-0.02, [0, -0.05, -0.4]), 38],
    ],
    shake: (t) => 0.025 * ss(2.6, 3.4, t),
  },
  // 2 macro pan along the wall
  {
    from: 4.9,
    to: 10.7,
    env: 'gut',
    keys: [
      [4.9, at(-0.11, [0.5, 0.6, 3.6]), at(-0.09, [0, 0, -0.5]), 36],
      [7.2, at(-0.075, [0.45, 0.55, 3.4]), at(-0.055, [0, 0, -0.5]), 36],
      [9.2, at(-0.05, [0.35, 0.4, 3.4]), at(-0.03, [0, 0, -0.5]), 36],
      [10.7, at(-0.035, [0.2, 0.3, 3.6]), at(-0.03, [0, 0, -0.45]), 36],
    ],
    shake: (t) => 0.02 + 0.05 * (Math.exp(-Math.max(0, t - 8.8) * 6) * (t > 8.8 ? 1 : 0) + Math.exp(-Math.max(0, t - 10.0) * 6) * (t > 10.0 ? 1 : 0)),
  },
  // 3 pull-back through the body
  {
    from: 10.7,
    to: 18.76,
    env: 'dull',
    keys: [
      [10.7, at(-0.035, [0.2, 0.3, 3.6]), at(-0.03, [0, 0, -0.45]), 36],
      [11.4, [2.6, 2.0, 16], [1.4, 1.6, 0], 38],
      [12.6, [0, 7, 88], [0, 7, 0], 40],
      [18.76, [16, 9, 84], [0, 7.5, 0], 40],
    ],
  },
  // 3b slow orbit, then whip-pan
  {
    from: 18.76,
    to: 23.76,
    env: 'dull',
    keys: [
      [18.76, [16, 9, 84], [0, 7.5, 0], 40],
      [23.35, [-14, 8, 82], [0, 7.0, 0], 40],
      [23.76, [-14, 8, 82], [70, 6.0, 30], 40],
    ],
  },
  // 4 fresh studio: box spins in
  {
    from: 23.76,
    to: 26.58,
    env: 'fresh',
    keys: [
      [23.76, [SX + 0.9, 2.3, 7.4], [SX, 1.6, 0], 40],
      [26.58, [SX + 0.35, 1.9, 5.8], [SX, 1.5, 0], 40],
    ],
  },
  // 5 orbit 360 around the drink
  {from: 26.58, to: 36.74, env: 'fresh', cam: glassOrbit},
  // 6a sachet pour → dive into the drink
  {
    from: 36.74,
    to: 38.8,
    env: 'fresh',
    keys: [
      [36.74, [GX + 1.4, 4.0, 6.4], [GX + 0.2, 3.2, 0], 40],
      [37.9, [GX + 0.6, 3.7, 3.8], [GX + 0.1, 2.9, 0], 40],
      [38.35, [GX + 0.2, 3.3, 1.6], [GX, LIQ_Y, 0], 42],
      [38.8, [GX, 2.3, 0.25], [GX, 1.0, 0], 44],
    ],
  },
  // 6b tracking the flow through the gut
  {
    from: 38.8,
    to: 42.4,
    env: 'gut',
    cam: (t) => {
      const u = Math.max(0.0, Math.min(0.97, flowFront(t) - 0.05));
      const f = gutFrame(u);
      const g = gutFrame(Math.min(1, u + 0.04));
      const track = {pos: f.p.clone().add(f.n.clone().multiplyScalar(0.35)).add(V(0, 0, 4.4)), look: g.p.clone().add(V(0, 0, -0.4)), fov: 40};
      const wide = {pos: V(0.5, 0.4, 25), look: V(0.4, 0.3, 0), fov: 40};
      const k = ss(41.5, 42.35, t);
      return {pos: track.pos.lerp(wide.pos, k), look: track.look.lerp(wide.look, k), fov: 40};
    },
  },
  // 7 floating box + sachet + halal
  {
    from: 42.4,
    to: 47.12,
    env: 'fresh',
    keys: [
      [42.4, [SX + 0.2, 2.1, 7.6], [SX - 0.1, 1.75, 0], 40],
      [47.12, [SX - 0.1, 2.05, 7.2], [SX - 0.1, 1.7, 0], 40],
    ],
  },
  // 8 push-in towards the yellow bag
  {
    from: 47.12,
    to: 99,
    env: 'fresh',
    keys: [
      [47.12, [SX - 0.05, 1.3, 8.4], [SX - 0.05, 0.6, 0], 46],
      [51.8, [SX - 0.05, 1.1, 7.6], [SX - 0.05, 0.55, 0], 46],
    ],
  },
];
const PATHS = SHOTS.map((s) => (s.keys ? camPath(s.keys) : null));
const camAt = (t: number) => {
  const i = Math.max(0, SHOTS.findIndex((s) => t >= s.from && t < s.to));
  const s = SHOTS[i];
  const c0 = s.cam ? s.cam(t) : PATHS[i]!(t);
  const sh = s.shake?.(t) ?? 0;
  const c = sh ? {pos: c0.pos.clone().add(V(Math.sin(t * 37) * sh, Math.sin(t * 29) * sh, 0)), look: c0.look.clone().add(V(Math.sin(t * 31) * sh, Math.sin(t * 23) * sh, 0)), fov: c0.fov} : c0;
  return {shot: s, cam: c};
};

/* ---------- 3D world ---------- */
const lerpC = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, k))).getHexString();
const GlSetup: React.FC = () => {
  const {gl} = useThree();
  React.useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.VSMShadowMap;
  }, [gl]);
  return null;
};
const boxState = (t: number) => {
  // spin-in (23.76), float (42.4), tilt toward viewer (47.12)
  const e = 1 - Math.pow(1 - ss(23.76, 24.9, t), 3);
  const spin = -0.38 - (1 - e) * Math.PI * 2.5;
  const drop = (1 - ss(23.76, 24.5, t)) * 3.2 - Math.sin(ss(24.4, 24.9, t) * Math.PI) * 0.12;
  const float = t > 42.4 ? 0.12 + Math.sin(t * 1.8) * 0.07 : 0;
  const tilt = ss(47.2, 47.9, t);
  const x = t > 47.12 ? SX - 0.35 : SX;
  return {pos: V(x, 1.44 + 0.3 + drop + float - 0.3, 0), rot: [0.12 * tilt, spin + (t > 42.4 ? Math.sin(t * 0.9) * 0.12 : 0) + tilt * 0.26, -0.05 * tilt] as [number, number, number], scale: t >= 26.58 ? 1 : Math.max(0.001, ss(23.76, 24.2, t))};
};
const sweepAt = (t: number) => {
  for (const s of [25.2, 47.5, 50.3]) if (t >= s && t < s + 0.9) return (t - s) / 0.9;
  return -1;
};
const sachetState = (t: number) => {
  const k = ss(42.8, 43.7, t);
  const p = V(SX - 0.1, 2.5 + 1.4 * Math.sin(k * Math.PI * 0.9), 0).lerp(V(SX - 0.62, 3.15, 1.2), k);
  p.y += Math.sin(t * 2.2) * 0.08 * k;
  return {p, rot: [0.2, -0.5 + k * 0.7 + Math.sin(t * 1.3) * 0.15, 0.35 - k * 0.5 + Math.sin(t * 1.7) * 0.08] as [number, number, number], k};
};

const World3: React.FC<{t: number; front: HTMLImageElement; side: HTMLImageElement}> = ({t, front, side}) => {
  const {shot, cam} = camAt(t);
  const env = shot.env;
  // gut state
  const stoolU = 0.15 + (U_BEND - 0.16) * (1 - Math.pow(1 - ss(0.2, 3.4, t), 2)) + Math.sin(t * 7) * 0.002 * ss(3.4, 4, t);
  const pinch1 = Math.sin(ss(8.0, 9.0, t) * Math.PI) * 0.38,
    pinch2 = Math.sin(ss(9.3, 10.3, t) * Math.PI) * 0.38;
  const pushK = ss(40.7, 42.2, t);
  const pinchGood = t > 40.6 ? Math.sin(Math.min(1, pushK * 1.2) * Math.PI) * 0.3 : 0;
  const pinchU = t > 40.6 ? U_BEND - 0.06 + pushK * 0.85 : t > 9.2 ? U_BEND - 0.14 + ss(9.3, 10.0, t) * 0.08 : U_BEND - 0.14 + ss(8.0, 8.7, t) * 0.08;
  const gut = {
    t,
    stoolU,
    dark: ss(6.0, 9.0, t),
    hard: ss(6.4, 9.4, t),
    water: ss(7.0, 7.4, t) * (1 - ss(10.2, 10.7, t)),
    pinchU,
    pinch: pinch1 + pinch2 + pinchGood,
    heal: ss(40.2, 41.6, t),
    flow: t > 38.8 && t < 42.4 ? flowFront(t) : -1,
    soft: ss(39.8, 40.6, t),
    exitK: pushK * 1.7,
  };
  const bodyK = ss(11.0, 11.9, t);
  let bg: [string, string];
  if (env === 'gut') bg = t > 38 ? [lerpC('#2A0A10', '#5A2232', gut.heal), lerpC('#120306', '#2E0E18', gut.heal)] : ['#2A0A10', '#120306'];
  else if (env === 'dull') bg = [lerpC('#2A0A10', '#5C6472', ss(10.9, 11.8, t)), lerpC('#120306', '#22262E', ss(10.9, 11.8, t))];
  else bg = ['#F4FCF6', '#A9DDB8'];
  const bs = boxState(t);
  const sa = sachetState(t);
  const inStudio = (t >= 23.76 && t < 26.58) || t >= 42.4;
  const inGlass = t >= 26.58 && t < 38.8;
  return (
    <>
      <GlSetup />
      <Backdrop top={bg[0]} bot={bg[1]} />
      <Post cam={cam} env={env} t={t} />
      {(env === 'gut' || env === 'dull') && (
        <>
          <hemisphereLight args={['#FFE8E4', '#3A0E10', 0.7]} />
          <directionalLight position={[4, 8, 12]} intensity={1.6} color="#FFF2EA" />
          <pointLight position={[B.p.x - 1, B.p.y + 1.5, 3]} intensity={env === 'gut' ? 14 : 0} distance={12} color="#FFD6C8" />
          <directionalLight position={[-8, 4, 6]} intensity={0.5} color="#FFB0B8" />
          {env === 'dull' && <directionalLight position={[-30, 40, -40]} intensity={1.2} color="#CFE0FF" />}
          <Gut {...gut} />
          {env === 'dull' && <Body t={t} k={bodyK} hunch={ss(12.6, 13.8, t)} toxin={ss(12.2, 13.4, t) * (0.6 + 0.4 * ss(15.1, 16.0, t))} />}
        </>
      )}
      {env === 'fresh' && (
        <>
          <hemisphereLight args={['#FFFFFF', '#CFE8D2', 0.65]} />
          <directionalLight position={[inStudio ? SX + 4 : GX + 4, 8, 6]} intensity={2.0} color="#FFF8EE" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-radius={8} shadow-bias={-0.0005}>
            <object3D attach="target" position={[inStudio ? SX : GX, 0, 0]} />
          </directionalLight>
          {/* rim lights */}
          <pointLight position={[inStudio ? SX - 2.2 : GX - 2.5, 3.2, -2.2]} intensity={18} distance={9} color="#9BFFC0" />
          <pointLight position={[inStudio ? SX + 2.2 : GX + 2.5, 3.0, -2.0]} intensity={14} distance={9} color="#FFFFFF" />
          {inStudio && (
            <>
              <Studio t={t} />
              <group position={A3(bs.pos)} rotation={bs.rot} scale={bs.scale}>
                <ProductBox front={front} side={side} sweep={sweepAt(t)} />
              </group>
              {t > 42.8 && (
                <group position={A3(sa.p)} rotation={sa.rot} scale={Math.max(0.001, ss(42.8, 43.1, t))}>
                  <Sachet />
                </group>
              )}
            </>
          )}
          {inGlass && (
            <>
              <GlassSet t={t} show={1} fruitsK={ss(26.7, 27.3, t)} swirl={ss(37.0, 37.6, t)} pour={ss(37.0, 37.3, t) * (1 - ss(38.3, 38.6, t))} />
              {t > 36.74 && (
                <group position={[GX + 0.75, 3.75, 0.1]} rotation={[0.1, -0.3, 2.2]} scale={Math.max(0.001, ss(36.74, 37.0, t))}>
                  <Sachet />
                </group>
              )}
            </>
          )}
        </>
      )}
    </>
  );
};

/* ---------- 2D overlay helpers ---------- */
const proj = (cam: THREE.PerspectiveCamera, p: THREE.Vector3) => {
  const q = p.clone().project(cam);
  return {x: ((q.x + 1) / 2) * W, y: ((1 - q.y) / 2) * H, behind: p.clone().applyMatrix4(cam.matrixWorldInverse).z > 0};
};
const Caption5: React.FC<{t: number}> = ({t}) => {
  const chunks: {text: string; start: number; end: number}[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const n = words[i + 1];
    if (n && w.text.length <= 4 && !/[.,?!]$/.test(w.text) && n.start - w.end < 0.3 && n.text.length <= 9) {
      chunks.push({text: `${w.text} ${n.text}`, start: w.start, end: n.end});
      i++;
    } else chunks.push({text: w.text, start: w.start, end: w.end});
  }
  let cur = '',
    st = 0;
  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i];
    const nextStart = chunks[i + 1]?.start ?? c.end + 0.6;
    if (t >= c.start && t < Math.min(nextStart, c.end + 0.6)) {
      cur = c.text;
      st = c.start;
    }
  }
  if (!cur) return null;
  const k = Math.min(1, (t - st) / 0.12);
  return <div style={{position: 'absolute', left: 0, right: 0, top: t > 47.12 ? 1075 : 1300, textAlign: 'center', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 78, color: '#fff', WebkitTextStroke: '7px #111', paintOrder: 'stroke fill', textShadow: '0 4px 10px rgba(0,0,0,0.6)', transform: `scale(${0.8 + 0.2 * k})`}}>{cur}</div>;
};
const Pill: React.FC<{t: number; at: number; until: number; x: number; y: number; text: string; color: string; size?: number}> = ({t, at, until, x, y, text, color, size = 52}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (t < at || t > until) return null;
  const s = spring({frame: f - Math.round(at * fps), fps, config: {damping: 11, mass: 0.5}});
  const out = interpolate(t, [until - 0.2, until], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s * out})`}}>
      <div style={{background: color, color: '#fff', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: size, padding: '8px 28px', borderRadius: 999, border: '6px solid #141414', boxShadow: '0 8px 0 rgba(0,0,0,0.3)', whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};
const Halal: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (t < 46.2) return null;
  const s = spring({frame: f - Math.round(46.26 * fps), fps, config: {damping: 9, mass: 0.6}});
  const sw = ((t - 46.5) % 2.2) / 0.7;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${(1 - s) * -40 + Math.sin(t * 2) * 4}deg)`}}>
      <div style={{position: 'relative', width: 210, height: 210, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #5FD07A, #1E8E3E 70%)', border: '8px solid #fff', boxShadow: '0 10px 24px rgba(0,60,20,0.35), inset 0 0 0 6px #16752F', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
        <div style={{fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 52, color: '#fff', letterSpacing: 2, textShadow: '0 3px 0 rgba(0,0,0,0.25)'}}>HALAL</div>
        {sw >= 0 && sw <= 1 && <div style={{position: 'absolute', top: -40, left: -120 + sw * 380, width: 60, height: 300, background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.7), rgba(255,255,255,0))', transform: 'rotate(25deg)'}} />}
      </div>
    </div>
  );
};
const Flash: React.FC<{t: number; a: number; b: number; c: number; color: string; max?: number}> = ({t, a, b, c, color, max = 1}) => {
  const o = t < a || t > c ? 0 : t < b ? (t - a) / (b - a) : 1 - (t - b) / (c - b);
  return o > 0 ? <AbsoluteFill style={{background: color, opacity: o * max}} /> : null;
};
const Whip: React.FC<{t: number}> = ({t}) => {
  const u = (t - 23.45) / 0.5;
  if (u <= 0 || u >= 1) return null;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {Array.from({length: 14}, (_, i) => (
        <div key={i} style={{position: 'absolute', top: (i / 14) * 1920 + ((i * 37) % 60), left: -1400 + u * 3200 + ((i * 131) % 400), width: 1200, height: 60 + ((i * 53) % 80), background: `linear-gradient(90deg, rgba(255,255,255,0), ${i % 2 ? 'rgba(190,240,200,0.85)' : 'rgba(255,255,255,0.9)'}, rgba(255,255,255,0))`, filter: 'blur(6px)'}} />
      ))}
      <AbsoluteFill style={{background: '#F4FFF6', opacity: Math.sin(u * Math.PI) * 0.85}} />
    </AbsoluteFill>
  );
};

const SFX: [string, number, number, number?][] = [
  ['squish', 3.3, 0.45],
  ['squish', 8.6, 0.35],
  ['sparkle', 23.9, 0.35],
  ['splash', 32.8, 0.4],
  ['splash', 33.64, 0.35],
  ['splash', 34.42, 0.35],
  ['splash', 35.26, 0.4],
  ['pour', 37.0, 0.3, 1.6],
  ['pour', 39.0, 0.28, 2.8],
  ['pop', 46.26, 0.55],
  ['pop', 50.5, 0.5],
];

export const Belloss5Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  const [imgs, setImgs] = React.useState<{front: HTMLImageElement; side: HTMLImageElement} | null>(null);
  React.useEffect(() => {
    const h = delayRender('box textures');
    const load = (src: string) =>
      new Promise<HTMLImageElement>((res) => {
        const im = new Image();
        im.onload = () => res(im);
        im.src = staticFile(src);
      });
    Promise.all([load('belloss5/front.jpg'), load('belloss5/side.jpg')]).then(([front, side]) => {
      setImgs({front, side});
      continueRender(h);
    });
  }, []);
  const {cam} = camAt(t);
  const pcam = makeCam(cam);
  // fruit labels
  const labels = FRUITS.map((fr, i) => {
    if (t < fr.at - 0.15 || t > fr.at + 1.9) return null;
    const fp = fruitPos(Math.min(t, fr.at + 0.55), i);
    const s = proj(pcam, fp.p.clone().add(V(0, 0.15, 0)));
    if (s.behind) return null;
    const side = i % 2 ? 1 : -1;
    return <Pill key={fr.kind} t={t} at={fr.at - 0.1} until={fr.at + 1.9} x={Math.min(900, Math.max(180, s.x + side * 210))} y={s.y - 40 - i * 10} text={fr.label} color={fr.color} size={46} />;
  });
  const bs = boxState(t);
  const corner = proj(pcam, bs.pos.clone().add(V(BOX.w / 2 - 0.05, BOX.h / 2 - 0.1, BOX.d / 2)));
  const bagBounce = t < 50.5 ? Math.abs(Math.sin((t - 47.3) * 3.2)) * 18 : Math.abs(Math.sin((t - 50.5) * 9)) * 70 * Math.exp(-(t - 50.5) * 2.5);
  const bagIn = spring({frame: f - Math.round(47.3 * fps), fps, config: {damping: 10, mass: 0.6}});
  // stickman at the end (beside the box)
  const stick = (() => {
    if (t < 47.12) return null;
    const foot = proj(pcam, V(SX + 0.85, 0.3, 0.9));
    const head = proj(pcam, V(SX + 0.85, 0.3 + 1.75, 0.9));
    const hp = foot.y - head.y;
    const w = hp / 2;
    const k = spring({frame: f - Math.round(47.3 * fps), fps, config: {damping: 12, mass: 0.5}});
    return (
      <div style={{position: 'absolute', left: foot.x - w / 2, top: foot.y - 2 * w, transform: `scale(${k})`, transformOrigin: '50% 100%', filter: 'saturate(0.96) drop-shadow(0 6px 8px rgba(0,0,0,0.2))'}}>
        <Stickman w={w} expr="happy" outfit="teeOrange" hat="curly" seed={1} talk={t > 50.4} hopAt={50.5} poses={[{t: 47.12, h: 'wave'}, {t: 50.3, h: 'point'}]} />
      </div>
    );
  })();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {imgs && (
        <ThreeCanvas width={width} height={height} camera={{fov: cam.fov, position: [cam.pos.x, cam.pos.y, cam.pos.z], near: 0.1, far: 600}} gl={{antialias: true, preserveDrawingBuffer: true}}>
          <World3 t={t} front={imgs.front} side={imgs.side} />
        </ThreeCanvas>
      )}
      {labels}
      <Pill t={t} at={25.22} until={26.5} x={540} y={300} text="Belloss Fiber" color="#2E9A32" size={64} />
      {!corner.behind && t > 42.4 && <Halal t={t} x={corner.x + 30} y={corner.y - 30} />}
      {stick}
      {t > 47.3 && (
        <div style={{position: 'absolute', left: 540, top: 1385 - bagBounce, transform: `translate(-50%,-50%) scale(${bagIn})`}}>
          <BeliBag size={250} />
        </div>
      )}
      {t > 47.6 && (
        <div style={{position: 'absolute', left: 540, top: 1215, transform: 'translate(-50%,-50%)'}}>
          <DownArrow size={90} />
        </div>
      )}
      <Caption5 t={t} />
      <Whip t={t} />
      <Flash t={t} a={38.5} b={38.8} c={39.15} color="#D8FF8A" max={0.95} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <AbsoluteFill style={{background: '#000', opacity: interpolate(t, [0, 0.3], [1, 0], {extrapolateRight: 'clamp'})}} />
      <Audio src={staticFile('belloss5/voice.mp3')} />
      {SFX.map(([s, a, v, len], i) => (
        <Sequence key={i} from={Math.round(a * fps)} durationInFrames={Math.round((len ?? 2.2) * fps)}>
          <Audio src={staticFile(`belloss5/sfx/${s}.mp3`)} volume={(fr) => v * Math.min(1, Math.max(0, ((len ?? 2.2) * fps - fr) / 10))} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
