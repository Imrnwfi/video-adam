// BosSembap — talking-micro-villain-explainer for CHARMIX Eye Mask.
// Own 3D villain "Bos Sembap" (three.js, textured puffy blob with a cocky gold crown) over the user's own
// realistic macro stills/clips (charmix/). Voices: villain, Farah, narrator. Claims only from the user's script.
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {World, surfY, type WorldProps} from './bossembap-world';
import captions from './captions-bossembap.json';
import {Handle3} from './s3/ui3';

export const BOSSEMBAP_S = 62.2;
const SANS = 'Poppins';
const YEL = '#FFD23F';
const GOLD = '#E8B84A';
const VIO = '#C9A7FF';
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
type Cap = {text: string; start: number; end: number; line: number; phrase: number; key: boolean; spk: string};
const CAPS = captions as Cap[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9.]/g, '').replace(/\.+$/, '');
const w = (txt: string, n = 0) => CAPS.filter((c) => norm(c.text) === txt)[n]?.start ?? 0;
const ls = (l: number) => CAPS.find((c) => c.line === l)!.start;
const wl = (txt: string, l: number) => CAPS.find((c) => c.line === l && norm(c.text) === txt)?.start ?? ls(l);

const T = {
  l1: ls(1),
  sembab: w('sembab'),
  l2: ls(2),
  kulit: w('kulit'),
  nipis: w('nipis'),
  bertapak: w('bertapak'),
  l3: ls(3),
  l4: ls(4),
  dua: w('dua'),
  kusam: w('kusam'),
  l5: ls(5),
  mm: w('0.5'),
  jadi: wl('jadi', 5),
  letih: w('letih'),
  skrin: w('skrin'),
  l6: ls(6),
  sebelum: w('sebelum'),
  biru: w('biru'),
  emas: w('emas'),
  l7: ls(7),
  gel: w('gel'),
  aku: wl('aku', 7),
  l8: ls(8),
  kesan: w('kesan'),
  tapi: w('tapi'),
  l9: ls(9),
};
const KEYS = CAPS.filter((c) => c.key).map((c) => c.start);

