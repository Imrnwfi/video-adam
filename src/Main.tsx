import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import captions from './captions.json';
import {
  C,
  Card,
  FONT_BODY,
  FONT_CAP,
  FONT_HAND,
  Footer,
  Hl,
  IlusTag,
  PaperBg,
  Pop,
  Stamp,
  Tag,
  useDraw,
  usePop,
} from './ui';
import {Arrow, Bag, Bath, Body, Checkbox, Clock, Clothes, Jar, Person, PriceTag, SkinSection, Sorbet} from './art';

export const DURATION_S = 62.1;

// All times below are absolute seconds on the voiceover timeline.
const Scene: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (t < from || t >= to) return null;
  return <AbsoluteFill>{children}</AbsoluteFill>;
};

const Title: React.FC<{children: React.ReactNode; size?: number}> = ({children, size = 92}) => (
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

const Body24: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{fontFamily: FONT_BODY, fontSize: 48, lineHeight: 1.45, color: C.ink, fontWeight: 500}}>{children}</div>
);

/* ---------------- word-by-word captions ---------------- */
const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cur = (captions as {text: string; start: number; end: number}[]).find(
    (w, i, arr) => t >= w.start && t < (arr[i + 1]?.start ?? w.end + 0.3)
  );
  if (!cur) return null;
  const local = (t - cur.start) * fps;
  const s = interpolate(local, [0, 3, 6], [0.82, 1.08, 1], {extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        top: 1400,
        width: '100%',
        textAlign: 'center',
        fontFamily: FONT_CAP,
        fontWeight: 800,
        fontSize: 92,
        color: '#fff',
        WebkitTextStroke: '14px #111',
        paintOrder: 'stroke fill',
        transform: `scale(${s})`,
        letterSpacing: -1,
        textShadow: '0 6px 0 rgba(0,0,0,0.25)',
      }}
    >
      {cur.text}
    </div>
  );
};

/* ---------------- scenes ---------------- */

// 1. Hook — "Weh, korang tahu tak?"
const S1 = () => (
  <Scene from={0} to={2.0}>
    <Card y={230} seed={3}>
      <Title size={104}>
        Weh, korang
        <br />
        <Hl at={1.1}>tahu tak?</Hl>
      </Title>
    </Card>
    <Pop at={0.25} x={390} y={720}>
      <Person mood="shock" />
    </Pop>
    <Pop at={0.5} x={700} y={720} rot={12}>
      <div style={{fontFamily: FONT_HAND, fontWeight: 700, fontSize: 160, color: C.red}}>!</div>
    </Pop>
    <Pop at={0.6} x={300} y={740} rot={-14}>
      <div style={{fontFamily: FONT_HAND, fontWeight: 700, fontSize: 120, color: C.red}}>!</div>
    </Pop>
  </Scene>
);

// 2. Face glowing, but dark areas
const S2 = () => {
  const glow = useDraw(3.22, 0.4);
  const p = [useDraw(4.22, 0.4), useDraw(5.16, 0.4), useDraw(5.84, 0.4), useDraw(6.68, 0.4)];
  return (
    <Scene from={2.0} to={8.36}>
      <Card y={170} seed={5}>
        <Title size={80}>
          Muka dah <Hl at={3.22}>glowing</Hl>,<br />
          tapi... <Hl at={7.6} color="#E7C6A6">gelap</Hl>?
        </Title>
      </Card>
      <Pop at={2.1} x={280} y={560}>
        <Body glow={glow} patch={p} />
      </Pop>
      <IlusTag x={830} y={560} at={2.1} />
      <Tag at={4.22} x={90} y={720} text="ketiak" />
      <Tag at={5.16} x={70} y={860} text="siku" rot={3} />
      <Tag at={5.84} x={110} y={1080} text="lutut" />
      <Tag at={6.68} x={780} y={1180} text="buku lali" rot={3} />
      <Tag at={7.6} x={720} y={760} text="nampak gelap" color={C.yellow} rot={4} />
    </Scene>
  );
};

// 3. Sleeveless & shorts — hide
const S3 = () => {
  const a = useDraw(10.06, 0.3);
  const b = useDraw(11.26, 0.3);
  return (
    <Scene from={8.36} to={14.62}>
      <Card y={230} seed={7}>
        <Title size={84}>
          Bila nak pakai
          <br />
          <Hl at={10.06}>sleeveless</Hl> &amp; <Hl at={11.26}>short</Hl>...
        </Title>
      </Card>
      <Pop at={8.5} x={190} y={720}>
        <Clothes show={[a, b]} />
      </Pop>
      <IlusTag x={830} y={700} />
      <Tag at={10.06} x={150} y={1090} text="sleeveless" />
      <Tag at={11.26} x={600} y={1090} text="short" rot={3} />
      <Pop at={13.38} x={60} y={1150}>
        <Person mood="shock" size={210} />
      </Pop>
      <Tag at={13.8} x={330} y={1240} text="sibuk nak sorok!" color={C.yellow} rot={-4} />
    </Scene>
  );
};

