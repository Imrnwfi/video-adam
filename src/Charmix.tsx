// Charmix — macro-anatomy-ugc-hybrid: "Kenapa tahi mata terkumpul kat bucu?" CHARMIX Eye Mask (Royal Gold + Crystal blue).
// Visuals: user-supplied AI stills (macro eye, tear-film layers, mucus web, X-ray duct, hand + jar shots), animated here.
// Claims only from the user's script + listing (4.8 / 35.3K ratings, 232.4K sold) + 2 real buyer reviews the user supplied.
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import captions from './captions-charmix.json';
import {Handle3} from './s3/ui3';

export const CHARMIX_S = 59.5;
const SANS = 'Poppins';
const YEL = '#FFD23F';
const GOLD = '#E8B84A';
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
type Cap = {text: string; start: number; end: number; line: number; phrase: number; key: boolean};
const CAPS = captions as Cap[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9.]/g, '');
const w = (txt: string, n = 0) => CAPS.filter((c) => norm(c.text).replace(/\.+$/, '') === txt)[n]?.start ?? 0;

const T = {
  tahi: w('tahi'),
  kering: w('kering'),
  bukan: w('bukan'),
  sepanjang: w('sepanjang'),
  tiga: w('tiga'),
  minyak: w('minyak'),
  air: w('air', 1),
  lendir: w('lendir'),
  lendir2: w('lendir', 1),
  habuk: w('habuk'),
  sel: w('sel'),
  lepas: w('lepas'),
  disapu: w('disapu'),
  waktu: w('waktu'),
  semua2: w('semua', 1),
  keras: w('keras'),
  pagi: w('pagipagi'),
  tenyeh: w('tenyeh'),
  kulit: w('kulit', 1),
  nipis: w('nipis'),
  mm: w('0.5'),
  je: w('je'),
  siang: w('siang'),
  dua: w('dua'),
  lubang: w('lubang'),
  tiap3: w('tiap', 2),
  turun: w('turun'),
  sebab2: w('sebab', 1),
  meleleh: w('meleleh'),
  mata5: w('mata', 7),
  cuci: w('cuci'),
  tapi: w('tapi'),
  jaga: w('jaga'),
  lap: w('lap'),
  tampal: w('tampal'),
  charmix: w('charmix'),
  gel: w('gel'),
  sejuk: w('sejuk'),
  segar: w('segar'),
  lembap2: w('lembap', 1),
  ramai: w('ramai'),
  ada6: w('ada', 3),
  kering2: w('kering', 1),
  kalau: w('kalau'),
  promo: w('promo'),
  tekan: w('tekan'),
};

const KEYS = CAPS.filter((c) => c.key).map((c) => c.start);
const Bokeh: React.FC<{t: number; cool?: boolean}> = ({t, cool}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {Array.from({length: 16}, (_, i) => {
      const sp = 0.025 + (i % 5) * 0.012;
      const u = (t * sp + i * 0.137) % 1;
      const x = ((i * 173) % 1080) + Math.sin(t * 0.6 + i) * 60;
      const y = 1980 - u * 2100;
      const r = 10 + (i % 4) * 14;
      const col = cool ? '160,230,255' : i % 3 ? '255,210,150' : '255,240,220';
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: r, background: `radial-gradient(circle, rgba(${col},0.55), rgba(${col},0) 70%)`, filter: `blur(${2 + (i % 3) * 2}px)`, opacity: Math.sin(u * Math.PI) * 0.8}} />;
    })}
  </AbsoluteFill>
);

