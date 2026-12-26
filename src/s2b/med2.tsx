// med2 — Style 2 (3D) sets for Usmile2: glossy toy-like mouth (lips + skin around the med7 teeth),
// laser split, enamel-stage FX (enzymes, purple particles, sugar, bacteria, acid, soda, pyrophosphate chain,
// fluoride), warm product room with real packshot tubes, lab-report table, magnifier.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {Brush, MACRO, Section, Teeth, TubeMesh} from '../s7/med7';

export const MOUTH = new THREE.Vector3(0, 0, 0);
export const MOUTH_B = new THREE.Vector3(50, 0, 0); // second mouth (split screen)
export const ROOM = new THREE.Vector3(700, 0, 0);
export const DESK = new THREE.Vector3(800, 0, 0);

export const ss = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
export const rr = (i: number) => {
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
const starTex = () =>
  cnv(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 20);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(255,255,255,0.95)';
    g.beginPath();
    g.moveTo(64, 0);
    g.quadraticCurveTo(68, 60, 128, 64);
    g.quadraticCurveTo(68, 68, 64, 128);
    g.quadraticCurveTo(60, 68, 0, 64);
    g.quadraticCurveTo(60, 60, 64, 0);
    g.fill();
  });
export const useEnv2 = () => {
  const {gl} = useThree();
  return useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const e = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    return e;
  }, [gl]);
};
export const useImgTex = (img: HTMLImageElement | null) =>
  useMemo(() => {
    if (!img) return null;
    const x = new THREE.Texture(img);
    x.colorSpace = THREE.SRGBColorSpace;
    x.anisotropy = 8;
    x.needsUpdate = true;
    return x;
  }, [img]);
const Bokeh2: React.FC<{t: number; n?: number; spread?: [number, number, number]; c?: string[]; o?: number; s?: number}> = ({t, n = 26, spread = [14, 10, 4], c = ['#FFC88A', '#FFE2B8', '#FF9A7A'], o = 0.5, s = 1}) => {
  const soft = useMemo(softTex, []);
  return (
    <>
      {Array.from({length: n}, (_, i) => (
        <sprite key={i} position={[(rr(i + 3) - 0.5) * spread[0] + Math.sin(t * 0.2 + i) * 0.2, (rr(i + 5) - 0.5) * spread[1], -spread[2] - rr(i + 7) * 3]} scale={(0.6 + rr(i + 9) * 1.4) * s}>
          <spriteMaterial map={soft} color={c[i % c.length]} transparent opacity={o * (0.4 + rr(i) * 0.6)} depthWrite={false} toneMapped={false} />
        </sprite>
      ))}
    </>
  );
};
export const Sparkles3: React.FC<{t: number; o: number; n?: number; box: [number, number, number, number, number]; seed?: number}> = ({t, o, n = 14, box, seed = 1}) => {
  const tex = useMemo(starTex, []);
  if (o <= 0) return null;
  const [x0, x1, y0, y1, z] = box;
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const tw = Math.max(0, Math.sin(t * 3.1 + i * 2.3 + seed));
        return (
          <sprite key={i} position={[x0 + rr(i + seed * 13) * (x1 - x0), y0 + rr(i + seed * 13 + 1) * (y1 - y0), z]} scale={(0.15 + rr(i + seed) * 0.3) * tw}>
            <spriteMaterial map={tex} color="#FFFFFF" transparent opacity={o * tw} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} />
          </sprite>
        );
      })}
    </>
  );
};

