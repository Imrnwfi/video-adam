// Acne5 — Style 3 (oyster_crabb): "5 sebab muka korang selalu naik jerawat" → Y.O.U Acneplus Spot Care Pro
// Serum. Every scene sits on a full backdrop (room / car / clinic / laundry), never a plain colour or gradient.
// Only the user's uploaded SFX, sparingly.
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile} from 'remotion';
import {Girl, HAND} from './s3/Girl';
import {BeliBag, BigX, DownArrow} from './s3/art-mg';
import {Caption3, Handle3, Pill, Pop3, Room, W3, useSec} from './s3/ui3';
import {Enter, Scene4, Vignette} from './s3/cam';
import {Floaters, WallClock} from './s3/broll';
import {FiveCards, Hits, Magnifier, NoWash, OilMeter, PhoneScroll, Pore, ProductTilt, RoutineWeek} from './s3/art-acne';
import {CityDay, DayCal, MirrorRoom} from './s3/art-gosmell';
import {Splash} from './s3/art-alltou';
import {ActionWheel, BathShelf, BedRoom, Bottle, CarInside, ClinicMonitor, IngChip5, Laundry, NumHead, Pillow, VanityRoom, Whitehead} from './s3/art-acne5';
import captions from './captions-acne5.json';

export const ACNE5_S = 158.9;
const words = captions as W3[];

const GOOD = new Set(['y.o.u', 'acneplus', 'spot', 'care', 'pro', 'serum', '4%', 'niacinamide', 'centella', 'acnextract', 'tenangkan', 'kawal', '6', 'anti-jerawat', 'unclog', 'pores', 'skin', 'barrier', 'menguatkan', 'konsisten', 'kuning', 'basuh', 'tukar']);
const BAD = new Set(['jerawat', 'berminyak', 'tersumbat', 'malas', 'habuk', 'peluh', 'minyak', 'irritated', 'kotoran', 'picit', 'merah', 'meradang', 'parut', 'kantoi', 'hal', 'usik', 'keradangan']);

const G: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => <div style={{position: 'absolute', left: x, top: y}}>{children}</div>;
const Ch: React.FC<{x: number; w: number; ground?: number; children: React.ReactNode}> = ({x, w, ground = 1250, children}) => <div style={{position: 'absolute', left: x, top: ground - 2 * w}}>{children}</div>;
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const PW = 628 / 2043;

type S = {from: number; to: number; enter?: Enter};
const SC: Record<string, S> = {
  c1: {from: 0, to: 3.48, enter: 'iris'},
  c2: {from: 3.48, to: 6.34, enter: 'zoom'},
  c3: {from: 6.34, to: 10.58, enter: 'flash'},
  c4: {from: 10.58, to: 16.36, enter: 'whip'},
  c5: {from: 16.36, to: 26.1, enter: 'zoom'},
  c6: {from: 26.1, to: 30.12, enter: 'flash'},
  c7: {from: 30.12, to: 38.68, enter: 'whip'},
  c8: {from: 38.68, to: 45.58, enter: 'whipL'},
  c9: {from: 45.58, to: 48.68, enter: 'flash'},
  c10: {from: 48.68, to: 55.02, enter: 'zoom'},
  c11: {from: 55.02, to: 64.74, enter: 'slide'},
  c12: {from: 64.74, to: 67.82, enter: 'flash'},
  c13: {from: 67.82, to: 78.56, enter: 'zoom'},
  c14: {from: 78.56, to: 82.36, enter: 'whip'},
  c15: {from: 82.36, to: 91.5, enter: 'flash'},
  c16: {from: 91.5, to: 104.26, enter: 'zoom'},
  c17: {from: 104.26, to: 110.8, enter: 'whipL'},
  c18: {from: 110.8, to: 115.84, enter: 'zoom'},
  c19: {from: 115.84, to: 122.92, enter: 'slide'},
  c20: {from: 122.92, to: 135.5, enter: 'flash'},
  c21: {from: 135.5, to: 143.82, enter: 'whip'},
  c22: {from: 143.82, to: 152.26, enter: 'slide'},
  c23: {from: 152.26, to: ACNE5_S + 1, enter: 'flash'},
};
const sc = (k: string) => SC[k];
const GIRL = {glam: true, outfit: 'casual' as const};

