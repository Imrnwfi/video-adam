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

export const GLOW8_S = 61.6;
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

const ProofCard: React.FC<{t: number; at: number}> = ({t, at}) => {
  const k = ease(lin(t, at, at + 0.5));
  const sold = (48.4 * k).toFixed(1);
  return (
    <div style={{position: 'absolute', top: 560, left: 90, right: 90}}>
      <Pop8 at={at}>
        <div style={{background: '#FFF8EA', border: `6px solid ${GOLD}`, borderRadius: 36, padding: '46px 40px', boxShadow: '0 20px 40px rgba(40,20,5,0.5)', textAlign: 'center', fontFamily: 'Montserrat, sans-serif'}}>
          <div style={{fontSize: 118, fontWeight: 900, color: '#2B1D14', lineHeight: 1}}>
            <span style={{color: '#F2B21E'}}>★</span> 4.9
          </div>
          <div style={{fontSize: 40, fontWeight: 800, color: '#6B4A2A', marginTop: 10}}>daripada 5.4K penilaian</div>
          <div style={{height: 4, background: GOLD, margin: '30px 40px'}} />
          <div style={{fontSize: 104, fontWeight: 900, color: BURG, lineHeight: 1}}>{sold}K</div>
          <div style={{fontSize: 52, fontWeight: 900, color: '#2B1D14', letterSpacing: 2}}>TERJUAL</div>
        </div>
      </Pop8>
    </div>
  );
};

