// Pdrn5 — Style 5 (oyster_crabb) chibi edition: Skintific PDRN Collagen Bright & Glow Peel Off Mask.
// Rapid-fire problem → ingredient beats, Aina buys everything one by one (bottles pile up), hero reveal of
// the tube on a glass podium, silicone brush demo + 15–20 min timer, macro peel-off, glow, CTA.
// Our own character + our own studio; the tube uses the user's pack photo; claims only as the VO says.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {Chibi, ChibiProps} from './s5/Chibi';
import {camPath, Cam, H, Key, makeCam, W} from './s5/world5';
import {Bottles, Brush3D, Drop3D, GlassPodium, ING, MACRO, Mist, Orb, PeelFilm, PSet, PWorld, SkinMacro, Sparkles3D, Tube3D, Vanity} from './s5/pdrn5';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';
import captions from './captions-skin5.json';

export const PDRN5_S = 47.6;
type Word = {text: string; start: number; end: number};
const words = captions as Word[];
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (k: number) => k * k * (3 - 2 * k);

/* ---------- placing the 2D chibi in the 3D world ---------- */
const toScreen = (cam: THREE.PerspectiveCamera, p: THREE.Vector3) => {
  const q = p.clone().project(cam);
  return {x: ((q.x + 1) / 2) * W, y: ((1 - q.y) / 2) * H};
};
type Placement = {p: THREE.Vector3; h: number; props: Partial<ChibiProps>};
const KEY = V(3.6, -3.6, -2.4).normalize(); // light travels from the big softbox (front-left, high)
const box = (cam: THREE.PerspectiveCamera, it: Placement) => {
  const f = toScreen(cam, it.p);
  const top = toScreen(cam, it.p.clone().add(V(0, it.h, 0)));
  const hp = Math.max(1, f.y - top.y);
  const w = hp / 1.5;
  return {x: f.x - w / 2, y: f.y - hp, w, hp};
};
// screen position of a point on the chibi (in its 400×600 artboard)
const feat = (cam: THREE.PerspectiveCamera, it: Placement, ax: number, ay: number) => {
  const b = box(cam, it);
  return {x: b.x + (ax / 400) * b.w, y: b.y + (ay / 600) * b.hp, s: b.w / 400};
};
const Placed: React.FC<{cam: THREE.PerspectiveCamera; items: Placement[]; L?: THREE.Vector3}> = ({cam, items, L = KEY}) => (
  <>
    {items.map((it, i) => {
      const cs = it.p.clone().applyMatrix4(cam.matrixWorldInverse);
      if (cs.z > -0.05) return null;
      const b = box(cam, it);
      // soft cast shadow pushed away from the softbox
      const m = it.p.clone().add(V(0, it.h * 0.45, 0));
      const s0 = toScreen(cam, m);
      const s1 = toScreen(cam, m.clone().add(V(L.x * 0.12, -0.05, L.z * 0.12)));
      return (
        <div key={i} style={{position: 'absolute', left: b.x, top: b.y, filter: `drop-shadow(${(s1.x - s0.x).toFixed(1)}px ${(s1.y - s0.y).toFixed(1)}px ${Math.max(6, b.w * 0.05).toFixed(1)}px rgba(150,40,90,0.3))`}}>
          <Chibi {...(it.props as ChibiProps)} w={b.w} />
        </div>
      );
    })}
  </>
);
const AINA: Partial<ChibiProps> = {seed: 3};
const SPOT = V(0, 0, 0.6);
const aina = (props: Partial<ChibiProps>, p = SPOT, h = 1.0): Placement => ({p, h, props: {...AINA, ...props}});

