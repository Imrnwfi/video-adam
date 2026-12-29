// Xray15 — Style 12 X-ray Anatomy Explainer: "Kentut yang kau tahan, pergi mana?"
// 3D translucent X-ray body (own model, three.js), continuous camera paths, dual-language callouts (Melayu + Latin italic),
// lower-third subtitles with peach keywords. Narration only.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {staticFile} from 'remotion';
import {camPath, Cam, H, Key, makeCam, Post, W} from './s5/world5';
import {rectPt, XrayEnv, Backdrop, Breath, BREATH, BREATH_X, C, COLON, CYL_X, Cyl, Flow, Lift, LIFT_X, Micro, MICRO_X, Mol, MOL_X, Orbit, PTS, Rect, RECT_X, ss, V, VESSEL, XBody, ESO} from './x15/xray3d';
import {Handle3} from './s3/ui3';
import caps from './captions-xray15.json';

export const XRAY15_S = 108.6;
type CW = {text: string; start: number; end: number; line: number; phrase: number; key: boolean};
const WD = caps as CW[];
const ls = (l: number) => WD.find((w) => w.line === l)!.start;
const wt = (l: number, word: string) => {
  const m = WD.filter((w) => w.line === l && w.text.toLowerCase().replace(/[^a-z0-9.]/g, '').startsWith(word.toLowerCase()));
  return (m[0] ?? WD.find((w) => w.line === l)!).start;
};
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/* ---------------- shots (continuous camera paths; station changes = soft flash cut) ---------------- */
type Shot = {t0: number; keys: Key[]};
const LX = LIFT_X,
  MX = MICRO_X,
  CX = CYL_X,
  RX = RECT_X,
  OX = MOL_X,
  BX = BREATH_X;
const T = {
  hook: 0,
  lift: ls(3),
  journey: ls(6) + 0.6,
  micro: ls(9),
  cyl: ls(11),
  rect: ls(14),
  macro: ls(18),
  absorb: ls(20),
  breath: ls(25),
  exit: ls(26),
  loose: ls(30),
  mol: ls(32),
  split: ls(35),
  lift2: ls(36),
  body: ls(38),
  red: ls(43),
  lift3: ls(45),
};
const SHOTS: Shot[] = [
  {t0: T.hook, keys: [[0, [1.2, 9.2, 9.5], [0, 9.4, 0.4], 34], [2.4, [0.8, 11.3, 9.8], [-0.3, 11.4, 0.3], 34], [4.6, [0.5, 13.4, 10], [-0.4, 13.3, 0.2], 34], [6.74, [1.4, 15.4, 11], [0, 15.4, 1.6], 36]]},
  {t0: T.lift, keys: [[T.lift, [LX + 1.5, 11, 34], [LX, 9.5, 0], 38], [ls(5), [LX - 0.5, 10.5, 28], [LX, 9.2, 0], 38], [T.journey, [LX, 9.6, 8], [LX, 9.4, 0.4], 40]]},
  {t0: T.journey, keys: [[T.journey, [1.6, 15.2, 8], [0.05, 14.9, 0.1], 34], [ls(8), [1.6, 13.4, 8], [0.1, 13.4, 0], 34], [T.micro, [1.8, 11.8, 8], [0.4, 11.5, 0.1], 34]]},
  {t0: T.micro, keys: [[T.micro, [MX + 1, 8, 14], [MX, 0.8, 0], 40], [T.micro + 0.6, [MX + 0.6, 5.5, 10], [MX, 0.8, 0.5], 40], [T.cyl, [MX - 0.8, 4.2, 8], [MX, 1.0, 0.8], 40]]},
  {t0: T.cyl, keys: [[T.cyl, [CX + 12, 8, 17], [CX, 4.4, 0], 40], [ls(13), [CX + 4, 7.5, 20], [CX, 4.6, 0], 40], [T.rect, [CX - 11, 8, 17], [CX, 4.8, 0], 40]]},
  {t0: T.rect, keys: [[T.rect, [RX + 2, 3.5, 24], [RX, 1.0, 0], 40], [ls(16), [RX + 1.5, 2.0, 16], [RX, 0.8, 0], 40], [T.macro, [RX + 1.8, 1.4, 11], [RX + 0.6, 1.0, 0], 38], [T.absorb, [RX + 2.0, 1.1, 8], [RX + 1.0, 0.9, 0], 36]]},
  {t0: T.absorb, keys: [[T.absorb, [1.0, 9.8, 13], [0, 10, 0.4], 36], [ls(21), [1.2, 10.4, 7.5], [0, 10.3, 0.6], 34], [ls(22), [0.8, 11.8, 7.5], [-0.4, 11.6, 0.3], 34], [ls(23), [0.6, 13.3, 8.5], [-0.5, 13.2, 0.2], 34], [ls(24), [1.8, 15.4, 10.5], [0, 15.5, 1.8], 36], [T.breath, [2.2, 15.2, 12], [0, 15.4, 2], 38]]},
  {t0: T.breath, keys: [[T.breath, [BX + 1.2, 3.2, 10], [BX + 0.4, 2, 0], 38], [T.exit, [BX - 0.4, 2.8, 8.5], [BX + 0.4, 2, 0], 36]]},
  {t0: T.exit, keys: [[T.exit, [RX + 1, 2.5, 17], [RX, 0.8, 0], 40], [ls(27), [RX + 0.5, -0.5, 15], [RX, -1.8, 0], 40], [ls(28), [RX + 3, -1.2, 19], [RX + 3, -1.4, 0], 40], [ls(29), [RX + 3, -1.4, 18], [RX + 3, -1.6, 0], 40], [T.loose, [RX + 0.6, -1.4, 15], [RX, -2.2, 0], 40], [T.mol, [RX, -2.0, 14], [RX, -2.8, 0], 40]]},
  {t0: T.mol, keys: [[T.mol, [OX + 7, 1.8, 8], [OX, 0, 0], 38], [ls(34), [OX - 1.5, 1.2, 10], [OX, 0, 0], 38], [T.split, [OX - 5, 1, 10], [OX, 0, 0], 38], [T.lift2, [OX - 2, 0.8, 17], [OX - 1, 0, 0], 40]]},
  {t0: T.lift2, keys: [[T.lift2, [LX, 10.5, 26], [LX, 9.5, 0], 38], [T.body, [LX + 1.5, 11, 31], [LX, 9.5, 0], 38]]},
  {t0: T.body, keys: [[T.body, [7, 10.5, 28], [0, 9.2, 0], 36], [ls(41), [2.5, 10, 30], [0, 9.2, 0], 36], [T.red, [0.8, 9.6, 17], [0, 9.2, 0.4], 36], [T.lift3, [0.6, 9.6, 14], [0, 9.2, 0.4], 36]]},
  {t0: T.lift3, keys: [[T.lift3, [LX, 9.6, 15], [LX, 9.4, 0], 40], [XRAY15_S, [LX, 11, 38], [LX, 9.5, 0], 40]]},
];
const PATHS = SHOTS.map((s) => camPath(s.keys));
const shotAt = (t: number) => {
  let i = 0;
  while (i < SHOTS.length - 1 && t >= SHOTS[i + 1].t0) i++;
  return i;
};

