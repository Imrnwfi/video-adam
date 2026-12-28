// Style 10 props for the wuduk video: pedestal sink + brass tap with running water, macro arm (wet film
// stopping short of the elbow), macro foot (dry heel), and two glasses of water (air mutlak vs changed).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {clay, ceramic, RBox} from './clay';

const waterM = () => new THREE.MeshPhysicalMaterial({color: '#BFE6F2', roughness: 0.02, transmission: 0.6, thickness: 0.02, clearcoat: 1, transparent: true, opacity: 0.55});
const brass = () => new THREE.MeshPhysicalMaterial({color: '#C9A24A', roughness: 0.25, metalness: 0.9, clearcoat: 0.5});

export const SINK_SPOUT: [number, number, number] = [0.0, 0.93, -0.05];
export const Sink: React.FC<{t: number; on?: boolean}> = ({t, on = true}) => {
  const cer = useMemo(() => ceramic('#F4F1EA'), []);
  const br = useMemo(() => brass(), []);
  const wm = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#9FD8EE', roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.75, emissive: '#2A6A80', emissiveIntensity: 0.15}), []);
  const bowl = useMemo(() => {
    const pts = [[0.05, 0.0], [0.2, 0.02], [0.27, 0.1], [0.28, 0.13], [0.25, 0.13], [0.22, 0.07], [0.06, 0.03], [0, 0.03]].map(([r, y]) => new THREE.Vector2(r, y));
    return new THREE.LatheGeometry(pts, 48);
  }, []);
  return (
    <group>
      {/* pedestal */}
      <mesh position={[0, 0.36, -0.2]} material={cer} castShadow receiveShadow>
        <cylinderGeometry args={[0.07, 0.11, 0.72, 32]} />
      </mesh>
      <group position={[0, 0.7, -0.2]} scale={[1, 1, 0.75]}>
        <mesh geometry={bowl} material={cer} castShadow receiveShadow />
      </group>
      {/* tap on the wall */}
      <RBox s={[0.08, 0.08, 0.05]} r={0.02} p={[0, 0.95, -0.58]} m={br} />
      <mesh position={[0, 0.96, -0.33]} rotation={[Math.PI / 2, 0, 0]} material={br} castShadow>
        <cylinderGeometry args={[0.016, 0.016, 0.5, 16]} />
      </mesh>
      <mesh position={[0, 0.94, -0.08]} material={br} castShadow>
        <cylinderGeometry args={[0.02, 0.016, 0.04, 16]} />
      </mesh>
      <mesh position={[0, 1.0, -0.42]} material={br}>
        <cylinderGeometry args={[0.035, 0.035, 0.03, 6]} />
      </mesh>
      {on && (
        <group>
          <mesh position={[0, 0.83, -0.05]} material={wm}>
            <cylinderGeometry args={[0.011, 0.014, 0.2, 14]} />
          </mesh>
          {Array.from({length: 8}, (_, i) => {
            const u = (i / 8 + t * 2.2) % 1;
            return (
              <mesh key={i} position={[Math.sin(i * 3.1) * 0.03 * u, 0.74 + u * 0.03, -0.05 + Math.cos(i * 2.3) * 0.03 * u]} material={wm}>
                <sphereGeometry args={[0.006 * (1 - u * 0.5), 8, 6]} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

/* macro arm: forearm + elbow + upper arm, lying across frame; water film covers up to `wet` (0..1 of forearm),
   leaving a dry patch at the elbow when `wet` < 1 */
export const ArmMacro: React.FC<{t: number; wet: number; rot?: number}> = ({t, wet, rot = 0.08}) => {
  const skin = clay('#E2A47C', {rough: 0.62});
  const sleeve = clay('#F2ECDF', {rough: 0.8});
  const film = useMemo(() => waterM(), []);
  const len = 0.6;
  const wl = len * wet;
  const cx = Math.cos(rot);
  const sy = Math.sin(rot);
  return (
    <group>
    <group rotation={[0, 0, rot]}>
      {/* forearm along +x from the elbow at origin */}
      <mesh position={[len / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={skin} castShadow>
        <capsuleGeometry args={[0.07, len, 8, 24]} />
      </mesh>
      {/* elbow knob */}
      <mesh position={[-0.01, -0.01, 0]} material={skin} scale={[1, 1, 1]} castShadow>
        <sphereGeometry args={[0.085, 24, 18]} />
      </mesh>
      {/* upper arm going up-left, rolled sleeve */}
      <mesh position={[-0.12, 0.2, 0]} rotation={[0, 0, -0.55]} material={skin} castShadow>
        <capsuleGeometry args={[0.08, 0.32, 8, 24]} />
      </mesh>
      <mesh position={[-0.2, 0.36, 0]} rotation={[0, 0, -0.55]} material={sleeve} castShadow>
        <cylinderGeometry args={[0.12, 0.11, 0.12, 24]} />
      </mesh>
      {/* hand */}
      <mesh position={[len + 0.12, 0, 0]} scale={[1.3, 0.55, 1]} material={skin} castShadow>
        <sphereGeometry args={[0.08, 20, 14]} />
      </mesh>
      {/* water film from the hand back towards the elbow */}
      {wl > 0.01 && (
        <mesh position={[len + 0.12 - wl / 2 - 0.06, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={film}>
          <capsuleGeometry args={[0.077, wl, 8, 24]} />
        </mesh>
      )}
    </group>
      {/* drips running off the wet part, falling straight down */}
      {Array.from({length: 9}, (_, i) => {
        const u = (i / 9 + t * 0.9) % 1;
        const x = len + 0.1 - ((i * 0.37) % 1) * Math.max(0.05, wl);
        return (
          <mesh key={i} position={[x * cx + 0.075, x * sy - u * 0.6, 0.01]} scale={[1, 1.4, 1]} material={film}>
            <sphereGeometry args={[0.012, 10, 8]} />
          </mesh>
        );
      })}
    </group>
  );
};

/* macro foot on terrazzo: toes to +x, heel at origin; water film covers from the toes back to `wet` */
export const FootMacro: React.FC<{t: number; wet: number}> = ({t, wet}) => {
  const skin = clay('#E2A47C', {rough: 0.62});
  const film = useMemo(() => waterM(), []);
  const kain = clay('#3F68B8', {rough: 0.85});
  return (
    <group>
      <mesh position={[0.1, 0.045, 0]} scale={[2.2, 0.55, 0.9]} material={skin} castShadow>
        <sphereGeometry args={[0.08, 28, 18]} />
      </mesh>
      <mesh position={[-0.03, 0.06, 0]} scale={[1, 1, 0.95]} material={skin} castShadow>
        <sphereGeometry args={[0.06, 24, 18]} />
      </mesh>
      {/* ankle + shin */}
      <mesh position={[-0.02, 0.18, 0]} material={skin} castShadow>
        <capsuleGeometry args={[0.045, 0.16, 8, 16]} />
      </mesh>
      <mesh position={[-0.02, 0.36, 0]} material={kain} castShadow>
        <cylinderGeometry args={[0.1, 0.12, 0.2, 24]} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[0.27, 0.03, -0.05 + i * 0.026]} material={skin} castShadow>
          <sphereGeometry args={[0.016 - i * 0.0015, 12, 10]} />
        </mesh>
      ))}
      {/* water film from toes (x≈0.29) back to the wet edge */}
      {wet > 0.01 && (
        <mesh position={[0.29 - (0.33 * wet) / 2, 0.05, 0]} scale={[(0.33 * wet) / 0.16 / 2, 0.6, 0.98]} material={film}>
          <sphereGeometry args={[0.088, 28, 18]} />
        </mesh>
      )}
      {Array.from({length: 6}, (_, i) => {
        const u = (i / 6 + t * 0.7) % 1;
        return (
          <mesh key={i} position={[0.29 - ((i * 0.41) % 1) * 0.33 * wet, 0.01, 0.07 + u * 0.03]} scale={[1.6, 0.25, 1.6]} material={film}>
            <sphereGeometry args={[0.012, 10, 8]} />
          </mesh>
        );
      })}
    </group>
  );
};

/* two glasses of water: left stays clear (air mutlak), right is clouded by `change` (0..1) */
export const Glasses: React.FC<{t: number; change: number}> = ({t, change}) => {
  const glass = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#EAF6FA', roughness: 0.05, transparent: true, opacity: 0.28, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false}), []);
  const rim = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#FFFFFF', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.8}), []);
  const clear = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#8FD6EE', roughness: 0.02, transparent: true, opacity: 0.78, clearcoat: 1, emissive: '#1C5A70', emissiveIntensity: 0.25}), []);
  const murk = useMemo(() => new THREE.MeshPhysicalMaterial({roughness: 0.2, transparent: true, clearcoat: 1}), []);
  const c = new THREE.Color('#8FD6EE').lerp(new THREE.Color('#7A5A22'), change);
  murk.color.copy(c);
  murk.opacity = 0.78 + change * 0.17;
  const one = (x: number, m: THREE.Material, swirl: boolean) => (
    <group position={[x, 0, 0]}>
      <mesh position={[0, 0.13, 0]} material={glass}>
        <cylinderGeometry args={[0.085, 0.07, 0.26, 40, 1, true]} />
      </mesh>
      <mesh position={[0, 0.26, 0]} rotation={[Math.PI / 2, 0, 0]} material={rim}>
        <torusGeometry args={[0.085, 0.004, 8, 40]} />
      </mesh>
      <mesh position={[0, 0.006, 0]} material={glass}>
        <cylinderGeometry args={[0.07, 0.07, 0.012, 40]} />
      </mesh>
      <mesh position={[0, 0.105, 0]} material={m}>
        <cylinderGeometry args={[0.08, 0.068, 0.19, 40]} />
      </mesh>
      {swirl &&
        change > 0.02 &&
        Array.from({length: 10}, (_, i) => {
          const a = t * 1.6 + i * 0.63;
          const y = 0.18 - ((i * 0.13 + t * 0.05) % 0.16);
          return (
            <mesh key={i} position={[Math.cos(a) * 0.04, y, Math.sin(a) * 0.04]} material={m}>
              <sphereGeometry args={[0.012 + change * 0.012, 10, 8]} />
            </mesh>
          );
        })}
    </group>
  );
  return (
    <group>
      {one(-0.18, clear, false)}
      {one(0.18, murk, true)}
    </group>
  );
};
