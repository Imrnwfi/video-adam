// Amir v2 — our own flat bold-ink vector character for Style 11 (Blueprint Mythbuster).
// 500×1000 artboard (full body, head centre ≈ (250,190)). Tapered limbs drawn in two passes (ink silhouette,
// then fills) so joints/sleeves merge cleanly; 3/4 head turn, body lean, head tilt, squash-bounce on pose change,
// walk cycle, wet fabric patches, forehead sweat, contact shadow.
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export const INK = '#14161C';
type P = [number, number];
export type AExpr = 'normal' | 'smile' | 'grin' | 'shock' | 'shout' | 'disgust' | 'confused' | 'sad' | 'wink' | 'sniff' | 'proud' | 'worry';
export type AOutfit = 'singlet' | 'baju' | 'tee' | 'kemeja';
export type AProp = 'none' | 'deo' | 'gosmell' | 'towel' | 'perfume' | 'brush';
export const AHAND = {
  down: [[165, 560], [335, 560]],
  hips: [[120, 470], [380, 470]],
  scratch: [[165, 560], [300, 70]],
  armUp: [[105, 40], [335, 560]],
  armUpR: [[165, 560], [395, 40]],
  spray: [[105, 40], [205, 360]],
  pat: [[105, 40], [190, 345]],
  shout: [[150, 230], [350, 230]],
  point: [[165, 560], [480, 250]],
  thumbs: [[165, 560], [440, 340]],
  hold: [[220, 470], [290, 470]],
  shrug: [[70, 400], [430, 400]],
  sniff: [[105, 40], [262, 262]],
  holdUp: [[165, 560], [400, 250]],
  shake: [[165, 560], [360, 330]],
  chest: [[165, 560], [270, 380]],
  two: [[165, 560], [360, 130]],
  stop: [[165, 560], [470, 190]],
  grab: [[60, 360], [470, 330]],
  towelHead: [[150, 60], [350, 60]],
  wave: [[165, 560], [410, 150]],
  rub: [[105, 40], [195, 350]],
  scrub: [[150, 520], [330, 575]],
} satisfies Record<string, [P, P]>;
export type AHandK = keyof typeof AHAND;
export type APose = {t: number; h: AHandK};

export type AmirProps = {
  w: number;
  expr?: AExpr;
  poses?: APose[];
  talk?: boolean;
  outfit?: AOutfit;
  prop?: AProp;
  propSrc?: string;
  look?: number; // pupils -1..1
  turn?: number; // head/body 3/4 turn -1 (faces left) .. 1 (faces right)
  lean?: number; // body lean degrees
  tilt?: number; // head tilt degrees
  walk?: number; // walk cycle speed (0 = still)
  sweat?: number; // wet armpit fabric patches 0..1
  hot?: number; // forehead sweat 0..1
  stink?: number; // green stink waves 0..1
  green?: number; // face tint (disgust) 0..1
  friend?: boolean; // friend variant
  bottom?: 'kain' | 'slack';
  hair?: 'spiky' | 'neat' | 'quiff';
  skinTone?: string;
  shadow?: boolean;
  seed?: number;
  fret?: boolean; // worried/pening brows (inner ends raised)
};

const mix = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * k).toString(16).padStart(2, '0')).join('');
};

