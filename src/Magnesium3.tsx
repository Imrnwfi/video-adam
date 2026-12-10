// Style 3 video v3 (@_adamfitri_): NHF Magnesium Bisglycinate, with the user's 3D Aiman renders.
// Times = seconds (captions-magnesium3.json).
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import captions from './captions-magnesium3.json';
import {Aiman, MannequinBack} from './s3/Cast';
import {Badge, Caption3, F_SANS, FLOOR_Y, Handle3, INK, Pill, Pop3, Room, Scene3, W3, useSec} from './s3/ui3';
import {BeliBag, Calendar, DownArrow, Gauge, Gears, Icon, MgMeter, PromoSign, QMark} from './s3/art-mg';
import {BathFront, GymFull, Mirror, OfficeFull, Produk, XRayPanel, XRayRoom} from './Magnesium2';

export const MAGNESIUM3_S = 81.4;
const words = captions as W3[];

const GOOD = new Set(['magnesium', 'exercise', 'jaga', 'bisglycinate', 'nhf', 'top', 'up', 'diserap', 'baik', 'promosi', 'kuning', 'sebiji', 'cukup', 'brisk', 'walk', 'dumbbell', 'skipping', '500mg', '400mg', '420mg', '600g', 'air', 'berfungsi']);
const BAD = new Set(['gelinya', 'ontot', 'stretch', 'mark', 'mengandung', 'londeh', 'perempuan', 'kortisol', 'tinggi', 'stres', 'melonjak', 'bebel', 'habis', 'meragam', 'takkan', 'kenapa', 'banyak']);

/** a clipped copy of a render: poly = [[x,y],...] in 0..1 fractions; transform about origin (fractions) */
const Part: React.FC<{src: string; w: number; h: number; poly: number[][]; ox?: number; oy?: number; tf?: string}> = ({src, w, h, poly, ox = 0.5, oy = 1, tf}) => (
  <Img
    src={src}
    style={{position: 'absolute', left: 0, top: 0, width: w, height: h, clipPath: `polygon(${poly.map(([x, y]) => `${x * 100}% ${y * 100}%`).join(',')})`, transformOrigin: `${ox * 100}% ${oy * 100}%`, transform: tf}}
  />
);
const R = (x0: number, y0: number, x1: number, y1: number) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

/** falling sweat drops around a head */
const Sweat: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {[0, 1, 2].map((i) => {
        const p = ((frame + i * 13) % 40) / 40;
        return <div key={i} style={{position: 'absolute', left: x + (i - 1) * w * 0.35, top: y + p * 120, width: 22, height: 30, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: '#6EC8FF', border: '3px solid #1F2033', opacity: 1 - p}} />;
      })}
    </>
  );
};

/**
 * One of the user's 3D Aiman renders, animated (feet on the floor line). The render is cut into
 * parts that move separately: treadmill = striding legs + bobbing body on a moving belt; skipping =
 * real jumps with squash and a shadow; makan = chewing head; office = head-in-hands shaking above the
 * desk; bini = wife jabbing her finger while Aiman cowers; wallet/panik = trembling + sweat.
 */
