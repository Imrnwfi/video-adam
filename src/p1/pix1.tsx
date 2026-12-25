// Style 1 (pixel) — low-res canvas renderer + drawing helpers.
// World is 270×480 "pixels"; each is shown 4×4 on the 1080×1920 frame.
import React, {useLayoutEffect, useRef} from 'react';

export const PW = 270;
export const PH = 480;
export type C = CanvasRenderingContext2D;

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ss = (a: number, b: number, t: number) => {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};
export const rr = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const OUT = '#1A1420';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// game palette (Resurrect 64)
const PAL_HEX = '2e222f 3e3546 625565 966c6c ab947a 694f62 7f708a 9babb2 c7dcd0 ffffff 6e2727 b33831 ea4f36 f57d4a ae2334 e83b3b fb6b1d f79617 f9c22b 7a3045 9e4539 cd683d e6904e fbb954 4c3e24 676633 a2a947 d5e04b fbff86 165a4c 239063 1ebc73 91db69 cddf6c 313638 374e4a 547e64 92a984 b2ba90 0b5e65 0b8a8f 0eaf9b 30e1b9 8ff8e2 323353 484a77 4d65b4 4d9be6 8fd3ff 45293f 6b3e75 905ea9 a884f3 eaaded 753c54 a24b6f cf657f ed8099 831c5d c32454 f04f78 f68181 fca790 fdcbb0'.split(' ');
const PAL = PAL_HEX.map((h) => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]);
const CACHE = new Map<number, number>();
const nearest = (r: number, g: number, b: number) => {
  const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
  const hit = CACHE.get(key);
  if (hit !== undefined) return hit;
  let best = 0;
  let bd = 1e9;
  for (let i = 0; i < PAL.length; i++) {
    const dr = r - PAL[i][0];
    const dg = g - PAL[i][1];
    const db = b - PAL[i][2];
    const d = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
    if (d < bd) {
      bd = d;
      best = i;
    }
  }
  CACHE.set(key, best);
  return best;
};
// actual raster size (each raster pixel = 6×6 on screen); drawing code uses 270×480 world units
export const RW = 180;
export const RH = 320;

// Renders `draw` into a small canvas, maps to a 64-colour game palette with ordered dither, upscales with hard pixels.
export const Pix: React.FC<{draw: (c: C) => void; dither?: number; style?: React.CSSProperties}> = ({draw, dither = 34, style}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const c = cv.getContext('2d', {willReadFrequently: true})!;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, RW, RH);
    c.imageSmoothingEnabled = false;
    c.lineJoin = 'miter';
    c.lineCap = 'square';
    c.scale(RW / PW, RH / PH);
    draw(c);
    const img = c.getImageData(0, 0, RW, RH);
    const d = img.data;
    for (let y = 0; y < RH; y++) {
      for (let x = 0; x < RW; x++) {
        const i = (y * RW + x) * 4;
        const o = (BAYER[(x & 3) + (y & 3) * 4] / 16 - 0.47) * dither;
        const r = Math.max(0, Math.min(255, d[i] + o));
        const g = Math.max(0, Math.min(255, d[i + 1] + o));
        const b = Math.max(0, Math.min(255, d[i + 2] + o));
        const p = PAL[nearest(r, g, b)];
        d[i] = p[0];
        d[i + 1] = p[1];
        d[i + 2] = p[2];
        d[i + 3] = d[i + 3] > 110 ? 255 : 0;
      }
    }
    c.putImageData(img, 0, 0);
  });
  return <canvas ref={ref} width={RW} height={RH} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, imageRendering: 'pixelated', ...style}} />;
};

