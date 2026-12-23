// GoSmell5 — Style 5 (oyster_crabb): camping story. Our own stickman characters in a three.js campsite
// (day → golden afternoon → night campfire → tent → dawn product section → day CTA). One ThreeCanvas for the
// whole video; each shot sets environment + camera keyframes + which characters/sprites are placed in 3D.
// Claims only as the voiceover says them. Only the user's SFX, sparingly.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {Stickman, StickProps} from './s5/Stickman';
import {AIMAN_TENT, CAR, carLocal, camPath, Cam, Env, FIELD, FIRE, H, Key, makeCam, PITCH, SEATS, TABLE, TENT_IN, TREK, W, World} from './s5/world5';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';
import captions from './captions-gosmell5.json';

export const GOSMELL5_S = 140.85;
type Word = {text: string; start: number; end: number};
const words = captions as Word[];

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerpV = (a: THREE.Vector3, b: THREE.Vector3, k: number) => a.clone().lerp(b, Math.min(1, Math.max(0, k)));
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const P_ASP = 418 / 1508;
const BOT = (n: string) => `gosmell5/${n}.png`;

/* ---------- cast (our own characters) ---------- */
const AIMAN: Partial<StickProps> = {outfit: 'teeOrange', hat: 'curly', seed: 1};
const ALI: Partial<StickProps> = {outfit: 'teeBlue', hat: 'cap', hatColor: '#D83A2E', seed: 2};
const BOB: Partial<StickProps> = {outfit: 'flannel', hat: 'beanie', hatColor: '#F2C94C', seed: 3};
const CHA: Partial<StickProps> = {outfit: 'hoodie', hat: 'hair', seed: 4};
const DAN: Partial<StickProps> = {outfit: 'teeYellow', hat: 'cap', hatColor: '#2E5FA8', seed: 5};

/* ---------- placing 2D things into the 3D world ---------- */
type Placement = {p: THREE.Vector3; h?: number; el: (w: number) => React.ReactNode; z?: number};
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
  day: 'saturate(0.92) drop-shadow(0 6px 8px rgba(0,0,0,0.25))',
  golden: 'sepia(0.18) saturate(0.95) brightness(0.97) drop-shadow(-6px 0 12px rgba(255,170,90,0.35))',
  dawn: 'sepia(0.1) saturate(0.92) drop-shadow(0 6px 8px rgba(0,0,0,0.25))',
  night: 'brightness(0.8) saturate(0.85) drop-shadow(8px 0 14px rgba(255,140,50,0.4))',
  tent: 'brightness(0.9) sepia(0.15) drop-shadow(6px 0 12px rgba(255,160,80,0.35))',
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
          <div key={i} style={{position: 'absolute', left: pr!.fx - (isChar ? w / 2 : 0), top: isChar ? pr!.fy - 2 * w : pr!.fy - pr!.hp, filter: LOOK[env]}}>
            {it.el(w)}
          </div>
        );
      })}
    </>
  );
};
const char = (p: THREE.Vector3, props: Partial<StickProps>): Placement => ({p, el: (w) => <Stickman {...(props as StickProps)} w={w} />});
// product sprite standing on a point, world height h; centred on x
const bottle = (p: THREE.Vector3, h: number, file: string, pop = -99, glow = false): Placement => ({
  p,
  h,
  el: (px) => <BottleImg h={px} file={file} pop={pop} glow={glow} />,
});
const BottleImg: React.FC<{h: number; file: string; pop: number; glow: boolean}> = ({h, file, pop, glow}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = pop < -50 ? 1 : spring({frame: f - Math.round(pop * fps), fps, config: {damping: 11, mass: 0.6}});
  const w = h * P_ASP;
  return (
    <div style={{position: 'relative', left: -w / 2, width: w, height: h, transform: `scale(${s})`, transformOrigin: '50% 100%'}}>
      {glow && <div style={{position: 'absolute', left: -w, top: -h * 0.2, width: w * 3, height: h * 1.4, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,240,170,0.75) 0%, rgba(255,240,170,0) 65%)'}} />}
      <Img src={staticFile(file)} style={{position: 'relative', width: w, height: h}} />
    </div>
  );
};

/* ---------- overlay UI (minimal, reference-like) ---------- */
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
  // 1–2 words at a time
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

/* little 2D props used as placed sprites */
const Backpack: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 1.2} viewBox="0 0 100 120" style={{position: 'relative', left: -w / 2}}>
    <rect x="12" y="16" width="76" height="100" rx="22" fill="#4E6E3A" stroke="#141414" strokeWidth="5" />
    <rect x="24" y="62" width="52" height="40" rx="10" fill="#5E8046" stroke="#141414" strokeWidth="4" />
    <path d="M34 18 Q50 0 66 18" fill="none" stroke="#141414" strokeWidth="5" />
  </svg>
);
const Germs: React.FC<{t0: number; kill: number}> = ({t0, kill}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  if (t < t0) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      {Array.from({length: 7}, (_, i) => {
        const x = i % 2 ? 130 + ((i * 97) % 200) : 750 + ((i * 61) % 200),
          y = 560 + ((i * 113) % 520);
        const k = Math.max(0, 1 - Math.max(0, t - kill - i * 0.12) / 0.35);
        if (k <= 0) return null;
        const wob = Math.sin(t * 6 + i) * 6;
        return (
          <g key={i} transform={`translate(${x + wob} ${y}) scale(${k * (0.8 + (i % 3) * 0.2)})`}>
            <circle r={34} fill="#8BC34A" stroke="#141414" strokeWidth={5} />
            {Array.from({length: 6}, (_, j) => (
              <line key={j} x1={Math.cos(j) * 34} y1={Math.sin(j) * 34} x2={Math.cos(j) * 48} y2={Math.sin(j) * 48} stroke="#141414" strokeWidth={5} />
            ))}
            <circle cx={-10} cy={-6} r={6} fill="#141414" />
            <circle cx={10} cy={-6} r={6} fill="#141414" />
            <path d="M-12 14 Q0 4 12 14" fill="none" stroke="#141414" strokeWidth={4} />
          </g>
        );
      })}
    </svg>
  );
};
const Mist: React.FC<{t0: number; t1: number; x: number; y: number; dir?: number}> = ({t0, t1, x, y, dir = -1}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  if (t < t0 || t > t1 + 0.8) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      {Array.from({length: 18}, (_, i) => {
        const k = ((t - t0) * 1.6 + i / 18) % 1;
        const fade = t > t1 ? 1 - (t - t1) / 0.8 : 1;
        return <circle key={i} cx={x + dir * k * 260 + Math.sin(i * 3) * 30 * k} cy={y - k * 60 + Math.cos(i * 2) * 40 * k} r={6 + k * 22} fill="rgba(230,245,255,0.7)" opacity={(1 - k) * fade} />;
      })}
    </svg>
  );
};
const Items: React.FC<{t0: number; x: number; y: number}> = ({t0, x, y}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const kinds = ['👕', '🧦', '🩳', '🪥', '🧴', '🧦'];
  return (
    <>
      {kinds.map((k, i) => {
        const d = t - t0 - i * 0.55;
        if (d < 0 || d > 1.2) return null;
        const dir = i % 2 ? 1 : -1;
        return (
          <div key={i} style={{position: 'absolute', left: x + dir * d * 320, top: y - d * 520 + d * d * 520, fontSize: 90, transform: `rotate(${d * 400 * dir}deg)`}}>
            {k}
          </div>
        );
      })}
    </>
  );
};