const Pose: React.FC<{file: string; aspect: number; x: number; w: number; dy?: number; shake?: boolean; bounce?: number}> = ({file, aspect, x, w, dy = 30}) => {
  const frame = useCurrentFrame();
  const h = w * aspect;
  const src = staticFile(`magnesium3/${file}.png`);
  const breathe = `scaleY(${1 + Math.sin(frame * 0.12) * 0.012})`;
  const trem = (k: number) => `translate(${Math.sin(frame * 1.7) * k}px, ${Math.cos(frame * 2.3) * k * 0.5}px)`;
  let body: React.ReactNode = null;
  let extra: React.ReactNode = null;
  let top = FLOOR_Y + dy - h;
  let wrapTf: string | undefined;
  if (file === 'treadmill') {
    const ph = frame * 0.42; // stride phase
    const bob = -Math.abs(Math.sin(ph)) * 16;
    const leg = Math.sin(ph) * 9;
    const static1 = [[0, 0.36], [0.33, 0.36], [0.33, 0.885], [1, 0.885], [1, 1], [0, 1]];
    body = (
      <>
        <Part src={src} w={w} h={h} poly={static1} />
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${bob}px)`}}>
          <Part src={src} w={w} h={h} poly={R(0.33, 0.58, 0.5, 0.885)} ox={0.44} oy={0.6} tf={`rotate(${-leg}deg)`} />
          <Part src={src} w={w} h={h} poly={R(0.5, 0.58, 1, 0.885)} ox={0.56} oy={0.6} tf={`rotate(${leg}deg)`} />
          <Part src={src} w={w} h={h} poly={[[0, 0], [1, 0], [1, 0.62], [0.33, 0.62], [0.33, 0.36], [0, 0.36]]} ox={0.5} oy={0.62} tf={`rotate(${Math.sin(ph) * 2}deg)`} />
        </div>
        {/* moving belt stripes */}
        <div style={{position: 'absolute', left: w * 0.16, top: h * 0.9, width: w * 0.78, height: h * 0.035, overflow: 'hidden', transform: 'skewX(-40deg)'}}>
          {Array.from({length: 12}, (_, i) => (
            <div key={i} style={{position: 'absolute', top: 0, bottom: 0, width: 8, left: ((i * 60 - frame * 9) % 720 + 720) % 720, background: 'rgba(255,255,255,0.25)'}} />
          ))}
        </div>
      </>
    );
    extra = (
      <>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{position: 'absolute', left: x - 40 - ((frame * 6 + i * 30) % 90), top: top + h * (0.3 + i * 0.12), width: 70, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.6)'}} />
        ))}
        <Sweat x={x + w * 0.55} y={top + h * 0.05} w={w * 0.5} />
      </>
    );
  } else if (file === 'skipping') {
    const per = 18; // frames per jump
    const k = (frame % per) / per;
    const air = Math.sin(k * Math.PI); // 0 on ground, 1 at top
    const jump = -air * 120;
    const squash = k < 0.12 || k > 0.88 ? 0.93 : 1.02;
    body = (
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${jump}px) scale(${2 - squash}, ${squash})`, transformOrigin: '50% 95%'}}>
        <Part src={src} w={w} h={h} poly={R(0, 0, 1, 0.95)} />
      </div>
    );
    extra = (
      <>
        <div style={{position: 'absolute', left: x + w * 0.25 + air * w * 0.08, top: FLOOR_Y + dy - h * 0.04, width: w * (0.5 - air * 0.16), height: 30, borderRadius: '50%', background: 'rgba(0,0,0,0.22)'}} />
        {air < 0.25 && (
          <>
            <div style={{position: 'absolute', left: x + w * 0.1, top: FLOOR_Y + dy - 50, fontSize: 50, color: '#fff', fontFamily: F_SANS, fontWeight: 900, WebkitTextStroke: `3px ${INK}`, paintOrder: 'stroke fill'}}>{'\\'}</div>
            <div style={{position: 'absolute', left: x + w * 0.8, top: FLOOR_Y + dy - 50, fontSize: 50, color: '#fff', fontFamily: F_SANS, fontWeight: 900, WebkitTextStroke: `3px ${INK}`, paintOrder: 'stroke fill'}}>/</div>
          </>
        )}
      </>
    );
  } else if (file === 'makan') {
    const chew = Math.max(0, Math.sin(frame * 0.5)) * 6;
    body = (
      <>
        <Part src={src} w={w} h={h} poly={R(0, 0.36, 1, 1)} ox={0.5} oy={0.6} tf={breathe} />
        <Part src={src} w={w} h={h} poly={R(0, 0, 1, 0.365)} ox={0.5} oy={0.36} tf={`translateY(${chew}px) rotate(${Math.sin(frame * 0.25) * 1.5}deg)`} />
      </>
    );
    extra = (
      <>
        {[0, 1, 2].map((i) => {
          const p = ((frame + i * 12) % 36) / 36;
          return <div key={i} style={{position: 'absolute', left: x + w * (0.45 + i * 0.07) + Math.sin(frame * 0.2 + i) * 8, top: top + h * 0.58 - p * 110, width: 10, height: 40, borderRadius: 6, background: 'rgba(255,255,255,0.7)', opacity: 1 - p}} />;
        })}
      </>
    );
  } else if (file === 'office') {
    body = (
      <>
        <Part src={src} w={w} h={h} poly={R(0, 0.46, 1, 1)} />
        <Part src={src} w={w} h={h} poly={R(0, 0, 1, 0.465)} ox={0.5} oy={0.46} tf={`${trem(5)} rotate(${Math.sin(frame * 0.9) * 1.5}deg)`} />
      </>
    );
    extra = (
      <>
        {[0, 1, 2, 3].map((i) => {
          const p = ((frame + i * 20) % 80) / 80;
          return <div key={i} style={{position: 'absolute', left: x + (i % 2 ? w * 0.8 : w * 0.05) + (i % 2 ? 1 : -1) * p * 160, top: top + h * 0.35 - Math.sin(p * Math.PI) * 220 + p * 200, width: 90, height: 110, background: 'repeating-linear-gradient(180deg, #fff 0 14px, #C8D2E0 14px 18px)', border: `4px solid ${INK}`, borderRadius: 6, transform: `rotate(${p * 360 * (i % 2 ? 1 : -1)}deg)`, opacity: 1 - p * 0.6}} />;
        })}
        <Sweat x={x + w * 0.52} y={top + h * 0.05} w={w * 0.3} />
      </>
    );
  } else if (file === 'bini') {
    const jab = Math.max(0, Math.sin(frame * 0.55)) * 18;
    const wife = [[0.6, 0], [1, 0], [1, 0.84], [0.6, 0.84], [0.6, 0.39], [0.46, 0.39], [0.46, 0.25], [0.6, 0.25]];
    const aiman = [[0, 0], [0.6, 0], [0.6, 0.25], [0.46, 0.25], [0.46, 0.39], [0.6, 0.39], [0.6, 0.84], [0, 0.84]];
    body = (
      <>
        <Part src={src} w={w} h={h} poly={R(0, 0.83, 1, 1)} />
        <Part src={src} w={w} h={h} poly={aiman} ox={0.25} oy={0.84} tf={`${trem(3)} scale(${1 - jab * 0.001})`} />
        <Part src={src} w={w} h={h} poly={wife} ox={0.78} oy={0.84} tf={`translateX(${-jab}px) rotate(${-jab * 0.12}deg)`} />
      </>
    );
    extra = (
      <>
        {[0, 1].map((i) => (
          <div key={i} style={{position: 'absolute', left: x + w * (0.5 + i * 0.1), top: top + h * (0.12 + i * 0.05) - jab, fontFamily: F_SANS, fontWeight: 900, fontSize: 70, color: '#E8463A', WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill', opacity: jab > 4 ? 1 : 0.3, transform: `rotate(${i ? 14 : -12}deg)`}}>
            {i ? '#@!' : '!!'}
          </div>
        ))}
        <Sweat x={x + w * 0.3} y={top + h * 0.05} w={w * 0.2} />
      </>
    );
  } else if (file === 'wallet') {
    body = <Part src={src} w={w} h={h} poly={R(0, 0, 1, 1)} tf={`${trem(4)} ${breathe}`} />;
    const p = (frame % 60) / 60;
    extra = (
      <>
        <svg width="120" height="80" viewBox="0 0 120 80" style={{position: 'absolute', left: x + w * 0.5 + p * 200, top: top + h * 0.35 - p * 260, opacity: p < 0.9 ? 1 : 0, transform: `rotate(${Math.sin(frame * 0.8) * 15}deg)`}}>
          <path d={`M60 40 Q${20} ${frame % 6 < 3 ? 0 : 30} 4 40 Q20 70 60 44 Q100 70 116 40 Q100 ${frame % 6 < 3 ? 0 : 30} 60 40 Z`} fill="#B8A890" stroke={INK} strokeWidth={3} />
          <ellipse cx="60" cy="42" rx="8" ry="14" fill="#6E5E48" />
        </svg>
        <Sweat x={x + w * 0.55} y={top + h * 0.05} w={w * 0.4} />
      </>
    );
  } else {
    // panik / default: trembling, breathing fast, sweating
    body = <Part src={src} w={w} h={h} poly={R(0, 0, 1, 1)} tf={`${trem(4)} scaleY(${1 + Math.sin(frame * 0.4) * 0.015})`} />;
    extra = <Sweat x={x + w * 0.5} y={top + h * 0.02} w={w * 0.5} />;
    wrapTf = undefined;
  }
  return (
    <>
      <div style={{position: 'absolute', left: x, top, width: w, height: h, filter: 'drop-shadow(0 12px 14px rgba(0,0,0,0.22))', transform: wrapTf}}>{body}</div>
      {extra}
    </>
  );
};
const A = {
  wallet: 1529 / 873,
  panik: 1534 / 965,
  office: 1139 / 1197,
  makan: 1534 / 1022,
  skipping: 1497 / 945,
  treadmill: 1534 / 1022,
  bini: 1291 / 1187,
  tidur: 1310 / 1096,
};

/** big red "STRES!" stamp */
const Stamp: React.FC<{text: string; rot?: number}> = ({text, rot = -8}) => (
  <div style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 130, color: '#E8463A', border: '10px solid #E8463A', borderRadius: 24, padding: '0 30px', background: 'rgba(255,255,255,0.92)', transform: `rotate(${rot}deg)`, boxShadow: '0 10px 0 rgba(0,0,0,0.15)'}}>{text}</div>
);

