// hair7 — Style 7 realistic sets for a hair-removal cream explainer (three.js):
// macro skin with coarse hairs (razor, regrowth, redness, friction lines, cream, spatula, rinse, ingredients),
// a skin cross-section with follicles, a wax strip, a wall clock, and an icy product table.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

export const SKIN = new THREE.Vector3(0, 0, 0);
export const SECT = new THREE.Vector3(100, 0, 0);
export const WAX = new THREE.Vector3(200, 0, 0);
export const CLOCK = new THREE.Vector3(250, 0, 0);
export const PROD = new THREE.Vector3(300, 0, 0);

export const ss = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const rr = (i: number) => {
  const x = Math.sin(i * 51.3 + 7.1) * 43758.5453;
  return x - Math.floor(x);
};
const cnv = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const tx = new THREE.CanvasTexture(c);
  if (srgb) tx.colorSpace = THREE.SRGBColorSpace;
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
const useImgTex = (src: HTMLImageElement | null) =>
  useMemo(() => {
    if (!src) return null;
    const x = new THREE.Texture(src);
    x.colorSpace = THREE.SRGBColorSpace;
    x.needsUpdate = true;
    return x;
  }, [src]);

const Backdrop: React.FC<{top: string; bot: string; r?: number}> = ({top, bot, r = 60}) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {top: {value: new THREE.Color(top)}, bot: {value: new THREE.Color(bot)}},
        vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying vec3 vP; void main(){ float h = clamp(vP.y*0.5+0.5,0.0,1.0); gl_FragColor = vec4(mix(bot, top, h), 1.0); }',
      }),
    [top, bot],
  );
  return (
    <mesh material={mat}>
      <sphereGeometry args={[r, 32, 16]} />
    </mesh>
  );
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

/* soft bathroom behind the macro sets: blurred tiled wall, warm/white light bokeh;
   party = colourful event lights (fade as the event ends) */
const useTileTex = () =>
  useMemo(() => {
    const c = cnv(512, 512, (g) => {
      g.fillStyle = '#C9D9DA';
      g.fillRect(0, 0, 512, 512);
      for (let y = 0; y < 4; y++)
        for (let x = 0; x < 4; x++) {
          const gr = g.createLinearGradient(x * 128, y * 128, x * 128 + 128, y * 128 + 128);
          gr.addColorStop(0, '#E4EFEF');
          gr.addColorStop(1, '#BFD0D2');
          g.fillStyle = gr;
          g.fillRect(x * 128 + 4, y * 128 + 4, 120, 120);
        }
    });
    c.wrapS = c.wrapT = THREE.RepeatWrapping;
    c.repeat.set(9, 5);
    return c;
  }, []);
const Bath: React.FC<{t: number; party?: number; dim?: number}> = ({t, party = 0, dim = 0}) => {
  const tiles = useTileTex();
  const k = 1 - dim;
  return (
    <>
      <Backdrop top="#8FA6AB" bot="#3B3430" />
      <mesh position={[0, 3.5, -11]}>
        <planeGeometry args={[40, 22]} />
        <meshBasicMaterial map={tiles} color={new THREE.Color(0.62 * k + 0.12, 0.62 * k + 0.12, 0.62 * k + 0.12)} />
      </mesh>
      {/* vanity light strip + mirror glow */}
      <mesh position={[0, 7.5, -10.8]}>
        <planeGeometry args={[14, 0.6]} />
        <meshBasicMaterial color="#FFF2DE" transparent opacity={0.8 * k} toneMapped={false} />
      </mesh>
      <group position={[0, 4, -6]}>
        <Bokeh t={t} n={22} spread={[16, 8, 3]} c={['#FFF3E0', '#FFFFFF', '#CFE6EA', '#FFD9B0']} o={0.32 * k} />
      </group>
      {party > 0 && (
        <group position={[0, 4, -5]}>
          <Bokeh t={t} n={30} spread={[16, 8, 3]} c={['#FFB36B', '#FF7FA8', '#FFE08A', '#8FC9FF']} o={0.6 * party} />
        </group>
      )}
    </>
  );
};

/* ================= SKIN SURFACE TEXTURES ================= */
const PLANE = 14; // skin plane size (units); hairs live in the middle
type Hair = {x: number; z: number; r: number; L: number; rx: number; rz: number; k: number};
const makeHairs = (n: number, w: number, d: number, seed = 0): Hair[] =>
  Array.from({length: n}, (_, i) => {
    const j = i + seed * 1000;
    return {x: (rr(j + 1) - 0.5) * w, z: (rr(j + 2) - 0.5) * d, r: 0.014 + rr(j + 3) * 0.01, L: 0.7 + rr(j + 4) * 0.55, rx: (rr(j + 5) - 0.5) * 0.7, rz: (rr(j + 6) - 0.5) * 0.7, k: rr(j + 7)};
  });
const HAIRS = makeHairs(520, 9, 6);

