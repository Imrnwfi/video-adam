// Style 1 pixel engine — NHF Magnesium Bisglycinate 500mg Plus: "otak 2 pagi" control room.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useVideoConfig} from 'remotion';
import {Handle3} from './s3/ui3';
import captions from './captions-magnesium5.json';
import {C, cam, cellsTex, clamp, drop, ell, face, Expr, line, noiseTex, OUT, Pix, PH, poly, PW, rect, rr, sEll, ss, txt, vgrad} from './p1/pix1';
import {Badge, buildPhrases, Burst, Caption1, F_PIX, Flash, Hud, INK, NameTag, popK, useT, YEL, ZoomBracket} from './p1/ui1';
import {bag, siren, sparkles} from './Oyster1';

export const MAG5_S = 58.0;

const KEYS = ['otak', '2', 'zoom', 'replay!', '2018,', 'mesej', 'makan', 'diam', 'degil.', 'stres,', 'brek', 'standby,', 'nhf', 'albion®', 'perut.', 'l-theanine', 'd3', 'b6', 'timer', 'pinggang,', 'jantung', 'ubat,', 'doktor', 'beg', 'panggung'];
const PHRASES = buildPhrases(captions as any, KEYS.map((k) => k.replace(/[^\p{L}\p{N}-]/gu, '')), 4);

const T = {hook: 0, zoom: 3.3, dive: 3.7, ctrl: 5.25, shout: 15.18, brake: 18.33, prod: 25.18, timer: 43.23, klinik: 48.43, cta: 53.78};

const SKIN = '#FCA790';
const SKIN_D = '#E6904E';
const HAIR = '#2E222F';

// ---------- characters ----------
// main character lying in bed, head on pillow (frontal), blanket up to the chin
const sleeper = (c: C, x: number, y: number, s: number, expr: Expr, t: number, o: {sweat?: boolean} = {}) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  sEll(c, 0, 0, 27, 29, SKIN, SKIN_D, '#FDCBB0');
  c.save();
  c.beginPath();
  c.ellipse(0, 0, 27, 29, 0, 0, Math.PI * 2);
  c.clip();
  poly(c, [-30, -10, -22, -18, -12, -12, -4, -20, 6, -13, 16, -21, 24, -12, 30, -8, 30, -40, -30, -40], {fill: HAIR, stroke: null});
  c.restore();
  ell(c, 0, 0, 27, 29, {stroke: OUT, lw: 1.8});
  ell(c, -27, 4, 4, 6, {fill: SKIN});
  ell(c, 27, 4, 4, 6, {fill: SKIN});
  face(c, 0, 6, 2.1, expr, t);
  if (o.sweat) {
    const k = (t * 1.3) % 1;
    drop(c, -24, -12 + k * 14, 2.2, '#8FD3FF');
    drop(c, 25, -6 + ((k + 0.5) % 1) * 14, 1.8, '#8FD3FF');
  }
  c.restore();
};

// Brader Otak: round pink brain with glasses + headset
type OtakPose = {expr: Expr; armL?: number; armR?: number; hop?: number; tilt?: number; yawn?: number};
const otak = (c: C, x: number, y: number, s: number, p: OtakPose, t: number) => {
  const body = '#F7A6C4';
  c.save();
  c.translate(x, y - (p.hop ?? 0));
  c.rotate(p.tilt ?? 0);
  const br = Math.sin(t * 4) * 0.5 * s;
  ell(c, -7 * s, 20 * s, 5 * s, 3 * s, {fill: '#C9577F'});
  ell(c, 7 * s, 20 * s, 5 * s, 3 * s, {fill: '#C9577F'});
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
  sEll(c, 0, br, 21 * s, 20 * s + br, body, '#CF657F', '#FDCBB0');
  // brain folds on the top half
  c.save();
  c.beginPath();
  c.ellipse(0, br, 21 * s, 20 * s + br, 0, Math.PI, Math.PI * 2);
  c.clip();
  for (let i = 0; i < 4; i++) {
    const yy = -16 * s + i * 4 * s;
    c.beginPath();
    for (let k = 0; k <= 12; k++) {
      const xx = -20 * s + k * 3.4 * s;
      const q = yy + Math.sin(k * 1.7 + i) * 1.6 * s;
      if (k === 0) c.moveTo(xx, q);
      else c.lineTo(xx, q);
    }
    c.strokeStyle = '#CF657F';
    c.lineWidth = 1.3;
    c.stroke();
  }
  c.restore();
  line(c, [0, -19 * s, 0, -8 * s], '#CF657F', 1.4);
  // headset
  c.beginPath();
  c.arc(0, -2 * s, 22 * s, Math.PI * 1.08, Math.PI * 1.92);
  c.strokeStyle = OUT;
  c.lineWidth = 4.2;
  c.stroke();
  c.strokeStyle = '#625565';
  c.lineWidth = 2.2;
  c.stroke();
  rect(c, -24 * s, -6 * s, 6 * s, 10 * s, {fill: '#3E3546'}, 2 * s);
  rect(c, 18 * s, -6 * s, 6 * s, 10 * s, {fill: '#3E3546'}, 2 * s);
  line(c, [21 * s, 4 * s, 16 * s, 10 * s, 8 * s, 11 * s], OUT, 1.8);
  ell(c, 7 * s, 11 * s, 2 * s, 1.6 * s, {fill: '#E83B3B', lw: 1});
  // face + glasses
  const S = s * 1.35;
  face(c, 0, 0, S, p.expr, t);
  if (p.yawn) ell(c, 0, 7 * S, 2.6 * S * p.yawn, 3.4 * S * p.yawn, {fill: '#7A1B2E', lw: 1});
  if (p.expr !== 'cool') {
    for (const dx of [-6 * S, 6 * S]) ell(c, dx, 0, 4.3 * S, 4.1 * S, {fill: 'rgba(143,211,255,0.25)', stroke: '#2E222F', lw: 1.8});
    line(c, [-1.8 * S, -0.5 * S, 1.8 * S, -0.5 * S], '#2E222F', 1.6);
  }
  c.restore();
};

// ---------- props ----------
const clock = (c: C, x: number, y: number, t: number) => {
  rect(c, x - 22, y - 11, 44, 22, {fill: '#2E222F', lw: 1.6}, 3);
  rect(c, x - 18, y - 7, 36, 14, {fill: '#1A1420', stroke: null});
  const on = Math.floor(t * 2) % 2 === 0;
  c.font = '700 13px "Pixelify Sans"';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#FF3B3B';
  c.fillText(on ? '02:00' : '02 00', x, y + 1);
  c.font = '700 5px "Pixelify Sans"';
  c.fillText('AM', x + 14, y - 4);
};