/* ---------------- 3D world ---------------- */
const GlSetup: React.FC = () => {
  const {gl} = useThree();
  React.useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.8;
  }, [gl]);
  return null;
};
const World: React.FC<{t: number; cam: Cam}> = ({t, cam}) => {
  const si = shotAt(t);
  // highlights
  const hook = si === 0;
  const absorb = si === 6;
  const redK = ss(T.red, T.red + 0.8, t);
  return (
    <>
      <GlSetup />
      <Backdrop top="#5E1C30" bot="#14050A" />
      <XrayEnv i={0.32} />
      <Post cam={cam} env="xray" t={t} bloom={0.1} msaa={4} dofK={0.12} bloomR={0.3} bloomTh={0.96} />
      <hemisphereLight args={['#FFE2DA', '#2B0B14', 0.5]} />
      <directionalLight position={[6, 14, 12]} intensity={0.95} color="#FFE8E0" />
      <directionalLight position={[-10, 6, -8]} intensity={0.7} color="#FF9AA8" />
      {/* main body */}
      {(si === 0 || si === 2 || si === 6 || si === 11) && (
        <>
          <XBody t={t} hi={{colon: hook ? 1 - ss(2, 4, t) : si === 11 ? 0.2 : absorb ? 0.6 : 0, lungs: hook ? ss(3, 4.6, t) : absorb ? ss(ls(22), ls(23), t) : 0, eso: si === 2 ? 1 : 0, vessel: hook || absorb ? 1 : 0, red: si === 11 ? redK : 0}} />
          {hook && (
            <>
              <Flow curve={VESSEL} t={t} t0={0.3} dur={2.6} n={18} color={C.blue} />
              <Flow curve={BREATH} t={t} t0={2.6} dur={3.8} n={18} color={C.blue} />
            </>
          )}
          {si === 2 && <Flow curve={ESO} t={t} t0={T.journey + 0.2} dur={T.micro - T.journey} n={10} color="#FFFFFF" size={0.3} spread={0.04} />}
          {absorb && (
            <>
              <Flow curve={COLON} t={t} t0={T.absorb} dur={3} n={20} color={C.blue} loop spread={0.14} k={1 - ss(ls(21) + 0.5, ls(21) + 1.4, t)} />
              <Flow curve={VESSEL} t={t} t0={ls(21) + 0.4} dur={ls(23) - ls(21)} n={22} color={C.blue} />
              <Flow curve={BREATH} t={t} t0={ls(23) - 0.4} dur={T.breath - ls(23) + 0.4} n={22} color={C.blue} />
            </>
          )}
          {si === 11 && <Orbit t={t} k={ss(ls(41), ls(41) + 0.6, t) * (1 - ss(T.red - 0.2, T.red + 0.4, t))} n={wt(42, '25') < t ? 25 : 14} y={9.5} r={4.2} />}
        </>
      )}
      {(si === 1 || si === 10 || si === 12) && (
        <Lift
          t={t}
          ringK={si === 1 ? ss(wt(3, 'bunyi'), wt(3, 'bunyi') + 0.3, t) : si === 10 ? ss(wt(36, 'bunyi'), wt(36, 'bunyi') + 0.3, t) : 0.6}
          sweatK={si === 1 ? ss(ls(4), ls(4) + 0.5, t) : 0.5}
          hazeK={si === 1 ? ss(wt(3, 'senyap'), wt(3, 'senyap') + 0.5, t) : si === 10 ? ss(wt(37, 'senyap') - 0.6, wt(37, 'senyap'), t) : 0.6}
          look={si === 1 ? ss(ls(4), ls(4) + 0.8, t) : 1}
          dim={si === 12 ? ss(XRAY15_S - 2, XRAY15_S, t) : 0}
        />
      )}
      {si === 3 && <Micro t={t} t0={T.micro} />}
      {si === 4 && <Cyl t={t} level={levelAt(t)} />}
      {(si === 5 || si === 8) && (
        <Rect
          t={t}
          inner={si === 5 ? ss(wt(15, 'terbuka'), wt(15, 'terbuka') + 0.5, t) * (1 - 0.6 * ss(ls(19), ls(19) + 1, t)) : 0.7}
          outer={si === 8 ? (t < T.loose ? 0.15 : 0.95) : 0.1}
          nerve={si === 5 ? ss(wt(16, 'saraf'), wt(16, 'saraf') + 0.4, t) : 0.3}
          gasY={si === 5 ? 3.2 - 2.6 * ss(T.rect, wt(15, 'terbuka') + 0.6, t) : 1.2 - 5 * ss(T.exit + 0.3, ls(27) + 0.8, t)}
          gasK={si === 5 ? 1 : 1 - ss(ls(27) + 0.6, ls(27) + 1.2, t) + ss(T.loose, T.loose + 0.3, t) * (1 - ss(T.loose + 1.4, T.loose + 2, t))}
          lump={si === 5 ? ss(ls(17), ls(17) + 0.4, t) * (1 - ss(ls(18) + 0.4, ls(18) + 1, t)) : 0}
          vib={si === 8 ? ss(ls(27) + 0.6, ls(27) + 0.9, t) * (1 - ss(T.loose - 0.3, T.loose, t)) : 0}
          mist={si === 8 ? ss(T.loose + 0.6, T.loose + 1.2, t) : 0}
          balloon={si === 8 ? ss(wt(28, 'belon') - 0.4, wt(28, 'belon'), t) * (1 - ss(T.loose - 0.3, T.loose, t)) : 0}
        />
      )}
      {si === 7 && <Breath t={t} k={1} />}
      {si === 9 && <Mol t={t} s={1} blueK={ss(wt(34, 'sikit'), wt(34, 'sikit') + 0.6, t)} ringK={ss(T.split, T.split + 0.4, t)} split={ss(T.split, T.split + 0.6, t)} />}
    </>
  );
};
const levelAt = (t: number) => {
  const a = wt(13, 'setengah');
  const b = wt(13, '1.5');
  if (t < a) return 0.5 * ss(ls(12), a, t);
  return 0.5 + 1.0 * ss(a + 0.3, b + 0.3, t);
};

