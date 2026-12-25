// Style 1 (pixel art explainer) — 5 sebab oyster berbau + Hana Femme Care Mousse.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useVideoConfig} from 'remotion';
import {Handle3} from './s3/ui3';
import captions from './captions-oyster1.json';
import {Bacteria, blob, C, cam, cellsTex, clamp, drop, ell, noiseTex, sEll, face, KakPH, line, OUT, Pix, PH, poly, PW, rect, rr, skinLayers, ss, stink, txt, vgrad} from './p1/pix1';
import warp from './p1/warp-oyster1.json';
import {makeWarp, WarpCtx} from './p1/ui1';
import {Badge, BigX, buildPhrases, Burst, Caption1, ChevronWipe, Disclaimer, F_PIX, Flash, Halftone, Hud, INK, NameTag, PointerLabel, popK, SectionTag, useT, YEL, ZoomBracket} from './p1/ui1';

const WARP = makeWarp(warp.bp);
export const OYSTER1_S = 69.7;

const KEYS = ['berbau', 'lima', 'hormon', 'haid', 'berubah', 'peluh', 'berpeluh', 'ketat', 'panas', 'kebersihan', 'cecair', 'menyenangkan', 'bakteria', 'jangkitan', 'kuat', 'hanyir', 'gatal', 'keputihan', 'doktor', 'pencuci', 'pewangi', 'keseimbangan', 'intim', 'sesuai', 'hana', 'period', 'hijau', 'daily', 'pink', 'luaran', 'beg', 'cuba'];
const PHRASES = buildPhrases(captions as any, KEYS, 4);

// ---------- scene timing ----------
const T = {hook: 0, count: 3.94, s1: 6.44, s2: 14.62, split: 19.0, s3: 24.14, s4: 33.12, klinik: 43.08, s5: 46.82, think: 55.94, prod: 59.86, cta: 71.5};

// ---------- backgrounds / props ----------
export const muscle = (c: C, y0: number) => {
  rect(c, -100, y0, 470, 400, {fill: '#B5473F', stroke: null});
  for (let i = 0; i < 26; i++) {
    const y = y0 + 6 + i * 9;
    line(c, [-100, y, 370, y + Math.sin(i) * 3], i % 2 ? '#C9584C' : '#93332E', 3);
  }
  line(c, [-100, y0, 370, y0], OUT, 1.4);
};

export const sparkles = (c: C, t: number, n: number, col = '#fff', area = [0, 0, PW, PH]) => {
  for (let i = 0; i < n; i++) {
    const x = area[0] + rr(i) * area[2];
    const y = area[1] + ((rr(i + 40) * area[3] - t * (6 + rr(i + 3) * 10)) % area[3] + area[3]) % area[3];
    const tw = Math.sin(t * 5 + i) > 0.3;
    if (!tw) continue;
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), 1, 3);
    c.fillRect(Math.round(x) - 1, Math.round(y) + 1, 3, 1);
  }
};

export const oyster = (c: C, x: number, y: number, s: number, t: number, expr: 'shock' | 'happy' = 'shock') => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const open = 0.32 + Math.sin(t * 3) * 0.05;
  // top shell (lid)
  c.save();
  c.translate(-34, -6);
  c.rotate(-open);
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(30, -34, 74, -6);
  c.quadraticCurveTo(40, 6, 0, 0);
  c.fillStyle = '#C9B3E6';
  c.fill();
  c.strokeStyle = OUT;
  c.lineWidth = 1.6;
  c.stroke();
  for (let i = 1; i < 6; i++) line(c, [6 + i * 10, -2, 4 + i * 9, -18 + Math.abs(i - 3) * 3], '#8D72B8', 1.2);
  c.restore();
  // inside mantle
  ell(c, 0, -4, 34, 12, {fill: '#FF9DBB'});
  ell(c, 0, -6, 26, 8, {fill: '#FFC3D6', stroke: null});
  // pearl
  sEll(c, 0, -10, 9, 9, '#FFFFFF', '#C7DCD0', '#FFFFFF');
  // bottom shell
  c.beginPath();
  c.moveTo(-38, -4);
  c.quadraticCurveTo(-36, 30, 0, 32);
  c.quadraticCurveTo(36, 30, 38, -4);
  c.quadraticCurveTo(0, 6, -38, -4);
  c.fillStyle = '#B79BDE';
  c.fill();
  c.stroke();
  for (let i = -3; i <= 3; i++) line(c, [i * 9, 4, i * 8.2, 28 - Math.abs(i) * 2], '#8D72B8', 1.2);
  ell(c, -16, 8, 8, 3, {fill: 'rgba(255,255,255,0.35)', stroke: null}, 0.3);
  face(c, 0, 14, 1.6, expr, t);
  c.restore();
};

export const sunburst = (c: C, cx: number, cy: number, t: number, a: string, b: string) => {
  c.fillStyle = a;
  c.fillRect(-100, -100, PW + 200, PH + 200);
  c.fillStyle = b;
  for (let i = 0; i < 14; i++) {
    const a0 = (i / 14) * Math.PI * 2 + t * 0.25;
    c.beginPath();
    c.moveTo(cx, cy);
    c.lineTo(cx + Math.cos(a0) * 600, cy + Math.sin(a0) * 600);
    c.lineTo(cx + Math.cos(a0 + 0.22) * 600, cy + Math.sin(a0 + 0.22) * 600);
    c.closePath();
    c.fill();
  }
};

export const dial = (c: C, x: number, y: number, r: number, ang: number) => {
  // ang: 0 (left/green) .. 1 (right/red)
  ell(c, x, y, r + 6, r + 6, {fill: '#2A2F6B', lw: 1.6});
  const seg = ['#59C94A', '#B4E03A', '#FFD23F', '#FF9A3C', '#E8344E'];
  seg.forEach((col, i) => {
    c.beginPath();
    c.moveTo(x, y);
    c.arc(x, y, r, Math.PI + (i / 5) * Math.PI, Math.PI + ((i + 1) / 5) * Math.PI);
    c.closePath();
    c.fillStyle = col;
    c.fill();
  });
  ell(c, x, y, r * 0.55, r * 0.55, {fill: '#2A2F6B', stroke: null});
  rect(c, x - r - 7, y, 2 * r + 14, r * 0.5 + 6, {fill: '#2A2F6B', stroke: null});
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    line(c, [x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, x + Math.cos(a) * r, y + Math.sin(a) * r], OUT, 1);
  }
  const a = Math.PI + ang * Math.PI;
  line(c, [x, y, x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92], OUT, 3.4);
  line(c, [x, y, x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9], '#fff', 1.6);
  ell(c, x, y, 4, 4, {fill: '#FFD23F'});
  txt(c, 'HORMON', x, y + r * 0.32, 9, '#fff');
};

