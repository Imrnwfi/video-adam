// Style 1 (pixel art explainer) — Aina & seluar ketat + Hana Femme Care Mousse.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useVideoConfig} from 'remotion';
import {Handle3} from './s3/ui3';
import captions from './captions-aina1.json';
import {Bacteria, C, cam, cellsTex, clamp, drop, ell, face, Expr, KakPH, line, noiseTex, OUT, Pix, PH, poly, PW, rect, rr, sEll, skinLayers, ss, stink, txt, vgrad} from './p1/pix1';
import {Badge, BigX, buildPhrases, Burst, Caption1, Disclaimer, F_PIX, Flash, Hud, INK, NameTag, PointerLabel, popK, useT, YEL, ZoomBracket} from './p1/ui1';
import {aloe, bag, cranberry, foam, muscle, siren, soapBottle, sparkles} from './Oyster1';

export const AINA1_S = 84.4;

const KEYS = ['aina', 'seluar', 'ketat', 'seharian', 'rimas', 'gatal', 'pelik', 'undur', 'kulit', 'panas', 'peluh', 'sauna', 'kak', 'tenang', 'seimbang', 'bakteria', 'serang', 'parti', 'panik', 'alarm', 'bau', 'sabun', 'keras', 'ph', 'hana', 'awan', 'lembut', 'period', 'aloe', 'daily', 'niacinamide', 'cranberry', 'luaran', 'hanyir', 'klinik', 'doktor', '111', 'bintang', 'promo', 'beg', 'jeans', 'adoi'];
const PHRASES = buildPhrases(captions as any, KEYS, 4);

const T = {hook: 0, aina: 2.94, dive: 8.44, kak: 17.98, attack: 25.4, soap: 38.7, prod: 44.08, warn: 61.06, klinik: 64.34, shop: 70.28, cta: 75.2, loop: 78.28};

// ---------- props ----------
const SKIN = '#FCA790';
const SKIN_D = '#E6904E';

// Aina: feet at (x,y). expr + extras.
const aina = (c: C, x: number, y: number, s: number, expr: Expr, t: number, o: {scratch?: boolean; sweat?: boolean; facepalm?: boolean} = {}) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  // shoes
  rect(c, -22, -8, 18, 9, {fill: '#C7DCD0'}, 3);
  rect(c, 4, -8, 18, 9, {fill: '#C7DCD0'}, 3);
  rect(c, -22, -3, 18, 4, {fill: '#E83B3B', stroke: null});
  rect(c, 4, -3, 18, 4, {fill: '#E83B3B', stroke: null});
  // tight jeans
  poly(c, [-20, -66, 20, -66, 19, -8, 5, -8, 1, -46, -1, -46, -5, -8, -19, -8], {fill: '#323353'});
  poly(c, [-17, -60, -8, -60, -9, -12, -16, -12], {fill: '#484A77', stroke: null});
  poly(c, [8, -60, 15, -60, 15, -12, 9, -12], {fill: '#484A77', stroke: null});
  line(c, [-1, -64, -1, -48], '#4D65B4', 1);
  for (const yy of [-40, -28]) {
    line(c, [-19, yy, -15, yy - 2], '#8FD3FF', 1);
    line(c, [19, yy, 15, yy - 2], '#8FD3FF', 1);
  }
  rect(c, -20, -68, 40, 6, {fill: '#2E222F', lw: 1.2});
  rect(c, -2, -68, 4, 5, {fill: '#F9C22B', stroke: null});
  // shirt
  poly(c, [-22, -110, 22, -110, 24, -66, -24, -66], {fill: '#F9C22B'});
  poly(c, [10, -108, 22, -108, 24, -66, 12, -66], {fill: '#F79617', stroke: null});
  line(c, [-22, -110, 22, -110, 24, -66, -24, -66, -22, -110], OUT, 1.7);
  // arms
  const armSwing = o.scratch ? Math.sin(t * 22) * 4 : 0;
  // left arm (scratch down to thigh)
  if (o.scratch) {
    poly(c, [-22, -106, -29, -104, -24, -52 + armSwing, -16, -54 + armSwing], {fill: SKIN});
    ell(c, -18, -50 + armSwing, 5, 5, {fill: SKIN});
  } else {
    poly(c, [-22, -106, -30, -104, -33, -70, -26, -70], {fill: SKIN});
    ell(c, -30, -68, 5, 5, {fill: SKIN});
  }
  if (o.facepalm) {
    poly(c, [22, -106, 30, -104, 14, -128, 8, -124], {fill: SKIN});
    ell(c, 8, -130, 7, 6, {fill: SKIN});
  } else {
    poly(c, [22, -106, 30, -104, 33, -70, 26, -70], {fill: SKIN});
    ell(c, 30, -68, 5, 5, {fill: SKIN});
  }
  // neck + head
  rect(c, -5, -118, 10, 10, {fill: SKIN_D, stroke: null});
  // ponytail
  ell(c, 26, -150, 8, 14, {fill: '#3E3546'}, 0.5 + Math.sin(t * 4) * 0.1);
  sEll(c, 0, -146, 27, 29, SKIN, SKIN_D, '#FDCBB0');
  // hair cap + bangs
  c.save();
  c.beginPath();
  c.ellipse(0, -146, 27, 29, 0, 0, Math.PI * 2);
  c.clip();
  rect(c, -30, -180, 60, 20, {fill: '#3E3546', stroke: null});
  poly(c, [-30, -162, -16, -150, -6, -162, 4, -152, 14, -162, 30, -150, 30, -170, -30, -170], {fill: '#3E3546', stroke: null});
  rect(c, -30, -170, 8, 40, {fill: '#3E3546', stroke: null});
  rect(c, 22, -170, 8, 40, {fill: '#3E3546', stroke: null});
  c.restore();
  ell(c, 0, -146, 27, 29, {stroke: OUT, lw: 1.8});
  line(c, [-10, -172, -2, -168], '#7F708A', 1.4);
  // hair clip
  rect(c, 12, -168, 8, 4, {fill: '#F04F78', lw: 1});
  face(c, 0, -140, 2.1, expr, t);
  if (o.sweat) {
    const k = (t * 1.3) % 1;
    drop(c, -22, -158 + k * 16, 2.2, '#8FD3FF');
    drop(c, 24, -150 + ((k + 0.5) % 1) * 16, 1.8, '#8FD3FF');
  }
  c.restore();
};

