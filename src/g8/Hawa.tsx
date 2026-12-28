// Hawa — refined 2D cel-shaded anime/comic character for Style 8 (adult proportions, not chibi).
// Thin varied ink lines, almond eyes with layered iris, small nose, two-tone lips, hard cel shadows
// (light from the LEFT by default), bawal tudung with folds + pin, baju kurung with fold lines.
// 500×700 artboard, waist-up. Arms are a 2-bone IK rig with drawn hands.
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export const INKH = '#2A1A12';
type P = [number, number];
export type HExpr = 'neutral' | 'smile' | 'grin' | 'wink' | 'shock' | 'bliss' | 'curious' | 'worry' | 'closed';
export type HProp = 'none' | 'phone' | 'phoneEar' | 'glass' | 'tube' | 'box7' | 'boxOpen' | 'bag' | 'cloth' | 'bottle';
export const HHAND = {
  down: [[150, 700], [350, 700]],
  wave: [[150, 700], [440, 250]],
  point: [[150, 700], [470, 360]],
  pointDown: [[150, 700], [420, 640]],
  hold: [[205, 520], [295, 520]],
  holdUp: [[190, 450], [310, 450]],
  cheek: [[150, 700], [316, 262]],
  pick: [[150, 700], [312, 268]],
  pat: [[178, 262], [322, 262]],
  chin: [[150, 700], [272, 318]],
  drink: [[150, 700], [262, 300]],
  phone: [[150, 700], [420, 220]],
  phoneEar: [[150, 700], [338, 214]],
  wipe: [[205, 540], [300, 520]],
} satisfies Record<string, [P, P]>;
export type HHand = keyof typeof HHAND;
export type HPose = {t: number; h: HHand};

export type HawaProps = {
  w: number;
  expr?: HExpr;
  poses?: HPose[];
  talk?: boolean;
  prop?: HProp;
  look?: number; // -1..1
  turn?: number; // -0.6..0.6 three-quarter turn (positive = towards screen right)
  aunty?: boolean;
  spots?: number;
  marks?: number;
  foam?: number;
  belt?: boolean;
  lightFrom?: 'left' | 'right';
  seed?: number;
  tudung?: string;
  baju?: string;
};

const mix = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * k).toString(16).padStart(2, '0')).join('');
};

// a relaxed hand drawn pointing along local +y, wrist at origin
const Hand: React.FC<{skin: string; sh: string; open?: boolean; point?: boolean}> = ({skin, sh, open, point}) => (
  <g>
    <path d="M-17 -4 C -21 14, -18 30, -11 42 Q -4 52 4 50 Q 14 47 17 34 C 21 18, 20 6, 17 -4 Z" fill={skin} stroke={INKH} strokeWidth={3} strokeLinejoin="round" />
    <path d="M6 -2 C 14 6, 18 20, 15 34 Q 12 44 4 48 C 10 36, 10 18, 6 -2 Z" fill={sh} opacity={0.8} />
    {point ? (
      <path d="M-4 44 L -6 78 Q -2 84 3 78 L 4 46" fill={skin} stroke={INKH} strokeWidth={3} strokeLinejoin="round" />
    ) : (
      <g stroke={INKH} strokeWidth={1.6} fill="none" opacity={0.7} strokeLinecap="round">
        <path d="M-8 30 L -7 46" />
        <path d="M0 32 L 1 49" />
        <path d="M8 30 L 9 44" />
      </g>
    )}
    <path d={open ? 'M-16 6 C -30 14, -34 26, -28 34 Q -22 36 -18 26' : 'M-16 6 C -26 16, -26 28, -18 34'} fill={skin} stroke={INKH} strokeWidth={3} strokeLinejoin="round" />
  </g>
);

export const TubeImg: React.FC<{h: number; x?: number; y?: number; rot?: number; blur?: number}> = ({h, x = 0, y = 0, rot = 0, blur = 0}) => {
  const w = h * (627 / 2043);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} style={{filter: blur ? `blur(${blur}px)` : undefined}}>
      <image href={staticFile('hawa8/tube.png')} x={-w / 2} y={-h / 2} width={w} height={h} />
    </g>
  );
};

