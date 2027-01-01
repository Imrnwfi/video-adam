// BosSembap — talking-micro-villain-explainer for CHARMIX Eye Mask.
// Own 3D villain "Bos Sembap" (three.js, textured puffy blob with a cocky gold crown) over the user's own
// realistic macro stills/clips (charmix/). Voices: villain, Farah, narrator. Claims only from the user's script.
import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import captions from './captions-bossembap.json';
import {Handle3} from './s3/ui3';

export const BOSSEMBAP_S = 62.2;
const SANS = 'Poppins';
const YEL = '#FFD23F';
const GOLD = '#E8B84A';
const VIO = '#C9A7FF';
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (k: number) => 1 - Math.pow(1 - clamp(k), 3);
const eio = (k: number) => {
  const x = clamp(k);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const back = (k: number) => {
  const c = 1.7;
  const x = clamp(k) - 1;
  return 1 + (c + 1) * x * x * x + c * x * x;
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * clamp(k);
type Cap = {text: string; start: number; end: number; line: number; phrase: number; key: boolean; spk: string};
const CAPS = captions as Cap[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9.]/g, '').replace(/\.+$/, '');
const w = (txt: string, n = 0) => CAPS.filter((c) => norm(c.text) === txt)[n]?.start ?? 0;
const ls = (l: number) => CAPS.find((c) => c.line === l)!.start;
const wl = (txt: string, l: number) => CAPS.find((c) => c.line === l && norm(c.text) === txt)?.start ?? ls(l);

const T = {
  l1: ls(1),
  sembab: w('sembab'),
  l2: ls(2),
  kulit: w('kulit'),
  nipis: w('nipis'),
  bertapak: w('bertapak'),
  l3: ls(3),
  l4: ls(4),
  dua: w('dua'),
  kusam: w('kusam'),
  l5: ls(5),
  mm: w('0.5'),
  jadi: wl('jadi', 5),
  letih: w('letih'),
  skrin: w('skrin'),
  l6: ls(6),
  sebelum: w('sebelum'),
  biru: w('biru'),
  emas: w('emas'),
  l7: ls(7),
  gel: w('gel'),
  aku: wl('aku', 7),
  l8: ls(8),
  kesan: w('kesan'),
  tapi: w('tapi'),
  l9: ls(9),
};
const KEYS = CAPS.filter((c) => c.key).map((c) => c.start);

/* ---------------- 3D villain ---------------- */
type Mood = 'smug' | 'laugh' | 'panic' | 'whisper';
type Pose = 'idle' | 'lounge' | 'clap' | 'thumb' | 'slip' | 'peek';
let BUMP: THREE.DataTexture | null = null;
const bump = () => {
  if (BUMP) return BUMP;
  const n = 256;
  const g = 24;
  let seed = 11;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const grid = Array.from({length: g * g}, rnd);
  const at = (x: number, y: number) => grid[((y % g) + g) % g * g + (((x % g) + g) % g)];
  const data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const fx = (x / n) * g;
      const fy = (y / n) * g;
      const x0 = Math.floor(fx);
      const y0 = Math.floor(fy);
      const sx = fx - x0;
      const sy = fy - y0;
      const a = at(x0, y0) * (1 - sx) + at(x0 + 1, y0) * sx;
      const b = at(x0, y0 + 1) * (1 - sx) + at(x0 + 1, y0 + 1) * sx;
      const v = (a * (1 - sy) + b * sy) * 0.75 + rnd() * 0.25;
      const i = (y * n + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = Math.round(v * 255);
      data[i + 3] = 255;
    }
  BUMP = new THREE.DataTexture(data, n, n);
  BUMP.wrapS = BUMP.wrapT = THREE.RepeatWrapping;
  BUMP.repeat.set(3, 3);
  BUMP.needsUpdate = true;
  return BUMP;
};
const BODY = '#8E7BA6';
const Eye: React.FC<{x: number; lid: number; look: number; pupil: number; tilt: number}> = ({x, lid, look, pupil, tilt}) => (
  <group position={[x, 0.2, 0.84]} rotation={[0, x * 0.5, tilt * Math.sign(x)]}>
    <mesh>
      <sphereGeometry args={[0.24, 32, 32]} />
      <meshPhysicalMaterial color="#FBF7F0" roughness={0.25} clearcoat={0.8} />
    </mesh>
    <mesh position={[look * 0.08, -0.02, 0.19]}>
      <sphereGeometry args={[0.11 * pupil, 24, 24]} />
      <meshStandardMaterial color="#2B1B10" roughness={0.3} />
    </mesh>
    <mesh position={[look * 0.08 + 0.04, 0.03, 0.27]}>
      <sphereGeometry args={[0.03, 12, 12]} />
      <meshBasicMaterial color="#fff" />
    </mesh>
    {lid > 0.02 && (
      <mesh scale={[1.06, 1.06, 1.06]}>
        <sphereGeometry args={[0.245, 32, 24, 0, Math.PI * 2, 0, Math.PI * lid]} />
        <meshPhysicalMaterial color={BODY} roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
    )}
    {/* puffy eye bag */}
    <mesh position={[0, -0.24, 0.02]} rotation={[0.2, 0, 0]} scale={[1.1, 0.55, 0.7]}>
      <sphereGeometry args={[0.22, 24, 16]} />
      <meshPhysicalMaterial color="#6E5A88" roughness={0.7} />
    </mesh>
  </group>
);
const Limb: React.FC<{from: [number, number, number]; to: [number, number, number]; r?: number}> = ({from, to, r = 0.11}) => {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const dir = b.clone().sub(a);
  const len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return (
    <group>
      <mesh position={mid} quaternion={q}>
        <capsuleGeometry args={[r, len, 8, 16]} />
        <meshPhysicalMaterial color={BODY} roughness={0.6} bumpMap={bump()} bumpScale={0.6} />
      </mesh>
      <mesh position={b}>
        <sphereGeometry args={[r * 1.45, 20, 20]} />
        <meshPhysicalMaterial color="#9C89B4" roughness={0.55} />
      </mesh>
    </group>
  );
};
const VilMesh: React.FC<{t: number; mood: Mood; pose: Pose; bag?: boolean}> = ({t, mood, pose, bag}) => {
  const tex = useMemo(() => bump(), []);
  const sq = 1 + Math.sin(t * 5) * 0.03 + (mood === 'laugh' ? Math.abs(Math.sin(t * 14)) * 0.06 : 0);
  const lid = {smug: 0.56, laugh: 1, panic: 0.08, whisper: 0.42}[mood];
  const look = mood === 'whisper' ? -0.8 : mood === 'panic' ? Math.sin(t * 9) * 0.6 : 0.15;
  const pupil = mood === 'panic' ? 0.6 : 1;
  const shiver = mood === 'panic' ? Math.sin(t * 60) * 0.03 : 0;
  const clap = Math.abs(Math.sin(t * 9));
  let L: [number, number, number] = [-0.95, -0.75, 0.2];
  let R: [number, number, number] = [0.95, -0.75, 0.2];
  if (pose === 'lounge') {
    L = [-0.55, 0.95, -0.2];
    R = [0.55, 0.95, -0.2];
  } else if (pose === 'clap') {
    L = [-0.12 - clap * 0.35, -0.2, 1.0];
    R = [0.12 + clap * 0.35, -0.2, 1.0];
  } else if (pose === 'thumb') {
    R = [1.05, 0.55 + Math.sin(t * 4) * 0.05, 0.6];
  } else if (pose === 'slip') {
    L = [-1.3, 0.6 + Math.sin(t * 16) * 0.4, 0.3];
    R = [1.3, 0.6 + Math.cos(t * 16) * 0.4, 0.3];
  } else if (pose === 'peek') {
    L = [-0.7, 0.1, 0.9];
    R = [0.95, -0.55, 0.5];
  }
  return (
    <group position={[shiver, 0, 0]} rotation={[0, pose === 'peek' ? 0.5 : Math.sin(t * 1.3) * 0.15, pose === 'lounge' ? 0.22 : 0]}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 4, 5]} intensity={1.7} color="#FFE8D0" />
      <directionalLight position={[-4, 2, -3]} intensity={1.4} color="#9FD3FF" />
      <pointLight position={[0, -2, 3]} intensity={6} color="#C9A7FF" distance={8} />
      <group scale={[1.15 * sq, 0.95 / sq, 1]}>
        <mesh>
          <sphereGeometry args={[1, 96, 96]} />
          <meshPhysicalMaterial color={BODY} roughness={0.58} bumpMap={tex} bumpScale={1.2} clearcoat={0.3} clearcoatRoughness={0.5} sheen={0.6} sheenColor="#EBDDFF" />
        </mesh>
      </group>
      <Eye x={-0.36} lid={lid} look={look} pupil={pupil} tilt={mood === 'smug' ? -0.12 : 0} />
      <Eye x={0.36} lid={mood === 'smug' ? 0.48 : lid} look={look} pupil={pupil} tilt={mood === 'smug' ? -0.12 : 0} />
      {/* brows */}
      {[-1, 1].map((s) => {
        const raise = mood === 'panic' ? 0.14 : mood === 'smug' && s > 0 ? 0.1 : 0;
        const tilt = mood === 'panic' ? -0.5 * s : mood === 'laugh' ? 0.3 * s : 0.25 * s;
        return (
          <mesh key={s} position={[s * 0.36, 0.55 + raise, 0.86]} rotation={[0, 0, Math.PI / 2 + tilt]}>
            <capsuleGeometry args={[0.05, 0.26, 6, 12]} />
            <meshStandardMaterial color="#3A2A4A" roughness={0.6} />
          </mesh>
        );
      })}
      {/* mouth */}
      {mood === 'smug' && (
        <mesh position={[0.08, -0.32, 0.92]} rotation={[0, 0, Math.PI + 0.35]}>
          <torusGeometry args={[0.2, 0.045, 10, 30, Math.PI * 0.75]} />
          <meshStandardMaterial color="#4A1830" />
        </mesh>
      )}
      {mood === 'laugh' && (
        <group position={[0, -0.34, 0.9]}>
          <mesh scale={[1.5, 0.9 + Math.abs(Math.sin(t * 14)) * 0.3, 0.5]}>
            <sphereGeometry args={[0.2, 24, 24]} />
            <meshStandardMaterial color="#4A1830" />
          </mesh>
          <mesh position={[0, -0.08, 0.06]} scale={[1.1, 0.5, 0.5]}>
            <sphereGeometry args={[0.13, 16, 16]} />
            <meshStandardMaterial color="#E27A9A" />
          </mesh>
        </group>
      )}
      {mood === 'panic' && (
        <mesh position={[0, -0.36, 0.9]} scale={[0.8, 1.1 + Math.sin(t * 20) * 0.15, 0.5]}>
          <sphereGeometry args={[0.14, 20, 20]} />
          <meshStandardMaterial color="#4A1830" />
        </mesh>
      )}
      {mood === 'whisper' && (
        <mesh position={[-0.12, -0.32, 0.92]}>
          <torusGeometry args={[0.07, 0.03, 8, 20]} />
          <meshStandardMaterial color="#4A1830" />
        </mesh>
      )}
      {/* crown */}
      <group position={[0.12, mood === 'panic' ? 0.98 + Math.sin(t * 30) * 0.04 : 0.93, 0]} rotation={[0, 0, mood === 'panic' ? -0.55 : -0.22]}>
        <mesh>
          <cylinderGeometry args={[0.36, 0.32, 0.22, 32, 1, true]} />
          <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.25} side={THREE.DoubleSide} />
        </mesh>
        {Array.from({length: 6}, (_, i) => (
          <mesh key={i} position={[Math.cos((i / 6) * Math.PI * 2) * 0.34, 0.2, Math.sin((i / 6) * Math.PI * 2) * 0.34]}>
            <coneGeometry args={[0.07, 0.2, 12]} />
            <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.25} />
          </mesh>
        ))}
        <mesh position={[0, 0.02, 0.34]}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color="#C81E5B" metalness={0.3} roughness={0.2} />
        </mesh>
      </group>
      {/* arms + feet */}
      <Limb from={[-0.95, -0.05, 0.1]} to={L} />
      <Limb from={[0.95, -0.05, 0.1]} to={R} />
      {pose === 'thumb' && (
        <mesh position={[R[0], R[1] + 0.22, R[2]]}>
          <capsuleGeometry args={[0.06, 0.14, 6, 12]} />
          <meshPhysicalMaterial color="#9C89B4" roughness={0.55} />
        </mesh>
      )}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.42, -0.95, 0.25]} scale={[1.2, 0.55, 1.6]}>
          <sphereGeometry args={[0.2, 20, 20]} />
          <meshPhysicalMaterial color="#6E5A88" roughness={0.6} />
        </mesh>
      ))}
      {mood === 'panic' && (
        <mesh position={[0.95, 0.7, 0.5]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshPhysicalMaterial color="#BFE9FF" transmission={0.6} roughness={0.05} />
        </mesh>
      )}
      {bag && (
        <group position={[R[0] + 0.1, R[1] - 0.25, R[2]]}>
          <mesh>
            <boxGeometry args={[0.42, 0.32, 0.24]} />
            <meshStandardMaterial color="#8A5A3B" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <torusGeometry args={[0.1, 0.025, 8, 20, Math.PI]} />
            <meshStandardMaterial color="#4A3020" />
          </mesh>
        </group>
      )}
    </group>
  );
};
const Villain: React.FC<{x: number; y: number; size: number; t: number; mood: Mood; pose?: Pose; rot?: number; op?: number; bag?: boolean}> = ({x, y, size, t, mood, pose = 'idle', rot = 0, op = 1, bag}) => {
  const bob = Math.sin(t * 3) * 8;
  return (
    <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2 + bob, width: size, height: size, transform: `rotate(${rot}deg)`, opacity: op, filter: 'drop-shadow(0 18px 22px rgba(0,0,0,0.55))'}}>
      <ThreeCanvas width={size} height={size} camera={{fov: 30, position: [0, 0.15, 5.8]}} gl={{antialias: true, alpha: true, preserveDrawingBuffer: true}}>
        <VilMesh t={t} mood={mood} pose={pose} bag={bag} />
      </ThreeCanvas>
    </div>
  );
};