/* person lying on the bed (head on the pillow), or falling onto it from standing (fall 0..1) */
const OnBed: React.FC<{fall?: number; children: React.ReactNode}> = ({fall = 1, children}) => {
  const L0 = 420,
    T0 = 1290 - 615; // standing beside the bed
  const L = L0 + (443 - L0) * fall,
    T = T0 + (573 - T0) * fall;
  return <div style={{position: 'absolute', left: L, top: T, width: 300, height: 615, transform: `rotate(${-90 * fall}deg)`, transformOrigin: '50% 50%'}}>{children}</div>;
};
const Blanket: React.FC<{up?: number}> = ({up = 1}) => (
  <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0}}>
    <path d={`M${1020 - 420 * up} 900 Q${1020 - 450 * up} 1040 ${1020 - 420 * up} 1170 L1020 1170 L1020 900 Z`} fill="#7C9CE0" stroke="#1F2033" strokeWidth={5} strokeLinejoin="round" opacity={up > 0.02 ? 1 : 0} />
  </svg>
);

/* ---------- 0:00 hook ---------- */
const C1 = () => (
  <Scene4 {...sc('c1')} cam="in" amt={0.9}>
    <MirrorRoom />
    <Ch x={240} w={380} ground={1290}>
      <Girl w={380} {...GIRL} expr="shock" pimples={{at: 0.4, n: 8, gap: 0.15}} hands={[{t: 0, L: HAND.cheekL, R: HAND.cheekR}]} />
    </Ch>
    <Pop3 at={0.4} x={300} y={200}>
      <Pill text="5 SEBAB" color="red" size={70} />
    </Pop3>
    <Pop3 at={2.5} x={560} y={1050}>
      <Pill text="NAIK JERAWAT!" color="white" size={44} />
    </Pop3>
  </Scene4>
);

const C2 = () => (
  <Scene4 {...sc('c2')} cam="out" amt={0.8}>
    <Room kind="bedroomDay" />
    <G x={160} y={300}>
      <FiveCards t0={3.5} hl={4.12} />
    </G>
    <Pop3 at={5.1} x={250} y={1190}>
      <Pill text="MESTI KORANG BUAT!" color="red" size={48} />
    </Pop3>
  </Scene4>
);

/* ---------- #1 oily face ---------- */
const C3 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('c3')} cam="in" amt={0.8} oy={0.4}>
      <Room kind="bath" />
      <Ch x={340} w={400} ground={1310}>
        <Girl w={400} {...GIRL} oily={lin(t, 8.0, 9.6)} expr={t > 9.5 ? 'disgust' : 'neutral'} hands={[{t: 0, L: HAND.downL, R: HAND.downR}, {t: 9.4, L: HAND.downL, R: HAND.cheekR}]} />
      </Ch>
      <NumHead n={1} text="MUKA BERMINYAK" at={6.4} color="#E8A93A" />
    </Scene4>
  );
};

