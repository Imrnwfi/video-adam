// Algebra3 — cartoon-body-factory style: "Kilang Otak Nabila" for Kuasai Algebra FastMaths.
// Our own cast (workers, Mandor Otak, Nabila). Real book cover + the user's 2 review screenshots (avatars pixelated).
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import captions from './captions-algebra3.json';
import {OL, SW, Tube} from './lys/art';
import {MandorOtak, Nabila, Worker} from './alg3/art';
import {Handle3} from './s3/ui3';
import {BeliBag} from './s3/art-mg';

export const ALGEBRA3_S = 60.7;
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
const FONT = 'Luckiest Guy';
const wt = (seg: number, word: string, n = 0) => {
  const m = CAPS.filter((w) => w.seg === seg && w.text.toLowerCase().replace(/[^a-z0-9%]/g, '').startsWith(word));
  return (m[n] ?? m[0] ?? CAPS.find((w) => w.seg === seg)!).start;
};
const GRN = '#1E9E4A';
const RED = '#E0262E';

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    {children}
  </svg>
);
const Cam: React.FC<{z?: number; x?: number; y?: number; cx?: number; cy?: number; children: React.ReactNode}> = ({z = 1, x = 0, y = 0, cx = 540, cy = 960, children}) => (
  <g transform={`translate(${cx + x},${cy + y}) scale(${z}) translate(${-cx},${-cy})`}>{children}</g>
);
const shake = (t: number, at: number, amp = 18, dur = 0.45) => {
  const k = t - at;
  if (k < 0 || k > dur) return [0, 0];
  const a = amp * (1 - k / dur);
  return [Math.sin(k * 90) * a, Math.cos(k * 77) * a];
};
const Pop: React.FC<{t: number; at: number; until?: number; children: React.ReactNode; x: number; y: number; rot?: number}> = ({t, at, until = 999, children, x, y, rot = 0}) => {
  if (t < at || t > until) return null;
  const k = back((t - at) / 0.3);
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`}>{children}</g>;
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
const HPop: React.FC<{t: number; at: number; style?: React.CSSProperties; children: React.ReactNode}> = ({t, at, style, children}) =>
  t < at ? null : <div style={{position: 'absolute', transform: `scale(${back((t - at) / 0.3)})`, ...style}}>{children}</div>;
const Chip: React.FC<{text: string}> = ({text}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 14, background: '#fff', border: `${SW}px solid ${OL}`, borderRadius: 20, padding: '10px 26px 4px 14px', boxShadow: `8px 10px 0 ${OL}`, fontFamily: FONT, fontSize: 48, color: OL, whiteSpace: 'nowrap'}}>
    <span style={{width: 54, height: 54, borderRadius: 12, background: GRN, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, marginTop: -6, border: `5px solid ${OL}`}}>✓</span>
    {text}
  </div>
);

/* ---------- factory background ---------- */
const Factory: React.FC<{t: number; alarm?: number; green?: number; sign?: string; signBg?: string}> = ({t, alarm = 0, green = 0, sign = 'STOR NOMBOR NABILA', signBg = '#fff'}) => {
  const fl = alarm > 0 ? (Math.sin(t * 14) > 0 ? 1 : 0.3) : 0;
  return (
    <g>
      <rect width={W} height={H} fill={green ? '#BDE7B0' : '#F3C6D6'} />
      {Array.from({length: 8}, (_, i) => (
        <circle key={i} cx={(i * 233) % W} cy={260 + ((i * 331) % 900)} r={80 + (i % 3) * 40} fill={green ? '#D2F0C8' : '#F8D6E2'} />
      ))}
      {/* pipes */}
      <Tube d="M-20,330 L1100,330" w={30} col="#8FA3C8" />
      <Tube d="M150,330 L150,1300" w={24} col="#8FA3C8" />
      <Tube d="M930,330 L930,1300" w={24} col="#8FA3C8" />
      {[250, 540, 830].map((x) => (
        <g key={x} transform={`translate(${x},330)`}>
          <circle r={26} fill="#C9D4EA" stroke={OL} strokeWidth={7} />
          <path d={`M0,0 L${Math.cos(t * 2 + x) * 18},${Math.sin(t * 2 + x) * 18}`} stroke={OL} strokeWidth={6} />
        </g>
      ))}
      {/* floor */}
      <rect x={0} y={1300} width={W} height={620} fill={green ? '#7CC46A' : '#B98AA8'} />
      <path d="M0,1300 L1080,1300" stroke={OL} strokeWidth={SW} />
      {Array.from({length: 12}, (_, i) => (
        <path key={i} d={`M${i * 100 - ((t * 40) % 100)},1300 L${i * 100 - 260 - ((t * 40) % 100)},1920`} stroke={green ? '#6AB458' : '#A87898'} strokeWidth={6} />
      ))}
      {/* sign */}
      <g transform="translate(540,470) rotate(-2)">
        <rect x={-400} y={-74} width={800} height={148} rx={22} fill={OL} transform="translate(8,10)" />
        <rect x={-400} y={-74} width={800} height={148} rx={22} fill={signBg} stroke={OL} strokeWidth={SW} />
        <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontSize={sign.length > 18 ? 58 : 66} fill={signBg === '#fff' ? '#2D4BC9' : '#fff'}>
          {sign}
        </text>
      </g>
      {/* alarm light */}
      {alarm > 0 && (
        <>
          <g transform="translate(540,600)">
            <rect x={-50} y={-10} width={100} height={30} rx={6} fill="#555" stroke={OL} strokeWidth={6} />
            <path d="M-40,-10 Q-40,-80 0,-82 Q40,-80 40,-10 Z" fill={RED} stroke={OL} strokeWidth={7} />
            <g transform={`rotate(${t * 400})`} opacity={0.5 * alarm}>
              <path d="M0,-46 L900,-300 L900,200 Z" fill="#FF3B3B" />
              <path d="M0,-46 L-900,200 L-900,-300 Z" fill="#FF3B3B" />
            </g>
          </g>
          <rect width={W} height={H} fill="#FF2020" opacity={0.18 * fl * alarm} />
        </>
      )}
    </g>
  );
};
const Shelf: React.FC<{x: number; y: number; boxes: [string, number][]; t: number}> = ({x, y, boxes, t}) => (
  <g transform={`translate(${x},${y})`}>
    <Tube d="M0,0 L0,-560" w={18} col="#B07A4A" />
    <Tube d="M720,0 L720,-560" w={18} col="#B07A4A" />
    <Tube d="M0,-260 L720,-260" w={18} col="#B07A4A" />
    <Tube d="M0,-10 L720,-10" w={18} col="#B07A4A" />
    {boxes.map(([n, at], i) => {
      const k = back((t - at) / 0.3);
      if (t < at) return null;
      return (
        <g key={i} transform={`translate(${110 + i * 250},-290) scale(${k})`}>
          <rect x={-80} y={-130} width={160} height={130} rx={10} fill="#E0A96A" stroke={OL} strokeWidth={SW} />
          <text x={0} y={-30} textAnchor="middle" fontFamily={FONT} fontSize={86} fill={OL}>
            {n}
          </text>
        </g>
      );
    })}
  </g>
);

const BookImg: React.FC<{x: number; y: number; h: number; rot?: number}> = ({x, y, h, rot = 0}) => {
  const w = (h * 1119) / 1368;
  return <image href={staticFile('algebra3/book.png')} x={x - w / 2} y={y - h / 2} width={w} height={h} transform={`rotate(${rot},${x},${y})`} />;
};

/* ---------- scenes ---------- */
type SP = {t: number; T: number};

// 1 — calm number store, tracking pan
const S1: React.FC<SP> = ({t, T}) => {
  const n = [wt(0, '1'), wt(0, '2'), wt(0, '3')];
  return (
    <Svg>
      <Cam z={1.05} x={40 - 80 * ease(T / 5)} cy={1000}>
        <Factory t={t} />
        <Shelf x={180} y={1290} boxes={[['1', n[0]], ['2', n[1]], ['3', n[2]]]} t={T} />
        {n.map((at, i) =>
          T < at ? <Worker key={i} x={-120 + (T / at) * (290 + i * 250)} y={1760} s={0.9} t={t} col={['#5CC8F0', '#FF9F43', '#9B7BFF'][i]} pose="carry" box={String(i + 1)} seed={i} /> : <Worker key={i} x={290 + i * 250} y={1760} s={0.9} t={t} col={['#5CC8F0', '#FF9F43', '#9B7BFF'][i]} pose="happy" seed={i} />
        )}
      </Cam>
    </Svg>
  );
};

// 2 — red letter drops, siren
const S2: React.FC<SP> = ({t, T}) => {
  const land = wt(1, 'surat') + 0.25;
  const drop = ease((T - wt(1, 'surat') + 0.2) / 0.5);
  const siren = wt(1, 'terus');
  const [sx, sy] = T > siren ? shake(T, siren, 26, 2) : [0, 0];
  const zoom = T < siren ? 1 + 0.35 * ease((T - land) / 0.3) : 1.05;
  return (
    <Svg>
      <Cam z={zoom} x={sx} y={sy} cy={860}>
        <Factory t={t} alarm={T > siren ? 1 : 0} />
        <Shelf x={180} y={1290} boxes={[['1', 0], ['2', 0], ['3', 0]]} t={T} />
        {[0, 1, 2].map((i) => (
          <Worker key={i} x={290 + i * 250} y={1760} s={0.9} t={t} col={['#5CC8F0', '#FF9F43', '#9B7BFF'][i]} pose="stand" panic={T > siren} seed={i} />
        ))}
        <g transform={`translate(540,${-300 + drop * 1160}) rotate(${(1 - drop) * 30 - 4})`}>
          <rect x={-300} y={-180} width={600} height={360} rx={16} fill="#FFF4E8" stroke={OL} strokeWidth={SW} />
          <rect x={-300} y={-180} width={600} height={70} rx={16} fill={RED} stroke={OL} strokeWidth={SW} />
          <text x={0} y={-130} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#fff">
            SURAT ARAHAN
          </text>
          <text x={0} y={-30} textAnchor="middle" fontFamily={FONT} fontSize={60} fill={RED}>
            CARI NILAI x!
          </text>
          <text x={0} y={70} textAnchor="middle" fontFamily="Kalam" fontWeight={700} fontSize={64} fill="#1F3A8A">
            {'(3x−1)/(x+2) = ½'}
          </text>
        </g>
      </Cam>
      <Pop t={T} at={siren + 0.1} x={540} y={760} rot={-3}>
        <Label text="KECEMASAN ALGEBRA!" bg={RED} fg="#fff" size={66} />
      </Pop>
    </Svg>
  );
};

// 3 — chaos: runner, tripper over cable, foreman faints
const S3: React.FC<SP> = ({t, T}) => {
  const run0 = wt(2, 'kembangan');
  const trip = wt(2, 'tersadung');
  const mand = wt(2, 'mandor');
  const faint = wt(2, 'pengsan');
  const zoomK = ease((T - mand) / 0.4);
  const [sx, sy] = shake(T, faint + 0.25, 20);
  const runX = 760 - (T - run0) * 520;
  const tripK = clamp((T - trip) / 0.25);
  return (
    <Svg>
      <Cam z={1 + zoomK * 0.5} x={sx - zoomK * 130} y={sy - zoomK * 180} cy={1200}>
        <Factory t={t} alarm={1} sign="PAPAN TANDA: ZON ALGEBRA" />
        {/* cable */}
        <path d="M-20,1790 Q300,1730 520,1810 T1100,1770" stroke={OL} strokeWidth={30} fill="none" />
        <path d="M-20,1790 Q300,1730 520,1810 T1100,1770" stroke="#2DBE6C" strokeWidth={14} fill="none" />
        <g transform="translate(250,1870) rotate(-3)">
          <Label text="PERSAMAAN LINEAR" bg="#2DBE6C" fg="#fff" size={34} pad={18} />
        </g>
        {T < run0 + 2.2 && <Worker x={runX} y={1700} s={0.85} t={t} col="#5CC8F0" name="KEMBANGAN" pose="run" flip seed={1} />}
        {T >= trip ? (
          <g transform={`translate(${560 + tripK * 140},${1760 + tripK * 30})`}>
            <Worker x={0} y={0} s={0.85} t={t} col="#FF9F43" pose="trip" seed={2} />
            <g transform="translate(-40,90)">
              <Label text="PEMFAKTORAN" size={34} pad={18} />
            </g>
          </g>
        ) : (
          <Worker x={320 + Math.max(0, T - run0 - 0.8) * 200} y={1760} s={0.85} t={t} col="#FF9F43" name="PEMFAKTORAN" pose={T > run0 + 0.8 ? 'run' : 'stand'} panic seed={2} />
        )}
        <MandorOtak x={860} y={1250} s={0.8} t={t} expr={T > faint ? 'ko' : 'panic'} arms={T > faint ? 'down' : 'up'} lying={T > faint ? ease((T - faint) / 0.35) * 0.95 : 0} />
      </Cam>
    </Svg>
  );
};

// 4 — Nabila at desk, blank workbook
const S4: React.FC<SP> = ({t, T}) => {
  const z = 1 + 0.06 * ease(t / 5);
  return (
    <Svg>
      <Cam z={z} cy={1000}>
        <rect width={W} height={H} fill="#BFD8F5" />
        <rect x={0} y={0} width={W} height={1260} fill="#CFE2F8" />
        {/* window */}
        <g transform="translate(820,560)">
          <rect x={-180} y={-220} width={360} height={380} fill="#2B3A6B" stroke={OL} strokeWidth={SW} />
          <circle cx={80} cy={-120} r={40} fill="#FFF2B0" />
          <path d="M0,-220 L0,160 M-180,-30 L180,-30" stroke={OL} strokeWidth={SW} />
        </g>
        {/* lamp */}
        <path d="M140,1250 L180,900 L300,860" stroke={OL} strokeWidth={14} fill="none" />
        <path d="M260,830 L380,820 L360,920 Z" fill="#FFC928" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
        <Nabila x={540} y={1000} s={1.15} t={t} expr="pasrah" hands="head" />
        {/* desk */}
        <rect x={-20} y={1260} width={W + 40} height={80} fill="#A0703F" stroke={OL} strokeWidth={SW} />
        <rect x={-20} y={1335} width={W + 40} height={600} fill="#7A5230" stroke={OL} strokeWidth={SW} />
        {/* blank workbook */}
        <g transform="translate(540,1250) rotate(-3)">
          <path d="M-260,0 L0,10 L260,0 L250,-150 L0,-140 L-250,-150 Z" fill="#fff" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M0,10 L0,-140" stroke={OL} strokeWidth={6} />
          <text x={-130} y={-80} textAnchor="middle" fontFamily="Kalam" fontWeight={700} fontSize={36} fill="#1F3A8A">
            x = ?
          </text>
        </g>
      </Cam>
      <Pop t={T} at={wt(3, 'bunyi') + 0.3} x={300} y={600} rot={-4}>
        <g>
          <path d="M-200,-80 Q-200,-130 -150,-130 L150,-130 Q200,-130 200,-80 L200,20 Q200,70 150,70 L-40,70 L-90,130 L-80,70 L-150,70 Q-200,70 -200,20 Z" fill="#fff" stroke={OL} strokeWidth={SW} />
          <text x={0} y={-12} textAnchor="middle" fontFamily={FONT} fontSize={46} fill={OL}>
            MACAM MANA NI...
          </text>
        </g>
      </Pop>
    </Svg>
  );
};

// 5 — rescue: door opens, book descends to control desk
const S5: React.FC<SP> = ({t, T}) => {
  const open = ease((T - wt(4, 'nasib')) / 0.7);
  const bk = wt(4, 'buku') - 0.3;
  const dk = clamp((T - bk) / 0.6);
  const by = -300 + ease(dk) * 1150 - Math.sin(clamp((T - bk - 0.6) / 0.35) * Math.PI) * 40;
  return (
    <Svg>
      <Cam z={1.04 + 0.08 * ease(t / 4)} cy={1100}>
        <Factory t={t} sign="PASUKAN PENYELAMAT!" signBg="#2D4BC9" />
        {/* door + light */}
        <g transform="translate(540,1300)">
          <rect x={-300} y={-640} width={600} height={640} fill="#FFF4B0" opacity={open} />
          <g opacity={open * 0.6}>
            {Array.from({length: 9}, (_, i) => (
              <path key={i} d={`M0,-320 L${-700 + i * 175},640 L${-620 + i * 175},640 Z`} fill="#FFE45A" />
            ))}
          </g>
          <rect x={-300 - open * 290} y={-640} width={300} height={640} fill="#8FA3C8" stroke={OL} strokeWidth={SW} />
          <rect x={0 + open * 290} y={-640} width={300} height={640} fill="#8FA3C8" stroke={OL} strokeWidth={SW} />
        </g>
        {/* control desk */}
        <rect x={250} y={1300} width={580} height={130} rx={18} fill="#4A5A80" stroke={OL} strokeWidth={SW} />
        {[330, 430, 650, 750].map((x, i) => (
          <circle key={x} cx={x} cy={1365} r={22} fill={['#FF5A5A', '#FFD93B', '#5CDB6E', '#5CC8F0'][i]} stroke={OL} strokeWidth={6} />
        ))}
        {T > bk && <BookImg x={540} y={by} h={560} rot={Math.sin(t * 2) * 2} />}
        <Worker x={140} y={1820} s={0.8} t={t} col="#5CC8F0" pose="happy" seed={1} />
        <Worker x={940} y={1820} s={0.8} t={t} col="#FF9F43" pose="happy" seed={2} />
      </Cam>
    </Svg>
  );
};

// 6 — five zones turn green
const ZONES: [string, string][] = [
  ['ASAS & OPERASI', 'asas'],
  ['PECAHAN', 'pecahan'],
  ['KEMBANGAN', 'kembangan'],
  ['PEMFAKTORAN', 'pemfaktoran'],
  ['PERSAMAAN LINEAR', 'linear'],
];
const S6: React.FC<SP> = ({t, T}) => (
  <Svg>
    <Cam z={1} y={-60 * ease((T - wt(5, 'asas')) / 4)} cy={960}>
      <rect width={W} height={H} fill="#F3C6D6" />
      {ZONES.map(([z, k], i) => {
        const at = wt(5, k);
        const on = T >= at;
        const g = back((T - at) / 0.3);
        const y = 560 + i * 170;
        return (
          <g key={z} transform={`translate(540,${y})`}>
            <rect x={-480} y={-70} width={960} height={140} rx={22} fill={OL} transform="translate(8,10)" />
            <rect x={-480} y={-70} width={960} height={140} rx={22} fill={on ? '#5CDB6E' : '#FF8A8A'} stroke={OL} strokeWidth={SW} />
            {!on && <path d="M-300,-30 l40,50 l30,-40 l50,60 M120,-40 l-30,60 l40,10" stroke={OL} strokeWidth={6} fill="none" opacity={0.5} />}
            <text x={-420} y={22} fontFamily={FONT} fontSize={56} fill={OL}>
              {`${i + 1}. ${z}`}
            </text>
            <g transform={`translate(400,0) scale(${on ? g : 1})`}>
              <circle r={46} fill={on ? '#fff' : '#FFD0D0'} stroke={OL} strokeWidth={7} />
              <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontSize={60} fill={on ? GRN : RED}>
                {on ? '✓' : '!'}
              </text>
            </g>
          </g>
        );
      })}
      <Worker x={200} y={1820} s={0.75} t={t} col="#5CC8F0" pose={T > wt(5, 'linear') ? 'happy' : 'stand'} seed={1} />
      <MandorOtak x={780} y={1880} s={0.6} t={t} expr={T > wt(5, 'linear') ? 'grin' : 'panic'} arms={T > wt(5, 'linear') ? 'thumb' : 'down'} />
      <Worker x={480} y={1840} s={0.75} t={t} col="#9B7BFF" pose={T > wt(5, 'kembangan') ? 'happy' : 'stand'} seed={3} />
    </Cam>
  </Svg>
);

// 7 — review a**n + phone tutorial with a teacher
const Review: React.FC<{src: string; iw: number; ih: number; x: number; y: number; w: number; k: number; from: number; hl?: [number, number, number, number, number][]; T: number}> = ({src, iw, ih, x, y, w, k, from, hl = [], T}) => {
  if (k <= 0) return null;
  const s = w / iw;
  return (
    <div style={{position: 'absolute', left: x + (1 - ease(k)) * from, top: y, width: w, border: `${SW}px solid ${OL}`, borderRadius: 24, overflow: 'hidden', boxShadow: `10px 12px 0 ${OL}`}}>
      <Img src={staticFile(src)} style={{width: w, height: ih * s, display: 'block'}} />
      {hl.map(([x0, y0, x1, y1, at], i) => {
        const h = clamp((T - at) / 0.35);
        return h > 0 ? <div key={i} style={{position: 'absolute', left: x0 * s, top: y0 * s, width: (x1 - x0) * s * h, height: (y1 - y0) * s, background: 'rgba(255,217,59,0.45)', borderBottom: '5px solid #FFD93B'}} /> : null;
      })}
    </div>
  );
};
const S7: React.FC<SP> = ({t, T}) => {
  const ph = ease((T - wt(6, 'buka') + 0.3) / 0.4);
  return (
    <>
      <Svg>
        <Cam z={1 + 0.05 * ease(t / 8)}>
          <rect width={W} height={H} fill="#BDE7B0" />
          {Array.from({length: 8}, (_, i) => (
            <circle key={i} cx={(i * 233) % W} cy={260 + ((i * 331) % 1400)} r={80 + (i % 3) * 40} fill="#D2F0C8" />
          ))}
        </Cam>
      </Svg>
      <Review src="algebra3/rev2.jpg" iw={1320} ih={306} x={50} y={260} w={980} k={clamp((T - 34.0) / 0.45)} from={-1100} T={T} hl={[
        [232, 140, 600, 195, wt(6, 'kelas')],
        [930, 205, 1300, 262, wt(6, 'cikgu')],
        [40, 262, 330, 315, wt(6, 'cikgu') + 0.3],
      ]} />
      {ph > 0 && (
        <div style={{position: 'absolute', left: 290, top: 560 + (1 - ph) * 300, opacity: ph, width: 500, height: 720, background: '#111', border: `${SW}px solid ${OL}`, borderRadius: 60, boxShadow: `12px 14px 0 ${OL}`}}>
          <div style={{position: 'absolute', inset: 16, borderRadius: 46, overflow: 'hidden', background: '#2F6E4F'}}>
            <svg width={468} height={688} viewBox="0 0 468 688">
              <rect x={30} y={60} width={408} height={300} rx={10} fill="#2F6E4F" stroke="#C9A66B" strokeWidth={14} />
              {['2x + 5 = 15', '2x = 10', 'x = 5'].map((l, i) => (
                <text key={l} x={70} y={140 + i * 80} fontFamily="Kalam" fontWeight={700} fontSize={56} fill="#fff" opacity={T > wt(6, 'buka') + i * 0.7 ? 1 : 0.15}>
                  {l}
                </text>
              ))}
              {/* teacher (our own) */}
              <g transform="translate(360,560)">
                <path d="M-90,130 Q-80,10 0,0 Q80,10 90,130 Z" fill="#E8875A" stroke={OL} strokeWidth={6} />
                <circle cx={0} cy={-50} r={56} fill="#E9B48E" stroke={OL} strokeWidth={6} />
                <path d="M-56,-60 Q-50,-120 0,-118 Q50,-120 56,-60 Q30,-90 0,-90 Q-30,-90 -56,-60 Z" fill="#2B2B2B" />
                <circle cx={-20} cy={-50} r={6} fill={OL} />
                <circle cx={20} cy={-50} r={6} fill={OL} />
                <path d={`M-16,-20 Q0,${-10 + Math.abs(Math.sin(t * 15)) * 12} 16,-20`} stroke={OL} strokeWidth={5} fill="#7A1E26" />
                <path d="M-80,40 L-170,-140" stroke="#E8875A" strokeWidth={22} strokeLinecap="round" />
                <path d="M-170,-140 L-210,-200" stroke="#B07A4A" strokeWidth={8} strokeLinecap="round" />
              </g>
              <rect x={30} y={640} width={408} height={10} rx={5} fill="#555" />
              <rect x={30} y={640} width={408 * clamp((T - wt(6, 'buka')) / 3)} height={10} rx={5} fill="#FE2C55" />
            </svg>
          </div>
        </div>
      )}
      <HPop t={T} at={wt(6, 'bergerak')} style={{left: 560, top: 470, rotate: '4deg'}}>
        <div style={{background: '#FFD93B', border: `${SW}px solid ${OL}`, borderRadius: 18, padding: '10px 24px 2px', fontFamily: FONT, fontSize: 50, color: OL, boxShadow: `8px 10px 0 ${OL}`}}>KELAS BERGERAK</div>
      </HPop>
      <HPop t={T} at={wt(6, 'video') + 0.2} style={{left: 250, top: 1470}}>
        <Chip text="VIDEO TUTORIAL" />
      </HPop>
    </>
  );
};

// 8 — review m**u + Mandor gets up with 90%
const S8: React.FC<SP> = ({t, T}) => {
  const up = ease((T - wt(7, 'senyum') + 0.2) / 0.5);
  return (
    <>
      <Svg>
        <Cam z={1 + 0.06 * ease(t / 7)} cy={1300}>
          <Factory t={t} green={1} sign="ZON ALGEBRA: OK!" signBg={GRN} />
          <MandorOtak x={540} y={1900} s={0.78} t={t} expr={T > wt(7, 'senyum') ? 'grin' : 'ko'} lying={0.95 * (1 - up)} arms={T > wt(7, '90') - 0.3 ? 'paper' : 'down'} />
        </Cam>
      </Svg>
      <Review src="algebra3/rev1.jpg" iw={1320} ih={369} x={50} y={560} w={980} k={clamp((T - 42.2) / 0.45)} from={1100} T={T} hl={[
        [40, 260, 580, 318, wt(7, 'buat')],
        [835, 260, 1300, 318, wt(7, 'ulang')],
      ]} />
      <HPop t={T} at={wt(7, 'repeat') + 0.3} style={{left: 500, top: 900}}>
        <Chip text="REPEAT CUSTOMER" />
      </HPop>
    </>
  );
};

// 9 — conveyor of question boxes + counter, online class, levels
const LEVELS: [string, string][] = [
  ['SEKOLAH MENENGAH', 'sekolah'],
  ['MATRIKULASI', 'matrikulasi'],
  ['KOLEJ', 'kolej'],
  ['UNIVERSITI', 'universiti'],
];
const S9: React.FC<SP> = ({t, T}) => {
  const c0 = wt(8, '100') - 0.3;
  const n = Math.round(100 * ease((T - c0) / 1.4));
  return (
    <>
      <Svg>
        <Cam z={1.12 - 0.12 * ease(t / 6)} cy={1100}>
          <Factory t={t} green={1} sign="BARISAN SOALAN" signBg={GRN} />
          {/* conveyor */}
          <rect x={-20} y={1060} width={W + 40} height={70} rx={30} fill="#5A6270" stroke={OL} strokeWidth={SW} />
          {Array.from({length: 12}, (_, i) => (
            <circle key={i} cx={((i * 100 + t * 260) % 1200) - 60} cy={1095} r={18} fill="#9AA3B5" stroke={OL} strokeWidth={5} />
          ))}
          {Array.from({length: 7}, (_, i) => {
            const x = ((i * 190 + t * 260) % 1330) - 140;
            return (
              <g key={i} transform={`translate(${x},1060)`}>
                <rect x={-70} y={-120} width={140} height={120} rx={10} fill="#E0A96A" stroke={OL} strokeWidth={SW} />
                <text x={0} y={-48} textAnchor="middle" fontFamily="Kalam" fontWeight={700} fontSize={34} fill="#1F3A8A">
                  {['2x+3', 'x²−4', '(a+b)²', '3y=9', '½x', 'x−y', '4a−b'][i]}
                </text>
              </g>
            );
          })}
          <g transform="translate(540,780)">
            <rect x={-260} y={-110} width={520} height={220} rx={30} fill="#fff" stroke={OL} strokeWidth={SW} />
            <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontSize={130} fill="#2D4BC9">
              {`${n}${n >= 100 ? '+' : ''}`}
            </text>
            <text x={0} y={90} textAnchor="middle" fontFamily={FONT} fontSize={40} fill={OL}>
              SOALAN
            </text>
          </g>
          {/* laptop */}
          <g transform="translate(880,1270)">
            <rect x={-130} y={-180} width={260} height={170} rx={12} fill="#2D4BC9" stroke={OL} strokeWidth={SW} />
            <circle cx={0} cy={-110} r={34} fill="#E9B48E" stroke={OL} strokeWidth={5} />
            <rect x={-170} y={-12} width={340} height={30} rx={10} fill="#C9D4EA" stroke={OL} strokeWidth={SW} />
          </g>
          </Cam>
      </Svg>
      <HPop t={T} at={wt(8, 'online')} style={{left: 90, top: 1180}}>
        <Chip text="KELAS ONLINE" />
      </HPop>
      {LEVELS.map(([l, k], i) => (
        <HPop key={l} t={T} at={wt(8, k)} style={{left: i % 2 ? 560 : 70, top: 1530 + Math.floor(i / 2) * 120}}>
          <div style={{background: '#fff', border: `${SW}px solid ${OL}`, borderRadius: 16, padding: '8px 22px 0', fontFamily: FONT, fontSize: 42, color: OL, boxShadow: `6px 8px 0 ${OL}`, whiteSpace: 'nowrap'}}>{l}</div>
        </HPop>
      ))}
    </>
  );
};

// 10 — CTA: phone listing, worker pointing to yellow bag, READY STOCK
const S10: React.FC<SP> = ({t, T}) => {
  const z = 1.2 - 0.2 * ease(t / 1.2);
  const st = wt(9, 'tekan') + 0.4;
  return (
    <>
      <Svg>
        <Cam z={z} cy={1000}>
          <Factory t={t} green={1} sign="KILANG OTAK TENANG" signBg={GRN} />
          <MandorOtak x={900} y={1900} s={0.55} t={t} expr="grin" arms="thumb" />
          <Worker x={330} y={1850} s={0.7} t={t} col="#FF9F43" pose={T > wt(9, 'tekan') ? 'point' : 'happy'} flip seed={2} />
        </Cam>
      </Svg>
      <div style={{position: 'absolute', left: 400, top: 470, width: 440, height: 800, background: '#111', border: `${SW}px solid ${OL}`, borderRadius: 56, boxShadow: `12px 14px 0 ${OL}`, transform: `scale(${back(t / 0.4)})`}}>
        <div style={{position: 'absolute', inset: 14, borderRadius: 44, overflow: 'hidden', background: 'linear-gradient(#FFE9A8,#FFD45A)'}}>
          <Img src={staticFile('algebra3/book.png')} style={{position: 'absolute', left: 60, top: 40, width: 290}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 250, background: '#fff', padding: '20px 26px'}}>
            <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 32, color: OL}}>Kuasai Algebra</div>
            <div style={{fontFamily: 'Montserrat', fontWeight: 600, fontSize: 22, color: '#555'}}>FastMaths · Fly High</div>
            <div style={{marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 8}}>
              {['100+ soalan', 'Video tutorial', 'Kelas online'].map((x) => (
                <div key={x} style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 20, color: OL, background: '#FFE9A8', border: `3px solid ${OL}`, borderRadius: 18, padding: '3px 12px'}}>✓ {x}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {T > wt(9, 'beg') - 0.2 && (
        <div style={{position: 'absolute', left: 60, top: 1500, transform: `scale(${back((T - wt(9, 'beg') + 0.2) / 0.3)}) translateY(${Math.sin(t * 6) * 6}px)`}}>
          <BeliBag size={220} />
        </div>
      )}
      {T > st && (
        <div style={{position: 'absolute', left: 430, top: 1580, transform: `rotate(-10deg) scale(${2 - ease((T - st) / 0.15)})`, opacity: ease((T - st) / 0.15), fontFamily: FONT, fontSize: 80, color: GRN, border: `12px solid ${GRN}`, borderRadius: 20, padding: '10px 26px 0', background: 'rgba(255,255,255,0.9)'}}>READY STOCK</div>
      )}
    </>
  );
};

const PLAN: [number, number, React.FC<SP>][] = [
  [0, 5.32, S1],
  [5.32, 10.96, S2],
  [10.96, 17.92, S3],
  [17.92, 23.07, S4],
  [23.07, 27.04, S5],
  [27.04, 33.94, S6],
  [33.94, 42.15, S7],
  [42.15, 49.66, S8],
  [49.66, 56.22, S9],
  [56.22, 99, S10],
];

/* ---------- top pills ---------- */
const PILLS: [number, number, string, string][] = [
  [0.2, 5.32, 'KILANG OTAK NABILA', '#2D4BC9'],
  [17.92, 23.07, 'ASAS TAK PERNAH DIAJAR?', RED],
  [23.07, 27.04, '✓ BESTSELLER 2024 · FLY HIGH', GRN],
  [27.04, 33.94, '5 ZON KRITIKAL', GRN],
  [56.22, 99, 'TEKAN BEG KUNING', RED],
];
const TopPill: React.FC<{t: number}> = ({t}) => {
  const p = PILLS.find(([a, b]) => t >= a && t < b);
  if (!p) return null;
  const k = back((t - p[0] - (p[0] === 23.07 ? 2.6 : 0)) / 0.3);
  return (
    <div style={{position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div style={{transform: `scale(${k}) rotate(-2deg)`, background: '#fff', color: p[3], fontFamily: FONT, fontSize: 52, padding: '14px 34px 6px', borderRadius: 24, border: `${SW}px solid ${OL}`, boxShadow: `8px 10px 0 ${OL}`, whiteSpace: 'nowrap'}}>{p[2]}</div>
    </div>
  );
};

/* ---------- captions ---------- */
const KEY = /^(nabila|x|algebra|siren|kecemasan|kembangan|pemfaktoran|linear|mandor|pengsan|asas|fastmaths|penyelamat|lima|bergerak|video|cikgu|repeat|90%|ulang-ulang|100|online|kuning|tenang)$/i;
type Phrase = {words: Cap[]; start: number; end: number};
const PHRASES: Phrase[] = (() => {
  const out: Phrase[] = [];
  let cur: Cap[] = [];
  CAPS.forEach((w, i) => {
    const prev = CAPS[i - 1];
    if (cur.length && (cur.length >= 3 || w.seg !== prev.seg || w.start - prev.end > 0.35 || /[.,!?]$/.test(prev.text))) {
      out.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end});
      cur = [];
    }
    cur.push(w);
  });
  if (cur.length) out.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end});
  return out.map((p, i) => ({...p, end: Math.min((out[i + 1]?.start ?? p.end + 0.6) - 0.02, p.end + 0.6)}));
})();
const Captions: React.FC<{t: number}> = ({t}) => {
  const p = PHRASES.find((x) => t >= x.start - 0.05 && t <= x.end);
  if (!p) return null;
  const k = back((t - p.start + 0.05) / 0.2);
  return (
    <div style={{position: 'absolute', top: 1320, left: 40, right: 40, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 22px', transform: `scale(${0.8 + k * 0.2})`}}>
      {p.words.map((w, i) => {
        const on = t >= w.start - 0.03;
        const clean = w.text.replace(/[.,!?]+$/, '').replace(/\.\.\.$/, '');
        return (
          <span key={i} style={{fontFamily: FONT, fontSize: 86, lineHeight: 1.1, color: KEY.test(clean) ? '#FFD93B' : '#fff', WebkitTextStroke: `14px ${OL}`, paintOrder: 'stroke fill', opacity: on ? 1 : 0.45, transform: `scale(${on && t < w.start + 0.12 ? 1.12 : 1})`, display: 'inline-block', textTransform: 'uppercase'}}>
            {clean}
          </span>
        );
      })}
    </div>
  );
};

export const Algebra3Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const idx = PLAN.findIndex(([a, b]) => t >= a && t < b);
  const [a, , Scene] = PLAN[Math.max(0, idx)];
  const cut = Math.max(0, 1 - (t - a) / 0.12);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Scene t={t - a} T={t} />
      <AbsoluteFill style={{background: '#fff', opacity: a > 0 ? cut * 0.6 : 0}} />
      <TopPill t={t} />
      <Captions t={t} />
      <Audio src={staticFile('algebra3/audio.mp3')} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
    </AbsoluteFill>
  );
};
