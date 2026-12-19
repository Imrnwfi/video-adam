// Dengenio — Style 3 (oyster_crabb): "5 tanda hormon kortisol tinggi" → DENGENIO Adaptogens Drink Mix.
// Full backdrops in every scene (rooms, office, kitchen, park, clinic, store), everything moves.
// Claims stay as the voiceover words them ("dikaitkan", "dipasarkan", "seperti ditunjukkan pada produk")
// and the "bukan ubat" disclaimer is shown. Only the user's uploaded SFX, sparingly.
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile} from 'remotion';
import {Girl, HAND} from './s3/Girl';
import {BeliBag, DownArrow, Gauge, QMark} from './s3/art-mg';
import {Caption3, Handle3, Pill, Pop3, Room, W3, useSec} from './s3/ui3';
import {Enter, Scene4, Vignette} from './s3/cam';
import {Battery, BenefitIcon, CeilingPOV, Floaters, Park, ThoughtBubbles, WallClock} from './s3/broll';
import {FiveCards, NightClock} from './s3/art-acne';
import {LivingRoom, Scribble, Sofa} from './s3/art-alltou';
import {BedRoom, Blanket, NumHead, OnBed} from './s3/art-acne5';
import {CrossTag, IngRow, LemonadeGlass, PhoneMsg, PourGlass, Prod, ReadLoop, SACHET_ASP, SachetFan} from './s3/art-dengenio';
import captions from './captions-dengenio.json';

export const DENGENIO_S = 185.0;
const words = captions as W3[];

const GOOD = new Set(['dengenio', 'adaptogens', 'drink', 'mix', 'magnesium', 'glycinate', 'ashwagandha', 'l-theanine', 'vitamin', 'd3', 'raspberry', 'lemonade', 'calm', 'focus', 'relaxation', 'support', '400mg', '300mg', '100mg', '1000', 'iu', '20', 'senang', 'kuning', 'doktor']);
const BAD = new Set(['kortisol', 'penat', 'stres', 'annoyed', 'marah', 'sedih', 'melayang', 'tekanan', 'ganggu', 'malas', 'ubat', 'anxiety', 'insomnia', 'lelap', 'berat', 'habis']);

const G: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => <div style={{position: 'absolute', left: x, top: y}}>{children}</div>;
const Ch: React.FC<{x: number; w: number; ground?: number; children: React.ReactNode}> = ({x, w, ground = 1250, children}) => <div style={{position: 'absolute', left: x, top: ground - 2 * w}}>{children}</div>;
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const SACHET = {holdR: 'product' as const, product: 'dengenio/sachet.png', productAsp: SACHET_ASP};

type S = {from: number; to: number; enter?: Enter};
const SC: Record<string, S> = {
  d1: {from: 0, to: 3.68, enter: 'iris'},
  d2: {from: 3.68, to: 6.98, enter: 'zoom'},
  d3: {from: 6.98, to: 12.54, enter: 'flash'},
  d4: {from: 12.54, to: 21.08, enter: 'zoom'},
  d5: {from: 21.08, to: 24.68, enter: 'whip'},
  d6: {from: 24.68, to: 31.5, enter: 'flash'},
  d7: {from: 31.5, to: 41.64, enter: 'whipL'},
  d8: {from: 41.64, to: 52.32, enter: 'flash'},
  d9: {from: 52.32, to: 56.24, enter: 'zoom'},
  d10: {from: 56.24, to: 62.2, enter: 'flash'},
  d11: {from: 62.2, to: 70.74, enter: 'slide'},
  d12: {from: 70.74, to: 77.24, enter: 'flash'},
  d13: {from: 77.24, to: 84.6, enter: 'zoom'},
  d14: {from: 84.6, to: 91.06, enter: 'whip'},
  d15: {from: 91.06, to: 100.56, enter: 'slide'},
  d16: {from: 100.56, to: 105.02, enter: 'flash'},
  d17: {from: 105.02, to: 113.3, enter: 'zoom'},
  d18: {from: 113.3, to: 132.84, enter: 'whip'},
  d19: {from: 132.84, to: 145.18, enter: 'slide'},
  d20: {from: 145.18, to: 151.96, enter: 'zoom'},
  d21: {from: 151.96, to: 159.9, enter: 'whipL'},
  d22: {from: 159.9, to: 165.52, enter: 'zoom'},
  d23: {from: 165.52, to: 171.32, enter: 'flash'},
  d24: {from: 171.32, to: 178.8, enter: 'slide'},
  d25: {from: 178.8, to: DENGENIO_S + 1, enter: 'flash'},
};
const sc = (k: string) => SC[k];
const GIRL = {glam: true, outfit: 'casual' as const};

