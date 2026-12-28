// Glow8 — Style 8 (Golden Listicle Hybrid): "7 Tabiat Kulit Glass Skin Sampai Raya" with Farah (our own
// 2D cel-shaded character), mystery box open loop for #7, diamond progress bar, golden-hour grade, product #7 =
// Skintific PDRN Peel Off Mask (real pack photo + 3D hero). No live-action clips were provided, so the
// "live-action" beats are illustrated. No sold counts / ratings / reviews (none given, VO doesn't claim any).
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {Farah, FarahProps, Box7} from './g8/Farah';
import {Badge8, Caption8, Diamonds, Finish, GOLD, CREAM, BURG, Layer, Micro, Motes, Pop8, Shot8, Title8} from './g8/ui8';
import {Bottle8, Clock8, DayBed, FlatLay, Kampung, KitFlat, LivingFront, LivingRoom, MorningRoom, NightRoom, PhoneGrid, Pillow, Rays, Timer8, TubePhoto, Vanity8, Weather} from './g8/sets8';
import {camPath, Key, Post} from './s5/world5';
import {Tube3D, rim} from './s5/pdrn5';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';
import captions from './captions-glow8.json';

export const GLOW8_S = 72.3;
type Word = {text: string; start: number; end: number; line: number};
const words = captions as Word[];
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (k: number) => k * k * (3 - 2 * k);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/* ---------- 3D hero: golden podium in a warm studio, key light from a window on the left ---------- */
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
        [t0 + 2.2, [-0.6, 1.0, 3.25], [0, 0.82, 0], 38],
        [t0 + 4.4, [0.85, 1.05, 3.0], [0, 0.85, 0], 37],
      ] as Key[]),
    [t0],
  );
  const cam = path(t);
  const tgt = React.useMemo(() => new THREE.Object3D(), []);
  tgt.position.set(0, 0.6, 0);
  const y = 0.42 + 2.4 * Math.pow(1 - ease(lin(t, t0 + 0.1, t0 + 1.4)), 2);
  return (
    <>
      <Post cam={cam} env="warm" t={t} />
      <primitive object={tgt} />
      <hemisphereLight args={['#FFF1D6', '#8A5A2A', 0.7]} />
      <directionalLight target={tgt} position={[-3.5, 3.2, 2]} color="#FFE0A8" intensity={3.0} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} shadow-bias={-0.0004} shadow-radius={14} shadow-blurSamples={24} />
      <directionalLight target={tgt} position={[3, 2.5, -3]} color="#FFC890" intensity={1.4} />
      {/* window the key light comes through (visible, out of focus) */}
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
      {/* golden podium */}
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.62, 0.66, 0.3, 64]} />
        <meshPhysicalMaterial color="#E8B65A" metalness={0.85} roughness={0.22} clearcoat={1} onBeforeCompile={rim('#FFF0C0', 0.5)} customProgramCacheKey={() => 'gpod1'} />
      </mesh>
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.46, 0.48, 0.12, 64]} />
        <meshPhysicalMaterial color="#FFF4DC" roughness={0.15} clearcoat={1} />
      </mesh>
      <group position={[0, y, 0]} rotation={[0, Math.sin(t * 0.7) * 0.25, 0]}>
        <Tube3D h={1.0} />
      </group>
      {/* floating bubbles */}
      {Array.from({length: 16}, (_, i) => {
        const a = i * 2.4;
        const r = 0.7 + (i % 4) * 0.18;
        return (
          <mesh key={i} position={[Math.cos(a + t * 0.3) * r, 0.5 + ((i * 0.37 + t * 0.15) % 1.6), Math.sin(a + t * 0.3) * r * 0.6]}>
            <sphereGeometry args={[0.03 + (i % 3) * 0.015, 20, 14]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0} transmission={0.9} thickness={0.05} clearcoat={1} onBeforeCompile={rim('#FFE6A8', 0.9, 2)} customProgramCacheKey={() => 'bub'} />
          </mesh>
        );
      })}
    </>
  );
};

