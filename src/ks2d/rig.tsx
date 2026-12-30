// 2D flat-shaded storybook characters (our own designs): Farhan (slate hoodie, jeans, spiky hair)
// and Tok Deris (white baju, plaid kain pelikat, kopiah, white beard). Side-view joint rig drawn with
// soft round-capped strokes + cloth hulls (no cylinders), plus front-view emotional close-up faces.
import React from 'react';

export type P = [number, number];
export type J2 = {
  hip: P;
  neck: P;
  head: P;
  tilt: number; // head rotation, degrees (+ = nod down/forward)
  ka: P; kb: P; aa: P; ab: P; // knees + ankles (a = far side, b = near side)
  ea: P; eb: P; wa: P; wb: P; // elbows + wrists
  foot?: number; // 0 flat, 1 toes-down (kneel/sujud)
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lp = (a: P, b: P, k: number): P => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
export const mix2 = (a: J2, b: J2, k: number): J2 => ({
  hip: lp(a.hip, b.hip, k), neck: lp(a.neck, b.neck, k), head: lp(a.head, b.head, k), tilt: lerp(a.tilt, b.tilt, k),
  ka: lp(a.ka, b.ka, k), kb: lp(a.kb, b.kb, k), aa: lp(a.aa, b.aa, k), ab: lp(a.ab, b.ab, k),
  ea: lp(a.ea, b.ea, k), eb: lp(a.eb, b.eb, k), wa: lp(a.wa, b.wa, k), wb: lp(a.wb, b.wb, k),
  foot: lerp(a.foot ?? 0, b.foot ?? 0, k),
});

const STAND: J2 = {hip: [0, -270], neck: [6, -468], head: [16, -530], tilt: 0, ka: [-8, -140], kb: [10, -140], aa: [-12, -14], ab: [12, -14], ea: [-12, -352], eb: [16, -352], wa: [-6, -252], wb: [26, -254]};
export const P2D: Record<string, J2> = {
  stand: STAND,
  sad: {...STAND, neck: [16, -462], head: [34, -516], tilt: 24, ea: [0, -350], eb: [26, -350], wa: [8, -250], wb: [34, -252]},
  phone: {...STAND, neck: [14, -464], head: [30, -522], tilt: 26, eb: [40, -360], wb: [92, -392], ea: [10, -352], wa: [70, -380]},
  slip: {hip: [-20, -262], neck: [-104, -436], head: [-128, -494], tilt: -30, ka: [30, -150], kb: [60, -200], aa: [10, -14], ab: [120, -150], ea: [-170, -500], eb: [-40, -560], wa: [-200, -600], wb: [10, -640], foot: 0},
  reach: {...STAND, neck: [22, -464], head: [36, -526], tilt: 8, eb: [100, -420], wb: [190, -430], ea: [-6, -352], wa: [4, -256]},
  reachUp: {...STAND, neck: [20, -466], head: [34, -528], tilt: -16, eb: [70, -560], wb: [96, -650], ea: [-6, -352], wa: [4, -256]},
  sila: {hip: [0, -96], neck: [10, -296], head: [22, -358], tilt: 6, ka: [86, -70], kb: [100, -52], aa: [20, -26], ab: [40, -20], ea: [8, -176], eb: [30, -176], wa: [62, -104], wb: [84, -100]},
  silaTalk: {hip: [0, -96], neck: [12, -296], head: [24, -358], tilt: 0, ka: [86, -70], kb: [100, -52], aa: [20, -26], ab: [40, -20], ea: [8, -176], eb: [64, -186], wa: [62, -104], wb: [110, -246]},
  silaRead: {hip: [0, -96], neck: [22, -292], head: [44, -350], tilt: 28, ka: [86, -70], kb: [100, -52], aa: [20, -26], ab: [40, -20], ea: [30, -186], eb: [50, -180], wa: [92, -170], wb: [112, -166]},
  kneelDoa: {hip: [-14, -118], neck: [-2, -318], head: [12, -382], tilt: -14, ka: [80, -24], kb: [90, -24], aa: [-70, -14], ab: [-60, -14], ea: [40, -234], eb: [56, -232], wa: [70, -330], wb: [88, -326], foot: 1},
  sujud: {hip: [-70, -196], neck: [92, -92], head: [150, -52], tilt: 96, ka: [-6, -22], kb: [6, -22], aa: [-150, -14], ab: [-140, -14], ea: [100, -64], eb: [116, -60], wa: [176, -14], wb: [190, -14], foot: 1},
  headHold: {...STAND, tilt: -22, head: [12, -532], ea: [-70, -560], eb: [76, -556], wa: [-34, -556], wb: [44, -552]},
};

const SKIN = {farhan: '#E2A981', tok: '#C99572'};
const SKIN_SH = {farhan: '#C68962', tok: '#A9774F'};

const Limb: React.FC<{a: P; b: P; c: P; w0: number; w1: number; col: string}> = ({a, b, c, w0, w1, col}) => (
  <g stroke={col} strokeLinecap="round" strokeLinejoin="round" fill="none">
    <path d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} strokeWidth={w0} />
    <path d={`M${b[0]},${b[1]} L${c[0]},${c[1]}`} strokeWidth={w1} />
  </g>
);
const Shoe: React.FC<{at: P; foot: number; col: string}> = ({at, foot, col}) => (
  <g transform={`translate(${at[0]},${at[1]}) rotate(${foot * 70})`}>
    <path d="M-14,-10 Q-16,12 4,14 L36,14 Q46,12 44,2 Q40,-8 22,-10 Z" fill={col} />
    <path d="M-14,10 L44,10" stroke="#00000033" strokeWidth={4} />
  </g>
);
const Hand: React.FC<{at: P; skin: string}> = ({at, skin}) => (
  <g transform={`translate(${at[0]},${at[1]})`}>
    <ellipse cx={0} cy={4} rx={19} ry={21} fill={skin} />
    <ellipse cx={12} cy={-6} rx={7} ry={10} fill={skin} transform="rotate(-30 12 -6)" />
  </g>
);
// convex hull for cloth shapes (kain / hoodie body)
const hull = (pts: P[]): P[] => {
  const s = [...pts].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const cr = (o: P, a: P, b: P) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: P[] = [];
  for (const p of s) {
    while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
    lo.push(p);
  }
  const up: P[] = [];
  for (const p of [...s].reverse()) {
    while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
    up.push(p);
  }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
};
const ring = (c: P, r: number, n = 8): P[] => Array.from({length: n}, (_, i) => [c[0] + Math.cos((i / n) * Math.PI * 2) * r, c[1] + Math.sin((i / n) * Math.PI * 2) * r]);
const smoothPath = (pts: P[]) => {
  // closed Catmull-Rom → cubic bezier
  const n = pts.length;
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d + 'Z';
};

