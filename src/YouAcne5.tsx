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
          <div key={i} style={{position: 'absolute', left: pr!.fx - (isChar ? w / 2 : 0), top: isChar ? pr!.fy - 2 * w : pr!.fy - pr!.hp, filter: LOOK[env]}}>
            {it.el(w)}
          </div>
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
// row of remedies being crossed out
const CrossRow: React.FC<{at: number; y: number}> = ({at, y}) => (
  <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 60}}>
    {['🧄', '🍯', '🪥'].map((e, i) => (
      <Pop key={i} at={at + i * 0.35}>
        <div style={{position: 'relative', width: 170, height: 170, borderRadius: 30, background: '#fff', border: '6px solid #141414', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', fontSize: 110, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          {e}
          <Pop at={at + 1.2 + i * 0.3}>
            <svg width={170} height={170} style={{position: 'absolute', left: -85, top: -85}}>
              <path d="M30 30 L140 140 M140 30 L30 140" stroke="#E8463A" strokeWidth={18} strokeLinecap="round" />
            </svg>
          </Pop>
        </div>
      </Pop>
    ))}
  </div>
);
const Checks: React.FC<{items: [string, number][]; y: number}> = ({items, y}) => (
  <div style={{position: 'absolute', top: y, left: 90, display: 'flex', flexDirection: 'column', gap: 22}}>
    {items.map(([txt, at]) => (
      <Pop key={txt} at={at}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18, background: '#fff', border: '6px solid #141414', borderRadius: 20, padding: '10px 26px 10px 16px', boxShadow: '0 8px 0 rgba(0,0,0,0.35)', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 42, color: '#141414', transformOrigin: '0 50%'}}>
          <span style={{display: 'inline-flex', width: 50, height: 50, borderRadius: 12, background: '#4DA82E', color: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: 36}}>✓</span>
          {txt}
        </div>
      </Pop>
    ))}
  </div>
);

/* ---------- shots ---------- */
type Shot = {from: number; to: number; env: Env; keys: Key[]; items: (t: number) => Placement[]; ui?: (t: number) => React.ReactNode; honey?: (t: number) => number; lamp?: boolean};
const M = SPOT.mirror; // (-2.3, 0, -2.4)
const K = SPOT.kitCounter; // (4.5, 0, -2.6)
const B = SPOT.bathSink; // (0.55, 0, -2.5)
const BEDSIT = V(-4.3, 0, -1.35);
const FACE = (p: THREE.Vector3, d = 2.0, dx = 0): [number, number, number] => [p.x + dx, 1.5, p.z + d];
const AT = (p: THREE.Vector3, y = 1.4): [number, number, number] => [p.x, y, p.z];

