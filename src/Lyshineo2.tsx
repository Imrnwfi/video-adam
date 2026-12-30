// Lyshineo #2 (Kapten Imun / Zafri / Abah) — same style as Lyshineo. Thick-outline 2D cartoon comedy explainer (cartoon-body-factory style).
// Our own cast: Mandor Tulang (bone foreman), Rayyan, Mak Lina, Selera, Doktor Hani, orange cat.
// Product claims come only from the user's script + the bottle label.
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import captions from './captions-lyshineo2.json';
import {Abah, Ball, Germ, KaptenImun, Kid, Field, Zafri} from './lys/art2';
import {Burst, Cat, Doktor, MakLina, Mandor, Mascot, OL, Plate, Rayyan, Selera, SW, Tube} from './lys/art';
import {Handle3} from './s3/ui3';
import {BeliBag} from './s3/art-mg';

// All scene/caption times below are on the original 65.5s VO timeline. Abah, Zafri and Doktor Hani lines
// were later sped up; WARP maps output time -> original time (piecewise linear) so everything stays in sync.
const LYSHINEO_S = 65.5;
const WARP: [number, number][] = [[0.0000, 0.0000], [4.9900, 4.9900], [8.6838, 8.1204], [8.7600, 8.1965], [11.0036, 10.0979], [20.8700, 19.9643], [32.4667, 30.0484], [59.3200, 56.9017], [64.8710, 61.6059], [65.5000, 62.2349]];
export const LYSHINEO2_S = 62.25;
const unwarp = (tn: number) => {
  for (let i = 1; i < WARP.length; i++) {
    const [o0, n0] = WARP[i - 1];
    const [o1, n1] = WARP[i];
    if (tn <= n1) return o0 + ((tn - n0) / (n1 - n0)) * (o1 - o0);
  }
  return LYSHINEO_S;
};
const W = 1080;
const H = 1920;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (k: number) => 1 - Math.pow(1 - clamp(k), 3);
const back = (k: number) => {
  const c = 1.9;
  const x = clamp(k) - 1;
  return 1 + (c + 1) * x * x * x + c * x * x;
};
type Cap = {text: string; start: number; end: number; seg: number; who: string};
const CAPS = captions as Cap[];
const talking = (who: string, t: number) => CAPS.some((w) => w.who === who && t >= w.start - 0.05 && t <= w.end + 0.08);
const FONT = 'Luckiest Guy';

