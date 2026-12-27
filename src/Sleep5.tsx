// Sleep5 — Style 5 (oyster_crabb): period night day 2 — she sleeps like a statue, defuses a bomb to turn,
// checks the sheet at 06:00, wakes with a "world map" line on her waist → Misecr Soft Sleeping Pants on a
// cloud podium (stretchy waist, thin + light, sizes M–XXL, maternity, 30 pcs) → sleeps like a starfish → beg kuning.
// Our own characters + our own 3D pant model; the pack is the user's photo; claims only as the VO says.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {Stickman, StickProps} from './s5/Stickman';
import {camPath, Cam, H, Key, makeCam, W} from './s5/world5';
import {BED, LIGHT_DIR, Pack3D, Pants3D, Podium, SSet, STAGE, SWorld} from './s5/sleep5';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';
import captions from './captions-sleep5.json';

export const SLEEP5_S = 62.0;
type Word = {text: string; start: number; end: number};
const words = captions as Word[];
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (k: number) => k * k * (3 - 2 * k);

/* ---------- cast ---------- */
const HER: Partial<StickProps> = {outfit: 'pjPink', hat: 'topknot', hatColor: '#2B2320', seed: 4};

/* ---------- placing 2D characters (standing or lying) ---------- */
type Placement = {p: THREE.Vector3; head?: THREE.Vector3; roll?: number; el: (w: number) => React.ReactNode};
const toScreen = (cam: THREE.PerspectiveCamera, p: THREE.Vector3) => {
  const q = p.clone().project(cam);
  return {x: ((q.x + 1) / 2) * W, y: ((1 - q.y) / 2) * H};
};
const Placed: React.FC<{cam: THREE.PerspectiveCamera; items: Placement[]; set: SSet}> = ({cam, items, set}) => {
  const look = set === 'night' ? 'brightness(0.9) saturate(0.92)' : '';
  return (
    <>
      {items.map((it, i) => {
        const cs = it.p.clone().applyMatrix4(cam.matrixWorldInverse);
        if (cs.z > -0.02) return null;
        const f = toScreen(cam, it.p);
        const h = toScreen(cam, it.head ?? it.p.clone().add(V(0, 1.75, 0)));
        const dx = h.x - f.x;
        const dy = h.y - f.y;
        const hp = Math.hypot(dx, dy);
        if (hp < 6) return null;
        const w = hp / 2;
        const ang = (Math.atan2(dx, -dy) * 180) / Math.PI + (it.roll ?? 0);
        // soft cast shadow, pushed away from the scene's light source and rotated into the sprite's frame
        const L = LIGHT_DIR[set];
        const mid = it.head ? it.p.clone().lerp(it.head, 0.45) : it.p.clone().add(V(0, 0.8, 0));
        const lift = it.head ? 0.07 : 0.25;
        const sp0 = toScreen(cam, mid);
        const sp1 = toScreen(cam, mid.clone().add(V(L.x * lift * 2.4, -lift, L.z * lift * 2.4)));
        const a = (-ang * Math.PI) / 180;
        const ox = (sp1.x - sp0.x) * Math.cos(a) - (sp1.y - sp0.y) * Math.sin(a);
        const oy = (sp1.x - sp0.x) * Math.sin(a) + (sp1.y - sp0.y) * Math.cos(a);
        const sc = set === 'night' ? 'rgba(5,8,30,0.55)' : set === 'morning' ? 'rgba(70,40,15,0.38)' : 'rgba(70,40,120,0.3)';
        const shadow = `drop-shadow(${ox.toFixed(1)}px ${oy.toFixed(1)}px ${Math.max(6, w * 0.06).toFixed(1)}px ${sc})`;
        return (
          <div key={i} style={{position: 'absolute', left: f.x - w / 2, top: f.y - 2 * w, transformOrigin: '50% 100%', transform: `rotate(${ang}deg)`, filter: `${look} ${shadow}`}}>
            {it.el(w)}
          </div>
        );
      })}
    </>
  );
};
// lying on the bed: feet at +z, head on the pillow
const LY_FOOT = V(0, BED.top + 0.06, 0.88);
const LY_HEAD = V(0, BED.top + 0.06, -0.86);
const lying = (props: Partial<StickProps>, roll = 0, dx = 0): Placement => ({p: LY_FOOT.clone().add(V(dx, 0, 0)), head: LY_HEAD.clone().add(V(dx * 0.6, 0, 0)), roll, el: (w) => <Stickman {...(props as StickProps)} w={w} />});
const standing = (p: THREE.Vector3, props: Partial<StickProps>): Placement => ({p, el: (w) => <Stickman {...(props as StickProps)} w={w} />});