const house = (c: C, t: number) => {
  vgrad(c, -100, 560, ['#FDCBB0', '#FCA790'], -200, 470);
  // wall planks
  for (let y = -100; y < 340; y += 16) line(c, [-200, y, 470, y], '#E6904E', 1.2);
  for (let i = 0; i < 40; i++) {
    c.fillStyle = '#FBB954';
    c.fillRect(-150 + rr(i) * 560, -90 + rr(i + 3) * 420, 4, 1);
  }
  // door
  rect(c, 150, 40, 100, 300, {fill: '#9E4539', lw: 1.8});
  rect(c, 160, 52, 80, 120, {fill: '#CD683D', lw: 1.4});
  rect(c, 160, 184, 80, 140, {fill: '#CD683D', lw: 1.4});
  ell(c, 232, 200, 4, 4, {fill: '#F9C22B', lw: 1});
  // window
  rect(c, 4, 60, 90, 80, {fill: '#8FD3FF', lw: 1.8});
  line(c, [49, 60, 49, 140], OUT, 1.6);
  line(c, [4, 100, 94, 100], OUT, 1.6);
  ell(c, 26, 80, 8, 4, {fill: 'rgba(255,255,255,0.6)', stroke: null}, -0.5);
  // plant
  rect(c, 8, 290, 34, 40, {fill: '#CD683D', lw: 1.6}, 3);
  for (let i = 0; i < 5; i++) ell(c, 25 + (i - 2) * 9, 280 - Math.abs(i - 2) * 6, 7, 13, {fill: '#1EBC73', lw: 1.4}, (i - 2) * 0.4);
  // floor
  rect(c, -200, 330, 670, 200, {fill: '#AB947A', lw: 1.8});
  for (let x = -200; x < 470; x += 30) line(c, [x, 330, x - 20, 530], '#966C6C', 1.2);
  noiseTex(c, -200, 330, 670, 200, ['#966C6C', '#C7DCD0'], 200, 3);
  // sun heat shimmer from window
  for (let i = 0; i < 4; i++) {
    const y = 140 - ((t * 20 + i * 30) % 80);
    line(c, [20 + i * 18, y, 23 + i * 18, y - 6, 20 + i * 18, y - 12], 'rgba(255,255,255,0.7)', 1.2);
  }
};

const portrait = (c: C, x: number, y: number, t: number, shout: boolean) => {
  // RPG portrait box (Mak, tudung)
  rect(c, x - 3, y - 3, 74, 74, {fill: '#2E222F', stroke: null});
  rect(c, x, y, 68, 68, {fill: '#4D9BE6', stroke: '#FFFFFF', lw: 2});
  c.save();
  c.beginPath();
  c.rect(x, y, 68, 68);
  c.clip();
  const sh = shout ? Math.sin(t * 40) * 1.2 : 0;
  // shoulders
  ell(c, x + 34 + sh, y + 76, 30, 18, {fill: '#905EA9'});
  // tudung
  ell(c, x + 34 + sh, y + 40, 25, 30, {fill: '#F04F78'});
  ell(c, x + 26 + sh, y + 26, 7, 5, {fill: '#F68181', stroke: null});
  // face
  sEll(c, x + 34 + sh, y + 38, 15, 17, SKIN, SKIN_D, '#FDCBB0');
  face(c, x + 34 + sh, y + 36, 1.3, shout ? 'panic' : 'think', t);
  // angry brows
  line(c, [x + 22 + sh, y + 27, x + 30 + sh, y + 30], OUT, 2);
  line(c, [x + 46 + sh, y + 27, x + 38 + sh, y + 30], OUT, 2);
  c.restore();
  if (shout) {
    for (let i = 0; i < 3; i++) {
      const k = ((t * 3 + i / 3) % 1) * 8;
      line(c, [x + 72 + k, y + 18 + i * 14, x + 78 + k, y + 16 + i * 14], '#FFFFFF', 2);
    }
  }
};

const thermo = (c: C, x: number, y: number, k: number) => {
  rect(c, x - 7, y - 70, 14, 74, {fill: '#FFFFFF', lw: 1.8}, 7);
  ell(c, x, y + 8, 11, 11, {fill: '#E83B3B'});
  const col = k > 0.66 ? '#E83B3B' : k > 0.33 ? '#F79617' : '#4D9BE6';
  rect(c, x - 3, y - 4 - k * 60, 6, k * 60 + 8, {fill: col, stroke: null});
  ell(c, x, y + 8, 8, 8, {fill: col, stroke: null});
  for (let i = 0; i < 6; i++) line(c, [x + 7, y - 6 - i * 11, x + 11, y - 6 - i * 11], OUT, 1.2);
};

const chair = (c: C, x: number, y: number) => {
  rect(c, x - 24, y - 4, 48, 8, {fill: '#F9C22B', lw: 1.6}, 2);
  rect(c, x - 20, y + 4, 5, 22, {fill: '#CD683D', lw: 1.2});
  rect(c, x + 15, y + 4, 5, 22, {fill: '#CD683D', lw: 1.2});
  rect(c, x + 16, y - 40, 6, 40, {fill: '#CD683D', lw: 1.2});
};