/* ---------- shared helpers ---------- */
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    {children}
  </svg>
);
const Cam: React.FC<{z?: number; x?: number; y?: number; cx?: number; cy?: number; children: React.ReactNode}> = ({z = 1, x = 0, y = 0, cx = 540, cy = 960, children}) => (
  <g transform={`translate(${cx + x},${cy + y}) scale(${z}) translate(${-cx},${-cy})`}>{children}</g>
);
const shake = (t: number, at: number, amp = 18) => {
  const k = t - at;
  if (k < 0 || k > 0.45) return [0, 0];
  const a = amp * (1 - k / 0.45);
  return [Math.sin(k * 90) * a, Math.cos(k * 77) * a];
};
const Pop: React.FC<{t: number; at: number; until?: number; children: React.ReactNode; x: number; y: number; rot?: number}> = ({t, at, until = 999, children, x, y, rot = 0}) => {
  if (t < at || t > until) return null;
  const k = back((t - at) / 0.3);
  const out = clamp((until - t) / 0.15);
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${k * out})`} opacity={out}>
      {children}
    </g>
  );
};
const Label: React.FC<{text: string; bg?: string; fg?: string; size?: number; pad?: number}> = ({text, bg = '#fff', fg = OL, size = 56, pad = 30}) => {
  const w = text.length * size * 0.58 + pad * 2;
  const h = size + pad * 1.1;
  return (
    <g>
      <rect x={-w / 2 + 8} y={-h / 2 + 10} width={w} height={h} rx={20} fill={OL} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={20} fill={bg} stroke={OL} strokeWidth={SW} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FONT} fontSize={size} fill={fg}>
        {text}
      </text>
    </g>
  );
};
const Speed: React.FC<{t: number; col?: string}> = ({t, col = '#fff'}) => (
  <g opacity={0.5}>
    {Array.from({length: 26}, (_, i) => {
      const a = (i / 26) * Math.PI * 2 + t * 0.3;
      const r0 = 560 + ((t * 900 + i * 97) % 300);
      return <path key={i} d={`M${540 + Math.cos(a) * r0},${960 + Math.sin(a) * r0} L${540 + Math.cos(a) * 1500},${960 + Math.sin(a) * 1500}`} stroke={col} strokeWidth={10 + (i % 3) * 6} />;
    })}
  </g>
);

/* ---------- backgrounds ---------- */
const BodySite: React.FC<{t: number; stamp: number; board: 'stop' | 'go'}> = ({t, stamp, board}) => {
  const st = back((t - stamp) / 0.25);
  return (
    <g>
      <rect width={W} height={H} fill="#E8606E" />
      {Array.from({length: 9}, (_, i) => (
        <circle key={i} cx={(i * 211) % W} cy={200 + ((i * 377) % 1200)} r={90 + (i % 3) * 50} fill="#F07A86" opacity={0.6} />
      ))}
      <rect x={0} y={1450} width={W} height={470} fill="#B83A4C" />
      <path d="M0,1450 Q270,1400 540,1450 T1080,1450" fill="none" stroke={OL} strokeWidth={SW} />
      {/* scaffolding */}
      {[90, 330, 760, 990].map((x) => (
        <Tube key={x} d={`M${x},1460 L${x},420`} w={22} col="#E8B040" />
      ))}
      {[560, 900, 1240].map((y) => (
        <Tube key={y} d={`M60,${y} L1020,${y}`} w={20} col="#E8B040" />
      ))}
      {/* project board */}
      <g transform="translate(540,470) rotate(-2)">
        <rect x={-380} y={-150} width={760} height={300} rx={24} fill="#fff" stroke={OL} strokeWidth={SW} />
        <text x={0} y={-60} textAnchor="middle" fontFamily={FONT} fontSize={52} fill={OL}>
          PROJEK:
        </text>
        <text x={0} y={10} textAnchor="middle" fontFamily={FONT} fontSize={58} fill="#2D4BC9">
          TUMBESARAN RAYYAN
        </text>
        {board === 'stop' ? (
          t > stamp && (
            <g transform={`translate(0,90) rotate(-6) scale(${st})`}>
              <rect x={-230} y={-44} width={460} height={88} rx={12} fill="none" stroke="#E0262E" strokeWidth={10} />
              <text x={0} y={26} textAnchor="middle" fontFamily={FONT} fontSize={66} fill="#E0262E">
                TERGENDALA
              </text>
            </g>
          )
        ) : (
          <g transform={`translate(0,90) rotate(-6) scale(${st})`}>
            <rect x={-230} y={-44} width={460} height={88} rx={12} fill="none" stroke="#1E9E4A" strokeWidth={10} />
            <text x={0} y={26} textAnchor="middle" fontFamily={FONT} fontSize={66} fill="#1E9E4A">
              BERJALAN!
            </text>
          </g>
        )}
      </g>
      {/* cones */}
      {[180, 900].map((x) => (
        <g key={x} transform={`translate(${x},1500)`}>
          <path d="M-50,0 L0,-140 L50,0 Z" fill="#FF7A1A" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M-32,-50 L32,-50" stroke="#fff" strokeWidth={16} />
          <rect x={-70} y={-6} width={140} height={20} rx={8} fill="#FF7A1A" stroke={OL} strokeWidth={7} />
        </g>
      ))}
    </g>
  );
};

const Kitchen: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={W} height={H} fill="#D9945A" />
    {Array.from({length: 10}, (_, i) => (
      <rect key={i} x={0} y={i * 130} width={W} height={130} fill={i % 2 ? '#D08A50' : '#DB9A62'} stroke="#A9683A" strokeWidth={4} />
    ))}
    {/* window with coconut trees */}
    <g transform="translate(760,520)">
      <rect x={-220} y={-260} width={440} height={420} fill="#8ED6FF" stroke={OL} strokeWidth={SW} />
      <circle cx={120} cy={-160} r={50} fill="#FFE070" />
      <rect x={-220} y={60} width={440} height={100} fill="#7BCB5A" />
      {[-120, 60].map((x, i) => (
        <g key={x} transform={`translate(${x},120) rotate(${Math.sin(t * 1.4 + i) * 3})`}>
          <path d="M0,0 Q10,-150 -10,-260" stroke="#8A5A2E" strokeWidth={18} fill="none" />
          {[-60, -20, 20, 60, 100].map((a) => (
            <path key={a} d={`M-10,-260 Q${Math.cos((a * Math.PI) / 180) * 60},${-260 - Math.sin((a * Math.PI) / 180) * 30} ${Math.cos((a * Math.PI) / 180) * 120},${-230 + Math.abs(a) * 0.3}`} stroke="#3E9E3A" strokeWidth={16} fill="none" strokeLinecap="round" />
          ))}
        </g>
      ))}
      <path d="M0,-260 L0,160 M-220,-50 L220,-50" stroke={OL} strokeWidth={SW} />
    </g>
    {/* clock */}
    <g transform="translate(230,330)">
      <circle r={90} fill="#fff" stroke={OL} strokeWidth={SW} />
      <path d={`M0,0 L${Math.sin(t * 6) * 60},${-Math.cos(t * 6) * 60}`} stroke="#E0262E" strokeWidth={6} />
      <path d="M0,0 L0,-50 M0,0 L36,10" stroke={OL} strokeWidth={10} strokeLinecap="round" />
    </g>
    {/* height chart */}
    <g transform="translate(120,700)">
      <rect x={-40} y={0} width={80} height={560} rx={10} fill="#FFF3C4" stroke={OL} strokeWidth={7} />
      {Array.from({length: 8}, (_, i) => (
        <path key={i} d={`M-40,${30 + i * 70} L0,${30 + i * 70}`} stroke={OL} strokeWidth={5} />
      ))}
    </g>
    {/* checkered floor */}
    {Array.from({length: 9}, (_, i) =>
      Array.from({length: 4}, (_, r) => <rect key={`${i}${r}`} x={i * 120} y={1560 + r * 100} width={120} height={100} fill={(i + r) % 2 ? '#B9A383' : '#EDE3CC'} />),
    )}
  </g>
);

const Table: React.FC = () => (
  <g>
    <rect x={-20} y={1300} width={W + 40} height={60} fill="#8A5A2E" stroke={OL} strokeWidth={SW} />
    <rect x={-20} y={1355} width={W + 40} height={40} fill="#6A421E" stroke={OL} strokeWidth={SW} />
    <Tube d="M120,1395 L120,1700" w={34} col="#6A421E" />
    <Tube d="M960,1395 L960,1700" w={34} col="#6A421E" />
  </g>
);

/* ---------- scenes ---------- */
type SP = {t: number; d: number; T: number};

// 1 — bone foreman cries in front of the stalled project
const C1: React.FC<SP> = ({t, T}) => {
  const [sx, sy] = shake(t, 0.05, 22);
  const [sx2, sy2] = shake(t, 1.4, 16);
  return (
    <Svg>
      <Cam z={1.0 + ease(t / 4.4) * 0.12} x={sx + sx2} y={sy + sy2} cy={1100}>
        <BodySite t={t} stamp={1.4} board="stop" />
        <Mandor x={540} y={1560} s={1.25} t={t} expr={t < 2.4 ? 'cry' : 'shout'} talk={talking('M', T)} arms={t < 2.4 ? 'up' : 'down'} />
      </Cam>
    </Svg>
  );
};

// 2 — dinner table: Mak Lina vs Rayyan
const C2: React.FC<SP> = ({t, T}) => {
  const push = ease((T - 8.35) / 0.35);
  const inset = T > 5.55 && T < 7.25;
  const ik = back((T - 5.55) / 0.3) * clamp((7.25 - T) / 0.15);
  return (
    <Svg>
      <Cam z={1.04 + ease(t / 6) * 0.08} x={Math.sin(t * 0.8) * 10}>
        <Kitchen t={t} />
        <MakLina x={820} y={1720} s={1.0} t={t} expr="annoyed" talk={talking('L', T)} flip />
        <Rayyan x={360} y={1320} s={1.05} t={t} expr="whiny" talk={talking('R', T)} push={push} />
        <Table />
        <Plate x={360 + push * 260} y={1290} s={0.9} kind="three" />
        <Cat x={980} y={1310} s={0.55} t={t} mood="side" />
      </Cam>
      {inset && (
        <g transform={`translate(540,760) scale(${ik})`}>
          <circle r={330} fill="#FFF3C4" stroke={OL} strokeWidth={SW * 1.4} />
          <g transform="scale(1.35)">
            <Plate x={0} y={20} kind="three" />
          </g>
          <g transform="translate(150,-170) rotate(8)">
            <Label text="3 BUTIR JE?!" bg="#E0262E" fg="#fff" size={58} />
          </g>
        </g>
      )}
    </Svg>
  );
};

// 3 — foreman on the walkie-talkie
const C3: React.FC<SP> = ({t, T}) => {
  const [sx, sy] = shake(t, 0.1, 14);
  return (
    <Svg>
      <rect width={W} height={H} fill="#FFC928" />
      <Speed t={t} />
      <Cam z={1.2 + ease(t / 3) * 0.12} x={sx} y={sy} cy={1050}>
        <Mandor x={460} y={1600} s={1.3} t={t} expr="shout" talk={talking('M', T)} arms="walkie" />
      </Cam>
      {/* radio waves */}
      {[0, 1, 2].map((i) => {
        const u = (t * 1.6 + i / 3) % 1;
        return <path key={i} d={`M${760 + u * 120},${560 - u * 80} q${40 + u * 40},${60} 0,${130 + u * 60}`} stroke={OL} strokeWidth={10} fill="none" opacity={1 - u} strokeLinecap="round" />;
      })}
    </Svg>
  );
};

// 4 — stomach warehouse: STOK KOSONG, Selera lying down
const C4: React.FC<SP> = ({t, T}) => (
  <Svg>
    <Cam z={1.0 + ease(t / 3.4) * 0.14} cy={1150}>
      <rect width={W} height={H} fill="#F49AA6" />
      <path d="M-100,500 Q540,120 1180,500 L1180,1920 L-100,1920 Z" fill="#E87888" stroke={OL} strokeWidth={SW} />
      {/* empty shelves */}
      {[700, 920].map((y) => (
        <g key={y}>
          <rect x={80} y={y} width={920} height={26} rx={8} fill="#A9683A" stroke={OL} strokeWidth={7} />
          <text x={540} y={y - 30} textAnchor="middle" fontFamily={FONT} fontSize={40} fill="#B84A5A" opacity={0.7}>
            ~ kosong ~
          </text>
        </g>
      ))}
      {/* sign */}
      <g transform="translate(540,470) rotate(2)">
        <Label text="STOR PERUT" bg="#fff" size={66} />
      </g>
      {/* crate */}
      <g transform="translate(560,1420)">
        <rect x={-300} y={-160} width={600} height={300} rx={14} fill="#C98B4E" stroke={OL} strokeWidth={SW} />
        <path d="M-300,-60 L300,-60 M-300,40 L300,40" stroke={OL} strokeWidth={6} />
        <g transform="rotate(-4)">
          <rect x={-230} y={-40} width={460} height={100} rx={12} fill="#fff" stroke={OL} strokeWidth={7} />
          <text x={0} y={34} textAnchor="middle" fontFamily={FONT} fontSize={62} fill="#E0262E">
            STOK: KOSONG
          </text>
        </g>
      </g>
      <Selera x={540} y={1270} s={1.0} t={t} talk={talking('S', T)} />
      {/* fly */}
      <circle cx={800 + Math.sin(t * 5) * 80} cy={800 + Math.cos(t * 7) * 40} r={8} fill={OL} />
    </Cam>
  </Svg>
);

// 5 — top-down: plain bread + juice box
const C5: React.FC<SP> = ({t}) => (
  <Svg>
    <Cam z={1.0 + ease(t / 2.5) * 0.1}>
      <rect width={W} height={H} fill="#8A5A2E" />
      {Array.from({length: 8}, (_, i) => (
        <path key={i} d={`M0,${i * 260 + 80} Q540,${i * 260 + 40} 1080,${i * 260 + 90}`} stroke="#7A4E26" strokeWidth={8} fill="none" />
      ))}
      <g transform={`translate(430,980) scale(${back(t / 0.3) * 1.4})`}>
        <ellipse cx={0} cy={0} rx={260} ry={260} fill="#fff" stroke={OL} strokeWidth={SW} />
        <path d="M-130,-90 Q-130,-170 -40,-170 Q0,-210 40,-170 Q130,-170 130,-90 L120,120 L-120,120 Z" fill="#F5D7A0" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M-100,-80 L100,-80 L92,100 L-92,100 Z" fill="#FFF1D6" />
      </g>
      <g transform={`translate(830,1240) rotate(8) scale(${back((t - 0.4) / 0.3) * 1.2})`}>
        <rect x={-90} y={-150} width={180} height={280} rx={10} fill="#5ABF5A" stroke={OL} strokeWidth={SW} />
        <circle cx={0} cy={-10} r={50} fill="#FF9A2A" stroke={OL} strokeWidth={6} />
        <path d="M40,-150 L60,-260" stroke="#fff" strokeWidth={14} />
        <path d="M40,-150 L60,-260" stroke={OL} strokeWidth={4} />
      </g>
      <g transform="translate(540,520) rotate(-4)">
        <Label text="ROTI KOSONG + AIR KOTAK" bg="#fff" size={52} />
      </g>
    </Cam>
  </Svg>
);

// clinic room
const Clinic: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={W} height={H} fill="#D8F1EC" />
    <rect x={0} y={1500} width={W} height={420} fill="#BFE3DC" />
    <path d="M0,1500 L1080,1500" stroke={OL} strokeWidth={SW} />
    {/* X-ray lightbox */}
    <g transform="translate(880,520)">
      <rect x={-140} y={-200} width={280} height={360} rx={14} fill="#1E2A3A" stroke={OL} strokeWidth={SW} />
      <rect x={-118} y={-178} width={236} height={316} fill="#2E4A6A" opacity={0.7 + Math.sin(t * 3) * 0.05} />
      <path d="M0,-150 L0,110 M-50,-110 L0,-80 L50,-110 M-56,30 L0,0 L56,30" stroke="#E6F2FF" strokeWidth={16} strokeLinecap="round" />
    </g>
    {/* plant */}
    <g transform="translate(110,1500)">
      <rect x={-60} y={-120} width={120} height={120} rx={14} fill="#E88A3A" stroke={OL} strokeWidth={SW} />
      {[-40, 0, 40].map((a) => (
        <path key={a} d={`M0,-120 Q${a * 2},-260 ${a * 3},-320`} stroke="#3E9E3A" strokeWidth={30} fill="none" strokeLinecap="round" />
      ))}
    </g>
  </g>
);
const Board: React.FC<{t: number; x: number; y: number; s?: number; children?: React.ReactNode}> = ({x, y, s = 1, children}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-330} y={-260} width={660} height={520} rx={18} fill="#fff" stroke={OL} strokeWidth={SW} />
    <rect x={-330} y={-260} width={660} height={520} rx={18} fill="none" stroke="#9AA4B0" strokeWidth={4} transform="scale(0.96)" />
    {children}
  </g>
);

// 6 — clinic wide: Doktor Hani + whiteboard, Mak Lina nods
const C6: React.FC<SP> = ({t, T}) => (
  <Svg>
    <Cam z={1.0 + ease(t / 3.3) * 0.08} cy={1100}>
      <Clinic t={t} />
      <Board t={t} x={420} y={640}>
        {['L-LYSINE', 'KALSIUM', 'ZINK', 'VITAMIN D3'].map((s, i) => (
          <g key={s} opacity={clamp((t - 0.2 - i * 0.25) * 4)}>
            <text x={0} y={-150 + i * 110} textAnchor="middle" fontFamily={FONT} fontSize={66} fill={['#2D4BC9', '#1E9E4A', '#6B3FB8', '#E08A10'][i]}>
              {s}
            </text>
          </g>
        ))}
      </Board>
      <Doktor x={330} y={1720} s={0.95} t={t} talk={talking('H', T)} point={0.4 + Math.sin(t * 2) * 0.2} />
      <MakLina x={820} y={1740} s={0.85} t={t} expr="nod" flip hips={false} />
      {/* crossed-out angry bubble: jangan paksa / marah */}
      <Pop t={T} at={21.07} until={22.51} x={800} y={760} rot={6}>
        <circle r={130} fill="#fff" stroke={OL} strokeWidth={SW} />
        <text x={0} y={30} textAnchor="middle" fontSize={110}>
          😠
        </text>
        <path d="M-90,-90 L90,90" stroke="#E0262E" strokeWidth={22} strokeLinecap="round" />
      </Pop>
    </Cam>
  </Svg>
);

// 7 — whiteboard close: real food first
const FOODS: [string, string, number][] = [
  ['TELUR', '🥚', 24.2],
  ['IKAN', '🐟', 24.8],
  ['AYAM', '🍗', 25.43],
  ['SUSU', '🥛', 25.9],
];
const C7: React.FC<SP> = ({t, T}) => (
  <Svg>
    <Cam z={1.0 + ease(t / 4.8) * 0.06}>
      <Clinic t={t} />
      <Board t={t} x={540} y={900} s={1.45}>
        <text x={0} y={-180} textAnchor="middle" fontFamily={FONT} fontSize={48} fill="#E0262E">
          MAKANAN SEBENAR DULU
        </text>
        {FOODS.map(([n, e, at], i) => {
          const k = back((T - at) / 0.3);
          if (T < at) return null;
          const x = -160 + (i % 2) * 320;
          const y = -50 + Math.floor(i / 2) * 190;
          return (
            <g key={n} transform={`translate(${x},${y}) scale(${k})`}>
              <text x={0} y={30} textAnchor="middle" fontSize={110}>
                {e}
              </text>
              <text x={0} y={100} textAnchor="middle" fontFamily={FONT} fontSize={44} fill={OL}>
                {n}
              </text>
            </g>
          );
        })}
      </Board>
      <g transform={`translate(${880 + Math.sin(t * 3) * 10},1560)`}>
        <Doktor x={0} y={0} s={0.55} t={t} talk={talking('H', T)} point={1} flip />
      </g>
    </Cam>
  </Svg>
);

// 8 — growth chart: semak graf setiap tahun → jumpa doktor
const C8: React.FC<SP> = ({t, T}) => {
  const k = ease((T - 26.91) / 1.4);
  const pts = [
    [-240, 160],
    [-120, 80],
    [0, 0],
    [120, -70],
    [240, -150],
  ];
  const n = k * (pts.length - 1);
  const path = pts
    .slice(0, Math.floor(n) + 1)
    .map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`)
    .join(' ');
  const i0 = Math.min(Math.floor(n), pts.length - 2);
  const f = n - i0;
  const tip = [pts[i0][0] + (pts[i0 + 1][0] - pts[i0][0]) * f, pts[i0][1] + (pts[i0 + 1][1] - pts[i0][1]) * f];
  return (
    <Svg>
      <Cam z={1.02 + ease(t / 4.3) * 0.08}>
        <Clinic t={t} />
        <Board t={t} x={540} y={820} s={1.3}>
          <text x={0} y={-190} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#2D4BC9">
            GRAF TUMBESARAN
          </text>
          <path d="M-280,200 L-280,-140 M-280,200 L290,200" stroke={OL} strokeWidth={6} />
          {[-120, 0, 120, 240].map((x) => (
            <text key={x} x={x} y={238} textAnchor="middle" fontFamily={FONT} fontSize={26} fill="#5A6270">
              {`THN ${(x + 240) / 120}`}
            </text>
          ))}
          <path d={`${path} L${tip[0]},${tip[1]}`} stroke="#1E9E4A" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={tip[0]} cy={tip[1]} r={14} fill="#1E9E4A" stroke={OL} strokeWidth={5} />
        </Board>
        <Pop t={T} at={29.54} x={540} y={1200} rot={-5}>
          <Label text="TAK NAIK? JUMPA DOKTOR" bg="#E0262E" fg="#fff" size={46} />
        </Pop>
      </Cam>
    </Svg>
  );
};