export type Expr2 = 'calm' | 'sad' | 'worried' | 'smile' | 'shock';
const HeadSide: React.FC<{who: 'farhan' | 'tok'; expr: Expr2; talk: boolean; t: number; tear?: number; dark?: boolean; neat?: boolean}> = ({who, expr, talk, t, tear = 0, dark, neat}) => {
  const skin = dark ? '#2A2440' : SKIN[who];
  const sh = dark ? '#1E1A30' : SKIN_SH[who];
  const blink = (t * 0.7) % 3.3 < 0.12;
  const browA = expr === 'worried' || expr === 'sad' ? -16 : expr === 'shock' ? -8 : expr === 'smile' ? 4 : 0;
  const mouthOpen = talk ? 6 + Math.abs(Math.sin(t * 17)) * 9 : expr === 'shock' ? 10 : 0;
  return (
    <g>
      {/* neck */}
      <path d="M-14,40 L-6,74 L22,74 L18,40 Z" fill={sh} />
      {/* skull + jaw */}
      <ellipse cx={0} cy={-4} rx={56} ry={58} fill={skin} />
      <path d="M8,20 Q20,52 46,44 Q62,36 58,10 Z" fill={skin} />
      {/* nose */}
      <path d="M52,-6 Q68,10 54,16" fill={skin} stroke={sh} strokeWidth={3} strokeLinecap="round" />
      {/* ear */}
      <ellipse cx={-8} cy={6} rx={11} ry={15} fill={sh} />
      {!dark && (
        <>
          {/* eye */}
          {blink || expr === 'calm' && false ? (
            <path d="M26,-8 Q36,-2 44,-8" stroke="#2A1810" strokeWidth={4} fill="none" strokeLinecap="round" />
          ) : (
            <g>
              <path d="M24,-10 Q36,-24 48,-10 Q36,2 24,-10 Z" fill="#FFFDF8" />
              <circle cx={41} cy={-10} r={7.5} fill="#3A2214" />
              <circle cx={43} cy={-13} r={2.6} fill="#fff" />
              <path d={`M22,-12 Q36,${expr === 'sad' ? -20 : -26} 50,-12`} stroke="#2A1810" strokeWidth={4} fill="none" strokeLinecap="round" />
            </g>
          )}
          {/* brow */}
          <path d={`M20,${-34} L50,${-34 + browA * 0.5}`} transform={`rotate(${browA} 35 -34)`} stroke={who === 'tok' ? '#EDEAE2' : '#1B1412'} strokeWidth={who === 'tok' ? 9 : 7} strokeLinecap="round" />
          {/* blush */}
          <ellipse cx={30} cy={14} rx={12} ry={7} fill="#E0786A" opacity={0.35} />
          {/* mouth */}
          {mouthOpen > 0 ? (
            <ellipse cx={46} cy={30} rx={7} ry={mouthOpen / 2} fill="#5A1A16" />
          ) : (
            <path d={expr === 'smile' ? 'M38,28 Q46,36 54,28' : expr === 'sad' || expr === 'worried' ? 'M38,34 Q46,27 54,33' : 'M38,30 L54,30'} stroke="#7A3A30" strokeWidth={4} fill="none" strokeLinecap="round" />
          )}
          {tear > 0 && <path d={`M38,0 Q34,${10 + tear * 30} 38,${16 + tear * 30} Q42,${10 + tear * 30} 38,0`} fill="#9FD4FF" opacity={0.85} />}
        </>
      )}
      {/* hair / kopiah / beard */}
      {who === 'farhan' && neat ? (
        <path d="M-58,8 Q-70,-50 -30,-70 Q20,-88 54,-50 Q64,-34 58,-22 Q30,-40 0,-34 Q-14,-18 -26,0 Q-42,12 -58,8 Z" fill={dark ? '#141020' : '#241812'} />
      ) : who === 'farhan' ? (
        <path
          d="M-58,6 Q-66,-40 -40,-62 L-50,-86 L-20,-70 L-14,-98 L6,-72 L20,-100 L30,-70 L52,-88 L48,-56 Q62,-44 54,-28 Q30,-44 4,-40 Q-8,-20 -24,-2 Q-40,10 -58,6 Z"
          fill={dark ? '#141020' : '#1B1412'}
        />
      ) : (
        <>
          <path d="M-56,10 Q-64,-20 -52,-30 L-40,6 Z" fill={dark ? '#30304A' : '#ECE9E2'} />
          <path d="M-52,-34 Q-50,-74 0,-76 Q50,-74 52,-36 Z" fill={dark ? '#3A3A55' : '#F7F4EC'} />
          <path d="M-52,-34 L52,-36" stroke={dark ? '#2A2A40' : '#DCD6C8'} strokeWidth={5} />
          <path d="M-4,18 Q2,70 36,78 Q62,70 60,38 Q48,46 36,40 Q14,40 -4,18 Z" fill={dark ? '#3A3A55' : '#F4F1EA'} />
          <path d="M34,24 Q46,18 58,26" stroke={dark ? '#3A3A55' : '#F4F1EA'} strokeWidth={9} strokeLinecap="round" fill="none" />
        </>
      )}
    </g>
  );
};

