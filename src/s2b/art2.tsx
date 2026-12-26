// art2 — Style 2 (new): soft warm illustrated explainer art drawn in SVG.
// Mouth close-ups (lips + teeth), full tooth cross-section (enamel / dentin / pulp / gums / bone),
// "enamel stage" (white fibrous rods over yellow dentin) with 3D-looking particles, warm blurred
// photo-like backdrops (window, kopitiam, wooden table). All sizes in a 1080×1920 viewBox.
import React from 'react';

export const rr = (i: number) => {
  const x = Math.sin(i * 51.3 + 7.1) * 43758.5453;
  return x - Math.floor(x);
};
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ss = (a: number, b: number, x: number) => {
  const k = clamp01((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};
const mix = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * clamp01(k)).toString(16).padStart(2, '0')).join('');
};

export const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, ...style}}>
    {children}
  </svg>
);

/* glossy 3D-looking sphere (particle) */
export const Ball: React.FC<{x: number; y: number; r: number; c: string; o?: number; id: string}> = ({x, y, r, c, o = 1, id}) => (
  <g opacity={o}>
    <defs>
      <radialGradient id={id} cx="0.35" cy="0.3" r="0.75">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
        <stop offset="0.18" stopColor={mix(c, '#FFFFFF', 0.35)} />
        <stop offset="0.7" stopColor={c} />
        <stop offset="1" stopColor={mix(c, '#000000', 0.45)} />
      </radialGradient>
    </defs>
    <ellipse cx={x + r * 0.15} cy={y + r * 0.9} rx={r * 0.8} ry={r * 0.22} fill="#000" opacity={0.18} />
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </g>
);
/* small ball without defs (shares a gradient id defined once) */
export const BallDefs: React.FC<{id: string; c: string}> = ({id, c}) => (
  <radialGradient id={id} cx="0.35" cy="0.3" r="0.75">
    <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
    <stop offset="0.2" stopColor={mix(c, '#FFFFFF', 0.35)} />
    <stop offset="0.72" stopColor={c} />
    <stop offset="1" stopColor={mix(c, '#000000', 0.45)} />
  </radialGradient>
);

/* soft bokeh circles */
export const Bokeh: React.FC<{t: number; n?: number; seed?: number; cols?: string[]; o?: number; y0?: number; y1?: number; big?: number}> = ({t, n = 18, seed = 0, cols = ['#FFE2B0', '#FFFFFF', '#FFC98A'], o = 0.5, y0 = 0, y1 = 1920, big = 1}) => (
  <g style={{filter: 'blur(6px)'}}>
    {Array.from({length: n}, (_, i) => {
      const k = i + seed * 100;
      const r = (30 + rr(k + 3) * 90) * big;
      return <circle key={i} cx={rr(k + 1) * 1080 + Math.sin(t * 0.3 + k) * 12} cy={y0 + rr(k + 2) * (y1 - y0)} r={r} fill={cols[i % cols.length]} opacity={o * (0.35 + rr(k + 4) * 0.65)} />;
    })}
  </g>
);

/* ================= BACKDROPS (painted, blurred "photo" look) ================= */
export const WindowBg: React.FC<{t: number; morning?: boolean}> = ({t, morning}) => (
  <g>
    <defs>
      <linearGradient id="wb-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6B4A33" />
        <stop offset="1" stopColor="#3A2618" />
      </linearGradient>
      <linearGradient id="wb-glass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={morning ? '#FFF6DC' : '#FFF0C8'} />
        <stop offset="0.6" stopColor="#E9F2D2" />
        <stop offset="1" stopColor="#B9D79A" />
      </linearGradient>
      <linearGradient id="wb-sill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#C88B55" />
        <stop offset="1" stopColor="#6E4527" />
      </linearGradient>
    </defs>
    <g style={{filter: 'blur(9px)'}}>
      <rect width={1080} height={1920} fill="url(#wb-wall)" />
      {/* window panes */}
      <rect x={60} y={120} width={960} height={1080} fill="url(#wb-glass)" />
      {/* garden outside */}
      {Array.from({length: 14}, (_, i) => (
        <ellipse key={i} cx={80 + rr(i + 11) * 920} cy={820 + rr(i + 12) * 360} rx={90 + rr(i + 13) * 120} ry={70 + rr(i + 14) * 90} fill={['#7FB060', '#9BC774', '#5F9447'][i % 3]} opacity={0.75} />
      ))}
      <rect x={60} y={120} width={960} height={26} fill="#4A2E1C" />
      <rect x={60} y={640} width={960} height={22} fill="#4A2E1C" />
      <rect x={530} y={120} width={22} height={1080} fill="#4A2E1C" />
      <rect x={60} y={120} width={22} height={1080} fill="#4A2E1C" />
      <rect x={998} y={120} width={22} height={1080} fill="#4A2E1C" />
      {/* plant leaves left */}
      {Array.from({length: 10}, (_, i) => (
        <ellipse key={`l${i}`} cx={40 + rr(i + 31) * 260} cy={700 + rr(i + 32) * 520} rx={60} ry={24} transform={`rotate(${-50 + rr(i + 33) * 100} ${40 + rr(i + 31) * 260} ${700 + rr(i + 32) * 520})`} fill={i % 2 ? '#4E8A3A' : '#79B653'} />
      ))}
      {/* sill */}
      <rect x={0} y={1200} width={1080} height={720} fill="url(#wb-sill)" />
    </g>
    {/* sun beams */}
    <g style={{mixBlendMode: 'screen'}} opacity={0.5}>
      <polygon points="700,0 1080,0 1080,500 380,1600 200,1600" fill="#FFE7B0" opacity={0.25} style={{filter: 'blur(30px)'}} />
    </g>
    <Bokeh t={t} n={16} seed={2} o={0.45} y0={200} y1={1300} />
  </g>
);

