// Style 2 video (pencerita hoodie hijau + produk): Pudaier setting powder. Times are absolute seconds (captions-bedak.json).
import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import captions from './captions-bedak.json';
import {Bg, Caption2, Handle, Pop2, Progress, Scene, Sticker, W2, useSec} from './s2/ui2';
import {Expr, Gesture, Narrator} from './s2/Narrator';
import {Spark} from './s2/art-lipas';
import {NoSign} from './s2/art-nyamuk';
import {CheckRow, Tap, YellowBag} from './s2/art-pucuk';
import {Badge, BigNum, Briefcase, Brush, Clock, Face, Heart, Mirror, OilDrop, Phone, Sun, ToiletSign} from './s2/art-bedak';

export const BEDAK_S = 64.4;
const words = captions as W2[];
const ramp = (t: number, a: number, d = 0.5) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const POSE: [number, Expr, Gesture][] = [
  [0, 'grin', 'wave'],
  [1.12, 'normal', 'point'],
  [8.94, 'smug', 'up'],
  [11.32, 'normal', 'point'],
  [15.1, 'think', 'down'],
  [17.86, 'normal', 'point'],
  [20.28, 'shock', 'up'],
  [23.76, 'normal', 'point'],
  [28.88, 'think', 'down'],
  [30.66, 'grin', 'up'],
  [33.74, 'normal', 'point'],
  [39.22, 'grin', 'wave'],
  [45.16, 'normal', 'point'],
  [50.24, 'smug', 'up'],
  [55.28, 'think', 'down'],
  [59.14, 'normal', 'point'],
  [61.36, 'grin', 'wave'],
];

/** real product cutout, floating on a soft disc */
const Produk: React.FC<{w?: number}> = ({w = 460}) => {
  const frame = useCurrentFrame();
  const h = w * (1000 / 1007);
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <div style={{position: 'absolute', left: w * 0.05, top: h * 0.05, width: w * 0.9, height: w * 0.9, borderRadius: '50%', background: 'rgba(255,255,255,0.25)', border: '6px solid rgba(255,255,255,0.4)'}} />
      <Img
        src={staticFile('bedak/produk.png')}
        style={{position: 'absolute', width: w, height: h, transform: `translateY(${Math.sin(frame * 0.08) * 8}px) rotate(${Math.sin(frame * 0.05) * 2}deg)`, filter: 'drop-shadow(10px 12px 0 rgba(0,0,0,0.25))'}}
      />
    </div>
  );
};

/* ---------- scenes ---------- */

const B1 = () => (
  <Scene from={0} to={5.08}>
    <Bg kind="grid" color="#FF8FB8" color2="rgba(255,255,255,0.25)" />
    <Pop2 at={0.1} x={300} y={500}>
      <Face size={420} mood="happy" sparkle />
    </Pop2>
    <Sticker at={0.3} x={90} y={470} text="Korang pernah?" color="yellow" rot={-6} size={54} />
    <Pop2 at={3.04} x={70} y={900}>
      <Briefcase size={180} />
    </Pop2>
    <Sticker at={3.04} x={60} y={1060} text="Kerja" color="cyan" rot={-4} size={48} />
    <Pop2 at={4.06} x={830} y={880}>
      <Heart size={150} />
    </Pop2>
    <Sticker at={4.06} x={760} y={1060} text="Dating" color="red" rot={4} size={48} />
  </Scene>
);

const B2 = () => {
  const t = useSec();
  return (
    <Scene from={5.08} to={11.32}>
      <Bg kind="room" color="#8C6BD0" color2="rgba(255,255,255,0.1)" floor="#6A4FA8" />
      <Pop2 at={5.1} x={240} y={480}>
        <Mirror w={520} h={640}>
          <Face size={360} mood={t >= 8.94 ? 'smug' : 'happy'} sparkle={t >= 8.94} />
        </Mirror>
      </Pop2>
      <Pop2 at={5.6} x={720} y={900}>
        <Brush size={220} />
      </Pop2>
      <Pop2 at={6.72} x={40} y={880}>
        <Clock size={200} spin={ramp(t, 6.72, 2.2)} />
      </Pop2>
      <Sticker at={7.38} x={60} y={1110} text="Lama depan cermin" color="white" rot={-3} size={44} />
      <Sticker at={8.94} x={470} y={430} text="Confident gila!" color="green" rot={5} size={48} />
    </Scene>
  );
};

const B3 = () => (
  <Scene from={11.32} to={15.1}>
    <Bg kind="stripes" color="#F2B53A" color2="rgba(255,255,255,0.2)" />
    <Pop2 at={11.35} x={300} y={500}>
      <Face size={440} mood="happy" sparkle />
    </Pop2>
    <Sticker at={11.32} x={80} y={500} text="Smooth" color="cyan" rot={-6} size={64} />
    <Sticker at={12.82} x={440} y={1080} text="Foundation cantik" color="yellow" rot={4} size={44} />
  </Scene>
);

