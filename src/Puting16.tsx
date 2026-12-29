// Puting16 — Style 12 X-ray Anatomy Explainer: "Kenapa puting susu macam-macam bentuk & warna?"
// Translucent medical CGI (own procedural models, three.js), continuous camera paths, dual-language callouts (Melayu + Latin italic),
// lower-third subtitles with peach keywords. Narration only.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {camPath, Cam, H, Key, makeCam, Post, W} from './s5/world5';
import {XrayEnv, Backdrop, ss, V} from './x15/xray3d';
import {Nip, nipPt, Mel, MEL_X, melPt, Alveoli, ALV_X, alvPt, Mont, MONT_X, montSPt, Emb, EMB_X, embPt, montPos} from './p16/nip3d';
import {Handle3} from './s3/ui3';
import caps from './captions-puting16.json';

export const PUTING16_S = 130.5;
type CW = {text: string; start: number; end: number; line: number; phrase: number; key: boolean};
const WD = caps as CW[];
const ls = (l: number) => WD.find((w) => w.line === l)!.start;
const wt = (l: number, word: string) => {
  const m = WD.filter((w) => w.line === l && w.text.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(word.toLowerCase()));
  return (m[0] ?? WD.find((w) => w.line === l)!).start;
};
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const sw = (t: number, at: number, d = 0.45) => ss(at - d / 2, at + d / 2, t);

