// Hana3 — Style 3 (oyster_crabb): story "Misi Aina" — Aina tries 3 plans to borrow Kak Long's pink
// Hana Femme bottle, gets caught because the scent is too nice, then product explainer + social proof + CTA.
// Full backdrops in every scene (hallway, bathroom, bedroom, living room, clinic, store), everything moves.
// Claims only as the voiceover words them; reviews are the user's uploaded screenshots. Only the user's SFX, sparingly.
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile} from 'remotion';
import {Girl, HAND} from './s3/Girl';
import {BeliBag, DownArrow, QMark} from './s3/art-mg';
import {Caption3, Handle3, Pill, Pop3, Room, W3, useSec} from './s3/ui3';
import {Enter, Scene4, Vignette} from './s3/cam';
import {Floaters} from './s3/broll';
import {LivingRoom, Scribble, Sofa} from './s3/art-alltou';
import {BedRoom, Bottle, OnBed} from './s3/art-acne5';
import {TV} from './s3/art-gosmell';
import {Cat} from './art-kucing';
import {CountUp, Foam, IngChip, Shot} from './s4/art-hana';
import {B3_ASP, Basket, Bot, MaskCucumber, MissionCard, NightHall, PhBalance, PlanStamp, ScentFill, SmallBottle, Treasure} from './s3/art-hana3';
import captions from './captions-hana3.json';

export const HANA3_S = 125.3;
const words = captions as W3[];

const GOOD = new Set(['misi', 'hana', 'femme', 'mousse', 'buih', 'lembut', 'wangi', 'aloe', 'vera', 'vitamin', 'e', 'chamomile', 'niacinamide', 'cranberry', 'ph', '22,000', '4.9', 'segar', 'berangin', 'set', 'nama', 'kuning', 'pink', 'hijau']);
const BAD = new Set(['habis', 'kantoi', 'berkerut', 'kosong', 'iritasi', 'sensitif', 'berbunyi', 'mengiau']);

const G: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => <div style={{position: 'absolute', left: x, top: y}}>{children}</div>;
const Ch: React.FC<{x: number; w: number; ground?: number; children: React.ReactNode}> = ({x, w, ground = 1250, children}) => <div style={{position: 'absolute', left: x, top: ground - 2 * w}}>{children}</div>;
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const AINA = {age: 0.8, outfit: 'pajama' as const};
const AINA_DAY = {age: 0.8, outfit: 'casual' as const};
const KAK = {glam: true, outfit: 'chic' as const};
const HOLD_PINK = {holdR: 'product' as const, product: 'hana/merah.png', productAsp: B3_ASP};

type S = {from: number; to: number; enter?: Enter};
const SC: Record<string, S> = {
  h1: {from: 0, to: 6.38, enter: 'iris'},
  h2: {from: 6.38, to: 10.34, enter: 'flash'},
  h3: {from: 10.34, to: 15.46, enter: 'zoom'},
  h4: {from: 15.46, to: 19.0, enter: 'flash'},
  h5: {from: 19.0, to: 21.78, enter: 'cut'},
  h6: {from: 21.78, to: 25.98, enter: 'zoom'},
  h7: {from: 25.98, to: 30.92, enter: 'whip'},
  h8: {from: 30.92, to: 36.22, enter: 'flash'},
  h9: {from: 36.22, to: 40.26, enter: 'whipL'},
  h10: {from: 40.26, to: 45.42, enter: 'zoom'},
  h11: {from: 45.42, to: 51.52, enter: 'flash'},
  h12: {from: 51.52, to: 54.74, enter: 'slide'},
  h13: {from: 54.74, to: 58.58, enter: 'zoom'},
  h14: {from: 58.58, to: 63.32, enter: 'cut'},
  h15: {from: 63.32, to: 67.54, enter: 'flash'},
  h16: {from: 67.54, to: 70.38, enter: 'whip'},
  h17: {from: 70.38, to: 77.3, enter: 'slide'},
  h18: {from: 77.3, to: 81.9, enter: 'zoom'},
  h19: {from: 81.9, to: 88.02, enter: 'flash'},
  h20: {from: 88.02, to: 92.46, enter: 'whip'},
  h21: {from: 92.46, to: 98.52, enter: 'whipL'},
  h22: {from: 98.52, to: 101.7, enter: 'zoom'},
  h23: {from: 101.7, to: 106.04, enter: 'flash'},
  h24: {from: 106.04, to: 109.7, enter: 'slide'},
  h25: {from: 109.7, to: 113.0, enter: 'slide'},
  h26: {from: 113.0, to: 116.58, enter: 'whip'},
  h27: {from: 116.58, to: 119.42, enter: 'zoom'},
  h28: {from: 119.42, to: HANA3_S + 1, enter: 'flash'},
};
const sc = (k: string) => SC[k];