/* ---------------- image stage: cover-fit with focal zoom, overlays in native pixel coords ---------------- */
const DIMS: Record<string, [number, number]> = {
  mata: [941, 1671],
  tahi: [941, 1671],
  lapisan: [1082, 1454],
  lendir: [1082, 1454],
  tidur: [1082, 1454],
  tenyeh: [1082, 1454],
  tutup: [1082, 1454],
  bersih: [1086, 1448],
  patch: [1086, 1448],
  bucu: [941, 1672],
  dua: [941, 1672],
  emas: [941, 1672],
  xray: [941, 1672],
};
const Stage: React.FC<{k: string; lock?: boolean; z?: number; fx?: number; fy?: number; dx?: number; dy?: number; op?: number; filter?: string; children?: React.ReactNode}> = ({k, lock, z = 1, fx = 0.5, fy = 0.5, dx = 0, dy = 0, op = 1, filter, children}) => {
  const [iw, ih] = DIMS[k];
  const s = Math.max(1080 / iw, 1920 / ih);
  const W = iw * s;
  const H = ih * s;
  const fr = useCurrentFrame();
  const tt = fr / 30;
  const sc = PLAN.find(([a, b]) => tt >= a && tt < b);
  const shot = sc ? Math.floor((tt - sc[0]) / 1.6) : 0;
  const m = lock ? 1 : [1, 1.17, 1.07][shot % 3];
  const ox = lock ? 0 : [0, 0.035, -0.03][shot % 3];
  const kick = KEYS.reduce((acc, p) => (tt >= p && tt < p + 1.2 ? acc + 0.06 * Math.exp(-(tt - p) * 5) : acc), 0);
  const hx = Math.sin(tt * 1.7) * 7 + Math.sin(tt * 3.3) * 3;
  const hy = Math.cos(tt * 1.3) * 6 + Math.sin(tt * 2.9) * 3;
  const rot = Math.sin(tt * 0.9) * 0.5;
  const left = clamp(540 - fx * W, 1080 - W, 0) + dx;
  const top = clamp(960 - fy * H, 1920 - H, 0) + dy;
  return (
    <div style={{position: 'absolute', left, top, width: W, height: H, transform: `translate(${hx}px,${hy}px) rotate(${rot}deg) scale(${z * m * (1 + kick) * 1.04})`, transformOrigin: `${(fx + ox) * 100}% ${fy * 100}%`, opacity: op}}>
      <Img src={staticFile(`charmix/${k}.jpg`)} style={{width: '100%', height: '100%', filter}} />
      <svg viewBox={`0 0 ${iw} ${ih}`} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible'}}>
        {children}
      </svg>
    </div>
  );
};
// user-supplied image-to-video clip (720x1280, 5s): starts at absolute time `at`, `off` seconds into the clip
const Clip: React.FC<{src: string; at: number; off?: number; rate?: number; z?: number; fx?: number; fy?: number}> = ({src, at, off = 0, rate = 1, z = 1, fx = 0.5, fy = 0.5}) => {
  const tt = useCurrentFrame() / 30;
  const kick = KEYS.reduce((acc, p) => (tt >= p && tt < p + 1.2 ? acc + 0.05 * Math.exp(-(tt - p) * 5) : acc), 0);
  const hx = Math.sin(tt * 1.7) * 5 + Math.sin(tt * 3.3) * 2;
  const hy = Math.cos(tt * 1.3) * 4 + Math.sin(tt * 2.9) * 2;
  return (
    <Sequence from={Math.round(at * 30)} layout="none">
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${hx}px,${hy}px) scale(${z * (1 + kick) * 1.03})`, transformOrigin: `${fx * 100}% ${fy * 100}%`}}>
        <OffthreadVideo src={staticFile(`charmix/${src}.mp4`)} startFrom={Math.round(off * 30)} playbackRate={rate} muted style={{width: 1080, height: 1920, objectFit: 'cover'}} />
      </div>
    </Sequence>
  );
};
// thin white leader line + small uppercase tag (drawn inside a Stage's svg, native coords; u = 1/scale so text stays ~screen-size)
const Lead: React.FC<{t: number; at: number; x1: number; y1: number; x2: number; y2: number; text: string; u?: number; col?: string; anchor?: 'start' | 'end' | 'middle'}> = ({t, at, x1, y1, x2, y2, text, u = 1, col = '#fff', anchor = 'start'}) => {
  if (t < at) return null;
  const k = ease((t - at) / 0.35);
  const ex = lerp(x1, x2, k);
  const ey = lerp(y1, y2, k);
  const tx = anchor === 'end' ? x2 - 10 * u : anchor === 'middle' ? x2 : x2 + 10 * u;
  return (
    <g>
      <circle cx={x1} cy={y1} r={7 * u} fill={col} />
      <circle cx={x1} cy={y1} r={(14 + 8 * Math.sin(t * 6)) * u} fill="none" stroke={col} strokeWidth={2 * u} opacity={0.6} />
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={col} strokeWidth={2.6 * u} />
      <text x={tx} y={y2 + (anchor === 'middle' ? -14 * u : 9 * u)} textAnchor={anchor} fontFamily={SANS} fontWeight={800} fontSize={30 * u} letterSpacing={2 * u} fill={col} opacity={clamp((t - at - 0.2) / 0.2)} style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.55)', strokeWidth: 6 * u}}>
        {text}
      </text>
    </g>
  );
};

/* ---------------- overlays (screen coords) ---------------- */
const Stamp: React.FC<{t: number; at: number; until?: number; text: string; y?: number; col?: string; rot?: number; size?: number}> = ({t, at, until = 999, text, y = 360, col = '#E11D48', rot = -8, size = 110}) => {
  if (t < at || t > until) return null;
  const k = t - at;
  const sc = k < 0.12 ? lerp(2.2, 0.92, k / 0.12) : 1 + 0.08 * Math.exp(-(k - 0.12) * 10) * Math.sin((k - 0.12) * 40);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: clamp((until - t) / 0.15)}}>
      <div style={{transform: `rotate(${rot}deg) scale(${sc})`, border: `8px solid ${col}`, borderRadius: 18, padding: '4px 30px', fontFamily: SANS, fontWeight: 900, fontSize: size, color: col, letterSpacing: 3, background: 'rgba(255,255,255,0.9)', boxShadow: '0 14px 40px rgba(0,0,0,0.45)'}}>{text}</div>
    </div>
  );
};
const Head: React.FC<{t: number; at: number; until?: number; text: string; y?: number; col?: string; size?: number}> = ({t, at, until = 999, text, y = 330, col = '#fff', size = 66}) => {
  if (t < at || t > until) return null;
  const k = back((t - at) / 0.3);
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: y, textAlign: 'center', transform: `scale(${clamp(k, 0, 1.2)})`, opacity: clamp((until - t) / 0.15), fontFamily: SANS, fontWeight: 900, fontSize: size, color: col, letterSpacing: 2, textShadow: '0 4px 18px rgba(0,0,0,0.85), 0 0 2px #000'}}>
      {text}
    </div>
  );
};
const Pill: React.FC<{t: number; at: number; text: string; x: number; y: number; bg?: string; fg?: string}> = ({t, at, text, x, y, bg = 'rgba(20,16,10,0.78)', fg = GOLD}) => {
  if (t < at) return null;
  const k = back((t - at) / 0.3);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${clamp(k, 0, 1.2)})`, background: bg, border: `3px solid ${fg}`, borderRadius: 40, padding: '10px 28px', fontFamily: SANS, fontWeight: 800, fontSize: 38, color: fg, letterSpacing: 2, whiteSpace: 'nowrap', boxShadow: '0 8px 24px rgba(0,0,0,0.4)'}}>{text}</div>
  );
};
const Clock: React.FC<{t: number}> = ({t}) => {
  const times = ['08:20', '12:55', '17:30'];
  const i = t < T.sepanjang + 0.7 ? 0 : t < T.sepanjang + 1.4 ? 1 : 2;
  const sub = (t - T.sepanjang) % 0.7;
  return (
    <div style={{position: 'absolute', left: 60, top: 200, display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(0,0,0,0.55)', borderRadius: 18, padding: '10px 24px'}}>
      <svg width={54} height={54} viewBox="-30 -30 60 60">
        <circle r={26} fill="none" stroke="#fff" strokeWidth={4} />
        <line x1={0} y1={0} x2={0} y2={-18} stroke="#fff" strokeWidth={4} strokeLinecap="round" transform={`rotate(${(t - T.sepanjang) * 720})`} />
        <line x1={0} y1={0} x2={12} y2={0} stroke={YEL} strokeWidth={4} strokeLinecap="round" transform={`rotate(${(t - T.sepanjang) * 60})`} />
      </svg>
      <div style={{fontFamily: 'monospace', fontWeight: 900, fontSize: 60, color: '#fff', transform: `translateY(${sub < 0.08 ? (1 - sub / 0.08) * -10 : 0}px)`}}>{times[i]}</div>
    </div>
  );
};

/* ---------------- captions / footer ---------------- */
const Captions: React.FC<{t: number}> = ({t}) => {
  const cur = CAPS.find((c, i) => t >= c.start - 0.05 && t < Math.min((CAPS[i + 1]?.start ?? 999) - 0.02, c.end + 0.5));
  if (!cur) return null;
  const ph = CAPS.filter((c) => c.phrase === cur.phrase);
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 1390, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 22px'}}>
      {ph.map((c, k) => (
        <span key={k} style={{display: 'inline-block', transformOrigin: '50% 80%', transform: `translateY(${t >= c.start - 0.05 ? -14 * Math.exp(-(t - c.start + 0.05) * 14) : 0}px) scale(${t >= c.start - 0.05 ? 1 + 0.1 * Math.exp(-(t - c.start + 0.05) * 14) : 1})`, fontFamily: SANS, fontWeight: 800, fontSize: 62, color: c.key && t >= c.start - 0.04 ? YEL : '#fff', textShadow: '0 3px 0 #000, 0 0 12px rgba(0,0,0,0.9), 0 0 3px #000', lineHeight: 1.2, opacity: t >= c.start - 0.05 ? 1 : 0.35}}>
          {c.text.replace(/[,]+$/, '')}
        </span>
      ))}
    </div>
  );
};
const Footer: React.FC = () => (
  <div style={{position: 'absolute', left: 130, right: 130, top: 1795, textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 23, color: '#fff', background: 'rgba(0,0,0,0.5)', borderRadius: 12, padding: '6px 14px'}}>Kosmetik, bukan ubat · Lap tahi mata dulu, baru tampal</div>
);
const Vignette: React.FC = () => <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none'}} />;
const Dust: React.FC<{t: number; at: number; n?: number; land?: [number, number][]}> = ({t, at, n = 14}) => (
  <>
    {Array.from({length: n}, (_, i) => {
      const st = at + (i % 7) * 0.22 + Math.floor(i / 7) * 0.11;
      const k = ease((t - st) / 0.7);
      if (t < st) return null;
      const x = 300 + ((i * 97) % 480);
      const y = lerp(300, 760 + ((i * 53) % 160), k);
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: 10 + (i % 3) * 5, height: 8 + (i % 4) * 3, borderRadius: 4, background: i % 3 ? '#D9C9A8' : '#8A6B45', opacity: 0.9, transform: `rotate(${i * 40 + k * 90}deg)`, boxShadow: '0 0 4px rgba(0,0,0,0.4)'}} />;
    })}
  </>
);