/* ---------------- shots ---------------- */
type Shot = {t0: number; st: 'nip' | 'mel' | 'alv' | 'mont' | 'emb'; keys: Key[]; z?: number};
const MX = MEL_X, AX = ALV_X, GX = MONT_X, EX = EMB_X;
const T = {
  hook: 0,
  shape: ls(1),
  slice: ls(2),
  mel: ls(3) + 0.8,
  preg: ls(5),
  hard: ls(6),
  erect: ls(8),
  around: ls(9),
  tree: ls(10),
  inv: ls(11),
  down: ls(13),
  alv: ls(14),
  spray: wt(15, 'lubang') - 0.4,
  areola: ls(16),
  mont: wt(17, 'kelenjar'),
  emb: ls(19),
  norm: ls(23),
  warn: ls(24),
  end: ls(26),
};
const MB = montPos(0);
const SHOTS: Shot[] = [
  {t0: T.hook, st: 'nip', keys: [[0, [0.35, -0.2, 1.3], [0.05, 0.75, 0], 44], [1.8, [0.9, 0.9, 2.6], [0, 0.7, 0], 40], [3.0, [1.3, 2.2, 3.0], [0, 0.75, 0], 38], [T.shape, [1.6, 2.6, 3.4], [0, 0.7, 0], 36]]},
  {t0: T.shape, st: 'nip', keys: [[T.shape, [3.2, 1.7, 3.4], [0, 0.55, 0], 36], [T.slice, [-2.6, 1.9, 3.8], [0, 0.55, 0], 36]]},
  {t0: T.slice, st: 'nip', keys: [[T.slice, [-1.2, 3.2, 9.5], [0, -1.0, 0], 38], [T.slice + 1.4, [0.4, 1.6, 10.5], [0, -1.6, 0], 38], [T.mel, [0.6, 0.9, 9.0], [0, -1.6, 0], 38]]},
  {t0: T.mel, st: 'mel', keys: [[T.mel, [MX + 3.2, 2.2, 8.5], [MX, 0.7, 1.4], 36], [ls(4), [MX + 0.8, 1.6, 6.8], [MX, 0.5, 1.6], 36], [T.preg, [MX - 2.6, 1.8, 7.2], [MX, 0.6, 1.4], 36]]},
  {t0: T.preg, st: 'nip', keys: [[T.preg, [2.4, 2.4, 3.6], [0, 0.6, 0], 34], [T.hard, [1.2, 2.0, 3.8], [0, 0.6, 0], 34]]},
  {t0: T.hard, st: 'nip', keys: [[T.hard, [-1.8, 2.4, 4.6], [0, 0.5, 0], 36], [ls(7), [0.2, 1.8, 5.6], [0, 0.2, 0], 36], [wt(7, 'mengecut') - 0.3, [1.0, 0.9, 3.4], [0, 0.15, 0.2], 36], [T.erect, [0.9, 0.8, 3.2], [0, 0.2, 0.2], 36]]},
  {t0: T.erect, st: 'nip', keys: [[T.erect, [1.0, 1.0, 3.6], [0, 0.3, 0], 36], [T.around, [2.2, 1.9, 6.2], [0, 0.3, 0], 36]]},
  {t0: T.around, st: 'nip', keys: [[T.around, [1.6, 1.6, 5.0], [0, 0.2, 0], 36], [T.tree, [0.5, 0.6, 2.8], [0, -0.1, 0], 36]]},
  {t0: T.tree, st: 'nip', keys: [[T.tree, [2.6, 0.8, 8.2], [0, -0.8, 0], 38], [T.inv, [1.2, -2.0, 8.6], [0, -2.6, 0], 38]]},
  {t0: T.inv, st: 'nip', keys: [[T.inv, [0.8, 0.9, 5.2], [0, -0.4, 0], 36], [wt(11, 'lebih') - 0.2, [0.6, 0.8, 4.2], [0, -0.2, 0], 36], [wt(11, 'butang'), [0.3, 3.6, 2.2], [0, 0.3, 0], 36], [T.down, [-0.6, 3.4, 2.6], [0, 0.3, 0], 36]]},
  {t0: T.down, st: 'nip', keys: [[T.down, [1.8, -0.6, 6.5], [0.4, -2.2, 0], 38], [T.alv, [1.6, -3.4, 4.4], [0.6, -4.0, 0.6], 38]]},
  {t0: T.alv, st: 'alv', keys: [[T.alv, [AX + 1.5, 2.6, 11], [AX, 1.6, 0], 38], [ls(15), [AX - 1.2, 1.8, 8.5], [AX, 1.2, 0], 38], [T.spray, [AX - 0.3, 4.6, 7.5], [AX, 4.2, 0], 38]]},
  {t0: T.spray, st: 'nip', keys: [[T.spray, [1.2, 1.0, 3.6], [0, 0.9, 0], 38], [T.areola, [2.0, 2.4, 5.0], [0, 1.2, 0], 40]]},
  {t0: T.areola, st: 'nip', keys: [[T.areola, [0.3, 5.6, 2.4], [0, 0.4, 0], 38], [wt(17, 'bintik'), [0.6, 4.2, 2.6], [0.4, 0.4, 0.3], 36], [T.mont, [MB.x + 0.5, MB.y + 1.5, MB.z + 1.3], MB.toArray() as [number, number, number], 34]]},
  {t0: T.mont, st: 'mont', keys: [[T.mont, [GX + 1.4, 0.2, 7.2], [GX, -0.7, 1.2], 38], [ls(18), [GX + 0.6, 0.4, 6.6], [GX, -0.4, 1.2], 38], [wt(18, 'bau'), [GX - 0.6, 1.6, 7.2], [GX, 1.0, 1.0], 38], [T.emb, [GX - 0.2, 3.0, 7.4], [GX, 2.4, 0.8], 38]]},
  {t0: T.emb, st: 'emb', keys: [[T.emb, [EX + 3.4, 1.0, 9.2], [EX, 0.3, 0], 38], [ls(21), [EX - 1.0, 1.2, 10.5], [EX - 1.4, 0.6, 0], 38], [T.norm, [EX - 4.4, 1.0, 9.6], [EX - 1.6, 0.6, 0], 38]]},
  {t0: T.norm, st: 'nip', keys: [[T.norm, [2.8, 1.8, 3.6], [0, 0.55, 0], 36], [T.warn, [-2.4, 1.9, 3.8], [0, 0.55, 0], 36]]},
  {t0: T.warn, st: 'nip', keys: [[T.warn, [0.6, 1.6, 6.5], [0, -0.4, 0], 36], [wt(24, 'darah'), [0.5, 1.4, 3.4], [0, 0.5, 0.2], 36], [wt(24, 'benjolan'), [1.0, 0.4, 6.4], [0.2, -0.9, 0.6], 36], [T.end, [0.8, 0.8, 7.2], [0.1, -0.6, 0.4], 36]]},
  {t0: T.end, st: 'nip', keys: [[T.end, [0.6, 1.4, 3.0], [0, 0.5, 0], 38], [PUTING16_S, [2.0, 1.6, 9.5], [0, -0.4, 0], 38]]},
];
const ZOOM = [1, 1.6, 1.9, 1.15, 1.6, 1.5, 1.5, 1.35, 1.6, 1.5, 1.3, 1.1, 1.45, 1.5, 1.55, 1.45, 1.6, 1.65, 1.35];
const PATHS = SHOTS.map((s, i) => camPath(s.keys.map(([t, p, l, f]) => [t, [l[0] + (p[0] - l[0]) * ZOOM[i], l[1] + (p[1] - l[1]) * ZOOM[i], l[2] + (p[2] - l[2]) * ZOOM[i]], l, f] as Key)));
const shotAt = (t: number) => {
  let i = 0;
  while (i < SHOTS.length - 1 && t >= SHOTS[i + 1].t0) i++;
  return i;
};

