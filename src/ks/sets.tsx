// Kit Sempurnakan Solat — sets: rainy night room, glowing hourglass, candlelit mosque veranda,
// ablution tap, sunlit prayer hall with god rays, wooden rehal + the two real books (user's covers/pages).
import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {continueRender, delayRender, staticFile} from 'remotion';
import {clay, clayBump} from '../c10/clay';

export const rnd = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const CACHE = new Map<string, unknown>();
export const once = <T,>(k: string, f: () => T): T => {
  if (!CACHE.has(k)) CACHE.set(k, f());
  return CACHE.get(k) as T;
};
export const ctex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1], srgb = true) => {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...rep);
  t.anisotropy = 8;
  return t;
};

/* ---------- real image textures ---------- */
const TEX = new Map<string, THREE.Texture>();
export const tex = (f: string) => TEX.get(f) ?? null;
export const useTexReady = (files: string[]) => {
  const [ok, setOk] = useState(() => files.every((f) => TEX.has(f)));
  const [h] = useState(() => (ok ? null : delayRender('ks textures')));
  useEffect(() => {
    if (ok) return;
    let left = files.length;
    files.forEach((f) =>
      new THREE.TextureLoader().load(staticFile(f), (tx) => {
        tx.colorSpace = THREE.SRGBColorSpace;
        tx.anisotropy = 8;
        TEX.set(f, tx);
        if (--left === 0) {
          setOk(true);
          if (h !== null) continueRender(h);
        }
      }),
    );
  }, []);
  return ok;
};
export const KS_FILES = ['kitsolat/b1_cover.jpg', 'kitsolat/b2_cover.jpg', 'kitsolat/b1_spine.jpg', 'kitsolat/b2_spine.jpg', 'kitsolat/b1_toc.jpg', 'kitsolat/b1_niat.jpg', 'kitsolat/b2_toc.jpg', 'kitsolat/b2_57.jpg'];

/* ---------- materials ---------- */
const woodTex = (base: string, line: string, rep: [number, number], planks = 6) =>
  ctex(
    512,
    512,
    (c) => {
      c.fillStyle = base;
      c.fillRect(0, 0, 512, 512);
      const ph = 512 / planks;
      for (let p = 0; p < planks; p++) {
        c.globalAlpha = 0.12 + rnd(p) * 0.12;
        c.fillStyle = rnd(p + 3) > 0.5 ? '#000' : '#fff';
        c.fillRect(0, p * ph, 512, ph);
        c.globalAlpha = 0.18;
        c.strokeStyle = line;
        for (let g = 0; g < 9; g++) {
          c.beginPath();
          const y = p * ph + rnd(p * 13 + g) * ph;
          c.moveTo(0, y);
          for (let x = 0; x <= 512; x += 32) c.lineTo(x, y + Math.sin(x * 0.02 + g + p) * 3);
          c.stroke();
        }
        c.globalAlpha = 0.85;
        c.fillStyle = line;
        c.fillRect(0, p * ph, 512, 2);
      }
      c.globalAlpha = 1;
    },
    rep,
  );
export const woodMat = (k: string, base: string, line: string, rep: [number, number], rough = 0.75) =>
  once(`wood${k}`, () => new THREE.MeshStandardMaterial({map: woodTex(base, line, rep), roughness: rough, bumpMap: clayBump(), bumpScale: 0.004}));

/* ---------- sejadah ---------- */
const sejadahTex = (a: string, b: string, gold: string) =>
  ctex(
    256,
    512,
    (c) => {
      c.fillStyle = a;
      c.fillRect(0, 0, 256, 512);
      c.strokeStyle = gold;
      c.lineWidth = 10;
      c.strokeRect(14, 14, 228, 484);
      c.lineWidth = 3;
      c.strokeRect(30, 30, 196, 452);
      // mihrab arch at the head end (top)
      c.fillStyle = b;
      c.beginPath();
      c.moveTo(50, 470);
      c.lineTo(50, 150);
      c.quadraticCurveTo(50, 60, 128, 46);
      c.quadraticCurveTo(206, 60, 206, 150);
      c.lineTo(206, 470);
      c.closePath();
      c.fill();
      c.strokeStyle = gold;
      c.lineWidth = 4;
      c.stroke();
      // lamp + diamond motifs
      c.fillStyle = gold;
      c.beginPath();
      c.arc(128, 120, 10, 0, Math.PI * 2);
      c.fill();
      for (let y = 210; y < 460; y += 46) {
        c.beginPath();
        c.moveTo(128, y - 16);
        c.lineTo(146, y);
        c.lineTo(128, y + 16);
        c.lineTo(110, y);
        c.closePath();
        c.globalAlpha = 0.55;
        c.fill();
        c.globalAlpha = 1;
      }
      // fringe hint
      c.fillStyle = '#EDE2C4';
      for (let x = 8; x < 250; x += 8) c.fillRect(x, 502, 3, 10);
    },
    [1, 1],
  );