export const BoxH: React.FC<{open?: number; s?: number; tubeBlur?: number}> = ({open = 0, s = 1, tubeBlur = 6}) => (
  <g transform={`scale(${s})`}>
    {open > 0 && <TubeImg h={170} y={-60 - open * 40} blur={tubeBlur} />}
    <path d="M-120 -30 L120 -30 L120 90 L-120 90 Z" fill="#C9965E" stroke={INKH} strokeWidth={4} strokeLinejoin="round" />
    <path d="M40 -30 L120 -30 L120 90 L40 90 Z" fill="#A9763F" opacity={0.55} />
    <path d="M-120 -30 L120 -30 L120 -8 L-120 -8 Z" fill="#B88550" />
    <rect x={-14} y={-30} width={28} height={120} fill="#D9BE8E" opacity={0.75} />
    <path d={`M-120 -30 L${-112 + 6 * open} ${-30 - 70 * open} L-4 ${-30 - 70 * open} L-4 -30 Z`} fill="#D6A56C" stroke={INKH} strokeWidth={3} opacity={open > 0 ? 1 : 0} />
    <path d={`M120 -30 L${112 - 6 * open} ${-30 - 70 * open} L4 ${-30 - 70 * open} L4 -30 Z`} fill="#B98249" stroke={INKH} strokeWidth={3} opacity={open > 0 ? 1 : 0} />
    <text x={-62} y={66} fontFamily="Playfair Display, serif" fontWeight={800} fontSize={74} fill="#7A1C26">7</text>
  </g>
);