export const KopitiamBg: React.FC<{t: number}> = ({t}) => (
  <g>
    <g style={{filter: 'blur(10px)'}}>
      <rect width={1080} height={1920} fill="#3B2A22" />
      <rect y={0} width={1080} height={900} fill="#6A5446" />
      {/* marble table */}
      <ellipse cx={540} cy={1500} rx={900} ry={520} fill="#E9E4DC" />
      <ellipse cx={540} cy={1480} rx={880} ry={500} fill="#F4F1EB" />
      {/* red plastic chairs, shop front */}
      <rect x={60} y={500} width={220} height={300} rx={30} fill="#C9302C" />
      <rect x={820} y={480} width={200} height={320} rx={30} fill="#C9302C" />
      <rect x={340} y={200} width={420} height={360} fill="#8C7A68" />
    </g>
    <Bokeh t={t} n={14} seed={5} cols={['#FFE7C4', '#FFFFFF', '#FFD08A']} o={0.4} y0={100} y1={900} />
  </g>
);

export const TableBg: React.FC<{t: number}> = ({t}) => (
  <g>
    <defs>
      <linearGradient id="tb-wood" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#6A4026" />
        <stop offset="0.5" stopColor="#8A5733" />
        <stop offset="1" stopColor="#5C371F" />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#tb-wood)" />
    {Array.from({length: 7}, (_, i) => (
      <rect key={i} x={i * 160 - 4} y={0} width={6} height={1920} fill="#3B2313" opacity={0.6} />
    ))}
    {Array.from({length: 60}, (_, i) => (
      <path key={`g${i}`} d={`M ${rr(i + 1) * 1080} 0 q ${(rr(i + 2) - 0.5) * 40} 960 ${(rr(i + 3) - 0.5) * 30} 1920`} stroke="#2E1A0D" strokeWidth={1 + rr(i + 4) * 2} opacity={0.18} fill="none" />
    ))}
    <rect width={1080} height={1920} fill="url(#vign)" />
    <Bokeh t={t} n={8} seed={7} o={0.2} />
  </g>
);

/* warm dark blurred background used behind cross-sections and the enamel stage */
export const WarmDarkBg: React.FC<{t: number; tint?: string}> = ({t, tint = '#4A1F1A'}) => (
  <g>
    <defs>
      <radialGradient id="wd" cx="0.5" cy="0.25" r="0.9">
        <stop offset="0" stopColor={mix(tint, '#FFFFFF', 0.18)} />
        <stop offset="1" stopColor={mix(tint, '#000000', 0.7)} />
      </radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#wd)" />
    <Bokeh t={t} n={14} seed={9} cols={['#FFB27A', '#FFE0B8', '#E86A5A']} o={0.35} y0={0} y1={900} />
  </g>
);

