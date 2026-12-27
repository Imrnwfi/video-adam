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


/* ---------- surface helpers: procedural noise, normal + roughness maps, fresnel rim ---------- */
const vnoise = (() => {
  const P = Array.from({length: 512}, (_, i) => Math.floor(rr(i + 77) * 256));
  const f = (x: number) => x * x * (3 - 2 * x);
  const h = (i: number, j: number) => P[(P[i & 255] + j) & 255] / 255;
  return (x: number, y: number) => {
    const i = Math.floor(x), j = Math.floor(y), u = f(x - i), v = f(y - j);
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
  };
})();
const fbm = (x: number, y: number) => vnoise(x, y) * 0.5 + vnoise(x * 2.1, y * 2.1) * 0.27 + vnoise(x * 4.3, y * 4.3) * 0.15 + vnoise(x * 8.7, y * 8.7) * 0.08;
// height field → canvas textures (colour / normal / roughness)
const fieldTex = (n: number, rep: number, height: (x: number, y: number) => number, paint: (x: number, y: number, h: number) => [number, number, number], rough: (x: number, y: number, h: number) => number, bump = 2.5) => {
  const H = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) H[y * n + x] = height(x / n, y / n);
  const mk = (fn: (x: number, y: number, d: ImageData['data'], k: number) => void, srgb: boolean) => {
    const c = document.createElement('canvas');
    c.width = c.height = n;
    const g = c.getContext('2d')!;
    const img = g.createImageData(n, n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) fn(x, y, img.data, (y * n + x) * 4);
    g.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rep, rep);
    t.anisotropy = 8;
    return t;
  };
  const at = (x: number, y: number) => H[((y + n) % n) * n + ((x + n) % n)];
  const map = mk((x, y, d, k) => {
    const [r, g, b] = paint(x / n, y / n, at(x, y));
    d[k] = r; d[k + 1] = g; d[k + 2] = b; d[k + 3] = 255;
  }, true);
  const normalMap = mk((x, y, d, k) => {
    const dx = (at(x + 1, y) - at(x - 1, y)) * bump;
    const dy = (at(x, y + 1) - at(x, y - 1)) * bump;
    const l = Math.hypot(dx, dy, 1);
    d[k] = (-dx / l * 0.5 + 0.5) * 255; d[k + 1] = (dy / l * 0.5 + 0.5) * 255; d[k + 2] = (1 / l * 0.5 + 0.5) * 255; d[k + 3] = 255;
  }, false);
  const roughnessMap = mk((x, y, d, k) => {
    const v = Math.max(0, Math.min(1, rough(x / n, y / n, at(x, y)))) * 255;
    d[k] = v; d[k + 1] = v; d[k + 2] = v; d[k + 3] = 255;
  }, false);
  return {map, normalMap, roughnessMap};
};
// fresnel rim: patches a standard/physical material so its edges glow in the key light's colour
export const rim = (color: string, strength = 0.6, power = 3) => {
  const c = new THREE.Color(color);
  const fn = (sh: {uniforms: Record<string, {value: unknown}>; fragmentShader: string}) => {
    sh.uniforms.rimCol = {value: c};
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', `uniform vec3 rimCol;\nvoid main() {`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n  float fr = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), ${power.toFixed(1)});\n  totalEmissiveRadiance += rimCol * fr * ${strength.toFixed(2)};`);
  };
  return fn;
};
const rimKey = (color: string, strength = 0.6) => () => `rim${color}${strength}`;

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
  // cotton weave: fine woven bumps + soft procedural noise, slightly rougher in the folds
  const fab = useMemo(
    () =>
      fieldTex(
        256,
        6,
        (x, y) => 0.5 * Math.sin(x * 256 * Math.PI) * Math.sin(y * 256 * Math.PI) * 0.35 + fbm(x * 12, y * 12) * 0.6,
        (x, y, h) => {
          const v = 246 + h * 8;
          return [v, v, v + 3];
        },
        (x, y, h) => 0.85 + h * 0.12,
        3,
      ),
    [],
  );
  const map = fab.map;
  return (
    <group>
      <mesh geometry={geo} position={[0, BED.top, 0]} receiveShadow>
        <meshPhysicalMaterial map={map} normalMap={fab.normalMap} normalScale={new THREE.Vector2(0.35, 0.35)} roughnessMap={fab.roughnessMap} color="#FFFFFF" roughness={1} sheen={1} sheenColor="#FFFFFF" sheenRoughness={0.6} onBeforeCompile={rim('#C9D6FF', 0.35)} customProgramCacheKey={rimKey('#C9D6FF', 0.35)} />
      </mesh>
      {/* sheet skirt hanging over the sides */}
      <mesh position={[0, BED.top - 0.17, 0]} receiveShadow>
        <boxGeometry args={[BED.w + 0.06, 0.34, BED.l + 0.06]} />
        <meshPhysicalMaterial map={map} normalMap={fab.normalMap} normalScale={new THREE.Vector2(0.3, 0.3)} color="#FBFAF8" roughness={0.95} sheen={1} sheenColor="#FFFFFF" />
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
      <meshPhysicalMaterial color="#FFFFFF" roughness={0.9} sheen={1} sheenColor="#F4F0FF" onBeforeCompile={rim('#D8E0FF', 0.3)} customProgramCacheKey={rimKey('#D8E0FF', 0.3)} />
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


/* ---------- volumetric light shaft from the side window, with dust drifting in it ---------- */
const SHAFT_VS = `varying vec3 vP; varying vec3 vN; varying vec3 vW;
void main(){ vP = position; vN = normalize(normalMatrix * normal); vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vec4 mv = viewMatrix * w; gl_Position = projectionMatrix * mv; }`;
const SHAFT_FS = `uniform vec3 col; uniform float str; uniform float len; varying vec3 vP; varying vec3 vN; varying vec3 vW;
void main(){ float along = clamp((vP.y + len*0.5)/len, 0.0, 1.0);
  float edge = pow(abs(vN.z), 1.5);
  float n = 0.75 + 0.25*sin(vW.x*9.0 + vW.z*13.0) * sin(vW.y*7.0);
  float a = str * smoothstep(0.0, 0.25, along) * edge * n * (0.35 + 0.65*along);
  gl_FragColor = vec4(col * a, a); }`;
const Shaft: React.FC<{color: string; strength: number; t: number}> = ({color, strength, t}) => {
  const from = new THREE.Vector3(-2.25, 1.6, 0.1);
  const to = new THREE.Vector3(0.2, 0.0, -0.05);
  const dir = to.clone().sub(from);
  const len = dir.length();
  const mid = from.clone().add(to).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize());
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {col: {value: new THREE.Color(color)}, str: {value: strength}, len: {value: len}},
        vertexShader: SHAFT_VS,
        fragmentShader: SHAFT_FS,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [color, strength, len],
  );
  return (
    <group>
      <mesh position={mid} quaternion={q} material={mat} renderOrder={5}>
        <cylinderGeometry args={[0.95, 0.6, len, 32, 1, true]} />
      </mesh>
      {Array.from({length: 40}, (_, i) => {
        const k = rr(i + 300);
        const p = from.clone().lerp(to, 0.15 + k * 0.8);
        const o = (rr(i + 301) - 0.5) * 0.9;
        return (
          <mesh key={i} position={[p.x + Math.sin(t * 0.3 + i) * 0.05, p.y + o * 0.6 + Math.sin(t * 0.4 + i * 2) * 0.04, p.z + o]}>
            <sphereGeometry args={[0.006 + rr(i + 302) * 0.006, 6, 6]} />
            <meshBasicMaterial color={color} transparent opacity={0.7} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};


/* ---------- baked ambient occlusion: soft dark decals where surfaces meet ---------- */
const aoTex = (() => {
  let t: THREE.Texture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    g.filter = 'blur(14px)';
    g.fillStyle = '#000';
    g.beginPath();
    g.roundRect(28, 28, 72, 72, 22);
    g.fill();
    t = new THREE.CanvasTexture(c);
    return t;
  };
})();
const AO: React.FC<{p: [number, number, number]; s: [number, number]; o?: number; r?: [number, number, number]}> = ({p, s, o = 0.5, r = [-Math.PI / 2, 0, 0]}) => {
  const map = useMemo(aoTex, []);
  return (
    <mesh position={p} rotation={r} renderOrder={2}>
      <planeGeometry args={s} />
      <meshBasicMaterial map={map} transparent opacity={o} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  );
};

/* ---------- bedroom ---------- */
const Bedroom: React.FC<{set: SSet; t: number; clock?: string}> = ({set, t, clock = '02:00'}) => {
  // oak planks: grain noise (colour), plank grooves + grain (normal), worn vs varnished patches (roughness)
  const wood = useMemo(
    () =>
      fieldTex(
        512,
        2,
        (x, y) => {
          const row = Math.floor(y * 8);
          const gy = (y * 8) % 1;
          const groove = gy < 0.025 || gy > 0.975 ? -1 : 0;
          const cut = (x + row * 0.37) % 1 < 0.006 ? -1 : 0;
          const grain = Math.sin((x * 40 + fbm(x * 3 + row, y * 30) * 6) * Math.PI) * 0.12;
          return groove + cut + grain;
        },
        (x, y, h) => {
          const row = Math.floor(y * 8);
          const tone = [0, 0.08, -0.05, 0.04, -0.08, 0.06, -0.02, 0.1][row];
          const n = fbm(x * 6 + row * 3, y * 40);
          const k = 0.82 + tone + n * 0.22 + h * 0.25;
          return [176 * k, 132 * k, 92 * k];
        },
        (x, y, h) => (h < -0.5 ? 0.95 : 0.35 + fbm(x * 4, y * 4) * 0.4),
        4,
      ),
    [],
  );
  const plaster = useMemo(
    () =>
      fieldTex(
        256,
        3,
        (x, y) => fbm(x * 20, y * 20) * 0.6 + (((x * 8) % 1) < 0.35 ? 0.15 : 0),
        (x, y, h) => {
          const k = 0.95 + h * 0.06;
          return [233 * k, 226 * k, 240 * k];
        },
        () => 0.92,
        1.5,
      ),
    [],
  );
  const wall = plaster.map;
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
  // lamp-shade glow: brightest where the bulb sits, fading to the rims (light scattering through fabric)
  const shadeGlow = useMemo(
    () =>
      cnv(64, 64, (g) => {
        const gr = g.createLinearGradient(0, 0, 0, 64);
        gr.addColorStop(0, '#555');
        gr.addColorStop(0.55, '#FFF');
        gr.addColorStop(1, '#888');
        g.fillStyle = gr;
        g.fillRect(0, 0, 64, 64);
      }),
    [],
  );
  const night = set === 'night';
  const lilac = set === 'lilac';
  const glass = night ? '#3B5CB8' : lilac ? '#C9B4F4' : '#FFE2B0';
  return (
    <group>
      {/* floor + rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9, 9]} />
        <meshStandardMaterial map={wood.map} normalMap={wood.normalMap} normalScale={new THREE.Vector2(0.8, 0.8)} roughnessMap={wood.roughnessMap} roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.2, 0.005, 1.6]} receiveShadow>
        <circleGeometry args={[1.1, 48]} />
        <meshStandardMaterial color="#CBB8E8" roughness={1} />
      </mesh>
      {/* walls */}
      <mesh position={[0, 1.6, -1.55]} receiveShadow>
        <planeGeometry args={[9, 3.2]} />
        <meshStandardMaterial map={wall} normalMap={plaster.normalMap} normalScale={new THREE.Vector2(0.5, 0.5)} roughness={0.95} />
      </mesh>
      <mesh position={[-2.3, 1.6, 1]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[7, 3.2]} />
        <meshStandardMaterial map={wall} normalMap={plaster.normalMap} normalScale={new THREE.Vector2(0.5, 0.5)} roughness={0.95} />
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
      {set !== 'lilac' && <Shaft color={night ? '#8EA8FF' : '#FFD8A0'} strength={night ? 0.16 : 0.2} t={t} />}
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
      {/* AO: bed on the floor, bed against the wall, pillows on the sheet, nightstand + lamp */}
      <AO p={[0, 0.006, 0.02]} s={[BED.w + 0.9, BED.l + 0.9]} o={0.55} />
      <AO p={[0, 0.7, -1.53]} s={[BED.w + 0.8, 1.6]} o={0.35} r={[0, 0, 0]} />
      <AO p={[-0.4, BED.top + 0.035, -BED.l / 2 + 0.32]} s={[0.85, 0.6]} o={0.35} />
      <AO p={[0.4, BED.top + 0.035, -BED.l / 2 + 0.32]} s={[0.85, 0.6]} o={0.35} />
      <AO p={[0, BED.top + 0.035, -BED.l / 2 + 0.1]} s={[BED.w + 0.1, 0.4]} o={0.3} />
      <AO p={[1.35, 0.007, -0.95]} s={[0.95, 0.85]} o={0.5} />
      <AO p={[1.25, 0.565, -0.95]} s={[0.32, 0.32]} o={0.35} />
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
          <meshPhysicalMaterial color="#FFF3DD" emissiveMap={shadeGlow} emissive={set === 'night' ? '#FFB860' : set === 'lilac' ? '#D9A8FF' : '#FFE0B0'} emissiveIntensity={set === 'morning' ? 0.25 : 2.2} transmission={0.35} thickness={0.05} roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
        {set !== 'morning' && (
          <mesh position={[-0.1, 0.76, 0]}>
            <sphereGeometry args={[0.035, 16, 12]} />
            <meshBasicMaterial color={set === 'night' ? '#FFD9A0' : '#F0D4FF'} toneMapped={false} />
          </mesh>
        )}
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
        <meshPhysicalMaterial color={c} roughness={0.95} sheen={1} sheenColor="#FFFFFF" transmission={0.08} thickness={0.6} onBeforeCompile={rim('#FFFFFF', 0.5, 2)} customProgramCacheKey={rimKey('#FFFFFF', 0.5)} />
      </mesh>
    ))}
  </group>
);
export const Podium: React.FC = () => (
  <group>
    <AO p={[0, 0.006, 0]} s={[2.4, 2.4]} o={0.4} />
    <AO p={[-0.12, 0.41, -0.25]} s={[1.1, 0.5]} o={0.35} />
    <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.75, 0.8, 0.4, 64]} />
      <meshPhysicalMaterial color="#E9DDFF" roughness={0.6} clearcoat={0.4} onBeforeCompile={rim('#FFFFFF', 0.45)} customProgramCacheKey={rimKey('#FFFFFF', 0.45)} />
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
        <meshPhysicalMaterial map={tx} transparent alphaTest={0.5} roughness={0.32} clearcoat={0.5} clearcoatRoughness={0.25} metalness={0} side={THREE.FrontSide} />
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
  // our own model of a disposable period brief: rounded full-coverage body, crinkled elastic gathers around
  // the waist, ruffled leg openings, soft lavender inner lining
  const sk = Math.round(stretch * 40) / 40;
  const R = 0.36;
  const H = 0.64;
  const geo = useMemo(() => {
    const NT = 160;
    const NV = 48;
    const sm = (a: number, b: number, x: number) => {
      const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return k * k * (3 - 2 * k);
    };
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= NT; i++) {
      const th = (i / NT) * Math.PI * 2;
      const s = Math.sin(th);
      const c = Math.cos(th);
      const vb = 0.5 + 0.5 * Math.pow(Math.abs(c), 1.6);
      for (let j = 0; j <= NV; j++) {
        const u = j / NV;
        const v = u * vb;
        const wide = 1 + sk * 0.45 * Math.max(0, 1 - v * 2.2) ** 2;
        const gather = 1;
        const ruffle = 1 + (u > 0.95 ? 0.012 * Math.sin(th * 40) : 0);
        const x = R * s * (1 - 0.48 * sm(0.5, 1, v)) * wide * gather * ruffle;
        const z = R * 0.8 * c * Math.cos(sm(0.45, 1.0, v) * Math.PI * 0.46) * gather * ruffle;
        const y = H / 2 - v * H + 0.18 * H * sm(0.5, 1, v) * sm(0.5, 1, v);
        pos.push(x, y, z);
        uv.push(i / NT, 1 - u);
      }
    }
    for (let i = 0; i < NT; i++)
      for (let j = 0; j < NV; j++) {
        const a = i * (NV + 1) + j;
        const b = (i + 1) * (NV + 1) + j;
        idx.push(a, b, b + 1, a, b + 1, a + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [sk]);
  // nonwoven fabric: fine noise everywhere, horizontal crinkle gathers in the waist zone, ruffle at the opening edge
  const fab = useMemo(
    () =>
      fieldTex(
        512,
        1,
        (x, y) => {
          const n = fbm(x * 60, y * 60) * 0.25;
          const top = y < 0.4 ? Math.sin(y * 95 + Math.sin(x * 25) * 1.2) * 0.3 * (1 - y / 0.4) : 0;
          const edge = y > 0.9 ? Math.sin(x * 260) * 0.3 * ((y - 0.9) / 0.1) : 0;
          return n + top + edge;
        },
        (x, y, h) => {
          const band = y < 0.05 ? 0.94 : 1;
          const v = (238 + h * 10) * band;
          return [v * 0.97, v * 0.95, v];
        },
        (x, y, h) => 0.9 + h * 0.05,
        5,
      ),
    [],
  );
  return (
    <group>
      <mesh geometry={geo} castShadow>
        <meshPhysicalMaterial map={fab.map} normalMap={fab.normalMap} normalScale={new THREE.Vector2(0.55, 0.55)} roughness={0.95} sheen={1} sheenColor="#FFFFFF" sheenRoughness={0.4} side={THREE.FrontSide} onBeforeCompile={rim('#FFFFFF', 0.5, 2.5)} customProgramCacheKey={rimKey('#FFFFFF', 0.5)} />
      </mesh>
      <mesh geometry={geo}>
        <meshPhysicalMaterial color="#D8CCF2" normalMap={fab.normalMap} normalScale={new THREE.Vector2(0.6, 0.6)} roughness={0.95} sheen={1} sheenColor="#EEE6FF" side={THREE.BackSide} />
      </mesh>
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
          <pointLight position={[1.25, 0.82, -0.95]} color="#FFC98A" intensity={2.2} distance={4.5} decay={1.6} />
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
          <pointLight position={[1.25, 0.82, -0.95]} color="#D9A8FF" intensity={2.6} distance={5} decay={1.4} />
        </>
      )}
      <Bedroom set={set} t={t} clock={clock} />
      <Blobs ps={blobs} />
      {children}
    </>
  );
};
