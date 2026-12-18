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
import {AT_ASP, AT_COLORS, BackReach, BladeTech, BodyMap, Clipper, DreamSky, HeadIcon, Invite, Legs, Rays, Regrow, RpmBars, Splash, ToolIcon, ToolStorm, Wardrobe} from './s3/art-alltou';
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
  a3: {from: 11.22, to: 17.14, enter: 'whip'},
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
const A1 = () => (
  <Scene4 {...sc('a1')} cam="in" amt={0.8}>
    <DreamSky />
    <Ch x={280} w={260}>
      <Girl w={260} guy outfit="tshirt" expr="think" look={-1} facial={{misai: 1, janggut: 1, jambang: 1}} hands={[{t: 0, L: HAND.downL, R: HAND.chinR}]} />
    </Ch>
    <Ch x={560} w={250}>
      <Girl w={250} {...GIRL} expr="think" look={-1} hands={[{t: 0, L: HAND.downL, R: HAND.chinR}]} />
    </Ch>
    <ThoughtBubbles items={[{at: 1.4, text: 'Dunia tanpa bulu?', x: 260, y: 420, pop: 999}]} />
  </Scene4>
);

// misai, janggut, jambang, bulu dada, bulu kaki… semua takde
const A2 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('a2')} cam="in" amt={0.7} punch={[5.02, 6.02, 6.88, 7.76, 8.76]}>
      <DreamSky a="#CFE3FF" b="#FFF0F6" />
      <G x={120} y={130}>
        <Girl w={600} guy outfit="tshirt" expr={t > 9.9 ? 'happy' : 'shock'} facial={{misai: fadeOut(t, 5.02), janggut: fadeOut(t, 6.02), jambang: fadeOut(t, 6.88), dada: fadeOut(t, 7.76)}} hands={[{t: 0, L: HAND.downL, R: HAND.downR}, {t: 9.9, L: HAND.hipL, R: HAND.waveR}]} />
      </G>
      {[
        ['MISAI', 5.02, 60, 260],
        ['JANGGUT', 6.02, 700, 330],
        ['JAMBANG', 6.88, 40, 470],
        ['BULU DADA', 7.76, 690, 560],
        ['BULU KAKI', 8.76, 60, 720],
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

// no weekly shaving: misai, ketiak
const WeekRow: React.FC<{t0: number; label: string}> = ({t0, label}) => {
  const t = useSec();
  const d = ['I', 'S', 'R', 'K', 'J', 'S', 'A'];
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
      <div style={{width: 210, fontFamily: F_SANS, fontWeight: 900, fontSize: 40, color: INK}}>{label}</div>
      {d.map((x, i) => {
        const cross = t > t0 + 0.4 + i * 0.12;
        return (
          <div key={i} style={{position: 'relative', width: 96, height: 110, background: '#fff', border: `5px solid ${INK}`, borderRadius: 16, textAlign: 'center', fontFamily: F_SANS, fontWeight: 900, fontSize: 30, color: INK}}>
            {x}
            {(i === 0 || i === 3) && (
              <div style={{position: 'absolute', left: 10, top: 30}}>
                <ToolIcon k="razor" size={72} />
              </div>
            )}
            {cross && (i === 0 || i === 3) && <div style={{position: 'absolute', left: 0, right: 0, top: 18, fontSize: 80, color: RED, fontWeight: 900}}>✕</div>}
          </div>
        );
      })}
    </div>
  );
};
const A3 = () => (
  <Scene4 {...sc('a3')} cam="out" amt={0.8}>
    <Bg a="#FFFFFF" b="#E3EEF8" />
    <Pop3 at={11.3} x={240} y={260}>
      <Pill text="TAK PERLU CUKUR" color="navy" size={52} />
    </Pop3>
    <Pop3 at={12.8} x={20} y={500}>
      <WeekRow t0={13.08} label="MISAI" />
    </Pop3>
    <Pop3 at={15.2} x={20} y={720}>
      <WeekRow t0={15.72} label="KETIAK" />
    </Pop3>
    <Ch x={390} w={200} ground={1300}>
      <Girl w={200} guy outfit="tshirt" expr="happy" bounce={0.4} hands={[{t: 0, L: HAND.hipL, R: HAND.waveR}]} />
    </Ch>
  </Scene4>
);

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
const A7 = () => (
  <Scene4 {...sc('a7')} cam="in" amt={0.8} punch={[38.94]}>
    <Room kind="bedroomDay" />
    <Ch x={80} w={330}>
      <Girl w={330} {...GIRL} expr={useSec() > 38.9 ? 'happy' : 'neutral'} holdR="phone" bounce={useSec() > 38.9 ? 0.5 : 0} hands={[{t: 0, L: HAND.downL, R: HAND.phoneR}]} />
    </Ch>
    <G x={590} y={330}>
      <Invite t0={38.94} />
    </G>
  </Scene4>
);

const A8 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('a8')} cam="out" amt={0.8}>
      <Room kind="bedroomDay" />
      <G x={300} y={200}>
        <Wardrobe t0={41.26} />
      </G>
      <Ch x={40} w={300}>
        <Girl w={300} {...GIRL} outfit={t > 43.46 ? 'dress' : 'casual'} expr="happy" bounce={t > 43.46 ? 0.5 : 0} hands={[{t: 0, L: HAND.downL, R: HAND.chinR}, {t: 43.4, L: HAND.hipL, R: HAND.waveR}]} />
      </Ch>
      <Pop3 at={43.46} x={500} y={1000}>
        <Pill text="DRESS CANTIK ✓" color="green" size={46} />
      </Pop3>
      <Floaters kind="sparkle" x={180} y={700} n={6} />
    </Scene4>
  );
};

