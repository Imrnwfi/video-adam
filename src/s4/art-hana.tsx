// Style 4 art for the Hana Femme story (Nenek, Daniel, Aina): kampung yard with rambutan treehouse,
// durian orchard, night bedroom with egg cartons, speaker, motorbike, door, shed + old car, padi store,
// firewood pile, then the product half: pH scale, soap + bacteria, pink podium with petals, bottles,
// foam, ingredient chips, shop card + buyer review cards with highlights.
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_SANS, INK} from '../s3/ui3';

const L = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const cl = (x: number) => Math.min(1, Math.max(0, x));
const easeO = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const back = (x: number) => {
  const k = cl(x);
  return 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
};
export const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return [f / fps, f] as const;
};
const FULL = {position: 'absolute' as const, left: 0, top: 0};
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export type Tod = 'day' | 'morning' | 'dusk' | 'night';
const SKY: Record<Tod, [string, string]> = {
  day: ['#8FD0FF', '#E6F6FF'],
  morning: ['#FFC98F', '#FFF1D6'],
  dusk: ['#FF8F6B', '#FFD49A'],
  night: ['#0F1636', '#2B3768'],
};

const Stars: React.FC = () => {
  const [, f] = useT();
  return (
    <g>
      {Array.from({length: 40}, (_, i) => (
        <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 50) * 700} r={2 + rnd(i + 9) * 3} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(f * 0.05 + i))} />
      ))}
      <circle cx={860} cy={200} r={70} fill="#FFF6C8" />
      <circle cx={890} cy={180} r={62} fill={SKY.night[0]} opacity={0.0} />
    </g>
  );
};

/* ---------- rambutan tree (+ optional treehouse) ---------- */
export const RambutanTree: React.FC<{x: number; y: number; s?: number; hutAt?: number; paintAt?: number; frondAt?: number; slipper?: boolean; hitAt?: number}> = ({x, y, s = 1, hutAt, paintAt, frondAt, slipper, hitAt}) => {
  const [t, f] = useT();
  const sway = Math.sin(f * 0.04) * 2;
  const hutK = hutAt === undefined ? 0 : easeO((t - hutAt) / 1.6);
  const paintK = paintAt === undefined ? 0 : cl((t - paintAt) / 1.8);
  const frondK = frondAt === undefined ? 0 : cl((t - frondAt) / 0.9);
  const hitShake = hitAt !== undefined && t > hitAt && t < hitAt + 0.5 ? Math.sin((t - hitAt) * 80) * 10 * (1 - (t - hitAt) / 0.5) : 0;
  const wood = '#B8784A';
  const green = '#4F9E4B';
  const mix = (a: string, b: string, k: number) => {
    const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
    const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
    return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(',')})`;
  };
  const wall = mix(wood, green, paintK);
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sway} 0 0)`}>
      <path d="M-40 0 Q-30 -300 -20 -520 L30 -520 Q40 -300 50 0 Z" fill="#7A4B2A" {...L} />
      <path d="M0 -430 Q-120 -470 -200 -440" fill="none" stroke="#7A4B2A" strokeWidth={26} strokeLinecap="round" />
      {[
        [-150, -640, 190],
        [60, -700, 210],
        [-20, -820, 200],
        [180, -560, 150],
        [-230, -540, 140],
      ].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 ? '#3F8F45' : '#4FA35A'} {...L} />
      ))}
      {Array.from({length: 22}, (_, i) => (
        <g key={i} transform={`translate(${-260 + rnd(i) * 480} ${-860 + rnd(i + 30) * 380})`}>
          <circle r={14} fill="#E23B3B" stroke={INK} strokeWidth={3} />
          <path d="M-14 0 l-6 -3 M14 0 l6 -3 M0 -14 l0 -6 M0 14 l0 6" stroke="#B82020" strokeWidth={3} />
        </g>
      ))}
      {hutK > 0 && (
        <g transform={`translate(-130 ${-440 + hitShake}) scale(${hutK})`}>
          <rect x={-150} y={-10} width={300} height={24} fill="#8A5A3A" {...L} />
          <rect x={-130} y={-170} width={260} height={160} fill={wall} {...L} />
          {Array.from({length: 6}, (_, i) => <line key={i} x1={-130 + i * 44} y1={-170} x2={-130 + i * 44} y2={-10} stroke="rgba(0,0,0,0.25)" strokeWidth={4} />)}
          <rect x={-40} y={-130} width={80} height={120} fill="#3A2416" {...L} />
          <path d="M-170 -160 L0 -260 L170 -160 Z" fill={mix('#7A3B2A', '#3F7A3A', paintK)} {...L} />
          {frondK > 0 &&
            [-140, -80, -20, 40, 100].map((dx, i) => (
              <g key={i} transform={`translate(${dx} ${-230 + (1 - easeO(frondK * 1.5 - i * 0.1)) * -300})`}>
                <path d="M0 0 Q60 -30 130 40" fill="none" stroke="#5C8A2E" strokeWidth={8} />
                {Array.from({length: 8}, (_, k) => (
                  <path key={k} d={`M${k * 16} ${k * 4 - 8} l-6 34 M${k * 16} ${k * 4 - 8} l14 30`} stroke="#6FA83A" strokeWidth={6} strokeLinecap="round" />
                ))}
              </g>
            ))}
          {paintAt !== undefined && paintK > 0 && paintK < 1 && <rect x={-130 + paintK * 260 - 10} y={-175} width={20} height={170} fill="#7CD67A" opacity={0.6} />}
        </g>
      )}
      {slipper && (
        <g transform="translate(130 -600) rotate(-25)">
          <path d="M0 0 C-10 -40 40 -50 40 -10 L36 60 C34 80 4 80 2 60 Z" fill="#FF7EB3" {...L} />
          <path d="M6 10 Q20 -6 34 10" fill="none" stroke="#fff" strokeWidth={6} />
        </g>
      )}
    </g>
  );
};

