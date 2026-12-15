// "Mia" — our own flat-vector hijabi girl for the acne video. Fully animated: blinking, expressions,
// arms driven by 2-bone IK toward hand targets (keyframed), oily shine, pimples popping, held props,
// outfits, and an age morph (child → adult).
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {INK} from './ui3';

export type Expr = 'neutral' | 'happy' | 'shock' | 'sad' | 'pain' | 'sleepy' | 'think' | 'grin' | 'down' | 'disgust' | 'angry' | 'smug';
export type Outfit = 'casual' | 'dress' | 'towel' | 'pajama' | 'school' | 'kemeja' | 'tshirt' | 'chic';
export type Hold = 'phone' | 'spoon' | 'product' | 'spray' | 'remote' | 'wallet' | 'none';
type P = [number, number] | [number, number, number]; // optional 3rd = 1 → elbow tucked in
export type HandKey = {t: number; L?: P; R?: P};

const SKIN = '#F6C9A6';
const OUT: Record<Outfit, {hijab: string; top: string; skirt: string; trim?: string}> = {
  casual: {hijab: '#7C9CE0', top: '#F59BB0', skirt: '#2F3B66'},
  dress: {hijab: '#F2B8CE', top: '#FFD45C', skirt: '#FFD45C', trim: '#E8A93A'},
  towel: {hijab: '#FFFFFF', top: '#FFFFFF', skirt: '#FFFFFF', trim: '#8FD3F4'},
  pajama: {hijab: '#B49AE8', top: '#9DB8F2', skirt: '#9DB8F2', trim: '#fff'},
  school: {hijab: '#FFFFFF', top: '#FFFFFF', skirt: '#3C6FD8'},
  kemeja: {hijab: '#2A1E1A', top: '#8EC5FF', skirt: '#3B4256'},
  tshirt: {hijab: '#2A1E1A', top: '#F2A65A', skirt: '#5C6B8A'},
  chic: {hijab: '#F6D2DC', top: '#FFFFFF', skirt: '#E9748E', trim: '#E9748E'},
};

// preset hand targets (body space, viewBox 400×820)
export const HAND = {
  downL: [118, 545] as P,
  downR: [282, 545] as P,
  chinR: [214, 262, 1] as P,
  cheekR: [266, 205] as P,
  cheekL: [134, 205] as P,
  phoneR: [236, 360] as P,
  phoneL: [170, 400] as P,
  bellyL: [175, 470] as P,
  bellyR: [228, 470] as P,
  waveR: [345, 150] as P,
  upR: [320, 255] as P,
  mouthR: [212, 238] as P,
  tableR: [270, 430] as P,
  bagL: [100, 520] as P,
  hipL: [110, 470] as P,
  hipR: [290, 470] as P,
};

// pimple spots in face space (face centre 200,170)
export const SPOTS: P[] = [
  [158, 208],
  [242, 208],
  [200, 118],
  [186, 236],
  [146, 192],
  [254, 192],
  [218, 238],
  [172, 124],
  [230, 122],
  [140, 212],
  [260, 212],
  [200, 247],
];

const cl = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

const handAt = (keys: HandKey[] | undefined, side: 'L' | 'R', t: number): P => {
  const def = side === 'L' ? HAND.downL : HAND.downR;
  if (!keys || !keys.length) return def;
  const ks = keys.filter((k) => k[side]);
  if (!ks.length) return def;
  if (t <= ks[0].t) return ks[0][side]!;
  for (let i = 0; i < ks.length - 1; i++) {
    const a = ks[i];
    const b = ks[i + 1];
    if (t < b.t) {
      const k = ease(cl((t - a.t) / Math.min(0.35, b.t - a.t)));
      const pa = a[side]!;
      const pb = b[side]!;
      return [pa[0] + (pb[0] - pa[0]) * k, pa[1] + (pb[1] - pa[1]) * k, k > 0.5 ? pb[2] ?? 0 : pa[2] ?? 0];
    }
  }
  return ks[ks.length - 1][side]!;
};

