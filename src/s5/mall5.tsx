// mall5 — a hot midday mall car park + the mall toilet (Style 5), built far from the other sets.
// Outdoor (MALL): asphalt with parking lines, a row of parked cars, mall facade with glass entrance,
// canopy, planters + palms. Toilet (TOILET): tiled room, long mirror with an LED strip (strong rim light),
// sink counter, stall doors, hand dryer.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Box, Cyl, tex, r, tileTex} from './house5';
import {Car} from './world5';

export const MALL = new THREE.Vector3(0, 0, -300);
export const TOILET = new THREE.Vector3(60, 0, -300);
export const MALL_SPOT = {
  carDoor: new THREE.Vector3(1.55, 0, -0.2), // beside the hero car's driver door (relative to MALL); mirror at (1.02, 1.16, -0.82)
  entrance: new THREE.Vector3(10, 0, -5.2),
  sinkA: new THREE.Vector3(-0.75, 0, -1.95), // relative to TOILET
  sinkB: new THREE.Vector3(0.95, 0, -1.95),
};

const asphaltTex = () =>
  tex(
    512,
    512,
    (g) => {
      g.fillStyle = '#4A4C50';
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 9000; i++) {
        const c = 60 + r(i) * 60;
        g.fillStyle = `rgba(${c},${c},${c + 4},0.5)`;
        g.fillRect(r(i + 1) * 512, r(i + 2) * 512, 2, 2);
      }
      for (let i = 0; i < 14; i++) {
        g.strokeStyle = 'rgba(20,20,22,0.35)';
        g.lineWidth = 2;
        g.beginPath();
        let x = r(i + 40) * 512,
          y = r(i + 50) * 512;
        g.moveTo(x, y);
        for (let k = 0; k < 6; k++) {
          x += (r(i * 7 + k) - 0.5) * 60;
          y += (r(i * 11 + k) - 0.5) * 60;
          g.lineTo(x, y);
        }
        g.stroke();
      }
    },
    10,
    10,
  );
const facadeTex = () =>
  tex(
    512,
    256,
    (g) => {
      g.fillStyle = '#E9E4DA';
      g.fillRect(0, 0, 512, 256);
      g.fillStyle = '#D9D2C4';
      for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 4, 256);
      g.fillRect(0, 120, 512, 6);
    },
    6,
    1,
  );

const Palm: React.FC<{p: [number, number, number]; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}>
    <Box p={[0, 0.35, 0]} s={[1.0, 0.7, 1.0]} c="#BFB8AA" />
    <Cyl p={[0, 2.2, 0]} r={[0.1, 0.16]} h={3.2} c="#8A6A48" />
    {Array.from({length: 7}, (_, i) => {
      const a = (i / 7) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 0.7, 3.7, Math.sin(a) * 0.7]} rotation={[Math.sin(a) * 0.6, -a, Math.cos(a) * 0.6]} castShadow>
          <boxGeometry args={[1.6, 0.04, 0.38]} />
          <meshStandardMaterial color={i % 2 ? '#3F8A4A' : '#4F9C52'} flatShading />
        </mesh>
      );
    })}
  </group>
);

