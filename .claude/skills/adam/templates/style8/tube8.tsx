// tube8 — the Y.O.U AcnePlus tube in 3D, built from the real pack photo's silhouette (left/right alpha edge
// per row, top→bottom), photo mapped on the front, plain green→white on the back.
import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {continueRender, delayRender, staticFile} from 'remotion';
import {rimSSS} from './fx3d';

const PROF: [number, number][] = [[0.096, 0.923], [0.010, 0.987], [0.006, 0.992], [0.006, 0.992], [0.008, 0.990], [0.021, 0.971], [0.029, 0.960], [0.037, 0.949], [0.043, 0.943], [0.049, 0.930], [0.054, 0.922], [0.061, 0.914], [0.065, 0.907], [0.070, 0.900], [0.075, 0.893], [0.078, 0.887], [0.083, 0.880], [0.086, 0.877], [0.089, 0.871], [0.094, 0.866], [0.097, 0.861], [0.100, 0.856], [0.104, 0.852], [0.107, 0.848], [0.110, 0.844], [0.113, 0.841], [0.116, 0.836], [0.120, 0.833], [0.121, 0.828], [0.123, 0.825], [0.126, 0.821], [0.128, 0.818], [0.129, 0.815], [0.132, 0.810], [0.134, 0.807], [0.136, 0.804], [0.139, 0.801], [0.142, 0.797], [0.144, 0.794], [0.145, 0.791], [0.148, 0.788], [0.150, 0.785], [0.153, 0.781], [0.155, 0.778], [0.158, 0.777], [0.159, 0.774], [0.163, 0.770], [0.188, 0.746], [0.278, 0.651], [0.281, 0.646], [0.284, 0.643], [0.287, 0.638], [0.289, 0.635], [0.292, 0.630], [0.297, 0.627], [0.300, 0.624], [0.303, 0.619], [0.306, 0.616], [0.309, 0.612], [0.349, 0.576]];
const V0 = 0.0015;
const V1 = 0.9980;
const AR = 627 / 2036;
// texture is loaded OUTSIDE the canvas (useYouTex in the video component) and read synchronously here,
// because a texture that finishes loading inside the R3F canvas never triggers a re-render in Remotion.
let YOU_TEX: THREE.Texture | null = null;
export const useYouTex = () => {
  const [ok, setOk] = useState(!!YOU_TEX);
  const [h] = useState(() => (YOU_TEX ? null : delayRender('you tube tex')));
  useEffect(() => {
    if (YOU_TEX) return;
    new THREE.TextureLoader().load(staticFile('hawa8/tube.png'), (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      YOU_TEX = t;
      setOk(true);
      if (h !== null) continueRender(h);
    });
  }, [h]);
  return ok;
};
export const YouTube3D: React.FC<{h?: number}> = ({h = 1.2}) => {
  const tx = YOU_TEX;
  const W = h * AR;
  const geos = useMemo(() => {
    const NV = PROF.length - 1;
    const NU = 48;
    const mk = (front: boolean) => {
      const pos: number[] = [];
      const uv: number[] = [];
      const idx: number[] = [];
      for (let j = 0; j <= NV; j++) {
        const v = j / NV;
        const [l, r] = PROF[j];
        const half = ((r - l) / 2) * W;
        const cx = ((l + r) / 2 - 0.5) * W;
        const thick = half * (0.04 + 0.62 * Math.pow(Math.min(1, v / 0.78), 1.3)) * (v > 0.8 ? 1.25 : 1);
        for (let i = 0; i <= NU; i++) {
          const a = (i / NU) * Math.PI;
          const x = cx + half * Math.cos(a) * (front ? 1 : -1);
          const z = thick * Math.sin(a) * (front ? 1 : -1);
          pos.push(x, h * (1 - v), z);
          uv.push(x / W + 0.5, 1 - (V0 + v * (V1 - V0)));
        }
      }
      for (let j = 0; j < NV; j++)
        for (let i = 0; i < NU; i++) {
          const a = j * (NU + 1) + i;
          const b = a + NU + 1;
          if (front) idx.push(a, b, a + 1, a + 1, b, b + 1);
          else idx.push(a, a + 1, b, a + 1, b + 1, b);
        }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    };
    return {front: mk(true), back: mk(false)};
  }, [W, h]);
  const backTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 256;
    const g = c.getContext('2d')!;
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#47A62E');
    gr.addColorStop(0.36, '#5DB83A');
    gr.addColorStop(0.37, '#C9CCCC');
    gr.addColorStop(0.39, '#FFFFFF');
    gr.addColorStop(1, '#F2F2F0');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  if (!tx) return null;
  return (
    <group>
      <mesh geometry={geos.front} castShadow>
        <meshPhysicalMaterial map={tx} side={THREE.DoubleSide} roughness={0.22} clearcoat={1} clearcoatRoughness={0.12} sheen={0.4} sheenColor="#FFFFFF" sheenRoughness={0.5} onBeforeCompile={rimSSS('#FFFFFF', 0.3, '#FFE8C8', 0.35)} customProgramCacheKey={() => 'youF2'} />
      </mesh>
      <mesh geometry={geos.back} castShadow>
        <meshPhysicalMaterial map={backTex} side={THREE.DoubleSide} roughness={0.25} clearcoat={1} clearcoatRoughness={0.12} sheen={0.4} sheenColor="#FFFFFF" sheenRoughness={0.5} onBeforeCompile={rimSSS('#FFFFFF', 0.3, '#FFE8C8', 0.35)} customProgramCacheKey={() => 'youB2'} />
      </mesh>
    </group>
  );
};
