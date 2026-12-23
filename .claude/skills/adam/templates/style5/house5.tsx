// House set for Style 5 (Acne5): a cut-away "dollhouse" — bedroom | bathroom | kitchen side by side,
// open towards +z (the camera side), roofless so a drone shot can glide down into it.
// Room interiors: x ranges below, back wall at z = -4, front edge z = 0.
import React, {useMemo} from 'react';
import * as THREE from 'three';

export const BED_X: [number, number] = [-6, -1];
export const BATH_X: [number, number] = [-1, 2];
export const KIT_X: [number, number] = [2, 7.6];
export const WALL_H = 2.8;
const BACK = -4;

// handy spots (feet positions) for characters
export const SPOT = {
  mirror: new THREE.Vector3(-2.3, 0, -2.4), // in front of the bedroom dresser mirror
  bedSide: new THREE.Vector3(-4.0, 0, -1.2),
  bed: new THREE.Vector3(-5.0, 0.45, -2.2),
  bathSink: new THREE.Vector3(0.55, 0, -2.5),
  kitCounter: new THREE.Vector3(4.5, 0, -2.6),
  kitDoor: new THREE.Vector3(7.0, 0, -1.4),
  kitTable: new THREE.Vector3(5.4, 0, -0.9),
  dresser: new THREE.Vector3(-2.3, 0.86, -3.55),
  honey: new THREE.Vector3(4.55, 0.92, -3.5),
};

export const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rx = 1, ry = 1) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  return t;
};
export const r = (i: number) => {
  const x = Math.sin(i * 91.7 + 13.1) * 43758.5453;
  return x - Math.floor(x);
};
export const woodTex = () =>
  tex(512, 512, (g) => {
    for (let k = 0; k < 8; k++) {
      const c = 150 + r(k) * 30;
      g.fillStyle = `rgb(${c},${c * 0.68},${c * 0.42})`;
      g.fillRect(0, k * 64, 512, 64);
      for (let s = 0; s < 40; s++) {
        g.strokeStyle = `rgba(80,45,20,${0.06 + r(k * 50 + s) * 0.08})`;
        g.lineWidth = 1 + r(s + k) * 2;
        g.beginPath();
        const y = k * 64 + r(k * 100 + s) * 64;
        g.moveTo(0, y);
        g.bezierCurveTo(170, y + 4, 340, y - 4, 512, y);
        g.stroke();
      }
      g.fillStyle = 'rgba(40,20,8,0.5)';
      g.fillRect(0, k * 64, 512, 2);
      g.fillRect(((k * 197) % 512) | 0, k * 64, 2, 64);
    }
  }, 3, 3);
export const tileTex = (a: string, b: string, n = 8, grout = '#C9CED2', checker = false) =>
  tex(512, 512, (g) => {
    const s = 512 / n;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        g.fillStyle = checker && (i + j) % 2 ? b : a;
        g.fillRect(i * s, j * s, s, s);
        g.fillStyle = 'rgba(255,255,255,0.18)';
        g.fillRect(i * s + 4, j * s + 4, s * 0.4, 3);
        g.fillStyle = `rgba(0,0,0,${0.02 + r(i * 31 + j) * 0.05})`;
        g.fillRect(i * s, j * s, s, s);
      }
    g.strokeStyle = grout;
    g.lineWidth = 4;
    for (let i = 0; i <= n; i++) {
      g.beginPath();
      g.moveTo(i * s, 0);
      g.lineTo(i * s, 512);
      g.stroke();
      g.beginPath();
      g.moveTo(0, i * s);
      g.lineTo(512, i * s);
      g.stroke();
    }
  });
const paperTex = (base: string, motif: string) =>
  tex(256, 256, (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1800; i++) {
      g.fillStyle = r(i) > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)';
      g.fillRect(r(i + 1) * 256, r(i + 2) * 256, 1 + r(i + 3) * 2, 1 + r(i + 4) * 2);
    }
    for (let x = 0; x < 256; x += 32) {
      g.fillStyle = 'rgba(255,255,255,0.05)';
      g.fillRect(x, 0, 3, 256);
    }
    g.fillStyle = motif;
    for (let i = 0; i < 16; i++) {
      const x = (i % 4) * 64 + ((Math.floor(i / 4) % 2) * 32);
      const y = Math.floor(i / 4) * 64 + 20;
      g.beginPath();
      g.arc(x + 16, y, 5, 0, Math.PI * 2);
      g.fill();
    }
  }, 4, 2);