/* counter shelf in the bathroom: two bottles sitting on the vanity top (y=1100) */
const TwoBots: React.FC<{h?: number; x?: number; gap?: number; glow?: boolean; base?: number}> = ({h = 520, x = 300, gap = 60, glow, base = 1100}) => (
  <>
    <G x={x} y={base - h}>
      <Bot which="hijau" h={h} glow={glow} />
    </G>
    <G x={x + h * B3_ASP + gap} y={base - h}>
      <Bot which="merah" h={h} glow={glow} />
    </G>
  </>
);

/* ---------- 0:00 hook: mission ---------- */
const H1 = () => (
  <Scene4 {...sc('h1')} cam="in" amt={0.7}>
    <BedRoom night dirt={0} />
    <Ch x={60} w={330} ground={1300}>
      <Girl w={330} {...AINA} expr="smug" look={0.6} hands={[{t: 0, L: HAND.downL, R: HAND.chinR}, {t: 3.0, L: HAND.hipL, R: HAND.waveR}]} />
    </Ch>
    <Pop3 at={0.3} x={180} y={170}>
      <Pill text="MALAM TU..." color="navy" size={52} />
    </Pop3>
    <G x={380} y={330}>
      <MissionCard at={2.26} />
    </G>
  </Scene4>
);

/* ---------- period nak datang, sabun habis ---------- */
const H2 = () => {
  const t = useSec();
  const shake = t > 9.54 ? Math.sin(t * 40) * 10 * Math.max(0, 1 - (t - 9.54) / 0.8) : 0;
  return (
    <Scene4 {...sc('h2')} cam="in" amt={0.8} punch={[9.54]}>
      <Room kind="bath" />
      <Ch x={120} w={360} ground={1270}>
        <Girl w={360} {...AINA} expr={t > 9.3 ? 'shock' : 'pain'} hands={[{t: 0, L: HAND.bellyL, R: HAND.bellyR}, {t: 8.4, L: HAND.downL, R: HAND.upR}]} />
      </Ch>
      {t > 8.4 && (
        <G x={600} y={700}>
          <div style={{transform: `rotate(${-150 + shake}deg)`, transformOrigin: '50% 50%'}}>
            <Bottle c="#E9F6FF" cap="#9AA6B2" w={120} h={240} label="SABUN" />
          </div>
        </G>
      )}
      <Pop3 at={6.5} x={130} y={200}>
        <Pill text="PERIOD DAH NAK DATANG" color="navy" size={46} />
      </Pop3>
      <Pop3 at={9.54} x={470} y={460}>
        <Pill text="SABUN HABIS!" color="red" size={54} />
      </Pop3>
    </Scene4>
  );
};

/* ---------- two bottles = treasure ---------- */
const H3 = () => (
  <Scene4 {...sc('h3')} cam="in" amt={1.2}>
    <Room kind="bath" />
    <G x={240} y={560}>
      <Treasure w={600} />
    </G>
    <TwoBots h={560} x={330} gap={70} glow />
    <Pop3 at={12.0} x={260} y={190}>
      <Pill text="CUMA ADA 2 BOTOL" color="navy" size={50} />
    </Pop3>
    <Pop3 at={14.24} x={180} y={320}>
      <Pill text="💎 HARTA KARUN KAK LONG" color="red" size={46} />
    </Pop3>
  </Scene4>
);

/* ---------- PLAN A: tiptoe ---------- */
const H4 = () => {
  const t = useSec();
  const x = -40 + lin(t, 16.42, 19.0) * 260;
  const bob = Math.abs(Math.sin(t * 7)) * 18;
  return (
    <Scene4 {...sc('h4')} cam="panR" amt={0.6}>
      <NightHall dark={0.3} />
      <G x={x} y={1250 - 640 - bob}>
        <Girl w={320} {...AINA} expr="grin" look={0.8} hands={[{t: 0, L: HAND.cheekL, R: HAND.mouthR}]} />
      </G>
      <PlanStamp at={15.46} letter="A" sub="JALAN SENYAP-SENYAP" />
    </Scene4>
  );
};

