// xray3d — 3D sets for the X-ray anatomy explainer (Style 12):
//  • XBody: translucent fresnel "glass" human (own model) with ivory skeleton and glowing organs (lungs, oesophagus,
//    stomach, colon + rectum, small intestine) and a blood-vessel route colon → liver → heart → lungs → mouth.
//  • Lift: dark elevator box with three X-ray figures (loud rings / sweating / silent olive haze).
//  • Micro: macro colon-wall surface with bacteria eating food bits and releasing gas bubbles.
//  • Cyl: glass measuring cylinder filling with gas bubbles over beans, 10 blurred figures behind.
//  • Rect: rectum cross-section with inner + outer sphincter rings, glowing nerve endings, balloon comparison.
//  • Mol: H2S molecule (sulfur yellow) + pearl-blue H2 molecules in the void.
//  • Breath: glowing breath-test tube.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';

export const ss = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
export const rr = (i: number) => {
  const x = Math.sin(i * 51.3 + 7.1) * 43758.5453;
  return x - Math.floor(x);
};
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export const C = {
  coral: '#FF7B6B',
  peach: '#FF8C61',
  blue: '#7CD4FF',
  sulfur: '#F5E960',
  olive: '#8E9B3A',
  gold: '#FFC94A',
  ivory: '#F2E8D5',
  red: '#FF2A2A',
};

/* ---------- materials ---------- */
export const glass = (color: string, a: number, base = 0.08, pw = 2.0) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
    uniforms: {col: {value: new THREE.Color(color)}, alpha: {value: a}, base: {value: base}, pw: {value: pw}, gain: {value: 1}},
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 col; uniform float alpha; uniform float base; uniform float pw; uniform float gain; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0-abs(dot(vN,vV)), pw); gl_FragColor = vec4(col*gain, alpha*(base+(1.0-base)*f)); }',
  });
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  return new THREE.CanvasTexture(c);
};
export const useSoft = () =>
  useMemo(
    () =>
      canvasTex(128, 128, (g) => {
        const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        gr.addColorStop(0, 'rgba(255,255,255,1)');
        gr.addColorStop(0.35, 'rgba(255,255,255,0.55)');
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr;
        g.fillRect(0, 0, 128, 128);
      }),
    [],
  );

export const Backdrop: React.FC<{top: string; bot: string}> = ({top, bot}) => {
  const {scene} = useThree();
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  const g = (tex.image as HTMLCanvasElement).getContext('2d')!;
  const gr = g.createRadialGradient(128, 110, 10, 128, 128, 200);
  gr.addColorStop(0, top);
  gr.addColorStop(1, bot);
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  tex.needsUpdate = true;
  scene.background = tex;
  scene.fog = null;
  return null;
};

const tube = (pts: [number, number, number][], r: number, seg = 64, rs = 14) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'centripetal'), seg, r, rs);
const Bone: React.FC<{a: [number, number, number]; b: [number, number, number]; r: number; m: THREE.Material}> = ({a, b, r, m}) => {
  const A = V(...a);
  const B = V(...b);
  const mid = A.clone().add(B).multiplyScalar(0.5);
  const len = A.distanceTo(B);
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize());
  return (
    <group position={mid} quaternion={q}>
      <mesh material={m}>
        <capsuleGeometry args={[r, Math.max(0.01, len - 2 * r), 6, 12]} />
      </mesh>
    </group>
  );
};

/* ---------- body anatomy (feet y=0, head ≈ 16.4) ---------- */
export const COLON_PTS: [number, number, number][] = [
  [-1.25, 8.0, 0.3],
  [-1.3, 9.8, 0.35],
  [-0.9, 10.45, 0.5],
  [0, 10.3, 0.6],
  [0.9, 10.45, 0.5],
  [1.3, 9.8, 0.35],
  [1.25, 8.4, 0.3],
  [0.9, 7.75, 0.3],
  [0.3, 7.5, 0.2],
  [0.02, 7.0, 0.05],
  [0, 6.3, -0.1],
];
export const COLON = new THREE.CatmullRomCurve3(COLON_PTS.map((p) => V(...p)), false, 'centripetal');
export const ESO = new THREE.CatmullRomCurve3([V(0, 15.7, 0.55), V(0, 15.0, 0.2), V(0.05, 13.6, -0.05), V(0.3, 11.9, 0.05), V(0.6, 11.2, 0.3)], false, 'centripetal');
// colon wall → portal vein → liver → heart → lungs
export const VESSEL = new THREE.CatmullRomCurve3([V(0, 10.3, 0.6), V(-0.3, 10.8, 0.4), V(-0.8, 11.3, 0.35), V(-0.2, 12.1, 0.25), V(0.15, 12.5, 0.2), V(-0.5, 12.9, 0.2), V(-0.9, 13.3, 0.15)], false, 'centripetal');
// lungs → trachea → mouth → out
export const BREATH = new THREE.CatmullRomCurve3([V(-0.9, 13.3, 0.15), V(-0.4, 13.9, 0.25), V(0, 14.4, 0.3), V(0, 15.2, 0.4), V(0, 15.75, 0.95), V(0, 15.9, 2.6), V(0, 16.2, 4.4)], false, 'centripetal');
export const PTS = {
  colon: V(-1.3, 9.6, 0.35),
  rectum: V(0, 6.6, 0),
  lungs: V(-0.95, 13.2, 0.15),
  eso: V(0.05, 13.6, -0.05),
  stomach: V(0.7, 11.1, 0.3),
  mouth: V(0, 15.75, 0.95),
  vessel: V(-0.8, 11.3, 0.35),
};