const ik = (S: P, T: P, side: 'L' | 'R', l1 = 118, l2 = 108): [P, P] => {
  const dx = T[0] - S[0];
  const dy = T[1] - S[1];
  let d = Math.hypot(dx, dy);
  const max = l1 + l2 - 2;
  let tx = T[0];
  let ty = T[1];
  if (d > max) {
    tx = S[0] + (dx / d) * max;
    ty = S[1] + (dy / d) * max;
    d = max;
  }
  d = Math.max(d, Math.abs(l1 - l2) + 2);
  const th = Math.atan2(ty - S[1], tx - S[0]);
  const al = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const e1: P = [S[0] + l1 * Math.cos(th + al), S[1] + l1 * Math.sin(th + al)];
  const e2: P = [S[0] + l1 * Math.cos(th - al), S[1] + l1 * Math.sin(th - al)];
  const sc = (e: P) => (side === 'L' ? -e[0] : e[0]) + e[1] * 1.2;
  let E = sc(e1) > sc(e2) ? e1 : e2;
  if (T[2] === 1) E = E === e1 ? e2 : e1;
  return [E, [tx, ty]] as [P, P];
};

const Arm: React.FC<{S: P; T: P; side: 'L' | 'R'; sleeve: string}> = ({S, T, side, sleeve}) => {
  const [E, H] = ik(S, T, side);
  const pts = `${S[0]},${S[1]} ${E[0]},${E[1]} ${H[0]},${H[1]}`;
  return (
    <g>
      <polyline points={pts} fill="none" stroke={INK} strokeWidth={44} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={pts} fill="none" stroke={sleeve} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={H[0]} cy={H[1]} r={21} fill={SKIN} stroke={INK} strokeWidth={5} />
    </g>
  );
};

const HeldProp: React.FC<{kind: Hold; at: P; f: number; productUrl: string; asp: number}> = ({kind, at, f, productUrl, asp}) => {
  if (kind === 'none') return null;
  const [x, y] = at;
  if (kind === 'remote')
    return (
      <g transform={`translate(${x} ${y}) rotate(-30)`}>
        <rect x={-14} y={-70} width={28} height={90} rx={10} fill="#2B3350" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={-56} r={6} fill="#E8463A" />
        <circle cx={0} cy={0} r={21} fill={SKIN} stroke={INK} strokeWidth={5} />
      </g>
    );
  if (kind === 'wallet')
    return (
      <g transform={`translate(${x} ${y}) rotate(-8)`}>
        <rect x={-70} y={-60} width={140} height={90} rx={12} fill="#8A5A3A" stroke={INK} strokeWidth={5} />
        <path d="M-70 -30 L70 -30" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={0} r={21} fill={SKIN} stroke={INK} strokeWidth={5} />
      </g>
    );
  if (kind === 'phone')
    return (
      <g transform={`translate(${x} ${y}) rotate(-12)`}>
        <rect x={-30} y={-62} width={60} height={104} rx={12} fill="#1E2235" stroke={INK} strokeWidth={5} />
        <rect x={-23} y={-54} width={46} height={86} rx={7} fill="#8FD3F4" />
        <rect x={-18} y={-48 + ((f * 2) % 30)} width={36} height={16} rx={4} fill="#fff" opacity={0.8} />
        <rect x={-18} y={-20 + ((f * 2) % 30)} width={36} height={16} rx={4} fill="#FFD6E0" opacity={0.9} />
        <circle cx={0} cy={0} r={22} fill={SKIN} stroke={INK} strokeWidth={5} />
      </g>
    );
  if (kind === 'spoon')
    return (
      <g transform={`translate(${x} ${y}) rotate(-35)`}>
        <line x1={0} y1={30} x2={0} y2={-50} stroke="#B8C2CC" strokeWidth={10} strokeLinecap="round" />
        <ellipse cx={0} cy={-62} rx={16} ry={20} fill="#D8DEE6" stroke={INK} strokeWidth={4} />
        <ellipse cx={0} cy={-62} rx={10} ry={12} fill="#F2E6C8" />
        <circle cx={0} cy={0} r={21} fill={SKIN} stroke={INK} strokeWidth={5} />
      </g>
    );
  // product image (asp = w/h)
  const h = kind === 'spray' ? 200 : 230;
  const w = h * asp;
  return (
    <g transform={`translate(${x} ${y}) rotate(${kind === 'spray' ? -20 : 8 + Math.sin(f * 0.15) * 4})`}>
      <image href={productUrl} x={-w / 2} y={-h * 0.75} width={w} height={h} />
      <circle cx={0} cy={0} r={21} fill={SKIN} stroke={INK} strokeWidth={5} />
    </g>
  );
};

