// Macro 3D lips v2: height-field textures (vertical lip furrows, cracks, lifted flakes),
// normal + displacement maps, skin apron, thick torn flake with wet underside and tissue
// strands, wet concave wound, transmissive droplets + vapour, clear serum gel with a
// leading bead, 3D bottle, CGI fingers with pores/prints and thick nails, DOF.
// All assets procedural (own), product label from the user's photo.
import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {BokehPass} from 'three/examples/jsm/postprocessing/BokehPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';

const hash = (x: number, y: number, z = 0) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (t: number) => t * t * (3 - 2 * t);
const vn = (x: number, y: number) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = sm(x - xi);
  const fy = sm(y - yi);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
};
const fbm = (x: number, y: number) => vn(x, y) * 0.55 + vn(x * 2.1, y * 2.1) * 0.28 + vn(x * 4.3, y * 4.3) * 0.17;

/* ================= lip shape ================= */
export const LIP_A = 3.3;
export const lipPoint = (upper: boolean, u: number, v: number, _g = 0, inflate = 0): [number, number, number] => {
  const e = Math.max(0, 1 - u * u);
  const bow = upper ? 1 + 0.17 * Math.exp(-(((Math.abs(u) - 0.17) / 0.09) ** 2)) - 0.13 * Math.exp(-((u / 0.07) ** 2)) : 1;
  const h = (upper ? 1.05 : 1.22) * Math.pow(e, 0.55) * bow + 0.02;
  const tub = upper ? 0.18 * Math.exp(-((u / 0.16) ** 2)) * Math.exp(-(((v - 0.35) / 0.25) ** 2)) : 0.12 * Math.exp(-((u / 0.5) ** 2)) * Math.exp(-(((v - 0.45) / 0.3) ** 2));
  const d = (upper ? 0.95 : 1.25) * Math.pow(e, 0.5) + 0.04;
  const vv = Math.min(v, 1);
  const phi = vv * Math.PI;
  const sy = (1 - Math.cos(phi)) / 2;
  let z = d * Math.pow(Math.sin(phi), 0.72) + tub * Math.pow(e, 2);
  z += inflate * Math.pow(Math.sin(phi), 0.5) + inflate * 0.3;
  const x = LIP_A * u * (1 - 0.05 * sy);
  const corner = -0.12 * u * u;
  let y = (upper ? 1 : -1) * h * sy * (1 + inflate * 0.15) + corner;
  if (v > 1) {
    // skin apron beyond the lip border
    const k = v - 1;
    y += (upper ? 1 : -1) * k * 2.2;
    z = -k * 0.35 + inflate;
  }
  return [x, y, z];
};
const makeGeo = (upper: boolean, inflate: number, u0 = -1, u1 = 1, v0 = 0, v1 = 1, nu = 300, nv = 100, bead?: (u: number) => number) => {
  const pos: number[] = [];
  const uv: number[] = [];
  const uv1: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const u = u0 + ((u1 - u0) * i) / nu;
      const v = v0 + ((v1 - v0) * j) / nv;
      pos.push(...lipPoint(upper, u, v, 0, inflate + (bead ? bead(u) : 0)));
      uv.push((u + 1) / 2, upper ? 0.5 + Math.min(v, 1) / 2 : 0.5 - Math.min(v, 1) / 2);
      uv1.push(i / nu, j / nv);
    }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      const b = a + 1;
      const c = a + nu + 1;
      const d = c + 1;
      if (upper) idx.push(a, c, b, b, c, d);
      else idx.push(a, b, c, b, d, c);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('uv1', new THREE.Float32BufferAttribute(uv1, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

/* ================= texture helpers ================= */
type Maps = {map: THREE.Texture; normal: THREE.Texture; rough: THREE.Texture; disp: THREE.Texture};
const canvasTex = (W: number, H: number, fill: (d: Uint8ClampedArray) => void, srgb: boolean) => {
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d')!;
  const img = ctx.createImageData(W, H);
  fill(img.data);
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
const fromHeight = (W: number, H: number, h: Float32Array, col: Float32Array, rgh: Float32Array, k: number): Maps => {
  let mn = 1e9;
  let mx = -1e9;
  for (let i = 0; i < h.length; i++) {
    mn = Math.min(mn, h[i]);
    mx = Math.max(mx, h[i]);
  }
  const at = (x: number, y: number) => h[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))];
  const map = canvasTex(W, H, (d) => {
    for (let i = 0; i < W * H; i++) {
      d[i * 4] = col[i * 3];
      d[i * 4 + 1] = col[i * 3 + 1];
      d[i * 4 + 2] = col[i * 3 + 2];
      d[i * 4 + 3] = 255;
    }
  }, true);
  const normal = canvasTex(W, H, (d) => {
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const nx = -(at(x + 1, y) - at(x - 1, y)) * k;
        const ny = -(at(x, y - 1) - at(x, y + 1)) * k;
        const l = Math.sqrt(nx * nx + ny * ny + 1);
        const i = (y * W + x) * 4;
        d[i] = (nx / l) * 127 + 128;
        d[i + 1] = (ny / l) * 127 + 128;
        d[i + 2] = (1 / l) * 127 + 128;
        d[i + 3] = 255;
      }
  }, false);
  const rough = canvasTex(W, H, (d) => {
    for (let i = 0; i < W * H; i++) {
      const r = clamp(rgh[i]) * 255;
      d[i * 4] = r;
      d[i * 4 + 1] = r;
      d[i * 4 + 2] = r;
      d[i * 4 + 3] = 255;
    }
  }, false);
  const disp = canvasTex(W, H, (d) => {
    for (let i = 0; i < W * H; i++) {
      const v = ((h[i] - mn) / (mx - mn)) * 255;
      d[i * 4] = v;
      d[i * 4 + 1] = v;
      d[i * 4 + 2] = v;
      d[i * 4 + 3] = 255;
    }
  }, false);
  return {map, normal, rough, disp};
};
const mixc = (c: number[], o: number[], k: number) => {
  c[0] += (o[0] - c[0]) * k;
  c[1] += (o[1] - c[1]) * k;
  c[2] += (o[2] - c[2]) * k;
};