// 9 — full Malaysian plate, top-down
const C9: React.FC<SP> = ({t}) => (
  <Svg>
    <rect width={W} height={H} fill="#FFE08A" />
    <Burst cx={540} cy={960} t={t} cols={['#FFE08A', '#FFD25A']} />
    <Cam z={1.0 + ease(t / 2.5) * 0.08}>
      <g transform="translate(540,980) scale(2.1)">
        <Plate x={0} y={0} kind="full" drop={clamp(t / 1.4)} />
      </g>
      <g transform="translate(540,520) rotate(-3)">
        <Label text="NASI + AYAM + TELUR + SAYUR" bg="#fff" size={46} />
      </g>
    </Cam>
  </Svg>
);

const Bottle: React.FC<{x: number; y: number; h: number; t: number; at?: number; float?: boolean}> = ({x, y, h, t, at = 0, float = true}) => {
  const k = back((t - at) / 0.35);
  const w = (h * 840) / 1420;
  const fy = float ? Math.sin(t * 2.2) * 12 : 0;
  return (
    <g transform={`translate(${x},${y + fy}) scale(${k}) rotate(${float ? Math.sin(t * 1.6) * 2 : 0})`}>
      <ellipse cx={0} cy={h / 2 + 30} rx={w * 0.45} ry={26} fill="#000" opacity={0.2} />
      <image href={staticFile('lyshineo2/bottle.png')} x={-w / 2} y={-h / 2} width={w} height={h} />
    </g>
  );
};
const Sparkles: React.FC<{t: number; n?: number}> = ({t, n = 14}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const u = (t * 0.6 + i / n) % 1;
      const x = ((i * 397) % 980) + 50;
      const y = 1700 - u * 1500;
      return <path key={i} d="M0,-22 L6,-6 L22,0 L6,6 L0,22 L-6,6 L-22,0 L-6,-6 Z" fill="#fff" opacity={Math.sin(u * Math.PI)} transform={`translate(${x},${y}) scale(${0.6 + (i % 3) * 0.3})`} />;
    })}
  </g>
);
const MASC = [
  {col: '#2D4BC9', dose: '150mg', name: 'L-LYSINE', at: 36.27},
  {col: '#3FB4F0', dose: '100mg', name: 'CALCIUM', at: 38.15},
  {col: '#6B3FB8', dose: '3mg', name: 'ZINC', at: 39.55},
];