/* ---------- floor creaks, cat meows ---------- */
const H5 = () => {
  const t = useSec();
  const catIn = lin(t, 20.2, 20.6);
  return (
    <Scene4 {...sc('h5')} cam="in" amt={0.8} punch={[19.4, 21.04]}>
      <NightHall dark={0.3} creakAt={19.4} />
      <Ch x={220} w={320} ground={1250}>
        <Girl w={320} {...AINA} expr="shock" look={0.8} sweat={0.3} hands={[{t: 0, L: HAND.cheekL, R: HAND.cheekR}]} />
      </Ch>
      <G x={1080 - catIn * 420} y={1250 - 330}>
        <Cat size={300} perk={t > 21.04 ? 1 : 0} look={-1} />
      </G>
      <Pop3 at={21.04} x={600} y={700}>
        <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 84, color: '#FFE14A', WebkitTextStroke: '10px #1F2033', paintOrder: 'stroke fill', transform: 'rotate(8deg)'}}>MIAUUU!</div>
      </Pop3>
    </Scene4>
  );
};

/* ---------- door opens, jump into the basket ---------- */
const H6 = () => {
  const t = useSec();
  const open = lin(t, 21.9, 22.9);
  const j = lin(t, 24.16, 24.75);
  const ax = 200 + j * 170;
  const ay = 1250 - 600 - Math.sin(j * Math.PI) * 260 + j * 380;
  return (
    <Scene4 {...sc('h6')} cam="in" amt={0.7} punch={[24.7]}>
      <NightHall open={open} dark={0.3} />
      <AbsoluteFill style={{clipPath: 'inset(0 0 620px 0)'}}>
      <G x={ax} y={ay - j * 120}>
        <div style={{transform: `rotate(${j * 25}deg)`}}>
          <Girl w={300} {...AINA} expr="shock" hands={[{t: 0, L: HAND.cheekL, R: HAND.cheekR}, {t: 24.1, L: HAND.upR, R: HAND.waveR}]} />
        </div>
      </G>
      </AbsoluteFill>
      <Basket x={300} y={980} w={420} />
      <Pop3 at={22.64} x={420} y={200}>
        <Pill text="PINTU TERBUKA!" color="red" size={48} />
      </Pop3>
    </Scene4>
  );
};

/* ---------- Kak Long peeks, frowns, takes both bottles ---------- */
const H7 = () => {
  const t = useSec();
  const walk = lin(t, 29.4, 30.8);
  const peek = (Math.sin(t * 2) + 1) * 10;
  return (
    <Scene4 {...sc('h7')} cam="out" amt={0.6}>
      <NightHall open={1} dark={0.25} />
      {/* Aina's eyes peeking from the basket */}
      <AbsoluteFill style={{clipPath: 'inset(0 0 620px 0)'}}>
        <G x={340} y={1250 - 600 + 150 - peek}>
          <Girl w={300} {...AINA} expr="shock" look={1} />
        </G>
      </AbsoluteFill>
      <Basket x={300} y={980} w={420} />
      <G x={660 + walk * 340} y={1250 - 700}>
        <div style={{opacity: 1 - walk * 0.8}}>
          <Girl w={350} {...KAK} expr={t > 27.04 ? 'angry' : 'neutral'} look={-1} {...(t > 28.24 ? HOLD_PINK : {})} hands={[{t: 0, L: HAND.hipL, R: HAND.hipR}, {t: 28.24, L: HAND.downL, R: HAND.phoneR}]} />
        </div>
      </G>
      <Pop3 at={27.04} x={620} y={420}>
        <QMark size={140} />
      </Pop3>
      <Pop3 at={28.7} x={80} y={200}>
        <Pill text="BOTOL DIBAWA MASUK BILIK" color="navy" size={44} />
      </Pop3>
    </Scene4>
  );
};

/* ---------- PLAN B: loud drama on TV ---------- */
const H8 = () => {
  const t = useSec();
  const kx = -400 + lin(t, 35.94, 36.22) * 300;
  return (
    <Scene4 {...sc('h8')} cam="in" amt={0.6}>
      <LivingRoom />
      <G x={300} y={560}>
        <TV w={520} />
      </G>
      {t > 33.76 &&
        [0, 1, 2].map((i) => {
          const k = ((t * 1.5 + i / 3) % 1);
          return (
            <G key={i} x={820 + k * 120} y={600 - k * 200}>
              <div style={{fontSize: 70, opacity: 1 - k, transform: `rotate(${k * 30}deg)`}}>🔊</div>
            </G>
          );
        })}
      <Ch x={60} w={300} ground={1330}>
        <Girl w={300} {...AINA_DAY} expr="smug" look={0.5} hands={[{t: 0, L: HAND.downL, R: HAND.waveR}]} />
      </Ch>
      {t > 35.9 && (
        <G x={kx} y={1330 - 700}>
          <Girl w={350} {...KAK} outfit="pajama" expr="happy" look={1} />
        </G>
      )}
      <PlanStamp at={30.92} letter="B" color="#2B3350" sub="PAGI ESOKNYA" />
      <Pop3 at={34.98} x={560} y={1180}>
        <Pill text="KUAT-KUAT!" color="red" size={48} />
      </Pop3>
    </Scene4>
  );
};