const cache: Record<string, Maps> = {};
const lipMaps = (kind: 'dry' | 'healthy'): Maps => {
  if (cache[kind]) return cache[kind];
  const W = 2048;
  const H = 1024;
  const dry = kind === 'dry';
  const h = new Float32Array(W * H);
  const col = new Float32Array(W * H * 3);
  const rg = new Float32Array(W * H);
  const GX = 24;
  const GY = 5;
  for (let y = 0; y < H; y++) {
    const uvy = 1 - y / H;
    const upper = uvy >= 0.5;
    const v = upper ? (uvy - 0.5) * 2 : (0.5 - uvy) * 2;
    const sv = Math.sin(Math.PI * v);
    for (let x = 0; x < W; x++) {
      const uvx = x / W;
      const u = uvx * 2 - 1;
      const i = y * W + x;
      const warp = fbm(u * 4 + (upper ? 9 : 0), v * 3);
      const N = dry ? 58 : 90;
      const f = (((u * N) / 2 + warp * 1.3 + 0.12 * Math.sin(v * 7 + u * 3)) % 1 + 1) % 1;
      const fw = dry ? 0.11 : 0.08;
      const furrow = Math.exp(-(((f - 0.5) / fw) ** 2)) * Math.pow(Math.max(0, sv), 0.35);
      const micro = fbm(x * 0.07, y * 0.07) - 0.5;
      let hh = -furrow * (dry ? 0.6 : 0.32) + micro * 0.12;
      const c = dry ? [192, 92, 100] : [204, 70, 94];
      const pk = clamp(1 - furrow * 1.6);
      mixc(c, dry ? [210, 120, 124] : [226, 104, 124], pk * 0.45 + micro * 0.3);
      mixc(c, dry ? [140, 54, 66] : [158, 36, 60], furrow * 0.7);
      let r = dry ? 0.55 + furrow * 0.1 : 0.28 + furrow * 0.12;
      if (dry) {
        // crack network + lifted flakes
        const px = uvx * GX;
        const py = (v + (upper ? 10 : 0)) * GY;
        const cx = Math.floor(px);
        const cy = Math.floor(py);
        let d1 = 9;
        let d2 = 9;
        let id = 0;
        for (let oy = -1; oy <= 1; oy++)
          for (let ox = -1; ox <= 1; ox++) {
            const gx = cx + ox;
            const gy = cy + oy;
            const sx = gx + 0.15 + 0.7 * hash(gx, gy, 1);
            const sy = gy + 0.15 + 0.7 * hash(gx, gy, 2);
            const dx = px - sx;
            const dy = (py - sy) * 0.8;
            const dd = Math.sqrt(dx * dx + dy * dy);
            if (dd < d1) {
              d2 = d1;
              d1 = dd;
              id = gx * 131 + gy * 7;
            } else if (dd < d2) d2 = dd;
          }
        const edge = d2 - d1;
        const crackW = 0.07 + 0.05 * vn(px * 2, py * 2);
        const crack = clamp(1 - edge / crackW) * Math.pow(Math.max(0, sv), 0.25);
        const flake = hash(id, 3) > 0.72 ? 1 : 0;
        const inside = clamp((edge - 0.05) / 0.12);
        const rim = flake * clamp(1 - Math.abs(edge - 0.09) / 0.06);
        hh += -crack * 1.0 + flake * inside * 0.25 + rim * 0.15 * hash(id, 4);
        // whitish dead-skin flakes, translucent at the centre
        const fk = flake * (0.25 + 0.4 * inside) * (0.7 + 0.3 * hash(id, 5)) + rim * 0.25;
        mixc(c, [236, 204, 198], clamp(fk) * 0.75);
        mixc(c, [112, 12, 28], crack);
        r = r * (1 - crack) + 0.3 * crack;
        r = r + (0.92 - r) * clamp(fk);
      }
      // AO at the mouth line, lighter vermilion border
      const ao = clamp(v / 0.09);
      c[0] *= 0.45 + 0.55 * ao;
      c[1] *= 0.4 + 0.6 * ao;
      c[2] *= 0.42 + 0.58 * ao;
      hh -= (1 - ao) * 0.5;
      const border = clamp((v - 0.9) / 0.1);
      mixc(c, [226, 150, 140], border * 0.5);
      h[i] = hh;
      col[i * 3] = c[0];
      col[i * 3 + 1] = c[1];
      col[i * 3 + 2] = c[2];
      rg[i] = r;
    }
  }
  cache[kind] = fromHeight(W, H, h, col, rg, dry ? 9 : 7);
  return cache[kind];
};
const skinMaps = (): Maps => {
  if (cache.skin) return cache.skin;
  const W = 1024;
  const H = 512;
  const h = new Float32Array(W * H);
  const col = new Float32Array(W * H * 3);
  const rg = new Float32Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const n = fbm(x * 0.05, y * 0.05);
      const pore = vn(x * 0.45, y * 0.45);
      const p = pore < 0.18 ? (0.18 - pore) * 5 : 0;
      h[i] = -p * 0.6 + n * 0.25;
      const c = [222, 164, 140];
      mixc(c, [205, 132, 112], n * 0.5);
      mixc(c, [150, 90, 78], p * 0.6);
      col[i * 3] = c[0];
      col[i * 3 + 1] = c[1];
      col[i * 3 + 2] = c[2];
      rg[i] = 0.55 + p * 0.2;
    }
  cache.skin = fromHeight(W, H, h, col, rg, 4);
  for (const k of ['map', 'normal', 'rough'] as const) cache.skin[k].channel = 1;
  cache.skin.map.repeat.set(1, 1);
  return cache.skin;
};
// ragged alpha blob (local uv)
const blobCache: Record<string, THREE.Texture> = {};
const blob = (seed: number, jag: number, rimOut?: boolean) => {
  const key = `${seed}-${jag}-${rimOut}`;
  if (blobCache[key]) return blobCache[key];
  const S = 512;
  const t = canvasTex(S, S, (d) => {
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const dx = (x - S / 2) / (S * 0.47);
        const dy = (y - S / 2) / (S * 0.47);
        const a = Math.atan2(dy, dx);
        const rr = 0.8 + 0.08 * Math.sin(a * 3 + seed) + jag * (0.08 * Math.sin(a * 13 + seed * 2) + 0.06 * (vn(a * 9 + seed, seed) - 0.5) + 0.05 * (hash(Math.floor(a * 40), seed) - 0.5));
        const dd = Math.sqrt(dx * dx + dy * dy);
        const v = rimOut ? clamp((rr - dd) / 0.02) : clamp((rr - dd) / 0.015);
        const i = (y * S + x) * 4;
        d[i] = d[i + 1] = d[i + 2] = v * 255;
        d[i + 3] = 255;
      }
  }, false);
  t.channel = 1;
  blobCache[key] = t;
  return t;
};
const woundMaps = (): Maps => {
  if (cache.wound) return cache.wound;
  const S = 512;
  const h = new Float32Array(S * S);
  const col = new Float32Array(S * S * 3);
  const rg = new Float32Array(S * S);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const dx = (x - S / 2) / (S * 0.47);
      const dy = (y - S / 2) / (S * 0.47);
      const a = Math.atan2(dy, dx);
      const rr = 0.8 + 0.08 * Math.sin(a * 3 + 2) + 0.08 * Math.sin(a * 13 + 4) + 0.06 * (vn(a * 9 + 2, 2) - 0.5) + 0.05 * (hash(Math.floor(a * 40), 2) - 0.5);
      const dd = Math.sqrt(dx * dx + dy * dy) / rr;
      const n = fbm(x * 0.04, y * 0.04);
      const vein = Math.pow(1 - Math.abs(vn(x * 0.03, y * 0.03) - 0.5) * 2, 8);
      const rim = clamp(1 - Math.abs(dd - 0.93) / 0.07);
      // concave bowl with raised torn rim
      h[i] = -Math.pow(clamp(1 - dd), 0.6) * 0.8 + rim * 0.5 + n * 0.15;
      const c = [196, 22, 40];
      mixc(c, [150, 8, 26], n * 0.6 + vein * 0.4);
      mixc(c, [232, 70, 84], clamp(1 - dd) * 0.25);
      mixc(c, [240, 208, 202], rim * 0.9);
      col[i * 3] = c[0];
      col[i * 3 + 1] = c[1];
      col[i * 3 + 2] = c[2];
      rg[i] = 0.12 + rim * 0.7;
    }
  cache.wound = fromHeight(S, S, h, col, rg, 10);
  for (const k of ['map', 'normal', 'rough'] as const) (cache.wound[k] as THREE.Texture).channel = 1;
  return cache.wound;
};
const radial = (() => {
  let t: THREE.Texture | null = null;
  return () => {
    if (t) return t;
    t = canvasTex(128, 128, (d) => {
      for (let y = 0; y < 128; y++)
        for (let x = 0; x < 128; x++) {
          const r = Math.hypot(x - 64, y - 64) / 64;
          const i = (y * 128 + x) * 4;
          d[i] = d[i + 1] = d[i + 2] = 255;
          d[i + 3] = clamp(1 - r) ** 2 * 255;
        }
    }, true);
    return t;
  };
})();