// wash → hours later → oily again
const C4 = () => {
  const t = useSec();
  const washing = t > 12.2 && t < 13.6;
  return (
    <Scene4 {...sc('c4')} cam="in" amt={0.6} punch={[15.28]}>
      <Room kind="bath" />
      {washing && <Splash t0={12.25} />}
      <Ch x={200} w={420} ground={1300}>
        <Girl w={420} {...GIRL} oily={t < 13.0 ? 0.7 * (1 - lin(t, 12.3, 13.0)) : lin(t, 14.6, 15.7)} expr={t > 15.3 ? 'shock' : washing ? 'happy' : 'neutral'} hands={[{t: 0, L: HAND.downL, R: HAND.downR}, {t: 12.2, L: HAND.cheekL, R: HAND.cheekR}, {t: 13.6, L: HAND.downL, R: HAND.downR}, {t: 15.3, L: HAND.cheekL, R: HAND.cheekR}]} />
      </Ch>
      <Pop3 at={12.32} x={120} y={230}>
        <Pill text="CUCI MUKA ✓" color="green" size={46} />
      </Pop3>
      <Pop3 at={12.94} x={700} y={260}>
        <WallClock size={270} speed={14} t0={12.94} />
      </Pop3>
      <Pop3 at={14.6} x={720} y={620}>
        <OilMeter t0={14.6} t1={15.8} size={240} />
      </Pop3>
      <Pop3 at={15.28} x={420} y={1150}>
        <Pill text="BERMINYAK BALIK!" color="red" size={44} />
      </Pop3>
    </Scene4>
  );
};

// pore on the clinic monitor: oil + dead cells → clog → pimple
const C5 = () => (
  <Scene4 {...sc('c5')} cam="in" amt={0.5}>
    <ClinicMonitor>
      <div style={{position: 'absolute', left: -70, top: 40, transform: 'scale(0.82)', transformOrigin: '0 0'}}>
        <Pore sebumAt={16.7} cellsAt={19.96} clogAt={22.36} pimpleAt={24.76} />
      </div>
    </ClinicMonitor>
    <Pop3 at={16.7} x={100} y={300}>
      <Pill text="MINYAK" color="white" size={42} />
    </Pop3>
    <Pop3 at={19.96} x={620} y={300}>
      <Pill text="SEL KULIT MATI" color="white" size={42} />
    </Pop3>
    <Pop3 at={22.36} x={330} y={1060}>
      <Pill text="PORI TERSUMBAT!" color="red" size={48} />
    </Pop3>
    <Pop3 at={24.76} x={380} y={1190}>
      <Pill text="JERAWAT" color="red" size={50} />
    </Pop3>
  </Scene4>
);

/* ---------- #2 no face wash before bed ---------- */
const C6 = () => {
  const t = useSec();
  const walk = lin(t, 26.1, 27.9);
  const fall = lin(t, 28.8, 29.3);
  return (
    <Scene4 {...sc('c6')} cam="in" amt={0.6} punch={[29.3]}>
      <BedRoom night dirt={0.2} />
      {fall === 0 ? (
        <div style={{position: 'absolute', left: -320 + walk * 740, top: 1290 - 615}}>
          <Girl w={300} guy outfit="kemeja" expr="sleepy" bag hands={[{t: 0, L: HAND.bagL, R: HAND.downR}]} />
        </div>
      ) : (
        <OnBed fall={fall}>
          <Girl w={300} guy outfit="kemeja" expr="sleepy" hands={[{t: 0, L: HAND.downL, R: HAND.downR}]} />
        </OnBed>
      )}
      {t > 29.5 && <Floaters kind="z" x={330} y={760} n={4} />}
      <NumHead n={2} text="MALAS CUCI MUKA" at={26.3} color="#7C5CD6" />
    </Scene4>
  );
};

// dust, sweat, oil, sunscreen, makeup all day
const C7 = () => (
  <Scene4 {...sc('c7')} cam="in" amt={0.6} oy={0.3}>
    <CityDay />
    <Ch x={260} w={560} ground={1360}>
      <Girl w={560} guy outfit="kemeja" expr="disgust" hands={[{t: 0, L: HAND.downL, R: HAND.downR}]} />
    </Ch>
    <Hits
      x={540}
      y={480}
      r={110}
      items={[
        {at: 32.82, kind: 'dust'},
        {at: 33.7, kind: 'sweat'},
        {at: 34.48, kind: 'oil'},
        {at: 35.3, kind: 'cream'},
        {at: 36.18, kind: 'cream'},
      ]}
    />
    {[
      ['HABUK', 32.82, 60, 260],
      ['PELUH', 33.7, 720, 300],
      ['MINYAK', 34.48, 40, 640],
      ['SUNSCREEN', 35.3, 650, 680],
      ['MAKEUP', 36.18, 360, 160],
    ].map(([txt, at, x, y]) => (
      <Pop3 key={txt as string} at={at as number} x={x as number} y={y as number}>
        <Pill text={txt as string} color="white" size={40} />
      </Pop3>
    ))}
    <Pop3 at={37.28} x={300} y={1190}>
      <Pill text="MELEKAT DI MUKA" color="red" size={46} />
    </Pop3>
  </Scene4>
);