// 10 — product reveal + three nutrient mascots + D3
const C10: React.FC<SP> = ({t, T}) => (
  <Svg>
    <rect width={W} height={H} fill="#FFD93B" />
    <Burst cx={540} cy={820} t={t} cols={['#FFD93B', '#FFC21A']} />
    <Sparkles t={t} />
    <Cam z={1.0 + ease(t / 9) * 0.05} cy={900}>
      <Bottle x={540} y={760} h={820} t={t} at={0.05} />
      {MASC.map((m, i) => {
        if (T < m.at) return null;
        const k = ease((T - m.at) / 0.4);
        const x = [210, 540, 870][i];
        return (
          <g key={m.name} transform={`translate(0,${(1 - k) * -700})`}>
            <Mascot x={x} y={1540} s={0.95} t={t} col={m.col} dose={m.dose} name={m.name} seed={i} />
          </g>
        );
      })}
      <Pop t={T} at={41.02} x={870} y={440} rot={10}>
        <circle r={110} fill="#FF7A1A" stroke={OL} strokeWidth={SW} />
        <text x={0} y={10} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#fff">
          + VIT
        </text>
        <text x={0} y={62} textAnchor="middle" fontFamily={FONT} fontSize={56} fill="#fff">
          D3
        </text>
      </Pop>
      <Pop t={T} at={35.02} x={210} y={450} rot={-8}>
        <circle r={120} fill="#E0262E" stroke={OL} strokeWidth={SW} />
        <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={86} fill="#fff">
          30
        </text>
        <text x={0} y={58} textAnchor="middle" fontFamily={FONT} fontSize={32} fill="#fff">
          TABLET
        </text>
      </Pop>
    </Cam>
  </Svg>
);

// 11 — "bebas" badges + raspberry splash
const BADGES: [string, number][] = [
  ['BEBAS HORMON', 41.92],
  ['BEBAS PEWARNA TIRUAN', 42.77],
  ['BEBAS PERISA TIRUAN', 43.32],
  ['BEBAS FARMASEUTIKAL', 44.32],
];
const C11: React.FC<SP> = ({t, T}) => {
  const rk = ease((T - 45.72) / 0.5);
  return (
    <Svg>
      <rect width={W} height={H} fill="#FFE3EC" />
      <Burst cx={300} cy={980} t={t} cols={['#FFE3EC', '#FFCFDD']} />
      <Cam z={1.0 + ease(t / 5.4) * 0.05}>
        <Bottle x={290} y={980} h={640} t={t} />
        {BADGES.map(([s, at], i) => (
          <Pop key={s} t={T} at={at} x={760} y={480 + i * 190} rot={i % 2 ? 3 : -3}>
            <rect x={-260} y={-62} width={520} height={124} rx={62} fill="#fff" stroke={OL} strokeWidth={SW} />
            <circle cx={-200} cy={0} r={40} fill="#1E9E4A" stroke={OL} strokeWidth={6} />
            <path d="M-220,0 L-204,18 L-178,-16" stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <text x={40} y={14} textAnchor="middle" fontFamily={FONT} fontSize={s.length > 14 ? 34 : 42} fill={OL}>
              {s}
            </text>
          </Pop>
        ))}
        {T > 45.72 && (
          <g>
            {Array.from({length: 10}, (_, i) => {
              const a = (i / 10) * Math.PI * 2;
              const r = rk * (180 + (i % 3) * 60);
              return <circle key={i} cx={540 + Math.cos(a) * r} cy={1480 + Math.sin(a) * r * 0.6} r={22 - (i % 3) * 5} fill="#D6245A" stroke={OL} strokeWidth={5} opacity={1 - clamp((T - 46.47) * 2) * 0.5} />;
            })}
            <g transform={`translate(540,1480) scale(${back((T - 45.72) / 0.35)})`}>
              {/* raspberry */}
              {Array.from({length: 12}, (_, i) => (
                <circle key={i} cx={-40 + (i % 4) * 27} cy={-40 + Math.floor(i / 4) * 30} r={20} fill="#E0306A" stroke={OL} strokeWidth={5} />
              ))}
              <path d="M-30,-70 L0,-90 L30,-70 L0,-60 Z" fill="#3E9E3A" stroke={OL} strokeWidth={5} />
              {/* chewable tablets */}
              {[-160, 160].map((x) => (
                <g key={x} transform={`translate(${x},20) rotate(${x / 8})`}>
                  <ellipse rx={58} ry={40} fill="#FFF0F4" stroke={OL} strokeWidth={6} />
                  <path d="M-34,0 L34,0" stroke="#E7B8C6" strokeWidth={6} />
                </g>
              ))}
              <g transform="translate(0,150)">
                <Label text="PERISA RASPBERRY" bg="#E0306A" fg="#fff" size={46} />
              </g>
            </g>
          </g>
        )}
      </Cam>
    </Svg>
  );
};