const toCanvas = (x: number, z: number, N: number) => [((x + PLANE / 2) / PLANE) * N, ((z + PLANE / 2) / PLANE) * N];
const useSkinTex = (hairs: Hair[]) =>
  useMemo(() => {
    const N = 1024;
    // colour: warm skin, mottling, darker pores at every hair
    const color = cnv(N, N, (g) => {
      g.fillStyle = '#D9A184';
      g.fillRect(0, 0, N, N);
      for (let i = 0; i < 900; i++) {
        const x = rr(i + 11) * N,
          y = rr(i + 12) * N,
          r = 6 + rr(i + 13) * 40;
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        const c = rr(i + 14) > 0.5 ? '190,120,95' : '235,185,160';
        gr.addColorStop(0, `rgba(${c},0.18)`);
        gr.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = gr;
        g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      // fine skin lines
      g.strokeStyle = 'rgba(150,90,70,0.16)';
      g.lineWidth = 1;
      for (let i = 0; i < 260; i++) {
        const x = rr(i + 31) * N,
          y = rr(i + 32) * N,
          a = rr(i + 33) * Math.PI;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(a) * 60, y + Math.sin(a) * 60);
        g.stroke();
      }
      for (const h of hairs) {
        const [x, y] = toCanvas(h.x, h.z, N);
        const gr = g.createRadialGradient(x, y, 0, x, y, 5);
        gr.addColorStop(0, 'rgba(90,50,40,0.55)');
        gr.addColorStop(0.5, 'rgba(140,85,65,0.25)');
        gr.addColorStop(1, 'rgba(120,70,55,0)');
        g.fillStyle = gr;
        g.fillRect(x - 5, y - 5, 10, 10);
      }
    });
    // height → normal map
    const H = 512;
    const hc = document.createElement('canvas');
    hc.width = H;
    hc.height = H;
    const hg = hc.getContext('2d')!;
    hg.fillStyle = '#808080';
    hg.fillRect(0, 0, H, H);
    for (let i = 0; i < 2500; i++) {
      const x = rr(i + 51) * H,
        y = rr(i + 52) * H,
        r = 2 + rr(i + 53) * 9;
      hg.fillStyle = rr(i + 54) > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
      hg.beginPath();
      hg.arc(x, y, r, 0, Math.PI * 2);
      hg.fill();
    }
    hg.strokeStyle = 'rgba(0,0,0,0.25)';
    hg.lineWidth = 1.2;
    for (let i = 0; i < 160; i++) {
      const x = rr(i + 61) * H,
        y = rr(i + 62) * H,
        a = rr(i + 63) * Math.PI;
      hg.beginPath();
      hg.moveTo(x, y);
      hg.lineTo(x + Math.cos(a) * 40, y + Math.sin(a) * 40);
      hg.stroke();
    }
    for (const h of hairs) {
      const [x, y] = toCanvas(h.x, h.z, H);
      hg.fillStyle = 'rgba(0,0,0,0.6)';
      hg.beginPath();
      hg.arc(x, y, 2.6, 0, Math.PI * 2);
      hg.fill();
    }
    const src = hg.getImageData(0, 0, H, H).data;
    const nc = document.createElement('canvas');
    nc.width = H;
    nc.height = H;
    const ng = nc.getContext('2d')!;
    const out = ng.createImageData(H, H);
    const ht = (x: number, y: number) => src[(((y + H) % H) * H + ((x + H) % H)) * 4] / 255;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < H; x++) {
        const dx = (ht(x + 1, y) - ht(x - 1, y)) * 3,
          dy = (ht(x, y + 1) - ht(x, y - 1)) * 3;
        const l = Math.hypot(dx, dy, 1);
        const o = (y * H + x) * 4;
        out.data[o] = ((-dx / l) * 0.5 + 0.5) * 255;
        out.data[o + 1] = ((dy / l) * 0.5 + 0.5) * 255;
        out.data[o + 2] = ((1 / l) * 0.5 + 0.5) * 255;
        out.data[o + 3] = 255;
      }
    ng.putImageData(out, 0, 0);
    const normal = new THREE.CanvasTexture(nc);
    // soft red blotches (irritation), fine razor lines (friction)
    const red = cnv(512, 512, (g) => {
      g.save();
      g.translate(256, 256);
      g.scale(1.4, 1);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 200);
      gr.addColorStop(0, 'rgba(214,58,56,0.6)');
      gr.addColorStop(0.55, 'rgba(214,58,56,0.38)');
      gr.addColorStop(1, 'rgba(214,58,56,0)');
      g.fillStyle = gr;
      g.fillRect(-256, -256, 512, 512);
      g.restore();
      // low-frequency variation so it reads as skin flushing, not a disc
      const id = g.getImageData(0, 0, 512, 512);
      for (let y = 0; y < 512; y++)
        for (let x = 0; x < 512; x++) {
          const o = (y * 512 + x) * 4;
          const n = 0.8 + 0.2 * Math.sin(x * 0.021 + Math.sin(y * 0.013) * 2) * Math.sin(y * 0.017 + 1.3);
          id.data[o + 3] *= n;
        }
      g.putImageData(id, 0, 0);
    });
    const lines = cnv(1024, 1024, (g) => {
      for (let i = 0; i < 90; i++) {
        const y = 300 + rr(i + 81) * 420,
          x = 250 + rr(i + 82) * 300,
          w = 80 + rr(i + 83) * 260;
        g.strokeStyle = `rgba(${170 + rr(i) * 50},40,40,${0.35 + rr(i + 84) * 0.4})`;
        g.lineWidth = 0.8 + rr(i + 85) * 1.6;
        g.beginPath();
        g.moveTo(x, y);
        g.bezierCurveTo(x + w * 0.3, y + 2, x + w * 0.7, y - 2, x + w, y + (rr(i + 86) - 0.5) * 6);
        g.stroke();
      }
    });
    return {color, normal, red, lines};
  }, [hairs]);

/* hairs: natural curved, tapered strands (4 curl variants); stubble = short tapered strand */
const strandGeo = (pts: [number, number, number][], r0: number, r1: number, seg = 24) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const g = new THREE.TubeGeometry(curve, seg, 1, 7, false);
  // taper: scale each ring's radius from r0 at the root to r1 at the tip
  const pos = g.attributes.position;
  const ring = 8;
  for (let i = 0; i <= seg; i++) {
    const c = curve.getPointAt(i / seg);
    const r = r0 + (r1 - r0) * Math.pow(i / seg, 1.3);
    for (let j = 0; j < ring; j++) {
      const k = i * ring + j;
      if (k >= pos.count) break;
      pos.setXYZ(k, c.x + (pos.getX(k) - c.x) * r, c.y + (pos.getY(k) - c.y) * r, c.z + (pos.getZ(k) - c.z) * r);
    }
  }
  g.computeVertexNormals();
  return g;
};
const CURLS: THREE.BufferGeometry[] = [
  strandGeo([[0, 0, 0], [0.03, 0.3, 0], [0.13, 0.6, 0.03], [0.3, 0.85, 0.06], [0.48, 1.0, 0.1]], 0.02, 0.003),
  strandGeo([[0, 0, 0], [-0.02, 0.32, 0.02], [0.06, 0.62, 0.0], [0.2, 0.86, -0.06], [0.22, 1.02, -0.18]], 0.02, 0.003),
  strandGeo([[0, 0, 0], [0.05, 0.28, 0.03], [0.2, 0.52, 0.1], [0.38, 0.7, 0.2], [0.52, 0.8, 0.36]], 0.021, 0.003),
  strandGeo([[0, 0, 0], [0.01, 0.35, -0.01], [-0.05, 0.66, 0.04], [0.04, 0.9, 0.12], [0.18, 1.0, 0.14]], 0.019, 0.003),
];
const STUB = strandGeo([[0, 0, 0], [0.01, 0.4, 0], [0.04, 0.75, 0.01], [0.08, 1.0, 0.02]], 0.017, 0.002, 10);
const blade = new THREE.Object3D();
const Hairs: React.FC<{hairs: Hair[]; len: (h: Hair) => number; bend?: number; color?: string; sharp?: boolean; droop?: (h: Hair) => number}> = ({hairs, len, bend = 1, color = '#1A120E', sharp, droop}) => {
  const groups = React.useMemo(() => (sharp ? [hairs] : [0, 1, 2, 3].map((v) => hairs.filter((_, i) => i % 4 === v))), [hairs, sharp]);
  const refs = React.useRef<(THREE.InstancedMesh | null)[]>([]);
  React.useLayoutEffect(() => {
    groups.forEach((hs, gi) => {
      const m = refs.current[gi];
      if (!m) return;
      hs.forEach((h, i) => {
        const L = len(h);
        const d = droop ? droop(h) : 0;
        blade.position.set(h.x, -0.03, h.z);
        const lean = Math.min(1, L / 0.6) * bend * 0.6;
        blade.rotation.set(h.rx * lean + d * 0.5, h.k * Math.PI * 2, h.rz * lean + d * 1.45);
        if (L <= 0.001) blade.scale.set(0, 0, 0);
        else if (sharp) blade.scale.set(h.r / 0.017, L + 0.03, h.r / 0.017);
        else {
          const u = L * (1 - 0.4 * d);
          blade.scale.set(u, u, u);
        }
        blade.updateMatrix();
        m.setMatrixAt(i, blade.matrix);
      });
      m.instanceMatrix.needsUpdate = true;
    });
  });
  return (
    <>
      {groups.map((hs, gi) => (
        <instancedMesh key={gi} ref={(r) => (refs.current[gi] = r)} args={[sharp ? STUB : CURLS[gi], undefined, hs.length]} frustumCulled={false}>
          <meshPhysicalMaterial color={color} roughness={0.36} clearcoat={0.45} clearcoatRoughness={0.4} sheen={0.6} sheenColor="#6A5A50" />
        </instancedMesh>
      ))}
    </>
  );
};

