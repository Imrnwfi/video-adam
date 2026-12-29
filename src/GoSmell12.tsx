// GoSmell12 — Style 11 Blueprint Mythbuster #2: "Makin tebal tenyeh deodoran, makin cepat melekit".
// Character Danial (our own rig variant: quiff hair, kemeja + slack). Scene/camera plan follows the user's storyboard.
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import caps from './captions-gosmell12.json';
import {AmirProps, INK} from './g11/Amir';
import {Env, EnvK} from './g11/env11';
import {BigX, Blueprint, Caption11, CapWord, CheckRow, GRN, Grain, Label, Pop, RED, Tag, Warn, YEL} from './g11/ui11';
import {A, AFace, APit, BigNum, Bottle, Bubble, Fruit, Layers, Mist, Motion, Skin, Spec} from './GoSmell11';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';

export const GOSMELL12_S = 61.6;
const W = caps as CapWord[];
const wt = (line: number, word: string, n = 0) => {
  const m = W.filter((w) => w.line === line && w.text.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(word.toLowerCase()));
  return (m[n] ?? m[0] ?? W.find((w) => w.line === line)!).start;
};
const ls = (line: number) => W.find((w) => w.line === line)!.start;
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (k: number) => k * k * (3 - 2 * k);
const eo = (k: number) => 1 - Math.pow(1 - k, 3);

/* Danial = our rig with his own look */
const DAN: Partial<AmirProps> = {hair: 'quiff', skinTone: '#C68A5C', bottom: 'slack', outfit: 'kemeja', seed: 7};

/* paint-brush style deo strokes accumulating on the armpit */
const Strokes: React.FC<{t: number; t0: number; x: number; y: number; n: number}> = ({t, t0, x, y, n}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    {Array.from({length: n}, (_, i) => {
      const k = eo(lin(t, t0 + i * 0.42, t0 + i * 0.42 + 0.25));
      return k > 0 ? <path key={i} d={`M${x - 120} ${y - 120 + i * 40} q 120 ${-30 + i * 6} 240 ${10 - i * 4}`} stroke={['#FFFFFF', '#F7E3F0', '#F7C1DE', '#F2A7CE', '#EE92C1'][i]} strokeWidth={46} strokeLinecap="round" fill="none" opacity={0.82} strokeDasharray={`${300 * k} 400`} /> : null;
    })}
  </svg>
);
const Steamy: React.FC<{t: number; x: number; y: number; k: number}> = ({t, x, y, k}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    {[0, 1, 2, 3].map((i) => {
      const u = (t * 0.9 + i / 4) % 1;
      return <path key={i} d={`M${x + (i - 1.5) * 34} ${y - u * 200} q -18 -24 0 -48 q 18 -24 0 -48`} stroke="#FFFFFF" strokeWidth={12} fill="none" strokeLinecap="round" opacity={k * (1 - u) * 0.9} />;
    })}
  </svg>
);
/* technical "collision" diagram: perfume waves vs odour waves */
const Collide: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const k = ease(lin(t, t0, t0 + 1.6));
  const wave = (x0: number, dir: number, c: string, ph: number) =>
    Array.from({length: 4}, (_, j) => {
      const pts = Array.from({length: 40}, (_, i) => {
        const x = x0 + dir * i * 9 * k;
        const y = 700 + j * 70 + Math.sin(i * 0.5 + t * 6 * dir + ph + j) * 22;
        return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
      }).join(' ');
      return <path key={j} d={pts} stroke={c} strokeWidth={9} fill="none" strokeLinecap="round" />;
    });
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <rect x={60} y={480} width={960} height={720} rx={24} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeDasharray="16 10" opacity={0.6} />
      {wave(90, 1, '#F7A8D2', 0)}
      {wave(990, -1, '#7BD650', 1)}
      {k > 0.85 && (
        <g transform={`translate(540 805) scale(${0.6 + 0.4 * ease(lin(t, t0 + 1.4, t0 + 1.8))})`}>
          <circle r={140} fill="#A88A4A" stroke={INK} strokeWidth={10} />
          <circle r={110} fill="#C2A564" />
          {Array.from({length: 8}, (_, i) => <line key={i} x1={0} y1={-150} x2={0} y2={-200} stroke="#FFFFFF" strokeWidth={8} transform={`rotate(${i * 45 + t * 30})`} />)}
          <text y={36} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={100} fill="#FFFFFF" stroke={INK} strokeWidth={10} paintOrder="stroke">??</text>
        </g>
      )}
      <text x={140} y={540} fontFamily="Montserrat" fontWeight={900} fontSize={34} fill="#F7A8D2">WANGI →</text>
      <text x={940} y={540} textAnchor="end" fontFamily="Montserrat" fontWeight={900} fontSize={34} fill="#7BD650">← BAU PELUH + BAKTERIA</text>
    </svg>
  );
};

