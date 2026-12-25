// gut5 — sets for the Belloss Fiber ad (Style 5):
//  • Gut: cut-away large-intestine tube (back half + wall thickness + rim), stool lumps that get stuck/harden, water drops
//    pulled out, failed peristalsis squeeze, green probiotic flow that softens & clears it, wall turning healthy pink.
//  • Body: big translucent (rim-lit) stickman-shaped body around the gut — hunched, hand on belly, nauseous face, toxin mist.
//  • Studio (x=300): fresh mint/white podium + 3D product box (front/side textures from the packshot) + sachet.
//  • Glass (x=-300): glass of green-yellow drink with a swirl, probiotic bubbles, exploded fruit that drops in with splashes.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const ss = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
export const nz = (v: number) => Math.max(1e-3, v);
export const rr = (i: number) => {
  const x = Math.sin(i * 51.3 + 7.1) * 43758.5453;
  return x - Math.floor(x);
};
const useEnvMap = () => {
  const {gl} = useThree();
  return useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const e = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    return e;
  }, [gl]);
};
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const softTex = () =>
  canvasTex(
    128,
    128,
    (g) => {
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.45, 'rgba(255,255,255,0.35)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 128, 128);
    },
    false,
  );

/* ---------- background (vertical gradient canvas) ---------- */
export const Backdrop: React.FC<{top: string; bot: string}> = ({top, bot}) => {
  const {scene} = useThree();
  const tex = useMemo(() => canvasTex(4, 256, () => {}), []);
  const g = (tex.image as HTMLCanvasElement).getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, top);
  gr.addColorStop(1, bot);
  g.fillStyle = gr;
  g.fillRect(0, 0, 4, 256);
  tex.needsUpdate = true;
  scene.background = tex;
  scene.fog = null;
  return null;
};

/* ======================================================================== GUT */
const GUT_PTS: [number, number][] = [
  [-8.5, 4.6],
  [-4.5, 4.9],
  [-0.8, 4.5],
  [2.2, 3.7],
  [3.6, 2.3],
  [3.3, 0.8],
  [1.6, 0.15],
  [-1.5, 0.05],
  [-4.2, -0.6],
  [-5.3, -2.0],
  [-4.3, -3.4],
  [-1.0, -3.9],
  [3.0, -3.7],
  [8.5, -4.0],
];
export const GUT_CURVE = new THREE.CatmullRomCurve3(GUT_PTS.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal');
export const GUT_LEN = GUT_CURVE.getLength();
// u of the tight bend where the stool gets stuck
export const U_BEND = (() => {
  let best = 0,
    bd = 1e9;
  for (let i = 0; i <= 400; i++) {
    const u = i / 400;
    const p = GUT_CURVE.getPointAt(u);
    const d = p.distanceTo(new THREE.Vector3(3.55, 1.45, 0));
    if (d < bd) {
      bd = d;
      best = u;
    }
  }
  return best;
})();
const R0 = 0.95;
export const gutFrame = (u: number) => {
  const p = GUT_CURVE.getPointAt(Math.min(1, Math.max(0, u)));
  const tg = GUT_CURVE.getTangentAt(Math.min(1, Math.max(0, u)));
  const n = new THREE.Vector3(-tg.y, tg.x, 0).normalize();
  return {p, tg, n};
};
// radius along the tube (narrow at the bend, haustra rings, peristalsis pinch)
const radiusAt = (u: number, pinchU: number, pinch: number, open: number) => {
  const bend = 1 - 0.32 * (1 - open) * Math.exp(-Math.pow((u - U_BEND) / 0.03, 2));
  const haus = 1 + 0.075 * Math.sin(u * GUT_LEN * 2.6);
  const pin = 1 - pinch * Math.exp(-Math.pow((u - pinchU) / 0.018, 2));
  return R0 * bend * haus * pin;
};
const NU = 520,
  NV = 40;
const buildGut = () => {
  const mk = () => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NU + 1) * (NV + 1) * 3), 3));
    const uv = new Float32Array((NU + 1) * (NV + 1) * 2);
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) uv.set([(i / NU) * 18, j / NV], (i * (NV + 1) + j) * 2);
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const idx: number[] = [];
    for (let i = 0; i < NU; i++)
      for (let j = 0; j < NV; j++) {
        const a = i * (NV + 1) + j,
          b = a + NV + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    g.setIndex(idx);
    return g;
  };
  const rim = new THREE.BufferGeometry();
  rim.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NU + 1) * 4 * 3), 3));
  const ri: number[] = [];
  for (let s = 0; s < 2; s++)
    for (let i = 0; i < NU; i++) {
      const a = s * (NU + 1) * 2 + i * 2,
        b = a + 2;
      ri.push(a, b, a + 1, b, b + 1, a + 1);
    }
  rim.setIndex(ri);
  const frames = Array.from({length: NU + 1}, (_, i) => gutFrame(i / NU));
  return {inner: mk(), outer: mk(), rim, frames};
};
const ringPt = (f: {p: THREE.Vector3; n: THREE.Vector3}, r: number, th: number) => [f.p.x + f.n.x * r * Math.cos(th), f.p.y + f.n.y * r * Math.cos(th), -r * Math.sin(th)];