/* Kak Long's room by day with a dresser holding the two bottles */
const KakRoom: React.FC<{bots?: boolean; evening?: boolean}> = ({bots = true, evening}) => (
  <>
    <BedRoom night={false} dirt={0} />
    {evening && <AbsoluteFill style={{background: 'rgba(255,150,60,0.16)'}} />}
    {bots && (
      <>
        <G x={40} y={860}>
          <div style={{width: 200, height: 40, background: '#8A5A3A', border: '5px solid #1F2033', borderRadius: 8}} />
        </G>
        <G x={58} y={600}>
          <Bot which="hijau" h={260} glow />
        </G>
        <G x={150} y={600}>
          <Bot which="merah" h={260} glow />
        </G>
      </>
    )}
  </>
);

/* ---------- sneak into Kak Long's room ---------- */
const H9 = () => {
  const t = useSec();
  const x = 820 - lin(t, 37.84, 39.6) * 460;
  return (
    <Scene4 {...sc('h9')} cam="panL" amt={0.7}>
      <KakRoom />
      <G x={x} y={1300 - 620 - Math.abs(Math.sin(t * 7)) * 14}>
        <Girl w={310} {...AINA_DAY} expr="grin" look={-1} hands={[{t: 0, L: HAND.downL, R: HAND.downR}, {t: 39.12, L: HAND.waveR, R: HAND.upR}]} />
      </G>
      <Pop3 at={37.84} x={340} y={200}>
        <Pill text="MENYELINAP MASUK" color="navy" size={46} />
      </Pop3>
      <Pop3 at={39.12} x={290} y={520}>
        <Pill text="DAH DEKAT!" color="green" size={44} />
      </Pop3>
    </Scene4>
  );
};

/* ---------- slippers coming back, hide under the bed ---------- */
const H10 = () => {
  const t = useSec();
  const hide = lin(t, 42.66, 43.3);
  return (
    <Scene4 {...sc('h10')} cam="in" amt={0.8} punch={[40.5]}>
      <KakRoom />
      {/* Aina ducks under the bed, then only her eyes peek out from the dark gap */}
      <AbsoluteFill style={{clipPath: 'inset(0 0 620px 0)'}}>
        <G x={380 + hide * 120} y={1300 - 620 + hide * 640}>
          <Girl w={310} {...AINA_DAY} expr="shock" look={-1} hands={[{t: 0, L: HAND.cheekL, R: HAND.cheekR}]} />
        </G>
      </AbsoluteFill>
      {hide > 0.9 && (
        <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0}}>
          <rect x="325" y="1222" width="630" height="76" fill="#2A2030" />
          {[600, 660].map((cx) => (
            <g key={cx}>
              <ellipse cx={cx} cy={1260} rx={20} ry={Math.sin(t * 3) > 0.95 ? 2 : 16} fill="#fff" />
              <circle cx={cx - 6 + Math.sin(t * 2) * 4} cy={1262} r={7} fill="#1F2033" />
            </g>
          ))}
        </svg>
      )}
      {t > 40.5 && t < 43.5 && (
        <>
          {[0, 1, 2, 3].map((i) => {
            const k = lin(t, 40.5 + i * 0.35, 40.7 + i * 0.35);
            return (
              <G key={i} x={-20 + i * 70} y={1220 - (i % 2) * 40}>
                <div style={{fontSize: 70, opacity: k, transform: `scale(${k})`}}>🩴</div>
              </G>
            );
          })}
          <Pop3 at={40.83} x={40} y={1050}>
            <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 70, color: '#FFE14A', WebkitTextStroke: '10px #1F2033', paintOrder: 'stroke fill'}}>TAP TAP TAP</div>
          </Pop3>
        </>
      )}
      <Pop3 at={42.66} x={280} y={200}>
        <Pill text="MENYOROK BAWAH KATIL" color="navy" size={44} />
      </Pop3>
      <Pop3 at={44.22} x={330} y={330}>
        <Pill text="TANGAN KOSONG 😩" color="red" size={50} />
      </Pop3>
    </Scene4>
  );
};

/* Kak Long lying with mask + cucumbers */
const KakLying: React.FC<{maskAt?: number; cucAt?: number; dropAt?: number; sniff?: boolean}> = ({maskAt, cucAt, dropAt, sniff}) => {
  const t = useSec();
  const open = dropAt !== undefined && t > dropAt + 0.2;
  return (
    <OnBed>
      <Girl w={300} {...KAK} outfit="pajama" expr={open ? 'shock' : 'sleepy'} sniff={sniff} />
      <MaskCucumber w={300} maskAt={maskAt} cucAt={cucAt} dropAt={dropAt} />
    </OnBed>
  );
};

