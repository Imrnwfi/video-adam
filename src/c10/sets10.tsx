// Style 10 sets (three.js): Malaysian tiled bathroom with palm-leaf gobo, toilet with clean cutaway,
// stream / droplets / crown splash physics, clinical test lab, night graves with lantern + mist,
// zinc roof hail insert, wooden desk with the real book cover.
import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {continueRender, delayRender, staticFile} from 'remotion';
import {ceramic, clay, goboTex, plainTile, RBox, tileTex} from './clay';

const rnd = (i: number) => {
  const v = Math.sin(i * 91.7 + 17.3) * 43758.5453;
  return v - Math.floor(v);
};

/* ---------- lighting rigs (every set has a visible, motivated source) ---------- */
export const BathLights: React.FC = () => {
  const spot = useMemo(() => {
    const s = new THREE.SpotLight('#FFD9A0', 26, 9, 0.55, 0.6, 1.2);
    s.position.set(-2.4, 2.6, 1.4);
    s.map = goboTex();
    s.castShadow = true;
    s.shadow.mapSize.set(2048, 2048);
    s.shadow.bias = -0.0004;
    s.shadow.radius = 6;
    s.target.position.set(0.3, 0.6, -0.6);
    return s;
  }, []);
  return (
    <>
      <primitive object={spot} />
      <primitive object={spot.target} />
      <hemisphereLight args={['#BFE3E8', '#6E5440', 0.9]} />
      <directionalLight position={[2, 3, 3]} intensity={0.35} color="#CFE6FF" />
    </>
  );
};
export const LabLights: React.FC = () => (
  <>
    <hemisphereLight args={['#F2F8FF', '#9FB3C8', 1.4]} />
    <directionalLight position={[0.5, 4, 2]} intensity={2.2} color="#F4FAFF" castShadow shadow-mapSize={[2048, 2048]} shadow-radius={8} shadow-bias={-0.0004} />
  </>
);
export const NightLights: React.FC<{lantern: [number, number, number]}> = ({lantern}) => (
  <>
    <hemisphereLight args={['#3F7F99', '#1A2E38', 1.6]} />
    <directionalLight position={[-3, 5, -4]} intensity={1.4} color="#9FD3FF" />
    <pointLight position={[lantern[0], lantern[1] + 0.12, lantern[2]]} intensity={3.5} distance={4} decay={1.6} color="#FFB45A" castShadow shadow-mapSize={[1024, 1024]} shadow-radius={6} />
  </>
);
export const DeskLights: React.FC = () => {
  const spot = useMemo(() => {
    const s = new THREE.SpotLight('#FFE1B0', 30, 8, 0.5, 0.7, 1.2);
    s.position.set(-1.6, 3, 1.6);
    s.map = goboTex();
    s.castShadow = true;
    s.shadow.mapSize.set(2048, 2048);
    s.shadow.radius = 6;
    s.shadow.bias = -0.0004;
    s.target.position.set(0, 0.8, 0);
    return s;
  }, []);
  return (
    <>
      <primitive object={spot} />
      <primitive object={spot.target} />
      <hemisphereLight args={['#FFE9CF', '#5A4030', 0.8]} />
    </>
  );
};

/* ---------- dust motes in the light beam ---------- */
export const Motes: React.FC<{t: number; n?: number; c?: string; box?: [number, number, number]; at?: [number, number, number]}> = ({t, n = 70, c = '#FFE9C0', box = [2.4, 1.6, 1.6], at = [0, 0.9, 0]}) => {
  const g = useMemo(() => new THREE.BufferGeometry(), []);
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = at[0] + (rnd(i) - 0.5) * box[0] + Math.sin(t * 0.3 + i) * 0.05;
    pos[i * 3 + 1] = at[1] + (((rnd(i + 50) + t * 0.02 * (0.5 + rnd(i + 9))) % 1) - 0.5) * box[1];
    pos[i * 3 + 2] = at[2] + (rnd(i + 100) - 0.5) * box[2];
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return (
    <points geometry={g}>
      <pointsMaterial color={c} size={0.012} transparent opacity={0.8} depthWrite={false} />
    </points>
  );
};

