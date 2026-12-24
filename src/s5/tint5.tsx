// tint5 — skin-tint exploded view + skin macro (Style 5).
// A 3D bottle (product photo on the front, rose-gold metal cap) floats over a macro of cakey, cracked skin.
// The cap lifts off, light droplets drift out like feathers, settle on the skin and spread into a smooth
// velvet-matte layer; then air bubbles pass up through it (breathable).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

export const TINT = new THREE.Vector3(-300, 0, 300);
export const TINT_BOTTLE = new THREE.Vector3(0, 3.2, 0); // relative to TINT
export type TintTimes = {cap: number; land: number; spread: number; breath: number};

const ss = (a: number, b: number, x: number) => {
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
// cracked, cakey foundation: cells with dark fissures + raised flakes
const crackCells = (g: CanvasRenderingContext2D, S: number, height: boolean) => {
  const pts = Array.from({length: 70}, (_, i) => [rr(i) * S, rr(i + 300) * S]);
  const img = g.createImageData(S, S);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      let d1 = 1e9,
        d2 = 1e9,
        id = 0;
      for (let k = 0; k < pts.length; k++) {
        let dx = Math.abs(x - pts[k][0]),
          dy = Math.abs(y - pts[k][1]);
        dx = Math.min(dx, S - dx);
        dy = Math.min(dy, S - dy);
        const d = dx * dx + dy * dy;
        if (d < d1) {
          d2 = d1;
          d1 = d;
          id = k;
        } else if (d < d2) d2 = d;
      }
      const edge = Math.sqrt(d2) - Math.sqrt(d1);
      const fis = Math.max(0, 1 - edge / 4);
      const n = rr(x * 13 + y * 7) * 0.12;
      const lift = rr(id) * 0.35;
      const i4 = (y * S + x) * 4;
      if (height) {
        const v = Math.max(0, Math.min(1, 0.55 + lift - fis * 0.7 + n * 0.5)) * 255;
        img.data[i4] = img.data[i4 + 1] = img.data[i4 + 2] = v;
      } else {
        const base = [222 - lift * 40, 182 - lift * 30, 142 - lift * 26];
        const k = 1 - fis * 0.62 + n - 0.06;
        img.data[i4] = base[0] * k;
        img.data[i4 + 1] = base[1] * k;
        img.data[i4 + 2] = base[2] * k;
      }
      img.data[i4 + 3] = 255;
    }
  g.putImageData(img, 0, 0);
};
const radial = (stops: [number, string][]) =>
  cnv(256, 256, (g) => {
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(([o, c]) => gr.addColorStop(o, c));
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
  });
const featherTex = () =>
  cnv(128, 512, (g) => {
    g.strokeStyle = 'rgba(255,255,255,0.95)';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(64, 500);
    g.quadraticCurveTo(70, 260, 60, 10);
    g.stroke();
    for (let i = 0; i < 46; i++) {
      const y = 40 + i * 9.5;
      const w = 50 * Math.sin((i / 46) * Math.PI) + 6;
      g.strokeStyle = `rgba(255,255,255,${0.55 + rr(i) * 0.35})`;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(63, y);
      g.quadraticCurveTo(63 - w * 0.6, y - 10, 63 - w, y - 26);
      g.moveTo(65, y);
      g.quadraticCurveTo(65 + w * 0.6, y - 10, 65 + w, y - 26);
      g.stroke();
    }
  });

