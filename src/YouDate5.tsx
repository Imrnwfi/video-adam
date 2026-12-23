// YouDate5 — Style 5 (oyster_crabb): "first date esok, jerawat besar muncul" story → Y.O.U AcnePlus Spot Care Pro Serum.
// House at night (bathroom / bedroom / kitchen) → morning roommate → exploded tube + skin macro → café date.
// One ThreeCanvas; every shot = env + camera keyframes + placed characters/sprites. Claims only as the VO says them.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, continueRender, delayRender, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {Stickman, StickProps} from './s5/Stickman';
import {camPath, Cam, Env, H, Key, makeCam, W, World} from './s5/world5';
import {SPOT, HouseProps} from './s5/house5';
import {CAFE} from './s5/cafe5';
import {SKIN, SkinTimes} from './s5/skin5';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';
import captions from './captions-youdate5.json';

export const YOUDATE5_S = 71.5;
type Word = {text: string; start: number; end: number};
const words = captions as Word[];

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerpV = (a: THREE.Vector3, b: THREE.Vector3, k: number) => a.clone().lerp(b, Math.min(1, Math.max(0, k)));
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const P_ASP = 627 / 2043;
const SERUM = 'youacne5/serum.png';

/* ---------- cast (our own characters) ---------- */
const AIMAN: Partial<StickProps> = {outfit: 'teeOrange', hat: 'curly', seed: 1};
const AIMAN_PJ: Partial<StickProps> = {outfit: 'pyjama', hat: 'curly', seed: 1};
const AIMAN_SMART: Partial<StickProps> = {outfit: 'teeBlue', hat: 'curly', seed: 1};
const ROOMIE: Partial<StickProps> = {outfit: 'hoodie', hat: 'cap', hatColor: '#2E3A4A', seed: 4};
const DATE: Partial<StickProps> = {outfit: 'kurung', hat: 'hijab', hatColor: '#E86A8A', seed: 9};

