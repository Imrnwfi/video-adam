// Blanco Aqua Fresh 35ml — urban-noir signal explainer — urban-noir-signal-explainer style.
// KL night vector storytelling (our own flat characters Hana & Nisa), live ISYARAT oscilloscope, then a moody
// studio product finish with the user's bottle photos. No prices, sold counts or reviews (none given).
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import captions from './captions-blanco.json';
import {Handle3} from './s3/ui3';

export const BLANCO_S = 59.6;
const W = 1080;
const H = 1920;
const SANS = 'Montserrat';
const AMB = '#FBBF24';
const INK = '#0A0F14';
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (k: number) => 1 - Math.pow(1 - clamp(k), 3);
const eio = (k: number) => {
  const x = clamp(k);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const back = (k: number) => {
  const c = 1.7;
  const x = clamp(k) - 1;
  return 1 + (c + 1) * x * x * x + c * x * x;
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * clamp(k);
type Cap = {text: string; start: number; end: number; seg: number; key: boolean};
const CAPS = captions as Cap[];
const ss = (seg: number) => CAPS.find((w) => w.seg === seg)!.start;
const c = (txt: string, seg: number, n = 0) => CAPS.filter((w) => w.seg === seg && w.text.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(txt))[n]?.start ?? ss(seg);

const K = {
  pening: c('pening', 0),
  sesak: ss(1) - 0.1,
  hafiz: ss(2) - 0.1,
  suhu: c('suhu', 2),
  graf0: ss(3) - 0.1,
  graf: c('graf', 3),
  analogi: ss(4) - 0.1,
  hero: ss(5) - 0.1,
  bersih: ss(6) - 0.1,
  cta: ss(7) - 0.1,
  tekan: c('tekan', 7),
};

/* ---------------- shared drawing ---------------- */
const Defs: React.FC = () => (
  <defs>
    <linearGradient id="night" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#0A0F14" />
      <stop offset="1" stopColor="#121B22" />
    </linearGradient>
    <radialGradient id="studio" cx="0.5" cy="0.45" r="0.75">
      <stop offset="0" stopColor="#2A2A2E" />
      <stop offset="0.6" stopColor="#141418" />
      <stop offset="1" stopColor="#060608" />
    </radialGradient>
    <linearGradient id="stone" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#3A3A40" />
      <stop offset="1" stopColor="#1A1A1E" />
    </linearGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="6" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="bigglow" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="26" />
    </filter>
    <filter id="soft">
      <feGaussianBlur stdDeviation="4" />
    </filter>
    <filter id="mist">
      <feTurbulence type="fractalNoise" baseFrequency="0.008" numOctaves={3} seed={5} />
      <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.6 -0.25" />
      <feGaussianBlur stdDeviation="8" />
    </filter>
  </defs>
);
const Svg: React.FC<{children: React.ReactNode; blur?: number}> = ({children, blur = 0}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, filter: blur > 0.1 ? `blur(${blur}px)` : undefined}}>
    <Defs />
    {children}
  </svg>
);
const Cam: React.FC<{z?: number; x?: number; y?: number; cx?: number; cy?: number; children: React.ReactNode}> = ({z = 1, x = 0, y = 0, cx = 540, cy = 960, children}) => (
  <g transform={`translate(${cx + x},${cy + y}) scale(${z}) translate(${-cx},${-cy})`}>{children}</g>
);
const Pop: React.FC<{t: number; at: number; until?: number; x: number; y: number; rot?: number; children: React.ReactNode}> = ({t, at, until = 999, x, y, rot = 0, children}) => {
  if (t < at || t > until) return null;
  const k = back((t - at) / 0.28);
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`} opacity={clamp((until - t) / 0.15)}>
      {children}
    </g>
  );
};
const Motes: React.FC<{t: number; n?: number; col?: string; x0?: number; x1?: number}> = ({t, n = 26, col = AMB, x0 = 0, x1 = W}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const u = (t * 0.06 + i / n) % 1;
      const x = x0 + ((i * 211) % (x1 - x0)) + Math.sin(t + i) * 20;
      return <circle key={i} cx={x} cy={H * (1 - u)} r={2 + (i % 3) * 1.5} fill={col} opacity={0.7 * Math.sin(u * Math.PI)} filter="url(#glow)" />;
    })}
  </g>
);
// KL skyline: twin towers, KL tower, low blocks
const Skyline: React.FC<{y?: number; o?: number}> = ({y = 1100, o = 1}) => (
  <g opacity={o} fill="#1C2A34">
    <rect x={0} y={y - 140} width={1080} height={400} />
    {[60, 150, 230, 700, 820, 930, 1010].map((x, i) => (
      <rect key={i} x={x} y={y - 260 - (i % 3) * 60} width={70} height={300} />
    ))}
    {/* twin towers */}
    {[400, 520].map((x) => (
      <g key={x}>
        <path d={`M${x},${y - 140} L${x},${y - 560} L${x + 12},${y - 580} L${x + 12},${y - 640} L${x + 26},${y - 660} L${x + 40},${y - 640} L${x + 40},${y - 580} L${x + 52},${y - 560} L${x + 52},${y - 140} Z`} />
        <line x1={x + 26} y1={y - 660} x2={x + 26} y2={y - 760} stroke="#1C2A34" strokeWidth={5} />
      </g>
    ))}
    <rect x={452} y={y - 420} width={68} height={10} />
    {/* KL tower */}
    <rect x={880} y={y - 520} width={16} height={380} />
    <ellipse cx={888} cy={y - 530} rx={40} ry={24} />
    <line x1={888} y1={y - 554} x2={888} y2={y - 680} stroke="#1C2A34" strokeWidth={4} />
    {/* lit windows */}
    {Array.from({length: 40}, (_, i) => (
      <rect key={i} x={20 + ((i * 97) % 1040)} y={y - 120 - ((i * 53) % 240)} width={8} height={10} fill={AMB} opacity={0.35 + ((i * 7) % 5) * 0.08} />
    ))}
  </g>
);
// flat-vector woman; origin = feet centre. tud = tudung colour
const Woman: React.FC<{x: number; y: number; s?: number; t: number; tud: string; top: string; sniff?: number; arm?: 'down' | 'spray' | 'wrist' | 'hold'; flip?: boolean; eyes?: 'open' | 'closed' | 'wide'; sit?: boolean}> = ({x, y, s = 1, t, tud, top, sniff = 0, arm = 'down', flip, eyes = 'open', sit}) => {
  const blink = t % 3.4 < 0.1;
  const skin = '#E0A982';
  const handPos: Record<string, [number, number]> = {down: [70, -360], spray: [120, -720], wrist: [30, -700], hold: [90, -520]};
  const [hx, hy] = handPos[arm];
  const legH = sit ? 200 : 380;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      {/* legs */}
      {sit ? (
        <path d={`M-70,-${legH} L-70,-40 L120,-40 L120,-${legH} Z`} fill="#22303C" />
      ) : (
        <>
          <rect x={-60} y={-legH} width={50} height={legH} rx={20} fill="#22303C" />
          <rect x={10} y={-legH} width={50} height={legH} rx={20} fill="#22303C" />
        </>
      )}
      {/* body (baju) */}
      <path d={`M-110,-${legH - 20} Q-120,-${legH + 200} -90,-${legH + 330} Q0,-${legH + 370} 90,-${legH + 330} Q120,-${legH + 200} 110,-${legH - 20} Z`} fill={top} />
      {/* arm */}
      <path d={`M80,-${legH + 300} Q${hx + 60},-${legH + 160} ${hx},${hy + (sit ? 180 : 0)}`} stroke={top} strokeWidth={46} fill="none" strokeLinecap="round" />
      <circle cx={hx} cy={hy + (sit ? 180 : 0)} r={24} fill={skin} />
      {/* tudung + face */}
      <g transform={`translate(0,-${legH + 420}) rotate(${sniff * -14})`}>
        <path d="M-120,40 Q-130,-130 0,-140 Q130,-130 120,40 Q140,120 90,150 L-90,150 Q-140,120 -120,40 Z" fill={tud} />
        <ellipse cx={0} cy={-10} rx={74} ry={88} fill={skin} />
        <path d="M-80,-40 Q-80,-118 0,-118 Q80,-118 80,-40 Q60,-90 0,-92 Q-60,-90 -80,-40 Z" fill={tud} />
        {eyes === 'closed' || blink ? (
          <path d="M-40,-8 q14,8 28,0 M12,-8 q14,8 28,0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        ) : (
          <>
            <circle cx={-26} cy={-8} r={eyes === 'wide' ? 10 : 7} fill={INK} />
            <circle cx={26} cy={-8} r={eyes === 'wide' ? 10 : 7} fill={INK} />
          </>
        )}
        <path d="M-4,4 q-8,22 6,24" stroke="#B07A58" strokeWidth={4} fill="none" />
        <path d={eyes === 'wide' ? 'M-14,46 q14,14 28,0' : 'M-14,48 L14,48'} stroke="#8A3A30" strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};
const Clock: React.FC<{x: number; y: number; r?: number; h: number; m: number; label: string}> = ({x, y, r = 120, h, m, label}) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={r} fill="#101820" stroke={AMB} strokeWidth={6} />
    {Array.from({length: 12}, (_, i) => (
      <line key={i} x1={0} y1={-r + 10} x2={0} y2={-r + 26} stroke="#9FB0BC" strokeWidth={4} transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke="#fff" strokeWidth={8} strokeLinecap="round" transform={`rotate(${(h % 12) * 30 + m * 0.5})`} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.78} stroke={AMB} strokeWidth={5} strokeLinecap="round" transform={`rotate(${m * 6})`} />
    <circle r={8} fill={AMB} />
    <text x={0} y={r + 56} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={48} fill="#fff" letterSpacing={2}>
      {label}
    </text>
  </g>
);
// oscilloscope box; amp(x) gives amplitude 0..1 for horizontal position u (0..1)
const Scope: React.FC<{x: number; y: number; w: number; h: number; t: number; amp: (u: number) => number; label: string; col?: string; tag?: string}> = ({x, y, w, h, t, amp, label, col = AMB, tag}) => {
  const n = 160;
  const pts = Array.from({length: n}, (_, i) => {
    const u = i / (n - 1);
    const a = amp(u);
    const spike = Math.sin(u * 60 - t * 10) * Math.pow(Math.abs(Math.sin(u * 13 - t * 3)), 3);
    return `${x + 20 + u * (w - 40)},${y + h / 2 - spike * a * (h / 2 - 20)}`;
  }).join(' ');
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={18} fill="rgba(10,15,20,0.78)" stroke="rgba(251,191,36,0.45)" strokeWidth={3} />
      {Array.from({length: 7}, (_, i) => (
        <line key={i} x1={x + 20 + (i * (w - 40)) / 6} y1={y + 16} x2={x + 20 + (i * (w - 40)) / 6} y2={y + h - 16} stroke="rgba(255,255,255,0.07)" strokeWidth={2} />
      ))}
      <line x1={x + 20} y1={y + h / 2} x2={x + w - 20} y2={y + h / 2} stroke="rgba(255,255,255,0.12)" strokeWidth={2} />
      <polyline points={pts} fill="none" stroke={col} strokeWidth={4} filter="url(#glow)" />
      <rect x={x + 18} y={y - 22} width={label.length * 22 + 40} height={44} rx={8} fill={INK} stroke={col} strokeWidth={2} />
      <text x={x + 38} y={y + 9} fontFamily={SANS} fontWeight={800} fontSize={28} fill={col} letterSpacing={3}>
        {label}
      </text>
      {tag && (
        <text x={x + w - 24} y={y + h - 22} textAnchor="end" fontFamily={SANS} fontWeight={700} fontSize={26} fill="#fff" opacity={0.8}>
          {tag}
        </text>
      )}
    </g>
  );
};
const BAR = 1375 / 624;
const Bottle: React.FC<{x: number; y: number; h: number; src: string; r?: number; glow?: number; reflect?: boolean}> = ({x, y, h, src, r = 0, glow = 0, reflect}) => {
  const w = h / BAR;
  return (
    <g transform={`translate(${x},${y}) rotate(${r})`}>
      {glow > 0 && <ellipse cx={0} cy={0} rx={w * 0.9} ry={h * 0.5} fill={AMB} opacity={0.25 * glow} filter="url(#bigglow)" />}
      <ellipse cx={0} cy={h / 2 - 4} rx={w * 0.6} ry={14} fill="#000" opacity={0.6} filter="url(#soft)" />
      <image href={staticFile(`szindore/${src}.png`)} x={-w / 2} y={-h / 2} width={w} height={h} />
      {reflect && (
        <g opacity={0.18} transform={`translate(0,${h}) scale(1,-1)`}>
          <image href={staticFile(`szindore/${src}.png`)} x={-w / 2} y={-h / 2} width={w} height={h} />
        </g>
      )}
    </g>
  );
};
const Studio: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={W} height={H} fill="url(#studio)" />
    <rect x={0} y={1180} width={W} height={740} fill="url(#stone)" />
    <ellipse cx={540} cy={1190} rx={620} ry={40} fill="#4A4A52" opacity={0.5} />
    {/* water ripples */}
    {[0, 1, 2].map((i) => {
      const k = (t * 0.35 + i / 3) % 1;
      return <ellipse key={i} cx={540} cy={1260} rx={120 + k * 480} ry={18 + k * 60} fill="none" stroke="#fff" strokeWidth={2} opacity={0.22 * (1 - k)} />;
    })}
    <rect width={W} height={H} filter="url(#mist)" opacity={0.25} transform={`translate(${Math.sin(t * 0.3) * 40},0)`} />
  </g>
);

/* ---------------- HUD ---------------- */
const HEADS: [number, string, string, string][] = [
  [0, 'CUACA PANAS', 'BAU BERAT =', 'BUAT PENING?'],
  [K.sesak, 'RUANG SEMPIT', 'BUKAN TAK MANDI.', 'BAU JADI “SESAK”.'],
  [K.hafiz, 'HAFIZ · 13:00', '34°C KAT LUAR.', 'NOTA BERAT BERUBAH.'],
  [K.graf0, 'JENIS AROMA', 'CUACA PANAS?', 'AQUATIC · FRESH · CITRUS.'],
  [K.analogi, 'ANALOGI', 'MACAM ANGIN LAUT.', 'AUTOMATIK LEGA.'],
  [K.hero, 'BLANCO AQUA FRESH', 'SEGAR UNTUK LELAKI.', 'CITRUS + SEA NOTES.'],
  [K.bersih, 'SESUAI SEHARIAN', 'BERSIH. SEGAR.', 'MASKULIN.'],
  [K.cta, 'BLANCO AQUA FRESH', 'NAK TENGOK HARGA?', 'TEKAN BEG DI BAWAH.'],
];
const Headline: React.FC<{t: number}> = ({t}) => {
  let i = 0;
  while (i < HEADS.length - 1 && t >= HEADS[i + 1][0]) i++;
  const [at, eb, hl, pl] = HEADS[i];
  const k = ease((t - at) / 0.35);
  return (
    <div key={i} style={{position: 'absolute', left: 70, top: 230, right: 60, transform: `translateX(${(1 - k) * -40}px)`, opacity: k, textShadow: '0 4px 18px rgba(0,0,0,0.7)'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, fontFamily: 'monospace', fontWeight: 700, fontSize: 28, letterSpacing: 5, color: '#C9D2DA'}}>
        <div style={{width: 16, height: 16, background: AMB}} />
        {eb}
      </div>
      <div style={{fontFamily: 'Anton', fontSize: 92, color: '#fff', lineHeight: 1.02, marginTop: 10, textTransform: 'uppercase'}}>{hl}</div>
      <div style={{fontFamily: 'Anton', fontSize: 92, color: AMB, lineHeight: 1.02, opacity: ease((t - at - 0.25) / 0.3)}}>{pl}</div>
    </div>
  );
};
type Phrase = {words: Cap[]; start: number; end: number};
const PHRASES: Phrase[] = (() => {
  const out: Phrase[] = [];
  let cur: Cap[] = [];
  const flush = () => {
    if (cur.length) out.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end});
    cur = [];
  };
  CAPS.forEach((w, i, arr) => {
    const prev = arr[i - 1];
    if (cur.length && (cur.length >= 4 || w.seg !== prev.seg || w.start - prev.end > 0.3 || /[.,!?…—]$/.test(prev.text))) flush();
    cur.push(w);
  });
  flush();
  return out;
})();
const Captions: React.FC<{t: number}> = ({t}) => {
  const i = PHRASES.findIndex((p, k) => t >= p.start - 0.05 && t < Math.min((PHRASES[k + 1]?.start ?? 999) - 0.05, p.end + 0.6));
  if (i < 0) return null;
  const p = PHRASES[i];
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 1470, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 16px'}}>
      {p.words.map((w, k) => (
        <span key={k} style={{fontFamily: 'Poppins', fontWeight: 700, fontSize: 54, color: w.key ? AMB : '#fff', opacity: t >= w.start - 0.04 ? 1 : 0.4, textShadow: '0 3px 14px rgba(0,0,0,0.9)', lineHeight: 1.2}}>
          {w.text}
        </span>
      ))}
    </div>
  );
};

/* ---------------- scenes ---------------- */
type SP = {t: number; d: number; T: number};
const AQ = '#38BDF8';
const BBAR = 478 / 258;
const BBottle: React.FC<{x: number; y: number; h: number; r?: number; glow?: number; reflect?: boolean}> = ({x, y, h, r = 0, glow = 0, reflect}) => {
  const w = h / BBAR;
  return (
    <g transform={`translate(${x},${y}) rotate(${r})`}>
      {glow > 0 && <ellipse cx={0} cy={0} rx={w * 0.9} ry={h * 0.55} fill={AQ} opacity={0.25 * glow} filter="url(#bigglow)" />}
      <ellipse cx={0} cy={h / 2 - 4} rx={w * 0.6} ry={14} fill="#000" opacity={0.6} filter="url(#soft)" />
      <image href={staticFile('blanco/bottle.png')} x={-w / 2} y={-h / 2} width={w} height={h} />
      {reflect && (
        <g opacity={0.18} transform={`translate(0,${h}) scale(1,-1)`}>
          <image href={staticFile('blanco/bottle.png')} x={-w / 2} y={-h / 2} width={w} height={h} />
        </g>
      )}
    </g>
  );
};
// flat-vector man (same build as Woman, short hair)
const Man: React.FC<{x: number; y: number; s?: number; t: number; top: string; flip?: boolean; dizzy?: number; hold?: boolean; walk?: boolean}> = ({x, y, s = 1, t, top, flip, dizzy = 0, hold, walk}) => {
  const skin = '#C98E6A';
  const blink = t % 3.1 < 0.1;
  const legA = walk ? Math.sin(t * 7) * 14 : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <rect x={-60} y={-380} width={50} height={380} rx={20} fill="#1E2A36" transform={`rotate(${legA},-35,-380)`} />
      <rect x={10} y={-380} width={50} height={380} rx={20} fill="#1E2A36" transform={`rotate(${-legA},35,-380)`} />
      <path d="M-115,-360 Q-125,-560 -95,-700 Q0,-740 95,-700 Q125,-560 115,-360 Z" fill={top} />
      {hold ? (
        <path d="M80,-680 Q150,-640 60,-830" stroke={top} strokeWidth={44} fill="none" strokeLinecap="round" />
      ) : (
        <path d="M80,-680 Q140,-540 90,-380" stroke={top} strokeWidth={44} fill="none" strokeLinecap="round" />
      )}
      <circle cx={hold ? 60 : 90} cy={hold ? -830 : -380} r={24} fill={skin} />
      <g transform={`translate(0,-800) rotate(${Math.sin(t * 5) * 8 * dizzy})`}>
        <rect x={-26} y={40} width={52} height={50} fill={skin} />
        <ellipse cx={0} cy={-10} rx={78} ry={90} fill={skin} />
        <path d="M-82,-20 Q-90,-110 0,-112 Q90,-110 82,-20 Q70,-70 0,-74 Q-70,-70 -82,-20 Z" fill="#1A1410" />
        {blink || dizzy > 0.5 ? (
          dizzy > 0.5 ? (
            <g stroke="#1A1410" strokeWidth={4} fill="none">
              <path d="M-38,-12 a10,10 0 1,1 14,8" />
              <path d="M24,-12 a10,10 0 1,1 14,8" />
            </g>
          ) : (
            <path d="M-40,-8 q14,8 28,0 M12,-8 q14,8 28,0" stroke="#1A1410" strokeWidth={5} fill="none" />
          )
        ) : (
          <>
            <circle cx={-26} cy={-8} r={7} fill="#1A1410" />
            <circle cx={26} cy={-8} r={7} fill="#1A1410" />
          </>
        )}
        <path d="M-4,4 q-8,22 6,24" stroke="#8A5A40" strokeWidth={4} fill="none" />
        <path d={dizzy > 0.5 ? 'M-16,52 q16,-10 32,0' : 'M-14,48 L14,48'} stroke="#6A2A20" strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};
const Haze: React.FC<{t: number; o: number; col?: string}> = ({t, o, col = '#B07A4A'}) => (
  <g opacity={o}>
    {Array.from({length: 16}, (_, i) => (
      <circle key={i} cx={((i * 157 + t * 30 * (i % 2 ? 1 : -1)) % 1300) - 100} cy={620 + ((i * 89) % 640)} r={120 + (i % 4) * 40} fill={col} opacity={0.22} filter="url(#bigglow)" />
    ))}
  </g>
);
// lift doors open at 13:00, heavy haze, neighbour dizzy
const S1: React.FC<SP> = ({t, T}) => {
  const open = ease((t - 0.3) / 0.8);
  const fill = clamp((t - 0.8) / 1.5);
  return (
    <Svg>
      <rect width={W} height={H} fill="url(#night)" />
      <Cam z={lerp(1, 1.12, ease((T - K.pening) / 0.8))} cy={1000}>
        <rect x={140} y={520} width={800} height={1200} fill="#1C2630" stroke="#5A6A76" strokeWidth={6} />
        <rect x={160} y={540} width={760} height={1160} fill="#24313C" />
        <Man x={380} y={1700} s={0.9} t={T} top="#3A4A5A" />
        <Man x={700} y={1700} s={0.9} t={T} top="#4A3A3A" flip dizzy={clamp((T - K.pening + 0.3) / 0.4)} hold={T > K.pening} />
        <Haze t={T} o={fill} />
        {/* doors */}
        <rect x={160 - open * 380} y={540} width={380} height={1160} fill="#6A7A86" stroke="#4A5A66" strokeWidth={3} />
        <rect x={540 + open * 380} y={540} width={380} height={1160} fill="#6A7A86" stroke="#4A5A66" strokeWidth={3} />
        <rect x={470} y={470} width={140} height={46} rx={6} fill="#0A0F14" />
        <text x={540} y={504} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={28} fill="#EF4444">
          13:00
        </text>
      </Cam>
    </Svg>
  );
};
// heat + heavy sweet perfume = cramped "sesak"
const S2: React.FC<SP> = ({t, T}) => {
  const k = clamp(t / 4);
  return (
    <Svg>
      <rect width={W} height={H} fill="url(#night)" />
      <rect width={W} height={H} fill="#FF6A1A" opacity={0.1} />
      <rect x={140} y={560} width={800} height={760} rx={20} fill="#1C2630" stroke="#5A6A76" strokeWidth={4} />
      <Haze t={T} o={0.5 + 0.5 * k} />
      {Array.from({length: 40}, (_, i) => {
        const x = 180 + ((i * 131) % 720) + Math.sin(T * 2 + i) * 20;
        const y = 600 + ((i * 71) % 680) + Math.cos(T * 2 + i) * 20;
        return <circle key={i} cx={x} cy={y} r={10 + (i % 3) * 4} fill={i % 2 ? '#B45309' : '#7C2D12'} opacity={0.6 + 0.4 * k} />;
      })}
      <Pop t={T} at={c('manis', 1) - 0.1} x={540} y={700}>
        <rect x={-240} y={-36} width={480} height={72} rx={36} fill="rgba(10,15,20,0.9)" stroke="#F97316" strokeWidth={3} />
        <text x={0} y={12} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={32} fill="#FDBA74">
          MANIS / BERAT + PANAS
        </text>
      </Pop>
      <Pop t={T} at={c('sesak', 1) - 0.1} x={540} y={1200}>
        <rect x={-200} y={-40} width={400} height={80} rx={8} fill="#7F1D1D" stroke="#EF4444" strokeWidth={4} />
        <text x={0} y={16} textAnchor="middle" fontFamily="Anton" fontSize={54} fill="#fff">
          “SESAK”
        </text>
      </Pop>
    </Svg>
  );
};
// Hafiz under the 1pm sun at 34°C; waveform "SESAK+", notes turn rancid
const S3: React.FC<SP> = ({t, T}) => {
  const hot = clamp((T - K.suhu) / 1);
  return (
    <Svg>
      <rect width={W} height={H} fill="#3A1A0C" />
      <circle cx={820} cy={640} r={110} fill="#FFB347" filter="url(#glow)" />
      <circle cx={820} cy={640} r={220} fill="#FF8C2A" opacity={0.25} filter="url(#bigglow)" />
      <Skyline y={1200} o={0.8} />
      <rect x={0} y={1220} width={W} height={700} fill="#2A1810" />
      <g transform={`translate(${lerp(-80, 80, t / 8)},0)`}>
        <Man x={360} y={1760} s={0.95} t={T} top="#2A4A5A" walk />
      </g>
      {Array.from({length: 18}, (_, i) => {
        const u = (T * 0.7 + i / 18) % 1;
        return <circle key={i} cx={380 + Math.cos(i * 2) * u * 260} cy={1000 - u * 300} r={8 + (i % 3) * 3} fill={hot > 0.5 ? '#78350F' : '#B45309'} opacity={0.8 * (1 - u)} />;
      })}
      <g transform="translate(150,1300)">
        <rect x={-110} y={-44} width={220} height={88} rx={12} fill="rgba(10,15,20,0.85)" stroke="#FF8C2A" strokeWidth={3} />
        <text x={0} y={20} textAnchor="middle" fontFamily="Anton" fontSize={60} fill="#FFC98A">
          {Math.round(lerp(30, 34, hot))}°C
        </text>
      </g>
      <Scope x={480} y={560} w={540} h={210} t={T} amp={() => 0.5 + 0.5 * hot} label="ISYARAT" col={hot > 0.5 ? '#EF4444' : AMB} tag={hot > 0.5 ? 'SESAK+' : undefined} />
      <Pop t={T} at={c('tengik', 2) - 0.1} x={760} y={1330}>
        <rect x={-180} y={-36} width={360} height={72} rx={36} fill="rgba(10,15,20,0.9)" stroke="#EF4444" strokeWidth={3} />
        <text x={0} y={12} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={30} fill="#FCA5A5">
          NOTA BERAT → TENGIK
        </text>
      </Pop>
    </Svg>
  );
};
// radar chart: scent profile, Aquatic/Fresh/Citrus highlighted, Smoky crossed
const S4: React.FC<SP> = ({t, T}) => {
  const axes = ['AQUATIC', 'FRESH', 'CITRUS', 'SPICY', 'SMOKY', 'SWEET'];
  const val = [0.95, 0.9, 0.6, 0.3, 0.08, 0.15];
  const grow = ease((T - K.graf) / 1.0);
  const cx = 540, cy = 1060, R = 290;
  const pt = (i: number, r: number) => [cx + Math.sin((i / 6) * Math.PI * 2) * r, cy - Math.cos((i / 6) * Math.PI * 2) * r];
  const hl = (name: string) => T > c(name.toLowerCase(), 3) - 0.1;
  return (
    <Svg>
      <rect width={W} height={H} fill="url(#night)" />
      <Cam z={lerp(1.1, 1, ease(t / 1))} cy={1000}>
        {[0.25, 0.5, 0.75, 1].map((r) => (
          <polygon key={r} points={axes.map((_, i) => pt(i, R * r).join(',')).join(' ')} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={2} />
        ))}
        {axes.map((_, i) => {
          const [x, y] = pt(i, R);
          return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(255,255,255,0.15)" strokeWidth={2} />;
        })}
        <polygon points={axes.map((_, i) => pt(i, R * val[i] * grow).join(',')).join(' ')} fill={AQ} opacity={0.35} stroke={AQ} strokeWidth={5} filter="url(#glow)" />
        {axes.map((a, i) => {
          const [x, y] = pt(i, R + 70);
          const on = (a === 'AQUATIC' || a === 'FRESH' || a === 'CITRUS') && hl(a);
          const smoky = a === 'SMOKY' && T > c('smoky', 3) - 0.1;
          return (
            <g key={a}>
              <text x={x} y={y + 12} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={32} fill={on ? AQ : smoky ? '#EF4444' : '#9FB0BC'} letterSpacing={3}>
                {a}
              </text>
              {smoky && <line x1={x - 80} y1={y + 2} x2={x + 80} y2={y + 2} stroke="#EF4444" strokeWidth={5} />}
            </g>
          );
        })}
      </Cam>
      <g transform="translate(540,580)">
        <rect x={-190} y={-30} width={380} height={60} rx={8} fill={INK} stroke="#C9D3DA" strokeWidth={2} />
        <text x={0} y={11} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={30} fill="#fff" letterSpacing={4}>
          JENIS AROMA
        </text>
      </g>
    </Svg>
  );
};
// smoky closed room vs window with sea breeze
const S5: React.FC<SP> = ({t, T}) => {
  const relief = clamp((T - c('lega', 4) + 0.2) / 0.5);
  return (
    <Svg>
      <rect x={0} y={0} width={540} height={H} fill="#1A1614" />
      <rect x={540} y={0} width={540} height={H} fill="#0B2A3A" />
      <g>
        <rect x={60} y={620} width={420} height={560} rx={10} fill="#2A2220" stroke="#5A4A44" strokeWidth={4} />
        <Haze t={T} o={0.9} col="#6B5A50" />
        <rect x={0} y={0} width={540} height={500} fill="#1A1614" />
        <rect x={0} y={1260} width={540} height={700} fill="#1A1614" />
        <text x={270} y={1240} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={32} fill="#9FB0BC" letterSpacing={4}>
          BILIK ASAP
        </text>
      </g>
      <g>
        <rect x={600} y={620} width={420} height={560} rx={10} fill="#7DD3FC" opacity={0.25} stroke="#BAE6FD" strokeWidth={4} />
        <path d={`M600,1000 ${Array.from({length: 8}, (_, i) => `q26,${i % 2 ? 18 : -18} 52,0`).join(' ')}`} stroke="#38BDF8" strokeWidth={6} fill="none" transform={`translate(${-((T * 40) % 52)},0)`} />
        <rect x={600} y={1000} width={420} height={180} fill="#0EA5E9" opacity={0.35} />
        {Array.from({length: 6}, (_, i) => {
          const u = (T * 0.6 + i / 6) % 1;
          return <path key={i} d={`M${1020 - u * 460},${700 + i * 50} q40,-20 80,0`} stroke="#E0F2FE" strokeWidth={4} fill="none" opacity={1 - u} />;
        })}
        <text x={810} y={1240} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={32} fill="#BAE6FD" letterSpacing={4}>
          ANGIN LAUT
        </text>
      </g>
      <line x1={540} y1={560} x2={540} y2={1280} stroke="#fff" strokeWidth={3} opacity={0.4} />
      <Pop t={T} at={c('lega', 4) - 0.1} x={810} y={1340}>
        <text textAnchor="middle" fontFamily="Anton" fontSize={64} fill={AQ} opacity={relief}>
          LEGA ✔
        </text>
      </Pop>
    </Svg>
  );
};
const CoolStudio: React.FC<{t: number}> = ({t}) => (
  <g>
    <Studio t={t} />
    <rect width={W} height={H} fill="#0EA5E9" opacity={0.08} />
  </g>
);
const Slice: React.FC<{x: number; y: number; r: number; col: string; rot: number}> = ({x, y, r, col, rot}) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <circle r={r} fill={col} stroke="#FEF9C3" strokeWidth={r * 0.12} />
    {Array.from({length: 8}, (_, i) => (
      <line key={i} x1={0} y1={0} x2={Math.cos((i / 8) * Math.PI * 2) * r * 0.85} y2={Math.sin((i / 8) * Math.PI * 2) * r * 0.85} stroke="#FEF9C3" strokeWidth={3} opacity={0.7} />
    ))}
  </g>
);
// hero reveal: Blanco Aqua Fresh, 35ml, wudhuk friendly, notes
const S6: React.FC<SP> = ({t, T}) => {
  const fromDark = ease(t / 0.6);
  const notesOn = T > c('limau', 5) - 0.1;
  return (
    <Svg>
      <CoolStudio t={T} />
      {notesOn &&
        [
          ['#84CC16', -320, 700],
          ['#FACC15', 330, 650],
          ['#A3E635', -300, 1080],
        ].map(([col, dx, y], i) => (
          <g key={i} opacity={ease((T - c('limau', 5) - i * 0.25) / 0.4)}>
            <Slice x={540 + (dx as number)} y={(y as number) + Math.sin(T * 1.5 + i) * 14} r={58} col={col as string} rot={T * 20 + i * 40} />
          </g>
        ))}
      {T > c('sea', 5) - 0.1 &&
        Array.from({length: 14}, (_, i) => {
          const u = (T * 0.4 + i / 14) % 1;
          return <circle key={i} cx={260 + ((i * 113) % 560)} cy={1200 - u * 600} r={6 + (i % 3) * 3} fill="#7DD3FC" opacity={0.7 * Math.sin(u * Math.PI)} filter="url(#glow)" />;
        })}
      <Cam z={lerp(1.15, 1, eio(t / 3.5))} cy={950}>
        <BBottle x={540} y={950} h={640} glow={0.6} reflect />
      </Cam>
      <Pop t={T} at={c('35ml', 5) - 0.1} x={260} y={560}>
        <rect x={-130} y={-36} width={260} height={72} rx={36} fill="rgba(10,15,20,0.85)" stroke={AQ} strokeWidth={3} />
        <text x={0} y={12} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={32} fill="#fff">
          ✔ 35ML
        </text>
      </Pop>
      <Pop t={T} at={c('mesra', 5) - 0.1} x={770} y={560}>
        <rect x={-230} y={-36} width={460} height={72} rx={36} fill="rgba(10,15,20,0.85)" stroke="#4ADE80" strokeWidth={3} />
        <text x={0} y={12} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={30} fill="#fff">
          ✔ MESRA WUDHUK
        </text>
      </Pop>
      <Pop t={T} at={c('sea', 5) - 0.1} x={540} y={1340}>
        <rect x={-340} y={-38} width={680} height={76} rx={38} fill="rgba(10,15,20,0.85)" stroke={AQ} strokeWidth={3} />
        <text x={0} y={12} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={30} fill="#BAE6FD">
          Citrus · Sea Notes · White Musk · Amber
        </text>
      </Pop>
      <rect width={W} height={H} fill="#0A0F14" opacity={1 - fromDark} />
    </Svg>
  );
};
// accords order + clean/fresh/masculine chips
const S7: React.FC<SP> = ({t, T}) => {
  const acc = ['CITRUS', 'AROMATIC', 'MARINE', 'FRESH'];
  const len = [1, 0.82, 0.68, 0.56];
  return (
    <Svg>
      <CoolStudio t={T} />
      <BBottle x={820} y={900} h={520} glow={0.4} />
      <g transform="translate(70,640)">
        <text x={0} y={0} fontFamily="monospace" fontWeight={700} fontSize={28} fill="#C9D2DA" letterSpacing={4}>
          MAIN ACCORDS
        </text>
        {acc.map((a, i) => {
          const k = ease((t - 0.3 - i * 0.25) / 0.5);
          return (
            <g key={a} transform={`translate(0,${50 + i * 90})`}>
              <rect x={0} y={0} width={520 * len[i] * k} height={56} rx={10} fill={AQ} opacity={1 - i * 0.15} />
              <text x={18} y={38} fontFamily={SANS} fontWeight={800} fontSize={28} fill={INK} opacity={k}>
                {a}
              </text>
            </g>
          );
        })}
      </g>
      {['BERSIH', 'SEGAR', 'MASKULIN'].map((w, i) => (
        <Pop key={w} t={T} at={c(w.toLowerCase(), 6) - 0.1} x={190 + i * 230} y={1240}>
          <rect x={-105} y={-34} width={210} height={68} rx={34} fill="rgba(10,15,20,0.85)" stroke={AQ} strokeWidth={3} />
          <text x={0} y={11} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={28} fill="#fff">
            {w}
          </text>
        </Pop>
      ))}
      <Pop t={T} at={c('kerja', 6) - 0.1} x={540} y={1340}>
        <text textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={30} fill="#BAE6FD" letterSpacing={3}>
          KERJA · SOLAT · AKTIVITI LUAR
        </text>
      </Pop>
    </Svg>
  );
};
// CTA: hero bottle + yellow bag
const S8: React.FC<SP> = ({t, T}) => {
  const cta = T > K.tekan - 0.3;
  const pulse = cta ? 1 + 0.08 * Math.sin(T * 9) : 1;
  return (
    <Svg>
      <CoolStudio t={T} />
      <Cam z={lerp(1.1, 0.95, ease(t / 2))} cy={950}>
        <BBottle x={540} y={880} h={680} glow={0.6} reflect />
      </Cam>
      {cta && (
        <g>
          <g transform={`translate(860,1700) scale(${pulse})`}>
            <rect x={-80} y={-80} width={160} height={160} rx={30} fill="#FFD21E" stroke="#fff" strokeWidth={5} />
            <path d="M-40,-20 L40,-20 L34,50 L-34,50 Z" fill="#fff" stroke="#1A1A1A" strokeWidth={5} />
            <path d="M-20,-20 Q-20,-50 0,-50 Q20,-50 20,-20" fill="none" stroke="#1A1A1A" strokeWidth={5} />
          </g>
          <path d={`M600,1520 Q720,1580 ${770 + Math.sin(T * 6) * 8},1640`} stroke="#FFD21E" strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d={`M${740 + Math.sin(T * 6) * 8},1640 L${780 + Math.sin(T * 6) * 8},1660 L${790 + Math.sin(T * 6) * 8},1615`} stroke="#FFD21E" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </Svg>
  );
};
const PLAN: [number, number, React.FC<SP>][] = [
  [0, K.sesak, S1],
  [K.sesak, K.hafiz, S2],
  [K.hafiz, K.graf0, S3],
  [K.graf0, K.analogi, S4],
  [K.analogi, K.hero, S5],
  [K.hero, K.bersih, S6],
  [K.bersih, K.cta, S7],
  [K.cta, 99, S8],
];

export const BlancoVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const fade = clamp((t - (BLANCO_S - 0.5)) / 0.5);
  return (
    <AbsoluteFill style={{background: INK}}>
      {PLAN.map(([a, b, Scene], i) => (t >= a && t < b ? <Scene key={i} t={t - a} d={Math.min(b, BLANCO_S) - a} T={t} /> : null))}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <Headline t={t} />
      <Captions t={t} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile('blanco/audio.mp3')} />
    </AbsoluteFill>
  );
};