// 4. Scrubbed everything, still rough & dull
const S4 = () => (
  <Scene from={14.62} to={21.36}>
    <Card y={180} seed={9}>
      <Body24>
        Dah gosok macam-macam, tapi kulit dekat kawasan tu masih nampak{' '}
        <Hl at={18.52}>kasar</Hl> dan <Hl at={19.12}>kusam</Hl>.
      </Body24>
    </Card>
    <Pop at={14.8} x={70} y={720}>
      <SkinSection flakes={1} />
    </Pop>
    <IlusTag x={830} y={720} />
    <Tag at={16.66} x={110} y={800} text="sel kulit mati" color={C.green} />
    <Tag at={18.52} x={560} y={1100} text="kasar + kusam" color="#F4F0E4" rot={3} />
    <Pop at={20.1} x={60} y={1120}>
      <Person mood="tired" size={230} sweat />
    </Pop>
    <Tag at={20.4} x={300} y={1180} text="penat weh..." rot={-3} />
  </Scene>
);

// 5. Product reveal
const S5 = () => {
  const zoom = usePop(22.64, 14);
  return (
    <Scene from={21.36} to={25.6}>
      <Card y={180} seed={11}>
        <Title size={74}>
          <Hl at={22.64}>Grace and Glow</Hl>
          <br />
          <span style={{fontSize: 62}}>
            <Hl at={23.46}>Midnight Siren</Hl> <Hl at={24.26}>Ice Fragrance Scrub</Hl>
          </span>
        </Title>
      </Card>
      <div style={{position: 'absolute', left: 300, top: 720, transform: `scale(${0.7 + zoom * 0.4})`, opacity: zoom}}>
        <Jar />
      </div>
      <IlusTag x={830} y={700} at={22.64} />
      <Tag at={22.32} x={110} y={760} text="cuba ni!" color={C.yellow} rot={-5} />
      <Footer text="Grace & Glow · Midnight Siren Ice Fragrance Scrub" />
    </Scene>
  );
};

// 6. Texture + exfoliation
const S6 = () => {
  const showSkin = useCurrentFrame() / useVideoConfig().fps >= 30.64;
  const scrub = useDraw(31.28, 2.4);
  return (
    <Scene from={25.6} to={34.3}>
      <Card y={150} seed={13} pad="40px 50px 50px">
        <Body24>
          Scrub ni ada <Hl at={26.8}>tekstur ice sorbet</Hl> yang <Hl at={28.06}>lembut</Hl>,{' '}
          <Hl at={28.76}>mudah diratakan</Hl> &amp; bantu tanggalkan <Hl at={31.28}>sel kulit mati</Hl> melalui{' '}
          <Hl at={33.06}>exfoliation</Hl>.
        </Body24>
      </Card>
      {!showSkin ? (
        <>
          <Pop at={26.6} x={330} y={800}>
            <Sorbet />
          </Pop>
          <IlusTag x={830} y={780} at={26.6} />
          <Tag at={26.8} x={90} y={820} text="ice sorbet" color={C.lavender} rot={-4} />
          <Tag at={28.06} x={700} y={960} text="lembut" rot={4} />
          <Tag at={29.16} x={140} y={1140} text="mudah diratakan" color={C.green} rot={-2} />
        </>
      ) : (
        <>
          <Pop at={30.64} x={70} y={820}>
            <SkinSection flakes={1} scrub={scrub} />
          </Pop>
          <IlusTag x={830} y={800} />
          <Tag at={30.64} x={90} y={860} text="sel kulit mati" color={C.green} />
          <Tag at={33.06} x={560} y={1200} text="exfoliation" color={C.yellow} rot={3} />
        </>
      )}
      <Footer text="Grace & Glow · Midnight Siren Ice Fragrance Scrub" />
    </Scene>
  );
};

// 7. Where to use
const S7 = () => {
  const fade = [useDraw(37.54, 0.6), useDraw(38.4, 0.6), useDraw(39.14, 0.6), useDraw(40.06, 0.6)];
  return (
    <Scene from={34.3} to={40.72}>
      <Card y={180} seed={15}>
        <Title size={78}>
          Boleh guna dekat
          <br />
          <Hl at={36.6}>kawasan badan</Hl>
        </Title>
      </Card>
      <Pop at={34.5} x={280} y={560}>
        <Body patch={fade.map((f) => 1 - f * 0.85)} checks={fade.map((f) => f > 0.5)} />
      </Pop>
      <IlusTag x={830} y={560} />
      <Tag at={37.54} x={90} y={720} text="ketiak ✓" color={C.green} />
      <Tag at={38.4} x={70} y={860} text="siku ✓" color={C.green} rot={3} />
      <Tag at={39.14} x={110} y={1080} text="lutut ✓" color={C.green} />
      <Tag at={40.06} x={760} y={1180} text="buku lali ✓" color={C.green} rot={3} />
    </Scene>
  );
};

