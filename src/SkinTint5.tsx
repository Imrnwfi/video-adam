// SkinTint5 — Style 5 (oyster_crabb): "senyum je mekap merekah" story → Sea Makeup Soft Focus Skin Perfector Tint.
// Hot mall car park (car mirror, walk under the sun) → mall toilet (touch-up gets cakey, friend hands the bottle)
// → 3D bottle + skin macro (cap lifts, feather-light droplets, velvet layer, breathable) → café at golden hour.
// One ThreeCanvas; every shot = env + camera keyframes + placed characters. Claims only as the VO says them.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, continueRender, delayRender, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {Hand, Stickman, StickProps} from './s5/Stickman';
import {camPath, Cam, Env, H, Key, makeCam, W, World} from './s5/world5';
import {CAFE} from './s5/cafe5';
import {MALL, TOILET} from './s5/mall5';
import {TINT, TINT_BOTTLE, TintTimes} from './s5/tint5';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';
import captions from './captions-skintint5.json';

export const SKINTINT5_S = 67.4;
type Word = {text: string; start: number; end: number};
const words = captions as Word[];

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerpV = (a: THREE.Vector3, b: THREE.Vector3, k: number) => a.clone().lerp(b, Math.min(1, Math.max(0, k)));
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const P_ASP = 815 / 1561;
const PROD = 'skintint5/tint.png';

/* ---------- cast (our own characters) ---------- */
const MIA: Partial<StickProps> = {outfit: 'blouse', hat: 'hijab', hatColor: '#E2A33C', seed: 2};
const SARA: Partial<StickProps> = {outfit: 'sage', hat: 'hijab', hatColor: '#5E7FA8', seed: 7};

/* ---------- placing 2D things into the 3D world ---------- */
type Placement = {p: THREE.Vector3; h?: number; el: (w: number) => React.ReactNode; fx?: string};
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
const LOOK: Partial<Record<Env, string>> = {
  room: 'saturate(0.95) drop-shadow(0 6px 8px rgba(0,0,0,0.25))',
  roomNight: 'brightness(0.86) saturate(0.88) drop-shadow(6px 0 12px rgba(255,190,120,0.35))',
  cafe: 'saturate(0.96) sepia(0.06) drop-shadow(0 6px 8px rgba(60,30,0,0.25))',
  cafeEve: 'saturate(1.02) sepia(0.12) drop-shadow(-8px 4px 10px rgba(255,170,90,0.35))',
  mall: 'saturate(1.0) brightness(1.03) drop-shadow(0 8px 6px rgba(0,0,0,0.3))',
  toilet: 'saturate(0.92) drop-shadow(0 0 10px rgba(200,230,255,0.55))',
};
const Placed: React.FC<{cam: THREE.PerspectiveCamera; items: Placement[]; env: Env}> = ({cam, items, env}) => {
  const list = items
    .map((it, i) => ({it, i, pr: project(cam, it.p, it.h ?? 1.75)}))
    .filter((x) => x.pr && x.pr.hp > 6)
    .sort((a, b) => b.pr!.depth - a.pr!.depth);
  return (
    <>
      {list.map(({it, i, pr}) => {
        const isChar = (it.h ?? 1.75) === 1.75;
        const w = isChar ? pr!.hp / 2.0 : pr!.hp;
        return (
          <React.Fragment key={i}>
            {isChar && !it.fx && (
              <div style={{position: 'absolute', left: pr!.fx - w / 2 + w * 0.14, top: pr!.fy - 2 * w - w * 0.03, filter: `brightness(0) blur(${Math.max(6, w * 0.07)}px)`, opacity: env === 'roomNight' ? 0.12 : 0.07, transform: 'skewX(-8deg) scale(0.92)', transformOrigin: '50% 100%'}}>
                {it.el(w)}
              </div>
            )}
            <div style={{position: 'absolute', left: pr!.fx - (isChar ? w / 2 : 0), top: isChar ? pr!.fy - 2 * w : pr!.fy - pr!.hp, filter: `${LOOK[env] ?? ''} ${it.fx ?? ''}`}}>
              {it.el(w)}
            </div>
          </React.Fragment>
        );
      })}
    </>
  );
};
const char = (p: THREE.Vector3, props: Partial<StickProps>, fx?: string): Placement => ({p, fx, el: (w) => <Stickman {...(props as StickProps)} w={w} />});
/* ---------- overlay UI ---------- */
const Tag: React.FC<{at: number; text: string; y: number; x?: number; color?: string; size?: number; until?: number}> = ({at, text, y, x, color = '#fff', size = 52, until = 999}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < at * fps || f >= until * fps) return null;
  const s = spring({frame: f - Math.round(at * fps), fps, config: {damping: 12, mass: 0.5}});
  return (
    <div style={{position: 'absolute', left: x ?? 0, right: x === undefined ? 0 : undefined, top: y, display: 'flex', justifyContent: x === undefined ? 'center' : 'flex-start', transform: `scale(${interpolate(s, [0, 1], [0.4, 1])})`, opacity: Math.min(1, s * 2)}}>
      <div style={{background: color, color: color === '#fff' ? '#141414' : '#fff', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: size, padding: '10px 30px', borderRadius: 22, border: '6px solid #141414', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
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
  let cur = '';
  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i];
    const nextStart = chunks[i + 1]?.start ?? c.end + 0.6;
    if (t >= c.start && t < Math.min(nextStart, c.end + 0.6)) cur = c.text;
  }
  if (!cur) return null;
  return <div style={{position: 'absolute', left: 0, right: 0, top: 1300, textAlign: 'center', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 78, color: '#fff', WebkitTextStroke: '7px #111', paintOrder: 'stroke fill', textShadow: '0 4px 10px rgba(0,0,0,0.6)'}}>{cur}</div>;
};
const Pop: React.FC<{at: number; children: React.ReactNode; until?: number}> = ({at, children, until = 999}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < at * fps || f >= until * fps) return null;
  const s = spring({frame: f - Math.round(at * fps), fps, config: {damping: 12, mass: 0.5}});
  return <div style={{transform: `scale(${s})`}}>{children}</div>;
};
const Flash: React.FC<{a: number; b: number; c: number; color?: string; max?: number}> = ({a, b, c, color = '#FFFFFF', max = 1}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const o = t < b ? lin(t, a, b) : 1 - lin(t, b, c);
  if (o <= 0) return null;
  return <AbsoluteFill style={{background: color, opacity: o * max}} />;
};
const Spark: React.FC<{x: number; y: number; t0: number; n?: number; r?: number}> = ({x, y, t0, n = 10, r = 220}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  if (t < t0) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      {Array.from({length: n}, (_, k) => {
        const a = (k / n) * Math.PI * 2 + t * 0.6;
        const tw = Math.abs(Math.sin(t * 5 + k * 1.3));
        const rr = r * (0.5 + ((k * 37) % 10) / 20);
        const px = x + Math.cos(a) * rr,
          py = y + Math.sin(a) * rr * 1.4;
        const s = 10 + (k % 3) * 8;
        return <path key={k} d={`M${px} ${py - s} L${px + s * 0.25} ${py - s * 0.25} L${px + s} ${py} L${px + s * 0.25} ${py + s * 0.25} L${px} ${py + s} L${px - s * 0.25} ${py + s * 0.25} L${px - s} ${py} L${px - s * 0.25} ${py - s * 0.25} Z`} fill={k % 2 ? '#FFFFFF' : '#D8FFB0'} opacity={tw * Math.min(1, (t - t0) / 0.4)} />;
      })}
    </svg>
  );
};

