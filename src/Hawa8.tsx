// Hawa8 — Style 8 (Golden Listicle Hybrid): "7 Tabiat Bebas Jerawat Sampai Raya" with Hawa (our own 2D
// cel-shaded character, same rig as Farah), mystery box open loop for #7, diamond progress bar, golden-hour
// grade, product #7 = Y.O.U AcnePlus Spot Care Pro Serum (real pack photo + 3D tube from its silhouette).
// No live-action clips were given, so those beats are illustrated. No sold counts / ratings / reviews are
// shown (none given). Claims on screen only as the VO says them.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {Farah, FarahProps, Box7, INK8} from './g8/Farah';
import {Badge8, Caption8, Diamonds, Finish, GOLD, CREAM, BURG, Layer, Micro, Motes, Pop8, Shot8, Title8} from './g8/ui8';
import {Bottle8, DayBed, Kampung, LivingFront, LivingRoom, MorningRoom, PhoneGrid, Pillow, Rays, TubePhoto, Vanity8} from './g8/sets8';
import {YouTube3D, useYouTex} from './g8/tube8';
import {camPath, Key, Post} from './s5/world5';
import {rim} from './s5/pdrn5';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';
import captions from './captions-hawa8.json';

export const HAWA8_S = 58.4;
type Word = {text: string; start: number; end: number; line: number};
const words = captions as Word[];
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (k: number) => k * k * (3 - 2 * k);
const wt = (line: number, prefix: string) => words.find((w) => w.line === line && w.text.toLowerCase().replace(/[^a-z0-9%]/g, '').startsWith(prefix.toLowerCase()))?.start ?? 0;
const TUBE = 'hawa8/tube.png';

/* ---------- 3D hero: golden podium, key light from a visible window on the left ---------- */
const Hero3D: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const {scene, gl} = useThree();
  React.useMemo(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.VSMShadowMap;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
  }, [gl]);
  scene.background = new THREE.Color('#E9B878');
  scene.fog = new THREE.FogExp2('#E9B878', 0.05);
  const path = React.useMemo(
    () =>
      camPath([
        [t0, [-1.9, 1.05, 2.9], [0, 0.8, 0], 38],
        [t0 + 1.7, [-0.6, 1.0, 3.25], [0, 0.82, 0], 38],
        [t0 + 3.5, [0.85, 1.05, 3.0], [0, 0.85, 0], 37],
      ] as Key[]),
    [t0],
  );
  const cam = path(t);
  const tgt = React.useMemo(() => new THREE.Object3D(), []);
  tgt.position.set(0, 0.6, 0);
  const y = 0.42 + 2.4 * Math.pow(1 - ease(lin(t, t0 + 0.1, t0 + 1.2)), 2);
  return (
    <>
      <Post cam={cam} env="warm" t={t} />
      <primitive object={tgt} />
      <hemisphereLight args={['#FFF1D6', '#8A5A2A', 0.7]} />
      <directionalLight target={tgt} position={[-3.5, 3.2, 2]} color="#FFE0A8" intensity={3.0} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} shadow-bias={-0.0004} shadow-radius={14} shadow-blurSamples={24} />
      <directionalLight target={tgt} position={[3, 2.5, -3]} color="#FFC890" intensity={1.4} />
      <mesh position={[-3.2, 2.2, -1.5]} rotation={[0, 0.9, 0]}>
        <planeGeometry args={[1.6, 2.4]} />
        <meshBasicMaterial color="#FFF3D0" toneMapped={false} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <mesh key={k} position={[-3.15, 1.2 + k * 0.38, -1.45]} rotation={[0, 0.9, 0]}>
          <planeGeometry args={[1.7, 0.12]} />
          <meshBasicMaterial color="#9C6A3C" />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[8, 64]} />
        <meshPhysicalMaterial color="#C98E52" roughness={0.25} clearcoat={1} clearcoatRoughness={0.1} />
      </mesh>
      <mesh position={[0, 4, -3]}>
        <planeGeometry args={[14, 8]} />
        <meshStandardMaterial color="#D9A066" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.62, 0.66, 0.3, 64]} />
        <meshPhysicalMaterial color="#E8B65A" metalness={0.85} roughness={0.22} clearcoat={1} onBeforeCompile={rim('#FFF0C0', 0.5)} customProgramCacheKey={() => 'gpod1'} />
      </mesh>
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.46, 0.48, 0.12, 64]} />
        <meshPhysicalMaterial color="#FFF4DC" roughness={0.15} clearcoat={1} />
      </mesh>
      <group position={[0, y, 0]} rotation={[0, Math.sin(t * 0.7) * 0.25, 0]}>
        <YouTube3D h={1.0} />
      </group>
      {/* centella leaves drifting (product's own motif) */}
      {Array.from({length: 10}, (_, i) => {
        const a = i * 2.4;
        const r = 0.75 + (i % 4) * 0.16;
        return (
          <mesh key={i} position={[Math.cos(a + t * 0.3) * r, 0.5 + ((i * 0.37 + t * 0.15) % 1.5), Math.sin(a + t * 0.3) * r * 0.6]} rotation={[t * 0.6 + i, i, t * 0.4]}>
            <circleGeometry args={[0.06 + (i % 3) * 0.02, 20]} />
            <meshPhysicalMaterial color="#6FC24A" roughness={0.4} side={THREE.DoubleSide} clearcoat={0.6} />
          </mesh>
        );
      })}
      {Array.from({length: 10}, (_, i) => {
        const a = i * 1.9 + 1;
        const r = 0.7 + (i % 3) * 0.2;
        return (
          <mesh key={`b${i}`} position={[Math.cos(a - t * 0.25) * r, 0.6 + ((i * 0.41 + t * 0.12) % 1.4), Math.sin(a - t * 0.25) * r * 0.6]}>
            <sphereGeometry args={[0.03 + (i % 3) * 0.012, 20, 14]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0} transmission={0.9} thickness={0.05} clearcoat={1} onBeforeCompile={rim('#FFE6A8', 0.9, 2)} customProgramCacheKey={() => 'bub'} />
          </mesh>
        );
      })}
    </>
  );
};

