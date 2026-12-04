// Style 2 video: fakta lipas. Times are absolute seconds on the voiceover (see captions-lipas.json).
import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import captions from './captions-lipas.json';
import {Bg, Caption2, Handle, Pop2, Progress, Scene, Sticker, W2, useSec} from './s2/ui2';
import {Expr, Gesture, Narrator} from './s2/Narrator';
import {
  Air,
  Cabinet,
  Calendar,
  Dino,
  Globe,
  House,
  HumanHead,
  Lipas,
  Meteor,
  Moon,
  Podium,
  Spark,
  Timeline,
  TinyHuman,
} from './s2/art-lipas';

export const LIPAS_S = 70.0;
const words = captions as W2[];

const ramp = (t: number, a: number, d = 0.5) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/* ---------- scenes ---------- */

const L1 = () => (
  <Scene from={0} to={2.2}>
    <Bg kind="grid" color="#4B2A7B" />
    <Pop2 at={0.1} x={390} y={560}>
      <Lipas size={300} />
    </Pop2>
    <Sticker at={0.3} x={120} y={560} text="Pelik!" color="red" rot={-8} size={70} />
    <Pop2 at={1.12} x={760} y={540} rot={10}>
      <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 220, color: '#FFD84A', textShadow: '8px 8px 0 #1F2033'}}>?</div>
    </Pop2>
  </Scene>
);

const L2 = () => (
  <Scene from={2.2} to={9.4}>
    <Bg kind="night" color="#1F5E7A" />
    <Pop2 at={2.25} x={300} y={540}>
      <Globe size={460} />
    </Pop2>
    <Pop2 at={2.6} x={460} y={420}>
      <Lipas size={150} />
    </Pop2>
    <Sticker at={4.14} x={90} y={1040} text="Haiwan paling pelik" color="cyan" rot={-3} />
    <Sticker at={6.0} x={680} y={470} text="Kecil" color="yellow" rot={6} />
    {[
      [380, 420],
      [640, 600],
      [420, 640],
    ].map(([x, y], i) => (
      <Pop2 key={i} at={8.28 + i * 0.1} x={x} y={y}>
        <Spark size={70} />
      </Pop2>
    ))}
    <Sticker at={8.28} x={560} y={930} text="Luar biasa!" color="green" rot={-5} />
  </Scene>
);

const L3 = () => {
  const t = useSec();
  const off = ramp(t, 11.62, 0.6);
  const calLabel = t >= 15.2 ? 'MINGGU' : 'HARI';
  return (
    <Scene from={9.4} to={16.88}>
      <Bg kind="grid" color="#1E2A4A" />
      <Pop2 at={9.5} x={150} y={600}>
        <Lipas size={300} headless={off} eyes={off > 0.5 ? 'x' : 'normal'} />
      </Pop2>
      <Sticker at={9.4} x={90} y={470} text="Mengejutkan!" color="pink" rot={-4} />
      <Sticker at={11.62} x={70} y={1060} text="Tanpa kepala!" color="red" rot={-3} />
      <Pop2 at={12.74} x={620} y={560}>
        <Calendar label={calLabel} sub="BERTAHAN" fs={t >= 15.2 ? 58 : 84} />
      </Pop2>
      <Sticker at={12.74} x={560} y={900} text="Beberapa hari" color="yellow" rot={4} size={46} />
      <Sticker at={15.2} x={400} y={1000} text="Berminggu-minggu!" color="green" rot={-4} size={50} />
    </Scene>
  );
};

const L4 = () => (
  <Scene from={16.88} to={19.06}>
    <Bg kind="stripes" color="#F2B53A" color2="rgba(255,255,255,0.18)" />
    <Pop2 at={16.9} x={400} y={720}>
      <Lipas size={280} eyes="happy" />
    </Pop2>
    <Sticker at={17.38} x={140} y={520} text="Jangan terkejut!" color="red" rot={-5} size={64} />
  </Scene>
);

