// sleep5 — Style 5 sets for the Misecr Soft Sleeping Pants video:
// · Bedroom: fluffy white sheet (hero prop), pillows, duvet, headboard, side window with blue moonlight,
//   dramatic spotlight above the bed; 'night' | 'morning' (06:00 warm sun) | 'lilac' (lights turn pastel purple).
// · Pastel stage: soft cloud podium for the product.
// · Pants3D: our own 3D model of a white disposable sleeping pant (stretchable waistband).
// · Pack3D: the real pack photo on a thin card (front-facing orbit only).
import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {continueRender, delayRender, staticFile} from 'remotion';
import {Blobs, Cam, Env, Post} from './world5';

export const STAGE = new THREE.Vector3(100, 0, 0);
export type SSet = 'night' | 'morning' | 'lilac' | 'stage';
const rr = (i: number) => {
  const x = Math.sin(i * 51.3 + 7.1) * 43758.5453;
  return x - Math.floor(x);
};
const cnv = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep = 1) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep, rep);
  t.anisotropy = 8;
  return t;
};

// bed geometry: centred at origin, head (pillows) at -z
export const BED = {w: 1.7, l: 2.2, top: 0.56};

/* ---------- fluffy sheet ---------- */
const Sheet: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(BED.w + 0.04, BED.l + 0.04, 80, 100);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      let y = 0.012 * Math.sin(x * 9 + z * 3) * Math.sin(z * 7 - x * 2) + 0.008 * Math.sin(x * 23 + z * 17);
      y += 0.02 * Math.exp(-((x + 0.2) ** 2) * 6 - (z - 0.3) ** 2 * 2);
      const edge = Math.min(BED.w / 2 + 0.02 - Math.abs(x), BED.l / 2 + 0.02 - Math.abs(z));
      y *= Math.min(1, Math.max(0, edge) * 12);
      p.setY(i, y);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const map = useMemo(
    () =>
      cnv(512, 512, (g) => {
        g.fillStyle = '#FBFAF8';
        g.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 4000; i++) {
          g.fillStyle = `rgba(200,200,215,${0.05 + rr(i) * 0.05})`;
          g.fillRect(rr(i + 3) * 512, rr(i + 7) * 512, 1.5, 1.5);
        }
      }, 3),
    [],
  );
  return (
    <group>
      <mesh geometry={geo} position={[0, BED.top, 0]} receiveShadow>
        <meshPhysicalMaterial map={map} color="#FFFFFF" roughness={0.92} sheen={1} sheenColor="#FFFFFF" sheenRoughness={0.6} />
      </mesh>
      {/* sheet skirt hanging over the sides */}
      <mesh position={[0, BED.top - 0.17, 0]} receiveShadow>
        <boxGeometry args={[BED.w + 0.06, 0.34, BED.l + 0.06]} />
        <meshPhysicalMaterial map={map} color="#FBFAF8" roughness={0.95} sheen={1} sheenColor="#FFFFFF" />
      </mesh>
    </group>
  );
};
const Pillow: React.FC<{p: [number, number, number]; r?: number}> = ({p, r = 0}) => {
  const geo = useMemo(() => {
    const g = new RoundedBoxGeometry(0.62, 0.16, 0.38, 6, 0.08);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const k = 1 - Math.min(1, (x * x) / 0.1 + (z * z) / 0.04) * 0.6;
      pos.setY(i, pos.getY(i) * (0.55 + 0.6 * k));
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo} position={p} rotation={[0.08, r, 0]} castShadow receiveShadow>
      <meshPhysicalMaterial color="#FFFFFF" roughness={0.9} sheen={1} sheenColor="#F4F0FF" />
    </mesh>
  );
};
const Duvet: React.FC = () => {
  const geo = useMemo(() => {
    const g = new RoundedBoxGeometry(BED.w + 0.12, 0.16, 0.55, 6, 0.07);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      if (pos.getY(i) > 0) pos.setY(i, pos.getY(i) + 0.025 * Math.sin(x * 12) + 0.02);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo} position={[0, BED.top + 0.07, BED.l / 2 - 0.3]} castShadow receiveShadow>
      <meshPhysicalMaterial color="#DCD4F4" roughness={0.85} sheen={1} sheenColor="#FFFFFF" />
    </mesh>
  );
};