const disco = (c: C, x: number, y: number, t: number) => {
  line(c, [x, y - 60, x, y - 14], '#9BABB2', 1.4);
  sEll(c, x, y, 14, 14, '#C7DCD0', '#7F708A', '#FFFFFF');
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      c.fillStyle = (i + j + Math.floor(t * 8)) % 3 ? 'rgba(255,255,255,0.75)' : 'rgba(143,211,255,0.85)';
      c.fillRect(x - 9 + i * 5, y - 9 + j * 5, 3, 3);
    }
};
const discoLights = (c: C, x: number, y: number, t: number) => {
  const cols = ['rgba(240,79,120,0.35)', 'rgba(77,155,230,0.35)', 'rgba(145,219,105,0.35)', 'rgba(249,194,43,0.35)'];
  for (let i = 0; i < 4; i++) {
    const a = t * 2.2 + (i * Math.PI) / 2;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(a - 0.18) * 400, y + Math.sin(a - 0.18) * 400);
    c.lineTo(x + Math.cos(a + 0.18) * 400, y + Math.sin(a + 0.18) * 400);
    c.closePath();
    c.fillStyle = cols[i];
    c.fill();
  }
};
const confetti = (c: C, x0: number, w: number, y0: number, h: number, t: number, n = 40) => {
  const cols = ['#F04F78', '#F9C22B', '#4D9BE6', '#91DB69', '#FFFFFF'];
  for (let i = 0; i < n; i++) {
    const x = x0 + rr(i) * w + Math.sin(t * 3 + i) * 4;
    const y = y0 + ((rr(i + 9) * h + t * (30 + rr(i) * 30)) % h);
    c.fillStyle = cols[i % cols.length];
    c.fillRect(Math.round(x), Math.round(y), i % 2 ? 3 : 2, i % 2 ? 2 : 3);
  }
};
const speaker = (c: C, x: number, y: number, t: number) => {
  rect(c, x - 9, y - 14, 18, 28, {fill: '#3E3546', lw: 1.6}, 2);
  const k = 1 + Math.abs(Math.sin(t * 12)) * 0.25;
  ell(c, x, y - 5, 5 * k, 5 * k, {fill: '#625565', lw: 1.2});
  ell(c, x, y + 7, 3, 3, {fill: '#625565', lw: 1});
  for (let i = 0; i < 2; i++) {
    const r = 10 + i * 6 + ((t * 20) % 6);
    c.beginPath();
    c.arc(x + 4, y - 5, r, -0.6, 0.6);
    c.strokeStyle = '#FFFFFF';
    c.lineWidth = 1.4;
    c.stroke();
  }
};
const vitE = (c: C, x: number, y: number, s: number) => {
  c.save();
  c.translate(x, y);
  c.rotate(-0.5);
  sEll(c, 0, 0, 14 * s, 8 * s, '#F9C22B', '#F79617', '#FBFF86');
  c.restore();
  txt(c, 'E', x, y, 10 * s, '#FFFFFF');
};
const chamomile = (c: C, x: number, y: number, s: number) => {
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ell(c, x + Math.cos(a) * 9 * s, y + Math.sin(a) * 9 * s, 5 * s, 2.6 * s, {fill: '#FFFFFF', lw: 1.2}, a);
  }
  sEll(c, x, y, 6 * s, 6 * s, '#F9C22B', '#F79617', '#FBFF86');
};
const star = (c: C, x: number, y: number, r: number, col = '#F9C22B') => {
  const p: number[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr2 = i % 2 ? r * 0.45 : r;
    p.push(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2);
  }
  poly(c, p, {fill: col, lw: 1.4});
};

// ---------- scenes ----------
const drawHouse = (c: C, t: number, from: number) => {
  const u = t - from;
  house(c, t);
  const loop = from === T.loop;
  let expr: Expr = 'shock';
  let o: {scratch?: boolean; sweat?: boolean; facepalm?: boolean} = {sweat: true};
  if (!loop) {
    if (t > 5.2) expr = 'panic';
    if (t > 6.4) o = {sweat: true, scratch: true};
    if (t > 7.2) expr = 'disgust';
  } else if (t > 82.3) {
    expr = 'dizzy';
    o = {facepalm: true, sweat: true};
  }
  aina(c, 120, 440, 1.45, expr, t, o);
  // heat + stink from jeans
  for (let i = 0; i < 4; i++) {
    const y = 380 - ((t * 30 + i * 22) % 90);
    const x = 92 + i * 18;
    line(c, [x, y, x + 3, y - 6, x, y - 12, x + 3, y - 18], 'rgba(255,255,255,0.85)', 1.6);
  }
  if (!loop && t > 7.2) for (let i = 0; i < 3; i++) stink(c, 90 + i * 28, 360, 40, t, i * 2, '#91DB69');
  const shout = loop ? t < 80.4 : t < 2.6;
  if (loop ? t < 80.6 : t < 3.2) portrait(c, 14, 44, t, shout);
  void u;
};