const L5 = () => {
  const t = useSec();
  return (
    <Scene from={19.06} to={25.76}>
      <Bg kind="grid" color="#2F6FD0" />
      <Pop2 at={19.1} x={90} y={520}>
        <HumanHead cross={ramp(t, 20.12, 0.4)} />
      </Pop2>
      <Sticker at={20.12} x={70} y={880} text="Bukan hidung" color="red" rot={-4} size={46} />
      <Sticker at={21.72} x={90} y={970} text="Bukan mulut" color="red" rot={3} size={46} />
      <Pop2 at={23.24} x={600} y={500}>
        <Lipas size={300} holes={ramp(t, 23.6, 0.4)} walk={false} />
      </Pop2>
      {t >= 23.9 && (
        <>
          <div style={{position: 'absolute', left: 470, top: 720}}>
            <Air />
          </div>
          <div style={{position: 'absolute', left: 470, top: 820}}>
            <Air />
          </div>
        </>
      )}
      <Sticker at={23.9} x={560} y={1010} text="Lubang kecil" color="yellow" rot={-3} />
    </Scene>
  );
};

const L6 = () => {
  const t = useSec();
  const sq = ramp(t, 30.4, 0.8);
  const x = interpolate(t, [27.2, 30.0, 31.3, 33.6], [900, 640, 600, 300], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <Scene from={25.76} to={36.5}>
      <Bg kind="tiles" color="#8FCFC0" color2="rgba(255,255,255,0.45)" floor="#B98552" />
      {/* lipas drawn behind the cabinet so it disappears into the gap */}
      {t >= 27.18 && (
        <div style={{position: 'absolute', left: x, top: 1010 - 90 * (1 - sq), transform: 'rotate(-90deg)', transformOrigin: 'center'}}>
          <Lipas size={170} squish={sq} />
        </div>
      )}
      <Pop2 at={25.8} x={120} y={620}>
        <Cabinet />
      </Pop2>
      <Sticker at={28.96} x={90} y={470} text="Ruang sempit" color="cyan" rot={-4} />
      <Sticker at={30.4} x={640} y={470} text="Leper" color="yellow" rot={5} />
      <Sticker at={31.3} x={640} y={560} text="Fleksibel" color="green" rot={-3} />
      <Sticker at={32.76} x={100} y={1110} text="Celah kecil" color="red" rot={-4} />
      <Pop2 at={34.28} x={660} y={1100} rot={6}>
        <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 120, color: '#FFD84A', textShadow: '6px 6px 0 #1F2033'}}>?!</div>
      </Pop2>
    </Scene>
  );
};

const L7 = () => (
  <Scene from={36.5} to={43.04}>
    <Bg kind="night" color="#2B2350" floor="#3A2E5C" />
    <Pop2 at={36.6} x={240} y={600}>
      <House night />
    </Pop2>
    <Sticker at={38.4} x={90} y={480} text="Bebas lipas!" color="green" rot={-5} />
    <Pop2 at={40.0} x={800} y={440}>
      <Moon />
    </Pop2>
    <Pop2 at={40.6} x={460} y={930}>
      <Lipas size={150} shades />
    </Pop2>
    <Sticker at={40.6} x={630} y={940} text="Muncul!" color="pink" rot={6} />
    <Sticker at={42.0} x={300} y={1100} text="Tak bayar sewa!" color="red" rot={-4} />
  </Scene>
);

const L8 = () => {
  const t = useSec();
  return (
    <Scene from={43.04} to={52.7}>
      <Bg kind="stripes" color="#B8743D" color2="rgba(255,255,255,0.12)" />
      <Sticker at={45.28} x={140} y={470} text="Ratusan juta tahun" color="yellow" rot={-4} size={58} />
      <Pop2 at={44.22} x={30} y={720}>
        <Lipas size={140} />
      </Pop2>
      <Pop2 at={47.94} x={90} y={930}>
        <Timeline p={ramp(t, 47.94, 3.4)} />
      </Pop2>
      <Sticker at={48.92} x={90} y={1080} text="Nenek moyang lipas" color="cyan" rot={-3} size={46} />
      <Pop2 at={51.42} x={880} y={700}>
        <TinyHuman />
      </Pop2>
      <Sticker at={51.42} x={700} y={620} text="Manusia" color="white" rot={5} size={46} />
    </Scene>
  );
};

