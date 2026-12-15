// Acne — Style 3 (oyster_crabb): "5 sebab jerawat senang naik" + Y.O.U Acne Plus Spot Care Pro Serum.
// Every scene: camera move + entry transition (src/s3/cam.tsx), animated art (src/s3/art-acne.tsx),
// b-roll cutaways (src/s3/broll.tsx) and synced SFX.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {LivingRoom, Stamp} from './Magnesium3';
import {Girl, HAND, HandKey} from './s3/Girl';
import {BeliBag, DownArrow, QMark} from './s3/art-mg';
import {Caption3, F_SANS, GREEN, Handle3, INK, NAVY, Pill, Pop3, RED, Room, W3, useSec} from './s3/ui3';
import {Enter, Scene4, SpeedBurst, Vignette} from './s3/cam';
import {Floaters, Shower} from './s3/broll';
import {Barrier, DiningTable, FiveCards, GermHand, HormoneCue, HotBottle, Magnifier, Mall, NightClock, OilMeter, Pore, ProductTilt, ReasonTitle, RoutineWeek, SixActions, Hits, NoWash} from './s3/art-acne';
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

/* ---------- girl framing helpers ---------- */
// full body: w 560 (≈1150 tall). bust: w 1000 (face centre ≈ x+500, y+430). close: w 1800 (face ≈ x+900, y+774)
const G: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => <div style={{position: 'absolute', left: x, top: y}}>{children}</div>;
const swap = (t: number, a: number, b: number, period = 0.55) => (Math.floor((t - a) / period) % 2 === 0 ? a : b);

/* ---------- scene list ---------- */
type S = {from: number; to: number; enter?: Enter};
const SC: Record<string, S> = {
  a1: {from: 0, to: 6.42, enter: 'iris'},
  a2: {from: 6.42, to: 11.14, enter: 'whip'},
  a3: {from: 11.14, to: 14.74, enter: 'spin'},
  a4: {from: 14.74, to: 23.16, enter: 'zoom'},
  a5: {from: 23.16, to: 25.86, enter: 'flash'},
  a6: {from: 25.86, to: 27.56, enter: 'spin'},
  a7: {from: 27.56, to: 31.12, enter: 'whipL'},
  a8: {from: 31.12, to: 37.54, enter: 'whip'},
  a9: {from: 37.54, to: 42.98, enter: 'zoom'},
  a10: {from: 42.98, to: 45.96, enter: 'spin'},
  a11: {from: 45.96, to: 48.16, enter: 'zoom'},
  a12: {from: 48.16, to: 52.18, enter: 'whip'},
  a13: {from: 52.18, to: 57.26, enter: 'zoom'},
  a14: {from: 57.26, to: 59.3, enter: 'spin'},
  a15: {from: 59.3, to: 64.66, enter: 'zoom'},
  a16: {from: 64.66, to: 71.88, enter: 'whip'},
  a17: {from: 71.88, to: 73.6, enter: 'spin'},
  a18: {from: 73.6, to: 81.2, enter: 'iris'},
  a19: {from: 81.2, to: 86.04, enter: 'flash'},
  a20: {from: 86.04, to: 94.68, enter: 'slide'},
  a21: {from: 94.68, to: 103.5, enter: 'whip'},
  a22: {from: 103.5, to: 109.8, enter: 'zoom'},
  a23: {from: 109.8, to: 116.88, enter: 'whipL'},
  a24: {from: 116.88, to: 122.14, enter: 'spin'},
  a25: {from: 122.14, to: 124.62, enter: 'zoom'},
  a26: {from: 124.62, to: 125.8, enter: 'flash'},
  a27: {from: 125.8, to: 130.76, enter: 'whip'},
  a28: {from: 130.76, to: 137.34, enter: 'zoom'},
  a29: {from: 137.34, to: ACNE_S + 1, enter: 'flash'},
};
const sc = (k: string) => ({from: SC[k].from, to: SC[k].to, enter: SC[k].enter});

/* ---------- scenes ---------- */

