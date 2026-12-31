// 3D pore cross-section with Komo (comedone boss) + 2 konco, rendered with three.js.
// Bumpy procedural-noise sebum body, physical material (sheen/clearcoat), soft shadows, fog, ACES tone mapping.
import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useVideoConfig} from 'remotion';
import * as THREE from 'three';

export type Mood3 = 'cocky' | 'smug' | 'laugh' | 'curious' | 'surprised' | 'panic' | 'calm' | 'sleep' | 'sad' | 'shiver' | 'tease';

// cheap deterministic 3D value noise
const hash = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
const smooth = (t: number) => t * t * (3 - 2 * t);
const vnoise = (x: number, y: number, z: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = smooth(x - xi), yf = smooth(y - yi), zf = smooth(z - zi);
  let v = 0;
  for (let dx = 0; dx < 2; dx++)
    for (let dy = 0; dy < 2; dy++)
      for (let dz = 0; dz < 2; dz++) {
        const w = (dx ? xf : 1 - xf) * (dy ? yf : 1 - yf) * (dz ? zf : 1 - zf);
        v += w * hash(xi + dx, yi + dy, zi + dz);
      }
  return v;
};
const fbm = (x: number, y: number, z: number) => vnoise(x, y, z) * 0.6 + vnoise(x * 2.3, y * 2.3, z * 2.3) * 0.3 + vnoise(x * 5.1, y * 5.1, z * 5.1) * 0.1;

// lumpy plug geometry (capsule displaced by bumps)
const usePlugGeo = (seed: number, bump: number) =>
  useMemo(() => {
    const g = new THREE.CapsuleGeometry(1, 2.2, 24, 48);
    const p = g.attributes.position as THREE.BufferAttribute;
    const n = g.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      // round "pebbles" of sebum: cellular-ish bumps from high-frequency noise
      const b = Math.pow(fbm(x * 3.2 + seed, y * 3.2, z * 3.2 + seed), 1.6) * bump;
      p.setXYZ(i, x + n.getX(i) * b, y + n.getY(i) * b, z + n.getZ(i) * b);
    }
    g.computeVertexNormals();
    return g;
  }, [seed, bump]);

const useCapGeo = (seed: number) =>
  useMemo(() => {
    const g = new THREE.SphereGeometry(1.06, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.42);
    const p = g.attributes.position as THREE.BufferAttribute;
    const n = g.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const b = fbm(x * 6 + seed, y * 6, z * 6) * 0.12;
      p.setXYZ(i, x + n.getX(i) * b, y + n.getY(i) * b, z + n.getZ(i) * b);
    }
    g.computeVertexNormals();
    return g;
  }, [seed]);

