// Style 5 world: one campsite in three.js with time-of-day environments (day / golden / night / dawn)
// and a tent interior set. Everything is procedural (canvas textures, primitives), deterministic by time.
import React, {useMemo} from 'react';
import {useFrame, useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {House, HouseProps} from './house5';
import {Cafe, CAFE} from './cafe5';
import {TintMacro, TintTimes} from './tint5';
import {MALL, MallOutside, MallToilet} from './mall5';
import {ExplodedTube} from './tube5';
import {SkinMacro, SkinTimes} from './skin5';
const SKIN_BG = new THREE.Color('#24100F');
const TINT_BG = new THREE.Color('#2B1A14');
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type Env = 'day' | 'golden' | 'night' | 'dawn' | 'tent' | 'room' | 'roomNight' | 'skin' | 'cafe' | 'mall' | 'toilet' | 'tint' | 'cafeEve' | 'med' | 'medBW' | 'pastel' | 'gut' | 'dull' | 'fresh' | 'ice' | 'warm' | 'clear' | 'studio' | 'xray';
export type Cam = {pos: THREE.Vector3; look: THREE.Vector3; fov: number};
export const W = 1080,
  H = 1920;

export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ss = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const groundH = (x: number, z: number) => {
  const r = Math.hypot(x, z);
  const k = ss(38, 85, r);
  return k * (Math.sin(x * 0.07) * Math.cos(z * 0.05) * 6 + 7 + Math.sin(x * 0.21 + z * 0.13) * 1.5);
};

/* ---------- layout (world positions) ---------- */
export const FIRE = new THREE.Vector3(0, 0, -1.2);
export const CAR = new THREE.Vector3(10, 0, 7);
export const TABLE = new THREE.Vector3(5, 0, 1.2);
export const WOODPILE = new THREE.Vector3(-4.2, 0, -3.6);
export const PITCH = new THREE.Vector3(-5.5, 0, 2.5); // tent being pitched
export const AIMAN_TENT = new THREE.Vector3(-1.5, 0, -8);
export const FIELD = new THREE.Vector3(0, 0, 24);
export const TREK = new THREE.Vector3(-26, 0, 4);
// seats around the fire
export const SEATS = [new THREE.Vector3(-1.2, 0, 0.5), new THREE.Vector3(1.2, 0, 0.4), new THREE.Vector3(-1.9, 0, -1.7), new THREE.Vector3(1.9, 0, -1.8), new THREE.Vector3(2.6, 0, -3.4)];

const ENV: Record<Env, {top: string; hor: string; fog: string; dens: number; sun: string; sunI: number; sunP: [number, number, number]; hemiS: string; hemiG: string; hemiI: number; exp: number; moon: boolean; sunDisk: boolean; fireOn: boolean}> = {
  day: {top: '#5E95CC', hor: '#E6ECEE', fog: '#D6DFE3', dens: 0.0055, sun: '#FFEFD6', sunI: 2.3, sunP: [30, 45, 25], hemiS: '#C9DAEE', hemiG: '#6B5A3A', hemiI: 1.25, exp: 1.0, moon: false, sunDisk: true, fireOn: false},
  golden: {top: '#5A6A98', hor: '#EFB58A', fog: '#D6A688', dens: 0.006, sun: '#FFC07A', sunI: 2.5, sunP: [-50, 30, -20], hemiS: '#F2D0B4', hemiG: '#6A5038', hemiI: 1.35, exp: 1.0, moon: false, sunDisk: true, fireOn: false},
  night: {top: '#1C2744', hor: '#4E5E84', fog: '#2C3754', dens: 0.0125, sun: '#B4C4FF', sunI: 1.25, sunP: [-30, 50, -40], hemiS: '#7486B4', hemiG: '#2E241C', hemiI: 0.95, exp: 1.0, moon: true, sunDisk: false, fireOn: true},
  dawn: {top: '#7690C4', hor: '#F4D4C0', fog: '#E6D2C6', dens: 0.006, sun: '#FFE0C0', sunI: 2.1, sunP: [50, 25, -50], hemiS: '#DCE2F4', hemiG: '#6B5A3A', hemiI: 1.15, exp: 1.0, moon: false, sunDisk: true, fireOn: false},
  tent: {top: '#090E22', hor: '#28365A', fog: '#2A1C12', dens: 0.0, sun: '#FFB870', sunI: 0.0, sunP: [0, 10, 0], hemiS: '#8A7A6A', hemiG: '#3A3028', hemiI: 0.95, exp: 1.0, moon: false, sunDisk: false, fireOn: false},
  room: {top: '#5E95CC', hor: '#E6ECEE', fog: '#D6DFE3', dens: 0.004, sun: '#FFE2B8', sunI: 3.1, sunP: [-12, 15, 16], hemiS: '#E4ECF4', hemiG: '#8A7A62', hemiI: 0.8, exp: 1.0, moon: false, sunDisk: true, fireOn: false},
  skin: {top: '#000', hor: '#000', fog: '#2A1416', dens: 0.03, sun: '#fff', sunI: 0, sunP: [0, 10, 0], hemiS: '#FFD8D0', hemiG: '#3A1A1A', hemiI: 0.4, exp: 1.0, moon: false, sunDisk: false, fireOn: false},
  cafe: {top: '#5E95CC', hor: '#E6ECEE', fog: '#E8DCCB', dens: 0.006, sun: '#FFE2B8', sunI: 1.6, sunP: [-298, 8, 6], hemiS: '#FFF0DC', hemiG: '#7A5A40', hemiI: 0.85, exp: 1.0, moon: false, sunDisk: false, fireOn: false},
  mall: {top: '#3F86D6', hor: '#DCEAF2', fog: '#E8EEF0', dens: 0.006, sun: '#FFF3DC', sunI: 3.6, sunP: [8, 40, 10], hemiS: '#CFE2F6', hemiG: '#8A7A62', hemiI: 1.25, exp: 1.08, moon: false, sunDisk: true, fireOn: false},
  toilet: {top: '#000', hor: '#000', fog: '#C8D2D6', dens: 0.0, sun: '#fff', sunI: 0, sunP: [0, 10, 0], hemiS: '#E8F0F4', hemiG: '#6A6460', hemiI: 0.55, exp: 1.0, moon: false, sunDisk: false, fireOn: false},
  tint: {top: '#000', hor: '#000', fog: '#2B1A14', dens: 0.045, sun: '#fff', sunI: 0, sunP: [0, 10, 0], hemiS: '#FFE8D6', hemiG: '#4A2A20', hemiI: 0.4, exp: 1.0, moon: false, sunDisk: false, fireOn: false},
  cafeEve: {top: '#5E95CC', hor: '#E6ECEE', fog: '#E8C8A0', dens: 0.006, sun: '#FFB870', sunI: 2.2, sunP: [-298, 5, 7], hemiS: '#FFE2C0', hemiG: '#7A4A30', hemiI: 0.7, exp: 1.0, moon: false, sunDisk: false, fireOn: false},
  med: {top: '#000', hor: '#000', fog: '#1A0C0C', dens: 0.0, sun: '#fff', sunI: 0, sunP: [0, 10, 0], hemiS: '#FFF0E8', hemiG: '#3A1A1A', hemiI: 0.4, exp: 1.0, moon: false, sunDisk: false, fireOn: false},
  pastel: {top: '#000', hor: '#000', fog: '#DDE', dens: 0.0, sun: '#fff', sunI: 0, sunP: [0, 10, 0], hemiS: '#FFFFFF', hemiG: '#DDD', hemiI: 0.4, exp: 1.0, moon: false, sunDisk: false, fireOn: false},
  medBW: {top: '#000', hor: '#000', fog: '#222', dens: 0.0, sun: '#fff', sunI: 0, sunP: [0, 10, 0], hemiS: '#FFFFFF', hemiG: '#333333', hemiI: 0.4, exp: 1.0, moon: false, sunDisk: false, fireOn: false},
  gut: {top: '#000', hor: '#000', fog: '#1A0606', dens: 0.0, sun: '#fff', sunI: 0, sunP: [0, 10, 0], hemiS: '#FFE6E0', hemiG: '#3A0E0E', hemiI: 0.5, exp: 1.0, moon: false, sunDisk: false, fireOn: false},
  dull: {top: '#000', hor: '#000', fog: '#2A2A30', dens: 0.0, sun: '#fff', sunI: 0, sunP: [0, 10, 0], hemiS: '#C8CCD8', hemiG: '#2A2420', hemiI: 0.5, exp: 1.0, moon: false, sunDisk: false, fireOn: false},
  fresh: {top: '#000', hor: '#000', fog: '#F0FFF4', dens: 0.0, sun: '#fff', sunI: 0, sunP: [0, 10, 0], hemiS: '#FFFFFF', hemiG: '#CFE8D2', hemiI: 0.8, exp: 1.0, moon: false, sunDisk: false, fireOn: false},
  ice: {top: '#000', hor: '#000', fog: '#EAF4FF', dens: 0.0, sun: '#fff', sunI: 0, sunP: [0, 10, 0], hemiS: '#FFFFFF', hemiG: '#CFE0F2', hemiI: 0.6, exp: 1.0, moon: false, sunDisk: false, fireOn: false},
  clear: {top: '#000', hor: '#000', fog: '#FFF4EA', dens: 0.0, sun: '#fff', sunI: 0, sunP: [0, 10, 0], hemiS: '#FFFFFF', hemiG: '#E8D2C0', hemiI: 0.6, exp: 1.0, moon: false, sunDisk: false, fireOn: false},
  studio: {top: '#000', hor: '#000', fog: '#0A0C16', dens: 0.0, sun: '#fff', sunI: 0, sunP: [0, 10, 0], hemiS: '#C8D4FF', hemiG: '#14101A', hemiI: 0.35, exp: 1.0, moon: false, sunDisk: false, fireOn: false},
  xray: {top: '#000', hor: '#000', fog: '#090305', dens: 0.0, sun: '#fff', sunI: 0, sunP: [0, 10, 0], hemiS: '#FFE2DA', hemiG: '#2B0B14', hemiI: 0.35, exp: 1.0, moon: false, sunDisk: false, fireOn: false},
  warm: {top: '#000', hor: '#000', fog: '#FFF4EA', dens: 0.0, sun: '#fff', sunI: 0, sunP: [0, 10, 0], hemiS: '#FFFFFF', hemiG: '#E8D2C0', hemiI: 0.6, exp: 1.0, moon: false, sunDisk: false, fireOn: false},
  roomNight: {top: '#1C2744', hor: '#4E5E84', fog: '#2C3754', dens: 0.008, sun: '#8EA4FF', sunI: 0.45, sunP: [-14, 22, 18], hemiS: '#5A6A98', hemiG: '#2A2018', hemiI: 0.32, exp: 1.0, moon: true, sunDisk: false, fireOn: false},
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
      gr.addColorStop(0, 'rgba(255,255,255,0.45)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });
const groundTex = () => {
  const t = canvasTex(512, 512, (g) => {
    g.fillStyle = '#6E7A3E';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) {
      const v = rnd(i) * 40 - 20;
      g.fillStyle = rnd(i + 2) > 0.7 ? `rgba(${120 + v},${96 + v},${60 + v},0.6)` : `rgba(${96 + v},${118 + v},${58 + v},0.6)`;
      g.fillRect(rnd(i + 3) * 512, rnd(i + 5) * 512, 3 + rnd(i + 8) * 8, 3 + rnd(i + 9) * 8);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(50, 50);
  return t;
};
const dirtTex = () => {
  const t = canvasTex(256, 256, (g) => {
    g.fillStyle = '#8C6A44';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      const v = rnd(i + 40) * 40 - 20;
      g.fillStyle = `rgba(${120 + v},${92 + v},${60 + v},0.7)`;
      g.fillRect(rnd(i + 13) * 256, rnd(i + 15) * 256, 2 + rnd(i + 18) * 5, 2 + rnd(i + 19) * 5);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 6);
  return t;
};
const canvasCloth = (c1: string, c2: string) => {
  const t = canvasTex(256, 256, (g) => {
    g.fillStyle = c1;
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = c2;
    g.lineWidth = 3;
    for (let i = 0; i < 16; i++) {
      g.beginPath();
      g.moveTo(i * 16, 0);
      g.lineTo(i * 16, 256);
      g.stroke();
    }
  });
  return t;
};
const ballTex = () =>
  canvasTex(256, 128, (g) => {
    g.fillStyle = '#fff';
    g.fillRect(0, 0, 256, 128);
    g.fillStyle = '#111';
    for (let i = 0; i < 10; i++) {
      g.beginPath();
      const x = (i % 5) * 52 + 20 + (i > 4 ? 26 : 0),
        y = i > 4 ? 90 : 38;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        g.lineTo(x + Math.cos(a) * 13, y + Math.sin(a) * 13);
      }
      g.fill();
    }
  });

/* ---------- post: bloom + tone mapping ---------- */
const DOF = {
  uniforms: {tDiffuse: {value: null}, tDepth: {value: null}, focus: {value: 6}, coc: {value: 10}, near: {value: 0.1}, far: {value: 600}, res: {value: new THREE.Vector2(1080, 1920)}, aoStr: {value: 0}},
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform float focus; uniform float coc; uniform float near; uniform float far; uniform vec2 res; uniform float aoStr;
    varying vec2 vUv;
    float viewZ(vec2 uv){ float d = texture2D(tDepth, uv).x; float z = d*2.0-1.0; return 2.0*near*far/(far+near - z*(far-near)); }
    // depth-only screen-space ambient occlusion (optional, aoStr > 0)
    float ssao(vec2 uv){
      float z = viewZ(uv);
      float occ = 0.0;
      float rr = 26.0 * (res.x / 1080.0) / max(z, 0.3);
      for (int i = 0; i < 16; i++) {
        float fi = float(i) + 0.5;
        float r = sqrt(fi / 16.0) * rr;
        float a = fi * 2.39996;
        vec2 o = vec2(cos(a), sin(a)) * r / res;
        float dz = z - viewZ(uv + o);
        occ += smoothstep(0.004, 0.03, dz) * (1.0 - smoothstep(0.12, 0.3, dz));
      }
      return clamp(occ / 16.0 * 1.6, 0.0, 1.0);
    }
    float cocAt(vec2 uv){ float z = viewZ(uv); return clamp(coc * abs(z - focus) / max(z, 0.1), 0.0, coc); }
    void main(){
      float c = cocAt(vUv);
      vec4 acc = texture2D(tDiffuse, vUv); float w = 1.0;
      if (c > 0.6) {
        for (int i = 0; i < 20; i++) {
          float fi = float(i) + 0.5;
          float r = sqrt(fi / 20.0) * c;
          float a = fi * 2.39996;
          vec2 o = vec2(cos(a), sin(a)) * r / res;
          float cs = cocAt(vUv + o);
          float k = smoothstep(r - 1.0, r + 1.0, max(cs, c * 0.5));
          acc += texture2D(tDiffuse, vUv + o) * k; w += k;
        }
      }
      vec4 outc = acc / w;
      if (aoStr > 0.0) outc.rgb *= 1.0 - ssao(vUv) * 0.55 * aoStr;
      gl_FragColor = outc;
    }`,
};
const GRADE = {
  uniforms: {tDiffuse: {value: null}, lift: {value: new THREE.Vector3()}, gain: {value: new THREE.Vector3(1, 1, 1)}, sat: {value: 1}, con: {value: 1}, vig: {value: 0.4}, time: {value: 0}},
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform vec3 lift; uniform vec3 gain; uniform float sat; uniform float con; uniform float vig; uniform float time;
    varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time) * 43758.5453); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(0.299,0.587,0.114));
      c = mix(vec3(l), c, sat);
      c = (c - 0.5) * con + 0.5;
      c = c * gain + lift * (1.0 - c);
      vec2 q = vUv - 0.5; q.x *= 0.75;
      c *= 1.0 - vig * smoothstep(0.25, 0.8, length(q));
      c += (h(vUv * 1000.0) - 0.5) * 0.025;
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
    }`,
};
const GR: Record<Env, {lift: [number, number, number]; gain: [number, number, number]; sat: number; con: number; vig: number}> = {
  day: {lift: [0.02, 0.03, 0.05], gain: [1.02, 1.0, 0.95], sat: 0.86, con: 1.06, vig: 0.38},
  golden: {lift: [0.03, 0.02, 0.06], gain: [1.04, 0.98, 0.9], sat: 0.88, con: 1.06, vig: 0.42},
  night: {lift: [0.02, 0.04, 0.08], gain: [1.06, 0.98, 0.9], sat: 0.88, con: 1.08, vig: 0.5},
  dawn: {lift: [0.03, 0.03, 0.06], gain: [1.03, 0.99, 0.94], sat: 0.88, con: 1.05, vig: 0.38},
  tent: {lift: [0.03, 0.02, 0.03], gain: [1.05, 0.98, 0.9], sat: 0.9, con: 1.06, vig: 0.55},
  room: {lift: [0.02, 0.025, 0.05], gain: [1.06, 1.0, 0.92], sat: 0.92, con: 1.09, vig: 0.48},
  roomNight: {lift: [0.01, 0.025, 0.07], gain: [1.08, 0.97, 0.88], sat: 0.9, con: 1.1, vig: 0.6},
  cafe: {lift: [0.03, 0.02, 0.03], gain: [1.08, 1.0, 0.9], sat: 0.95, con: 1.08, vig: 0.5},
  skin: {lift: [0.03, 0.01, 0.02], gain: [1.04, 0.99, 0.96], sat: 0.95, con: 1.08, vig: 0.55},
  mall: {lift: [0.03, 0.03, 0.04], gain: [1.06, 1.02, 0.94], sat: 0.95, con: 1.1, vig: 0.4},
  toilet: {lift: [0.02, 0.03, 0.05], gain: [1.0, 1.01, 1.04], sat: 0.9, con: 1.1, vig: 0.55},
  tint: {lift: [0.03, 0.015, 0.01], gain: [1.06, 1.0, 0.94], sat: 0.95, con: 1.08, vig: 0.55},
  cafeEve: {lift: [0.04, 0.02, 0.02], gain: [1.1, 0.99, 0.86], sat: 0.98, con: 1.08, vig: 0.52},
  med: {lift: [0.02, 0.015, 0.015], gain: [1.05, 1.0, 0.96], sat: 1.0, con: 1.08, vig: 0.45},
  pastel: {lift: [0.0, 0.0, 0.0], gain: [1.0, 1.0, 1.0], sat: 1.04, con: 1.02, vig: 0.12},
  medBW: {lift: [0.03, 0.03, 0.03], gain: [1.02, 1.02, 1.02], sat: 0.0, con: 1.15, vig: 0.5},
  gut: {lift: [0.02, 0.005, 0.01], gain: [1.05, 0.98, 0.95], sat: 0.95, con: 1.08, vig: 0.55},
  dull: {lift: [0.03, 0.035, 0.05], gain: [0.98, 1.0, 1.02], sat: 0.7, con: 1.05, vig: 0.6},
  fresh: {lift: [0.0, 0.01, 0.0], gain: [1.0, 1.01, 0.99], sat: 1.04, con: 1.04, vig: 0.22},
  ice: {lift: [0.0, 0.0, 0.0], gain: [0.97, 0.98, 1.0], sat: 1.06, con: 1.1, vig: 0.2},
  warm: {lift: [0.01, 0.005, 0.0], gain: [1.03, 1.0, 0.95], sat: 1.1, con: 1.06, vig: 0.26},
  clear: {lift: [0.0, 0.0, 0.0], gain: [1.02, 1.0, 0.97], sat: 1.05, con: 1.04, vig: 0.12},
  studio: {lift: [0.01, 0.012, 0.03], gain: [1.03, 1.0, 1.0], sat: 1.04, con: 1.06, vig: 0.42},
  xray: {lift: [0.012, 0.0, 0.004], gain: [1.04, 1.0, 0.98], sat: 1.02, con: 1.1, vig: 0.62},
};
// ao: optional ground-truth ambient occlusion pass; bloom: optional override of the bloom strength
export const Post: React.FC<{cam: Cam; env: Env; t: number; ao?: number; bloom?: number; msaa?: number; dofK?: number; bloomR?: number; bloomTh?: number}> = ({cam, env, t, ao, bloom: bloomOverride, msaa, dofK, bloomR, bloomTh}) => {
  const {gl, scene, camera, size} = useThree();
  const P = useMemo(() => {
    const dt = new THREE.DepthTexture(size.width, size.height);
    const rt = new THREE.WebGLRenderTarget(size.width, size.height, {type: THREE.HalfFloatType, depthTexture: dt, samples: msaa ?? 0});
    const c = new EffectComposer(gl, rt);
    c.addPass(new RenderPass(scene, camera));
    const dof = new ShaderPass(DOF);
    dof.uniforms.tDepth.value = dt;
    c.addPass(dof);
    const b = new UnrealBloomPass(new THREE.Vector2(size.width / 2, size.height / 2), 0.5, bloomR ?? 0.55, bloomTh ?? 0.85);
    c.addPass(b);
    c.addPass(new OutputPass());
    const grade = new ShaderPass(GRADE);
    c.addPass(grade);
    dof.uniforms.aoStr.value = ao ?? 0;
    return {composer: c, bloom: b, dof, grade, rt};
  }, [gl, scene, camera, size.width, size.height, ao, msaa, bloomR, bloomTh]);
  useFrame(() => {
    const pc = camera as THREE.PerspectiveCamera;
    pc.fov = cam.fov;
    pc.position.copy(cam.pos);
    pc.lookAt(cam.look);
    pc.updateProjectionMatrix();
    const {composer, bloom, dof, grade, rt} = P;
    if (composer.readBuffer !== rt) composer.swapBuffers();
    bloom.strength = env === 'night' || env === 'tent' || env === 'roomNight' ? 0.5 : env === 'skin' ? 0.45 : env === 'tint' ? 0.16 : env === 'med' || env === 'medBW' ? 0.07 : env === 'pastel' ? 0.12 : env === 'gut' ? 0.3 : env === 'dull' ? 0.35 : env === 'fresh' ? 0.16 : env === 'ice' || env === 'clear' ? 0.0 : env === 'studio' ? 0.14 : env === 'warm' ? 0.08 : env === 'cafe' || env === 'cafeEve' || env === 'toilet' ? 0.35 : env === 'mall' ? 0.3 : 0.22;
    if (bloomOverride !== undefined) bloom.strength = bloomOverride;
    const focus = cam.pos.distanceTo(cam.look);
    dof.uniforms.focus.value = focus;
    dof.uniforms.coc.value = (env === 'room' || env === 'roomNight' || env === 'skin' || env === 'cafe' || env === 'cafeEve' || env === 'toilet' || env === 'tint' || env === 'mall' || env === 'med' || env === 'medBW' || env === 'gut' ? 26 : 16) * Math.min(1, 7 / focus) * (size.width / 1080) * (env === 'clear' ? 0 : env === 'studio' ? 0.3 : 1) * (dofK ?? 1);
    dof.uniforms.near.value = pc.near;
    dof.uniforms.far.value = pc.far;
    dof.uniforms.res.value.set(size.width * gl.getPixelRatio(), size.height * gl.getPixelRatio());
    const g = GR[env];
    grade.uniforms.lift.value.set(...g.lift);
    grade.uniforms.gain.value.set(...g.gain);
    grade.uniforms.sat.value = g.sat;
    grade.uniforms.con.value = g.con;
    grade.uniforms.vig.value = g.vig;
    grade.uniforms.time.value = t % 10;
    composer.setSize(size.width, size.height);
    composer.render();
  }, 1);
  return null;
};

export const Sky: React.FC<{env: Env}> = ({env}) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {top: {value: new THREE.Color()}, hor: {value: new THREE.Color()}},
        vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: 'uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float h = clamp(vP.y,0.0,1.0); gl_FragColor = vec4(mix(hor, top, pow(h,0.55)), 1.0); }',
      }),
    [],
  );
  mat.uniforms.top.value.set(ENV[env].top).convertSRGBToLinear();
  mat.uniforms.hor.value.set(ENV[env].hor).convertSRGBToLinear();
  return (
    <mesh material={mat}>
      <sphereGeometry args={[400, 32, 16]} />
    </mesh>
  );
};

export const SkyBody: React.FC<{env: Env}> = ({env}) => {
  const soft = useMemo(softTex, []);
  const e = ENV[env];
  if (!e.moon && !e.sunDisk) return null;
  const moon = e.moon;
  const p: [number, number, number] = moon ? [-30, 48, -190] : env === 'golden' ? [-120, 26, -150] : env === 'dawn' ? [110, 34, -160] : [60, 110, -170];
  return (
    <group position={p}>
      <mesh>
        <sphereGeometry args={[moon ? 4.5 : 9, 32, 16]} />
        <meshBasicMaterial color={moon ? new THREE.Color(0.8, 0.8, 0.75) : new THREE.Color(2.2, 1.9, 1.4)} fog={false} toneMapped={false} />
      </mesh>
      <sprite scale={[70, 70, 1]}>
        <spriteMaterial map={soft} color={moon ? '#9fb4ff' : '#FFE0A0'} transparent opacity={moon ? 0.1 : 0.3} depthWrite={false} fog={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
};

export const Clouds: React.FC<{t: number; env: Env}> = ({t, env}) => {
  const texs = useMemo(() => [cloudTex(1), cloudTex(50), cloudTex(120), cloudTex(200)], []);
  const col = env === 'night' ? '#7A8AB2' : env === 'golden' ? '#FFD2B8' : env === 'dawn' ? '#FFE6DA' : '#FFFFFF';
  return (
    <>
      {Array.from({length: 30}, (_, i) => {
        const a = (i / 30) * Math.PI * 2 + rnd(i + 40) * 0.3 + t * 0.002;
        const r = 170 + rnd(i + 3) * 90;
        return (
          <sprite key={i} position={[Math.cos(a) * r, 32 + rnd(i + 4) * 80, Math.sin(a) * r]} scale={[150 + rnd(i + 8) * 120, 55 + rnd(i + 9) * 40, 1]}>
            <spriteMaterial map={texs[i % 4]} color={col} transparent opacity={env === 'night' ? 0.7 : 0.9} depthWrite={false} fog={false} />
          </sprite>
        );
      })}
    </>
  );
};

const Ground: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(420, 420, 220, 220);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, groundH(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    return g;
  }, []);
  const tex = useMemo(groundTex, []);
  const dirt = useMemo(dirtTex, []);
  return (
    <>
      <mesh geometry={geo} receiveShadow>
        <meshStandardMaterial map={tex} roughness={1} />
      </mesh>
      {/* camp clearing + path to the car */}
      <mesh position={[0, 0.02, -1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[9, 40]} />
        <meshStandardMaterial map={dirt} roughness={1} transparent opacity={0.9} />
      </mesh>
      <mesh position={[6, 0.025, 5]} rotation={[-Math.PI / 2, 0, -0.75]} receiveShadow>
        <planeGeometry args={[2.4, 12]} />
        <meshStandardMaterial map={dirt} roughness={1} />
      </mesh>
      <mesh position={[-14, 0.025, 3]} rotation={[-Math.PI / 2, 0, 1.4]} receiveShadow>
        <planeGeometry args={[2, 30]} />
        <meshStandardMaterial map={dirt} roughness={1} />
      </mesh>
    </>
  );
};

/* ---------- vegetation (stylised 3D, faceted, vertex-coloured) ---------- */
const keepOff = (x: number, z: number, pad = 0) =>
  Math.hypot(x, z + 1) < 9 + pad ||
  (Math.abs(x - FIELD.x) < 12 + pad && Math.abs(z - FIELD.z) < 9 + pad) ||
  (Math.abs(z - TREK.z) < 2.4 + pad && x < -8 && x > -42) ||
  Math.hypot(x - CAR.x, z - CAR.z) < 4.5 + pad ||
  Math.hypot(x - 3.6, z - 7.8) < 2.6 + pad; // car-shot camera
const paint = (g: THREE.BufferGeometry, fn: (x: number, y: number, z: number) => THREE.Color) => {
  const p = g.attributes.position;
  const c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const col = fn(p.getX(i), p.getY(i), p.getZ(i));
    c[i * 3] = col.r;
    c[i * 3 + 1] = col.g;
    c[i * 3 + 2] = col.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
};
const prep = (g: THREE.BufferGeometry) => {
  const n = g.index ? g.toNonIndexed() : g;
  n.deleteAttribute('uv');
  return n;
};
const lumpy = (g: THREE.BufferGeometry, amt: number, seed: number) => {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const n = Math.sin(x * 3.1 + seed) * Math.cos(y * 2.7 + seed * 2) * Math.sin(z * 3.3 + seed * 3);
    const k = 1 + n * amt;
    p.setXYZ(i, x * k, y * k, z * k);
  }
  return g;
};
const C = (h: string) => new THREE.Color(h);
const pineGeo = () => {
  const parts: THREE.BufferGeometry[] = [];
  const trunk = new THREE.CylinderGeometry(0.16, 0.26, 1.6, 7);
  trunk.translate(0, 0.8, 0);
  parts.push(paint(prep(trunk), () => C('#5B3B22')));
  const tiers = 5;
  for (let k = 0; k < tiers; k++) {
    const r = 1.75 - k * 0.3,
      h = 1.9 - k * 0.18;
    const cone = new THREE.ConeGeometry(r, h, 9, 2);
    lumpy(cone, 0.06, k * 1.7);
    cone.translate(0, 1.5 + k * 0.95 + h / 2, 0);
    const lo = C('#1F4227').lerp(C('#2E5E33'), k / tiers),
      hi = C('#3D7A3E').lerp(C('#5E9A48'), k / tiers);
    parts.push(paint(prep(cone), (x, y) => lo.clone().lerp(hi, Math.min(1, Math.max(0, (y - (1.5 + k * 0.95)) / h)))));
  }
  return mergeGeometries(parts)!;
};
const leafyGeo = () => {
  const parts: THREE.BufferGeometry[] = [];
  const trunk = new THREE.CylinderGeometry(0.18, 0.3, 2.6, 7);
  trunk.translate(0, 1.3, 0);
  parts.push(paint(prep(trunk), () => C('#6A4A2E')));
  const blobs: [number, number, number, number][] = [
    [0, 3.4, 0, 1.55],
    [0.95, 3.0, 0.3, 1.1],
    [-0.9, 3.1, -0.2, 1.15],
    [0.2, 4.3, -0.3, 1.1],
    [-0.3, 2.9, 0.9, 0.95],
  ];
  blobs.forEach(([x, y, z, r], k) => {
    const b = new THREE.IcosahedronGeometry(r, 1);
    lumpy(b, 0.12, k * 2.3);
    b.translate(x, y, z);
    parts.push(paint(prep(b), (px, py) => C('#2F5A26').lerp(C('#79A94A'), Math.min(1, Math.max(0, (py - y + r) / (2 * r)) ** 1.3))));
  });
  return mergeGeometries(parts)!;
};
const bushGeo = () => {
  const parts: THREE.BufferGeometry[] = [];
  [
    [0, 0.45, 0, 0.6],
    [0.5, 0.35, 0.15, 0.45],
    [-0.45, 0.35, -0.1, 0.48],
  ].forEach(([x, y, z, r], k) => {
    const b = new THREE.IcosahedronGeometry(r, 1);
    lumpy(b, 0.14, k + 4);
    b.translate(x, y, z);
    parts.push(paint(prep(b), (px, py) => C('#2C5226').lerp(C('#6E9C42'), Math.min(1, Math.max(0, py / 1.0)))));
  });
  return mergeGeometries(parts)!;
};
const rockGeo = () => {
  const r = new THREE.DodecahedronGeometry(0.5, 0);
  lumpy(r, 0.2, 9);
  r.scale(1, 0.6, 0.85);
  r.translate(0, 0.15, 0);
  return paint(prep(r), (x, y) => C('#6E6A64').lerp(C('#A39E94'), Math.min(1, Math.max(0, (y + 0.1) / 0.5))));
};

/* swaying grass: tapered blades, dark roots → light tips, plus little flowers */
const Grass: React.FC<{t: number}> = ({t}) => {
  const N = 38000;
  const {mesh, flowers, uni} = useMemo(() => {
    const blade = new THREE.PlaneGeometry(0.085, 0.6, 1, 4);
    const pa = blade.attributes.position;
    for (let i = 0; i < pa.count; i++) {
      const y = Math.min(0.6, Math.max(0, pa.getY(i) + 0.3));
      pa.setX(i, pa.getX(i) * (1 - (y / 0.6) ** 1.4));
      pa.setZ(i, (y / 0.6) ** 2 * 0.08);
      pa.setY(i, y);
    }
    paint(blade, (x, y) => C('#2F4A1C').lerp(C('#C8D27A'), Math.max(0, y / 0.6) ** 0.9));
    const uni = {uTime: {value: 0}};
    const mat = new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.85, side: THREE.DoubleSide});
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uni.uTime;
      sh.vertexShader =
        'uniform float uTime;\n' +
        sh.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
         vec4 ip = instanceMatrix[3];
         float h = position.y / 0.6;
         float s = sin(uTime*1.8 + ip.x*0.35 + ip.z*0.27) * 0.5 + sin(uTime*3.1 + ip.x) * 0.15;
         transformed.x += s * h * h * 0.2;
         transformed.z += s * h * h * 0.1;`,
        );
    };
    const mesh = new THREE.InstancedMesh(blade, mat, N);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const col = new THREE.Color();
    let n = 0;
    for (let i = 0; n < N && i < N * 4; i++) {
      // denser near the camp ring, thinner far away
      const r = 8.6 + Math.pow(rnd(i * 2 + 1), 1.15) * 62;
      const a = rnd(i * 2 + 2) * Math.PI * 2;
      const x = Math.cos(a) * r,
        z = Math.sin(a) * r;
      if (keepOff(x, z, -0.4)) continue;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd(i + 77) * Math.PI);
      const s2 = 0.7 + rnd(i + 31) * 0.9;
      m.compose(new THREE.Vector3(x, groundH(x, z), z), q, new THREE.Vector3(s2, s2 * (0.7 + rnd(i + 5) * 0.9), s2));
      mesh.setMatrixAt(n, m);
      col.setHSL(0.16 + rnd(i + 9) * 0.08, 0.35, 0.72 + rnd(i + 11) * 0.28);
      mesh.setColorAt(n, col);
      n++;
    }
    mesh.count = n;
    mesh.receiveShadow = true;
    // flowers
    const FN = 900;
    const flowers = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.05, 0), new THREE.MeshStandardMaterial({roughness: 0.6}), FN);
    const fc = ['#FFFFFF', '#FFE45C', '#F49AC1', '#B9A4F0'];
    let fn = 0;
    for (let i = 0; fn < FN && i < FN * 6; i++) {
      const r = 9.5 + rnd(i + 4000) * 34;
      const a = rnd(i + 5000) * Math.PI * 2;
      const x = Math.cos(a) * r,
        z = Math.sin(a) * r;
      if (keepOff(x, z)) continue;
      m.compose(new THREE.Vector3(x, groundH(x, z) + 0.32 + rnd(i) * 0.15, z), q, new THREE.Vector3(1, 1, 1));
      flowers.setMatrixAt(fn, m);
      flowers.setColorAt(fn, col.set(fc[i % 4]));
      fn++;
    }
    flowers.count = fn;
    return {mesh, flowers, uni};
  }, []);
  uni.uTime.value = t;
  return (
    <>
      <primitive object={mesh} />
      <primitive object={flowers} />
    </>
  );
};

/* forest: tiered pines + round leafy trees on the edges and around the trek trail, bushes, rocks */
const scatter = (n: number, seed: number, gen: (i: number) => [number, number] | null) => {
  const out: [number, number, number, number][] = [];
  for (let i = 0; out.length < n && i < n * 8; i++) {
    const p = gen(i + seed);
    if (!p) continue;
    out.push([p[0], p[1], 0.75 + rnd(i + seed + 11) * 0.7, rnd(i + seed + 3) * Math.PI * 2]);
  }
  return out;
};
const Inst: React.FC<{geo: THREE.BufferGeometry; pts: [number, number, number, number][]; shadow?: boolean; tint?: number}> = ({geo, pts, shadow = true, tint = 0.18}) => {
  const mesh = useMemo(() => {
    const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.9, flatShading: true}), pts.length);
    const m = new THREE.Matrix4();
    const col = new THREE.Color();
    pts.forEach(([x, z, s, r], k) => {
      m.compose(new THREE.Vector3(x, groundH(x, z) - 0.05, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r), new THREE.Vector3(s, s * (0.9 + rnd(k + 70) * 0.25), s));
      mesh.setMatrixAt(k, m);
      col.setHSL(0.25 + (rnd(k + 90) - 0.5) * 0.06, 0.2, 1 - tint + rnd(k + 91) * tint);
      mesh.setColorAt(k, col);
    });
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    return mesh;
  }, [geo, pts, shadow, tint]);
  return <primitive object={mesh} />;
};
const Trees: React.FC = () => {
  const g = useMemo(() => ({pine: pineGeo(), leafy: leafyGeo(), bush: bushGeo(), rock: rockGeo()}), []);
  const pts = useMemo(() => {
    const ring = (i: number, r0: number, r1: number): [number, number] => {
      const r = r0 + rnd(i * 3 + 1) * (r1 - r0),
        a = rnd(i * 3 + 2) * Math.PI * 2;
      return [Math.cos(a) * r, Math.sin(a) * r];
    };
    const trek = (i: number): [number, number] | null => {
      const x = -55 + rnd(i * 5 + 1) * 34,
        z = TREK.z - 22 + rnd(i * 5 + 2) * 44;
      if (x > -33 && x < -18 && z > TREK.z && z < TREK.z + 8) return null; // camera corridor
      return Math.abs(z - TREK.z) < 4.2 ? null : [x, z];
    };
    const ok = (p: [number, number] | null, pad: number) => (p && !keepOff(p[0], p[1], pad) ? p : null);
    return {
      pine: [...scatter(170, 100, (i) => ok(ring(i, 26, 95), 7)), ...scatter(110, 300, (i) => ok(trek(i), 2))],
      leafy: [...scatter(110, 600, (i) => ok(ring(i, 22, 80), 7)), ...scatter(60, 800, (i) => ok(trek(i + 50), 1.5))],
      bush: scatter(260, 1000, (i) => ok(ring(i, 10.5, 40), 1.2)),
      rock: scatter(90, 1400, (i) => ok(ring(i, 9.5, 45), 0.6)),
    };
  }, []);
  return (
    <>
      <Inst geo={g.pine} pts={pts.pine} />
      <Inst geo={g.leafy} pts={pts.leafy} />
      <Inst geo={g.bush} pts={pts.bush} tint={0.25} />
      <Inst geo={g.rock} pts={pts.rock} shadow={false} tint={0.1} />
    </>
  );
};

/* camping tent — cartoon style per user's reference: beige canvas dome on a rectangular base, brown bathtub band,
   crossing poles with clips, arched dark doorway with rolled-up flap, corner stakes, black outline */
const TA = 1.45,
  TB = 1.05,
  TH = 1.55;
const tf = (u: number) => Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(u)), 3)), 0.45);
const tentY = (x: number, z: number) => TH * tf(x / TA) * tf(z / TB);
const TENT_LINE = '#1E1612';
const tentBodyGeo = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    const N = 48;
    const pos: number[] = [];
    const col: number[] = [];
    const idx: number[] = [];
    const beige = new THREE.Color('#F2DCB4'),
      band = new THREE.Color('#6E4B35');
    for (let j = 0; j <= N; j++)
      for (let i = 0; i <= N; i++) {
        // cosine spacing packs vertices near the steep walls
        const u = -Math.cos((i / N) * Math.PI),
          v = -Math.cos((j / N) * Math.PI);
        const x = u * TA,
          z = v * TB,
          y = tentY(x, z);
        pos.push(x, y, z);
        const c = y < 0.26 ? band : beige;
        col.push(c.r, c.g, c.b);
      }
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const a = j * (N + 1) + i,
          b = a + 1,
          c = a + N + 1,
          d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
})();
const surfCurve = (f: (k: number) => [number, number], lift = 0.025) =>
  new THREE.CatmullRomCurve3(
    Array.from({length: 33}, (_, i) => {
      const [x, z] = f(-1 + (2 * i) / 32);
      return new THREE.Vector3(x * 1.01, tentY(x * 0.999, z * 0.999) + lift, z * 1.01);
    }),
  );
const tentLines = (() => {
  let L: {poles: THREE.TubeGeometry[]; seams: THREE.TubeGeometry[]; clips: THREE.Vector3[]} | null = null;
  return () => {
    if (L) return L;
    const d1 = surfCurve((k) => [k * TA * 0.985, k * TB * 0.985]);
    const d2 = surfCurve((k) => [k * TA * 0.985, -k * TB * 0.985]);
    const poles = [d1, d2].map((c) => new THREE.TubeGeometry(c, 64, 0.028, 6, false));
    const seamDefs: ((k: number) => [number, number])[] = [
      (k) => [k * TA * 0.99, 0.55 * TB],
      (k) => [k * TA * 0.99, -0.55 * TB],
      (k) => [-0.62 * TA, k * TB * 0.99],
      (k) => [0.62 * TA, k * TB * 0.99],
    ];
    const seams = seamDefs.map((f) => new THREE.TubeGeometry(surfCurve(f, 0.012), 48, 0.012, 4, false));
    const clips = [-0.75, -0.4, 0.4, 0.75].flatMap((k) => [d1.getPoint((k + 1) / 2), d2.getPoint((k + 1) / 2)]);
    L = {poles, seams, clips};
    return L;
  };
})();
const doorShape = (w: number, h: number) => {
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0);
  sh.lineTo(w / 2, 0);
  sh.bezierCurveTo(w / 2 + 0.04, h * 0.55, w * 0.3, h, 0, h);
  sh.bezierCurveTo(-w * 0.3, h, -w / 2 - 0.04, h * 0.55, -w / 2, 0);
  return sh;
};
export const DomeTent: React.FC<{p: THREE.Vector3; color?: string; rot?: number; s?: number; pitch?: number; glow?: boolean}> = ({p, rot = 0, s = 1, pitch = 1, glow}) => {
  const body = tentBodyGeo();
  const L = tentLines();
  const door = useMemo(() => new THREE.ShapeGeometry(doorShape(1.05, 1.02), 16), []);
  const doorRim = useMemo(() => new THREE.ShapeGeometry(doorShape(1.17, 1.1), 16), []);
  const dz = 0.955;
  return (
    <group position={[p.x, groundH(p.x, p.z), p.z]} rotation={[0, rot, 0]} scale={[s, s * Math.max(0.05, pitch), s]}>
      <mesh geometry={body} castShadow receiveShadow>
        <meshLambertMaterial vertexColors side={THREE.DoubleSide} />
      </mesh>
      {/* ink outline (inverted hull) */}
      <mesh geometry={body} scale={[1.025, 1.025, 1.035]}>
        <meshBasicMaterial color={TENT_LINE} side={THREE.BackSide} />
      </mesh>
      {L.poles.map((g, i) => (
        <mesh key={`p${i}`} geometry={g} castShadow>
          <meshLambertMaterial color="#F6EAD2" />
        </mesh>
      ))}
      {L.poles.map((g, i) => (
        <mesh key={`po${i}`} geometry={g} scale={[1.004, 1.004, 1.004]}>
          <meshBasicMaterial color={TENT_LINE} side={THREE.BackSide} />
        </mesh>
      ))}
      {L.seams.map((g, i) => (
        <mesh key={`s${i}`} geometry={g}>
          <meshBasicMaterial color={TENT_LINE} />
        </mesh>
      ))}
      {L.clips.map((c, i) => (
        <mesh key={`c${i}`} position={c}>
          <boxGeometry args={[0.09, 0.09, 0.09]} />
          <meshLambertMaterial color="#4A3226" />
        </mesh>
      ))}
      {/* doorway */}
      <group position={[0, 0.07, dz]} rotation={[-0.16, 0, 0]}>
        <mesh geometry={doorRim} position={[0, -0.03, 0.005]}>
          <meshBasicMaterial color={TENT_LINE} />
        </mesh>
        <mesh geometry={door} position={[0, 0, 0.012]}>
          <meshLambertMaterial color={glow ? '#FFC27A' : '#7A5236'} emissive={glow ? '#FF9A40' : '#000'} emissiveIntensity={glow ? 1.1 : 0} />
        </mesh>
        <mesh position={[0, 0.17, 0.016]}>
          <planeGeometry args={[0.98, 0.3]} />
          <meshLambertMaterial color={glow ? '#E8A060' : '#4A3326'} emissive={glow ? '#C86A20' : '#000'} emissiveIntensity={glow ? 0.6 : 0} />
        </mesh>
        {/* rolled-up flap with straps */}
        <mesh position={[0, 1.12, 0.06]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.085, 0.085, 1.25, 14]} />
          <meshLambertMaterial color="#EFD6AA" />
        </mesh>
        <mesh position={[0, 1.12, 0.06]} rotation={[0, 0, Math.PI / 2]} scale={[1.18, 1.03, 1.18]}>
          <cylinderGeometry args={[0.085, 0.085, 1.25, 14]} />
          <meshBasicMaterial color={TENT_LINE} side={THREE.BackSide} />
        </mesh>
        {[-0.38, 0.38].map((x) => (
          <mesh key={x} position={[x, 1.12, 0.06]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.1, 0.1, 0.07, 14]} />
            <meshLambertMaterial color="#3A2820" />
          </mesh>
        ))}
      </group>
      {/* corner stakes */}
      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([sx, sz], k) => (
        <mesh key={k} position={[sx * (TA + 0.12), 0.06, sz * (TB + 0.1)]} rotation={[sz * 0.3, 0, -sx * 0.3]}>
          <cylinderGeometry args={[0.03, 0.02, 0.22, 6]} />
          <meshLambertMaterial color="#3A2820" />
        </mesh>
      ))}
    </group>
  );
};

/* car: hatchback SUV built from an extruded side profile; rear hatch open with boxes in the boot.
   Rear (local -x) faces the camp. */
export const CAR_ROT = -0.61;
export const carLocal = (x: number, z: number) =>
  new THREE.Vector3(CAR.x + x * Math.cos(CAR_ROT) + z * Math.sin(CAR_ROT), 0, CAR.z - x * Math.sin(CAR_ROT) + z * Math.cos(CAR_ROT));
const profile = (pts: [number, number][]) => {
  const sh = new THREE.Shape();
  sh.moveTo(pts[0][0], pts[0][1]);
  pts.slice(1).forEach(([x, y]) => sh.lineTo(x, y));
  sh.closePath();
  return sh;
};
const ext = (pts: [number, number][], depth: number, bevel: number) => {
  const g = new THREE.ExtrudeGeometry(profile(pts), {depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 8});
  g.translate(0, 0, -depth / 2);
  return g;
};
const Wheel: React.FC<{x: number; z: number}> = ({x, z}) => (
  <group position={[x, 0.4, z]} rotation={[Math.PI / 2, 0, 0]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.4, 0.4, 0.3, 28]} />
      <meshStandardMaterial color="#181818" roughness={0.9} />
    </mesh>
    <mesh position={[0, z > 0 ? 0.16 : -0.16, 0]}>
      <cylinderGeometry args={[0.24, 0.24, 0.04, 20]} />
      <meshStandardMaterial color="#C9CDD2" metalness={0.8} roughness={0.3} />
    </mesh>
    {Array.from({length: 5}, (_, k) => (
      <mesh key={k} position={[Math.cos((k * 2 * Math.PI) / 5) * 0.12, z > 0 ? 0.185 : -0.185, Math.sin((k * 2 * Math.PI) / 5) * 0.12]}>
        <cylinderGeometry args={[0.035, 0.035, 0.02, 8]} />
        <meshStandardMaterial color="#5A5F66" metalness={0.6} />
      </mesh>
    ))}
  </group>
);
export const Car: React.FC<{t: number; p?: THREE.Vector3; rot?: number; color?: string; boot?: boolean; rack?: boolean}> = ({p = CAR, rot = CAR_ROT, color = '#C63B33', boot = true, rack = true}) => {
  const geo = useMemo(() => {
    const body = ext(
      [
        [-2.2, 0.32],
        [2.15, 0.32],
        [2.28, 0.55],
        [2.25, 0.85],
        [2.05, 1.02],
        [0.95, 1.1],
        [0.25, 1.62],
        [-1.75, 1.66],
        [-2.0, 1.56],
        [-2.02, 1.12],
        [-2.28, 1.05],
        [-2.3, 0.55],
      ],
      1.72,
      0.08,
    );
    const glass = ext(
      [
        [0.88, 1.13],
        [0.27, 1.56],
        [-1.68, 1.6],
        [-1.9, 1.5],
        [-1.92, 1.13],
      ],
      1.78,
      0.04,
    );
    return {body, glass};
  }, []);
  const red = <meshStandardMaterial color={color} roughness={0.32} metalness={0.35} />;
  return (
    <group position={[p.x, 0, p.z]} rotation={[0, rot, 0]}>
      <mesh geometry={geo.body} castShadow receiveShadow>
        {red}
      </mesh>
      <mesh geometry={geo.glass}>
        <meshStandardMaterial color="#1E2C3A" roughness={0.08} metalness={0.7} />
      </mesh>
      {/* pillars between windows */}
      {[-0.55, 0.3].map((x) => (
        <mesh key={x} position={[x, 1.36, 0]}>
          <boxGeometry args={[0.09, 0.5, 1.9]} />
          {red}
        </mesh>
      ))}
      {/* black trim: bumpers, sills, wheel arches */}
      <mesh position={[2.3, 0.5, 0]} castShadow>
        <boxGeometry args={[0.14, 0.28, 1.86]} />
        <meshStandardMaterial color="#222" roughness={0.7} />
      </mesh>
      <mesh position={[-2.34, 0.5, 0]} castShadow>
        <boxGeometry args={[0.14, 0.28, 1.86]} />
        <meshStandardMaterial color="#222" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.36, 0]}>
        <boxGeometry args={[3.0, 0.1, 1.9]} />
        <meshStandardMaterial color="#222" roughness={0.7} />
      </mesh>
      {[
        [1.45, 0.92],
        [1.45, -0.92],
        [-1.4, 0.92],
        [-1.4, -0.92],
      ].map(([x, z], k) => (
        <mesh key={k} position={[x, 0.42, z * 1.01]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.5, 0.5, 0.06, 24, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#2A2A2A" roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <Wheel x={1.45} z={0.95} />
      <Wheel x={1.45} z={-0.95} />
      <Wheel x={-1.4} z={0.95} />
      <Wheel x={-1.4} z={-0.95} />
      {/* lights, grille, mirrors, handles */}
      {[0.6, -0.6].map((z) => (
        <group key={z}>
          <mesh position={[2.3, 0.86, z]}>
            <boxGeometry args={[0.06, 0.14, 0.36]} />
            <meshStandardMaterial color="#FFF6D8" emissive="#FFE9A8" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[-2.34, 0.92, z * 1.2]}>
            <boxGeometry args={[0.06, 0.2, 0.2]} />
            <meshStandardMaterial color="#D0202A" emissive="#A01018" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0.82, 1.16, z * 1.7]} castShadow>
            <boxGeometry args={[0.16, 0.14, 0.12]} />
            {red}
          </mesh>
          {[0.45, -0.75].map((x) => (
            <mesh key={x} position={[x, 0.98, z * 1.5]}>
              <boxGeometry args={[0.22, 0.04, 0.06]} />
              <meshStandardMaterial color="#333" />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[2.33, 0.66, 0]}>
        <boxGeometry args={[0.04, 0.16, 0.9]} />
        <meshStandardMaterial color="#1A1A1A" metalness={0.5} />
      </mesh>
      {rack && (
        <>
      {/* roof rack + bag */}
      {[0.65, -0.65].map((z) => (
        <mesh key={z} position={[-0.7, 1.78, z]}>
          <boxGeometry args={[2.0, 0.05, 0.06]} />
          <meshStandardMaterial color="#2A2A2A" metalness={0.6} />
        </mesh>
      ))}
      <mesh position={[-0.7, 1.95, 0]} castShadow>
        <boxGeometry args={[1.4, 0.3, 1.0]} />
        <meshStandardMaterial color="#3D5A3A" roughness={0.9} />
      </mesh>
        </>
      )}
      {boot && (
        <>
      {/* open boot: dark opening, boxes inside, hatch lifted */}
      <mesh position={[-1.3, 1.32, 0]}>
        <boxGeometry args={[0.04, 0.5, 1.6]} />
        <meshStandardMaterial color="#2A2420" />
      </mesh>
      {[
        [-1.95, 1.3, -0.42, '#C08A52'],
        [-1.95, 1.3, 0.4, '#B57B45'],
        [-1.85, 1.62, 0.0, '#CF9A62'],
      ].map(([x, y, z, c], k) => (
        <mesh key={k} position={[x as number, y as number, z as number]} castShadow>
          <boxGeometry args={[0.55, 0.32, 0.62]} />
          <meshStandardMaterial color={c as string} roughness={0.9} />
        </mesh>
      ))}
      <group position={[-1.95, 1.68, 0]} rotation={[0, 0, -1.15]}>
        <mesh position={[-0.55, 0, 0]} castShadow>
          <boxGeometry args={[1.1, 0.06, 1.74]} />
          {red}
        </mesh>
        <mesh position={[-0.55, -0.035, 0]}>
          <boxGeometry args={[1.0, 0.01, 1.6]} />
          <meshStandardMaterial color="#9A928C" emissive="#3A3634" roughness={0.9} />
        </mesh>
        <mesh position={[-0.55, 0.04, 0]}>
          <boxGeometry args={[0.8, 0.02, 1.4]} />
          <meshStandardMaterial color="#1E2C3A" roughness={0.08} metalness={0.7} />
        </mesh>
      </group>
        </>
      )}
    </group>
  );
};

const Table: React.FC<{t: number; steam: boolean}> = ({t, steam}) => {
  const soft = useMemo(softTex, []);
  return (
    <group position={[TABLE.x, 0, TABLE.z]}>
      <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.08, 1.0]} />
        <meshStandardMaterial color="#C9A27A" roughness={0.8} />
      </mesh>
      {[
        [-1, -0.4],
        [1, -0.4],
        [-1, 0.4],
        [1, 0.4],
      ].map(([x, z], k) => (
        <mesh key={k} position={[x, 0.4, z]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.8]} />
          <meshStandardMaterial color="#555" />
        </mesh>
      ))}
      <mesh position={[-0.5, 0.95, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.26, 0.28, 16]} />
        <meshStandardMaterial color="#9AA2AA" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0.4, 0.86, 0]} castShadow>
        <boxGeometry args={[0.5, 0.06, 0.35]} />
        <meshStandardMaterial color="#3B6EA8" />
      </mesh>
      {steam &&
        Array.from({length: 8}, (_, i) => {
          const k = ((t * 0.6 + i / 8) % 1) as number;
          return (
            <sprite key={i} position={[-0.5 + Math.sin(i * 2 + k * 4) * 0.1, 1.15 + k * 1.4, 0]} scale={[0.3 + k * 0.6, 0.3 + k * 0.6, 1]}>
              <spriteMaterial map={soft} color="#ffffff" transparent opacity={0.35 * Math.sin(k * Math.PI)} depthWrite={false} />
            </sprite>
          );
        })}
    </group>
  );
};

const WoodPile: React.FC = () => (
  <group position={[WOODPILE.x, 0, WOODPILE.z]}>
    {Array.from({length: 7}, (_, i) => (
      <mesh key={i} position={[(i % 4) * 0.18 - 0.27, 0.12 + Math.floor(i / 4) * 0.2, 0]} rotation={[Math.PI / 2, 0, 0.1 * (i % 3)]} castShadow>
        <cylinderGeometry args={[0.09, 0.09, 1.1, 8]} />
        <meshStandardMaterial color="#7A5232" roughness={1} />
      </mesh>
    ))}
  </group>
);

const Logs: React.FC = () => (
  <>
    {SEATS.map((s, i) => (
      <mesh key={i} position={[s.x, 0.18, s.z - 0.15]} rotation={[0, Math.atan2(s.x - FIRE.x, s.z - FIRE.z) + Math.PI / 2, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.2, 1.1, 10]} />
        <meshStandardMaterial color="#6E4B2C" roughness={1} />
      </mesh>
    ))}
  </>
);

const Goals: React.FC = () => (
  <>
    {[-9, 9].map((x) => (
      <group key={x} position={[FIELD.x + x, 0, FIELD.z]} rotation={[0, Math.PI / 2, 0]}>
        {[-1.4, 1.4].map((z) => (
          <mesh key={z} position={[z, 0.8, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 1.6]} />
            <meshStandardMaterial color="#F2F2F2" />
          </mesh>
        ))}
        <mesh position={[0, 1.6, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.06, 0.06, 2.8]} />
          <meshStandardMaterial color="#F2F2F2" />
        </mesh>
      </group>
    ))}
  </>
);

export const Ball: React.FC<{p: THREE.Vector3; t: number}> = ({p, t}) => {
  const tex = useMemo(ballTex, []);
  return (
    <mesh position={p} rotation={[t * 6, t * 3, 0]} castShadow>
      <sphereGeometry args={[0.18, 20, 14]} />
      <meshStandardMaterial map={tex} roughness={0.6} />
    </mesh>
  );
};

/* flame cluster */
const Flame: React.FC<{p: THREE.Vector3; t: number; size?: number; light?: number; seed?: number}> = ({p, t, size = 1, light = 22, seed = 0}) => {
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

const Campfire: React.FC<{t: number; lit: boolean}> = ({t, lit}) => {
  const soft = useMemo(softTex, []);
  return (
    <group position={FIRE}>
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
          <meshStandardMaterial color="#3a2414" emissive="#ff4a00" emissiveIntensity={lit ? 0.35 : 0} />
        </mesh>
      ))}
      {lit && (
        <>
          <Flame p={new THREE.Vector3(0, 0.1, 0)} t={t} size={1} light={22} />
          {Array.from({length: 14}, (_, i) => {
            const life = 4;
            const k = ((t + i * (life / 14)) % life) / life;
            return (
              <sprite key={`s${i}`} position={[Math.sin(i * 2.3 + k * 3) * 0.3 + k * 0.9, 1.2 + k * 6, Math.cos(i) * 0.2 - k * 0.6]} scale={[0.8 + k * 3.2, 0.8 + k * 3.2, 1]}>
                <spriteMaterial map={soft} color="#8a8f9c" transparent opacity={0.25 * Math.sin(k * Math.PI)} depthWrite={false} />
              </sprite>
            );
          })}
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
        </>
      )}
    </group>
  );
};

const Lantern: React.FC<{p: [number, number, number]; t: number; on: boolean; seed: number}> = ({p, t, on, seed}) => {
  const y0 = groundH(p[0], p[2]);
  return (
    <group position={[p[0], y0, p[2]]}>
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 1.8]} />
        <meshStandardMaterial color="#333" />
      </mesh>
      <mesh position={[0, 1.85, 0]}>
        <cylinderGeometry args={[0.12, 0.14, 0.26, 10]} />
        <meshStandardMaterial color="#FFE7A8" emissive="#FFB24A" emissiveIntensity={on ? 2.2 : 0} toneMapped={!on} />
      </mesh>
      {on && <pointLight position={[0, 1.85, 0]} color="#FFB060" intensity={6 + Math.sin(t * 9 + seed) * 0.5} distance={9} decay={1.6} />}
    </group>
  );
};

/* tent interior set (separate place, far away) */
export const TENT_IN = new THREE.Vector3(200, 0, 200);
const TentInterior: React.FC<{t: number}> = ({t}) => {
  const floor = useMemo(() => canvasCloth('#6E4B35', '#634230'), []);
  const body = tentBodyGeo();
  const L = tentLines();
  return (
    <group position={TENT_IN}>
      <group scale={[3.0, 1.85, 3.3]}>
        <mesh geometry={body}>
          <meshLambertMaterial vertexColors side={THREE.BackSide} />
        </mesh>
        {L.seams.map((g, i) => (
          <mesh key={i} geometry={g} scale={[0.985, 0.985, 0.985]}>
            <meshBasicMaterial color="#B89A70" />
          </mesh>
        ))}
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[TA * 6, TB * 6.6]} />
        <meshStandardMaterial map={floor} roughness={1} />
      </mesh>
      {/* sleeping bags */}
      {[-1.4, 1.5].map((x, k) => (
        <mesh key={x} position={[x, 0.12, -0.6]} rotation={[0, 0.1 * (k ? 1 : -1), 0]} castShadow receiveShadow>
          <boxGeometry args={[0.9, 0.22, 2.2]} />
          <meshStandardMaterial color={k ? '#E0A030' : '#C8433A'} roughness={0.9} />
        </mesh>
      ))}
      {/* backpack */}
      <group position={[0.55, 0, -1.2]}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[0.7, 0.9, 0.45]} />
          <meshStandardMaterial color="#4E6E3A" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.55, 0.25]} castShadow>
          <boxGeometry args={[0.5, 0.4, 0.12]} />
          <meshStandardMaterial color="#5E8046" />
        </mesh>
      </group>
      {/* hanging lantern */}
      <mesh position={[0, 2.6, 0]}>
        <cylinderGeometry args={[0.13, 0.15, 0.3, 10]} />
        <meshStandardMaterial color="#FFE7A8" emissive="#FFB24A" emissiveIntensity={2.4} toneMapped={false} />
      </mesh>
      <pointLight position={[0, 2.4, 0.2]} color="#FFC07A" intensity={15 + Math.sin(t * 7) * 0.6} distance={10} decay={1.4} castShadow />
    </group>
  );
};


/* camp clutter: fairy lights, chairs, cooler, crates, packs */
const FAIRY: [number, number, number][] = [
  [-6.2, 2.5, -2.6],
  [-1.2, 2.6, -5.4],
  [3.4, 2.5, -4.6],
  [6.6, 2.5, -1.4],
];
const Props: React.FC<{night: boolean}> = ({night}) => {
  const {wire, bulbs} = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k < FAIRY.length - 1; k++) {
      const A = new THREE.Vector3(...FAIRY[k]),
        B = new THREE.Vector3(...FAIRY[k + 1]);
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const p = A.clone().lerp(B, u);
        p.y -= Math.sin(u * Math.PI) * 0.55;
        if (!(k > 0 && i === 0)) pts.push(p);
      }
    }
    const wire = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.012, 4, false);
    const bulbs = pts.filter((_, i) => i % 1 === 0);
    return {wire, bulbs};
  }, []);
  const cols = ['#FFD27A', '#FFB060', '#FFE8A8'];
  return (
    <>
      {FAIRY.map((p, i) => (
        <mesh key={i} position={[p[0], p[1] / 2, p[2]]} castShadow>
          <cylinderGeometry args={[0.035, 0.04, p[1], 6]} />
          <meshStandardMaterial color="#5A4636" roughness={0.9} />
        </mesh>
      ))}
      <mesh geometry={wire}>
        <meshBasicMaterial color="#1A1612" />
      </mesh>
      {bulbs.map((b, i) => (
        <mesh key={i} position={[b.x, b.y - 0.06, b.z]}>
          <sphereGeometry args={[0.05, 8, 6]} />
          <meshStandardMaterial color={cols[i % 3]} emissive={cols[i % 3]} emissiveIntensity={night ? 3.2 : 0.15} toneMapped={!night} />
        </mesh>
      ))}
      {night && [3, 14, 25, 36].map((i) => bulbs[i] && <pointLight key={i} position={bulbs[i]} color="#FFC070" intensity={2.2} distance={6} decay={1.8} />)}
      {/* camping chairs */}
      {(
        [
          [-4.4, -1.2, 0.6, '#2E6B5A'],
          [5.6, -3.4, -0.9, '#B8462E'],
        ] as [number, number, number, string][]
      ).map(([x, z, r, c], k) => (
        <group key={k} position={[x, 0, z]} rotation={[0, r, 0]}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <boxGeometry args={[0.55, 0.06, 0.5]} />
            <meshStandardMaterial color={c} roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.78, -0.24]} rotation={[-0.2, 0, 0]} castShadow>
            <boxGeometry args={[0.55, 0.6, 0.05]} />
            <meshStandardMaterial color={c} roughness={0.9} />
          </mesh>
          {[-0.26, 0.26].map((dx) =>
            [-0.2, 0.2].map((dz) => (
              <mesh key={`${dx}${dz}`} position={[dx, 0.22, dz]} rotation={[dz * 1.2, 0, 0]}>
                <cylinderGeometry args={[0.015, 0.015, 0.5, 5]} />
                <meshStandardMaterial color="#888" metalness={0.6} />
              </mesh>
            )),
          )}
        </group>
      ))}
      {/* cooler box */}
      <group position={[6.6, 0, 0.2]} rotation={[0, 0.4, 0]}>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.7, 0.42, 0.45]} />
          <meshStandardMaterial color="#2F6FB8" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.46, 0]} castShadow>
          <boxGeometry args={[0.74, 0.08, 0.49]} />
          <meshStandardMaterial color="#F2F2F0" roughness={0.5} />
        </mesh>
      </group>
      {/* wooden crates + water jug */}
      {(
        [
          [7.3, 0.25, 3.4, 0.3],
          [7.9, 0.25, 3.9, -0.2],
          [7.6, 0.75, 3.6, 0.1],
        ] as [number, number, number, number][]
      ).map(([x, y, z, r], k) => (
        <mesh key={k} position={[x, y, z]} rotation={[0, r, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.5, 0.5, 0.5]} />
          <meshStandardMaterial color={k === 2 ? '#A97B4C' : '#8E6238'} roughness={0.95} />
        </mesh>
      ))}
      <mesh position={[3.9, 0.98, 1.1]} castShadow>
        <cylinderGeometry args={[0.12, 0.12, 0.3, 12]} />
        <meshStandardMaterial color="#3A8FD0" roughness={0.3} transparent opacity={0.85} />
      </mesh>
      {/* backpacks by the tents */}
      {(
        [
          [-0.3, -6.9, '#C0562E'],
          [-5.4, -4.0, '#3D5A3A'],
          [3.4, -5.4, '#2F4F7A'],
        ] as [number, number, string][]
      ).map(([x, z, c], k) => (
        <mesh key={k} position={[x, 0.3, z]} rotation={[0.15, k, 0]} castShadow>
          <boxGeometry args={[0.42, 0.6, 0.3]} />
          <meshStandardMaterial color={c} roughness={0.9} />
        </mesh>
      ))}
    </>
  );
};

export type WorldProps = {t: number; env: Env; cam: Cam; pitch?: number; ball?: THREE.Vector3 | null; tentGlow?: boolean; blobs?: THREE.Vector3[]; honey?: number; lamp?: boolean; skinT?: SkinTimes; house?: HouseProps; tube?: {t0: number; img: HTMLImageElement; aspect: number}; tint?: {T: TintTimes; img: HTMLImageElement | null; aspect: number}};

export const Blobs: React.FC<{ps: THREE.Vector3[]}> = ({ps}) => {
  const soft = useMemo(softTex, []);
  return (
    <>
      {ps.map((p, i) => (
        <mesh key={i} position={[p.x, p.y + 0.03, p.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.2, 0.65]} />
          <meshBasicMaterial map={soft} color="#000" transparent opacity={0.5} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
};

export const World: React.FC<WorldProps> = ({t, env, cam, pitch = 1, ball, tentGlow, blobs = [], honey, lamp, skinT, house, tube, tint}) => {
  const {scene, gl} = useThree();
  const e = ENV[env];
  useMemo(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.VSMShadowMap;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
  }, [gl]);
  scene.fog = e.dens > 0 ? new THREE.FogExp2(e.fog, e.dens) : null;
  gl.toneMappingExposure = e.exp;
  const night = env === 'night';
  scene.background = env === 'skin' ? SKIN_BG : env === 'tint' ? TINT_BG : null;
  if (env !== 'tint') scene.environment = null;
  const cafeTarget = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(CAFE.x + 0.5, 0, -1.5);
    return o;
  }, []);
  const mallTarget = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(MALL.x + 3, 0, MALL.z - 2);
    return o;
  }, []);
  if (env === 'skin' && skinT)
    return (
      <>
        <Post cam={cam} env={env} t={t} />
        <hemisphereLight args={[e.hemiS, e.hemiG, e.hemiI]} />
        <SkinMacro t={t} T={skinT} />
        {tube && <ExplodedTube t={t} t0={tube.t0} img={tube.img} aspect={tube.aspect} />}
      </>
    );
  if (env === 'room' || env === 'roomNight') {
    const sky: Env = env === 'room' ? 'day' : 'night';
    return (
      <>
        <Post cam={cam} env={env} t={t} />
        <Sky env={sky} />
        <SkyBody env={sky} />
        <Clouds t={t} env={sky} />
        <hemisphereLight args={[e.hemiS, e.hemiG, e.hemiI]} />
        <directionalLight position={e.sunP} color={e.sun} intensity={e.sunI} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} shadow-camera-far={80} shadow-bias={-0.0004} shadow-radius={7} shadow-blurSamples={12} />
        <House t={t} night={env === 'roomNight'} honey={honey} lamp={lamp} {...house} />
        <Blobs ps={blobs} />
      </>
    );
  }
  if (env === 'tint' && tint)
    return (
      <>
        <Post cam={cam} env={env} t={t} />
        <TintMacro t={t} T={tint.T} img={tint.img} aspect={tint.aspect} />
      </>
    );
  if (env === 'mall')
    return (
      <>
        <Post cam={cam} env={env} t={t} />
        <group position={[MALL.x, 0, MALL.z]}>
          <Sky env="mall" />
        </group>
        <hemisphereLight args={[e.hemiS, e.hemiG, e.hemiI]} />
        <primitive object={mallTarget} />
        <directionalLight target={mallTarget} position={[MALL.x + e.sunP[0], e.sunP[1], MALL.z + e.sunP[2]]} color={e.sun} intensity={e.sunI} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-18} shadow-camera-right={18} shadow-camera-top={18} shadow-camera-bottom={-18} shadow-camera-far={90} shadow-bias={-0.0004} shadow-radius={5} shadow-blurSamples={12} />
        <MallOutside t={t} />
        <Blobs ps={blobs} />
      </>
    );
  if (env === 'toilet')
    return (
      <>
        <Post cam={cam} env={env} t={t} />
        <hemisphereLight args={[e.hemiS, e.hemiG, e.hemiI]} />
        <MallToilet t={t} />
        <Blobs ps={blobs} />
      </>
    );
  if (env === 'cafe' || env === 'cafeEve')
    return (
      <>
        <Post cam={cam} env={env} t={t} />
        <hemisphereLight args={[e.hemiS, e.hemiG, e.hemiI]} />
        <primitive object={cafeTarget} />
        <directionalLight target={cafeTarget} position={e.sunP} color={e.sun} intensity={e.sunI} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-camera-far={40} shadow-bias={-0.0004} shadow-radius={7} shadow-blurSamples={12} />
        <Cafe t={t} />
        <Blobs ps={blobs} />
      </>
    );
  if (env === 'tent')
    return (
      <>
        <Post cam={cam} env={env} t={t} />
        <hemisphereLight args={[e.hemiS, e.hemiG, e.hemiI]} />
        <TentInterior t={t} />
        <Blobs ps={blobs} />
      </>
    );
  return (
    <>
      <Post cam={cam} env={env} t={t} />
      <Sky env={env} />
      <SkyBody env={env} />
      <Clouds t={t} env={env} />
      <hemisphereLight args={[e.hemiS, e.hemiG, e.hemiI]} />
      <directionalLight
        position={e.sunP}
        color={e.sun}
        intensity={e.sunI}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
        shadow-camera-far={200}
        shadow-bias={-0.0004}
        shadow-radius={7}
        shadow-blurSamples={12}
      />
      <Ground />
      <Grass t={t} />
      <Trees />
      <DomeTent p={AIMAN_TENT} rot={0.1} glow={tentGlow || night} />
      <DomeTent p={new THREE.Vector3(4.5, 0, -6.5)} rot={-0.5} glow={night} />
      <DomeTent p={new THREE.Vector3(-6.8, 0, -5.2)} rot={0.7} glow={night} />
      <DomeTent p={PITCH} rot={1.2} pitch={pitch} />
      <Car t={t} />
      <Table t={t} steam={env === 'day'} />
      <WoodPile />
      <Props night={night} />
      <Logs />
      <Goals />
      {ball && <Ball p={ball} t={t} />}
      <Campfire t={t} lit={night} />
      <Lantern p={[-3.4, 0, 1.6]} t={t} on={night} seed={1} />
      <Lantern p={[3.6, 0, -4]} t={t} on={night} seed={2} />
      <Lantern p={[7.4, 0, 2.4]} t={t} on={night} seed={3} />
      <Blobs ps={blobs} />
    </>
  );
};

/* camera from keyframes (Catmull-Rom); keys: [t, pos, look, fov] */
export type Key = [number, [number, number, number], [number, number, number], number];
export const camPath = (keys: Key[]) => {
  if (keys.length === 1) {
    const k = keys[0];
    const c = {pos: new THREE.Vector3(...k[1]), look: new THREE.Vector3(...k[2]), fov: k[3]};
    return () => c;
  }
  const pc = new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k[1])), false, 'centripetal');
  const lc = new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k[2])), false, 'centripetal');
  return (t: number): Cam => {
    let i = 0;
    while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    const [t0, , , f0] = keys[i];
    const [t1, , , f1] = keys[i + 1];
    const lf = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
    const sm = lf * lf * (3 - 2 * lf);
    const u = (i + (i === 0 || i === keys.length - 2 ? sm : lf)) / (keys.length - 1);
    return {pos: pc.getPoint(u), look: lc.getPoint(u), fov: f0 + (f1 - f0) * sm};
  };
};
export const makeCam = (c: Cam) => {
  const cam = new THREE.PerspectiveCamera(c.fov, W / H, 0.1, 600);
  cam.position.copy(c.pos);
  cam.lookAt(c.look);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  return cam;
};