// home, sleep without washing → skin acts up
const C8 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('c8')} cam="in" amt={0.8} ox={0.4} oy={0.5} punch={[43.72]}>
      <BedRoom night dirt={0.3} />
      <OnBed>
        <Girl w={300} guy outfit="kemeja" expr={t > 43.7 ? 'pain' : 'sleepy'} pimples={{at: 43.72, n: 6, gap: 0.12}} hands={[{t: 0, L: HAND.downL, R: HAND.downR}]} />
      </OnBed>
      <Blanket up={1} />
      <Floaters kind="z" x={330} y={760} n={4} />
      <Pop3 at={40.92} x={640} y={250}>
        <NoWash size={260} />
      </Pop3>
      <Pop3 at={39.96} x={90} y={300}>
        <Pill text="TERUS TIDUR" color="navy" size={46} />
      </Pop3>
      <Pop3 at={43.72} x={300} y={1200}>
        <Pill text="KULIT BUAT HAL!" color="red" size={50} />
      </Pop3>
    </Scene4>
  );
};

/* ---------- #3 switching skincare ---------- */
const VanityGirl: React.FC<{expr?: 'neutral' | 'think' | 'pain' | 'happy' | 'shock'; blush?: boolean; pimples?: {at: number; n: number; gap?: number}; swell?: number}> = ({expr = 'happy', blush, pimples, swell}) => (
  <Ch x={360} w={360} ground={1185}>
    <Girl w={360} {...GIRL} expr={expr} blush={blush} pimples={pimples} swell={swell} hands={[{t: 0, L: HAND.downL, R: HAND.chinR}]} />
  </Ch>
);
const C9 = () => (
  <Scene4 {...sc('c9')} cam="in" amt={0.7}>
    <VanityRoom>
      <VanityGirl expr="happy" />
    </VanityRoom>
    <NumHead n={3} text="SUKA TUKAR SKINCARE" at={45.7} color="#E8467A" y={120} />
  </Scene4>
);

// product A → B → C (+ review)
const ABC: [string, string, string, number][] = [
  ['A', '#B8E0FF', '#3A7BD5', 49.68],
  ['B', '#FFF1A8', '#E8A93A', 51.26],
  ['C', '#E2D4FF', '#7C5CD6', 53.46],
];
const C10 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('c10')} cam="out" amt={0.6}>
      <VanityRoom>
        <VanityGirl expr={t > 53.9 ? 'shock' : 'happy'} />
      </VanityRoom>
      {ABC.map(([l, c, cap, at], i) => {
        const next = ABC[i + 1]?.[3] ?? 999;
        const out = lin(t, next, next + 0.3);
        return (
          <Pop3 key={l} at={at} x={130 + i * 300} y={330 + out * 120}>
            <div style={{opacity: 1 - out * 0.6, transform: `rotate(${(i - 1) * 6 + Math.sin(t * 3 + i) * 3}deg) scale(${1 - out * 0.3})`}}>
              <Bottle c={c} cap={cap} w={150} h={260} label={l} />
            </div>
          </Pop3>
        );
      })}
      <Pop3 at={52.82} x={790} y={720}>
        <div style={{transform: 'rotate(8deg)'}}>
          <PhoneScroll w={240} />
        </div>
      </Pop3>
      <Pop3 at={52.82} x={760} y={640}>
        <Pill text="REVIEW!" color="red" size={40} />
      </Pop3>
      <Pop3 at={54.54} x={80} y={170}>
        <Pill text="BELI LAGI!" color="navy" size={46} />
      </Pop3>
    </Scene4>
  );
};