/* ---------------- stage helpers ---------------- */
const DIMS: Record<string, [number, number]> = {
  mata: [941, 1671],
  tidur: [1082, 1454],
  bersih: [1086, 1448],
  patch: [1086, 1448],
  dua: [941, 1672],
  emas: [941, 1672],
};
const Stage: React.FC<{k: string; z?: number; fx?: number; fy?: number; filter?: string; children?: React.ReactNode}> = ({k, z = 1, fx = 0.5, fy = 0.5, filter, children}) => {
  const tt = useCurrentFrame() / 30;
  const [iw, ih] = DIMS[k];
  const s = Math.max(1080 / iw, 1920 / ih);
  const W = iw * s;
  const H = ih * s;
  const kick = KEYS.reduce((acc, p) => (tt >= p && tt < p + 1 ? acc + 0.04 * Math.exp(-(tt - p) * 5) : acc), 0);
  const left = clamp(540 - fx * W, 1080 - W, 0) + Math.sin(tt * 1.5) * 6;
  const top = clamp(960 - fy * H, 1920 - H, 0) + Math.cos(tt * 1.2) * 5;
  return (
    <div style={{position: 'absolute', left, top, width: W, height: H, transform: `scale(${z * (1 + kick) * 1.03})`, transformOrigin: `${fx * 100}% ${fy * 100}%`}}>
      <Img src={staticFile(`charmix/${k}.jpg`)} style={{width: '100%', height: '100%', filter}} />
      <svg viewBox={`0 0 ${iw} ${ih}`} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible'}}>
        {children}
      </svg>
    </div>
  );
};
const Clip: React.FC<{src: string; at: number; off?: number; rate?: number; z?: number; filter?: string}> = ({src, at, off = 0, rate = 1, z = 1.04, filter}) => {
  const tt = useCurrentFrame() / 30;
  const kick = KEYS.reduce((acc, p) => (tt >= p && tt < p + 1 ? acc + 0.04 * Math.exp(-(tt - p) * 5) : acc), 0);
  return (
    <Sequence from={Math.round(at * 30)} layout="none">
      <AbsoluteFill style={{transform: `translate(${Math.sin(tt * 1.5) * 5}px,${Math.cos(tt * 1.2) * 4}px) scale(${z * (1 + kick)})`}}>
        <OffthreadVideo src={staticFile(`charmix/${src}.mp4`)} startFrom={Math.round(off * 30)} playbackRate={rate} muted style={{width: 1080, height: 1920, objectFit: 'cover', filter}} />
      </AbsoluteFill>
    </Sequence>
  );
};
const Pill: React.FC<{t: number; at: number; until?: number; text: string; x: number; y: number; bg?: string; fg?: string; size?: number; rot?: number}> = ({t, at, until = 999, text, x, y, bg = 'rgba(0,0,0,0.6)', fg = '#fff', size = 40, rot = 0}) => {
  if (t < at || t > until) return null;
  const k = back((t - at) / 0.3);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${clamp(k, 0, 1.2)})`, background: bg, color: fg, fontFamily: SANS, fontWeight: 800, fontSize: size, padding: '10px 28px', borderRadius: 999, whiteSpace: 'nowrap', boxShadow: '0 8px 24px rgba(0,0,0,0.4)', opacity: clamp((until - t) / 0.15)}}>
      {text}
    </div>
  );
};
const Head: React.FC<{t: number; at: number; until?: number; text: string; y: number; size?: number; col?: string}> = ({t, at, until = 999, text, y, size = 64, col = '#fff'}) => {
  if (t < at || t > until) return null;
  const k = back((t - at) / 0.35);
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: y, textAlign: 'center', transform: `scale(${clamp(k, 0, 1.15)})`, fontFamily: SANS, fontWeight: 800, fontSize: size, color: col, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', textShadow: '0 6px 16px rgba(0,0,0,0.6)', lineHeight: 1.1, whiteSpace: 'pre-line', opacity: clamp((until - t) / 0.15)}}>
      {text}
    </div>
  );
};
const Stamp: React.FC<{t: number; at: number; text: string; x: number; y: number; col?: string}> = ({t, at, text, x, y, col = '#E0323F'}) => {
  if (t < at) return null;
  const k = clamp((t - at) / 0.18);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(-8deg) scale(${lerp(2.2, 1, k)})`, opacity: k, border: `8px solid ${col}`, color: col, fontFamily: SANS, fontWeight: 900, fontSize: 80, padding: '4px 30px', borderRadius: 16, background: 'rgba(255,255,255,0.88)'}}>{text}</div>
  );
};
const SPK: Record<string, [string, string]> = {V: ['BOS SEMBAP', VIO], F: ['FARAH', '#FF9EC4'], N: ['NARATOR', '#fff']};
const Captions: React.FC<{t: number}> = ({t}) => {
  const cur = CAPS.find((c, i) => t >= c.start - 0.05 && t < Math.min((CAPS[i + 1]?.start ?? 999) - 0.02, c.end + 0.5));
  if (!cur) return null;
  const ph = CAPS.filter((c) => c.phrase === cur.phrase);
  const [name, col] = SPK[cur.spk];
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1330, display: 'flex', justifyContent: 'center'}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 26, color: '#111', background: col, padding: '4px 16px', borderRadius: 8, letterSpacing: 2}}>{name}</div>
      </div>
      <div style={{position: 'absolute', left: 50, right: 50, top: 1385, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 22px'}}>
        {ph.map((c, k) => (
          <span key={k} style={{display: 'inline-block', transform: `translateY(${t >= c.start - 0.05 ? -14 * Math.exp(-(t - c.start + 0.05) * 14) : 0}px)`, fontFamily: SANS, fontWeight: 800, fontSize: 64, color: c.key && t >= c.start - 0.04 ? YEL : '#fff', WebkitTextStroke: '9px #000', paintOrder: 'stroke fill', textShadow: '0 5px 10px rgba(0,0,0,0.6)', lineHeight: 1.2, opacity: t >= c.start - 0.05 ? 1 : 0.4}}>
            {c.text.replace(/[,]+$/, '')}
          </span>
        ))}
      </div>
    </>
  );
};
const Footer: React.FC = () => (
  <div style={{position: 'absolute', left: 110, right: 110, top: 1800, textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 23, color: '#fff', background: 'rgba(0,0,0,0.5)', borderRadius: 12, padding: '6px 14px'}}>Kosmetik, bukan ubat · Kesan berbeza bagi setiap individu</div>
);
const Particles: React.FC<{t: number; col: string; n?: number; up?: boolean}> = ({t, col, n = 18, up = true}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {Array.from({length: n}, (_, i) => {
      const u = (t * (0.05 + (i % 5) * 0.02) + i * 0.137) % 1;
      const r = 6 + (i % 4) * 7;
      return <div key={i} style={{position: 'absolute', left: ((i * 173) % 1080) + Math.sin(t + i) * 40, top: up ? 1900 - u * 1900 : u * 1900, width: r * 2, height: r * 2, borderRadius: r, background: `radial-gradient(circle, ${col}, rgba(0,0,0,0) 70%)`, opacity: Math.sin(u * Math.PI) * 0.8, filter: 'blur(2px)'}} />;
    })}
  </AbsoluteFill>
);

