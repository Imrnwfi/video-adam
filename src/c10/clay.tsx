// Style 10 clay toolkit: matte plasticine materials (procedural fingerprint bump), canvas textures
// (Malaysian tiles, kain pelikat tartan, palm-leaf gobo), and our own clay character "Haziq".
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const rnd = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, repeat?: [number, number], srgb = true) => {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (repeat) t.repeat.set(...repeat);
  t.anisotropy = 8;
  return t;
};

/* ---------- clay bump: soft lumps + thumb-print swirls ---------- */
let BUMP: THREE.Texture | null = null;
export const clayBump = () => {
  if (BUMP) return BUMP;
  BUMP = canvasTex(
    512,
    512,
    (c) => {
      c.fillStyle = '#808080';
      c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 900; i++) {
        const x = rnd(i) * 512;
        const y = rnd(i + 99) * 512;
        const r = 4 + rnd(i + 7) * 22;
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        const v = rnd(i + 3) > 0.5 ? 255 : 0;
        g.addColorStop(0, `rgba(${v},${v},${v},0.10)`);
        g.addColorStop(1, `rgba(${v},${v},${v},0)`);
        c.fillStyle = g;
        c.fillRect(x - r, y - r, r * 2, r * 2);
      }
      c.lineWidth = 1.2;
      for (let k = 0; k < 18; k++) {
        const x = rnd(k + 500) * 512;
        const y = rnd(k + 600) * 512;
        for (let j = 0; j < 7; j++) {
          c.strokeStyle = `rgba(255,255,255,${0.05 + (j % 2) * 0.04})`;
          c.beginPath();
          c.ellipse(x, y, 6 + j * 4, 4 + j * 3, rnd(k) * 3, 0, Math.PI * 2);
          c.stroke();
        }
      }
    },
    [2, 2],
    false,
  );
  return BUMP;
};
const MATS = new Map<string, THREE.Material>();
export const clay = (color: string, o: {rough?: number; bump?: number; emissive?: string; ei?: number} = {}) => {
  const k = `${color}|${o.rough ?? 0.9}|${o.bump ?? 0.012}|${o.emissive ?? ''}|${o.ei ?? 0}`;
  let m = MATS.get(k);
  if (!m) {
    m = new THREE.MeshPhysicalMaterial({
      color,
      roughness: o.rough ?? 0.9,
      metalness: 0,
      bumpMap: clayBump(),
      bumpScale: o.bump ?? 0.012,
      sheen: 0.35,
      sheenRoughness: 0.8,
      sheenColor: new THREE.Color('#FFE6D0'),
      emissive: o.emissive ? new THREE.Color(o.emissive) : new THREE.Color('#000'),
      emissiveIntensity: o.ei ?? 0,
    });
    MATS.set(k, m);
  }
  return m;
};
export const ceramic = (color = '#F6F4EE') => new THREE.MeshPhysicalMaterial({color, roughness: 0.22, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.15, bumpMap: clayBump(), bumpScale: 0.003});