/* ---------- 0:00 hook ---------- */
const D1 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('d1')} cam="in" amt={0.9}>
      <Room kind="office" />
      <Ch x={120} w={380} ground={1300}>
        <Girl w={380} {...GIRL} expr="pain" sweat={0.5} hands={[{t: 0, L: HAND.cheekL, R: HAND.cheekR}]} />
      </Ch>
      <G x={560} y={560}>
        <div style={{transform: 'scale(1.8)', transformOrigin: '0 0'}}>
          <Gauge p={0.2 + lin(t, 0.6, 2.8) * 0.75 + Math.sin(t * 20) * 0.02} />
        </div>
      </G>
      <Pop3 at={0.3} x={130} y={200}>
        <Pill text="5 TANDA KORTISOL TINGGI" color="red" size={50} />
      </Pop3>
    </Scene4>
  );
};

const D2 = () => (
  <Scene4 {...sc('d2')} cam="out" amt={0.8}>
    <Room kind="bedroomDay" />
    <G x={160} y={300}>
      <FiveCards t0={3.7} hl={4.3} />
    </G>
    <Pop3 at={5.1} x={250} y={1190}>
      <Pill text="RAMAI ADA TANDA NI!" color="red" size={48} />
    </Pop3>
  </Scene4>
);

/* ---------- #1 can't sleep ---------- */
const D3 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('d3')} cam="in" amt={0.6}>
      <BedRoom night dirt={0} />
      <OnBed>
        <Girl w={300} {...GIRL} outfit="pajama" expr={t > 11 ? 'sleepy' : 'neutral'} hands={[{t: 0, L: HAND.downL, R: HAND.downR}]} />
      </OnBed>
      <Blanket />
      <NumHead n={1} text="SUSAH NAK TIDUR" at={7.0} color="#7C5CD6" />
      <Pop3 at={11.5} x={620} y={620}>
        <Pill text="PENAT GILA…" color="white" size={42} />
      </Pop3>
    </Scene4>
  );
};

// eyes wide open, tossing, 2 a.m.
const D4 = () => {
  const t = useSec();
  const toss = t > 16.46 && t < 18.2 ? Math.sin((t - 16.46) * 7) * 10 : 0;
  return (
    <Scene4 {...sc('d4')} cam="in" amt={0.7} punch={[19.68]}>
      <BedRoom night dirt={0} />
      <div style={{position: 'absolute', inset: 0, transform: `rotate(${toss * 0.3}deg)`, transformOrigin: '600px 1000px'}}>
        <OnBed>
          <Girl w={300} {...GIRL} outfit="pajama" expr={t > 19.6 ? 'shock' : 'neutral'} look={Math.sin(t * 2)} hands={[{t: 0, L: HAND.downL, R: HAND.downR}]} />
        </OnBed>
      </div>
      <Blanket />
      <Pop3 at={14.54} x={90} y={250}>
        <Pill text="MATA TAK LELAP" color="navy" size={46} />
      </Pop3>
      <Pop3 at={16.62} x={540} y={1170}>
        <Pill text="PUSING KIRI KANAN" color="white" size={38} />
      </Pop3>
      <Pop3 at={18.46} x={80} y={560}>
        <NightClock text={t > 19.68 ? '2:00' : '1:47'} />
      </Pop3>
    </Scene4>
  );
};

