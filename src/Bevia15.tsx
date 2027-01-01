// Bevia15 — Blueprint Mythbuster: "Peluh = bau badan? MITOS."
// Product: BE'VIA Natural Deodorant 100ML (5 variants). Claims only from the label / user's script.
import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import caps from './captions-bevia15.json';
import {AmirProps, INK} from './g11/Amir';
import {Env, EnvK} from './g11/env11';
import {Blueprint, Caption11, CapWord, CheckRow, GRN, Grain, Label, Pop, RED, Tag, Warn, YEL} from './g11/ui11';
import {A, APit, Mist, Spec} from './GoSmell11';
import {Handle3} from './s3/ui3';

export const BEVIA15_S = 56.0;
const W = caps as CapWord[];
const wt = (line: number, word: string, n = 0) => {
  const m = W.filter((w) => w.line === line && w.text.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(word.toLowerCase()));
  return (m[n] ?? m[0] ?? W.find((w) => w.line === line)!).start;
};
const ls = (line: number) => W.find((w) => w.line === line)!.start;
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (k: number) => k * k * (3 - 2 * k);
const eo = (k: number) => 1 - Math.pow(1 - k, 3);
const ODOR = '#F2C94C';
const ZAK: Partial<AmirProps> = {hair: 'spiky', skinTone: '#A86E44', bottom: 'slack', seed: 21};

/* real BE'VIA packshot (user's photos, cut out) */
const BAR = 1626 / 461;
const BB: React.FC<{k?: string; x: number; y: number; h: number; t: number; float?: boolean; o?: number; glow?: boolean}> = ({k = 'original', x, y, h, t, float = true, o = 1, glow = true}) => {
  const fy = float ? Math.sin(t * 2.2) * 8 : 0;
  return (
    <div style={{position: 'absolute', left: x - h / BAR / 2, top: y - h / 2 + fy, opacity: o}}>
      <div style={{position: 'absolute', left: '6%', right: '6%', bottom: -22 - fy, height: 30, borderRadius: '50%', background: 'rgba(5,15,40,0.5)', filter: 'blur(6px)'}} />
      <Img src={staticFile(`bevia14/${k}.png`)} style={{height: h, width: h / BAR, filter: glow ? `drop-shadow(5px 0 0 ${INK}) drop-shadow(-5px 0 0 ${INK}) drop-shadow(0 5px 0 ${INK}) drop-shadow(0 -5px 0 ${INK}) drop-shadow(10px 12px 0 rgba(20,22,28,0.85))` : undefined}} />
    </div>
  );
};

/* rubber stamp slam */
const Stamp: React.FC<{t: number; at: number; text: string; color: string; x: number; y: number; size?: number; rot?: number; k2?: number}> = ({t, at, text, color, x, y, size = 150, rot = -10, k2 = 1}) => {
  if (t < at) return null;
  const k = lin(t, at, at + 0.16);
  const s = (2.4 - 1.4 * eo(k)) * k2;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: Math.min(1, k * 3)}}>
      <div style={{border: `${size * 0.09}px solid ${color}`, borderRadius: size * 0.16, padding: `${size * 0.05}px ${size * 0.22}px`, fontFamily: 'Montserrat', fontWeight: 900, fontSize: size, lineHeight: 1.05, color, letterSpacing: 6, background: 'rgba(255,255,255,0.9)', boxShadow: `0 0 0 ${size * 0.04}px rgba(255,255,255,0.9)`, whiteSpace: 'pre', textAlign: 'center'}}>{text}</div>
    </div>
  );
};

