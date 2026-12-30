// Algebra2 — Style 11 Blueprint Mythbuster: "Mitos hafal rumus = skor Algebra".
// Product: Kuasai Algebra FastMaths (user's cover) + the user's two review screenshots (avatars pixelated).
import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import caps from './captions-algebra2.json';
import {AmirProps, INK} from './g11/Amir';
import {BigX, Blueprint, Caption11, CapWord, CheckRow, GRN, Grain, Pop, RED, Tag, YEL} from './g11/ui11';
import {A, BigNum} from './GoSmell11';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';

export const ALGEBRA2_S = 62.8;
const W = caps as CapWord[];
const wt = (line: number, word: string, n = 0) => {
  const m = W.filter((w) => w.line === line && w.text.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(word.toLowerCase()));
  return (m[n] ?? m[0] ?? W.find((w) => w.line === line)!).start;
};
const ls = (line: number) => W.find((w) => w.line === line)!.start;
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (k: number) => k * k * (3 - 2 * k);
const eo = (k: number) => 1 - Math.pow(1 - k, 3);
const MS = 'Montserrat, sans-serif';

/* our kid character (own rig, not the user's or the reference's) */
const KID: Partial<AmirProps> = {hair: 'neat', skinTone: '#C68A5E', bottom: 'slack', outfit: 'tee', seed: 7};

/* real book cover (user's image, cut out) */
const BAR = 1368 / 1119;
const Book: React.FC<{x: number; y: number; h: number; t: number; rot?: number; float?: boolean; glow?: number}> = ({x, y, h, t, rot = 0, float = true, glow = 0}) => {
  const fy = float ? Math.sin(t * 2.2) * 10 : 0;
  const w = h / BAR;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2 + fy, transform: `rotate(${rot}deg)`}}>
      <div style={{position: 'absolute', left: '6%', right: '6%', bottom: -26 - fy, height: 36, borderRadius: '50%', background: 'rgba(5,15,40,0.5)', filter: 'blur(6px)'}} />
      <Img src={staticFile('algebra2/book.png')} style={{height: h, width: w, filter: `drop-shadow(0 0 ${26 + glow * 30}px rgba(255,236,150,${0.35 + glow * 0.5}))`}} />
    </div>
  );
};
/* review card from the user's screenshot, with yellow highlight boxes over quoted words (image px) */
const Review: React.FC<{src: string; iw: number; ih: number; x: number; y: number; w: number; k: number; from: number; hl?: [number, number, number, number, number][]; t: number}> = ({src, iw, ih, x, y, w, k, from, hl = [], t}) => {
  if (k <= 0) return null;
  const s = w / iw;
  return (
    <div style={{position: 'absolute', left: x + (1 - eo(k)) * from, top: y, width: w, transform: `rotate(${(1 - eo(k)) * (from > 0 ? 6 : -6)}deg)`, border: `6px solid ${INK}`, borderRadius: 22, overflow: 'hidden', boxShadow: `10px 10px 0 ${INK}`}}>
      <Img src={staticFile(src)} style={{width: w, height: ih * s, display: 'block'}} />
      {hl.map(([x0, y0, x1, y1, at], i) => {
        const h = ease(lin(t, at, at + 0.35));
        return h > 0 ? <div key={i} style={{position: 'absolute', left: x0 * s, top: y0 * s, width: (x1 - x0) * s * h, height: (y1 - y0) * s, background: 'rgba(255,210,63,0.42)', borderBottom: `5px solid ${YEL}`}} /> : null;
      })}
    </div>
  );
};
const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{background: '#FFFFFF', border: `7px solid ${INK}`, borderRadius: 22, boxShadow: `10px 10px 0 ${INK}`, ...style}}>{children}</div>
);
const Stamp: React.FC<{t: number; at: number; x: number; y: number; text: string; color?: string; size?: number; rot?: number}> = ({t, at, x, y, text, color = RED, size = 150, rot = -12}) => {
  if (t < at) return null;
  const k = eo(lin(t, at, at + 0.14));
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${2.2 - 1.2 * k})`, opacity: k}}>
      <div style={{fontFamily: MS, fontWeight: 900, fontSize: size, color, border: `14px solid ${color}`, borderRadius: 24, padding: '0 34px', letterSpacing: 6, background: 'rgba(255,255,255,0.88)'}}>{text}</div>
    </div>
  );
};
const Formula: React.FC<{text: string; x: number; y: number; r: number; s?: number}> = ({text, x, y, r, s = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${r}deg) scale(${s})`}}>
    <div style={{background: '#FFFDF3', border: `5px solid ${INK}`, borderRadius: 10, padding: '10px 22px', fontFamily: 'Kalam', fontWeight: 700, fontSize: 48, color: '#1F3A8A', boxShadow: `6px 6px 0 ${INK}`, whiteSpace: 'nowrap'}}>{text}</div>
  </div>
);
const FORMS = ['(a+b)² = a²+2ab+b²', 'x = −b±√(b²−4ac) / 2a', 'a² − b² = (a+b)(a−b)', 'y = mx + c', '(a−b)² = a²−2ab+b²', 'ax + b = 0', 'x² + 5x + 6', '¾x − ½ = 2'];
const Phone: React.FC<{x: number; y: number; w: number; children: React.ReactNode}> = ({x, y, w, children}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: w * 2, background: '#111', border: `8px solid ${INK}`, borderRadius: 60, boxShadow: `12px 12px 0 ${INK}`, overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: 14, borderRadius: 46, background: '#F7F8F6', overflow: 'hidden'}}>{children}</div>
  </div>
);

