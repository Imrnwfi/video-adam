// Style 1 (sinematik) video: fakta tokek. Times are absolute seconds (captions-tokek.json).
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import captions from "./captions-tokek.json";
import {
  Bubble,
  Caption1,
  Handle1,
  Pop,
  Shot,
  W1,
  ramp,
  useSec,
} from "./s1/ui1";
import { CommentCard, GlowArrow } from "./s1/art-kangaroo";
import { Tag } from "./s1/art-kapibara";
import { Hand } from "./s1/art-platipus";
import {
  CallGraph,
  Ceiling,
  Confused,
  FootPad,
  GeckoTop,
  GlassPane,
  Glue,
  HouseWall,
  Heart,
  Journal,
  LooseTail,
  Microscope,
  Mixer,
  NoisyStreet,
  Person,
  PowerBar,
  SetaeField,
  SetaeLens,
  SoundWaves,
  Tokek,
  VdW,
  Warn,
  Wiggle,
  lerp,
} from "./s1/art-tokek";

export const TOKEK_S = 81.24;
const words = captions as W1[];

/** red prohibition ring with slash, drawn over something */
const Slash: React.FC<{ size?: number }> = ({ size = 360 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    style={{ filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.4))" }}
  >
    <circle
      cx="50"
      cy="50"
      r="42"
      fill="none"
      stroke="#E02B2B"
      strokeWidth={9}
    />
    <line x1="22" y1="22" x2="78" y2="78" stroke="#E02B2B" strokeWidth={9} />
  </svg>
);

/** camera shake for loud calls */
const shake = (t: number, hits: number[]) => {
  const k = hits.reduce(
    (m, h) => Math.max(m, t >= h && t < h + 0.4 ? 1 - (t - h) / 0.4 : 0),
    0,
  );
  return k
    ? `translate(${Math.sin(t * 90) * 14 * k}px, ${Math.cos(t * 70) * 10 * k}px)`
    : undefined;
};

/* ---------- shots ---------- */

// 0–2.12 hook
const S1 = () => {
  const t = useSec();
  return (
    <Shot from={0} to={2.12} push={0.12}>
      <HouseWall />
      <div
        style={{
          position: "absolute",
          left: lerp(t, 0, 1.6, -380, 70),
          top: 640,
        }}
      >
        <Tokek w={960} walk={t < 1.6} />
      </div>
      <Bubble at={0.1} x={330} y={430} text="PELIK WEH?!" />
    </Shot>
  );
};

// 2.12–4.02 panjat dinding
const S2 = () => {
  const t = useSec();
  return (
    <Shot from={2.12} to={4.02} push={0.1} rise={-40}>
      <HouseWall />
      <div
        style={{
          position: "absolute",
          left: 390,
          top: lerp(t, 2.12, 4.02, 900, 420),
        }}
      >
        <GeckoTop w={300} walk />
      </div>
      <Pop at={2.84} x={100} y={520}>
        <Tag text="PANJAT DINDING" />
      </Pop>
    </Shot>
  );
};

// 4.02–5.16 melekat di siling
const S3 = () => {
  const t = useSec();
  return (
    <Shot from={4.02} to={5.16} push={0.14} tilt={-3}>
      <Ceiling />
      <div
        style={{
          position: "absolute",
          left: lerp(t, 4.02, 5.16, 250, 330),
          top: 380,
          transform: "rotate(160deg)",
        }}
      >
        <GeckoTop w={280} walk />
      </div>
      <Pop at={4.44} x={560} y={500}>
        <Tag text="DI SILING!" />
      </Pop>
    </Shot>
  );
};

// 5.16–8.74 atas kaca
const S4 = () => {
  const t = useSec();
  return (
    <Shot from={5.16} to={8.74} push={0.08} pan={-30}>
      <GlassPane />
      <div
        style={{
          position: "absolute",
          left: lerp(t, 5.16, 8.74, 160, 520),
          top: lerp(t, 5.16, 8.74, 980, 420),
          transform: "rotate(25deg)",
        }}
      >
        <GeckoTop w={300} walk />
      </div>
      <Pop at={6.82} x={90} y={420}>
        <Tag text="ATAS KACA PUN BOLEH" />
      </Pop>
      <Bubble at={7.88} x={560} y={1020} text="RELAKS JE!" tail="right" />
    </Shot>
  );
};

// 8.74–12.94 apa peliknya? bukan gam
const S5 = () => {
  const t = useSec();
  return (
    <Shot from={8.74} to={12.94} push={0.1}>
      <HouseWall lamp={false} />
      <div
        style={{
          position: "absolute",
          left: lerp(t, 8.74, 11.0, -360, -120),
          top: 760,
        }}
      >
        <Tokek w={1000} walk={t < 11.0} />
      </div>
      <Bubble at={9.0} x={300} y={420} text="APA PELIKNYA?" />
      <Pop at={11.62} x={660} y={420}>
        <div style={{ position: "relative", width: 320, height: 440 }}>
          <div style={{ position: "absolute", left: 30, top: 0 }}>
            <Glue size={260} />
          </div>
          <div style={{ position: "absolute", left: -20, top: 50 }}>
            <Slash size={360} />
          </div>
        </div>
      </Pop>
      <Pop at={11.82} x={110} y={600}>
        <Tag text="BUKAN GAM" />
      </Pop>
    </Shot>
  );
};

// 12.94–17.56 tapak kaki → setae
const S6 = () => {
  const t = useSec();
  return (
    <Shot from={12.94} to={17.56} push={0.14}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 45%, #3A4652 0%, #12161C 80%)",
        }}
      />
      <div style={{ position: "absolute", left: 70, top: 540 }}>
        <FootPad size={540} />
      </div>
      <Pop at={14.12} x={460} y={420}>
        <SetaeLens size={560} reveal={ramp(t, 14.36, 1.2)} />
      </Pop>
      <Pop at={14.36} x={90} y={420}>
        <Tag text="BERJUTA-JUTA" />
      </Pop>
      <Pop at={16.58} x={560} y={1020}>
        <Tag text="SETAE" />
      </Pop>
    </Shot>
  );
};