/* ---------------- scenes ---------------- */
type SP = {t: number; T: number};
// 1: macro eye → crust appears at the inner corner; "AIR MATA KERING?" → BUKAN!
const S1: React.FC<SP> = ({t, T: tt}) => {
  const xf = clamp((tt - T.tahi + 0.1) / 0.35);
  const z = lerp(1.0, 1.35, eio(t / 6));
  return (
    <>
      {xf < 1 ? <Clip src="v_mata" at={0} z={lerp(1.0, 1.1, t / 2)} /> : <Clip src="v_tahi" at={T.tahi + 0.25} z={1.05} fx={0.3} fy={0.5} />}
      <Pill t={tt} at={T.tahi + 0.5} text="TAHI MATA" x={300} y={1230} bg="rgba(0,0,0,0.55)" fg={YEL} />
      <Head t={tt} at={T.kering - 0.35} until={T.bukan + 0.05} text="AIR MATA KERING?" y={300} />
      <Stamp t={tt} at={T.bukan - 0.05} text="BUKAN!" y={290} />
    </>
  );
};
// 2a: timelapse clock, dust settles on the eye all day
const S2a: React.FC<SP> = ({t, T: tt}) => (
  <>
    <Clip src="v_mata" at={T.sepanjang - 0.08} off={1.2} z={1.1} />
    <Dust t={tt} at={T.sepanjang + 0.2} />
    <AbsoluteFill style={{background: `rgba(255,190,90,${0.08 + 0.08 * Math.sin(t * 3)})`, mixBlendMode: 'soft-light'}} />
    <Clock t={tt} />
  </>
);
// 2b: exploded tear-film layers with labels
const S2b: React.FC<SP> = ({t, T: tt}) => (
  <>
    <Stage k="lapisan" lock z={lerp(1.0, 1.08, t / 2.2)} fx={0.5} fy={0.55}>
      <Lead t={tt} at={T.minyak - 0.1} x1={330} y1={585} x2={200} y2={470} text="MINYAK" u={1.3} col={GOLD} />
      <Lead t={tt} at={T.air - 0.1} x1={760} y1={720} x2={700} y2={640} text="AIR" u={1.3} col="#BFE9FF" anchor="end" />
      <Lead t={tt} at={T.lendir - 0.1} x1={300} y1={880} x2={200} y2={1000} text="LENDIR" u={1.3} col="#C9F0A8" />
    </Stage>
    <Head t={tt} at={T.tiga - 0.1} text="3 LAPISAN" y={230} col={YEL} size={58} />
  </>
);
// 2c: mucus web traps dust + dead skin
const S2c: React.FC<SP> = ({t, T: tt}) => (
  <>
    <Clip src="v_lendir" at={T.lendir2 - 0.1} />
    <Pill t={tt} at={T.habuk - 0.1} text="HABUK" x={760} y={560} bg="rgba(0,0,0,0.5)" fg="#fff" />
    <Pill t={tt} at={T.sel - 0.1} text="SEL KULIT MATI" x={400} y={940} bg="rgba(0,0,0,0.5)" fg="#fff" />
    <Head t={tt} at={w('tangkap') - 0.1} text="LENDIR TANGKAP" y={250} col="#C9F0A8" size={60} />
  </>
);
// 2d: every blink sweeps it to the inner corner
const S2d: React.FC<SP> = ({t, T: tt}) => {
  return (
    <>
      <Clip src="v_tahi" at={T.lepas - 0.1} off={1.0} />
      <Pill t={tt} at={T.disapu + 0.3} text="BUCU DALAM" x={300} y={1230} bg="rgba(0,0,0,0.55)" fg={YEL} />
      <Head t={tt} at={T.disapu - 0.1} text="DISAPU KE BUCU" y={300} col={YEL} size={60} />
    </>
  );
};
// 3a: Laili asleep (night)
const S3a: React.FC<SP> = ({t, T: tt}) => (
  <>
    <Stage k="tidur" z={lerp(1.0, 1.1, t / 3)} fx={0.6} fy={0.45} />
    <AbsoluteFill style={{background: 'rgba(20,40,90,0.18)'}} />
    <Pill t={tt} at={T.waktu + 0.2} text="LAILI · TIDUR" x={540} y={300} bg="rgba(10,20,50,0.75)" fg="#BFD7FF" />
    <Head t={tt} at={w('berhenti') - 0.1} text="KELIP BERHENTI" y={400} col="#BFD7FF" size={54} />
  </>
);
// 3b: closed eye, crust gathered, dry + hard
const S3b: React.FC<SP> = ({t, T: tt}) => (
  <>
    <Stage k="tutup" z={lerp(1.05, 1.3, eio(t / 2.4))} fx={0.72} fy={0.6}>
      <Lead t={tt} at={T.semua2 + 0.2} x1={805} y1={875} x2={760} y2={640} text="BERKUMPUL" u={1.3} col={YEL} anchor="middle" />
    </Stage>
    <Pill t={tt} at={T.kering2} text="KERING" x={330} y={330} />
    <Pill t={tt} at={T.keras} text="KERAS" x={720} y={330} />
  </>
);
// 3c: morning rub — JANGAN TENYEH!
const S3c: React.FC<SP> = ({t, T: tt}) => {
  return (
    <>
      <Clip src="v_tenyeh" at={T.pagi - 0.1} z={1.05} />
      <Stamp t={tt} at={T.tenyeh - 0.1} text="JANGAN TENYEH!" y={300} size={76} />
    </>
  );
};
// 3d: thin under-eye skin ±0.5 MM, then 1s hand tease "TAMPAL JE!"
const S3d: React.FC<SP> = ({t, T: tt}) => {
  const tease = tt > T.je - 0.55;
  if (tease)
    return (
      <>
        <Clip src="v_emas" at={T.je - 0.55} off={1.6} z={1.1} fx={0.6} fy={0.45} />
        <Head t={tt} at={T.je - 0.5} text="TAMPAL JE!" y={330} col={GOLD} size={80} />
      </>
    );
  return (
    <>
      <Stage k="mata" z={lerp(1.2, 1.45, eio(t / 2.2))} fx={0.45} fy={0.62}>
        <path d="M170,1010 Q450,1130 760,980" stroke="#fff" strokeWidth={4} strokeDasharray="14 10" fill="none" opacity={clamp((tt - T.nipis) / 0.3)} />
        <Lead t={tt} at={T.mm - 0.15} x1={450} y1={1068} x2={560} y2={1150} text="± 0.5 MM" u={1.1} col={YEL} />
      </Stage>
      <Head t={tt} at={T.nipis - 0.1} text="NIPIS" y={300} col={YEL} size={72} />
    </>
  );
};
// 4a: inner corner — two tiny openings ATAS / BAWAH
const S4a: React.FC<SP> = ({t, T: tt}) => (
  <>
    <Stage k="bucu" z={lerp(1.0, 1.18, eio(t / 3.8))} fx={0.35} fy={0.47}>
      <Lead t={tt} at={T.dua - 0.05} x1={307} y1={683} x2={420} y2={470} text="ATAS" u={1.1} anchor="middle" />
      <Lead t={tt} at={T.dua + 0.35} x1={375} y1={942} x2={470} y2={1200} text="BAWAH" u={1.1} anchor="start" />
    </Stage>
    <Head t={tt} at={T.lubang - 0.1} text="2 LUBANG KECIL" y={260} col={YEL} size={58} />
  </>
);
// 4b: X-ray neon — tears drain down into the nose
const S4b: React.FC<SP> = ({t, T: tt}) => (
  <>
    <Stage k="xray" z={lerp(1.0, 1.12, t / 5.5)} fx={0.6} fy={0.45}>
      {Array.from({length: 6}, (_, i) => {
        const u = ((tt * 0.55 + i / 6) % 1);
        const y = lerp(560, 1000, u);
        const x = lerp(590, 640, u);
        return <ellipse key={i} cx={x} cy={y} rx={9} ry={13} fill="#A5F3FC" opacity={Math.sin(u * Math.PI)} style={{filter: 'drop-shadow(0 0 8px #22D3EE)'}} />;
      })}
      <Lead t={tt} at={T.turun - 0.1} x1={640} y1={1000} x2={380} y2={1060} text="TURUN KE HIDUNG" u={1.1} col="#A5F3FC" anchor="middle" />
    </Stage>
    <Head t={tt} at={T.meleleh - 0.15} text="HIDUNG PUN MELELEH!" y={300} col="#A5F3FC" size={58} />
  </>
);
// 4c: clean eye — eye cleans itself; under-eye is yours to care for (gold dashed line)
const S4c: React.FC<SP> = ({t, T: tt}) => {
  const dash = clamp((tt - T.tapi) / 0.8);
  return (
    <>
      <Stage k="bersih" z={lerp(1.0, 1.12, t / 4.3)} fx={0.5} fy={0.55}>
        <path d="M200,770 Q540,960 900,720" stroke={GOLD} strokeWidth={6} strokeDasharray="18 12" fill="none" pathLength={1} strokeDashoffset={0} opacity={dash} style={{filter: 'drop-shadow(0 0 6px rgba(232,184,74,0.8))'}} />
      </Stage>
      <Pill t={tt} at={T.cuci - 0.1} text="✓ MATA CUCI DIRI" x={540} y={300} bg="rgba(0,0,0,0.6)" fg="#fff" />
      <Head t={tt} at={T.jaga - 0.2} text="BAWAH MATA, KAU KENA JAGA!" y={1180} col={GOLD} size={50} />
    </>
  );
};
// 5a: real-hand shot lifting a gold gel patch
const S5a: React.FC<SP> = ({t, T: tt}) => (
  <>
    <Clip src="v_emas" at={T.lap - 0.1} z={lerp(1.0, 1.08, t / 3.7)} fx={0.6} fy={0.45} />
    <Pill t={tt} at={T.lap - 0.1} text="1. LAP TAHI MATA" x={540} y={250} bg="rgba(0,0,0,0.6)" fg="#fff" />
    <Pill t={tt} at={T.tampal - 0.1} text="2. TAMPAL" x={540} y={340} bg="rgba(0,0,0,0.6)" fg={GOLD} />
    <Head t={tt} at={T.charmix - 0.1} text="CHARMIX ROYAL GOLD EYE MASK" y={430} col={GOLD} size={46} />
  </>
);
// 5b: gold patch on the under-eye, curve + sensation pills
const S5b: React.FC<SP> = ({t, T: tt}) => (
  <>
    <Clip src="v_patch" at={T.gel - 0.15} rate={0.97} />
    <Pill t={tt} at={T.gel - 0.1} text="GEL LEMBAP · IKUT LENGKUNG" x={540} y={270} bg="rgba(0,0,0,0.6)" fg={GOLD} />
    <Pill t={tt} at={T.sejuk - 0.1} text="SEJUK" x={250} y={1240} bg="rgba(0,0,0,0.6)" fg="#BFE9FF" />
    <Pill t={tt} at={T.segar - 0.1} text="SEGAR" x={540} y={1240} bg="rgba(0,0,0,0.6)" fg="#C9F0A8" />
    <Pill t={tt} at={T.lembap2 - 0.1} text="LEMBAP" x={830} y={1240} bg="rgba(0,0,0,0.6)" fg={GOLD} />
  </>
);
// 6: both jars by the window + shop card + 2 real reviews + SALE + arrow to bag
const Star: React.FC<{s?: number}> = ({s = 26}) => <span style={{color: '#FBBF24', fontSize: s}}>★</span>;
const Review: React.FC<{t: number; at: number; until: number; name: string; item: string; parts: [string, boolean][]}> = ({t, at, until, name, item, parts}) => {
  if (t < at || t > until) return null;
  const k = back((t - at) / 0.3);
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 380, transform: `translateY(${(1 - clamp(k, 0, 1.1)) * 60}px)`, opacity: clamp((t - at) / 0.15) * clamp((until - t) / 0.15), background: '#fff', borderRadius: 24, padding: '22px 28px', boxShadow: '0 16px 40px rgba(0,0,0,0.4)', fontFamily: SANS}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
        <div style={{width: 52, height: 52, borderRadius: 26, background: '#CBD5E1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 24, color: '#334155'}}>{name[0]}</div>
        <div>
          <div style={{fontWeight: 800, fontSize: 28, color: '#111'}}>{name}</div>
          <div style={{fontSize: 20, color: '#666'}}>
            <Star s={22} />
            <Star s={22} />
            <Star s={22} />
            <Star s={22} />
            <Star s={22} /> · {item}
          </div>
        </div>
      </div>
      <div style={{marginTop: 12, fontSize: 29, lineHeight: 1.45, color: '#222', fontWeight: 500}}>
        {parts.map(([txt, hl], i) => (
          <span key={i} style={hl ? {background: `linear-gradient(transparent 20%, #FDE047 20%)`, fontWeight: 700} : undefined}>
            {txt}
          </span>
        ))}
      </div>
    </div>
  );
};
const S6: React.FC<SP> = ({t, T: tt}) => {
  const pulse = 1 + 0.07 * Math.sin(tt * 9);
  const bag = tt > T.tekan - 0.3;
  return (
    <>
      <Stage k="dua" z={lerp(1.0, 1.1, t / 9)} fx={0.5} fy={0.5} />
      {/* shop card */}
      <div style={{position: 'absolute', left: 70, right: 70, top: 200, transform: `scale(${clamp(back((tt - T.ramai) / 0.3), 0, 1.1)})`, background: '#fff', borderRadius: 20, padding: '14px 22px', display: 'flex', alignItems: 'center', gap: 16, fontFamily: SANS, boxShadow: '0 10px 30px rgba(0,0,0,0.35)'}}>
        <div style={{width: 60, height: 60, borderRadius: 30, background: '#0B74D1', color: '#fff', fontWeight: 900, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>C</div>
        <div style={{flex: 1}}>
          <div style={{fontWeight: 800, fontSize: 28, color: '#111'}}>CHARMIX Eye Mask</div>
          <div style={{fontSize: 24, color: '#444'}}>
            <Star s={24} /> <b>4.8</b> (35.3K) · <b>{Math.round(lerp(0, 232.4, ease((tt - T.ramai) / 1.2)) * 10) / 10}K terjual</b>
          </div>
        </div>
      </div>
      <Review t={tt} at={T.ramai + 0.9} until={T.ada6 + 0.9} name="H**y D**e" item="Hydra Blue" parts={[['first pakai mmng ', false], ['rasa sgt sejuk kat mata', true], ['. 1pcs tu sgt ringan dan mudah di adjust bila dah pkai kt bawah mata... ', false], ['sgt best so boleh continue utk consistent', true]]} />
      <Review t={tt} at={T.ada6 + 0.9} until={T.kalau + 0.2} name="R**Y" item="2 Kotak · Hydra+Glow" parts={[['I love the CHARMIX products! The packaging looks elegant, and ', false], ['both masks have a pleasant texture', true], ['. They are easy to use... ', false], ['Definitely worth trying!', true]]} />
      {tt > T.promo - 0.15 && (
        <div style={{position: 'absolute', left: 760, top: 420, transform: `rotate(12deg) scale(${clamp(back((tt - T.promo + 0.15) / 0.3), 0, 1.2) * pulse})`, width: 190, height: 190, borderRadius: 95, background: '#E11D48', border: '6px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 60, color: '#fff', boxShadow: '0 10px 30px rgba(0,0,0,0.45)'}}>SALE</div>
      )}
      {bag && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <path d={`M540,1560 L540,${1660 + Math.sin(tt * 8) * 10}`} stroke={YEL} strokeWidth={18} strokeLinecap="round" />
          <path d={`M500,${1625 + Math.sin(tt * 8) * 10} L540,${1668 + Math.sin(tt * 8) * 10} L580,${1625 + Math.sin(tt * 8) * 10}`} stroke={YEL} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <g transform={`translate(540,1735) scale(${pulse})`}>
            <rect x={-42} y={-34} width={84} height={70} rx={12} fill={YEL} stroke="#111" strokeWidth={5} />
            <path d="M-18,-34 Q-18,-58 0,-58 Q18,-58 18,-34" fill="none" stroke="#111" strokeWidth={5} />
          </g>
        </svg>
      )}
    </>
  );
};

const PLAN: [number, number, React.FC<SP>][] = [
  [0, T.sepanjang - 0.08, S1],
  [T.sepanjang - 0.08, T.tiga - 0.2, S2a],
  [T.tiga - 0.2, T.lendir2 - 0.1, S2b],
  [T.lendir2 - 0.1, T.lepas - 0.1, S2c],
  [T.lepas - 0.1, T.waktu - 0.1, S2d],
  [T.waktu - 0.1, T.semua2 - 0.1, S3a],
  [T.semua2 - 0.1, T.pagi - 0.1, S3b],
  [T.pagi - 0.1, T.kulit - 0.1, S3c],
  [T.kulit - 0.1, T.siang - 0.1, S3d],
  [T.siang - 0.1, T.tiap3 - 0.15, S4a],
  [T.tiap3 - 0.15, T.mata5 - 0.1, S4b],
  [T.mata5 - 0.1, T.lap - 0.1, S4c],
  [T.lap - 0.1, T.gel - 0.15, S5a],
  [T.gel - 0.15, T.ramai - 0.1, S5b],
  [T.ramai - 0.1, 99, S6],
];

export const CharmixVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const si = PLAN.findIndex(([a, b]) => t >= a && t < b);
  const since = si >= 0 ? t - PLAN[si][0] : 9;
  const flash = si > 0 && since < 0.12 ? 1 - since / 0.12 : 0;
  const whip = si > 0 && since < 0.22 ? Math.pow(1 - since / 0.22, 2) : 0;
  const shake = [T.bukan - 0.05, T.tenyeh - 0.1, T.promo - 0.15].reduce((a, p) => (t >= p && t < p + 0.4 ? Math.max(a, 1 - (t - p) / 0.4) : a), 0);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${shake * Math.sin(t * 70) * 18}px,${shake * Math.cos(t * 61) * 14}px) scale(${1 + whip * 0.28})`, filter: whip > 0.02 ? `blur(${whip * 14}px) brightness(${1 + whip * 0.5})` : undefined}}>
        {PLAN.map(([a, b, Scene], i) => (t >= a && t < b ? <Scene key={i} t={t - a} T={t} /> : null))}
      </AbsoluteFill>
      <Bokeh t={t} cool={t >= T.tiap3 - 0.15 && t < T.mata5 - 0.1} />
      {!(t >= T.tiap3 - 0.15 && t < T.mata5 - 0.1) && <AbsoluteFill style={{background: `radial-gradient(circle at ${50 + Math.sin(t * 0.45) * 60}% ${30 + Math.cos(t * 0.3) * 20}%, rgba(255,150,60,0.28), rgba(255,150,60,0) 45%)`, mixBlendMode: 'screen', pointerEvents: 'none'}} />}
      <Vignette />
      <AbsoluteFill style={{background: '#fff', opacity: flash * 0.35, pointerEvents: 'none'}} />
      <Captions t={t} />
      <Footer />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('charmix/audio.mp3')} />
    </AbsoluteFill>
  );
};