/* ================= MOUTH (glossy toy look: pillow lips, smooth skin, philtrum) ================= */
export type Mouth3DProps = {
  t: number;
  who: 'farah' | 'aiman';
  yellow?: number;
  stain?: number;
  bright?: number;
  open?: number; // 0 teeth together … 1 wide open
  plaque?: number;
  brush?: boolean;
  foam?: number;
  laser?: number; // -1 off, 0…1 sweep progress
  split?: number; // 0…1 crack glow down the middle
  sparkle?: number;
  tube?: {tex: THREE.Texture; aspect: number} | null;
  at?: THREE.Vector3;
};
const SKIN = {farah: '#EBB89B', aiman: '#C98E6C'};
const LIPC = {farah: '#D2506C', aiman: '#A85A52'};
const Z_LIP = 1.3;
const bend = (g: THREE.BufferGeometry, k: number) => {
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setZ(i, p.getZ(i) - k * x * x);
  }
  g.computeVertexNormals();
  return g;
};
/* mouth opening + outer lip outline for a given openness */
const mouthShapes = (open: number) => {
  const W = 2.45; // corner half-width
  const yc = 0.86; // corner height
  const yt = 1.02; // top edge of the opening (hides the gum line)
  const yb = -0.62 - open * 1.25; // lowest point of the opening
  const N = 60;
  const inner: THREE.Vector2[] = [];
  // top edge: corner → corner, almost straight
  for (let i = 0; i <= N; i++) {
    const u = i / N,
      x = -W + 2 * W * u;
    inner.push(new THREE.Vector2(x, yc + (yt - yc) * Math.pow(Math.sin(Math.PI * u), 0.35)));
  }
  // bottom edge: deep U back to the left corner
  for (let i = 1; i < N; i++) {
    const u = i / N,
      x = W - 2 * W * u;
    const q = Math.abs(x) / W;
    inner.push(new THREE.Vector2(x, yc + (yb - yc) * Math.pow(1 - Math.pow(q, 2.2), 0.8)));
  }
  const outer: THREE.Vector2[] = [];
  const Wo = W + 0.32;
  const T = 0.52; // upper lip thickness
  const B = 0.78; // lower lip thickness
  for (let i = 0; i <= N; i++) {
    const u = i / N,
      x = -Wo + 2 * Wo * u;
    const q = Math.abs(x) / Wo;
    // cupid's bow: two peaks at |x|≈0.35 with a dip at the centre
    const bow = 0.12 * Math.exp(-Math.pow((Math.abs(x) - 0.38) / 0.25, 2)) - 0.1 * Math.exp(-Math.pow(x / 0.13, 2));
    outer.push(new THREE.Vector2(x, yc + (yt + T - yc) * Math.pow(1 - Math.pow(q, 3), 0.55) + bow));
  }
  for (let i = 1; i < N; i++) {
    const u = i / N,
      x = Wo - 2 * Wo * u;
    const q = Math.abs(x) / Wo;
    outer.push(new THREE.Vector2(x, yc + (yb - B - yc) * Math.pow(1 - Math.pow(q, 2.0), 0.7)));
  }
  return {inner, outer, yt, yb};
};
export const Mouth3D: React.FC<Mouth3DProps> = ({t, who, yellow = 0.6, stain = 0, bright = 0, open = 0, plaque = 0, brush = false, foam = 0, laser = -1, split = 0, sparkle = 0, tube = null, at = MOUTH}) => {
  const env = useEnv2();
  const softL = useMemo(softTex, []);
  const oq = Math.round(open * 30) / 30;
  const lipTex = useMemo(
    () =>
      cnv(256, 256, (g) => {
        g.fillStyle = '#808080';
        g.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 160; i++) {
          const x = rr(i + 3) * 256;
          g.strokeStyle = rr(i) > 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.3)';
          g.lineWidth = 0.6 + rr(i + 1) * 1.4;
          g.beginPath();
          g.moveTo(x, 0);
          g.bezierCurveTo(x + 6, 80, x - 6, 170, x + 3, 256);
          g.stroke();
        }
      }),
    [],
  );
  lipTex.wrapS = lipTex.wrapT = THREE.RepeatWrapping;
  lipTex.repeat.set(1.4, 0.4);
  const geo = useMemo(() => {
    const {inner, outer} = mouthShapes(oq);
    const lipSh = new THREE.Shape(outer);
    lipSh.holes.push(new THREE.Path(inner));
    const lips = new THREE.ExtrudeGeometry(lipSh, {depth: 0.05, bevelEnabled: true, bevelThickness: 0.42, bevelSize: 0.26, bevelSegments: 12, curveSegments: 6, steps: 1});
    bend(lips, 0.035);
    const skinSh = new THREE.Shape([new THREE.Vector2(-14, -14), new THREE.Vector2(14, -14), new THREE.Vector2(14, 14), new THREE.Vector2(-14, 14)]);
    // skin hole a bit inside the lip outline so the lips sit on the skin
    const c = new THREE.Vector2(0, 0.6);
    skinSh.holes.push(new THREE.Path(outer.map((p) => p.clone().sub(c).multiplyScalar(0.93).add(c))));
    const skin = new THREE.ExtrudeGeometry(skinSh, {depth: 0.05, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.3, bevelSegments: 8, curveSegments: 6});
    skin.computeVertexNormals();
    return {lips, skin};
  }, [oq]);
  const {yt, yb} = mouthShapes(oq);
  const skin = SKIN[who];
  return (
    <group position={[at.x, at.y, at.z]}>
      <group position={[0, 0, 0]}>
        <Teeth t={t} yellow={yellow} stain={stain} bright={bright} open={0.15 + oq * 1.3} foam={foam} noBg />
      </group>
      <color attach="background" args={['#1A0606']} />
      <directionalLight position={[-3, 5, 9]} color="#FFF1E6" intensity={1.4} />
      <pointLight position={[3.5, 2.5, 5]} color="#FFE4D6" intensity={2.2} distance={14} decay={1.4} />
      {/* lips */}
      <mesh geometry={geo.lips} position={[0, 0, Z_LIP - 0.1]}>
        <meshPhysicalMaterial color={LIPC[who]} roughness={0.4} bumpMap={lipTex} bumpScale={0.8} clearcoat={0.7} clearcoatRoughness={0.15} envMap={env} envMapIntensity={0.12} />
      </mesh>
      {/* face */}
      <mesh geometry={geo.skin} position={[0, 0, Z_LIP - 0.3]}>
        <meshPhysicalMaterial color={skin} roughness={0.5} sheen={0.6} sheenColor="#FFD8C4" clearcoat={0.25} clearcoatRoughness={0.5} envMap={env} envMapIntensity={0.2} />
      </mesh>
      {/* philtrum: soft shadowed groove above the cupid's bow */}
      <mesh position={[0, yt + 1.5, Z_LIP - 0.04]}>
        <planeGeometry args={[0.7, 1.7]} />
        <meshBasicMaterial map={softL} color="#9A5A40" transparent opacity={0.18} depthWrite={false} />
      </mesh>
      {/* Aiman: moustache + stubble */}
      {who === 'aiman' &&
        Array.from({length: 700}, (_, i) => {
          const x = (rr(i + 1) - 0.5) * 5.4;
          const yy = yt + 0.62 + rr(i + 2) * 0.55 - Math.pow(x / 2.7, 2) * 0.5;
          if (Math.abs(x) < 0.25 && rr(i + 5) < 0.6) return null;
          return (
            <mesh key={`h${i}`} position={[x, yy, Z_LIP - 0.02]} rotation={[0.4, 0, (x > 0 ? -1 : 1) * (0.3 + rr(i + 3) * 0.4)]}>
              <cylinderGeometry args={[0.006, 0.01, 0.13, 4]} />
              <meshStandardMaterial color="#4A3020" roughness={0.6} />
            </mesh>
          );
        })}
      {who === 'aiman' &&
        Array.from({length: 260}, (_, i) => {
          const a = rr(i + 40) * Math.PI * 2,
            d = 3.6 + rr(i + 41) * 3;
          const x = Math.cos(a) * d,
            y = Math.sin(a) * d * 0.7 + 0.2;
          if (y > yt + 0.5 && Math.abs(x) < 3) return null;
          return (
            <mesh key={`st${i}`} position={[x, y, Z_LIP - 0.02]}>
              <sphereGeometry args={[0.018, 4, 3]} />
              <meshBasicMaterial color="#3A2418" />
            </mesh>
          );
        })}
      {/* sticky plaque clinging along the gum line */}
      {plaque > 0 &&
        Array.from({length: 46}, (_, i) => {
          const x = (rr(i + 90) - 0.5) * 4.2;
          const a = x / 3.0;
          return (
            <mesh key={`pq${i}`} position={[Math.sin(a) * 3.3, yt - 0.18 - rr(i + 91) * 0.35, Math.cos(a) * 3.3 - 3.0]} scale={(0.07 + rr(i + 92) * 0.1) * plaque}>
              <sphereGeometry args={[1, 14, 10]} />
              <meshPhysicalMaterial color="#E4CF7A" roughness={0.25} clearcoat={0.8} transmission={0.2} thickness={0.3} envMap={env} envMapIntensity={0.4} />
            </mesh>
          );
        })}
      {brush && <Brush t={t} p={[-0.35, 0.3, 0.75]} rot={[0.35, -0.35, 0.08]} scrub={1} speed={20} foam={foam} splash={0.6} />}
      {/* laser: a thin red-white plane sweeping down the middle */}
      {laser >= 0 && laser <= 1 && (
        <group position={[0, 1.3 - laser * 2.6, 0.6]}>
          <mesh>
            <planeGeometry args={[0.05, 9]} />
            <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
          </mesh>
          <sprite scale={[1.2, 9, 1]}>
            <spriteMaterial map={softL} color="#FF4A5A" transparent opacity={0.8} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} />
          </sprite>
        </group>
      )}
      {split > 0 && (
        <mesh position={[0, 0.5, 0.36]}>
          <planeGeometry args={[0.03, 1.4 * split]} />
          <meshBasicMaterial color="#FFF2C8" toneMapped={false} />
        </mesh>
      )}
      <Sparkles3 t={t} o={sparkle} n={12} box={[-2.2, 2.2, -0.3, 1.0, 1.0]} seed={4} />
      {tube && (
        <group position={[3.6, 0.2, 1.4]} rotation={[0, -0.35 + Math.sin(t * 0.8) * 0.12, 0.08]}>
          <TubeMesh tex={tube.tex} aspect={tube.aspect} H={4.6} env={env} />
        </group>
      )}
    </group>
  );
};

