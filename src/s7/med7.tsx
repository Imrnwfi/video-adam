// med7 — Style 7 realistic "medical render" sets (three.js): teeth + gums, toothbrush with foam/gel,
// tooth cross-section (enamel / dentin / pulp), enamel macro (hex rods, scratches, pits, coffee stains,
// hydroxyapatite crystals) and a product table. Sets live far apart; the composition picks one per shot.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useFrame, useThree} from '@react-three/fiber';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

export const TEETH = new THREE.Vector3(0, 0, 0);
export const SECTION = new THREE.Vector3(100, 0, 0);
export const MACRO = new THREE.Vector3(200, 0, 0);
export const PROD = new THREE.Vector3(300, 0, 0);

export const ss = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const rr = (i: number) => {
  const x = Math.sin(i * 51.3 + 7.1) * 43758.5453;
  return x - Math.floor(x);
};
const cnv = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
};
const softTex = () =>
  cnv(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.45, 'rgba(255,255,255,0.4)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });
const useEnv = () => {
  const {gl} = useThree();
  return useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const e = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    return e;
  }, [gl]);
};
const Bokeh: React.FC<{t: number; n?: number; spread?: [number, number, number]; c?: string[]; o?: number}> = ({t, n = 26, spread = [14, 10, 4], c = ['#FFC88A', '#FFE2B8', '#FF9A7A'], o = 0.5}) => {
  const soft = useMemo(softTex, []);
  return (
    <>
      {Array.from({length: n}, (_, i) => (
        <sprite key={i} position={[(rr(i + 3) - 0.5) * spread[0] + Math.sin(t * 0.2 + i) * 0.2, (rr(i + 5) - 0.5) * spread[1], -spread[2] - rr(i + 7) * 3]} scale={0.6 + rr(i + 9) * 1.4}>
          <spriteMaterial map={soft} color={c[i % c.length]} transparent opacity={o * (0.4 + rr(i) * 0.6)} depthWrite={false} toneMapped={false} />
        </sprite>
      ))}
    </>
  );
};