export const Char2D: React.FC<{
  who: 'farhan' | 'tok';
  j: J2;
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  t: number;
  expr?: Expr2;
  talk?: boolean;
  tear?: number;
  dark?: boolean; // silhouette crowd member
  phone?: boolean;
  hood?: [string, string];
  neat?: boolean;
}> = ({who, j, x, y, s = 1, flip, t, expr = 'calm', talk = false, tear = 0, dark, phone, hood, neat}) => {
  const tok = who === 'tok';
  const top = dark ? '#4A3A5E' : tok ? '#F1EBDD' : hood?.[0] ?? '#55678F';
  const topSh = dark ? '#3A2E4C' : tok ? '#D4CBB6' : hood?.[1] ?? '#435478';
  const leg = dark ? '#2E2440' : tok ? '#6A2A30' : '#2B3348';
  const legSh = dark ? '#18162A' : tok ? '#521E24' : '#212839';
  const skin = dark ? '#2A2440' : SKIN[who];
  const shoe = dark ? '#14121F' : tok ? '#7A5A3A' : '#E8E4DA';
  const breathe = Math.sin(t * 2.2) * 3;
  const N: P = [j.neck[0], j.neck[1] + breathe];
  const H = j.hip;
  // body cloth hull: shoulders → hip (+ hem)
  const dx = H[0] - N[0], dy = H[1] - N[1];
  const L = Math.hypot(dx, dy) || 1;
  const d: P = [dx / L, dy / L];
  const f: P = [-d[1] * -1, d[0] * -1]; // front normal (faces +x when upright)
  const fx: P = [d[1], -d[0]];
  const pt = (base: P, df: number, dd: number): P => [base[0] + fx[0] * df + d[0] * dd, base[1] + fx[1] * df + d[1] * dd];
  void f;
  const bodyPts: P[] = [pt(N, 30, 10), pt(N, 40, 60), pt(H, 46, 0), pt(H, 44, 34), pt(H, -48, 34), pt(H, -50, 0), pt(N, -50, 40), pt(N, -44, -6), pt(N, -10, -16)];
  const foot = j.foot ?? 0;
  // tok: kain hull over hips + legs
  const kainPts = tok ? hull([...ring(pt(H, 0, 0), 56), ...ring(j.ka, 34), ...ring(j.kb, 34), ...ring(lp(j.ka, j.aa, 0.85), 30), ...ring(lp(j.kb, j.ab, 0.85), 30)]) : [];
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <ellipse cx={0} cy={4} rx={130} ry={14} fill="#000" opacity={dark ? 0.15 : 0.25} />
      {/* far arm + leg */}
      <Limb a={pt(N, -10, 26)} b={j.ea} c={j.wa} w0={42} w1={36} col={topSh} />
      <Hand at={j.wa} skin={dark ? skin : SKIN_SH[who]} />
      <Limb a={pt(H, -6, 10)} b={j.ka} c={j.aa} w0={50} w1={42} col={legSh} />
      <Shoe at={j.aa} foot={foot} col={shoe} />
      {/* near leg */}
      <Limb a={pt(H, 8, 10)} b={j.kb} c={j.ab} w0={52} w1={44} col={leg} />
      <Shoe at={j.ab} foot={foot} col={shoe} />
      {/* kain pelikat over the legs */}
      {tok && (
        <g>
          <path d={smoothPath(kainPts)} fill="url(#plaid)" stroke="#5A2028" strokeWidth={4} />
        </g>
      )}
      {/* body */}
      <path d={smoothPath(bodyPts)} fill={top} />
      {!dark && !tok && (
        <>
          <path d={smoothPath([pt(H, 34, -6), pt(H, 36, 24), pt(H, -6, 24), pt(H, -4, -10)])} fill={topSh} opacity={0.7} />
          <path d={`M${pt(N, 26, 18).join(',')} L${pt(N, 30, 70).join(',')}`} stroke="#E8E2D6" strokeWidth={4} strokeLinecap="round" />
          <path d={`M${pt(N, 14, 16).join(',')} L${pt(N, 16, 66).join(',')}`} stroke="#E8E2D6" strokeWidth={4} strokeLinecap="round" />
          {/* hood */}
          <path d={smoothPath([pt(N, -16, -10), pt(N, -56, 0), pt(N, -60, 40), pt(N, -30, 24)])} fill={topSh} />
        </>
      )}
      {tok && !dark && (
        <>
          {[0.25, 0.45, 0.65].map((k) => {
            const p = pt(lp(N, H, k), 30, 0);
            return <circle key={k} cx={p[0]} cy={p[1]} r={4} fill="#C9A050" />;
          })}
        </>
      )}
      {/* head */}
      <g transform={`translate(${j.head[0]},${j.head[1] + breathe}) rotate(${j.tilt})`}>
        <HeadSide who={who} expr={expr} talk={talk} t={t} tear={tear} dark={dark} neat={neat} />
      </g>
      {/* near arm */}
      <Limb a={pt(N, 4, 24)} b={j.eb} c={j.wb} w0={44} w1={38} col={top} />
      {phone && (
        <g transform={`translate(${j.wb[0] + 8},${j.wb[1] - 30}) rotate(-20)`}>
          <rect x={-16} y={-30} width={32} height={58} rx={6} fill="#111" />
          <rect x={-13} y={-26} width={26} height={50} rx={4} fill="#9FC4FF" />
        </g>
      )}
      <Hand at={j.wb} skin={skin} />
    </g>
  );
};

