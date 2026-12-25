// Puting8 — 3D (three.js) soft-clay medical explainer about the nipple, continuous camera (no hard cuts),
// pastel gradient backgrounds per topic, big rounded title, colour pills, karaoke caption box.
import React from "react";
import { ThreeCanvas } from "@remotion/three";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import * as THREE from "three";
import { camPath, Key, Post } from "./s5/world5";
import {
  A,
  Anatomy,
  Arrow3,
  Baby,
  BgGrad,
  Brain,
  Burst,
  Feather,
  Hearts,
  MilkArc,
  nz,
  Shower,
  ShapeGrid,
  Signal,
  Snow,
  ss,
} from "./s8/anat8";
import {
  Bubble8,
  Caption8,
  Check8,
  Counter8,
  IcoFeather,
  IcoHeart,
  IcoSnow,
  IconCards8,
  Pill8,
  TimeCtx,
  Title8,
  Word8,
} from "./s8/ui8";
import warp from "./s8/warp8.json";
import { Handle3 } from "./s3/ui3";
import captions from "./captions-puting8.json";

// VO is sped up 1.15x with pauses tightened; everything below is written in the ORIGINAL VO time ("story time")
// and mapped through the piecewise-linear warp (old→new breakpoints).
const BP = warp as [number, number][];
const SLOPE = 1 / 1.15;
export const fwd = (o: number) => {
  if (o <= 0) return o;
  for (let i = 0; i < BP.length - 1; i++)
    if (o <= BP[i + 1][0])
      return (
        BP[i][1] +
        ((BP[i + 1][1] - BP[i][1]) * (o - BP[i][0])) / (BP[i + 1][0] - BP[i][0])
      );
  const l = BP[BP.length - 1];
  return l[1] + (o - l[0]) * SLOPE;
};
export const inv = (n: number) => {
  if (n <= 0) return n;
  for (let i = 0; i < BP.length - 1; i++)
    if (n <= BP[i + 1][1])
      return (
        BP[i][0] +
        ((BP[i + 1][0] - BP[i][0]) * (n - BP[i][1])) / (BP[i + 1][1] - BP[i][1])
      );
  const l = BP[BP.length - 1];
  return l[0] + (n - l[1]) / SLOPE;
};
const END_OLD = 67.6; // story time incl. a short hold on the doctor-brain ending
export const PUTING8_S = Math.ceil(fwd(END_OLD) * 30) / 30;
const words = captions as Word8[];

// camera: one continuous move through the whole video
const KEYS: Key[] = [
  [0, [0, 4.2, 9.5], [0, 2.9, 0], 34],
  [2.6, [0, 4.1, 9.8], [0, 2.85, 0], 34],
  [4.3, [0, 3.2, 13], [0, 2.2, 0], 34],
  [7.6, [0, 3.0, 13.5], [0, 2.0, 0], 34],
  [13.4, [0, 2.9, 12.6], [0, 1.95, 0], 34],
  [16.4, [0, 3.4, 10.5], [0, 2.6, 0], 34],
  [21.2, [0.25, 3.3, 10.2], [0, 2.6, 0], 34],
  [25.2, [0, 3.1, 12], [0, 2.3, 0], 34],
  [27.9, [1.2, 3.0, 9.5], [1.2, 2.3, 0], 34],
  [32.4, [1.4, 2.9, 8.6], [1.25, 2.1, 0], 34],
  [37.4, [1.8, 3.4, 12], [1.7, 3.0, 0], 34],
  [42.4, [0.9, 4.2, 17], [0.9, 3.9, 0], 34],
  [51.75, [0.8, 4.1, 16.5], [0.8, 3.9, 0], 34],
  [52.4, [0, 1.9, 11], [0, 1.9, 0], 34],
  [57.35, [0, 1.9, 10.4], [0, 1.9, 0], 34],
  [57.95, [0, 3.2, 10.5], [0, 2.5, 0], 34],
  [63.55, [0, 3.3, 10], [0, 2.5, 0], 34],
  [64.5, [0, 4.0, 12.6], [0, 3.6, 0], 34],
  [END_OLD, [0, 3.9, 11.6], [0, 3.55, 0], 34],
];
const path = camPath(KEYS);

// background topics: [story time the circle-wipe starts, top, bottom]
const MINT: [string, string] = ["#E4F7F1", "#7FCFC1"],
  LILAC: [string, string] = ["#F1EAFD", "#B7A3EA"],
  ICE: [string, string] = ["#EEF8FF", "#93CBEE"],
  GREEN: [string, string] = ["#EAFBF2", "#8EDCB8"],
  PURPLE: [string, string] = ["#6A3AA8", "#241048"],
  PINK: [string, string] = ["#FFEFF3", "#F2A2B8"];
