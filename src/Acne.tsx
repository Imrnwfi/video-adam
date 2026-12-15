// Acne — Style 3 (oyster_crabb): "5 sebab jerawat senang naik" + Y.O.U Acne Plus Spot Care Pro Serum.
// Every scene: camera move + entry transition (src/s3/cam.tsx), animated art (src/s3/art-acne.tsx),
// b-roll cutaways (src/s3/broll.tsx) and synced SFX.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {A, Stamp} from './Magnesium3';
import {OfficeFull} from './Magnesium2';
import {BeliBag, DownArrow, QMark} from './s3/art-mg';
import {Caption3, F_SANS, GREEN, Handle3, INK, NAVY, Pill, Pop3, RED, Room, W3, useSec} from './s3/ui3';
import {Enter, Scene4, SpeedBurst, Vignette} from './s3/cam';
import {Battery, DriveToWork, Floaters, SearchBar, WallClock} from './s3/broll';
import {Barrier, FaceZoom, FiveCards, GermHand, HormoneCue, OilMeter, PhoneScroll, Pore, ProductTilt, ReasonTitle, RoutineWeek, SixActions} from './s3/art-acne';
import captions from './captions-acne.json';

export const ACNE_S = 143.8;
const words = captions as W3[];

const GOOD = new Set(['you', 'acne', 'plus', 'spot', 'care', 'pro', 'serum', '4', 'niacinamide', 'centella', 'extract', 'acnextract', 'advanced', 'formula', 'melawan', 'menenangkan', 'skin', 'barrier', 'konsisten', 'sesuai', 'kuning', '6', 'anti-jerawat', 'membersihkan', 'rutin', 'skincare']);
const BAD = new Set(['jerawat', 'berlebihan', 'sebum', 'tersumbat', 'malas', 'habuk', 'peluh', 'hormon', 'haid', 'stress', 'tekanan', 'meradang', 'pegang', 'sentuh', 'tidur', 'minyak', 'mati', 'sisa-sisa', 'macam-macam']);

const ORANGE = '#FFA21F';
const BLUE = '#3BA9FF';
const PURPLE = '#A57BFF';
const PINK = '#FF6B8A';
const INDIGO = '#5A6BFF';

/* ---------- helpers ---------- */

type Anim = 'breathe' | 'tremble' | 'toss' | 'none';
const Fig: React.FC<{file: string; asp: number; x: number; y: number; w: number; anim?: Anim; dir?: string}> = ({file, asp, x, y, w, anim = 'breathe', dir = 'magnesium3'}) => {
  const f = useCurrentFrame();
  let tf = '';
  let origin = '50% 100%';
  if (anim === 'breathe') tf = `scale(${1 + Math.sin(f * 0.12) * 0.01}, ${1 + Math.sin(f * 0.12) * 0.018})`;
  if (anim === 'tremble') tf = `translate(${Math.sin(f * 1.7) * 4}px, ${Math.cos(f * 2.3) * 2}px) scaleY(${1 + Math.sin(f * 0.4) * 0.015})`;
  if (anim === 'toss') {
    tf = `rotate(${Math.sin(f * 0.09) * 2.5}deg) scale(${1 + Math.sin(f * 0.12) * 0.012})`;
    origin = '50% 50%';
  }
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: w * asp}}>
      <div style={{width: '100%', height: '100%', transform: tf, transformOrigin: origin}}>
        <Img src={staticFile(`${dir}/${file}.png`)} style={{width: w, height: w * asp, filter: 'drop-shadow(0 18px 18px rgba(0,0,0,0.25))'}} />
      </div>
    </div>
  );
};

