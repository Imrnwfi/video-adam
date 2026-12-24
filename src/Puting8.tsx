// Puting8 — 3D (three.js) soft-clay medical explainer about the nipple, continuous camera (no hard cuts),
// pastel gradient backgrounds per topic, big rounded title, colour pills, karaoke caption box.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {camPath, Key, Post} from './s5/world5';
import {A, Anatomy, Arrow3, Baby, BgGrad, Brain, Feather, Hearts, MilkArc, Shower, ShapeGrid, Signal, Snow, ss} from './s8/anat8';
import {Bubble8, Caption8, Check8, Counter8, IcoFeather, IcoHeart, IcoSnow, IconCards8, Pill8, Title8, Word8} from './s8/ui8';
import {Handle3} from './s3/ui3';
import captions from './captions-puting8.json';

export const PUTING8_S = 66.4;
const words = captions as Word8[];

// camera: one continuous move through the whole video
const KEYS: Key[] = [
  [0, [0, 4.2, 9.5], [0, 2.9, 0], 34],
  [2.6, [0, 4.1, 9.8], [0, 2.85, 0], 34],
  [4.3, [0, 3.2, 13], [0, 2.2, 0], 34],
  [7.6, [0, 3.0, 14], [0, 2.0, 0], 34],
  [13.6, [0, 3.0, 13], [0, 2.0, 0], 34],
  [16.4, [0, 3.4, 10.5], [0, 2.6, 0], 34],
  [21.2, [0.2, 3.3, 10.2], [0, 2.6, 0], 34],
  [25.2, [0, 3.1, 12], [0, 2.3, 0], 34],
  [27.6, [1.2, 3.0, 9.5], [1.2, 2.3, 0], 34],
  [32.4, [1.4, 2.9, 8.6], [1.25, 2.1, 0], 34],
  [37.4, [1.8, 3.4, 12], [1.7, 3.0, 0], 34],
  [42.5, [0.9, 4.2, 17], [0.9, 3.9, 0], 34],
  [52.2, [0.8, 4.1, 16.5], [0.8, 3.9, 0], 34],
  [52.5, [0, 1.9, 11], [0, 1.9, 0], 34],
  [57.7, [0, 1.9, 10.4], [0, 1.9, 0], 34],
  [57.9, [0, 3.2, 10.5], [0, 2.5, 0], 34],
  [63.9, [0, 3.3, 10], [0, 2.5, 0], 34],
  [66.4, [0, 4.0, 9.5], [0, 2.9, 0], 34],
];
const path = camPath(KEYS);

// background gradients [t, top, bottom]
const BG: [number, string, string][] = [
  [0, '#E4F7F1', '#7FCFC1'],
  [13.6, '#E4F7F1', '#7FCFC1'],
  [14.2, '#F1EAFD', '#B7A3EA'],
  [21.0, '#F1EAFD', '#B7A3EA'],
  [21.6, '#EEF8FF', '#93CBEE'],
  [25.0, '#EEF8FF', '#93CBEE'],
  [25.6, '#F1EAFD', '#B7A3EA'],
  [27.3, '#F1EAFD', '#B7A3EA'],
  [27.9, '#EAFBF2', '#8EDCB8'],
  [42.2, '#EAFBF2', '#8EDCB8'],
  [42.8, '#6A3AA8', '#241048'],
  [52.0, '#6A3AA8', '#241048'],
  [52.5, '#E4F7F1', '#7FCFC1'],
  [57.6, '#E4F7F1', '#7FCFC1'],
  [58.1, '#FFEFF3', '#F2A2B8'],
  [63.6, '#FFEFF3', '#F2A2B8'],
  [64.2, '#E4F7F1', '#7FCFC1'],
];
const bgAt = (t: number): [string, string] => {
  let i = 0;
  while (i < BG.length - 2 && t > BG[i + 1][0]) i++;
  const [t0, a0, b0] = BG[i],
    [t1, a1, b1] = BG[i + 1];
  const k = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
  return ['#' + new THREE.Color(a0).lerp(new THREE.Color(a1), k).getHexString(), '#' + new THREE.Color(b0).lerp(new THREE.Color(b1), k).getHexString()];
};

const SFX: [string, number, number][] = [
  ['pop', 2.04, 0.5], // pores appear
  ['shower', 5.6, 0.35], // shower spray
  ['click', 11.4, 0.5], // ±9
  ['pop', 31.14, 0.5], // jerawat ✗
  ['sparkle', 48.38, 0.35], // oksitosin
  ['pop', 59.84, 0.45], // tertarik ke dalam
];