export const TintMacro: React.FC<{t: number; T: TintTimes; img: HTMLImageElement | null; aspect: number}> = ({t, T, img, aspect}) => {
  const {gl} = useThree();
  const env = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const e = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    return e;
  }, [gl]);
  const tg = useMemo(() => new THREE.Object3D(), []);
  const tx = useMemo(() => {
    const color = cnv(512, 512, (g) => crackCells(g, 512, false));
    const height = cnv(512, 512, (g) => crackCells(g, 512, true), false);
    [color, height].forEach((x) => {
      x.wrapS = x.wrapT = THREE.RepeatWrapping;
      x.repeat.set(3, 3);
    });
    const pores = cnv(512, 512, (g) => {
      g.fillStyle = '#F5E0CA';
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 2600; i++) {
        const c = rr(i) > 0.5 ? 'rgba(255,240,224,0.25)' : 'rgba(170,120,90,0.12)';
        g.fillStyle = c;
        g.beginPath();
        g.arc(rr(i + 1) * 512, rr(i + 2) * 512, 1 + rr(i + 3) * 2, 0, Math.PI * 2);
        g.fill();
      }
      for (let i = 0; i < 90; i++) {
        g.fillStyle = 'rgba(150,100,74,0.35)';
        g.beginPath();
        g.arc(rr(i + 900) * 512, rr(i + 901) * 512, 2.6, 0, Math.PI * 2);
        g.fill();
      }
    });
    pores.wrapS = pores.wrapT = THREE.RepeatWrapping;
    pores.repeat.set(4, 4);
    const edge = radial([
      [0, '#fff'],
      [0.82, '#fff'],
      [1, '#000'],
    ]);
    const soft = radial([
      [0, 'rgba(255,255,255,1)'],
      [0.4, 'rgba(255,255,255,0.45)'],
      [1, 'rgba(255,255,255,0)'],
    ]);
    const feather = featherTex();
    return {color, height, pores, edge, soft, feather};
  }, []);
  const parts = useMemo(() => {
    if (!img) return null;
    const CAP = 0.336; // cap share of the photo height
    const body = new THREE.Texture(img);
    body.colorSpace = THREE.SRGBColorSpace;
    body.repeat.set(1, 1 - CAP);
    body.offset.set(0, 0);
    body.needsUpdate = true;
    const cap = new THREE.Texture(img);
    cap.colorSpace = THREE.SRGBColorSpace;
    cap.repeat.set(0.71, CAP);
    cap.offset.set(0.153, 1 - CAP);
    cap.needsUpdate = true;
    return {body, cap, CAP};
  }, [img]);

  const H = 2.2;
  const Wd = H * aspect;
  const CAPF = parts?.CAP ?? 0.336;
  const bodyH = H * (1 - CAPF),
    capH = H * CAPF,
    capW = Wd * 0.71;
  const B = TINT_BOTTLE;
  const neckY = B.y - H / 2 + bodyH;
  const open = ss(T.cap, T.cap + 0.9, t);
  const capGone = ss(T.cap + 1.6, T.cap + 3.0, t);
  const bob = Math.sin(t * 1.4) * 0.05;
  const turn = Math.sin(t * 0.5) * 0.22 - 0.12;
  const bottleFade = 1 - ss(T.spread + 0.4, T.spread + 1.6, t);

  // droplets
  const N = 26;
  const drops = Array.from({length: N}, (_, i) => {
    const t0 = T.cap + 0.5 + i * 0.07;
    const a = rr(i) * Math.PI * 2;
    const up = ss(t0, t0 + 1.8, t);
    const cloud = new THREE.Vector3(Math.cos(a) * (0.6 + rr(i + 9) * 1.3), neckY + 0.5 + rr(i + 3) * 1.4, Math.sin(a) * (0.6 + rr(i + 9) * 1.0));
    const land = new THREE.Vector3((rr(i + 21) - 0.5) * 4.6, 0.16, (rr(i + 31) - 0.5) * 3.6 + 0.6);
    const tl = T.land + rr(i + 5) * 0.8;
    const fall = ss(tl - 1.0, tl + 0.3, t);
    const neck = new THREE.Vector3(0, neckY + 0.1, 0);
    const sway = Math.sin(t * 1.8 + i) * 0.18 * (1 - fall * 0.5);
    let p = neck.clone().lerp(cloud, up);
    p.y += Math.sin(t * 1.3 + i * 0.7) * 0.08 * up;
    p.x += sway * up;
    p = p.lerp(land, fall);
    p.y += Math.sin(fall * Math.PI) * 0.25;
    const landed = ss(tl + 0.2, tl + 0.6, t);
    return {p, up, landed, i, show: t > t0, rot: t * (0.6 + rr(i) * 0.8) + i};
  });

  const spreadR = 0.2 + 9 * ss(T.spread, T.spread + 3.4, t);
  const breath = ss(T.breath, T.breath + 0.8, t);
  const sweep = ((t - T.spread) * 0.45) % 2;
  return (
    <group position={[TINT.x, 0, TINT.z]}>
      <hemisphereLight args={['#FFE8D6', '#4A2A20', 0.45]} />
      <directionalLight position={[-4, 9, 6]} color="#FFE2C4" intensity={1.25} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-camera-far={40} shadow-bias={-0.0004} shadow-radius={6} target={tg} />
      <primitive object={tg} />
      <pointLight position={[2.4, B.y + 1.2, -2.2]} color="#FFB49A" intensity={2.6} distance={9} decay={1.6} />
      <pointLight position={[-2.6, B.y + 0.4, 2.0]} color="#FFF2E6" intensity={2} distance={8} decay={1.6} />
      {/* rough cakey skin */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 18, 300, 300]} />
        <meshStandardMaterial map={tx.color} displacementMap={tx.height} displacementScale={0.16} displacementBias={-0.04} roughness={0.95} />
      </mesh>
      {/* the smooth velvet layer spreading out */}
      {t > T.spread - 0.1 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.15, 0.5]} scale={[spreadR, spreadR, 1]} receiveShadow>
          <circleGeometry args={[1, 96]} />
          <meshStandardMaterial map={tx.pores} alphaMap={tx.edge} transparent roughness={0.66} color="#FFE9D2" depthWrite={false} />
        </mesh>
      )}
      {/* soft sheen sweep over the matte layer */}
      {t > T.spread + 0.6 && (
        <mesh rotation={[-Math.PI / 2, 0, 0.5]} position={[-4 + sweep * 5, 0.17, 0.5]}>
          <planeGeometry args={[1.6, 14]} />
          <meshBasicMaterial map={tx.soft} color="#FFF4E8" transparent opacity={0.3} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      )}
      {/* splats where droplets land */}
      {drops.map(
        (d) =>
          d.landed > 0 &&
          t < T.spread + 2.5 && (
            <mesh key={`s${d.i}`} rotation={[-Math.PI / 2, 0, 0]} position={[d.p.x, 0.155, d.p.z]} scale={0.15 + d.landed * 0.6}>
              <circleGeometry args={[1, 40]} />
              <meshStandardMaterial map={tx.pores} alphaMap={tx.edge} transparent color="#FFE9D2" roughness={0.66} depthWrite={false} opacity={1 - ss(T.spread + 1.6, T.spread + 2.5, t)} />
            </mesh>
          ),
      )}
      {/* bottle */}
      {parts && bottleFade > 0.01 && (
        <group position={[B.x, bob, B.z]} rotation={[0, turn, 0.04]}>
          <mesh position={[0, B.y - H / 2 + bodyH / 2, 0]} castShadow>
            <boxGeometry args={[Wd, bodyH, Wd * 0.42]} />
            {[0, 1, 2, 3].map((k) => (
              <meshStandardMaterial key={k} attach={`material-${k}`} color="#E7C596" roughness={0.35} transparent opacity={bottleFade} />
            ))}
            <meshStandardMaterial attach="material-4" map={parts.body} alphaTest={0.4} roughness={0.3} transparent opacity={bottleFade} />
            <meshStandardMaterial attach="material-5" color="#E7C596" roughness={0.35} transparent opacity={bottleFade} />
          </mesh>
          {/* neck */}
          <mesh position={[0, neckY + 0.06, 0]}>
            <cylinderGeometry args={[0.17, 0.19, 0.14, 24]} />
            <meshStandardMaterial color="#F6EEE6" roughness={0.25} transparent opacity={bottleFade} />
          </mesh>
          <mesh position={[0, neckY + 0.135, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.012, 20]} />
            <meshBasicMaterial color="#B88A62" />
          </mesh>
          {/* rose-gold cap: lifts, tilts, drifts aside */}
          <group position={[open * 0.5 + capGone * 1.8, neckY + capH / 2 + open * 1.0 + capGone * 0.6, open * 0.2]} rotation={[open * 0.25, open * 1.2 + t * 0.3 * open, -open * 0.45]}>
            <mesh castShadow>
              <boxGeometry args={[capW, capH, capW * 0.6]} />
              {[0, 1, 2, 3].map((k) => (
                <meshStandardMaterial key={k} attach={`material-${k}`} color="#B87A66" metalness={0.95} roughness={0.28} envMap={env} envMapIntensity={0.45} transparent opacity={1 - capGone} />
              ))}
              <meshStandardMaterial attach="material-4" map={parts.cap} color="#A8A0A0" metalness={0} roughness={0.45} envMap={env} envMapIntensity={0.25} transparent opacity={1 - capGone} />
              <meshStandardMaterial attach="material-5" color="#B87A66" metalness={0.95} roughness={0.28} envMap={env} envMapIntensity={0.45} transparent opacity={1 - capGone} />
            </mesh>
          </group>
        </group>
      )}
      {/* droplets, light as feathers */}
      {drops.map(
        (d) =>
          d.show &&
          d.landed < 1 && (
            <mesh key={d.i} position={[d.p.x, d.p.y, d.p.z]} rotation={[d.rot * 0.4, d.rot, 0]} scale={[0.09 * (1 + d.landed * 1.5), 0.12 * (1 - d.landed * 0.85), 0.09 * (1 + d.landed * 1.5)]} castShadow>
              <sphereGeometry args={[1, 24, 16]} />
              <meshPhysicalMaterial color="#EDC59A" roughness={0.18} clearcoat={1} clearcoatRoughness={0.1} sheen={0.6} sheenColor="#FFF0DC" envMap={env} envMapIntensity={0.5} />
            </mesh>
          ),
      )}
      {/* real feathers drifting alongside (light as a feather) */}
      {t > T.cap + 0.7 &&
        t < T.spread + 1 &&
        [0, 1, 2].map((k) => {
          const u = t - T.cap - 0.7;
          const x = (k - 1) * 1.6 + Math.sin(u * 1.2 + k * 2) * 0.5;
          const y = neckY + 1.8 - u * 0.35 + Math.sin(u * 2 + k) * 0.15 - k * 0.3;
          return (
            <mesh key={`f${k}`} position={[x, y, 0.6 - k * 0.5]} rotation={[0.3, u * 0.6 + k, Math.sin(u * 1.6 + k) * 0.7]}>
              <planeGeometry args={[0.32, 1.25]} />
              <meshBasicMaterial map={tx.feather} transparent side={THREE.DoubleSide} depthWrite={false} opacity={0.9 * (1 - ss(T.spread, T.spread + 1, t))} toneMapped={false} />
            </mesh>
          );
        })}
      {/* breathable: air bubbles rising up through the layer + pores opening */}
      {breath > 0 &&
        Array.from({length: 46}, (_, i) => {
          const u = (t * 0.32 + rr(i + 70)) % 1;
          const x = (rr(i + 80) - 0.5) * 7,
            z = (rr(i + 90) - 0.5) * 5 + 0.6;
          return (
            <mesh key={`b${i}`} position={[x + Math.sin(t * 2 + i) * 0.08, 0.1 + u * 2.4, z]} scale={0.05 + rr(i) * 0.06 + u * 0.04}>
              <sphereGeometry args={[1, 14, 10]} />
              <meshPhysicalMaterial color="#E8F6FF" transparent opacity={breath * 0.75 * Math.sin(u * Math.PI)} roughness={0.05} emissive="#BFE6FF" emissiveIntensity={0.4} clearcoat={1} depthWrite={false} />
            </mesh>
          );
        })}
      {breath > 0 &&
        Array.from({length: 4}, (_, k) => {
          const x0 = -2.4 + k * 1.6;
          return Array.from({length: 9}, (_, j) => {
            const u = (t * 0.5 + j / 9 + k * 0.23) % 1;
            const y = -0.1 + u * 2.2;
            const x = x0 + Math.sin(u * Math.PI * 1.5) * 0.4;
            return (
              <mesh key={`a${k}-${j}`} position={[x, y, 1.2 - (k % 2) * 0.8]}>
                <sphereGeometry args={[0.035, 8, 6]} />
                <meshBasicMaterial color="#CFF0FF" transparent opacity={breath * 0.85 * Math.sin(u * Math.PI)} toneMapped={false} />
              </mesh>
            );
          });
        })}
      {/* warm bokeh dust */}
      {Array.from({length: 40}, (_, i) => (
        <sprite key={`d${i}`} position={[(rr(i + 200) - 0.5) * 10, 0.6 + ((rr(i + 210) * 6 + t * 0.08) % 6), (rr(i + 220) - 0.5) * 8 - 1]} scale={0.08 + rr(i + 230) * 0.14}>
          <spriteMaterial map={tx.soft} color="#FFD8B0" transparent opacity={0.45} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </sprite>
      ))}
    </group>
  );
};