const Grad: React.FC<{a: string; b: string}> = ({a, b}) => <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, ${a} 0%, ${b} 100%)`}} />;

const Rays: React.FC<{color?: string}> = ({color = 'rgba(255,255,255,0.35)'}) => {
  const f = useCurrentFrame();
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
      <g transform={`translate(540 760) rotate(${f * 0.4})`}>
        {Array.from({length: 18}, (_, i) => (
          <path key={i} transform={`rotate(${i * 20})`} d="M0 0 L60 -1400 L-60 -1400 Z" fill={color} />
        ))}
      </g>
    </svg>
  );
};

const WoodFloor: React.FC<{night?: boolean}> = ({night}) => (
  <>
    <AbsoluteFill style={{background: 'repeating-linear-gradient(90deg, #A8744A 0 150px, #9A6A42 150px 300px)'}} />
    {night && <AbsoluteFill style={{background: 'rgba(20,24,70,0.45)'}} />}
  </>
);

/** soft pink skin-coloured bg with floating bubbles */
const SkinBg: React.FC<{a?: string; b?: string}> = ({a = '#FFE3D6', b = '#F7A8A0'}) => {
  const f = useCurrentFrame();
  return (
    <>
      <Grad a={a} b={b} />
      {Array.from({length: 10}, (_, i) => (
        <div key={i} style={{position: 'absolute', left: (i * 211) % 1000, top: 1900 - ((f * (1.5 + (i % 3)) + i * 230) % 2100), width: 40 + (i % 4) * 22, height: 40 + (i % 4) * 22, borderRadius: '50%', border: '5px solid rgba(255,255,255,0.55)'}} />
      ))}
    </>
  );
};

const BigNum: React.FC<{text: string; color?: string; rot?: number; size?: number}> = ({text, color = RED, rot = -6, size = 130}) => (
  <div style={{background: '#fff', border: `9px solid ${color}`, color, fontFamily: F_SANS, fontWeight: 900, fontSize: size, padding: '0 34px', borderRadius: 26, transform: `rotate(${rot}deg)`, boxShadow: '0 12px 0 rgba(0,0,0,0.18)', whiteSpace: 'nowrap'}}>{text}</div>
);

/** ingredient / benefit card: coloured disc icon + label */
const ICard: React.FC<{icon: React.ReactNode; title: string; sub?: string; color: string; w?: number}> = ({icon, title, sub, color, w = 600}) => (
  <div style={{width: w, display: 'flex', alignItems: 'center', gap: 22, background: '#fff', border: `6px solid ${INK}`, borderRadius: 30, padding: '16px 26px 16px 16px', boxShadow: '0 10px 0 rgba(0,0,0,0.18)', boxSizing: 'border-box'}}>
    <div style={{width: 120, height: 120, flex: 'none', borderRadius: '50%', background: color, border: `5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{icon}</div>
    <div>
      <div style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 46, color: INK, lineHeight: 1.05}}>{title}</div>
      {sub && <div style={{fontFamily: F_SANS, fontWeight: 800, fontSize: 28, color: NAVY, marginTop: 4}}>{sub}</div>}
    </div>
  </div>
);

const Ico: React.FC<{kind: 'drop' | 'leaf' | 'shield' | 'pct' | 'flask'}> = ({kind}) => {
  const f = useCurrentFrame();
  const L = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const};
  const r = Math.sin(f * 0.12) * 6;
  return (
    <svg width="80" height="80" viewBox="0 0 80 80" style={{transform: `rotate(${r}deg)`}}>
      {kind === 'drop' && <path d="M40 8 Q66 40 60 54 Q54 72 40 72 Q26 72 20 54 Q14 40 40 8 Z" fill="#FFE07A" {...L} />}
      {kind === 'leaf' && (
        <>
          <path d="M14 66 Q10 18 66 12 Q70 62 14 66 Z" fill="#8BE08A" {...L} />
          <path d="M18 62 L56 24" stroke={INK} strokeWidth={4} />
        </>
      )}
      {kind === 'shield' && (
        <>
          <path d="M40 8 L66 18 L66 40 Q66 62 40 72 Q14 62 14 40 L14 18 Z" fill="#fff" {...L} />
          <path d="M28 40 L37 49 L54 30" fill="none" stroke={GREEN} strokeWidth={7} strokeLinecap="round" />
        </>
      )}
      {kind === 'pct' && (
        <text x="40" y="54" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize="40" fill="#fff" stroke={INK} strokeWidth={2}>
          4%
        </text>
      )}
      {kind === 'flask' && (
        <>
          <path d="M30 10 L50 10 M34 10 L34 32 L14 66 Q12 72 20 72 L60 72 Q68 72 66 66 L46 32 L46 10" fill="#fff" {...L} />
          <path d="M22 56 L58 56 L64 68 L16 68 Z" fill="#7FD0FF" />
          <circle cx={36 + Math.sin(f * 0.2) * 4} cy={60} r="4" fill="#fff" />
        </>
      )}
    </svg>
  );
};