// hook: "ada lima sebab kenapa jerawat ni senang sangat naik"
const S1 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('a1')} cam="in" amt={1.4} oy={0.3} punch={[2.14, 3.66]}>
      <Room kind="bedroomDay" />
      <G x={40} y={60}>
        <Girl w={1000} expr={t < 3.66 ? 'neutral' : 'shock'} pimples={{at: 3.7, n: 10, gap: 0.12}} hands={[{t: 0, L: HAND.downL, R: HAND.downR}, {t: 3.66, L: HAND.cheekL, R: HAND.cheekR}]} />
      </G>
      <Pop3 at={2.14} x={760} y={170}>
        <BigNum text="5" size={170} rot={8} />
      </Pop3>
      <Pop3 at={2.76} x={60} y={190}>
        <Pill text="Sebab jerawat" color="red" size={46} />
      </Pop3>
      <Pop3 at={4.96} x={300} y={1180}>
        <Pill text="Senang naik!" color="red" size={54} />
      </Pop3>
    </Scene4>
  );
};

// "nombor lima tu mesti korang selalu buat"
const S2 = () => (
  <Scene4 {...sc('a2')} cam="in" amt={0.8} punch={[8.5]}>
    <Grad a="#4A5A8A" b="#1F2033" />
    <div style={{position: 'absolute', left: 160, top: 180}}>
      <FiveCards t0={6.6} hl={8.5} />
    </div>
    <Pop3 at={9.82} x={300} y={1090}>
      <Pill text="Selalu buat!" color="red" size={56} />
    </Pop3>
  </Scene4>
);

const S3 = () => (
  <Scene4 {...sc('a3')} cam="in" amt={0.8} punch={[12.94]}>
    <ReasonTitle n={1} text="Minyak berlebihan" color={ORANGE} at={11.2} />
  </Scene4>
);

// oily-face girl + magnifier: sebum + dead skin → clogged pore
const S4 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('a4')} cam="in" amt={0.8} punch={[16.96, 19.42, 22.18]}>
      <SkinBg a="#FFF1E4" b="#F2B99A" />
      <G x={-230} y={160}>
        <Girl w={1000} expr={t < 22.18 ? 'sad' : 'shock'} oily={Math.min(1, (t - 14.8) / 1.2)} hands={[{t: 0, L: HAND.downL, R: HAND.cheekR}]} />
      </G>
      <Pop3 at={15.38} x={560} y={170}>
        <Magnifier size={480}>
          <Pore sebumAt={16.4} cellsAt={19.42} clogAt={22.18} />
        </Magnifier>
      </Pop3>
      <Pop3 at={16.96} x={600} y={720}>
        <Pill text="Sebum" color="navy" size={46} />
      </Pop3>
      <Pop3 at={19.42} x={600} y={840}>
        <Pill text="Sel kulit mati" color="navy" size={40} />
      </Pop3>
      <Pop3 at={22.18} x={600} y={960}>
        <Pill text="Tersumbat!" color="red" size={48} />
      </Pop3>
    </Scene4>
  );
};

// "dari situlah jerawat boleh mula muncul" — oily close-up, pimples pop
const S5 = () => (
  <Scene4 {...sc('a5')} cam="in" amt={1.2} punch={[24.56]}>
    <SkinBg />
    <G x={-360} y={-60}>
      <Girl w={1800} expr="shock" oily={1} pimples={{at: 24.56, n: 8, gap: 0.1}} />
    </G>
    <Pop3 at={24.56} x={190} y={1150}>
      <Pill text="Jerawat muncul!" color="red" size={58} />
    </Pop3>
  </Scene4>
);

const S6 = () => (
  <Scene4 {...sc('a6')} cam="in" amt={0.8}>
    <ReasonTitle n={2} text="Malas cuci muka" color={BLUE} at={25.9} />
  </Scene4>
);