// shaded ellipse: base fill, dark crescent bottom-right, light blob top-left, 1px outline
export const sEll = (c: C, x: number, y: number, rx: number, ry: number, base: string, dark: string, light: string, rot = 0) => {
  c.save();
  c.beginPath();
  c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, Math.PI * 2);
  c.fillStyle = base;
  c.fill();
  c.clip();
  c.beginPath();
  c.ellipse(x - rx * 0.28, y - ry * 0.3, rx * 1.02, ry * 1.0, rot, 0, Math.PI * 2);
  c.rect(x + rx * 3, y - ry * 3, -rx * 6, ry * 6);
  c.fillStyle = dark;
  c.fill('evenodd');
  c.beginPath();
  c.ellipse(x - rx * 0.38, y - ry * 0.42, rx * 0.34, ry * 0.24, -0.5, 0, Math.PI * 2);
  c.fillStyle = light;
  c.fill();
  c.restore();
  c.beginPath();
  c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, Math.PI * 2);
  c.strokeStyle = OUT;
  c.lineWidth = 1.7;
  c.stroke();
};

// camera: centre (cx,cy) in world units, zoom z, roll r (rad)
export const cam = (c: C, cx: number, cy: number, z = 1, r = 0) => {
  c.translate(PW / 2, PH / 2);
  if (r) c.rotate(r);
  c.scale(z, z);
  c.translate(-cx, -cy);
};

export const vgrad = (c: C, y0: number, y1: number, stops: string[], x0 = -400, x1 = 700) => {
  const g = c.createLinearGradient(0, y0, 0, y1);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  c.fillStyle = g;
  c.fillRect(x0, y0, x1 - x0, y1 - y0);
};

