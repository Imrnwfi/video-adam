// ICE LERSKIN — Micro Skin Battlefield (3D three.js nose-side skin world: dead-cell plugs on pores,
// oil beads, giant fingernail, clear-blue toner wave). Real bottle PNG for product beats.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import caps from '../captions-icemicro.json';
import {World, type WorldProps} from '../bossembap-world';
import {Handle3} from '../s3/ui3';
import {Bottle, Captions, type Cap, clamp, ease, eio, Footer, Head, lerp, Pill, pop, SANS, Stamp, timing, YEL} from './kit';

export const ICEMS_S = 46.3;
const C = caps as Cap[];
const {w, ls, wl} = timing(C);
const T = {l1: ls(1), l2: ls(2), l3: ls(3), l4: ls(4), l5: ls(5), minyak: w('minyak'), whiteheads: w('whiteheads'), luka: w('luka'), acid: wl('acid', 3), meleraikan: w('meleraikan'), rose: w('rose')};
type V3 = [number, number, number];
const cam = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const W: React.FC<WorldProps> = (p) => <World noEye puff={0.15} {...p} />;

const S1: React.FC<{t: number}> = ({t}) => (
  <>
    <W t={t} light="dull" bgCol="#2A1A12" plug={1} dry={1} cam={cam([0, 9, 14], [0.4, 3.2, 5.5], eio(t / 5.5))} look={[0.4, 0, -2.2]} />
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, rgba(0,0,0,0) ${lerp(0, 45, t / 1.2)}%, rgba(0,0,0,0.9) ${lerp(10, 80, t / 1.2)}%)`}} />
    <Pill t={t} at={0.4} text="TEPI HIDUNG · ZOOM 200X" x={540} y={330} bg="rgba(0,0,0,0.6)" size={34} />
    <Pill t={t} at={2.6} text="SEL KULIT MATI" x={540} y={1150} bg="#A9A39C" fg="#111" />
  </>
);
const S2: React.FC<{t: number}> = ({t}) => (
  <>
    <W t={t} light="dull" bgCol="#2A1A12" plug={1} dry={1} oil={clamp((t - T.minyak + 0.2) / 0.6)} cam={cam([-3, 4.2, 6.5], [2.5, 3.6, 6], (t - T.l1) / 7)} look={[0.4, 0, -2.2]} />
    <Pill t={t} at={T.minyak - 0.1} text="+ MINYAK" x={300} y={420} bg={YEL} fg="#111" />
    <Stamp t={t} at={T.whiteheads - 0.1} text="BLACKHEADS & WHITEHEADS" x={540} y={1140} size={46} rot={-3} col="#1D1D1D" />
  </>
);
const S3: React.FC<{t: number}> = ({t}) => {
  const k = t - T.l2;
  const hit = Math.max(0, Math.sin(k * 7));
  const red = clamp((k - 0.8) / 1.5);
  return (
    <>
      <AbsoluteFill style={{transform: `translate(${Math.sin(k * 40) * 10 * hit}px, ${Math.cos(k * 37) * 8 * hit}px)`}}>
        <W t={t} light="dull" bgCol="#2A1A12" plug={1} oil={1} red={red} finger={0.6} fingerY={lerp(6, 1.5 + hit * 0.8, k / 0.6)} cam={[0.5, 5.5, 9]} look={[0.4, 0.5, -2.2]} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: `rgba(220,30,40,${0.25 * red * (0.6 + 0.4 * Math.sin(t * 10))})`, mixBlendMode: 'multiply'}} />
      <Stamp t={t} at={T.l2 + 0.2} text="JANGAN PICIT!" x={540} y={400} size={82} />
      <Pill t={t} at={T.luka - 0.1} text="PORI LUKA · MAKIN JELAS" x={540} y={1160} bg="#E0323F" />
    </>
  );
};
const S4: React.FC<{t: number}> = ({t}) => {
  const k = t - T.l3;
  const wave = clamp((t - T.meleraikan + 1.2) / 3.2);
  const plug = 1 - clamp((t - T.meleraikan) / 2.6);
  const showBottle = k < 2.6;
  return (
    <>
      <W t={t} light="morning" bgCol="#1E2A3A" plug={plug} oil={plug} wave={wave} cam={cam([0, 6, 10], [0.5, 4.2, 7], k / 9)} look={[0.4, 0, -2.2]} />
      {showBottle && (
        <>
          <AbsoluteFill style={{background: `rgba(10,25,60,${0.55 * clamp(1 - (k - 2.1) / 0.5)})`}} />
          <Bottle t={t} at={T.l3 - 0.05} cx={540} cy={820} h={820} from="bottom" rot={lerp(0, -28, (k - 1.6) / 0.8)} />
        </>
      )}
      <Pill t={t} at={T.acid - 0.2} text="ACID LEMBUT · MOLEKUL KECIL" x={540} y={330} bg="#2F6BE0" size={36} />
      <Pill t={t} at={T.meleraikan} text="BONGKAH TERLERAI" x={540} y={1160} bg="rgba(0,0,0,0.6)" fg="#BFE6FF" />
    </>
  );
};
const Icon: React.FC<{t: number; at: number; x: number; y: number; label: string; kind: 'acid' | 'gin' | 'rose'}> = ({t, at, x, y, label, kind}) => {
  if (t < at) return null;
  const s = pop(t, at);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
      <div style={{width: 190, height: 190, borderRadius: 95, background: 'rgba(255,255,255,0.92)', border: '6px solid #2F6BE0', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.4)'}}>
        <svg width={130} height={130} viewBox="-65 -65 130 130">
          {kind === 'acid' && (
            <g>
              {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={Math.cos(i) * 30} cy={Math.sin(i) * 30} r={i % 2 ? 12 : 17} fill={i % 2 ? '#9FD8FF' : '#2F6BE0'} />)}
              <circle r={14} fill="#123C8C" />
            </g>
          )}
          {kind === 'gin' && <path d="M0,-50 C14,-20 10,0 0,10 C-10,0 -14,-20 0,-50 M0,10 C20,20 30,40 18,52 M0,10 C-20,20 -30,40 -18,52 M0,10 L0,56" stroke="#A86B2C" strokeWidth={7} fill="#E8C48A" strokeLinecap="round" />}
          {kind === 'rose' && (
            <g>
              {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={Math.cos((i * 2 * Math.PI) / 5) * 22} cy={Math.sin((i * 2 * Math.PI) / 5) * 22} rx={24} ry={16} transform={`rotate(${i * 72} ${Math.cos((i * 2 * Math.PI) / 5) * 22} ${Math.sin((i * 2 * Math.PI) / 5) * 22})`} fill="#F27AA0" />)}
              <circle r={16} fill="#D9436F" />
            </g>
          )}
        </svg>
      </div>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 34, color: '#fff', background: 'rgba(0,0,0,0.65)', padding: '6px 18px', borderRadius: 10, whiteSpace: 'nowrap'}}>{label}</div>
    </div>
  );
};
const S5: React.FC<{t: number}> = ({t}) => (
  <>
    <W t={t} light="bright" bgCol="#2B3C55" puff={0.1} smooth={0.6} sparkle={0.7} cam={cam([-3, 5, 9], [2, 4.5, 8.5], (t - T.l4) / 8)} look={[0, 0, -2.2]} />
    <AbsoluteFill style={{background: 'rgba(10,25,60,0.35)'}} />
    <Icon t={t} at={T.l4 + 0.1} x={540} y={560} label="7% GLYCOLIC ACID" kind="acid" />
    <Icon t={t} at={w('ginseng') - 0.1} x={300} y={960} label="GINSENG" kind="gin" />
    <Icon t={t} at={T.rose - 0.1} x={780} y={960} label="ROSE EXTRACT" kind="rose" />
  </>
);
const S6: React.FC<{t: number}> = ({t}) => (
  <>
    <W t={t} light="bright" bgCol="#2B3C55" puff={0.05} smooth={0.9} sparkle={1} cam={cam([0, 7, 11], [0, 5, 9], (t - T.l5) / 7)} look={[0, 0, -2.2]} />
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, rgba(190,225,255,0.55), rgba(10,25,60,0.55) 70%)'}} />
    <Bottle t={t} at={T.l5 - 0.1} cx={540} cy={860} h={780} />
    <Head t={t} at={T.l5 + 0.1} text="JANGAN PICIT" y={190} size={70} col="#fff" />
    <Head t={t} at={w('tanggal') - 0.1} text="BAGI DIA TANGGAL SENDIRI" y={280} size={48} col={YEL} />
  </>
);
const PLAN: [number, number, React.FC<{t: number}>][] = [
  [0, T.l1 - 0.05, S1],
  [T.l1 - 0.05, T.l2 - 0.05, S2],
  [T.l2 - 0.05, T.l3 - 0.1, S3],
  [T.l3 - 0.1, T.l4 - 0.1, S4],
  [T.l4 - 0.1, T.l5 - 0.1, S5],
  [T.l5 - 0.1, 99, S6],
];
export const IceMicroVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const i = PLAN.findIndex(([a, b]) => t >= a && t < b);
  const [a, , Sc] = PLAN[Math.max(0, i)];
  return (
    <AbsoluteFill style={{background: '#111', overflow: 'hidden'}}>
      <Sc t={t} />
      {i > 0 && <AbsoluteFill style={{background: '#fff', opacity: clamp(1 - (t - a) / 0.15) * 0.4}} />}
      <AbsoluteFill style={{boxShadow: 'inset 0 0 220px rgba(0,0,0,0.6)'}} />
      <Captions t={t} caps={C} y={1400} />
      <Footer />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('icemicro/audio.mp3')} />
    </AbsoluteFill>
  );
};
