// alltou5 — Style 5 sets for the ALLTOU Dual-Head Shaver video:
// · Shaver3D: our 3D model of the shaver (lathe body, comb guard, blade, double-ring detail head, motor + battery
//   inside, exploded view), 6 colours.
// · Studio: dark hero stage with a top spotlight, visible light cone, blue/purple rims, floating dust.
// · HairMacro: extreme close-up of skin with 3D hairs that grow, get trimmed or jam a cheap razor (sparks).
// · Water: slow-motion tap stream + bouncing droplets (IPX7 demo).
// · AWorld: picks the set (house day / house golden / outside golden / studio / macro) + lights + Post.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {Blobs, Cam, Clouds, Env, Post, Sky, SkyBody} from './world5';
import {House, HouseProps} from './house5';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const ENVS = new WeakMap<THREE.WebGLRenderer, THREE.Texture>();
const useEnv2 = () => {
  const {gl} = useThree();
  let e = ENVS.get(gl);
  if (!e) {
    const pm = new THREE.PMREMGenerator(gl);
    e = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    ENVS.set(gl, e);
  }
  return e;
};

export const STUDIO = new THREE.Vector3(200, 0, 0);
export const MAC = new THREE.Vector3(300, 0, 0);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const rr = (i: number) => {
  const x = Math.sin(i * 51.3 + 7.1) * 43758.5453;
  return x - Math.floor(x);
};
const ss = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const cnv = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

/* ======================= SHAVER MODEL ======================= */
export type ShaverColor = 'black' | 'white' | 'orange' | 'purple' | 'blue' | 'pink';
export const SH_COL: Record<ShaverColor, {body: string; accent: string; logo: string; name: string}> = {
  black: {body: '#1D1D21', accent: '#C9957A', logo: '#F2F2F2', name: 'HITAM'},
  white: {body: '#F3F2EE', accent: '#C9CED6', logo: '#3A3A40', name: 'PUTIH'},
  orange: {body: '#F28A2E', accent: '#D9A27E', logo: '#3A2A20', name: 'OREN'},
  purple: {body: '#C8B2EE', accent: '#8C68D6', logo: '#3A3050', name: 'UNGU'},
  blue: {body: '#B3E0EA', accent: '#5FB4CF', logo: '#2A4450', name: 'BIRU CAIR'},
  pink: {body: '#F5B9C9', accent: '#D98A8A', logo: '#4A2A32', name: 'PINK'},
};
const PROFILE: [number, number][] = [
  [0.0, 0.0],
  [0.1, 0.0],
  [0.116, 0.008],
  [0.12, 0.03],
  [0.12, 0.17],
  [0.117, 0.24],
  [0.116, 0.48],
  [0.12, 0.62],
  [0.127, 0.72],
  [0.13, 0.765],
  [0.122, 0.795],
  [0.0, 0.805],
];
const FZ = 0.74; // oval cross-section (front-back flatter)
const latheHalf = (pts: [number, number][], front: boolean) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 48, front ? -Math.PI / 2 : Math.PI / 2, Math.PI);

