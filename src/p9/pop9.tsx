// Style 9 kit: pop-art backgrounds, bold-ink props, pills, starbursts, hard shadows, comic camera.
import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {INK} from './Popgirl';

const S = {stroke: INK, strokeWidth: 9, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
// light from the top-left → every element casts the same hard shadow down-right
export const HARD = 'drop-shadow(14px 14px 0 rgba(21,21,21,0.9))';

export const PopBg: React.FC<{kind: 'dots' | 'burst' | 'stripes' | 'grid' | 'plain'; a: string; b: string}> = ({kind, a, b}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: a, overflow: 'hidden'}}>
      {kind === 'dots' && <AbsoluteFill style={{backgroundImage: `radial-gradient(${b} 9px, transparent 10px)`, backgroundSize: '44px 44px', opacity: 0.6, backgroundPosition: `${f * 0.6}px ${f * 0.6}px`}} />}
      {kind === 'stripes' && <AbsoluteFill style={{backgroundImage: `repeating-linear-gradient(135deg, ${b} 0 40px, transparent 40px 80px)`, opacity: 0.5, backgroundPosition: `${f * 1.5}px 0`}} />}
      {kind === 'grid' && <AbsoluteFill style={{backgroundImage: `linear-gradient(${b} 4px, transparent 4px), linear-gradient(90deg, ${b} 4px, transparent 4px)`, backgroundSize: '90px 90px', opacity: 0.45}} />}
      {kind === 'burst' && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <g transform={`translate(540 860) rotate(${f * 0.4})`}>
            {Array.from({length: 24}, (_, i) => (
              <polygon key={i} points={`0,0 ${Math.cos((i * Math.PI) / 12) * 1800},${Math.sin((i * Math.PI) / 12) * 1800} ${Math.cos(((i + 0.5) * Math.PI) / 12) * 1800},${Math.sin(((i + 0.5) * Math.PI) / 12) * 1800}`} fill={b} opacity={0.55} />
            ))}
          </g>
        </svg>
      )}
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(0,0,0,0.12) 2px, transparent 2.5px)', backgroundSize: '12px 12px', mixBlendMode: 'multiply', opacity: 0.5}} />
    </AbsoluteFill>
  );
};

export const PopIn: React.FC<{at: number; until?: number; children: React.ReactNode; boing?: boolean}> = ({at, until = 999, children, boing}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < at * fps || f >= until * fps) return null;
  const s = spring({frame: f - Math.round(at * fps), fps, config: {damping: boing ? 7 : 11, mass: 0.5, stiffness: 180}});
  return <div style={{transform: `scale(${interpolate(s, [0, 1], [0.2, 1])})`, opacity: Math.min(1, s * 3)}}>{children}</div>;
};
export const Pill: React.FC<{at: number; text: string; bg?: string; color?: string; size?: number; until?: number}> = ({at, text, bg = '#FFFFFF', color = INK, size = 58, until}) => (
  <PopIn at={at} until={until}>
    <div style={{background: bg, color, fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: size, padding: '10px 30px', borderRadius: 999, border: `7px solid ${INK}`, boxShadow: `9px 9px 0 ${INK}`, whiteSpace: 'nowrap'}}>{text}</div>
  </PopIn>
);
export const Row: React.FC<{y: number; children: React.ReactNode; gap?: number}> = ({y, children, gap = 16}) => <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap, flexWrap: 'wrap', padding: '0 30px'}}>{children}</div>;
export const At: React.FC<{x: number; y: number; children: React.ReactNode; shadow?: boolean; r?: number; s?: number}> = ({x, y, children, shadow = true, r = 0, s = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, filter: shadow ? HARD : undefined, transform: `rotate(${r}deg) scale(${s})`, transformOrigin: '50% 50%'}}>{children}</div>
);
export const Burst: React.FC<{text: string; sub?: string; size?: number; color?: string}> = ({text, sub, size = 420, color = '#FFE11A'}) => {
  const f = useCurrentFrame();
  const n = 16;
  const pts = Array.from({length: n * 2}, (_, i) => {
    const r = i % 2 ? size * 0.36 : size * 0.5;
    const a = (i * Math.PI) / n + f * 0.01;
    return `${size / 2 + Math.cos(a) * r},${size / 2 + Math.sin(a) * r}`;
  }).join(' ');
  return (
    <div style={{position: 'relative', width: size, height: size}}>
      <svg width={size} height={size} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <polygon points={pts} fill={color} {...S} />
      </svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, color: INK, lineHeight: 0.95}}>
        <div style={{fontSize: size * 0.24}}>{text}</div>
        {sub && <div style={{fontSize: size * 0.08}}>{sub}</div>}
      </div>
    </div>
  );
};
export const Bottle: React.FC<{h: number}> = ({h}) => <Img src={staticFile('aztk9/bottle.png')} style={{height: h, display: 'block'}} />;

