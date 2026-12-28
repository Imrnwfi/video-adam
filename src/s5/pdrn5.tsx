// pdrn5 — Style 5 world for the Skintific PDRN peel-off mask video:
// a glossy pink-white glass & acrylic studio (planar-reflective floor, visible softbox panels that the
// key/rim lights come from), a glass vanity, generic falling skincare bottles (no brands), the product tube
// built from the real pack photo's silhouette, a silicone brush, ingredient spheres, a macro skin surface
// (rough → smooth) and a clear peel-off film that curls away.
import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {continueRender, delayRender, staticFile} from 'remotion';
import {Blobs, Cam, Post} from './world5';

export type PSet = 'studio' | 'skin' | 'bedroom';
export const MACRO = new THREE.Vector3(60, 0, 0); // macro skin set lives away from the studio
const rr = (i: number) => {
  const x = Math.sin(i * 51.3 + 7.1) * 43758.5453;
  return x - Math.floor(x);
};
const ease = (k: number) => k * k * (3 - 2 * k);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const cnv = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
// fresnel rim patch (edges light up)
export const rim = (color: string, strength = 0.5, power = 3) => {
  const c = new THREE.Color(color);
  return (sh: {uniforms: Record<string, {value: unknown}>; fragmentShader: string}) => {
    sh.uniforms.rimCol = {value: c};
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', 'uniform vec3 rimCol;\nvoid main() {')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n  float fr = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), ${power.toFixed(1)});\n  totalEmissiveRadiance += rimCol * fr * ${strength.toFixed(2)};`);
  };
};
const rk = (s: string) => () => s;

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

/* ---------- product tube: silhouette measured from the photo (left/right alpha edge per row, top→bottom) ---------- */
const PROF: [number, number][] = [
  [0.004, 0.995], [0.005, 0.995], [0.014, 0.985], [0.022, 0.977], [0.03, 0.968], [0.037, 0.96], [0.045, 0.954], [0.051, 0.946], [0.059, 0.94], [0.064, 0.934], [0.071, 0.929], [0.076, 0.924], [0.082, 0.918], [0.088, 0.914], [0.093, 0.909], [0.097, 0.903], [0.102, 0.9], [0.107, 0.894], [0.111, 0.891], [0.115, 0.887], [0.12, 0.882], [0.124, 0.878], [0.127, 0.874], [0.131, 0.87], [0.135, 0.866], [0.139, 0.862], [0.143, 0.858], [0.145, 0.855], [0.149, 0.851], [0.153, 0.847], [0.157, 0.843], [0.16, 0.839], [0.163, 0.835], [0.167, 0.831], [0.17, 0.829], [0.172, 0.825], [0.175, 0.822], [0.178, 0.82], [0.181, 0.817], [0.185, 0.813], [0.19, 0.808], [0.198, 0.801], [0.198, 0.799], [0.199, 0.798], [0.201, 0.798], [0.201, 0.797], [0.202, 0.795],
];
const TUBE_AR = 777 / 1893;
export const Tube3D: React.FC<{h?: number}> = ({h = 1.2}) => {
  const tx = usePhoto('skin5/tube.png');
  const W = h * TUBE_AR;
  const geos = useMemo(() => {
    const NV = PROF.length - 1;
    const NU = 48;
    const mk = (front: boolean) => {
      const pos: number[] = [];
      const uv: number[] = [];
      const idx: number[] = [];
      for (let j = 0; j <= NV; j++) {
        const v = j / NV; // 0 top .. 1 bottom
        const [l, r] = PROF[j];
        const half = ((r - l) / 2) * W;
        const cx = ((l + r) / 2 - 0.5) * W;
        // flat crimp at the top, round where the cap is
        const thick = half * (0.04 + 0.62 * Math.pow(v, 1.3)) * (v > 0.9 ? 1 + (v - 0.9) * 3 : 1);
        for (let i = 0; i <= NU; i++) {
          const a = (i / NU) * Math.PI; // 0..π across the front (or back)
          const x = cx + half * Math.cos(a) * (front ? 1 : -1);
          const z = thick * Math.sin(a) * (front ? 1 : -1);
          const y = h * (1 - v);
          pos.push(x, y, z);
          uv.push(x / W + 0.5, 1 - (v * (1893 - 1) + 0.5) / 1893);
        }
      }
      for (let j = 0; j < NV; j++)
        for (let i = 0; i < NU; i++) {
          const a = j * (NU + 1) + i;
          const b = a + NU + 1;
          if (front) idx.push(a, b, a + 1, a + 1, b, b + 1);
          else idx.push(a, a + 1, b, a + 1, b + 1, b);
        }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    };
    return {front: mk(true), back: mk(false)};
  }, [W, h]);
  const backTex = useMemo(
    () =>
      cnv(64, 256, (g) => {
        const gr = g.createLinearGradient(0, 0, 0, 256);
        gr.addColorStop(0, '#E5197F');
        gr.addColorStop(0.7, '#F25AA6');
        gr.addColorStop(0.86, '#F7B5D3');
        gr.addColorStop(0.88, '#FFFFFF');
        gr.addColorStop(1, '#F4F2F2');
        g.fillStyle = gr;
        g.fillRect(0, 0, 64, 256);
      }),
    [],
  );
  if (!tx) return null;
  return (
    <group>
      <mesh geometry={geos.front} castShadow>
        <meshPhysicalMaterial map={tx} side={THREE.DoubleSide} roughness={0.22} clearcoat={1} clearcoatRoughness={0.12} onBeforeCompile={rim('#FFFFFF', 0.35)} customProgramCacheKey={rk('tubeF')} />
      </mesh>
      <mesh geometry={geos.back} castShadow>
        <meshPhysicalMaterial map={backTex} side={THREE.DoubleSide} roughness={0.25} clearcoat={1} clearcoatRoughness={0.12} onBeforeCompile={rim('#FFFFFF', 0.35)} customProgramCacheKey={rk('tubeB')} />
      </mesh>
    </group>
  );
};

/* ---------- soft silicone brush (our own model) ---------- */
export const Brush3D: React.FC<{s?: number}> = ({s = 1}) => {
  const head = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-0.07, 0);
    sh.quadraticCurveTo(-0.08, 0.14, 0, 0.16);
    sh.quadraticCurveTo(0.08, 0.14, 0.07, 0);
    sh.lineTo(-0.07, 0);
    return new THREE.ExtrudeGeometry(sh, {depth: 0.02, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 4, curveSegments: 24});
  }, []);
  return (
    <group scale={s}>
      <mesh position={[0, 0.17, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.028, 0.34, 24]} />
        <meshPhysicalMaterial color="#FF7FB3" roughness={0.3} clearcoat={1} />
      </mesh>
      <mesh position={[0, 0.34, -0.01]} castShadow geometry={head}>
        <meshPhysicalMaterial color="#F6F2FA" roughness={0.35} transmission={0.4} thickness={0.05} clearcoat={0.6} onBeforeCompile={rim('#FFFFFF', 0.5)} customProgramCacheKey={rk('brush')} />
      </mesh>
    </group>
  );
};