const windowTex = (night: boolean) =>
  tex(256, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    if (night) {
      gr.addColorStop(0, '#0E1638');
      gr.addColorStop(1, '#2C3C68');
    } else {
      gr.addColorStop(0, '#7FB2E6');
      gr.addColorStop(1, '#E4F0F6');
    }
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    if (night) {
      g.fillStyle = '#FFF4D0';
      g.beginPath();
      g.arc(180, 70, 22, 0, Math.PI * 2);
      g.fill();
      for (let i = 0; i < 25; i++) g.fillRect(r(i) * 256, r(i + 40) * 160, 2, 2);
    } else {
      g.fillStyle = 'rgba(255,255,255,0.9)';
      [
        [60, 70],
        [170, 110],
      ].forEach(([x, y]) => {
        g.beginPath();
        g.arc(x, y, 22, 0, Math.PI * 2);
        g.arc(x + 26, y - 8, 26, 0, Math.PI * 2);
        g.arc(x + 54, y, 20, 0, Math.PI * 2);
        g.fill();
      });
      g.fillStyle = '#5E9A4A';
      g.fillRect(0, 200, 256, 56);
      g.fillStyle = '#3F7A3A';
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        g.arc(20 + i * 46, 200, 26 + r(i) * 14, 0, Math.PI * 2);
        g.fill();
      }
    }
  });
const labelTex = (text: string, bg: string, fg: string) =>
  tex(256, 128, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, 256, 128);
    g.fillStyle = fg;
    g.font = 'bold 58px Montserrat, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 128, 66);
  });
const posterTex = (seed: number) =>
  tex(128, 180, (g) => {
    const cols = ['#E85D4A', '#3C7DD9', '#F2C94C', '#47B07A'];
    g.fillStyle = cols[seed % 4];
    g.fillRect(0, 0, 128, 180);
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.beginPath();
    g.arc(64, 70, 34, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = cols[(seed + 2) % 4];
    g.fillRect(20, 130, 88, 14);
    g.fillRect(34, 152, 60, 10);
  });

const shaftTex = () =>
  tex(64, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, 'rgba(255,236,200,0.55)');
    gr.addColorStop(1, 'rgba(255,236,200,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 256);
    const gx = g.createLinearGradient(0, 0, 64, 0);
    gx.addColorStop(0, 'rgba(0,0,0,1)');
    gx.addColorStop(0.2, 'rgba(0,0,0,0)');
    gx.addColorStop(0.8, 'rgba(0,0,0,0)');
    gx.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = gx;
    g.fillRect(0, 0, 64, 256);
  });
/* --- little helpers --- */
export const Box: React.FC<{p: [number, number, number]; s: [number, number, number]; c: string; rough?: number; map?: THREE.Texture; e?: string; ei?: number; rot?: number; shadow?: boolean}> = ({p, s, c, rough = 0.8, map, e, ei = 0, rot = 0, shadow = true}) => (
  <mesh position={p} rotation={[0, rot, 0]} castShadow={shadow} receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={rough} map={map} emissive={e ?? '#000'} emissiveIntensity={ei} />
  </mesh>
);
export const Cyl: React.FC<{p: [number, number, number]; r: [number, number]; h: number; c: string; seg?: number; rough?: number; e?: string; ei?: number; metal?: number}> = ({p, r: rr, h, c, seg = 20, rough = 0.6, e, ei = 0, metal = 0}) => (
  <mesh position={p} castShadow receiveShadow>
    <cylinderGeometry args={[rr[0], rr[1], h, seg]} />
    <meshStandardMaterial color={c} roughness={rough} metalness={metal} emissive={e ?? '#000'} emissiveIntensity={ei} />
  </mesh>
);