/* ---------- shots ---------- */
type Shot = {from: number; to: number; env: Env; keys: Key[]; items: (t: number) => Placement[]; ui?: (t: number, cam: THREE.PerspectiveCamera) => React.ReactNode; shake?: (t: number) => number; tint?: boolean; sun?: boolean};
const Mc = (x: number, y: number, z: number): [number, number, number] => [MALL.x + x, y, MALL.z + z];
const MV = (x: number, z: number) => V(MALL.x + x, 0, MALL.z + z);
const Tc = (x: number, y: number, z: number): [number, number, number] => [TOILET.x + x, y, TOILET.z + z];
const TV = (x: number, z: number) => V(TOILET.x + x, 0, TOILET.z + z);
const I = (x: number, y: number, z: number): [number, number, number] => [TINT.x + x, y, TINT.z + z];
const C = (x: number, y: number, z: number): [number, number, number] => [CAFE.x + x, y, CAFE.z + z];
const CV = (x: number, z: number) => V(CAFE.x + x, 0, CAFE.z + z);
const TT: TintTimes = {cap: 43.8, land: 46.8, spread: 47.6, breath: 51.1};
const off = (pos: [number, number, number], tgt: [number, number, number], frac: number): [number, number, number] => {
  const d = new THREE.Vector3(...tgt).sub(new THREE.Vector3(...pos));
  const dist = d.length();
  const right = new THREE.Vector3(-d.z, 0, d.x).normalize();
  const sh = frac * dist * Math.tan((22 * Math.PI) / 180) * (1080 / 1920);
  return [tgt[0] + right.x * sh, tgt[1], tgt[2] + right.z * sh];
};
const kick = (at: number, a = 0.06, d = 0.5) => (t: number) => (t > at && t < at + d ? a * (1 - (t - at) / d) : 0);
const ease = (k: number) => k * k * (3 - 2 * k);
const track = (t0: number, t1: number, at: (t: number) => THREE.Vector3, dz: number, y: number, fov: number, lead = 0.35): Key[] =>
  [0, 0.25, 0.5, 0.75, 1].map((k) => {
    const t = t0 + (t1 - t0) * k;
    const p = at(t);
    return [t, [p.x - lead, y, p.z + dz], [p.x + lead, 1.05, p.z], fov] as Key;
  });
