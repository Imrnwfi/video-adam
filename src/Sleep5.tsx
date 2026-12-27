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
import {BED, Pack3D, Pants3D, Podium, SSet, STAGE, SWorld} from './s5/sleep5';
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
  const look = set === 'night' ? 'brightness(0.86) saturate(0.9) drop-shadow(-6px 0 10px rgba(90,120,255,0.45))' : set === 'lilac' || set === 'stage' ? 'drop-shadow(0 8px 10px rgba(120,80,180,0.3))' : 'drop-shadow(0 6px 8px rgba(0,0,0,0.25))';
  return (
    <>
      {items.map((it, i) => {
        const cs = it.p.clone().applyMatrix4(cam.matrixWorldInverse);
        if (cs.z > -0.2) return null;
        const f = toScreen(cam, it.p);
        const h = toScreen(cam, it.head ?? it.p.clone().add(V(0, 1.75, 0)));
        const dx = h.x - f.x;
        const dy = h.y - f.y;
        const hp = Math.hypot(dx, dy);
        if (hp < 6) return null;
        const w = hp / 2;
        const ang = (Math.atan2(dx, -dy) * 180) / Math.PI + (it.roll ?? 0);
        return (
          <div key={i} style={{position: 'absolute', left: f.x - w / 2, top: f.y - 2 * w, transformOrigin: '50% 100%', transform: `rotate(${ang}deg)`, filter: look}}>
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
const lying = (props: Partial<StickProps>, roll = 0): Placement => ({p: LY_FOOT, head: LY_HEAD, roll, el: (w) => <Stickman {...(props as StickProps)} w={w} />});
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
const Wires: React.FC<{at: number; x: number; y: number}> = ({at, x, y}) => {
  const t = useCurrentFrame() / 30;
  return (
    <div style={{position: 'absolute', left: x, top: y}}>
      <Pop at={at}>
        <svg width={300} height={190} viewBox="0 0 300 190">
          <rect x={90} y={20} width={120} height={60} rx={12} fill="#2A2630" stroke="#141414" strokeWidth={6} />
          <text x={150} y={62} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={34} fill={Math.floor(t * 3) % 2 ? '#FF4A4A' : '#FF9A9A'}>
            00:0{Math.max(0, 9 - Math.floor((t - at) * 2))}
          </text>
          <path d="M110 80 C 80 130, 40 120, 20 170" stroke="#141414" strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d="M110 80 C 80 130, 40 120, 20 170" stroke="#E8443A" strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M190 80 C 220 130, 260 120, 280 170" stroke="#141414" strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d="M190 80 C 220 130, 260 120, 280 170" stroke="#3A7BE0" strokeWidth={8} fill="none" strokeLinecap="round" />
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
const Pcs: React.FC<{at: number}> = ({at}) => (
  <div style={{position: 'absolute', top: 980, left: 60}}>
    <Pop at={at}>
      <div style={{transform: 'rotate(-8deg)', background: '#FFD23F', border: '7px solid #141414', borderRadius: 30, padding: '4px 30px 10px', boxShadow: '0 12px 0 rgba(0,0,0,0.35)', textAlign: 'center', fontFamily: 'Montserrat, sans-serif', color: '#141414'}}>
        <div style={{fontWeight: 900, fontSize: 150, lineHeight: 1}}>30</div>
        <div style={{fontWeight: 900, fontSize: 48}}>KEPING</div>
      </div>
    </Pop>
  </div>
);
// two cartoon hands gripping the waistband, moving apart with the stretch
const Hands: React.FC<{cam: THREE.PerspectiveCamera; k: number}> = ({cam, k}) => {
  const bandY = PY + 0.215 * PS;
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
  return (
    <>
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
const stretchK = (t: number) => (t < 34.7 ? 0 : t < 36.6 ? ease(lin(t, 34.77, 35.5)) * (0.8 + 0.2 * Math.sin((t - 35.5) * 6)) : 1 - ease(lin(t, 37.6, 38.6)));
const PX = 0.4, PZ = 0.55, PS = 0.62, PY = 0.85;
const ProductSet: React.FC<{t: number; stretch?: number; spin?: number; pantsY?: number}> = ({t, stretch = 0, spin = 0, pantsY = PY}) => {
  const k = ease(lin(t, 32.8, 33.25));
  const pop = 1 + Math.sin(Math.min(1, lin(t, 32.8, 33.4)) * Math.PI) * 0.08;
  return (
    <group position={[STAGE.x, 0, 0]}>
      <Podium />
      <group position={[-0.12, 0.405, -0.25]} rotation={[0, 0.1, 0]} scale={k * pop + 0.0001}>
        <Pack3D h={1.25} />
      </group>
      <group position={[PX, pantsY + Math.sin(t * 1.6) * 0.03, PZ]} rotation={[0.1, spin - 0.3 + Math.sin(t * 0.7) * 0.15, 0]} scale={ease(lin(t, 33.3, 33.8)) * PS + 0.0001}>
        <Pants3D stretch={stretch} />
      </group>
    </group>
  );
};

const SHOTS: Shot[] = [
  /* HOOK — high angle from the ceiling, slow push down onto her tense face */
  {
    from: 0,
    to: 5.55,
    set: 'night',
    keys: [
      [0, [0, 4.4, 0.95], [0, 0.6, -0.1], 46],
      [5.55, [0, 2.75, 0.15], [0, 0.6, -0.5], 40],
    ],
    items: () => [lying({...HER, expr: 'blank', poses: [{t: 0, h: 'down'}]})],
    ui: () => (
      <Col y={250}>
        <Pill at={1.6} text="PERIOD HARI KE-2" color="#E8457A" size={58} />
        <Pill at={4.45} text="MOD: PATUNG" color="#5B4BC4" size={52} />
      </Col>
    ),
  },
  /* stiff as a plank, legs together */
  {
    from: 5.55,
    to: 7.55,
    set: 'night',
    keys: [
      [5.55, [0.35, 3.5, 1.4], [0, 0.6, 0.05], 42],
      [7.55, [0.25, 3.2, 1.2], [0, 0.6, 0.05], 40],
    ],
    items: () => [lying({...HER, expr: 'blank', poses: [{t: 0, h: 'down'}]})],
  },
  /* trying to turn — super slow motion */
  {
    from: 7.55,
    to: 12.0,
    set: 'night',
    keys: [
      [7.55, [0.1, 3.0, 0.7], [0, 0.6, 0.0], 42],
      [12.0, [0.05, 2.3, 0.85], [0, 0.6, 0.2], 40],
    ],
    items: (t) => [lying({...HER, expr: t > 8.2 ? 'nervous' : 'blank', sweat: t > 9.5, poses: [{t: 0, h: 'down'}]}, 9 * ease(lin(t, 8.2, 12.0)))],
    ui: () => <Wires at={11.1} x={600} y={1380} />,
  },
  /* whisper close-up on the legs, micro handheld shake, a fat sweat drop falls */
  {
    from: 12.0,
    to: 15.8,
    set: 'night',
    shake: () => 0.006,
    keys: [
      [12.0, [0.15, 1.85, 1.0], [0, 0.6, 0.62], 38],
      [15.8, [0.12, 1.7, 0.92], [0, 0.6, 0.6], 36],
    ],
    items: (t) => [lying({...HER, expr: 'nervous', sweat: true, talk: t < 15.6, poses: [{t: 0, h: 'down'}]}, 9 + 2 * Math.sin(t * 0.8))],
    ui: () => (
      <>
        <Drop at={13.3} x={430} y0={520} y1={1150} />
        <Wires at={14.6} x={640} y={250} />
      </>
    ),
  },
  /* 06:00 — morning light floods in */
  {
    from: 15.8,
    to: 19.07,
    set: 'morning',
    clock: '06:00',
    keys: [
      [15.8, [0, 3.6, 0.9], [0, 0.6, -0.1], 46],
      [19.07, [0, 3.2, 0.75], [0, 0.6, -0.15], 44],
    ],
    items: (t) => [lying({...HER, expr: t > 17.6 ? 'think' : 'blank', poses: [{t: 0, h: 'down'}, {t: 18.9, h: 'reach'}]}, 6)],
    ui: () => <Clock6 at={17.03} />,
  },
  /* snap-zoom onto the hand patting the sheet */
  {
    from: 19.07,
    to: 20.7,
    set: 'morning',
    clock: '06:00',
    shake: (t) => (t < 19.35 ? 0.02 * (1 - lin(t, 19.07, 19.35)) : 0),
    keys: [
      [19.07, [0.55, 1.6, 0.5], [0.5, 0.57, 0.1], 36],
      [20.7, [0.53, 1.45, 0.45], [0.5, 0.57, 0.1], 34],
    ],
    ui: (t) => <PatHand t={t} />,
  },
  /* tilt up to the relieved face: "Fuh... selamat." */
  {
    from: 20.7,
    to: 22.6,
    set: 'morning',
    clock: '06:00',
    keys: [
      [20.7, [0.3, 2.2, 0.5], [0.15, 0.6, 0.0], 38],
      [22.6, [0.05, 2.55, -0.05], [0, 0.6, -0.5], 40],
    ],
    items: (t) => [lying({...HER, expr: t > 21.0 ? 'happy' : 'nervous', talk: t > 21.0 && t < 22.4, poses: [{t: 0, h: 'reach'}, {t: 21.6, h: 'belly'}]}, 4)],
  },
  /* waistband too tight — whip-pan to the "world map" line */
  {
    from: 22.6,
    to: 27.6,
    set: 'morning',
    clock: '06:00',
    keys: [
      [22.6, [2.1, 1.45, 4.0], [1.2, 1.0, 1.4], 42],
      [27.6, [1.95, 1.4, 3.6], [1.2, 1.0, 1.45], 40],
    ],
    items: (t) => [standing(STAND, {...HER, expr: t > 25.9 ? 'disgust' : 'sad', poses: [{t: 0, h: 'down'}, {t: 25.9, h: 'belly'}]})],
  },
  {
    from: 27.6,
    to: 29.85,
    set: 'morning',
    clock: '06:00',
    blur: (t) => 18 * Math.sin(Math.PI * lin(t, 27.6, 27.95)),
    keys: [
      [27.6, [2.3, 1.2, 3.4], [1.9, 1.0, 1.4], 40],
      [27.95, [1.6, 1.0, 3.25], [1.23, 0.82, 1.5], 34],
      [29.85, [1.58, 1.0, 3.12], [1.23, 0.82, 1.5], 33],
    ],
    items: () => [standing(STAND, {...HER, expr: 'disgust', poses: [{t: 0, h: 'belly'}]})],
    ui: (t, cam) => {
      const p = toScreen(cam, V(STAND.x, 0.74, STAND.z));
      return (
        <>
          <MapLine at={28.0} x={p.x} y={p.y} w={330} />
          <Col y={250}>
            <Pill at={28.35} text="GARISAN PETA DUNIA" color="#E8443A" size={56} />
          </Col>
        </>
      );
    },
  },
  /* lights turn pastel lilac */
  {
    from: 29.85,
    to: 32.1,
    set: 'lilac',
    keys: [
      [29.85, [2.2, 1.6, 4.2], [0.9, 1.0, 1.0], 44],
      [32.1, [1.8, 1.7, 3.8], [0.9, 1.05, 1.1], 44],
    ],
    items: (t) => [standing(STAND, {...HER, expr: t > 31.3 ? 'smug' : 'think', poses: [{t: 0, h: 'hips'}, {t: 31.3, h: 'point'}]})],
  },
  /* REVEAL — orbit around the pack + floating pant */
  {
    from: 32.1,
    to: 34.26,
    set: 'stage',
    keys: [
      [32.1, S(-1.4, 1.35, 2.9), S(-0.1, 0.92, 0), 42],
      [33.2, S(-0.6, 1.3, 3.2), S(-0.05, 0.92, 0), 42],
      [34.26, S(0.4, 1.25, 3.15), S(0.05, 0.92, 0), 42],
    ],
    s3d: (t) => <ProductSet t={t} />,
    ui: () => (
      <Col y={240}>
        <Pill at={33.1} text="MISECR SOFT SLEEPING PANTS" color="#5B3FC4" size={50} />
      </Col>
    ),
  },
  /* stretch demo — tracking push into the waistband */
  {
    from: 34.26,
    to: 39.5,
    set: 'stage',
    keys: [
      [34.26, S(0.55, 1.15, 2.9), S(0.3, 0.85, 0.4), 40],
      [39.5, S(0.5, 1.05, 2.25), S(0.38, 0.82, 0.55), 38],
    ],
    s3d: (t) => <ProductSet t={t} stretch={stretchK(t)} />,
    ui: (t, cam) => (
      <>
        {t > 34.7 && t < 38.7 && <Hands cam={cam} k={stretchK(t)} />}
        <Col y={240}>
          <Pill at={34.77} text="ELASTIK LEMBUT" color="#8C68D6" size={56} />
          <Pill at={38.15} text="TAK MENYEKAT PERUT" color="#E8457A" size={50} />
        </Col>
      </>
    ),
  },
  /* thin + light — the pant spins */
  {
    from: 39.5,
    to: 43.7,
    set: 'stage',
    keys: [
      [39.5, S(0.5, 1.05, 2.25), S(0.38, 0.82, 0.55), 38],
      [43.7, S(0.2, 1.35, 2.9), S(0.15, 0.95, 0.3), 42],
    ],
    s3d: (t) => <ProductSet t={t} spin={(t - 39.5) * 2.2} pantsY={PY + Math.sin((t - 39.5) * 2) * 0.05} />,
    ui: () => (
      <Col y={240}>
        <Pill at={39.53} text="NIPIS & RINGAN" color="#4CA3E0" size={58} />
      </Col>
    ),
  },
  /* sizes, maternity, 30 pcs — slow pull-out */
  {
    from: 43.7,
    to: 55.1,
    set: 'stage',
    keys: [
      [43.7, S(0.0, 1.35, 3.1), S(0.05, 0.95, 0.1), 42],
      [55.1, S(-0.2, 1.5, 4.4), S(0.1, 0.85, 0.1), 44],
    ],
    s3d: (t) => <ProductSet t={t} spin={t * 0.4} />,
    ui: () => (
      <>
        <Sizes />
        <Mom at={50.82} />
        <Pcs at={52.99} />
      </>
    ),
  },
  /* ENDING — starfish sleep, high-angle pull-out (callback to the hook) */
  {
    from: 55.1,
    to: SLEEP5_S + 1,
    set: 'night',
    spot: () => 0.55,
    keys: [
      [55.1, [0, 3.0, 0.35], [0, 0.6, -0.3], 42],
      [SLEEP5_S, [0.1, 4.6, 1.3], [0, 0.6, -0.1], 46],
    ],
    s3d: () => (
      <group position={[1.38, 0.56, -0.82]} rotation={[0, -0.45, 0]}>
        <Pack3D h={0.42} />
      </group>
    ),
    items: (t) => [lying({...HER, expr: 'happy', talk: t > 55.16 && t < 56.9, poses: [{t: 0, h: 'up'}]})],
    ui: () => (
      <>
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
  ['sfx2', 13.3, 0.3], // sweat drop
  ['sfx3', 17.03, 0.45], // 06:00
  ['sfx2', 28.0, 0.35], // map line
  ['sfx4', 32.1, 0.5], // reveal
  ['sfx3', 45.05, 0.4], // sizes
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
  const capY = t > 59.8 ? 1640 : shot.set === 'stage' && t > 43.7 && t < 55.1 ? 1400 : 1300;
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