/* razor: chrome-and-navy head + blades + lube strip, handle rising back */
export const Razor: React.FC<{p: [number, number, number]; rot?: [number, number, number]; env: THREE.Texture}> = ({p, rot = [0, 0, 0], env}) => {
  const head = useMemo(() => new RoundedBoxGeometry(0.5, 0.16, 1.8, 3, 0.06), []);
  return (
    <group position={p} rotation={rot}>
      <mesh geometry={head} position={[0, 0.1, 0]}>
        <meshPhysicalMaterial color="#2B3550" roughness={0.35} clearcoat={0.8} envMap={env} envMapIntensity={0.4} />
      </mesh>
      {[-0.1, 0, 0.1].map((x, i) => (
        <mesh key={i} position={[x, 0.015, 0]}>
          <boxGeometry args={[0.035, 0.02, 1.62]} />
          <meshPhysicalMaterial color="#D9DEE6" metalness={1} roughness={0.18} envMap={env} envMapIntensity={0.9} />
        </mesh>
      ))}
      <mesh position={[0.2, 0.03, 0]}>
        <boxGeometry args={[0.07, 0.04, 1.6]} />
        <meshPhysicalMaterial color="#9FE0D9" roughness={0.3} clearcoat={0.6} envMap={env} envMapIntensity={0.3} />
      </mesh>
      <mesh position={[-0.55, 0.6, 0]} rotation={[0, 0, 0.9]}>
        <cylinderGeometry args={[0.09, 0.11, 1.5, 20]} />
        <meshPhysicalMaterial color="#2B3550" roughness={0.3} clearcoat={0.9} envMap={env} envMapIntensity={0.4} />
      </mesh>
      <mesh position={[-1.25, 1.12, 0]} rotation={[0, 0, 0.9]}>
        <cylinderGeometry args={[0.12, 0.09, 0.9, 20]} />
        <meshPhysicalMaterial color="#D9DEE6" metalness={0.9} roughness={0.25} envMap={env} envMapIntensity={0.8} />
      </mesh>
    </group>
  );
};

/* blue spatula: extruded curved paddle with three grooves */
const spatulaGeo = (() => {
  const s = new THREE.Shape();
  s.moveTo(-0.45, 0);
  s.quadraticCurveTo(-0.5, 0.5, -0.22, 0.9);
  s.lineTo(-0.16, 2.6);
  s.quadraticCurveTo(0, 2.8, 0.16, 2.6);
  s.lineTo(0.22, 0.9);
  s.quadraticCurveTo(0.5, 0.5, 0.45, 0);
  s.quadraticCurveTo(0, -0.06, -0.45, 0);
  const g = new THREE.ExtrudeGeometry(s, {depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 16});
  g.translate(0, 0, -0.025);
  return g;
})();
export const Spatula: React.FC<{p: [number, number, number]; rot?: [number, number, number]; env: THREE.Texture; s?: number}> = ({p, rot = [0, 0, 0], env, s = 1}) => (
  <group position={p} rotation={rot} scale={s}>
    <mesh geometry={spatulaGeo}>
      <meshPhysicalMaterial color="#8FB6E6" roughness={0.32} clearcoat={0.6} clearcoatRoughness={0.3} envMap={env} envMapIntensity={0.35} />
    </mesh>
    {[1.45, 1.6, 1.75].map((y, i) => (
      <mesh key={i} position={[0, y, 0.05]}>
        <boxGeometry args={[0.2, 0.025, 0.02]} />
        <meshPhysicalMaterial color="#9BB8DA" roughness={0.4} />
      </mesh>
    ))}
  </group>
);

/* cream slab (glossy white) covering x0..x1 on the skin */
const creamGeo = (() => {
  const g = new THREE.PlaneGeometry(1, 1, 200, 90);
  g.rotateX(-Math.PI / 2);
  g.translate(0.5, 0, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i),
      w = p.getZ(i) + 0.5;
    const edge = Math.min(ss(0, 0.06, u), ss(1, 0.94, u)) * Math.min(ss(0, 0.08, w), ss(1, 0.92, w));
    const n = Math.sin(u * 22 + Math.sin(w * 7) * 2.2) * 0.5 + Math.sin(u * 9 - w * 13) * 0.3 + Math.sin(u * 57 + w * 31) * 0.08;
    p.setY(i, edge * (0.22 + n * 0.12));
  }
  g.computeVertexNormals();
  return g;
})();
const Cream: React.FC<{x0: number; x1: number; z0?: number; z1?: number; env: THREE.Texture}> = ({x0, x1, z0 = -3.2, z1 = 3.2, env}) =>
  x1 - x0 > 0.02 ? (
    <mesh geometry={creamGeo} position={[x0, 0, (z0 + z1) / 2]} scale={[x1 - x0, 1, z1 - z0]}>
      <meshPhysicalMaterial color="#B3BCC7" roughness={0.12} clearcoat={1} clearcoatRoughness={0.04} envMap={env} envMapIntensity={0.5} />
    </mesh>
  ) : null;

