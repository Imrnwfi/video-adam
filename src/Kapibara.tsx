// Style 1 (sinematik) video: fakta kapibara. Times are absolute seconds on the voiceover (captions-kapibara.json).
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import captions from './captions-kapibara.json';
import {Bubble, Caption1, Grade, Handle1, Pop, Shot, W1, World, ramp, useSec} from './s1/ui1';
import {CommentCard, GlowArrow, ScaleG, VsBadge} from './s1/art-kangaroo';
import {BirdSvg, Bubbles, Croc, HeadTop, Human, Kapibara, Kucing, Medal, Monkey, Shades, Tag, Tikus, Timer, Water, WebFoot, lerp} from './s1/art-kapibara';

export const KAPIBARA_S = 75.6;
const words = captions as W1[];

/** underwater backdrop with light rays */
const Underwater: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #3FA4D8 0%, #1A5E8E 40%, #0A2A44 100%)'}}>
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: 120 + i * 240 + Math.sin(frame * 0.02 + i) * 40,
            top: -200,
            width: 90,
            height: 1700,
            background: 'linear-gradient(180deg, rgba(255,255,255,0.28), transparent 80%)',
            transform: `rotate(${12 - i * 4}deg)`,
            filter: 'blur(14px)',
          }}
        />
      ))}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 360, background: 'linear-gradient(180deg, transparent, #2E3A1E)'}} />
      <Grade />
    </AbsoluteFill>
  );
};

/* ---------- shots ---------- */

const S1 = () => {
  const t = useSec();
  return (
    <Shot from={0} to={2.14} push={0.1}>
      <World sky="day" ground="grass" speed={900} />
      <div style={{position: 'absolute', left: lerp(t, 0, 1.6, -420, 280), top: 860}}>
        <Kapibara size={520} walk={t < 1.6 ? (t * 2.2) % 1 : null} eyes="open" />
      </div>
      <Bubble at={1.1} x={560} y={640} text="?!" />
    </Shot>
  );
};

const S2 = () => {
  const t = useSec();
  return (
    <Shot from={2.14} to={10.36} push={0.1} pan={-30}>
      <World sky="day" ground="grass" speed={40} />
      <div style={{position: 'absolute', left: 290, top: 800}}>
        <Kapibara size={500} bird={t >= 5.12} />
      </div>
      <Pop at={6.86} x={20} y={790}>
        <Monkey size={230} />
      </Pop>
      <Pop at={8.18} x={640} y={1090}>
        <Croc size={360} />
      </Pop>
      <Bubble at={3.96} x={330} y={560} text="KAWAN SEMUA!" />
    </Shot>
  );
};

const S3 = () => (
  <Shot from={10.36} to={16.92} push={0.1}>
    <World sky="dawn" ground="grass" speed={30} />
    <div style={{position: 'absolute', left: 40, top: 760}}>
      <Kapibara size={640} eyes="open" />
    </div>
    <Pop at={13.82} x={780} y={1130}>
      <Tikus size={120} />
    </Pop>
    <Pop at={15.34} x={740} y={520}>
      <Medal size={190} />
    </Pop>
  </Shot>
);

const S4 = () => {
  const t = useSec();
  return (
    <Shot from={16.92} to={21.24} push={0.08}>
      <World sky="day" ground="grass" speed={20} />
      <div style={{position: 'absolute', left: 310, top: 600}}>
        <Kapibara size={460} />
      </div>
      <Pop at={18.06} x={330} y={900}>
        <ScaleG grams={t >= 19.22 ? '60+ kg' : '0.0 kg'} size={420} />
      </Pop>
    </Shot>
  );
};

const S5 = () => (
  <Shot from={21.24} to={23.64} push={0.06} pan={20}>
    <World sky="day" ground="grass" speed={20} />
    <div style={{position: 'absolute', left: 70, top: 620}}>
      <Human h={600} />
    </div>
    <div style={{position: 'absolute', left: 360, top: 820}}>
      <Kapibara size={640} eyes="shock" />
    </div>
  </Shot>
);

const S6 = () => (
  <Shot from={23.64} to={26.82} push={0.14}>
    <World sky="sunset" ground="grass" speed={10} />
    <div style={{position: 'absolute', left: -80, top: 640}}>
      <Kapibara size={900} orange />
    </div>
    <Bubble at={25.04} x={520} y={500} text="TENANG JE..." />
  </Shot>
);

