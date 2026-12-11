// Magnesium4 — Style 3 (oyster_crabb): "bayangkan tidur tenang" NHF Magnesium Bisglycinate.
// Every scene has a camera move + entry transition (src/s3/cam.tsx), animated b-roll cutaways
// (src/s3/broll.tsx), a real 3D bottle (src/s3/Bottle3D.tsx) and synced SFX.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {A, LivingRoom, Pose, Stamp, XRayGut} from './Magnesium3';
import {GymFull, OfficeFull, XRayRoom} from './Magnesium2';
import {Doktor} from './s3/Cast';
import {BeliBag, DownArrow, Icon, MgMeter, PromoSign, QMark} from './s3/art-mg';
import {Badge, Caption3, F_SANS, GREEN, Handle3, INK, NAVY, Pill, Pop3, RED, Room, W3, useSec} from './s3/ui3';
import {Enter, Eyelids, Rewind, Scene4, SpeedBurst, Vignette} from './s3/cam';
import {
  Battery,
  BedClock,
  BenefitIcon,
  CapsulePour,
  CeilingPOV,
  Crowd,
  DriveToWork,
  Floaters,
  HouseDusk,
  Molecule,
  MgTile,
  Muscle,
  NightCity,
  NutrientOrbit,
  Panel,
  Park,
  PhoneAlarm,
  SearchBar,
  Shower,
  Sunrise,
  ThoughtBubbles,
  WallClock,
  WarnIcon,
  WarnPings,
  WeekendCal,
} from './s3/broll';
import {Bottle3D} from './s3/Bottle3D';
import captions from './captions-magnesium4.json';

export const MAGNESIUM4_S = 169.6;
const words = captions as W3[];

const GOOD = new Set(['tenang', 'segar', 'bersedia', 'bersemangat', 'tenaga', 'keluarga', 'suka', 'magnesium', 'nutrien', 'otot', 'saraf', 'normal', 'nhf', 'bisglycinate', '500mg+', 'albion', 'baik', 'mesra', 'relaksasi', 'tidur', 'vegetarian', '60', 'sehari', 'sihat', 'cukup', 'promo', 'kuning', 'selesa', 'mencukupi', 'kualiti']);
const BAD = new Set(['berjam-jam', 'siling', 'penat', 'serabut', 'masalah', 'mengantuk', 'campak', 'keletihan', 'terbeban', 'tegang', 'kekejangan', 'terkebil-kebil', 'terlupa', 'stres', 'pinggang', 'jantung', 'ubat', 'tanda-tanda', 'rehat', 'sibuk', 'berhenti']);

/* ---------- helpers ---------- */

const ASP = {panik2: 1524 / 976, dumbbell: 1524 / 1022, salad: 1524 / 819, peluk: 1410 / 908};

type Anim = 'breathe' | 'tremble' | 'pump' | 'sway' | 'toss' | 'jump' | 'none';
/** a 3D render (cutout PNG) with simple life: breathing, trembling, pumping, swaying */
const Fig: React.FC<{file: string; asp: number; x: number; y: number; w: number; anim?: Anim; dir?: string; rot?: number; filter?: string}> = ({file, asp, x, y, w, anim = 'breathe', dir = 'magnesium4', rot = 0, filter}) => {
  const f = useCurrentFrame();
  let tf = '';
  let origin = '50% 100%';
  if (anim === 'breathe') tf = `scale(${1 + Math.sin(f * 0.12) * 0.01}, ${1 + Math.sin(f * 0.12) * 0.018})`;
  if (anim === 'tremble') tf = `translate(${Math.sin(f * 1.7) * 4}px, ${Math.cos(f * 2.3) * 2}px) scaleY(${1 + Math.sin(f * 0.4) * 0.015})`;
  if (anim === 'pump') {
    const k = Math.abs(Math.sin(f * 0.22));
    tf = `translateY(${-k * 22}px) scale(${1 + k * 0.02}, ${1 - k * 0.02})`;
  }
  if (anim === 'sway') tf = `rotate(${Math.sin(f * 0.1) * 2}deg)`;
  if (anim === 'toss') {
    tf = `rotate(${Math.sin(f * 0.09) * 2.5}deg) scale(${1 + Math.sin(f * 0.12) * 0.012})`;
    origin = '50% 50%';
  }
  if (anim === 'jump') {
    const k = Math.sin(((f % 18) / 18) * Math.PI);
    tf = `translateY(${-k * 90}px)`;
  }
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: w * asp, transform: `rotate(${rot}deg)`, transformOrigin: '50% 50%'}}>
      <div style={{width: '100%', height: '100%', transform: tf, transformOrigin: origin}}>
        <Img src={staticFile(`${dir}/${file}.png`)} style={{width: w, height: w * asp, filter: filter ?? 'drop-shadow(0 18px 18px rgba(0,0,0,0.25))'}} />
      </div>
    </div>
  );
};

const WoodFloor: React.FC<{night?: boolean}> = ({night}) => (
  <>
    <AbsoluteFill style={{background: 'repeating-linear-gradient(90deg, #A8744A 0 150px, #9A6A42 150px 300px)'}} />
    {night && <AbsoluteFill style={{background: 'rgba(20,24,70,0.45)'}} />}
  </>
);