/* ---------- bathroom ---------- */
export const Bathroom: React.FC = () => {
  const wall = useMemo(() => tileTex('#2F7C8C', '#F3EEDF', '#E2A23B', [5, 3]), []);
  const floor = useMemo(() => plainTile('#D9CDB8', '#A99A82', [8, 8]), []);
  const mWall = useMemo(() => new THREE.MeshStandardMaterial({map: wall, roughness: 0.5}), [wall]);
  const mFloor = useMemo(() => new THREE.MeshStandardMaterial({map: floor, roughness: 0.6}), [floor]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mFloor} receiveShadow>
        <planeGeometry args={[6, 6]} />
      </mesh>
      <mesh position={[0, 1.5, -1.2]} material={mWall} receiveShadow>
        <planeGeometry args={[6, 3]} />
      </mesh>
      <mesh position={[2.2, 1.5, 0]} rotation={[0, -Math.PI / 2, 0]} material={mWall} receiveShadow>
        <planeGeometry args={[6, 3]} />
      </mesh>
      {/* window on the left wall = key light source */}
      <group position={[-1.6, 1.7, -1.18]}>
        <RBox s={[0.9, 0.9, 0.06]} r={0.03} m={clay('#F2EBDD')} />
        <mesh position={[0, 0, 0.035]} material={new THREE.MeshBasicMaterial({color: '#FFF3D6'})}>
          <planeGeometry args={[0.78, 0.78]} />
        </mesh>
        <RBox s={[0.04, 0.8, 0.04]} p={[0, 0, 0.05]} m={clay('#C9B99C')} />
        <RBox s={[0.8, 0.04, 0.04]} p={[0, 0, 0.05]} m={clay('#C9B99C')} />
      </group>
      {/* tap + hose (paip bidet) and a red pail */}
      <RBox s={[0.08, 0.08, 0.06]} p={[0.9, 0.7, -1.15]} m={clay('#C0C6CC', {rough: 0.3})} />
      <mesh position={[1.0, 0.25, -1.0]} material={clay('#E04A3C', {rough: 0.6})} castShadow>
        <cylinderGeometry args={[0.17, 0.13, 0.32, 24]} />
      </mesh>
      <mesh position={[1.0, 0.39, -1.0]} rotation={[-Math.PI / 2, 0, 0]} material={new THREE.MeshPhysicalMaterial({color: '#7FB9D6', roughness: 0.05, transmission: 0.4, transparent: true, opacity: 0.85})}>
        <circleGeometry args={[0.16, 24]} />
      </mesh>
      <mesh position={[-1.3, 0.04, 0.2]} rotation={[-Math.PI / 2, 0, 0]} material={clay('#5B8F5A')} receiveShadow>
        <planeGeometry args={[0.5, 0.35]} />
      </mesh>
    </group>
  );
};

