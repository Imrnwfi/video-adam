// Szindore 15ml (video 3: jangan gosok) — urban-noir-signal-explainer style.
// KL night vector storytelling (our own flat characters Hana & Nisa), live ISYARAT oscilloscope, then a moody
// studio product finish with the user's bottle photos. No prices, sold counts or reviews (none given).
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import captions from './captions-szindore3.json';
import {Handle3} from './s3/ui3';

export const SZINDORE3_S = 57.4;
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
  sembur0: c('sembur', 0),
  gosok: c('gosok', 0),
  sebenar: ss(1) - 0.1,
  farah: ss(2) - 0.1,
  sembur2: c('sembur', 2),
  gosok2: c('gosok', 2),
  skin: ss(3) - 0.1,
  geseran: c('geseran', 3),
  pecah: c('pecahkan', 3),
  nota: c('nota', 3),
  petal: ss(4) - 0.1,
  picit: c('picit', 4),
  rosak: c('rosak', 4),
  betul: ss(5) - 0.1,
  sembur3: c('sembur', 5),
  lima: c('5', 5),
  pocket: ss(6) - 0.1,
  vibes: ss(7) - 0.1,
  vanilla: c('sugary', 7),
  gingham: c('gingham', 7),
  poppi: c('floral', 7),
  bag: ss(8) + 0.9,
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
  [0, 'TABIAT BIASA', 'JANGAN GOSOK', 'LEPAS SEMBUR.'],
  [K.sebenar, 'SEBENARNYA', 'TABIAT KECIL NI', 'BUAT BAU CEPAT LARI.'],
  [K.farah, 'FARAH · 09:00', 'SEMBUR, LEPAS TU', 'GOSOK LAJU-LAJU.'],
  [K.skin, 'PERMUKAAN KULIT', 'GESERAN = HABA.', 'NOTA ATAS PECAH.'],
  [K.petal, 'ANALOGI', 'MACAM PICIT BUNGA.', 'CEPAT ROSAK.'],
  [K.betul, 'CARA BETUL', 'SEMBUR 1–2 KALI.', 'BIAR KERING 5 SAAT.'],
  [K.pocket, 'SAIZ POKET', 'SEGAR SAMPAI PETANG.', 'SELIT 15ML DALAM BEG.'],
  [K.vibes, 'PILIH MOOD', 'PILIH VIBE KAU.', 'MANIS · SEGAR · FLORAL.'],
  [K.bag, 'SAIZ POKET', 'KECIL, MASUK BEG.', 'KERJA ATAU MALAM.'],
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
const Wrists: React.FC<{T: number; rub: number}> = ({T, rub}) => {
  const sh = rub * Math.sin(T * 40) * 26;
  return (
    <g>
      <g transform={`translate(${sh},0)`}>
        <path d="M-60,980 Q300,940 560,960 Q640,966 660,1000 Q640,1040 560,1046 Q300,1064 -60,1060 Z" fill="#D49A76" stroke="#A8684C" strokeWidth={3} />
        <ellipse cx={690} cy={1000} rx={70} ry={52} fill="#D49A76" stroke="#A8684C" strokeWidth={3} />
      </g>
      <g transform={`translate(${-sh},${lerp(160, 70, rub)})`}>
        <path d="M1140,980 Q780,940 520,960 Q440,966 420,1000 Q440,1040 520,1046 Q780,1064 1140,1060 Z" fill="#C98E6A" stroke="#A8684C" strokeWidth={3} />
        <ellipse cx={390} cy={1000} rx={70} ry={52} fill="#C98E6A" stroke="#A8684C" strokeWidth={3} />
      </g>
      {rub > 0.3 &&
        Array.from({length: 14}, (_, i) => {
          const u = (T * 2 + i / 14) % 1;
          return <circle key={i} cx={540 + Math.cos(i * 2.4) * u * 220} cy={1010 + Math.sin(i * 2.4) * u * 120} r={3 + (i % 3) * 2} fill="#FF8C2A" opacity={rub * (1 - u)} filter="url(#glow)" />;
        })}
    </g>
  );
};
// hook: spray on wrist then rub both wrists; "sebenarnya" -> X stamp
const S1: React.FC<SP> = ({t, T}) => {
  const rub = clamp((T - K.gosok + 0.2) / 0.3) * (T < K.sebenar - 0.1 ? 1 : 0.6);
  const x = clamp((T - K.sebenar) / 0.3);
  return (
    <Svg>
      <rect width={W} height={H} fill="url(#night)" />
      <Skyline y={1150} o={0.35} />
      <Cam z={1.05 + 0.03 * t} cy={1000}>
        <Wrists T={T} rub={rub} />
        {T < K.gosok - 0.1 && (
          <g>
            <Bottle x={300} y={740} h={260} src="vanilla" r={20} />
            {Array.from({length: 18}, (_, i) => {
              const u = ((T - K.sembur0) * 1.4 + i / 18) % 1;
              return T > K.sembur0 - 0.1 ? <circle key={i} cx={360 + u * 240} cy={830 + u * 150 + Math.sin(i * 5) * u * 40} r={3 + u * 6} fill="#fff" opacity={0.6 * (1 - u)} /> : null;
            })}
          </g>
        )}
      </Cam>
      {x > 0 && (
        <g opacity={x}>
          <path d="M330,820 L750,1180 M750,820 L330,1180" stroke="#EF4444" strokeWidth={26} strokeLinecap="round" filter="url(#glow)" transform={`translate(540,1000) scale(${back(x)}) translate(-540,-1000)`} />
          <Pop t={T} at={c('punca', 1) - 0.1} x={540} y={1330}>
            <rect x={-300} y={-40} width={600} height={80} rx={40} fill="rgba(10,15,20,0.85)" stroke="#EF4444" strokeWidth={3} />
            <text x={0} y={13} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={34} fill="#FCA5A5" letterSpacing={2}>
              PUNCA BAU CEPAT HILANG
            </text>
          </Pop>
        </g>
      )}
    </Svg>
  );
};
// Farah 09:00 before office: sprays, then rubs fast
const S2: React.FC<SP> = ({t, T}) => {
  const rub = T > K.gosok2 - 0.1;
  const sh = rub ? Math.sin(T * 40) * 8 : 0;
  return (
    <Svg>
      <rect width={W} height={H} fill="url(#night)" />
      <Skyline y={1150} o={0.7} />
      <rect x={0} y={1300} width={W} height={620} fill="#16202A" />
      <rect x={640} y={560} width={300} height={70} rx={10} fill="#0A0F14" stroke="#9FB0BC" strokeWidth={2} />
      <text x={790} y={607} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={32} fill="#C9D2DA" letterSpacing={6}>
        OFIS
      </text>
      <Cam z={1 + 0.04 * t} cy={1100}>
        <g transform={`translate(${sh},0)`}>
          <Woman x={400} y={1760} s={1} t={T} tud="#5A6A7A" top="#3A4A5A" arm={rub ? 'hold' : 'spray'} eyes="open" />
        </g>
        {!rub && <Bottle x={560} y={900} h={160} src="vanilla" r={-20} />}
        {!rub &&
          T > K.sembur2 - 0.1 &&
          Array.from({length: 22}, (_, i) => {
            const u = ((T - K.sembur2) * 1.3 + i / 22) % 1;
            return <circle key={i} cx={510 - u * 240} cy={860 + Math.sin(i * 7) * u * 80} r={3 + u * 6} fill="#fff" opacity={0.6 * (1 - u)} />;
          })}
        {rub &&
          Array.from({length: 12}, (_, i) => {
            const u = (T * 2 + i / 12) % 1;
            return <circle key={i} cx={490 + Math.cos(i * 2.4) * u * 120} cy={1020 + Math.sin(i * 2.4) * u * 80} r={4} fill="#FF8C2A" opacity={1 - u} filter="url(#glow)" />;
          })}
      </Cam>
      <Clock x={820} y={1050} r={110} h={9} m={0} label="09:00" />
    </Svg>
  );
};
// skin macro: friction heat sparks, top notes burst off, signal spikes then flatlines
const S3: React.FC<SP> = ({t, d, T}) => {
  const zin = eio(t / 0.9);
  const heat = clamp((T - K.geseran) / 1.2);
  const burst = clamp((T - K.pecah) / 2.5);
  const amp = (u: number) => (burst > 0 ? (u < 0.35 ? 1 : lerp(1, 0.06, (u - 0.35) / 0.3 + burst * 0.4)) : 0.3 + heat * 0.4);
  return (
    <Svg blur={(1 - zin) * 12}>
      <rect width={W} height={H} fill="url(#night)" />
      <rect width={W} height={H} fill="#FF6A1A" opacity={0.1 * heat} />
      <Cam z={lerp(1.9, 1, zin)} cy={1000}>
        <path d={`M0,980 ${Array.from({length: 13}, (_, i) => `Q${i * 90 + 45},${960 - (i % 2) * 18} ${(i + 1) * 90},980`).join(' ')} L1080,1260 L0,1260 Z`} fill="#C98A6A" />
        <rect x={0} y={1040} width={W} height={220} fill="#A8684C" />
        {/* rubbing band */}
        <rect x={lerp(-200, 900, (T * 1.5) % 1)} y={930} width={260} height={60} rx={30} fill="#FFB27A" opacity={0.35 * heat} filter="url(#soft)" />
        {Array.from({length: 22}, (_, i) => {
          const u = (T * 1.8 + i / 22) % 1;
          return <path key={i} d={`M${100 + ((i * 113) % 880)},${970 - u * 40} l${8 - (i % 3) * 8},-24`} stroke="#FF8C2A" strokeWidth={4} opacity={heat * (1 - u)} filter="url(#glow)" />;
        })}
        {/* top-note molecules */}
        {Array.from({length: 24}, (_, i) => {
          const u = burst > 0 ? clamp(burst * 1.6 - (i % 6) * 0.08) : 0;
          const x = 100 + ((i * 97) % 880);
          return <circle key={i} cx={x + Math.cos(i) * u * 200} cy={950 - u * 520} r={8} fill={i % 2 ? '#FDE68A' : '#F9A8D4'} opacity={1 - u} filter="url(#glow)" />;
        })}
      </Cam>
      <Pop t={T} at={K.geseran - 0.1} x={290} y={650}>
        <rect x={-230} y={-34} width={460} height={68} rx={34} fill="rgba(10,15,20,0.85)" stroke="#FF8C2A" strokeWidth={3} />
        <text x={0} y={12} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={30} fill="#FFC98A">
          GESERAN = HABA
        </text>
      </Pop>
      <Pop t={T} at={K.nota - 0.1} x={290} y={740}>
        <rect x={-150} y={-30} width={300} height={60} rx={8} fill={INK} stroke="#F9A8D4" strokeWidth={2} />
        <text x={0} y={11} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={28} fill="#F9A8D4" letterSpacing={3}>
          TOP NOTES
        </text>
      </Pop>
      <Scope x={560} y={570} w={460} h={200} t={T} amp={amp} label="ISYARAT" col={burst > 0.4 ? '#EF4444' : AMB} tag={burst > 0.4 ? 'CEPAT HILANG ↓' : undefined} />
    </Svg>
  );
};
const Flower: React.FC<{crush: number; t: number}> = ({crush, t}) => (
  <g>
    {Array.from({length: 7}, (_, i) => {
      const a = (i / 7) * 360 + crush * 25 * (i % 2 ? 1 : -1);
      const s = lerp(1, 0.45, crush);
      return <ellipse key={i} cx={0} cy={-60 * s} rx={34 * s} ry={64 * s} fill={crush > 0.6 ? '#9A4A5A' : '#F472B6'} stroke="#9D174D" strokeWidth={3} transform={`rotate(${a})`} />;
    })}
    <circle r={26 * lerp(1, 0.6, crush)} fill="#FBBF24" />
  </g>
);
// petals squeezed in palm: burst of scent then wilt
const S4: React.FC<SP> = ({t, d, T}) => {
  const sq = c('kuat', 4);
  const close = ease((T - sq) / 0.5);
  const crush = clamp((T - sq - 0.1) / 0.5);
  const wilt = clamp((T - K.rosak + 0.2) / 0.6);
  const burst = clamp((T - sq - 0.3) / 1.2);
  return (
    <Svg>
      <rect width={W} height={H} fill="url(#night)" />
      <g transform="translate(540,1010)">
        {/* palm */}
        <ellipse cx={0} cy={60} rx={260} ry={200} fill="#D49A76" stroke="#A8684C" strokeWidth={4} />
        {[-180, -90, 0, 90].map((x, i) => (
          <rect key={i} x={x - 34 + i * 10} y={lerp(-260, -60, close)} width={80} height={lerp(220, 120, close)} rx={40} fill="#D49A76" stroke="#A8684C" strokeWidth={4} />
        ))}
        <g transform={`translate(0,${lerp(0, 30, close)}) scale(${lerp(1, 0.8, close)})`} opacity={1 - close * 0.35}>
          <Flower crush={Math.max(crush, wilt)} t={T} />
        </g>
        {Array.from({length: 20}, (_, i) => {
          const u = burst > 0 ? (T * 0.9 + i / 20) % 1 : 0;
          return burst > 0 ? <circle key={i} cx={Math.cos(i * 1.9) * u * 320} cy={-120 - u * 320} r={5 + (i % 3) * 3} fill="#F9A8D4" opacity={(1 - u) * (1 - wilt)} filter="url(#glow)" /> : null;
        })}
      </g>
      <Scope x={140} y={1300} w={800} h={130} t={T} amp={() => (burst > 0 ? 1 - wilt * 0.92 : 0.25)} label="BAU" col="#F9A8D4" tag={wilt > 0.5 ? 'ROSAK' : burst > 0 ? 'KUAT!' : undefined} />
    </Svg>
  );
};
// wrong (rub, X) vs right (spray 1-2x, let dry 5s, tick)
const S5: React.FC<SP> = ({t, T}) => {
  const cd = clamp((T - K.lima + 0.4) / 2.2);
  const n = Math.max(0, 5 - Math.floor(cd * 5));
  return (
    <Svg>
      <rect width={W} height={H} fill="url(#night)" />
      {[0, 1].map((side) => {
        const x0 = side * 540;
        const bad = side === 0;
        const col = bad ? '#EF4444' : '#4ADE80';
        return (
          <g key={side}>
            <rect x={x0 + 30} y={560} width={480} height={720} rx={24} fill="rgba(10,15,20,0.6)" stroke={col} strokeWidth={3} />
            <text x={x0 + 270} y={640} textAnchor="middle" fontFamily="Anton" fontSize={50} fill={col}>
              {bad ? 'JANGAN GOSOK ✖' : 'BIAR KERING ✔'}
            </text>
            <g transform={`translate(${x0 + 270},960)`}>
              <rect x={-200} y={-40} width={400} height={80} rx={40} fill="#D49A76" stroke="#A8684C" strokeWidth={3} transform={bad ? `translate(${Math.sin(T * 40) * 14},0)` : undefined} />
              {bad && <rect x={-200} y={-120} width={400} height={80} rx={40} fill="#C98E6A" stroke="#A8684C" strokeWidth={3} transform={`translate(${-Math.sin(T * 40) * 14},0)`} />}
              {bad && <path d="M-140,-170 L140,110 M140,-170 L-140,110" stroke="#EF4444" strokeWidth={18} strokeLinecap="round" opacity={0.85} />}
              {!bad && (
                <g>
                  {[0, 1].map((i) => (
                    <Pop key={i} t={T} at={K.sembur3 + 0.2 + i * 0.4} x={-90 + i * 180} y={-140}>
                      <circle r={44} fill="rgba(74,222,128,0.15)" stroke="#4ADE80" strokeWidth={3} />
                      <text y={16} textAnchor="middle" fontFamily="Anton" fontSize={42} fill="#fff">
                        {i + 1}×
                      </text>
                    </Pop>
                  ))}
                  {T > K.lima - 0.4 && (
                    <g transform="translate(0,170)">
                      <circle r={70} fill="none" stroke="#4ADE80" strokeWidth={6} strokeDasharray={`${440 * (1 - cd)} 440`} transform="rotate(-90)" />
                      <text y={24} textAnchor="middle" fontFamily="Anton" fontSize={70} fill="#fff">
                        {cd >= 1 ? '✔' : `${n}s`}
                      </text>
                    </g>
                  )}
                </g>
              )}
            </g>
          </g>
        );
      })}
    </Svg>
  );
};
// studio: 15ml pocket hero
const S6: React.FC<SP> = ({t, T}) => (
  <Svg>
    <Studio t={T} />
    <Cam z={lerp(1.15, 1, eio(t / 3))} cy={1000}>
      <Bottle x={540} y={860} h={680} src="vanilla" glow={0.6} reflect />
    </Cam>
    <Pop t={T} at={c('15ml', 6) - 0.1} x={540} y={1330}>
      <rect x={-250} y={-40} width={500} height={80} rx={40} fill="rgba(10,15,20,0.85)" stroke={AMB} strokeWidth={3} />
      <text x={0} y={13} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={34} fill="#fff" letterSpacing={2}>
        15ML · SAIZ POKET
      </text>
    </Pop>
  </Svg>
);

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
  [0, K.farah, S1],
  [K.farah, K.skin, S2],
  [K.skin, K.petal, S3],
  [K.petal, K.betul, S4],
  [K.betul, K.pocket, S5],
  [K.pocket, K.vibes, S6],
  [K.vibes, K.bag, S7],
  [K.bag, 99, S9],
];

export const Szindore3Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const fade = clamp((t - (SZINDORE3_S - 0.5)) / 0.5);
  return (
    <AbsoluteFill style={{background: INK}}>
      {PLAN.map(([a, b, Scene], i) => (t >= a && t < b ? <Scene key={i} t={t - a} d={Math.min(b, SZINDORE3_S) - a} T={t} /> : null))}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <Headline t={t} />
      <Captions t={t} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile('szindore3/audio.mp3')} />
    </AbsoluteFill>
  );
};