export const calendar = (c: C, x: number, y: number, s: number) => {
  rect(c, x - 14 * s, y - 12 * s, 28 * s, 26 * s, {fill: '#fff', lw: 1.3}, 2);
  rect(c, x - 14 * s, y - 12 * s, 28 * s, 7 * s, {fill: '#E8344E', lw: 1.3}, 2);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) c.fillStyle = '#C9B3C6', c.fillRect(x - 10 * s + i * 6 * s, y - 1 * s + j * 4.5 * s, 3 * s, 2 * s);
  drop(c, x + 4 * s, y + 5 * s, 1.6 * s, '#E8344E');
};

export const fan = (c: C, x: number, y: number, s: number, t: number) => {
  rect(c, x - 2 * s, y, 4 * s, 18 * s, {fill: '#9AA6C8'});
  rect(c, x - 9 * s, y + 17 * s, 18 * s, 4 * s, {fill: '#9AA6C8'}, 1);
  ell(c, x, y, 15 * s, 15 * s, {fill: '#DDF3FF', lw: 1.4});
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + t * 0.4;
    ell(c, x + Math.cos(a) * 7 * s, y + Math.sin(a) * 7 * s, 6 * s, 3 * s, {fill: '#5EC8F2', lw: 1}, a);
  }
  ell(c, x, y, 2.5 * s, 2.5 * s, {fill: '#2A2F6B'});
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    line(c, [x + Math.cos(a) * 3 * s, y + Math.sin(a) * 3 * s, x + Math.cos(a) * 14.5 * s, y + Math.sin(a) * 14.5 * s], 'rgba(40,50,90,0.35)', 0.8);
  }
};

export const jeans = (c: C, x: number, y: number, s: number) => {
  poly(c, [x - 22 * s, y - 34 * s, x + 22 * s, y - 34 * s, x + 26 * s, y + 38 * s, x + 6 * s, y + 38 * s, x, y - 6 * s, x - 6 * s, y + 38 * s, x - 26 * s, y + 38 * s], {fill: '#3E6CC2', lw: 1.6});
  rect(c, x - 22 * s, y - 34 * s, 44 * s, 7 * s, {fill: '#2F55A0', lw: 1.3});
  rect(c, x - 2 * s, y - 33 * s, 4 * s, 5 * s, {fill: '#FFD23F', lw: 0.8});
  line(c, [x - 15 * s, y - 24 * s, x - 9 * s, y - 16 * s], '#9DB9EE', 1);
  line(c, [x + 15 * s, y - 24 * s, x + 9 * s, y - 16 * s], '#9DB9EE', 1);
  line(c, [x - 20 * s, y + 10 * s, x - 18 * s, y + 34 * s], '#5C86D6', 1);
  line(c, [x + 20 * s, y + 10 * s, x + 18 * s, y + 34 * s], '#5C86D6', 1);
  // squeeze lines
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) line(c, [x + sd * (32 + i * 3) * s, y - 10 * s + i * 8 * s, x + sd * (38 + i * 3) * s, y - 12 * s + i * 8 * s], '#fff', 1.2);
};

export const sun = (c: C, x: number, y: number, s: number, t: number) => {
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + t * 0.5;
    poly(c, [x + Math.cos(a - 0.12) * 24 * s, y + Math.sin(a - 0.12) * 24 * s, x + Math.cos(a) * (36 + (i % 2) * 6) * s, y + Math.sin(a) * (36 + (i % 2) * 6) * s, x + Math.cos(a + 0.12) * 24 * s, y + Math.sin(a + 0.12) * 24 * s], {fill: '#FFB02E', lw: 1.1});
  }
  sEll(c, x, y, 24 * s, 24 * s, '#F9C22B', '#F79617', '#FBFF86');
  face(c, x, y + 1 * s, 1.2 * s, 'panic', t);
};

export const siren = (c: C, x: number, y: number, s: number, t: number) => {
  const on = Math.sin(t * 14) > -0.2;
  const a = t * 6;
  c.save();
  c.globalAlpha = 0.35;
  for (const k of [0, Math.PI]) {
    c.beginPath();
    c.moveTo(x, y - 6 * s);
    c.arc(x, y - 6 * s, 160, a + k - 0.3, a + k + 0.3);
    c.closePath();
    c.fillStyle = '#FF3B3B';
    c.fill();
  }
  c.restore();
  rect(c, x - 16 * s, y, 32 * s, 8 * s, {fill: '#4A4E68', lw: 1.3}, 1);
  c.beginPath();
  c.moveTo(x - 12 * s, y);
  c.arc(x, y, 12 * s, Math.PI, 0);
  c.closePath();
  c.fillStyle = on ? '#FF4040' : '#A3162A';
  c.fill();
  c.strokeStyle = OUT;
  c.lineWidth = 1.4;
  c.stroke();
  ell(c, x - 4 * s, y - 6 * s, 3 * s, 2 * s, {fill: 'rgba(255,255,255,0.7)', stroke: null});
};

export const soapBottle = (c: C, x: number, y: number, s: number, rot: number) => {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  rect(c, -4 * s, -58 * s, 8 * s, 10 * s, {fill: '#E9EEF5', lw: 1.2});
  rect(c, -4 * s, -62 * s, 20 * s, 5 * s, {fill: '#E9EEF5', lw: 1.2}, 1);
  rect(c, -9 * s, -50 * s, 18 * s, 8 * s, {fill: '#C8D2E2', lw: 1.2}, 2);
  rect(c, -22 * s, -44 * s, 44 * s, 72 * s, {fill: '#7DC4F0', lw: 1.6}, 8 * s);
  rect(c, -22 * s, -22 * s, 44 * s, 30 * s, {fill: '#fff', lw: 1.2});
  // flower (fragrance)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ell(c, Math.cos(a) * 5 * s, -7 * s + Math.sin(a) * 5 * s, 3.4 * s, 3.4 * s, {fill: '#FF7DB0', lw: 0.8});
  }
  ell(c, 0, -7 * s, 2.6 * s, 2.6 * s, {fill: '#FFD23F', lw: 0.8});
  ell(c, -12 * s, -30 * s, 4 * s, 9 * s, {fill: 'rgba(255,255,255,0.5)', stroke: null});
  c.restore();
};

export const foam = (c: C, x: number, y: number, r: number, t: number, seed: number) => {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + seed;
    ell(c, x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.35, r * (0.55 + rr(i + seed) * 0.25), r * (0.5 + rr(i + seed + 4) * 0.2), {fill: '#FFFFFF', lw: 1.1});
  }
  ell(c, x, y, r * 0.75, r * 0.55, {fill: '#FFFFFF', stroke: null});
  ell(c, x - r * 0.3, y - r * 0.2, r * 0.2, r * 0.14, {fill: '#DDF6FF', stroke: null});
};

