// Style 2 video (pencerita hoodie hijau + produk): PDRN whitening lotion. Times are absolute seconds (captions-lotion.json).
import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import captions from './captions-lotion.json';
import {Bg, Caption2, Handle, Pop2, Progress, Scene, Sticker, W2, useSec} from './s2/ui2';
import {Expr, Gesture, Narrator} from './s2/Narrator';
import {Spark} from './s2/art-lipas';
import {CheckRow, Shield, Tap, YellowBag} from './s2/art-pucuk';
import {Face, Mirror, Sun} from './s2/art-bedak';
import {Dna, Droplet, Pill, SkincarePile} from './s2/art-lotion';

export const LOTION_S = 75.8;
const words = captions as W2[];
const ramp = (t: number, a: number, d = 0.5) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const POSE: [number, Expr, Gesture][] = [
  [0, 'think', 'up'],
  [2.74, 'normal', 'point'],
  [7.9, 'smug', 'up'],
  [12.42, 'think', 'down'],
  [16.26, 'normal', 'point'],
  [24.84, 'grin', 'wave'],
  [29.78, 'normal', 'point'],
  [38.32, 'smug', 'up'],
  [45.8, 'normal', 'point'],
  [48.32, 'shock', 'up'],
  [53.2, 'normal', 'point'],
  [59.1, 'smug', 'up'],
  [67.82, 'grin', 'point'],
  [72.06, 'grin', 'wave'],
];

/** real product cutout, floating on a soft disc */
const Produk: React.FC<{w?: number}> = ({w = 300}) => {
  const frame = useCurrentFrame();
  const h = w * (1800 / 754);
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <div style={{position: 'absolute', left: -w * 0.35, top: h * 0.3, width: w * 1.7, height: w * 1.7, borderRadius: '50%', background: 'rgba(255,255,255,0.25)', border: '6px solid rgba(255,255,255,0.4)'}} />
      <Img
        src={staticFile('lotion/produk.png')}
        style={{position: 'absolute', width: w, height: h, transform: `translateY(${Math.sin(frame * 0.08) * 8}px) rotate(${Math.sin(frame * 0.05) * 2}deg)`, filter: 'drop-shadow(10px 12px 0 rgba(0,0,0,0.25))'}}
      />
    </div>
  );
};

const Sparks: React.FC<{at: number; pts: [number, number][]}> = ({at, pts}) => (
  <>
    {pts.map(([x, y], i) => (
      <Pop2 key={i} at={at + i * 0.12} x={x} y={y}>
        <Spark size={70} />
      </Pop2>
    ))}
  </>
);

/* ---------- scenes ---------- */

const L1 = () => (
  <Scene from={0} to={2.74}>
    <Bg kind="grid" color="#FF8FB8" color2="rgba(255,255,255,0.25)" />
    <Sticker at={0.1} x={110} y={480} text="Korang pernah tak?" color="yellow" rot={-6} size={58} />
    <Pop2 at={1.08} x={330} y={720}>
      <SkincarePile size={440} />
    </Pop2>
    <Sticker at={1.48} x={600} y={1050} text="Macam-macam!" color="white" rot={4} size={46} />
  </Scene>
);

const L2 = () => {
  const t = useSec();
  return (
    <Scene from={2.74} to={7.9}>
      <Bg kind="room" color="#8C6BD0" color2="rgba(255,255,255,0.1)" floor="#6A4FA8" />
      <Pop2 at={2.76} x={280} y={470}>
        <Mirror w={520} h={640}>
          <Face size={360} mood="sad" patchy={ramp(t, 4.8, 0.5)} blemish={ramp(t, 5.9, 0.5)} />
        </Mirror>
      </Pop2>
      <Sticker at={5.06} x={60} y={640} text="Kusam" color="cyan" rot={-6} size={60} />
      <Sticker at={6.18} x={520} y={1080} text="Bekas jerawat" color="red" rot={4} size={50} />
    </Scene>
  );
};

const L3 = () => (
  <Scene from={7.9} to={12.42}>
    <Bg kind="stripes" color="#F2B53A" color2="rgba(255,255,255,0.2)" />
    <Pop2 at={7.95} x={320} y={540}>
      <Face size={440} mood="smug" sparkle />
    </Pop2>
    <Sticker at={9.38} x={80} y={470} text="Orang lain..." color="white" rot={-5} size={50} />
    <Sticker at={10.64} x={70} y={760} text="Cerah" color="yellow" rot={-6} size={58} />
    <Sticker at={11.42} x={730} y={700} text="Smooth" color="cyan" rot={6} size={54} />
    <Sticker at={12.0} x={420} y={1060} text="Glowing" color="pink" rot={-3} size={56} />
  </Scene>
);