/* ---------- toilet (sitting type) with optional cutaway ---------- */
const OUT: [number, number][] = [[0.12, 0], [0.14, 0.04], [0.15, 0.16], [0.2, 0.3], [0.25, 0.4], [0.26, 0.43]];
const INN: [number, number][] = [[0.23, 0.43], [0.22, 0.39], [0.17, 0.3], [0.1, 0.2], [0.05, 0.13], [0.0, 0.12]];
export const WATER_Y = 0.24;
export const Toilet: React.FC<{cut?: boolean; seat?: boolean}> = ({cut, seat = true}) => {
  const prof = useMemo(() => [...OUT, ...INN].map(([r, y]) => new THREE.Vector2(r, y)), []);
  const bowl = useMemo(() => new THREE.LatheGeometry(prof, 64, 0, cut ? Math.PI : Math.PI * 2), [prof, cut]);
  const cap = useMemo(() => {
    if (!cut) return null;
    const sh = new THREE.Shape();
    const poly = [...OUT, ...INN.slice().reverse().map(([r, y]) => [r, y] as [number, number])];
    // ring between outer and inner (inner reversed as one closed loop)
    const loop = [...OUT, ...INN];
    sh.moveTo(loop[0][0], loop[0][1]);
    loop.slice(1).forEach(([r, y]) => sh.lineTo(r, y));
    sh.closePath();
    void poly;
    const g = new THREE.ShapeGeometry(sh);
    const p = g.attributes.position;
    const a = new Float32Array(p.count * 3 * 2);
    for (let i = 0; i < p.count; i++) {
      const r = p.getX(i);
      const y = p.getY(i);
      a.set([0, y, r], i * 3);
      a.set([0, y, -r], (p.count + i) * 3);
    }
    const idx = Array.from(g.index!.array);
    const idx2 = [...idx, ...idx.map((v) => v + p.count)];
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(a, 3));
    out.setIndex(idx2);
    out.computeVertexNormals();
    return out;
  }, [cut]);
  const mC = useMemo(() => ceramic(), []);
  mC.side = THREE.DoubleSide;
  const water = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#9BD7EA', roughness: 0.05, transparent: true, opacity: 0.75, side: THREE.DoubleSide}), []);
  return (
    <group>
      <mesh geometry={bowl} material={mC} castShadow receiveShadow />
      {cap && <mesh geometry={cap} material={new THREE.MeshStandardMaterial({color: '#F08A2C', roughness: 0.7, side: THREE.DoubleSide})} />}
      {/* water surface */}
      <mesh position={[0, WATER_Y, 0]} rotation={[-Math.PI / 2, 0, 0]} material={water}>
        {cut ? <circleGeometry args={[0.145, 40, -Math.PI / 2, Math.PI]} /> : <circleGeometry args={[0.145, 40]} />}
      </mesh>
      {cut && (
        <mesh position={[0, (WATER_Y + 0.12) / 2, 0]} rotation={[0, Math.PI / 2, 0]} material={new THREE.MeshStandardMaterial({color: '#7FC6E0', transparent: true, opacity: 0.55, side: THREE.DoubleSide})}>
          <planeGeometry args={[0.28, WATER_Y - 0.12]} />
        </mesh>
      )}
      {/* tank behind */}
      <RBox s={[0.42, 0.42, 0.18]} r={0.05} p={[0, 0.62, -0.32]} m={mC} />
      <RBox s={[0.12, 0.03, 0.05]} r={0.012} p={[0.12, 0.85, -0.3]} m={clay('#C0C6CC', {rough: 0.3})} />
      {seat && !cut && (
        <mesh position={[0, 0.445, 0]} rotation={[-Math.PI / 2, 0, 0]} material={clay('#FFFFFF', {rough: 0.4})} castShadow>
          <ringGeometry args={[0.15, 0.26, 48]} />
        </mesh>
      )}
    </group>
  );
};