/* walls: back + sides for one room, with a dark cut-away cap on top */
const Room: React.FC<{x: [number, number]; wall: THREE.Texture | string; floor: THREE.Texture; skirting?: string}> = ({x, wall, floor, skirting = '#F2EEE6'}) => {
  const w = x[1] - x[0],
    cx = (x[0] + x[1]) / 2,
    d = -BACK;
  const wm = typeof wall === 'string' ? {color: wall} : {map: wall};
  return (
    <group>
      <mesh position={[cx, 0.005, BACK / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial map={floor} roughness={0.75} />
      </mesh>
      {/* back wall */}
      <mesh position={[cx, WALL_H / 2, BACK - 0.08]} receiveShadow>
        <boxGeometry args={[w + 0.16, WALL_H, 0.16]} />
        <meshStandardMaterial {...wm} roughness={0.95} />
      </mesh>
      {/* skirting */}
      <Box p={[cx, 0.06, BACK + 0.01]} s={[w, 0.12, 0.03]} c={skirting} shadow={false} />
      {/* cut-away cap */}
      <Box p={[cx, WALL_H + 0.04, BACK - 0.08]} s={[w + 0.16, 0.08, 0.18]} c="#3A2E28" shadow={false} />
    </group>
  );
};
const SideWall: React.FC<{x: number; door?: [number, number]; mat: {map?: THREE.Texture; color?: string}}> = ({x, door, mat}) => {
  const segs: [number, number][] = door ? [[BACK, door[0]], [door[1], 0]] : [[BACK, 0]];
  return (
    <group>
      {segs.map(([a, b], i) => (
        <group key={i}>
          <mesh position={[x, WALL_H / 2, (a + b) / 2]} castShadow receiveShadow>
            <boxGeometry args={[0.16, WALL_H, b - a]} />
            <meshStandardMaterial {...mat} roughness={0.95} />
          </mesh>
          <Box p={[x, WALL_H + 0.04, (a + b) / 2]} s={[0.18, 0.08, b - a]} c="#3A2E28" shadow={false} />
        </group>
      ))}
      {door && (
        <>
          <mesh position={[x, WALL_H - 0.3, (door[0] + door[1]) / 2]}>
            <boxGeometry args={[0.16, 0.6, door[1] - door[0]]} />
            <meshStandardMaterial {...mat} roughness={0.95} />
          </mesh>
          <Box p={[x, WALL_H + 0.04, (door[0] + door[1]) / 2]} s={[0.18, 0.08, door[1] - door[0]]} c="#3A2E28" shadow={false} />
        </>
      )}
    </group>
  );
};
export const Shaft: React.FC<{w: number; h: number}> = ({w, h}) => {
  const t = useMemo(shaftTex, []);
  return (
    <group>
      {[0, 1].map((k) => (
        <mesh key={k} position={[0.25, -h * 0.4 - 0.5, 1.2]} rotation={[-0.95, 0.12, 0]}>
          <planeGeometry args={[w * (1.1 + k * 0.3), 3.2]} />
          <meshBasicMaterial map={t} transparent blending={THREE.AdditiveBlending} depthWrite={false} opacity={0.55 - k * 0.2} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
};
const Win: React.FC<{p: [number, number, number]; w: number; h: number; night: boolean; curtain?: string}> = ({p, w, h, night, curtain}) => {
  const t = useMemo(() => windowTex(night), [night]);
  return (
    <group position={p}>
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={t} toneMapped={false} />
      </mesh>
      {[
        [0, h / 2, w + 0.12, 0.08],
        [0, -h / 2, w + 0.2, 0.1],
      ].map(([y, , ww, hh], i) => (
        <Box key={i} p={[0, y, 0.05]} s={[ww, hh, 0.12]} c="#F4F1EA" />
      ))}
      <Box p={[-w / 2, 0, 0.05]} s={[0.07, h, 0.1]} c="#F4F1EA" />
      <Box p={[w / 2, 0, 0.05]} s={[0.07, h, 0.1]} c="#F4F1EA" />
      <Box p={[0, 0, 0.04]} s={[0.04, h, 0.06]} c="#F4F1EA" />
      <Box p={[0, 0, 0.04]} s={[w, 0.04, 0.06]} c="#F4F1EA" />
      {curtain && (
        <>
          <Box p={[-w / 2 - 0.12, -0.05, 0.14]} s={[0.3, h + 0.4, 0.06]} c={curtain} rough={1} />
          <Box p={[w / 2 + 0.12, -0.05, 0.14]} s={[0.3, h + 0.4, 0.06]} c={curtain} rough={1} />
          <Box p={[0, h / 2 + 0.24, 0.16]} s={[w + 0.8, 0.04, 0.04]} c="#8A6A4A" />
        </>
      )}
      {!night && <Shaft w={w} h={h} />}
      {!night && <pointLight position={[0, 0, 0.8]} color="#FFE6C0" intensity={5} distance={4.5} decay={1.6} />}
    </group>
  );
};

/* --- bedroom --- */
const Bedroom: React.FC<{night: boolean; lamp: boolean; clock: number; wardrobe: number}> = ({night, lamp, clock, wardrobe}) => {
  const wall = useMemo(() => paperTex('#A9C6DA', '#97B6CC'), []);
  const floor = useMemo(woodTex, []);
  const rug = useMemo(() => tileTex('#E0B45A', '#D19A3A', 6, '#C78A30', true), []);
  const posters = useMemo(() => [posterTex(0), posterTex(1)], []);
  return (
    <group>
      <Room x={BED_X} wall={wall} floor={floor} />
      <Win p={[-4.6, 1.7, BACK]} w={1.1} h={1.0} night={night} curtain="#E9E2F2" />
      {/* bed */}
      <group position={[-5.05, 0, -2.3]}>
        <Box p={[0, 0.22, 0]} s={[1.6, 0.3, 2.6]} c="#7A5236" />
        <Box p={[0, 0.44, 0.05]} s={[1.5, 0.18, 2.45]} c="#F3F0EA" rough={1} />
        <Box p={[0, 0.56, 0.45]} s={[1.56, 0.12, 1.7]} c="#5B7FC8" rough={1} />
        <Box p={[0, 0.58, -0.95]} s={[1.1, 0.16, 0.42]} c="#FFFFFF" rough={1} />
        <Box p={[0, 0.7, -1.32]} s={[1.7, 1.0, 0.1]} c="#7A5236" />
      </group>
      {/* nightstand + clock */}
      <Box p={[-3.95, 0.3, -3.6]} s={[0.55, 0.6, 0.5]} c="#9A6A44" />
      <Box p={[-3.95, 0.7, -3.6]} s={[0.22, 0.18, 0.1]} c="#E85D4A" e="#E85D4A" ei={0.2} />
      {/* dresser + mirror */}
      <group position={[-2.3, 0, -3.62]}>
        <Box p={[0, 0.42, 0]} s={[1.2, 0.84, 0.52]} c="#B98A5C" />
        {[0.25, 0.58].map((y) => (
          <Box key={y} p={[0, y, 0.27]} s={[1.1, 0.26, 0.02]} c="#C99A6C" />
        ))}
        <mesh position={[0, 1.62, -0.2]}>
          <boxGeometry args={[0.86, 1.1, 0.06]} />
          <meshStandardMaterial color="#8A5E3A" />
        </mesh>
        <mesh position={[0, 1.62, -0.16]}>
          <planeGeometry args={[0.74, 0.98]} />
          <meshStandardMaterial color="#CFE4EE" roughness={0.08} metalness={0.4} emissive="#9FC4D8" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[0.18, 1.72, -0.155]} rotation={[0, 0, -0.6]}>
          <planeGeometry args={[0.06, 0.7]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.45} />
        </mesh>
        <Cyl p={[-0.42, 0.92, 0.05]} r={[0.05, 0.06]} h={0.16} c="#F2C94C" />
        <Cyl p={[-0.3, 0.9, 0.08]} r={[0.04, 0.04]} h={0.12} c="#E86A8A" />
        <Box p={[0.4, 0.9, 0.05]} s={[0.22, 0.1, 0.16]} c="#4F86D9" />
      </group>
      {/* posters, shelf, books */}
      <mesh position={[-3.25, 1.75, BACK + 0.02]}>
        <planeGeometry args={[0.48, 0.68]} />
        <meshStandardMaterial map={posters[0]} />
      </mesh>
      <mesh position={[-1.3, 1.8, BACK + 0.02]}>
        <planeGeometry args={[0.38, 0.54]} />
        <meshStandardMaterial map={posters[1]} />
      </mesh>
      <Box p={[-5.9, 1.6, -1.6]} s={[0.3, 0.05, 1.0]} c="#8A5E3A" />
      {Array.from({length: 7}, (_, i) => (
        <Box key={i} p={[-5.88, 1.76, -2.0 + i * 0.12]} s={[0.22, 0.26 + r(i) * 0.08, 0.09]} c={['#E85D4A', '#3C7DD9', '#F2C94C', '#47B07A', '#8E5BB5'][i % 5]} />
      ))}
      {/* wall clock (hours as float; hands follow it) */}
      <group position={[-3.25, 2.38, BACK + 0.03]}>
        <mesh>
          <cylinderGeometry args={[0.2, 0.2, 0.04, 32]} />
          <meshStandardMaterial color="#2A2A2A" />
        </mesh>
        <mesh position={[0, 0, 0.021]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.175, 0.175, 0.01, 32]} />
          <meshStandardMaterial color="#FFFDF6" emissive="#FFF6E0" emissiveIntensity={night ? 0.25 : 0} />
        </mesh>
        {Array.from({length: 12}, (_, i) => (
          <mesh key={i} position={[Math.sin((i / 12) * Math.PI * 2) * 0.15, Math.cos((i / 12) * Math.PI * 2) * 0.15, 0.03]}>
            <boxGeometry args={[0.012, 0.03, 0.005]} />
            <meshBasicMaterial color="#2A2A2A" />
          </mesh>
        ))}
        <mesh position={[0, 0, 0.035]} rotation={[0, 0, -(clock / 12) * Math.PI * 2]}>
          <boxGeometry args={[0.022, 0.2, 0.006]} />
          <meshBasicMaterial color="#1A1A1A" />
        </mesh>
        <mesh position={[0, 0, 0.04]} rotation={[0, 0, -(clock % 1) * Math.PI * 2]}>
          <boxGeometry args={[0.014, 0.28, 0.006]} />
          <meshBasicMaterial color="#D8443A" />
        </mesh>
      </group>
      {/* wardrobe against the left wall, doors face +x */}
      <group position={[-5.68, 0, -0.42]}>
        <Box p={[0, 1.0, 0]} s={[0.6, 2.0, 1.1]} c="#B07A4E" />
        <Box p={[0.31, 1.0, 0]} s={[0.02, 1.9, 1.02]} c="#4A3020" shadow={false} />
        <Box p={[0.1, 1.82, 0]} s={[0.02, 0.02, 0.96]} c="#999" />
        {[['#3C7DD9', -0.3], ['#F2F2F2', -0.1], ['#E85D4A', 0.12], ['#2F2F3A', 0.32]].map(([c, z], i) => (
          <Box key={i} p={[0.12, 1.45, z as number]} s={[0.3, 0.7, 0.05]} c={c as string} />
        ))}
        {[-1, 1].map((sd) => {
          const a = wardrobe * 1.9 * sd;
          const hz = sd * 0.53;
          return (
            <group key={sd} position={[0.31, 1.0, hz]} rotation={[0, a, 0]}>
              <Box p={[0.02, 0, -sd * 0.26]} s={[0.035, 1.92, 0.52]} c="#C98E5C" />
              <Box p={[0.05, 0.05, -sd * 0.48]} s={[0.03, 0.18, 0.03]} c="#E8D28A" />
            </group>
          );
        })}
      </group>
      {/* rug + plant */}
      <mesh position={[-3.2, 0.012, -1.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[0.9, 32]} />
        <meshStandardMaterial map={rug} roughness={1} />
      </mesh>
      <Cyl p={[-1.35, 0.2, -3.6]} r={[0.2, 0.15]} h={0.4} c="#D9734A" />
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[-1.35 + Math.cos(i * 1.3) * 0.12, 0.62 + (i % 2) * 0.14, -3.6 + Math.sin(i * 1.3) * 0.12]} castShadow>
          <icosahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial color={i % 2 ? '#3F8A4A' : '#56A85A'} flatShading />
        </mesh>
      ))}
      {/* ceiling-less: standing lamp */}
      <Cyl p={[-5.6, 0.75, -3.6]} r={[0.02, 0.02]} h={1.5} c="#333" />
      <Cyl p={[-5.6, 1.6, -3.6]} r={[0.14, 0.24]} h={0.3} c="#FFF1D0" e="#FFC070" ei={lamp ? 2 : 0.1} />
      {lamp && <pointLight position={[-4.2, 2.2, -1.5]} color="#FFC890" intensity={night ? 10 : 2.5} distance={8} decay={1.4} castShadow={night} shadow-radius={6} />}
    </group>
  );
};

/* --- bathroom --- */
const Bathroom: React.FC<{night: boolean}> = ({night}) => {
  const wall = useMemo(() => tileTex('#E9F3F1', '#E9F3F1', 10, '#B9CCC8'), []);
  const floor = useMemo(() => tileTex('#7FA3B6', '#6A8EA2', 6, '#4E6E80', true), []);
  return (
    <group>
      <Room x={BATH_X} wall={wall} floor={floor} skirting="#B9CCC8" />
      <Win p={[1.5, 2.05, BACK]} w={0.6} h={0.5} night={night} />
      {/* sink cabinet + mirror */}
      <group position={[0.4, 0, -3.62]}>
        <Box p={[0, 0.4, 0]} s={[1.0, 0.8, 0.5]} c="#F4F1EA" />
        <Box p={[0, 0.84, 0.02]} s={[1.08, 0.08, 0.56]} c="#D8D4CC" rough={0.3} />
        <mesh position={[0, 0.86, 0.04]} scale={[1, 0.35, 0.8]}>
          <sphereGeometry args={[0.28, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} side={THREE.DoubleSide} />
        </mesh>
        <Cyl p={[0, 1.0, -0.18]} r={[0.025, 0.025]} h={0.28} c="#C9CED2" metal={0.8} rough={0.25} />
        <Box p={[0, 1.6, -0.2]} s={[0.8, 0.9, 0.08]} c="#B9CCC8" />
        <mesh position={[0, 1.6, -0.155]}>
          <planeGeometry args={[0.7, 0.8]} />
          <meshStandardMaterial color="#D8EAF0" roughness={0.08} metalness={0.4} emissive="#A8CCD8" emissiveIntensity={0.35} />
        </mesh>
        {/* cup + toothbrush + toothpaste */}
        <Cyl p={[0.36, 0.96, 0.08]} r={[0.05, 0.04]} h={0.16} c="#47B07A" />
        <Box p={[0.37, 1.06, 0.08]} s={[0.02, 0.2, 0.02]} c="#3C7DD9" />
        <Box p={[-0.32, 0.9, 0.1]} s={[0.24, 0.05, 0.07]} c="#FFFFFF" />
        <Box p={[-0.2, 0.9, 0.1]} s={[0.04, 0.05, 0.06]} c="#E85D4A" />
      </group>
      {/* towel rail + towel, bath */}
      <Box p={[1.9, 1.35, -1.6]} s={[0.04, 0.04, 0.7]} c="#C9CED2" />
      <Box p={[1.86, 1.1, -1.6]} s={[0.05, 0.55, 0.6]} c="#F2A6B8" rough={1} />
      <Box p={[1.45, 0.3, -3.2]} s={[1.0, 0.6, 1.5]} c="#FFFFFF" rough={0.3} />
      <Box p={[1.45, 0.58, -3.2]} s={[0.84, 0.06, 1.34]} c="#9FD0E6" rough={0.1} />
      <mesh position={[0.4, 2.12, -3.55]}>
        <sphereGeometry args={[0.07, 12, 8]} />
        <meshStandardMaterial color="#FFF4D8" emissive="#FFC878" emissiveIntensity={night ? 3 : 0.4} toneMapped={false} />
      </mesh>
      <Box p={[0.4, 2.2, -3.62]} s={[0.5, 0.06, 0.14]} c="#C9CED2" />
      <pointLight position={[0.4, 2.0, -3.2]} color={night ? '#FFC98A' : '#FFFFFF'} intensity={night ? 8 : 2.5} distance={night ? 4.2 : 6} decay={1.7} castShadow={night} shadow-radius={5} />
    </group>
  );
};

/* --- kitchen --- */
const Kitchen: React.FC<{night: boolean; honey: number; fridge: number}> = ({night, honey, fridge}) => {
  const wall = useMemo(() => paperTex('#F2DDA8', '#EACB86'), []);
  const floor = useMemo(() => tileTex('#F4F1EA', '#3A3A3A', 8, '#888', true), []);
  const splash = useMemo(() => tileTex('#FFFFFF', '#FFFFFF', 12, '#C9CED2'), []);
  const lbl = useMemo(() => labelTex('MADU', '#F6E7B8', '#7A4A10'), []);
  return (
    <group>
      <Room x={KIT_X} wall={wall} floor={floor} />
      {/* backsplash */}
      <mesh position={[4.0, 1.25, BACK + 0.01]}>
        <planeGeometry args={[3.6, 0.7]} />
        <meshStandardMaterial map={splash} />
      </mesh>
      <Win p={[4.0, 1.85, BACK]} w={0.9} h={0.6} night={night} curtain="#E85D4A" />
      {/* lower cabinets + counter */}
      <Box p={[3.95, 0.43, -3.66]} s={[3.6, 0.86, 0.62]} c="#5E9A7A" />
      {Array.from({length: 6}, (_, i) => (
        <Box key={i} p={[2.45 + i * 0.6, 0.45, -3.34]} s={[0.54, 0.7, 0.02]} c="#6BAA88" />
      ))}
      {Array.from({length: 6}, (_, i) => (
        <Box key={`h${i}`} p={[2.45 + i * 0.6, 0.7, -3.31]} s={[0.16, 0.03, 0.03]} c="#D8D4CC" />
      ))}
      <Box p={[3.95, 0.89, -3.64]} s={[3.68, 0.06, 0.68]} c="#EDE7DD" rough={0.35} />
      {/* upper cabinets (leave window free) */}
      <Box p={[2.75, 2.15, -3.8]} s={[1.3, 0.7, 0.38]} c="#5E9A7A" />
      <Box p={[5.3, 2.15, -3.8]} s={[1.3, 0.7, 0.38]} c="#5E9A7A" />
      {/* stove + pot */}
      <Box p={[2.75, 0.93, -3.62]} s={[0.7, 0.03, 0.5]} c="#2A2A2A" rough={0.4} />
      <Cyl p={[2.6, 1.05, -3.62]} r={[0.17, 0.15]} h={0.2} c="#C9CED2" metal={0.6} rough={0.35} />
      {/* kettle, jars, fruit */}
      <Cyl p={[3.35, 1.03, -3.7]} r={[0.1, 0.13]} h={0.22} c="#E85D4A" />
      {/* honey jar (MADU) */}
      {honey > 0 && (
        <group position={[SPOT.honey.x, SPOT.honey.y, SPOT.honey.z]}>
          <mesh position={[0, 0.13, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 0.26, 20]} />
            <meshStandardMaterial color="#D58A12" roughness={0.15} emissive="#A85A00" emissiveIntensity={0.25} transparent opacity={0.92} />
          </mesh>
          <mesh position={[0, 0.06 + 0.07 * honey, 0]}>
            <cylinderGeometry args={[0.095, 0.095, 0.12 + 0.12 * honey, 20]} />
            <meshStandardMaterial color="#F2A81E" roughness={0.2} emissive="#C77A00" emissiveIntensity={0.35} />
          </mesh>
          <Cyl p={[0, 0.29, 0]} r={[0.105, 0.105]} h={0.05} c="#E8C060" />
          <mesh position={[0, 0.13, 0.102]}>
            <planeGeometry args={[0.15, 0.08]} />
            <meshStandardMaterial map={lbl} />
          </mesh>
        </group>
      )}
      <Cyl p={[5.4, 0.96, -3.6]} r={[0.2, 0.12]} h={0.1} c="#F4F1EA" />
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[5.33 + i * 0.08, 1.06, -3.6 + (i % 2) * 0.05]} castShadow>
          <sphereGeometry args={[0.07, 12, 10]} />
          <meshStandardMaterial color={['#E85D4A', '#F2C94C', '#8BC34A'][i]} roughness={0.5} />
        </mesh>
      ))}
      {/* fridge (door swings open with fridge) */}
      <Box p={[7.0, 0.95, -3.6]} s={[0.85, 1.9, 0.68]} c="#E4E8EC" rough={0.35} />
      {fridge > 0 && (
        <>
          <mesh position={[7.0, 1.0, -3.255]}>
            <planeGeometry args={[0.74, 1.7]} />
            <meshBasicMaterial color="#E6F6FF" />
          </mesh>
          <pointLight position={[7.0, 1.2, -2.7]} color="#BFE6FF" intensity={6 * fridge} distance={4} decay={1.5} />
        </>
      )}
      <group position={[6.575, 0.95, -3.22]} rotation={[0, fridge * 1.7, 0]}>
        <Box p={[0.425, 0, -0.02]} s={[0.85, 1.9, 0.06]} c="#E4E8EC" rough={0.35} />
      </group>
      <Box p={[7.0, 1.3, -3.17]} s={[0.84, 0.02, 0.02]} c="#B9C0C8" />
      <Box p={[6.72, 1.0, -3.16]} s={[0.04, 0.4, 0.04]} c="#B9C0C8" />
      <Box p={[6.72, 1.55, -3.16]} s={[0.04, 0.22, 0.04]} c="#B9C0C8" />
      <Box p={[7.15, 1.6, -3.17]} s={[0.12, 0.12, 0.01]} c="#F2C94C" />
      {/* dining table + chairs */}
      <group position={[5.3, 0, -1.25]}>
        <Box p={[0, 0.74, 0]} s={[1.3, 0.06, 0.8]} c="#B98A5C" />
        {[
          [-0.58, -0.34],
          [0.58, -0.34],
          [-0.58, 0.34],
          [0.58, 0.34],
        ].map(([x, z], i) => (
          <Box key={i} p={[x, 0.36, z]} s={[0.06, 0.72, 0.06]} c="#8A5E3A" />
        ))}
        <Cyl p={[0.2, 0.8, 0]} r={[0.12, 0.1]} h={0.06} c="#F4F1EA" />
        <Box p={[-0.95, 0.45, 0]} s={[0.45, 0.05, 0.45]} c="#E85D4A" />
        <Box p={[-1.15, 0.75, 0]} s={[0.05, 0.6, 0.45]} c="#E85D4A" />
      </group>
      {/* pendant lamp */}
      <Cyl p={[5.3, 2.5, -1.25]} r={[0.01, 0.01]} h={0.6} c="#333" />
      <Cyl p={[5.3, 2.15, -1.25]} r={[0.08, 0.26]} h={0.2} c="#2E5FA8" e="#FFC070" ei={night ? 0.6 : 0.05} />
      <pointLight position={[5.3, 2.0, -1.25]} color="#FFD8A0" intensity={night ? 12 : 2.5} distance={7} decay={1.4} />
    </group>
  );
};

