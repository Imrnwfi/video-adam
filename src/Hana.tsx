// Hana — Style 4 (oyster_crabb): Nenek's super-nose kampung story (Daniel hides Aina in a bedroom,
// a rambutan treehouse, an old car, a padi store… kantoi), then the Hana Femme feminine mousse half:
// pH explainer, pink podium + petals, the two bottles, ingredients, doctor note, real shop card and
// buyer reviews, beg kuning. Characters are our own rig (src/s3/Girl.tsx); only the user's SFX, sparingly.
import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Girl, HAND, HandKey} from './s3/Girl';
import {BeliBag, DownArrow} from './s3/art-mg';
import {F_SANS, INK, Pill, Pop3, Room, W3, useSec} from './s3/ui3';
import {Handle3} from './s3/ui3';
import {Enter, Scene4, Vignette} from './s3/cam';
import {Floaters, ThoughtBubbles} from './s3/broll';
import {Speech} from './s3/art-gosmell';
import {
  Bacteria,
  BigWord,
  Bilik,
  CarInside,
  CountUp,
  Door,
  Foam,
  HanaBottle,
  B_ASP,
  Ilus,
  IngChip,
  Motor,
  OldCar,
  Orchard,
  Petals,
  PhScale,
  PinkStage,
  Rinse,
  Shed,
  Shot,
  Soap,
  Speaker,
  Stor,
  StorDoor,
  TimeTag,
  Yard,
} from './s4/art-hana';
import captions from './captions-hana.json';
import boxes from './s4/live-boxes.json';

export const HANA_S = 156.4;
const words = captions as W3[];