/* ---------- overlay UI ---------- */
const Pop: React.FC<{at: number; until?: number; children: React.ReactNode}> = ({at, until = 999, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < at * fps || f >= until * fps) return null;
  const s = spring({frame: f - Math.round(at * fps), fps, config: {damping: 11, mass: 0.5}});
  return <div style={{transform: `scale(${interpolate(s, [0, 1], [0.4, 1])})`, opacity: Math.min(1, s * 2)}}>{children}</div>;
};
const Pill: React.FC<{at: number; text: string; color: string; size?: number; until?: number}> = ({at, text, color, size = 58, until}) => (
  <Pop at={at} until={until}>
    <div style={{background: color, color: '#fff', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: size, padding: '10px 32px', borderRadius: 24, border: '6px solid #141414', boxShadow: '0 10px 0 rgba(0,0,0,0.3)', whiteSpace: 'nowrap'}}>{text}</div>
  </Pop>
);
const Col: React.FC<{y?: number; children: React.ReactNode; gap?: number}> = ({y = 240, children, gap = 18}) => <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap}}>{children}</div>;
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
  return <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 78, color: '#fff', WebkitTextStroke: '7px #111', paintOrder: 'stroke fill', textShadow: '0 4px 10px rgba(0,0,0,0.5)'}}>{cur}</div>;
};
const Flash: React.FC<{a: number; b: number; c: number; color?: string; max?: number}> = ({a, b, c, color = '#FFFFFF', max = 1}) => {
  const t = useCurrentFrame() / 30;
  const o = t < b ? lin(t, a, b) : 1 - lin(t, b, c);
  if (o <= 0) return null;
  return <AbsoluteFill style={{background: color, opacity: o * max}} />;
};
// ring marker: "avoid this area"
const Avoid: React.FC<{at: number; x: number; y: number; rx: number; ry: number}> = ({at, x, y, rx, ry}) => (
  <div style={{position: 'absolute', left: x - rx, top: y - ry}}>
    <Pop at={at}>
      <svg width={rx * 2} height={ry * 2} style={{overflow: 'visible'}}>
        <ellipse cx={rx} cy={ry} rx={rx - 3} ry={ry - 3} fill="rgba(255,59,107,0.08)" stroke="#FF3B6B" strokeWidth={5} strokeDasharray="14 9" />
      </svg>
    </Pop>
  </div>
);
const AvoidRow: React.FC = () => (
  <div style={{position: 'absolute', top: 240, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 14}}>
    {(
      [
        [27.09, 'ELAK', '#141414'],
        [28.1, 'MATA', '#FF3B6B'],
        [28.7, 'KENING', '#FF3B6B'],
        [29.2, 'BIBIR', '#FF3B6B'],
      ] as const
    ).map(([at, txt, c]) => (
      <Pop key={txt} at={at}>
        <div style={{background: c, color: '#fff', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 50, padding: '6px 22px', borderRadius: 18, border: '5px solid #141414', boxShadow: '0 8px 0 rgba(0,0,0,0.3)'}}>{txt}</div>
      </Pop>
    ))}
  </div>
);
const Timer: React.FC<{at: number; t: number}> = ({at, t}) => {
  const u = Math.max(0, t - at);
  const ang = u * 540;
  return (
    <div style={{position: 'absolute', top: 230, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <Pop at={at}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18, background: '#FFFFFF', border: '7px solid #141414', borderRadius: 40, padding: '10px 34px 10px 14px', boxShadow: '0 12px 0 rgba(0,0,0,0.3)'}}>
          <svg width={120} height={120} viewBox="0 0 120 120">
            <circle cx={60} cy={60} r={52} fill="#FFE1EE" stroke="#141414" strokeWidth={7} />
            <path d={`M60 60 L60 60 A 44 44 0 ${(ang % 360) > 180 ? 1 : 0} 1 ${60 + 44 * Math.sin((ang % 360) * Math.PI / 180)} ${60 - 44 * Math.cos((ang % 360) * Math.PI / 180)} Z`} fill="#FF6FA8" opacity={0.7} />
            <path d={`M60 60 L ${60 + 38 * Math.sin(ang * Math.PI / 180)} ${60 - 38 * Math.cos(ang * Math.PI / 180)}`} stroke="#141414" strokeWidth={7} strokeLinecap="round" />
            <circle cx={60} cy={60} r={7} fill="#141414" />
          </svg>
          <div style={{fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 70, color: '#E5197F'}}>15–20 MINIT</div>
        </div>
      </Pop>
    </div>
  );
};
/* ---------- shots ---------- */
type Shot = {from: number; to: number; set: PSet; keys: Key[]; items?: (t: number) => Placement[]; ui?: (t: number, cam: THREE.PerspectiveCamera) => React.ReactNode; s3d?: (t: number) => React.ReactNode; shake?: (t: number) => number; blur?: (t: number) => number};
const FACE: [number, number, number] = [0, 0.69, 0.6];
const M = (x: number, y: number, z: number): [number, number, number] => [MACRO.x + x, y, z];
const dropY = (t: number, a: number, b: number, y0: number, y1: number) => y0 + (y1 - y0) * Math.pow(lin(t, a, b), 2);
const TUBE_Y = (t: number) => 0.4 + 2.6 * Math.pow(1 - ease(lin(t, 16.9, 18.1)), 2);

