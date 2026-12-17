// Hana — Style 4 (oyster_crabb): Nenek's super-nose kampung story (Daniel hides Aina in a bedroom,
// a rambutan treehouse, an old car, a padi store… kantoi), then the Hana Femme feminine mousse half:
// pH explainer, pink podium + petals, the two bottles, ingredients, doctor note, real shop card and
// buyer reviews, beg kuning. Characters are our own rig (src/s3/Girl.tsx); only the user's SFX, sparingly.
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Girl, HAND, HandKey} from './s3/Girl';
import {BeliBag, DownArrow} from './s3/art-mg';
import {F_SANS, INK, Pill, Pop3, Room, W3, useSec} from './s3/ui3';
import {Handle3} from './s3/ui3';
import {Enter, Scene4, Vignette} from './s3/cam';
import {Floaters, ThoughtBubbles} from './s3/broll';
import {Speech} from './s3/art-gosmell';
import {
  Bacteria,
  BigWord,
  Bilik,
  CarInside,
  CountUp,
  Door,
  Foam,
  HanaBottle,
  B_ASP,
  Ilus,
  IngChip,
  Motor,
  OldCar,
  Orchard,
  Petals,
  PhScale,
  PinkStage,
  Rinse,
  Shed,
  Shot,
  Soap,
  Speaker,
  Stor,
  StorDoor,
  TimeTag,
  Yard,
} from './s4/art-hana';
import captions from './captions-hana.json';

export const HANA_S = 156.4;
const words = captions as W3[];

