// Kem3D — 10s three.js test: night camp world (hills, swaying grass, tents, banners, torches, campfire with
// flames/smoke/sparks, moon, clouds, fog, moonlight shadows, bloom) + our 2D Style-3 characters placed in 3D
// space (projected each frame so they track the camera), 3 shots: drone → medium → low-angle orbit.
import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree, useFrame} from '@react-three/fiber';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {Stickman} from './Stickman';

export const KEM3D_S = 10;
const W = 1080,
  H = 1920;

/* ---------- deterministic random ---------- */
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ss = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/* ground height: flat camp in the middle, rolling hills further out */
const groundH = (x: number, z: number) => {
  const r = Math.hypot(x, z);
  const k = ss(14, 55, r);
  return k * (Math.sin(x * 0.07) * Math.cos(z * 0.05) * 5 + 5 + Math.sin(x * 0.21 + z * 0.13) * 1.2) + Math.sin(x * 0.9) * Math.cos(z * 0.7) * 0.06;
};

/* ---------- camera per shot ---------- */
type Cam = {pos: THREE.Vector3; look: THREE.Vector3; fov: number};
const GIRL_P = new THREE.Vector3(-0.8, 0, 0.75);
const GUY_P = new THREE.Vector3(0.85, 0, 0.6);
const FIRE_P = new THREE.Vector3(0.05, 0, -1.1);
const easeIO = Easing.inOut(Easing.cubic);
// one continuous camera move: drone high above the camp → glides down to the fire → settles on the pair
// → pushes in low on the guy. Catmull-Rom through keyframes, so there are no cuts or jumps.
const KEYS: [number, [number, number, number], [number, number, number], number][] = [
  // time, camera position, look-at, fov
  [0.0, [-8, 30, 54], [-3, 7, -40], 54],
  [2.2, [-4.5, 16, 30], [-1.2, 2.5, -12], 50],
  [4.2, [-1.2, 5.2, 12], [0, 1.4, -2], 45],
  [5.6, [-0.1, 1.9, 6.4], [0.05, 1.2, 0], 42],
  [6.8, [0.4, 1.6, 5.4], [0.1, 1.2, 0], 42],
  [8.4, [1.9, 0.9, 4.6], [0.7, 1.4, 0.6], 45],
  [10.0, [1.7, 0.55, 4.0], [0.65, 1.5, 0.6], 46],
];
const posCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k[1])), false, 'centripetal');
const lookCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k[2])), false, 'centripetal');
const camAt = (t: number): Cam => {
  let i = 0;
  while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
  const [t0, , , f0] = KEYS[i];
  const [t1, , , f1] = KEYS[i + 1];
  const lf = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
  const u = (i + lf) / (KEYS.length - 1);
  return {pos: posCurve.getPoint(u), look: lookCurve.getPoint(u), fov: f0 + (f1 - f0) * easeIO(lf)};
};
const makeCam = (c: Cam) => {
  const cam = new THREE.PerspectiveCamera(c.fov, W / H, 0.1, 600);
  cam.position.copy(c.pos);
  cam.lookAt(c.look);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  return cam;
};