const S7 = () => (
  <Shot from={26.82} to={32.9} push={0.08} pan={-20}>
    <World sky="day" ground="grass" speed={0} horizon={760} />
    <Water top={900} color="#3FA4D8" opacity={0.55} />
    <div style={{position: 'absolute', left: 260, top: 790}}>
      <Kapibara size={520} swim />
    </div>
    <Water top={960} />
    <Pop at={30.58} x={600} y={440}>
      <WebFoot size={290} />
    </Pop>
  </Shot>
);

const S8 = () => {
  const t = useSec();
  return (
    <Shot from={32.9} to={39.5} push={0.08}>
      <Underwater />
      <div style={{position: 'absolute', left: 100, top: 820}}>
        <Kapibara size={500} swim eyes="chill" />
      </div>
      <Bubbles x={540} y={860} />
      <Pop at={35.7} x={680} y={460}>
        <Timer p={ramp(t, 35.9, 1.6)} label="MINIT" />
      </Pop>
      <Pop at={38.38} x={600} y={1090}>
        <Croc size={380} open={Math.abs(Math.sin(t * 4))} />
      </Pop>
    </Shot>
  );
};

const S9 = () => {
  const t = useSec();
  return (
    <Shot from={39.5} to={50.84} push={0.06}>
      <World sky="day" ground="grass" speed={0} horizon={700} />
      <AbsoluteFill style={{backdropFilter: 'blur(6px)'}} />
      <div style={{position: 'absolute', left: 90, top: 520}}>
        <HeadTop water={ramp(t, 45.88, 1.2)} show={[ramp(t, 41.36, 0.3), ramp(t, 40.64, 0.3), ramp(t, 42.2, 0.3)]} />
      </div>
      <Pop at={40.64} x={560} y={600}>
        <Tag text="MATA" />
      </Pop>
      <Pop at={41.36} x={260} y={540}>
        <Tag text="TELINGA" />
      </Pop>
      <Pop at={42.2} x={790} y={640}>
        <Tag text="HIDUNG" />
      </Pop>
    </Shot>
  );
};

const S10 = () => {
  const t = useSec();
  const shock = t >= 57.14;
  return (
    <Shot from={50.84} to={59.46} push={0.08} pan={20}>
      <World sky="day" ground="grass" speed={20} />
      {(
        [
          [20, 900, 50.9, 340],
          [360, 820, 54.56, 420],
          [720, 920, 54.8, 320],
        ] as const
      ).map(([x, y, at, s], i) => (
        <Pop key={i} at={at} x={x} y={y}>
          <Kapibara size={s} flip={i === 2} eyes={shock ? 'shock' : 'chill'} id={`g${i}`} />
        </Pop>
      ))}
      <Bubble at={57.14} x={380} y={600} text="AWAS!" />
    </Shot>
  );
};

const S11 = () => (
  <Shot from={59.46} to={65.46} push={0.1}>
    <World sky="sunset" ground="grass" speed={10} />
    <div style={{position: 'absolute', left: 300, top: 790}}>
      <Kapibara size={500} orange bird />
      <div style={{position: 'absolute', left: 390, top: 62}}>
        <Shades w={100} />
      </div>
    </div>
    <Pop at={63.8} x={40} y={820}>
      <Monkey size={220} />
    </Pop>
    <Bubble at={64.34} x={420} y={560} text="PANDAI PILIH CIRCLE" />
  </Shot>
);

const S12 = () => (
  <Shot from={65.46} to={73.12} push={0.06}>
    <World sky="night" ground="grass" speed={15} sun={false} />
    <div style={{position: 'absolute', left: -10, top: 880}}>
      <Kapibara size={400} />
    </div>
    <Pop at={70.5} x={440} y={830}>
      <VsBadge />
    </Pop>
    <Pop at={71.06} x={730} y={830}>
      <Kucing size={290} />
    </Pop>
  </Shot>
);

const S13 = () => (
  <Shot from={73.12} to={KAPIBARA_S + 1} push={0.05}>
    <World sky="sunset" ground="grass" speed={20} />
    <AbsoluteFill style={{background: 'rgba(10,8,20,0.45)'}} />
    <Pop at={73.2} x={160} y={600}>
      <CommentCard name="@kawan_1" text="Kapibara chill!" />
    </Pop>
    <Pop at={73.8} x={160} y={780}>
      <CommentCard name="@kawan_2" text="Kucing manja la" />
    </Pop>
    <Pop at={74.2} x={420} y={980}>
      <GlowArrow dir="down" size={240} />
    </Pop>
  </Shot>
);

export const KapibaraVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => (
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
    {watermark && <Handle1 text={watermark} opacity={watermarkOpacity} />}
    <Caption1 words={words} />
    <Audio src={staticFile('kapibara/voice.mp3')} />
  </AbsoluteFill>
);

void BirdSvg;
