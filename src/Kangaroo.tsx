// Style 1 (baharu, cinematic): fakta kangaroo. Times are absolute seconds on the voiceover (captions-kangaroo.json).
import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import captions from './captions-kangaroo.json';
import {Bubble, Caption1, Grade, Handle1, PhotoFit, Pop, Shot, TopLabel, W1, World, ramp, useSec} from './s1/ui1';
import {
  AusFlag,
  CommentCard,
  GlowArrow,
  Joey,
  Kangaroo,
  MediaBadge,
  NoSign,
  Panda,
  PouchSection,
  ScaleG,
  Thumb,
  VsBadge,
  hopPhase,
  lerp,
} from './s1/art-kangaroo';

export const KANGAROO_S = 74.4;
const words = captions as W1[];
const JOEY = staticFile('kangaroo/joey.jpg');

/* ---------- scenes ---------- */

const K1 = () => {
  const t = useSec();
  return (
    <Shot from={0} to={2.12} push={0.1}>
      <World sky="day" speed={1100} />
      <div style={{position: 'absolute', left: lerp(t, 0, 2.1, -380, 700), top: 640}}>
        <Kangaroo size={420} hop={hopPhase(t, 0.62)} />
      </div>
      <TopLabel at={0.05} until={1.1} text="[PELIK] WEH!" size={96} />
      <TopLabel at={1.1} text="KORANG [TAHU] TAK?" size={80} />
    </Shot>
  );
};

const K2 = () => (
  <Shot from={2.12} to={6.96} push={0.06}>
    <PhotoFit src={JOEY} from={2.12} to={6.96} aspect={1320 / 989} top={470} z0={1} z1={1.15} ox="40%" />
    <TopLabel at={2.3} until={4.92} text="BARU [LAHIR]" size={90} />
    <TopLabel at={4.92} text="LEBIH KECIL DARI [IBU JARI]" size={60} />
    <Pop at={4.92} x={800} y={720}>
      <Thumb size={200} />
    </Pop>
  </Shot>
);

const K3 = () => {
  const t = useSec();
  return (
    <Shot from={6.96} to={13.06} push={0.12} pan={-30}>
      <World sky="day" speed={70} />
      <div style={{position: 'absolute', left: 60, top: 580}}>
        <Kangaroo size={500} pouch />
      </div>
      <TopLabel at={7.88} until={10.46} text="[SEEKOR] KANGAROO BESAR" size={62} />
      <Pop at={10.46} x={630} y={1000}>
        <ScaleG grams={t >= 11.3 ? '1.9 g' : '0.0 g'} size={360} />
      </Pop>
      <Pop at={9.04} x={740} y={940}>
        <Joey size={110} />
      </Pop>
      <TopLabel at={10.46} text="[< 2] GRAM!" size={110} />
    </Shot>
  );
};

const K4a = () => (
  <Shot from={13.06} to={16.14} push={0.1}>
    <PhotoFit src={JOEY} from={13.06} to={16.14} aspect={1320 / 989} top={470} z0={1.25} z1={1.45} ox="38%" />
    <TopLabel at={14.54} text="BELUM [BERKEMBANG]" size={74} />
  </Shot>
);

const K4b = () => {
  const t = useSec();
  const p = ramp(t, 16.86, 2.8);
  const jx = lerp(p, 0, 1, 560, 330);
  const jy = lerp(p, 0, 1, 1140, 870);
  return (
    <Shot from={16.14} to={21.68} push={0.1} rise={-20}>
      <World sky="sunset" speed={30} />
      <div style={{position: 'absolute', left: -160, top: 300}}>
        <Kangaroo size={760} pouch />
      </div>
      <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0}}>
        <path d="M600 1180 Q520 1060 440 990 T360 900" fill="none" stroke="#fff" strokeWidth={8} strokeDasharray="18 16" opacity={0.85 * ramp(t, 16.5, 0.4)} />
      </svg>
      {t < 19.9 && (
        <div style={{position: 'absolute', left: jx, top: jy, transform: `rotate(-35deg) scale(${t > 19.4 ? 1 - ramp(t, 19.4, 0.5) : 1})`}}>
          <Joey size={90} />
        </div>
      )}
      <TopLabel at={16.86} until={17.96} text="[MERANGKAK] SENDIRI" size={70} />
      <TopLabel at={17.96} text="MASUK [KANTONG]" size={84} />
    </Shot>
  );
};

const K5 = () => (
  <Shot from={21.68} to={28.88} push={0.08} pan={20}>
    <World sky="sunset" speed={50} />
    <div style={{position: 'absolute', left: 300, top: 640}}>
      <Kangaroo size={440} pouch />
    </div>
    <TopLabel at={21.9} until={24.62} text="LAGI [PELIK]!" size={96} />
    <TopLabel at={24.62} text="[TANGGUH] KEHAMILAN" size={72} />
    <Pop at={24.62} x={760} y={560}>
      <MediaBadge kind="pause" size={190} />
    </Pop>
    <Bubble at={27.0} x={90} y={560} text="HA HA!" />
    <Bubble at={27.48} x={300} y={720} text="BUKAN TAK NAK ANAK!" tail="right" />
  </Shot>
);