// generic foundation bottle (no brand); can sprout legs and run
export const Foundation: React.FC<{s?: number; run?: boolean; sweat?: boolean}> = ({s = 1, run, sweat}) => {
  const f = useCurrentFrame();
  const k = Math.sin(f * 0.8);
  return (
    <svg width={220 * s} height={340 * s} viewBox="-110 -170 220 340" style={{overflow: 'visible'}}>
      {run && (
        <g>
          <path d={`M-30 110 L ${-30 + k * 30} 160`} {...S} strokeWidth={10} />
          <path d={`M30 110 L ${30 - k * 30} 160`} {...S} strokeWidth={10} />
          <path d={`M-70 20 L ${-110} ${-10 + k * 20}`} {...S} strokeWidth={10} />
          <path d={`M70 20 L ${110} ${-10 - k * 20}`} {...S} strokeWidth={10} />
        </g>
      )}
      <rect x={-70} y={-80} width={140} height={190} rx={26} fill="#E8B48C" {...S} />
      <rect x={-34} y={-140} width={68} height={62} rx={10} fill="#2A2A2A" {...S} />
      <rect x={-46} y={-30} width={92} height={60} rx={10} fill="#FFF4E8" stroke={INK} strokeWidth={5} />
      <path d="M-50 -70 L-50 90" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
      {run && (
        <g>
          <circle cx={-20} cy={-50} r={9} fill={INK} />
          <circle cx={20} cy={-50} r={9} fill={INK} />
          <ellipse cx={0} cy={-20} rx={12} ry={14} fill="#8E1B2A" stroke={INK} strokeWidth={4} />
        </g>
      )}
      {sweat && <path d="M84 -70 q 14 26 0 34 q -14 -8 0 -34 Z" fill="#7FD4FF" stroke={INK} strokeWidth={4} />}
    </svg>
  );
};
export const Trowel: React.FC<{r?: number}> = ({r = 0}) => (
  <svg width={360} height={260} viewBox="-180 -130 360 260" style={{overflow: 'visible', transform: `rotate(${r}deg)`}}>
    <path d="M-150 40 L 60 -60 L 120 40 Z" fill="#B8C2CC" {...S} />
    <path d="M60 -60 L 90 -110 L 150 -110" {...S} strokeWidth={12} fill="none" />
    <rect x={140} y={-130} width={40} height={60} rx={10} fill="#C98A4B" {...S} />
    <path d="M-120 34 L 90 30" stroke="#8E959C" strokeWidth={8} />
  </svg>
);
export const Roller: React.FC<{r?: number}> = ({r = 0}) => (
  <svg width={300} height={360} viewBox="-150 -180 300 360" style={{overflow: 'visible', transform: `rotate(${r}deg)`}}>
    <rect x={-130} y={-170} width={260} height={90} rx={30} fill="#FF4FA3" {...S} />
    <path d="M110 -125 L 140 -125 L 140 -40 L 0 -40 L 0 160" {...S} strokeWidth={12} fill="none" />
    <rect x={-22} y={60} width={44} height={110} rx={16} fill="#FFD31A" {...S} />
  </svg>
);
export const Stopwatch: React.FC<{secs: number}> = ({secs}) => {
  const a = (1 - secs / 10) * 360;
  return (
    <svg width={460} height={520} viewBox="-230 -280 460 520" style={{overflow: 'visible'}}>
      <rect x={-34} y={-276} width={68} height={50} rx={10} fill="#FF4B3E" {...S} />
      <circle r={220} fill="#FFFFFF" {...S} strokeWidth={12} />
      <path d={`M0 0 L0 -190 A 190 190 0 ${a > 180 ? 1 : 0} 1 ${Math.sin((a * Math.PI) / 180) * 190} ${-Math.cos((a * Math.PI) / 180) * 190} Z`} fill="#FFE11A" />
      <path d={`M0 0 L ${Math.sin((a * Math.PI) / 180) * 170} ${-Math.cos((a * Math.PI) / 180) * 170}`} {...S} strokeWidth={14} />
      <circle r={16} fill={INK} />
      <text y={150} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={110} fill={INK} stroke="#FFFFFF" strokeWidth={14} paintOrder="stroke">
        {String(Math.max(0, Math.ceil(secs))).padStart(2, '0')}
      </text>
    </svg>
  );
};
export const Magnet: React.FC = () => (
  <svg width={300} height={300} viewBox="-150 -150 300 300" style={{overflow: 'visible'}}>
    <path d="M-100 -100 L -100 20 A 100 100 0 0 0 100 20 L 100 -100 L 40 -100 L 40 20 A 40 40 0 0 1 -40 20 L -40 -100 Z" fill="#EF4444" {...S} />
    <rect x={-100} y={-130} width={60} height={50} fill="#D9D9D9" {...S} />
    <rect x={40} y={-130} width={60} height={50} fill="#D9D9D9" {...S} />
  </svg>
);
// invisible shield dome made of hexagons
export const Shield: React.FC<{k: number}> = ({k}) => {
  const f = useCurrentFrame();
  return (
    <svg width={900} height={1000} viewBox="-450 -520 900 1000" style={{overflow: 'visible'}}>
      <ellipse cx={0} cy={0} rx={400 * k} ry={470 * k} fill="rgba(160,230,255,0.18)" stroke="#5BC8FF" strokeWidth={10} />
      {Array.from({length: 40}, (_, i) => {
        const a = (i / 40) * Math.PI * 2;
        const x = Math.cos(a) * 360 * k;
        const y = Math.sin(a) * 420 * k;
        const o = 0.4 + 0.6 * Math.abs(Math.sin(f * 0.1 + i));
        return <polygon key={i} points={Array.from({length: 6}, (_, j) => `${x + Math.cos((j * Math.PI) / 3) * 30 * k},${y + Math.sin((j * Math.PI) / 3) * 30 * k}`).join(' ')} fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={o} />;
      })}
    </svg>
  );
};
export const Bubbles: React.FC<{n?: number; x?: number; y?: number; w?: number; h?: number; speed?: number}> = ({n = 30, x = 0, y = 0, w = 1080, h = 1920, speed = 60}) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {Array.from({length: n}, (_, i) => {
        const r = (k: number) => {
          const v = Math.sin(i * 77.7 + k * 3.1) * 43758.5;
          return v - Math.floor(v);
        };
        const yy = y + ((r(1) * h - (f / 30) * speed * (0.5 + r(2)) + h * 10) % h);
        const xx = x + r(3) * w + Math.sin(f * 0.08 + i) * 12;
        const rad = 8 + r(4) * 26;
        return (
          <g key={i}>
            <circle cx={xx} cy={yy} r={rad} fill="rgba(255,255,255,0.35)" stroke={INK} strokeWidth={4} />
            <circle cx={xx - rad * 0.35} cy={yy - rad * 0.35} r={rad * 0.25} fill="#FFFFFF" />
          </g>
        );
      })}
    </svg>
  );
};
// face macro used for the split screen: left cement cracking, right foam soaking in
export const SkinTile: React.FC<{kind: 'cement' | 'foam'; k: number}> = ({kind, k}) => (
  <svg width={480} height={560} viewBox="0 0 480 560" style={{overflow: 'visible'}}>
    <rect x={0} y={0} width={480} height={560} rx={40} fill="#FFD2B3" {...S} />
    {kind === 'cement' ? (
      <>
        <rect x={20} y={80} width={440} height={300} rx={20} fill="#A9A9A9" stroke={INK} strokeWidth={6} opacity={Math.min(1, k * 2)} />
        <path d="M60 120 L130 200 L100 260 L180 330 M300 100 L260 180 L320 240 L280 340 M420 140 L370 210" stroke={INK} strokeWidth={6} fill="none" strokeDasharray={`${Math.max(0, k - 0.4) * 1400} 900`} />
      </>
    ) : (
      <>
        {Array.from({length: 14}, (_, i) => {
          const sink = Math.min(1, k * 1.4);
          const x = 60 + (i % 5) * 90;
          const y = 120 + Math.floor(i / 5) * 110 + sink * 40;
          return <circle key={i} cx={x} cy={y} r={30 * (1 - sink * 0.8)} fill="#FFF6FA" stroke="#F2A9C4" strokeWidth={4} opacity={1 - sink * 0.6} />;
        })}
        <ellipse cx={240} cy={420} rx={160 * k} ry={30 * k} fill="#FFFFFF" opacity={0.5} />
      </>
    )}
  </svg>
);
export const Arrows: React.FC<{k: number}> = ({k}) => (
  <svg width={600} height={400} viewBox="-300 -200 600 400" style={{overflow: 'visible'}}>
    {[0, 1, 2, 3].map((i) => {
      const a = [-160, -20, 20, 160][i];
      const d = 80 + k * 140;
      const x = Math.cos((a * Math.PI) / 180) * d;
      const y = Math.sin((a * Math.PI) / 180) * d * 0.6;
      return <path key={i} d={`M${x * 0.4} ${y * 0.4} L${x} ${y}`} stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" markerEnd="url(#ah)" />;
    })}
    <defs>
      <marker id="ah" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
        <path d="M0 0 L4 2 L0 4 Z" fill="#FFFFFF" />
      </marker>
    </defs>
  </svg>
);
export const Shake: React.FC<{amt: number; children: React.ReactNode}> = ({amt, children}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{transform: `translate(${Math.sin(f * 2.3) * amt}px, ${Math.cos(f * 1.9) * amt}px)`}}>{children}</AbsoluteFill>;
};