export const Sejadah: React.FC<{p?: [number, number, number]; ry?: number; color?: 'red' | 'green'}> = ({p = [0, 0, 0], ry = 0, color = 'red'}) => {
  const m = useMemo(() => once(`sej${color}`, () => new THREE.MeshStandardMaterial({map: color === 'red' ? sejadahTex('#7E1C24', '#A42A30', '#D8A94A') : sejadahTex('#1F4D3C', '#2C6A50', '#D8B65A'), roughness: 0.95, bumpMap: clayBump(), bumpScale: 0.004})), [color]);
  return (
    <mesh position={[p[0], p[1] + 0.006, p[2]]} rotation={[-Math.PI / 2, 0, ry]} material={m} receiveShadow>
      <planeGeometry args={[0.66, 1.22]} />
    </mesh>
  );
};

/* ---------- rainy night room ---------- */
export const RainWindow: React.FC<{t: number; p: [number, number, number]; w?: number; h?: number; flash?: number}> = ({t, p, w = 1.1, h = 1.3, flash = 0}) => {
  const frame = clay('#3A2618', {rough: 0.8});
  const n = 140;
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const pos = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) {
    const x = (rnd(i) - 0.5) * w * 1.6;
    const sp = 2.6 + rnd(i + 7) * 1.4;
    const y = (((rnd(i + 3) - t * sp * 0.25) % 1) + 1) % 1;
    const yy = (y - 0.5) * h * 1.4;
    const z = -0.25 - rnd(i + 11) * 1.2;
    pos.set([x, yy, z, x - 0.02, yy - 0.12, z], i * 6);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const sky = once('nightSky', () =>
    ctex(256, 256, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#0B1430');
      g.addColorStop(1, '#22365E');
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
      // palm silhouettes
      c.fillStyle = '#060A18';
      for (let k = 0; k < 3; k++) {
        const x = 40 + k * 90;
        c.fillRect(x, 150 - k * 10, 5, 120);
        for (let f = 0; f < 7; f++) {
          c.save();
          c.translate(x + 2, 150 - k * 10);
          c.rotate((f / 7) * Math.PI * 2);
          c.beginPath();
          c.ellipse(26, 0, 28, 5, 0.2, 0, Math.PI * 2);
          c.fill();
          c.restore();
        }
      }
      c.fillRect(0, 225, 256, 31);
    }),
  );
  return (
    <group position={p}>
      <mesh position={[0, 0, -1.6]}>
        <planeGeometry args={[w * 3, h * 2.2]} />
        <meshBasicMaterial map={sky} color={new THREE.Color(1 + flash * 2, 1 + flash * 2, 1 + flash * 2.4)} fog={false} />
      </mesh>
      <lineSegments geometry={geo}>
        <lineBasicMaterial color="#A8C0FF" transparent opacity={0.55} fog={false} />
      </lineSegments>
      {/* glass */}
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshPhysicalMaterial color="#9DB4E8" transparent opacity={0.12} roughness={0.1} />
      </mesh>
      {/* frame + mullions */}
      {[
        [0, h / 2, w + 0.1, 0.07],
        [0, -h / 2, w + 0.16, 0.09],
        [0, 0, w, 0.04],
      ].map(([x, y, ww, hh], i) => (
        <mesh key={`h${i}`} position={[x, y, 0.02]} material={frame} castShadow>
          <boxGeometry args={[ww, hh, 0.08]} />
        </mesh>
      ))}
      {[-w / 2, 0, w / 2].map((x, i) => (
        <mesh key={`v${i}`} position={[x, 0, 0.02]} material={frame} castShadow>
          <boxGeometry args={[i === 1 ? 0.04 : 0.07, h, 0.08]} />
        </mesh>
      ))}
    </group>
  );
};
export const NightRoom: React.FC<{t: number; flash?: number}> = ({t, flash = 0}) => {
  const wall = woodMat('wallN', '#4A3426', '#241810', [2, 1], 0.85);
  const floor = woodMat('floorN', '#5A3E2A', '#2A1A10', [3, 3]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={floor} receiveShadow>
        <planeGeometry args={[8, 8]} />
      </mesh>
      {/* back wall with window hole: four panels around the window */}
      <group position={[0, 0, -1.2]}>
        <mesh position={[-2.4, 1.6, 0]} material={wall} receiveShadow>
          <boxGeometry args={[3.6, 3.2, 0.1]} />
        </mesh>
        <mesh position={[2.4, 1.6, 0]} material={wall} receiveShadow>
          <boxGeometry args={[3.6, 3.2, 0.1]} />
        </mesh>
        <mesh position={[0, 0.45, 0]} material={wall} receiveShadow>
          <boxGeometry args={[1.2, 0.9, 0.1]} />
        </mesh>
        <mesh position={[0, 2.85, 0]} material={wall} receiveShadow>
          <boxGeometry args={[1.2, 0.7, 0.1]} />
        </mesh>
        <RainWindow t={t} p={[0, 1.55, 0.0]} flash={flash} />
      </group>
      <mesh position={[-2.2, 1.6, 0.4]} rotation={[0, Math.PI / 2, 0]} material={wall} receiveShadow>
        <boxGeometry args={[4, 3.2, 0.1]} />
      </mesh>
    </group>
  );
};