export const aloe = (c: C, x: number, y: number, s: number) => {
  for (const [a, l] of [[-0.6, 34], [-0.2, 44], [0.25, 40], [0.65, 30]] as [number, number][]) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    poly(c, [-5 * s, 0, 0, -l * s, 5 * s, 0], {fill: '#58B947', lw: 1.3});
    line(c, [0, -2 * s, 0, -l * s + 6], '#9BE07A', 1);
    for (let i = 1; i < 5; i++) {
      c.fillStyle = '#E8FFD8';
      c.fillRect(-4 * s + i * 0.6, -i * l * s * 0.18, 1, 1);
    }
    c.restore();
  }
};

export const cranberry = (c: C, x: number, y: number, s: number) => {
  for (const [dx, dy] of [[-8, 4], [7, 5], [0, -5]]) {
    ell(c, x + dx * s, y + dy * s, 8 * s, 8 * s, {fill: '#C8143C', lw: 1.3});
    ell(c, x + dx * s - 3 * s, y + dy * s - 3 * s, 2.5 * s, 2 * s, {fill: '#FF8AA8', stroke: null});
  }
  poly(c, [x, y - 12 * s, x + 12 * s, y - 20 * s, x + 6 * s, y - 9 * s], {fill: '#4DA83A', lw: 1});
};

export const bag = (c: C, x: number, y: number, s: number) => {
  c.beginPath();
  c.arc(x, y - 18 * s, 9 * s, Math.PI, 0);
  c.strokeStyle = OUT;
  c.lineWidth = 4 * s;
  c.stroke();
  c.strokeStyle = '#FFE680';
  c.lineWidth = 2 * s;
  c.stroke();
  poly(c, [x - 22 * s, y - 18 * s, x + 22 * s, y - 18 * s, x + 26 * s, y + 20 * s, x - 26 * s, y + 20 * s], {fill: '#FFD23F', lw: 1.8});
  rect(c, x - 22 * s, y - 18 * s, 44 * s, 6 * s, {fill: '#F5B800', stroke: null});
};

// ---------- scene renderers ----------
const drawHook = (c: C, t: number) => {
  const u = t - T.hook;
  vgrad(c, -100, 600, ['#FFC6DC', '#F7A1C9', '#C99BEB']);
  sparkles(c, u, 40);
  const snap = 1 + 1.4 * (1 - ss(0, 0.35, u));
  c.save();
  cam(c, 135, 240, snap * (1 + u * 0.03));
  // pixel cushion
  ell(c, 135, 300, 90, 20, {fill: 'rgba(120,60,140,0.35)', stroke: null});
  for (let i = 0; i < 3; i++) stink(c, 105 + i * 30, 205 - (i === 1 ? 10 : 0), 60 + ((u * 40 + i * 13) % 20), u, i * 2);
  oyster(c, 135, 250, 1.9, u);
  c.restore();
};

const drawCount = (c: C, t: number) => {
  const u = t - T.count;
  sunburst(c, 135, 210, u, '#FF8FB8', '#FFA9C9');
  sparkles(c, u, 30);
  oyster(c, 135, 330, 1.0, u);
  for (let i = 0; i < 3; i++) stink(c, 118 + i * 17, 300, 30, u, i * 2);
};

const drawS1 = (c: C, t: number) => {
  const u = t - T.s1;
  const heat = ss(9.7, 12.0, t);
  const dive = ss(0, 1.7, u);
  const cy = -160 + dive * 400;
  c.save();
  cam(c, 135, cy, 1 + 0.04 * ss(2, 8, u));
  // outside surface (soft pink skin) above layers
  vgrad(c, -460, 40, ['#FFE4EE', '#FFC0D3', '#F29BB8'], -100, 400);
  for (let i = 0; i < 14; i++) {
    const hx = rr(i) * 270;
    line(c, [hx, 30 - rr(i + 2) * 20, hx + 3, 18 - rr(i + 2) * 20], '#D77898', 1);
  }
  skinLayers(c, 40, t, heat);
  muscle(c, 332);
  // calendar (haid)
  if (t > 11.2) {
    const k = popK(t, 11.2);
    c.save();
    c.translate(222, 268);
    c.scale(k, k);
    calendar(c, 0, 0, 1.2);
    c.restore();
  }
  // dial
  if (t > 8.0) {
    const k = popK(t, 8.0);
    const spin = ss(9.7, 11.8, t);
    const ang = 0.12 + spin * 0.8 + (t > 9.7 && t < 12 ? Math.sin(t * 40) * 0.08 * (1 - ss(11.6, 12, t)) : 0) + (t > 12 ? Math.sin(t * 9) * 0.02 : 0);
    c.save();
    c.translate(135, 150);
    c.scale(k, k);
    dial(c, 0, 0, 38, Math.min(0.97, ang));
    c.restore();
  }
  // Kak pH
  if (t > 9.0) {
    const k = popK(t, 9.0);
    const expr = t < 9.7 ? 'happy' : t < 11.3 ? 'dizzy' : 'panic';
    const hop = t > 11.3 ? Math.abs(Math.sin(t * 9)) * 5 : 0;
    c.save();
    c.translate(128, 262);
    c.scale(k, k);
    KakPH(c, 0, 0, 1.9, {expr, armL: t > 11.3 ? 2.6 : 0.4, armR: t > 11.3 ? 2.6 : 0.4, hop, tilt: expr === 'dizzy' ? Math.sin(t * 6) * 0.15 : 0}, t);
    c.restore();
  }
  c.restore();
  // heat tint
  if (heat > 0) {
    c.fillStyle = `rgba(255,120,40,${0.18 * heat})`;
    c.fillRect(0, 0, PW, PH);
  }
  // dive streaks
  if (u > 0 && u < 1.7) {
    const k = Math.sin((u / 1.7) * Math.PI);
    for (let i = 0; i < 16; i++) {
      const x = rr(i + 7) * PW;
      const y = ((rr(i) * PH - u * 600) % PH + PH) % PH;
      c.fillStyle = `rgba(255,255,255,${0.6 * k})`;
      c.fillRect(x, y, 1, 30);
    }
  }
};