/* ---------------- timeline ---------------- */
const L = {
  hook: 0,
  whip: wt(0, 'melekit') - 0.1,
  biar: ls(1) - 0.05,
  intro: ls(2),
  tenyeh: ls(3),
  sarung: ls(4),
  lrt: ls(5),
  bukan: ls(6),
  zoom: ls(7),
  campur: ls(9),
  dua: ls(11),
  split: ls(12),
  gs: ls(15),
  spray: ls(17),
  kulit: ls(19),
  six: ls(20),
  ingat: ls(25),
  cta: ls(27),
};
type Cam = {s: number; x: number; y: number; r: number};
type Sc = {from: number; env: EnvK | 'none'; cam?: (u: number, t: number) => Partial<Cam>; render: (t: number) => React.ReactNode; hud?: (t: number) => React.ReactNode};
const push = (a: number, b: number) => (u: number) => ({s: a + (b - a) * ease(u)});

const VAR: [string, string, string, string, number][] = [
  ['original', 'ORIGINAL', 'TANPA PEWANGI', '#1E4FC2', wt(21, 'original')],
  ['kiwi', 'KING KIWI', '', '#3DBE2A', wt(22, 'king')],
  ['berry', 'BUZZ BERRY', '', '#D6339A', wt(23, 'buzz')],
  ['melon', 'MOON MELON', '', '#1DB0DC', wt(23, 'moon')],
  ['lime', 'LUST LIME', '', '#F2941C', wt(24, 'lust')],
  ['vanilla', 'VOGUE VANILLA', '', '#7A4E22', wt(24, 'vogue')],
];