/** breathing / wobbling wrapper for the drawn intro figure */
const Jiggle: React.FC<{children: React.ReactNode; strong?: boolean}> = ({children, strong}) => {
  const frame = useCurrentFrame();
  const k = strong ? 0.025 : 0.015;
  return <AbsoluteFill style={{transform: `scale(${1 + Math.sin(frame * 0.35) * k}, ${1 - Math.sin(frame * 0.35) * k})`, transformOrigin: '50% 75%'}}>{children}</AbsoluteFill>;
};

const LN = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const};

/** flat living room: window, TV cabinet, sofa, lamp, rug */
const LivingRoom: React.FC = () => (
  <AbsoluteFill style={{background: '#F3E3C8'}}>
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
      <rect x="0" y="0" width="1080" height="200" fill="#EBD6B4" />
      <rect x="640" y="260" width="360" height="380" rx="8" fill="#BFE6FA" {...LN} />
      <line x1="820" y1="260" x2="820" y2="640" {...LN} />
      <path d="M640 260 Q700 450 660 640 L640 640 Z" fill="#E86A5A" {...LN} strokeWidth={4} />
      <path d="M1000 260 Q940 450 980 640 L1000 640 Z" fill="#E86A5A" {...LN} strokeWidth={4} />
      <rect x="80" y="300" width="220" height="150" rx="6" fill="#fff" {...LN} />
      <path d="M100 430 L170 360 L220 410 L280 350 L280 430 Z" fill="#7CC28A" />
      {/* lamp */}
      <rect x="40" y="760" width="14" height="480" fill="#555" />
      <path d="M0 700 L94 700 L74 780 L20 780 Z" fill="#FFD86A" {...LN} strokeWidth={4} />
      {/* sofa behind (right) */}
      <rect x="600" y="900" width="480" height="230" rx="40" fill="#5A7BD8" {...LN} />
      <rect x="640" y="1040" width="440" height="140" rx="26" fill="#6E8FEA" {...LN} />
      <rect x="590" y="980" width="70" height="220" rx="30" fill="#4A68C0" {...LN} />
      <rect x="0" y={FLOOR_Y} width="1080" height={1920 - FLOOR_Y} fill="#C48A5A" />
      <line x1="0" y1={FLOOR_Y} x2="1080" y2={FLOOR_Y} stroke={INK} strokeWidth={5} />
      {Array.from({length: 5}, (_, i) => <line key={i} x1="0" y1={FLOOR_Y + 130 * (i + 1)} x2="1080" y2={FLOOR_Y + 130 * (i + 1)} stroke="rgba(0,0,0,0.12)" strokeWidth={3} />)}
    </svg>
  </AbsoluteFill>
);