const FY = 88; // fabric top in the dive world
const drawDive = (c: C, t: number) => {
  const u = t - T.dive;
  const dive = ss(0, 1.4, u);
  const pan = ss(T.kak, T.kak + 0.9, t);
  const cx = 135 + pan * 270;
  const cy = -180 + dive * 420;
  c.save();
  cam(c, cx, cy, 1);
  // denim above (close up)
  rect(c, -100, -460, 800, FY + 460, {fill: '#323353', stroke: null});
  for (let x = -100; x < 700; x += 6)
    for (let y = -460; y < FY; y += 6) {
      c.fillStyle = (x / 6 + y / 6) % 2 ? '#484A77' : '#2E222F';
      c.fillRect(x, y, 3, 2);
    }
  for (let y = -440; y < FY; y += 60) line(c, [-100, y, 700, y + 8], '#F9C22B', 1);
  rect(c, -100, FY, 800, 44, {fill: '#4D65B4', stroke: OUT, lw: 1.6});
  for (let x = -100; x < 700; x += 6)
    for (let y = FY + 3; y < FY + 42; y += 6) {
      c.fillStyle = (x / 6 + y / 6) % 2 ? '#4D9BE6' : '#484A77';
      c.fillRect(x, y, 3, 2);
    }
  // sauna gap + pool
  const pool = ss(13.4, 15.4, t);
  rect(c, -100, FY + 44, 800, 18, {fill: '#FCA790', stroke: null});
  rect(c, -100, FY + 62 - pool * 16, 800, pool * 16, {fill: '#4D9BE6', stroke: null});
  if (pool > 0) line(c, [-100, FY + 62 - pool * 16, 700, FY + 62 - pool * 16], '#8FF8E2', 1.4);
  skinLayers(c, FY + 62, t, ss(10.5, 13, t) * 0.6 * (1 - ss(T.kak, T.kak + 2, t) * 0.7), -100, 700);
  for (const ox of [0, 470]) {
    c.save();
    c.translate(ox, 0);
    muscle(c, FY + 62 + 292);
    c.restore();
  }
  // sweat drops from pores + steam
  for (let i = 0; i < 18; i++) {
    const st = 13 + rr(i) * 4;
    const k = ((t - st) / 1.1) % 1;
    if (t < st) continue;
    const x = -40 + rr(i + 20) * 600;
    drop(c, x, FY + 62 - k * 14, 1.6);
  }
  if (t > 15.7)
    for (let i = 0; i < 10; i++) {
      const x = -20 + i * 60;
      const y = FY + 50 - ((t * 25 + i * 13) % 40);
      line(c, [x, y, x + 3, y - 5, x, y - 10], '#FFFFFF', 1.6);
    }
  // thermometer
  if (t > 10.4) {
    const k = popK(t, 10.4);
    c.save();
    c.translate(232, 300);
    c.scale(k, k);
    thermo(c, 0, 0, ss(10.6, 13.0, t) * 0.95);
    c.restore();
  }
  // Kak pH zone (x 270..540)
  const KX = 405;
  const KY = 286;
  if (t < T.attack + 7) chair(c, KX + 4, KY + 14);
  if (t > T.attack) {
    // bad bacteria jump into the pool and party
    for (let i = 0; i < 4; i++) {
      const st = 27.4 + i * 0.22;
      const k = ss(st, st + 0.5, t);
      if (k <= 0) continue;
      const tx = 300 + i * 58;
      const jump = Math.sin(k * Math.PI) * 40;
      const party = t > 28.8 ? Math.abs(Math.sin(t * 9 + i)) * 6 : 0;
      const bx = 560 - (560 - tx) * k;
      Bacteria(c, bx, FY + 52 - jump - party, 1.1, 'bad', t, i + (i % 2 ? 7 : 0));
      if (i % 2 && k >= 1) {
        // party hats
        poly(c, [bx - 6, FY + 36 - party, bx + 6, FY + 36 - party, bx, FY + 20 - party], {fill: i === 1 ? '#91DB69' : '#F9C22B', lw: 1.2});
      }
    }
    if (t > 28.84) {
      discoLights(c, KX, 30, t);
      disco(c, KX, 30, t);
      speaker(c, 300, FY + 36, t);
      confetti(c, 270, 280, -10, 200, t);
    }
  }
  const glassesTilt = t > 32.5 ? -0.25 : 0;
  let expr: Expr = 'calm';
  if (t > 22.2) expr = 'happy';
  if (t > 28.84) expr = 'shock';
  if (t > 32.56) expr = 'panic';
  const fan = t < 32.5 ? 2.2 + Math.sin(t * 8) * 0.4 : 2.9;
  const hop = t > 32.56 && t < 33.4 ? Math.sin(((t - 32.56) / 0.84) * Math.PI) * 26 : t > 33.4 ? Math.abs(Math.sin(t * 10)) * 3 : 0;
  KakPH(c, KX, KY - hop, 1.7, {expr, armR: fan, armL: t > 34.1 ? 2.9 : 0.4, glasses: glassesTilt}, t);
  if (t > 33.6) siren(c, KX, KY - 66 - hop, 1.4, t);
  c.restore();
  if (t > 34.1 && t < T.soap) {
    const p = (Math.sin(t * 14) + 1) / 2;
    c.fillStyle = `rgba(232,59,59,${0.08 + 0.12 * p})`;
    c.fillRect(0, 0, PW, PH);
  }
  // dive streaks
  if (u > 0 && u < 1.4) {
    const k = Math.sin((u / 1.4) * Math.PI);
    for (let i = 0; i < 16; i++) {
      const x = rr(i + 7) * PW;
      const y = ((rr(i) * PH - u * 600) % PH + PH) % PH;
      c.fillStyle = `rgba(255,255,255,${0.6 * k})`;
      c.fillRect(x, y, 1, 30);
    }
  }
};

const drawSoap = (c: C, t: number) => {
  const u = t - T.soap;
  c.save();
  cam(c, 135, 240, 1.02);
  rect(c, -100, -100, 470, 460, {fill: '#8FD3FF', stroke: null});
  for (let x = -100; x < 370; x += 30)
    for (let y = -100; y < 360; y += 30) {
      c.fillStyle = '#C7DCD0';
      c.fillRect(x + 2, y + 2, 6, 2);
    }
  for (let x = -100; x < 370; x += 30) line(c, [x, -100, x, 360], '#4D9BE6', 1.6);
  for (let y = -100; y < 360; y += 30) line(c, [-100, y, 370, y], '#4D9BE6', 1.6);
  rect(c, -100, 330, 470, 200, {fill: '#FBB954', lw: 1.6});
  noiseTex(c, -100, 340, 470, 190, ['#E6904E', '#F9C22B'], 300, 2);
  const fall = ss(39.3, 39.6, t);
  if (t > 39.2) {
    const bounce = t > 39.6 ? Math.abs(Math.sin((t - 39.6) * 14)) * 6 * Math.exp(-(t - 39.6) * 6) : 0;
    const by = -80 + fall * 380 - bounce;
    const tilt = ss(40.3, 40.8, t) * -1.0;
    const pile = ss(40.6, 42.2, t);
    if (pile > 0) {
      for (let i = 0; i < 7; i++) foam(c, 92 + (i % 4) * 16 - pile * 10, 326 - Math.floor(i / 4) * 12 * pile, 9 + pile * 6, t, i);
      if (t < 42.3) rect(c, 112, 246, 8, 70, {fill: 'rgba(255,255,255,0.95)', stroke: OUT, lw: 0.8});
    }
    soapBottle(c, 160, by, 1.35, tilt);
  }
  const dizzy = t > 41.3;
  KakPH(c, 52, 290, 1.4, {expr: dizzy ? 'dizzy' : t > 39.6 ? 'shock' : 'think', armL: 0.4, armR: 0.4, tilt: dizzy ? Math.sin(t * 6) * 0.15 : 0, glasses: dizzy ? 0.3 : 0}, t);
  c.restore();
  void u;
};