/* ---------- bedroom ---------- */
const Bedroom: React.FC<{set: SSet; t: number; clock?: string}> = ({set, clock = '02:00'}) => {
  const floor = useMemo(
    () =>
      cnv(512, 512, (g) => {
        for (let i = 0; i < 8; i++) {
          g.fillStyle = ['#A9825E', '#9E7754', '#B28C67'][i % 3];
          g.fillRect(0, i * 64, 512, 64);
          g.fillStyle = 'rgba(60,40,20,0.35)';
          g.fillRect(0, i * 64, 512, 2);
          g.fillRect(((i * 197) % 512), i * 64, 2, 64);
        }
      }, 4),
    [],
  );
  const wall = useMemo(
    () =>
      cnv(256, 256, (g) => {
        g.fillStyle = '#E9E2F0';
        g.fillRect(0, 0, 256, 256);
        for (let x = 0; x < 256; x += 32) {
          g.fillStyle = 'rgba(160,140,190,0.12)';
          g.fillRect(x, 0, 12, 256);
        }
      }, 3),
    [],
  );
  const clockTex = useMemo(
    () =>
      cnv(256, 128, (g) => {
        g.fillStyle = '#16131C';
        g.fillRect(0, 0, 256, 128);
        g.fillStyle = clock === '06:00' ? '#FFB45A' : '#FF4A4A';
        g.font = '700 84px Montserrat, Arial';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(clock, 128, 68);
      }),
    [clock],
  );
  const night = set === 'night';
  const lilac = set === 'lilac';
  const glass = night ? '#3B5CB8' : lilac ? '#C9B4F4' : '#FFE2B0';
  return (
    <group>
      {/* floor + rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9, 9]} />
        <meshStandardMaterial map={floor} roughness={0.7} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.2, 0.005, 1.6]}>
        <circleGeometry args={[1.1, 48]} />
        <meshStandardMaterial color="#CBB8E8" roughness={1} />
      </mesh>
      {/* walls */}
      <mesh position={[0, 1.6, -1.55]} receiveShadow>
        <planeGeometry args={[9, 3.2]} />
        <meshStandardMaterial map={wall} roughness={0.95} />
      </mesh>
      <mesh position={[-2.3, 1.6, 1]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[7, 3.2]} />
        <meshStandardMaterial map={wall} roughness={0.95} />
      </mesh>
      {/* side window (left wall) */}
      <group position={[-2.28, 1.55, 0.1]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <planeGeometry args={[1.2, 1.3]} />
          <meshBasicMaterial color={glass} toneMapped={false} />
        </mesh>
        {[-0.6, 0, 0.6].map((x) => (
          <mesh key={x} position={[x, 0, 0.02]}>
            <boxGeometry args={[0.05, 1.34, 0.05]} />
            <meshStandardMaterial color="#F4F0EA" />
          </mesh>
        ))}
        {[-0.65, 0, 0.65].map((y) => (
          <mesh key={y} position={[0, y, 0.02]}>
            <boxGeometry args={[1.24, 0.05, 0.05]} />
            <meshStandardMaterial color="#F4F0EA" />
          </mesh>
        ))}
        {night && (
          <mesh position={[0.3, 0.32, -0.01]}>
            <circleGeometry args={[0.12, 32]} />
            <meshBasicMaterial color="#F4F6FF" toneMapped={false} />
          </mesh>
        )}
        {/* curtains */}
        {[-0.85, 0.85].map((x) => (
          <mesh key={x} position={[x, -0.05, 0.08]}>
            <boxGeometry args={[0.3, 1.6, 0.04]} />
            <meshStandardMaterial color="#B9A6DE" roughness={1} />
          </mesh>
        ))}
      </group>
      {/* bed frame + headboard */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[BED.w + 0.12, 0.4, BED.l + 0.1]} />
        <meshStandardMaterial color="#8A6A50" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
        <boxGeometry args={[BED.w, 0.16, BED.l]} />
        <meshStandardMaterial color="#F6F4F2" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.95, -BED.l / 2 - 0.08]} castShadow receiveShadow>
        <primitive object={new RoundedBoxGeometry(BED.w + 0.2, 1.1, 0.14, 4, 0.06)} attach="geometry" />
        <meshPhysicalMaterial color="#9C86C8" roughness={0.8} sheen={1} sheenColor="#E8DDFF" />
      </mesh>
      <Sheet />
      <Pillow p={[-0.4, BED.top + 0.1, -BED.l / 2 + 0.3]} r={0.05} />
      <Pillow p={[0.4, BED.top + 0.1, -BED.l / 2 + 0.3]} r={-0.05} />
      <Duvet />
      {/* nightstand, lamp, clock */}
      <group position={[1.35, 0, -0.95]}>
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.55, 0.56, 0.45]} />
          <meshStandardMaterial color="#F0E8DC" roughness={0.6} />
        </mesh>
        <mesh position={[-0.1, 0.62, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.07, 0.12, 20]} />
          <meshStandardMaterial color="#D9C7A8" />
        </mesh>
        <mesh position={[-0.1, 0.8, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.15, 0.22, 24, 1, true]} />
          <meshStandardMaterial color="#FFF3DD" emissive={set === 'night' ? '#FFB860' : set === 'lilac' ? '#D9A8FF' : '#FFE0B0'} emissiveIntensity={set === 'morning' ? 0.2 : 1.6} side={THREE.DoubleSide} />
        </mesh>
        <group position={[0.14, 0.62, 0.12]} rotation={[0, -0.5, 0]}>
          <mesh>
            <boxGeometry args={[0.18, 0.1, 0.07]} />
            <meshStandardMaterial color="#2A2630" />
          </mesh>
          <mesh position={[0, 0, 0.036]}>
            <planeGeometry args={[0.16, 0.08]} />
            <meshBasicMaterial map={clockTex} toneMapped={false} />
          </mesh>
        </group>
      </group>
      {/* wall art */}
      <mesh position={[0.9, 2.15, -1.53]}>
        <planeGeometry args={[0.5, 0.6]} />
        <meshStandardMaterial color="#F6C9D6" />
      </mesh>
      <mesh position={[0.9, 2.15, -1.52]}>
        <circleGeometry args={[0.14, 32]} />
        <meshStandardMaterial color="#B9A6DE" />
      </mesh>
    </group>
  );
};