/* ---------- front-view emotional close-ups ---------- */
export const FaceFront: React.FC<{who: 'farhan' | 'tok'; expr: 'anxious' | 'relief' | 'gentle'; t: number; talk?: boolean; light?: string; hood?: [string, string]; neat?: boolean}> = ({who, expr, t, talk = false, light = '#FFB070', hood, neat}) => {
  const tok = who === 'tok';
  const skin = SKIN[who];
  const sh = SKIN_SH[who];
  const blink = (t * 0.6) % 3.6 < 0.13;
  const mo = talk ? 10 + Math.abs(Math.sin(t * 16)) * 22 : 0;
  const closed = expr === 'relief' || blink;
  const tearY = (t * 60) % 240;
  return (
    <g>
      {/* shoulders */}
      {tok ? (
        <path d="M-330,620 Q-300,300 -120,250 L120,250 Q300,300 330,620 Z" fill="#F1EBDD" />
      ) : (
        <>
          <path d="M-340,620 Q-320,290 -130,240 L130,240 Q320,290 340,620 Z" fill={hood?.[0] ?? '#55678F'} />
          <path d="M-150,250 Q-200,170 -120,140 L-80,240 Z M150,250 Q200,170 120,140 L80,240 Z" fill={hood?.[1] ?? '#435478'} />
          <path d="M-40,250 L-46,420 M40,250 L46,420" stroke="#E8E2D6" strokeWidth={8} strokeLinecap="round" />
        </>
      )}
      <path d="M-70,150 L-70,260 Q0,300 70,260 L70,150 Z" fill={sh} />
      {/* face */}
      <path d="M-170,-40 Q-176,140 -60,214 Q0,244 60,214 Q176,140 170,-40 Q160,-230 0,-236 Q-160,-230 -170,-40 Z" fill={skin} />
      {/* rim light */}
      <path d="M170,-40 Q176,140 60,214" stroke={light} strokeWidth={10} fill="none" opacity={0.55} strokeLinecap="round" />
      <ellipse cx={-176} cy={10} rx={24} ry={42} fill={sh} />
      <ellipse cx={176} cy={10} rx={24} ry={42} fill={sh} />
      {/* eyes */}
      {[-1, 1].map((sx) => (
        <g key={sx} transform={`translate(${sx * 74},-6)`}>
          {closed ? (
            <path d={expr === 'relief' ? 'M-38,0 Q0,22 38,0' : 'M-36,4 Q0,14 36,4'} stroke="#2A1810" strokeWidth={8} fill="none" strokeLinecap="round" />
          ) : (
            <>
              <ellipse cx={0} cy={0} rx={40} ry={expr === 'anxious' ? 40 : 30} fill="#FFFDF8" />
              <circle cx={sx * -4} cy={4} r={expr === 'anxious' ? 22 : 24} fill="#4A2A16" />
              <circle cx={sx * -4} cy={4} r={11} fill="#120806" />
              <circle cx={sx * -4 + 9} cy={-6} r={7} fill="#fff" />
              <circle cx={sx * -4 - 8} cy={14} r={3} fill="#fff" />
              <path d={`M-44,${expr === 'gentle' ? 6 : -10} Q0,${expr === 'gentle' ? -26 : -50} 44,${expr === 'gentle' ? 6 : -10}`} stroke="#2A1810" strokeWidth={8} fill="none" strokeLinecap="round" />
              {expr === 'anxious' && <path d="M-34,34 Q0,46 34,34" stroke="#9FD4FF" strokeWidth={6} fill="none" opacity={0.8} />}
            </>
          )}
          {/* brows */}
          <path
            d="M-44,0 L44,0"
            transform={`translate(0,${expr === 'anxious' ? -78 : -66}) rotate(${sx * (expr === 'anxious' ? 18 : expr === 'gentle' ? 4 : 6)})`}
            stroke={tok ? '#EDEAE2' : '#1B1412'}
            strokeWidth={tok ? 18 : 14}
            strokeLinecap="round"
          />
          {expr === 'anxious' && <path d={`M${sx * -10},40 q-8,${18 + tearY * 0.3} 0,${30 + tearY * 0.5} q8,-10 0,-${30 + tearY * 0.5}`} fill="#9FD4FF" opacity={Math.max(0, 1 - tearY / 240)} />}
        </g>
      ))}
      {/* nose */}
      <path d="M-6,40 Q-22,90 0,96 Q20,98 18,84" stroke={sh} strokeWidth={8} fill="none" strokeLinecap="round" />
      {/* blush */}
      <ellipse cx={-110} cy={80} rx={34} ry={18} fill="#E0786A" opacity={0.35} />
      <ellipse cx={110} cy={80} rx={34} ry={18} fill="#E0786A" opacity={0.35} />
      {/* mouth */}
      {mo > 0 ? (
        <ellipse cx={0} cy={150} rx={expr === 'anxious' ? 34 : 28} ry={mo / 2 + 6} fill="#5A1A16" />
      ) : expr === 'relief' ? (
        <path d="M-30,146 Q0,166 30,146" stroke="#7A3A30" strokeWidth={9} fill="none" strokeLinecap="round" />
      ) : expr === 'gentle' ? (
        <path d="M-40,140 Q0,174 40,140" stroke="#7A3A30" strokeWidth={9} fill="none" strokeLinecap="round" />
      ) : (
        <ellipse cx={0} cy={150} rx={30} ry={20} fill="#5A1A16" />
      )}
      {/* hair / kopiah / beard */}
      {tok ? (
        <>
          <path d="M-150,40 Q-150,250 0,300 Q150,250 150,40 Q120,120 60,130 Q0,112 -60,130 Q-120,120 -150,40 Z" fill="#F4F1EA" />
          <path d="M-70,118 Q0,96 70,118 Q40,132 0,126 Q-40,132 -70,118 Z" fill="#E6E2D8" />
          {mo > 0 && <ellipse cx={0} cy={150} rx={26} ry={mo / 2 + 4} fill="#5A1A16" />}
          <path d="M-168,-90 Q-160,-250 0,-258 Q160,-250 168,-90 Z" fill="#F7F4EC" />
          <path d="M-168,-90 L168,-90" stroke="#DCD6C8" strokeWidth={12} />
        </>
      ) : neat ? (
        <path d="M-182,-10 Q-196,-200 -60,-250 Q60,-280 160,-200 Q196,-140 182,-10 Q170,-120 110,-150 Q40,-200 -40,-150 Q-110,-170 -150,-120 Q-176,-80 -182,-10 Z" fill="#241812" />
      ) : (
        <path
          d="M-180,-20 Q-200,-170 -120,-230 L-140,-300 L-70,-262 L-60,-330 L-10,-270 L30,-336 L50,-268 L110,-310 L104,-236 Q190,-190 180,-20 Q160,-110 90,-150 Q40,-120 -20,-150 Q-80,-120 -130,-150 Q-170,-110 -180,-20 Z"
          fill="#1B1412"
        />
      )}
      {expr === 'relief' && (
        <g opacity={0.6 * Math.max(0, Math.sin(t * 1.6))}>
          <ellipse cx={0} cy={226 + (t % 2) * 30} rx={60 + (t % 2) * 40} ry={22} fill="#fff" opacity={0.35} />
        </g>
      )}
    </g>
  );
};

export const PlaidDefs: React.FC = () => (
  <defs>
    <pattern id="plaid" width={60} height={60} patternUnits="userSpaceOnUse">
      <rect width={60} height={60} fill="#6A2A30" />
      <rect x={0} y={20} width={60} height={12} fill="#2E4A3A" opacity={0.75} />
      <rect x={20} y={0} width={12} height={60} fill="#2E4A3A" opacity={0.75} />
      <rect x={0} y={44} width={60} height={3} fill="#E8C46A" opacity={0.6} />
      <rect x={44} y={0} width={3} height={60} fill="#E8C46A" opacity={0.6} />
    </pattern>
  </defs>
);
