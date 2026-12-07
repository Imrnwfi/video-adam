// Style 1 (sinematik) video: fakta platipus. Times are absolute seconds on the voiceover (captions-platipus.json).
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import captions from './captions-platipus.json';
import {Bubble, Caption1, Grade, Handle1, Pop, Shot, W1, World, ramp, useSec} from './s1/ui1';
import {CommentCard, GlowArrow, NoSign} from './s1/art-kangaroo';
import {Bubbles, Tag, Water} from './s1/art-kapibara';
import {DuckHead, Eggs, ElecRings, Frog, Hand, LivingRoom, MilkDrop, Option, Otter, Platipus, Remote, Shrimp, SpurLens, Zap, lerp} from './s1/art-platipus';

export const PLATIPUS_S = 65.2;
const words = captions as W1[];

const Underwater: React.FC<{dark?: boolean}> = ({dark}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: dark ? 'linear-gradient(180deg, #1C4A6E 0%, #0C2640 45%, #04101E 100%)' : 'linear-gradient(180deg, #3FA4D8 0%, #1A5E8E 40%, #0A2A44 100%)'}}>
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: 120 + i * 240 + Math.sin(frame * 0.02 + i) * 40,
            top: -200,
            width: 90,
            height: 1700,
            background: `linear-gradient(180deg, rgba(255,255,255,${dark ? 0.12 : 0.28}), transparent 80%)`,
            transform: `rotate(${12 - i * 4}deg)`,
            filter: 'blur(14px)',
          }}
        />
      ))}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 420, background: 'linear-gradient(180deg, transparent, #2E3A1E)'}} />
      <Grade />
    </AbsoluteFill>
  );
};

/** river bank: world + water strip */
const River: React.FC<{sky?: 'day' | 'sunset' | 'night' | 'dawn'; children?: React.ReactNode}> = ({sky = 'day', children}) => (
  <>
    <World sky={sky} ground="grass" speed={0} horizon={760} />
    <Water top={1040} color="#3FA4D8" opacity={0.55} />
    {children}
    <Water top={1110} />
  </>
);

/* ---------- shots ---------- */

// 0–7.46 hook: muka itik + badan memerang + kaki amfibia
const S1 = () => (
  <Shot from={0} to={7.46} push={0.1}>
    <World sky="day" ground="grass" speed={30} />
    <Bubble at={0.2} x={380} y={420} text="PELIK WEH?!" />
    <Pop at={2.22} x={90} y={640}>
      <DuckHead size={270} />
      <div style={{marginTop: 10, marginLeft: 40}}>
        <Tag text="ITIK" />
      </div>
    </Pop>
    <Pop at={3.52} x={680} y={590}>
      <Otter size={250} />
      <div style={{marginTop: 10, marginLeft: 10}}>
        <Tag text="MEMERANG" />
      </div>
    </Pop>
    <Pop at={4.94} x={360} y={800}>
      <Frog size={300} />
      <div style={{marginTop: 6, marginLeft: 50}}>
        <Tag text="AMFIBIA" />
      </div>
    </Pop>
  </Shot>
);

// 7.46–10.94 reveal
const S2 = () => {
  const t = useSec();
  return (
    <Shot from={7.46} to={10.94} push={0.12}>
      <River>
        <div style={{position: 'absolute', left: lerp(t, 7.46, 8.6, -760, 140), top: 860}}>
          <Platipus w={800} walk={t < 8.6} />
        </div>
      </River>
      <Bubble at={9.08} x={640} y={560} text="?!" />
    </Shot>
  );
};

// 10.94–15.78 mamalia yang bertelur
const S3 = () => (
  <Shot from={10.94} to={15.78} push={0.08} pan={-20}>
    <River sky="dawn">
      <div style={{position: 'absolute', left: 60, top: 880}}>
        <Platipus w={640} />
      </div>
    </River>
    <Pop at={12.66} x={600} y={470}>
      <Tag text="MAMALIA" />
    </Pop>
    <Pop at={14.02} x={620} y={620}>
      <Eggs n={2} size={380} />
    </Pop>
  </Shot>
);

// 15.78–18.62 ha, tak salah dengar
const S4 = () => {
  const t = useSec();
  return (
    <Shot from={15.78} to={18.62} push={0.18}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #FFE7A8 0%, #E0A24A 55%, #6E3E14 100%)'}} />
      <div style={{position: 'absolute', left: 140, top: 640}}>
        <Eggs n={2} size={800} crack={ramp(t, 17.52, 0.5)} />
      </div>
      <Bubble at={15.9} x={140} y={420} text="HA?!" />
      <Grade />
    </Shot>
  );
};

// 18.62–23.50 menyusukan anak dengan susu dari badan
const S5 = () => (
  <Shot from={18.62} to={23.5} push={0.08}>
    <River sky="day">
      <div style={{position: 'absolute', left: 80, top: 880}}>
        <Platipus w={620} />
      </div>
      <div style={{position: 'absolute', left: 640, top: 1000}}>
        <Platipus w={300} flip />
      </div>
    </River>
    <Pop at={20.1} x={640} y={560}>
      <MilkDrop size={150} />
    </Pop>
    <Pop at={20.3} x={720} y={470}>
      <Tag text="SUSU" />
    </Pop>
    <Pop at={21.42} x={260} y={540}>
      <GlowArrow dir="down" size={220} color="#FFF2C2" />
    </Pop>
  </Shot>
);

