// Haziq v2 — our own clay character for Style 10 (adult proportions ~1.62 m, big expressive eyes,
// round glasses, clean-shaven). White baju Melayu cekak musang + gold buttons, blue kain pelikat,
// white knit kopiah with a green diamond band, yellow selipar. Faces +z.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {clay, clayBump} from './clay';

export type HExpr = 'neutral' | 'confused' | 'smile' | 'hmm' | 'calm' | 'side';
export type HPose = 'stand' | 'standToilet' | 'sit' | 'talk' | 'talk2' | 'chest' | 'down' | 'shrug' | 'washFace' | 'washArm';

const SKIN = '#E2A47C';
const BAJU = '#F2ECDF';
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const tex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, rep: [number, number]) => {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...rep);
  t.anisotropy = 8;
  return t;
};
let KAIN: THREE.Texture | null = null;
const kainTex = () =>
  (KAIN ??= tex(
    256,
    256,
    (c) => {
      c.fillStyle = '#86A6DA';
      c.fillRect(0, 0, 256, 256);
      const band = (p: number, w: number, col: string, a: number) => {
        c.globalAlpha = a;
        c.fillStyle = col;
        c.fillRect(p, 0, w, 256);
        c.fillRect(0, p, 256, w);
      };
      band(0, 90, '#3F68B8', 0.55);
      band(130, 40, '#1F3A7A', 0.55);
      band(110, 6, '#E8EEF6', 0.8);
      band(200, 4, '#E8EEF6', 0.7);
      band(60, 3, '#2B3858', 0.6);
      c.globalAlpha = 1;
      // woven grain
      c.globalAlpha = 0.08;
      c.fillStyle = '#000';
      for (let i = 0; i < 256; i += 2) c.fillRect(i, 0, 1, 256);
      c.globalAlpha = 1;
    },
    [5, 5],
  ));
let KOP: THREE.Texture | null = null;
const kopTex = () =>
  (KOP ??= tex(
    512,
    128,
    (c) => {
      c.fillStyle = '#F6F3EA';
      c.fillRect(0, 0, 512, 128);
      // knit ribs
      c.strokeStyle = 'rgba(150,140,120,0.35)';
      c.lineWidth = 2;
      for (let x = 0; x < 512; x += 8) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x + 4, 64);
        c.lineTo(x, 128);
        c.stroke();
      }
      // green diamond band
      c.fillStyle = '#2F8A5E';
      for (let x = 0; x < 512; x += 32) {
        c.beginPath();
        c.moveTo(x + 16, 62);
        c.lineTo(x + 30, 80);
        c.lineTo(x + 16, 98);
        c.lineTo(x + 2, 80);
        c.closePath();
        c.fill();
      }
      c.fillRect(0, 56, 512, 4);
      c.fillRect(0, 100, 512, 4);
    },
    [3, 1],
  ));

