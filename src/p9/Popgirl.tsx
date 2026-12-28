// Style 9 character — our own bold-ink pop-art girl (NOT the reference's character): black bob with a yellow
// star clip, big oval eyes, red-orange tee with white collar, gold hoops. 600×800 artboard (bust).
// Hard light from the top-left: flat cel shadow on the right side + one consistent hard drop shadow.
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';

export const INK = '#151515';
const S = {stroke: INK, strokeWidth: 9, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
export type PExpr = 'smile' | 'wink' | 'shock' | 'scream' | 'worried' | 'cheeky' | 'bliss' | 'ouch';
export type PSkin = 'normal' | 'crack' | 'red' | 'glow' | 'foam' | 'smooth';
export type PHands = 'none' | 'phone' | 'paddles' | 'pointDown' | 'cheeks' | 'spread' | 'thumbs' | 'wave';

export type PopProps = {
  w: number;
  expr?: PExpr;
  skin?: PSkin;
  crack?: number; // 0..1 how far the cracks have spread
  foam?: number; // 0..1 foam dots appear
  spread?: number; // 0..1 foam spread outward
  layerY?: number; // foundation layer offset (px, falls then snaps)
  hands?: PHands;
  talk?: boolean;
  seed?: number;
};

const SKIN = '#FFD2B3';
const SKIN_SH = '#F0A985';
const HAIR = '#1E1B2E';
const TEE = '#FF4B3E';
const TEE_SH = '#D93228';

export const Popgirl: React.FC<PopProps> = ({w, expr = 'smile', skin = 'normal', crack = 0, foam = 0, spread = 0, layerY = 0, hands = 'none', talk, seed = 0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const bob = Math.sin(t * 3 + seed) * 4;
  const blink = expr !== 'wink' && expr !== 'bliss' && (t + seed) % 3 < 0.09;
  const open = talk ? (Math.sin(t * 22) + Math.sin(t * 14)) * 0.5 > -0.1 : false;
  const hy = 330 + bob;
  const face = skin === 'red' ? '#FF9C8A' : SKIN;

  const Eye = ({x, w: wk}: {x: number; w?: boolean}) => {
    const y = hy + 10;
    if (blink || wk || expr === 'bliss') return <path d={`M${x - 34} ${y + 4} Q ${x} ${y - 24} ${x + 34} ${y + 4}`} {...S} fill="none" />;
    const big = expr === 'shock' || expr === 'scream' ? 1.25 : 1;
    return (
      <g>
        <ellipse cx={x} cy={y} rx={30 * big} ry={40 * big} fill="#FFFFFF" {...S} strokeWidth={7} />
        <ellipse cx={x + 3} cy={y + 6} rx={18 * (expr === 'scream' ? 0.6 : 1)} ry={24 * (expr === 'scream' ? 0.6 : 1)} fill={INK} />
        <circle cx={x - 4} cy={y - 4} r={8} fill="#FFFFFF" />
        <path d={`M${x - 36} ${y - 40 * big} l -12 -10 M${x - 20} ${y - 46 * big} l -6 -14`} {...S} strokeWidth={6} />
      </g>
    );
  };
  const brow = expr === 'worried' || expr === 'ouch' ? 'w' : expr === 'shock' || expr === 'scream' ? 'u' : expr === 'cheeky' ? 'c' : 'n';
  const Brows = () => (
    <g>
      <path d={brow === 'w' ? `M190 ${hy - 50} L 250 ${hy - 66}` : brow === 'u' ? `M190 ${hy - 70} Q 220 ${hy - 90} 250 ${hy - 74}` : `M190 ${hy - 56} Q 220 ${hy - 70} 250 ${hy - 58}`} {...S} strokeWidth={11} fill="none" />
      <path d={brow === 'w' ? `M410 ${hy - 50} L 350 ${hy - 66}` : brow === 'u' ? `M410 ${hy - 70} Q 380 ${hy - 90} 350 ${hy - 74}` : brow === 'c' ? `M410 ${hy - 66} Q 380 ${hy - 76} 350 ${hy - 56}` : `M410 ${hy - 56} Q 380 ${hy - 70} 350 ${hy - 58}`} {...S} strokeWidth={11} fill="none" />
    </g>
  );
  const Mouth = () => {
    const y = hy + 92;
    if (expr === 'scream') return <path d={`M262 ${y - 16} Q 300 ${y - 30} 338 ${y - 16} Q 350 ${y + 50} 300 ${y + 56} Q 250 ${y + 50} 262 ${y - 16} Z`} fill="#8E1B2A" {...S} />;
    if (expr === 'shock' || expr === 'ouch') return <ellipse cx={300} cy={y + 6} rx={22} ry={open ? 30 : 24} fill="#8E1B2A" {...S} />;
    if (talk && open) return <path d={`M266 ${y - 8} Q 300 ${y + 46} 334 ${y - 8} Z`} fill="#8E1B2A" {...S} />;
    if (expr === 'worried') return <path d={`M272 ${y + 10} Q 300 ${y - 10} 328 ${y + 10}`} {...S} fill="none" />;
    if (expr === 'cheeky') return <path d={`M268 ${y} Q 306 ${y + 24} 336 ${y - 12}`} {...S} fill="none" />;
    return <path d={`M262 ${y - 8} Q 300 ${y + 40} 338 ${y - 8} Z`} fill="#FFFFFF" {...S} />;
  };
  // cracks drawn like state borders + potholes + tiny traffic cones
  const Crack = () => {
    if (crack <= 0) return null;
    const L = 900 * crack;
    const paths = [
      `M200 ${hy - 40} L 230 ${hy} L 214 ${hy + 40} L 250 ${hy + 70} L 240 ${hy + 120}`,
      `M300 ${hy - 120} L 290 ${hy - 70} L 320 ${hy - 40} L 300 ${hy}`,
      `M400 ${hy - 30} L 372 ${hy + 10} L 392 ${hy + 50} L 360 ${hy + 90} L 380 ${hy + 130}`,
      `M230 ${hy - 110} L 260 ${hy - 90} L 250 ${hy - 50}`,
      `M330 ${hy + 140} L 300 ${hy + 160} L 270 ${hy + 150}`,
    ];
    return (
      <g>
        {paths.map((d, i) => (
          <path key={i} d={d} stroke="#7A4A2E" strokeWidth={6} fill="none" strokeDasharray={`${L} 900`} strokeLinejoin="round" />
        ))}
        {crack > 0.5 &&
          [
            [224, hy + 30, 14],
            [384, hy + 72, 12],
            [300, hy - 30, 10],
          ].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.6} fill="#5A3420" />)}
        {crack > 0.7 &&
          [
            [250, hy + 128],
            [362, hy + 108],
          ].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${Math.min(1, (crack - 0.7) * 4)})`}>
              <path d="M0 -26 L12 6 L-12 6 Z" fill="#FF8A1E" stroke={INK} strokeWidth={3} />
              <path d="M-5 -10 L5 -10" stroke="#FFFFFF" strokeWidth={4} />
              <rect x={-16} y={6} width={32} height={6} fill="#FF8A1E" stroke={INK} strokeWidth={3} />
            </g>
          ))}
      </g>
    );
  };
  const Foam = () => {
    if (foam <= 0) return null;
    const spots: [number, number][] = [
      [220, hy + 60],
      [380, hy + 60],
      [300, hy - 80],
    ];
    return (
      <g>
        {spots.map(([x, y], i) =>
          Array.from({length: 9}, (_, k) => {
            const a = k * 0.7 + i;
            const r = (8 + (k % 3) * 6) * Math.min(1, foam * 3 - i * 0.6 > 0 ? foam * 3 - i * 0.6 : 0);
            const d = 18 + spread * (40 + k * 4);
            return r > 0.5 ? <circle key={`${i}-${k}`} cx={x + Math.cos(a) * d * (k ? 1 : 0)} cy={y + Math.sin(a) * d * 0.6 * (k ? 1 : 0)} r={r * (1 - spread * 0.5)} fill="#FFF6FA" stroke="#F2A9C4" strokeWidth={3} opacity={1 - spread * 0.7} /> : null;
          }),
        )}
      </g>
    );
  };
  // hands
  const Hand = ({x, y, r = 0, kind = 'open'}: {x: number; y: number; r?: number; kind?: string}) => (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect x={-34} y={-30} width={68} height={70} rx={30} fill={SKIN} {...S} strokeWidth={7} />
      {kind === 'point' ? <rect x={-10} y={34} width={20} height={56} rx={10} fill={SKIN} {...S} strokeWidth={7} /> : kind === 'thumb' ? <rect x={-12} y={-80} width={24} height={56} rx={12} fill={SKIN} {...S} strokeWidth={7} /> : null}
      <path d="M-20 -30 L-20 -6 M0 -32 L0 -6 M20 -30 L20 -6" stroke={INK} strokeWidth={4} opacity={kind === 'open' ? 1 : 0} />
      <circle cx={-20} cy={-34} r={7} fill="#E8203A" stroke={INK} strokeWidth={3} opacity={kind === 'open' ? 1 : 0} />
    </g>
  );
  const handsEl = () => {
    switch (hands) {
      case 'phone':
        return (
          <g>
            <g transform="translate(500 360) rotate(10)">
              <rect x={-70} y={-130} width={140} height={260} rx={22} fill="#2A2A3A" {...S} />
              <rect x={-58} y={-116} width={116} height={232} rx={14} fill="#9FE3FF" />
              <circle cx={0} cy={-104} r={5} fill={INK} />
            </g>
            <Hand x={500} y={480} kind="open" />
          </g>
        );
      case 'paddles':
        return (
          <g>
            {[
              [90, '#22C55E', 'check', -10],
              [510, '#EF4444', 'cross', 10],
            ].map(([x, c, k, r]) => (
              <g key={k as string} transform={`translate(${x} ${300 + Math.sin(t * 6 + (x as number)) * 8}) rotate(${r})`}>
                <rect x={-10} y={60} width={20} height={200} rx={8} fill="#C98A4B" {...S} strokeWidth={6} />
                <circle r={90} fill={c as string} {...S} />
                {k === 'check' ? <path d="M-40 0 L-10 32 L44 -34" stroke="#FFFFFF" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M-34 -34 L34 34 M34 -34 L-34 34" stroke="#FFFFFF" strokeWidth={22} strokeLinecap="round" />}
                <Hand x={0} y={190} kind="fist" />
              </g>
            ))}
          </g>
        );
      case 'pointDown':
        return <Hand x={480} y={720} r={180} kind="point" />;
      case 'cheeks':
        return (
          <g>
            <Hand x={170} y={hy + 90} r={-20} />
            <Hand x={430} y={hy + 90} r={20} />
          </g>
        );
      case 'spread': {
        const u = (t * 1.2) % 1;
        return (
          <g>
            <Hand x={260 - u * 80} y={hy + 70} r={-15} />
            <Hand x={340 + u * 80} y={hy + 70} r={15} />
          </g>
        );
      }
      case 'thumbs':
        return <Hand x={500} y={560} kind="thumb" />;
      case 'wave':
        return <Hand x={520} y={300 + Math.sin(t * 10) * 12} r={Math.sin(t * 10) * 12} />;
      default:
        return null;
    }
  };
  return (
    <svg width={w} height={w * (800 / 600)} viewBox="0 0 600 800" style={{overflow: 'visible'}}>
      {/* back hair */}
      <path d={`M120 ${hy - 40} C 100 ${hy - 260}, 500 ${hy - 260}, 480 ${hy - 40} L 490 ${hy + 160} Q 300 ${hy + 200} 110 ${hy + 160} Z`} fill={HAIR} {...S} />
      {/* body */}
      <path d={`M120 820 Q 120 ${hy + 230} 300 ${hy + 220} Q 480 ${hy + 230} 480 820 Z`} fill={TEE} {...S} />
      <path d={`M380 ${hy + 226} Q 480 ${hy + 240} 480 820 L 410 820 Z`} fill={TEE_SH} />
      <path d={`M240 ${hy + 222} L 300 ${hy + 280} L 360 ${hy + 222}`} fill="#FFFFFF" {...S} strokeWidth={7} />
      <rect x={270} y={hy + 160} width={60} height={70} fill={SKIN} {...S} strokeWidth={7} />
      {/* face */}
      <ellipse cx={300} cy={hy + 20} rx={150} ry={170} fill={face} {...S} />
      <path d={`M380 ${hy - 120} Q 420 ${hy + 20} 380 ${hy + 170} Q 450 ${hy + 60} 440 ${hy - 40} Z`} fill={SKIN_SH} opacity={skin === 'glow' ? 0.4 : 0.8} />
      {skin === 'glow' && <ellipse cx={240} cy={hy - 50} rx={46} ry={22} fill="#FFFFFF" opacity={0.8} transform={`rotate(-30 240 ${hy - 50})`} />}
      {skin === 'glow' && <ellipse cx={210} cy={hy + 70} rx={26} ry={12} fill="#FFFFFF" opacity={0.7} transform={`rotate(-30 210 ${hy + 70})`} />}
      {/* foundation layer (falls / snaps) */}
      {layerY !== 0 && (
        <ellipse cx={300} cy={hy + 20 + layerY} rx={146} ry={166} fill="#F2C49E" opacity={0.85} stroke="#C98A60" strokeWidth={5} strokeDasharray="14 10" />
      )}
      <Crack />
      {/* blush */}
      <ellipse cx={205} cy={hy + 76} rx={34} ry={16} fill="#FF6B7A" opacity={skin === 'red' ? 0.9 : 0.45} />
      <ellipse cx={395} cy={hy + 76} rx={34} ry={16} fill="#FF6B7A" opacity={skin === 'red' ? 0.9 : 0.45} />
      <Brows />
      <Eye x={235} />
      <Eye x={365} w={expr === 'wink'} />
      <path d={`M300 ${hy + 40} q -8 18 6 22`} {...S} strokeWidth={6} fill="none" />
      <Mouth />
      <Foam />
      {/* bangs + clip */}
      <path d={`M150 ${hy - 20} C 140 ${hy - 200}, 460 ${hy - 200}, 450 ${hy - 20} C 430 ${hy - 90}, 380 ${hy - 110}, 330 ${hy - 100} L 310 ${hy - 70} L 290 ${hy - 104} C 230 ${hy - 104}, 170 ${hy - 90}, 150 ${hy - 20} Z`} fill={HAIR} {...S} />
      <path d={`M210 ${hy - 150} Q 260 ${hy - 175} 310 ${hy - 165}`} stroke="#5A5680" strokeWidth={12} fill="none" strokeLinecap="round" />
      <path d={`M420 ${hy - 120} l 10 22 l 24 2 l -18 16 l 6 24 l -22 -12 l -22 12 l 6 -24 l -18 -16 l 24 -2 Z`} fill="#FFD31A" {...S} strokeWidth={5} />
      {/* hoops */}
      <circle cx={148} cy={hy + 90} r={20} fill="none" stroke="#F5B71A" strokeWidth={8} />
      <circle cx={452} cy={hy + 90} r={20} fill="none" stroke="#F5B71A" strokeWidth={8} />
      {skin === 'glow' &&
        [
          [160, hy - 120],
          [470, hy - 40],
          [140, hy + 160],
        ].map(([x, y], i) => {
          const s = 0.6 + 0.4 * Math.sin(t * 7 + i * 2);
          return <path key={i} d={`M${x} ${y - 26 * s} L${x + 7 * s} ${y - 7 * s} L${x + 26 * s} ${y} L${x + 7 * s} ${y + 7 * s} L${x} ${y + 26 * s} L${x - 7 * s} ${y + 7 * s} L${x - 26 * s} ${y} L${x - 7 * s} ${y - 7 * s} Z`} fill="#FFFFFF" stroke={INK} strokeWidth={4} />;
        })}
      {handsEl()}
    </svg>
  );
};