/* ================= MOUTH CLOSE-UP ================= */
export type MouthProps = {
  t: number;
  who: 'farah' | 'aiman';
  yellow?: number; // 0 white … 1 very yellow
  open?: number; // 0 smile … 1 shocked open
  brush?: number; // 0 none … 1 brushing
  plaque?: number;
  zoom?: number; // 1 default
  talk?: number; // 0…1 mouth movement while speaking
  cx?: number;
  cy?: number;
};
/* teeth: [x centre of one side, width, height, kind] — central, lateral, canine, premolars */
const UP_T: [number, number, number, string][] = [
  [50, 104, 178, 'i'],
  [143, 88, 158, 'i'],
  [222, 78, 162, 'c'],
  [290, 66, 132, 'p'],
  [344, 56, 118, 'p'],
];
const LO_T: [number, number, number][] = [
  [30, 64, 120],
  [88, 62, 118],
  [145, 60, 122],
  [200, 58, 112],
  [252, 56, 104],
  [302, 54, 96],
];
/* one tooth outline: gum line y0 → biting edge y1; upper teeth taper slightly to the edge */
const toothPath = (x: number, w: number, y0: number, y1: number, upper: boolean, canine: boolean) => {
  const hw = w / 2 - 2;
  const d = upper ? 1 : -1;
  const r = Math.min(hw * 0.55, Math.abs(y1 - y0) * 0.25);
  const tip = canine ? `Q ${x - hw * 0.55} ${y1} ${x} ${y1 + d * 14} Q ${x + hw * 0.55} ${y1} ${x + hw * 0.92} ${y1 - d * r}` : `Q ${x - hw * 0.9} ${y1} ${x - hw * 0.5} ${y1} Q ${x} ${y1 + d * 3} ${x + hw * 0.5} ${y1} Q ${x + hw * 0.9} ${y1} ${x + hw * 0.92} ${y1 - d * r}`;
  return `M ${x - hw * 0.86} ${y0} C ${x - hw * 1.02} ${y0 + (y1 - y0) * 0.4} ${x - hw * 0.98} ${y1 - d * r * 1.4} ${x - hw * 0.92} ${y1 - d * r} ${tip} C ${x + hw * 0.98} ${y1 - d * r * 1.4} ${x + hw * 1.02} ${y0 + (y1 - y0) * 0.4} ${x + hw * 0.86} ${y0} Z`;
};
const SKIN = {farah: ['#F3C9AE', '#D69C7E', '#B9785C'], aiman: ['#D9A07E', '#B67A58', '#8E5A3E']};
const LIP = {farah: ['#E0738A', '#B8435F', '#8E2C45'], aiman: ['#C98478', '#A35E55', '#7A3F3A']};
export const Mouth: React.FC<MouthProps> = ({t, who, yellow = 0.5, open: open0 = 0, brush = 0, plaque = 0, zoom = 1, cx = 540, cy = 1000, talk = 0}) => {
  const open = Math.min(1, open0 + talk * (0.12 + 0.22 * Math.abs(Math.sin(t * 17)) * Math.abs(Math.sin(t * 5.3 + 1))));
  const sk = SKIN[who],
    lp = LIP[who];
  const W = 360; // half width of the mouth opening
  const top = -70 - open * 90; // upper lip inner edge
  const bot = 120 + open * 170; // lower lip inner edge
  const tooth = mix('#FFFBF2', '#E2B94E', yellow * 0.8);
  const tooth2 = mix('#F2EAD8', '#B98A2A', yellow * 0.85);
  // mouth opening path (smile: corners lifted)
  const cl = -20 - (1 - open) * 30;
  const opening = `M ${-W} ${cl} C ${-W * 0.6} ${top} ${W * 0.6} ${top} ${W} ${cl} C ${W * 0.7} ${bot} ${-W * 0.7} ${bot} ${-W} ${cl} Z`;
  const upperLip = `M ${-W - 30} ${cl} C ${-W * 0.7} ${top - 30} ${-W * 0.25} ${top - 90} ${-70} ${top - 82} Q 0 ${top - 62} 70 ${top - 82} C ${W * 0.25} ${top - 90} ${W * 0.7} ${top - 40} ${W + 30} ${cl} C ${W * 0.6} ${top} ${-W * 0.6} ${top} ${-W - 30} ${cl} Z`;
  const lowerLip = `M ${-W - 30} ${cl} C ${-W * 0.7} ${bot} ${W * 0.7} ${bot} ${W + 30} ${cl} C ${W * 0.75} ${bot + 95} ${-W * 0.75} ${bot + 95} ${-W - 30} ${cl} Z`;
  const bx = Math.sin(t * 16) * 60 * brush;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${zoom})`}>
      <defs>
        <radialGradient id={`sk-${who}`} cx="0.5" cy="0.45" r="0.75">
          <stop offset="0" stopColor={sk[0]} />
          <stop offset="0.6" stopColor={sk[1]} />
          <stop offset="1" stopColor={sk[2]} />
        </radialGradient>
        <linearGradient id={`lu-${who}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lp[1]} />
          <stop offset="1" stopColor={lp[2]} />
        </linearGradient>
        <linearGradient id={`ll-${who}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lp[2]} />
          <stop offset="0.35" stopColor={lp[0]} />
          <stop offset="1" stopColor={lp[1]} />
        </linearGradient>
        <linearGradient id={`tu-${who}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tooth2} />
          <stop offset="0.5" stopColor={tooth} />
          <stop offset="1" stopColor={mix(tooth, '#FFFFFF', 0.4)} />
        </linearGradient>
        <linearGradient id={`tl-${who}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={tooth2} />
          <stop offset="0.55" stopColor={tooth} />
          <stop offset="1" stopColor={mix(tooth, '#FFFFFF', 0.3)} />
        </linearGradient>
        <linearGradient id={`ts-${who}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6A4A20" stopOpacity="0.35" />
          <stop offset="0.22" stopColor="#6A4A20" stopOpacity="0" />
          <stop offset="0.78" stopColor="#6A4A20" stopOpacity="0" />
          <stop offset="1" stopColor="#6A4A20" stopOpacity="0.4" />
        </linearGradient>
        <clipPath id={`op-${who}`}>
          <path d={opening} />
        </clipPath>
      </defs>
      {/* face */}
      <rect x={-1400} y={-2200} width={2800} height={4400} fill={`url(#sk-${who})`} />
      {/* nose base + philtrum */}
      <ellipse cx={0} cy={-620} rx={260} ry={120} fill={sk[0]} opacity={0.6} style={{filter: 'blur(20px)'}} />
      <ellipse cx={-95} cy={-560} rx={55} ry={24} fill={sk[2]} opacity={0.55} style={{filter: 'blur(14px)'}} />
      <ellipse cx={95} cy={-560} rx={55} ry={24} fill={sk[2]} opacity={0.55} style={{filter: 'blur(14px)'}} />
      {/* cheeks */}
      <ellipse cx={-560} cy={-60} rx={260} ry={380} fill={sk[2]} opacity={0.35} style={{filter: 'blur(50px)'}} />
      <ellipse cx={560} cy={-60} rx={260} ry={380} fill={sk[2]} opacity={0.35} style={{filter: 'blur(50px)'}} />
      <path d={`M -40 -500 Q -50 ${top - 160} -70 ${top - 120} M 40 -500 Q 50 ${top - 160} 70 ${top - 120}`} stroke={sk[2]} strokeWidth={26} opacity={0.35} fill="none" style={{filter: 'blur(10px)'}} />
      {/* chin shadow */}
      <ellipse cx={0} cy={bot + 330} rx={300} ry={90} fill={sk[2]} opacity={0.35} style={{filter: 'blur(30px)'}} />
      {who === 'aiman' && (
        <g opacity={0.55}>
          {Array.from({length: 420}, (_, i) => {
            const a = rr(i + 1) * Math.PI * 2,
              d = 380 + rr(i + 2) * 420;
            const x = Math.cos(a) * d * 1.2,
              y = Math.sin(a) * d * 0.9 + 60;
            if (y < top - 220 && Math.abs(x) < 300) return null;
            return <circle key={i} cx={x} cy={y} r={2.2} fill="#3A2418" />;
          })}
          {/* moustache shadow */}
          <path d={`M ${-W} ${top - 150} Q 0 ${top - 260} ${W} ${top - 150} Q 0 ${top - 190} ${-W} ${top - 150} Z`} fill="#2A1A12" opacity={0.85} style={{filter: 'blur(3px)'}} />
        </g>
      )}
      {/* inside */}
      <path d={opening} fill="#3B0D12" />
      <g clipPath={`url(#op-${who})`}>
        <ellipse cx={0} cy={bot - 30} rx={W * 0.8} ry={110 * (0.3 + open)} fill="#B4485C" />
        {/* lower gum + lower teeth (behind the upper row) */}
        <rect x={-W} y={bot - 60} width={W * 2} height={200} fill="#C25A6B" />
        <rect x={-W * 0.92} y={bot - 150} width={W * 1.84} height={130} rx={40} fill={mix(tooth2, '#5A3A10', 0.25)} />
        {LO_T.map(([xc, w, h], n) => {
          const y1 = bot - 18 + Math.abs(xc) * 0.12; // gum line
          const y0 = y1 - h; // incisal edge
          return [1, -1].map((sg) => {
            const x = sg * xc;
            return <path key={`l${n}${sg}`} d={toothPath(x, w, y1 + 40, y0, false, false)} fill={`url(#tl-${who})`} stroke={mix(tooth2, '#5A3A10', 0.45)} strokeWidth={2.5} />;
          });
        })}
        {/* upper gum with scallops */}
        <rect x={-W} y={top - 90} width={W * 2} height={70} fill="#D9707E" />
        <path d={`M ${-W * 0.95} ${top - 30} L ${W * 0.95} ${top - 30} L ${W * 0.85} ${top + 120} Q 0 ${top + 175} ${-W * 0.85} ${top + 120} Z`} fill={mix(tooth2, '#5A3A10', 0.25)} />
        {UP_T.map(([xc, w, h, kind], n) => {
          const y0 = top - 30; // gum line (under the lip)
          const y1 = top + h - Math.pow(Math.abs(xc) / 100, 2) * 9; // incisal edge, follows the smile curve
          return [1, -1].map((sg) => {
            const x = sg * xc;
            const key = `u${n}${sg}`;
            return (
              <g key={key}>
                <path d={toothPath(x, w, y0, y1, true, kind === 'c')} fill={`url(#tu-${who})`} stroke={mix(tooth2, '#5A3A10', 0.45)} strokeWidth={2.5} />
                {/* side shading + highlight for a rounded look */}
                <path d={toothPath(x, w, y0, y1, true, kind === 'c')} fill={`url(#ts-${who})`} />
                <path d={`M ${x - w * 0.18} ${y0 + 30} Q ${x - w * 0.22} ${(y0 + y1) / 2} ${x - w * 0.12} ${y1 - 22}`} stroke="#FFFFFF" strokeWidth={w * 0.12} strokeLinecap="round" opacity={0.4} fill="none" />
                {plaque > 0 && (
                  <g opacity={plaque}>
                    <path d={`M ${x - w / 2 + 3} ${top + 4} Q ${x} ${top + 30 + rr(n * 3 + sg + 9) * 16} ${x + w / 2 - 3} ${top + 4} L ${x + w / 2 - 3} ${top - 20} L ${x - w / 2 + 3} ${top - 20} Z`} fill="#E6D48A" opacity={0.92} />
                    <circle cx={x - w / 2 + 8} cy={top + 26 + rr(n + sg + 3) * 40} r={10} fill="#DCC774" />
                  </g>
                )}
              </g>
            );
          });
        })}
        {/* gum scallops between upper teeth */}
        {UP_T.map(([xc, w], n) =>
          [1, -1].map((sg) => <path key={`gs${n}${sg}`} d={`M ${sg * xc - w / 2} ${top - 30} Q ${sg * xc} ${top + 6} ${sg * xc + w / 2} ${top - 30} Z`} fill="#D9707E" />),
        )}
        {/* inner shadow */}
        <path d={opening} fill="none" stroke="#2A0508" strokeWidth={40} opacity={0.55} style={{filter: 'blur(10px)'}} />
        {/* toothbrush */}
        {brush > 0 && (
          <g transform={`translate(${-60 + bx} ${top + 70})`}>
            {Array.from({length: 12}, (_, k) => (
              <rect key={k} x={-160 + k * 26} y={0} width={18} height={70} rx={6} fill={k % 3 === 0 ? '#3EC1B0' : '#F2F7F7'} />
            ))}
            {Array.from({length: 26}, (_, k) => (
              <circle key={`f${k}`} cx={-200 + rr(k + 50) * 420} cy={-10 + rr(k + 51) * 110} r={8 + rr(k + 52) * 18} fill="#FFFFFF" opacity={0.85} />
            ))}
          </g>
        )}
      </g>
      {/* lips */}
      <path d={upperLip} fill={`url(#lu-${who})`} />
      <path d={lowerLip} fill={`url(#ll-${who})`} />
      <ellipse cx={-20} cy={bot + 55} rx={140} ry={20} fill="#FFFFFF" opacity={0.35} style={{filter: 'blur(8px)'}} />
      <ellipse cx={-60} cy={top - 70} rx={70} ry={10} fill="#FFFFFF" opacity={0.25} style={{filter: 'blur(6px)'}} />
      {/* toothbrush head + handle in front */}
      {brush > 0 && (
        <g transform={`translate(${-60 + bx} ${top + 40})`}>
          <rect x={-190} y={-62} width={330} height={96} rx={48} fill="#F7F9F9" stroke="#C9D2D2" strokeWidth={3} />
          <rect x={-150} y={-40} width={190} height={50} rx={25} fill="#3EC1B0" />
          {[0, 1, 2].map((k) => (
            <circle key={k} cx={-110 + k * 40} cy={-15} r={7} fill="#B8F0E8" />
          ))}
          <rect x={130} y={-28} width={900} height={40} rx={20} fill="#3EC1B0" />
          <rect x={130} y={-28} width={900} height={12} rx={6} fill="#FFFFFF" opacity={0.35} />
        </g>
      )}
    </g>
  );
};

