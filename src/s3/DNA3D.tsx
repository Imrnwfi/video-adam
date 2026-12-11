// Rotating 3D DNA double helix (three.js via @remotion/three); rungs light up one by one.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig} from 'remotion';

const N = 26;

const Helix: React.FC<{t: number}> = ({t}) => {
  const items: React.ReactNode[] = [];
  for (let i = 0; i < N; i++) {
    const y = (i - N / 2) * 0.32;
    const a = i * 0.5;
    const x1 = Math.cos(a) * 1.1;
    const z1 = Math.sin(a) * 1.1;
    const lit = (t * 8) % N > i - 1 && (t * 8) % N < i + 2;
    items.push(
      <mesh key={`a${i}`} position={[x1, y, z1]}>
        <sphereGeometry args={[0.2, 24, 24]} />
        <meshStandardMaterial color="#4FA8FF" roughness={0.3} />
      </mesh>,
      <mesh key={`b${i}`} position={[-x1, y, -z1]}>
        <sphereGeometry args={[0.2, 24, 24]} />
        <meshStandardMaterial color="#FF6B9A" roughness={0.3} />
      </mesh>,
      <mesh key={`r${i}`} position={[0, y, 0]} rotation={[0, -a, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.06, 2.2, 12]} />
        <meshStandardMaterial color={lit ? '#FFE45C' : i % 2 ? '#7CE0A0' : '#FFC36B'} emissive={lit ? '#FFB020' : '#000000'} emissiveIntensity={lit ? 0.8 : 0} roughness={0.4} />
      </mesh>,
    );
  }
  return <group rotation={[0.25, t * 0.9, 0.35]}>{items}</group>;
};

export const DNA3D: React.FC<{w?: number; h?: number}> = ({w = 900, h = 1100}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <ThreeCanvas width={w} height={h} camera={{position: [0, 0, 11], fov: 42}} gl={{antialias: true, alpha: true}} style={{background: 'transparent'}}>
      <ambientLight intensity={1.3} />
      <directionalLight position={[3, 4, 6]} intensity={1.6} />
      <Helix t={frame / fps} />
    </ThreeCanvas>
  );
};