/* ================= backgrounds ================= */
export type BgKey = 'red' | 'blue' | 'pink';
const bgCache: Record<string, THREE.Texture> = {};
const bgTex = (k: BgKey) => {
  if (bgCache[k]) return bgCache[k];
  const cv = document.createElement('canvas');
  cv.width = 540;
  cv.height = 960;
  const ctx = cv.getContext('2d')!;
  const stops: Record<BgKey, string[]> = {red: ['#EC1E35', '#A6081C', '#4E020D'], blue: ['#3A68FF', '#1834C0', '#08125A'], pink: ['#F45DA9', '#C21A73', '#62063F']};
  const g = ctx.createRadialGradient(270, k === 'pink' ? 300 : 380, 20, 270, 420, 720);
  g.addColorStop(0, stops[k][0]);
  g.addColorStop(0.5, stops[k][1]);
  g.addColorStop(1, stops[k][2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 540, 960);
  if (k === 'pink') {
    const m = ctx.createRadialGradient(140, 190, 10, 140, 190, 130);
    m.addColorStop(0, 'rgba(255,240,248,0.55)');
    m.addColorStop(1, 'rgba(255,220,240,0)');
    ctx.fillStyle = m;
    ctx.fillRect(0, 0, 540, 960);
    const o = ctx.createRadialGradient(130, 178, 4, 140, 190, 58);
    o.addColorStop(0, '#FFFFFF');
    o.addColorStop(0.8, '#FCEAF4');
    o.addColorStop(1, '#F6CFE4');
    ctx.fillStyle = o;
    ctx.beginPath();
    ctx.arc(140, 190, 56, 0, Math.PI * 2);
    ctx.fill();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  bgCache[k] = t;
  return t;
};

/* ================= scene plumbing ================= */
const Env: React.FC<{bg: BgKey}> = ({bg}) => {
  const {gl, scene} = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  }, [gl, scene]);
  scene.background = bgTex(bg);
  return null;
};
export type LipCam = {pos: [number, number, number]; at: [number, number, number]; fov: number};
const CamSet: React.FC<LipCam> = ({pos, at, fov}) => {
  const {camera} = useThree();
  camera.position.set(pos[0], pos[1], pos[2]);
  (camera as THREE.PerspectiveCamera).fov = fov;
  camera.lookAt(at[0], at[1], at[2]);
  camera.updateProjectionMatrix();
  return null;
};
const Post: React.FC<{focus: number; aperture: number}> = ({focus, aperture}) => {
  const {gl, scene, camera, size} = useThree();
  const [composer, bokeh] = useMemo(() => {
    const c = new EffectComposer(gl);
    c.addPass(new RenderPass(scene, camera));
    const b = new BokehPass(scene, camera, {focus: 5, aperture: 0.002, maxblur: 0.008});
    c.addPass(b);
    c.addPass(new OutputPass());
    return [c, b];
  }, [gl, scene, camera]);
  composer.setPixelRatio(gl.getPixelRatio());
  composer.setSize(size.width, size.height);
  const u = (bokeh as unknown as {uniforms: Record<string, {value: number}>}).uniforms;
  u.focus.value = focus;
  u.aperture.value = aperture;
  u.maxblur.value = 0.01;
  useFrame(() => composer.render(), 1);
  return null;
};
const tmpCam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.1, 100);
export const project = (cam: LipCam, p: [number, number, number], w = 1080, h = 1920): [number, number] => {
  tmpCam.aspect = w / h;
  tmpCam.fov = cam.fov;
  tmpCam.position.set(...cam.pos);
  tmpCam.lookAt(...cam.at);
  tmpCam.updateProjectionMatrix();
  tmpCam.updateMatrixWorld();
  const v = new THREE.Vector3(...p).project(tmpCam);
  return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h];
};