// stress disturbs sleep
const D5 = () => (
  <Scene4 {...sc('d5')} cam="in" amt={0.6}>
    <CeilingPOV />
    <ThoughtBubbles
      items={[
        {at: 21.1, text: 'Kerja esok…', x: 120, y: 360, pop: 999},
        {at: 21.6, text: 'Bil belum bayar', x: 560, y: 520, pop: 999},
        {at: 22.2, text: 'Deadline!', x: 200, y: 940, pop: 999},
      ]}
    />
    <Pop3 at={22.46} x={180} y={1150}>
      <Pill text="STRES GANGGU TIDUR" color="red" size={48} />
    </Pop3>
  </Scene4>
);

/* ---------- #2 tired fast ---------- */
const D6 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('d6')} cam="in" amt={0.6}>
      <BedRoom night={false} dirt={0} />
      <OnBed fall={1 - lin(t, 28.1, 28.6) * 0.0}>
        <Girl w={300} {...GIRL} outfit="pajama" expr="sleepy" hands={[{t: 0, L: HAND.downL, R: HAND.downR}]} />
      </OnBed>
      <Blanket up={1 - lin(t, 28.2, 28.8) * 0.6} />
      <NumHead n={2} text="CEPAT SANGAT PENAT" at={24.7} color="#E8A93A" />
      <Pop3 at={28.18} x={640} y={640}>
        <Battery t0={28.4} t1={30.6} from={0.5} to={0.15} w={300} />
      </Pop3>
      <Pop3 at={30.54} x={160} y={1170}>
        <Pill text="MACAM TAK CUKUP REHAT" color="white" size={40} />
      </Pop3>
    </Scene4>
  );
};

// at work: heavy, energy runs out — not lazy
const D7 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('d7')} cam="in" amt={0.6}>
      <Room kind="office" />
      <Ch x={100} w={380} ground={1300}>
        <Girl w={380} {...GIRL} expr={t > 37.9 ? 'down' : 'sleepy'} hands={[{t: 0, L: HAND.downL, R: HAND.chinR}]} />
      </Ch>
      <G x={600} y={560}>
        <Battery t0={33.7} t1={34.9} from={0.4} to={0.05} w={340} />
      </G>
      <Pop3 at={32.98} x={560} y={300}>
        <Pill text="RASA BERAT" color="red" size={46} />
      </Pop3>
      <Pop3 at={36.26} x={90} y={230}>
        <div style={{position: 'relative'}}>
          <Pill text="MALAS?" color="white" size={46} />
          {t > 36.8 && <div style={{position: 'absolute', left: -6, right: -6, top: '46%', height: 9, background: '#E8463A', borderRadius: 4}} />}
        </div>
      </Pop3>
      <Pop3 at={39.34} x={420} y={1150}>
        <Pill text="PERLU REHAT BERKUALITI" color="green" size={36} />
      </Pop3>
    </Scene4>
  );
};

/* ---------- #3 mood swings ---------- */
const MOOD: [number, string, 'disgust' | 'happy' | 'angry' | 'sad', 'red' | 'green' | 'navy' | 'white'][] = [
  [46.4, 'ANNOYED', 'disgust', 'white'],
  [47.66, 'OKEY', 'happy', 'green'],
  [49.1, 'MARAH', 'angry', 'red'],
  [51.12, 'SEDIH', 'sad', 'navy'],
];
const D8 = () => {
  const t = useSec();
  const cur = [...MOOD].reverse().find((m) => t >= m[0]);
  return (
    <Scene4 {...sc('d8')} cam="in" amt={0.6} punch={[49.1]}>
      <LivingRoom />
      <Ch x={330} w={400} ground={1300}>
        <Girl w={400} {...GIRL} expr={cur ? cur[2] : 'neutral'} bounce={cur?.[2] === 'happy' ? 0.5 : 0} hands={[{t: 0, L: HAND.downL, R: HAND.downR}, {t: 49.1, L: HAND.hipL, R: HAND.hipR}, {t: 51.1, L: HAND.cheekL, R: HAND.cheekR}]} />
      </Ch>
      <NumHead n={3} text="EMOSI TAK MENENTU" at={41.7} color="#E8467A" />
      {MOOD.map(([at, txt, , c], i) => (
        <Pop3 key={txt} at={at} x={i % 2 ? 700 : 60} y={620 + Math.floor(i / 2) * 260}>
          <Pill text={txt} color={c} size={44} />
        </Pop3>
      ))}
    </Scene4>
  );
};