const INK = '#2B1D18';
// cottage-cheese sebum pebbles scattered over the lower body
const Pebbles: React.FC<{seed: number; color: THREE.Color}> = ({seed, color}) => {
  const pts = useMemo(() => {
    const out: [number, number, number, number][] = [];
    let k = 0;
    for (let i = 0; i < 420; i++) {
      const a = hash(i, seed, 1) * Math.PI * 2;
      const y = -2.0 + hash(i, seed, 2) * 2.55; // capsule from -2.1 .. 0.55 (below face)
      // capsule radius at y
      const ry = y < -1.1 ? Math.sqrt(Math.max(0, 1 - Math.pow((y + 1.1) / 1, 2))) : 1;
      if (ry < 0.15) continue;
      const r = 0.1 + hash(i, seed, 3) * 0.1;
      if (Math.cos(a) > 0.25 && y > -0.2) continue; // keep the face area clear
      out.push([Math.sin(a) * ry * 1.02, y, Math.cos(a) * ry * 1.02, r]);
      k++;
    }
    return out;
  }, [seed]);
  return (
    <group>
      {pts.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <sphereGeometry args={[r, 12, 10]} />
          <meshPhysicalMaterial color={color} roughness={0.45} sheen={0.5} sheenColor="#FFF5DA" clearcoat={0.3} />
        </mesh>
      ))}
    </group>
  );
};
const Eye: React.FC<{x: number; mood: Mood3; T: number; side: number}> = ({x, mood, side}) => {
  const big = mood === 'surprised' || mood === 'panic';
  const closed = mood === 'sleep';
  const happy = mood === 'laugh' || mood === 'tease';
  const lid = mood === 'smug' || mood === 'cocky' || mood === 'calm' ? 0.45 : mood === 'shiver' ? 0.2 : 0;
  const r = big ? 0.3 : 0.24;
  if (closed || happy)
    return (
      <mesh position={[x, happy ? 0.02 : 0, 0.93]} rotation={[0, 0, happy ? Math.PI : 0]}>
        <torusGeometry args={[0.16, 0.035, 12, 24, Math.PI]} />
        <meshStandardMaterial color={INK} roughness={0.5} />
      </mesh>
    );
  return (
    <group position={[x, 0, 0.82]}>
      <mesh scale={[1, 1.2, 0.6]}>
        <sphereGeometry args={[r, 32, 24]} />
        <meshPhysicalMaterial color="#FFFFFF" roughness={0.15} clearcoat={1} clearcoatRoughness={0.1} />
      </mesh>
      <mesh position={[side * (mood === 'smug' || mood === 'cocky' ? 0.06 : 0), mood === 'sad' ? -0.05 : -0.02, r * 0.55]}>
        <sphereGeometry args={[mood === 'panic' ? 0.07 : 0.11, 24, 16]} />
        <meshStandardMaterial color="#120B08" roughness={0.2} />
      </mesh>
      <mesh position={[0.04, 0.05, r * 0.62]}>
        <sphereGeometry args={[0.03, 12, 8]} />
        <meshBasicMaterial color="#fff" />
      </mesh>
      {lid > 0 && (
        <mesh position={[0, r * 1.2 * (1 - lid * 1.2) + 0.02, 0.02]} scale={[1.08, 0.6, 0.7]}>
          <sphereGeometry args={[r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#E9CF93" roughness={0.6} />
        </mesh>
      )}
    </group>
  );
};
const Face3: React.FC<{mood: Mood3; talk: number; T: number}> = ({mood, talk, T}) => {
  const browTilt =
    mood === 'cocky' || mood === 'smug' ? -0.35 : mood === 'sad' || mood === 'panic' || mood === 'shiver' ? 0.35 : 0;
  const browUp = mood === 'surprised' || mood === 'curious' ? 0.12 : 0;
  const open = talk;
  return (
    <group position={[0, 0.55, 0.28]}>
      <Eye x={-0.36} mood={mood} T={T} side={1} />
      <Eye x={0.36} mood={mood} T={T} side={1} />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.36, 0.42 + browUp + (mood === 'cocky' && s > 0 ? 0.06 : 0), 0.92]} rotation={[0, 0, Math.PI / 2 + s * browTilt]}>
          <capsuleGeometry args={[0.045, 0.26, 6, 12]} />
          <meshStandardMaterial color="#2A1A12" roughness={0.7} />
        </mesh>
      ))}
      {/* mouth */}
      {mood === 'panic' || mood === 'surprised' ? (
        <mesh position={[0, -0.42, 0.9]} scale={[1, 1 + open * 0.6, 0.4]}>
          <sphereGeometry args={[0.13, 24, 16]} />
          <meshStandardMaterial color="#5E1621" roughness={0.6} />
        </mesh>
      ) : mood === 'sleep' ? (
        <mesh position={[0, -0.4, 0.92]} scale={[1, 0.8, 0.4]}>
          <sphereGeometry args={[0.06, 16, 12]} />
          <meshStandardMaterial color="#5E1621" />
        </mesh>
      ) : mood === 'shiver' ? (
        <mesh position={[0, -0.38, 0.9]}>
          <boxGeometry args={[0.38, 0.12, 0.08]} />
          <meshStandardMaterial color="#F8F8F8" roughness={0.3} />
        </mesh>
      ) : (
        <group position={[0, -0.36, 0.9]} rotation={[0, 0, mood === 'sad' ? Math.PI : 0]}>
          <mesh scale={[1, 0.5 + open * 1.4 + (mood === 'laugh' || mood === 'tease' ? 0.8 : 0), 0.45]} position={[0, mood === 'sad' ? 0.06 : -0.02, 0]}>
            <sphereGeometry args={[mood === 'laugh' || mood === 'tease' ? 0.24 : 0.2, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
            <meshStandardMaterial color="#5E1621" roughness={0.6} side={THREE.DoubleSide} />
          </mesh>
          <mesh rotation={[0, 0, (mood === 'smug' || mood === 'cocky') && open < 0.2 ? 0.15 : 0]}>
            <torusGeometry args={[mood === 'laugh' || mood === 'tease' ? 0.24 : 0.2, 0.03, 10, 32, Math.PI]} />
            <meshStandardMaterial color="#3A1410" />
          </mesh>
        </group>
      )}
    </group>
  );
};