const drawS2 = (c: C, t: number) => {
  const u = t - T.s2;
  const pan = ss(T.split, T.split + 0.6, t);
  c.save();
  cam(c, 135, 240 + pan * 480, 1 + 0.03 * ss(0, 4, u));
  // --- cross-section: fabric over skin
  vgrad(c, -100, 90, ['#9FD3F7', '#7BB8EA'], -100, 400);
  const fy = 88;
  rect(c, -60, fy, 400, 44, {fill: '#3E6CC2', stroke: OUT, lw: 1.4});
  for (let x = -60; x < 340; x += 6) for (let y = fy + 3; y < fy + 42; y += 6) {
    c.fillStyle = (x / 6 + y / 6) % 2 ? '#5A86D8' : '#30589F';
    c.fillRect(x, y, 3, 2);
  }
  line(c, [-60, fy + 22, 340, fy + 22], '#FFD23F', 0.8);
  // gap + pooled sweat
  const pool = ss(15.9, 18.8, t);
  rect(c, -60, fy + 44, 400, 16, {fill: '#F2B49A', stroke: null});
  rect(c, -60, fy + 60 - pool * 15, 400, pool * 15, {fill: 'rgba(110,200,245,0.9)', stroke: null});
  if (pool > 0) line(c, [-60, fy + 60 - pool * 15, 340, fy + 60 - pool * 15], '#D8F6FF', 1);
  skinLayers(c, fy + 60, t, 0.15);
  muscle(c, fy + 60 + 292);
  // sweat drops rising from pores into the gap
  for (let i = 0; i < 14; i++) {
    const st = 15.5 + rr(i) * 3.5;
    const k = (t - st) / 1.1;
    if (k < 0 || k > 1) continue;
    const x = 10 + rr(i + 20) * 250;
    drop(c, x, fy + 60 - k * 12, 1.5 + k * 0.4);
  }
  // fan with no airflow
  if (t > 17.6) {
    const k = popK(t, 17.6);
    c.save();
    c.translate(222, 52);
    c.scale(k, k);
    fan(c, 0, 0, 1.1, 0);
    c.restore();
  }
  // --- split screen below (y 480..960)
  const oy = 480;
  rect(c, -60, oy, 195, 480, {fill: '#6FA4E8', stroke: null});
  rect(c, 135, oy, 195, 480, {fill: '#FFA347', stroke: null});
  for (let i = 0; i < 10; i++) {
    c.fillStyle = 'rgba(255,255,255,0.15)';
    c.fillRect(-60, oy + i * 48, 195, 24);
    c.fillStyle = 'rgba(255,240,180,0.25)';
    c.fillRect(135, oy + i * 48 + 24, 195, 24);
  }
  // heat shimmer on right
  for (let i = 0; i < 8; i++) {
    const x = 150 + rr(i) * 110;
    const y = oy + 330 - ((t * 25 + i * 37) % 260);
    line(c, [x, y, x + 3, y - 6, x, y - 12, x + 3, y - 18], 'rgba(255,255,255,0.6)', 1);
  }
  rect(c, 132, oy, 6, 480, {fill: '#fff', stroke: OUT, lw: 1.2});
  const kj = popK(t, 19.7);
  if (kj > 0) {
    c.save();
    c.translate(68, oy + 220);
    c.scale(kj, kj);
    jeans(c, 0, 0, 1.25);
    c.restore();
  }
  const ks = popK(t, 20.2);
  if (ks > 0) {
    c.save();
    c.translate(202, oy + 210);
    c.scale(ks, ks);
    sun(c, 0, 0, 1.1, t);
    c.restore();
  }
  // falling sweat on both halves
  if (t > T.split + 0.4)
    for (let i = 0; i < 12; i++) {
      const x = 15 + rr(i + 5) * 240;
      if (Math.abs(x - 135) < 8) continue;
      const y = oy + 60 + ((t * 70 + rr(i) * 300) % 300);
      drop(c, x, y, 1.4);
    }
  c.restore();
};

const S3_DROPS = [30, 60, 95, 125, 230, 255];
const drawS3 = (c: C, t: number) => {
  const u = t - T.s3;
  const z = 1;
  const top = 240;
  c.save();
  cam(c, 135, 250, z);
  // humid air above the skin
  vgrad(c, -80, top, ['#FDCBB0', '#FCA790', '#F68181'], -100, 400);
  for (let i = 0; i < 10; i++) {
    const x = ((rr(i) * 360 + u * 8) % 380) - 60;
    const y = 40 + rr(i + 6) * 150;
    ell(c, x, y, 22, 6, {fill: 'rgba(255,255,255,0.35)', stroke: null});
  }
  skinLayers(c, top, t, 0.1);
  muscle(c, top + 292);
  // sweat droplets sitting on the surface → vapour
  const vap = ss(27.4, 29.0, t);
  S3_DROPS.forEach((x, i) => {
    const r = (5 + rr(i) * 2) * (1 - vap * 0.55);
    c.save();
    c.beginPath();
    c.ellipse(x, top, r * 1.3, r, 0, Math.PI, 0);
    c.closePath();
    c.fillStyle = '#8FD3FF';
    c.fill();
    c.strokeStyle = OUT;
    c.lineWidth = 1.7;
    c.stroke();
    c.restore();
    ell(c, x - r * 0.4, top - r * 0.55, r * 0.35, r * 0.25, {fill: '#FFFFFF', stroke: null});
    if (t > 27.4) {
      for (let j = 0; j < 4; j++) {
        const k = ((t - 27.4) * 0.6 + rr(i * 4 + j)) % 1;
        const px = x + Math.sin(k * 8 + i + j) * 6;
        const py = top - 6 - k * 90;
        c.fillStyle = j % 2 ? '#91DB69' : '#1EBC73';
        if (k < 0.9 * vap + 0.05) c.fillRect(Math.round(px), Math.round(py), 3, 3);
      }
    }
  });
  if (t > 29.4) for (let i = 0; i < 4; i++) stink(c, 20 + i * 75, top - 20, 50 + ((t * 30 + i * 9) % 20), t, i * 3, '#91DB69');
  // Kak pH walks in on the surface
  if (t > 28.3) {
    const k = ss(28.3, 29.0, t);
    const x = 330 - k * 155;
    const walk = k < 1 ? Math.abs(Math.sin(t * 14)) * 3 : 0;
    const fanArm = 2.1 + Math.sin(t * 16) * 0.5;
    KakPH(c, x, top - 34 - walk, 1.6, {expr: t > 29.4 ? 'disgust' : 'shock', armL: t > 29.4 ? fanArm : 0.4, armR: t > 29.4 ? 2.9 : 0.4}, t);
    if (t > 29.4) ell(c, x + 3, top - 34 + 2, 4, 3.6, {fill: '#F7A6C4', lw: 1.6});
  }
  c.restore();
};