/* ---------- PLAN C: evening, mask + cucumber ---------- */
const H11 = () => (
  <Scene4 {...sc('h11')} cam="in" amt={0.8}>
    <KakRoom bots={false} evening />
    <KakLying maskAt={49.42} cucAt={50.24} />
    <Floaters kind="z" x={300} y={700} n={4} />
    <PlanStamp at={45.42} letter="C" color="#33B25B" sub="USAHA TERAKHIR" />
    <Pop3 at={49.42} x={430} y={560}>
      <Pill text="MASKER + TIMUN 🥒" color="green" size={42} />
    </Pop3>
  </Scene4>
);

/* ---------- crawling in with a small bottle ---------- */
const H12 = () => {
  const t = useSec();
  const x = -260 + lin(t, 51.8, 54.4) * 420;
  const bob = Math.abs(Math.sin(t * 6)) * 12;
  return (
    <Scene4 {...sc('h12')} cam="panR" amt={0.6}>
      <KakRoom bots={false} evening />
      <KakLying maskAt={0} cucAt={0} />
      <G x={x} y={1050 - bob}>
        <div style={{transform: 'rotate(62deg)', transformOrigin: '50% 50%'}}>
          <Girl w={240} {...AINA_DAY} expr="grin" look={1} hands={[{t: 0, L: HAND.downL, R: HAND.upR}]} />
        </div>
      </G>
      <G x={x + 330} y={1120 - bob}>
        <SmallBottle size={90} />
      </G>
      <Pop3 at={51.8} x={360} y={200}>
        <Pill text="MERANGKAK MASUK..." color="navy" size={46} />
      </Pop3>
    </Scene4>
  );
};

/* ---------- pump the pink bottle, soft foam ---------- */
const H13 = () => {
  const t = useSec();
  const press = t > 55.0 && t < 55.6 ? Math.sin(((t - 55.0) / 0.6) * Math.PI) : 0;
  return (
    <Scene4 {...sc('h13')} cam="in" amt={1.2} punch={[56.48]}>
      <KakRoom bots={false} evening />
      <AbsoluteFill style={{background: 'rgba(255,255,255,0.25)'}} />
      <G x={250} y={300 + press * 40}>
        <Bot which="merah" h={820} />
      </G>
      {/* pressing hand */}
      <G x={330} y={200 + press * 60}>
        <svg width="160" height="140" viewBox="0 0 160 140">
          <rect x="20" y="40" width="120" height="80" rx="38" fill="#F6C9A6" stroke="#1F2033" strokeWidth={5} />
          <rect x="40" y="10" width="34" height="60" rx="16" fill="#F6C9A6" stroke="#1F2033" strokeWidth={5} />
        </svg>
      </G>
      <G x={700} y={360}>
        <Foam t0={56.48} size={320} />
      </G>
      <G x={760} y={820}>
        <SmallBottle size={150} />
      </G>
      <Pop3 at={56.48} x={460} y={180}>
        <Pill text="BUIH LEMBUT ☁️" color="white" size={48} />
      </Pop3>
    </Scene4>
  );
};

/* ---------- scent fills the room, Kak Long sniffs, cucumber falls ---------- */
const H14 = () => (
  <Scene4 {...sc('h14')} cam="out" amt={0.7} punch={[62.2]}>
    <KakRoom bots={false} evening />
    <KakLying maskAt={0} cucAt={0} dropAt={62.2} sniff />
    <ScentFill t0={58.58} x={160} y={1100} />
    <Ch x={20} w={250} ground={1300}>
      <Girl w={250} {...AINA_DAY} expr="shock" {...HOLD_PINK} hands={[{t: 0, L: HAND.cheekL, R: HAND.phoneR}]} />
    </Ch>
    <Pop3 at={58.92} x={160} y={200}>
      <Pill text="WANGI PENUH SATU BILIK 🌸" color="red" size={44} />
    </Pop3>
    <Pop3 at={62.2} x={560} y={560}>
      <Pill text="TIMUN JATUH!" color="navy" size={44} />
    </Pop3>
  </Scene4>
);

