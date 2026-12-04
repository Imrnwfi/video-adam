// Style 2 video: fakta nyamuk, narrator = user's character art. Times = absolute seconds (captions-nyamuk.json).
import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile} from 'remotion';
import captions from './captions-nyamuk.json';
import {Bg, Caption2, Handle, Pop2, Progress, Scene, Sticker, W2, useSec} from './s2/ui2';
import {ImgNarrator, PoseImg} from './s2/ImgNarrator';
import {HumanHead, Spark} from './s2/art-lipas';
import {Arm, Bekas, Bulb, Co2, Comment, Drop, Ear, Eggs, Flower, NoSign, Nyamuk, OptionCard, Poof} from './s2/art-nyamuk';

export const NYAMUK_S = 67.0;
const words = captions as W2[];
const ramp = (t: number, a: number, d = 0.5) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const POSES: Record<string, PoseImg> = {
  talk: {file: 'nyamuk/watak/talk.png', w: 600, aspect: 760 / 512, bottom: 232},
  think: {file: 'nyamuk/watak/think.png', w: 560, aspect: 302 / 397, bottom: 14},
  laugh: {file: 'nyamuk/watak/laugh.png', w: 630, aspect: 305 / 459, bottom: 14},
  eat: {file: 'nyamuk/watak/eat.png', w: 640, aspect: 347 / 475, bottom: 14},
  sleep: {file: 'nyamuk/watak/sleep.png', w: 720, aspect: 300 / 539, bottom: 14},
};

const SCHEDULE: [number, string][] = [
  [0, 'laugh'],
  [2.0, 'talk'],
  [8.4, 'eat'],
  [10.8, 'talk'],
  [14.74, 'think'],
  [19.78, 'talk'],
  [30.4, 'sleep'],
  [33.62, 'think'],
  [36.84, 'laugh'],
  [38.8, 'talk'],
  [46.7, 'think'],
  [48.5, 'talk'],
  [54.1, 'think'],
  [55.6, 'sleep'],
  [59.04, 'talk'],
  [63.94, 'laugh'],
];

/* ---------- scenes ---------- */

const N1 = () => (
  <Scene from={0} to={2.0}>
    <Bg kind="grid" color="#4B2A7B" />
    <Pop2 at={0.1} x={340} y={560}>
      <Nyamuk size={420} />
    </Pop2>
    <Sticker at={0.2} x={110} y={500} text="Pelik weh!" color="red" rot={-8} size={70} />
    <Pop2 at={1.06} x={800} y={820} rot={10}>
      <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 200, color: '#FFD84A', textShadow: '8px 8px 0 #1F2033'}}>?</div>
    </Pop2>
  </Scene>
);

const N2 = () => (
  <Scene from={2.0} to={5.1}>
    <Bg kind="stripes" color="#1F7A8C" color2="rgba(255,255,255,0.1)" />
    <Pop2 at={2.05} x={130} y={600}>
      <Nyamuk size={400} />
    </Pop2>
    <Pop2 at={3.64} x={680} y={640}>
      <Drop size={180} />
    </Pop2>
    <Sticker at={2.6} x={110} y={470} text="Bukan semua!" color="yellow" rot={-4} />
    <Sticker at={4.0} x={540} y={940} text="Darah manusia" color="red" rot={4} size={46} />
  </Scene>
);

const N3 = () => {
  const t = useSec();
  const nectar = t >= 8.4;
  return (
    <Scene from={5.1} to={10.8}>
      <Bg kind="grid" color="#2F7A4F" />
      {!nectar ? (
        <>
          <Pop2 at={5.15} x={110} y={600}>
            <Nyamuk size={420} kind="male" />
          </Pop2>
          <Pop2 at={7.4} x={640} y={620}>
            <div style={{position: 'relative', width: 260, height: 260}}>
              <div style={{position: 'absolute', left: 60, top: 30}}>
                <Drop size={140} />
              </div>
              <div style={{position: 'absolute', left: 30, top: 30}}>
                <NoSign size={200} p={ramp(t, 7.5, 0.4)} />
              </div>
            </div>
          </Pop2>
          <Sticker at={5.6} x={110} y={470} text="Nyamuk jantan" color="cyan" rot={-4} />
          <Sticker at={7.4} x={470} y={960} text="Tak hisap darah!" color="red" rot={4} size={46} />
        </>
      ) : (
        <>
          <Pop2 at={8.4} x={560} y={480}>
            <Flower size={300} />
          </Pop2>
          <Pop2 at={8.45} x={170} y={600}>
            <Nyamuk size={400} kind="male" />
          </Pop2>
          <Sticker at={8.8} x={90} y={470} text="Nektar" color="yellow" rot={-6} size={60} />
          <Sticker at={9.6} x={100} y={1000} text="Jus tumbuhan" color="green" rot={3} />
        </>
      )}
    </Scene>
  );
};

