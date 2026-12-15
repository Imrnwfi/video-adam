// GoSmell — Style 3 (oyster_crabb): Aiman's LRT armpit-odour story + GoSmell natural deodorant spray.
// Our own characters (src/s3/Girl.tsx: guy + glam girl), camera moves/transitions (src/s3/cam.tsx),
// animated backdrops (src/s3/art-gosmell.tsx) and only a handful of the user's uploaded SFX.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {LivingRoom, Stamp} from './Magnesium3';
import {Girl, HAND, HandKey} from './s3/Girl';
import {BeliBag, DownArrow, QMark} from './s3/art-mg';
import {Caption3, F_SANS, GREEN, Handle3, INK, NAVY, Pill, Pop3, RED, Room, W3, useSec} from './s3/ui3';
import {Enter, Scene4, SpeedBurst, Vignette} from './s3/cam';
import {Floaters} from './s3/broll';
import {
  ArmpitGlow,
  AudIcon,
  BagIcon,
  BrokenHeart,
  CarScene,
  DayCal,
  EmptyWallet,
  GoBottle,
  GS_ASP,
  KampungHouse,
  LrtInside,
  LrtOutside,
  MirrorRoom,
  MoneyRain,
  NoIcon,
  Ruler,
  SCENTS,
  ScentChip,
  Speech,
  Tawas,
  TV,
  CityDay,
  Stage,
  Vault,
} from './s3/art-gosmell';
import captions from './captions-gosmell.json';

export const GOSMELL_S = 104.6;
const words = captions as W3[];

const GOOD = new Set(['handsome', 'tinggi', 'berkepok-kepok', 'kereta', 'rumah', 'cantik', 'healing', 'lrt', 'gosmell', 'deodorant', 'spray', '100', 'natural', 'ingredient', 'tawas', 'mencerahkan', 'original', 'raspberry', 'moon', 'melon', 'lust', 'lime', 'king', 'kiwi', 'vogue', 'vanilla', '90', 'ml', 'kuning']);
const BAD = new Set(['pelik', 'busuk', 'berpeluh', 'berbau', 'ketiak', 'habis', 'jem', 'penat', 'alkohol', 'aerosol']);

const P = 'gosmell/produk.png';
const SKY = '#8EC5FF';