// legs: hair already long
const A9 = () => (
  <Scene4 {...sc('a9')} cam="in" amt={1.1} oy={0.5} punch={[47.82]}>
    <Bg a="#FFF0F4" b="#F2C6D3" />
    <G x={150} y={300}>
      <Legs grow={[0.1, 1.5]} growT={[46.4, 47.9]} />
    </G>
    <Pop3 at={47.08} x={600} y={260}>
      <Magnifier size={330}>
        <svg width={1000} height={900} viewBox="0 0 1000 900">
          <rect width={1000} height={900} fill="#F6C9A6" />
          {Array.from({length: 40}, (_, i) => (
            <line key={i} x1={80 + (i % 8) * 110} y1={120 + Math.floor(i / 8) * 150} x2={110 + (i % 8) * 110} y2={190 + Math.floor(i / 8) * 150} stroke="#3A2A22" strokeWidth={14} strokeLinecap="round" />
          ))}
        </svg>
      </Magnifier>
    </Pop3>
    <Pop3 at={47.82} x={100} y={200}>
      <Pill text="PANJANG!" color="red" size={60} />
    </Pop3>
  </Scene4>
);

const A10 = () => (
  <Scene4 {...sc('a10')} cam="in" amt={1.3}>
    <Bg a="#C9CFE0" b="#8E98B4" />
    <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0}}>
      <g transform="translate(540 300)">
        <ellipse cx={-80} cy={0} rx={130} ry={80} fill="#6E7891" />
        <ellipse cx={60} cy={-20} rx={150} ry={95} fill="#6E7891" />
        {Array.from({length: 10}, (_, i) => {
          const d = ((useSec() * 1.5 + i / 10) % 1);
          return <line key={i} x1={-180 + i * 38} y1={80 + d * 700} x2={-188 + i * 38} y2={110 + d * 700} stroke="#8FD3F4" strokeWidth={6} strokeLinecap="round" />;
        })}
      </g>
    </svg>
    <Ch x={360} w={300}>
      <Girl w={300} {...GIRL} outfit="dress" expr="sad" hands={[{t: 0, L: HAND.downL, R: HAND.downR}]} />
    </Ch>
    <Pop3 at={49.08} x={350} y={760}>
      <Pill text="MOOD ↓" color="navy" size={52} />
    </Pop3>
  </Scene4>
);

/* ---------- 0:50 shaving is a hassle ---------- */
const A11 = () => (
  <Scene4 {...sc('a11')} cam="in" amt={0.7} punch={[55.16]}>
    <Room kind="bath" />
    <G x={620} y={240}>
      <WallClock size={340} speed={6} t0={50.26} />
    </G>
    <Ch x={110} w={330}>
      <Girl w={330} {...GIRL} expr={useSec() > 54.9 ? 'pain' : 'think'} holdR="none" hands={[{t: 50, L: HAND.downL, R: HAND.chinR}, {t: 52.5, L: [120, 420], R: [330, 420]}]} />
    </Ch>
    <Pop3 at={52.76} x={500} y={700}>
      <div style={{transform: `rotate(${Math.sin(useSec() * 14) * 8}deg)`}}>
        <ToolIcon k="razor" size={240} />
      </div>
    </Pop3>
    <Pop3 at={53.96} x={600} y={1000}>
      <Pill text="HATI-HATI…" color="white" size={42} />
    </Pop3>
    <Pop3 at={55.16} x={260} y={240}>
      <Pill text="ADUH! LUKA" color="red" size={50} />
    </Pop3>
  </Scene4>
);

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

const A15 = () => (
  <Scene4 {...sc('a15')} cam="in" amt={0.7}>
    <Room kind="bath" />
    <ToolStorm t0={73.68} />
    <Ch x={360} w={300}>
      <Girl w={300} {...GIRL} expr={useSec() > 76.5 ? 'angry' : 'think'} hands={[{t: 70.8, L: HAND.downL, R: HAND.chinR}, {t: 76.4, L: HAND.cheekL, R: HAND.cheekR}]} />
    </Ch>
    <Pop3 at={77.3} x={230} y={230}>
      <Pill text="ALAT BERLAINAN?!" color="red" size={50} />
    </Pop3>
  </Scene4>
);

/* ---------- 1:18 the product ---------- */
const A16 = () => (
  <Scene4 {...sc('a16')} cam="in" amt={1}>
    <Bg a="#FFF3F7" b="#F7B6C8" />
    <Rays />
    <ToolStorm t0={-99} out={78.6} />
    <Floaters kind="sparkle" x={540} y={760} n={10} />
    <Ch x={390} w={300} ground={1230}>
      <Girl w={300} {...GIRL} expr="happy" bounce={0.5} hands={[{t: 0, L: HAND.hipL, R: HAND.waveR}]} />
    </Ch>
    <Pop3 at={80.54} x={300} y={1100}>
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
  const scenes = [A1, A2, A3, A4, A5, A6, A7, A8, A9, A10, A11, A12, A13, A14, A15, A16, A17, A18, A19, A20, A21, A22, A23, A24, A25, A26, A27, A28, A29];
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