/* ================= flake ================= */
export const FLAKE = {u0: -0.08, u1: 0.1, v0: 0.2, v1: 0.55};
const flakeLift = (u: number, v: number, lift: number, off = 0): [number, number, number] => {
  const [x, y, z] = lipPoint(false, u, v, 0, 0.02 + off);
  const s = clamp((FLAKE.v1 - v) / (FLAKE.v1 - FLAKE.v0));
  const wob = Math.sin(u * 40) * 0.012 * s * lift;
  return [x + wob, y + 0.22 * s * lift + 0.25 * s * s * lift, z + 0.55 * Math.pow(s, 1.5) * lift + 0.012 * s];
};
export const flakeTip = (lift: number) => flakeLift(0.01, FLAKE.v0 + 0.03, lift);
const makeFlakeGeo = (lift: number, off: number, flip: boolean) => {
  const nu = 60;
  const nv = 36;
  const pos: number[] = [];
  const uv: number[] = [];
  const uv1: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const u = FLAKE.u0 + ((FLAKE.u1 - FLAKE.u0) * i) / nu;
      const v = FLAKE.v0 + ((FLAKE.v1 - FLAKE.v0) * j) / nv;
      pos.push(...flakeLift(u, v, lift, off));
      uv.push((u + 1) / 2, 0.5 - v / 2);
      uv1.push(i / nu, j / nv);
    }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      const b = a + 1;
      const c = a + nu + 1;
      const d = c + 1;
      if (flip) idx.push(a, c, b, b, c, d);
      else idx.push(a, b, c, b, d, c);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('uv1', new THREE.Float32BufferAttribute(uv1, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};
const Strand: React.FC<{a: THREE.Vector3; b: THREE.Vector3; r: number; sag: number; color: string; stub?: number}> = ({a, b, r, sag, color, stub}) => {
  const geo = useMemo(() => {
    const end = stub ? b.clone().lerp(a, stub) : a;
    const mid = b.clone().lerp(end, 0.5).add(new THREE.Vector3(0, -sag, sag * 0.6));
    if (stub) mid.add(new THREE.Vector3(0.01, -0.02, 0.02));
    const curve = new THREE.QuadraticBezierCurve3(b, mid, end);
    return new THREE.TubeGeometry(curve, 16, r, 6, false);
  }, [a.x, a.y, a.z, b.x, b.y, b.z, r, sag, stub]);
  return (
    <mesh geometry={geo}>
      <meshPhysicalMaterial color={color} roughness={0.22} clearcoat={1} clearcoatRoughness={0.1} sheen={0.6} sheenColor="#FFFFFF" transparent opacity={0.93} />
    </mesh>
  );
};

/* ================= serum bottle (3D, label from product photo) ================= */
export type BottleSpec = {pos: [number, number, number]; h: number; rotY?: number; tilt?: number; k?: number};
let bottleTex: THREE.Texture | null = null;
const useBottleTex = () => {
  const [t, setT] = React.useState<THREE.Texture | null>(bottleTex);
  const [hd] = React.useState(() => (bottleTex ? null : delayRender('bottle texture')));
  React.useEffect(() => {
    if (bottleTex) return;
    new THREE.TextureLoader().load(staticFile('mery/bottle.png'), (tx) => {
      tx.colorSpace = THREE.SRGBColorSpace;
      tx.wrapS = THREE.RepeatWrapping;
      tx.repeat.set(2, 1);
      tx.offset.set(0.5, 0);
      tx.anisotropy = 8;
      bottleTex = tx;
      setT(tx);
      if (hd !== null) continueRender(hd);
    });
  }, []);
  return t;
};
const Bottle3D: React.FC<BottleSpec & {tex: THREE.Texture}> = ({pos, h, rotY = 0, tilt = 0, k = 1, tex}) => {
  const r = (h * 499) / 2101 / 2;
  return (
    <group position={pos} rotation={[0, rotY, tilt]} scale={k}>
      <mesh>
        <cylinderGeometry args={[r, r, h, 64, 1, true]} />
        <meshPhysicalMaterial map={tex} emissiveMap={tex} emissive="#FFFFFF" emissiveIntensity={0.18} transparent alphaTest={0.4} roughness={0.35} clearcoat={0.6} clearcoatRoughness={0.08} envMapIntensity={0.35} side={THREE.DoubleSide} />
      </mesh>
      {/* soft contact shadow */}
      <mesh position={[0, -h / 2 - 0.02, -r * 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[r * 6, r * 3]} />
        <meshBasicMaterial map={radial()} color="#2A0008" transparent opacity={0.55} depthWrite={false} />
      </mesh>
    </group>
  );
};

/* ================= blended dry->healthy lip material ================= */
const useLipMat = (dryM: Maps, hM: Maps) =>
  useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({map: dryM.map, normalMap: dryM.normal, roughnessMap: dryM.rough, displacementMap: dryM.disp, side: THREE.DoubleSide, sheenColor: new THREE.Color('#FFE1DC'), sheenRoughness: 0.5});
    const uni = {map2: {value: hM.map}, mixK: {value: 0}, rough2: {value: hM.rough}};
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uni);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D map2; uniform sampler2D rough2; uniform float mixK;')
        .replace('#include <map_fragment>', `#ifdef USE_MAP
  vec4 c1 = texture2D( map, vMapUv );
  vec4 c2 = texture2D( map2, vMapUv );
  diffuseColor *= mix( c1, c2, mixK );
#endif`)
        .replace('#include <roughnessmap_fragment>', `float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
  vec4 r1 = texture2D( roughnessMap, vRoughnessMapUv );
  vec4 r2 = texture2D( rough2, vRoughnessMapUv );
  roughnessFactor *= mix( r1.g, r2.g, mixK );
#endif`);
    };
    m.customProgramCacheKey = () => 'lipblend';
    (m as unknown as {uni: typeof uni}).uni = uni;
    return m;
  }, [dryM, hM]);