// shower but skipping the face
const S7 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('a7')} cam="in" amt={1} punch={[28.86]}>
      <Shower />
      <G x={260} y={220}>
        <Girl w={560} outfit="towel" expr={t < 28.86 ? 'happy' : 'grin'} hands={[{t: 27.5, L: HAND.downL, R: HAND.downR}, {t: 27.9, L: [150, 380], R: [250, 380]}, {t: 28.6, L: HAND.hipL, R: HAND.waveR}]} />
      </G>
      <Pop3 at={28.58} x={740} y={300}>
        <NoWash size={260} />
      </Pop3>
      <Pop3 at={28.86} x={70} y={190}>
        <Pill text="Tak cuci muka" color="red" size={50} />
      </Pop3>
    </Scene4>
  );
};

// day out at the mall: dust, sweat, oil, sunscreen hit the face
const S8 = () => {
  const t = useSec();
  const walk = Math.min(1, (t - 31.12) / 2.6);
  return (
    <Scene4 {...sc('a8')} cam="none">
      <Mall />
      <G x={-300 + walk * 340} y={150 - Math.abs(Math.sin(t * 7)) * (walk < 1 ? 14 : 0)}>
        <Girl w={760} outfit="dress" bag expr={t < 34.14 ? 'happy' : 'sad'} oily={t > 35.62 ? 0.8 : 0} hands={[{t: 0, L: HAND.bagL, R: HAND.downR}, {t: 36.58, L: HAND.bagL, R: HAND.cheekR}]} />
      </G>
      <AbsoluteFill>
        <Hits x={-300 + walk * 340 + 380} y={280} r={130} items={[{at: 34.14, kind: 'dust'}, {at: 34.94, kind: 'sweat'}, {at: 35.62, kind: 'oil'}, {at: 36.58, kind: 'cream'}]} />
      </AbsoluteFill>
      <Pop3 at={32.54} x={60} y={150}>
        <Pill text="Seharian di luar" size={46} />
      </Pop3>
      {[
        ['Habuk', 34.14, 720, 560],
        ['Peluh', 34.94, 720, 680],
        ['Minyak', 35.62, 720, 800],
        ['Sunscreen', 36.58, 720, 920],
      ].map(([lb, at, x, y]) => (
        <Pop3 key={lb as string} at={at as number} x={x as number} y={y as number}>
          <Pill text={lb as string} color="navy" size={44} />
        </Pop3>
      ))}
    </Scene4>
  );
};

// not cleansed → residue clogs the pore
const S9 = () => (
  <Scene4 {...sc('a9')} cam="in" amt={0.8} punch={[39.86, 42.18]}>
    <Room kind="bedroom" />
    <G x={-230} y={160}>
      <Girl w={1000} outfit="dress" expr="sleepy" oily={0.7} pimples={{at: 42.18, n: 5, gap: 0.1}} />
    </G>
    <Pop3 at={38.0} x={560} y={170}>
      <Magnifier size={480}>
        <Pore residueAt={39.6} clogAt={42.18} />
      </Magnifier>
    </Pop3>
    <Pop3 at={37.98} x={60} y={170}>
      <Pill text="Tak dibersihkan" color="navy" size={40} />
    </Pop3>
    <Pop3 at={39.86} x={620} y={760}>
      <Pill text="Sisa-sisa" color="navy" size={46} />
    </Pop3>
    <Pop3 at={42.18} x={620} y={880}>
      <Pill text="Tersumbat!" color="red" size={46} />
    </Pop3>
  </Scene4>
);

const S10 = () => (
  <Scene4 {...sc('a10')} cam="in" amt={0.8} punch={[44.8]}>
    <ReasonTitle n={3} text="Perubahan hormon" color={PURPLE} at={43.0} />
  </Scene4>
);

// period cramps
const S11 = () => (
  <Scene4 {...sc('a11')} cam="in" amt={1} punch={[47.52]}>
    <Room kind="bedroomDay" />
    <G x={40} y={160}>
      <Girl w={1000} outfit="pajama" expr="pain" hands={[{t: 0, L: HAND.bellyL, R: HAND.bellyR}]} />
    </G>
    <Pop3 at={46.3} x={330} y={980}>
      <HotBottle size={240} />
    </Pop3>
    <Pop3 at={47.52} x={760} y={170}>
      <HormoneCue kind="haid" size={260} />
    </Pop3>
    <Pop3 at={47.52} x={60} y={190}>
      <Pill text="Nak datang haid" color="red" size={44} />
    </Pop3>
  </Scene4>
);