/* Centella leaf (rounded kidney with scalloped edge) & chamomile-type flower (bisabolol) */
const leafGeo = (() => {
  const s = new THREE.Shape();
  const N = 48;
  for (let i = 0; i <= N; i++) {
    const a = 0.35 + (i / N) * (Math.PI * 2 - 0.7);
    const r = 0.5 + 0.03 * Math.sin(a * 9);
    const x = Math.cos(a) * r,
      y = Math.sin(a) * r;
    if (i === 0) s.moveTo(0, 0);
    s.lineTo(x, y);
  }
  s.lineTo(0, 0);
  const g = new THREE.ExtrudeGeometry(s, {depth: 0.02, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1});
  g.rotateX(-Math.PI / 2);
  return g;
})();
const Leaf: React.FC<{p: [number, number, number]; r: number; s: number}> = ({p, r, s}) => (
  <group position={p} rotation={[0.5, r, 0.3]} scale={s}>
    <mesh geometry={leafGeo}>
      <meshPhysicalMaterial color="#4F9A3C" roughness={0.45} clearcoat={0.4} sheen={0.5} sheenColor="#B8F08A" />
    </mesh>
    <mesh position={[0.25, 0.03, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.012, 0.012, 0.5, 6]} />
      <meshStandardMaterial color="#8CC86E" />
    </mesh>
  </group>
);
const Flower: React.FC<{p: [number, number, number]; r: number; s: number}> = ({p, r, s}) => (
  <group position={p} rotation={[0.9, r, 0.2]} scale={s}>
    {Array.from({length: 14}, (_, i) => (
      <mesh key={i} rotation={[0, (i / 14) * Math.PI * 2, 0]} position={[Math.cos((i / 14) * Math.PI * 2) * 0.22, 0, -Math.sin((i / 14) * Math.PI * 2) * 0.22]} scale={[0.2, 0.025, 0.065]}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshPhysicalMaterial color="#FFFFFF" roughness={0.5} sheen={0.5} sheenColor="#FFF6D8" />
      </mesh>
    ))}
    <mesh scale={[0.13, 0.08, 0.13]}>
      <sphereGeometry args={[1, 16, 12]} />
      <meshPhysicalMaterial color="#F2B92C" roughness={0.6} />
    </mesh>
  </group>
);