const B4 = () => {
  const t = useSec();
  return (
    <Scene from={15.1} to={20.28}>
      <Bg kind="tiles" color="#7FC7D9" color2="rgba(255,255,255,0.4)" floor="#5A9AAE" />
      <Sticker at={15.1} x={110} y={470} text="Tapi masalahnya..." color="red" rot={-4} size={56} />
      <Pop2 at={16.64} x={110} y={640}>
        <Clock size={280} spin={ramp(t, 16.64, 1.4)} label="2-3 JAM" />
      </Pop2>
      <Pop2 at={17.86} x={680} y={620}>
        <ToiletSign />
      </Pop2>
      <Sticker at={19.16} x={600} y={1000} text="Cek cermin" color="white" rot={4} size={46} />
    </Scene>
  );
};

const B5 = () => (
  <Scene from={20.28} to={23.76}>
    <Bg kind="grid" color="#C2324A" color2="rgba(255,255,255,0.1)" />
    <Pop2 at={20.3} x={300} y={520}>
      <Face size={440} mood="shock" shine={1} />
    </Pop2>
    <Sticker at={20.28} x={80} y={480} text="Eh?!" color="yellow" rot={-8} size={80} />
    <Sticker at={21.58} x={620} y={500} text="Berkilat!" color="cyan" rot={6} size={56} />
    <Sticker at={22.34} x={160} y={1090} text="Macam lepas bersukan" color="white" rot={-3} size={44} />
  </Scene>
);

const B6 = () => {
  const t = useSec();
  const lost = t >= 28.88;
  return (
    <Scene from={23.76} to={30.66}>
      <Bg kind="stripes" color="#2B2350" color2="rgba(255,255,255,0.08)" />
      {!lost ? (
        <>
          <Pop2 at={23.8} x={300} y={520}>
            <Face size={440} mood="sad" shine={ramp(t, 23.76, 0.4)} pores={ramp(t, 25.14, 0.6)} patchy={ramp(t, 27.7, 0.6)} />
          </Pop2>
          <Sticker at={23.76} x={70} y={500} text="Berminyak" color="yellow" rot={-5} size={50} />
          <Sticker at={25.14} x={650} y={640} text="Pori jelas" color="pink" rot={5} size={46} />
          <Sticker at={27.7} x={80} y={1090} text="Makeup bercapuk!" color="red" rot={-3} size={50} />
        </>
      ) : (
        <>
          <Pop2 at={28.9} x={400} y={540}>
            <Phone size={260} />
          </Pop2>
          <Pop2 at={29.2} x={430} y={640}>
            <NoSign size={200} />
          </Pop2>
          <Sticker at={29.0} x={120} y={1080} text="Hilang mood selfie" color="white" rot={-3} size={48} />
        </>
      )}
    </Scene>
  );
};

const B7 = () => (
  <Scene from={30.66} to={33.74}>
    <Bg kind="stripes" color="#5BB87A" color2="rgba(255,255,255,0.18)" />
    <Pop2 at={31.36} x={310} y={540}>
      <Produk w={470} />
    </Pop2>
    {[
      [260, 560],
      [820, 640],
      [300, 980],
    ].map(([x, y], i) => (
      <Pop2 key={i} at={31.6 + i * 0.12} x={x} y={y}>
        <Spark size={70} />
      </Pop2>
    ))}
    <Sticker at={31.36} x={110} y={470} text="Pudaier" color="yellow" rot={-5} size={60} />
    <Sticker at={32.46} x={560} y={1060} text="Setting powder" color="white" rot={4} size={46} />
  </Scene>
);

const B8 = () => {
  const t = useSec();
  return (
    <Scene from={33.74} to={39.22}>
      <Bg kind="grid" color="#2F6FD0" />
      <Pop2 at={34.52} x={90} y={520}>
        <OilDrop size={190} />
      </Pop2>
      <Pop2 at={34.9} x={80} y={560}>
        <NoSign size={210} />
      </Pop2>
      <Sticker at={34.52} x={50} y={800} text="Kawal minyak" color="yellow" rot={-4} size={46} />
      <Pop2 at={35.54} x={620} y={480}>
        <BigNum n="12" unit="JAM" p={ramp(t, 35.54, 0.3)} />
      </Pop2>
      <Pop2 at={37.1} x={390} y={930}>
        <Badge icon="sweat" label="Sweatproof" color="#E6F7FF" />
      </Pop2>
      <Sticker at={38.18} x={720} y={880} text="Tak cakey" color="green" rot={5} size={44} />
    </Scene>
  );
};

