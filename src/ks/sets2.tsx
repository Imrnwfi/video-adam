// Extra sets for Kit Solat #2: giant phone idol, dark cliff, shelf of rolled sejadah labelled by year.
import React from 'react';
import * as THREE from 'three';
import {clay} from '../c10/clay';
import {ctex, once, woodMat} from './sets';

/* ---------- giant glowing phone (metaphor: bowing to the screen) ---------- */
const screenTex = () =>
  once('phoneScreen', () =>
    ctex(512, 1024, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 1024);
      g.addColorStop(0, '#3B6BFF');
      g.addColorStop(0.55, '#8A3BFF');
      g.addColorStop(1, '#FF3B8A');
      c.fillStyle = g;
      c.fillRect(0, 0, 512, 1024);
      // generic app tiles (no real brands)
      const cols = ['#FFD54A', '#4AE3A0', '#FF6B6B', '#5AC8FF', '#FFFFFF', '#FF9F43'];
      for (let r = 0; r < 5; r++)
        for (let k = 0; k < 4; k++) {
          c.fillStyle = cols[(r * 4 + k) % cols.length];
          c.globalAlpha = 0.9;
          const x = 46 + k * 112;
          const y = 300 + r * 130;
          c.beginPath();
          c.roundRect(x, y, 84, 84, 22);
          c.fill();
        }
      c.globalAlpha = 1;
      // notification bubbles
      for (let i = 0; i < 3; i++) {
        c.fillStyle = 'rgba(255,255,255,0.92)';
        c.beginPath();
        c.roundRect(40, 70 + i * 70, 432, 54, 18);
        c.fill();
        c.fillStyle = '#FF3B5C';
        c.beginPath();
        c.arc(72, 97 + i * 70, 14, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#C8CCD8';
        c.fillRect(100, 88 + i * 70, 240 - i * 40, 18);
      }
      c.fillStyle = 'rgba(255,255,255,0.8)';
      c.beginPath();
      c.roundRect(186, 980, 140, 10, 5);
      c.fill();
    }),
  );
export const GiantPhone: React.FC<{t: number; p?: [number, number, number]; h?: number}> = ({t, p = [0, 0, 0], h = 2.2}) => {
  const w = h * 0.48;
  const body = clay('#15161C', {rough: 0.3});
  const scr = once('phoneScrMat', () => new THREE.MeshBasicMaterial({map: screenTex(), toneMapped: false}));
  const pulse = 1 + Math.sin(t * 3.1) * 0.08;
  return (
    <group position={p}>
      <mesh position={[0, h / 2 + 0.05, 0]} material={body} castShadow>
        <boxGeometry args={[w, h, 0.09]} />
      </mesh>
      <mesh position={[0, h / 2 + 0.05, 0.047]} material={scr}>
        <planeGeometry args={[w * 0.92, h * 0.95]} />
      </mesh>
      <pointLight position={[0, h * 0.5, 0.8]} color="#7A6BFF" intensity={3.2 * pulse} distance={6} decay={1.4} />
      <pointLight position={[0, 0.3, 0.6]} color="#FF4FA0" intensity={1.2 * pulse} distance={3} decay={1.6} />
      {/* plinth */}
      <mesh position={[0, 0.025, 0]} material={clay('#0E0F14', {rough: 0.5})} receiveShadow>
        <cylinderGeometry args={[w * 0.75, w * 0.8, 0.05, 40]} />
      </mesh>
    </group>
  );
};