// screen position of a character's face
const face = (cam: THREE.PerspectiveCamera, p: THREE.Vector3) => {
  const v = p.clone().add(V(0, 1.38, 0)).project(cam);
  return {x: ((v.x + 1) / 2) * 1080, y: ((1 - v.y) / 2) * 1920};
};
// patting the puff on the cheek
const pats = (a: number, b: number) => Array.from({length: Math.floor((b - a) / 0.34)}, (_, k) => ({t: a + k * 0.34, h: (k % 2 ? 'sniff' : 'dab') as Hand}));

const MIA_CAR = MV(1.62, -0.5);
// walking from the car to the mall entrance (13.4–16.9)
const walk = (t: number) => lerpV(MV(1.9, -1.4), MV(6.4, -4.6), ease(lin(t, 13.45, 16.85)));
const saraWalk = (t: number) => lerpV(MV(-1.3, -2.6), MV(1.4, -3.4), ease(lin(t, 9.5, 13.2)));
const HIDE_A = MV(6.75, -4.75),
  HIDE_B = MV(8.15, -5.95),
  SARA_E = MV(7.6, -5.4);
const hide = (t: number) => lerpV(HIDE_A, HIDE_B, ease(lin(t, 18.55, 18.95)));
const MIA_T = TV(-0.75, -1.95),
  SARA_T = TV(0.95, -1.95);
const BLUR = 'blur(7px) brightness(0.92)';
const MIA_C = CV(-1.5, -1.7),
  SARA_C = CV(-0.28, -1.7);