// 12 — three benefit icon cards beside the bottle
const BEN: [string, string, number, string][] = [
  ['SELERA MAKAN', '🍽️', 48.02, '#FF7A1A'],
  ['TULANG, GIGI & TUMBESARAN', '🦴', 49.07, '#2D4BC9'],
  ['IMUNITI', '🛡️', 51.62, '#1E9E4A'],
];
const C12: React.FC<SP> = ({t, T}) => (
  <Svg>
    <rect width={W} height={H} fill="#BDE7FF" />
    <Burst cx={760} cy={980} t={t} cols={['#BDE7FF', '#A6DCFA']} />
    <Cam z={1.0 + ease(t / 5.5) * 0.05}>
      <Bottle x={730} y={880} h={600} t={t} />
      {BEN.map(([s, e, at, c], i) => (
        <Pop key={s} t={T} at={at} x={300} y={470 + i * 300} rot={i % 2 ? 4 : -4}>
          <rect x={-240} y={-140} width={480} height={280} rx={36} fill="#fff" stroke={OL} strokeWidth={SW} />
          <circle cx={0} cy={-46} r={72} fill={c} stroke={OL} strokeWidth={7} />
          <text x={0} y={-14} textAnchor="middle" fontSize={84}>
            {e}
          </text>
          <text x={0} y={92} textAnchor="middle" fontFamily={FONT} fontSize={s.length > 14 ? 30 : 44} fill={OL}>
            {s}
          </text>
        </Pop>
      ))}
      <Mascot x={930} y={1190} s={0.45} t={t} col="#2D4BC9" dose="150mg" name="L-LYSINE" seed={0.5} />
    </Cam>
  </Svg>
);

// 13 — CTA: SALE + arrow to the yellow bag, happy foreman, project back on
const C13: React.FC<SP> = ({t, T}) => (
  <Svg>
    <rect width={W} height={H} fill="#FFD93B" />
    <Burst cx={540} cy={860} t={t} cols={['#FFD93B', '#FFC21A']} />
    <Sparkles t={t} />
    <Cam z={1.0 + ease(t / 4.2) * 0.05}>
      <Bottle x={540} y={820} h={760} t={t} />
      <Mandor x={880} y={1560} s={0.55} t={t} expr="happy" arms="thumb" />
      <Pop t={T} at={55.17} x={320} y={1470} rot={-20}>
        <path d="M60,-60 L-40,40 L-40,-10 L-110,-10 L-110,-90 L-40,-90 L-40,-140 Z" fill="#E0262E" stroke={OL} strokeWidth={SW} strokeLinejoin="round" transform={`rotate(-135) translate(${Math.sin(t * 8) * 12},0)`} />
      </Pop>
    </Cam>
  </Svg>
);

// 14 — callback: clean plate, bone in mouth, shocked cat
const C14: React.FC<SP> = ({t, T}) => {
  const shock = T > 59.12;
  return (
    <Svg>
      <Cam z={1.05 + ease(t / 4.9) * 0.1} x={shock ? shake(T, 59.12, 12)[0] : 0}>
        <Kitchen t={t} />
        <MakLina x={820} y={1720} s={1.0} t={t} expr="surprised" talk={talking('L', T)} flip hips={false} />
        <Rayyan x={360} y={1320} s={1.05} t={t} expr="chew" />
        <Table />
        <Plate x={360} y={1290} s={0.9} kind="empty" />
        <Cat x={600} y={1300} s={shock ? 0.7 : 0.6} t={t} mood={shock ? 'shock' : 'side'} />
        {shock && (
          <text x={600} y={880} fontFamily={FONT} fontSize={140} fill="#E0262E" stroke={OL} strokeWidth={8} paintOrder="stroke" transform={`rotate(10 600 880) scale(${back((T - 60.95) / 0.3)})`} style={{transformOrigin: '600px 880px'}}>
            ?!
          </text>
        )}
      </Cam>
      {T > 57.97 && (
        <g transform={`translate(360,860) scale(${back((T - 57.97) / 0.3)}) rotate(-6)`}>
          <Label text="PINGGAN LICIN!" bg="#1E9E4A" fg="#fff" size={56} />
        </g>
      )}
    </Svg>
  );
};


/* ===================== Lyshineo #2 scenes ===================== */
const DefenseSite: React.FC<{t: number; crack: number}> = ({t, crack}) => {
  const ck = clamp((t - crack) / 0.3);
  const st = back((t - crack - 0.1) / 0.25);
  return (
    <g>
      <rect width={W} height={H} fill="#E8606E" />
      {Array.from({length: 9}, (_, i) => (
        <circle key={i} cx={(i * 211) % W} cy={200 + ((i * 377) % 1200)} r={90 + (i % 3) * 50} fill="#F07A86" opacity={0.6} />
      ))}
      <rect x={0} y={1450} width={W} height={470} fill="#B83A4C" />
      {/* defence wall */}
      <g transform="translate(0,760)">
        {Array.from({length: 6}, (_, r) =>
          Array.from({length: 7}, (_, c) => (
            <rect key={`${r}${c}`} x={c * 170 - (r % 2) * 85 - 20} y={r * 110} width={160} height={100} rx={10} fill={r % 2 ? '#7FA8E8' : '#6C98E0'} stroke={OL} strokeWidth={7} />
          )),
        )}
        {ck > 0 && <path d={`M540,0 L${520 - ck * 30},${180 * ck} L${580 + ck * 20},${300 * ck} L${510},${480 * ck} L560,${660 * ck}`} stroke={OL} strokeWidth={16} fill="none" strokeLinejoin="round" />}
        {ck > 0 && <ellipse cx={540} cy={330} rx={ck * 150} ry={ck * 220} fill="#3A1020" stroke={OL} strokeWidth={SW} />}
      </g>
      {/* germs pouring in */}
      {t > crack &&
        Array.from({length: 7}, (_, i) => {
          const u = (t - crack) * 0.9 - i * 0.12;
          if (u < 0) return null;
          const ang = -Math.PI / 2 + (i - 3) * 0.45;
          const r = 60 + u * 520;
          return <Germ key={i} x={540 + Math.cos(ang) * r * 1.3} y={1090 - Math.abs(Math.sin(ang)) * r * 0.4 + u * 120} s={0.7 + (i % 3) * 0.15} t={t} seed={i} col={['#7BC043', '#9ACD32', '#5BAA3A'][i % 3]} />;
        })}
      {/* drizzle */}
      {t > 0.9 && t < 3 && Array.from({length: 24}, (_, i) => {
        const u = ((t * 1.8 + i / 24) % 1);
        return <path key={`r${i}`} d={`M${(i * 97) % 1080},${u * 900} l-10,40`} stroke="#BFE4FF" strokeWidth={6} strokeLinecap="round" opacity={0.7} />;
      })}
      {/* board */}
      <g transform="translate(540,450) rotate(-2)">
        <rect x={-400} y={-150} width={800} height={300} rx={24} fill="#fff" stroke={OL} strokeWidth={SW} />
        <text x={0} y={-50} textAnchor="middle" fontFamily={FONT} fontSize={50} fill={OL}>
          SISTEM PERTAHANAN
        </text>
        <text x={0} y={20} textAnchor="middle" fontFamily={FONT} fontSize={66} fill="#2D4BC9">
          ZAFRI
        </text>
        {t > crack + 0.1 && (
          <g transform={`translate(0,96) rotate(-6) scale(${st})`}>
            <rect x={-170} y={-44} width={340} height={88} rx={12} fill="none" stroke="#E0262E" strokeWidth={10} />
            <text x={0} y={26} textAnchor="middle" fontFamily={FONT} fontSize={70} fill="#E0262E">
              RUNTUH
            </text>
          </g>
        )}
      </g>
    </g>
  );
};

const V1: React.FC<SP> = ({t, T}) => {
  const [sx, sy] = shake(t, 2.55, 24);
  return (
    <Svg>
      <Cam z={1.0 + ease(t / 4.9) * 0.12} x={sx} y={sy} cy={1150}>
        <DefenseSite t={t} crack={2.55} />
        <KaptenImun x={800} y={1330} s={0.9} t={t} expr={t < 2.5 ? 'shout' : 'panic'} talk={talking('K', T)} arms={t < 2.5 ? 'down' : 'up'} />
      </Cam>
    </Svg>
  );
};

const KIDS: [string, number, number][] = [
  ['#FFC928', 0, 1080],
  ['#3E7BE8', 1.7, 1110],
  ['#B05AD8', 3.1, 1060],
  ['#FF7A1A', 4.4, 1120],
];
const Runners: React.FC<{t: number; s?: number}> = ({t, s = 0.75}) => (
  <g>
    {KIDS.map(([c, sd, y], i) => {
      const x = ((t * 260 + i * 300) % 1500) - 200;
      return <Kid key={i} x={x} y={y} s={s} t={t} shirt={c} seed={sd} />;
    })}
  </g>
);