/* ---------- Style 4 captions: 1–3 UPPERCASE words, centred, keyword yellow ---------- */
const KEY = new Set(
  'saga meow durian aina kotak telur kedap berdengkur speaker tersangkut motor tingkap rambutan pondok slipper pink hijau galah tuk kereta radio stor padi rahsia kembang-kempis kantoi miaw normal berasid beralkali bakteria hana femme mousse buih 200 ml period merah harian probiotik niacinamide ph luar doktor 22,900 4.9 beg kuning lidah buaya dandelion vitamin chamomile cranberry guni kipas lampu galah'.split(' '),
);
type Grp = {ws: W3[]; start: number; end: number};
const GROUPS: Grp[] = (() => {
  const out: Grp[] = [];
  let cur: W3[] = [];
  const flush = () => {
    if (cur.length) out.push({ws: cur, start: cur[0].start, end: cur[cur.length - 1].end});
    cur = [];
  };
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const len = cur.reduce((a, b) => a + b.text.length + 1, 0);
    if (cur.length >= 3 || (prev && w.start - prev.end > 0.3) || len + w.text.length > 17) flush();
    cur.push(w);
  });
  flush();
  return out;
})();
const Caption4: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let gi = -1;
  for (let i = 0; i < GROUPS.length; i++) if (GROUPS[i].start <= t) gi = i;
  if (gi < 0) return null;
  const g = GROUPS[gi];
  if (t > g.end + 0.6) return null;
  const s = interpolate((t - g.start) * fps, [0, 3, 6], [0.75, 1.08, 1], {extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: 1420, left: 40, right: 40, textAlign: 'center', transform: `scale(${s})`}}>
      {g.ws.map((w, i) => {
        const key = w.text.toLowerCase().replace(/[^a-z0-9,.-]/g, '');
        const on = t >= w.start;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              margin: '0 12px',
              fontFamily: F_SANS,
              fontWeight: 900,
              fontSize: 92,
              lineHeight: 1.05,
              color: KEY.has(key) ? '#FFD84A' : '#fff',
              opacity: on ? 1 : 0.0,
              WebkitTextStroke: `14px ${INK}`,
              paintOrder: 'stroke fill',
              textShadow: '0 7px 0 rgba(20,20,40,0.4)',
            }}
          >
            {w.text.toUpperCase()}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- helpers ---------- */
const G: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => <div style={{position: 'absolute', left: x, top: y}}>{children}</div>;
// place a character by its feet: x = left edge, ground = feet y
const Ch: React.FC<{x: number; w: number; ground?: number; children: React.ReactNode}> = ({x, w, ground = 1250, children}) => <div style={{position: 'absolute', left: x, top: ground - 2 * w}}>{children}</div>;
const Bg: React.FC<{a: string; b: string}> = ({a, b}) => <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, ${a} 0%, ${b} 100%)`}} />;

type S = {from: number; to: number; enter?: Enter};
const SC: Record<string, S> = {
  h1: {from: 0, to: 2.7, enter: 'iris'},
  h2: {from: 2.7, to: 5.12, enter: 'zoom'},
  h3: {from: 5.12, to: 8.02, enter: 'cut'},
  h4: {from: 8.02, to: 13.0, enter: 'flash'},
  h5: {from: 13.0, to: 16.48, enter: 'cut'},
  h6: {from: 16.48, to: 21.26, enter: 'whip'},
  h7: {from: 21.26, to: 24.68, enter: 'cut'},
  h8: {from: 24.68, to: 29.4, enter: 'zoom'},
  h9: {from: 29.4, to: 31.64, enter: 'cut'},
  h10: {from: 31.64, to: 33.2, enter: 'cut'},
  h11: {from: 33.2, to: 38.72, enter: 'whipL'},
  h12: {from: 38.72, to: 43.26, enter: 'flash'},
  h13: {from: 43.26, to: 46.7, enter: 'cut'},
  h14: {from: 46.7, to: 51.5, enter: 'whip'},
  h15: {from: 51.5, to: 53.2, enter: 'cut'},
  h16: {from: 53.2, to: 56.82, enter: 'zoom'},
  h17: {from: 56.82, to: 60.74, enter: 'cut'},
  h18: {from: 60.74, to: 63.8, enter: 'flash'},
  h19: {from: 63.8, to: 66.3, enter: 'cut'},
  h20: {from: 66.3, to: 71.74, enter: 'whip'},
  h21: {from: 71.74, to: 74.76, enter: 'cut'},
  h22: {from: 74.76, to: 79.1, enter: 'zoom'},
  h23: {from: 79.1, to: 83.2, enter: 'flash'},
  h24: {from: 83.2, to: 85.24, enter: 'zoom'},
  h25: {from: 85.24, to: 88.7, enter: 'cut'},
  h26: {from: 88.7, to: 90.02, enter: 'flash'},
  h27: {from: 90.02, to: 91.9, enter: 'cut'},
  h27b: {from: 91.9, to: 94.2, enter: 'cut'},
  h28: {from: 94.2, to: 96.82, enter: 'zoom'},
  h28b: {from: 96.82, to: 100.32, enter: 'cut'},
  h29: {from: 100.32, to: 105.58, enter: 'iris'},
  h30: {from: 105.58, to: 113.18, enter: 'cut'},
  h31: {from: 113.18, to: 117.12, enter: 'flash'},
  h32: {from: 117.12, to: 119.6, enter: 'zoom'},
  h33: {from: 119.6, to: 122.8, enter: 'cut'},
  h34: {from: 122.8, to: 127.42, enter: 'whip'},
  h35: {from: 127.42, to: 133.76, enter: 'whipL'},
  h36: {from: 133.76, to: 137.2, enter: 'zoom'},
  h37: {from: 137.2, to: 139.7, enter: 'cut'},
  h38: {from: 139.7, to: 145.28, enter: 'slide'},
  h39: {from: 145.28, to: 151.36, enter: 'flash'},
  h40: {from: 151.36, to: 154.26, enter: 'slide'},
  h41: {from: 154.26, to: HANA_S + 1, enter: 'zoom'},
};
const sc = (k: string) => SC[k];


/* ---------- story: the user's 3D scene images, each with its own camera move + VFX ---------- */
const ease = (x: number) => {
  const k = Math.min(1, Math.max(0, x));
  return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
};
type Shake = {at: number; dur?: number; amp?: number};
type Pulse = {at: number[]; dx?: number; dy?: number; rot?: number; dur?: number};
const BOX = boxes as unknown as Record<string, [number, number, number, number]>;
const bump = (d: number, dur: number) => (d < 0 || d > dur ? 0 : d < dur * 0.3 ? d / (dur * 0.3) : Math.pow(1 - (d - dur * 0.3) / (dur * 0.7), 2));
/** "living photo": inpainted background plate + cut-out character layer that breathes, sways,
 *  nods (head split at `head` = neck as fraction of the character box) and acts on cue (pulses). */
const Still: React.FC<{
  img: number;
  k: string;
  s?: [number, number];
  x?: [number, number];
  y?: [number, number];
  ox?: number;
  oy?: number;
  shake?: Shake[];
  glitch?: number;
  head?: number;
  talk?: boolean;
  walk?: boolean;
  pulse?: Pulse;
  move?: {x?: [number, number]; y?: [number, number]};
  sway?: number;
  beat?: boolean;
  still?: boolean;
}> = ({img, k, s = [1.04, 1.16], x = [0, 0], y = [0, 0], ox = 0.5, oy = 0.45, shake = [], glitch, head, talk, walk, pulse, move, sway = 1, beat, still}) => {
  const t = useSec();
  const {from, to} = SC[k];
  const p = ease((t - from) / (to - from));
  const n = String(img).padStart(2, '0');
  let sx = 0;
  let sy = 0;
  for (const sh of shake) {
    const d = t - sh.at;
    const dur = sh.dur ?? 0.35;
    if (d >= 0 && d < dur) {
      const a = (sh.amp ?? 16) * (1 - d / dur);
      sx += Math.sin(d * 95) * a;
      sy += Math.cos(d * 77) * a * 0.6;
    }
  }
  const g = glitch !== undefined && t >= glitch && Math.floor(t * 12) % 3 === 0;
  const tf = `translate(${x[0] + (x[1] - x[0]) * p + sx}px, ${y[0] + (y[1] - y[0]) * p + sy}px) scale(${s[0] + (s[1] - s[0]) * p})`;
  // character layer motion
  const [x0, y0, x1, y1] = BOX[n];
  const px = (x0 + x1) / 2;
  const py = y1;
  const ph = img * 1.7;
  const br = still ? 0 : Math.sin(t * 2.4 + ph);
  let cx = 0;
  let cy = 0;
  let rot = still ? 0 : Math.sin(t * 1.1 + ph) * 0.7 * sway;
  if (walk) {
    cy -= Math.abs(Math.sin(t * 5.5)) * 12;
    rot += Math.sin(t * 5.5) * 1.3;
  }
  if (move) {
    if (move.x) cx += move.x[0] + (move.x[1] - move.x[0]) * p;
    if (move.y) cy += move.y[0] + (move.y[1] - move.y[0]) * p;
  }
  if (pulse) {
    for (const at of pulse.at) {
      const b = bump(t - at, pulse.dur ?? 0.4);
      cx += (pulse.dx ?? 0) * b;
      cy += (pulse.dy ?? 0) * b;
      rot += (pulse.rot ?? 0) * b;
    }
  }
  let sc = 1 + 0.035 * p; // parallax: character grows a touch faster than the plate
  if (beat) sc *= 1 + Math.pow(Math.abs(Math.sin(t * 6)), 6) * 0.035;
  const ctf = `translate(${cx}px, ${cy}px) rotate(${rot}deg) scale(${sc * (1 - 0.004 * br)}, ${sc * (1 + 0.012 * br)})`;
  const cSrc = staticFile(`hana/live/c${n}.webp`);
  const IMG = {position: 'absolute' as const, left: 0, top: 0, width: 1080, height: 1920};
  let layer: React.ReactNode;
  if (head !== undefined) {
    const ny = y0 + head * (y1 - y0);
    const nod = talk ? Math.sin(t * 7.5) * 1.4 + Math.sin(t * 2.1) * 1.2 : Math.sin(t * 1.35 + ph) * 1.8;
    const nodY = talk ? Math.abs(Math.sin(t * 7.5)) * 3 : 0;
    const mBody = `linear-gradient(to bottom, transparent ${ny - 50}px, black ${ny + 30}px)`;
    const mHead = `linear-gradient(to bottom, black ${ny - 50}px, transparent ${ny + 30}px)`;
    layer = (
      <>
        <Img src={cSrc} style={{...IMG, WebkitMaskImage: mBody, maskImage: mBody}} />
        <Img src={cSrc} style={{...IMG, WebkitMaskImage: mHead, maskImage: mHead, transform: `translateY(${nodY}px) rotate(${nod}deg)`, transformOrigin: `${px}px ${ny}px`}} />
      </>
    );
  } else layer = <Img src={cSrc} style={IMG} />;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: tf, transformOrigin: `${ox * 100}% ${oy * 100}%`, filter: g ? 'hue-rotate(60deg) saturate(1.6)' : undefined}}>
        <Img src={staticFile(`hana/live/b${n}.jpg`)} style={IMG} />
        <div style={{...IMG, transform: ctf, transformOrigin: `${px}px ${py}px`}}>{layer}</div>
      </div>
      {g && <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0 3px, transparent 3px 7px)'}} />}
    </AbsoluteFill>
  );
};
/** floating particles: leaves / dust / fireflies */
const Motes: React.FC<{kind: 'leaf' | 'dust' | 'fly'; n?: number}> = ({kind, n = 14}) => {
  const t = useSec();
  return (
    <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
      {Array.from({length: n}, (_, i) => {
        const r = (q: number) => {
          const v = Math.sin(i * 127.1 + q * 311.7) * 43758.5453;
          return v - Math.floor(v);
        };
        if (kind === 'leaf') {
          const d = (t * (0.05 + r(1) * 0.05) + r(2)) % 1;
          return <ellipse key={i} cx={r(3) * 1080 + Math.sin(t * 1.5 + i) * 70} cy={-40 + d * 2000} rx={14} ry={7} fill={i % 3 ? '#6FA83A' : '#C9A040'} opacity={0.8} transform={`rotate(${t * 120 + i * 40} ${r(3) * 1080 + Math.sin(t * 1.5 + i) * 70} ${-40 + d * 2000})`} />;
        }
        if (kind === 'fly') return <circle key={i} cx={r(1) * 1080 + Math.sin(t * 0.7 + i) * 50} cy={300 + r(2) * 1200 + Math.cos(t * 0.6 + i) * 40} r={6} fill="#FFF3A0" opacity={0.3 + 0.7 * Math.abs(Math.sin(t * 2 + i))} />;
        return <circle key={i} cx={r(1) * 1080 + Math.sin(t * 0.3 + i) * 40} cy={(r(2) * 1920 - t * 12 * (0.5 + r(4))) % 1920 + (r(2) * 1920 - t * 12 < 0 ? 1920 : 0)} r={2 + r(3) * 4} fill="#FFE9C0" opacity={0.25 + 0.4 * Math.abs(Math.sin(t + i))} />;
      })}
    </svg>
  );
};
const Notes: React.FC<{t0: number; x: number; y: number}> = ({t0, x, y}) => {
  const t = useSec();
  if (t < t0) return null;
  return (
    <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0}}>
      {[0, 1, 2, 3].map((i) => {
        const d = ((t - t0) * 0.7 + i / 4) % 1;
        return (
          <g key={i} transform={`translate(${x + Math.sin(i * 2 + d * 6) * 80} ${y - d * 420}) scale(1.3)`} opacity={Math.sin(d * Math.PI)}>
            <path d="M0 0 L0 -50 L30 -60 L30 -10" fill="none" stroke="#FFD84A" strokeWidth={7} />
            <circle cx={-8} cy={0} r={11} fill="#FFD84A" />
            <circle cx={22} cy={-10} r={11} fill="#FFD84A" />
          </g>
        );
      })}
    </svg>
  );
};
const Twinkle: React.FC<{x: number; y: number; w: number; h: number; n?: number}> = ({x, y, w, h, n = 18}) => {
  const f = useCurrentFrame();
  return (
    <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0}}>
      {Array.from({length: n}, (_, i) => {
        const r = (q: number) => {
          const v = Math.sin(i * 127.1 + q * 311.7) * 43758.5453;
          return v - Math.floor(v);
        };
        return <circle key={i} cx={x + r(1) * w} cy={y + r(2) * h} r={5 + r(3) * 6} fill="#FFE9A0" opacity={0.25 + 0.75 * Math.abs(Math.sin(f * 0.12 + i))} />;
      })}
    </svg>
  );
};
const Beam: React.FC<{x: number; y: number}> = ({x, y}) => {
  const t = useSec();
  const a = -150 + Math.sin(t * 2.2) * 14;
  return (
    <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, mixBlendMode: 'screen'}}>
      <g transform={`translate(${x} ${y}) rotate(${a})`}>
        <path d="M0 0 L900 -170 L900 170 Z" fill="rgba(255,240,170,0.28)" />
      </g>
    </svg>
  );
};

const H1 = () => (
  <Scene4 {...sc('h1')} cam="none">
    <Still img={11} k="h1" s={[1.0, 1.12]} oy={0.4} walk head={0.24} />
    <Motes kind="leaf" n={8} />
    <Pop3 at={0.1} x={70} y={300}>
      <Pill text="NENEK" color="navy" size={58} />
    </Pop3>
    <Pop3 at={1.68} x={640} y={300}>
      <Pill text="7 HARI" color="red" size={52} />
    </Pop3>
  </Scene4>
);
const H2 = () => (
  <Scene4 {...sc('h2')} cam="none" punch={[3.46]}>
    <Still img={5} k="h2" s={[1.18, 1.04]} oy={0.3} head={0.42} talk pulse={{at: [3.46], dy: -16, rot: -1.5}} />
    <Floaters kind="sparkle" x={760} y={420} n={8} />
    <Pop3 at={3.46} x={230} y={1140}>
      <Pill text="HIDUNG PALING TAJAM" color="navy" size={48} />
    </Pop3>
  </Scene4>
);
const H3 = () => (
  <Scene4 {...sc('h3')} cam="none">
    <Still img={6} k="h3" s={[1.02, 1.3]} ox={0.85} oy={0.2} head={0.4} pulse={{at: [5.6, 6.4, 7.2], dy: -8, rot: 1.2, dur: 0.5}} />
    <Motes kind="leaf" n={8} />
    <Pop3 at={6.74} x={80} y={260}>
      <Pill text="HUJUNG KEBUN" color="green" size={50} />
    </Pop3>
  </Scene4>
);
const H4 = () => (
  <Scene4 {...sc('h4')} cam="none" punch={[10.48]}>
    <Still img={23} k="h4" s={[1.22, 1.04]} oy={0.4} shake={[{at: 8.1, amp: 10}]} pulse={{at: [8.1, 11.6], dy: -18}} />
    <TimeTag text="MALAM" />
    <Pop3 at={10.08} x={90} y={420}>
      <Pill text="DANIAL" color="navy" size={50} />
    </Pop3>
    <Pop3 at={10.48} x={680} y={420}>
      <Pill text="AINA" color="red" size={56} />
    </Pop3>
  </Scene4>
);
const H5 = () => (
  <Scene4 {...sc('h5')} cam="none" punch={[15.46]}>
    <Still img={13} k="h5" s={[1.14, 1.14]} x={[40, -40]} pulse={{at: [13.4, 14.1, 14.8, 15.5, 16.1], dx: 16, dy: -6, rot: 1.2, dur: 0.45}} />
    <Pop3 at={15.46} x={560} y={300}>
      <Pill text="KEDAP BUNYI" color="green" size={48} />
    </Pop3>
  </Scene4>
);
const H6 = () => (
  <Scene4 {...sc('h6')} cam="none">
    <Still img={21} k="h6" s={[1.04, 1.2]} oy={0.35} head={0.34} />
    <TimeTag text="BILIK NENEK" />
    <ThoughtBubbles items={[{at: 18.92, text: 'Mana dengkur dia?', x: 260, y: 1120, pop: 999}]} />
    <Pop3 at={20.1} x={600} y={300}>
      <Pill text="SENYAP?!" color="red" size={56} />
    </Pop3>
  </Scene4>
);
const H7 = () => (
  <Scene4 {...sc('h7')} cam="none" punch={[22.74]}>
    <Still img={4} k="h7" s={[1.02, 1.22]} ox={0.8} oy={0.4} pulse={{at: [21.9, 22.6], dx: 10, dy: 4}} />
    <Pop3 at={22.74} x={120} y={330}>
      <Pill text="ZZZ… GROOOK" color="navy" size={50} />
    </Pop3>
  </Scene4>
);
const H8 = () => (
  <Scene4 {...sc('h8')} cam="none" punch={[26.14]}>
    <Still img={9} k="h8" s={[1.04, 1.25]} ox={0.4} oy={0.45} glitch={26.14} beat shake={[{at: 26.14, dur: 0.6, amp: 18}, {at: 27.98, dur: 1.2, amp: 12}]} />
    <TimeTag text="TENGAH MALAM" />
    <BigWord at={27.98} text="KHHH… KHHH…" color="#FF8F6B" y={300} size={120} />
  </Scene4>
);
const H9 = () => (
  <Scene4 {...sc('h9')} cam="none">
    <Still img={9} k="h9" s={[1.5, 1.6]} ox={0.35} oy={0.48} glitch={29.4} beat shake={[{at: 29.5, dur: 2.2, amp: 8}]} />
    <BigWord at={29.82} text="PUT… PUT… PUT…" color="#fff" y={330} size={110} rot={-4} />
  </Scene4>
);
const H10 = () => (
  <Scene4 {...sc('h10')} cam="none" punch={[31.7, 32.04]}>
    <Still img={18} k="h10" s={[1.06, 1.2]} ox={0.6} oy={0.5} shake={[{at: 31.7}, {at: 32.04}, {at: 32.44}]} pulse={{at: [31.62, 31.96, 32.36], dx: 26, dy: -8, rot: 1.5, dur: 0.3}} />
    <BigWord at={31.7} text="TOK! TOK!" y={300} size={150} />
  </Scene4>
);
const H11 = () => (
  <Scene4 {...sc('h11')} cam="none">
    <Still img={7} k="h11" s={[1.2, 1.2]} y={[-120, 140]} ox={0.6} oy={0.4} move={{y: [-20, 25]}} sway={2} />
    <Motes kind="fly" n={10} />
    <Pop3 at={37.36} x={110} y={1160}>
      <Pill text="PONDOK ATAS POKOK" color="green" size={46} />
    </Pop3>
  </Scene4>
);
const H12 = () => (
  <Scene4 {...sc('h12')} cam="none" punch={[41.26]}>
    <Still img={3} k="h12" s={[1.04, 1.45]} ox={0.78} oy={0.17} pulse={{at: [40.86], dy: -22, dur: 0.5}} />
    <Motes kind="leaf" n={8} />
    <TimeTag text="PAGI" />
    <Pop3 at={41.26} x={120} y={1160}>
      <Pill text="SELIPAR PINK?!" color="red" size={54} />
    </Pop3>
  </Scene4>
);
const H13 = () => (
  <Scene4 {...sc('h13')} cam="none">
    <Still img={10} k="h13" s={[1.25, 1.06]} ox={0.4} oy={0.35} pulse={{at: [43.6, 44.2, 44.8, 45.4, 46.0], dy: -16, dx: 6, dur: 0.5}} />
    <Motes kind="leaf" n={8} />
    <Pop3 at={44.42} x={600} y={1100}>
      <Pill text="CAT HIJAU" color="green" size={52} />
    </Pop3>
    <Pop3 at={45.52} x={120} y={260}>
      <Pill text="PELEPAH KELAPA" color="navy" size={46} />
    </Pop3>
  </Scene4>
);
const H14 = () => (
  <Scene4 {...sc('h14')} cam="none" punch={[50.3, 51.0]}>
    <Still img={14} k="h14" s={[1.04, 1.22]} ox={0.6} oy={0.25} shake={[{at: 50.3, amp: 20}, {at: 51.0, amp: 22}]} pulse={{at: [47.8, 48.6, 49.4, 50.2, 50.9], dx: 12, dy: -26, rot: 2, dur: 0.45}} />
    <Motes kind="leaf" n={8} />
    <TimeTag text="PETANG" />
    <BigWord at={51.0} text="TUK!" y={560} size={180} />
  </Scene4>
);
const H15 = () => (
  <Scene4 {...sc('h15')} cam="none">
    <Still img={16} k="h15" s={[1.2, 1.08]} y={[-160, 80]} oy={0.5} move={{y: [-30, 40]}} pulse={{at: [51.7, 52.3, 52.9], dy: 14, dur: 0.4}} />
  </Scene4>
);
const H16 = () => (
  <Scene4 {...sc('h16')} cam="none">
    <Still img={15} k="h16" s={[1.25, 1.05]} ox={0.3} oy={0.5} pulse={{at: [54.0, 55.0, 56.0], dx: -18, dy: -4, rot: -1.5, dur: 0.6}} />
    <Motes kind="dust" />
    <Pop3 at={55.22} x={150} y={300}>
      <Pill text="SAGA ARWAH ATUK" color="navy" size={50} />
    </Pop3>
  </Scene4>
);
const H17 = () => (
  <Scene4 {...sc('h17')} cam="none">
    <Still img={15} k="h17" s={[1.35, 1.5]} x={[120, -40]} ox={0.25} oy={0.45} pulse={{at: [57.3, 58.3, 59.3], dx: -18, rot: -1.5, dur: 0.6}} />
    <Motes kind="dust" />
    <Pop3 at={58.46} x={560} y={1100}>
      <Pill text="TILAM" color="green" size={54} />
    </Pop3>
    <Pop3 at={59.42} x={90} y={300}>
      <Pill text="SURAT KHABAR" color="white" size={50} />
    </Pop3>
  </Scene4>
);
const H18 = () => (
  <Scene4 {...sc('h18')} cam="none" punch={[61.84]}>
    <Still img={1} k="h18" s={[1.04, 1.2]} ox={0.75} oy={0.8} shake={[{at: 61.84, amp: 14}]} sway={0.4} pulse={{at: [61.9], dy: -14}} />
    <Notes t0={61.84} x={800} y={1450} />
    <TimeTag text="MALAM" />
    <Pop3 at={62.38} x={110} y={320}>
      <Pill text="RADIO HIDUP SENDIRI?!" color="red" size={46} />
    </Pop3>
  </Scene4>
);
const H19 = () => (
  <Scene4 {...sc('h19')} cam="none">
    <Still img={2} k="h19" s={[1.2, 1.04]} ox={0.75} oy={0.25} sway={2.5} />
    <Motes kind="fly" n={10} />
    <Beam x={530} y={430} />
    <Pop3 at={64.52} x={90} y={1180}>
      <Pill text="LAMPU PICIT" color="navy" size={50} />
    </Pop3>
  </Scene4>
);
const H20 = () => (
  <Scene4 {...sc('h20')} cam="none">
    <Still img={24} k="h20" s={[1.04, 1.2]} oy={0.55} still />
    <Motes kind="dust" n={22} />
    <Pop3 at={67.96} x={320} y={300}>
      <Pill text="STOR PADI" color="green" size={56} />
    </Pop3>
    <Pop3 at={69.84} x={640} y={860}>
      <Pill text="GUNI" color="white" size={46} />
    </Pop3>
    <Pop3 at={70.84} x={360} y={1180}>
      <Pill text="ALAS TIKAR" color="white" size={46} />
    </Pop3>
  </Scene4>
);
const H21 = () => (
  <Scene4 {...sc('h21')} cam="none">
    <Still img={24} k="h21" s={[1.45, 1.6]} x={[60, -60]} ox={0.5} oy={0.42} still />
    <Motes kind="dust" n={22} />
    <Twinkle x={420} y={360} w={240} h={260} />
    <Pop3 at={72.06} x={80} y={1140}>
      <Pill text="KIPAS BATERI" color="navy" size={46} />
    </Pop3>
    <Pop3 at={72.86} x={520} y={260}>
      <Pill text="LAMPU KELIP" color="red" size={46} />
    </Pop3>
  </Scene4>
);
const H22 = () => (
  <Scene4 {...sc('h22')} cam="none" punch={[77.52]}>
    <Still img={19} k="h22" s={[1.2, 1.04]} ox={0.35} oy={0.5} pulse={{at: [75.4, 76.2, 77.0, 77.8], dx: -20, dy: 4, rot: -1.5, dur: 0.6}} />
    <Pop3 at={77.52} x={280} y={300}>
      <Pill text="BILIK RAHSIA" color="red" size={58} />
    </Pop3>
  </Scene4>
);
const H23 = () => (
  <Scene4 {...sc('h23')} cam="none">
    <Still img={17} k="h23" s={[1.02, 1.14]} x={[-40, 20]} oy={0.35} walk={useSec() < 81.8} head={0.36} move={{x: [-60, 0]}} />
    <Motes kind="leaf" n={6} />
    <TimeTag text="PAGI ESOK" />
  </Scene4>
);
const H24 = () => (
  <Scene4 {...sc('h24')} cam="none">
    <Still img={17} k="h24" s={[1.7, 2.1]} ox={0.4} oy={0.27} shake={[{at: 83.7, amp: 6, dur: 0.3}, {at: 84.3, amp: 6, dur: 0.3}]} head={0.36} pulse={{at: [83.5, 83.9, 84.3, 84.7], dy: -8, rot: 1.5, dur: 0.3}} />
    <Pop3 at={83.7} x={330} y={1160}>
      <Pill text="SNIFF… SNIFF…" color="green" size={52} />
    </Pop3>
  </Scene4>
);
const H25 = () => (
  <Scene4 {...sc('h25')} cam="none">
    <Still img={22} k="h25" s={[1.06, 1.22]} ox={0.7} oy={0.5} shake={[{at: 85.94, amp: 10}, {at: 86.42, amp: 10}, {at: 86.9, amp: 10}, {at: 87.9, amp: 18}]} pulse={{at: [85.6, 86.1, 86.6, 87.1, 87.8], dx: 22, dy: -6, rot: 1.5, dur: 0.4}} />
  </Scene4>
);
const H26 = () => (
  <Scene4 {...sc('h26')} cam="none" punch={[88.7]}>
    <Still img={8} k="h26" s={[1.15, 1.25]} oy={0.3} shake={[{at: 88.7, amp: 24}]} pulse={{at: [88.7], dy: -24, dur: 0.5}} />
    <BigWord at={88.75} text="KANTOI!" color="#FF5446" y={1060} size={190} />
  </Scene4>
);
const H27 = () => (
  <Scene4 {...sc('h27')} cam="none">
    <Still img={20} k="h27" s={[1.04, 1.14]} oy={0.35} head={0.36} talk pulse={{at: [90.6, 91.2], dx: 8, rot: 1, dur: 0.5}} />
    <Pop3 at={90.38} x={420} y={260}>
      <Speech text="Ingat durian gugur?" w={560} size={44} />
    </Pop3>
  </Scene4>
);
const H27b = () => (
  <Scene4 {...sc('h27b')} cam="none">
    <Still img={12} k="h27b" s={[1.12, 1.02]} oy={0.35} head={0.33} talk pulse={{at: [92.3, 93.2], dy: -10, dur: 0.5}} />
    <Pop3 at={92.28} x={300} y={240}>
      <Speech text="Macam mana Nenek tahu?" tail="R" w={640} size={46} />
    </Pop3>
  </Scene4>
);
const H28 = () => (
  <Scene4 {...sc('h28')} cam="none">
    <Still img={6} k="h28" s={[1.3, 1.1]} ox={0.4} oy={0.3} head={0.4} talk />
    <Motes kind="leaf" n={6} />
    <Pop3 at={94.8} x={110} y={1170}>
      <Pill text="HUJUNG KEBUN ✓" color="green" size={48} />
    </Pop3>
  </Scene4>
);
const H28b = () => (
  <Scene4 {...sc('h28b')} cam="none" punch={[97.16]}>
    <Still img={5} k="h28b" s={[1.04, 1.2]} ox={0.35} oy={0.3} head={0.42} talk pulse={{at: [97.2, 98.6], dy: -12, rot: -1.5, dur: 0.5}} />
    <Pop3 at={98.56} x={150} y={1170}>
      <Pill text="DARI DAPUR LAGI" color="red" size={52} />
    </Pop3>
  </Scene4>
);

/* ---------- info ---------- */
const H29 = () => (
  <Scene4 {...sc('h29')} cam="in" amt={0.6}>
    <Bg a="#FFFFFF" b="#FBE3EA" />
    <Pop3 at={101.52} x={340} y={260}>
      <Pill text="NORMAL ✓" color="green" size={64} />
    </Pop3>
    <G x={70} y={640}>
      <PhScale t0={104.0} to={4.3} label="SEDIKIT BERASID" />
    </G>
    <Pop3 at={102.74} x={330} y={460}>
      <Pill text="KAWASAN INTIM" color="navy" size={46} />
    </Pop3>
    <Ilus y={1000} />
  </Scene4>
);

const H30 = () => (
  <Scene4 {...sc('h30')} cam="in" amt={0.6}>
    <Bg a="#FFFFFF" b="#E3EEF8" />
    <Pop3 at={106.3} x={340} y={200}>
      <Soap size={400} />
    </Pop3>
    <Pop3 at={107.46} x={680} y={250}>
      <Pill text="ALKALI" color="navy" size={46} />
    </Pop3>
    <G x={70} y={600}>
      <PhScale t0={107.6} from={4.3} to={9.5} label={useSec() > 109.6 ? 'TERGANGGU' : undefined} labelColor="#E8463A" />
    </G>
    <Bacteria t0={110.52} x={540} y={1060} r={220} />
    <Ilus y={1340} />
  </Scene4>
);

/* ---------- product ---------- */
const BH = 760;
const TwoBottles: React.FC<{from: number; h?: number; y?: number}> = ({from, h = BH, y = 1160}) => {
  const w = h * B_ASP;
  return (
    <>
      <G x={540 - w - 20} y={y - h}>
        <HanaBottle which="hijau" h={h} from={from} tilt={-4} />
      </G>
      <G x={560} y={y - h}>
        <HanaBottle which="merah" h={h} from={from + 0.2} tilt={4} />
      </G>
    </>
  );
};

const H31 = () => (
  <Scene4 {...sc('h31')} cam="in" amt={0.7} punch={[115.54]}>
    <PinkStage />
    {useSec() >= 115.4 && <TwoBottles from={115.4} />}
    <Pop3 at={114.3} x={300} y={230} until={115.4}>
      <Pill text="LEBIH LEMBUT" color="white" size={60} />
    </Pop3>
    <Pop3 at={115.78} x={250} y={200}>
      <Pill text="HANA FEMME" color="red" size={66} />
    </Pop3>
  </Scene4>
);

const H32 = () => (
  <Scene4 {...sc('h32')} cam="in" amt={1.2} oy={0.3}>
    <PinkStage podium={false} />
    <G x={540 - (1150 * B_ASP) / 2} y={260}>
      <HanaBottle which="merah" h={1150} from={-99} />
    </G>
    <G x={250} y={130}>
      <Foam t0={117.6} size={340} />
    </G>
    <Pop3 at={117.52} x={600} y={420}>
      <Pill text="TEKAN SEKALI" color="navy" size={46} />
    </Pop3>
    <Pop3 at={118.68} x={620} y={540}>
      <Pill text="BUIH LEMBUT" color="green" size={46} />
    </Pop3>
  </Scene4>
);

const H33 = () => (
  <Scene4 {...sc('h33')} cam="out" amt={0.8}>
    <PinkStage />
    <TwoBottles from={-99} />
    <Pop3 at={119.96} x={340} y={230}>
      <Pill text="2 BOTOL" color="red" size={64} />
    </Pop3>
    {[160, 640].map((x, i) => (
      <Pop3 key={x} at={121.4 + i * 0.2} x={x} y={1200}>
        <Pill text="200ML" color="white" size={58} />
      </Pop3>
    ))}
  </Scene4>
);

const H34 = () => (
  <Scene4 {...sc('h34')} cam="in" amt={0.6}>
    <Bg a="#F4FBE6" b="#9ED36A" />
    <Petals n={14} />
    <G x={30} y={300}>
      <HanaBottle which="hijau" h={1020} from={122.8} tilt={-5} />
    </G>
    <Pop3 at={123.98} x={420} y={240}>
      <Pill text="MASA PERIOD" color="green" size={52} />
    </Pop3>
    <Pop3 at={124.84} x={400} y={520}>
      <IngChip k="aloe" text="Lidah buaya" />
    </Pop3>
    <Pop3 at={125.82} x={420} y={700}>
      <IngChip k="dandelion" text="Dandelion" />
    </Pop3>
    <Pop3 at={126.52} x={440} y={880}>
      <IngChip k="vitE" text="Vitamin E" />
    </Pop3>
  </Scene4>
);

const H35 = () => (
  <Scene4 {...sc('h35')} cam="in" amt={0.6}>
    <Bg a="#FFF0F4" b="#F49AB4" />
    <Petals n={14} />
    <G x={1080 - 1020 * B_ASP - 30} y={300}>
      <HanaBottle which="merah" h={1020} from={127.42} tilt={5} />
    </G>
    <Pop3 at={128.66} x={60} y={240}>
      <Pill text="HARIAN" color="red" size={56} />
    </Pop3>
    <Pop3 at={129.76} x={40} y={460}>
      <IngChip k="probiotik" text="Probiotik" />
    </Pop3>
    <Pop3 at={130.8} x={40} y={630}>
      <IngChip k="niacin" text="Niacinamide" />
    </Pop3>
    <Pop3 at={131.82} x={40} y={800}>
      <IngChip k="chamomile" text="Chamomile" />
    </Pop3>
    <Pop3 at={132.64} x={40} y={970}>
      <IngChip k="cranberry" text="Cranberry" />
    </Pop3>
  </Scene4>
);

const H36 = () => (
  <Scene4 {...sc('h36')} cam="in" amt={0.6}>
    <PinkStage podium={false} />
    <G x={540 - 560 * B_ASP - 10} y={200}>
      <HanaBottle which="hijau" h={560} from={-99} />
    </G>
    <G x={550} y={200}>
      <HanaBottle which="merah" h={560} from={-99} />
    </G>
    <div style={{position: 'absolute', left: 40, top: 820, width: 1000, background: 'rgba(255,255,255,0.85)', borderRadius: 40, border: `6px solid ${INK}`, padding: '70px 0 10px 30px'}}>
      <PhScale t0={135.44} from={9.5} to={5} w={940} label="BANTU IMBANGI pH" />
    </div>
    <Pop3 at={134.06} x={60} y={760}>
      <Pill text="*IKUT LABEL" color="white" size={34} />
    </Pop3>
  </Scene4>
);

const H37 = () => (
  <Scene4 {...sc('h37')} cam="in" amt={0.7}>
    <Bg a="#F2FAFF" b="#A8D8F4" />
    <G x={330} y={420}>
      <Rinse size={420} />
    </G>
    <Pop3 at={137.98} x={240} y={240}>
      <Pill text="LUARAN SAHAJA" color="navy" size={58} />
    </Pop3>
    <Pop3 at={139.26} x={380} y={1000}>
      <Pill text="BILAS ✓" color="green" size={58} />
    </Pop3>
  </Scene4>
);

const H38 = () => (
  <Scene4 {...sc('h38')} cam="in" amt={0.6}>
    <Room kind="clinic" />
    <Ch x={600} w={330}>
      <Girl w={330} outfit="doctor" expr={useSec() > 144.18 ? 'happy' : 'neutral'} talk={useSec() > 144.1} look={-1} hands={[{t: 0, L: HAND.downL, R: HAND.downR}, {t: 144.18, R: HAND.upR}]} />
    </Ch>
    <Pop3 at={141.0} x={50} y={330}>
      <Pill text="BAU LAIN" color="red" size={48} />
    </Pop3>
    <Pop3 at={142.22} x={50} y={470}>
      <Pill text="KEPUTIHAN PELIK" color="red" size={48} />
    </Pop3>
    <Pop3 at={143.3} x={50} y={610}>
      <Pill text="GATAL" color="red" size={48} />
    </Pop3>
    <Pop3 at={144.48} x={80} y={800}>
      <Pill text="JUMPA DOKTOR" color="green" size={56} />
    </Pop3>
  </Scene4>
);

const H39 = () => (
  <Scene4 {...sc('h39')} cam="in" amt={0.5}>
    <PinkStage podium={false} />
    <Pop3 at={145.4} x={30} y={300}>
      <Shot
        file="hana/shot1.jpg"
        srcH={192}
        hl={[
          {x: 278, y: 140, w: 180, at: 146.4},
          {x: 40, y: 140, w: 112, at: 149.4},
        ]}
      />
    </Pop3>
    <div style={{position: 'absolute', top: 620, left: 0, right: 0, textAlign: 'center'}}>{useSec() > 146.3 && <CountUp t0={146.36} to={22900} size={170} />}</div>
    <Pop3 at={148.12} x={340} y={840}>
      <Pill text="TERJUAL" color="red" size={60} />
    </Pop3>
    <Pop3 at={149.6} x={300} y={1020}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, background: '#fff', border: `6px solid ${INK}`, borderRadius: 999, padding: '10px 40px'}}>
        <svg width={80} height={80} viewBox="-50 -50 100 100">
          <path d="M0 -46 L13 -14 L46 -14 L19 6 L29 40 L0 20 L-29 40 L-19 6 L-46 -14 L-13 -14 Z" fill="#FFC21A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </svg>
        <span style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 80, color: INK}}>4.9</span>
      </div>
    </Pop3>
  </Scene4>
);

const REV: {file: string; h: number; hl: {x: number; y: number; w: number}[]}[] = [
  {file: 'hana/shot2.jpg', h: 354, hl: [{x: 668, y: 146, w: 300}, {x: 44, y: 197, w: 360}]},
  {file: 'hana/shot3.jpg', h: 345, hl: [{x: 838, y: 155, w: 150}, {x: 44, y: 205, w: 110}, {x: 380, y: 256, w: 220}]},
  {file: 'hana/shot4.jpg', h: 293, hl: [{x: 44, y: 162, w: 260}, {x: 500, y: 162, w: 300}]},
];
const H40 = () => {
  const ys = [180, 540, 890];
  const at = [151.4, 152.3, 153.2];
  return (
    <Scene4 {...sc('h40')} cam="none" amt={0}>
      <PinkStage podium={false} />
      {REV.map((r, i) => (
        <Pop3 key={i} at={at[i]} x={50} y={ys[i]}>
          <Shot file={r.file} srcH={r.h} w={920} badge={`${i + 1}/3`} hl={r.hl.map((b) => ({...b, at: at[i] + 0.3}))} />
        </Pop3>
      ))}
    </Scene4>
  );
};

const H41 = () => (
  <Scene4 {...sc('h41')} cam="in" amt={0.5} punch={[155.16]}>
    <PinkStage />
    <TwoBottles from={154.26} h={680} />
    <Pop3 at={154.4} x={290} y={220}>
      <Pill text="NAK CUBA?" color="red" size={66} />
    </Pop3>
    <Pop3 at={155.16} x={680} y={760}>
      <BeliBag size={320} />
    </Pop3>
    <Pop3 at={155.5} x={770} y={1100}>
      <DownArrow />
    </Pop3>
  </Scene4>
);

/* ---------- SFX: only the user's uploaded sounds, sparingly ---------- */
// sfx3 = pop/click, sfx1 = short whoosh, sfx2 = impact hit, sfx4 = big swoosh
const SFX: [string, number, number?][] = [
  ['sfx3', 13.6, 0.6], // egg cartons go up
  ['sfx2', 31.7, 0.55], // nenek knocks
  ['sfx3', 41.26, 0.6], // pink slipper
  ['sfx2', 51.0, 0.55], // TUK!
  ['sfx3', 61.84, 0.6], // radio turns on
  ['sfx2', 88.7, 0.6], // KANTOI!
  ['sfx4', 115.4, 0.6], // product reveal
  ['sfx3', 117.6, 0.6], // foam
  ['sfx3', 146.36, 0.6], // 22,900 sold
  ['sfx3', 155.16, 0.8], // beg kuning
];

export const HanaVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const scenes = [H1, H2, H3, H4, H5, H6, H7, H8, H9, H10, H11, H12, H13, H14, H15, H16, H17, H18, H19, H20, H21, H22, H23, H24, H25, H26, H27, H27b, H28, H28b, H29, H30, H31, H32, H33, H34, H35, H36, H37, H38, H39, H40, H41];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {scenes.map((C, i) => (
        <C key={i} />
      ))}
      <Vignette k={0.3} />
      <Caption4 />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('hana/voice.mp3')} />
      {SFX.map(([f, s, v], i) => (
        <Sequence key={`s${i}`} from={Math.round(s * 30)} durationInFrames={110}>
          <Audio src={staticFile(`hana/${f}.mp3`)} volume={v ?? 0.6} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