const SHOTS: Shot[] = [
  /* 0:00 HOOK — extreme close-up at the car's side mirror, harsh noon sun; she smiles and the makeup cracks */
  {
    from: 0,
    to: 4.75,
    env: 'mall',
    sun: true,
    shake: kick(2.96, 0.05, 0.7),
    keys: [
      [0, [MALL.x + 1.12, 1.45, MALL.z - 1.55], [MALL.x + 1.62, 1.36, MALL.z - 0.5], 40],
      [4.75, [MALL.x + 1.2, 1.44, MALL.z - 1.35], [MALL.x + 1.62, 1.37, MALL.z - 0.5], 35],
    ],
    items: (t) => [char(MIA_CAR, {...MIA, expr: t < 0.42 ? 'neutral' : t < 3 ? 'laugh' : 'shock', makeup: 1, sheen: 0.4, crack: lin(t, 2.9, 3.9), sweat: t > 3.2, poses: [{t: 0, h: 'down'}, {t: 3.2, h: 'cheeks'}], hopAt: 2.96})],
  },
  /* "topeng simen" — pull back beside the car; cracks spread, flakes fall */
  {
    from: 4.75,
    to: 9.4,
    env: 'mall',
    sun: true,
    keys: [
      [4.75, Mc(3.4, 1.25, -2.4), off(Mc(3.4, 1.25, -2.4), [MIA_CAR.x, 1.15, MIA_CAR.z], -0.3), 40],
      [9.4, Mc(3.3, 0.95, -1.4), off(Mc(3.3, 0.95, -1.4), [MIA_CAR.x, 1.2, MIA_CAR.z], -0.3), 38],
    ],
    items: (t) => [char(MIA_CAR, {...MIA, expr: t > 8 ? 'blank' : 'sad', makeup: 1, crack: 1, cakey: 0.3 + 0.5 * lin(t, 8, 8.8), sheen: 0.4, sweat: true, poses: [{t: 0, h: 'cheeks'}, {t: 6.4, h: 'dab'}, {t: 8, h: 'down'}], tilt: t > 8 ? -8 : 0, flip: true})],
  },
  /* drone: descend over the hot car park; they step out of the car ("niat asal") */
  {
    from: 9.4,
    to: 11.3,
    env: 'mall',
    sun: true,
    keys: [
      [9.4, Mc(-6, 15, 11), Mc(1, 0, -2), 50],
      [11.3, Mc(4.2, 3.4, 4.2), Mc(1.2, 0.8, -1.6), 46],
    ],
    items: (t) => [char(MV(1.9, -1.4), {...MIA, expr: 'smug', makeup: 1, velvet: 0.2, poses: [{t: 0, h: 'hips'}]}), char(saraWalk(t), {...SARA, expr: 'happy', makeup: 0.5, velvet: 0.6, walk: 1.2, poses: [{t: 0, h: 'down'}]})],
  },
  /* low angle, backlit by the sun: flawless and clean — for now */
  {
    from: 11.3,
    to: 13.4,
    env: 'mall',
    sun: true,
    keys: [
      [11.3, Mc(3.7, 0.4, 2.1), off(Mc(3.7, 0.4, 2.1), Mc(1.9, 1.2, -1.4), 0.3), 48],
      [13.4, Mc(3.4, 0.45, 1.5), off(Mc(3.4, 0.45, 1.5), Mc(1.9, 1.25, -1.4), 0.3), 44],
    ],
    items: (t) => [char(MV(1.9, -1.4), {...MIA, expr: 'smug', makeup: 1, velvet: 0.3, poses: [{t: 0, h: 'hips'}, {t: 11.8, h: 'wave'}], hopAt: 11.8}), char(saraWalk(t), {...SARA, expr: 'happy', makeup: 0.5, velvet: 0.6, walk: t < 13.2 ? 1.2 : 0, poses: [{t: 0, h: 'down'}]})],
    ui: (t, cam) => {
      const f = face(cam, MV(1.9, -1.4));
      return <Spark x={f.x} y={f.y} t0={11.8} n={10} r={190} />;
    },
  },
  /* tracking under the sun: sweat, makeup starts to slide */
  {
    from: 13.4,
    to: 16.9,
    env: 'mall',
    sun: true,
    keys: track(13.4, 16.9, walk, 3.0, 1.35, 44, 0.4),
    items: (t) => {
      const k = lin(t, 13.45, 16.85);
      const mv = k > 0 && k < 1;
      const p = walk(t);
      return [
        char(p.clone().add(V(0.75, 0, -0.65)), {...SARA, expr: 'happy', makeup: 0.5, velvet: 0.6, walk: mv ? 1.5 : 0, poses: [{t: 0, h: 'down'}], look: -1}),
        char(p, {...MIA, expr: t > 15.5 ? 'sad' : 'nervous', makeup: 1, melt: 0.6 * lin(t, 14.6, 16.9), sheen: 0.4 + 0.6 * lin(t, 14, 15.5), sweat: true, wet: lin(t, 14.5, 16.8) * 0.8, walk: mv ? 1.5 : 0, poses: [{t: 0, h: 'fan'}], lean: mv ? 5 : 0, tilt: t > 15.9 ? 8 : 0}),
      ];
    },
  },
  /* bercapuk macam cat rumah — close on the melting makeup */
  {
    from: 16.9,
    to: 18.5,
    env: 'mall',
    sun: true,
    keys: [
      [16.9, Mc(6.6, 1.42, -2.85), off(Mc(6.6, 1.42, -2.85), [HIDE_A.x, 1.3, HIDE_A.z], 0.25), 36],
      [18.5, Mc(6.65, 1.42, -3.0), off(Mc(6.65, 1.42, -3.0), [HIDE_A.x, 1.3, HIDE_A.z], 0.25), 34],
    ],
    items: (t) => [
      char(SARA_E, {...SARA, expr: t > 18.9 ? 'think' : 'happy', makeup: 0.5, velvet: 0.6, poses: [{t: 0, h: 'down'}], look: 1}),
      char(hide(t), {...MIA, expr: t > 18.55 ? 'nervous' : 'shock', makeup: 1, melt: 0.6 + 0.4 * lin(t, 16.9, 18.4), cakey: lin(t, 17.7, 18.5) * 0.8, sheen: 1, sweat: true, wet: 0.8, holding: t > 18.55 ? 'tissue' : 'none', poses: [{t: 0, h: 'cheeks'}, {t: 18.55, h: 'dab'}], lean: t > 18.55 && t < 18.95 ? 14 : 0, walk: t > 18.55 && t < 18.95 ? 3 : 0}),
    ],
  },
  /* wider: she hides behind her friend, peeking out with a tissue */
  {
    from: 18.5,
    to: 19.65,
    env: 'mall',
    sun: true,
    keys: [
      [18.5, Mc(7.0, 1.4, -2.5), Mc(7.75, 1.15, -5.6), 44],
      [19.65, Mc(7.15, 1.38, -2.75), Mc(7.8, 1.15, -5.6), 42],
    ],
    items: (t) => [
      char(SARA_E, {...SARA, expr: t > 18.9 ? 'think' : 'happy', makeup: 0.5, velvet: 0.6, poses: [{t: 0, h: 'down'}], look: 1}),
      char(hide(t), {...MIA, expr: t > 18.95 ? 'nervous' : 'shock', makeup: 1, melt: 1, cakey: 0.8, sheen: 1, sweat: true, wet: 0.8, holding: 'tissue', poses: [{t: 0, h: 'dab'}], lean: t < 18.95 ? 14 : 0, walk: t < 18.95 ? 3 : 0}),
    ],
  },
  /* mall toilet, low angle, cold LED rim light: patting powder only makes it thicker */
  {
    from: 19.65,
    to: 23.6,
    env: 'toilet',
    keys: [
      [19.65, Tc(-0.1, 0.55, 0.4), off(Tc(-0.1, 0.55, 0.4), [MIA_T.x, 1.45, MIA_T.z], 0.2), 50],
      [23.6, Tc(-0.35, 0.6, -0.1), off(Tc(-0.35, 0.6, -0.1), [MIA_T.x, 1.45, MIA_T.z], 0.2), 46],
    ],
    items: (t) => [
      char(SARA_T, {...SARA, expr: 'neutral', makeup: 0.5, velvet: 0.7, poses: [{t: 0, h: 'cross'}]}, 'blur(4px)'),
      char(MIA_T, {...MIA, expr: t > 22.6 ? 'disgust' : 'angry', makeup: 1, melt: 0.4, crack: 0.6, cakey: 0.5 + 0.5 * lin(t, 20.4, 23), holding: 'puff', poses: [{t: 0, h: 'hold'}, ...pats(20, 23.2)], shake: t > 22.6 ? 2 : 0}),
    ],
  },
  /* side angle: head against the mirror, wants to wash it all off at the sink */
  {
    from: 23.6,
    to: 27.85,
    env: 'toilet',
    keys: [
      [23.6, Tc(-3.6, 1.42, -1.05), off(Tc(-3.6, 1.42, -1.05), [MIA_T.x, 1.2, MIA_T.z], -0.3), 44],
      [27.85, Tc(-3.3, 1.38, -1.25), off(Tc(-3.3, 1.38, -1.25), [MIA_T.x, 1.2, MIA_T.z], -0.3), 40],
    ],
    items: (t) => [
      char(SARA_T, {...SARA, expr: 'neutral', makeup: 0.5, velvet: 0.7, poses: [{t: 0, h: 'cross'}]}, 'blur(5px)'),
      char(MIA_T, {...MIA, expr: 'sad', makeup: 1, melt: 0.4, crack: 0.6, cakey: 1, holding: t < 24.2 ? 'puff' : 'none', poses: [{t: 0, h: 'down'}, {t: 24.3, h: 'dabBoth'}, {t: 26, h: 'down'}], lean: -16 * ease(lin(t, 23.7, 24.4)), tilt: t > 24.2 ? -14 : 0}),
    ],
  },
  /* push-in on the friend: calm, fresh, velvet matte under the same light (depth of field) */
  {
    from: 27.85,
    to: 31.1,
    env: 'toilet',
    keys: [
      [27.85, Tc(-1.6, 1.5, -0.55), off(Tc(-1.6, 1.5, -0.55), [SARA_T.x, 1.35, SARA_T.z], 0.15), 42],
      [31.1, Tc(-0.95, 1.48, -1.0), off(Tc(-0.95, 1.48, -1.0), [SARA_T.x, 1.38, SARA_T.z], 0.15), 34],
    ],
    items: (t) => [char(SARA_T, {...SARA, expr: t > 30.1 ? 'happy' : 'neutral', makeup: 0.6, velvet: 1, poses: [{t: 0, h: 'cross'}]}), char(MIA_T, {...MIA, expr: 'sad', makeup: 1, crack: 0.6, cakey: 1, melt: 0.4, poses: [{t: 0, h: 'down'}], look: 1}, BLUR)],
  },
  /* close on her face: a drop of sweat, makeup still seamless */
  {
    from: 31.1,
    to: 35.8,
    env: 'toilet',
    keys: [
      [31.1, Tc(0.55, 1.45, -0.55), off(Tc(0.55, 1.45, -0.55), Tc(0.95, 1.3, -1.95), 0.2), 46],
      [35.8, Tc(0.5, 1.45, -0.75), off(Tc(0.5, 1.45, -0.75), Tc(0.95, 1.3, -1.95), 0.2), 42],
    ],
    items: (t) => [char(SARA_T, {...SARA, expr: t > 34.2 ? 'smug' : 'happy', makeup: 0.6, velvet: 1, sweat: t > 31.2 && t < 34, poses: [{t: 0, h: 'cross'}, {t: 34.2, h: 'chin'}], look: t > 34.2 ? -1 : 0})],
    ui: (t, cam) => {
      const f = face(cam, SARA_T);
      return <Spark x={f.x} y={f.y} t0={32.6} n={8} r={300} />;
    },
  },
  /* over the shoulder: "Berhenti bebankan muka kau" — hands over the bottle */
  {
    from: 35.8,
    to: 39.55,
    env: 'toilet',
    keys: [
      [35.8, Tc(-1.45, 1.52, -0.7), off(Tc(-1.45, 1.52, -0.7), [SARA_T.x, 1.3, SARA_T.z], -0.2), 42],
      [39.55, Tc(-1.2, 1.5, -0.85), off(Tc(-1.2, 1.5, -0.85), [SARA_T.x, 1.25, SARA_T.z], -0.2), 40],
    ],
    items: (t) => [
      char(SARA_T, {...SARA, expr: t < 37.6 ? 'angry' : 'happy', makeup: 0.6, velvet: 1, talk: t < 39.6, holding: t > 38.28 ? 'product' : 'none', product: PROD, sparkle: t > 38.28 ? 1 : 0, poses: [{t: 0, h: 'point'}, {t: 37.7, h: 'reach'}, {t: 38.28, h: 'hold'}], look: -1, hopAt: 38.28}),
      char(MIA_T, {...MIA, expr: t > 38.3 ? 'shock' : 'sad', makeup: 1, crack: 0.6, cakey: 1, melt: 0.4, poses: [{t: 0, h: 'down'}], look: 1}, BLUR),
    ],
  },
  /* whip zoom into the bottle */
  {
    from: 39.55,
    to: 40.7,
    env: 'toilet',
    keys: [
      [39.55, Tc(-1.2, 1.5, -0.85), off(Tc(-1.2, 1.5, -0.85), [SARA_T.x, 1.25, SARA_T.z], -0.2), 40],
      [40.7, Tc(0.9, 1.15, -1.45), Tc(1.3, 1.1, -1.95), 18],
    ],
    items: () => [char(SARA_T, {...SARA, expr: 'happy', makeup: 0.6, velvet: 1, holding: 'product', product: PROD, sparkle: 1, poses: [{t: 0, h: 'hold'}], look: -1})],
    ui: () => <Flash a={40.35} b={40.7} c={41.05} />,
  },
  /* 3D bottle hero */
  {
    from: 40.7,
    to: 43.75,
    env: 'tint',
    tint: true,
    keys: [
      [40.7, I(1.9, 3.7, 4.8), I(0, 3.25, 0), 34],
      [43.75, I(-0.7, 3.45, 3.8), I(0, 3.3, 0), 36],
    ],
    items: () => [],
    ui: () => <Tag at={41.8} text="SOFT FOCUS SKIN PERFECTOR TINT" y={250} size={42} color="#C9866E" />,
  },
  /* rose-gold cap lifts; droplets drift out, light as feathers */
  {
    from: 43.75,
    to: 46.7,
    env: 'tint',
    tint: true,
    keys: [
      [43.75, I(-0.7, 3.45, 3.8), I(0, 3.6, 0), 38],
      [46.7, I(1.5, 5.4, 4.8), I(0, 4.5, 0), 46],
    ],
    items: () => [],
    ui: () => <Tag at={44.42} text="89% LEBIH RINGAN" y={250} size={60} color="#C9866E" />,
  },
  /* follow them down: they settle and spread into a smooth velvet-matte layer */
  {
    from: 46.7,
    to: 51,
    env: 'tint',
    tint: true,
    keys: [
      [46.7, I(1.5, 5.4, 4.8), I(0, 3.8, 0.5), 46],
      [47.9, I(2.8, 2.6, 5.2), I(0, 0.3, 0.8), 46],
      [51, I(-1.9, 1.5, 4.2), I(0, 0.2, 0.8), 44],
    ],
    items: () => [],
    ui: () => (
      <>
        <Tag at={47.1} text="MUDAH BLEND" y={250} size={56} color="#C9866E" />
        <Tag at={48.46} text="VELVET MATTE" y={360} size={56} color="#8A6A5C" />
      </>
    ),
  },
  /* macro at skin level: air passes up through it — breathable */
  {
    from: 51,
    to: 55.45,
    env: 'tint',
    tint: true,
    keys: [
      [51, I(0.6, 1.0, 3.4), I(0, 0.45, 0.2), 46],
      [55.45, I(-0.5, 1.15, 2.6), I(0, 0.5, 0.2), 44],
    ],
    items: () => [],
    ui: () => (
      <>
        <Tag at={52.06} text="ALL-DAY BREATHABLE" y={250} size={56} color="#5E9FC0" />
        <Flash a={55.2} b={55.45} c={55.8} />
      </>
    ),
  },
  /* café at golden hour: relaxed, sips her coffee, skin even and soft */
  {
    from: 55.45,
    to: 58.0,
    env: 'cafeEve',
    keys: [
      [55.45, C(0.7, 1.5, 1.7), C(-0.9, 0.95, -1.8), 46],
      [58.0, C(0.1, 1.4, 1.0), off(C(0.1, 1.4, 1.0), [MIA_C.x, 1.0, MIA_C.z], 0.15), 42],
    ],
    items: (t) => [
      char(MIA_C, {...MIA, sit: true, expr: t > 56.2 && t < 57.3 ? 'blank' : 'happy', makeup: 0.6, velvet: 1, holding: 'coffee', poses: [{t: 0, h: 'hold'}, {t: 56.2, h: 'sniff'}, {t: 57.3, h: 'hold'}], tilt: t > 56.2 && t < 57.3 ? 8 : 0, look: 1}),
      char(SARA_C, {...SARA, sit: true, expr: 'happy', makeup: 0.6, velvet: 1, talk: t > 55.5 && t < 57.2, poses: [{t: 0, h: 'holdBoth'}], look: -1, flip: true}),
    ],
    ui: () => <Tag at={55.96} text="148 RIBU+ UNIT TERJUAL" y={250} size={52} color="#C9866E" />,
  },
  /* her friend: thumbs up */
  {
    from: 58.0,
    to: 60.85,
    env: 'cafeEve',
    keys: [
      [58.0, C(-1.0, 1.38, 0.2), off(C(-1.0, 1.38, 0.2), [SARA_C.x, 1.1, SARA_C.z], -0.15), 40],
      [60.85, C(-0.85, 1.36, -0.1), off(C(-0.85, 1.36, -0.1), [SARA_C.x, 1.12, SARA_C.z], -0.15), 36],
    ],
    items: (t) => [
      char(SARA_C, {...SARA, sit: true, expr: t > 58.8 ? 'smug' : 'happy', makeup: 0.6, velvet: 1, holding: t > 58.8 ? 'thumb' : 'none', poses: [{t: 0, h: 'holdBoth'}, {t: 58.8, h: 'wave'}], hopAt: 58.8, look: -1, flip: true}),
      char(MIA_C, {...MIA, sit: true, expr: 'happy', makeup: 0.6, velvet: 1, holding: 'coffee', poses: [{t: 0, h: 'hold'}], look: 1}, BLUR),
    ],
    ui: () => (
      <>
        <Tag at={58.0} text="148 RIBU+ UNIT TERJUAL" y={250} size={52} color="#C9866E" />
        <Tag at={59.02} text="RATING 4.8 ★" y={360} size={52} color="#E8A43C" />
      </>
    ),
  },
  /* she laughs — no crack this time, just a soft sparkle */
  {
    from: 60.85,
    to: 63.2,
    env: 'cafeEve',
    keys: [
      [60.85, C(-0.6, 1.36, 0.25), off(C(-0.6, 1.36, 0.25), [MIA_C.x, 1.25, MIA_C.z], 0.25), 34],
      [63.2, C(-0.5, 1.4, 0.45), off(C(-0.5, 1.4, 0.45), [MIA_C.x, 1.22, MIA_C.z], 0.22), 36],
    ],
    items: (t) => [
      char(MIA_C, {...MIA, sit: true, expr: t > 60.9 ? 'laugh' : 'happy', makeup: 0.6, velvet: 1, holding: 'coffee', poses: [{t: 0, h: 'hold'}, {t: 61.6, h: 'cheeks'}], hopAt: 60.9, look: 1, tilt: t > 61.6 ? Math.sin(t * 6) * 5 : 0}),
      char(SARA_C, {...SARA, sit: true, expr: 'laugh', makeup: 0.6, velvet: 1, poses: [{t: 0, h: 'holdBoth'}], look: -1, flip: true}),
    ],
    ui: (t, cam) => {
      const f = face(cam, MIA_C.clone().add(V(0, -0.33, 0)));
      return <Spark x={f.x} y={f.y} t0={60.9} n={12} r={260} />;
    },
  },
  /* CTA: shows the bottle, friend thumbs up, yellow bag bottom right */
  {
    from: 63.2,
    to: SKINTINT5_S + 1,
    env: 'cafeEve',
    keys: [
      [63.2, C(0.5, 1.45, 2.3), C(-0.9, 1.0, -1.7), 46],
      [67.4, C(0.25, 1.45, 1.8), C(-0.9, 1.05, -1.7), 42],
    ],
    items: (t) => [
      char(MIA_C, {...MIA, sit: true, expr: 'happy', makeup: 0.6, velvet: 1, holding: 'product', product: PROD, sparkle: 1, poses: [{t: 0, h: 'hold'}, {t: 63.5, h: 'reach'}], hopAt: 63.5, look: 1}),
      char(SARA_C, {...SARA, sit: true, expr: 'smug', makeup: 0.6, velvet: 1, holding: 'thumb', poses: [{t: 0, h: 'wave'}], look: -1, flip: true, jump: t > 64.4 && t < 65.2 ? 8 : 0}),
    ],
    ui: () => (
      <>
        <div style={{position: 'absolute', left: 790, top: 1590}}>
          <Pop at={65.18}>
            <BeliBag size={220} />
          </Pop>
        </div>
        <div style={{position: 'absolute', left: 830, top: 1440}}>
          <Pop at={65.4}>
            <DownArrow size={120} />
          </Pop>
        </div>
      </>
    ),
  },
];