const World: React.FC<{t: number}> = ({t}) => {
  const cam = path(t);
  const [top, bot] = bgAt(t);
  // anatomy states
  const slide = -7.5 * (ss(4.2, 4.7, t) - ss(7.3, 7.9, t)); // drops out for the shower
  const contract = ss(23.6, 24.4, t) * (1 - ss(25.3, 26.0, t));
  const inv = ss(59.6, 60.4, t) * (1 - ss(63.6, 64.3, t));
  const blood = ss(61.5, 61.95, t) * (1 - ss(63.6, 64.0, t));
  const showAnat = t < 52.35 || t > 57.75;
  const tip = new THREE.Vector3(0, A + 1.0, 0.2);
  const brainP = new THREE.Vector3(0.1, 6.15, 0);
  const babyP: [number, number, number] = t < 42.5 ? [2.85, 4.5, 0.6] : [2.35, 4.2, 0.6];
  const babyK = ss(37.5, 37.9, t) * (1 - ss(52.0, 52.3, t));
  const brainK = ss(42.6, 43.0, t) * (1 - ss(52.0, 52.3, t));
  return (
    <>
      <BgGrad top={top} bot={bot} />
      <Post cam={cam} env="pastel" t={t} />
      <hemisphereLight args={['#FFFFFF', '#E8D6CF', 0.9]} />
      <directionalLight position={[3, 7, 8]} intensity={1.6} color="#FFF6EE" />
      <directionalLight position={[-6, 3, 4]} intensity={0.5} color="#E6ECFF" />
      {showAnat && (
        <group position={[0, slide, 0]}>
          <Anatomy
            t={t}
            shape={{e: 1 + 0.4 * contract, inv}}
            pores={ss(2.0, 2.6, t)}
            ducts={ss(8.4, 11.6, t) * (1 - ss(13.6, 14.4, t)) + ss(49.6, 50.6, t) * (1 - ss(52.0, 52.3, t))}
            glow={ss(10.9, 11.6, t) * (1 - ss(13.4, 13.9, t)) + ss(50.6, 51.1, t) * (1 - ss(52.0, 52.3, t))}
            rings={ss(18.2, 19.4, t) * (1 - ss(27.3, 27.9, t))}
            bumps={ss(28.4, 29.6, t) * (1 - ss(42.3, 42.6, t))}
            glands={ss(33.3, 34.0, t) * (1 - ss(42.3, 42.6, t))}
            oil={ss(35.3, 36.2, t) * (1 - ss(37.4, 38.0, t))}
            blood={blood}
            milk={ss(50.7, 51.2, t) * (1 - ss(52.0, 52.3, t))}
          />
        </group>
      )}
      {/* shower head */}
      {t > 4.2 && t < 7.9 && (
        <group position={[0, 2.6 + 7 * (1 - ss(4.35, 4.9, t)) + 7 * ss(7.3, 7.8, t), 0]} scale={0.8}>
          <Shower t={t} water={ss(5.6, 5.8, t) * (1 - ss(7.2, 7.4, t))} />
        </group>
      )}
      {/* cold + touch */}
      {t > 21.3 && t < 25.6 && <Snow t={t} k={ss(21.6, 22.2, t) * (1 - ss(25.0, 25.5, t))} />}
      {t > 22.4 && t < 24.0 && <Feather t={t} k={ss(22.5, 22.8, t) * (1 - ss(23.6, 23.9, t))} p={[0.95 - ss(22.6, 23.5, t) * 0.2, 3.2, 0.6]} />}
      {contract > 0.01 && (
        <>
          <Arrow3 p={[-1.4 + 0.25 * Math.sin(t * 8), 2.9, 0.4]} dir={1} k={contract} />
          <Arrow3 p={[1.4 - 0.25 * Math.sin(t * 8), 2.9, 0.4]} dir={-1} k={contract} />
        </>
      )}
      {/* baby: scent → wakes */}
      {babyK > 0 && (
        <group position={babyP} scale={0.62 * babyK}>
          <Baby t={t} awake={ss(40.6, 40.8, t)} mouth={ss(40.7, 41.0, t) * (1 - ss(50.5, 50.8, t))} smile={ss(51.3, 51.4, t)} />
        </group>
      )}
      {t > 37.4 && t < 42.6 &&
        [0.98, 1.22, 1.46].map((r, i) => {
          const k = ss(37.6 + i * 0.2, 38.6 + i * 0.2, t) * (1 - ss(42.0, 42.5, t));
          return (
            <group key={i}>
              {Array.from({length: 7}, (_, j) => {
                const u = ((t * 0.5 + j / 7) % 1) * k;
                return (
                  <mesh key={j} position={[r + u * (babyP[0] - r - 0.4) + Math.sin(u * 9 + i) * 0.15, 2.1 + u * (babyP[1] - 2.6), 0.4]} scale={0.06 * (1 - u * 0.5) * k}>
                    <sphereGeometry args={[1, 10, 8]} />
                    <meshBasicMaterial color="#FFD66B" transparent opacity={0.85 * (1 - u)} toneMapped={false} />
                  </mesh>
                );
              })}
            </group>
          );
        })}
      {/* brain + signal + oxytocin + milk */}
      {brainK > 0 && (
        <group position={brainP} scale={1.05 * brainK}>
          <Brain t={t} glow={ss(48.2, 48.8, t)} happy={ss(46.3, 46.5, t)} />
        </group>
      )}
      {t > 43.2 && t < 52.3 && <Signal from={tip} to={brainP.clone().add(new THREE.Vector3(-0.3, -0.9, 0))} k={ss(44.2, 45.6, t)} dots={ss(43.3, 44.2, t)} />}
      {t > 48.4 && t < 52.2 && <Hearts t={t} t0={48.4} from={brainP.clone().add(new THREE.Vector3(0, -1.0, 0.3))} to={tip.clone().add(new THREE.Vector3(0, 0.3, 0.3))} />}
      {t > 50.7 && t < 52.3 && <MilkArc t={t} from={tip.clone().add(new THREE.Vector3(0, 0.15, 0.2))} to={new THREE.Vector3(babyP[0] - 0.25, babyP[1] - 0.3, 0.9)} k={ss(50.8, 51.1, t)} />}
      {/* grid of normal shapes */}
      {t > 52.3 && t < 57.8 && (
        <group position={[0, 1.9, 0]}>
          <ShapeGrid t={t} at={52.45} />
        </group>
      )}
      {/* ending: inward arrow */}
      {t > 59.6 && t < 61.5 && (
        <group position={[0, 3.55 - 0.15 * Math.sin(t * 6), 0.4]} rotation={[0, 0, -Math.PI / 2]} scale={ss(59.7, 60.0, t) * (1 - ss(61.2, 61.5, t)) * 1.3}>
          <Arrow3 p={[0, 0, 0]} dir={1} k={1} />
        </group>
      )}
    </>
  );
};