const BG: [number, [string, string]][] = [
  [-1, MINT],
  [13.45, LILAC],
  [21.1, ICE],
  [25.0, LILAC],
  [27.7, GREEN],
  [42.12, PURPLE],
  [51.8, MINT],
  [57.4, PINK],
  [63.55, MINT],
];
const WIPE = 0.42;
const bgAt = (t: number) => {
  let i = 0;
  while (i < BG.length - 1 && t >= BG[i + 1][0]) i++;
  const [t0, c] = BG[i];
  const k = Math.min(1, (t - t0) / WIPE);
  const kk = 1 - Math.pow(1 - Math.max(0, k), 3);
  return k >= 1 || i === 0
    ? { from: c, to: c, k: 0 }
    : { from: BG[i - 1][1], to: c, k: kk };
};
// small camera "punch" (fov dip) on key beats
const PUNCH = [
  2.04, 10.94, 14.74, 24.36, 31.14, 40.72, 48.38, 56.44, 59.84, 63.9,
];
const punch = (t: number) =>
  PUNCH.reduce((a, p) => {
    const x = t - p;
    return a + (x < 0 ? 0 : x < 0.12 ? x / 0.12 : Math.exp(-(x - 0.12) * 5));
  }, 0);
// anatomy squash-and-stretch on topic changes
const BOING = [8.4, 14.0, 21.4, 27.8, 37.5, 58.0, 63.7];
const boing = (t: number) =>
  BOING.reduce((a, p) => {
    const x = t - p;
    return x < 0 || x > 1 ? a : a + Math.sin(x * 16) * Math.exp(-x * 5) * 0.07;
  }, 0);
// confetti bursts [story time, position]
const BURSTS: [number, [number, number, number]][] = [
  [2.04, [0, 3.25, 0.6]],
  [10.94, [0, 3.3, 0.8]],
  [14.74, [0, 3.4, 0.8]],
  [31.14, [1.3, 2.6, 0.8]],
  [33.32, [1.2, 1.9, 0.8]],
  [40.72, [2.85, 4.5, 1.0]],
  [48.38, [0.1, 6.15, 0.6]],
  [56.44, [0, 1.9, 1.0]],
  [63.9, [0, 5.0, 1.0]],
];

const SFX: [string, number, number][] = [
  ["pop", 2.04, 0.5], // pores appear
  ["shower", 5.6, 0.35], // shower spray
  ["click", 11.4, 0.5], // ±9
  ["pop", 31.14, 0.5], // jerawat ✗
  ["sparkle", 48.38, 0.35], // oksitosin
  ["pop", 59.84, 0.45], // tertarik ke dalam
];