/* ---------- dark cliff edge over an abyss ---------- */
export const Cliff: React.FC<{t: number}> = ({t}) => {
  const rock = clay('#4A4A5A', {rough: 0.95, bump: 0.04});
  const rock2 = clay('#1C1C24', {rough: 0.95, bump: 0.04});
  return (
    <group>
      {/* ground: from the edge (z=-0.25) toward the camera */}
      <mesh position={[0, -1.5, 2.2]} material={rock} receiveShadow castShadow>
        <boxGeometry args={[8, 3, 5]} />
      </mesh>
      {/* jagged lip */}
      {[-1.6, -0.9, -0.35, 0.3, 0.95, 1.7].map((x, i) => (
        <mesh key={i} position={[x, -0.12 - (i % 2) * 0.08, -0.28 + (i % 3) * 0.03]} rotation={[0.4 + i, i * 0.7, 0.2]} material={i % 2 ? rock2 : rock} castShadow>
          <dodecahedronGeometry args={[0.22 + (i % 3) * 0.06, 0]} />
        </mesh>
      ))}
      {/* far cliff faces fading into fog */}
      {[-3.5, 3.2].map((x, i) => (
        <mesh key={x} position={[x, -2, -4 - i]} material={rock2}>
          <boxGeometry args={[2.4, 6, 2]} />
        </mesh>
      ))}
      {/* misty depth layers below the edge so the drop reads */}
      {[-1.4, -2.6, -4.2].map((z, i) => (
        <mesh key={z} position={[0, -1.6 - i * 0.5, z]}>
          <planeGeometry args={[14, 3.2]} />
          <meshBasicMaterial color="#4A5CA8" transparent opacity={0.22 - i * 0.04} depthWrite={false} fog={false} />
        </mesh>
      ))}
      {/* edge rim light strip */}
      <mesh position={[0, 0.005, -0.27]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8, 0.05]} />
        <meshBasicMaterial color="#8FA4FF" transparent opacity={0.5} />
      </mesh>
      {/* abyss: dark gradient plane far below */}
      <mesh position={[0, -6, -3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 30]} />
        <meshBasicMaterial color="#05060C" />
      </mesh>
      {/* falling pebbles off the lip */}
      {[0, 1, 2, 3].map((i) => {
        const u = ((t * 0.7 + i * 0.27) % 1);
        return (
          <mesh key={i} position={[-0.4 + i * 0.25, -0.1 - u * u * 3, -0.35 - u * 0.4]} material={rock2}>
            <dodecahedronGeometry args={[0.03, 0]} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ---------- shelf of rolled sejadah, each tagged with a year ---------- */
const yearTex = (y: number) =>
  once(`yr${y}`, () =>
    ctex(256, 128, (c) => {
      c.fillStyle = '#F4E8C8';
      c.fillRect(0, 0, 256, 128);
      c.strokeStyle = '#7A4A1A';
      c.lineWidth = 8;
      c.strokeRect(6, 6, 244, 116);
      c.fillStyle = '#3A2210';
      c.font = 'bold 78px Montserrat, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(String(y), 128, 68);
    }),
  );
const rollTex = (k: number) =>
  once(`roll${k}`, () =>
    ctex(256, 64, (c) => {
      const base = ['#8E1E24', '#1F5A3A', '#24366E', '#7A2A5A'][k % 4];
      c.fillStyle = base;
      c.fillRect(0, 0, 256, 64);
      c.fillStyle = '#E8C46A';
      for (let x = 0; x < 256; x += 32) c.fillRect(x, 0, 6, 64);
      c.fillStyle = 'rgba(0,0,0,0.25)';
      for (let y = 0; y < 64; y += 8) c.fillRect(0, y, 256, 2);
    }),
  );
export const SejadahRack: React.FC<{t: number; p?: [number, number, number]}> = ({t, p = [0, 0, 0]}) => {
  const wood = woodMat('rack', '#5A3418', '#2A160A', [1, 1], 0.7);
  const years = Array.from({length: 12}, (_, i) => 2015 + i);
  const tiers = 4;
  const per = 3;
  return (
    <group position={p}>
      {/* uprights */}
      {[-0.95, 0.95].map((x) => (
        <mesh key={x} position={[x, 1.25, 0]} material={wood} castShadow>
          <boxGeometry args={[0.06, 2.5, 0.5]} />
        </mesh>
      ))}
      <mesh position={[0, 1.25, -0.24]} material={wood} receiveShadow>
        <boxGeometry args={[1.9, 2.5, 0.03]} />
      </mesh>
      {Array.from({length: tiers}, (_, r) => {
        const y = 0.25 + r * 0.6;
        return (
          <group key={r}>
            <mesh position={[0, y - 0.03, 0]} material={wood} castShadow receiveShadow>
              <boxGeometry args={[1.9, 0.04, 0.5]} />
            </mesh>
            {Array.from({length: per}, (_, k) => {
              const idx = (tiers - 1 - r) * per + k; // oldest at the top
              const yr = years[idx];
              const x = -0.6 + k * 0.6;
              const wob = Math.sin(t * 1.3 + idx) * 0.004;
              const rm = once(`rollM${idx % 4}`, () => new THREE.MeshStandardMaterial({map: rollTex(idx % 4), roughness: 0.9}));
              const lm = once(`yrM${yr}`, () => new THREE.MeshStandardMaterial({map: yearTex(yr), roughness: 0.8}));
              return (
                <group key={k} position={[x, y + 0.13 + wob, 0.02]}>
                  <mesh rotation={[0, 0, Math.PI / 2]} material={rm} castShadow>
                    <cylinderGeometry args={[0.11, 0.11, 0.5, 24]} />
                  </mesh>
                  {/* hanging tag */}
                  <mesh position={[0, -0.02, 0.135]} rotation={[-0.15, 0, (k - 1) * 0.06]} material={lm}>
                    <planeGeometry args={[0.24, 0.12]} />
                  </mesh>
                </group>
              );
            })}
          </group>
        );
      })}
    </group>
  );
};