/** x-ray of the belly: stomach + intestines, a capsule dissolving into magnesium that gets absorbed */
const XRayGut: React.FC<{t0: number}> = ({t0}) => {
  const t = useSec();
  const frame = useCurrentFrame();
  const capY = Math.min(1, Math.max(0, (t - t0 - 0.2) / 0.9));
  const dis = Math.min(1, Math.max(0, (t - t0 - 1.2) / 0.8));
  const abs = Math.max(0, t - t0 - 1.8);
  const calm = t >= 65.4;
  const B = {stroke: '#E8F6FF', strokeWidth: 7, strokeLinecap: 'round' as const, fill: 'none'};
  const scan = 600 + ((t - t0) * 220) % 480;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <clipPath id="xg">
          <rect x="250" y="580" width="580" height="500" rx="14" />
        </clipPath>
      </defs>
      <rect x="250" y="580" width="580" height="500" rx="14" fill="#0C2340" />
      <g clipPath="url(#xg)">
        <ellipse cx="540" cy="830" rx="270" ry="260" fill="#3D6E9E" opacity={0.5} />
        {Array.from({length: 9}, (_, i) => (
          <rect key={i} x="528" y={590 + i * 54} width="24" height="38" rx="6" fill="#E8F6FF" opacity={0.75} />
        ))}
        <path d="M380 600 Q450 640 520 620 M700 600 Q630 640 560 620" {...B} opacity={0.6} />
        {/* stomach */}
        <path d="M470 640 Q440 700 470 760 Q520 830 610 800 Q680 770 660 700 Q640 660 600 690 Q570 720 540 690 Q520 660 520 630 Z" fill={calm ? '#4CD06E' : '#E88A9A'} opacity={0.75} stroke="#fff" strokeWidth={4} />
        {/* intestines */}
        <path d="M430 860 Q540 820 650 860 Q700 900 640 930 Q540 960 440 930 Q380 900 430 860 M450 900 Q540 880 630 900 M440 960 Q540 1000 640 960 Q690 990 640 1020 Q540 1050 440 1020 Q400 990 440 960" fill="none" stroke={calm ? '#9BF0B0' : '#F2B0BC'} strokeWidth={14} strokeLinecap="round" opacity={0.85} />
        {/* capsule */}
        {dis < 1 && (
          <g transform={`translate(565 ${600 + capY * 120}) rotate(30)`} opacity={1 - dis}>
            <rect x="-34" y="-16" width="68" height="32" rx="16" fill="#fff" />
            <rect x="0" y="-16" width="34" height="32" rx="16" fill="#7FD6FF" />
          </g>
        )}
        {/* magnesium particles spreading/absorbed */}
        {dis > 0 &&
          Array.from({length: 26}, (_, i) => {
            const a = (i / 26) * Math.PI * 2;
            const r = 20 + Math.min(1, abs * 0.6) * (120 + (i % 5) * 30);
            return <circle key={i} cx={565 + Math.cos(a + frame * 0.01) * r} cy={725 + Math.sin(a + frame * 0.01) * r * 0.8} r={9} fill="#FFE45C" opacity={Math.max(0, 1 - abs * 0.18)} style={{filter: 'drop-shadow(0 0 6px #FFB020)'}} />;
          })}
        <rect x="250" y={scan} width="580" height="8" fill="#5BFF9A" opacity={0.8} />
      </g>
      <rect x="250" y="580" width="580" height="500" rx="14" fill="none" stroke="#9AA6B2" strokeWidth={18} />
      <rect x="250" y="580" width="580" height="500" rx="14" fill="none" stroke={INK} strokeWidth={5} />
      <rect x="470" y="1078" width="140" height="34" rx="6" fill="#9AA6B2" {...LN} strokeWidth={4} />
      <text x="540" y="1104" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize="24" fill={INK}>X-RAY</text>
    </svg>
  );
};