const N4 = () => {
  const t = useSec();
  return (
    <Scene from={10.8} to={14.74}>
      <Bg kind="grid" color="#7A2337" />
      <Pop2 at={10.85} x={100} y={560}>
        <Nyamuk size={420} kind="female" />
      </Pop2>
      <Pop2 at={12.0} x={680} y={560}>
        <Drop size={150} />
      </Pop2>
      {t >= 13.46 && (
        <Pop2 at={13.46} x={230} y={900}>
          <div style={{transform: 'scale(0.9)'}}>
            <Eggs p={ramp(t, 13.46, 1.0)} n={30} />
          </div>
        </Pop2>
      )}
      <Sticker at={11.0} x={110} y={470} text="Betina" color="pink" rot={-5} size={60} />
      <Sticker at={12.0} x={580} y={800} text="Perlu darah" color="red" rot={4} size={46} />
      <Sticker at={13.46} x={600} y={1140} text="Untuk telur" color="yellow" rot={-3} size={46} />
    </Scene>
  );
};

const N5 = () => (
  <Scene from={14.74} to={19.78}>
    <Bg kind="night" color="#141833" />
    <Pop2 at={14.8} x={330} y={620}>
      <Nyamuk size={420} glow mood="smug" />
    </Pop2>
    <Sticker at={14.74} x={100} y={470} text="Paling pelik" color="pink" rot={-4} />
    <Sticker at={16.28} x={600} y={520} text="Macam mana?" color="white" rot={5} size={46} />
    <Sticker at={18.7} x={240} y={1080} text="Dalam gelap?!" color="yellow" rot={-3} size={58} />
  </Scene>
);

const N6 = () => (
  <Scene from={19.78} to={25.52}>
    <Bg kind="grid" color="#2F6FD0" />
    <Pop2 at={19.85} x={30} y={560}>
      <HumanHead />
    </Pop2>
    <div style={{position: 'absolute', left: 300, top: 600}}>
      <Co2 />
    </div>
    <Pop2 at={20.7} x={700} y={560}>
      <Nyamuk size={320} flip />
    </Pop2>
    <Sticker at={21.98} x={90} y={1020} text="Karbon dioksida" color="cyan" rot={-3} />
    <Sticker at={23.38} x={620} y={900} text="Pernafasan" color="yellow" rot={4} size={46} />
  </Scene>
);

const N7 = () => {
  const t = useSec();
  const nx = interpolate(t, [26.04, 28.0], [900, 640], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <Scene from={25.52} to={30.4}>
      <Bg kind="stripes" color="#E07A2E" color2="rgba(255,255,255,0.14)" />
      <Pop2 at={25.6} x={40} y={700}>
        <Arm heat={ramp(t, 27.38, 0.5)} smell={ramp(t, 28.66, 0.5)} />
      </Pop2>
      <div style={{position: 'absolute', left: nx, top: 520}}>
        <Nyamuk size={300} flip />
      </div>
      <Sticker at={26.04} x={90} y={470} text="Tertarik!" color="pink" rot={-4} />
      <Sticker at={27.38} x={90} y={1110} text="Haba badan" color="red" rot={-3} />
      <Sticker at={28.66} x={560} y={1110} text="Bau kulit" color="green" rot={4} />
    </Scene>
  );
};

const N8 = () => {
  const t = useSec();
  const on = t >= 35.26;
  return (
    <Scene from={30.4} to={36.84}>
      <Bg kind={on ? 'plain' : 'night'} color={on ? '#F2C94C' : '#1E1B3A'} />
      <Pop2 at={30.5} x={560} y={540}>
        <Ear buzz={t >= 32.48 && !on ? 1 : 0} />
      </Pop2>
      {!on && t >= 32.48 && (
        <div style={{position: 'absolute', left: 160 + Math.sin(t * 9) * 30, top: 620 + Math.cos(t * 7) * 20}}>
          <Nyamuk size={260} />
        </div>
      )}
      {on && (
        <div style={{position: 'absolute', left: 120, top: 560}}>
          <Poof p={ramp(t, 35.3, 0.6)} />
        </div>
      )}
      {on && (
        <Pop2 at={35.26} x={130} y={520}>
          <Bulb on />
        </Pop2>
      )}
      {!on && <Sticker at={31.1} x={90} y={470} text="Sedap tidur..." color="cyan" rot={-4} />}
      <Sticker at={33.62} x={100} y={1060} text="Eeeeek!" color="red" rot={-6} size={70} />
      <Sticker at={35.98} x={480} y={1080} text="Terus hilang!" color="white" rot={4} />
    </Scene>
  );
};

const N9 = () => (
  <Scene from={36.84} to={38.8}>
    <Bg kind="stripes" color="#1F7A8C" color2="rgba(255,255,255,0.1)" />
    <Pop2 at={36.9} x={320} y={600}>
      <Nyamuk size={440} mood="smug" />
    </Pop2>
    <Sticker at={37.2} x={120} y={500} text="Dia tahu!" color="pink" rot={-6} size={64} />
  </Scene>
);

