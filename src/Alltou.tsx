// Alltou — Style 3 (oyster_crabb): "a world without body hair?" → hair keeps growing back → the night-out
// leg-hair panic → one tool for every area → Alltou 2-in-1 Dual Head Shaver (two heads, double-ring blades,
// up to 10,000 RPM, IPX7 wet/dry, 5 colours) → beg kuning. Our own characters, every scene moves;
// only the user's uploaded SFX, sparingly.
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile} from 'remotion';
import {Girl, HAND} from './s3/Girl';
import {BeliBag, DownArrow, QMark} from './s3/art-mg';
import {Caption3, F_SANS, GREEN, Handle3, INK, Pill, Pop3, RED, Room, W3, useSec} from './s3/ui3';
import {Enter, Scene4, Vignette} from './s3/cam';
import {Floaters, ThoughtBubbles, WallClock} from './s3/broll';
import {Magnifier} from './s3/art-acne';
import {AT_ASP, AT_COLORS, BackReach, Bulb, Glare, LivingRoom, Scribble, Sofa, VanishRazor, BladeTech, BodyMap, Clipper, DreamSky, HeadIcon, Invite, Legs, Rays, Regrow, RpmBars, Splash, ToolIcon, ToolStorm, Wardrobe} from './s3/art-alltou';
import captions from './captions-alltou.json';

export const ALLTOU_S = 183.8;
const words = captions as W3[];

const GOOD = new Set(['best', 'alltou', '2-in-1', 'dual', 'head', 'shaver', 'body', 'trimmer', 'detail', 'double', 'ring', 'multi', 'blades', '10,000', 'rpm', 'ipx7', 'waterproof', 'wet', 'dry', 'cantik', 'compact', 'pink', 'purple', 'biru', 'orange', 'hitam', 'putih', 'praktikal', 'kuning', 'mudahkan']);
const BAD = new Set(['insecure', 'pelik', 'tumbuh', 'penat', 'panjang', 'berubah', 'terluka', 'menyusahkan', 'susah', 'berlainan', 'pening']);