// child → adult (akil baligh), hormone wave
const S12 = () => {
  const t = useSec();
  const age = Math.min(1, Math.max(0, (t - 48.5) / 1.8));
  return (
    <Scene4 {...sc('a12')} cam="in" amt={0.8} punch={[48.4, 50.62]}>
      <Grad a="#F4ECFF" b="#B49AE8" />
      <Floaters kind="sparkle" x={540} y={700} n={6} />
      <G x={260} y={190}>
        <Girl w={560} outfit={age < 0.55 ? 'school' : 'casual'} age={age} expr={age < 1 ? 'happy' : 'shock'} pimples={{at: 51.0, n: 6, gap: 0.1}} />
      </G>
      <Pop3 at={48.4} x={60} y={170}>
        <Pill text="Akil baligh" color="navy" size={50} />
      </Pop3>
      <Pop3 at={50.62} x={760} y={300}>
        <HormoneCue kind="hormon" size={260} />
      </Pop3>
    </Scene4>
  );
};

// oil production rises → pimples
const S13 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('a13')} cam="in" amt={1} punch={[53.68, 55.32]}>
      <SkinBg />
      <G x={140} y={120}>
        <Girl w={1000} expr={t < 55.32 ? 'sad' : 'shock'} oily={Math.min(1, Math.max(0, (t - 52.8) / 1.5))} pimples={{at: 55.32, n: 10, gap: 0.1}} hands={[{t: 0, L: HAND.downL, R: HAND.downR}, {t: 55.32, L: HAND.cheekL, R: HAND.cheekR}]} />
      </G>
      <div style={{position: 'absolute', left: 30, top: 300}}>
        <OilMeter t0={52.6} t1={54.6} size={260} />
      </div>
      <Pop3 at={53.68} x={50} y={170}>
        <Pill text="Minyak meningkat" color="red" size={42} />
      </Pop3>
    </Scene4>
  );
};

const S14 = () => (
  <Scene4 {...sc('a14')} cam="in" amt={0.8} punch={[58.72]}>
    <ReasonTitle n={4} text="Suka pegang muka" color={PINK} at={57.3} />
  </Scene4>
);

// eating, thinking → hand to chin
const S15 = () => {
  const t = useSec();
  const eating = t < 61.2;
  const rk: HandKey[] = eating
    ? [{t: 0, R: swap(t, 0, 1) === 0 ? HAND.tableR : HAND.mouthR}]
    : [
        {t: 61.2, R: HAND.tableR},
        {t: 63.4, R: HAND.tableR},
        {t: 63.64, R: HAND.chinR},
      ];
  return (
    <Scene4 {...sc('a15')} cam="in" amt={1} punch={[63.94]}>
      <Room kind="kitchen" />
      <G x={40} y={130}>
        <Girl w={1000} expr={eating ? 'happy' : 'think'} holdR={t < 63.5 ? 'spoon' : 'none'} hands={[{t: 0, L: [150, 440]}, ...rk]} />
      </G>
      <div style={{position: 'absolute', left: 0, top: 1100}}>
        <DiningTable />
      </div>
      <Pop3 at={61.44} x={790} y={170}>
        <QMark size={180} />
      </Pop3>
      <Pop3 at={62.9} x={60} y={170}>
        <Pill text="Automatik..." color="navy" size={46} />
      </Pop3>
      <Pop3 at={63.94} x={560} y={1000}>
        <Pill text="Pegang dagu" color="red" size={48} />
      </Pop3>
    </Scene4>
  );
};

