// Bevia14 — Style 11 Blueprint Mythbuster: "Kesan kuning keras ketiak baju putih".
// Product: BE'VIA Natural Deodorant 100ML (5 variants). Character Zack (own rig variant: spiky hair, white kemeja).
import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import caps from './captions-bevia14.json';
import {AmirProps, INK} from './g11/Amir';
import {Env, EnvK} from './g11/env11';
import {BigX, Blueprint, Caption11, CapWord, CheckRow, GRN, Grain, Label, Pop, RED, Tag, YEL} from './g11/ui11';
import {A, AFace, APit, BigNum, Bubble, Mist, Motion, Spec} from './GoSmell11';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';

export const BEVIA14_S = 62.4;
const W = caps as CapWord[];
const wt = (line: number, word: string, n = 0) => {
  const m = W.filter((w) => w.line === line && w.text.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(word.toLowerCase()));
  return (m[n] ?? m[0] ?? W.find((w) => w.line === line)!).start;
};
const ls = (line: number) => W.find((w) => w.line === line)!.start;
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (k: number) => k * k * (3 - 2 * k);
const eo = (k: number) => 1 - Math.pow(1 - k, 3);
const STAIN = '#E2C24A';

/* Zack = our rig with his own look */
const ZAK: Partial<AmirProps> = {hair: 'spiky', skinTone: '#A86E44', bottom: 'slack', outfit: 'kemeja', seed: 21};

/* real BE'VIA packshot (cut out from the user's photos) */
const BAR = 1626 / 461;
const BB: React.FC<{k?: string; x: number; y: number; h: number; t: number; rot?: number; float?: boolean; shadow?: boolean; o?: number}> = ({k = 'original', x, y, h, t, rot = 0, float = true, shadow = true, o = 1}) => {
  const fy = float ? Math.sin(t * 2.2) * 10 : 0;
  return (
    <div style={{position: 'absolute', left: x - h / BAR / 2, top: y - h / 2 + fy, transform: `rotate(${rot}deg)`, opacity: o}}>
      {shadow && <div style={{position: 'absolute', left: '5%', right: '5%', bottom: -26 - fy, height: 36, borderRadius: '50%', background: 'rgba(5,15,40,0.5)', filter: 'blur(6px)'}} />}
      <Img src={staticFile(`bevia14/${k}.png`)} style={{height: h, width: h / BAR, filter: 'drop-shadow(0 0 26px rgba(255,255,255,0.35))'}} />
    </div>
  );
};

/* yellow crusty stain over the kemeja armpit */
const Stain: React.FC<{x: number; y: number; s?: number; k: number; t: number}> = ({x, y, s = 1, k, t}) =>
  k <= 0 ? null : (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(${x} ${y}) scale(${s})`} opacity={k}>
        <path d="M-120 -150 Q -40 -190 60 -150 Q 150 -90 130 30 Q 110 150 10 170 Q -110 180 -140 60 Q -170 -60 -120 -150 Z" fill={STAIN} stroke="#B8932A" strokeWidth={8} strokeDasharray="22 12" opacity={0.85} />
        <path d="M-80 -90 Q -10 -120 60 -80 Q 100 0 70 80 Q 0 120 -70 80 Q -110 0 -80 -90 Z" fill="#D2A93A" opacity={0.7} />
        {/* crusty cracks */}
        <path d="M-60 -40 l 30 20 l -10 30 l 40 10 M20 -60 l 20 40 l 30 -10 M-40 60 l 30 -10 l 20 30" stroke="#8E6E1E" strokeWidth={5} fill="none" strokeLinecap="round" />
        {[[-70, -110], [40, -120], [90, 60], [-90, 100]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={6 + Math.sin(t * 3 + i) * 1.5} fill="#FFFFFF" opacity={0.7} />)}
      </g>
    </svg>
  );

/* "TOK TOK" pop */
const Pow: React.FC<{t: number; at: number; x: number; y: number; r: number; text: string; c?: string}> = ({t, at, x, y, r, text, c = YEL}) => {
  if (t < at) return null;
  const k = eo(lin(t, at, at + 0.18));
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${r}deg) scale(${0.4 + 0.6 * k})`, fontFamily: 'Montserrat', fontWeight: 900, fontStyle: 'italic', fontSize: 74, color: c, WebkitTextStroke: `12px ${INK}`, paintOrder: 'stroke', textShadow: `6px 6px 0 ${INK}`, whiteSpace: 'nowrap'}}>{text}</div>;
};