/** big cortisol dial: needle climbs to HIGH, shakes, then the dial explodes at `boom` */
const BoomGauge: React.FC<{t0: number; high: number; boom: number}> = ({t0, high, boom}) => {
  const t = useSec();
  const frame = useCurrentFrame();
  const p = Math.min(1, Math.max(0, (t - t0) / (high - t0)));
  const shake = t > high - 0.3 && t < boom ? Math.sin(frame * 2.1) * 4 : 0;
  const ang = -80 + p * 170 + shake; // degrees from up
  const e = t - boom; // seconds since explosion
  const cx = 540;
  const cy = 820;
  const r = 320;
  const arc = (a0: number, a1: number, col: string) => {
    const pt = (a: number) => [cx + Math.sin((a * Math.PI) / 180) * r, cy - Math.cos((a * Math.PI) / 180) * r];
    const [x0, y0] = pt(a0);
    const [x1, y1] = pt(a1);
    return <path d={`M${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1}`} fill="none" stroke={col} strokeWidth={70} />;
  };
  const dial = (
    <g transform={`translate(${e < 0 ? Math.sin(frame * 3) * (p > 0.9 ? 8 : 0) : 0} 0)`}>
      <path d={`M${cx - r - 60} ${cy + 40} A${r + 60} ${r + 60} 0 0 1 ${cx + r + 60} ${cy + 40} Z`} fill="#fff" stroke={INK} strokeWidth={8} />
      {arc(-90, -30, '#4CD06E')}
      {arc(-30, 30, '#FFC83D')}
      {arc(30, 90, '#E8463A')}
      <text x={cx - r + 10} y={cy + 20} fontFamily="Montserrat" fontWeight={900} fontSize="44" fill={INK}>LOW</text>
      <text x={cx + r - 150} y={cy + 20} fontFamily="Montserrat" fontWeight={900} fontSize="48" fill="#E8463A">HIGH</text>
      <g transform={`rotate(${ang} ${cx} ${cy})`}>
        <path d={`M${cx - 14} ${cy} L${cx} ${cy - r + 20} L${cx + 14} ${cy} Z`} fill={INK} />
      </g>
      <circle cx={cx} cy={cy} r="34" fill={INK} />
      <text x={cx} y={cy + 110} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize="60" fill={INK}>KORTISOL</text>
    </g>
  );
  if (e < 0) {
    return (
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
        {dial}
        {p > 0.92 && (
          <text x={cx + 120} y={cy - 330} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={110 + Math.abs(Math.sin(frame * 0.9)) * 24} fill="#E8463A" stroke={INK} strokeWidth={8} paintOrder="stroke" transform={`rotate(-8 ${cx + 120} ${cy - 330})`}>
            HIGH!!!
          </text>
        )}
      </svg>
    );
  }
  // explosion
  const k = Math.min(1, e / 0.5);
  return (
    <>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {/* fireball */}
        <g transform={`translate(${cx} ${cy - 100}) scale(${0.3 + k * 1.3}) rotate(${e * 40})`} opacity={Math.max(0, 1 - Math.max(0, e - 0.6) * 1.2)}>
          <path d={Array.from({length: 24}, (_, i) => {
            const a = (i / 24) * Math.PI * 2;
            const rr = i % 2 ? 230 : 420;
            return `${i ? 'L' : 'M'}${Math.cos(a) * rr} ${Math.sin(a) * rr}`;
          }).join(' ') + 'Z'} fill="#FF8A1E" stroke={INK} strokeWidth={8} />
          <path d={Array.from({length: 20}, (_, i) => {
            const a = (i / 20) * Math.PI * 2 + 0.2;
            const rr = i % 2 ? 140 : 280;
            return `${i ? 'L' : 'M'}${Math.cos(a) * rr} ${Math.sin(a) * rr}`;
          }).join(' ') + 'Z'} fill="#FFE45C" />
        </g>
        {/* flying debris (dial pieces, needle, bolts) */}
        {Array.from({length: 14}, (_, i) => {
          const a = (i / 14) * Math.PI * 2 + 0.3;
          const d = e * (700 + (i % 4) * 160);
          const x = cx + Math.cos(a) * d;
          const y = cy - 100 + Math.sin(a) * d + e * e * 900;
          const cols = ['#fff', '#4CD06E', '#FFC83D', '#E8463A', INK];
          return <rect key={i} x={x - 30} y={y - 18} width={i % 3 ? 60 : 90} height={i % 3 ? 36 : 16} rx="6" fill={cols[i % 5]} stroke={INK} strokeWidth={5} transform={`rotate(${e * 720 * (i % 2 ? 1 : -1)} ${x} ${y})`} />;
        })}
        {/* smoke puffs */}
        {Array.from({length: 8}, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          const d = 120 + e * 260;
          return <circle key={`s${i}`} cx={cx + Math.cos(a) * d} cy={cy - 100 + Math.sin(a) * d * 0.7 - e * 80} r={70 + e * 50} fill="#7A7A86" opacity={Math.max(0, 0.6 - e * 0.35)} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', transform: `scale(${0.4 + Math.min(1, e / 0.2) * 0.7})`, fontFamily: F_SANS, fontWeight: 900, fontSize: 170, color: '#FFE45C', WebkitTextStroke: `12px ${INK}`, paintOrder: 'stroke fill', textShadow: '0 10px 0 rgba(0,0,0,0.25)'}}>BOOM!</div>
      <AbsoluteFill style={{background: '#fff', opacity: Math.max(0, 1 - e / 0.25)}} />
    </>
  );
};

/* ---------- scenes ---------- */

// intro (same as before): back view at the mirror, then stretch marks, then front in the mirror
const C1 = () => (
  <Scene3 from={0} to={2.36}>
    <Room kind="bath" />
    <Mirror>
      <div style={{position: 'absolute', left: 250, top: 120, opacity: 0.9}}>
        <Aiman look="mannequin" shirt={null} expr="worried" pose="down" belly={2.3} w={300} />
      </div>
    </Mirror>
    <BathFront />
    <Jiggle>
      <div style={{position: 'absolute', left: 280, top: 560, transform: 'scaleX(1.35)'}}>
        <MannequinBack w={520} />
      </div>
    </Jiggle>
    <Pop3 at={0.3} x={110} y={880}>
      <QMark />
    </Pop3>
    <Pop3 at={0.7} x={860} y={820}>
      <QMark size={100} />
    </Pop3>
  </Scene3>
);

const C1b = () => {
  const t = useSec();
  const z = 1 + (t - 2.36) * 0.05;
  return (
    <Scene3 from={2.36} to={3.4}>
      <Room kind="bath" />
      <BathFront />
      <Jiggle strong>
        <div style={{position: 'absolute', left: -60, top: -760, transform: `scale(${z * 1.35}, ${z})`, transformOrigin: '50% 70%'}}>
          <MannequinBack w={1200} />
        </div>
      </Jiggle>
      <Pop3 at={2.4} x={300} y={600}>
        <Pill text="Stretch mark" color="red" size={48} />
      </Pop3>
    </Scene3>
  );
};

const C2 = () => {
  const t = useSec();
  const shock = t >= 5.52;
  return (
    <Scene3 from={3.4} to={7.8}>
      <Room kind="bath" />
      <Mirror>
        <Jiggle>
          <div style={{position: 'absolute', left: 190, top: 120}}>
            <Aiman look="mannequin" shirt={null} expr={shock ? 'shock' : 'normal'} pose="down" belly={2.3} w={420} />
          </div>
        </Jiggle>
      </Mirror>
      <BathFront />
      <Pop3 at={3.92} x={60} y={420}>
        <Pill text="Dada londeh" color="red" />
      </Pop3>
      <Pop3 at={6.17} x={640} y={720}>
        <Pill text="Perut ke depan" color="red" />
      </Pop3>
      <Pop3 at={6.82} x={60} y={860}>
        <Badge label="MACAM MENGANDUNG">
          <svg width="96" height="96" viewBox="0 0 96 96">
            <ellipse cx="48" cy="40" rx="26" ry="30" fill="#E8463A" stroke="#1F2033" strokeWidth={5} />
            <path d="M48 70 Q40 82 50 92" fill="none" stroke="#1F2033" strokeWidth={3} />
          </svg>
        </Badge>
      </Pop3>
    </Scene3>
  );
};

// gym: treadmill (brisk walk) → skipping
const C3 = () => {
  const t = useSec();
  const skip = t >= 13.44;
  return (
    <Scene3 from={7.8} to={15.34}>
      <GymFull />
      {skip ? <Pose file="skipping" aspect={A.skipping} x={290} w={500} dy={0} bounce={0.42} /> : <Pose file="treadmill" aspect={A.treadmill} x={230} w={600} />}
      <Pop3 at={10.44} x={620} y={200}>
        <Pill text="Exercise ✓" />
      </Pop3>
      <Pop3 at={11.4} x={620} y={290}>
        <Pill text="Brisk walk ✓" />
      </Pop3>
      <Pop3 at={12.38} x={620} y={380}>
        <Pill text="Dumbbell ✓" />
      </Pop3>
      <Pop3 at={13.44} x={620} y={470}>
        <Pill text="Skipping ✓" />
      </Pop3>
    </Scene3>
  );
};

// kitchen: eating (chicken breast, water)
const C4 = () => (
  <Scene3 from={15.34} to={22.7}>
    <Room kind="kitchen" />
    <Pose file="makan" aspect={A.makan} x={250} w={600} />
    <Pop3 at={16.12} x={40} y={200}>
      <Pill text="Jaga makan ✓" />
    </Pop3>
    <Pop3 at={17.02} x={560} y={200}>
      <Pill text="Makan 1x sehari" color="navy" />
    </Pop3>
    <Pop3 at={18.84} x={40} y={290}>
      <Pill text="Dada ayam 600g" />
    </Pop3>
    <Pop3 at={21.12} x={600} y={290}>
      <Pill text="Air masak 3L" />
    </Pop3>
  </Scene3>
);

// "Tapi kenapa masih jadi macam ni?!"
const C5 = () => (
  <Scene3 from={22.7} to={25.26}>
    <Room kind="bath" />
    <BathFront />
    <Pose file="panik" aspect={A.panik} x={280} w={520} dy={-170} shake />
    <Pop3 at={23.1} x={100} y={300}>
      <QMark size={150} />
    </Pop3>
    <Pop3 at={23.1} x={820} y={340}>
      <QMark size={120} />
    </Pop3>
    <Pop3 at={23.72} x={330} y={200}>
      <Pill text="Kenapa?!" color="red" size={54} />
    </Pop3>
  </Scene3>
);

// cortisol shooting up → needle hits HIGH → BOOM
const C6 = () => {
  const t = useSec();
  const e = t - 27.74;
  const sh = e > 0 && e < 0.6 ? `translate(${Math.sin(t * 95) * 22 * (1 - e / 0.6)}px, ${Math.cos(t * 80) * 16 * (1 - e / 0.6)}px)` : undefined;
  return (
    <Scene3 from={25.26} to={28.68}>
      <AbsoluteFill style={{transform: sh}}>
        <Room kind="clinic" />
        <BoomGauge t0={25.6} high={27.3} boom={27.74} />
        {t < 27.74 && (
          <Pop3 at={26.18} x={360} y={300} until={26.95}>
            <Pill text="Kortisol ↑" color="red" size={54} />
          </Pop3>
        )}
        <Pop3 at={27.74} x={560} y={1060}>
          <Pill text="Melonjak!" color="red" size={50} />
        </Pop3>
      </AbsoluteFill>
    </Scene3>
  );
};

// office
const C7 = () => (
  <Scene3 from={28.68} to={33.66}>
    <OfficeFull />
    <Pose file="office" aspect={A.office} x={90} w={900} dy={10} shake />
    <Pop3 at={32.06} x={60} y={200}>
      <Pill text="Stres" color="red" />
    </Pop3>
    <Pop3 at={32.62} x={600} y={200}>
      <Pill text="Kerja banyak!" color="red" />
    </Pop3>
  </Scene3>
);

// living room: wife nagging
const C8 = () => (
  <Scene3 from={33.66} to={35.96}>
    <LivingRoom />
    <Pose file="bini" aspect={A.bini} x={100} w={860} />
    <Pop3 at={34.68} x={560} y={200}>
      <Pill text="Kena bebel!" color="red" />
    </Pop3>
  </Scene3>
);

// salary gone before month end
const C9 = () => (
  <Scene3 from={35.96} to={39.06}>
    <LivingRoom />
    <Pose file="wallet" aspect={A.wallet} x={300} w={460} shake />
    <Pop3 at={36.5} x={800} y={300}>
      <Calendar n="15" size={170} />
    </Pop3>
    <Pop3 at={38.4} x={80} y={260}>
      <Pill text="Gaji habis!" color="red" size={50} />
    </Pop3>
  </Scene3>
);

// Stres! Stres! Stres! — three fast cuts
const C10 = () => {
  const t = useSec();
  const k = t < 39.82 ? 0 : t < 40.42 ? 1 : 2;
  return (
    <Scene3 from={39.06} to={41.24}>
      {k === 0 && (
        <>
          <OfficeFull />
          <Pose file="office" aspect={A.office} x={90} w={900} dy={10} shake />
        </>
      )}
      {k === 1 && (
        <>
          <LivingRoom />
          <Pose file="bini" aspect={A.bini} x={100} w={860} />
        </>
      )}
      {k === 2 && (
        <>
          <LivingRoom />
          <Pose file="wallet" aspect={A.wallet} x={300} w={460} shake />
        </>
      )}
      <Pop3 at={39.06} x={230} y={180} until={39.82}>
        <Stamp text="STRES!" />
      </Pop3>
      <Pop3 at={39.82} x={230} y={180} until={40.42}>
        <Stamp text="STRES!" rot={6} />
      </Pop3>
      <Pop3 at={40.42} x={230} y={180}>
        <Stamp text="STRES!" rot={-4} />
      </Pop3>
    </Scene3>
  );
};

// "Sebab tu kortisol melonjak!"
const C11 = () => {
  const t = useSec();
  return (
    <Scene3 from={41.24} to={43.3}>
      <Room kind="clinic" />
      <Pose file="panik" aspect={A.panik} x={110} w={480} shake />
      <div style={{position: 'absolute', left: 620, top: 520}}>
        <Gauge p={Math.min(1, 0.5 + Math.max(0, t - 41.6) * 0.8)} size={360} />
      </div>
      <Pop3 at={41.88} x={600} y={300}>
        <Pill text="Kortisol ↑↑" color="red" size={48} />
      </Pop3>
    </Scene3>
  );
};

// HPA axis x-ray (like before)
const C12 = () => (
  <Scene3 from={43.3} to={49.44}>
    <XRayRoom />
    <Pose file="panik" aspect={A.panik} x={290} w={500} />
    <XRayPanel t0={43.3} on={[44.92, 45.52, 46.26, 47.52]} />
    <Pop3 at={44.92} x={600} y={410}>
      <Pill text="Hipotalamus" color="navy" size={32} />
    </Pop3>
    <Pop3 at={45.52} x={160} y={590}>
      <Pill text="Pituitari" color="navy" size={32} />
    </Pop3>
    <Pop3 at={46.26} x={630} y={900}>
      <Pill text="Adrenal" color="navy" size={32} />
    </Pop3>
    <Pop3 at={47.52} x={360} y={220}>
      <Pill text="HPA axis" color="red" />
    </Pop3>
  </Scene3>
);

// works well with enough magnesium
const C13 = () => (
  <Scene3 from={49.44} to={53.32}>
    <Room kind="clinic" />
    <Pop3 at={49.6} x={140} y={360}>
      <Gears w={420} />
    </Pop3>
    <div style={{position: 'absolute', left: 760, top: 420}}>
      <MgMeter level={0.9} />
    </div>
    <Pop3 at={50.56} x={160} y={820}>
      <Pill text="Berfungsi baik" />
    </Pop3>
    <Pop3 at={51.74} x={160} y={920}>
      <Pill text="Cukup magnesium" />
    </Pop3>
    <Pop3 at={52.56} x={60} y={1040}>
      <Badge label="CAS PENUH">
        <Icon kind="battery" />
      </Badge>
    </Pop3>
  </Scene3>
);

// food alone won't be enough (eating render again)
const C14 = () => (
  <Scene3 from={53.32} to={56.32}>
    <Room kind="kitchen" />
    <Pose file="makan" aspect={A.makan} x={330} w={580} />
    <div style={{position: 'absolute', left: 50, top: 420}}>
      <MgMeter level={0.22} />
    </div>
    <Pop3 at={54.24} x={560} y={200}>
      <Pill text="Makanan je?" color="white" />
    </Pop3>
    <Pop3 at={55.56} x={560} y={290}>
      <Pill text="Takkan cukup!" color="red" />
    </Pop3>
  </Scene3>
);

// product
const C15 = () => {
  const t = useSec();
  return (
    <Scene3 from={56.32} to={62.16}>
      <Room kind="clinic" />
      <div style={{position: 'absolute', left: 330, top: 430}}>
        <Produk w={340} />
      </div>
      <div style={{position: 'absolute', left: 60, top: 420}}>
        <MgMeter level={t < 60.36 ? 0.25 : Math.min(0.95, 0.25 + (t - 60.36) * 0.6)} />
      </div>
      <Pop3 at={58.12} x={280} y={260}>
        <Pill text="Magnesium bisglycinate" color="navy" size={34} />
      </Pop3>
      <Pop3 at={59.14} x={760} y={440}>
        <Pill text="NHF" />
      </Pop3>
      <Pop3 at={60.36} x={700} y={560}>
        <Pill text="Top up!" size={52} />
      </Pop3>
    </Scene3>
  );
};

// x-ray of the belly: absorbed easily, no upset stomach
const C16 = () => (
  <Scene3 from={62.16} to={66.48}>
    <XRayRoom />
    <Pose file="panik" aspect={A.panik} x={290} w={500} />
    <XRayGut t0={62.16} />
    <Pop3 at={63.9} x={560} y={300}>
      <Pill text="Senang diserap" />
    </Pop3>
    <Pop3 at={65.66} x={560} y={400}>
      <Pill text="Tak meragam ✓" />
    </Pop3>
  </Scene3>
);

const Toss: React.FC<{children: React.ReactNode}> = ({children}) => {
  const frame = useCurrentFrame();
  return <div style={{position: 'absolute', left: 140, top: 240, transform: `rotate(${Math.sin(frame * 0.09) * 2.5}deg) scale(${1 + Math.sin(frame * 0.12) * 0.01})`, transformOrigin: '50% 50%'}}>{children}</div>;
};

// one capsule before bed (top-down bed render)
const C17 = () => (
  <Scene3 from={66.48} to={68.58}>
    <AbsoluteFill style={{background: 'repeating-linear-gradient(90deg, #A8744A 0 150px, #9A6A42 150px 300px)'}} />
    <Toss>
      <Img src={staticFile('magnesium3/tidur.png')} style={{width: 800, height: 800 * A.tidur, filter: 'drop-shadow(0 20px 20px rgba(0,0,0,0.35))'}} />
    </Toss>
    <AbsoluteFill style={{background: 'rgba(20,20,70,0.12)'}} />
    <Pop3 at={66.98} x={280} y={150}>
      <Pill text="1 biji sehari" size={46} />
    </Pop3>
    <Pop3 at={67.64} x={60} y={1040}>
      <Badge label="SEBELUM TIDUR">
        <Icon kind="moon" />
      </Badge>
    </Pop3>
  </Scene3>
);

// 500mg
const C18 = () => (
  <Scene3 from={68.58} to={71.44}>
    <Room kind="bedroom" />
    <div style={{position: 'absolute', left: 150, top: 470}}>
      <Produk w={320} />
    </div>
    <Pop3 at={69.34} x={540} y={420}>
      <div style={{background: '#fff', border: '8px solid #33B25B', color: '#33B25B', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 120, padding: '0 30px', borderRadius: 22, transform: 'rotate(-6deg)'}}>500mg</div>
    </Pop3>
    <Pop3 at={70.4} x={600} y={640}>
      <Pill text="Magnesium" color="navy" />
    </Pop3>
  </Scene3>
);

// the user's screenshot (smaller, pops in with a sound): adult men need 400–420mg/day
const SS_AT = 71.6;
const C19 = () => {
  const t = useSec();
  const frame = useCurrentFrame();
  const age = frame - SS_AT * 30;
  const sc = age < 0 ? 0 : age < 4 ? 0.3 + (age / 4) * 0.8 : age < 8 ? 1.1 - ((age - 4) / 4) * 0.1 : 1;
  const hl = Math.min(1, Math.max(0, (t - 72.2) / 0.5));
  const w = 800;
  const h = w * (774 / 1320);
  return (
    <Scene3 from={71.44} to={77.1}>
      <Room kind="clinic" />
      <AbsoluteFill style={{background: 'rgba(20,24,40,0.55)'}} />
      {age >= 0 && (
        <div style={{position: 'absolute', left: 140, top: 470, width: w, height: h, borderRadius: 22, overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.5)', border: '5px solid #fff', transform: `scale(${sc}) translateY(${Math.sin(frame * 0.08) * 4}px)`}}>
          <Img src={staticFile('magnesium3/ss.jpg')} style={{width: w, height: h}} />
          <div style={{position: 'absolute', left: 38, top: 0.565 * h, width: (w - 110) * hl, height: 0.085 * h, border: '5px solid #FFD23A', borderRadius: 12, boxShadow: '0 0 24px rgba(255,210,58,0.7)'}} />
        </div>
      )}
      <Pop3 at={73.1} x={330} y={1000}>
        <Pill text="400–420mg sehari" size={46} />
      </Pop3>
    </Scene3>
  );
};

// promo
const C20 = () => (
  <Scene3 from={77.1} to={MAGNESIUM3_S + 1}>
    <Room kind="store" />
    <div style={{position: 'absolute', left: 90, top: 560}}>
      <Produk w={260} />
    </div>
    <Pop3 at={78.02} x={760} y={300}>
      <PromoSign />
    </Pop3>
    <Pop3 at={79.68} x={430} y={520}>
      <BeliBag size={340} />
    </Pop3>
    <Pop3 at={80.08} x={530} y={920}>
      <DownArrow />
    </Pop3>
    <Pop3 at={80.48} x={360} y={300}>
      <Pill text="Harga berapa?" />
    </Pop3>
  </Scene3>
);

export const Magnesium3Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <C1 />
      <C1b />
      <C2 />
      <C3 />
      <C4 />
      <C5 />
      <C6 />
      <C7 />
      <C8 />
      <C9 />
      <C10 />
      <C11 />
      <C12 />
      <C13 />
      <C14 />
      <C15 />
      <C16 />
      <C17 />
      <C18 />
      <C19 />
      <C20 />
      <Caption3 words={words} good={GOOD} bad={BAD} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('magnesium3/voice.mp3')} />
      <Sequence from={Math.round(27.74 * 30)} durationInFrames={50}>
        <Audio src={staticFile('magnesium3/boom.mp3')} volume={0.8} />
      </Sequence>
      <Sequence from={Math.round(SS_AT * 30)} durationInFrames={10}>
        <Audio src={staticFile('magnesium3/pop.mp3')} volume={0.9} />
      </Sequence>
    </AbsoluteFill>
  );
};