/* ---------- placing 2D things into the 3D world ---------- */
type Placement = {p: THREE.Vector3; h?: number; el: (w: number) => React.ReactNode};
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
            {isChar && (
              <div style={{position: 'absolute', left: pr!.fx - w / 2 + w * 0.14, top: pr!.fy - 2 * w - w * 0.03, filter: `brightness(0) blur(${Math.max(6, w * 0.07)}px)`, opacity: env === 'roomNight' ? 0.12 : 0.07, transform: 'skewX(-8deg) scale(0.92)', transformOrigin: '50% 100%'}}>
                {it.el(w)}
              </div>
            )}
            <div style={{position: 'absolute', left: pr!.fx - (isChar ? w / 2 : 0), top: isChar ? pr!.fy - 2 * w : pr!.fy - pr!.hp, filter: LOOK[env]}}>
              {it.el(w)}
            </div>
          </React.Fragment>
        );
      })}
    </>
  );
};
const char = (p: THREE.Vector3, props: Partial<StickProps>): Placement => ({p, el: (w) => <Stickman {...(props as StickProps)} w={w} />});
const bottle = (p: THREE.Vector3, h: number, pop = -99, glow = false, rot = 0): Placement => ({p, h, el: (px) => <BottleImg h={px} pop={pop} glow={glow} rot={rot} />});
const BottleImg: React.FC<{h: number; pop: number; glow: boolean; rot?: number}> = ({h, pop, glow, rot = 0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = pop < -50 ? 1 : spring({frame: f - Math.round(pop * fps), fps, config: {damping: 11, mass: 0.6}});
  const w = h * P_ASP;
  return (
    <div style={{position: 'relative', left: -w / 2, width: w, height: h, transform: `scale(${s}) rotate(${rot}deg)`, transformOrigin: rot ? '50% 50%' : '50% 100%'}}>
      {glow && <div style={{position: 'absolute', left: -w * 1.2, top: -h * 0.15, width: w * 3.4, height: h * 1.3, borderRadius: '50%', background: 'radial-gradient(circle, rgba(220,255,190,0.7) 0%, rgba(220,255,190,0) 65%)'}} />}
      <Img src={staticFile(SERUM)} style={{position: 'relative', width: w, height: h}} />
    </div>
  );
};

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
const Emo: React.FC<{at: number; e: string; x: number; y: number; size?: number; until?: number; wob?: boolean}> = ({at, e, x, y, size = 120, until, wob}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  return (
    <div style={{position: 'absolute', left: x, top: y + (wob ? Math.sin(t * 4) * 12 : 0), fontSize: size, lineHeight: 1}}>
      <Pop at={at} until={until}>
        {e}
      </Pop>
    </div>
  );
};
// remedies swirling around the head (confused)
const Swirl: React.FC<{t0: number; cx: number; cy: number}> = ({t0, cx, cy}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  if (t < t0) return null;
  const k = Math.min(1, (t - t0) / 0.4);
  return (
    <>
      {['🧄', '🍯', '🪥', '❓', '🧄', '❓'].map((e, i) => {
        const a = t * 1.6 + (i / 6) * Math.PI * 2;
        return (
          <div key={i} style={{position: 'absolute', left: cx + Math.cos(a) * 300 * k - 50, top: cy + Math.sin(a) * 120 * k - 50, fontSize: 96, opacity: k, transform: `scale(${0.7 + 0.3 * Math.sin(a)})`}}>
            {e}
          </div>
        );
      })}
    </>
  );
};
// remedies tossed into the bin
const Toss: React.FC<{t0: number}> = ({t0}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  if (t < t0 - 0.2) return null;
  return (
    <>
      <div style={{position: 'absolute', left: 760, top: 1060, fontSize: 170, transform: `scale(${Math.min(1, (t - t0 + 0.2) / 0.3)})`}}>🗑️</div>
      {['🧄', '🍯', '🪥'].map((e, i) => {
        const d = (t - t0 - i * 0.7) / 0.9;
        if (d < 0 || d > 1) return null;
        const x = 330 + d * 500,
          y = 760 - Math.sin(d * Math.PI) * 300 + d * 360;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, fontSize: 110, transform: `rotate(${d * 540}deg) scale(${1 - d * 0.3})`}}>
            {e}
          </div>
        );
      })}
    </>
  );
};
const IngLabels: React.FC = () => (
  <div style={{position: 'absolute', top: 250, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
    {(
      [
        ['⬡ 4% NIACINAMIDE', 46.56, '#3C7DD9'],
        ['🌿 CENTELLA', 48.3, '#4DA82E'],
        ['● ACNEXTRACT™', 49.26, '#E8901E'],
      ] as [string, number, string][]
    ).map(([txt, at, c]) => (
      <Pop key={txt} at={at}>
        <div style={{background: c, color: '#fff', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 58, padding: '12px 34px', borderRadius: 24, border: '6px solid #141414', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>{txt}</div>
      </Pop>
    ))}
  </div>
);
const Flash: React.FC<{a: number; b: number; c: number; color?: string; max?: number}> = ({a, b, c, color = '#FFFFFF', max = 1}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const o = t < b ? lin(t, a, b) : 1 - lin(t, b, c);
  if (o <= 0) return null;
  return <AbsoluteFill style={{background: color, opacity: o * max}} />;
};
// a week of checks — consistency
const Week: React.FC<{t0: number}> = ({t0}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  if (t < t0) return null;
  const days = ['I', 'S', 'R', 'K', 'J', 'S', 'A'];
  return (
    <div style={{position: 'absolute', top: 250, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <Pop at={t0}>
        <div style={{display: 'flex', gap: 10, background: '#fff', border: '6px solid #141414', borderRadius: 22, padding: 14, boxShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>
          {days.map((d, i) => {
            const on = t > t0 + 0.4 + i * 0.4;
            return (
              <div key={i} style={{width: 92, height: 104, borderRadius: 14, background: on ? '#4DA82E' : '#EFEAE0', border: '4px solid #141414', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, color: on ? '#fff' : '#141414'}}>
                <div style={{fontSize: 28}}>{d}</div>
                <div style={{fontSize: 40, lineHeight: 1}}>{on ? '✓' : ''}</div>
              </div>
            );
          })}
        </div>
      </Pop>
    </div>
  );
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
type Shot = {from: number; to: number; env: Env; keys: Key[]; items: (t: number) => Placement[]; ui?: (t: number) => React.ReactNode; lamp?: boolean; shake?: (t: number) => number; house?: (t: number) => HouseProps; tube?: boolean};
const M = SPOT.mirror; // (-2.3, 0, -2.4)
const B = SPOT.bathSink; // (0.55, 0, -2.5)
const BEDSIT = V(-4.3, 0, -1.35);
const C = (x: number, y: number, z: number): [number, number, number] => [CAFE.x + x, y, CAFE.z + z];
const CV = (x: number, z: number) => V(CAFE.x + x, 0, CAFE.z + z);
const S = (x: number, y: number, z: number): [number, number, number] => [SKIN.x + x, y, SKIN.z + z];
const ST: SkinTimes = {drop: 46.0, nia: 46.56, cen: 48.3, acx: 49.26, flow: 50.0, six: 50.68, sixEnd: 52.4, unclog: 52.78, oil: 53.94, oil2: 54.5, calm: 55.0, calm2: 55.74, barrier: 56.82};
const off = (pos: [number, number, number], tgt: [number, number, number], frac: number): [number, number, number] => {
  const d = new THREE.Vector3(...tgt).sub(new THREE.Vector3(...pos));
  const dist = d.length();
  const right = new THREE.Vector3(-d.z, 0, d.x).normalize();
  const sh = frac * dist * Math.tan((22 * Math.PI) / 180) * (1080 / 1920);
  return [tgt[0] + right.x * sh, tgt[1], tgt[2] + right.z * sh];
};
const kick = (at: number, a = 0.06, d = 0.5) => (t: number) => (t > at && t < at + d ? a * (1 - (t - at) / d) : 0);
const ease = (k: number) => k * k * (3 - 2 * k);
// keys that follow a moving subject from the side (tracking shot)
const track = (t0: number, t1: number, at: (t: number) => THREE.Vector3, dz: number, y: number, fov: number, lead = 0.35): Key[] =>
  [0, 0.25, 0.5, 0.75, 1].map((k) => {
    const t = t0 + (t1 - t0) * k;
    const p = at(t);
    return [t, [p.x - lead, y, p.z + dz], [p.x + lead, 1.0, p.z], fov] as Key;
  });

// pacing in the bedroom (7.04–9.34): left then back right
const pace = (t: number) => {
  const k = lin(t, 7.1, 9.3);
  return k < 0.5 ? lerpV(V(-2.0, 0, -1.9), V(-4.1, 0, -1.7), ease(k / 0.5)) : lerpV(V(-4.1, 0, -1.7), V(-2.6, 0, -1.9), ease((k - 0.5) / 0.5));
};
// sprint bathroom → kitchen fridge (20.9–22.1)
const dash = (t: number) => {
  const k = lin(t, 20.95, 22.05);
  return k < 0.2 ? lerpV(V(0.55, 0, -2.3), V(1.2, 0, -1.4), k / 0.2) : k < 0.8 ? lerpV(V(1.2, 0, -1.4), V(5.6, 0, -1.6), (k - 0.2) / 0.6) : lerpV(V(5.6, 0, -1.6), V(6.3, 0, -2.55), (k - 0.8) / 0.2);
};
// roommate walks in (35.0–36.4)
const rmWalk = (t: number) => lerpV(V(-1.2, 0, -1.4), V(-3.15, 0, -1.55), ease(lin(t, 35.0, 36.4)));
// slow-mo throw of the tube onto the bed (40.7–42.3)
const TOSS_A = V(-3.0, 1.35, -1.5),
  TOSS_B = V(-4.55, 0.66, -1.95);
const tossK = (t: number) => {
  const k = lin(t, 40.7, 42.3);
  return k < 0.5 ? 0.5 * Math.pow(k / 0.5, 0.6) : 0.5 + 0.5 * Math.pow((k - 0.5) / 0.5, 1.6); // slows in the middle
};
const tossP = (t: number) => {
  const k = tossK(t);
  return lerpV(TOSS_A, TOSS_B, k).add(V(0, Math.sin(k * Math.PI) * 0.55, 0));
};
// café: Aiman stands and walks to the roommate's table (65.6–67.1)
const aimCafe = (t: number) => lerpV(CV(-1.5, -1.7), CV(1.25, -1.75), ease(lin(t, 65.7, 67.1)));

const SHOTS: Shot[] = [
  /* 0:00 HOOK — extreme close-up at the dim bathroom mirror, squeezing */
  {
    from: 0,
    to: 3.56,
    env: 'roomNight',
    shake: (t) => 0.004 + 0.004 * Math.sin(t * 30),
    keys: [
      [0, [0.95, 1.47, -1.15], [0.62, 1.38, -2.5], 36],
      [3.56, [0.9, 1.46, -1.4], [0.62, 1.4, -2.5], 32],
    ],
    items: (t) => [char(B, {...AIMAN_PJ, expr: 'nervous', acne: 0.2, zit: 0.55 + 0.05 * lin(t, 0, 3.5), poses: [{t: 0, h: 'dabBoth'}], shake: 3, sweat: true, lean: 6})],
  },
  /* the zit grows — POP: shake + red flash + sparks */
  {
    from: 3.56,
    to: 7.04,
    env: 'roomNight',
    shake: kick(5.56, 0.07, 0.7),
    keys: [
      [3.56, [0.62, 1.5, -1.0], [0.6, 1.4, -2.5], 36],
      [5.56, [0.62, 1.48, -1.3], [0.6, 1.41, -2.5], 32],
      [7.04, [0.64, 1.48, -1.2], [0.6, 1.41, -2.5], 34],
    ],
    items: (t) => [char(B, {...AIMAN_PJ, expr: t > 5.56 ? 'shock' : 'nervous', acne: 0.2, zit: t < 5.56 ? 0.6 + 0.15 * lin(t, 3.6, 5.5) : 1, zitGlow: t > 5.56 ? 0.5 * (1 - lin(t, 6, 7)) : 0, sting: t > 5.56 ? 1 - lin(t, 6.2, 7) : 0, hopAt: 5.56, poses: [{t: 0, h: 'dabBoth'}, {t: 5.56, h: 'up'}], sweat: true})],
    ui: () => <Flash a={5.5} b={5.6} c={5.95} color="#E8261A" max={0.55} />,
  },
  /* tracking: pacing the bedroom, hand on the cheek */
  {
    from: 7.04,
    to: 9.34,
    env: 'roomNight',
    house: () => ({clock: 21.9}),
    keys: track(7.04, 9.34, pace, 1.6, 1.35, 46),
    items: (t) => {
      const k = lin(t, 7.1, 9.3);
      const moving = k > 0 && k < 1;
      return [char(pace(t), {...AIMAN_PJ, expr: 'nervous', zit: 1, acne: 0.2, poses: [{t: 0, h: 'dab'}], walk: moving ? 1.8 : 0, flip: k < 0.5, lean: moving ? 6 : 0, sweat: true})];
    },
  },
  /* low angle: the wall clock racing */
  {
    from: 9.34,
    to: 11.2,
    env: 'roomNight',
    house: (t) => ({clock: 22.0 + 1.9 * lin(t, 9.34, 11.2)}),
    keys: [
      [9.34, [-2.4, 0.55, 0.6], [-3.3, 1.75, -3.2], 50],
      [11.2, [-2.5, 0.6, 0.3], [-3.3, 1.85, -3.4], 46],
    ],
    items: (t) => [char(V(-3.0, 0, -1.6), {...AIMAN_PJ, expr: t > 10.34 ? 'shock' : 'nervous', zit: 1, acne: 0.2, poses: [{t: 0, h: 'cheeks'}], look: 1, tilt: -10, hopAt: 10.4})],
  },
  /* wardrobe: yanks out the smartest shirt */
  {
    from: 11.2,
    to: 13.7,
    env: 'roomNight',
    house: (t) => ({clock: 23.9, wardrobe: lin(t, 11.3, 11.9)}),
    keys: [
      [11.2, [-3.3, 1.45, 1.0], off([-3.3, 1.45, 1.0], [-4.75, 1.1, -0.45], 0.35), 44],
      [13.7, [-3.6, 1.4, 0.6], off([-3.6, 1.4, 0.6], [-4.75, 1.1, -0.45], 0.35), 40],
    ],
    items: (t) => [char(V(-4.7, 0, -0.45), {...AIMAN_PJ, expr: t > 12.4 ? 'smug' : 'nervous', zit: 1, acne: 0.2, flip: t < 12.3, holding: t > 12.3 ? 'shirt' : 'none', poses: [{t: 0, h: 'reach'}, {t: 12.3, h: 'wave'}], hopAt: 12.35, lean: t < 12.3 ? -8 : 0})],
  },
  /* push-in: "bermulalah benda paling menyesal" */
  {
    from: 13.7,
    to: 17.12,
    env: 'roomNight',
    house: () => ({clock: 0.05, wardrobe: 1}),
    keys: [
      [13.7, [-2.5, 1.55, 1.6], off([-2.5, 1.55, 1.6], [-3.9, 1.3, -1.0], 0.25), 46],
      [17.12, [-3.2, 1.5, 0.25], off([-3.2, 1.5, 0.25], [-3.9, 1.38, -1.0], 0.25), 36],
    ],
    items: (t) => [char(V(-3.9, 0, -1.0), {...AIMAN_PJ, expr: t > 15.74 ? 'nervous' : 'smug', zit: 1, acne: 0.2, holding: 'shirt', poses: [{t: 0, h: 'hold'}], tilt: t > 15.74 ? -6 : 0})],
  },
  /* low angle at the sink, cold rim light: squeezing with two fingers */
  {
    from: 17.12,
    to: 20.9,
    env: 'roomNight',
    shake: kick(19.42, 0.04, 0.5),
    keys: [
      [17.12, [1.3, 0.45, -0.35], off([1.3, 0.45, -0.35], [0.55, 1.3, -2.5], 0.1), 54],
      [20.9, [1.15, 0.5, -0.6], off([1.15, 0.5, -0.6], [0.55, 1.3, -2.5], 0.1), 50],
    ],
    items: (t) => [char(B, {...AIMAN_PJ, expr: t > 19.4 ? 'shock' : 'angry', zit: 1, acne: 0.2, pain: lin(t, 18, 20), poses: [{t: 0, h: 'dabBoth'}], shake: 4, sweat: true, wet: lin(t, 17.5, 20.5) * 0.7, sting: t > 19.42 ? 1 - lin(t, 20.0, 20.8) : 0, lean: 8})],
  },
  /* tracking sprint: bathroom → kitchen fridge */
  {
    from: 20.9,
    to: 22.1,
    env: 'roomNight',
    house: (t) => ({fridge: lin(t, 21.8, 22.1)}),
    keys: track(20.9, 22.1, dash, 1.7, 1.3, 48, 0.5),
    items: (t) => {
      const k = lin(t, 20.95, 22.05);
      return [char(dash(t), {...AIMAN_PJ, expr: 'shock', zit: 1, acne: 0.2, pain: 1, walk: k > 0 && k < 1 ? 3 : 0, lean: k > 0 && k < 1 ? 14 : 0, poses: [{t: 0, h: 'dab'}], look: 1})];
    },
  },
  /* fridge light: ice wrapped in tissue, pressed till numb */
  {
    from: 22.1,
    to: 25.3,
    env: 'roomNight',
    house: () => ({fridge: 1}),
    keys: [
      [22.1, [5.25, 1.42, -1.25], off([5.25, 1.42, -1.25], [6.3, 1.35, -2.55], 0.28), 40],
      [25.3, [5.4, 1.42, -1.5], off([5.4, 1.42, -1.5], [6.3, 1.37, -2.55], 0.28), 36],
    ],
    items: (t) => [char(V(6.3, 0, -2.55), {...AIMAN_PJ, expr: t > 23.7 ? 'blank' : 'nervous', zit: 1, acne: 0.2, pain: 1, holding: 'ice', poses: [{t: 0, h: 'hold'}, {t: 22.5, h: 'dab'}], shake: t > 22.6 ? 4 : 0, tilt: t > 23.7 ? 14 : 0, lean: -4})],
  },
  /* 2 a.m.: clock → mirror, phone glow; "Tahniah!" */
  {
    from: 25.3,
    to: 28.48,
    env: 'roomNight',
    lamp: false,
    house: (t) => ({clock: 2.0, wardrobe: 1, glow: [-2.3, 1.55, -2.2, 3 * lin(t, 26.6, 27.3)]}),
    keys: [
      [25.3, [-3.0, 2.25, -2.75], [-3.25, 2.38, -4.0], 32],
      [26.3, [-2.2, 1.9, -1.6], [-2.6, 1.6, -2.6], 40],
      [28.48, [-1.4, 1.5, -1.25], off([-1.4, 1.5, -1.25], [-2.3, 1.4, -2.4], 0.28), 36],
    ],
    items: (t) => [char(M, {...AIMAN_PJ, expr: t > 27.24 ? 'shock' : 'blank', zit: 1, zitGlow: lin(t, 26.6, 27.3), acne: 0.2, holding: 'phone', poses: [{t: 0, h: 'phone'}], screen: 1, hopAt: 27.3})],
  },
  /* lying on the bed, defeated — the zit glows like a traffic light */
  {
    from: 28.48,
    to: 33.7,
    env: 'roomNight',
    lamp: false,
    house: (t) => ({clock: 2.1, wardrobe: 1, glow: [-5.0, 0.95, -3.15, 1 + 2.5 * lin(t, 31.6, 32.6)]}),
    keys: [
      [28.48, [-2.0, 2.0, -1.6], [-5.0, -0.1, -3.0], 68],
      [33.7, [-2.3, 1.7, -2.0], [-5.0, -0.05, -3.0], 62],
    ],
    items: (t) => [char(V(-5.0, 0.62, -1.5), {...AIMAN_PJ, expr: 'sad', zit: 1, zitGlow: 0.6 + 0.4 * lin(t, 31.6, 32.6), acne: 0.2, holding: 'phone', poses: [{t: 0, h: 'hold'}], screen: 0.6, lean: 90})],
  },
  /* "boleh nampak dari angkasa" — crane straight up out of the house, red beam into the sky */
  {
    from: 33.7,
    to: 34.84,
    env: 'roomNight',
    lamp: false,
    house: () => ({clock: 2.1, wardrobe: 1, glow: [-5.0, 0.95, -3.15, 14]}),
    keys: [
      [33.7, [-2.3, 1.7, -2.0], [-5.0, -0.05, -3.0], 62],
      [34.84, [-2.0, 34, 22], [-5.0, 3.0, -2.6], 50],
    ],
    items: () => [char(V(-5.0, 0.62, -1.5), {...AIMAN_PJ, expr: 'sad', zit: 1, zitGlow: 1, acne: 0.2, holding: 'phone', poses: [{t: 0, h: 'hold'}], screen: 0.6, lean: 90})],
  },
  /* morning: god rays, the roommate walks in with coffee, shakes head */
  {
    from: 34.84,
    to: 38.4,
    env: 'room',
    lamp: false,
    house: () => ({clock: 8.2, wardrobe: 1}),
    keys: [
      [34.84, [-1.9, 1.65, 2.5], [-3.6, 1.0, -1.7], 46],
      [38.4, [-2.5, 1.55, 1.1], [-3.7, 1.05, -1.6], 42],
    ],
    items: (t) => {
      const k = lin(t, 35.0, 36.4);
      return [
        char(BEDSIT, {...AIMAN_PJ, sit: true, expr: 'sad', zit: 1, zitGlow: 0.25, acne: 0.2, poses: [{t: 0, h: 'cheeks'}], lean: 8}),
        char(rmWalk(t), {...ROOMIE, expr: t > 36.4 ? 'disgust' : 'neutral', holding: 'coffee', poses: [{t: 0, h: 'hold'}], walk: k > 0 && k < 1 ? 1.4 : 0, flip: true, tilt: t > 36.4 ? Math.sin(t * 9) * 12 : 0}),
      ];
    },
  },
  /* low over Aiman's shoulder: "Stoplah dera muka kau" */
  {
    from: 38.4,
    to: 40.6,
    env: 'room',
    lamp: false,
    house: () => ({clock: 8.2, wardrobe: 1}),
    keys: [
      [38.4, [-4.1, 1.0, 0.55], off([-4.1, 1.0, 0.55], [-3.15, 1.35, -1.55], -0.15), 48],
      [40.6, [-4.05, 0.95, 0.35], off([-4.05, 0.95, 0.35], [-3.15, 1.33, -1.55], -0.15), 46],
    ],
    items: () => [char(V(-3.15, 0, -1.55), {...ROOMIE, expr: 'angry', holding: 'coffee', poses: [{t: 0, h: 'hold'}, {t: 38.54, h: 'point'}], talk: true, flip: true, jump: 6})],
  },
  /* slow-motion throw: the tube spins through the air onto the bed */
  {
    from: 40.6,
    to: 43.14,
    env: 'room',
    lamp: false,
    house: () => ({clock: 8.2, wardrobe: 1}),
    keys: [
      [40.6, [-2.4, 1.2, 0.4], [-3.4, 1.15, -1.7], 44],
      [42.3, [-3.4, 1.0, -0.2], [-4.4, 0.8, -1.9], 40],
      [43.14, [-4.4, 0.95, -1.2], [-4.55, 0.72, -1.95], 32],
    ],
    items: (t) => [
      char(BEDSIT, {...AIMAN_PJ, sit: true, expr: t > 42.3 ? 'shock' : 'sad', zit: 1, zitGlow: 0.2, acne: 0.2, poses: [{t: 0, h: 'cheeks'}], hopAt: 42.3}),
      char(V(-3.15, 0, -1.55), {...ROOMIE, expr: 'smug', holding: 'coffee', poses: [{t: 0, h: 'point'}, {t: 40.6, h: 'wave2'}], flip: true}),
      bottle(tossP(t), 0.42, -99, t > 42.3, t < 42.3 ? tossK(t) * 720 : 720),
    ],
    ui: () => <Flash a={42.85} b={43.14} c={43.45} />,
  },
  /* EXPLODED VIEW — the tube splits open, ingredients spin out */
  {
    from: 43.14,
    to: 45.6,
    env: 'skin',
    tube: true,
    keys: [
      [43.14, S(0.2, 4.7, 4.4), S(0, 4.65, 0.9), 40],
      [45.6, S(0.6, 4.5, 4.4), S(0, 4.4, 0.9), 44],
    ],
    items: () => [],
    ui: () => <Tag at={43.48} text="Y.O.U ACNEPLUS" y={260} size={60} color="#4DA82E" until={45.6} />,
  },
  /* follow the particles down onto the skin */
  {
    from: 45.6,
    to: 47.6,
    env: 'skin',
    tube: true,
    keys: [
      [45.6, S(0.6, 4.5, 4.4), S(0, 3.4, 0.9), 44],
      [47.6, S(1.4, 1.8, 5.8), S(0, 0.6, 1.6), 46],
    ],
    items: () => [],
    ui: () => <IngLabels />,
  },
  {
    from: 47.6,
    to: 50.4,
    env: 'skin',
    tube: true,
    keys: [
      [47.6, S(-2.8, 0.7, 4.6), S(0, 0.95, 1.6), 46],
      [50.4, S(-2.2, 0.85, 5.0), S(0, 0.95, 1.6), 46],
    ],
    items: () => [],
    ui: () => <IngLabels />,
  },
  /* six actions — arc across */
  {
    from: 50.4,
    to: 52.78,
    env: 'skin',
    keys: [
      [50.4, S(-3.6, 2.2, 6.2), S(0, 0.8, 1.6), 48],
      [52.78, S(3.6, 2.2, 6.2), S(0, 0.8, 1.6), 48],
    ],
    items: () => [],
  },
  /* cross-section: unclog + oil */
  {
    from: 52.78,
    to: 55.0,
    env: 'skin',
    keys: [
      [52.78, S(0.6, -0.2, 5.2), S(0, -0.4, 2), 42],
      [55.0, S(0.3, 0.1, 4.6), S(0, -0.3, 2), 40],
    ],
    items: () => [],
  },
  /* calm + barrier, crane up, flash out */
  {
    from: 55.0,
    to: 58.36,
    env: 'skin',
    keys: [
      [55.0, S(0, 0.6, 5.4), S(0, 0, 1.6), 44],
      [58.36, S(0, 3.0, 4.8), S(0, 0, 1.4), 46],
    ],
    items: () => [],
    ui: () => <Flash a={58.1} b={58.36} c={58.65} />,
  },
  /* morning routine at the sink — not overnight magic */
  {
    from: 58.36,
    to: 61.28,
    env: 'room',
    keys: [
      [58.36, [1.55, 1.5, 0.3], off([1.55, 1.5, 0.3], [0.55, 1.3, -2.5], -0.3), 44],
      [61.28, [1.15, 1.5, -0.3], off([1.15, 1.5, -0.3], [0.55, 1.32, -2.5], -0.3), 40],
    ],
    items: () => [char(B, {...AIMAN, expr: 'happy', zit: 0.75, acne: 0.2, holding: 'product', product: SERUM, poses: [{t: 0, h: 'spray'}, {t: 59.2, h: 'dab'}], sparkle: 1, lean: 4})],
  },
  /* konsisten: a week of checks */
  {
    from: 61.28,
    to: 63.74,
    env: 'room',
    keys: [
      [61.28, [1.6, 1.6, 1.9], [0.25, 1.05, -2.5], 46],
      [63.74, [-0.2, 1.6, 1.7], [0.85, 1.05, -2.5], 46],
    ],
    items: () => [char(B, {...AIMAN, expr: 'happy', zit: 0.6, acne: 0.2, holding: 'product', product: SERUM, poses: [{t: 0, h: 'spray'}, {t: 62.3, h: 'dab'}]})],
    ui: () => <Week t0={61.5} />,
  },
  /* CAFÉ — on the date, confident; then gets up */
  {
    from: 63.74,
    to: 67.2,
    env: 'cafe',
    keys: [
      [63.74, C(0.2, 1.45, 2.0), C(-0.95, 0.95, -1.8), 46],
      [65.6, C(-0.5, 1.35, 0.8), C(-1.0, 1.0, -1.8), 42],
      [67.2, C(0.5, 1.4, 1.0), C(0.9, 1.0, -1.9), 44],
    ],
    items: (t) => {
      const k = lin(t, 65.7, 67.1);
      return [
        char(aimCafe(t), {...AIMAN_SMART, sit: t < 65.7, expr: 'smug', zit: 0.3, acne: 0.15, poses: [{t: 0, h: 'cross'}, {t: 65.7, h: 'down'}], walk: k > 0 && k < 1 ? 1.4 : 0, look: 1, talk: t < 65.4}),
        char(CV(-0.28, -1.7), {...DATE, sit: true, expr: 'happy', poses: [{t: 0, h: 'holdBoth'}], look: -1, flip: true, blush: true}),
        char(CV(2.32, -2.1), {...ROOMIE, sit: true, expr: t > 66.4 ? 'angry' : 'neutral', zit: 0.55, zitAt: 'forehead', poses: [{t: 0, h: 'holdBoth'}, {t: 66.4, h: 'dabBoth'}], flip: true}),
      ];
    },
  },
  /* stops the roommate's hand, hands over the tube — CTA */
  {
    from: 67.2,
    to: YOUDATE5_S + 1,
    env: 'cafe',
    keys: [
      [67.2, C(1.0, 1.35, 0.7), C(1.85, 1.05, -1.9), 42],
      [71.47, C(1.4, 1.65, 1.6), C(1.85, 1.0, -1.9), 46],
    ],
    items: (t) => [
      char(CV(1.25, -1.75), {...AIMAN_SMART, expr: t > 68.3 ? 'happy' : 'smug', zit: 0.3, acne: 0.15, holding: t > 67.6 ? 'product' : 'none', product: SERUM, poses: [{t: 0, h: 'reach'}], sparkle: t > 67.6 ? 1 : 0, look: 1}),
      char(CV(2.32, -2.1), {...ROOMIE, sit: true, expr: t > 68.6 ? 'happy' : 'shock', zit: 0.55, zitAt: 'forehead', poses: [{t: 0, h: 'dabBoth'}, {t: 67.4, h: 'up'}, {t: 68.6, h: 'holdBoth'}], hopAt: 67.4, flip: true}),
      char(CV(-0.28, -1.7), {...DATE, sit: true, expr: 'happy', poses: [{t: 0, h: 'holdBoth'}], look: 1, flip: true}),
    ],
    ui: () => (
      <>
        <Tag at={68.12} text="Y.O.U ACNEPLUS" y={260} size={60} color="#4DA82E" />
        <div style={{position: 'absolute', left: 400, top: 1400}}>
          <Pop at={69.9}>
            <BeliBag size={280} />
          </Pop>
        </div>
        <div style={{position: 'absolute', left: 700, top: 1500}}>
          <Pop at={70.1}>
            <DownArrow />
          </Pop>
        </div>
      </>
    ),
  },
];

/* ---------- SFX: only the user's uploaded sounds, sparingly ---------- */
// sfx1 = short whoosh, sfx2 = impact, sfx3 = pop/click, sfx4 = big swoosh
const SFX: [string, number, number?, number?][] = [
  ['sfx2', 5.56, 0.5], // pop!
  ['sfx3', 12.35, 0.35], // shirt
  ['sfx2', 19.42, 0.4], // squeeze fails
  ['sfx1', 20.95, 0.4], // sprint
  ['sfx3', 27.3, 0.4], // tahniah
  ['drone', 33.7, 0.3], // crane up to space
  ['sfx1', 40.7, 0.4], // throw
  ['sfx4', 42.9, 0.5], // dive into the tube
  ['sfx3', 50.68, 0.3], // six orbs
  ['sfx2', 67.4, 0.35], // stop!
  ['sfx3', 69.9, 0.8], // beg kuning
];
const BEDS: [string, number, number, number][] = [['cricket', 25.3, 33.7, 0.12]];
const Bed: React.FC<{file: string; len: number; vol: number}> = ({file, len, vol}) => {
  const f = useCurrentFrame();
  const n = len * 30;
  const v = vol * Math.min(1, f / 20, (n - f) / 20);
  return <Audio src={staticFile(`gosmell5/${file}.mp3`)} loop volume={Math.max(0, v)} />;
};

export const YouDate5Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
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
  const [tubeImg, setTubeImg] = React.useState<HTMLImageElement | null>(null);
  React.useEffect(() => {
    const h = delayRender('tube image');
    const im = new Image();
    im.onload = () => {
      setTubeImg(im);
      continueRender(h);
    };
    im.onerror = () => continueRender(h);
    im.src = staticFile(SERUM);
  }, []);
  const fade = interpolate(t, [0, 0.35], [1, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={width} height={height} camera={{fov: cam.fov, position: [cam.pos.x, cam.pos.y, cam.pos.z], near: 0.1, far: 600}} gl={{antialias: true, preserveDrawingBuffer: true}}>
        <World t={t} env={shot.env} cam={cam} lamp={shot.lamp ?? true} skinT={ST} house={shot.house?.(t)} tube={shot.tube && tubeImg ? {t0: 44.9, img: tubeImg, aspect: P_ASP} : undefined} blobs={items.filter((i) => (i.h ?? 1.75) === 1.75).map((i) => i.p)} />
      </ThreeCanvas>
      <Placed cam={pcam} items={items} env={shot.env} />
      {shot.ui?.(t)}
      <Caption5 t={t} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile('youdate5/voice.mp3')} />
      {BEDS.map(([b, from, to, v], i) => (
        <Sequence key={`b${i}`} from={Math.round(from * 30)} durationInFrames={Math.round((to - from) * 30)}>
          <Bed file={b} len={to - from} vol={v} />
        </Sequence>
      ))}
      {SFX.map(([s, at, v, len], i) => (
        <Sequence key={i} from={Math.round(at * 30)} durationInFrames={Math.round((len ?? 3.7) * 30)}>
          <Audio src={staticFile(`gosmell5/${s}.mp3`)} volume={(fr) => (v ?? 0.6) * (len ? Math.min(1, Math.max(0, (len * 30 - fr) / 12)) : 1)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