const L4 = () => (
  <Scene from={12.42} to={16.26}>
    <Bg kind="tiles" color="#7FC7D9" color2="rgba(255,255,255,0.4)" floor="#5A9AAE" />
    <Pop2 at={12.5} x={90} y={700}>
      <SkincarePile size={360} />
    </Pop2>
    <Pop2 at={12.6} x={560} y={540}>
      <Face size={380} mood="sad" patchy={0.8} />
    </Pop2>
    <Sticker at={13.46} x={80} y={470} text="Dah cuba semua" color="white" rot={-4} size={50} />
    <Sticker at={15.82} x={360} y={1060} text="Tak ada perubahan?!" color="red" rot={3} size={50} />
  </Scene>
);

const L5 = () => {
  const t = useSec();
  const rows: [number, string, string][] = [
    [20.88, 'Konsisten', '#FFF3C9'],
    [22.1, 'Jaga skin barrier', '#E9F9EE'],
    [22.6, 'Kelembapan', '#E6F7FF'],
    [23.74, 'Perlindungan', '#FFE1E5'],
  ];
  return (
    <Scene from={16.26} to={24.84}>
      <Bg kind="grid" color="#2F6FD0" />
      <Sticker at={16.26} x={110} y={470} text="Sebenarnya..." color="yellow" rot={-5} size={60} />
      {t < 20.46 ? (
        <>
          <Pop2 at={17.5} x={320} y={600}>
            <Face size={420} mood="happy" sparkle />
          </Pop2>
          <Sticker at={19.18} x={620} y={1040} text="Sihat & sekata" color="green" rot={4} size={46} />
        </>
      ) : (
        rows.map(([at, text, c], i) => (
          <Pop2 key={text} at={at} x={150} y={620 + i * 150}>
            <CheckRow text={text} done={ramp(t, at + 0.3, 0.4)} color={c} />
          </Pop2>
        ))
      )}
    </Scene>
  );
};

const L6 = () => (
  <Scene from={24.84} to={29.78}>
    <Bg kind="stripes" color="#5BB87A" color2="rgba(255,255,255,0.18)" />
    <Sticker at={24.84} x={100} y={470} text="Aku nak kenalkan..." color="white" rot={-4} size={48} />
    <Pop2 at={27.12} x={390} y={560}>
      <Produk w={290} />
    </Pop2>
    <Sparks at={27.4} pts={[[260, 620], [780, 700], [300, 1000]]} />
    <Sticker at={27.92} x={680} y={520} text="PDRN" color="pink" rot={6} size={64} />
    <Sticker at={28.78} x={470} y={1040} text="Whitening Lotion" color="yellow" rot={-3} size={44} />
  </Scene>
);

const L7 = () => (
  <Scene from={29.78} to={38.32}>
    <Bg kind="room" color="#3D5BA8" color2="rgba(255,255,255,0.08)" />
    <Pop2 at={30.68} x={90} y={500}>
      <Dna size={340} />
    </Pop2>
    <Sticker at={31.2} x={60} y={860} text="PDRN" color="pink" rot={-5} size={56} />
    <Pop2 at={32.66} x={460} y={500}>
      <Pill text="10,000" sub="ppm" color="#FFD84A" />
    </Pop2>
    <Pop2 at={34.44} x={440} y={720}>
      <Pill text="Alpha Arbutin" sub="0.2%" color="#E9F9EE" />
    </Pop2>
    <Pop2 at={36.64} x={420} y={940}>
      <Pill text="Niacinamide" sub="2%" color="#E6F7FF" />
    </Pop2>
  </Scene>
);

const L8 = () => {
  const t = useSec();
  const clear = ramp(t, 40.0, 2.4);
  return (
    <Scene from={38.32} to={45.8}>
      <Bg kind="tiles" color="#E86A4A" color2="rgba(255,255,255,0.18)" />
      <Pop2 at={38.35} x={320} y={540}>
        <Face size={440} mood={t >= 43.04 ? 'happy' : 'sad'} patchy={1 - clear} blemish={1 - clear} sparkle={t >= 43.04} />
      </Pop2>
      <Sticker at={38.68} x={70} y={470} text="Alpha Arbutin" color="green" rot={-5} size={46} />
      <Sticker at={40.82} x={60} y={1040} text="Tompok gelap ↓" color="white" rot={-3} size={46} />
      <Sticker at={41.48} x={620} y={470} text="Niacinamide" color="cyan" rot={5} size={46} />
      <Sticker at={43.04} x={620} y={860} text="Lebih cerah" color="yellow" rot={4} size={46} />
    </Scene>
  );
};

const L9 = () => (
  <Scene from={45.8} to={48.32}>
    <Bg kind="stripes" color="#2F8C7A" color2="rgba(255,255,255,0.12)" />
    <Pop2 at={45.85} x={180} y={560}>
      <Droplet size={260} />
    </Pop2>
    <Pop2 at={46.2} x={600} y={480}>
      <Produk w={240} />
    </Pop2>
    <Sticker at={47.48} x={100} y={1040} text="Melembapkan" color="cyan" rot={-4} size={56} />
  </Scene>
);