/* ---------- textures ---------- */
export const tileTex = (a = '#2F7C8C', b = '#F3EEDF', c2 = '#E2A23B', rep: [number, number] = [6, 6]) =>
  canvasTex(
    256,
    256,
    (c) => {
      c.fillStyle = b;
      c.fillRect(0, 0, 256, 256);
      c.fillStyle = a;
      // Malaysian/peranakan style motif: 4-petal flower in a diamond
      c.save();
      c.translate(128, 128);
      for (let i = 0; i < 4; i++) {
        c.rotate(Math.PI / 2);
        c.beginPath();
        c.ellipse(0, -52, 26, 50, 0, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = c2;
      c.beginPath();
      c.arc(0, 0, 22, 0, Math.PI * 2);
      c.fill();
      c.restore();
      c.fillStyle = a;
      [[0, 0], [256, 0], [0, 256], [256, 256]].forEach(([x, y]) => {
        c.beginPath();
        c.arc(x, y, 40, 0, Math.PI * 2);
        c.fill();
      });
      c.strokeStyle = 'rgba(0,0,0,0.25)';
      c.lineWidth = 6;
      c.strokeRect(0, 0, 256, 256);
    },
    rep,
  );
export const plainTile = (base: string, grout: string, rep: [number, number]) =>
  canvasTex(
    128,
    128,
    (c) => {
      c.fillStyle = grout;
      c.fillRect(0, 0, 128, 128);
      c.fillStyle = base;
      c.fillRect(3, 3, 122, 122);
      c.fillStyle = 'rgba(255,255,255,0.25)';
      c.fillRect(8, 8, 50, 6);
    },
    rep,
  );
export const tartanTex = () =>
  canvasTex(
    256,
    256,
    (c) => {
      c.fillStyle = '#2E4A3E';
      c.fillRect(0, 0, 256, 256);
      const band = (pos: number, w: number, col: string, alpha: number) => {
        c.fillStyle = col;
        c.globalAlpha = alpha;
        c.fillRect(pos, 0, w, 256);
        c.fillRect(0, pos, 256, w);
      };
      band(0, 70, '#7A2430', 0.75);
      band(120, 30, '#1C2A44', 0.7);
      band(180, 8, '#E9D7A6', 0.8);
      band(90, 4, '#E9D7A6', 0.7);
      c.globalAlpha = 1;
    },
    [3, 2],
  );
export const knitTex = () =>
  canvasTex(
    128,
    64,
    (c) => {
      c.fillStyle = '#F7F4EC';
      c.fillRect(0, 0, 128, 64);
      c.strokeStyle = 'rgba(160,150,130,0.6)';
      c.lineWidth = 2;
      for (let x = 0; x < 128; x += 8) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x + 4, 32);
        c.lineTo(x, 64);
        c.stroke();
      }
    },
    [6, 1],
  );