/* ---------- generic skincare bottles (no brands) ---------- */
const BCOL = ['#FFD3E4', '#CDE8FF', '#FFF0C2', '#D9F2E4', '#E6DAFF', '#FFFFFF', '#FFC9B8'];
export const Bottle: React.FC<{kind: number; c: number}> = ({kind, c}) => {
  const col = BCOL[c % BCOL.length];
  const cap = ['#F4F4F4', '#FF8FB8', '#BFA8FF', '#2A2A2A', '#E8C27A'][(c + kind) % 5];
  const glass = <meshPhysicalMaterial color={col} roughness={0.12} clearcoat={1} transmission={0.25} thickness={0.2} />;
  const capM = <meshPhysicalMaterial color={cap} roughness={0.3} metalness={cap === '#E8C27A' ? 0.7 : 0} clearcoat={0.5} />;
  if (kind === 0)
    // pump bottle
    return (
      <group>
        <mesh position={[0, 0.16, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 0.32, 24]} />
          {glass}
        </mesh>
        <mesh position={[0, 0.36, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.04, 0.08, 16]} />
          {capM}
        </mesh>
        <mesh position={[0.03, 0.41, 0]} castShadow>
          <boxGeometry args={[0.09, 0.025, 0.03]} />
          {capM}
        </mesh>
      </group>
    );
  if (kind === 1)
    // dropper
    return (
      <group>
        <mesh position={[0, 0.1, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.055, 0.2, 24]} />
          {glass}
        </mesh>
        <mesh position={[0, 0.23, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.035, 0.06, 16]} />
          {capM}
        </mesh>
        <mesh position={[0, 0.29, 0]} castShadow>
          <sphereGeometry args={[0.03, 16, 12]} />
          {capM}
        </mesh>
      </group>
    );
  if (kind === 2)
    // jar
    return (
      <group>
        <mesh position={[0, 0.06, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 0.12, 32]} />
          {glass}
        </mesh>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.105, 0.105, 0.05, 32]} />
          {capM}
        </mesh>
      </group>
    );
  if (kind === 3)
    // flat box bottle
    return (
      <group>
        <mesh position={[0, 0.13, 0]} castShadow>
          <primitive object={new RoundedBoxGeometry(0.14, 0.26, 0.07, 3, 0.02)} attach="geometry" />
          {glass}
        </mesh>
        <mesh position={[0, 0.3, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.08, 16]} />
          {capM}
        </mesh>
      </group>
    );
  // spray
  return (
    <group>
      <mesh position={[0, 0.14, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 0.28, 24]} />
        {glass}
      </mesh>
      <mesh position={[0, 0.32, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.06, 0.08, 20]} />
        {capM}
      </mesh>
    </group>
  );
};
// pile: where every bottle comes to rest on/around the vanity
export const PILE = Array.from({length: 34}, (_, i) => {
  const ring = i < 10 ? 0 : i < 20 ? 1 : i < 28 ? 2 : 3;
  const a = rr(i + 11) * Math.PI * 2;
  const rad = [0.35, 0.55, 0.45, 0.25][ring] * (0.6 + rr(i + 3) * 0.5);
  return {
    kind: Math.floor(rr(i + 5) * 5),
    c: i,
    x: Math.cos(a) * rad * 1.6,
    z: Math.sin(a) * rad * 0.7,
    y: 0.78 + ring * 0.26 + rr(i + 7) * 0.08, // stacks get taller (table top at 0.78)
    rx: ring > 0 ? (rr(i + 9) - 0.5) * 1.4 : 0,
    rz: ring > 0 ? (rr(i + 13) - 0.5) * 1.6 : 0,
    at: 7.75 + i * 0.13 + (i > 20 ? 0.6 : 0),
  };
});
export const Bottles: React.FC<{t: number; sweep?: number}> = ({t, sweep = 0}) => (
  <group>
    {PILE.map((b, i) => {
      const u = t - b.at;
      if (u < 0) return null;
      const fall = Math.min(1, u / 0.45);
      const bounce = u > 0.45 ? Math.abs(Math.sin((u - 0.45) * 12)) * 0.06 * Math.exp(-(u - 0.45) * 6) : 0;
      const y = b.y + (1 - fall * fall) * 3.2 + bounce;
      const side = b.x < 0 ? -1 : 1;
      const sw = ease(clamp01((sweep - rr(i) * 0.3) / 0.7));
      return (
        <group key={i} position={[b.x + side * sw * 4, y - sw * 0.2, b.z]} rotation={[b.rx * fall + sw * side, rr(i) * 6, b.rz * fall + sw * side * 2]}>
          <Bottle kind={b.kind} c={b.c} />
        </group>
      );
    })}
  </group>
);