/* ---------- shots ---------- */
type Cam2 = {s: number; x: number; y: number; r: number};
const cam2 = (t: number, a: number, b: number, from: Partial<Cam2>, to: Partial<Cam2>): Cam2 => {
  const k = ease(lin(t, a, b));
  const g = (key: keyof Cam2, d: number) => (from[key] ?? d) + ((to[key] ?? d) - (from[key] ?? d)) * k;
  return {s: g('s', 1), x: g('x', 0), y: g('y', 0), r: g('r', 0)};
};
const F: React.FC<Partial<FarahProps> & {x?: number; y?: number; w?: number}> = ({x = 90, y = 420, w = 900, ...p}) => (
  <div style={{position: 'absolute', left: x, top: y, filter: 'drop-shadow(18px 14px 14px rgba(60,25,5,0.4))'}}>
    <Farah w={w} {...p} />
  </div>
);
const Bubble: React.FC<{at: number; text: string; x: number; y: number}> = ({at, text, x, y}) => (
  <div style={{position: 'absolute', left: x, top: y}}>
    <Pop8 at={at}>
      <div style={{position: 'relative', background: '#FFFDF6', border: '6px solid #2B1D14', borderRadius: 40, padding: '22px 36px', fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 56, color: '#2B1D14', boxShadow: '0 10px 20px rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>
        {text}
        <div style={{position: 'absolute', left: 80, bottom: -40, width: 0, height: 0, borderLeft: '22px solid transparent', borderRight: '22px solid transparent', borderTop: '40px solid #2B1D14'}} />
      </div>
    </Pop8>
  </div>
);
const Orb2D: React.FC<{c: string; size: number}> = ({c, size}) => (
  <div style={{width: size, height: size, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #FFFFFF 0%, ${c} 45%, ${c} 70%, rgba(0,0,0,0.15) 100%)`, border: '5px solid #2B1D14', boxShadow: `0 0 40px ${c}`}} />
);
const Chips: React.FC<{items: [number, string, string][]; y: number}> = ({items, y}) => (
  <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap', padding: '0 40px'}}>
    {items.map(([at, txt, c]) => (
      <Pop8 key={txt} at={at}>
        <div style={{background: c, color: CREAM, fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontSize: 48, padding: '8px 24px', borderRadius: 14, border: `4px solid ${GOLD}`, boxShadow: '0 8px 14px rgba(0,0,0,0.4)'}}>{txt}</div>
      </Pop8>
    ))}
  </div>
);
const Flash: React.FC<{t: number; at: number; dur?: number; color?: string}> = ({t, at, dur = 0.35, color = '#FFFFFF'}) => {
  const u = (t - at) / dur;
  if (u < 0 || u > 1) return null;
  return <AbsoluteFill style={{background: color, opacity: 1 - u}} />;
};

type Shot = {from: number; to: number; title: string; night?: boolean; draw: (t: number) => React.ReactNode};
const HOOK = '7 Tabiat Glass Skin Sampai Raya';
const SHOTS: Shot[] = [
  {
    from: 0,
    to: 2.76,
    title: HOOK,
    draw: (t) => (
      <Shot8 cam={cam2(t, 0, 2.76, {s: 1.0}, {s: 1.1, y: 20})}>
        <Layer d={0.3}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}><F expr="grin" poses={[{t: 0, h: 'wave'}]} talk /></Layer>
        <Layer d={1.5}><LivingFront /></Layer>
      </Shot8>
    ),
  },
  {
    from: 2.76,
    to: 5.18,
    title: HOOK,
    draw: (t) => (
      <Shot8 cam={cam2(t, 2.76, 5.18, {s: 1.15, x: -60}, {s: 1.0, x: 40})}>
        <Layer d={0.4}><Kampung /></Layer>
        <Rays x={0} y={600} w={300} h={500} color="#FFD79A" o={0.3} ang={12} />
        <Layer d={1}><F x={140} y={720} w={760} expr="smile" prop="bag" poses={[{t: 0, h: 'holdUp'}]} talk /></Layer>
      </Shot8>
    ),
  },
  {
    from: 5.18,
    to: 6.88,
    title: HOOK,
    draw: (t) => (
      <Shot8 cam={cam2(t, 5.18, 6.88, {s: 1.05}, {s: 1.18, y: 30})}>
        <Layer d={0.4}><Kampung /></Layer>
        <Layer d={1}><F x={60} y={640} w={960} aunty expr="curious" talk poses={[{t: 0, h: 'chin'}]} look={0.4} /></Layer>
        <Bubble at={5.18} text="Eh, Farah pakai apa ni?" x={120} y={440} />
      </Shot8>
    ),
  },
  {
    from: 6.88,
    to: 8.96,
    title: 'Ikut Farah',
    draw: (t) => (
      <Shot8 cam={cam2(t, 6.88, 8.96, {s: 1.25, y: 120}, {s: 1.1, y: 40})}>
        <Layer d={0.3}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}><F expr={t > 7.7 ? 'wink' : 'smile'} talk poses={[{t: 0, h: 'down'}, {t: 7.75, h: 'point'}]} /></Layer>
        <Layer d={1.5}><LivingFront /></Layer>
      </Shot8>
    ),
  },
  {
    from: 8.96,
    to: 10.98,
    title: 'Nombor 7?',
    draw: (t) => {
      const open = ease(lin(t, 9.1, 9.7));
      return (
        <Shot8 cam={cam2(t, 8.96, 10.98, {s: 1.0}, {s: 1.22, y: 60})}>
          <Layer d={0.3}><LivingRoom /></Layer>
          <Rays x={0} y={300} w={400} h={760} />
          <Layer d={1}>
            <div style={{position: 'absolute', left: 340, top: 760 - open * 120, opacity: open}}>
              <TubePhoto h={430} blur={16} />
            </div>
            <div style={{position: 'absolute', left: 540, top: 1030}}>
              <svg width={1} height={1} style={{overflow: 'visible'}}>
                <g transform="scale(2.3)">
                  <Box7 open={open} />
                </g>
              </svg>
            </div>
          </Layer>
          <Badge8 at={9.66} text="NOMBOR 7?" y={1500} />
        </Shot8>
      );
    },
  },
  /* #1 sleep */
  {
    from: 10.98,
    to: 13.7,
    title: 'Tidur Ikut Waktu',
    night: true,
    draw: (t) => (
      <Shot8 cam={cam2(t, 10.98, 13.7, {s: 1.0, x: 40}, {s: 1.12, x: -30})}>
        <Layer d={0.3}><NightRoom /></Layer>
        <Layer d={1}>
          <div style={{position: 'absolute', left: 60, top: 980, width: 960, height: 520}}>
            <div style={{position: 'absolute', left: 30, top: 60, width: 420, height: 230, borderRadius: 110, background: '#EDE6F7', border: '6px solid #2B1D14'}} />
            <div style={{position: 'absolute', left: 40, top: -330, transform: 'rotate(-78deg)', transformOrigin: '50% 50%'}}>
              <Farah w={520} expr="sleep" />
            </div>
            <div style={{position: 'absolute', left: 300, top: 150, width: 720, height: 420, borderRadius: '80px 40px 30px 30px', background: 'linear-gradient(160deg, #6F86C9, #3D4F8F)', border: '6px solid #2B1D14'}} />
            <div style={{position: 'absolute', left: 300, top: 150, width: 720, height: 60, borderRadius: '80px 40px 0 0', background: '#93A6E0', border: '6px solid #2B1D14'}} />
          </div>
          {[0, 1, 2].map((k) => {
            const u = (t * 0.7 + k * 0.33) % 1;
            return <div key={k} style={{position: 'absolute', left: 420 + u * 120 + k * 10, top: 900 - u * 220, fontFamily: "'DM Serif Display', serif", fontSize: 60 + k * 14, color: CREAM, opacity: 1 - u}}>z</div>;
          })}
        </Layer>
      </Shot8>
    ),
  },
  {
    from: 13.7,
    to: 15.4,
    title: 'Tidur Ikut Waktu',
    night: true,
    draw: (t) => (
      <Shot8 cam={cam2(t, 13.7, 15.4, {s: 1.3}, {s: 1.05})}>
        <Layer d={0.2}><NightRoom /></Layer>
        <Layer d={1}>
          <div style={{position: 'absolute', left: 330, top: 640}}><Clock8 t={t} /></div>
        </Layer>
        <Badge8 at={13.75} text="7–9 JAM" y={1140} size={72} />
      </Shot8>
    ),
  },
  /* #2 sunscreen */
  {
    from: 15.4,
    to: 17.86,
    title: 'Sunscreen Pagi',
    draw: (t) => (
      <Shot8 cam={cam2(t, 15.4, 17.86, {s: 1.15, x: -40}, {s: 1.0, x: 30})}>
        <Layer d={0.3}><MorningRoom /></Layer>
        <Rays x={40} y={300} w={520} h={720} color="#FFF4D0" o={0.4} />
        <Layer d={1}><F expr="smile" prop="sunscreen" poses={[{t: 0, h: 'cheek'}]} lightFrom="left" /></Layer>
      </Shot8>
    ),
  },
  {
    from: 17.86,
    to: 19.66,
    title: 'Sunscreen Pagi',
    draw: (t) => {
      const cloud = ease(lin(t, 17.9, 18.5));
      return (
        <Shot8 cam={cam2(t, 17.86, 19.66, {s: 1.0}, {s: 1.1})}>
          <Layer d={0.3}><MorningRoom cloud={cloud} /></Layer>
          <Layer d={1}>
            <div style={{position: 'absolute', left: 280, top: 560}}><Weather cloud={cloud} t={t} /></div>
          </Layer>
          <Badge8 at={18.42} text="MENDUNG PUN PAKAI" y={1050} />
        </Shot8>
      );
    },
  },
  /* #3 water */
  {
    from: 19.66,
    to: 22.52,
    title: 'Minum Air Kosong',
    draw: (t) => (
      <Shot8 cam={cam2(t, 19.66, 22.52, {s: 1.0, x: 50}, {s: 1.12, x: -20})}>
        <Layer d={0.3}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}><F expr={t > 20.4 ? 'bliss' : 'smile'} prop="glass" poses={[{t: 0, h: 'down'}, {t: 20.2, h: 'drink'}]} /></Layer>
        <Layer d={1.5}><LivingFront /></Layer>
      </Shot8>
    ),
  },
  {
    from: 22.52,
    to: 24.46,
    title: 'Minum Air Kosong',
    draw: (t) => (
      <Shot8 cam={cam2(t, 22.52, 24.46, {s: 1.05, r: -1}, {s: 1.15, r: 1})}>
        <Layer d={0.2}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}>
          <div style={{position: 'absolute', left: 390, top: 560}}><Bottle8 fill={0.15 + 0.75 * ease(lin(t, 22.6, 24.2))} /></div>
        </Layer>
        <Badge8 at={23.46} text="SEGAR DARI DALAM" y={1180} />
      </Shot8>
    ),
  },
  /* #4 food: overhead flat lay then Farah chewing */
  {
    from: 24.46,
    to: 27.88,
    title: 'Protein + Sayur',
    draw: (t) => (
      <Shot8 cam={cam2(t, 24.46, 27.88, {s: 1.05, r: -4}, {s: 1.2, r: 4})}>
        <Layer d={1}><FlatLay bite={ease(lin(t, 26.6, 27.4))} /></Layer>
        <Chips items={[[25.75, 'PROTEIN', BURG], [26.48, 'SAYUR', '#2F5D46']]} y={1500} />
      </Shot8>
    ),
  },
  {
    from: 27.88,
    to: 29.38,
    title: 'Protein + Sayur',
    draw: (t) => (
      <Shot8 cam={cam2(t, 27.88, 29.38, {s: 1.2, y: 80}, {s: 1.1, y: 40})}>
        <Layer d={0.3}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}><F expr="bliss" prop="spoon" poses={[{t: 0, h: 'chin'}]} /></Layer>
        <Badge8 at={28.66} text="KULIT PUN PERLU NUTRISI" y={1120} size={46} />
      </Shot8>
    ),
  },
  /* #5 pillowcase A/B */
  {
    from: 29.38,
    to: 34.2,
    title: 'Tukar Sarung Bantal',
    draw: (t) => {
      const fresh = t > 31.62 ? 1 : 0;
      const whip = Math.sin(Math.PI * lin(t, 31.45, 31.8));
      return (
        <Shot8 cam={cam2(t, 29.38, 34.2, {s: 1.0}, {s: 1.12})}>
          <Layer d={0.3}><DayBed fresh={fresh} /></Layer>
          <Rays x={-20} y={260} w={360} h={600} color="#FFF3D2" o={0.35} />
          <Layer d={1}>
            <div style={{position: 'absolute', left: 260 + whip * 700, top: 860, filter: whip > 0.05 ? `blur(${whip * 20}px)` : undefined}}><Pillow fresh={fresh} /></div>
          </Layer>
          <Badge8 at={31.15} text="SEMINGGU SEKALI" y={1180} />
          {fresh > 0 && <Chips items={[[32.18, 'MINYAK ✕', '#6B4A2A'], [32.65, 'KOTORAN ✕', '#6B4A2A']]} y={640} />}
        </Shot8>
      );
    },
  },
  /* #6 weekly selfie */
  {
    from: 34.2,
    to: 37.68,
    title: 'Gambar Tiap Minggu',
    draw: (t) => (
      <Shot8 cam={cam2(t, 34.2, 37.68, {s: 1.0, x: 30}, {s: 1.12, x: -30})}>
        <Layer d={0.3}><MorningRoom /></Layer>
        <Rays x={40} y={300} w={520} h={720} color="#FFF4D0" o={0.4} />
        <Layer d={1}><F expr="grin" prop="phone" poses={[{t: 0, h: 'phone'}]} look={0.5} /></Layer>
        <Badge8 at={36.49} text="CAHAYA YANG SAMA" y={1120} />
      </Shot8>
    ),
  },
  {
    from: 37.68,
    to: 39.06,
    title: 'Gambar Tiap Minggu',
    draw: (t) => (
      <Shot8 cam={cam2(t, 37.68, 39.06, {s: 1.1}, {s: 1.0})}>
        <Layer d={0.2}><MorningRoom /></Layer>
        <Layer d={1}>
          <div style={{position: 'absolute', left: 240, top: 420}}><PhoneGrid t={t} t0={37.75} /></div>
        </Layer>
      </Shot8>
    ),
  },
  /* callback */
  {
    from: 39.06,
    to: 41.84,
    title: 'Masih Ingat?',
    draw: (t) => (
      <Shot8 cam={cam2(t, 39.06, 41.84, {s: 1.0}, {s: 1.15, y: 60})}>
        <Layer d={0.3}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}><F expr={t > 41.2 ? 'grin' : 'wink'} prop={t > 41.2 ? 'boxOpen' : 'box7'} poses={[{t: 0, h: 'hold'}]} talk /></Layer>
        <Layer d={1.5}><LivingFront /></Layer>
      </Shot8>
    ),
  },
  /* #7 3D hero */
  {
    from: 41.84,
    to: 46.14,
    title: 'Peel Off Mask',
    draw: () => null, // 3D canvas drawn separately
  },
  {
    from: 46.14,
    to: 48.7,
    title: 'Peel Off Mask',
    draw: (t) => (
      <Shot8 cam={cam2(t, 46.14, 48.7, {s: 1.05}, {s: 1.15})}>
        <Layer d={0.3}><Vanity8 /></Layer>
        <Rays x={-30} y={240} w={300} h={720} />
        <Layer d={1}>
          <div style={{position: 'absolute', left: 180, top: 520}}><TubePhoto h={760} rot={-6} /></div>
          <div style={{position: 'absolute', left: 560, top: 640}}><KitFlat /></div>
        </Layer>
        <Badge8 at={47.41} text="+ BERUS SILIKON LEMBUT" y={1250} size={48} />
      </Shot8>
    ),
  },
  /* apply: avoid eyes / brows / lips */
  {
    from: 48.7,
    to: 51.54,
    title: 'Sapu Rata',
    draw: (t) => (
      <Shot8 cam={cam2(t, 48.7, 51.54, {s: 1.0, y: 0}, {s: 1.12, y: 40})}>
        <Layer d={0.3}><Vanity8 /></Layer>
        <Rays x={-30} y={240} w={300} h={720} />
        <Layer d={1}><F x={40} y={330} w={1000} expr="smile" prop="brush" mask={lin(t, 48.8, 50.6)} poses={[{t: 0, h: 'brush'}]} /></Layer>
        <Chips items={[[49.62, 'ELAK', '#2B1D14'], [49.84, 'MATA', BURG], [50.47, 'KENING', BURG], [50.97, 'BIBIR', BURG]]} y={330} />
      </Shot8>
    ),
  },
  /* hydro-cool */
  {
    from: 51.54,
    to: 54.48,
    title: 'Terus Rasa Sejuk',
    draw: (t) => (
      <Shot8 cam={cam2(t, 51.54, 54.48, {s: 1.15, y: 60}, {s: 1.05, y: 0})}>
        <Layer d={0.3}><Vanity8 /></Layer>
        <Rays x={-30} y={240} w={300} h={720} />
        <Layer d={1}><F x={40} y={330} w={1000} expr="bliss" mask={1} frost={lin(t, 51.7, 52.3)} poses={[{t: 0, h: 'down'}]} /></Layer>
        <Motes n={40} color="#CFEFFF" />
        <Badge8 at={53.04} text="HYDRO-COOL TECHNOLOGY" y={1180} color="#2F6E9C" size={48} />
      </Shot8>
    ),
  },
  /* ingredients */
  {
    from: 54.48,
    to: 58.74,
    title: '5% Niacinamide + Collagen',
    draw: (t) => {
      const k = ease(lin(t, 56.9, 57.8));
      return (
        <Shot8 cam={cam2(t, 54.48, 58.74, {s: 1.0}, {s: 1.1})}>
          <Layer d={0.3}><Vanity8 /></Layer>
          <Rays x={-30} y={240} w={300} h={720} />
          <Layer d={1}><F x={40} y={330} w={1000} expr="smile" mask={1} maskGloss={0.3} glow={0.4 * k} poses={[{t: 0, h: 'down'}]} /></Layer>
          <div style={{position: 'absolute', left: 120 + k * 300, top: 600 + k * 220, opacity: 1 - k, transform: `scale(${1 - k * 0.6})`}}>
            <Pop8 at={54.98}><Orb2D c="#F2C14E" size={150} /></Pop8>
          </div>
          <div style={{position: 'absolute', left: 800 - k * 260, top: 620 + k * 200, opacity: 1 - k, transform: `scale(${1 - k * 0.6})`}}>
            <Pop8 at={55.88}><Orb2D c="#F57AAE" size={150} /></Pop8>
          </div>
          <Chips items={[[54.98, '5% NIACINAMIDE', '#B07A1E'], [55.88, 'HYDROLYZED COLLAGEN', '#B3306E']]} y={1140} />
        </Shot8>
      );
    },
  },
  {
    from: 58.74,
    to: 62.14,
    title: 'Cerah • Licin • Anjal',
    draw: (t) => (
      <Shot8 cam={cam2(t, 58.74, 62.14, {s: 1.2, x: -30, y: 80}, {s: 1.08, x: 20, y: 20})}>
        <Layer d={0.3}><Vanity8 /></Layer>
        <Rays x={-30} y={240} w={300} h={720} />
        <Layer d={1}><F x={40} y={330} w={1000} expr="bliss" mask={1} maskGloss={0.5} glow={0.5} poses={[{t: 0, h: 'down'}]} /></Layer>
        <Chips items={[[57.24, 'CERAH', '#B07A1E'], [58.19, 'LICIN', '#2F5D46'], [60.81, 'ANJAL', BURG]]} y={1140} />
      </Shot8>
    ),
  },
  /* wait 15–20 min */
  {
    from: 62.14,
    to: 63.68,
    title: 'Tunggu',
    draw: (t) => (
      <Shot8 cam={cam2(t, 62.14, 63.68, {s: 1.0}, {s: 1.08})}>
        <Layer d={0.3}><Vanity8 /></Layer>
        <Rays x={-30} y={240} w={300} h={720} />
        <Layer d={1}><F x={40} y={330} w={1000} expr="neutral" mask={1} maskGloss={lin(t, 62.2, 63.5)} poses={[{t: 0, h: 'down'}]} /></Layer>
        <div style={{position: 'absolute', top: 1160, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <Pop8 at={62.2}><Timer8 t={t} at={62.2} /></Pop8>
        </div>
      </Shot8>
    ),
  },
  /* peel from the edge — macro close-up */
  {
    from: 63.68,
    to: 65.54,
    title: 'Kupas Dari Tepi',
    draw: (t) => (
      <Shot8 cam={cam2(t, 63.68, 65.54, {s: 1.65, x: 220, y: 260}, {s: 1.5, x: -120, y: 240})}>
        <Layer d={0.3}><Vanity8 /></Layer>
        <Layer d={1}><F x={40} y={330} w={1000} expr="bliss" mask={1} maskGloss={1} peel={ease(lin(t, 63.75, 65.4))} glow={0.6 * lin(t, 64, 65.4)} poses={[{t: 0, h: 'down'}]} /></Layer>
      </Shot8>
    ),
  },
  /* pat essence, glow */
  {
    from: 65.54,
    to: 67.98,
    title: 'Glass Skin',
    draw: (t) => (
      <Shot8 cam={cam2(t, 65.54, 67.98, {s: 1.2, y: 60}, {s: 1.05, y: 0})}>
        <Layer d={0.3}><Vanity8 /></Layer>
        <Rays x={-30} y={240} w={300} h={720} />
        <Layer d={1}><F x={40} y={330} w={1000} expr="bliss" glow={1} poses={[{t: 0, h: 'pat'}]} /></Layer>
        <Motes n={34} color="#FFF1C8" />
      </Shot8>
    ),
  },
  /* CTA */
  {
    from: 67.98,
    to: GLOW8_S + 1,
    title: 'Kau Nak Mula Nombor Berapa?',
    draw: (t) => (
      <Shot8 cam={cam2(t, 67.98, GLOW8_S, {s: 1.12, y: 40}, {s: 1.0, y: 0})}>
        <Layer d={0.3}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}>
          <F x={-60} y={480} w={820} expr="grin" talk={t < 71.7} poses={[{t: 0, h: 'wave'}, {t: 70.9, h: 'pointDown'}]} />
          <div style={{position: 'absolute', left: 690, top: 640}}><TubePhoto h={700} rot={4} /></div>
        </Layer>
        <Layer d={1.5}><LivingFront /></Layer>
        <div style={{position: 'absolute', left: 620, top: 1290}}>
          <Pop8 at={70.9}><BeliBag size={250} /></Pop8>
        </div>
        <div style={{position: 'absolute', left: 870, top: 1370}}>
          <Pop8 at={71.0}><DownArrow /></Pop8>
        </div>
      </Shot8>
    ),
  },
];