/* header title */
const Title: React.FC<{t: number; at: number; text: string; y?: number; size?: number; color?: string}> = ({t, at, text, y = 330, size = 88, color = '#FFFFFF'}) =>
  t < at ? null : (
    <div style={{position: 'absolute', left: 40, right: 40, top: y, textAlign: 'center', transform: `scale(${0.85 + 0.15 * eo(lin(t, at, at + 0.25))})`, fontFamily: 'Montserrat', fontWeight: 900, fontSize: size, lineHeight: 1.08, color, WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke', textShadow: `0 8px 0 rgba(10,14,30,0.55)`}}>{text}</div>
  );

/* sweat drop icon */
const Drop: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#BFE6FF'}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -40 C 18 -14 30 4 30 20 A 30 30 0 0 1 -30 20 C -30 4 -18 -14 0 -40 Z" fill={c} stroke={INK} strokeWidth={6 / s} />
);

/* wavy odour lines */
const Odor: React.FC<{x: number; y: number; k: number; t: number; s?: number; c?: string}> = ({x, y, k, t, s = 1, c = ODOR}) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={k}>
      {[-50, 0, 50].map((dx, i) => {
        const u = (t * 0.8 + i * 0.33) % 1;
        return <path key={i} d={`M${dx} ${20 - u * 60} q 18 -25 0 -50 q -18 -25 0 -50 q 18 -25 0 -50`} fill="none" stroke={c} strokeWidth={12} strokeLinecap="round" opacity={Math.min(1, (1 - u) * 2.5)} />;
      })}
    </g>
  );

