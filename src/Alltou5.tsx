// Alltou5 — Style 5 (oyster_crabb): "apa jadi kalau bulu non-stop memanjang?" Day 1 at the mirror → day 7 golden-hour
// panic (friend side-eyes) → day 30 epic outdoors (armpit bun, bird, leaves) → a cheap razor jams and snaps →
// ALLTOU Dual-Head Shaver hero + exploded view (body trimmer, double-ring detail head, 10,000 RPM motor) →
// IPX7 water → six colours lined up → beg kuning. Our own characters + our own 3D model; claims only as the VO says.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {Stickman, StickProps} from './s5/Stickman';
import {camPath, Cam, Env, H, Key, makeCam, W} from './s5/world5';
import {AWorld, ASet, MAC, Shaver3D, ShaverColor, SH_COL, STUDIO, Water} from './s5/alltou5';
import {SPOT} from './s5/house5';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';
import captions from './captions-alltou5.json';

export const ALLTOU5_S = 67.0;
type Word = {text: string; start: number; end: number};
const words = captions as Word[];

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerpV = (a: THREE.Vector3, b: THREE.Vector3, k: number) => a.clone().lerp(b, Math.min(1, Math.max(0, k)));
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (k: number) => k * k * (3 - 2 * k);
const PRODUCT = 'alltou/c3.png';

/* ---------- cast (our own characters) ---------- */
const ME: Partial<StickProps> = {outfit: 'pyjama', hat: 'hair', hatColor: '#2B2320', seed: 2};
const ME7: Partial<StickProps> = {outfit: 'teeYellow', hat: 'hair', hatColor: '#2B2320', seed: 2};
const ME30: Partial<StickProps> = {outfit: 'teeOrange', hat: 'hair', hatColor: '#2B2320', seed: 2};
const MEOK: Partial<StickProps> = {outfit: 'teeBlue', hat: 'hair', hatColor: '#2B2320', seed: 2};
const FRIEND: Partial<StickProps> = {outfit: 'hoodie', hat: 'cap', hatColor: '#2E3A4A', seed: 5};

/* ---------- placing 2D things into the 3D world ---------- */
type Placement = {p: THREE.Vector3; el: (w: number) => React.ReactNode};
const project = (cam: THREE.PerspectiveCamera, p: THREE.Vector3, h: number) => {
  const foot = p.clone().project(cam);
  const head = p.clone().add(V(0, h, 0)).project(cam);
  const camSpace = p.clone().applyMatrix4(cam.matrixWorldInverse);
  if (camSpace.z > -0.3) return null;
  const fx = ((foot.x + 1) / 2) * W,
    fy = ((1 - foot.y) / 2) * H,
    hy = ((1 - head.y) / 2) * H;
  return {fx, fy, hp: fy - hy, depth: -camSpace.z};
};
const LOOK: Record<ASet, string> = {
  room: 'saturate(0.95) drop-shadow(0 6px 8px rgba(0,0,0,0.25))',
  gold: 'sepia(0.16) saturate(1.02) drop-shadow(7px 0 10px rgba(255,160,70,0.45))',
  out: 'sepia(0.2) brightness(0.96) drop-shadow(-8px -2px 12px rgba(255,170,80,0.7))',
  studio: 'brightness(0.98) drop-shadow(-6px 0 10px rgba(80,150,255,0.55)) drop-shadow(6px 0 10px rgba(170,110,255,0.5))',
  macro: 'none',
};
const Placed: React.FC<{cam: THREE.PerspectiveCamera; items: Placement[]; set: ASet}> = ({cam, items, set}) => {
  const list = items
    .map((it, i) => ({it, i, pr: project(cam, it.p, 1.75)}))
    .filter((x) => x.pr && x.pr.hp > 6)
    .sort((a, b) => b.pr!.depth - a.pr!.depth);
  return (
    <>
      {list.map(({it, i, pr}) => {
        const w = pr!.hp / 2.0;
        return (
          <React.Fragment key={i}>
            {set !== 'studio' && (
              <div style={{position: 'absolute', left: pr!.fx - w / 2 + w * 0.14, top: pr!.fy - 2 * w - w * 0.03, filter: `brightness(0) blur(${Math.max(6, w * 0.07)}px)`, opacity: set === 'room' ? 0.07 : 0.1, transform: 'skewX(-8deg) scale(0.92)', transformOrigin: '50% 100%'}}>
                {it.el(w)}
              </div>
            )}
            <div style={{position: 'absolute', left: pr!.fx - w / 2, top: pr!.fy - 2 * w, filter: LOOK[set]}}>{it.el(w)}</div>
          </React.Fragment>
        );
      })}
    </>
  );
};
const char = (p: THREE.Vector3, props: Partial<StickProps>): Placement => ({p, el: (w) => <Stickman {...(props as StickProps)} w={w} />});