/* ---------------- stage helpers ---------------- */
const DIMS: Record<string, [number, number]> = {
  mata: [941, 1671],
  tidur: [1082, 1454],
  bersih: [1086, 1448],
  patch: [1086, 1448],
  dua: [941, 1672],
  emas: [941, 1672],
};
const Stage: React.FC<{k: string; z?: number; fx?: number; fy?: number; filter?: string; children?: React.ReactNode}> = ({k, z = 1, fx = 0.5, fy = 0.5, filter, children}) => {
  const tt = useCurrentFrame() / 30;
  const [iw, ih] = DIMS[k];
  const s = Math.max(1080 / iw, 1920 / ih);
  const W = iw * s;
  const H = ih * s;
  const kick = KEYS.reduce((acc, p) => (tt >= p && tt < p + 1 ? acc + 0.04 * Math.exp(-(tt - p) * 5) : acc), 0);
  const left = clamp(540 - fx * W, 1080 - W, 0) + Math.sin(tt * 1.5) * 6;
  const top = clamp(960 - fy * H, 1920 - H, 0) + Math.cos(tt * 1.2) * 5;
  return (
    <div style={{position: 'absolute', left, top, width: W, height: H, transform: `scale(${z * (1 + kick) * 1.03})`, transformOrigin: `${fx * 100}% ${fy * 100}%`}}>
      <Img src={staticFile(`charmix/${k}.jpg`)} style={{width: '100%', height: '100%', filter}} />
      <svg viewBox={`0 0 ${iw} ${ih}`} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible'}}>
        {children}
      </svg>
    </div>
  );
};
const Clip: React.FC<{src: string; at: number; off?: number; rate?: number; z?: number; filter?: string}> = ({src, at, off = 0, rate = 1, z = 1.04, filter}) => {
  const tt = useCurrentFrame() / 30;
  const kick = KEYS.reduce((acc, p) => (tt >= p && tt < p + 1 ? acc + 0.04 * Math.exp(-(tt - p) * 5) : acc), 0);
  return (
    <Sequence from={Math.round(at * 30)} layout="none">
      <AbsoluteFill style={{transform: `translate(${Math.sin(tt * 1.5) * 5}px,${Math.cos(tt * 1.2) * 4}px) scale(${z * (1 + kick)})`}}>
        <OffthreadVideo src={staticFile(`charmix/${src}.mp4`)} startFrom={Math.round(off * 30)} playbackRate={rate} muted style={{width: 1080, height: 1920, objectFit: 'cover', filter}} />
      </AbsoluteFill>
    </Sequence>
  );
};
const Pill: React.FC<{t: number; at: number; until?: number; text: string; x: number; y: number; bg?: string; fg?: string; size?: number; rot?: number}> = ({t, at, until = 999, text, x, y, bg = 'rgba(0,0,0,0.6)', fg = '#fff', size = 40, rot = 0}) => {
  if (t < at || t > until) return null;
  const k = back((t - at) / 0.3);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${clamp(k, 0, 1.2)})`, background: bg, color: fg, fontFamily: SANS, fontWeight: 800, fontSize: size, padding: '10px 28px', borderRadius: 999, whiteSpace: 'nowrap', boxShadow: '0 8px 24px rgba(0,0,0,0.4)', opacity: clamp((until - t) / 0.15)}}>
      {text}
    </div>
  );
};
const Head: React.FC<{t: number; at: number; until?: number; text: string; y: number; size?: number; col?: string}> = ({t, at, until = 999, text, y, size = 64, col = '#fff'}) => {
  if (t < at || t > until) return null;
  const k = back((t - at) / 0.35);
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: y, textAlign: 'center', transform: `scale(${clamp(k, 0, 1.15)})`, fontFamily: SANS, fontWeight: 800, fontSize: size, color: col, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', textShadow: '0 6px 16px rgba(0,0,0,0.6)', lineHeight: 1.1, whiteSpace: 'pre-line', opacity: clamp((until - t) / 0.15)}}>
      {text}
    </div>
  );
};
const Stamp: React.FC<{t: number; at: number; text: string; x: number; y: number; col?: string}> = ({t, at, text, x, y, col = '#E0323F'}) => {
  if (t < at) return null;
  const k = clamp((t - at) / 0.18);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(-8deg) scale(${lerp(2.2, 1, k)})`, opacity: k, border: `8px solid ${col}`, color: col, fontFamily: SANS, fontWeight: 900, fontSize: 80, padding: '4px 30px', borderRadius: 16, background: 'rgba(255,255,255,0.88)'}}>{text}</div>
  );
};
const SPK: Record<string, [string, string]> = {V: ['BOS SEMBAP', VIO], F: ['FARAH', '#FF9EC4'], N: ['NARATOR', '#fff']};
const Captions: React.FC<{t: number}> = ({t}) => {
  const cur = CAPS.find((c, i) => t >= c.start - 0.05 && t < Math.min((CAPS[i + 1]?.start ?? 999) - 0.02, c.end + 0.5));
  if (!cur) return null;
  const ph = CAPS.filter((c) => c.phrase === cur.phrase);
  const [name, col] = SPK[cur.spk];
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1330, display: 'flex', justifyContent: 'center'}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 26, color: '#111', background: col, padding: '4px 16px', borderRadius: 8, letterSpacing: 2}}>{name}</div>
      </div>
      <div style={{position: 'absolute', left: 50, right: 50, top: 1385, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 22px'}}>
        {ph.map((c, k) => (
          <span key={k} style={{display: 'inline-block', transform: `translateY(${t >= c.start - 0.05 ? -14 * Math.exp(-(t - c.start + 0.05) * 14) : 0}px)`, fontFamily: SANS, fontWeight: 800, fontSize: 64, color: c.key && t >= c.start - 0.04 ? YEL : '#fff', WebkitTextStroke: '9px #000', paintOrder: 'stroke fill', textShadow: '0 5px 10px rgba(0,0,0,0.6)', lineHeight: 1.2, opacity: t >= c.start - 0.05 ? 1 : 0.4}}>
            {c.text.replace(/[,]+$/, '')}
          </span>
        ))}
      </div>
    </>
  );
};
const Footer: React.FC = () => (
  <div style={{position: 'absolute', left: 110, right: 110, top: 1800, textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 23, color: '#fff', background: 'rgba(0,0,0,0.5)', borderRadius: 12, padding: '6px 14px'}}>Kosmetik, bukan ubat · Kesan berbeza bagi setiap individu</div>
);
const Particles: React.FC<{t: number; col: string; n?: number; up?: boolean}> = ({t, col, n = 18, up = true}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {Array.from({length: n}, (_, i) => {
      const u = (t * (0.05 + (i % 5) * 0.02) + i * 0.137) % 1;
      const r = 6 + (i % 4) * 7;
      return <div key={i} style={{position: 'absolute', left: ((i * 173) % 1080) + Math.sin(t + i) * 40, top: up ? 1900 - u * 1900 : u * 1900, width: r * 2, height: r * 2, borderRadius: r, background: `radial-gradient(circle, ${col}, rgba(0,0,0,0) 70%)`, opacity: Math.sin(u * Math.PI) * 0.8, filter: 'blur(2px)'}} />;
    })}
  </AbsoluteFill>
);