export const Shaver3D: React.FC<{color: ShaverColor; e?: number; head?: 'body' | 'detail'; spin?: number; motor?: number; t: number; wet?: number; headOnly?: boolean}> = ({color, e = 0, head = 'body', spin = 0, motor = 0, t, wet = 0, headOnly}) => {
  const env = useEnv2();
  const C = SH_COL[color];
  const geo = useMemo(() => {
    const comb = new THREE.Shape();
    comb.moveTo(-0.03, 0.905);
    comb.lineTo(0.05, 0.915);
    comb.quadraticCurveTo(0.125, 0.9, 0.14, 0.82);
    comb.lineTo(0.145, 0.7);
    comb.lineTo(0.13, 0.7);
    comb.lineTo(0.126, 0.81);
    comb.quadraticCurveTo(0.112, 0.882, 0.045, 0.895);
    comb.lineTo(-0.03, 0.89);
    comb.closePath();
    const side = new THREE.Shape();
    side.moveTo(-0.03, 0.905);
    side.lineTo(0.05, 0.915);
    side.quadraticCurveTo(0.125, 0.9, 0.14, 0.82);
    side.lineTo(0.15, 0.6);
    side.quadraticCurveTo(0.12, 0.56, 0.1, 0.6);
    side.lineTo(0.1, 0.8);
    side.lineTo(-0.03, 0.85);
    side.closePath();
    return {
      front: latheHalf(PROFILE, true),
      back: latheHalf(PROFILE, false),
      bandF: latheHalf([[0.1232, 0.066], [0.1232, 0.084]], true),
      bandB: latheHalf([[0.1232, 0.066], [0.1232, 0.084]], false),
      tooth: new THREE.ExtrudeGeometry(comb, {depth: 0.007, bevelEnabled: false, curveSegments: 8}),
      sideArm: new THREE.ExtrudeGeometry(side, {depth: 0.016, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 8}),
      housing: new RoundedBoxGeometry(0.255, 0.07, 0.15, 4, 0.025),
      blade: new RoundedBoxGeometry(0.245, 0.022, 0.06, 2, 0.006),
    };
  }, []);
  const logo = useMemo(
    () =>
      cnv(512, 128, (g) => {
        g.clearRect(0, 0, 512, 128);
        g.fillStyle = C.logo;
        g.font = '800 92px Montserrat, Arial, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('ALLTOU', 256, 68);
      }),
    [C.logo],
  );
  const bladeTex = useMemo(
    () =>
      cnv(256, 32, (g) => {
        g.fillStyle = '#D9DDE2';
        g.fillRect(0, 0, 256, 32);
        for (let x = 0; x < 256; x += 6) {
          g.fillStyle = '#8A929A';
          g.fillRect(x, 0, 2, 32);
        }
      }),
    [],
  );
  const foil = useMemo(
    () =>
      cnv(256, 256, (g) => {
        g.fillStyle = '#C9CED4';
        g.fillRect(0, 0, 256, 256);
        g.fillStyle = '#5A6068';
        for (const [R, n] of [
          [96, 54],
          [54, 34],
        ] as [number, number][])
          for (let k = 0; k < n; k++) {
            const a = (k / n) * Math.PI * 2;
            g.save();
            g.translate(128 + Math.cos(a) * R, 128 + Math.sin(a) * R);
            g.rotate(a);
            g.fillRect(-9, -1.6, 18, 3.2);
            g.restore();
          }
      }),
    [],
  );
  const bodyMat = <meshPhysicalMaterial color={C.body} roughness={0.38} clearcoat={0.55 + wet * 0.4} clearcoatRoughness={0.25 - wet * 0.2} envMap={env} envMapIntensity={0.55} side={THREE.DoubleSide} />;
  const metal = (c: string) => <meshPhysicalMaterial color={c} metalness={0.9} roughness={0.22} envMap={env} envMapIntensity={1.2} />;
  const ex = ss(0, 1, e);
  const mv = motor * (0.6 + 0.4 * Math.sin(t * 40));
  return (
    <group>
      {/* shell halves (front half carries button + logo) */}
      <group visible={!headOnly} position={[0, 0, 0.24 * ex]} scale={[1, 1, FZ]}>
        <mesh geometry={geo.front} castShadow receiveShadow>
          {bodyMat}
        </mesh>
        <mesh geometry={geo.bandF}>{metal(C.accent)}</mesh>
        {/* button: metal rim + glossy inner pill */}
        <group position={[0, 0.6, 0.118]} rotation={[-0.04, 0, 0]}>
          <mesh scale={[0.024, 0.04, 0.012]}>
            <sphereGeometry args={[1, 24, 16]} />
            {metal(C.accent)}
          </mesh>
          <mesh position={[0, 0, 0.004]} scale={[0.017, 0.031, 0.011]}>
            <sphereGeometry args={[1, 24, 16]} />
            <meshPhysicalMaterial color={C.accent} roughness={0.12} metalness={0.5} clearcoat={1} envMap={env} envMapIntensity={1} />
          </mesh>
        </group>
        <mesh position={[0, 0.44, 0.1172]}>
          <planeGeometry args={[0.15, 0.0375]} />
          <meshBasicMaterial map={logo} transparent depthWrite={false} toneMapped={false} />
        </mesh>
        {/* small slots */}
        {[0.35, 0.52].map((y) => (
          <mesh key={y} position={[-0.08, y, 0.087]} rotation={[0, -0.75, 0]}>
            <planeGeometry args={[0.006, 0.03]} />
            <meshBasicMaterial color="#000" transparent opacity={0.45} />
          </mesh>
        ))}
      </group>
      <group visible={!headOnly} position={[0, 0, -0.24 * ex]} scale={[1, 1, FZ]}>
        <mesh geometry={geo.back} castShadow receiveShadow>
          {bodyMat}
        </mesh>
        <mesh geometry={geo.bandB}>{metal(C.accent)}</mesh>
      </group>
      {/* insides (only when opened) */}
      {ex > 0.02 && !headOnly && (
        <group>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.058, 0.058, 0.3, 28]} />
            <meshPhysicalMaterial color="#2F7FD8" roughness={0.35} clearcoat={0.6} envMap={env} envMapIntensity={0.6} />
          </mesh>
          {[0.15, 0.45].map((y) => (
            <mesh key={y} position={[0, y, 0]}>
              <cylinderGeometry args={[0.059, 0.059, 0.02, 28]} />
              {metal('#C9CED6')}
            </mesh>
          ))}
          <mesh position={[0, 0.32, -0.068]}>
            <boxGeometry args={[0.13, 0.32, 0.008]} />
            <meshStandardMaterial color="#1F6B3A" roughness={0.6} />
          </mesh>
          {/* motor */}
          <group position={[0, 0.62, 0]}>
            <mesh>
              <cylinderGeometry args={[0.062, 0.062, 0.15, 32]} />
              {metal('#9AA2AC')}
            </mesh>
            {[-0.04, 0, 0.04].map((y, k) => (
              <mesh key={k} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.064, 0.011, 10, 40]} />
                <meshPhysicalMaterial color="#C8743A" metalness={0.85} roughness={0.3} envMap={env} envMapIntensity={1} emissive="#7A4AFF" emissiveIntensity={mv * 0.6} />
              </mesh>
            ))}
            <mesh position={[0, 0.12, 0]} rotation={[0, t * 30 * motor, 0]}>
              <cylinderGeometry args={[0.009, 0.009, 0.12, 12]} />
              {metal('#E6E9EE')}
            </mesh>
            {motor > 0 && (
              <>
                {[0, 1, 2].map((k) => (
                  <mesh key={k} rotation={[Math.PI / 2 + 0.4 * Math.sin(k * 2.1), t * (18 + k * 7), k * 1.1]}>
                    <torusGeometry args={[0.11 + k * 0.025, 0.0035, 6, 48, 4.2]} />
                    <meshBasicMaterial color={k % 2 ? '#9A6BFF' : '#4FC3FF'} transparent opacity={0.9 * motor} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
                  </mesh>
                ))}
                <sprite scale={[0.5 * motor, 0.5 * motor, 1]}>
                  <spriteMaterial map={GLOW()} color="#6A7BFF" transparent opacity={0.75 * mv} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
                </sprite>
                <pointLight color="#7A8BFF" intensity={2.2 * mv} distance={1.2} decay={1.5} />
              </>
            )}
          </group>
        </group>
      )}
      {/* head */}
      {head === 'body' ? (
        <group>
          <mesh geometry={geo.housing} position={[0, 0.815 + 0.16 * ex, 0]} scale={[1, 1, FZ]} castShadow>
            {bodyMat}
          </mesh>
          <mesh geometry={geo.blade} position={[0, 0.862 + 0.28 * ex, 0.0]} castShadow>
            <meshPhysicalMaterial map={bladeTex} metalness={0.9} roughness={0.2} envMap={env} envMapIntensity={1.3} />
          </mesh>
          {/* comb guard: teeth + two side arms */}
          <group position={[0, -0.012 + 0.42 * ex, 0.05 * ex]}>
            {Array.from({length: 17}, (_, k) => (
              <mesh key={k} geometry={geo.tooth} position={[-0.112 + k * 0.014, 0, 0]} rotation={[0, -Math.PI / 2, 0]} castShadow>
                <meshPhysicalMaterial color={C.body} roughness={0.35} clearcoat={0.5} envMap={env} envMapIntensity={0.5} />
              </mesh>
            ))}
            {[-0.128, 0.112].map((x) => (
              <mesh key={x} geometry={geo.sideArm} position={[x, 0, 0]} rotation={[0, -Math.PI / 2, 0]} castShadow>
                <meshPhysicalMaterial color={C.body} roughness={0.35} clearcoat={0.5} envMap={env} envMapIntensity={0.5} />
              </mesh>
            ))}
          </group>
        </group>
      ) : (
        <group position={[0, 0.16 * ex, 0]}>
          <mesh position={[0, 0.83, 0]} scale={[1, 1, 0.85]} castShadow>
            <cylinderGeometry args={[0.112, 0.124, 0.06, 40]} />
            {bodyMat}
          </mesh>
          <group position={[0, 0.862, 0]} rotation={[0, spin, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.85, 1]}>
              <circleGeometry args={[0.105, 48]} />
              <meshPhysicalMaterial map={foil} metalness={0.85} roughness={0.25} envMap={env} envMapIntensity={1.3} />
            </mesh>
            {[0.075, 0.042].map((r) => (
              <mesh key={r} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.85, 1]} position={[0, 0.004, 0]}>
                <torusGeometry args={[r, 0.007, 10, 48]} />
                {metal('#E8ECF0')}
              </mesh>
            ))}
            <mesh position={[0, 0.008, 0]}>
              <cylinderGeometry args={[0.016, 0.016, 0.014, 20]} />
              {metal(C.accent)}
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
};
let _glow: THREE.Texture | null = null;
const GLOW = () => {
  if (_glow) return _glow;
  _glow = cnv(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.25, 'rgba(255,255,255,0.5)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });
  return _glow;
};

/* ======================= STUDIO ======================= */
export const Studio: React.FC<{t: number; spot?: number; cone?: number; children?: React.ReactNode}> = ({t, spot = 1, cone = 1, children}) => {
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.copy(STUDIO);
    return o;
  }, []);
  const back = useMemo(
    () =>
      cnv(32, 512, (g) => {
        const gr = g.createLinearGradient(0, 0, 0, 512);
        gr.addColorStop(0, '#05060C');
        gr.addColorStop(0.6, '#141A30');
        gr.addColorStop(1, '#1C1A30');
        g.fillStyle = gr;
        g.fillRect(0, 0, 32, 512);
      }),
    [],
  );
  const dust = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(240 * 3);
    for (let i = 0; i < 240; i++) {
      p[i * 3] = (rr(i) - 0.5) * 3;
      p[i * 3 + 1] = rr(i + 300) * 4;
      p[i * 3 + 2] = (rr(i + 600) - 0.5) * 3;
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    return g;
  }, []);
  return (
    <group>
      <primitive object={target} />
      <group position={STUDIO}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#12131C" roughness={0.32} metalness={0.25} />
        </mesh>
        <mesh position={[0, 6, -9]}>
          <cylinderGeometry args={[14, 14, 16, 48, 1, true, Math.PI * 0.7, Math.PI * 0.6]} />
          <meshBasicMaterial map={back} side={THREE.BackSide} fog={false} />
        </mesh>
        {/* pool of light on the floor + the visible cone */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
          <planeGeometry args={[3.2, 3.2]} />
          <meshBasicMaterial map={GLOW()} color="#FFE9C8" transparent opacity={0.35 * spot} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        {cone > 0 && (
          <mesh position={[0, 3.2, 0]}>
            <cylinderGeometry args={[0.12, 1.35, 6.4, 40, 1, true]} />
            <meshBasicMaterial color="#FFF1D8" transparent opacity={0.055 * cone * spot} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        )}
        <points geometry={dust} rotation={[0, t * 0.05, 0]}>
          <pointsMaterial color="#FFF0D8" size={0.012} transparent opacity={0.6 * spot} depthWrite={false} />
        </points>
        {children}
      </group>
      <hemisphereLight args={['#B8C4FF', '#120E18', 0.35]} />
      <spotLight position={[STUDIO.x + 0.3, 6.5, 1.2]} target={target} angle={0.32} penumbra={0.6} intensity={2.6 * spot} decay={0} color="#FFF3E2" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.0004} shadow-radius={6} />
      <directionalLight position={[STUDIO.x - 4, 2.5, -3]} target={target} color="#4F9BFF" intensity={1.5} />
      <directionalLight position={[STUDIO.x + 4, 2.2, -2.5]} target={target} color="#A66BFF" intensity={1.4} />
      <directionalLight position={[STUDIO.x + 1.5, 1.6, 5]} target={target} color="#FFFFFF" intensity={0.55} />
    </group>
  );
};