/* ---------- SFX: the user's sounds + Mixkit, sparingly ---------- */
// gosmell5: sfx1 short whoosh, sfx3 pop, sfx4 big swoosh, drone. skintint5/sfx: mk2945 crack, mk871 sparkle, mk1471 soft wind
const SFX: [string, number, number?, number?][] = [
  ['skintint5/sfx/mk2945', 2.96, 0.6, 1.2], // makeup cracks
  ['gosmell5/drone', 9.4, 0.3, 1.9], // drone shot
  ['gosmell5/sfx1', 18.55, 0.35], // dash behind her friend
  ['skintint5/sfx/mk871', 38.28, 0.35], // bottle appears
  ['gosmell5/sfx4', 40.25, 0.45], // dive into the bottle
  ['gosmell5/sfx3', 43.8, 0.35], // cap pops
  ['skintint5/sfx/mk1471', 44.4, 0.3], // feather-light drift
  ['skintint5/sfx/mk871', 60.9, 0.5], // laugh: sparkle, not crack
  ['gosmell5/sfx3', 65.5, 0.8], // beg kuning
];

// harsh noon sun: glare in the corner
const SunGlare: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen'}}>
    <div style={{position: 'absolute', right: -260, top: -260, width: 900, height: 900, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,248,220,0.75) 0%, rgba(255,226,170,0.25) 35%, rgba(255,220,160,0) 70%)', opacity: 0.85 + 0.08 * Math.sin(t * 2)}} />
    <div style={{position: 'absolute', left: 300, top: 520, width: 90, height: 90, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,240,200,0.35), rgba(255,240,200,0))'}} />
    <div style={{position: 'absolute', left: 150, top: 820, width: 160, height: 160, borderRadius: '50%', background: 'radial-gradient(circle, rgba(200,230,255,0.22), rgba(200,230,255,0))'}} />
  </AbsoluteFill>
);