/* ---------- hourglass ---------- */
export const Hourglass: React.FC<{t: number; k: number}> = ({t, k}) => {
  const wood = clay('#5A3218', {rough: 0.5, bump: 0.01});
  const glass = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#FFF4E0', roughness: 0.04, transmission: 0.92, thickness: 0.05, ior: 1.4, transparent: true, opacity: 0.35, clearcoat: 1}), []);
  const sand = clay('#F2B24C', {rough: 0.8, emissive: '#FF9A2A', ei: 0.9});
  const prof = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 40; i++) {
      const y = -0.5 + i / 40;
      const r = 0.03 + 0.26 * Math.pow(Math.sin(Math.abs(y) * Math.PI), 0.7) * (Math.abs(y) < 0.48 ? 1 : 0.6);
      pts.push(new THREE.Vector2(Math.max(0.025, r), y));
    }
    return pts;
  }, []);
  const top = 0.38 * (1 - k);
  const bot = 0.12 + 0.3 * k;
  const n = 40;
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = ((rnd(i) + t * 1.8) % 1) * 0.5;
    pos.set([(rnd(i + 5) - 0.5) * 0.012, -u + 0.0, (rnd(i + 9) - 0.5) * 0.012], i * 3);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return (
    <group>
      <mesh material={glass}>
        <latheGeometry args={[prof, 48]} />
      </mesh>
      {/* top sand: cone emptying */}
      {top > 0.01 && (
        <mesh position={[0, 0.02 + top / 2, 0]} rotation={[Math.PI, 0, 0]} material={sand}>
          <coneGeometry args={[0.03 + top * 0.55, top, 32]} />
        </mesh>
      )}
      <mesh position={[0, -0.5 + bot / 2, 0]} material={sand}>
        <coneGeometry args={[0.24, bot, 32]} />
      </mesh>
      <mesh position={[0, -0.25, 0]} material={sand}>
        <cylinderGeometry args={[0.006, 0.006, 0.5, 6]} />
      </mesh>
      <points geometry={geo}>
        <pointsMaterial color="#FFD27A" size={0.012} />
      </points>
      {[-0.56, 0.56].map((y) => (
        <mesh key={y} position={[0, y, 0]} material={wood} castShadow>
          <cylinderGeometry args={[0.36, 0.36, 0.08, 6]} />
        </mesh>
      ))}
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + 0.5;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3]} material={wood} castShadow>
            <cylinderGeometry args={[0.025, 0.025, 1.1, 10]} />
          </mesh>
        );
      })}
      <pointLight position={[0, -0.2, 0.2]} color="#FFA43A" intensity={2.2} distance={3} />
    </group>
  );
};