/* ---------- glass vanity + stool ---------- */
export const Vanity: React.FC<{show?: number}> = ({show = 1}) =>
  show <= 0 ? null : (
    <group>
      <mesh position={[0, 0.76, 0]} castShadow receiveShadow>
        <primitive object={new RoundedBoxGeometry(1.8, 0.04, 0.8, 3, 0.015)} attach="geometry" />
        <meshPhysicalMaterial color="#FFE6F1" roughness={0.05} transmission={0.6} thickness={0.04} clearcoat={1} onBeforeCompile={rim('#FFFFFF', 0.6)} customProgramCacheKey={rk('vanity')} />
      </mesh>
      {[-0.82, 0.82].map((x) =>
        [-0.32, 0.32].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.38, z]} castShadow>
            <cylinderGeometry args={[0.025, 0.025, 0.76, 16]} />
            <meshPhysicalMaterial color="#F7C9DD" roughness={0.15} clearcoat={1} transmission={0.3} thickness={0.05} />
          </mesh>
        )),
      )}
      {/* round mirror */}
      <mesh position={[0, 1.45, -0.42]} castShadow>
        <torusGeometry args={[0.45, 0.035, 16, 64]} />
        <meshPhysicalMaterial color="#FFB8D2" roughness={0.2} clearcoat={1} />
      </mesh>
      <mesh position={[0, 1.45, -0.43]}>
        <circleGeometry args={[0.44, 64]} />
        <meshPhysicalMaterial color="#FBEFF5" emissive="#F3DCE6" emissiveIntensity={0.55} roughness={0.08} metalness={0.15} clearcoat={1} />
      </mesh>
    </group>
  );

/* ---------- glass podium ---------- */
export const GlassPodium: React.FC = () => (
  <group>
    <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.62, 0.66, 0.32, 64]} />
      <meshPhysicalMaterial color="#FFE3EF" roughness={0.04} transmission={0.75} thickness={0.5} ior={1.45} clearcoat={1} onBeforeCompile={rim('#FFFFFF', 0.55)} customProgramCacheKey={rk('pod1')} />
    </mesh>
    <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.44, 0.46, 0.08, 64]} />
      <meshPhysicalMaterial color="#FFFFFF" roughness={0.06} transmission={0.6} thickness={0.2} clearcoat={1} onBeforeCompile={rim('#FFD1E6', 0.6)} customProgramCacheKey={rk('pod2')} />
    </mesh>
  </group>
);