export type SkinProps = {
  t: number;
  cut?: number; // razor x: hairs left of it are cut
  regrow?: number; // 0 stubble flush → 1 coarse regrowth
  razor?: [number, number, number] | null;
  razorRot?: [number, number, number];
  redness?: number;
  heat?: number;
  lines?: number; // friction lines
  cream?: [number, number] | null; // cream covers x0..x1
  spat?: [number, number, number] | null; // spatula position (hairs + cream left of x removed)
  spatRot?: [number, number, number];
  cleared?: number; // hairs left of this x are gone
  rinse?: number; // 0..1 falling water
  wet?: number; // droplets + gloss
  leaves?: number;
  spheres?: number;
  shield?: number;
  soften?: number; // hairs under the cream relax and lean
  party?: number; // warm party bokeh behind (dims as the event ends)
};
export const SkinMacro: React.FC<SkinProps> = ({t, cut = -99, regrow = 0, razor = null, razorRot, redness = 0, heat = 0, lines = 0, cream = null, spat = null, spatRot, cleared = -99, rinse = 0, wet = 0, leaves = 0, spheres = 0, shield = 0, soften = 0, party = 0}) => {
  const droop = (h: Hair) => (cream && h.x >= cream[0] && h.x <= cream[1] ? soften * (0.6 + 0.4 * h.k) : 0);
  const env = useEnv();
  const tex = useSkinTex(HAIRS);
  const soft = useMemo(softTex, []);
  const len = (h: Hair) => {
    if (h.x < cleared) return 0;
    if (h.x < cut) return 0.015 + regrow * (0.22 + h.k * 0.16);
    if (cream && h.x >= cream[0] && h.x <= cream[1]) return h.L * 0.55;
    return h.L;
  };
  const dropGeo = useMemo(() => new THREE.SphereGeometry(1, 14, 10), []);
  const drops = useMemo(() => Array.from({length: 140}, (_, i) => ({x: (rr(i + 201) - 0.5) * 9, z: (rr(i + 202) - 0.5) * 6, r: 0.015 + rr(i + 203) * 0.04})), []);
  const dref = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => {
    const m = dref.current;
    if (!m) return;
    drops.forEach((d, i) => {
      const on = wet > rr(i + 204) ? 1 : 0;
      blade.position.set(d.x, 0.005, d.z);
      blade.rotation.set(0, 0, 0);
      blade.scale.set(d.r * on, d.r * 0.55 * on, d.r * on);
      blade.updateMatrix();
      m.setMatrixAt(i, blade.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <group position={[SKIN.x, SKIN.y, SKIN.z]}>
      <Bath t={t} party={party} />
      <hemisphereLight args={['#FFEFE6', '#3A1E18', 0.55]} />
      <directionalLight position={[-4, 6, 3]} color="#FFF1E6" intensity={2.1} />
      <directionalLight position={[5, 2.5, -5]} color="#BFD6FF" intensity={1.6} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[PLANE, PLANE, 1, 1]} />
        <meshPhysicalMaterial map={tex.color} normalMap={tex.normal} normalScale={new THREE.Vector2(0.9, 0.9)} roughness={0.55 - wet * 0.3} clearcoat={0.15 + wet * 0.7} clearcoatRoughness={0.35 - wet * 0.25} sheen={0.5} sheenColor="#FFC8B0" envMap={env} envMapIntensity={0.15 + wet * 0.2} />
      </mesh>
      {redness > 0 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
          <planeGeometry args={[PLANE, PLANE]} />
          <meshBasicMaterial map={tex.red} transparent opacity={Math.min(1, redness)} depthWrite={false} />
        </mesh>
      )}
      {lines > 0 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
          <planeGeometry args={[PLANE, PLANE]} />
          <meshBasicMaterial map={tex.lines} transparent opacity={Math.min(1, lines)} depthWrite={false} />
        </mesh>
      )}
      <Hairs hairs={HAIRS} len={len} droop={droop} />
      {razor && <Razor p={razor} rot={razorRot} env={env} />}
      {cream && <Cream x0={Math.max(cream[0], spat ? spat[0] : -99)} x1={cream[1]} env={env} />}
      {spat && (
        <group position={spat} rotation={spatRot ?? [0, 0, 0.85]}>
          <Spatula p={[0, 0, 0]} rot={[0, Math.PI / 2 - 0.7, 0]} env={env} />
        </group>
      )}
      <instancedMesh ref={dref} args={[dropGeo, undefined, drops.length]} frustumCulled={false}>
        <meshPhysicalMaterial color="#E8F4FF" transparent opacity={0.28} roughness={0.03} clearcoat={1} envMap={env} envMapIntensity={0.9} />
      </instancedMesh>
      {heat > 0 &&
        Array.from({length: 46}, (_, i) => {
          const u = (t * 0.35 + rr(i + 301)) % 1;
          return (
            <sprite key={`h${i}`} position={[HAIRS[(i * 7) % HAIRS.length].x * 0.7, 0.05 + u * 1.6, HAIRS[(i * 7) % HAIRS.length].z * 0.7]} scale={0.05 + rr(i + 304) * 0.08}>
              <spriteMaterial map={soft} color={i % 3 ? '#FF6A4A' : '#FFB070'} transparent opacity={heat * 0.85 * Math.sin(u * Math.PI)} depthWrite={false} toneMapped={false} />
            </sprite>
          );
        })}
      {rinse > 0 &&
        Array.from({length: 60}, (_, i) => {
          const u = (t * 1.6 + rr(i + 401)) % 1;
          return (
            <mesh key={`w${i}`} position={[(rr(i + 402) - 0.5) * 5, 2.6 - u * 2.7, (rr(i + 403) - 0.5) * 3.5]} scale={[0.035, 0.09, 0.035]}>
              <sphereGeometry args={[1, 10, 8]} />
              <meshPhysicalMaterial color="#EAF6FF" transparent opacity={rinse * 0.55} roughness={0.05} clearcoat={1} envMap={env} envMapIntensity={0.8} />
            </mesh>
          );
        })}
      {leaves > 0 &&
        Array.from({length: 10}, (_, i) => {
          const k = ss(rr(i + 501) * 0.4, rr(i + 501) * 0.4 + 0.6, leaves);
          const p: [number, number, number] = [(rr(i + 502) - 0.5) * 3.4, 2.2 - k * 1.3 + Math.sin(t * 0.9 + i) * 0.08, (rr(i + 503) - 0.5) * 1.8];
          return i % 2 ? <Leaf key={`l${i}`} p={p} r={t * 0.3 + i} s={0.8 * Math.min(1, k * 3)} /> : <Flower key={`l${i}`} p={p} r={t * 0.4 + i} s={1.25 * Math.min(1, k * 3)} />;
        })}
      {spheres > 0 &&
        Array.from({length: 26}, (_, i) => {
          const k = ss(rr(i + 601) * 0.5, rr(i + 601) * 0.5 + 0.5, spheres);
          const r = 0.1 + rr(i + 602) * 0.18;
          const y = 2.4 - k * (2.4 - 0.12 - r * 0.6) + Math.sin(t * 1.3 + i) * 0.02;
          return (
            <mesh key={`s${i}`} position={[(rr(i + 603) - 0.5) * 3.6, y, (rr(i + 604) - 0.5) * 2.2]} scale={r * Math.min(1, k * 4)}>
              <sphereGeometry args={[1, 24, 16]} />
              <meshPhysicalMaterial color={['#8FD0FF', '#8FF0CF', '#C9B5FF'][i % 3]} transparent opacity={0.42} roughness={0.04} clearcoat={1} iridescence={0.8} iridescenceIOR={1.3} envMap={env} envMapIntensity={0.5} />
            </mesh>
          );
        })}
      {shield > 0 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.22, 0]}>
          <planeGeometry args={[7, 5]} />
          <meshPhysicalMaterial map={soft} color="#9FDDFF" transparent opacity={shield * 0.3} roughness={0.05} clearcoat={1} envMap={env} envMapIntensity={0.6} depthWrite={false} />
        </mesh>
      )}
      {(spheres > 0 || shield > 0) &&
        Array.from({length: 50}, (_, i) => (
          <sprite key={`p${i}`} position={[(rr(i + 701) - 0.5) * 4, 2.2 - ((t * 0.35 + rr(i + 702)) % 1) * 2.0, (rr(i + 703) - 0.5) * 2.4]} scale={0.05 + rr(i) * 0.06}>
            <spriteMaterial map={soft} color="#FFFFFF" transparent opacity={0.7 * Math.max(spheres, shield)} depthWrite={false} toneMapped={false} />
          </sprite>
        ))}
    </group>
  );
};

/* ================= CROSS-SECTION ================= */
const SW = 7,
  SD = 2.2,
  EPI = 0.28,
  DERM = 2.1,
  FAT = 1.2;
