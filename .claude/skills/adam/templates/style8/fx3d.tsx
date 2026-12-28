// fx3d — material helpers for the Hawa8 3D shots: procedural fbm noise → colour / bump / roughness maps,
// planar-reflection floor (three Reflector under a glossy semi-transparent surface), baked contact AO decal.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';

const hash = (x: number, y: number, s: number) => {
  const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return h - Math.floor(h);
};
const vnoise = (x: number, y: number, s: number) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s);
  const b = hash(xi + 1, yi, s);
  const c = hash(xi, yi + 1, s);
  const d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
export const fbm = (x: number, y: number, s: number, oct = 4) => {
  let v = 0;
  let amp = 0.5;
  let f = 1;
  for (let o = 0; o < oct; o++) {
    v += amp * vnoise(x * f, y * f, s + o * 17);
    amp *= 0.5;
    f *= 2;
  }
  return v;
};
// fill an N×N canvas from a per-pixel function returning [r,g,b] 0..255
export const paint = (n: number, fn: (u: number, v: number) => [number, number, number]) => {
  const c = document.createElement('canvas');
  c.width = n;
  c.height = n;
  const g = c.getContext('2d')!;
  const img = g.createImageData(n, n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const [r, gg, b] = fn(x / n, y / n);
      const k = (y * n + x) * 4;
      img.data[k] = r;
      img.data[k + 1] = gg;
      img.data[k + 2] = b;
      img.data[k + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  return c;
};
export const tex = (c: HTMLCanvasElement, srgb: boolean, rep = 1) => {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep, rep);
  t.anisotropy = 8;
  return t;
};
const gray = (v: number): [number, number, number] => {
  const q = Math.max(0, Math.min(255, v * 255));
  return [q, q, q];
};

/* wood: warped grain rings (colour), grain-depth bump, lacquer wear roughness */
export const woodMaps = (rep = 3) => {
  const grain = (u: number, v: number) => {
    const w = fbm(u * 3, v * 18, 3) * 3.2;
    const r = Math.sin((u * 26 + w) * Math.PI);
    return 0.5 + 0.5 * r;
  };
  const N = 512;
  const color = paint(N, (u, v) => {
    const g = grain(u, v);
    const n = fbm(u * 40, v * 6, 9);
    const k = 0.72 + 0.2 * g + 0.12 * (n - 0.5);
    return [170 * k, 108 * k, 60 * k];
  });
  const bump = paint(N, (u, v) => gray(0.55 * grain(u, v) + 0.45 * fbm(u * 60, v * 8, 5)));
  const rough = paint(N, (u, v) => gray(0.28 + 0.4 * fbm(u * 8, v * 8, 21)));
  return {map: tex(color, true, rep), bumpMap: tex(bump, false, rep), roughnessMap: tex(rough, false, rep)};
};
/* corrugated cardboard: fibres + flute ridges */
export const cardMaps = (seed: number, label?: boolean) => {
  const N = 512;
  const color = paint(N, (u, v) => {
    const n = fbm(u * 50, v * 50, seed);
    const k = 0.9 + 0.18 * (n - 0.5) + 0.04 * Math.sin(v * 140);
    return [196 * k, 146 * k, 92 * k];
  });
  if (label) {
    const g = color.getContext('2d')!;
    g.fillStyle = 'rgba(122,28,38,0.85)';
    g.font = 'bold 300px "Playfair Display", serif';
    g.textAlign = 'center';
    g.fillText('7', 256, 380);
  }
  const bump = paint(N, (u, v) => gray(0.5 + 0.3 * Math.sin(v * Math.PI * 70) + 0.25 * (fbm(u * 90, v * 90, seed + 3) - 0.5)));
  const rough = paint(N, (u, v) => gray(0.78 + 0.2 * fbm(u * 20, v * 20, seed + 7)));
  return {map: tex(color, true), bumpMap: tex(bump, false), roughnessMap: tex(rough, false)};
};
/* brushed metal for the podium ring */
export const brushedMaps = () => {
  const N = 256;
  const bump = paint(N, (u, v) => gray(0.5 + 0.5 * (fbm(u * 2, v * 120, 41, 3) - 0.5)));
  const rough = paint(N, (u, v) => gray(0.18 + 0.25 * fbm(u * 6, v * 6, 43)));
  return {bumpMap: tex(bump, false, 2), roughnessMap: tex(rough, false, 2)};
};
/* lacquered studio floor: subtle noise */
export const floorMaps = () => {
  const N = 512;
  const color = paint(N, (u, v) => {
    const n = fbm(u * 10, v * 10, 51);
    const k = 0.92 + 0.12 * (n - 0.5);
    return [201 * k, 142 * k, 82 * k];
  });
  const bump = paint(N, (u, v) => gray(fbm(u * 40, v * 40, 53)));
  const rough = paint(N, (u, v) => gray(0.15 + 0.35 * fbm(u * 6, v * 6, 55)));
  return {map: tex(color, true, 4), bumpMap: tex(bump, false, 4), roughnessMap: tex(rough, false, 4)};
};

/* planar reflection: a mirror just under a glossy, partly transparent surface */
export const ReflectFloor: React.FC<{size: number; color?: string; opacity?: number; round?: boolean; maps?: ReturnType<typeof floorMaps>; y?: number}> = ({size, color = '#ffffff', opacity = 0.82, round, maps, y = 0}) => {
  const mirror = useMemo(() => {
    const g = round ? new THREE.CircleGeometry(size, 64) : new THREE.PlaneGeometry(size, size);
    const r = new Reflector(g, {textureWidth: 1024, textureHeight: 1024, color: new THREE.Color('#9a8a7a'), clipBias: 0.003});
    r.rotation.x = -Math.PI / 2;
    r.position.y = y - 0.001;
    return r;
  }, [size, round, y]);
  return (
    <>
      <primitive object={mirror} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow>
        {round ? <circleGeometry args={[size, 64]} /> : <planeGeometry args={[size, size]} />}
        <meshPhysicalMaterial color={color} {...(maps ?? {})} bumpScale={0.6} transparent opacity={opacity} clearcoat={1} clearcoatRoughness={0.08} />
      </mesh>
    </>
  );
};

/* baked contact ambient occlusion under an object */
export const ContactAO: React.FC<{w: number; d: number; y?: number; strength?: number; pos?: [number, number]}> = ({w, d, y = 0.002, strength = 0.65, pos = [0, 0]}) => {
  const t = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d')!;
    const gr = g.createRadialGradient(128, 128, 20, 128, 128, 128);
    gr.addColorStop(0, 'rgba(0,0,0,1)');
    gr.addColorStop(0.55, 'rgba(0,0,0,0.55)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[pos[0], y, pos[1]]}>
      <planeGeometry args={[w, d]} />
      <meshBasicMaterial map={t} transparent opacity={strength} depthWrite={false} />
    </mesh>
  );
};

/* fresnel rim + cheap subsurface scattering: light bleeding through the material near grazing angles,
   tinted by the surface albedo (wrap-lighting approximation), plus a thin view-dependent rim. */
export const rimSSS = (rimColor: string, rimStr: number, sssColor: string, sssStr: number) => {
  const rc = new THREE.Color(rimColor);
  const sc = new THREE.Color(sssColor);
  return (sh: {uniforms: Record<string, {value: unknown}>; fragmentShader: string}) => {
    sh.uniforms.rimCol = {value: rc};
    sh.uniforms.sssCol = {value: sc};
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', 'uniform vec3 rimCol;\nuniform vec3 sssCol;\nvoid main() {')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
  float ndv = clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0);
  float fr = pow(1.0 - ndv, 3.0);
  float sss = pow(1.0 - ndv, 1.4) * (0.6 + 0.4 * ndv);
  totalEmissiveRadiance += rimCol * fr * ${rimStr.toFixed(2)};
  totalEmissiveRadiance += sssCol * diffuseColor.rgb * sss * ${sssStr.toFixed(2)};`,
      );
  };
};