export const Hawa: React.FC<HawaProps> = ({w, expr = 'smile', poses = [{t: 0, h: 'down'}], talk, prop = 'none', look = 0, turn = 0, aunty, spots = 0, marks = 0, foam = 0, belt, lightFrom = 'left', seed = 0, tudung, baju}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let i = 0;
  while (i < poses.length - 1 && t >= poses[i + 1].t) i++;
  const cur = HHAND[poses[i].h];
  const prev = HHAND[poses[Math.max(0, i - 1)].h];
  const kk = Math.min(1, Math.max(0, (t - poses[i].t) / 0.28));
  const e = kk * kk * (3 - 2 * kk);
  const lerp = (a: readonly number[], b: readonly number[]): P => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
  const br = Math.sin(t * 2.0 + seed) * 2.5;
  const wav = poses[i].h === 'wave' ? Math.sin(t * 9) * 16 : 0;
  const patv = poses[i].h === 'pat' || poses[i].h === 'wipe' ? Math.sin(t * 12) * 8 : 0;
  const L = lerp(prev[0], cur[0]);
  const R = lerp(prev[1], cur[1]);
  const hL: P = [L[0] + (poses[i].h === 'wipe' ? patv * 2 : 0), L[1] + br + (poses[i].h === 'pat' ? patv : 0)];
  const hR: P = [R[0] + wav, R[1] + br + (poses[i].h === 'pat' ? -patv : 0)];
  const blink = !['closed', 'bliss', 'wink'].includes(expr) && (t + seed * 0.7) % 3.6 < 0.09;
  const mouthOpen = talk ? (Math.sin(t * 21) + Math.sin(t * 13.3)) * 0.5 > -0.15 : false;
  const hy = 200 + br * 0.4;
  const tr = turn;
  const fc = 250 + tr * 24;
  const chinX = 250 + tr * 16;
  const sh = lightFrom === 'left' ? 1 : -1;

  const skin = aunty ? '#E3B08C' : '#F4CDB0';
  const skinSh = aunty ? '#C48A68' : '#DDA586';
  const skinSh2 = aunty ? '#A86F50' : '#C98B6C';
  const tud = tudung ?? (aunty ? '#8E6AA0' : '#EFE3CC');
  const tudSh = mix(tud, '#5A3A2A', 0.22);
  const tudHi = mix(tud, '#FFFFFF', 0.45);
  const bj = baju ?? (aunty ? '#8C2E3C' : '#2F5D46');
  const bjSh = mix(bj, '#000000', 0.3);
  const bjHi = mix(bj, '#FFFFFF', 0.15);
  const gold = '#D7A743';
  const id = `hw${seed}${aunty ? 'a' : ''}`;
  const SW = {stroke: INKH, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

  /* ---------- arms (2-bone IK) ---------- */
  const arm = (H: P, side: number, pointing: boolean, part: 'upper' | 'lower') => {
    const S: P = [250 + side * 122, hy + 250];
    const l1 = 150;
    const l2 = 138;
    let dx = H[0] - S[0];
    let dy = H[1] - S[1];
    let d = Math.hypot(dx, dy);
    const dm = l1 + l2 - 2;
    let Hc: P = H;
    if (d > dm) {
      Hc = [S[0] + (dx / d) * dm, S[1] + (dy / d) * dm];
      dx = Hc[0] - S[0];
      dy = Hc[1] - S[1];
      d = dm;
    }
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const hh = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const ux = dx / d;
    const uy = dy / d;
    const bx = S[0] + ux * a;
    const by = S[1] + uy * a;
    const e1: P = [bx - uy * hh, by + ux * hh];
    const e2: P = [bx + uy * hh, by - ux * hh];
    const sc = (q: P) => q[1] + Math.abs(q[0] - 250) * 0.6;
    const E = sc(e1) > sc(e2) ? e1 : e2;
    const ang = (Math.atan2(Hc[1] - E[1], Hc[0] - E[0]) * 180) / Math.PI - 90;
    const shade = side * sh > 0;
    if (part === 'upper')
      return (
        <g>
          <path d={`M${S[0]} ${S[1]} L${E[0]} ${E[1]}`} stroke={INKH} strokeWidth={48} strokeLinecap="round" />
          <path d={`M${S[0]} ${S[1]} L${E[0]} ${E[1]}`} stroke={shade ? bjSh : bj} strokeWidth={42} strokeLinecap="round" />
          <path d={`M${(S[0] + E[0]) / 2 - 8} ${(S[1] + E[1]) / 2} q 6 12 14 14`} stroke={bjSh} strokeWidth={3} fill="none" />
        </g>
      );
    return (
      <g>
        <path d={`M${E[0]} ${E[1]} L${Hc[0]} ${Hc[1]}`} stroke={INKH} strokeWidth={38} strokeLinecap="round" />
        <path d={`M${E[0]} ${E[1]} L${Hc[0]} ${Hc[1]}`} stroke={shade ? bjSh : bj} strokeWidth={32} strokeLinecap="round" />
        <circle cx={E[0]} cy={E[1]} r={19} fill={shade ? bjSh : bj} />
        <g transform={`translate(${Hc[0]} ${Hc[1]}) rotate(${ang})`}>
          <rect x={-22} y={-10} width={44} height={10} rx={4} fill={gold} stroke={INKH} strokeWidth={2.5} />
          <g transform={`translate(0 2) scale(${side < 0 ? -1 : 1} 1)`}>
            <Hand skin={skin} sh={skinSh} point={pointing} open={prop === 'none' && !pointing} />
          </g>
          {side > 0 && <circle cx={0} cy={-14} r={0} />}
        </g>
      </g>
    );
  };
  const hn = poses[i].h;
  const rPoint = hn === 'point' || hn === 'pointDown' || hn === 'pick';

  /* ---------- props held in right hand ---------- */
  const held = () => {
    const [x, y] = hR;
    switch (prop) {
      case 'phone':
      case 'phoneEar':
        return (
          <g transform={`translate(${x - 4} ${y - 40}) rotate(${prop === 'phoneEar' ? -8 : 10})`}>
            <rect x={-34} y={-74} width={68} height={140} rx={12} fill="#1E1E26" stroke={INKH} strokeWidth={3} />
            <rect x={-29} y={-68} width={58} height={128} rx={8} fill={prop === 'phoneEar' ? '#2C3448' : '#9EC6EA'} />
            <path d="M-29 -40 L 10 -68 L 29 -68 L-29 -10 Z" fill="#FFFFFF" opacity={0.25} />
            <circle cx={0} cy={-62} r={2.5} fill="#000" />
          </g>
        );
      case 'glass':
        return (
          <g transform={`translate(${x - 6} ${y - 30})`}>
            <path d="M-24 -46 L24 -46 L19 40 Q0 46 -19 40 Z" fill="#E6F5FF" opacity={0.75} stroke={INKH} strokeWidth={3} />
            <path d="M-22 -16 L22 -16 L19 38 Q0 44 -19 38 Z" fill="#A9DCF7" opacity={0.75} />
            <path d="M-14 -40 L-11 32" stroke="#FFFFFF" strokeWidth={4} opacity={0.85} />
          </g>
        );
      case 'bottle':
        return (
          <g transform={`translate(${x - 4} ${y - 60}) rotate(-25)`}>
            <rect x={-26} y={-90} width={52} height={160} rx={18} fill="#DDF2FF" opacity={0.85} stroke={INKH} strokeWidth={3} />
            <rect x={-24} y={-30} width={48} height={98} rx={14} fill="#9FD6F5" opacity={0.85} />
            <rect x={-16} y={-112} width={32} height={26} rx={6} fill="#3F8FD0" stroke={INKH} strokeWidth={3} />
            <path d="M-14 -80 L-12 50" stroke="#FFFFFF" strokeWidth={5} opacity={0.8} />
          </g>
        );
      case 'tube':
        return <TubeImg h={190} x={x + 6} y={y - 40} rot={170} />;
      case 'cloth':
        return <path d={`M${x - 50} ${y - 30} q 30 -20 70 -6 q 20 30 0 62 q -40 10 -74 -6 q -10 -30 4 -50 Z`} fill="#7FB7E8" stroke={INKH} strokeWidth={3} />;
      case 'box7':
      case 'boxOpen':
        return (
          <g transform={`translate(${(hL[0] + hR[0]) / 2} ${(hL[1] + hR[1]) / 2 - 20})`}>
            <BoxH s={0.85} open={prop === 'boxOpen' ? 1 : 0} tubeBlur={0} />
          </g>
        );
      case 'bag':
        return (
          <g transform={`translate(${x} ${y + 40})`}>
            <path d="M-46 -24 Q 0 -86 46 -24" fill="none" stroke={INKH} strokeWidth={6} />
            <path d="M-66 -26 L66 -26 L58 80 L-58 80 Z" fill="#C9A06E" stroke={INKH} strokeWidth={3} />
            <path d="M20 -26 L66 -26 L58 80 L24 80 Z" fill="#A47C4E" opacity={0.6} />
          </g>
        );
      default:
        return null;
    }
  };

  /* ---------- eyes ---------- */
  const Eye = ({x, dir, k, wink}: {x: number; dir: number; k: number; wink?: boolean}) => {
    const y = hy + 14;
    const w2 = 23 * k;
    const outer = x + dir * w2;
    const inner = x - dir * w2 * 0.92;
    const closed = expr === 'closed' || expr === 'bliss' || blink || wink;
    const lift = expr === 'shock' ? 5 : expr === 'worry' ? 1 : 0;
    if (closed)
      return (
        <g {...SW} fill="none">
          <path d={expr === 'bliss' || wink ? `M${inner} ${y + 2} Q ${x} ${y - 12} ${outer} ${y}` : `M${inner} ${y} Q ${x} ${y + 8} ${outer} ${y - 1}`} strokeWidth={4} />
          <path d={`M${outer} ${y} l ${dir * 7} -4`} strokeWidth={3} />
        </g>
      );
    const white = `M${inner} ${y + 2} Q ${x - dir * 4} ${y - 17 - lift} ${outer} ${y - 3} Q ${x + dir * 2} ${y + 15 + lift * 0.4} ${inner} ${y + 2} Z`;
    const ix = x + look * 6 + tr * 3;
    return (
      <g>
        <clipPath id={`${id}e${dir}`}>
          <path d={white} />
        </clipPath>
        <path d={white} fill="#FFFBF4" />
        <g clipPath={`url(#${id}e${dir})`}>
          <circle cx={ix} cy={y + 1} r={12 * (expr === 'shock' ? 0.85 : 1)} fill={`url(#${id}iris)`} stroke="#3A1E10" strokeWidth={1.5} />
          <circle cx={ix} cy={y + 1} r={4.6} fill="#160A05" />
          <path d={`M${inner} ${y - 12} Q ${x} ${y - 6} ${outer} ${y - 10} L ${outer} ${y - 20} L ${inner} ${y - 20} Z`} fill="#8A6050" opacity={0.35} />
          <circle cx={ix - 4} cy={y - 4} r={3.4} fill="#FFFFFF" />
          <circle cx={ix + 4} cy={y + 6} r={1.6} fill="#FFFFFF" opacity={0.9} />
        </g>
        <path d={`M${inner - dir * 1} ${y + 2} Q ${x - dir * 4} ${y - 18 - lift} ${outer} ${y - 3}`} fill="none" {...SW} strokeWidth={5} />
        <path d={`M${outer - dir * 2} ${y - 4} l ${dir * 9} -5`} {...SW} strokeWidth={3} />
        <path d={`M${inner + dir * 3} ${y - 11 - lift} Q ${x} ${y - 24 - lift} ${outer - dir * 2} ${y - 13 - lift}`} fill="none" stroke={skinSh2} strokeWidth={1.8} />
        <path d={`M${x + dir * 2} ${y + 11} Q ${outer - dir * 5} ${y + 8} ${outer - dir * 1} ${y + 1}`} fill="none" stroke={INKH} strokeWidth={1.6} opacity={0.8} />
      </g>
    );
  };
  const browY = hy - 18 + (expr === 'shock' ? -8 : expr === 'curious' ? -4 : 0);
  const Brow = ({x, dir, k}: {x: number; dir: number; k: number}) => {
    const inner = x - dir * 18 * k;
    const outer = x + dir * 24 * k;
    const worry = expr === 'worry' ? 6 : 0;
    return <path d={`M${inner} ${browY + 3 - worry} Q ${x} ${browY - 7} ${outer} ${browY + 1} Q ${x} ${browY - 3} ${inner} ${browY + 6 - worry} Z`} fill="#4A2A1A" stroke="#4A2A1A" strokeWidth={1.5} strokeLinejoin="round" />;
  };
  const Mouth = () => {
    const my = hy + 84;
    const x = fc + tr * 4;
    if (expr === 'shock') return <ellipse cx={x} cy={my + 2} rx={8} ry={mouthOpen ? 12 : 9} fill="#7A2A2A" stroke={INKH} strokeWidth={2.5} />;
    if ((talk && mouthOpen) || expr === 'grin')
      return (
        <g>
          <path d={`M${x - 17} ${my - 3} Q ${x} ${my + (expr === 'grin' ? 2 : 0)} ${x + 17} ${my - 3} Q ${x + 10} ${my + 18} ${x} ${my + 18} Q ${x - 10} ${my + 18} ${x - 17} ${my - 3} Z`} fill="#6E2626" stroke={INKH} strokeWidth={2.5} strokeLinejoin="round" />
          <path d={`M${x - 13} ${my - 1} Q ${x} ${my + 3} ${x + 13} ${my - 1} L ${x + 11} ${my + 4} Q ${x} ${my + 7} ${x - 11} ${my + 4} Z`} fill="#FFFFFF" />
          <ellipse cx={x} cy={my + 13} rx={7} ry={3.5} fill="#D46A6A" />
        </g>
      );
    if (expr === 'neutral' || expr === 'curious' || expr === 'worry')
      return (
        <g>
          <path d={`M${x - 12} ${my} Q ${x} ${my + (expr === 'worry' ? -2 : 1)} ${x + 12} ${my}`} {...SW} strokeWidth={2.8} fill="none" />
          <path d={`M${x - 8} ${my + 5} Q ${x} ${my + 10} ${x + 8} ${my + 5}`} stroke="#C97A70" strokeWidth={3} fill="none" strokeLinecap="round" />
        </g>
      );
    return (
      <g>
        <path d={`M${x - 16} ${my - 3} Q ${x} ${my + 7} ${x + 16} ${my - 3}`} {...SW} strokeWidth={2.8} fill="none" />
        <path d={`M${x - 9} ${my + 7} Q ${x} ${my + 12} ${x + 9} ${my + 7}`} stroke="#C97A70" strokeWidth={3} fill="none" strokeLinecap="round" />
      </g>
    );
  };

  const eyeK = (dir: number) => 1 - Math.max(0, -dir * tr) * 0.35; // far eye narrower
  const spotPts: P[] = [
    [fc - 44, hy + 50],
    [fc - 32, hy + 68],
    [fc + 46, hy + 46],
    [fc + 38, hy + 66],
    [fc + 6, hy - 34],
  ];
  // face outline
  const face = `M${178 + tr * 6} ${hy - 50} C ${176 + tr * 4} ${hy + 22}, ${190 + tr * 6} ${hy + 72}, ${chinX - 24} ${hy + 106} Q ${chinX} ${hy + 124} ${chinX + 24} ${hy + 106} C ${310 + tr * 10} ${hy + 72}, ${324 + tr * 6} ${hy + 22}, ${322 + tr * 4} ${hy - 50} Z`;
  return (
    <svg width={w} height={w * 1.4} viewBox="0 0 500 700" style={{overflow: 'visible'}}>
      <defs>
        <clipPath id={`${id}face`}>
          <path d={face} />
        </clipPath>
        <linearGradient id={`${id}rim`} x1={sh > 0 ? '0' : '1'} x2={sh > 0 ? '1' : '0'} y1="0" y2="0">
          <stop offset="0" stopColor="#FFF0C8" stopOpacity={0.95} />
          <stop offset="0.38" stopColor="#FFE2A8" stopOpacity={0.35} />
          <stop offset="0.55" stopColor="#FFE2A8" stopOpacity={0} />
        </linearGradient>
        <filter id={`${id}soft`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={5} />
        </filter>
        <filter id={`${id}ao`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={9} />
        </filter>
        <clipPath id={`${id}tud`}>
          <path d={`M140 ${hy + 150} C 124 ${hy - 40}, 154 ${hy - 156}, 250 ${hy - 158} C 346 ${hy - 156}, 376 ${hy - 40}, 360 ${hy + 150} Z`} />
        </clipPath>
        <radialGradient id={`${id}iris`} cx="0.5" cy="0.7" r="0.7">
          <stop offset="0" stopColor="#C08A4A" />
          <stop offset="0.55" stopColor="#6B3B1E" />
          <stop offset="1" stopColor="#2A140A" />
        </radialGradient>
      </defs>
      {/* tudung back mass */}
      <path d={`M150 ${hy + 60} C 120 ${hy - 60}, 160 ${hy - 160}, 250 ${hy - 162} C 340 ${hy - 160}, 380 ${hy - 60}, 350 ${hy + 60} L 360 ${hy + 200} L 140 ${hy + 200} Z`} fill={tudSh} {...SW} strokeWidth={4} />
      {/* body: baju kurung */}
      <path d={`M88 ${hy + 300} C 96 ${hy + 236}, 150 ${hy + 212}, 250 ${hy + 210} C 350 ${hy + 212}, 404 ${hy + 236}, 412 ${hy + 300} L 430 ${700 + 20} L 70 ${700 + 20} Z`} fill={bj} {...SW} strokeWidth={4} />
      <path d={sh > 0 ? `M330 ${hy + 216} C 390 ${hy + 236}, 410 ${hy + 280}, 412 ${hy + 300} L 430 720 L 352 720 C 360 ${hy + 400}, 350 ${hy + 300}, 330 ${hy + 216} Z` : `M170 ${hy + 216} C 110 ${hy + 236}, 90 ${hy + 280}, 88 ${hy + 300} L 70 720 L 148 720 C 140 ${hy + 400}, 150 ${hy + 300}, 170 ${hy + 216} Z`} fill={bjSh} />
      <path d={`M180 ${hy + 420} q 14 80 6 160 M318 ${hy + 430} q -10 70 -2 150`} stroke={bjSh} strokeWidth={3} fill="none" />
      <path d={`M150 ${hy + 300} q 30 6 50 -4`} stroke={bjHi} strokeWidth={3} fill="none" opacity={0.6} />
      {/* songket-ish gold trim at hem of drape area */}
      {[0, 1, 2].map((k) => (
        <circle key={k} cx={250} cy={hy + 360 + k * 56} r={5} fill={gold} stroke={INKH} strokeWidth={1.5} />
      ))}
      {hL[1] < 690 && arm(hL, -1, false, 'upper')}
      {hR[1] < 690 && arm(hR, 1, rPoint, 'upper')}
      {/* ambient occlusion / contact shadow of the drape onto the baju */}
      <path d={`M168 ${hy + 30} C 150 ${hy + 120}, 108 ${hy + 190}, 112 ${hy + 250} C 150 ${hy + 290}, 210 ${hy + 316}, 250 ${hy + 320} C 290 ${hy + 316}, 350 ${hy + 290}, 388 ${hy + 250} C 392 ${hy + 190}, 350 ${hy + 120}, 332 ${hy + 30} Z`} fill="#1A0E08" opacity={0.45} filter={`url(#${id}ao)`} transform={`translate(${sh * 10} 14)`} />
      {/* tudung front drape over chest + shoulders */}
      <path d={`M168 ${hy + 30} C 150 ${hy + 120}, 108 ${hy + 190}, 112 ${hy + 250} C 150 ${hy + 290}, 210 ${hy + 316}, 250 ${hy + 320} C 290 ${hy + 316}, 350 ${hy + 290}, 388 ${hy + 250} C 392 ${hy + 190}, 350 ${hy + 120}, 332 ${hy + 30} L 300 ${hy + 104} Q ${chinX} ${hy + 150} 200 ${hy + 104} Z`} fill={tud} {...SW} strokeWidth={4} />
      <path d={sh > 0 ? `M300 ${hy + 110} C 330 ${hy + 160}, 372 ${hy + 210}, 388 ${hy + 250} C 350 ${hy + 290}, 300 ${hy + 312}, 262 ${hy + 318} C 320 ${hy + 290}, 330 ${hy + 220}, 300 ${hy + 110} Z` : `M200 ${hy + 110} C 170 ${hy + 160}, 128 ${hy + 210}, 112 ${hy + 250} C 150 ${hy + 290}, 200 ${hy + 312}, 238 ${hy + 318} C 180 ${hy + 290}, 170 ${hy + 220}, 200 ${hy + 110} Z`} fill={tudSh} />
      <g stroke={mix(tud, '#5A3A2A', 0.4)} strokeWidth={2.2} fill="none" strokeLinecap="round">
        <path d={`M204 ${hy + 160} C 196 ${hy + 220}, 206 ${hy + 270}, 226 ${hy + 306}`} />
        <path d={`M150 ${hy + 210} C 160 ${hy + 245}, 176 ${hy + 275}, 196 ${hy + 298}`} />
        <path d={`M292 ${hy + 170} C 298 ${hy + 220}, 292 ${hy + 270}, 280 ${hy + 304}`} />
      </g>
      <path d={sh > 0 ? `M168 ${hy + 30} C 150 ${hy + 120}, 108 ${hy + 190}, 112 ${hy + 250}` : `M332 ${hy + 30} C 350 ${hy + 120}, 392 ${hy + 190}, 388 ${hy + 250}`} stroke="#FFF0C8" strokeWidth={7} fill="none" opacity={0.75} filter={`url(#${id}soft)`} />
      <path d={`M150 ${hy + 160} C 140 ${hy + 200}, 128 ${hy + 230}, 130 ${hy + 250}`} stroke={tudHi} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />
      <ellipse cx={chinX + sh * 6} cy={hy + 128} rx={58} ry={16} fill="#3A2418" opacity={0.4} filter={`url(#${id}ao)`} />
      {/* face */}
      <path d={face} fill={skin} />
      <g clipPath={`url(#${id}face)`}>
        {/* cel shadow on far side + under the tudung band */}
        <path d={sh > 0 ? `M${292 + tr * 10} ${hy - 60} C ${286 + tr * 10} ${hy + 10}, ${296 + tr * 8} ${hy + 70}, ${262 + tr * 10} ${hy + 130} L 340 ${hy + 130} L 340 ${hy - 60} Z` : `M${208 + tr * 10} ${hy - 60} C ${214 + tr * 10} ${hy + 10}, ${204 + tr * 8} ${hy + 70}, ${238 + tr * 10} ${hy + 130} L 160 ${hy + 130} L 160 ${hy - 60} Z`} fill={skinSh} opacity={0.85} />
        <path d={`M170 ${hy - 70} L 330 ${hy - 70} L 330 ${hy - 30} Q 250 ${hy - 46} 170 ${hy - 30} Z`} fill={skinSh} opacity={0.9} />
        <path d={`M${chinX - 30} ${hy + 120} Q ${chinX} ${hy + 106} ${chinX + 30} ${hy + 120}`} fill={skinSh} />
        {/* blush */}
        <ellipse cx={fc - 48} cy={hy + 52} rx={20} ry={9} fill="#EE8C88" opacity={aunty ? 0.2 : 0.38} />
        <ellipse cx={fc + 48} cy={hy + 52} rx={20} ry={9} fill="#EE8C88" opacity={aunty ? 0.2 : 0.38} />
        {!aunty && [-1, 1].map((d) => (
          <g key={d} stroke="#D86E6E" strokeWidth={1.6} opacity={0.7} strokeLinecap="round">
            {[0, 1, 2].map((q) => (
              <path key={q} d={`M${fc + d * 48 - 10 + q * 8} ${hy + 56} l 5 -8`} />
            ))}
          </g>
        ))}
        {marks > 0 && spotPts.map(([x, y], j) => <ellipse key={`m${j}`} cx={x + 2} cy={y + 2} rx={7} ry={6} fill="#8A5038" opacity={0.6 * marks} />)}
        {spots > 0 &&
          spotPts.map(([x, y], j) => (
            <g key={`s${j}`} opacity={spots}>
              <circle cx={x} cy={y} r={7} fill="#E9767A" opacity={0.55} />
              <circle cx={x} cy={y} r={3.6} fill="#C9454E" />
              <circle cx={x - 1} cy={y - 1.5} r={1.4} fill="#FFE8E0" />
            </g>
          ))}
        {foam > 0 &&
          [[-46, 44, 26], [-30, 70, 20], [44, 42, 26], [34, 70, 20], [0, -34, 22], [-14, -40, 14], [16, -38, 16], [0, 100, 18]].map(([dx, dy, r], j) => (
            <g key={`f${j}`} opacity={foam}>
              <circle cx={fc + dx} cy={hy + dy} r={r * foam} fill="#FFFFFF" opacity={0.92} />
              <circle cx={fc + dx - r * 0.3} cy={hy + dy - r * 0.3} r={r * 0.25 * foam} fill="#E4F2FF" />
            </g>
          ))}
      </g>
      <g clipPath={`url(#${id}face)`}>
        {/* subsurface scattering: warm red light bleeding at the light/shadow terminator */}
        <path d={sh > 0 ? `M${292 + tr * 10} ${hy - 60} C ${286 + tr * 10} ${hy + 10}, ${296 + tr * 8} ${hy + 70}, ${262 + tr * 10} ${hy + 130}` : `M${208 + tr * 10} ${hy - 60} C ${214 + tr * 10} ${hy + 10}, ${204 + tr * 8} ${hy + 70}, ${238 + tr * 10} ${hy + 130}`} stroke="#E2735E" strokeWidth={12} fill="none" opacity={0.42} filter={`url(#${id}soft)`} />
        {/* ambient occlusion where the tudung frame meets the face */}
        <path d={`M184 ${hy + 60} C 174 ${hy - 10}, 178 ${hy - 50}, 200 ${hy - 62} Q 250 ${hy - 80} 300 ${hy - 62} C 322 ${hy - 50}, 326 ${hy - 10}, 316 ${hy + 60}`} stroke="#5A2E1E" strokeWidth={22} fill="none" opacity={0.35} filter={`url(#${id}soft)`} />
        {/* fresnel rim light on the lit cheek */}
        <path d={face} stroke={`url(#${id}rim)`} strokeWidth={14} fill="none" />
      </g>
      <path d={face} fill="none" {...SW} strokeWidth={3.5} />
      {/* tudung frame around face (with face opening) */}
      <path
        fillRule="evenodd"
        d={`M140 ${hy + 150} C 124 ${hy - 40}, 154 ${hy - 156}, 250 ${hy - 158} C 346 ${hy - 156}, 376 ${hy - 40}, 360 ${hy + 150} C 340 ${hy + 120}, 320 ${hy + 90}, 316 ${hy + 60} C 326 ${hy - 10}, 322 ${hy - 50}, 300 ${hy - 62} Q 250 ${hy - 80} 200 ${hy - 62} C 178 ${hy - 50}, 174 ${hy - 10}, 184 ${hy + 60} C 180 ${hy + 90}, 160 ${hy + 120}, 140 ${hy + 150} Z`}
        fill={tud}
        {...SW}
        strokeWidth={4}
      />
      <path d={sh > 0 ? `M300 ${hy - 150} C 352 ${hy - 120}, 372 ${hy - 40}, 360 ${hy + 150} C 340 ${hy + 120}, 320 ${hy + 90}, 316 ${hy + 60} C 326 ${hy - 10}, 322 ${hy - 50}, 300 ${hy - 62} C 330 ${hy - 80}, 330 ${hy - 120}, 300 ${hy - 150} Z` : `M200 ${hy - 150} C 148 ${hy - 120}, 128 ${hy - 40}, 140 ${hy + 150} C 160 ${hy + 120}, 180 ${hy + 90}, 184 ${hy + 60} C 174 ${hy - 10}, 178 ${hy - 50}, 200 ${hy - 62} C 170 ${hy - 80}, 170 ${hy - 120}, 200 ${hy - 150} Z`} fill={tudSh} />
      <path d={`M196 ${hy - 132} C 220 ${hy - 150}, 270 ${hy - 152}, 296 ${hy - 140}`} stroke={tudHi} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.85} />
      <g clipPath={`url(#${id}tud)`}>
        <path d={`M140 ${hy + 150} C 124 ${hy - 40}, 154 ${hy - 156}, 250 ${hy - 158} C 346 ${hy - 156}, 376 ${hy - 40}, 360 ${hy + 150}`} stroke={`url(#${id}rim)`} strokeWidth={22} fill="none" />
        <path d={`M140 ${hy + 150} C 124 ${hy - 40}, 154 ${hy - 156}, 250 ${hy - 158} C 346 ${hy - 156}, 376 ${hy - 40}, 360 ${hy + 150}`} stroke="#FFF6DC" strokeWidth={30} fill="none" opacity={0.22} filter={`url(#${id}soft)`} />
      </g>
      <path d={`M190 ${hy - 76} Q 250 ${hy - 98} 310 ${hy - 76}`} stroke={mix(tud, '#5A3A2A', 0.4)} strokeWidth={2.2} fill="none" />
      <path d={`M160 ${hy - 20} C 156 ${hy + 40}, 162 ${hy + 90}, 172 ${hy + 120}`} stroke={mix(tud, '#5A3A2A', 0.35)} strokeWidth={2.2} fill="none" />
      {/* pin under chin */}
      <circle cx={chinX} cy={hy + 144} r={6} fill={gold} stroke={INKH} strokeWidth={2} />
      <circle cx={chinX - 2} cy={hy + 142} r={2} fill="#FFF3C8" />
      {/* features */}
      <Brow x={fc - 36} dir={-1} k={eyeK(-1)} />
      <Brow x={fc + 36} dir={1} k={eyeK(1)} />
      <Eye x={fc - 36} dir={-1} k={eyeK(-1)} />
      <Eye x={fc + 36} dir={1} k={eyeK(1)} wink={expr === 'wink'} />
      <path d={`M${fc + 4 + tr * 8} ${hy + 30} Q ${fc + 10 + tr * 10} ${hy + 52} ${fc + 2 + tr * 10} ${hy + 60}`} stroke={skinSh2} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d={`M${fc - 5 + tr * 10} ${hy + 61} q 4 3 8 0`} stroke={INKH} strokeWidth={2} fill="none" strokeLinecap="round" />
      <path d={`M${fc - 4 + tr * 6} ${hy + 40} l 0 8`} stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" opacity={0.7} />
      <Mouth />
      {aunty && (
        <g {...SW} fill="none">
          <rect x={fc - 62} y={hy - 2} width={50} height={34} rx={12} strokeWidth={3} fill="#FFFFFF" fillOpacity={0.12} />
          <rect x={fc + 12} y={hy - 2} width={50} height={34} rx={12} strokeWidth={3} fill="#FFFFFF" fillOpacity={0.12} />
          <path d={`M${fc - 12} ${hy + 10} L ${fc + 12} ${hy + 10}`} strokeWidth={3} />
          <path d={`M${fc - 54} ${hy + 72} q -6 10 -2 20 M${fc + 54} ${hy + 72} q 6 10 2 20`} stroke={skinSh2} strokeWidth={2} />
        </g>
      )}
      {belt && <path d="M120 360 L 400 720" stroke="#2A2A30" strokeWidth={30} strokeLinecap="butt" opacity={0.95} />}
      {belt && <path d="M120 360 L 400 720" stroke="#45454F" strokeWidth={4} strokeDasharray="2 14" />}
      {hL[1] < 690 && arm(hL, -1, false, 'lower')}
      {hR[1] < 690 && arm(hR, 1, rPoint, 'lower')}
      {held()}
    </svg>
  );
};