const FOL = [-2.6, -1.3, 0, 1.3, 2.6];
const useSectTex = () =>
  useMemo(
    () =>
      cnv(1400, 720, (g) => {
        const Wp = 1400,
          Hp = 720,
          sy = Hp / (EPI + DERM + FAT);
        const e = EPI * sy,
          d = DERM * sy;
        // dermis
        let gr = g.createLinearGradient(0, e, 0, e + d);
        gr.addColorStop(0, '#F2A9A2');
        gr.addColorStop(1, '#E58F8C');
        g.fillStyle = gr;
        g.fillRect(0, e, Wp, d);
        g.strokeStyle = 'rgba(255,225,220,0.35)';
        g.lineWidth = 2;
        for (let i = 0; i < 160; i++) {
          const x = rr(i + 801) * Wp,
            y = e + 10 + rr(i + 802) * (d - 20);
          g.beginPath();
          g.moveTo(x, y);
          g.bezierCurveTo(x + 30, y - 10, x + 60, y + 10, x + 100, y + (rr(i) - 0.5) * 12);
          g.stroke();
        }
        // vessels
        g.strokeStyle = 'rgba(190,40,50,0.7)';
        g.lineWidth = 6;
        g.beginPath();
        g.moveTo(0, e + d * 0.72);
        for (let x = 0; x <= Wp; x += 70) g.lineTo(x, e + d * 0.72 + Math.sin(x * 0.01) * 18);
        g.stroke();
        // fat
        g.fillStyle = '#F6D46E';
        g.fillRect(0, e + d, Wp, Hp - e - d);
        for (let i = 0; i < 90; i++) {
          const x = (i % 18) * 80 + ((Math.floor(i / 18) % 2) * 40),
            y = e + d + 26 + Math.floor(i / 18) * 52;
          const rg = g.createRadialGradient(x - 10, y - 10, 4, x, y, 40);
          rg.addColorStop(0, '#FFF3B8');
          rg.addColorStop(1, '#E9B94A');
          g.fillStyle = rg;
          g.beginPath();
          g.ellipse(x, y, 38, 24, 0, 0, Math.PI * 2);
          g.fill();
          g.strokeStyle = 'rgba(180,120,40,0.6)';
          g.lineWidth = 2;
          g.stroke();
        }
        // epidermis on top with cell bricks
        gr = g.createLinearGradient(0, 0, 0, e);
        gr.addColorStop(0, '#C98A6E');
        gr.addColorStop(1, '#E7B49B');
        g.fillStyle = gr;
        g.fillRect(0, 0, Wp, e);
        g.strokeStyle = 'rgba(150,90,70,0.35)';
        g.lineWidth = 1.5;
        for (let y = 6; y < e; y += 12) for (let x = (y / 12) % 2 ? 0 : 14; x < Wp; x += 28) g.strokeRect(x, y, 28, 12);
      }),
    [],
  );
export const Section: React.FC<{t: number; stub?: number; regrow?: number; redness?: number; heat?: number; lines?: number}> = ({t, stub = 0, regrow = 0, redness = 0, heat = 0, lines = 0}) => {
  const env = useEnv();
  const ftex = useSectTex();
  const top = useSkinTex(HAIRS);
  const soft = useMemo(softTex, []);
  const H = EPI + DERM + FAT;
  const fz = SD / 2;
  const above = (i: number) => (stub ? 0.03 + regrow * (0.3 + rr(i + 901) * 0.15) : 0.9 + rr(i + 901) * 0.3);
  return (
    <group position={[SECT.x, SECT.y, SECT.z]}>
      <Bath t={t} dim={0.35} />
      <hemisphereLight args={['#FFF3EC', '#2A1C1A', 0.6]} />
      <directionalLight position={[-3, 6, 6]} color="#FFF1E6" intensity={2.2} />
      <directionalLight position={[4, 3, -4]} color="#BFD6FF" intensity={1.2} />
      {/* block: front face textured, other faces skin-ish */}
      <mesh position={[0, -H / 2, 0]}>
        <boxGeometry args={[SW, H, SD]} />
        {[0, 1, 2, 3, 4, 5].map((i) =>
          i === 4 ? (
            <meshPhysicalMaterial key={i} attach={`material-${i}`} map={ftex} roughness={0.45} clearcoat={0.35} sheen={0.3} sheenColor="#FFD0C8" />
          ) : i === 2 ? (
            <meshPhysicalMaterial key={i} attach={`material-${i}`} map={top.color} normalMap={top.normal} roughness={0.5} clearcoat={0.2} sheen={0.5} sheenColor="#FFC8B0" envMap={env} envMapIntensity={0.15} />
          ) : (
            <meshStandardMaterial key={i} attach={`material-${i}`} color="#D99A86" roughness={0.6} />
          ),
        )}
      </mesh>
      {redness > 0 && (
        <>
          <mesh position={[0, -EPI / 2, fz + 0.004]}>
            <planeGeometry args={[SW, EPI + 0.15]} />
            <meshBasicMaterial map={soft} color="#E0403A" transparent opacity={redness * 0.55} depthWrite={false} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
            <planeGeometry args={[SW, SD]} />
            <meshBasicMaterial map={top.red} transparent opacity={redness} depthWrite={false} />
          </mesh>
        </>
      )}
      {lines > 0 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
          <planeGeometry args={[SW * 2, SD * 2]} />
          <meshBasicMaterial map={top.lines} transparent opacity={lines} depthWrite={false} />
        </mesh>
      )}
      {/* follicles on the cut face: sheath, root, bulb, shaft up and out */}
      {FOL.map((x, i) => {
        const deep = EPI + 1.45 + rr(i + 950) * 0.2;
        const up = above(i);
        const tilt = (rr(i + 951) - 0.5) * 0.18;
        return (
          <group key={i} position={[x, 0, fz + 0.005]} rotation={[0, 0, tilt]} scale={[1, 1, 0.18]}>
            <mesh position={[0, -deep / 2, 0]}>
              <cylinderGeometry args={[0.13, 0.17, deep, 20, 1, true, -Math.PI / 2, Math.PI]} />
              <meshPhysicalMaterial color="#F7C9B8" roughness={0.5} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, -deep / 2, 0.01]}>
              <cylinderGeometry args={[0.045, 0.05, deep, 12, 1, true, -Math.PI / 2, Math.PI]} />
              <meshPhysicalMaterial color="#1C130F" roughness={0.35} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, -deep, 0.01]} scale={[0.16, 0.2, 0.08]}>
              <sphereGeometry args={[1, 20, 14]} />
              <meshPhysicalMaterial color="#2A1A14" roughness={0.4} clearcoat={0.4} />
            </mesh>
            <mesh position={[0, -deep - 0.04, 0.07]} scale={[0.07, 0.09, 0.03]}>
              <sphereGeometry args={[1, 16, 10]} />
              <meshPhysicalMaterial color="#C8414A" roughness={0.4} />
            </mesh>
            <mesh position={[0, up / 2 - 0.01, -0.06]}>
              <cylinderGeometry args={[stub ? 0.0 : 0.03, 0.055, up, 12]} />
              <meshPhysicalMaterial color="#1A120E" roughness={0.32} clearcoat={0.5} />
            </mesh>
          </group>
        );
      })}
      {/* hairs on the top surface behind the cut face */}
      <group position={[0, 0, 0]}>
        <Hairs hairs={HAIRS.filter((h) => Math.abs(h.x) < SW / 2 - 0.1 && Math.abs(h.z) < SD / 2 - 0.1)} len={(h) => (stub ? 0.015 + regrow * (0.2 + h.k * 0.15) : h.L)} sharp={!!stub} />
      </group>
      {heat > 0 &&
        Array.from({length: 40}, (_, i) => {
          const u = (t * 0.35 + rr(i + 961)) % 1;
          return (
            <sprite key={`h${i}`} position={[FOL[i % 5] + (rr(i + 962) - 0.5) * 0.5 + Math.sin(t * 2 + i) * 0.05, 0.05 + u * 0.9, (rr(i + 963) - 0.5) * 2]} scale={0.03 + rr(i + 964) * 0.04}>
              <spriteMaterial map={soft} color={i % 3 ? '#FF6A4A' : '#FFB070'} transparent opacity={heat * 0.85 * Math.sin(u * Math.PI)} depthWrite={false} toneMapped={false} />
            </sprite>
          );
        })}
    </group>
  );
};