// 23.50–28.72 taji berbisa (jantan)
const S6 = () => {
  const t = useSec();
  return (
    <Shot from={23.5} to={28.72} push={0.1} pan={20}>
      <River sky="sunset">
        <div style={{position: 'absolute', left: 120, top: 880}}>
          <Platipus w={760} spur={ramp(t, 24.8, 0.6)} />
        </div>
      </River>
      <Pop at={24.36} x={90} y={430}>
        <Tag text="JANTAN" />
      </Pop>
      <Pop at={26.08} x={500} y={440}>
        <SpurLens size={360} venom={ramp(t, 27.12, 0.6)} />
      </Pop>
      <Pop at={27.12} x={200} y={600}>
        <Tag text="BISA!" />
      </Pop>
    </Shot>
  );
};

// 28.72–33.28 comel tapi jangan pegang
const S7 = () => {
  const t = useSec();
  return (
    <Shot from={28.72} to={33.28} push={0.08}>
      <River sky="day">
        <div style={{position: 'absolute', left: 340, top: 900}}>
          <Platipus w={640} />
        </div>
      </River>
      <Bubble at={29.3} x={560} y={560} text="COMEL ♥" tail="right" />
      <div style={{position: 'absolute', left: lerp(t, 30.0, 31.6, -360, -40), top: 700}}>
        <Hand size={320} />
      </div>
      <Pop at={30.56} x={60} y={420}>
        <NoSign size={240} />
      </Pop>
    </Shot>
  );
};

// 33.28–39.02 deria elektrik dalam air
const S8 = () => (
  <Shot from={33.28} to={39.02} push={0.08}>
    <Underwater />
    <div style={{position: 'absolute', left: 40, top: 820}}>
      <Platipus w={640} swim />
    </div>
    <Bubbles x={300} y={860} />
    <Pop at={34.24} x={420} y={600}>
      <ElecRings size={420} />
    </Pop>
    <Pop at={35.66} x={250} y={460}>
      <Zap size={110} />
    </Pop>
    <Pop at={35.9} x={380} y={480}>
      <Tag text="ELEKTRIK" />
    </Pop>
    <Pop at={37.06} x={760} y={760}>
      <Shrimp size={220} />
    </Pop>
  </Shot>
);

// 39.02–46.52 memburu tutup mata, telinga, hidung
const S9 = () => (
  <Shot from={39.02} to={46.52} push={0.1} pan={-20}>
    <Underwater dark />
    <div style={{position: 'absolute', left: 120, top: 760}}>
      <Platipus w={760} swim eyesClosed={true} />
    </div>
    <Pop at={40.84} x={680} y={560}>
      <Tag text="MATA ✕" />
    </Pop>
    <Pop at={42.14} x={140} y={480}>
      <Tag text="TELINGA ✕" />
    </Pop>
    <Pop at={42.6} x={460} y={420}>
      <Tag text="HIDUNG ✕" />
    </Pop>
    <Pop at={43.4} x={680} y={720}>
      <ElecRings size={360} />
    </Pop>
    <Pop at={45.1} x={800} y={1040}>
      <Shrimp size={180} />
    </Pop>
  </Shot>
);

// 46.52–49.96 bayangkan kita
const S10 = () => (
  <Shot from={46.52} to={49.96} push={0.14}>
    <Underwater dark />
    <AbsoluteFill style={{background: 'rgba(0,0,0,0.35)'}} />
    <div style={{position: 'absolute', left: 140, top: 820}}>
      <Platipus w={720} swim eyesClosed />
    </div>
    <Bubble at={47.0} x={520} y={520} text="BAYANGKAN..." tail="right" />
    <Pop at={48.46} x={640} y={700}>
      <ElecRings size={420} color="#FFE45C" />
    </Pop>
  </Shot>
);

// 49.96–53.62 cari remote TV
const S11 = () => (
  <Shot from={49.96} to={53.62} push={0.1}>
    <LivingRoom />
    <Grade />
    <Pop at={51.26} x={470} y={800}>
      <Remote size={130} />
    </Pop>
    <Pop at={51.4} x={390} y={1120}>
      <Tag text="REMOTE TV" />
    </Pop>
    <Bubble at={52.18} x={580} y={420} text="MANA NI?!" tail="right" />
  </Shot>
);

// 53.62–61.50 soalan: itik atau memerang?
const S12 = () => (
  <Shot from={53.62} to={61.5} push={0.08}>
    <River sky="sunset">
      <div style={{position: 'absolute', left: 140, top: 880}}>
        <Platipus w={780} />
      </div>
    </River>
    <Bubble at={53.8} x={420} y={420} text="SOALAN!" />
    <Pop at={58.3} x={100} y={640}>
      <Option text="ITIK? 🦆" color="#FFE45C" />
    </Pop>
    <Pop at={59.44} x={520} y={640}>
      <Option text="MEMERANG?" color="#7FE8FF" />
    </Pop>
  </Shot>
);

// 61.50–end komen
const S13 = () => (
  <Shot from={61.5} to={PLATIPUS_S + 1} push={0.05}>
    <River sky="sunset" />
    <AbsoluteFill style={{background: 'rgba(10,8,20,0.45)'}} />
    <Pop at={61.6} x={160} y={560}>
      <CommentCard name="@kawan_1" text="Itik berbulu!" />
    </Pop>
    <Pop at={62.4} x={160} y={740}>
      <CommentCard name="@kawan_2" text="Memerang paruh itik" />
    </Pop>
    <Pop at={63.6} x={420} y={950}>
      <GlowArrow dir="down" size={240} />
    </Pop>
  </Shot>
);

export const PlatipusVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => (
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
    <Audio src={staticFile('platipus/voice.mp3')} />
  </AbsoluteFill>
);
