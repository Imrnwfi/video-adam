// Style 1 (sinematik) video: fakta udang pistol (pistol shrimp). Times are absolute seconds (captions-udang.json).
import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import captions from './captions-udang.json';
import {Bubble, Caption1, Handle1, Pop, Shot, W1, World, ramp, useSec} from './s1/ui1';
import {CommentCard, GlowArrow, VsBadge} from './s1/art-kangaroo';
import {Bubbles, Tag} from './s1/art-kapibara';
import {Bang, BottleStruggle, CavBubble, Fish, Jet, Laser, Paper, Sea, Shark, Shock, Shrimp, Thermo, lerp} from './s1/art-udang';

export const UDANG_S = 82.2;
const words = captions as W1[];

/** snap: quick close at time a */
const snapAt = (t: number, a: number) => (t < a ? 0 : t < a + 0.12 ? (t - a) / 0.12 : 1);

/* ---------- shots ---------- */

// 0–7.46 hook: udang kecil buat bunyi macam tembakan
const S1 = () => {
  const t = useSec();
  return (
    <Shot from={0} to={7.46} push={0.12}>
      <Sea />
      <div style={{position: 'absolute', left: lerp(t, 0, 2, -500, 100), top: 720}}>
        <Shrimp w={560} snap={snapAt(t, 5.2)} />
      </div>
      <Bubble at={0.2} x={380} y={420} text="PELIK WEH?!" />
      <Pop at={5.3} x={640} y={520}>
        <Bang size={340} />
      </Pop>
    </Shot>
  );
};

// 7.46–13.22 inilah pistol shrimp, kecil tapi...
const S2 = () => (
  <Shot from={7.46} to={13.22} push={0.1} pan={-20}>
    <Sea />
    <div style={{position: 'absolute', left: 60, top: 720}}>
      <Shrimp w={640} />
    </div>
    <Bubbles x={260} y={860} />
    <Pop at={7.9} x={300} y={500}>
      <Tag text="PISTOL SHRIMP" />
    </Pop>
    <Pop at={9.9} x={90} y={620}>
      <Tag text="SAIZ KECIL" />
    </Pop>
    <Bubble at={11.3} x={420} y={360} text="JANGAN MAIN-MAIN!" tail="right" />
  </Shot>
);

// 13.22–17.78 penyepit besar vs kecil
const S3 = () => {
  const t = useSec();
  return (
    <Shot from={13.22} to={17.78} push={0.16} pan={-80}>
      <Sea />
      <div style={{position: 'absolute', left: 20, top: 640}}>
        <Shrimp w={720} glow={ramp(t, 14.3, 0.4)} smallGlow={ramp(t, 15.9, 0.4)} />
      </div>
      <Pop at={14.3} x={600} y={470}>
        <Tag text="PENYEPIT BESAR" />
      </Pop>
      <Pop at={15.9} x={120} y={1090}>
        <Tag text="SEBELAH LAGI KECIL" />
      </Pop>
    </Shot>
  );
};

// 17.78–24.66 tutup penyepit laju → pancutan air
const S4 = () => {
  const t = useSec();
  return (
    <Shot from={17.78} to={24.66} push={0.1}>
      <Sea />
      <div style={{position: 'absolute', left: -80, top: 700}}>
        <Shrimp w={640} snap={snapAt(t, 20.2)} glow={1} />
      </div>
      <Pop at={17.9} x={120} y={520}>
        <Tag text="MODE SERANG" />
      </Pop>
      <Pop at={20.2} x={660} y={880}>
        <Jet w={420} p={ramp(t, 20.2, 0.5)} />
      </Pop>
      <Pop at={23.14} x={600} y={620}>
        <Tag text="LAJU GILA!" />
      </Pop>
    </Shot>
  );
};

// 24.66–32.06 gelembung kavitasi terbentuk
const S5 = () => {
  const t = useSec();
  return (
    <Shot from={24.66} to={32.06} push={0.14} pan={-40}>
      <Sea dark />
      <div style={{position: 'absolute', left: -240, top: 720}}>
        <Shrimp w={720} snap={1} />
      </div>
      <div style={{position: 'absolute', left: 470, top: 880}}>
        <Jet w={260} />
      </div>
      <div style={{position: 'absolute', left: 640, top: 770}}>
        <CavBubble size={360} r={ramp(t, 27.6, 1.6)} />
      </div>
      <Bubble at={25.74} x={120} y={460} text="GILA!" />
      <Pop at={30.14} x={420} y={560}>
        <Tag text="CAVITATION BUBBLE" />
      </Pop>
    </Shot>
  );
};

// 32.06–40.24 gelembung runtuh → letupan + mangsa pengsan
const S6 = () => {
  const t = useSec();
  const c = ramp(t, 32.8, 0.5);
  return (
    <Shot from={32.06} to={40.24} push={0.1}>
      <Sea dark />
      <div style={{position: 'absolute', left: 340, top: 640}}>
        <CavBubble size={360} r={1} c={c} />
      </div>
      {t >= 33.3 && (
        <div style={{position: 'absolute', left: 220, top: 520}}>
          <Shock size={600} />
        </div>
      )}
      <Pop at={34.22} x={80} y={420}>
        <Bang size={320} text="BOOM!" />
      </Pop>
      <Pop at={35.72} x={660} y={480}>
        <Tag text="TEKANAN KUAT" />
      </Pop>
      <div style={{position: 'absolute', left: 700, top: 1030}}>
        <Fish size={230} stunned={t >= 37.4} />
      </div>
      <Pop at={38.46} x={560} y={1170}>
        <Tag text="MANGSA PENGSAN" />
      </Pop>
    </Shot>
  );
};