/* ================= TOOTH CROSS-SECTION ================= */
export type SectionProps = {t: number; glow?: number; cavity?: number; plaque?: number; molar?: boolean; split?: number};
export const ToothSection: React.FC<SectionProps> = ({t, glow = 0, cavity = 0, plaque = 0, molar = false, split = 0}) => {
  // tooth outline (crown + root), centred at x 540
  const crown = molar
    ? 'M 300 520 C 300 330 380 250 440 300 C 480 250 600 250 640 300 C 700 250 780 330 780 520 C 790 700 760 860 740 980 L 700 1500 C 690 1640 640 1660 610 1560 L 560 1180 L 520 1180 L 470 1560 C 440 1660 390 1640 380 1500 L 340 980 C 320 860 290 700 300 520 Z'
    : 'M 340 560 C 330 330 430 230 540 230 C 650 230 750 330 740 560 C 735 740 720 860 700 960 C 680 1180 640 1480 600 1660 C 580 1740 500 1740 480 1660 C 440 1480 400 1180 380 960 C 360 860 345 740 340 560 Z';
  const dentin = molar
    ? 'M 345 540 C 345 380 400 320 445 350 C 480 310 600 310 635 350 C 680 320 735 380 735 540 C 740 700 715 840 700 960 L 665 1470 C 655 1570 630 1580 615 1520 L 570 1150 L 510 1150 L 465 1520 C 450 1580 425 1570 415 1470 L 380 960 C 365 840 340 700 345 540 Z'
    : 'M 385 570 C 380 380 460 285 540 285 C 620 285 700 380 695 570 C 690 740 676 860 660 960 C 642 1170 610 1460 578 1630 C 565 1690 515 1690 502 1630 C 470 1460 438 1170 420 960 C 404 860 390 740 385 570 Z';
  const pulp = molar
    ? 'M 440 600 C 440 520 470 480 500 520 C 520 490 560 490 580 520 C 610 480 640 520 640 600 C 640 760 620 900 600 980 L 590 1440 C 585 1480 575 1480 572 1440 L 556 1080 L 524 1080 L 508 1440 C 505 1480 495 1480 490 1440 L 480 980 C 460 900 440 760 440 600 Z'
    : 'M 492 640 C 488 520 505 470 520 520 L 540 580 L 560 520 C 575 470 592 520 588 640 C 584 800 576 960 566 1120 C 558 1300 552 1500 545 1630 C 543 1660 537 1660 535 1630 C 528 1500 522 1300 514 1120 C 504 960 496 800 492 640 Z';
  const dentinCol = mix('#F2D27A', '#FFE35A', glow * 0.6);
  return (
    <g>
      <defs>
        <radialGradient id="dent" cx="0.5" cy="0.35" r="0.7">
          <stop offset="0" stopColor={mix(dentinCol, '#FFFFFF', 0.35)} />
          <stop offset="0.7" stopColor={dentinCol} />
          <stop offset="1" stopColor={mix(dentinCol, '#B07A20', 0.5)} />
        </radialGradient>
        <linearGradient id="enam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#E9E6DE" />
          <stop offset="0.3" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#D8D3C8" />
        </linearGradient>
        <linearGradient id="pulp" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#B32538" />
          <stop offset="0.5" stopColor="#E0475A" />
          <stop offset="1" stopColor="#A01F30" />
        </linearGradient>
        <linearGradient id="gum" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F2A2A8" />
          <stop offset="1" stopColor="#D96B78" />
        </linearGradient>
        <pattern id="bone" width="120" height="120" patternUnits="userSpaceOnUse">
          <rect width="120" height="120" fill="#EEDFC2" />
          <ellipse cx="30" cy="34" rx="16" ry="11" fill="#6B2E1A" />
          <ellipse cx="86" cy="22" rx="9" ry="7" fill="#7A3A22" />
          <ellipse cx="72" cy="80" rx="18" ry="12" fill="#5E2716" />
          <ellipse cx="18" cy="96" rx="8" ry="6" fill="#7A3A22" />
          <ellipse cx="104" cy="104" rx="10" ry="8" fill="#6B2E1A" />
          <circle cx="50" cy="62" r="5" fill="#8A4A2C" />
        </pattern>
        <clipPath id="dentClip">
          <path d={dentin} />
        </clipPath>
      </defs>
      {/* bone + gums */}
      <rect x={0} y={1080} width={1080} height={840} fill="url(#bone)" />
      <rect x={0} y={1080} width={1080} height={840} fill="#000" opacity={0.08} />
      <path d="M 0 760 C 120 730 220 800 265 900 L 290 1150 L 0 1150 Z" fill="url(#gum)" />
      <path d="M 1080 760 C 960 730 860 800 815 900 L 790 1150 L 1080 1150 Z" fill="url(#gum)" />
      {/* gum vessels */}
      {Array.from({length: 18}, (_, i) => {
        const left = i % 2 === 0;
        const x0 = left ? 30 + rr(i) * 200 : 1050 - rr(i) * 200;
        return <path key={i} d={`M ${x0} ${1100} q ${(rr(i + 1) - 0.5) * 60} -120 ${(rr(i + 2) - 0.5) * 80} -260`} stroke="#B3283A" strokeWidth={3} opacity={0.6} fill="none" />;
      })}
      <g transform={`translate(${540 - split * 60} 0) scale(${molar ? 1.08 : 1.5} 1.05) translate(-540 0)`}>
        {/* tooth */}
        <path d={crown} fill="url(#enam)" stroke="#BDB6A8" strokeWidth={3} />
        <path d={dentin} fill="url(#dent)" />
        {/* dentin tubules */}
        <g clipPath="url(#dentClip)" opacity={0.25}>
          {Array.from({length: 40}, (_, i) => (
            <path key={i} d={`M ${540 + (i - 20) * 12} 300 q ${(i - 20) * 4} 600 ${(i - 20) * 2} 1400`} stroke="#B9862A" strokeWidth={2} fill="none" />
          ))}
        </g>
        <path d={pulp} fill="url(#pulp)" />
        {/* nerves */}
        {Array.from({length: 7}, (_, i) => (
          <path key={i} d={`M ${540 + (i - 3) * 4} 1600 C ${540 + (i - 3) * 10} 1200 ${540 + (i - 3) * 22} 900 ${540 + (i - 3) * 30} ${700 + rr(i) * 80}`} stroke={i % 2 ? '#FFD34A' : '#6EA8FF'} strokeWidth={2.5} opacity={0.75} fill="none" />
        ))}
        {/* enamel highlight */}
        <path d="M 380 520 C 380 360 450 270 540 262" stroke="#FFFFFF" strokeWidth={14} opacity={0.6} fill="none" style={{filter: 'blur(4px)'}} />
        {plaque > 0 && (
          <g opacity={plaque}>
            <path d="M 345 720 C 330 820 350 900 380 960 L 395 900 C 375 840 365 780 372 720 Z" fill="#E8D88A" opacity={0.9} />
            <path d="M 735 720 C 750 820 730 900 700 960 L 685 900 C 705 840 715 780 708 720 Z" fill="#E8D88A" opacity={0.9} />
            {Array.from({length: 16}, (_, i) => (
              <circle key={i} cx={(i % 2 ? 360 : 720) + (rr(i) - 0.5) * 30} cy={740 + rr(i + 1) * 220} r={8 + rr(i + 2) * 10} fill="#D9C46A" />
            ))}
          </g>
        )}
        {cavity > 0 && (
          <g opacity={cavity}>
            <path d="M 470 236 C 490 300 470 380 520 440 C 560 480 600 400 610 330 C 620 280 600 240 580 232 Z" fill="#3A1A0C" />
            <path d="M 490 250 C 505 300 495 360 525 410 C 555 440 585 380 592 320" fill="#6B3A1C" opacity={0.8} />
            {Array.from({length: 10}, (_, i) => (
              <circle key={i} cx={500 + rr(i + 7) * 100} cy={260 + rr(i + 8) * 160} r={4 + rr(i + 9) * 8} fill="#8A4A22" />
            ))}
          </g>
        )}
      </g>
      {/* dentin glow rising */}
      {glow > 0 && (
        <g style={{mixBlendMode: 'screen'}}>
          <ellipse cx={540} cy={520} rx={260} ry={360} fill="#FFE04A" opacity={0.35 * glow} style={{filter: 'blur(40px)'}} />
          {Array.from({length: 9}, (_, i) => {
            const u = (t * 0.6 + rr(i + 20)) % 1;
            return <rect key={i} x={430 + i * 26} y={560 - u * 520} width={6} height={160} rx={3} fill="#FFF3A0" opacity={glow * 0.8 * Math.sin(u * Math.PI)} style={{filter: 'blur(3px)'}} />;
          })}
        </g>
      )}
    </g>
  );
};

