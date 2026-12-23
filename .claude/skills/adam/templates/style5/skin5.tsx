// Skin macro set (Style 5): a 3D cross-section of skin with one clogged, inflamed pore.
// Serum drop → ingredient molecules (niacinamide hexagons, centella leaves, acnextract orbs) flow into the pore,
// oil shrinks, redness calms, the plug is pushed out, barrier bricks assemble. Driven by absolute time t.
import React, {useMemo} from 'react';
import * as THREE from 'three';

export const SKIN = new THREE.Vector3(300, 0, 300);
export type SkinTimes = {drop: number; nia: number; cen: number; acx: number; flow: number; oil: number; calm: number; six: number; sixEnd: number; unclog: number; oil2: number; calm2: number; barrier: number};

const ss = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const rr = (i: number) => {
  const x = Math.sin(i * 77.7 + 3.3) * 43758.5453;
  return x - Math.floor(x);
};
const textTex = (text: string, bg: string, fg: string) => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = bg;
  g.beginPath();
  g.roundRect(6, 10, 500, 108, 54);
  g.fill();
  g.lineWidth = 10;
  g.strokeStyle = '#141414';
  g.stroke();
  g.fillStyle = fg;
  g.font = '900 56px Montserrat, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 256, 68);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const skinTopTex = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#F2C6AC';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(${170 + rr(i) * 60},${100 + rr(i + 1) * 50},${90 + rr(i + 2) * 40},${0.12 + rr(i + 3) * 0.18})`;
    g.beginPath();
    g.arc(rr(i + 4) * 512, rr(i + 5) * 512, 1 + rr(i + 6) * 3, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = 'rgba(160,90,80,0.18)';
  g.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    g.beginPath();
    const x = rr(i + 9) * 512,
      y = rr(i + 19) * 512;
    g.moveTo(x, y);
    g.lineTo(x + 40 * (rr(i + 29) - 0.5) * 2, y + 40 * (rr(i + 39) - 0.5) * 2);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 1);
  return t;
};
const hexGeo = () => new THREE.TorusGeometry(0.16, 0.045, 6, 6);
const leafGeo = () => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.2);
  s.quadraticCurveTo(0.2, -0.05, 0, 0.22);
  s.quadraticCurveTo(-0.2, -0.05, 0, -0.2);
  return new THREE.ExtrudeGeometry(s, {depth: 0.03, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1});
};

const W2 = 4.2,
  D2 = 2.2,
  FRONT = D2;
// pore sits at the front edge (x=0), so its channel shows on the cross-section face
const Channel: React.FC = () => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.34, 0.001);
    s.lineTo(-0.26, -1.05);
    s.quadraticCurveTo(0, -1.4, 0.26, -1.05);
    s.lineTo(0.34, 0.001);
    s.lineTo(-0.34, 0.001);
    return new THREE.ShapeGeometry(s, 16);
  }, []);
  return (
    <group position={[0, 0, FRONT + 0.004]}>
      <mesh geometry={geo}>
        <meshStandardMaterial color="#6E2A2C" roughness={0.9} />
      </mesh>
      {/* hair shaft */}
      <mesh position={[0.02, -0.55, 0.006]} rotation={[0, 0, 0.05]}>
        <planeGeometry args={[0.035, 1.3]} />
        <meshBasicMaterial color="#2A1A14" />
      </mesh>
      {/* gland */}
      <mesh position={[0.42, -0.85, 0.003]} scale={[1, 0.7, 1]}>
        <circleGeometry args={[0.18, 20]} />
        <meshStandardMaterial color="#E8C870" roughness={0.6} />
      </mesh>
    </group>
  );
};

export const SkinMacro: React.FC<{t: number; T: SkinTimes}> = ({t, T}) => {
  const top = useMemo(skinTopTex, []);
  const hex = useMemo(hexGeo, []);
  const glowTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.35, 'rgba(255,255,255,0.45)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  const leaf = useMemo(leafGeo, []);
  const labels = useMemo(() => ({nia: textTex('4% NIACINAMIDE', '#3C7DD9', '#fff'), cen: textTex('CENTELLA', '#4DA82E', '#fff'), acx: textTex('ACNEXTRACT™', '#E8901E', '#fff')}), []);
  const nums = useMemo(() => Array.from({length: 6}, (_, i) => textTex(`${i + 1}`, '#ffffff', '#141414')), []);

  // states
  const dropY = 3.6 - 3.6 * ss(T.drop, T.drop + 0.55, t);
  const dropOn = t >= T.drop && t < T.drop + 0.62;
  const splash = t > T.drop + 0.55 ? ss(T.drop + 0.55, T.drop + 1.2, t) : 0;
  const flow = ss(T.flow, T.flow + 2.2, t);
  const oil = (1 - 0.45 * ss(T.oil, T.oil + 1.2, t)) * (1 - ss(T.oil2, T.oil2 + 0.8, t));
  const red = 1 - 0.65 * ss(T.calm, T.calm + 1.0, t) - 0.35 * ss(T.calm2, T.calm2 + 0.9, t);
  const plugOut = ss(T.unclog, T.unclog + 1.0, t);
  const brick = (i: number) => ss(T.barrier + i * 0.05, T.barrier + i * 0.05 + 0.35, t);
  const redCol = new THREE.Color('#F2C6AC').lerp(new THREE.Color('#D8433A'), Math.max(0, red));

  const swarm = (kind: 'nia' | 'cen' | 'acx', at: number, n: number, seed: number) => {
    const born = ss(at - 0.4, at + 0.4, t);
    if (born <= 0) return null;
    const col = kind === 'nia' ? ['#5FA8FF', '#3C7DD9', '#8CC4FF'] : kind === 'cen' ? ['#6CCB4A', '#2E8A2E', '#B8F59A'] : ['#FFB24A', '#E8901E', '#FFD38A'];
    const at_ = (i: number, tt: number) => {
      const fl = ss(T.flow, T.flow + 2.2, tt);
      const a = tt * (0.6 + rr(seed + i) * 0.5) + i * ((Math.PI * 2) / n) + seed;
      const rad = (0.7 + rr(seed + i + 7) * 0.7) * (1 - fl * 0.85);
      const hy = (0.9 + rr(seed + i + 3) * 0.9) * (1 - fl) + fl * (-0.2 - rr(i + seed) * 0.8);
      const x = Math.cos(a) * rad * (1 - fl * 0.9);
      const z = FRONT - 0.5 + Math.sin(a) * rad * 0.6 * (1 - fl) + fl * 0.55;
      return {p: [x, hy, z] as [number, number, number], s: born * (1 - 0.3 * fl), rot: [tt * 1.3 + i, tt * 0.9 + i * 2, 0] as [number, number, number]};
    };
    const body = (key: string, q: ReturnType<typeof at_>, op: number) => {
      const m = op < 1 ? {transparent: true, opacity: op, depthWrite: false} : {};
      if (kind === 'nia')
        return (
          <mesh key={key} geometry={hex} position={q.p} rotation={q.rot} scale={q.s}>
            <meshStandardMaterial color={col[0]} emissive={col[1]} emissiveIntensity={1.1} roughness={0.25} {...m} />
          </mesh>
        );
      if (kind === 'cen')
        return (
          <mesh key={key} geometry={leaf} position={q.p} rotation={q.rot} scale={q.s * 1.2}>
            <meshStandardMaterial color={col[0]} emissive={col[1]} emissiveIntensity={1.0} roughness={0.4} {...m} />
          </mesh>
        );
      return (
        <mesh key={key} position={q.p} scale={q.s}>
          <sphereGeometry args={[0.09, 16, 12]} />
          <meshStandardMaterial color={col[0]} emissive={col[1]} emissiveIntensity={1.15} roughness={0.25} {...m} />
        </mesh>
      );
    };
    return Array.from({length: n}, (_, i) => {
      const q = at_(i, t);
      return (
        <group key={i}>
          {/* motion trail: faded copies a few frames behind */}
          {flow < 0.6 && [1, 2, 3].map((j) => body(`g${j}`, at_(i, t - j * 0.035), 0.32 - j * 0.09))}
          {body('m', q, 1)}
          {/* soft glow halo */}
          <sprite position={q.p} scale={[0.75 * q.s, 0.75 * q.s, 1]}>
            <spriteMaterial map={glowTex} color={col[2]} transparent opacity={0.5 * (1 - 0.85 * flow)} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </sprite>
        </group>
      );
    });
  };
  const label = (tex: THREE.Texture, at: number, pos: [number, number, number]) => {
    const k = ss(at, at + 0.3, t) * (1 - ss(T.flow + 0.6, T.flow + 1.2, t));
    if (k <= 0) return null;
    return (
      <sprite position={pos} scale={[1.3 * k, 0.325 * k, 1]}>
        <spriteMaterial map={tex} transparent depthTest={false} toneMapped={false} />
      </sprite>
    );
  };

  return (
    <group position={SKIN}>
      <ambientLight intensity={0.35} color="#FFE0D8" />
      <directionalLight position={[-3, 6, 5]} intensity={2.6} color="#FFF2E6" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-radius={6} />
      <pointLight position={[3, 2.5, -2]} intensity={14} color="#FF7A9A" distance={12} decay={1.5} />
      <pointLight position={[0, 1.4, FRONT + 1.6]} intensity={6 + 10 * ss(T.drop + 0.5, T.drop + 1, t) * (1 - ss(T.barrier + 1.5, T.barrier + 3, t)) * 0.6} color="#B8FFB0" distance={6} decay={1.6} />
      {/* skin slab: epidermis / dermis / fat */}
      <mesh position={[0, -0.2, 0]} receiveShadow castShadow>
        <boxGeometry args={[W2 * 2, 0.4, D2 * 2]} />
        <meshStandardMaterial color="#F2C6AC" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[W2 * 2, D2 * 2]} />
        <meshStandardMaterial map={top} roughness={0.55} />
      </mesh>
      <mesh position={[0, -1.0, 0]}>
        <boxGeometry args={[W2 * 2, 1.2, D2 * 2]} />
        <meshStandardMaterial color="#E7A090" roughness={0.85} />
      </mesh>
      <mesh position={[0, -1.9, 0]}>
        <boxGeometry args={[W2 * 2, 0.6, D2 * 2]} />
        <meshStandardMaterial color="#F2DCA0" roughness={0.9} />
      </mesh>
      {Array.from({length: 14}, (_, i) => (
        <mesh key={i} position={[-3.9 + i * 0.6, -1.9 + (i % 2) * 0.1, FRONT + 0.01]} scale={[1, 0.8, 0.2]}>
          <sphereGeometry args={[0.26, 14, 10]} />
          <meshStandardMaterial color="#F8E6B0" roughness={0.6} />
        </mesh>
      ))}
      {/* blood vessels in dermis */}
      {[-2.6, 2.4].map((x, i) => (
        <mesh key={x} position={[x, -1.2 + i * 0.2, FRONT + 0.006]} rotation={[0, 0, 0.3 * (i ? -1 : 1)]}>
          <planeGeometry args={[1.8, 0.07]} />
          <meshBasicMaterial color={i ? '#3C5AB8' : '#C8333A'} />
        </mesh>
      ))}
      <Channel />
      {/* sebum plug */}
      <mesh position={[0.01, -0.45 + plugOut * 1.1, FRONT + 0.03 + plugOut * 0.2]} scale={[0.26 * (1 - plugOut * 0.7), 0.5 * (1 - plugOut * 0.6), 0.12]}>
        <sphereGeometry args={[1, 18, 14]} />
        <meshStandardMaterial color="#F2D27A" roughness={0.3} emissive="#A88A2A" emissiveIntensity={0.15} transparent opacity={1 - ss(T.unclog + 0.7, T.unclog + 1.2, t)} />
      </mesh>
      {/* inflamed bump around the pore */}
      <mesh position={[0, 0, FRONT - 0.55]} scale={[1, 0.32 * (0.4 + 0.6 * Math.max(0, red)), 1]} castShadow>
        <sphereGeometry args={[0.62, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={redCol} roughness={0.45} emissive="#801818" emissiveIntensity={0.25 * Math.max(0, red)} />
      </mesh>
      <mesh position={[0, 0.003, FRONT - 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.18, 20, 0, Math.PI]} />
        <meshBasicMaterial color="#4A1A1A" />
      </mesh>
      {/* oil droplets */}
      {Array.from({length: 9}, (_, i) => {
        const x = -3.2 + rr(i + 3) * 6.4,
          z = -1.6 + rr(i + 13) * 3.2;
        if (Math.abs(x) < 0.8 && z > 1) return null;
        const s = (0.14 + rr(i + 23) * 0.14) * oil;
        if (s < 0.01) return null;
        return (
          <mesh key={i} position={[x, s * 0.35, z]} scale={[1, 0.55, 1]} castShadow>
            <sphereGeometry args={[s, 16, 12]} />
            <meshStandardMaterial color="#F6DA6A" roughness={0.05} metalness={0.1} transparent opacity={0.85} emissive="#8A7020" emissiveIntensity={0.2} />
          </mesh>
        );
      })}
      {/* serum drop + splash */}
      {dropOn && (
        <mesh position={[0, dropY + 0.2, FRONT - 0.55]} scale={[1, 1.25, 1]}>
          <sphereGeometry args={[0.28, 20, 16]} />
          <meshStandardMaterial color="#C9F2B0" roughness={0.02} transparent opacity={0.8} emissive="#6CCB4A" emissiveIntensity={0.6} />
        </mesh>
      )}
      {splash > 0 && splash < 1 && (
        <mesh position={[0, 0.05, FRONT - 0.55]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.2 + splash * 1.6, 0.3 + splash * 1.7, 40]} />
          <meshBasicMaterial color="#C9F2B0" transparent opacity={(1 - splash) * 0.8} toneMapped={false} />
        </mesh>
      )}
      {/* ingredient swarms + labels */}
      {swarm('nia', T.nia, 9, 1)}
      {swarm('cen', T.cen, 8, 20)}
      {swarm('acx', T.acx, 10, 40)}
      {false && label(labels.nia, T.nia, [0, 0, 0])}
      {/* six actions: numbered glowing orbs */}
      {Array.from({length: 6}, (_, i) => {
        const k = ss(T.six + i * 0.16, T.six + i * 0.16 + 0.3, t);
        const dive = ss(T.sixEnd + i * 0.08, T.sixEnd + i * 0.08 + 0.6, t);
        if (k <= 0 || dive >= 1) return null;
        const a = Math.PI * (0.15 + (i / 5) * 0.7);
        const p: [number, number, number] = [Math.cos(a) * 1.9 * (1 - dive), (0.9 + Math.sin(a) * 1.2) * (1 - dive), FRONT - 0.55];
        return (
          <group key={i} position={p} scale={k * (1 - dive * 0.6)}>
            <mesh>
              <sphereGeometry args={[0.22, 20, 14]} />
              <meshStandardMaterial color="#B8FFB0" emissive="#4DA82E" emissiveIntensity={1.4} toneMapped={false} />
            </mesh>
            <sprite position={[0, 0, 0.3]} scale={[0.5, 0.125, 1]}>
              <spriteMaterial map={nums[i]} transparent depthTest={false} toneMapped={false} />
            </sprite>
          </group>
        );
      })}
      {/* barrier bricks */}
      {Array.from({length: 2}, (_, row) =>
        Array.from({length: 14}, (_, i) => {
          const idx = row * 14 + i;
          const k = brick(idx);
          if (k <= 0) return null;
          return (
            <mesh key={idx} position={[-3.9 + i * 0.6 + (row ? 0.3 : 0), 0.06 + row * 0.11 + (1 - k) * 0.8, FRONT - 0.05]} scale={[k, k, k]} castShadow>
              <boxGeometry args={[0.56, 0.1, 0.18]} />
              <meshStandardMaterial color="#F8E2D0" emissive="#7AD06A" emissiveIntensity={0.5 * (1 - ss(T.barrier + 1.2, T.barrier + 2, t))} roughness={0.5} />
            </mesh>
          );
        }),
      )}
      {/* calm glow */}
      <mesh position={[0, 0.3, FRONT - 0.55]}>
        <sphereGeometry args={[0.9, 20, 14]} />
        <meshBasicMaterial color="#B8FFB0" transparent opacity={0.18 * ss(T.calm2, T.calm2 + 0.6, t) * (1 - ss(T.calm2 + 1.2, T.calm2 + 2.2, t))} depthWrite={false} toneMapped={false} />
      </mesh>
      {/* floating dust in the macro world */}
      {Array.from({length: 30}, (_, i) => (
        <mesh key={`d${i}`} position={[-4 + rr(i + 50) * 8, 0.4 + ((rr(i + 60) * 3 + t * 0.1) % 3), -2 + rr(i + 70) * 4.4]}>
          <sphereGeometry args={[0.015 + rr(i) * 0.02, 6, 4]} />
          <meshBasicMaterial color="#FFE8D8" transparent opacity={0.5} />
        </mesh>
      ))}
    </group>
  );
};