/* ---------- 2D helpers ---------- */
type Cam2 = {s: number; x: number; y: number; r: number};
const cam2 = (t: number, a: number, b: number, from: Partial<Cam2>, to: Partial<Cam2>): Cam2 => {
  const k = ease(lin(t, a, b));
  const g = (key: keyof Cam2, d: number) => (from[key] ?? d) + ((to[key] ?? d) - (from[key] ?? d)) * k;
  return {s: g('s', 1), x: g('x', 0), y: g('y', 0), r: g('r', 0)};
};
// Hawa = our Farah rig; optional pimples / dark marks drawn on the same 500×700 artboard
const F: React.FC<Partial<FarahProps> & {x?: number; y?: number; w?: number; spots?: number; marks?: number}> = ({x = 90, y = 420, w = 900, spots = 0, marks = 0, ...p}) => (
  <div style={{position: 'absolute', left: x, top: y, filter: 'drop-shadow(18px 14px 14px rgba(60,25,5,0.4))'}}>
    <Farah w={w} green {...p} />
    {(spots > 0 || marks > 0) && (
      <svg width={w} height={w * 1.4} viewBox="0 0 500 700" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {[[168, 300], [190, 318], [312, 296], [330, 322], [250, 228]].map(([cx, cy], i) => (
          <g key={i}>
            {spots > 0 && <circle cx={cx} cy={cy} r={6 * spots} fill="#E0636A" stroke="#B23A44" strokeWidth={1.5} opacity={spots} />}
            {marks > 0 && <circle cx={cx + 3} cy={cy + 2} r={7} fill="#7A4630" opacity={0.65 * marks} />}
          </g>
        ))}
      </svg>
    )}
  </div>
);
const Bubble: React.FC<{at: number; text: string; x: number; y: number}> = ({at, text, x, y}) => (
  <div style={{position: 'absolute', left: x, top: y}}>
    <Pop8 at={at}>
      <div style={{position: 'relative', background: '#FFFDF6', border: '6px solid #2B1D14', borderRadius: 40, padding: '22px 34px', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 50, color: '#2B1D14', boxShadow: '0 10px 20px rgba(0,0,0,0.35)', maxWidth: 820, lineHeight: 1.15}}>
        {text}
        <div style={{position: 'absolute', left: 80, bottom: -40, width: 0, height: 0, borderLeft: '22px solid transparent', borderRight: '22px solid transparent', borderTop: '40px solid #2B1D14'}} />
      </div>
    </Pop8>
  </div>
);
const Chips: React.FC<{items: [number, string, string][]; y: number}> = ({items, y}) => (
  <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap', padding: '0 40px'}}>
    {items.map(([at, txt, c]) => (
      <Pop8 key={txt} at={at}>
        <div style={{background: c, color: CREAM, fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 46, padding: '8px 22px', borderRadius: 14, border: `4px solid ${GOLD}`, boxShadow: '0 8px 14px rgba(0,0,0,0.4)'}}>{txt}</div>
      </Pop8>
    ))}
  </div>
);
const Flash: React.FC<{t: number; at: number; dur?: number; color?: string}> = ({t, at, dur = 0.35, color = '#FFFFFF'}) => {
  const u = (t - at) / dur;
  if (u < 0 || u > 1) return null;
  return <AbsoluteFill style={{background: color, opacity: 1 - u}} />;
};
const BigX: React.FC<{at: number; t: number; size?: number}> = ({at, t, size = 260}) => {
  const k = ease(lin(t, at, at + 0.35));
  if (k <= 0) return null;
  const L = size * 0.8 * k;
  return (
    <svg width={size} height={size} viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`} style={{overflow: 'visible', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.45))'}}>
      <circle r={size * 0.46} fill="none" stroke="#D8343E" strokeWidth={22} strokeDasharray={`${Math.PI * size * 0.92 * k} 9999`} />
      <line x1={-L / 2} y1={-L / 2} x2={L / 2} y2={L / 2} stroke="#D8343E" strokeWidth={24} strokeLinecap="round" />
    </svg>
  );
};
// sugary iced drink (teh ais style) with straw
const SweetDrink: React.FC<{t: number}> = ({t}) => (
  <svg width={360} height={520} viewBox="-180 -260 360 520" style={{overflow: 'visible'}}>
    <ellipse cx={0} cy={240} rx={140} ry={22} fill="#3A2410" opacity={0.3} />
    <path d="M-120 -170 L120 -170 L95 230 Q0 250 -95 230 Z" fill="#F2E3C8" opacity={0.55} stroke={INK8} strokeWidth={6} />
    <path d="M-112 -60 L112 -60 L96 222 Q0 240 -96 222 Z" fill="#D78A3C" stroke={INK8} strokeWidth={5} />
    {[[-50, -20], [30, 10], [-20, 60], [50, 90]].map(([x, y], i) => (
      <rect key={i} x={x - 26} y={y - 26 + Math.sin(t * 2 + i) * 4} width={52} height={52} rx={10} fill="#FFFFFF" opacity={0.55} stroke="#FFFFFF" strokeWidth={3} transform={`rotate(${15 * i} ${x} ${y})`} />
    ))}
    <rect x={40} y={-260} width={22} height={260} rx={10} fill="#E04A5A" stroke={INK8} strokeWidth={5} transform="rotate(12 50 -130)" />
    <text x={0} y={-90} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={44} fill={INK8}>GULA</text>
  </svg>
);
// phone screen with oily smudges wiped by a microfibre cloth
const PhoneWipe: React.FC<{t: number; a: number; b: number}> = ({t, a, b}) => {
  const k = ease(lin(t, a, b));
  return (
    <svg width={520} height={900} viewBox="0 0 520 900" style={{overflow: 'visible'}}>
      <defs>
        <clipPath id="scr">
          <rect x={40} y={40} width={440} height={820} rx={50} />
        </clipPath>
      </defs>
      <rect x={10} y={10} width={500} height={880} rx={70} fill="#2A2A35" stroke={INK8} strokeWidth={8} />
      <rect x={40} y={40} width={440} height={820} rx={50} fill="#BFD9F2" />
      <g clipPath="url(#scr)">
        <rect x={40} y={40} width={440} height={820} fill="url(#none)" />
        {[[140, 220, 60], [330, 340, 75], [200, 520, 90], [360, 640, 55], [160, 720, 50]].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.6} fill="#C9A35A" opacity={0.42} transform={`rotate(${i * 30} ${x} ${y})`} />
        ))}
        {/* wiped band reveals clean screen */}
        <rect x={40} y={40} width={440} height={820 * k} fill="#CFE6FA" />
        <circle cx={130} cy={150} r={12} fill="#FFFFFF" opacity={0.7 * k} />
      </g>
      <g transform={`translate(${260 + Math.sin(t * 14) * 70} ${40 + 820 * k})`}>
        <rect x={-210} y={-60} width={420} height={110} rx={30} fill="#7FB7E8" stroke={INK8} strokeWidth={6} />
        {[-150, -90, -30, 30, 90, 150].map((x) => (
          <line key={x} x1={x} y1={-50} x2={x} y2={40} stroke="#5E9BD0" strokeWidth={5} />
        ))}
      </g>
    </svg>
  );
};
// foam bubbles on cheeks (gentle cleanser)
const Foam: React.FC<{t: number; n?: number}> = ({t, n = 18}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    {Array.from({length: n}, (_, i) => {
      const u = (i * 0.37 + t * 0.25) % 1;
      const x = 300 + ((i * 97) % 480) + Math.sin(t * 2 + i) * 10;
      const y = 900 - u * 420;
      return <circle key={i} cx={x} cy={y} r={10 + (i % 4) * 7} fill="rgba(255,255,255,0.55)" stroke="#FFFFFF" strokeWidth={3} opacity={1 - u} />;
    })}
  </svg>
);

type Shot = {from: number; to: number; title: string; night?: boolean; draw: (t: number) => React.ReactNode};
const HOOK = '7 Tabiat Bebas Jerawat Sampai Raya';
const L = {
  hook: 0, kampung: 3.36, aunty: 5.58, ikut: 8.0, box: wt(4, 'nombor') - 0.1,
  h1: 12.0, h1b: 14.6, h2: 16.28, h3: 21.06, h3b: 24.5, h4: 25.66, h4b: wt(11, 'minum'), h5: 29.32, h6: 32.5, h6b: 35.8,
  cb: 37.12, hero: 39.82, ing: 43.26, ben: 49.5, cta: 54.24,
};
const SHOTS: Shot[] = [
  {
    from: 0,
    to: L.kampung,
    title: HOOK,
    draw: (t) => (
      <Shot8 cam={cam2(t, 0, L.kampung, {s: 1.0}, {s: 1.1, y: 20})}>
        <Layer d={0.3}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}><F expr="grin" poses={[{t: 0, h: 'wave'}]} talk /></Layer>
        <Layer d={1.5}><LivingFront /></Layer>
      </Shot8>
    ),
  },
  {
    from: L.kampung,
    to: L.aunty,
    title: HOOK,
    draw: (t) => (
      <Shot8 cam={cam2(t, L.kampung, L.aunty, {s: 1.15, x: -60}, {s: 1.0, x: 40})}>
        <Layer d={0.4}><Kampung /></Layer>
        <Rays x={0} y={600} w={300} h={500} color="#FFD79A" o={0.3} ang={12} />
        <Layer d={1}><F x={140} y={720} w={760} expr="smile" prop="bag" poses={[{t: 0, h: 'holdUp'}]} talk /></Layer>
      </Shot8>
    ),
  },
  {
    from: L.aunty,
    to: L.ikut,
    title: HOOK,
    draw: (t) => (
      <Shot8 cam={cam2(t, L.aunty, L.ikut, {s: 1.05}, {s: 1.18, y: 30})}>
        <Layer d={0.4}><Kampung /></Layer>
        <Layer d={1}><F x={60} y={640} w={960} aunty expr="curious" talk poses={[{t: 0, h: 'chin'}]} look={0.4} /></Layer>
        <Bubble at={L.aunty} text="Eh, Hawa buat apa muka makin bersih ni?" x={80} y={400} />
      </Shot8>
    ),
  },
  {
    from: L.ikut,
    to: L.box,
    title: 'Ikut Hawa',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.ikut, L.box, {s: 1.25, y: 120}, {s: 1.1, y: 40})}>
        <Layer d={0.3}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}><F expr={t > 9.3 ? 'wink' : 'smile'} talk poses={[{t: 0, h: 'down'}, {t: 9.3, h: 'point'}]} /></Layer>
        <Layer d={1.5}><LivingFront /></Layer>
      </Shot8>
    ),
  },
  {
    from: L.box,
    to: L.h1,
    title: 'Nombor 7?',
    draw: (t) => {
      const open = ease(lin(t, L.box + 0.15, L.box + 0.7));
      return (
        <Shot8 cam={cam2(t, L.box, L.h1, {s: 1.0}, {s: 1.22, y: 60})}>
          <Layer d={0.3}><LivingRoom /></Layer>
          <Rays x={0} y={300} w={400} h={760} />
          <Layer d={1}>
            <div style={{position: 'absolute', left: 430, top: 700 - open * 140, opacity: open}}>
              <TubePhoto src={TUBE} h={470} blur={16} />
            </div>
            <div style={{position: 'absolute', left: 540, top: 1030}}>
              <svg width={1} height={1} style={{overflow: 'visible'}}>
                <g transform="scale(2.3)">
                  <Box7 open={open} green />
                </g>
              </svg>
            </div>
          </Layer>
          <Badge8 at={L.box + 0.5} text="NOMBOR 7?" y={1500} />
        </Shot8>
      );
    },
  },
  /* #1 don't pop pimples */
  {
    from: L.h1,
    to: L.h1b,
    title: 'Jangan Picit',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.h1, L.h1b, {s: 1.05, x: 30}, {s: 1.2, x: -20, y: 80})}>
        <Layer d={0.3}><Vanity8 /></Layer>
        <Rays x={-30} y={240} w={300} h={720} />
        <Layer d={1}><F x={40} y={330} w={1000} expr={t > wt(5, 'jangan') ? 'shock' : 'curious'} spots={1} poses={[{t: 0, h: 'down'}, {t: 12.3, h: 'cheek'}]} /></Layer>
        <div style={{position: 'absolute', left: 560, top: 640}}>
          <BigX at={wt(5, 'jangan')} t={t} />
        </div>
        <Badge8 at={wt(5, 'tangan')} text="TANGAN ✕" y={1160} />
      </Shot8>
    ),
  },
  {
    from: L.h1b,
    to: L.h2,
    title: 'Jangan Picit',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.h1b, L.h2, {s: 1.9, x: 40, y: 520}, {s: 1.7, x: 20, y: 470})}>
        <Layer d={0.3}><Vanity8 /></Layer>
        <Layer d={1}><F x={40} y={330} w={1000} expr="neutral" marks={ease(lin(t, L.h1b + 0.2, L.h1b + 1.0))} spots={1 - ease(lin(t, L.h1b, L.h1b + 0.8))} poses={[{t: 0, h: 'down'}]} /></Layer>
        <Badge8 at={wt(6, 'parut')} text="PARUT GELAP" y={1180} />
      </Shot8>
    ),
  },
  /* #2 pillowcase */
  {
    from: L.h2,
    to: L.h3,
    title: 'Tukar Sarung Bantal',
    draw: (t) => {
      const sw = wt(7, 'seminggu') - 0.2;
      const fresh = t > sw ? 1 : 0;
      const whip = Math.sin(Math.PI * lin(t, sw - 0.13, sw + 0.14));
      return (
        <Shot8 cam={cam2(t, L.h2, L.h3, {s: 1.0}, {s: 1.12})}>
          <Layer d={0.3}><DayBed fresh={fresh} /></Layer>
          <Rays x={-20} y={260} w={360} h={600} color="#FFF3D2" o={0.35} />
          <Layer d={1}>
            <div style={{position: 'absolute', left: 260 + whip * 700, top: 860, filter: whip > 0.05 ? `blur(${whip * 20}px)` : undefined}}><Pillow fresh={fresh} /></div>
          </Layer>
          <Badge8 at={sw} text="SEMINGGU SEKALI" y={1180} />
          {fresh > 0 && <Chips items={[[wt(8, 'minyak'), 'MINYAK ✕', '#6B4A2A'], [wt(8, 'kotoran'), 'KOTORAN ✕', '#6B4A2A']]} y={640} />}
        </Shot8>
      );
    },
  },
  /* #3 wash face twice */
  {
    from: L.h3,
    to: L.h3b,
    title: 'Cuci Muka 2× Sehari',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.h3, L.h3b, {s: 1.1, x: -30}, {s: 1.0, x: 30})}>
        <Layer d={0.3}><Vanity8 /></Layer>
        <Rays x={-30} y={240} w={300} h={720} />
        <Layer d={1}><F x={40} y={330} w={1000} expr="bliss" poses={[{t: 0, h: 'pat'}]} /></Layer>
        <Foam t={t} />
        <Chips items={[[wt(9, 'dua'), 'PAGI ☀', '#B07A1E'], [wt(9, 'kali') + 0.2, 'MALAM ☾', '#3D4F8F']]} y={1120} />
        <Badge8 at={wt(9, 'pencuci')} text="PENCUCI LEMBUT" y={1260} color="#2F5D46" />
      </Shot8>
    ),
  },
  {
    from: L.h3b,
    to: L.h4,
    title: 'Cuci Muka 2× Sehari',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.h3b, L.h4, {s: 1.35, y: 200}, {s: 1.25, y: 160})}>
        <Layer d={0.3}><Vanity8 /></Layer>
        <Layer d={1}><F x={40} y={330} w={1000} expr="smile" poses={[{t: 0, h: 'pat'}]} /></Layer>
        <Foam t={t} n={10} />
        <Badge8 at={L.h3b + 0.05} text="JANGAN SENTAL KASAR" y={1180} />
      </Shot8>
    ),
  },
  /* #4 less sugar, more water */
  {
    from: L.h4,
    to: L.h4b,
    title: 'Kurang Air Manis',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.h4, L.h4b, {s: 1.0, r: -2}, {s: 1.12, r: 2})}>
        <Layer d={0.2}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}>
          <div style={{position: 'absolute', left: 360, top: 560}}><SweetDrink t={t} /></div>
          <div style={{position: 'absolute', left: 410, top: 680}}><BigX at={wt(11, 'kurang')} t={t} size={280} /></div>
        </Layer>
      </Shot8>
    ),
  },
  {
    from: L.h4b,
    to: L.h5,
    title: 'Minum Air Kosong',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.h4b, L.h5, {s: 1.0, x: 50}, {s: 1.12, x: -20})}>
        <Layer d={0.3}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}><F x={-40} y={500} w={760} expr={t > L.h4b + 0.5 ? 'bliss' : 'smile'} prop="glass" poses={[{t: 0, h: 'down'}, {t: L.h4b + 0.3, h: 'drink'}]} /></Layer>
        <Layer d={1.2}>
          <div style={{position: 'absolute', left: 640, top: 700}}><Bottle8 fill={0.15 + 0.75 * ease(lin(t, L.h4b, L.h5 - 0.2))} /></div>
        </Layer>
        <Badge8 at={wt(11, 'cukup')} text="CUKUP SEPANJANG HARI" y={1200} size={48} />
      </Shot8>
    ),
  },
  /* #5 wipe phone screen */
  {
    from: L.h5,
    to: L.h6,
    title: 'Lap Skrin Telefon',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.h5, L.h6, {s: 1.1, r: -4}, {s: 1.0, r: 3})}>
        <Layer d={0.3}><div style={{position: 'absolute', inset: 0, filter: 'blur(8px)'}}><MorningRoom /></div></Layer>
        <Rays x={40} y={300} w={520} h={720} color="#FFF4D0" o={0.4} />
        <Layer d={1}>
          <div style={{position: 'absolute', left: 280, top: 420, transform: 'rotate(-6deg)'}}><PhoneWipe t={t} a={wt(12, 'lap') + 0.2} b={wt(12, 'tekap')} /></div>
        </Layer>
        <Badge8 at={wt(12, 'tekap')} text="SEBELUM TEKAP PIPI" y={1240} />
      </Shot8>
    ),
  },
  /* #6 weekly photo, same light */
  {
    from: L.h6,
    to: L.h6b,
    title: 'Gambar Tiap Minggu',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.h6, L.h6b, {s: 1.0, x: 30}, {s: 1.12, x: -30})}>
        <Layer d={0.3}><MorningRoom /></Layer>
        <Rays x={40} y={300} w={520} h={720} color="#FFF4D0" o={0.4} />
        <Layer d={1}><F expr="grin" prop="phone" poses={[{t: 0, h: 'phone'}]} look={0.5} /></Layer>
        <Badge8 at={wt(13, 'cahaya')} text="CAHAYA SAMA" y={1120} />
      </Shot8>
    ),
  },
  {
    from: L.h6b,
    to: L.cb,
    title: 'Senang Nampak Beza',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.h6b, L.cb, {s: 1.1}, {s: 1.0})}>
        <Layer d={0.2}><MorningRoom /></Layer>
        <Layer d={1}>
          <div style={{position: 'absolute', left: 240, top: 420}}><PhoneGrid t={t} t0={L.h6b + 0.06} /></div>
        </Layer>
      </Shot8>
    ),
  },
  /* callback */
  {
    from: L.cb,
    to: L.hero,
    title: 'Masih Ingat?',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.cb, L.hero, {s: 1.0}, {s: 1.15, y: 60})}>
        <Layer d={0.3}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}><F expr={t > 39.24 ? 'grin' : 'wink'} prop={t > 39.24 ? 'boxOpen' : 'box7'} poses={[{t: 0, h: 'hold'}]} talk /></Layer>
        <Layer d={1.5}><LivingFront /></Layer>
      </Shot8>
    ),
  },
  /* #7 3D hero */
  {from: L.hero, to: L.ing, title: 'Y.O.U AcnePlus', draw: () => null},
  /* ingredients — exactly as the VO says */
  {
    from: L.ing,
    to: L.ben,
    title: 'Spot Care Pro Serum',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.ing, L.ben, {s: 1.0}, {s: 1.1})}>
        <Layer d={0.3}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}>
          <div style={{position: 'absolute', left: 380, top: 430}}><TubePhoto src={TUBE} h={720} rot={-4} /></div>
        </Layer>
        <Chips items={[[wt(18, '4'), '4% NIACINAMIDE', '#3F8F26'], [wt(19, '4d'), 'CENTELLA', '#2F5D46']]} y={1170} />
        <Chips items={[[wt(20, 'acnextract'), 'ACNEXTRACT™', BURG], [wt(20, '6'), '6 TINDAKAN ANTI-JERAWAT', '#B07A1E']]} y={1290} />
      </Shot8>
    ),
  },
  /* benefits: Hawa dabs it on a spot */
  {
    from: L.ben,
    to: L.cta,
    title: 'Titik Pada Jerawat',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.ben, L.cta, {s: 1.2, y: 120}, {s: 1.08, y: 40})}>
        <Layer d={0.3}><Vanity8 /></Layer>
        <Rays x={-30} y={240} w={300} h={720} />
        <Layer d={1}><F x={40} y={330} w={1000} expr="bliss" prop="tubeG" spots={1 - 0.6 * ease(lin(t, L.ben + 1, L.cta))} poses={[{t: 0, h: 'cheek'}]} /></Layer>
        <Chips
          items={[
            [wt(21, 'unclog'), 'UNCLOG PORES', '#2F5D46'],
            [wt(21, 'kurangkan'), 'KURANG MINYAK', '#6B4A2A'],
            [wt(22, 'tenangkan'), 'TENANGKAN KULIT', '#3F8F26'],
            [wt(22, 'kuatkan'), 'KUATKAN SKIN BARRIER', BURG],
          ]}
          y={1100}
        />
      </Shot8>
    ),
  },
  /* CTA */
  {
    from: L.cta,
    to: HAWA8_S + 1,
    title: 'Kau Nak Mula Nombor Berapa?',
    draw: (t) => (
      <Shot8 cam={cam2(t, L.cta, HAWA8_S, {s: 1.12, y: 40}, {s: 1.0, y: 0})}>
        <Layer d={0.3}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}>
          <F x={-60} y={480} w={820} expr="grin" talk={t < 57.7} poses={[{t: 0, h: 'wave'}, {t: wt(24, 'tekan'), h: 'pointDown'}]} />
          <div style={{position: 'absolute', left: 680, top: 560}}><TubePhoto src={TUBE} h={720} rot={4} /></div>
        </Layer>
        <Layer d={1.5}><LivingFront /></Layer>
        <div style={{position: 'absolute', left: 620, top: 1290}}>
          <Pop8 at={wt(24, 'tekan')}><BeliBag size={250} /></Pop8>
        </div>
        <div style={{position: 'absolute', left: 870, top: 1370}}>
          <Pop8 at={wt(24, 'tekan') + 0.1}><DownArrow /></Pop8>
        </div>
      </Shot8>
    ),
  },
];

const DIA: [number, number][] = [
  [L.h1, 1],
  [L.h2, 2],
  [L.h3, 3],
  [L.h4, 4],
  [L.h5, 5],
  [L.h6, 6],
  [L.hero, 7],
];
const SFX: [string, number, number][] = [
  ['sfx3', L.box + 0.3, 0.4], // box pops open
  ...DIA.map(([at]) => ['sfx3', at, 0.28] as [string, number, number]), // progress tick
  ['sfx3', L.h6b, 0.35], // selfie flash
  ['sfx4', L.hero, 0.45], // hero reveal
  ['sfx3', wt(24, 'tekan'), 0.7], // beg kuning
];

export const Hawa8Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  const shot = SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];
  let active = 0;
  let changedAt = -9;
  for (const [at, n] of DIA)
    if (t >= at) {
      active = n;
      changedAt = at;
    }
  const texOk = useYouTex();
  const hero = shot.from === L.hero;
  const fade = interpolate(t, [0, 0.25], [1, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#2B1D14', overflow: 'hidden'}}>
      {hero ? (
        texOk && <ThreeCanvas width={width} height={height} camera={{fov: 38, position: [0, 1, 2.6], near: 0.05, far: 100}} gl={{antialias: true, preserveDrawingBuffer: true}}>
          <Hero3D t={t} t0={L.hero} />
        </ThreeCanvas>
      ) : (
        shot.draw(t)
      )}
      {!hero && <Motes n={22} />}
      <Finish night={shot.night} warm={hero ? 0.6 : 1} />
      <Flash t={t} at={L.h6b} color="#FFFFFF" />
      <Flash t={t} at={39.24} color="#FFF1C8" dur={0.4} />
      <Flash t={t} at={L.hero} color="#FFE6B0" dur={0.3} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(30,14,4,0.55) 0%, rgba(30,14,4,0) 22%)'}} />
      <Title8 text={shot.title} />
      <Diamonds active={t >= L.cta ? 7 : active} all={t >= L.cta} t={t} changedAt={changedAt} />
      {hero && <Badge8 at={L.hero + 0.6} text="Y.O.U ACNEPLUS SPOT CARE PRO SERUM" y={1250} size={38} />}
      {t >= L.ing && t < L.cta && <Micro text="Kesan berbeza bagi setiap individu" />}
      <Caption8 t={t} words={words} y={t > 57 ? 1560 : 1400} />
      {watermark && (
        <div style={{transform: 'translateY(-34px) scale(0.85)'}}>
          <Handle3 text={watermark} opacity={watermarkOpacity} />
        </div>
      )}
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile('hawa8/voice.mp3')} />
      {SFX.map(([s, at, v], i) => (
        <Sequence key={i} from={Math.round(at * 30)} durationInFrames={90}>
          <Audio src={staticFile(`alltou/${s}.mp3`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