/* ---------- shots ---------- */
type Shot = {
  from: number;
  to: number;
  env: Env;
  keys: Key[];
  items: (t: number) => Placement[];
  ui?: (t: number) => React.ReactNode;
  pitch?: (t: number) => number;
  ball?: (t: number) => THREE.Vector3 | null;
  warm?: boolean;
  tentGlow?: boolean;
};

const S0 = SEATS;
const SHOTS: Shot[] = [
  /* 0:00 drone over the day camp → the gang, excited */
  {
    from: 0,
    to: 9.0,
    env: 'day',
    keys: [
      [0, [26, 32, 62], [2, 2, -6], 55],
      [4.5, [8, 9, 22], [0, 1.4, 0], 48],
      [9.0, [0.5, 1.7, 8.4], [0, 1.15, 2.8], 42],
    ],
    items: (t) => {
      const j = t > 4.58 ? 40 : 0;
      const ex = t > 4.58 ? 'laugh' : 'happy';
      return [
        char(V(-1.25, 0, 2.9), {...ALI, expr: ex, jump: j, poses: [{t: 0, h: 'down'}, {t: 4.58, h: 'wave'}]}),
        char(V(-0.42, 0, 3.2), {...AIMAN, expr: ex, jump: j * 1.3, talk: t < 4.5, poses: [{t: 0, h: 'wave'}, {t: 4.58, h: 'up'}]}),
        char(V(0.45, 0, 3.0), {...BOB, expr: ex, jump: j, poses: [{t: 0, h: 'hips'}, {t: 4.58, h: 'wave2'}]}),
        char(V(1.25, 0, 2.7), {...CHA, expr: ex, jump: j * 0.8, poses: [{t: 0, h: 'down'}, {t: 4.58, h: 'wave'}]}),
      ];
    },
    ui: () => <Tag at={1.5} text="3 HARI 2 MALAM ⛺" y={300} size={50} />,
  },
  /* busy camp: wide */
  {
    from: 9.0,
    to: 13.5,
    env: 'day',
    keys: [
      [9.0, [3, 4.2, 11], [0.5, 0.9, 1.5], 50],
      [13.5, [-1.5, 3.4, 9.5], [-1.5, 0.9, 1.5], 48],
    ],
    pitch: (t) => 0.25 + lin(t, 9, 15) * 0.75,
    items: (t) => [
      char(V(-4.4, 0, 4.2), {...ALI, expr: 'happy', poses: [{t: 0, h: 'dig'}]}),
      char(lerpV(V(-1.5, 0, 1), V(-3.4, 0, -2.6), lin(t, 9, 13.5)), {...BOB, expr: 'happy', walk: 1, holding: 'logs', poses: [{t: 0, h: 'carry'}], flip: true}),
      char(V(3.9, 0, 1.8), {...CHA, expr: 'happy', holding: 'pot', poses: [{t: 0, h: 'carry'}]}),
      char(lerpV(V(1, 0, 3), V(6.5, 0, 4.8), lin(t, 9, 13.5)), {...AIMAN, expr: 'happy', walk: 1.1}),
    ],
  },
  /* tracking past each job: tent, firewood, cooking */
  {
    from: 13.5,
    to: 18.52,
    env: 'day',
    keys: [
      [13.5, [-6.4, 2.3, 9.4], [-5.0, 0.9, 2.8], 44],
      [15.0, [-3.2, 2.4, 8.2], [-3.8, 0.9, -2.4], 44],
      [16.5, [1.8, 2.1, 7.2], [4.4, 1.0, 1.4], 42],
      [18.52, [3.0, 1.8, 6.0], [4.4, 1.05, 1.4], 40],
    ],
    pitch: (t) => 0.25 + lin(t, 13.5, 14.8) * 0.75,
    items: (t) => [
      char(V(-3.9, 0, 4.0), {...ALI, expr: t > 14.6 ? 'happy' : 'neutral', poses: [{t: 0, h: 'dig'}, {t: 14.6, h: 'wave'}]}),
      char(lerpV(V(-2.6, 0, -1.6), V(-3.5, 0, -2.7), lin(t, 14.5, 16)), {...BOB, expr: 'happy', walk: t < 16 ? 1 : 0, holding: 'logs', poses: [{t: 0, h: 'carry'}], flip: true}),
      char(V(3.95, 0, 1.75), {...CHA, expr: 'happy', talk: true, poses: [{t: 0, h: 'hold'}]}),
    ],
  },
  /* Aiman takes a box out of the car boot and carries it to the camp */
  {
    from: 18.52,
    to: 24.02,
    env: 'day',
    keys: [
      [18.52, [2.6, 1.9, 4.5], [8.4, 1.1, 5.9], 44],
      [20.2, [2.8, 1.85, 5.0], [7.4, 1.05, 5.4], 44],
      [22.2, [3.0, 1.8, 6.4], [5.8, 1.05, 3.9], 44],
      [24.02, [3.2, 1.7, 7.2], [5.0, 1.05, 3.0], 44],
    ],
    items: (t) => {
      const start = carLocal(-2.95, 0.95);
      const k = lin(t, 20.0, 23.6);
      const got = t > 19.55;
      return [
        char(lerpV(start, V(5.0, 0, 3.0), k), {
          ...AIMAN,
          expr: t > 22 ? 'happy' : 'neutral',
          walk: k > 0 && k < 1 ? 1.2 : 0,
          holding: got ? 'box' : 'none',
          poses: [{t: 0, h: 'reach'}, {t: 19.55, h: 'boxCarry'}],
          sweat: t > 22.5,
          flip: k <= 0,
          jump: t > 22 && t < 23.6 ? 12 : 0,
        }),
      ];
    },
    ui: () => <Tag at={22.26} text="BERSEMANGAT! 💪" y={330} size={50} />,
  },
  /* sweaty close-up */
  {
    from: 24.02,
    to: 27.3,
    env: 'day',
    keys: [
      [24.02, [5.0, 1.45, 6.0], [5.0, 1.25, 3.0], 38],
      [27.3, [5.0, 1.4, 5.1], [5.0, 1.35, 3.0], 36],
    ],
    items: (t) => [char(V(5.0, 0, 3.0), {...AIMAN, expr: t > 25.8 ? 'nervous' : 'happy', holding: t < 25.1 ? 'box' : 'none', poses: [{t: 0, h: 'boxCarry'}, {t: 25.1, h: 'fan'}], sweat: true, wet: lin(t, 25.8, 27.0)})],
  },
  /* golden: drone over the forest trek */
  {
    from: 27.3,
    to: 30.1,
    env: 'golden',
    keys: [
      [27.3, [-8, 16, 22], [-24, 1, 4], 52],
      [30.1, [-17, 4.5, 11], [-26, 1.2, 4], 46],
    ],
    items: (t) => [0, 1, 2, 3].map((i) => char(V(TREK.x + 1.8 * i - (t - 27.3) * 0.9, 0, TREK.z), {...[AIMAN, ALI, BOB, CHA][i], expr: 'happy', walk: 1, flip: true})),
  },
  /* trekking, side tracking */
  {
    from: 30.1,
    to: 31.44,
    env: 'golden',
    keys: [
      [30.1, [-24.5, 1.5, 9.2], [-26.5, 1.1, 4], 42],
      [31.44, [-26.0, 1.5, 9.2], [-28.0, 1.1, 4], 42],
    ],
    items: (t) => [0, 1, 2].map((i) => char(V(TREK.x - 0.5 + 1.3 * i - (t - 30.1) * 1.1, 0, TREK.z), {...[AIMAN, ALI, BOB][i], expr: i === 0 ? 'laugh' : 'happy', walk: 1, flip: true})),
    ui: () => <Tag at={30.38} text="JUNGLE TREKKING 🌲" y={330} size={48} />,
  },
  /* football */
  {
    from: 31.44,
    to: 33.76,
    env: 'golden',
    keys: [
      [31.44, [0.3, 2.2, 31.5], [0, 1.0, 24], 46],
      [33.76, [1.0, 1.9, 30.2], [0, 1.0, 24], 46],
    ],
    ball: (t) => {
      const k = ((t - 31.44) / 1.1) % 1;
      const leg = Math.floor((t - 31.44) / 1.1) % 2;
      const x = leg ? 1.0 - 2.0 * k : -1.0 + 2.0 * k;
      return V(x, 0.18 + Math.sin(k * Math.PI) * 1.4, 24.3);
    },
    items: (t) => [
      char(V(-1.3, 0, 23.8), {...ALI, expr: 'happy', poses: [{t: 0, h: 'hips'}]}),
      char(V(1.3, 0, 23.8), {...BOB, expr: 'laugh', poses: [{t: 0, h: 'wave'}]}),
      char(lerpV(V(2.6, 0, 26), V(0.3, 0, 25.4), lin(t, 31.6, 33.5)), {...AIMAN, expr: 'laugh', walk: 1.6, flip: true, poses: [{t: 0, h: 'wave'}]}),
    ],
    ui: () => <Tag at={31.44} text="MAIN BOLA ⚽" y={330} size={48} />,
  },
  /* Aiman can't sit still */
  {
    from: 33.76,
    to: 37.82,
    env: 'golden',
    keys: [
      [33.76, [0.4, 1.1, 29.0], [0, 1.35, 24], 44],
      [37.82, [0.2, 1.2, 27.3], [0, 1.45, 24], 40],
    ],
    items: () => [
      char(V(-1.0, 0, 22.0), {...ALI, expr: 'happy', poses: [{t: 0, h: 'hips'}]}),
      char(V(1.05, 0, 22.1), {...CHA, expr: 'happy', poses: [{t: 0, h: 'wave'}]}),
      char(V(0, 0, 24), {...AIMAN, expr: 'laugh', jump: 70, talk: true, poses: [{t: 33.76, h: 'wave2'}, {t: 36.1, h: 'up'}], sweat: true}),
    ],
    ui: () => <Tag at={36.1} text="SEMUA NAK JOIN! 🙋" y={330} size={48} />,
  },
  /* night: drone down to the campfire */
  {
    from: 37.82,
    to: 41.02,
    env: 'night',
    warm: true,
    keys: [
      [37.82, [14, 20, 30], [0, 1, -1], 52],
      [41.02, [2.5, 3.6, 7.5], [0, 0.9, -1.2], 46],
    ],
    items: () => [
      char(S0[0], {...AIMAN, sit: true, expr: 'happy', talk: true}),
      char(S0[1], {...ALI, sit: true, expr: 'laugh'}),
      char(S0[2], {...BOB, sit: true, expr: 'happy', holding: 'stick', poses: [{t: 0, h: 'marsh'}]}),
      char(S0[3], {...CHA, sit: true, expr: 'happy', holding: 'guitar', poses: [{t: 0, h: 'guitar'}]}),
      char(S0[4], {...DAN, sit: true, expr: 'smug', holding: 'torch', poses: [{t: 0, h: 'torch'}]}),
    ],
  },
  /* marshmallow */
  {
    from: 41.02,
    to: 42.84,
    env: 'night',
    warm: true,
    keys: [
      [41.02, [-0.4, 1.25, 0.7], [-1.9, 0.95, -1.7], 42],
      [42.84, [-0.7, 1.2, 0.3], [-1.9, 1.0, -1.7], 40],
    ],
    items: () => [char(S0[2], {...BOB, sit: true, expr: 'happy', holding: 'stick', poses: [{t: 0, h: 'marsh'}]})],
  },
  /* guitar */
  {
    from: 42.84,
    to: 44.18,
    env: 'night',
    warm: true,
    keys: [
      [42.84, [0.5, 1.25, 0.6], [1.9, 0.95, -1.8], 42],
      [44.18, [0.75, 1.2, 0.2], [1.9, 1.0, -1.8], 40],
    ],
    items: () => [char(S0[3], {...CHA, sit: true, expr: 'happy', talk: true, holding: 'guitar', poses: [{t: 0, h: 'guitar'}]})],
  },
  /* ghost story with a torch */
  {
    from: 44.18,
    to: 46.16,
    env: 'night',
    warm: true,
    keys: [
      [44.18, [1.6, 1.15, -0.6], [2.6, 1.05, -3.4], 42],
      [46.16, [1.8, 1.1, -1.1], [2.6, 1.1, -3.4], 38],
    ],
    items: () => [char(S0[4], {...DAN, sit: true, expr: 'smug', talk: true, holding: 'torch', poses: [{t: 0, h: 'torch'}]})],
    ui: () => <Tag at={44.86} text="CERITA SERAM 👻" y={330} size={48} />,
  },
  /* everyone chatting; a friend gets up and moves */
  {
    from: 46.16,
    to: 51.6,
    env: 'night',
    warm: true,
    keys: [
      [46.16, [0.2, 2.2, 6.8], [0, 0.9, -0.8], 48],
      [51.6, [0.5, 2.0, 6.0], [0.3, 0.95, -0.6], 48],
    ],
    items: (t) => {
      const up = t > 49.62;
      const k = lin(t, 50.0, 51.6);
      return [
        char(S0[0], {...AIMAN, sit: true, expr: t > 50 ? 'think' : 'laugh', look: t > 50 ? 1 : 0}),
        char(up ? lerpV(V(1.2, 0, 0.4), V(2.9, 0, -0.2), k) : S0[1], {...ALI, sit: !up, expr: up ? 'disgust' : 'laugh', walk: up && k > 0 && k < 1 ? 1 : 0}),
        char(S0[2], {...BOB, sit: true, expr: 'laugh'}),
        char(S0[3], {...CHA, sit: true, expr: 'happy', holding: 'guitar', poses: [{t: 0, h: 'guitar'}]}),
        char(S0[4], {...DAN, sit: true, expr: 'laugh'}),
      ];
    },
  },
  /* Aiman: "Eh, kau nak pergi mana?" */
  {
    from: 51.6,
    to: 56.15,
    env: 'night',
    warm: true,
    keys: [
      [51.6, [-0.75, 1.25, 3.0], [-1.2, 1.0, 0.5], 40],
      [56.15, [-0.85, 1.2, 2.4], [-1.2, 1.05, 0.5], 38],
    ],
    items: (t) => [char(S0[0], {...AIMAN, sit: true, expr: t > 54 ? 'neutral' : 'think', look: 1, talk: t > 54 && t < 55.4, poses: [{t: 0, h: 'chin'}, {t: 54, h: 'point'}]})],
  },
  /* friend: "Aku nak duduk tempat lain lah..." */
  {
    from: 56.15,
    to: 61.9,
    env: 'night',
    warm: true,
    keys: [
      [56.15, [2.2, 1.55, 2.6], [2.9, 1.2, -0.2], 40],
      [61.9, [2.4, 1.5, 1.9], [2.9, 1.25, -0.2], 38],
    ],
    items: (t) => [char(V(2.9, 0, -0.2), {...ALI, expr: 'disgust', look: -1, talk: t > 57.4 && t < 60.9, poses: [{t: 0, h: 'hips'}, {t: 59.0, h: 'fan'}]})],
  },
  /* blank face, second friend walks over and covers nose */
  {
    from: 61.9,
    to: 67.95,
    env: 'night',
    warm: true,
    keys: [
      [61.9, [-1.05, 1.25, 2.6], [-1.15, 1.0, 0.5], 38],
      [63.36, [-0.95, 1.35, 3.9], [-0.9, 1.0, 0.7], 44],
      [67.95, [-0.9, 1.4, 4.3], [-0.9, 1.05, 0.8], 44],
    ],
    items: (t) => {
      const k = lin(t, 64.6, 66.6);
      return [
        char(S0[0], {...AIMAN, sit: true, expr: 'blank', sweat: t > 66.8}),
        ...(t > 63.3 ? [char(lerpV(V(-3.4, 0, 1.6), V(-0.5, 0, 1.0), k), {...BOB, expr: t > 66.3 ? 'disgust' : 'neutral', walk: k > 0 && k < 1 ? 1 : 0, poses: [{t: 0, h: 'down'}, {t: 66.44, h: 'nose2'}]})] : []),
      ];
    },
  },
  /* "Weh, siapa yang tak mandi ni?!" */
  {
    from: 67.95,
    to: 72.99,
    env: 'night',
    warm: true,
    keys: [
      [67.95, [-0.25, 1.5, 2.9], [-0.5, 1.3, 1.0], 40],
      [72.99, [-0.3, 1.45, 2.5], [-0.5, 1.35, 1.0], 38],
    ],
    items: (t) => [char(V(-0.5, 0, 1.0), {...BOB, expr: 'disgust', talk: (t > 67.95 && t < 70.1) || (t > 70.5 && t < 71.9), poses: [{t: 0, h: 'nose'}, {t: 70.5, h: 'point'}], shake: 3, look: -1})],
  },
  /* Aiman sniffs his shirt… it's him */
  {
    from: 72.99,
    to: 81.05,
    env: 'night',
    warm: true,
    keys: [
      [72.99, [-1.0, 1.15, 2.9], [-1.2, 1.05, 0.5], 40],
      [81.05, [-1.1, 1.1, 2.05], [-1.2, 1.1, 0.5], 36],
    ],
    items: (t) => [
      char(S0[0], {
        ...AIMAN,
        sit: true,
        expr: t > 76.85 ? 'shock' : t > 75.13 ? 'disgust' : 'nervous',
        sweat: true,
        tilt: t > 75.13 && t < 76.85 ? 18 : 0,
        poses: [{t: 0, h: 'down'}, {t: 75.13, h: 'sniff'}, {t: 76.85, h: 'cheeks'}],
        stink: lin(t, 75.3, 76.0),
        flies: t > 78.05,
        shake: t > 76.85 ? 4 : 0,
      }),
    ],
  },
  /* friends tease: "Aiman si Raja Bau" */
  {
    from: 81.05,
    to: 87.11,
    env: 'night',
    warm: true,
    keys: [
      [81.05, [0, 1.7, 5.8], [0, 1.05, 0.6], 46],
      [87.11, [0, 1.45, 4.1], [0, 1.3, 1.2], 40],
    ],
    items: (t) => [
      char(V(-1.55, 0, 0.6), {...ALI, expr: 'laugh', poses: [{t: 0, h: 'point'}], flip: true, jump: 10}),
      char(V(1.6, 0, 0.5), {...BOB, expr: 'laugh', poses: [{t: 0, h: 'belly'}], jump: 10}),
      char(V(-0.85, 0, -0.5), {...CHA, expr: 'laugh', poses: [{t: 0, h: 'nose'}]}),
      char(V(0.9, 0, -0.6), {...DAN, expr: 'laugh', poses: [{t: 0, h: 'point'}], flip: true}),
      char(V(0, 0, 1.3), {...AIMAN, expr: 'sad', blush: true, stink: 1, flies: true, crown: t > 85.93 ? Math.min(1, (t - 85.93) / 0.25) : 0}),
    ],
    ui: () => <Tag at={85.43} text="AIMAN SI RAJA BAU 👑" y={330} size={50} color="#E8463A" />,
  },
  /* into the tent, sad */
  {
    from: 87.11,
    to: 89.67,
    env: 'night',
    warm: true,
    keys: [
      [87.11, [1.0, 1.9, -1.0], [-1.5, 0.9, -8], 44],
      [89.67, [0.6, 1.7, -2.2], [-1.5, 0.9, -8], 42],
    ],
    items: (t) => [char(lerpV(V(-0.8, 0, -3.6), V(-1.45, 0, -6.4), lin(t, 87.5, 89.5)), {...AIMAN, expr: 'sad', walk: 0.8, stink: 1})],
  },
  /* inside the tent: rummaging the bag */
  {
    from: 89.67,
    to: 94.17,
    env: 'tent',
    keys: [
      [89.67, [200.1, 1.5, 202.9], [200.3, 0.85, 199.0], 46],
      [94.17, [200.15, 1.4, 202.4], [200.3, 0.95, 199.1], 44],
    ],
    items: (t) => [char(V(200.0, 0, 199.7), {...AIMAN, expr: t > 93.41 ? 'shock' : 'sad', poses: [{t: 0, h: 'dig'}], shake: t > 89.81 && t < 93.3 ? 5 : 0})],
    ui: () => <Items t0={89.9} x={600} y={1000} />,
  },
  /* found GoSmell */
  {
    from: 94.17,
    to: 98.81,
    env: 'tent',
    keys: [
      [94.17, [200.0, 1.35, 202.0], [200.0, 1.3, 199.7], 40],
      [98.81, [200.0, 1.35, 201.5], [200.0, 1.35, 199.7], 38],
    ],
    items: () => [char(V(200.0, 0, 199.7), {...AIMAN, expr: 'happy', holding: 'product', product: BOT('original'), poses: [{t: 0, h: 'spray'}], jump: 6})],
    ui: (t) => (
      <>
        {t > 94.6 && <div style={{position: 'absolute', left: 540, top: 560, width: 700, height: 700, marginLeft: -350, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,240,170,0.35) 0%, rgba(255,240,170,0) 65%)'}} />}
        <Tag at={94.65} text="GoSmell Natural Deodorant Spray" y={300} size={44} />
      </>
    ),
  },
  /* dawn: product on the camp table, orbit + facts */
  {
    from: 98.81,
    to: 105.29,
    env: 'dawn',
    keys: [
      [98.81, [6.6, 1.3, 3.6], [5.0, 1.25, 1.2], 40],
      [105.29, [3.6, 1.3, 3.8], [5.0, 1.25, 1.2], 40],
    ],
    items: () => [bottle(V(TABLE.x, 0.84, TABLE.z), 0.95, BOT('original'), -99, true)],
    ui: () => (
      <>
        <Tag at={100.29} text="90ML" y={250} size={60} />
        <Tag at={102.11} text="🌿 BAHAN SEMULA JADI" y={380} size={46} />
        <Tag at={103.67} text="✕ ALKOHOL" y={500} x={90} size={44} color="#2E7D4F" />
        <Tag at={104.45} text="✕ AEROSOL" y={500} x={560} size={44} color="#2E7D4F" />
      </>
    ),
  },
  /* antibacterial: spray, germs pop */
  {
    from: 105.29,
    to: 110.39,
    env: 'dawn',
    keys: [
      [105.29, [0, 1.5, 6.2], [0, 1.2, 1.5], 42],
      [110.39, [0, 1.45, 5.3], [0, 1.25, 1.5], 40],
    ],
    items: (t) => [char(V(0, 0, 1.5), {...AIMAN, expr: t > 108 ? 'happy' : 'smug', holding: 'product', product: BOT('original'), poses: [{t: 0, h: 'spray'}]})],
    ui: () => (
      <>
        <Germs t0={105.4} kill={107.47} />
        <Mist t0={106.6} t1={109.8} x={640} y={700} dir={-1} />
        <Tag at={106.37} text="🛡️ ANTIBAKTERIA" y={300} size={52} />
      </>
    ),
  },
  /* six scents */
  {
    from: 110.39,
    to: 117.41,
    env: 'dawn',
    keys: [
      [110.39, [5.0, 1.3, 6.4], [5.0, 1.0, 1.2], 40],
      [117.41, [5.0, 1.28, 5.8], [5.0, 1.05, 1.2], 40],
    ],
    items: () =>
      (
        [
          ['original', 112.29],
          ['berry', 113.17],
          ['melon', 114.03],
          ['lime', 114.85],
          ['kiwi', 115.57],
          ['vanilla', 116.35],
        ] as [string, number][]
      ).map(([n, at], i) => bottle(V(TABLE.x - 0.85 + i * 0.34, 0.84, TABLE.z), 0.6, BOT(n), at)),
    ui: () => (
      <>
        <Tag at={110.39} text="PILIHAN BAU BANYAK!" y={280} size={52} />
        {(
          [
            ['ORIGINAL', 112.29, '#2E5FA8'],
            ['BUZZ BERRY', 113.17, '#D63A8E'],
            ['MOON MELON', 114.03, '#18A8C8'],
            ['LUST LIME', 114.85, '#E8901E'],
            ['KING KIWI', 115.57, '#4DA82E'],
            ['VOGUE VANILLA', 116.35, '#7A4E2E'],
          ] as [string, number, string][]
        ).map(([n, at, c], i) => (
          <Tag key={n} at={at} text={n} y={420 + (i % 3) * 100} x={i < 3 ? 70 : 560} size={36} color={c} />
        ))}
      </>
    ),
  },
  /* easy to carry: into the backpack */
  {
    from: 117.41,
    to: 122.05,
    env: 'day',
    keys: [
      [117.41, [0.6, 1.4, 6.0], [0, 1.1, 1.6], 42],
      [122.05, [0.3, 1.35, 5.0], [0, 1.1, 1.6], 40],
    ],
    items: (t) => [
      char(V(-0.5, 0, 1.6), {...AIMAN, expr: 'happy', holding: t < 120.6 ? 'product' : 'none', product: BOT('lime'), poses: [{t: 0, h: 'spray'}, {t: 120.6, h: 'down'}]}),
      {p: V(0.55, 0, 1.7), h: 0.55, el: (w) => <Backpack w={w * 0.85} />},
      ...(t > 120.3 && t < 121.2 ? [bottle(V(0.55, 0.6 + (1 - lin(t, 120.3, 121.0)) * 0.6, 1.7), 0.4, BOT('lime'))] : []),
    ],
    ui: () => <Tag at={118.67} text="SENANG BAWA KE MANA-MANA 🎒" y={300} size={42} />,
  },
  /* active, sweaty, camping */
  {
    from: 122.05,
    to: 125.53,
    env: 'day',
    keys: [
      [122.05, [0.5, 1.7, 31.5], [0, 1.0, 24], 46],
      [125.53, [-0.5, 1.6, 30.0], [0, 1.1, 24], 44],
    ],
    ball: (t) => V(0.9 - (t - 122.05) * 0.3, 0.18, 24.9),
    items: (t) => [
      char(lerpV(V(-1.8, 0, 24.2), V(0.2, 0, 24.6), lin(t, 122.05, 124.5)), {...AIMAN, expr: 'laugh', walk: 1.6, flip: false, poses: [{t: 0, h: 'wave'}]}),
      char(V(1.2, 0, 23.4), {...ALI, expr: 'happy', poses: [{t: 0, h: 'wave'}]}),
      char(V(-1.3, 0, 22.6), {...BOB, expr: 'happy', poses: [{t: 0, h: 'hips'}]}),
    ],
    ui: () => (
      <>
        <Tag at={122.05} text="AKTIF" y={280} x={90} size={44} />
        <Tag at={122.71} text="SELALU BERPELUH" y={280} x={400} size={44} />
        <Tag at={124.27} text="SUKA CAMPING ⛺" y={390} size={44} />
      </>
    ),
  },
  /* bundle promotion */
  {
    from: 125.53,
    to: 133.53,
    env: 'day',
    keys: [
      [125.53, [5.0, 1.35, 6.2], [5.0, 1.05, 1.2], 40],
      [133.53, [5.0, 1.3, 5.6], [5.0, 1.05, 1.2], 40],
    ],
    items: (t) => {
      const four = t > 130.81;
      const names = ['original', 'berry', 'melon', 'kiwi'];
      const n = four ? 4 : t > 128.59 ? 2 : 0;
      return [
        ...names.slice(0, n).map((nm, i) => bottle(V(TABLE.x + (i - (n - 1) / 2) * 0.42, 0.84, TABLE.z), 0.62, BOT(nm), four ? 130.81 + i * 0.12 : 128.59 + i * 0.15)),
        char(V(TABLE.x + 1.6, 0, TABLE.z + 0.5), {...AIMAN, expr: 'happy', poses: [{t: 0, h: 'point'}], flip: true}),
      ];
    },
    ui: (t) => (
      <>
        <Tag at={126.93} text="🔥 BUNDLE PROMOTION" y={260} size={50} color="#E8463A" />
        <Tag at={128.59} until={130.81} text="BELI 2" y={400} size={64} />
        <Tag at={129.51} until={130.81} text="+ PERCUMA 1 TRAVEL PACK" y={520} size={42} color="#2E7D4F" />
        <Tag at={130.81} text="BELI 4" y={400} size={64} />
        <Tag at={131.55} text="+ PERCUMA 3 TRAVEL PACK" y={520} size={42} color="#2E7D4F" />
        {t < 0 && null}
      </>
    ),
  },
  /* CTA */
  {
    from: 133.53,
    to: GOSMELL5_S + 1,
    env: 'day',
    keys: [
      [133.53, [0, 1.5, 4.6], [0, 1.15, 1.2], 44],
      [140.85, [0, 1.9, 6.2], [0, 1.15, 1.2], 46],
    ],
    items: () => [
      char(V(-1.3, 0, 0.9), {...ALI, expr: 'happy', poses: [{t: 0, h: 'wave'}]}),
      char(V(1.3, 0, 0.8), {...BOB, expr: 'happy', poses: [{t: 0, h: 'wave2'}]}),
      char(V(0, 0, 1.4), {...AIMAN, expr: 'happy', holding: 'product', product: BOT('original'), poses: [{t: 0, h: 'spray'}], jump: 8, talk: false}),
    ],
    ui: () => (
      <>
        <Tag at={137.41} text="CUBA GoSmell!" y={260} size={58} />
        <div style={{position: 'absolute', left: 700, top: 820}}>
          <Pop at={138.95}>
            <BeliBag size={280} />
          </Pop>
        </div>
        <div style={{position: 'absolute', left: 780, top: 1130}}>
          <Pop at={139.2}>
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
  const s = spring({frame: f - Math.round(at * fps), fps, config: {damping: 12, mass: 0.5}});
  return <div style={{transform: `scale(${s})`}}>{children}</div>;
};

/* ---------- SFX: only the user's uploaded sounds, sparingly ---------- */
// sfx1 = short whoosh, sfx2 = impact, sfx3 = pop/click, sfx4 = big swoosh
const SFX: [string, number, number?, number?][] = [
  // [file, at, volume, max seconds]
  ['drone', 0, 0.4], // drone fly-in (once)
  ['sfx3', 1.5, 0.45], // tag 3 hari 2 malam
  ['drone', 27.3, 0.3],
  ['drone', 37.82, 0.3],
  ['sfx3', 4.58, 0.5], // excited
  ['sfx3', 22.26, 0.45], // bersemangat
  ['kick', 31.44, 0.7], // main bola
  ['kick', 32.54, 0.6],
  ['kick', 33.64, 0.6],
  ['guitar', 42.84, 0.55, 2.2], // main gitar
  ['sfx2', 44.86, 0.35], // cerita seram
  ['sfx2', 67.95, 0.5], // "Weh!"
  ['sfx2', 76.85, 0.45], // he realises
  ['sfx3', 85.93, 0.6], // crown
  ['sfx1', 89.9, 0.45], // barang tercampak
  ['sfx4', 94.65, 0.55], // GoSmell found
  ['sfx3', 100.29, 0.45], // 90ML
  ['sfx1', 107.47, 0.5], // spray
  ['sfx3', 112.29, 0.3], // six bottles pop
  ['sfx3', 113.17, 0.3],
  ['sfx3', 114.03, 0.3],
  ['sfx3', 114.85, 0.3],
  ['sfx3', 115.57, 0.3],
  ['sfx3', 116.35, 0.3],
  ['kick', 122.1, 0.5], // aktif
  ['sfx3', 128.59, 0.6], // beli 2
  ['sfx3', 130.81, 0.6], // beli 4
  ['sfx3', 138.95, 0.8], // beg kuning
];
// ambience beds under the night scenes (looped, faded in/out)
const BEDS: [string, number, number, number][] = [
  ['fire', 37.82, 87.11, 0.22],
  ['cricket', 37.82, 98.81, 0.18],
  ['flies', 78.05, 89.67, 0.6],
];
const Bed: React.FC<{file: string; len: number; vol: number}> = ({file, len, vol}) => {
  const f = useCurrentFrame();
  const n = len * 30;
  const v = vol * Math.min(1, f / 20, (n - f) / 20);
  return <Audio src={staticFile(`gosmell5/${file}.mp3`)} loop volume={Math.max(0, v)} />;
};


export const GoSmell5Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  const shot = SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];
  const path = React.useMemo(() => camPath(shot.keys), [shot]);
  const cam: Cam = path(t);
  const pcam = makeCam(cam);
  const items = shot.items(t);
  const fade = interpolate(t, [0, 0.35], [1, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={width} height={height} camera={{fov: cam.fov, position: [cam.pos.x, cam.pos.y, cam.pos.z], near: 0.1, far: 600}} gl={{antialias: true, preserveDrawingBuffer: true}}>
        <World t={t} env={shot.env} cam={cam} pitch={shot.pitch?.(t)} ball={shot.ball?.(t) ?? null} tentGlow={shot.tentGlow} blobs={items.filter((i) => (i.h ?? 1.75) === 1.75).map((i) => i.p)} />
      </ThreeCanvas>
      <Placed cam={pcam} items={items} env={shot.env} />
      {shot.ui?.(t)}
      <Caption5 t={t} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile('gosmell5/voice.mp3')} />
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

// keep imported layout refs used (car/pitch/fire/tent positions are referenced by the world)
void CAR;
void PITCH;
void FIRE;
void AIMAN_TENT;
void FIELD;
void TENT_IN;