// not all skincare suits you → irritated
const C11 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('c11')} cam="in" amt={0.7} punch={[61.02]}>
      <VanityRoom>
        <VanityGirl expr={t > 61 ? 'pain' : 'think'} blush={t > 61} swell={lin(t, 61.0, 62.0) * 0.8} pimples={{at: 61.1, n: 6, gap: 0.12}} />
      </VanityRoom>
      {Array.from({length: 7}, (_, i) => (
        <Pop3 key={i} at={62.58 + i * 0.12} x={i % 2 ? 760 + ((i * 53) % 180) : 50 + ((i * 71) % 200)} y={300 + ((i * 89) % 420)}>
          <div style={{transform: `rotate(${(i % 3) * 12 - 12}deg)`}}>
            <Bottle c={['#FFB3C7', '#B8E0FF', '#FFF1A8', '#C9F2C7', '#E2D4FF', '#FFD9B8', '#FFC2E6'][i]} cap="#9AA6B2" w={80} h={140} />
          </div>
        </Pop3>
      ))}
      <Pop3 at={56.62} x={150} y={160}>
        <Pill text="BUKAN SEMUA SESUAI" color="navy" size={46} />
      </Pop3>
      <Pop3 at={61.02} x={630} y={1150}>
        <Pill text="IRRITATED!" color="red" size={50} />
      </Pop3>
    </Scene4>
  );
};

/* ---------- #4 pillowcase ---------- */
const C12 = () => (
  <Scene4 {...sc('c12')} cam="in" amt={1.0} ox={0.4} oy={0.5}>
    <BedRoom night={false} dirt={0.9} />
    <Pop3 at={65.66} x={170} y={760}>
      <div style={{transform: 'rotate(-4deg)'}}>
        <Pillow dirt={0.95} w={740} />
      </div>
    </Pop3>
    <NumHead n={4} text="SARUNG BANTAL JARANG TUKAR" at={64.84} color="#3A7BD5" />
    <Pop3 at={66.44} x={600} y={1190}>
      <Pill text="DAH HITAM!" color="red" size={48} />
    </Pop3>
  </Scene4>
);

// same pillow every night: hair oil, sweat, dirt
const DAYS = ['ISNIN', 'SELASA', 'RABU', 'KHAMIS', 'JUMAAT', 'SABTU', 'AHAD'];
const C13 = () => {
  const t = useSec();
  const day = DAYS[Math.min(6, Math.max(0, Math.floor((t - 70.5) / 0.4)))];
  return (
    <Scene4 {...sc('c13')} cam="in" amt={0.6} ox={0.4} oy={0.5}>
      <BedRoom night dirt={0.15 + lin(t, 73.92, 77.6) * 0.8} />
      <OnBed>
        <Girl w={300} guy outfit="pajama" expr="sleepy" hands={[{t: 0, L: HAND.downL, R: HAND.downR}]} />
      </OnBed>
      <Blanket />
      <Hits
        x={415}
        y={880}
        r={90}
        items={[
          {at: 73.92, kind: 'oil'},
          {at: 75.0, kind: 'sweat'},
          {at: 75.76, kind: 'dust'},
        ]}
      />
      <Pop3 at={67.82} x={110} y={250}>
        <Pill text="RAMAI TAK PERASAN!" color="navy" size={46} />
      </Pop3>
      <Pop3 at={70.5} x={720} y={620}>
        <DayCal day={day} sub="MALAM" color="#3A7BD5" size={240} />
      </Pop3>
      {[
        ['MINYAK RAMBUT', 73.92, 560, 400],
        ['PELUH', 75.0, 60, 520],
        ['KOTORAN', 75.76, 120, 400],
      ].map(([txt, at, x, y]) => (
        <Pop3 key={txt as string} at={at as number} x={x as number} y={y as number}>
          <Pill text={txt as string} color="white" size={38} />
        </Pop3>
      ))}
    </Scene4>
  );
};