const V2: React.FC<SP> = ({t, T}) => {
  const snz = T - 8.02;
  const [sx, sy] = shake(T, 8.02, 14);
  return (
    <Svg>
      <Cam z={1.04 + ease(t / 6.3) * 0.1} x={sx + Math.sin(t * 0.7) * 10} y={sy} cy={1300}>
        <Field t={t} />
        <Runners t={t} />
        <Ball x={((t * 300) % 1500) - 160} y={1170} r={30} t={t} />
        <Zafri x={330} y={1640} s={1.0} t={t} pose="sit" talk={talking('Z', T)} sneeze={snz} />
        <Abah x={790} y={1760} s={0.95} t={t} pose="stand" expr="worried" talk={talking('A', T)} flip />
      </Cam>
      {snz > 0 && snz < 1.0 && (
        <g transform={`translate(340,860) rotate(-10) scale(${back(snz / 0.2)})`} opacity={clamp((1 - snz) * 3)}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={150} fill="#FFE45A" stroke={OL} strokeWidth={12} paintOrder="stroke">
            ACHOO!
          </text>
          {Array.from({length: 10}, (_, i) => (
            <circle key={i} cx={-120 + (i % 5) * 60 + snz * 80} cy={60 + Math.floor(i / 5) * 40 + snz * 60} r={10} fill="#DFF4FF" stroke={OL} strokeWidth={3} />
          ))}
        </g>
      )}
    </Svg>
  );
};

const V3: React.FC<SP> = ({t, T}) => {
  const [sx, sy] = shake(t, 0.1, 14);
  return (
    <Svg>
      <rect width={W} height={H} fill="#FFC928" />
      <Speed t={t} />
      <Cam z={1.1 + ease(t / 4.8) * 0.12} x={sx} y={sy} cy={1150}>
        <Mandor x={290} y={1640} s={0.95} t={t} expr="shout" arms="walkie" />
        <KaptenImun x={780} y={1300} s={0.9} t={t} expr="shout" talk={talking('K', T)} arms="walkie" flip />
      </Cam>
      {[0, 1, 2].map((i) => {
        const u = (t * 1.6 + i / 3) % 1;
        return <path key={i} d={`M${540 - 30 + u * 60},${430 - u * 80} q${40 + u * 40},60 0,${130 + u * 60}`} stroke={OL} strokeWidth={10} fill="none" opacity={1 - u} strokeLinecap="round" />;
      })}
    </Svg>
  );
};

const Chips: React.FC<{x: number; y: number; s?: number; c?: string; r?: number}> = ({x, y, s = 1, c = '#E0262E', r = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <path d="M-60,-90 L60,-90 L70,90 L-70,90 Z" fill={c} stroke={OL} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-60,-90 L-50,-104 L-30,-90 L-10,-104 L10,-90 L30,-104 L50,-90 L60,-104" stroke={OL} strokeWidth={5} fill="none" />
    <circle cx={0} cy={0} r={34} fill="#FFE45A" stroke={OL} strokeWidth={5} />
    <text x={0} y={60} textAnchor="middle" fontFamily={FONT} fontSize={24} fill="#fff">
      JAJAN
    </text>
  </g>
);
const Soda: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#FF5FA2'}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-50,-90 L50,-90 L38,90 L-38,90 Z" fill={c} stroke={OL} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-56} y={-106} width={112} height={20} rx={8} fill="#fff" stroke={OL} strokeWidth={6} />
    <path d="M10,-106 L30,-170" stroke="#fff" strokeWidth={10} />
    <path d="M10,-106 L30,-170" stroke={OL} strokeWidth={3} />
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={-20 + i * 18} cy={-40 + i * 30} r={6} fill="#fff" opacity={0.7} />
    ))}
  </g>
);

const V4: React.FC<SP> = ({t, T}) => (
  <Svg>
    <Cam z={1.0 + ease(t / 2.9) * 0.12} cy={1150}>
      <rect width={W} height={H} fill="#F49AA6" />
      <path d="M-100,500 Q540,120 1180,500 L1180,1920 L-100,1920 Z" fill="#E87888" stroke={OL} strokeWidth={SW} />
      {[760, 990].map((y, r) => (
        <g key={y}>
          <rect x={80} y={y} width={920} height={26} rx={8} fill="#A9683A" stroke={OL} strokeWidth={7} />
          {[200, 420, 640, 860].map((x, i) =>
            (i + r) % 2 ? <Soda key={x} x={x} y={y - 92} s={0.85} c={['#FF5FA2', '#FF9A2A'][i % 2]} /> : <Chips key={x} x={x} y={y - 92} s={0.85} c={['#E0262E', '#3E7BE8'][r]} />,
          )}
        </g>
      ))}
      <g transform="translate(540,470) rotate(2)">
        <Label text="STOR PERUT" bg="#fff" size={66} />
      </g>
      <g transform="translate(540,1440)">
        <rect x={-340} y={-130} width={680} height={260} rx={14} fill="#C98B4E" stroke={OL} strokeWidth={SW} />
        <g transform="rotate(-3)">
          <rect x={-310} y={-30} width={620} height={110} rx={12} fill="#fff" stroke={OL} strokeWidth={7} />
          <text x={0} y={45} textAnchor="middle" fontFamily={FONT} fontSize={48} fill="#E0262E">
            STOK: JAJAN & AIR MANIS JE
          </text>
        </g>
      </g>
      <Selera x={540} y={1330} s={0.9} t={t} talk={talking('S', T)} />
    </Cam>
  </Svg>
);

const V5: React.FC<SP> = ({t}) => (
  <Svg>
    <Cam z={1.0 + ease(t / 1.9) * 0.1}>
      <rect width={W} height={H} fill="#8A5A2E" />
      {Array.from({length: 8}, (_, i) => (
        <path key={i} d={`M0,${i * 260 + 80} Q540,${i * 260 + 40} 1080,${i * 260 + 90}`} stroke="#7A4E26" strokeWidth={8} fill="none" />
      ))}
      {[
        [330, 900, '#E0262E', -14, 0],
        [600, 1040, '#3E7BE8', 10, 0.15],
        [360, 1250, '#FFC928', 6, 0.3],
      ].map(([x, y, c, r, at], i) => (
        <g key={i} transform={`translate(${x},${y}) scale(${back((t - (at as number)) / 0.3) * 1.6})`}>
          <Chips x={0} y={0} c={c as string} r={r as number} />
        </g>
      ))}
      <g transform={`translate(800,1150) scale(${back((t - 0.45) / 0.3) * 1.5})`}>
        <Soda x={0} y={0} />
      </g>
      <g transform="translate(540,560) rotate(-4)">
        <Label text="JAJAN + AIR MANIS" bg="#fff" size={58} />
      </g>
    </Cam>
  </Svg>
);

const ROUTINE: [string, string, number][] = [
  ['TIDUR CUKUP', '😴', 23.3],
  ['MAKANAN SEIMBANG', '🍱', 24.5],
  ['AKTIVITI FIZIKAL', '⚽', 25.4],
];
const V6: React.FC<SP> = ({t, T}) => (
  <Svg>
    <Cam z={1.0 + ease(t / 5.8) * 0.08} cy={1100}>
      <Clinic t={t} />
      <Board t={t} x={420} y={640}>
        <text x={0} y={-180} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#E0262E">
          SEMAK RUTIN
        </text>
        {ROUTINE.map(([s, e, at], i) => (
          <g key={s} opacity={clamp((T - at) * 4)} transform={`translate(-250,${-80 + i * 120})`}>
            <text x={0} y={20} fontSize={70}>
              {e}
            </text>
            <text x={100} y={18} fontFamily={FONT} fontSize={40} fill={['#2D4BC9', '#1E9E4A', '#E08A10'][i]}>
              {s}
            </text>
          </g>
        ))}
      </Board>
      <Doktor x={330} y={1720} s={0.95} t={t} talk={talking('H', T)} point={0.4 + Math.sin(t * 2) * 0.2} />
      <Abah x={830} y={1760} s={0.8} t={t} expr="worried" flip />
      <Pop t={T} at={25.39} until={26.6} x={830} y={980} rot={6}>
        <circle r={120} fill="#fff" stroke={OL} strokeWidth={SW} />
        <g transform="scale(0.8)">
          <Chips x={0} y={0} />
        </g>
        <path d="M-84,-84 L84,84" stroke="#E0262E" strokeWidth={22} strokeLinecap="round" />
      </Pop>
    </Cam>
  </Svg>
);