// living room: scrolling phone, touching cheek, hands that touched everything
const S16 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('a16')} cam="in" amt={0.8} punch={[66.26, 69.54]}>
      <LivingRoom />
      <G x={300} y={150}>
        <Girl w={760} outfit="casual" expr={t < 67.3 ? 'down' : 'neutral'} holdR="phone" look={0} hands={[{t: 0, L: HAND.downL, R: HAND.phoneR}, {t: 65.92, L: HAND.cheekL, R: HAND.phoneR}]} />
      </G>
      <Pop3 at={64.9} x={60} y={170}>
        <Pill text="Scroll telefon" color="navy" size={46} />
      </Pop3>
      <Pop3 at={66.26} x={60} y={290}>
        <Pill text="Sentuh pipi" color="red" size={50} />
      </Pop3>
      <Pop3 at={67.6} x={-40} y={600}>
        <div style={{transform: 'scale(0.62)', transformOrigin: '0 0', background: 'rgba(255,255,255,0.92)', borderRadius: '50%', border: `10px solid ${INK}`}}>
          <GermHand t0={67.9} />
        </div>
      </Pop3>
      <Pop3 at={69.54} x={230} y={1180}>
        <Pill text="Macam-macam benda!" color="red" size={46} />
      </Pop3>
    </Scene4>
  );
};

const S17 = () => (
  <Scene4 {...sc('a17')} cam="in" amt={0.8} punch={[72.74]}>
    <ReasonTitle n={5} text="Stres & kurang tidur" color={INDIGO} at={71.9} />
  </Scene4>
);

// 3 AM in bed on the phone
const S18 = () => {
  const f = useCurrentFrame();
  return (
    <Scene4 {...sc('a18')} cam="in" amt={1.2} punch={[73.64, 74.84, 76.76]}>
      <Room kind="bedroom" />
      <AbsoluteFill style={{background: 'rgba(10,12,40,0.55)'}} />
      <G x={40} y={200}>
        <Girl w={1000} outfit="pajama" expr="sleepy" holdR="phone" hands={[{t: 0, L: [160, 420], R: HAND.phoneR}]} />
      </G>
      <AbsoluteFill style={{background: `radial-gradient(circle at 560px 640px, rgba(120,200,255,${0.32 + Math.sin(f * 0.3) * 0.04}) 0%, rgba(120,200,255,0) 40%)`}} />
      <svg width="1080" height="700" viewBox="0 0 1080 700" style={{position: 'absolute', left: 0, top: 1000}}>
        <path d="M0 80 Q540 20 1080 80 L1080 700 L0 700 Z" fill="#7C9CE0" stroke={INK} strokeWidth={6} />
        {Array.from({length: 6}, (_, i) => (
          <path key={i} d={`M${i * 200} 140 Q${i * 200 + 100} 110 ${i * 200 + 200} 140`} fill="none" stroke="#6A88CC" strokeWidth={8} />
        ))}
      </svg>
      <Pop3 at={73.7} x={560} y={150}>
        <NightClock />
      </Pop3>
      <Pop3 at={73.64} x={60} y={170}>
        <Pill text="Stres" color="red" size={46} />
      </Pop3>
      <Pop3 at={74.38} x={60} y={290}>
        <Pill text="Kurang tidur" color="navy" size={46} />
      </Pop3>
      <Pop3 at={76.76} x={60} y={1150}>
        <Pill text="Tekanan" color="red" size={48} />
      </Pop3>
      <Pop3 at={77.66} x={500} y={1150}>
        <Pill text="Hormon berubah" color="navy" size={42} />
      </Pop3>
    </Scene4>
  );
};