const SHOTS: Shot[] = [
  /* 1a — dull skin; a golden 5% Niacinamide droplet falls */
  {
    from: 0,
    to: 1.0,
    set: 'studio',
    keys: [
      [0, [0.05, 0.78, 2.55], FACE, 36],
      [1.0, [0.03, 0.74, 2.22], FACE, 34],
    ],
    items: () => [aina({expr: 'tired', tone: 'dull', poses: [{t: 0, h: 'down'}]})],
    s3d: (t) => (
      <group position={[0.2, dropY(t, 0.2, 1.0, 1.5, 0.75), 0.95]}>
        <Drop3D i={0} s={0.8} />
      </group>
    ),
    ui: () => (
      <Col>
        <Pill at={0.25} text="KULIT KUSAM?" color="#8C8C96" size={60} />
      </Col>
    ),
  },
  /* 1b — snap: bright skin */
  {
    from: 1.0,
    to: 2.38,
    set: 'studio',
    shake: (t) => 0.02 * Math.max(0, 1 - lin(t, 1.0, 1.3)),
    keys: [
      [1.0, [0.03, 0.74, 2.22], FACE, 34],
      [1.18, [0.0, 0.73, 2.05], FACE, 32],
      [2.38, [-0.05, 0.74, 2.1], FACE, 32],
    ],
    items: () => [aina({expr: 'wow', glow: 0.8, poses: [{t: 0, h: 'cheeks'}]})],
    s3d: (t) => (
      <group position={[0.42, 0.95 + Math.sin(t * 3) * 0.03, 0.9]}>
        <Orb i={0} r={0.07} />
      </group>
    ),
    ui: () => (
      <Col>
        <Pill at={1.0} text="5% NIACINAMIDE" color="#E8A21E" size={60} />
      </Col>
    ),
  },
  /* 2a — macro: rough, bumpy skin */
  {
    from: 2.38,
    to: 3.16,
    set: 'skin',
    keys: [
      [2.38, M(-1.2, 0.7, 1.3), M(-1.2, 0, 0.1), 40],
      [3.16, M(-1.1, 0.6, 1.15), M(-1.1, 0, 0.1), 38],
    ],
    s3d: (t) => <SkinMacro t={t} rough={1} />,
    ui: () => (
      <Col>
        <Pill at={2.45} text="KULIT KASAR?" color="#B0705A" size={60} />
      </Col>
    ),
  },
  /* 2b — whip-pan right: smooth, springy skin; a collagen sphere bounces */
  {
    from: 3.16,
    to: 4.5,
    set: 'skin',
    blur: (t) => 22 * Math.sin(Math.PI * lin(t, 3.16, 3.42)),
    keys: [
      [3.16, M(-1.1, 0.6, 1.15), M(-0.6, 0, 0.1), 38],
      [3.42, M(1.0, 0.6, 1.2), M(1.0, 0, 0.1), 38],
      [4.5, M(1.05, 0.55, 1.05), M(1.0, 0.05, 0.1), 36],
    ],
    s3d: (t) => (
      <>
        <SkinMacro t={t} rough={Math.max(0, 1 - lin(t, 3.2, 3.45))} glow={0.15} />
        <group position={M(1.0, 0.12 + Math.abs(Math.sin((t - 3.3) * 7)) * 0.35 * Math.exp(-(t - 3.3) * 0.8), 0.1)} scale={[1 + 0.15 * Math.max(0, Math.cos((t - 3.3) * 14)) * Math.exp(-(t - 3.3) * 2), 1, 1]}>
          <Orb i={1} r={0.08} />
        </group>
      </>
    ),
    ui: () => (
      <Col>
        <Pill at={3.2} text="HYDROLYZED COLLAGEN" color="#E5197F" size={56} />
      </Col>
    ),
  },
  /* 3a — hot, tired, sweaty face */
  {
    from: 4.5,
    to: 5.71,
    set: 'studio',
    keys: [
      [4.5, [0.4, 0.8, 2.7], FACE, 36],
      [4.75, [0.1, 0.74, 2.2], FACE, 34],
      [5.71, [0.05, 0.73, 2.15], FACE, 34],
    ],
    blur: (t) => 16 * Math.sin(Math.PI * lin(t, 4.5, 4.75)),
    items: () => [aina({expr: 'tired', tone: 'hot', sweat: true, poses: [{t: 0, h: 'down'}]})],
    ui: () => (
      <Col>
        <Pill at={4.6} text="PANAS & PENAT?" color="#E8443A" size={60} />
      </Col>
    ),
  },
  /* 3b — icy Hydro-Cool mist sweeps across: instantly fresh */
  {
    from: 5.71,
    to: 7.4,
    set: 'studio',
    keys: [
      [5.71, [0.05, 0.73, 2.15], FACE, 34],
      [7.4, [-0.25, 0.76, 2.45], FACE, 36],
    ],
    items: (t) => [aina({expr: t > 6.1 ? 'happy' : 'tired', tone: 'hot', toneK: 1 - lin(t, 5.9, 6.3), sweat: t < 6.0, glow: lin(t, 6.0, 6.5) * 0.5, poses: [{t: 0, h: 'down'}, {t: 6.2, h: 'cheer'}]})],
    s3d: (t) => (
      <>
        <Mist t={t} t0={5.6} y={0.7} z={0.85} />
        <group position={[-0.42, 0.98 + Math.sin(t * 3) * 0.03, 0.9]}>
          <Orb i={2} r={0.07} />
        </group>
      </>
    ),
    ui: () => (
      <Col>
        <Pill at={5.75} text="HYDRO-COOL TECHNOLOGY" color="#3A9BE0" size={52} />
      </Col>
    ),
  },
  /* 4 — she buys everything one by one: bottles rain onto the glass vanity */
  {
    from: 7.4,
    to: 11.0,
    set: 'bedroom',
    keys: [
      [7.4, [0.5, 1.05, 2.9], [0.3, 0.8, 0.2], 42],
      [11.0, [0.45, 1.0, 2.7], [0.3, 0.8, 0.2], 40],
    ],
    items: (t) => [aina({sit: true, holding: 'wallet', expr: 'cry', tears: lin(t, 8.6, 9.6), poses: [{t: 0, h: 'wallet'}]}, V(0.5, 0, 0.55), 0.8)],
    s3d: (t) => (
      <group position={[0, 0, -0.3]}>
        <Vanity />
        <Bottles t={t} />
      </group>
    ),
  },
  /* 4b — "Weh, penuh meja solek aku!" — quick zoom-out reveals the tower of bottles */
  {
    from: 11.0,
    to: 14.1,
    set: 'bedroom',
    shake: (t) => 0.015 * Math.max(0, 1 - lin(t, 11.0, 11.4)),
    keys: [
      [11.0, [0.45, 1.0, 2.7], [0.3, 0.8, 0.2], 40],
      [11.5, [1.2, 1.7, 4.6], [0.2, 1.05, -0.2], 44],
      [14.1, [1.1, 1.8, 4.9], [0.2, 1.1, -0.2], 44],
    ],
    items: (t) => [aina({sit: true, holding: 'wallet', expr: t < 12.5 ? 'shock' : 'cry', tears: 1, talk: t < 13.8, hopAt: 11.0, poses: [{t: 0, h: 'wallet'}]}, V(0.5, 0, 0.55), 0.8)],
    s3d: (t) => (
      <group position={[0, 0, -0.3]}>
        <Vanity />
        <Bottles t={t} />
      </group>
    ),
    ui: () => (
      <Col>
        <Pill at={12.51} text="DUIT PUN HABIS!" color="#E8443A" size={58} />
      </Col>
    ),
  },
  /* 5 — "tak payah pening": everything gets swept aside */
  {
    from: 14.1,
    to: 16.9,
    set: 'bedroom',
    keys: [
      [14.1, [0.6, 1.5, 3.8], [0, 1.0, -0.3], 42],
      [16.9, [0.2, 1.2, 3.2], [0, 0.9, -0.3], 42],
    ],
    s3d: (t) => (
      <group position={[0, 0, -0.3]}>
        <group scale={1 - ease(lin(t, 15.9, 16.6)) * 0.9999}>
          <Vanity />
        </group>
        <Bottles t={t} sweep={lin(t, 14.4, 15.8)} />
      </group>
    ),
  },
  /* 6 — HERO REVEAL: the tube floats down onto the glass podium; smooth tracking orbit */
  {
    from: 16.9,
    to: 21.3,
    set: 'studio',
    keys: [
      [16.9, [-1.8, 1.0, 2.0], [0, 0.85, 0], 40],
      [18.4, [-0.9, 0.95, 2.55], [0, 0.88, 0], 40],
      [21.3, [0.9, 1.0, 2.5], [0, 0.9, 0], 40],
    ],
    s3d: (t) => (
      <>
        <GlassPodium />
        <group position={[0, TUBE_Y(t), 0]} rotation={[0, Math.sin(t * 0.6) * 0.25, 0]}>
          <Tube3D h={1.0} />
        </group>
      </>
    ),
    ui: () => (
      <Col>
        <Pill at={17.98} text="SKINTIFIC PDRN PEEL OFF MASK" color="#E5197F" size={46} />
      </Col>
    ),
  },
  /* 6b — the three ingredient spheres fly in and merge into the tube */
  {
    from: 21.3,
    to: 23.18,
    set: 'studio',
    keys: [
      [21.3, [0.9, 1.0, 2.5], [0, 0.9, 0], 40],
      [23.18, [0.25, 0.95, 2.2], [0, 0.9, 0], 38],
    ],
    s3d: (t) => {
      const k = ease(lin(t, 21.4, 22.4));
      const from = [V(-1.1, 1.4, 0.5), V(1.1, 1.5, 0.4), V(0, 1.9, 0.8)];
      return (
        <>
          <GlassPodium />
          <group position={[0, 0.4, 0]}>
            <Tube3D h={1.0} />
          </group>
          {k < 1 &&
            from.map((p, i) => {
              const q = p.clone().lerp(V(0, 0.9, 0.1), k);
              return (
                <group key={i} position={q} scale={1 - k * 0.7}>
                  <Orb i={i} r={0.1} />
                </group>
              );
            })}
        </>
      );
    },
    ui: () => (
      <Col>
        <Pill at={22.04} text="SEMUA DALAM 1 TIUB" color="#E5197F" size={56} />
      </Col>
    ),
  },
  /* 7 — Aina jumps in with the soft silicone brush */
  {
    from: 23.18,
    to: 26.6,
    set: 'studio',
    keys: [
      [23.18, [0.2, 0.85, 2.6], [0, 0.6, 0.6], 40],
      [26.6, [0.1, 0.8, 2.2], [0, 0.62, 0.6], 38],
    ],
    items: () => [aina({expr: 'happy', holding: 'brush', hopAt: 23.5, poses: [{t: 0, h: 'brush'}]})],
    ui: () => (
      <Col>
        <Pill at={23.65} text="BERUS SILIKON LEMBUT" color="#FF6FA8" size={54} />
      </Col>
    ),
  },
  /* 7b — tracking push-in following the brush; mask spreads, avoiding eyes, brows, lips */
  {
    from: 26.6,
    to: 29.56,
    set: 'studio',
    keys: [
      [26.6, [-0.15, 0.74, 2.2], FACE, 34],
      [29.56, [0.15, 0.73, 2.1], FACE, 32],
    ],
    items: (t) => [aina({expr: 'happy', holding: 'brush', mask: lin(t, 26.6, 28.4), poses: [{t: 0, h: 'brush'}]})],
    ui: (t, cam) => {
      const it = aina({});
      const eye = feat(cam, it, 140, 198);
      const eye2 = feat(cam, it, 260, 198);
      const brow = feat(cam, it, 200, 132);
      const lip = feat(cam, it, 200, 264);
      return (
        <>
          <AvoidRow />
          <Avoid at={28.1} x={eye.x} y={eye.y} rx={44 * eye.s} ry={50 * eye.s} />
          <Avoid at={28.1} x={eye2.x} y={eye2.y} rx={44 * eye.s} ry={50 * eye.s} />
          <Avoid at={28.7} x={brow.x - 62 * brow.s} y={brow.y} rx={40 * brow.s} ry={18 * brow.s} />
          <Avoid at={28.7} x={brow.x + 62 * brow.s} y={brow.y} rx={40 * brow.s} ry={18 * brow.s} />
          <Avoid at={29.2} x={lip.x} y={lip.y} rx={38 * lip.s} ry={26 * lip.s} />
        </>
      );
    },
  },
  /* 7c — timer spins, the mask dries into a smooth glossy film */
  {
    from: 29.56,
    to: 32.96,
    set: 'studio',
    keys: [
      [29.56, [0.3, 0.8, 2.5], FACE, 36],
      [32.96, [0.05, 0.74, 2.2], FACE, 34],
    ],
    items: (t) => [aina({expr: 'neutral', mask: 1, maskGloss: lin(t, 30.2, 32.4), poses: [{t: 0, h: 'down'}]})],
    ui: (t) => <Timer at={30.0} t={t} />,
  },
  /* 8 — MACRO: the clear film peels slowly from the edge */
  {
    from: 32.96,
    to: 35.39,
    set: 'skin',
    keys: [
      [32.96, M(-1.1, 0.85, 1.55), M(-0.9, 0.05, 0.0), 38],
      [35.39, M(0.7, 0.8, 1.45), M(0.6, 0.05, 0.0), 36],
    ],
    s3d: (t) => (
      <>
        <SkinMacro t={t} rough={0} glow={0.6 * lin(t, 33.4, 35)} />
        <PeelFilm peel={ease(lin(t, 33.3, 35.3)) * 0.95} />
        <Sparkles3D t={t} on={lin(t, 33.6, 34.4)} area={[-1.2, -1.2 + 2.6 * ease(lin(t, 33.3, 35.3)), -0.7, 0.7]} />
      </>
    ),
  },
  /* 8b — patting the leftover essence in */
  {
    from: 35.39,
    to: 37.64,
    set: 'studio',
    keys: [
      [35.39, [0.1, 0.76, 2.35], FACE, 34],
      [37.64, [-0.1, 0.75, 2.2], FACE, 33],
    ],
    items: () => [aina({expr: 'happy', glow: 0.35, poses: [{t: 0, h: 'pat'}]})],
  },
  /* 8c — glass-skin glow */
  {
    from: 37.64,
    to: 40.4,
    set: 'studio',
    keys: [
      [37.64, [-0.35, 0.78, 2.3], FACE, 34],
      [40.4, [0.35, 0.78, 2.3], FACE, 34],
    ],
    items: () => [aina({expr: 'wow', glow: 1, poses: [{t: 0, h: 'cheeks'}]})],
    ui: () => (
      <Col gap={14}>
        <Pill at={38.19} text="LEMBAP" color="#3A9BE0" size={52} />
        <Pill at={38.98} text="SEGAR" color="#2FB89A" size={52} />
        <Pill at={39.63} text="GLOW" color="#E5197F" size={52} />
      </Col>
    ),
  },
  /* 9 — "Alamak, tahu awal aku tak payah bazir!" — forehead slap, happy */
  {
    from: 40.4,
    to: 43.1,
    set: 'studio',
    keys: [
      [40.4, [0.2, 0.85, 2.5], [0, 0.6, 0.6], 40],
      [43.1, [0.05, 0.82, 2.2], [0, 0.6, 0.6], 38],
    ],
    items: (t) => [aina({expr: 'laugh', glow: 0.6, talk: t < 42.8, hopAt: 40.4, poses: [{t: 0, h: 'forehead'}]})],
  },
  /* 10 — CTA: tube + brush on the podium, yellow bag bouncing; slow pull-out */
  {
    from: 43.1,
    to: PDRN5_S + 1,
    set: 'studio',
    keys: [
      [43.1, [0.2, 0.95, 2.1], [0.1, 0.85, 0], 38],
      [PDRN5_S, [0.5, 1.4, 3.7], [0.2, 0.8, 0], 42],
    ],
    items: () => [aina({expr: 'happy', glow: 0.5, poses: [{t: 0, h: 'wave'}]}, V(-0.95, 0, 0.4), 0.95)],
    s3d: () => (
      <>
        <GlassPodium />
        <group position={[-0.08, 0.4, 0]}>
          <Tube3D h={1.0} />
        </group>
        <group position={[0.12, 0.43, 0.26]} rotation={[0, 0.5, 0]}>
          <group position={[-0.2, 0, 0]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]}>
            <Brush3D s={1.0} />
          </group>
        </group>
      </>
    ),
    ui: () => (
      <>
        <Col>
          <Pill at={43.34} text="4 MANFAAT GLASS SKIN" color="#E5197F" size={54} />
        </Col>
        <div style={{position: 'absolute', left: 640, top: 1270}}>
          <Pop at={45.74}>
            <BeliBag size={250} />
          </Pop>
        </div>
        <div style={{position: 'absolute', left: 890, top: 1350}}>
          <Pop at={45.9}>
            <DownArrow />
          </Pop>
        </div>
      </>
    ),
  },
];