const bedroom = (c: C, t: number, calm: number) => {
  vgrad(c, -100, 600, ['#1E2347', '#323353', '#2E2A4F'], -200, 470);
  // wallpaper stripes
  for (let x = -200; x < 470; x += 22) rect(c, x, -100, 8, 430, {fill: 'rgba(77,101,180,0.18)', stroke: null});
  // window with moon
  rect(c, 150, 30, 100, 90, {fill: '#151A33', lw: 1.8});
  for (let i = 0; i < 12; i++) {
    c.fillStyle = Math.sin(t * 3 + i) > 0 ? '#FFFFFF' : '#8FD3FF';
    c.fillRect(156 + rr(i) * 88, 36 + rr(i + 5) * 78, 1.5, 1.5);
  }
  ell(c, 222, 58, 13, 13, {fill: '#FBFF86', lw: 1.4});
  ell(c, 228, 54, 11, 11, {fill: '#151A33', stroke: null});
  line(c, [200, 30, 200, 120], OUT, 1.6);
  line(c, [150, 75, 250, 75], OUT, 1.6);
  rect(c, 146, 26, 108, 6, {fill: '#484A77', lw: 1.4});
  // moonlight beam
  poly(c, [150, 120, 250, 120, 210, 330, 40, 330], {fill: `rgba(143,211,255,${0.06 + calm * 0.05})`, stroke: null});
  // poster
  rect(c, 22, 40, 56, 72, {fill: '#6B3E75', lw: 1.6});
  ell(c, 50, 70, 14, 14, {fill: '#905EA9', lw: 1.2});
  rect(c, 30, 94, 40, 4, {fill: '#A884F3', stroke: null});
  // headboard
  rect(c, 34, 160, 202, 70, {fill: '#694F62', lw: 1.8}, 6);
  for (let i = 0; i < 4; i++) rect(c, 46 + i * 48, 172, 38, 46, {fill: '#7A3045', lw: 1.2}, 3);
  c.save();
  c.translate(200, 150);
  c.scale(1.4, 1.4);
  clock(c, 0, 0, t);
  c.restore();
  // nightstand + clock + lamp(off)
  rect(c, -6, 240, 44, 90, {fill: '#694F62', lw: 1.8});
  rect(c, -2, 268, 36, 4, {fill: '#45293F', stroke: null});
  ell(c, 26, 280, 2, 2, {fill: '#F9C22B', lw: 0.8});
  // bed + pillow
  rect(c, 20, 222, 230, 108, {fill: '#C7DCD0', lw: 1.8}, 4);
  ell(c, 135, 236, 62, 18, {fill: '#FFFFFF', lw: 1.6});
  // floor
  rect(c, -200, 330, 670, 200, {fill: '#3E3546', lw: 1.8});
  for (let x = -200; x < 470; x += 28) line(c, [x, 330, x - 18, 530], '#2E222F', 1.2);
  noiseTex(c, -200, 330, 670, 200, ['#2E222F', '#625565'], 120, 7);
  rect(c, 70, 360, 140, 40, {fill: '#45293F', lw: 1.4}, 8);
};
const blanket = (c: C, t: number) => {
  const b = Math.sin(t * 2) * 1;
  c.beginPath();
  c.moveTo(18, 266);
  c.quadraticCurveTo(135, 248 - b, 252, 266);
  c.lineTo(256, 334);
  c.lineTo(14, 334);
  c.closePath();
  c.fillStyle = '#4D65B4';
  c.fill();
  c.strokeStyle = OUT;
  c.lineWidth = 1.8;
  c.stroke();
  for (let i = 0; i < 5; i++) line(c, [30 + i * 48, 270, 26 + i * 48, 332], '#323353', 1.4);
  rect(c, 16, 262, 240, 10, {fill: '#8FD3FF', lw: 1.4}, 4);
};
const zzz = (c: C, x: number, y: number, t: number) => {
  for (let i = 0; i < 3; i++) {
    const k = (t * 0.6 + i / 3) % 1;
    const s = 8 + k * 10;
    c.globalAlpha = Math.min(1, (1 - k) * 2);
    txt(c, 'Z', x + k * 26 + i * 4, y - k * 50, s, '#FFFFFF');
    c.globalAlpha = 1;
  }
};

const drawBed = (c: C, t: number, sleeping: boolean) => {
  bedroom(c, t, sleeping ? 1 : 0);
  if (sleeping) {
    sleeper(c, 135, 228, 1, 'sleep', t);
    blanket(c, t);
    zzz(c, 165, 190, t);
  } else {
    const wide = t > 0.4;
    sleeper(c, 135, 228, 1, wide ? 'shock' : 'calm', t, {sweat: t > 2.2});
    blanket(c, t);
  }
};