/* ---------- canvas textures ---------- */
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const softTex = () =>
  canvasTex(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.4, 'rgba(255,255,255,0.5)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });
const flameTex = () =>
  canvasTex(64, 128, (g) => {
    const gr = g.createRadialGradient(32, 92, 2, 32, 80, 60);
    gr.addColorStop(0, 'rgba(255,250,210,1)');
    gr.addColorStop(0.3, 'rgba(255,190,60,0.95)');
    gr.addColorStop(0.65, 'rgba(255,90,10,0.6)');
    gr.addColorStop(1, 'rgba(255,40,0,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(32, 2);
    g.bezierCurveTo(60, 60, 64, 100, 32, 126);
    g.bezierCurveTo(0, 100, 4, 60, 32, 2);
    g.fill();
  });
const cloudTex = (seed: number) =>
  canvasTex(512, 256, (g) => {
    for (let i = 0; i < 40; i++) {
      const x = 60 + rnd(seed + i) * 390,
        y = 90 + rnd(seed + i + 99) * 90,
        r = 30 + rnd(seed + i + 7) * 60;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(255,255,255,0.35)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });
const bannerTex = () =>
  canvasTex(128, 384, (g) => {
    g.fillStyle = '#16161c';
    g.fillRect(0, 0, 128, 384);
    g.strokeStyle = '#e8e2d0';
    g.lineWidth = 8;
    g.beginPath();
    g.arc(64, 90, 34, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.arc(64, 90, 12, 0, Math.PI * 2);
    g.fillStyle = '#e8e2d0';
    g.fill();
  });
const groundTex = () => {
  const t = canvasTex(512, 512, (g) => {
    g.fillStyle = '#5b4a35';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2500; i++) {
      const v = rnd(i) * 40 - 20;
      g.fillStyle = `rgba(${90 + v},${74 + v},${52 + v},0.6)`;
      g.fillRect(rnd(i + 3) * 512, rnd(i + 5) * 512, 3 + rnd(i + 8) * 8, 3 + rnd(i + 9) * 8);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(40, 40);
  return t;
};

/* ---------- composer: bloom + tone mapping, renders instead of the default loop ---------- */
const Post: React.FC<{cam: Cam}> = ({cam}) => {
  const {gl, scene, camera, size} = useThree();
  const composer = useMemo(() => {
    const c = new EffectComposer(gl);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(size.width / 2, size.height / 2), 0.55, 0.5, 0.9));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera, size.width, size.height]);
  useFrame(() => {
    const pc = camera as THREE.PerspectiveCamera;
    pc.fov = cam.fov;
    pc.position.copy(cam.pos);
    pc.lookAt(cam.look);
    pc.updateProjectionMatrix();
    composer.setSize(size.width, size.height);
    composer.render();
  }, 1);
  return null;
};

/* ---------- world pieces ---------- */
const Sky: React.FC = () => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {},
        vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader:
          'varying vec3 vP; void main(){ float h = clamp(vP.y,0.0,1.0); vec3 top = vec3(0.035,0.055,0.13); vec3 hor = vec3(0.16,0.21,0.34); gl_FragColor = vec4(mix(hor, top, pow(h,0.55)), 1.0); }',
      }),
    [],
  );
  return (
    <mesh material={mat}>
      <sphereGeometry args={[400, 32, 16]} />
    </mesh>
  );
};

const Moon: React.FC = () => {
  const soft = useMemo(softTex, []);
  return (
    <group position={[-30, 48, -190]}>
      <mesh>
        <sphereGeometry args={[7, 32, 16]} />
        <meshBasicMaterial color={new THREE.Color(1.6, 1.55, 1.4)} fog={false} toneMapped={false} />
      </mesh>
      <sprite scale={[60, 60, 1]}>
        <spriteMaterial map={soft} color="#9fb4ff" transparent opacity={0.22} depthWrite={false} fog={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
};

const Clouds: React.FC<{t: number}> = ({t}) => {
  const texs = useMemo(() => [cloudTex(1), cloudTex(50), cloudTex(120)], []);
  return (
    <>
      {Array.from({length: 9}, (_, i) => (
        <sprite key={i} position={[-160 + i * 40 + t * 1.5, 55 + rnd(i + 4) * 40, -220 + rnd(i) * 40]} scale={[150, 60, 1]}>
          <spriteMaterial map={texs[i % 3]} color="#8090b8" transparent opacity={0.7} depthWrite={false} fog={false} />
        </sprite>
      ))}
    </>
  );
};

const Ground: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(400, 400, 220, 220);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, groundH(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    return g;
  }, []);
  const tex = useMemo(groundTex, []);
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial map={tex} roughness={1} color="#9a8a72" />
    </mesh>
  );
};