/* ================= ENAMEL STAGE (white rods over yellow dentin) ================= */
export type StageProps = {
  t: number;
  erode?: number; // 0 healthy … 1 dissolved/jagged tops
  tea?: number; // brown film in the gaps
  shine?: number; // clean sparkle
  glowLine?: number; // cyan strengthening line along the top
  purpleLayer?: number;
  stickyLayer?: number; // yellow-white plaque layer
};
export const STAGE_TOP = 1240; // y of rod tops
export const Stage: React.FC<StageProps> = ({t, erode = 0, tea = 0, shine = 0, glowLine = 0, purpleLayer = 0, stickyLayer = 0}) => {
  const N = 14;
  const w = 1080 / N;
  return (
    <g>
      <defs>
        <linearGradient id="rod" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#D9D4CA" />
          <stop offset="0.35" stopColor="#FFFFFF" />
          <stop offset="0.75" stopColor="#F1EDE4" />
          <stop offset="1" stopColor="#C9C2B4" />
        </linearGradient>
        <linearGradient id="rodV" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="0.6" stopColor="#000" stopOpacity="0.05" />
          <stop offset="1" stopColor="#5A4020" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id="dentS" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F2C86A" />
          <stop offset="1" stopColor="#C98A30" />
        </linearGradient>
      </defs>
      {/* dentin */}
      <rect x={0} y={1640} width={1080} height={280} fill="url(#dentS)" />
      {Array.from({length: 70}, (_, i) => (
        <path key={i} d={`M ${rr(i + 3) * 1080} 1650 q ${(rr(i + 4) - 0.5) * 30} 130 ${(rr(i + 5) - 0.5) * 20} 270`} stroke="#9A6420" strokeWidth={2} opacity={0.35} fill="none" />
      ))}
      {/* scalloped dentin-enamel junction */}
      <path d={`M 0 1650 ${Array.from({length: 13}, (_, i) => `Q ${i * 90 + 45} ${1610} ${(i + 1) * 90} 1650`).join(' ')} L 1080 1680 L 0 1680 Z`} fill="#E9B85A" />
      {/* back row (blurred, darker) */}
      <g style={{filter: 'blur(3px)'}} opacity={0.75}>
        {Array.from({length: N + 2}, (_, i) => {
          const x = i * w - w;
          const top = STAGE_TOP - 70 + (rr(i + 240) - 0.5) * 30 + erode * (20 + rr(i + 241) * 90);
          return <rect key={i} x={x + 6} y={top} width={w - 12} height={1660 - top} rx={18} fill="#BDB5A6" />;
        })}
      </g>
      {/* rods */}
      {Array.from({length: N + 1}, (_, i) => {
        const x = i * w - w / 2;
        const jag = erode * (40 + rr(i + 40) * 130);
        const h0 = STAGE_TOP + (rr(i + 41) - 0.5) * 30 + jag;
        const tipL = h0 + (rr(i + 42) - 0.5) * 40 * (0.3 + erode * 2);
        const tipR = h0 + (rr(i + 43) - 0.5) * 40 * (0.3 + erode * 2);
        return (
          <g key={i}>
            <path d={`M ${x + 4} 1660 L ${x + 4} ${tipL + 18} Q ${x + 4} ${tipL} ${x + w * 0.3} ${tipL - 6} L ${x + w * 0.5} ${h0 - 10 - erode * 30 * rr(i + 44)} L ${x + w * 0.72} ${tipR - 4} Q ${x + w - 4} ${tipR} ${x + w - 4} ${tipR + 18} L ${x + w - 4} 1660 Z`} fill="url(#rod)" />
            {/* fibres */}
            {Array.from({length: 5}, (_, k) => (
              <path key={k} d={`M ${x + 12 + k * (w - 24) / 4} ${Math.max(tipL, tipR) + 30} L ${x + 10 + k * (w - 24) / 4 + (rr(i * 9 + k) - 0.5) * 6} 1650`} stroke="#CFC8BA" strokeWidth={2} opacity={0.6} />
            ))}
            {/* side shading */}
            <rect x={x + 4} y={h0} width={w - 8} height={1660 - h0} fill="url(#rodV)" />
            {/* dark gap */}
            <rect x={x + w - 5} y={h0 + 10} width={6} height={1660 - h0} fill="#6B5A48" opacity={0.45} />
          </g>
        );
      })}
      {/* tea stain in the gaps + film */}
      {tea > 0 && (
        <g opacity={tea}>
          <path d={`M 0 ${STAGE_TOP - 40} ${Array.from({length: 18}, (_, i) => `Q ${i * 60 + 30} ${STAGE_TOP - 90 - rr(i + 70) * 70} ${(i + 1) * 60} ${STAGE_TOP - 40 - rr(i + 71) * 20}`).join(' ')} L 1080 ${STAGE_TOP + 40} L 0 ${STAGE_TOP + 40} Z`} fill="#6E3A16" opacity={0.9} />
          {Array.from({length: 40}, (_, i) => (
            <ellipse key={i} cx={rr(i + 80) * 1080} cy={STAGE_TOP - 60 + rr(i + 81) * 60} rx={20 + rr(i + 82) * 40} ry={14 + rr(i + 83) * 20} fill={i % 2 ? '#8A4A1E' : '#5A2C10'} />
          ))}
          {Array.from({length: N}, (_, i) => (
            <rect key={`g${i}`} x={(i + 0.5) * w - 6} y={STAGE_TOP - 10} width={10} height={160 + rr(i + 90) * 120} rx={5} fill="#5A2C10" opacity={0.85} />
          ))}
          {Array.from({length: 26}, (_, i) => (
            <ellipse key={`h${i}`} cx={rr(i + 85) * 1080} cy={STAGE_TOP - 90 + rr(i + 86) * 40} rx={10} ry={4} fill="#FFFFFF" opacity={0.35} />
          ))}
        </g>
      )}
      {stickyLayer > 0 && (
        <g opacity={stickyLayer}>
          {Array.from({length: 70}, (_, i) => (
            <ellipse key={i} cx={rr(i + 120) * 1080} cy={STAGE_TOP - 50 - rr(i + 121) * 90} rx={30 + rr(i + 122) * 50} ry={24 + rr(i + 123) * 30} fill={['#E8E2B0', '#D8D69A', '#F2EDC8'][i % 3]} stroke="#BDB57A" strokeWidth={2} />
          ))}
        </g>
      )}
      {purpleLayer > 0 && (
        <g opacity={purpleLayer}>
          <defs>
            <BallDefs id="pl" c="#8B5CF6" />
          </defs>
          {Array.from({length: 60}, (_, i) => (
            <circle key={i} cx={(i / 60) * 1100 + (rr(i + 140) - 0.5) * 20} cy={STAGE_TOP - 30 - (i % 3) * 22 - rr(i + 141) * 10} r={22 + rr(i + 142) * 10} fill="url(#pl)" />
          ))}
        </g>
      )}
      {glowLine > 0 && (
        <g style={{mixBlendMode: 'screen'}}>
          <rect x={0} y={STAGE_TOP - 60} width={1080} height={40} fill="#5FF2FF" opacity={0.5 * glowLine} style={{filter: 'blur(14px)'}} />
          <path d={`M 0 ${STAGE_TOP - 40} ${Array.from({length: 12}, (_, i) => `Q ${i * 90 + 45} ${STAGE_TOP - 50 + Math.sin(t * 6 + i) * 10} ${(i + 1) * 90} ${STAGE_TOP - 40}`).join(' ')}`} stroke="#E6FFFF" strokeWidth={5} fill="none" opacity={glowLine} />
        </g>
      )}
      {shine > 0 &&
        Array.from({length: 10}, (_, i) => {
          const s = Math.abs(Math.sin(t * 3 + i * 1.7));
          const x = rr(i + 160) * 1000 + 40,
            y = STAGE_TOP - 40 - rr(i + 161) * 260;
          return (
            <g key={i} opacity={shine * s} transform={`translate(${x} ${y}) scale(${0.6 + s * 0.6})`}>
              <path d="M 0 -30 L 6 -6 L 30 0 L 6 6 L 0 30 L -6 6 L -30 0 L -6 -6 Z" fill="#FFFFFF" />
            </g>
          );
        })}
    </g>
  );
};