/* ================= main ================= */
export type LipState = {
  T: number;
  cam: LipCam;
  bg?: BgKey;
  focus?: number;
  aperture?: number;
  dry?: number;
  deep?: number;
  lift?: number;
  snap?: number;
  flakeAway?: number;
  raw?: number;
  evap?: number;
  serum?: number;
  serumGlow?: number;
  fingers?: FingerSpec[];
  bottle?: BottleSpec;
};
const rq = (v: number, n = 60) => Math.round(v * n) / n;

export const Lips3D: React.FC<LipState & {w?: number; h?: number}> = ({T, cam, bg = 'red', focus, aperture = 0.0015, dry = 1, deep = 0, lift = -1, snap = 0, flakeAway = 0, raw = 0, evap = 0, serum = 0, serumGlow = 0, fingers = [], bottle, w = 1080, h = 1920}) => {
  const btex = useBottleTex();
  const geoU = useMemo(() => makeGeo(true, 0), []);
  const geoL = useMemo(() => makeGeo(false, 0), []);
  const apU = useMemo(() => makeGeo(true, 0, -1, 1, 1, 1.32, 200, 16), []);
  const apL = useMemo(() => makeGeo(false, 0, -1, 1, 1, 1.32, 200, 16), []);
  const dryM = useMemo(() => lipMaps('dry'), []);
  const hM = useMemo(() => lipMaps('healthy'), []);
  const skM = useMemo(() => skinMaps(), []);
  const wM = useMemo(() => woundMaps(), []);
  const apAlpha = useMemo(
    () =>
      (() => {
        const t = canvasTex(4, 64, (d) => {
          for (let y = 0; y < 64; y++)
            for (let x = 0; x < 4; x++) {
              const i = (y * 4 + x) * 4;
              const v = clamp(1 - y / 63) ** 1.6;
              d[i] = d[i + 1] = d[i + 2] = v * 255;
              d[i + 3] = 255;
            }
        }, false);
        t.channel = 1;
        t.flipY = false;
        return t;
      })(),
    [],
  );
  const sv = rq(serum, 90);
  const edgeU = -1 + 2 * sv;
  const bead = (u: number) => 0.02 + 0.05 * Math.exp(-(((u - edgeU + 0.04) / 0.05) ** 2)) * (sv < 0.99 ? 1 : 0);
  const geoSU = useMemo(() => (sv > 0.001 ? makeGeo(true, 0.035, -1, edgeU, 0.03, 1, 160, 50, bead) : null), [sv]);
  const geoSL = useMemo(() => (sv > 0.001 ? makeGeo(false, 0.035, -1, edgeU, 0.03, 1, 160, 50, bead) : null), [sv]);
  const lq = rq(Math.max(0, lift), 90);
  const has = lift >= 0;
  const flTop = useMemo(() => (has ? makeFlakeGeo(lq, 0.045, false) : null), [lq, has]);
  const flBot = useMemo(() => (has ? makeFlakeGeo(lq, 0.028, true) : null), [lq, has]);
  const woundGeo = useMemo(() => makeGeo(false, 0.07, FLAKE.u0 - 0.03, FLAKE.u1 + 0.03, FLAKE.v0 - 0.03, FLAKE.v1 + 0.04, 60, 40), []);
  const healthy = clamp(1 - dry);
  const lipMat = useLipMat(dryM, hM);
  {
    const k = healthy;
    (lipMat as unknown as {uni: {mixK: {value: number}}}).uni.mixK.value = k;
    lipMat.normalMap = k > 0.98 ? hM.normal : dryM.normal;
    const ns = k > 0.98 ? 1 : (1 + deep * 1.2) * (1 - k * 0.85);
    lipMat.normalScale.set(ns, ns);
    lipMat.displacementScale = (0.035 + deep * 0.03) * (1 - k) + 0.012 * k;
    lipMat.displacementBias = -lipMat.displacementScale * 0.6;
    lipMat.roughness = 1 - 0.1 * k;
    lipMat.clearcoat = 0.08 + 0.92 * k;
    lipMat.clearcoatRoughness = 0.5 - 0.38 * k;
    lipMat.sheen = 0.18 + 0.12 * k;
    lipMat.specularIntensity = 0.5 + 0.5 * k;
    lipMat.envMapIntensity = 0.4 + 0.15 * k;
  }
  const dispScale = (0.035 + deep * 0.03) * clamp(dry * 1.3);
  const normalScale = new THREE.Vector2(1 + deep * 1.2, 1 + deep * 1.2);
  const strands = useMemo(() => {
    if (!has) return [];
    const out: {a: THREE.Vector3; b: THREE.Vector3; r: number; k: number; sag: number}[] = [];
    for (let i = 0; i < 44; i++) {
      const u = FLAKE.u0 + 0.02 + (FLAKE.u1 - FLAKE.u0 - 0.04) * hash(i, 2, 8);
      const v = FLAKE.v0 + (FLAKE.v1 - FLAKE.v0) * (0.3 + 0.45 * hash(i, 3, 8));
      const a = new THREE.Vector3(...flakeLift(u, v, lq, 0));
      const b = new THREE.Vector3(...lipPoint(false, u + (hash(i, 5) - 0.5) * 0.02, v + 0.015, 0, 0.012));
      out.push({a, b, r: 0.003 + 0.006 * hash(i, 6) ** 2, k: hash(i, 7), sag: 0.005 + 0.02 * hash(i, 9) * (1 - lq * 0.4)});
    }
    return out;
  }, [lq, has]);
  const away = flakeAway;
  const f = focus ?? Math.hypot(cam.pos[0] - cam.at[0], cam.pos[1] - cam.at[1], cam.pos[2] - cam.at[2]);
  if (!btex) return null;
  return (
    <ThreeCanvas width={w} height={h} style={{position: 'absolute', inset: 0}} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.85, preserveDrawingBuffer: true}} camera={{position: cam.pos, fov: cam.fov}}>
      <CamSet {...cam} />
      <Env bg={bg} />
      <Post focus={f} aperture={aperture} />
      <hemisphereLight args={['#FFF4EC', '#5A1E22', 0.35]} />
      <directionalLight position={[-4, 6, 8]} intensity={1.9} color="#FFF1E6" />
      <directionalLight position={[5, -2, 5]} intensity={0.7} color="#FFD3D8" />
      <directionalLight position={[2, 5, -6]} intensity={2.2} color="#FFFFFF" />
      {/* skin apron around the lips, fading into the background */}
      {[apU, apL].map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshPhysicalMaterial map={skM.map} color="#B97462" normalMap={skM.normal} roughnessMap={skM.rough} alphaMap={apAlpha} transparent opacity={0.9} depthWrite={false} side={THREE.DoubleSide} envMapIntensity={0.3} />
        </mesh>
      ))}
      {/* lips */}
      {[geoU, geoL].map((g, i) => (
        <mesh key={i} geometry={g} material={lipMat} />
      ))}
      {/* wet wound under the flake */}
      {raw > 0.001 && (
        <mesh geometry={woundGeo} renderOrder={1}>
          <meshPhysicalMaterial map={wM.map} normalMap={wM.normal} normalScale={new THREE.Vector2(1.5, 1.5)} roughness={0.42} alphaMap={blob(2, 1)} transparent opacity={clamp(raw)} clearcoat={0.5} clearcoatRoughness={0.45} specularIntensity={0.35} sheen={0} emissive="#5A0410" emissiveIntensity={0.25} envMapIntensity={0.2} side={THREE.DoubleSide} />
        </mesh>
      )}
      {/* thick torn flake: dead-skin top + wet pink underside */}
      {flTop && flBot && away < 1 && (
        <group position={[0, away * 2.6, away * 1.5]} rotation={[-away * 0.6, 0, away * 0.3]}>
          <mesh geometry={flTop} renderOrder={3}>
            <meshPhysicalMaterial map={dryM.map} normalMap={dryM.normal} normalScale={new THREE.Vector2(1.6, 1.6)} color="#FFF3EE" roughness={0.85} alphaMap={blob(5, 1.4)} alphaTest={0.5} sheen={0.8} sheenColor="#FFFFFF" side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={flBot} renderOrder={3}>
            <meshPhysicalMaterial color="#E7808A" roughness={0.25} clearcoat={1} clearcoatRoughness={0.1} alphaMap={blob(5, 1.4)} alphaTest={0.5} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
      {away < 0.05 &&
        strands.map((s, i) => (s.k < snap ? <Strand key={i} a={s.a} b={s.b} r={s.r * 1.2} sag={0.02} stub={0.3} color="#F2B9BA" /> : <Strand key={i} a={s.a} b={s.b} r={s.r} sag={s.sag} color={i % 3 === 0 ? '#F9DCD8' : '#EFA7AC'} />))}
      {/* moisture: transmissive droplets that bead up and rise, plus vapour */}
      {evap > 0.001 &&
        Array.from({length: 30}, (_, i) => {
          const u = -0.7 + 1.4 * hash(i, 1, 9);
          const up = hash(i, 4, 9) > 0.5;
          const base = lipPoint(up, u, 0.45 + 0.2 * hash(i, 6, 9), 0, 0.03);
          const per = 1.8 + hash(i, 2, 9) * 1.4;
          const ph = ((T + hash(i, 3, 9) * per) % per) / per;
          const grow = clamp(ph / 0.3);
          const rise = clamp((ph - 0.3) / 0.7);
          const r = (0.035 + 0.06 * hash(i, 5, 9)) * (0.4 + 0.6 * grow) * (1 - rise * 0.5);
          return (
            <mesh key={i} position={[base[0] + Math.sin(rise * 5 + i) * 0.1, base[1] + rise * rise * 3.6 + r * 0.6, base[2] + r * 0.5 + rise * 0.4]} scale={evap}>
              <sphereGeometry args={[r, 24, 16]} />
              <meshPhysicalMaterial color="#FFFFFF" roughness={0} transmission={1} thickness={r * 2} ior={1.33} clearcoat={1} envMapIntensity={2.4} transparent opacity={1 - rise * 0.8} />
            </mesh>
          );
        })}
      {evap > 0.001 &&
        Array.from({length: 14}, (_, i) => {
          const per = 2.4 + hash(i, 2, 4) * 1.2;
          const ph = ((T + hash(i, 3, 4) * per) % per) / per;
          const x = -1.6 + 3.2 * hash(i, 1, 4);
          return (
            <sprite key={`v${i}`} position={[x + ph * 0.3, 0.8 + ph * 3, 1.2]} scale={[0.6 + ph * 1.4, 0.6 + ph * 1.4, 1]}>
              <spriteMaterial map={radial()} color="#FFFFFF" transparent opacity={evap * 0.07 * Math.sin(Math.PI * ph)} depthWrite={false} />
            </sprite>
          );
        })}
      {fingers.map((fs, i) => (
        <Finger3D key={i} {...fs} />
      ))}
      {/* clear serum gel with a leading bead */}
      {geoSU && geoSL &&
        [geoSU, geoSL].map((g, i) => (
          <mesh key={`s${i}`} geometry={g} renderOrder={4}>
            <meshPhysicalMaterial color="#FFF1DC" emissive="#F2B060" emissiveIntensity={0.02 + serumGlow * 0.05} roughness={0.0} clearcoat={1} clearcoatRoughness={0.0} specularIntensity={1} envMapIntensity={4 + serumGlow} transparent opacity={0.16} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        ))}
      {bottle && <Bottle3D {...bottle} tex={btex} />}
    </ThreeCanvas>
  );
};