const L10 = () => (
  <Scene from={48.32} to={55.88}>
    <Bg kind="grid" color="#F2B53A" color2="rgba(255,255,255,0.2)" />
    <Sticker at={48.32} x={100} y={470} text="Paling menarik!" color="pink" rot={-5} size={56} />
    <Pop2 at={49.3} x={720} y={440}>
      <Sun size={240} />
    </Pop2>
    <Pop2 at={50.66} x={110} y={640}>
      <Pill text="SPF 30" sub="PA++" color="#FFFFFF" />
    </Pop2>
    <Pop2 at={53.46} x={560} y={700}>
      <Shield size={300} />
    </Pop2>
    <Sticker at={55.18} x={120} y={1060} text="Lindung dari UV" color="yellow" rot={-3} size={50} />
  </Scene>
);

const L11 = () => (
  <Scene from={55.88} to={59.1}>
    <Bg kind="stripes" color="#8C6BD0" color2="rgba(255,255,255,0.12)" />
    {[
      [60, 620],
      [380, 560],
      [700, 620],
    ].map(([x, y], i) => (
      <Pop2 key={i} at={56.0 + i * 0.25} x={x} y={y}>
        <Face size={300} mood={i === 1 ? 'smug' : 'happy'} sparkle={i === 1} />
      </Pop2>
    ))}
    <Sticker at={56.94} x={160} y={470} text="Semua jenis kulit" color="green" rot={-4} size={56} />
    <Sticker at={58.46} x={160} y={1060} text="*Ikut maklumat produk" color="white" rot={2} size={38} />
  </Scene>
);

const L12 = () => {
  const t = useSec();
  const rows: [number, string, string][] = [
    [62.38, 'Melembapkan', '#E6F7FF'],
    [64.4, 'Bahan penjagaan kulit', '#E9F9EE'],
    [66.7, 'Cerah & sekata', '#FFF3C9'],
  ];
  return (
    <Scene from={59.1} to={67.82}>
      <Bg kind="room" color="#C2324A" color2="rgba(255,255,255,0.1)" />
      <Sticker at={59.1} x={110} y={470} text="Bukan sekadar lotion" color="yellow" rot={-4} size={50} />
      {rows.map(([at, text, c], i) => (
        <Pop2 key={text} at={at} x={80} y={640 + i * 170}>
          <CheckRow text={text} done={ramp(t, at + 0.3, 0.4)} color={c} />
        </Pop2>
      ))}
    </Scene>
  );
};

const L13 = () => (
  <Scene from={67.82} to={72.06}>
    <Bg kind="stripes" color="#5BB87A" color2="rgba(255,255,255,0.18)" />
    <Pop2 at={67.85} x={390} y={520}>
      <Produk w={300} />
    </Pop2>
    <Sparks at={68.0} pts={[[250, 600], [800, 680], [280, 980]]} />
    <Sticker at={67.82} x={80} y={470} text="Boleh cuba!" color="cyan" rot={-5} size={58} />
    <Pop2 at={71.1} x={660} y={900}>
      <Pill text="100ml" color="#FFD84A" />
    </Pop2>
  </Scene>
);

const L14 = () => (
  <Scene from={72.06} to={LOTION_S + 1}>
    <Bg kind="stripes" color="#FF8FB8" color2="rgba(255,255,255,0.22)" />
    <Pop2 at={72.1} x={120} y={500}>
      <Produk w={250} />
    </Pop2>
    <Pop2 at={73.12} x={560} y={620}>
      <YellowBag size={300} />
    </Pop2>
    <Pop2 at={73.4} x={760} y={850}>
      <Tap />
    </Pop2>
    <Sticker at={73.12} x={540} y={480} text="Beg kuning" color="yellow" rot={5} size={52} />
    <Sticker at={74.48} x={460} y={1090} text="Harga promo!" color="red" rot={-4} size={56} />
  </Scene>
);

const NarratorTrack: React.FC = () => {
  const t = useSec();
  const pose = [...POSE].reverse().find(([st]) => t >= st)!;
  const talking = words.some((w) => t >= w.start && t < w.end);
  const since = (t - pose[0]) * 30;
  const hop = since < 8 ? Math.sin((since / 8) * Math.PI) * -18 : 0;
  return (
    <div style={{position: 'absolute', left: 220, top: 1236 + hop}}>
      <Narrator expr={pose[1]} gesture={pose[2]} talking={talking} width={640} />
    </div>
  );
};

export const LotionVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <L1 />
    <L2 />
    <L3 />
    <L4 />
    <L5 />
    <L6 />
    <L7 />
    <L8 />
    <L9 />
    <L10 />
    <L11 />
    <L12 />
    <L13 />
    <L14 />
    <NarratorTrack />
    <Caption2 words={words} />
    <Progress />
    {watermark && <Handle text={watermark} opacity={watermarkOpacity} pos="top" />}
    <Audio src={staticFile('lotion/voice.mp3')} />
  </AbsoluteFill>
);