/* ---------------- scenes (3D world) ---------------- */
type SP = {t: number; T: number};
type V3 = [number, number, number];
const cam = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const onBag = (x: number, puff: number, s = 0.9): V3 => [x, surfY(x, -2.6 + 0.03 * x * x, puff) + 0.95 * s, -2.6 + 0.03 * x * x];
const W: React.FC<WorldProps> = (p) => <World {...p} />;
// 1: 1 AM, phone-lit under-eye world; Bos Sembap lounging on the puffy bag "sofa"
const A1: React.FC<SP> = ({t, T: tt}) => (
  <>
    <W t={tt} light="night" puff={0.95} dry={1} cam={cam([0, 3.2, 10], [0.4, 2.2, 6.6], eio(t / 7))} look={[0, 1.2, -2.6]} vil={{t: tt, p: onBag(0.4, 0.95), s: 0.95, mood: tt > 4.0 ? 'laugh' : 'smug', pose: 'lounge', rot: [0, -0.25, 0]}} />
    <AbsoluteFill style={{background: `radial-gradient(circle at 75% 5%, rgba(120,180,255,${0.35 + 0.08 * Math.sin(tt * 7)}), rgba(0,0,0,0) 55%)`, mixBlendMode: 'screen'}} />
    <Pill t={tt} at={0.3} text="01:00 AM" x={830} y={330} bg="rgba(10,20,60,0.75)" fg="#BFE3FF" size={36} />
    <Pill t={tt} at={1.2} text="BOS SEMBAP" x={540} y={560} bg={VIO} fg="#1B1030" size={44} rot={-4} />
  </>
);
// 2: next morning, the bag is swollen — mirror framing
const A2: React.FC<SP> = ({t, T: tt}) => (
  <>
    <W t={tt} light="dull" puff={lerp(1.0, 1.35, t / 2)} dry={1} cam={cam([-3.5, 2.0, 6.5], [2.5, 1.8, 6.0], eio(t / 5.5))} look={[0, 1.0, -2.6]} />
    <AbsoluteFill style={{border: '34px solid #E8E2D8', borderRadius: 80, boxShadow: 'inset 0 0 80px rgba(0,0,0,0.5)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(120deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.16) 40%, rgba(255,255,255,0) 50%)'}} />
    <Head t={tt} at={T.l1 + 0.3} text={'TIDUR CUKUP,\nMATA TETAP PENAT?'} y={300} size={66} />
    <Pill t={tt} at={T.sembab - 0.1} text="SEMBAB" x={540} y={1180} bg="#FF9EC4" fg="#111" />
  </>
);
// 3: giant fingertip rubs hard → skin reddens; then cross-section slab ±0.5 MM, villain claps
const A3: React.FC<SP> = ({t, T: tt}) => {
  const slab = tt > T.kulit - 0.15;
  if (!slab)
    return (
      <>
        <W t={tt} light="morning" puff={1.1} red={clamp(t / 2.5)} finger={Math.sin(tt * 9) * 1.6 - 0.5} cam={[0.5, 3.6, 9]} look={[0, 1.0, -2.2]} vil={{t: tt, p: onBag(4.6, 1.1, 0.75), s: 0.75, mood: 'laugh', pose: 'clap', rot: [0, -0.5, 0]}} />
        <Pill t={tt} at={T.l2 + 0.4} text="TENYEH KUAT-KUAT" x={540} y={420} bg="#E0323F" />
      </>
    );
  return (
    <>
      <W t={tt} light="morning" slab cam={cam([7, 5, 24], [4, 3, 19], eio((tt - T.kulit) / 4))} look={[-1, -1.6, 0]} vil={{t: tt, p: [2.6, 0.85, 0.6], s: 0.85, mood: 'laugh', pose: 'clap', rot: [0, -0.3, 0]}} />
      <Pill t={tt} at={T.nipis - 0.05} text="± 0.5 MM" x={250} y={700} bg={YEL} fg="#111" size={46} />
      <Pill t={tt} at={T.kulit + 0.2} text="KULIT BAWAH MATA" x={540} y={420} bg="rgba(0,0,0,0.6)" />
    </>
  );
};
// 4: wet tissue presses down; villain peeks beside a glass of water
const A4: React.FC<SP> = ({t, T: tt}) => (
  <>
    <W t={tt} light="morning" puff={1.05} tissue={Math.sin(clamp(t / 2.1) * Math.PI) * 0.95} glass drops={1} cam={[0.6, 4.2, 10]} look={[0.5, 1.0, -2.6]} vil={{t: tt, p: [2.9, surfY(2.9, -4.2, 1.05) + 0.8, -4.2], s: 0.8, mood: 'smug', pose: 'peek', rot: [0, -0.5, 0]}} />
    <Pill t={tt} at={T.l3 + 0.3} text="TISU BASAH?" x={540} y={420} />
  </>
);
// 5: 2-minute timelapse — droplets evaporate, skin turns dull; villain thumbs up
const A5: React.FC<SP> = ({t, T: tt}) => {
  const k = clamp((tt - T.dua) / 1.6);
  return (
    <>
      <AbsoluteFill style={{filter: `saturate(${1 - k * 0.5}) brightness(${1 - k * 0.2})`}}>
        <W t={tt} light={k > 0.6 ? 'dull' : 'morning'} puff={1.05} dry={k} drops={1 - k} cam={cam([-1, 3.4, 8.5], [-0.5, 2.8, 7.2], t / 5)} look={[0, 1.0, -2.6]} vil={{t: tt, p: onBag(-2.6, 1.05, 0.85), s: 0.85, mood: 'smug', pose: 'thumb', rot: [0, 0.35, 0]}} />
      </AbsoluteFill>
      {tt > T.dua - 0.2 && (
        <div style={{position: 'absolute', left: 760, top: 300, width: 220, height: 220, borderRadius: 110, background: 'rgba(0,0,0,0.6)', border: '6px solid #fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, color: '#fff'}}>
          <svg width={120} height={120} style={{position: 'absolute'}}>
            <line x1={60} y1={60} x2={60 + Math.sin(k * Math.PI * 8) * 46} y2={60 - Math.cos(k * Math.PI * 8) * 46} stroke={YEL} strokeWidth={6} strokeLinecap="round" />
          </svg>
          <div style={{fontWeight: 800, fontSize: 40, marginTop: 120}}>0{Math.floor(k * 2)}:{String(Math.floor((k * 120) % 60)).padStart(2, '0')}</div>
        </div>
      )}
      <Stamp t={tt} at={T.kusam - 0.05} text="KUSAM" x={560} y={620} col="#7A6A8C" />
    </>
  );
};
// 6: narrator — thin layer (slab) then moisture evaporating off the skin with long screen time
const A6: React.FC<SP> = ({t, T: tt}) => {
  const second = tt > T.jadi - 0.1;
  return (
    <>
      {!second ? (
        <>
          <W t={tt} light="morning" slab cam={cam([4, 4, 22], [-2, 1.5, 13], eio(t / 4))} look={[-4, -1.2, 0]} />
          <Pill t={tt} at={T.mm - 0.1} text="± 0.5 MM" x={330} y={650} bg={YEL} fg="#111" size={46} />
        </>
      ) : (
        <>
          <AbsoluteFill style={{filter: 'saturate(0.8)'}}>
            <W t={tt} light="dull" puff={0.9} dry={0.8} vapor={1} cam={cam([0, 2.6, 8.5], [0, 3.4, 7.5], (tt - T.jadi) / 4)} look={[0, 1.6, -2.6]} />
          </AbsoluteFill>
          <div style={{position: 'absolute', left: 90, top: 420, width: 190, height: 330, borderRadius: 32, background: 'linear-gradient(160deg,#2B3550,#111726)', border: '6px solid #C8D3E6', boxShadow: '0 0 60px rgba(120,180,255,0.7)', transform: `rotate(-8deg) scale(${clamp(back((tt - T.skrin + 0.2) / 0.3), 0, 1.1)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 52, color: '#BFE3FF'}}>8 JAM</div>
        </>
      )}
      <Head t={tt} at={T.letih - 0.15} text={'NIPIS · CEPAT\nKERING & LETIH'} y={1050} size={70} col={YEL} />
    </>
  );
};
// 7: real hands: gel from jar → applied → both jars
const A7: React.FC<SP> = ({T: tt}) => {
  const s1 = T.sebelum - 0.1;
  const s2 = T.biru - 0.15;
  if (tt < s1) return <Clip src="v_emas" at={T.l6 - 0.1} off={0.8} z={1.08} />;
  if (tt < s2)
    return (
      <>
        <Clip src="v_patch" at={s1} />
        <Pill t={tt} at={s1 + 0.2} text="TAMPAL SEBELUM REHAT" x={540} y={420} bg={YEL} fg="#111" />
      </>
    );
  return (
    <>
      <Stage k="dua" z={lerp(1.0, 1.1, (tt - s2) / 2.6)} fy={0.55} />
      <Pill t={tt} at={T.emas - 0.05} text="EMAS · SEGAR" x={300} y={620} bg={GOLD} fg="#111" size={44} rot={-4} />
      <Pill t={tt} at={T.biru - 0.05} text="BIRU · LEMBAP" x={790} y={760} bg="#9ED8FF" fg="#111" size={44} rot={4} />
    </>
  );
};
// 8: cold gold gel slab slides over the bag — villain panics, slips and gets flung out
const A8: React.FC<SP> = ({t, T: tt}) => {
  const wave = ease((tt - T.l7 + 0.1) / 1.4);
  const out = clamp((tt - T.aku + 0.2) / 0.9);
  const slip = tt > T.gel ? Math.sin(t * 8) * 0.5 : 0;
  const base = onBag(0.2, 0.9, 0.9);
  return (
    <>
      <W t={tt} light="bright" puff={0.9} gel={wave} sparkle={wave} cam={cam([0, 3.4, 9], [0, 3.0, 8], t / 7)} look={[0, 1.2, -2.6]} vil={{t: tt, p: [base[0] + out * 9, base[1] + 0.9 * wave + out * 6, base[2] + out * 2], s: 0.9, mood: 'panic', pose: 'slip', rot: [0, 0, slip + out * 9]}} />
      <AbsoluteFill style={{background: `linear-gradient(100deg, rgba(255,215,120,0) ${wave * 120 - 30}%, rgba(255,230,160,0.45) ${wave * 120 - 10}%, rgba(255,215,120,0) ${wave * 120 + 10}%)`, mixBlendMode: 'screen'}} />
      <Pill t={tt} at={T.l7 + 0.2} text="SEJUK · BERKILAT" x={540} y={420} bg="rgba(0,0,0,0.55)" fg={GOLD} />
      <Pill t={tt} at={T.gel - 0.05} text="IKUT LENGKUNG" x={540} y={1240} bg={GOLD} fg="#111" />
    </>
  );
};
// 9: bright morning, smooth dewy skin + product + bag
const A9: React.FC<SP> = ({t, T: tt}) => {
  const card = tt > T.kesan - 0.2;
  const bag = tt > T.tapi;
  const pulse = 1 + 0.07 * Math.sin(tt * 9);
  return (
    <>
      <W t={tt} light="bright" puff={0.25} smooth={0.8} sparkle={1} cam={cam([-2, 3.0, 9], [1.5, 2.6, 7.5], eio(t / 8))} look={[0, 1.0, -2.6]} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 70% 15%, rgba(255,220,150,0.45), rgba(255,220,150,0) 55%)', mixBlendMode: 'screen'}} />
      <Pill t={tt} at={T.l8 + 0.2} text="TAMPAL MASA REHAT · TAK PAYAH BILAS" x={540} y={400} bg="rgba(0,0,0,0.6)" fg={GOLD} size={34} />
      {card && (
        <div style={{position: 'absolute', left: 560, top: 560, width: 420, height: 560, transform: `rotate(5deg) scale(${clamp(back((tt - T.kesan + 0.2) / 0.35), 0, 1.1)})`, borderRadius: 30, overflow: 'hidden', border: `8px solid ${GOLD}`, boxShadow: '0 16px 40px rgba(0,0,0,0.5)'}}>
          <Img src={staticFile('charmix/emas.jpg')} style={{width: 420, height: 746, objectFit: 'cover', marginTop: -100}} />
        </div>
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
// post-credit: villain sneaks across the pillow with a tiny bag
const A10: React.FC<SP> = ({t, T: tt}) => (
  <>
    <W t={tt} light="night" pillow cam={[0, 4, 12]} look={[0, 0.8, 0]} vil={{t: tt, p: [lerp(1.8, -0.6, clamp(t / 3.5)), 0.85, 0.5], s: 0.85, mood: 'whisper', pose: 'peek', bag: true, rot: [0, -0.6, 0]}} />
    <Pill t={tt} at={tt - t + 0.1} text="POST-CREDIT" x={540} y={330} bg="rgba(0,0,0,0.6)" fg={VIO} size={32} />
  </>
);

const PLAN: [number, number, React.FC<SP>][] = [
  [0, T.l1 - 0.1, A1],
  [T.l1 - 0.1, T.l2 - 0.1, A2],
  [T.l2 - 0.1, T.l3 - 0.1, A3],
  [T.l3 - 0.1, T.l4 - 0.1, A4],
  [T.l4 - 0.1, T.l5 - 0.1, A5],
  [T.l5 - 0.1, T.l6 - 0.1, A6],
  [T.l6 - 0.1, T.l7 - 0.1, A7],
  [T.l7 - 0.1, T.l8 - 0.1, A8],
  [T.l8 - 0.1, T.l9 - 0.35, A9],
  [T.l9 - 0.35, 99, A10],
];

export const BosSembapVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const si = PLAN.findIndex(([a, b]) => t >= a && t < b);
  const since = si >= 0 ? t - PLAN[si][0] : 9;
  const whip = si > 0 && since < 0.2 ? Math.pow(1 - since / 0.2, 2) : 0;
  const flash = si > 0 && since < 0.1 ? 1 - since / 0.1 : 0;
  const shake = [T.kusam - 0.05].reduce((a, p) => (t >= p && t < p + 0.35 ? Math.max(a, 1 - (t - p) / 0.35) : a), 0);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${shake * Math.sin(t * 70) * 16}px,${shake * Math.cos(t * 61) * 12}px) scale(${1 + whip * 0.22})`, filter: whip > 0.02 ? `blur(${whip * 12}px)` : undefined}}>
        {si >= 0 && React.createElement(PLAN[si][2], {t: since, T: t})}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: '#fff', opacity: flash * 0.3, pointerEvents: 'none'}} />
      <Captions t={t} />
      <Footer />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('bossembap/audio.mp3')} />
    </AbsoluteFill>
  );
};