// 17.56–21.9 terlalu kecil → microscope
const S7 = () => (
  <Shot from={17.56} to={21.9} push={0.1} pan={20}>
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 40% 40%, #2C3C58 0%, #0C1220 80%)",
      }}
    />
    <div style={{ position: "absolute", left: 60, top: 560 }}>
      <Microscope size={420} />
    </div>
    <Pop at={19.78} x={500} y={470}>
      <SetaeLens size={520} />
    </Pop>
    <Pop at={18.48} x={120} y={440}>
      <Tag text="TERLALU KECIL" />
    </Pop>
  </Shot>
);

// 21.9–29.2 van der Waals
const S8 = () => {
  const t = useSec();
  return (
    <Shot from={21.9} to={29.2} push={0.08}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 40%, #233A5E 0%, #0A1222 85%)",
        }}
      />
      <div style={{ position: "absolute", left: 90, top: 560 }}>
        <VdW size={900} touch={ramp(t, 22.4, 1)} pull={ramp(t, 25.08, 0.6)} />
      </div>
      <Pop at={22.72} x={100} y={330}>
        <Tag text="BERSENTUH" />
      </Pop>
      <Pop at={26.8} x={580} y={330}>
        <Tag text="SANGAT LEMAH" />
      </Pop>
      <Pop at={27.94} x={210} y={440}>
        <Tag text="DAYA VAN DER WAALS" />
      </Pop>
    </Shot>
  );
};

// 29.2–35.64 berjuta-juta serentak → cukup kuat
const S9 = () => {
  const t = useSec();
  const p = ramp(t, 30.0, 3.4);
  return (
    <Shot from={29.2} to={35.64} push={0.08}>
      <Ceiling />
      <AbsoluteFill style={{ background: "rgba(0,0,0,0.35)" }} />
      <div style={{ position: "absolute", left: 50, top: 470 }}>
        <SetaeField p={p} size={480} />
      </div>
      <div style={{ position: "absolute", left: 870, top: 470 }}>
        <PowerBar p={p} label="DAYA" />
      </div>
      <Pop at={30.42} x={60} y={1000}>
        <Tag text="BEKERJA SERENTAK" />
      </Pop>
      <Pop at={33.74} x={580} y={480}>
        <div style={{ transform: "rotate(180deg)" }}>
          <GeckoTop w={200} glowFeet={1} />
        </div>
      </Pop>
      <Bubble at={33.74} x={440} y={330} text="CUKUP KUAT!" tail="right" />
    </Shot>
  );
};