/* enzyme cluster (bumpy ball made of small spheres) */
export const Enzyme: React.FC<{x: number; y: number; r: number; c: string; rot: number; id: string}> = ({x, y, r, c, rot, id}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <defs>
      <BallDefs id={id} c={c} />
    </defs>
    <ellipse cx={0} cy={r * 1.05} rx={r} ry={r * 0.2} fill="#000" opacity={0.2} />
    {Array.from({length: 14}, (_, i) => {
      const a = (i / 14) * Math.PI * 2,
        d = i < 7 ? r * 0.55 : r * 0.25;
      return <circle key={i} cx={Math.cos(a + i) * d} cy={Math.sin(a + i) * d} r={r * 0.42} fill={`url(#${id})`} />;
    })}
  </g>
);

/* bacteria capsule */
export const Bact: React.FC<{x: number; y: number; rot: number; s?: number}> = ({x, y, rot, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-46} y={-16} width={92} height={32} rx={16} fill="#9ACD32" stroke="#5E8A12" strokeWidth={3} />
    <rect x={-36} y={-11} width={60} height={8} rx={4} fill="#E8FFB0" opacity={0.7} />
    {[-24, -6, 12, 30].map((k) => (
      <circle key={k} cx={k} cy={6} r={3} fill="#5E8A12" opacity={0.6} />
    ))}
  </g>
);