/* --- outside: lawn, fence, trees, neighbour houses --- */
const Outside: React.FC = () => {
  const lawn = useMemo(
    () =>
      tex(512, 512, (g) => {
        g.fillStyle = '#6FA24E';
        g.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 3000; i++) {
          g.fillStyle = `rgba(${40 + r(i) * 60},${100 + r(i + 1) * 60},${30 + r(i + 2) * 30},0.5)`;
          g.fillRect(r(i + 3) * 512, r(i + 4) * 512, 2, 5);
        }
      }, 20, 20),
    [],
  );
  const trees: [number, number, number][] = [
    [-10, -8, 1.3],
    [-12, 2, 1.1],
    [10, -9, 1.4],
    [12, 3, 1.0],
    [-3, -10, 1.2],
    [4, -11, 1.5],
    [-15, -14, 1.6],
    [16, -14, 1.5],
    [-8, 9, 1.0],
    [9, 10, 1.1],
  ];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial map={lawn} roughness={1} />
      </mesh>
      {/* house base / foundation */}
      <Box p={[0.8, -0.04, -2]} s={[13.9, 0.1, 4.4]} c="#D8D0C4" />
      {/* path */}
      <Box p={[0.5, 0.0, 3.5]} s={[1.2, 0.02, 7]} c="#CFC6B8" shadow={false} />
      {/* fence */}
      {Array.from({length: 34}, (_, i) => (
        <Box key={i} p={[-8 + i * 0.5, 0.45, 7.5]} s={[0.1, 0.9, 0.06]} c="#F4F1EA" />
      ))}
      <Box p={[0.25, 0.65, 7.5]} s={[17, 0.08, 0.05]} c="#F4F1EA" />
      {trees.map(([x, z, s], i) => (
        <group key={i} position={[x, 0, z]} scale={s}>
          <Cyl p={[0, 0.8, 0]} r={[0.12, 0.18]} h={1.6} c="#6A4A30" />
          {[0, 1, 2].map((k) => (
            <mesh key={k} position={[Math.cos(k * 2.1) * 0.4, 2.0 + k * 0.35, Math.sin(k * 2.1) * 0.4]} castShadow>
              <icosahedronGeometry args={[0.9 - k * 0.15, 1]} />
              <meshStandardMaterial color={['#3F7A3A', '#4E8F44', '#5FA04E'][k]} flatShading roughness={1} />
            </mesh>
          ))}
        </group>
      ))}
      {/* neighbour houses */}
      {[
        [-20, -16, '#E8C8A8', '#B04A3A'],
        [18, -18, '#C8D8E8', '#3A5A8A'],
        [-24, 4, '#F0E0B8', '#7A4A30'],
      ].map(([x, z, c, roof], i) => (
        <group key={i} position={[x as number, 0, z as number]}>
          <Box p={[0, 1.5, 0]} s={[5, 3, 4]} c={c as string} />
          <mesh position={[0, 3.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[3.9, 1.6, 4]} />
            <meshStandardMaterial color={roof as string} flatShading />
          </mesh>
          <Box p={[0.8, 1.6, 2.01]} s={[1, 0.9, 0.05]} c="#9FC6E8" e="#FFD58A" ei={0} />
        </group>
      ))}
    </group>
  );
};