// 8. Fragrance / spa at home
const S8 = () => {
  const scent = useDraw(41.62, 0.8);
  const candle = useDraw(45.32, 0.4);
  return (
    <Scene from={40.72} to={46.94}>
      <Card y={200} seed={17}>
        <Title size={80}>
          Bau <Hl at={41.78}>fragrance</Hl> dia
          <br />
          pun <Hl at={42.62}>menarik</Hl>
        </Title>
      </Card>
      <Pop at={40.9} x={40} y={700}>
        <Bath scent={scent} candle={candle} />
      </Pop>
      <IlusTag x={830} y={660} />
      <Tag at={41.78} x={640} y={760} text="wangi ✿" color={C.lavender} rot={4} />
      <Tag at={45.32} x={120} y={1250} text="rasa macam spa dekat rumah" color={C.yellow} rot={-2} />
      <Footer text="Grace & Glow · Midnight Siren Ice Fragrance Scrub" />
    </Scene>
  );
};

// 9. Checklist
const S9 = () => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const items: [string, number][] = [
    ['lebih halus', 48.34],
    ['bersih', 49.12],
    ['terjaga', 49.82],
  ];
  return (
    <Scene from={46.94} to={53.86}>
      <Card y={220} x={170} w={740} seed={19} pad="40px 56px 56px">
        <div style={{fontFamily: FONT_HAND, fontSize: 40, color: '#6a6255', marginBottom: 10}}>kulit yang korang nak:</div>
        {items.map(([txt, at]) => (
          <div key={txt} style={{display: 'flex', alignItems: 'center', gap: 26, margin: '14px 0'}}>
            <Checkbox on={t >= at} />
            <span style={{fontFamily: FONT_HAND, fontWeight: 700, fontSize: 64, color: C.ink}}>
              <Hl at={at}>{txt}</Hl>
            </span>
          </div>
        ))}
      </Card>
      <Pop at={50.94} x={360} y={860}>
        <Jar size={360} />
      </Pop>
      <IlusTag x={830} y={860} at={50.94} />
      <Tag at={52.02} x={120} y={1230} text="masuk rutin penjagaan badan" color={C.green} rot={-2} />
      <Footer text="Grace & Glow · Midnight Siren Ice Fragrance Scrub" />
    </Scene>
  );
};

// 10. Price + urgency
const S10 = () => {
  const ring = useDraw(57.56, 1.2);
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  return (
    <Scene from={53.86} to={58.86}>
      <Card y={220} seed={21}>
        <Title size={88}>
          Harga pun
          <br />
          <Hl at={54.64}>tengah murah!</Hl>
        </Title>
      </Card>
      {t < 57.4 ? (
        <Pop at={54.4} x={280} y={760}>
          <PriceTag />
        </Pop>
      ) : (
        <Pop at={57.4} x={380} y={760}>
          <Clock p={ring} />
        </Pop>
      )}
      <Tag at={56.76} x={110} y={1180} text="cari body scrub?" rot={-3} />
      <Tag at={57.56} x={560} y={1120} text="jangan tunggu lama!" color={C.yellow} rot={3} />
      <Footer text="Grace & Glow · Midnight Siren Ice Fragrance Scrub" />
    </Scene>
  );
};

// 11. CTA — yellow bag
const S11 = () => {
  const circle = useDraw(59.52, 0.4);
  return (
    <Scene from={58.86} to={DURATION_S + 1}>
      <Card y={220} seed={23}>
        <Title size={88}>
          Grab dekat
          <br />
          <Hl at={59.52}>beg kuning</Hl> sekarang!
        </Title>
      </Card>
      <Pop at={58.9} x={150} y={760}>
        <Bag />
      </Pop>
      <svg width="420" height="420" style={{position: 'absolute', left: 90, top: 720}}>
        <ellipse
          cx="210"
          cy="210"
          rx="190"
          ry="190"
          fill="none"
          stroke={C.red}
          strokeWidth={9}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - circle}
          strokeLinecap="round"
        />
      </svg>
      <Pop at={59.1} x={560} y={780}>
        <Jar size={380} />
      </Pop>
      <Tag at={59.68} x={110} y={1180} text="tekan beg kuning" color={C.yellow} rot={-3} />
      <Stamp at={60.26} x={470} y={1200} text="SEBELUM HABIS!" />
      <Footer text="Grace & Glow · Midnight Siren Ice Fragrance Scrub" />
    </Scene>
  );
};

export const Main: React.FC = () => (
  <AbsoluteFill>
    <PaperBg />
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
    <Captions />
    <Audio src={staticFile('voice.mp3')} />
  </AbsoluteFill>
);