/* ================= TEETH + GUMS ================= */
export type TeethProps = {t: number; yellow?: number; stain?: number; bright?: number; scratch?: number; frost?: number};
const UPPER = [0.62, 0.7, 0.88, 0.88, 0.7, 0.62];
const LOWER = [0.5, 0.48, 0.52, 0.52, 0.48, 0.5];
const arc = (ws: number[], R: number) => {
  const tot = ws.reduce((a, b) => a + b + 0.03, 0);
  let s = -tot / 2;
  return ws.map((w) => {
    const c = s + w / 2;
    s += w + 0.03;
    const a = c / R;
    return {w, x: Math.sin(a) * R, z: -R * (1 - Math.cos(a)), a};
  });
};
const toothGeo = (w: number, h: number) => {
  const g = new RoundedBoxGeometry(w, h, 0.42, 6, Math.min(0.2, w * 0.3));
  const pos = g.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  const tip = new THREE.Color('#E8E4DA'),
    neck = new THREE.Color('#E6D2A2');
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / h + 0.5; // 0 = incisal edge, 1 = neck
    const x = pos.getX(i),
      z = pos.getZ(i);
    pos.setZ(i, z + (0.06 - (x * x) / (w * w)) * 0.35 * (z > 0 ? 1 : 0)); // slight front bulge
    const c = tip.clone().lerp(neck, Math.pow(y, 1.4));
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
};
export const Teeth: React.FC<TeethProps> = ({t, yellow = 0.5, stain = 0, bright = 0, scratch = 0, frost = 0}) => {
  const env = useEnv();
  const geos = useMemo(() => ({up: UPPER.map((w) => toothGeo(w, 1.5)), lo: LOWER.map((w) => toothGeo(w, 1.2))}), []);
  const scr = useMemo(
    () =>
      cnv(256, 256, (g) => {
        g.clearRect(0, 0, 256, 256);
        g.strokeStyle = 'rgba(255,255,255,0.8)';
        for (let i = 0; i < 26; i++) {
          g.lineWidth = 0.6 + rr(i) * 1.4;
          g.beginPath();
          const x = rr(i + 40) * 256,
            y = rr(i + 50) * 256;
          g.moveTo(x, y);
          g.lineTo(x + 60 + rr(i + 3) * 80, y + (rr(i + 4) - 0.5) * 30);
          g.stroke();
        }
      }),
    [],
  );
  const toothCol = new THREE.Color('#FFFFFF').lerp(new THREE.Color('#F0C868'), yellow * (1 - bright)).lerp(new THREE.Color('#F4F8FF'), bright * 0.5);
  const up = arc(UPPER, 3.2);
  const lo = arc(LOWER, 2.9);
  const gum = <meshPhysicalMaterial color="#C25A66" roughness={0.38} clearcoat={0.9} clearcoatRoughness={0.15} sheen={0.6} sheenColor="#FFC0C8" envMap={env} envMapIntensity={0.35} />;
  const tooth = <meshPhysicalMaterial vertexColors color={toothCol} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} envMap={env} envMapIntensity={0.3} />;
  return (
    <group position={[TEETH.x, TEETH.y, TEETH.z]}>
      <color attach="background" args={['#160405']} />
      <hemisphereLight args={['#FFF0EA', '#3A1012', 0.3]} />
      <directionalLight position={[2.5, 4, 7]} color="#FFF4EA" intensity={1.3} />
      <pointLight position={[-1.5, 0.5, 4]} color="#FFE8D8" intensity={1.2} distance={10} decay={1.6} />
      <pointLight position={[-3, 3.5, -1.5]} color="#FF9AA0" intensity={6} distance={9} decay={1.5} />
      {/* mouth interior */}
      <mesh position={[0, 0, -3.2]}>
        <planeGeometry args={[30, 20]} />
        <meshStandardMaterial color="#3A080C" roughness={0.6} />
      </mesh>
      <mesh position={[0, -2.9, -2.8]} rotation={[-1.2, 0, 0]}>
        <sphereGeometry args={[2.6, 32, 16]} />
        <meshPhysicalMaterial color="#B5505A" roughness={0.35} clearcoat={0.6} />
      </mesh>
      {/* upper teeth + gum */}
      {up.map((p, i) => (
        <group key={`u${i}`} position={[p.x, 0, p.z]} rotation={[0, p.a, 0]}>
          <mesh geometry={geos.up[i]} position={[0, 0.75, 0]}>
            {tooth}
          </mesh>
          {stain > 0 &&
            [0, 1, 2, 3].map((k) => (
              <mesh key={k} position={[(rr(i * 9 + k) - 0.5) * p.w * 0.7, 0.55 + rr(i * 7 + k) * 0.45, 0.275]}>
                <circleGeometry args={[0.04 + rr(i * 3 + k) * 0.07, 16]} />
                <meshStandardMaterial color="#6A3A18" transparent opacity={stain * 0.75} roughness={0.4} depthWrite={false} />
              </mesh>
            ))}
          {scratch > 0 && (
            <mesh position={[0, 0.65, 0.28]}>
              <planeGeometry args={[p.w * 0.8, 0.9]} />
              <meshBasicMaterial map={scr} transparent opacity={scratch * 0.55} depthWrite={false} />
            </mesh>
          )}
          <mesh position={[0, 2.35, -0.16]}>
            <boxGeometry args={[p.w + 0.12, 2.2, 0.62]} />
            {gum}
          </mesh>
          <mesh position={[0, 1.27, 0.02]} scale={[p.w * 0.52, 0.16, 0.3]}>
            <sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            {gum}
          </mesh>
          <mesh position={[p.w / 2 + 0.015, 1.12, 0.05]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.13, 0.42, 16]} />
            {gum}
          </mesh>
        </group>
      ))}
      {/* lower teeth (behind, overbite) + gum */}
      {lo.map((p, i) => (
        <group key={`l${i}`} position={[p.x, 0, p.z - 0.32]} rotation={[0, p.a, 0]}>
          <mesh geometry={geos.lo[i]} position={[0, -0.82, 0]}>
            {tooth}
          </mesh>
          {stain > 0 &&
            [0, 1].map((k) => (
              <mesh key={k} position={[(rr(i * 5 + k) - 0.5) * p.w * 0.6, -1.1 + rr(i * 4 + k) * 0.3, 0.27]}>
                <circleGeometry args={[0.04 + rr(i + k) * 0.05, 16]} />
                <meshStandardMaterial color="#6A3A18" transparent opacity={stain * 0.7} depthWrite={false} />
              </mesh>
            ))}
          <mesh position={[0, -2.4, -0.16]}>
            <boxGeometry args={[p.w + 0.1, 2.2, 0.6]} />
            {gum}
          </mesh>
          <mesh position={[p.w / 2 + 0.015, -1.32, 0.04]}>
            <coneGeometry args={[0.11, 0.36, 16]} />
            {gum}
          </mesh>
        </group>
      ))}
      {/* cold frost on the teeth (ngilu) */}
      {frost > 0 &&
        Array.from({length: 30}, (_, i) => (
          <mesh key={`f${i}`} position={[(rr(i) - 0.5) * 3.4, 0.2 + rr(i + 1) * 1.6 - ((t * 0.6 + rr(i + 2)) % 1) * 0.6, 0.45]}>
            <octahedronGeometry args={[0.03 + rr(i + 3) * 0.04]} />
            <meshBasicMaterial color="#CFEFFF" transparent opacity={frost * 0.8} toneMapped={false} />
          </mesh>
        ))}
    </group>
  );
};