/* ---------------- 2D overlays ---------------- */
const proj = (cam: THREE.PerspectiveCamera, p: THREE.Vector3) => {
  const q = p.clone().project(cam);
  return {x: ((q.x + 1) / 2) * W, y: ((1 - q.y) / 2) * H, behind: p.clone().applyMatrix4(cam.matrixWorldInverse).z > 0};
};
const PEACH = '#FF8C61';
/* dual-language anatomical callout */
const Callout: React.FC<{t: number; at: number; until: number; p: THREE.Vector3; cam: THREE.PerspectiveCamera; ms: string; la: string; dx: number; dy: number}> = ({t, at, until, p, cam, ms, la, dx, dy}) => {
  if (t < at || t > until) return null;
  const s = proj(cam, p);
  if (s.behind) return null;
  const k = lin(t, at, at + 0.35) * (1 - lin(t, until - 0.3, until));
  const right = s.x < 540;
  const ddx = Math.abs(dx) * (right ? 1 : -1);
  const lx = right ? Math.min(600, Math.max(120, s.x + ddx)) : Math.max(480, Math.min(960, s.x + ddx));
  const ly = Math.min(1230, Math.max(360, s.y + dy));
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: k}}>
        <circle cx={s.x} cy={s.y} r={7} fill="#FFFFFF" />
        <circle cx={s.x} cy={s.y} r={16} fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={0.6} />
        <polyline points={`${s.x},${s.y} ${s.x + (lx - s.x) * lin(t, at, at + 0.3)},${s.y + (ly - s.y) * lin(t, at, at + 0.3)} ${lx + (right ? 1 : -1) * 40},${ly}`} fill="none" stroke="#FFFFFF" strokeWidth={2.5} />
      </svg>
      <div style={{position: 'absolute', left: right ? lx + 52 : undefined, right: right ? undefined : W - lx + 52, top: ly - 46, opacity: k, textAlign: right ? 'left' : 'right', textShadow: '0 2px 10px rgba(0,0,0,0.8)'}}>
        <div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 44, color: '#FFFFFF', whiteSpace: 'nowrap'}}>{ms}</div>
        <div style={{fontFamily: 'DM Serif Display', fontStyle: 'italic', fontSize: 38, color: '#F3D9CF', whiteSpace: 'nowrap'}}>{la}</div>
      </div>
    </>
  );
};
/* clean data text */
const Big: React.FC<{t: number; at: number; until: number; x: number; y: number; text: string; sub?: string; color?: string; size?: number}> = ({t, at, until, x, y, text, sub, color = '#FFFFFF', size = 120}) => {
  if (t < at || t > until) return null;
  const k = lin(t, at, at + 0.3) * (1 - lin(t, until - 0.3, until));
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.9 + 0.1 * k})`, opacity: k, textAlign: 'center', textShadow: '0 4px 18px rgba(0,0,0,0.7)'}}>
      <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: size, color, whiteSpace: 'nowrap', lineHeight: 1}}>{text}</div>
      {sub && <div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: size * 0.32, color: '#F3D9CF', marginTop: 10, whiteSpace: 'nowrap'}}>{sub}</div>}
    </div>
  );
};
/* lower-third subtitle: white bold, peach keywords */
const Sub: React.FC<{t: number}> = ({t}) => {
  const cur = WD.find((w) => t >= w.start - 0.05 && t < w.end + 0.25) ?? null;
  if (!cur) return null;
  const ph = WD.filter((w) => w.phrase === cur.phrase);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1330, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 18, rowGap: 0}}>
      {ph.map((w, i) => (
        <span key={i} style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 66, color: w.key ? PEACH : '#FFFFFF', opacity: t >= w.start - 0.05 ? 1 : 0.35, WebkitTextStroke: '8px rgba(10,2,4,0.9)', paintOrder: 'stroke', textShadow: '0 4px 14px rgba(0,0,0,0.6)', whiteSpace: 'nowrap'}}>
          {w.text}
        </span>
      ))}
    </div>
  );
};

export const Xray15Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  const si = shotAt(t);
  const cam = PATHS[si](t);
  const pc = makeCam(cam);
  const sinceCut = t - SHOTS[si].t0;
  const flash = si > 0 && sinceCut < 0.25 ? 1 - sinceCut / 0.25 : 0;
  const fade = lin(t, XRAY15_S - 1.2, XRAY15_S);
  const lvl = levelAt(t);
  const cylTop = proj(pc, V(CX + 2.1, lvl * 5, 0));
  return (
    <AbsoluteFill style={{background: '#090305'}}>
      <ThreeCanvas width={width} height={height} camera={{fov: cam.fov, position: [cam.pos.x, cam.pos.y, cam.pos.z], near: 0.1, far: 600}} gl={{antialias: true, preserveDrawingBuffer: true}}>
        <World t={t} cam={cam} />
      </ThreeCanvas>
      {/* callouts */}
      <Callout t={t} cam={pc} at={0.4} until={2.6} p={PTS.colon} ms="Usus besar" la="colon" dx={-260} dy={-120} />
      <Callout t={t} cam={pc} at={4.0} until={6.6} p={PTS.lungs} ms="Paru-paru" la="pulmo" dx={-240} dy={-160} />
      <Callout t={t} cam={pc} at={T.journey + 0.4} until={T.micro - 0.1} p={PTS.eso} ms="Kerongkong" la="oesophagus" dx={-260} dy={-80} />
      <Callout t={t} cam={pc} at={T.rect + 0.6} until={ls(15) + 0.2} p={rectPt('rect')} ms="Rektum" la="rectum" dx={-200} dy={-200} />
      <Callout t={t} cam={pc} at={wt(15, 'pintu')} until={ls(17)} p={rectPt('int')} ms="Pintu dalam" la="sphincter ani internus" dx={-150} dy={180} />
      <Callout t={t} cam={pc} at={wt(16, 'saraf')} until={T.absorb - 0.1} p={rectPt('nerve')} ms="Ujung saraf" la="corpuscula sensoria" dx={-260} dy={-260} />
      <Callout t={t} cam={pc} at={ls(21) + 0.2} until={ls(22) + 0.4} p={V(0, 10.3, 0.6)} ms="Dinding usus" la="paries intestini" dx={-260} dy={-120} />
      <Callout t={t} cam={pc} at={ls(22)} until={ls(23)} p={V(-0.8, 11.3, 0.35)} ms="Vena porta" la="vena portae" dx={-200} dy={-200} />
      <Callout t={t} cam={pc} at={ls(23)} until={ls(24)} p={PTS.lungs} ms="Paru-paru" la="pulmo" dx={-220} dy={-160} />
      <Callout t={t} cam={pc} at={ls(27) + 0.4} until={T.loose + 2} p={rectPt('ext', 0.7, 0.9)} ms="Pintu luar" la="sphincter ani externus" dx={-140} dy={-260} />
      <Callout t={t} cam={pc} at={wt(33, 'sulfur')} until={T.split} p={V(OX, 0.6, 0.8)} ms="Gas belerang" la="hidrogen sulfida" dx={-160} dy={-300} />
      <Callout t={t} cam={pc} at={T.red + 0.4} until={T.lift3} p={PTS.colon} ms="Usus besar" la="colon" dx={-220} dy={-200} />
      {/* data + key text */}
      {si === 4 && !cylTop.behind && t > ls(12) && <Big t={t} at={ls(12)} until={T.rect} x={Math.min(900, cylTop.x + 170)} y={cylTop.y} text={`${lvl.toFixed(1)} L`} sub="SEHARI" color={C.blue} size={92} />}
      <Big t={t} at={ls(12)} until={ls(13)} x={540} y={430} text="10 ORANG" sub="+ MAKANAN TAMBAHAN KACANG" size={84} />
      <Big t={t} at={wt(24, 'hidrogen')} until={T.breath} x={540} y={470} text="HIDROGEN" sub="GAS TANPA BAU" color={C.blue} size={92} />
      <Big t={t} at={T.breath + 0.2} until={T.exit} x={540} y={470} text="UJIAN PERNAFASAN" sub="BREATH TEST" color={C.blue} size={70} />
      <Big t={t} at={wt(29, 'itulah')} until={T.loose} x={540} y={470} text="BUNYI!" sub="TEPI LUBANG BERGETAR" color={C.gold} size={110} />
      <Big t={t} at={T.loose + 0.3} until={T.mol} x={540} y={470} text="SENYAP" sub="LONGGAR + PERLAHAN" size={100} />
      {t > T.split && t < T.lift2 && (
        <>
          <Big t={t} at={T.split + 0.3} until={T.lift2} x={290} y={470} text="BUNYI" sub="getaran" color={C.gold} size={80} />
          <Big t={t} at={T.split + 0.5} until={T.lift2} x={790} y={470} text="BAU" sub="sulfur" color={C.sulfur} size={80} />
        </>
      )}
      <Big t={t} at={wt(41, '8')} until={ls(42)} x={540} y={470} text="8–14× / hari" sub="PURATA" size={96} />
      <Big t={t} at={wt(42, '25')} until={T.red} x={540} y={470} text="25×" sub="MASIH NORMAL" color={C.blue} size={120} />
      <Big t={t} at={wt(44, 'jumpa')} until={T.lift3} x={540} y={470} text="SEGERA JUMPA DOKTOR" sub="sakit berterusan + tak boleh kentut" color={C.red} size={66} />
      {/* soft flash on station change + end fade */}
      <AbsoluteFill style={{background: '#FFE6DC', opacity: flash * 0.35, pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Sub t={t} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('xray15/voice.mp3')} />
    </AbsoluteFill>
  );
};