const World: React.FC<{ t: number }> = ({ t }) => {
  const c0 = path(t);
  const cam = { ...c0, fov: c0.fov - 2.6 * punch(t) };
  const bg = bgAt(t);
  // anatomy states
  const slide = -7.5 * (ss(4.2, 4.7, t) - ss(7.3, 7.9, t)); // drops out for the shower
  const contract = ss(23.6, 24.4, t) * (1 - ss(25.3, 26.0, t));
  const inv = ss(59.6, 60.4, t) * (1 - ss(63.5, 64.2, t));
  const blood = ss(61.5, 61.95, t) * (1 - ss(63.5, 63.9, t));
  const anatK = 1 - ss(51.85, 52.3, t) + ss(57.42, 57.95, t);
  const tip = new THREE.Vector3(0, A + 1.0, 0.2);
  const brainP = new THREE.Vector3(0.1, 6.15, 0);
  const babyP: [number, number, number] =
    t < 42.5 ? [2.85, 4.5, 0.6] : [2.35, 4.2, 0.6];
  const babyK = ss(37.5, 37.9, t);
  const fly = ss(51.7, 52.2, t); // brain + baby fly off before the grid
  const brainK = ss(42.6, 43.0, t);
  const docK = ss(63.9, 64.3, t);
  const docPop =
    1 + 0.25 * Math.sin(Math.min(1, Math.max(0, (t - 63.9) / 0.5)) * Math.PI);
  return (
    <>
      <BgGrad from={bg.from} to={bg.to} k={bg.k} />
      <Post cam={cam} env="pastel" t={t} />
      <hemisphereLight args={["#FFFFFF", "#E8D6CF", 0.9]} />
      <directionalLight position={[3, 7, 8]} intensity={1.6} color="#FFF6EE" />
      <directionalLight position={[-6, 3, 4]} intensity={0.5} color="#E6ECFF" />
      {anatK > 0.002 && (
        <group
          position={[0, slide + (1 - Math.min(1, anatK)) * -1.2, 0]}
          rotation={[
            0,
            Math.sin(t * 0.7) * 0.05 + (1 - Math.min(1, anatK)) * 1.4,
            0,
          ]}
          scale={[
            nz(Math.min(1, anatK) * (1 - boing(t) * 0.5)),
            nz(Math.min(1, anatK) * (1 + boing(t))),
            nz(Math.min(1, anatK)),
          ]}
        >
          <Anatomy
            t={t}
            shape={{ e: 1 + 0.4 * contract, inv }}
            pores={ss(2.0, 2.6, t)}
            ducts={
              ss(8.2, 11.4, t) * (1 - ss(13.4, 14.2, t)) +
              ss(49.4, 50.6, t) * (1 - ss(51.8, 52.2, t))
            }
            glow={
              ss(10.9, 11.6, t) * (1 - ss(13.2, 13.7, t)) +
              ss(50.6, 51.1, t) * (1 - ss(51.8, 52.2, t))
            }
            rings={ss(17.6, 18.8, t) * (1 - ss(27.3, 27.9, t))}
            bumps={ss(28.2, 29.4, t) * (1 - ss(42.0, 42.4, t))}
            glands={ss(33.2, 33.9, t) * (1 - ss(42.0, 42.4, t))}
            oil={ss(35.3, 36.2, t) * (1 - ss(37.2, 37.8, t))}
            blood={blood}
            milk={ss(50.7, 51.2, t) * (1 - ss(51.8, 52.1, t))}
          />
        </group>
      )}
      {BURSTS.map(([at, p], i) => (
        <Burst key={i} t={t} at={at} p={p} />
      ))}
      {/* shower head: swings in, wiggles while spraying */}
      {t > 4.2 && t < 7.9 && (
        <group
          position={[
            0,
            2.6 + 7 * (1 - ss(4.3, 4.75, t)) + 7 * ss(7.3, 7.8, t),
            0,
          ]}
          rotation={[
            0,
            0,
            Math.sin(t * 9) * 0.05 * ss(5.6, 5.8, t) +
              (1 - ss(4.3, 4.9, t)) * 0.6,
          ]}
          scale={0.8}
        >
          <Shower t={t} water={ss(5.6, 5.8, t) * (1 - ss(7.2, 7.4, t))} />
        </group>
      )}
      {/* cold + touch */}
      {t > 21.2 && t < 25.6 && (
        <Snow t={t} k={ss(21.4, 22.0, t) * (1 - ss(25.0, 25.5, t))} />
      )}
      {t > 22.4 && t < 24.0 && (
        <Feather
          t={t}
          k={ss(22.45, 22.75, t) * (1 - ss(23.6, 23.9, t))}
          p={[0.95 - ss(22.6, 23.5, t) * 0.2, 3.2 + Math.sin(t * 6) * 0.1, 0.6]}
        />
      )}
      {contract > 0.01 && (
        <>
          <Arrow3
            p={[-1.4 + 0.25 * Math.sin(t * 8), 2.9, 0.4]}
            dir={1}
            k={contract}
          />
          <Arrow3
            p={[1.4 - 0.25 * Math.sin(t * 8), 2.9, 0.4]}
            dir={-1}
            k={contract}
          />
        </>
      )}
      {/* baby: scent → wakes; flies off with the brain */}
      {babyK > 0 && fly < 1 && (
        <group
          position={[
            babyP[0] + fly * 3,
            babyP[1] + fly * 2 + Math.sin(t * 2.2) * 0.06,
            babyP[2],
          ]}
          rotation={[0, 0, fly * -2.5]}
          scale={nz(
            0.62 *
              babyK *
              (1 +
                0.15 *
                  Math.sin(
                    Math.min(1, Math.max(0, (t - 40.7) / 0.4)) * Math.PI,
                  )),
          )}
        >
          <Baby
            t={t}
            awake={ss(40.6, 40.8, t)}
            mouth={ss(40.7, 41.0, t) * (1 - ss(50.5, 50.8, t))}
            smile={ss(51.3, 51.4, t)}
          />
        </group>
      )}
      {t > 37.4 &&
        t < 42.6 &&
        [0.98, 1.22, 1.46].map((r, i) => {
          const k =
            ss(37.6 + i * 0.2, 38.6 + i * 0.2, t) * (1 - ss(42.0, 42.5, t));
          if (k <= 0.001) return null;
          return (
            <group key={i}>
              {Array.from({ length: 7 }, (_, j) => {
                const u = ((t * 0.5 + j / 7) % 1) * k;
                return (
                  <mesh
                    key={j}
                    position={[
                      r + u * (babyP[0] - r - 0.4) + Math.sin(u * 9 + i) * 0.15,
                      2.1 + u * (babyP[1] - 2.6),
                      0.4,
                    ]}
                    scale={nz(0.06 * (1 - u * 0.5) * k)}
                  >
                    <sphereGeometry args={[1, 10, 8]} />
                    <meshBasicMaterial
                      color="#FFD66B"
                      transparent
                      opacity={0.85 * (1 - u)}
                      toneMapped={false}
                    />
                  </mesh>
                );
              })}
            </group>
          );
        })}
      {/* brain + signal + oxytocin + milk */}
      {brainK > 0 && fly < 1 && (
        <group
          position={[brainP.x - fly * 3, brainP.y + fly * 3, brainP.z]}
          rotation={[0, 0, fly * 2]}
          scale={nz(
            1.05 *
              brainK *
              (1 +
                0.12 *
                  Math.sin(
                    Math.min(1, Math.max(0, (t - 48.38) / 0.5)) * Math.PI,
                  )),
          )}
        >
          <Brain t={t} glow={ss(48.2, 48.8, t)} happy={ss(46.3, 46.5, t)} />
        </group>
      )}
      {t > 43.2 && t < 51.9 && (
        <Signal
          from={tip}
          to={brainP.clone().add(new THREE.Vector3(-0.3, -0.9, 0))}
          k={ss(44.2, 45.6, t)}
          dots={ss(43.3, 44.2, t) * (1 - ss(51.6, 51.9, t))}
        />
      )}
      {t > 48.4 && t < 51.9 && (
        <Hearts
          t={t}
          t0={48.4}
          from={brainP.clone().add(new THREE.Vector3(0, -1.0, 0.3))}
          to={tip.clone().add(new THREE.Vector3(0, 0.3, 0.3))}
        />
      )}
      {t > 50.7 && t < 51.9 && (
        <MilkArc
          t={t}
          from={tip.clone().add(new THREE.Vector3(0, 0.15, 0.2))}
          to={new THREE.Vector3(babyP[0] - 0.25, babyP[1] - 0.3, 0.9)}
          k={ss(50.8, 51.1, t) * (1 - ss(51.6, 51.9, t))}
        />
      )}
      {/* grid of normal shapes */}
      {t > 52.0 && t < 57.9 && (
        <group
          position={[0, 1.9, 0]}
          scale={nz(1 - ss(57.35, 57.8, t))}
          rotation={[0, ss(57.35, 57.8, t) * -1.2, 0]}
        >
          <ShapeGrid t={t} at={52.1} />
        </group>
      )}
      {/* inversion: arrow pushing in */}
      {t > 59.65 && t < 61.5 && (
        <group
          position={[0, 3.55 - 0.15 * Math.sin(t * 6), 0.4]}
          rotation={[0, 0, -Math.PI / 2]}
          scale={nz(ss(59.7, 60.0, t) * (1 - ss(61.2, 61.5, t)) * 1.3)}
        >
          <Arrow3 p={[0, 0, 0]} dir={1} k={1} />
        </group>
      )}
      {/* ending: brain with doctor head-mirror + stethoscope */}
      {docK > 0 && (
        <group
          position={[0, 5.0 + Math.sin(t * 2) * 0.05, 0.6]}
          rotation={[0, Math.sin(t * 1.3) * 0.15, Math.sin(t * 2.6) * 0.05]}
          scale={nz(0.95 * docK * docPop)}
        >
          <Brain t={t} glow={0.25} happy={1} doctor={ss(64.1, 64.5, t)} />
        </group>
      )}
    </>
  );
};