/* ================= WAX STRIP ================= */
export const WaxSet: React.FC<{t: number; pull: number}> = ({t, pull}) => {
  const env = useEnv();
  const tex = useSkinTex(HAIRS);
  const strip = useMemo(() => new RoundedBoxGeometry(3.4, 0.05, 1.5, 2, 0.02), []);
  const stuck = useMemo(() => makeHairs(60, 3.2, 1.3, 7), []);
  return (
    <group position={[WAX.x, WAX.y, WAX.z]}>
      <Bath t={t} dim={0.45} />
      <hemisphereLight args={['#E8EEFF', '#1A1414', 0.35]} />
      <directionalLight position={[-2, 5, 4]} color="#FFE9DA" intensity={1.6} />
      <directionalLight position={[3, 2, -5]} color="#9CC4FF" intensity={3.2} />
      <pointLight position={[0, 3, 2]} color="#FFF4EA" intensity={8} distance={9} decay={1.3} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[PLANE, PLANE]} />
        <meshPhysicalMaterial map={tex.color} normalMap={tex.normal} roughness={0.55} sheen={0.5} sheenColor="#FFC8B0" envMap={env} envMapIntensity={0.15} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
        <planeGeometry args={[PLANE, PLANE]} />
        <meshBasicMaterial map={tex.red} transparent opacity={pull > 0.2 ? 0.5 : 0} depthWrite={false} />
      </mesh>
      <Hairs hairs={HAIRS} len={(h) => (Math.abs(h.x) < 1.75 && Math.abs(h.z) < 0.8 ? (pull > 0.2 ? 0 : 0.03) : h.L * 0.32)} />
      {/* strip pivots on its left edge and tears up */}
      <group position={[-1.7, 0.03 + pull * 0.3, 0]} rotation={[0, 0, pull * 0.75]}>
        <group position={[1.7, 0, 0]}>
          <mesh geometry={strip}>
            <meshPhysicalMaterial color="#F4E7D2" roughness={0.6} sheen={0.4} sheenColor="#FFFFFF" />
          </mesh>
          <mesh position={[0, -0.03, 0]} scale={[0.97, 0.4, 0.95]} geometry={strip}>
            <meshPhysicalMaterial color="#D98A3A" transparent opacity={0.85} roughness={0.15} clearcoat={1} envMap={env} envMapIntensity={0.4} />
          </mesh>
          {pull > 0.15 && (
            <group rotation={[Math.PI, 0, 0]} position={[0, -0.04, 0]}>
              <Hairs hairs={stuck} len={(h) => h.L * 0.45} bend={1.4} />
            </group>
          )}
        </group>
      </group>
    </group>
  );
};

/* ================= WALL CLOCK ================= */
export const ClockSet: React.FC<{t: number; speed: number; dim?: number}> = ({t, speed, dim = 0}) => {
  const env = useEnv();
  const face = useMemo(
    () =>
      cnv(512, 512, (g) => {
        g.fillStyle = '#F5F3EE';
        g.fillRect(0, 0, 512, 512);
        g.fillStyle = '#1E2228';
        for (let i = 0; i < 60; i++) {
          const a = (i / 60) * Math.PI * 2;
          const big = i % 5 === 0;
          g.save();
          g.translate(256, 256);
          g.rotate(a);
          g.fillRect(-(big ? 5 : 2), -236, big ? 10 : 4, big ? 34 : 14);
          g.restore();
        }
        g.font = '600 52px Inter, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        for (let h = 1; h <= 12; h++) {
          const a = (h / 12) * Math.PI * 2;
          g.fillText(String(h), 256 + Math.sin(a) * 160, 256 - Math.cos(a) * 160);
        }
      }),
    [],
  );
  const mA = t * speed;
  const hA = mA / 12;
  return (
    <group position={[CLOCK.x, CLOCK.y, CLOCK.z]}>
      <Backdrop top="#1A1C24" bot="#060608" />
      <hemisphereLight args={['#FFF2E6', '#141414', 0.45]} />
      <directionalLight position={[-3, 4, 5]} color="#FFF1E0" intensity={2} />
      <directionalLight position={[3, 2, -4]} color="#FFB36B" intensity={2.4} />
      <group rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[1.62, 1.62, 0.26, 64]} />
          <meshPhysicalMaterial color="#20242C" metalness={0.6} roughness={0.3} envMap={env} envMapIntensity={0.6} />
        </mesh>
        <mesh position={[0, 0.135, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.48, 64]} />
          <meshStandardMaterial map={face} roughness={0.6} />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.16]} rotation={[0, 0, -hA]}>
        <boxGeometry args={[0.07, 0.9, 0.02]} />
        <meshStandardMaterial color="#1E2228" />
      </mesh>
      <group position={[0, 0, 0.18]} rotation={[0, 0, -mA]}>
        <mesh position={[0, 0.55, 0]}>
          <boxGeometry args={[0.05, 1.2, 0.02]} />
          <meshStandardMaterial color="#1E2228" />
        </mesh>
      </group>
      <group position={[0, 0, 0.2]} rotation={[0, 0, -mA * 6]}>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[0.02, 1.25, 0.02]} />
          <meshStandardMaterial color="#D8423A" />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.22]}>
        <cylinderGeometry args={[0.06, 0.06, 0.04, 16]} />
        <meshStandardMaterial color="#D8423A" />
      </mesh>
      {/* party lights behind, going out as the event ends */}
      <group position={[0, 0.5, -2]}>
        <Bokeh t={t} n={30} spread={[12, 9, 4]} c={['#FFB36B', '#FF7FA8', '#FFE08A', '#8FC9FF']} o={0.55 * (1 - dim)} />
      </group>
    </group>
  );
};