const Limb: React.FC<{a: THREE.Vector3; b: THREE.Vector3; r: number; r2?: number; m: THREE.Material}> = ({a, b, r, r2, m}) => {
  const len = a.distanceTo(b);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return (
    <group position={mid} quaternion={q}>
      <mesh material={m} castShadow receiveShadow>
        <cylinderGeometry args={[r2 ?? r, r, len, 20, 1]} />
      </mesh>
      <mesh position={[0, -len / 2, 0]} material={m} castShadow>
        <sphereGeometry args={[r, 16, 12]} />
      </mesh>
      <mesh position={[0, len / 2, 0]} material={m} castShadow>
        <sphereGeometry args={[r2 ?? r, 16, 12]} />
      </mesh>
    </group>
  );
};
// a mitten hand with thumb; `dir` = forearm direction, `open` spreads it as a flat palm
const Hand: React.FC<{at: THREE.Vector3; dir: THREE.Vector3; m: THREE.Material; side: number; open?: boolean; up?: boolean}> = ({at, dir, m, side, open, up}) => {
  const d = dir.clone().normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), up ? new THREE.Vector3(0, 1, 0) : d);
  return (
    <group position={at} quaternion={q}>
      <mesh position={[0, -0.045, 0]} scale={[open ? 1.05 : 0.9, 1.15, open ? 0.42 : 0.6]} material={m} castShadow>
        <sphereGeometry args={[0.045, 18, 14]} />
      </mesh>
      {[-0.024, -0.008, 0.008, 0.024].map((x, i) => (
        <mesh key={i} position={[x * (open ? 1.2 : 1), -0.095 - (i === 1 || i === 2 ? 0.006 : 0), open ? 0 : 0.012]} rotation={[open ? 0 : 0.5, 0, 0]} material={m} castShadow>
          <capsuleGeometry args={[0.0095, open ? 0.04 : 0.026, 4, 8]} />
        </mesh>
      ))}
      <mesh position={[side * 0.04, -0.04, 0.012]} rotation={[0.3, 0, side * 0.7]} material={m} castShadow>
        <capsuleGeometry args={[0.011, 0.03, 4, 8]} />
      </mesh>
    </group>
  );
};

