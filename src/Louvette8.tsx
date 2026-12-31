// Louvette8 — Style 8 (Golden Listicle Hybrid), 3-item version: "3 Sebab Bulu Mata Gugur" with Hawa (our own
// 2D cel-shaded character), diamond progress bar 1–3, golden-hour grade, macro 2D eye/lash inserts, real bottle photo
// of Dear Louvette Advanced Growth Lash & Brow Enhancer. Claims only from the user's script / label. No sold counts,
// ratings or reviews (none given).
import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Hawa, HawaProps} from './g8/Hawa';
import {BathWall, BedTop, MirrorGlass, SinkFront} from './g8/setsH';
import {Badge8, Caption8, Diamonds, Finish, FogCtx, GOLD, CREAM, BURG, Layer, Micro, Motes, Pop8, Shot8, Title8} from './g8/ui8';
import {LivingFront, LivingRoom, NightRoom, Rays} from './g8/sets8';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';
import captions from './captions-louvette8.json';

export const LOUVETTE8_S = 42.6;
type Word = {text: string; start: number; end: number; line: number};
const words = captions as Word[];
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (k: number) => k * k * (3 - 2 * k);
const wt = (line: number, prefix: string) => words.find((w) => w.line === line && w.text.toLowerCase().replace(/[^a-z0-9%]/g, '').startsWith(prefix.toLowerCase()))?.start ?? 0;
const ls = (line: number) => words.find((w) => w.line === line)!.start;
const BOT = 'louvette8/bottle.png';
const INK = '#2A1A12';

const L = {
  hook: 0,
  hawa: wt(0, 'ni') - 0.1,
  h1: ls(1),
  h1b: wt(1, 'sampai') - 0.05,
  h2: ls(2),
  h2b: wt(2, 'bukan') - 0.1,
  h3: ls(3),
  hero: wt(3, 'dalam') - 0.1,
  ing: wt(3, 'termasuk') - 0.1,
  night: ls(4),
  steps: wt(4, 'cuci') - 0.1,
  cta: ls(5),
};

/* ---------- 2D helpers ---------- */
type Cam2 = {s: number; x: number; y: number; r: number};
const cam2 = (t: number, a: number, b: number, from: Partial<Cam2>, to: Partial<Cam2>): Cam2 => {
  const k = ease(lin(t, a, b));
  const g = (key: keyof Cam2, d: number) => (from[key] ?? d) + ((to[key] ?? d) - (from[key] ?? d)) * k;
  return {s: g('s', 1), x: g('x', 0), y: g('y', 0), r: g('r', 0)};
};
const H: React.FC<Partial<HawaProps> & {x?: number; y?: number; w?: number; flip?: boolean}> = ({x = 40, y = 520, w = 1000, flip, ...p}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: flip ? 'scaleX(-1)' : undefined, filter: 'drop-shadow(16px 12px 14px rgba(60,25,5,0.35))'}}>
    <Hawa w={w} {...p} />
  </div>
);
const Chips: React.FC<{items: [number, string, string][]; y: number; size?: number}> = ({items, y, size = 46}) => (
  <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap', padding: '0 40px'}}>
    {items.map(([at, txt, c]) => (
      <Pop8 key={txt} at={at}>
        <div style={{background: c, color: CREAM, fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: size, padding: '8px 22px', borderRadius: 14, border: `4px solid ${GOLD}`, boxShadow: '0 8px 14px rgba(0,0,0,0.4)', whiteSpace: 'nowrap'}}>{txt}</div>
      </Pop8>
    ))}
  </div>
);
const Flash: React.FC<{t: number; at: number; dur?: number; color?: string}> = ({t, at, dur = 0.3, color = '#FFFFFF'}) => {
  const u = (t - at) / dur;
  if (u < 0 || u > 1) return null;
  return <AbsoluteFill style={{background: color, opacity: 1 - u}} />;
};
const BigX: React.FC<{at: number; t: number; size?: number}> = ({at, t, size = 260}) => {
  const k = ease(lin(t, at, at + 0.35));
  if (k <= 0) return null;
  const L2 = size * 0.8 * k;
  return (
    <svg width={size} height={size} viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`} style={{overflow: 'visible', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.45))'}}>
      <circle r={size * 0.46} fill="none" stroke="#D8343E" strokeWidth={22} strokeDasharray={`${Math.PI * size * 0.92 * k} 9999`} />
      <line x1={-L2 / 2} y1={-L2 / 2} x2={L2 / 2} y2={L2 / 2} stroke="#D8343E" strokeWidth={24} strokeLinecap="round" />
    </svg>
  );
};
const Bottle: React.FC<{h: number; rot?: number; glow?: number}> = ({h, rot = 0, glow = 0}) => (
  <Img src={staticFile(BOT)} style={{height: h, transform: `rotate(${rot}deg)`, filter: `drop-shadow(14px 18px 16px rgba(60,25,5,0.45)) drop-shadow(0 0 ${40 * glow}px rgba(255,214,120,${0.9 * glow}))`}} />
);
const WarmBg: React.FC<{a?: string; b?: string}> = ({a = '#F6D9A4', b = '#B8743A'}) => <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, ${a}, ${b})`}} />;