export const SkinTint5Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  const shot = SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];
  const path = React.useMemo(() => camPath(shot.keys), [shot]);
  const cam0: Cam = path(t);
  const sh = shot.shake?.(t) ?? 0;
  const cam: Cam = sh ? {pos: cam0.pos.clone().add(V(Math.sin(t * 61) * sh, Math.sin(t * 47) * sh, 0)), look: cam0.look.clone().add(V(Math.sin(t * 53) * sh, Math.sin(t * 41) * sh, 0)), fov: cam0.fov} : cam0;
  const pcam = makeCam(cam);
  const items = shot.items(t);
  const [img, setImg] = React.useState<HTMLImageElement | null>(null);
  React.useEffect(() => {
    const h = delayRender('bottle image');
    const im = new Image();
    im.onload = () => {
      setImg(im);
      continueRender(h);
    };
    im.onerror = () => continueRender(h);
    im.src = staticFile(PROD);
  }, []);
  const fade = interpolate(t, [0, 0.35], [1, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={width} height={height} camera={{fov: cam.fov, position: [cam.pos.x, cam.pos.y, cam.pos.z], near: 0.1, far: 600}} gl={{antialias: true, preserveDrawingBuffer: true}}>
        <World t={t} env={shot.env} cam={cam} tint={shot.tint ? {T: TT, img, aspect: P_ASP} : undefined} blobs={items.filter((i) => (i.h ?? 1.75) === 1.75).map((i) => i.p)} />
      </ThreeCanvas>
      <Placed cam={pcam} items={items} env={shot.env} />
      {shot.sun && <SunGlare t={t} />}
      {shot.ui?.(t, pcam)}
      <Caption5 t={t} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile('skintint5/voice.mp3')} />
      {SFX.map(([s, at, v, len], i) => (
        <Sequence key={i} from={Math.round(at * 30)} durationInFrames={Math.round((len ?? 3.7) * 30)}>
          <Audio src={staticFile(`${s}.mp3`)} volume={(fr) => (v ?? 0.6) * (len ? Math.min(1, Math.max(0, (len * 30 - fr) / 12)) : 1)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