const FOODS2: [string, string, number][] = [
  ['IKAN', '🐟', 27.7],
  ['AYAM', '🍗', 28.5],
  ['TELUR', '🥚', 29.05],
  ['SAYUR', '🥬', 29.5],
];
const V7: React.FC<SP> = ({t, T}) => (
  <Svg>
    <Cam z={1.0 + ease(t / 6) * 0.06}>
      <Clinic t={t} />
      <Board t={t} x={540} y={820} s={1.3}>
        <text x={0} y={-180} textAnchor="middle" fontFamily={FONT} fontSize={48} fill="#1E9E4A">
          LAUK SEBENAR
        </text>
        {FOODS2.map(([n, e, at], i) => {
          if (T < at) return null;
          const k = back((T - at) / 0.3);
          return (
            <g key={n} transform={`translate(${-160 + (i % 2) * 320},${-90 + Math.floor(i / 2) * 175}) scale(${k})`}>
              <text x={0} y={30} textAnchor="middle" fontSize={110}>
                {e}
              </text>
              <text x={0} y={100} textAnchor="middle" fontFamily={FONT} fontSize={44} fill={OL}>
                {n}
              </text>
            </g>
          );
        })}
      </Board>
      <Pop t={T} at={30.37} x={540} y={1230} rot={-4}>
        <Label text="DEMAM BERPANJANGAN? JUMPA DOKTOR" bg="#E0262E" fg="#fff" size={38} />
      </Pop>
    </Cam>
  </Svg>
);

const V8: React.FC<SP> = ({t}) => (
  <Svg>
    <rect width={W} height={H} fill="#FFE08A" />
    <Burst cx={540} cy={960} t={t} cols={['#FFE08A', '#FFD25A']} />
    <Cam z={1.0 + ease(t / 2.9) * 0.08}>
      <g transform="translate(540,980) scale(2.1)">
        <Plate x={0} y={0} kind="full" fish drop={clamp(t / 1.4)} />
      </g>
      <g transform="translate(540,520) rotate(-3)">
        <Label text="NASI + IKAN + SAYUR + TELUR" bg="#fff" size={46} />
      </g>
    </Cam>
  </Svg>
);

const MASC2 = [
  {col: '#2D4BC9', dose: '150mg', name: 'L-LYSINE', at: 40.45},
  {col: '#3FB4F0', dose: '100mg', name: 'CALCIUM', at: 41.81},
  {col: '#6B3FB8', dose: '3mg', name: 'ZINC', at: 43.17},
];
const V9: React.FC<SP> = ({t, T}) => (
  <Svg>
    <rect width={W} height={H} fill="#FFD93B" />
    <Burst cx={540} cy={820} t={t} cols={['#FFD93B', '#FFC21A']} />
    <Sparkles t={t} />
    <Cam z={1.0 + ease(t / 10) * 0.05} cy={900}>
      <Bottle x={540} y={760} h={820} t={t} at={0.05} />
      {MASC2.map((m, i) => {
        if (T < m.at) return null;
        const k = ease((T - m.at) / 0.4);
        return (
          <g key={m.name} transform={`translate(0,${(1 - k) * -700})`}>
            <Mascot x={[210, 540, 870][i]} y={1540} s={0.95} t={t} col={m.col} dose={m.dose} name={m.name} seed={i} />
          </g>
        );
      })}
      <Pop t={T} at={37.91} x={210} y={450} rot={-8}>
        <circle r={120} fill="#E0262E" stroke={OL} strokeWidth={SW} />
        <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={86} fill="#fff">
          30
        </text>
        <text x={0} y={58} textAnchor="middle" fontFamily={FONT} fontSize={32} fill="#fff">
          TABLET
        </text>
      </Pop>
      <Pop t={T} at={39.15} x={870} y={450} rot={8}>
        <circle r={115} fill="#E0306A" stroke={OL} strokeWidth={SW} />
        {Array.from({length: 9}, (_, i) => (
          <circle key={i} cx={-26 + (i % 3) * 26} cy={-50 + Math.floor(i / 3) * 24} r={15} fill="#FF5C8A" stroke={OL} strokeWidth={4} />
        ))}
        <text x={0} y={62} textAnchor="middle" fontFamily={FONT} fontSize={28} fill="#fff">
          RASPBERRY
        </text>
      </Pop>
      <Pop t={T} at={44.71} x={870} y={700} rot={10}>
        <circle r={95} fill="#FF7A1A" stroke={OL} strokeWidth={SW} />
        <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={38} fill="#fff">
          + VIT
        </text>
        <text x={0} y={50} textAnchor="middle" fontFamily={FONT} fontSize={50} fill="#fff">
          D3
        </text>
      </Pop>
    </Cam>
  </Svg>
);

const BADGES2: [string, number][] = [
  ['BEBAS HORMON', 45.6],
  ['BEBAS PEWARNA TIRUAN', 46.45],
  ['BEBAS PERISA TIRUAN', 47.0],
  ['BEBAS FARMASEUTIKAL', 47.95],
];
const V10: React.FC<SP> = ({t, T}) => (
  <Svg>
    <rect width={W} height={H} fill="#FFE3EC" />
    <Burst cx={300} cy={980} t={t} cols={['#FFE3EC', '#FFCFDD']} />
    <Cam z={1.0 + ease(t / 4) * 0.05}>
      <Bottle x={290} y={980} h={640} t={t} />
      {BADGES2.map(([s, at], i) => (
        <Pop key={s} t={T} at={at} x={760} y={480 + i * 190} rot={i % 2 ? 3 : -3}>
          <rect x={-260} y={-62} width={520} height={124} rx={62} fill="#fff" stroke={OL} strokeWidth={SW} />
          <circle cx={-200} cy={0} r={40} fill="#1E9E4A" stroke={OL} strokeWidth={6} />
          <path d="M-220,0 L-204,18 L-178,-16" stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x={40} y={14} textAnchor="middle" fontFamily={FONT} fontSize={s.length > 14 ? 34 : 42} fill={OL}>
            {s}
          </text>
        </Pop>
      ))}
    </Cam>
  </Svg>
);

const BEN2: [string, string, number, string][] = [
  ['IMUNITI', '🛡️', 50.2, '#1E9E4A'],
  ['SELERA MAKAN', '🍽️', 51.0, '#FF7A1A'],
  ['TULANG & GIGI', '🦴', 52.7, '#2D4BC9'],
];
const V11: React.FC<SP> = ({t, T}) => (
  <Svg>
    <rect width={W} height={H} fill="#BDE7FF" />
    <Burst cx={760} cy={980} t={t} cols={['#BDE7FF', '#A6DCFA']} />
    <Cam z={1.0 + ease(t / 5.4) * 0.05}>
      <Bottle x={730} y={880} h={600} t={t} />
      {BEN2.map(([s, e, at, c], i) => (
        <Pop key={s} t={T} at={at} x={300} y={470 + i * 300} rot={i % 2 ? 4 : -4}>
          <rect x={-240} y={-140} width={480} height={280} rx={36} fill="#fff" stroke={OL} strokeWidth={SW} />
          <circle cx={0} cy={-46} r={72} fill={c} stroke={OL} strokeWidth={7} />
          <text x={0} y={-14} textAnchor="middle" fontSize={84}>
            {e}
          </text>
          <text x={0} y={92} textAnchor="middle" fontFamily={FONT} fontSize={44} fill={OL}>
            {s}
          </text>
        </Pop>
      ))}
      <KaptenImun x={900} y={1250} s={0.4} t={t} expr="happy" arms="up" />
    </Cam>
  </Svg>
);

