// ICE LERSKIN — Puppet Science Gag (2D modular cutout puppet "Aiman" with hinged parts, dark neon wireframe
// science beats, Figma-style blue bounding-box captions). Real bottle PNG.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import caps from '../captions-icepuppet.json';
import {Handle3} from '../s3/ui3';
import {Bottle, Captions, type Cap, clamp, ease, Footer, lerp, pop, SANS, Stamp, timing, YEL, HyperCam, SpeedLines, type Shot} from './kit';

export const ICEPP_S = 40.7;
const C = caps as Cap[];
const {w, ls, wl} = timing(C);
const T = {l1: ls(1), l2: ls(2), l3: ls(3), l4: ls(4), l5: ls(5), leraikan: w('leraikan'), ginseng: w('ginseng'), siku: w('siku'), buku: w('buku'), lengan: w('lengan'), sunscreen: w('sunscreen'), exfoliant: w('exfoliant'), muka: wl('muka', 2)};
const OUT = '#14121F';
const NEON = '#39E6FF';

const Paper: React.FC<{t: number; col: string}> = ({t, col}) => (
  <AbsoluteFill style={{background: col}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.18}}>
      {Array.from({length: 60}, (_, i) => <circle key={i} cx={(i * 197) % 1080} cy={(i * 331) % 1920} r={2 + (i % 3)} fill="#000" />)}
    </svg>
    <div style={{position: 'absolute', left: 80, top: 480, width: 920, height: 760, borderRadius: 30, background: 'rgba(255,255,255,0.35)', transform: `rotate(${Math.sin(t * 0.5) * 0.6}deg)`}} />
  </AbsoluteFill>
);
// cut-out puppet: each part is a flat shape with a white paper rim + hard shadow, rotating on pins
type PExpr = 'shock' | 'scared' | 'smile' | 'point';
const Part: React.FC<{children: React.ReactNode}> = ({children}) => <g style={{filter: 'drop-shadow(6px 8px 0 rgba(0,0,0,0.35))'}}>{children}</g>;
const Aiman: React.FC<{t: number; x: number; y: number; s?: number; expr: PExpr; armR?: number; armL?: number; goggles?: boolean; lean?: number}> = ({t, x, y, s = 1, expr, armR = 0, armL = 0, goggles, lean = 0}) => {
  const bob = Math.sin(t * 5) * 4;
  const head = Math.sin(t * 3) * 4 + lean;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(${x},${y + bob}) scale(${s})`} stroke="#fff" strokeWidth={8} strokeLinejoin="round">
        {/* legs */}
        <Part>
          <rect x={-70} y={200} width={60} height={200} rx={16} fill="#2B3A67" />
          <rect x={10} y={200} width={60} height={200} rx={16} fill="#2B3A67" />
        </Part>
        {/* torso */}
        <Part>
          <path d="M-110,230 L-95,40 Q0,0 95,40 L110,230 Z" fill="#20B486" />
          <path d="M-30,40 L0,90 L30,40" fill="none" stroke={OUT} strokeWidth={6} />
        </Part>
        {/* arms on pins */}
        <g transform={`translate(-95,60) rotate(${20 + armL})`}>
          <Part>
            <rect x={-26} y={0} width={52} height={170} rx={24} fill="#20B486" />
            <circle cx={0} cy={180} r={30} fill="#D9A27C" />
          </Part>
          <circle r={7} fill={OUT} stroke="none" />
        </g>
        <g transform={`translate(95,60) rotate(${-20 - armR})`}>
          <Part>
            <rect x={-26} y={0} width={52} height={170} rx={24} fill="#20B486" />
            <circle cx={0} cy={180} r={30} fill="#D9A27C" />
            {expr === 'point' && <rect x={-8} y={190} width={16} height={50} rx={8} fill="#D9A27C" />}
          </Part>
          <circle r={7} fill={OUT} stroke="none" />
        </g>
        {/* head on pin */}
        <g transform={`translate(0,20) rotate(${head})`}>
          <Part>
            <rect x={-95} y={-220} width={190} height={210} rx={70} fill="#D9A27C" />
            <path d="M-100,-150 Q-100,-250 0,-250 Q100,-250 100,-150 L80,-170 L40,-150 L0,-175 L-40,-150 L-80,-170 Z" fill="#1E1B2E" />
          </Part>
          <g stroke={OUT} strokeWidth={6}>
            {expr === 'shock' || expr === 'scared' ? (
              <>
                <circle cx={-38} cy={-110} r={22} fill="#fff" />
                <circle cx={38} cy={-110} r={22} fill="#fff" />
                <circle cx={-38} cy={-106} r={8} fill={OUT} />
                <circle cx={38} cy={-106} r={8} fill={OUT} />
                <ellipse cx={0} cy={-45} rx={expr === 'shock' ? 20 : 30} ry={expr === 'shock' ? 26 : 10} fill="#7A2230" />
              </>
            ) : (
              <>
                <path d="M-58,-110 q20,-18 40,0 M18,-110 q20,-18 40,0" fill="none" />
                <path d="M-36,-55 q36,34 72,0 Z" fill="#fff" />
              </>
            )}
            {goggles && (
              <g fill="rgba(160,255,200,0.35)" stroke="#333" strokeWidth={8}>
                <rect x={-80} y={-140} width={72} height={56} rx={20} />
                <rect x={8} y={-140} width={72} height={56} rx={20} />
                <line x1={-8} y1={-112} x2={8} y2={-112} />
              </g>
            )}
          </g>
        </g>
      </g>
    </svg>
  );
};
const NeonBg: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #10213F, #05070F 75%)'}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: 18}, (_, i) => (
        <path key={i} d={`M0,${900 + i * 30} ${Array.from({length: 28}, (_, j) => `L${j * 40},${900 + i * 30 + Math.sin(j * 0.5 + i * 0.7 + t) * (10 + i)}`).join(' ')}`} fill="none" stroke={NEON} strokeOpacity={0.08 + i * 0.012} strokeWidth={2} />
      ))}
    </svg>
  </AbsoluteFill>
);
const S1: React.FC<{t: number}> = ({t}) => (
  <>
    <Paper t={t} col="#FFC94A" />
    <Aiman t={t} x={420} y={900} s={1.15} expr="shock" armR={70} />
    <Bottle t={t} at={0.2} cx={720} cy={860} h={460} rot={-12} float={false} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 240, textAlign: 'center', transform: `scale(${pop(t, 0.3)}) rotate(-2deg)`}}>
      <span style={{fontFamily: SANS, fontWeight: 900, fontSize: 96, color: '#fff', background: OUT, padding: '8px 30px', borderRadius: 18}}>ASID = BAHAYA?</span>
    </div>
  </>
);
const S2: React.FC<{t: number}> = ({t}) => {
  const k = t - T.l1;
  return (
    <>
      <Paper t={t} col="#9BE7C4" />
      <AbsoluteFill style={{filter: 'grayscale(0.4)'}}>
        <Aiman t={t} x={380} y={900} s={1.05} expr="scared" goggles lean={-10} armR={40} armL={-30} />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <g transform="translate(780,1000)" stroke="#fff" strokeWidth={8}>
            <path d="M-40,-160 L40,-160 L40,-60 L110,100 Q120,130 90,130 L-90,130 Q-120,130 -110,100 L-40,-60 Z" fill="#7CFF6B" />
            {Array.from({length: 6}, (_, i) => {
              const u = (k * 0.7 + i / 6) % 1;
              return <circle key={i} cx={Math.sin(i * 2 + k * 3) * 40} cy={-170 - u * 360} r={30 + u * 50} fill="#7CFF6B" opacity={0.5 * (1 - u)} stroke="none" />;
            })}
          </g>
        </svg>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 60, top: 300, fontFamily: SANS, fontWeight: 800, fontSize: 34, color: OUT, background: '#fff', padding: '6px 18px', borderRadius: 10, border: `5px solid ${OUT}`, transform: `scale(${pop(t, T.l1 + 0.2)})`}}>BAYANGAN AIMAN</div>
      <Stamp t={t} at={T.l1 + 1.3} text="BUKAN MACAM NI" x={540} y={560} size={80} />
    </>
  );
};
const S3: React.FC<{t: number}> = ({t}) => {
  const k = clamp((t - T.leraikan + 0.6) / 3);
  return (
    <>
      <NeonBg t={t} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {/* skin surface wireframe */}
        <path d="M0,1040 C200,1020 400,1060 540,1040 C700,1020 880,1060 1080,1040" fill="none" stroke={NEON} strokeWidth={5} style={{filter: `drop-shadow(0 0 10px ${NEON})`}} />
        {/* dead cell flakes lifting */}
        {Array.from({length: 11}, (_, i) => {
          const x = 70 + i * 90;
          const lift = k * (120 + (i % 3) * 80);
          return <rect key={i} x={x} y={1000 - lift} width={80} height={34} rx={8} fill="rgba(255,200,120,0.15)" stroke="#FFB86B" strokeWidth={4} transform={`rotate(${k * ((i % 2 ? 1 : -1) * 25)} ${x + 40} ${1017 - lift})`} opacity={1 - k * 0.6} style={{filter: 'drop-shadow(0 0 8px #FFB86B)'}} />;
        })}
        {/* small molecules */}
        {Array.from({length: 14}, (_, i) => {
          const u = ((t - T.l2) * 0.35 + i / 14) % 1;
          const x = 80 + ((i * 137) % 920);
          const y = lerp(460, 990, u);
          return (
            <g key={'m' + i} transform={`translate(${x},${y})`} style={{filter: `drop-shadow(0 0 8px ${NEON})`}}>
              <circle r={14} fill="none" stroke={NEON} strokeWidth={4} />
              <circle cx={18} cy={-10} r={7} fill={NEON} />
              <line x1={10} y1={-6} x2={14} y2={-8} stroke={NEON} strokeWidth={3} />
            </g>
          );
        })}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 260, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 50, color: NEON, textShadow: `0 0 18px ${NEON}`, opacity: clamp((t - T.exfoliant + 0.1) / 0.3)}}>EXFOLIANT LEMBUT · MOLEKUL KECIL</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1110, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 40, color: '#FFB86B', textShadow: '0 0 14px #FFB86B', opacity: clamp((t - T.leraikan) / 0.3)}}>SEL KULIT MATI TERLERAI</div>
    </>
  );
};
const S4: React.FC<{t: number}> = ({t}) => (
  <>
    <NeonBg t={t} />
    <Bottle t={t} at={T.l3 - 0.1} cx={540} cy={800} h={840} glow="rgba(57,230,255,0.45)" />
    {[
      ['7% GLYCOLIC ACID', T.l3 + 1.2, 280, 500],
      ['GINSENG + ROSE', T.ginseng - 0.1, 830, 1000],
    ].map(([s, at, x, y]) =>
      t >= (at as number) ? (
        <div key={s as string} style={{position: 'absolute', left: x as number, top: y as number, transform: `translate(-50%,-50%) scale(${pop(t, at as number)})`, fontFamily: SANS, fontWeight: 800, fontSize: 38, color: '#fff', padding: '10px 22px', border: '3px solid #3B82F6', background: 'rgba(59,130,246,0.22)', whiteSpace: 'nowrap'}}>
          {s}
        </div>
      ) : null,
    )}
  </>
);
const AREAS: [string, number][] = [
  ['MUKA', -1],
  ['SIKU', T.siku],
  ['BUKU LALI', T.buku],
  ['BAWAH LENGAN', T.lengan],
];
const S5: React.FC<{t: number}> = ({t}) => (
  <>
    <Paper t={t} col="#8EC5FF" />
    <Aiman t={t} x={260} y={1000} s={0.95} expr="point" armR={95 + Math.sin(t * 4) * 6} />
    {AREAS.map(([s, at], i) => {
      const a = at < 0 ? T.l4 + 0.2 : at - 0.1;
      if (t < a) return null;
      return (
        <div key={s} style={{position: 'absolute', left: 560, top: 470 + i * 170, width: 440, height: 140, transform: `scale(${pop(t, a)}) rotate(${(i % 2 ? 1 : -1) * 2}deg)`, background: '#fff', border: `6px solid ${OUT}`, borderRadius: 20, boxShadow: '8px 10px 0 rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 44, color: OUT}}>
          {s}
        </div>
      );
    })}
    <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 60, color: OUT, transform: `scale(${pop(t, T.l4 + 0.1)})`}}>BONUS: 1 BOTOL, BANYAK SPOT</div>
  </>
);
const S6: React.FC<{t: number}> = ({t}) => (
  <>
    <Paper t={t} col="#FFE08A" />
    <Bottle t={t} at={T.l5 - 0.1} cx={540} cy={800} h={860} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', transform: `scale(${pop(t, T.sunscreen - 0.2)}) rotate(-2deg)`}}>
      <span style={{fontFamily: SANS, fontWeight: 900, fontSize: 58, color: OUT, background: '#fff', padding: '10px 26px', borderRadius: 16, border: `6px solid ${OUT}`}}>☀ SIANG: WAJIB SUNSCREEN</span>
    </div>
  </>
);
const PLAN: [number, number, React.FC<{t: number}>][] = [
  [0, T.l1 - 0.05, S1],
  [T.l1 - 0.05, T.l2 - 0.05, S2],
  [T.l2 - 0.05, T.l3 - 0.1, S3],
  [T.l3 - 0.1, T.l4 - 0.05, S4],
  [T.l4 - 0.05, T.l5 - 0.1, S5],
  [T.l5 - 0.1, 99, S6],
];
const SHOTS: Shot[][] = [[[540,820,1],[420,780,1.28],[720,860,1.25]],[[540,820,1],[380,800,1.28],[700,560,1.2]],[[540,900,1],[540,1000,1.3],[540,700,1.2]],[[540,800,1],[300,520,1.2],[800,980,1.2]],[[540,820,1],[300,900,1.25],[780,700,1.2]],[[540,820,1],[540,700,1.2],[540,300,1.15]]];
export const IcePuppetVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const i = PLAN.findIndex(([a, b]) => t >= a && t < b);
  const [a, , Sc] = PLAN[Math.max(0, i)];
  const si = Math.max(0, i);
  const k = ease((t - a) / 0.3);
  return (
    <AbsoluteFill style={{background: '#111', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: i > 0 ? `translateX(${(1 - k) * 120}px)` : undefined, opacity: i > 0 ? k : 1}}>
        <HyperCam t={t} a={a} caps={C} shots={SHOTS[si]}>
          <Sc t={t} />
        </HyperCam>
        <SpeedLines t={t} a={a} />
      </AbsoluteFill>
      <Captions t={t} caps={C} y={1420} variant="figma" />
      <Footer />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('icepuppet/audio.mp3')} />
    </AbsoluteFill>
  );
};
export {YEL};