/* ---------- kampung yard: house, tree, optional rope bridge, clothesline ---------- */
export const Yard: React.FC<{
  tod: Tod;
  tree?: boolean;
  hutAt?: number;
  paintAt?: number;
  frondAt?: number;
  slipper?: boolean;
  ropeAt?: number;
  line?: boolean;
  hitAt?: number;
  house?: boolean;
  litWindow?: boolean;
}> = ({tod, tree = true, hutAt, paintAt, frondAt, slipper, ropeAt, line, hitAt, house = true, litWindow}) => {
  const [t, f] = useT();
  const [a, b] = SKY[tod];
  const ropeK = ropeAt === undefined ? 0 : easeO((t - ropeAt) / 1.4);
  const night = tod === 'night';
  return (
    <AbsoluteFill style={{background: `linear-gradient(${a}, ${b} 62%)`}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        {night ? <Stars /> : <circle cx={tod === 'dusk' ? 540 : 860} cy={tod === 'dusk' ? 900 : 230} r={tod === 'dusk' ? 120 : 80} fill={tod === 'dusk' ? '#FFB36B' : '#FFF3B0'} opacity={0.9} />}
        {!night &&
          [0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${((i * 420 + f * (0.6 + i * 0.2)) % 1400) - 200} ${140 + i * 90})`}>
              <ellipse cx={0} cy={0} rx={90} ry={34} fill="#fff" opacity={0.85} />
              <ellipse cx={50} cy={-18} rx={60} ry={30} fill="#fff" opacity={0.85} />
            </g>
          ))}
        {/* far palms */}
        {[150, 520, 980].map((x, i) => (
          <g key={x} transform={`translate(${x} 1000) scale(0.55)`} opacity={0.55}>
            <path d="M0 400 Q14 200 6 0" fill="none" stroke={night ? '#1B2440' : '#6B8A5A'} strokeWidth={26} />
            {Array.from({length: 6}, (_, k) => (
              <path key={k} transform={`translate(6 0) rotate(${k * 60 + Math.sin(f * 0.05 + i) * 6})`} d="M0 0 Q90 -40 180 20 Q90 0 0 0 Z" fill={night ? '#1B2440' : '#6B9A5A'} />
            ))}
          </g>
        ))}
        <rect x="0" y="1240" width="1080" height="680" fill={night ? '#1E3A2A' : '#8CC46A'} />
        <line x1="0" y1="1240" x2="1080" y2="1240" stroke={INK} strokeWidth={5} />
        {house && (
          <g>
            {[30, 170, 310].map((x) => <rect key={x} x={x} y={1060} width={28} height={180} fill="#6A3F22" {...L} strokeWidth={4} />)}
            <rect x={-60} y={560} width={460} height={500} fill={night ? '#6E4A30' : '#B8784A'} {...L} strokeWidth={6} />
            {Array.from({length: 6}, (_, i) => <line key={i} x1={-60 + i * 80} y1={560} x2={-60 + i * 80} y2={1060} stroke="rgba(0,0,0,0.25)" strokeWidth={6} />)}
            <path d="M-120 590 L170 330 L470 590 Z" fill={night ? '#4A2418' : '#7A3B2A'} {...L} strokeWidth={6} />
            <rect x={220} y={640} width={150} height={190} fill={night || litWindow ? '#FFD86A' : '#4A2A18'} {...L} />
            <line x1={295} y1={640} x2={295} y2={830} stroke={INK} strokeWidth={5} />
            <rect x={40} y={700} width={120} height={150} fill={night ? '#FFD86A' : '#4A2A18'} {...L} />
          </g>
        )}
        {line && (
          <g>
            <line x1={480} y1={1240} x2={480} y2={900} stroke="#6A3F22" strokeWidth={14} />
            <line x1={1040} y1={1240} x2={1040} y2={900} stroke="#6A3F22" strokeWidth={14} />
            <path d="M480 910 Q760 950 1040 910" fill="none" stroke="#444" strokeWidth={4} />
            {[0, 1, 2].map((i) => {
              const x = 560 + i * 150;
              const w = Math.sin(f * 0.15 + i) * 8;
              return <path key={i} d={`M${x} ${925 + i * 3} L${x + 110} ${925 + i * 3} L${x + 110 + w} ${1060} L${x + w} ${1060} Z`} fill={['#F2A65A', '#7C9CE0', '#E9748E'][i]} {...L} strokeWidth={4} />;
            })}
          </g>
        )}
        {tree && <RambutanTree x={860} y={1240} s={0.95} hutAt={hutAt} paintAt={paintAt} frondAt={frondAt} slipper={slipper} hitAt={hitAt} />}
        {ropeK > 0 && (
          <g>
            <clipPath id="ropeclip">
              <rect x={360} y={0} width={380 * ropeK} height={1920} />
            </clipPath>
            <g clipPath="url(#ropeclip)">
              <path d="M370 720 Q550 860 700 830" fill="none" stroke="#C8A060" strokeWidth={7} />
              <path d="M370 680 Q550 800 700 780" fill="none" stroke="#C8A060" strokeWidth={5} />
              {Array.from({length: 9}, (_, i) => {
                const u = i / 8;
                const px = 370 + u * 330;
                const py = (1 - u) * (1 - u) * 720 + 2 * (1 - u) * u * 860 + u * u * 830;
                return <rect key={i} x={px - 12} y={py - 6} width={24} height={14} fill="#9A6A3A" stroke={INK} strokeWidth={3} />;
              })}
            </g>
          </g>
        )}
        {night && <rect x={0} y={0} width={1080} height={1920} fill="rgba(10,14,50,0.25)" />}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- durian orchard in perspective; a durian drops at the far end ---------- */
export const Orchard: React.FC<{dropAt: number}> = ({dropAt}) => {
  const [t, f] = useT();
  const k = easeO((t - dropAt) / 0.5);
  const rows = Array.from({length: 7}, (_, i) => i);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#9FD8FF, #E9F7FF 45%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        <rect x={0} y={860} width={1080} height={1060} fill="#7DB85A" />
        <path d="M470 860 L610 860 L1000 1920 L80 1920 Z" fill="#C9A86A" opacity={0.8} />
        {rows
          .slice()
          .reverse()
          .map((i) => {
            const z = 1 - i / 7;
            const y = 860 + Math.pow(z, 2.2) * 1000;
            const s = 0.18 + Math.pow(z, 2.2) * 1.3;
            return [-1, 1].map((side) => (
              <g key={`${i}${side}`} transform={`translate(${540 + side * (100 + 520 * Math.pow(z, 2))} ${y}) scale(${s})`}>
                <rect x={-22} y={-420} width={44} height={420} fill="#6A4426" {...L} />
                <ellipse cx={0} cy={-500} rx={200} ry={170} fill={i % 2 ? '#3F8F45' : '#4FA35A'} {...L} />
                {[-80, 40, -10].map((dx, q) => (
                  <g key={q} transform={`translate(${dx} ${-420 + q * 18})`}>
                    <ellipse rx={26} ry={32} fill="#9BB53A" stroke={INK} strokeWidth={4} />
                    <path d="M-20 -10 l-8 -4 M20 -10 l8 -4 M-22 12 l-8 4 M22 12 l8 4" stroke={INK} strokeWidth={3} />
                  </g>
                ))}
              </g>
            ));
          })}
        {/* the falling durian at the far end */}
        <g transform={`translate(540 ${t < dropAt ? 790 : 790 + k * 60}) rotate(${k * 160})`}>
          <ellipse rx={20} ry={24} fill="#A8C23A" stroke={INK} strokeWidth={4} />
          <path d="M-16 -8 l-7 -4 M16 -8 l7 -4 M-16 10 l-7 4 M16 10 l7 4 M0 -24 l0 -8" stroke={INK} strokeWidth={3} />
        </g>
        {t > dropAt + 0.4 &&
          [0, 1, 2, 3].map((i) => {
            const d = ((t - dropAt - 0.4) * 0.7 + i * 0.25) % 1;
            const y = 840 + d * 520;
            const w = 60 + d * 480;
            return <path key={i} d={`M${540 - w / 2} ${y} q${w / 8} -30 ${w / 4} 0 q${w / 8} 30 ${w / 4} 0 q${w / 8} -30 ${w / 4} 0 q${w / 8} 30 ${w / 4} 0`} fill="none" stroke="#C6E24A" strokeWidth={6 + d * 10} strokeLinecap="round" opacity={(1 - d) * 0.9} />;
          })}
        {Array.from({length: 10}, (_, i) => (
          <path key={i} transform={`translate(${(rnd(i) * 1080 + f * 0.5) % 1080} ${880 + rnd(i + 3) * 200})`} d="M0 0 l6 -18 l6 18" fill="none" stroke="#5E9A3E" strokeWidth={3} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- night wooden bedroom (egg cartons appear on the wall) ---------- */
export const Bilik: React.FC<{cartonAt?: number; dark?: number; mattress?: boolean}> = ({cartonAt, dark = 0.25, mattress = true}) => {
  const [t] = useT();
  const cols = 6;
  const rows = 6;
  return (
    <AbsoluteFill style={{background: 'repeating-linear-gradient(90deg, #9A6A44 0 90px, #8A5C3A 90px 180px)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        {/* window */}
        <rect x={720} y={300} width={260} height={320} fill="#1B2550" {...L} strokeWidth={8} />
        <circle cx={880} cy={380} r={40} fill="#FFF6C8" />
        <line x1={850} y1={300} x2={850} y2={620} stroke={INK} strokeWidth={6} />
        <path d="M700 290 Q760 460 720 640 L690 640 L690 290 Z" fill="#E9A0B0" {...L} strokeWidth={4} />
        {cartonAt !== undefined &&
          Array.from({length: cols * rows}, (_, i) => {
            const c = i % cols;
            const r = Math.floor(i / cols);
            if (c >= 4 && r <= 2) return null; // keep the window clear
            const at = cartonAt + ((c + r * 2) % 12) * 0.16;
            if (t < at) return null;
            const s = back((t - at) / 0.25);
            const x = 40 + c * 168;
            const y = 220 + r * 170;
            return (
              <g key={i} transform={`translate(${x + 80} ${y + 80}) scale(${s}) rotate(${(rnd(i) - 0.5) * 6})`}>
                <rect x={-80} y={-80} width={160} height={160} rx={6} fill="#D9C7A6" stroke="#8A7656" strokeWidth={4} />
                {Array.from({length: 9}, (_, k) => (
                  <circle key={k} cx={-50 + (k % 3) * 50} cy={-50 + Math.floor(k / 3) * 50} r={20} fill="#C8B38E" stroke="#9A8664" strokeWidth={3} />
                ))}
              </g>
            );
          })}
        <rect x={0} y={1240} width={1080} height={680} fill="#6E4A2C" />
        {Array.from({length: 5}, (_, i) => <line key={i} x1={0} y1={1240 + 130 * (i + 1)} x2={1080} y2={1240 + 130 * (i + 1)} stroke="rgba(0,0,0,0.2)" strokeWidth={4} />)}
        <line x1={0} y1={1240} x2={1080} y2={1240} stroke={INK} strokeWidth={5} />
        {mattress && (
          <g>
            <rect x={540} y={1150} width={520} height={110} rx={20} fill="#F4F0E6" {...L} />
            {Array.from({length: 8}, (_, i) => <line key={i} x1={560 + i * 64} y1={1150} x2={560 + i * 64} y2={1260} stroke="#7C9CE0" strokeWidth={6} opacity={0.6} />)}
            <rect x={900} y={1110} width={130} height={60} rx={24} fill="#fff" {...L} />
          </g>
        )}
      </svg>
      <AbsoluteFill style={{background: `rgba(12,16,60,${dark})`}} />
    </AbsoluteFill>
  );
};

/* ---------- bluetooth speaker with waveform (stuck = glitch loop) ---------- */
export const Speaker: React.FC<{t0: number; stuckAt?: number; size?: number}> = ({t0, stuckAt = 999, size = 460}) => {
  const [t, f] = useT();
  const stuck = t >= stuckAt;
  const jit = stuck ? (rnd(Math.floor(f / 2)) - 0.5) * 14 : 0;
  const on = t >= t0;
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 400 560" style={{overflow: 'visible', transform: `translateX(${jit}px)`}}>
      {on &&
        Array.from({length: 14}, (_, i) => {
          const h = stuck ? 30 + (i % 4) * 28 : 20 + Math.abs(Math.sin(f * 0.35 + i * 0.9)) * 120;
          return <rect key={i} x={20 + i * 26} y={120 - h / 2} width={16} height={h} rx={8} fill={stuck ? '#FF5446' : '#6FE3FF'} stroke={INK} strokeWidth={3} />;
        })}
      <rect x={60} y={220} width={280} height={320} rx={40} fill="#2B3350" {...L} strokeWidth={7} />
      <circle cx={200} cy={340} r={80 + (on ? Math.abs(Math.sin(f * 0.5)) * 6 : 0)} fill="#1A1F33" stroke="#5A6488" strokeWidth={8} />
      <circle cx={200} cy={340} r={30} fill="#5A6488" />
      <circle cx={200} cy={480} r={16} fill={on ? (stuck ? '#FF5446' : '#4CD06E') : '#555'} />
      {stuck && (
        <g transform={`translate(330 230) rotate(${f * 12})`}>
          <path d="M-34 0 A34 34 0 1 1 0 34" fill="none" stroke="#FFD84A" strokeWidth={10} strokeLinecap="round" />
          <path d="M-8 24 L4 36 L-10 46" fill="none" stroke="#FFD84A" strokeWidth={10} strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};

/* ---------- kapcai motorbike that won't start ---------- */
export const Motor: React.FC<{size?: number}> = ({size = 720}) => {
  const [t, f] = useT();
  const sh = Math.sin(f * 2.1) * 4;
  return (
    <svg width={size} height={size * 0.75} viewBox="0 0 600 450" style={{overflow: 'visible'}}>
      {[0, 1, 2, 3].map((i) => {
        const d = ((t * 1.4 + i / 4) % 1);
        return <circle key={i} cx={40 - d * 160} cy={330 - d * 60} r={18 + d * 50} fill="#9AA0AA" opacity={(1 - d) * 0.75} />;
      })}
      <g transform={`translate(0 ${sh})`}>
        <circle cx={130} cy={360} r={70} fill="#2A2A2A" {...L} />
        <circle cx={130} cy={360} r={28} fill="#B8C2CC" />
        <circle cx={470} cy={360} r={70} fill="#2A2A2A" {...L} />
        <circle cx={470} cy={360} r={28} fill="#B8C2CC" />
        <path d="M110 300 L230 220 L380 220 L470 300 L400 330 L200 330 Z" fill="#E8463A" {...L} />
        <rect x={200} y={180} width={170} height={40} rx={14} fill="#2B3350" {...L} />
        <path d="M430 240 L470 140 L520 130" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
        <rect x={50} y={320} width={90} height={22} rx={10} fill="#9AA0AA" {...L} strokeWidth={4} />
      </g>
    </svg>
  );
};

/* ---------- wooden door being knocked ---------- */
export const Door: React.FC<{knocks: number[]}> = ({knocks}) => {
  const [t] = useT();
  let sh = 0;
  for (const k of knocks) if (t > k && t < k + 0.25) sh = Math.sin((t - k) * 90) * 10 * (1 - (t - k) / 0.25);
  return (
    <AbsoluteFill style={{background: 'repeating-linear-gradient(90deg, #9A6A44 0 90px, #8A5C3A 90px 180px)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        <rect x={210} y={180} width={660} height={1360} fill="#5A3420" {...L} strokeWidth={10} />
        <g transform={`translate(${sh} 0)`}>
          <rect x={250} y={220} width={580} height={1300} fill="#B07A4C" {...L} strokeWidth={8} />
          {[0, 1].map((i) => (
            <rect key={i} x={310} y={290 + i * 620} width={460} height={540} rx={12} fill="none" stroke="#7A4B2A" strokeWidth={10} />
          ))}
          <circle cx={760} cy={880} r={26} fill="#E2B84A" {...L} />
        </g>
        <rect x={250} y={1490} width={580} height={40} fill="#FFD86A" opacity={0.5} />
      </svg>
      <AbsoluteFill style={{background: 'rgba(12,16,60,0.3)'}} />
    </AbsoluteFill>
  );
};

/* ---------- shed (bangsal) with an old car ---------- */
export const OldCar: React.FC<{w?: number; news?: number; radioAt?: number}> = ({w = 900, news = 0, radioAt}) => {
  const [t, f] = useT();
  const radio = radioAt !== undefined && t >= radioAt;
  return (
    <svg width={w} height={w * 0.55} viewBox="0 0 900 495" style={{overflow: 'visible'}}>
      <ellipse cx={450} cy={470} rx={420} ry={22} fill="rgba(0,0,0,0.3)" />
      <path d="M40 380 Q40 300 120 290 L230 280 Q300 150 450 150 Q620 150 680 280 L800 295 Q860 305 860 380 L860 420 L40 420 Z" fill="#5E9C9A" {...L} strokeWidth={7} />
      <path d="M260 280 Q320 180 440 180 L440 280 Z" fill={news > 0 ? '#E8E4D8' : '#BFE3F0'} {...L} />
      <path d="M470 180 Q600 180 650 280 L470 280 Z" fill={news > 0.5 ? '#E8E4D8' : '#BFE3F0'} {...L} />
      {news > 0 &&
        [
          [290, 220],
          [500, 220],
        ].map(([x, y], i) =>
          news > i * 0.5 ? (
            <g key={i} opacity={0.8}>
              <rect x={x} y={y} width={110} height={14} fill="#555" />
              {[0, 1, 2].map((k) => <rect key={k} x={x} y={y + 24 + k * 14} width={100 - k * 14} height={6} fill="#888" />)}
            </g>
          ) : null,
        )}
      {[
        [120, 330],
        [700, 360],
        [380, 390],
      ].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={30} ry={16} fill="#B5642E" opacity={0.85} />)}
      <circle cx={210} cy={420} r={62} fill="#2A2A2A" {...L} />
      <circle cx={210} cy={420} r={26} fill="#9AA0AA" />
      <circle cx={690} cy={420} r={62} fill="#2A2A2A" {...L} />
      <circle cx={690} cy={420} r={26} fill="#9AA0AA" />
      <circle cx={830} cy={340} r={22} fill={radio ? '#FFF3A8' : '#DDE'} {...L} strokeWidth={4} />
      {radio &&
        [0, 1, 2].map((i) => {
          const d = ((t - radioAt!) * 0.8 + i / 3) % 1;
          return (
            <g key={i} transform={`translate(${450 + Math.sin(i * 2 + d * 6) * 60} ${150 - d * 220})`} opacity={1 - d}>
              <path d="M0 0 L0 -50 L30 -60 L30 -10" fill="none" stroke="#FFD84A" strokeWidth={7} />
              <circle cx={-8} cy={0} r={11} fill="#FFD84A" />
              <circle cx={22} cy={-10} r={11} fill="#FFD84A" />
            </g>
          );
        })}
      {radio && <circle cx={450} cy={240} r={120 + Math.sin(f * 0.4) * 10} fill="#FFD84A" opacity={0.18} />}
    </svg>
  );
};

export const Shed: React.FC<{tod?: Tod; children?: React.ReactNode}> = ({tod = 'day', children}) => {
  const [, f] = useT();
  const night = tod === 'night';
  return (
    <AbsoluteFill style={{background: night ? '#141A33' : '#5A4632'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        {Array.from({length: 12}, (_, i) => <rect key={i} x={i * 92} y={0} width={86} height={1240} fill={night ? '#2A2A40' : '#6E563C'} stroke="#3A2A1C" strokeWidth={4} />)}
        {!night &&
          [180, 520, 860].map((x, i) => (
            <path key={x} d={`M${x} 0 L${x + 40} 0 L${x + 240} 1240 L${x + 120} 1240 Z`} fill="#FFE8A8" opacity={0.12 + Math.sin(f * 0.05 + i) * 0.03} />
          ))}
        <rect x={0} y={1240} width={1080} height={680} fill={night ? '#22223A' : '#7A6448'} />
        <line x1={0} y1={1240} x2={1080} y2={1240} stroke={INK} strokeWidth={5} />
        {[
          [60, 1150],
          [960, 1130],
        ].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect x={-50} y={-20} width={100} height={110} rx={10} fill="#8A6A3A" {...L} />
          </g>
        ))}
      </svg>
      {children}
      {night && <AbsoluteFill style={{background: 'rgba(10,12,50,0.25)'}} />}
    </AbsoluteFill>
  );
};

/* ---------- inside the old car: back seat out, mattress in, newspaper on windows ---------- */
export const CarInside: React.FC<{newsAt: number; tilamAt: number}> = ({newsAt, tilamAt}) => {
  const [t] = useT();
  const tk = easeO((t - tilamAt) / 0.6);
  const panes = [
    [80, 300, 420, 380],
    [580, 300, 420, 380],
    [300, 720, 480, 160],
  ];
  return (
    <AbsoluteFill style={{background: '#3E3A44'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        <path d="M0 200 Q540 120 1080 200 L1080 1300 L0 1300 Z" fill="#5A5560" />
        {panes.map(([x, y, w, h], i) => {
          const at = newsAt + i * 0.6;
          const k = easeO((t - at) / 0.4);
          return (
            <g key={i}>
              <rect x={x} y={y} width={w} height={h} rx={30} fill="#9ED3EA" {...L} strokeWidth={8} />
              {k > 0 && (
                <g transform={`translate(${x + w / 2} ${y + h / 2}) rotate(${(1 - k) * -20 + (i - 1) * 3}) scale(${k})`}>
                  <rect x={-w / 2 + 6} y={-h / 2 + 6} width={w - 12} height={h - 12} fill="#ECE8DC" stroke="#999" strokeWidth={3} />
                  <rect x={-w / 2 + 30} y={-h / 2 + 30} width={w * 0.6} height={Math.min(40, h * 0.18)} fill="#444" />
                  {Array.from({length: Math.floor((h - 100) / 26)}, (_, q) => (
                    <rect key={q} x={-w / 2 + 30} y={-h / 2 + 90 + q * 26} width={w - 60 - (q % 3) * 40} height={10} fill="#999" />
                  ))}
                  <rect x={-w / 2 - 6} y={-h / 2 - 2} width={60} height={22} fill="#F4E6A8" opacity={0.9} transform="rotate(-20)" />
                </g>
              )}
            </g>
          );
        })}
        <rect x={0} y={1100} width={1080} height={820} fill="#2E2A30" />
        {/* back seat → mattress */}
        <g opacity={1 - tk} transform={`translate(${-tk * 600} 0)`}>
          <rect x={80} y={950} width={920} height={330} rx={50} fill="#7A3B3B" {...L} strokeWidth={7} />
          {[0, 1, 2].map((i) => <line key={i} x1={300 + i * 240} y1={960} x2={300 + i * 240} y2={1270} stroke="#5A2A2A" strokeWidth={6} />)}
        </g>
        {tk > 0 && (
          <g transform={`translate(0 ${(1 - tk) * -300})`}>
            <rect x={60} y={1080} width={960} height={220} rx={40} fill="#F4F0E6" {...L} strokeWidth={7} />
            {Array.from({length: 12}, (_, i) => <line key={i} x1={100 + i * 80} y1={1082} x2={100 + i * 80} y2={1298} stroke="#E9748E" strokeWidth={8} opacity={0.5} />)}
            <rect x={760} y={1020} width={220} height={90} rx={36} fill="#fff" {...L} />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- padi store: sacks out, guni walls, tikar, battery fan, jar fairy lights ---------- */
export const Stor: React.FC<{clearAt: number; guniAt: number; tikarAt: number; fanAt: number; jarAt: number}> = ({clearAt, guniAt, tikarAt, fanAt, jarAt}) => {
  const [t, f] = useT();
  const tikK = easeO((t - tikarAt) / 0.8);
  return (
    <AbsoluteFill style={{background: '#7A5A3A'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        {Array.from({length: 12}, (_, i) => <rect key={i} x={i * 92} y={0} width={86} height={1240} fill="#86663F" stroke="#5A3E24" strokeWidth={4} />)}
        {/* guni panels */}
        {Array.from({length: 4}, (_, i) => {
          const k = easeO((t - guniAt - i * 0.35) / 0.45);
          if (k <= 0) return null;
          return (
            <g key={i} transform={`translate(${i * 270} ${(1 - k) * -1300})`}>
              <rect x={6} y={60} width={258} height={1180} fill="#C9A66B" stroke="#8A6A3A" strokeWidth={6} />
              {Array.from({length: 30}, (_, q) => <line key={q} x1={6} y1={70 + q * 40} x2={264} y2={70 + q * 40} stroke="#B08E58" strokeWidth={3} />)}
              {Array.from({length: 7}, (_, q) => <line key={`v${q}`} x1={20 + q * 38} y1={60} x2={20 + q * 38} y2={1240} stroke="#B08E58" strokeWidth={3} />)}
            </g>
          );
        })}
        <rect x={0} y={1240} width={1080} height={680} fill="#5E4428" />
        {tikK > 0 && (
          <g>
            <clipPath id="tikar">
              <rect x={0} y={1240} width={1080 * tikK} height={680} />
            </clipPath>
            <g clipPath="url(#tikar)">
              <rect x={0} y={1240} width={1080} height={680} fill="#E8C77A" />
              {Array.from({length: 30}, (_, q) => (
                <line key={q} x1={q * 60 - 400} y1={1240} x2={q * 60} y2={1920} stroke="#C9A050" strokeWidth={8} />
              ))}
              {Array.from({length: 30}, (_, q) => (
                <line key={`b${q}`} x1={q * 60} y1={1240} x2={q * 60 - 400} y2={1920} stroke="#D8B464" strokeWidth={5} opacity={0.7} />
              ))}
            </g>
          </g>
        )}
        <line x1={0} y1={1240} x2={1080} y2={1240} stroke={INK} strokeWidth={5} />
        {/* padi sacks slide out */}
        {[0, 1, 2, 3].map((i) => {
          const k = easeO((t - clearAt - i * 0.25) / 0.5);
          if (k >= 1) return null;
          return (
            <g key={i} transform={`translate(${200 + i * 200 + k * 1100} 1080) rotate(${k * 30})`}>
              <path d="M-80 160 L-70 0 Q0 -40 70 0 L80 160 Z" fill="#D8C08A" {...L} />
              <text x={0} y={100} textAnchor="middle" fontFamily={F_SANS} fontWeight={900} fontSize={34} fill="#8A5A2A">
                PADI
              </text>
            </g>
          );
        })}
        {/* battery fan */}
        {t >= fanAt && (
          <g transform={`translate(860 1060) scale(${back((t - fanAt) / 0.3)})`}>
            <rect x={-14} y={0} width={28} height={150} fill="#ddd" {...L} />
            <rect x={-60} y={140} width={120} height={36} rx={12} fill="#7C9CE0" {...L} />
            <circle cx={0} cy={0} r={100} fill="rgba(255,255,255,0.4)" {...L} />
            <g transform={`rotate(${f * 40})`}>
              {[0, 120, 240].map((a) => <ellipse key={a} transform={`rotate(${a}) translate(0 -48)`} rx={24} ry={46} fill="#9DB8F2" stroke={INK} strokeWidth={3} />)}
            </g>
            <circle r={14} fill={INK} />
          </g>
        )}
        {/* glass jar with fairy lights */}
        {t >= jarAt && (
          <g transform={`translate(240 1120) scale(${back((t - jarAt) / 0.3)})`}>
            <circle r={200} fill="#FFD86A" opacity={0.15 + Math.sin(f * 0.2) * 0.04} />
            <path d="M-70 -110 L70 -110 L80 -80 Q100 0 80 120 Q0 140 -80 120 Q-100 0 -80 -80 Z" fill="rgba(200,230,255,0.35)" {...L} />
            <rect x={-60} y={-140} width={120} height={34} rx={8} fill="#B8C2CC" {...L} />
            {Array.from({length: 14}, (_, q) => (
              <circle key={q} cx={-55 + rnd(q) * 110} cy={-70 + rnd(q + 7) * 170} r={8} fill={['#FFD84A', '#FF8FB3', '#8FE3FF'][q % 3]} opacity={0.4 + 0.6 * Math.abs(Math.sin(f * 0.25 + q))} />
            ))}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- outside the store: firewood pile hiding the door ---------- */
export const StorDoor: React.FC<{tod?: Tod; pileAt?: number; removeAt?: number; openAt?: number}> = ({tod = 'morning', pileAt = -99, removeAt = 999, openAt = 999}) => {
  const [t] = useT();
  const [a, b] = SKY[tod];
  const logs = Array.from({length: 15}, (_, i) => i);
  const open = easeO((t - openAt) / 0.4);
  return (
    <AbsoluteFill style={{background: `linear-gradient(${a}, ${b} 60%)`}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        <rect x={0} y={1240} width={1080} height={680} fill="#8CC46A" />
        <line x1={0} y1={1240} x2={1080} y2={1240} stroke={INK} strokeWidth={5} />
        <path d="M120 520 L540 300 L960 520 Z" fill="#8A8F99" {...L} strokeWidth={6} />
        <rect x={160} y={520} width={760} height={720} fill="#A06A40" {...L} strokeWidth={6} />
        {Array.from({length: 9}, (_, i) => <line key={i} x1={160 + i * 85} y1={520} x2={160 + i * 85} y2={1240} stroke="rgba(0,0,0,0.22)" strokeWidth={5} />)}
        <rect x={400} y={760} width={280} height={480} fill="#2A1A10" {...L} />
        {open > 0 && <rect x={410} y={770} width={260} height={470} fill="#FFD86A" opacity={0.6 * open} />}
        <g transform={`translate(400 760) scale(${1 - open * 0.85} 1)`}>
          <rect x={0} y={0} width={280} height={480} fill="#7A4B2A" {...L} />
          <circle cx={240} cy={250} r={14} fill="#E2B84A" {...L} strokeWidth={3} />
        </g>
        {logs.map((i) => {
          const row = i < 5 ? 0 : i < 9 ? 1 : i < 12 ? 2 : i < 14 ? 3 : 4;
          const idx = [0, 5, 9, 12, 14][row];
          const n = [5, 4, 3, 2, 1][row];
          const x = 540 - ((n - 1) * 90) / 2 + (i - idx) * 90;
          const y = 1180 - row * 80;
          const inAt = pileAt + i * 0.06;
          const outAt = removeAt + (14 - i) * 0.12;
          if (t < inAt) return null;
          const ki = easeO((t - inAt) / 0.3);
          const ko = cl((t - outAt) / 0.4);
          if (ko >= 1) return null;
          return (
            <g key={i} transform={`translate(${x + ko * (i % 2 ? 700 : -700)} ${y - (1 - ki) * 400 - Math.sin(ko * Math.PI) * 200}) rotate(${ko * 200})`}>
              <circle r={44} fill="#B5813F" {...L} />
              <circle r={28} fill="none" stroke="#8A5A2A" strokeWidth={4} />
              <circle r={10} fill="none" stroke="#8A5A2A" strokeWidth={4} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- Style 4 chips: time-of-day tag, KANTOI stamp ---------- */
export const TimeTag: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', top: 185, left: 0, right: 0, textAlign: 'center'}}>
    <span style={{display: 'inline-block', fontFamily: F_SANS, fontWeight: 900, fontSize: 40, letterSpacing: 4, color: '#fff', background: 'rgba(15,20,45,0.72)', borderRadius: 999, padding: '12px 34px'}}>{text}</span>
  </div>
);

export const BigWord: React.FC<{at: number; text: string; color?: string; y?: number; size?: number; rot?: number}> = ({at, text, color = '#FFD84A', y = 520, size = 180, rot = -6}) => {
  const [t] = useT();
  if (t < at) return null;
  const s = back((t - at) / 0.22) * (1 + Math.max(0, 0.15 - (t - at)) * 2);
  return (
    <div style={{position: 'absolute', top: y, left: 0, right: 0, textAlign: 'center', transform: `scale(${s}) rotate(${rot}deg)`}}>
      <span style={{fontFamily: F_SANS, fontWeight: 900, fontStyle: 'italic', fontSize: size, color, WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke fill', textShadow: '0 12px 0 rgba(0,0,0,0.35)'}}>{text}</span>
    </div>
  );
};

/* ---------- infographic: pH scale ---------- */
export const PhScale: React.FC<{t0: number; from?: number; to: number; w?: number; label?: string; labelColor?: string}> = ({t0, from = 7, to, w = 940, label, labelColor = '#2E9E5B'}) => {
  const [t] = useT();
  const k = easeO((t - t0) / 1.0);
  const v = from + (to - from) * k;
  const x = (v / 14) * (w - 40) + 20;
  return (
    <div style={{width: w, position: 'relative', height: 300}}>
      <div style={{position: 'absolute', left: 20, right: 20, top: 120, height: 70, borderRadius: 40, border: `6px solid ${INK}`, background: 'linear-gradient(90deg,#E8463A,#F59A3A,#F5D33A,#8FD14F,#33B25B,#3AA6D8,#3A5FD8,#7A3AD8)'}} />
      {Array.from({length: 15}, (_, i) => (
        <div key={i} style={{position: 'absolute', left: 20 + (i / 14) * (w - 40) - 20, width: 40, top: 200, textAlign: 'center', fontFamily: F_SANS, fontWeight: 800, fontSize: 28, color: INK}}>
          {i % 2 === 0 ? i : ''}
        </div>
      ))}
      <div style={{position: 'absolute', left: 20, top: 250, fontFamily: F_SANS, fontWeight: 900, fontSize: 30, color: '#E8463A'}}>ASID</div>
      <div style={{position: 'absolute', right: 20, top: 250, fontFamily: F_SANS, fontWeight: 900, fontSize: 30, color: '#3A5FD8'}}>ALKALI</div>
      <div style={{position: 'absolute', left: x - 34, top: 40, width: 68, height: 160, transition: 'none'}}>
        <svg width={68} height={160} viewBox="0 0 68 160">
          <path d="M34 150 L8 96 L60 96 Z" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <rect x={6} y={10} width={56} height={86} rx={14} fill="#fff" stroke={INK} strokeWidth={6} />
          <text x={34} y={66} textAnchor="middle" fontFamily={F_SANS} fontWeight={900} fontSize={30} fill={INK}>
            {v.toFixed(1)}
          </text>
        </svg>
      </div>
      {label && k > 0.9 && (
        <div style={{position: 'absolute', left: Math.min(Math.max(x - 280, 0), w - 560), top: -30, width: 560, whiteSpace: 'nowrap', textAlign: 'center', fontFamily: F_SANS, fontWeight: 900, fontSize: 40, color: labelColor}}>
          {label}
        </div>
      )}
    </div>
  );
};

export const Ilus: React.FC<{y?: number}> = ({y = 1260}) => (
  <div style={{position: 'absolute', top: y, left: 0, right: 0, textAlign: 'center', fontFamily: F_SANS, fontWeight: 700, fontSize: 28, color: 'rgba(31,32,51,0.75)', letterSpacing: 2}}>Ilustrasi • Tidak mengikut skala</div>
);

/* ---------- soap bar + bacteria multiplying ---------- */
export const Soap: React.FC<{size?: number}> = ({size = 380}) => {
  const [t] = useT();
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 400 320" style={{overflow: 'visible'}}>
      {Array.from({length: 7}, (_, i) => {
        const d = ((t * 0.5 + i / 7) % 1);
        return <circle key={i} cx={60 + rnd(i) * 280} cy={90 - d * 140} r={12 + rnd(i + 3) * 22} fill="rgba(255,255,255,0.75)" stroke="#9AC8E8" strokeWidth={3} opacity={1 - d} />;
      })}
      <rect x={30} y={110} width={340} height={180} rx={60} fill="#8FD3F4" {...L} strokeWidth={7} />
      <rect x={60} y={130} width={280} height={60} rx={30} fill="rgba(255,255,255,0.45)" />
      <text x={200} y={240} textAnchor="middle" fontFamily={F_SANS} fontWeight={900} fontSize={44} fill={INK}>
        SABUN
      </text>
    </svg>
  );
};

export const Bacteria: React.FC<{t0: number; x: number; y: number; r?: number; max?: number}> = ({t0, x, y, r = 260, max = 28}) => {
  const [t, f] = useT();
  if (t < t0) return null;
  const n = Math.min(max, Math.floor(Math.pow(2, (t - t0) / 0.55)));
  return (
    <svg width={r * 2 + 120} height={r * 2 + 120} viewBox={`${-r - 60} ${-r - 60} ${r * 2 + 120} ${r * 2 + 120}`} style={{position: 'absolute', left: x - r - 60, top: y - r - 60, overflow: 'visible'}}>
      {Array.from({length: n}, (_, i) => {
        const a = rnd(i) * Math.PI * 2;
        const d = Math.sqrt(rnd(i + 11)) * r;
        const px = Math.cos(a) * d + Math.sin(f * 0.08 + i) * 8;
        const py = Math.sin(a) * d + Math.cos(f * 0.07 + i) * 8;
        return (
          <g key={i} transform={`translate(${px} ${py}) rotate(${rnd(i + 5) * 180 + f * (i % 2 ? 1 : -1)})`}>
            <rect x={-30} y={-14} width={60} height={28} rx={14} fill={i % 3 ? '#9B6BD8' : '#5DBB63'} stroke={INK} strokeWidth={4} />
            {[-18, 0, 18].map((q) => <line key={q} x1={q} y1={14} x2={q + 4} y2={26} stroke={INK} strokeWidth={3} />)}
            <circle cx={-8} cy={-2} r={3} fill={INK} />
            <circle cx={8} cy={-2} r={3} fill={INK} />
          </g>
        );
      })}
    </svg>
  );
};

/* ---------- product half: pink podium with petals ---------- */
export const PinkStage: React.FC<{podium?: boolean}> = ({podium = true}) => {
  const [, f] = useT();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #FFE4EC 0%, #F7A8C0 70%, #E57EA0 100%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        <g transform={`translate(540 700) rotate(${f * 0.2})`}>
          {Array.from({length: 16}, (_, i) => <path key={i} transform={`rotate(${i * 22.5})`} d="M0 0 L50 -1400 L-50 -1400 Z" fill="rgba(255,255,255,0.18)" />)}
        </g>
        {podium && (
          <g>
            <ellipse cx={540} cy={1330} rx={460} ry={90} fill="#E06C93" />
            <rect x={80} y={1240} width={920} height={90} fill="#E06C93" />
            <ellipse cx={540} cy={1240} rx={460} ry={90} fill="#F7B8CB" stroke="#fff" strokeWidth={4} />
            <ellipse cx={540} cy={1200} rx={330} ry={62} fill="#D85D88" />
            <rect x={210} y={1130} width={660} height={70} fill="#D85D88" />
            <ellipse cx={540} cy={1130} rx={330} ry={62} fill="#FFD0DE" stroke="#fff" strokeWidth={4} />
          </g>
        )}
      </svg>
      <Petals />
    </AbsoluteFill>
  );
};

export const Petals: React.FC<{n?: number}> = ({n = 26}) => {
  const [t] = useT();
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{...FULL, pointerEvents: 'none'}}>
      {Array.from({length: n}, (_, i) => {
        const sp = 0.07 + rnd(i) * 0.08;
        const d = (t * sp + rnd(i + 20)) % 1;
        const x = rnd(i + 40) * 1080 + Math.sin(t * 1.3 + i) * 60;
        const y = -60 + d * 2040;
        return <path key={i} transform={`translate(${x} ${y}) rotate(${t * 90 * (i % 2 ? 1 : -1) + i * 40}) scale(${0.7 + rnd(i + 2) * 0.8})`} d="M0 -22 C18 -18 20 10 0 22 C-20 10 -18 -18 0 -22 Z" fill={i % 3 ? '#FF9EBB' : '#FFFFFF'} opacity={0.85} />;
      })}
    </svg>
  );
};

/* ---------- product bottles (cut from the user's packshot) ---------- */
export const B_ASP = 450 / 1320;
export const HanaBottle: React.FC<{which: 'hijau' | 'merah'; h?: number; from?: number; tilt?: number}> = ({which, h = 900, from = 0, tilt = 0}) => {
  const [t, f] = useT();
  const w = h * B_ASP;
  const d = t - from;
  const spin = d < 0 ? 90 : d < 0.8 ? 90 * Math.pow(1 - d / 0.8, 3) : 0;
  const ry = spin + Math.sin(t * 1.1 + (which === 'merah' ? 1 : 0)) * 12;
  const sweep = ((f * 6 + (which === 'merah' ? 200 : 0)) % 700) - 150;
  const src = staticFile(`hana/${which}.png`);
  return (
    <div style={{width: w, height: h, perspective: 1600, transform: `translateY(${Math.sin(t * 2 + (which === 'merah' ? 1.5 : 0)) * 12}px) rotate(${tilt}deg)`}}>
      <div style={{position: 'relative', width: w, height: h, transform: `rotateY(${ry}deg)`, filter: 'drop-shadow(0 30px 30px rgba(0,0,0,0.3))'}}>
        <Img src={src} style={{width: w, height: h}} />
        <div style={{position: 'absolute', inset: 0, WebkitMaskImage: `url(${src})`, WebkitMaskSize: '100% 100%', background: `linear-gradient(115deg, rgba(255,255,255,0) ${sweep / 7}%, rgba(255,255,255,0.55) ${sweep / 7 + 5}%, rgba(255,255,255,0) ${sweep / 7 + 10}%)`}} />
      </div>
    </div>
  );
};

/* ---------- foam blob growing out of a pump ---------- */
export const Foam: React.FC<{t0: number; size?: number}> = ({t0, size = 300}) => {
  const [t, f] = useT();
  if (t < t0) return null;
  const k = easeO((t - t0) / 0.9);
  return (
    <svg width={size} height={size} viewBox="-150 -150 300 300" style={{overflow: 'visible'}}>
      {Array.from({length: 9}, (_, i) => {
        const a = (i / 9) * Math.PI * 2;
        const r = 40 + rnd(i) * 30;
        return <circle key={i} cx={Math.cos(a) * 60 * k} cy={Math.sin(a) * 40 * k - 20 * k} r={r * k + Math.sin(f * 0.2 + i) * 2} fill="#fff" stroke="#DDE8F2" strokeWidth={4} />;
      })}
      <circle cx={0} cy={-10 * k} r={70 * k} fill="#fff" />
      {k > 0.5 && [0, 1, 2].map((i) => <circle key={i} cx={-40 + i * 40} cy={-60 - ((t * 30 + i * 20) % 60)} r={8} fill="#fff" stroke="#BFD6EA" strokeWidth={3} />)}
    </svg>
  );
};

/* ---------- ingredient chips with small icons ---------- */
export type Ing = 'aloe' | 'dandelion' | 'vitE' | 'probiotik' | 'niacin' | 'chamomile' | 'cranberry';
const IngIcon: React.FC<{k: Ing}> = ({k}) => {
  const s = {stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' as const};
  switch (k) {
    case 'aloe':
      return (
        <g>
          {[-30, 0, 30].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 30 Q-14 -10 0 -38 Q14 -10 0 30 Z" fill="#6FBF5A" {...s} />)}
        </g>
      );
    case 'dandelion':
      return (
        <g>
          <line x1={0} y1={8} x2={0} y2={40} stroke="#5E9A3E" strokeWidth={5} />
          {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-6} x2={Math.cos((i / 12) * Math.PI * 2) * 26} y2={-6 + Math.sin((i / 12) * Math.PI * 2) * 26} stroke="#F5C518" strokeWidth={7} strokeLinecap="round" />)}
          <circle cx={0} cy={-6} r={9} fill="#E8A010" />
        </g>
      );
    case 'vitE':
      return (
        <g>
          <ellipse rx={22} ry={34} fill="#F5C518" {...s} transform="rotate(30)" />
          <text x={0} y={12} textAnchor="middle" fontFamily={F_SANS} fontWeight={900} fontSize={32} fill={INK}>
            E
          </text>
        </g>
      );
    case 'probiotik':
      return (
        <g>
          <rect x={-30} y={-14} width={60} height={28} rx={14} fill="#7FD0A0" {...s} transform="rotate(-25)" />
          <circle cx={18} cy={18} r={10} fill="#7FD0A0" {...s} />
        </g>
      );
    case 'niacin':
      return (
        <g>
          <path d="M0 -34 C20 -8 24 6 24 14 A24 24 0 0 1 -24 14 C-24 6 -20 -8 0 -34 Z" fill="#9DB8F2" {...s} />
          <text x={0} y={22} textAnchor="middle" fontFamily={F_SANS} fontWeight={900} fontSize={22} fill={INK}>
            B3
          </text>
        </g>
      );
    case 'chamomile':
      return (
        <g>
          {Array.from({length: 10}, (_, i) => <ellipse key={i} transform={`rotate(${i * 36}) translate(0 -20)`} rx={8} ry={15} fill="#fff" stroke={INK} strokeWidth={3} />)}
          <circle r={12} fill="#F5C518" {...s} />
        </g>
      );
    case 'cranberry':
    default:
      return (
        <g>
          <circle cx={-12} cy={8} r={18} fill="#D8264A" {...s} />
          <circle cx={14} cy={4} r={16} fill="#E8465A" {...s} />
          <path d="M0 -12 Q6 -32 22 -34" fill="none" stroke="#5E9A3E" strokeWidth={5} />
        </g>
      );
  }
};
export const IngChip: React.FC<{k: Ing; text: string; color?: string}> = ({k, text, color = '#fff'}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 16, background: color, border: `6px solid ${INK}`, borderRadius: 999, padding: '8px 34px 8px 10px', boxShadow: '0 8px 0 rgba(0,0,0,0.18)'}}>
    <div style={{width: 92, height: 92, borderRadius: '50%', background: '#FFF6E0', border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <svg width={92} height={92} viewBox="-46 -46 92 92">
        <IngIcon k={k} />
      </svg>
    </div>
    <div style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 48, color: INK, whiteSpace: 'nowrap'}}>{text}</div>
  </div>
);

/* ---------- shop listing + buyer reviews (user's real screenshots) ---------- */
type HL = {x: number; y: number; w: number; h?: number; at: number};
export const Shot: React.FC<{file: string; srcH: number; w?: number; hl?: HL[]; badge?: string}> = ({file, srcH, w = 980, hl = [], badge}) => {
  const [t] = useT();
  const sc = w / 1080;
  return (
    <div style={{position: 'relative', width: w + 40, padding: 20, background: '#fff', borderRadius: 36, border: `6px solid ${INK}`, boxShadow: '0 18px 0 rgba(0,0,0,0.2)'}}>
      <div style={{position: 'relative', width: w, height: srcH * sc}}>
        {hl.map((b, i) => {
          const k = easeO((t - b.at) / 0.35);
          if (k <= 0) return null;
          return <div key={i} style={{position: 'absolute', left: b.x * sc, top: (b.y - (b.h ?? 48) / 2) * sc, width: b.w * sc * k, height: (b.h ?? 48) * sc, background: '#FFE14A', borderRadius: 8}} />;
        })}
        <Img src={staticFile(file)} style={{position: 'absolute', left: 0, top: 0, width: w, height: srcH * sc, mixBlendMode: 'multiply'}} />
      </div>
      {badge && (
        <div style={{position: 'absolute', right: -16, top: -34, background: '#E8463A', color: '#fff', fontFamily: F_SANS, fontWeight: 900, fontSize: 40, padding: '8px 26px', borderRadius: 999, border: `5px solid ${INK}`}}>{badge}</div>
      )}
    </div>
  );
};

export const CountUp: React.FC<{t0: number; to: number; dur?: number; fmt?: (v: number) => string; size?: number; color?: string}> = ({t0, to, dur = 1.2, fmt = (v) => Math.round(v).toLocaleString('en-US'), size = 150, color = '#fff'}) => {
  const [t] = useT();
  const v = interpolate(t, [t0, t0 + dur], [0, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => 1 - Math.pow(1 - x, 3)});
  return <span style={{fontFamily: F_SANS, fontWeight: 900, fontSize: size, color, WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill'}}>{fmt(v)}</span>;
};

/* ---------- symptom chip + rinse icon ---------- */
export const Rinse: React.FC<{size?: number}> = ({size = 340}) => {
  const [t] = useT();
  return (
    <svg width={size} height={size} viewBox="0 0 300 300" style={{overflow: 'visible'}}>
      <path d="M60 40 L200 40 Q230 40 230 70 L230 90 L190 90 L190 80 L60 80 Z" fill="#B8C2CC" {...L} />
      {Array.from({length: 10}, (_, i) => {
        const d = ((t * 1.6 + i / 10) % 1);
        return <path key={i} transform={`translate(${196 + (i % 3) * 12} ${100 + d * 170})`} d="M0 -12 Q8 0 5 5 Q0 10 -5 5 Q-8 0 0 -12 Z" fill="#6FC3F4" stroke={INK} strokeWidth={2.5} opacity={1 - d * 0.6} />;
      })}
    </svg>
  );
};