const drawS4 = (c: C, t: number) => {
  const u = t - T.s4;
  const whip = 1 - ss(0, 0.35, u);
  const alarm = t > 37.28 && t < T.klinik;
  c.save();
  cam(c, 135 + whip * 260, 240, 1 + 0.04 * ss(0, 10, u));
  vgrad(c, -100, 600, ['#5E1E4A', '#8A2C5E', '#B9466C'], -400, 700);
  cellsTex(c, -400, -60, 1100, 440, '#7A3045', '#45293F', '#A24B6F', 90, 21, 7, 16);
  noiseTex(c, -400, -60, 1100, 440, ['#831C5D', '#A24B6F'], 700, 4);
  skinLayers(c, 372, t, 0, -400, 700);
  // floating particles
  for (let i = 0; i < 26; i++) {
    const x = -100 + rr(i) * 470;
    const y = (rr(i + 30) * 380 + Math.sin(t + i) * 8) % 380;
    ell(c, x, y, 1.4, 1.4, {fill: 'rgba(255,190,220,0.6)', stroke: null});
  }
  // good bacteria pushed aside by bad ones
  const push = ss(34.4, 36.4, t);
  for (let i = 0; i < 6; i++) {
    const bx = 30 + (i % 3) * 85 + (i > 2 ? 40 : 0);
    const by = 170 + Math.floor(i / 3) * 90 + Math.sin(t * 2 + i) * 4;
    const side = bx < 135 ? -1 : -1;
    const nx = bx + side * push * (bx + 40) * 0.9;
    Bacteria(c, nx, by - push * (i % 2 ? 30 : -10), 1.5, 'good', t, i, push > 0.3 ? 'shock' : 'happy');
  }
  for (let i = 0; i < 5; i++) {
    const st = 34.36 + i * 0.18;
    const k = ss(st, st + 0.9, t);
    if (k <= 0) continue;
    const tx = 70 + (i % 3) * 70 + (i > 2 ? 35 : 0);
    const ty = 160 + Math.floor(i / 3) * 95;
    Bacteria(c, 360 - (360 - tx) * k + Math.sin(t * 3 + i) * 3, ty + Math.cos(t * 2.5 + i) * 4, 1.55, 'bad', t, i);
  }
  c.restore();
  if (alarm) {
    const p = (Math.sin(t * 14) + 1) / 2;
    c.fillStyle = `rgba(255,40,40,${0.1 + 0.12 * p})`;
    c.fillRect(0, 0, PW, PH);
    siren(c, 135, 108, 1.5, t);
  }
};

const drawKlinik = (c: C, t: number) => {
  const u = t - T.klinik;
  c.save();
  cam(c, 135, 250 + u * 4, 1 + 0.22 * ss(0, 3.7, u));
  vgrad(c, -100, 420, ['#8FD3FF', '#C7ECFF'], -100, 400);
  // clouds
  for (let i = 0; i < 3; i++) {
    const x = ((i * 120 + u * 6) % 400) - 60;
    ell(c, x, 70 + i * 22, 26, 9, {fill: '#fff', stroke: null});
    ell(c, x + 14, 64 + i * 22, 16, 9, {fill: '#fff', stroke: null});
  }
  // building
  rect(c, 20, 150, 230, 260, {fill: '#F4F4EE', lw: 1.6});
  rect(c, 20, 150, 230, 14, {fill: '#3BB27A', lw: 1.4});
  rect(c, 40, 176, 190, 40, {fill: '#fff', lw: 1.4}, 2);
  rect(c, 50, 184, 24, 24, {fill: '#3BB27A', stroke: null});
  rect(c, 56, 178, 12, 36, {fill: '#3BB27A', stroke: null});
  rect(c, 44, 190, 36, 12, {fill: '#3BB27A', stroke: null});
  txt(c, 'KLINIK', 150, 197, 22, '#2F9A68');
  // windows
  for (const wx of [34, 196]) {
    rect(c, wx, 240, 40, 50, {fill: '#9AD8F5', lw: 1.3});
    line(c, [wx + 20, 240, wx + 20, 290], OUT, 1);
    ell(c, wx + 10, 252, 4, 7, {fill: 'rgba(255,255,255,0.6)', stroke: null}, 0.4);
  }
  // door
  rect(c, 95, 236, 80, 174, {fill: '#5FC7C9', lw: 1.6});
  line(c, [135, 236, 135, 410], OUT, 1.3);
  rect(c, 103, 250, 24, 120, {fill: '#BFF2F2', stroke: null});
  rect(c, 143, 250, 24, 120, {fill: '#BFF2F2', stroke: null});
  rect(c, 125, 320, 4, 18, {fill: '#C0C4D6', lw: 0.8});
  rect(c, 141, 320, 4, 18, {fill: '#C0C4D6', lw: 0.8});
  rect(c, 0, 410, 270, 80, {fill: '#B9B2A6', lw: 1.4});
  for (let i = 0; i < 10; i++) line(c, [i * 30, 410, i * 30 - 10, 490], '#9C958A', 1);
  c.restore();
};

const drawS5 = (c: C, t: number, shake: number) => {
  const u = t - T.s5;
  c.save();
  cam(c, 135 + shake, 240, 1.02 + 0.03 * ss(0, 9, u));
  // tiles
  rect(c, -100, -100, 470, 460, {fill: '#8FD3FF', stroke: null});
  for (let x = -100; x < 370; x += 30) for (let y = -100; y < 360; y += 30) {
    c.fillStyle = '#C7DCD0';
    c.fillRect(x + 2, y + 2, 6, 2);
  }
  for (let x = -100; x < 370; x += 30) line(c, [x, -100, x, 360], '#4D9BE6', 1.6);
  for (let y = -100; y < 360; y += 30) line(c, [-100, y, 370, y], '#4D9BE6', 1.6);
  rect(c, -100, 330, 470, 200, {fill: '#FBB954', lw: 1.6});
  noiseTex(c, -100, 340, 470, 190, ['#E6904E', '#F9C22B'], 300, 2);
  rect(c, -100, 330, 470, 8, {fill: '#FFFFFF', stroke: null});
  // soap bottle drops in
  const fall = ss(48.3, 48.6, t);
  if (t > 48.2) {
    const bounce = t > 48.6 ? Math.abs(Math.sin((t - 48.6) * 14)) * 6 * Math.exp(-(t - 48.6) * 6) : 0;
    const by = -80 + fall * 380 - bounce;
    const tilt = ss(50.6, 51.1, t) * -1.05 * (1 - ss(53.6, 54.0, t) * 0.4);
    // foam pile
    const pile = ss(50.9, 53.2, t);
    if (pile > 0) {
      for (let i = 0; i < 7; i++) foam(c, 92 + (i % 4) * 16 - pile * 10, 326 - Math.floor(i / 4) * 12 * pile, 9 + pile * 6, t, i);
      // stream
      if (t < 53.4) {
        rect(c, 112, 246, 8, 70, {fill: 'rgba(255,255,255,0.95)', stroke: OUT, lw: 0.8});
      }
    }
    soapBottle(c, 160, by, 1.35, tilt);
  }
  // Kak pH
  const jump = t > 51.4 && t < 52.4 ? Math.sin(((t - 51.4) / 1) * Math.PI) * 26 : 0;
  KakPH(c, 52, 290, 1.4, {expr: t > 51.4 ? 'shock' : t > 48.6 ? 'think' : 'happy', hop: jump, armL: t > 51.4 ? 2.8 : 0.3, armR: t > 51.4 ? 2.8 : 0.3}, t);
  c.restore();
};