/* ================= CGI finger ================= */
const fingerMaps = (): Maps => {
  if (cache.finger) return cache.finger;
  const W = 1024;
  const H = 1024;
  const h = new Float32Array(W * H);
  const col = new Float32Array(W * H * 3);
  const rg = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const v = 1 - y / H; // 0 base .. 1 tip pole
    for (let x = 0; x < W; x++) {
      const u = x / W; // 0/1 dorsal, 0.5 palmar
      const i = y * W + x;
      const dors = Math.cos(u * Math.PI * 2) * 0.5 + 0.5; // 1 dorsal
      const n = fbm(x * 0.03, y * 0.03);
      const pore = vn(x * 0.6, y * 0.6);
      const p = pore < 0.1 ? (0.1 - pore) * 6 : 0;
      let crease = 0;
      for (const kv of [0.36, 0.64]) {
        const wid = dors > 0.5 ? 0.03 : 0.012;
        for (let m = -3; m <= 3; m++) {
          const yy = kv + m * wid * 0.45 + 0.01 * Math.sin(u * 30 + m) * dors;
          crease = Math.max(crease, Math.exp(-(((v - yy) / 0.0022) ** 2)) * (1 - Math.abs(m) * 0.2));
        }
      }
      // fingerprint ridges on the pad
      const du = Math.min(Math.abs(u - 0.5), 1) * 2.2;
      const dvp = (v - 0.86) * 2.2;
      const pad = clamp(1 - Math.hypot(du, dvp) / 0.7) * (1 - dors);
      const ridge = pad * (0.5 + 0.5 * Math.sin(Math.hypot(du * 1.3, dvp) * 260 + n * 6));
      const fine = (vn(x * 0.25, y * 1.6) - 0.5) * 0.3;
      h[i] = -crease * 0.8 - p * 0.35 + ridge * 0.25 + fine * 0.5 + n * 0.2;
      const c = [222, 164, 138];
      mixc(c, [214, 140, 118], n * 0.6);
      mixc(c, [205, 118, 104], clamp((v - 0.8) / 0.2) * 0.45);
      mixc(c, [196, 120, 104], crease * 0.8);
      mixc(c, [232, 182, 156], (1 - dors) * 0.25);
      mixc(c, [170, 104, 90], p * 0.4);
      col[i * 3] = c[0];
      col[i * 3 + 1] = c[1];
      col[i * 3 + 2] = c[2];
      rg[i] = 0.48 + crease * 0.2 + p * 0.1 - ridge * 0.05;
    }
  }
  cache.finger = fromHeight(W, H, h, col, rg, 3.2);
  return cache.finger;
};
const makeFingerGeo = (r: number, L: number) => {
  const nu = 64;
  const nv = 120;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++) {
    const v = j / nv;
    let y: number;
    let rad: number;
    if (v < 0.8) {
      y = -L + (v / 0.8) * L;
      const kn = 1 + 0.06 * Math.exp(-(((y + L * 0.64) / 0.14) ** 2)) + 0.045 * Math.exp(-(((y + L * 0.36) / 0.12) ** 2));
      rad = r * (1.15 - 0.17 * (v / 0.8)) * kn;
    } else {
      const a = ((v - 0.8) / 0.2) * (Math.PI / 2);
      y = Math.sin(a) * r * 1.0;
      rad = r * 0.98 * Math.pow(Math.cos(a), 0.9);
    }
    for (let i = 0; i <= nu; i++) {
      const th = (i / nu) * Math.PI * 2;
      const c = Math.cos(th);
      const pad = c < 0 ? 1 + 0.16 * -c * Math.exp(-(((v - 0.82) / 0.1) ** 2)) : 1;
      pos.push(rad * Math.sin(th), y, rad * c * (c > 0 ? 0.72 : 0.86) * pad);
      uv.push(i / nu, v);
    }
  }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      const b = a + 1;
      const c = a + nu + 1;
      const d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};
