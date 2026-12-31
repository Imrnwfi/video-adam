// Szindore 15ml Extrait de Parfum — urban-noir-signal-explainer style.
// KL night vector storytelling (our own flat characters Hana & Nisa), live ISYARAT oscilloscope, then a moody
// studio product finish with the user's bottle photos. No prices, sold counts or reviews (none given).
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import captions from './captions-szindore.json';
import {Handle3} from './s3/ui3';

export const SZINDORE_S = 56.0;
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
  hana: ss(1) - 0.1,
  sembur: c('sembur', 1),
  tengah: c('tengah', 1),
  nose: ss(2) - 0.1,
  isyarat: c('isyarat', 2),
  lemah: c('lemah', 2),
  fan: ss(3) - 0.1,
  nisa: ss(4) - 0.1,
  tarik: c('tarik', 4),
  warn: ss(5) - 0.1,
  lima: c('56', 5),
  orang: c('orang', 5),
  pocket: ss(6) - 0.1,
  saiz: c('saiz', 6),
  moods: ss(7) - 0.1,
  vanilla: c('sugary', 7),
  gingham: c('gingham', 7),
  dark: c('into', 7),
  lain: c('banyak', 7),
  bag: ss(8) - 0.1,
  tekan: c('tekan', 8),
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
  [0, 'DERIA BAU', 'KAU TAK BAU PERFUME?', 'ORANG LAIN BOLEH.'],
  [K.hana, 'HANA', '08:00 SEMBUR.', '12:30 “DAH HILANG?”'],
  [K.nose, 'DALAM HIDUNG', 'RESEPTOR PENAT.', 'ISYARAT MAKIN LEMAH.'],
  [K.fan, 'BUNYI LATAR', 'MACAM KIPAS.', 'KAU TAK PERASAN.'],
  [K.nisa, 'NISA', 'BARU NAIK TREN.', 'TERUS BAU WANGI.'],
  [K.warn, 'JANGAN OVERSPRAY', 'KAU RASA SIKIT.', 'ORANG RASA KUAT.'],
  [K.pocket, 'SAIZ POKET', '15ML SZINDORE.', 'HIDUNG TAK “KEBAS”.'],
  [K.moods, 'PILIH MOOD', 'MANIS · CERIA · GELAP.', 'BANYAK LAGI PILIHAN.'],
  [K.bag, 'SAIZ POKET', 'MASUK BEG TANGAN.', 'KERJA ATAU MALAM.'],
];
const Headline: React.FC<{t: number}> = ({t}) => {
  let i = 0;
  while (i < HEADS.length - 1 && t >= HEADS[i + 1][0]) i++;
  const [at, eb, hl, pl] = HEADS[i];
  const k = ease((t - at) / 0.35);
  return (
    <div key={i} style={{position: 'absolute', left: 64, top: 190, right: 60, transform: `translateX(${(1 - k) * -40}px)`, opacity: k, textShadow: '0 4px 18px rgba(0,0,0,0.7)'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: AMB}}>
        <div style={{width: 18, height: 18, background: AMB}} />
        {eb}
      </div>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 70, color: '#fff', lineHeight: 1.05, marginTop: 10}}>{hl}</div>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 56, color: AMB, lineHeight: 1.1, marginTop: 6, opacity: ease((t - at - 0.25) / 0.3)}}>{pl}</div>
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
    <div style={{position: 'absolute', left: 70, right: 70, top: 1440, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 16px'}}>
      {p.words.map((w, k) => (
        <span key={k} style={{fontFamily: SANS, fontWeight: w.key ? 900 : 600, fontSize: 60, color: w.key ? AMB : '#fff', opacity: t >= w.start - 0.04 ? 1 : 0.45, textShadow: '0 3px 14px rgba(0,0,0,0.9)', lineHeight: 1.2}}>
          {w.text}
        </span>
      ))}
    </div>
  );
};