const C14 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('c14')} cam="in" amt={0.6}>
      <Laundry dirt={0.9 * (1 - lin(t, 80.4, 81.9))} spin={t > 80.4 ? 1 : 0.2} />
      <Pop3 at={79.74} x={180} y={260}>
        <Pill text="TUKAR" color="green" size={52} />
      </Pop3>
      <Pop3 at={80.46} x={600} y={260}>
        <Pill text="BASUH" color="green" size={52} />
      </Pop3>
      <Pop3 at={81.86} x={320} y={1360}>
        <Pill text="SELALU ✓" color="navy" size={48} />
      </Pop3>
      {t > 81.5 && <Floaters kind="sparkle" x={540} y={980} n={8} />}
    </Scene4>
  );
};

/* ---------- #5 squeezing pimples (in the car, rear-view mirror) ---------- */
const MirrorGuy: React.FC = () => {
  const t = useSec();
  return (
    <div style={{position: 'absolute', left: -34, top: -165}}>
      <Girl w={700} guy outfit="kemeja" expr={t > 86.2 && t < 87.9 ? 'shock' : 'pain'} pimples={{at: 82.5, n: 3, gap: 0.2}} hands={[{t: 0, L: HAND.downL, R: HAND.downR}, {t: 84.26, L: HAND.cheekL, R: HAND.cheekR}, {t: 86.2, L: HAND.downL, R: HAND.downR}, {t: 89.6, L: HAND.cheekL, R: HAND.cheekR}]} />
    </div>
  );
};
const C15 = () => (
  <Scene4 {...sc('c15')} cam="in" amt={0.7} oy={0.2} punch={[86.22]}>
    <CarInside>
      <MirrorGuy />
    </CarInside>
    <NumHead n={5} text="SUKA PICIT JERAWAT" at={82.5} color={'#E8463A'} y={600} />
    <Pop3 at={86.22} x={620} y={1090}>
      <Pill text="KANTOI!" color="red" size={56} />
    </Pop3>
    <Pop3 at={89.56} x={80} y={1090}>
      <Pill text="TANGAN GATAL…" color="white" size={42} />
    </Pop3>
  </Scene4>
);

// whitehead → squeeze → red → inflamed → scar → don't touch
const C16 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('c16')} cam="in" amt={0.5} punch={[101.3]}>
      <CarInside mirrorK={0.8}>
        <MirrorGuy />
      </CarInside>
      <G x={140} y={560}>
        <Magnifier size={800}>
          <div style={{marginTop: 120}}>
            <Whitehead squeezeAt={95.94} redAt={97.78} scarAt={100.64} size={1000} />
          </div>
        </Magnifier>
      </G>
      <Pop3 at={92.8} x={640} y={440}>
        <Pill text="MATA PUTIH" color="white" size={42} />
      </Pop3>
      <Pop3 at={97.78} x={60} y={440}>
        <Pill text="MERAH" color="red" size={44} />
      </Pop3>
      <Pop3 at={98.52} x={60} y={540}>
        <Pill text="MERADANG" color="red" size={44} />
      </Pop3>
      <Pop3 at={100.64} x={760} y={540}>
        <Pill text="PARUT" color="red" size={44} />
      </Pop3>
      {t > 101.3 && (
        <Pop3 at={101.3} x={290} y={700}>
          <BigX size={500} />
        </Pop3>
      )}
      <Pop3 at={102.36} x={230} y={1180}>
        <Pill text="JANGAN USIK!" color="red" size={64} />
      </Pop3>
    </Scene4>
  );
};