const NightCap3: React.FC = () => (
  <group position={[0, 1.42, 0]}>
    <mesh position={[0, -0.05, 0]}>
      <torusGeometry args={[0.98, 0.14, 12, 48]} />
      <meshStandardMaterial color="#F5F5F5" roughness={0.9} />
    </mesh>
    <mesh position={[0.25, 0.55, 0]} rotation={[0, 0, -0.5]}>
      <coneGeometry args={[0.95, 1.6, 32, 8, true]} />
      <meshStandardMaterial color="#3B82F6" roughness={0.85} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0.75, 1.25, 0]}>
      <sphereGeometry args={[0.22, 20, 14]} />
      <meshStandardMaterial color="#FFFFFF" roughness={1} />
    </mesh>
  </group>
);

export const Plug3: React.FC<{x: number; y: number; s: number; mood: Mood3; talk: number; T: number; seed?: number; cap?: boolean; shake?: number; frost?: number; arms?: 'grip' | 'up'}> = ({x, y, s, mood, talk, T, seed = 1, cap, shake = 0, frost = 0, arms = 'grip'}) => {
  const body = usePlugGeo(seed, 0.12);
  const tip = useCapGeo(seed + 3);
  const sx = shake ? Math.sin(T * 70) * shake * 0.03 : 0;
  const bob = Math.sin(T * 3 + seed) * 0.04 + talk * 0.05;
  const sebum = new THREE.Color('#F2DCA0').lerp(new THREE.Color('#BFD8F2'), frost * 0.6);
  return (
    <group position={[x + sx, y + bob, 0]} scale={s}>
      <mesh geometry={body} castShadow receiveShadow>
        <meshPhysicalMaterial color={sebum} roughness={0.55} sheen={0.6} sheenColor="#FFF3D0" clearcoat={0.25} clearcoatRoughness={0.5} emissive="#B0642A" emissiveIntensity={0.08} />
      </mesh>
      <Pebbles seed={seed} color={sebum.clone().offsetHSL(0, 0.05, 0.04)} />
      {/* oxidised dark tip */}
      <mesh geometry={tip} position={[0, 1.15, 0]} castShadow>
        <meshStandardMaterial color="#2C1E17" roughness={0.75} />
      </mesh>
      <Face3 mood={mood} talk={talk} T={T} />
      {/* arms gripping pore wall */}
      {[-1, 1].map((d) => (
        <mesh key={d} position={[d * 1.25, arms === 'up' ? 0.4 : -0.1, 0.2]} rotation={[0, 0, d * (arms === 'up' ? -0.5 : 0.9)]} castShadow>
          <capsuleGeometry args={[0.07, 0.7, 6, 10]} />
          <meshStandardMaterial color="#8B5A2B" roughness={0.6} />
        </mesh>
      ))}
      {cap && <NightCap3 />}
    </group>
  );
};