export const Girl: React.FC<{
  expr?: Expr;
  outfit?: Outfit;
  hands?: HandKey[];
  holdR?: Hold;
  bag?: boolean;
  oily?: number; // 0..1
  pimples?: {at: number; n: number; gap?: number};
  swell?: number; // 0..1 inflamed
  clearAt?: number; // pimples fade away from this second
  age?: number; // 0 child .. 1 adult
  look?: number; // pupil x offset -1..1
  talk?: boolean;
  bounce?: number; // happy bounce amount
  w?: number;
  guy?: boolean; // male variant: short hair, collar shirt, trousers
  glam?: boolean; // lashes + lipstick
  sweat?: number; // 0..1 wet armpit patches
  stink?: boolean; // green smell wiggles
  product?: string; // staticFile path of held product image
  productAsp?: number; // w/h of that image
  sprayAt?: number; // mist puffs from held spray from this second
}> = ({expr = 'neutral', outfit = 'casual', hands, holdR = 'none', bag, oily = 0, pimples, swell = 0, clearAt, age = 1, look = 0, talk, bounce = 0, w = 400, guy, glam, sweat = 0, stink, product = 'acne/produk.png', productAsp = 628 / 2043, sprayAt}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const o = OUT[outfit];
  const L = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
  const productUrl = staticFile(product);

  // age morph
  const bs = 0.62 + 0.38 * age;
  const hs = 1.12 - 0.12 * age;
  const neckY = 800 + (300 - 800) * bs;
  const bodyTf = `translate(200 800) scale(${bs}) translate(-200 -800)`;
  const headTf = `translate(0 ${neckY - 300}) translate(200 300) scale(${hs}) translate(-200 -300)`;

  // life
  const breathe = Math.sin(f * 0.12) * 3;
  const hop = bounce ? -Math.abs(Math.sin(f * 0.25)) * 24 * bounce : 0;
  const tilt = Math.sin(f * 0.07) * 2.5 + (expr === 'think' ? 7 : expr === 'down' ? 4 : 0);
  const blink = f % 96 < 4 && expr !== 'happy' && expr !== 'sleepy' && expr !== 'pain';

  const lT = handAt(hands, 'L', t);
  const rT = handAt(hands, 'R', t);

  // eyes
  const eyeR = expr === 'shock' ? [19, 23] : [15, 18];
  const pupil = expr === 'shock' ? 6 : 7.5;
  const px = look * 5 + (expr === 'down' ? 0 : 0);
  const py = expr === 'down' ? 6 : 0;
  const Eye = ({cx}: {cx: number}) => {
    if (expr === 'happy' || expr === 'grin') return <path d={`M${cx - 15} ${170} Q${cx} ${152} ${cx + 15} ${170}`} fill="none" {...L} strokeWidth={6} />;
    if (expr === 'pain') return <path d={cx < 200 ? `M${cx - 14} 156 L${cx + 12} 166 L${cx - 14} 176` : `M${cx + 14} 156 L${cx - 12} 166 L${cx + 14} 176`} fill="none" {...L} strokeWidth={6} />;
    if (blink) return <path d={`M${cx - 15} 166 L${cx + 15} 166`} {...L} strokeWidth={6} />;
    return (
      <g>
        <ellipse cx={cx} cy={166} rx={eyeR[0]} ry={eyeR[1]} fill="#fff" {...L} strokeWidth={4} />
        <circle cx={cx + px} cy={168 + py} r={pupil} fill={INK} />
        <circle cx={cx + px + 2.5} cy={165 + py} r={2.4} fill="#fff" />
        {(expr === 'disgust' || expr === 'smug') && <path d={`M${cx - 17} ${expr === 'disgust' && cx > 200 ? 166 : 160} Q${cx} 150 ${cx + 17} ${expr === 'disgust' && cx > 200 ? 166 : 160} L${cx + 17} 146 L${cx - 17} 146 Z`} fill={SKIN} stroke={INK} strokeWidth={4} />}
        {glam && [0, 1, 2].map((i) => <line key={i} x1={cx + (cx < 200 ? -10 : 10) - (cx < 200 ? i * 4 : -i * 4)} y1={150 + i * 2} x2={cx + (cx < 200 ? -18 : 18) - (cx < 200 ? i * 4 : -i * 4)} y2={142 + i * 2} stroke={INK} strokeWidth={3.5} strokeLinecap="round" />)}
        {expr === 'sleepy' && <path d={`M${cx - 17} 160 Q${cx} 150 ${cx + 17} 160 L${cx + 17} 148 L${cx - 17} 148 Z`} fill={SKIN} stroke={INK} strokeWidth={4} />}
      </g>
    );
  };
  const brow = (cx: number, side: number) => {
    let y1 = 140;
    let y2 = 140;
    if (expr === 'shock') y1 = y2 = 128;
    if (expr === 'sad' || expr === 'pain') {
      y1 = side < 0 ? 144 : 134;
      y2 = side < 0 ? 134 : 144;
    }
    if (expr === 'think') {
      y1 = y2 = side < 0 ? 140 : 132;
    }
    if (expr === 'angry' || expr === 'disgust') {
      y1 = side < 0 ? 132 : 146;
      y2 = side < 0 ? 146 : 132;
    }
    return <path d={`M${cx - 15} ${y1} Q${cx} ${Math.min(y1, y2) - 5} ${cx + 15} ${y2}`} fill="none" {...L} strokeWidth={guy ? 9 : 5.5} />;
  };
  let mouth: React.ReactNode;
  const talkK = talk ? Math.abs(Math.sin(f * 0.55)) : 0;
  if (talk) mouth = <ellipse cx={200} cy={218} rx={13} ry={4 + talkK * 10} fill="#B23A48" {...L} strokeWidth={4} />;
  else if (expr === 'happy' || expr === 'grin')
    mouth = (
      <g>
        <path d="M178 210 Q200 240 222 210 Z" fill={glam ? '#E0507A' : '#B23A48'} {...L} strokeWidth={4} />
        <path d="M184 212 L216 212 L214 219 L186 219 Z" fill="#fff" />
      </g>
    );
  else if (expr === 'shock') mouth = <ellipse cx={200} cy={222} rx={14} ry={18 + Math.sin(f * 0.3) * 2} fill="#B23A48" {...L} strokeWidth={4} />;
  else if (expr === 'sad') mouth = <path d="M184 224 Q200 210 216 224" fill="none" {...L} strokeWidth={5} />;
  else if (expr === 'pain')
    mouth = (
      <g>
        <rect x={180} y={210} width={40} height={18} rx={6} fill="#fff" {...L} strokeWidth={4} />
        <line x1={180} y1={219} x2={220} y2={219} stroke={INK} strokeWidth={3} />
      </g>
    );
  else if (expr === 'sleepy') mouth = <ellipse cx={200} cy={220} rx={9} ry={6} fill="#B23A48" {...L} strokeWidth={4} />;
  else if (expr === 'disgust')
    mouth = (
      <g>
        <path d="M180 222 Q190 212 200 220 Q210 228 222 214" fill="none" {...L} strokeWidth={5} />
        <path d="M190 196 L196 190 M210 196 L204 190" stroke={INK} strokeWidth={3} />
      </g>
    );
  else if (expr === 'angry') mouth = <path d="M182 224 Q200 206 218 224 Z" fill="#B23A48" {...L} strokeWidth={4} />;
  else if (expr === 'smug') mouth = <path d="M184 216 Q204 226 220 208" fill="none" {...L} strokeWidth={5} />;
  else if (expr === 'think') mouth = <path d="M188 218 Q198 214 212 220" fill="none" {...L} strokeWidth={5} />;
  else mouth = glam ? <path d="M184 212 Q200 228 216 212 Q200 218 184 212 Z" fill="#E0507A" {...L} strokeWidth={4} /> : <path d="M186 214 Q200 226 214 214" fill="none" {...L} strokeWidth={5} />;

  // pimples
  const clearK = clearAt !== undefined ? cl((t - clearAt) / 1.2) : 0;
  const spotEls =
    pimples &&
    SPOTS.slice(0, pimples.n).map(([x, y], i) => {
      const at = pimples.at + i * (pimples.gap ?? 0.18);
      if (t < at) return null;
      const k = cl((t - at) / 0.18);
      const s = (k < 1 ? k * 1.3 : 1) * (1 + swell * (0.6 + Math.sin(f * 0.4 + i) * 0.08)) * (1 - clearK);
      if (s <= 0.01) return null;
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          {swell > 0 && <circle r={15} fill="#FF5A5A" opacity={0.35 * swell} />}
          <circle r={7} fill="#E5484D" stroke="#A82828" strokeWidth={2} />
          <circle cx={-2} cy={-2.5} r={2.2} fill="#FFE0D0" />
        </g>
      );
    });

  return (
    <svg width={w} height={w * 2.05} viewBox="0 0 400 820" style={{overflow: 'visible'}}>
      <defs>
        <clipPath id="girlface">
          <ellipse cx={200} cy={172} rx={70} ry={82} />
        </clipPath>
      </defs>
      <g transform={`translate(0 ${hop})`}>
        <ellipse cx={200} cy={800} rx={150} ry={16} fill="rgba(0,0,0,0.15)" transform={`scale(${1 + hop / 200} 1)`} style={{transformOrigin: '200px 800px'}} />
        {/* body */}
        <g transform={bodyTf}>
          <g transform={`translate(0 ${breathe * 0.3})`}>
            {guy ? (
              <>
                <path d="M108 555 L196 555 L190 775 L122 775 Z" fill={o.skirt} {...L} />
                <path d="M204 555 L292 555 L278 775 L210 775 Z" fill={o.skirt} {...L} />
              </>
            ) : (
              <path d="M80 770 L105 555 L295 555 L320 770 Z" fill={o.skirt} {...L} />
            )}
            {outfit === 'pajama' &&
              Array.from({length: 8}, (_, i) => <circle key={i} cx={120 + (i % 4) * 50} cy={600 + Math.floor(i / 4) * 80} r={7} fill="#fff" opacity={0.8} />)}
            <ellipse cx={162} cy={785} rx={36} ry={16} fill={outfit === 'towel' ? '#8FD3F4' : '#3A2A2A'} {...L} />
            <ellipse cx={238} cy={785} rx={36} ry={16} fill={outfit === 'towel' ? '#8FD3F4' : '#3A2A2A'} {...L} />
            <path d={`M118 322 Q120 296 165 294 L235 294 Q280 296 282 322 L296 ${562 + breathe} L104 ${562 + breathe} Z`} fill={o.top} {...L} />
            {o.trim && <path d="M110 470 L290 470" stroke={o.trim} strokeWidth={16} />}
            {outfit === 'school' && <path d="M200 330 L200 540" stroke="#DDE2EA" strokeWidth={4} />}
            {guy && outfit === 'kemeja' && (
              <g>
                <path d="M200 300 L200 560" stroke={INK} strokeWidth={3} opacity={0.5} />
                {[350, 400, 450, 500].map((y) => <circle key={y} cx={206} cy={y} r={4} fill="#fff" stroke={INK} strokeWidth={2} />)}
                <rect x={228} y={360} width={40} height={44} rx={4} fill="none" stroke={INK} strokeWidth={3} opacity={0.6} />
                <path d="M104 548 L296 548" stroke="#2A2A2A" strokeWidth={14} />
              </g>
            )}
            {sweat > 0 && (
              <g opacity={sweat}>
                <ellipse cx={134} cy={378} rx={26} ry={44} fill="#3E7CC4" opacity={0.55} />
                <ellipse cx={266} cy={378} rx={26} ry={44} fill="#3E7CC4" opacity={0.55} />
                {[0, 1].map((i) => {
                  const d = ((t * 0.8 + i * 0.5) % 1);
                  return <path key={i} transform={`translate(${i ? 270 : 130} ${410 + d * 80})`} d="M0 -10 Q8 0 5 5 Q0 10 -5 5 Q-8 0 0 -10 Z" fill="#7FD0FF" stroke={INK} strokeWidth={2.5} opacity={1 - d} />;
                })}
              </g>
            )}
          </g>
        </g>
        {/* head + hijab */}
        <g transform={headTf}>
          <g transform={`rotate(${tilt} 200 300)`}>
            {guy ? (
              <g>
                <rect x={176} y={236} width={48} height={66} fill={SKIN} {...L} />
                {outfit === 'kemeja' && (
                  <g>
                    <path d="M160 292 L200 318 L184 340 Z" fill="#fff" {...L} strokeWidth={4} />
                    <path d="M240 292 L200 318 L216 340 Z" fill="#fff" {...L} strokeWidth={4} />
                  </g>
                )}
                <ellipse cx={131} cy={180} rx={14} ry={20} fill={SKIN} {...L} />
                <ellipse cx={269} cy={180} rx={14} ry={20} fill={SKIN} {...L} />
              </g>
            ) : (
              <path d="M200 52 C304 52 318 150 304 232 C300 270 334 300 346 340 L54 340 C66 300 100 270 96 232 C82 150 96 52 200 52 Z" fill={o.hijab} {...L} />
            )}
            {outfit === 'towel' && [100, 130, 160].map((y) => <path key={y} d={`M120 ${y} Q200 ${y - 30} 280 ${y}`} fill="none" stroke="#D6E6EE" strokeWidth={6} />)}
            {outfit === 'towel' && <path d="M140 70 Q200 0 260 70" fill="#FFFFFF" {...L} />}
            <ellipse cx={200} cy={172} rx={70} ry={82} fill={SKIN} {...L} />
            {guy && <path d="M128 160 C112 70 170 46 214 54 C266 48 300 92 274 160 C266 124 246 112 220 110 C230 98 226 92 214 92 C196 112 160 108 128 160 Z" fill="#2A1E1A" {...L} />}
            <g clipPath="url(#girlface)">
              <ellipse cx={152} cy={204} rx={17} ry={10} fill="#F28C9A" opacity={guy ? 0.18 : 0.45} />
              <ellipse cx={248} cy={204} rx={17} ry={10} fill="#F28C9A" opacity={guy ? 0.18 : 0.45} />
              {oily > 0 && (
                <g opacity={oily * (0.75 + 0.25 * Math.sin(f * 0.25))}>
                  <ellipse cx={200} cy={116} rx={34} ry={12} fill="#FFFBE0" />
                  <ellipse cx={200} cy={192} rx={8} ry={14} fill="#FFFBE0" />
                  <ellipse cx={156} cy={196} rx={16} ry={8} fill="#FFFBE0" transform="rotate(-20 156 196)" />
                  <ellipse cx={244} cy={196} rx={16} ry={8} fill="#FFFBE0" transform="rotate(20 244 196)" />
                  <ellipse cx={200} cy={240} rx={14} ry={6} fill="#FFFBE0" />
                </g>
              )}
              {spotEls}
            </g>
            {brow(171, -1)}
            {brow(229, 1)}
            <Eye cx={171} />
            <Eye cx={229} />
            <path d="M196 188 Q200 196 205 190" fill="none" {...L} strokeWidth={4} />
            {mouth}
            {oily > 0.3 &&
              [0, 1].map((i) => {
                const d = ((t * 0.7 + i * 0.5) % 1);
                return <path key={i} transform={`translate(${168 + i * 66} ${120 + d * 90})`} d="M0 -12 Q9 0 6 6 Q0 12 -6 6 Q-9 0 0 -12 Z" fill="#FFD86A" stroke={INK} strokeWidth={3} opacity={(1 - d) * oily} />;
              })}
            {expr === 'shock' && <path d="M300 120 Q312 140 300 150 Q288 140 300 120 Z" fill="#7FD0FF" stroke={INK} strokeWidth={3} />}
            {!guy && <circle cx={200} cy={266} r={7} fill="#FFD45C" stroke={INK} strokeWidth={3} />}
          </g>
        </g>
        {/* arms (over everything) */}
        <g transform={bodyTf}>
          {bag && (
            <g transform={`translate(${lT[0]} ${lT[1]}) rotate(${Math.sin(f * 0.1) * 5})`}>
              <path d="M-30 0 Q0 -50 30 0" fill="none" stroke={INK} strokeWidth={7} />
              <rect x={-55} y={0} width={110} height={85} rx={16} fill="#E85A7A" {...L} />
              <rect x={-12} y={20} width={24} height={12} rx={4} fill="#FFD45C" stroke={INK} strokeWidth={3} />
            </g>
          )}
          {stink &&
            [0, 1, 2, 3].map((i) => {
              const d = ((t * 0.6 + i / 4) % 1);
              const x0 = i % 2 ? 300 : 100;
              return <path key={`st${i}`} d={`M${x0} ${380 - d * 220} q14 -18 0 -36 q-14 -18 0 -36 q14 -18 0 -36`} fill="none" stroke="#7BC043" strokeWidth={9} strokeLinecap="round" opacity={(1 - d) * 0.9} transform={`translate(${(i % 2 ? 1 : -1) * d * 40} 0)`} />;
            })}
          <Arm S={[140, 330]} T={lT} side="L" sleeve={o.top} />
          <Arm S={[260, 330]} T={rT} side="R" sleeve={o.top} />
          {sweat > 0 && rT[1] < 330 && <ellipse cx={262} cy={352} rx={22} ry={30} fill="#3E7CC4" opacity={0.6 * sweat} />}
          {sweat > 0 && lT[1] < 330 && <ellipse cx={138} cy={352} rx={22} ry={30} fill="#3E7CC4" opacity={0.6 * sweat} />}
          <HeldProp kind={holdR} at={ik([260, 330], rT, 'R')[1]} f={f} productUrl={productUrl} asp={productAsp} />
          {sprayAt !== undefined && t >= sprayAt && holdR === 'spray' &&
            (() => {
              const H = ik([260, 330], rT, 'R')[1];
              return Array.from({length: 7}, (_, i) => {
                const d = ((t - sprayAt) * 2.2 + i / 7) % 1;
                return <circle key={i} cx={H[0] - 30 - d * 90} cy={H[1] - 150 + d * 40 + Math.sin(i * 2) * 14} r={10 + d * 26} fill="#fff" opacity={(1 - d) * 0.75} />;
              });
            })()}
        </g>
      </g>
    </svg>
  );
};