const drawProd = (c: C, t: number) => {
  const u = t - T.prod;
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
  const cta = ss(T.cta, T.cta + 0.8, t);
  if (t < T.shop || t >= T.cta) {
    ell(c, 82, 282 - cta * 40, 40, 6, {fill: 'rgba(60,90,70,0.25)', stroke: null});
    ell(c, 188, 282 - cta * 40, 40, 6, {fill: 'rgba(110,50,80,0.25)', stroke: null});
  }
  if (t < T.warn) {
    const pop = (at: number, x: number, y: number, fn: (c: C) => void) => {
      const k = popK(t, at);
      if (k <= 0) return;
      c.save();
      c.translate(x, y);
      c.scale(k, k);
      fn(c);
      c.restore();
    };
    pop(53.08, 34, 170, (cc) => aloe(cc, 0, 0, 0.9));
    pop(53.92, 38, 236, (cc) => vitE(cc, 0, 0, 1.2));
    pop(59.48, 245, 160, (cc) => chamomile(cc, 0, 0, 1.1));
    pop(60.24, 244, 234, (cc) => cranberry(cc, 0, 0, 1.1));
    // bad bacteria swept by cloud foam
    if (t < 50.6) {
      const sweep = ss(47.0, 50.2, t);
      for (let i = 0; i < 4; i++) {
        const bx = 50 + i * 55 + sweep * 260;
        const by = 312 - sweep * 30 * (i % 2 ? 1 : 0.5);
        if (bx < 300) Bacteria(c, bx, by + Math.sin(t * 4 + i) * 2, 0.6 * popK(t, 44.6 + i * 0.08), 'bad', t, i, sweep > 0.05 ? 'shock' : 'evil');
      }
      if (t > 46.6) {
        const fx = -60 + sweep * 360;
        for (let i = 0; i < 6; i++) foam(c, fx - i * 26, 316 - (i % 2) * 8, 13, t, i);
      }
    }
    if (t > 50.3) {
      const k = popK(t, 50.3);
      c.save();
      c.translate(135, 300);
      c.scale(k, k);
      KakPH(c, 0, 0, 0.95, {expr: 'cool', armR: 2.5 + Math.sin(t * 6) * 0.3, armL: 0.3}, t);
      c.restore();
    }
  }
  if (t > T.cta + 0.3) {
    const k = popK(t, T.cta + 0.3);
    const bounce = t > 76.78 ? Math.abs(Math.sin((t - 76.78) * 9)) * 9 * Math.exp(-(t - 76.78) * 1.2) : Math.abs(Math.sin(t * 4)) * 2;
    c.save();
    c.translate(135, 360 - bounce);
    c.scale(k, k);
    bag(c, 0, 0, 1.3);
    c.restore();
    const ay = 312 + Math.sin(t * 8) * 3;
    poly(c, [130, ay - 14, 140, ay - 14, 140, ay - 2, 147, ay - 2, 135, ay + 9, 123, ay - 2, 130, ay - 2], {fill: '#FFD23F', lw: 1.4});
  }
};

const drawKlinik = (c: C, t: number) => {
  const u = t - T.klinik;
  c.save();
  cam(c, 135, 250 + u * 4, 1 + 0.2 * ss(0, 5.9, u));
  vgrad(c, -100, 420, ['#4D9BE6', '#8FD3FF'], -100, 400);
  for (let i = 0; i < 3; i++) {
    const x = ((i * 120 + u * 6) % 400) - 60;
    ell(c, x, 70 + i * 22, 26, 9, {fill: '#fff', stroke: null});
    ell(c, x + 14, 64 + i * 22, 16, 9, {fill: '#fff', stroke: null});
  }
  rect(c, 20, 150, 230, 260, {fill: '#FFFFFF', lw: 1.8});
  rect(c, 20, 150, 230, 14, {fill: '#1EBC73', lw: 1.6});
  rect(c, 40, 176, 190, 40, {fill: '#fff', lw: 1.6}, 2);
  rect(c, 50, 184, 24, 24, {fill: '#1EBC73', stroke: null});
  rect(c, 56, 178, 12, 36, {fill: '#1EBC73', stroke: null});
  rect(c, 44, 190, 36, 12, {fill: '#1EBC73', stroke: null});
  txt(c, 'KLINIK', 150, 197, 22, '#239063');
  for (const wx of [34, 196]) {
    rect(c, wx, 240, 40, 50, {fill: '#8FD3FF', lw: 1.6});
    line(c, [wx + 20, 240, wx + 20, 290], OUT, 1.4);
  }
  rect(c, 95, 236, 80, 174, {fill: '#0EAF9B', lw: 1.8});
  line(c, [135, 236, 135, 410], OUT, 1.6);
  rect(c, 103, 250, 24, 120, {fill: '#8FF8E2', stroke: null});
  rect(c, 143, 250, 24, 120, {fill: '#8FF8E2', stroke: null});
  rect(c, 0, 410, 270, 80, {fill: '#9BABB2', lw: 1.6});
  for (let i = 0; i < 10; i++) line(c, [i * 30, 410, i * 30 - 10, 490], '#7F708A', 1.2);
  c.restore();
};