const V12: React.FC<SP> = ({t, T}) => (
  <Svg>
    <rect width={W} height={H} fill="#FFD93B" />
    <Burst cx={540} cy={860} t={t} cols={['#FFD93B', '#FFC21A']} />
    <Sparkles t={t} />
    <Cam z={1.0 + ease(t / 4.3) * 0.05}>
      <Bottle x={540} y={820} h={760} t={t} />
      <KaptenImun x={880} y={1560} s={0.5} t={t} expr="happy" arms="up" />
      <Pop t={T} at={57.15} x={320} y={1470} rot={-20}>
        <path d="M60,-60 L-40,40 L-40,-10 L-110,-10 L-110,-90 L-40,-90 L-40,-140 Z" fill="#E0262E" stroke={OL} strokeWidth={SW} strokeLinejoin="round" transform={`rotate(-135) translate(${Math.sin(t * 8) * 12},0)`} />
      </Pop>
    </Cam>
  </Svg>
);

const V13: React.FC<SP> = ({t, T}) => {
  const zx = 1180 - ((t * 330) % 1500);
  return (
    <Svg>
      <Cam z={1.05 + ease(t / 6.3) * 0.08} cy={1300}>
        <Field t={t} />
        <Runners t={t} s={0.6} />
        <Ball x={zx - 150} y={1350} r={38} t={t} />
        <Zafri x={zx} y={1400} s={0.7} t={t} pose="run" flip />
        <Abah x={300} y={1800} s={0.85} t={t} pose="sit" expr="pant" talk={talking('A', T)} />
      </Cam>
      {T > 63.2 && (
        <g transform={`translate(560,700) scale(${back((T - 63.2) / 0.3)}) rotate(-5)`}>
          <Label text="ABAH PULAK NAK PENGSAN!" bg="#E0262E" fg="#fff" size={50} />
        </g>
      )}
    </Svg>
  );
};

const PLAN: [number, number, React.FC<SP>][] = [
  [0, 4.9, V1],
  [4.9, 11.25, V2],
  [11.25, 16.05, V3],
  [16.05, 18.95, V4],
  [18.95, 20.8, V5],
  [20.8, 26.6, V6],
  [26.6, 32.65, V7],
  [32.65, 35.55, V8],
  [35.55, 45.5, V9],
  [45.5, 49.45, V10],
  [49.45, 54.9, V11],
  [54.9, 59.2, V12],
  [59.2, 99, V13],
];

/* ---------- top pills ---------- */
const PILLS: [number, number, string, string][] = [
  [0.2, 6.6, 'ANAK CEPAT LEMAH?', '#E0262E'],
  [6.6, 11.25, 'DEMAM LAGI?', '#E0262E'],
  [16.05, 20.8, 'STOR PERUT · STOK: JAJAN JE', '#E0262E'],
  [20.8, 32.65, 'SEMAK RUTIN HARIAN', '#2D4BC9'],
  [35.55, 45.5, '30 TABLET KUNYAH · RASPBERRY', '#E0262E'],
  [49.45, 54.9, 'IMUNITI · SELERA · TUMBESARAN', '#1E9E4A'],
  [54.9, 59.2, 'TEKAN BEG KUNING', '#E0262E'],
];
const TopPill: React.FC<{t: number}> = ({t}) => {
  const p = PILLS.find(([a, b]) => t >= a && t < b);
  if (!p) return null;
  const k = back((t - p[0]) / 0.3);
  return (
    <div style={{position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          transform: `scale(${k}) rotate(-2deg)`,
          background: '#fff',
          color: p[3],
          fontFamily: FONT,
          fontSize: 54,
          padding: '14px 34px 6px',
          borderRadius: 24,
          border: `${SW}px solid ${OL}`,
          boxShadow: `8px 10px 0 ${OL}`,
          whiteSpace: 'nowrap',
        }}
      >
        {p[2]}
      </div>
    </div>
  );
};

/* ---------- captions: ≤3 words, Luckiest Guy, black outline ---------- */
const KEY = /^(kuman|askar|zink|demam|bersin|penat|kalsium|l-lysine|jajan|manis|tidur|doktor|ikan|ayam|telur|sayur|lyshineo|150mg|100mg|3mg|d3|raspberry|kunyah|hormon|imuniti|selera|tumbesaran|kuning|pengsan)$/i;
type Phrase = {words: Cap[]; start: number; end: number};
const PHRASES: Phrase[] = (() => {
  const out: Phrase[] = [];
  let cur: Cap[] = [];
  CAPS.forEach((w, i) => {
    const prev = CAPS[i - 1];
    if (cur.length && (cur.length >= 3 || w.seg !== prev.seg || w.start - prev.end > 0.35)) {
      out.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end});
      cur = [];
    }
    cur.push(w);
  });
  if (cur.length) out.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end});
  return out.map((p, i) => ({...p, end: Math.min((out[i + 1]?.start ?? p.end + 0.6) - 0.02, p.end + 0.6)}));
})();
const NAMES: Record<string, string> = {K: 'KAPTEN IMUN', A: 'ABAH', Z: 'ZAFRI', S: 'PEKERJA STOR', H: 'DOKTOR HANI'};
const Captions: React.FC<{t: number}> = ({t}) => {
  const p = PHRASES.find((x) => t >= x.start - 0.05 && t <= x.end);
  if (!p) return null;
  const who = p.words[0].who;
  const k = back((t - p.start + 0.05) / 0.2);
  return (
    <div style={{position: 'absolute', top: 1320, left: 40, right: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, transform: `scale(${0.8 + k * 0.2})`}}>
      {NAMES[who] && (
        <div style={{fontFamily: FONT, fontSize: 30, color: '#fff', background: OL, padding: '6px 16px 0', borderRadius: 10}}>{NAMES[who]}</div>
      )}
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 22px'}}>
        {p.words.map((w, i) => {
          const on = t >= w.start - 0.03;
          const key = KEY.test(w.text);
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT,
                fontSize: 86,
                lineHeight: 1.1,
                color: key ? '#FFD93B' : '#fff',
                WebkitTextStroke: `14px ${OL}`,
                paintOrder: 'stroke fill',
                opacity: on ? 1 : 0.45,
                transform: `scale(${on && t < w.start + 0.12 ? 1.12 : 1})`,
                display: 'inline-block',
                textTransform: 'uppercase',
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const Lyshineo2Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = unwarp(f / fps);
  const idx = PLAN.findIndex(([a, b]) => t >= a && t < b);
  const [a, b, Scene] = PLAN[Math.max(0, idx)];
  const cut = Math.max(0, 1 - (t - a) / 0.12);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Scene t={t - a} d={Math.min(b, LYSHINEO_S) - a} T={t} />
      <AbsoluteFill style={{background: '#fff', opacity: a > 0 ? cut * 0.6 : 0}} />
      <TopPill t={t} />
      <Captions t={t} />
      {t >= 35.55 && t < 59.2 && (
        <div style={{position: 'absolute', bottom: 70, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 26, color: '#fff', textShadow: `0 0 6px ${OL}, 0 2px 4px ${OL}`}}>
          Makanan tambahan. Kesan berbeza bagi setiap individu.
        </div>
      )}
      {t >= 54.9 && t < 59.2 && (
        <>
          <div style={{position: 'absolute', left: 70, top: 1530}}>
            <div style={{transform: `translateY(${Math.sin(t * 6) * 6}px) scale(${back((t - 57.15) / 0.3)})`}}>
              <BeliBag size={190} />
            </div>
          </div>
          <div style={{position: 'absolute', left: 700, top: 380, transform: `rotate(${12 + Math.sin(t * 3) * 3}deg) scale(${back((t - 55.0) / 0.3)})`, background: '#E0262E', color: '#fff', fontFamily: FONT, fontSize: 70, padding: '14px 30px 4px', borderRadius: 16, border: `${SW}px solid ${OL}`, boxShadow: `8px 10px 0 ${OL}`}}>SALE</div>
        </>
      )}
      <Audio src={staticFile('lyshineo2/audio.mp3')} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
    </AbsoluteFill>
  );
};