/* ================= TOOTH SECTION extras (inside med7 Section's tooth group) ================= */
export const SectionFX: React.FC<{t: number; yellow?: number; plaque?: number; cavity?: number; bact?: number}> = ({t, yellow = 0, plaque = 0, cavity = 0, bact = 0}) => {
  const env = useEnv2();
  const soft = useMemo(softTex, []);
  return (
    <>
      {yellow > 0 && (
        <>
          <sprite position={[0, 1.6, 0.5]} scale={[3.2, 4.6, 1]}>
            <spriteMaterial map={soft} color="#FFC21A" transparent opacity={0.55 * yellow} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} />
          </sprite>
          <pointLight position={[0, 1.6, 1.2]} color="#FFB800" intensity={6 * yellow} distance={5} decay={1.5} />
          {Array.from({length: 7}, (_, i) => (
            <mesh key={i} position={[-0.6 + i * 0.2, 1.6 + 1.9 * ((t * 0.5 + rr(i)) % 1), 0.35]}>
              <planeGeometry args={[0.04, 0.6]} />
              <meshBasicMaterial color="#FFE27A" transparent opacity={yellow * 0.5 * Math.sin(((t * 0.5 + rr(i)) % 1) * Math.PI)} depthWrite={false} toneMapped={false} />
            </mesh>
          ))}
        </>
      )}
      {plaque > 0 &&
        Array.from({length: 40}, (_, i) => {
          const sd = i % 2 ? 1 : -1;
          const y = -0.2 + rr(i + 7) * 1.3;
          const x = sd * (0.96 - 0.05 * y + rr(i + 8) * 0.06);
          return (
            <mesh key={`p${i}`} position={[x, y, -0.1 + rr(i + 9) * 0.5]} scale={(0.08 + rr(i + 10) * 0.1) * plaque}>
              <sphereGeometry args={[1, 14, 10]} />
              <meshPhysicalMaterial color="#E6D07A" roughness={0.25} clearcoat={0.8} transmission={0.15} thickness={0.3} envMap={env} envMapIntensity={0.4} />
            </mesh>
          );
        })}
      {bact > 0 &&
        Array.from({length: 10}, (_, i) => {
          const sd = i % 2 ? 1 : -1;
          return (
            <mesh key={`b${i}`} position={[sd * (1.08 + rr(i + 3) * 0.1), 0.1 + rr(i + 4) * 1.1, 0.2 + rr(i + 5) * 0.2]} rotation={[0, 0, rr(i) * 3 + Math.sin(t * 3 + i) * 0.3]} scale={bact}>
              <capsuleGeometry args={[0.05, 0.16, 6, 10]} />
              <meshPhysicalMaterial color="#7CC63A" roughness={0.3} clearcoat={0.8} />
            </mesh>
          );
        })}
      {cavity > 0 && (
        <group position={[0.18, 2.75, 0.28]} scale={cavity}>
          <mesh scale={[0.42, 0.34, 0.08]}>
            <sphereGeometry args={[1, 32, 16]} />
            <meshStandardMaterial color="#2A1408" roughness={0.9} />
          </mesh>
          <mesh scale={[0.52, 0.42, 0.06]} position={[0, 0, -0.01]}>
            <sphereGeometry args={[1, 32, 16]} />
            <meshStandardMaterial color="#8A5A2A" roughness={0.8} />
          </mesh>
        </group>
      )}
    </>
  );
};
export const Section2: React.FC<{t: number; glow?: number; yellow?: number; plaque?: number; cavity?: number; bact?: number; bg?: string}> = ({t, glow = 0, yellow = 0, plaque = 0, cavity = 0, bact = 0, bg}) => (
  <Section t={t} glow={glow} bg={bg}>
    <SectionFX t={t} yellow={yellow} plaque={plaque} cavity={cavity} bact={bact} />
  </Section>
);