/* ---------- KANTOI ---------- */
const H15 = () => (
  <Scene4 {...sc('h15')} cam="in" amt={0.6} punch={[63.32]}>
    <KakRoom bots={false} evening />
    <Ch x={70} w={300} ground={1300}>
      <Girl w={300} {...AINA_DAY} expr="shock" blush {...HOLD_PINK} hands={[{t: 0, L: HAND.cheekL, R: HAND.phoneR}]} />
    </Ch>
    <Ch x={600} w={370} ground={1300}>
      <Girl w={370} {...KAK} outfit="pajama" expr="angry" look={-1} hands={[{t: 0, L: HAND.hipL, R: HAND.hipR}]} />
    </Ch>
    <Pop3 at={63.32} x={200} y={170}>
      <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 170, color: '#E8463A', WebkitTextStroke: '14px #1F2033', paintOrder: 'stroke fill', transform: 'rotate(-6deg)'}}>KANTOI!</div>
    </Pop3>
    <Pop3 at={64.32} x={120} y={420}>
      <Pill text="BUKAN SEBAB BUNYI ❌" color="white" size={44} />
    </Pop3>
    <Pop3 at={65.62} x={150} y={530}>
      <Pill text="SEBAB WANGI SANGAT 🌸" color="green" size={46} />
    </Pop3>
  </Scene4>
);

/* ---------- Aina tak salah pilih ---------- */
const H16 = () => (
  <Scene4 {...sc('h16')} cam="in" amt={0.7}>
    <Room kind="bath" />
    <Ch x={110} w={360} ground={1270}>
      <Girl w={360} {...AINA_DAY} expr="happy" bounce={0.5} {...HOLD_PINK} hands={[{t: 0, L: HAND.waveR, R: HAND.phoneR}]} />
    </Ch>
    <G x={620} y={560}>
      <Bot which="merah" h={540} glow />
    </G>
    <Pop3 at={68.82} x={160} y={220}>
      <Pill text="AINA TAK SALAH PILIH ✅" color="green" size={50} />
    </Pop3>
  </Scene4>
);

/* ---------- pH balance + sensitive skin (clinic) ---------- */
const H17 = () => (
  <Scene4 {...sc('h17')} cam="in" amt={0.6}>
    <Room kind="clinic" />
    <Ch x={640} w={330} ground={1290}>
      <Girl w={330} outfit="doctor" expr="happy" talk hands={[{t: 0, L: HAND.downL, R: HAND.waveR}]} />
    </Ch>
    <G x={40} y={560}>
      <PhBalance t0={72.08} w={620} />
    </G>
    <Pop3 at={70.38} x={100} y={200}>
      <Pill text="KAWASAN INTIM WANITA" color="navy" size={46} />
    </Pop3>
    <Pop3 at={72.08} x={100} y={320}>
      <Pill text="ADA KESEIMBANGAN pH SENDIRI" color="green" size={40} />
    </Pop3>
    <Pop3 at={76.34} x={140} y={1080}>
      <Pill text="KULIT LEBIH SENSITIF" color="red" size={44} />
    </Pop3>
  </Scene4>
);

/* ---------- choose a gentle cleanser made for intimate area ---------- */
const H18 = () => (
  <Scene4 {...sc('h18')} cam="panR" amt={0.6}>
    <Room kind="store" />
    <Ch x={80} w={340} ground={1300}>
      <Girl w={340} glam outfit="casual" expr="think" hands={[{t: 0, L: HAND.downL, R: HAND.chinR}]} />
    </Ch>
    <G x={520} y={420}>
      <Floaters kind="sparkle" x={160} y={300} n={6} />
    </G>
    <TwoBots h={420} x={560} gap={40} base={1080} />
    <Pop3 at={77.86} x={100} y={200}>
      <Pill text="RAMAI PILIH PENCUCI LEMBUT" color="navy" size={44} />
    </Pop3>
    <Pop3 at={80.02} x={150} y={320}>
      <Pill text="KHAS KAWASAN INTIM" color="green" size={46} />
    </Pop3>
  </Scene4>
);

/* ---------- product reveal ---------- */
const H19 = () => {
  const t = useSec();
  const rise = (d: number) => 1 - lin(t, 82.28 + d, 82.9 + d);
  return (
    <Scene4 {...sc('h19')} cam="in" amt={0.9} punch={[82.28]}>
      <Room kind="bath" />
      <G x={260} y={1100 - 700 + rise(0) * 900}>
        <Bot which="hijau" h={700} glow />
      </G>
      <G x={560} y={1100 - 700 + rise(0.2) * 900}>
        <Bot which="merah" h={700} glow />
      </G>
      <G x={720} y={330}>
        <Foam t0={85.83} size={300} />
      </G>
      <Pop3 at={82.28} x={250} y={170}>
        <Pill text="HANA FEMME" color="navy" size={72} />
      </Pop3>
      <Pop3 at={83.28} x={140} y={300}>
        <Pill text="PENCUCI INTIMATE • MOUSSE" color="white" size={42} />
      </Pop3>
    </Scene4>
  );
};