const drawShop = (c: C, t: number) => {
  const u = t - T.shop;
  vgrad(c, 0, PH, ['#323353', '#484A77'], 0, PW);
  // string lights
  for (let i = 0; i < 14; i++) {
    const x = i * 20 + 5;
    const y = 50 + Math.sin(i * 0.7) * 6;
    ell(c, x, y, 3, 3, {fill: (i + Math.floor(u * 4)) % 2 ? '#F9C22B' : '#FBFF86', lw: 1});
  }
  // awning
  for (let i = 0; i < 9; i++) rect(c, i * 30, 64, 30, 34, {fill: i % 2 ? '#FFFFFF' : '#E83B3B', lw: 1.4});
  for (let i = 0; i < 9; i++) ell(c, i * 30 + 15, 98, 15, 6, {fill: i % 2 ? '#FFFFFF' : '#E83B3B', lw: 1.4});
  // back shelf
  rect(c, 10, 104, 250, 170, {fill: '#9E4539', lw: 1.6});
  for (let y = 140; y < 274; y += 44) rect(c, 10, y, 250, 6, {fill: '#CD683D', lw: 1.2});
  // counter (checkered cloth)
  rect(c, 0, 290, 270, 200, {fill: '#FFFFFF', lw: 1.8});
  for (let x = 0; x < 270; x += 18) for (let y = 290; y < 490; y += 18) if ((x / 18 + (y - 290) / 18) % 2 === 0) rect(c, x, y, 18, 18, {fill: '#E83B3B', stroke: null});
  line(c, [0, 290, 270, 290], OUT, 1.8);
  // gold star rain
  for (let i = 0; i < 16; i++) {
    const x = rr(i + 3) * 270;
    const y = ((rr(i) * 480 + u * 60) % 480) - 20;
    star(c, x, y, 3 + (i % 3), '#F9C22B');
  }
};

// ---------- HTML overlays ----------
const Products: React.FC = () => {
  const t = useT();
  if (t < T.prod + 0.5 || (t >= T.klinik && t < T.shop) || t >= T.loop) return null;
  let L = {gx: 320, px: 760, top: 400, w: 250};
  if (t >= T.shop && t < T.cta) L = {gx: 410, px: 670, top: 700, w: 190};
  if (t >= T.cta) L = {gx: 400, px: 680, top: 300 + (1 - ss(T.cta, T.cta + 0.8, t)) * 100, w: 230};
  const at = t >= T.shop && t < T.cta ? T.shop : T.prod + 0.6;
  const bottle = (src: string, x: number, a: number) => {
    const k = popK(t, a, 0.35);
    const bob = Math.sin((t - a) * 2.2 + x) * 8;
    return <Img src={staticFile(`aina1/${src}.png`)} style={{position: 'absolute', left: x - L.w / 2, top: L.top + bob, width: L.w, transform: `scale(${k})`, transformOrigin: '50% 100%', filter: 'drop-shadow(0 16px 0 rgba(26,20,32,0.25))'}} />;
  };
  return (
    <>
      {bottle('green', L.gx, at)}
      {bottle('pink', L.px, at + 0.18)}
    </>
  );
};

const Dialog: React.FC = () => {
  const t = useT();
  const on = (t >= 0 && t < 2.6) || (t >= T.loop && t < 80.4);
  if (!on) return null;
  const from = t >= T.loop ? T.loop : 0;
  const text = from ? 'AINA!! JEANS KETAT LAGI?!' : 'AINA!!';
  const n = Math.min(text.length, Math.floor((t - from) * 18) + 1);
  const k = popK(t, from, 0.2);
  return (
    <>
      <div style={{position: 'absolute', left: 64, top: 404, transform: `scale(${k})`, background: '#C32454', border: `6px solid ${INK}`, padding: '2px 18px', fontFamily: F_PIX, fontWeight: 700, fontSize: 36, color: '#fff', textShadow: `0 4px 0 ${INK}`}}>MAK</div>
      <div style={{position: 'absolute', left: 40, top: 480, width: 580, minHeight: 130, transform: `scale(${k})`, transformOrigin: '0 50%', background: '#323353', border: '8px solid #FFFFFF', outline: `6px solid ${INK}`, borderRadius: 8, padding: '20px 30px', fontFamily: F_PIX, fontWeight: 700, fontSize: from ? 52 : 88, lineHeight: 1.1, color: '#FFFFFF', textShadow: `0 6px 0 ${INK}`}}>
        {text.slice(0, n)}
        {Math.floor(t * 3) % 2 === 0 && <span style={{color: YEL}}>▼</span>}
      </div>
    </>
  );
};

const Scanlines: React.FC<{from: number; to: number}> = ({from, to}) => {
  const t = useT();
  if (t < from || t > to) return null;
  const jit = Math.round(Math.sin(t * 40) * 6);
  return (
    <>
      <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 4px, transparent 4px 10px)', mixBlendMode: 'multiply'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: ((t * 900) % 2200) - 200, height: 60, background: 'rgba(255,255,255,0.18)', transform: `translateX(${jit}px)`}} />
      <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 0 9999px rgba(80,40,120,0.12)'}} />
    </>
  );
};

const PartyBubble: React.FC = () => {
  const t = useT();
  const k = popK(t, 28.84) * (t < 32.5 ? 1 : 0);
  if (k <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 540, top: 330, transform: `translate(-50%,-50%) rotate(-4deg) scale(${k})`, background: '#fff', border: `6px solid ${INK}`, borderRadius: 18, padding: '14px 28px', fontFamily: F_PIX, fontWeight: 700, fontSize: 52, color: '#831C5D', boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>
      JOM BUAT PARTI!
      <div style={{position: 'absolute', left: 120, bottom: -30, width: 0, height: 0, borderLeft: '18px solid transparent', borderRight: '18px solid transparent', borderTop: `30px solid ${INK}`}} />
    </div>
  );
};