const drawThink = (c: C, t: number) => {
  const u = t - T.think;
  vgrad(c, -10, 490, ['#8FF8E2', '#30E1B9']);
  sparkles(c, u, 26, '#fff');
  for (let i = 0; i < 9; i++) {
    const x = rr(i) * 270;
    const y = 480 - ((u * 20 + rr(i + 4) * 480) % 520);
    ell(c, x, y, 5 + rr(i) * 4, 5 + rr(i) * 4, {fill: 'rgba(255,255,255,0.5)', stroke: '#9AD8B8', lw: 0.8});
  }
  KakPH(c, 120, 262 + Math.sin(u * 3) * 2, 2.4, {expr: t > 59.0 ? 'happy' : 'think', armR: t > 59.0 ? 2.8 : 1.9, armL: 0.3}, t);
  // thought bubble
  const k = popK(t, 56.6);
  if (k > 0) {
    ell(c, 175, 200, 3, 3, {fill: '#fff', lw: 1});
    ell(c, 186, 186, 5, 5, {fill: '#fff', lw: 1});
    c.save();
    c.translate(205, 150);
    c.scale(k, k);
    ell(c, 0, 0, 30, 24, {fill: '#fff', lw: 1.4});
    if (t < 59.0) txt(c, '?', 0, 1, 30, '#E8344E');
    else {
      line(c, [-12, 0, -3, 10, 14, -12], OUT, 6);
      line(c, [-12, 0, -3, 10, 14, -12], '#3E9A3A', 3.6);
    }
    c.restore();
  }
};

const drawProd = (c: C, t: number) => {
  const u = t - T.prod;
  // diagonal pastel split
  vgrad(c, 0, PH, ['#8FF8E2', '#30E1B9'], 0, PW);
  c.beginPath();
  c.moveTo(165, 0);
  c.lineTo(PW, 0);
  c.lineTo(PW, PH);
  c.lineTo(105, PH);
  c.closePath();
  c.fillStyle = '#EAADED';
  c.fill();
  for (let i = 0; i < 12; i++) {
    const x = rr(i + 2) * 270;
    const y = 480 - ((u * 14 + rr(i + 8) * 480) % 520);
    ell(c, x, y, 4 + rr(i) * 5, 4 + rr(i) * 5, {fill: 'rgba(255,255,255,0.55)', stroke: 'rgba(255,255,255,0.9)', lw: 0.8});
  }
  sparkles(c, u, 30, '#fff');
  // podium shadows
  ell(c, 82, 282, 40, 6, {fill: 'rgba(60,90,70,0.25)', stroke: null});
  ell(c, 188, 282, 40, 6, {fill: 'rgba(110,50,80,0.25)', stroke: null});
  const cta = ss(T.cta, T.cta + 0.8, t);
  // ingredient pops
  const ka = popK(t, 62.3) * (1 - cta);
  if (ka > 0) {
    c.save();
    c.translate(28, 250);
    c.scale(ka, ka);
    aloe(c, 0, 0, 1.0);
    c.restore();
  }
  const kc = popK(t, 63.9) * (1 - cta);
  if (kc > 0) {
    c.save();
    c.translate(244, 236);
    c.scale(kc, kc);
    cranberry(c, 0, 0, 1.2);
    c.restore();
  }
  // bad bacteria swept away by foam
  if (t > 65.0 && t < 68.6) {
    const sweep = ss(65.6, 68.0, t);
    for (let i = 0; i < 4; i++) {
      const bx = 50 + i * 55 + sweep * 260;
      const by = 312 - sweep * 30 * (i % 2 ? 1 : 0.5);
      if (bx < 300) Bacteria(c, bx, by + Math.sin(t * 4 + i) * 2, 0.6 * popK(t, 65.0 + i * 0.08), 'bad', t, i, sweep > 0.05 ? 'shock' : 'evil');
    }
    if (t > 65.5) {
      const fx = -60 + sweep * 360;
      for (let i = 0; i < 6; i++) foam(c, fx - i * 26, 316 - (i % 2) * 8, 13, t, i);
    }
  }
  // Kak pH cool
  if (t > 68.3 && t < T.cta + 0.6) {
    const k = popK(t, 68.3) * (1 - cta);
    if (k > 0) {
      c.save();
      c.translate(135, 300);
      c.scale(k, k);
      KakPH(c, 0, 0, 0.95, {expr: 'cool', armR: 2.5 + Math.sin(t * 6) * 0.3, armL: 0.3}, t);
      c.restore();
    }
  }
  // CTA bag
  if (t > T.cta + 0.3) {
    const k = popK(t, T.cta + 0.3);
    const bounce = t > 74.84 ? Math.abs(Math.sin((t - 74.84) * 9)) * 9 * Math.exp(-(t - 74.84) * 1.2) : Math.abs(Math.sin(t * 4)) * 2;
    c.save();
    c.translate(135, 360 - bounce);
    c.scale(k, k);
    bag(c, 0, 0, 1.3);
    c.restore();
    // arrow
    const ay = 312 + Math.sin(t * 8) * 3;
    poly(c, [130, ay - 14, 140, ay - 14, 140, ay - 2, 147, ay - 2, 135, ay + 9, 123, ay - 2, 130, ay - 2], {fill: '#FFD23F', lw: 1.4});
  }
};