/* sugar cube */
export const Sugar: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <polygon points="-40,-20 0,-40 40,-20 0,0" fill="#FFFFFF" />
    <polygon points="-40,-20 0,0 0,44 -40,24" fill="#E4E4E4" />
    <polygon points="40,-20 0,0 0,44 40,24" fill="#CFCFCF" />
    {Array.from({length: 12}, (_, i) => (
      <circle key={i} cx={(rr(i + s * 10) - 0.5) * 70} cy={(rr(i + 3) - 0.5) * 60} r={2} fill="#FFFFFF" opacity={0.9} />
    ))}
  </g>
);

/* product tube from the user's packshot PNG, with soft shadow */
export const TubeImg: React.FC<{src: string; x: number; y: number; h: number; aspect: number; rot?: number}> = ({src, x, y, h, aspect, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <ellipse cx={0} cy={h / 2 + 6} rx={h * aspect * 0.55} ry={22} fill="#000" opacity={0.35} style={{filter: 'blur(8px)'}} />
    <image href={src} x={(-h * aspect) / 2} y={-h / 2} width={h * aspect} height={h} preserveAspectRatio="xMidYMid meet" />
  </g>
);

/* lab-report sheet: deliberately unreadable (no invented text), user's VO claim shown as a pill */
export const ReportSheet: React.FC<{x: number; y: number; hl?: number}> = ({x, y, hl = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(-4)`}>
    <rect x={-330} y={-450} width={660} height={900} fill="#000" opacity={0.35} style={{filter: 'blur(16px)'}} transform="translate(14 20)" />
    <rect x={-330} y={-450} width={660} height={900} fill="#FBFAF6" stroke="#D9D4C8" strokeWidth={4} />
    <rect x={-300} y={-420} width={600} height={840} fill="none" stroke="#E5E0D4" strokeWidth={2} />
    <text x={0} y={-362} textAnchor="middle" fontFamily="Georgia, serif" fontSize={44} fontStyle="italic" fill="#2A2A2A">Test Report</text>
    <line x1={-260} y1={-340} x2={260} y2={-340} stroke="#9A9A9A" strokeWidth={2} />
    <g style={{filter: 'blur(2.6px)'}} opacity={0.75}>
      {Array.from({length: 26}, (_, i) => (
        <rect key={i} x={-270} y={-310 + i * 26} width={i % 5 === 4 ? 300 : 520 - rr(i) * 60} height={9} rx={4} fill="#8A8A8A" />
      ))}
    </g>
    {hl > 0 && <rect x={-280} y={-310 + 11 * 26 - 12} width={540 * hl} height={34} fill="#FFE24A" opacity={0.55} />}
  </g>
);

/* magnifying glass */
export const Magnifier: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 150}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={r * 0.62} y={r * 0.62} width={r * 1.2} height={r * 0.32} rx={r * 0.16} fill="#3A2A20" transform={`rotate(45 ${r * 0.62} ${r * 0.62})`} />
    <circle r={r} fill="#DFF2FF" opacity={0.18} />
    <circle r={r} fill="none" stroke="#D9DEE3" strokeWidth={r * 0.14} />
    <circle r={r} fill="none" stroke="#FFFFFF" strokeWidth={r * 0.04} opacity={0.7} />
    <path d={`M ${-r * 0.6} ${-r * 0.3} A ${r * 0.7} ${r * 0.7} 0 0 1 ${-r * 0.1} ${-r * 0.7}`} stroke="#FFFFFF" strokeWidth={r * 0.08} opacity={0.6} fill="none" />
  </g>
);

export const Vignette: React.FC = () => (
  <>
    <defs>
      <radialGradient id="vign" cx="0.5" cy="0.5" r="0.75">
        <stop offset="0.6" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.5" />
      </radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#vign)" />
  </>
);
