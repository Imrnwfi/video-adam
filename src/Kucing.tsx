import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import captions from './captions-kucing.json';
import {C, Captions, Card, FONT_BODY, FONT_HAND, Hl, IlusTag, PaperBg, Pop, Stamp, Tag, Watermark, useDraw} from './ui';
import {Arrow, Person} from './art';
import {Bars, Cat, Gap, Heart, Mouse, Thought, Waves} from './art-kucing';

export const KUCING_S = 54.3;

// All times are absolute seconds on the voiceover timeline (see captions-kucing.json).
const Scene: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  if (t < from || t >= to) return null;
  return <AbsoluteFill>{children}</AbsoluteFill>;
};

const useSec = () => {
  const {fps} = useVideoConfig();
  return useCurrentFrame() / fps;
};

/** slow blink: closes over 0.6s, holds 0.35s, reopens over 0.6s, repeating every `period` s from `start` */
const slowBlink = (t: number, start: number, period = 2.6) => {
  if (t < start) return 0;
  const c = (t - start) % period;
  if (c < 0.6) return c / 0.6;
  if (c < 0.95) return 1;
  if (c < 1.55) return 1 - (c - 0.95) / 0.6;
  return 0;
};

const Title: React.FC<{children: React.ReactNode; size?: number}> = ({children, size = 88}) => (
  <div
    style={{
      fontFamily: FONT_HAND,
      fontWeight: 700,
      fontSize: size,
      lineHeight: 1.12,
      textAlign: 'center',
      color: C.ink,
      transform: 'skewX(-6deg)',
    }}
  >
    {children}
  </div>
);

const Body48: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{fontFamily: FONT_BODY, fontSize: 50, lineHeight: 1.45, color: C.ink, fontWeight: 500}}>{children}</div>
);

// 1. Hook
const K1 = () => (
  <Scene from={0} to={1.58}>
    <Card y={230} seed={3}>
      <Title size={100}>
        Korang pernah
        <br />
        <Hl at={0.46}>perasan tak?</Hl>
      </Title>
    </Card>
    <Pop at={0.2} x={330} y={720}>
      <Cat size={420} look={0.6} />
    </Pop>
    <Pop at={0.5} x={760} y={700} rot={12}>
      <div style={{fontFamily: FONT_HAND, fontWeight: 700, fontSize: 170, color: C.red}}>?</div>
    </Pop>
  </Scene>
);

// 2. Cat staring at one spot
const K2 = () => {
  const gaze = useDraw(5.02, 0.5);
  return (
    <Scene from={1.58} to={6.56}>
      <Card y={200} seed={5}>
        <Title size={80}>
          Kucing boleh duduk
          <br />
          <Hl at={3.28}>termenung</Hl> lama-lama
        </Title>
      </Card>
      <Pop at={1.7} x={110} y={720}>
        <Cat size={400} look={1} />
      </Pop>
      {/* gaze line to a dot on the wall */}
      <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0}}>
        <path
          d="M420 880 L860 700"
          stroke={C.ink}
          strokeWidth={5}
          strokeDasharray="16 14"
          pathLength={1}
          opacity={gaze > 0 ? 1 : 0}
          style={{clipPath: `inset(0 ${100 - gaze * 100}% 0 0)`}}
        />
        {gaze > 0.9 && <circle cx="880" cy="695" r="16" fill={C.ink} />}
      </svg>
      <IlusTag x={830} y={600} at={1.7} />
      <Tag at={3.28} x={560} y={1000} text="termenung" rot={3} />
      <Tag at={3.94} x={600} y={1100} text="lama-lama..." color={C.yellow} rot={-2} />
      <Tag at={5.02} x={720} y={800} text="satu tempat" color={C.green} rot={4} size={34} />
    </Scene>
  );
};

// 3. Not blank
const K3 = () => (
  <Scene from={6.56} to={8.72}>
    <Card y={230} seed={7}>
      <Title size={84}>
        Jangan ingat dia
        <br />
        <Hl at={7.46}>kosong je</Hl>...
      </Title>
    </Card>
    <Pop at={6.6} x={150} y={830}>
      <Cat size={380} look={1} />
    </Pop>
    <Pop at={6.9} x={560} y={650}>
      <Thought w={360}>. . .</Thought>
    </Pop>
    <Stamp at={7.96} x={560} y={1120} text="SALAH!" rot={-8} />
  </Scene>
);