export type HouseProps = {clock?: number; wardrobe?: number; fridge?: number; glow?: [number, number, number, number] | null};
export const House: React.FC<{t: number; night: boolean; honey?: number; lamp?: boolean} & HouseProps> = ({t, night, honey = 1, lamp = true, clock = 10.1, wardrobe = 0, fridge = 0, glow}) => {
  const bedWall = useMemo(() => paperTex('#A9C6DA', '#97B6CC'), []);
  const tileWall = useMemo(() => tileTex('#E9F3F1', '#E9F3F1', 10, '#B9CCC8'), []);
  const kitWall = useMemo(() => paperTex('#F2DDA8', '#EACB86'), []);
  return (
    <group>
      <Outside />
      <Bedroom night={night} lamp={lamp} clock={clock} wardrobe={wardrobe} />
      <Bathroom night={night} />
      <Kitchen night={night} honey={honey} fridge={fridge} />
      {glow && (
        <>
          <pointLight position={[glow[0], glow[1], glow[2]]} color="#FF2A1A" intensity={glow[3] * (0.75 + 0.25 * Math.sin(t * 7))} distance={9} decay={1.3} />
          {glow[3] > 6 && (
            <mesh position={[glow[0], glow[1] + 40, glow[2]]}>
              <cylinderGeometry args={[0.25, 0.9, 80, 24, 1, true]} />
              <meshBasicMaterial color="#FF3020" transparent opacity={0.28 * Math.min(1, (glow[3] - 6) / 6)} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          )}
        </>
      )}
      {/* outer + partition side walls (doorways between rooms) */}
      <SideWall x={BED_X[0]} mat={{map: bedWall}} />
      <SideWall x={BATH_X[0]} door={[-1.9, -0.9]} mat={{map: tileWall}} />
      <SideWall x={KIT_X[0]} door={[-1.9, -0.9]} mat={{map: kitWall}} />
      <SideWall x={KIT_X[1]} mat={{map: kitWall}} />
    </group>
  );
};
