// Szindore 15ml (video 2: suhu & bau) — urban-noir-signal-explainer style.
// KL night vector storytelling (our own flat characters Hana & Nisa), live ISYARAT oscilloscope, then a moody
// studio product finish with the user's bottle photos. No prices, sold counts or reviews (none given).
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import captions from './captions-szindore2.json';
import {Handle3} from './s3/ui3';

export const SZINDORE2_S = 60.4;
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
  tapi: c('tapi', 1),
  sembur: c('sembur', 1),
  laju: c('laju', 1),
  skin: ss(2) - 0.1,
  suhu: c('suhu', 2),
  ice: ss(3) - 0.1,
  dry: ss(4) - 0.1,
  tip: ss(5) - 0.1,
  sembur2: c('sembur', 5),
  bawak: c('bawak', 5),
  vibes: ss(6) - 0.1,
  vanilla: c('sugary', 6),
  gingham: c('gingham', 6),
  poppi: c('floral', 6),
  bag: ss(7) + 1.0,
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
  [0, 'SUHU & BAU', 'WANGI KAT MALL.', 'LAIN KAT LUAR?'],
  [ss(1) - 0.1, 'AMIRA', '11:00 DALAM AIRCOND.', '13:00 BAWAH MATAHARI.'],
  [K.skin, 'PERMUKAAN KULIT', 'SUHU NAIK.', 'BAU CEPAT PUDAR.'],
  [K.ice, 'ANALOGI', 'MACAM AIS.', 'PANAS = CEPAT CAIR.'],
  [K.dry, 'JENIS KULIT', 'KULIT KERING?', 'BAU CEPAT LARI.'],
  [K.tip, 'TIP PALING SENANG', 'PELEMBAP DULU.', 'SEMBUR 1–2 KALI.'],
  [K.vibes, 'IKUT CUACA & MOOD', 'PILIH VIBE KAU.', 'MANIS · SEGAR · FLORAL.'],
  [K.bag, 'SAIZ POKET', 'KECIL, MASUK BEG.', 'TAK PAYAH BOTOL BESAR.'],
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
const MallBg: React.FC = () => (
  <g>
    <rect x={0} y={0} width={W} height={H} fill="#0B1A2A" />
    {Array.from({length: 6}, (_, i) => (
      <rect key={i} x={40 + i * 175} y={520} width={150} height={700} fill="#123049" stroke="#2D5878" strokeWidth={3} />
    ))}
    {Array.from({length: 6}, (_, i) => (
      <rect key={i} x={70 + i * 175} y={560} width={90} height={40} rx={6} fill="#6FB6E8" opacity={0.35} />
    ))}
    <rect x={0} y={1220} width={W} height={700} fill="#0F2233" />
    <rect x={300} y={600} width={480} height={90} rx={12} fill="#0B1A2A" stroke="#6FB6E8" strokeWidth={3} />
    <text x={540} y={662} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={44} fill="#9FD3F0" letterSpacing={10}>
      MALL · 22°C
    </text>
    {/* aircond flow */}
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${200 + i * 300},760 q40,30 0,60 q-40,30 0,60`} stroke="#9FD3F0" strokeWidth={4} fill="none" opacity={0.35} />
    ))}
  </g>
);
const HotBg: React.FC<{t: number}> = ({t}) => (
  <g>
    <defs>
      <linearGradient id="hot" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#3A1A0C" />
        <stop offset="1" stopColor="#7A3A14" />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#hot)" />
    <circle cx={820} cy={640} r={110} fill="#FFB347" filter="url(#glow)" />
    <circle cx={820} cy={640} r={200} fill="#FF8C2A" opacity={0.25} filter="url(#bigglow)" />
    <g opacity={0.9}>
      <Skyline y={1200} o={0.8} />
    </g>
    <rect x={0} y={1220} width={W} height={700} fill="#2A1810" />
    {/* heat shimmer */}
    {Array.from({length: 7}, (_, i) => (
      <path key={i} d={`M${60 + i * 150},${1180 - ((t * 120 + i * 50) % 300)} q20,-20 0,-40 q-20,-20 0,-40`} stroke="#FFC98A" strokeWidth={3} fill="none" opacity={0.4} />
    ))}
  </g>
);
// hook: pan from cool mall to hot street, Amira walks across
const S1: React.FC<SP> = ({t, d, T}) => {
  const pan = eio((t - 1.2) / 2.2);
  return (
    <Svg>
      <g transform={`translate(${-pan * 1080},0)`}>
        <MallBg />
        <g transform="translate(1080,0)">
          <HotBg t={T} />
        </g>
      </g>
      <g transform={`translate(0,${Math.abs(Math.sin(T * 6)) * -10})`}>
        <Woman x={lerp(380, 560, pan)} y={1720} s={0.95} t={T} tud={pan > 0.5 ? '#9A5A3A' : '#4A6A8A'} top="#2A4A5A" arm="down" sniff={pan > 0.8 ? 0.7 : 0} eyes={pan > 0.8 ? 'wide' : 'open'} />
      </g>
      {Array.from({length: 18}, (_, i) => {
        const u = (T * (0.3 + pan * 0.9) + i / 18) % 1;
        return <circle key={i} cx={560 + Math.cos(i * 2.1) * u * 260} cy={1000 - u * 380} r={4 + (i % 3) * 3} fill={AMB} opacity={0.8 * (1 - u)} filter="url(#glow)" />;
      })}
    </Svg>
  );
};
// 11:00 aircond spray -> 13:00 sun, molecules fly off fast
const S2: React.FC<SP> = ({t, T}) => {
  const hot = T >= K.tapi - 0.2;
  const k = ease((T - (K.tapi - 0.2)) / 0.5);
  return (
    <Svg>
      {hot ? <HotBg t={T} /> : <MallBg />}
      <Cam z={1 + 0.04 * t} cy={1100}>
        <Woman x={400} y={1760} s={1} t={T} tud={hot ? '#9A5A3A' : '#4A6A8A'} top="#2A4A5A" arm={hot ? 'down' : 'spray'} eyes={hot ? 'closed' : 'open'} />
        {!hot && <Bottle x={560} y={900} h={160} src="vanilla" r={-20} />}
        {!hot &&
          T > K.sembur - 0.1 &&
          Array.from({length: 22}, (_, i) => {
            const u = ((T - K.sembur) * 1.3 + i / 22) % 1;
            return <circle key={i} cx={510 - u * 240} cy={860 + Math.sin(i * 7) * u * 80} r={3 + u * 6} fill="#fff" opacity={0.6 * (1 - u)} />;
          })}
        {hot &&
          Array.from({length: 34}, (_, i) => {
            const u = (T * 1.4 + i / 34) % 1;
            return <circle key={i} cx={400 + Math.cos(i * 1.7) * (60 + u * 420)} cy={1100 - u * 640} r={4 + (i % 3) * 3} fill={AMB} opacity={0.9 * (1 - u)} filter="url(#glow)" />;
          })}
      </Cam>
      <Clock x={820} y={1100} r={120} h={hot ? 11 + 2 * k : 11} m={0} label={hot ? '13:00' : '11:00'} />
      <Pop t={T} at={K.laju - 0.3} x={540} y={1390}>
        <rect x={-260} y={-40} width={520} height={80} rx={40} fill="rgba(10,15,20,0.85)" stroke="#FF8C2A" strokeWidth={3} />
        <text x={0} y={13} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={36} fill="#FFC98A" letterSpacing={2}>
          MERUAP 2× LEBIH LAJU
        </text>
      </Pop>
    </Svg>
  );
};
// skin surface macro: temp rises 22 -> 34, evaporation rate scope spikes
const S3: React.FC<SP> = ({t, d, T}) => {
  const zin = eio(t / 0.9);
  const heat = clamp((T - K.suhu) / 2.2);
  const temp = Math.round(lerp(22, 34, heat));
  const col = heat > 0.5 ? '#FF8C2A' : '#6FB6E8';
  return (
    <Svg blur={(1 - zin) * 12}>
      <rect width={W} height={H} fill="url(#night)" />
      <rect width={W} height={H} fill="#FF6A1A" opacity={0.12 * heat} />
      <Cam z={lerp(1.9, 1, zin)} cy={1000}>
        {/* skin layers */}
        <path d={`M0,980 ${Array.from({length: 13}, (_, i) => `Q${i * 90 + 45},${960 - (i % 2) * 18} ${(i + 1) * 90},980`).join(' ')} L1080,1260 L0,1260 Z`} fill="#C98A6A" />
        <rect x={0} y={1040} width={W} height={220} fill="#A8684C" />
        {Array.from({length: 7}, (_, i) => (
          <ellipse key={i} cx={80 + i * 155} cy={985} rx={16} ry={8} fill="#7A4434" />
        ))}
        {/* molecules leaving the skin */}
        {Array.from({length: 30}, (_, i) => {
          const sp = 0.25 + heat * 1.1;
          const u = (T * sp + i / 30) % 1;
          return <circle key={i} cx={60 + ((i * 131) % 960) + Math.sin(u * 6 + i) * 30} cy={960 - u * 380} r={5 + (i % 3) * 3} fill={AMB} opacity={0.9 * (1 - u)} filter="url(#glow)" />;
        })}
      </Cam>
      {/* thermometer */}
      <g transform="translate(140,600)">
        <rect x={-22} y={0} width={44} height={240} rx={22} fill="#101820" stroke="#C9D3DA" strokeWidth={3} />
        <rect x={-12} y={230 - 200 * (0.2 + 0.8 * heat)} width={24} height={200 * (0.2 + 0.8 * heat)} rx={12} fill={col} />
        <circle cx={0} cy={250} r={36} fill={col} />
        <text x={56} y={150} fontFamily="Anton" fontSize={70} fill="#fff">
          {temp}°C
        </text>
      </g>
      <Scope x={480} y={560} w={540} h={220} t={T} amp={() => 0.2 + 0.8 * heat} label="KADAR MERUAP" col={col} tag={heat > 0.6 ? 'LAJU ↑' : 'STABIL'} />
      <Pop t={T} at={K.suhu - 0.1} x={290} y={1330}>
        <rect x={-210} y={-34} width={420} height={68} rx={34} fill="rgba(10,15,20,0.85)" stroke="#6FB6E8" strokeWidth={3} />
        <text x={0} y={12} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={30} fill="#9FD3F0">
          22°C · STABIL
        </text>
      </Pop>
      <Pop t={T} at={K.suhu + 1.6} x={790} y={1330}>
        <rect x={-230} y={-34} width={460} height={68} rx={34} fill="rgba(10,15,20,0.85)" stroke="#FF8C2A" strokeWidth={3} />
        <text x={0} y={12} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={30} fill="#FFC98A">
          34°C · LAJU MERUAP
        </text>
      </Pop>
    </Svg>
  );
};
const Glass: React.FC<{x: number; y: number; melt: number; t: number}> = ({x, y, melt, t}) => (
  <g transform={`translate(${x},${y})`}>
    <path d="M-120,-180 L-100,180 Q-98,200 -78,200 L78,200 Q98,200 100,180 L120,-180 Z" fill="rgba(200,230,255,0.12)" stroke="#C9E6F7" strokeWidth={5} />
    <path d={`M${-112 + 4},${-60 - melt * 60} L-100,180 Q-98,196 -78,196 L78,196 Q98,196 100,180 L${112 - 4},${-60 - melt * 60} Z`} fill="#6FB6E8" opacity={0.35} />
    {[[-40, -90], [30, -60], [-10, 10], [45, 40]].map(([cx, cy], i) => {
      const s = clamp(1 - melt * (0.7 + i * 0.1), 0, 1);
      return s > 0.02 ? <rect key={i} x={cx - 34 * s} y={cy - 34 * s + Math.sin(t * 2 + i) * 4} width={68 * s} height={68 * s} rx={10} fill="#EAF6FF" stroke="#9FD3F0" strokeWidth={3} opacity={0.9} transform={`rotate(${i * 17 - 20},${cx},${cy})`} /> : null;
    })}
  </g>
);
// ice cup: aircond room (keeps) vs hot sun (melts)
const S4: React.FC<SP> = ({t, d, T}) => {
  const melt = clamp(t / (d - 0.5));
  return (
    <Svg>
      <rect x={0} y={0} width={540} height={H} fill="#0B1A2A" />
      <g clipPath="url(#rhs)">
        <rect x={540} y={0} width={540} height={H} fill="#5A2810" />
        <circle cx={900} cy={620} r={90} fill="#FFB347" filter="url(#glow)" />
      </g>
      <line x1={540} y1={500} x2={540} y2={1400} stroke="#fff" strokeWidth={3} opacity={0.4} />
      <Glass x={270} y={1000} melt={0.05} t={T} />
      <Glass x={810} y={1000} melt={melt} t={T} />
      {Array.from({length: 6}, (_, i) => (
        <path key={i} d={`M${640 + i * 60},${1200 - ((T * 100 + i * 40) % 260)} q14,-14 0,-28 q-14,-14 0,-28`} stroke="#FFC98A" strokeWidth={3} fill="none" opacity={0.5} />
      ))}
      <text x={270} y={1300} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={34} fill="#9FD3F0" letterSpacing={4}>
        AIRCOND · KEKAL
      </text>
      <text x={810} y={1300} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={34} fill="#FFC98A" letterSpacing={4}>
        PANAS · CAIR
      </text>
    </Svg>
  );
};
// dry vs moist skin: particles escape vs stick
const S5: React.FC<SP> = ({t, T}) => (
  <Svg>
    <rect width={W} height={H} fill="url(#night)" />
    {[0, 1].map((side) => {
      const x0 = side * 540;
      const dry = side === 0;
      return (
        <g key={side}>
          <rect x={x0 + 30} y={560} width={480} height={720} rx={24} fill="rgba(10,15,20,0.6)" stroke={dry ? '#9FB0BC' : AMB} strokeWidth={3} />
          <rect x={x0 + 50} y={1000} width={440} height={240} rx={14} fill={dry ? '#B48466' : '#D49A76'} />
          {dry ? (
            Array.from({length: 7}, (_, i) => <path key={i} d={`M${x0 + 80 + i * 60},1010 l20,40 l-14,30 l22,50`} stroke="#7A4E38" strokeWidth={3} fill="none" />)
          ) : (
            <g>
              <rect x={x0 + 50} y={1000} width={440} height={40} rx={14} fill="#fff" opacity={0.25} />
              {Array.from({length: 5}, (_, i) => <ellipse key={i} cx={x0 + 110 + i * 80} cy={1060} rx={22} ry={8} fill="#fff" opacity={0.35} />)}
            </g>
          )}
          {Array.from({length: 16}, (_, i) => {
            if (dry) {
              const u = (T * 0.9 + i / 16) % 1;
              return <circle key={i} cx={x0 + 80 + ((i * 97) % 380) + Math.sin(u * 5 + i) * 20} cy={990 - u * 400} r={6} fill={AMB} opacity={0.9 * (1 - u)} filter="url(#glow)" />;
            }
            const bob = Math.sin(T * 2 + i) * 6;
            return <circle key={i} cx={x0 + 80 + ((i * 97) % 380)} cy={960 + bob - (i % 3) * 30} r={6} fill={AMB} opacity={0.9} filter="url(#glow)" />;
          })}
          <rect x={x0 + 120} y={590} width={300} height={56} rx={8} fill={INK} stroke={dry ? '#9FB0BC' : AMB} strokeWidth={2} />
          <text x={x0 + 270} y={629} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={28} fill={dry ? '#fff' : AMB} letterSpacing={3}>
            {dry ? 'KULIT KERING' : 'KULIT LEMBAP'}
          </text>
          <text x={x0 + 270} y={760} textAnchor="middle" fontFamily="Anton" fontSize={54} fill={dry ? '#9FB0BC' : AMB}>
            {dry ? 'BAU LARI' : 'BAU MELEKAT'}
          </text>
        </g>
      );
    })}
  </Svg>
);
// tip: moisturiser on pulse point, spray 1-2x, carry 15ml
const S6: React.FC<SP> = ({t, T}) => {
  const step = T < K.sembur2 - 0.2 ? 0 : T < K.bawak - 0.2 ? 1 : 2;
  if (step === 2) {
    return (
      <Svg>
        <Studio t={T} />
        <Cam z={lerp(1.12, 1, eio((T - K.bawak) / 2.5))} cy={1000}>
          <Bottle x={540} y={870} h={640} src="vanilla" glow={0.6} reflect />
        </Cam>
        <Pop t={T} at={c('15ml', 5) - 0.1} x={540} y={1330}>
          <rect x={-250} y={-40} width={500} height={80} rx={40} fill="rgba(10,15,20,0.85)" stroke={AMB} strokeWidth={3} />
          <text x={0} y={13} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={34} fill="#fff" letterSpacing={2}>
            15ML · UNTUK TOUCH UP
          </text>
        </Pop>
      </Svg>
    );
  }
  return (
    <Svg>
      <rect width={W} height={H} fill="url(#night)" />
      {/* forearm */}
      <path d="M-40,1060 Q400,980 760,1010 Q860,1020 900,1080 Q860,1150 760,1160 Q400,1190 -40,1180 Z" fill="#D49A76" stroke="#A8684C" strokeWidth={3} />
      <path d="M560,1060 q30,-10 60,0 q30,10 60,0" stroke="#7A9AB8" strokeWidth={4} fill="none" opacity={0.6} />
      {/* pulse rings */}
      {[0, 1, 2].map((i) => {
        const k = (T * 0.9 + i / 3) % 1;
        return <circle key={i} cx={620} cy={1080} r={30 + k * 90} fill="none" stroke={AMB} strokeWidth={3} opacity={0.7 * (1 - k)} />;
      })}
      <Pop t={T} at={c('nadi', 5) - 0.1} x={620} y={900}>
        <rect x={-90} y={-30} width={180} height={60} rx={8} fill={INK} stroke={AMB} strokeWidth={2} />
        <text x={0} y={11} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={30} fill={AMB} letterSpacing={4}>
          NADI
        </text>
      </Pop>
      {step === 0 && (
        <g transform={`translate(${lerp(900, 660, ease((T - c('sapu', 5)) / 0.6))},${lerp(760, 1040, ease((T - c('sapu', 5)) / 0.6))})`}>
          <rect x={-50} y={-130} width={100} height={150} rx={18} fill="#EDE6DC" stroke="#9A8A78" strokeWidth={3} />
          <rect x={-40} y={-160} width={80} height={36} rx={8} fill="#B8A898" />
          <text x={0} y={-48} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={20} fill="#6A5A48">
            LOTION
          </text>
        </g>
      )}
      {step === 0 && T > c('pelembap', 5) && <ellipse cx={620} cy={1080} rx={70} ry={26} fill="#fff" opacity={0.45 * ease((T - c('pelembap', 5)) / 0.6)} />}
      {step === 1 && (
        <g>
          <Bottle x={800} y={760} h={280} src="vanilla" r={-25} />
          {Array.from({length: 18}, (_, i) => {
            const u = ((T - K.sembur2) * 1.4 + i / 18) % 1;
            return <circle key={i} cx={740 - u * 140} cy={860 + u * 200 + Math.sin(i * 5) * u * 40} r={3 + u * 6} fill="#fff" opacity={0.6 * (1 - u)} />;
          })}
          {[0, 1].map((i) => (
            <Pop key={i} t={T} at={K.sembur2 + 0.3 + i * 0.4} x={300 + i * 150} y={760}>
              <circle r={56} fill="rgba(251,191,36,0.15)" stroke={AMB} strokeWidth={4} />
              <text y={18} textAnchor="middle" fontFamily="Anton" fontSize={52} fill="#fff">
                {i + 1}×
              </text>
            </Pop>
          ))}
          <Pop t={T} at={K.sembur2 + 1.1} x={375} y={880}>
            <text textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={42} fill="#4ADE80">
              ✔ CUKUP
            </text>
          </Pop>
        </g>
      )}
    </Svg>
  );
};
// vibes: pan Sugary Vanilla -> Gingham Plaid -> Happy Poppi
const S7: React.FC<SP> = ({t, T}) => {
  const step = T < K.gingham - 0.2 ? 0 : T < K.poppi - 0.2 ? 1 : 2;
  const at = [K.vanilla, K.gingham, K.poppi][step] - 0.2;
  const k = eio((T - at) / 0.45);
  const px = -step * 1080 + (step > 0 ? (1 - k) * 1080 : 0);
  const notes = [
    ['SUGARY VANILLA', 'MANIS LEMBUT', '#F2A3C4', 'vanilla'],
    ['GINGHAM PLAID', 'SEGAR CERIA', '#F27AA0', 'gingham'],
    ['HAPPY POPPI', 'FLORAL MANIS', '#EF5A4A', 'poppi'],
  ];
  return (
    <Svg>
      <Studio t={T} />
      <g transform={`translate(${px},0)`}>
        {notes.map(([name, mood, col, src], i) => (
          <g key={name} transform={`translate(${540 + i * 1080},0)`}>
            <ellipse cx={0} cy={850} rx={360} ry={420} fill={col} opacity={0.18} filter="url(#bigglow)" />
            <Bottle x={0} y={850} h={700} src={src} glow={0.4} reflect />
            {Array.from({length: 10}, (_, j) => {
              const u = (T * 0.15 + j / 10) % 1;
              return <circle key={j} cx={-360 + ((j * 137) % 720)} cy={1150 - u * 700} r={6 + (j % 3) * 4} fill={col} opacity={0.7 * Math.sin(u * Math.PI)} filter="url(#glow)" />;
            })}
            <g transform="translate(0,1330)">
              <rect x={-300} y={-60} width={600} height={120} rx={20} fill="rgba(10,15,20,0.85)" stroke={col} strokeWidth={3} />
              <text x={0} y={-6} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={44} fill="#fff" letterSpacing={2}>
                {name}
              </text>
              <text x={0} y={38} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={28} fill={col} letterSpacing={3}>
                {mood}
              </text>
            </g>
          </g>
        ))}
      </g>
    </Svg>
  );
};

const S9: React.FC<SP> = ({t, T}) => {
  const drop = ease(t / 0.8);
  const zip = ease((t - 1.1) / 0.6);
  const cta = T > K.tekan - 0.3;
  const pulse = cta ? 1 + 0.08 * Math.sin(T * 9) : 1;
  return (
    <Svg>
      <Studio t={T} />
      <Cam z={lerp(1.1, 0.95, ease((T - (K.tekan - 0.8)) / 0.8))} cy={1000}>
        <Bottle x={540} y={lerp(560, 820, drop)}  h={420} src="vanilla" />
        {/* handbag */}
        <path d="M300,760 Q300,560 540,560 Q780,560 780,760" stroke="#2A1A10" strokeWidth={26} fill="none" />
        <path d="M220,800 L860,800 L820,1220 Q810,1260 770,1260 L310,1260 Q270,1260 260,1220 Z" fill="#7A4A2E" stroke="#3A2010" strokeWidth={6} />
        <rect x={220} y={790} width={640} height={30} rx={8} fill="#5A3420" />
        <line x1={240} y1={805} x2={240 + 600 * zip} y2={805} stroke={AMB} strokeWidth={8} strokeDasharray="14 8" />
        <circle cx={240 + 600 * zip} cy={805} r={14} fill={AMB} />
        <rect x={500} y={900} width={80} height={60} rx={8} fill={AMB} opacity={0.8} />
      </Cam>
      {cta && (
        <g>
          <g transform={`translate(860,1700) scale(${pulse})`}>
            <rect x={-80} y={-80} width={160} height={160} rx={30} fill="#FFD21E" stroke="#fff" strokeWidth={5} />
            <path d="M-40,-20 L40,-20 L34,50 L-34,50 Z" fill="#fff" stroke="#1A1A1A" strokeWidth={5} />
            <path d="M-20,-20 Q-20,-50 0,-50 Q20,-50 20,-20" fill="none" stroke="#1A1A1A" strokeWidth={5} />
          </g>
          <path d={`M600,1500 Q720,1560 ${770 + Math.sin(T * 6) * 8},1640`} stroke="#FFD21E" strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d={`M${740 + Math.sin(T * 6) * 8},1640 L${780 + Math.sin(T * 6) * 8},1660 L${790 + Math.sin(T * 6) * 8},1615`} stroke="#FFD21E" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </Svg>
  );
};

const PLAN: [number, number, React.FC<SP>][] = [
  [0, ss(1) - 0.1, S1],
  [ss(1) - 0.1, K.skin, S2],
  [K.skin, K.ice, S3],
  [K.ice, K.dry, S4],
  [K.dry, K.tip, S5],
  [K.tip, K.vibes, S6],
  [K.vibes, K.bag, S7],
  [K.bag, 99, S9],
];

export const Szindore2Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const fade = clamp((t - (SZINDORE2_S - 0.5)) / 0.5);
  return (
    <AbsoluteFill style={{background: INK}}>
      {PLAN.map(([a, b, Scene], i) => (t >= a && t < b ? <Scene key={i} t={t - a} d={Math.min(b, SZINDORE2_S) - a} T={t} /> : null))}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <Headline t={t} />
      <Captions t={t} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile('szindore2/audio.mp3')} />
    </AbsoluteFill>
  );
};