type Shot = {from: number; to: number; title: string; night?: boolean; draw: (t: number) => React.ReactNode};
const HOOK = '7 Tabiat Glass Skin Sampai Raya';
const SHOTS: Shot[] = [
  {
    from: 0,
    to: 2.19,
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
    from: 2.19,
    to: 4.68,
    title: HOOK,
    draw: (t) => (
      <Shot8 cam={cam2(t, 2.19, 4.68, {s: 1.15, x: -60}, {s: 1.0, x: 40})}>
        <Layer d={0.4}><Kampung /></Layer>
        <Rays x={0} y={600} w={300} h={500} color="#FFD79A" o={0.3} ang={12} />
        <Layer d={1}><F x={140} y={720} w={760} expr="smile" prop="bag" poses={[{t: 0, h: 'holdUp'}]} talk /></Layer>
      </Shot8>
    ),
  },
  {
    from: 4.68,
    to: 6.08,
    title: HOOK,
    draw: (t) => (
      <Shot8 cam={cam2(t, 4.68, 6.08, {s: 1.05}, {s: 1.18, y: 30})}>
        <Layer d={0.4}><Kampung /></Layer>
        <Layer d={1}><F x={60} y={640} w={960} aunty expr="curious" talk poses={[{t: 0, h: 'chin'}]} look={0.4} /></Layer>
        <Bubble at={4.68} text="Eh, Farah pakai apa ni?" x={120} y={440} />
      </Shot8>
    ),
  },
  {
    from: 6.08,
    to: 7.72,
    title: 'Ikut Farah',
    draw: (t) => (
      <Shot8 cam={cam2(t, 6.08, 7.72, {s: 1.25, y: 120}, {s: 1.1, y: 40})}>
        <Layer d={0.3}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}><F expr={t > 6.73 ? 'wink' : 'smile'} talk poses={[{t: 0, h: 'down'}, {t: 6.77, h: 'point'}]} /></Layer>
        <Layer d={1.5}><LivingFront /></Layer>
      </Shot8>
    ),
  },
  {
    from: 7.72,
    to: 9.66,
    title: 'Nombor 7?',
    draw: (t) => {
      const open = ease(lin(t, 7.85, 8.43));
      return (
        <Shot8 cam={cam2(t, 7.72, 9.66, {s: 1.0}, {s: 1.22, y: 60})}>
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
          <Badge8 at={8.39} text="NOMBOR 7?" y={1500} />
        </Shot8>
      );
    },
  },
  /* #1 sleep */
  {
    from: 9.66,
    to: 11.86,
    title: 'Tidur Ikut Waktu',
    night: true,
    draw: (t) => (
      <Shot8 cam={cam2(t, 9.66, 11.86, {s: 1.0, x: 40}, {s: 1.12, x: -30})}>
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
    from: 11.86,
    to: 13.36,
    title: 'Tidur Ikut Waktu',
    night: true,
    draw: (t) => (
      <Shot8 cam={cam2(t, 11.86, 13.36, {s: 1.3}, {s: 1.05})}>
        <Layer d={0.2}><NightRoom /></Layer>
        <Layer d={1}>
          <div style={{position: 'absolute', left: 330, top: 640}}><Clock8 t={t} /></div>
        </Layer>
        <Badge8 at={11.9} text="7–9 JAM" y={1140} size={72} />
      </Shot8>
    ),
  },
  /* #2 sunscreen */
  {
    from: 13.36,
    to: 15.42,
    title: 'Sunscreen Pagi',
    draw: (t) => (
      <Shot8 cam={cam2(t, 13.36, 15.42, {s: 1.15, x: -40}, {s: 1.0, x: 30})}>
        <Layer d={0.3}><MorningRoom /></Layer>
        <Rays x={40} y={300} w={520} h={720} color="#FFF4D0" o={0.4} />
        <Layer d={1}><F expr="smile" prop="sunscreen" poses={[{t: 0, h: 'cheek'}]} lightFrom="left" /></Layer>
      </Shot8>
    ),
  },
  {
    from: 15.42,
    to: 17.02,
    title: 'Sunscreen Pagi',
    draw: (t) => {
      const cloud = ease(lin(t, 15.46, 15.99));
      return (
        <Shot8 cam={cam2(t, 15.42, 17.02, {s: 1.0}, {s: 1.1})}>
          <Layer d={0.3}><MorningRoom cloud={cloud} /></Layer>
          <Layer d={1}>
            <div style={{position: 'absolute', left: 280, top: 560}}><Weather cloud={cloud} t={t} /></div>
          </Layer>
          <Badge8 at={15.92} text="MENDUNG PUN PAKAI" y={1050} />
        </Shot8>
      );
    },
  },
  /* #3 water */
  {
    from: 17.02,
    to: 19.31,
    title: 'Minum Air Kosong',
    draw: (t) => (
      <Shot8 cam={cam2(t, 17.02, 19.31, {s: 1.0, x: 50}, {s: 1.12, x: -20})}>
        <Layer d={0.3}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}><F expr={t > 17.61 ? 'bliss' : 'smile'} prop="glass" poses={[{t: 0, h: 'down'}, {t: 17.45, h: 'drink'}]} /></Layer>
        <Layer d={1.5}><LivingFront /></Layer>
      </Shot8>
    ),
  },
  {
    from: 19.31,
    to: 21.36,
    title: 'Minum Air Kosong',
    draw: (t) => (
      <Shot8 cam={cam2(t, 19.31, 21.36, {s: 1.05, r: -1}, {s: 1.15, r: 1})}>
        <Layer d={0.2}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}>
          <div style={{position: 'absolute', left: 390, top: 560}}><Bottle8 fill={0.15 + 0.75 * ease(lin(t, 19.39, 21.09))} /></div>
        </Layer>
        <Badge8 at={20.3} text="SEGAR DARI DALAM" y={1180} />
      </Shot8>
    ),
  },
  /* #4 food: overhead flat lay then Farah chewing */
  {
    from: 21.36,
    to: 24.24,
    title: 'Protein + Sayur',
    draw: (t) => (
      <Shot8 cam={cam2(t, 21.36, 24.24, {s: 1.05, r: -4}, {s: 1.2, r: 4})}>
        <Layer d={1}><FlatLay bite={ease(lin(t, 23.16, 23.84))} /></Layer>
        <Chips items={[[22.45, 'PROTEIN', BURG], [23.06, 'SAYUR', '#2F5D46']]} y={1500} />
      </Shot8>
    ),
  },
  {
    from: 24.24,
    to: 25.72,
    title: 'Protein + Sayur',
    draw: (t) => (
      <Shot8 cam={cam2(t, 24.24, 25.72, {s: 1.2, y: 80}, {s: 1.1, y: 40})}>
        <Layer d={0.3}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}><F expr="bliss" prop="spoon" poses={[{t: 0, h: 'chin'}]} /></Layer>
        <Badge8 at={25.01} text="KULIT PUN PERLU NUTRISI" y={1120} size={46} />
      </Shot8>
    ),
  },
  /* #5 pillowcase A/B */
  {
    from: 25.72,
    to: 29.5,
    title: 'Tukar Sarung Bantal',
    draw: (t) => {
      const fresh = t > 27.45 ? 1 : 0;
      const whip = Math.sin(Math.PI * lin(t, 27.32, 27.59));
      return (
        <Shot8 cam={cam2(t, 25.72, 29.5, {s: 1.0}, {s: 1.12})}>
          <Layer d={0.3}><DayBed fresh={fresh} /></Layer>
          <Rays x={-20} y={260} w={360} h={600} color="#FFF3D2" o={0.35} />
          <Layer d={1}>
            <div style={{position: 'absolute', left: 260 + whip * 700, top: 860, filter: whip > 0.05 ? `blur(${whip * 20}px)` : undefined}}><Pillow fresh={fresh} /></div>
          </Layer>
          <Badge8 at={27.09} text="SEMINGGU SEKALI" y={1180} />
          {fresh > 0 && <Chips items={[[27.89, 'MINYAK ✕', '#6B4A2A'], [28.27, 'KOTORAN ✕', '#6B4A2A']]} y={640} />}
        </Shot8>
      );
    },
  },
  /* #6 weekly selfie */
  {
    from: 29.5,
    to: 32.9,
    title: 'Gambar Tiap Minggu',
    draw: (t) => (
      <Shot8 cam={cam2(t, 29.5, 32.9, {s: 1.0, x: 30}, {s: 1.12, x: -30})}>
        <Layer d={0.3}><MorningRoom /></Layer>
        <Rays x={40} y={300} w={520} h={720} color="#FFF4D0" o={0.4} />
        <Layer d={1}><F expr="grin" prop="phone" poses={[{t: 0, h: 'phone'}]} look={0.5} /></Layer>
        <Badge8 at={31.74} text="CAHAYA YANG SAMA" y={1120} />
      </Shot8>
    ),
  },
  {
    from: 32.9,
    to: 34.16,
    title: 'Gambar Tiap Minggu',
    draw: (t) => (
      <Shot8 cam={cam2(t, 32.9, 34.16, {s: 1.1}, {s: 1.0})}>
        <Layer d={0.2}><MorningRoom /></Layer>
        <Layer d={1}>
          <div style={{position: 'absolute', left: 240, top: 420}}><PhoneGrid t={t} t0={32.96} /></div>
        </Layer>
      </Shot8>
    ),
  },
  /* callback */
  {
    from: 34.16,
    to: 36.56,
    title: 'Masih Ingat?',
    draw: (t) => (
      <Shot8 cam={cam2(t, 34.16, 36.56, {s: 1.0}, {s: 1.15, y: 60})}>
        <Layer d={0.3}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}><F expr={t > 36.06 ? 'grin' : 'wink'} prop={t > 36.06 ? 'boxOpen' : 'box7'} poses={[{t: 0, h: 'hold'}]} talk /></Layer>
        <Layer d={1.5}><LivingFront /></Layer>
      </Shot8>
    ),
  },
  /* #7 3D hero */
  {
    from: 36.56,
    to: 40.4,
    title: 'Peel Off Mask',
    draw: () => null, // 3D canvas drawn separately
  },
  /* kit flat lay on the vanity top (top-down-ish, tilted) */
  {
    from: 40.4,
    to: 42.28,
    title: '+ Berus Silikon',
    draw: (t) => (
      <Shot8 cam={cam2(t, 40.4, 42.28, {s: 1.2, r: -3}, {s: 1.05, r: 2})}>
        <Layer d={0.3}><Vanity8 /></Layer>
        <Rays x={-30} y={240} w={300} h={720} />
        <Layer d={1}>
          <div style={{position: 'absolute', left: 150, top: 520}}><TubePhoto h={760} rot={-8} /></div>
          <div style={{position: 'absolute', left: 560, top: 620}}><KitFlat /></div>
        </Layer>
        <Badge8 at={40.95} text="BERUS SILIKON LEMBUT" y={1180} size={50} />
      </Shot8>
    ),
  },
  /* apply: tracking push-in on the brush */
  {
    from: 42.28,
    to: 44.88,
    title: 'Sapu Rata',
    draw: (t) => (
      <Shot8 cam={cam2(t, 42.28, 44.88, {s: 1.0, x: 60}, {s: 1.25, x: -80, y: 120})}>
        <Layer d={0.3}><Vanity8 /></Layer>
        <Rays x={-30} y={240} w={300} h={720} />
        <Layer d={1}><F x={40} y={330} w={1000} expr="smile" prop="brush" mask={lin(t, 42.35, 44.3)} poses={[{t: 0, h: 'brush'}]} /></Layer>
        <Chips items={[[42.94, 'ELAK', '#2B1D14'], [43.24, 'MATA', BURG], [43.6, 'KENING', BURG], [44.26, 'BIBIR', BURG]]} y={330} />
      </Shot8>
    ),
  },
  /* hydro-cool: icy insert (different framing) */
  {
    from: 44.88,
    to: 47.22,
    title: 'Terus Rasa Sejuk',
    draw: (t) => (
      <Shot8 cam={cam2(t, 44.88, 47.22, {s: 1.3, r: -4}, {s: 1.05, r: 3})}>
        <Layer d={0.4}>
          <AbsoluteFill style={{background: 'radial-gradient(circle at 30% 25%, #EAF8FF 0%, #9CD3F2 45%, #3D7FB0 100%)'}} />
        </Layer>
        <Layer d={1}>
          <div style={{position: 'absolute', left: 300, top: 470}}><TubePhoto h={820} rot={8} /></div>
        </Layer>
        <Motes n={70} color="#FFFFFF" />
        <Badge8 at={45.9} text="HYDRO-COOL TECHNOLOGY" y={1180} color="#2F6E9C" size={50} />
      </Shot8>
    ),
  },
  /* ingredients: orbs on the golden backdrop */
  {
    from: 47.22,
    to: 50.82,
    title: '5% Niacinamide + Collagen',
    draw: (t) => {
      const k = ease(lin(t, 49.6, 50.6));
      return (
        <Shot8 cam={cam2(t, 47.22, 50.82, {s: 1.0}, {s: 1.12})}>
          <Layer d={0.3}><LivingRoom /></Layer>
          <Rays x={0} y={300} w={400} h={760} />
          <Layer d={1}>
            <div style={{position: 'absolute', left: 390, top: 560}}><TubePhoto h={640} /></div>
            <div style={{position: 'absolute', left: 90 + k * 380, top: 640 + k * 160, transform: `scale(${1 - k * 0.8})`, opacity: 1 - k}}>
              <Pop8 at={47.22}><Orb2D c="#F2C14E" size={230} /></Pop8>
            </div>
            <div style={{position: 'absolute', left: 760 - k * 300, top: 760 + k * 60, transform: `scale(${1 - k * 0.8})`, opacity: 1 - k}}>
              <Pop8 at={48.3}><Orb2D c="#F57AAE" size={230} /></Pop8>
            </div>
          </Layer>
          <Chips items={[[47.39, '5% NIACINAMIDE', '#B07A1E'], [48.3, 'HYDROLYZED COLLAGEN', '#B3306E']]} y={1150} />
          <Chips items={[[49.77, 'CERAH TONA', BURG]]} y={1470} />
        </Shot8>
      );
    },
  },
  /* result chips on a glowing side close-up */
  {
    from: 50.82,
    to: 53.28,
    title: 'Licin • Anjal',
    draw: (t) => (
      <Shot8 cam={cam2(t, 50.82, 53.28, {s: 1.35, x: 160, y: 160}, {s: 1.2, x: 60, y: 100})}>
        <Layer d={0.3}><Vanity8 /></Layer>
        <Rays x={-30} y={240} w={300} h={720} />
        <Layer d={1}><F x={40} y={330} w={1000} expr="bliss" mask={1} maskGloss={0.6} glow={0.4} poses={[{t: 0, h: 'cheekL'}]} /></Layer>
        <Chips items={[[50.82, 'LICIN', '#2F5D46'], [52.43, 'ANJAL', BURG]]} y={1150} />
      </Shot8>
    ),
  },
  /* timer insert */
  {
    from: 53.28,
    to: 54.53,
    title: 'Tunggu',
    draw: (t) => (
      <Shot8 cam={cam2(t, 53.28, 54.53, {s: 1.1}, {s: 1.0})}>
        <Layer d={0.3}><div style={{position: 'absolute', inset: 0, filter: 'blur(10px)'}}><Vanity8 /></div></Layer>
        <div style={{position: 'absolute', top: 820, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: 'scale(1.3)'}}>
          <Pop8 at={53.3}><Timer8 t={t} at={53.3} /></Pop8>
        </div>
      </Shot8>
    ),
  },
  /* peel macro */
  {
    from: 54.53,
    to: 55.45,
    title: 'Kupas Dari Tepi',
    draw: (t) => (
      <Shot8 cam={cam2(t, 54.53, 55.45, {s: 1.65, x: 220, y: 260}, {s: 1.5, x: -120, y: 240})}>
        <Layer d={0.3}><Vanity8 /></Layer>
        <Layer d={1}><F x={40} y={330} w={1000} expr="bliss" mask={1} maskGloss={1} peel={ease(lin(t, 54.55, 55.4))} glow={0.6 * lin(t, 54.8, 55.4)} poses={[{t: 0, h: 'down'}]} /></Layer>
      </Shot8>
    ),
  },
  /* pat essence, glow */
  {
    from: 55.45,
    to: 56.42,
    title: 'Glass Skin',
    draw: (t) => (
      <Shot8 cam={cam2(t, 55.45, 56.42, {s: 1.15, y: 40}, {s: 1.05, y: 0})}>
        <Layer d={0.3}><Vanity8 /></Layer>
        <Rays x={-30} y={240} w={300} h={720} />
        <Layer d={1}><F x={40} y={330} w={1000} expr="bliss" glow={1} poses={[{t: 0, h: 'pat'}]} /></Layer>
        <Motes n={34} color="#FFF1C8" />
      </Shot8>
    ),
  },
  /* social proof — real shop data from the user (rating 4.9, 5.4K ratings, 48.4K sold) */
  {
    from: 56.42,
    to: 57.58,
    title: 'Rating Kedai',
    draw: (t) => (
      <Shot8 cam={cam2(t, 56.42, 57.58, {s: 1.08}, {s: 1.0})}>
        <Layer d={0.3}><div style={{position: 'absolute', inset: 0, filter: 'blur(12px) brightness(0.8)'}}><LivingRoom /></div></Layer>
        <ProofCard t={t} at={56.45} />
      </Shot8>
    ),
  },
  /* CTA */
  {
    from: 57.58,
    to: GLOW8_S + 1,
    title: 'Kau Nak Mula Nombor Berapa?',
    draw: (t) => (
      <Shot8 cam={cam2(t, 57.58, GLOW8_S, {s: 1.12, y: 40}, {s: 1.0, y: 0})}>
        <Layer d={0.3}><LivingRoom /></Layer>
        <Rays x={0} y={300} w={400} h={760} />
        <Layer d={1}>
          <F x={-60} y={480} w={820} expr="grin" talk={t < 60.9} poses={[{t: 0, h: 'wave'}, {t: 60.01, h: 'pointDown'}]} />
          <div style={{position: 'absolute', left: 690, top: 640}}><TubePhoto h={700} rot={4} /></div>
        </Layer>
        <Layer d={1.5}><LivingFront /></Layer>
        <div style={{position: 'absolute', left: 620, top: 1290}}>
          <Pop8 at={60.01}><BeliBag size={250} /></Pop8>
        </div>
        <div style={{position: 'absolute', left: 870, top: 1370}}>
          <Pop8 at={60.1}><DownArrow /></Pop8>
        </div>
      </Shot8>
    ),
  },
];