// skin slab with concave pore channels
const PoreChannel: React.FC<{x: number; w: number; depth: number}> = ({x, w, depth}) => (
  <group position={[x, 2.3 - depth / 2, -0.75 + 0.75]}>
    <mesh receiveShadow>
      <cylinderGeometry args={[w / 2, w / 2 * 0.9, depth, 48, 1, true, Math.PI / 2, Math.PI]} />
      <meshStandardMaterial color="#9C3846" roughness={0.75} side={THREE.BackSide} />
    </mesh>
    <mesh position={[0, -depth / 2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[w / 2 * 0.9, 32, Math.PI, Math.PI]} />
      <meshStandardMaterial color="#6E2230" roughness={0.9} />
    </mesh>
  </group>
);
const Fat: React.FC = () => {
  const balls = useMemo(() => Array.from({length: 30}, (_, i) => [(i * 0.71) % 8 - 4, -3.9 - ((i * 0.37) % 1.2), 0.05 + (i % 3) * 0.08, 0.32 + (i % 4) * 0.06]), []);
  return (
    <group>
      {balls.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} receiveShadow>
          <sphereGeometry args={[r, 24, 16]} />
          <meshPhysicalMaterial color="#F2C14E" roughness={0.3} clearcoat={0.6} emissive="#8A5A00" emissiveIntensity={0.15} />
        </mesh>
      ))}
    </group>
  );
};