/* ---------- stream + breakup droplets + splash ---------- */
const pee = new THREE.MeshPhysicalMaterial({color: '#F4E07A', roughness: 0.05, transparent: true, opacity: 0.75, emissive: '#6B5A10', emissiveIntensity: 0.15});
const blueM = new THREE.MeshPhysicalMaterial({color: '#2F7BFF', roughness: 0.05, transparent: true, opacity: 0.85});
export const Stream: React.FC<{t: number; from: [number, number, number]; to: [number, number, number]; breakAt?: number; speed?: number; on?: number; blue?: boolean}> = ({t, from, to, breakAt = 0.45, speed = 1.6, on = 1, blue}) => {
  const mat = blue ? blueM : pee;
  if (on <= 0) return null;
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  // a slight arc: control point pulled forward
  const ctrl = a.clone().lerp(b, 0.25).add(new THREE.Vector3(0, 0.04, 0));
  const curve = new THREE.QuadraticBezierCurve3(a, ctrl, b);
  const cont = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(Array.from({length: 12}, (_, i) => curve.getPoint((i / 11) * breakAt))),
    20,
    0.009,
    8,
    false,
  );
  const drops = Array.from({length: 26}, (_, i) => {
    const u = breakAt + (((i / 26 + t * speed) % 1) * (1 - breakAt));
    return curve.getPoint(u);
  });
  return (
    <group>
      <mesh geometry={cont} material={mat} />
      {drops.map((p, i) => (
        <mesh key={i} position={p} material={mat} scale={[1, 1.5, 1]}>
          <sphereGeometry args={[0.009 + (i % 3) * 0.002, 10, 8]} />
        </mesh>
      ))}
    </group>
  );
};
// droplets flying out of the bowl in ballistic arcs (count grows with `amount`)
export const Splash: React.FC<{t: number; at: [number, number, number]; amount: number; spread?: number; power?: number; color?: string; seed?: number}> = ({t, at, amount, spread = 1, power = 1, color, seed = 0}) => {
  const m = useMemo(() => (color ? new THREE.MeshPhysicalMaterial({color, roughness: 0.05, transparent: true, opacity: 0.85}) : pee), [color]);
  const n = Math.round(60 * amount);
  return (
    <group>
      {Array.from({length: n}, (_, i) => {
        const T = 0.7 + rnd(i + seed) * 0.4;
        const age = (t + rnd(i + 30 + seed) * T) % T;
        const ang = rnd(i + 60 + seed) * Math.PI * 2;
        const v = (0.5 + rnd(i + 90 + seed) * 0.9) * power;
        const vy = (1.0 + rnd(i + 120 + seed) * 1.2) * power;
        const x = at[0] + Math.cos(ang) * v * age * spread;
        const z = at[2] + Math.sin(ang) * v * age * spread;
        const y = at[1] + vy * age - 4.9 * age * age;
        if (y < 0) return null;
        return (
          <mesh key={i} position={[x, y, z]} material={m}>
            <sphereGeometry args={[0.007 + rnd(i) * 0.006, 8, 6]} />
          </mesh>
        );
      })}
    </group>
  );
};
// slow-mo crown splash macro (one drop hits, crown rises, tips fly)
export const Crown: React.FC<{k: number}> = ({k}) => {
  const water = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#BFE6F2', roughness: 0.02, transmission: 0.3, transparent: true, opacity: 0.9, clearcoat: 1}), []);
  const dropY = k < 0.3 ? 0.6 - (k / 0.3) * 0.6 : -1;
  const c = Math.max(0, (k - 0.3) / 0.7);
  const h = Math.sin(Math.min(1, c * 1.4) * Math.PI) * 0.18;
  const r = 0.05 + c * 0.16;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={water}>
        <circleGeometry args={[2, 64]} />
      </mesh>
      {dropY > 0 && (
        <mesh position={[0, dropY, 0]} scale={[1, 1.4, 1]} material={pee}>
          <sphereGeometry args={[0.04, 20, 16]} />
        </mesh>
      )}
      {c > 0 && (
        <group>
          <mesh position={[0, h / 2, 0]} material={water}>
            <cylinderGeometry args={[r, r * 0.85, h, 48, 1, true]} />
          </mesh>
          {Array.from({length: 16}, (_, i) => {
            const a = (i / 16) * Math.PI * 2;
            const fly = Math.max(0, c - 0.35) * 1.6;
            return (
              <mesh key={i} position={[Math.cos(a) * (r + fly * 0.3), h + fly * 0.35 - fly * fly * 0.3, Math.sin(a) * (r + fly * 0.3)]} material={water}>
                <sphereGeometry args={[0.016, 10, 8]} />
              </mesh>
            );
          })}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} material={new THREE.MeshBasicMaterial({color: '#FFFFFF', transparent: true, opacity: 0.5 * (1 - c)})}>
            <ringGeometry args={[r, r + 0.05 + c * 0.3, 48]} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/* ---------- zinc roof with hail (insert) ---------- */
export const ZincHail: React.FC<{t: number}> = ({t}) => {
  const g = useMemo(() => {
    const geo = new THREE.PlaneGeometry(3, 2, 120, 4);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 18) * 0.03);
    geo.computeVertexNormals();
    return geo;
  }, []);
  const m = useMemo(() => new THREE.MeshStandardMaterial({color: '#AEB6BE', roughness: 0.35, metalness: 0.8}), []);
  const ice = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#EAF6FF', roughness: 0.1, transmission: 0.5, transparent: true, opacity: 0.95}), []);
  return (
    <group>
      <mesh geometry={g} material={m} rotation={[-Math.PI / 2 + 0.25, 0, 0]} receiveShadow />
      {Array.from({length: 40}, (_, i) => {
        const T = 0.8;
        const age = (t + rnd(i) * T) % T;
        const x = (rnd(i + 3) - 0.5) * 2.4;
        const z = (rnd(i + 7) - 0.5) * 1.4;
        const fall = 1.6 - age * 6;
        const y = fall > 0.05 ? fall : 0.05 + Math.abs(Math.sin((age - 0.26) * 14)) * 0.12 * Math.max(0, 1 - (age - 0.26) * 2);
        return (
          <mesh key={i} position={[x, y, z]} material={ice} castShadow>
            <icosahedronGeometry args={[0.035 + rnd(i + 11) * 0.02, 0]} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ---------- clinical test lab: white/blue tiles + tripod spray rig ---------- */
export const Lab: React.FC<{rig?: [number, number]}> = ({rig = [0, 0.55]}) => {
  const tiles = useMemo(() => plainTile('#EEF5FA', '#BFD3E3', [10, 6]), []);
  const tf = useMemo(() => plainTile('#F6FAFC', '#C8D9E6', [10, 10]), []);
  const mW = useMemo(() => new THREE.MeshStandardMaterial({map: tiles, roughness: 0.3}), [tiles]);
  const mF = useMemo(() => new THREE.MeshStandardMaterial({map: tf, roughness: 0.35}), [tf]);
  const steel = useMemo(() => new THREE.MeshStandardMaterial({color: '#9AA6B2', roughness: 0.3, metalness: 0.85}), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mF} receiveShadow>
        <planeGeometry args={[6, 6]} />
      </mesh>
      <mesh position={[0, 1.5, -1.2]} material={mW} receiveShadow>
        <planeGeometry args={[6, 3]} />
      </mesh>
      {/* tripod rig */}
      <group position={[rig[0], 0, rig[1]]}>
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2 + 0.5;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.12, 0.3, Math.sin(a) * 0.12]} rotation={[Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35]} material={steel} castShadow>
              <cylinderGeometry args={[0.008, 0.008, 0.64, 8]} />
            </mesh>
          );
        })}
        <mesh position={[0, 0.66, 0]} material={steel} castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.12, 10]} />
        </mesh>
        <RBox s={[0.08, 0.05, 0.12]} r={0.015} p={[0, 0.72, -0.04]} m={clay('#2F6FD6', {rough: 0.4})} />
      </group>
    </group>
  );
};