/* swaying grass: instanced blades, sway in the vertex shader */
const Grass: React.FC<{t: number}> = ({t}) => {
  const N = 26000;
  const {mesh, uni} = useMemo(() => {
    const blade = new THREE.PlaneGeometry(0.07, 0.6, 1, 3);
    const pa = blade.attributes.position;
    for (let i = 0; i < pa.count; i++) {
      const y = pa.getY(i) + 0.3;
      pa.setX(i, pa.getX(i) * (1 - y / 0.6));
      pa.setY(i, y);
    }
    const uni = {uTime: {value: 0}};
    const mat = new THREE.MeshStandardMaterial({color: '#8c9a5a', roughness: 0.9, side: THREE.DoubleSide});
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uni.uTime;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vec4 ip = instanceMatrix[3];
         float h = position.y / 0.6;
         float s = sin(uTime*1.8 + ip.x*0.35 + ip.z*0.27) * 0.5 + sin(uTime*3.1 + ip.x) * 0.15;
         transformed.x += s * h * h * 0.22;
         transformed.z += s * h * h * 0.12;`,
      );
    };
    const mesh = new THREE.InstancedMesh(blade, mat, N);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const col = new THREE.Color();
    let n = 0;
    for (let i = 0; n < N && i < N * 3; i++) {
      const r = 3.2 + Math.pow(rnd(i * 2 + 1), 0.7) * 60;
      const a = rnd(i * 2 + 2) * Math.PI * 2;
      const x = Math.cos(a) * r,
        z = Math.sin(a) * r - 10;
      if (Math.hypot(x, z) < 3.4) continue;
      if (z > -2 && z < 13 && Math.abs(x) < 6) continue; // keep camera paths clear
      if (Math.hypot(x - GUY_P.x - 2, z - GUY_P.z - 3) < 3) continue;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd(i + 77) * Math.PI);
      const s = 0.6 + rnd(i + 31) * 0.9;
      m.compose(new THREE.Vector3(x, groundH(x, z), z), q, new THREE.Vector3(s, s * (0.7 + rnd(i + 5) * 0.8), s));
      mesh.setMatrixAt(n, m);
      col.setHSL(0.16 + rnd(i + 9) * 0.06, 0.35, 0.32 + rnd(i + 11) * 0.18);
      mesh.setColorAt(n, col);
      n++;
    }
    mesh.count = n;
    mesh.receiveShadow = true;
    return {mesh, uni};
  }, []);
  uni.uTime.value = t;
  return <primitive object={mesh} />;
};

const Tent: React.FC<{p: [number, number, number]; s?: number; rot?: number}> = ({p, s = 1, rot = 0}) => (
  <group position={[p[0], groundH(p[0], p[2]), p[2]]} scale={s} rotation={[0, rot, 0]}>
    <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[2.6, 2.6, 1.8, 6]} />
      <meshStandardMaterial color="#d9cfb4" roughness={0.95} />
    </mesh>
    <mesh position={[0, 2.9, 0]} castShadow>
      <coneGeometry args={[3.1, 2.2, 6]} />
      <meshStandardMaterial color="#c9bd9e" roughness={0.95} />
    </mesh>
    <mesh position={[0, 0.75, 2.27]}>
      <planeGeometry args={[1.1, 1.5]} />
      <meshStandardMaterial color="#ffb860" emissive="#ff9a40" emissiveIntensity={0.9} />
    </mesh>
    <mesh position={[0, 4.4, 0]}>
      <cylinderGeometry args={[0.05, 0.05, 1.2]} />
      <meshStandardMaterial color="#5a3a22" />
    </mesh>
  </group>
);

const Banner: React.FC<{p: [number, number, number]; t: number}> = ({p, t}) => {
  const tex = useMemo(bannerTex, []);
  const y0 = groundH(p[0], p[2]);
  return (
    <group position={[p[0], y0, p[2]]}>
      <mesh position={[0, 3, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.06, 6]} />
        <meshStandardMaterial color="#3a2a1c" />
      </mesh>
      <mesh position={[0.42, 4.6, 0]} rotation={[0, Math.sin(t * 1.4 + p[0]) * 0.25, 0]} castShadow>
        <planeGeometry args={[0.8, 2.4]} />
        <meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.9} />
      </mesh>
    </group>
  );
};

/* flame cluster with flickering sprites + light */
const Flame: React.FC<{p: THREE.Vector3; t: number; size?: number; light?: number; seed?: number}> = ({p, t, size = 1, light = 40, seed = 0}) => {
  const ft = useMemo(flameTex, []);
  const soft = useMemo(softTex, []);
  const fl = 0.85 + Math.sin(t * 17 + seed) * 0.08 + Math.sin(t * 29 + seed * 2) * 0.07;
  return (
    <group position={p}>
      {Array.from({length: 5}, (_, i) => {
        const ph = t * (6 + i) + i * 1.7 + seed;
        const h = (0.9 + Math.sin(ph) * 0.18) * size * (i === 0 ? 1.3 : 0.85);
        return (
          <sprite key={i} position={[(i - 2) * 0.12 * size + Math.sin(ph * 1.3) * 0.04, h * 0.45, (i % 2) * 0.05]} scale={[0.55 * size, h, 1]}>
            <spriteMaterial map={ft} color={new THREE.Color(1.5, 1.05, 0.65)} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </sprite>
        );
      })}
      <sprite position={[0, 0.5 * size, 0]} scale={[3.2 * size * fl, 3.2 * size * fl, 1]}>
        <spriteMaterial map={soft} color="#ff8a30" transparent opacity={0.18} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <pointLight position={[0, 0.8 * size, 0]} color="#ff9440" intensity={light * fl} distance={18} decay={1.6} />
    </group>
  );
};

const Campfire: React.FC<{t: number}> = ({t}) => {
  const soft = useMemo(softTex, []);
  return (
    <group position={FIRE_P}>
      {Array.from({length: 10}, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.62, 0.08, Math.sin(a) * 0.62]} castShadow>
            <dodecahedronGeometry args={[0.15 + rnd(i) * 0.05]} />
            <meshStandardMaterial color="#6b6660" roughness={1} />
          </mesh>
        );
      })}
      {[0, 1, 2].map((i) => (
        <mesh key={`l${i}`} position={[0, 0.12, 0]} rotation={[0, (i * Math.PI) / 3, Math.PI / 2 - 0.25]}>
          <cylinderGeometry args={[0.07, 0.08, 1.0, 8]} />
          <meshStandardMaterial color="#3a2414" emissive="#ff4a00" emissiveIntensity={0.35} />
        </mesh>
      ))}
      <Flame p={new THREE.Vector3(0, 0.1, 0)} t={t} size={1} light={22} />
      {/* smoke */}
      {Array.from({length: 16}, (_, i) => {
        const life = 4;
        const k = ((t + i * (life / 16)) % life) / life;
        return (
          <sprite key={`s${i}`} position={[Math.sin(i * 2.3 + k * 3) * 0.3 + k * 0.9, 1.2 + k * 6, Math.cos(i) * 0.2 - k * 0.6]} scale={[0.8 + k * 3.2, 0.8 + k * 3.2, 1]}>
            <spriteMaterial map={soft} color="#8a8f9c" transparent opacity={0.28 * Math.sin(k * Math.PI)} depthWrite={false} />
          </sprite>
        );
      })}
      {/* sparks */}
      {Array.from({length: 14}, (_, i) => {
        const life = 1.4 + rnd(i) * 1.2;
        const k = ((t + rnd(i + 5) * life) % life) / life;
        return (
          <mesh key={`p${i}`} position={[(rnd(i + 1) - 0.5) * 0.6 + Math.sin(t * 3 + i) * 0.2 * k, 0.6 + k * (2.5 + rnd(i + 2) * 2.5), (rnd(i + 3) - 0.5) * 0.6]}>
            <sphereGeometry args={[0.016, 6, 4]} />
            <meshBasicMaterial color={new THREE.Color(2, 1.1, 0.4)} transparent opacity={1 - k} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

const Torch: React.FC<{p: [number, number, number]; t: number; seed: number}> = ({p, t, seed}) => {
  const y0 = groundH(p[0], p[2]);
  return (
    <group position={[p[0], y0, p[2]]}>
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.07, 2.4]} />
        <meshStandardMaterial color="#3a2a1c" />
      </mesh>
      <Flame p={new THREE.Vector3(0, 2.45, 0)} t={t} size={0.45} light={10} seed={seed} />
    </group>
  );
};

const Fence: React.FC = () => (
  <>
    {Array.from({length: 46}, (_, i) => {
      const x = -34 + i * 1.5;
      const z = -26 + Math.sin(i * 0.3) * 0.8;
      return (
        <mesh key={i} position={[x, groundH(x, z) + 0.9, z]} rotation={[0.08 * Math.sin(i), 0, 0.05 * Math.cos(i * 1.7)]} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 1.8 + rnd(i) * 0.5, 6]} />
          <meshStandardMaterial color="#5e4630" roughness={1} />
        </mesh>
      );
    })}
  </>
);

/* small extra props near the fire */
const Props: React.FC = () => (
  <>
    <mesh position={[-2.6, 0.25, -1.4]} rotation={[0, 0.4, Math.PI / 2]} castShadow receiveShadow>
      <cylinderGeometry args={[0.25, 0.25, 1.8, 12]} />
      <meshStandardMaterial color="#6e4b2c" roughness={1} />
    </mesh>
    {[0, 1].map((i) => (
      <mesh key={i} position={[2.8 + i * 0.8, 0.4, -2.0 - i * 0.3]} castShadow receiveShadow>
        <cylinderGeometry args={[0.38, 0.33, 0.8, 14]} />
        <meshStandardMaterial color="#b98a4a" roughness={0.9} />
      </mesh>
    ))}
  </>
);

/* soft contact shadows under the 2D characters */
const Blob: React.FC<{p: THREE.Vector3}> = ({p}) => {
  const soft = useMemo(softTex, []);
  return (
    <mesh position={[p.x, 0.02, p.z]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[1.3, 0.7]} />
      <meshBasicMaterial map={soft} color="#000" transparent opacity={0.55} depthWrite={false} />
    </mesh>
  );
};

const World: React.FC<{t: number; cam: Cam}> = ({t, cam}) => {
  const {scene, gl} = useThree();
  useMemo(() => {
    scene.fog = new THREE.FogExp2('#151d36', 0.011);
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.0;
  }, [scene, gl]);
  return (
    <>
      <Post cam={cam} />
      <Sky />
      <Moon />
      <Clouds t={t} />
      <hemisphereLight args={['#5a6c9c', '#2a2018', 0.75]} />
      <directionalLight
        position={[-30, 50, -40]}
        color="#a9bcff"
        intensity={0.9}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-far={150}
        shadow-bias={-0.0004}
      />
      <Ground />
      <Grass t={t} />
      <Tent p={[-6.5, 0, -6]} rot={0.3} />
      <Tent p={[6, 0, -8]} rot={-0.4} />
      <Tent p={[-13, 0, -15]} s={1.1} />
      <Tent p={[13, 0, -17]} s={1.1} rot={0.8} />
      <Tent p={[0.5, 0, -19]} s={1.2} rot={0.2} />
      <Tent p={[-22, 0, -24]} s={1.2} />
      <Tent p={[22, 0, -26]} s={1.2} />
      <Banner p={[-3.2, 0, -3.5]} t={t} />
      <Banner p={[8.5, 0, -4.5]} t={t} />
      <Banner p={[-9, 0, -11]} t={t} />
      <Torch p={[-8.5, 0, -2.5]} t={t} seed={1} />
      <Torch p={[9.5, 0, -1.5]} t={t} seed={2} />
      <Torch p={[3.5, 0, -13]} t={t} seed={3} />
      <Torch p={[-16, 0, -6]} t={t} seed={4} />
      <Torch p={[16, 0, -9]} t={t} seed={5} />
      <Torch p={[-4, 0, 12]} t={t} seed={6} />
      <Torch p={[18, 0, 6]} t={t} seed={7} />
      <Torch p={[-18, 0, 8]} t={t} seed={8} />
      <Fence />
      <Props />
      <Campfire t={t} />
      <Blob p={GIRL_P} />
      <Blob p={GUY_P} />
    </>
  );
};

/* ---------- 2D character placed at a world position ---------- */
const Placed: React.FC<{cam: THREE.PerspectiveCamera; p: THREE.Vector3; hWorld?: number; children: (w: number) => React.ReactNode}> = ({cam, p, hWorld = 1.75, children}) => {
  const foot = p.clone().project(cam);
  const head = p.clone().add(new THREE.Vector3(0, hWorld, 0)).project(cam);
  if (foot.z > 1 || foot.z < -1) return null;
  const fx = ((foot.x + 1) / 2) * W,
    fy = ((1 - foot.y) / 2) * H;
  const hy = ((1 - head.y) / 2) * H;
  const hp = fy - hy;
  const w = hp / 2.0;
  if (w < 4) return null;
  return (
    <div style={{position: 'absolute', left: fx - w / 2, top: fy - 2 * w, filter: 'brightness(0.86) saturate(0.95) drop-shadow(10px 0 14px rgba(255,140,50,0.35))'}}>{children(w)}</div>
  );
};

/* reference-style caption: 1–2 words, white, thin dark outline, ~70% down */
const CAP: [number, string][] = [
  [0.3, 'Malam'],
  [0.8, 'tu,'],
  [1.4, 'kem ni'],
  [2.2, 'sunyi...'],
  [3.4, 'Tiba-tiba'],
  [4.3, 'api'],
  [4.8, 'unggun'],
  [5.5, 'membara'],
  [6.8, 'dan'],
  [7.3, 'dia'],
  [7.8, 'sedar...'],
  [8.8, 'sesuatu'],
  [9.4, 'datang.'],
];
const Cap: React.FC<{t: number}> = ({t}) => {
  let cur = '';
  for (const [s, w] of CAP) if (t >= s) cur = w;
  if (!cur) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1300, textAlign: 'center', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 76, color: '#fff', WebkitTextStroke: '6px #111', paintOrder: 'stroke fill', textShadow: '0 4px 10px rgba(0,0,0,0.6)'}}>{cur}</div>
  );
};

export const Kem3D: React.FC = () => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  const cam = camAt(t);
  const pcam = makeCam(cam);
  const showChars = true;
  // short fade-in + quick flash on cuts
  const fade = interpolate(t, [0, 0.4], [1, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={width} height={height} camera={{fov: cam.fov, position: [cam.pos.x, cam.pos.y, cam.pos.z], near: 0.1, far: 600}} gl={{antialias: true, preserveDrawingBuffer: true}}>
        <World t={t} cam={cam} />
      </ThreeCanvas>
      {showChars && t < 8 && (
        <Placed cam={pcam} p={new THREE.Vector3(4.0 - t * 0.85, 0, -3.4)}>
          {(w) => <Stickman w={w} seed={3} outfit="villager" hat="kasa" expr="neutral" walk={1} look={-1} poses={[{t: 0, h: 'down'}]} />}
        </Placed>
      )}
      {showChars && (
        <>
          <Placed cam={pcam} p={GIRL_P}>
            {(w) => <Stickman w={w} seed={1} outfit="ronin" hat="topknot" expr={t > 7.8 ? 'shock' : t > 5.0 ? 'smug' : 'happy'} look={0.7} talk={t < 6.6} poses={[{t: 0, h: 'wave'}, {t: 5.0, h: 'hold'}]} />}
          </Placed>
          <Placed cam={pcam} p={GUY_P}>
            {(w) => <Stickman w={w} seed={2} outfit="armor" hat="band" expr={t > 7.8 ? 'shock' : 'neutral'} sweat={t > 8.2} look={t > 7.8 ? -1 : -0.6} poses={[{t: 0, h: 'hips'}, {t: 7.8, h: 'cheeks'}]} />}
          </Placed>
        </>
      )}
      <Cap t={t} />
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
    </AbsoluteFill>
  );
};
