// HanaCool — macro "skin battlefield" world (own procedural models, three.js).
// Warm terracotta cracked-skin landscape with keratin hair pillars, palm/kampung silhouettes on the horizon,
// a giant razor, skin cross-section, wire-brush-on-denim gag, glossy skin-cell soldier mascots, cream demo, bathroom vanity.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useLoader} from '@react-three/fiber';
import {staticFile} from 'remotion';
import {useSoft, grid, merge, put, noiseTex, fbm, rr, ss, V, NOISE_GLSL, VS, tubeR} from '../x15/xray3d';

type V3 = [number, number, number];
// make a height-field face upward (grid() winding depends on u/v orientation)
const up = (g: THREE.BufferGeometry) => {
  g.computeVertexNormals();
  const n = g.attributes.normal;
  let sy = 0;
  for (let i = 0; i < n.count; i++) sy += n.getY(i);
  if (sy < 0 && g.index) {
    const a = g.index.array as Uint32Array | Uint16Array;
    for (let i = 0; i < a.length; i += 3) {
      const t = a[i + 1];
      a[i + 1] = a[i + 2];
      a[i + 2] = t;
    }
    g.index.needsUpdate = true;
    g.computeVertexNormals();
  }
  return g;
};

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const WORLEY = `
vec2 wor(vec3 p){ vec3 i=floor(p); vec3 f=fract(p); float d1=8.0,d2=8.0;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){ vec3 g=vec3(float(x),float(y),float(z));
    vec3 o=fract(sin(vec3(dot(i+g,vec3(127.1,311.7,74.7)),dot(i+g,vec3(269.5,183.3,246.1)),dot(i+g,vec3(113.5,271.9,124.6))))*43758.5453);
    float d=length(g+o-f); if(d<d1){d2=d1;d1=d;}else if(d<d2){d2=d;} }
  return vec2(d1,d2); }`;