/* ---------------- nipple state over time ---------------- */
const nipState = (t: number, si: number) => {
  // shape: 1 protruding, 0 flat, -1 inverted
  let shape = 1;
  let pig = 0.45;
  if (si === 1) {
    shape = 1 - sw(t, wt(1, 'rata')) - sw(t, wt(1, 'masuk')) + 2 * sw(t, wt(1, 'warna'), 0.8);
    pig = 0.45 - 0.37 * sw(t, wt(1, 'pink')) + 0.42 * sw(t, wt(1, 'coklat')) + 0.45 * sw(t, wt(1, 'hitam'));
  }
  if (si === 2) pig = 0.45;
  if (si === 4) pig = 0.45 + 0.45 * ss(T.preg + 0.4, wt(5, 'gelap'), t);
  if (si === 9) shape = 1 - 2 * ss(wt(11, 'tertarik') - 0.3, wt(11, 'tertarik') + 0.8, t);
  if (si === 16) {
    shape = 1 - sw(t, wt(23, 'rata')) + sw(t, wt(23, 'cerah'));
    pig = 0.45 - 0.37 * sw(t, wt(23, 'cerah')) + 0.5 * sw(t, wt(23, 'gelap'));
  }
  if (si === 17) shape = 1 - 2 * ss(wt(24, 'masuk') - 0.2, wt(24, 'masuk') + 0.4, t) + 2 * ss(wt(24, 'darah') - 0.5, wt(24, 'darah'), t);
  const erect = si === 5 ? ss(wt(7, 'mengecut'), wt(7, 'mengecut') + 0.8, t) : si === 6 || si === 7 ? 1 : 0;
  return {shape, pig, erect};
};