// ---------- dive: POV through a tunnel inside the head ----------
// walls change with depth: bone -> fat -> muscle, the tunnel ends at the brain
const MAT = [
  {name: 'TULANG', from: 0, base: '#C7DCD0', dark: '#9BABB2', spot: '#694F62', col: '#2A2F6B'},
  {name: 'LEMAK', from: 10, base: '#F9C22B', dark: '#F79617', spot: '#FBFF86', col: '#2A2F6B'},
  {name: 'OTOT', from: 20, base: '#B33831', dark: '#6E2727', spot: '#EA4F36', col: '#2A2F6B'},
];
const END = 31;
const matAt = (w: number) => (w >= 20 ? MAT[2] : w >= 10 ? MAT[1] : MAT[0]);
const diveP = (t: number) => {
  const u = clamp((t - T.dive) / 1.45);
  return (0.65 * u + 0.35 * ss(0, 1, u)) * (END - 0.9);
};
const drawDive = (c: C, t: number) => {
  const p = diveP(t);
  const cx = 135 + Math.sin(t * 2.1) * 4;
  const cy = 240 + Math.cos(t * 1.7) * 4;
  c.fillStyle = '#1A1420';
  c.fillRect(0, 0, PW, PH);
  const R = (d: number) => [150 / d, 250 / d];
  const first = Math.floor(p) + 1;
  // brain at the end of the tunnel (drawn first, rings cover it)
  const dEnd = END - p;
  // rings from near to far; each ring disc is painted with the band behind it
  const rings: number[] = [];
  for (let i = first - 1; i < Math.min(END, p + 14); i++) rings.push(i);
  for (const i of rings) {
    const d = Math.max(0.22, i - p);
    const [rx, ry] = R(d);
    const m = matAt(i);
    const fog = Math.min(0.85, (d - 0.2) / 11);
    ell(c, cx, cy, rx, ry, {fill: m.base, stroke: OUT, lw: Math.max(1, 2.4 / d)});
    // band details at the middle of this band
    const [rx2, ry2] = R(d + 1);
    const mx = (rx + rx2) / 2;
    const my = (ry + ry2) / 2;
    for (let k = 0; k < 10; k++) {
      const ang = (k / 10) * Math.PI * 2 + rr(i * 7 + k) * 0.5;
      const x = cx + Math.cos(ang) * mx;
      const y = cy + Math.sin(ang) * my;
      const sz = (rx - rx2) * (0.12 + rr(i + k) * 0.12);
      if (m.name === 'TULANG') ell(c, x, y, sz, sz * 0.7, {fill: m.spot, stroke: null});
      else if (m.name === 'LEMAK') ell(c, x, y, sz * 1.4, sz * 1.1, {fill: m.spot, stroke: m.dark, lw: 1});
      else line(c, [cx + Math.cos(ang) * rx * 0.98, cy + Math.sin(ang) * ry * 0.98, cx + Math.cos(ang) * rx2, cy + Math.sin(ang) * ry2], m.spot, Math.max(1, sz * 0.5));
    }
    if (m.name === 'OTOT') ell(c, cx, cy, (rx + rx2) / 2, (ry + ry2) / 2, {stroke: m.dark, lw: Math.max(1, 1.6 / d)});
    if (fog > 0) ell(c, cx, cy, rx, ry, {fill: `rgba(26,20,32,${fog})`, stroke: null});
  }
  // tunnel end: brain
  if (dEnd < 14) {
    const [rx, ry] = R(Math.max(0.22, dEnd));
    const fog = Math.min(0.85, Math.max(0, (dEnd - 0.2) / 11));
    c.save();
    c.beginPath();
    c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    c.clip();
    c.fillStyle = '#F7A6C4';
    c.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    for (let r = 0; r < 8; r++) {
      c.beginPath();
      for (let k = 0; k <= 30; k++) {
        const x = cx - rx + (k / 30) * rx * 2;
        const y = cy - ry + ((r + 0.5) / 8) * ry * 2 + Math.sin(k * 0.9 + r * 1.7) * ry * 0.05;
        if (k === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.strokeStyle = '#CF657F';
      c.lineWidth = Math.max(1, 3 / Math.max(0.5, dEnd));
      c.stroke();
    }
    c.fillStyle = `rgba(26,20,32,${fog})`;
    c.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    c.restore();
    ell(c, cx, cy, rx, ry, {stroke: OUT, lw: 1.6});
  }
  // light at the end grows into the cut
  const dk = ss(4.95, T.ctrl, t);
  if (dk > 0) ell(c, cx, cy, 10 + dk * 220, 18 + dk * 380, {fill: 'rgba(255,255,255,0.9)', stroke: null});
  // speed streaks
  for (let i = 0; i < 24; i++) {
    const ang = rr(i) * Math.PI * 2;
    const k = (rr(i + 3) + t * 1.6) % 1;
    const r0 = 40 + k * 240;
    c.globalAlpha = k * 0.7;
    line(c, [cx + Math.cos(ang) * r0 * 0.6, cy + Math.sin(ang) * r0, cx + Math.cos(ang) * (r0 + 18) * 0.6, cy + Math.sin(ang) * (r0 + 18)], '#FFFFFF', 1.4);
    c.globalAlpha = 1;
  }
};
const DiveLabels: React.FC = () => {
  const t = useT();
  if (t < T.dive + 0.1 || t >= T.ctrl) return null;
  const p = diveP(t);
  const brain = p > END - 4;
  const m = matAt(p + 1);
  const name = brain ? 'OTAK' : m.name;
  const from = T.dive + 0.1;
  return (
    <div key={name} style={{position: 'absolute', left: 540, top: 330, transform: `translate(-50%,-50%) scale(${popK(t, from, 0.2)})`, background: brain ? '#C32454' : '#2A2F6B', border: `6px solid ${INK}`, borderRadius: 12, boxShadow: `0 8px 0 ${INK}`, padding: '8px 30px', fontFamily: F_PIX, fontWeight: 700, fontSize: 64, color: '#fff', textShadow: `0 4px 0 ${INK}`}}>
      {name}
    </div>
  );
};

// ---------- control room ----------
const monitor = (c: C, x: number, y: number, w: number, h: number, col: string, t: number, seed: number) => {
  rect(c, x - 3, y - 3, w + 6, h + 6, {fill: '#625565', lw: 1.6}, 3);
  rect(c, x, y, w, h, {fill: col, stroke: OUT, lw: 1.2});
  for (let i = 0; i < 5; i++) {
    c.fillStyle = 'rgba(255,255,255,0.18)';
    c.fillRect(x + 3, y + 3 + ((i * 7 + t * 20 + seed * 3) % (h - 6)), w - 6, 1.2);
  }
};
const ctrlRoom = (c: C, t: number, red: number, blue: number) => {
  vgrad(c, -100, 600, ['#1A1420', '#2E222F', '#3E3546'], -200, 470);
  // back wall panels
  for (let x = -60; x < 340; x += 40) rect(c, x, -60, 38, 360, {fill: '#323353', stroke: '#2E222F', lw: 1.2});
  // monitor wall
  const cols = ['#0B8A8F', '#4D65B4', '#239063', '#6B3E75', '#0B5E65', '#484A77'];
  let k = 0;
  for (let r = 0; r < 3; r++)
    for (let q = 0; q < 4; q++) {
      const x = 14 + q * 62;
      const y = 40 + r * 48;
      monitor(c, x, y, 54, 38, cols[k % cols.length], t, k);
      // tiny content
      if (k % 3 === 0) for (let i = 0; i < 4; i++) rect(c, x + 6, y + 6 + i * 7, 18 + ((i * 13 + k) % 24), 3, {fill: 'rgba(255,255,255,0.55)', stroke: null});
      if (k % 3 === 1) {
        c.beginPath();
        for (let i = 0; i <= 20; i++) {
          const xx = x + 4 + i * 2.3;
          const yy = y + 19 + Math.sin(i * 0.9 + t * 6 + k) * 8 * (0.4 + red);
          if (i === 0) c.moveTo(xx, yy);
          else c.lineTo(xx, yy);
        }
        c.strokeStyle = '#91DB69';
        c.lineWidth = 1.4;
        c.stroke();
      }
      if (k % 3 === 2) ell(c, x + 27, y + 19, 8, 8, {fill: Math.sin(t * 5 + k) > 0 ? '#F9C22B' : '#F57D4A', lw: 1});
      k++;
    }
  // ceiling sign
  // floor
  rect(c, -200, 300, 670, 230, {fill: '#45293F', lw: 1.8});
  for (let x = -200; x < 470; x += 24) line(c, [x, 300, x - 30, 530], '#2E222F', 1);
  // tint
  if (red > 0) {
    c.fillStyle = `rgba(232,59,59,${0.16 * red * (0.7 + 0.3 * Math.sin(t * 10))})`;
    c.fillRect(-200, -100, 670, 630);
  }
  if (blue > 0) {
    c.fillStyle = `rgba(77,155,230,${0.18 * blue})`;
    c.fillRect(-200, -100, 670, 630);
  }
};
const console_ = (c: C, t: number, press: number, label = 'REPLAY') => {
  poly(c, [-10, 300, 280, 300, 290, 340, -20, 340], {fill: '#7F708A', lw: 1.8});
  rect(c, -20, 340, 310, 160, {fill: '#625565', lw: 1.8});
  for (let i = 0; i < 12; i++) {
    const on = Math.sin(t * 6 + i * 1.3) > 0;
    rect(c, 8 + i * 9, 312, 6, 5, {fill: on ? ['#91DB69', '#F9C22B', '#4D9BE6'][i % 3] : '#3E3546', lw: 0.8});
  }
  for (let i = 0; i < 6; i++) ell(c, 20 + i * 18, 328, 4, 2.2, {fill: '#9BABB2', lw: 0.8});
  // big red button
  const bx = 196;
  const by = 316 + press * 3;
  ell(c, bx, 324, 26, 9, {fill: '#3E3546', lw: 1.6});
  ell(c, bx, by, 21, 8, {fill: '#AE2334', lw: 1.6});
  ell(c, bx, by - 4, 21, 8, {fill: press > 0.5 ? '#FF6B6B' : '#E83B3B', lw: 1.6});
  ell(c, bx - 7, by - 6, 6, 2, {fill: 'rgba(255,255,255,0.6)', stroke: null});
  rect(c, bx - 30, 344, 60, 16, {fill: '#2E222F', lw: 1.2}, 2);
  txt(c, label, bx, 352, 10, '#FFFFFF');
};

const drawCtrl = (c: C, t: number) => {
  const red = ss(8.4, 8.8, t);
  ctrlRoom(c, t, red, 0);
  if (red > 0) siren(c, 236, 36, 0.9, t);
  const press = [8.25, 9.25, 10.71, 11.96, 13.39].some((a) => t > a - 0.05 && t < a + (a === 8.25 ? 0.45 : 0.25)) ? 1 : 0;
  const giddy = t > 8.7;
  const hop = giddy ? Math.abs(Math.sin(t * 7)) * 4 : 0;
  otak(c, 120, 282, 1.5, {expr: giddy ? 'evil' : 'happy', armR: press ? 1.9 : 0.6 + Math.sin(t * 3) * 0.2, armL: giddy ? 2.4 + Math.sin(t * 12) * 0.3 : 0.3, hop}, t);
  console_(c, t, press);
};

const drawShout = (c: C, t: number) => {
  ctrlRoom(c, t, 1, 0);
  siren(c, 236, 36, 0.9, t);
  otak(c, 120, 282, 1.5, {expr: 'shock', armL: 2.6, armR: 2.6, hop: t < T.shout + 0.4 ? 6 * (1 - (t - T.shout) / 0.4) : 0}, t);
  console_(c, t, 0);
  // RPG portrait (main character shouting)
  const x = 16;
  const y = 36;
  rect(c, x - 3, y - 3, 74, 74, {fill: '#2E222F', stroke: null});
  rect(c, x, y, 68, 68, {fill: '#C32454', stroke: '#FFFFFF', lw: 2});
  c.save();
  c.beginPath();
  c.rect(x, y, 68, 68);
  c.clip();
  const sh = Math.sin(t * 40) * 1.2;
  ell(c, x + 34 + sh, y + 76, 30, 18, {fill: '#4D65B4'});
  c.save();
  c.translate(x + 34 + sh, y + 40);
  c.scale(0.6, 0.6);
  sleeper(c, 0, 0, 1, 'panic', t, {sweat: true});
  c.restore();
  line(c, [x + 22 + sh, y + 30, x + 31 + sh, y + 34], OUT, 2);
  line(c, [x + 46 + sh, y + 30, x + 37 + sh, y + 34], OUT, 2);
  c.restore();
  // little fire
  for (let i = 0; i < 3; i++) {
    const fx = x + 60 + i * 7;
    const fy = y + 6 + Math.sin(t * 14 + i) * 1.5;
    poly(c, [fx, fy - 9, fx + 4, fy, fx, fy + 3, fx - 4, fy], {fill: i === 1 ? '#F9C22B' : '#FB6B1D', lw: 1});
  }
  for (let i = 0; i < 3; i++) {
    const k = ((t * 3 + i / 3) % 1) * 8;
    line(c, [x + 72 + k, y + 30 + i * 12, x + 78 + k, y + 28 + i * 12], '#FFFFFF', 2);
  }
};

const drawBrake = (c: C, t: number) => {
  ctrlRoom(c, t, 1, 0);
  siren(c, 236, 36, 0.9, t);
  // energy meter (battery)
  const mx = 58;
  rect(c, mx - 30, 150, 60, 130, {fill: '#2E222F', lw: 1.8}, 4);
  rect(c, mx - 10, 142, 20, 10, {fill: '#625565', lw: 1.4}, 2);
  for (let i = 0; i < 6; i++) {
    const on = Math.floor(t * 4) % 2 === 0 || i < 5;
    rect(c, mx - 24, 266 - i * 20, 48, 16, {fill: on ? '#E83B3B' : '#7A1B2E', lw: 1}, 2);
  }
  for (let i = 0; i < 3; i++) ell(c, mx - 16 + i * 16, 296, 5, 5, {fill: Math.sin(t * 12 + i * 2) > 0 ? '#FF3B3B' : '#6E2727', lw: 1.2});
  // lever
  const lx = 206;
  rect(c, lx - 28, 260, 56, 40, {fill: '#625565', lw: 1.8}, 3);
  rect(c, lx - 4, 210, 8, 4, {fill: '#3E3546', stroke: null});
  const jam = t > 22.28 ? Math.sin(t * 38) * 0.06 : 0;
  c.save();
  c.translate(lx, 270);
  c.rotate(-0.55 + jam);
  rect(c, -3, -62, 6, 62, {fill: '#9BABB2', lw: 1.4});
  ell(c, 0, -64, 8, 8, {fill: '#E83B3B', lw: 1.4});
  c.restore();
  // chains + lock = stuck
  if (t > 23.48) {
    for (let i = 0; i < 4; i++) ell(c, lx - 18 + i * 9, 262, 4, 3, {fill: '#9BABB2', lw: 1});
    rect(c, lx + 14, 258, 10, 10, {fill: '#F9C22B', lw: 1.2}, 1);
  }
  const pulling = t > 22.18;
  const lean = pulling ? Math.sin(t * 9) * 0.08 - 0.25 : 0;
  otak(c, pulling ? 168 : 138, 284, 1.3, {expr: pulling ? 'panic' : 'think', armR: pulling ? 2.3 : 0.4, armL: pulling ? 2.1 : 0.3, tilt: lean}, t);
  rect(c, -20, 300, 310, 40, {fill: '#625565', lw: 1.8});
};

// ---------- product ----------
const shield = (c: C, x: number, y: number, s: number) => {
  poly(c, [x, y - 16 * s, x + 14 * s, y - 10 * s, x + 12 * s, y + 6 * s, x, y + 16 * s, x - 12 * s, y + 6 * s, x - 14 * s, y - 10 * s], {fill: '#4D9BE6', lw: 1.8});
  poly(c, [x, y - 11 * s, x + 9 * s, y - 7 * s, x + 8 * s, y + 4 * s, x, y + 11 * s], {fill: '#8FD3FF', stroke: null});
  // smiling tummy
  ell(c, x, y + 1 * s, 6 * s, 5 * s, {fill: '#FDCBB0', lw: 1.2});
  c.beginPath();
  c.arc(x, y + 0.5 * s, 2.6 * s, 0.2 * Math.PI, 0.8 * Math.PI);
  c.strokeStyle = OUT;
  c.lineWidth = 1.2;
  c.stroke();
};
const leaf = (c: C, x: number, y: number, s: number, t: number) => {
  ell(c, x, y, 9 * s, 15 * s, {fill: '#1EBC73', lw: 1.8}, 0.5);
  line(c, [x - 6 * s, y + 10 * s, x + 6 * s, y - 10 * s], '#165A4C', 1.4);
  for (let i = 0; i < 3; i++) {
    const a = t * 3 + i * 2.1;
    c.fillStyle = '#FBFF86';
    const px = x + Math.cos(a) * 16 * s;
    const py = y + Math.sin(a) * 16 * s;
    c.fillRect(px - 1, py - 3, 2, 6);
    c.fillRect(px - 3, py - 1, 6, 2);
  }
};
const sun = (c: C, x: number, y: number, s: number, t: number) => {
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + t * 0.8;
    line(c, [x + Math.cos(a) * 13 * s, y + Math.sin(a) * 13 * s, x + Math.cos(a) * 19 * s, y + Math.sin(a) * 19 * s], '#F79617', 2.4);
  }
  sEll(c, x, y, 11 * s, 11 * s, '#F9C22B', '#F79617', '#FBFF86');
  rect(c, x - 4 * s, y + 12 * s, 8 * s, 0.1, {stroke: null});
};
const bolt = (c: C, x: number, y: number, s: number, t: number) => {
  sEll(c, x, y, 15 * s, 15 * s, '#A884F3', '#6B3E75', '#EAADED');
  poly(c, [x + 2 * s, y - 11 * s, x - 6 * s, y + 1 * s, x, y + 1 * s, x - 3 * s, y + 11 * s, x + 6 * s, y - 2 * s, x, y - 2 * s], {fill: '#FBFF86', lw: 1.3});
  for (let i = 0; i < 3; i++) {
    const k = ((t * 1.5 + i / 3) % 1) * 6;
    c.globalAlpha = 1 - k / 6;
    ell(c, x, y, (16 + k) * s, (16 + k) * s, {stroke: '#A884F3', lw: 1});
    c.globalAlpha = 1;
  }
};
const ICONS: {at: number; x: number; y: number; f: (c: C, x: number, y: number, s: number, t: number) => void}[] = [
  {at: 31.65, x: 46, y: 118, f: (c, x, y, s) => shield(c, x, y, s)},
  {at: 35.75, x: 224, y: 118, f: leaf},
  {at: 37.48, x: 46, y: 290, f: sun},
  {at: 40.37, x: 224, y: 290, f: bolt},
];
const neuron = (c: C, x: number, y: number, r: number, t: number, seed: number) => {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + rr(seed + i) * 0.6;
    const L = r * (2.4 + rr(seed * 3 + i) * 1.6);
    const mx = x + Math.cos(a) * L * 0.55 + Math.sin(a) * r * 0.5;
    const my = y + Math.sin(a) * L * 0.55 - Math.cos(a) * r * 0.5;
    const ex = x + Math.cos(a) * L;
    const ey = y + Math.sin(a) * L;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(mx, my, ex, ey);
    c.strokeStyle = OUT;
    c.lineWidth = 3.4;
    c.stroke();
    c.strokeStyle = '#ED8099';
    c.lineWidth = 1.8;
    c.stroke();
    // signal pulse travelling outwards
    const k = (t * 0.9 + rr(seed + i * 5)) % 1;
    const px = (1 - k) * (1 - k) * x + 2 * (1 - k) * k * mx + k * k * ex;
    const py = (1 - k) * (1 - k) * y + 2 * (1 - k) * k * my + k * k * ey;
    ell(c, px, py, 1.8, 1.8, {fill: '#FBFF86', stroke: null});
  }
  sEll(c, x, y, r, r * 0.9, '#F68181', '#CF657F', '#FDCBB0');
  ell(c, x + r * 0.15, y + r * 0.1, r * 0.38, r * 0.36, {fill: '#A24B6F', lw: 1});
};
const drawProd = (c: C, t: number) => {
  // inside the body: warm organic tissue cavity
  vgrad(c, -100, 600, ['#7A3045', '#A24B6F', '#753C54'], -200, 470);
  ell(c, 135, 230, 150, 210, {fill: 'rgba(237,128,153,0.35)', stroke: null});
  // tissue walls (left + right) with cells
  cellsTex(c, -30, -20, 70, 520, '#CF657F', '#7A3045', '#F68181', 26, 3, 7, 13);
  cellsTex(c, 230, -20, 70, 520, '#CF657F', '#7A3045', '#F68181', 26, 11, 7, 13);
  // blood vessels
  for (const [x0, seed] of [[18, 1], [252, 2]] as [number, number][]) {
    c.beginPath();
    for (let i = 0; i <= 24; i++) {
      const y = -20 + i * 22;
      const x = x0 + Math.sin(i * 0.7 + seed + t * 0.6) * 7;
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.strokeStyle = OUT;
    c.lineWidth = 7;
    c.stroke();
    c.strokeStyle = '#C32454';
    c.lineWidth = 4.4;
    c.stroke();
    for (let i = 0; i < 5; i++) {
      const y = ((i * 110 + t * 40 * (seed === 1 ? 1 : -1)) % 520 + 520) % 520 - 20;
      ell(c, x0 + Math.sin(((y + 20) / 22) * 0.7 + seed + t * 0.6) * 7, y, 2.6, 1.8, {fill: '#E83B3B', lw: 0.8});
    }
  }
  // neurons in the back
  neuron(c, 92, 60, 9, t, 4);
  neuron(c, 190, 200, 7, t, 9);
  neuron(c, 80, 250, 6, t, 15);
  neuron(c, 175, 420, 8, t, 21);
  // floating particles
  for (let i = 0; i < 22; i++) {
    const x = 40 + rr(i) * 190;
    const y = ((rr(i + 7) * 500 - t * 8 * (1 + rr(i + 2))) % 500 + 500) % 500;
    ell(c, x, y, 1.5 + (i % 3), 1.5 + (i % 3), {fill: 'rgba(253,203,176,0.55)', stroke: null});
  }
  // soft membrane platform
  ell(c, 135, 322, 74, 16, {fill: '#831C5D', lw: 1.8});
  rect(c, 61, 318, 148, 20, {fill: '#C32454', stroke: null});
  ell(c, 135, 340, 74, 16, {fill: '#C32454', lw: 1.8});
  ell(c, 135, 318, 74, 16, {fill: '#F04F78', lw: 1.8});
  for (let i = 0; i < 7; i++) ell(c, 85 + i * 17, 318 + Math.sin(i * 2) * 4, 5, 2.4, {fill: '#ED8099', stroke: null});
  sparkles(c, t, 26, '#FFFFFF');
  for (const ic of ICONS) {
    const k = popK(t, ic.at, 0.3);
    if (k <= 0) continue;
    const bob = Math.sin(t * 3 + ic.x) * 2;
    ell(c, ic.x, ic.y + bob, 25 * k, 25 * k, {fill: 'rgba(255,255,255,0.55)', lw: 1.6});
    ic.f(c, ic.x, ic.y + bob, 1.05 * k, t);
  }
};

const drawTimer = (c: C, t: number) => {
  const blue = ss(46.18, 47.18, t);
  ctrlRoom(c, t, 1 - blue, blue);
  if (blue < 0.5) siren(c, 236, 36, 0.9, t);
  // big timer on wall
  const cx = 135;
  const cy = 112;
  ell(c, cx, cy, 52, 52, {fill: '#FFFFFF', lw: 2.4});
  ell(c, cx, cy, 46, 46, {fill: '#F4F4F4', stroke: '#2E222F', lw: 1.2});
  const p = ss(43.48, 47.78, t);
  c.beginPath();
  c.moveTo(cx, cy);
  c.arc(cx, cy, 44, -Math.PI / 2 + Math.PI, -Math.PI / 2 + Math.PI + p * Math.PI * 1.5);
  c.closePath();
  c.fillStyle = blue > 0.5 ? '#8FD3FF' : '#F9C22B';
  c.fill();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(c, [cx + Math.cos(a) * 38, cy + Math.sin(a) * 38, cx + Math.cos(a) * 44, cy + Math.sin(a) * 44], OUT, 1.6);
  }
  const a = -Math.PI / 2 + Math.PI + p * Math.PI * 1.5;
  line(c, [cx, cy, cx + Math.cos(a) * 36, cy + Math.sin(a) * 36], '#E83B3B', 2.6);
  ell(c, cx, cy, 4, 4, {fill: OUT, stroke: null});
  rect(c, cx - 8, cy - 64, 16, 10, {fill: '#9BABB2', lw: 1.4}, 2);
  // otak yawns then sleeps under a blanket
  const yawn = ss(45.48, 45.88, t) * (1 - ss(46.58, 46.88, t));
  const asleep = t > 46.78;
  otak(c, 120, 282, 1.5, {expr: asleep ? 'sleep' : yawn > 0.2 ? 'sleep' : 'think', yawn: asleep ? 0 : yawn, armL: yawn > 0.2 ? 2.8 : 0.3, armR: yawn > 0.2 ? 2.8 : 0.3}, t);
  const bk = ss(46.58, 47.08, t);
  if (bk > 0) {
    const top = 304 - bk * 10;
    c.beginPath();
    c.moveTo(70, 306);
    c.quadraticCurveTo(120, top - 4, 170, 306);
    c.closePath();
    c.fillStyle = '#4D65B4';
    c.fill();
    c.strokeStyle = OUT;
    c.lineWidth = 1.8;
    c.stroke();
    rect(c, 84, top - 1, 72, 5, {fill: '#8FD3FF', lw: 1.2}, 2);
  }
  console_(c, t, 0, blue > 0.5 ? 'STANDBY' : 'REPLAY');
  if (asleep) zzz(c, 150, 240, t);
};