// 35.64–41.42 bunyi kuat "TOKEK! TOKEK!"
const S10 = () => {
  const t = useSec();
  return (
    <Shot from={35.64} to={41.42} push={0.12}>
      <AbsoluteFill style={{ transform: shake(t, [40.06, 40.84]) }}>
        <HouseWall />
        <div
          style={{
            position: "absolute",
            left: lerp(t, 35.64, 37.4, -440, -200),
            top: 720,
          }}
        >
          <Tokek w={1000} walk={t < 37.4} call={t >= 37.62} />
        </div>
        {t >= 37.62 && (
          <div style={{ position: "absolute", left: 760, top: 720 }}>
            <SoundWaves size={320} strong={t >= 39.74} />
          </div>
        )}
        <Pop at={38.86} x={110} y={420}>
          <Tag text="MACAM ORANG MENJERIT" />
        </Pop>
        <Bubble at={40.06} x={420} y={560} text="TOKEK!" tail="right" />
        <Bubble at={40.84} x={160} y={1130} text="TOKEK!" />
      </AbsoluteFill>
    </Shot>
  );
};

// 41.42–47.22 komunikasi, pasangan, amaran
const S11 = () => {
  const t = useSec();
  const mv = t < 43.6;
  return (
    <Shot from={41.42} to={47.22} push={0.06}>
      <HouseWall />
      <div
        style={{
          position: "absolute",
          left: lerp(t, 41.42, 43.6, -460, -260),
          top: 860,
        }}
      >
        <Tokek w={760} walk={mv} call={!mv && t < 45.0} />
      </div>
      <div
        style={{
          position: "absolute",
          left: lerp(t, 41.42, 43.6, 780, 580),
          top: 860,
        }}
      >
        <Tokek w={760} flip walk={mv} call={t >= 45.4} />
      </div>
      <Pop at={42.84} x={200} y={420}>
        <Tag text="BERKOMUNIKASI" />
      </Pop>
      <Pop at={44.34} x={180} y={560}>
        <Heart size={190} />
      </Pop>
      <Pop at={44.34} x={110} y={760}>
        <Tag text="CARI PASANGAN" />
      </Pop>
      <Pop at={45.56} x={700} y={540}>
        <Warn size={200} />
      </Pop>
      <Pop at={45.56} x={680} y={760}>
        <Tag text="AMARAN" />
      </Pop>
    </Shot>
  );
};

// 47.22–54.26 kajian 2017: corak panggilan berubah
const S12 = () => {
  const t = useSec();
  return (
    <Shot from={47.22} to={54.26} push={0.08}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 40%, #3A3326 0%, #120F0A 85%)",
        }}
      />
      <Pop at={47.4} x={250} y={400}>
        <Journal w={580} />
      </Pop>
      <Pop at={52.9} x={230} y={880}>
        <CallGraph noisy={ramp(t, 53.36, 0.8)} w={620} />
      </Pop>
      <Pop at={53.36} x={250} y={1150}>
        <Tag text="CORAK PANGGILAN BERUBAH" />
      </Pop>
    </Shot>
  );
};

// 54.26–62.0 persekitaran bising → bunyi lebih kerap
const S13 = () => {
  const t = useSec();
  return (
    <Shot from={54.26} to={62.0} push={0.08} pan={-20}>
      <NoisyStreet />
      <div
        style={{
          position: "absolute",
          left: lerp(t, 54.26, 56.2, -420, -180),
          top: 820,
        }}
      >
        <Tokek w={820} walk={t < 56.2} call={t >= 56.4} />
      </div>
      <div style={{ position: "absolute", left: 600, top: 820 }}>
        <SoundWaves size={300} strong={t >= 59.04} />
      </div>
      <Pop at={55.96} x={600} y={420}>
        <Tag text="BISING!" />
      </Pop>
      <Pop at={59.04} x={120} y={520}>
        <Tag text="LEBIH KERAP" />
      </Pop>
      <Pop at={61.22} x={380} y={640}>
        <Tag text="MUDAH DIDENGAR" />
      </Pop>
    </Shot>
  );
};

// 62.0–66.38 pandai atur suara
const S14 = () => {
  const t = useSec();
  return (
    <Shot from={62.0} to={66.38} push={0.1}>
      <HouseWall />
      <div
        style={{
          position: "absolute",
          left: lerp(t, 62.6, 64.2, -200, -120),
          top: 900,
        }}
      >
        <Tokek
          w={880}
          call={t < 62.6 || t >= 64.4}
          walk={t >= 62.6 && t < 64.2}
        />
      </div>
      <Bubble at={62.0} x={200} y={420} text="HAH!" />
      <Pop at={64.42} x={460} y={560}>
        <Mixer size={500} />
      </Pop>
      <Pop at={64.66} x={460} y={460}>
        <Tag text="ATUR SUARA" />
      </Pop>
    </Shot>
  );
};