export const Puting8Video: React.FC<{
  watermark?: string;
  watermarkOpacity?: number;
}> = ({ watermark, watermarkOpacity }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const tn = f / fps; // real (sped-up) time
  const t = inv(tn); // story time
  return (
    <TimeCtx.Provider value={t}>
      <AbsoluteFill style={{ background: "#CDEDE6" }}>
        <ThreeCanvas
          width={width}
          height={height}
          camera={{ fov: 34, position: [0, 4.2, 9.5], near: 0.1, far: 200 }}
          gl={{ antialias: true, preserveDrawingBuffer: true }}
        >
          <World t={t} />
        </ThreeCanvas>
        {/* overlays */}
        <Title8
          a="Puting payudara"
          b="cuma 1 lubang?"
          at={0.0}
          until={4.3}
          strikeAt={2.04}
          y={170}
        />
        <Pill8 text="macam kepala shower!" at={5.7} until={7.6} y={330} />
        <Counter8
          from={1}
          to={9}
          at={10.94}
          dur={0.6}
          until={13.85}
          label="saluran susu utama"
          note="purata, bagi wanita menyusukan anak"
          y={170}
        />
        <Title8
          a="Kenapa puting boleh"
          b="mengeras?"
          at={14.74}
          until={16.6}
          y={170}
        />
        <Pill8
          text="otot polos"
          at={19.78}
          until={21.3}
          y={330}
          bg="#E0244A"
          fg="#fff"
        />
        <Pill8
          text="sejuk"
          at={22.0}
          until={23.6}
          x={380}
          y={330}
          bg="#2F86D8"
          fg="#fff"
        />
        <Pill8
          text="sentuhan"
          at={22.62}
          until={23.6}
          x={690}
          y={330}
          bg="#7A55D0"
          fg="#fff"
        />
        <Pill8 text="otot mengecut" at={24.36} until={25.3} y={330} />
        <Pill8
          text="tak semestinya terangsang"
          at={25.64}
          until={27.6}
          y={250}
          size={42}
        />
        <IconCards8
          at={[25.4, 25.55, 26.68]}
          until={27.6}
          y={330}
          items={[
            { label: "sejuk", bg: "#2F86D8", icon: <IcoSnow /> },
            { label: "sentuhan", bg: "#7A55D0", icon: <IcoFeather /> },
            { label: "terangsang", bg: "#E0447A", icon: <IcoHeart /> },
          ]}
        />
        <Bubble8
          text="jerawat?"
          at={30.76}
          until={32.4}
          x={600}
          y={360}
          xAt={31.14}
        />
        <Pill8
          text="Kelenjar Montgomery"
          at={33.32}
          until={37.3}
          y={330}
          size={54}
        />
        <Pill8
          text="hasilkan minyak pelindung"
          at={34.8}
          until={37.3}
          y={440}
          bg="#F2B33A"
          fg={"#221B4A"}
          size={40}
        />
        <Pill8
          text="bau bantu bayi cari puting"
          at={38.96}
          until={42.5}
          y={330}
          size={42}
        />
        <Pill8
          text="isyarat ke otak"
          at={44.2}
          until={46.2}
          y={250}
          bg="#FFD84A"
          fg="#221B4A"
        />
        <Pill8
          text="oksitosin"
          at={48.38}
          until={52.3}
          y={250}
          bg="#FF6FA5"
          fg="#fff"
        />
        <Pill8 text="bentuk & saiz berbeza" at={52.4} until={56.3} y={250} />
        <Pill8
          text="semua ni normal"
          at={56.44}
          until={57.45}
          y={250}
          bg="#2EB872"
          fg="#fff"
        />
        {[
          [101, 513],
          [979, 513],
          [101, 1054],
          [979, 1054],
        ].map(([x, y], i) => (
          <Check8 key={i} at={56.44 + i * 0.06} x={x} y={y} until={57.45} />
        ))}
        <Pill8
          text="tiba-tiba tertarik ke dalam"
          at={59.84}
          until={61.6}
          y={300}
          bg="#E0244A"
          fg="#fff"
          size={42}
        />
        <Pill8
          text="keluar darah"
          at={61.68}
          until={63.9}
          y={300}
          bg="#E0244A"
          fg="#fff"
        />
        <Pill8
          text="jangan abaikan"
          at={62.42}
          until={63.9}
          y={410}
          size={40}
        />
        <Pill8
          text="Jumpa doktor ya!"
          at={63.9}
          y={230}
          bg="#2EB872"
          fg="#fff"
          size={56}
        />
        <Caption8 words={words} />
        {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
        <AbsoluteFill
          style={{
            background: "#fff",
            opacity: interpolate(tn, [0, 0.2], [1, 0], {
              extrapolateRight: "clamp",
            }),
          }}
        />
        <Audio src={staticFile("puting8/voice_fast.mp3")} />
        {SFX.map(([s, at, v], i) => (
          <Sequence
            key={i}
            from={Math.round(fwd(at) * fps)}
            durationInFrames={Math.round(2.2 * fps)}
          >
            <Audio
              src={staticFile(`puting8/sfx/${s}.mp3`)}
              volume={(fr) => v * Math.min(1, Math.max(0, (66 - fr) / 10))}
            />
          </Sequence>
        ))}
      </AbsoluteFill>
    </TimeCtx.Provider>
  );
};