type Cam = {s: number; x: number; y: number; r: number};
type Sc = {from: number; cam?: (u: number, t: number) => Partial<Cam>; render: (t: number) => React.ReactNode; hud?: (t: number) => React.ReactNode};
const push = (a: number, b: number) => (u: number) => ({s: a + (b - a) * ease(u)});

const STEPS: [string, string][] = [
  ['ASAS & OPERASI', 'asas'],
  ['PECAHAN', 'pecahan'],
  ['KEMBANGAN', 'kembangan'],
  ['PEMFAKTORAN', 'pemfaktoran'],
  ['PERSAMAAN LINEAR', 'linear'],
];
const LEVELS: [string, string, string][] = [
  ['SEKOLAH MENENGAH', '🏫', 'sekolah'],
  ['MATRIKULASI', '📘', 'matrikulasi'],
  ['KOLEJ', '🎒', 'kolej'],
  ['UNIVERSITI', '🎓', 'universiti'],
];

const SC: Sc[] = [
  /* 1 — MITOS: formula cards flying and piling up on a desk, kid confused */
  {
    from: 0,
    cam: push(1.0, 1.08),
    render: (t) => (
      <>
        <div style={{position: 'absolute', left: 0, top: 1500, width: 1080, height: 30, background: '#FFFFFF', border: `6px solid ${INK}`}} />
        {FORMS.map((f, i) => {
          const at = 1.4 + i * 0.32;
          const k = eo(lin(t, at, at + 0.5));
          if (k <= 0) return null;
          const tx = [300, 760, 420, 690, 250, 820, 540, 380][i];
          const ty = [1440, 1430, 1370, 1360, 1300, 1290, 1230, 1170][i];
          return <Formula key={i} text={f} x={lerpN(i % 2 ? 1200 : -200, tx, k)} y={lerpN(500, ty, k) - Math.sin(k * Math.PI) * 200} r={((i * 37) % 24) - 12} s={0.7} />;
        })}
        <A x={0} y={760} w={560} {...KID} expr="confused" fret poses={[{t: 0, h: 'scratch'}]} />
      </>
    ),
    hud: (t) => (
      <>
        <Tag at={0.2} text="MITOS ALGEBRA" x={540} y={470} bg={RED} color="#FFFFFF" rot={-3} size={58} />
        <Tag at={wt(0, 'hafal')} text="HAFAL RUMUS = SKOR?" x={600} y={640} bg="#FFFFFF" rot={3} size={50} />
      </>
    ),
  },
  /* 2 — SALAH stamp, then blueprint graph: weak base → score line drops */
  {
    from: ls(1),
    cam: (u, t) => {
      const k = t - ls(1);
      const sh = k < 0.35 ? (1 - k / 0.35) * 22 : 0;
      return {s: 1.02 + 0.04 * ease(u), x: Math.sin(k * 90) * sh, y: Math.cos(k * 77) * sh};
    },
    render: (t) => {
      const g = ease(lin(t, wt(1, 'kalau'), wt(1, 'kalau') + 0.6));
      const drop = ease(lin(t, wt(1, 'tersekat') - 0.4, wt(1, 'tersekat') + 0.3));
      const pts = [
        [140, 1180],
        [320, 1060],
        [500, 960],
        [680, 900],
        [880, lerpN(840, 1400, drop)],
      ];
      return (
        <>
          {t < wt(1, 'kalau') + 0.2 && (
            <div style={{position: 'absolute', left: 140, top: 700, opacity: 1 - g}}>
              <Card style={{width: 800, padding: 40, textAlign: 'center'}}>
                <div style={{fontFamily: MS, fontWeight: 900, fontSize: 64, color: INK}}>HAFAL RUMUS = SKOR?</div>
              </Card>
            </div>
          )}
          {g > 0 && (
            <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: g}}>
              <path d="M110 760 L110 1440 L980 1440" stroke="#FFFFFF" strokeWidth={8} fill="none" />
              <text x={110} y={740} fontFamily="Montserrat" fontWeight={900} fontSize={34} fill="#FFFFFF">MARKAH</text>
              <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={drop > 0.5 ? RED : YEL} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" strokeDasharray="1400" strokeDashoffset={1400 * (1 - ease(lin(t, wt(1, 'kalau'), wt(1, 'formula'))))} />
              {pts.map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r={14} fill="#FFFFFF" stroke={INK} strokeWidth={5} opacity={lin(t, wt(1, 'kalau') + i * 0.4, wt(1, 'kalau') + i * 0.4 + 0.1)} />
              ))}
              {/* cracked foundation */}
              <rect x={110} y={1460} width={870} height={70} fill="#9FB8DA" stroke={INK} strokeWidth={6} />
              <path d="M330 1460 l30 30 l-20 20 l30 20 M640 1460 l-20 30 l30 15 l-15 25" stroke={RED} strokeWidth={7} fill="none" opacity={lin(t, wt(1, 'asas'), wt(1, 'asas') + 0.3)} />
              <text x={545} y={1508} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={34} fill={INK}>ASAS</text>
            </svg>
          )}
        </>
      );
    },
    hud: (t) => (
      <>
        {t < wt(1, 'kalau') + 0.3 && <Stamp t={t} at={ls(1)} x={540} y={760} text="SALAH" size={170} />}
        <Tag at={wt(1, 'asas')} text="ASAS OPERASI TAK KUKUH" x={540} y={1640} bg={YEL} rot={-2} size={46} />
        {t > wt(1, 'tersekat') && <BigX t={t} at={wt(1, 'tersekat')} x={880} y={1300} size={160} />}
      </>
    ),
  },
  /* 3 — book + 5 syllabus blocks stacking as a staircase */
  {
    from: ls(2),
    cam: push(1.0, 1.04),
    render: (t) => (
      <>
        <Book x={270} y={900} h={600} t={t} rot={-5} />
        {STEPS.map(([s, k], i) => {
          const at = wt(2, k);
          const kk = eo(lin(t, at, at + 0.3));
          if (kk <= 0) return null;
          const x = 560;
          const y = 1240 - i * 150;
          return (
            <div key={s} style={{position: 'absolute', left: x, top: y - (1 - kk) * 300, opacity: kk}}>
              <div style={{width: 460, height: 130, background: ['#FFD23F', '#FF8C42', '#7FD3F7', '#B39DFF', '#2BB673'][i], border: `7px solid ${INK}`, borderRadius: 14, boxShadow: `8px 8px 0 ${INK}`, display: 'flex', alignItems: 'center', gap: 14, padding: '0 16px'}}>
                <div style={{width: 70, height: 70, borderRadius: 35, background: '#FFFFFF', border: `5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MS, fontWeight: 900, fontSize: 40, color: INK}}>{i + 1}</div>
                <div style={{fontFamily: MS, fontWeight: 900, fontSize: s.length > 12 ? 30 : 36, color: INK}}>{s}</div>
              </div>
            </div>
          );
        })}
      </>
    ),
    hud: (t) => <Tag at={wt(2, 'langkah')} text="LANGKAH DEMI LANGKAH" x={540} y={1500} bg="#FFFFFF" rot={4} size={42} />,
  },
  /* 4 — APA YANG LAIN? + bestseller glow */
  {
    from: ls(3),
    cam: push(1.0, 1.1),
    render: (t) => (
      <>
        <div style={{position: 'absolute', left: 90, top: 560}}>
          <Pop at={ls(3)}>
            <Card style={{padding: '24px 40px', background: YEL}}>
              <div style={{fontFamily: MS, fontWeight: 900, fontSize: 72, color: INK}}>APA YANG LAIN?</div>
            </Card>
          </Pop>
        </div>
        <Book x={600} y={1180} h={760} t={t} rot={4} glow={lin(t, wt(3, 'best'), wt(3, 'best') + 0.4)} />
        {t > wt(3, 'best') &&
          Array.from({length: 6}, (_, i) => {
            const u = ((t - wt(3, 'best')) * 0.8 + i / 6) % 1;
            return <div key={i} style={{position: 'absolute', left: 330 + ((i * 113) % 520), top: 1500 - u * 800, fontSize: 40, color: YEL, opacity: Math.sin(u * Math.PI)}}>✦</div>;
          })}
      </>
    ),
    hud: (t) => <CheckRow t={t} at={wt(3, 'best') + 0.2} text="BESTSELLER 2024" x={150} y={1640} />,
  },
  /* 5 — book → phone tutorial + review a**n */
  {
    from: ls(4),
    cam: push(1.0, 1.04),
    render: (t) => {
      const ph = eo(lin(t, wt(4, 'video') - 0.3, wt(4, 'video') + 0.2));
      const step = Math.min(3, Math.floor(Math.max(0, t - wt(4, 'video')) / 0.7));
      return (
        <>
          <Review src="algebra2/rev2.jpg" iw={1320} ih={306} x={60} y={520} w={960} k={lin(t, ls(4) + 0.1, ls(4) + 0.55)} from={-1100} t={t} hl={[
            [232, 140, 600, 195, wt(4, 'kelas')],
            [930, 205, 1300, 262, wt(4, 'cikgu')],
            [40, 262, 330, 315, wt(4, 'cikgu') + 0.3],
          ]} />
          {ph > 0 && (
            <div style={{opacity: ph, transform: `translateY(${(1 - ph) * 200}px)`}}>
              <Phone x={540} y={860} w={440}>
                {['2x + 5 = 15', '2x = 10', 'x = 5'].map((l, i) => (
                  <div key={l} style={{position: 'absolute', top: 70 + i * 120, width: '100%', textAlign: 'center', fontFamily: 'Kalam', fontWeight: 700, fontSize: 64, color: i === 2 ? '#16A34A' : '#1F3A8A', opacity: step >= i ? 1 : 0.15}}>{l}</div>
                ))}
                <div style={{position: 'absolute', top: 470, left: 30, right: 30, height: 10, borderRadius: 5, background: '#D1D5DB'}}>
                  <div style={{width: `${lin(t, wt(4, 'video'), wt(4, 'sendiri')) * 100}%`, height: 10, borderRadius: 5, background: '#FE2C55'}} />
                </div>
                <div style={{position: 'absolute', top: 540, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
                  <div style={{width: 120, height: 120, borderRadius: 60, background: '#FE2C55', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 56}}>▶</div>
                </div>
                <div style={{position: 'absolute', top: 700, width: '100%', textAlign: 'center', fontFamily: MS, fontWeight: 800, fontSize: 30, color: INK}}>VIDEO TUTORIAL</div>
              </Phone>
            </div>
          )}
        </>
      );
    },
    hud: (t) => <Tag at={wt(4, 'bergerak')} text="KELAS BERGERAK" x={760} y={830} bg={YEL} rot={5} size={48} until={wt(4, 'video') - 0.3} />,
  },
  /* 6 — review m**u + 90% gauge */
  {
    from: ls(5),
    cam: push(1.0, 1.05),
    render: (t) => {
      const g = eo(lin(t, wt(5, 'senyum'), wt(5, '90') + 0.2));
      const r = 190;
      const c = 2 * Math.PI * r;
      return (
        <>
          <Review src="algebra2/rev1.jpg" iw={1320} ih={369} x={60} y={500} w={960} k={lin(t, ls(5), ls(5) + 0.45)} from={1100} t={t} hl={[
            [40, 260, 580, 318, wt(5, 'buat')],
            [835, 260, 1300, 318, wt(5, 'ulang')],
          ]} />
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <g transform="translate(540,1260)" opacity={lin(t, wt(5, 'senyum') - 0.3, wt(5, 'senyum'))}>
              <circle r={r} fill="#FFFFFF" stroke={INK} strokeWidth={10} />
              <circle r={r - 34} fill="none" stroke="#DCE6F5" strokeWidth={40} />
              <circle r={r - 34} fill="none" stroke={GRN} strokeWidth={40} strokeDasharray={`${(c - 214) * 0.9 * g} ${c}`} transform="rotate(-90)" strokeLinecap="round" />
              <text y={30} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={110} fill={INK}>{Math.round(90 * g)}%</text>
            </g>
          </svg>
        </>
      );
    },
    hud: (t) => <CheckRow t={t} at={ls(5) + 0.5} text="REPEAT CUSTOMER" x={130} y={1590} />,
  },
  /* 7 — 100+ soalan, kelas online, 3 authors */
  {
    from: ls(6),
    cam: (u) => ({s: 1.12 - 0.12 * ease(u)}),
    render: (t) => {
      const n = Math.round(100 * eo(lin(t, wt(6, '100') - 0.2, wt(6, '100') + 1.0)));
      return (
        <>
          <div style={{position: 'absolute', left: 80, top: 520, display: 'grid', gridTemplateColumns: 'repeat(8, 100px)', gap: 12}}>
            {Array.from({length: Math.round(n * 0.4)}, (_, i) => (
              <div key={i} style={{height: 56, background: '#FFFDF3', border: `4px solid ${INK}`, borderRadius: 8, fontFamily: 'Kalam', fontWeight: 700, fontSize: 22, color: '#1F3A8A', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{['2x+3', 'x²−4', '(a+b)²', '3y=9', '½x', 'x−y', '4a−b', 'x+7'][i % 8]}</div>
            ))}
          </div>
          <BigNum n={`${n}${n >= 100 ? '+' : ''}`} x={540} y={1030} at={wt(6, '100') - 0.2} size={190} />
          <div style={{position: 'absolute', left: 540 - 220, top: 1200, fontFamily: MS, fontWeight: 900, fontSize: 56, color: '#FFFFFF', WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke', width: 440, textAlign: 'center'}}>SOALAN</div>
          <div style={{position: 'absolute', left: 120, top: 1430}}>
            <Pop at={wt(6, 'penulis')}>
              <Card style={{width: 840, padding: '22px 30px'}}>
                <div style={{fontFamily: MS, fontWeight: 800, fontSize: 26, color: '#4B5563', letterSpacing: 2}}>PENULIS</div>
                <div style={{fontFamily: MS, fontWeight: 900, fontSize: 40, color: INK, lineHeight: 1.35}}>
                  NURUL ILMI MESEKAN
                  <br />
                  MM FIZI · SHAHRIL OTHMAN
                </div>
              </Card>
            </Pop>
          </div>
        </>
      );
    },
    hud: (t) => <CheckRow t={t} at={wt(6, 'online')} text="KELAS ONLINE" x={560} y={1300} />,
  },
  /* 8 — 4 levels row, kid proud */
  {
    from: ls(7),
    cam: (u) => ({s: 0.96, x: 18 - 36 * ease(u)}),
    render: (t) => (
      <>
        {LEVELS.map(([l, e, k], i) => (
          <div key={l} style={{position: 'absolute', left: 40 + i * 255, top: 640}}>
            <Pop at={wt(7, k)}>
              <Card style={{width: 230, height: 280, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14}}>
                <div style={{fontSize: 100}}>{e}</div>
                <div style={{fontFamily: MS, fontWeight: 900, fontSize: l.length > 12 ? 22 : 28, color: INK, textAlign: 'center', padding: '0 8px'}}>{l}</div>
              </Card>
            </Pop>
            {i < 3 && t > wt(7, LEVELS[i + 1][2]) && <div style={{position: 'absolute', left: 226, top: 110, fontFamily: MS, fontWeight: 900, fontSize: 50, color: YEL, WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke'}}>→</div>}
          </div>
        ))}
        <A x={250} y={1000} w={600} {...KID} expr={t > wt(7, 'keyakinan') ? 'proud' : 'smile'} poses={[{t: 0, h: 'down'}, {t: wt(7, 'keyakinan'), h: 'thumbs'}]} />
      </>
    ),
    hud: (t) => <Tag at={wt(7, 'keyakinan')} text="KEYAKINAN ASAS ✓" x={540} y={1700} bg={GRN} color="#FFFFFF" rot={-3} size={50} />,
  },
  /* 9 — CTA phone + yellow bag + READY STOCK */
  {
    from: ls(8),
    cam: (u) => ({s: 1.22 - 0.22 * eo(u)}),
    render: (t) => (
      <>
        <Phone x={620} y={520} w={480}>
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#2961AA,#173F78)'}} />
          <div style={{position: 'absolute', left: 60, top: 40}}>
            <Img src={staticFile('algebra2/book.png')} style={{width: 330}} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 300, background: '#FFFFFF', padding: '24px 28px'}}>
            <div style={{fontFamily: MS, fontWeight: 900, fontSize: 32, color: INK}}>Kuasai Algebra</div>
            <div style={{fontFamily: MS, fontWeight: 600, fontSize: 24, color: '#555'}}>FastMaths · Fly High</div>
            <div style={{marginTop: 18, display: 'flex', flexWrap: 'wrap', gap: 10}}>
              {['100+ soalan', 'Video tutorial', 'Kelas online'].map((x) => (
                <div key={x} style={{fontFamily: MS, fontWeight: 800, fontSize: 22, color: INK, background: '#FFE9A8', border: `3px solid ${INK}`, borderRadius: 20, padding: '4px 14px'}}>✓ {x}</div>
              ))}
            </div>
          </div>
        </Phone>
      </>
    ),
    hud: (t) => (
      <>
        <Pop at={wt(8, 'beg') - 0.2} style={{position: 'absolute', left: 60, top: 1330}}>
          <BeliBag size={260} />
        </Pop>
        <Pop at={wt(8, 'beg')} style={{position: 'absolute', left: 115, top: 1160}}>
          <div>
            <DownArrow size={150} />
          </div>
        </Pop>
        <Stamp t={t} at={wt(8, 'tersusun')} x={700} y={1640} text="READY STOCK" color={GRN} size={84} rot={-8} />
      </>
    ),
  },
];
function lerpN(a: number, b: number, k: number) {
  return a + (b - a) * k;
}

export const Algebra2Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let si = 0;
  while (si < SC.length - 1 && t >= SC[si + 1].from) si++;
  const sc = SC[si];
  const end = si < SC.length - 1 ? SC[si + 1].from : ALGEBRA2_S;
  const u = Math.min(1, Math.max(0, (t - sc.from) / Math.max(0.5, end - sc.from)));
  const c: Cam = {s: 1, x: 0, y: 0, r: 0, ...(sc.cam ? sc.cam(u, t) : {s: 1 + 0.03 * u})};
  const cut = t - sc.from < 0.1 ? 1 - (t - sc.from) / 0.1 : 0;
  const world = `translate(${c.x}px, ${c.y}px) rotate(${c.r}deg) scale(${c.s * (1 + cut * 0.03)})`;
  const par = `translate(${c.x * 0.5}px, ${c.y * 0.5}px) scale(${1 + (c.s - 1) * 0.5})`;
  return (
    <AbsoluteFill style={{background: '#173F78', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: par, transformOrigin: '50% 55%'}}>
        <Blueprint set="none" t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{transform: world, transformOrigin: '50% 55%'}}>{sc.render(t)}</AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(4,12,30,0.45) 100%)'}} />
      {sc.hud && sc.hud(t)}
      <Grain />
      <Caption11 t={t} words={W} y={200} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('algebra2/audio.mp3')} />
    </AbsoluteFill>
  );
};