// 4. Hearing — comparison, then tiny sound
const K4 = () => {
  const t = useSec();
  const a = useDraw(12.58, 0.6);
  const b = useDraw(11.44, 0.8);
  const part2 = t >= 13.6;
  return (
    <Scene from={8.72} to={17.22}>
      <Card y={170} seed={9}>
        <Body48>
          Sebenarnya <Hl at={9.62}>deria pendengaran</Hl> kucing ni <Hl at={10.84}>jauh lebih sensitif</Hl>{' '}
          daripada manusia.
        </Body48>
      </Card>
      {!part2 ? (
        <>
          <Pop at={9.62} x={150} y={760}>
            <Bars a={a} b={b} />
          </Pop>
          <Tag at={10.84} x={600} y={1080} text="lagi sensitif!" color={C.yellow} rot={3} />
          <IlusTag x={830} y={700} at={9.62} />
        </>
      ) : (
        <>
          <Pop at={13.6} x={80} y={1000}>
            <Mouse />
          </Pop>
          <Pop at={13.7} x={250} y={930}>
            <Waves strength={1} />
          </Pop>
          <Pop at={13.6} x={560} y={740}>
            <Cat size={380} perk={t >= 15.66 ? 1 : 0} look={-1} />
          </Pop>
          <IlusTag x={830} y={660} />
          <Tag at={13.82} x={60} y={880} text="bunyi kecil" rot={-3} />
          <Tag at={14.98} x={60} y={1150} text="kita tak dengar" color={C.green} rot={2} />
          <Tag at={16.04} x={600} y={1200} text="dia boleh kesan!" color={C.yellow} rot={-2} />
        </>
      )}
    </Scene>
  );
};

// 5. Whiskers
const K5 = () => {
  const t = useSec();
  return (
    <Scene from={17.22} to={24.0}>
      <Card y={200} seed={11}>
        <Title size={80}>
          Kenapa <Hl at={19.04}>misai</Hl> kucing
          <br />
          panjang macam tu?
        </Title>
      </Card>
      <Pop at={17.3} x={230} y={700}>
        <Cat size={620} face whiskers={t >= 19.04} />
      </Pop>
      <IlusTag x={830} y={660} />
      <Tag at={19.04} x={780} y={700} text="misai" color={C.yellow} rot={4} />
      <Tag at={22.66} x={90} y={1270} text="bukan sekadar hiasan" rot={-2} />
      <Stamp at={23.06} x={640} y={1250} text="BUKAN HIASAN" rot={6} />
    </Scene>
  );
};

// 6. Whiskers sense surroundings + gap
const K6 = () => {
  const t = useSec();
  return (
    <Scene from={24.0} to={30.86}>
      <Card y={170} seed={13}>
        <Body48>
          Misai bantu kucing <Hl at={24.94}>kesan keadaan sekeliling</Hl>, termasuk nak tahu badan dia{' '}
          <Hl at={28.7}>muat</Hl> masuk <Hl at={30.1}>ruang sempit</Hl>.
        </Body48>
      </Card>
      <Pop at={24.2} x={90} y={760}>
        <Gap fit={t >= 30.1 ? 1 : t >= 28.7 ? 0.2 : 0} />
      </Pop>
      <Pop at={24.2} x={400} y={1050}>
        <Cat size={280} face whiskers={t >= 25.88} />
      </Pop>
      <IlusTag x={830} y={720} />
      <Tag at={25.88} x={70} y={1290} text="sekeliling" color={C.green} rot={-3} />
      <Tag at={28.7} x={450} y={700} text="muat tak?" rot={3} />
      <Tag at={30.1} x={700} y={1290} text="ruang sempit ✓" color={C.yellow} rot={2} />
    </Scene>
  );
};

// 7. Slow blinking
const K7 = () => {
  const t = useSec();
  return (
    <Scene from={30.86} to={35.08}>
      <Card y={220} seed={15}>
        <Title size={84}>
          Tabiat dipanggil
          <br />
          <Hl at={33.76}>slow blinking</Hl>
        </Title>
      </Card>
      <Pop at={31.0} x={160} y={700}>
        <Cat size={760} face blink={slowBlink(t, 33.76)} />
      </Pop>
      <IlusTag x={830} y={660} />
      <Tag at={31.12} x={90} y={1200} text="paling menarik!" color={C.yellow} rot={-3} />
      <Tag at={32.82} x={680} y={1220} text="tabiat" rot={3} />
    </Scene>
  );
};