/* ---------------- scenes ---------------- */
type SP = {t: number; d: number; T: number};
const Train: React.FC<{t: number; o?: number}> = ({t, o = 1}) => (
  <g opacity={o}>
    <rect width={W} height={H} fill="url(#night)" />
    <g transform={`translate(${-((t * 120) % 400)},0)`}>
      <Skyline y={1000} />
      <g transform="translate(1080,0)">
        <Skyline y={1000} />
      </g>
    </g>
    {/* window frames */}
    <rect x={0} y={520} width={W} height={60} fill="#1A242C" />
    <rect x={0} y={1000} width={W} height={920} fill="#16202A" />
    {[0, 360, 720, 1080].map((x) => (
      <rect key={x} x={x - 20} y={520} width={40} height={500} fill="#1A242C" />
    ))}
    <rect x={0} y={1300} width={W} height={80} fill="#22303C" />
    <line x1={0} y1={600} x2={W} y2={600} stroke="#4A5A66" strokeWidth={8} />
  </g>
);
// hook: LRT, Hana seated, neighbour catches amber scent
const S1: React.FC<SP> = ({t, T}) => (
  <Svg>
    <Train t={T} />
    <Cam z={1 + 0.04 * t} cy={1200}>
      <Woman x={340} y={1700} s={0.95} t={T} tud="#7A4A5E" top="#3A5A6A" sit eyes="open" />
      <Woman x={760} y={1700} s={0.95} t={T} tud="#4A5A3A" top="#6A4A3A" sit flip sniff={clamp((T - 1.5) / 0.5)} eyes={T > 2 ? 'wide' : 'open'} />
      {/* scent trail */}
      {Array.from({length: 14}, (_, i) => {
        const u = ((T * 0.5 + i / 14) % 1);
        return <circle key={i} cx={420 + u * 300} cy={1010 - Math.sin(u * 6 + i) * 40 - u * 40} r={6 + (i % 3) * 3} fill={AMB} opacity={0.8 * Math.sin(u * Math.PI)} filter="url(#glow)" />;
      })}
    </Cam>
  </Svg>
);
// Hana sprays at 08:00, jump to 12:30, sniffs wrist
const S2: React.FC<SP> = ({t, T}) => {
  const jump = T >= K.tengah - 0.2;
  const spin = ease((T - (K.tengah - 0.2)) / 0.5);
  const h = jump ? 8 + 4.5 * spin : 8;
  return (
    <Svg>
      <rect width={W} height={H} fill="url(#night)" />
      <Skyline y={1100} o={0.6} />
      <rect x={0} y={1350} width={W} height={570} fill="#16202A" />
      <Cam z={1 + 0.05 * t} cy={1100}>
        <Woman x={420} y={1760} s={1} t={T} tud="#7A4A5E" top="#3A5A6A" arm={jump ? 'wrist' : 'spray'} sniff={jump ? 0.6 : 0} eyes={jump ? 'closed' : 'open'} />
        {!jump && (
          <g>
            <Bottle x={580} y={900} h={160} src="vanilla" r={-20} />
            {Array.from({length: 24}, (_, i) => {
              const u = ((T - K.sembur) * 1.4 + i / 24) % 1;
              if (T < K.sembur - 0.1) return null;
              return <circle key={i} cx={530 - u * 260} cy={860 + Math.sin(i * 7) * u * 90} r={3 + u * 6} fill="#fff" opacity={0.6 * (1 - u)} />;
            })}
          </g>
        )}
        {jump && (
          <text x={640} y={700} fontFamily={SANS} fontWeight={900} fontSize={120} fill={AMB} opacity={spin} filter="url(#glow)">
            ?
          </text>
        )}
      </Cam>
      <Clock x={820} y={1080} r={130} h={h} m={jump ? 30 * spin : 0} label={jump ? '12:30' : '08:00'} />
    </Svg>
  );
};
// inside the nose: receptors light up, signal decays
const S3: React.FC<SP> = ({t, d, T}) => {
  const zin = eio(t / 0.9);
  const decay = lerp(1, 0.12, (T - K.isyarat) / (K.fan - K.isyarat));
  return (
    <Svg blur={(1 - zin) * 12}>
      <rect width={W} height={H} fill="#0A0F14" />
      <Cam z={lerp(2.2, 1, zin)} cy={1000}>
        {/* nasal cavity walls */}
        <path d="M0,700 Q300,640 540,760 Q780,880 1080,780 L1080,1300 Q780,1200 540,1320 Q300,1440 0,1300 Z" fill="#2A1A20" stroke="#5A3040" strokeWidth={4} />
        {/* receptor cells */}
        {Array.from({length: 11}, (_, i) => {
          const x = 60 + i * 96;
          const yy = 760 + Math.sin(i * 0.9) * 50;
          const lit = decay * (0.6 + 0.4 * Math.sin(T * 6 + i));
          return (
            <g key={i}>
              <path d={`M${x},${yy + 40} Q${x - 10},${yy - 20} ${x},${yy - 60}`} stroke="#E8A0B0" strokeWidth={4} fill="none" />
              <circle cx={x} cy={yy + 50} r={26} fill="#3A2028" stroke="#E8A0B0" strokeWidth={3} />
              <circle cx={x} cy={yy + 50} r={22} fill={AMB} opacity={lit} filter="url(#glow)" />
            </g>
          );
        })}
        {/* molecules streaming in */}
        {Array.from({length: 30}, (_, i) => {
          const u = (T * 0.4 + i / 30) % 1;
          return (
            <g key={i} transform={`translate(${-60 + u * 1200},${1000 + Math.sin(u * 8 + i) * 120})`} opacity={0.9}>
              <circle r={9} fill="#F9D27A" />
              <circle cx={14} cy={-6} r={6} fill="#F5A97A" />
              <line x1={0} y1={0} x2={14} y2={-6} stroke="#fff" strokeWidth={2} />
            </g>
          );
        })}
      </Cam>
      <Pop t={T} at={c('reseptor', 2) - 0.1} x={540} y={680}>
        <rect x={-150} y={-36} width={300} height={72} rx={10} fill={INK} stroke={AMB} strokeWidth={3} />
        <text x={0} y={13} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={36} fill={AMB} letterSpacing={4}>
          RESEPTOR
        </text>
      </Pop>
      {T > K.isyarat - 0.2 && <Scope x={90} y={1180} w={900} h={220} t={T} amp={(u) => lerp(1, decay, u)} label="ISYARAT" tag={decay < 0.4 ? 'LEMAH ↓' : undefined} />}
    </Svg>
  );
};
// desk fan, sound waves fade
const S4: React.FC<SP> = ({t, d, T}) => {
  const fade = clamp(1 - t / d);
  return (
    <Svg>
      <rect width={W} height={H} fill="url(#night)" />
      <g transform="translate(540,960)">
        <rect x={-14} y={60} width={28} height={300} fill="#3A4A56" />
        <ellipse cx={0} cy={370} rx={140} ry={30} fill="#3A4A56" />
        <circle r={220} fill="none" stroke="#5A6A76" strokeWidth={8} />
        {Array.from({length: 12}, (_, i) => (
          <line key={i} x1={0} y1={0} x2={0} y2={-220} stroke="#5A6A76" strokeWidth={3} transform={`rotate(${i * 30})`} />
        ))}
        <g transform={`rotate(${T * 900})`}>
          {[0, 120, 240].map((a) => (
            <path key={a} d="M0,0 Q60,-80 20,-190 Q-40,-140 0,0 Z" fill="#8FA6B4" opacity={0.75} transform={`rotate(${a})`} />
          ))}
        </g>
        <circle r={30} fill={AMB} />
        {[0, 1, 2].map((i) => {
          const k = (T * 0.8 + i / 3) % 1;
          return <path key={i} d={`M${260 + k * 160},-120 Q${300 + k * 180},0 ${260 + k * 160},120`} stroke="#fff" strokeWidth={6} fill="none" opacity={fade * (1 - k)} />;
        })}
      </g>
      <Scope x={140} y={1180} w={800} h={160} t={T} amp={() => 0.15 + 0.7 * fade} label="BUNYI" col="#9FD3F0" />
    </Svg>
  );
};
// Nisa boards: split-screen HANA flat vs NISA spikes
const S5: React.FC<SP> = ({t, T}) => {
  const split = ease((T - (K.tarik - 0.5)) / 0.4);
  const pan = ease(t / 0.4);
  const nisaAmp = T > K.tarik ? 1 : 0.4;
  return (
    <Svg>
      <Train t={T} />
      <Cam z={1.02} x={(1 - pan) * 500} cy={1200}>
        <Woman x={280} y={1700} s={0.9} t={T} tud="#7A4A5E" top="#3A5A6A" sit eyes="closed" />
        <Woman x={800} y={1720} s={0.95} t={T} tud="#D07A4A" top="#2A4A6A" flip arm="hold" sniff={T > K.tarik ? 0.8 : 0} eyes={T > K.tarik ? 'wide' : 'open'} />
        {T > K.tarik &&
          Array.from({length: 16}, (_, i) => {
            const u = ((T - K.tarik) * 0.8 + i / 16) % 1;
            return <circle key={i} cx={760 + Math.cos(i) * u * 200} cy={900 + Math.sin(i * 2) * u * 160} r={5 + (i % 3) * 3} fill={AMB} opacity={Math.sin(u * Math.PI)} filter="url(#glow)" />;
          })}
      </Cam>
      {split > 0 && (
        <g opacity={split} transform={`translate(0,${(1 - split) * 40})`}>
          <Scope x={50} y={1160} w={470} h={200} t={T} amp={() => 0.08} label="HANA" col="#9FB0BC" tag="DAH BIASA" />
          <Scope x={560} y={1160} w={470} h={200} t={T} amp={() => nisaAmp} label="NISA" col={AMB} tag={T > K.tarik ? 'KUAT!' : undefined} />
        </g>
      )}
    </Svg>
  );
};
// overspray warning: spray counter 1..6, X; neighbour waveform spikes
const S6: React.FC<SP> = ({t, T}) => {
  const n = Math.min(6, Math.floor((T - K.lima + 0.3) * 5));
  return (
    <Svg>
      <rect width={W} height={H} fill="url(#night)" />
      <Skyline y={1150} o={0.45} />
      <g transform="translate(540,880)">
        <Bottle x={-200} y={0} h={360} src="vanilla" r={-10} glow={0.5} />
        {Array.from({length: Math.max(0, n)}, (_, i) => (
          <g key={i} transform={`translate(${60 + (i % 3) * 120},${-110 + Math.floor(i / 3) * 130})`}>
            <circle r={48} fill="rgba(251,191,36,0.15)" stroke={AMB} strokeWidth={3} />
            <text y={16} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={46} fill="#fff">
              {i + 1}×
            </text>
          </g>
        ))}
        {n >= 5 && (
          <g opacity={ease((T - K.lima - 1.0) / 0.25)}>
            <path d="M40,-180 L420,180 M420,-180 L40,180" stroke="#EF4444" strokeWidth={22} strokeLinecap="round" filter="url(#glow)" />
          </g>
        )}
      </g>
      {T > K.orang - 0.2 && (
        <g>
          <Scope x={50} y={1160} w={470} h={190} t={T} amp={() => 0.15} label="KAU" col="#9FB0BC" tag="SIKIT" />
          <Scope x={560} y={1160} w={470} h={190} t={T} amp={() => 1} label="ORANG SEBELAH" col="#EF4444" tag="KUAT!" />
        </g>
      )}
    </Svg>
  );
};
// studio: pocket 15ml hero on misty stone
const S7: React.FC<SP> = ({t, T}) => {
  const fromDark = ease(t / 0.6);
  return (
    <Svg>
      <Studio t={T} />
      <Cam z={lerp(1.15, 1, eio(t / 3))} cy={1000}>
        <Bottle x={540} y={850} h={720} src="vanilla" glow={0.6} reflect />
      </Cam>
      <Pop t={T} at={K.saiz - 0.1} x={540} y={1340}>
        <rect x={-260} y={-40} width={520} height={80} rx={40} fill="rgba(10,15,20,0.8)" stroke={AMB} strokeWidth={3} />
        <text x={0} y={13} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={36} fill="#fff" letterSpacing={2}>
          15ML · MUDAH BAWAK
        </text>
      </Pop>
      <rect width={W} height={H} fill="#0A0F14" opacity={1 - fromDark} />
    </Svg>
  );
};
// moods: pan across Sugary Vanilla → Gingham Plaid → Into Darkness, then other variants
const S8: React.FC<SP> = ({t, T}) => {
  const step = T < K.gingham - 0.2 ? 0 : T < K.dark - 0.2 ? 1 : T < K.lain - 0.2 ? 2 : 3;
  const at = [K.vanilla, K.gingham, K.dark, K.lain][step] - 0.2;
  const k = eio((T - at) / 0.45);
  const px = [0, -1, -2][Math.min(step, 2)] * 1080 + (step < 3 && step > 0 ? (1 - k) * 1080 : 0);
  const notes = [
    ['SUGARY VANILLA', 'MANIS', '#F2A3C4'],
    ['GINGHAM PLAID', 'CERIA · FRUITY', '#F27AA0'],
    ['INTO DARKNESS', 'GELAP · ELEGAN', '#8A7AC8'],
  ];
  if (step === 3) {
    const names = ['STARHILL', 'CASHMERE', 'HAPPY POPPI', 'CACTUS BLOSSOM'];
    return (
      <Svg>
        <Studio t={T} />
        <g transform="translate(0,0)">
          {names.map((n, i) => {
            const kk = back((T - K.lain + 0.1 - i * 0.12) / 0.3);
            const x = 290 + (i % 2) * 500, y = 640 + Math.floor(i / 2) * 470;
            return (
              <g key={n} transform={`translate(${x},${y}) scale(${clamp(kk, 0, 1.2)})`}>
                <rect x={-220} y={-200} width={440} height={400} rx={26} fill="rgba(20,24,30,0.85)" stroke="rgba(251,191,36,0.5)" strokeWidth={3} />
                {n === 'HAPPY POPPI' ? (
                  <Bottle x={0} y={-30} h={300} src="poppi" />
                ) : (
                  <g>
                    <circle cx={0} cy={-40} r={90} fill="none" stroke={AMB} strokeWidth={3} opacity={0.6} />
                    <text x={0} y={-24} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={48} fill={AMB} opacity={0.8}>
                      ✦
                    </text>
                  </g>
                )}
                <text x={0} y={160} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={34} fill="#fff" letterSpacing={2}>
                  {n}
                </text>
              </g>
            );
          })}
        </g>
      </Svg>
    );
  }
  return (
    <Svg>
      <Studio t={T} />
      <g transform={`translate(${px},0)`}>
        {notes.map(([name, mood, col], i) => (
          <g key={name} transform={`translate(${540 + i * 1080},0)`}>
            <ellipse cx={0} cy={850} rx={360} ry={420} fill={col} opacity={0.18} filter="url(#bigglow)" />
            {i < 2 ? (
              <Bottle x={0} y={850} h={700} src={i === 0 ? 'vanilla' : 'gingham'} glow={0.4} reflect />
            ) : (
              <g>
                <rect x={-200} y={560} width={400} height={540} rx={30} fill="#0E0C18" stroke="#8A7AC8" strokeWidth={4} />
                <text x={0} y={820} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={54} fill="#E8E0FF" letterSpacing={3}>
                  INTO
                </text>
                <text x={0} y={884} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={54} fill="#E8E0FF" letterSpacing={3}>
                  DARKNESS
                </text>
              </g>
            )}
            {/* floating notes */}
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
// handbag: bottle drops in, zip; then CTA arrow to the yellow bag
const S9: React.FC<SP> = ({t, T}) => {
  const drop = ease(t / 0.8);
  const zip = ease((t - 1.1) / 0.6);
  const cta = T > K.tekan - 0.3;
  const pulse = cta ? 1 + 0.08 * Math.sin(T * 9) : 1;
  return (
    <Svg>
      <Studio t={T} />
      <Cam z={lerp(1.1, 0.95, ease((T - (K.tekan - 0.8)) / 0.8))} cy={1000}>
        <Bottle x={540} y={lerp(300, 820, drop)} h={420} src="vanilla" />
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
  [0, K.hana, S1],
  [K.hana, K.nose, S2],
  [K.nose, K.fan, S3],
  [K.fan, K.nisa, S4],
  [K.nisa, K.warn, S5],
  [K.warn, K.pocket, S6],
  [K.pocket, K.moods, S7],
  [K.moods, K.bag, S8],
  [K.bag, 99, S9],
];

export const SzindoreVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const fade = clamp((t - (SZINDORE_S - 0.5)) / 0.5);
  return (
    <AbsoluteFill style={{background: INK}}>
      {PLAN.map(([a, b, Scene], i) => (t >= a && t < b ? <Scene key={i} t={t - a} d={Math.min(b, SZINDORE_S) - a} T={t} /> : null))}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <Headline t={t} />
      <Captions t={t} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile('szindore/audio.mp3')} />
    </AbsoluteFill>
  );
};