// thick, C-curved almond nail: top + bottom shells + rim
const makeNailGeo = (r: number) => {
  const na = 28;
  const nl = 48;
  const y0 = -r * 1.3;
  const len = r * 2.15;
  const P = (i: number, j: number, layer: number): [number, number, number] => {
    const l = j / nl;
    const wl = l < 0.55 ? 0.82 + 0.18 * Math.sin((l / 0.55) * Math.PI * 0.5) : Math.sqrt(Math.max(0, 1 - ((l - 0.55) / 0.45) ** 1.6));
    const half = 0.9 * Math.max(0.03, wl);
    const a = (i / na) * 2 - 1;
    const th = a * half;
    const y = y0 + l * len;
    const beyond = Math.max(0, y);
    const rr = r * 0.74 + 0.02 + layer * 0.028 - beyond * 0.16;
    const z = rr * Math.cos(th) * (1 + 0.15 * (1 - Math.abs(a))) - beyond * 0.1 - (1 - Math.cos(th)) * 0.02;
    return [rr * Math.sin(th) * 1.02, y, z];
  };
  const pos: number[] = [];
  const idx: number[] = [];
  const grid = (layer: number, flip: boolean) => {
    const base = pos.length / 3;
    for (let j = 0; j <= nl; j++) for (let i = 0; i <= na; i++) pos.push(...P(i, j, layer));
    for (let j = 0; j < nl; j++)
      for (let i = 0; i < na; i++) {
        const a = base + j * (na + 1) + i;
        const b = a + 1;
        const c = a + na + 1;
        const d = c + 1;
        if (flip) idx.push(a, c, b, b, c, d);
        else idx.push(a, b, c, b, d, c);
      }
    return base;
  };
  const top = grid(1, false);
  const bot = grid(0, true);
  const edge: [number, number][] = [];
  for (let j = 0; j < nl; j++) edge.push([j * (na + 1), (j + 1) * (na + 1)]);
  for (let i = 0; i < na; i++) edge.push([nl * (na + 1) + i, nl * (na + 1) + i + 1]);
  for (let j = nl; j > 0; j--) edge.push([j * (na + 1) + na, (j - 1) * (na + 1) + na]);
  for (const [p, q] of edge) idx.push(top + p, bot + p, top + q, top + q, bot + p, bot + q);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};