/* ---------- pastel stage ---------- */
const Puff: React.FC<{p: [number, number, number]; s: number; c?: string}> = ({p, s, c = '#FFFFFF'}) => (
  <group position={p} scale={s}>
    {[
      [0, 0, 0, 1],
      [0.8, -0.1, 0.1, 0.75],
      [-0.8, -0.12, 0.05, 0.7],
      [0.35, 0.35, -0.1, 0.7],
      [-0.35, 0.3, 0.1, 0.65],
    ].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} castShadow>
        <sphereGeometry args={[r, 32, 24]} />
        <meshPhysicalMaterial color={c} roughness={0.95} sheen={1} sheenColor="#FFFFFF" />
      </mesh>
    ))}
  </group>
);
export const Podium: React.FC = () => (
  <group>
    <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.75, 0.8, 0.4, 64]} />
      <meshPhysicalMaterial color="#E9DDFF" roughness={0.6} clearcoat={0.4} />
    </mesh>
    <mesh position={[0, 0.405, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.75, 64]} />
      <meshPhysicalMaterial color="#F7F1FF" roughness={0.5} />
    </mesh>
    {Array.from({length: 10}, (_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return <Puff key={i} p={[Math.cos(a) * 0.82, 0.08, Math.sin(a) * 0.82]} s={0.17} c="#FFFFFF" />;
    })}
  </group>
);
const Stage: React.FC<{t: number}> = ({t}) => (
  <group position={[STAGE.x, 0, STAGE.z]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[14, 64]} />
      <meshStandardMaterial color="#D9C6F6" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0, -5]}>
      <cylinderGeometry args={[9, 9, 12, 64, 1, true, Math.PI * 0.6, Math.PI * 0.8]} />
      <meshBasicMaterial color="#CDB6F4" side={THREE.BackSide} />
    </mesh>
    <Puff p={[-2.6, 2.6 + Math.sin(t * 0.6) * 0.1, -3.5]} s={0.55} />
    <Puff p={[2.8, 3.3 + Math.sin(t * 0.5 + 1) * 0.1, -4]} s={0.6} />
    <Puff p={[-3.2, 0.5, -2.2]} s={0.5} c="#F4EAFF" />
    <Puff p={[3.0, 0.45, -1.8]} s={0.45} c="#F4EAFF" />
    {Array.from({length: 26}, (_, i) => (
      <mesh key={i} position={[(rr(i) - 0.5) * 6, 0.5 + rr(i + 9) * 3.5 + Math.sin(t + i) * 0.08, -1.5 - rr(i + 4) * 3]}>
        <sphereGeometry args={[0.025 + rr(i + 2) * 0.03, 8, 8]} />
        <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
      </mesh>
    ))}
  </group>
);