/* ---------- Style 4 captions: 1–3 UPPERCASE words, centred, keyword yellow ---------- */
const KEY = new Set(
  'durian aina kotak telur kedap berdengkur speaker tersangkut motor tingkap rambutan pondok slipper pink hijau galah tuk kereta radio stor padi rahsia kembang-kempis kantoi miaw normal berasid beralkali bakteria hana femme mousse buih 200 ml period merah harian probiotik niacinamide ph luar doktor 22,900 4.9 beg kuning lidah buaya dandelion vitamin chamomile cranberry guni kipas lampu galah'.split(' '),
);
type Grp = {ws: W3[]; start: number; end: number};
const GROUPS: Grp[] = (() => {
  const out: Grp[] = [];
  let cur: W3[] = [];
  const flush = () => {
    if (cur.length) out.push({ws: cur, start: cur[0].start, end: cur[cur.length - 1].end});
    cur = [];
  };
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const len = cur.reduce((a, b) => a + b.text.length + 1, 0);
    if (cur.length >= 3 || (prev && w.start - prev.end > 0.3) || len + w.text.length > 17) flush();
    cur.push(w);
  });
  flush();
  return out;
})();
const Caption4: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let gi = -1;
  for (let i = 0; i < GROUPS.length; i++) if (GROUPS[i].start <= t) gi = i;
  if (gi < 0) return null;
  const g = GROUPS[gi];
  if (t > g.end + 0.6) return null;
  const s = interpolate((t - g.start) * fps, [0, 3, 6], [0.75, 1.08, 1], {extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: 1420, left: 40, right: 40, textAlign: 'center', transform: `scale(${s})`}}>
      {g.ws.map((w, i) => {
        const key = w.text.toLowerCase().replace(/[^a-z0-9,.-]/g, '');
        const on = t >= w.start;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              margin: '0 12px',
              fontFamily: F_SANS,
              fontWeight: 900,
              fontSize: 92,
              lineHeight: 1.05,
              color: KEY.has(key) ? '#FFD84A' : '#fff',
              opacity: on ? 1 : 0.0,
              WebkitTextStroke: `14px ${INK}`,
              paintOrder: 'stroke fill',
              textShadow: '0 7px 0 rgba(20,20,40,0.4)',
            }}
          >
            {w.text.toUpperCase()}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- helpers ---------- */
const G: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => <div style={{position: 'absolute', left: x, top: y}}>{children}</div>;
// place a character by its feet: x = left edge, ground = feet y
const Ch: React.FC<{x: number; w: number; ground?: number; children: React.ReactNode}> = ({x, w, ground = 1250, children}) => <div style={{position: 'absolute', left: x, top: ground - 2 * w}}>{children}</div>;
const Bg: React.FC<{a: string; b: string}> = ({a, b}) => <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, ${a} 0%, ${b} 100%)`}} />;

type S = {from: number; to: number; enter?: Enter};
const SC: Record<string, S> = {
  h1: {from: 0, to: 2.7, enter: 'iris'},
  h2: {from: 2.7, to: 5.12, enter: 'zoom'},
  h3: {from: 5.12, to: 8.02, enter: 'cut'},
  h4: {from: 8.02, to: 13.0, enter: 'flash'},
  h5: {from: 13.0, to: 16.48, enter: 'cut'},
  h6: {from: 16.48, to: 21.26, enter: 'whip'},
  h7: {from: 21.26, to: 24.68, enter: 'cut'},
  h8: {from: 24.68, to: 29.4, enter: 'zoom'},
  h9: {from: 29.4, to: 31.64, enter: 'cut'},
  h10: {from: 31.64, to: 33.2, enter: 'cut'},
  h11: {from: 33.2, to: 38.72, enter: 'whipL'},
  h12: {from: 38.72, to: 43.26, enter: 'flash'},
  h13: {from: 43.26, to: 46.7, enter: 'cut'},
  h14: {from: 46.7, to: 51.5, enter: 'whip'},
  h15: {from: 51.5, to: 53.2, enter: 'cut'},
  h16: {from: 53.2, to: 56.82, enter: 'zoom'},
  h17: {from: 56.82, to: 60.74, enter: 'cut'},
  h18: {from: 60.74, to: 63.8, enter: 'flash'},
  h19: {from: 63.8, to: 66.3, enter: 'cut'},
  h20: {from: 66.3, to: 71.74, enter: 'whip'},
  h21: {from: 71.74, to: 74.76, enter: 'cut'},
  h22: {from: 74.76, to: 79.1, enter: 'zoom'},
  h23: {from: 79.1, to: 83.2, enter: 'flash'},
  h24: {from: 83.2, to: 85.24, enter: 'zoom'},
  h25: {from: 85.24, to: 88.7, enter: 'cut'},
  h26: {from: 88.7, to: 90.02, enter: 'flash'},
  h27: {from: 90.02, to: 94.2, enter: 'cut'},
  h28: {from: 94.2, to: 100.32, enter: 'zoom'},
  h29: {from: 100.32, to: 105.58, enter: 'iris'},
  h30: {from: 105.58, to: 113.18, enter: 'cut'},
  h31: {from: 113.18, to: 117.12, enter: 'flash'},
  h32: {from: 117.12, to: 119.6, enter: 'zoom'},
  h33: {from: 119.6, to: 122.8, enter: 'cut'},
  h34: {from: 122.8, to: 127.42, enter: 'whip'},
  h35: {from: 127.42, to: 133.76, enter: 'whipL'},
  h36: {from: 133.76, to: 137.2, enter: 'zoom'},
  h37: {from: 137.2, to: 139.7, enter: 'cut'},
  h38: {from: 139.7, to: 145.28, enter: 'slide'},
  h39: {from: 145.28, to: 151.36, enter: 'flash'},
  h40: {from: 151.36, to: 154.26, enter: 'slide'},
  h41: {from: 154.26, to: HANA_S + 1, enter: 'zoom'},
};
const sc = (k: string) => SC[k];

const NENEK = {old: true, outfit: 'kurung' as const};
const DANIEL = {guy: true, outfit: 'tshirt' as const};
const AINA = {glam: true, outfit: 'chic' as const};

/* ---------- story ---------- */
const H1 = () => {
  const t = useSec();
  const nx = interpolate(t, [0, 1.6], [-260, 170], {extrapolateRight: 'clamp'});
  return (
    <Scene4 {...sc('h1')} cam="in" amt={0.8}>
      <Yard tod="day" hutAt={-99} />
      <Ch x={nx} w={300}>
        <Girl w={300} {...NENEK} bag expr="happy" bounce={t < 1.6 ? 0.6 : 0} hands={[{t: 0, L: HAND.bagL, R: HAND.downR}]} />
      </Ch>
      <Ch x={600} w={290}>
        <Girl w={290} {...DANIEL} expr="shock" look={-1} hands={[{t: 0, L: HAND.downL, R: HAND.waveR}]} />
      </Ch>
      <Pop3 at={0.1} x={120} y={330}>
        <Pill text="NENEK" color="navy" size={58} />
      </Pop3>
      <Pop3 at={0.4} x={640} y={420}>
        <Pill text="DANIEL" size={50} />
      </Pop3>
      <Pop3 at={1.68} x={330} y={200}>
        <Pill text="7 HARI" color="red" size={52} />
      </Pop3>
    </Scene4>
  );
};

const H2 = () => (
  <Scene4 {...sc('h2')} cam="out" amt={1} punch={[3.46]}>
    <Yard tod="day" tree={false} />
    <Floaters kind="sparkle" x={540} y={420} n={8} />
    <Ch x={200} w={340} ground={1290}>
      <Girl w={340} {...NENEK} expr="smug" sniff hands={[{t: 0, L: HAND.hipL, R: HAND.chinR}]} />
    </Ch>
    {[60, 820].map((x, i) => (
      <Ch key={x} x={x} w={200} ground={1270}>
        <Girl w={200} guy={i === 0} outfit={i ? 'casual' : 'kemeja'} expr="shock" look={i ? -1 : 1} />
      </Ch>
    ))}
    <Pop3 at={3.46} x={220} y={260}>
      <Pill text="HIDUNG PALING TAJAM" color="navy" size={48} />
    </Pop3>
  </Scene4>
);

const H3 = () => (
  <Scene4 {...sc('h3')} cam="in" amt={1.2} oy={0.4}>
    <Orchard dropAt={5.94} />
    <Ch x={-40} w={380} ground={1420}>
      <Girl w={380} {...NENEK} expr="smug" sniff hands={[{t: 0, L: HAND.downL, R: HAND.chinR}]} />
    </Ch>
    <Pop3 at={6.74} x={330} y={640}>
      <Pill text="HUJUNG KEBUN" color="green" size={46} />
    </Pop3>
  </Scene4>
);

const H4 = () => (
  <Scene4 {...sc('h4')} cam="in" amt={0.8} punch={[10.48]}>
    <Bilik />
    <TimeTag text="MALAM" />
    <Ch x={100} w={320}>
      <Girl w={320} {...DANIEL} expr="shock" hands={[{t: 0, L: HAND.cheekL, R: HAND.cheekR}]} />
    </Ch>
    <Ch x={560} w={310}>
      <Girl w={310} {...AINA} expr="happy" look={-1} hands={[{t: 8, L: HAND.downL, R: HAND.downR}, {t: 10.4, R: HAND.waveR}]} />
    </Ch>
    <Pop3 at={10.48} x={620} y={420}>
      <Pill text="AINA" color="red" size={56} />
    </Pop3>
    <Floaters kind="heart" x={760} y={560} n={5} />
  </Scene4>
);

const H5 = () => (
  <Scene4 {...sc('h5')} cam="out" amt={0.8} punch={[15.46]}>
    <Bilik cartonAt={13.6} />
    <Ch x={300} w={330}>
      <Girl w={330} {...DANIEL} expr="grin" holdR="carton" hands={[{t: 13, L: HAND.downL, R: [330, 260]}, {t: 14.4, R: [310, 200]}, {t: 15.2, R: [330, 260]}]} />
    </Ch>
    <Pop3 at={15.46} x={600} y={240}>
      <Pill text="KEDAP BUNYI" color="green" size={48} />
    </Pop3>
  </Scene4>
);

const H6 = () => (
  <Scene4 {...sc('h6')} cam="in" amt={0.9}>
    <Bilik dark={0.4} />
    <TimeTag text="BILIK NENEK" />
    <Ch x={300} w={360}>
      <Girl w={360} {...NENEK} expr="think" look={1} hands={[{t: 0, L: HAND.downL, R: HAND.chinR}]} />
    </Ch>
    <ThoughtBubbles items={[{at: 17.0, text: 'Eh?', x: 80, y: 420, pop: 999}, {at: 18.92, text: 'Mana dengkur dia?', x: 380, y: 300, pop: 999}]} />
    <Pop3 at={20.1} x={640} y={640}>
      <Pill text="SENYAP?!" color="red" size={54} />
    </Pop3>
  </Scene4>
);

const H7 = () => (
  <Scene4 {...sc('h7')} cam="in" amt={1} punch={[22.74]}>
    <Bilik cartonAt={-99} />
    <Ch x={40} w={300}>
      <Girl w={300} {...DANIEL} expr="smug" holdR="phone" hands={[{t: 0, L: HAND.downL, R: HAND.phoneR}]} />
    </Ch>
    <G x={540} y={560}>
      <Speaker t0={21.84} size={420} />
    </G>
    <Pop3 at={22.74} x={560} y={300}>
      <Pill text="ZZZ… GROOOK" color="navy" size={46} />
    </Pop3>
  </Scene4>
);

const H8 = () => (
  <Scene4 {...sc('h8')} cam="in" amt={1.4} oy={0.4} punch={[26.14]}>
    <Bilik cartonAt={-99} dark={0.45} />
    <TimeTag text="TENGAH MALAM" />
    <G x={300} y={480}>
      <Speaker t0={0} stuckAt={26.14} size={480} />
    </G>
    <BigWord at={27.98} text="HUUUHHH…" color="#FF8F6B" y={300} size={130} />
  </Scene4>
);

const H9 = () => (
  <Scene4 {...sc('h9')} cam="panL" amt={1}>
    <Bg a="#FFE3A8" b="#F2A65A" />
    <G x={170} y={620}>
      <Motor size={760} />
    </G>
    <Pop3 at={30.06} x={250} y={330}>
      <Pill text="PUT… PUT… PUT…" color="navy" size={52} />
    </Pop3>
  </Scene4>
);

const H10 = () => (
  <Scene4 {...sc('h10')} cam="in" amt={1.5} punch={[31.7, 32.04]}>
    <Door knocks={[31.7, 32.04, 32.44]} />
    <BigWord at={31.7} text="TOK! TOK!" y={760} size={150} />
  </Scene4>
);

const H11 = () => (
  <Scene4 {...sc('h11')} cam="out" amt={1}>
    <Yard tod="night" ropeAt={35.0} hutAt={36.76} />
    <Ch x={420} w={200}>
      <Girl w={200} {...DANIEL} expr="grin" hands={[{t: 33, L: HAND.downL, R: HAND.downR}, {t: 35.2, L: [100, 300], R: [300, 280]}]} />
    </Ch>
    <Ch x={560} w={190}>
      <Girl w={190} {...AINA} expr="shock" look={1} />
    </Ch>
    <Pop3 at={37.36} x={520} y={180}>
      <Pill text="PONDOK ATAS POKOK" color="green" size={42} />
    </Pop3>
  </Scene4>
);

const H12 = () => (
  <Scene4 {...sc('h12')} cam="in" amt={1.1} ox={0.75} oy={0.3} punch={[41.26]}>
    <Yard tod="morning" hutAt={-99} slipper line />
    <TimeTag text="PAGI" />
    <Ch x={430} w={280}>
      <Girl w={280} {...NENEK} expr={useSec() > 40.86 ? 'shock' : 'neutral'} look={1} hands={[{t: 38.7, L: [100, 230], R: [300, 230]}, {t: 40.86, L: HAND.downL, R: HAND.upR}]} />
    </Ch>
    <Pop3 at={41.26} x={520} y={260}>
      <Pill text="SLIPPER PINK?!" color="red" size={50} />
    </Pop3>
  </Scene4>
);

const H13 = () => (
  <Scene4 {...sc('h13')} cam="in" amt={1} ox={0.75} oy={0.35}>
    <Yard tod="day" hutAt={-99} paintAt={43.62} frondAt={44.8} />
    <Ch x={430} w={250}>
      <Girl w={250} {...DANIEL} expr="grin" holdR="brush" hands={[{t: 0, L: HAND.downL, R: [330, 160]}]} />
    </Ch>
    <Pop3 at={44.42} x={90} y={300}>
      <Pill text="CAMOUFLAGE" color="green" size={52} />
    </Pop3>
  </Scene4>
);

const H14 = () => (
  <Scene4 {...sc('h14')} cam="in" amt={0.9} ox={0.6} oy={0.35} punch={[51.0]}>
    <Yard tod="dusk" hutAt={-99} paintAt={-99} frondAt={-99} hitAt={50.3} />
    <TimeTag text="PETANG" />
    <Ch x={170} w={300}>
      <Girl w={300} {...NENEK} expr="think" holdR="galah" look={1} hands={[{t: 0, L: HAND.downL, R: [300, 330]}, {t: 49.4, R: [320, 290]}, {t: 50.3, R: [300, 330]}]} />
    </Ch>
    <BigWord at={51.0} text="TUK!" y={420} size={170} />
  </Scene4>
);

const H15 = () => {
  const t = useSec();
  const ay = interpolate(t, [51.5, 52.9], [760, 1250], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <Scene4 {...sc('h15')} cam="down" amt={1}>
      <Yard tod="dusk" hutAt={-99} paintAt={-99} frondAt={-99} house={false} />
      <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={690} y1={400} x2={690} y2={1250} stroke="#C8A060" strokeWidth={10} />
      </svg>
      <Ch x={560} w={200} ground={ay}>
        <Girl w={200} {...AINA} expr="shock" hands={[{t: 0, L: [150, 120], R: [250, 120]}]} />
      </Ch>
      <Ch x={300} w={260}>
        <Girl w={260} {...DANIEL} expr="pain" hands={[{t: 0, L: [330, 200], R: [360, 240]}]} />
      </Ch>
    </Scene4>
  );
};

const H16 = () => (
  <Scene4 {...sc('h16')} cam="in" amt={0.8}>
    <Shed>
      <G x={110} y={760}>
        <OldCar w={860} />
      </G>
    </Shed>
    <Ch x={20} w={260} ground={1300}>
      <Girl w={260} {...DANIEL} expr="smug" hands={[{t: 0, L: HAND.downL, R: HAND.waveR}]} />
    </Ch>
    <Pop3 at={55.22} x={300} y={430}>
      <Pill text="KERETA ARWAH ATUK" color="navy" size={46} />
    </Pop3>
  </Scene4>
);

const H17 = () => (
  <Scene4 {...sc('h17')} cam="out" amt={0.8}>
    <CarInside newsAt={58.9} tilamAt={57.6} />
    <Pop3 at={58.46} x={330} y={1000}>
      <Pill text="TILAM" color="green" size={50} />
    </Pop3>
  </Scene4>
);

const H18 = () => (
  <Scene4 {...sc('h18')} cam="in" amt={1.2} punch={[61.84]}>
    <Shed tod="night">
      <G x={110} y={760}>
        <OldCar w={860} news={1} radioAt={61.84} />
      </G>
    </Shed>
    <TimeTag text="MALAM" />
    <Pop3 at={62.38} x={160} y={420}>
      <Pill text="RADIO HIDUP SENDIRI?!" color="red" size={46} />
    </Pop3>
  </Scene4>
);

const H19 = () => (
  <Scene4 {...sc('h19')} cam="panR" amt={1}>
    <Yard tod="night" hutAt={-99} paintAt={-99} frondAt={-99} />
    <Ch x={150} w={380} ground={1400}>
      <Girl w={380} {...NENEK} expr="angry" holdR="torch" look={1} hands={[{t: 0, L: HAND.downL, R: [350, 250]}]} />
    </Ch>
    <Pop3 at={64.52} x={560} y={300}>
      <Pill text="LAMPU PICIT" color="navy" size={46} />
    </Pop3>
  </Scene4>
);

const H20 = () => (
  <Scene4 {...sc('h20')} cam="in" amt={0.8}>
    <Stor clearAt={66.9} guniAt={68.9} tikarAt={70.5} fanAt={999} jarAt={999} />
    <Ch x={380} w={300} ground={1320}>
      <Girl w={300} {...DANIEL} expr="grin" hands={[{t: 66.3, L: HAND.hipL, R: HAND.hipR}, {t: 66.9, L: [60, 400], R: [340, 400]}, {t: 68, L: HAND.hipL, R: HAND.hipR}]} />
    </Ch>
    <Pop3 at={67.96} x={180} y={260}>
      <Pill text="STOR PADI" color="green" size={52} />
    </Pop3>
  </Scene4>
);

const H21 = () => (
  <Scene4 {...sc('h21')} cam="in" amt={1}>
    <Stor clearAt={-99} guniAt={-99} tikarAt={-99} fanAt={72.06} jarAt={72.86} />
    <Ch x={390} w={300} ground={1320}>
      <Girl w={300} {...AINA} expr="happy" bounce={0.4} hands={[{t: 0, L: HAND.cheekL, R: HAND.cheekR}]} />
    </Ch>
    <Floaters kind="sparkle" x={240} y={1000} n={6} />
  </Scene4>
);

const H22 = () => (
  <Scene4 {...sc('h22')} cam="out" amt={1} punch={[77.52]}>
    <StorDoor tod="dusk" pileAt={75.9} />
    <Pop3 at={77.52} x={260} y={380}>
      <Pill text="BILIK RAHSIA" color="red" size={58} />
    </Pop3>
  </Scene4>
);

const H23 = () => {
  const t = useSec();
  const nx = interpolate(t, [79.1, 82.0], [-300, 40], {extrapolateRight: 'clamp'});
  return (
    <Scene4 {...sc('h23')} cam="in" amt={0.7}>
      <StorDoor tod="morning" />
      <TimeTag text="PAGI ESOK" />
      <Ch x={nx} w={300} ground={1300}>
        <Girl w={300} {...NENEK} expr={t > 82.16 ? 'think' : 'neutral'} look={1} bounce={t < 82 ? 0.4 : 0} sniff={t > 82.16} />
      </Ch>
    </Scene4>
  );
};

const H24 = () => (
  <Scene4 {...sc('h24')} cam="in" amt={1.6} oy={0.3}>
    <Bg a="#FFF1D6" b="#FFC98F" />
    <G x={40} y={250}>
      <Girl w={1000} {...NENEK} expr="think" sniff />
    </G>
    <Pop3 at={83.7} x={560} y={1180}>
      <Pill text="SNIFF… SNIFF…" color="green" size={50} />
    </Pop3>
  </Scene4>
);

const H25 = () => (
  <Scene4 {...sc('h25')} cam="in" amt={0.8}>
    <StorDoor tod="morning" removeAt={85.6} openAt={87.9} />
    <Ch x={20} w={300} ground={1320}>
      <Girl w={300} {...NENEK} expr="angry" hands={[{t: 85.2, L: HAND.downL, R: [330, 380]}, {t: 85.9, R: [300, 300]}, {t: 86.4, R: [340, 380]}, {t: 86.9, R: [300, 300]}, {t: 87.9, R: [380, 320]}]} />
    </Ch>
  </Scene4>
);

const H26 = () => (
  <Scene4 {...sc('h26')} cam="in" amt={1.4} punch={[88.7]}>
    <Stor clearAt={-99} guniAt={-99} tikarAt={-99} fanAt={-99} jarAt={-99} />
    <Ch x={130} w={320} ground={1320}>
      <Girl w={320} {...DANIEL} expr="shock" hands={[{t: 0, L: HAND.cheekL, R: HAND.cheekR}]} />
    </Ch>
    <Ch x={560} w={310} ground={1320}>
      <Girl w={310} {...AINA} expr="shock" hands={[{t: 0, L: HAND.cheekL, R: HAND.mouthR}]} />
    </Ch>
    <BigWord at={88.75} text="KANTOI!" color="#FF5446" y={300} size={190} />
  </Scene4>
);

const H27 = () => (
  <Scene4 {...sc('h27')} cam="in" amt={0.7}>
    <Stor clearAt={-99} guniAt={-99} tikarAt={-99} fanAt={-99} jarAt={-99} />
    <Ch x={20} w={330} ground={1320}>
      <Girl w={330} {...NENEK} expr="smug" talk={useSec() < 91.6} hands={[{t: 0, L: HAND.hipL, R: HAND.hipR}]} />
    </Ch>
    <Ch x={600} w={300} ground={1320}>
      <Girl w={300} {...DANIEL} expr="think" talk={useSec() > 91.9} look={-1} hands={[{t: 0, L: HAND.downL, R: HAND.chinR}]} />
    </Ch>
    <Pop3 at={90.38} x={60} y={260} until={91.8}>
      <Speech text="Ingat durian gugur?" w={520} size={44} />
    </Pop3>
    <Pop3 at={92.28} x={420} y={300}>
      <Speech text="Macam mana Nenek tahu?" tail="R" w={580} size={44} />
    </Pop3>
  </Scene4>
);

const H28 = () => (
  <Scene4 {...sc('h28')} cam="in" amt={0.9} punch={[96.82]}>
    <Yard tod="day" tree={false} />
    <Ch x={60} w={360} ground={1290}>
      <Girl w={360} {...NENEK} expr="smug" talk sniff={useSec() > 96.2} hands={[{t: 94.2, L: HAND.hipL, R: HAND.chinR}, {t: 97.5, R: HAND.waveR}]} />
    </Ch>
    <Ch x={640} w={290} ground={1290}>
      <Girl w={290} {...AINA} expr={useSec() > 96.82 ? 'down' : 'neutral'} blush={useSec() > 96.82} hands={[{t: 96.8, L: HAND.cheekL, R: HAND.cheekR}]} />
    </Ch>
    <Pop3 at={94.8} x={110} y={260} until={96.7}>
      <Pill text="HUJUNG KEBUN ✓" color="green" size={46} />
    </Pop3>
    <Pop3 at={98.56} x={160} y={260}>
      <Pill text="DARI DAPUR LAGI" color="red" size={50} />
    </Pop3>
  </Scene4>
);

/* ---------- info ---------- */
const H29 = () => (
  <Scene4 {...sc('h29')} cam="in" amt={0.6}>
    <Bg a="#FFFFFF" b="#FBE3EA" />
    <Pop3 at={101.52} x={340} y={260}>
      <Pill text="NORMAL ✓" color="green" size={64} />
    </Pop3>
    <G x={70} y={640}>
      <PhScale t0={104.0} to={4.3} label="SEDIKIT BERASID" />
    </G>
    <Pop3 at={102.74} x={330} y={460}>
      <Pill text="KAWASAN INTIM" color="navy" size={46} />
    </Pop3>
    <Ilus y={1000} />
  </Scene4>
);

const H30 = () => (
  <Scene4 {...sc('h30')} cam="in" amt={0.6}>
    <Bg a="#FFFFFF" b="#E3EEF8" />
    <Pop3 at={106.3} x={340} y={200}>
      <Soap size={400} />
    </Pop3>
    <Pop3 at={107.46} x={680} y={250}>
      <Pill text="ALKALI" color="navy" size={46} />
    </Pop3>
    <G x={70} y={600}>
      <PhScale t0={107.6} from={4.3} to={9.5} label={useSec() > 109.6 ? 'TERGANGGU' : undefined} labelColor="#E8463A" />
    </G>
    <Bacteria t0={110.52} x={540} y={1060} r={220} />
    <Ilus y={1340} />
  </Scene4>
);

/* ---------- product ---------- */
const BH = 760;
const TwoBottles: React.FC<{from: number; h?: number; y?: number}> = ({from, h = BH, y = 1160}) => {
  const w = h * B_ASP;
  return (
    <>
      <G x={540 - w - 20} y={y - h}>
        <HanaBottle which="hijau" h={h} from={from} tilt={-4} />
      </G>
      <G x={560} y={y - h}>
        <HanaBottle which="merah" h={h} from={from + 0.2} tilt={4} />
      </G>
    </>
  );
};

const H31 = () => (
  <Scene4 {...sc('h31')} cam="in" amt={0.7} punch={[115.54]}>
    <PinkStage />
    {useSec() >= 115.4 && <TwoBottles from={115.4} />}
    <Pop3 at={114.3} x={300} y={230} until={115.4}>
      <Pill text="LEBIH LEMBUT" color="white" size={60} />
    </Pop3>
    <Pop3 at={115.78} x={250} y={200}>
      <Pill text="HANA FEMME" color="red" size={66} />
    </Pop3>
  </Scene4>
);

const H32 = () => (
  <Scene4 {...sc('h32')} cam="in" amt={1.2} oy={0.3}>
    <PinkStage podium={false} />
    <G x={540 - (1150 * B_ASP) / 2} y={260}>
      <HanaBottle which="merah" h={1150} from={-99} />
    </G>
    <G x={250} y={130}>
      <Foam t0={117.6} size={340} />
    </G>
    <Pop3 at={117.52} x={600} y={420}>
      <Pill text="TEKAN SEKALI" color="navy" size={46} />
    </Pop3>
    <Pop3 at={118.68} x={620} y={540}>
      <Pill text="BUIH LEMBUT" color="green" size={46} />
    </Pop3>
  </Scene4>
);

const H33 = () => (
  <Scene4 {...sc('h33')} cam="out" amt={0.8}>
    <PinkStage />
    <TwoBottles from={-99} />
    <Pop3 at={119.96} x={340} y={230}>
      <Pill text="2 BOTOL" color="red" size={64} />
    </Pop3>
    {[160, 640].map((x, i) => (
      <Pop3 key={x} at={121.4 + i * 0.2} x={x} y={1200}>
        <Pill text="200ML" color="white" size={58} />
      </Pop3>
    ))}
  </Scene4>
);

const H34 = () => (
  <Scene4 {...sc('h34')} cam="in" amt={0.6}>
    <Bg a="#F4FBE6" b="#9ED36A" />
    <Petals n={14} />
    <G x={30} y={300}>
      <HanaBottle which="hijau" h={1020} from={122.8} tilt={-5} />
    </G>
    <Pop3 at={123.98} x={420} y={240}>
      <Pill text="MASA PERIOD" color="green" size={52} />
    </Pop3>
    <Pop3 at={124.84} x={400} y={520}>
      <IngChip k="aloe" text="Lidah buaya" />
    </Pop3>
    <Pop3 at={125.82} x={420} y={700}>
      <IngChip k="dandelion" text="Dandelion" />
    </Pop3>
    <Pop3 at={126.52} x={440} y={880}>
      <IngChip k="vitE" text="Vitamin E" />
    </Pop3>
  </Scene4>
);

const H35 = () => (
  <Scene4 {...sc('h35')} cam="in" amt={0.6}>
    <Bg a="#FFF0F4" b="#F49AB4" />
    <Petals n={14} />
    <G x={1080 - 1020 * B_ASP - 30} y={300}>
      <HanaBottle which="merah" h={1020} from={127.42} tilt={5} />
    </G>
    <Pop3 at={128.66} x={60} y={240}>
      <Pill text="HARIAN" color="red" size={56} />
    </Pop3>
    <Pop3 at={129.76} x={40} y={460}>
      <IngChip k="probiotik" text="Probiotik" />
    </Pop3>
    <Pop3 at={130.8} x={40} y={630}>
      <IngChip k="niacin" text="Niacinamide" />
    </Pop3>
    <Pop3 at={131.82} x={40} y={800}>
      <IngChip k="chamomile" text="Chamomile" />
    </Pop3>
    <Pop3 at={132.64} x={40} y={970}>
      <IngChip k="cranberry" text="Cranberry" />
    </Pop3>
  </Scene4>
);

const H36 = () => (
  <Scene4 {...sc('h36')} cam="in" amt={0.6}>
    <PinkStage podium={false} />
    <G x={540 - 560 * B_ASP - 10} y={200}>
      <HanaBottle which="hijau" h={560} from={-99} />
    </G>
    <G x={550} y={200}>
      <HanaBottle which="merah" h={560} from={-99} />
    </G>
    <div style={{position: 'absolute', left: 40, top: 820, width: 1000, background: 'rgba(255,255,255,0.85)', borderRadius: 40, border: `6px solid ${INK}`, padding: '70px 0 10px 30px'}}>
      <PhScale t0={135.44} from={9.5} to={5} w={940} label="BANTU IMBANGI pH" />
    </div>
    <Pop3 at={134.06} x={60} y={760}>
      <Pill text="*IKUT LABEL" color="white" size={34} />
    </Pop3>
  </Scene4>
);

const H37 = () => (
  <Scene4 {...sc('h37')} cam="in" amt={0.7}>
    <Bg a="#F2FAFF" b="#A8D8F4" />
    <G x={330} y={420}>
      <Rinse size={420} />
    </G>
    <Pop3 at={137.98} x={240} y={240}>
      <Pill text="LUARAN SAHAJA" color="navy" size={58} />
    </Pop3>
    <Pop3 at={139.26} x={380} y={1000}>
      <Pill text="BILAS ✓" color="green" size={58} />
    </Pop3>
  </Scene4>
);

const H38 = () => (
  <Scene4 {...sc('h38')} cam="in" amt={0.6}>
    <Room kind="clinic" />
    <Ch x={600} w={330}>
      <Girl w={330} outfit="doctor" expr={useSec() > 144.18 ? 'happy' : 'neutral'} talk={useSec() > 144.1} look={-1} hands={[{t: 0, L: HAND.downL, R: HAND.downR}, {t: 144.18, R: HAND.upR}]} />
    </Ch>
    <Pop3 at={141.0} x={50} y={330}>
      <Pill text="BAU LAIN" color="red" size={48} />
    </Pop3>
    <Pop3 at={142.22} x={50} y={470}>
      <Pill text="KEPUTIHAN PELIK" color="red" size={48} />
    </Pop3>
    <Pop3 at={143.3} x={50} y={610}>
      <Pill text="GATAL" color="red" size={48} />
    </Pop3>
    <Pop3 at={144.48} x={80} y={800}>
      <Pill text="JUMPA DOKTOR" color="green" size={56} />
    </Pop3>
  </Scene4>
);

const H39 = () => (
  <Scene4 {...sc('h39')} cam="in" amt={0.5}>
    <PinkStage podium={false} />
    <Pop3 at={145.4} x={30} y={300}>
      <Shot
        file="hana/shot1.jpg"
        srcH={192}
        hl={[
          {x: 278, y: 140, w: 180, at: 146.4},
          {x: 40, y: 140, w: 112, at: 149.4},
        ]}
      />
    </Pop3>
    <div style={{position: 'absolute', top: 620, left: 0, right: 0, textAlign: 'center'}}>{useSec() > 146.3 && <CountUp t0={146.36} to={22900} size={170} />}</div>
    <Pop3 at={148.12} x={340} y={840}>
      <Pill text="TERJUAL" color="red" size={60} />
    </Pop3>
    <Pop3 at={149.6} x={300} y={1020}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, background: '#fff', border: `6px solid ${INK}`, borderRadius: 999, padding: '10px 40px'}}>
        <svg width={80} height={80} viewBox="-50 -50 100 100">
          <path d="M0 -46 L13 -14 L46 -14 L19 6 L29 40 L0 20 L-29 40 L-19 6 L-46 -14 L-13 -14 Z" fill="#FFC21A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </svg>
        <span style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 80, color: INK}}>4.9</span>
      </div>
    </Pop3>
  </Scene4>
);

const REV: {file: string; h: number; hl: {x: number; y: number; w: number}[]}[] = [
  {file: 'hana/shot2.jpg', h: 354, hl: [{x: 668, y: 146, w: 300}, {x: 44, y: 197, w: 360}]},
  {file: 'hana/shot3.jpg', h: 345, hl: [{x: 838, y: 155, w: 150}, {x: 44, y: 205, w: 110}, {x: 380, y: 256, w: 220}]},
  {file: 'hana/shot4.jpg', h: 293, hl: [{x: 44, y: 162, w: 260}, {x: 500, y: 162, w: 300}]},
];
const H40 = () => {
  const ys = [180, 540, 890];
  const at = [151.4, 152.3, 153.2];
  return (
    <Scene4 {...sc('h40')} cam="none" amt={0}>
      <PinkStage podium={false} />
      {REV.map((r, i) => (
        <Pop3 key={i} at={at[i]} x={50} y={ys[i]}>
          <Shot file={r.file} srcH={r.h} w={920} badge={`${i + 1}/3`} hl={r.hl.map((b) => ({...b, at: at[i] + 0.3}))} />
        </Pop3>
      ))}
    </Scene4>
  );
};

const H41 = () => (
  <Scene4 {...sc('h41')} cam="in" amt={0.5} punch={[155.16]}>
    <PinkStage />
    <TwoBottles from={154.26} h={680} />
    <Pop3 at={154.4} x={290} y={220}>
      <Pill text="NAK CUBA?" color="red" size={66} />
    </Pop3>
    <Pop3 at={155.16} x={680} y={760}>
      <BeliBag size={320} />
    </Pop3>
    <Pop3 at={155.5} x={770} y={1100}>
      <DownArrow />
    </Pop3>
  </Scene4>
);

/* ---------- SFX: only the user's uploaded sounds, sparingly ---------- */
// sfx3 = pop/click, sfx1 = short whoosh, sfx2 = impact hit, sfx4 = big swoosh
const SFX: [string, number, number?][] = [
  ['sfx3', 13.6, 0.6], // egg cartons go up
  ['sfx2', 31.7, 0.55], // nenek knocks
  ['sfx3', 41.26, 0.6], // pink slipper
  ['sfx2', 51.0, 0.55], // TUK!
  ['sfx3', 61.84, 0.6], // radio turns on
  ['sfx2', 88.7, 0.6], // KANTOI!
  ['sfx4', 115.4, 0.6], // product reveal
  ['sfx3', 117.6, 0.6], // foam
  ['sfx3', 146.36, 0.6], // 22,900 sold
  ['sfx3', 155.16, 0.8], // beg kuning
];

export const HanaVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const scenes = [H1, H2, H3, H4, H5, H6, H7, H8, H9, H10, H11, H12, H13, H14, H15, H16, H17, H18, H19, H20, H21, H22, H23, H24, H25, H26, H27, H28, H29, H30, H31, H32, H33, H34, H35, H36, H37, H38, H39, H40, H41];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {scenes.map((C, i) => (
        <C key={i} />
      ))}
      <Vignette k={0.3} />
      <Caption4 />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('hana/voice.mp3')} />
      {SFX.map(([f, s, v], i) => (
        <Sequence key={`s${i}`} from={Math.round(s * 30)} durationInFrames={110}>
          <Audio src={staticFile(`hana/${f}.mp3`)} volume={v ?? 0.6} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