/* ================= ENAMEL STAGE FX (in MACRO coordinates, surface ≈ y 0.15) ================= */
export type FXProps = {
  t: number;
  enzymes?: [number, number] | null; // [t0 enter, roll progress 0…1]
  purple?: number; // t0 of the rain (0 = off)
  purpleLayer?: number;
  sugar?: number; // t0
  bact?: number;
  acid?: number;
  minerals?: number;
  soda?: number; // t0
  ph?: number; // t0
  chain?: number; // 0…1 sweep across
  plaqueBlobs?: number;
  fluoride?: number; // t0
  glowLine?: number;
};
const SURF = 0.15;
const Enzyme3: React.FC<{c: string; s: number; rot: number; env: THREE.Texture}> = ({c, s, rot, env}) => (
  <group scale={s} rotation={[rot, rot * 0.7, 0]}>
    {[
      [0, 0, 0, 0.55],
      [0.45, 0.2, 0.1, 0.4],
      [-0.4, 0.25, -0.1, 0.42],
      [0.1, -0.42, 0.2, 0.38],
      [-0.15, 0.1, 0.45, 0.36],
      [0.2, 0.3, -0.42, 0.34],
      [-0.3, -0.3, -0.3, 0.33],
    ].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]}>
        <sphereGeometry args={[r, 24, 16]} />
        <meshPhysicalMaterial color={c} roughness={0.25} clearcoat={1} clearcoatRoughness={0.1} envMap={env} envMapIntensity={0.6} />
      </mesh>
    ))}
  </group>
);
export const StageFX: React.FC<FXProps> = ({t, enzymes = null, purple = 0, purpleLayer = 0, sugar = 0, bact = 0, acid = 0, minerals = 0, soda = 0, ph = 0, chain = -1, plaqueBlobs = 0, fluoride = 0, glowLine = 0}) => {
  const env = useEnv2();
  const soft = useMemo(softTex, []);
  const glossy = (c: string, o = 1, extra: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.1} envMap={env} envMapIntensity={0.6} transparent={o < 1} opacity={o} {...(extra as object)} />;
  const chainX = -6 + 12 * chain;
  return (
    <group position={[MACRO.x, MACRO.y, MACRO.z]}>
      {/* enzymes roll across from the left, glossy clusters */}
      {enzymes &&
        ['#F2B33D', '#3EC1D3', '#E8507A'].map((c, i) => {
          const [t0, roll] = enzymes;
          const drop = ss(t0 + i * 0.2, t0 + i * 0.2 + 0.9, t);
          const x = -3.2 + i * 2.6 + roll * 4 - (1 - drop) * 0.5;
          const z = 1.2 - i * 1.0;
          return (
            <group key={i} position={[x, SURF + 0.65 + (1 - drop) * 5, z]}>
              <Enzyme3 c={c} s={0.95 * drop} rot={t * 1.4 + i + roll * 6} env={env} />
            </group>
          );
        })}
      {/* purple particles rain down and settle into a layer */}
      {purple > 0 &&
        Array.from({length: 90}, (_, i) => {
          const t0 = purple + rr(i + 300) * 1.8;
          const k = ss(t0, t0 + 0.9, t);
          if (k <= 0) return null;
          const x = (rr(i + 301) - 0.5) * 12,
            z = (rr(i + 302) - 0.5) * 8;
          return (
            <mesh key={`pp${i}`} position={[x, SURF + 0.22 + (1 - k) * 7, z]} scale={0.16 + rr(i + 303) * 0.12}>
              <sphereGeometry args={[1, 20, 14]} />
              {glossy('#8B5CF6', 1 - 0.7 * purpleLayer, {emissive: new THREE.Color('#3A1A80'), emissiveIntensity: 0.4} as object)}
            </mesh>
          );
        })}
      {purpleLayer > 0 &&
        Array.from({length: 260}, (_, i) => (
          <mesh key={`pl${i}`} position={[(rr(i + 500) - 0.5) * 16, SURF + 0.1, (rr(i + 501) - 0.5) * 11]} scale={[0.22 * purpleLayer, 0.08, 0.22 * purpleLayer]}>
            <sphereGeometry args={[1, 14, 8]} />
            {glossy('#9A70FF', 0.85)}
          </mesh>
        ))}
      {/* sugar cubes falling in */}
      {sugar > 0 &&
        Array.from({length: 14}, (_, i) => {
          const t0 = sugar + rr(i + 600) * 1.2;
          const k = ss(t0, t0 + 0.7, t);
          if (k <= 0) return null;
          const eat = ss(sugar + 2.6, sugar + 4.0, t);
          return (
            <mesh key={`sg${i}`} position={[(rr(i + 601) - 0.5) * 8, SURF + 0.3 + (1 - k) * 6, (rr(i + 602) - 0.5) * 5]} rotation={[rr(i) * 3, rr(i + 1) * 3 + (1 - k) * 4, 0]} scale={0.32 * (1 - eat * 0.8)}>
              <boxGeometry args={[1, 1, 1]} />
              <meshPhysicalMaterial color="#FFFFFF" roughness={0.6} transmission={0.25} thickness={0.5} clearcoat={0.4} envMap={env} envMapIntensity={0.5} />
            </mesh>
          );
        })}
      {/* plaque film + bacteria */}
      {(bact > 0 || plaqueBlobs > 0) &&
        Array.from({length: 70}, (_, i) => {
          let x = (rr(i + 700) - 0.5) * 12;
          if (chain >= 0) x = Math.max(x, chainX + 0.6 + rr(i + 704) * 0.8);
          const gone = chain >= 0 ? ss(7, 9, x) : 0;
          const o = Math.max(bact, plaqueBlobs) * (1 - gone);
          if (o <= 0.01) return null;
          return (
            <mesh key={`pf${i}`} position={[x, SURF + 0.12, (rr(i + 701) - 0.5) * 8]} scale={[0.45 + rr(i + 702) * 0.4, 0.16, 0.4 + rr(i + 703) * 0.4]}>
              <sphereGeometry args={[1, 16, 10]} />
              {glossy('#E6D07A', 0.85 * o, {transmission: 0.2, thickness: 0.3} as object)}
            </mesh>
          );
        })}
      {bact > 0 &&
        Array.from({length: 26}, (_, i) => {
          let x = (rr(i + 800) - 0.5) * 10 + Math.sin(t * 1.5 + i) * 0.2;
          if (chain >= 0) x = Math.max(x, chainX + 0.8);
          const w = Math.sin(t * 4 + i * 1.7) * 0.25;
          return (
            <mesh key={`bc${i}`} position={[x, SURF + 0.42, (rr(i + 801) - 0.5) * 6]} rotation={[Math.PI / 2 + w, rr(i + 802) * 3, rr(i + 803) * 0.6 + w]} scale={bact * 0.7}>
              <capsuleGeometry args={[0.16, 0.6, 8, 14]} />
              {glossy('#86D23E', 1, {emissive: new THREE.Color('#2C5A0A'), emissiveIntensity: 0.25} as object)}
            </mesh>
          );
        })}
      {/* acid droplets dripping from the bacteria onto the enamel */}
      {acid > 0 &&
        Array.from({length: 40}, (_, i) => {
          const u = (t * 0.9 + rr(i + 900)) % 1;
          return (
            <mesh key={`ac${i}`} position={[(rr(i + 901) - 0.5) * 10, SURF + 1.4 - u * 1.3, (rr(i + 902) - 0.5) * 6]} scale={[0.07, 0.11, 0.07]}>
              <sphereGeometry args={[1, 12, 10]} />
              {glossy('#C8F03A', acid * Math.sin(u * Math.PI), {emissive: new THREE.Color('#8AB000'), emissiveIntensity: 0.6} as object)}
            </mesh>
          );
        })}
      {/* minerals leaving the enamel */}
      {minerals > 0 &&
        Array.from({length: 46}, (_, i) => {
          const u = (t * 0.45 + rr(i + 950)) % 1;
          return (
            <mesh key={`mn${i}`} position={[(rr(i + 951) - 0.5) * 11, SURF + u * 4, (rr(i + 952) - 0.5) * 7]} rotation={[u * 4 + i, u * 3, 0]} scale={0.1 + rr(i + 953) * 0.08}>
              <octahedronGeometry args={[1, 0]} />
              {glossy('#F2F6FA', minerals * (1 - u))}
            </mesh>
          );
        })}
      {/* baking soda powder */}
      {soda > 0 &&
        Array.from({length: 160}, (_, i) => {
          const t0 = soda + rr(i + 1000) * 1.4;
          const k = ss(t0, t0 + 1.1, t);
          if (k <= 0) return null;
          return (
            <mesh key={`sd${i}`} position={[(rr(i + 1001) - 0.5) * 13, SURF + 0.12 + (1 - k) * 6 + Math.sin(t * 2 + i) * 0.05 * (1 - k), (rr(i + 1002) - 0.5) * 8]} scale={0.05 + rr(i + 1003) * 0.06}>
              <icosahedronGeometry args={[1, 0]} />
              <meshStandardMaterial color="#FAFAFA" roughness={0.8} />
            </mesh>
          );
        })}
      {ph > 0 &&
        Array.from({length: 18}, (_, i) => {
          const k = ss(ph + i * 0.06, ph + i * 0.06 + 0.6, t);
          return (
            <mesh key={`ph${i}`} position={[(rr(i + 1100) - 0.5) * 11, SURF + 1.0 + rr(i + 1101) * 2.4 + Math.sin(t * 1.2 + i) * 0.2, (rr(i + 1102) - 0.5) * 6]} scale={0.22 * k}>
              <sphereGeometry args={[1, 20, 14]} />
              {glossy('#3D8BFF', 1, {emissive: new THREE.Color('#0A2A80'), emissiveIntensity: 0.4} as object)}
            </mesh>
          );
        })}
      {/* pyrophosphate chain sweeping across, red/yellow beads */}
      {chain >= 0 &&
        Array.from({length: 30}, (_, i) => {
          const z = -7 + i * 0.48;
          return (
            <mesh key={`ch${i}`} position={[chainX + Math.sin(z * 0.8 + t * 3) * 0.25, SURF + 0.4, z]} scale={0.32}>
              <sphereGeometry args={[1, 18, 12]} />
              {glossy(i % 2 ? '#F2C02E' : '#E5423A', 1, {emissive: new THREE.Color(i % 2 ? '#806000' : '#801010'), emissiveIntensity: 0.3} as object)}
            </mesh>
          );
        })}
      {/* fluoride: blue glowing spheres sinking into the surface */}
      {fluoride > 0 &&
        Array.from({length: 70}, (_, i) => {
          const t0 = fluoride + rr(i + 1200) * 2.4;
          const k = ss(t0, t0 + 1.2, t);
          if (k <= 0) return null;
          const sink = ss(t0 + 1.2, t0 + 2.0, t);
          return (
            <mesh key={`fl${i}`} position={[(rr(i + 1201) - 0.5) * 12, SURF + 0.2 + (1 - k) * 6 - sink * 0.3, (rr(i + 1202) - 0.5) * 8]} scale={(0.14 + rr(i + 1203) * 0.08) * (1 - sink * 0.6)}>
              <sphereGeometry args={[1, 18, 12]} />
              {glossy('#4FD3E8', 1, {emissive: new THREE.Color('#1A90B0'), emissiveIntensity: 0.8} as object)}
            </mesh>
          );
        })}
      {glowLine > 0 && (
        <>
          <mesh position={[0, SURF + 0.32, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[20, 14]} />
            <meshBasicMaterial color="#7FE8FF" transparent opacity={0.16 * glowLine} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} />
          </mesh>
          <mesh position={[-9 + 18 * ((t * 0.35) % 1), SURF + 0.35, 0]}>
            <boxGeometry args={[0.06, 0.06, 14]} />
            <meshBasicMaterial color="#C8F6FF" transparent opacity={glowLine} toneMapped={false} />
          </mesh>
          <sprite position={[0, SURF + 0.4, 2]} scale={[18, 1.4, 1]}>
            <spriteMaterial map={soft} color="#7FE8FF" transparent opacity={0.3 * glowLine} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} />
          </sprite>
        </>
      )}
    </group>
  );
};