/* ---------- overlay UI ---------- */
const sp = (f: number, at: number, fps: number) => spring({frame: f - Math.round(at * fps), fps, config: {damping: 12, mass: 0.5}});
const Pop: React.FC<{at: number; until?: number; children: React.ReactNode}> = ({at, until = 999, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < at * fps || f >= until * fps) return null;
  const s = sp(f, at, fps);
  return <div style={{transform: `scale(${interpolate(s, [0, 1], [0.4, 1])})`, opacity: Math.min(1, s * 2)}}>{children}</div>;
};
const Pill: React.FC<{at: number; text: string; color: string; size?: number; until?: number}> = ({at, text, color, size = 58, until}) => (
  <Pop at={at} until={until}>
    <div style={{background: color, color: '#fff', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: size, padding: '10px 32px', borderRadius: 24, border: '6px solid #141414', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>{text}</div>
  </Pop>
);
const Col: React.FC<{y?: number; children: React.ReactNode; gap?: number}> = ({y = 250, children, gap = 20}) => <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap}}>{children}</div>;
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
  const t = useCurrentFrame() / 30;
  const o = t < b ? lin(t, a, b) : 1 - lin(t, b, c);
  if (o <= 0) return null;
  return <AbsoluteFill style={{background: color, opacity: o * max}} />;
};
// bomb-defuse wires: red + blue with a tiny timer
// defuse-the-bomb gadget: ticking red timer + red/blue wires, pulses on every tick
const Wires: React.FC<{at: number; x: number; y: number; sc?: number; until?: number}> = ({at, x, y, sc = 1, until}) => {
  const t = useCurrentFrame() / 30;
  const u = Math.max(0, t - at);
  const tick = u % 0.7;
  const pulse = 1 + 0.08 * Math.max(0, 1 - tick / 0.15);
  const n = Math.max(1, 5 - Math.floor(u / 0.7));
  return (
    <div style={{position: 'absolute', left: x - 150 * sc, top: y, transform: `scale(${sc * pulse})`, transformOrigin: '50% 30%'}}>
      <Pop at={at} until={until}>
        <svg width={300} height={200} viewBox="0 0 300 200" style={{filter: `drop-shadow(0 0 ${tick < 0.15 ? 26 : 8}px rgba(255,60,60,0.8))`}}>
          <rect x={70} y={14} width={160} height={74} rx={14} fill="#1E1A24" stroke="#141414" strokeWidth={7} />
          <text x={150} y={66} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={44} fill={tick < 0.35 ? '#FF3B30' : '#8A2A26'}>
            00:0{n}
          </text>
          <circle cx={216} cy={28} r={7} fill={tick < 0.2 ? '#FF3B30' : '#4A1A18'} />
          <path d="M100 88 C 70 140, 36 130, 16 186" stroke="#141414" strokeWidth={16} fill="none" strokeLinecap="round" />
          <path d="M100 88 C 70 140, 36 130, 16 186" stroke="#E8443A" strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d="M200 88 C 230 140, 264 130, 284 186" stroke="#141414" strokeWidth={16} fill="none" strokeLinecap="round" />
          <path d="M200 88 C 230 140, 264 130, 284 186" stroke="#3A7BE0" strokeWidth={9} fill="none" strokeLinecap="round" />
        </svg>
      </Pop>
    </div>
  );
};
// big sweat drop falling onto the sheet
const Drop: React.FC<{at: number; x: number; y0: number; y1: number}> = ({at, x, y0, y1}) => {
  const t = useCurrentFrame() / 30;
  if (t < at || t > at + 1.6) return null;
  const k = ease(lin(t, at, at + 0.9));
  const splash = lin(t, at + 0.9, at + 1.3);
  return (
    <>
      {splash <= 0 && (
        <svg width={90} height={120} viewBox="0 0 90 120" style={{position: 'absolute', left: x - 45, top: y0 + (y1 - y0) * k - 60}}>
          <path d="M45 6 C 70 50, 84 70, 84 86 a 39 30 0 0 1 -78 0 C 6 70, 20 50, 45 6Z" fill="#9EDBFF" stroke="#141414" strokeWidth={6} />
          <ellipse cx={30} cy={78} rx={8} ry={12} fill="#FFFFFF" opacity={0.8} />
        </svg>
      )}
      {splash > 0 && (
        <svg width={260} height={120} style={{position: 'absolute', left: x - 130, top: y1 - 60, opacity: 1 - splash}}>
          {[-1, -0.5, 0.5, 1].map((d, i) => (
            <circle key={i} cx={130 + d * 70 * splash + d * 20} cy={70 - Math.abs(d) * 30 * splash} r={10} fill="#9EDBFF" stroke="#141414" strokeWidth={4} />
          ))}
          <ellipse cx={130} cy={80} rx={60 * (0.5 + splash)} ry={14} fill="#9EDBFF" opacity={0.6} />
        </svg>
      )}
    </>
  );
};
// red jagged "world map" line across the waist
const MapLine: React.FC<{at: number; x: number; y: number; w: number}> = ({at, x, y, w}) => {
  const t = useCurrentFrame() / 30;
  if (t < at) return null;
  const k = ease(lin(t, at, at + 0.5));
  const pts: string[] = [];
  const n = 26;
  for (let i = 0; i <= n * k; i++) pts.push(`${(i / n) * w},${30 + (i % 2 ? -14 : 12) * (0.7 + 0.3 * Math.sin(i * 1.7))}`);
  return (
    <svg width={w} height={60} style={{position: 'absolute', left: x - w / 2, top: y - 30, filter: 'drop-shadow(0 0 8px rgba(255,60,60,0.8))'}}>
      <polyline points={pts.join(' ')} fill="none" stroke="#141414" strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
      <polyline points={pts.join(' ')} fill="none" stroke="#E8261A" strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
};
const Clock6: React.FC<{at: number}> = ({at}) => (
  <div style={{position: 'absolute', top: 230, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
    <Pop at={at}>
      <div style={{background: '#16131C', border: '7px solid #141414', borderRadius: 26, padding: '6px 34px', boxShadow: '0 10px 0 rgba(0,0,0,0.35), 0 0 40px rgba(255,180,90,0.5)', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 104, color: '#FFB45A', letterSpacing: 4}}>06:00 AM</div>
    </Pop>
  </div>
);
const SIZES = [
  {s: 'M', kg: '40–55KG', at: 45.05, c: '#9B7BE0'},
  {s: 'L', kg: '55–70KG', at: 45.3, c: '#7E62D6'},
  {s: 'XL', kg: '70–105KG', at: 45.52, c: '#6648C8'},
  {s: 'XXL', kg: '105–140KG', at: 45.73, c: '#4C30B4'},
];
const Sizes: React.FC = () => (
  <div style={{position: 'absolute', top: 230, left: 40, right: 40, display: 'flex', justifyContent: 'center', gap: 18}}>
    {SIZES.map((z) => (
      <Pop key={z.s} at={z.at}>
        <div style={{width: 225, background: '#FFFFFF', border: '6px solid #141414', borderRadius: 24, overflow: 'hidden', boxShadow: '0 10px 0 rgba(0,0,0,0.3)', textAlign: 'center', fontFamily: 'Montserrat, sans-serif'}}>
          <div style={{background: z.c, color: '#fff', fontWeight: 900, fontSize: 64, padding: '4px 0', borderBottom: '6px solid #141414'}}>{z.s}</div>
          <div style={{fontWeight: 900, fontSize: 32, color: '#2A2040', padding: '8px 0'}}>{z.kg}</div>
        </div>
      </Pop>
    ))}
  </div>
);
const Mom: React.FC<{at: number}> = ({at}) => (
  <div style={{position: 'absolute', top: 470, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
    <Pop at={at}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, background: '#F48FB1', border: '6px solid #141414', borderRadius: 28, padding: '8px 28px 8px 14px', boxShadow: '0 10px 0 rgba(0,0,0,0.3)'}}>
        <svg width={92} height={92} viewBox="0 0 100 100">
          <circle cx={50} cy={50} r={46} fill="#FFF4F8" stroke="#141414" strokeWidth={5} />
          <circle cx={46} cy={26} r={11} fill="#FCD9C4" stroke="#141414" strokeWidth={4} />
          <path d="M42 26 q4 5 8 0" stroke="#141414" strokeWidth={3} fill="none" />
          <path d="M38 40 C 30 60, 34 82, 40 88 L 60 88 C 76 78, 76 58, 58 52 L 54 40 Z" fill="#B9A6DE" stroke="#141414" strokeWidth={4} />
          <circle cx={63} cy={66} r={4} fill="#F48FB1" />
        </svg>
        <div style={{fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 46, color: '#fff', textShadow: '0 4px 0 #141414'}}>SESUAI IBU MENGANDUNG</div>
      </div>
    </Pop>
  </div>
);
const Pcs: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const k = spring({frame: f - Math.round(at * 30), fps: 30, config: {damping: 6, mass: 0.7}});
  if (f < at * 30) return null;
  return (
    <div style={{position: 'absolute', top: 230, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div style={{transform: `translateY(${(1 - k) * -500}px) rotate(-6deg) scale(${0.6 + 0.4 * k})`, background: '#FFD23F', border: '8px solid #141414', borderRadius: 34, padding: '0 40px 12px', boxShadow: '0 14px 0 rgba(0,0,0,0.35)', textAlign: 'center', fontFamily: 'Montserrat, sans-serif', color: '#141414'}}>
        <div style={{fontWeight: 900, fontSize: 190, lineHeight: 1.05}}>30</div>
        <div style={{fontWeight: 900, fontSize: 60, marginTop: -10}}>KEPING</div>
      </div>
    </div>
  );
};
// two cartoon hands gripping the waistband, moving apart with the stretch
const Hands: React.FC<{cam: THREE.PerspectiveCamera; k: number}> = ({cam, k}) => {
  const bandY = PY + 0.3 * PS;
  const L = toScreen(cam, V(STAGE.x + PX - 0.36 * PS * (1 + k * 0.5), bandY, PZ));
  const R = toScreen(cam, V(STAGE.x + PX + 0.36 * PS * (1 + k * 0.5), bandY, PZ));
  const hand = (p: {x: number; y: number}, flip: boolean) => (
    <svg width={320} height={272} viewBox="0 0 200 170" style={{position: 'absolute', left: p.x - (flip ? 64 : 256), top: p.y - 125, transform: flip ? 'scaleX(-1)' : undefined}}>
      <path d="M0 95 L 95 80" stroke="#141414" strokeWidth={30} strokeLinecap="round" />
      <path d="M0 95 L 95 80" stroke="#F4B6CA" strokeWidth={18} strokeLinecap="round" />
      <ellipse cx={130} cy={78} rx={42} ry={36} fill="#FCD9C4" stroke="#141414" strokeWidth={7} />
      <path d="M150 52 q 22 8 20 30" stroke="#141414" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
  const arrow = (p: {x: number; y: number}, d: number) => (
    <svg width={170} height={110} viewBox="0 0 170 110" style={{position: 'absolute', left: p.x + d * (k * 40 + 150) - 85, top: p.y - 150, transform: d < 0 ? 'scaleX(-1)' : undefined, filter: 'drop-shadow(0 0 10px rgba(255,220,80,0.8))', opacity: Math.min(1, k * 3)}}>
      <path d="M10 60 Q 70 30 120 48 L 116 22 L 162 62 L 108 92 L 114 68 Q 70 56 10 60 Z" fill="#FFE36A" stroke="#C99A10" strokeWidth={4} strokeLinejoin="round" />
    </svg>
  );
  return (
    <>
      {arrow(L, -1)}
      {arrow(R, 1)}
      {hand(L, false)}
      {hand(R, true)}
    </>
  );
};

// close-up: her hand pats the sheet, checking for leaks
const PatHand: React.FC<{t: number}> = ({t}) => {
  const k = ease(lin(t, 19.07, 19.4));
  const pat = Math.abs(Math.sin((t - 19.4) * 9)) * (t > 19.4 && t < 20.5 ? 1 : 0);
  const x = 560 + Math.sin(t * 2.5) * 40;
  const y = 1020 - 300 * (1 - k) - pat * 60;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      <ellipse cx={x + 10} cy={1080} rx={150 - pat * 30} ry={34} fill="rgba(60,40,20,0.18)" />
      <path d={`M -40 1650 Q 200 1400 ${x - 80} ${y + 30}`} stroke="#141414" strokeWidth={96} fill="none" strokeLinecap="round" />
      <path d={`M -40 1650 Q 200 1400 ${x - 80} ${y + 30}`} stroke="#F4B6CA" strokeWidth={80} fill="none" strokeLinecap="round" />
      <path d={`M -40 1650 Q 200 1400 ${x - 80} ${y + 30}`} stroke="#E596AE" strokeWidth={80} fill="none" strokeDasharray="10 26" />
      <g transform={`translate(${x} ${y}) rotate(-12)`}>
        <ellipse cx={0} cy={0} rx={120} ry={92} fill="#FFFFFF" stroke="#141414" strokeWidth={10} />
        {[-70, -24, 22, 66].map((d, i) => (
          <ellipse key={i} cx={d} cy={-80 + Math.abs(d) * 0.3} rx={26} ry={42} fill="#FFFFFF" stroke="#141414" strokeWidth={9} />
        ))}
        <ellipse cx={0} cy={0} rx={110} ry={80} fill="#FFFFFF" />
        <ellipse cx={128} cy={34} rx={26} ry={40} fill="#FFFFFF" stroke="#141414" strokeWidth={9} transform="rotate(-40 128 34)" />
      </g>
    </svg>
  );
};

/* ---------- shots ---------- */
type Shot = {from: number; to: number; set: SSet; keys: Key[]; items?: (t: number) => Placement[]; ui?: (t: number, cam: THREE.PerspectiveCamera) => React.ReactNode; shake?: (t: number) => number; blur?: (t: number) => number; s3d?: (t: number) => React.ReactNode; clock?: string; spot?: (t: number) => number};
const S = (x: number, y: number, z: number): [number, number, number] => [STAGE.x + x, y, STAGE.z + z];
const STAND = V(1.25, 0, 1.55);
const stretchK = (t: number) => {
  // pull wide → soft wobble → let go → pull again
  if (t < 35.3) return 0;
  if (t < 37.2) return ease(lin(t, 35.3, 36.0)) * (0.88 + 0.12 * Math.sin((t - 36.0) * 7) * Math.exp(-(t - 36) * 1.2));
  if (t < 37.7) return 1 - ease(lin(t, 37.2, 37.7)) * 0.75;
  return 0.25 + 0.75 * ease(lin(t, 37.7, 38.3)) - ease(lin(t, 38.8, 39.3)) * 1.0;
};
const PX = 0.4, PZ = 0.55, PS = 0.62, PY = 0.85;
const ProductSet: React.FC<{t: number; stretch?: number; spin?: number; pantsY?: number; packAt?: number; pantsAt?: number; pants?: boolean}> = ({t, stretch = 0, spin = 0, pantsY = PY, packAt = 32.3, pantsAt = 33.0, pants = true}) => {
  const f = Math.round(t * 30);
  const k = spring({frame: f - Math.round(packAt * 30), fps: 30, config: {damping: 9, mass: 0.6}});
  const kp = spring({frame: f - Math.round(pantsAt * 30), fps: 30, config: {damping: 10, mass: 0.5}});
  return (
    <group position={[STAGE.x, 0, 0]}>
      <Podium />
      <group position={[-0.12, 0.405, -0.25]} rotation={[0, 0.1, 0]} scale={Math.max(0.0001, k)}>
        <Pack3D h={1.25} />
      </group>
      {pants && (
        <group position={[PX, pantsY + Math.sin(t * 1.6) * 0.03, PZ]} rotation={[-0.12, spin - 0.7 + Math.sin(t * 0.7) * 0.15, 0]} scale={Math.max(0.0001, kp * PS)}>
          <Pants3D stretch={stretch} />
        </group>
      )}
    </group>
  );
};
const SIZE_CAST = [
  {x: -1.8, girth: 0.82, h: 1.6, outfit: 'pjPink', hat: 'topknot', s: 'M', kg: '40–55KG', c: '#9B7BE0'},
  {x: -0.6, girth: 1.05, h: 1.7, outfit: 'blouse', hat: 'hijab', s: 'L', kg: '55–70KG', c: '#7E62D6'},
  {x: 0.6, girth: 1.32, h: 1.72, outfit: 'kurung', hat: 'hijab', s: 'XL', kg: '70–105KG', c: '#6648C8'},
  {x: 1.8, girth: 1.62, h: 1.78, outfit: 'sage', hat: 'curly', s: 'XXL', kg: '105–140KG', c: '#4C30B4'},
] as const;
const SizeTag: React.FC<{cam: THREE.PerspectiveCamera; i: number; at: number}> = ({cam, i, at}) => {
  const c = SIZE_CAST[i];
  const p = toScreen(cam, V(STAGE.x + c.x, c.h + 0.12, 0));
  return (
    <div style={{position: 'absolute', left: p.x - 120, top: p.y - 170, width: 240}}>
      <Pop at={at}>
        <div style={{background: '#FFFFFF', border: '6px solid #141414', borderRadius: 24, overflow: 'hidden', boxShadow: '0 10px 0 rgba(0,0,0,0.3)', textAlign: 'center', fontFamily: 'Montserrat, sans-serif'}}>
          <div style={{background: c.c, color: '#fff', fontWeight: 900, fontSize: 64, padding: '2px 0', borderBottom: '6px solid #141414'}}>{c.s}</div>
          <div style={{fontWeight: 900, fontSize: 34, color: '#2A2040', padding: '6px 0'}}>{c.kg}</div>
        </div>
      </Pop>
    </div>
  );
};
const Zzz: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => (
  <>
    {[0, 1, 2].map((k) => {
      const u = (t * 0.6 + k / 3) % 1;
      return (
        <div key={k} style={{position: 'absolute', left: x + u * 120 + k * 10, top: y - u * 220, opacity: Math.sin(u * Math.PI), fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 60 + k * 18, color: '#FFFFFF', WebkitTextStroke: '6px #5B3FC4', paintOrder: 'stroke fill'}}>
          Z
        </div>
      );
    })}
  </>
);
const roll5 = (t: number) => (t < 57.1 ? Math.sin((t - 55.1) * 3.2) * 38 * (1 - lin(t, 56.6, 57.1)) : 0);
const rollX = (t: number) => (t < 57.1 ? Math.sin((t - 55.1) * 3.2) * 0.28 * (1 - lin(t, 56.6, 57.1)) : 0);
const FACE = (dz = 0): [number, number, number] => [0, 0.62, -0.5 + dz];

const SHOTS: Shot[] = [
  /* HOOK — fast zoom from the ceiling */
  {
    from: 0,
    to: 2.36,
    set: 'night',
    keys: [
      [0, [0.25, 4.8, 1.1], [0, 0.6, -0.05], 48],
      [2.36, [0.1, 2.5, 0.2], [0, 0.6, -0.3], 40],
    ],
    items: () => [lying({...HER, expr: 'blank', poses: [{t: 0, h: 'down'}]})],
    ui: () => (
      <Col y={250}>
        <Pill at={1.56} text="PERIOD HARI KE-2" color="#E8457A" size={58} />
      </Col>
    ),
  },
  /* "dia sebenarnya tak tidur" — extreme close-up, eyes wide open */
  {
    from: 2.36,
    to: 3.9,
    set: 'night',
    shake: () => 0.008,
    keys: [
      [2.36, [0.08, 2.3, -0.1], FACE(-0.05), 32],
      [3.9, [0.06, 2.1, -0.2], FACE(-0.05), 30],
    ],
    items: (t) => [lying({...HER, expr: 'shock', blush: false, look: Math.sin(t * 5) * 0.6, poses: [{t: 0, h: 'down'}]})],
  },
  /* "berlakon jadi patung" — top-down spin, stiff as a statue */
  {
    from: 3.9,
    to: 5.62,
    set: 'night',
    keys: [
      [3.9, [0.25, 3.7, 0.55], [0, 0.6, 0.0], 44],
      [4.76, [0.55, 3.5, 0.05], [0, 0.6, 0.0], 42],
      [5.62, [0.45, 3.3, -0.35], [0, 0.6, 0.0], 42],
    ],
    items: () => [lying({...HER, expr: 'blank', poses: [{t: 0, h: 'down'}]})],
    ui: () => (
      <Col y={250}>
        <Pill at={4.45} text="MOD: PATUNG" color="#5B4BC4" size={60} />
      </Col>
    ),
  },
  /* "Baring tegak." — side low angle at mattress level */
  {
    from: 5.62,
    to: 6.51,
    set: 'night',
    keys: [
      [5.62, [-2.05, 1.2, 0.5], [0, 0.72, -0.1], 46],
      [6.51, [-1.95, 1.15, 0.4], [0, 0.72, -0.1], 44],
    ],
    items: () => [lying({...HER, expr: 'blank', poses: [{t: 0, h: 'down'}]})],
  },
  /* "Kaki rapat." — snap onto the feet, pressed together */
  {
    from: 6.51,
    to: 7.6,
    set: 'night',
    keys: [
      [6.51, [0.08, 1.7, 1.15], [0, 0.6, 0.72], 40],
      [7.6, [0.06, 1.45, 1.05], [0, 0.6, 0.72], 34],
    ],
    items: () => [lying({...HER, expr: 'blank', poses: [{t: 0, h: 'down'}]})],
  },
  /* "...macam tengah jinakkan bom" — dramatic low angle along the legs, slow-motion turn */
  {
    from: 7.6,
    to: 12.08,
    set: 'night',
    shake: () => 0.0012,
    keys: [
      [7.6, [-1.7, 0.9, 2.3], [0, 0.66, 0.55], 44],
      [12.08, [-1.35, 0.84, 1.95], [0, 0.66, 0.62], 40],
    ],
    items: (t) => [lying({...HER, expr: t > 8.3 ? 'nervous' : 'blank', sweat: t > 9.3, poses: [{t: 0, h: 'down'}]}, 6 * ease(lin(t, 8.2, 12.0)))],
    ui: () => <Wires at={10.48} x={540} y={250} sc={1.3} />,
  },
  /* whisper — extreme close-up on her face, micro shake */
  {
    from: 12.08,
    to: 13.75,
    set: 'night',
    shake: () => 0.0018,
    keys: [
      [12.08, [0.06, 2.2, -0.15], FACE(-0.05), 32],
      [13.75, [0.05, 2.05, -0.2], FACE(-0.05), 30],
    ],
    items: (t) => [lying({...HER, expr: 'nervous', sweat: true, talk: true, look: Math.sin(t * 7), poses: [{t: 0, h: 'down'}]}, 3)],
    ui: () => <Wires at={12.08} x={540} y={230} sc={1.15} />,
  },
  /* "...jangan sampai pad terlipat" — low angle on the legs, sweat drop falls, bomb ticks */
  {
    from: 13.75,
    to: 15.8,
    set: 'night',
    shake: () => 0.002,
    keys: [
      [13.75, [-1.3, 0.84, 2.0], [0, 0.65, 0.65], 38],
      [15.8, [-1.1, 0.8, 1.8], [0, 0.65, 0.68], 34],
    ],
    items: (t) => [lying({...HER, expr: 'nervous', sweat: true, talk: t < 15.6, poses: [{t: 0, h: 'down'}]}, 6 + 2 * Math.sin(t * 0.8))],
    ui: () => (
      <>
        <Drop at={13.9} x={560} y0={560} y1={1120} />
        <Wires at={13.75} x={540} y={230} sc={1.3} />
      </>
    ),
  },
  /* 06:00 — morning light floods in, fast push */
  {
    from: 15.8,
    to: 17.6,
    set: 'morning',
    clock: '06:00',
    keys: [
      [15.8, [0.3, 4.0, 1.2], [0, 0.6, -0.1], 46],
      [17.6, [0.1, 2.9, 0.5], [0, 0.6, -0.3], 42],
    ],
    items: () => [lying({...HER, expr: 'blank', poses: [{t: 0, h: 'down'}]}, 6)],
    ui: () => <Clock6 at={17.03} />,
  },
  /* "mata belum buka habis" — close on the half-asleep face */
  {
    from: 17.6,
    to: 19.07,
    set: 'morning',
    clock: '06:00',
    keys: [
      [17.6, [0.1, 2.4, -0.05], FACE(-0.05), 34],
      [19.07, [0.08, 2.2, -0.12], FACE(-0.05), 32],
    ],
    items: () => [lying({...HER, expr: 'think', poses: [{t: 0, h: 'down'}]}, 6)],
    ui: () => <Clock6 at={17.03} />,
  },
  /* SNAP-ZOOM onto the hand patting the sheet */
  {
    from: 19.07,
    to: 20.9,
    set: 'morning',
    clock: '06:00',
    shake: (t) => (t < 19.4 ? 0.03 * (1 - lin(t, 19.07, 19.4)) : 0.004),
    keys: [
      [19.07, [0.6, 2.7, 0.7], [0.5, 0.57, 0.1], 44],
      [19.27, [0.54, 1.5, 0.47], [0.5, 0.57, 0.1], 36],
      [20.9, [0.53, 1.4, 0.45], [0.5, 0.57, 0.1], 34],
    ],
    blur: (t) => 10 * Math.sin(Math.PI * lin(t, 19.07, 19.27)),
    ui: (t) => <PatHand t={t} />,
  },
  /* tilt up to the relieved face: "Fuh... selamat." */
  {
    from: 20.9,
    to: 22.6,
    set: 'morning',
    clock: '06:00',
    keys: [
      [20.9, [0.25, 1.9, 0.5], [0.1, 0.6, 0.1], 40],
      [22.6, [0.06, 2.3, -0.08], FACE(-0.05), 34],
    ],
    items: (t) => [lying({...HER, expr: t > 21.4 ? 'happy' : 'nervous', talk: t > 21.04 && t < 22.4, poses: [{t: 0, h: 'reach'}, {t: 21.5, h: 'belly'}]}, 4)],
  },
  /* "Itu baru satu malam..." — standing by the bed, push in */
  {
    from: 22.6,
    to: 25.95,
    set: 'morning',
    clock: '06:00',
    keys: [
      [22.6, [2.3, 1.5, 4.3], [1.2, 1.0, 1.4], 42],
      [25.95, [1.95, 1.35, 3.5], [1.2, 0.95, 1.45], 40],
    ],
    items: () => [standing(STAND, {...HER, expr: 'smug', poses: [{t: 0, h: 'hips'}]})],
  },
  /* "...getah dia ketat" — tugging the tight waistband */
  {
    from: 25.95,
    to: 28.0,
    set: 'morning',
    clock: '06:00',
    shake: () => 0.005,
    keys: [
      [25.95, [1.85, 1.15, 3.6], [1.23, 0.95, 1.5], 40],
      [28.0, [1.75, 1.1, 3.4], [1.23, 0.92, 1.5], 38],
    ],
    items: (t) => [standing(STAND, {...HER, expr: 'nervous', sweat: true, shake: 4, poses: [{t: 0, h: 'belly'}]})],
  },
  /* WHIP-PAN to the waist: red "world map" line, comic shock + pain */
  {
    from: 28.0,
    to: 29.86,
    set: 'morning',
    clock: '06:00',
    blur: (t) => 22 * Math.sin(Math.PI * lin(t, 28.0, 28.28)),
    shake: (t) => 0.02 * Math.max(0, 1 - lin(t, 28.28, 28.8)),
    keys: [
      [28.0, [2.6, 1.3, 3.0], [2.2, 1.0, 1.4], 38],
      [28.28, [1.65, 1.05, 3.55], [1.23, 0.88, 1.5], 36],
      [29.86, [1.62, 1.05, 3.42], [1.23, 0.88, 1.5], 35],
    ],
    items: () => [standing(STAND, {...HER, expr: 'shock', pain: 1, sting: 1, sweat: true, hopAt: 28.25, poses: [{t: 0, h: 'cheeks'}]})],
    ui: (t, cam) => {
      const p = toScreen(cam, V(STAND.x, 0.74, STAND.z));
      return (
        <>
          <MapLine at={28.28} x={p.x} y={p.y} w={330} />
          <Col y={250}>
            <Pill at={28.35} text="GARISAN PETA DUNIA" color="#E8443A" size={56} />
          </Col>
        </>
      );
    },
  },
  /* lights turn pastel lilac */
  {
    from: 29.86,
    to: 32.1,
    set: 'lilac',
    keys: [
      [29.86, [2.6, 1.8, 4.8], [0.9, 1.0, 1.0], 46],
      [32.1, [1.75, 1.5, 3.4], [1.05, 1.0, 1.3], 40],
    ],
    items: (t) => [standing(STAND, {...HER, expr: t > 31.3 ? 'smug' : 'think', poses: [{t: 0, h: 'hips'}, {t: 31.3, h: 'point'}]})],
  },
  /* HERO REVEAL — tracking orbit from the side round to the front */
  {
    from: 32.1,
    to: 35.0,
    set: 'stage',
    keys: [
      [32.1, S(-2.4, 0.8, 0.4), S(-0.1, 0.9, 0), 40],
      [33.3, S(-1.5, 1.05, 2.3), S(-0.05, 0.92, 0), 40],
      [35.0, S(0.15, 1.2, 3.1), S(0.05, 0.92, 0), 42],
    ],
    s3d: (t) => <ProductSet t={t} />,
    ui: () => (
      <Col y={240}>
        <Pill at={32.87} text="MISECR SOFT SLEEPING PANTS" color="#5B3FC4" size={50} />
      </Col>
    ),
  },
  /* close-up: hands pull the soft waistband wide */
  {
    from: 35.0,
    to: 39.53,
    set: 'stage',
    keys: [
      [35.0, S(0.45, 0.9, 2.75), S(0.4, 0.86, 0.55), 38],
      [39.53, S(0.42, 0.88, 2.4), S(0.4, 0.86, 0.55), 36],
    ],
    s3d: (t) => <ProductSet t={t} stretch={stretchK(t)} />,
    ui: (t, cam) => (
      <>
        {t < 39.2 && <Hands cam={cam} k={stretchK(t)} />}
        <Col y={240}>
          <Pill at={35.34} text="LEMBUT MACAM AWAN" color="#8C68D6" size={54} />
          <Pill at={38.15} text="TAK MENYEKAT PERUT" color="#E8457A" size={50} />
        </Col>
      </>
    ),
  },
  /* thin & light — the pant floats up and spins like a feather */
  {
    from: 39.53,
    to: 43.7,
    set: 'stage',
    keys: [
      [39.53, S(0.55, 0.92, 2.3), S(0.4, 0.9, 0.55), 40],
      [43.7, S(0.2, 1.3, 2.6), S(0.35, 1.05, 0.5), 40],
    ],
    s3d: (t) => <ProductSet t={t} spin={(t - 39.53) * 3.2} pantsY={PY + ease(lin(t, 39.53, 41.5)) * 0.25 + Math.sin((t - 39.5) * 3) * 0.04} />,
    ui: () => (
      <Col y={240}>
        <Pill at={39.53} text="NIPIS & RINGAN" color="#4CA3E0" size={58} />
      </Col>
    ),
  },
  /* SIZES — fast horizontal pan across four body sizes */
  {
    from: 43.7,
    to: 49.45,
    set: 'stage',
    keys: [
      [43.7, S(-1.8, 1.2, 4.0), S(-1.8, 1.0, 0), 42],
      [45.05, S(-1.8, 1.2, 4.0), S(-1.8, 1.0, 0), 42],
      [45.5, S(-0.6, 1.2, 4.0), S(-0.6, 1.0, 0), 42],
      [46.3, S(0.6, 1.2, 4.0), S(0.6, 1.0, 0), 42],
      [47.1, S(1.8, 1.2, 4.0), S(1.8, 1.0, 0), 42],
      [49.45, S(0.0, 1.3, 5.4), S(0, 0.95, 0), 44],
    ],
    items: (t) =>
      SIZE_CAST.map((c, i) =>
        standing(V(STAGE.x + c.x, 0, 0), {outfit: c.outfit as StickProps['outfit'], hat: c.hat as StickProps['hat'], hatColor: ['#2B2320', '#E2A33C', '#2F8F7E', '#4A3020'][i], seed: 10 + i, girth: c.girth, expr: 'happy', jump: 0, poses: [{t: 0, h: i % 2 ? 'hips' : 'wave'}]}),
      ),
    ui: (t, cam) => (
      <>
        {SIZE_CAST.map((_, i) => (
          <SizeTag key={i} cam={cam} i={i} at={[44.9, 45.6, 46.4, 47.2][i]} />
        ))}
      </>
    ),
  },
  /* MATERNITY — a pregnant mum sleeping soundly, hands on her belly */
  {
    from: 49.45,
    to: 51.84,
    set: 'lilac',
    keys: [
      [49.45, [0.9, 2.7, 1.7], [0, 0.6, -0.05], 42],
      [51.84, [0.45, 2.2, 0.9], [0, 0.6, -0.15], 40],
    ],
    items: () => [lying({outfit: 'kurung', hat: 'hijab', hatColor: '#E8909E', seed: 21, belly: 1, expr: 'happy', poses: [{t: 0, h: 'belly'}]})],
    ui: (t) => (
      <>
        <Zzz t={t} x={640} y={560} />
        <Col y={250}>
          <Pill at={50.82} text="SESUAI IBU MENGANDUNG" color="#E8457A" size={52} />
        </Col>
      </>
    ),
  },
  /* full pack pops in, "30 KEPING" bounces */
  {
    from: 51.84,
    to: 55.1,
    set: 'stage',
    keys: [
      [51.84, S(-0.12, 1.05, 2.9), S(-0.12, 1.12, 0), 40],
      [55.1, S(-0.15, 1.1, 3.3), S(-0.12, 1.15, 0), 42],
    ],
    s3d: (t) => <ProductSet t={t} packAt={51.9} pants={false} />,
    ui: () => <Pcs at={52.99} />,
  },
  /* ENDING — rolls freely, then sprawls like a starfish; high-angle pull-out */
  {
    from: 55.1,
    to: SLEEP5_S + 1,
    set: 'night',
    keys: [
      [55.1, [0.05, 3.0, 0.5], [0, 0.6, -0.1], 42],
      [57.1, [0.1, 3.3, 0.7], [0.1, 0.6, -0.05], 42],
      [SLEEP5_S, [0.35, 4.7, 1.75], [0.25, 0.55, -0.05], 46],
    ],
    s3d: () => (
      <>
        <group position={[0.68, 0.6, 0.3]} rotation={[-1.05, 0, 0]}>
          <Pack3D h={0.62} />
        </group>
      </>
    ),
    items: (t) => [lying({...HER, expr: t < 57.1 ? 'laugh' : 'happy', talk: t > 55.16 && t < 56.5, spread: ease(lin(t, 56.4, 57.3)), poses: [{t: 0, h: 'up'}]}, roll5(t), rollX(t))],
    ui: (t) => (
      <>
        {t > 57.3 && <Zzz t={t} x={600} y={520} />}
        <div style={{position: 'absolute', left: 640, top: 1270}}>
          <Pop at={59.87}>
            <BeliBag size={250} />
          </Pop>
        </div>
        <div style={{position: 'absolute', left: 890, top: 1350}}>
          <Pop at={60.05}>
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
  ['sfx3', 4.45, 0.45], // mod patung
  ['sfx2', 14.8, 0.3], // sweat drop lands
  ['sfx3', 17.03, 0.45], // 06:00
  ['sfx2', 28.28, 0.35], // map line
  ['sfx4', 32.1, 0.5], // reveal
  ['sfx3', 51.9, 0.4], // pack pop
  ['sfx3', 52.99, 0.5], // 30 keping
  ['sfx3', 59.87, 0.8], // beg kuning
];

export const Sleep5Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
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
  const capY = t > 59.8 ? 1640 : 1300;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{filter: blur > 0.5 ? `blur(${blur}px)` : undefined}}>
        <ThreeCanvas width={width} height={height} camera={{fov: cam.fov, position: [cam.pos.x, cam.pos.y, cam.pos.z], near: 0.05, far: 600}} gl={{antialias: true, preserveDrawingBuffer: true}}>
          <SWorld t={t} set={shot.set} cam={cam} clock={shot.clock} spot={shot.spot?.(t)} blobs={items.filter((i) => !i.head).map((i) => i.p)}>
            {shot.s3d?.(t)}
          </SWorld>
        </ThreeCanvas>
        <Placed cam={pcam} items={items} set={shot.set} />
      </AbsoluteFill>
      {shot.ui?.(t, pcam)}
      <Flash a={15.8} b={15.85} c={16.3} color="#FFE6C0" max={0.8} />
      <Flash a={29.85} b={29.9} c={30.3} color="#E6D4FF" max={0.6} />
      <Caption5 t={t} y={capY} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile('sleep5/voice.mp3')} />
      {SFX.map(([s, at, v], i) => (
        <Sequence key={i} from={Math.round(at * 30)} durationInFrames={90}>
          <Audio src={staticFile(`alltou/${s}.mp3`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