/* ---------- 1:44 the product ---------- */
const C17 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('c17')} cam="in" amt={0.7} punch={[107.86]}>
      <BathShelf />
      {t < 107.6 ? (
        <Ch x={330} w={400} ground={1290}>
          <Girl w={400} {...GIRL} expr="sad" pimples={{at: 0, n: 7}} hands={[{t: 0, L: HAND.cheekL, R: HAND.downR}]} />
        </Ch>
      ) : (
        <G x={540 - (1000 * PW) / 2} y={270}>
          <ProductTilt h={1000} from={107.6} />
        </G>
      )}
      <Pop3 at={105.16} x={240} y={220} until={107.6}>
        <Pill text="STRUGGLE JERAWAT?" color="navy" size={48} />
      </Pop3>
      <Pop3 at={108.49} x={120} y={140}>
        <Pill text="Y.O.U ACNEPLUS" color="green" size={60} />
      </Pop3>
      <Pop3 at={109.74} x={180} y={1180}>
        <Pill text="SPOT CARE PRO SERUM" color="white" size={48} />
      </Pop3>
    </Scene4>
  );
};

const C18 = () => (
  <Scene4 {...sc('c18')} cam="in" amt={0.5}>
    <ClinicMonitor>
      <G x={60} y={150}>
        <ProductTilt h={640} from={110.8} />
      </G>
    </ClinicMonitor>
    <Pop3 at={111.94} x={330} y={330}>
      <IngChip5 name="4% Niacinamide" color="#33B25B" icon="drop" />
    </Pop3>
    <Pop3 at={113.94} x={330} y={560}>
      <IngChip5 name="Centella" color="#5DBB63" icon="leaf" />
    </Pop3>
    <Pop3 at={114.86} x={330} y={790}>
      <IngChip5 name="Acnextract™" color="#3A7BD5" icon="shield" />
    </Pop3>
  </Scene4>
);

const C19 = () => (
  <Scene4 {...sc('c19')} cam="in" amt={0.6}>
    <BathShelf />
    <Ch x={40} w={400} ground={1300}>
      <Girl w={400} {...GIRL} expr="happy" holdR="product" bounce={0.3} hands={[{t: 0, L: HAND.hipL, R: HAND.phoneR}]} />
    </Ch>
    {[
      ['KULIT MUDAH BERJERAWAT', 117.54, 320],
      ['KAWAL MINYAK', 119.62, 500],
      ['TENANGKAN KULIT', 121.74, 680],
    ].map(([txt, at, y], i) => (
      <Pop3 key={txt as string} at={at as number} x={420} y={y as number}>
        <Pill text={`✓ ${txt}`} color={i === 1 ? 'green' : 'white'} size={34} />
      </Pop3>
    ))}
    <Floaters kind="sparkle" x={760} y={900} n={6} />
  </Scene4>
);

const C20 = () => (
  <Scene4 {...sc('c20')} cam="in" amt={0.4}>
    <ClinicMonitor>
      <div style={{position: 'absolute', left: -46, top: -40, transform: 'scale(1.0)', transformOrigin: '0 0'}}>
        <ActionWheel
          t0={124.82}
          items={[
            {at: 128.6, text: 'Unclog pores'},
            {at: 129.82, text: 'Kurangkan minyak'},
            {at: 132.18, text: 'Kurangkan keradangan'},
            {at: 133.76, text: 'Kuatkan skin barrier'},
          ]}
        />
      </div>
    </ClinicMonitor>
    <Pop3 at={127.18} x={340} y={1220}>
      <Pill text="ANTARANYA…" color="navy" size={46} />
    </Pop3>
  </Scene4>
);