/* ================= PRODUCT ROOM (warm, window with garden, wood table) ================= */
export const Room: React.FC<{t: number; tubes: {tex: THREE.Texture | null; aspect: number; x: number; rot?: number; z?: number}[]; enzymes?: number; sparkle?: number; morning?: boolean}> = ({t, tubes, enzymes = 0, sparkle = 0, morning}) => {
  const env = useEnv2();
  const soft = useMemo(softTex, []);
  const wood = useMemo(
    () =>
      cnv(512, 512, (g) => {
        g.fillStyle = '#A9784C';
        g.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 90; i++) {
          g.strokeStyle = `rgba(80,45,20,${0.08 + rr(i) * 0.14})`;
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
  const H = 3.6;
  return (
    <group position={[ROOM.x, ROOM.y, ROOM.z]}>
      <color attach="background" args={['#3A2A1E']} />
      <hemisphereLight args={['#FFF2E0', '#4A3020', 0.6]} />
      <directionalLight position={[3, 6, -2]} color={morning ? '#FFF0D0' : '#FFE6C0'} intensity={2.6} />
      <directionalLight position={[-3, 3, 5]} color="#FFFFFF" intensity={0.9} />
      <pointLight position={[-2.5, 2.5, 2.5]} color="#FFD8B0" intensity={5} distance={10} decay={1.4} />
      {/* back wall + window */}
      <mesh position={[0, 3, -7]}>
        <planeGeometry args={[30, 16]} />
        <meshStandardMaterial color="#C9A27A" roughness={0.9} />
      </mesh>
      <mesh position={[0.5, 4.2, -6.95]}>
        <planeGeometry args={[7, 6]} />
        <meshBasicMaterial color={morning ? '#FFF6DE' : '#F7E8C8'} toneMapped={false} />
      </mesh>
      {Array.from({length: 22}, (_, i) => (
        <mesh key={`g${i}`} position={[-2.2 + rr(i + 20) * 5.4, 2.2 + rr(i + 21) * 2.2, -6.9]}>
          <sphereGeometry args={[0.3 + rr(i + 22) * 0.45, 16, 12]} />
          <meshBasicMaterial color={['#7FB25A', '#5E9A44', '#A6CC70'][i % 3]} toneMapped={false} />
        </mesh>
      ))}
      {[
        [0.5, 1.2, 7.4, 0.25],
        [0.5, 7.2, 7.4, 0.25],
        [-3.0, 4.2, 0.25, 6.2],
        [4.0, 4.2, 0.25, 6.2],
        [0.5, 4.2, 0.16, 6.0],
        [0.5, 4.2, 7.0, 0.14],
      ].map(([x, y, w, h], i) => (
        <mesh key={`f${i}`} position={[x, y, -6.85]}>
          <boxGeometry args={[w, h, 0.2]} />
          <meshStandardMaterial color="#F2ECE2" roughness={0.6} />
        </mesh>
      ))}
      {/* sun shafts */}
      <sprite position={[0.5, 4.2, -5.5]} scale={[10, 8, 1]}>
        <spriteMaterial map={soft} color="#FFE0A0" transparent opacity={0.35} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} />
      </sprite>
      {/* table */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 20]} />
        <meshPhysicalMaterial map={wood} roughness={0.4} clearcoat={0.5} clearcoatRoughness={0.3} envMap={env} envMapIntensity={0.25} />
      </mesh>
      {tubes.map((tb, i) =>
        tb.tex ? (
          <group key={i}>
            <group position={[tb.x, H / 2 + 0.02 + Math.sin(t * 1.3 + i * 2) * 0.03, tb.z ?? 0]} rotation={[0, (tb.rot ?? 0) + Math.sin(t * 0.5 + i) * 0.1, 0]}>
              <TubeMesh tex={tb.tex} aspect={tb.aspect} H={H} env={env} />
            </group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[tb.x, 0.01, (tb.z ?? 0) + 0.05]}>
              <planeGeometry args={[2.2, 1.2]} />
              <meshBasicMaterial map={soft} color="#000" transparent opacity={0.5} depthWrite={false} />
            </mesh>
          </group>
        ) : null,
      )}
      {enzymes > 0 &&
        [
          ['#F2B33D', -1.6, 2.6, 0.8],
          ['#3EC1D3', 1.6, 3.4, 0.6],
          ['#E8507A', 1.5, 1.2, 1.2],
        ].map(([c, x, y, z], i) => (
          <group key={i} position={[(x as number) + Math.sin(t * 1.2 + i) * 0.1, (y as number) + Math.cos(t * 1.1 + i) * 0.12, z as number]}>
            <Enzyme3 c={c as string} s={0.42 * ss(i * 0.15, i * 0.15 + 0.4, enzymes)} rot={t * 0.8 + i} env={env} />
          </group>
        ))}
      <Sparkles3 t={t} o={sparkle} n={16} box={[-2.5, 2.5, 0.5, 4.5, 1.2]} seed={7} />
      <group position={[0, 3, -4]}>
        <Bokeh2 t={t} n={20} spread={[14, 7, 1]} c={['#FFE6C0', '#FFD08A', '#FFFFFF']} o={0.3} />
      </group>
    </group>
  );
};

