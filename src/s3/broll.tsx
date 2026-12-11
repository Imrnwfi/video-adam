// Animated flat "b-roll" cutaways for Style 3 (full-frame 1080×1920 unless noted). INK outlines, pastel fills.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_SANS, GREEN, INK, NAVY, RED} from './ui3';

const L = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return [f / fps, f] as const;
};
const cl = (x: number) => Math.min(1, Math.max(0, x));
const FULL = {position: 'absolute' as const, left: 0, top: 0};

/* ---------- night city with moon, stars twinkling, windows lit ---------- */
export const NightCity: React.FC<{dark?: number}> = ({dark = 0}) => {
  const [, f] = useT();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #121C3F 0%, #2A3B74 55%, #5B5FA0 100%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        {Array.from({length: 60}, (_, i) => {
          const x = (i * 173) % 1080;
          const y = (i * 97) % 900;
          const o = 0.4 + 0.6 * Math.abs(Math.sin(f * 0.07 + i));
          return <circle key={i} cx={x} cy={y + 40} r={2 + (i % 3)} fill="#fff" opacity={o} />;
        })}
        <circle cx="780" cy="380" r="120" fill="#FFF3B8" opacity={0.25} />
        <path d="M760 280 A110 110 0 1 0 870 430 A90 90 0 1 1 760 280 Z" fill="#FFF0A8" {...L} />
        {/* clouds drifting */}
        {[0, 1].map((i) => (
          <path key={i} transform={`translate(${((f * (0.6 + i * 0.4) + i * 500) % 1500) - 300} ${560 + i * 160})`} d="M0 60 Q20 10 70 30 Q100 0 140 30 Q190 20 190 60 Z" fill="#8C93C8" opacity={0.6} />
        ))}
        {/* skyline */}
        {[
          [0, 1150, 180],
          [170, 1000, 160],
          [320, 1100, 150],
          [460, 900, 190],
          [640, 1060, 150],
          [780, 960, 170],
          [940, 1120, 160],
        ].map(([x, y, w], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={1920 - y} fill={i % 2 ? '#1B2550' : '#222D5E'} stroke="#0E1433" strokeWidth={4} />
            {Array.from({length: 18}, (_, k) => {
              const wx = x + 20 + (k % 3) * (w / 3.4);
              const wy = y + 30 + Math.floor(k / 3) * 70;
              const on = (k * 7 + i * 3 + Math.floor(f / 40)) % 5 !== 0;
              return <rect key={k} x={wx} y={wy} width={w / 6} height={36} rx={3} fill={on ? '#FFD86A' : '#2F3A6E'} />;
            })}
          </g>
        ))}
      </svg>
      {dark > 0 && <AbsoluteFill style={{background: `rgba(5,8,25,${dark})`}} />}
    </AbsoluteFill>
  );
};