const N10 = () => {
  const t = useSec();
  return (
    <Scene from={38.8} to={46.7}>
      <Bg kind="grid" color="#B8743D" color2="rgba(255,255,255,0.12)" />
      <Sticker at={38.8} x={100} y={470} text="Fakta menarik" color="yellow" rot={-4} />
      <Pop2 at={40.36} x={600} y={530}>
        <Nyamuk size={330} kind="female" flip />
      </Pop2>
      <Pop2 at={41.0} x={220} y={800}>
        <Eggs p={ramp(t, 41.3, 3.0)} n={60} />
      </Pop2>
      <Sticker at={41.68} x={120} y={640} text="Ratusan biji!" color="red" rot={-5} size={58} />
      <Sticker at={44.84} x={540} y={1110} text="Ikut spesies" color="white" rot={4} size={46} />
    </Scene>
  );
};

const N11 = () => (
  <Scene from={46.7} to={54.1}>
    <Bg kind="tiles" color="#3F8F7A" color2="rgba(255,255,255,0.18)" />
    <Sticker at={46.7} x={100} y={470} text="Mengejutkan!" color="pink" rot={-4} />
    <Pop2 at={48.5} x={280} y={640}>
      <Bekas />
    </Pop2>
    <Sticker at={48.5} x={560} y={560} text="Air bertakung" color="cyan" rot={5} size={46} />
    <Sticker at={49.82} x={90} y={1030} text="Bekas kecil pun cukup!" color="red" rot={-3} size={46} />
    <Sticker at={51.18} x={400} y={1130} text="Tempat pembiakan" color="yellow" rot={3} size={46} />
  </Scene>
);

const N12 = () => {
  const t = useSec();
  return (
    <Scene from={54.1} to={63.94}>
      <Bg kind="grid" color="#4B2A7B" />
      <Sticker at={54.1} x={340} y={460} text="Soalan!" color="yellow" rot={-5} size={64} />
      {t < 59.04 ? (
        <>
          <Pop2 at={55.6} x={330} y={600}>
            <Ear buzz={t >= 56.9 ? 1 : 0} />
          </Pop2>
          {t >= 56.9 && (
            <div style={{position: 'absolute', left: 130 + Math.sin(t * 9) * 30, top: 660 + Math.cos(t * 7) * 20}}>
              <Nyamuk size={240} />
            </div>
          )}
        </>
      ) : (
        <>
          <Pop2 at={59.04} x={70} y={600} rot={-3}>
            <OptionCard label="Bangun cari sampai jumpa" icon="search" color="#7FE3F2" />
          </Pop2>
          <Pop2 at={61.54} x={610} y={600} rot={3}>
            <OptionCard label="Tarik selimut" icon="blanket" color="#FF8FB8" />
          </Pop2>
          <Pop2 at={61.6} x={455} y={760}>
            <div
              style={{
                width: 170,
                height: 170,
                borderRadius: 85,
                background: '#FFD84A',
                border: '6px solid #1F2033',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'Montserrat',
                fontWeight: 900,
                fontStyle: 'italic',
                fontSize: 64,
                color: '#1F2033',
              }}
            >
              VS
            </div>
          </Pop2>
        </>
      )}
    </Scene>
  );
};

const N13 = () => (
  <Scene from={63.94} to={NYAMUK_S + 1}>
    <Bg kind="stripes" color="#1E4FD8" color2="rgba(255,255,255,0.12)" />
    <Pop2 at={64.0} x={280} y={560}>
      <Comment />
    </Pop2>
    {[
      [230, 540],
      [780, 600],
      [820, 920],
    ].map(([x, y], i) => (
      <Pop2 key={i} at={64.3 + i * 0.12} x={x} y={y}>
        <Spark size={64} />
      </Pop2>
    ))}
    <Sticker at={64.3} x={140} y={1010} text="Jawab dekat komen!" color="yellow" rot={-4} size={56} />
    <Sticker at={66.1} x={600} y={480} text="Team mana?" color="cyan" rot={5} />
  </Scene>
);

const NarratorTrack: React.FC = () => {
  const t = useSec();
  const talking = words.some((w) => t >= w.start && t < w.end);
  return <ImgNarrator poses={POSES} schedule={SCHEDULE} talking={talking} />;
};

export const NyamukVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <N1 />
    <N2 />
    <N3 />
    <N4 />
    <N5 />
    <N6 />
    <N7 />
    <N8 />
    <N9 />
    <N10 />
    <N11 />
    <N12 />
    <N13 />
    <NarratorTrack />
    <Caption2 words={words} />
    <Progress />
    {watermark && <Handle text={watermark} opacity={watermarkOpacity} pos="top" />}
    <Audio src={staticFile('nyamuk/voice.mp3')} />
  </AbsoluteFill>
);
