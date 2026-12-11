// Real 3D product bottle (three.js via @remotion/three): label photo wrapped round a cylinder, white cap
// with green ring, spins in then sways, with a moving light sweep.
import React, {useEffect, useState} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';

const useTex = (file: string) => {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [h] = useState(() => delayRender(`tex ${file}`));
  useEffect(() => {
    new THREE.TextureLoader().load(staticFile(file), (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      setTex(t);
      continueRender(h);
    });
  }, [file, h]);
  return tex;
};

const Bottle: React.FC<{t: number; spinFrom: number; tex: THREE.Texture | null}> = ({t, spinFrom, tex}) => {
  const R = 1;
  const H = 2.96; // label aspect 1185/799 * 2R
  const arc = Math.PI * 0.95;
  const d = t - spinFrom;
  const spin = d < 0 ? -Math.PI * 2 : d < 1.1 ? -Math.PI * 2 * Math.pow(1 - d / 1.1, 3) : 0;
  const rotY = spin + Math.sin(t * 1.3) * 0.38;
  const bob = Math.sin(t * 2) * 0.06;
  return (
    <group rotation={[0.12, rotY, 0]} position={[0, bob, 0]}>
      {/* label (front arc) */}
      {tex && (
        <mesh>
          <cylinderGeometry args={[R, R, H, 96, 1, true, -arc / 2, arc]} />
          <meshStandardMaterial map={tex} roughness={0.35} metalness={0.05} side={THREE.DoubleSide} />
        </mesh>
      )}
      {/* rest of the bottle */}
      <mesh>
        <cylinderGeometry args={[R * 0.998, R * 0.998, H, 96, 1, true, arc / 2, Math.PI * 2 - arc]} />
        <meshStandardMaterial color="#F2F2F5" roughness={0.4} />
      </mesh>
      {/* bottom */}
      <mesh position={[0, -H / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[R, 64]} />
        <meshStandardMaterial color="#E6E6EA" />
      </mesh>
      {/* shoulder */}
      <mesh position={[0, H / 2 + 0.06, 0]}>
        <cylinderGeometry args={[R * 0.94, R, 0.12, 96]} />
        <meshStandardMaterial color="#F4F4F7" roughness={0.4} />
      </mesh>
      {/* green ring */}
      <mesh position={[0, H / 2 + 0.2, 0]}>
        <cylinderGeometry args={[R * 0.95, R * 0.95, 0.16, 96]} />
        <meshStandardMaterial color="#6CC832" roughness={0.3} />
      </mesh>
      {/* cap */}
      <mesh position={[0, H / 2 + 0.68, 0]}>
        <cylinderGeometry args={[R * 0.94, R * 0.94, 0.82, 96]} />
        <meshStandardMaterial color="#F7F7FA" roughness={0.25} />
      </mesh>
      <mesh position={[0, H / 2 + 1.1, 0]}>
        <cylinderGeometry args={[R * 0.9, R * 0.94, 0.04, 96]} />
        <meshStandardMaterial color="#EDEDF1" roughness={0.25} />
      </mesh>
    </group>
  );
};

export const Bottle3D: React.FC<{w?: number; h?: number; spinFrom?: number}> = ({w = 700, h = 900, spinFrom = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const lx = Math.sin(t * 0.9) * 4;
  const tex = useTex('magnesium4/label.jpg');
  if (!tex) return null;
  return (
    <ThreeCanvas width={w} height={h} camera={{position: [0, 0.6, 9.2], fov: 36}} gl={{antialias: true, alpha: true}} style={{background: 'transparent'}}>
      <ambientLight intensity={1.6} />
      <directionalLight position={[lx, 3, 5]} intensity={1.8} />
      <directionalLight position={[-4, 1, -2]} intensity={0.6} />
      <Bottle t={t} spinFrom={spinFrom} tex={tex} />
    </ThreeCanvas>
  );
};