/** recap grid of the 5 reasons */
const RECAP: [string, string][] = [
  ['Minyak berlebihan', ORANGE],
  ['Malas cuci muka', BLUE],
  ['Perubahan hormon', PURPLE],
  ['Pegang muka', PINK],
  ['Stress & kurang tidur', INDIGO],
];
const Recap: React.FC<{t0: number}> = ({t0}) => {
  const t = useSec();
  const f = useCurrentFrame();
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 22}}>
      {RECAP.map(([lb, c], i) => {
        const k = Math.min(1, Math.max(0, (t - t0 - i * 0.22) / 0.3));
        return (
          <div key={lb} style={{display: 'flex', alignItems: 'center', gap: 24, width: 820, height: 150, background: '#fff', border: `7px solid ${INK}`, borderRadius: 30, padding: '0 26px', boxSizing: 'border-box', transform: `translateX(${(1 - k) * (i % 2 ? 1100 : -1100)}px) rotate(${Math.sin(f * 0.08 + i) * 1.2}deg)`, boxShadow: '0 10px 0 rgba(0,0,0,0.2)'}}>
            <div style={{width: 104, height: 104, borderRadius: '50%', background: c, border: `5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F_SANS, fontWeight: 900, fontSize: 64, color: '#fff', WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill'}}>{i + 1}</div>
            <div style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 54, color: INK}}>{lb}</div>
          </div>
        );
      })}
    </div>
  );
};

/** hand that reaches in from the side to touch the face */
const ReachHand: React.FC<{at: number; x: number; y: number; from?: 'L' | 'R' | 'B'}> = ({at, x, y, from = 'B'}) => {
  const t = useSec();
  const k = Math.min(1, Math.max(0, (t - at) / 0.45));
  const e = 1 - Math.pow(1 - k, 3);
  const dx = from === 'L' ? -700 : from === 'R' ? 700 : 0;
  const dy = from === 'B' ? 900 : 200;
  const wig = k >= 1 ? Math.sin(t * 9) * 6 : 0;
  return (
    <div style={{position: 'absolute', left: x + dx * (1 - e) + wig, top: y + dy * (1 - e), transform: `rotate(${from === 'L' ? 50 : from === 'R' ? -50 : 0}deg)`}}>
      <svg width="260" height="400" viewBox="0 0 260 400">
        <path d="M60 400 L50 190 Q48 160 74 160 Q100 160 100 190 L100 70 Q100 40 126 40 Q152 40 152 70 L152 170 L152 110 Q152 84 178 84 Q204 84 204 112 L204 220 Q200 330 150 400 Z" fill="#F4C49A" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

/* ---------- scene list ---------- */
type S = {from: number; to: number; enter?: Enter};
const SC: Record<string, S> = {
  a1: {from: 0, to: 3.66, enter: 'iris'},
  a2: {from: 3.66, to: 6.42, enter: 'zoom'},
  a3: {from: 6.42, to: 11.14, enter: 'whip'},
  a4: {from: 11.14, to: 14.74, enter: 'spin'},
  a5: {from: 14.74, to: 23.16, enter: 'zoom'},
  a6: {from: 23.16, to: 25.86, enter: 'flash'},
  a7: {from: 25.86, to: 28.26, enter: 'spin'},
  a8: {from: 28.26, to: 31.12, enter: 'whipL'},
  a9: {from: 31.12, to: 33.8, enter: 'whip'},
  a10: {from: 33.8, to: 37.54, enter: 'zoom'},
  a11: {from: 37.54, to: 42.98, enter: 'flash'},
  a12: {from: 42.98, to: 45.96, enter: 'spin'},
  a13: {from: 45.96, to: 52.18, enter: 'zoom'},
  a14: {from: 52.18, to: 57.26, enter: 'whip'},
  a15: {from: 57.26, to: 60.56, enter: 'spin'},
  a16: {from: 60.56, to: 64.66, enter: 'zoom'},
  a17: {from: 64.66, to: 67.3, enter: 'whip'},
  a18: {from: 67.3, to: 71.88, enter: 'zoom'},
  a19: {from: 71.88, to: 75.3, enter: 'spin'},
  a20: {from: 75.3, to: 81.2, enter: 'zoom'},
  a21: {from: 81.2, to: 86.04, enter: 'flash'},
  a22: {from: 86.04, to: 94.68, enter: 'slide'},
  a23: {from: 94.68, to: 99.04, enter: 'whip'},
  a24: {from: 99.04, to: 103.5, enter: 'flash'},
  a25: {from: 103.5, to: 109.8, enter: 'zoom'},
  a26: {from: 109.8, to: 116.88, enter: 'whipL'},
  a27: {from: 116.88, to: 122.14, enter: 'spin'},
  a28: {from: 122.14, to: 124.62, enter: 'zoom'},
  a29: {from: 124.62, to: 125.8, enter: 'flash'},
  a30: {from: 125.8, to: 130.76, enter: 'whip'},
  a31: {from: 130.76, to: 137.34, enter: 'zoom'},
  a32: {from: 137.34, to: ACNE_S + 1, enter: 'flash'},
};
const sc = (k: string) => ({from: SC[k].from, to: SC[k].to, enter: SC[k].enter});

/* ---------- scenes ---------- */

// "Korang tahu tak, sebenarnya ada lima sebab kenapa jerawat"
const S1 = () => (
  <Scene4 {...sc('a1')} cam="in" amt={1.6} oy={0.35} punch={[2.14]}>
    <Room kind="bath" />
    <Fig file="panik" asp={A.panik} x={200} y={160} w={680} anim="tremble" />
    <Pop3 at={2.14} x={660} y={190}>
      <BigNum text="5" size={170} rot={8} />
    </Pop3>
    <Pop3 at={2.76} x={70} y={230}>
      <Pill text="Sebab jerawat" color="red" size={46} />
    </Pop3>
    <Vignette k={0.35} />
  </Scene4>
);

// "...jerawat ni senang sangat naik dekat muka kita" — push into face, pimples pop
const S2 = () => (
  <Scene4 {...sc('a2')} cam="in" amt={1.2} punch={[4.96]}>
    <SkinBg />
    <FaceZoom k={2.5} cy={720} pimples={{at: 3.7, n: 12, gap: 0.12}} />
    <Pop3 at={4.96} x={230} y={180}>
      <Pill text="Senang naik!" color="red" size={60} />
    </Pop3>
  </Scene4>
);

// "nombor lima tu mesti korang selalu buat"
const S3 = () => (
  <Scene4 {...sc('a3')} cam="in" amt={0.8} punch={[8.5]}>
    <Grad a="#4A5A8A" b="#1F2033" />
    <div style={{position: 'absolute', left: 160, top: 180}}>
      <FiveCards t0={6.6} hl={8.5} />
    </div>
    <Pop3 at={9.82} x={300} y={1090}>
      <Pill text="Selalu buat!" color="red" size={56} />
    </Pop3>
  </Scene4>
);

// SEBAB #1
const S4 = () => (
  <Scene4 {...sc('a4')} cam="in" amt={0.8} punch={[12.94]}>
    <ReasonTitle n={1} text="Minyak berlebihan" color={ORANGE} at={11.2} />
  </Scene4>
);

// sebum + dead skin cells → clogged pore
const S5 = () => (
  <Scene4 {...sc('a5')} cam="in" amt={1} punch={[16.96, 19.42, 22.18]}>
    <SkinBg a="#FFF1E4" b="#F2B99A" />
    <div style={{position: 'absolute', left: 40, top: 180}}>
      <Pore sebumAt={16.4} cellsAt={19.42} clogAt={22.18} />
    </div>
    <Pop3 at={16.96} x={640} y={1020}>
      <Pill text="Sebum" color="navy" size={46} />
    </Pop3>
    <Pop3 at={19.42} x={60} y={180}>
      <Pill text="Sel kulit mati" color="navy" size={46} />
    </Pop3>
    <Pop3 at={22.18} x={600} y={180}>
      <Pill text="Tersumbat!" color="red" size={50} />
    </Pop3>
  </Scene4>
);

// "dari situ lah jerawat boleh mula muncul"
const S6 = () => (
  <Scene4 {...sc('a6')} cam="in" amt={1.2} punch={[24.56]}>
    <SkinBg />
    <FaceZoom k={2.5} cy={720} oilAt={23.2} pimples={{at: 24.56, n: 7, gap: 0.1}} />
    <Pop3 at={24.56} x={190} y={180}>
      <Pill text="Jerawat muncul!" color="red" size={58} />
    </Pop3>
  </Scene4>
);

// SEBAB #2
const S7 = () => (
  <Scene4 {...sc('a7')} cam="in" amt={0.8} punch={[27.56]}>
    <ReasonTitle n={2} text="Malas cuci muka" color={BLUE} at={25.9} />
  </Scene4>
);

// "tak bersihkan muka dengan betul" — straight to bed
const S8 = () => (
  <Scene4 {...sc('a8')} cam="out" amt={1}>
    <WoodFloor night />
    <Fig file="tidur" asp={A.tidur} x={140} y={240} w={800} anim="toss" />
    <Floaters kind="z" x={380} y={460} n={5} />
    <Pop3 at={28.86} x={140} y={150}>
      <Pill text="Terus tidur..." color="navy" size={54} />
    </Pop3>
    <Pop3 at={29.94} x={640} y={1080}>
      <BigNum text="✗" size={110} rot={10} />
    </Pop3>
    <Vignette />
  </Scene4>
);

// "seharian korang keluar rumah"
const S9 = () => (
  <Scene4 {...sc('a9')} cam="panR" amt={1}>
    <DriveToWork />
    <Pop3 at={31.76} x={640} y={170}>
      <WallClock speed={10} size={320} t0={31.76} />
    </Pop3>
    <Pop3 at={32.54} x={80} y={200}>
      <Pill text="Seharian di luar" size={50} />
    </Pop3>
  </Scene4>
);

// habuk, peluh, minyak, sunscreen
const S10 = () => (
  <Scene4 {...sc('a10')} cam="in" amt={1} punch={[34.14, 34.94, 35.62, 36.58]}>
    <SkinBg a="#E8F4FF" b="#9CC4E8" />
    <FaceZoom k={2.3} cy={780} dustAt={34.14} sweatAt={34.94} oilAt={35.62} creamAt={36.58} />
    <Pop3 at={34.14} x={60} y={150}>
      <Pill text="Habuk" color="navy" size={46} />
    </Pop3>
    <Pop3 at={34.94} x={600} y={150}>
      <Pill text="Peluh" color="navy" size={46} />
    </Pop3>
    <Pop3 at={35.62} x={60} y={270}>
      <Pill text="Minyak" color="navy" size={46} />
    </Pop3>
    <Pop3 at={36.58} x={540} y={270}>
      <Pill text="Sunscreen" color="navy" size={46} />
    </Pop3>
  </Scene4>
);

// residue clogs the pore
const S11 = () => (
  <Scene4 {...sc('a11')} cam="in" amt={1} punch={[39.86, 42.18]}>
    <SkinBg a="#FFF1E4" b="#F2B99A" />
    <div style={{position: 'absolute', left: 40, top: 180}}>
      <Pore residueAt={39.6} clogAt={42.18} />
    </div>
    <Pop3 at={37.98} x={60} y={180}>
      <Pill text="Tak dibersihkan" color="navy" size={44} />
    </Pop3>
    <Pop3 at={39.86} x={640} y={1030}>
      <Pill text="Sisa-sisa" color="navy" size={46} />
    </Pop3>
    <Pop3 at={42.18} x={620} y={180}>
      <Pill text="Tersumbat!" color="red" size={48} />
    </Pop3>
  </Scene4>
);

// SEBAB #3
const S12 = () => (
  <Scene4 {...sc('a12')} cam="in" amt={0.8} punch={[44.8]}>
    <ReasonTitle n={3} text="Perubahan hormon" color={PURPLE} at={43.0} />
  </Scene4>
);

// haid / akil baligh / hormon
const S13 = () => (
  <Scene4 {...sc('a13')} cam="panR" amt={0.8} punch={[47.52, 48.4, 50.62]}>
    <Grad a="#F4ECFF" b="#B49AE8" />
    {[
      ['haid', 47.52, 50, 260, 'Haid'],
      ['baligh', 48.4, 560, 260, 'Akil baligh'],
      ['hormon', 50.62, 300, 700, 'Hormon berubah'],
    ].map(([k, at, x, y, lb]) => (
      <Pop3 key={k as string} at={at as number} x={x as number} y={y as number}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
          <HormoneCue kind={k as 'haid'} size={400} />
          <Pill text={lb as string} color="navy" size={42} />
        </div>
      </Pop3>
    ))}
  </Scene4>
);

// oil rises → pimples
const S14 = () => (
  <Scene4 {...sc('a14')} cam="in" amt={1} punch={[53.68, 55.32]}>
    <SkinBg />
    <FaceZoom k={1.9} cx={640} cy={720} oilAt={53.0} pimples={{at: 55.32, n: 10, gap: 0.1}} />
    <div style={{position: 'absolute', left: 30, top: 230}}>
      <OilMeter t0={52.6} t1={54.6} size={300} />
    </div>
    <Pop3 at={53.68} x={60} y={150}>
      <Pill text="Minyak meningkat" color="red" size={44} />
    </Pop3>
  </Scene4>
);

// SEBAB #4
const S15 = () => (
  <Scene4 {...sc('a15')} cam="in" amt={0.8} punch={[59.46]}>
    <ReasonTitle n={4} text="Suka pegang muka" color={PINK} at={57.3} />
  </Scene4>
);

// thinking at the office → hand on chin
const S16 = () => (
  <Scene4 {...sc('a16')} cam="in" amt={1} punch={[63.94]}>
    <OfficeFull />
    <Fig file="office" asp={A.office} x={100} y={300} w={880} />
    <Pop3 at={61.44} x={760} y={190}>
      <QMark size={180} />
    </Pop3>
    <Pop3 at={62.9} x={80} y={180}>
      <Pill text="Automatik..." color="navy" size={46} />
    </Pop3>
    <Pop3 at={63.94} x={460} y={1100}>
      <Pill text="Pegang dagu" color="red" size={50} />
    </Pop3>
  </Scene4>
);

// scrolling phone, hand touches cheek
const S17 = () => (
  <Scene4 {...sc('a17')} cam="in" amt={1} punch={[66.26]}>
    <Grad a="#FFE8EE" b="#F29AB0" />
    <div style={{position: 'absolute', left: 310, top: 200, transform: `rotate(-6deg)`}}>
      <PhoneScroll w={460} />
    </div>
    <ReachHand at={65.92} x={700} y={620} from="R" />
    <Pop3 at={64.9} x={80} y={170}>
      <Pill text="Scroll telefon" color="navy" size={46} />
    </Pop3>
    <Pop3 at={66.26} x={90} y={1100}>
      <Pill text="Sentuh pipi" color="red" size={52} />
    </Pop3>
  </Scene4>
);

// the hand has touched everything
const S18 = () => (
  <Scene4 {...sc('a18')} cam="out" amt={1} punch={[69.54]}>
    <Grad a="#F2FFE8" b="#9ED68C" />
    <div style={{position: 'absolute', left: 40, top: 200}}>
      <GermHand t0={68.3} />
    </div>
    <Pop3 at={69.54} x={170} y={1150}>
      <Pill text="Macam-macam benda!" color="red" size={48} />
    </Pop3>
  </Scene4>
);

// SEBAB #5
const S19 = () => (
  <Scene4 {...sc('a19')} cam="in" amt={0.8} punch={[73.64]}>
    <ReasonTitle n={5} text="Stress & kurang tidur" color={INDIGO} at={71.9} />
  </Scene4>
);

// stressed body, clock racing, battery draining
const S20 = () => (
  <Scene4 {...sc('a20')} cam="in" amt={1.2} punch={[76.76, 78.04]}>
    <OfficeFull />
    <AbsoluteFill style={{background: 'rgba(30,20,60,0.25)'}} />
    <Fig file="panik2" dir="magnesium4" asp={1524 / 976} x={190} y={260} w={700} anim="tremble" />
    <Pop3 at={75.5} x={700} y={170}>
      <WallClock speed={8} size={300} t0={75.5} />
    </Pop3>
    <Pop3 at={76.3} x={60} y={200}>
      <Battery t0={76.3} t1={80.5} from={0.8} to={0.08} w={220} />
    </Pop3>
    <Pop3 at={76.76} x={110} y={1090}>
      <Pill text="Tekanan" color="red" size={50} />
    </Pop3>
    <Pop3 at={78.04} x={500} y={1090}>
      <Pill text="Hormon" color="navy" size={50} />
    </Pop3>
    <Vignette k={0.5} />
  </Scene4>
);

// inflamed pimples
const S21 = () => (
  <Scene4 {...sc('a21')} cam="in" amt={1.4} punch={[83.96]}>
    <SkinBg a="#FFD8D0" b="#D9776E" />
    <FaceZoom k={2.5} cy={720} pimples={{at: 81.6, n: 9, gap: 0.12}} swellAt={83.6} />
    <Pop3 at={83.96} x={170} y={1110}>
      <div style={{transform: 'scale(0.75)', transformOrigin: '0 0'}}><Stamp text="MERADANG!" rot={-6} /></div>
    </Pop3>
  </Scene4>
);

// recap
const S22 = () => (
  <Scene4 {...sc('a22')} cam="in" amt={0.6} punch={[88.56, 91.24]}>
    <Grad a="#FFF6E0" b="#F2C98A" />
    <div style={{position: 'absolute', left: 130, top: 170}}>
      <Recap t0={86.3} />
    </div>
    <Pop3 at={91.24} x={250} y={1110}>
      <Pill text="Banyak faktor!" color="red" size={56} />
    </Pop3>
  </Scene4>
);

// "kalau korang tengah cari produk jaga kulit"
const S23 = () => (
  <Scene4 {...sc('a23')} cam="in" amt={1} punch={[98.26]}>
    <Grad a="#EAF6FF" b="#8EC2EE" />
    <div style={{position: 'absolute', left: 90, top: 420}}>
      <SearchBar t0={96.1} text="produk jerawat" />
    </div>
    <Pop3 at={98.26} x={360} y={720}>
      <QMark size={260} />
    </Pop3>
  </Scene4>
);

// product reveal
const S24 = () => (
  <Scene4 {...sc('a24')} cam="in" amt={0.8} punch={[99.66]}>
    <Grad a="#FFFFFF" b="#BFE6C8" />
    <Rays color="rgba(255,255,255,0.6)" />
    <div style={{position: 'absolute', left: 540 - 165, top: 170}}>
      <ProductTilt h={1080} from={99.1} />
    </div>
    <Floaters kind="sparkle" x={540} y={600} n={8} />
    <SpeedBurst at={99.1} />
    <Pop3 at={99.66} x={60} y={260}>
      <Pill text="Y.O.U Acne Plus" size={44} />
    </Pop3>
    <Pop3 at={101.04} x={600} y={1000}>
      <Pill text="Spot Care Pro" color="navy" size={40} />
    </Pop3>
  </Scene4>
);

// ingredients
const S25 = () => (
  <Scene4 {...sc('a25')} cam="in" amt={0.8} punch={[104.12, 106.04, 107.5]}>
    <Grad a="#FFFFFF" b="#BFE6C8" />
    <div style={{position: 'absolute', left: 30, top: 230}}>
      <ProductTilt h={900} />
    </div>
    <Pop3 at={104.12} x={350} y={250}>
      <ICard icon={<Ico kind="pct" />} title="Niacinamide" sub="4%" color={BLUE} w={680} />
    </Pop3>
    <Pop3 at={106.04} x={350} y={540}>
      <ICard icon={<Ico kind="leaf" />} title="Centella" sub="extract" color={GREEN} w={680} />
    </Pop3>
    <Pop3 at={107.5} x={350} y={830}>
      <ICard icon={<Ico kind="flask" />} title="AcneXtract" sub="Advanced Formula" color={ORANGE} w={680} />
    </Pop3>
  </Scene4>
);

// benefits
const S26 = () => (
  <Scene4 {...sc('a26')} cam="in" amt={0.8} punch={[111.88, 113.68, 115.56]}>
    <SkinBg a="#F2FFF4" b="#9ED6AC" />
    <div style={{position: 'absolute', left: 770, top: 380}}>
      <ProductTilt h={800} />
    </div>
    <Pop3 at={111.88} x={50} y={250}>
      <ICard icon={<Ico kind="shield" />} title="Lawan jerawat" color={RED} w={700} />
    </Pop3>
    <Pop3 at={113.68} x={50} y={560}>
      <ICard icon={<Ico kind="drop" />} title="Kurang minyak" color={ORANGE} w={700} />
    </Pop3>
    <Pop3 at={115.56} x={50} y={870}>
      <ICard icon={<Ico kind="leaf" />} title="Tenangkan kulit" color={GREEN} w={700} />
    </Pop3>
  </Scene4>
);

// 6 anti-acne actions
const S27 = () => (
  <Scene4 {...sc('a27')} cam="out" amt={0.8} punch={[118.96]}>
    <Grad a="#E6FFF0" b="#2E8A55" />
    <Rays color="rgba(255,255,255,0.18)" />
    <div style={{position: 'absolute', left: 40, top: 180}}>
      <SixActions t0={118.96} />
    </div>
  </Scene4>
);

// pore unclogging
const S28 = () => (
  <Scene4 {...sc('a28')} cam="in" amt={1} punch={[122.14]}>
    <SkinBg a="#F2FFF4" b="#A8DDB6" />
    <div style={{position: 'absolute', left: 40, top: 180}}>
      <Pore sebumAt={100} cellsAt={100} clogAt={100} clearAt={122.3} />
    </div>
    <Pop3 at={122.14} x={230} y={180}>
      <Pill text="Bersihkan pori" size={52} />
    </Pop3>
  </Scene4>
);

// skin barrier
const S29 = () => (
  <Scene4 {...sc('a29')} cam="in" amt={1}>
    <SkinBg a="#F2FFF4" b="#A8DDB6" />
    <div style={{position: 'absolute', left: 90, top: 300}}>
      <Barrier t0={124.62} />
    </div>
    <Pop3 at={124.7} x={270} y={1060}>
      <Pill text="Skin barrier" size={54} />
    </Pop3>
  </Scene4>
);

// "jangan tunggu sampai muka penuh dengan jerawat"
const S30 = () => (
  <Scene4 {...sc('a30')} cam="in" amt={1.4} punch={[126.54, 127.94]}>
    <SkinBg a="#FFD8D0" b="#D9776E" />
    <FaceZoom k={2.4} cy={740} pimples={{at: 127.5, n: 12, gap: 0.08}} />
    <Pop3 at={126.54} x={180} y={1040}>
      <div style={{transform: 'scale(0.62)', transformOrigin: '0 0'}}><Stamp text="JANGAN TUNGGU!" rot={-5} /></div>
    </Pop3>
  </Scene4>
);

// routine & suitable product
const S31 = () => (
  <Scene4 {...sc('a31')} cam="in" amt={0.8} punch={[131.88, 134.94]}>
    <Room kind="bath" />
    <AbsoluteFill style={{background: 'rgba(255,255,255,0.25)'}} />
    <div style={{position: 'absolute', left: 110, top: 170}}>
      <RoutineWeek t0={131.6} />
    </div>
    <div style={{position: 'absolute', left: 400, top: 460}}>
      <ProductTilt h={780} from={132.9} />
    </div>
    <Pop3 at={131.88} x={60} y={520}>
      <Pill text="Konsisten" size={44} />
    </Pop3>
    <Pop3 at={134.94} x={640} y={1080}>
      <Pill text="Sesuai kulit" size={44} />
    </Pop3>
  </Scene4>
);

// CTA
const S32 = () => (
  <Scene4 {...sc('a32')} cam="in" amt={0.5} punch={[141.34]}>
    <Room kind="store" />
    <Rays color="rgba(255,210,80,0.25)" />
    <div style={{position: 'absolute', left: 120, top: 260}}>
      <ProductTilt h={1000} from={137.4} />
    </div>
    <Pop3 at={138.28} x={100} y={150}>
      <Pill text="Y.O.U Acne Plus" size={50} />
    </Pop3>
    <Pop3 at={141.34} x={560} y={540}>
      <BeliBag size={380} />
    </Pop3>
    <Pop3 at={142.48} x={680} y={960}>
      <DownArrow />
    </Pop3>
  </Scene4>
);

/* ---------- SFX ---------- */
const SFX: [string, number, number?][] = [
  ['ding', 2.14, 0.5],
  ['pop', 3.7, 0.6],
  ['pop', 4.1, 0.6],
  ['pop', 4.5, 0.6],
  ['ding', 8.5, 0.5],
  ['thud', 11.2, 0.7],
  ['pop', 16.96, 0.5],
  ['pop', 19.42, 0.5],
  ['thud', 22.18, 0.7],
  ['pop', 24.56, 0.7],
  ['thud', 25.9, 0.7],
  ['tick', 31.76, 0.6],
  ['pop', 34.14, 0.6],
  ['pop', 34.94, 0.6],
  ['pop', 35.62, 0.6],
  ['pop', 36.58, 0.6],
  ['thud', 42.18, 0.7],
  ['thud', 43.0, 0.7],
  ['ding', 47.52, 0.4],
  ['ding', 48.4, 0.4],
  ['ding', 50.62, 0.4],
  ['pop', 55.32, 0.7],
  ['thud', 57.3, 0.7],
  ['sparkle', 61.44, 0.4],
  ['pop', 63.94, 0.6],
  ['pop', 66.26, 0.6],
  ['pop', 69.54, 0.6],
  ['thud', 71.9, 0.7],
  ['tick', 75.5, 0.6],
  ['alarm', 77.0, 0.35],
  ['scratch', 83.96, 0.8],
  ['ding', 91.24, 0.4],
  ['type', 96.3, 0.6],
  ['sparkle', 99.1, 0.7],
  ['ding', 104.12, 0.45],
  ['ding', 106.04, 0.45],
  ['ding', 107.5, 0.45],
  ['ding', 111.88, 0.45],
  ['ding', 113.68, 0.45],
  ['ding', 115.56, 0.45],
  ['sparkle', 118.96, 0.6],
  ['sparkle', 122.3, 0.5],
  ['ding', 124.7, 0.5],
  ['thud', 126.54, 0.8],
  ['pop', 127.6, 0.6],
  ['pop', 128.2, 0.6],
  ['ding', 131.88, 0.4],
  ['ding', 134.94, 0.4],
  ['sparkle', 138.28, 0.5],
  ['pop', 141.34, 0.9],
];

export const AcneVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const whooshes = Object.values(SC)
    .filter((s) => s.from > 0 && s.enter && s.enter !== 'cut' && s.enter !== 'iris')
    .map((s) => s.from);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <S1 />
      <S2 />
      <S3 />
      <S4 />
      <S5 />
      <S6 />
      <S7 />
      <S8 />
      <S9 />
      <S10 />
      <S11 />
      <S12 />
      <S13 />
      <S14 />
      <S15 />
      <S16 />
      <S17 />
      <S18 />
      <S19 />
      <S20 />
      <S21 />
      <S22 />
      <S23 />
      <S24 />
      <S25 />
      <S26 />
      <S27 />
      <S28 />
      <S29 />
      <S30 />
      <S31 />
      <S32 />
      <Caption3 words={words} good={GOOD} bad={BAD} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('acne/voice.mp3')} />
      {whooshes.map((s, i) => (
        <Sequence key={`w${i}`} from={Math.max(0, Math.round(s * 30) - 3)} durationInFrames={15}>
          <Audio src={staticFile('magnesium4/whoosh.mp3')} volume={0.35} />
        </Sequence>
      ))}
      {SFX.map(([f, s, v], i) => (
        <Sequence key={`s${i}`} from={Math.round(s * 30)} durationInFrames={70}>
          <Audio src={staticFile(`magnesium4/${f}.mp3`)} volume={v ?? 0.6} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