/* ---------- SFX: the user's uploaded sounds only, sparingly ---------- */
// sfx1 = short whoosh, sfx2 = impact, sfx3 = pop/click, sfx4 = big swoosh
const SFX: [string, number, number][] = [
  ['sfx3', 1.0, 0.45], // droplet hits → bright
  ['sfx3', 3.3, 0.4], // collagen sphere bounce
  ['sfx1', 5.65, 0.4], // icy mist
  ['sfx2', 11.0, 0.35], // "Weh!"
  ['sfx4', 16.9, 0.5], // hero reveal
  ['sfx3', 30.0, 0.4], // timer
  ['sfx3', 45.74, 0.8], // beg kuning
];

export const Pdrn5Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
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
  const fade = interpolate(t, [0, 0.25], [1, 0], {extrapolateRight: 'clamp'});
  const capY = t > 45.6 ? 1640 : 1300;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{filter: blur > 0.5 ? `blur(${blur}px)` : undefined}}>
        <ThreeCanvas width={width} height={height} camera={{fov: cam.fov, position: [cam.pos.x, cam.pos.y, cam.pos.z], near: 0.05, far: 600}} gl={{antialias: true, preserveDrawingBuffer: true}}>
          <PWorld t={t} set={shot.set} cam={cam} blobs={items.map((i) => i.p)}>
            {shot.s3d?.(t)}
          </PWorld>
        </ThreeCanvas>
        <Placed cam={pcam} items={items} L={shot.set === 'bedroom' ? V(0, -2.6, -0.85).normalize() : KEY} />
      </AbsoluteFill>
      {shot.ui?.(t, pcam)}
      <Flash a={1.0} b={1.04} c={1.4} color="#FFF4D6" max={0.8} />
      <Flash a={6.0} b={6.05} c={6.4} color="#DFF4FF" max={0.6} />
      <Flash a={22.3} b={22.38} c={22.8} color="#FFE6F2" max={0.7} />
      <Caption5 t={t} y={capY} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile('skin5/voice.mp3')} />
      {SFX.map(([s, at, v], i) => (
        <Sequence key={i} from={Math.round(at * 30)} durationInFrames={90}>
          <Audio src={staticFile(`alltou/${s}.mp3`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