/* ---------- night: two graves, lantern, mist ---------- */
export const NightGraves: React.FC<{t: number; lantern: [number, number, number]}> = ({t, lantern}) => {
  const mist = useMemo(() => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const c = cv.getContext('2d')!;
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(200,230,240,0.55)');
    g.addColorStop(1, 'rgba(200,230,240,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(cv);
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={clay('#1F3B33', {rough: 0.95, bump: 0.03})} receiveShadow>
        <planeGeometry args={[14, 14]} />
      </mesh>
      {[-0.55, 0.55].map((x, i) => (
        <group key={x} position={[x, 0, -0.4]}>
          <RBox s={[0.42, 0.12, 0.9]} r={0.05} p={[0, 0.06, 0]} m={clay('#5A4636', {bump: 0.03})} />
          <RBox s={[0.46, 0.04, 0.94]} r={0.015} p={[0, 0.02, 0]} m={clay('#D8D2C4')} />
          <RBox s={[0.16, 0.34, 0.06]} r={0.05} p={[0, 0.25, -0.42]} m={clay('#E8E2D4')} />
          <RBox s={[0.12, 0.24, 0.05]} r={0.04} p={[0, 0.2, 0.42]} m={clay('#E8E2D4')} />
          {i === 0 && <mesh position={[0.05, 0.13, 0.1]} material={clay('#3E7A3A')}><sphereGeometry args={[0.04, 10, 8]} /></mesh>}
        </group>
      ))}
      {/* frangipani tree silhouette */}
      <mesh position={[-1.6, 0.6, -1.4]} material={clay('#3B2A20')} castShadow>
        <cylinderGeometry args={[0.04, 0.07, 1.2, 10]} />
      </mesh>
      {Array.from({length: 7}, (_, i) => (
        <mesh key={i} position={[-1.6 + Math.cos(i) * 0.3, 1.2 + Math.sin(i * 2) * 0.12, -1.4 + Math.sin(i) * 0.3]} material={clay('#24493A')} castShadow>
          <sphereGeometry args={[0.18, 14, 10]} />
        </mesh>
      ))}
      {/* lantern */}
      <group position={lantern}>
        <RBox s={[0.12, 0.16, 0.12]} r={0.02} m={new THREE.MeshStandardMaterial({color: '#FFD08A', emissive: '#FFA040', emissiveIntensity: 1.1, roughness: 0.4})} />
        <RBox s={[0.15, 0.03, 0.15]} r={0.01} p={[0, 0.095, 0]} m={clay('#3A2A1E')} />
        <RBox s={[0.15, 0.03, 0.15]} r={0.01} p={[0, -0.095, 0]} m={clay('#3A2A1E')} />
      </group>
      {/* mist sprites */}
      {Array.from({length: 14}, (_, i) => (
        <sprite key={i} position={[((rnd(i) - 0.5) * 4 + t * 0.05 * (i % 2 ? 1 : -1)) % 3, 0.15 + rnd(i + 4) * 0.2, -1 + rnd(i + 8) * 1.8]} scale={[1.4, 0.6, 1]}>
          <spriteMaterial map={mist} transparent depthWrite={false} opacity={0.5} />
        </sprite>
      ))}
    </group>
  );
};

/* ---------- desk with the real book (cover photo from the user) ---------- */
// textures are loaded OUTSIDE the canvas (useTexReady in the video component) and read synchronously here,
// so the first rendered frame already carries the photo.
const TEX = new Map<string, THREE.Texture>();
export const useTexReady = (files: string[]) => {
  const [ok, setOk] = useState(() => files.every((f) => TEX.has(f)));
  const [h] = useState(() => (ok ? null : delayRender('textures ' + files.join(','))));
  useEffect(() => {
    if (ok) return;
    let left = files.length;
    files.forEach((f) =>
      new THREE.TextureLoader().load(staticFile(f), (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        TEX.set(f, t);
        if (--left === 0) {
          setOk(true);
          if (h !== null) continueRender(h);
        }
      }),
    );
  }, []);
  return ok;
};
const useTex = (file: string) => TEX.get(file) ?? null;
export const BOOK_AR = 1053 / 1493;
export const Book3D: React.FC<{h?: number}> = ({h = 0.9}) => {
  const cover = useTex('solat10/cover.png');
  const w = h * BOOK_AR;
  const d = 0.06;
  const pages = useMemo(() => {
    const cv = document.createElement('canvas');
    cv.width = 64;
    cv.height = 256;
    const c = cv.getContext('2d')!;
    c.fillStyle = '#F4EEDF';
    c.fillRect(0, 0, 64, 256);
    c.strokeStyle = 'rgba(120,100,70,0.25)';
    for (let x = 0; x < 64; x += 2) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, 256);
      c.stroke();
    }
    return new THREE.CanvasTexture(cv);
  }, []);
  const mats = useMemo(() => {
    const pg = new THREE.MeshStandardMaterial({map: pages, roughness: 0.9});
    const back = new THREE.MeshStandardMaterial({color: '#F2F2EE', roughness: 0.5});
    const spine = new THREE.MeshStandardMaterial({color: '#2E8B3A', roughness: 0.5});
    const front = new THREE.MeshPhysicalMaterial({map: cover ?? undefined, color: cover ? '#FFFFFF' : '#2E8B3A', roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.3});
    return [pg, spine, pg, pg, front, back];
  }, [cover, pages]);
  return (
    <mesh material={mats} castShadow receiveShadow position={[0, h / 2, 0]}>
      <boxGeometry args={[w, h, d]} />
    </mesh>
  );
};
export const Desk: React.FC = () => {
  const wood = useMemo(() => {
    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 256;
    const c = cv.getContext('2d')!;
    c.fillStyle = '#9A6A43';
    c.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 60; i++) {
      c.strokeStyle = `rgba(${60 + rnd(i) * 40},${36 + rnd(i) * 20},20,${0.15 + rnd(i + 1) * 0.2})`;
      c.lineWidth = 1 + rnd(i + 2) * 3;
      c.beginPath();
      const y = rnd(i + 3) * 256;
      c.moveTo(0, y);
      for (let x = 0; x <= 512; x += 32) c.lineTo(x, y + Math.sin(x * 0.02 + i) * 6);
      c.stroke();
    }
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 2);
    return t;
  }, []);
  const wall = useMemo(() => tileTex('#2E7D5B', '#F1EAD8', '#E2A23B', [5, 3]), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6, 6]} />
        <meshStandardMaterial map={wood} roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.5, -1.0]} receiveShadow>
        <planeGeometry args={[6, 3]} />
        <meshStandardMaterial map={wall} roughness={0.6} />
      </mesh>
      {/* tasbih, kopiah folded, mug */}
      <mesh position={[0.62, 0.05, 0.1]} material={clay('#E9E4D8')} castShadow>
        <cylinderGeometry args={[0.07, 0.06, 0.1, 20]} />
      </mesh>
      {Array.from({length: 24}, (_, i) => {
        const a = (i / 24) * Math.PI * 2;
        return (
          <mesh key={i} position={[-0.6 + Math.cos(a) * 0.12, 0.015, 0.2 + Math.sin(a) * 0.08]} material={clay('#7A3B2A', {rough: 0.4})} castShadow>
            <sphereGeometry args={[0.016, 8, 6]} />
          </mesh>
        );
      })}
    </group>
  );
};