const G: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => <div style={{position: 'absolute', left: x, top: y}}>{children}</div>;
const Ch: React.FC<{x: number; w: number; ground?: number; children: React.ReactNode}> = ({x, w, ground = 1250, children}) => <div style={{position: 'absolute', left: x, top: ground - 2 * w}}>{children}</div>;
const Bg: React.FC<{a: string; b: string}> = ({a, b}) => <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, ${a} 0%, ${b} 100%)`}} />;
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const fadeOut = (t: number, at: number) => 1 - lin(t, at, at + 0.35);
const Note: React.FC<{text: string; y?: number}> = ({text, y = 1290}) => (
  <div style={{position: 'absolute', top: y, left: 0, right: 0, textAlign: 'center', fontFamily: F_SANS, fontWeight: 700, fontSize: 28, color: 'rgba(31,32,51,0.75)'}}>{text}</div>
);
const PINK = 'alltou/c3.png';

type S = {from: number; to: number; enter?: Enter};
const SC: Record<string, S> = {
  a1: {from: 0, to: 5.02, enter: 'iris'},
  a2: {from: 5.02, to: 11.22, enter: 'zoom'},
  a3: {from: 11.22, to: 14.46, enter: 'whip'},
  a3b: {from: 14.46, to: 17.14, enter: 'whipL'},
  a4: {from: 17.14, to: 21.66, enter: 'zoom'},
  a5: {from: 21.66, to: 27.02, enter: 'flash'},
  a6: {from: 27.02, to: 36.44, enter: 'slide'},
  a7: {from: 36.44, to: 40.1, enter: 'whip'},
  a8: {from: 40.1, to: 44.86, enter: 'zoom'},
  a9: {from: 44.86, to: 48.62, enter: 'flash'},
  a10: {from: 48.62, to: 50.26, enter: 'cut'},
  a11: {from: 50.26, to: 55.54, enter: 'whipL'},
  a12: {from: 55.54, to: 60.48, enter: 'zoom'},
  a13: {from: 60.48, to: 67.48, enter: 'slide'},
  a14: {from: 67.48, to: 70.78, enter: 'zoom'},
  a15: {from: 70.78, to: 78.22, enter: 'whip'},
  a16: {from: 78.22, to: 81.72, enter: 'iris'},
  a17: {from: 81.72, to: 86.24, enter: 'flash'},
  a18: {from: 86.24, to: 91.6, enter: 'zoom'},
  a19: {from: 91.6, to: 99.5, enter: 'whip'},
  a20: {from: 99.5, to: 107.52, enter: 'whipL'},
  a21: {from: 107.52, to: 119.66, enter: 'slide'},
  a22: {from: 119.66, to: 125.06, enter: 'zoom'},
  a23: {from: 125.06, to: 135.92, enter: 'flash'},
  a24: {from: 135.92, to: 148.44, enter: 'slide'},
  a25: {from: 148.44, to: 150.86, enter: 'zoom'},
  a26: {from: 150.86, to: 158.4, enter: 'whip'},
  a27: {from: 158.4, to: 168.06, enter: 'zoom'},
  a28: {from: 168.06, to: 176.36, enter: 'whipL'},
  a29: {from: 176.36, to: ALLTOU_S + 1, enter: 'flash'},
};
const sc = (k: string) => SC[k];

const GIRL = {glam: true, outfit: 'casual' as const};

/* ---------- 0:00 a world without hair ---------- */
// a man with moustache, beard, sideburns, leg hair
const A1 = () => (
  <Scene4 {...sc('a1')} cam="in" amt={0.8}>
    <DreamSky />
    <Ch x={300} w={480} ground={1370}>
      <Girl w={480} guy shorts outfit="tshirt" expr="think" look={-1} facial={{misai: 1, janggut: 1, jambang: 1, dada: 1, kaki: 1}} hands={[{t: 0, L: HAND.downL, R: HAND.chinR}]} />
    </Ch>
    <ThoughtBubbles items={[{at: 1.4, text: 'Dunia tanpa bulu?', x: 120, y: 250, pop: 999}]} />
  </Scene4>
);

// misai, janggut, jambang, bulu dada, bulu kaki… semua takde
const A2 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('a2')} cam="in" amt={0.7} punch={[5.02, 6.02, 6.88, 7.76, 8.76]}>
      <DreamSky a="#CFE3FF" b="#FFF0F6" />
      <G x={120} y={130}>
        <Girl w={600} guy shorts outfit="tshirt" expr={t > 9.9 ? 'happy' : 'shock'} facial={{misai: fadeOut(t, 5.02), janggut: fadeOut(t, 6.02), jambang: fadeOut(t, 6.88), dada: fadeOut(t, 7.76), kaki: fadeOut(t, 8.76)}} hands={[{t: 0, L: HAND.downL, R: HAND.downR}, {t: 9.9, L: HAND.hipL, R: HAND.waveR}]} />
      </G>
      {[
        ['MISAI', 5.02, 60, 260],
        ['JANGGUT', 6.02, 700, 330],
        ['JAMBANG', 6.88, 40, 470],
        ['BULU DADA', 7.76, 690, 560],
        ['BULU KAKI', 8.76, 640, 1020],
      ].map(([txt, at, x, y]) => (
        <Pop3 key={txt as string} at={at as number} x={x as number} y={y as number}>
          <div style={{position: 'relative'}}>
            <Pill text={txt as string} color="white" size={40} />
            {t > (at as number) + 0.3 && <div style={{position: 'absolute', left: -6, right: -6, top: '48%', height: 8, background: RED, borderRadius: 4, transform: `scaleX(${lin(t, (at as number) + 0.3, (at as number) + 0.6)})`, transformOrigin: '0 50%'}} />}
          </div>
        </Pop3>
      ))}
      <Pop3 at={10.42} x={330} y={960}>
        <Pill text="SEMUA TAKDE!" color="green" size={54} />
      </Pop3>
    </Scene4>
  );
};

// shaving the moustache in the mirror — the razor vanishes
const A3 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('a3')} cam="in" amt={0.7} ox={0.5} oy={0.35}>
      <Room kind="bath" />
      <Ch x={320} w={440}>
        <Girl w={440} guy outfit="tshirt" expr={t > 13.35 ? 'shock' : 'neutral'} facial={{misai: 1 - lin(t, 13.3, 13.9)}} hands={[{t: 0, L: HAND.downL, R: HAND.mouthR}, {t: 13.6, L: HAND.downL, R: HAND.downR}]} />
      </Ch>
      <G x={500} y={500}>
        <VanishRazor gone={13.3} size={180} rot={-20} />
      </G>
      <Glare />
      <Pop3 at={13.5} x={600} y={360}>
        <QMark size={150} />
      </Pop3>
      <Pop3 at={12.2} x={140} y={1200}>
        <Pill text="TAK PERLU CUKUR MISAI" color="navy" size={46} />
      </Pop3>
    </Scene4>
  );
};

// shaving the armpit — the razor vanishes
const A3b = () => {
  const t = useSec();
  const hair = 1 - lin(t, 16.2, 16.7);
  return (
    <Scene4 {...sc('a3b')} cam="in" amt={0.7} ox={0.55} oy={0.35}>
      <Room kind="bath" />
      <Ch x={300} w={440}>
        <Girl w={440} guy outfit="tshirt" expr={t > 16.25 ? 'happy' : 'neutral'} hands={[{t: 0, L: [255, 330], R: HAND.waveR}]} />
      </Ch>
      <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0}}>
        <g opacity={hair} stroke="#2A1E1A" strokeWidth={4} strokeLinecap="round">
          {Array.from({length: 9}, (_, i) => (
            <line key={i} x1={592 + (i % 3) * 12} y1={705 + Math.floor(i / 3) * 14} x2={598 + (i % 3) * 12} y2={716 + Math.floor(i / 3) * 14} />
          ))}
        </g>
      </svg>
      <G x={560} y={600}>
        <VanishRazor gone={16.2} size={170} rot={40} />
      </G>
      <Glare />
      <Pop3 at={15.0} x={120} y={1200}>
        <Pill text="TAK PERLU CUKUR KETIAK" color="navy" size={46} />
      </Pop3>
    </Scene4>
  );
};

const A4 = () => (
  <Scene4 {...sc('a4')} cam="in" amt={0.9} punch={[17.88]}>
    <DreamSky a="#FFD9E8" b="#FFF6E0" />
    <Floaters kind="heart" x={540} y={600} n={8} />
    <Ch x={160} w={340}>
      <Girl w={340} {...GIRL} outfit="dress" expr="happy" bounce={0.6} hands={[{t: 0, L: HAND.waveR.map((v, i) => (i === 0 ? 400 - v : v)) as unknown as [number, number], R: HAND.waveR}]} />
    </Ch>
    <Pop3 at={19.56} x={560} y={300}>
      <div style={{position: 'relative'}}>
        <Pill text="INSECURE" color="red" size={52} />
        {useSec() > 20.2 && <div style={{position: 'absolute', left: -6, right: -6, top: '46%', height: 9, background: INK, borderRadius: 4}} />}
      </div>
    </Pop3>
  </Scene4>
);

/* ---------- 0:21 why hair everywhere? ---------- */
const A5 = () => (
  <Scene4 {...sc('a5')} cam="in" amt={0.7}>
    <Bg a="#FFFFFF" b="#EAE4FA" />
    <G x={230} y={200}>
      <BodyMap
        w={560}
        pins={[
          {z: 'muka', at: 25.3},
          {z: 'misai', at: 25.45},
          {z: 'ketiak', at: 25.6},
          {z: 'dada', at: 25.75},
          {z: 'tangan', at: 25.9},
          {z: 'bikini', at: 26.05},
          {z: 'kaki', at: 26.2},
        ]}
      />
    </G>
    <Pop3 at={23.6} x={70} y={260}>
      <QMark size={180} />
    </Pop3>
    <Pop3 at={26.0} x={560} y={250}>
      <Pill text="MERATA-RATA!" color="red" size={46} />
    </Pop3>
  </Scene4>
);

// own schedule, regrows
const A6 = () => (
  <Scene4 {...sc('a6')} cam="in" amt={0.6}>
    <Bg a="#FFF6EE" b="#F6D7C3" />
    <Pop3 at={29.3} x={250} y={230}>
      <Pill text="JADUAL SENDIRI" color="navy" size={52} />
    </Pop3>
    <G x={90} y={480}>
      <Regrow cutAt={31.36} dayAt={32.0} />
    </G>
    <Pop3 at={33.34} x={300} y={1180}>
      <Pill text="TUMBUH BALIK" color="red" size={54} />
    </Pop3>
    <Pop3 at={35.08} x={120} y={360}>
      <Pill text="TAK RETI PENAT" color="white" size={40} />
    </Pop3>
  </Scene4>
);

/* ---------- 0:36 the invitation ---------- */
const A7 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('a7')} cam="in" amt={0.8} punch={[38.94]}>
      <Room kind="bedroomDay" />
      <Ch x={80} w={330}>
        <Girl w={330} guy outfit="tshirt" facial={{misai: 1}} expr={t > 38.9 ? 'happy' : 'neutral'} holdR="phone" bounce={t > 38.9 ? 0.5 : 0} hands={[{t: 0, L: HAND.downL, R: HAND.phoneR}]} />
      </Ch>
      <G x={590} y={330}>
        <Invite t0={38.94} />
      </G>
    </Scene4>
  );
};

const A8 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('a8')} cam="out" amt={0.8}>
      <Room kind="bedroomDay" />
      <G x={300} y={200}>
        <Wardrobe t0={41.26} />
      </G>
      <Ch x={40} w={300}>
        <Girl w={300} guy outfit={t > 43.46 ? 'kemeja' : 'tshirt'} facial={{misai: 1}} expr="happy" bounce={t > 43.46 ? 0.5 : 0} hands={[{t: 0, L: HAND.downL, R: HAND.chinR}, {t: 43.4, L: HAND.hipL, R: HAND.waveR}]} />
      </Ch>
      <Pop3 at={43.46} x={500} y={1000}>
        <Pill text="DAH PILIH BAJU ✓" color="green" size={44} />
      </Pop3>
      <Floaters kind="sparkle" x={180} y={700} n={6} />
    </Scene4>
  );
};

// getting ready at the mirror: moustache not shaved, leg hair long — stressed
const A9 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('a9')} cam="in" amt={1.0} oy={0.4} punch={[47.82]}>
      <Room kind="bath" />
      <Ch x={300} w={430} ground={1300}>
        <Girl w={430} guy shorts outfit="kemeja" facial={{misai: 1, janggut: 0.6, kaki: 1}} sweat={lin(t, 45.5, 46.5)} expr={t > 46.3 ? 'shock' : 'happy'} hands={[{t: 0, L: HAND.downL, R: HAND.downR}, {t: 46.3, L: HAND.cheekL, R: HAND.cheekR}]} />
      </Ch>
      <Glare />
      <Pop3 at={46.34} x={60} y={260}>
        <Pill text="MISAI BELUM CUKUR!" color="red" size={46} />
      </Pop3>
      <Pop3 at={47.82} x={520} y={960}>
        <Pill text="BULU KAKI PANJANG!" color="red" size={40} />
      </Pop3>
    </Scene4>
  );
};

// mood: happy → frazzled
const A10 = () => {
  const t = useSec();
  const k = lin(t, 49.0, 49.4);
  return (
    <Scene4 {...sc('a10')} cam="in" amt={1.3}>
      <Bg a="#FFE9A8" b="#FFC2D4" />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 42%, #C9CFE0 0%, #7E89A8 100%)', opacity: k}} />
      {k < 0.5 && <Floaters kind="sparkle" x={540} y={600} n={8} />}
      <Ch x={330} w={420}>
        <Girl w={420} guy outfit="kemeja" facial={{misai: 1}} sweat={k} expr={k > 0.5 ? 'angry' : 'happy'} bounce={k > 0.5 ? 0 : 0.5} hands={[{t: 0, L: HAND.hipL, R: HAND.waveR}, {t: 49.1, L: HAND.cheekL, R: HAND.cheekR}]} />
      </Ch>
      <G x={440} y={260}>
        <Scribble at={49.1} size={220} />
      </G>
      <Pop3 at={49.08} x={90} y={330}>
        <Pill text="MOOD ↓" color="navy" size={52} />
      </Pop3>
    </Scene4>
  );
};

/* ---------- 0:50 shaving is a hassle ---------- */
// woman shaving her legs: takes time, careful… cut
const A11 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('a11')} cam="in" amt={0.7} punch={[55.16]}>
      <Room kind="bath" />
      <G x={800} y={240}>
        <WallClock size={220} speed={6} t0={50.26} />
      </G>
      <Ch x={20} w={300}>
        <Girl w={300} glam outfit="towel" expr={t > 55.1 ? 'pain' : 'think'} look={1} hands={[{t: 0, L: HAND.downL, R: HAND.chinR}]} />
      </Ch>
      <G x={360} y={420}>
        <Legs w={580} grow={[1.1, 1.1]} shaveAt={50.5} shaveDur={5.4} razor bleedAt={55.16} />
      </G>
      <Pop3 at={53.96} x={560} y={1150}>
        <Pill text="HATI-HATI…" color="white" size={42} />
      </Pop3>
      <Pop3 at={55.16} x={340} y={300}>
        <Pill text="ADUH! LUKA" color="red" size={50} />
      </Pop3>
    </Scene4>
  );
};

const A12 = () => (
  <Scene4 {...sc('a12')} cam="in" amt={0.8}>
    <Bg a="#FFFFFF" b="#E6E0F2" />
    <G x={260} y={320}>
      <BackReach size={560} />
    </G>
    <Pop3 at={57.3} x={160} y={220}>
      <Pill text="SUSAH NAK CAPAI" color="red" size={50} />
    </Pop3>
  </Scene4>
);

// ketiak, tangan, bikini, muka
const A13 = () => (
  <Scene4 {...sc('a13')} cam="in" amt={0.6}>
    <Bg a="#FFFFFF" b="#F6E2EA" />
    <G x={240} y={190}>
      <BodyMap
        w={560}
        pins={[
          {z: 'ketiak', at: 63.16, label: 'Ketiak'},
          {z: 'tangan', at: 63.98, label: 'Tangan'},
          {z: 'bikini', at: 64.7, label: 'Bikini'},
          {z: 'muka', at: 66.64, label: 'Muka'},
        ]}
      />
    </G>
  </Scene4>
);

// each area a different method
const A14 = () => (
  <Scene4 {...sc('a14')} cam="out" amt={0.8}>
    <Bg a="#FFFFFF" b="#E3EEF8" />
    {(['razor', 'tweezer', 'wax', 'scissors'] as const).map((k, i) => (
      <Pop3 key={k} at={67.6 + i * 0.4} x={100 + (i % 2) * 520} y={300 + Math.floor(i / 2) * 420}>
        <ToolIcon k={k} size={340} />
      </Pop3>
    ))}
    <Pop3 at={69.88} x={260} y={1150}>
      <Pill text="CARA BERBEZA" color="navy" size={52} />
    </Pop3>
  </Scene4>
);

// both on the sofa, thinking: a different tool every time?
const A15 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('a15')} cam="in" amt={0.7}>
      <LivingRoom />
      <ToolStorm t0={73.68} />
      <Ch x={190} w={300} ground={1284}>
        <Girl w={300} guy outfit="tshirt" expr="think" hands={[{t: 0, L: HAND.downL, R: HAND.chinR}]} />
      </Ch>
      <Ch x={590} w={300} ground={1284}>
        <Girl w={300} {...GIRL} expr={t > 76.5 ? 'angry' : 'think'} look={-1} hands={[{t: 70.8, L: HAND.downL, R: HAND.chinR}, {t: 76.4, L: HAND.cheekL, R: HAND.cheekR}]} />
      </Ch>
      <Sofa y={1080} />
      <Pop3 at={72.28} x={270} y={500}>
        <QMark size={130} />
      </Pop3>
      <Pop3 at={72.6} x={680} y={500}>
        <QMark size={130} />
      </Pop3>
      <Pop3 at={77.3} x={230} y={230}>
        <Pill text="ALAT BERLAINAN?!" color="red" size={50} />
      </Pop3>
    </Scene4>
  );
};

/* ---------- 1:18 the product ---------- */
// …then they get the idea
const A16 = () => (
  <Scene4 {...sc('a16')} cam="in" amt={1}>
    <LivingRoom />
    <Floaters kind="sparkle" x={540} y={760} n={10} />
    <Ch x={190} w={300} ground={1284}>
      <Girl w={300} guy outfit="tshirt" expr="happy" bounce={0.5} hands={[{t: 0, L: HAND.downL, R: HAND.upR}]} />
    </Ch>
    <Ch x={590} w={300} ground={1284}>
      <Girl w={300} {...GIRL} expr="happy" bounce={0.5} hands={[{t: 0, L: HAND.downL, R: HAND.upR}]} />
    </Ch>
    <Sofa y={1080} />
    <G x={260} y={420}>
      <Bulb at={78.5} size={150} />
    </G>
    <G x={660} y={420}>
      <Bulb at={78.7} size={150} />
    </G>
    <Pop3 at={80.54} x={300} y={230}>
      <Pill text="MUDAHKAN KERJA" color="green" size={50} />
    </Pop3>
  </Scene4>
);

const A17 = () => (
  <Scene4 {...sc('a17')} cam="in" amt={0.8} punch={[82.8]}>
    <Bg a="#FFF3F7" b="#F49AB4" />
    <Rays />
    <G x={540 - (1000 * AT_ASP) / 2} y={260}>
      <Clipper h={1000} from={81.8} />
    </G>
    <Pop3 at={82.8} x={170} y={150}>
      <Pill text="ALLTOU 2-IN-1" color="red" size={62} />
    </Pop3>
    <Pop3 at={84.44} x={210} y={1150}>
      <Pill text="DUAL HEAD SHAVER" color="navy" size={50} />
    </Pop3>
  </Scene4>
);

const A18 = () => (
  <Scene4 {...sc('a18')} cam="out" amt={0.7} punch={[88.98]}>
    <Bg a="#FFFFFF" b="#F7D6E0" />
    <G x={540 - (820 * AT_ASP) / 2} y={300}>
      <Clipper h={820} />
    </G>
    <Pop3 at={88.98} x={40} y={360}>
      <HeadIcon k="body" size={300} />
    </Pop3>
    <Pop3 at={89.32} x={760} y={380}>
      <HeadIcon k="detail" size={300} />
    </Pop3>
    <Pop3 at={89.32} x={330} y={200}>
      <Pill text="2 KEPALA" color="red" size={58} />
    </Pop3>
    <Note text="Ilustrasi kepala pencukur" y={1240} />
  </Scene4>
);

// head 1: body trimmer — legs, arms, body
const A19 = () => (
  <Scene4 {...sc('a19')} cam="in" amt={0.6}>
    <Bg a="#FFF7EC" b="#F6D7C3" />
    <Pop3 at={92.82} x={60} y={200}>
      <Pill text="1. BODY TRIMMER" color="navy" size={52} />
    </Pop3>
    <G x={60} y={340}>
      <HeadIcon k="body" size={280} />
    </G>
    <G x={360} y={330}>
      <Legs w={620} grow={[1.2, 1.2]} shaveAt={94.5} shaveDur={3.2} />
    </G>
    <Pop3 at={96.38} x={60} y={830}>
      <Pill text="KAWASAN LUAS" color="green" size={42} />
    </Pop3>
    {[
      ['KAKI', 97.2],
      ['TANGAN', 98.04],
      ['BADAN', 98.72],
    ].map(([txt, at], i) => (
      <Pop3 key={txt as string} at={at as number} x={60} y={960 + i * 100}>
        <Pill text={txt as string} color="white" size={38} />
      </Pop3>
    ))}
  </Scene4>
);

// head 2: detail trimmer — small areas, precision
const A20 = () => (
  <Scene4 {...sc('a20')} cam="in" amt={0.7}>
    <Bg a="#F7F2FF" b="#D9CCF2" />
    <Pop3 at={101.54} x={60} y={200}>
      <Pill text="2. DETAIL TRIMMER" color="navy" size={52} />
    </Pop3>
    <G x={80} y={380}>
      <HeadIcon k="detail" size={360} color="#C9B2EE" />
    </G>
    <Pop3 at={105.18} x={520} y={400}>
      <Magnifier size={440}>
        <svg width={1000} height={900} viewBox="0 0 1000 900">
          <rect width={1000} height={900} fill="#F6C9A6" />
          <path d="M200 520 Q500 360 800 520" fill="none" stroke="#3A2A22" strokeWidth={34} strokeLinecap="round" />
          <path d="M250 620 Q500 540 750 620" fill="none" stroke="#E8467A" strokeWidth={10} strokeDasharray="30 20" />
        </svg>
      </Magnifier>
    </Pop3>
    <Pop3 at={106.38} x={560} y={900}>
      <Pill text="TELITI ✓" color="green" size={50} />
    </Pop3>
  </Scene4>
);

// designed for many areas (based on product image)
const A21 = () => (
  <Scene4 {...sc('a21')} cam="in" amt={0.5}>
    <Bg a="#FFFFFF" b="#F6E2EA" />
    <G x={250} y={180}>
      <BodyMap
        w={540}
        scan={108.3}
        pins={[
          {z: 'ketiak', at: 114.66, label: 'Ketiak', color: GREEN},
          {z: 'kaki', at: 115.44, label: 'Kaki', color: GREEN},
          {z: 'tangan', at: 116.12, label: 'Tangan', color: GREEN},
          {z: 'belakang', at: 116.76, label: 'Belakang', color: GREEN},
          {z: 'bikini', at: 117.7, label: 'Bikini', color: GREEN},
          {z: 'muka', at: 118.9, label: 'Muka', color: GREEN},
        ]}
      />
    </G>
    <Note text="*Berdasarkan gambar produk" y={1300} />
  </Scene4>
);

const A22 = () => (
  <Scene4 {...sc('a22')} cam="in" amt={0.8} punch={[122.98, 123.86]}>
    <Bg a="#1E2A44" b="#0B1222" />
    <G x={190} y={420}>
      <BladeTech t0={121.6} size={700} />
    </G>
    <Pop3 at={122.98} x={190} y={220}>
      <Pill text="DOUBLE RING" color="green" size={54} />
    </Pop3>
    <Pop3 at={123.86} x={520} y={1150}>
      <Pill text="MULTI BLADES" color="white" size={50} />
    </Pop3>
  </Scene4>
);

const A23 = () => (
  <Scene4 {...sc('a23')} cam="in" amt={0.5} punch={[127.52]}>
    <Bg a="#FFFFFF" b="#E3EEF8" />
    <Pop3 at={125.06} x={330} y={200}>
      <Pill text="MOTOR LAJU" color="navy" size={54} />
    </Pop3>
    <G x={90} y={460}>
      <RpmBars t0={127.04} t1={129.06} />
    </G>
    <G x={540 - (520 * AT_ASP) / 2} y={820}>
      <Clipper h={520} file="alltou/c1.png" />
    </G>
  </Scene4>
);

const A24 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('a24')} cam="in" amt={0.6} punch={[140.66]}>
      <Bg a="#EAF8FF" b="#9ED3EA" />
      <Splash t0={139.0} />
      <G x={540 - (900 * AT_ASP) / 2} y={330}>
        <Clipper h={900} file="alltou/c5.png" tilt={Math.sin(t * 1.5) * 4} />
      </G>
      <Pop3 at={140.66} x={330} y={200}>
        <Pill text="IPX7 WATERPROOF" color="navy" size={50} />
      </Pop3>
      <Pop3 at={144.28} x={60} y={1150}>
        <Pill text="BOLEH BASUH ✓" color="green" size={44} />
      </Pop3>
      <Pop3 at={146.76} x={620} y={1060}>
        <Pill text="WET" color="white" size={48} />
      </Pop3>
      <Pop3 at={147.68} x={760} y={1160}>
        <Pill text="DRY" color="white" size={48} />
      </Pop3>
    </Scene4>
  );
};

const A25 = () => (
  <Scene4 {...sc('a25')} cam="out" amt={1}>
    <Bg a="#F7F2FF" b="#C9B2EE" />
    <Floaters kind="sparkle" x={540} y={700} n={8} />
    <G x={540 - (900 * AT_ASP) / 2} y={300}>
      <Clipper h={900} file="alltou/c4.png" from={148.4} />
    </G>
    <Pop3 at={150.18} x={330} y={1180}>
      <Pill text="COMPACT" color="green" size={56} />
    </Pop3>
  </Scene4>
);

// colours as spoken
const A26 = () => {
  const t = useSec();
  const at = [153.78, 154.76, 155.58, 156.3, 157.02];
  return (
    <Scene4 {...sc('a26')} cam="in" amt={0.5}>
      <Bg a="#FFFFFF" b="#F3EBDD" />
      <Pop3 at={151.0} x={300} y={200}>
        <Pill text="PILIHAN WARNA" color="navy" size={54} />
      </Pop3>
      {AT_COLORS.map((c, i) => {
        if (t < at[i]) return null;
        const h = 640;
        return (
          <G key={c.file} x={30 + i * 205} y={420 + (i % 2) * 60}>
            <Pop3 at={at[i]} x={0} y={0}>
              <Clipper h={h} file={c.file} from={at[i]} />
              <div style={{marginTop: 20, textAlign: 'center'}}>
                <span style={{display: 'inline-block', fontFamily: F_SANS, fontWeight: 900, fontSize: 34, color: '#fff', background: c.hex, border: `5px solid ${INK}`, borderRadius: 999, padding: '4px 18px', WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill'}}>{c.name}</span>
              </div>
            </Pop3>
          </G>
        );
      })}
      <Pop3 at={157.66} x={420} y={1240}>
        <span style={{display: 'inline-block', fontFamily: F_SANS, fontWeight: 900, fontSize: 38, color: INK, background: '#fff', border: `5px solid ${INK}`, borderRadius: 999, padding: '6px 24px'}}>+ Putih</span>
      </Pop3>
    </Scene4>
  );
};

const A27 = () => (
  <Scene4 {...sc('a27')} cam="in" amt={0.6}>
    <Bg a="#FFF3F7" b="#F49AB4" />
    <ToolStorm t0={163.0} out={165.82} />
    <G x={540 - (860 * AT_ASP) / 2} y={360}>
      <Clipper h={860} />
    </G>
    {(['KETIAK', 'KAKI', 'TANGAN', 'MUKA'] as const).map((z, i) => (
      <Pop3 key={z} at={161.38 + i * 0.3} x={i % 2 ? 690 : 70} y={420 + Math.floor(i / 2) * 420}>
        <Pill text={z} color="white" size={40} />
      </Pop3>
    ))}
    <Pop3 at={159.06} x={300} y={200}>
      <Pill text="1 ALAT ✓" color="green" size={62} />
    </Pop3>
  </Scene4>
);

const A28 = () => (
  <Scene4 {...sc('a28')} cam="in" amt={0.7}>
    <Room kind="bath" />
    <Ch x={240} w={360}>
      <Girl w={360} {...GIRL} outfit="dress" expr="happy" bounce={0.3} holdR="product" product={PINK} productAsp={AT_ASP} hands={[{t: 0, L: HAND.hipL, R: HAND.phoneR}]} />
    </Ch>
    <Pop3 at={171.62} x={80} y={260}>
      <Pill text="CEPAT TUMBUH?" color="red" size={46} />
    </Pop3>
    <Pop3 at={174.02} x={520} y={360}>
      <Pill text="PRAKTIKAL ✓" color="green" size={46} />
    </Pop3>
    <Floaters kind="sparkle" x={600} y={700} n={6} />
  </Scene4>
);

const A29 = () => (
  <Scene4 {...sc('a29')} cam="in" amt={0.5} punch={[181.84]}>
    <Bg a="#FFF3F7" b="#F49AB4" />
    <Rays />
    <G x={160} y={320}>
      <Clipper h={860} from={176.4} />
    </G>
    <Pop3 at={177.1} x={170} y={160}>
      <Pill text="ALLTOU 2-IN-1" color="red" size={62} />
    </Pop3>
    <Pop3 at={181.84} x={600} y={700}>
      <BeliBag size={340} />
    </Pop3>
    <Pop3 at={182.3} x={720} y={1060}>
      <DownArrow />
    </Pop3>
  </Scene4>
);

/* ---------- SFX: only the user's uploaded sounds, sparingly ---------- */
// sfx3 = pop/click, sfx1 = short whoosh, sfx2 = impact hit, sfx4 = big swoosh
const SFX: [string, number, number?][] = [
  ['sfx3', 5.02, 0.6], // misai gone
  ['sfx2', 47.82, 0.55], // PANJANG!
  ['sfx3', 55.16, 0.6], // aduh luka
  ['sfx4', 81.72, 0.6], // product reveal
  ['sfx3', 88.98, 0.6], // 2 heads
  ['sfx3', 122.98, 0.6], // double ring
  ['sfx2', 127.52, 0.5], // 10,000 RPM
  ['sfx3', 140.66, 0.6], // IPX7
  ['sfx3', 153.78, 0.6], // colours
  ['sfx3', 181.84, 0.8], // beg kuning
];

export const AlltouVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const scenes = [A1, A2, A3, A3b, A4, A5, A6, A7, A8, A9, A10, A11, A12, A13, A14, A15, A16, A17, A18, A19, A20, A21, A22, A23, A24, A25, A26, A27, A28, A29];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {scenes.map((C, i) => (
        <C key={i} />
      ))}
      <Vignette k={0.25} />
      <Caption3 words={words} good={GOOD} bad={BAD} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('alltou/voice.mp3')} />
      {SFX.map(([f, s, v], i) => (
        <Sequence key={`s${i}`} from={Math.round(s * 30)} durationInFrames={110}>
          <Audio src={staticFile(`alltou/${f}.mp3`)} volume={v ?? 0.6} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