export const Puting8Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  return (
    <AbsoluteFill style={{background: '#CDEDE6'}}>
      <ThreeCanvas width={width} height={height} camera={{fov: 34, position: [0, 4.2, 9.5], near: 0.1, far: 200}} gl={{antialias: true, preserveDrawingBuffer: true}}>
        <World t={t} />
      </ThreeCanvas>
      {/* overlays */}
      <Title8 a="Puting payudara" b="cuma 1 lubang?" at={0.0} until={4.3} strikeAt={2.04} y={170} />
      <Pill8 text="macam kepala shower!" at={5.7} until={7.6} y={330} />
      <Counter8 from={1} to={9} at={10.94} dur={0.6} until={13.85} label="saluran susu utama" note="purata, bagi wanita menyusukan anak" y={170} />
      <Title8 a="Kenapa puting boleh" b="mengeras?" at={14.74} until={16.6} y={170} />
      <Pill8 text="otot polos" at={19.78} until={21.3} y={330} bg="#E0244A" fg="#fff" />
      <Pill8 text="sejuk" at={22.0} until={23.6} x={380} y={330} bg="#2F86D8" fg="#fff" />
      <Pill8 text="sentuhan" at={22.62} until={23.6} x={690} y={330} bg="#7A55D0" fg="#fff" />
      <Pill8 text="otot mengecut" at={24.36} until={25.3} y={330} />
      <Pill8 text="tak semestinya terangsang" at={25.64} until={27.6} y={250} size={42} />
      <IconCards8
        at={[25.4, 25.55, 26.68]}
        until={27.6}
        y={330}
        items={[
          {label: 'sejuk', bg: '#2F86D8', icon: <IcoSnow />},
          {label: 'sentuhan', bg: '#7A55D0', icon: <IcoFeather />},
          {label: 'terangsang', bg: '#E0447A', icon: <IcoHeart />},
        ]}
      />
      <Bubble8 text="jerawat?" at={30.76} until={32.4} x={600} y={360} xAt={31.14} />
      <Pill8 text="kelenjar minyak" at={33.32} until={37.4} y={330} />
      <Pill8 text="melindungi kulit" at={35.58} until={37.4} y={440} bg="#F2B33A" fg={'#221B4A'} size={40} />
      <Pill8 text="bau bantu bayi cari puting" at={38.96} until={42.5} y={330} size={42} />
      <Pill8 text="isyarat ke otak" at={44.2} until={46.2} y={250} bg="#FFD84A" fg="#221B4A" />
      <Pill8 text="oksitosin" at={48.38} until={52.3} y={250} bg="#FF6FA5" fg="#fff" />
      <Pill8 text="semua ni normal" at={52.5} until={57.8} y={250} />
      <Check8 at={56.8} x={540} y={420} until={57.8} />
      <Pill8 text="tiba-tiba tertarik ke dalam" at={59.84} until={61.6} y={300} bg="#E0244A" fg="#fff" size={42} />
      <Pill8 text="keluar darah" at={61.68} until={63.9} y={300} bg="#E0244A" fg="#fff" />
      <Pill8 text="jangan abaikan" at={62.42} until={63.9} y={410} size={40} />
      <Pill8 text="Jumpa doktor ya!" at={63.9} y={300} bg="#2EB872" fg="#fff" size={56} />
      <Caption8 words={words} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <AbsoluteFill style={{background: '#fff', opacity: interpolate(t, [0, 0.2], [1, 0], {extrapolateRight: 'clamp'})}} />
      <Audio src={staticFile('puting8/voice.mp3')} />
      {SFX.map(([s, at, v], i) => (
        <Sequence key={i} from={Math.round(at * fps)} durationInFrames={Math.round(2.2 * fps)}>
          <Audio src={staticFile(`puting8/sfx/${s}.mp3`)} volume={(fr) => v * Math.min(1, Math.max(0, (66 - fr) / 10))} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