/* ================= LAB-REPORT DESK (sheet unreadable on purpose; only a title + highlight bar) ================= */
export const Desk: React.FC<{t: number; hl: number; tube: THREE.Texture | null; aspect: number}> = ({t, hl, tube, aspect}) => {
  const env = useEnv2();
  const soft = useMemo(softTex, []);
  const paper = useMemo(
    () =>
      cnv(660, 900, (g) => {
        g.fillStyle = '#FBFAF6';
        g.fillRect(0, 0, 660, 900);
        g.fillStyle = '#2A2A2A';
        g.font = 'italic 44px Georgia, serif';
        g.textAlign = 'center';
        g.fillText('Test Report', 330, 88);
        g.fillStyle = '#9A9A9A';
        g.fillRect(70, 110, 520, 2);
        g.filter = 'blur(3px)';
        for (let i = 0; i < 26; i++) {
          g.fillStyle = 'rgba(120,120,120,0.75)';
          g.fillRect(60, 140 + i * 27, i % 5 === 4 ? 300 : 520 - rr(i) * 60, 9);
        }
        g.filter = 'none';
      }),
    [],
  );
  const wood = useMemo(
    () =>
      cnv(512, 512, (g) => {
        g.fillStyle = '#7A5232';
        g.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 70; i++) {
          g.strokeStyle = `rgba(40,20,8,${0.1 + rr(i) * 0.15})`;
          g.lineWidth = 1 + rr(i + 1) * 4;
          g.beginPath();
          const y = rr(i + 2) * 512;
          g.moveTo(0, y);
          g.bezierCurveTo(170, y + 10, 340, y - 10, 512, y + 5);
          g.stroke();
        }
      }),
    [],
  );
  // paper is 3.3 × 4.5 lying flat; highlight row = canvas line 11 → v = (140+11*27+4)/900
  const PW = 3.3,
    PH = 4.5;
  const hy = PH / 2 - ((140 + 11 * 27 + 4) / 900) * PH;
  return (
    <group position={[DESK.x, DESK.y, DESK.z]}>
      <color attach="background" args={['#24170E']} />
      <hemisphereLight args={['#FFF0DC', '#3A2414', 0.6]} />
      <directionalLight position={[-3, 7, 3]} color="#FFF0DC" intensity={2.4} />
      <pointLight position={[3, 3, 2]} color="#FFC890" intensity={5} distance={10} decay={1.4} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 20]} />
        <meshPhysicalMaterial map={wood} roughness={0.45} clearcoat={0.4} envMap={env} envMapIntensity={0.2} />
      </mesh>
      <group position={[-0.5, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0.08]}>
        <mesh>
          <planeGeometry args={[PW, PH]} />
          <meshStandardMaterial map={paper} roughness={0.85} />
        </mesh>
        {hl > 0 && (
          <mesh position={[-PW / 2 + 0.3 + (2.7 * hl) / 2, hy, 0.005]}>
            <planeGeometry args={[2.7 * hl, 0.2]} />
            <meshBasicMaterial color="#FFE24A" transparent opacity={0.6} depthWrite={false} />
          </mesh>
        )}
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0.08]} position={[-0.42, 0.005, 0.08]}>
        <planeGeometry args={[3.9, 5.1]} />
        <meshBasicMaterial map={soft} color="#000" transparent opacity={0.45} depthWrite={false} />
      </mesh>
      {tube && (
        <group position={[2.1, 0.62, 0.4]} rotation={[-Math.PI / 2, 0, 0.35]}>
          <group rotation={[0, Math.PI, 0]}>
            <TubeMesh tex={tube} aspect={aspect} H={3.4} env={env} />
          </group>
        </group>
      )}
      <group position={[0, 2.5, -5]}>
        <Bokeh2 t={t} n={22} spread={[16, 6, 1]} c={['#FFB060', '#FFD08A', '#FFF0D0']} o={0.5} />
      </group>
    </group>
  );
};

/* ================= MAGNIFIER ================= */
export const Magnifier3: React.FC<{p: [number, number, number]}> = ({p}) => {
  const env = useEnv2();
  return (
    <group position={p} rotation={[0, 0, -0.5]}>
      <mesh>
        <torusGeometry args={[0.95, 0.09, 20, 64]} />
        <meshPhysicalMaterial color="#1E1E22" roughness={0.3} metalness={0.6} clearcoat={1} envMap={env} envMapIntensity={0.8} />
      </mesh>
      <mesh>
        <circleGeometry args={[0.92, 48]} />
        <meshPhysicalMaterial color="#FFFFFF" roughness={0.02} transmission={1} thickness={0.2} transparent opacity={0.18} envMap={env} envMapIntensity={1} />
      </mesh>
      <mesh position={[0, -1.75, 0]}>
        <cylinderGeometry args={[0.11, 0.13, 1.6, 20]} />
        <meshPhysicalMaterial color="#2A2A30" roughness={0.4} clearcoat={0.6} />
      </mesh>
    </group>
  );
};