/* ---------- ingredient spheres ---------- */
export const ING = [
  {c: '#FFE7A8', e: '#FFC94A'}, // 5% niacinamide (golden droplet)
  {c: '#FF9CC6', e: '#FF5FA0'}, // hydrolyzed collagen
  {c: '#A8DFFF', e: '#59B8FF'}, // hydro-cool
];
export const Orb: React.FC<{i: number; r?: number}> = ({i, r = 0.12}) => (
  <mesh castShadow>
    <sphereGeometry args={[r, 48, 32]} />
    <meshPhysicalMaterial color={ING[i].c} emissive={ING[i].e} emissiveIntensity={0.35} roughness={0.05} transmission={0.55} thickness={r * 2} ior={1.33} clearcoat={1} onBeforeCompile={rim('#FFFFFF', 0.8, 2.2)} customProgramCacheKey={rk(`orb${i}`)} />
  </mesh>
);
// falling teardrop
export const Drop3D: React.FC<{i?: number; s?: number}> = ({i = 0, s = 1}) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let k = 0; k <= 24; k++) {
      const a = (k / 24) * Math.PI;
      const r = Math.sin(a) * (1 - 0.6 * Math.pow(Math.cos(a / 2), 6)) * 0.1;
      pts.push(new THREE.Vector2(r, -Math.cos(a) * 0.14));
    }
    return new THREE.LatheGeometry(pts, 48);
  }, []);
  return (
    <mesh geometry={geo} scale={s} rotation={[Math.PI, 0, 0]}>
      <meshPhysicalMaterial color={ING[i].c} emissive={ING[i].e} emissiveIntensity={0.4} roughness={0.03} transmission={0.6} thickness={0.2} ior={1.33} clearcoat={1} onBeforeCompile={rim('#FFFFFF', 0.9, 2)} customProgramCacheKey={rk(`drop${i}`)} />
    </mesh>
  );
};
// icy mist: a band of cold particles sweeping across (Hydro-Cool)
export const Mist: React.FC<{t: number; t0: number; y?: number; z?: number}> = ({t, t0, y = 1.0, z = 0.6}) => {
  const u = t - t0;
  if (u < 0 || u > 2.2) return null;
  return (
    <group>
      {Array.from({length: 90}, (_, i) => {
        const sp = 1.6 + rr(i + 40) * 1.4;
        const x = -2.2 + u * sp * 1.6 - rr(i + 41) * 0.8;
        const yy = y + (rr(i + 42) - 0.5) * 0.9 + Math.sin(u * 3 + i) * 0.05;
        const zz = z + (rr(i + 43) - 0.5) * 0.6;
        const s = 0.012 + rr(i + 44) * 0.03;
        const fade = Math.min(1, u * 4) * Math.max(0, 1 - (u - 1.4) / 0.8);
        return (
          <mesh key={i} position={[x, yy, zz]}>
            {i % 4 === 0 ? <octahedronGeometry args={[s * 1.6, 0]} /> : <sphereGeometry args={[s, 8, 8]} />}
            <meshBasicMaterial color={i % 3 ? '#CFF0FF' : '#FFFFFF'} transparent opacity={0.85 * fade} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ---------- macro skin: rough → smooth, and a clear peel-off film curling from the edge ---------- */
const SKIN_VS = `uniform float rough; uniform float t; varying vec3 vN; varying vec3 vP; varying float vH;
float hw(vec2 p){ return sin(p.x*9.0+sin(p.y*7.0))*0.5 + sin(p.y*11.0+p.x*3.0)*0.35 + sin((p.x+p.y)*23.0)*0.15 + sin(p.x*61.0)*sin(p.y*57.0)*0.3; }
float h(vec2 p){ return hw(p)*rough*0.09 + sin(p.x*140.0+sin(p.y*90.0))*sin(p.y*130.0)*0.0025; }
void main(){ vec3 p = position; float hh = h(p.xz); p.y += hh; vH = hh;
  float e = 0.004; float hx = (h(p.xz+vec2(e,0.0))-h(p.xz-vec2(e,0.0)))/(2.0*e); float hz = (h(p.xz+vec2(0.0,e))-h(p.xz-vec2(0.0,e)))/(2.0*e);
  vN = normalize(normalMatrix * normalize(vec3(-hx, 1.0, -hz))); vec4 mv = modelViewMatrix * vec4(p,1.0); vP = mv.xyz; gl_Position = projectionMatrix * mv; }`;
const SKIN_FS = `uniform float rough; uniform float glow; uniform float t; uniform vec3 L; varying vec3 vN; varying vec3 vP; varying float vH;
void main(){ vec3 n = normalize(vN); vec3 v = normalize(-vP); vec3 l = normalize((viewMatrix*vec4(L,0.0)).xyz);
  float d = max(dot(n,l),0.0); vec3 base = mix(vec3(0.55,0.24,0.18), vec3(0.86,0.5,0.42), 1.0-rough);
  float sss = pow(max(dot(-l, v),0.0)*0.5+0.5, 2.0)*0.15; // light bleeding through skin
  vec3 hv = normalize(l+v); float sp = pow(max(dot(n,hv),0.0), mix(18.0, 120.0, 1.0-rough)) * mix(0.15, 0.9, 1.0-rough);
  float fr = pow(1.0-max(dot(n,v),0.0), 3.0);
  vec3 c = base*(0.25+0.7*d) + vec3(1.0,0.55,0.5)*sss + vec3(1.0)*sp + vec3(1.0,0.9,0.95)*fr*0.25;
  c += vec3(1.0,0.8,0.88) * glow * 0.12 * (0.6+0.4*sin(vP.x*40.0+t*3.0));
  c *= 1.0 - rough*0.35*smoothstep(-0.03,-0.08,vH); // dark creases
  gl_FragColor = vec4(c,1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const SkinMacro: React.FC<{t: number; rough: number; glow?: number}> = ({t, rough, glow = 0}) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {rough: {value: 1}, glow: {value: 0}, t: {value: 0}, L: {value: new THREE.Vector3(-0.5, 1, 0.6).normalize()}},
        vertexShader: SKIN_VS,
        fragmentShader: SKIN_FS,
      }),
    [],
  );
  mat.uniforms.rough.value = rough;
  mat.uniforms.glow.value = glow;
  mat.uniforms.t.value = t;
  const geo = useMemo(() => new THREE.PlaneGeometry(6, 4, 320, 220).rotateX(-Math.PI / 2), []);
  return <mesh geometry={geo} material={mat} position={[MACRO.x, 0, 0]} />;
};
// a single plane whose vertices left of `front` roll up around a curl cylinder
export const PeelFilm: React.FC<{peel: number; w?: number; d?: number}> = ({peel, w = 2.4, d = 1.6}) => {
  const p = Math.round(peel * 120) / 120;
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, d, 140, 20);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const front = -w / 2 + p * w * 1.1;
    const R = 0.12;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const dd = front - x + 0.04 * Math.sin(z * 5);
      if (dd > 0) {
        const a = dd / R;
        if (a < Math.PI) {
          pos.setX(i, front - R * Math.sin(a));
          pos.setY(i, R * (1 - Math.cos(a)));
        } else {
          const extra = dd - Math.PI * R;
          pos.setX(i, front + extra * 0.9);
          pos.setY(i, 2 * R + extra * 0.45);
        }
      }
    }
    g.computeVertexNormals();
    return g;
  }, [p, w, d]);
  return (
    <mesh geometry={geo} position={[MACRO.x, 0.05, 0]} castShadow>
      <meshPhysicalMaterial color="#FFF0F6" roughness={0.04} transmission={0.6} thickness={0.04} ior={1.45} clearcoat={1} clearcoatRoughness={0.03} transparent opacity={0.95} side={THREE.DoubleSide} onBeforeCompile={rim('#FFFFFF', 0.9, 2.5)} customProgramCacheKey={rk('film')} />
    </mesh>
  );
};
// sparkles on freshly revealed skin
export const Sparkles3D: React.FC<{t: number; n?: number; area?: [number, number, number, number]; y?: number; on?: number}> = ({t, n = 40, area = [-1.2, 1.2, -0.7, 0.7], y = 0.06, on = 1}) => (
  <group>
    {Array.from({length: n}, (_, i) => {
      const s = Math.max(0, Math.sin(t * 4 + i * 1.7)) * 0.014 * on;
      if (s < 0.002) return null;
      return (
        <mesh key={i} position={[MACRO.x + area[0] + rr(i + 90) * (area[1] - area[0]), y + rr(i + 91) * 0.05, area[2] + rr(i + 92) * (area[3] - area[2])]} rotation={[0, t + i, Math.PI / 4]}>
          <octahedronGeometry args={[s, 0]} />
          <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
        </mesh>
      );
    })}
  </group>
);

/* ---------- studio ---------- */
const Studio: React.FC<{t: number}> = ({t}) => {
  const {size} = useThree();
  const mirror = useMemo(() => {
    const r = new Reflector(new THREE.CircleGeometry(9, 64), {textureWidth: Math.min(1024, size.width), textureHeight: Math.min(1024, size.height), color: 0xd8c4cf, clipBias: 0.003});
    r.rotation.x = -Math.PI / 2;
    return r;
  }, [size.width, size.height]);
  const back = useMemo(
    () =>
      cnv(16, 512, (g) => {
        const gr = g.createLinearGradient(0, 0, 0, 512);
        gr.addColorStop(0, '#FFE9F2');
        gr.addColorStop(0.6, '#FFD3E5');
        gr.addColorStop(1, '#FFC2DA');
        g.fillStyle = gr;
        g.fillRect(0, 0, 16, 512);
      }),
    [],
  );
  return (
    <group>
      <primitive object={mirror} />
      {/* glossy acrylic floor over the mirror: the reflection shows through softly */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow>
        <circleGeometry args={[9, 64]} />
        <meshPhysicalMaterial color="#FFE4EF" roughness={0.15} clearcoat={1} clearcoatRoughness={0.05} transparent opacity={0.72} />
      </mesh>
      {/* curved backdrop */}
      <mesh position={[0, 4, -1]}>
        <cylinderGeometry args={[7, 7, 10, 64, 1, true, Math.PI * 0.62, Math.PI * 0.76]} />
        <meshBasicMaterial map={back} side={THREE.BackSide} />
      </mesh>
      {/* the light sources themselves: big softboxes */}
      <mesh position={[-3.6, 3.6, 2.4]} rotation={[-0.5, -0.9, 0]}>
        <planeGeometry args={[2.2, 1.4]} />
        <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
      </mesh>
      <mesh position={[3.4, 2.8, -3.2]} rotation={[0, -0.6, 0]}>
        <planeGeometry args={[0.8, 3.0]} />
        <meshBasicMaterial color="#FFD6EA" toneMapped={false} />
      </mesh>
      {/* acrylic blocks + ice + droplets dressing the set */}
      {[
        [-2.2, 0.3, -1.6, 0.6, 0.3],
        [2.4, 0.45, -1.2, 0.5, -0.4],
        [-1.4, 0.18, 1.2, 0.36, 0.7],
        [2.0, 0.2, 1.0, 0.4, 0.2],
      ].map(([x, h, z, s, r], i) => (
        <mesh key={i} position={[x, h / 2, z]} rotation={[0, r, 0]} castShadow receiveShadow>
          <primitive object={new RoundedBoxGeometry(s, h, s, 4, 0.04)} attach="geometry" />
          <meshPhysicalMaterial color={i % 2 ? '#FFFFFF' : '#FFC6DE'} roughness={0.04} transmission={0.8} thickness={0.4} ior={1.49} clearcoat={1} onBeforeCompile={rim('#FFFFFF', 0.6)} customProgramCacheKey={rk(`acr${i % 2}`)} />
        </mesh>
      ))}
      {Array.from({length: 7}, (_, i) => (
        <mesh key={i} position={[(rr(i + 60) - 0.5) * 5, 0.07, 0.4 + rr(i + 61) * 1.6]} rotation={[rr(i) * 0.6, rr(i + 1) * 3, rr(i + 2) * 0.6]} castShadow>
          <primitive object={new RoundedBoxGeometry(0.14, 0.14, 0.14, 3, 0.03)} attach="geometry" />
          <meshPhysicalMaterial color="#EAF7FF" roughness={0.08} transmission={0.9} thickness={0.14} ior={1.31} clearcoat={1} />
        </mesh>
      ))}
      {Array.from({length: 18}, (_, i) => (
        <mesh key={`d${i}`} position={[(rr(i + 70) - 0.5) * 6, 0.6 + rr(i + 71) * 2.6 + Math.sin(t * 0.8 + i) * 0.06, -2 + rr(i + 72) * 2]}>
          <sphereGeometry args={[0.02 + rr(i + 73) * 0.04, 16, 12]} />
          <meshPhysicalMaterial color="#FFFFFF" roughness={0} transmission={0.9} thickness={0.05} clearcoat={1} />
        </mesh>
      ))}
    </group>
  );
};


/* ---------- Aina's bedroom (for the "buy everything one by one" scene) ----------
   Motivated light: a warm pendant lamp hanging in front of the vanity (key, soft spot shadows) +
   cool daylight through the window on the back wall (rim/fill). Both light sources are visible in frame. */
const planks = () =>
  cnv(1024, 1024, (g) => {
    for (let r = 0; r < 8; r++) {
      let x = -rr(r) * 300;
      while (x < 1024) {
        const len = 260 + rr(r * 13 + x) * 260;
        const tone = 0.85 + rr(r * 7 + x * 3) * 0.15;
        g.fillStyle = `rgb(${Math.round(222 * tone)},${Math.round(180 * tone)},${Math.round(150 * tone)})`;
        g.fillRect(x, r * 128, len, 128);
        g.globalAlpha = 0.12;
        for (let k = 0; k < 14; k++) {
          g.strokeStyle = k % 2 ? '#8A5A3C' : '#F2D2B8';
          g.lineWidth = 1 + rr(k + r) * 2;
          g.beginPath();
          const yy = r * 128 + 8 + rr(k * 5 + r + x) * 112;
          g.moveTo(x, yy);
          g.bezierCurveTo(x + len / 3, yy + 6, x + (2 * len) / 3, yy - 6, x + len, yy + 2);
          g.stroke();
        }
        g.globalAlpha = 1;
        g.fillStyle = 'rgba(90,50,30,0.55)';
        g.fillRect(x, r * 128, 3, 128);
        x += len;
      }
      g.fillStyle = 'rgba(90,50,30,0.5)';
      g.fillRect(0, r * 128, 1024, 3);
    }
  });
const wallpaper = () =>
  cnv(256, 256, (g) => {
    g.fillStyle = '#FCE3EC';
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#F6CCDB';
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      g.beginPath();
      g.arc(x * 64 + (y % 2) * 32 + 16, y * 64 + 32, 6, 0, Math.PI * 2);
      g.fill();
    }
  });
const RB = (w: number, h: number, d: number, r = 0.03) => new RoundedBoxGeometry(w, h, d, 4, r);
export const Bedroom: React.FC = () => {
  const floor = useMemo(() => {
    const t = planks();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2.5, 2.5);
    return t;
  }, []);
  const wall = useMemo(() => {
    const t = wallpaper();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(14, 6);
    return t;
  }, []);
  const sky = useMemo(
    () =>
      cnv(64, 128, (g) => {
        const gr = g.createLinearGradient(0, 0, 0, 128);
        gr.addColorStop(0, '#BFE4FF');
        gr.addColorStop(1, '#FFF2F7');
        g.fillStyle = gr;
        g.fillRect(0, 0, 64, 128);
      }),
    [],
  );
  const BZ = -0.95; // back wall
  const LX = -2.6; // left wall
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial map={floor} roughness={0.55} />
      </mesh>
      <mesh position={[0, 2.2, BZ]} receiveShadow>
        <planeGeometry args={[9, 4.4]} />
        <meshStandardMaterial map={wall} roughness={0.9} />
      </mesh>
      <mesh position={[LX, 2.2, 1.5]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[6, 4.4]} />
        <meshStandardMaterial map={wall} roughness={0.9} />
      </mesh>
      {/* skirting board */}
      <mesh position={[0, 0.05, BZ + 0.01]}>
        <boxGeometry args={[9, 0.1, 0.02]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
      </mesh>
      {/* window on the back wall: the daylight source */}
      <group position={[-1.45, 1.7, BZ + 0.01]}>
        <mesh>
          <planeGeometry args={[0.9, 1.2]} />
          <meshBasicMaterial map={sky} toneMapped={false} />
        </mesh>
        {[
          [0, 0.62, 1.0, 0.06],
          [0, -0.62, 1.0, 0.06],
          [-0.47, 0, 0.06, 1.3],
          [0.47, 0, 0.06, 1.3],
          [0, 0, 0.9, 0.03],
          [0, 0, 0.03, 1.2],
        ].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0.03]} castShadow>
            <boxGeometry args={[w, h, 0.05]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
          </mesh>
        ))}
        {[-0.62, 0.62].map((x) => (
          <mesh key={x} position={[x, -0.1, 0.08]} castShadow>
            <cylinderGeometry args={[0.13, 0.17, 1.7, 20, 1, true]} />
            <meshStandardMaterial color="#FFB3CC" roughness={0.9} side={THREE.DoubleSide} />
          </mesh>
        ))}
        <mesh position={[0, 0.82, 0.1]}>
          <cylinderGeometry args={[0.015, 0.015, 1.6, 8]} />
          <meshStandardMaterial color="#E8C27A" metalness={0.7} roughness={0.3} />
        </mesh>
      </group>
      {/* bed on the right */}
      <group position={[1.75, 0, -0.05]}>
        <mesh position={[0, 0.16, 0]} castShadow receiveShadow geometry={RB(1.3, 0.32, 1.8, 0.04)}>
          <meshStandardMaterial color="#F4F0EC" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.4, 0.05]} castShadow receiveShadow geometry={RB(1.26, 0.18, 1.7, 0.08)}>
          <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.5, 0.35]} castShadow receiveShadow geometry={RB(1.32, 0.08, 1.2, 0.04)}>
          <meshStandardMaterial color="#FFC4D8" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.58, -0.62]} castShadow geometry={RB(0.9, 0.16, 0.36, 0.08)}>
          <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.75, -0.88]} castShadow receiveShadow geometry={RB(1.4, 0.9, 0.1, 0.05)}>
          <meshStandardMaterial color="#F7B6CF" roughness={0.7} />
        </mesh>
        {/* plush bunny */}
        <group position={[0.3, 0.62, -0.3]}>
          <mesh castShadow>
            <sphereGeometry args={[0.1, 20, 16]} />
            <meshStandardMaterial color="#FFFFFF" roughness={1} />
          </mesh>
          <mesh position={[0, 0.14, 0]} castShadow>
            <sphereGeometry args={[0.08, 20, 16]} />
            <meshStandardMaterial color="#FFFFFF" roughness={1} />
          </mesh>
          {[-0.035, 0.035].map((x) => (
            <mesh key={x} position={[x, 0.26, 0]} castShadow>
              <capsuleGeometry args={[0.022, 0.1, 6, 12]} />
              <meshStandardMaterial color="#FFDDE8" roughness={1} />
            </mesh>
          ))}
        </group>
      </group>
      {/* shelf + books on the left */}
      <group position={[-1.6, 0, BZ + 0.2]}>
        {[0.35, 0.75].map((y) => (
          <mesh key={y} position={[0, y, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.8, 0.03, 0.3]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
          </mesh>
        ))}
        {[-0.38, 0.38].map((x) => (
          <mesh key={x} position={[x, 0.38, 0]} castShadow>
            <boxGeometry args={[0.03, 0.78, 0.3]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
          </mesh>
        ))}
        {Array.from({length: 7}, (_, i) => (
          <mesh key={i} position={[-0.3 + i * 0.07, 0.48, 0]} rotation={[0, 0, i === 6 ? 0.3 : 0]} castShadow>
            <boxGeometry args={[0.05, 0.2 + rr(i + 30) * 0.06, 0.2]} />
            <meshStandardMaterial color={['#BDE3F5', '#FFD3E4', '#FFF0C2', '#D9F2E4', '#E6DAFF'][i % 5]} roughness={0.8} />
          </mesh>
        ))}
        <mesh position={[0.2, 0.86, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.05, 0.14, 16]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
        </mesh>
        <mesh position={[0.2, 1.0, 0]} castShadow>
          <sphereGeometry args={[0.12, 14, 10]} />
          <meshStandardMaterial color="#8CC79A" roughness={0.9} />
        </mesh>
      </group>
      {/* wall frames above the bed */}
      {[
        [1.45, 1.75, 0.34, 0.42, '#FFE7A8'],
        [1.95, 1.85, 0.3, 0.3, '#CDE8FF'],
      ].map(([x, y, w, h, c], i) => (
        <group key={i} position={[x as number, y as number, BZ + 0.02]}>
          <mesh castShadow>
            <boxGeometry args={[(w as number) + 0.05, (h as number) + 0.05, 0.03]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[w as number, h as number]} />
            <meshStandardMaterial color={c as string} roughness={0.8} />
          </mesh>
        </group>
      ))}
      {/* round fluffy rug */}
      <mesh position={[0.4, 0.006, 0.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[0.85, 64]} />
        <meshStandardMaterial color="#FFF4F8" roughness={1} />
      </mesh>
      {/* pendant lamp: the warm key light */}
      <group position={[0.3, 2.45, 1.2]}>
        <mesh position={[0, 0.8, 0]}>
          <cylinderGeometry args={[0.006, 0.006, 1.6, 6]} />
          <meshStandardMaterial color="#555" />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#FFC4D8" roughness={0.5} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.02, 0]}>
          <sphereGeometry args={[0.06, 16, 12]} />
          <meshBasicMaterial color="#FFE3B0" toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

export const PWorld: React.FC<{t: number; set: PSet; cam: Cam; blobs?: THREE.Vector3[]; children?: React.ReactNode}> = ({t, set, cam, blobs = [], children}) => {
  const {scene, gl} = useThree();
  const tgt = useMemo(() => new THREE.Object3D(), []);
  useMemo(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.VSMShadowMap;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
  }, [gl]);
  gl.toneMappingExposure = 1.0;
  scene.environment = null;
  const SH = {castShadow: true, 'shadow-mapSize-width': 2048, 'shadow-mapSize-height': 2048, 'shadow-camera-left': -4, 'shadow-camera-right': 4, 'shadow-camera-top': 4, 'shadow-camera-bottom': -4, 'shadow-bias': -0.0004, 'shadow-radius': 14, 'shadow-blurSamples': 24};
  if (set === 'skin') {
    tgt.position.set(MACRO.x, 0, 0);
    scene.fog = new THREE.FogExp2('#F6D6DE', 0.06);
    scene.background = new THREE.Color('#F6D6DE');
    return (
      <>
        <Post cam={cam} env="studio" t={t} />
        <primitive object={tgt} />
        <hemisphereLight args={['#FFFFFF', '#E8B8C0', 0.9]} />
        <directionalLight target={tgt} position={[MACRO.x - 3, 5, 3.6]} color="#FFFFFF" intensity={2.4} {...SH} />
        <directionalLight target={tgt} position={[MACRO.x + 3, 2, -3]} color="#FFD0E4" intensity={1.0} />
        {children}
      </>
    );
  }
  if (set === 'bedroom') {
    tgt.position.set(0.3, 0.3, 0.3);
    scene.fog = new THREE.FogExp2('#F8DCE6', 0.03);
    scene.background = new THREE.Color('#F8DCE6');
    return (
      <>
        <Post cam={cam} env="studio" t={t} />
        <primitive object={tgt} />
        <hemisphereLight args={['#FFF4F8', '#C99A88', 0.7]} />
        {/* pendant lamp (key) */}
        <spotLight target={tgt} position={[0.3, 2.4, 1.2]} color="#FFE1BC" intensity={14} distance={9} decay={1.4} angle={1.05} penumbra={0.9} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0004} shadow-radius={14} shadow-blurSamples={24} />
        <pointLight position={[0.3, 2.3, 1.2]} color="#FFD9AE" intensity={1.2} distance={6} decay={1.5} />
        {/* daylight through the back window (rim / fill) */}
        <directionalLight target={tgt} position={[-1.45, 1.7, -3]} color="#DDEEFF" intensity={1.1} />
        <Bedroom />
        <Blobs ps={blobs} />
        {children}
      </>
    );
  }
  tgt.position.set(0, 0.6, 0);
  scene.fog = new THREE.FogExp2('#FFE1EC', 0.045);
  scene.background = new THREE.Color('#FFE1EC');
  return (
    <>
      <Post cam={cam} env="studio" t={t} />
      <primitive object={tgt} />
      <hemisphereLight args={['#FFFFFF', '#F3B5CF', 0.75]} />
      {/* key from the big softbox, rim from the tall strip box behind */}
      <directionalLight target={tgt} position={[-3.6, 3.6, 2.4]} color="#FFFFFF" intensity={2.6} {...SH} />
      <directionalLight target={tgt} position={[3.4, 2.8, -3.2]} color="#FFD6EA" intensity={1.6} />
      <Studio t={t} />
      <Blobs ps={blobs} />
      {children}
    </>
  );
};