const D9 = () => (
  <Scene4 {...sc('d9')} cam="in" amt={0.9}>
    <LivingRoom />
    <Ch x={330} w={420} ground={1320}>
      <Girl w={420} {...GIRL} expr="angry" sweat={0.4} hands={[{t: 0, L: HAND.cheekL, R: HAND.cheekR}]} />
    </Ch>
    <G x={430} y={300}>
      <Scribble at={52.5} size={240} />
    </G>
    <Pop3 at={54.34} x={170} y={1160}>
      <Pill text="SUSAH NAK DIKAWAL" color="red" size={48} />
    </Pop3>
  </Scene4>
);

/* ---------- #4 can't focus ---------- */
const D10 = () => (
  <Scene4 {...sc('d10')} cam="in" amt={0.6}>
    <Room kind="office" />
    <Ch x={80} w={380} ground={1300}>
      <Girl w={380} {...GIRL} expr="think" look={1} hands={[{t: 0, L: HAND.downL, R: HAND.chinR}]} />
    </Ch>
    <NumHead n={4} text="SUSAH NAK FOKUS" at={56.3} color="#3A7BD5" />
    <ThoughtBubbles
      items={[
        {at: 61.02, text: 'Makan apa nanti?', x: 470, y: 620, pop: 999},
        {at: 61.4, text: 'Eh, lupa nak…', x: 520, y: 860, pop: 999},
      ]}
    />
  </Scene4>
);

const D11 = () => (
  <Scene4 {...sc('d11')} cam="in" amt={0.5}>
    <Room kind="office" />
    <G x={120} y={330}>
      <ReadLoop t0={62.3} w={560} />
    </G>
    <Pop3 at={64.66} x={600} y={260}>
      <Pill text="TAK MASUK!" color="red" size={46} />
    </Pop3>
    <Pop3 at={67.1} x={700} y={760}>
      <WallClock size={260} speed={10} t0={67.1} />
    </Pop3>
    <Pop3 at={69.44} x={250} y={1170}>
      <Pill text="OTAK RASA PENUH" color="navy" size={48} />
    </Pop3>
  </Scene4>
);

/* ---------- #5 stressed over small things ---------- */
const D12 = () => (
  <Scene4 {...sc('d12')} cam="in" amt={0.6}>
    <LivingRoom />
    <Ch x={190} w={300} ground={1284}>
      <Girl w={300} {...GIRL} expr="pain" hands={[{t: 0, L: HAND.downL, R: HAND.chinR}]} />
    </Ch>
    <Sofa y={1080} />
    <NumHead n={5} text="ASYIK RASA STRES" at={70.8} color="#E8463A" />
    <Pop3 at={75.32} x={520} y={760}>
      <Pill text="RAMAI PERNAH RASA!" color="white" size={40} />
    </Pop3>
  </Scene4>
);

// one work message → ten scenarios
const D13 = () => {
  const t = useSec();
  const n = Math.min(10, Math.max(0, Math.floor((t - 79.3) / 0.45) + 1));
  return (
    <Scene4 {...sc('d13')} cam="in" amt={0.6}>
      <LivingRoom />
      <Ch x={60} w={300} ground={1284}>
        <Girl w={300} {...GIRL} expr={t > 79.2 ? 'shock' : 'neutral'} holdR="phone" hands={[{t: 0, L: HAND.downL, R: HAND.phoneR}]} />
      </Ch>
      <Sofa y={1080} />
      <G x={600} y={240}>
        <PhoneMsg t0={78.2} w={360} />
      </G>
      {Array.from({length: n}, (_, i) => (
        <Pop3 key={i} at={79.3 + i * 0.45} x={40 + ((i * 197) % 520)} y={240 + ((i * 131) % 420)}>
          <QMark size={90} />
        </Pop3>
      ))}
      <Pop3 at={83.34} x={380} y={1150}>
        <Pill text={`${n} KEMUNGKINAN`} color="red" size={46} />
      </Pop3>
    </Scene4>
  );
};