/* ---------- overlay UI ---------- */
const sp = (f: number, at: number, fps: number) => spring({frame: f - Math.round(at * fps), fps, config: {damping: 12, mass: 0.5}});
const Pill: React.FC<{at: number; text: string; color: string; size?: number; until?: number}> = ({at, text, color, size = 58, until = 999}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < at * fps || f >= until * fps) return null;
  const s = sp(f, at, fps);
  return (
    <div style={{transform: `scale(${interpolate(s, [0, 1], [0.4, 1])})`, opacity: Math.min(1, s * 2)}}>
      <div style={{background: color, color: '#fff', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: size, padding: '10px 32px', borderRadius: 24, border: '6px solid #141414', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};
const Col: React.FC<{y?: number; children: React.ReactNode; gap?: number}> = ({y = 250, children, gap = 20}) => <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap}}>{children}</div>;
// tear-off calendar page: "HARI n"
const DayCard: React.FC<{at: number; n: number; until?: number; cross?: number}> = ({at, n, until = 999, cross}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  if (t < at || t >= until) return null;
  const s = sp(f, at, fps);
  const cr = cross !== undefined ? lin(t, cross, cross + 0.35) : 0;
  return (
    <div style={{position: 'absolute', top: 150, left: 60}}>
      <div style={{transform: `perspective(800px) rotateX(${(1 - s) * -80}deg) rotate(-6deg) scale(0.78)`, transformOrigin: '50% 0%', width: 300, background: '#FFFDF6', border: '7px solid #141414', borderRadius: 26, boxShadow: '0 12px 0 rgba(0,0,0,0.35)', overflow: 'hidden', position: 'relative'}}>
        <div style={{background: '#E8443A', color: '#fff', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 52, textAlign: 'center', padding: '8px 0', borderBottom: '7px solid #141414'}}>HARI</div>
        <div style={{fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 150, lineHeight: 1.05, textAlign: 'center', color: '#141414'}}>{n}</div>
        {cr > 0 && (
          <svg width={300} height={300} style={{position: 'absolute', left: 0, top: 0}}>
            <path d={`M40 60 L${40 + 220 * cr} ${60 + 200 * cr}`} stroke="#E8261A" strokeWidth={22} strokeLinecap="round" />
            {cr > 0.5 && <path d={`M260 60 L${260 - 220 * (cr - 0.5) * 2} ${60 + 200 * (cr - 0.5) * 2}`} stroke="#E8261A" strokeWidth={22} strokeLinecap="round" />}
          </svg>
        )}
      </div>
    </div>
  );
};
const Caption5: React.FC<{t: number; y?: number}> = ({t, y = 1300}) => {
  const chunks: {text: string; start: number; end: number}[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const n = words[i + 1];
    if (n && w.text.length <= 4 && !/[.,?!]$/.test(w.text) && n.start - w.end < 0.3 && n.text.length <= 9) {
      chunks.push({text: `${w.text} ${n.text}`, start: w.start, end: n.end});
      i++;
    } else chunks.push({text: w.text, start: w.start, end: w.end});
  }
  let cur = '';
  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i];
    const nextStart = chunks[i + 1]?.start ?? c.end + 0.6;
    if (t >= c.start && t < Math.min(nextStart, c.end + 0.6)) cur = c.text;
  }
  if (!cur) return null;
  return <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 78, color: '#fff', WebkitTextStroke: '7px #111', paintOrder: 'stroke fill', textShadow: '0 4px 10px rgba(0,0,0,0.6)'}}>{cur}</div>;
};
const Flash: React.FC<{a: number; b: number; c: number; color?: string; max?: number}> = ({a, b, c, color = '#FFFFFF', max = 1}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const o = t < b ? lin(t, a, b) : 1 - lin(t, b, c);
  if (o <= 0) return null;
  return <AbsoluteFill style={{background: color, opacity: o * max}} />;
};
const Rpm: React.FC<{at: number; until: number}> = ({at, until}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  if (t < at - 0.3 || t >= until) return null;
  const n = Math.round(10000 * ease(lin(t, at - 0.3, at + 0.6)) / 50) * 50;
  const s = sp(f, at - 0.3, 30);
  return (
    <div style={{position: 'absolute', top: 240, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${s})`}}>
      <div style={{background: 'linear-gradient(135deg,#3A2A8C,#1E5ED8)', border: '7px solid #141414', borderRadius: 30, padding: '14px 40px', boxShadow: '0 12px 0 rgba(0,0,0,0.4), 0 0 60px rgba(120,140,255,0.6)', display: 'flex', alignItems: 'baseline', gap: 18}}>
        <div style={{fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 130, color: '#fff', fontVariantNumeric: 'tabular-nums', width: 440, textAlign: 'right'}}>{n.toLocaleString('en-US')}</div>
        <div style={{fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 64, color: '#BFD4FF'}}>RPM</div>
      </div>
    </div>
  );
};

/* ---------- 3D bits placed per shot ---------- */
const ST = (x: number, y: number, z: number): [number, number, number] => [STUDIO.x + x, y, STUDIO.z + z];
const MC = (x: number, y: number, z: number): [number, number, number] => [MAC.x + x, y, MAC.z + z];
const off = (pos: [number, number, number], tgt: [number, number, number], frac: number): [number, number, number] => {
  const d = new THREE.Vector3(...tgt).sub(new THREE.Vector3(...pos));
  const dist = d.length();
  const right = new THREE.Vector3(-d.z, 0, d.x).normalize();
  const sh = frac * dist * Math.tan((22 * Math.PI) / 180) * (1080 / 1920);
  return [tgt[0] + right.x * sh, tgt[1], tgt[2] + right.z * sh];
};
const kick = (at: number, a = 0.06, d = 0.5) => (t: number) => (t > at && t < at + d ? a * (1 - (t - at) / d) : 0);
const orbit = (t0: number, t1: number, c: [number, number, number], r: number, y: number, a0: number, a1: number, fov: number, n = 5): Key[] =>
  Array.from({length: n}, (_, i) => {
    const k = i / (n - 1);
    const a = a0 + (a1 - a0) * k;
    return [t0 + (t1 - t0) * k, [c[0] + Math.sin(a) * r, y, c[2] + Math.cos(a) * r], c, fov] as Key;
  });
const Pedestal: React.FC = () => (
  <group>
    <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.48, 0.52, 0.3, 64]} />
      <meshPhysicalMaterial color="#1A1C26" roughness={0.25} clearcoat={1} metalness={0.3} />
    </mesh>
    <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.48, 0.008, 8, 96]} />
      <meshBasicMaterial color="#8FA8FF" toneMapped={false} />
    </mesh>
  </group>
);
const Hero: React.FC<{t: number; rot?: number; e?: number; head?: 'body' | 'detail'; spin?: number; motor?: number; wet?: number; color?: ShaverColor; ped?: boolean}> = ({t, rot = 0, e = 0, head, spin, motor, wet, color = 'pink', ped = true}) => (
  <group>
    {ped && <Pedestal />}
    <group position={[0, ped ? 0.3 : 0, 0]} rotation={[0, rot, 0]} scale={1.3}>
      <Shaver3D color={color} t={t} e={e} head={head} spin={spin} motor={motor} wet={wet} />
    </group>
  </group>
);
const Tap: React.FC<{p: [number, number, number]; len?: number; sc?: number}> = ({p, len = 0.5, sc = 1}) => (
  <group position={p} scale={sc}>
    <mesh position={[0, 0, -len / 2]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.035, 0.035, len, 20]} />
      <meshPhysicalMaterial color="#C9D0D8" metalness={0.35} roughness={0.2} clearcoat={1} />
    </mesh>
    <mesh position={[0, -0.03, 0]}>
      <cylinderGeometry args={[0.045, 0.04, 0.08, 20]} />
      <meshPhysicalMaterial color="#C9D0D8" metalness={0.35} roughness={0.2} clearcoat={1} />
    </mesh>
  </group>
);
const LINEUP: {c: ShaverColor; at: number; x: number; z: number}[] = [
  {c: 'black', at: 59.93, x: -1.6, z: -0.75},
  {c: 'white', at: 60.47, x: -0.98, z: -1.05},
  {c: 'orange', at: 60.95, x: -0.33, z: -1.2},
  {c: 'purple', at: 61.4, x: 0.33, z: -1.2},
  {c: 'blue', at: 61.7, x: 0.98, z: -1.05},
  {c: 'pink', at: 62.47, x: 1.6, z: -0.75},
];
const Lineup: React.FC<{t: number}> = ({t}) => (
  <group>
    {LINEUP.map((s, i) => {
      const k = Math.min(1, Math.max(0, (t - s.at + 0.05) / 0.45));
      const pop = k <= 0 ? 0 : 1 + Math.sin(k * Math.PI) * 0.12 * (1 - k);
      return (
        <group key={s.c} position={[s.x, 0, s.z]} rotation={[0, -s.x * 0.12 + Math.sin(t * 0.8 + i) * 0.15, 0]} scale={1.5 * ease(k) * pop + 0.0001}>
          <Shaver3D color={s.c} t={t} />
        </group>
      );
    })}
    <pointLight position={[0, 3, 4]} color="#FFF4E8" intensity={0.5} decay={0} />
  </group>
);

/* ---------- shots ---------- */
type Shot = {from: number; to: number; set: ASet; keys: Key[]; items?: (t: number) => Placement[]; ui?: (t: number) => React.ReactNode; shake?: (t: number) => number; blur?: (t: number) => number; s3d?: (t: number) => React.ReactNode; macro?: (t: number) => {grow: number; cutX?: number; wind?: number; razor?: {x: number; broke: number; jam: number} | null; trimmer?: {x: number} | null}; spot?: (t: number) => number; cone?: number; leaves?: boolean; post?: Env; house?: {wardrobe?: number; clock?: number}};
const M = SPOT.mirror; // (-2.3, 0, -2.4)
const B = SPOT.bathSink; // (0.55, 0, -2.5)
const R7 = V(-3.4, 0, -1.8); // day 7, bedroom centre
const FR7 = V(-1.75, 0, -3.05); // friend by the bathroom doorway
const O = V(0.5, 0, 4.6); // day 30, front path
const FR30 = V(-1.9, 0, 2.7);
const SHOWER = V(-0.5, 0, -2.95);
const P3 = (v: THREE.Vector3, y = 0): [number, number, number] => [v.x, v.y + y, v.z];
// trimmer sweep along the forearm (41.05–42.95)
const trimX = (t: number) => -4.2 + 8.0 * ease(lin(t, 41.05, 42.95));

const SHOTS: Shot[] = [
  /* 0:00 HOOK — fast push into the skin, hairs shoot up like fertilised grass */
  {
    from: 0,
    to: 2.62,
    set: 'macro',
    shake: (t) => kick(1.32, 0.05, 0.6)(t) + 0.004,
    keys: [
      [0, MC(0.6, 2.9, 4.6), MC(0, 0.1, 0), 40],
      [1.3, MC(0.3, 1.25, 2.3), MC(0, 0.35, 0), 36],
      [2.62, MC(0.15, 0.9, 1.75), MC(0, 0.45, 0), 34],
    ],
    macro: (t) => ({grow: ease(lin(t, 0.15, 1.6)) * 0.9, wind: 0.1}),
    ui: () => (
      <Col y={260}>
        <Pill at={1.32} text="BULU NON-STOP?!" color="#E8443A" size={66} />
      </Col>
    ),
  },
  /* DAY 1 — slow orbit from the mirror's side round to his face */
  {
    from: 2.62,
    to: 5.1,
    set: 'room',
    keys: [
      [2.62, [-1.2, 1.5, -0.95], off([-1.2, 1.5, -0.95], P3(M, 1.0), 0.1), 50],
      [5.1, [-2.0, 1.45, 1.3], off([-2.0, 1.45, 1.3], P3(M, 1.0), 0.15), 42],
    ],
    items: (t) => [char(M, {...ME, fur: 0.12, expr: t > 4.2 ? 'smug' : 'neutral', poses: [{t: 0, h: 'down'}, {t: 4.1, h: 'pitUp'}], look: -1})],
    ui: () => <DayCard at={2.74} n={1} until={5.1} />,
  },
  /* tilt down the body: fine fuzz on armpit, arm, legs */
  {
    from: 5.1,
    to: 7.55,
    set: 'room',
    keys: [
      [5.1, [-1.95, 1.4, -0.3], [-2.25, 1.25, -2.4], 40],
      [6.3, [-1.95, 1.0, -0.35], [-2.25, 0.85, -2.4], 40],
      [7.55, [-1.95, 0.6, -0.4], [-2.25, 0.5, -2.4], 40],
    ],
    items: () => [char(M, {...ME, fur: 0.14, expr: 'think', poses: [{t: 0, h: 'pitUp'}, {t: 6.4, h: 'hips'}], look: -1})],
  },
  /* "eh tak apa lah, nanti-nanti je cukur" — shrugs it off */
  {
    from: 7.55,
    to: 11.62,
    set: 'room',
    keys: [
      [7.55, [-1.5, 1.45, 0.6], off([-1.5, 1.45, 0.6], P3(M, 1.0), -0.2), 44],
      [11.62, [-1.85, 1.4, -0.3], off([-1.85, 1.4, -0.3], P3(M, 1.05), -0.2), 38],
    ],
    items: (t) => [char(M, {...ME, fur: 0.14, expr: t > 8.9 ? 'laugh' : 'smug', poses: [{t: 0, h: 'hips'}, {t: 8.95, h: 'wave'}, {t: 10.4, h: 'hips'}], talk: t > 8.9 && t < 11.4, tilt: t > 8.9 ? 8 : 0})],
  },
  /* DAY 7 — golden hour, "ha sudah" */
  {
    from: 11.62,
    to: 13.62,
    set: 'gold',
    house: {wardrobe: 1, clock: 18.96},
    shake: kick(13.2, 0.04, 0.5),
    keys: [
      [11.62, [-2.4, 1.55, 1.3], off([-2.4, 1.55, 1.3], P3(R7, 1.1), 0.2), 44],
      [13.62, [-2.75, 1.5, 0.9], off([-2.75, 1.5, 0.9], P3(R7, 1.05), 0.2), 44],
    ],
    items: (t) => [char(R7, {...ME7, fur: 0.45, expr: t > 13.2 ? 'shock' : 'neutral', poses: [{t: 0, h: 'down'}, {t: 13.2, h: 'cheeks'}], hopAt: 13.2, sweat: t > 13.2})],
    ui: () => <DayCard at={11.72} n={7} until={13.62} />,
  },
  /* whip-pan: calf → armpit as he lifts the arm, then hides it */
  {
    from: 13.62,
    to: 15.45,
    set: 'gold',
    house: {wardrobe: 1, clock: 18.96},
    blur: (t) => 18 * Math.sin(Math.PI * lin(t, 13.64, 13.98)),
    keys: [
      [13.62, [-3.0, 0.45, -0.3], [-3.45, 0.35, -1.8], 40],
      [13.7, [-3.0, 0.5, -0.3], [-3.45, 0.42, -1.8], 40],
      [13.98, [-2.95, 1.2, 0.45], [-3.27, 1.05, -1.8], 40],
      [15.45, [-3.0, 1.2, 0.3], [-3.28, 1.05, -1.8], 42],
    ],
    items: (t) => [char(R7, {...ME7, fur: 0.45, expr: t > 14.68 ? 'nervous' : 'shock', poses: [{t: 0, h: 'pitUp'}, {t: 14.68, h: 'cross'}], blush: t > 14.68, sweat: true})],
  },
  /* quick zoom-out: the friend side-eyes, sweat dripping */
  {
    from: 15.45,
    to: 17.5,
    set: 'gold',
    house: {wardrobe: 1, clock: 18.96},
    keys: [
      [15.45, [-3.0, 1.2, 0.3], [-3.28, 1.05, -1.8], 42],
      [15.9, [-2.55, 1.55, 2.2], [-2.57, 1.0, -2.4], 50],
      [17.5, [-2.55, 1.55, 2.45], [-2.57, 1.0, -2.4], 50],
    ],
    items: (t) => [
      char(R7, {...ME7, fur: 0.48, expr: 'nervous', poses: [{t: 0, h: 'cross'}], sweat: true, wet: 0.35, shake: 2}),
      char(FR7, {...FRIEND, expr: t > 15.95 ? 'disgust' : 'neutral', look: -1, sweat: t > 16.15, poses: [{t: 0, h: 'hips'}], tilt: -6, flip: true}),
    ],
  },
  /* low on the calves — "macam rumput lepas hujan" */
  {
    from: 17.5,
    to: 19.3,
    set: 'gold',
    house: {wardrobe: 1, clock: 18.96},
    keys: [
      [17.5, [-2.75, 0.28, -0.85], [-3.42, 0.32, -1.8], 40],
      [19.3, [-3.05, 0.25, -0.75], [-3.4, 0.34, -1.8], 36],
    ],
    items: () => [char(R7, {...ME7, fur: 0.58, expr: 'nervous', poses: [{t: 0, h: 'cross'}]})],
  },
  /* DAY 30 — outdoors, golden backlight, low angle */
  {
    from: 19.3,
    to: 21.2,
    set: 'out',
    leaves: true,
    keys: [
      [19.3, [1.5, 0.32, 7.1], off([1.5, 0.32, 7.1], P3(O, 1.4), 0.1), 50],
      [21.2, [1.1, 0.38, 6.3], off([1.1, 0.38, 6.3], P3(O, 1.4), 0.1), 46],
    ],
    items: (t) => [char(O, {...ME30, fur: 1, furWind: 0.45, expr: t > 21.11 ? 'smug' : 'blank', poses: [{t: 0, h: 'hips'}]})],
    ui: () => <DayCard at={19.31} n={30} until={21.2} />,
  },
  /* "dah boleh buat sanggul!" — arms up, armpit buns */
  {
    from: 21.2,
    to: 23.0,
    set: 'out',
    leaves: true,
    keys: [
      [21.2, [1.15, 1.35, 6.9], [0.5, 1.15, 4.6], 42],
      [23.0, [0.95, 1.35, 6.55], [0.5, 1.15, 4.6], 40],
    ],
    items: (t) => [char(O, {...ME30, fur: 1, furWind: 0.35, bun: ease(lin(t, 21.64, 22.12)), expr: t > 22.07 ? 'laugh' : 'smug', poses: [{t: 0, h: 'up'}], sparkle: 0})],
  },
  /* epic low-angle pull-out: hair blowing, leaves, a bird lands; "spesies baru?" */
  {
    from: 23.0,
    to: 26.1,
    set: 'out',
    leaves: true,
    keys: [
      [23.0, [1.25, 0.3, 6.7], [0.5, 1.4, 4.6], 50],
      [26.1, [2.4, 0.5, 7.2], [0.1, 1.45, 3.7], 58],
    ],
    items: (t) => [
      char(O, {...ME30, fur: 1, furWind: 1, bun: 1, bird: ease(lin(t, 23.63, 24.13)), expr: t > 25.11 ? 'shock' : 'blank', poses: [{t: 0, h: 'up'}, {t: 25.01, h: 'down'}]}),
      char(FR30, {...FRIEND, expr: t > 24.62 ? 'shock' : 'disgust', look: 1, hopAt: 24.67, poses: [{t: 0, h: 'down'}, {t: 24.67, h: 'cheeks'}], sweat: true}),
    ],
    ui: () => (
      <div style={{position: 'absolute', left: 60, top: 1070}}>
        <Pill at={25.17} text="SPESIES BARU?" color="#2E7D4A" size={56} />
      </div>
    ),
  },
  /* the cheap razor — pain at the sink */
  {
    from: 26.1,
    to: 28.0,
    set: 'room',
    keys: [
      [26.1, [1.35, 1.5, -0.45], off([1.35, 1.5, -0.45], P3(B, 1.2), 0.2), 42],
      [28.0, [1.1, 1.45, -1.05], off([1.1, 1.45, -1.05], P3(B, 1.22), 0.2), 36],
    ],
    items: (t) => [char(B, {...ME30, fur: 1, expr: t > 27.2 ? 'angry' : 'nervous', holding: 'razor', poses: [{t: 0, h: 'cross'}], sting: t > 27.2 ? 0.6 + 0.4 * Math.sin(t * 9) : 0, shake: 3, sweat: true})],
  },
  /* snap-zoom on the jammed blade → it snaps, sparks */
  {
    from: 28.0,
    to: 29.94,
    set: 'macro',
    shake: (t) => kick(29.1, 0.07, 0.6)(t) + (t < 29.1 ? 0.006 : 0),
    keys: [
      [28.0, MC(1.2, 1.9, 3.6), MC(0, 0.3, 0), 44],
      [28.25, MC(0.9, 1.7, 1.5), MC(0.1, 0.1, 0), 30],
      [29.94, MC(1.0, 1.8, 1.7), MC(-0.1, 0.15, 0), 34],
    ],
    post: 'clear',
    macro: (t) => ({grow: 0.5, razor: {x: 0.15, jam: lin(t, 28.1, 28.4), broke: t - 29.1}}),
  },
  /* STUDIO HERO — spotlight clicks on */
  {
    from: 29.94,
    to: 33.5,
    set: 'studio',
    spot: (t) => 0.06 + 0.94 * lin(t, 30.0, 30.15),
    keys: [
      [29.94, ST(0.15, 0.75, 3.7), ST(0, 1.0, 0), 40],
      [33.5, ST(0.35, 1.05, 2.75), ST(0.15, 0.98, 0), 40],
    ],
    s3d: (t) => (
      <>
        <Hero t={t} rot={(t - 29.94) * 0.6 - 0.4} />
        {t > 32.4 && (
          <group position={[0.34, 0.3, 0.14]} rotation={[0, 0.6 + (t - 32.4) * 0.5, 0]} scale={1.3 * ease(lin(t, 32.4, 32.75))}>
            <group position={[0, -0.8, 0]}>
              <Shaver3D color="pink" t={t} head="detail" headOnly />
            </group>
          </group>
        )}
      </>
    ),
    ui: () => (
      <Col y={240}>
        <Pill at={30.58} text="ALLTOU" color="#E8457A" size={76} />
        <Pill at={30.9} text="DUAL-HEAD SHAVER" color="#141414" size={46} />
        <Pill at={32.56} text="2-DALAM-1" color="#3C7DD9" size={54} />
      </Col>
    ),
  },
  /* orbit: one shaver for the whole body */
  {
    from: 33.5,
    to: 38.8,
    set: 'studio',
    keys: orbit(33.5, 38.8, ST(-0.45, 1.0, 0.2), 3.3, 1.35, 0.55, -0.45, 42),
    s3d: (t) => <Hero t={t} rot={t * 0.5} />,
    items: (t) => [
      char(V(STUDIO.x - 1.05, 0, 0.45), {
        ...MEOK,
        fur: 0,
        glowUp: 0.5,
        expr: 'happy',
        poses: [
          {t: 0, h: 'down'},
          {t: 35.0, h: 'cheeks'},
          {t: 35.6, h: 'pitUp'},
          {t: 36.15, h: 'wave'},
          {t: 36.6, h: 'pointDown'},
          {t: 37.12, h: 'scratch'},
          {t: 37.95, h: 'belly'},
        ],
      }),
    ],
    ui: () => (
      <Col y={230} gap={14}>
        {(
          [
            ['MUKA', 35.06, '#E8457A'],
            ['KETIAK', 35.65, '#E8901E'],
            ['LENGAN', 36.19, '#4DA82E'],
            ['KAKI', 36.65, '#3C7DD9'],
            ['BELAKANG', 37.17, '#8C5CD6'],
            ['BIKINI', 38.0, '#D83A2E'],
          ] as [string, number, string][]
        ).map(([s, at, c]) => (
          <Pill key={s} at={at} text={s} color={c} size={46} />
        ))}
      </Col>
    ),
  },
  /* EXPLODED VIEW — body trimmer */
  {
    from: 38.8,
    to: 41.05,
    set: 'studio',
    keys: orbit(38.8, 41.05, ST(0, 1.15, 0), 3.7, 1.5, 0.9, 0.3, 42, 4),
    s3d: (t) => <Hero t={t} rot={0.3} e={ease(lin(t, 38.9, 39.7))} />,
    ui: () => (
      <Col y={240}>
        <Pill at={39.7} text="BODY TRIMMER" color="#E8457A" />
        <Pill at={40.32} text="MATA BANYAK" color="#141414" size={46} />
      </Col>
    ),
  },
  /* macro: the body trimmer sweeps a big area clean, fast */
  {
    from: 41.05,
    to: 43.18,
    set: 'macro',
    keys: [0, 0.25, 0.5, 0.75, 1].map((k) => {
      const t = 41.05 + 2.13 * k;
      const x = trimX(t);
      return [t, MC(x - 0.4, 1.9, 2.4), MC(x + 0.1, 0.1, 0), 38] as Key;
    }),
    post: 'clear',
    macro: (t) => ({grow: 0.45, cutX: trimX(t), trimmer: {x: trimX(t)}}),
  },
  /* detail trimmer — double ring spinning */
  {
    from: 43.18,
    to: 47.12,
    set: 'studio',
    keys: [
      [43.18, ST(1.2, 2.2, 1.7), ST(0, 1.3, 0), 34],
      [45.2, ST(0.15, 2.35, 1.75), ST(0, 1.3, 0), 32],
      [47.12, ST(-1.1, 2.15, 1.6), ST(0, 1.3, 0), 34],
    ],
    spot: () => 0.45,
    post: 'clear',
    s3d: (t) => <Hero t={t} rot={0.2} head="detail" spin={t * 22} />,
    ui: () => (
      <Col y={240}>
        <Pill at={43.92} text="DETAIL TRIMMER" color="#3C7DD9" />
        <Pill at={44.86} text="DOUBLE RING" color="#141414" size={46} />
      </Col>
    ),
  },
  /* motor — dolly into the open shell, 10,000 RPM */
  {
    from: 47.12,
    to: 51.52,
    set: 'studio',
    shake: (t) => (t > 48.3 && t < 51.5 ? 0.004 : 0),
    keys: [
      [47.12, ST(1.25, 1.35, 2.25), ST(0, 1.0, 0), 40],
      [49.3, ST(0.55, 1.18, 1.0), ST(0, 1.1, 0), 36],
      [51.52, ST(0.36, 1.13, 0.62), ST(0, 1.106, 0), 40],
    ],
    spot: () => 0.55,
    s3d: (t) => <Hero t={t} rot={0.0} e={1} motor={lin(t, 47.4, 48.2)} />,
    ui: () => <Rpm at={48.15} until={51.52} />,
  },
  /* IPX7 — tilt down with the slow-motion tap water onto the shaver */
  {
    from: 51.52,
    to: 54.15,
    set: 'studio',
    post: 'clear',
    cone: 0,
    keys: [
      [51.52, ST(0.55, 2.3, 2.3), ST(0, 2.7, 0), 38],
      [52.4, ST(0.6, 1.8, 2.3), ST(0, 1.6, 0), 38],
      [54.15, ST(0.75, 1.55, 2.2), ST(0, 1.3, 0), 40],
    ],
    s3d: (t) => (
      <>
        <Hero t={t} rot={0.25} wet={lin(t, 52.2, 52.8)} />
        <Tap p={[0, 2.95, 0.0]} />
        <Water t={t} from={V(0, 2.92, 0)} to={V(0, 1.47, 0.02)} k={(t - 51.6) * 0.45} r={0.045} drops={90} />
        <Water t={t + 0.3} from={V(0.02, 1.45, 0.17)} to={V(0.02, 0.32, 0.2)} k={(t - 52.0) * 0.45} r={0.012} sc={0.5} drops={20} />
      </>
    ),
    ui: () => (
      <Col y={240}>
        <Pill at={52.75} text="IPX7 WATERPROOF" color="#1E8FD8" size={60} />
      </Col>
    ),
  },
  /* dry — at the sink, smooth and happy */
  {
    from: 54.15,
    to: 55.62,
    set: 'room',
    keys: [
      [54.15, [1.45, 1.5, -0.6], off([1.45, 1.5, -0.6], P3(B, 1.15), -0.2), 42],
      [55.62, [1.25, 1.48, -0.95], off([1.25, 1.48, -0.95], P3(B, 1.18), -0.2), 38],
    ],
    items: () => [char(B, {...MEOK, fur: 0, glowUp: 0.15, expr: 'happy', holding: 'product', product: PRODUCT, poses: [{t: 0, h: 'pitUp'}], sparkle: 0})],
  },
  /* shower — water on, still fine */
  {
    from: 55.62,
    to: 56.82,
    set: 'room',
    keys: [
      [55.62, [0.5, 1.55, -0.5], off([0.5, 1.55, -0.5], P3(SHOWER, 1.2), 0.15), 42],
      [56.82, [0.35, 1.5, -0.8], off([0.35, 1.5, -0.8], P3(SHOWER, 1.2), 0.15), 40],
    ],
    s3d: (t) => (
      <>
        <mesh position={[-0.5, 1.3, -3.9]}>
          <cylinderGeometry args={[0.02, 0.02, 2.6, 12]} />
          <meshPhysicalMaterial color="#DDE3EA" metalness={1} roughness={0.15} />
        </mesh>
        <mesh position={[-0.5, 2.55, -3.55]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.7, 12]} />
          <meshPhysicalMaterial color="#DDE3EA" metalness={1} roughness={0.15} />
        </mesh>
        <mesh position={[-0.5, 2.5, -3.2]}>
          <cylinderGeometry args={[0.12, 0.06, 0.06, 24]} />
          <meshPhysicalMaterial color="#DDE3EA" metalness={1} roughness={0.15} />
        </mesh>
        {Array.from({length: 10}, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return <Water key={i} t={t + i * 0.13} from={V(-0.5 + Math.cos(a) * 0.08, 2.46, -3.2 + Math.sin(a) * 0.08)} to={V(-0.5 + Math.cos(a) * 0.5, 0.02, -2.95 + Math.sin(a) * 0.35)} k={(t - 55.45) * 0.8} r={0.012} sc={0.6} drops={14} floorY={0} />;
        })}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.5, 0.012, -2.95]}>
          <circleGeometry args={[0.7, 40]} />
          <meshPhysicalMaterial color="#BFE4F5" transparent opacity={0.35} roughness={0.02} clearcoat={1} />
        </mesh>
      </>
    ),
    items: (t) => [char(SHOWER, {...MEOK, fur: 0, glowUp: 0, expr: 'laugh', holding: 'product', product: PRODUCT, poses: [{t: 0, h: 'wave'}], wet: 0.6, talk: t < 56.5})],
  },
  /* rinse under the tap — tilt down with the stream onto the shaver */
  {
    from: 56.82,
    to: 58.62,
    set: 'room',
    post: 'clear',
    keys: [
      [56.82, [0.7, 1.35, -2.75], [0.4, 1.13, -3.66], 26],
      [58.62, [0.72, 1.24, -2.78], [0.42, 1.02, -3.63], 26],
    ],
    s3d: (t) => (
      <>
        <Tap p={[0.4, 1.12, -3.66]} len={0.3} sc={0.45} />
        <Water t={t} from={V(0.4, 1.1, -3.66)} to={V(0.4, 1.028, -3.65)} k={(t - 56.85) * 0.6} r={0.012} sc={0.3} drops={50} />
        <group position={[0.42, 1.0, -3.62]} rotation={[0.1, 0.45, -1.45]} scale={0.22}>
          <group position={[0, -0.86, 0]}>
            <Shaver3D color="pink" t={t} wet={1} />
          </group>
        </group>
        <Water t={t + 0.4} from={V(0.34, 0.99, -3.6)} to={V(0.34, 0.93, -3.6)} k={(t - 57.2) * 0.6} r={0.004} sc={0.12} drops={10} />
      </>
    ),
  },
  /* SIX COLOURS — line up behind him, smooth pull-out */
  {
    from: 58.62,
    to: 62.69,
    set: 'studio',
    post: 'clear',
    cone: 0.25,
    keys: [
      [58.62, ST(0.2, 1.35, 4.6), ST(0, 1.1, -0.7), 48],
      [62.69, ST(0.1, 1.5, 6.4), ST(0, 1.15, -0.8), 52],
    ],
    s3d: (t) => <Lineup t={t} />,
    items: () => [char(V(STUDIO.x, 0, 0.55), {...MEOK, fur: 0, glowUp: 0.35, expr: 'happy', poses: [{t: 0, h: 'wave2'}], jump: 6})],
  },
  /* CTA — before day 30: press the bag */
  {
    from: 62.69,
    to: ALLTOU5_S + 1,
    set: 'studio',
    post: 'clear',
    cone: 0.25,
    keys: [
      [62.69, ST(0.1, 1.5, 6.4), ST(0, 1.15, -0.8), 52],
      [67.0, ST(0.05, 1.6, 6.9), ST(0, 1.2, -0.8), 52],
    ],
    s3d: (t) => <Lineup t={t} />,
    items: (t) => [char(V(STUDIO.x, 0, 0.55), {...MEOK, fur: 0, glowUp: 0.35, expr: t > 64.9 ? 'happy' : 'smug', poses: [{t: 0, h: 'wave2'}, {t: 64.9, h: 'pointDown'}]})],
    ui: (t) => (
      <>
        <DayCard at={62.75} n={30} cross={63.9} until={64.95} />
        {t >= 64.95 && (
          <Col y={250}>
            <Pill at={64.95} text="ALLTOU DUAL-HEAD SHAVER" color="#E8457A" size={54} />
          </Col>
        )}
        <div style={{position: 'absolute', left: 640, top: 1290}}>
          <Pop at={65.04}>
            <BeliBag size={250} />
          </Pop>
        </div>
        <div style={{position: 'absolute', left: 890, top: 1370}}>
          <Pop at={65.25}>
            <DownArrow />
          </Pop>
        </div>
      </>
    ),
  },
];
const Pop: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < at * fps) return null;
  return <div style={{transform: `scale(${sp(f, at, fps)})`}}>{children}</div>;
};

/* ---------- SFX: the user's uploaded sounds only, sparingly ---------- */
// sfx1 = short whoosh, sfx2 = impact, sfx3 = pop/click, sfx4 = big swoosh
const SFX: [string, number, number][] = [
  ['sfx1', 0.2, 0.5], // hairs shoot up
  ['sfx2', 13.2, 0.35], // ha sudah
  ['sfx3', 21.68, 0.6], // armpit bun
  ['sfx2', 29.1, 0.45], // razor snaps
  ['sfx4', 30.02, 0.55], // spotlight reveal
  ['sfx3', 32.56, 0.5], // 2-in-1
  ['sfx2', 48.15, 0.35], // 10,000 RPM
  ['sfx3', 52.75, 0.5], // IPX7
  ['sfx3', 65.04, 0.8], // beg kuning
];

export const Alltou5Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  const shot = SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];
  const path = React.useMemo(() => camPath(shot.keys), [shot]);
  const cam0: Cam = path(t);
  const sh = shot.shake?.(t) ?? 0;
  const cam: Cam = sh ? {pos: cam0.pos.clone().add(V(Math.sin(t * 61) * sh, Math.sin(t * 47) * sh, 0)), look: cam0.look.clone().add(V(Math.sin(t * 53) * sh, Math.sin(t * 41) * sh, 0)), fov: cam0.fov} : cam0;
  const pcam = makeCam(cam);
  const items = shot.items?.(t) ?? [];
  const blur = shot.blur?.(t) ?? 0;
  const fade = interpolate(t, [0, 0.3], [1, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{filter: blur > 0.5 ? `blur(${blur}px)` : undefined}}>
        <ThreeCanvas width={width} height={height} camera={{fov: cam.fov, position: [cam.pos.x, cam.pos.y, cam.pos.z], near: 0.05, far: 600}} gl={{antialias: true, preserveDrawingBuffer: true}}>
          <AWorld t={t} set={shot.set} cam={cam} house={shot.house} spot={shot.spot?.(t)} cone={shot.cone} leaves={shot.leaves} post={shot.post} macro={shot.macro ? {t, ...shot.macro(t)} : undefined} blobs={shot.set === 'macro' ? [] : items.map((i) => i.p)}>
            {shot.s3d?.(t)}
          </AWorld>
        </ThreeCanvas>
        <Placed cam={pcam} items={items} set={shot.set} />
      </AbsoluteFill>
      {shot.ui?.(t)}
      <Caption5 t={t} y={t > 64.9 ? 1600 : 1300} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile('alltou5/voice.mp3')} />
      {SFX.map(([s, at, v], i) => (
        <Sequence key={i} from={Math.round(at * 30)} durationInFrames={90}>
          <Audio src={staticFile(`alltou/${s}.mp3`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
export {SH_COL};