/* cute bacteria */
const Bug: React.FC<{x: number; y: number; s?: number; t: number; i: number}> = ({x, y, s = 1, t, i}) => (
  <g transform={`translate(${x + Math.sin(t * 3 + i) * 8} ${y + Math.cos(t * 2.6 + i) * 6}) scale(${s}) rotate(${Math.sin(t * 2 + i) * 10})`}>
    {Array.from({length: 8}, (_, j) => <line key={j} x1={0} y1={0} x2={Math.cos(j * 0.785) * 52} y2={Math.sin(j * 0.785) * 40} stroke={INK} strokeWidth={5} />)}
    <ellipse rx={44} ry={32} fill="#7BC96F" stroke={INK} strokeWidth={6} />
    <circle cx={-14} cy={-6} r={7} fill={INK} />
    <circle cx={14} cy={-6} r={7} fill={INK} />
    <path d="M-14 12 q 14 10 28 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

/* blueprint skin cross-section: sweat gland → pore → droplet; bacteria meet it → odour */
const Skin: React.FC<{t: number}> = ({t}) => {
  const drop = eo(lin(t, wt(2, 'peluh') - 0.3, wt(2, 'air')));
  const bug = eo(lin(t, wt(2, 'bakteria') - 0.1, wt(2, 'bakteria') + 0.4));
  const meet = ease(lin(t, wt(2, 'urai'), wt(2, 'urai') + 0.6));
  const odor = lin(t, wt(2, 'urai') + 0.4, wt(2, 'urai') + 0.9);
  const dx = 540, dy = 760 - 90 * drop;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {/* layers */}
      <path d="M40 820 Q 270 790 540 820 T 1040 820 L 1040 1340 L 40 1340 Z" fill="#F4C7B0" stroke={INK} strokeWidth={10} />
      <path d="M40 900 Q 270 870 540 900 T 1040 900 L 1040 1340 L 40 1340 Z" fill="#E9A78C" stroke={INK} strokeWidth={6} />
      <path d="M40 1180 Q 300 1160 540 1185 T 1040 1180 L 1040 1340 L 40 1340 Z" fill="#F7E3A8" stroke={INK} strokeWidth={6} />
      {[120, 260, 380, 700, 860, 980].map((x, i) => (
        <path key={i} d={`M${x} 820 q ${i % 2 ? 12 : -12} -70 ${i % 2 ? -10 : 10} -150`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      ))}
      {/* sweat gland coil + duct */}
      <path d="M540 820 L 540 1040" stroke="#8FD0F5" strokeWidth={22} />
      <path d="M540 820 L 540 1040" stroke={INK} strokeWidth={4} strokeDasharray="1 0" opacity={0.2} />
      <path d="M540 1040 c -70 0 -70 60 0 60 c 70 0 70 60 0 60 c -70 0 -70 -60 0 -60" fill="none" stroke="#5AB4E6" strokeWidth={22} strokeLinecap="round" />
      <path d="M540 1040 c -70 0 -70 60 0 60 c 70 0 70 60 0 60 c -70 0 -70 -60 0 -60" fill="none" stroke={INK} strokeWidth={4} opacity={0.5} />
      {/* rising droplets inside duct */}
      {Array.from({length: 4}, (_, i) => {
        const u = (t * 0.9 + i / 4) % 1;
        return <circle key={i} cx={540} cy={1040 - u * 210} r={7} fill="#FFFFFF" opacity={0.9} />;
      })}
      {/* droplet at the pore */}
      {drop > 0 && <Drop x={dx} y={dy} s={0.6 + 1.4 * drop} />}
      {/* bacteria crowd in */}
      {bug > 0 && [[-300, -40], [-210, 40], [300, -30], [220, 50]].map(([ox, oy], i) => <Bug key={i} x={dx + ox * (1 - 0.55 * meet)} y={790 + oy} s={0.85 * bug} t={t} i={i} />)}
      <Odor x={dx} y={dy - 110} k={odor} t={t} s={1.4} />
      {/* layer labels */}
      <g fontFamily="Montserrat" fontWeight={900} fontSize={26} fill="#FFFFFF" opacity={0.85}>
        <text x={60} y={1385}>KERATAN RENTAS KULIT · ILUSTRASI</text>
      </g>
    </svg>
  );
};

/* full-width first beat: daily harsh spray → armpit turns red & sore, calendar flips */
const Harsh: React.FC<{t: number}> = ({t}) => {
  const k = eo(lin(t, ls(3), ls(3) + 0.3));
  const sore = lin(t, wt(3, 'pedih') - 0.3, wt(3, 'kering'));
  const day = Math.min(7, 1 + Math.floor(Math.max(0, t - wt(3, 'setiap')) * 3.2));
  const sprays = [0, 0.8, 1.6, 2.4, 3.2].map((d) => wt(3, 'sembur') + d);
  return (
    <div style={{position: 'absolute', left: 35, top: 470, width: 1010, height: 860, transform: `translateY(${(1 - k) * 1200}px)`, borderRadius: 28, border: `8px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: -35, top: -470, width: 1080, height: 1920}}>
        <Blueprint set="none" t={t} />
        <A x={200} y={640} w={680} {...ZAK} outfit="singlet" expr={sore > 0.3 ? 'disgust' : 'worry'} turn={0.2} tilt={4} poses={[{t: 0, h: 'armUp'}, {t: wt(3, 'sembur') - 0.1, h: 'spray'}]} prop="deo" shadow={false} />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          {sore > 0 && (
            <g opacity={sore}>
              <ellipse cx={412} cy={990} rx={62} ry={72} fill={RED} opacity={0.55} />
              {[[330, 950], [400, 900], [470, 960], [360, 1050]].map(([x, y], i) => <path key={i} d={`M${x - 30} ${y} l 15 -14 l 15 14 l 15 -14 l 15 14`} stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round" />)}
            </g>
          )}
        </svg>
        {sprays.map((a, i) => (t < wt(3, 'tapi') ? <Mist key={i} t={t} at={a} x={470} y={1000} dir={-1} dur={0.45} n={16} color="#E8F1FF" /> : null))}
      </div>
      {/* calendar */}
      <div style={{position: 'absolute', right: 30, top: 30}}>
        <Pop at={wt(3, 'setiap')}>
          <div style={{width: 190, background: '#FFFFFF', border: `7px solid ${INK}`, borderRadius: 18, boxShadow: `7px 7px 0 ${INK}`, overflow: 'hidden', textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900}}>
            <div style={{background: RED, color: '#FFFFFF', fontSize: 30, padding: '4px 0'}}>HARI</div>
            <div style={{fontSize: 110, color: INK, lineHeight: 1.1}}>{day}</div>
          </div>
        </Pop>
      </div>
      <div style={{position: 'absolute', left: 30, top: 30}}>
        <Pop at={wt(3, 'formula')}>
          <div style={{background: RED, color: '#FFFFFF', border: `6px solid ${INK}`, borderRadius: 12, padding: '6px 16px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 44, boxShadow: `6px 6px 0 ${INK}`}}>ALKOHOL KERAS</div>
        </Pop>
      </div>
      <div style={{position: 'absolute', right: 40, bottom: 40}}>
        <Pop at={wt(3, 'pedih')}>
          <div style={{background: '#FFFFFF', color: RED, border: `6px solid ${INK}`, borderRadius: 12, padding: '6px 16px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 48, boxShadow: `6px 6px 0 ${INK}`}}>PEDIH + KERING</div>
        </Pop>
      </div>
    </div>
  );
};

/* split panels: harsh alcohol spray → red sore skin | fast clock → odour returns */
const Split: React.FC<{t: number}> = ({t}) => {
  const inL = eo(lin(t, ls(3), ls(3) + 0.3));
  const inR = eo(lin(t, wt(3, 'tapi') - 0.25, wt(3, 'tapi') + 0.1));
  const sore = lin(t, wt(3, 'pedih') - 0.2, wt(3, 'kering'));
  const spin = Math.max(0, t - wt(3, 'tapi'));
  const back = lin(t, wt(3, 'datang'), wt(3, 'beberapa'));
  const panel = (k: number, x: number): React.CSSProperties => ({position: 'absolute', left: x, top: 470, width: 490, height: 860, transform: `translateY(${(1 - k) * 1200}px)`, opacity: k > 0.001 ? 1 : 0, borderRadius: 28, border: `8px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, overflow: 'hidden', background: '#1B4684'});
  return (
    <>
      <div style={panel(inL, 35)}>
        <svg width={490} height={860}>
          {/* skin patch */}
          <path d="M20 560 Q 245 520 470 560 L 470 840 L 20 840 Z" fill={`rgb(${244 - 20 * sore},${199 - 110 * sore},${176 - 110 * sore})`} stroke={INK} strokeWidth={8} />
          {sore > 0 && [[120, 620], [240, 600], [360, 630], [180, 700], [310, 700]].map(([x, y], i) => <path key={i} d={`M${x - 30} ${y} l 15 -14 l 15 14 l 15 -14 l 15 14`} stroke={RED} strokeWidth={7} fill="none" strokeLinecap="round" opacity={sore} />)}
          {/* harsh spray can */}
          <g transform={`translate(150 ${170 + Math.sin(t * 30) * (t < wt(3, 'beralkohol') + 1 ? 3 : 0)}) rotate(20)`}>
            <rect x={-55} y={0} width={110} height={230} rx={18} fill="#C9D2DC" stroke={INK} strokeWidth={8} />
            <rect x={-30} y={-40} width={60} height={44} rx={8} fill={RED} stroke={INK} strokeWidth={7} />
            <rect x={-55} y={70} width={110} height={70} fill={RED} stroke={INK} strokeWidth={6} />
            <text x={0} y={116} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={30} fill="#FFFFFF">ALC</text>
          </g>
          {t > wt(3, 'sembur') && Array.from({length: 18}, (_, i) => {
            const u = ((t - wt(3, 'sembur')) * 1.6 + i / 18) % 1;
            return <circle key={i} cx={230 + u * 180 + Math.sin(i * 7) * 30 * u} cy={150 + u * 360 + Math.cos(i * 5) * 40 * u} r={5 + 6 * u} fill="#E8F1FF" opacity={0.8 * (1 - u)} />;
          })}
        </svg>
        <div style={{position: 'absolute', left: 0, right: 0, top: 24, display: 'flex', justifyContent: 'center'}}>
          <Pop at={wt(3, 'formula')}>
            <div style={{background: RED, color: '#FFFFFF', border: `6px solid ${INK}`, borderRadius: 12, padding: '6px 16px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 38}}>ALKOHOL KERAS</div>
          </Pop>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 30, display: 'flex', justifyContent: 'center'}}>
          <Pop at={wt(3, 'pedih')}>
            <div style={{background: '#FFFFFF', color: RED, border: `6px solid ${INK}`, borderRadius: 12, padding: '6px 14px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 34, whiteSpace: 'nowrap'}}>PEDIH + KERING</div>
          </Pop>
        </div>
      </div>
      <div style={panel(inR, 555)}>
        <svg width={490} height={860}>
          <g transform="translate(245 330)">
            <circle r={150} fill="#FFFFFF" stroke={INK} strokeWidth={10} />
            {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-128} x2={0} y2={-110} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
            <line x1={0} y1={0} x2={0} y2={-70} stroke={INK} strokeWidth={12} strokeLinecap="round" transform={`rotate(${spin * 180})`} />
            <line x1={0} y1={0} x2={0} y2={-110} stroke={RED} strokeWidth={7} strokeLinecap="round" transform={`rotate(${spin * 1500})`} />
            <circle r={12} fill={INK} />
          </g>
          {spin > 0 && <path d="M60 330 a 185 185 0 0 1 60 -140" stroke="#FFFFFF" strokeWidth={8} fill="none" strokeDasharray="14 12" opacity={0.7} />}
          <Odor x={245} y={700} k={back} t={t} s={1.3} />
        </svg>
        <div style={{position: 'absolute', left: 0, right: 0, top: 24, display: 'flex', justifyContent: 'center'}}>
          <Pop at={wt(3, 'tapi')}>
            <div style={{background: YEL, color: INK, border: `6px solid ${INK}`, borderRadius: 12, padding: '6px 16px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 38}}>BEBERAPA JAM</div>
          </Pop>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 30, display: 'flex', justifyContent: 'center'}}>
          <Pop at={wt(3, 'datang')}>
            <div style={{background: ODOR, color: INK, border: `6px solid ${INK}`, borderRadius: 12, padding: '6px 14px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 34, whiteSpace: 'nowrap'}}>BAU DATANG BALIK</div>
          </Pop>
        </div>
      </div>
    </>
  );
};

/* ---------------- timeline ---------------- */
const L = {hook: 0, salah: ls(1), skin: ls(2), split: ls(3), sol: ls(4), bev: wt(4, 'bevia'), fresh: ls(5), lima: wt(5, 'dan', 0), end: ls(6)};
const VAR: [string, string, number][] = [
  ['original', 'ORIGINAL', wt(5, 'original')],
  ['gentlemen', 'GENTLEMEN', wt(5, 'gentlemen')],
  ['bloom', 'BLOOM', wt(5, 'bloom')],
  ['berries', 'BERRIES', wt(5, 'berries')],
  ['woody', 'WOODY FRESH', wt(5, 'woody')],
];
const Row: React.FC<{t: number; at?: number; y: number; h: number; names?: boolean}> = ({t, at, y, h, names}) => (
  <>
    {VAR.map(([k, name, a], i) => {
      const x = 540 + (i - 2) * 200;
      const p = at ?? a;
      const act = at === undefined && t >= a && (i === 4 || t < VAR[i + 1][2]);
      const k1 = eo(lin(t, p - 0.1, p + 0.2));
      return (
        <React.Fragment key={k}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${act ? 1.08 : 1})`, transformOrigin: `${x}px ${y + h / 2}px`, opacity: at === undefined && t < p - 0.1 ? 0.25 : 1}}>
            <BB k={k} x={x} y={y - (1 - k1) * 60 * (at === undefined ? 1 : 0)} h={h} t={t + i * 0.7} />
          </div>
          {names && (
            <div style={{position: 'absolute', left: x - 100, width: 200, top: y + h / 2 + 40, textAlign: 'center', opacity: k1, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 27, lineHeight: 1.1, color: act ? YEL : '#FFFFFF', WebkitTextStroke: `7px ${INK}`, paintOrder: 'stroke'}}>{name}</div>
          )}
        </React.Fragment>
      );
    })}
  </>
);

type Cam = {s: number; x: number; y: number};
type Sc = {from: number; env: EnvK | 'none'; set?: string; dark?: boolean; cam?: (u: number, t: number) => Partial<Cam>; render: (t: number) => React.ReactNode; hud?: (t: number) => React.ReactNode};

const SC: Sc[] = [
  /* 0 — hook: Zack sweating, red warning; PELUH = BAU BADAN? */
  {
    from: L.hook,
    env: 'none',
    set: 'home',
    cam: (u) => ({s: 1.0 + 0.08 * ease(u)}),
    render: (t) => (
      <>
        <A x={190} y={560} w={700} {...ZAK} outfit="singlet" expr="worry" turn={0.2} tilt={4} poses={[{t: 0, h: 'armUp'}, {t: wt(0, 'sumbat') - 0.1, h: 'scratch'}, {t: wt(0, 'sembur') - 0.1, h: 'spray'}]} sweat={1} hot={1} stink={lin(t, wt(0, 'bau'), wt(0, 'bau') + 0.5)} prop={t > wt(0, 'sembur') - 0.1 ? 'deo' : 'none'} talk />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          {[[180, 760], [900, 820], [150, 1000], [930, 1060]].map(([x, y], i) => {
            const k = eo(lin(t, wt(0, 'peluh') + i * 0.12, wt(0, 'peluh') + i * 0.12 + 0.3));
            return k > 0 ? <Drop key={i} x={x} y={y + Math.sin(t * 3 + i) * 10} s={1.3 * k} /> : null;
          })}
        </svg>
      </>
    ),
    hud: (t) => (
      <>
        <Title t={t} at={0} text={'PELUH = BAU BADAN?'} />
        <Warn at={wt(0, 'peluh')} x={880} y={620} s={0.7} />
        <Tag at={wt(0, 'sumbat')} text="SUMBAT LIANG PELUH?" x={330} y={1300} bg="#FFFFFF" rot={-4} size={40} />
        <Tag at={wt(0, 'alkohol')} text="PENUH ALKOHOL?" x={760} y={1380} bg={RED} color="#FFFFFF" rot={4} size={40} />
      </>
    ),
  },
  /* 1 — MITOS stamp slams on the title; FAKTA: sweat has no smell */
  {
    from: L.salah,
    env: 'none',
    set: 'home',
    cam: (u, t) => {
      const sh = t - L.salah < 0.35 ? (1 - (t - L.salah) / 0.35) * 12 : 0;
      return {s: 1.08 - 0.12 * eo(u), x: Math.sin(t * 70) * sh, y: Math.cos(t * 60) * sh};
    },
    render: (t) => <A x={240} y={760} w={600} {...ZAK} outfit="singlet" expr={t > wt(1, 'tak') ? 'shock' : 'confused'} turn={0.2} poses={[{t: 0, h: 'shrug'}]} sweat={1} hot={0.6} />,
    hud: (t) => (
      <>
        <div style={{opacity: 0.55}}>
          <Title t={t} at={0} text={'PELUH = BAU BADAN?'} />
        </div>
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          {[[150, 390, 930, 372], [250, 485, 830, 467]].map(([x1, y1, x2, y2], i) => {
            const k = eo(lin(t, L.salah + 0.1 + i * 0.08, L.salah + 0.3 + i * 0.08));
            return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * k} y2={y1 + (y2 - y1) * k} stroke={RED} strokeWidth={16} strokeLinecap="round" opacity={k > 0 ? 1 : 0} />;
          })}
        </svg>
        <Stamp t={t} at={L.salah} text="MITOS" color={RED} x={540} y={650} size={140} rot={-8} />
        <Stamp t={t} at={wt(1, 'tak') + 0.1} text={'FAKTA: PELUH\nTAK BERBAU'} color={GRN} x={540} y={1330} size={66} rot={4} />
      </>
    ),
  },
  /* 2 — skin cross-section: AIR + GARAM → bacteria → odour */
  {
    from: L.skin,
    env: 'none',
    dark: true,
    cam: (u) => ({s: 1.02 + 0.06 * ease(u), y: 20}),
    render: (t) => <Skin t={t} />,
    hud: (t) => (
      <>
        <Title t={t} at={L.skin} text="PELAN KULIT" size={76} y={320} color={YEL} />
        <Label t={t} at={wt(2, 'peluh')} text="KELENJAR PELUH" x={810} y={1120} tx={600} ty={1090} />
        <Tag at={wt(2, 'garam')} text="AIR + GARAM = TIADA BAU" x={540} y={520} bg="#BFE6FF" rot={-2} size={42} until={wt(2, 'bakteria')} />
        <Label t={t} at={wt(2, 'bakteria')} text="BAKTERIA" x={230} y={600} tx={280} ty={730} />
        <Tag at={wt(2, 'urai')} text="BAU = BAKTERIA + PELUH" x={540} y={520} bg={ODOR} rot={-2} size={44} />
        <Tag at={wt(2, 'kawasan')} text="KAWASAN TERTUTUP" x={800} y={640} bg="#FFFFFF" rot={4} size={34} />
      </>
    ),
  },
  /* 3 — split: harsh alcohol → sore | clock → odour back */
  {
    from: L.split,
    env: 'none',
    set: 'none',
    render: (t) => (t < wt(3, 'tapi') - 0.25 ? <Harsh t={t} /> : <Split t={t} />),
    hud: (t) => <Title t={t} at={L.split} text="FORMULA KERAS?" size={76} y={320} color="#FFFFFF" />,
  },
  /* 4 — SOLUSI KEMAS stamp → bottle reveal with spec callouts */
  {
    from: L.sol,
    env: 'none',
    set: 'none',
    cam: (u) => ({s: 1.0 + 0.04 * ease(u)}),
    render: (t) => {
      const d = eo(lin(t, L.bev - 0.35, L.bev + 0.15));
      return d > 0 ? <BB k="original" x={540} y={990 + (1 - d) * 180} h={820} t={t} float={false} o={d} /> : null;
    },
    hud: (t) => {
      const up = eo(lin(t, L.bev - 0.5, L.bev));
      return (
        <>
          <Stamp t={t} at={L.sol} text={'SOLUSI KEMAS'} color={GRN} x={540} y={960 - 580 * up} size={110 - 30 * up} rot={-8 + 4 * up} />
          <Tag at={wt(4, 'kawal')} until={L.bev - 0.3} text="KAWAL BAU · TAK SEKSA KULIT" x={540} y={1180} bg="#FFFFFF" rot={2} size={40} />
          <Spec t={t} at={wt(4, 'swiss')} x1={462} y1={1051} x2={370} y2={960} text="SWISS BASED" side={-1} />
          <Spec t={t} at={wt(4, 'natural', 1)} x1={600} y1={1142} x2={770} y2={1050} text="NATURAL EXTRACT" />
          <Spec t={t} at={wt(4, 'alcohol')} x1={600} y1={1160} x2={770} y2={1180} text="ALCOHOL FREE" />
          <Spec t={t} at={wt(4, 'gentle')} x1={600} y1={1176} x2={770} y2={1310} text="GENTLE ON SKIN" />
          <Tag at={L.bev + 0.3} text="100ML" x={290} y={1260} bg={YEL} rot={5} size={40} />
        </>
      );
    },
  },
  /* 5 — after a shower: spray, long-lasting, no sting */
  {
    from: L.fresh,
    env: 'bath',
    cam: (u) => ({s: 1.04 + 0.05 * u}),
    render: (t) => (
      <>
        <APit cx={430} cy={980} w={860} {...ZAK} outfit="singlet" bottom="kain" expr="smile" turn={-0.4} tilt={-6} poses={[{t: 0, h: 'armUp'}, {t: wt(5, 'sembur') - 0.15, h: 'spray'}]} prop="gosmell" propSrc="bevia14/original.png" shadow={false} />
        <Mist t={t} at={wt(5, 'sembur')} x={410} y={955} dir={-1} dur={1.0} n={26} color="#E9F6FF" />
      </>
    ),
    hud: (t) => (
      <>
        <CheckRow t={t} at={wt(5, 'kesegaran')} text="TAHAN LAMA" x={50} y={300} />
        <CheckRow t={t} at={wt(5, 'pedih')} text="TAK PEDIH" x={50} y={420} />
        <Tag at={wt(5, 'mandi')} text="LEPAS MANDI" x={830} y={560} bg={GRN} color="#FFFFFF" rot={5} size={44} />
      </>
    ),
  },
  /* 6 — five variants line up, each pops on its name */
  {
    from: L.lima,
    env: 'none',
    set: 'none',
    render: (t) => <Row t={t} y={960} h={560} names />,
    hud: (t) => <Title t={t} at={wt(5, 'lima')} text="5 PILIHAN BAU" size={88} y={330} color={YEL} />,
  },
  /* 7 — closing: row + clean title + checklist */
  {
    from: L.end,
    env: 'none',
    set: 'home',
    cam: (u) => ({s: 1.06 - 0.06 * eo(u)}),
    render: (t) => <Row t={t} at={L.end} y={880} h={500} />,
    hud: (t) => (
      <>
        <Title t={t} at={L.end} text={'KESEGARAN TAHAN LAMA'} size={66} y={330} color={YEL} />
        <Title t={t} at={L.end + 0.25} text={'LEMBUT PADA KULIT'} size={66} y={410} />
        <CheckRow t={t} at={wt(6, 'punca')} text="JAGA PUNCA BAU" x={150} y={1200} />
        <CheckRow t={t} at={wt(6, 'selesa')} text="KULIT SELESA" x={150} y={1320} />
      </>
    ),
  },
];

const Footer: React.FC = () => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 1800, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 700, fontSize: 28, color: '#FFFFFF', opacity: 0.85, textShadow: '0 2px 6px rgba(0,0,0,0.6)'}}>Produk kosmetik · Kesan berbeza bagi setiap individu</div>
);

export const Bevia15Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let si = 0;
  while (si < SC.length - 1 && t >= SC[si + 1].from) si++;
  const sc = SC[si];
  const end = si < SC.length - 1 ? SC[si + 1].from : BEVIA15_S;
  const u = Math.min(1, Math.max(0, (t - sc.from) / Math.max(0.5, end - sc.from)));
  const c: Cam = {s: 1, x: 0, y: 0, ...(sc.cam ? sc.cam(u, t) : {s: 1 + 0.03 * u})};
  const cut = t - sc.from < 0.1 && si > 0 ? 1 - (t - sc.from) / 0.1 : 0;
  const world = `translate(${c.x}px, ${c.y}px) scale(${c.s * (1 + cut * 0.03)})`;
  const par = `translate(${c.x * 0.5}px, ${c.y * 0.5}px) scale(${1 + (c.s - 1) * 0.5})`;
  return (
    <AbsoluteFill style={{background: '#173F78', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: par, transformOrigin: '50% 55%'}}>
        <Blueprint set={sc.set ?? 'none'} t={t} dark={sc.dark} />
      </AbsoluteFill>
      <AbsoluteFill style={{transform: world, transformOrigin: '50% 55%'}}>
        {sc.env !== 'none' && <Env k={sc.env} t={t} />}
        {sc.render(t)}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(4,12,30,0.45) 100%)'}} />
      {sc.hud && sc.hud(t)}
      <Grain />
      <Caption11 t={t} words={W} y={1490} />
      <Footer />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('bevia15/audio.mp3')} />
    </AbsoluteFill>
  );
};