/* rigid stained shirt standing up like a board */
const BoardShirt: React.FC<{t: number; x: number; y: number; k: number}> = ({t, x, y, k}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <g transform={`translate(${x} ${y - 40 * eo(k)}) rotate(${-3 + Math.sin(t * 2) * 1})`}>
      <path d="M-300 -330 L -110 -400 Q 0 -350 110 -400 L 300 -330 L 360 -60 L 220 -20 L 220 400 L -220 400 L -220 -20 L -360 -60 Z" fill="#F4F6F8" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
      <path d="M-110 -400 L 0 -280 L 110 -400" fill="none" stroke={INK} strokeWidth={9} />
      <line x1={0} y1={-280} x2={0} y2={400} stroke={INK} strokeWidth={6} />
      {[-180, -80, 20, 120, 220, 320].map((yy) => <circle key={yy} cx={14} cy={yy} r={9} fill="#FFFFFF" stroke={INK} strokeWidth={4} />)}
      <path d="M-300 -260 Q -250 -160 -210 -60 L -120 -100 Q -170 -200 -200 -300 Z" fill={STAIN} opacity={0.9} />
      <path d="M300 -260 Q 250 -160 210 -60 L 120 -100 Q 170 -200 200 -300 Z" fill={STAIN} opacity={0.9} />
      {/* wood-grain lines = "papan" */}
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M-200 ${-10 + i * 80} q 100 ${20 - i * 6} 200 0 t 200 0`} stroke="#C9B48A" strokeWidth={5} fill="none" opacity={0.6 * k} />)}
      <path d="M-230 -20 L -230 400 M230 -20 L 230 400" stroke="#D8DEE4" strokeWidth={6} />
    </g>
  </svg>
);

/* macro woven thread: residue + sweat → hard yellow crystals trapped */
const Threads: React.FC<{t: number; res: number; sweat: number; yel: number; iris: number}> = ({t, res, sweat, yel, iris}) => {
  const R = 440 * iris;
  const thread = (c: string) => c;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <clipPath id="lens14">
          <circle cx={540} cy={1000} r={R} />
        </clipPath>
      </defs>
      <circle cx={540} cy={1000} r={R + 14} fill="#0F2A52" stroke={INK} strokeWidth={14} />
      <g clipPath="url(#lens14)">
        <rect x={0} y={500} width={1080} height={1000} fill="#DCE6F0" />
        {/* weft (horizontal) */}
        {Array.from({length: 9}, (_, j) => (
          <path key={'h' + j} d={`M80 ${620 + j * 100} ${Array.from({length: 10}, (_, i) => `Q ${130 + i * 100} ${620 + j * 100 + ((i + j) % 2 ? 22 : -22)} ${180 + i * 100} ${620 + j * 100}`).join(' ')}`} stroke={INK} strokeWidth={40} fill="none" strokeLinecap="round" />
        ))}
        {Array.from({length: 9}, (_, j) => (
          <path key={'hf' + j} d={`M80 ${620 + j * 100} ${Array.from({length: 10}, (_, i) => `Q ${130 + i * 100} ${620 + j * 100 + ((i + j) % 2 ? 22 : -22)} ${180 + i * 100} ${620 + j * 100}`).join(' ')}`} stroke={thread('#FFFFFF')} strokeWidth={30} fill="none" strokeLinecap="round" />
        ))}
        {/* warp (vertical), over/under */}
        {Array.from({length: 10}, (_, i) => (
          <g key={'v' + i}>
            {Array.from({length: 9}, (_, j) =>
              (i + j) % 2 ? (
                <g key={j}>
                  <rect x={130 + i * 100 - 18} y={620 + j * 100 - 50} width={36} height={100} rx={16} fill="#F1F4F8" stroke={INK} strokeWidth={5} />
                  <line x1={130 + i * 100 - 6} y1={620 + j * 100 - 40} x2={130 + i * 100 - 6} y2={620 + j * 100 + 40} stroke="#C9D4E0" strokeWidth={4} />
                </g>
              ) : null,
            )}
          </g>
        ))}
        {/* white residue clumps */}
        {Array.from({length: 14}, (_, i) => {
          const x = 180 + ((i * 137) % 720);
          const y = 660 + ((i * 211) % 700);
          const r = 34 + (i % 3) * 12;
          const c = yel > 0 ? `rgb(${255 - 29 * yel},${255 - 61 * yel},${255 - 181 * yel})` : '#FFFFFF';
          return res > 0 ? (
            <g key={i} transform={`translate(${x} ${y}) scale(${res})`}>
              <path d={`M${-r} 0 q ${r * 0.3} ${-r} ${r} ${-r * 0.8} q ${r * 0.9} ${r * 0.3} ${r * 0.6} ${r * 1.1} q ${-r * 0.8} ${r * 0.6} ${-r * 1.6} ${-r * 0.3} Z`} fill={c} stroke={yel > 0.5 ? '#8E6E1E' : '#9AA8B8'} strokeWidth={5} />
              {yel > 0.6 && <path d={`M${-r * 0.4} ${-r * 0.2} l ${r * 0.3} ${r * 0.3} l ${r * 0.3} ${-r * 0.2}`} stroke="#8E6E1E" strokeWidth={4} fill="none" />}
            </g>
          ) : null;
        })}
        {/* sweat drops seeping in */}
        {sweat > 0 &&
          Array.from({length: 7}, (_, i) => {
            const u = (t * 0.7 + i / 7) % 1;
            return <path key={i} d={`M${200 + i * 110} ${560 + u * 380} q 20 26 0 42 q -20 -16 0 -42 Z`} fill="#BFE6FF" stroke={INK} strokeWidth={4} opacity={sweat * Math.min(1, (1 - u) * 3)} />;
          })}
      </g>
      <circle cx={540} cy={1000} r={R} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={0.6} />
      {Array.from({length: 36}, (_, i) => (
        <line key={i} x1={540 + Math.cos((i * 10 * Math.PI) / 180) * (R + 24)} y1={1000 + Math.sin((i * 10 * Math.PI) / 180) * (R + 24)} x2={540 + Math.cos((i * 10 * Math.PI) / 180) * (R + (i % 3 ? 36 : 50))} y2={1000 + Math.sin((i * 10 * Math.PI) / 180) * (R + (i % 3 ? 36 : 50))} stroke="#FFFFFF" strokeWidth={4} opacity={0.6 * iris} />
      ))}
      <text x={540} y={1550} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={32} fill="#FFFFFF" opacity={0.85 * iris}>ZOOM BENANG KAIN · ILUSTRASI</text>
    </svg>
  );
};

/* "NO X" badge: crossed icon */
const NoBadge: React.FC<{at: number; x: number; y: number; label: string; icon: 'alc' | 'par' | 'alu' | 'res' | 'yel'}> = ({at, x, y, label, icon}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)'}}>
    <Pop at={at}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
        <svg width={170} height={170} viewBox="-85 -85 170 170">
          <circle r={76} fill="#FFFFFF" stroke={INK} strokeWidth={9} />
          {icon === 'alc' && (
            <g>
              <path d="M-22 -50 L 22 -50 L 22 -30 L 34 0 L 34 50 L -34 50 L -34 0 L -22 -30 Z" fill="#BFE6FF" stroke={INK} strokeWidth={6} />
              <text y={30} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={26} fill={INK}>ALC</text>
            </g>
          )}
          {icon === 'par' && (
            <g>
              <path d="M0 -50 L 40 -25 L 40 25 L 0 50 L -40 25 L -40 -25 Z" fill="#F7C873" stroke={INK} strokeWidth={6} />
              <text y={10} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={24} fill={INK}>PB</text>
            </g>
          )}
          {icon === 'alu' && (
            <g>
              <rect x={-36} y={-44} width={72} height={88} rx={8} fill="#C9D2DC" stroke={INK} strokeWidth={6} />
              <text y={12} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={34} fill={INK}>Al</text>
            </g>
          )}
          {icon === 'res' && <path d="M-40 10 q 10 -40 40 -30 q 40 0 40 40 q -20 30 -50 20 q -40 0 -30 -30 Z" fill="#FFFFFF" stroke="#9AA8B8" strokeWidth={6} />}
          {icon === 'yel' && <path d="M-40 10 q 10 -40 40 -30 q 40 0 40 40 q -20 30 -50 20 q -40 0 -30 -30 Z" fill={STAIN} stroke="#8E6E1E" strokeWidth={6} />}
          <line x1={-54} y1={-54} x2={54} y2={54} stroke={RED} strokeWidth={14} strokeLinecap="round" />
        </svg>
        <div style={{background: INK, color: '#FFFFFF', borderRadius: 10, padding: '4px 12px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 30, whiteSpace: 'nowrap'}}>{label}</div>
      </div>
    </Pop>
  </div>
);

/* variant icons (own drawings) */
const VIcon: React.FC<{k: string}> = ({k}) => (
  <svg width={240} height={240} viewBox="-120 -120 240 240">
    <circle r={110} fill="#FFFFFF" stroke={INK} strokeWidth={9} />
    {k === 'original' && (
      <g>
        <path d="M-50 50 Q -60 -40 40 -60 Q 60 30 -50 50 Z" fill="#4FA86A" stroke={INK} strokeWidth={7} />
        <path d="M-50 50 L 30 -40" stroke={INK} strokeWidth={6} />
      </g>
    )}
    {k === 'gentlemen' && (
      <g>
        <path d="M-24 -70 L 24 -70 L 12 -44 L -12 -44 Z" fill="#1E4FC2" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M-12 -44 L 12 -44 L 30 50 L 0 76 L -30 50 Z" fill="#3D7DE0" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M-18 0 L 22 -20 M-24 30 L 26 10" stroke="#FFFFFF" strokeWidth={6} />
      </g>
    )}
    {k === 'woody' && (
      <g>
        <circle r={70} fill="#C98B5E" stroke={INK} strokeWidth={7} />
        {[52, 36, 20].map((r) => <circle key={r} r={r} fill="none" stroke="#7A4A2A" strokeWidth={6} />)}
      </g>
    )}
    {k === 'berries' && (
      <g>
        {[[-30, 10], [30, 10], [0, -30], [0, 40]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={32} fill="#8A4FD0" stroke={INK} strokeWidth={6} />)}
        <path d="M0 -60 q 10 -20 30 -20" stroke="#3B8C3A" strokeWidth={8} fill="none" strokeLinecap="round" />
      </g>
    )}
    {k === 'bloom' && (
      <g>
        {Array.from({length: 6}, (_, i) => <ellipse key={i} cx={0} cy={-44} rx={26} ry={42} fill="#F27BB0" stroke={INK} strokeWidth={6} transform={`rotate(${i * 60})`} />)}
        <circle r={24} fill="#FFD23F" stroke={INK} strokeWidth={6} />
      </g>
    )}
  </svg>
);

/* ---------------- timeline ---------------- */
const L = {
  hook: 0,
  bukan: ls(1),
  intro: ls(2),
  mesin: ls(4),
  aku: ls(5),
  papan: ls(6),
  fab: ls(7),
  tebal: ls(10),
  jadi: ls(13),
  s1: ls(15),
  s2: ls(17),
  rev: ls(19),
  tawas: ls(21),
  gon: ls(23),
  lima: ls(25),
  ingat: ls(27),
  cta: ls(29),
};
type Cam = {s: number; x: number; y: number; r: number};
type Sc = {from: number; env: EnvK | 'none'; cam?: (u: number, t: number) => Partial<Cam>; render: (t: number) => React.ReactNode; hud?: (t: number) => React.ReactNode; wipe?: EnvK};
const push = (a: number, b: number) => (u: number) => ({s: a + (b - a) * ease(u)});

const VAR: [string, string, string, number][] = [
  ['original', 'ORIGINAL', '#2F7A4E', wt(26, 'original')],
  ['gentlemen', 'GENTLEMEN', '#1E5FB4', wt(26, 'gentlemen')],
  ['woody', 'WOODY FRESH', '#7A4A2A', wt(26, 'woody')],
  ['berries', 'BERRIES', '#6A2FB0', wt(26, 'berries')],
  ['bloom', 'BLOOM', '#D6337A', wt(26, 'bloom')],
];

const SC: Sc[] = [
  /* 0 — hook: crash zoom into yellow crusty armpit stain, finger knocks "TOK TOK" */
  {
    from: L.hook,
    env: 'laundry',
    cam: (u, t) => ({s: 1 + 0.38 * eo(lin(t, 0, 0.45)), x: 70 * eo(lin(t, 0, 0.45)), y: 40 * eo(lin(t, 0, 0.45))}),
    render: (t) => (
      <>
        <APit cx={460} cy={1040} w={1300} {...ZAK} expr="confused" turn={-0.45} tilt={-6} poses={[{t: 0, h: 'armUp'}, {t: wt(0, 'keras') - 0.2, h: 'pat'}]} shadow={false} />
        <Stain x={420} y={1120} s={1.05} k={1} t={t} />
      </>
    ),
    hud: (t) => (
      <>
        <Pow t={t} at={wt(0, 'keras')} x={880} y={1000} r={-8} text="TOK!" />
        <Pow t={t} at={wt(0, 'keras') + 0.3} x={900} y={1160} r={6} text="TOK!" />
        <Tag at={wt(0, 'ketiak')} text="KUNING + KERAS" x={560} y={1500} bg={STAIN} rot={-3} size={54} />
      </>
    ),
  },
  /* 0b — whip-pan to Zack blinking; PELUH? ✗ SABUN? ✗ */
  {
    from: L.bukan,
    env: 'laundry',
    cam: (u, t) => ({x: -700 * (1 - eo(lin(t, L.bukan, L.bukan + 0.28))), s: 1.06}),
    render: (t) => (
      <>
        <Motion t={t} t0={L.bukan} t1={L.bukan + 0.4} x={-80} y={500} h={900} />
        <AFace cx={540} cy={940} w={1250} {...ZAK} expr="confused" turn={0.35} tilt={6} poses={[{t: 0, h: 'scratch'}]} shadow={false} />
      </>
    ),
    hud: (t) => (
      <>
        <Tag at={wt(1, 'peluh')} text="PELUH?" x={230} y={1400} bg="#FFFFFF" rot={-5} size={50} />
        <BigX t={t} at={wt(1, 'peluh') + 0.2} x={230} y={1400} size={120} />
        <Tag at={wt(1, 'sabun')} text="SABUN?" x={840} y={1400} bg="#FFFFFF" rot={5} size={50} />
        <BigX t={t} at={wt(1, 'sabun') + 0.2} x={840} y={1400} size={120} />
      </>
    ),
  },
  /* 1 — Zack intro, new white kemeja already mapped yellow */
  {
    from: L.intro,
    env: 'laundry',
    cam: (u) => ({s: 1.02 + 0.06 * u, x: 20 - 40 * u}),
    render: (t) => (
      <>
        <A x={160} y={440} w={760} {...ZAK} expr="sad" turn={0.4} tilt={4} poses={[{t: 0, h: 'down'}, {t: wt(3, 'peta') - 0.2, h: 'armUp'}]} talk />
        <Stain x={350} y={950} s={0.35} k={lin(t, wt(3, 'peta'), wt(3, 'kuning'))} t={t} />
        <Stain x={735} y={950} s={0.35} k={lin(t, wt(3, 'dua'), wt(3, 'belah'))} t={t} />
      </>
    ),
    hud: (t) => (
      <>
        <Label t={t} at={wt(2, 'zack')} text="ZACK" x={900} y={680} tx={700} ty={700} />
        <Tag at={wt(2, 'sebulan')} text="BARU 1 BULAN" x={260} y={1500} bg={YEL} rot={-4} size={46} />
        <Tag at={wt(3, 'peta')} text="PETA KUNING" x={790} y={1500} bg={STAIN} rot={4} size={46} />
      </>
    ),
  },
  /* 2 — blames the washing machine */
  {
    from: L.mesin,
    env: 'laundry',
    cam: (u) => ({s: 1.08 - 0.05 * u, x: -80 + 60 * u}),
    render: () => <A x={-40} y={460} w={720} {...ZAK} expr="shout" turn={0.6} tilt={5} lean={6} poses={[{t: 0, h: 'point'}]} talk />,
    hud: () => <Tag at={wt(4, 'mesin')} text="SALAH MESIN?!" x={790} y={600} bg={RED} color="#FFFFFF" rot={5} size={50} />,
  },
  /* 3 — scrubbing with a brush, handheld shake */
  {
    from: L.aku,
    env: 'laundry',
    cam: (u, t) => ({s: 1.06 + 0.05 * u, x: Math.sin(t * 23) * 7, y: Math.cos(t * 19) * 6, r: Math.sin(t * 11) * 0.8}),
    render: (t) => (
      <>
        {/* basin */}
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <path d="M140 1360 L 940 1360 L 860 1620 L 220 1620 Z" fill="#4FA0E0" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          <ellipse cx={540} cy={1360} rx={400} ry={46} fill="#9FD3F0" stroke={INK} strokeWidth={10} />
          {Array.from({length: 8}, (_, i) => <circle key={i} cx={240 + i * 85} cy={1340 - Math.abs(Math.sin(t * 3 + i)) * 40} r={18 + (i % 3) * 8} fill="#FFFFFF" stroke={INK} strokeWidth={4} opacity={0.9} />)}
        </svg>
        <A x={230} y={380} w={700} {...ZAK} expr="shout" turn={-0.55} tilt={-10} lean={14} poses={[{t: 0, h: 'rub'}]} sweat={1} hot={0.5} />
        {/* blue brush scrubbing */}
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <g transform={`translate(${560 + Math.sin(t * 24) * 60} 1300) rotate(-20)`}>
            <rect x={-90} y={-30} width={180} height={50} rx={18} fill="#2F6FD8" stroke={INK} strokeWidth={8} />
            {Array.from({length: 9}, (_, i) => <line key={i} x1={-80 + i * 20} y1={20} x2={-80 + i * 20} y2={50} stroke="#FFFFFF" strokeWidth={6} />)}
          </g>
        </svg>
      </>
    ),
    hud: (t) => (
      <>
        <Pow t={t} at={wt(5, 'sental')} x={230} y={620} r={-6} text="SRAK!" c="#FFFFFF" />
        <Pow t={t} at={wt(5, 'berus')} x={860} y={700} r={6} text="SRAK!" c="#FFFFFF" />
        <Tag at={wt(5, 'hilang')} text="TAK HILANG" x={540} y={560} bg={RED} color="#FFFFFF" rot={-3} size={50} />
      </>
    ),
  },
  /* 4 — "ni baju ke papan?!" low-angle push-in, shirt stands like a board */
  {
    from: L.papan,
    env: 'laundry',
    cam: (u) => ({s: 1.04 + 0.16 * ease(u), y: 70 * ease(u), r: -2}),
    render: (t) => (
      <>
        <BoardShirt t={t} x={540} y={1060} k={lin(t, L.papan, L.papan + 0.4)} />
      </>
    ),
    hud: (t) => (
      <>
        <Pow t={t} at={wt(6, 'papan')} x={540} y={520} r={-4} text="PAPAN?!" c={STAIN} />
        <AFace cx={180} cy={1640} w={420} {...ZAK} expr="shock" turn={0.3} poses={[{t: 0, h: 'down'}]} shadow={false} />
      </>
    ),
  },
  /* 5 — circle wipe into blueprint, dolly into the fabric weave */
  {
    from: L.fab,
    env: 'lab',
    wipe: 'laundry',
    cam: (u) => ({s: 1 + 0.12 * ease(u)}),
    render: (t) => <Threads t={t} res={eo(lin(t, wt(8, 'sisa'), wt(8, 'lama') + 0.3))} sweat={lin(t, wt(9, 'peluh') - 0.2, wt(9, 'peluh') + 0.2)} yel={ease(lin(t, wt(9, 'melekat'), wt(9, 'benang') + 0.6))} iris={eo(lin(t, L.fab + 0.1, L.fab + 0.6))} />,
    hud: (t) => (
      <>
        <Label t={t} at={wt(8, 'sisa')} text="SISA DEODORAN LAMA" x={330} y={470} tx={420} ty={780} />
        <Label t={t} at={wt(9, 'peluh')} text="PELUH" x={860} y={470} tx={760} ty={700} />
        <Tag at={wt(9, 'benang')} text="SISA + PELUH = KUNING KERAS" x={540} y={1610} bg={STAIN} rot={-2} size={42} />
      </>
    ),
  },
  /* 6 — thicker = more white residue → yellow after wash */
  {
    from: L.tebal,
    env: 'lab',
    cam: (u, t) => {
      const h = wt(12, 'keras');
      const sh = t > h && t < h + 0.4 ? (1 - (t - h) / 0.4) * 10 : 0;
      return {s: 1.12 + 0.08 * ease(u), x: Math.sin(t * 60) * sh, y: Math.cos(t * 50) * sh};
    },
    render: (t) => <Threads t={t} res={1 + 0.35 * eo(lin(t, L.tebal, wt(11, 'putih')))} sweat={0.4} yel={t < wt(12, 'bertukar') ? 0.15 : 0.15 + 0.85 * ease(lin(t, wt(12, 'bertukar'), wt(12, 'kuning') + 0.2))} iris={1} />,
    hud: (t) => (
      <>
        <Tag at={wt(10, 'tebal')} text="TEBAL = LAGI SISA" x={540} y={460} bg="#FFFFFF" rot={-3} size={48} />
        <div style={{position: 'absolute', left: 60, top: 1520, display: 'flex', gap: 16, alignItems: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 40}}>
          <Pop at={wt(11, 'putih')}>
            <div style={{background: '#FFFFFF', border: `6px solid ${INK}`, borderRadius: 12, padding: '6px 14px'}}>SISA PUTIH</div>
          </Pop>
          <Pop at={wt(12, 'basuh')}>
            <div style={{color: '#FFFFFF', WebkitTextStroke: `7px ${INK}`, paintOrder: 'stroke'}}>→ BASUH →</div>
          </Pop>
          <Pop at={wt(12, 'kuning')}>
            <div style={{background: STAIN, border: `6px solid ${INK}`, borderRadius: 12, padding: '6px 14px'}}>KUNING</div>
          </Pop>
        </div>
      </>
    ),
  },
  /* 7 — check two things before buying; numbers beside face */
  {
    from: L.jadi,
    env: 'laundry',
    wipe: 'lab',
    cam: (u) => ({s: 1.04 + 0.04 * u}),
    render: () => <A x={-20} y={440} w={820} {...ZAK} expr="smile" turn={0.55} tilt={4} poses={[{t: 0, h: 'down'}, {t: wt(14, 'dua') - 0.1, h: 'two'}]} talk />,
    hud: () => (
      <>
        <BigNum n="01" x={880} y={640} at={wt(14, 'dua')} size={170} />
        <BigNum n="02" x={880} y={860} at={wt(14, 'benda')} size={170} color="#FFFFFF" />
      </>
    ),
  },
  /* 8 — split: 01 light spray dries clean / 02 gentle formula; each slides in left→right */
  {
    from: L.s1,
    env: 'none',
    render: (t) => {
      const two = t >= L.s2 - 0.1;
      const inTop = eo(lin(t, L.s1, L.s1 + 0.3));
      const inBot = eo(lin(t, L.s2 - 0.15, L.s2 + 0.15));
      const dry = lin(t, wt(15, 'kering') - 0.1, wt(16, 'tanpa'));
      return (
        <>
          <div style={{position: 'absolute', left: 30 - 1100 * (1 - inTop), top: 330, width: 1020, height: 640, overflow: 'hidden', borderRadius: 30, border: `8px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, opacity: two ? 0.55 : 1}}>
            <div style={{position: 'absolute', left: -30 - 40 * lin(t, L.s1, L.s2), top: -330, width: 1080, height: 1920}}>
              <Env k="bath" t={t} />
              <APit cx={460} cy={720} w={1150} {...ZAK} outfit="singlet" bottom="kain" expr="smile" turn={-0.4} tilt={-6} poses={[{t: 0, h: 'armUp'}, {t: L.s1 + 0.1, h: 'spray'}]} prop="gosmell" propSrc="bevia14/original.png" shadow={false} />
              <Mist t={t} at={L.s1 + 0.35} x={430} y={690} dir={-1} dur={1.1} n={26} color="#E9F6FF" />
              {/* drying sparkle on skin */}
              <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
                {dry > 0 && [0, 1, 2].map((i) => <path key={i} d={`M${330 + i * 70} ${740 + (i % 2) * 40} l 10 -26 l 10 26 l 26 10 l -26 10 l -10 26 l -10 -26 l -26 -10 Z`} fill="#FFFFFF" stroke={INK} strokeWidth={4} opacity={dry * (0.6 + 0.4 * Math.sin(t * 8 + i))} />)}
              </svg>
            </div>
            <div style={{position: 'absolute', left: 20, top: 20}}>
              <Pop at={L.s1}>
                <div style={{background: YEL, border: `6px solid ${INK}`, borderRadius: 14, padding: '4px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 56}}>01</div>
              </Pop>
            </div>
            <div style={{position: 'absolute', right: 20, bottom: 20, display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end'}}>
              {[['NO WHITE RESIDUE ✓', wt(16, 'sisa')], ['NO YELLOW STAIN ✓', wt(16, 'kesan')]].map(([s, a]) => (
                <Pop key={s as string} at={a as number}>
                  <div style={{background: GRN, color: '#FFFFFF', border: `6px solid ${INK}`, borderRadius: 14, padding: '6px 14px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 36, boxShadow: `0 0 30px ${GRN}`}}>{s}</div>
                </Pop>
              ))}
            </div>
          </div>
          <div style={{position: 'absolute', left: 30 - 1100 * (1 - inBot), top: 1000, width: 1020, height: 620, overflow: 'hidden', borderRadius: 30, border: `8px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, background: '#1F5296', opacity: two ? 1 : 0}}>
            <div style={{position: 'absolute', left: 0, top: -1000, width: 1080, height: 1920}}>
              <NoBadge at={wt(17, 'alkohol')} x={200} y={1260} label="NO ALCOHOL" icon="alc" />
              <NoBadge at={wt(17, 'paraben')} x={480} y={1260} label="NO PARABEN" icon="par" />
              <AFace cx={800} cy={1300} w={520} {...ZAK} outfit="singlet" expr="smile" turn={-0.3} poses={[{t: 0, h: 'down'}]} shadow={false} />
            </div>
            <div style={{position: 'absolute', left: 20, top: 20}}>
              <Pop at={L.s2}>
                <div style={{background: YEL, border: `6px solid ${INK}`, borderRadius: 14, padding: '4px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 56}}>02</div>
              </Pop>
            </div>
            <div style={{position: 'absolute', right: 24, bottom: 24}}>
              <Pop at={wt(18, 'selesa')}>
                <div style={{background: GRN, color: '#FFFFFF', border: `6px solid ${INK}`, borderRadius: 14, padding: '6px 14px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 38}}>SELESA SETIAP HARI ✓</div>
              </Pop>
            </div>
          </div>
        </>
      );
    },
  },
  /* 9 — reveal: clean counter, slow upward tilt base → nozzle */
  {
    from: L.rev,
    env: 'counter',
    cam: (u) => ({s: 1.12 + 0.06 * ease(u), y: -260 + 520 * ease(u)}),
    render: (t) => {
      const d = eo(lin(t, wt(19, 'bevia') - 0.4, wt(19, 'bevia') + 0.15));
      return (
        <>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: 'scale(1,-1)', transformOrigin: '540px 1610px', opacity: 0.18 * d}}>
            <BB k="original" x={540} y={1150} h={920} t={t} float={false} shadow={false} />
          </div>
          <BB k="original" x={540} y={1150 + (1 - d) * 160} h={920} t={t} float={false} shadow={false} o={d} />
        </>
      );
    },
    hud: (t) => (
      <>
        <Spec t={t} at={wt(19, 'natural')} x1={440} y1={1080} x2={270} y2={960} text="NATURAL" side={-1} />
        <Spec t={t} at={wt(19, '100ml')} x1={600} y1={1480} x2={780} y2={1360} text="100 ML" />
        <Tag at={wt(20, 'ramai')} text="PILIHAN RAMAI" x={800} y={560} bg={YEL} rot={5} size={46} />
      </>
    ),
  },
  /* 10 — tawas based + free-from badges */
  {
    from: L.tawas,
    env: 'counter',
    cam: push(1.0, 1.06),
    render: (t) => <BB k="original" x={540} y={1250} h={700} t={t} float={false} shadow={false} />,
    hud: () => (
      <>
        <div style={{position: 'absolute', left: 0, right: 0, top: 440, display: 'flex', justifyContent: 'center'}}>
          <Pop at={wt(21, 'tawas')}>
            <div style={{background: '#FFFFFF', border: `7px solid ${INK}`, borderRadius: 18, padding: '10px 22px', boxShadow: `7px 7px 0 ${INK}`, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900}}>
              <div style={{fontSize: 54}}>TAWAS BASED</div>
              <div style={{fontSize: 30, fontWeight: 700}}>(Potassium Alum)</div>
            </div>
          </Pop>
        </div>
        <NoBadge at={wt(22, 'alkohol')} x={190} y={740} label="NO ALCOHOL" icon="alc" />
        <NoBadge at={wt(22, 'aluminium')} x={540} y={740} label="NO ALUMINIUM" icon="alu" />
        <NoBadge at={wt(22, 'paraben')} x={890} y={740} label="NO PARABEN" icon="par" />
      </>
    ),
  },
  /* 11 — macro push-in on the nozzle: shake → spray 2–3× → wait dry */
  {
    from: L.gon,
    env: 'counter',
    cam: (u) => ({s: 1.25 + 0.2 * ease(u), y: 260, x: 40}),
    render: (t) => {
      const sh = t > wt(23, 'goncang') && t < wt(23, 'sembur');
      return (
        <>
          <BB k="original" x={540} y={1150 + (sh ? Math.sin(t * 40) * 14 : 0)} h={920} t={t} float={false} shadow={false} rot={sh ? Math.sin(t * 40) * 6 : 0} />
          {[0, 0.35, 0.7].map((d) => <Mist key={d} t={t} at={wt(23, 'sembur') + d} x={560} y={760} dir={1} dur={0.35} n={14} color="#E9F6FF" spread={1.2} />)}
        </>
      );
    },
    hud: (t) => {
      const st: [string, number][] = [
        ['GONCANG', wt(23, 'goncang')],
        ['SEMBUR 2–3×', wt(23, 'sembur')],
        ['TUNGGU KERING', wt(24, 'kering')],
      ];
      return (
        <>
          <Tag at={wt(23, 'mandi')} text="LEPAS MANDI" x={300} y={560} bg={GRN} color="#FFFFFF" rot={-5} size={46} />
          {st.map(([s, at], i) => {
            const act = t >= at && (i === 2 || t < st[i + 1][1]);
            return (
              <div key={s} style={{position: 'absolute', left: 40 + i * 345, top: 1440, transform: `scale(${act ? 1.06 : 0.94})`}}>
                <Pop at={at}>
                  <div style={{width: 310, textAlign: 'center', background: act ? YEL : '#FFFFFF', border: `7px solid ${INK}`, borderRadius: 18, padding: '12px 6px', boxShadow: `7px 7px 0 ${INK}`, fontFamily: 'Montserrat', fontWeight: 900, fontSize: s.length > 10 ? 34 : 42}}>
                    {i + 1}. {s}
                  </div>
                </Pop>
              </div>
            );
          })}
        </>
      );
    },
  },
  /* 12 — five variants: horizontal tracking pan, colour per variant */
  {
    from: L.lima,
    env: 'none',
    render: (t) => {
      let cur = -1;
      VAR.forEach((v, i) => {
        if (t >= v[3] - 0.15) cur = i;
      });
      let px = -1080;
      if (cur >= 0) {
        const k = eo(lin(t, VAR[cur][3] - 0.15, VAR[cur][3] + 0.12));
        px = (cur - 1) * 1080 + 1080 * k;
      }
      return (
        <>
          <div style={{position: 'absolute', left: -px, top: 0, width: 1080 * 6, height: 1920}}>
            <div style={{position: 'absolute', left: -1080, top: 0, width: 1080, height: 1920, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
              <Pop at={wt(25, 'lima')}>
                <div style={{display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 6}}>
                  {VAR.map(([k], i) => (
                    <div key={k} style={{transform: `translateY(${Math.abs(i - 2) * 30}px)`}}>
                      <Img src={staticFile(`bevia14/${k}.png`)} style={{height: 520, width: 520 / BAR}} />
                    </div>
                  ))}
                </div>
                <div style={{marginTop: 50, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 96, color: YEL, WebkitTextStroke: `12px ${INK}`, paintOrder: 'stroke', textAlign: 'center'}}>5 PILIHAN BAU</div>
              </Pop>
            </div>
            {VAR.map(([k, name, col], i) => (
              <div key={k} style={{position: 'absolute', left: i * 1080, top: 0, width: 1080, height: 1920, overflow: 'hidden'}}>
                <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
                  <rect x={40} y={340} width={1000} height={1300} rx={50} fill={col} stroke={INK} strokeWidth={10} />
                  <defs>
                    <pattern id={`bv${i}`} width={50} height={50} patternUnits="userSpaceOnUse">
                      <path d="M50 0 L0 0 L0 50" fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={0.25} />
                    </pattern>
                  </defs>
                  <rect x={40} y={340} width={1000} height={1300} rx={50} fill={`url(#bv${i})`} />
                  <circle cx={600} cy={1000} r={330} fill="#FFFFFF" opacity={0.2} />
                </svg>
                <div style={{position: 'absolute', left: 80, top: 400}}>
                  <VIcon k={k} />
                </div>
                <BB k={k} x={620} y={990} h={760} t={t + i} />
                <div style={{position: 'absolute', left: 0, right: 0, top: 1420, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: name.length > 9 ? 96 : 112, color: '#FFFFFF', WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke'}}>{name}</div>
                <div style={{position: 'absolute', right: 80, top: 380, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 50, color: '#FFFFFF', WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke'}}>{i + 1}/5</div>
              </div>
            ))}
          </div>
          {cur >= 0 && t - (VAR[cur][3] - 0.15) < 0.25 && (
            <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
              {Array.from({length: 8}, (_, i) => <line key={i} x1={0} y1={400 + i * 150} x2={1080} y2={400 + i * 150} stroke="#FFFFFF" strokeWidth={6} opacity={0.25} />)}
            </svg>
          )}
        </>
      );
    },
  },
  /* 13 — Zack in a clean white kemeja walks out, 3/4; disclaimer card */
  {
    from: L.ingat,
    env: 'porch',
    cam: push(1.08, 1.0),
    render: (t) => <A x={170 + 90 * ease(lin(t, L.ingat, L.ingat + 1.6))} y={440} w={740} {...ZAK} expr="smile" turn={-0.5} tilt={-4} lean={-2} walk={t < L.ingat + 1.6 ? 1.4 : 0} poses={[{t: 0, h: 'down'}, {t: L.ingat + 1.6, h: 'wave'}]} talk />,
    hud: (t) => (
      <>
        <div style={{position: 'absolute', left: 40, top: 470}}>
          <Pop at={wt(27, 'kesan')}>
            <div style={{background: '#FFFFFF', border: `5px solid ${INK}`, borderRadius: 12, padding: '10px 18px', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 30, color: INK, boxShadow: `5px 5px 0 ${INK}`, maxWidth: 360}}>Kesan berbeza bagi setiap individu</div>
          </Pop>
        </div>
        <CheckRow t={t} at={wt(28, 'rutin')} text="TUKAR RUTIN SEKARANG" x={40} y={1380} />
      </>
    ),
  },
  /* 14 — CTA: slow pull-back, bottle on the right, bag + arrow */
  {
    from: L.cta,
    env: 'porch',
    cam: (u) => ({s: 1.3 - 0.3 * eo(u), x: 140 * (1 - eo(u)), y: 120 * (1 - eo(u))}),
    render: (t) => (
      <>
        <A x={-40} y={470} w={700} {...ZAK} expr="proud" turn={0.45} tilt={4} poses={[{t: 0, h: 'thumbs'}]} />
        <BB k="original" x={860} y={1110} h={660} t={t} />
      </>
    ),
    hud: (t) => (
      <>
        <Pop at={wt(29, 'beg')} style={{position: 'absolute', left: 540, top: 1380}}>
          <BeliBag size={230} />
        </Pop>
        <Pop at={wt(29, 'beg') + 0.15} style={{position: 'absolute', left: 800, top: 1480}}>
          <div style={{transform: `translateY(${Math.abs(Math.sin(t * 6)) * 22}px)`}}>
            <DownArrow size={150} />
          </div>
        </Pop>
        <Tag at={wt(30, 'share')} text="↗ SHARE KAT KAWAN" x={760} y={560} bg="#FFFFFF" rot={5} size={46} />
      </>
    ),
  },
];

const SFX: [string, number, number][] = [
  ['sfx3', wt(0, 'keras'), 0.3],
  ['sfx3', wt(6, 'papan'), 0.3],
  ['sfx3', wt(9, 'benang'), 0.3],
  ['sfx4', wt(19, 'bevia') - 0.4, 0.45],
  ['sfx3', wt(29, 'beg'), 0.6],
];

export const Bevia14Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let si = 0;
  while (si < SC.length - 1 && t >= SC[si + 1].from) si++;
  const sc = SC[si];
  const end = si < SC.length - 1 ? SC[si + 1].from : BEVIA14_S;
  const u = Math.min(1, Math.max(0, (t - sc.from) / Math.max(0.5, end - sc.from)));
  const c: Cam = {s: 1, x: 0, y: 0, r: 0, ...(sc.cam ? sc.cam(u, t) : {s: 1 + 0.03 * u})};
  const cut = t - sc.from < 0.1 ? 1 - (t - sc.from) / 0.1 : 0;
  const world = `translate(${c.x}px, ${c.y}px) rotate(${c.r}deg) scale(${c.s * (1 + cut * 0.03)})`;
  const par = `translate(${c.x * 0.5}px, ${c.y * 0.5}px) rotate(${c.r * 0.5}deg) scale(${1 + (c.s - 1) * 0.5})`;
  const wr = sc.wipe ? 1500 * eo(lin(t, sc.from, sc.from + 0.45)) : 0;
  return (
    <AbsoluteFill style={{background: '#173F78', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: par, transformOrigin: '50% 55%'}}>
        <Blueprint set="none" t={t} dark={sc.env === 'lab'} />
      </AbsoluteFill>
      <AbsoluteFill style={{transform: world, transformOrigin: '50% 55%'}}>
        {sc.env !== 'none' && <Env k={sc.env} t={t} />}
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: sc.env === 'none' ? 0 : 0.5}}>
          <defs>
            <pattern id="gOver14" width={60} height={60} patternUnits="userSpaceOnUse">
              <path d="M60 0 L0 0 L0 60" fill="none" stroke="#FFFFFF" strokeWidth={1.5} opacity={0.35} />
            </pattern>
          </defs>
          <rect width={1080} height={1920} fill="url(#gOver14)" />
        </svg>
        {sc.render(t)}
      </AbsoluteFill>
      {sc.wipe && wr < 1500 && (
        <AbsoluteFill style={{WebkitMaskImage: `radial-gradient(circle at 50% 50%, transparent ${wr}px, black ${wr + 2}px)`, maskImage: `radial-gradient(circle at 50% 50%, transparent ${wr}px, black ${wr + 2}px)`}}>
          {sc.wipe === 'lab' ? <Blueprint set="none" t={t} dark /> : <Env k={sc.wipe} t={t} />}
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <circle cx={540} cy={960} r={wr} fill="none" stroke={INK} strokeWidth={14} />
          </svg>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(4,12,30,0.45) 100%)'}} />
      {sc.hud && sc.hud(t)}
      <Grain />
      <Caption11 t={t} words={W} y={200} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('bevia14/voice.mp3')} />
      {SFX.map(([s, at, v], i) => (
        <Sequence key={i} from={Math.round(at * fps)}>
          <Audio src={staticFile(`alltou/${s}.mp3`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