// 66.38–69.0 cuba tangkap → hati-hati
const S15 = () => {
  const t = useSec();
  return (
    <Shot from={66.38} to={69.0} push={0.14}>
      <HouseWall />
      <div
        style={{
          position: "absolute",
          left: lerp(t, 66.38, 67.4, -60, 120),
          top: 760,
        }}
      >
        <Tokek w={900} walk={t < 67.4} />
      </div>
      <div
        style={{
          position: "absolute",
          left: lerp(t, 66.6, 68.0, -420, -80),
          top: 640,
        }}
      >
        <Hand size={420} />
      </div>
      <Bubble at={68.08} x={480} y={440} text="HATI-HATI!" tail="right" />
    </Shot>
  );
};

// 69.0–75.8 ekor putus, masih bergerak, keliru pemangsa
const S16 = () => {
  const t = useSec();
  const cut = t >= 70.12;
  const w = 760;
  return (
    <Shot from={69.0} to={75.8} push={0.06}>
      <HouseWall />
      <div
        style={{
          position: "absolute",
          left: cut ? lerp(t, 70.3, 71.6, 120, 900) : 120,
          top: 900,
        }}
      >
        <Tokek w={w} noTail={cut} run={cut} />
      </div>
      {cut && (
        <div
          style={{
            position: "absolute",
            left: 120,
            top: 900 + lerp(t, 70.12, 70.5, 0, 30),
          }}
        >
          <LooseTail w={w} />
        </div>
      )}
      {cut && (
        <div style={{ position: "absolute", left: 140, top: 820 }}>
          <Wiggle size={120} />
        </div>
      )}
      <Pop at={70.12} x={110} y={440}>
        <Tag text="EKOR PUTUS" />
      </Pop>
      <Pop at={71.38} x={600} y={480}>
        <Confused size={180} />
      </Pop>
      <Pop at={72.02} x={560} y={700}>
        <Tag text="PEMANGSA KELIRU" />
      </Pop>
      <Pop at={73.9} x={110} y={1150}>
        <Tag text="MASIH BERGERAK!" />
      </Pop>
    </Shot>
  );
};

// 75.8–78.6 sebesar ni dekat siling rumah
const S17 = () => {
  const t = useSec();
  return (
    <Shot from={75.8} to={78.6} push={0.1} rise={20}>
      <HouseWall />
      <div
        style={{
          position: "absolute",
          left: lerp(t, 75.8, 78.6, -160, 120),
          top: 360,
          transform: "rotate(-8deg)",
        }}
      >
        <Tokek w={940} shadow={false} walk />
      </div>
      <div style={{ position: "absolute", left: 640, top: 820 }}>
        <Person h={520} />
      </div>
      <Pop at={76.96} x={110} y={860}>
        <Tag text="SEBESAR NI!" />
      </Pop>
    </Shot>
  );
};

// 78.6–end soalan
const S18 = () => (
  <Shot from={78.6} to={TOKEK_S + 1} push={0.05}>
    <HouseWall />
    <AbsoluteFill style={{ background: "rgba(10,8,20,0.5)" }} />
    <Pop at={78.82} x={160} y={540}>
      <CommentCard name="@kawan_1" text="Berani! Tangkap terus" />
    </Pop>
    <Pop at={80.42} x={160} y={720}>
      <CommentCard name="@kawan_2" text="Pindah rumah la weh" />
    </Pop>
    <Pop at={80.6} x={420} y={930}>
      <GlowArrow dir="down" size={240} />
    </Pop>
  </Shot>
);

export const TokekVideo: React.FC<{
  watermark?: string;
  watermarkOpacity?: number;
}> = ({ watermark, watermarkOpacity }) => (
  <AbsoluteFill style={{ background: "#000" }}>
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
    <S14 />
    <S15 />
    <S16 />
    <S17 />
    <S18 />
    {watermark && <Handle1 text={watermark} opacity={watermarkOpacity} />}
    <Caption1 words={words} />
    <Audio src={staticFile("tokek/voice.mp3")} />
  </AbsoluteFill>
);