/* ---------------- scenes ---------------- */
type SP = {t: number; T: number};
// 1: 1 AM, phone-lit tired under-eye; Bos Sembap lounging on it
const A1: React.FC<SP> = ({t, T: tt}) => (
  <>
    <Stage k="mata" z={lerp(1.25, 1.5, eio(t / 7))} fx={0.45} fy={0.6} filter={`brightness(${0.55 + 0.08 * Math.sin(tt * 7)}) saturate(0.6) hue-rotate(185deg)`} />
    <AbsoluteFill style={{background: 'radial-gradient(circle at 80% 10%, rgba(90,160,255,0.45), rgba(10,20,60,0.4) 60%)', mixBlendMode: 'screen'}} />
    <Villain x={560} y={1110} size={640} t={tt} mood={tt > 4.0 ? 'laugh' : 'smug'} pose="lounge" op={ease(t / 0.4)} />
    <Pill t={tt} at={0.3} text="01:00 AM" x={830} y={330} bg="rgba(10,20,60,0.75)" fg="#BFE3FF" size={36} />
    <Pill t={tt} at={1.2} text="BOS SEMBAP" x={540} y={700} bg={VIO} fg="#1B1030" size={44} rot={-4} />
  </>
);
// 2: morning, Farah at the mirror — tired
const A2: React.FC<SP> = ({T: tt}) => (
  <>
    <Clip src="v_tenyeh" at={T.l1 - 0.1} off={3.2} rate={0.32} z={1.1} filter="saturate(0.85)" />
    <AbsoluteFill style={{border: '34px solid #E8E2D8', borderRadius: 80, boxShadow: 'inset 0 0 80px rgba(0,0,0,0.5)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(120deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.18) 40%, rgba(255,255,255,0) 50%)'}} />
    <Head t={tt} at={T.l1 + 0.3} text={'TIDUR CUKUP,\nMATA TETAP PENAT?'} y={300} size={66} />
    <Pill t={tt} at={T.sembab - 0.1} text="SEMBAB" x={540} y={560} bg="#FF9EC4" fg="#111" />
  </>
);
// 3: rubs the eye → zoom into thin skin ±0.5 MM, villain claps
const A3: React.FC<SP> = ({t, T: tt}) => {
  const macro = tt > T.kulit - 0.15;
  return (
    <>
      {!macro ? (
        <Clip src="v_tenyeh" at={T.l2 - 0.1} z={1.08} />
      ) : (
        <Stage k="mata" z={lerp(1.25, 1.45, eio((tt - T.kulit) / 3))} fx={0.45} fy={0.62}>
          <path d="M170,1010 Q450,1130 760,980" stroke="#fff" strokeWidth={5} strokeDasharray="14 10" fill="none" opacity={clamp((tt - T.nipis) / 0.3)} />
        </Stage>
      )}
      {macro && <Pill t={tt} at={T.nipis - 0.05} text="± 0.5 MM" x={760} y={1230} bg={YEL} fg="#111" size={46} />}
      <Villain x={macro ? 300 : 830} y={macro ? 1050 : 1120} size={macro ? 520 : 380} t={tt} mood="laugh" pose="clap" op={ease((t - 0.3) / 0.3)} />
      {!macro && <Pill t={tt} at={T.l2 + 0.5} text="TENYEH KUAT-KUAT" x={540} y={420} bg="#E0323F" />}
    </>
  );
};
// 4: wet tissue dab; villain peeks by the glass
const A4: React.FC<SP> = ({t, T: tt}) => {
  const press = Math.sin(clamp(t / 1.9) * Math.PI);
  return (
    <>
      <Stage k="mata" z={1.4} fx={0.45} fy={0.62} />
      <div style={{position: 'absolute', left: 250, top: lerp(1500, 1080, press), width: 600, height: 320, borderRadius: '40% 30% 45% 35%', background: 'radial-gradient(ellipse at 40% 35%, rgba(255,255,255,0.97), rgba(235,242,248,0.9) 60%, rgba(210,225,235,0.85))', boxShadow: '0 20px 40px rgba(0,0,0,0.35), inset 0 0 30px rgba(170,200,220,0.6)', transform: `rotate(-6deg)`}} />
      {Array.from({length: 7}, (_, i) => (
        <div key={i} style={{position: 'absolute', left: 300 + i * 70, top: lerp(1490, 1070, press) + (i % 3) * 30 + t * 40, width: 16, height: 22, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: 'rgba(190,230,255,0.85)'}} />
      ))}
      <Villain x={860} y={860} size={380} t={tt} mood="smug" pose="peek" />
      <Pill t={tt} at={T.l3 + 0.3} text="TISU BASAH?" x={540} y={420} bg="rgba(0,0,0,0.6)" />
    </>
  );
};
// 5: 2-minute timelapse — water dries, back to dull; villain "steady"
const A5: React.FC<SP> = ({t, T: tt}) => {
  const k = clamp((tt - T.dua) / 1.6);
  return (
    <>
      <Stage k="mata" z={lerp(1.4, 1.5, t / 5)} fx={0.45} fy={0.62} filter={`saturate(${1 - k * 0.55}) brightness(${1 - k * 0.25}) contrast(${1 - k * 0.1})`}>
        {Array.from({length: 12}, (_, i) => (
          <ellipse key={i} cx={220 + (i * 53) % 480} cy={1010 + ((i * 37) % 110)} rx={(12 + (i % 3) * 5) * (1 - k)} ry={(9 + (i % 3) * 4) * (1 - k)} fill="rgba(210,240,255,0.75)" stroke="rgba(255,255,255,0.9)" strokeWidth={2} />
        ))}
      </Stage>
      {tt > T.dua - 0.2 && (
        <div style={{position: 'absolute', left: 760, top: 300, width: 220, height: 220, borderRadius: 110, background: 'rgba(0,0,0,0.6)', border: '6px solid #fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, color: '#fff'}}>
          <svg width={120} height={120} style={{position: 'absolute'}}>
            <line x1={60} y1={60} x2={60 + Math.sin(k * Math.PI * 8) * 46} y2={60 - Math.cos(k * Math.PI * 8) * 46} stroke={YEL} strokeWidth={6} strokeLinecap="round" />
          </svg>
          <div style={{fontWeight: 800, fontSize: 40, marginTop: 120}}>0{Math.floor(k * 2)}:{String(Math.floor(((k * 120) % 60))).padStart(2, '0')}</div>
        </div>
      )}
      <Villain x={330} y={1060} size={480} t={tt} mood="smug" pose="thumb" />
      <Stamp t={tt} at={T.kusam - 0.05} text="KUSAM" x={560} y={620} col="#7A6A8C" />
    </>
  );
};
// 6: narrator — thin skin dries fast with long screen time
const A6: React.FC<SP> = ({t, T: tt}) => {
  const second = tt > T.jadi - 0.1;
  return (
    <>
      {!second ? (
        <Stage k="mata" z={lerp(1.2, 1.38, eio(t / 4))} fx={0.45} fy={0.62}>
          <path d="M170,1010 Q450,1130 760,980" stroke="#fff" strokeWidth={5} strokeDasharray="14 10" fill="none" />
        </Stage>
      ) : (
        <Clip src="v_mata" at={T.jadi - 0.1} z={1.15} filter="saturate(0.7) brightness(0.85)" />
      )}
      {!second && <Pill t={tt} at={T.mm - 0.1} text="± 0.5 MM" x={760} y={1230} bg={YEL} fg="#111" size={46} />}
      {second && (
        <>
          <Particles t={tt} col="rgba(170,220,255,0.75)" n={22} />
          <div style={{position: 'absolute', left: 90, top: 420, width: 190, height: 330, borderRadius: 32, background: 'linear-gradient(160deg,#2B3550,#111726)', border: '6px solid #C8D3E6', boxShadow: '0 0 60px rgba(120,180,255,0.7)', transform: `rotate(-8deg) scale(${clamp(back((tt - T.skrin + 0.2) / 0.3), 0, 1.1)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 52, color: '#BFE3FF'}}>8 JAM</div>
        </>
      )}
      <Head t={tt} at={T.letih - 0.15} text={'NIPIS · CEPAT\nKERING & LETIH'} y={1050} size={70} col={YEL} />
    </>
  );
};
// 7: real hands: gel from jar → applied → both jars
const A7: React.FC<SP> = ({T: tt}) => {
  const s1 = T.sebelum - 0.1;
  const s2 = T.biru - 0.15;
  if (tt < s1) return <Clip src="v_emas" at={T.l6 - 0.1} off={0.8} z={1.08} />;
  if (tt < s2)
    return (
      <>
        <Clip src="v_patch" at={s1} />
        <Pill t={tt} at={s1 + 0.2} text="TAMPAL SEBELUM REHAT" x={540} y={420} bg={YEL} fg="#111" />
      </>
    );
  return (
    <>
      <Stage k="dua" z={lerp(1.0, 1.1, (tt - s2) / 2.6)} fy={0.55} />
      <Pill t={tt} at={T.emas - 0.05} text="EMAS · SEGAR" x={300} y={620} bg={GOLD} fg="#111" size={44} rot={-4} />
      <Pill t={tt} at={T.biru - 0.05} text="BIRU · LEMBAP" x={790} y={760} bg="#9ED8FF" fg="#111" size={44} rot={4} />
    </>
  );
};
// 8: gold gel wave — villain slips and gets pushed out
const A8: React.FC<SP> = ({t, T: tt}) => {
  const wave = clamp((tt - T.l7) / 1.2);
  const out = clamp((tt - T.aku + 0.2) / 0.9);
  return (
    <>
      <Stage k="patch" z={lerp(1.1, 1.25, t / 7)} fx={0.5} fy={0.6} />
      <AbsoluteFill style={{background: `linear-gradient(100deg, rgba(255,215,120,0) ${wave * 120 - 30}%, rgba(255,230,160,0.55) ${wave * 120 - 10}%, rgba(255,215,120,0) ${wave * 120 + 10}%)`, mixBlendMode: 'screen'}} />
      <Particles t={tt} col="rgba(255,240,200,0.9)" n={24} up={false} />
      <Villain x={lerp(540, 1500, out)} y={lerp(1000, 300, out) + Math.sin(t * 12) * 10 * (1 - out)} size={520} t={tt} mood="panic" pose="slip" rot={tt > T.gel ? Math.sin(t * 8) * 18 + out * 540 : 0} />
      <Pill t={tt} at={T.l7 + 0.2} text="SEJUK · BERKILAT" x={540} y={420} bg="rgba(0,0,0,0.55)" fg={GOLD} />
      <Pill t={tt} at={T.gel - 0.05} text="IKUT LENGKUNG" x={540} y={1240} bg={GOLD} fg="#111" />
    </>
  );
};
// 9: bright morning + product + bag
const A9: React.FC<SP> = ({t, T: tt}) => {
  const card = tt > T.kesan - 0.2;
  const bag = tt > T.tapi;
  const pulse = 1 + 0.07 * Math.sin(tt * 9);
  return (
    <>
      <Stage k="bersih" z={lerp(1.0, 1.12, t / 8)} fx={0.5} fy={0.5} filter="brightness(1.08) saturate(1.1)" />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 70% 15%, rgba(255,220,150,0.45), rgba(255,220,150,0) 55%)', mixBlendMode: 'screen'}} />
      <Pill t={tt} at={T.l8 + 0.2} text="TAMPAL MASA REHAT · TAK PAYAH BILAS" x={540} y={400} bg="rgba(0,0,0,0.6)" fg={GOLD} size={34} />
      {card && (
        <div style={{position: 'absolute', left: 560, top: 560, width: 420, height: 560, transform: `rotate(5deg) scale(${clamp(back((tt - T.kesan + 0.2) / 0.35), 0, 1.1)})`, borderRadius: 30, overflow: 'hidden', border: `8px solid ${GOLD}`, boxShadow: '0 16px 40px rgba(0,0,0,0.5)'}}>
          <Img src={staticFile('charmix/emas.jpg')} style={{width: 420, height: 746, objectFit: 'cover', marginTop: -100}} />
        </div>
      )}
      {bag && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <path d={`M540,1560 L540,${1660 + Math.sin(tt * 8) * 10}`} stroke={YEL} strokeWidth={18} strokeLinecap="round" />
          <path d={`M500,${1625 + Math.sin(tt * 8) * 10} L540,${1668 + Math.sin(tt * 8) * 10} L580,${1625 + Math.sin(tt * 8) * 10}`} stroke={YEL} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <g transform={`translate(540,1735) scale(${pulse})`}>
            <rect x={-42} y={-34} width={84} height={70} rx={12} fill={YEL} stroke="#111" strokeWidth={5} />
            <path d="M-18,-34 Q-18,-58 0,-58 Q18,-58 18,-34" fill="none" stroke="#111" strokeWidth={5} />
          </g>
        </svg>
      )}
    </>
  );
};
// post-credit: villain sneaks off by the pillow with a tiny bag
const A10: React.FC<SP> = ({t, T: tt}) => (
  <>
    <Stage k="tidur" z={lerp(1.15, 1.3, t / 4)} fx={0.35} fy={0.7} filter="brightness(0.7) saturate(0.7) hue-rotate(190deg)" />
    <AbsoluteFill style={{background: 'rgba(10,20,60,0.35)'}} />
    <Villain x={lerp(420, 300, clamp(t / 3))} y={1080} size={560} t={tt} mood="whisper" pose="peek" bag />
    <Pill t={tt} at={tt - t + 0.1} text="POST-CREDIT" x={540} y={330} bg="rgba(0,0,0,0.6)" fg={VIO} size={32} />
  </>
);

const PLAN: [number, number, React.FC<SP>][] = [
  [0, T.l1 - 0.1, A1],
  [T.l1 - 0.1, T.l2 - 0.1, A2],
  [T.l2 - 0.1, T.l3 - 0.1, A3],
  [T.l3 - 0.1, T.l4 - 0.1, A4],
  [T.l4 - 0.1, T.l5 - 0.1, A5],
  [T.l5 - 0.1, T.l6 - 0.1, A6],
  [T.l6 - 0.1, T.l7 - 0.1, A7],
  [T.l7 - 0.1, T.l8 - 0.1, A8],
  [T.l8 - 0.1, T.l9 - 0.35, A9],
  [T.l9 - 0.35, 99, A10],
];

export const BosSembapVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const si = PLAN.findIndex(([a, b]) => t >= a && t < b);
  const since = si >= 0 ? t - PLAN[si][0] : 9;
  const whip = si > 0 && since < 0.2 ? Math.pow(1 - since / 0.2, 2) : 0;
  const flash = si > 0 && since < 0.1 ? 1 - since / 0.1 : 0;
  const shake = [T.kusam - 0.05].reduce((a, p) => (t >= p && t < p + 0.35 ? Math.max(a, 1 - (t - p) / 0.35) : a), 0);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${shake * Math.sin(t * 70) * 16}px,${shake * Math.cos(t * 61) * 12}px) scale(${1 + whip * 0.22})`, filter: whip > 0.02 ? `blur(${whip * 12}px)` : undefined}}>
        {si >= 0 && React.createElement(PLAN[si][2], {t: since, T: t})}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: '#fff', opacity: flash * 0.3, pointerEvents: 'none'}} />
      <Captions t={t} />
      <Footer />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('bossembap/audio.mp3')} />
    </AbsoluteFill>
  );
};