const B9 = () => {
  const t = useSec();
  const rows: [number, string, string][] = [
    [41.26, 'Blur pori-pori', '#FFF3C9'],
    [42.94, 'Samar merah', '#FFE1E5'],
    [44.3, 'Samar bekas cela', '#E9F9EE'],
  ];
  return (
    <Scene from={39.22} to={45.16}>
      <Bg kind="room" color="#3D5BA8" color2="rgba(255,255,255,0.08)" />
      <Sticker at={39.22} x={110} y={470} text="Yang best!" color="pink" rot={-5} size={62} />
      {rows.map(([at, text, c], i) => (
        <Pop2 key={text} at={at} x={150} y={620 + i * 180}>
          <CheckRow text={text} done={ramp(t, at + 0.3, 0.4)} color={c} />
        </Pop2>
      ))}
    </Scene>
  );
};

const B10 = () => (
  <Scene from={45.16} to={50.24}>
    <Bg kind="tiles" color="#E86A4A" color2="rgba(255,255,255,0.18)" />
    <Pop2 at={45.2} x={90} y={520}>
      <Badge icon="feather" label="Ringan" color="#E6F7FF" />
    </Pop2>
    <Sticker at={47.26} x={80} y={920} text="Tak tebal" color="white" rot={-4} size={50} />
    <Pop2 at={48.44} x={620} y={500}>
      <BigNum n="16" unit="GRAM" color="#FFD84A" />
    </Pop2>
    <Pop2 at={48.8} x={480} y={860}>
      <Produk w={300} />
    </Pop2>
  </Scene>
);

const B11 = () => {
  const t = useSec();
  const after = t >= 53.64;
  return (
    <Scene from={50.24} to={55.28}>
      <Bg kind="stripes" color="#2F8C7A" color2="rgba(255,255,255,0.12)" />
      <Pop2 at={50.3} x={300} y={520}>
        <Face size={440} mood={after ? 'happy' : 'sad'} shine={after ? 0 : 1} sparkle={after} />
      </Pop2>
      <Sticker at={51.58} x={70} y={480} text="Struggle muka berminyak?" color="yellow" rot={-3} size={44} />
      <Sticker at={54.04} x={560} y={1080} text="Lebih kemas!" color="green" rot={4} size={52} />
    </Scene>
  );
};

const B12 = () => {
  const t = useSec();
  return (
    <Scene from={55.28} to={61.36}>
      <Bg kind="grid" color="#F2B53A" color2="rgba(255,255,255,0.2)" />
      {t < 59.14 ? (
        <>
          <Pop2 at={55.3} x={330} y={560}>
            <Face size={400} mood="sad" patchy={1} shine={0.6} />
          </Pop2>
          <Pop2 at={57.98} x={790} y={460}>
            <Sun size={200} />
          </Pop2>
          <Sticker at={57.98} x={80} y={1070} text="Bercapuk tengah hari" color="red" rot={-3} size={46} />
        </>
      ) : (
        <>
          <Pop2 at={59.14} x={290} y={520}>
            <Produk w={500} />
          </Pop2>
          <Sticker at={59.14} x={100} y={470} text="Boleh cuba!" color="cyan" rot={-5} size={56} />
        </>
      )}
    </Scene>
  );
};

const B13 = () => (
  <Scene from={61.36} to={BEDAK_S + 1}>
    <Bg kind="stripes" color="#FF8FB8" color2="rgba(255,255,255,0.22)" />
    <Pop2 at={61.4} x={60} y={560}>
      <Produk w={400} />
    </Pop2>
    <Pop2 at={62.08} x={620} y={620}>
      <YellowBag size={300} />
    </Pop2>
    <Pop2 at={62.4} x={800} y={850}>
      <Tap />
    </Pop2>
    <Sticker at={62.08} x={560} y={480} text="Beg kuning" color="yellow" rot={5} size={52} />
    <Sticker at={63.44} x={140} y={1090} text="Harga promo!" color="red" rot={-4} size={60} />
  </Scene>
);

const NarratorTrack: React.FC = () => {
  const t = useSec();
  const frame = useCurrentFrame();
  const pose = [...POSE].reverse().find(([st]) => t >= st)!;
  const talking = words.some((w) => t >= w.start && t < w.end);
  const since = (t - pose[0]) * 30;
  const hop = since < 8 ? Math.sin((since / 8) * Math.PI) * -18 : 0;
  void frame;
  return (
    <div style={{position: 'absolute', left: 220, top: 1236 + hop}}>
      <Narrator expr={pose[1]} gesture={pose[2]} talking={talking} width={640} />
    </div>
  );
};

export const BedakVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <B1 />
    <B2 />
    <B3 />
    <B4 />
    <B5 />
    <B6 />
    <B7 />
    <B8 />
    <B9 />
    <B10 />
    <B11 />
    <B12 />
    <B13 />
    <NarratorTrack />
    <Caption2 words={words} />
    <Progress />
    {watermark && <Handle text={watermark} opacity={watermarkOpacity} pos="top" />}
    <Audio src={staticFile('bedak/voice.mp3')} />
  </AbsoluteFill>
);