type Sty = {fill?: string; stroke?: string | null; lw?: number};
const paint = (c: C, {fill, stroke = OUT, lw = 1.7}: Sty) => {
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = lw;
    c.stroke();
  }
};
export const ell = (c: C, x: number, y: number, rx: number, ry: number, s: Sty, rot = 0) => {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, Math.PI * 2);
  paint(c, s);
};
export const rect = (c: C, x: number, y: number, w: number, h: number, s: Sty, r = 0) => {
  c.beginPath();
  if (r) c.roundRect(x, y, w, h, r);
  else c.rect(x, y, w, h);
  paint(c, s);
};
export const poly = (c: C, pts: number[], s: Sty, close = true) => {
  c.beginPath();
  c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  if (close) c.closePath();
  paint(c, s);
};
export const line = (c: C, pts: number[], col = OUT, lw = 1.6) => poly(c, pts, {stroke: col, lw}, false);
export const blob = (c: C, x: number, y: number, r: number, wob: number, seed: number, t: number, s: Sty, n = 14) => {
  c.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = r * (1 + wob * Math.sin(a * 3 + seed + t * 2) * 0.5 + wob * 0.4 * Math.sin(a * 5 - seed * 2 + t * 3));
    const px = x + Math.cos(a) * k;
    const py = y + Math.sin(a) * k;
    if (i === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.closePath();
  paint(c, s);
};
export const txt = (c: C, s: string, x: number, y: number, size: number, col = '#fff', align: CanvasTextAlign = 'center') => {
  c.font = `700 ${size}px "Pixelify Sans"`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.lineWidth = 2;
  c.strokeStyle = OUT;
  c.strokeText(s, x, y);
  c.fillStyle = col;
  c.fillText(s, x, y);
};

// organic texture: outlined blobby cells with shading, like hand-pixelled tissue
export const cellsTex = (c: C, x0: number, y0: number, w: number, h: number, base: string, dark: string, light: string, n: number, seed: number, rmin = 6, rmax = 12) => {
  for (let i = 0; i < n; i++) {
    const x = x0 + rr(i + seed) * w;
    const y = y0 + rr(i * 3 + seed + 1) * h;
    const r = rmin + rr(i * 7 + seed) * (rmax - rmin);
    c.save();
    c.beginPath();
    for (let k = 0; k <= 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      const q = r * (0.8 + 0.3 * Math.sin(a * 2 + i) + 0.12 * Math.sin(a * 3 + seed));
      const px = x + Math.cos(a) * q * 1.3;
      const py = y + Math.sin(a) * q * 0.8;
      if (k === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.fillStyle = base;
    c.fill();
    c.strokeStyle = dark;
    c.lineWidth = 1.6;
    c.stroke();
    c.clip();
    c.fillStyle = light;
    c.fillRect(x - r, y - r * 0.8, r * 0.9, 1.6);
    c.restore();
  }
};
export const noiseTex = (c: C, x0: number, y0: number, w: number, h: number, cols: string[], n: number, seed: number) => {
  for (let i = 0; i < n; i++) {
    c.fillStyle = cols[i % cols.length];
    const x = x0 + rr(i + seed) * w;
    const y = y0 + rr(i * 5 + seed + 3) * h;
    c.fillRect(x, y, 1.5 + (i % 3 === 0 ? 1.5 : 0), 1.5);
  }
};

// ---------- faces ----------
export type Expr = 'happy' | 'dizzy' | 'panic' | 'shock' | 'disgust' | 'cool' | 'think' | 'sleep' | 'evil' | 'calm';
export const face = (c: C, x: number, y: number, s: number, e: Expr, t: number) => {
  const ex = 6 * s;
  const eye = (dx: number) => {
    const px = x + dx;
    if (e === 'happy' || e === 'calm') {
      if (e === 'calm') {
        c.beginPath();
        c.arc(px, y + 0.5 * s, 2.2 * s, Math.PI * 1.1, Math.PI * 1.9);
        paint(c, {stroke: OUT, lw: 1.3 * s});
      } else {
        ell(c, px, y, 2 * s, 2.6 * s, {fill: OUT, stroke: null});
        ell(c, px + 0.6 * s, y - 0.9 * s, 0.7 * s, 0.7 * s, {fill: '#fff', stroke: null});
      }
    } else if (e === 'dizzy') {
      c.beginPath();
      for (let i = 0; i < 26; i++) {
        const a = i * 0.6 + t * 8 * (dx > 0 ? 1 : -1);
        const r = 0.15 * s * i * 0.55;
        const qx = px + Math.cos(a) * r;
        const qy = y + Math.sin(a) * r;
        if (i === 0) c.moveTo(qx, qy);
        else c.lineTo(qx, qy);
      }
      paint(c, {stroke: OUT, lw: 0.9 * s});
    } else if (e === 'panic' || e === 'shock') {
      ell(c, px, y, 3.3 * s, 3.8 * s, {fill: '#fff', lw: 1 * s});
      ell(c, px + Math.sin(t * 30) * 0.4 * s, y + 0.4 * s, 1.1 * s, 1.1 * s, {fill: OUT, stroke: null});
    } else if (e === 'disgust') {
      const k = dx < 0 ? 1 : -1;
      line(c, [px - 2.4 * s * k, y - 1.8 * s, px + 2.2 * s * k, y, px - 2.4 * s * k, y + 1.8 * s], OUT, 1.2 * s);
    } else if (e === 'cool') {
      // sunglasses drawn after
    } else if (e === 'think') {
      ell(c, px, y, 2 * s, 2.6 * s, {fill: OUT, stroke: null});
      ell(c, px + 0.5 * s, y - 1.3 * s, 0.8 * s, 0.8 * s, {fill: '#fff', stroke: null});
    } else if (e === 'sleep') {
      line(c, [px - 2.2 * s, y, px + 2.2 * s, y], OUT, 1.2 * s);
    } else if (e === 'evil') {
      ell(c, px, y + 0.5 * s, 2.3 * s, 2 * s, {fill: '#FFE14D', lw: 0.9 * s});
      ell(c, px + 0.6 * s, y + 0.7 * s, 0.9 * s, 1.3 * s, {fill: OUT, stroke: null});
      line(c, [px - 3 * s * Math.sign(dx), y - 3.2 * s, px + 2.5 * s * Math.sign(dx), y - 1.4 * s], OUT, 1.4 * s);
    }
  };
  eye(-ex);
  eye(ex);
  // cheeks
  if (e !== 'evil' && e !== 'disgust') {
    ell(c, x - ex - 2 * s, y + 4 * s, 2 * s, 1.1 * s, {fill: 'rgba(255,90,120,0.55)', stroke: null});
    ell(c, x + ex + 2 * s, y + 4 * s, 2 * s, 1.1 * s, {fill: 'rgba(255,90,120,0.55)', stroke: null});
  }
  const my = y + 5 * s;
  if (e === 'happy' || e === 'cool' || e === 'calm') {
    c.beginPath();
    c.arc(x, my - 1.5 * s, 2.6 * s, 0.15 * Math.PI, 0.85 * Math.PI);
    paint(c, {stroke: OUT, lw: 1.2 * s});
  } else if (e === 'panic') {
    ell(c, x, my + 0.8 * s, 2.6 * s, (2.8 + Math.sin(t * 25) * 0.6) * s, {fill: '#7A1B2E', lw: 1 * s});
  } else if (e === 'shock') {
    ell(c, x, my + 0.6 * s, 1.6 * s, 2 * s, {fill: '#7A1B2E', lw: 1 * s});
  } else if (e === 'dizzy' || e === 'disgust') {
    c.beginPath();
    for (let i = 0; i <= 8; i++) {
      const px = x - 3.5 * s + i * 0.875 * s;
      const py = my + Math.sin(i * 1.6 + t * 6) * 0.9 * s;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    paint(c, {stroke: OUT, lw: 1.1 * s});
  } else if (e === 'think' || e === 'sleep') {
    line(c, [x - 1.6 * s, my, x + 1.6 * s, my - 0.4 * s], OUT, 1.1 * s);
  } else if (e === 'evil') {
    c.beginPath();
    c.moveTo(x - 4 * s, my - 1.5 * s);
    c.quadraticCurveTo(x, my + 3 * s, x + 4 * s, my - 2 * s);
    c.closePath();
    paint(c, {fill: '#fff', lw: 1 * s});
  }
  if (e === 'cool') {
    rect(c, x - ex - 3.6 * s, y - 2.6 * s, 7.2 * s, 5 * s, {fill: '#15141C', lw: 0.8 * s}, 1.6 * s);
    rect(c, x + ex - 3.6 * s, y - 2.6 * s, 7.2 * s, 5 * s, {fill: '#15141C', lw: 0.8 * s}, 1.6 * s);
    line(c, [x - ex + 3.6 * s, y - 1.6 * s, x + ex - 3.6 * s, y - 1.6 * s], '#15141C', 1.2 * s);
    line(c, [x - ex - 2 * s, y - 1.6 * s, x - ex - 0.4 * s, y - 1.6 * s], '#9FE8FF', 0.8 * s);
    line(c, [x + ex - 2 * s, y - 1.6 * s, x + ex - 0.4 * s, y - 1.6 * s], '#9FE8FF', 0.8 * s);
  }
  if (e === 'panic') {
    // sweat drop
    const sy = y - 6 * s + ((t * 1.5) % 1) * 6 * s;
    poly(c, [x + ex + 5 * s, sy - 2.5 * s, x + ex + 3.6 * s, sy + 0.6 * s, x + ex + 6.4 * s, sy + 0.6 * s], {fill: '#8FE0FF', lw: 0.8 * s});
  }
};

// ---------- recurring characters ----------
// Kak pH: round pink cell with a bow and a "pH" heart badge.
export type KakPose = {expr: Expr; armL?: number; armR?: number; hop?: number; tilt?: number; tint?: string; glasses?: number};
export const KakPH = (c: C, x: number, y: number, s: number, p: KakPose, t: number) => {
  const body = p.tint ?? '#F7A6C4';
  c.save();
  c.translate(x, y - (p.hop ?? 0));
  c.rotate(p.tilt ?? 0);
  const br = Math.sin(t * 4) * 0.5 * s;
  // feet
  ell(c, -7 * s, 20 * s, 5 * s, 3 * s, {fill: '#C9577F'});
  ell(c, 7 * s, 20 * s, 5 * s, 3 * s, {fill: '#C9577F'});
  // arms (angles: 0 = down, positive = raised outward)
  const arm = (side: number, a: number) => {
    c.save();
    c.translate(side * 17 * s, 3 * s);
    c.rotate(side * (a - 0.2));
    rect(c, -2.6 * s, 0, 5.2 * s, 12 * s, {fill: body}, 2.6 * s);
    ell(c, 0, 12 * s, 3.6 * s, 3.6 * s, {fill: body});
    c.restore();
  };
  arm(-1, p.armL ?? 0.3);
  arm(1, p.armR ?? 0.3);
  // body
  sEll(c, 0, br, 21 * s, 20 * s + br, body, '#CF657F', '#FDCBB0');
  // cell dots
  for (let i = 0; i < 6; i++) ell(c, (rr(i) - 0.5) * 30 * s, (rr(i + 9) - 0.2) * 22 * s, 1.3 * s, 1.3 * s, {fill: 'rgba(200,70,120,0.5)', stroke: null});
  // bow
  poly(c, [0, -19 * s, -9 * s, -25 * s, -9 * s, -14 * s], {fill: '#E8344E'});
  poly(c, [0, -19 * s, 9 * s, -25 * s, 9 * s, -14 * s], {fill: '#E8344E'});
  ell(c, 0, -19 * s, 2.8 * s, 2.8 * s, {fill: '#FF6B81'});
  // badge
  face(c, 0, -3 * s, s * 1.45, p.expr, t);
  if (p.glasses !== undefined && p.expr !== 'cool') {
    const S = s * 1.45;
    c.save();
    c.translate(0, -3 * s);
    c.rotate(p.glasses);
    for (const dx of [-6 * S, 6 * S]) ell(c, dx, 0, 4.3 * S, 4.1 * S, {fill: 'rgba(143,211,255,0.28)', stroke: '#2E222F', lw: 1.8});
    line(c, [-1.8 * S, -0.5 * S, 1.8 * S, -0.5 * S], '#2E222F', 1.6);
    c.restore();
  }
  c.restore();
};

export const Bacteria = (c: C, x: number, y: number, s: number, kind: 'good' | 'bad', t: number, seed: number, expr?: Expr) => {
  const wob = Math.sin(t * 5 + seed) * 0.08;
  if (kind === 'good') {
    const col = seed % 2 ? '#5EC8F2' : '#7BE07A';
    c.save();
    c.translate(x, y);
    c.rotate(Math.sin(t * 2 + seed) * 0.2);
    sEll(c, 0, 0, 12 * s, 7 * s * (1 + wob), col, seed % 2 ? '#4D65B4' : '#239063', seed % 2 ? '#8FF8E2' : '#CDDF6C');
    face(c, 0, -1 * s, 0.8 * s, expr ?? 'happy', t);
    c.restore();
  } else {
    const col = '#8E4BC9';
    // spikes
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + t * 0.6 + seed;
      ell(c, x + Math.cos(a) * 13 * s, y + Math.sin(a) * 13 * s, 3 * s, 3 * s, {fill: '#B57BE8', lw: 1});
    }
    blob(c, x, y, 12 * s, 0.12, seed, t, {fill: col, lw: 1.7});
    sEll(c, x, y, 10.5 * s, 10 * s, col, '#6B3E75', '#A884F3');
    face(c, x, y - 2 * s, 0.85 * s, expr ?? 'evil', t);
  }
};

// green stink wave rising
export const stink = (c: C, x: number, y: number, h: number, t: number, seed: number, col = '#9BE03C') => {
  c.beginPath();
  for (let i = 0; i <= 14; i++) {
    const k = i / 14;
    const px = x + Math.sin(k * 9 + t * 5 + seed) * 4;
    const py = y - k * h;
    if (i === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.strokeStyle = OUT;
  c.lineWidth = 3.6;
  c.stroke();
  c.strokeStyle = col;
  c.lineWidth = 2;
  c.stroke();
};

export const drop = (c: C, x: number, y: number, s: number, col = '#7FD8F0') => {
  c.beginPath();
  c.moveTo(x, y - 4 * s);
  c.quadraticCurveTo(x + 3.2 * s, y + 0.5 * s, x, y + 2.6 * s);
  c.quadraticCurveTo(x - 3.2 * s, y + 0.5 * s, x, y - 4 * s);
  paint(c, {fill: col, lw: 0.9});
  ell(c, x - 0.8 * s, y, 0.7 * s, 1 * s, {fill: '#fff', stroke: null});
};

// skin cross-section. top = y of skin surface. heat 0..1 tints to orange-red.
export const skinLayers = (c: C, top: number, t: number, heat = 0, x0 = -60, x1 = 330) => {
  const mix = (a: string, b: string, k: number) => {
    const pa = parseInt(a.slice(1), 16);
    const pb = parseInt(b.slice(1), 16);
    const ch = (sh: number) => Math.round(((pa >> sh) & 255) * (1 - k) + ((pb >> sh) & 255) * k);
    return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
  };
  // epidermis
  rect(c, x0, top, x1 - x0, 34, {fill: mix('#C24E78', '#D2583C', heat), stroke: null});
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < Math.ceil((x1 - x0) / 11) + 1; i++) {
      const cx = x0 + i * 11 + (row % 2) * 5.5;
      const cy = top + 6 + row * 10 + Math.sin(cx * 0.05) * 1.5;
      sEll(c, cx, cy, 5, 4.4, mix('#E27CA0', '#F09060', heat), mix('#A24B6F', '#B33831', heat), mix('#FCA790', '#FBB954', heat));
      ell(c, cx + 0.5, cy + 0.5, 1.4, 1.3, {fill: mix('#753C54', '#6E2727', heat), stroke: null});
    }
  }
  // dermis
  vgrad(c, top + 34, top + 190, [mix('#D9826A', '#E8874A', heat), mix('#C36452', '#D46A3A', heat)], x0, x1);
  // wavy boundary
  c.beginPath();
  c.moveTo(x0, top + 34);
  for (let x = x0; x <= x1; x += 4) c.lineTo(x, top + 34 + Math.sin(x * 0.07 + 1) * 3);
  c.strokeStyle = '#F2B49A';
  c.lineWidth = 2;
  c.stroke();
  cellsTex(c, x0, top + 44, x1 - x0, 100, mix('#CD683D', '#E6904E', heat), mix('#9E4539', '#B33831', heat), mix('#E6904E', '#FBB954', heat), 26, 11, 6, 11);
  // fibres
  for (let i = 0; i < 22; i++) {
    const fx = x0 + rr(i + 3) * (x1 - x0);
    const fy = top + 50 + rr(i + 7) * 120;
    c.beginPath();
    c.moveTo(fx, fy);
    c.bezierCurveTo(fx + 8, fy - 6, fx + 14, fy + 6, fx + 24, fy);
    c.strokeStyle = 'rgba(120,40,40,0.45)';
    c.lineWidth = 1;
    c.stroke();
  }
  // blood vessel
  const vy = top + 150;
  rect(c, x0, vy, x1 - x0, 24, {fill: '#8E1F2E', stroke: OUT, lw: 1.2});
  rect(c, x0, vy + 3, x1 - x0, 18, {fill: '#5E0E1C', stroke: null});
  for (let i = 0; i < Math.ceil((x1 - x0) / 15); i++) {
    const bx = x0 + ((i * 17 + t * 30) % (x1 - x0));
    sEll(c, bx, vy + 12 + Math.sin(i) * 3, 4.5, 3, '#E83B3B', '#AE2334', '#F68181', Math.sin(i * 2) * 0.5);
  }
  // fat
  rect(c, x0, vy + 24, x1 - x0, 120, {fill: '#E9B85A', stroke: null});
  for (let r = 0; r < 4; r++)
    for (let i = 0; i < Math.ceil((x1 - x0) / 19) + 1; i++) {
      const cx = x0 + i * 19 + (r % 2) * 9.5;
      sEll(c, cx, vy + 36 + r * 17, 9, 8, '#F9C22B', '#E6904E', '#FBFF86');
    }
};
