// tube5 — exploded product tube for the skin macro (Style 5).
// The product cut-out is split into two halves that slide apart and turn; a glowing core inside
// releases spinning ingredient particles (green / blue / orange) that rain down onto the skin.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {SKIN} from './skin5';

const ss = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const rr = (i: number) => {
  const x = Math.sin(i * 51.3 + 7.1) * 43758.5453;
  return x - Math.floor(x);
};
export const TUBE_POS = new THREE.Vector3(0, 4.7, 0.9); // relative to SKIN

export const ExplodedTube: React.FC<{t: number; t0: number; img: HTMLImageElement; aspect: number; h?: number}> = ({t, t0, img, aspect, h = 1.9}) => {
  const halves = useMemo(() => {
    const mk = (left: boolean) => {
      const tx = new THREE.Texture(img);
      tx.colorSpace = THREE.SRGBColorSpace;
      tx.repeat.set(0.5, 1);
      tx.offset.set(left ? 0 : 0.5, 0);
      tx.needsUpdate = true;
      return tx;
    };
    return [mk(true), mk(false)];
  }, [img]);
  const w = h * aspect;
  const open = ss(t0, t0 + 1.1, t);
  const fall = ss(t0 + 0.9, t0 + 2.6, t);
  const gone = ss(t0 + 2.4, t0 + 3.4, t);
  const bob = Math.sin(t * 1.6) * 0.05;
  if (gone >= 1) return null;
  const cols = ['#7CFF8A', '#5BB8FF', '#FFB04A', '#C8FFB0'];
  return (
    <group position={[SKIN.x + TUBE_POS.x, TUBE_POS.y + bob, SKIN.z + TUBE_POS.z]} rotation={[0, 0, 0.18]}>
      {[0, 1].map((k) => {
        const sd = k ? 1 : -1;
        return (
          <group key={k} position={[sd * (w / 4 + open * 0.9), 0, -open * 0.3]} rotation={[0, sd * open * 0.7, sd * open * 0.25]}>
            <mesh>
              <planeGeometry args={[w / 2, h]} />
              <meshBasicMaterial map={halves[k]} color="#BDBDBD" transparent alphaTest={0.05} side={THREE.DoubleSide} opacity={1 - gone} />
            </mesh>
          </group>
        );
      })}
      {/* glowing serum core revealed inside */}
      <mesh visible={open > 0.02} scale={[1, 1 - fall * 0.7, 1]} position={[0, -fall * 0.6, -0.15]}>
        <capsuleGeometry args={[w * 0.18, h * 0.55, 8, 16]} />
        <meshBasicMaterial color="#C8FFB8" transparent depthWrite={false} opacity={open * (1 - fall) * 0.85} toneMapped={false} />
      </mesh>
      <pointLight position={[0, 0, 0.6]} color="#B8FFB0" intensity={10 * open * (1 - gone)} distance={5} decay={1.6} />
      {/* spinning ingredient particles that spiral out and then rain down */}
      {Array.from({length: 46}, (_, i) => {
        const a = rr(i) * Math.PI * 2 + t * (1.5 + rr(i + 4));
        const rad = open * (0.4 + rr(i + 1) * 0.9) * (1 - fall * 0.6);
        const y0 = (rr(i + 2) - 0.5) * h * 0.8;
        const y = y0 * (1 - fall) - fall * (TUBE_POS.y - 0.1) * (0.7 + rr(i + 3) * 0.3);
        const s = 0.035 + rr(i + 6) * 0.05;
        return (
          <mesh key={i} visible={open > 0.01} position={[Math.cos(a) * rad, y, Math.sin(a) * rad * 0.6]}>
            {i % 3 === 0 ? <octahedronGeometry args={[s * 1.4, 0]} /> : <sphereGeometry args={[s, 8, 8]} />}
            <meshBasicMaterial color={cols[i % 4]} transparent depthWrite={false} opacity={open * (1 - gone)} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};