const Grad: React.FC<{a: string; b: string}> = ({a, b}) => <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, ${a} 0%, ${b} 100%)`}} />;

const Rays: React.FC<{color?: string}> = ({color = 'rgba(255,255,255,0.35)'}) => {
  const f = useCurrentFrame();
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
      <g transform={`translate(540 820) rotate(${f * 0.4})`}>
        {Array.from({length: 18}, (_, i) => (
          <path key={i} transform={`rotate(${i * 20})`} d="M0 0 L60 -1400 L-60 -1400 Z" fill={color} />
        ))}
      </g>
    </svg>
  );
};

/** capsule (big, rotating) */
const BigCapsule: React.FC<{size?: number}> = ({size = 520}) => {
  const f = useCurrentFrame();
  return (
    <svg width={size} height={size * 0.5} viewBox="0 0 200 100" style={{transform: `rotate(${-20 + Math.sin(f * 0.08) * 8}deg)`, overflow: 'visible', filter: 'drop-shadow(0 20px 20px rgba(0,0,0,0.25))'}}>
      <rect x="6" y="18" width="188" height="64" rx="32" fill="#F4F0E6" stroke={INK} strokeWidth={5} />
      <path d="M100 18 L162 18 A32 32 0 0 1 162 82 L100 82 Z" fill="#B8E6C2" stroke={INK} strokeWidth={5} />
      <ellipse cx="60" cy="34" rx="30" ry="6" fill="#fff" opacity={0.8} />
    </svg>
  );
};

/** pink blanket that can be pulled up / thrown off over the top-down bed */
const Blanket: React.FC<{pull: number; off: number}> = ({pull, off}) => {
  const t = useSec();
  const pu = Math.min(1, Math.max(0, (t - pull) / 0.4));
  const of = Math.min(1, Math.max(0, (t - off) / 0.45));
  if (t < pull) return null;
  return (
    <div style={{position: 'absolute', left: 170, top: 1500 - pu * 620, width: 740, height: 900, transform: `translate(${of * 900}px, ${-of * 300}px) rotate(${of * 40}deg)`, opacity: 1 - of * 0.2}}>
      <svg width="740" height="900" viewBox="0 0 740 900">
        <path d="M20 40 Q200 0 370 30 Q560 0 720 40 L720 880 L20 880 Z" fill="#F08FB0" stroke={INK} strokeWidth={6} />
        {Array.from({length: 7}, (_, i) => (
          <path key={i} d={`M40 ${120 + i * 110} Q200 ${80 + i * 110} 370 ${120 + i * 110} T700 ${120 + i * 110}`} fill="none" stroke="#D96E94" strokeWidth={8} />
        ))}
      </svg>
    </div>
  );
};

/** label card used for benefits */
const Card: React.FC<{text: string; children: React.ReactNode; color?: string}> = ({text, children, color = GREEN}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 22, background: '#fff', border: `6px solid ${INK}`, borderRadius: 30, padding: '14px 30px 14px 14px', boxShadow: '0 10px 0 rgba(0,0,0,0.18)'}}>
    {children}
    <div style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 46, color}}>{text}</div>
  </div>
);

const BigNum: React.FC<{text: string; color?: string; rot?: number; size?: number}> = ({text, color = GREEN, rot = -6, size = 130}) => (
  <div style={{background: '#fff', border: `9px solid ${color}`, color, fontFamily: F_SANS, fontWeight: 900, fontSize: size, padding: '0 34px', borderRadius: 26, transform: `rotate(${rot}deg)`, boxShadow: '0 12px 0 rgba(0,0,0,0.18)'}}>{text}</div>
);

/* ---------- scene list (times = seconds on the voiceover) ---------- */
type S = {from: number; to: number; enter?: Enter};
const SC: Record<string, S> = {
  b1: {from: 0, to: 1.98, enter: 'iris'},
  b2: {from: 1.98, to: 5.7, enter: 'zoom'},
  b3: {from: 5.7, to: 8.6, enter: 'whip'},
  b4: {from: 8.6, to: 9.8, enter: 'zoom'},
  b5: {from: 9.8, to: 14.82, enter: 'whipL'},
  b6: {from: 14.82, to: 17.48, enter: 'spin'},
  b7: {from: 17.48, to: 20.26, enter: 'zoom'},
  b8: {from: 20.26, to: 21.28, enter: 'whip'},
  b9: {from: 21.28, to: 22.06, enter: 'whip'},
  b10: {from: 22.06, to: 23.14, enter: 'whip'},
  b11: {from: 23.14, to: 25.48, enter: 'zoom'},
  b12: {from: 25.48, to: 30.06, enter: 'iris'},
  b13: {from: 30.06, to: 31.8, enter: 'flash'},
  b14: {from: 31.8, to: 37.82, enter: 'zoom'},
  b15: {from: 37.82, to: 41.22, enter: 'flash'},
  b16: {from: 41.22, to: 46.14, enter: 'slide'},
  b17: {from: 46.14, to: 49.22, enter: 'zoom'},
  b18: {from: 49.22, to: 51.42, enter: 'whip'},
  b19: {from: 51.42, to: 53.72, enter: 'whipL'},
  b20: {from: 53.72, to: 55.24, enter: 'zoom'},
  b21: {from: 55.24, to: 59.82, enter: 'whip'},
  b22: {from: 59.82, to: 64.02, enter: 'cut'},
  b23: {from: 64.02, to: 67.6, enter: 'zoom'},
  b24: {from: 67.6, to: 69.46, enter: 'whip'},
  b25: {from: 69.46, to: 72.2, enter: 'zoom'},
  b26: {from: 72.2, to: 75.4, enter: 'slide'},
  b27: {from: 75.4, to: 77.6, enter: 'zoom'},
  b28: {from: 77.6, to: 79.58, enter: 'whip'},
  b29: {from: 79.58, to: 82.46, enter: 'zoom'},
  b30: {from: 82.46, to: 88.3, enter: 'zoom'},
  b31: {from: 88.3, to: 90.96, enter: 'zoom'},
  b32: {from: 90.96, to: 96.4, enter: 'whip'},
  b33: {from: 96.4, to: 99.6, enter: 'flash'},
  b34: {from: 99.6, to: 103.16, enter: 'zoom'},
  b35: {from: 103.16, to: 108.02, enter: 'whip'},
  b36: {from: 108.02, to: 110.58, enter: 'zoom'},
  b37: {from: 110.58, to: 114.68, enter: 'flash'},
  b38: {from: 114.68, to: 118.22, enter: 'spin'},
  b39: {from: 118.22, to: 123.64, enter: 'zoom'},
  b40: {from: 123.64, to: 129.22, enter: 'whip'},
  b41: {from: 129.22, to: 132.36, enter: 'zoom'},
  b42: {from: 132.36, to: 136.36, enter: 'whipL'},
  b43: {from: 136.36, to: 138.64, enter: 'whip'},
  b44: {from: 138.64, to: 140.94, enter: 'whip'},
  b45: {from: 140.94, to: 146.1, enter: 'zoom'},
  b46: {from: 146.1, to: 151.22, enter: 'slide'},
  b47: {from: 151.22, to: 155.12, enter: 'zoom'},
  b48: {from: 155.12, to: 159.58, enter: 'whip'},
  b49: {from: 159.58, to: 163.72, enter: 'flash'},
  b50: {from: 163.72, to: MAGNESIUM4_S + 1, enter: 'zoom'},
};
const sc = (k: string) => ({from: SC[k].from, to: SC[k].to, enter: SC[k].enter});

/* ---------- scenes ---------- */

// "Cuba korang bayangkan" — night city push-in
const B1 = () => (
  <Scene4 {...sc('b1')} cam="in" amt={2.5} oy={0.5}>
    <NightCity />
    <Floaters kind="sparkle" x={420} y={1000} n={5} />
  </Scene4>
);

// "...setiap malam kita boleh tidur dengan tenang" — hugging top-down
const B2 = () => (
  <Scene4 {...sc('b2')} cam="in" amt={1.3} punch={[3.9]}>
    <WoodFloor night />
    <Fig file="peluk" asp={ASP.peluk} x={120} y={150} w={840} anim="toss" />
    <Floaters kind="z" x={360} y={420} n={5} />
    <Vignette k={0.55} />
    <Pop3 at={3.9} x={250} y={1120}>
      <Pill text="Tidur tenang ✓" size={52} />
    </Pop3>
  </Scene4>
);

// "terbaring atas katil berjam-jam" — awake in bed + spinning clock
const B3 = () => (
  <Scene4 {...sc('b3')} cam="in" punch={[7.52]}>
    <WoodFloor night />
    <Fig file="tidur" dir="magnesium3" asp={A.tidur} x={140} y={200} w={800} anim="toss" />
    <Pop3 at={7.4} x={640} y={150}>
      <WallClock speed={4} size={360} t0={7.4} />
    </Pop3>
    <Pop3 at={7.52} x={80} y={1120}>
      <Pill text="Berjam-jam..." color="red" size={52} />
    </Pop3>
    <Vignette />
  </Scene4>
);

// "pandang siling" — POV ceiling fan
const B4 = () => (
  <Scene4 {...sc('b4')} cam="in" amt={1.5}>
    <CeilingPOV />
    <Pop3 at={8.8} x={300} y={1180}>
      <Pill text="Pandang siling" color="navy" size={50} />
    </Pop3>
  </Scene4>
);

// "pusing kiri, pusing kanan, tarik selimut, buang selimut"
const B5 = () => {
  const t = useSec();
  const rot = t < 10.38 ? 0 : t < 11.52 ? -28 : t < 12.5 ? 28 : 0;
  const prev = t < 10.38 ? 0 : t < 11.52 ? 0 : t < 12.5 ? -28 : 28;
  const at = t < 10.38 ? 9.8 : t < 11.52 ? 10.38 : t < 12.5 ? 11.52 : 12.5;
  const k = Math.min(1, (t - at) / 0.25);
  const r = prev + (rot - prev) * (1 - Math.pow(1 - k, 3));
  return (
    <Scene4 {...sc('b5')} cam="none">
      <WoodFloor night />
      <Fig file="tidur" dir="magnesium3" asp={A.tidur} x={140} y={200} w={800} anim="tremble" rot={r} />
      <Blanket pull={12.64} off={13.6} />
      <Pop3 at={10.38} x={60} y={130}>
        <Pill text="↺ Pusing kiri" color="navy" />
      </Pop3>
      <Pop3 at={11.52} x={560} y={130}>
        <Pill text="Pusing kanan ↻" color="navy" />
      </Pop3>
      <Pop3 at={12.64} x={60} y={1150}>
        <Pill text="Tarik selimut" color="white" />
      </Pop3>
      <Pop3 at={13.6} x={560} y={1150}>
        <Pill text="Buang selimut" color="red" />
      </Pop3>
      <Vignette />
    </Scene4>
  );
};

// "semata-mata nak cari posisi yang selesa" — spinning to find a position
const B6 = () => {
  const t = useSec();
  const step = Math.floor((t - 14.82) / 0.45);
  const k = Math.min(1, ((t - 14.82) % 0.45) / 0.18);
  const r = (step + k) * 90;
  return (
    <Scene4 {...sc('b6')} cam="out">
      <WoodFloor night />
      <Fig file="tidur" dir="magnesium3" asp={A.tidur} x={190} y={330} w={700} anim="none" rot={r} />
      <Pop3 at={15.0} x={70} y={260}>
        <QMark />
      </Pop3>
      <Pop3 at={15.3} x={880} y={1000}>
        <QMark size={100} />
      </Pop3>
      <Pop3 at={15.84} x={220} y={1150}>
        <Pill text="Posisi selesa?" color="red" size={54} />
      </Pop3>
    </Scene4>
  );
};

// "lepas seharian penat bekerja" — office, clock racing
const B7 = () => (
  <Scene4 {...sc('b7')} cam="out" punch={[18.82]}>
    <OfficeFull />
    <Pose file="office" aspect={A.office} x={190} w={700} dy={60} />
    <Pop3 at={17.7} x={60} y={200}>
      <WallClock speed={6} size={240} t0={17.7} />
    </Pop3>
    <Pop3 at={18.82} x={560} y={240}>
      <Pill text="Penat bekerja" color="red" />
    </Pop3>
  </Scene4>
);

const B8 = () => (
  <Scene4 {...sc('b8')} cam="panL">
    <HouseDusk t0={20.26} />
    <Pop3 at={20.36} x={330} y={180}>
      <Pill text="Balik rumah" color="navy" />
    </Pop3>
  </Scene4>
);
const B9 = () => (
  <Scene4 {...sc('b9')} cam="panR">
    <Shower />
    <Pop3 at={21.36} x={380} y={180}>
      <Pill text="Mandi" color="navy" />
    </Pop3>
  </Scene4>
);
const B10 = () => (
  <Scene4 {...sc('b10')} cam="in" amt={1.5}>
    <Room kind="kitchen" />
    <Pose file="makan" aspect={A.makan} x={250} w={600} />
    <Pop3 at={22.1} x={330} y={180}>
      <Pill text="Makan malam" color="navy" />
    </Pop3>
  </Scene4>
);

// "masuk bilik, baring atas katil" — push into the bed
const B11 = () => (
  <Scene4 {...sc('b11')} cam="none">
    <Room kind="bedroom" />
    <Pop3 at={23.44} x={330} y={260}>
      <Pill text="Masuk bilik" color="navy" />
    </Pop3>
    <Pop3 at={24.34} x={560} y={700}>
      <Pill text="Baring ✓" />
    </Pop3>
  </Scene4>
);

// "comolot dengan wife... perlahan-lahan mata mula terpejam"
const B12 = () => (
  <Scene4 {...sc('b12')} cam="in" amt={1.6} oy={0.3}>
    <WoodFloor night />
    <Fig file="peluk" asp={ASP.peluk} x={120} y={150} w={840} anim="toss" />
    <Floaters kind="heart" x={560} y={520} n={6} />
    <Pop3 at={26.34} x={260} y={1150}>
      <Pill text="Comolot dengan wife ❤" color="white" size={44} />
    </Pop3>
    <Vignette k={0.6} />
    <Eyelids start={27.16} end={29.9} max={0.52} />
  </Scene4>
);

// "Fikiran pun rasa tenang"
const B13 = () => (
  <Scene4 {...sc('b13')} cam="in">
    <Grad a="#C9E7FF" b="#8A9BE0" />
    <Rays />
    <div style={{position: 'absolute', left: 240, top: 500}}>
      <BenefitIcon kind="relaks" size={600} />
    </div>
    <Floaters kind="sparkle" x={300} y={1100} n={7} />
    <Pop3 at={30.76} x={380} y={1170}>
      <Pill text="Tenang ✓" size={56} />
    </Pop3>
  </Scene4>
);

// "tak ada lagi fikir pasal kerja esok, masalah, kepala serabut" — worry bubbles pop
const B14 = () => (
  <Scene4 {...sc('b14')} cam="in" amt={0.8}>
    <WoodFloor night />
    <Fig file="peluk" asp={ASP.peluk} x={190} y={560} w={700} anim="toss" />
    <AbsoluteFill style={{background: 'rgba(10,12,40,0.25)'}} />
    <ThoughtBubbles
      items={[
        {at: 32.9, text: 'Kerja esok', x: 80, y: 220, pop: 33.9},
        {at: 34.0, text: 'Masalah', x: 560, y: 360, pop: 35.3},
        {at: 36.4, text: 'Serabut', x: 260, y: 160, pop: 37.3},
      ]}
    />
  </Scene4>
);

// "esok pagi bangun dengan perasaan yang lebih segar"
const B15 = () => (
  <Scene4 {...sc('b15')} cam="out">
    <Sunrise t0={37.82} />
    <Floaters kind="sparkle" x={420} y={1100} n={6} />
    <Pop3 at={40.38} x={380} y={1150}>
      <Pill text="Segar ✓" size={60} />
    </Pop3>
  </Scene4>
);

// "tak adalah setiap kali alarm berbunyi rasa nak campak telefon"
const B16 = () => (
  <Scene4 {...sc('b16')} cam="in" amt={0.6} punch={[42.18, 43.76]}>
    <Room kind="bedroomDay" />
    <AbsoluteFill style={{background: 'rgba(255,255,255,0.25)'}} />
    <PhoneAlarm t0={41.22} throwAt={43.76} />
    <Pop3 at={43.76} x={80} y={180}>
      <Pill text="Nak campak telefon!" color="red" />
    </Pop3>
    <Pop3 at={45.1} x={300} y={800}>
      <div style={{transform: 'scale(0.62)', transformOrigin: '0 0'}}>
        <Stamp text="TAK LAGI!" />
      </div>
    </Pop3>
  </Scene4>
);

// "badan rasa lebih bersedia nak mulakan hari baru" — energy battery fills
const B17 = () => (
  <Scene4 {...sc('b17')} cam="in">
    <GymFull />
    <Pose file="skipping" aspect={A.skipping} x={380} w={480} dy={0} />
    <div style={{position: 'absolute', left: 70, top: 380}}>
      <Battery t0={46.4} t1={48.4} from={0.15} to={1} w={220} />
    </div>
    <Pop3 at={48.2} x={540} y={200}>
      <Pill text="Hari baru ✓" />
    </Pop3>
  </Scene4>
);

const B18 = () => (
  <Scene4 {...sc('b18')} cam="panL">
    <DriveToWork />
    <Pop3 at={50.62} x={0} y={320}>
      <div style={{width: 1080, display: 'flex', justifyContent: 'center'}}>
        <Pill text="Kerja bersemangat!" size={40} />
      </div>
    </Pop3>
  </Scene4>
);

const B19 = () => (
  <Scene4 {...sc('b19')} cam="in" punch={[53.34]}>
    <LivingRoom />
    <div style={{position: 'absolute', left: 290, top: 470}}>
      <BenefitIcon kind="tenaga" size={500} />
    </div>
    <Floaters kind="heart" x={420} y={1000} n={6} />
    <Pop3 at={52.44} x={140} y={190}>
      <Pill text="Masa dengan keluarga ❤" color="white" />
    </Pop3>
    <Pop3 at={53.34} x={340} y={1060}>
      <Pill text="Ada tenaga ✓" />
    </Pop3>
  </Scene4>
);

const B20 = () => (
  <Scene4 {...sc('b20')} cam="in">
    <Park />
    <div style={{position: 'absolute', left: 160, top: 520}}>
      <WeekendCal t0={54.1} />
    </div>
    <Pop3 at={54.48} x={300} y={260}>
      <Pill text="Hujung minggu" color="navy" />
    </Pop3>
  </Scene4>
);

const B21 = () => (
  <Scene4 {...sc('b21')} cam="panR">
    <Park />
    <Fig file="dumbbell" asp={ASP.dumbbell} x={260} y={1240 - 560 * ASP.dumbbell + 40} w={560} anim="pump" />
    <Pop3 at={55.24} x={120} y={190}>
      <Pill text="Aktiviti kegemaran" />
    </Pop3>
    <Pop3 at={56.44} x={420} y={290}>
      <Pill text="Tanpa letih ✓" />
    </Pop3>
  </Scene4>
);

// "Tapi cuba korang fikir balik... dalam kehidupan sebenar" — record scratch, rewind to reality
const B22 = () => {
  const t = useSec();
  const gray = t >= 59.82;
  return (
    <Scene4 {...sc('b22')} cam="in" amt={1.2} punch={[59.82]}>
      <AbsoluteFill style={{filter: gray ? 'grayscale(1) contrast(1.1)' : undefined}}>
        <Park />
        <Fig file="dumbbell" asp={ASP.dumbbell} x={260} y={1240 - 560 * ASP.dumbbell + 40} w={560} anim="none" />
      </AbsoluteFill>
      <Rewind />
      <SpeedBurst at={59.82} dur={0.5} color="rgba(0,0,0,0.6)" />
      <Pop3 at={62.44} x={210} y={300}>
        <Pill text="Realiti sebenar..." color="navy" size={52} />
      </Pop3>
    </Scene4>
  );
};

// "berapa ramai yang betul-betul dapat nikmati semua ini?"
const B23 = () => (
  <Scene4 {...sc('b23')} cam="none">
    <Grad a="#3A4570" b="#1D2340" />
    <div style={{position: 'absolute', left: 60, top: 330}}>
      <Crowd t0={64.1} />
    </div>
    <Pop3 at={64.2} x={260} y={170}>
      <Pill text="Berapa ramai?" color="white" size={54} />
    </Pop3>
  </Scene4>
);

const B24 = () => (
  <Scene4 {...sc('b24')} cam="in" punch={[68.12]}>
    <OfficeFull />
    <Pose file="office" aspect={A.office} x={190} w={700} dy={60} />
    <Pop3 at={67.7} x={60} y={200}>
      <WallClock speed={8} size={240} t0={67.7} />
    </Pop3>
    <Pop3 at={68.12} x={560} y={240}>
      <Pill text="Siang: sibuk" color="red" />
    </Pop3>
  </Scene4>
);

// "malam pula otak tak berhenti berfikir" — gears over the head
const B25 = () => {
  const f = useCurrentFrame();
  return (
    <Scene4 {...sc('b25')} cam="in" amt={1.4} oy={0.3}>
      <WoodFloor night />
      <Fig file="tidur" dir="magnesium3" asp={A.tidur} x={140} y={360} w={800} anim="tremble" />
      <svg width="380" height="300" viewBox="0 0 380 300" style={{position: 'absolute', left: 640, top: 150}}>
        {[
          [120, 150, 90, 1],
          [270, 110, 60, -1.5],
        ].map(([cx, cy, r, dir], i) => (
          <g key={i} transform={`rotate(${f * 4 * dir} ${cx} ${cy})`}>
            {Array.from({length: 8}, (_, k) => (
              <rect key={k} x={cx - r * 0.18} y={cy - r - 18} width={r * 0.36} height={36} rx={6} fill={i ? '#FFC83D' : '#9AA6B2'} stroke={INK} strokeWidth={5} transform={`rotate(${k * 45} ${cx} ${cy})`} />
            ))}
            <circle cx={cx} cy={cy} r={r} fill={i ? '#FFC83D' : '#9AA6B2'} stroke={INK} strokeWidth={6} />
            <circle cx={cx} cy={cy} r={r * 0.35} fill="#2A2E4A" stroke={INK} strokeWidth={5} />
          </g>
        ))}
      </svg>
      <Pop3 at={70.62} x={170} y={1160}>
        <Pill text="Otak tak berhenti" color="red" size={52} />
      </Pop3>
      <Vignette k={0.6} />
    </Scene4>
  );
};

// "badan dah penat tapi mata masih terkebil-kebil" — 2:59 → 3:00
const B26 = () => (
  <Scene4 {...sc('b26')} cam="in" amt={1.2} punch={[74.3]}>
    <Grad a="#2A2E4A" b="#0E1020" />
    <div style={{position: 'absolute', left: 160, top: 560}}>
      <BedClock t0={72.2} flipAt={73.6} />
    </div>
    <Pop3 at={72.7} x={280} y={300}>
      <Pill text="Badan penat..." color="navy" size={50} />
    </Pop3>
    <Pop3 at={74.3} x={220} y={1100}>
      <Pill text="Mata terkebil-kebil" color="red" size={46} />
    </Pop3>
  </Scene4>
);

const B27 = () => (
  <Scene4 {...sc('b27')} cam="in" punch={[76.72]}>
    <Grad a="#FFE3E0" b="#F2A6A0" />
    <div style={{position: 'absolute', left: 90, top: 330}}>
      <Muscle kind="arm" />
    </div>
    <Pop3 at={76.42} x={300} y={200}>
      <Pill text="Otot tegang" color="red" size={56} />
    </Pop3>
  </Scene4>
);
const B28 = () => (
  <Scene4 {...sc('b28')} cam="in" punch={[78.32]}>
    <Grad a="#FFE3E0" b="#E98880" />
    <div style={{position: 'absolute', left: 90, top: 300}}>
      <Muscle kind="calf" />
    </div>
    <Pop3 at={78.32} x={200} y={200}>
      <Pill text="Kekejangan otot" color="red" size={54} />
    </Pop3>
  </Scene4>
);

// "bangun pagi masih rasa tak cukup rehat" — battery drains
const B29 = () => (
  <Scene4 {...sc('b29')} cam="in">
    <Room kind="bedroomDay" />
    <Pose file="panik" aspect={A.panik} x={300} w={480} />
    <div style={{position: 'absolute', left: 820, top: 320}}>
      <Battery t0={80} t1={82} from={0.6} to={0.08} w={180} />
    </div>
    <Pop3 at={81.76} x={100} y={190}>
      <Pill text="Tak cukup rehat" color="red" />
    </Pop3>
  </Scene4>
);

// "terlalu sibuk jaga kerja, jaga keluarga, fikirkan orang lain"
const B30 = () => (
  <Scene4 {...sc('b30')} cam="out" amt={0.6}>
    <Grad a="#FFF3D6" b="#F2D9A0" />
    <Pop3 at={82.6} x={160} y={150}>
      <Pill text="Terlalu sibuk jaga..." color="navy" size={50} />
    </Pop3>
    <Panel at={84.6} x={60} y={280} w={470} h={430} color="#EFE6D8" rot={-2}>
      <Img src={staticFile('magnesium3/office.png')} style={{width: 470, position: 'absolute', top: 0}} />
    </Panel>
    <Panel at={85.66} x={550} y={330} w={470} h={430} color="#F6E7F0" rot={2}>
      <Img src={staticFile('magnesium3/bini.png')} style={{width: 440, position: 'absolute', left: 10, top: 10}} />
    </Panel>
    <Panel at={86.66} x={300} y={760} w={480} h={460} color="#E4EEF8" rot={-1}>
      <Img src={staticFile('magnesium3/wallet.png')} style={{width: 300, position: 'absolute', left: 90, top: 10}} />
    </Panel>
    <Pop3 at={84.7} x={120} y={620}>
      <Pill text="Kerja" color="red" />
    </Pop3>
    <Pop3 at={85.9} x={640} y={680}>
      <Pill text="Keluarga" color="red" />
    </Pop3>
    <Pop3 at={86.9} x={360} y={1120}>
      <Pill text="Orang lain" color="red" />
    </Pop3>
  </Scene4>
);

// "sampai terlupa nak jaga keperluan badan sendiri"
const B31 = () => (
  <Scene4 {...sc('b31')} cam="in" amt={1.5} punch={[89.86]}>
    <Room kind="clinic" />
    <Fig file="panik2" asp={ASP.panik2} x={300} y={1240 - 480 * ASP.panik2 + 30} w={480} anim="tremble" />
    <Pop3 at={88.4} x={90} y={300}>
      <QMark />
    </Pop3>
    <Pop3 at={89.86} x={560} y={260}>
      <Pill text="Badan sendiri?" color="red" />
    </Pop3>
  </Scene4>
);

// "penting ambil tahu nutrien... salah satunya ialah magnesium"
const B32 = () => (
  <Scene4 {...sc('b32')} cam="in" amt={0.8}>
    <Grad a="#F4FAFF" b="#CFE3F2" />
    <div style={{position: 'absolute', left: 0, top: 260}}>
      <NutrientOrbit focus={95.9} />
    </div>
    <Pop3 at={93.26} x={330} y={170}>
      <Pill text="Nutrien penting" color="navy" />
    </Pop3>
  </Scene4>
);

const B33 = () => (
  <Scene4 {...sc('b33')} cam="in" punch={[97.32]}>
    <Grad a="#C8F5D6" b="#3FA866" />
    <Rays />
    <SpeedBurst at={96.4} />
    <div style={{position: 'absolute', left: 260, top: 470}}>
      <MgTile size={560} />
    </div>
    <Pop3 at={98.4} x={250} y={1110}>
      <Pill text="Peranan penting!" color="white" size={52} />
    </Pop3>
  </Scene4>
);

// "fungsi otot, syaraf, dan penghasilan tenaga"
const B34 = () => (
  <Scene4 {...sc('b34')} cam="in" punch={[99.84, 100.6, 101.76]}>
    <Grad a="#FFFFFF" b="#DCEBEE" />
    <Pop3 at={99.84} x={90} y={240}>
      <Card text="Fungsi otot">
        <BenefitIcon kind="otot" size={200} />
      </Card>
    </Pop3>
    <Pop3 at={100.6} x={170} y={520}>
      <Card text="Saraf" color="#8A5CE0">
        <BenefitIcon kind="saraf" size={200} />
      </Card>
    </Pop3>
    <Pop3 at={101.76} x={90} y={800}>
      <Card text="Tenaga" color="#E09A1A">
        <BenefitIcon kind="tenaga" size={200} />
      </Card>
    </Pop3>
  </Scene4>
);

// "pengambilan magnesium yang mencukupi... fungsi badan yang normal"
const B35 = () => {
  const t = useSec();
  const lv = 0.2 + 0.8 * Math.min(1, Math.max(0, (t - 103.6) / 2.6));
  return (
    <Scene4 {...sc('b35')} cam="in">
      <Room kind="clinic" />
      <div style={{position: 'absolute', left: 140, top: 400}}>
        <MgMeter level={lv} h={560} />
      </div>
      <Pop3 at={104.28} x={420} y={460}>
        <Pill text="Mencukupi ✓" />
      </Pop3>
      <Pop3 at={106.84} x={360} y={620}>
        <Badge label="FUNGSI NORMAL" size={190}>
          <BenefitIcon kind="tenaga" size={150} />
        </Badge>
      </Pop3>
    </Scene4>
  );
};

// "kalau korang tengah mencari supplement magnesium" — search bar
const B36 = () => (
  <Scene4 {...sc('b36')} cam="in" amt={1.4}>
    <Grad a="#FFFFFF" b="#E4E9F2" />
    <div style={{position: 'absolute', left: 90, top: 700}}>
      <SearchBar t0={108.5} text="supplement magnesium" />
    </div>
  </Scene4>
);

// "boleh tengok NHF Magnesium Bisglycinate 500mg Plus ni" — 3D bottle reveal
const B37 = () => (
  <Scene4 {...sc('b37')} cam="in" amt={0.6}>
    <Grad a="#FFF8E1" b="#F6C95A" />
    <Rays />
    <div style={{position: 'absolute', left: 140, top: 230}}>
      <Bottle3D w={800} h={1000} spinFrom={110.6} />
    </div>
    <Floaters kind="sparkle" x={300} y={1100} n={6} />
    <Pop3 at={110.9} x={80} y={200}>
      <Pill text="NHF" color="navy" size={56} />
    </Pop3>
    <Pop3 at={112.8} x={620} y={980}>
      <BigNum text="500mg+" size={96} />
    </Pop3>
  </Scene4>
);

// "magnesium bisglycinate dengan Albion minerals" — molecule
const B38 = () => (
  <Scene4 {...sc('b38')} cam="in">
    <Grad a="#EAF8FF" b="#AFD8EE" />
    <div style={{position: 'absolute', left: 0, top: 220}}>
      <Molecule />
    </div>
    <Pop3 at={115.84} x={230} y={170}>
      <Pill text="Bisglycinate" color="navy" size={54} />
    </Pop3>
    <Pop3 at={116.98} x={200} y={1150}>
      <Pill text="Albion Minerals ✓" size={52} />
    </Pop3>
  </Scene4>
);

// "penyerapan yang baik dan lebih mesra sistem penghadaman" — gut x-ray
const B39 = () => (
  <Scene4 {...sc('b39')} cam="in" amt={0.8}>
    <XRayRoom />
    <Pose file="panik" aspect={A.panik} x={290} w={500} />
    <XRayGut t0={118.5} calmAt={121.6} />
    <Pop3 at={120.38} x={480} y={300}>
      <Pill text="Penyerapan baik ✓" />
    </Pop3>
    <Pop3 at={121.98} x={480} y={400}>
      <Pill text="Mesra perut ✓" />
    </Pop3>
  </Scene4>
);

// "relaksasi otot, pengurusan stres, dan kualiti tidur"
const B40 = () => (
  <Scene4 {...sc('b40')} cam="in" amt={0.6} punch={[125.74, 126.92, 128.14]}>
    <Grad a="#FFFBEF" b="#F5E2B4" />
    <div style={{position: 'absolute', left: -160, top: 340}}>
      <Bottle3D w={780} h={820} spinFrom={123.7} />
    </div>
    <Pop3 at={125.74} x={430} y={330}>
      <Card text="Relaks otot">
        <BenefitIcon kind="relaks" size={140} />
      </Card>
    </Pop3>
    <Pop3 at={126.92} x={460} y={560}>
      <Card text="Urus stres">
        <BenefitIcon kind="stres" size={140} />
      </Card>
    </Pop3>
    <Pop3 at={128.14} x={430} y={790}>
      <Card text="Kualiti tidur">
        <BenefitIcon kind="tidur" size={140} />
      </Card>
    </Pop3>
  </Scene4>
);

// "dalam satu botol ada 60 kapsul vegetarian"
const B41 = () => (
  <Scene4 {...sc('b41')} cam="out">
    <Grad a="#F4FFF6" b="#BFE8C9" />
    <CapsulePour t0={129.7} />
    <Pop3 at={131.36} x={250} y={1110}>
      <Pill text="Vegetarian" size={56} />
    </Pop3>
  </Scene4>
);

// "dewasa satu kapsul sehari"
const B42 = () => (
  <Scene4 {...sc('b42')} cam="in" punch={[135.06]}>
    <Grad a="#FFFFFF" b="#DDE8F4" />
    <Rays color="rgba(180,220,255,0.35)" />
    <div style={{position: 'absolute', left: 280, top: 640}}>
      <BigCapsule size={520} />
    </div>
    <Pop3 at={133.72} x={90} y={300}>
      <Badge label="DEWASA" size={180}>
        <svg width="110" height="110" viewBox="0 0 110 110">
          <circle cx="55" cy="36" r="20" fill="#F4C49A" stroke={INK} strokeWidth={5} />
          <path d="M20 100 Q20 62 55 62 Q90 62 90 100 Z" fill={NAVY} stroke={INK} strokeWidth={5} />
        </svg>
      </Badge>
    </Pop3>
    <Pop3 at={135.06} x={380} y={1080}>
      <BigNum text="1x sehari" size={90} />
    </Pop3>
  </Scene4>
);

// "sebaiknya selepas makan"
const B43 = () => (
  <Scene4 {...sc('b43')} cam="in" amt={1.2}>
    <Room kind="kitchen" />
    <Fig file="salad" asp={ASP.salad} x={330} y={1240 - 420 * ASP.salad + 40} w={420} anim="breathe" />
    <Pop3 at={136.86} x={560} y={300}>
      <Pill text="Selepas makan ✓" />
    </Pop3>
  </Scene4>
);

// "atau mengikut nasihat doktor dan ahli farmasi"
const B44 = () => (
  <Scene4 {...sc('b44')} cam="in">
    <Room kind="clinic" />
    <div style={{position: 'absolute', left: 300, top: 640}}>
      <Doktor talk w={480} />
    </div>
    <Pop3 at={138.64} x={110} y={300}>
      <Pill text="Nasihat doktor" color="navy" />
    </Pop3>
    <Pop3 at={139.7} x={500} y={400}>
      <Pill text="Ahli farmasi" color="navy" />
    </Pop3>
  </Scene4>
);

// "supplement bukan pengganti tidur yang cukup dan gaya hidup sihat"
const B45 = () => (
  <Scene4 {...sc('b45')} cam="in" amt={0.8} punch={[142.46]}>
    <Park />
    <Fig file="dumbbell" asp={ASP.dumbbell} x={300} y={1240 - 480 * ASP.dumbbell + 40} w={480} anim="pump" />
    <Pop3 at={142.46} x={170} y={170}>
      <Pill text="Bukan pengganti!" color="red" size={56} />
    </Pop3>
    <Pop3 at={144.0} x={60} y={290}>
      <Pill text="Tidur cukup ✓" />
    </Pop3>
    <Pop3 at={145.0} x={520} y={290}>
      <Pill text="Gaya hidup sihat ✓" size={34} />
    </Pop3>
  </Scene4>
);

// "masalah buah pinggang, degupan jantung tak teratur, sedang ambil ubat"
const B46 = () => (
  <Scene4 {...sc('b46')} cam="in" amt={0.6}>
    <Grad a="#FFFBEA" b="#F6E2A2" />
    <Pop3 at={146.3} x={300} y={180}>
      <Pill text="⚠ Perhatian" color="red" size={58} />
    </Pop3>
    <Pop3 at={147.1} x={80} y={360}>
      <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
        <WarnIcon kind="ginjal" size={250} />
        <Pill text="Buah pinggang" color="white" />
      </div>
    </Pop3>
    <Pop3 at={148.2} x={80} y={640}>
      <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
        <WarnIcon kind="jantung" size={250} />
        <Pill text="Jantung tak teratur" color="white" size={34} />
      </div>
    </Pop3>
    <Pop3 at={150.24} x={80} y={920}>
      <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
        <WarnIcon kind="ubat" size={250} />
        <Pill text="Sedang makan ubat" color="white" />
      </div>
    </Pop3>
  </Scene4>
);

// "dapatkan nasihat doktor atau ahli farmasi sebelum mengambilnya"
const B47 = () => (
  <Scene4 {...sc('b47')} cam="in" amt={1.3}>
    <Room kind="clinic" />
    <div style={{position: 'absolute', left: 260, top: 560}}>
      <Doktor talk w={560} />
    </div>
    <Pop3 at={151.76} x={160} y={250}>
      <Pill text="Tanya doktor dulu ✓" size={50} />
    </Pop3>
  </Scene4>
);

// "kita selalu ingat nak jaga kesihatan bila badan dah mula bagi tanda-tanda"
const B48 = () => (
  <Scene4 {...sc('b48')} cam="in" amt={1.3} punch={[158.74]}>
    <Room kind="clinic" />
    <Fig file="panik2" asp={ASP.panik2} x={300} y={1240 - 480 * ASP.panik2 + 30} w={480} anim="tremble" />
    <WarnPings t0={158.0} />
    <Pop3 at={158.74} x={260} y={1110}>
      <Pill text="Tanda-tanda!" color="red" size={56} />
    </Pop3>
  </Scene4>
);

// "padahal penjagaan diri sepatutnya bermula sebelum itu lagi"
const B49 = () => (
  <Scene4 {...sc('b49')} cam="out">
    <Sunrise t0={159.4} />
    <Floaters kind="sparkle" x={400} y={1100} n={6} />
    <Pop3 at={160.62} x={150} y={250}>
      <Pill text="Jaga dari sekarang ✓" size={50} />
    </Pop3>
  </Scene4>
);

// promo
const B50 = () => (
  <Scene4 {...sc('b50')} cam="in" amt={0.5} punch={[166.88]}>
    <Room kind="store" />
    <Rays color="rgba(255,210,80,0.25)" />
    <div style={{position: 'absolute', left: -120, top: 300}}>
      <Bottle3D w={800} h={860} spinFrom={163.8} />
    </div>
    <Pop3 at={164.74} x={700} y={300}>
      <PromoSign />
    </Pop3>
    <Pop3 at={166.88} x={560} y={540}>
      <BeliBag size={380} />
    </Pop3>
    <Pop3 at={167.1} x={680} y={960}>
      <DownArrow />
    </Pop3>
    <Pop3 at={167.8} x={330} y={190}>
      <Pill text="Harga berapa?" size={52} />
    </Pop3>
  </Scene4>
);

/* ---------- SFX timeline ---------- */
const SFX: [string, number, number?][] = [
  // [file, second, volume]
  ['sparkle', 0.2, 0.5],
  ['sparkle', 3.9, 0.5],
  ['tick', 7.4, 0.7],
  ['whoosh', 10.38, 0.6],
  ['whoosh', 11.52, 0.6],
  ['whoosh', 13.6, 0.7],
  ['tick', 17.7, 0.6],
  ['sparkle', 30.06, 0.5],
  ['pop', 33.9, 0.8],
  ['pop', 35.3, 0.8],
  ['pop', 37.3, 0.8],
  ['sparkle', 40.38, 0.5],
  ['alarm', 41.4, 0.45],
  ['whoosh', 43.76, 0.8],
  ['thud', 44.3, 0.8],
  ['thud', 45.1, 0.7],
  ['ding', 48.2, 0.5],
  ['scratch', 59.78, 0.9],
  ['tick', 67.7, 0.6],
  ['tick', 72.4, 0.6],
  ['ding', 73.6, 0.35],
  ['thud', 76.42, 0.5],
  ['thud', 78.32, 0.6],
  ['sparkle', 96.4, 0.6],
  ['ding', 99.84, 0.4],
  ['ding', 100.6, 0.4],
  ['ding', 101.76, 0.4],
  ['type', 108.5, 0.6],
  ['sparkle', 110.6, 0.7],
  ['ding', 112.8, 0.5],
  ['ding', 125.74, 0.4],
  ['ding', 126.92, 0.4],
  ['ding', 128.14, 0.4],
  ['sparkle', 129.7, 0.4],
  ['ding', 135.06, 0.5],
  ['thud', 142.46, 0.6],
  ['ding', 147.1, 0.35],
  ['ding', 148.2, 0.35],
  ['ding', 150.24, 0.35],
  ['sparkle', 160.62, 0.5],
  ['ding', 164.74, 0.5],
  ['pop', 166.88, 0.9],
];

export const Magnesium4Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const whooshes = Object.values(SC)
    .filter((s) => s.from > 0 && s.enter && s.enter !== 'cut' && s.enter !== 'iris')
    .map((s) => s.from);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <B1 />
      <B2 />
      <B3 />
      <B4 />
      <B5 />
      <B6 />
      <B7 />
      <B8 />
      <B9 />
      <B10 />
      <B11 />
      <B12 />
      <B13 />
      <B14 />
      <B15 />
      <B16 />
      <B17 />
      <B18 />
      <B19 />
      <B20 />
      <B21 />
      <B22 />
      <B23 />
      <B24 />
      <B25 />
      <B26 />
      <B27 />
      <B28 />
      <B29 />
      <B30 />
      <B31 />
      <B32 />
      <B33 />
      <B34 />
      <B35 />
      <B36 />
      <B37 />
      <B38 />
      <B39 />
      <B40 />
      <B41 />
      <B42 />
      <B43 />
      <B44 />
      <B45 />
      <B46 />
      <B47 />
      <B48 />
      <B49 />
      <B50 />
      <Caption3 words={words} good={GOOD} bad={BAD} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('magnesium4/voice.mp3')} />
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

// keep tree-shaking honest for unused imports in some builds
void RED;
void Icon;