export type Hi = {colon?: number; lungs?: number; eso?: number; rect?: number; red?: number; vessel?: number};
export const XBody: React.FC<{p?: [number, number, number]; s?: number; k?: number; hi?: Hi; yaw?: number; head?: number; simple?: boolean; t: number}> = ({p = [0, 0, 0], s = 1, k = 1, hi = {}, yaw = 0, head = 0, simple, t}) => {
  const G = useMemo(() => {
    const prof = [
      [0.01, 7.0],
      [1.55, 7.15],
      [1.85, 7.8],
      [1.75, 8.8],
      [1.5, 9.9],
      [1.6, 11.0],
      [1.9, 12.3],
      [2.1, 13.6],
      [2.15, 14.3],
      [1.5, 14.85],
      [0.55, 15.05],
      [0.01, 15.1],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    return {
      torso: new THREE.LatheGeometry(prof, 48),
      armL: tube([
        [-2.0, 14.2, 0],
        [-2.55, 12.6, -0.1],
        [-2.75, 11.1, 0.05],
        [-2.85, 9.6, 0.3],
        [-2.9, 8.5, 0.35],
      ], 0.42),
      armR: tube([
        [2.0, 14.2, 0],
        [2.55, 12.6, -0.1],
        [2.75, 11.1, 0.05],
        [2.85, 9.6, 0.3],
        [2.9, 8.5, 0.35],
      ], 0.42),
      legL: tube([
        [-0.95, 7.6, 0],
        [-1.0, 5.6, 0.05],
        [-1.0, 4.0, 0.1],
        [-1.0, 2.0, 0],
        [-1.0, 0.4, 0],
      ], 0.72),
      legR: tube([
        [0.95, 7.6, 0],
        [1.0, 5.6, 0.05],
        [1.0, 4.0, 0.1],
        [1.0, 2.0, 0],
        [1.0, 0.4, 0],
      ], 0.72),
      colon: new THREE.TubeGeometry(COLON, 140, 0.3, 16),
      eso: new THREE.TubeGeometry(ESO, 60, 0.12, 10),
      vessel: new THREE.TubeGeometry(VESSEL, 60, 0.06, 8),
      breath: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 15.2, 0.3), V(0, 14.4, 0.28), V(0, 13.9, 0.25)]), 20, 0.13, 10),
      small: tube(
        Array.from({length: 26}, (_, i) => [Math.sin(i * 1.7) * 0.75, 9.7 - i * 0.065 - (i % 2) * 0.1, 0.45 + Math.cos(i * 1.3) * 0.12] as [number, number, number]),
        0.12,
        200,
        8,
      ),
      ribs: Array.from({length: 10}, (_, i) => new THREE.TorusGeometry(1.05 + Math.sin((i / 9) * Math.PI) * 0.3, 0.05, 6, 40, Math.PI * 1.5)),
    };
  }, []);
  const M = useMemo(
    () => ({
      skin: glass('#F4DCE4', 0.5, 0.015, 3.0),
      skinHead: glass('#F4DCE4', 0.55, 0.015, 2.8),
      bone: new THREE.MeshStandardMaterial({color: C.ivory, roughness: 0.55, emissive: '#5A4232', emissiveIntensity: 0.3, transparent: true, opacity: 0.7}),
      lungs: glass(C.coral, 0.6, 0.1, 1.8),
      colon: glass(C.coral, 0.8, 0.3, 1.4),
      eso: glass(C.peach, 0.7, 0.3, 1.4),
      stomach: glass('#FF9F86', 0.45, 0.18, 1.6),
      small: glass('#FFB59E', 0.35, 0.2, 1.4),
      vessel: glass(C.blue, 0.8, 0.5, 1.2),
    }),
    [],
  );
  const g = (m: THREE.ShaderMaterial, a: number, h = 0) => {
    m.uniforms.alpha.value = a * k;
    m.uniforms.gain.value = 1 + h * 1.6;
  };
  g(M.skin, 0.5);
  g(M.skinHead, 0.55);
  M.bone.opacity = 0.7 * k;
  g(M.lungs, 0.35 + 0.45 * (hi.lungs ?? 0), hi.lungs ?? 0);
  const red = hi.red ?? 0;
  (M.colon.uniforms.col.value as THREE.Color).set(C.coral).lerp(new THREE.Color(C.red), red);
  g(M.colon, 0.7 + 0.3 * Math.max(hi.colon ?? 0, red), Math.max(hi.colon ?? 0, red * (0.7 + 0.3 * Math.sin(t * 6))));
  g(M.eso, 0.5 + 0.5 * (hi.eso ?? 0), hi.eso ?? 0);
  g(M.stomach, 0.4);
  g(M.small, 0.3 + 0.2 * red);
  g(M.vessel, (hi.vessel ?? 0) * 0.9, hi.vessel ?? 0);
  const ribs = G.ribs.map((geo, i) => {
    const y = 13.9 - i * 0.36;
    return (
      <mesh key={i} geometry={geo} material={M.bone} position={[0, y, -0.15]} rotation={[Math.PI / 2 + 0.25, 0, Math.PI * 0.225 + Math.PI]} scale={[1, 0.62, 1]} />
    );
  });
  return (
    <group position={p} scale={s} rotation={[0, yaw, 0]}>
      {/* skin shell */}
      <mesh geometry={G.torso} material={M.skin} scale={[1, 1, 0.62]} />
      <group position={[0, 16.35, 0.05]} rotation={[0, head, 0]}>
        <mesh material={M.skinHead} scale={[1, 1.2, 1.05]}>
          <sphereGeometry args={[1.18, 40, 30]} />
        </mesh>
        <mesh material={M.bone} scale={[1, 1.12, 1.06]} position={[0, 0.08, -0.02]}>
          <sphereGeometry args={[0.9, 28, 20]} />
        </mesh>
        <mesh material={M.bone} position={[0, -0.82, 0.35]} scale={[0.75, 0.32, 0.6]}>
          <sphereGeometry args={[0.8, 20, 14]} />
        </mesh>
      </group>
      <mesh material={M.skin} position={[0, 15.35, 0]}>
        <cylinderGeometry args={[0.48, 0.55, 0.9, 20, 1, true]} />
      </mesh>
      <mesh geometry={G.armL} material={M.skin} />
      <mesh geometry={G.armR} material={M.skin} />
      <mesh geometry={G.legL} material={M.skin} />
      <mesh geometry={G.legR} material={M.skin} />
      {/* skeleton */}
      {Array.from({length: 22}, (_, i) => (
        <mesh key={i} material={M.bone} position={[0, 7.6 + i * 0.34, -0.55]}>
          <cylinderGeometry args={[0.17, 0.19, 0.24, 10]} />
        </mesh>
      ))}
      {ribs}
      <mesh material={M.bone} position={[0, 7.55, -0.05]} rotation={[Math.PI / 2 - 0.35, 0, 0]} scale={[1, 0.62, 1]}>
        <torusGeometry args={[1.15, 0.24, 10, 40]} />
      </mesh>
      <mesh material={M.bone} position={[0, 12.6, 0.62]} scale={[0.16, 1.1, 0.08]}>
        <sphereGeometry args={[1, 10, 10]} />
      </mesh>
      <Bone a={[-0.2, 14.6, 0.5]} b={[-1.9, 14.35, 0.1]} r={0.09} m={M.bone} />
      <Bone a={[0.2, 14.6, 0.5]} b={[1.9, 14.35, 0.1]} r={0.09} m={M.bone} />
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <Bone a={[sd * 2.05, 14.1, 0]} b={[sd * 2.7, 11.2, 0.05]} r={0.14} m={M.bone} />
          <Bone a={[sd * 2.7, 11.1, 0.05]} b={[sd * 2.88, 8.7, 0.33]} r={0.1} m={M.bone} />
          <Bone a={[sd * 0.95, 7.3, 0.05]} b={[sd * 1.0, 4.1, 0.1]} r={0.2} m={M.bone} />
          <Bone a={[sd * 1.0, 3.9, 0.1]} b={[sd * 1.0, 0.7, 0]} r={0.15} m={M.bone} />
          <mesh material={M.bone} position={[sd * 1.0, 4.0, 0.3]}>
            <sphereGeometry args={[0.2, 10, 8]} />
          </mesh>
        </group>
      ))}
      {/* organs */}
      {!simple && (
        <>
          {[-1, 1].map((sd) => (
            <mesh key={sd} material={M.lungs} position={[sd * 0.95, 12.9, 0.15]} scale={[0.85, 1.5, 0.72]}>
              <sphereGeometry args={[1, 36, 28]} />
            </mesh>
          ))}
          <mesh geometry={G.breath} material={M.lungs} />
          <mesh geometry={G.eso} material={M.eso} />
          <mesh material={M.stomach} position={[0.7, 11.1, 0.3]} rotation={[0, 0, -0.5]} scale={[0.75, 0.48, 0.45]}>
            <sphereGeometry args={[1, 28, 20]} />
          </mesh>
          <mesh material={glass('#C9675A', 0.35, 0.2, 1.6)} position={[-0.75, 11.35, 0.25]} rotation={[0, 0, 0.3]} scale={[1.0, 0.55, 0.55]}>
            <sphereGeometry args={[1, 24, 18]} />
          </mesh>
          <mesh geometry={G.small} material={M.small} />
          <mesh geometry={G.colon} material={M.colon} />
          {(hi.vessel ?? 0) > 0 && <mesh geometry={G.vessel} material={M.vessel} />}
        </>
      )}
      {simple && (
        <mesh geometry={G.colon} material={M.colon} />
      )}
    </group>
  );
};