// palm-leaf gobo for spotLight.map (white = light passes)
let GOBO: THREE.Texture | null = null;
export const goboTex = () => {
  if (GOBO) return GOBO;
  GOBO = canvasTex(512, 512, (c) => {
    c.fillStyle = '#FFF4DC';
    c.fillRect(0, 0, 512, 512);
    c.fillStyle = '#2A2A2A';
    for (let f = 0; f < 4; f++) {
      const cx = 80 + f * 120;
      const cy = 40 + (f % 2) * 60;
      const ang = 0.6 + f * 0.3;
      for (let i = 0; i < 16; i++) {
        const along = i * 26;
        const x = cx + Math.cos(ang) * along;
        const y = cy + Math.sin(ang) * along;
        c.save();
        c.translate(x, y);
        c.rotate(ang + (i % 2 ? 1.0 : -1.0));
        c.beginPath();
        c.ellipse(0, -45, 10, 50, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    }
  });
  GOBO.wrapS = GOBO.wrapT = THREE.ClampToEdgeWrapping;
  return GOBO;
};

export const RBox: React.FC<{s: [number, number, number]; r?: number; p?: [number, number, number]; rot?: [number, number, number]; m: THREE.Material; shadow?: boolean}> = ({s, r = 0.04, p = [0, 0, 0], rot = [0, 0, 0], m, shadow = true}) => {
  const g = useMemo(() => new RoundedBoxGeometry(s[0], s[1], s[2], 3, Math.min(r, Math.min(...s) / 2 - 0.001)), [s[0], s[1], s[2], r]);
  return <mesh geometry={g} material={m} position={p} rotation={rot} castShadow={shadow} receiveShadow />;
};

/* ---------- Haziq (our own clay character): kopiah, teal baju Melayu, kain pelikat ---------- */
export type HExpr = 'neutral' | 'confused' | 'smile' | 'worried' | 'calm' | 'hmm';
export type HPose = 'stand' | 'standToilet' | 'sit' | 'shrug' | 'chin' | 'gayung' | 'point' | 'book';
const SKIN = '#E2A97E';
const BAJU = '#2C8C86';
const Limb: React.FC<{a: THREE.Vector3; b: THREE.Vector3; r: number; m: THREE.Material}> = ({a, b, r, m}) => {
  const len = a.distanceTo(b);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return (
    <mesh position={mid} quaternion={q} material={m} castShadow receiveShadow>
      <capsuleGeometry args={[r, Math.max(0.001, len), 6, 14]} />
    </mesh>
  );
};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export const Haziq: React.FC<{p?: [number, number, number]; ry?: number; expr?: HExpr; pose?: HPose; t: number; talk?: boolean; look?: number; s?: number}> = ({p = [0, 0, 0], ry = 0, expr = 'neutral', pose = 'stand', t, talk, look = 0, s = 1}) => {
  const tart = useMemo(() => tartanTex(), []);
  const knit = useMemo(() => knitTex(), []);
  const mBaju = clay(BAJU);
  const mSkin = clay(SKIN, {rough: 0.8});
  const mKain = useMemo(() => new THREE.MeshPhysicalMaterial({map: tart, roughness: 0.92, bumpMap: clayBump(), bumpScale: 0.01, sheen: 0.4, sheenColor: new THREE.Color('#ffffff')}), [tart]);
  const mKop = useMemo(() => new THREE.MeshPhysicalMaterial({map: knit, roughness: 0.9, bumpMap: knit, bumpScale: 0.01}), [knit]);
  const mInk = clay('#1D1612', {rough: 0.35});
  const mWhite = clay('#FFFFFF', {rough: 0.3});
  const mGold = new THREE.MeshStandardMaterial({color: '#E0B040', roughness: 0.35, metalness: 0.6});
  const sit = pose === 'sit';
  const breathe = Math.sin(t * 2.2) * 0.006;
  const hipY = sit ? 0.42 : 0.44;
  const chestY = hipY + 0.3 + breathe;
  const headY = chestY + 0.36;
  const sh = 0.2;
  const blink = (t * 1.3 + 0.4) % 3.1 < 0.1;
  const mouthOpen = talk ? 0.5 + 0.5 * Math.sin(t * 24) : 0;
  // arms
  const L0 = V(-sh, chestY + 0.1, 0);
  const R0 = V(sh, chestY + 0.1, 0);
  let LE = V(-0.27, chestY - 0.12, 0.02);
  let LH = V(-0.25, chestY - 0.32, 0.06);
  let RE = V(0.27, chestY - 0.12, 0.02);
  let RH = V(0.25, chestY - 0.32, 0.06);
  if (pose === 'standToilet') {
    LE = V(-0.2, chestY - 0.12, 0.12);
    LH = V(-0.06, chestY - 0.26, 0.24);
    RE = V(0.2, chestY - 0.12, 0.12);
    RH = V(0.06, chestY - 0.26, 0.24);
  } else if (pose === 'shrug') {
    const k = 0.04 * Math.sin(t * 5);
    LE = V(-0.36, chestY - 0.02, 0.06);
    LH = V(-0.42, chestY + 0.12 + k, 0.12);
    RE = V(0.36, chestY - 0.02, 0.06);
    RH = V(0.42, chestY + 0.12 + k, 0.12);
  } else if (pose === 'chin') {
    RE = V(0.22, chestY - 0.06, 0.2);
    RH = V(0.06, headY - 0.16, 0.2);
  } else if (pose === 'gayung') {
    RE = V(0.3, chestY - 0.04, 0.12);
    RH = V(0.3, chestY + 0.1, 0.26);
  } else if (pose === 'point') {
    RE = V(0.32, chestY + 0.02, 0.12);
    RH = V(0.46, chestY + 0.2, 0.22);
  } else if (pose === 'book') {
    LE = V(-0.24, chestY - 0.1, 0.16);
    LH = V(-0.1, chestY - 0.04, 0.3);
    RE = V(0.24, chestY - 0.1, 0.16);
    RH = V(0.1, chestY - 0.04, 0.3);
  } else if (sit) {
    LE = V(-0.25, chestY - 0.14, 0.08);
    LH = V(-0.14, hipY + 0.04, 0.26);
    RE = V(0.25, chestY - 0.14, 0.08);
    RH = V(0.14, hipY + 0.04, 0.26);
  }
  const browTilt = expr === 'confused' ? 0.35 : expr === 'worried' ? -0.3 : expr === 'hmm' ? 0.2 : 0;
  return (
    <group position={p} rotation={[0, ry, 0]} scale={s}>
      {/* kain pelikat */}
      {sit ? (
        <group>
          <mesh position={[0, hipY - 0.02, 0.02]} material={mKain} castShadow receiveShadow>
            <cylinderGeometry args={[0.2, 0.22, 0.14, 28]} />
          </mesh>
          {[-0.09, 0.09].map((x) => (
            <mesh key={x} position={[x, hipY - 0.03, 0.17]} rotation={[Math.PI / 2, 0, 0]} material={mKain} castShadow receiveShadow>
              <cylinderGeometry args={[0.085, 0.09, 0.3, 20]} />
            </mesh>
          ))}
          {[-0.09, 0.09].map((x) => (
            <mesh key={`s${x}`} position={[x, 0.18, 0.31]} material={mKain} castShadow receiveShadow>
              <cylinderGeometry args={[0.075, 0.09, 0.36, 20]} />
            </mesh>
          ))}
          {[-0.09, 0.09].map((x) => (
            <mesh key={`f${x}`} position={[x, 0.025, 0.36]} scale={[1, 0.6, 1.5]} material={mSkin} castShadow>
              <sphereGeometry args={[0.05, 16, 12]} />
            </mesh>
          ))}
        </group>
      ) : (
        <group>
          <mesh position={[0, 0.25, 0]} material={mKain} castShadow receiveShadow>
            <cylinderGeometry args={[0.2, 0.25, 0.46, 32]} />
          </mesh>
          <mesh position={[0, 0.46, 0]} material={mKain} castShadow>
            <torusGeometry args={[0.2, 0.025, 10, 32]} />
          </mesh>
          {[-0.08, 0.08].map((x) => (
            <mesh key={x} position={[x, 0.025, 0.08]} scale={[1, 0.6, 1.6]} material={mSkin} castShadow>
              <sphereGeometry args={[0.05, 16, 12]} />
            </mesh>
          ))}
        </group>
      )}
      {/* baju Melayu body */}
      <mesh position={[0, chestY - 0.04, 0]} material={mBaju} castShadow receiveShadow>
        <capsuleGeometry args={[0.2, 0.22, 8, 24]} />
      </mesh>
      {/* cekak musang collar + gold buttons */}
      <mesh position={[0, chestY + 0.2, 0]} material={mBaju} castShadow>
        <cylinderGeometry args={[0.085, 0.1, 0.06, 20]} />
      </mesh>
      {[0.12, 0.06, 0.0].map((y, i) => (
        <mesh key={i} position={[0, chestY + y, 0.198 - Math.abs(y) * 0.05]} material={mGold}>
          <sphereGeometry args={[0.014, 10, 8]} />
        </mesh>
      ))}
      {/* arms + hands */}
      <Limb a={L0} b={LE} r={0.055} m={mBaju} />
      <Limb a={LE} b={LH} r={0.05} m={mBaju} />
      <Limb a={R0} b={RE} r={0.055} m={mBaju} />
      <Limb a={RE} b={RH} r={0.05} m={mBaju} />
      <mesh position={LH} material={mSkin} castShadow>
        <sphereGeometry args={[0.055, 16, 12]} />
      </mesh>
      <mesh position={RH} material={mSkin} castShadow>
        <sphereGeometry args={[0.055, 16, 12]} />
      </mesh>
      {pose === 'gayung' && (
        <group position={[RH.x, RH.y + 0.02, RH.z + 0.06]} rotation={[0.3, 0, 0]}>
          <mesh material={clay('#3FA7E0', {rough: 0.4})} castShadow>
            <cylinderGeometry args={[0.08, 0.065, 0.09, 20, 1, true]} />
          </mesh>
          <mesh position={[0, -0.045, 0]} rotation={[-Math.PI / 2, 0, 0]} material={clay('#3FA7E0', {rough: 0.4})}>
            <circleGeometry args={[0.065, 20]} />
          </mesh>
          <mesh position={[0, -0.02, -0.12]} rotation={[0.3, 0, 0]} material={clay('#3FA7E0', {rough: 0.4})} castShadow>
            <boxGeometry args={[0.03, 0.02, 0.16]} />
          </mesh>
        </group>
      )}
      {/* neck + head */}
      <mesh position={[0, headY - 0.17, 0]} material={mSkin}>
        <cylinderGeometry args={[0.06, 0.07, 0.08, 16]} />
      </mesh>
      <group position={[0, headY, 0]} rotation={[0, look, expr === 'confused' ? 0.12 : 0]}>
        <mesh material={mSkin} castShadow receiveShadow scale={[1, 0.95, 0.95]}>
          <sphereGeometry args={[0.2, 40, 32]} />
        </mesh>
        {[-1, 1].map((sx) => (
          <mesh key={sx} position={[sx * 0.195, -0.01, 0]} scale={[0.5, 1, 0.8]} material={mSkin}>
            <sphereGeometry args={[0.05, 14, 12]} />
          </mesh>
        ))}
        {/* eyes */}
        {[-1, 1].map((sx) => (
          <group key={sx} position={[sx * 0.07, 0.02, 0.17]}>
            <mesh material={mInk} scale={[1, blink ? 0.12 : expr === 'calm' || expr === 'smile' ? 0.75 : 1, 0.6]}>
              <sphereGeometry args={[0.03, 16, 12]} />
            </mesh>
            {!blink && (
              <mesh position={[0.008, 0.012, 0.016]} material={mWhite}>
                <sphereGeometry args={[0.008, 8, 6]} />
              </mesh>
            )}
            <mesh position={[0, 0.065, 0]} rotation={[0, 0, sx * browTilt * (expr === 'confused' && sx < 0 ? -1 : 1)]} material={mInk}>
              <capsuleGeometry args={[0.009, 0.05, 4, 8]} />
            </mesh>
          </group>
        ))}
        {/* nose */}
        <mesh position={[0, -0.03, 0.195]} material={mSkin}>
          <sphereGeometry args={[0.025, 12, 10]} />
        </mesh>
        {/* cheeks */}
        {[-1, 1].map((sx) => (
          <mesh key={sx} position={[sx * 0.12, -0.06, 0.14]} scale={[1, 0.6, 0.4]} material={clay('#E88A7A', {rough: 0.9})}>
            <sphereGeometry args={[0.035, 12, 10]} />
          </mesh>
        ))}
        {/* mouth */}
        {expr === 'confused' || expr === 'worried' || talk ? (
          <mesh position={[0, -0.1, 0.17]} scale={[1, 0.6 + mouthOpen * 0.9, 0.5]} material={clay('#6B1E24', {rough: 0.5})}>
            <sphereGeometry args={[0.03, 14, 10]} />
          </mesh>
        ) : (
          <mesh position={[0, -0.09, 0.168]} rotation={[0.2, 0, Math.PI]} material={mInk}>
            <torusGeometry args={[0.04, 0.008, 6, 16, Math.PI * (expr === 'smile' ? 0.95 : 0.6)]} />
          </mesh>
        )}
        {/* kopiah */}
        <group position={[0, 0.12, -0.02]} rotation={[-0.15, 0, 0]}>
          <mesh material={mKop} castShadow>
            <cylinderGeometry args={[0.165, 0.175, 0.1, 32]} />
          </mesh>
          <mesh position={[0, 0.05, 0]} material={mKop}>
            <cylinderGeometry args={[0.165, 0.165, 0.004, 32]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
