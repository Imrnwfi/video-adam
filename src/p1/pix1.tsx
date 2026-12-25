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

// Renders `draw` into a 270×480 canvas, posterizes with ordered dither, upscales with hard pixels.
export const Pix: React.FC<{draw: (c: C) => void; levels?: number; style?: React.CSSProperties}> = ({draw, levels = 9, style}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const c = cv.getContext('2d', {willReadFrequently: true})!;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, PW, PH);
    c.imageSmoothingEnabled = false;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    draw(c);
    const img = c.getImageData(0, 0, PW, PH);
    const d = img.data;
    const step = 255 / (levels - 1);
    for (let y = 0; y < PH; y++) {
      for (let x = 0; x < PW; x++) {
        const i = (y * PW + x) * 4;
        const b = (BAYER[(x & 3) + (y & 3) * 4] / 16 - 0.47) * step;
        d[i] = Math.round((d[i] + b) / step) * step;
        d[i + 1] = Math.round((d[i + 1] + b) / step) * step;
        d[i + 2] = Math.round((d[i + 2] + b) / step) * step;
        d[i + 3] = d[i + 3] > 110 ? 255 : 0;
      }
    }
    c.putImageData(img, 0, 0);
  });
  return <canvas ref={ref} width={PW} height={PH} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, imageRendering: 'pixelated', ...style}} />;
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
const paint = (c: C, {fill, stroke = OUT, lw = 1.3}: Sty) => {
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
export const line = (c: C, pts: number[], col = OUT, lw = 1.3) => poly(c, pts, {stroke: col, lw}, false);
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
export type KakPose = {expr: Expr; armL?: number; armR?: number; hop?: number; tilt?: number; tint?: string};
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
  ell(c, 0, br, 21 * s, 20 * s + br, {fill: body, lw: 1.4});
  ell(c, -7 * s, -8 * s, 7 * s, 5 * s, {fill: 'rgba(255,255,255,0.45)', stroke: null}, -0.5);
  // cell dots
  for (let i = 0; i < 6; i++) ell(c, (rr(i) - 0.5) * 30 * s, (rr(i + 9) - 0.2) * 22 * s, 1.3 * s, 1.3 * s, {fill: 'rgba(200,70,120,0.5)', stroke: null});
  // bow
  poly(c, [0, -19 * s, -9 * s, -25 * s, -9 * s, -14 * s], {fill: '#E8344E'});
  poly(c, [0, -19 * s, 9 * s, -25 * s, 9 * s, -14 * s], {fill: '#E8344E'});
  ell(c, 0, -19 * s, 2.8 * s, 2.8 * s, {fill: '#FF6B81'});
  // badge
  ell(c, 0, 13 * s, 5.2 * s, 4.2 * s, {fill: '#fff', lw: 0.9});
  txt(c, 'pH', 0, 13 * s, 5 * s, '#E8344E');
  face(c, 0, -4 * s, s, p.expr, t);
  c.restore();
};

export const Bacteria = (c: C, x: number, y: number, s: number, kind: 'good' | 'bad', t: number, seed: number, expr?: Expr) => {
  const wob = Math.sin(t * 5 + seed) * 0.08;
  if (kind === 'good') {
    const col = seed % 2 ? '#5EC8F2' : '#7BE07A';
    c.save();
    c.translate(x, y);
    c.rotate(Math.sin(t * 2 + seed) * 0.2);
    rect(c, -12 * s, -7 * s * (1 + wob), 24 * s, 14 * s * (1 + wob), {fill: col, lw: 1.2}, 7 * s);
    ell(c, -5 * s, -3 * s, 5 * s, 2 * s, {fill: 'rgba(255,255,255,0.5)', stroke: null});
    face(c, 0, -1 * s, 0.55 * s, expr ?? 'happy', t);
    c.restore();
  } else {
    const col = '#8E4BC9';
    // spikes
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + t * 0.6 + seed;
      ell(c, x + Math.cos(a) * 13 * s, y + Math.sin(a) * 13 * s, 3 * s, 3 * s, {fill: '#B57BE8', lw: 1});
    }
    blob(c, x, y, 12 * s, 0.12, seed, t, {fill: col, lw: 1.3});
    ell(c, x - 4 * s, y - 5 * s, 4 * s, 2.4 * s, {fill: 'rgba(255,255,255,0.35)', stroke: null});
    face(c, x, y - 2 * s, 0.6 * s, expr ?? 'evil', t);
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
    for (let i = 0; i < 40; i++) {
      const cx = x0 + i * 11 + (row % 2) * 5.5;
      const cy = top + 6 + row * 10 + Math.sin(cx * 0.05) * 1.5;
      ell(c, cx, cy, 5, 4.4, {fill: mix('#E27CA0', '#F09060', heat), stroke: mix('#7E2048', '#802818', heat), lw: 0.9});
      ell(c, cx, cy, 1.4, 1.3, {fill: mix('#9C2E5C', '#A23A20', heat), stroke: null});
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
  for (let i = 0; i < 26; i++) {
    const bx = x0 + ((i * 17 + t * 30) % (x1 - x0));
    ell(c, bx, vy + 12 + Math.sin(i) * 3, 4.5, 3, {fill: '#D8303E', lw: 0.8}, Math.sin(i * 2) * 0.5);
  }
  // fat
  rect(c, x0, vy + 24, x1 - x0, 120, {fill: '#E9B85A', stroke: null});
  for (let r = 0; r < 4; r++)
    for (let i = 0; i < 22; i++) {
      const cx = x0 + i * 19 + (r % 2) * 9.5;
      ell(c, cx, vy + 36 + r * 17, 9, 8, {fill: '#F7DA88', stroke: '#B07A28', lw: 1});
    }
};
