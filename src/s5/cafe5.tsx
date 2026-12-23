// cafe5 — a warm daytime café set for Style 5, built far from the house at CAFE.
// Open front (camera side, +z), brick back wall with big bright windows + light shafts,
// counter with espresso machine, pendant lamps, round tables, plants, string lights (bokeh).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Box, Cyl, Shaft, tex, r, woodTex, tileTex} from './house5';

export const CAFE = new THREE.Vector3(-300, 0, 0);
// table spots, relative to CAFE
export const CAFE_SPOT = {
  dateTable: new THREE.Vector3(-0.9, 0, -1.7),
  sideTable: new THREE.Vector3(1.7, 0, -2.1),
  counter: new THREE.Vector3(-3.0, 0, -2.6),
};

const brickTex = () =>
  tex(
    512,
    512,
    (g) => {
      g.fillStyle = '#E9DCCB';
      g.fillRect(0, 0, 512, 512);
      const bw = 64,
        bh = 28;
      for (let row = 0; row * bh < 512; row++)
        for (let col = -1; col * bw < 512; col++) {
          const x = col * bw + (row % 2 ? bw / 2 : 0);
          const k = row * 17 + col;
          const c = 168 + r(k) * 30;
          g.fillStyle = `rgb(${c + 30},${c - 40},${c - 70})`;
          g.fillRect(x + 3, row * bh + 3, bw - 6, bh - 6);
          g.fillStyle = 'rgba(0,0,0,0.06)';
          g.fillRect(x + 3, row * bh + bh - 8, bw - 6, 5);
        }
    },
    4,
    2,
  );

const Chair: React.FC<{p: [number, number, number]; rot: number; c?: string}> = ({p, rot, c = '#3A3A3A'}) => (
  <group position={p} rotation={[0, rot, 0]}>
    <Box p={[0, 0.46, 0]} s={[0.42, 0.04, 0.42]} c="#B98A5C" />
    <Box p={[0, 0.78, -0.2]} s={[0.42, 0.5, 0.04]} c="#B98A5C" />
    {[
      [-0.18, -0.18],
      [0.18, -0.18],
      [-0.18, 0.18],
      [0.18, 0.18],
    ].map(([x, z], i) => (
      <Box key={i} p={[x, 0.22, z]} s={[0.03, 0.44, 0.03]} c={c} />
    ))}
  </group>
);
const Table: React.FC<{p: THREE.Vector3; cups?: number}> = ({p, cups = 2}) => (
  <group position={[p.x, 0, p.z]}>
    <Cyl p={[0, 0.74, 0]} r={[0.42, 0.42]} h={0.04} c="#E8E0D2" rough={0.4} />
    <Cyl p={[0, 0.37, 0]} r={[0.04, 0.04]} h={0.72} c="#2A2A2A" metal={0.6} />
    <Cyl p={[0, 0.02, 0]} r={[0.22, 0.24]} h={0.04} c="#2A2A2A" />
    {Array.from({length: cups}, (_, i) => (
      <group key={i} position={[i ? 0.16 : -0.16, 0.8, i ? 0.05 : -0.04]}>
        <Cyl p={[0, 0, 0]} r={[0.05, 0.04]} h={0.09} c="#FFFFFF" />
        <Cyl p={[0, 0.042, 0]} r={[0.042, 0.042]} h={0.005} c="#6B3E1E" />
        <Cyl p={[0, -0.045, 0]} r={[0.08, 0.08]} h={0.01} c="#FFFFFF" />
      </group>
    ))}
  </group>
);