/* ---------- macro inserts (2D cel-shaded) ---------- */
const skin = '#F4CDB0', skinSh = '#E2A98A';
// close-up eye with upper lashes; `thin` 0..1 removes lashes, `brow` shows the brow above
const Eye: React.FC<{lashes?: number; thin?: number; brow?: boolean; browThin?: number; t: number; tug?: number; snapIdx?: number; snapped?: boolean}> = ({lashes = 24, thin = 0, brow, browThin = 0, t, tug = 0, snapIdx = -1, snapped}) => {
  const blink = 1;
  return (
    <svg width={1080} height={900} viewBox="0 0 1080 900">
      <defs>
        <radialGradient id="lid" cx="0.5" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#F8D6BC" />
          <stop offset="1" stopColor={skinSh} />
        </radialGradient>
        <radialGradient id="iris" cx="0.45" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#8A5A34" />
          <stop offset="0.7" stopColor="#4A2A14" />
          <stop offset="1" stopColor="#24140A" />
        </radialGradient>
      </defs>
      <rect width={1080} height={900} fill="url(#lid)" />
      {brow &&
        Array.from({length: 46}, (_, i) => {
          if (browThin > 0 && (i * 37) % 100 < browThin * 70) return null;
          const u = i / 45;
          const x = 200 + u * 700;
          const y = 190 - Math.sin(u * Math.PI) * 60 + ((i * 13) % 7);
          return <path key={i} d={`M${x} ${y + 26} q 18 -14 ${34 + (i % 3) * 6} -${16 + (i % 4) * 3}`} stroke="#3A2416" strokeWidth={7} strokeLinecap="round" fill="none" />;
        })}
      {/* eye white + iris */}
      <path d="M170 560 Q 540 300 910 560 Q 540 720 170 560 Z" fill="#FFFBF4" stroke={INK} strokeWidth={8} />
      <clipPath id="eyeclip">
        <path d="M170 560 Q 540 300 910 560 Q 540 720 170 560 Z" />
      </clipPath>
      <g clipPath="url(#eyeclip)">
        <circle cx={540} cy={545 * blink} r={120} fill="url(#iris)" />
        <circle cx={540} cy={545} r={52} fill="#120A04" />
        <circle cx={500} cy={505} r={22} fill="#FFFFFF" />
      </g>
      <path d="M170 560 Q 540 300 910 560" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d="M210 470 Q 540 250 880 470" fill="none" stroke={skinSh} strokeWidth={8} opacity={0.7} />
      {/* lashes along the upper lid */}
      {Array.from({length: lashes}, (_, i) => {
        if (thin > 0 && (i * 53) % 100 < thin * 75) return null;
        const u = 0.05 + (i / (lashes - 1)) * 0.9;
        const x = (1 - u) * (1 - u) * 170 + 2 * u * (1 - u) * 540 + u * u * 910;
        const y = (1 - u) * (1 - u) * 560 + 2 * u * (1 - u) * 300 + u * u * 560;
        const ang = (u - 0.5) * 1.3;
        const len = 150 + Math.sin(u * Math.PI) * 60;
        const isSnap = i === snapIdx;
        const tx = x + Math.sin(ang) * len, ty = y - Math.cos(ang) * len;
        if (isSnap && snapped) return <path key={i} d={`M${x} ${y} L ${x + Math.sin(ang) * 40} ${y - Math.cos(ang) * 40}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />;
        const pull = isSnap ? tug : 0;
        return <path key={i} d={`M${x} ${y} Q ${x + Math.sin(ang) * len * 0.5 - 30} ${y - Math.cos(ang) * len * 0.55 - pull * 60} ${tx + pull * 40} ${ty - pull * 90}`} stroke={INK} strokeWidth={isSnap ? 11 : 8} strokeLinecap="round" fill="none" />;
      })}
    </svg>
  );
};
const CottonPad: React.FC<{t: number; n?: number; s?: number}> = ({t, n = 7, s = 1}) => (
  <svg width={1080} height={900} viewBox="0 0 1080 900">
    <defs>
      <radialGradient id="pad8" cx="0.45" cy="0.4" r="0.7">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.85" stopColor="#F1E8DC" />
        <stop offset="1" stopColor="#D6C8B6" />
      </radialGradient>
      <filter id="fluff8">
        <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves={3} seed={4} />
        <feDisplacementMap in="SourceGraphic" scale={16} />
      </filter>
    </defs>
    <rect width={1080} height={900} fill="#B98A5E" />
    <g transform={`translate(540 450) scale(${s}) translate(-540 -450)`}>
      <ellipse cx={560} cy={470} rx={430} ry={380} fill="rgba(60,30,10,0.35)" filter="url(#fluff8)" />
      <ellipse cx={540} cy={450} rx={420} ry={370} fill="url(#pad8)" filter="url(#fluff8)" stroke={INK} strokeWidth={6} />
      <ellipse cx={600} cy={430} rx={150} ry={56} fill="#2A2020" opacity={0.22} transform="rotate(-12 600 430)" />
      {Array.from({length: n}, (_, i) => {
        const at = 0.15 + i * 0.12;
        const k = ease(lin(t, at, at + 0.35));
        const x = 330 + ((i * 137) % 420), y = 300 + ((i * 89) % 300);
        const r = ((i * 47) % 80) - 40;
        return k > 0 ? (
          <g key={i} transform={`translate(${x} ${y - (1 - k) * 300}) rotate(${r + (1 - k) * 60})`} opacity={k}>
            <path d="M -60 10 Q -10 -30 70 -14" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
            <circle cx={-60} cy={10} r={6} fill="#6A4020" />
          </g>
        ) : null;
      })}
    </g>
  </svg>
);
// follicle cross-section: dry (dull, cracked) → nourished
const Follicle: React.FC<{t: number; dry: number; vit?: number}> = ({t, dry, vit = 0}) => {
  const c = (a: string, b: string) => (dry > 0.5 ? a : b);
  return (
    <svg width={1080} height={1100} viewBox="0 0 1080 1100">
      <rect width={1080} height={300} fill={c('#E8CDB4', '#F6D2B8')} />
      <path d="M0 300 Q 270 280 540 300 T 1080 300 L 1080 1100 L 0 1100 Z" fill={c('#D9B08E', '#F0B89A')} stroke={INK} strokeWidth={6} />
      <path d="M0 620 Q 270 600 540 620 T 1080 620 L 1080 1100 L 0 1100 Z" fill={c('#E6D2A6', '#FFE2B0')} stroke={INK} strokeWidth={5} opacity={0.9} />
      {/* cracks */}
      {dry > 0 &&
        [
          'M80 300 l 40 60 l -20 50 l 30 40',
          'M860 300 l -30 50 l 30 40 l -20 60',
          'M300 300 l 20 40 l -30 30',
          'M700 300 l -20 40 l 30 50',
        ].map((d, i) => <path key={i} d={d} stroke="#6A4020" strokeWidth={5} fill="none" opacity={dry} />)}
      {/* follicle sheath */}
      <path d="M470 300 Q 460 600 490 820 Q 540 880 590 820 Q 620 600 610 300" fill={c('#C99A74', '#E8A888')} stroke={INK} strokeWidth={6} />
      {/* hair shaft */}
      <path d="M528 -40 L 528 790 Q 540 820 552 790 L 552 -40" fill={c('#5A4232', '#2A1810')} stroke={INK} strokeWidth={5} />
      <ellipse cx={540} cy={815} rx={46} ry={40} fill={c('#B88A66', '#E07A60')} stroke={INK} strokeWidth={6} />
      {/* dry flakes */}
      {dry > 0 &&
        Array.from({length: 10}, (_, i) => (
          <path key={i} d={`M${420 + ((i * 71) % 240)} ${320 + ((i * 53) % 420)} l 18 -6 l 6 14 l -16 6 z`} fill="#F4E6D0" stroke="#8A6A4A" strokeWidth={2} opacity={dry} transform={`rotate(${i * 33} ${420 + ((i * 71) % 240)} ${320 + ((i * 53) % 420)})`} />
        ))}
      {/* vitamin capsules missing */}
      {vit > 0 &&
        [0, 1, 2].map((i) => {
          const x = 200 + i * 340, y = 470 + Math.sin(t * 2 + i) * 16;
          return (
            <g key={i} opacity={vit} transform={`translate(${x} ${y}) rotate(${-20 + i * 20})`}>
              <rect x={-60} y={-26} width={120} height={52} rx={26} fill="#FFE7A0" stroke={INK} strokeWidth={5} strokeDasharray="12 10" opacity={0.6} />
              <text x={0} y={18} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={48} fill={BURG}>
                ?
              </text>
            </g>
          );
        })}
    </svg>
  );
};
const Tweezers: React.FC<{close: number; rot?: number}> = ({close, rot = 0}) => (
  <svg width={260} height={560} viewBox="-130 -40 260 560" style={{overflow: 'visible', transform: `rotate(${rot}deg)`}}>
    {[-1, 1].map((s) => (
      <path key={s} d={`M ${s * 14} 0 L ${s * (14 + 60 * (1 - close))} 470 L ${s * (4 + 60 * (1 - close))} 500 Z`} fill="#D9E0E8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    ))}
    <rect x={-30} y={-30} width={60} height={50} rx={14} fill="#B8C2CC" stroke={INK} strokeWidth={6} />
  </svg>
);
const OilBottle: React.FC<{c: string; label: string}> = ({c, label}) => (
  <svg width={170} height={300} viewBox="0 0 170 300">
    <rect x={60} y={10} width={50} height={50} rx={8} fill="#2A2A2A" stroke={INK} strokeWidth={5} />
    <path d="M35 70 Q 35 58 50 58 L 120 58 Q 135 58 135 70 L 145 280 Q 145 294 130 294 L 40 294 Q 25 294 25 280 Z" fill={c} stroke={INK} strokeWidth={6} />
    <rect x={40} y={150} width={90} height={80} rx={8} fill="#FFF7E6" stroke={INK} strokeWidth={4} />
    <text x={85} y={200} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={22} fill={INK}>
      {label}
    </text>
  </svg>
);
const GiftBox: React.FC<{s?: number}> = ({s = 1}) => (
  <svg width={240 * s} height={240 * s} viewBox="0 0 240 240">
    <rect x={30} y={100} width={180} height={124} rx={10} fill={BURG} stroke={INK} strokeWidth={6} />
    <rect x={20} y={72} width={200} height={42} rx={8} fill="#B02A3C" stroke={INK} strokeWidth={6} />
    <rect x={106} y={72} width={28} height={152} fill={GOLD} stroke={INK} strokeWidth={4} />
    <path d="M120 72 C 84 26, 50 44, 84 72 M120 72 C 156 26, 190 44, 156 72" stroke={GOLD} strokeWidth={12} fill="none" />
  </svg>
);
const Phone: React.FC<{t: number}> = ({t}) => (
  <div style={{width: 360, height: 700, background: '#111', borderRadius: 54, border: '7px solid #2A2A2A', boxShadow: '0 24px 50px rgba(0,0,0,0.45)', position: 'relative'}}>
    <div style={{position: 'absolute', inset: 14, borderRadius: 42, overflow: 'hidden', background: '#FFF'}}>
      <div style={{height: 360, background: 'linear-gradient(#F6EFE6,#EADCC8)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Img src={staticFile(BOT)} style={{height: 330}} />
      </div>
      <div style={{padding: '14px 18px', fontFamily: 'Montserrat'}}>
        <div style={{fontWeight: 900, fontSize: 24, color: '#111'}}>Advanced Growth</div>
        <div style={{fontWeight: 700, fontSize: 19, color: '#555'}}>Lash & Brow Enhancer · Dear Louvette</div>
        <div style={{marginTop: 12, display: 'inline-block', fontWeight: 900, fontSize: 19, color: '#FFF', background: BURG, borderRadius: 8, padding: '4px 10px'}}>🎁 FREE GIFT</div>
      </div>
      <div style={{position: 'absolute', left: 18, right: 18, bottom: 20, height: 58, borderRadius: 12, background: '#FE2C55', color: '#fff', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.05 * Math.sin(t * 8)})`}}>Beli sekarang</div>
    </div>
  </div>
);
const StepPanel: React.FC<{n: string; title: string; sub: string; bg: string; children: React.ReactNode}> = ({n, title, sub, bg, children}) => (
  <div style={{position: 'absolute', inset: 0, background: bg}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', justifyContent: 'center'}}>{children}</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1000, textAlign: 'center'}}>
      <div style={{display: 'inline-flex', alignItems: 'center', gap: 20, background: CREAM, border: `6px solid ${GOLD}`, borderRadius: 30, padding: '14px 36px 14px 18px', boxShadow: '0 14px 30px rgba(0,0,0,0.35)'}}>
        <div style={{width: 92, height: 92, transform: 'rotate(45deg)', background: `linear-gradient(135deg,#C2384A,${BURG})`, border: `4px solid ${GOLD}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{transform: 'rotate(-45deg)', fontFamily: "'DM Serif Display', serif", fontSize: 54, color: CREAM}}>{n}</div>
        </div>
        <div style={{textAlign: 'left'}}>
          <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 66, color: INK, lineHeight: 1}}>{title}</div>
          <div style={{fontFamily: 'Montserrat', fontWeight: 700, fontSize: 32, color: '#6B4A2A', marginTop: 4}}>{sub}</div>
        </div>
      </div>
    </div>
  </div>
);

/* ---------- shots ---------- */
type Shot = {from: number; to: number; title: string; night?: boolean; draw: (t: number) => React.ReactNode};
const HOOK = '3 Sebab Bulu Mata Gugur';
const SHOTS: Shot[] = [
  /* hook: split screen — cotton pad full of fallen lashes vs thin brow close-up, snap zoom + whip */
  {
    from: 0,
    to: L.hawa,
    title: HOOK,
    draw: (t) => {
      const snap = 1 + 0.18 * (1 - ease(lin(t, 0, 0.35)));
      const whip = (1 - ease(lin(t, 0.45, 0.75))) * 1080;
      return (
        <>
          <div style={{position: 'absolute', left: 0, top: 300, width: 1080, height: 560, overflow: 'hidden', transform: `scale(${snap})`}}>
            <div style={{position: 'absolute', top: -170}}>
              <CottonPad t={t} n={8} s={1.1 + 0.04 * t} />
            </div>
          </div>
          <div style={{position: 'absolute', left: whip, top: 880, width: 1080, height: 560, overflow: 'hidden', borderTop: `8px solid ${GOLD}`}}>
            <div style={{position: 'absolute', top: -60, transform: `scale(${1.05 + 0.03 * t})`, transformOrigin: '540px 200px'}}>
              <Eye t={t} brow browThin={0.65} thin={0.55} />
            </div>
          </div>
          <div style={{position: 'absolute', left: 60, top: 330}}>
            <Pop8 at={0.3}>
              <div style={{background: BURG, color: CREAM, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 34, padding: '6px 18px', borderRadius: 10, border: `3px solid ${GOLD}`}}>KAPAS</div>
            </Pop8>
          </div>
          <div style={{position: 'absolute', left: 60, top: 910}}>
            <Pop8 at={0.75}>
              <div style={{background: BURG, color: CREAM, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 34, padding: '6px 18px', borderRadius: 10, border: `3px solid ${GOLD}`}}>KENING NIPIS</div>
            </Pop8>
          </div>
        </>
      );
    },
  },
  /* Hawa in the bathroom holding a cotton pad, worried, promises 3 reasons */
  {
    from: L.hawa,
    to: L.h1,
    title: HOOK,
    draw: (t) => (
      <Shot8 cam={cam2(t, L.hawa, L.h1, {s: 1.1, x: 40}, {s: 1.0, x: 0})}>
        <Layer d={0.3}><BathWall /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}><H x={40} y={430} w={1000} expr={t < wt(0, 'dan') ? 'worry' : 'smile'} talk poses={[{t: 0, h: 'hold'}, {t: wt(0, 'dan'), h: 'point'}]} prop="cloth" /></Layer>
        <Layer d={1.4}><SinkFront t={t} water={false} /></Layer>
        <Badge8 at={wt(0, 'tiga')} text="3 SEBAB" y={1180} />
      </Shot8>
    ),
  },
  /* #1 tweezers pull a lash until it snaps */
  {
    from: L.h1,
    to: L.h1b,
    title: 'Pengepit & Remover Kasar',
    draw: (t) => {
      const down = ease(lin(t, L.h1 + 0.2, wt(1, 'tarik')));
      const close = ease(lin(t, wt(1, 'tarik'), wt(1, 'tarik') + 0.3));
      const snapAt = wt(1, 'pengepit') + 0.2;
      const tug = ease(lin(t, wt(1, 'tarik') + 0.3, snapAt));
      const snapped = t >= snapAt;
      const up = snapped ? (t - snapAt) * 900 : 0;
      const shake = snapped && t < snapAt + 0.35 ? Math.sin(t * 90) * 14 * (1 - (t - snapAt) / 0.35) : 0;
      return (
        <div style={{position: 'absolute', inset: 0, transform: `translate(${shake}px, ${shake * 0.6}px) scale(${1.25 + 0.06 * (t - L.h1)})`, transformOrigin: '600px 700px'}}>
          <WarmBg a="#F8D6BC" b="#E2A98A" />
          <div style={{position: 'absolute', top: 380}}>
            <Eye t={t} snapIdx={15} tug={tug} snapped={snapped} />
          </div>
          <div style={{position: 'absolute', left: 520, top: -420 + down * 520 - tug * 90 - up, transform: 'scale(1.7)', transformOrigin: '130px 520px'}}>
            <Tweezers close={close} rot={-14} />
          </div>
          {snapped && t < snapAt + 0.5 && (
            <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
              {Array.from({length: 8}, (_, i) => {
                const a = (i / 8) * Math.PI * 2, r = 40 + (t - snapAt) * 260;
                return <line key={i} x1={700 + Math.cos(a) * r} y1={760 + Math.sin(a) * r} x2={700 + Math.cos(a) * (r + 40)} y2={760 + Math.sin(a) * (r + 40)} stroke="#FFF3C8" strokeWidth={10} strokeLinecap="round" />;
              })}
            </svg>
          )}
          <div style={{position: 'absolute', left: 260, top: 560}}>
            <Pop8 at={snapAt}>
              <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 110, color: '#FFFFFF', WebkitTextStroke: `8px ${BURG}`, paintOrder: 'stroke', transform: 'rotate(-8deg)'}}>SNAP!</div>
            </Pop8>
          </div>
        </div>
      );
    },
  },
  /* #1b harsh remover cotton scrubs → root brittle → lashes break */
  {
    from: L.h1b,
    to: L.h2,
    title: 'Pengepit & Remover Kasar',
    draw: (t) => {
      const rub = Math.sin((t - L.h1b) * 16) * 120;
      const brk = t > wt(1, 'patah') ? 1 : 0;
      return (
        <div style={{position: 'absolute', inset: 0}}>
          <WarmBg a="#F8D6BC" b="#D69A78" />
          <div style={{position: 'absolute', top: 380, transform: `translateX(${brk ? Math.sin(t * 80) * 6 : 0}px)`}}>
            <Eye t={t} thin={0.2 + 0.35 * ease(lin(t, wt(1, 'rapuh'), wt(1, 'patah') + 0.3))} />
          </div>
          <div style={{position: 'absolute', left: 330 + rub, top: 560, transform: `rotate(${rub * 0.05}deg)`}}>
            <svg width={420} height={300} viewBox="0 0 420 300">
              <ellipse cx={210} cy={150} rx={200} ry={130} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
              <ellipse cx={230} cy={140} rx={90} ry={34} fill="#333" opacity={0.18} />
            </svg>
          </div>
          {Array.from({length: 6}, (_, i) => {
            const at = wt(1, 'rapuh') + i * 0.15;
            const k = lin(t, at, at + 0.9);
            return k > 0 ? (
              <svg key={i} width={200} height={200} style={{position: 'absolute', left: 260 + i * 100, top: 700 + k * 600, transform: `rotate(${k * 300 + i * 40}deg)`}}>
                <path d="M30 100 Q 90 60 170 80" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
              </svg>
            ) : null;
          })}
          <Badge8 at={wt(1, 'rapuh') - 0.1} text="AKAR RAPUH → PATAH" y={1180} />
        </div>
      );
    },
  },
  /* #2 dry follicle — slow push-in */
  {
    from: L.h2,
    to: L.h2b,
    title: 'Akar Kering, Tak Terjaga',
    draw: (t) => (
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + 0.1 * lin(t, L.h2, L.h2b)})`, transformOrigin: '540px 900px'}}>
        <WarmBg a="#EAD4B6" b="#A87850" />
        <div style={{position: 'absolute', top: 360}}>
          <Follicle t={t} dry={1} vit={ease(lin(t, wt(2, 'vitamin') - 0.2, wt(2, 'vitamin') + 0.3))} />
        </div>
        <Chips items={[[wt(2, 'kening') - 0.2, 'KUSAM', '#6B4A2A'], [wt(2, 'perlukan'), 'KERING', '#6B4A2A'], [wt(2, 'vitamin'), 'PERLU "VITAMIN"', BURG]]} y={1180} />
      </div>
    ),
  },
  /* Hawa at the mirror, brows left dry */
  {
    from: L.h2b,
    to: L.h3,
    title: 'Akar Kering, Tak Terjaga',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.h2b, L.h3, {s: 1.0, x: 30}, {s: 1.1, x: -20, y: 40})}>
        <Layer d={0.4}><BathWall /></Layer>
        <Layer d={0.6}>
          <div style={{position: 'absolute', left: 150, top: 330, width: 780, height: 960, borderRadius: 40, overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: -150, top: -330, width: 1080, height: 1920}}>
              <H x={90} y={420} w={900} flip expr="worry" poses={[{t: 0, h: 'cheek'}]} turn={0.1} />
            </div>
            <div style={{position: 'absolute', inset: 0, background: 'rgba(200,230,235,0.12)'}} />
          </div>
          <MirrorGlass />
        </Layer>
        <div style={{position: 'absolute', left: 640, top: 560}}>
          <BigX at={wt(2, 'biar')} t={t} size={200} />
        </div>
        <Badge8 at={wt(2, 'biar')} text="BIAR KERING ✕" y={1180} />
      </Shot8>
    ),
  },
  /* #3 five separate oils → crossed out */
  {
    from: L.h3,
    to: L.hero,
    title: 'Tak Payah 5 Botol',
    draw: (t) => {
      const cols = ['#E8B030', '#C9822E', '#E6D27A', '#B8D48A', '#D9A066'];
      const lbl = ['MINYAK', 'MINYAK', 'MINYAK', 'MINYAK', 'MINYAK'];
      return (
        <Shot8 cam={cam2(t, L.h3, L.hero, {s: 1.08}, {s: 1.0})}>
          <Layer d={0.3}><LivingRoom /></Layer>
          <Layer d={1}>
            <div style={{position: 'absolute', left: 30, top: 900, width: 1020, height: 44, background: '#7A4A26', borderRadius: 10, boxShadow: '0 10px 20px rgba(0,0,0,0.35)'}} />
            {cols.map((c, i) => (
              <div key={i} style={{position: 'absolute', left: 40 + i * 200, top: 520, transform: 'scale(1.25)'}}>
                <Pop8 at={wt(3, 'pakai') + i * 0.12}>
                  <OilBottle c={c} label={lbl[i]} />
                </Pop8>
              </div>
            ))}
            <div style={{position: 'absolute', left: 390, top: 560}}>
              <BigX at={wt(3, 'asing')} t={t} size={320} />
            </div>
          </Layer>
          <Badge8 at={wt(3, '5') - 0.1} text="5 BOTOL ASING-ASING ✕" y={1180} />
        </Shot8>
      );
    },
  },
  /* hero: bottle drops in, low angle push-in, sparkles; 7 BAHAN */
  {
    from: L.hero,
    to: L.ing,
    title: 'Dear Louvette',
    draw: (t) => {
      const drop = spring({frame: (t - L.hero) * 30, fps: 30, config: {damping: 9, stiffness: 120}});
      return (
        <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + 0.08 * lin(t, L.hero, L.ing)})`, transformOrigin: '540px 1100px'}}>
          <WarmBg a="#FFE6B0" b="#A8642A" />
          <Rays x={240} y={200} w={600} h={1100} ang={0} color="#FFF0C8" o={0.5} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1060, height: 120, background: 'radial-gradient(ellipse at 50% 40%, #F7D48A, #B07A3A)', borderRadius: '50%', margin: '0 200px', border: `5px solid ${GOLD}`}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 320 - (1 - drop) * 900, display: 'flex', justifyContent: 'center'}}>
            <Bottle h={820} glow={0.6} />
          </div>
          {Array.from({length: 14}, (_, i) => {
            const k = (t * 0.7 + i / 14) % 1;
            return <div key={i} style={{position: 'absolute', left: 260 + ((i * 97) % 560), top: 1100 - k * 800, width: 14, height: 14, borderRadius: 7, background: '#FFF3C8', boxShadow: '0 0 16px #FFE08A', opacity: Math.sin(k * Math.PI)}} />;
          })}
          <Badge8 at={wt(3, 'dear')} text="ADVANCED GROWTH" y={1200} size={50} />
          <div style={{position: 'absolute', right: 70, top: 420}}>
            <Pop8 at={wt(3, '7') - 0.1}>
              <div style={{width: 210, height: 210, borderRadius: 105, background: BURG, border: `6px solid ${GOLD}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 24px rgba(0,0,0,0.4)', transform: 'rotate(10deg)'}}>
                <div style={{fontFamily: "'DM Serif Display', serif", fontSize: 110, color: CREAM, lineHeight: 0.9}}>7</div>
                <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 32, color: GOLD}}>BAHAN</div>
              </div>
            </Pop8>
          </div>
        </div>
      );
    },
  },
  /* 3 badges together with the bottle */
  {
    from: L.ing,
    to: L.night,
    title: '7 Bahan Dalam 1 Botol',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.ing, L.night, {s: 1.0}, {s: 1.06})}>
        <Layer d={0.3}><div style={{position: 'absolute', inset: 0, filter: 'blur(9px)'}}><BathWall mirror={false} win /></div></Layer>
        <Rays x={40} y={180} w={300} h={420} color="#FFF1CC" o={0.4} />
        <Layer d={1}>
          <div style={{position: 'absolute', left: 120, top: 380}}><Bottle h={760} rot={-5} glow={0.3} /></div>
        </Layer>
        <div style={{position: 'absolute', left: 430, top: 470, display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'flex-start'}}>
          <Pop8 at={wt(3, 'castor') - 0.1}><div style={{background: '#B07A1E', color: CREAM, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 52, padding: '10px 26px', borderRadius: 16, border: `4px solid ${GOLD}`, boxShadow: '0 8px 14px rgba(0,0,0,0.4)'}}>CASTOR OIL</div></Pop8>
          <Pop8 at={wt(3, 'jojoba') - 0.1}><div style={{background: '#8A5A1E', color: CREAM, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 52, padding: '10px 26px', borderRadius: 16, border: `4px solid ${GOLD}`, boxShadow: '0 8px 14px rgba(0,0,0,0.4)'}}>JOJOBA OIL</div></Pop8>
          <Pop8 at={wt(3, 'aloe') - 0.1}>
            <div style={{background: '#3F8F26', color: CREAM, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 52, padding: '10px 26px', borderRadius: 16, border: `4px solid ${GOLD}`, boxShadow: '0 8px 14px rgba(0,0,0,0.4)', lineHeight: 1.05}}>
              ✔ ALOE VERA
              <div style={{fontSize: 30, fontWeight: 800}}>Kulit sensitif</div>
            </div>
          </Pop8>
        </div>
        <Badge8 at={L.ing + 0.1} text="7 BAHAN · 1 BOTOL" y={1180} />
      </Shot8>
    ),
  },
  /* night: Hawa in bed, < 10 seconds */
  {
    from: L.night,
    to: L.steps,
    title: 'Tak Sampai 10 Saat',
    night: true,
    draw: (t) => (
      <Shot8 cam={cam2(t, L.night, L.steps, {s: 1.0}, {s: 1.1, y: 30})}>
        <Layer d={0.3}><NightRoom /></Layer>
        <Layer d={1}><H x={60} y={440} w={960} expr="grin" talk poses={[{t: 0, h: 'holdUp'}]} /></Layer>
        <Layer d={1}><div style={{position: 'absolute', left: 505, top: 1120}}><Bottle h={250} rot={6} glow={0.4} /></div></Layer>
        <div style={{position: 'absolute', right: 80, top: 420}}>
          <Pop8 at={wt(4, '10') - 0.1}>
            <div style={{width: 230, height: 230, borderRadius: 115, background: CREAM, border: `8px solid ${GOLD}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 24px rgba(0,0,0,0.45)'}}>
              <div style={{fontFamily: "'DM Serif Display', serif", fontSize: 96, color: BURG, lineHeight: 0.9}}>&lt;10</div>
              <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 36, color: INK}}>SAAT</div>
            </div>
          </Pop8>
        </div>
        <Badge8 at={wt(4, 'tidur') - 0.1} text="SEBELUM TIDUR" y={1180} />
      </Shot8>
    ),
  },
  /* 3 quick steps, horizontal wipe */
  {
    from: L.steps,
    to: L.cta,
    title: 'Cuci · Sapu · Tidur',
    draw: (t) => {
      const s2 = wt(4, 'sapu') - 0.1, s3 = wt(4, 'lepas') - 0.1;
      const x2 = (1 - ease(lin(t, s2, s2 + 0.3))) * 1080, x3 = (1 - ease(lin(t, s3, s3 + 0.3))) * 1080;
      const sweep = ((t - s2) * 0.9) % 1;
      return (
        <div style={{position: 'absolute', inset: 0}}>
          <StepPanel n="1" title="CUCI" sub="Bersihkan makeup" bg="radial-gradient(circle at 50% 40%, #DFF1F4, #8FB8C0)">
            <svg width={600} height={560} viewBox="0 0 600 560">
              <ellipse cx={300} cy={300} rx={220} ry={190} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
              {Array.from({length: 9}, (_, i) => {
                const k = (t * 0.8 + i / 9) % 1;
                return <circle key={i} cx={130 + ((i * 71) % 340)} cy={460 - k * 420} r={18 + (i % 3) * 8} fill="rgba(255,255,255,0.7)" stroke="#6AA8B4" strokeWidth={4} opacity={Math.sin(k * Math.PI)} />;
              })}
              <path d="M240 320 Q 300 360 360 320" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
            </svg>
          </StepPanel>
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${x2}px)`, boxShadow: '-20px 0 40px rgba(0,0,0,0.35)'}}>
            <StepPanel n="2" title="SAPU" sub="Akar → hujung" bg="radial-gradient(circle at 50% 40%, #FFE6B0, #C08040)">
              <div style={{position: 'relative', width: 1080, height: 560, overflow: 'hidden'}}>
                <div style={{position: 'absolute', top: -200}}>
                  <Eye t={t} />
                </div>
                <svg width={1080} height={560} style={{position: 'absolute', inset: 0}}>
                  <g transform={`translate(${300 + sweep * 420} ${330 - Math.sin(sweep * Math.PI) * 60 - sweep * 120}) rotate(-35)`}>
                    <rect x={-14} y={-200} width={28} height={180} rx={10} fill="#1A1A1A" stroke={INK} strokeWidth={4} />
                    <rect x={-22} y={-24} width={44} height={70} rx={16} fill={GOLD} stroke={INK} strokeWidth={5} />
                  </g>
                </svg>
              </div>
            </StepPanel>
          </div>
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${x3}px)`, boxShadow: '-20px 0 40px rgba(0,0,0,0.35)'}}>
            <StepPanel n="3" title="TIDUR" sub="Biar dia jaga semalaman" bg="radial-gradient(circle at 50% 40%, #4A5490, #141A3A)">
              <svg width={600} height={560} viewBox="0 0 600 560">
                <path d="M380 80 A 200 200 0 1 0 520 400 A 160 160 0 1 1 380 80 Z" fill="#FFE7A0" stroke={INK} strokeWidth={8} />
                {Array.from({length: 8}, (_, i) => (
                  <circle key={i} cx={60 + ((i * 131) % 480)} cy={60 + ((i * 89) % 460)} r={6 + (i % 3) * 3} fill="#FFF" opacity={0.5 + 0.5 * Math.sin(t * 4 + i)} />
                ))}
                <text x={130} y={200} fontFamily="Montserrat" fontWeight={900} fontSize={70} fill={CREAM}>z</text>
                <text x={90} y={280} fontFamily="Montserrat" fontWeight={900} fontSize={50} fill={CREAM}>z</text>
              </svg>
            </StepPanel>
          </div>
        </div>
      );
    },
  },
  /* CTA: bottle hero + FREE GIFT → zoom out to phone + yellow bag pulse */
  {
    from: L.cta,
    to: LOUVETTE8_S + 1,
    title: 'Tekan Beg Kuning',
    draw: (t) => {
      const out = ease(lin(t, wt(5, 'nampak'), wt(5, 'nampak') + 0.9));
      const tk = wt(5, 'tekan');
      return (
        <div style={{position: 'absolute', inset: 0}}>
          <LivingRoom />
          <Rays x={0} y={300} w={400} h={760} />
          <div style={{position: 'absolute', inset: 0, transform: `scale(${1.2 - 0.2 * out})`, transformOrigin: '540px 820px'}}>
            <div style={{position: 'absolute', left: 560 - out * 30, top: 420}}><Bottle h={700} rot={4} glow={0.5 * (1 - out)} /></div>
            <div style={{position: 'absolute', left: 690, top: 380, transform: `rotate(${8 + Math.sin(t * 3) * 4}deg)`}}>
              <Pop8 at={L.cta + 0.2}>
                <GiftBox s={0.95} />
                <div style={{marginTop: -16, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 40, color: CREAM, background: BURG, borderRadius: 999, padding: '6px 16px', border: `4px solid ${GOLD}`}}>FREE GIFT</div>
              </Pop8>
            </div>
          </div>
          {out > 0 && (
            <div style={{position: 'absolute', left: 70, top: 400, transform: `translateY(${(1 - out) * 500}px) rotate(-4deg)`}}>
              <Phone t={t} />
            </div>
          )}
          <div style={{position: 'absolute', left: 620, top: 1230}}>
            <Pop8 at={tk}>
              <div style={{transform: `scale(${1 + 0.07 * Math.sin(t * 9)})`}}>
                <BeliBag size={240} />
              </div>
            </Pop8>
          </div>
          <div style={{position: 'absolute', left: 870, top: 1300}}>
            <Pop8 at={tk + 0.1}><DownArrow /></Pop8>
          </div>
        </div>
      );
    },
  },
];

const DIA: [number, number][] = [
  [L.h1, 1],
  [L.h2, 2],
  [L.h3, 3],
];

export const Louvette8Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const shot = SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];
  let active = 0;
  let changedAt = -9;
  for (const [at, n] of DIA)
    if (t >= at) {
      active = n;
      changedAt = at;
    }
  const fade = interpolate(t, [LOUVETTE8_S - 0.5, LOUVETTE8_S], [0, 1], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#2B1D14', overflow: 'hidden'}}>
      <FogCtx.Provider value={{k: shot.night ? 0.22 : 0.14, color: shot.night ? '#2E3458' : '#F6DDB2'}}>{shot.draw(t)}</FogCtx.Provider>
      <Motes n={20} />
      <Finish night={shot.night} warm={shot.night ? 0.5 : 1} />
      <Flash t={t} at={L.h1} color="#FFF1C8" />
      <Flash t={t} at={L.hero} color="#FFE6B0" dur={0.35} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(30,14,4,0.6) 0%, rgba(30,14,4,0) 22%)'}} />
      <Title8 text={shot.title} />
      <Diamonds n={3} active={t >= L.cta ? 3 : active} all={t >= L.cta} t={t} changedAt={changedAt} />
      <Micro text="Produk kosmetik · Kesan berbeza bagi setiap individu" />
      <Caption8 t={t} words={words} y={1400} />
      {watermark && (
        <div style={{transform: 'translateY(-34px) scale(0.85)'}}>
          <Handle3 text={watermark} opacity={watermarkOpacity} />
        </div>
      )}
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile('louvette8/audio.mp3')} />
    </AbsoluteFill>
  );
};