/* ---------- candle ---------- */
export const Candle: React.FC<{t: number; p: [number, number, number]; s?: number; light?: number}> = ({t, p, s = 1, light = 1}) => {
  const wax = clay('#F3E6C8', {rough: 0.6, emissive: '#FFB35A', ei: 0.25});
  const fl = 1 + Math.sin(t * 17) * 0.06 + Math.sin(t * 7.3) * 0.05;
  return (
    <group position={p} scale={s}>
      <mesh position={[0, 0.005, 0]} material={clay('#8A6A3A', {rough: 0.4})} castShadow>
        <cylinderGeometry args={[0.07, 0.08, 0.02, 24]} />
      </mesh>
      <mesh position={[0, 0.07, 0]} material={wax} castShadow>
        <cylinderGeometry args={[0.03, 0.032, 0.12, 20]} />
      </mesh>
      <mesh position={[0, 0.16, 0]} scale={[1, 1.9 * fl, 1]}>
        <sphereGeometry args={[0.016, 14, 12]} />
        <meshBasicMaterial color="#FFE7A8" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.17, 0]} scale={[1.6, 2.6 * fl, 1.6]}>
        <sphereGeometry args={[0.016, 12, 10]} />
        <meshBasicMaterial color="#FF9A30" transparent opacity={0.35} toneMapped={false} depthWrite={false} />
      </mesh>
      <pointLight position={[0, 0.2, 0]} color="#FFA54A" intensity={1.6 * light * fl} distance={4} decay={1.6} castShadow />
    </group>
  );
};