const DIA: [number, number][] = [
  [9.66, 1],
  [13.36, 2],
  [17.02, 3],
  [21.36, 4],
  [25.72, 5],
  [29.5, 6],
  [36.56, 7],
];

const SFX: [string, number, number][] = [
  ['sfx3', 8.05, 0.4], // box pops open
  ...DIA.map(([at]) => ['sfx3', at, 0.28] as [string, number, number]), // progress tick
  ['sfx3', 32.9, 0.35], // selfie flash
  ['sfx4', 36.56, 0.45], // hero reveal
  ['sfx1', 44.9, 0.35], // icy cool
  ['sfx3', 56.45, 0.5], // proof card
  ['sfx3', 60.01, 0.7], // beg kuning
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
  const hero = shot.from === 36.56;
  const fade = interpolate(t, [0, 0.25], [1, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#2B1D14', overflow: 'hidden'}}>
      {hero ? (
        <ThreeCanvas width={width} height={height} camera={{fov: 38, position: [0, 1, 2.6], near: 0.05, far: 100}} gl={{antialias: true, preserveDrawingBuffer: true}}>
          <Hero3D t={t} t0={36.56} />
        </ThreeCanvas>
      ) : (
        shot.draw(t)
      )}
      {!hero && <Motes n={22} />}
      <Finish night={shot.night} warm={hero ? 0.6 : 1} />
      <Flash t={t} at={32.9} color="#FFFFFF" />
      <Flash t={t} at={36.06} color="#FFF1C8" dur={0.4} />
      <Flash t={t} at={36.56} color="#FFE6B0" dur={0.3} />
      {/* HUD */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(30,14,4,0.55) 0%, rgba(30,14,4,0) 22%)'}} />
      <Title8 text={shot.title} />
      <Diamonds active={t >= 57.58 ? 7 : active} all={t >= 57.58} t={t} changedAt={changedAt} />
      {hero && <Badge8 at={37.2} text="SKINTIFIC PDRN PEEL OFF MASK" y={1450} size={44} />}
      {t >= 36.56 && t < 56.42 && <Micro />}
      <Caption8 t={t} words={words} y={t > 59.9 ? 1560 : 1330} />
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