// ---------- overlays per scene ----------
const Products: React.FC = () => {
  const t = useT();
  if (t < T.prod) return null;
  const cta = ss(T.cta, T.cta + 0.8, t);
  const push = 1 + 0.06 * ss(T.prod, T.cta, t);
  const sc = push * (1 - cta * 0.22);
  const ty = -cta * 170;
  const hl = (at: number) => (t > at ? 1 + 0.05 * Math.max(0, Math.sin((t - at) * Math.PI / 0.5)) * (t - at < 0.5 ? 1 : 0) : 1);
  const bottle = (src: string, x: number, at: number, hlAt: number) => {
    const k = popK(t, at, 0.35);
    const bob = Math.sin((t - at) * 2.2 + x) * 8;
    return (
      <Img
        src={staticFile(`oyster1/${src}.png`)}
        style={{position: 'absolute', left: x - 125, top: 400 + bob, width: 250, transform: `scale(${k * hl(hlAt)})`, transformOrigin: '50% 100%', filter: `drop-shadow(0 18px 0 rgba(26,20,32,0.25))`}}
      />
    );
  };
  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${ty}px) scale(${sc})`, transformOrigin: '50% 45%'}}>
      {bottle('green', 320, T.prod, 62.32)}
      {bottle('pink', 760, T.prod + 0.18, 63.9)}
    </div>
  );
};

const Counter: React.FC = () => {
  const t = useT();
  if (t < T.count || t >= T.s1) return null;
  return (
    <div style={{position: 'absolute', top: 560, left: 0, width: 1080, display: 'flex', justifyContent: 'center', gap: 22}}>
      {[1, 2, 3, 4, 5].map((n, i) => {
        const at = T.count + i * 0.08;
        const k = popK(t, at, 0.22);
        const jump = Math.max(0, Math.sin((t - at) * 10)) * 30 * Math.exp(-(t - at) * 4);
        const five = n === 5;
        const blink = five && t > 4.3 && Math.floor((t - 4.3) * 5) % 2 === 0;
        return (
          <div key={n} style={{position: 'relative', transform: `translateY(${-jump}px) scale(${k * (five ? 1.15 : 1)})`}}>
            {five && t > 4.3 && (
              <div style={{position: 'absolute', top: -150, left: '50%', transform: `translateX(-50%) scale(${popK(t, 4.3)}) rotate(${Math.sin(t * 8) * 8}deg)`, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 130, color: YEL, WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 10px 0 ${INK}`}}>?</div>
            )}
            <div style={{width: 160, height: 190, background: five ? (blink ? '#FFD23F' : '#E8344E') : '#2A2F6B', border: `8px solid ${INK}`, borderRadius: 12, boxShadow: `0 12px 0 ${INK}, inset 0 -12px 0 rgba(0,0,0,0.25), inset 0 8px 0 rgba(255,255,255,0.25)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 120, color: five && blink ? INK : '#fff', textShadow: five && blink ? 'none' : `0 8px 0 ${INK}`}}>{n}</div>
          </div>
        );
      })}
    </div>
  );
};

type CK = [number, number, number, number, number?]; // [t, x, y, zoom, easeDur]
const CAM: CK[] = [
  [0, 540, 960, 1, 0],
  [T.s1, 540, 960, 1, 0],
  [8.0, 540, 640, 1.3],
  [9.1, 520, 1000, 1.35],
  [10.4, 540, 900, 1.12],
  [11.38, 840, 1050, 1.4],
  [12.6, 600, 960, 1.1],
  [T.s2, 540, 960, 1, 0],
  [15.9, 400, 560, 1.45],
  [17.6, 860, 260, 1.5],
  [18.5, 540, 700, 1.1],
  [T.split, 540, 960, 1, 0.3],
  [21.28, 270, 900, 1.3],
  [23.06, 810, 900, 1.3],
  [T.s3, 540, 960, 1, 0],
  [25.4, 540, 960, 1.15],
  [27.54, 220, 900, 1.65],
  [28.56, 500, 900, 1.65],
  [29.84, 920, 900, 1.65],
  [30.7, 700, 800, 1.35],
  [32.3, 540, 900, 1.08],
  [T.s4, 540, 960, 1, 0],
  [34.4, 700, 800, 1.25],
  [35.9, 300, 900, 1.25],
  [37.28, 540, 430, 1.35],
  [38.9, 540, 960, 1.05],
  [T.klinik, 540, 960, 1, 0],
  [T.s5, 540, 960, 1, 0],
  [48.5, 640, 1050, 1.3],
  [50.6, 560, 1150, 1.4],
  [51.4, 300, 1100, 1.4],
  [52.26, 640, 1150, 1.35],
  [53.72, 600, 1000, 1.12],
  [T.think, 540, 960, 1, 0],
  [57.4, 560, 980, 1.12],
  [59.0, 700, 800, 1.2],
  [T.prod, 540, 960, 1, 0],
  [62.32, 400, 860, 1.16],
  [63.9, 680, 860, 1.16],
  [65.48, 540, 1150, 1.2],
  [68.38, 540, 1100, 1.35],
  [70.0, 540, 960, 1.04],
  [T.cta, 540, 960, 1, 0.6],
];
const camAt = (t: number) => {
  let x = 540;
  let y = 960;
  let z = 1;
  for (const [kt, kx, ky, kz, d = 0.45] of CAM) {
    if (t < kt) break;
    const k = d <= 0 ? 1 : ss(kt, kt + d, t);
    x += (kx - x) * k;
    y += (ky - y) * k;
    z += (kz - z) * k;
  }
  // keep the view inside the frame
  x = clamp(x, 540 / z, 1080 - 540 / z);
  y = clamp(y, 960 / z, 1920 - 960 / z);
  return {x, y, z};
};
const CamWrap: React.FC<{children: React.ReactNode}> = ({children}) => {
  const t = useT();
  const {x, y, z} = camAt(t);
  // slow drift so the frame never sits still
  const dx = Math.sin(t * 0.7) * 6;
  const dy = Math.cos(t * 0.55) * 6;
  return <div style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${540 + dx}px,${960 + dy}px) scale(${z * 1.012}) translate(${-x}px,${-y}px)`}}>{children}</div>;
};

const BagLabel: React.FC = () => {
  const t = Math.floor(useT() * 12) / 12;
  if (t < T.cta + 0.3) return null;
  const k = popK(t, T.cta + 0.3);
  const bounce = t > 74.84 ? Math.abs(Math.sin((t - 74.84) * 9)) * 9 * Math.exp(-(t - 74.84) * 1.2) : Math.abs(Math.sin(t * 4)) * 2;
  return (
    <div style={{position: 'absolute', left: 540, top: (360 - bounce + 4 * 1.3 * k) * 4, transform: `translate(-50%,-50%) scale(${k})`, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 56, color: '#fff', WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 2}}>BELI</div>
  );
};

const ShakeWrap: React.FC<{children: React.ReactNode}> = ({children}) => {
  const t = useT();
  let dx = 0;
  let dy = 0;
  for (const [at, amp, dur] of [[48.6, 16, 0.35], [53.72, 26, 0.45], [11.38, 8, 0.6], [37.3, 6, 0.6]] as [number, number, number][]) {
    const u = (t - at) / dur;
    if (u > 0 && u < 1) {
      dx += Math.sin(t * 90) * amp * (1 - u);
      dy += Math.cos(t * 77) * amp * 0.6 * (1 - u);
    }
  }
  return <div style={{position: 'absolute', inset: 0, transform: `translate(${Math.round(dx / 4) * 4}px,${Math.round(dy / 4) * 4}px)`}}>{children}</div>;
};