// 40.24–43.60 tunggu dulu
const S7 = () => (
  <Shot from={40.24} to={43.6} push={0.2}>
    <Sea dark floor={false} />
    <AbsoluteFill style={{background: 'rgba(0,0,0,0.45)'}} />
    <div style={{position: 'absolute', left: 60, top: 720}}>
      <Shrimp w={620} />
    </div>
    <Bubble at={40.3} x={140} y={480} text="TUNGGU DULU..." />
    <Bubble at={42.44} x={640} y={640} text="?!" tail="right" />
  </Shot>
);

// 43.60–48.62 kajian Nature 2001
const S8 = () => (
  <Shot from={43.6} to={48.62} push={0.08} tilt={-1}>
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #3A4A66 0%, #141A28 70%)'}} />
    <Pop at={43.7} x={280} y={520}>
      <Paper w={520} />
    </Pop>
    <Pop at={45.18} x={120} y={420}>
      <Tag text="KAJIAN PENYELIDIK" />
    </Pop>
    <Pop at={47.14} x={560} y={1060}>
      <Tag text="JURNAL NATURE" />
    </Pop>
  </Shot>
);

// 48.62–54.62 gelembung runtuh keluar cahaya
const S9 = () => {
  const t = useSec();
  const c = ramp(t, 50.2, 1.2);
  const flash = t >= 51.4 ? 0.5 + 0.5 * Math.abs(Math.sin(t * 9)) : 0;
  return (
    <Shot from={48.62} to={54.62} push={0.16}>
      <Sea dark floor={false} />
      <AbsoluteFill style={{background: 'rgba(0,0,0,0.35)'}} />
      <div style={{position: 'absolute', left: 260, top: 560}}>
        <CavBubble size={560} r={1} c={c} flash={flash * ramp(t, 51.4, 0.2)} />
      </div>
      <Pop at={51.76} x={140} y={440}>
        <Tag text="PANCARAN CAHAYA ⚡" />
      </Pop>
      <Pop at={53.54} x={560} y={1120}>
        <Tag text="SANGAT SINGKAT" />
      </Pop>
    </Shot>
  );
};

// 54.62–63.24 suhu ≥ 5,000 K
const S10 = () => {
  const t = useSec();
  return (
    <Shot from={54.62} to={63.24} push={0.1}>
      <Sea dark floor={false} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 60% 50%, rgba(255,120,40,0.35), transparent 60%)'}} />
      <div style={{position: 'absolute', left: 140, top: 460}}>
        <Thermo p={ramp(t, 58.0, 4.0)} size={640} />
      </div>
      <div style={{position: 'absolute', left: 520, top: 700}}>
        <CavBubble size={360} r={0.4} flash={ramp(t, 58.8, 0.4)} />
      </div>
      <Pop at={55.84} x={360} y={420}>
        <Tag text="SUHU DALAM GELEMBUNG" />
      </Pop>
      <Pop at={60.3} x={480} y={1080}>
        <div style={{fontFamily: 'Anton, Impact, sans-serif', fontSize: 110, color: '#FFD21F', WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', textShadow: '0 0 30px rgba(255,140,40,0.9)'}}>≥ 5,000 K</div>
      </Pop>
    </Shot>
  );
};

// 63.24–67.70 senjata laser bawah laut
const S11 = () => (
  <Shot from={63.24} to={67.7} push={0.12}>
    <Sea />
    <div style={{position: 'absolute', left: -80, top: 720}}>
      <Shrimp w={600} snap={1} glow={1} />
    </div>
    <Pop at={65.34} x={640} y={890}>
      <Laser w={520} />
    </Pop>
    <Bubble at={63.3} x={160} y={480} text="BAYANGKAN..." />
    <Pop at={66.4} x={520} y={600}>
      <Tag text="LASER BAWAH LAUT" />
    </Pop>
  </Shot>
);

// 67.70–71.26 kita buka botol pun minta tolong
const S12 = () => (
  <Shot from={67.7} to={71.26} push={0.1}>
    <World sky="day" ground="grass" speed={0} />
    <Pop at={68.66} x={360} y={560}>
      <BottleStruggle size={380} />
    </Pop>
    <Bubble at={69.98} x={120} y={460} text="TOLONG BUKAKAN..." />
  </Shot>
);

// 71.26–79.28 udang kecil vs jerung besar
const S13 = () => (
  <Shot from={71.26} to={79.28} push={0.06}>
    <Sea />
    <Bubble at={71.3} x={300} y={420} text="SOALAN!" />
    <Pop at={74.6} x={60} y={640}>
      <Shrimp w={420} glow={1} />
    </Pop>
    <Pop at={75.6} x={660} y={540}>
      <VsBadge />
    </Pop>
    <Pop at={77.26} x={420} y={900}>
      <Shark w={520} />
    </Pop>
    <Pop at={74.16} x={300} y={560}>
      <Tag text="TAKUT MANA?" />
    </Pop>
  </Shot>
);

// 79.28–end komen
const S14 = () => (
  <Shot from={79.28} to={UDANG_S + 1} push={0.05}>
    <Sea />
    <AbsoluteFill style={{background: 'rgba(10,8,20,0.45)'}} />
    <Pop at={79.3} x={160} y={560}>
      <CommentCard name="@kawan_1" text="Udang la, ada laser!" />
    </Pop>
    <Pop at={80.0} x={160} y={740}>
      <CommentCard name="@kawan_2" text="Jerung tetap jerung" />
    </Pop>
    <Pop at={80.9} x={420} y={950}>
      <GlowArrow dir="down" size={240} />
    </Pop>
  </Shot>
);

export const UdangVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => (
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
    {watermark && <Handle1 text={watermark} opacity={watermarkOpacity} />}
    <Caption1 words={words} />
    <Audio src={staticFile('udang/voice.mp3')} />
  </AbsoluteFill>
);