const K6 = () => {
  const t = useSec();
  const paused = t >= 33.5 && t < 35.98;
  return (
    <Shot from={28.88} to={40.02} push={0.1}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #3A1E14, #0B0604 75%)'}} />
      <Pop at={28.9} x={160} y={540}>
        <PouchSection embryo={t < 33.5 ? ramp(t, 32.0, 1.4) * 0.4 : t < 35.98 ? 0.4 : 0.4 + ramp(t, 37.68, 1.6) * 0.6} paused={paused} />
      </Pop>
      <TopLabel at={28.9} until={31.82} text="ANAK [PERTAMA] DALAM KANTONG" size={64} />
      <TopLabel at={31.82} until={35.98} text="[EMBRIO] ANAK SETERUSNYA" size={60} />
      <TopLabel at={35.98} text="[DISAMBUNG] SEMULA" size={74} />
      <Pop at={33.5} until={35.98} x={800} y={700}>
        <MediaBadge kind="pause" size={170} />
      </Pop>
      <Pop at={35.98} x={800} y={700}>
        <MediaBadge kind="play" size={170} />
      </Pop>
      <Grade />
    </Shot>
  );
};

const K7 = () => (
  <Shot from={40.02} to={47.34} push={0.1} pan={-60}>
    <World sky="day" speed={40} />
    <div style={{position: 'absolute', left: 280, top: 580}}>
      <Kangaroo size={500} glowTail={useSec() >= 40.88} />
    </div>
    <TopLabel at={40.88} until={43.92} text="[EKOR] BESAR & PANJANG" size={66} />
    <TopLabel at={43.92} text="BUKAN SEKADAR [IMBANG] BADAN" size={64} />
  </Shot>
);

const K8 = () => {
  const t = useSec();
  const step = Math.max(0, Math.sin((t - 47.34) * 3));
  return (
    <Shot from={47.34} to={52.58} push={0.06}>
      <World sky="day" speed={110} />
      <div style={{position: 'absolute', left: lerp(t, 47.34, 52.58, 60, 300), top: 600 - step * 14}}>
        <Kangaroo size={480} glowTail={t >= 48.7} />
      </div>
      <TopLabel at={47.4} until={49.62} text="JALAN [PERLAHAN]" size={80} />
      <TopLabel at={49.62} text="KAKI KE-[5]" size={120} />
      <Pop at={51.06} x={680} y={1010}>
        <GlowArrow dir="right" size={300} />
      </Pop>
    </Shot>
  );
};

const K9 = () => {
  const t = useSec();
  const back = t >= 57.32;
  return (
    <Shot from={52.58} to={59.6} push={0.06} tilt={-1}>
      <World sky="day" speed={back ? 0 : 800} />
      <div style={{position: 'absolute', left: 300, top: 620}}>
        <Kangaroo size={460} hop={back ? null : hopPhase(t, 0.55)} />
      </div>
      <TopLabel at={53.94} until={57.32} text="AKSI [MELOMPAT]" size={84} />
      <TopLabel at={57.32} text="TAK BOLEH [UNDUR]!" size={84} />
      <Pop at={57.32} x={30} y={980}>
        <GlowArrow dir="left" size={280} color="#FF6B6B" />
      </Pop>
      <Pop at={57.7} x={70} y={900}>
        <NoSign size={200} />
      </Pop>
    </Shot>
  );
};

const K10 = () => (
  <Shot from={59.6} to={63.5} push={0.08} pan={30}>
    <World sky="dawn" speed={40} />
    <div style={{position: 'absolute', left: 650, top: 470}}>
      <AusFlag size={330} />
    </div>
    <div style={{position: 'absolute', left: 90, top: 620}}>
      <Kangaroo size={440} />
    </div>
    <TopLabel at={59.7} until={61.56} text="[AUSTRALIA]" size={100} />
    <TopLabel at={61.56} text="SIMBOL [KEMAJUAN]" size={78} />
    <Pop at={61.56} x={560} y={1060}>
      <GlowArrow dir="right" size={260} />
    </Pop>
  </Shot>
);

const K11 = () => (
  <Shot from={63.5} to={69.9} push={0.06}>
    <World sky="night" speed={20} sun={false} />
    <div style={{position: 'absolute', left: 50, top: 680}}>
      <Kangaroo size={350} />
    </div>
    <Pop at={68.92} x={700} y={770}>
      <Panda size={330} />
    </Pop>
    <Pop at={68.4} x={400} y={800}>
      <VsBadge />
    </Pop>
    <TopLabel at={63.6} until={64.9} text="AKU NAK [TANYA]" size={84} />
    <TopLabel at={64.9} until={68.02} text="BELA HAIWAN [EKSOTIK]?" size={66} />
    <TopLabel at={68.02} text="[KANGAROO] KE [PANDA]?" size={70} />
  </Shot>
);

const K12 = () => (
  <Shot from={69.9} to={KANGAROO_S + 1} push={0.05}>
    <World sky="sunset" speed={30} />
    <AbsoluteFill style={{background: 'rgba(10,8,20,0.45)'}} />
    <Pop at={70.1} x={160} y={600}>
      <CommentCard name="@kawan_1" text="KANGAROO!!" />
    </Pop>
    <Pop at={70.7} x={160} y={780}>
      <CommentCard name="@kawan_2" text="Panda la comel" />
    </Pop>
    <Pop at={71.4} x={420} y={980}>
      <GlowArrow dir="down" size={240} />
    </Pop>
    <TopLabel at={69.95} text="[KOMEN] DEKAT BAWAH!" size={66} />
  </Shot>
);

export const KangarooVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <K1 />
    <K2 />
    <K3 />
    <K4a />
    <K4b />
    <K5 />
    <K6 />
    <K7 />
    <K8 />
    <K9 />
    <K10 />
    <K11 />
    <K12 />
    {watermark && <Handle1 text={watermark} opacity={watermarkOpacity} />}
    <Caption1 words={words} />
    <Audio src={staticFile('kangaroo/voice.mp3')} />
  </AbsoluteFill>
);