export const Cafe: React.FC<{t: number}> = ({t}) => {
  const brick = useMemo(brickTex, []);
  const floor = useMemo(() => tileTex('#E9E1D2', '#2E2E33', 10, '#BDB3A2', true), []);
  const wood = useMemo(woodTex, []);
  return (
    <group position={[CAFE.x, 0, CAFE.z]}>
      {/* floor, back + side walls */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]} receiveShadow>
        <planeGeometry args={[10, 8]} />
        <meshStandardMaterial map={floor} roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.6, -4]} receiveShadow>
        <planeGeometry args={[10, 3.2]} />
        <meshStandardMaterial map={brick} roughness={0.95} />
      </mesh>
      {[-5, 5].map((x) => (
        <mesh key={x} position={[x, 1.6, -1]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[8, 3.2]} />
          <meshStandardMaterial map={brick} roughness={0.95} />
        </mesh>
      ))}
      <mesh position={[0, 3.2, -1]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 8]} />
        <meshStandardMaterial color="#3A3532" />
      </mesh>
      {/* big bright windows on the back wall + light shafts */}
      {[-0.4, 2.6].map((x) => (
        <group key={x} position={[x, 1.65, -3.97]}>
          <Box p={[0, 0, 0]} s={[1.9, 1.9, 0.06]} c="#2A2A2A" shadow={false} />
          <mesh position={[0, 0, 0.035]}>
            <planeGeometry args={[1.78, 1.78]} />
            <meshBasicMaterial color="#FFF4D8" toneMapped={false} />
          </mesh>
          {[-0.45, 0.45].map((d) => (
            <mesh key={d} position={[d, 0.3 + d * 0.3, 0.04]}>
              <circleGeometry args={[0.32, 18]} />
              <meshBasicMaterial color="#CFE3B0" transparent opacity={0.55} toneMapped={false} />
            </mesh>
          ))}
          <Box p={[0, 0, 0.05]} s={[0.04, 1.8, 0.02]} c="#2A2A2A" shadow={false} />
          <Box p={[0, 0, 0.05]} s={[1.8, 0.04, 0.02]} c="#2A2A2A" shadow={false} />
          <Shaft w={1.8} h={1.8} />
        </group>
      ))}
      {/* counter + espresso machine + cake case */}
      <group position={[-3.6, 0, -2.6]}>
        <Box p={[0, 0.5, 0]} s={[1.4, 1.0, 2.4]} c="#3A4E44" />
        <mesh position={[0.71, 0.5, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[2.4, 1.0]} />
          <meshStandardMaterial map={wood} />
        </mesh>
        <Box p={[0, 1.03, 0]} s={[1.5, 0.06, 2.5]} c="#EDE7DD" rough={0.3} />
        <Box p={[-0.2, 1.3, -0.6]} s={[0.55, 0.45, 0.6]} c="#C8CDD2" rough={0.25} />
        <Box p={[0.1, 1.22, -0.6]} s={[0.08, 0.08, 0.4]} c="#2A2A2A" />
        <mesh position={[-0.1, 1.22, 0.5]}>
          <boxGeometry args={[0.6, 0.32, 0.7]} />
          <meshStandardMaterial color="#DDF0F4" transparent opacity={0.35} roughness={0.05} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <Cyl key={i} p={[-0.1, 1.12, 0.3 + i * 0.2]} r={[0.07, 0.07]} h={0.08} c={['#E86A8A', '#7A4A2A', '#F2C94C'][i]} />
        ))}
      </group>
      {/* menu board */}
      <Box p={[-3.6, 2.35, -3.95]} s={[1.5, 0.8, 0.04]} c="#22302A" />
      {[0, 1, 2, 3].map((i) => (
        <Box key={i} p={[-3.8 + (i % 2) * 0.4, 2.55 - i * 0.12, -3.92]} s={[0.5 + r(i) * 0.3, 0.03, 0.01]} c="#F4EFE6" shadow={false} />
      ))}
      {/* tables + chairs */}
      <Table p={CAFE_SPOT.dateTable} />
      <Chair p={[CAFE_SPOT.dateTable.x - 0.62, 0, CAFE_SPOT.dateTable.z]} rot={Math.PI / 2} />
      <Chair p={[CAFE_SPOT.dateTable.x + 0.62, 0, CAFE_SPOT.dateTable.z]} rot={-Math.PI / 2} />
      <Table p={CAFE_SPOT.sideTable} cups={1} />
      <Chair p={[CAFE_SPOT.sideTable.x + 0.62, 0, CAFE_SPOT.sideTable.z]} rot={-Math.PI / 2} />
      <Table p={new THREE.Vector3(3.6, 0, -3.1)} cups={2} />
      <Table p={new THREE.Vector3(-1.4, 0, -3.4)} cups={1} />
      {/* pendant lamps */}
      {[
        [-0.9, -1.7],
        [1.7, -2.1],
        [3.6, -3.1],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Cyl p={[0, 2.75, 0]} r={[0.006, 0.006]} h={0.9} c="#222" />
          <mesh position={[0, 2.22, 0]}>
            <coneGeometry args={[0.22, 0.2, 24, 1, true]} />
            <meshStandardMaterial color="#2A2A2A" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 2.14, 0]}>
            <sphereGeometry args={[0.07, 12, 12]} />
            <meshBasicMaterial color="#FFD9A0" toneMapped={false} />
          </mesh>
          <pointLight position={[0, 2.0, 0]} color="#FFC888" intensity={3.5} distance={5} decay={1.6} />
        </group>
      ))}
      {/* string lights along the back wall: bokeh */}
      {Array.from({length: 22}, (_, i) => {
        const x = -4.6 + i * 0.44;
        const y = 2.95 - Math.abs(Math.sin((i / 21) * Math.PI * 3)) * 0.25;
        return (
          <mesh key={i} position={[x, y, -3.9]}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshBasicMaterial color="#FFD58A" toneMapped={false} />
          </mesh>
        );
      })}
      {/* plants */}
      {[
        [4.4, -3.5],
        [-4.5, -0.6],
        [0.9, -3.6],
      ].map(([x, z], k) => (
        <group key={k} position={[x, 0, z]}>
          <Cyl p={[0, 0.22, 0]} r={[0.22, 0.17]} h={0.44} c="#D9734A" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <mesh key={i} position={[Math.cos(i * 1.1 + k) * 0.16, 0.7 + (i % 3) * 0.16, Math.sin(i * 1.1 + k) * 0.16]} castShadow>
              <icosahedronGeometry args={[0.2, 0]} />
              <meshStandardMaterial color={i % 2 ? '#3F8A4A' : '#56A85A'} flatShading />
            </mesh>
          ))}
        </group>
      ))}
      {/* dust motes in the window light */}
      {Array.from({length: 40}, (_, i) => (
        <mesh key={i} position={[-1.5 + r(i) * 5, 0.6 + ((r(i + 9) * 2.4 + t * 0.05 * (0.5 + r(i + 3))) % 2.4), -3.6 + r(i + 5) * 2.2]}>
          <sphereGeometry args={[0.008, 6, 6]} />
          <meshBasicMaterial color="#FFF1D0" transparent opacity={0.7} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};