const DIA: [number, number][] = [
  [10.98, 1],
  [15.4, 2],
  [19.66, 3],
  [24.46, 4],
  [29.38, 5],
  [34.2, 6],
  [41.84, 7],
];

const SFX: [string, number, number][] = [
  ['sfx3', 9.3, 0.4], // box pops open
  ...DIA.map(([at]) => ['sfx3', at, 0.28] as [string, number, number]), // progress tick
  ['sfx3', 37.68, 0.35], // selfie flash
  ['sfx4', 41.84, 0.45], // hero reveal
  ['sfx1', 51.6, 0.35], // icy cool
  ['sfx3', 70.9, 0.7], // beg kuning
];

export const Glow8Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  const shot = SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];
  let active = 0;
  let changedAt = -9;
  for (const [at, n] of DIA) if (t >= at) {
    active = n;
    changedAt = at;
  }
  const hero = shot.from === 41.84;
  const fade = interpolate(t, [0, 0.25], [1, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#2B1D14', overflow: 'hidden'}}>
      {hero ? (
        <ThreeCanvas width={width} height={height} camera={{fov: 38, position: [0, 1, 2.6], near: 0.05, far: 100}} gl={{antialias: true, preserveDrawingBuffer: true}}>
          <Hero3D t={t} t0={41.84} />
        </ThreeCanvas>
      ) : (
        shot.draw(t)
      )}
      {!hero && <Motes n={22} />}
      <Finish night={shot.night} warm={hero ? 0.6 : 1} />
      <Flash t={t} at={37.68} color="#FFFFFF" />
      <Flash t={t} at={41.2} color="#FFF1C8" dur={0.4} />
      <Flash t={t} at={41.84} color="#FFE6B0" dur={0.3} />
      {/* HUD */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(30,14,4,0.55) 0%, rgba(30,14,4,0) 22%)'}} />
      <Title8 text={shot.title} />
      <Diamonds active={t >= 67.98 ? 7 : active} all={t >= 67.98} t={t} changedAt={changedAt} />
      {hero && <Badge8 at={42.58} text="SKINTIFIC PDRN PEEL OFF MASK" y={1450} size={44} />}
      {t >= 41.84 && <Micro />}
      <Caption8 t={t} words={words} y={t > 70.5 ? 1560 : 1330} />
      {watermark && (
        <div style={{transform: 'translateY(-34px) scale(0.85)'}}>
          <Handle3 text={watermark} opacity={watermarkOpacity} />
        </div>
      )}
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile('glow8/voice.mp3')} />
      {SFX.map(([s, at, v], i) => (
        <Sequence key={i} from={Math.round(at * 30)} durationInFrames={90}>
          <Audio src={staticFile(`alltou/${s}.mp3`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