const L9 = () => {
  const t = useSec();
  return (
    <Scene from={52.7} to={59.26}>
      <Bg kind="grid" color="#2F6B4F" />
      <Pop2 at={52.75} x={40} y={640}>
        <Dino dead={ramp(t, 54.6, 0.5)} />
      </Pop2>
      {t >= 53.74 && t < 54.8 && (
        <div style={{position: 'absolute', left: 200, top: 560}}>
          <Meteor p={ramp(t, 53.74, 0.85)} />
        </div>
      )}
      <Sticker at={54.6} x={100} y={1060} text="Pupus" color="white" rot={-6} size={60} />
      <Pop2 at={55.18} x={640} y={560}>
        <Lipas size={260} shades />
      </Pop2>
      <Sticker at={55.6} x={570} y={1000} text="Masih hidup!" color="green" rot={4} />
      <Sticker at={57.6} x={500} y={470} text="Sampai sekarang" color="yellow" rot={-3} size={44} />
    </Scene>
  );
};

const L10 = () => {
  const t = useSec();
  const x = interpolate(t, [59.3, 61.0], [-260, 400], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const zoom = interpolate(t, [62.0, 62.6], [1, 1.35], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <Scene from={59.26} to={65.5}>
      <Bg kind="tiles" color="#E6CF9E" color2="rgba(255,255,255,0.55)" floor="#A8743F" />
      <div style={{position: 'absolute', left: x, top: 640, transform: `scale(${zoom})`}}>
        <Lipas size={260} walk={t < 61.0} />
      </div>
      <Sticker at={60.98} x={90} y={480} text="Seekor lipas" color="yellow" rot={-4} />
      <Sticker at={62.04} x={640} y={500} text="Ingat!" color="pink" rot={6} />
      <Sticker at={63.6} x={90} y={1080} text="Bukan serangga biasa!" color="red" rot={-3} size={50} />
    </Scene>
  );
};

const L11 = () => (
  <Scene from={65.5} to={LIPAS_S + 1}>
    <Bg kind="stripes" color="#1E4FD8" color2="rgba(255,255,255,0.12)" />
    <Pop2 at={65.6} x={280} y={820}>
      <Podium />
    </Pop2>
    <Pop2 at={65.8} x={410} y={480}>
      <Lipas size={240} shades crown walk={false} />
    </Pop2>
    {[
      [330, 520],
      [700, 560],
      [360, 780],
      [690, 800],
    ].map(([x, y], i) => (
      <Pop2 key={i} at={66.7 + i * 0.12} x={x} y={y}>
        <Spark size={64} />
      </Pop2>
    ))}
    <Sticker at={66.7} x={60} y={640} text="Survivor" color="yellow" rot={-8} size={66} />
    <Sticker at={68.18} x={560} y={1100} text="Sejarah bumi" color="cyan" rot={4} />
  </Scene>
);

/* ---------- narrator schedule ---------- */
const POSE: [number, Expr, Gesture][] = [
  [0, 'shock', 'up'],
  [2.2, 'normal', 'point'],
  [9.4, 'shock', 'up'],
  [16.88, 'grin', 'wave'],
  [19.06, 'think', 'point'],
  [23.24, 'normal', 'up'],
  [25.76, 'normal', 'point'],
  [30.4, 'grin', 'up'],
  [36.5, 'smug', 'point'],
  [40.0, 'shock', 'wave'],
  [43.04, 'normal', 'up'],
  [47.94, 'think', 'point'],
  [52.7, 'shock', 'up'],
  [55.18, 'grin', 'wave'],
  [59.26, 'smug', 'point'],
  [65.5, 'grin', 'up'],
];

const NarratorTrack: React.FC = () => {
  const t = useSec();
  const pose = [...POSE].reverse().find(([s]) => t >= s)!;
  const talking = words.some((w) => t >= w.start && t < w.end);
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();
  // small hop whenever the pose changes
  const since = (t - pose[0]) * fps;
  const hop = since < 8 ? Math.sin((since / 8) * Math.PI) * -18 : 0;
  void frame;
  return (
    <div style={{position: 'absolute', left: 220, top: 1236 + hop}}>
      <Narrator expr={pose[1]} gesture={pose[2]} talking={talking} width={640} />
    </div>
  );
};

export const LipasVideo: React.FC<{watermark?: string}> = ({watermark}) => (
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
    <NarratorTrack />
    <Caption2 words={words} />
    <Progress />
    {watermark && <Handle text={watermark} />}
    <Audio src={staticFile('lipas/voice.mp3')} />
  </AbsoluteFill>
);