export const Haziq: React.FC<{
  p?: [number, number, number];
  ry?: number;
  expr?: HExpr;
  pose?: HPose;
  t: number;
  talk?: boolean;
  look?: [number, number];
  eyes?: [number, number];
  s?: number;
}> = ({p = [0, 0, 0], ry = 0, expr = 'neutral', pose = 'stand', t, talk, look = [0, 0], eyes = [0, 0], s = 1}) => {
  const mSkin = clay(SKIN, {rough: 0.62, bump: 0.006});
  const mBaju = clay(BAJU, {rough: 0.85, bump: 0.01});
  const mKain = useMemo(() => new THREE.MeshPhysicalMaterial({map: kainTex(), roughness: 0.9, bumpMap: clayBump(), bumpScale: 0.01, sheen: 0.5, sheenColor: new THREE.Color('#ffffff')}), []);
  const mKop = useMemo(() => new THREE.MeshPhysicalMaterial({map: kopTex(), roughness: 0.9, bumpMap: kopTex(), bumpScale: 0.015}), []);
  const mHair = clay('#2A1C14', {rough: 0.7, bump: 0.02});
  const mDark = clay('#1E1410', {rough: 0.4});
  const mWhite = clay('#FBF8F2', {rough: 0.25, bump: 0.002});
  const mIris = clay('#4A2A16', {rough: 0.2, bump: 0});
  const mGold = useMemo(() => new THREE.MeshStandardMaterial({color: '#D9A93A', roughness: 0.3, metalness: 0.8}), []);
  const mLip = clay('#8E4A3A', {rough: 0.5});
  const mMouth = clay('#1E0608', {rough: 0.6});
  const mSel = clay('#E8B52E', {rough: 0.5});
  const mGlass = clay('#1A1A1A', {rough: 0.3});

  const sit = pose === 'sit';
  const br = Math.sin(t * 2.1) * 0.004;
  const hipY = sit ? 0.5 : 0.9;
  const shY = (sit ? 0.96 : 1.36) + br;
  const neckY = shY + 0.06;
  const headY = shY + 0.2;
  const blink = (t * 1.1 + 0.3) % 3.4 < 0.09;
  const mo = talk ? 0.35 + 0.65 * Math.abs(Math.sin(t * 17)) : 0;

  // arm targets (body local)
  const LS = V(-0.2, shY - 0.03, 0);
  const RS = V(0.2, shY - 0.03, 0);
  let LE = V(-0.25, shY - 0.3, 0.0);
  let LW = V(-0.24, shY - 0.56, 0.05);
  let RE = V(0.25, shY - 0.3, 0.0);
  let RW = V(0.24, shY - 0.56, 0.05);
  let lOpen = false;
  let rOpen = false;
  let rUp = false;
  if (pose === 'standToilet') {
    LE = V(-0.2, shY - 0.3, 0.1);
    LW = V(-0.06, shY - 0.48, 0.2);
    RE = V(0.2, shY - 0.3, 0.1);
    RW = V(0.06, shY - 0.48, 0.2);
  } else if (sit) {
    LE = V(-0.24, shY - 0.28, 0.08);
    LW = V(-0.16, hipY + 0.08, 0.32);
    RE = V(0.24, shY - 0.28, 0.08);
    RW = V(0.16, hipY + 0.08, 0.32);
  } else if (pose === 'talk') {
    const k = Math.sin(t * 3) * 0.015;
    RE = V(0.27, shY - 0.27, 0.1);
    RW = V(0.2, shY - 0.08 + k, 0.24);
    rOpen = true;
    rUp = true;
  } else if (pose === 'talk2') {
    const k = Math.sin(t * 2.4) * 0.02;
    RE = V(0.26, shY - 0.3, 0.12);
    RW = V(0.12, shY - 0.3 + k, 0.3);
    rOpen = true;
    LE = V(-0.26, shY - 0.3, 0.1);
    LW = V(-0.14, shY - 0.36 - k, 0.28);
    lOpen = true;
  } else if (pose === 'shrug') {
    const k = Math.sin(t * 6) * 0.012;
    LE = V(-0.3, shY - 0.26, 0.12);
    LW = V(-0.3, shY - 0.2 + k, 0.3);
    lOpen = true;
    RE = V(0.3, shY - 0.26, 0.12);
    RW = V(0.3, shY - 0.2 + k, 0.3);
    rOpen = true;
  } else if (pose === 'washFace') {
    // both cupped hands rubbing up and down the face, fast
    const k = Math.sin(t * 14) * 0.04;
    LE = V(-0.2, shY - 0.18, 0.16);
    LW = V(-0.05, shY + 0.15 + k, 0.17);
    RE = V(0.2, shY - 0.18, 0.16);
    RW = V(0.05, shY + 0.15 + k, 0.17);
    lOpen = true;
    rOpen = true;
  } else if (pose === 'washArm') {
    // left forearm held across the front, right hand rubbing along it
    const k = Math.sin(t * 9);
    LE = V(-0.22, shY - 0.26, 0.16);
    LW = V(0.05, shY - 0.22, 0.34);
    lOpen = true;
    RE = V(0.25, shY - 0.27, 0.12);
    RW = V(-0.06 + k * 0.08, shY - 0.17, 0.27);
    rOpen = true;
  } else if (pose === 'chest') {
    RE = V(0.24, shY - 0.3, 0.12);
    RW = V(0.06, shY - 0.22, 0.2);
    rOpen = true;
  }
  const brow = {neutral: [0, 0], confused: [0.3, -0.15], smile: [0.05, 0.05], hmm: [-0.15, -0.15], calm: [0, 0], side: [0.1, -0.05]}[expr];
  const lid = blink ? 1 : expr === 'hmm' ? 0.55 : expr === 'calm' || expr === 'smile' ? 0.25 : expr === 'side' ? 0.35 : expr === 'confused' ? 0 : 0.15;

  return (
    <group position={p} rotation={[0, ry, 0]} scale={s}>
      {/* ---- legs: kain + feet + selipar ---- */}
      {sit ? (
        <group>
          <mesh position={[0, hipY - 0.02, -0.02]} material={mKain} castShadow receiveShadow scale={[1, 0.8, 1]}>
            <sphereGeometry args={[0.19, 24, 18]} />
          </mesh>
          {[-0.09, 0.09].map((x) => (
            <group key={x}>
              <Limb a={V(x, hipY, 0.02)} b={V(x * 1.1, hipY + 0.01, 0.4)} r={0.095} m={mKain} />
              <Limb a={V(x * 1.1, hipY, 0.42)} b={V(x * 1.1, 0.09, 0.46)} r={0.085} r2={0.09} m={mKain} />
              <mesh position={[x * 1.1, 0.035, 0.5]} scale={[0.8, 0.55, 1.6]} material={mSkin} castShadow>
                <sphereGeometry args={[0.05, 16, 12]} />
              </mesh>
              <mesh position={[x * 1.1, 0.008, 0.5]} material={mSel} receiveShadow castShadow>
                <boxGeometry args={[0.09, 0.016, 0.24]} />
              </mesh>
            </group>
          ))}
        </group>
      ) : (
        <group>
          <mesh material={mKain} castShadow receiveShadow>
            <latheGeometry args={[[V(0.17, 0.07, 0), V(0.175, 0.2, 0), V(0.172, 0.5, 0), V(0.168, 0.8, 0), V(0.165, 0.92, 0), V(0.0, 0.92, 0)].map((v) => new THREE.Vector2(v.x, v.y)), 40]} />
          </mesh>
          {/* hem fold lines */}
          <mesh position={[0, 0.075, 0]} material={mKain} castShadow>
            <torusGeometry args={[0.17, 0.012, 8, 40]} />
          </mesh>
          {[-0.07, 0.07].map((x) => (
            <group key={x}>
              <mesh position={[x, 0.04, 0.09]} scale={[0.8, 0.55, 1.6]} material={mSkin} castShadow>
                <sphereGeometry args={[0.05, 16, 12]} />
              </mesh>
              <mesh position={[x, 0.008, 0.07]} material={mSel} receiveShadow castShadow>
                <boxGeometry args={[0.09, 0.016, 0.25]} />
              </mesh>
            </group>
          ))}
        </group>
      )}
      {/* ---- baju Melayu ---- */}
      <mesh material={mBaju} castShadow receiveShadow>
        <latheGeometry
          args={[
            (sit
              ? [[0.22, hipY + 0.02], [0.2, hipY + 0.12], [0.185, hipY + 0.3], [0.19, shY - 0.12], [0.17, shY - 0.02], [0.08, shY + 0.03], [0, shY + 0.03]]
              : [[0.215, 0.6], [0.2, 0.72], [0.185, 0.95], [0.192, 1.2], [0.17, shY - 0.02], [0.08, shY + 0.03], [0, shY + 0.03]]
            ).map(([r, y]) => new THREE.Vector2(r, y)),
            44,
          ]}
        />
      </mesh>
      {sit && (
        <mesh position={[0, hipY + 0.06, 0.22]} rotation={[Math.PI / 2, 0, 0]} material={mBaju} castShadow receiveShadow>
          <cylinderGeometry args={[0.19, 0.2, 0.34, 28, 1, false, -Math.PI / 2, Math.PI]} />
        </mesh>
      )}
      {[-1, 1].map((sx) => (
        <mesh key={sx} position={[sx * 0.17, shY - 0.04, 0]} material={mBaju} castShadow>
          <sphereGeometry args={[0.075, 18, 14]} />
        </mesh>
      ))}
      {/* collar + placket buttons */}
      <mesh position={[0, neckY - 0.01, 0]} material={mBaju} castShadow>
        <cylinderGeometry args={[0.066, 0.072, 0.05, 24]} />
      </mesh>
      {[0.0, -0.06, -0.12, -0.18].map((dy, i) => (
        <mesh key={i} position={[0, shY + dy - 0.02, 0.172 + dy * 0.06]} material={mGold}>
          <sphereGeometry args={[0.011, 10, 8]} />
        </mesh>
      ))}
      {/* ---- arms ---- */}
      <Limb a={LS} b={LE} r={0.058} m={mBaju} />
      <Limb a={LE} b={LW} r={0.052} r2={0.056} m={mBaju} />
      <Limb a={RS} b={RE} r={0.058} m={mBaju} />
      <Limb a={RE} b={RW} r={0.052} r2={0.056} m={mBaju} />
      <Hand at={LW} dir={LW.clone().sub(LE)} m={mSkin} side={-1} open={lOpen} />
      <Hand at={RW} dir={RW.clone().sub(RE)} m={mSkin} side={1} open={rOpen} up={rUp} />
      {/* ---- neck + head ---- */}
      <mesh position={[0, neckY + 0.02, 0]} material={mSkin}>
        <cylinderGeometry args={[0.048, 0.055, 0.08, 18]} />
      </mesh>
      <group position={[0, headY, 0.01]} rotation={[look[1], look[0], expr === 'confused' ? 0.08 : 0]}>
        <mesh material={mSkin} castShadow receiveShadow scale={[0.9, 1.05, 0.95]}>
          <sphereGeometry args={[0.13, 48, 36]} />
        </mesh>
        {/* jaw / chin */}
        <mesh position={[0, -0.05, 0.012]} material={mSkin} scale={[0.82, 0.72, 0.85]} castShadow>
          <sphereGeometry args={[0.1, 32, 24]} />
        </mesh>
        {/* hair sides/back */}
        <mesh position={[0, 0.015, -0.022]} scale={[0.95, 0.98, 0.92]} material={mHair} castShadow>
          <sphereGeometry args={[0.132, 32, 24]} />
        </mesh>
        {/* curly fringe peeking under the kopiah, side tufts over the ears */}
        {Array.from({length: 7}, (_, i) => {
          const a = -0.9 + (i / 6) * 1.8;
          return (
            <mesh key={`f${i}`} position={[Math.sin(a) * 0.104, 0.095, Math.cos(a) * 0.09 - 0.015]} rotation={[1.2, a, i % 2 ? 0.4 : -0.4]} scale={[1, 1, 0.7]} material={mHair} castShadow>
              <sphereGeometry args={[0.018, 10, 8]} />
            </mesh>
          );
        })}
        {[-1, 1].map((sx) =>
          [0, 1, 2].map((j) => (
            <mesh key={`s${sx}${j}`} position={[sx * 0.124, 0.06 - j * 0.028, -0.03 - j * 0.012]} rotation={[0.3, 0, sx * (0.4 + j * 0.15)]} material={mHair} castShadow>
              <capsuleGeometry args={[0.014, 0.03, 4, 8]} />
            </mesh>
          )),
        )}
        {/* ears */}
        {[-1, 1].map((sx) => (
          <group key={sx}>
            <mesh position={[sx * 0.122, 0.0, -0.005]} rotation={[0, sx * 0.35, 0]} scale={[0.42, 1, 0.8]} material={mSkin} castShadow>
              <sphereGeometry args={[0.05, 16, 12]} />
            </mesh>
            <mesh position={[sx * 0.135, 0.0, 0.004]} rotation={[0, sx * 0.35, 0]} scale={[0.2, 0.6, 0.45]} material={clay('#C98462', {rough: 0.7})}>
              <sphereGeometry args={[0.05, 12, 10]} />
            </mesh>
          </group>
        ))}
        {/* nose */}
        <mesh position={[0, -0.012, 0.128]} scale={[0.9, 1.15, 1]} material={mSkin} castShadow>
          <sphereGeometry args={[0.026, 16, 12]} />
        </mesh>
        {[-1, 1].map((sx) => (
          <mesh key={sx} position={[sx * 0.018, -0.03, 0.12]} material={mSkin}>
            <sphereGeometry args={[0.014, 10, 8]} />
          </mesh>
        ))}
        {/* eyes */}
        {[-1, 1].map((sx) => (
          <group key={sx} position={[sx * 0.047, 0.028, 0.098]}>
            <mesh material={mWhite} scale={[1, 1.12, 0.8]}>
              <sphereGeometry args={[0.031, 24, 18]} />
            </mesh>
            <group rotation={[-eyes[1], eyes[0], 0]}>
              <mesh position={[0, 0, 0.023]} scale={[1, 1, 0.5]} material={mIris}>
                <sphereGeometry args={[0.0165, 18, 14]} />
              </mesh>
              <mesh position={[0, 0, 0.0305]} scale={[1, 1, 0.4]} material={mDark}>
                <sphereGeometry args={[0.008, 12, 10]} />
              </mesh>
              <mesh position={[0.006, 0.007, 0.034]} material={mWhite}>
                <sphereGeometry args={[0.0042, 8, 6]} />
              </mesh>
            </group>
            {/* upper lid (skin shell that lowers) */}
            <mesh rotation={[-Math.PI / 2 + 0.35 + lid * 1.25, 0, 0]} scale={[1.08, 1.2, 0.9]} material={mSkin}>
              <sphereGeometry args={[0.033, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            </mesh>
            {/* lower lid rim */}
            <mesh position={[0, -0.03, 0.012]} rotation={[0.2, 0, 0]} material={mSkin}>
              <torusGeometry args={[0.024, 0.006, 6, 16, Math.PI]} />
            </mesh>
            {/* brow */}
            <mesh position={[sx * 0.004, 0.047 + brow[sx < 0 ? 0 : 1] * 0.025, 0.024]} rotation={[0, 0, Math.PI / 2 + sx * (0.12 - brow[sx < 0 ? 0 : 1] * 0.6)]} material={mHair}>
              <capsuleGeometry args={[0.0085, 0.042, 4, 8]} />
            </mesh>
          </group>
        ))}
        {/* glasses */}
        {[-1, 1].map((sx) => (
          <mesh key={sx} position={[sx * 0.047, 0.026, 0.138]} material={mGlass}>
            <torusGeometry args={[0.036, 0.0035, 8, 32]} />
          </mesh>
        ))}
        <mesh position={[0, 0.034, 0.142]} rotation={[0, 0, Math.PI / 2]} material={mGlass}>
          <capsuleGeometry args={[0.003, 0.018, 3, 6]} />
        </mesh>
        {[-1, 1].map((sx) => (
          <mesh key={sx} position={[sx * 0.09, 0.03, 0.06]} rotation={[Math.PI / 2, 0, sx * 0.25]} material={mGlass}>
            <capsuleGeometry args={[0.003, 0.15, 3, 6]} />
          </mesh>
        ))}
        {/* mouth */}
        {mo > 0 || expr === 'confused' ? (
          <group position={[0, -0.078, 0.108]}>
            <mesh scale={[1.3, 0.3 + mo * 0.6, 0.35]} material={mMouth}>
              <sphereGeometry args={[0.019, 16, 12]} />
            </mesh>
            <mesh position={[0, 0.0, 0.003]} scale={[1.3, 0.3 + mo * 0.6, 1]} material={mLip}>
              <torusGeometry args={[0.019, 0.004, 6, 20]} />
            </mesh>
          </group>
        ) : expr === 'hmm' || expr === 'side' ? (
          <mesh position={[0.012, -0.07, 0.113]} rotation={[0, 0, Math.PI / 2 + 0.12]} material={mLip}>
            <capsuleGeometry args={[0.006, 0.03, 4, 8]} />
          </mesh>
        ) : (
          <mesh position={[0, -0.064, 0.113]} rotation={[0.25, 0, Math.PI]} material={mLip}>
            <torusGeometry args={[0.03, 0.0065, 6, 18, Math.PI * (expr === 'smile' || expr === 'calm' ? 0.9 : 0.55)]} />
          </mesh>
        )}
        {/* kopiah */}
        <group position={[0, 0.128, -0.016]} rotation={[-0.16, 0, 0]}>
          <mesh material={mKop} castShadow>
            <cylinderGeometry args={[0.118, 0.126, 0.082, 40, 1, true]} />
          </mesh>
          <mesh position={[0, 0.041, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mKop}>
            <circleGeometry args={[0.118, 40]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