/* ---------- wall clock, hands spinning (fast = time passing) ---------- */
export const WallClock: React.FC<{speed?: number; size?: number; t0?: number}> = ({speed = 1, size = 520, t0 = 0}) => {
  const [t] = useT();
  const d = Math.max(0, t - t0);
  const m = d * 360 * speed;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200">
      <circle cx="100" cy="104" r="92" fill="rgba(0,0,0,0.15)" />
      <circle cx="100" cy="100" r="92" fill="#fff" {...L} strokeWidth={7} />
      {Array.from({length: 12}, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={100 + Math.sin(a) * 74} y1={100 - Math.cos(a) * 74} x2={100 + Math.sin(a) * 84} y2={100 - Math.cos(a) * 84} stroke={INK} strokeWidth={i % 3 ? 3 : 6} />;
      })}
      <line x1="100" y1="100" x2="100" y2="50" stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${m / 12 + 300} 100 100)`} />
      <line x1="100" y1="100" x2="100" y2="28" stroke={RED} strokeWidth={5} strokeLinecap="round" transform={`rotate(${m} 100 100)`} />
      <circle cx="100" cy="100" r="7" fill={INK} />
    </svg>
  );
};

/* ---------- POV: lying in bed looking at the ceiling fan ---------- */
export const CeilingPOV: React.FC = () => {
  const [, f] = useT();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 42%, #5B5F86 0%, #343756 60%, #20223A 100%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        <rect x="80" y="160" width="920" height="1500" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={6} />
        <g transform={`translate(540 800) rotate(${f * 6})`}>
          {[0, 90, 180, 270].map((a) => (
            <path key={a} transform={`rotate(${a})`} d="M30 -26 Q260 -60 380 -20 Q400 0 380 20 Q260 60 30 26 Z" fill="#B88B5E" {...L} />
          ))}
        </g>
        <circle cx="540" cy="800" r="70" fill="#E9E3D2" {...L} />
        <circle cx="540" cy="800" r="30" fill="#FFF6C8" />
        {/* edge of blanket + feet at the bottom */}
        <path d="M-20 1700 Q300 1600 540 1640 Q800 1680 1100 1610 L1100 1940 L-20 1940 Z" fill="#E98AA8" {...L} />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- house at dusk, lights coming on ---------- */
export const HouseDusk: React.FC<{t0: number}> = ({t0}) => {
  const [t] = useT();
  const on = t > t0 + 0.4;
  const door = cl((t - t0 - 0.6) / 0.5);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #F59B6A 0%, #F6C27A 45%, #8FB4D8 100%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        <circle cx="820" cy="700" r="110" fill="#FFDB7A" opacity={0.9} />
        <rect x="0" y="1180" width="1080" height="740" fill="#6FAE6A" {...L} />
        <path d="M200 640 L540 380 L880 640 Z" fill="#C8574A" {...L} />
        <rect x="240" y="640" width="600" height="560" fill="#F4E3C8" {...L} />
        {[
          [300, 720],
          [640, 720],
        ].map(([x, y], i) => (
          <g key={i}>
            <rect x={x} y={y} width="140" height="140" fill={on ? '#FFD86A' : '#5D6E94'} {...L} />
            <line x1={x + 70} y1={y} x2={x + 70} y2={y + 140} {...L} />
            <line x1={x} y1={y + 70} x2={x + 140} y2={y + 70} {...L} />
          </g>
        ))}
        <rect x="470" y="930" width="140" height="270" fill="#FFD86A" {...L} />
        <rect x="470" y="930" width={140 * (1 - door * 0.7)} height="270" fill="#8A5A36" {...L} />
        <rect x="380" y="1200" width="320" height="30" fill="#B9845A" {...L} />
        {/* walking figure arriving */}
        <g transform={`translate(${-120 + cl((t - t0) / 0.9) * 560} 1080)`}>
          <circle cx="0" cy="0" r="34" fill="#2B2B2B" />
          <rect x="-26" y="34" width="52" height="80" rx="20" fill="#F37BA6" {...L} strokeWidth={4} />
          <line x1="-12" y1="114" x2={-12 + Math.sin(t * 14) * 12} y2="150" {...L} />
          <line x1="12" y1="114" x2={12 - Math.sin(t * 14) * 12} y2="150" {...L} />
        </g>
        <path d="M60 1180 Q80 1000 140 1000 Q200 1000 200 1180 Z" fill="#3E8E4E" {...L} />
        <path d="M900 1180 Q910 1040 960 1040 Q1010 1040 1020 1180 Z" fill="#3E8E4E" {...L} />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- shower: water streaks + steam ---------- */
export const Shower: React.FC = () => {
  const [, f] = useT();
  return (
    <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, #CFEAF0 0 118px, #BFE0E8 118px 122px), #CFEAF0'}}>
      <AbsoluteFill style={{background: 'repeating-linear-gradient(90deg, rgba(0,0,0,0) 0 118px, rgba(0,0,0,0.06) 118px 122px)'}} />
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        <path d="M900 120 L900 300 Q900 340 860 340 L640 340" fill="none" stroke="#9AA6B2" strokeWidth={26} strokeLinecap="round" />
        <path d="M520 330 L760 330 L720 410 L560 410 Z" fill="#B8C2CC" {...L} />
        {Array.from({length: 40}, (_, i) => {
          const x = 570 + (i % 10) * 16 + Math.floor(i / 10) * 4;
          const y = 420 + (((f * 38 + i * 97) % 1300));
          return <line key={i} x1={x - (y - 420) * 0.12} y1={y} x2={x - (y - 420) * 0.12 - 4} y2={y + 70} stroke="#4AA8E0" strokeWidth={6} strokeLinecap="round" opacity={0.8} />;
        })}
        {[0, 1, 2, 3].map((i) => {
          const k = ((f * 0.6 + i * 60) % 240) / 240;
          return <circle key={i} cx={300 + i * 160 + Math.sin(f * 0.05 + i) * 30} cy={1500 - k * 900} r={90 + k * 80} fill="#fff" opacity={0.35 * (1 - k)} />;
        })}
        <rect x="0" y="1600" width="1080" height="320" fill="#E8F2F5" {...L} />
        <ellipse cx="560" cy="1640" rx="60" ry="14" fill="#9AA6B2" />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- thought bubbles (worries) that pop ---------- */
export const ThoughtBubbles: React.FC<{items: {at: number; text: string; x: number; y: number; pop: number}[]}> = ({items}) => {
  const [t] = useT();
  return (
    <>
      {items.map((it, i) => {
        const a = t - it.at;
        if (a < 0) return null;
        const p = t - it.pop;
        if (p > 0.35) {
          // burst sparks
          if (p > 0.8) return null;
          return (
            <svg key={i} width="300" height="300" viewBox="-150 -150 300 300" style={{position: 'absolute', left: it.x + 60, top: it.y - 60, opacity: 1 - (p - 0.35) / 0.45}}>
              {Array.from({length: 10}, (_, k) => {
                const ang = (k / 10) * Math.PI * 2;
                const r = 40 + (p - 0.35) * 260;
                return <line key={k} x1={Math.cos(ang) * r * 0.6} y1={Math.sin(ang) * r * 0.6} x2={Math.cos(ang) * r} y2={Math.sin(ang) * r} stroke="#fff" strokeWidth={8} strokeLinecap="round" />;
              })}
            </svg>
          );
        }
        const s = Math.min(1, a / 0.25) * (p > 0 ? 1 + p * 0.6 : 1);
        return (
          <div key={i} style={{position: 'absolute', left: it.x, top: it.y + Math.sin(t * 2 + i) * 10, transform: `scale(${s})`, transformOrigin: '50% 100%'}}>
            <div style={{background: '#fff', border: `6px solid ${INK}`, borderRadius: 80, padding: '26px 40px', fontFamily: F_SANS, fontWeight: 900, fontSize: 46, color: INK, whiteSpace: 'nowrap', boxShadow: '0 8px 0 rgba(0,0,0,0.2)'}}>{it.text}</div>
            <div style={{position: 'absolute', left: 60, bottom: -40, width: 30, height: 30, borderRadius: '50%', background: '#fff', border: `5px solid ${INK}`}} />
            <div style={{position: 'absolute', left: 40, bottom: -70, width: 18, height: 18, borderRadius: '50%', background: '#fff', border: `4px solid ${INK}`}} />
            {p > 0 && <div style={{position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%) rotate(-12deg)', fontSize: 120, color: RED, fontWeight: 900, fontFamily: F_SANS}}>✕</div>}
          </div>
        );
      })}
    </>
  );
};

/* ---------- sunrise through hills ---------- */
export const Sunrise: React.FC<{t0: number}> = ({t0}) => {
  const [t, f] = useT();
  const p = cl((t - t0) / 2.2);
  const sy = 1180 - p * 520;
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${p > 0.5 ? '#8FD0F4' : '#F6A97A'} 0%, #FFE0A6 70%)`}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        <g transform={`translate(540 ${sy}) rotate(${f * 0.6})`}>
          {Array.from({length: 16}, (_, i) => (
            <path key={i} transform={`rotate(${i * 22.5})`} d="M0 -230 L22 -420 L-22 -420 Z" fill="#FFE27A" opacity={0.7} />
          ))}
        </g>
        <circle cx="540" cy={sy} r="190" fill="#FFC93C" {...L} />
        <path d="M-40 1260 Q260 1020 560 1200 Q820 1060 1120 1220 L1120 1940 L-40 1940 Z" fill="#7CC27A" {...L} />
        <path d="M-40 1420 Q300 1260 600 1400 Q860 1300 1120 1400 L1120 1940 L-40 1940 Z" fill="#5AA65E" {...L} />
        {[0, 1, 2].map((i) => (
          <path key={i} transform={`translate(${((f * 1.2 + i * 380) % 1400) - 200} ${300 + i * 120}) scale(${1 + (i % 2) * 0.3})`} d="M0 20 Q15 0 30 20 Q45 0 60 20" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- phone alarm ringing, then thrown ---------- */
export const PhoneAlarm: React.FC<{t0: number; throwAt: number}> = ({t0, throwAt}) => {
  const [t, f] = useT();
  const th = Math.max(0, t - throwAt);
  const shake = th === 0 ? Math.sin(f * 2.4) * 9 : 0;
  const x = th * 1500;
  const y = -th * 900 + th * th * 1400;
  const r = th * 900 + shake * 0.6;
  return (
    <div style={{position: 'absolute', left: 300, top: 420, transform: `translate(${shake + x}px, ${y}px) rotate(${r}deg)`}}>
      <div style={{width: 480, height: 900, borderRadius: 64, background: '#1E2235', border: `8px solid ${INK}`, padding: 26, boxSizing: 'border-box', boxShadow: '0 30px 40px rgba(0,0,0,0.35)'}}>
        <div style={{width: '100%', height: '100%', borderRadius: 44, background: 'linear-gradient(180deg,#3B4C8C,#1D2652)', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 90, boxSizing: 'border-box'}}>
          <div style={{fontFamily: F_SANS, fontWeight: 800, fontSize: 40, color: '#C8D2FF'}}>ALARM</div>
          <div style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 150, color: '#fff', lineHeight: 1.1}}>6:30</div>
          <svg width="160" height="160" viewBox="0 0 96 96" style={{marginTop: 40, transform: `rotate(${Math.sin(f * 1.8) * 14}deg)`}}>
            <path d="M24 70 L24 46 Q24 22 48 22 Q72 22 72 46 L72 70 Z" fill="#FFD34A" {...L} />
            <rect x="16" y="70" width="64" height="10" rx="3" fill="#FFD34A" {...L} strokeWidth={4} />
          </svg>
          <div style={{marginTop: 120, display: 'flex', gap: 40}}>
            <div style={{width: 120, height: 120, borderRadius: '50%', background: RED, color: '#fff', fontFamily: F_SANS, fontWeight: 900, fontSize: 26, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>STOP</div>
            <div style={{width: 120, height: 120, borderRadius: '50%', background: '#5B6BB0', color: '#fff', fontFamily: F_SANS, fontWeight: 900, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>SNOOZE</div>
          </div>
        </div>
      </div>
      {th === 0 &&
        [0, 1, 2].map((i) => (
          <div key={i} style={{position: 'absolute', left: i % 2 ? 470 : -90, top: 140 + i * 160, fontSize: 70, fontWeight: 900, color: '#FFD34A', fontFamily: F_SANS, WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill', opacity: (f + i * 5) % 12 < 8 ? 1 : 0}}>
            {i % 2 ? ')))' : '((('}
          </div>
        ))}
    </div>
  );
};

/* ---------- big battery that fills or drains ---------- */
export const Battery: React.FC<{t0: number; t1: number; from: number; to: number; w?: number}> = ({t0, t1, from, to, w = 300}) => {
  const [t, f] = useT();
  const lv = from + (to - from) * cl((t - t0) / (t1 - t0));
  const c = lv > 0.6 ? GREEN : lv > 0.3 ? '#F2B53A' : RED;
  const blink = lv < 0.2 && f % 16 < 8;
  return (
    <div style={{position: 'relative', width: w, height: w * 1.7}}>
      <div style={{position: 'absolute', left: w * 0.33, top: 0, width: w * 0.34, height: w * 0.14, background: INK, borderRadius: 10}} />
      <div style={{position: 'absolute', left: 0, top: w * 0.12, width: w, height: w * 1.56, borderRadius: 34, border: `10px solid ${INK}`, background: '#fff', overflow: 'hidden', boxSizing: 'border-box'}}>
        <div style={{position: 'absolute', left: 12, right: 12, bottom: 12, height: `calc(${lv * 100}% - 24px)`, background: c, borderRadius: 18, opacity: blink ? 0.3 : 1}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: '38%', textAlign: 'center', fontFamily: F_SANS, fontWeight: 900, fontSize: w * 0.24, color: INK}}>{Math.round(lv * 100)}%</div>
      </div>
    </div>
  );
};

/* ---------- car driving to work (parallax city) ---------- */
export const DriveToWork: React.FC = () => {
  const [, f] = useT();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#9ED8F6,#DDF2FB)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        <circle cx="850" cy="320" r="90" fill="#FFD34A" {...L} />
        {Array.from({length: 8}, (_, i) => {
          const x = ((i * 220 - f * 3) % 1760 + 1760) % 1760 - 300;
          const h = 300 + ((i * 131) % 260);
          return <rect key={i} x={x} y={1150 - h} width="180" height={h} fill={['#B9C8E6', '#A6B8DC', '#C9D4EC'][i % 3]} {...L} />;
        })}
        {Array.from({length: 6}, (_, i) => {
          const x = ((i * 300 - f * 9) % 1800 + 1800) % 1800 - 300;
          return (
            <g key={i}>
              <rect x={x + 40} y="1060" width="20" height="100" fill="#8A5A36" {...L} strokeWidth={4} />
              <circle cx={x + 50} cy="1040" r="60" fill="#5AA65E" {...L} />
            </g>
          );
        })}
        <rect x="0" y="1150" width="1080" height="400" fill="#4B5160" {...L} />
        {Array.from({length: 8}, (_, i) => (
          <rect key={i} x={((i * 220 - f * 22) % 1760 + 1760) % 1760 - 200} y="1340" width="120" height="16" fill="#F4F4F4" />
        ))}
        <g transform={`translate(330 ${1180 + Math.abs(Math.sin(f * 0.5)) * 4})`}>
          <path d="M0 120 L20 60 Q40 20 100 20 L260 20 Q320 20 350 70 L410 80 Q440 86 440 120 L440 150 L0 150 Z" fill={RED} {...L} />
          <path d="M80 60 L110 34 L200 34 L200 70 Z M220 34 L300 34 L340 72 L220 72 Z" fill="#CFEAF6" {...L} strokeWidth={4} />
          {[90, 350].map((cx) => (
            <g key={cx} transform={`rotate(${f * 18} ${cx} 150)`}>
              <circle cx={cx} cy="150" r="42" fill={INK} />
              <circle cx={cx} cy="150" r="18" fill="#C8CCD6" />
              <line x1={cx - 18} y1="150" x2={cx + 18} y2="150" stroke={INK} strokeWidth={4} />
            </g>
          ))}
        </g>
        {[0, 1, 2].map((i) => (
          <line key={i} x1={150 - ((f * 12 + i * 40) % 120)} y1={1230 + i * 30} x2={260 - ((f * 12 + i * 40) % 120)} y2={1230 + i * 30} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- park (weekend / family) ---------- */
export const Park: React.FC = () => {
  const [, f] = useT();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#8FD6FA,#E0F6FF)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={FULL}>
        <circle cx="200" cy="300" r="90" fill="#FFD34A" {...L} />
        {[0, 1].map((i) => (
          <path key={i} transform={`translate(${((f * (0.8 + i * 0.5) + i * 600) % 1500) - 300} ${380 + i * 200})`} d="M0 60 Q20 10 70 30 Q100 0 140 30 Q190 20 190 60 Z" fill="#fff" {...L} strokeWidth={4} />
        ))}
        <path d="M-40 1000 Q300 880 600 980 Q860 900 1120 1000 L1120 1940 L-40 1940 Z" fill="#8ACB72" {...L} />
        {[
          [80, 760],
          [880, 720],
        ].map(([x, y], i) => (
          <g key={i} transform={`rotate(${Math.sin(f * 0.05 + i) * 2} ${x + 60} 1040)`}>
            <rect x={x + 45} y={y + 150} width="30" height="160" fill="#8A5A36" {...L} />
            <circle cx={x + 60} cy={y + 110} r="110" fill="#4E9E52" {...L} />
          </g>
        ))}
        <path d="M0 1240 L1080 1240 L1080 1940 L0 1940 Z" fill="#76BB60" stroke={INK} strokeWidth={5} />
        {Array.from({length: 18}, (_, i) => (
          <path key={i} d={`M${(i * 67) % 1080} ${1300 + (i * 53) % 500} l8 -24 l8 24`} fill="none" stroke="#5A9E48" strokeWidth={5} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- weekend calendar page ---------- */
export const WeekendCal: React.FC<{t0: number}> = ({t0}) => {
  const [t] = useT();
  const days = ['ISN', 'SEL', 'RAB', 'KHA', 'JUM', 'SAB', 'AHD'];
  const hl = cl((t - t0 - 0.4) / 0.4);
  return (
    <div style={{width: 760, background: '#fff', border: `7px solid ${INK}`, borderRadius: 30, overflow: 'hidden', boxShadow: '0 16px 0 rgba(0,0,0,0.15)'}}>
      <div style={{background: RED, color: '#fff', fontFamily: F_SANS, fontWeight: 900, fontSize: 56, textAlign: 'center', padding: '16px 0'}}>MINGGU INI</div>
      <div style={{display: 'flex', padding: 24, gap: 10}}>
        {days.map((d, i) => (
          <div key={d} style={{flex: 1, textAlign: 'center', padding: '20px 0', borderRadius: 18, fontFamily: F_SANS, fontWeight: 900, fontSize: 30, color: i > 4 ? '#fff' : INK, background: i > 4 ? `rgba(51,178,91,${hl})` : '#F1F1F4', border: i > 4 ? `4px solid ${INK}` : '4px solid transparent', transform: i > 4 ? `scale(${1 + hl * 0.12})` : undefined}}>
            {d}
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------- crowd: who really gets good sleep? ---------- */
export const Crowd: React.FC<{t0: number}> = ({t0}) => {
  const [t] = useT();
  const N = 24;
  const lucky = [5, 18];
  return (
    <svg width="960" height="900" viewBox="0 0 960 900">
      {Array.from({length: N}, (_, i) => {
        const x = 80 + (i % 6) * 160;
        const y = 90 + Math.floor(i / 6) * 210;
        const turn = t > t0 + 0.6 + (i % 7) * 0.08;
        const ok = lucky.includes(i);
        const col = !turn ? '#9AA6B2' : ok ? GREEN : '#B9BFC8';
        const pop = Math.min(1, Math.max(0, (t - t0 - i * 0.03) / 0.2));
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${pop})`}>
            <circle cx="0" cy="0" r="38" fill={col} {...L} />
            <path d="M-60 120 Q-60 50 0 50 Q60 50 60 120 Z" fill={col} {...L} />
            {turn && (ok ? <path d="M-14 4 Q0 18 14 4" fill="none" stroke={INK} strokeWidth={5} /> : <path d="M-14 14 Q0 2 14 14" fill="none" stroke={INK} strokeWidth={5} />)}
            {turn && ok && <text x="30" y="-30" fontSize="50">😴</text>}
          </g>
        );
      })}
    </svg>
  );
};

/* ---------- digital bedside clock flipping 2:59 → 3:00 ---------- */
export const BedClock: React.FC<{t0: number; flipAt: number}> = ({t0, flipAt}) => {
  const [t, f] = useT();
  const txt = t < flipAt ? '2:59' : '3:00';
  const glow = 0.7 + 0.3 * Math.sin(f * 0.3);
  return (
    <div style={{width: 760, height: 420, background: '#14161F', border: `8px solid ${INK}`, borderRadius: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 80px rgba(255,60,60,${0.35 * glow})`, transform: `translateY(${t < t0 + 0.2 ? (1 - (t - t0) / 0.2) * 60 : 0}px)`}}>
      <div style={{fontFamily: F_SANS, fontWeight: 900, fontVariantNumeric: 'tabular-nums', fontSize: 230, color: '#FF4A4A', textShadow: `0 0 30px rgba(255,60,60,${glow})`, letterSpacing: 10}}>{txt}</div>
      <div style={{position: 'absolute', marginTop: 300, fontFamily: F_SANS, fontWeight: 900, fontSize: 34, color: '#FF8A8A'}}>AM</div>
    </div>
  );
};

/* ---------- muscle: arm (tegang) or calf (kejang) with pulsing red + zigzag ---------- */
export const Muscle: React.FC<{kind: 'arm' | 'calf'}> = ({kind}) => {
  const [, f] = useT();
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.6);
  const shake = Math.sin(f * 2.2) * (kind === 'calf' ? 5 : 2);
  return (
    <svg width="900" height="900" viewBox="0 0 900 900" style={{transform: `translateX(${shake}px)`}}>
      {kind === 'arm' ? (
        <>
          <path d="M120 700 Q120 560 260 520 L480 470 Q560 300 640 230 Q700 180 760 230 Q800 280 740 340 Q680 420 640 560 Q620 660 520 700 Z" fill="#F4C49A" {...L} strokeWidth={8} />
          <ellipse cx="560" cy="420" rx="120" ry="80" transform="rotate(-40 560 420)" fill={RED} opacity={0.35 + pulse * 0.45} />
          <ellipse cx="330" cy="590" rx="140" ry="60" transform="rotate(-12 330 590)" fill={RED} opacity={0.3 + pulse * 0.4} />
        </>
      ) : (
        <>
          <path d="M360 60 L540 60 Q600 260 560 460 Q540 600 560 720 L700 760 Q760 790 720 830 L380 830 Q350 700 360 560 Q300 360 360 60 Z" fill="#F4C49A" {...L} strokeWidth={8} />
          <ellipse cx="470" cy="360" rx="110" ry="170" fill={RED} opacity={0.35 + pulse * 0.5} />
        </>
      )}
      {Array.from({length: 4}, (_, i) => {
        const a = (i / 4) * Math.PI * 2 + 0.6;
        const cx = (kind === 'arm' ? 520 : 470) + Math.cos(a) * 230;
        const cy = (kind === 'arm' ? 450 : 360) + Math.sin(a) * 230;
        return <path key={i} d={`M${cx - 30} ${cy - 30} l20 15 l-14 12 l24 18`} fill="none" stroke="#FFD34A" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={(f + i * 4) % 10 < 7 ? 1 : 0.2} />;
      })}
    </svg>
  );
};

/* ---------- periodic table tile for Mg ---------- */
export const MgTile: React.FC<{size?: number}> = ({size = 560}) => {
  const [, f] = useT();
  return (
    <div style={{width: size, height: size, background: 'linear-gradient(150deg,#5FD68A,#2E9E58)', border: `10px solid ${INK}`, borderRadius: 40, position: 'relative', boxShadow: `0 0 ${60 + Math.sin(f * 0.2) * 30}px rgba(95,214,138,0.8), 0 20px 0 rgba(0,0,0,0.2)`, color: '#fff', fontFamily: F_SANS}}>
      <div style={{position: 'absolute', left: 40, top: 30, fontWeight: 900, fontSize: size * 0.12}}>12</div>
      <div style={{position: 'absolute', right: 40, top: 40, fontWeight: 800, fontSize: size * 0.07}}>24.305</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: size * 0.2, textAlign: 'center', fontWeight: 900, fontSize: size * 0.42, WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke fill'}}>Mg</div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: size * 0.08, textAlign: 'center', fontWeight: 900, fontSize: size * 0.1}}>Magnesium</div>
    </div>
  );
};

/* ---------- nutrients orbiting a body silhouette; Mg singled out at `focus` ---------- */
export const NutrientOrbit: React.FC<{focus: number}> = ({focus}) => {
  const [t, f] = useT();
  const fo = cl((t - focus) / 0.5);
  const items = [
    ['Ca', '#7FB3FF'],
    ['Zn', '#C49BFF'],
    ['Fe', '#FF9A7A'],
    ['D', '#FFD34A'],
    ['B12', '#FF8CC6'],
    ['Mg', '#4CD06E'],
  ];
  return (
    <svg width="1080" height="1100" viewBox="0 0 1080 1100">
      <g opacity={1 - fo * 0.6}>
        <circle cx="540" cy="300" r="100" fill="#DDE6F0" {...L} />
        <path d="M380 860 Q380 470 540 450 Q700 470 700 860 Z" fill="#DDE6F0" {...L} />
      </g>
      {items.map(([n, c], i) => {
        const isMg = n === 'Mg';
        const a = (i / items.length) * Math.PI * 2 + f * 0.025;
        let x = 540 + Math.cos(a) * 400;
        let y = 560 + Math.sin(a) * 300;
        let r = 78;
        let o = 1;
        if (isMg) {
          x = x + (540 - x) * fo;
          y = y + (560 - y) * fo;
          r = 78 + fo * 150;
        } else o = 1 - fo;
        return (
          <g key={n} opacity={o}>
            <circle cx={x} cy={y} r={r} fill={c} {...L} strokeWidth={6} />
            <text x={x} y={y + r * 0.22} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={r * 0.62} fill="#fff" stroke={INK} strokeWidth={4} paintOrder="stroke">
              {n}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/* ---------- benefit icon tiles: muscle / nerve / energy ---------- */
export const BenefitIcon: React.FC<{kind: 'otot' | 'saraf' | 'tenaga' | 'relaks' | 'stres' | 'tidur'; size?: number}> = ({kind, size = 300}) => {
  const [, f] = useT();
  const body = (() => {
    switch (kind) {
      case 'otot':
        return (
          <g transform={`rotate(${Math.sin(f * 0.2) * 6} 100 120)`}>
            <path d="M40 150 Q40 110 80 104 L110 98 Q120 60 140 46 Q156 36 166 50 Q172 64 158 74 Q146 90 144 116 Q140 150 100 160 Z" fill="#F4C49A" {...L} />
            <path d="M108 92 Q140 70 150 110" fill="none" stroke={INK} strokeWidth={4} />
          </g>
        );
      case 'saraf':
        return (
          <g>
            <path d="M30 100 Q70 60 100 100 T170 100" fill="none" stroke="#B48CFF" strokeWidth={12} strokeLinecap="round" />
            <circle cx="40" cy="96" r="22" fill="#B48CFF" {...L} />
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M40 96 L${20 + i * 10} ${60 - i * 6}`} stroke={INK} strokeWidth={4} />
            ))}
            <circle cx={30 + ((f * 4) % 140)} cy={100 + Math.sin(((f * 4) % 140) / 22) * -18} r="12" fill="#FFE45C" style={{filter: 'drop-shadow(0 0 8px #FFB020)'}} />
          </g>
        );
      case 'tenaga':
        return <path d="M110 20 L50 110 L95 110 L80 180 L150 80 L105 80 Z" fill="#FFD34A" {...L} strokeWidth={6} transform={`scale(${1 + Math.sin(f * 0.3) * 0.05})`} style={{transformOrigin: '100px 100px'}} />;
      case 'relaks':
        return (
          <g>
            <path d="M30 120 Q100 60 170 120" fill="none" stroke="#7FD6FF" strokeWidth={10} strokeLinecap="round" transform={`translate(0 ${Math.sin(f * 0.15) * 6})`} />
            <path d="M30 150 Q100 90 170 150" fill="none" stroke="#7FD6FF" strokeWidth={10} strokeLinecap="round" opacity={0.6} transform={`translate(0 ${Math.sin(f * 0.15 + 1) * 6})`} />
            <circle cx="100" cy="70" r="26" fill="#F4C49A" {...L} />
          </g>
        );
      case 'stres':
        return (
          <g>
            <circle cx="100" cy="100" r="60" fill="#FFB0B0" {...L} />
            <path d="M70 120 Q100 100 130 120" fill="none" stroke={INK} strokeWidth={5} />
            <path d="M40 40 L60 60 M160 40 L140 60" stroke={RED} strokeWidth={6} strokeLinecap="round" />
            <path d="M30 170 L170 30" stroke={GREEN} strokeWidth={14} strokeLinecap="round" opacity={0.9} />
          </g>
        );
      default:
        return (
          <g>
            <path d="M120 40 A60 60 0 1 0 160 120 A48 48 0 1 1 120 40 Z" fill="#F6E8A8" {...L} />
            <text x="130" y="70" fontFamily="Montserrat" fontWeight={900} fontSize={36} fill={NAVY} transform={`translate(0 ${-((f * 0.6) % 20)})`}>z</text>
          </g>
        );
    }
  })();
  return (
    <svg width={size} height={size} viewBox="0 0 200 200">
      <circle cx="100" cy="100" r="94" fill="#fff" {...L} strokeWidth={6} />
      {body}
    </svg>
  );
};

/* ---------- search bar typing ---------- */
export const SearchBar: React.FC<{t0: number; text: string}> = ({t0, text}) => {
  const [t, f] = useT();
  const n = Math.floor(cl((t - t0) / 1.3) * text.length);
  return (
    <div style={{width: 900, background: '#fff', border: `7px solid ${INK}`, borderRadius: 999, padding: '30px 50px', display: 'flex', alignItems: 'center', gap: 30, boxShadow: '0 14px 0 rgba(0,0,0,0.15)'}}>
      <svg width="70" height="70" viewBox="0 0 70 70">
        <circle cx="30" cy="30" r="20" fill="none" stroke={INK} strokeWidth={8} />
        <line x1="45" y1="45" x2="62" y2="62" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      </svg>
      <div style={{fontFamily: F_SANS, fontWeight: 800, fontSize: 52, color: INK, whiteSpace: 'nowrap'}}>
        {text.slice(0, n)}
        <span style={{opacity: f % 20 < 10 ? 1 : 0}}>|</span>
      </div>
    </div>
  );
};

/* ---------- Mg bisglycinate molecule (Mg + 2 glycine), rotating ---------- */
export const Molecule: React.FC = () => {
  const [, f] = useT();
  const a = Math.sin(f * 0.04) * 0.55;
  const atom = (x: number, y: number, r: number, c: string, l: string, k: number) => {
    const z = Math.sin(a + k);
    const px = 540 + (x - 540) * Math.cos(a) ;
    return (
      <g key={l + k}>
        <circle cx={px} cy={y} r={r * (0.9 + z * 0.1)} fill={c} {...L} />
        <text x={px} y={y + r * 0.25} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={r * 0.7} fill="#fff" stroke={INK} strokeWidth={3} paintOrder="stroke">
          {l}
        </text>
      </g>
    );
  };
  const pts: [number, number, number, string, string][] = [
    [540, 560, 110, '#4CD06E', 'Mg'],
    [330, 420, 56, '#FF6B6B', 'O'],
    [330, 700, 56, '#5B8FE8', 'N'],
    [750, 420, 56, '#FF6B6B', 'O'],
    [750, 700, 56, '#5B8FE8', 'N'],
    [180, 480, 52, '#5A5F73', 'C'],
    [180, 650, 52, '#5A5F73', 'C'],
    [900, 480, 52, '#5A5F73', 'C'],
    [900, 650, 52, '#5A5F73', 'C'],
  ];
  const bonds = [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [1, 5],
    [5, 6],
    [6, 2],
    [3, 7],
    [7, 8],
    [8, 4],
  ];
  const X = (i: number) => 540 + (pts[i][0] - 540) * Math.cos(a);
  return (
    <svg width="1080" height="1100" viewBox="0 0 1080 1100">
      {bonds.map(([i, j], k) => (
        <line key={k} x1={X(i)} y1={pts[i][1]} x2={X(j)} y2={pts[j][1]} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      ))}
      {pts.map(([x, y, r, c, l], k) => atom(x, y, r, c, l, k))}
    </svg>
  );
};

/* ---------- capsules pouring in + counter ---------- */
export const CapsulePour: React.FC<{t0: number; n?: number}> = ({t0, n = 60}) => {
  const [t] = useT();
  const d = t - t0;
  const shown = Math.floor(cl(d / 1.6) * n);
  return (
    <>
      <svg width="1080" height="1200" viewBox="0 0 1080 1200" style={{position: 'absolute', left: 0, top: 200}}>
        {Array.from({length: n}, (_, i) => {
          const start = (i / n) * 1.6;
          const k = cl((d - start) / 0.45);
          if (k <= 0) return null;
          const col = i % 10;
          const row = Math.floor(i / 10);
          const tx = 120 + col * 86 + (row % 2) * 30;
          const ty = 940 - row * 52;
          const y = -200 + (ty + 200) * (k * k);
          const rot = (1 - k) * 180 + ((i * 37) % 40) - 20;
          return (
            <g key={i} transform={`translate(${tx} ${y}) rotate(${rot})`}>
              <rect x="-36" y="-17" width="72" height="34" rx="17" fill="#F4F0E6" stroke={INK} strokeWidth={4} />
              <rect x="0" y="-17" width="36" height="34" rx="17" fill="#B8E6C2" stroke={INK} strokeWidth={4} />
            </g>
          );
        })}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: F_SANS, fontWeight: 900, fontSize: 240, color: '#fff', WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill'}}>{shown}</div>
    </>
  );
};

/* ---------- warning icons: kidney / heart ECG / pills ---------- */
export const WarnIcon: React.FC<{kind: 'ginjal' | 'jantung' | 'ubat'; size?: number}> = ({kind, size = 260}) => {
  const [, f] = useT();
  let g: React.ReactNode;
  if (kind === 'ginjal')
    g = (
      <g>
        <path d="M70 40 Q30 40 30 100 Q30 160 70 160 Q95 160 92 130 Q88 110 100 100 Q88 90 92 70 Q95 40 70 40 Z" fill="#C8504A" {...L} />
        <path d="M130 40 Q170 40 170 100 Q170 160 130 160 Q105 160 108 130 Q112 110 100 100 Q112 90 108 70 Q105 40 130 40 Z" fill="#C8504A" {...L} />
      </g>
    );
  else if (kind === 'jantung') {
    const off = (f * 5) % 200;
    g = (
      <g>
        <path d="M100 160 C30 120 30 60 70 56 Q90 56 100 76 Q110 56 130 56 C170 60 170 120 100 160 Z" fill={RED} {...L} transform={`scale(${1 + (f % 18 < 4 ? 0.06 : 0)})`} style={{transformOrigin: '100px 100px'}} />
        <polyline points="20,110 60,110 70,80 82,140 94,60 106,130 116,110 180,110" fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="200" strokeDashoffset={off} />
      </g>
    );
  } else
    g = (
      <g>
        <rect x="56" y="70" width="88" height="100" rx="12" fill="#fff" {...L} />
        <rect x="50" y="44" width="100" height="32" rx="6" fill="#F28C38" {...L} />
        <rect x="70" y="100" width="60" height="40" fill="#7FD6FF" stroke={INK} strokeWidth={3} />
      </g>
    );
  return (
    <svg width={size} height={size} viewBox="0 0 200 200">
      <circle cx="100" cy="100" r="94" fill="#FFF4D6" {...L} strokeWidth={6} />
      {g}
      <g transform="translate(140 140)">
        <path d="M0 -34 L32 26 L-32 26 Z" fill="#FFD34A" {...L} strokeWidth={4} />
        <text x="0" y="20" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={36} fill={INK}>!</text>
      </g>
    </svg>
  );
};

/* ---------- body sending warning signs (red ! pinging) ---------- */
export const WarnPings: React.FC<{t0: number}> = ({t0}) => {
  const [t] = useT();
  const pts = [
    [180, 420],
    [820, 380],
    [140, 820],
    [860, 860],
    [500, 260],
  ];
  return (
    <>
      {pts.map(([x, y], i) => {
        const a = t - t0 - i * 0.35;
        if (a < 0) return null;
        const ring = (a % 1) * 1;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y}}>
            <div style={{position: 'absolute', left: -60 - ring * 40, top: -60 - ring * 40, width: 120 + ring * 80, height: 120 + ring * 80, borderRadius: '50%', border: `6px solid ${RED}`, opacity: 1 - ring}} />
            <div style={{position: 'absolute', left: -50, top: -50, width: 100, height: 100, borderRadius: '50%', background: RED, border: `5px solid ${INK}`, color: '#fff', fontFamily: F_SANS, fontWeight: 900, fontSize: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, a / 0.2)})`}}>!</div>
          </div>
        );
      })}
    </>
  );
};

/* ---------- floating hearts / Zzz particles ---------- */
export const Floaters: React.FC<{kind: 'heart' | 'z' | 'sparkle'; x: number; y: number; n?: number}> = ({kind, x, y, n = 6}) => {
  const [, f] = useT();
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const k = ((f + i * (90 / n)) % 90) / 90;
        const ch = kind === 'heart' ? '❤' : kind === 'z' ? 'Z' : '✦';
        const col = kind === 'heart' ? '#FF5C8A' : kind === 'z' ? '#fff' : '#FFE45C';
        return (
          <div key={i} style={{position: 'absolute', left: x + Math.sin(k * 6 + i) * 60 + (i % 3) * 50, top: y - k * 380, fontSize: 50 + (i % 3) * 22, color: col, opacity: k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85, fontFamily: F_SANS, fontWeight: 900, WebkitTextStroke: `3px ${INK}`, paintOrder: 'stroke fill'}}>
            {ch}
          </div>
        );
      })}
    </>
  );
};

/* ---------- 3 panel split screen (juggling life) ---------- */
export const Panel: React.FC<{at: number; x: number; y: number; w: number; h: number; color: string; children: React.ReactNode; rot?: number}> = ({at, x, y, w, h, color, children, rot = 0}) => {
  const [t] = useT();
  const p = cl((t - at) / 0.3);
  if (p <= 0) return null;
  const e = 1 - Math.pow(1 - p, 3);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: color, border: `8px solid ${INK}`, borderRadius: 30, overflow: 'hidden', transform: `translateX(${(1 - e) * 1200}px) rotate(${rot}deg)`, boxShadow: '0 16px 0 rgba(0,0,0,0.2)'}}>
      {children}
    </div>
  );
};