/* gas molecules travelling along a curve */
export const Flow: React.FC<{curve: THREE.Curve<THREE.Vector3>; t: number; t0: number; dur: number; n: number; color: string; size?: number; spread?: number; off?: [number, number, number]; s?: number; k?: number; loop?: boolean}> = ({curve, t, t0, dur, n, color, size = 0.22, spread = 0.12, off = [0, 0, 0], s = 1, k = 1, loop}) => {
  const soft = useSoft();
  if (t < t0 || k <= 0) return null;
  return (
    <group position={off} scale={s}>
      {Array.from({length: n}, (_, i) => {
        let u = (t - t0) / dur - (i / n) * 0.35;
        if (loop) u = ((u % 1) + 1) % 1;
        if (u < 0 || u > 1) return null;
        const q = curve.getPointAt(u);
        const j = V((rr(i) - 0.5) * spread * 2, (rr(i + 3) - 0.5) * spread * 2, (rr(i + 7) - 0.5) * spread * 2);
        const fade = Math.min(1, u * 8, (1 - u) * 6);
        return (
          <group key={i} position={q.add(j)}>
            <mesh>
              <sphereGeometry args={[size * 0.45, 14, 10]} />
              <meshBasicMaterial color={color} transparent opacity={0.95 * fade * k} toneMapped={false} />
            </mesh>
            <sprite scale={[size * 2.6, size * 2.6, 1]}>
              <spriteMaterial map={soft} color={color} transparent opacity={0.65 * fade * k} depthWrite={false} blending={THREE.AdditiveBlending} />
            </sprite>
          </group>
        );
      })}
    </group>
  );
};