const SHOTS: Shot[] = [
  /* 0:00 drone down into the house → Aiman at the mirror with a garlic clove */
  {
    from: 0,
    to: 5.66,
    env: 'room',
    keys: [
      [0, [4, 14, 17], [0, 0.6, -2.2], 55],
      [2.7, [-1.2, 5.2, 6.5], [-2.3, 1.0, -2.4], 48],
      [5.66, [-2.15, 1.55, 1.3], [-2.3, 1.2, -2.4], 44],
    ],
    items: (t) => [
      char(M, {...AIMAN, expr: t > 4.98 ? 'smug' : 'neutral', acne: 1, holding: 'garlic', poses: [{t: 0, h: 'hold'}, {t: 2.9, h: 'dab'}], garlic: lin(t, 3.2, 3.7)}),
    ],
    ui: () => <Tag at={1.3} text="PETUA BAWANG PUTIH 🧄" y={300} size={48} />,
  },
  /* petua orang dulu-dulu */
  {
    from: 5.66,
    to: 7.76,
    env: 'room',
    keys: [
      [5.66, [-1.7, 1.5, -0.4], AT(M, 1.4), 40],
      [7.76, [-1.95, 1.5, -0.6], AT(M, 1.42), 38],
    ],
    items: () => [char(M, {...AIMAN, expr: 'smug', acne: 1, garlic: 1, holding: 'garlic', poses: [{t: 0, h: 'hold'}], talk: false})],
    ui: () => <Tag at={5.9} text="PETUA ORANG DULU-DULU 👵" y={300} size={46} />,
  },
  /* garlic touches the pimple … */
  {
    from: 7.76,
    to: 10.08,
    env: 'room',
    keys: [
      [7.76, [-2.7, 1.5, 0.9], AT(M, 1.25), 42],
      [10.08, [-2.55, 1.5, 0.2], AT(M, 1.3), 40],
    ],
    items: (t) => [char(M, {...AIMAN, expr: t > 9.4 ? 'nervous' : 'happy', acne: 1, garlic: 1, holding: 'garlic', poses: [{t: 0, h: 'dab'}], sweat: t > 9.4})],
  },
  /* PEDIH — like being dumped */
  {
    from: 10.08,
    to: 13.02,
    env: 'room',
    keys: [
      [10.08, [-2.3, 1.42, -0.2], AT(M, 1.32), 40],
      [13.02, [-2.3, 1.42, -0.5], AT(M, 1.34), 38],
    ],
    items: (t) => [char(M, {...AIMAN, expr: t > 11.6 ? 'sad' : 'shock', acne: 1, garlic: t < 10.6 ? 1 : 0, pain: lin(t, 10.3, 10.8), poses: [{t: 0, h: 'dab'}, {t: 10.4, h: 'cheeks'}], shake: t < 11.6 ? 5 : 0, sweat: true})],
    ui: () => (
      <>
        <Tag at={10.34} text="PEDIH!! 🔥" y={300} size={60} color="#E8463A" until={11.6} />
        <Emo at={11.6} e="💔" x={700} y={420} size={150} wob />
      </>
    ),
  },
  /* takkan bawang je pilihan? */
  {
    from: 13.02,
    to: 17.1,
    env: 'room',
    keys: [
      [13.02, [-3.4, 1.6, 2.2], [-2.8, 1.0, -2.2], 46],
      [17.1, [-3.0, 1.55, 1.6], [-2.6, 1.05, -2.2], 44],
    ],
    items: (t) => [char(V(-2.6, 0, -2.0), {...AIMAN, expr: 'think', acne: 1, pain: 0.6, poses: [{t: 0, h: 'chin'}], look: t > 15 ? 1 : 0})],
    ui: () => <Tag at={14.3} text="TAKKAN BAWANG JE? 🤔" y={300} size={50} />,
  },
  /* sneak into the kitchen */
  {
    from: 17.1,
    to: 18.48,
    env: 'room',
    keys: [
      [17.1, [2.6, 1.6, 2.3], [2.4, 1.0, -1.6], 46],
      [18.48, [3.4, 1.55, 2.0], [3.6, 1.0, -2.2], 46],
    ],
    honey: () => 1,
    items: (t) => {
      const k = lin(t, 17.1, 18.4);
      return [char(lerpV(V(1.4, 0, -1.4), V(3.9, 0, -2.5), k), {...AIMAN, expr: 'smug', acne: 1, pain: 0.5, walk: 1.1, look: 1})];
    },
  },
  /* rembat madu mak → letak dekat jerawat */
  {
    from: 18.48,
    to: 21.06,
    env: 'room',
    keys: [
      [18.48, [4.1, 1.5, 1.1], AT(K, 1.2), 44],
      [21.06, [4.4, 1.5, 0.5], AT(K, 1.3), 42],
    ],
    honey: (t) => (t < 18.8 ? 1 : 0),
    items: (t) => [char(K, {...AIMAN, expr: t > 20.2 ? 'happy' : 'smug', acne: 1, pain: 0.4, holding: t > 18.8 ? 'honey' : 'none', poses: [{t: 0, h: 'reach'}, {t: 18.8, h: 'hold'}, {t: 19.9, h: 'dab'}], honey: lin(t, 20.1, 20.6), look: -1})],
    ui: () => <Tag at={19.0} text="MADU MAK 🍯" y={300} size={56} color="#E8901E" />,
  },
  /* konon-konon nak bagi cepat baik */
  {
    from: 21.06,
    to: 23.62,
    env: 'room',
    keys: [
      [21.06, [4.5, 1.42, -0.1], AT(K, 1.32), 40],
      [23.62, [4.5, 1.42, -0.45], AT(K, 1.34), 38],
    ],
    honey: () => 0,
    items: () => [char(K, {...AIMAN, expr: 'laugh', acne: 1, honey: 1, holding: 'honey', poses: [{t: 0, h: 'hold'}]})],
    ui: () => <Emo at={21.4} e="✨" x={720} y={520} size={110} wob />,
  },
  /* Mak storms in */
  {
    from: 23.62,
    to: 28.16,
    env: 'room',
    keys: [
      [23.62, [5.0, 1.6, 2.6], [5.0, 1.0, -2.0], 48],
      [28.16, [5.2, 1.55, 1.9], [5.2, 1.05, -2.0], 46],
    ],
    honey: () => 0,
    items: (t) => {
      const k = lin(t, 24.6, 25.4);
      return [
        char(K, {...AIMAN, expr: t > 25.4 ? 'nervous' : 'sad', acne: 1, honey: 1, holding: 'honey', poses: [{t: 0, h: 'hold'}], sweat: t > 25.4, shake: t > 25.4 ? 3 : 0}),
        char(lerpV(V(7.3, 0, -0.4), V(5.9, 0, -2.1), k), {...MAK, expr: 'angry', walk: k > 0 && k < 1 ? 1.3 : 0, holding: 'ladle', poses: [{t: 0, h: 'scold'}], talk: t > 25.4, flip: true, jump: t > 25.4 ? 10 : 0}),
      ];
    },
    ui: () => (
      <>
        <Tag at={24.4} text="JERAWAT TAK HILANG 😩" y={300} size={46} until={25.46} />
        <Tag at={25.46} text="KENA MARAH! 😡" y={300} size={60} color="#E8463A" />
        <Emo at={27.2} e="🍯❌" x={140} y={470} size={100} />
      </>
    ),
  },
  /* night: down into the bathroom → toothpaste */
  {
    from: 28.16,
    to: 31.88,
    env: 'roomNight',
    keys: [
      [28.16, [0.8, 10, 12], [0.4, 0.6, -2.2], 52],
      [30.5, [0.45, 1.75, 2.0], AT(B, 1.15), 44],
      [31.88, [0.5, 1.6, 1.5], AT(B, 1.2), 42],
    ],
    items: (t) => [char(B, {...AIMAN_PJ, expr: t > 30.9 ? 'smug' : 'think', acne: 1, holding: t > 30.9 ? 'toothpaste' : 'none', poses: [{t: 0, h: 'chin'}, {t: 30.9, h: 'hold'}]})],
    ui: () => <Tag at={30.98} text="UBAT GIGI PULA 🪥" y={300} size={52} />,
  },
  /* the phone says it works */
  {
    from: 31.88,
    to: 35.08,
    env: 'roomNight',
    keys: [
      [31.88, [0.2, 1.5, 0.2], AT(B, 1.3), 40],
      [35.08, [0.35, 1.5, -0.2], AT(B, 1.35), 38],
    ],
    items: () => [char(B, {...AIMAN_PJ, expr: 'shock', acne: 1, holding: 'phone', poses: [{t: 0, h: 'phone'}], look: 1})],
    ui: () => <Tag at={33.54} text="KATA ORANG BOLEH KECUT! 📱" y={300} size={44} />,
  },
  /* sapu tebal-tebal */
  {
    from: 35.08,
    to: 37.52,
    env: 'roomNight',
    keys: [
      [35.08, [0.55, 1.42, -0.2], AT(B, 1.32), 40],
      [37.52, [0.55, 1.42, -0.5], AT(B, 1.34), 38],
    ],
    items: (t) => [char(B, {...AIMAN_PJ, expr: t > 36.9 ? 'smug' : 'happy', acne: 1, paste: lin(t, 35.5, 36.8), holding: 'toothpaste', poses: [{t: 0, h: 'dab'}]})],
    ui: () => <Tag at={35.98} text="TEBAL-TEBAL!" y={300} size={56} />,
  },
  /* next morning: drone down into the bedroom */
  {
    from: 37.52,
    to: 39.98,
    env: 'room',
    lamp: false,
    keys: [
      [37.52, [-10, 8.5, 9.5], [-4.6, 0.6, -2.0], 52],
      [39.98, [-4.1, 1.35, 1.4], [-4.3, 0.95, -1.4], 44],
    ],
    items: (t) => [char(BEDSIT, {...AIMAN_PJ, sit: true, expr: t > 38.62 ? 'shock' : 'blank', acne: 1, pain: 0.4, poses: [{t: 0, h: 'up'}, {t: 38.62, h: 'cheeks'}], shake: t > 38.62 ? 3 : 0})],
    ui: () => <Tag at={38.62} text="JERAWAT STILL ADA 😱" y={300} size={48} />,
  },
  /* pedih dan kering */
  {
    from: 39.98,
    to: 42.2,
    env: 'room',
    lamp: false,
    keys: [
      [39.98, [-4.3, 1.15, 0.45], [-4.3, 0.95, -1.35], 42],
      [42.2, [-4.3, 1.15, 0.2], [-4.3, 0.97, -1.35], 40],
    ],
    items: () => [char(BEDSIT, {...AIMAN_PJ, sit: true, expr: 'sad', acne: 1, pain: 1, dry: 1, poses: [{t: 0, h: 'cheeks'}], sweat: true})],
    ui: () => <Tag at={40.84} text="PEDIH & KERING 😣" y={300} size={52} color="#E8463A" />,
  },
  /* petua siapa nak percaya? */
  {
    from: 42.2,
    to: 46.04,
    env: 'room',
    lamp: false,
    keys: [
      [42.2, [-2.0, 1.5, 1.8], AT(M, 1.2), 44],
      [46.04, [-2.2, 1.5, 1.2], AT(M, 1.25), 42],
    ],
    items: (t) => [char(M, {...AIMAN, expr: 'nervous', acne: 1, pain: 0.6, dry: 0.6, poses: [{t: 0, h: 'scratch'}], tilt: Math.sin(t * 3) * 8})],
    ui: () => (
      <>
        <Swirl t0={42.6} cx={540} cy={760} />
        <Tag at={44.28} text="PETUA SIAPA NAK PERCAYA? 🤯" y={300} size={42} />
      </>
    ),
  },
  /* semua benda nak cuba */
  {
    from: 46.04,
    to: 50.2,
    env: 'room',
    lamp: false,
    keys: [
      [46.04, [-2.3, 1.45, 0.0], AT(M, 1.3), 40],
      [50.2, [-2.3, 1.45, -0.5], AT(M, 1.35), 38],
    ],
    items: (t) => [char(M, {...AIMAN, expr: t > 47.72 ? 'sad' : 'nervous', acne: 1, pain: 0.6, dry: 0.6, poses: [{t: 0, h: 'up'}, {t: 47.72, h: 'holdBoth'}], shake: t < 47.7 ? 3 : 0})],
    ui: () => (
      <>
        <Emo at={46.3} e="🧄" x={120} y={560} size={110} wob />
        <Emo at={46.6} e="🍯" x={820} y={600} size={110} wob />
        <Emo at={46.9} e="🪥" x={160} y={860} size={110} wob />
        <Emo at={47.1} e="🍋" x={800} y={900} size={110} wob />
        <Tag at={47.72} text="ASALKAN HILANG! 🙏" y={300} size={52} />
      </>
    ),
  },
  /* tak perlu seksa muka */
  {
    from: 50.2,
    to: 56.1,
    env: 'room',
    lamp: false,
    keys: [
      [50.2, [-3.6, 1.7, 2.6], [-2.8, 1.0, -2.2], 46],
      [56.1, [-2.8, 1.6, 2.0], [-2.5, 1.05, -2.2], 44],
    ],
    items: () => [char(V(-2.5, 0, -2.0), {...AIMAN, expr: 'sad', acne: 1, pain: 0.5, dry: 0.5, poses: [{t: 0, h: 'down'}]})],
    ui: () => (
      <>
        <Tag at={52.6} text="JANGAN SEKSA MUKA ✋" y={280} size={48} />
        <CrossRow at={53.6} y={420} />
      </>
    ),
  },
  /* kulit muka sensitif */
  {
    from: 56.1,
    to: 58.32,
    env: 'room',
    lamp: false,
    keys: [
      [56.1, [-2.5, 1.42, -0.1], [-2.5, 1.32, -2.0], 40],
      [58.32, [-2.5, 1.42, -0.35], [-2.5, 1.34, -2.0], 38],
    ],
    items: () => [char(V(-2.5, 0, -2.0), {...AIMAN, expr: 'nervous', acne: 1, pain: 0.5, dry: 0.5, poses: [{t: 0, h: 'cheeks'}]})],
    ui: () => <Tag at={57.44} text="KULIT SENSITIF ⚠️" y={300} size={56} color="#E8901E" />,
  },
  /* pilih produk yang dibuat untuk kulit berjerawat */
  {
    from: 58.32,
    to: 63.22,
    env: 'room',
    lamp: false,
    keys: [
      [58.32, [-1.4, 1.55, 1.6], [-2.3, 1.1, -2.4], 44],
      [63.22, [-2.9, 1.55, 1.4], [-2.3, 1.1, -2.6], 44],
    ],
    items: () => [char(M, {...AIMAN, expr: 'think', acne: 1, pain: 0.3, poses: [{t: 0, h: 'chin'}, {t: 60.42, h: 'point'}]})],
    ui: () => <Tag at={59.4} text="PILIH PRODUK YANG SESUAI ✅" y={300} size={44} />,
  },
  /* product reveal on the dresser */
  {
    from: 63.22,
    to: 68.56,
    env: 'room',
    lamp: false,
    keys: [
      [63.22, [-1.55, 1.3, -1.5], [-2.3, 1.12, -3.55], 40],
      [68.56, [-3.05, 1.3, -1.5], [-2.3, 1.12, -3.55], 40],
    ],
    items: () => [bottle(SPOT.dresser.clone().add(V(0, 0, 0.12)), 0.55, 63.9, true)],
    ui: () => (
      <>
        <Tag at={65.3} text="Y.O.U ACNEPLUS" y={280} size={60} color="#4DA82E" />
        <Tag at={66.88} text="SPOT CARE PRO SERUM" y={400} size={48} />
      </>
    ),
  },
  /* ingredients */
  {
    from: 68.56,
    to: 73.46,
    env: 'room',
    lamp: false,
    keys: [
      [68.56, [-2.3, 1.4, 0.6], AT(M, 1.2), 44],
      [73.46, [-2.3, 1.42, 0.0], AT(M, 1.25), 42],
    ],
    items: () => [char(M, {...AIMAN, expr: 'happy', acne: 1, holding: 'product', product: SERUM, poses: [{t: 0, h: 'spray'}]})],
    ui: () => (
      <>
        <Tag at={69.46} text="4% NIACINAMIDE" y={260} size={54} color="#4DA82E" />
        <Tag at={71.48} text="🌿 CENTELLA" y={380} x={80} size={44} />
        <Tag at={72.36} text="ACNEXTRACT™" y={380} x={540} size={44} />
      </>
    ),
  },
  /* what the combination does */
  {
    from: 73.46,
    to: 80.12,
    env: 'room',
    lamp: false,
    keys: [
      [73.46, [-1.7, 1.5, 1.6], [-2.3, 1.15, -2.4], 44],
      [80.12, [-2.8, 1.5, 1.2], [-2.3, 1.15, -2.4], 44],
    ],
    items: (t) => [char(M, {...AIMAN, expr: t > 78.86 ? 'happy' : 'smug', acne: 1, holding: 'product', product: SERUM, poses: [{t: 0, h: 'spray'}]})],
    ui: () => <Checks y={250} items={[['JAGA KULIT MUDAH BERJERAWAT', 75.02], ['KAWAL MINYAK BERLEBIHAN', 77.16], ['MENENANGKAN KULIT', 78.86]]} />,
  },
  /* 6 tindakan anti-jerawat */
  {
    from: 80.12,
    to: 83.86,
    env: 'room',
    lamp: false,
    keys: [
      [80.12, [-2.9, 1.25, -1.7], [-2.3, 1.12, -3.55], 40],
      [83.86, [-1.7, 1.25, -1.7], [-2.3, 1.12, -3.55], 38],
    ],
    items: () => [bottle(SPOT.dresser.clone().add(V(0, 0, 0.12)), 0.55, -99, true)],
    ui: () => (
      <>
        <Tag at={80.4} text="LAGI MENARIK…" y={280} size={48} until={82.0} />
        <Tag at={82.0} text="6 TINDAKAN ANTI-JERAWAT" y={280} size={52} color="#E8463A" />
      </>
    ),
  },
  /* applying it; the 4 actions named */
  {
    from: 83.86,
    to: 91.84,
    env: 'room',
    lamp: false,
    keys: [
      [83.86, [-2.3, 1.45, -0.3], AT(M, 1.35), 40],
      [91.84, [-2.3, 1.45, -0.6], AT(M, 1.38), 38],
    ],
    items: (t) => [char(M, {...AIMAN, expr: 'happy', acne: 1, holding: 'product', product: SERUM, poses: [{t: 0, h: 'spray'}, {t: 85.0, h: 'dab'}], look: t > 88 ? 1 : 0})],
    ui: () => <Checks y={230} items={[['UNCLOG PORES', 85.32], ['KURANGKAN MINYAK BERLEBIHAN', 86.48], ['TENANGKAN KULIT', 88.76], ['KUATKAN SKIN BARRIER', 90.12]]} />,
  },
  /* kalau korang tengah struggle… */
  {
    from: 91.84,
    to: 97.72,
    env: 'room',
    lamp: false,
    keys: [
      [91.84, [-3.5, 1.65, 2.4], [-2.6, 1.0, -2.2], 46],
      [97.72, [-2.7, 1.6, 1.8], [-2.5, 1.05, -2.2], 44],
    ],
    items: () => [char(V(-2.5, 0, -2.0), {...AIMAN, expr: 'nervous', acne: 1, poses: [{t: 0, h: 'scratch'}]})],
    ui: () => (
      <div style={{position: 'absolute', top: 260, left: 0, right: 0}}>
        <Tag at={94.1} text="😓 KULIT BERMINYAK" y={0} size={44} />
        <Tag at={94.88} text="🕳️ PORI TERSUMBAT" y={110} size={44} />
        <Tag at={96.64} text="😩 JERAWAT ASYIK MUNCUL" y={220} size={44} />
      </div>
    ),
  },
  /* masukkan dalam rutin skincare */
  {
    from: 97.72,
    to: 101.16,
    env: 'room',
    keys: [
      [97.72, [0.7, 1.55, 1.6], AT(B, 1.15), 44],
      [101.16, [0.4, 1.5, 0.9], AT(B, 1.2), 42],
    ],
    items: () => [char(B, {...AIMAN, expr: 'happy', acne: 1, holding: 'product', product: SERUM, poses: [{t: 0, h: 'spray'}]})],
    ui: () => <Tag at={99.62} text="RUTIN SKINCARE ✨" y={300} size={56} color="#4DA82E" />,
  },
  /* bukan pakai sekali terus hilang */
  {
    from: 101.16,
    to: 105.14,
    env: 'room',
    keys: [
      [101.16, [0.55, 1.45, -0.4], AT(B, 1.38), 40],
      [105.14, [0.55, 1.45, -0.7], AT(B, 1.4), 38],
    ],
    items: () => [char(B, {...AIMAN, expr: 'smug', acne: 1, poses: [{t: 0, h: 'point'}], talk: false})],
    ui: () => <Tag at={102.6} text="BUKAN SEKALI PAKAI TERUS HILANG ✋" y={300} size={36} />,
  },
  /* konsisten */
  {
    from: 105.14,
    to: 108.6,
    env: 'room',
    keys: [
      [105.14, [1.3, 1.55, 1.9], AT(B, 1.1), 46],
      [108.6, [0.2, 1.55, 1.7], AT(B, 1.1), 46],
    ],
    items: () => [char(B, {...AIMAN, expr: 'happy', acne: 1, holding: 'product', product: SERUM, poses: [{t: 0, h: 'spray'}, {t: 106.3, h: 'dab'}]})],
    ui: () => (
      <>
        <Tag at={105.38} text="KONSISTEN ✔" y={280} size={56} color="#4DA82E" />
        <Tag at={106.72} text="IKUT KESESUAIAN KULIT" y={400} size={46} />
      </>
    ),
  },
  /* jangan rembat madu mak lagi */
  {
    from: 108.6,
    to: 111.62,
    env: 'room',
    keys: [
      [108.6, [5.0, 1.55, 2.0], [4.9, 1.05, -2.2], 46],
      [111.62, [4.7, 1.5, 1.4], [4.9, 1.1, -2.2], 44],
    ],
    honey: () => 1,
    items: (t) => [
      char(V(4.3, 0, -2.3), {...AIMAN, expr: 'laugh', acne: 1, holding: 'product', product: SERUM, poses: [{t: 0, h: 'spray'}]}),
      char(V(5.6, 0, -2.0), {...MAK, expr: t > 110.4 ? 'angry' : 'smug', holding: 'ladle', poses: [{t: 0, h: 'scold'}], flip: true}),
    ],
    ui: () => <Tag at={109.96} text="JANGAN REMBAT MADU MAK! 🍯" y={300} size={44} color="#E8901E" />,
  },
  /* CTA */
  {
    from: 111.62,
    to: YOUACNE5_S + 1,
    env: 'room',
    keys: [
      [111.62, [4.9, 1.5, 0.9], [4.9, 1.15, -2.2], 44],
      [117.71, [4.9, 1.8, 2.4], [4.9, 1.1, -2.2], 46],
    ],
    honey: () => 1,
    items: () => [
      char(V(4.3, 0, -2.3), {...AIMAN, expr: 'happy', acne: 1, holding: 'product', product: SERUM, poses: [{t: 0, h: 'spray'}], jump: 8}),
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
  ['drone', 0, 0.4],
  ['sfx3', 1.3, 0.4],
  ['sfx2', 10.34, 0.5], // pedih
  ['sfx3', 19.0, 0.4], // madu mak
  ['sfx2', 25.46, 0.5], // kena marah
  ['drone', 28.16, 0.3],
  ['sfx3', 30.98, 0.4],
  ['drone', 37.52, 0.3],
  ['sfx2', 38.62, 0.45], // still ada
  ['sfx3', 53.6, 0.35],
  ['sfx4', 63.9, 0.55], // product reveal
  ['sfx3', 69.46, 0.4],
  ['sfx3', 82.0, 0.45],
  ['sfx3', 105.38, 0.35],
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
  const cam: Cam = path(t);
  const pcam = makeCam(cam);
  const items = shot.items(t);
  const fade = interpolate(t, [0, 0.35], [1, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={width} height={height} camera={{fov: cam.fov, position: [cam.pos.x, cam.pos.y, cam.pos.z], near: 0.1, far: 600}} gl={{antialias: true, preserveDrawingBuffer: true}}>
        <World t={t} env={shot.env} cam={cam} honey={shot.honey?.(t) ?? 1} lamp={shot.lamp ?? true} blobs={items.filter((i) => (i.h ?? 1.75) === 1.75).map((i) => i.p)} />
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