/* ---------------- 3D world ---------------- */
const GlSetup: React.FC = () => {
  const {gl} = useThree();
  React.useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.82;
  }, [gl]);
  return null;
};
const World: React.FC<{t: number; cam: Cam}> = ({t, cam}) => {
  const si = shotAt(t);
  const st = SHOTS[si].st;
  const N = nipState(t, si);
  const xray = si === 0 ? 1 - ss(2.0, 3.0, t) : si === 8 || si === 10 || si === 12 ? 1 : si === 18 ? ss(T.end, T.end + 1.2, t) : 0;
  const cut = si === 2 ? ss(ls(2) + 0.2, ls(2) + 1.3, t) : [5, 6, 7, 9, 17].includes(si) ? 1 : 0;
  return (
    <>
      <GlSetup />
      <Backdrop top="#5A1A2C" bot="#12040A" />
      <XrayEnv i={0.32} />
      <Post cam={cam} env="xray" t={t} bloom={0.1} msaa={4} dofK={0.12} bloomR={0.3} bloomTh={0.96} />
      <hemisphereLight args={['#FFE2DA', '#2B0B14', 0.55]} />
      <directionalLight position={[6, 14, 12]} intensity={1.0} color="#FFE8E0" />
      <directionalLight position={[-10, 6, -8]} intensity={0.7} color="#FF9AA8" />
      <directionalLight position={[-4, 3, 10]} intensity={0.35} color="#FFD8C8" />
      {st === 'nip' && (
        <Nip
          t={t}
          shape={N.shape}
          erect={N.erect}
          pig={N.pig}
          cut={cut}
          xray={xray}
          duct={si === 7 ? 1 : si === 9 ? 1 : si === 17 ? 0.6 : 0}
          glow={si === 0 ? 1 - ss(1.5, 3, t) : si === 12 ? 0.6 : 0}
          muscle={si >= 5 && si <= 7 ? 1 : 0}
          contract={si === 5 ? ss(wt(7, 'mengecut') - 0.2, wt(7, 'mengecut') + 0.6, t) : si === 6 ? 1 : si === 7 ? 1 - ss(T.around, T.tree, t) * 0.5 : 0}
          milk={si === 12 ? 1 : 0}
          milkT0={T.spray}
          fat={si === 8 || si === 10 ? 1 : si === 18 ? ss(T.end, T.end + 1, t) * 0.6 : 0}
          lump={si === 17 ? ss(wt(24, 'benjolan') - 0.2, wt(24, 'benjolan') + 0.5, t) : 0}
          blood={si === 17 ? ss(wt(24, 'darah') - 0.1, wt(24, 'darah') + 1.6, t) : 0}
          cold={si === 5 ? ss(wt(7, 'sejuk') - 0.3, wt(7, 'sejuk') + 0.4, t) * (1 - ss(T.erect - 0.5, T.erect, t)) : 0}
        />
      )}
      {st === 'mel' && <Mel t={t} t0={T.mel} pig={t < ls(4) ? 0.4 : 0.4 - 0.36 * sw(t, wt(4, 'sikit')) + 0.5 * sw(t, wt(4, 'banyak')) + 0.42 * sw(t, wt(4, 'hitam'))} capK={t < ls(4) ? 0.4 : sw(t, wt(4, 'darah')) * (1 - sw(t, wt(4, 'banyak')))} />}
      {st === 'alv' && <Alveoli t={t} t0={T.alv} sq={ss(wt(15, 'mengecutkan') - 0.3, wt(15, 'mengecutkan') + 0.4, t)} oxy={ss(wt(15, 'oksitosin') - 0.8, wt(15, 'oksitosin'), t)} milk={ss(wt(14, 'susu') - 0.5, wt(14, 'susu') + 0.5, t)} />}
      {st === 'mont' && <Mont t={t} t0={T.mont} oil={ss(wt(18, 'minyak') - 0.4, wt(18, 'minyak') + 0.4, t)} aroma={ss(wt(18, 'bau') - 0.3, wt(18, 'bau') + 0.6, t)} />}
      {st === 'emb' && <Emb t={t} k={1} line={ss(wt(20, 'minggu') - 0.6, wt(20, 'minggu') + 0.3, t)} dna={ss(ls(21) - 0.2, ls(21) + 0.9, t)} dnaT0={ls(21)} />}
    </>
  );
};