/* expanding golden sound rings */
export const Rings: React.FC<{p: [number, number, number]; t: number; t0: number; t1: number; rate?: number; s?: number; rot?: [number, number, number]; k?: number}> = ({p, t, t0, t1, rate = 3, s = 1, rot = [0, 0, 0], k = 1}) => {
  if (t < t0 || t > t1 + 1) return null;
  const n = 5;
  return (
    <group position={p} rotation={rot}>
      {Array.from({length: n}, (_, i) => {
        const u = (((t - t0) * rate) / n + i / n) % 1;
        const born = t - u * (n / rate);
        if (born < t0 || born > t1) return null;
        return (
          <mesh key={i} scale={0.2 + u * 2.2 * s}>
            <torusGeometry args={[1, 0.035, 8, 64]} />
            <meshBasicMaterial color={C.gold} transparent opacity={(1 - u) * 0.95 * k} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/* soft haze puffs */
export const Haze: React.FC<{p: [number, number, number]; t: number; t0: number; k: number; color: string; n?: number; s?: number; up?: number}> = ({p, t, t0, k, color, n = 22, s = 1, up = 1}) => {
  const soft = useSoft();
  if (k <= 0 || t < t0) return null;
  return (
    <group position={p}>
      {Array.from({length: n}, (_, i) => {
        const u = ((t - t0) * 0.25 + rr(i)) % 1;
        const x = (rr(i + 1) - 0.5) * 1.6 * s + Math.sin(u * 6 + i) * 0.4 * s;
        return (
          <sprite key={i} position={[x, (u * 3.2 - 0.6) * s * up, (rr(i + 2) - 0.5) * s]} scale={[(1 + u * 2.4) * s, (1 + u * 2.4) * s, 1]}>
            <spriteMaterial map={soft} color={color} transparent opacity={k * 0.42 * Math.sin(u * Math.PI)} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};

/* ---------- LIFT ---------- */
export const LIFT_X = 60;
export const Lift: React.FC<{t: number; k?: number; ringK: number; hazeK: number; sweatK: number; look: number; dim?: number}> = ({t, k = 1, ringK, hazeK, sweatK, look, dim = 0}) => {
  const soft = useSoft();
  const box = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(14, 22, 9)), []);
  const panel = useMemo(() => new THREE.EdgesGeometry(new THREE.PlaneGeometry(6.6, 20)), []);
  return (
    <group position={[LIFT_X, 0, 0]}>
      <lineSegments geometry={box} position={[0, 10.9, -0.5]}>
        <lineBasicMaterial color="#7A3446" transparent opacity={0.9 * k} />
      </lineSegments>
      {[-3.4, 3.4].map((x) => (
        <lineSegments key={x} geometry={panel} position={[x, 10.9, -4.95]}>
          <lineBasicMaterial color="#5A2232" transparent opacity={0.8 * k} />
        </lineSegments>
      ))}
      <mesh position={[0, -0.05, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 9]} />
        <meshStandardMaterial color="#1A0509" roughness={0.3} metalness={0.4} />
      </mesh>
      <sprite position={[0, 21.4, -0.5]} scale={[10, 3, 1]}>
        <spriteMaterial map={soft} color="#FFD9C8" transparent opacity={0.4 * k * (1 - dim)} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <XBody t={t} p={[-4.2, 0, 0]} s={0.92} k={k} head={-0.4 * look} simple />
      <XBody t={t} p={[0, 0, 0.4]} s={0.95} k={k} head={0} hi={{colon: 0.5}} />
      <XBody t={t} p={[4.2, 0, 0]} s={0.9} k={k} head={0.4 * look} simple />
      {/* left: loud gold rings from behind */}
      <Rings p={[-4.2, 6.6, -1.2]} t={t} t0={0} t1={999} rate={3.4} k={ringK} rot={[0, 0, 0]} />
      {/* middle: sweat beads */}
      {sweatK > 0 &&
        Array.from({length: 6}, (_, i) => {
          const u = (t * 0.6 + rr(i)) % 1;
          return (
            <mesh key={i} position={[(rr(i + 4) - 0.5) * 2, 16.6 - u * 1.4, 1.2]}>
              <sphereGeometry args={[0.1, 10, 8]} />
              <meshBasicMaterial color={C.blue} transparent opacity={sweatK * (1 - u)} toneMapped={false} />
            </mesh>
          );
        })}
      {/* right: silent olive haze */}
      <Haze p={[4.2, 6.2, -0.8]} t={t} t0={0} k={hazeK} color={C.olive} s={1.3} />
    </group>
  );
};

/* ---------- MICRO colon surface ---------- */
export const MICRO_X = 120;
export const Micro: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const soft = useSoft();
  const villi = useMemo(() => Array.from({length: 140}, (_, i) => [(rr(i) - 0.5) * 14, (rr(i + 9) - 0.5) * 9] as [number, number]), []);
  const wall = useMemo(() => new THREE.MeshStandardMaterial({color: '#C4574E', roughness: 0.45, emissive: '#5A1A18', emissiveIntensity: 0.5}), []);
  const vil = useMemo(() => new THREE.MeshStandardMaterial({color: '#E67A6B', roughness: 0.35, emissive: '#7A2A22', emissiveIntensity: 0.4}), []);
  return (
    <group position={[MICRO_X, 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={wall}>
        <planeGeometry args={[30, 20, 1, 1]} />
      </mesh>
      {villi.map(([x, z], i) => (
        <mesh key={i} position={[x, 0.35 + Math.sin(t * 1.5 + i) * 0.03, z]} scale={[0.32, 0.6 + rr(i + 2) * 0.4, 0.32]} material={vil}>
          <sphereGeometry args={[1, 14, 10]} />
        </mesh>
      ))}
      {/* food bits being eaten */}
      {Array.from({length: 7}, (_, i) => {
        const sh = 1 - 0.75 * ss(t0 + 0.6 + i * 0.25, t0 + 3.2 + i * 0.25, t);
        return (
          <mesh key={i} position={[(rr(i + 20) - 0.5) * 7, 1.1, (rr(i + 30) - 0.5) * 4 + 1]} scale={0.55 * sh} rotation={[i, i * 2, 0]}>
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#8A5A2A" roughness={0.8} />
          </mesh>
        );
      })}
      {/* bacteria */}
      {Array.from({length: 14}, (_, i) => {
        const a = i * 2.4 + t * 0.6 * (i % 2 ? 1 : -1);
        const r = 1.5 + rr(i + 40) * 3;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r * 0.6 + 1;
        return (
          <group key={i} position={[x, 1.0 + Math.sin(t * 4 + i) * 0.1, z]} rotation={[0, -a, Math.sin(t * 6 + i) * 0.3]}>
            <mesh>
              <capsuleGeometry args={[0.22, 0.6, 6, 12]} />
              <meshStandardMaterial color={i % 3 === 0 ? '#E8D84A' : '#7BC65A'} roughness={0.35} emissive={i % 3 === 0 ? '#5A5010' : '#1E4A14'} emissiveIntensity={0.6} />
            </mesh>
          </group>
        );
      })}
      {/* released gas bubbles */}
      {Array.from({length: 24}, (_, i) => {
        const u = ((t - t0) * 0.35 + rr(i + 60)) % 1;
        if (t < t0 + 0.6) return null;
        return (
          <sprite key={i} position={[(rr(i + 61) - 0.5) * 8, 1 + u * 6, (rr(i + 62) - 0.5) * 4 + 1]} scale={[0.5 + u * 0.4, 0.5 + u * 0.4, 1]}>
            <spriteMaterial map={soft} color={C.blue} transparent opacity={0.8 * Math.sin(u * Math.PI)} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        );
      })}
    </group>
  );
};

/* ---------- CYLINDER (gas volume) ---------- */
export const CYL_X = 180;
export const CYL_H = 9; // 0 → 1.5 L mapped to 0 → 7.5
export const Cyl: React.FC<{t: number; level: number}> = ({t, level}) => {
  const soft = useSoft();
  const shell = useMemo(() => glass('#FFFFFF', 0.7, 0.06, 2.4), []);
  const lv = level * 5; // litres → height
  return (
    <group position={[CYL_X, 0, 0]}>
      <mesh material={shell} position={[0, CYL_H / 2, 0]}>
        <cylinderGeometry args={[2, 2, CYL_H, 48, 1, true]} />
      </mesh>
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2, 40]} />
        <meshStandardMaterial color="#3A1018" roughness={0.4} />
      </mesh>
      {/* tick marks */}
      {[0.5, 1.0, 1.5].map((l) => (
        <mesh key={l} position={[0, l * 5, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.02, 0.025, 6, 64]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.6} toneMapped={false} />
        </mesh>
      ))}
      {/* gas column */}
      {lv > 0.02 && (
        <mesh position={[0, lv / 2, 0]}>
          <cylinderGeometry args={[1.92, 1.92, lv, 40]} />
          <meshBasicMaterial color={C.blue} transparent opacity={0.18} toneMapped={false} depthWrite={false} />
        </mesh>
      )}
      {/* beans */}
      {Array.from({length: 26}, (_, i) => (
        <mesh key={i} position={[(rr(i) - 0.5) * 2.8, 0.35 + (i % 3) * 0.3, (rr(i + 5) - 0.5) * 2.8]} rotation={[i, i * 0.7, 0]} scale={[0.32, 0.22, 0.2]}>
          <sphereGeometry args={[1, 12, 10]} />
          <meshStandardMaterial color={i % 2 ? '#B5592E' : '#C87038'} roughness={0.35} />
        </mesh>
      ))}
      {/* rising bubbles */}
      {Array.from({length: 40}, (_, i) => {
        const u = (t * 0.45 + rr(i + 80)) % 1;
        const y = 0.8 + u * Math.max(0.5, lv);
        return (
          <sprite key={i} position={[(rr(i + 81) - 0.5) * 3, y, (rr(i + 82) - 0.5) * 3]} scale={[0.35 + rr(i) * 0.3, 0.35 + rr(i) * 0.3, 1]}>
            <spriteMaterial map={soft} color={C.blue} transparent opacity={0.85 * Math.sin(u * Math.PI)} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        );
      })}
      {/* 10 study participants, far behind (DOF blur) */}
      {Array.from({length: 10}, (_, i) => (
        <XBody key={i} t={t} p={[(i - 4.5) * 4.2, -2, -30 - (i % 2) * 3]} s={0.75} simple k={0.55} />
      ))}
    </group>
  );
};

/* ---------- RECTUM cross-section ---------- */
export const RECT_X = 240;
export const Rect: React.FC<{t: number; inner: number; outer: number; nerve: number; gasY: number; gasK: number; lump: number; vib: number; mist: number; balloon: number}> = ({t, inner, outer, nerve, gasY, gasK, lump, vib, mist, balloon}) => {
  const soft = useSoft();
  const wallG = useMemo(() => {
    const prof = [
      [2.4, 6],
      [2.2, 3],
      [1.9, 1],
      [1.2, -0.5],
      [0.9, -1.8],
      [0.95, -3],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    return new THREE.LatheGeometry(prof, 64, Math.PI * 0.15, Math.PI * 1.7);
  }, []);
  const wall = useMemo(() => new THREE.MeshStandardMaterial({color: '#D9675A', roughness: 0.45, side: THREE.DoubleSide, emissive: '#5A1A18', emissiveIntensity: 0.5, transparent: true, opacity: 0.92}), []);
  const sph = useMemo(() => new THREE.MeshStandardMaterial({color: '#F08A70', roughness: 0.4, emissive: '#7A2A22', emissiveIntensity: 0.6}), []);
  const w = vib * Math.sin(t * 70) * 0.08;
  return (
    <group position={[RECT_X, 0, 0]}>
      <mesh geometry={wallG} material={wall} rotation={[0, Math.PI, 0]} />
      {/* inner sphincter (smooth muscle ring) */}
      <mesh material={sph} position={[0, -0.4, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.6 + 0.5 * inner, 0.6 + 0.5 * inner, 1]}>
        <torusGeometry args={[1.2, 0.32, 16, 64]} />
      </mesh>
      {/* outer sphincter */}
      <mesh material={sph} position={[0, -2.2, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.55 + 0.55 * outer + w, 0.55 + 0.55 * outer - w, 1]}>
        <torusGeometry args={[1.0, 0.36, 16, 64]} />
      </mesh>
      {/* nerve endings */}
      {Array.from({length: 14}, (_, i) => {
        const a = Math.PI * 0.25 + (i / 13) * Math.PI * 1.5;
        const y = 0.6 + (i % 3) * 0.35;
        const r = 1.55 - (i % 3) * 0.1;
        return (
          <group key={i} position={[Math.cos(a) * r, y, Math.sin(a) * r]}>
            <mesh>
              <sphereGeometry args={[0.08, 10, 8]} />
              <meshBasicMaterial color={C.sulfur} transparent opacity={0.3 + 0.7 * nerve * (0.7 + 0.3 * Math.sin(t * 9 + i))} toneMapped={false} />
            </mesh>
            <sprite scale={[0.7 * nerve + 0.01, 0.7 * nerve + 0.01, 1]}>
              <spriteMaterial map={soft} color={C.sulfur} transparent opacity={0.8 * nerve} depthWrite={false} blending={THREE.AdditiveBlending} />
            </sprite>
          </group>
        );
      })}
      {/* gas pocket */}
      {gasK > 0 &&
        Array.from({length: 14}, (_, i) => (
          <sprite key={i} position={[(rr(i) - 0.5) * 1.1, gasY + (rr(i + 1) - 0.5) * 1.0, (rr(i + 2) - 0.5) * 1.1]} scale={[0.9, 0.9, 1]}>
            <spriteMaterial map={soft} color={C.blue} transparent opacity={0.8 * gasK} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        ))}
      {/* ghost lump (question: something else too?) */}
      {lump > 0 && (
        <mesh position={[0.2, 2.8, 0]} scale={[0.8, 0.65, 0.7]}>
          <sphereGeometry args={[1, 18, 14]} />
          <meshStandardMaterial color="#7A4A26" roughness={0.7} transparent opacity={0.55 * lump} />
        </mesh>
      )}
      {/* gas exiting below */}
      <Rings p={[0, -3.3, 0]} t={t} t0={0} t1={999} rate={4} k={vib} rot={[Math.PI / 2, 0, 0]} s={1.4} />
      <Haze p={[0, -4.0, 0]} t={t} t0={0} k={mist} color={C.blue} s={0.9} up={-1} />
      {/* balloon comparison */}
      {balloon > 0 && (
        <group position={[6, -1.4, 0]} scale={balloon}>
          <mesh scale={[1.5, 1.8, 1.5]} position={[0, 1.6, 0]}>
            <sphereGeometry args={[1, 32, 24]} />
            <meshPhysicalMaterial color="#FF6A5A" roughness={0.2} clearcoat={1} transparent opacity={0.9} />
          </mesh>
          <mesh position={[0, -0.6, 0]} scale={[1 + Math.sin(t * 70) * 0.25 * vib, 1, 1 - Math.sin(t * 70) * 0.25 * vib]}>
            <cylinderGeometry args={[0.18, 0.28, 0.9, 16]} />
            <meshPhysicalMaterial color="#FF6A5A" roughness={0.25} clearcoat={1} />
          </mesh>
          {/* fingers pulling the neck */}
          {[-1, 1].map((sd) => (
            <mesh key={sd} position={[sd * 0.5, -1.0, 0]} rotation={[0, 0, sd * 0.4]}>
              <capsuleGeometry args={[0.16, 0.5, 6, 10]} />
              <meshStandardMaterial color="#F2C2A8" roughness={0.6} />
            </mesh>
          ))}
          <Rings p={[0, -1.3, 0]} t={t} t0={0} t1={999} rate={4} k={vib} rot={[Math.PI / 2, 0, 0]} s={1.1} />
        </group>
      )}
    </group>
  );
};

/* ---------- MOLECULES ---------- */
export const MOL_X = 300;
export const Mol: React.FC<{t: number; s: number; blueK: number; ringK: number; split: number}> = ({t, s, blueK, ringK, split}) => {
  const soft = useSoft();
  const sm = useMemo(() => new THREE.MeshPhysicalMaterial({color: C.sulfur, roughness: 0.2, clearcoat: 1, emissive: '#8A7A10', emissiveIntensity: 0.7}), []);
  const hm = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#FFFFFF', roughness: 0.25, clearcoat: 1, emissive: '#444444', emissiveIntensity: 0.4}), []);
  const bm = useMemo(() => new THREE.MeshPhysicalMaterial({color: C.blue, roughness: 0.2, clearcoat: 1, emissive: '#1A4A6A', emissiveIntensity: 0.7, transparent: true, opacity: 0.9}), []);
  const a = (92 * Math.PI) / 180;
  return (
    <group position={[MOL_X + split * 2.6, 0, 0]}>
      <group rotation={[0.3, t * 0.5, 0.2]} scale={s}>
        <mesh material={sm}>
          <sphereGeometry args={[1.2, 40, 30]} />
        </mesh>
        {[-a / 2, a / 2].map((ang, i) => (
          <group key={i}>
            <mesh material={hm} position={[Math.sin(ang) * 1.55, -Math.cos(ang) * 1.55, 0]}>
              <sphereGeometry args={[0.62, 28, 20]} />
            </mesh>
            <mesh position={[Math.sin(ang) * 0.8, -Math.cos(ang) * 0.8, 0]} rotation={[0, 0, ang]}>
              <cylinderGeometry args={[0.16, 0.16, 0.9, 12]} />
              <meshStandardMaterial color="#DDD8B8" roughness={0.4} />
            </mesh>
          </group>
        ))}
        <sprite scale={[6, 6, 1]}>
          <spriteMaterial map={soft} color={C.sulfur} transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      </group>
      {/* many harmless H2 around */}
      {blueK > 0 &&
        Array.from({length: 18}, (_, i) => {
          const r = 4 + rr(i) * 4;
          const ang = i * 1.9 + t * 0.2;
          return (
            <group key={i} position={[Math.cos(ang) * r, (rr(i + 3) - 0.5) * 6, Math.sin(ang) * r - 2]} rotation={[i, t * 0.6 + i, 0]} scale={blueK}>
              <mesh material={bm} position={[-0.28, 0, 0]}>
                <sphereGeometry args={[0.36, 18, 14]} />
              </mesh>
              <mesh material={bm} position={[0.28, 0, 0]}>
                <sphereGeometry args={[0.36, 18, 14]} />
              </mesh>
            </group>
          );
        })}
      {/* BUNYI side: gold rings on the left when split */}
      <Rings p={[-5.6, 0, 0]} t={t} t0={0} t1={999} rate={3} k={ringK} rot={[0, 0.5, 0]} s={1.3} />
    </group>
  );
};

/* ---------- BREATH TEST ---------- */
export const BREATH_X = -40;
export const Breath: React.FC<{t: number; k: number}> = ({t, k}) => {
  const soft = useSoft();
  const shell = useMemo(() => glass(C.blue, 0.9, 0.15, 1.8), []);
  return (
    <group position={[BREATH_X, 0, 0]}>
      <mesh material={shell} position={[0, 2, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.55, 3.2, 10, 30]} />
      </mesh>
      <mesh position={[2.2, 2, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.3, 0.42, 0.9, 20]} />
        <meshStandardMaterial color="#E8E2D8" roughness={0.4} />
      </mesh>
      {Array.from({length: 18}, (_, i) => {
        const u = (t * 0.7 + rr(i)) % 1;
        return (
          <sprite key={i} position={[1.8 - u * 3.6, 2 + (rr(i + 1) - 0.5) * 0.6, (rr(i + 2) - 0.5) * 0.6]} scale={[0.45, 0.45, 1]}>
            <spriteMaterial map={soft} color={C.blue} transparent opacity={k * 0.9 * Math.sin(u * Math.PI)} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        );
      })}
    </group>
  );
};

/* bubble ring orbiting the body (normal counts) */
export const Orbit: React.FC<{t: number; k: number; n: number; y: number; r: number}> = ({t, k, n, y, r}) => {
  const soft = useSoft();
  if (k <= 0) return null;
  return (
    <group>
      {Array.from({length: n}, (_, i) => {
        const a = (i / n) * Math.PI * 2 + t * 0.6;
        return (
          <sprite key={i} position={[Math.cos(a) * r, y + Math.sin(a * 2 + t) * 0.6, Math.sin(a) * r]} scale={[0.9 * k, 0.9 * k, 1]}>
            <spriteMaterial map={soft} color={C.blue} transparent opacity={0.9 * k} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        );
      })}
    </group>
  );
};