const mucosaTex = () =>
  canvasTex(512, 256, (g) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(150,40,50,${0.04 + rr(i) * 0.06})`;
      g.beginPath();
      g.ellipse(rr(i + 1) * 512, rr(i + 2) * 256, 3 + rr(i + 3) * 10, 2 + rr(i + 4) * 5, rr(i + 5) * 3, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = 'rgba(160,30,60,0.35)';
    for (let i = 0; i < 26; i++) {
      g.lineWidth = 1 + rr(i + 9) * 2;
      g.beginPath();
      let x = rr(i + 11) * 512,
        y = rr(i + 12) * 256;
      g.moveTo(x, y);
      for (let k = 0; k < 8; k++) {
        x += (rr(i * 9 + k) - 0.5) * 70;
        y += (rr(i * 7 + k + 3) - 0.5) * 40;
        g.lineTo(x, y);
      }
      g.stroke();
    }
  });

export type GutState = {
  t: number;
  stoolU: number; // head of the stool column along the tube
  dark: number; // 0 soft brown → 1 dark hard
  hard: number; // 0 one soft log → 1 shrunken separate pebbles
  water: number; // water drops being pulled out (0..1 intensity)
  pinchU: number;
  pinch: number;
  heal: number; // 0 sick dull red → 1 healthy pink
  flow: number; // green probiotic flow front 0..1 along the tube (−1 = none)
  soft: number; // stool re-softened by the flow
  exitK: number; // stool pushed along to the exit (0..1)
};
export const Gut: React.FC<GutState> = ({t, stoolU, dark, hard, water, pinchU, pinch, heal, flow, soft, exitK}) => {
  const env = useEnvMap();
  const G = useMemo(buildGut, []);
  const tex = useMemo(mucosaTex, []);
  const halo = useMemo(softTex, []);
  const open = ss(0.2, 0.9, soft);
  // rebuild shells
  const pi = G.inner.attributes.position as THREE.BufferAttribute,
    po = G.outer.attributes.position as THREE.BufferAttribute,
    pr = G.rim.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i <= NU; i++) {
    const u = i / NU;
    const f = G.frames[i];
    const r = radiusAt(u, pinchU, pinch, open);
    for (let j = 0; j <= NV; j++) {
      const th = (j / NV) * Math.PI;
      const ripple = 1 + 0.025 * Math.sin(th * 9 + u * 60);
      pi.setXYZ(i * (NV + 1) + j, ...(ringPt(f, r * ripple, th) as [number, number, number]));
      po.setXYZ(i * (NV + 1) + j, ...(ringPt(f, r + 0.2, th) as [number, number, number]));
    }
    for (let s = 0; s < 2; s++) {
      const th = s === 0 ? 0 : Math.PI;
      const a = ringPt(f, r, th),
        b = ringPt(f, r + 0.2, th);
      pr.setXYZ(s * (NU + 1) * 2 + i * 2, a[0], a[1], 0.001);
      pr.setXYZ(s * (NU + 1) * 2 + i * 2 + 1, b[0], b[1], 0.001);
    }
  }
  pi.needsUpdate = po.needsUpdate = pr.needsUpdate = true;
  G.inner.computeVertexNormals();
  G.outer.computeVertexNormals();
  G.rim.computeVertexNormals();
  const inC = new THREE.Color('#7E3436').lerp(new THREE.Color('#F08A98'), heal);
  const outC = new THREE.Color('#9A4A46').lerp(new THREE.Color('#F5A7AE'), heal);
  const rimC = new THREE.Color('#B35A58').lerp(new THREE.Color('#F7B9BE'), heal);

  // stool: one long log following the tube; when it hardens it thins, darkens, gets knobbly and cracks into
  // a few elongated pieces (still long, not balls)
  const LEN = 0.13;
  const head = Math.min(1.12, stoolU + exitK * 0.5);
  const tail = head - LEN * (1 - hard * 0.12);
  const stoolC = new THREE.Color('#7A4A26').lerp(new THREE.Color('#3B2414'), dark).lerp(new THREE.Color('#8A5A30'), soft * 0.8);
  const SU = 110,
    SV = 18;
  const logGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SU + 1) * (SV + 1) * 3), 3));
    const idx: number[] = [];
    for (let i = 0; i < SU; i++)
      for (let j = 0; j < SV; j++) {
        const q = i * (SV + 1) + j,
          w = q + SV + 1;
        idx.push(q, w, q + 1, w, w + 1, q + 1);
      }
    g.setIndex(idx);
    return g;
  }, []);
  const logPts: THREE.Vector3[] = [];
  {
    const pos = logGeo.attributes.position as THREE.BufferAttribute;
    const knob = 0.05 + hard * (1 - soft) * 0.14;
    const cracks = hard * (1 - soft);
    for (let i = 0; i <= SU; i++) {
      const v = i / SU;
      const u = tail + (head - tail) * v;
      const f = gutFrame(Math.min(0.999, Math.max(0.001, u)));
      // radius: tapered ends, bumpy, cracked into 3 pieces when hard
      let r = (0.4 - hard * 0.12 + soft * 0.1) * Math.pow(Math.sin(Math.PI * v), 0.35);
      r *= 1 + 0.12 * Math.sin(v * 38 + 1.3);
      for (const c of [0.34, 0.68]) r *= 1 - 0.95 * cracks * Math.exp(-Math.pow((v - c) / 0.035, 2));
      if (i % 11 === 0) logPts.push(new THREE.Vector3(f.p.x, f.p.y, -0.25));
      for (let j = 0; j <= SV; j++) {
        const th = (j / SV) * Math.PI * 2;
        const n = 1 + knob * (Math.sin(th * 3 + v * 47) * Math.cos(v * 29 - th * 2) + 0.5 * Math.sin(th * 7 + v * 90));
        const rr2 = Math.max(0.0005, r * n);
        pos.setXYZ(i * (SV + 1) + j, f.p.x + f.n.x * Math.cos(th) * rr2, f.p.y + f.n.y * Math.cos(th) * rr2, -0.25 + Math.sin(th) * rr2 * 0.95);
      }
    }
    pos.needsUpdate = true;
    logGeo.computeVertexNormals();
    logGeo.computeBoundingSphere();
  }
  const lumps = logPts.map((p, i) => ({p, i, s: 0.3}));
  const greenOn = flow > 0;
  return (
    <group>
      <mesh geometry={G.inner} frustumCulled={false}>
        <meshPhysicalMaterial color={inC} map={tex} roughness={0.32} clearcoat={0.7} clearcoatRoughness={0.25} sheen={0.6} sheenColor="#FFC8C8" side={THREE.DoubleSide} envMap={env} envMapIntensity={0.35} emissive={new THREE.Color('#FF7088')} emissiveIntensity={heal * 0.12} />
      </mesh>
      <mesh geometry={G.outer} frustumCulled={false}>
        <meshPhysicalMaterial color={outC} roughness={0.5} sheen={0.5} side={THREE.DoubleSide} envMap={env} envMapIntensity={0.25} />
      </mesh>
      <mesh geometry={G.rim} frustumCulled={false}>
        <meshPhysicalMaterial color={rimC} roughness={0.45} side={THREE.DoubleSide} envMap={env} envMapIntensity={0.25} />
      </mesh>
      {head > 0.005 && tail < 0.995 && (
        <mesh geometry={logGeo} frustumCulled={false}>
          <meshPhysicalMaterial color={stoolC} roughness={0.75 - soft * 0.4} clearcoat={soft * 0.6} side={THREE.DoubleSide} envMap={env} envMapIntensity={0.2} />
        </mesh>
      )}
      {/* water pulled out of the stool, through the wall */}
      {water > 0 &&
        lumps.flatMap((l) =>
          [0, 1].map((j) => {
            const f = {p: l.p, n: gutFrame(tail + (head - tail) * (l.i / Math.max(1, lumps.length - 1))).n};
            const ph = (t * 0.7 + rr(l.i * 3 + j)) % 1;
            const side = j % 2 ? 1 : -1;
            const d = l.s * 0.8 + ph * 1.1;
            return (
              <mesh key={`w${l.i}${j}`} position={[f.p.x + f.n.x * side * d, f.p.y + f.n.y * side * d, -0.2 - ph * 0.3]} scale={[nz(0.07 * water * (1 - ph * 0.4)), nz(0.1 * water * (1 - ph * 0.4)), nz(0.07 * water)]}>
                <sphereGeometry args={[1, 12, 10]} />
                <meshPhysicalMaterial color="#8FD3FF" roughness={0.05} clearcoat={1} transparent opacity={0.85 * (1 - ph * 0.6)} emissive="#4AB0FF" emissiveIntensity={0.3} />
              </mesh>
            );
          }),
        )}
      {/* green probiotic + fibre flow */}
      {greenOn &&
        Array.from({length: 140}, (_, i) => {
          const back = (i / 140) * 0.5;
          const u = flow - back * Math.min(1, flow * 2) + Math.sin(t * 3 + i) * 0.004;
          if (u < 0.003 || u > 0.997) return null;
          const f = gutFrame(u);
          const a = rr(i + 7) * Math.PI;
          const rad = 0.15 + rr(i + 8) * 0.6;
          const fibre = i % 5 === 0;
          return (
            <mesh key={`g${i}`} position={[f.p.x + f.n.x * Math.cos(a) * rad, f.p.y + f.n.y * Math.cos(a) * rad, -Math.sin(a) * rad * 0.8 - 0.1]} rotation={[0, 0, Math.atan2(f.tg.y, f.tg.x) + (fibre ? 0 : i)]} scale={fibre ? [0.26, 0.025, 0.025] : nz(0.04 + rr(i + 9) * 0.045)}>
              {fibre ? <capsuleGeometry args={[1, 1, 4, 8]} /> : <sphereGeometry args={[1, 10, 8]} />}
              <meshPhysicalMaterial color={fibre ? '#E8F59A' : i % 3 ? '#9BDB4A' : '#F3E86A'} roughness={0.2} clearcoat={1} transparent opacity={0.85} emissive="#BFF060" emissiveIntensity={0.35} />
            </mesh>
          );
        })}
      {greenOn && flow < 1.1 && (
        <sprite position={[gutFrame(Math.min(1, flow)).p.x, gutFrame(Math.min(1, flow)).p.y, 0.3]} scale={[3.2, 3.2, 1]}>
          <spriteMaterial map={halo} color="#D8FF7A" transparent opacity={0.5} depthWrite={false} toneMapped={false} />
        </sprite>
      )}
    </group>
  );
};

/* ======================================================================== BODY (translucent, rim-lit) */
const rimMat = (color: string, a: number) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    uniforms: {col: {value: new THREE.Color(color)}, alpha: {value: a}},
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 col; uniform float alpha; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0-abs(dot(vN,vV)), 2.2); gl_FragColor = vec4(col, alpha*(0.12+0.88*f)); }',
  });
const faceTex = () =>
  canvasTex(512, 512, (g) => {
    g.clearRect(0, 0, 512, 512);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.strokeStyle = '#1A1A1A';
    g.lineWidth = 16;
    // nauseous eyes  > <  with droopy lids
    g.beginPath();
    g.moveTo(150, 190);
    g.lineTo(205, 220);
    g.lineTo(150, 250);
    g.stroke();
    g.beginPath();
    g.moveTo(362, 190);
    g.lineTo(307, 220);
    g.lineTo(362, 250);
    g.stroke();
    // brows worried
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(140, 150);
    g.lineTo(210, 168);
    g.stroke();
    g.beginPath();
    g.moveTo(372, 150);
    g.lineTo(302, 168);
    g.stroke();
    // green cheeks
    g.fillStyle = 'rgba(120,200,80,0.55)';
    g.beginPath();
    g.ellipse(140, 300, 46, 26, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(372, 300, 46, 26, 0, 0, Math.PI * 2);
    g.fill();
    // wavy queasy mouth
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(186, 350);
    for (let i = 0; i <= 6; i++) g.lineTo(186 + i * 23, 350 + (i % 2 ? -14 : 12));
    g.stroke();
    // sweat drop
    g.fillStyle = '#7FC8F5';
    g.strokeStyle = '#1A1A1A';
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(420, 120);
    g.quadraticCurveTo(450, 170, 420, 190);
    g.quadraticCurveTo(390, 170, 420, 120);
    g.fill();
    g.stroke();
  });
export const Body: React.FC<{t: number; k: number; hunch: number; toxin: number}> = ({t, k, hunch, toxin}) => {
  const shell = useMemo(() => rimMat('#DDEBFF', 0.9), []);
  const headM = useMemo(() => rimMat('#F4F7FF', 0.95), []);
  shell.uniforms.alpha.value = 0.9 * k;
  headM.uniforms.alpha.value = 0.95 * k;
  const face = useMemo(faceTex, []);
  const halo = useMemo(softTex, []);
  const limbs = useMemo(() => {
    const tube = (pts: [number, number, number][]) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 40, 1.1, 12);
    return {
      armR: tube([
        [10.5, 11, 0],
        [14, 3, 5],
        [9, -1, 11],
        [3.5, -1.5, 11.5],
      ]),
      armL: tube([
        [-10.5, 11, 0],
        [-14.5, 2, 2],
        [-14, -8, 4],
      ]),
      legL: tube([
        [-5, -16, 0],
        [-5.5, -28, 1],
        [-6, -42, 0],
      ]),
      legR: tube([
        [5, -16, 0],
        [5.5, -28, 1],
        [6, -42, 0],
      ]),
    };
  }, []);
  if (k <= 0.001) return null;
  const sway = Math.sin(t * 1.6) * 0.03;
  return (
    <group position={[0, -16, 0]} rotation={[0.28 * hunch, 0, sway]}>
      <group position={[0, 16, 0]}>
        <mesh material={shell}>
          <capsuleGeometry args={[10.5, 14, 16, 40]} />
        </mesh>
        <group position={[0, 30 - 2 * hunch, 2 * hunch]} rotation={[0.25 * hunch, 0, Math.sin(t * 1.3) * 0.05]}>
          <mesh material={headM}>
            <sphereGeometry args={[12, 48, 36]} />
          </mesh>
          <mesh position={[0, -1, 11.6]}>
            <planeGeometry args={[19, 19]} />
            <meshBasicMaterial map={face} transparent opacity={k} depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
        {(['armR', 'armL', 'legL', 'legR'] as const).map((l) => (
          <mesh key={l} geometry={limbs[l]}>
            <meshStandardMaterial color="#20242C" roughness={0.6} transparent opacity={0.85 * k} />
          </mesh>
        ))}
        {[
          [3.5, -1.5, 11.5],
          [-14, -8, 4],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]}>
            <sphereGeometry args={[2.3, 20, 16]} />
            <meshStandardMaterial color="#15181E" roughness={0.5} transparent opacity={0.9 * k} />
          </mesh>
        ))}
        {/* toxin mist rising belly → head */}
        {toxin > 0 &&
          Array.from({length: 46}, (_, i) => {
            const u = (t * 0.22 + rr(i)) % 1;
            const x = (rr(i + 1) - 0.5) * 12 + Math.sin(u * 8 + i) * 2.2;
            return (
              <sprite key={i} position={[x, -2 + u * 34, 6 + rr(i + 2) * 6]} scale={[3 + u * 5, 3 + u * 5, 1]}>
                <spriteMaterial map={halo} color={i % 3 === 0 ? '#B07BFF' : '#86F26A'} transparent opacity={toxin * 0.55 * Math.sin(u * Math.PI)} depthWrite={false} />
              </sprite>
            );
          })}
      </group>
    </group>
  );
};

/* ======================================================================== PRODUCT BOX + SACHET */
export const BOX = {w: 1.6, h: 2.27, d: 0.67};
export const ProductBox: React.FC<{front: HTMLImageElement; side: HTMLImageElement; sweep?: number}> = ({front, side, sweep = -1}) => {
  const env = useEnvMap();
  const mats = useMemo(() => {
    const tf = new THREE.Texture(front);
    tf.colorSpace = THREE.SRGBColorSpace;
    tf.needsUpdate = true;
    const ts = new THREE.Texture(side);
    ts.colorSpace = THREE.SRGBColorSpace;
    ts.needsUpdate = true;
    const m = (map?: THREE.Texture, color = '#ffffff') => new THREE.MeshPhysicalMaterial({map, color, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.3, envMap: env, envMapIntensity: 0.35});
    // +x, -x, +y, -y, +z, -z
    return [m(ts), m(ts), m(undefined, '#D81B7A'), m(undefined, '#2AA7E0'), m(tf), m(undefined, '#E9F5EA')];
  }, [front, side, env]);
  const sweepTex = useMemo(
    () =>
      canvasTex(
        256,
        256,
        (g) => {
          const gr = g.createLinearGradient(0, 0, 256, 256);
          gr.addColorStop(0.35, 'rgba(255,255,255,0)');
          gr.addColorStop(0.5, 'rgba(255,255,255,0.75)');
          gr.addColorStop(0.65, 'rgba(255,255,255,0)');
          g.fillStyle = gr;
          g.fillRect(0, 0, 256, 256);
        },
        false,
      ),
    [],
  );
  sweepTex.wrapS = THREE.ClampToEdgeWrapping;
  sweepTex.offset.set(-1.2 + sweep * 2.4, 0);
  return (
    <group>
      <mesh material={mats} castShadow>
        <boxGeometry args={[BOX.w, BOX.h, BOX.d]} />
      </mesh>
      {sweep >= 0 && sweep <= 1 && (
        <mesh position={[0, 0, BOX.d / 2 + 0.005]}>
          <planeGeometry args={[BOX.w, BOX.h]} />
          <meshBasicMaterial map={sweepTex} transparent depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} />
        </mesh>
      )}
    </group>
  );
};
const sachetTex = () =>
  canvasTex(360, 560, (g) => {
    g.fillStyle = '#FFFFFF';
    g.fillRect(0, 0, 360, 560);
    g.fillStyle = '#3BAA3C';
    g.fillRect(0, 0, 360, 120);
    g.fillRect(0, 470, 360, 90);
    g.fillStyle = '#D81B7A';
    g.fillRect(0, 112, 360, 14);
    g.fillStyle = '#FFFFFF';
    g.font = '700 40px Poppins, sans-serif';
    g.textAlign = 'center';
    g.fillText('KITSUI', 180, 78);
    g.fillStyle = '#2E9A32';
    g.font = '800 54px Poppins, sans-serif';
    g.fillText('Belloss', 180, 230);
    g.fillText('Fiber', 180, 292);
    g.fillStyle = '#1E88C8';
    g.font = '700 26px Poppins, sans-serif';
    g.fillText('+ PROBIOTIC', 180, 340);
    const fr = [
      ['#F7C52B', 110],
      ['#8CC63F', 180],
      ['#7A3E6E', 250],
    ] as const;
    fr.forEach(([c, x]) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x, 410, 28, 0, Math.PI * 2);
      g.fill();
    });
    // crimped edges
    g.fillStyle = 'rgba(0,0,0,0.08)';
    for (let x = 0; x < 360; x += 12) {
      g.fillRect(x, 0, 6, 18);
      g.fillRect(x, 542, 6, 18);
    }
  });
export const Sachet: React.FC = () => {
  const env = useEnvMap();
  const tex = useMemo(sachetTex, []);
  const geo = useMemo(() => new RoundedBoxGeometry(0.72, 1.12, 0.06, 3, 0.03), []);
  return (
    <mesh geometry={geo} castShadow>
      <meshPhysicalMaterial map={tex} roughness={0.3} clearcoat={0.8} metalness={0.05} envMap={env} envMapIntensity={0.4} />
    </mesh>
  );
};

/* ======================================================================== STUDIO (fresh) */
export const STUDIO_X = 300;
export const Studio: React.FC<{t: number}> = ({t}) => {
  const env = useEnvMap();
  const halo = useMemo(softTex, []);
  return (
    <group position={[STUDIO_X, 0, 0]}>
      <mesh position={[0, 0.15, 0]} receiveShadow>
        <cylinderGeometry args={[2.3, 2.4, 0.3, 64]} />
        <meshPhysicalMaterial color="#FFFFFF" roughness={0.35} clearcoat={0.6} envMap={env} envMapIntensity={0.3} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[2.55, 2.6, 0.04, 64]} />
        <meshPhysicalMaterial color="#7ED69A" roughness={0.4} envMap={env} envMapIntensity={0.3} />
      </mesh>
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[30, 64]} />
        <meshStandardMaterial color="#E6F6EA" roughness={0.9} />
      </mesh>
      {/* soft leaves / bokeh dots for freshness */}
      {Array.from({length: 18}, (_, i) => (
        <sprite key={i} position={[(rr(i) - 0.5) * 12, 1 + rr(i + 1) * 6, -4 - rr(i + 2) * 4]} scale={[0.6 + rr(i + 3), 0.6 + rr(i + 3), 1]}>
          <spriteMaterial map={halo} color={i % 2 ? '#BFF0C8' : '#FFFFFF'} transparent opacity={0.5 + 0.2 * Math.sin(t * 1.5 + i)} depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
};

/* ======================================================================== GLASS + FRUIT */
export const GLASS_X = -300;
export const LIQ_Y = 2.05;
const pineGeo = () => {
  const s = new THREE.Shape();
  s.moveTo(-0.55, -0.35);
  s.lineTo(0.55, -0.35);
  s.lineTo(0, 0.55);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, {depth: 0.22, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2});
};
const kiwiTex = () =>
  canvasTex(256, 256, (g) => {
    g.fillStyle = '#7A5A2A';
    g.beginPath();
    g.arc(128, 128, 128, 0, Math.PI * 2);
    g.fill();
    const gr = g.createRadialGradient(128, 128, 10, 128, 128, 118);
    gr.addColorStop(0, '#F4F6D0');
    gr.addColorStop(0.25, '#C9E06A');
    gr.addColorStop(1, '#6FB62C');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(128, 128, 116, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#1C1A12';
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      g.beginPath();
      g.ellipse(128 + Math.cos(a) * 48, 128 + Math.sin(a) * 48, 5, 2.5, a, 0, Math.PI * 2);
      g.fill();
    }
  });
const passTex = () =>
  canvasTex(256, 256, (g) => {
    g.fillStyle = '#F2B22A';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 70; i++) {
      const a = rr(i) * Math.PI * 2,
        r = rr(i + 1) * 100;
      g.fillStyle = '#F7D36A';
      g.beginPath();
      g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 10, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#1A140C';
      g.beginPath();
      g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 4, 0, Math.PI * 2);
      g.fill();
    }
  });
const appleTex = () =>
  canvasTex(256, 256, (g) => {
    g.fillStyle = '#FFF6DC';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#E8DDB0';
    g.lineWidth = 6;
    g.beginPath();
    g.ellipse(128, 128, 40, 56, 0, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = '#5A3418';
    [-1, 1].forEach((s) => {
      g.beginPath();
      g.ellipse(128 + s * 14, 128, 7, 14, s * 0.3, 0, Math.PI * 2);
      g.fill();
    });
  });
export const Fruit: React.FC<{kind: 'nenas' | 'epal' | 'kiwi' | 'markisa'}> = ({kind}) => {
  const env = useEnvMap();
  const T = useMemo(() => ({kiwi: kiwiTex(), pass: passTex(), apple: appleTex(), pine: pineGeo()}), []);
  const M = (c: string, map?: THREE.Texture, r = 0.4) => <meshPhysicalMaterial color={c} map={map} roughness={r} clearcoat={0.6} envMap={env} envMapIntensity={0.35} />;
  if (kind === 'nenas')
    return (
      <group>
        <mesh geometry={T.pine} position={[0, 0, -0.11]}>
          {M('#F9C531', undefined, 0.35)}
        </mesh>
        <mesh position={[0, -0.39, 0]}>
          <boxGeometry args={[1.18, 0.12, 0.3]} />
          {M('#9A6A2A', undefined, 0.7)}
        </mesh>
        {[-0.25, 0, 0.25].map((x, i) => (
          <mesh key={i} position={[x, 0.62 + (i === 1 ? 0.12 : 0), 0]} rotation={[0, 0, -x * 1.2]}>
            <coneGeometry args={[0.07, 0.45, 8]} />
            {M('#3E9A3A')}
          </mesh>
        ))}
      </group>
    );
  if (kind === 'epal')
    return (
      <group rotation={[0, 0, 0]}>
        <mesh scale={[1, 0.95, 0.55]}>
          <sphereGeometry args={[0.55, 40, 30, 0, Math.PI * 2, 0, Math.PI]} />
          {M('#C8E04A')}
        </mesh>
        <mesh scale={[1, 0.95, 1]} rotation={[0, 0, 0]}>
          <sphereGeometry args={[0.55, 40, 30, Math.PI / 2, Math.PI]} />
          {M('#7DC23E')}
        </mesh>
        <mesh position={[0, 0, 0.001]}>
          <circleGeometry args={[0.53, 40]} />
          {M('#FFF6DC', T.apple, 0.5)}
        </mesh>
        <mesh position={[0, 0.58, 0]} rotation={[0, 0, 0.3]}>
          <cylinderGeometry args={[0.025, 0.03, 0.22, 8]} />
          {M('#6A4220')}
        </mesh>
      </group>
    );
  if (kind === 'kiwi')
    return (
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.16, 40]} />
        {[M('#8A6A34', undefined, 0.8), M('#ffffff', T.kiwi, 0.3), M('#ffffff', T.kiwi, 0.3)].map((m, i) => React.cloneElement(m, {key: i, attach: `material-${i}`}))}
      </mesh>
    );
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <sphereGeometry args={[0.5, 40, 30, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#5E2350" roughness={0.45} clearcoat={0.5} side={THREE.DoubleSide} envMap={env} envMapIntensity={0.35} />
      </mesh>
      <mesh position={[0, 0, 0.001]}>
        <circleGeometry args={[0.47, 40]} />
        {M('#ffffff', T.pass, 0.25)}
      </mesh>
    </group>
  );
};
export const FRUITS: {kind: 'nenas' | 'epal' | 'kiwi' | 'markisa'; at: number; label: string; color: string}[] = [
  {kind: 'nenas', at: 32.2, label: 'Nenas', color: '#F2B705'},
  {kind: 'epal', at: 33.04, label: 'Epal', color: '#5DB136'},
  {kind: 'kiwi', at: 33.82, label: 'Kiwi', color: '#7A9A1E'},
  {kind: 'markisa', at: 34.66, label: 'Markisa', color: '#7A2E6E'},
];
// where a fruit is (world) at time t
const FRUIT_SPOT: [number, number][] = [
  [-0.42, 0.15],
  [0.4, -0.2],
  [-0.1, -0.45],
  [0.3, 0.38],
];
export const fruitPos = (t: number, i: number) => {
  const f = FRUITS[i];
  const a = (i / 4) * Math.PI * 2 + 0.6 + t * 0.35;
  const hover = new THREE.Vector3(GLASS_X + Math.cos(a) * 1.9, 3.7 + 0.35 * Math.sin(t * 1.6 + i) + (i % 2) * 0.3, Math.sin(a) * 1.9);
  const spot = FRUIT_SPOT[i];
  const top = new THREE.Vector3(GLASS_X + spot[0], 3.6, spot[1]);
  const k1 = ss(f.at - 0.35, f.at, t);
  // slow-mo fall, then sit half-submerged and bob on the surface
  const fall = ss(f.at, f.at + 0.7, t);
  const p = hover.clone().lerp(top, k1);
  p.y -= fall * (3.6 - LIQ_Y + 0.12);
  const since = t - (f.at + 0.7);
  if (since > 0) p.y += Math.sin(since * 5) * 0.06 * Math.exp(-since * 1.2) + Math.sin(t * 1.7 + i) * 0.025 - Math.min(0.08, since * 0.03);
  return {p, inLiquid: t > f.at + 0.55, gone: 0, since};
};
export const GlassSet: React.FC<{t: number; show: number; fruitsK: number; swirl: number; pour: number}> = ({t, show, fruitsK, swirl, pour}) => {
  const env = useEnvMap();
  const halo = useMemo(softTex, []);
  const swirlTex = useMemo(
    () =>
      canvasTex(256, 256, (g) => {
        g.fillStyle = '#A2CF34';
        g.fillRect(0, 0, 256, 256);
        g.translate(128, 128);
        for (let k = 0; k < 6; k++) {
          g.strokeStyle = k % 2 ? 'rgba(255,240,140,0.7)' : 'rgba(110,170,40,0.6)';
          g.lineWidth = 9;
          g.beginPath();
          for (let a = 0; a < 9; a += 0.1) g.lineTo(Math.cos(a + k) * a * 13, Math.sin(a + k) * a * 13);
          g.stroke();
        }
      }),
    [],
  );
  const vortex = useMemo(() => {
    const g = new THREE.CircleGeometry(0.93, 64, 0, Math.PI * 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i);
      const r = Math.hypot(x, y);
      p.setZ(i, -0.3 * Math.exp(-r * r * 4));
    }
    g.computeVertexNormals();
    return g;
  }, []);
  if (show <= 0) return null;
  return (
    <group position={[GLASS_X, 0, 0]}>
      {/* table */}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[30, 64]} />
        <meshStandardMaterial color="#D3EEDB" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[1.6, 1.7, 0.2, 64]} />
        <meshPhysicalMaterial color="#FFFFFF" roughness={0.3} clearcoat={0.6} envMap={env} envMapIntensity={0.3} />
      </mesh>
      {/* liquid */}
      <mesh position={[0, 0.2 + (LIQ_Y - 0.2) / 2, 0]}>
        <cylinderGeometry args={[0.95, 0.85, LIQ_Y - 0.2, 64, 1, true]} />
        <meshPhysicalMaterial color="#9BCB2E" roughness={0.15} clearcoat={1} transparent opacity={0.95} emissive="#5E8E12" emissiveIntensity={0.08} envMap={env} envMapIntensity={0.3} />
      </mesh>
      <mesh geometry={vortex} position={[0, LIQ_Y, 0]} rotation={[-Math.PI / 2, 0, t * (1.2 + swirl * 4)]}>
        <meshPhysicalMaterial map={swirlTex} roughness={0.1} clearcoat={1} envMap={env} envMapIntensity={0.5} />
      </mesh>
      <mesh position={[0, 0.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.85, 48]} />
        <meshPhysicalMaterial color="#8FC236" roughness={0.2} />
      </mesh>
      {/* probiotic bubbles */}
      {Array.from({length: 28}, (_, i) => {
        const u = (t * 0.35 + rr(i)) % 1;
        const a = rr(i + 1) * Math.PI * 2,
          r = rr(i + 2) * 0.7;
        return (
          <mesh key={i} position={[Math.cos(a) * r, 0.3 + u * (LIQ_Y - 0.4), Math.sin(a) * r]} scale={nz(0.03 + rr(i + 3) * 0.04)}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshPhysicalMaterial color="#F8FFE0" roughness={0.05} clearcoat={1} transparent opacity={0.7} emissive="#FFFFFF" emissiveIntensity={0.2} />
          </mesh>
        );
      })}
      {/* glass */}
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[1.02, 0.9, 2.8, 64, 1, true]} />
        <meshPhysicalMaterial color="#FFFFFF" roughness={0.04} clearcoat={1} transparent opacity={0.08} side={THREE.DoubleSide} depthWrite={false} envMap={env} envMapIntensity={0.6} />
      </mesh>
      <mesh position={[0, 2.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.02, 0.025, 8, 64]} />
        <meshPhysicalMaterial color="#FFFFFF" roughness={0.05} clearcoat={1} transparent opacity={0.6} envMap={env} envMapIntensity={1} />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.92, 0.92, 0.1, 64]} />
        <meshPhysicalMaterial color="#FFFFFF" roughness={0.05} clearcoat={1} transparent opacity={0.3} envMap={env} envMapIntensity={1} />
      </mesh>
      {/* fruit (exploded → drop in) */}
      {fruitsK > 0 &&
        FRUITS.map((f, i) => {
          const fp = fruitPos(t, i);
          if (fp.gone >= 1) return null;
          const sc = nz(0.6 * fruitsK);
          const tr = fp.since > 0 ? f.at + 0.7 : t; // stop tumbling once it floats
          return (
            <group key={f.kind} position={[fp.p.x - GLASS_X, fp.p.y, fp.p.z]} rotation={[fp.since > 0 ? -1.2 : 0.4 + tr * 0.6 + i, tr * 0.8 + i * 2 + (fp.since > 0 ? t * 0.3 : 0), 0.2]} scale={sc}>
              <Fruit kind={f.kind} />
            </group>
          );
        })}
      {/* splashes */}
      {FRUITS.map((f, i) => {
        const u = (t - (f.at + 0.6)) / 1.1;
        if (u <= 0 || u >= 1) return null;
        const sp = FRUIT_SPOT[i];
        return (
          <group key={`s${i}`} position={[sp[0], LIQ_Y, sp[1]]}>
            {Array.from({length: 12}, (_, j) => {
              const a = (j / 12) * Math.PI * 2;
              const v = 0.7 + rr(j + i * 20) * 0.5;
              const d = u * v * 0.45;
              const y = Math.sin(u * Math.PI) * (0.25 + rr(j + 5) * 0.25);
              return (
                <mesh key={j} position={[Math.cos(a) * d, y, Math.sin(a) * d]} scale={nz(0.035 * (1 - u * 0.6))}>
                  <sphereGeometry args={[1, 10, 8]} />
                  <meshPhysicalMaterial color="#D8F27A" roughness={0.05} clearcoat={1} transparent opacity={0.9} />
                </mesh>
              );
            })}
            {[0, 0.3].map((d, r) => (
              <mesh key={`r${r}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} scale={nz(0.15 + Math.max(0, u - d) * 0.55)}>
                <ringGeometry args={[0.8, 0.92, 48]} />
                <meshBasicMaterial color="#F4FFC0" transparent opacity={0.6 * (1 - u) * (u > d ? 1 : 0)} depthWrite={false} />
              </mesh>
            ))}
            <mesh visible={false}>
              <ringGeometry args={[0.8, 0.95, 8]} />
              <meshBasicMaterial />
            </mesh>
          </group>
        );
      })}
      {/* powder stream from the sachet */}
      {pour > 0 &&
        Array.from({length: 40}, (_, i) => {
          const u = (t * 1.6 + i / 40) % 1;
          return (
            <mesh key={`p${i}`} position={[0.25 + (rr(i) - 0.5) * 0.08, 4.0 - u * (4.0 - LIQ_Y), (rr(i + 1) - 0.5) * 0.08]} scale={nz(0.025 * pour)}>
              <sphereGeometry args={[1, 6, 5]} />
              <meshStandardMaterial color="#F4F0D8" />
            </mesh>
          );
        })}
      <sprite position={[0, LIQ_Y + 0.3, 0.5]} scale={[3.4, 2.2, 1]}>
        <spriteMaterial map={halo} color="#E8FF9A" transparent opacity={0.12} depthWrite={false} toneMapped={false} />
      </sprite>
    </group>
  );
};