// inflamed pimples
const S19 = () => (
  <Scene4 {...sc('a19')} cam="in" amt={1.4} punch={[83.96]}>
    <SkinBg a="#FFD8D0" b="#D9776E" />
    <G x={-360} y={-60}>
      <Girl w={1800} outfit="pajama" expr="pain" pimples={{at: 81.5, n: 10, gap: 0.12}} swell={0} />
    </G>
    <Swell from={83.6} />
    <Pop3 at={83.96} x={170} y={1110}>
      <div style={{transform: 'scale(0.75)', transformOrigin: '0 0'}}>
        <Stamp text="MERADANG!" rot={-6} />
      </div>
    </Pop3>
  </Scene4>
);
// overlay used by S19: a reddening pulse once pimples inflame
const Swell: React.FC<{from: number}> = ({from}) => {
  const t = useSec();
  const f = useCurrentFrame();
  if (t < from) return null;
  const k = Math.min(1, (t - from) / 0.6);
  return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, rgba(255,60,60,0) 30%, rgba(255,40,40,${0.25 * k + Math.sin(f * 0.4) * 0.05}) 100%)`}} />;
};

// recap
const S20 = () => (
  <Scene4 {...sc('a20')} cam="in" amt={0.6} punch={[88.56, 91.24]}>
    <Grad a="#FFF6E0" b="#F2C98A" />
    <div style={{position: 'absolute', left: 130, top: 170}}>
      <Recap t0={86.3} />
    </div>
    <Pop3 at={91.24} x={250} y={1110}>
      <Pill text="Banyak faktor!" color="red" size={56} />
    </Pop3>
  </Scene4>
);

// pulls the product out of her handbag
const S21 = () => {
  const t = useSec();
  const out = t >= 99.04;
  return (
    <Scene4 {...sc('a21')} cam="in" amt={0.8} punch={[99.66, 101.98]}>
      <Mall />
      {out && <Rays color="rgba(255,255,255,0.4)" />}
      <G x={40} y={160}>
        <Girl w={1000} outfit="dress" bag expr={out ? 'happy' : 'think'} holdR={t >= 99.3 ? 'product' : 'none'} hands={[{t: 0, L: [150, 470], R: HAND.downR}, {t: 98.7, L: [150, 470], R: [170, 470]}, {t: 99.3, L: [150, 470], R: HAND.upR}]} />
      </G>
      {out && <Floaters kind="sparkle" x={760} y={500} n={7} />}
      <SpeedBurst at={99.3} />
      <Pop3 at={96.56} x={60} y={170}>
        <Pill text="Cari produk jerawat?" color="navy" size={42} />
      </Pop3>
      <Pop3 at={99.66} x={200} y={1100}>
        <Pill text="Y.O.U Acne Plus" size={54} />
      </Pop3>
      <Pop3 at={101.04} x={600} y={1000}>
        <Pill text="Spot Care Pro" color="navy" size={38} />
      </Pop3>
    </Scene4>
  );
};

// close-up face + ingredients popping at the side
const S22 = () => (
  <Scene4 {...sc('a22')} cam="in" amt={0.6} punch={[104.12, 106.04, 107.5]}>
    <SkinBg a="#FFFFFF" b="#BFE6C8" />
    <G x={-560} y={-40}>
      <Girl w={1500} outfit="dress" expr="happy" holdR="product" pimples={{at: 0, n: 6}} hands={[{t: 0, L: HAND.downL, R: HAND.cheekR}]} />
    </G>
    <Pop3 at={104.12} x={500} y={200}>
      <ICard icon={<Ico kind="pct" />} title="Niacinamide" sub="4%" color={BLUE} w={540} />
    </Pop3>
    <Pop3 at={106.04} x={500} y={480}>
      <ICard icon={<Ico kind="leaf" />} title="Centella" sub="extract" color={GREEN} w={540} />
    </Pop3>
    <Pop3 at={107.5} x={500} y={760}>
      <ICard icon={<Ico kind="flask" />} title="AcneXtract" sub="Advanced Formula" color={ORANGE} w={540} />
    </Pop3>
  </Scene4>
);

// benefits: fights acne (pimples clear), less oil, calmer skin
const S23 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('a23')} cam="in" amt={0.6} punch={[111.88, 113.68, 115.56]}>
      <SkinBg a="#F2FFF4" b="#9ED6AC" />
      <G x={-560} y={-40}>
        <Girl w={1500} outfit="dress" expr={t < 115.56 ? 'neutral' : 'happy'} oily={t < 113.68 ? 0.8 : Math.max(0, 0.8 - (t - 113.68))} pimples={{at: 0, n: 6}} clearAt={111.9} bounce={t > 115.56 ? 0.4 : 0} />
      </G>
      {t > 115.56 && <Floaters kind="sparkle" x={250} y={500} n={6} />}
      <Pop3 at={111.88} x={500} y={200}>
        <ICard icon={<Ico kind="shield" />} title="Lawan jerawat" color={RED} w={540} />
      </Pop3>
      <Pop3 at={113.68} x={500} y={480}>
        <ICard icon={<Ico kind="drop" />} title="Kurang minyak" color={ORANGE} w={540} />
      </Pop3>
      <Pop3 at={115.56} x={500} y={760}>
        <ICard icon={<Ico kind="leaf" />} title="Tenangkan kulit" color={GREEN} w={540} />
      </Pop3>
    </Scene4>
  );
};

// 6 anti-acne actions
const S24 = () => (
  <Scene4 {...sc('a24')} cam="out" amt={0.8} punch={[118.96]}>
    <Grad a="#E6FFF0" b="#2E8A55" />
    <Rays color="rgba(255,255,255,0.18)" />
    <div style={{position: 'absolute', left: 40, top: 180}}>
      <SixActions t0={118.96} />
    </div>
  </Scene4>
);

const S25 = () => (
  <Scene4 {...sc('a25')} cam="in" amt={1} punch={[122.14]}>
    <SkinBg a="#F2FFF4" b="#A8DDB6" />
    <div style={{position: 'absolute', left: 40, top: 330}}>
      <Pore sebumAt={100} cellsAt={100} clogAt={100} clearAt={122.3} />
    </div>
    <Pop3 at={122.14} x={230} y={1100}>
      <Pill text="Bersihkan pori" size={52} />
    </Pop3>
  </Scene4>
);

const S26 = () => (
  <Scene4 {...sc('a26')} cam="in" amt={1}>
    <SkinBg a="#F2FFF4" b="#A8DDB6" />
    <div style={{position: 'absolute', left: 90, top: 300}}>
      <Barrier t0={124.62} />
    </div>
    <Pop3 at={124.7} x={270} y={1060}>
      <Pill text="Skin barrier" size={54} />
    </Pop3>
  </Scene4>
);

// face full of acne, shocked
const S27 = () => (
  <Scene4 {...sc('a27')} cam="in" amt={1.4} punch={[126.54, 127.94]}>
    <SkinBg a="#FFD8D0" b="#D9776E" />
    <G x={-360} y={-60}>
      <Girl w={1800} expr="shock" pimples={{at: 127.4, n: 12, gap: 0.08}} hands={[{t: 0, L: HAND.downL, R: HAND.downR}, {t: 127.94, L: HAND.cheekL, R: HAND.cheekR}]} />
    </G>
    <Pop3 at={126.54} x={180} y={1040}>
      <div style={{transform: 'scale(0.62)', transformOrigin: '0 0'}}>
        <Stamp text="JANGAN TUNGGU!" rot={-5} />
      </div>
    </Pop3>
  </Scene4>
);

// consistent routine, applying the serum
const S28 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('a28')} cam="in" amt={0.8} punch={[131.88, 134.94]}>
      <Room kind="bath" />
      <G x={40} y={300}>
        <Girl w={1000} outfit="casual" expr="happy" holdR="product" clearAt={0} pimples={{at: 0, n: 0}} hands={[{t: 0, L: HAND.downL, R: HAND.upR}, {t: 133.18, L: HAND.downL, R: HAND.cheekR}, {t: 134.6, L: HAND.downL, R: HAND.upR}]} bounce={t > 134.94 ? 0.3 : 0} />
      </G>
      <div style={{position: 'absolute', left: 110, top: 150}}>
        <RoutineWeek t0={131.6} />
      </div>
      <Pop3 at={131.88} x={60} y={420}>
        <Pill text="Konsisten" size={44} />
      </Pop3>
      <Pop3 at={134.94} x={640} y={1100}>
        <Pill text="Sesuai kulit" size={44} />
      </Pop3>
    </Scene4>
  );
};

// CTA
const S29 = () => (
  <Scene4 {...sc('a29')} cam="in" amt={0.5} punch={[141.34]}>
    <Room kind="store" />
    <Rays color="rgba(255,210,80,0.25)" />
    <G x={-70} y={230}>
      <Girl w={560} outfit="dress" expr="happy" talk hands={[{t: 0, L: HAND.downL, R: HAND.waveR}, {t: 141.2, L: HAND.downL, R: [330, 420]}]} />
    </G>
    <div style={{position: 'absolute', left: 600, top: 240}}>
      <ProductTilt h={720} from={137.4} />
    </div>
    <Pop3 at={138.28} x={260} y={150}>
      <Pill text="Y.O.U Acne Plus" size={50} />
    </Pop3>
    <Pop3 at={141.34} x={640} y={700}>
      <BeliBag size={340} />
    </Pop3>
    <Pop3 at={142.48} x={740} y={1080}>
      <DownArrow />
    </Pop3>
  </Scene4>
);

/* ---------- SFX (user's uploaded sfx for accents; tick/type kept) ---------- */
const SFX: [string, number, number?][] = [
  ['acne/sfx', 2.14, 0.7],
  ['acne/sfx', 3.7, 0.7],
  ['acne/sfx', 8.5, 0.7],
  ['acne/sfx', 16.96, 0.6],
  ['acne/sfx', 19.42, 0.6],
  ['acne/sfx', 22.18, 0.8],
  ['acne/sfx', 24.56, 0.8],
  ['acne/sfx', 28.86, 0.7],
  ['acne/sfx', 34.14, 0.6],
  ['acne/sfx', 34.94, 0.6],
  ['acne/sfx', 35.62, 0.6],
  ['acne/sfx', 36.58, 0.6],
  ['acne/sfx', 42.18, 0.7],
  ['acne/sfx', 47.52, 0.6],
  ['acne/sfx', 48.4, 0.6],
  ['acne/sfx', 50.62, 0.6],
  ['acne/sfx', 55.32, 0.7],
  ['acne/sfx', 63.94, 0.7],
  ['acne/sfx', 66.26, 0.7],
  ['acne/sfx', 69.54, 0.7],
  ['acne/sfx', 73.7, 0.6],
  ['acne/sfx', 83.96, 0.8],
  ['acne/sfx', 91.24, 0.6],
  ['acne/sfx', 99.3, 0.8],
  ['acne/sfx', 104.12, 0.6],
  ['acne/sfx', 106.04, 0.6],
  ['acne/sfx', 107.5, 0.6],
  ['acne/sfx', 111.88, 0.6],
  ['acne/sfx', 113.68, 0.6],
  ['acne/sfx', 115.56, 0.6],
  ['acne/sfx', 118.96, 0.7],
  ['acne/sfx', 124.7, 0.6],
  ['acne/sfx', 126.54, 0.8],
  ['acne/sfx', 131.88, 0.6],
  ['acne/sfx', 134.94, 0.6],
  ['acne/sfx', 141.34, 0.9],
];

export const AcneVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const trans = Object.values(SC)
    .filter((s) => s.from > 0 && s.enter && s.enter !== 'cut' && s.enter !== 'iris')
    .map((s) => s.from);
  const scenes = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26, S27, S28, S29];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {scenes.map((C, i) => (
        <C key={i} />
      ))}
      <Caption3 words={words} good={GOOD} bad={BAD} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('acne/voice.mp3')} />
      {trans.map((s, i) => (
        <Sequence key={`w${i}`} from={Math.max(0, Math.round(s * 30) - 1)} durationInFrames={15}>
          <Audio src={staticFile('acne/sfx.mp3')} volume={0.45} />
        </Sequence>
      ))}
      {SFX.map(([f, s, v], i) => (
        <Sequence key={`s${i}`} from={Math.round(s * 30)} durationInFrames={20}>
          <Audio src={staticFile(`${f}.mp3`)} volume={v ?? 0.6} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