const drawKlinik = (c: C, t: number) => {
  const u = t - T.klinik;
  c.save();
  cam(c, 135, 250 + u * 4, 1 + 0.15 * ss(0, 5.3, u));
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

const drawCta = (c: C, t: number) => {
  drawBed(c, t, true);
  // nightstand glow + bag
  const k = popK(t, 55.93, 0.3);
  if (k > 0) {
    const bounce = t > 56.53 ? Math.abs(Math.sin((t - 56.53) * 9)) * 9 * Math.exp(-(t - 56.53) * 1.2) : Math.abs(Math.sin(t * 4)) * 2;
    c.save();
    c.translate(212, 372 - bounce);
    c.scale(k, k);
    bag(c, 0, 0, 1.2);
    c.restore();
    const ay = 324 + Math.sin(t * 8) * 3;
    poly(c, [207, ay - 14, 217, ay - 14, 217, ay - 2, 224, ay - 2, 212, ay + 9, 200, ay - 2, 207, ay - 2], {fill: '#FFD23F', lw: 1.4});
  }
};

// ---------- HTML overlays ----------
const POPS = [
  {at: 9.25, text: 'BELI ELRAH KE ESR?', sub: 'tengah fikir dalam-dalam', x: 60, y: 300, col: '#C32454', rot: -3},
  {at: 10.71, text: 'JANDA SEBELAH', sub: 'kenapa teringat sekarang?', x: 330, y: 500, col: '#2E6FC8', rot: 2},
  {at: 11.96, text: 'TITIK TERENDAH', sub: 'memori lama.exe', x: 80, y: 700, col: '#6B3E75', rot: -2},
  {at: 13.39, text: 'ESOK MAKAN APA?', sub: 'soalan penting sangat', x: 340, y: 900, col: '#3E9A3A', rot: 2},
]
const Popups: React.FC = () => {
  const t = useT();
  if (t < 9.2 || t >= T.shout) return null;
  return (
    <>
      {POPS.map((p, i) => {
        const k = popK(t, p.at, 0.22);
        if (k <= 0) return null;
        return (
          <div key={i} style={{position: 'absolute', left: p.x, top: p.y, width: 640, transform: `rotate(${p.rot}deg) scale(${k})`, transformOrigin: '50% 50%', background: '#C7DCD0', border: `6px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`}}>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: p.col, padding: '6px 16px', borderBottom: `6px solid ${INK}`}}>
              <span style={{fontFamily: F_PIX, fontWeight: 700, fontSize: 30, color: '#fff', textShadow: `0 3px 0 ${INK}`}}>REPLAY.EXE</span>
              <span style={{display: 'flex', gap: 8}}>
                {['_', '□', 'X'].map((s) => (
                  <span key={s} style={{width: 34, height: 30, background: '#C7DCD0', border: `4px solid ${INK}`, fontFamily: F_PIX, fontWeight: 700, fontSize: 22, lineHeight: '22px', textAlign: 'center', color: INK}}>{s}</span>
                ))}
              </span>
            </div>
            <div style={{padding: '16px 24px 20px', display: 'flex', alignItems: 'center', gap: 20}}>
              <svg width={64} height={64} viewBox="0 0 20 20">
                <polygon points="10,2 19,18 1,18" fill="#FFD23F" stroke={INK} strokeWidth={1.6} />
                <rect x={9} y={7} width={2} height={6} fill={INK} />
                <rect x={9} y={14.5} width={2} height={2} fill={INK} />
              </svg>
              <div>
                <div style={{fontFamily: F_PIX, fontWeight: 700, fontSize: 54, color: INK, lineHeight: 1.05}}>{p.text}</div>
                <div style={{fontFamily: F_PIX, fontWeight: 700, fontSize: 28, color: '#625565'}}>{p.sub}</div>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
};

const Dialog: React.FC = () => {
  const t = useT();
  if (t < T.shout || t >= T.brake) return null;
  const text = 'OTAK! BOLEH DIAM TAK? ESOK AKU KERJA!';
  const n = Math.min(text.length, Math.floor((t - T.shout) * 16) + 1);
  const k = popK(t, T.shout, 0.2);
  return (
    <>
      <div style={{position: 'absolute', left: 64, top: 404, transform: `scale(${k})`, background: '#C32454', border: `6px solid ${INK}`, padding: '2px 18px', fontFamily: F_PIX, fontWeight: 700, fontSize: 36, color: '#fff', textShadow: `0 4px 0 ${INK}`}}>AKU</div>
      <div style={{position: 'absolute', left: 40, top: 480, width: 760, minHeight: 130, transform: `scale(${k})`, transformOrigin: '0 50%', background: '#323353', border: '8px solid #FFFFFF', outline: `6px solid ${INK}`, borderRadius: 8, padding: '20px 30px', fontFamily: F_PIX, fontWeight: 700, fontSize: 58, lineHeight: 1.1, color: '#FFFFFF', textShadow: `0 6px 0 ${INK}`}}>
        {text.slice(0, n)}
        {Math.floor(t * 3) % 2 === 0 && <span style={{color: YEL}}>▼</span>}
      </div>
    </>
  );
};

const Bottle: React.FC = () => {
  const t = useT();
  let L: {x: number; top: number; w: number; at: number} | null = null;
  if (t >= T.prod && t < T.timer) L = {x: 540, top: 590, w: 330, at: 25.53};
  if (t >= T.cta) L = {x: 210, top: 1050, w: 190, at: T.cta + 0.3};
  if (!L) return null;
  const k = popK(t, L.at, 0.35);
  if (k <= 0) return null;
  const bob = Math.sin((t - L.at) * 2.2) * 8;
  return <Img src={staticFile('magnesium5/nhf.png')} style={{position: 'absolute', left: L.x - L.w / 2, top: L.top + bob, width: L.w, transform: `scale(${k})`, transformOrigin: '50% 100%', filter: 'drop-shadow(0 16px 0 rgba(26,20,32,0.3))'}} />;
};

const BagLabel: React.FC = () => {
  const t = Math.floor(useT() * 12) / 12;
  if (t < 55.93) return null;
  const k = popK(t, 55.93);
  const bounce = t > 56.53 ? Math.abs(Math.sin((t - 56.53) * 9)) * 9 * Math.exp(-(t - 56.53) * 1.2) : Math.abs(Math.sin(t * 4)) * 2;
  return <div style={{position: 'absolute', left: 848, top: (372 - bounce + 4 * 1.2 * k) * 4, transform: `translate(-50%,-50%) scale(${k})`, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 52, color: '#fff', WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 2}}>BELI</div>;
};

// ---------- camera ----------
type CK = [number, number, number, number, number?];
const CAM: CK[] = [
  [0, 540, 1000, 1.0, 0],
  [0.4, 540, 960, 1.45, 2.6],
  [3.3, 540, 820, 2.4, 0.4],
  [T.dive, 540, 960, 1.0, 0],
  [T.ctrl, 540, 960, 1.35, 0],
  [T.ctrl + 0.1, 540, 960, 1.0, 1.4],
  [8.18, 620, 1150, 1.3, 0.3],
  [9.28, 540, 960, 1.0, 0.5],
  [T.shout, 540, 960, 1.0, 0],
  [T.brake, 260, 900, 1.55, 0],
  [18.78, 280, 880, 1.45, 3.0],
  [22.28, 760, 1020, 1.45, 1.2],
  [T.prod, 540, 960, 1, 0],
  [T.timer, 540, 900, 1.3, 0],
  [43.58, 540, 960, 1.0, 4.4],
  [T.klinik, 540, 960, 1, 0],
  [T.cta, 540, 960, 1, 0],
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
  return <div style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${540 + dx}px,${960 + dy}px) scale(${z * 1.012}) translate(${-x}px,${-y}px)`}}>{children}</div>;
};
const SHAKES: [number, number, number][] = [[0.4, 10, 0.4], [8.25, 12, 0.4], [9.25, 9, 0.3], [10.71, 9, 0.3], [11.96, 9, 0.3], [13.39, 9, 0.3], [T.shout, 16, 0.6], [23.48, 10, 0.4], [25.53, 8, 0.35]];
const ShakeWrap: React.FC<{children: React.ReactNode}> = ({children}) => {
  const t = useT();
  let dx = 0;
  let dy = 0;
  for (const [at, amp, dur] of SHAKES) {
    const u = (t - at) / dur;
    if (u > 0 && u < 1) {
      dx += Math.sin(t * 90) * amp * (1 - u);
      dy += Math.cos(t * 77) * amp * 0.6 * (1 - u);
    }
  }
  return <div style={{position: 'absolute', inset: 0, transform: `translate(${Math.round(dx / 4) * 4}px,${Math.round(dy / 4) * 4}px)`}}>{children}</div>;
};

const Scanlines: React.FC<{from: number; to: number}> = ({from, to}) => {
  const t = useT();
  if (t < from || t > to) return null;
  const jit = Math.round(Math.sin(t * 40) * 6);
  return (
    <>
      <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 4px, transparent 4px 10px)', mixBlendMode: 'multiply'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: ((t * 900) % 2200) - 200, height: 60, background: 'rgba(255,255,255,0.18)', transform: `translateX(${jit}px)`}} />
    </>
  );
};

const Scene: React.FC = () => {
  const t = Math.floor(useT() * 12) / 12;
  const draw = (c: C) => {
    if (t < T.dive) drawBed(c, t, false);
    else if (t < T.ctrl) drawDive(c, t);
    else if (t < T.shout) drawCtrl(c, t);
    else if (t < T.brake) drawShout(c, t);
    else if (t < T.prod) drawBrake(c, t);
    else if (t < T.timer) drawProd(c, t);
    else if (t < T.klinik) drawTimer(c, t);
    else if (t < T.cta) drawKlinik(c, t);
    else drawCta(c, t);
  };
  return <Pix draw={draw} dither={46} />;
};

const SFX: [string, number, number, number?][] = [
  ['ding', 0.4, 0.4, 1.2],
  ['rewind', 3.35, 0.35, 1.3],
  ['bubbles', 3.75, 0.3, 1.5],
  ['arcade', 8.25, 0.3, 1.2],
  ['pop', 9.25, 0.4],
  ['pop', 10.71, 0.4],
  ['pop', 11.96, 0.4],
  ['pop', 13.39, 0.4],
  ['horn', T.shout, 0.3, 1.4],
  ['siren', 18.58, 0.12, 1.4],
  ['stamp', 23.48, 0.4, 0.9],
  ['sparkle', 25.53, 0.35, 1.6],
  ['pop', 31.65, 0.4],
  ['pop', 35.75, 0.4],
  ['pop', 37.48, 0.4],
  ['pop', 40.37, 0.4],
  ['bubbles', 46.58, 0.35],
  ['pop', 56.53, 0.55],
];

export const Magnesium5Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const {fps} = useVideoConfig();
  const capY = (tt: number) => (tt >= T.cta ? 700 : tt >= T.shout && tt < T.brake ? 1400 : 1330);
  return (
    <AbsoluteFill style={{background: INK}}>
      <ShakeWrap>
        <CamWrap>
          <Scene />
          <Bottle />
          <BagLabel />
          <NameTag text="BRADER OTAK" at={5.98} to={8.18} x={480} y={880} />
          <Badge text="OTAK: 100% AKTIF" at={18.58} to={T.prod} x={232} y={530} color="red" icon="alert" size={30} />
          <Badge text="BREK / OFF" at={22.38} to={T.prod} x={826} y={1240} color="navy" size={34} />
          <Badge text="TERSEKAT!" at={23.48} to={T.prod} x={700} y={700} color="red" icon="no" size={36} rot={-4} />
          <Badge text="MOD STANDBY" at={26.78} to={T.timer} x={540} y={400} color="navy" size={42} />
          <Badge text="ALBION® MAGNESIUM" at={31.65} to={T.timer} x={190} y={600} color="blue" size={28} />
          <Badge text="L-THEANINE" at={35.75} to={T.timer} x={895} y={600} color="green" size={32} />
          <Badge text="VITAMIN D3" at={37.48} to={T.timer} x={190} y={1270} color="red" size={32} />
          <Badge text="VITAMIN B6" at={40.37} to={T.timer} x={895} y={1270} color="pink" size={32} />
          <Badge text="30–90 MIN" at={43.48} to={46.58} x={540} y={700} color="red" size={50} />
          <Badge text="MODE: STANDBY" at={46.68} to={T.klinik} x={540} y={700} color="blue" icon="check" size={40} />
          <Badge text="BUAH PINGGANG" at={49.58} to={T.cta} x={330} y={1010} color="red" icon="alert" size={36} rot={-3} />
          <Badge text="JANTUNG TAK SEKATA" at={50.52} to={T.cta} x={700} y={1100} color="red" icon="alert" size={34} rot={3} />
          <Badge text="AMBIL UBAT" at={52.06} to={T.cta} x={360} y={1190} color="red" icon="alert" size={36} rot={-2} />
          <Badge text="TANYA DOKTOR" at={52.88} to={T.cta} x={540} y={1490} color="blue" icon="check" size={46} />
          <ZoomBracket at={3.35} x={540} y={820} w={300} dur={0.5} />
        </CamWrap>
        <Popups />
        <Dialog />
        <Scanlines from={T.ctrl} to={T.ctrl + 0.9} />
        <Flash at={T.ctrl} dur={0.15} max={0.7} />
        <Flash at={25.53} dur={0.15} max={0.4} />
        <Burst at={25.58} x={540} y={900} />
      </ShakeWrap>
      <Hud kind="ff" label="ZOOM IN" from={3.3} to={T.ctrl} />
      <DiveLabels />
      <Caption1 phrases={PHRASES} y={capY} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('magnesium5/voice.mp3')} />
      {SFX.map(([s, a, v, len], i) => (
        <Sequence key={i} from={Math.round(a * fps)}>
          <Audio src={staticFile(`magnesium5/sfx/${s}.mp3`)} volume={(fr) => v * Math.min(1, Math.max(0, ((len ?? 2) * fps - fr) / 8))} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