// 8. Meaning: comfortable & trusting
const K8 = () => {
  const t = useSec();
  return (
    <Scene from={35.08} to={42.66}>
      <Card y={170} seed={17}>
        <Body48>
          Bila dia pandang kita sambil <Hl at={36.38}>pejam mata perlahan-lahan</Hl>, itu tanda dia rasa{' '}
          <Hl at={40.44}>selesa</Hl> &amp; <Hl at={41.22}>percaya</Hl> dekat kita.
        </Body48>
      </Card>
      <Pop at={35.2} x={540} y={780}>
        <Cat size={420} blink={slowBlink(t, 36.38, 2.2)} />
      </Pop>
      <Pop at={35.48} x={80} y={860}>
        <Person mood="neutral" size={300} />
      </Pop>
      <IlusTag x={830} y={720} />
      {t >= 40.44 && (
        <Pop at={40.44} x={440} y={760}>
          <Heart size={90} />
        </Pop>
      )}
      <Tag at={40.44} x={80} y={1250} text="selesa" color={C.green} rot={-3} />
      <Tag at={41.22} x={700} y={1260} text="percaya" color={C.yellow} rot={3} />
    </Scene>
  );
};

// 9. Blink back
const K9 = () => {
  const t = useSec();
  const personBlink = t >= 46.3 && slowBlink(t, 46.3, 2.4) > 0.5;
  return (
    <Scene from={42.66} to={47.96}>
      <Card y={220} seed={19}>
        <Title size={80}>
          <Hl at={45.36}>Balas</Hl> dengan kelipan
          <br />
          mata <Hl at={46.7}>perlahan</Hl> juga
        </Title>
      </Card>
      <Pop at={42.8} x={60} y={800}>
        <Person mood={personBlink ? 'blink' : 'happy'} size={330} />
      </Pop>
      <Pop at={42.8} x={600} y={800}>
        <Cat size={400} blink={slowBlink(t, 43.5, 2.4)} />
      </Pop>
      <div style={{position: 'absolute', left: 400, top: 860}}>
        <Arrow at={45.36} w={200} h={120} d="M10 60 C70 10 130 10 190 60 M170 40 L190 60 L166 72" />
      </div>
      <IlusTag x={830} y={720} />
      <Tag at={45.36} x={110} y={1250} text="balas balik" color={C.yellow} rot={-3} />
      <Tag at={46.7} x={640} y={1260} text="kelip perlahan" rot={3} />
    </Scene>
  );
};

// 10. Ending — friends
const K10 = () => {
  const t = useSec();
  return (
    <Scene from={47.96} to={KUCING_S + 1}>
      <Card y={220} seed={21}>
        <Title size={80}>
          Korang ingat korang
          <br />
          yang <Hl at={50.28}>bela</Hl> dia?
        </Title>
      </Card>
      <Pop at={48.0} x={80} y={820}>
        <Person mood="happy" size={320} />
      </Pop>
      <Pop at={48.0} x={590} y={800}>
        <Cat size={400} blink={t >= 51.12 ? slowBlink(t, 51.12, 2.4) : 0} look={-1} />
      </Pop>
      {t >= 52.9 && (
        <>
          <Pop at={52.9} x={470} y={760}>
            <Heart size={100} />
          </Pop>
          <Pop at={53.1} x={420} y={900}>
            <Heart size={60} />
          </Pop>
        </>
      )}
      <IlusTag x={830} y={720} />
      <Tag at={51.12} x={90} y={1240} text="sebenarnya..." rot={-3} />
      <Tag at={52.9} x={560} y={1240} text="dia nak berkawan ♥" color={C.yellow} rot={3} />
    </Scene>
  );
};

export const Kucing: React.FC<{watermark?: string}> = ({watermark}) => (
  <AbsoluteFill>
    <PaperBg />
    <K1 />
    <K2 />
    <K3 />
    <K4 />
    <K5 />
    <K6 />
    <K7 />
    <K8 />
    <K9 />
    <K10 />
    <Captions words={captions} />
    {watermark && <Watermark text={watermark} />}
    <Audio src={staticFile('kucing/voice.mp3')} />
  </AbsoluteFill>
);