export const Amir: React.FC<AmirProps> = ({w, expr = 'normal', poses = [{t: 0, h: 'down'}], talk, outfit = 'singlet', prop = 'none', propSrc = 'gosmell11/original.png', look = 0, turn = 0, lean = 0, tilt = 0, walk = 0, sweat = 0, hot = 0, stink = 0, green = 0, friend, bottom = 'kain', hair, skinTone, shadow = true, seed = 0, fret = false}) => {
  if (expr === 'worry') expr = 'sad';
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let i = 0;
  while (i < poses.length - 1 && t >= poses[i + 1].t) i++;
  const cur = AHAND[poses[i].h];
  const prev = AHAND[poses[Math.max(0, i - 1)].h];
  const dt = t - poses[i].t;
  const kk = Math.min(1, Math.max(0, dt / 0.24));
  const e = kk < 1 ? 1 - Math.pow(1 - kk, 3) : 1; // ease-out
  const over = i > 0 && dt < 0.5 ? Math.sin(Math.min(1, dt / 0.5) * Math.PI) * 0.06 * (1 - dt / 0.5) : 0; // overshoot
  const lerp = (a: readonly number[], b: readonly number[]): P => [a[0] + (b[0] - a[0]) * (e + over), a[1] + (b[1] - a[1]) * (e + over)];
  const hn = poses[i].h;
  // squash on pose change + breathing + walk bob
  const sq = i > 0 && dt < 0.35 ? Math.sin((dt / 0.35) * Math.PI) * 0.035 : 0;
  const breathe = Math.sin(t * 2.2 + seed) * 0.008;
  const wph = t * walk * 7;
  const wb = walk ? Math.abs(Math.sin(wph)) * -10 : 0;
  const jit = hn === 'shout' ? Math.sin(t * 40) * 3 : 0;
  const scr = hn === 'scratch' ? Math.sin(t * 18) * 9 : 0;
  const pat = hn === 'pat' ? Math.sin(t * 14) * 10 : hn === 'rub' ? Math.sin(t * 24) * 30 : 0;
  const shk = hn === 'shake' ? Math.sin(t * 36) * 22 : hn === 'scrub' ? Math.sin(t * 22) * 45 : 0;
  const swing = walk ? Math.sin(wph) * 26 : 0;
  const Lp = lerp(prev[0], cur[0]);
  const Rp = lerp(prev[1], cur[1]);
  const hL: P = [Lp[0] + jit + (hn === 'down' ? swing : 0), Lp[1]];
  const hR: P = [Rp[0] + scr + jit + shk + (hn === 'down' ? -swing : 0), Rp[1] + pat + (hn === 'shake' ? Math.cos(t * 36) * 10 : 0)];
  const hy = 190;
  const blink = (t + seed * 0.9) % 3.4 < 0.09 && expr !== 'wink';
  const mouthOpen = talk ? (Math.sin(t * 22) + Math.sin(t * 13.7)) * 0.5 > -0.1 : false;
  const T = Math.max(-1, Math.min(1, turn));
  const dx = T * 26;

  const skin0 = skinTone ?? (friend ? '#A86A3F' : '#B97B4C');
  const hairK = hair ?? (friend ? 'neat' : 'spiky');
  const sleeved = outfit === 'baju' || outfit === 'kemeja';
  const skin = skin0;
  const face = mix(skin0, '#8DBF5A', green * 0.45);
  const skinSh = mix(skin0, '#3A1E0E', 0.22);
  const top = outfit === 'kemeja' ? '#F3F7FC' : outfit === 'baju' ? '#FBFBF7' : outfit === 'tee' ? (friend ? '#7A4FBF' : '#F28C38') : '#FBFBF7';
  const topSh = outfit === 'tee' ? (friend ? '#5E3A99' : '#C96A22') : '#D5DCE6';
  const wet = outfit === 'tee' ? (friend ? '#4A2E7A' : '#B3561A') : '#AFC6DE';
  const S = {stroke: INK, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
  const id = `am${seed}${friend ? 'f' : ''}`;

  /* --- limb geometry --- */
  const ik = (H: P, side: number) => {
    const Sh: P = [250 + side * 88, hy + 142];
    const l1 = 150;
    const l2 = 142;
    let ddx = H[0] - Sh[0];
    let ddy = H[1] - Sh[1];
    let d = Math.hypot(ddx, ddy);
    const dm = l1 + l2 - 2;
    let Hc: P = H;
    if (d > dm) {
      Hc = [Sh[0] + (ddx / d) * dm, Sh[1] + (ddy / d) * dm];
      ddx = Hc[0] - Sh[0];
      ddy = Hc[1] - Sh[1];
      d = dm;
    }
    d = Math.max(d, 40);
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const ux = ddx / d;
    const uy = ddy / d;
    const bx = Sh[0] + ux * a;
    const by = Sh[1] + uy * a;
    const e1: P = [bx - uy * h, by + ux * h];
    const e2: P = [bx + uy * h, by - ux * h];
    const sc = (q: P) => q[1] * 0.5 + Math.abs(q[0] - 250) * 1.2;
    const E = sc(e1) > sc(e2) ? e1 : e2;
    return {Sh, E, H: Hc};
  };
  const quad = (A: P, B: P, wa: number, wb: number) => {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
    const nx = -(B[1] - A[1]) / L;
    const ny = (B[0] - A[0]) / L;
    return `M${A[0] + nx * wa} ${A[1] + ny * wa} L${B[0] + nx * wb} ${B[1] + ny * wb} L${B[0] - nx * wb} ${B[1] - ny * wb} L${A[0] - nx * wa} ${A[1] - ny * wa} Z`;
  };
  const along = (A: P, B: P, k: number): P => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k];
  type Sh = {d?: string; c?: [number, number, number]; fill: string};
  const armShapes = (H: P, side: number): {shapes: Sh[]; hand: P; ang: number; E: P} => {
    const {Sh: A, E, H: Hc} = ik(H, side);
    const sk: Sh[] = [];
    const sl = sleeved;
    const tee = outfit === 'tee';
    // bare skin base
    sk.push({d: quad(A, E, 27, 23), fill: skin});
    sk.push({c: [E[0], E[1], 23], fill: skin});
    sk.push({d: quad(E, Hc, 23, 19), fill: skin});
    if (sl) {
      sk.push({c: [A[0], A[1], 34], fill: top});
      sk.push({d: quad(A, E, 33, 29), fill: top});
      sk.push({c: [E[0], E[1], 29], fill: top});
      const W = along(E, Hc, 0.86);
      sk.push({d: quad(E, W, 29, 27), fill: top});
    } else if (tee) {
      sk.push({c: [A[0], A[1], 34], fill: top});
      sk.push({d: quad(A, along(A, E, 0.48), 33, 32), fill: top});
    } else {
      sk.push({c: [A[0], A[1], 28], fill: skin});
    }
    const ang = (Math.atan2(Hc[1] - E[1], Hc[0] - E[0]) * 180) / Math.PI - 90;
    return {shapes: sk, hand: Hc, ang, E};
  };
  const twoPass = (shapes: Sh[], key: string) => (
    <g key={key}>
      {shapes.map((s, k) => (s.d ? <path key={k} d={s.d} fill={INK} stroke={INK} strokeWidth={14} strokeLinejoin="round" /> : <circle key={k} cx={s.c![0]} cy={s.c![1]} r={s.c![2]} fill={INK} stroke={INK} strokeWidth={14} />))}
      {shapes.map((s, k) => (s.d ? <path key={k} d={s.d} fill={s.fill} /> : <circle key={k} cx={s.c![0]} cy={s.c![1]} r={s.c![2]} fill={s.fill} />))}
    </g>
  );
  const Hand: React.FC<{p: P; ang: number; side: number; pose: string}> = ({p, ang, side, pose}) => {
    const fist = ['spray', 'pat', 'rub', 'shake', 'hold', 'holdUp', 'sniff', 'towelHead', 'grab'].includes(pose) && side > 0;
    const thumbUp = pose === 'thumbs' && side > 0;
    const pointy = (pose === 'point' || pose === 'stop' || pose === 'two') && side > 0;
    return (
      <g transform={`translate(${p[0]} ${p[1]}) rotate(${ang})`}>
        {sleeved && <rect x={-27} y={-22} width={54} height={14} rx={6} fill={top} {...S} strokeWidth={6} />}
        {thumbUp ? (
          <g transform={`rotate(${-ang}) translate(0 10)`}>
            <rect x={-26} y={-4} width={52} height={46} rx={16} fill={skin} {...S} strokeWidth={7} />
            <rect x={-12} y={-44} width={22} height={46} rx={11} fill={skin} {...S} strokeWidth={7} />
          </g>
        ) : pointy ? (
          <g>
            <ellipse cx={0} cy={20} rx={25} ry={24} fill={skin} {...S} strokeWidth={7} />
            <rect x={-9} y={22} width={18} height={pose === 'stop' ? 40 : 52} rx={9} fill={skin} {...S} strokeWidth={6} />
            {pose === 'two' && <rect x={8} y={20} width={18} height={50} rx={9} fill={skin} {...S} strokeWidth={6} transform="rotate(-14 16 20)" />}
            {pose === 'stop' && [-18, 0, 18].map((x) => <rect key={x} x={x - 8} y={20} width={16} height={44} rx={8} fill={skin} {...S} strokeWidth={5} />)}
          </g>
        ) : (
          <g>
            <ellipse cx={0} cy={22} rx={26} ry={fist ? 25 : 30} fill={skin} {...S} strokeWidth={7} />
            <path d={`M${side * -20} 6 q ${side * -20} 12 ${side * -8} 30`} fill={skin} {...S} strokeWidth={6} />
            {!fist && <path d="M-11 40 L -11 50 M0 42 L 0 53 M11 40 L 11 50" stroke={INK} strokeWidth={4} strokeLinecap="round" />}
            {fist && <path d="M-14 30 q 14 8 28 0" stroke={INK} strokeWidth={4} fill="none" />}
          </g>
        )}
      </g>
    );
  };
  const held = (p: P) => {
    const [x, y] = p;
    switch (prop) {
      case 'deo':
        return (
          <g transform={`translate(${x} ${y - 20}) rotate(${hn === 'spray' ? -45 : hn === 'shake' ? -10 : -8})`}>
            <rect x={-28} y={-86} width={56} height={136} rx={12} fill="#F2793A" {...S} strokeWidth={7} />
            <rect x={-28} y={-86} width={16} height={136} rx={6} fill="#FFB27E" opacity={0.7} />
            <rect x={-19} y={-112} width={38} height={30} rx={6} fill="#E8E8E8" {...S} strokeWidth={6} />
            <rect x={-28} y={-34} width={56} height={36} fill="#FFFFFF" {...S} strokeWidth={5} />
            <text x={0} y={-9} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={17} fill={INK}>DEO</text>
          </g>
        );
      case 'perfume':
        return (
          <g transform={`translate(${x} ${y - 26}) rotate(-35)`}>
            <rect x={-32} y={-52} width={64} height={84} rx={16} fill="#F3C44F" {...S} strokeWidth={7} />
            <rect x={-10} y={-80} width={20} height={30} rx={4} fill="#2B2B33" {...S} strokeWidth={6} />
            <path d="M-18 -36 L-14 18" stroke="#FFFFFF" strokeWidth={7} opacity={0.75} strokeLinecap="round" />
          </g>
        );
      case 'gosmell':
        return (
          <g transform={`translate(${x} ${y - 40}) rotate(${hn === 'spray' ? -50 : hn === 'shake' ? 0 : -6})`}>
            <image href={staticFile(propSrc)} x={-38} y={-140} width={76} height={276} />
          </g>
        );
      case 'brush':
        return (
          <g transform={`translate(${x} ${y + 30}) rotate(-8)`}>
            <rect x={-80} y={-24} width={160} height={46} rx={18} fill="#2F6FD8" {...S} strokeWidth={7} />
            {Array.from({length: 8}, (_, i) => <line key={i} x1={-66 + i * 19} y1={22} x2={-66 + i * 19} y2={50} stroke="#FFFFFF" strokeWidth={6} />)}
          </g>
        );
      case 'towel':
        return (
          <g>
            <path d={`M${x - 52} ${y - 34} q 44 -28 98 -4 q 16 54 -6 96 q -54 16 -94 -10 q -12 -44 2 -82 Z`} fill="#FFFFFF" {...S} strokeWidth={7} />
            <path d={`M${x - 40} ${y + 10} q 40 -14 80 0 M${x - 36} ${y + 30} q 40 -14 78 0`} stroke="#7FB2E8" strokeWidth={8} fill="none" />
          </g>
        );
      default:
        return null;
    }
  };

  /* face */
  const Eye = ({x, far}: {x: number; far: boolean}) => {
    const sx = far ? 1 - Math.abs(T) * 0.25 : 1;
    if (blink || (expr === 'wink' && x > 250) || expr === 'sniff' || (expr === 'proud' && true))
      return <path d={`M${x - 18 * sx} ${hy - 6} Q ${x} ${hy + (expr === 'proud' ? -14 : 4)} ${x + 18 * sx} ${hy - 6}`} {...S} strokeWidth={7} fill="none" />;
    const big = expr === 'shock' || expr === 'shout' ? 1.3 : 1;
    return (
      <g>
        <ellipse cx={x} cy={hy - 8} rx={17 * big * sx} ry={21 * big} fill="#FFFFFF" {...S} strokeWidth={6} />
        <circle cx={x + look * 6 + T * 6} cy={hy - 6} r={expr === 'shock' ? 6 : 9} fill={INK} />
        <circle cx={x + look * 6 + T * 6 - 3} cy={hy - 10} r={3} fill="#FFFFFF" />
        {expr === 'sad' && <path d={`M${x - 18} ${hy - 22} L ${x + 18} ${hy - 16}`} {...S} strokeWidth={6} />}
      </g>
    );
  };
  const brow = expr === 'shout' || expr === 'disgust' ? 8 : expr === 'shock' ? -14 : expr === 'confused' ? -6 : expr === 'sad' ? -4 : 0;
  const Mouth = () => {
    const my = hy + 58;
    const cx = 250 + dx;
    if (expr === 'shock') return <ellipse cx={cx} cy={my + 4} rx={20} ry={28} fill="#6A1F1F" {...S} strokeWidth={7} />;
    if (expr === 'shout' || (talk && mouthOpen)) {
      const o = expr === 'shout' ? 44 : 28;
      return (
        <g>
          <path d={`M${cx - 40} ${my - 10} Q ${cx} ${my - 16} ${cx + 40} ${my - 10} Q ${cx + 36} ${my + o} ${cx} ${my + o + 2} Q ${cx - 36} ${my + o} ${cx - 40} ${my - 10} Z`} fill="#6A1F1F" {...S} strokeWidth={7} />
          <path d={`M${cx - 32} ${my - 8} L ${cx + 32} ${my - 8} L ${cx + 28} ${my + 2} L ${cx - 28} ${my + 2} Z`} fill="#FFFFFF" />
          <ellipse cx={cx} cy={my + o - 10} rx={15} ry={7} fill="#E36B6B" />
        </g>
      );
    }
    if (expr === 'grin' || expr === 'proud') return <path d={`M${cx - 42} ${my - 8} Q ${cx} ${my + 40} ${cx + 42} ${my - 8} Z`} fill="#FFFFFF" {...S} strokeWidth={7} />;
    if (expr === 'disgust' || expr === 'sniff') return <path d={`M${cx - 34} ${my + 6} q 12 -14 24 0 q 12 14 24 0 q 12 -14 22 -2`} {...S} strokeWidth={7} fill="none" />;
    if (expr === 'confused') return <path d={`M${cx - 26} ${my + 4} Q ${cx} ${my - 8} ${cx + 28} ${my + 8}`} {...S} strokeWidth={7} fill="none" />;
    if (expr === 'sad') return <path d={`M${cx - 28} ${my + 10} Q ${cx} ${my - 8} ${cx + 28} ${my + 10}`} {...S} strokeWidth={7} fill="none" />;
    return <path d={`M${cx - 30} ${my} Q ${cx} ${my + 24} ${cx + 30} ${my}`} {...S} strokeWidth={7} fill="none" />;
  };

  const L = armShapes(hL, -1);
  const R = armShapes(hR, 1);
  const lUp = hL[1] < hy + 230;
  const rUp = hR[1] < hy + 230;
  const footL = walk ? Math.max(0, Math.sin(wph)) * 22 : 0;
  const footR = walk ? Math.max(0, -Math.sin(wph)) * 22 : 0;
  const kainSway = walk ? Math.sin(wph) * 10 : 0;

  // wet patch blob
  const wetBlob = (cx: number, cy: number, s: number, k: number) => {
    const pts = Array.from({length: 10}, (_, j) => {
      const a = (j / 10) * Math.PI * 2;
      const r = (38 + Math.sin(j * 2.7 + seed) * 8) * s;
      return [cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 1.15] as P;
    });
    const d = pts.map((p, j) => `${j ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ') + 'Z';
    return <path d={d} fill={wet} opacity={0.85 * k} stroke={mix(wet, INK, 0.3)} strokeWidth={3} strokeDasharray="10 6" strokeLinejoin="round" />;
  };

  return (
    <svg width={w} height={w * 2} viewBox="0 0 500 1000" style={{overflow: 'visible'}}>
      <defs>
        <pattern id={`${id}plaid`} width={60} height={60} patternUnits="userSpaceOnUse" patternTransform={`translate(${kainSway} 0)`}>
          <rect width={60} height={60} fill={friend ? '#3B4F8C' : '#2F6B4F'} />
          <rect x={0} y={20} width={60} height={14} fill={friend ? '#5D74B8' : '#4C8B62'} opacity={0.8} />
          <rect x={22} y={0} width={14} height={60} fill={friend ? '#5D74B8' : '#4C8B62'} opacity={0.8} />
          <rect x={0} y={45} width={60} height={4} fill="#B23A3A" opacity={0.85} />
          <rect x={48} y={0} width={4} height={60} fill="#B23A3A" opacity={0.85} />
          <rect x={0} y={8} width={60} height={3} fill="#E8D9A8" opacity={0.6} />
        </pattern>
        <linearGradient id={`${id}rim`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.22} />
        </linearGradient>
      </defs>
      {shadow && <ellipse cx={250} cy={985} rx={150 - (walk ? Math.abs(Math.sin(wph)) * 10 : 0)} ry={22} fill="#06142E" opacity={0.35} />}
      <g transform={`translate(0 ${wb}) rotate(${lean} 250 ${hy + 560}) translate(250 ${hy + 780}) scale(${1 + sq + breathe} ${1 - sq + breathe}) translate(-250 ${-(hy + 780)})`}>
{bottom === 'slack' ? (<>
        {/* legs: slack trousers + shoes */}
        {[200, 300].map((x, j) => (
          <g key={x} transform={`translate(${walk ? Math.sin(wph + j * Math.PI) * 18 : 0} ${-(j ? footR : footL)})`}>
            <path d={`M${x - 46} ${hy + 370} L ${x + 46} ${hy + 370} L ${x + 38} ${hy + 772} L ${x - 38} ${hy + 772} Z`} fill={j ? '#3A424E' : '#454E5C'} {...S} strokeWidth={7} />
            <path d={`M${x + (j ? -6 : 6)} ${hy + 420} L ${x + (j ? -4 : 4)} ${hy + 760}`} stroke="#2A3038" strokeWidth={4} />
            <path d={`M${x - 44 + T * 10} ${hy + 794} Q ${x - 44} ${hy + 768} ${x + T * 8} ${hy + 764} Q ${x + 52} ${hy + 768} ${x + 52 + T * 12} ${hy + 794} Z`} fill="#1E1A18" {...S} strokeWidth={7} />
          </g>
        ))}
        <rect x={158} y={hy + 352} width={184} height={30} rx={6} fill="#2A2420" {...S} strokeWidth={6} />
        <rect x={236 + dx * 0.3} y={hy + 354} width={30} height={26} rx={4} fill="#C9A24A" {...S} strokeWidth={4} />
</>) : (<>
        {/* legs + kain pelikat */}
        {[195, 305].map((x, j) => (
          <g key={x} transform={`translate(${walk ? Math.sin(wph + j * Math.PI) * 16 : 0} ${-(j ? footR : footL)})`}>
            <rect x={x - 22} y={hy + 700} width={44} height={80} fill={skin} {...S} strokeWidth={7} />
            <path d={`M${x - 40 + T * 10} ${hy + 792} Q ${x - 40} ${hy + 770} ${x + T * 8} ${hy + 766} Q ${x + 46} ${hy + 770} ${x + 46 + T * 10} ${hy + 792} Z`} fill="#5A3A26" {...S} strokeWidth={7} />
          </g>
        ))}
        <path d={`M176 ${hy + 360} L 324 ${hy + 360} L ${352 + kainSway} ${hy + 722} L ${148 + kainSway} ${hy + 722} Z`} fill={`url(#${id}plaid)`} {...S} strokeWidth={8} />
        <path d={`M${250 + T * 20} ${hy + 410} Q ${262 + kainSway} ${hy + 560} ${258 + kainSway} ${hy + 720}`} stroke={INK} strokeWidth={4} opacity={0.45} fill="none" />
        <path d={`M${300} ${hy + 380} L ${340 + kainSway} ${hy + 720} L ${300 + kainSway} ${hy + 720} Z`} fill="#000" opacity={0.18} />
        <path d={`M170 ${hy + 352} Q 250 ${hy + 340} 330 ${hy + 352} L 334 ${hy + 384} Q 250 ${hy + 372} 166 ${hy + 384} Z`} fill={friend ? '#2C3C6C' : '#245640'} {...S} strokeWidth={7} />
        <path d={`M${226 + T * 30} ${hy + 380} q 18 30 -4 56 q 26 -10 34 -40`} fill={friend ? '#2C3C6C' : '#245640'} {...S} strokeWidth={6} />
</>)}
        {/* torso */}
        {outfit === 'baju' ? (
          <path d={`M156 ${hy + 128} Q 250 ${hy + 104} 344 ${hy + 128} L 352 ${hy + 420} Q 250 ${hy + 436} 148 ${hy + 420} Z`} fill={top} {...S} strokeWidth={8} />
        ) : (
          <path d={`M158 ${hy + 125} Q 250 ${hy + 105} 342 ${hy + 125} L 334 ${hy + 370} L 166 ${hy + 370} Z`} fill={outfit === 'singlet' ? skin : top} {...S} strokeWidth={8} />
        )}
        {outfit === 'singlet' && (
          <>
            <path d={`M188 ${hy + 120} Q 204 ${hy + 200} 172 ${hy + 236} L 166 ${hy + 370} L 334 ${hy + 370} L 328 ${hy + 236} Q 296 ${hy + 200} 312 ${hy + 120} Q ${250 + dx * 0.5} ${hy + 190} 188 ${hy + 120} Z`} fill={top} {...S} strokeWidth={7} />
            <path d={`M${T > 0 ? 172 : 300} ${hy + 236} Q ${T > 0 ? 186 : 318} ${hy + 300} ${T > 0 ? 170 : 330} ${hy + 368} L ${T > 0 ? 200 : 300} ${hy + 368} Z`} fill={topSh} />
          </>
        )}
        {outfit === 'baju' && (
          <>
            <path d={`M${T > 0 ? 156 : 300} ${hy + 140} L ${T > 0 ? 148 : 352} ${hy + 420} L ${T > 0 ? 196 : 300} ${hy + 426} Z`} fill={topSh} />
            <path d={`M${226 + dx * 0.4} ${hy + 112} L ${226 + dx * 0.4} ${hy + 142} L ${274 + dx * 0.4} ${hy + 142} L ${274 + dx * 0.4} ${hy + 112}`} fill={top} {...S} strokeWidth={6} />
            <path d={`M${250 + dx * 0.4} ${hy + 142} L ${250 + dx * 0.4} ${hy + 260}`} {...S} strokeWidth={4} />
            {[0, 1, 2].map((k) => (
              <circle key={k} cx={250 + dx * 0.4 + 10} cy={hy + 166 + k * 32} r={6} fill="#D9A441" {...S} strokeWidth={3} />
            ))}
            <path d={`M180 ${hy + 300} q 20 40 10 110 M320 ${hy + 300} q -18 40 -6 112`} stroke={topSh} strokeWidth={6} fill="none" strokeLinecap="round" />
          </>
        )}
        {outfit === 'kemeja' && (
          <>
            <path d={`M${T > 0 ? 158 : 300} ${hy + 130} L ${T > 0 ? 166 : 334} ${hy + 370} L ${T > 0 ? 200 : 296} ${hy + 370} Z`} fill={topSh} />
            <path d={`M${250 + dx * 0.4} ${hy + 130} L ${250 + dx * 0.4} ${hy + 368}`} {...S} strokeWidth={4} />
            {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={258 + dx * 0.4} cy={hy + 160 + k * 46} r={5} fill="#FFFFFF" {...S} strokeWidth={3} />)}
            <path d={`M${206 + dx * 0.4} ${hy + 104} L ${250 + dx * 0.4} ${hy + 136} L ${232 + dx * 0.4} ${hy + 162} Z M${294 + dx * 0.4} ${hy + 104} L ${250 + dx * 0.4} ${hy + 136} L ${268 + dx * 0.4} ${hy + 162} Z`} fill="#FFFFFF" {...S} strokeWidth={6} />
            <rect x={282 + dx * 0.3} y={hy + 190} width={40} height={44} rx={4} fill="none" stroke={topSh} strokeWidth={5} />
            <path d={`M190 ${hy + 330} q 60 18 120 0`} stroke={topSh} strokeWidth={5} fill="none" />
          </>
        )}
        {outfit === 'tee' && (
          <>
            <path d={`M${T > 0 ? 158 : 300} ${hy + 130} L ${T > 0 ? 166 : 334} ${hy + 370} L ${T > 0 ? 200 : 296} ${hy + 370} Z`} fill={topSh} />
            <path d={`M${222 + dx * 0.4} ${hy + 114} Q ${250 + dx * 0.4} ${hy + 150} ${278 + dx * 0.4} ${hy + 114}`} fill="none" {...S} strokeWidth={6} />
          </>
        )}
        {/* wet fabric patches (on torso sides, under the arms) */}
        {sweat > 0 && outfit !== 'singlet' && [-1, 1].map((sd) => <g key={sd}>{wetBlob(250 + sd * 72, hy + 205, 0.7 + sweat * 0.35, sweat)}</g>)}
        {sweat > 0 && outfit === 'singlet' && lUp && [0, 1, 2].map((k) => <path key={k} d={`M${168 + k * 12} ${hy + 175 + ((t * 50 + k * 25) % 70)} q 8 12 0 20 q -8 -8 0 -20 Z`} fill="#BFE6FF" stroke={INK} strokeWidth={3} opacity={sweat} />)}
        {/* neck + head */}
        <g transform={`rotate(${tilt + (hn === 'shout' ? Math.sin(t * 30) * 1.5 : 0)} 250 ${hy + 100})`}>
          <rect x={226} y={hy + 66} width={48} height={56} fill={skinSh} {...S} strokeWidth={7} />
          {[-1, 1].map((sd) => {
            const hide = Math.max(0, sd * T);
            return (
              <g key={sd} transform={`translate(${250 + sd * (82 - hide * 20)} ${hy + 4}) scale(${1 - hide * 0.55} 1)`}>
                <ellipse cx={0} cy={0} rx={18} ry={26} fill={skin} {...S} strokeWidth={7} />
                <path d={`M${sd * 2} -10 q ${sd * 6} 10 0 20`} stroke={skinSh} strokeWidth={5} fill="none" />
              </g>
            );
          })}
          <path d={`M170 ${hy - 40} Q 168 ${hy + 70} ${210 + dx * 0.3} ${hy + 96} Q ${250 + dx * 0.5} ${hy + 116} ${290 + dx * 0.3} ${hy + 96} Q 332 ${hy + 70} 330 ${hy - 40} Q 330 ${hy - 120} 250 ${hy - 122} Q 170 ${hy - 120} 170 ${hy - 40} Z`} fill={face} {...S} strokeWidth={8} />
          {T >= 0 ? (
            <path d={`M${170} ${hy - 50} Q ${160 + T * 10} ${hy + 20} ${200} ${hy + 92} Q ${178} ${hy + 40} ${186 + T * 24} ${hy - 40} Z`} fill={skinSh} opacity={0.55 + T * 0.2} />
          ) : (
            <path d={`M300 ${hy - 60} Q 336 ${hy + 10} 300 ${hy + 90} Q 330 ${hy + 60} 330 ${hy - 40} Z`} fill={skinSh} opacity={0.7} />
          )}
          {/* hair */}
          <g transform={`translate(${dx * 0.35} 0)`}>
            {hairK === 'quiff' ? (
              <path d={`M164 ${hy - 26} Q 150 ${hy - 120} 200 ${hy - 150} Q 250 ${hy - 196} 320 ${hy - 160} Q 352 ${hy - 130} 338 ${hy - 26} Q 330 ${hy - 86} 300 ${hy - 96} Q 250 ${hy - 104} 220 ${hy - 90} Q 186 ${hy - 82} 164 ${hy - 26} Z`} fill="#20160F" {...S} strokeWidth={7} />
            ) : hairK === 'neat' ? (
              <path d={`M166 ${hy - 30} Q 160 ${hy - 140} 250 ${hy - 144} Q 342 ${hy - 140} 334 ${hy - 30} Q 320 ${hy - 90} 280 ${hy - 92} Q 230 ${hy - 70} 190 ${hy - 86} Q 172 ${hy - 70} 166 ${hy - 30} Z`} fill="#1A1410" {...S} strokeWidth={7} />
            ) : (
              <path d={`M164 ${hy - 20} L 150 ${hy - 90} L 182 ${hy - 104} L 172 ${hy - 150} L 216 ${hy - 140} L 222 ${hy - 180} L 256 ${hy - 150} L 286 ${hy - 182} L 296 ${hy - 140} L 340 ${hy - 150} L 324 ${hy - 104} L 352 ${hy - 86} L 336 ${hy - 20} Q 320 ${hy - 70} 290 ${hy - 76} L 270 ${hy - 96} L 250 ${hy - 74} L 220 ${hy - 96} L 206 ${hy - 70} Q 176 ${hy - 66} 164 ${hy - 20} Z`} fill="#1A1410" {...S} strokeWidth={7} />
            )}
            <path d={`M196 ${hy - 120} q 30 -20 60 -10`} stroke="#4A4038" strokeWidth={6} fill="none" strokeLinecap="round" />
          </g>
          <g transform={`translate(${dx} 0)`}>
            {fret ? (
              <>
                <path d={`M198 ${hy - 30} Q 214 ${hy - 34} 234 ${hy - 46}`} {...S} strokeWidth={10} fill="none" />
                <path d={`M302 ${hy - 30} Q 286 ${hy - 34} 266 ${hy - 46}`} {...S} strokeWidth={10} fill="none" />
              </>
            ) : (
              <>
                <path d={`M${200} ${hy - 34 + brow} L ${232} ${hy - 30 + (expr === 'shout' || expr === 'disgust' ? 8 : 0)}`} {...S} strokeWidth={10} />
                <path d={`M${300} ${hy - 34 + (expr === 'confused' ? 6 : brow)} L ${268} ${hy - 30 + (expr === 'shout' || expr === 'disgust' ? 8 : 0)}`} {...S} strokeWidth={10} />
              </>
            )}
            <Eye x={215} far={T > 0} />
            <Eye x={285} far={T < 0} />
            <path d={`M${250 + T * 6} ${hy + 6} Q ${262 + T * 14} ${hy + 30} ${246 + T * 8} ${hy + 34}`} {...S} strokeWidth={6} fill="none" />
            {(expr === 'smile' || expr === 'grin' || expr === 'proud' || expr === 'wink') && [-1, 1].map((sd) => <ellipse key={sd} cx={250 + sd * 52} cy={hy + 34} rx={18} ry={9} fill="#E8735A" opacity={0.45} />)}
          </g>
          <g transform={`translate(0 0)`}>
            <Mouth />
          </g>
          {(expr === 'shock' || expr === 'shout' || hot > 0) && <path d={`M${338} ${hy - 70 + (hot > 0 ? ((t * 40) % 40) : 0)} q 10 16 0 26 q -10 -10 0 -26 Z`} fill="#8EC9F2" {...S} strokeWidth={4} opacity={Math.max(hot, expr === 'shock' || expr === 'shout' ? 1 : 0)} />}
          {hot > 0 && [0, 1].map((k) => <path key={k} d={`M${200 + k * 90} ${hy - 80 + ((t * 30 + k * 20) % 50)} q 7 11 0 18 q -7 -7 0 -18 Z`} fill="#BFE6FF" {...S} strokeWidth={3} opacity={hot} />)}
          {green > 0 && <path d={`M${190 + dx} ${hy + 22} l 22 0 M${288 + dx} ${hy + 22} l 22 0 M${196 + dx} ${hy + 36} l 18 0 M${290 + dx} ${hy + 36} l 18 0`} stroke="#4F8A2A" strokeWidth={5} strokeLinecap="round" opacity={green} />}
        </g>
        {/* arms: ink pass + fill pass (merged), then hands */}
        {twoPass(L.shapes, 'L')}
        {twoPass(R.shapes, 'R')}
        {lUp && sweat > 0 && wetBlob(sleeved ? 168 : 172, hy + 168, 0.65, sweat * (outfit === 'singlet' ? 0 : 1))}
        {lUp && outfit === 'singlet' && <path d={`M150 ${hy + 150} q 14 10 30 4 M156 ${hy + 168} q 12 8 26 2`} stroke="#2A1E14" strokeWidth={5} fill="none" strokeLinecap="round" />}
        {rUp && outfit === 'singlet' && <path d={`M350 ${hy + 150} q -14 10 -30 4`} stroke="#2A1E14" strokeWidth={5} fill="none" strokeLinecap="round" />}
        <Hand p={L.hand} ang={L.ang} side={-1} pose={hn} />
        {held(R.hand)}
        <Hand p={R.hand} ang={R.ang} side={1} pose={hn} />
        {stink > 0 &&
          [0, 1, 2].map((k) => {
            const u = (t * 0.8 + k / 3) % 1;
            return <path key={k} d={`M${150 + k * 22} ${hy + 170 - u * 170} q -20 -20 0 -40 q 20 -20 0 -40 q -20 -20 0 -40`} stroke="#7BD650" strokeWidth={10} fill="none" strokeLinecap="round" opacity={stink * (1 - u)} />;
          })}
      </g>
    </svg>
  );
};