/* ---------- moon + sky backdrop ---------- */
export const NightSky: React.FC<{z?: number}> = ({z = -12}) => {
  const tx = once('skyN2', () =>
    ctex(512, 512, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, '#08102A');
      g.addColorStop(0.7, '#1B2C52');
      g.addColorStop(1, '#3A3A58');
      c.fillStyle = g;
      c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 140; i++) {
        c.fillStyle = `rgba(255,255,255,${0.2 + rnd(i) * 0.6})`;
        c.fillRect(rnd(i + 1) * 512, rnd(i + 2) * 330, 1.5, 1.5);
      }
    }),
  );
  return (
    <group>
      <mesh position={[0, 3, z]}>
        <planeGeometry args={[40, 22]} />
        <meshBasicMaterial map={tx} fog={false} />
      </mesh>
      <mesh position={[3.2, 5.2, z + 0.5]}>
        <circleGeometry args={[0.9, 48]} />
        <meshBasicMaterial color="#FFF1CC" toneMapped={false} fog={false} />
      </mesh>
      <mesh position={[3.2, 5.2, z + 0.4]}>
        <circleGeometry args={[1.8, 48]} />
        <meshBasicMaterial color="#FFE2A0" transparent opacity={0.12} fog={false} depthWrite={false} />
      </mesh>
    </group>
  );
};
export const Palms: React.FC<{z: number; xs: number[]}> = ({z, xs}) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({color: '#070B18', fog: false}), []);
  return (
    <group>
      {xs.map((x, i) => (
        <group key={i} position={[x, 0, z - (i % 2) * 0.6]}>
          <mesh position={[0, 2.2, 0]} rotation={[0, 0, (rnd(i) - 0.5) * 0.25]} material={m}>
            <cylinderGeometry args={[0.07, 0.1, 4.4, 6]} />
          </mesh>
          {Array.from({length: 8}, (_, f) => (
            <mesh key={f} position={[0, 4.4, 0]} rotation={[0, 0, (f / 8) * Math.PI * 2]} material={m}>
              <group>
                <mesh position={[0.75, -0.12, 0]} rotation={[0, 0, -0.35]} scale={[1, 0.14, 0.4]} material={m}>
                  <sphereGeometry args={[0.8, 10, 6]} />
                </mesh>
              </group>
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

/* ---------- mosque veranda (anjung) ---------- */
export const Anjung: React.FC<{t: number}> = ({t}) => {
  const floor = woodMat('anjF', '#6A4428', '#2E1A0C', [2, 2], 0.6);
  const post = clay('#4A2C18', {rough: 0.7});
  const wall = clay('#E6D2B0', {rough: 0.95});
  const lantern = 1 + Math.sin(t * 5.1) * 0.04;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={floor} receiveShadow>
        <planeGeometry args={[7, 5]} />
      </mesh>
      {/* front edge + steps */}
      {[0, 1].map((i) => (
        <mesh key={i} position={[0, -0.12 - i * 0.18, 2.55 + i * 0.3]} material={floor} receiveShadow>
          <boxGeometry args={[3, 0.18, 0.3]} />
        </mesh>
      ))}
      {/* mosque wall behind with glowing arched doorway */}
      <mesh position={[0, 1.6, -1.8]} material={wall} receiveShadow>
        <boxGeometry args={[7, 3.2, 0.12]} />
      </mesh>
      {[-1.2, 1.2].map((x) => (
        <group key={x} position={[x, 0, -1.72]}>
          <mesh position={[0, 0.9, 0]}>
            <planeGeometry args={[0.8, 1.8]} />
            <meshBasicMaterial color="#FFB45A" toneMapped={false} />
          </mesh>
          <mesh position={[0, 1.8, 0]}>
            <circleGeometry args={[0.4, 32, 0, Math.PI]} />
            <meshBasicMaterial color="#FFB45A" toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* wooden posts */}
      {[-2.4, 2.4].map((x) =>
        [-1.4, 2.3].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 1.5, z]} material={post} castShadow>
            <boxGeometry args={[0.16, 3, 0.16]} />
          </mesh>
        )),
      )}
      {/* hanging lantern */}
      <group position={[1.6, 2.2, 0.6]}>
        <mesh material={post}>
          <cylinderGeometry args={[0.006, 0.006, 0.6, 4]} />
        </mesh>
        <mesh position={[0, -0.38, 0]}>
          <boxGeometry args={[0.14, 0.2, 0.14]} />
          <meshBasicMaterial color="#FFCB7A" toneMapped={false} />
        </mesh>
        <pointLight position={[0, -0.4, 0]} color="#FFAE5A" intensity={1.4 * lantern} distance={5} decay={1.5} />
      </group>
    </group>
  );
};

/* ---------- ablution tap ---------- */
export const TapSet: React.FC<{t: number}> = ({t}) => {
  const tile = useMemo(
    () =>
      once('tile', () => {
        const tx = ctex(256, 256, (c) => {
          c.fillStyle = '#D8E4E2';
          c.fillRect(0, 0, 256, 256);
          c.strokeStyle = '#9AB0AE';
          c.lineWidth = 4;
          for (let i = 0; i <= 256; i += 64) {
            c.beginPath();
            c.moveTo(i, 0);
            c.lineTo(i, 256);
            c.moveTo(0, i);
            c.lineTo(256, i);
            c.stroke();
          }
          c.fillStyle = '#2F7C8C';
          for (let x = 32; x < 256; x += 64)
            for (let y = 32; y < 256; y += 64) {
              c.beginPath();
              c.moveTo(x, y - 12);
              c.lineTo(x + 12, y);
              c.lineTo(x, y + 12);
              c.lineTo(x - 12, y);
              c.fill();
            }
        });
        tx.repeat.set(4, 3);
        return new THREE.MeshStandardMaterial({map: tx, roughness: 0.3});
      }),
    [],
  );
  const brass = useMemo(() => new THREE.MeshStandardMaterial({color: '#C9A050', roughness: 0.25, metalness: 0.9}), []);
  const water = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#CFEFFF', roughness: 0.02, transmission: 0.8, transparent: true, opacity: 0.7, emissive: '#7FC8FF', emissiveIntensity: 0.15}), []);
  const n = 26;
  return (
    <group>
      <mesh position={[0, 1.4, -0.55]} material={tile} receiveShadow>
        <boxGeometry args={[4, 2.8, 0.1]} />
      </mesh>
      <mesh position={[0, 0.35, -0.3]} material={tile} receiveShadow castShadow>
        <boxGeometry args={[2.2, 0.7, 0.4]} />
      </mesh>
      <group position={[0, 1.18, -0.48]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.08]} material={brass} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 0.16, 12]} />
        </mesh>
        <mesh position={[0, -0.04, 0.16]} material={brass} castShadow>
          <cylinderGeometry args={[0.018, 0.022, 0.08, 12]} />
        </mesh>
        <mesh position={[0, 0.05, 0.06]} material={brass}>
          <boxGeometry args={[0.1, 0.02, 0.02]} />
        </mesh>
        <mesh position={[0, -0.32, 0.16]} material={water}>
          <cylinderGeometry args={[0.01, 0.014, 0.5, 10]} />
        </mesh>
      </group>
      {Array.from({length: n}, (_, i) => {
        const u = (rnd(i) + t * 1.3) % 1;
        const a = rnd(i + 4) * Math.PI * 2;
        const r = u * 0.18;
        return (
          <mesh key={i} position={[Math.cos(a) * r, 0.72 + Math.sin(u * Math.PI) * 0.1, -0.32 + Math.sin(a) * r]} material={water}>
            <sphereGeometry args={[0.008, 8, 6]} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ---------- prayer hall with arched windows + god rays ---------- */
export const PrayerHall: React.FC<{t: number; warm?: number}> = ({t, warm = 1}) => {
  const floor = woodMat('hallF', '#7A5232', '#3A2414', [3, 3], 0.55);
  const wall = clay('#EBDDC2', {rough: 0.95});
  const frame = clay('#5A3A22', {rough: 0.7});
  const rayMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {c: {value: new THREE.Color('#FFD08A')}, a: {value: 0.22}},
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: 'uniform vec3 c; uniform float a; varying vec2 vUv; void main(){ float e = smoothstep(0.0,0.25,vUv.x)*smoothstep(1.0,0.75,vUv.x); float f = mix(0.15,1.0,vUv.y); gl_FragColor = vec4(c, a*e*f); }',
      }),
    [],
  );
  rayMat.uniforms.a.value = 0.2 * warm;
  const wins = [-1.5, 0, 1.5];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={floor} receiveShadow>
        <planeGeometry args={[9, 9]} />
      </mesh>
      {/* back wall pieces around three arched windows (simple: wall + bright arch planes in front) */}
      <mesh position={[0, 2, -1.6]} material={wall} receiveShadow>
        <boxGeometry args={[9, 4, 0.12]} />
      </mesh>
      {wins.map((x) => (
        <group key={x} position={[x, 0, -1.53]}>
          <mesh position={[0, 1.65, 0]}>
            <planeGeometry args={[0.8, 1.5]} />
            <meshBasicMaterial color="#FFF2D2" toneMapped={false} />
          </mesh>
          <mesh position={[0, 2.4, 0]}>
            <circleGeometry args={[0.4, 32, 0, Math.PI]} />
            <meshBasicMaterial color="#FFF2D2" toneMapped={false} />
          </mesh>
          {/* lattice */}
          {[-0.2, 0, 0.2].map((dx) => (
            <mesh key={dx} position={[dx, 1.9, 0.02]} material={frame}>
              <boxGeometry args={[0.025, 2, 0.02]} />
            </mesh>
          ))}
          {[1.2, 1.65, 2.1].map((y) => (
            <mesh key={y} position={[0, y, 0.02]} material={frame}>
              <boxGeometry args={[0.8, 0.025, 0.02]} />
            </mesh>
          ))}
          <mesh position={[0, 0.88, 0.05]} material={frame}>
            <boxGeometry args={[0.95, 0.06, 0.12]} />
          </mesh>
          {/* god ray slab sloping down toward the floor */}
          <mesh position={[0.15, 1.3, 1.35]} rotation={[-0.95, 0.1, 0]} material={rayMat}>
            <planeGeometry args={[0.95, 3.4]} />
          </mesh>
        </group>
      ))}
      {/* sun patches on the floor */}
      {wins.map((x) => (
        <mesh key={`p${x}`} position={[x + 0.25, 0.004, 0.9]} rotation={[-Math.PI / 2, 0, 0.1]}>
          <planeGeometry args={[0.85, 1.4]} />
          <meshBasicMaterial color="#FFD9A0" transparent opacity={0.28 * warm} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

/* ---------- rehal + books ---------- */
// rehal that sits BEHIND/UNDER an OpenBook: two carved boards in the book's own tilted frame, set back from the pages
export const RehalUnder: React.FC<{w?: number; tilt?: number}> = ({w = 0.72, tilt = 0.55}) => {
  const wood = woodMat('rehal', '#6E3E1E', '#2E160A', [1, 1], 0.45);
  const ph = w * (945 / 1340);
  return (
    <group rotation={[-Math.PI / 2 + tilt, 0, 0]}>
      {/* support board directly under the page block, a little narrower than the open book */}
      <mesh position={[0, -0.02, -0.07]} material={wood} castShadow receiveShadow>
        <boxGeometry args={[w * 0.8, ph * 0.86, 0.018]} />
      </mesh>
    </group>
  );
};
export const Rehal: React.FC<{p?: [number, number, number]; ry?: number; s?: number}> = ({p = [0, 0, 0], ry = 0, s = 1}) => {
  const w = woodMat('rehal', '#6E3E1E', '#2E160A', [1, 1], 0.45);
  const carve = clay('#4A260F', {rough: 0.6});
  return (
    <group position={p} rotation={[0, ry, 0]} scale={s}>
      {[-1, 1].map((sd) => (
        <group key={sd} rotation={[sd * 0.62, 0, 0]}>
          <mesh position={[0, 0.0, 0]} material={w} castShadow receiveShadow>
            <boxGeometry args={[0.46, 0.02, 0.62]} />
          </mesh>
          <mesh position={[0, 0.012, sd * 0.12]} rotation={[-Math.PI / 2, 0, 0]} material={carve}>
            <ringGeometry args={[0.06, 0.08, 24]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
const pageEdge = () =>
  once('pageEdge', () =>
    ctex(64, 256, (c) => {
      c.fillStyle = '#F3ECDC';
      c.fillRect(0, 0, 64, 256);
      c.strokeStyle = 'rgba(120,100,70,0.25)';
      for (let x = 0; x < 64; x += 2) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, 256);
        c.stroke();
      }
    }),
  );
export const COVER_AR = 817 / 1206;
// closed hardcover book standing on its bottom edge, cover facing +z
export const ClosedBook: React.FC<{which: 1 | 2 | string; h?: number; p?: [number, number, number]; rot?: [number, number, number]; backCol?: string}> = ({which, h = 0.5, p = [0, 0, 0], rot = [0, 0, 0], backCol}) => {
  const base = typeof which === 'string' ? which : `kitsolat/b${which}`;
  const cover = tex(`${base}_cover.jpg`);
  const spine = tex(`${base}_spine.jpg`);
  const w = h * COVER_AR;
  const d = h * 0.075;
  const mats = useMemo(() => {
    const pg = new THREE.MeshStandardMaterial({map: pageEdge(), roughness: 0.9});
    const back = new THREE.MeshStandardMaterial({color: backCol ?? (which === 1 ? '#8A6416' : '#7A0E18'), roughness: 0.5});
    const sp = new THREE.MeshPhysicalMaterial({map: spine ?? undefined, roughness: 0.4, clearcoat: 0.5});
    const front = new THREE.MeshPhysicalMaterial({map: cover ?? undefined, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.25});
    return [pg, sp, pg, pg, front, back];
  }, [cover, spine, which, backCol]);
  return (
    <group position={p} rotation={rot}>
      <mesh material={mats} castShadow receiveShadow position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, d]} />
      </mesh>
    </group>
  );
};
// open book lying in a V on the rehal; `spread` image is split into the two pages.
// `turn` 0..1 flips the right page over to the left, revealing `next`.
const pageGeo = (w: number, h: number, bend: number) => {
  const g = new THREE.PlaneGeometry(w, h, 24, 1);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + w / 2; // 0..w from spine
    p.setZ(i, Math.sin((x / w) * Math.PI) * bend * w);
  }
  g.translate(w / 2, 0, 0);
  g.computeVertexNormals();
  return g;
};
const mirror = (g: THREE.BufferGeometry) => {
  g.scale(-1, 1, 1);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
  const idx = g.index!;
  for (let i = 0; i < idx.count; i += 3) {
    const a = idx.getX(i + 1);
    idx.setX(i + 1, idx.getX(i + 2));
    idx.setX(i + 2, a);
  }
  g.computeVertexNormals();
  return g;
};
export const OpenBook: React.FC<{spread: string; next?: string; turn?: number; w?: number; tilt?: number}> = ({spread, next, turn = 0, w = 0.7, tilt = 0.5}) => {
  const A = tex(spread);
  const B = next ? tex(next) : null;
  const ar = 945 / 1340;
  const pw = w / 2;
  const ph = w * ar;
  const mk = (tx: THREE.Texture | null, half: 0 | 1, k: string) =>
    once(`pg${k}${half}`, () => {
      if (!tx) return new THREE.MeshStandardMaterial({color: '#F3ECDC'});
      const c = tx.clone();
      c.repeat.set(0.5, 1);
      c.offset.set(half * 0.5, 0);
      c.needsUpdate = true;
      return new THREE.MeshStandardMaterial({map: c, roughness: 0.85, side: THREE.DoubleSide});
    });
  const L = mk(A, 0, spread);
  const R = mk(A, 1, spread);
  const NL = B ? mk(B, 0, next!) : L;
  const NR = B ? mk(B, 1, next!) : R;
  const gR = useMemo(() => pageGeo(pw, ph, 0.04), [pw, ph]);
  const gL = useMemo(() => {
    return mirror(pageGeo(pw, ph, 0.04));
  }, [pw, ph]);
  const cover = clay('#5A1018', {rough: 0.5});
  const e = turn * turn * (3 - 2 * turn);
  const turning = turn > 0 && turn < 1;
  // page under the turning page: left shows old left until the page lands, right shows next right
  return (
    <group rotation={[-Math.PI / 2 + tilt, 0, 0]}>
      {/* cover boards + page block */}
      <mesh position={[0, 0, -0.012]} material={cover} castShadow receiveShadow>
        <boxGeometry args={[w + 0.03, ph + 0.03, 0.012]} />
      </mesh>
      <mesh position={[0, 0, -0.004]} material={clay('#F0E8D6', {rough: 0.9})} receiveShadow>
        <boxGeometry args={[w * 0.99, ph * 0.99, 0.008]} />
      </mesh>
      <mesh geometry={gL} material={turn >= 1 ? NL : L} receiveShadow />
      <mesh geometry={gR} material={turn > 0 ? NR : R} receiveShadow />
      {turning &&
        (e < 0.5 ? (
          <group rotation={[0, -e * Math.PI, 0]}>
            <mesh geometry={once(`ptR${pw}${Math.round(e * 30)}`, () => pageGeo(pw, ph, 0.04 + Math.sin(e * Math.PI) * 0.14))} material={R} position={[0, 0, 0.003]} />
          </group>
        ) : (
          <group rotation={[0, (1 - e) * Math.PI, 0]}>
            <mesh
              geometry={once(`ptL${pw}${Math.round(e * 30)}`, () => {
                return mirror(pageGeo(pw, ph, 0.04 + Math.sin(e * Math.PI) * 0.14));
              })}
              material={NL}
              position={[0, 0, 0.003]}
            />
          </group>
        ))}
    </group>
  );
};
export const Bookmark: React.FC<{p: [number, number, number]; rot?: [number, number, number]; color: string; accent: string}> = ({p, rot = [0, 0, 0], color, accent}) => {
  const tx = useMemo(
    () =>
      once(`bm${color}`, () =>
        ctex(128, 384, (c) => {
          c.fillStyle = color;
          c.fillRect(0, 0, 128, 384);
          c.strokeStyle = accent;
          c.lineWidth = 4;
          c.strokeRect(10, 10, 108, 364);
          // simple sujud-on-mat motif
          c.fillStyle = accent;
          c.fillRect(24, 300, 80, 10);
          c.beginPath();
          c.ellipse(64, 284, 26, 16, 0, Math.PI, 0);
          c.fill();
          c.beginPath();
          c.arc(36, 292, 8, 0, Math.PI * 2);
          c.fill();
          for (let i = 0; i < 5; i++) {
            c.globalAlpha = 0.5;
            c.beginPath();
            c.arc(64, 60 + i * 40, 6, 0, Math.PI * 2);
            c.fill();
          }
          c.globalAlpha = 1;
          c.fillStyle = '#FFF';
          c.beginPath();
          c.arc(64, 28, 8, 0, Math.PI * 2);
          c.fill();
        }),
      ),
    [color, accent],
  );
  return (
    <group position={p} rotation={rot}>
      <mesh castShadow>
        <boxGeometry args={[0.07, 0.21, 0.003]} />
        <meshPhysicalMaterial map={tx} roughness={0.4} clearcoat={0.4} />
      </mesh>
      <mesh position={[0, 0.115, 0]} material={clay(accent, {rough: 0.8})}>
        <cylinderGeometry args={[0.002, 0.002, 0.05, 4]} />
      </mesh>
      <mesh position={[0, 0.15, 0]} material={clay(accent, {rough: 0.8})}>
        <coneGeometry args={[0.009, 0.04, 8]} />
      </mesh>
    </group>
  );
};
export const Motes: React.FC<{t: number; n?: number; c?: string; box?: [number, number, number]; at?: [number, number, number]; size?: number}> = ({t, n = 70, c = '#FFE9C0', box = [2, 1.6, 1.4], at = [0, 1, 0], size = 0.01}) => {
  const g = useMemo(() => new THREE.BufferGeometry(), []);
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = at[0] + (rnd(i) - 0.5) * box[0] + Math.sin(t * 0.3 + i) * 0.04;
    pos[i * 3 + 1] = at[1] + (((rnd(i + 50) + t * 0.015 * (0.5 + rnd(i + 9))) % 1) - 0.5) * box[1];
    pos[i * 3 + 2] = at[2] + (rnd(i + 100) - 0.5) * box[2];
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return (
    <points geometry={g}>
      <pointsMaterial color={c} size={size} transparent opacity={0.8} depthWrite={false} />
    </points>
  );
};