export const MallOutside: React.FC<{t: number}> = ({t}) => {
  const asphalt = useMemo(asphaltTex, []);
  const facade = useMemo(facadeTex, []);
  return (
    <group position={[MALL.x, 0, MALL.z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4, 0, 0]} receiveShadow>
        <planeGeometry args={[90, 70]} />
        <meshStandardMaterial map={asphalt} roughness={0.95} />
      </mesh>
      {/* parking bay lines */}
      {Array.from({length: 9}, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-10.5 + i * 3, 0.012, 0]}>
          <planeGeometry args={[0.12, 5]} />
          <meshBasicMaterial color="#F2F0E8" />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3, 0.012, 2.6]}>
        <planeGeometry args={[30, 0.12]} />
        <meshBasicMaterial color="#F2D04A" />
      </mesh>
      {/* parked cars: hero (blue) + neighbours */}
      <Car t={t} p={new THREE.Vector3(MALL.x, 0, MALL.z)} rot={Math.PI / 2} color="#3C6FC8" boot={false} rack={false} />
      <Car t={t} p={new THREE.Vector3(MALL.x - 6, 0, MALL.z - 0.2)} rot={Math.PI / 2 + 0.02} color="#E9E9EC" boot={false} rack={false} />
      <Car t={t} p={new THREE.Vector3(MALL.x - 9, 0, MALL.z + 0.1)} rot={Math.PI / 2 - 0.03} color="#B8433A" boot={false} rack={false} />
      <Car t={t} p={new THREE.Vector3(MALL.x - 3, 0, MALL.z - 0.1)} rot={Math.PI / 2} color="#2E2E33" boot={false} rack={false} />
      <Car t={t} p={new THREE.Vector3(MALL.x + 6, 0, MALL.z + 0.15)} rot={Math.PI / 2 + 0.03} color="#D9D2C2" boot={false} rack={false} />
      {/* sidewalk + mall facade + glass entrance + canopy */}
      <Box p={[4, 0.08, -6.6]} s={[40, 0.16, 3.0]} c="#CFC8BB" />
      <mesh position={[4, 4, -8.2]} receiveShadow>
        <planeGeometry args={[40, 8]} />
        <meshStandardMaterial map={facade} roughness={0.9} />
      </mesh>
      <Box p={[4, 8.2, -8.0]} s={[40.4, 0.5, 0.6]} c="#D5CDBE" />
      {/* glass bands */}
      {[-10, -3, 17].map((x) => (
        <mesh key={x} position={[x, 2.2, -8.15]}>
          <planeGeometry args={[5, 3]} />
          <meshStandardMaterial color="#5F7E96" roughness={0.08} metalness={0.6} emissive="#2A3E50" emissiveIntensity={0.3} />
        </mesh>
      ))}
      <group position={[10, 0, -8.1]}>
        <mesh position={[0, 1.45, 0]}>
          <planeGeometry args={[3.6, 2.9]} />
          <meshStandardMaterial color="#86A9C2" roughness={0.05} metalness={0.5} emissive="#B8D4E8" emissiveIntensity={0.25} />
        </mesh>
        <Box p={[0, 1.45, 0.03]} s={[0.06, 2.9, 0.04]} c="#9AA0A6" />
        <Box p={[0, 3.3, 1.0]} s={[5, 0.18, 2.2]} c="#E8E2D6" />
        {[-2.3, 2.3].map((x) => (
          <Cyl key={x} p={[x, 1.65, 1.9]} r={[0.07, 0.07]} h={3.3} c="#C9CDD2" metal={0.6} />
        ))}
        {/* generic sign */}
        <Box p={[0, 5.2, 0.05]} s={[4.2, 1.0, 0.1]} c="#2F5E8C" />
        {[-1.5, -0.6, 0.3, 1.2].map((x, i) => (
          <Box key={i} p={[x, 5.2, 0.12]} s={[0.5, 0.56, 0.04]} c="#FFFFFF" shadow={false} />
        ))}
      </group>
      {[-6, 2, 6.5, 14, 19].map((x, i) => (
        <Palm key={i} p={[x, 0, -6.3]} s={0.95 + r(i) * 0.15} />
      ))}
      {/* heat shimmer dust in the air */}
      {Array.from({length: 30}, (_, i) => (
        <mesh key={i} position={[-4 + r(i) * 18, 0.3 + ((r(i + 4) * 3 + t * 0.12) % 3), -5 + r(i + 8) * 9]}>
          <sphereGeometry args={[0.01, 6, 6]} />
          <meshBasicMaterial color="#FFF4D8" transparent opacity={0.6} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

export const MallToilet: React.FC<{t: number}> = ({t}) => {
  const wall = useMemo(() => tileTex('#EEF1F2', '#EEF1F2', 12, '#C2CACE'), []);
  const floor = useMemo(() => tileTex('#9AA3A8', '#8A9398', 8, '#6E767A', true), []);
  // fake reflection: soft cool gradient, faint tile grid, light streaks
  const mirror = useMemo(
    () =>
      tex(1024, 256, (g) => {
        const gr = g.createLinearGradient(0, 0, 0, 256);
        gr.addColorStop(0, '#DCE8EE');
        gr.addColorStop(1, '#AFC2CC');
        g.fillStyle = gr;
        g.fillRect(0, 0, 1024, 256);
        g.strokeStyle = 'rgba(120,140,150,0.18)';
        g.lineWidth = 2;
        for (let x = 0; x < 1024; x += 64) g.strokeRect(x, -10, 64, 300);
        for (let y = 20; y < 256; y += 64) g.strokeRect(-10, y, 1100, 64);
        for (let i = 0; i < 5; i++) {
          const x = 80 + i * 210;
          const sg = g.createLinearGradient(x, 0, x + 90, 0);
          sg.addColorStop(0, 'rgba(255,255,255,0)');
          sg.addColorStop(0.5, 'rgba(255,255,255,0.45)');
          sg.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = sg;
          g.save();
          g.transform(1, 0, -0.5, 1, 0, 0);
          g.fillRect(x, 0, 90, 256);
          g.restore();
        }
      }),
    [],
  );
  return (
    <group position={[TOILET.x, 0, TOILET.z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.5]} receiveShadow>
        <planeGeometry args={[10, 6]} />
        <meshStandardMaterial map={floor} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.5, -3]} receiveShadow>
        <planeGeometry args={[10, 3]} />
        <meshStandardMaterial map={wall} roughness={0.5} />
      </mesh>
      {[-4.5, 4.5].map((x) => (
        <mesh key={x} position={[x, 1.5, -0.5]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[6, 3]} />
          <meshStandardMaterial map={wall} roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, 3, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 6]} />
        <meshStandardMaterial color="#E6E8EA" />
      </mesh>
      {/* long mirror + LED strip (strong cool rim light from behind) */}
      <mesh position={[0, 1.65, -2.98]}>
        <planeGeometry args={[6.2, 1.25]} />
        <meshBasicMaterial map={mirror} toneMapped={false} />
      </mesh>
      <mesh position={[0, 2.36, -2.96]}>
        <boxGeometry args={[6.2, 0.06, 0.04]} />
        <meshBasicMaterial color="#F4FBFF" toneMapped={false} />
      </mesh>
      {[-2, 0, 2].map((x) => (
        <pointLight key={x} position={[x, 2.3, -2.6]} color="#DDEEFF" intensity={4} distance={4.5} decay={1.5} />
      ))}
      <pointLight position={[0, 2.8, 0.8]} color="#FFF3E0" intensity={2.2} distance={7} decay={1.4} />
      {/* counter + basins + taps */}
      <Box p={[0, 0.82, -2.68]} s={[6.4, 0.08, 0.62]} c="#2E3338" rough={0.25} />
      <Box p={[0, 0.42, -2.75]} s={[6.4, 0.78, 0.5]} c="#C9B79E" />
      {[-2.5, -0.75, 0.95, 2.6].map((x) => (
        <group key={x} position={[x, 0, -2.66]}>
          <Cyl p={[0, 0.88, 0]} r={[0.24, 0.2]} h={0.08} c="#FFFFFF" rough={0.2} />
          <Cyl p={[0, 1.0, -0.22]} r={[0.025, 0.025]} h={0.22} c="#C9CDD2" metal={0.8} />
          <Box p={[0, 1.1, -0.14]} s={[0.04, 0.03, 0.18]} c="#C9CDD2" />
        </group>
      ))}
      {/* stall doors on the left wall + hand dryer on the right */}
      {[-1.6, 0.2].map((z, i) => (
        <group key={i}>
          <Box p={[-4.45, 1.05, z]} s={[0.06, 1.9, 1.4]} c={i ? '#5A7E9A' : '#5A7E9A'} />
          <Box p={[-4.4, 1.05, z + 0.55]} s={[0.04, 0.12, 0.04]} c="#C9CDD2" />
        </group>
      ))}
      <Box p={[4.42, 1.3, -1.2]} s={[0.14, 0.36, 0.3]} c="#D8DCE0" rough={0.3} />
      {/* tissue box + soap */}
      <Box p={[-1.6, 0.93, -2.75]} s={[0.26, 0.12, 0.14]} c="#FFFFFF" />
      <Cyl p={[1.75, 0.98, -2.8]} r={[0.05, 0.05]} h={0.24} c="#7FBFAA" />
    </group>
  );
};
