// Style 2 video: mati pucuk (ED) + nutrisi lelaki. Times are absolute seconds on the voiceover (captions-pucuk.json).
import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import captions from './captions-pucuk.json';
import {Bg, Caption2, Handle, Pop2, Progress, Scene, Sticker, W2, useSec, INK, F_SANS} from './s2/ui2';
import {Expr, Gesture, Narrator} from './s2/Narrator';
import {Spark} from './s2/art-lipas';
import {Arrow2, BareIcon, Battery, Bell, CheckRow, Counter, IconCard, Man, Shield, Sprout, Tap, TermCard, Warn, YellowBag} from './s2/art-pucuk';

export const PUCUK_S = 94.6;
const words = captions as W2[];

const ramp = (t: number, a: number, d = 0.5) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const Big: React.FC<{text: string; size?: number; color?: string}> = ({text, size = 200, color = '#FFD84A'}) => (
  <div style={{fontFamily: F_SANS, fontWeight: 900, fontSize: size, color, textShadow: `8px 8px 0 ${INK}`, WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill'}}>{text}</div>
);


/** real product cutout: floating, soft glow disc behind, optional red stamp */
const Produk: React.FC<{w?: number; stamp?: number}> = ({w = 320, stamp = 0}) => {
  const frame = useCurrentFrame();
  const h = w * (1144 / 592);
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <div style={{position: 'absolute', left: -w * 0.35, top: h * 0.12, width: w * 1.7, height: w * 1.7, borderRadius: '50%', background: 'rgba(255,255,255,0.22)', border: `6px solid rgba(255,255,255,0.35)`}} />
      <div style={{position: 'absolute', left: w * 0.08, bottom: -18, width: w * 0.84, height: 34, borderRadius: '50%', background: 'rgba(0,0,0,0.28)'}} />
      <Img src={staticFile('pucuk/produk.png')} style={{position: 'absolute', width: w, height: h, transform: `translateY(${Math.sin(frame * 0.08) * 8}px) rotate(${Math.sin(frame * 0.05) * 1.5}deg)`, filter: 'drop-shadow(8px 10px 0 rgba(0,0,0,0.25))'}} />
      {stamp > 0 && (
        <div
          style={{
            position: 'absolute',
            left: -70,
            top: h * 0.42,
            transform: `rotate(-16deg) scale(${interpolate(stamp, [0, 1], [2.2, 1])})`,
            opacity: Math.min(1, stamp * 2),
            border: '10px solid #F0435A',
            borderRadius: 18,
            color: '#F0435A',
            background: 'rgba(255,255,255,0.92)',
            fontFamily: F_SANS,
            fontWeight: 900,
            fontSize: 70,
            padding: '2px 26px',
            whiteSpace: 'nowrap',
          }}
        >
          BUKAN UBAT
        </div>
      )}
    </div>
  );
};

/* ---------- scenes ---------- */

const P1 = () => {
  const t = useSec();
  return (
    <Scene from={0} to={2.76}>
      <Bg kind="grid" color="#4B2A7B" />
      <Pop2 at={0.1} x={390} y={560}>
        <Sprout size={320} wilt={ramp(t, 0.6, 1.2)} />
      </Pop2>
      <Sticker at={0.2} x={110} y={520} text="Pelik weh!" color="red" rot={-8} size={66} />
      <Pop2 at={1.44} x={770} y={500} rot={10}>
        <Big text="?" size={230} />
      </Pop2>
      <Sticker at={1.7} x={150} y={1010} text="Korang tahu tak?" color="yellow" rot={-3} />
    </Scene>
  );
};

const P2 = () => (
  <Scene from={2.76} to={10.34}>
    <Bg kind="stripes" color="#2F6FD0" color2="rgba(255,255,255,0.12)" />
    <Sticker at={2.8} x={80} y={480} text="Mati pucuk" color="red" rot={-5} size={62} />
    <Pop2 at={4.18} x={90} y={640}>
      <Man age="old" mood="worried" shirt="#8C6BD0" size={300} />
    </Pop2>
    <Sticker at={5.8} x={70} y={1070} text="Lelaki berumur" color="white" rot={-3} size={44} />
    <Pop2 at={7.26} x={620} y={640}>
      <Man age="young" mood="worried" shirt="#5BE08A" size={300} />
    </Pop2>
    <Sticker at={7.26} x={590} y={1070} text="Lelaki muda" color="yellow" rot={3} size={44} />
    <Sticker at={8.62} x={640} y={480} text="Pun boleh!" color="pink" rot={6} size={56} />
  </Scene>
);

const P3 = () => {
  const t = useSec();
  return (
    <Scene from={10.34} to={19.42}>
      <Bg kind="night" color="#2B2350" />
      <Pop2 at={10.4} x={110} y={560}>
        <Man age="young" mood={t >= 15.24 ? 'sad' : 'worried'} zip={t >= 14.1 && t < 15.24} shirt="#5BE08A" size={320} />
      </Pop2>
      <Sticker at={12.4} x={500} y={500} text="Malu" color="pink" rot={6} size={64} />
      <Sticker at={14.1} x={500} y={620} text="Tak nak mengaku" color="white" rot={-3} size={44} />
      <Sticker at={15.24} x={70} y={1090} text="Pendam sendiri" color="cyan" rot={-4} size={50} />
      {t >= 16.5 && (
        <div style={{position: 'absolute', left: 560, top: 790}}>
          <Pop2 at={16.5} x={0} y={0}>
            <Battery level={interpolate(t, [17.68, 19.0], [0.85, 0.12], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} label="KEYAKINAN" />
          </Pop2>
        </div>
      )}
    </Scene>
  );
};

const P4 = () => {
  const t = useSec();
  return (
    <Scene from={19.42} to={25.14}>
      <Bg kind="grid" color="#1E2A4A" />
      <Sticker at={19.5} x={120} y={470} text="Sebenarnya..." color="yellow" rot={-4} size={56} />
      <Pop2 at={22.08} x={110} y={620}>
        <TermCard p={ramp(t, 23.9, 0.35)} />
      </Pop2>
    </Scene>
  );
};

const CAUSES: [number, Parameters<typeof IconCard>[0]['kind'], string, number, number, string][] = [
  [26.76, 'blood', 'Aliran darah', 60, 470, '#FFE1E5'],
  [28.16, 'sugar', 'Diabetes', 400, 470, '#E6F7FF'],
  [29.44, 'pressure', 'Darah tinggi', 740, 470, '#FFF3C9'],
  [30.94, 'scale', 'Obesity', 220, 820, '#E9F9EE'],
  [32.0, 'stress', 'Stres', 560, 820, '#EEE6FF'],
];

const P5 = () => (
  <Scene from={25.14} to={33.02}>
    <Bg kind="tiles" color="#E86A4A" color2="rgba(255,255,255,0.18)" />
    <Sticker at={25.2} x={300} y={1150} text="Antara puncanya" color="white" rot={-3} size={48} />
    {CAUSES.map(([at, kind, label, x, y, c]) => (
      <Pop2 key={label} at={at} x={x} y={y} rot={(x % 3) - 1}>
        <IconCard kind={kind} label={label} color={c} w={280} />
      </Pop2>
    ))}
  </Scene>
);

const P6 = () => (
  <Scene from={33.02} to={39.14}>
    <Bg kind="stripes" color="#2F8C7A" color2="rgba(255,255,255,0.12)" />
    <Pop2 at={33.1} x={380} y={560}>
      <Man age="young" mood={'worried'} shirt="#FFB347" size={320} />
    </Pop2>
    <Sticker at={34.2} x={80} y={500} text="Masih muda" color="yellow" rot={-5} />
    {[
      [140, 760, 36.04],
      [760, 640, 36.6],
      [790, 900, 37.18],
    ].map(([x, y, at], i) => (
      <Pop2 key={i} at={at} x={x} y={y}>
        <Warn size={150} />
      </Pop2>
    ))}
    <Sticker at={37.18} x={120} y={1090} text="Tanda-tanda!" color="red" rot={-3} size={56} />
  </Scene>
);

const P7 = () => (
  <Scene from={39.14} to={44.96}>
    <Bg kind="grid" color="#C2324A" color2="rgba(255,255,255,0.1)" />
    <Sticker at={39.2} x={90} y={480} text="Jangan pandang ringan!" color="yellow" rot={-4} size={58} />
    <Pop2 at={40.64} x={360} y={640}>
      <Shield size={340} />
    </Pop2>
    <Sticker at={42.16} x={80} y={1070} text="Ambil berat" color="white" rot={-3} />
    <Sticker at={43.52} x={600} y={1000} text="Kesihatan" color="green" rot={5} />
  </Scene>
);

const P8 = () => {
  const t = useSec();
  const rows: [number, string, string][] = [
    [44.96, 'Jaga pemakanan', '#FFF3C9'],
    [46.32, 'Cukup tidur', '#E6F7FF'],
    [47.6, 'Cukup nutrient', '#E9F9EE'],
  ];
  return (
    <Scene from={44.96} to={50.88}>
      <Bg kind="room" color="#3D5BA8" color2="rgba(255,255,255,0.08)" />
      {rows.map(([at, text, c], i) => (
        <Pop2 key={text} at={at} x={150} y={500 + i * 190}>
          <CheckRow text={text} done={ramp(t, at + 0.4, 0.4)} color={c} />
        </Pop2>
      ))}
      <Pop2 at={45.2} x={760} y={1030}>
        <BareIcon kind="plate" size={170} />
      </Pop2>
      <Pop2 at={46.6} x={110} y={1060}>
        <BareIcon kind="sleep" size={150} />
      </Pop2>
      <Pop2 at={48.2} x={450} y={1080}>
        <BareIcon kind="pill" size={150} />
      </Pop2>
    </Scene>
  );
};

const P9 = () => (
  <Scene from={50.88} to={55.86}>
    <Bg kind="stripes" color="#1E4FD8" color2="rgba(255,255,255,0.12)" />
    <Sticker at={50.9} x={110} y={480} text="Salah satu pilihan" color="cyan" rot={-4} />
    <Sticker at={52.2} x={560} y={1150} text="Nutrient harian" color="yellow" rot={5} size={46} />
    <Pop2 at={54.22} x={400} y={540}>
      <Produk w={290} />
    </Pop2>
    {[
      [260, 700],
      [800, 780],
      [280, 1020],
    ].map(([x, y], i) => (
      <Pop2 key={i} at={54.4 + i * 0.12} x={x} y={y}>
        <Spark size={70} />
      </Pop2>
    ))}
  </Scene>
);

const P10 = () => {
  const t = useSec();
  const fruits = t >= 61.74;
  return (
    <Scene from={55.86} to={65.34}>
      <Bg kind="grid" color="#2F6B4F" />
      {!fruits && (
        <>
          <Pop2 at={55.9} x={80} y={480}>
            <Counter n={20} p={ramp(t, 56.2, 1.4)} label="Jenis nutrient" />
          </Pop2>
          <Pop2 at={58.08} x={560} y={470}>
            <IconCard kind="vitb" label="Vitamin B" color="#FFF3C9" w={250} />
          </Pop2>
          <Pop2 at={60.26} x={140} y={900}>
            <IconCard kind="zinc" label="Zinc" color="#E6F7FF" w={250} />
          </Pop2>
          <Pop2 at={60.96} x={560} y={850}>
            <IconCard kind="taurin" label="Taurin" color="#EEE6FF" w={250} />
          </Pop2>
        </>
      )}
      {fruits && (
        <>
          <Pop2 at={61.74} x={360} y={470}>
            <Counter n={9} p={ramp(t, 61.9, 0.9)} label="Jenis" />
          </Pop2>
          <Pop2 at={63.38} x={110} y={890}>
            <IconCard kind="fruit" label="Buah-buahan" color="#FFE1E5" w={300} />
          </Pop2>
          <Pop2 at={63.9} x={600} y={890}>
            <IconCard kind="plate" label="Sayur-sayuran" color="#E9F9EE" w={330} />
          </Pop2>
        </>
      )}
    </Scene>
  );
};

const P11 = () => {
  const t = useSec();
  const b = t >= 68.28;
  return (
    <Scene from={65.34} to={73.52}>
      <Bg kind="tiles" color={b ? '#F2B53A' : '#5A4BC2'} color2="rgba(255,255,255,0.2)" />
      {!b && (
        <>
          <Pop2 at={65.4} x={140} y={560}>
            <IconCard kind="zinc" label="Zinc" color="#E6F7FF" w={330} />
          </Pop2>
          <Pop2 at={66.4} x={520} y={700}>
            <Arrow2 w={160} />
          </Pop2>
          <Pop2 at={67.2} x={700} y={560}>
            <BareIcon kind="doctor" size={240} />
          </Pop2>
          <Sticker at={67.2} x={480} y={940} text="Fungsi reproductive" color="green" rot={-3} size={46} />
          <Sticker at={67.9} x={620} y={1040} text="Normal" color="yellow" rot={4} />
        </>
      )}
      {b && (
        <>
          <Pop2 at={68.3} x={70} y={480}>
            <IconCard kind="vitb" label="Vitamin B" color="#FFF3C9" w={250} />
          </Pop2>
          <Pop2 at={70.4} x={90} y={860}>
            <BareIcon kind="food" size={260} />
          </Pop2>
          <Pop2 at={71.0} x={390} y={900}>
            <Arrow2 w={160} />
          </Pop2>
          <Pop2 at={71.58} x={580} y={860}>
            <Battery level={ramp(t, 71.7, 1.4) * 0.95 + 0.05} charge />
          </Pop2>
          <Sticker at={71.58} x={560} y={560} text="Jadi tenaga!" color="green" rot={5} size={58} />
        </>
      )}
    </Scene>
  );
};

const P12 = () => {
  const t = useSec();
  return (
    <Scene from={73.52} to={78.1}>
      <Bg kind="stripes" color="#B8323F" color2="rgba(255,255,255,0.1)" />
      <Sticker at={73.55} x={110} y={480} text="Tapi ingat!" color="yellow" rot={-6} size={64} />
      <Pop2 at={74.0} x={410} y={570}>
        <Produk w={270} stamp={ramp(t, 75.0, 0.3)} />
      </Pop2>
      <Sticker at={76.56} x={90} y={1110} text="Bukan rawatan ED" color="white" rot={-3} size={46} />
    </Scene>
  );
};

const P13 = () => (
  <Scene from={78.1} to={82.78}>
    <Bg kind="room" color="#3FA7B8" color2="rgba(255,255,255,0.12)" floor="#2E7F8C" />
    <Sticker at={78.15} x={60} y={480} text="Kerap berlaku?" size={46} color="yellow" rot={-4} />
    <Pop2 at={80.16} x={120} y={640}>
      <Man age="young" mood="ok" shirt="#5BE08A" size={280} />
    </Pop2>
    <Pop2 at={81.18} x={600} y={660}>
      <BareIcon kind="doctor" size={300} />
    </Pop2>
    <Sticker at={80.16} x={550} y={500} text="Jangan malu!" color="pink" rot={6} />
    <Sticker at={81.6} x={560} y={960} text="Jumpa doktor" color="white" rot={-3} size={48} />
  </Scene>
);

const P14 = () => (
  <Scene from={82.78} to={89.24}>
    <Bg kind="grid" color="#1E2A4A" />
    <Pop2 at={82.8} x={110} y={600}>
      <Man age="young" mood="happy" shirt="#4C7BE8" size={300} />
    </Pop2>
    <Pop2 at={84.42} x={560} y={540}>
      <Shield size={260} />
    </Pop2>
    <Sticker at={83.4} x={90} y={480} text="Lelaki pun kena jaga!" color="green" rot={-4} size={52} />
    <Pop2 at={86.64} x={720} y={860}>
      <Bell size={220} />
    </Pop2>
    <Sticker at={86.64} x={90} y={1080} text="Jangan tunggu amaran" color="red" rot={-3} size={46} />
  </Scene>
);

const P15 = () => (
  <Scene from={89.24} to={PUCUK_S + 1}>
    <Bg kind="stripes" color="#F2B53A" color2="rgba(255,255,255,0.2)" />
    <Pop2 at={89.3} x={140} y={480}>
      <Produk w={280} />
    </Pop2>
    <Pop2 at={93.24} x={600} y={640}>
      <YellowBag size={320} />
    </Pop2>
    <Pop2 at={93.6} x={800} y={880}>
      <Tap />
    </Pop2>
    <Sticker at={89.3} x={480} y={500} text="Nutrient harian" color="cyan" rot={5} size={46} />
    <Sticker at={93.24} x={140} y={1080} text="Tekan beg kuning!" color="red" rot={-4} size={60} />
  </Scene>
);

/* ---------- narrator schedule ---------- */
const POSE: [number, Expr, Gesture][] = [
  [0, 'shock', 'up'],
  [2.76, 'normal', 'point'],
  [10.34, 'think', 'down'],
  [19.42, 'normal', 'up'],
  [25.14, 'normal', 'point'],
  [33.02, 'shock', 'up'],
  [39.14, 'smug', 'wave'],
  [44.96, 'grin', 'point'],
  [50.88, 'grin', 'up'],
  [55.86, 'normal', 'point'],
  [65.34, 'smug', 'up'],
  [73.52, 'think', 'wave'],
  [78.1, 'normal', 'point'],
  [82.78, 'grin', 'up'],
  [89.24, 'grin', 'wave'],
];

const NarratorTrack: React.FC = () => {
  const t = useSec();
  const pose = [...POSE].reverse().find(([s]) => t >= s)!;
  const talking = words.some((w) => t >= w.start && t < w.end);
  const {fps} = useVideoConfig();
  useCurrentFrame();
  const since = (t - pose[0]) * fps;
  const hop = since < 8 ? Math.sin((since / 8) * Math.PI) * -18 : 0;
  return (
    <div style={{position: 'absolute', left: 220, top: 1236 + hop}}>
      <Narrator expr={pose[1]} gesture={pose[2]} talking={talking} width={640} />
    </div>
  );
};

export const PucukVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <P1 />
    <P2 />
    <P3 />
    <P4 />
    <P5 />
    <P6 />
    <P7 />
    <P8 />
    <P9 />
    <P10 />
    <P11 />
    <P12 />
    <P13 />
    <P14 />
    <P15 />
    <NarratorTrack />
    <Caption2 words={words} />
    <Progress />
    {watermark && <Handle text={watermark} opacity={watermarkOpacity} pos="top" />}
    <Audio src={staticFile('pucuk/voice.mp3')} />
  </AbsoluteFill>
);