/* ---------- product ---------- */
const usePhoto = (file: string) => {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [h] = useState(() => delayRender(`tex ${file}`));
  useEffect(() => {
    new THREE.TextureLoader().load(staticFile(file), (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      setTex(t);
      continueRender(h);
    });
  }, [file, h]);
  return tex;
};
// pack photo 971×1414
export const Pack3D: React.FC<{h?: number}> = ({h = 1.1}) => {
  const tx = usePhoto('sleep5/pack.png');
  const w = (h * 971) / 1414;
  if (!tx) return null;
  return (
    <group>
      <mesh position={[0, h / 2, 0]} castShadow>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={tx} transparent alphaTest={0.5} roughness={0.45} metalness={0} side={THREE.FrontSide} />
      </mesh>
      <mesh position={[0, h / 2, -0.012]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[w * 0.96, h * 0.96]} />
        <meshStandardMaterial color="#3A2A8A" />
      </mesh>
    </group>
  );
};

// our own disposable sleeping pant model; stretch 0..1 widens the waist
export const Pants3D: React.FC<{stretch?: number}> = ({stretch = 0}) => {
  // our own simple model of a disposable sleeping pant: waist body + crotch + two short legs with soft cuffs
  const sk = Math.round(stretch * 40) / 40;
  const R = 0.36;
  const wide = 1 + sk * 0.5;
  const map = useMemo(
    () =>
      cnv(512, 256, (g) => {
        g.fillStyle = '#FFFFFF';
        g.fillRect(0, 0, 512, 256);
        for (let y = 8; y < 256; y += 16)
          for (let x = (y / 16) % 2 ? 8 : 0; x < 512; x += 16) {
            g.fillStyle = 'rgba(180,170,215,0.32)';
            g.beginPath();
            g.arc(x, y, 1.8, 0, Math.PI * 2);
            g.fill();
          }
      }),
    [],
  );
  const band = useMemo(
    () =>
      cnv(512, 64, (g) => {
        g.fillStyle = '#E7DCFB';
        g.fillRect(0, 0, 512, 64);
        for (let x = 0; x < 512; x += 8) {
          g.fillStyle = '#CDB9F0';
          g.fillRect(x, 0, 3, 64);
        }
      }),
    [],
  );
  const mat = <meshPhysicalMaterial map={map} roughness={0.9} sheen={1} sheenColor="#FFFFFF" />;
  const cuffMat = <meshPhysicalMaterial map={band} roughness={0.85} sheen={1} sheenColor="#FFFFFF" />;
  const legX = 0.17 * (1 + sk * 0.25);
  return (
    <group>
      {/* waist body, wider at the top when stretched */}
      <mesh position={[0, 0.08, 0]} scale={[1, 1, 0.72]} castShadow>
        <cylinderGeometry args={[R * wide, R * 0.86 * (1 + sk * 0.2), 0.3, 64, 1]} />
        {mat}
      </mesh>
      {/* waistband */}
      <mesh position={[0, 0.215, 0]} scale={[wide, 1, 0.72]}>
        <cylinderGeometry args={[R + 0.012, R + 0.012, 0.08, 64, 1]} />
        {cuffMat}
      </mesh>
      {/* crotch bridge */}
      <mesh position={[0, -0.09, 0]} scale={[1.5, 0.7, 1.15]} castShadow>
        <sphereGeometry args={[0.2, 40, 24]} />
        {mat}
      </mesh>
      {/* short legs + cuffs */}
      {[-1, 1].map((d) => (
        <group key={d} position={[d * legX, -0.19, 0]} rotation={[0, 0, d * 0.32]}>
          <mesh scale={[1, 1, 0.85]} castShadow>
            <cylinderGeometry args={[0.15, 0.17, 0.26, 40, 1]} />
            {mat}
          </mesh>
          <mesh position={[0, -0.13, 0]} scale={[1, 1, 0.85]}>
            <cylinderGeometry args={[0.177, 0.177, 0.045, 40, 1]} />
            {cuffMat}
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* ---------- world ---------- */
const POST: Record<SSet, Env> = {night: 'roomNight', morning: 'room', lilac: 'pastel', stage: 'clear'};
export const LIGHT_DIR: Record<SSet, THREE.Vector3> = {
  night: new THREE.Vector3(6, -2.8, -0.3).normalize(),
  morning: new THREE.Vector3(6, -2.3, -0.4).normalize(),
  lilac: new THREE.Vector3(6, -2.4, -0.4).normalize(),
  stage: new THREE.Vector3(3, -6, -5).normalize(),
};
export const SWorld: React.FC<{t: number; set: SSet; cam: Cam; blobs?: THREE.Vector3[]; clock?: string; spot?: number; children?: React.ReactNode}> = ({t, set, cam, blobs = [], clock, spot = 1, children}) => {
  const {scene, gl} = useThree();
  const tgt = useMemo(() => new THREE.Object3D(), []);
  useMemo(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.VSMShadowMap;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
  }, [gl]);
  gl.toneMappingExposure = 1;
  scene.environment = null;
  if (set === 'stage') {
    tgt.position.set(STAGE.x, 0.6, 0);
    scene.fog = new THREE.FogExp2('#D8C8F4', 0.035);
    scene.background = new THREE.Color('#D4C2F2');
    return (
      <>
        <Post cam={cam} env="clear" t={t} />
        <primitive object={tgt} />
        <hemisphereLight args={['#FFFFFF', '#B9A0E8', 1.3]} />
        <directionalLight target={tgt} position={[STAGE.x - 3, 6, 5]} color="#FFFFFF" intensity={2.0} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0004} shadow-radius={14} shadow-blurSamples={24} />
        <directionalLight target={tgt} position={[STAGE.x + 4, 3, -3]} color="#F4C8FF" intensity={1.1} />
        <Stage t={t} />
        <Blobs ps={blobs} />
        {children}
      </>
    );
  }
  tgt.position.set(0, BED.top, 0);
  const night = set === 'night';
  const lilac = set === 'lilac';
  scene.fog = new THREE.FogExp2(night ? '#1A2140' : lilac ? '#D6C6F2' : '#F2DCC4', 0.02);
  scene.background = new THREE.Color(night ? '#141A30' : lilac ? '#D6C6F2' : '#F2DCC4');
  return (
    <>
      <Post cam={cam} env={POST[set]} t={t} />
      <primitive object={tgt} />
      {/* every light has a visible source: the side window (moon / sun) and the bedside lamp */}
      {night && (
        <>
          <hemisphereLight args={['#33447A', '#140F1E', 0.35]} />
          <directionalLight target={tgt} position={[-6, 3.4, 0.3]} color="#9DB4FF" intensity={2.1 * spot} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0004} shadow-radius={12} shadow-blurSamples={24} />
          <pointLight position={[1.25, 0.82, -0.95]} color="#FFC98A" intensity={2.2} distance={4.5} decay={1.6} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-radius={10} shadow-bias={-0.002} />
        </>
      )}
      {set === 'morning' && (
        <>
          <hemisphereLight args={['#FFF1DE', '#7A5A40', 0.75]} />
          <directionalLight target={tgt} position={[-6, 2.8, 0.4]} color="#FFC27A" intensity={3.6} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0004} shadow-radius={12} shadow-blurSamples={24} />
        </>
      )}
      {lilac && (
        <>
          <hemisphereLight args={['#FFFFFF', '#B89CE8', 0.9]} />
          <directionalLight target={tgt} position={[-6, 3.0, 0.4]} color="#E6D4FF" intensity={2.2} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0004} shadow-radius={12} shadow-blurSamples={24} />
          <pointLight position={[1.25, 0.82, -0.95]} color="#D9A8FF" intensity={2.6} distance={5} decay={1.4} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-radius={10} shadow-bias={-0.002} />
        </>
      )}
      <Bedroom set={set} t={t} clock={clock} />
      <Blobs ps={blobs} />
      {children}
    </>
  );
};