/* ---------- green = period ---------- */
const H20 = () => (
  <Scene4 {...sc('h20')} cam="in" amt={0.7}>
    <Room kind="bath" />
    <G x={80} y={1100 - 820}>
      <Bot which="hijau" h={820} glow tilt={-4} />
    </G>
    <Pop3 at={88.24} x={330} y={190}>
      <Pill text="HIJAU = WAKTU PERIOD" color="green" size={42} />
    </Pop3>
    <Pop3 at={90.52} x={440} y={520}>
      <IngChip k="aloe" text="Aloe vera" color="#DCF5D0" />
    </Pop3>
    <Pop3 at={91.42} x={440} y={700}>
      <IngChip k="vitE" text="Vitamin E" color="#FFF1B8" />
    </Pop3>
  </Scene4>
);

/* ---------- pink = daily ---------- */
const H21 = () => (
  <Scene4 {...sc('h21')} cam="in" amt={0.7}>
    <Room kind="bath" />
    <G x={640} y={1100 - 820}>
      <Bot which="merah" h={820} glow tilt={4} />
    </G>
    <Pop3 at={92.66} x={60} y={230}>
      <Pill text="PINK = PENJAGAAN HARIAN" color="red" size={42} />
    </Pop3>
    <Pop3 at={94.74} x={60} y={400}>
      <IngChip k="vitE" text="Vitamin E" color="#FFF1B8" />
    </Pop3>
    <Pop3 at={95.86} x={60} y={550}>
      <IngChip k="chamomile" text="Chamomile" color="#FFF6D6" />
    </Pop3>
    <Pop3 at={96.6} x={60} y={700}>
      <IngChip k="niacin" text="Niacinamide" color="#E2ECFF" />
    </Pop3>
    <Pop3 at={97.56} x={60} y={850}>
      <IngChip k="cranberry" text="Cranberry" color="#FFD9E2" />
    </Pop3>
  </Scene4>
);

/* ---------- both help maintain pH balance ---------- */
const H22 = () => (
  <Scene4 {...sc('h22')} cam="out" amt={0.6}>
    <Room kind="bath" />
    <G x={280} y={250}>
      <PhBalance t0={98.6} w={520} />
    </G>
    <TwoBots h={400} x={370} gap={60} />
    <Pop3 at={99.02} x={130} y={160}>
      <Pill text="BANTU KEKALKAN KESEIMBANGAN pH" color="green" size={36} />
    </Pop3>
  </Scene4>
);

/* ---------- 22,000 sold, rating 4.9 ---------- */
const H23 = () => (
  <Scene4 {...sc('h23')} cam="in" amt={0.6}>
    <Room kind="store" />
    <G x={30} y={240}>
      <Shot file="hana3/listing.jpg" srcH={192} w={980} hl={[{x: 280, w: 180, y: 141, at: 102.16}, {x: 88, w: 70, y: 141, at: 104.38}]} />
    </G>
    <G x={120} y={560}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
        <span style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 60, color: '#fff', WebkitTextStroke: '10px #1F2033', paintOrder: 'stroke fill'}}>LEBIH</span>
        <CountUp t0={102.16} to={22000} dur={1.1} size={170} color="#FFE14A" />
        <span style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 60, color: '#fff', WebkitTextStroke: '10px #1F2033', paintOrder: 'stroke fill'}}>TERJUAL</span>
      </div>
    </G>
    <Pop3 at={104.38} x={300} y={1000}>
      <Pill text="⭐ RATING 4.9" color="navy" size={58} />
    </Pop3>
    <G x={850} y={760}>
      <Bot which="merah" h={330} />
    </G>
  </Scene4>
);

/* ---------- reviews ---------- */
const H24 = () => (
  <Scene4 {...sc('h24')} cam="in" amt={0.6}>
    <Room kind="bath" />
    <G x={30} y={330}>
      <Shot file="hana/shot3.jpg" srcH={345} w={980} hl={[{x: 190, w: 810, y: 206, at: 107.04}, {x: 40, w: 640, y: 257, at: 108.34}]} badge="REVIEW" />
    </G>
    <G x={420} y={1100 - 430}>
      <Bot which="hijau" h={430} glow />
    </G>
    <Pop3 at={107.64} x={90} y={200}>
      <Pill text="BERANGIN & SEGAR 🍃" color="green" size={46} />
    </Pop3>
  </Scene4>
);

const H25 = () => (
  <Scene4 {...sc('h25')} cam="in" amt={0.6}>
    <Room kind="bath" />
    <G x={30} y={330}>
      <Shot file="hana3/review1.jpg" srcH={354} w={980} hl={[{x: 665, w: 300, y: 162, at: 110.64}, {x: 40, w: 745, y: 213, at: 111.52}]} badge="REVIEW" />
    </G>
    <G x={160} y={760}>
      <Foam t0={110.64} size={300} />
    </G>
    <G x={560} y={1100 - 430}>
      <Bot which="merah" h={430} glow />
    </G>
    <Pop3 at={110.86} x={140} y={200}>
      <Pill text="BUIH BANYAK, TAK IRITASI" color="navy" size={44} />
    </Pop3>
  </Scene4>
);