// even resting, the mind keeps going
const D14 = () => (
  <Scene4 {...sc('d14')} cam="in" amt={0.6}>
    <LivingRoom />
    <Ch x={380} w={320} ground={1284}>
      <Girl w={320} {...GIRL} expr="down" hands={[{t: 0, L: HAND.downL, R: HAND.downR}]} />
    </Ch>
    <Sofa y={1080} />
    <ThoughtBubbles
      items={[
        {at: 88.28, text: 'Kerja', x: 140, y: 420, pop: 999},
        {at: 89.02, text: 'Duit', x: 640, y: 380, pop: 999},
        {at: 89.9, text: 'Macam-macam hal', x: 300, y: 640, pop: 999},
      ]}
    />
    <Pop3 at={85.72} x={90} y={230}>
      <Pill text="NAK REHAT PUN TAK BOLEH" color="navy" size={42} />
    </Pop3>
  </Scene4>
);

// don't self-diagnose; take care of stress, sleep, routine
const D15 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('d15')} cam="in" amt={0.5}>
      <Park />
      <Pop3 at={93.2} x={70} y={220}>
        <div style={{position: 'relative'}}>
          <Pill text="TERUS ANGGAP KORTISOL TINGGI" color="white" size={38} />
          {t > 93.9 && <div style={{position: 'absolute', left: -6, right: -6, top: '46%', height: 9, background: '#E8463A', borderRadius: 4}} />}
        </div>
      </Pop3>
      {(
        [
          ['stres', 'JAGA STRES', 97.88, 60],
          ['tidur', 'TIDUR', 98.72, 390],
          ['relaks', 'RUTIN HARIAN', 99.46, 720],
        ] as const
      ).map(([k, txt, at, x]) => (
        <Pop3 key={txt} at={at} x={x} y={560}>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, width: 300}}>
            <BenefitIcon kind={k} size={260} />
            <Pill text={txt} color="green" size={34} />
          </div>
        </Pop3>
      ))}
    </Scene4>
  );
};

/* ---------- 1:40 the product ---------- */
const D16 = () => (
  <Scene4 {...sc('d16')} cam="in" amt={0.7} punch={[102.6]}>
    <Room kind="kitchen" />
    <Floaters kind="sparkle" x={540} y={760} n={10} />
    <G x={540 - 340} y={360}>
      <Prod file="pouch" h={900} from={102.4} />
    </G>
    <Pop3 at={102.6} x={330} y={190}>
      <Pill text="DENGENIO" color="navy" size={64} />
    </Pop3>
    <Pop3 at={103.18} x={150} y={1200}>
      <Pill text="ADAPTOGENS DRINK MIX" color="white" size={50} />
    </Pop3>
  </Scene4>
);

const ING: [string, number, string][] = [
  ['Magnesium Glycinate', 108.5, '#7C9CE0'],
  ['Ashwagandha', 110.18, '#E8A93A'],
  ['L-Theanine', 111.26, '#5DBB63'],
  ['Vitamin D3', 112.26, '#FFD34A'],
];
const D17 = () => (
  <Scene4 {...sc('d17')} cam="in" amt={0.5}>
    <Room kind="kitchen" />
    <G x={60} y={260}>
      <Prod file="sachet" h={980} from={105.0} tilt={-6} />
    </G>
    <Pop3 at={107.0} x={380} y={200}>
      <Pill text="4 BAHAN / SACHET" color="red" size={46} />
    </Pop3>
    {ING.map(([n, at, c], i) => (
      <Pop3 key={n} at={at} x={360} y={360 + i * 200}>
        <span style={{display: 'inline-block', background: '#fff', border: '6px solid #1F2033', borderRadius: 999, padding: '14px 30px', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 44, color: '#1F2033', boxShadow: `inset 14px 0 0 ${c}, 0 8px 0 rgba(0,0,0,0.18)`}}>{n}</span>
      </Pop3>
    ))}
  </Scene4>
);