const ShopCard: React.FC = () => {
  const t = useT();
  if (t < T.shop || t >= T.cta) return null;
  const k = popK(t, T.shop + 0.15, 0.3);
  const n = Math.round(111 * ss(70.6, 72.5, t));
  const stars = t >= 74.2 ? Math.min(5, Math.floor((t - 74.2) * 12) + 1) : 0;
  return (
    <div style={{position: 'absolute', left: 540, top: 470, transform: `translate(-50%,-50%) scale(${k})`, width: 820, background: '#FFFFFF', border: `8px solid ${INK}`, borderRadius: 16, boxShadow: `0 12px 0 ${INK}`, overflow: 'hidden'}}>
      <div style={{background: '#E83B3B', padding: '10px 28px', fontFamily: F_PIX, fontWeight: 700, fontSize: 48, color: '#fff', textShadow: `0 4px 0 ${INK}`, borderBottom: `6px solid ${INK}`}}>STAR SHOP</div>
      <div style={{display: 'flex', justifyContent: 'space-around', alignItems: 'center', padding: '18px 10px'}}>
        <div style={{textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, color: INK}}>
          <div style={{fontSize: 88, lineHeight: 1}}>{n} RIBU+</div>
          <div style={{fontFamily: F_PIX, fontWeight: 700, fontSize: 36, color: '#625565'}}>BOTOL TERJUAL</div>
        </div>
        <div style={{textAlign: 'center'}}>
          <div style={{fontSize: 64, lineHeight: 1, color: '#F79617', WebkitTextStroke: `3px ${INK}`, letterSpacing: 2}}>
            {'★★★★★'.slice(0, stars)}
            <span style={{opacity: 0.15}}>{'★★★★★'.slice(stars)}</span>
          </div>
          <div style={{fontFamily: F_PIX, fontWeight: 700, fontSize: 36, color: '#625565'}}>RATING 5 BINTANG</div>
        </div>
      </div>
    </div>
  );
};

const BagLabel: React.FC = () => {
  const t = Math.floor(useT() * 12) / 12;
  if (t < T.cta + 0.3 || t >= T.loop) return null;
  const k = popK(t, T.cta + 0.3);
  const bounce = t > 76.78 ? Math.abs(Math.sin((t - 76.78) * 9)) * 9 * Math.exp(-(t - 76.78) * 1.2) : Math.abs(Math.sin(t * 4)) * 2;
  return <div style={{position: 'absolute', left: 540, top: (360 - bounce + 4 * 1.3 * k) * 4, transform: `translate(-50%,-50%) scale(${k})`, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 56, color: '#fff', WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 2}}>BELI</div>;
};

