// YouAcne5 — Style 5 (oyster_crabb): "petua jerawat" story → Y.O.U AcnePlus Spot Care Pro Serum.
// Our own stickman characters in a three.js cut-away house (bedroom | bathroom | kitchen), day / night.
// One ThreeCanvas; every shot = env + camera keyframes + placed characters/sprites. Claims only as the VO says them.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {Stickman, StickProps} from './s5/Stickman';
import {camPath, Cam, Env, H, Key, makeCam, W, World} from './s5/world5';
import {SPOT} from './s5/house5';
import {SKIN, SkinTimes} from './s5/skin5';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';
import captions from './captions-youacne5.json';

export const YOUACNE5_S = 117.71;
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
const MAK: Partial<StickProps> = {outfit: 'kurung', hat: 'hijab', hatColor: '#2F8F7E', seed: 7};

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
              <div style={{position: 'absolute', left: pr!.fx - w / 2 + w * 0.32, top: pr!.fy - 2 * w - w * 0.08, filter: `brightness(0) blur(${Math.max(3, w * 0.04)}px)`, opacity: env === 'roomNight' ? 0.42 : 0.22, transform: 'skewX(-8deg)', transformOrigin: '50% 100%'}}>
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
const bottle = (p: THREE.Vector3, h: number, pop = -99, glow = false): Placement => ({p, h, el: (px) => <BottleImg h={px} pop={pop} glow={glow} />});
const BottleImg: React.FC<{h: number; pop: number; glow: boolean}> = ({h, pop, glow}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = pop < -50 ? 1 : spring({frame: f - Math.round(pop * fps), fps, config: {damping: 11, mass: 0.6}});
  const w = h * P_ASP;
  return (
    <div style={{position: 'relative', left: -w / 2, width: w, height: h, transform: `scale(${s})`, transformOrigin: '50% 100%'}}>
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
        ['⬡ 4% NIACINAMIDE', 69.46, '#3C7DD9'],
        ['🌿 CENTELLA', 71.48, '#4DA82E'],
        ['● ACNEXTRACT™', 72.36, '#E8901E'],
      ] as [string, number, string][]
    ).map(([txt, at, c]) => (
      <Pop key={txt} at={at}>
        <div style={{background: c, color: '#fff', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 58, padding: '12px 34px', borderRadius: 24, border: '6px solid #141414', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>{txt}</div>
      </Pop>
    ))}
  </div>
);
const Flash: React.FC<{a: number; b: number; c: number}> = ({a, b, c}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const o = t < b ? lin(t, a, b) : 1 - lin(t, b, c);
  if (o <= 0) return null;
  return <AbsoluteFill style={{background: '#FFFFFF', opacity: o}} />;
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
type Shot = {from: number; to: number; env: Env; keys: Key[]; items: (t: number) => Placement[]; ui?: (t: number) => React.ReactNode; honey?: (t: number) => number; lamp?: boolean; shake?: (t: number) => number};
const M = SPOT.mirror; // (-2.3, 0, -2.4)
const K = SPOT.kitCounter; // (4.5, 0, -2.6)
const B = SPOT.bathSink; // (0.55, 0, -2.5)
const BEDSIT = V(-4.3, 0, -1.35);
const DRESS = SPOT.dresser.clone().add(V(-0.38, 0, 0.12));
const S = (x: number, y: number, z: number): [number, number, number] => [SKIN.x + x, y, SKIN.z + z];
const ST: SkinTimes = {drop: 68.7, nia: 69.46, cen: 71.48, acx: 72.36, flow: 74.44, oil: 77.16, calm: 78.86, six: 82.0, sixEnd: 83.86, unclog: 85.32, oil2: 87.08, calm2: 88.76, barrier: 90.12};
const off = (pos: [number, number, number], tgt: [number, number, number], frac: number): [number, number, number] => {
  const d = new THREE.Vector3(...tgt).sub(new THREE.Vector3(...pos));
  const dist = d.length();
  const right = new THREE.Vector3(-d.z, 0, d.x).normalize();
  const sh = frac * dist * Math.tan((22 * Math.PI) / 180) * (1080 / 1920);
  return [tgt[0] + right.x * sh, tgt[1], tgt[2] + right.z * sh];
};
const kick = (at: number, a = 0.06, d = 0.5) => (t: number) => (t > at && t < at + d ? a * (1 - (t - at) / d) : 0);

const SHOTS: Shot[] = [
  /* 0:00 open on the pimply face, push in, then pull out to Aiman at the mirror with garlic */
  {
    from: 0,
    to: 5.66,
    env: 'room',
    keys: [
      [0, [-2.25, 1.44, -0.7], [-2.3, 1.38, -2.4], 40],
      [2.2, [-2.27, 1.42, -1.4], [-2.3, 1.38, -2.4], 30],
      [3.6, [-2.05, 1.46, -0.6], off([-2.05, 1.46, -0.6], [-2.3, 1.34, -2.4], 0.15), 40],
      [5.66, [-1.55, 1.5, 1.1], [-2.0, 1.2, -2.4], 44],
    ],
    items: (t) => [char(M, {...AIMAN, expr: t > 4.98 ? 'smug' : 'neutral', acne: 1, holding: 'garlic', poses: [{t: 0, h: 'hold'}, {t: 2.9, h: 'dab'}], garlic: lin(t, 3.2, 3.7), lean: t > 2.9 ? 5 : 0})],
  },
  /* side close-up: "petua orang dulu-dulu" */
  {
    from: 5.66,
    to: 7.76,
    env: 'room',
    keys: [
      [5.66, [-0.8, 1.5, -0.85], off([-0.8, 1.5, -0.85], [-2.3, 1.3, -2.4], 0.3), 40],
      [7.76, [-0.95, 1.52, -0.55], off([-0.95, 1.52, -0.55], [-2.3, 1.32, -2.4], 0.3), 38],
    ],
    items: () => [char(M, {...AIMAN, expr: 'smug', acne: 1, garlic: 1, holding: 'garlic', poses: [{t: 0, h: 'hold'}], lean: -4})],
  },
  /* other side: rubbing it in */
  {
    from: 7.76,
    to: 10.08,
    env: 'room',
    keys: [
      [7.76, [-3.6, 1.45, -0.9], off([-3.6, 1.45, -0.9], [-2.3, 1.32, -2.4], -0.08), 40],
      [10.08, [-3.4, 1.45, -1.2], off([-3.4, 1.45, -1.2], [-2.3, 1.34, -2.4], -0.08), 38],
    ],
    items: (t) => [char(M, {...AIMAN, expr: t > 9.4 ? 'nervous' : 'happy', acne: 1, garlic: 1, holding: 'garlic', poses: [{t: 0, h: 'dab'}], sweat: t > 9.4, lean: 7 + Math.sin(t * 9) * 2})],
  },
  /* PEDIH — jump, sparks, then heartbroken */
  {
    from: 10.08,
    to: 13.02,
    env: 'room',
    shake: kick(10.34, 0.05, 0.6),
    keys: [
      [10.08, [-2.1, 1.52, -0.3], [-2.42, 1.34, -2.4], 42],
      [11.4, [-2.1, 1.5, -0.1], [-2.42, 1.32, -2.4], 42],
      [13.02, [-1.7, 1.6, 0.6], [-2.5, 1.2, -2.4], 44],
    ],
    items: (t) => [char(M, {...AIMAN, expr: t > 11.6 ? 'sad' : 'shock', acne: 1, garlic: t < 10.4 ? 1 : 0, pain: lin(t, 10.3, 10.8), sting: t < 11.6 ? 1 : 1 - lin(t, 11.6, 12.4), steam: lin(t, 10.5, 11) * (1 - lin(t, 12, 12.8)), hopAt: 10.34, poses: [{t: 0, h: 'dab'}, {t: 10.4, h: 'cheeks'}], shake: t < 11.6 ? 5 : 0, sweat: true, lean: t > 11.6 ? 9 : 0})],
  },
  /* high corner: "takkan bawang je?" */
  {
    from: 13.02,
    to: 15.6,
    env: 'room',
    keys: [
      [13.02, [-0.7, 2.7, 1.5], [-2.85, 0.9, -2.0], 46],
      [15.6, [-1.0, 2.5, 1.2], [-2.85, 0.95, -2.0], 44],
    ],
    items: (t) => [char(V(-2.6, 0, -2.0), {...AIMAN, expr: t > 15.0 ? 'shock' : 'think', acne: 1, pain: 0.6, poses: [{t: 0, h: 'chin'}, {t: 15.0, h: 'up'}], look: 1, hopAt: 15.1})],
  },
  /* tracking: runs out of the bedroom, through the bathroom, into the kitchen */
  {
    from: 15.6,
    to: 18.48,
    env: 'room',
    honey: () => 1,
    keys: [
      [15.6, [-3.1, 1.35, 1.5], [-2.2, 1.0, -1.6], 46],
      [17.0, [0.2, 1.35, 1.7], [1.2, 1.0, -1.6], 46],
      [18.48, [3.0, 1.4, 1.5], [4.2, 1.0, -2.2], 46],
    ],
    items: (t) => {
      const k = lin(t, 15.7, 18.2);
      const p = k < 0.15 ? lerpV(V(-2.6, 0, -2.0), V(-1.9, 0, -1.4), k / 0.15) : k < 0.85 ? lerpV(V(-1.9, 0, -1.4), V(3.3, 0, -1.4), (k - 0.15) / 0.7) : lerpV(V(3.3, 0, -1.4), V(4.1, 0, -2.4), (k - 0.85) / 0.15);
      return [char(p, {...AIMAN, expr: 'laugh', acne: 1, pain: 0.5, walk: k > 0 && k < 1 ? 2.2 : 0, lean: k > 0 && k < 1 ? 12 : 0, look: 1})];
    },
  },
  /* low angle at the counter: grabs mak's honey, smears it on */
  {
    from: 18.48,
    to: 21.06,
    env: 'room',
    honey: (t) => (t < 18.85 ? 1 : 0),
    keys: [
      [18.48, [5.7, 0.85, -0.6], off([5.7, 0.85, -0.6], [4.5, 1.3, -2.7], 0.3), 46],
      [21.06, [5.4, 1.4, -1.0], off([5.4, 1.4, -1.0], [4.5, 1.32, -2.6], 0.3), 40],
    ],
    items: (t) => [char(K, {...AIMAN, expr: t > 20.2 ? 'happy' : 'smug', acne: 1, pain: 0.4, holding: t > 18.85 ? 'honey' : 'none', poses: [{t: 0, h: 'reach'}, {t: 18.85, h: 'hold'}, {t: 19.9, h: 'dab'}], honey: lin(t, 20.1, 20.6), look: -1, lean: t < 18.85 ? -8 : t > 19.9 ? 6 : 0})],
  },
  /* front close: "konon-konon nak bagi cepat baik" */
  {
    from: 21.06,
    to: 23.62,
    env: 'room',
    honey: () => 0,
    keys: [
      [21.06, [3.85, 1.48, -0.6], [4.35, 1.34, -2.6], 40],
      [23.62, [4.25, 1.48, -0.75], [4.4, 1.36, -2.6], 38],
    ],
    items: () => [char(K, {...AIMAN, expr: 'laugh', acne: 1, honey: 1, holding: 'honey', poses: [{t: 0, h: 'hold'}], jump: 10})],
    ui: () => <Spark x={460} y={720} t0={21.4} n={9} r={260} />,
  },
  /* wide: Mak storms in from the right */
  {
    from: 23.62,
    to: 25.46,
    env: 'room',
    honey: () => 0,
    keys: [
      [23.62, [6.6, 1.35, 1.6], [5.1, 1.05, -2.0], 48],
      [25.46, [6.3, 1.3, 1.2], [5.0, 1.05, -2.0], 48],
    ],
    items: (t) => {
      const k = lin(t, 23.9, 25.3);
      return [
        char(K, {...AIMAN, expr: t > 24.6 ? 'nervous' : 'sad', acne: 1, honey: 1, holding: 'honey', poses: [{t: 0, h: 'hold'}], look: 1}),
        char(lerpV(V(7.3, 0, -0.3), V(5.9, 0, -2.1), k), {...MAK, expr: 'angry', walk: k > 0 && k < 1 ? 1.6 : 0, lean: k > 0 && k < 1 ? -10 : 0, holding: 'ladle', poses: [{t: 0, h: 'scold'}], flip: true}),
      ];
    },
  },
  /* LOW ANGLE: Mak looms, Aiman cowers */
  {
    from: 25.46,
    to: 28.16,
    env: 'room',
    honey: () => 0,
    shake: kick(25.46, 0.06, 0.7),
    keys: [
      [25.46, [5.0, 0.4, 1.1], [5.0, 1.35, -2.2], 56],
      [28.16, [4.9, 0.38, 1.35], [5.0, 1.3, -2.2], 54],
    ],
    items: (t) => [
      char(K, {...AIMAN, expr: 'nervous', acne: 1, honey: 1, holding: 'honey', poses: [{t: 0, h: 'hold'}], sweat: true, shake: 3, hopAt: 25.5, lean: -12}),
      char(V(5.9, 0, -2.1), {...MAK, expr: 'angry', holding: 'ladle', poses: [{t: 0, h: 'scold'}], talk: true, flip: true, jump: 14, steam: 1, lean: Math.sin(t * 6) * 3}),
    ],
  },
  /* night: drone into the dim bathroom */
  {
    from: 28.16,
    to: 31.88,
    env: 'roomNight',
    keys: [
      [28.16, [0.8, 10, 12], [0.4, 0.6, -2.2], 52],
      [30.5, [0.0, 1.75, 2.0], [0.75, 1.15, -2.5], 44],
      [31.88, [-0.05, 1.6, 1.4], [0.78, 1.2, -2.5], 42],
    ],
    items: (t) => [char(B, {...AIMAN_PJ, expr: t > 30.9 ? 'smug' : 'think', acne: 1, holding: t > 30.9 ? 'toothpaste' : 'none', poses: [{t: 0, h: 'chin'}, {t: 30.9, h: 'hold'}]})],
  },
  /* side close-up in the dark, lit by the phone */
  {
    from: 31.88,
    to: 35.08,
    env: 'roomNight',
    keys: [
      [31.88, [1.7, 1.42, -0.9], off([1.7, 1.42, -0.9], [0.55, 1.32, -2.5], -0.3), 40],
      [35.08, [1.55, 1.42, -1.15], off([1.55, 1.42, -1.15], [0.55, 1.34, -2.5], -0.3), 38],
    ],
    items: (t) => [char(B, {...AIMAN_PJ, expr: t > 33.54 ? 'shock' : 'neutral', acne: 1, holding: 'phone', poses: [{t: 0, h: 'phone'}], look: 1, screen: 1, hopAt: 33.6})],
  },
  /* other side close-up: paste on thick */
  {
    from: 35.08,
    to: 37.52,
    env: 'roomNight',
    keys: [
      [35.08, [-0.6, 1.45, -0.95], off([-0.6, 1.45, -0.95], [0.55, 1.32, -2.5], 0.3), 40],
      [37.52, [-0.45, 1.45, -1.2], off([-0.45, 1.45, -1.2], [0.55, 1.34, -2.5], 0.3), 38],
    ],
    items: (t) => [char(B, {...AIMAN_PJ, expr: t > 36.9 ? 'smug' : 'happy', acne: 1, paste: lin(t, 35.5, 36.8), holding: 'toothpaste', poses: [{t: 0, h: 'dab'}], lean: 6 + Math.sin(t * 10) * 2})],
  },
  /* morning: drone into the bedroom; he wakes, sees, jumps */
  {
    from: 37.52,
    to: 39.98,
    env: 'room',
    lamp: false,
    keys: [
      [37.52, [-10, 8.5, 9.5], [-4.6, 0.6, -2.0], 52],
      [39.98, [-3.65, 1.3, 1.25], [-4.6, 0.95, -1.4], 44],
    ],
    items: (t) => [char(BEDSIT, {...AIMAN_PJ, sit: true, expr: t > 38.62 ? 'shock' : 'blank', acne: 1, pain: 0.4, poses: [{t: 0, h: 'up'}, {t: 38.62, h: 'cheeks'}], shake: t > 38.62 ? 3 : 0, hopAt: 38.62})],
  },
  /* low side close: pedih & kering */
  {
    from: 39.98,
    to: 42.2,
    env: 'room',
    lamp: false,
    keys: [
      [39.98, [-3.3, 0.95, 0.0], off([-3.3, 0.95, 0.0], [-4.3, 0.98, -1.35], -0.08), 42],
      [42.2, [-3.45, 0.95, -0.25], off([-3.45, 0.95, -0.25], [-4.3, 1.0, -1.35], -0.08), 40],
    ],
    items: () => [char(BEDSIT, {...AIMAN_PJ, sit: true, expr: 'sad', acne: 1, pain: 1, dry: 1, sting: 0.6, steam: 0.7, poses: [{t: 0, h: 'cheeks'}], sweat: true, lean: 8})],
  },
  /* orbiting, confused: whose tips to trust? */
  {
    from: 42.2,
    to: 46.04,
    env: 'room',
    lamp: false,
    keys: [
      [42.2, [-3.5, 2.1, 0.4], [-2.3, 1.15, -2.4], 46],
      [44.1, [-2.3, 2.2, 0.8], [-2.3, 1.15, -2.4], 46],
      [46.04, [-1.1, 2.1, 0.4], [-2.3, 1.15, -2.4], 46],
    ],
    items: (t) => [char(M, {...AIMAN, expr: 'nervous', acne: 1, pain: 0.6, dry: 0.6, poses: [{t: 0, h: 'scratch'}], tilt: Math.sin(t * 3) * 8, lean: Math.sin(t * 2) * 5})],
    ui: () => <Swirl t0={42.6} cx={540} cy={820} />,
  },
  /* low angle, arms up: anything, as long as it's gone */
  {
    from: 46.04,
    to: 50.2,
    env: 'room',
    lamp: false,
    keys: [
      [46.04, [-1.9, 0.4, 0.0], off([-1.9, 0.4, 0.0], [-2.3, 1.4, -2.4], 0.05), 52],
      [50.2, [-1.8, 0.45, 0.3], off([-1.8, 0.45, 0.3], [-2.3, 1.35, -2.4], 0.05), 50],
    ],
    items: (t) => [char(M, {...AIMAN, expr: t > 47.72 ? 'sad' : 'nervous', acne: 1, pain: 0.6, dry: 0.6, poses: [{t: 0, h: 'up'}, {t: 47.72, h: 'holdBoth'}], shake: t < 47.7 ? 3 : 0, lean: t > 47.72 ? 10 : 0})],
  },
  /* tak perlu seksa muka: toss it all */
  {
    from: 50.2,
    to: 56.1,
    env: 'room',
    lamp: false,
    keys: [
      [50.2, [-0.4, 1.7, 1.9], [-2.2, 1.0, -2.0], 46],
      [56.1, [-0.9, 1.6, 1.5], [-2.25, 1.05, -2.0], 44],
    ],
    items: (t) => [char(V(-2.6, 0, -2.0), {...AIMAN, expr: t > 54 ? 'happy' : 'sad', acne: 1, pain: 0.5, dry: 0.5, poses: [{t: 0, h: 'down'}, {t: 52.5, h: 'point'}, {t: 54.6, h: 'hips'}], lean: t < 52.5 ? 6 : 0})],
  },
  /* extreme close-up: kulit sensitif */
  {
    from: 56.1,
    to: 58.32,
    env: 'room',
    lamp: false,
    keys: [
      [56.1, [-2.35, 1.44, -0.25], [-2.72, 1.32, -2.0], 40],
      [58.32, [-2.4, 1.44, -0.45], [-2.72, 1.34, -2.0], 38],
    ],
    items: () => [char(V(-2.6, 0, -2.0), {...AIMAN, expr: 'nervous', acne: 1, pain: 0.8, dry: 0.5, sting: 0.25, poses: [{t: 0, h: 'cheeks'}]})],
  },
  /* over the shoulder: the right product, glowing on the dresser */
  {
    from: 58.32,
    to: 63.22,
    env: 'room',
    lamp: false,
    keys: [
      [58.32, [-1.12, 1.65, 1.9], [-2.4, 1.05, -3.0], 44],
      [63.22, [-1.2, 1.55, 0.9], [-2.45, 1.05, -3.2], 42],
    ],
    items: (t) => [char(V(-1.75, 0, -1.7), {...AIMAN, expr: t > 61.5 ? 'shock' : 'think', acne: 1, pain: 0.3, poses: [{t: 0, h: 'chin'}, {t: 60.42, h: 'point'}], look: -1, flip: true}), ...(t > 61.2 ? [bottle(DRESS, 0.5, 61.3, true)] : [])],
  },
  /* product hero: low macro orbit on the dresser */
  {
    from: 63.22,
    to: 66.4,
    env: 'room',
    lamp: false,
    keys: [
      [63.22, [-1.95, 1.0, -2.55], [-2.68, 1.13, -3.45], 36],
      [66.4, [-3.15, 1.05, -2.6], [-2.68, 1.13, -3.45], 34],
    ],
    items: () => [bottle(DRESS, 0.5, -99, true)],
    ui: () => (
      <>
        <Spark x={540} y={820} t0={63.3} n={12} r={260} />
        <Tag at={65.3} text="Y.O.U ACNEPLUS" y={270} size={60} color="#4DA82E" />
        <Tag at={65.9} text="SPOT CARE PRO SERUM" y={390} size={46} />
      </>
    ),
  },
  /* applies it — camera dives into the cheek */
  {
    from: 66.4,
    to: 68.56,
    env: 'room',
    lamp: false,
    keys: [
      [66.4, [-1.45, 1.45, -1.3], [-2.2, 1.38, -2.4], 40],
      [67.6, [-1.75, 1.42, -1.75], [-2.22, 1.36, -2.4], 30],
      [68.56, [-2.12, 1.34, -2.22], [-2.2, 1.33, -2.4], 16],
    ],
    items: () => [char(M, {...AIMAN, expr: 'happy', acne: 1, holding: 'product', product: SERUM, poses: [{t: 0, h: 'spray'}, {t: 66.9, h: 'dab'}], sparkle: 1, lean: 5})],
    ui: () => <Flash a={68.2} b={68.56} c={68.9} />,
  },
  /* SKIN MACRO — serum drop + ingredients */
  {
    from: 68.56,
    to: 71.4,
    env: 'skin',
    keys: [
      [68.56, S(0, 4.5, 6.6), S(0, 0.4, 1.6), 50],
      [71.4, S(1.6, 1.6, 5.6), S(0, 0.7, 1.6), 46],
    ],
    items: () => [],
    ui: () => (
      <>
        <Flash a={68.0} b={68.56} c={68.95} />
        <IngLabels />
      </>
    ),
  },
  {
    from: 71.4,
    to: 73.46,
    env: 'skin',
    keys: [
      [71.4, S(-2.8, 0.7, 4.6), S(0, 0.95, 1.6), 46],
      [73.46, S(-2.2, 0.85, 5.0), S(0, 0.95, 1.6), 46],
    ],
    items: () => [],
    ui: () => <IngLabels />,
  },
  /* cross-section: they flow into the pore */
  {
    from: 73.46,
    to: 77.0,
    env: 'skin',
    keys: [
      [73.46, S(0.5, 0.2, 6.4), S(0, -0.4, 2), 44],
      [77.0, S(0.2, -0.1, 5.3), S(0, -0.5, 2), 40],
    ],
    items: () => [],
  },
  /* top: oil shrinks, redness calms */
  {
    from: 77.0,
    to: 80.12,
    env: 'skin',
    keys: [
      [77.0, S(2.2, 2.6, 5.4), S(0, 0, 1.3), 44],
      [80.12, S(1.2, 2.2, 4.6), S(0, 0, 1.5), 42],
    ],
    items: () => [],
  },
  /* six actions */
  {
    from: 80.12,
    to: 83.86,
    env: 'skin',
    keys: [
      [80.12, S(-3.6, 2.2, 6.2), S(0, 0.8, 1.6), 48],
      [83.86, S(3.6, 2.2, 6.2), S(0, 0.8, 1.6), 48],
    ],
    items: () => [],
  },
  /* unclog + oil gone */
  {
    from: 83.86,
    to: 87.9,
    env: 'skin',
    keys: [
      [83.86, S(0.6, -0.2, 5.2), S(0, -0.4, 2), 42],
      [87.9, S(0.3, 0.1, 4.6), S(0, -0.3, 2), 40],
    ],
    items: () => [],
  },
  /* calm + barrier: crane up */
  {
    from: 87.9,
    to: 91.84,
    env: 'skin',
    keys: [
      [87.9, S(0, 0.6, 5.4), S(0, 0, 1.6), 44],
      [91.84, S(0, 3.0, 4.8), S(0, 0, 1.4), 46],
    ],
    items: () => [],
    ui: () => <Flash a={91.6} b={91.84} c={92.1} />,
  },
  /* back in the room: oily, clogged, pimples keep popping up */
  {
    from: 91.84,
    to: 97.72,
    env: 'room',
    lamp: false,
    keys: [
      [91.84, [-1.1, 1.5, -0.1], off([-1.1, 1.5, -0.1], [-2.3, 1.32, -2.4], 0.3), 40],
      [94.9, [-1.3, 1.48, -0.45], off([-1.3, 1.48, -0.45], [-2.3, 1.32, -2.4], 0.3), 38],
      [97.72, [-3.4, 1.5, -0.3], off([-3.4, 1.5, -0.3], [-2.3, 1.32, -2.4], -0.3), 38],
    ],
    items: (t) => [char(M, {...AIMAN, expr: t > 96.64 ? 'shock' : 'nervous', acne: t > 96.64 ? 1 : 0.78, sheen: 1, poses: [{t: 0, h: 'cheeks'}, {t: 94.88, h: 'scratch'}], hopAt: 96.7, lean: Math.sin(t * 2) * 4})],
  },
  /* morning routine at the sink, sunlight */
  {
    from: 97.72,
    to: 101.16,
    env: 'room',
    keys: [
      [97.72, [1.55, 1.5, 0.3], off([1.55, 1.5, 0.3], [0.55, 1.3, -2.5], -0.3), 44],
      [101.16, [1.15, 1.5, -0.3], off([1.15, 1.5, -0.3], [0.55, 1.32, -2.5], -0.3), 40],
    ],
    items: () => [char(B, {...AIMAN, expr: 'happy', acne: 1, holding: 'product', product: SERUM, poses: [{t: 0, h: 'spray'}, {t: 99.3, h: 'dab'}], sparkle: 1, lean: 4})],
  },
  /* not magic — finger wag to camera */
  {
    from: 101.16,
    to: 105.14,
    env: 'room',
    keys: [
      [101.16, [0.25, 1.5, -0.45], off([0.25, 1.5, -0.45], [0.55, 1.34, -2.5], 0.3), 40],
      [105.14, [0.3, 1.5, -0.7], off([0.3, 1.5, -0.7], [0.55, 1.36, -2.5], 0.3), 38],
    ],
    items: (t) => [char(B, {...AIMAN, expr: 'smug', acne: 1, poses: [{t: 0, h: 'point'}], lean: Math.sin(t * 7) * 3})],
  },
  /* konsisten: a week of checks */
  {
    from: 105.14,
    to: 108.6,
    env: 'room',
    keys: [
      [105.14, [1.6, 1.6, 1.9], [0.25, 1.05, -2.5], 46],
      [108.6, [-0.2, 1.6, 1.7], [0.85, 1.05, -2.5], 46],
    ],
    items: () => [char(B, {...AIMAN, expr: 'happy', acne: 1, holding: 'product', product: SERUM, poses: [{t: 0, h: 'spray'}, {t: 106.3, h: 'dab'}]})],
    ui: () => <Week t0={105.38} />,
  },
  /* low angle again: Mak + ladle, Aiman grins behind the serum */
  {
    from: 108.6,
    to: 111.62,
    env: 'room',
    honey: () => 1,
    keys: [
      [108.6, [4.9, 0.4, 0.9], [5.0, 1.35, -2.2], 56],
      [111.62, [4.8, 0.45, 1.15], [5.0, 1.3, -2.2], 54],
    ],
    items: (t) => [
      char(V(4.3, 0, -2.3), {...AIMAN, expr: 'laugh', acne: 1, holding: 'product', product: SERUM, poses: [{t: 0, h: 'spray'}], lean: -6}),
      char(V(5.6, 0, -2.0), {...MAK, expr: t > 110.4 ? 'angry' : 'smug', holding: 'ladle', poses: [{t: 0, h: 'scold'}], flip: true, jump: t > 110.4 ? 10 : 0}),
    ],
  },
  /* CTA: crane up, both happy */
  {
    from: 111.62,
    to: YOUACNE5_S + 1,
    env: 'room',
    honey: () => 1,
    keys: [
      [111.62, [4.6, 1.3, 0.6], [4.95, 1.2, -2.2], 46],
      [117.71, [4.9, 2.1, 2.6], [4.95, 1.05, -2.2], 48],
    ],
    items: () => [
      char(V(4.3, 0, -2.3), {...AIMAN, expr: 'happy', acne: 1, holding: 'product', product: SERUM, poses: [{t: 0, h: 'spray'}], jump: 8, sparkle: 1}),
      char(V(5.6, 0, -2.0), {...MAK, expr: 'happy', poses: [{t: 0, h: 'wave'}], flip: true}),
    ],
    ui: () => (
      <>
        <Tag at={112.26} text="CUBA Y.O.U ACNEPLUS!" y={260} size={54} color="#4DA82E" />
        <div style={{position: 'absolute', left: 400, top: 1400}}>
          <Pop at={115.68}>
            <BeliBag size={280} />
          </Pop>
        </div>
        <div style={{position: 'absolute', left: 700, top: 1500}}>
          <Pop at={115.9}>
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
  ['sfx2', 10.34, 0.5], // pedih
  ['sfx3', 15.0, 0.4], // idea
  ['sfx1', 15.7, 0.4], // lari ke dapur
  ['sfx2', 25.46, 0.5], // kena marah
  ['drone', 28.16, 0.3],
  ['sfx2', 38.62, 0.45], // still ada
  ['sfx1', 52.6, 0.35], // buang
  ['sfx3', 61.3, 0.45], // produk muncul
  ['sfx4', 68.2, 0.55], // dive into the skin
  ['sfx3', 82.0, 0.3], // six orbs
  ['sfx3', 115.68, 0.8], // beg kuning
];
const BEDS: [string, number, number, number][] = [['cricket', 28.16, 37.52, 0.15]];
const Bed: React.FC<{file: string; len: number; vol: number}> = ({file, len, vol}) => {
  const f = useCurrentFrame();
  const n = len * 30;
  const v = vol * Math.min(1, f / 20, (n - f) / 20);
  return <Audio src={staticFile(`gosmell5/${file}.mp3`)} loop volume={Math.max(0, v)} />;
};

export const YouAcne5Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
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
  const fade = interpolate(t, [0, 0.35], [1, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={width} height={height} camera={{fov: cam.fov, position: [cam.pos.x, cam.pos.y, cam.pos.z], near: 0.1, far: 600}} gl={{antialias: true, preserveDrawingBuffer: true}}>
        <World t={t} env={shot.env} cam={cam} honey={shot.honey?.(t) ?? 1} lamp={shot.lamp ?? true} skinT={ST} blobs={items.filter((i) => (i.h ?? 1.75) === 1.75).map((i) => i.p)} />
      </ThreeCanvas>
      <Placed cam={pcam} items={items} env={shot.env} />
      {shot.ui?.(t)}
      <Caption5 t={t} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile('youacne5/voice.mp3')} />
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