/* ======================= SKIN + HAIR MACRO ======================= */
const SKIN_R = 4; // forearm-like curve: cylinder along x, top surface at y = 0
const N_HAIR = 650;
export const hairBase = (i: number) => {
  const x = (rr(i) - 0.5) * 9;
  const a = (rr(i + 1000) - 0.5) * 1.0;
  return {x, a, p: V(x, Math.cos(a) * SKIN_R - SKIN_R, Math.sin(a) * SKIN_R), n: V(0, Math.cos(a), Math.sin(a)), len: 0.7 + rr(i + 2000) * 0.6, d: rr(i + 3000)};
};
export const HairMacro: React.FC<{t: number; grow: number; cutX?: number; wind?: number; razor?: {x: number; broke: number; jam: number} | null; trimmer?: {x: number} | null}> = ({t, grow, cutX = -99, wind = 0, razor, trimmer}) => {
  const env = useEnv2();
  const skin = useMemo(
    () =>
      cnv(1024, 512, (g) => {
        g.fillStyle = '#E7B08E';
        g.fillRect(0, 0, 1024, 512);
        for (let i = 0; i < 2400; i++) {
          g.fillStyle = `rgba(${150 + rr(i) * 60},${80 + rr(i + 1) * 40},${60 + rr(i + 2) * 30},${0.05 + rr(i + 3) * 0.08})`;
          g.beginPath();
          g.arc(rr(i + 4) * 1024, rr(i + 5) * 512, 2 + rr(i + 6) * 10, 0, Math.PI * 2);
          g.fill();
        }
        for (let i = 0; i < 900; i++) {
          g.fillStyle = 'rgba(120,60,45,0.35)';
          g.beginPath();
          g.arc(rr(i + 7) * 1024, rr(i + 8) * 512, 1.3, 0, Math.PI * 2);
          g.fill();
        }
        g.strokeStyle = 'rgba(150,90,70,0.12)';
        for (let i = 0; i < 60; i++) {
          g.lineWidth = 1 + rr(i + 9) * 2;
          g.beginPath();
          g.moveTo(rr(i + 10) * 1024, rr(i + 11) * 512);
          g.bezierCurveTo(rr(i + 12) * 1024, rr(i + 13) * 512, rr(i + 14) * 1024, rr(i + 15) * 512, rr(i + 16) * 1024, rr(i + 17) * 512);
          g.stroke();
        }
      }),
    [],
  );
  const strand = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.0035, 0.011, 1, 5, 10);
    g.translate(0, 0.5, 0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      p.setX(i, p.getX(i) + 0.22 * y * y);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const mesh = useMemo(() => new THREE.InstancedMesh(strand, new THREE.MeshPhysicalMaterial({color: '#2E2018', roughness: 0.42, clearcoat: 0.4, envMap: env, envMapIntensity: 0.25}), N_HAIR), [strand, env]);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = V(0, 1, 0);
  for (let i = 0; i < N_HAIR; i++) {
    const b = hairBase(i);
    const g = ss(b.d * 0.5, b.d * 0.5 + 0.5, grow);
    let L = (0.04 + g * 1.5) * b.len;
    const trimmed = b.x < cutX - 0.15;
    if (trimmed) L = 0.025;
    const sway = Math.sin(t * 2.2 + i) * 0.06 + wind * (0.5 + 0.2 * Math.sin(t * 7 + i));
    q.setFromUnitVectors(up, b.n);
    const tw = new THREE.Quaternion().setFromEuler(new THREE.Euler(sway * 0.6, rr(i + 77) * 6.28, -sway));
    q.multiply(tw);
    m.compose(b.p, q, V(1, L, 1));
    mesh.setMatrixAt(i, m);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return (
    <group position={MAC}>
      <mesh position={[0, -SKIN_R, 0]} rotation={[0, 0, Math.PI / 2]} receiveShadow>
        <cylinderGeometry args={[SKIN_R, SKIN_R, 14, 96, 1, true]} />
        <meshPhysicalMaterial map={skin} bumpMap={skin} bumpScale={1.2} roughness={0.5} clearcoat={0.25} clearcoatRoughness={0.5} envMap={env} envMapIntensity={0.15} sheen={0.4} sheenColor="#FFD8C8" />
      </mesh>
      <primitive object={mesh} />
      {/* fallen clippings behind the trimmer */}
      {cutX > -50 &&
        Array.from({length: 70}, (_, k) => {
          const b = hairBase(k * 9);
          const age = cutX - b.x;
          if (age < 0 || age > 2.2) return null;
          const p = b.p.clone().add(V(-age * 0.25, 0.25 + age * 0.9 - age * age * 0.9, (rr(k) - 0.5) * age * 0.8));
          return (
            <mesh key={k} position={p} rotation={[age * 3 + k, k, age * 4]}>
              <cylinderGeometry args={[0.006, 0.006, 0.35 * b.len, 4]} />
              <meshStandardMaterial color="#2E2018" roughness={0.5} />
            </mesh>
          );
        })}
      {razor && <Razor3D t={t} {...razor} />}
      {trimmer && (
        <group position={[trimmer.x, 0.02, 0.05]} rotation={[0, 0, Math.PI / 2 + 0.35]} scale={1.6}>
          <group position={[0, -0.88, 0]}>
            <Shaver3D color="pink" t={t} />
          </group>
        </group>
      )}
      <pointLight position={[-2, 3, 3]} color="#FFE6D0" intensity={1.2} distance={12} decay={1} />
    </group>
  );
};
const Razor3D: React.FC<{t: number; x: number; broke: number; jam: number}> = ({t, x, broke, jam}) => {
  const env = useEnv2();
  const sh = jam > 0 && broke <= 0 ? Math.sin(t * 80) * 0.02 * jam : 0;
  const fly = Math.max(0, broke);
  return (
    <group position={[x + sh, 0.08, 0]}>
      {/* handle rises up and back */}
      <group rotation={[0, 0, -0.9]}>
        <mesh position={[0.9, 0, 0]} castShadow>
          <boxGeometry args={[1.6, 0.12, 0.14]} />
          <meshPhysicalMaterial color="#3C7DD9" roughness={0.3} clearcoat={0.6} envMap={env} envMapIntensity={0.4} />
        </mesh>
        <mesh position={[0.6, 0.065, 0]}>
          <boxGeometry args={[0.5, 0.02, 0.15]} />
          <meshStandardMaterial color="#2A5DAA" />
        </mesh>
      </group>
      {/* head: snaps off and tumbles away */}
      <group position={[-0.05 - fly * 1.4, 0.06 + fly * 2.2 - fly * fly * 2.6, fly * 0.6]} rotation={[fly * 5, fly * 3, fly * 7]}>
        <mesh castShadow>
          <boxGeometry args={[0.18, 0.12, 0.72]} />
          <meshPhysicalMaterial color="#E9EEF2" roughness={0.3} clearcoat={0.6} envMap={env} envMapIntensity={0.5} />
        </mesh>
        {[-0.04, 0.0, 0.04].map((dx) => (
          <mesh key={dx} position={[dx, -0.062, 0]}>
            <boxGeometry args={[0.02, 0.008, 0.66]} />
            <meshPhysicalMaterial color="#C9D0D8" metalness={0.95} roughness={0.15} envMap={env} envMapIntensity={1.5} />
          </mesh>
        ))}
      </group>
      {/* sparks */}
      {broke > -0.05 &&
        broke < 0.8 &&
        Array.from({length: 26}, (_, k) => {
          const a = rr(k) * Math.PI * 2;
          const sp = 1.2 + rr(k + 50) * 2.2;
          const age = Math.max(0, broke + 0.05);
          const p = V(Math.cos(a) * sp * age, Math.abs(Math.sin(a)) * sp * age * 1.2 - age * age * 3, (rr(k + 9) - 0.5) * sp * age);
          return (
            <sprite key={k} position={p} scale={[0.09, 0.09, 1]}>
              <spriteMaterial map={GLOW()} color={k % 3 ? '#FFC24A' : '#FFFFFF'} transparent opacity={1 - age / 0.85} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
            </sprite>
          );
        })}
      {broke > -0.05 && broke < 0.4 && <pointLight position={[0, 0.3, 0]} color="#FFB040" intensity={6 * (1 - broke / 0.4)} distance={3} decay={1.5} />}
    </group>
  );
};

/* ======================= WATER ======================= */
// tap stream from `from` falling onto `to`; droplets burst in slow motion (k = slow-mo time since start)
export const Water: React.FC<{t: number; from: THREE.Vector3; to: THREE.Vector3; k: number; r?: number; sc?: number; drops?: number; floorY?: number}> = ({t, from, to, k, r = 0.035, sc = 1, drops = 60, floorY}) => {
  const env = useEnv2();
  const stream = useMemo(() => {
    const x = cnv(128, 512, (g) => {
      const gr = g.createLinearGradient(0, 0, 128, 0);
      gr.addColorStop(0, 'rgba(120,180,220,0.85)');
      gr.addColorStop(0.3, 'rgba(210,240,255,0.55)');
      gr.addColorStop(0.5, 'rgba(255,255,255,0.75)');
      gr.addColorStop(0.7, 'rgba(200,235,255,0.5)');
      gr.addColorStop(1, 'rgba(110,170,215,0.85)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 128, 512);
      for (let i = 0; i < 70; i++) {
        g.fillStyle = `rgba(255,255,255,${0.25 + rr(i) * 0.5})`;
        g.fillRect(rr(i + 1) * 128, rr(i + 2) * 512, 2 + rr(i + 3) * 4, 30 + rr(i + 4) * 80);
        g.fillStyle = `rgba(70,130,180,${0.15 + rr(i + 5) * 0.25})`;
        g.fillRect(rr(i + 6) * 128, rr(i + 7) * 512, 2 + rr(i + 8) * 3, 20 + rr(i + 9) * 60);
      }
    });
    x.wrapS = x.wrapT = THREE.RepeatWrapping;
    return x;
  }, []);
  stream.offset.y = t * 1.6;
  const dir = to.clone().sub(from);
  const len = dir.length();
  const reach = Math.min(1, k * 3);
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), dir.clone().normalize());
  const mid = from.clone().add(dir.clone().multiplyScalar(reach / 2));
  const up = V(0, 1, 0);
  return (
    <group>
      {reach > 0 && (
        <group position={mid} quaternion={q}>
          <mesh>
            <cylinderGeometry args={[r * (1 + 0.08 * Math.sin(t * 20)), r * 0.85, len * reach, 20, 8, true]} />
            <meshPhysicalMaterial map={stream} transparent roughness={0.05} clearcoat={1} envMap={env} envMapIntensity={0.9} color="#E8F7FF" side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          <mesh position={[r * 0.35, 0, r * 0.2]}>
            <cylinderGeometry args={[r * 0.3, r * 0.25, len * reach, 10, 1, true]} />
            <meshPhysicalMaterial color="#FFFFFF" transparent opacity={0.45} roughness={0.05} envMap={env} envMapIntensity={1} depthWrite={false} />
          </mesh>
        </group>
      )}
      {reach >= 1 &&
        Array.from({length: drops}, (_, i) => {
          const life = 0.9;
          const age = (k - 0.33 + rr(i) * life) % life;
          if (age < 0.01) return null;
          const a = rr(i + 40) * Math.PI * 2;
          const sp = (0.5 + rr(i + 80) * 1.0) * sc;
          const vu = (0.5 + rr(i + 120) * 1.0) * sc;
          const g = 2.4 * sc;
          const p = to.clone().add(V(Math.cos(a) * sp * age, vu * age - g * age * age, Math.sin(a) * sp * age));
          if (floorY !== undefined && p.y < floorY) return null;
          const vel = V(Math.cos(a) * sp, vu - 2 * g * age, Math.sin(a) * sp);
          const qq = new THREE.Quaternion().setFromUnitVectors(up, vel.clone().normalize());
          const s = (0.004 + rr(i + 160) * 0.007) * sc;
          return (
            <mesh key={i} position={p} quaternion={qq} scale={[s, s * (1.6 + vel.length() * 1.2), s]}>
              <sphereGeometry args={[1, 10, 8]} />
              <meshPhysicalMaterial color="#BFE6FA" roughness={0.03} clearcoat={1} envMap={env} envMapIntensity={0.7} transparent opacity={0.6} />
            </mesh>
          );
        })}
      {/* splash crown: thin translucent sheet flaring out at the impact */}
      {reach >= 1 && (
        <mesh position={to.clone().add(V(0, 0.02 * sc, 0))}>
          <cylinderGeometry args={[0.09 * sc * (1 + 0.15 * Math.sin(t * 13)), 0.035 * sc, 0.05 * sc, 28, 1, true]} />
          <meshPhysicalMaterial color="#DDF3FF" transparent opacity={0.18} roughness={0.05} clearcoat={1} envMap={env} envMapIntensity={0.8} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

/* ======================= LEAVES (day 30 wind) ======================= */
const Leaves: React.FC<{t: number; c: THREE.Vector3}> = ({t, c}) => (
  <group position={c}>
    {Array.from({length: 40}, (_, i) => {
      const sp = 1.2 + rr(i) * 1.6;
      const x = ((((t * sp + rr(i + 1) * 12) % 12) + 12) % 12) - 6;
      const y = 0.3 + rr(i + 2) * 3 + Math.sin(t * 2 + i) * 0.25;
      const z = (rr(i + 3) - 0.5) * 4;
      return (
        <mesh key={i} position={[x, y, z]} rotation={[t * 3 + i, t * 2 + i * 0.7, t * 4]} castShadow>
          <planeGeometry args={[0.09, 0.05]} />
          <meshStandardMaterial color={['#E0A030', '#C8622A', '#8FB04A', '#E8C050'][i % 4]} side={THREE.DoubleSide} roughness={0.9} />
        </mesh>
      );
    })}
  </group>
);

/* ======================= WORLD ======================= */
export type ASet = 'room' | 'gold' | 'out' | 'studio' | 'macro';
const POST: Record<ASet, Env> = {room: 'room', gold: 'golden', out: 'golden', studio: 'studio', macro: 'tint'};
export const postEnv = (s: ASet) => POST[s];
export const AWorld: React.FC<{t: number; set: ASet; cam: Cam; blobs?: THREE.Vector3[]; house?: HouseProps; spot?: number; cone?: number; leaves?: boolean; post?: Env; children?: React.ReactNode; macro?: React.ComponentProps<typeof HairMacro>}> = ({t, set, cam, blobs = [], house, spot, cone, leaves, post, children, macro}) => {
  const {scene, gl} = useThree();
  const macTarget = useMemo(() => new THREE.Object3D(), []);
  useMemo(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.VSMShadowMap;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
  }, [gl]);
  gl.toneMappingExposure = 1;
  scene.environment = null;
  const env = post ?? POST[set];
  if (set === 'studio') {
    scene.fog = new THREE.FogExp2('#06070C', 0.03);
    scene.background = new THREE.Color('#05060A');
    return (
      <>
        <Post cam={cam} env={env} t={t} />
        <Studio t={t} spot={spot} cone={cone}>
          {children}
        </Studio>
        <Blobs ps={blobs} />
      </>
    );
  }
  if (set === 'macro') {
    macTarget.position.set(MAC.x, 0, 0);
    scene.fog = new THREE.FogExp2('#3A2218', 0.06);
    scene.background = new THREE.Color('#2A1810');
    return (
      <>
        <Post cam={cam} env={env} t={t} />
        <hemisphereLight args={['#FFE8D8', '#4A2A20', 0.7]} />
        <primitive object={macTarget} />
        <directionalLight target={macTarget} position={[MAC.x - 3, 6, 4]} color="#FFE2C4" intensity={2.4} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-bias={-0.0004} shadow-radius={4} />
        <directionalLight target={macTarget} position={[MAC.x + 4, 2, -5]} color="#9FC4FF" intensity={1.2} />
        {macro && <HairMacro {...macro} t={t} />}
        {children}
      </>
    );
  }
  const golden = set !== 'room';
  scene.fog = new THREE.FogExp2(golden ? '#D6A688' : '#D6DFE3', golden ? 0.006 : 0.004);
  scene.background = null;
  const sky: Env = golden ? 'golden' : 'day';
  return (
    <>
      <Post cam={cam} env={env} t={t} />
      <Sky env={sky} />
      <SkyBody env={sky} />
      <Clouds t={t} env={sky} />
      <hemisphereLight args={golden ? ['#F2C8A4', '#5A3A28', 0.85] : ['#E4ECF4', '#8A7A62', 0.8]} />
      <directionalLight position={golden ? (set === 'out' ? [-30, 9, -40] : [-16, 7, 14]) : [-12, 15, 16]} color={golden ? '#FFB066' : '#FFE2B8'} intensity={golden ? 3.4 : 3.1} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} shadow-camera-far={90} shadow-bias={-0.0004} shadow-radius={7} shadow-blurSamples={12} />
      {set === 'out' && <directionalLight position={[10, 6, 20]} color="#FFD0A0" intensity={0.9} />}
      <House t={t} night={false} {...house} />
      {leaves && <Leaves t={t} c={V(0.5, 0, 4.5)} />}
      <Blobs ps={blobs} />
      {children}
    </>
  );
};