/* ---------- Kak Long buys Aina her own set ---------- */
const H26 = () => (
  <Scene4 {...sc('h26')} cam="in" amt={0.6}>
    <LivingRoom />
    <Ch x={60} w={360} ground={1330}>
      <Girl w={360} {...KAK} expr="happy" look={1} hands={[{t: 0, L: HAND.downL, R: HAND.tableR}]} />
    </Ch>
    <Ch x={640} w={310} ground={1330}>
      <Girl w={310} {...AINA_DAY} expr="happy" bounce={1} blush hands={[{t: 0, L: HAND.cheekL, R: HAND.cheekR}]} />
    </Ch>
    <Pop3 at={114.46} x={390} y={760}>
      <div style={{display: 'flex', gap: 10, alignItems: 'flex-end'}}>
        <Bot which="hijau" h={300} />
        <Bot which="merah" h={300} />
      </div>
    </Pop3>
    <Floaters kind="heart" x={760} y={560} n={6} />
    <Sofa y={1180} />
    <Pop3 at={115.24} x={180} y={210}>
      <Pill text="SATU SET UNTUK AINA 🎁" color="green" size={46} />
    </Pop3>
  </Scene4>
);

/* ---------- bottle now has a name ---------- */
const H27 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('h27')} cam="in" amt={1.1} punch={[118.54]}>
      <Room kind="bath" />
      <G x={330} y={1100 - 900}>
        <Bot which="merah" h={900} label={t > 118.54 ? 'AINA ♥' : undefined} />
      </G>
      <Ch x={-20} w={260} ground={1300}>
        <Girl w={260} {...AINA_DAY} expr="smug" look={1} hands={[{t: 0, L: HAND.downL, R: HAND.waveR}]} />
      </Ch>
      <Pop3 at={118.54} x={560} y={240}>
        <Pill text="ADA NAMA! 😂" color="red" size={46} />
      </Pop3>
    </Scene4>
  );
};

/* ---------- CTA ---------- */
const H28 = () => (
  <Scene4 {...sc('h28')} cam="in" amt={0.5} punch={[121.64]}>
    <Room kind="store" />
    <TwoBots h={560} x={110} gap={40} base={1120} />
    <Pop3 at={119.56} x={150} y={180}>
      <Pill text="NAK SATU SET SENDIRI?" color="navy" size={50} />
    </Pop3>
    <Pop3 at={121.64} x={620} y={620}>
      <BeliBag size={300} />
    </Pop3>
    <Pop3 at={121.9} x={700} y={960}>
      <DownArrow />
    </Pop3>
    <Pop3 at={122.46} x={60} y={310}>
      <Pill text="SEBELUM ADIK KORANG MENYELINAP 😏" color="red" size={34} />
    </Pop3>
    <G x={800} y={1180 - 330}>
      <Cat size={220} look={-1} />
    </G>
  </Scene4>
);

/* ---------- SFX: only the user's uploaded sounds, sparingly ---------- */
// sfx3 = pop/click, sfx2 = impact hit, sfx4 = big swoosh
const SFX: [string, number, number?][] = [
  ['sfx3', 15.46, 0.6], // Plan A
  ['sfx2', 19.4, 0.45], // lantai berbunyi
  ['sfx3', 21.04, 0.5], // miau
  ['sfx3', 30.92, 0.6], // Plan B
  ['sfx3', 45.42, 0.6], // Plan C
  ['sfx2', 63.32, 0.55], // KANTOI
  ['sfx4', 82.28, 0.6], // Hana Femme
  ['sfx3', 102.16, 0.6], // 22,000
  ['sfx3', 121.64, 0.8], // beg kuning
];

export const Hana3Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const scenes = [H1, H2, H3, H4, H5, H6, H7, H8, H9, H10, H11, H12, H13, H14, H15, H16, H17, H18, H19, H20, H21, H22, H23, H24, H25, H26, H27, H28];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {scenes.map((C, i) => (
        <C key={i} />
      ))}
      <Vignette k={0.25} />
      <Caption3 words={words} good={GOOD} bad={BAD} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('hana3/voice.mp3')} />
      {SFX.map(([f, s, v], i) => (
        <Sequence key={`s${i}`} from={Math.round(s * 30)} durationInFrames={110}>
          <Audio src={staticFile(`hana/${f}.mp3`)} volume={v ?? 0.6} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