export type Scene3 = {
  T: number;
  night: number; // 0 day bathroom, 1 night bedroom
  komo: Mood3;
  konco: Mood3;
  talkK: number;
  talkC: number;
  cap?: boolean;
  shake?: number;
  frost?: number;
  red?: number;
  gel?: number;
  pimple?: number; // 0 none, >0 inflamed bump over the main pore
  squeeze?: number; // 0..1 fingers pressing the bump

  komoArms?: 'grip' | 'up';
  camZ?: number;
  camX?: number;
  camY?: number;
  w?: number;
  h?: number;
  look?: [number, number, number];
};
// [x, width, depth]
const PORES: [number, number, number][] = [
  [0, 2.5, 5.0],
  [-2.25, 1.25, 3.3],
  [2.25, 1.25, 3.3],
  [-3.6, 0.7, 2.2],
  [3.6, 0.7, 2.2],
];
const SEGS: [number, number][] = (() => {
  const edges = [...PORES].sort((a, b) => a[0] - b[0]).map(([x, w]) => [x - w / 2, x + w / 2]);
  const out: [number, number][] = [];
  let cur = -6;
  for (const [a, b] of edges) {
    out.push([cur, a]);
    cur = b;
  }
  out.push([cur, 6]);
  return out;
})();
// raised, inflamed pimple: smooth gaussian mound blending into the skin, red centre, pus head; squeeze narrows it and pushes it up
const Pimple: React.FC<{size: number; squeeze: number; T: number}> = ({size, squeeze, T}) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let k = 0; k <= 40; k++) {
      const r = (1 - k / 40) * 1.75;
      // round dome (radius 1.35) with a soft flared base into the skin
      const dome = r < 1.35 ? Math.pow(1 - (r / 1.35) ** 2, 0.6) : 0;
      const flare = 0.12 * Math.exp(-((r - 1.35) ** 2) / 0.05);
      pts.push(new THREE.Vector2(Math.max(0.0001, r), Math.max(dome, flare)));
    }
    const g = new THREE.LatheGeometry(pts, 72);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const cols: number[] = [];
    const skin = new THREE.Color('#F2BFAE');
    const hot = new THREE.Color('#D8323C');
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const r = Math.sqrt(x * x + z * z);
      const c = skin.clone().lerp(hot, Math.min(1, 1.15 * Math.exp(-0.9 * r * r)));
      cols.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  const wx = 1 - squeeze * 0.25;
  const h = (0.85 + squeeze * 0.4) * size * (1 + Math.sin(T * 6) * 0.015 * (1 - squeeze));
  return (
    <group position={[0, 2.29, -0.72]}>
      <mesh geometry={geo} scale={[wx, h, 0.46]} castShadow receiveShadow>
        <meshPhysicalMaterial vertexColors roughness={0.42} clearcoat={0.45} clearcoatRoughness={0.35} sheen={0.5} sheenColor="#FFD8CC" emissive="#9A1A22" emissiveIntensity={0.06 + squeeze * 0.12} />
      </mesh>
      {/* whitish pus head */}
      <mesh position={[0, h - 0.05, 0.05]} scale={[0.34 * wx, 0.15 + squeeze * 0.12, 0.3]}>
        <sphereGeometry args={[1, 32, 16]} />
        <meshPhysicalMaterial color="#FBF0CC" roughness={0.22} clearcoat={1} emissive="#C8A050" emissiveIntensity={0.06} />
      </mesh>
    </group>
  );
};
const Slab: React.FC<{red: number; frost: number; gel: number; T: number}> = ({red, frost, gel, T}) => {
  const top = new THREE.Color('#F6C9B8').lerp(new THREE.Color('#E8505B'), red * 0.6).lerp(new THREE.Color('#DCEBFF'), frost * 0.7);
  return (
    <group>
      {/* back wall of dermis (seen inside pores is the channel, elsewhere this) */}
      <mesh position={[0, -1.6, -1.6]} receiveShadow>
        <boxGeometry args={[12, 6.4, 0.4]} />
        <meshStandardMaterial color="#C9606C" roughness={0.7} />
      </mesh>
      {/* dermis + epidermis blocks between pore openings */}
      {SEGS.map(([a, b], i) => (
        <group key={i}>
          <mesh position={[(a + b) / 2, -1.6 + (i === 0 || i === SEGS.length - 1 ? 0 : 0), -0.75]} receiveShadow castShadow>
            <boxGeometry args={[b - a, 6.4, 1.5]} />
            <meshStandardMaterial color="#E2848C" roughness={0.65} />
          </mesh>
          <mesh position={[(a + b) / 2, 1.95, -0.72]} receiveShadow>
            <boxGeometry args={[b - a + 0.02, 0.7, 1.56]} />
            <meshPhysicalMaterial color={top} roughness={0.7} sheen={0.4} sheenColor="#FFE5DA" />
          </mesh>
        </group>
      ))}
      {/* pore bottoms (dermis below the channels) */}
      {PORES.map(([x, w, d], i) => (
        <mesh key={i} position={[x, (2.3 - d - 4.8) / 2, -0.75]} receiveShadow>
          <boxGeometry args={[w, 2.3 - d + 4.8, 1.5]} />
          <meshStandardMaterial color="#E2848C" roughness={0.65} />
        </mesh>
      ))}
      {/* glossy wet gel layer (low roughness) */}
      {gel > 0 && (
        <mesh position={[0, 2.3 + Math.sin(T * 2) * 0.01, -0.3]}>
          <boxGeometry args={[12, 0.12 + gel * 0.18, 1.6]} />
          <meshPhysicalMaterial color="#FFE7AA" roughness={0.05} transmission={0.6} thickness={0.4} transparent opacity={0.55 * gel} clearcoat={1} />
        </mesh>
      )}
      {PORES.map(([x, w, d], i) => (
        <PoreChannel key={i} x={x} w={w} depth={d} />
      ))}
      <Fat />
    </group>
  );
};