// ---------- camera ----------
type CK = [number, number, number, number, number?];
const CAM: CK[] = [
  [0, 180, 300, 1.7, 0],
  [1.2, 480, 1500, 1.45, 0.35],
  [T.aina, 540, 1150, 1.05, 0.4],
  [5.3, 540, 900, 1.4],
  [6.42, 500, 1450, 1.45],
  [7.28, 520, 1250, 1.2],
  [T.dive, 540, 960, 1, 0],
  [10.4, 880, 1100, 1.4],
  [13.4, 420, 600, 1.45],
  [15.7, 540, 720, 1.15],
  [17.98, 540, 960, 1.0],
  [18.9, 540, 1080, 1.35],
  [22.2, 540, 980, 1.12],
  [25.4, 540, 900, 1.05],
  [27.4, 540, 620, 1.5, 0.25],
  [28.84, 540, 520, 1.3],
  [32.56, 540, 1040, 1.45, 0.25],
  [34.1, 540, 850, 1.25],
  [34.94, 540, 960, 1.02],
  [T.soap, 540, 960, 1, 0],
  [39.5, 640, 1050, 1.3],
  [41.3, 300, 1100, 1.4],
  [42.34, 600, 1000, 1.12],
  [T.prod, 540, 960, 1, 0],
  [46.6, 540, 1150, 1.2],
  [50.3, 540, 1100, 1.35],
  [51.58, 515, 920, 1.05],
  [55.58, 565, 920, 1.05],
  [60.7, 540, 960, 1.0],
  [T.warn, 540, 960, 1.0, 0],
  [62.2, 540, 900, 1.08, 1.5],
  [T.klinik, 540, 960, 1, 0],
  [T.shop, 540, 960, 1, 0],
  [72.4, 540, 600, 1.18],
  [74.2, 600, 600, 1.18],
  [T.cta, 540, 960, 1, 0.6],
  [T.loop, 180, 300, 1.7, 0],
  [79.9, 480, 1500, 1.45, 0.35],
  [82.42, 540, 880, 1.35, 0.2],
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
  x = clamp(x, 540 / z, 1080 - 540 / z);
  y = clamp(y, 960 / z, 1920 - 960 / z);
  return {x, y, z};
};
const CamWrap: React.FC<{children: React.ReactNode}> = ({children}) => {
  const t = useT();
  const {x, y, z} = camAt(t);
  const dx = Math.sin(t * 0.7) * 6;
  const dy = Math.cos(t * 0.55) * 6;
  // soap tilt
  const tilt = (ss(39.4, 39.7, t) - ss(40.2, 40.6, t)) * -3;
  return <div style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${540 + dx}px,${960 + dy}px) rotate(${tilt}deg) scale(${z * 1.012}) translate(${-x}px,${-y}px)`}}>{children}</div>;
};

const ShakeWrap: React.FC<{children: React.ReactNode}> = ({children}) => {
  const t = useT();
  let dx = 0;
  let dy = 0;
  for (const [at, amp, dur] of [[0, 10, 0.5], [27.4, 14, 0.6], [32.56, 10, 0.5], [34.1, 8, 0.8], [39.6, 16, 0.35], [42.34, 24, 0.45], [T.loop, 10, 0.5], [82.42, 18, 0.5]] as [number, number, number][]) {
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
    if (t < T.aina) drawHouse(c, t, 0);
    else if (t < T.dive) drawHouse(c, t, T.aina);
    else if (t < T.soap) drawDive(c, t);
    else if (t < T.prod) drawSoap(c, t);
    else if (t < T.klinik) drawProd(c, t);
    else if (t < T.shop) drawKlinik(c, t);
    else if (t < T.cta) drawShop(c, t);
    else if (t < T.loop) drawProd(c, t);
    else drawHouse(c, t, T.loop);
  };
  return <Pix draw={draw} dither={46} />;
};

const SFX: [string, number, number, number?][] = [
  ['ding', 0.05, 0.45, 1.2],
  ['rewind', 8.44, 0.4, 1.6],
  ['arcade', 10.6, 0.22, 1.2],
  ['pop', 18.3, 0.45],
  ['pop', 27.45, 0.4],
  ['horn', 28.9, 0.35, 1.8],
  ['alarm', 34.1, 0.22, 2.6],
  ['stamp', 39.6, 0.45, 0.9],
  ['bubbles', 40.6, 0.35],
  ['stamp', 42.34, 0.6, 1.0],
  ['pop', 44.78, 0.5],
  ['bubbles', 46.7, 0.45],
  ['sparkle', 50.3, 0.35, 1.8],
  ['pop', 53.08, 0.35],
  ['pop', 60.24, 0.35],
  ['pop', 69.04, 0.4],
  ['sparkle', 74.2, 0.35, 1.6],
  ['pop', 76.78, 0.55],
  ['ding', T.loop + 0.05, 0.45, 1.2],
  ['stamp', 82.42, 0.4, 0.8],
];

export const Aina1Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const {fps} = useVideoConfig();
  const capY = (tt: number) => (tt >= T.cta + 0.3 && tt < T.loop ? 1030 : 1300);
  return (
    <AbsoluteFill style={{background: INK}}>
      <ShakeWrap>
        <CamWrap>
          <Scene />
          <Products />
          <Dialog />
          <PartyBubble />
          <ShopCard />
          <PointerLabel text="SUHU" at={10.6} to={13.4} x={760} y={980} px={900} py={1080} />
          <Badge text="BILIK SAUNA" at={17.0} to={T.kak} x={540} y={760} color="red" icon="alert" size={44} rot={-3} />
          <NameTag text="KAK pH · PENJAGA" at={18.4} to={25.2} x={540} y={900} />
          <Badge text="TAK SELESA" at={36.05} to={T.soap} x={290} y={1120} color="red" icon="alert" size={40} rot={-3} />
          <Badge text="BAU" at={36.6} to={T.soap} x={820} y={1180} color="red" icon="alert" size={40} rot={3} />
          <Badge text="TERLALU KUAT" at={40.42} to={T.prod} x={420} y={720} color="red" icon="no" size={42} rot={-4} />
          <BigX at={42.34} to={T.prod - 0.1} x={640} y={1060} size={360} />
          <Burst at={42.34} x={640} y={1060} />
          <Badge text="PERIOD CARE" at={52.22} to={T.warn} x={320} y={300} color="green" size={42} />
          <Badge text="DAILY CARE" at={56.42} to={T.warn} x={760} y={300} color="pink" size={42} />
          <PointerLabel text="ALOE VERA" at={53.08} to={T.warn} x={190} y={560} px={110} py={640} size={34} />
          <PointerLabel text="VITAMIN E" at={53.92} to={T.warn} x={210} y={1080} px={120} py={980} size={34} />
          <PointerLabel text="NIACINAMIDE" at={57.56} to={T.warn} x={860} y={1060} px={780} py={860} size={32} />
          <PointerLabel text="LACTIC ACID" at={58.62} to={T.warn} x={880} y={1140} px={800} py={960} size={32} />
          <PointerLabel text="CHAMOMILE" at={59.48} to={T.warn} x={930} y={520} px={980} py={600} size={32} />
          <PointerLabel text="CRANBERRY" at={60.24} to={T.warn} x={880} y={760} px={970} py={900} size={32} />
          <Badge text="UNTUK KEGUNAAN LUARAN SAHAJA" at={61.4} to={T.klinik} x={540} y={1160} color="navy" icon="alert" size={38} />
          <Badge text="BAU HANYIR KUAT" at={64.76} to={T.shop} x={330} y={1010} color="red" icon="alert" size={38} rot={-3} />
          <Badge text="GATAL TERUK" at={65.78} to={T.shop} x={790} y={1090} color="red" icon="alert" size={38} rot={3} />
          <Badge text="KEPUTIHAN LUAR BIASA" at={66.84} to={T.shop} x={540} y={1180} color="red" icon="alert" size={36} />
          <Badge text="PERIKSA DOKTOR" at={69.04} to={T.shop} x={540} y={760} color="blue" icon="check" size={46} />
          <BagLabel />
          <ZoomBracket at={T.dive - 0.3} x={480} y={1500} w={420} dur={0.45} />
        </CamWrap>
        <Scanlines from={T.dive} to={10.3} />
        <Flash at={T.prod} dur={0.2} max={0.6} />
        <Flash at={42.34} dur={0.1} max={0.7} />
        <Flash at={T.loop} dur={0.12} max={0.6} />
        <Burst at={82.42} x={540} y={760} />
      </ShakeWrap>
      <Hud kind="rw" label="UNDUR" from={T.dive} to={10.4} />
      <Disclaimer text="UNTUK KEGUNAAN LUARAN SAHAJA" at={T.shop} to={T.cta} y={1420} />
      <Caption1 phrases={PHRASES} y={capY} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('aina1/voice.mp3')} />
      {SFX.map(([s, a, v, len], i) => (
        <Sequence key={i} from={Math.round(a * fps)}>
          <Audio src={staticFile(`aina1/sfx/${s}.mp3`)} volume={(fr) => v * Math.min(1, Math.max(0, ((len ?? 2) * fps - fr) / 8))} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