const basis = (dir: [number, number, number], dorsal: [number, number, number]) => {
  const y = new THREE.Vector3(...dir).normalize();
  const hv = new THREE.Vector3(...dorsal);
  const z = hv.sub(y.clone().multiplyScalar(hv.dot(y))).normalize();
  const x = new THREE.Vector3().crossVectors(y, z);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
};
export type FingerSpec = {tip: [number, number, number]; dir: [number, number, number]; dorsal: [number, number, number]; r?: number; L?: number};
export const Finger3D: React.FC<FingerSpec> = ({tip, dir, dorsal, r = 0.3, L = 3.2}) => {
  const geo = useMemo(() => makeFingerGeo(r, L), [r, L]);
  const nail = useMemo(() => makeNailGeo(r), [r]);
  const fm = useMemo(() => fingerMaps(), []);
  const q = basis(dir, dorsal);
  return (
    <group position={tip} quaternion={q}>
      <mesh geometry={geo}>
        <meshPhysicalMaterial map={fm.map} normalMap={fm.normal} normalScale={new THREE.Vector2(1.2, 1.2)} roughnessMap={fm.rough} sheen={0.7} sheenColor="#FFB8A0" sheenRoughness={0.5} clearcoat={0.15} clearcoatRoughness={0.5} envMapIntensity={0.5} />
      </mesh>
      <mesh geometry={nail}>
        <meshPhysicalMaterial color="#FBF8F3" roughness={0.1} clearcoat={1} clearcoatRoughness={0.03} sheen={0.3} sheenColor="#FFFFFF" envMapIntensity={1.2} />
      </mesh>
    </group>
  );
};