const CamSet: React.FC<{pos: [number, number, number]; at?: [number, number, number]; fov: number}> = ({pos, at, fov}) => {
  const {camera} = useThree();
  camera.position.set(pos[0], pos[1], pos[2]);
  (camera as THREE.PerspectiveCamera).fov = fov;
  if (at) camera.lookAt(at[0], at[1], at[2]);
  else camera.lookAt(pos[0], pos[1], 0);
  camera.updateProjectionMatrix();
  return null;
};
// standalone figurine (for the CTA table shot)
export const Figurine3D: React.FC<{T: number; w: number; h: number; mood: Mood3}> = ({T, w, h, mood}) => (
  <ThreeCanvas width={w} height={h} style={{position: 'absolute', inset: 0}} gl={{antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping}} camera={{position: [0, 0.3, 7.5], fov: 40}}>
    <CamSet pos={[0, 0.3, 7.5]} fov={40} />
    <hemisphereLight args={['#8FA8E8', '#3A2418', 0.7]} />
    <directionalLight position={[-5, 4, 6]} intensity={2.2} color="#FFC27A" />
    <directionalLight position={[5, 3, -5]} intensity={1.4} color="#9CC0FF" />
    <group rotation={[0, Math.sin(T * 0.8) * 0.25, 0]}>
      <Plug3 x={0} y={-0.3} s={1} mood={mood} talk={0} T={T} seed={1} />
    </group>
  </ThreeCanvas>
);
export const PoreWorld3D: React.FC<Scene3> = (p) => {
  const vc = useVideoConfig();
  const width = p.w ?? vc.width;
  const height = p.h ?? vc.height;
  const {T, night} = p;
  const key = new THREE.Color('#FFE0B0').lerp(new THREE.Color('#8FB0FF'), night);
  return (
    <ThreeCanvas
      width={width}
      height={height}
      style={{position: 'absolute', inset: 0}}
      gl={{antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}
      shadows
      camera={{position: [p.camX ?? 0, p.camY ?? 0.6, p.camZ ?? 13], fov: 42}}
    >
      <CamSet pos={[p.camX ?? 0, p.camY ?? 0.63, p.camZ ?? 13]} at={p.look} fov={42} />
      {/* warm key fill so the sebum stays creamy at night (not grey) */}
      {night > 0 && <directionalLight position={[-2, 3, 10]} intensity={1.3 * night} color="#FFD9A0" />}
      <fog attach="fog" args={[night ? '#1B2C5C' : '#E9C792', 12, 26]} />
      <hemisphereLight args={[night ? '#5B78C8' : '#FFF1D6', night ? '#3A1A2A' : '#7A4030', 0.55 + (1 - night) * 0.25]} />
      <directionalLight position={[-5, 9, 8]} intensity={night ? 0.9 : 2.2} color={key} castShadow shadow-mapSize={[1024, 1024]} shadow-radius={6} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} />
      {/* rim / fresnel back light */}
      <directionalLight position={[6, 4, -6]} intensity={night ? 1.4 : 1.0} color={night ? '#9CC0FF' : '#FFF6E0'} />
      {night > 0 && <pointLight position={[-6, 3, 4]} intensity={18 * night} distance={16} color="#FFB45E" />}
      <Slab red={p.red ?? 0} frost={p.frost ?? 0} gel={p.gel ?? 0} T={T} />
      {(p.pimple ?? 0) > 0 && <Pimple size={p.pimple ?? 0} squeeze={p.squeeze ?? 0} T={T} />}
      <Plug3 x={0} y={-0.25} s={0.92} mood={p.komo} talk={p.talkK} T={T} seed={1} cap={p.cap} frost={(p.frost ?? 0) * 0.4} arms={p.komoArms} />
      <Plug3 x={-2.25} y={0.55} s={0.44} mood={p.konco} talk={p.talkC} T={T + 0.7} seed={5} cap={p.cap} shake={p.shake} frost={p.frost} />
      <Plug3 x={2.25} y={0.55} s={0.44} mood={p.konco} talk={p.talkC} T={T + 1.3} seed={9} cap={p.cap} shake={p.shake} frost={p.frost} />
    </ThreeCanvas>
  );
};