/* ================= ICY PRODUCT TABLE ================= */
const TubeMesh: React.FC<{tex: THREE.Texture; aspect: number; H: number; env: THREE.Texture}> = ({tex, aspect, H, env}) => {
  const theta = 1.6;
  const R = (H * aspect) / theta;
  return (
    <>
      <mesh rotation={[0, Math.PI, 0]}>
        <cylinderGeometry args={[R, R, H, 48, 1, true, -theta / 2 + Math.PI, theta]} />
        <meshPhysicalMaterial map={tex} roughness={0.3} clearcoat={0.7} envMap={env} envMapIntensity={0.3} alphaTest={0.4} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.02, -R * 0.3]} scale={[1, 0.97, 0.6]}>
        <cylinderGeometry args={[R * 0.95, R * 0.95, H * 0.86, 40, 1, false, Math.PI / 2, Math.PI]} />
        <meshPhysicalMaterial color="#C3D8EE" roughness={0.3} clearcoat={0.6} envMap={env} envMapIntensity={0.3} />
      </mesh>
    </>
  );
};
export const ProdSet: React.FC<{t: number; tube: HTMLImageElement | null; box: HTMLImageElement | null; spin?: number; sweep?: number; mist?: number; rise?: number; float?: number}> = ({t, tube, box, spin = 0, sweep = -1, mist = 1, rise = 1, float = 0}) => {
  const fl = (ph: number) => float * (0.08 + 0.08 * Math.sin(t * 1.6 + ph));
  const env = useEnv();
  const tubeTex = useImgTex(tube);
  const boxTex = useImgTex(box);
  const soft = useMemo(softTex, []);
  const streak = useMemo(
    () =>
      cnv(256, 64, (g) => {
        const gr = g.createLinearGradient(0, 0, 256, 0);
        gr.addColorStop(0, 'rgba(255,255,255,0)');
        gr.addColorStop(0.5, 'rgba(255,255,255,1)');
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr;
        g.fillRect(0, 0, 256, 64);
      }),
    [],
  );
  const cube = useMemo(() => new RoundedBoxGeometry(0.6, 0.6, 0.6, 3, 0.08), []);
  const TH = 3.0;
  const BH = 3.3,
    BW = BH * (437 / 1158),
    BD = 0.9;
  return (
    <group position={[PROD.x, PROD.y, PROD.z]}>
      <Backdrop top="#6FA7DA" bot="#D6EAFA" />
      <hemisphereLight args={['#FFFFFF', '#A9C8E6', 0.55]} />
      <directionalLight position={[-3, 6, 5]} color="#FFFFFF" intensity={1.35} />
      <directionalLight position={[3, 3, -4]} color="#BFE0FF" intensity={1.6} />
      <mesh position={[0, 3, -7]}>
        <planeGeometry args={[30, 16]} />
        <meshBasicMaterial color="#A8CDEE" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 20]} />
        <meshPhysicalMaterial color="#EEF6FD" roughness={0.12} clearcoat={1} envMap={env} envMapIntensity={0.25} />
      </mesh>
      {/* box at back-left */}
      {boxTex && (
        <mesh position={[-1.05, BH / 2 + 0.01 + fl(0), -0.7]} rotation={[0, 0.32, 0]}>
          <boxGeometry args={[BW, BH, BD]} />
          {[0, 1, 2, 3, 4, 5].map((i) =>
            i === 4 ? (
              <meshPhysicalMaterial key={i} attach={`material-${i}`} map={boxTex} roughness={0.45} clearcoat={0.3} envMap={env} envMapIntensity={0.2} />
            ) : (
              <meshPhysicalMaterial key={i} attach={`material-${i}`} color={i === 1 ? '#E3237E' : '#CFE1F4'} roughness={0.5} envMap={env} envMapIntensity={0.2} />
            ),
          )}
        </mesh>
      )}
      {/* tube centre: rises in and spins */}
      {tubeTex && (
        <group position={[0.35, TH / 2 + 0.01 + (1 - rise) * -0.6 + fl(2), 0.35]} rotation={[0, spin, 0]} scale={0.6 + 0.4 * rise}>
          <TubeMesh tex={tubeTex} aspect={360 / 1090} H={TH} env={env} />
        </group>
      )}
      <Spatula p={[1.55, 0.02 + fl(4), 0.5]} rot={[-0.08, -0.5, -0.12]} env={env} s={0.95} />
      {/* ice cubes */}
      {[
        [-1.9, 0.3, 0.9, 0.3],
        [1.0, 0.25, 1.4, 0.9],
        [2.4, 0.3, -0.2, 0.5],
        [-0.4, 0.22, 1.5, 1.3],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} geometry={cube} position={[x, y, z]} rotation={[0.1, r, 0.05]} scale={0.7 + (i % 2) * 0.2}>
          <meshPhysicalMaterial color="#E6F4FF" transparent opacity={0.55} roughness={0.08} clearcoat={1} envMap={env} envMapIntensity={0.6} />
        </mesh>
      ))}
      {/* light sweep across the tube */}
      {sweep > -1 && sweep < 1 && (
        <mesh position={[0.35 + sweep * 1.6, TH / 2, 1.0]} rotation={[0, 0, 0.35]}>
          <planeGeometry args={[0.7, 4.2]} />
          <meshBasicMaterial map={streak} transparent opacity={0.16} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
      {/* cold mist + snow glints */}
      {Array.from({length: 26}, (_, i) => {
        const u = (t * 0.12 + rr(i + 1001)) % 1;
        return (
          <sprite key={`m${i}`} position={[(rr(i + 1002) - 0.5) * 7 + u * 0.8, 0.25 + rr(i + 1003) * 0.6, (rr(i + 1004) - 0.5) * 3 + 0.8]} scale={1.2 + rr(i + 1005) * 1.4}>
            <spriteMaterial map={soft} color="#FFFFFF" transparent opacity={mist * 0.16 * Math.sin(u * Math.PI)} depthWrite={false} />
          </sprite>
        );
      })}
      {Array.from({length: 34}, (_, i) => (
        <sprite key={`g${i}`} position={[(rr(i + 1101) - 0.5) * 7, 0.5 + rr(i + 1102) * 4 - ((t * 0.15) % 1) * 0.3, (rr(i + 1103) - 0.5) * 3]} scale={0.04 + 0.05 * Math.abs(Math.sin(t * 3 + i))}>
          <spriteMaterial map={soft} color="#FFFFFF" transparent opacity={0.45} depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
};