const SC: Sc[] = [
  /* 0 — hook: fast push-in on wet sticky kemeja armpit */
  {
    from: L.hook,
    env: 'office',
    cam: (u, t) => ({s: 1 + 0.35 * eo(lin(t, 0, 0.7)), x: -60 * eo(lin(t, 0, 0.7)), y: -40 * eo(lin(t, 0, 0.7))}),
    render: (t) => (
      <>
        <APit cx={460} cy={1040} w={1300} {...DAN} expr="worry" turn={-0.45} tilt={-6} poses={[{t: 0, h: 'armUp'}]} sweat={1} hot={0.6} shadow={false} />
        {/* sticky shine strands */}
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          {[0, 1, 2].map((i) => <path key={i} d={`M${400 + i * 40} ${990 + i * 10} q 6 ${40 + Math.sin(t * 4 + i) * 10} 0 ${70 + i * 10}`} stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.85} />)}
          <ellipse cx={470} cy={1030} rx={60} ry={24} fill="#FFFFFF" opacity={0.35} transform="rotate(-20 470 1030)" />
        </svg>
      </>
    ),
    hud: (t) => (
      <>
        <Tag at={0.5} text="5 LAPIS = MELEKIT?" x={600} y={1500} bg="#FFFFFF" rot={-3} size={56} />
        <BigX t={t} at={wt(0, 'bau') - 0.1} x={600} y={1500} size={150} />
      </>
    ),
  },
  /* 0b — whip-pan to Danial's shocked face */
  {
    from: L.whip,
    env: 'office',
    cam: (u, t) => ({x: -700 * (1 - eo(lin(t, L.whip, L.whip + 0.28))), s: 1.05}),
    render: (t) => (
      <>
        <Motion t={t} t0={L.whip} t1={L.whip + 0.4} x={-80} y={500} h={900} />
        <AFace cx={540} cy={900} w={1250} {...DAN} expr="shock" turn={0.3} tilt={5} poses={[{t: 0, h: 'down'}]} sweat={1} hot={1} shadow={false} />
      </>
    ),
  },
  /* 1 — "Biar betul?" squeaky double-take */
  {
    from: L.biar,
    env: 'office',
    cam: (u, t) => ({s: 1.12 + 0.05 * Math.sin(t * 30) * (1 - u), r: -5}),
    render: () => <AFace cx={500} cy={940} w={1300} {...DAN} expr="confused" turn={-0.4} tilt={-10} poses={[{t: 0, h: 'scratch'}]} shadow={false} />,
    hud: () => <Bubble at={L.biar + 0.05} text="BIAR BETUL?!" x={720} y={520} tx={600} ty={860} size={72} bg="#FFFFFF" />,
  },
  /* 2 — Danial intro, steamy bathroom */
  {
    from: L.intro,
    env: 'bath',
    cam: (u) => ({s: 1.02 + 0.06 * u, x: 20 - 40 * u}),
    render: () => <A x={160} y={430} w={780} {...DAN} outfit="singlet" bottom="kain" expr="smile" turn={0.35} tilt={4} poses={[{t: 0, h: 'towelHead'}]} prop="towel" talk />,
    hud: (t) => (
      <>
        <Label t={t} at={wt(2, 'danial')} text="DANIAL" x={240} y={560} tx={420} ty={680} />
        <Tag at={wt(2, 'satu')} text="SATU SAPU? TAK CAYA" x={560} y={1500} bg={YEL} rot={-3} size={46} />
      </>
    ),
  },
  /* 3 — rubbing deo like a paint brush 1× → 5×, handheld shake */
  {
    from: L.tenyeh,
    env: 'bath',
    cam: (u, t) => ({s: 1.02 + 0.08 * u, x: Math.sin(t * 23) * 7, y: Math.cos(t * 19) * 6, r: Math.sin(t * 11) * 0.8}),
    render: (t) => (
      <>
        <APit cx={430} cy={1060} w={1450} {...DAN} outfit="singlet" bottom="kain" expr="grin" turn={-0.4} tilt={-6} poses={[{t: 0, h: 'armUp'}, {t: L.tenyeh + 0.1, h: 'rub'}]} prop="deo" shadow={false} />
        <Strokes t={t} t0={L.tenyeh + 0.25} x={430} y={1060} n={5} />
      </>
    ),
    hud: (t) => {
      const n = Math.max(1, Math.min(5, Math.floor((t - L.tenyeh - 0.25) / 0.42) + 1));
      return (
        <>
          <div style={{position: 'absolute', left: 780, top: 1080, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 130, color: n >= 5 ? RED : '#FFFFFF', WebkitTextStroke: `12px ${INK}`, paintOrder: 'stroke', transform: `rotate(8deg) scale(${1 + 0.15 * Math.max(0, 1 - ((t - L.tenyeh - 0.25) % 0.42) / 0.2)})`}}>{n}×</div>
          <Tag at={wt(3, 'wangi')} text="MACAM CAT DINDING" x={540} y={1520} bg="#FFFFFF" rot={-3} size={46} />
        </>
      );
    },
  },
  /* 4 — not dry yet, straight into the kemeja, rushing out */
  {
    from: L.sarung,
    env: 'porch',
    cam: (u) => ({s: 1.05 - 0.05 * u, x: 60 - 120 * u}),
    render: (t) => <A x={120 + 200 * ease(lin(t, wt(4, 'pergi'), wt(4, 'kerja') + 0.6))} y={430} w={760} {...DAN} expr="smile" turn={0.6} lean={6} walk={t > wt(4, 'pergi') ? 1.6 : 0} poses={[{t: 0, h: 'chest'}, {t: wt(4, 'pergi'), h: 'down'}]} sweat={0.6} />,
    hud: () => (
      <>
        <Warn at={wt(4, 'kering') - 0.1} x={190} y={520} s={0.65} />
        <Tag at={wt(4, 'kering')} text="BELUM KERING!" x={560} y={520} bg={RED} color="#FFFFFF" rot={-4} />
      </>
    ),
  },
  /* 5 — LRT 2PM, sweating, hiding arms, quick zoom at "rebus" */
  {
    from: L.lrt,
    env: 'lrt',
    cam: (u, t) => {
      const z = eo(lin(t, wt(5, 'rebus') - 0.15, wt(5, 'rebus') + 0.15));
      return {s: 1.02 + 0.4 * z, y: -120 * z, x: 60 * z + Math.sin(t * 9) * 3};
    },
    render: (t) => (
      <>
        <A x={170} y={420} w={760} {...DAN} expr="worry" turn={-0.3} tilt={-4} poses={[{t: 0, h: 'hold'}]} sweat={1} hot={1} />
        <Steamy t={t} x={330} y={830} k={lin(t, wt(5, 'rebus') - 0.3, wt(5, 'rebus'))} />
        <Steamy t={t + 0.5} x={750} y={830} k={lin(t, wt(5, 'rebus') - 0.3, wt(5, 'rebus'))} />
      </>
    ),
    hud: () => (
      <>
        <Tag at={wt(5, '2')} text="2:00 PM" x={850} y={1480} bg={YEL} rot={6} size={64} />
      </>
    ),
  },
  /* 6 — sweat is not the culprit */
  {
    from: L.bukan,
    env: 'lab',
    cam: push(1.05, 1),
    render: (t) => {
      const y = -300 + 1260 * eo(lin(t, L.bukan, L.bukan + 0.35));
      return (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <g transform={`translate(540 ${y})`}>
            <path d="M0 -300 C 55 -180 210 -36 210 100 C 210 228 114 300 0 300 C -114 300 -210 228 -210 100 C -210 -36 -55 -180 0 -300 Z" fill="#9BD3F5" stroke={INK} strokeWidth={14} />
            <ellipse cx={-70} cy={-40} rx={26} ry={44} fill="#FFFFFF" opacity={0.85} />
            <path d="M-36 90 q 36 26 72 0" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
            <circle cx={-46} cy={40} r={9} fill={INK} />
            <circle cx={46} cy={40} r={9} fill={INK} />
          </g>
        </svg>
      );
    },
    hud: () => <Tag at={wt(6, 'bukan')} text="PELUH = BUKAN PUNCA" x={540} y={1480} bg={GRN} color="#FFFFFF" rot={-3} />,
  },
  /* 7 — blueprint zoom: thick layer traps sweat + bacteria; dolly-in */
  {
    from: L.zoom,
    env: 'lab',
    cam: (u) => ({s: 1 + 0.16 * ease(u), y: -40 * u}),
    render: (t) => <Skin t={t} gen={1 + 3 * ease(lin(t, wt(8, 'campur'), wt(8, 'kulit') + 0.4))} sweat={1} cover={eo(lin(t, wt(7, 'tebal') - 0.2, wt(7, 'terperangkap')))} iris={eo(lin(t, L.zoom, L.zoom + 0.35))} />,
    hud: (t) => (
      <>
        <Label t={t} at={wt(7, 'tebal')} text="LAPISAN TEBAL" x={780} y={470} tx={640} ty={760} />
        <Label t={t} at={wt(7, 'terperangkap')} text="PELUH TERPERANGKAP" x={360} y={470} tx={540} ty={1060} />
        <Label t={t} at={wt(8, 'bakteria')} text="BAKTERIA" x={300} y={1600} tx={420} ty={1080} />
      </>
    ),
  },
  /* 8 — perfume waves vs odour waves collide → BAU BERCAMPUR */
  {
    from: L.campur,
    env: 'lab',
    cam: push(1, 1.06),
    render: (t) => <Collide t={t} t0={L.campur + 0.1} />,
    hud: (t) => (
      <>
        <Tag at={wt(10, 'bercampur')} text="BAU BERCAMPUR" x={540} y={1340} bg={RED} color="#FFFFFF" rot={-3} size={64} />
        <AFace cx={540} cy={1640} w={560} {...DAN} expr="disgust" green={lin(t, wt(10, 'pelik'), wt(10, 'pelik') + 0.4)} poses={[{t: 0, h: 'sniff'}]} shadow={false} />
      </>
    ),
  },
  /* 9 — two things, office, numbers beside (not over) face */
  {
    from: L.dua,
    env: 'office',
    cam: (u, t) => ({x: -400 * (1 - eo(lin(t, L.dua, L.dua + 0.3))), s: 1.04 + 0.04 * u}),
    render: (t) => (
      <>
        <Motion t={t} t0={L.dua} t1={L.dua + 0.35} x={700} y={500} h={900} />
        <A x={-20} y={440} w={820} {...DAN} expr="smile" turn={0.35} tilt={4} poses={[{t: 0, h: 'down'}, {t: wt(11, 'dua') - 0.1, h: 'two'}]} talk />
      </>
    ),
    hud: () => (
      <>
        <BigNum n="01" x={880} y={640} at={wt(11, 'dua')} size={170} />
        <BigNum n="02" x={880} y={860} at={wt(11, 'dua') + 0.15} size={170} color="#FFFFFF" />
      </>
    ),
  },
  /* 10 — split screen: 01 dry with towel (top) / 02 thin vs thick (bottom), panning */
  {
    from: L.split,
    env: 'none',
    render: (t) => {
      const two = t >= ls(13) - 0.1;
      const panTop = -60 + 120 * lin(t, L.split, ls(13));
      const panBot = 60 - 120 * lin(t, ls(13), L.gs);
      return (
        <>
          {/* top panel */}
          <div style={{position: 'absolute', left: 30, top: 330, width: 1020, height: 640, overflow: 'hidden', borderRadius: 30, border: `8px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, opacity: two ? 0.55 : 1}}>
            <div style={{position: 'absolute', left: -30 + panTop, top: -330, width: 1080, height: 1920}}>
              <Env k="bath" t={t} />
              <APit cx={460} cy={720} w={1150} {...DAN} outfit="singlet" bottom="kain" expr="smile" turn={-0.4} tilt={-6} poses={[{t: 0, h: 'armUp'}, {t: L.split + 0.2, h: 'pat'}]} prop="towel" shadow={false} />
            </div>
            <div style={{position: 'absolute', left: 20, top: 20}}>
              <Pop at={L.split}>
                <div style={{background: YEL, border: `6px solid ${INK}`, borderRadius: 14, padding: '4px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 56}}>01</div>
              </Pop>
            </div>
            <div style={{position: 'absolute', right: 24, bottom: 24}}>
              <Pop at={wt(12, 'kering')}>
                <div style={{background: t > wt(12, 'kering') ? GRN : '#DDE6F2', color: '#FFFFFF', border: `6px solid ${INK}`, borderRadius: 14, padding: '8px 20px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 52, boxShadow: t > wt(12, 'kering') ? `0 0 40px ${GRN}` : undefined}}>KERING ✓</div>
              </Pop>
            </div>
          </div>
          {/* bottom panel */}
          <div style={{position: 'absolute', left: 30, top: 1000, width: 1020, height: 620, overflow: 'hidden', borderRadius: 30, border: `8px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, background: '#1F5296', opacity: two ? 1 : 0.55}}>
            <div style={{position: 'absolute', left: -30 + panBot, top: -690, width: 1080, height: 1920}}>
              <Layers t={t} at={wt(13, 'nipis') - 0.1} x={300} y={1020} n={1} />
              <Layers t={t} at={wt(14, 'tebal') - 0.6} x={780} y={1020} n={5} bad />
              <BigX t={t} at={wt(14, 'basah')} x={780} y={900} size={260} />
            </div>
            <div style={{position: 'absolute', left: 20, top: 20}}>
              <Pop at={ls(13)}>
                <div style={{background: YEL, border: `6px solid ${INK}`, borderRadius: 14, padding: '4px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 56}}>02</div>
              </Pop>
            </div>
          </div>
        </>
      );
    },
  },
  /* 11 — reveal: low-angle bottle on bathroom counter, slow orbit/push, side pills */
  {
    from: L.gs,
    env: 'counter',
    cam: (u) => ({s: 1.06 + 0.1 * ease(u), x: 40 - 80 * u, r: -2 + 3 * u}),
    render: (t) => {
      const d = eo(lin(t, wt(15, 'gosmell') - 0.3, wt(15, 'gosmell') + 0.2));
      return (
        <>
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <ellipse cx={540} cy={1610} rx={170} ry={30} fill="#5A3A1E" opacity={0.45 * d} />
            {/* reflection on counter */}
          </svg>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: 'scale(1,-1)', transformOrigin: '540px 1610px', opacity: 0.18 * d}}>
            <Bottle k="original" x={540} y={1150} h={920} t={t} float={false} shadow={false} />
          </div>
          <Bottle k="original" x={540} y={1150 + (1 - d) * 160} h={920} t={t} float={false} shadow={false} o={d} />
        </>
      );
    },
    hud: (t) => (
      <>
        <Spec t={t} at={wt(16, '90') - 0.1} x1={610} y1={1520} x2={780} y2={1400} text="90 ML" />
        <Spec t={t} at={wt(15, 'natural')} x1={470} y1={1120} x2={300} y2={1000} text="NATURAL" side={-1} />
        <Spec t={t} at={wt(17, 'spray')} x1={560} y1={760} x2={720} y2={620} text="SPRAY" />
      </>
    ),
  },
  /* 12 — close-up mist: shake → spray → wait */
  {
    from: L.spray,
    env: 'counter',
    cam: push(1, 1.08),
    render: (t) => (
      <>
        <APit cx={420} cy={1080} w={1450} {...DAN} outfit="singlet" bottom="kain" expr="smile" turn={-0.4} tilt={-6} poses={[{t: 0, h: 'armUp'}, {t: L.spray + 0.05, h: 'spray'}, {t: wt(18, 'goncang') - 0.1, h: 'shake'}, {t: wt(18, 'sembur') - 0.1, h: 'spray'}, {t: wt(18, 'tunggu') - 0.1, h: 'down'}]} prop="gosmell" shadow={false} />
        <Mist t={t} at={L.spray + 0.3} x={540} y={940} dir={-1} dur={1.2} n={30} color="#E9F6FF" />
        <Mist t={t} at={wt(18, 'sembur')} x={540} y={940} dir={-1} dur={0.8} n={30} color="#E9F6FF" />
      </>
    ),
    hud: (t) => {
      const st: [string, number][] = [
        ['GONCANG', wt(18, 'goncang')],
        ['SEMBUR', wt(18, 'sembur')],
        ['TUNGGU KERING', wt(18, 'tunggu')],
      ];
      return (
        <>
          <Tag at={wt(17, 'nipis')} text="RATA & NIPIS" x={780} y={520} bg={GRN} color="#FFFFFF" rot={5} size={48} />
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
  /* 13 — all skin types */
  {
    from: L.kulit,
    env: 'counter',
    cam: push(1.04, 1),
    render: (t) => <Bottle k="original" x={540} y={1150} h={920} t={t} float={false} shadow={false} />,
    hud: () => (
      <>
        {['#F1C9A5', '#C98B5E', '#7A4A2A'].map((c, i) => (
          <div key={c} style={{position: 'absolute', left: 90 + i * 330, top: 470}}>
            <Pop at={wt(19, 'semua') + i * 0.1}>
              <div style={{width: 240, height: 110, borderRadius: 55, background: c, border: `7px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 12}}>
                <div style={{width: 60, height: 60, borderRadius: 12, background: GRN, border: `5px solid ${INK}`, color: '#FFF', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✓</div>
              </div>
            </Pop>
          </div>
        ))}
        <Tag at={wt(19, 'semua')} text="ALL SKIN TYPE" x={540} y={680} bg={YEL} rot={-3} />
      </>
    ),
  },
  /* 14 — six variants: horizontal tracking pan across colour panels */
  {
    from: L.six,
    env: 'none',
    render: (t) => {
      let cur = -1;
      VAR.forEach((v, i) => {
        if (t >= v[4] - 0.15) cur = i;
      });
      // camera x: track to current panel with eased move
      let px = 0;
      if (cur >= 0) {
        const prev = Math.max(0, cur - 1);
        const k = eo(lin(t, VAR[cur][4] - 0.15, VAR[cur][4] + 0.12));
        px = (cur === 0 ? -1080 + 1080 * k : prev * 1080 + 1080 * k) * 1;
        if (cur === 0) px = -1080 * (1 - k);
      } else px = -1080;
      return (
        <>
          <div style={{position: 'absolute', left: -px, top: 0, width: 1080 * 7, height: 1920}}>
            {/* intro panel */}
            <div style={{position: 'absolute', left: -1080, top: 0, width: 1080, height: 1920, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
              <Pop at={wt(20, '6')}>
                <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 320, color: YEL, WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke', textShadow: `12px 12px 0 ${INK}`, textAlign: 'center'}}>6</div>
                <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 80, color: '#FFFFFF', WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke', textAlign: 'center'}}>PILIHAN BAU</div>
              </Pop>
            </div>
            {VAR.map(([k, name, sub, col], i) => (
              <div key={k} style={{position: 'absolute', left: i * 1080, top: 0, width: 1080, height: 1920, overflow: 'hidden'}}>
                <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
                  <rect x={40} y={340} width={1000} height={1300} rx={50} fill={col} stroke={INK} strokeWidth={10} />
                  <defs>
                    <pattern id={`vg${i}`} width={50} height={50} patternUnits="userSpaceOnUse">
                      <path d="M50 0 L0 0 L0 50" fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={0.25} />
                    </pattern>
                  </defs>
                  <rect x={40} y={340} width={1000} height={1300} rx={50} fill={`url(#vg${i})`} />
                  <circle cx={540} cy={1000} r={330} fill="#FFFFFF" opacity={0.2} />
                </svg>
                <div style={{position: 'absolute', left: 90, top: 420}}>
                  <Fruit k={k} size={230} />
                </div>
                <Bottle k={k} x={600} y={1010} h={720} t={t + i} />
                <div style={{position: 'absolute', left: 0, right: 0, top: 1400, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: name.length > 11 ? 92 : 108, color: '#FFFFFF', WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke'}}>{name}</div>
                {sub && <div style={{position: 'absolute', left: 0, right: 0, top: 1530, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 52, color: YEL, WebkitTextStroke: `9px ${INK}`, paintOrder: 'stroke'}}>{sub}</div>}
                <div style={{position: 'absolute', right: 80, top: 380, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 50, color: '#FFFFFF', WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke'}}>{i + 1}/6</div>
              </div>
            ))}
          </div>
          {/* motion streaks during pans */}
          {cur >= 0 && t - (VAR[cur][4] - 0.15) < 0.25 && (
            <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
              {Array.from({length: 8}, (_, i) => <line key={i} x1={0} y1={400 + i * 150} x2={1080} y2={400 + i * 150} stroke="#FFFFFF" strokeWidth={6} opacity={0.25} />)}
            </svg>
          )}
        </>
      );
    },
  },
  /* 15 — confident Danial outside the house, 3/4, slight wave; disclaimer card */
  {
    from: L.ingat,
    env: 'porch',
    cam: push(1.08, 1.0),
    render: () => <A x={230} y={440} w={740} {...DAN} expr="smile" turn={-0.45} tilt={-4} lean={-2} poses={[{t: 0, h: 'down'}, {t: L.ingat + 0.3, h: 'wave'}]} talk />,
    hud: (t) => (
      <>
        <div style={{position: 'absolute', left: 40, top: 470}}>
          <Pop at={wt(25, 'kesan')}>
            <div style={{background: '#FFFFFF', border: `5px solid ${INK}`, borderRadius: 12, padding: '10px 18px', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 30, color: INK, boxShadow: `5px 5px 0 ${INK}`, maxWidth: 360}}>Kesan berbeza bagi setiap individu</div>
          </Pop>
        </div>
        <CheckRow t={t} at={wt(26, 'nipis')} text="SAPU NIPIS" x={40} y={1300} />
        <CheckRow t={t} at={wt(26, 'kering')} text="TUNGGU KERING" x={40} y={1460} />
      </>
    ),
  },
  /* 16 — CTA: pull-back from Danial to full frame with bottle beside, bag + arrow */
  {
    from: L.cta,
    env: 'porch',
    cam: (u) => ({s: 1.3 - 0.3 * eo(u), x: 140 * (1 - eo(u)), y: 120 * (1 - eo(u))}),
    render: (t) => (
      <>
        <A x={-40} y={470} w={700} {...DAN} expr="proud" turn={0.45} tilt={4} poses={[{t: 0, h: 'thumbs'}]} />
        <Bottle k="original" x={860} y={1120} h={640} t={t} />
      </>
    ),
    hud: (t) => (
      <>
        <Pop at={wt(27, 'beg')} style={{position: 'absolute', left: 540, top: 1380}}>
          <BeliBag size={230} />
        </Pop>
        <Pop at={wt(27, 'beg') + 0.15} style={{position: 'absolute', left: 800, top: 1480}}>
          <div style={{transform: `translateY(${Math.abs(Math.sin(t * 6)) * 22}px)`}}>
            <DownArrow size={150} />
          </div>
        </Pop>
        <Tag at={wt(28, 'share')} text="↗ SHARE KAT KAWAN" x={760} y={560} bg="#FFFFFF" rot={5} size={46} />
      </>
    ),
  },
];

const SFX: [string, number, number][] = [
  ['sfx3', wt(0, 'bau') - 0.1, 0.3],
  ['sfx3', L.biar, 0.3],
  ['sfx3', wt(12, 'kering'), 0.3],
  ['sfx4', wt(15, 'gosmell') - 0.3, 0.45],
  ['sfx3', wt(27, 'beg'), 0.6],
];

export const GoSmell12Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let si = 0;
  while (si < SC.length - 1 && t >= SC[si + 1].from) si++;
  const sc = SC[si];
  const end = si < SC.length - 1 ? SC[si + 1].from : GOSMELL12_S;
  const u = Math.min(1, Math.max(0, (t - sc.from) / Math.max(0.5, end - sc.from)));
  const c: Cam = {s: 1, x: 0, y: 0, r: 0, ...(sc.cam ? sc.cam(u, t) : {s: 1 + 0.03 * u})};
  const cut = t - sc.from < 0.1 ? 1 - (t - sc.from) / 0.1 : 0;
  const world = `translate(${c.x}px, ${c.y}px) rotate(${c.r}deg) scale(${c.s * (1 + cut * 0.03)})`;
  const par = `translate(${c.x * 0.5}px, ${c.y * 0.5}px) rotate(${c.r * 0.5}deg) scale(${1 + (c.s - 1) * 0.5})`;
  return (
    <AbsoluteFill style={{background: '#173F78', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: par, transformOrigin: '50% 55%'}}>
        <Blueprint set="none" t={t} dark={sc.env === 'lab'} />
      </AbsoluteFill>
      <AbsoluteFill style={{transform: world, transformOrigin: '50% 55%'}}>
        {sc.env !== 'none' && <Env k={sc.env} t={t} />}
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: sc.env === 'none' ? 0 : 0.5}}>
          <defs>
            <pattern id="gOver12" width={60} height={60} patternUnits="userSpaceOnUse">
              <path d="M60 0 L0 0 L0 60" fill="none" stroke="#FFFFFF" strokeWidth={1.5} opacity={0.35} />
            </pattern>
          </defs>
          <rect width={1080} height={1920} fill="url(#gOver12)" />
        </svg>
        {sc.render(t)}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(4,12,30,0.45) 100%)'}} />
      {sc.hud && sc.hud(t)}
      <Grain />
      <Caption11 t={t} words={W} y={200} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('gosmell12/voice.mp3')} />
      {SFX.map(([s, at, v], i) => (
        <Sequence key={i} from={Math.round(at * fps)}>
          <Audio src={staticFile(`alltou/${s}.mp3`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