// each ingredient's role, as worded in the voiceover
const ROLE: [string, string, number, string][] = [
  ['Magnesium Glycinate', 'dikaitkan dengan relaxation support', 117.32, '#7C9CE0'],
  ['Ashwagandha', 'dipasarkan untuk sokongan keseimbangan kortisol', 120.74, '#E8A93A'],
  ['L-Theanine', 'dikaitkan dengan calm focus', 124.64, '#5DBB63'],
  ['Vitamin D3', 'menyokong kesihatan badan secara keseluruhan', 128.5, '#FFD34A'],
];
const D18 = () => (
  <Scene4 {...sc('d18')} cam="in" amt={0.4}>
    <Room kind="kitchen" />
    <Pop3 at={113.3} x={200} y={170}>
      <Pill text="PERANAN TERSENDIRI" color="navy" size={50} />
    </Pop3>
    {ROLE.map(([n, r, at, c], i) => (
      <Pop3 key={n} at={at} x={90} y={330 + i * 230}>
        <IngRow name={n} role={r} color={c} />
      </Pop3>
    ))}
  </Scene4>
);

const AMT: [string, string, number, string][] = [
  ['Ashwagandha', '400mg', 136.3, '#E8A93A'],
  ['L-Theanine', '300mg', 138.54, '#5DBB63'],
  ['Magnesium Glycinate', '100mg', 141.2, '#7C9CE0'],
  ['Vitamin D3', '1000 IU', 143.82, '#FFD34A'],
];
const D19 = () => (
  <Scene4 {...sc('d19')} cam="in" amt={0.4}>
    <Room kind="kitchen" />
    <G x={830} y={300}>
      <Prod file="sachet" h={600} tilt={8} />
    </G>
    <Pop3 at={133.0} x={60} y={180}>
      <Pill text="KANDUNGAN" color="navy" size={52} />
    </Pop3>
    {AMT.map(([n, a, at, c], i) => (
      <Pop3 key={n} at={at} x={50} y={330 + i * 200}>
        <div style={{transform: 'scale(0.82)', transformOrigin: '0 0'}}>
          <IngRow name={n} role="" color={c} amt={a} />
        </div>
      </Pop3>
    ))}
    <div style={{position: 'absolute', left: 0, right: 0, top: 1170, textAlign: 'center', fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 28, color: 'rgba(31,32,51,0.8)'}}>*Seperti ditunjukkan pada produk</div>
  </Scene4>
);

/* ---------- how to mix ---------- */
const D20 = () => (
  <Scene4 {...sc('d20')} cam="in" amt={0.6}>
    <Room kind="kitchen" />
    <G x={280} y={420}>
      <PourGlass t0={147.2} size={520} />
    </G>
    <Pop3 at={146.1} x={330} y={200}>
      <Pill text="SENANG BANCUR" color="green" size={52} />
    </Pop3>
    <Pop3 at={149.16} x={130} y={1200}>
      <Pill text="1 SACHET + 80–100ml AIR" color="white" size={44} />
    </Pop3>
  </Scene4>
);

const D21 = () => (
  <Scene4 {...sc('d21')} cam="in" amt={0.6}>
    <Room kind="kitchen" />
    <Ch x={40} w={380} ground={1300}>
      <Girl w={380} {...GIRL} expr="happy" bounce={0.4} hands={[{t: 0, L: HAND.hipL, R: HAND.mouthR}]} />
    </Ch>
    <G x={560} y={420}>
      <LemonadeGlass size={420} />
    </G>
    <Pop3 at={153.66} x={340} y={200}>
      <Pill text="RASPBERRY LEMONADE" color="red" size={44} />
    </Pop3>
    <Floaters kind="sparkle" x={760} y={700} n={6} />
  </Scene4>
);

const D22 = () => (
  <Scene4 {...sc('d22')} cam="in" amt={0.5}>
    <Room kind="kitchen" />
    <G x={40} y={250}>
      <SachetFan t0={160.3} />
    </G>
    <G x={540 - 190} y={880}>
      <Prod file="pouch" h={420} />
    </G>
    <Pop3 at={162.78} x={160} y={180}>
      <Pill text="MUDAH SIMPAN & BANCUR" color="green" size={44} />
    </Pop3>
  </Scene4>
);