const Grad: React.FC<{a: string; b: string}> = ({a, b}) => <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, ${a} 0%, ${b} 100%)`}} />;
const G: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => <div style={{position: 'absolute', left: x, top: y}}>{children}</div>;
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
const Check: React.FC<{text: string}> = ({text}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 14, background: '#fff', border: `6px solid ${INK}`, borderRadius: 999, padding: '10px 30px 10px 12px', boxShadow: '0 8px 0 rgba(0,0,0,0.18)'}}>
    <div style={{width: 62, height: 62, borderRadius: '50%', background: GREEN, border: `4px solid ${INK}`, color: '#fff', fontFamily: F_SANS, fontWeight: 900, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✓</div>
    <div style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 48, color: INK, whiteSpace: 'nowrap'}}>{text}</div>
  </div>
);

// the strap-holding pose inside the LRT (arm raised = armpit visible)
const STRAP: HandKey = {t: 0, L: HAND.downL, R: [300, 30]};

/* ---------- scene list ---------- */
type S = {from: number; to: number; enter?: Enter};
const SC: Record<string, S> = {
  g1: {from: 0, to: 3.46, enter: 'iris'},
  g2: {from: 3.46, to: 5.84, enter: 'zoom'},
  g3: {from: 5.84, to: 7.14, enter: 'whip'},
  g4: {from: 7.14, to: 8.16, enter: 'whip'},
  g5: {from: 8.16, to: 9.56, enter: 'whipL'},
  g6: {from: 9.56, to: 14.58, enter: 'zoom'},
  g7: {from: 14.58, to: 19.52, enter: 'slide'},
  g8: {from: 19.52, to: 22.9, enter: 'whip'},
  g9: {from: 22.9, to: 30.52, enter: 'zoom'},
  g10: {from: 30.52, to: 38.4, enter: 'cut'},
  g11: {from: 38.4, to: 46.14, enter: 'zoom'},
  g12: {from: 46.14, to: 49.56, enter: 'flash'},
  g13: {from: 49.56, to: 54.36, enter: 'zoom'},
  g14: {from: 54.36, to: 57.66, enter: 'iris'},
  g15: {from: 57.66, to: 60.76, enter: 'zoom'},
  g16: {from: 60.76, to: 65.48, enter: 'whip'},
  g17: {from: 65.48, to: 71.62, enter: 'zoom'},
  g18: {from: 71.62, to: 76.98, enter: 'whipL'},
  g19: {from: 76.98, to: 85.62, enter: 'zoom'},
  g20: {from: 85.62, to: 89.24, enter: 'whip'},
  g21: {from: 89.24, to: 93.96, enter: 'zoom'},
  g22: {from: 93.96, to: 101.38, enter: 'slide'},
  g23: {from: 101.38, to: GOSMELL_S + 1, enter: 'flash'},
};
const sc = (k: string) => ({from: SC[k].from, to: SC[k].to, enter: SC[k].enter});

/* ---------- scenes ---------- */

// "Nama aku Aiman. Aku ni dah serba lengkap"
const S1 = () => (
  <Scene4 {...sc('g1')} cam="in" amt={1} punch={[0.54, 2.54]}>
    <CityDay />
    <Floaters kind="sparkle" x={540} y={600} n={6} />
    <G x={230} y={200}>
      <Girl w={620} guy outfit="kemeja" expr="smug" hands={[{t: 0, L: HAND.downL, R: HAND.downR}, {t: 0.5, L: HAND.downL, R: HAND.waveR}, {t: 1.6, L: HAND.hipL, R: HAND.hipR}]} />
    </G>
    <Pop3 at={0.54} x={90} y={210}>
      <Pill text="Aiman" color="navy" size={60} />
    </Pop3>
    <Pop3 at={2.54} x={560} y={1120}>
      <Pill text="Serba lengkap" size={44} />
    </Pop3>
  </Scene4>
);

// handsome + tall
const S2 = () => (
  <Scene4 {...sc('g2')} cam="out" amt={1} punch={[3.76, 4.98]}>
    <Stage />
    <Floaters kind="sparkle" x={420} y={360} n={7} />
    <G x={250} y={170}>
      <Girl w={600} guy outfit="kemeja" expr="smug" hands={[{t: 0, L: HAND.hipL, R: [230, 262, 1]}]} />
    </G>
    <Pop3 at={4.72} x={70} y={240}>
      <Ruler t0={4.8} h={980} />
    </Pop3>
    <Pop3 at={3.76} x={620} y={260}>
      <Check text="Handsome" />
    </Pop3>
    <Pop3 at={4.98} x={620} y={390}>
      <Check text="Tinggi" />
    </Pop3>
  </Scene4>
);

// money
const S3 = () => (
  <Scene4 {...sc('g3')} cam="in" amt={1} punch={[6.06]}>
    <Vault />
    <G x={230} y={200}>
      <Girl w={620} guy outfit="kemeja" expr="happy" bounce={0.6} hands={[{t: 0, L: [60, 120], R: [340, 120]}]} />
    </G>
    <MoneyRain t0={5.84} />
    <Pop3 at={6.06} x={300} y={150}>
      <Check text="Duit berkepok" />
    </Pop3>
  </Scene4>
);

// car in front of the house
const S4 = () => (
  <Scene4 {...sc('g4')} cam="panR" amt={1}>
    <CarScene />
    <G x={660} y={420}>
      <Girl w={360} guy outfit="kemeja" expr="smug" hands={[{t: 0, L: [40, 470], R: HAND.hipR}]} />
    </G>
    <Pop3 at={7.32} x={300} y={190}>
      <Check text="Kereta" />
    </Pop3>
  </Scene4>
);

// kampung house
const S5 = () => (
  <Scene4 {...sc('g5')} cam="in" amt={1}>
    <KampungHouse />
    <G x={380} y={690}>
      <Girl w={300} guy outfit="kemeja" expr="happy" hands={[{t: 0, L: HAND.downL, R: HAND.waveR}]} />
    </G>
    <Pop3 at={8.28} x={220} y={170}>
      <Check text="Rumah sendiri" />
    </Pop3>
  </Scene4>
);

// "kenapa takde sorang perempuan pun minat dekat aku?"
const S6 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('g6')} cam="in" amt={1.2} punch={[11.48, 13.22]}>
      <Grad a="#E8EAF4" b="#9AA6C8" />
      <G x={230} y={200}>
        <Girl w={620} guy outfit="kemeja" expr={t < 12.3 ? 'think' : 'sad'} hands={[{t: 0, L: HAND.downL, R: HAND.chinR}]} />
      </G>
      <Pop3 at={10.84} x={760} y={190}>
        <QMark size={200} />
      </Pop3>
      <Pop3 at={12.32} x={60} y={260}>
        <BrokenHeart t0={12.32} size={280} />
      </Pop3>
      <Pop3 at={13.22} x={300} y={1150}>
        <Pill text="0 peminat" color="red" size={54} />
      </Pop3>
    </Scene4>
  );
};

// getting ready on Sunday
const S7 = () => (
  <Scene4 {...sc('g7')} cam="in" amt={1} punch={[14.78, 16.98]}>
    <MirrorRoom />
    <G x={160} y={200}>
      <Girl w={600} guy outfit="kemeja" expr="happy" hands={[{t: 0, L: HAND.downL, R: [250, 60]}, {t: 15.4, L: HAND.downL, R: [190, 40]}, {t: 15.9, L: HAND.downL, R: [260, 70]}, {t: 16.4, L: HAND.downL, R: [190, 40]}, {t: 16.9, L: HAND.downL, R: HAND.hipR}]} />
    </G>
    <Pop3 at={14.78} x={720} y={1000}>
      <DayCal day="AHAD" size={240} />
    </Pop3>
    <Pop3 at={16.2} x={60} y={180}>
      <Pill text="Pergi mall" color="navy" size={46} />
    </Pop3>
    <Pop3 at={16.98} x={60} y={300}>
      <Pill text="Healing" size={46} />
    </Pop3>
    <Pop3 at={18.16} x={60} y={420}>
      <Pill text="Penat kerja" color="red" size={46} />
    </Pop3>
  </Scene4>
);

// take the LRT, skip the jam
const S8 = () => (
  <Scene4 {...sc('g8')} cam="in" amt={0.8} punch={[20.96, 22.62]}>
    <LrtOutside t0={19.6} />
    <Pop3 at={20.96} x={80} y={180}>
      <Pill text="Naik LRT" color="navy" size={56} />
    </Pop3>
    <Pop3 at={22.42} x={600} y={1080}>
      <Pill text="Jem!" color="red" size={56} />
    </Pop3>
  </Scene4>
);

// inside the LRT, a pretty girl stands next to him
const S9 = () => {
  const t = useSec();
  const k = Math.min(1, Math.max(0, (t - 25.6) / 0.6));
  return (
    <Scene4 {...sc('g9')} cam="in" amt={0.8} punch={[28.74]}>
      <LrtInside />
      <G x={20} y={230}>
        <Girl w={560} guy outfit="kemeja" expr={t < 28.74 ? 'neutral' : 'happy'} look={t > 26 ? 1 : 0} hands={[STRAP]} />
      </G>
      <G x={500 + (1 - k) * 700} y={300}>
        <Girl w={520} glam outfit="chic" expr="neutral" look={-0.6} hands={[{t: 0, L: HAND.downL, R: HAND.downR}]} />
      </G>
      {t > 28.74 && <Floaters kind="heart" x={330} y={300} n={6} />}
      <Pop3 at={28.74} x={560} y={170}>
        <Pill text="Cantik weh!" color="red" size={52} />
      </Pop3>
    </Scene4>
  );
};

// she suddenly makes a face — like smelling something rotten
const S10 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('g10')} cam="in" amt={1.6} ox={0.72} oy={0.3} punch={[32.86, 35.94]}>
      <LrtInside />
      <G x={20} y={230}>
        <Girl w={560} guy outfit="kemeja" expr={t < 36.88 ? 'happy' : 'think'} sweat={t > 34.1 ? 1 : 0.5} stink={t > 34.12} look={1} hands={[STRAP]} />
      </G>
      <G x={500} y={300}>
        <Girl w={520} glam outfit="chic" expr={t < 32.86 ? 'neutral' : 'disgust'} look={-1} hands={[{t: 0, L: HAND.downL, R: HAND.downR}, {t: 35.22, L: HAND.downL, R: [205, 200]}]} />
      </G>
      <Pop3 at={33.1} x={620} y={160}>
        <Pill text="Muka pelik?" color="navy" size={42} />
      </Pop3>
      <Pop3 at={35.94} x={560} y={1120}>
        <Pill text="Bau busuk?!" color="red" size={50} />
      </Pop3>
      <Pop3 at={37.32} x={70} y={170}>
        <QMark size={150} />
      </Pop3>
    </Scene4>
  );
};

// small talk: "eh awak, kenapa buat muka macam tu?"
const S11 = () => {
  const t = useSec();
  const talking = (t > 40.9 && t < 42.9) || (t > 43.5 && t < 45.8);
  return (
    <Scene4 {...sc('g11')} cam="panL" amt={0.8} punch={[41.62, 43.56]}>
      <LrtInside />
      <G x={20} y={230}>
        <Girl w={560} guy outfit="kemeja" expr="neutral" talk={talking} sweat={1} stink look={1} hands={[STRAP]} />
      </G>
      <G x={500} y={300}>
        <Girl w={520} glam outfit="chic" expr="disgust" look={-1} hands={[{t: 0, L: HAND.downL, R: [205, 200]}]} />
      </G>
      <Pop3 at={41.62} x={60} y={170} until={43.5}>
        <Speech text="Eh awak, awak kenapa?" w={560} size={44} />
      </Pop3>
      <Pop3 at={43.56} x={40} y={170}>
        <Speech text="Kenapa buat muka macam tu bila pandang saya?" w={640} size={40} />
      </Pop3>
    </Scene4>
  );
};

// she answers, angry
const S12 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('g12')} cam="in" amt={1.4} punch={[47.54, 48.96]}>
      <Grad a="#FFE0E0" b="#E8463A" />
      <G x={40} y={260}>
        <Girl w={1000} glam outfit="chic" expr="angry" talk={t > 47.5} hands={[{t: 0, L: HAND.hipL, R: HAND.hipR}, {t: 48.9, L: HAND.hipL, R: [360, 260]}]} />
      </G>
      <Pop3 at={47.54} x={240} y={170}>
        <Speech text="Kau ni buat-buat tanya ke?" tail="R" color="#FFE0E0" w={640} size={46} />
      </Pop3>
    </Scene4>
  );
};

// "Ketiak kau tu lah! Berpeluh, berbau, busuk!"
const S13 = () => (
  <Scene4 {...sc('g13')} cam="in" amt={1.6} ox={0.62} oy={0.3} punch={[49.56, 51.62, 52.3, 53.04]}>
    <LrtInside />
    <AbsoluteFill style={{background: 'rgba(123,192,67,0.18)'}} />
    <G x={-120} y={110}>
      <Girl w={980} guy outfit="kemeja" expr="shock" sweat={1} stink hands={[{t: 0, L: HAND.downL, R: [330, -40]}]} />
    </G>
    <Pop3 at={49.56} x={560} y={140}>
      <Pill text="Ketiak!" color="red" size={60} />
    </Pop3>
    {[
      ['Berpeluh', 51.62, 600, 760],
      ['Berbau', 52.3, 640, 880],
    ].map(([lb, at, x, y]) => (
      <Pop3 key={lb as string} at={at as number} x={x as number} y={y as number}>
        <Pill text={lb as string} color="navy" size={50} />
      </Pop3>
    ))}
    <Pop3 at={53.04} x={240} y={1060}>
      <div style={{transform: 'scale(0.8)', transformOrigin: '0 0'}}>
        <Stamp text="BUSUK!" rot={-7} />
      </div>
    </Pop3>
  </Scene4>
);

// stays home watching TV
const S14 = () => (
  <Scene4 {...sc('g14')} cam="in" amt={1}>
    <LivingRoom />
    <G x={560} y={520}>
      <TV w={460} />
    </G>
    <G x={60} y={330}>
      <Girl w={560} guy outfit="tshirt" expr="sad" holdR="remote" hands={[{t: 0, L: HAND.downL, R: [300, 420]}]} />
    </G>
    <Pop3 at={56.08} x={330} y={180}>
      <Pill text="Tak keluar rumah" color="navy" size={46} />
    </Pop3>
    <Vignette k={0.4} />
  </Scene4>
);

// month end, wallet empty
const S15 = () => (
  <Scene4 {...sc('g15')} cam="in" amt={1.2} punch={[59.9]}>
    <Grad a="#FFF1D6" b="#E2B57A" />
    <Pop3 at={58.12} x={720} y={180}>
      <DayCal day="31" sub="HUJUNG BULAN" size={250} />
    </Pop3>
    <G x={250} y={480}>
      <EmptyWallet t0={59.6} size={580} />
    </G>
    <Pop3 at={59.9} x={290} y={1130}>
      <Pill text="Duit habis" color="red" size={58} />
    </Pop3>
  </Scene4>
);

// a friend suggests GoSmell
const S16 = () => {
  const t = useSec();
  const reveal = t >= 63.52;
  return (
    <Scene4 {...sc('g16')} cam="in" amt={0.8} punch={[63.52]}>
      <Grad a="#EAF6FF" b="#8EC5FF" />
      {reveal && <Rays color="rgba(255,255,255,0.5)" />}
      <G x={-60} y={360}>
        <Girl w={520} guy outfit="tshirt" expr={reveal ? 'happy' : 'sad'} hands={[{t: 0, L: HAND.downL, R: HAND.downR}]} />
      </G>
      <G x={600} y={360}>
        <Girl w={520} guy outfit="casual" expr="happy" talk={t > 61.2 && t < 64.6} hands={[{t: 0, L: HAND.downL, R: HAND.downR}, {t: 62.3, L: [40, 280], R: HAND.downR}]} />
      </G>
      <Pop3 at={61.82} x={560} y={150}>
        <Pill text="Kawan aku" color="navy" size={44} />
      </Pop3>
      {reveal && (
        <div style={{position: 'absolute', left: 540 - 140, top: 220}}>
          <GoBottle h={1000} from={63.52} />
        </div>
      )}
      <SpeedBurst at={63.52} />
    </Scene4>
  );
};

// 100% natural, no alcohol, no aerosol
const S17 = () => (
  <Scene4 {...sc('g17')} cam="in" amt={0.6} punch={[66.7, 69.76, 70.8]}>
    <Grad a="#FFFDF4" b="#E8D8B0" />
    <div style={{position: 'absolute', left: 60, top: 200}}>
      <GoBottle h={1000} />
    </div>
    <Pop3 at={66.7} x={420} y={220}>
      <div style={{background: GREEN, border: `8px solid ${INK}`, borderRadius: 34, padding: '16px 30px', color: '#fff', fontFamily: F_SANS, fontWeight: 900, fontSize: 64, textAlign: 'center', lineHeight: 1.05, boxShadow: '0 10px 0 rgba(0,0,0,0.2)'}}>
        100%
        <div style={{fontSize: 38}}>NATURAL</div>
      </div>
    </Pop3>
    <Pop3 at={69.76} x={420} y={560}>
      <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
        <NoIcon kind="alkohol" size={200} />
        <Pill text="Alkohol" color="red" size={36} />
      </div>
    </Pop3>
    <Pop3 at={70.8} x={420} y={830}>
      <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
        <NoIcon kind="aerosol" size={200} />
        <Pill text="Aerosol" color="red" size={36} />
      </div>
    </Pop3>
  </Scene4>
);

// tawas → brighter armpits
const S18 = () => (
  <Scene4 {...sc('g18')} cam="in" amt={0.8} punch={[73.24, 75.64]}>
    <Grad a="#F4FAFF" b="#9CC4E8" />
    <Pop3 at={71.8} x={330} y={150}>
      <Tawas size={420} />
    </Pop3>
    <Pop3 at={73.24} x={380} y={600}>
      <Pill text="Tawas" size={56} />
    </Pop3>
    <Pop3 at={74.6} x={280} y={720}>
      <ArmpitGlow t0={75.64} size={520} />
    </Pop3>
    <Pop3 at={75.64} x={140} y={1150}>
      <Pill text="Cerahkan ketiak" color="navy" size={50} />
    </Pop3>
  </Scene4>
);

// scent options
const S19 = () => (
  <Scene4 {...sc('g19')} cam="in" amt={0.6} punch={SCENTS.map((s) => s[2])}>
    <Grad a="#FFFFFF" b="#F2D8A0" />
    <div style={{position: 'absolute', left: 60, top: 260}}>
      <GoBottle h={860} />
    </div>
    <Pop3 at={78.78} x={380} y={150}>
      <Pill text="Pilihan bau" color="navy" size={46} />
    </Pop3>
    {SCENTS.map(([n, c, at], i) => (
      <Pop3 key={n} at={at} x={380 + (i % 2) * 40} y={280 + i * 140}>
        <ScentChip name={n} color={c} />
      </Pop3>
    ))}
  </Scene4>
);

// 90 ml, fits anywhere
const S20 = () => (
  <Scene4 {...sc('g20')} cam="in" amt={1} punch={[86.28, 88.12]}>
    <Grad a="#EAF6FF" b="#8EC5FF" />
    <div style={{position: 'absolute', left: 120, top: 260}}>
      <GoBottle h={820} />
    </div>
    <Pop3 at={86.28} x={460} y={300}>
      <div style={{background: '#fff', border: `9px solid ${NAVY}`, borderRadius: 30, padding: '6px 34px', fontFamily: F_SANS, fontWeight: 900, fontSize: 130, color: NAVY, transform: 'rotate(-5deg)', boxShadow: '0 12px 0 rgba(0,0,0,0.18)'}}>90 ML</div>
    </Pop3>
    <Pop3 at={88.12} x={560} y={620}>
      <BagIcon size={320} />
    </Pop3>
    <Pop3 at={88.5} x={500} y={980}>
      <Pill text="Senang bawa" size={44} />
    </Pop3>
  </Scene4>
);

// in the LRT again: pulls it from the bag and sprays
const S21 = () => {
  const t = useSec();
  const sprayed = t >= 93.02;
  return (
    <Scene4 {...sc('g21')} cam="in" amt={0.8} punch={[91.42, 93.02]}>
      <LrtInside />
      <G x={100} y={230}>
        <Girl
          w={560}
          guy
          outfit="kemeja"
          expr={sprayed ? 'happy' : 'smug'}
          bag={t < 92.5}
          holdR={t >= 90.6 ? 'spray' : 'none'}
          product={P}
          productAsp={GS_ASP}
          sprayAt={93.02}
          hands={[{t: 0, L: HAND.bagL, R: HAND.downR}, {t: 90.0, L: HAND.bagL, R: [150, 520]}, {t: 90.6, L: HAND.bagL, R: HAND.upR}, {t: 92.6, L: [60, 40], R: [180, 330]}]}
        />
      </G>
      {sprayed && <Floaters kind="sparkle" x={330} y={420} n={7} />}
      <Pop3 at={91.42} x={440} y={170}>
        <Pill text="Simpan dalam bag" color="navy" size={40} />
      </Pop3>
      <Pop3 at={93.02} x={620} y={1060}>
        <Pill text="Spray je!" size={52} />
      </Pop3>
    </Scene4>
  );
};

// who it's for
const S22 = () => (
  <Scene4 {...sc('g22')} cam="in" amt={0.6} punch={[95.44, 96.46, 97.96, 99.62]}>
    <Grad a="#FFF6E0" b="#FFC96B" />
    {[
      ['peluh', 95.44, 'Cepat berpeluh', 230],
      ['keluar', 96.46, 'Selalu keluar', 520],
      ['outdoor', 97.96, 'Kerja outdoor', 810],
    ].map(([k, at, lb, y]) => (
      <Pop3 key={k as string} at={at as number} x={60} y={y as number}>
        <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
          <AudIcon kind={k as 'peluh'} size={230} />
          <Pill text={lb as string} color="navy" size={40} />
        </div>
      </Pop3>
    ))}
    {useSec() >= 99.4 && (
      <div style={{position: 'absolute', left: 790, top: 360}}>
        <GoBottle h={720} from={99.4} />
      </div>
    )}
  </Scene4>
);

// CTA
const S23 = () => (
  <Scene4 {...sc('g23')} cam="in" amt={0.5} punch={[103.18]}>
    <Room kind="store" />
    <Rays color="rgba(255,210,80,0.25)" />
    <G x={-80} y={280}>
      <Girl w={540} guy outfit="kemeja" expr="happy" talk hands={[{t: 0, L: HAND.downL, R: HAND.waveR}]} />
    </G>
    <div style={{position: 'absolute', left: 470, top: 250}}>
      <GoBottle h={760} from={101.4} />
    </div>
    <Pop3 at={101.58} x={330} y={150}>
      <Pill text="GoSmell" size={56} />
    </Pop3>
    <Pop3 at={103.18} x={650} y={700}>
      <BeliBag size={340} />
    </Pop3>
    <Pop3 at={103.64} x={760} y={1080}>
      <DownArrow />
    </Pop3>
  </Scene4>
);

/* ---------- SFX: only the user's uploaded sounds, sparingly ---------- */
// sfx3 = pop/click, sfx1 = short whoosh, sfx2 = impact hit, sfx4 = big swoosh
const SFX: [string, number, number?][] = [
  ['sfx3', 12.32, 0.7], // heart breaks
  ['sfx1', 22.86, 0.6], // into the LRT
  ['sfx2', 32.86, 0.6], // she makes a face
  ['sfx2', 49.56, 0.6], // "ketiak!"
  ['sfx3', 53.04, 0.7], // BUSUK stamp
  ['sfx3', 59.9, 0.6], // moth out of the wallet
  ['sfx4', 63.4, 0.6], // GoSmell reveal
  ['sfx3', 93.02, 0.7], // spray
  ['sfx3', 95.44, 0.6], // cepat berpeluh
  ['sfx3', 96.46, 0.6], // selalu keluar
  ['sfx3', 97.96, 0.6], // kerja outdoor
  ['sfx3', 103.18, 0.8], // beg kuning
];

export const GoSmellVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const scenes = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {scenes.map((C, i) => (
        <C key={i} />
      ))}
      <Caption3 words={words} good={GOOD} bad={BAD} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('gosmell/voice.mp3')} />
      {SFX.map(([f, s, v], i) => (
        <Sequence key={`s${i}`} from={Math.round(s * 30)} durationInFrames={110}>
          <Audio src={staticFile(`gosmell/${f}.mp3`)} volume={v ?? 0.6} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

void RED;