/* ---------------- 2D overlays ---------------- */
const proj = (cam: THREE.PerspectiveCamera, p: THREE.Vector3) => {
  const q = p.clone().project(cam);
  return {x: ((q.x + 1) / 2) * W, y: ((1 - q.y) / 2) * H, behind: p.clone().applyMatrix4(cam.matrixWorldInverse).z > 0};
};
const PEACH = '#FF8C61';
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
const Big: React.FC<{t: number; at: number; until: number; x?: number; y?: number; text: string; sub?: string; color?: string; size?: number}> = ({t, at, until, x = 540, y = 470, text, sub, color = '#FFFFFF', size = 100}) => {
  if (t < at || t > until) return null;
  const k = lin(t, at, at + 0.3) * (1 - lin(t, until - 0.3, until));
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.9 + 0.1 * k})`, opacity: k, textAlign: 'center', textShadow: '0 4px 18px rgba(0,0,0,0.7)'}}>
      <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: size, color, whiteSpace: 'nowrap', lineHeight: 1, WebkitTextStroke: '6px rgba(10,2,4,0.85)', paintOrder: 'stroke'}}>{text}</div>
      {sub && <div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: Math.max(30, size * 0.34), color: '#F3D9CF', marginTop: 10, whiteSpace: 'nowrap', WebkitTextStroke: '5px rgba(10,2,4,0.85)', paintOrder: 'stroke'}}>{sub}</div>}
    </div>
  );
};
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

export const Puting16Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  const si = shotAt(t);
  const cam = PATHS[si](t);
  const pc = makeCam(cam);
  const sinceCut = t - SHOTS[si].t0;
  const flash = si > 0 && SHOTS[si].st !== SHOTS[si - 1].st && sinceCut < 0.25 ? 1 - sinceCut / 0.25 : 0;
  const fade = lin(t, PUTING16_S - 1.2, PUTING16_S);
  const N = nipState(t, si);
  const S = {shape: N.shape, erect: N.erect};
  return (
    <AbsoluteFill style={{background: '#090305'}}>
      <ThreeCanvas width={width} height={height} camera={{fov: cam.fov, position: [cam.pos.x, cam.pos.y, cam.pos.z], near: 0.05, far: 600}} gl={{antialias: true, preserveDrawingBuffer: true}}>
        <World t={t} cam={cam} />
      </ThreeCanvas>
      {/* callouts */}
      <Callout t={t} cam={pc} at={0.5} until={2.3} p={nipPt('duct', S)} ms="Saluran susu" la="ductus lactiferi" dx={-240} dy={-260} />
      <Callout t={t} cam={pc} at={wt(0, 'sembilan')} until={T.shape} p={nipPt('pore', S)} ms="Liang susu" la="pori lactiferi" dx={-240} dy={260} />
      <Callout t={t} cam={pc} at={ls(2) + 1.3} until={T.mel} p={nipPt('muscle', S)} ms="Otot polos" la="textus muscularis levis" dx={-120} dy={-200} />
      <Callout t={t} cam={pc} at={ls(2) + 1.7} until={T.mel} p={nipPt('duct', S)} ms="Saluran susu" la="ductus lactiferi" dx={-220} dy={-330} />
      <Callout t={t} cam={pc} at={ls(2) + 2.1} until={T.mel} p={nipPt('gland', S)} ms="Kelenjar susu" la="lobi glandulae mammariae" dx={-150} dy={280} />
      <Callout t={t} cam={pc} at={ls(2) + 2.5} until={T.mel} p={nipPt('fat', S)} ms="Lemak" la="textus adiposus" dx={-120} dy={-150} />
      <Callout t={t} cam={pc} at={wt(3, 'melanosit')} until={ls(4)} p={melPt('mel')} ms="Melanosit" la="melanocytus" dx={-220} dy={260} />
      <Callout t={t} cam={pc} at={wt(3, 'pigmen')} until={ls(4) + 1.2} p={melPt('gran')} ms="Pigmen" la="melaninum" dx={-200} dy={-260} />
      <Callout t={t} cam={pc} at={wt(4, 'darah')} until={wt(4, 'banyak')} p={melPt('cap')} ms="Salur darah halus" la="vasa capillaria" dx={-200} dy={200} />
      <Callout t={t} cam={pc} at={wt(7, 'otot')} until={T.erect} p={nipPt('muscle', S).clone().add(V(-0.4, 0.15, 0.2))} ms="Otot polos" la="textus muscularis levis" dx={-200} dy={-260} />
      <Callout t={t} cam={pc} at={wt(10, 'saluran')} until={T.inv} p={nipPt('root', S)} ms="Saluran susu" la="ductus lactiferi" dx={-220} dy={-240} />
      <Callout t={t} cam={pc} at={wt(14, 'alveoli')} until={ls(15)} p={alvPt('alv')} ms="Alveoli" la="alveoli glandulae" dx={-220} dy={-300} />
      <Callout t={t} cam={pc} at={wt(15, 'mengecutkan')} until={T.spray} p={alvPt('myo')} ms="Sel pemeras" la="myoepitheliocytus" dx={-200} dy={-260} />
      <Callout t={t} cam={pc} at={wt(17, 'areola')} until={T.mont} p={nipPt('areola', S)} ms="Areola" la="areola mammae" dx={-220} dy={-220} />
      <Callout t={t} cam={pc} at={T.mont + 0.3} until={ls(18) + 2} p={montSPt('gland')} ms="Kelenjar Montgomery" la="glandulae areolares" dx={-120} dy={-330} />
      <Callout t={t} cam={pc} at={wt(20, 'terbentuk')} until={ls(21) + 0.4} p={embPt('line')} ms="Garis susu" la="linea mammaria" dx={-200} dy={-240} />
      <Callout t={t} cam={pc} at={wt(21, 'gen') + 0.4} until={T.norm} p={embPt('dna')} ms="Gen SRY" la="regio Y sexus determinans" dx={-120} dy={-300} />
      <Callout t={t} cam={pc} at={wt(24, 'benjolan') + 0.3} until={T.end} p={nipPt('lump', S)} ms="Benjolan" la="massa mammae" dx={-200} dy={200} />
      {/* clean data text */}
      <Big t={t} at={wt(0, 'sembilan')} until={T.shape} text="± 9 LUBANG" sub="SETIAP PUTING" />
      <Big t={t} at={wt(1, 'terjojol')} until={wt(1, 'rata')} text="TERJOJOL" size={86} />
      <Big t={t} at={wt(1, 'rata')} until={wt(1, 'masuk')} text="RATA" size={86} />
      <Big t={t} at={wt(1, 'masuk')} until={wt(1, 'warna')} text="MASUK KE DALAM" size={78} />
      <Big t={t} at={wt(4, 'sikit')} until={wt(4, 'banyak')} text="PIGMEN SIKIT" sub="DARAH NAMPAK = PINK" color="#FFB3AC" size={80} />
      <Big t={t} at={wt(4, 'banyak')} until={T.preg} text="PIGMEN BANYAK" sub="COKLAT → HITAM" color="#D9A27A" size={80} />
      <Big t={t} at={wt(5, 'mengandung')} until={T.hard} text="MENGANDUNG" sub="MAKIN GELAP = NORMAL" size={84} />
      <Big t={t} at={wt(7, 'tali')} until={T.erect} text="MACAM TALI HOODIE" sub="OTOT MENGECUT" size={70} />
      <Big t={t} at={wt(11, 'butang')} until={T.down} text="MACAM BUTANG SOFA" sub="PUTING TERTARIK KE DALAM" size={70} />
      <Big t={t} at={wt(12, 'kebanyakannya')} until={T.down} y={600} text="BIASANYA TAK BERBAHAYA" size={62} color="#9EE6B8" />
      <Big t={t} at={wt(14, 'anggur')} until={ls(15)} text="MACAM BUAH ANGGUR" sub="KILANG SUSU" size={68} />
      <Big t={t} at={wt(15, 'oksitosin')} until={T.spray} text="OKSITOSIN" sub="HORMON PERAH SUSU" color="#E8A6FF" size={84} />
      <Big t={t} at={wt(15, 'pancuran')} until={T.areola} text="MACAM PANCURAN AIR!" size={66} />
      <Big t={t} at={wt(17, 'bukan')} until={T.mont} text="BUKAN JERAWAT" size={80} />
      <Big t={t} at={wt(18, 'minyak')} until={wt(18, 'bau')} text="MINYAK PELINDUNG" sub="LINDUNGI KULIT" color="#F2C45A" size={76} />
      <Big t={t} at={wt(18, 'bau')} until={T.emb} text="BAU PANDU BAYI" sub="MACAM BAU DAPUR" color="#FFD38A" size={80} />
      <Big t={t} at={wt(20, 'minggu')} until={ls(21)} text="MINGGU 4–6" sub="BAKAL PUTING TERBENTUK" size={90} />
      <Big t={t} at={wt(21, 'ketujuh') - 0.3} until={ls(22)} text="MINGGU 7" sub="GEN JANTINA LELAKI AKTIF" color="#9FDFFF" size={90} />
      <Big t={t} at={wt(22, 'siap')} until={T.norm} text="PUTING DULU SIAP!" size={76} />
      <Big t={t} at={wt(23, 'normal')} until={T.warn} text="SEMUA BOLEH NORMAL" color="#9EE6B8" size={70} />
      <Big t={t} at={wt(24, 'masuk')} until={wt(24, 'darah')} text="TIBA-TIBA MASUK" color="#FF6A5A" size={76} />
      <Big t={t} at={wt(24, 'darah')} until={wt(24, 'benjolan')} text="KELUAR DARAH" color="#FF4A4A" size={80} />
      <Big t={t} at={wt(24, 'benjolan')} until={T.end - 3.9} text="BENJOLAN BARU" color="#FF9A4A" size={80} />
      <Big t={t} at={wt(25, 'jumpa') - 0.4} until={T.end} text="SEGERA JUMPA DOKTOR" sub="UNTUK PEMERIKSAAN" color="#FF4A4A" size={66} />
      <AbsoluteFill style={{background: '#FFE6DC', opacity: flash * 0.35, pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Sub t={t} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('puting16/voice.mp3')} />
    </AbsoluteFill>
  );
};