/* ---------- disclaimer + see a doctor ---------- */
const D23 = () => (
  <Scene4 {...sc('d23')} cam="in" amt={0.5} punch={[167.3]}>
    <Room kind="kitchen" />
    <G x={620} y={420}>
      <Prod file="pouch" h={480} tilt={6} />
    </G>
    <Pop3 at={167.0} x={80} y={220}>
      <Pill text="BUKAN UBAT!" color="red" size={64} />
    </Pop3>
    {[
      ['Kortisol', 168.8, 80, 460],
      ['Anxiety', 169.74, 80, 640],
      ['Insomnia', 170.52, 80, 820],
    ].map(([txt, at, x, y]) => (
      <Pop3 key={txt as string} at={at as number} x={x as number} y={y as number}>
        <CrossTag text={txt as string} at={at as number} />
      </Pop3>
    ))}
  </Scene4>
);

const D24 = () => (
  <Scene4 {...sc('d24')} cam="in" amt={0.5}>
    <Room kind="clinic" />
    <Ch x={80} w={340} ground={1300}>
      <Girl w={340} {...GIRL} expr="think" hands={[{t: 0, L: HAND.downL, R: HAND.chinR}]} />
    </Ch>
    <Ch x={600} w={360} ground={1300}>
      <Girl w={360} outfit="doctor" expr="happy" talk hands={[{t: 0, L: HAND.downL, R: HAND.waveR}]} />
    </Ch>
    <Pop3 at={173.62} x={90} y={220}>
      <Pill text="MASALAH TIDUR / STRES?" color="navy" size={44} />
    </Pop3>
    <Pop3 at={177.4} x={200} y={360}>
      <Pill text="DAPATKAN NASIHAT DOKTOR" color="green" size={46} />
    </Pop3>
  </Scene4>
);

const D25 = () => (
  <Scene4 {...sc('d25')} cam="in" amt={0.5} punch={[183.1]}>
    <Room kind="store" />
    <G x={90} y={360}>
      <Prod file="pouch" h={700} from={178.8} />
    </G>
    <G x={640} y={300}>
      <Prod file="sachet" h={560} from={179.4} tilt={10} />
    </G>
    <Pop3 at={180.4} x={300} y={170}>
      <Pill text="DENGENIO" color="navy" size={60} />
    </Pop3>
    <Pop3 at={183.1} x={600} y={900}>
      <BeliBag size={300} />
    </Pop3>
    <Pop3 at={183.5} x={700} y={1200}>
      <DownArrow />
    </Pop3>
  </Scene4>
);

/* ---------- SFX: only the user's uploaded sounds, sparingly ---------- */
// sfx3 = pop/click, sfx2 = impact hit, sfx4 = big swoosh
const SFX: [string, number, number?][] = [
  ['sfx3', 7.0, 0.6], // #1
  ['sfx2', 19.68, 0.5], // 2 pagi
  ['sfx3', 24.7, 0.6], // #2
  ['sfx3', 41.7, 0.6], // #3
  ['sfx3', 56.3, 0.6], // #4
  ['sfx3', 70.8, 0.6], // #5
  ['sfx3', 78.2, 0.6], // work message
  ['sfx4', 102.6, 0.6], // product reveal
  ['sfx2', 167.0, 0.5], // bukan ubat
  ['sfx3', 183.1, 0.8], // beg kuning
];

export const DengenioVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const scenes = [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19, D20, D21, D22, D23, D24, D25];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {scenes.map((C, i) => (
        <C key={i} />
      ))}
      <Vignette k={0.25} />
      <Caption3 words={words} good={GOOD} bad={BAD} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('dengenio/voice.mp3')} />
      {SFX.map(([f, s, v], i) => (
        <Sequence key={`s${i}`} from={Math.round(s * 30)} durationInFrames={110}>
          <Audio src={staticFile(`dengenio/${f}.mp3`)} volume={v ?? 0.6} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