// who it's for → routine
const C21 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('c21')} cam="in" amt={0.6}>
      <MirrorRoom />
      <Ch x={40} w={360} ground={1290}>
        <Girl w={360} {...GIRL} oily={t < 141 ? 0.8 : 0} pimples={{at: 139.84, n: 5, gap: 0.12}} clearAt={141.3} expr={t > 141.3 ? 'happy' : 'think'} holdR={t > 141.3 ? 'product' : 'none'} hands={[{t: 0, L: HAND.downL, R: HAND.chinR}, {t: 141.3, L: HAND.hipL, R: HAND.phoneR}]} />
      </Ch>
      {[
        ['MUKA CEPAT BERMINYAK', 136.56, 250],
        ['PORI MUDAH TERSUMBAT', 137.58, 400],
        ['SELALU NAIK JERAWAT', 139.84, 550],
      ].map(([txt, at, y]) => (
        <Pop3 key={txt as string} at={at as number} x={410} y={y as number}>
          <Pill text={`✓ ${txt}`} color="white" size={34} />
        </Pop3>
      ))}
      <Pop3 at={142.28} x={380} y={760}>
        <div style={{transform: 'scale(0.82)', transformOrigin: '0 0'}}>
          <RoutineWeek t0={142.4} />
        </div>
      </Pop3>
    </Scene4>
  );
};

// not overnight; be consistent
const C22 = () => {
  const t = useSec();
  const d = Math.min(6, Math.max(0, Math.floor((t - 148.2) / 0.35)));
  return (
    <Scene4 {...sc('c22')} cam="in" amt={0.6}>
      <BedRoom night={false} dirt={0} />
      <Ch x={120} w={360} ground={1300}>
        <Girl w={360} {...GIRL} expr={t > 148 ? 'happy' : 'think'} holdR="product" pimples={{at: 0, n: 6}} clearAt={148.6} hands={[{t: 0, L: HAND.downL, R: HAND.phoneR}]} />
      </Ch>
      <Pop3 at={144.86} x={100} y={230}>
        <Pill text="BUKAN SEKALI PAKAI TERUS HILANG" color="red" size={38} />
      </Pop3>
      <Pop3 at={148.18} x={620} y={620}>
        <DayCal day={`HARI ${d + 1}`} sub="KONSISTEN" color="#33B25B" size={280} />
      </Pop3>
      <Pop3 at={149.92} x={470} y={1060}>
        <Pill text="SESUAI DENGAN KULIT?" color="navy" size={34} />
      </Pop3>
    </Scene4>
  );
};

const C23 = () => (
  <Scene4 {...sc('c23')} cam="in" amt={0.5} punch={[156.72]}>
    <Room kind="store" />
    <G x={150} y={300}>
      <ProductTilt h={960} from={152.3} />
    </G>
    <Pop3 at={153.34} x={120} y={150}>
      <Pill text="Y.O.U ACNEPLUS" color="green" size={60} />
    </Pop3>
    <Pop3 at={156.72} x={600} y={640}>
      <BeliBag size={340} />
    </Pop3>
    <Pop3 at={157.2} x={720} y={1010}>
      <DownArrow />
    </Pop3>
  </Scene4>
);

/* ---------- SFX: only the user's uploaded sounds, sparingly ---------- */
// acne/sfx = pop/click, sfx2 = impact hit, sfx4 = big swoosh
const SFX: [string, number, number?][] = [
  ['acne/sfx', 6.4, 0.6], // #1
  ['acne/sfx', 26.3, 0.6], // #2
  ['acne/sfx2', 29.3, 0.5], // flops onto bed
  ['acne/sfx', 45.7, 0.6], // #3
  ['acne/sfx', 64.84, 0.6], // #4
  ['acne/sfx', 82.5, 0.6], // #5
  ['acne/sfx2', 101.3, 0.55], // jangan usik
  ['acne/sfx4', 107.86, 0.6], // product reveal
  ['acne/sfx', 124.82, 0.6], // 6 tindakan
  ['acne/sfx', 156.72, 0.8], // beg kuning
];

export const Acne5Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const scenes = [C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14, C15, C16, C17, C18, C19, C20, C21, C22, C23];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {scenes.map((C, i) => (
        <C key={i} />
      ))}
      <Vignette k={0.25} />
      <Caption3 words={words} good={GOOD} bad={BAD} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('acne5/voice.mp3')} />
      {SFX.map(([f, s, v], i) => (
        <Sequence key={`s${i}`} from={Math.round(s * 30)} durationInFrames={110}>
          <Audio src={staticFile(`${f}.mp3`)} volume={v ?? 0.6} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