/* ================= cracked skin ground ================= */
// world-space shader: terracotta skin with polygonal crack network, micro-scales, optional red irritation patches
export const skinMat = () =>
  new THREE.ShaderMaterial({
    uniforms: {red: {value: 0}, redC: {value: new THREE.Vector3(0, 0, 0)}, redR: {value: 6}, wet: {value: 0}, dry: {value: 1}},
    vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vW;
void main(){ vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; vec4 mv=viewMatrix*w; vN=normalize(normalMatrix*normal); vV=-mv.xyz; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float red; uniform vec3 redC; uniform float redR; uniform float wet; uniform float dry;
varying vec3 vN; varying vec3 vV; varying vec3 vW;
${NOISE_GLSL}
${WORLEY}
void main(){
  vec3 n=normalize(vN); vec3 v=normalize(vV);
  vec3 L=normalize(vec3(-0.5,0.55,-0.65)); // low sun behind (backlight) + fill
  vec2 w1=wor(vec3(vW.xz*0.55,0.3)); vec2 w2=wor(vec3(vW.xz*2.4,1.7)); vec2 w3=wor(vec3(vW.xz*9.0,4.1));
  float crack=smoothstep(0.075,0.0,w1.y-w1.x)*dry;
  float crack2=smoothstep(0.05,0.0,w2.y-w2.x)*0.7*dry;
  float scale=smoothstep(0.0,0.35,w3.y-w3.x);
  float nz=snoise(vW*0.35)*0.5+0.5, nz2=snoise(vW*3.1)*0.5+0.5;
  vec3 c=mix(vec3(0.62,0.33,0.23),vec3(0.78,0.47,0.33),nz)*(0.78+0.3*nz2);
  c*=0.82+0.22*scale;
  // plates slightly lifted at their edges (dry flakes catch the light)
  c+=vec3(0.18,0.12,0.08)*smoothstep(0.16,0.08,w1.y-w1.x)*(1.0-crack)*0.6*dry;
  c=mix(c,vec3(0.16,0.07,0.05),crack);
  c=mix(c,vec3(0.27,0.12,0.08),crack2);
  // irritation: red flush + inflamed dots
  float d=length(vW.xz-redC.xz);
  float rm=red*smoothstep(redR,redR*0.3,d);
  c=mix(c,vec3(0.78,0.16,0.12)*(0.8+0.3*nz2),rm*0.55);
  vec2 w4=wor(vec3(vW.xz*1.6,9.0));
  float dot_=smoothstep(0.22,0.05,w4.x)*rm;
  c=mix(c,vec3(0.85,0.08,0.06),dot_*0.8);
  // wet sheen
  float dif=0.5+0.5*max(dot(n,normalize(vec3(0.3,0.9,0.4))),0.0);
  float sp=pow(max(dot(n,normalize(L+v)),0.0),mix(18.0,90.0,wet))*mix(0.12,0.9,wet);
  float rim=pow(1.0-max(dot(n,v),0.0),3.0);
  vec3 col=c*dif+vec3(1.0,0.72,0.5)*sp+vec3(1.0,0.55,0.3)*rim*0.18;
  // aerial haze toward the horizon
  float far=smoothstep(14.0,55.0,length(vV));
  col=mix(col,vec3(0.72,0.42,0.28),far*0.75);
  gl_FragColor=vec4(col,1.0);
}`,
  });
export const groundH = (x: number, z: number) => (fbm(x * 0.12, z * 0.12, 3.3, 4) - 0.5) * 0.9 + (fbm(x * 0.9, z * 0.9, 7.1, 3) - 0.5) * 0.12;

// keratin hair: dark, cuticle-scaled, slightly glossy
const hairMat = () => {
  const m = new THREE.MeshPhysicalMaterial({color: '#2B1A12', roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0.4, sheenColor: new THREE.Color('#8A5A3A'), bumpMap: noiseTex(), bumpScale: 2.2, envMapIntensity: 0.5});
  return m;
};
// blunt cut stub (shaved hair): straight cylinder with cuticle ridges, pivot at base
const stubGeo = () => {
  const g = new THREE.CylinderGeometry(1, 1, 1, 28, 60, false);
  g.translate(0, 0.5, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const a = Math.atan2(p.getZ(i), p.getX(i));
    // overlapping cuticle scales: fine sawtooth steps with wavy scale edges, very low amplitude
    const ph = y * 60 + 0.35 * Math.sin(a * 3 + y * 7);
    const saw = ph - Math.floor(ph);
    const k = y > 0.985 ? 1 : 1 + 0.006 * saw - 0.003;
    p.setX(i, p.getX(i) * k);
    p.setZ(i, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
};
// close-up cut hair: slightly oval shaft with a cuticle-scale texture, oblique blunt cut with a ragged rim
const cuticleTex = () => {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 1024;
  const g = c.getContext('2d')!;
  g.fillStyle = '#4A2B1B';
  g.fillRect(0, 0, 256, 1024);
  for (let row = 0; row < 46; row++) {
    const y0 = row * 22.5;
    // each scale edge: a wavy lighter rim with a soft shadow under it
    for (const [dy, col, w] of [[3, 'rgba(15,6,2,0.55)', 4], [0, 'rgba(170,120,80,0.55)', 2]] as [number, string, number][]) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      for (let x = 0; x <= 256; x += 4) {
        const y = y0 + dy + 5 * Math.sin((x / 256) * Math.PI * 2 * 3 + row * 1.7) + 3 * Math.sin((x / 256) * Math.PI * 2 * 7 + row);
        if (x === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const cutStubGeo = () => {
  const g = new THREE.CylinderGeometry(1, 1, 1, 64, 60, false);
  g.translate(0, 0.5, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = p.getY(i);
    const r = Math.hypot(x, z), a = Math.atan2(z, x);
    let ny = y;
    if (y > 0.999) ny = 1 + 0.14 * x + (0.022 * Math.sin(a * 11) + 0.012 * Math.sin(a * 23 + 1)) * r ** 6;
    else ny = y * (1 + 0.14 * x * y);
    p.setXYZ(i, x, ny, z * 0.84);
  }
  g.computeVertexNormals();
  return g;
};

// natural (uncut) hair: thick at the root, tapering smoothly to a fine point, gently curved
const hairGeo = () => {
  const g = new THREE.CylinderGeometry(1, 1, 1, 14, 40, false);
  g.translate(0, 0.5, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const a = Math.atan2(p.getZ(i), p.getX(i));
    // root bulge -> long taper -> needle tip
    const taper = Math.pow(Math.max(0, 1 - y), 0.75) * (1 + 0.12 * Math.exp(-y * 18)) + 0.015;
    const ridge = 1 + 0.04 * Math.max(0, Math.sin(y * 70 + a * 0.5));
    p.setX(i, p.getX(i) * taper * ridge + 0.32 * y * y + 0.04 * Math.sin(y * 5));
    p.setZ(i, p.getZ(i) * taper * ridge + 0.06 * y * y);
  }
  g.computeVertexNormals();
  return g;
};

export type HairField = {x0: number; z0: number; w: number; d: number; n: number; seed: number};
export type FieldP = {
  t: number;
  cx: number; // world x of the field centre
  razor?: number; // razor sweep progress 0..1 along +z (−1 = none)
  red?: number;
  strawberry?: number;
  wet?: number;
  water?: number; // warm-water level 0..1
  cream?: number; // cream coat 0..1
  soft?: number; // hair softening (bend) 0..1
  wipe?: number; // spatula wipe 0..1 (hair + cream removed behind it)
  pus?: number;
  long?: boolean; // unshaved long hairs everywhere
  blade?: number; // new blade fly-by 0..1
  creamCol?: string; // cream coat tint (default icy blue)
};
const FIELD_W = 22;
// hair positions for one field (shared)
const HAIRS = (() => {
  const a: {x: number; z: number; h: number; r: number; ry: number; tilt: number}[] = [];
  let i = 0;
  while (a.length < 1100) {
    const x = (rr(i * 3 + 1) - 0.5) * FIELD_W, z = -16 + rr(i * 3 + 2) * 26;
    i++;
    // follicles sit in small clusters, sparse in the far distance
    if (rr(i * 7) > 1 - 0.35 * Math.exp(-Math.max(0, -z - 4) / 8) - 0.55) continue;
    a.push({x, z, h: 1.3 + rr(i * 5) * 1.0, r: 0.032 + rr(i * 11) * 0.018, ry: rr(i * 13) * 6.28, tilt: (rr(i * 17) - 0.5) * 0.5});
  }
  return a;
})();
export const razorZ = (u: number) => -12 + 24 * u;
export const wipeRef = {x: -999};

export const Field: React.FC<FieldP> = (P) => {
  const {t, cx} = P;
  const soft = useSoft();
  const G = useMemo(() => {
    const ground = grid(260, 260, (u, v) => {
      const x = -60 + 120 * u, z = -70 + 90 * v;
      return [x, groundH(x, z), z];
    });
    up(ground);
    return {ground, hair: hairGeo(), stub: stubGeo(), cap: new THREE.CylinderGeometry(1, 1, 0.04, 14), dot: new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2)};
  }, []);
  const M = useMemo(
    () => ({
      ground: skinMat(),
      hair: hairMat(),
      cap: new THREE.MeshStandardMaterial({color: '#9A6A48', roughness: 0.7, bumpMap: noiseTex(), bumpScale: 3}),
      bump: new THREE.MeshPhysicalMaterial({color: '#C8281E', roughness: 0.35, clearcoat: 0.6, emissive: '#5A0606', emissiveIntensity: 0.5}),
      pore: new THREE.MeshStandardMaterial({color: '#1A0A06', roughness: 0.9}),
      halo: new THREE.MeshBasicMaterial({color: '#E0402A', transparent: true, opacity: 0.6, depthWrite: false}),
      water: new THREE.MeshPhysicalMaterial({color: '#CDEBF2', roughness: 0.04, transmission: 0.9, thickness: 0.6, ior: 1.33, transparent: true, opacity: 0.28, clearcoat: 1, envMapIntensity: 1.2, depthWrite: false}),
      cream: new THREE.MeshPhysicalMaterial({color: '#9FD4F0', roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04, sheen: 1, sheenColor: new THREE.Color('#6FC8FF'), envMapIntensity: 1.5, specularIntensity: 1, iridescence: 0.25, emissive: '#0A2A40', emissiveIntensity: 0.25}),
      pus: new THREE.MeshPhysicalMaterial({color: '#F3E2A6', roughness: 0.3, clearcoat: 1, emissive: '#3A2A00', emissiveIntensity: 0.2}),
      metal: new THREE.MeshPhysicalMaterial({color: '#E8EEF4', metalness: 1, roughness: 0.12, envMapIntensity: 1.4}),
    }),
    [],
  );
  const cc = P.creamCol ?? '#9FD4F0';
  M.cream.color.set(cc);
  M.cream.sheenColor.set(P.creamCol ? '#FFE08A' : '#6FC8FF');
  M.cream.emissive.set(P.creamCol ? '#3A2400' : '#0A2A40');
  const red = P.red ?? 0;
  M.ground.uniforms.red.value = red;
  M.ground.uniforms.redC.value.set(cx, 0, 2);
  M.ground.uniforms.redR.value = 9;
  M.ground.uniforms.wet.value = P.wet ?? 0;
  M.ground.uniforms.dry.value = 1 - 0.6 * (P.wet ?? 0) - 0.5 * (P.cream ?? 0);
  // instanced hair
  const inst = useMemo(() => {
    const hm = new THREE.InstancedMesh(G.hair, M.hair, HAIRS.length);
    const sm = new THREE.InstancedMesh(G.stub, M.hair, HAIRS.length);
    const cm = new THREE.InstancedMesh(G.cap, M.cap, HAIRS.length);
    hm.frustumCulled = false;
    sm.frustumCulled = false;
    cm.frustumCulled = false;
    return {hm, sm, cm};
  }, [G, M]);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const rz = P.razor ?? -1;
  const rzZ = rz >= 0 ? razorZ(rz) : -99;
  const wipeX = P.wipe !== undefined && P.wipe > 0 ? cx - FIELD_W / 2 - 2 + (FIELD_W + 6) * P.wipe : -999;
  wipeRef.x = wipeX;
  let nc = 0,
    nh = 0,
    ns = 0;
  HAIRS.forEach((h, i) => {
    const x = cx + h.x, z = h.z;
    const y = groundH(x, z) - 0.05;
    const cut = !P.long && (rz < 0 ? true : z < rzZ - 0.4 || z > -12 + 24 * 1.01 ? z < rzZ - 0.4 : false);
    const shaved = !P.long && (rz < 0 || z < rzZ - 0.4);
    const len = shaved ? 0.1 + 0.04 * rr(i) : h.h;
    const bend = (P.soft ?? 0) * (0.35 + 0.25 * rr(i + 3));
    const gone = x < wipeX;
    q.setFromEuler(new THREE.Euler(h.tilt * 0.3 + bend * 1.1 + Math.sin(t * 1.3 + i) * 0.015, h.ry, h.tilt + bend * 0.4));
    m4.compose(V(x, y, z), q, gone ? V(0.0001, 0.0001, 0.0001) : V(h.r * (1 + 0.6 * (P.soft ?? 0) * 0), len, h.r));
    if (gone) return;
    if (shaved) inst.sm.setMatrixAt(ns++, m4);
    else inst.hm.setMatrixAt(nh++, m4);
    if (shaved && !gone && cut !== undefined) {
      const top = V(0, len, 0).applyQuaternion(q).add(V(x, y, z));
      m4.compose(top, q, V(h.r * 0.9, 1, h.r * 0.9));
      inst.cm.setMatrixAt(nc++, m4);
    }
  });
  inst.hm.count = nh;
  inst.sm.count = ns;
  inst.hm.instanceMatrix.needsUpdate = true;
  inst.sm.instanceMatrix.needsUpdate = true;
  inst.cm.count = nc;
  inst.cm.instanceMatrix.needsUpdate = true;
  // inflamed bumps (appear behind the razor)
  const bumps = useMemo(() => Array.from({length: 70}, (_, i) => ({x: (rr(i + 900) - 0.5) * 16, z: -8 + rr(i + 901) * 16, s: 0.07 + rr(i + 902) * 0.08})), []);
  const straw = P.strawberry ?? 0;
  const water = P.water ?? 0;
  const cream = P.cream ?? 0;
  const pus = P.pus ?? 0;
  const blade = P.blade ?? -1;
  return (
    <group>
      <mesh geometry={G.ground} material={M.ground} position={[cx, 0, 0]} />
      <primitive object={inst.hm} />
      <primitive object={inst.sm} />
      <primitive object={inst.cm} />
      {/* red irritated bumps */}
      {red > 0.01 &&
        bumps.map((b, i) => {
          const k = clamp(red * 1.6 - rr(i + 77) * 0.6);
          if (k <= 0) return null;
          const x = cx + b.x, z = b.z;
          return <mesh key={i} geometry={G.dot} material={M.bump} position={[x, groundH(x, z) - 0.02, z]} scale={[b.s * k * 1.4, b.s * k * 0.8, b.s * k * 1.4]} />;
        })}
      {/* strawberry skin: dark plugged pores with red halos */}
      {straw > 0.01 &&
        HAIRS.slice(0, 500).map((h, i) => {
          const x = cx + h.x, z = h.z;
          if (z < -8 || z > 8) return null;
          const y = groundH(x, z);
          return (
            <group key={i} position={[x, y + 0.01, z]}>
              <mesh material={M.pore} rotation={[-Math.PI / 2, 0, 0]} scale={straw * 0.07}>
                <circleGeometry args={[1, 16]} />
              </mesh>
              <mesh material={M.halo} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 0]} scale={straw * (0.17 + 0.06 * rr(i))}>
                <circleGeometry args={[1, 20]} />
              </mesh>
            </group>
          );
        })}
      {/* warm water flood + bubbles + steam */}
      {water > 0.01 && (
        <>
          <mesh material={M.water} position={[cx, -0.2 + water * 1.3 + Math.sin(t * 2) * 0.03, -2]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={6}>
            <planeGeometry args={[40, 40, 80, 80]} />
          </mesh>
          {Array.from({length: 40}, (_, i) => {
            const age = (t * 0.4 + rr(i + 50)) % 1;
            const s = 0.05 + rr(i + 51) * 0.1;
            return (
              <mesh key={i} position={[cx + (rr(i + 52) - 0.5) * 12, -0.1 + age * water * 1.3, -6 + rr(i + 53) * 12]} scale={s} material={M.water}>
                <sphereGeometry args={[1, 12, 8]} />
              </mesh>
            );
          })}
          {Array.from({length: 18}, (_, i) => {
            const age = (t * 0.15 + rr(i + 60)) % 1;
            return (
              <sprite key={i} position={[cx + (rr(i + 61) - 0.5) * 14, water * 1.3 + age * 5, -4 + rr(i + 62) * 8]} scale={[2 + age * 3, 2 + age * 3, 1]}>
                <spriteMaterial map={soft} color="#FFF4EA" transparent opacity={0.18 * water * Math.sin(Math.PI * age)} depthWrite={false} />
              </sprite>
            );
          })}
        </>
      )}
      {/* cream coat: thick glossy blobs at the hair bases, removed behind the spatula */}
      {cream > 0.01 && <Cream cx={cx} k={cream} wipeX={wipeX} t={t} mat={M.cream} />}
      {/* pustule: inflamed papule rising out of the skin, creamy whitehead at the top, red flush fading into the skin */}
      {pus > 0.01 && <Pustule x={cx + 0.6} z={1.5} k={pus} t={t} />}
      {/* new blade fly-by: bright single blade with a light streak */}
      {blade >= 0 && blade <= 1 && (
        <group position={[cx - 9 + 18 * blade, 2.2 + Math.sin(blade * Math.PI) * 0.8, 0.5]} rotation={[0.3, 0.6, -0.25]}>
          <mesh material={M.metal}>
            <boxGeometry args={[4.2, 0.04, 1.2]} />
          </mesh>
          <sprite position={[0.4, 0.1, 0.6]} scale={[3, 0.5, 1]}>
            <spriteMaterial map={soft} color="#FFFFFF" transparent opacity={0.6 * Math.sin(Math.PI * blade)} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        </group>
      )}
    </group>
  );
};

const Pustule: React.FC<{x: number; z: number; k: number; t: number}> = ({x, z, k}) => {
  const soft = useSoft();
  const g = useMemo(() => {
    const H = (r: number) => 0.5 * Math.exp(-((r / 0.78) ** 2.6)) + 0.13 * Math.sqrt(Math.max(0, 1 - (r / 0.34) ** 2));
    const geo = grid(96, 48, (u, v) => {
      const a = u * Math.PI * 2, r = 1.25 * v;
      const wob = 1 + 0.05 * Math.sin(a * 3) + 0.03 * Math.sin(a * 7);
      const rr_ = r * wob;
      return [Math.cos(a) * rr_, H(r) - 0.14 + (fbm(Math.cos(a) * r * 3, Math.sin(a) * r * 3, 5, 3) - 0.5) * 0.02, Math.sin(a) * rr_];
    });
    up(geo);
    const pos = geo.attributes.position;
    const col = new Float32Array(pos.count * 3);
    const skin = new THREE.Color('#DDA286'), red = new THREE.Color('#CC4A38'), head = new THREE.Color('#F2DFA8'), c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const r = Math.hypot(pos.getX(i), pos.getZ(i));
      c.copy(skin).lerp(red, ss(0.8, 0.3, r) * 0.85);
      c.lerp(head, ss(0.36, 0.12, r) * 0.95);
      col.set([c.r, c.g, c.b], i * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return geo;
  }, []);
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.3, bumpMap: noiseTex(), bumpScale: 1.2}), []);
  const y = groundH(x, z) - 0.04;
  return (
    <group position={[x, y, z]} scale={0.5}>
      <mesh geometry={g} material={mat} scale={[1, k, 1]} />
      {/* tiny hair stub at the follicle opening */}
      <mesh position={[0.05, 0.72 * k, 0.02]} rotation={[0, 0, 0.25]}>
        <cylinderGeometry args={[0.025, 0.03, 0.12, 10]} />
        <meshStandardMaterial color="#2B1A12" roughness={0.5} />
      </mesh>
    </group>
  );
};

// cream coat as a lumpy height-field sheet with soft edges
const Cream: React.FC<{cx: number; k: number; wipeX: number; t: number; mat: THREE.Material}> = ({cx, k, wipeX, mat}) => {
  const g = useMemo(() => {
    const geo = grid(200, 160, (u, v) => {
      const x = -11 + 22 * u, z = -9 + 17 * v;
      const r = Math.hypot(x / 10.5, z / 8.5);
      const edge = 1 - ss(0.75, 1.0, r);
      const h = (0.35 + 0.45 * fbm(x * 0.6, z * 0.6, 2.2, 4)) * edge;
      return [x, groundH(cx + x, z) + h, z];
    });
    up(geo);
    return geo;
  }, [cx]);
  const sx = Math.max(0.001, k);
  // clip what lies left of the spatula with a clipping plane
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(1, 0, 0), 0), []);
  plane.constant = -wipeX;
  (mat as THREE.MeshPhysicalMaterial).clippingPlanes = wipeX > -900 ? [plane] : [];
  return <mesh geometry={g} material={mat} position={[cx, -0.35 * (1 - k), 0]} scale={[1, sx, 1]} />;
};

/* ================= giant razor ================= */
export const Razor: React.FC<{p: V3; r: V3; s?: number}> = ({p, r, s = 1}) => {
  const G = useMemo(() => {
    // cartridge housing: rounded-rect profile extruded across the width, bevelled
    const sh = new THREE.Shape();
    const w = 1.25, h0 = 0.08, h1 = 0.62, rad = 0.26;
    sh.moveTo(-w + rad, h0);
    sh.lineTo(w - rad, h0);
    sh.quadraticCurveTo(w, h0, w, h0 + rad);
    sh.lineTo(w - 0.1, h1 - rad);
    sh.quadraticCurveTo(w - 0.15, h1, w - 0.1 - rad, h1);
    sh.lineTo(-w + 0.1 + rad, h1);
    sh.quadraticCurveTo(-w + 0.15, h1, -w + 0.1, h1 - rad);
    sh.lineTo(-w, h0 + rad);
    sh.quadraticCurveTo(-w, h0, -w + rad, h0);
    const house = new THREE.ExtrudeGeometry(sh, {depth: 8.4, bevelEnabled: true, bevelThickness: 0.22, bevelSize: 0.12, bevelSegments: 6, curveSegments: 10});
    house.translate(0, 0, -4.2);
    house.rotateY(Math.PI / 2);
    // comb guard: fine ribs along the front edge
    const ribs: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 70; i++) ribs.push(put(new THREE.BoxGeometry(0.05, 0.08, 0.22), [-4.1 + i * 0.119, 0.06, -1.0]));
    const neck = tubeR([[0, 0.55, 0.4], [0, 0.95, 1.4], [0, 1.45, 2.4]], (u) => 0.34 + 0.08 * u, 24, 18);
    const handle = tubeR([[0, 1.35, 2.2], [0, 1.9, 4.2], [0, 2.3, 7], [0, 2.45, 10], [0, 2.35, 12.6]], (u) => 0.5 + 0.16 * Math.sin(u * Math.PI * 1.15) - 0.1 * Math.exp(-(((u - 0.3) / 0.1) ** 2)), 80, 28);
    const grip = tubeR([[0, 2.0, 4.8], [0, 2.3, 7], [0, 2.42, 9]], (u) => 0.62 + 0.06 * Math.sin(u * Math.PI), 50, 28);
    return {house, ribs: merge(ribs), neck, handle, grip};
  }, []);
  const M = useMemo(
    () => ({
      shell: new THREE.MeshPhysicalMaterial({color: '#9CC6E4', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.9}),
      dark: new THREE.MeshPhysicalMaterial({color: '#1C2630', roughness: 0.35, clearcoat: 0.6}),
      chrome: new THREE.MeshPhysicalMaterial({color: '#EEF3F7', metalness: 1, roughness: 0.08, envMapIntensity: 1.6}),
      blade: new THREE.MeshPhysicalMaterial({color: '#F4F8FB', metalness: 1, roughness: 0.05, envMapIntensity: 2}),
      strip: new THREE.MeshPhysicalMaterial({color: '#8FE0C8', roughness: 0.15, transmission: 0.4, thickness: 0.3, clearcoat: 1}),
      grip: new THREE.MeshPhysicalMaterial({color: '#F2F5F8', roughness: 0.6, sheen: 0.6, bumpMap: noiseTex(), bumpScale: 2}),
    }),
    [],
  );
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh geometry={G.house} material={M.shell} />
      {/* recessed blade bay + 3 razor-sharp blades with bright edges */}
      <mesh material={M.dark} position={[0, 0.07, 0.05]}>
        <boxGeometry args={[8.4, 0.04, 1.55]} />
      </mesh>
      {[-0.45, 0.05, 0.55].map((z, i) => (
        <mesh key={i} material={M.blade} position={[0, 0.045, z]} rotation={[0.12, 0, 0]}>
          <boxGeometry args={[8.3, 0.018, 0.2]} />
        </mesh>
      ))}
      <mesh geometry={G.ribs} material={M.shell} />
      {/* aloe lubricating strip */}
      <mesh material={M.strip} position={[0, 0.12, 0.95]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.17, 8.0, 8, 20]} />
      </mesh>
      <mesh material={M.chrome} position={[0, 0.66, 0]}>
        <boxGeometry args={[7.6, 0.04, 0.34]} />
      </mesh>
      <mesh material={M.strip} visible={false}>
        <capsuleGeometry args={[0.17, 8.0, 8, 20]} />
      </mesh>
      {/* chrome end clips */}
      {[-4.15, 4.15].map((x) => (
        <mesh key={x} material={M.chrome} position={[x, 0.35, 0]}>
          <boxGeometry args={[0.14, 0.62, 2.7]} />
        </mesh>
      ))}
      <mesh geometry={G.neck} material={M.chrome} />
      <mesh geometry={G.handle} material={M.shell} />
      <mesh geometry={G.grip} material={M.grip} />
      <mesh material={M.chrome} position={[0, 2.35, 12.7]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.32, 0.06, 12, 32]} />
      </mesh>
    </group>
  );
};

/* ================= skin cross-section block (scraping) ================= */
export const SEC_X = 60;
const secMat = () =>
  new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {scrapeX: {value: -99}},
    vertexShader: VS,
    fragmentShader: `uniform float scrapeX; varying vec3 vN; varying vec3 vV; varying vec3 vO;
${NOISE_GLSL}
${WORLEY}
void main(){
  vec3 p=vO-vec3(${SEC_X.toFixed(1)},0.0,0.0);
  float nz=snoise(vO*2.5)*0.5+0.5, nz2=snoise(vO*12.0)*0.5+0.5;
  float top=0.0;
  float d=top-p.y;
  float sc=mix(0.32,0.09,step(p.x,scrapeX)); // stratum corneum gets thinner where the razor passed
  // corneum: stacked pale flakes
  vec3 cor=vec3(0.86,0.66,0.52)*(0.85+0.2*sin(p.y*120.0+nz*3.0));
  // living epidermis: packed cells
  vec2 we=wor(vec3(p.xy*7.0,1.0));
  vec3 epi=vec3(0.82,0.5,0.42)*(0.8+0.25*smoothstep(0.0,0.3,we.y-we.x));
  epi=mix(epi,vec3(0.5,0.22,0.2),smoothstep(0.1,0.0,we.y-we.x)*0.6);
  // dermis: pink collagen fibres + capillary loops
  vec3 der=vec3(0.86,0.42,0.42)*(0.75+0.3*nz2)*(0.85+0.15*sin(p.x*40.0+p.y*14.0+nz*6.0));
  float cap=smoothstep(0.06,0.0,abs(fract(p.x*0.45+0.1*sin(p.y*3.0))-0.5)-0.43)*step(0.9,d)*step(d,2.6);
  der=mix(der,vec3(0.75,0.06,0.08),cap*0.85);
  // fat
  vec2 wf=wor(vec3(p.xy*2.2,4.0));
  vec3 fat=vec3(0.95,0.78,0.38)*(0.8+0.25*smoothstep(0.0,0.5,wf.y-wf.x));
  fat=mix(fat,vec3(0.98,0.88,0.7),smoothstep(0.08,0.0,wf.y-wf.x));
  float wav=0.12*sin(p.x*2.6)+0.05*nz;
  vec3 c=cor;
  c=mix(c,epi,smoothstep(sc,sc+0.03,d));
  c=mix(c,der,smoothstep(0.9+wav,0.95+wav,d));
  c=mix(c,fat,smoothstep(3.0+wav,3.1+wav,d));
  vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n;
  float dif=0.6+0.4*max(dot(n,normalize(vec3(0.3,0.6,0.8))),0.0);
  gl_FragColor=vec4(c*dif,1.0);
}`,
  });
export const secPt = (k: 'cor' | 'hair' | 'tip' | 'der') => {
  if (k === 'cor') return V(SEC_X - 1.5, -0.1, 3.0);
  if (k === 'der') return V(SEC_X + 2.5, -1.8, 3.0);
  if (k === 'tip') return V(SEC_X + 0.8, 0.28, 0.0);
  return V(SEC_X + 0.8, -1.2, 3.0);
};
export const Section: React.FC<{t: number; scrape: number; flakes: number; t0: number; fray: number}> = ({t, scrape, flakes, t0, fray}) => {
  const G = useMemo(() => {
    const top = grid(160, 60, (u, v) => {
      const x = -6 + 12 * u, z = -3 + 6 * v;
      return [SEC_X + x, (fbm(x * 0.9, z * 0.9, 1.5, 3) - 0.5) * 0.06, z];
    });
    up(top);
    const front = grid(160, 80, (u, v) => [SEC_X - 6 + 12 * u, -4.5 * v, 3]);
    const side = grid(60, 80, (u, v) => [SEC_X + 6, -4.5 * v, -3 + 6 * u]);
    // hair shaft + follicle through the section (cut flush, stub only)
    const hair = merge([put(stubGeo(), [SEC_X + 0.8, -3.3, 2.6], [0, 0, 0.05], [0.26, 3.6, 0.26])]);
    const bulb = put(new THREE.SphereGeometry(1, 24, 16), [SEC_X + 0.72, -3.4, 2.6], [0, 0, 0], [0.42, 0.55, 0.42]);
    // cut end: short keratin fibrils splaying out only at the rim of the blunt cut (same colour as the shaft)
    const fib: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + rr(i + 200) * 0.2, r = 0.14 + rr(i + 201) * 0.01;
      const len = 0.02 + rr(i + 202) * 0.035;
      const tilt = 0.2 + rr(i + 203) * 0.4;
      const cx = SEC_X + 0.8 + r * Math.cos(a), cz = r * Math.sin(a);
      fib.push(put(new THREE.ConeGeometry(0.008, 1, 4), [cx + Math.cos(a) * Math.sin(tilt) * len * 0.5, 0.545 + Math.cos(tilt) * len * 0.5, cz + Math.sin(a) * Math.sin(tilt) * len * 0.5], [Math.sin(a) * tilt, 0, -Math.cos(a) * tilt], [1, len, 1]));
    }
    return {top, front, side, hair, bulb, fib: merge(fib), cut: cutStubGeo()};
  }, []);
  const M = useMemo(() => ({sec: secMat(), top: skinMat(), hair: hairMat(), cut: (() => { const tx = cuticleTex(); const side = new THREE.MeshPhysicalMaterial({map: tx, bumpMap: tx, bumpScale: 3, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2, sheen: 0.6, sheenColor: new THREE.Color('#C08860'), envMapIntensity: 1}); const face = new THREE.MeshStandardMaterial({color: '#5A3624', roughness: 0.9, bumpMap: noiseTex(), bumpScale: 4}); return [side, face, face]; })(),
    stub: new THREE.MeshPhysicalMaterial({color: '#4A2A1A', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.15, sheen: 0.8, sheenColor: new THREE.Color('#B07850'), envMapIntensity: 1.1, transmission: 0.08, thickness: 0.3}), bulb: new THREE.MeshPhysicalMaterial({color: '#5A2A1A', roughness: 0.4, clearcoat: 0.4}), fib: new THREE.MeshPhysicalMaterial({color: '#3A2418', roughness: 0.35, clearcoat: 0.5}), flake: new THREE.MeshPhysicalMaterial({color: '#EBCDB4', roughness: 0.6, sheen: 0.5, side: THREE.DoubleSide, transparent: true})}), []);
  const sx = -6 + 12 * scrape;
  M.sec.uniforms.scrapeX.value = scrape > 0 ? sx : -99;
  return (
    <group>
      <mesh geometry={G.top} material={M.top} />
      <mesh geometry={G.front} material={M.sec} />
      <mesh geometry={G.side} material={M.sec} />
      <mesh geometry={G.hair} material={M.hair} />
      <mesh geometry={G.bulb} material={M.bulb} />
      {/* the cut stub for the close-up: glossy keratin shaft, blunt flat cut, cortex + medulla visible on the face */}
      <mesh geometry={G.cut} material={M.cut} position={[SEC_X + 0.8, -0.05, 0]} scale={[0.15, 0.58, 0.15]} rotation={[0, 0.5, 0]} />
      {/* razor scraping along x */}
      {scrape > 0 && scrape < 1.05 && <Razor p={[SEC_X + sx, 0.05, 0]} r={[0, -Math.PI / 2, 0]} s={0.55} />}
      {/* corneum flakes flying off behind the razor */}
      {flakes > 0.01 &&
        Array.from({length: 60}, (_, i) => {
          const age = ((t - t0) * 0.5 + rr(i + 300)) % 1;
          const x0 = -5 + rr(i + 301) * 10;
          if (x0 > sx) return null;
          const p: V3 = [SEC_X + x0 + age * 1.5, 0.05 + age * 2.4 - age * age * 1.2, -2.5 + rr(i + 302) * 5 + age * 0.6];
          const s = 0.12 + rr(i + 303) * 0.18;
          return (
            <mesh key={i} position={p} rotation={[t * (1 + rr(i)) * 3, t * 2 + i, 0.4]} scale={[s, s * 0.8, s]} material={M.flake}>
              <circleGeometry args={[1, 7]} />
            </mesh>
          );
        })}
    </group>
  );
};

/* ================= gag: wire brush on tight denim ================= */
export const GAG_X = 120;
const denimMat = () =>
  new THREE.ShaderMaterial({
    vertexShader: VS,
    uniforms: {heat: {value: 0}},
    fragmentShader: `uniform float heat; varying vec3 vN; varying vec3 vV; varying vec3 vO;
${NOISE_GLSL}
void main(){
  vec2 p=vO.xz*14.0;
  float tw=sin((p.x+p.y)*3.14159)*0.5+0.5;
  float weft=sin(p.x*1.0-p.y*1.0)*0.5+0.5;
  float nz=snoise(vO*6.0)*0.5+0.5;
  vec3 c=mix(vec3(0.12,0.2,0.38),vec3(0.38,0.5,0.7),tw*0.6+0.25*nz);
  c=mix(c,vec3(0.85,0.88,0.92),smoothstep(0.82,0.98,weft)*0.25);
  c=mix(c,vec3(0.9,0.35,0.15),heat*smoothstep(1.6,0.0,abs(vO.z))*0.25);
  vec3 n=normalize(vN);
  float dif=0.6+0.4*max(dot(n,normalize(vec3(0.3,0.9,0.4))),0.0);
  gl_FragColor=vec4(c*dif,1.0);
}`,
  });
export const gagPt = () => V(GAG_X, 0.6, 0);
export const Gag: React.FC<{t: number; rub: number}> = ({t, rub}) => {
  const soft = useSoft();
  const G = useMemo(() => {
    const cloth = grid(140, 140, (u, v) => {
      const x = -8 + 16 * u, z = -8 + 16 * v;
      return [GAG_X + x, 0.12 * Math.sin(x * 0.7 + z * 0.3) + (fbm(x * 0.5, z * 0.5, 2, 3) - 0.5) * 0.3, z];
    });
    up(cloth);
    const br: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 280; i++) {
      const x = -2.6 + (i % 28) * 0.19 + (rr(i) - 0.5) * 0.04, z = -0.6 + Math.floor(i / 28) * 0.13;
      br.push(put(new THREE.CylinderGeometry(0.012, 0.012, 1, 4), [x, -0.45, z], [(rr(i + 1) - 0.5) * 0.15, 0, (rr(i + 2) - 0.5) * 0.15], [1, 0.9, 1]));
    }
    return {cloth, bristle: merge(br)};
  }, []);
  const M = useMemo(() => ({denim: denimMat(), wood: new THREE.MeshPhysicalMaterial({color: '#9A6236', roughness: 0.55, clearcoat: 0.3, bumpMap: noiseTex(), bumpScale: 2}), steel: new THREE.MeshPhysicalMaterial({color: '#C8CDD2', metalness: 1, roughness: 0.25, envMapIntensity: 1.2})}), []);
  M.denim.uniforms.heat.value = rub;
  const bx = Math.sin(t * 9) * 1.6 * rub;
  return (
    <group>
      <mesh geometry={G.cloth} material={M.denim} />
      <group position={[GAG_X + bx, 1.0, 0]} rotation={[0, 0.25, Math.sin(t * 9) * 0.06 * rub]}>
        <mesh material={M.wood} position={[0, 0.05, 0]}>
          <boxGeometry args={[5.6, 0.5, 1.6]} />
        </mesh>
        <mesh material={M.wood} position={[3.9, 0.4, 0]} rotation={[0, 0, 0.18]}>
          <boxGeometry args={[3.4, 0.35, 0.8]} />
        </mesh>
        <mesh geometry={G.bristle} material={M.steel} />
      </group>
      {/* lint fibres + tiny sparks kicked up */}
      {Array.from({length: 26}, (_, i) => {
        const age = (t * 0.9 + rr(i + 500)) % 1;
        return (
          <sprite key={i} position={[GAG_X + bx + (rr(i + 501) - 0.5) * 5, 0.2 + age * 1.6, (rr(i + 502) - 0.5) * 2 + age]} scale={[0.25, 0.25, 1]}>
            <spriteMaterial map={soft} color={i % 3 ? '#C9D6F0' : '#FFB070'} transparent opacity={0.7 * rub * (1 - age)} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        );
      })}
    </group>
  );
};

/* ================= mascots: glossy skin-cell soldiers ================= */
export type Mood = 'panic' | 'tired';
export const Cell: React.FC<{p: V3; s?: number; t: number; mood: Mood; i: number; fan?: boolean; lying?: number; flag?: boolean}> = ({p, s = 1, t, mood, i, fan = true, lying = 0, flag = false}) => {
  const M = useMemo(
    () => ({
      body: new THREE.MeshPhysicalMaterial({color: '#F4CDB6', roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: 0.12, sheen: 0.7, sheenColor: new THREE.Color('#FFC2B0'), transmission: 0.12, thickness: 0.6, envMapIntensity: 0.8}),
      flush: new THREE.MeshBasicMaterial({color: '#FF5A4A', transparent: true, opacity: 0.45, depthWrite: false}),
      eyeW: new THREE.MeshPhysicalMaterial({color: '#FFFFFF', roughness: 0.15, clearcoat: 1}),
      eyeB: new THREE.MeshStandardMaterial({color: '#1A0E0A', roughness: 0.2}),
      brow: new THREE.MeshStandardMaterial({color: '#5A2A1A', roughness: 0.5}),
      mouth: new THREE.MeshStandardMaterial({color: '#5A1010', roughness: 0.4}),
      band: new THREE.MeshPhysicalMaterial({color: '#D21E2A', roughness: 0.55, sheen: 0.6, sheenColor: new THREE.Color('#FF7A80')}),
      sweat: new THREE.MeshPhysicalMaterial({color: '#BFE8FF', roughness: 0.05, transmission: 0.6, thickness: 0.2, clearcoat: 1, transparent: true, opacity: 0.85}),
      fan: new THREE.MeshPhysicalMaterial({color: '#F2E2C0', roughness: 0.7, side: THREE.DoubleSide, sheen: 0.3}),
      stick: new THREE.MeshStandardMaterial({color: '#9A6A3A', roughness: 0.6}),
      flag: new THREE.MeshPhysicalMaterial({color: '#FAFAF5', roughness: 0.8, side: THREE.DoubleSide, sheen: 0.4}),
    }),
    [],
  );
  const panic = mood === 'panic';
  const hop = panic ? Math.abs(Math.sin(t * 7 + i * 1.7)) * 0.18 : 0;
  const squish = panic ? 1 + 0.06 * Math.sin(t * 14 + i) : 1 + 0.02 * Math.sin(t * 2 + i);
  const blink = panic ? 1 : 0.35 + 0.1 * Math.sin(t * 1.3 + i);
  const flagG = useMemo(() => new THREE.PlaneGeometry(0.9, 0.6, 16, 10), []);
  if (flag) {
    const pa = flagG.attributes.position;
    for (let k = 0; k < pa.count; k++) {
      const x = pa.getX(k) + 0.45;
      pa.setZ(k, Math.sin(x * 5 - t * 7) * 0.08 * x);
    }
    pa.needsUpdate = true;
    flagG.computeVertexNormals();
  }
  const fanA = Math.sin(t * 16 + i * 2) * 0.6;
  return (
    <group position={[p[0], p[1] + hop, p[2]]} scale={s} rotation={[lying * -1.25, 0, lying * 0.15 * (i % 2 ? 1 : -1)]}>
      <group scale={[1 / Math.sqrt(squish), squish, 1 / Math.sqrt(squish)]} position={[0, 0.5, 0]}>
        <mesh material={M.body}>
          <sphereGeometry args={[0.5, 48, 32]} />
        </mesh>
        {/* heat flush on the cheeks */}
        {[-1, 1].map((sd) => (
          <mesh key={sd} material={M.flush} position={[sd * 0.24, -0.03, 0.42]} scale={[0.11, 0.06, 0.02]}>
            <sphereGeometry args={[1, 16, 10]} />
          </mesh>
        ))}
        {/* eyes */}
        {[-1, 1].map((sd) => (
          <group key={sd} position={[sd * 0.15, 0.1, 0.43]}>
            <mesh material={M.eyeW} scale={[0.1, 0.12 * blink + 0.01, 0.06]}>
              <sphereGeometry args={[1, 20, 14]} />
            </mesh>
            <mesh material={M.eyeB} position={[0, panic ? 0.01 : -0.02, 0.05]} scale={panic ? 0.035 : 0.045}>
              <sphereGeometry args={[1, 14, 10]} />
            </mesh>
            {/* brows: panic = raised & slanted up in the middle, tired = drooping */}
            <mesh material={M.brow} position={[sd * 0.01, 0.2 + (panic ? 0.03 : -0.02), 0.03]} rotation={[0, 0, sd * (panic ? -0.45 : 0.35)]}>
              <capsuleGeometry args={[0.02, 0.12, 4, 8]} />
            </mesh>
            {!panic && (
              <mesh material={M.body} position={[0, 0.06, 0.01]} scale={[0.11, 0.07, 0.07]}>
                <sphereGeometry args={[1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
              </mesh>
            )}
          </group>
        ))}
        {/* mouth: open "O" when panicking, flat when tired */}
        <mesh material={M.mouth} position={[0, -0.14, 0.45]} scale={panic ? [0.075, 0.06 + 0.02 * Math.sin(t * 12 + i), 0.03] : [0.08, 0.015, 0.02]}>
          <sphereGeometry args={[1, 16, 10]} />
        </mesh>
        {/* red soldier headband */}
        <mesh material={M.band} position={[0, 0.27, 0]} rotation={[Math.PI / 2 + 0.12, 0, 0]}>
          <torusGeometry args={[0.43, 0.05, 10, 40]} />
        </mesh>
        <mesh material={M.band} position={[-0.3, 0.3, -0.32]} rotation={[0.4, 0.5, 0.8 + Math.sin(t * 6 + i) * 0.3]}>
          <boxGeometry args={[0.06, 0.32, 0.02]} />
        </mesh>
        {/* sweat drops sliding off */}
        {panic &&
          [0, 1].map((k) => {
            const age = (t * 0.9 + k * 0.5 + i * 0.3) % 1;
            return (
              <mesh key={k} material={M.sweat} position={[(k ? 0.36 : -0.3), 0.32 - age * 0.6, 0.3 - age * 0.05]} scale={[0.04, 0.06, 0.04]}>
                <sphereGeometry args={[1, 12, 8]} />
              </mesh>
            );
          })}
        {/* stubby arm + hand fan */}
        {fan && (
          <group position={[0.42, 0.0, 0.2]} rotation={[0, 0, -0.6 + fanA * 0.4]}>
            <mesh material={M.body} position={[0.08, 0.08, 0]} rotation={[0, 0, -0.7]}>
              <capsuleGeometry args={[0.06, 0.18, 6, 10]} />
            </mesh>
            <group position={[0.18, 0.28, 0.05]} rotation={[0, 0.4 + fanA, 0]}>
              <mesh material={M.stick} position={[0, -0.05, 0]}>
                <cylinderGeometry args={[0.012, 0.012, 0.22, 6]} />
              </mesh>
              <mesh material={M.fan} position={[0, 0.06, 0]}>
                <circleGeometry args={[0.24, 20, 0.2, Math.PI - 0.4]} />
              </mesh>
            </group>
          </group>
        )}
        {flag && (
          <group position={[0.4, 0.1, 0.15]} rotation={[0, 0, -0.25 + Math.sin(t * 2.4) * 0.25]}>
            <mesh material={M.stick} position={[0, 0.5, 0]}>
              <cylinderGeometry args={[0.015, 0.015, 1.1, 6]} />
            </mesh>
            <mesh geometry={flagG} material={M.flag} position={[0.46, 0.8, 0]} />
          </group>
        )}
      </group>
    </group>
  );
};

/* ================= battle chamber: under the leaking roof ================= */
export const BAT_X = 180;
export const Battle: React.FC<{t: number; heat: number}> = ({t, heat}) => {
  const soft = useSoft();
  const G = useMemo(() => {
    const floor = grid(140, 100, (u, v) => {
      const x = -9 + 18 * u, z = -6 + 10 * v;
      return [BAT_X + x, (fbm(x * 0.6, z * 0.6, 4, 3) - 0.5) * 0.4, z];
    });
    up(floor);
    // ceiling = underside of the skin barrier with holes
    const roof = grid(140, 100, (u, v) => {
      const x = -9 + 18 * u, z = -6 + 10 * v;
      return [BAT_X + x, 4.2 + (fbm(x * 0.4, z * 0.4, 9, 3) - 0.5) * 0.6, z];
    });
    roof.computeVertexNormals();
    return {floor, roof};
  }, []);
  const M = useMemo(
    () => ({
      floor: new THREE.MeshPhysicalMaterial({color: '#B8404A', roughness: 0.45, clearcoat: 0.4, sheen: 0.6, sheenColor: new THREE.Color('#FF8A8A'), bumpMap: noiseTex(), bumpScale: 3, envMapIntensity: 0.5}),
      roof: new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        transparent: true,
        uniforms: {heat: {value: 0}},
        vertexShader: VS,
        fragmentShader: `uniform float heat; varying vec3 vN; varying vec3 vV; varying vec3 vO;
${NOISE_GLSL}
${WORLEY}
void main(){
  vec2 w=wor(vec3(vO.xz*0.6,2.0));
  float hole=smoothstep(0.24,0.16,w.x);
  if(hole>0.5) discard;
  float nz=snoise(vO*2.0)*0.5+0.5;
  vec3 c=vec3(0.55,0.2,0.18)*(0.7+0.4*nz);
  c+=vec3(1.0,0.55,0.15)*smoothstep(0.4,0.24,w.x)*(0.6+0.6*heat);
  gl_FragColor=vec4(c,1.0);
}`,
      }),
      vessel: new THREE.MeshPhysicalMaterial({color: '#B01020', roughness: 0.3, clearcoat: 0.7, emissive: '#500006', emissiveIntensity: 0.6}),
    }),
    [],
  );
  M.roof.uniforms.heat.value = heat;
  const cells: V3[] = [[BAT_X - 1.6, 0.1, 1.2], [BAT_X - 0.3, 0.05, 2.1], [BAT_X + 1.1, 0.1, 1.3], [BAT_X + 2.2, 0.1, 0.2], [BAT_X - 2.6, 0.1, -0.3]];
  return (
    <group>
      <mesh geometry={G.floor} material={M.floor} />
      <mesh geometry={G.roof} material={M.roof} />
      <mesh material={M.vessel} position={[BAT_X, 0.2, -2.6]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.5, 0.5, 20, 24]} />
      </mesh>
      {cells.map((p, i) => (
        <Cell key={i} p={p} s={1.25 - 0.1 * (i % 3)} t={t} mood="panic" i={i} />
      ))}
      {/* heat beams through the holes + shimmering embers */}
      {Array.from({length: 7}, (_, i) => (
        <sprite key={i} position={[BAT_X - 6 + i * 2 + Math.sin(i) * 0.6, 3.2, -1 + (i % 3)]} scale={[1.6, 3.5, 1]}>
          <spriteMaterial map={soft} color="#FFB050" transparent opacity={(0.2 + 0.15 * Math.sin(t * 3 + i)) * heat} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      ))}
      {Array.from({length: 30}, (_, i) => {
        const age = (t * 0.5 + rr(i + 700)) % 1;
        return (
          <sprite key={`e${i}`} position={[BAT_X + (rr(i + 701) - 0.5) * 12, 4 - age * 4, (rr(i + 702) - 0.5) * 6]} scale={[0.15, 0.15, 1]}>
            <spriteMaterial map={soft} color="#FFC070" transparent opacity={0.8 * heat * Math.sin(Math.PI * age)} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        );
      })}
      <pointLight position={[BAT_X, 3.5, 2]} intensity={40 * heat} distance={14} color="#FF8A3A" />
    </group>
  );
};

/* ================= horizon: palms + kampung house silhouettes, sun ================= */
const palm = (x: number, h: number, lean: number) => {
  const s = new THREE.Shape();
  const g: THREE.BufferGeometry[] = [];
  // trunk as a curved tapered strip
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12;
    pts.push(new THREE.Vector2(x + lean * u * u * h * 0.35, u * h));
  }
  const left = pts.map((p, i) => new THREE.Vector2(p.x - 0.45 * (1 - (i / 12) * 0.5), p.y));
  const right = pts.map((p, i) => new THREE.Vector2(p.x + 0.45 * (1 - (i / 12) * 0.5), p.y)).reverse();
  s.setFromPoints([...left, ...right]);
  g.push(new THREE.ShapeGeometry(s));
  const top = pts[12];
  for (let k = 0; k < 9; k++) {
    const a = -Math.PI * 0.05 + (k / 8) * Math.PI * 1.1;
    const len = h * (0.38 + 0.08 * rr(k + x));
    const fr = new THREE.Shape();
    const ex = top.x + Math.cos(a) * len, ey = top.y + Math.sin(a) * len * 0.45 - len * 0.35 * Math.abs(Math.cos(a));
    const mx = (top.x + ex) / 2, my = Math.max(top.y, ey) + len * 0.18;
    fr.moveTo(top.x, top.y);
    fr.quadraticCurveTo(mx, my + 0.6, ex, ey);
    fr.quadraticCurveTo(mx, my - 0.5, top.x, top.y - 0.3);
    g.push(new THREE.ShapeGeometry(fr));
  }
  return merge(g);
};
const house = (x: number) => {
  const g: THREE.BufferGeometry[] = [];
  const box = (x0: number, y0: number, w: number, h: number) => {
    const s = new THREE.Shape();
    s.moveTo(x0, y0);
    s.lineTo(x0 + w, y0);
    s.lineTo(x0 + w, y0 + h);
    s.lineTo(x0, y0 + h);
    g.push(new THREE.ShapeGeometry(s));
  };
  for (let i = 0; i < 5; i++) box(x - 4 + i * 2, 0, 0.35, 2.2); // stilts
  box(x - 4.4, 2.2, 8.8, 2.6);
  const r = new THREE.Shape();
  r.moveTo(x - 5.6, 4.6);
  r.lineTo(x, 8.2);
  r.lineTo(x + 5.6, 4.6);
  g.push(new THREE.ShapeGeometry(r));
  box(x - 1.2, 2.2, 2.4, 0.4); // steps landing
  return merge(g);
};
export const Horizon: React.FC<{cx: number}> = ({cx}) => {
  const soft = useSoft();
  const g = useMemo(() => merge([palm(-30, 16, -0.5), palm(-22, 19, 0.6), palm(-14, 13, -0.3), palm(18, 18, 0.4), palm(27, 15, -0.6), palm(34, 20, 0.3), house(-2)]), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({color: '#3A1810', transparent: true, opacity: 0.8, fog: false}), []);
  return (
    <group position={[cx, -1.5, -62]}>
      <mesh geometry={g} material={mat} />
      <sprite position={[6, 6, -2]} scale={[34, 34, 1]}>
        <spriteMaterial map={soft} color="#FFD6A0" transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
};

/* ================= bathroom vanity (product scenes) ================= */
export const BATH_X = 300;
const tileMat = () =>
  new THREE.ShaderMaterial({
    vertexShader: VS,
    fragmentShader: `varying vec3 vN; varying vec3 vV; varying vec3 vO;
${NOISE_GLSL}
void main(){
  vec2 p=vec2(vO.x,vO.y)*0.55;
  vec2 f=fract(p); float grout=max(smoothstep(0.035,0.0,f.x),smoothstep(0.035,0.0,f.y))+max(smoothstep(0.965,1.0,f.x),smoothstep(0.965,1.0,f.y));
  float nz=snoise(vec3(floor(p),1.0)*3.1)*0.5+0.5;
  vec3 c=mix(vec3(0.66,0.8,0.68),vec3(0.74,0.86,0.75),nz);
  c*=0.92+0.12*(1.0-length(f-0.5));
  c=mix(c,vec3(0.94,0.95,0.92),clamp(grout,0.0,1.0));
  gl_FragColor=vec4(c,1.0);
}`,
  });
const terrazzoMat = () =>
  new THREE.ShaderMaterial({
    vertexShader: VS,
    fragmentShader: `varying vec3 vN; varying vec3 vV; varying vec3 vO;
${NOISE_GLSL}
${WORLEY}
void main(){
  vec2 w=wor(vec3(vO.xz*2.2,3.0)); vec2 w2=wor(vec3(vO.xz*5.0,7.0));
  vec3 c=vec3(0.93,0.91,0.87);
  float h=fract(sin(dot(floor(vO.xz*2.2+w.x),vec2(12.9,78.2)))*437.5);
  float chip=smoothstep(0.32,0.28,w.x);
  c=mix(c,mix(vec3(0.75,0.55,0.45),vec3(0.55,0.62,0.6),step(0.5,h)),chip*0.7);
  c=mix(c,vec3(0.4,0.4,0.42),smoothstep(0.12,0.1,w2.x)*0.5);
  vec3 v=normalize(vV); vec3 n=normalize(vN);
  float sp=pow(max(dot(n,normalize(normalize(vec3(0.3,1.0,0.5))+v)),0.0),60.0)*0.35;
  gl_FragColor=vec4(c+sp,1.0);
}`,
  });
// leaf / petal helpers for the ingredient float
const centellaLeaf = () => {
  const s = new THREE.Shape();
  for (let i = 0; i <= 40; i++) {
    const a = 0.35 + (i / 40) * (Math.PI * 2 - 0.7);
    const r = 1 + 0.06 * Math.sin(a * 9);
    const p = [Math.cos(a) * r, Math.sin(a) * r];
    if (i === 0) s.moveTo(p[0], p[1]);
    else s.lineTo(p[0], p[1]);
  }
  s.lineTo(0.15, 0);
  return new THREE.ExtrudeGeometry(s, {depth: 0.04, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2});
};
const aloeSlice = () => {
  const s = new THREE.Shape();
  s.moveTo(-1, 0);
  s.quadraticCurveTo(0, 0.9, 1, 0);
  s.quadraticCurveTo(0, -0.25, -1, 0);
  return new THREE.ExtrudeGeometry(s, {depth: 0.35, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3});
};
const rose = () => {
  const g: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4;
    const r = 0.15 + i * 0.045;
    const p = new THREE.SphereGeometry(1, 14, 10, 0, Math.PI, 0, Math.PI * 0.6);
    g.push(put(p, [Math.cos(a) * r * 0.4, 0.1 + i * 0.012, Math.sin(a) * r * 0.4], [-0.3 - i * 0.04, -a, 0], [r * 1.6, r * 1.3, 0.05 + r * 0.25]));
  }
  return merge(g);
};
export const Bath: React.FC<{t: number; prod?: string; prodAspect?: number; razorOut: number; ing: number; splash: number; prodK: number}> = ({t, prod, prodAspect = 1018 / 1143, razorOut, ing, splash, prodK}) => {
  const soft = useSoft();
  const tex = useLoader(THREE.TextureLoader, staticFile(prod ?? 'hanacool/produk.png'));
  tex.colorSpace = THREE.SRGBColorSpace;
  const G = useMemo(() => ({leaf: centellaLeaf(), aloe: aloeSlice(), rose: rose()}), []);
  const M = useMemo(
    () => ({
      tile: tileMat(),
      top: terrazzoMat(),
      mug: new THREE.MeshPhysicalMaterial({color: '#F6F6F2', roughness: 0.25, clearcoat: 0.8}),
      rim: new THREE.MeshPhysicalMaterial({color: '#1E3A8A', roughness: 0.3, clearcoat: 0.8}),
      leaf: new THREE.MeshPhysicalMaterial({color: '#3E9A3A', roughness: 0.45, clearcoat: 0.4, sheen: 0.5}),
      aloe: new THREE.MeshPhysicalMaterial({color: '#9AD88A', roughness: 0.1, transmission: 0.6, thickness: 0.6, clearcoat: 1}),
      rose: new THREE.MeshPhysicalMaterial({color: '#F39AB4', roughness: 0.4, sheen: 0.8, sheenColor: new THREE.Color('#FFD0DC'), side: THREE.DoubleSide}),
      ice: new THREE.MeshPhysicalMaterial({color: '#CFEFFF', roughness: 0.04, transmission: 0.8, thickness: 0.4, clearcoat: 1, transparent: true, opacity: 0.7}),
    }),
    [],
  );
  const ph = 3.9; // product image height in world units
  return (
    <group>
      <mesh material={M.tile} position={[BATH_X, 6, -4]}>
        <planeGeometry args={[40, 20]} />
      </mesh>
      <mesh material={M.top} position={[BATH_X, -0.5, 0]}>
        <boxGeometry args={[40, 1, 10]} />
      </mesh>
      {/* metal-rim enamel mug (props, background) */}
      <group position={[BATH_X - 4.2, 0, -1.6]}>
        <mesh material={M.mug} position={[0, 1, 0]}>
          <cylinderGeometry args={[1, 1, 2, 32, 1, true]} />
        </mesh>
        <mesh material={M.rim} position={[0, 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1, 0.06, 8, 40]} />
        </mesh>
      </group>
      {/* razor tossed aside */}
      <group position={[BATH_X - 2.5 - razorOut * 9, 0.1 + Math.sin(razorOut * Math.PI) * 2.5, 1.5]} rotation={[0, 0.8 + razorOut * 3, razorOut * 2]}>
        <Razor p={[0, 0, 0]} r={[0, 0, 0]} s={0.22} />
      </group>
      {/* product: the user's photo as a billboard (cut-out PNG) */}
      <mesh position={[BATH_X + 0.6, ph / 2 - 0.02 - (1 - prodK) * 1.5, 0.8]} scale={[ph * prodAspect * (0.9 + 0.1 * prodK), ph * (0.9 + 0.1 * prodK), 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={tex} transparent opacity={prodK} toneMapped={false} />
      </mesh>
      {/* contact shadow */}
      <sprite position={[BATH_X + 0.6, 0.02, 0.9]} scale={[ph * prodAspect * 1.6, 0.6, 1]}>
        <spriteMaterial map={soft} color="#203020" transparent opacity={0.35 * prodK} depthWrite={false} />
      </sprite>
      {/* ingredients floating */}
      {ing > 0.01 && (
        <group>
          {[
            [-3.4, 4.4, 1.6, 'leaf'],
            [3.6, 3.2, 1.8, 'leaf'],
            [-3.0, 1.6, 2.4, 'aloe'],
            [3.8, 5.4, 1.2, 'rose'],
            [-2.2, 6.0, 0.8, 'rose'],
            [2.9, 1.2, 2.6, 'aloe'],
          ].map(([x, y, z, k], i) => {
            const kk = clamp(ing * 1.8 - i * 0.12);
            const bob = Math.sin(t * 1.4 + i) * 0.15;
            const geo = k === 'leaf' ? G.leaf : k === 'aloe' ? G.aloe : G.rose;
            const mat = k === 'leaf' ? M.leaf : k === 'aloe' ? M.aloe : M.rose;
            return <mesh key={i} geometry={geo} material={mat} position={[BATH_X + (x as number), (y as number) + bob, z as number]} rotation={[0.5 + t * 0.2 + i, t * 0.4 + i, 0.3]} scale={0.55 * kk} />;
          })}
          {Array.from({length: 22}, (_, i) => {
            const age = (t * 0.25 + rr(i + 800)) % 1;
            return (
              <mesh key={`b${i}`} material={M.ice} position={[BATH_X + (rr(i + 801) - 0.5) * 9, 0.3 + age * 7, 1 + rr(i + 802) * 2]} scale={(0.08 + rr(i + 803) * 0.14) * ing}>
                <sphereGeometry args={[1, 14, 10]} />
              </mesh>
            );
          })}
        </group>
      )}
      {/* ice-blue splash ring on reveal */}
      {splash > 0.01 && splash < 1 &&
        Array.from({length: 46}, (_, i) => {
          const a = rr(i + 910) * Math.PI * 2;
          const sp = 0.6 + 0.9 * rr(i + 911);
          const r = 2.2 + Math.sqrt(splash) * 4.5 * sp;
          const sz = (0.05 + 0.16 * rr(i + 912) ** 2) * (1 - splash * 0.8);
          return (
            <mesh key={`s${i}`} material={M.ice} position={[BATH_X + 0.6 + Math.cos(a) * r, ph / 2 + Math.sin(a) * r * 1.1 + 1.5 * splash * rr(i + 913) - 3 * splash * splash, -0.2 - rr(i + 914)]} scale={[sz, sz * (1 + 1.5 * sp * (1 - splash)), sz]} rotation={[0, 0, a - Math.PI / 2]}>
              <sphereGeometry args={[1, 12, 8]} />
            </mesh>
          );
        })}
    </group>
  );
};