const Scene: React.FC = () => {
  const t = Math.floor(useT() * 12) / 12;
  const draw = (c: C) => {
    if (t < T.count) drawHook(c, t);
    else if (t < T.s1) drawCount(c, t);
    else if (t < T.s2) drawS1(c, t);
    else if (t < T.s3) drawS2(c, t);
    else if (t < T.s4) drawS3(c, t);
    else if (t < T.klinik) drawS4(c, t);
    else if (t < T.s5) drawKlinik(c, t);
    else if (t < T.think) drawS5(c, t, 0);
    else if (t < T.prod) drawThink(c, t);
    else drawProd(c, t);
  };
  return <Pix draw={draw} dither={46} />;
};

const SFX: [string, number, number, number?][] = [
  ['ding', 4.3, 0.5, 1.6],
  ['pop', 9.05, 0.5],
  ['arcade', 9.7, 0.25, 1.2],
  ['pop', 17.6, 0.45],
  ['pop', 19.7, 0.45],
  ['pop', 20.2, 0.4],
  ['bubbles', 27.5, 0.4],
  ['alarm', 37.28, 0.22, 2.4],
  ['pop', 38.92, 0.4],
  ['stamp', 48.55, 0.45, 0.9],
  ['bubbles', 50.9, 0.35],
  ['stamp', 53.72, 0.6, 1.0],
  ['pop', 59.86, 0.5],
  ['bubbles', 65.6, 0.45],
  ['sparkle', 68.3, 0.35, 1.8],
  ['pop', 74.84, 0.55],
];

export const Oyster1Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = (props) => (
  <WarpCtx.Provider value={WARP.inv}>
    <Body {...props} />
  </WarpCtx.Provider>
);

const Body: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const {fps} = useVideoConfig();
  const capY = (tt: number) => (tt >= T.cta + 0.3 ? 1030 : 1300);
  return (
    <AbsoluteFill style={{background: '#1A1420'}}>
      <ShakeWrap>
       <CamWrap>
        <Scene />
        <Products />
        <Counter />
        {/* labels */}
        <PointerLabel text="HAID" at={11.38} to={T.s2} x={890} y={900} px={888} py={1020} />
        <NameTag text="KAK pH" at={9.1} to={11.3} x={480} y={880} />
        <BigX at={17.75} to={T.split} x={888} y={208} size={150} />
        <PointerLabel text="TIADA ANGIN" at={17.9} to={T.split} x={640} y={400} px={830} py={240} />
        <PointerLabel text="SELUAR KETAT" at={21.28} to={T.s3} x={270} y={560} px={270} py={700} />
        <PointerLabel text="TEMPAT PANAS" at={23.06} to={T.s3} x={810} y={560} px={810} py={690} />
        <PointerLabel text="PELUH" at={27.54} to={T.s4} x={240} y={760} px={240} py={925} />
        <PointerLabel text="LEMBAP" at={28.56} to={T.s4} x={500} y={760} px={500} py={925} />
        <PointerLabel text="SISA CECAIR" at={29.84} to={T.s4} x={900} y={760} px={920} py={925} />
        <NameTag text="KAK pH" at={29.0} to={29.8} x={720} y={630} />
        <PointerLabel text="BAKTERIA BAIK" at={34.0} to={35.4} x={300} y={520} px={240} py={650} />
        <PointerLabel text="BAKTERIA JAHAT" at={35.2} to={37.2} x={760} y={480} px={700} py={620} />
        <Badge text="BAU HANYIR" at={38.92} to={T.klinik} x={300} y={1030} color="red" icon="alert" size={40} rot={-3} />
        <Badge text="GATAL" at={40.52} to={T.klinik} x={810} y={1110} color="red" icon="alert" size={40} rot={3} />
        <Badge text="KEPUTIHAN LUAR BIASA" at={41.32} to={T.klinik} x={540} y={1200} color="red" icon="alert" size={38} />
        <Badge text="PERIKSA DOKTOR" at={45.34} to={T.s5} x={540} y={1180} color="blue" icon="check" size={46} />
        <Badge text="TERLALU KUAT" at={51.14} to={T.think} x={420} y={720} color="red" icon="no" size={42} rot={-4} />
        <PointerLabel text="PEWANGI" at={52.26} to={T.think} x={850} y={860} px={640} py={1160} />
        <BigX at={53.72} to={T.think - 0.2} x={640} y={1060} size={360} />
        <Burst at={53.72} x={640} y={1060} />
        <Burst at={48.6} x={640} y={1200} dur={0.3} n={10} />
        <NameTag text="KAK pH" at={47.0} to={48.5} x={200} y={1030} />
        <Badge text="PERIOD CARE" at={62.32} to={T.cta} x={330} y={300} color="green" size={42} />
        <Badge text="DAILY CARE" at={63.9} to={T.cta} x={750} y={300} color="pink" size={42} />
        <Disclaimer text="UNTUK KEGUNAAN LUARAN SAHAJA" at={68.9} to={T.cta} y={1410} />
        <ZoomBracket at={T.s1 - 0.25} x={540} y={900} w={420} dur={0.45} />
        <Flash at={T.s4} dur={0.15} max={0.5} />
        <Flash at={53.72} dur={0.1} max={0.7} />
        <Flash at={T.prod} dur={0.2} max={0.6} />
        <ChevronWipe at={T.think - 0.3} dur={0.7} />
       </CamWrap>
        <Hud kind="rw" label="UNDUR" from={6.5} to={9.2} />
        <Hud kind="ff" label="30 MINIT" from={15.9} to={18.9} />
        <BagLabel />
        <ChevronWipe at={T.s3 - 0.25} dur={0.6} />
      </ShakeWrap>
      <SectionTag n={1} from={T.s1} to={T.s2} />
      <SectionTag n={2} from={T.s2} to={T.split} />
      <SectionTag n={3} from={T.s3} to={T.s4} />
      <SectionTag n={4} from={T.s4} to={T.klinik} />
      <SectionTag n={5} from={T.s5} to={T.think} />
      <Caption1 phrases={PHRASES} y={capY} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('oyster1/voice_fast.mp3')} />
      {SFX.map(([s, a, v, len], i) => (
        <Sequence key={i} from={Math.round(WARP.fwd(a) * fps)}>
          <Audio src={staticFile(`oyster1/sfx/${s}.mp3`)} volume={(fr) => v * Math.min(1, Math.max(0, ((len ?? 2) * fps - fr) / 8))} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