/* ================= TOOTHBRUSH ================= */
export type BrushProps = {t: number; p: [number, number, number]; rot?: [number, number, number]; scrub?: number; speed?: number; foam?: number; gel?: number};
export const Brush: React.FC<BrushProps> = ({t, p, rot = [0, 0, 0], scrub = 0, speed = 14, foam = 0, gel = 0}) => {
  const env = useEnv();
  const fib = useMemo(() => {
    const list: {x: number; y: number; c: number; l: number; tilt: number}[] = [];
    for (let cx = 0; cx < 11; cx++)
      for (let cy = 0; cy < 4; cy++)
        for (let k = 0; k < 7; k++) {
          const i = cx * 100 + cy * 10 + k;
          list.push({x: -0.65 + cx * 0.13 + (rr(i) - 0.5) * 0.05, y: -0.15 + cy * 0.1 + (rr(i + 1) - 0.5) * 0.05, c: cx % 3 === 1 ? 1 : 0, l: 0.42 + rr(i + 2) * 0.06, tilt: (rr(i + 3) - 0.5) * 0.12});
        }
    return list;
  }, []);
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const ref2 = React.useRef<THREE.InstancedMesh>(null);
  const blue = fib.filter((f) => f.c === 1),
    white = fib.filter((f) => f.c === 0);
  const dx = Math.sin(t * speed) * scrub * 0.35;
  const bend = Math.cos(t * speed) * scrub * 0.25;
  const set = (m: THREE.InstancedMesh | null, arr: typeof fib) => {
    if (!m) return;
    const o = new THREE.Object3D();
    arr.forEach((f, i) => {
      o.position.set(f.x, f.y, -f.l / 2);
      o.rotation.set(Math.PI / 2 + f.tilt, 0, f.tilt + bend * 0.6);
      o.scale.set(1, f.l, 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  };
  useFrame(() => {
    set(ref.current, blue);
    set(ref2.current, white);
  });
  return (
    <group position={[p[0] + dx, p[1], p[2]]} rotation={rot}>
      {/* head + neck + handle (extends to +x) */}
      <mesh position={[0, 0, 0.09]}>
        <boxGeometry args={[1.55, 0.5, 0.16]} />
        <meshPhysicalMaterial color="#B9C0C8" roughness={0.4} clearcoat={0.5} envMap={env} envMapIntensity={0.25} />
      </mesh>
      <mesh position={[1.4, 0, 0.12]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.13, 0.11, 1.4, 20]} />
        <meshPhysicalMaterial color="#B9C0C8" roughness={0.4} clearcoat={0.5} envMap={env} envMapIntensity={0.25} />
      </mesh>
      <mesh position={[3.4, 0, 0.14]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.2, 0.15, 2.8, 24]} />
        <meshPhysicalMaterial color="#2F6FD0" roughness={0.3} clearcoat={1} envMap={env} envMapIntensity={0.6} />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, blue.length]}>
        <cylinderGeometry args={[0.012, 0.012, 1, 6]} />
        <meshStandardMaterial color="#3E9BE0" roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={ref2} args={[undefined, undefined, white.length]}>
        <cylinderGeometry args={[0.012, 0.012, 1, 6]} />
        <meshStandardMaterial color="#EEF2F6" roughness={0.35} />
      </instancedMesh>
      {/* foam at the bristle tips */}
      {foam > 0 &&
        Array.from({length: 44}, (_, i) => {
          const s = (0.03 + rr(i) * 0.07) * Math.min(1, foam * 1.6 - rr(i + 1) * 0.6);
          if (s <= 0.005) return null;
          return (
            <mesh key={i} position={[-0.7 + rr(i + 2) * 1.0, -0.2 + rr(i + 3) * 0.4, -0.46 - rr(i + 4) * 0.12]} scale={s}>
              <sphereGeometry args={[1, 14, 10]} />
              <meshPhysicalMaterial color={gel > 0.5 && i % 3 === 0 ? '#9CD4FF' : '#FFFFFF'} roughness={0.1} clearcoat={1} transmission={0.2} envMap={env} envMapIntensity={0.6} />
            </mesh>
          );
        })}
      {/* blue gel blob on the tips */}
      {gel > 0 && (
        <group position={[-0.1, 0, -0.5]}>
          {Array.from({length: 9}, (_, i) => (
            <mesh key={i} position={[-0.55 + i * 0.13, Math.sin(i) * 0.03, -0.04 * Math.sin(i * 1.7)]} scale={[0.09 * gel, 0.08 * gel, 0.09 * gel]}>
              <sphereGeometry args={[1, 16, 12]} />
              <meshPhysicalMaterial color={i % 2 ? '#4FA8F0' : '#EAF6FF'} roughness={0.05} clearcoat={1} transmission={0.35} thickness={0.2} envMap={env} envMapIntensity={0.8} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

/* ================= CROSS-SECTION ================= */
const OUTER: [number, number][] = [
  [0, -3.6],
  [0.55, -1.6],
  [0.95, 0.3],
  [0.98, 1.4],
  [0.62, 2.6],
  [0.18, 3.45],
  [-0.12, 3.5],
  [-0.58, 2.6],
  [-0.98, 1.4],
  [-0.95, 0.3],
  [-0.55, -1.6],
];
const smoothShape = (pts: [number, number][], sx = 1, sy = 1, dy = 0) => {
  const c = new THREE.CatmullRomCurve3(
    pts.map(([x, y]) => new THREE.Vector3(x * sx, y * sy + dy, 0)),
    true,
    'centripetal',
  );
  const sp = c.getPoints(120);
  const sh = new THREE.Shape();
  sh.moveTo(sp[0].x, sp[0].y);
  sp.slice(1).forEach((p) => sh.lineTo(p.x, p.y));
  return sh;
};
export const Section: React.FC<{t: number; thin?: number; cold?: number; glow?: number}> = ({t, thin = 0, cold = 0, glow = 0}) => {
  const tx = useMemo(() => {
    const dentin = cnv(256, 512, (g) => {
      g.fillStyle = '#EFC64E';
      g.fillRect(0, 0, 256, 512);
      for (let i = 0; i < 60; i++) {
        g.strokeStyle = `rgba(190,130,30,${0.18 + rr(i) * 0.2})`;
        g.lineWidth = 1.5;
        g.beginPath();
        const x = rr(i + 7) * 256;
        g.moveTo(x, 0);
        for (let y = 0; y <= 512; y += 32) g.lineTo(x + Math.sin(y * 0.03 + i) * 6, y);
        g.stroke();
      }
    });
    const pulp = cnv(128, 256, (g) => {
      g.fillStyle = '#C8323A';
      g.fillRect(0, 0, 128, 256);
      g.strokeStyle = 'rgba(255,190,120,0.5)';
      g.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        g.moveTo(20 + i * 18, 256);
        for (let y = 256; y >= 0; y -= 16) g.lineTo(20 + i * 18 + Math.sin(y * 0.08 + i) * 8, y);
        g.stroke();
      }
    });
    const gumT = cnv(256, 256, (g) => {
      g.fillStyle = '#E2959A';
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 900; i++) {
        g.fillStyle = `rgba(${200 + rr(i) * 40},${110 + rr(i + 1) * 40},${120 + rr(i + 2) * 30},0.5)`;
        g.fillRect(rr(i + 3) * 256, rr(i + 4) * 256, 2, 2);
      }
    });
    [dentin, pulp].forEach((x) => {
      x.wrapS = x.wrapT = THREE.RepeatWrapping;
      x.repeat.set(0.4, 0.15);
    });
    return {dentin, pulp, gumT};
  }, []);
  const th = 0.17 - 0.1 * thin; // enamel thickness
  const geos = useMemo(() => {
    const ext = (sh: THREE.Shape, d: number) => new THREE.ExtrudeGeometry(sh, {depth: d, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 4});
    return {
      enamel: ext(smoothShape(OUTER), 0.5),
      pulp: ext(
        smoothShape([
          [0, -3.3],
          [0.12, -1.6],
          [0.3, 0.6],
          [0.22, 1.8],
          [0.02, 2.3],
          [-0.2, 1.8],
          [-0.3, 0.6],
          [-0.12, -1.6],
        ]),
        0.52,
      ),
    };
  }, []);
  const dentinGeo = useMemo(() => new THREE.ExtrudeGeometry(smoothShape(OUTER, 1 - th, 1 - th * 0.28, -0.12), {depth: 0.51, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3}), [th]);
  const pulse = cold > 0 ? 0.5 + 0.5 * Math.sin(t * 22) : 0;
  return (
    <group position={[SECTION.x, SECTION.y, SECTION.z]}>
      <color attach="background" args={['#1E1410']} />
      <hemisphereLight args={['#FFF2E6', '#3A2018', 0.55]} />
      <directionalLight position={[-3, 5, 6]} color="#FFF2E2" intensity={2.0} />
      <pointLight position={[2.5, 3, 2]} color="#FFD2B0" intensity={4} distance={10} decay={1.5} />
      <group position={[0, -0.4, 0]} rotation={[0, -0.18, 0.06]}>
        <mesh geometry={geos.enamel} position={[0, 0, -0.25]}>
          <meshPhysicalMaterial color="#F6F3EC" roughness={0.3} clearcoat={0.8} />
        </mesh>
        <mesh geometry={dentinGeo} position={[0, 0, -0.24]}>
          <meshStandardMaterial map={tx.dentin} roughness={0.55} />
        </mesh>
        <mesh geometry={geos.pulp} position={[0, 0, -0.23]}>
          <meshStandardMaterial map={tx.pulp} roughness={0.5} emissive="#FF2A2A" emissiveIntensity={0.15 + pulse * cold * 1.2} />
        </mesh>
        {/* gum around the root */}
        {[-1, 1].map((sd) => (
          <mesh key={sd} position={[sd * 1.55, -1.6, 0.05]} scale={[1.0, 1.9, 0.5]}>
            <sphereGeometry args={[1, 32, 20]} />
            <meshPhysicalMaterial map={tx.gumT} roughness={0.4} clearcoat={0.6} sheen={0.5} sheenColor="#FFC0C8" />
          </mesh>
        ))}
        <mesh position={[0, -3.2, -0.3]}>
          <boxGeometry args={[5, 2.6, 0.6]} />
          <meshPhysicalMaterial map={tx.gumT} roughness={0.4} clearcoat={0.5} />
        </mesh>
        {/* cold: frost falling on the crown, nerve pulses into the pulp */}
        {cold > 0 &&
          Array.from({length: 26}, (_, i) => {
            const u = (t * 0.8 + rr(i)) % 1;
            return (
              <mesh key={`c${i}`} position={[(rr(i + 1) - 0.5) * 2.4, 5.2 - u * 2.0, 0.4 + rr(i + 2) * 0.4]} rotation={[u * 4, u * 3, 0]}>
                <boxGeometry args={[0.12, 0.12, 0.12]} />
                <meshPhysicalMaterial color="#DDF4FF" transparent opacity={cold * 0.75 * (1 - u)} roughness={0.05} transmission={0.4} />
              </mesh>
            );
          })}
        {cold > 0 &&
          Array.from({length: 10}, (_, i) => {
            const u = (t * 1.4 + i / 10) % 1;
            const x = (i % 2 ? 1 : -1) * (0.5 - u * 0.35);
            return (
              <mesh key={`p${i}`} position={[x, 3.0 - u * 1.6, 0.32]}>
                <sphereGeometry args={[0.05, 10, 8]} />
                <meshBasicMaterial color="#8FD8FF" transparent opacity={cold * (1 - u)} toneMapped={false} />
              </mesh>
            );
          })}
        {glow > 0 && (
          <mesh position={[0, 1.6, 0.3]}>
            <planeGeometry args={[2.6, 4]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={glow * 0.12} depthWrite={false} toneMapped={false} />
          </mesh>
        )}
      </group>
      <group position={[0, 0, 0]}>
        <Bokeh t={t} spread={[16, 12, 5]} />
      </group>
    </group>
  );
};

/* ================= ENAMEL MACRO ================= */
export type MacroProps = {t: number; scratch?: number; pits?: number; fill?: number; coffee?: number; lift?: number; crystals?: number; abrasive?: number; color?: boolean; t0Crystal?: number; t0Coffee?: number};
const NX = 38,
  NZ = 34,
  CELL = 0.5;
const SCRATCHES: [number, number, number, number][] = [
  [-8, -1.5, 8, 0.6],
  [-8, 1.8, 8, 2.9],
  [-8, -4.4, 8, -3.0],
];
const segD = (px: number, pz: number, [ax, az, bx, bz]: [number, number, number, number]) => {
  const vx = bx - ax,
    vz = bz - az;
  const k = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz)));
  return {d: Math.hypot(px - ax - vx * k, pz - az - vz * k), k};
};
export const Macro: React.FC<MacroProps> = ({t, scratch = 0, pits = 0, fill = 0, coffee = 0, lift = 0, crystals = 0, abrasive = 0, color = false, t0Crystal = 0, t0Coffee = 0}) => {
  const env = useEnv();
  const cells = useMemo(() => {
    const list: {x: number; z: number; h: number; pit: number; sd: number; sk: number}[] = [];
    for (let i = 0; i < NX; i++)
      for (let j = 0; j < NZ; j++) {
        const x = (i - NX / 2) * CELL * 0.88 + (j % 2) * CELL * 0.44,
          z = (j - NZ / 2) * CELL * 0.76;
        const id = i * 100 + j;
        let sd = 9,
          sk = 0;
        SCRATCHES.forEach((s) => {
          const r = segD(x, z, s);
          if (r.d < sd) {
            sd = r.d;
            sk = r.k;
          }
        });
        list.push({x, z, h: 1 + rr(id) * 0.08, pit: rr(id + 77) < 0.07 ? 1 : 0, sd, sk});
      }
    return list;
  }, []);
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const capRef = React.useRef<THREE.InstancedMesh>(null);
  const heightAt = (c: (typeof cells)[0]) => {
    let h = c.h;
    if (c.sd < 0.42 && c.sk < scratch) h -= 0.42 * (1 - c.sd / 0.42) * (1 - fill);
    if (c.pit) h -= 0.55 * pits * (1 - fill);
    return h;
  };
  useFrame(() => {
    const m = ref.current,
      cm = capRef.current;
    if (!m || !cm) return;
    const o = new THREE.Object3D();
    cells.forEach((c, i) => {
      const h = heightAt(c);
      o.position.set(c.x, h / 2 - 1, c.z);
      o.rotation.set(0, Math.PI / 6, 0);
      o.scale.set(1, h, 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      o.position.set(c.x, h - 1, c.z);
      o.scale.set(1, 0.42, 1);
      o.updateMatrix();
      cm.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    cm.instanceMatrix.needsUpdate = true;
  });
  const base = color ? '#EADCC2' : '#C8C8C8';
  // targets: low cells (grooves / pits) where coffee and crystals land
  const targets = useMemo(() => cells.filter((c) => c.pit || c.sd < 0.25).slice(0, 140), [cells]);
  return (
    <group position={[MACRO.x, MACRO.y, MACRO.z]}>
      <color attach="background" args={[color ? '#2A1E16' : '#1A1A1A']} />
      <hemisphereLight args={['#FFFFFF', '#2A2420', 0.5]} />
      <directionalLight position={[-4, 6, 3]} color="#FFF6EC" intensity={2.4} />
      <pointLight position={[4, 2.5, -4]} color={color ? '#FFD0A0' : '#FFFFFF'} intensity={8} distance={14} decay={1.4} />
      <instancedMesh ref={ref} args={[undefined, undefined, cells.length]}>
        <cylinderGeometry args={[CELL * 0.46, CELL * 0.5, 1, 6]} />
        <meshStandardMaterial color={base} roughness={0.55} />
      </instancedMesh>
      <instancedMesh ref={capRef} args={[undefined, undefined, cells.length]}>
        <sphereGeometry args={[CELL * 0.46, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color={base} roughness={0.35} clearcoat={color ? 0.8 : 0.2} envMap={env} envMapIntensity={0.3} />
      </instancedMesh>
      {/* abrasive chunks dragging across */}
      {abrasive > 0 &&
        Array.from({length: 7}, (_, i) => {
          const x = -7 + ((t * 2.2 + i * 2.3) % 14);
          return (
            <mesh key={`a${i}`} position={[x, 0.35 + rr(i) * 0.2, SCRATCHES[i % 3][1] + (SCRATCHES[i % 3][3] - SCRATCHES[i % 3][1]) * ((x + 8) / 16)]} rotation={[t * 2 + i, t * 1.5, i]} scale={0.35 + rr(i + 1) * 0.3}>
              <dodecahedronGeometry args={[1, 0]} />
              <meshStandardMaterial color="#8E8A84" roughness={0.95} flatShading transparent opacity={abrasive} />
            </mesh>
          );
        })}
      {/* coffee / tea stains: glossy brown blobs falling into the grooves */}
      {coffee > 0 &&
        targets.slice(0, 70).map((c, i) => {
          const td = t0Coffee + rr(i) * 1.6;
          const fall = ss(td, td + 0.9, t);
          const up = ss(0, 1, lift - rr(i + 4) * 0.4);
          const h = heightAt(c) - 1;
          const y = h + 0.12 + (1 - fall) * 3.5 + up * 2.4;
          if (fall <= 0) return null;
          return (
            <mesh key={`k${i}`} position={[c.x + (rr(i + 3) - 0.5) * 0.2, y, c.z]} scale={[0.17 + rr(i + 1) * 0.1, 0.11 * (fall > 0.95 ? 0.7 : 1), 0.17 + rr(i + 2) * 0.1]} rotation={[0, rr(i) * 3, 0]}>
              <sphereGeometry args={[1, 16, 10]} />
              <meshPhysicalMaterial color="#5A2E14" roughness={0.12} clearcoat={1} envMap={env} envMapIntensity={0.7} transparent opacity={coffee * (1 - up)} />
            </mesh>
          );
        })}
      {/* lift bubbles (teal) */}
      {lift > 0 &&
        Array.from({length: 50}, (_, i) => {
          const u = (t * 0.5 + rr(i + 30)) % 1;
          return (
            <mesh key={`b${i}`} position={[(rr(i + 31) - 0.5) * 9, -0.1 + u * 3, (rr(i + 32) - 0.5) * 7]} scale={0.06 + rr(i + 33) * 0.12}>
              <sphereGeometry args={[1, 16, 12]} />
              <meshPhysicalMaterial color="#4FA3F0" roughness={0.08} clearcoat={1} transparent opacity={Math.min(1, lift * 1.5) * Math.sin(u * Math.PI)} envMap={env} envMapIntensity={0.6} />
            </mesh>
          );
        })}
      {/* hydroxyapatite crystals drifting down into the gaps */}
      {crystals > 0 &&
        targets.map((c, i) => {
          const td = t0Crystal + rr(i + 11) * 2.2;
          const k = ss(td, td + 1.6, t);
          if (k <= 0) return null;
          const h = heightAt(c) - 1;
          return (
            <mesh key={`x${i}`} position={[c.x + Math.sin(t + i) * 0.1 * (1 - k), h + 0.15 + (1 - k) * 4, c.z]} rotation={[(1 - k) * 3 + i, (1 - k) * 2, 0]} scale={(0.12 + rr(i + 12) * 0.12) * (1 - 0.35 * k)}>
              <octahedronGeometry args={[1, 0]} />
              <meshPhysicalMaterial color="#F4F6F8" roughness={0.15} clearcoat={1} flatShading envMap={env} envMapIntensity={0.8} transparent opacity={crystals} />
            </mesh>
          );
        })}
    </group>
  );
};

/* ================= PRODUCT TABLE ================= */
export const ProductTable: React.FC<{t: number; img: HTMLImageElement | null; aspect: number; spin?: number; mint?: number}> = ({t, img, aspect, spin = 0, mint = 0}) => {
  const env = useEnv();
  const tex = useMemo(() => {
    if (!img) return null;
    const x = new THREE.Texture(img);
    x.colorSpace = THREE.SRGBColorSpace;
    x.needsUpdate = true;
    return x;
  }, [img]);
  const wood = useMemo(
    () =>
      cnv(512, 512, (g) => {
        g.fillStyle = '#C9A57E';
        g.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 90; i++) {
          g.strokeStyle = `rgba(120,80,40,${0.08 + rr(i) * 0.12})`;
          g.lineWidth = 1 + rr(i + 1) * 3;
          g.beginPath();
          const y = rr(i + 2) * 512;
          g.moveTo(0, y);
          g.bezierCurveTo(170, y + 8, 340, y - 8, 512, y + 4);
          g.stroke();
        }
      }),
    [],
  );
  const soft = useMemo(softTex, []);
  const H = 3.2,
    Wd = H * aspect;
  const theta = 1.5;
  const R = Wd / theta;
  return (
    <group position={[PROD.x, PROD.y, PROD.z]}>
      <color attach="background" args={['#24303E']} />
      <hemisphereLight args={['#E8F0FF', '#4A3828', 0.55]} />
      <directionalLight position={[-3, 6, 5]} color="#FFF4E8" intensity={2.2} />
      <pointLight position={[2.5, 2.5, 2.5]} color="#BFD8FF" intensity={6} distance={10} decay={1.4} />
      {/* bathroom backdrop, far + blurred */}
      <mesh position={[0, 3, -6]}>
        <planeGeometry args={[24, 14]} />
        <meshStandardMaterial color="#5C6E86" roughness={0.9} />
      </mesh>
      {Array.from({length: 7}, (_, i) => (
        <mesh key={`w${i}`} position={[-6 + i * 2, 3, -5.95]}>
          <planeGeometry args={[0.04, 14]} />
          <meshBasicMaterial color="#8496AE" />
        </mesh>
      ))}
      <mesh position={[3.4, 4.2, -5.9]}>
        <planeGeometry args={[3, 4]} />
        <meshBasicMaterial color="#F4E6CC" toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[30, 20]} />
        <meshStandardMaterial map={wood} roughness={0.55} />
      </mesh>
      {/* the tube: label wrapped on a cylinder segment, cap down */}
      {tex && (
        <group position={[0, H / 2 + 0.02, 0]} rotation={[0, Math.sin(t * 0.4) * 0.12 + spin, 0]}>
          <mesh rotation={[0, Math.PI, 0]}>
            <cylinderGeometry args={[R, R, H, 48, 1, true, -theta / 2 + Math.PI, theta]} />
            <meshPhysicalMaterial map={tex} roughness={0.28} clearcoat={0.8} envMap={env} envMapIntensity={0.35} alphaTest={0.4} side={THREE.FrontSide} />
          </mesh>
          <mesh position={[0, 0, -R * 0.35]} scale={[1, 1, 0.55]}>
            <cylinderGeometry args={[R * 0.92, R * 0.92, H * 0.97, 40, 1, false, Math.PI / 2, Math.PI]} />
            <meshPhysicalMaterial color="#C9CDD3" metalness={0.6} roughness={0.3} envMap={env} envMapIntensity={0.6} />
          </mesh>
        </group>
      )}
      {/* soft contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0.05]}>
        <planeGeometry args={[2.2, 1.2]} />
        <meshBasicMaterial map={soft} color="#000" transparent opacity={0.45} depthWrite={false} />
      </mesh>
      {/* mint freshness wisps */}
      {mint > 0 &&
        Array.from({length: 24}, (_, i) => {
          const u = (t * 0.25 + rr(i)) % 1;
          return (
            <sprite key={`m${i}`} position={[(rr(i + 1) - 0.5) * 4, 0.5 + u * 4, (rr(i + 2) - 0.5) * 2 + 0.6]} scale={0.4 + u * 0.8}>
              <spriteMaterial map={soft} color="#7FE6D8" transparent opacity={mint * 0.4 * Math.sin(u * Math.PI)} depthWrite={false} toneMapped={false} />
            </sprite>
          );
        })}
      <group position={[0, 2, 0]}>
        <Bokeh t={t} spread={[14, 8, 4]} c={['#FFE6C0', '#CFE0FF', '#FFFFFF']} o={0.35} />
      </group>
    </group>
  );
};
