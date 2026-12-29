// GoSmell11 — Style 11 Blueprint Mythbuster: "Bau ketiak masam bukan sebab peluh busuk".
import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import caps from './captions-gosmell11.json';
import {Amir, AmirProps, INK} from './g11/Amir';
import {BigX, Blueprint, Burst, Caption11, CapWord, CheckRow, GRN, Grain, Label, Pop, RED, RedCircle, Tag, Warn, YEL} from './g11/ui11';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';

export const GOSMELL11_S = 60.7;
const W = caps as CapWord[];
const wt = (line: number, word: string, n = 0) => {
  const m = W.filter((w) => w.line === line && w.text.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(word.toLowerCase()));
  return (m[n] ?? m[0] ?? W.find((w) => w.line === line)!).start;
};
const ls = (line: number) => W.find((w) => w.line === line)!.start;
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (k: number) => k * k * (3 - 2 * k);
const BOT = (k: string) => `gosmell11/${k}.png`;
const BOT_AR = 1508 / 415;

const A: React.FC<AmirProps & {x: number; y: number; flip?: boolean}> = ({x, y, flip, ...p}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: flip ? 'scaleX(-1)' : undefined}}>
    <Amir {...p} />
  </div>
);
const Bottle: React.FC<{k?: string; x: number; y: number; h: number; t: number; rot?: number; float?: boolean; shadow?: boolean}> = ({k = 'original', x, y, h, t, rot = 0, float = true, shadow = true}) => {
  const fy = float ? Math.sin(t * 2.2) * 10 : 0;
  return (
    <div style={{position: 'absolute', left: x - h / BOT_AR / 2, top: y - h / 2 + fy, transform: `rotate(${rot}deg)`}}>
      {shadow && <div style={{position: 'absolute', left: '10%', right: '10%', bottom: -30 - fy, height: 34, borderRadius: '50%', background: 'rgba(5,15,40,0.45)', filter: 'blur(6px)'}} />}
      <Img src={staticFile(BOT(k))} style={{height: h, width: h / BOT_AR, filter: 'drop-shadow(0 0 22px rgba(255,255,255,0.35))'}} />
    </div>
  );
};
const Mist: React.FC<{t: number; at: number; x: number; y: number; dir?: number; dur?: number; color?: string; n?: number}> = ({t, at, x, y, dir = 1, dur = 0.9, color = '#FFFFFF', n = 26}) => {
  if (t < at || t > at + dur + 0.8) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: n}, (_, i) => {
        const r = (Math.sin(i * 91.7) + 1) / 2;
        const r2 = (Math.sin(i * 37.3) + 1) / 2;
        const born = at + (i / n) * dur;
        const u = (t - born) / 0.8;
        if (u < 0 || u > 1) return null;
        const a = (r - 0.5) * 0.7;
        const d = 60 + u * (220 + r2 * 120);
        return <circle key={i} cx={x + dir * Math.cos(a) * d} cy={y + Math.sin(a) * d - u * 30} r={6 + u * 22 * r2} fill={color} opacity={(1 - u) * 0.55} />;
      })}
    </svg>
  );
};
/* microscopic skin surface with bacteria */
const Skin: React.FC<{t: number; t0: number; grow: number; sweat: number; mad?: boolean; cover?: number; mix?: number}> = ({t, t0, grow, sweat, mad, cover = 0, mix = 0}) => {
  const n = Math.round(3 + grow * 13);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <clipPath id="lens">
          <circle cx={540} cy={1000} r={420} />
        </clipPath>
      </defs>
      <circle cx={540} cy={1000} r={432} fill="#0F2A52" stroke={INK} strokeWidth={14} />
      <g clipPath="url(#lens)">
        <rect x={100} y={560} width={880} height={880} fill="#DDEBFA" />
        {/* skin layers */}
        <path d="M100 1120 Q 300 1090 540 1120 T 980 1110 L 980 1440 L 100 1440 Z" fill="#D9925E" stroke={INK} strokeWidth={8} />
        <path d="M100 1210 Q 320 1190 540 1215 T 980 1200 L 980 1440 L 100 1440 Z" fill="#C27A47" />
        {/* hair follicles */}
        {[300, 700].map((x) => (
          <g key={x}>
            <path d={`M${x} 1300 Q ${x - 10} 1180 ${x + 20} 1040 Q ${x + 50} 900 ${x + 30} 800`} stroke={INK} strokeWidth={10} fill="none" />
            <ellipse cx={x} cy={1310} rx={26} ry={34} fill="#A0592C" stroke={INK} strokeWidth={6} />
          </g>
        ))}
        {/* sweat pore + droplets */}
        <path d="M520 1440 L 520 1140 Q 540 1120 560 1140 L 560 1440" fill="#8EC9F2" opacity={0.85} stroke={INK} strokeWidth={6} />
        {Array.from({length: 5}, (_, i) => {
          const u = ((t - t0) * 0.7 + i / 5) % 1;
          return sweat > 0 ? <ellipse key={i} cx={540 + (i - 2) * 70 * u} cy={1110 - u * 40} rx={22} ry={26} fill="#BFE6FF" stroke={INK} strokeWidth={5} opacity={sweat * (u < 0.85 ? 1 : (1 - u) * 6)} /> : null;
        })}
        {/* bacteria */}
        {Array.from({length: n}, (_, i) => {
          const bx = 170 + ((i * 137) % 700);
          const by = 1090 - ((i * 53) % 70) - (i > 8 ? 60 : 0);
          const s = Math.min(1, Math.max(0, (grow * 16 - i + 3) / 2));
          const wob = Math.sin(t * 6 + i) * 4;
          return (
            <g key={i} transform={`translate(${bx} ${by + wob}) scale(${s})`}>
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <line key={a} x1={0} y1={0} x2={Math.cos((a * Math.PI) / 180) * 46} y2={Math.sin((a * Math.PI) / 180) * 46} stroke={INK} strokeWidth={5} />
              ))}
              <circle r={34} fill="#7BD650" stroke={INK} strokeWidth={6} />
              <circle cx={-11} cy={-6} r={8} fill="#FFF" stroke={INK} strokeWidth={3} />
              <circle cx={11} cy={-6} r={8} fill="#FFF" stroke={INK} strokeWidth={3} />
              <circle cx={-10} cy={-5} r={3.5} fill={INK} />
              <circle cx={12} cy={-5} r={3.5} fill={INK} />
              <path d={mad ? 'M-12 14 Q 0 4 12 14' : 'M-12 10 Q 0 22 12 10'} stroke={INK} strokeWidth={4} fill="none" />
            </g>
          );
        })}
        {/* stink rising */}
        {grow > 0.3 &&
          [0, 1, 2, 3].map((k) => {
            const u = (t * 0.6 + k / 4) % 1;
            return <path key={k} d={`M${250 + k * 170} ${1040 - u * 380} q -26 -26 0 -52 q 26 -26 0 -52 q -26 -26 0 -52`} stroke={mix > 0 ? '#9B7A3A' : '#5FBF3A'} strokeWidth={12} fill="none" strokeLinecap="round" opacity={(grow - 0.3) * 1.4 * (1 - u)} />;
          })}
        {/* thick perfume cloud covering */}
        {cover > 0 && (
          <g opacity={cover}>
            {[0, 1, 2, 3, 4].map((k) => (
              <path key={k} d={`M100 ${1040 - k * 70} Q 240 ${980 - k * 70 + Math.sin(t * 2 + k) * 14} 380 ${1030 - k * 70} T 660 ${1030 - k * 70} T 980 ${1030 - k * 70} L 980 ${1090 - k * 70} L 100 ${1090 - k * 70} Z`} fill={mix > 0 ? ['#E7B6D8', '#C9B27A', '#E7B6D8', '#B9A06A', '#E7B6D8'][k] : '#F7C1DE'} opacity={0.55 + k * 0.08} stroke={INK} strokeWidth={4} />
            ))}
          </g>
        )}
      </g>
      <circle cx={540} cy={1000} r={432} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={0.6} />
      <path d="M260 700 Q 330 630 420 610" stroke="#FFFFFF" strokeWidth={14} fill="none" opacity={0.35} strokeLinecap="round" />
      <text x={540} y={1490} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={34} fill="#FFFFFF" opacity={0.85}>×1000 · ILUSTRASI</text>
    </svg>
  );
};
/* clock for "tengah hari" */
const Clock: React.FC<{t: number; t0: number; x: number; y: number}> = ({t, t0, x, y}) => {
  const h = interpolate(t, [t0, t0 + 1], [-60, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <svg width={260} height={260} viewBox="-130 -130 260 260" style={{position: 'absolute', left: x - 130, top: y - 130}}>
      <circle r={110} fill="#FFFFFF" stroke={INK} strokeWidth={12} />
      {Array.from({length: 12}, (_, i) => (
        <line key={i} x1={0} y1={-92} x2={0} y2={-78} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} />
      ))}
      <line x1={0} y1={0} x2={0} y2={-56} stroke={INK} strokeWidth={12} strokeLinecap="round" transform={`rotate(${h})`} />
      <line x1={0} y1={0} x2={0} y2={-80} stroke={RED} strokeWidth={7} strokeLinecap="round" transform={`rotate(${h * 12})`} />
      <circle r={10} fill={INK} />
      <text y={52} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={26} fill={INK}>12:00</text>
    </svg>
  );
};
const BigNum: React.FC<{n: string; x: number; y: number; at: number; color?: string}> = ({n, x, y, at, color = YEL}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)'}}>
    <Pop at={at}>
      <div style={{width: 210, height: 210, borderRadius: '50%', background: color, border: `10px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 140, color: INK}}>{n}</div>
    </Pop>
  </div>
);
/* layered deo stack: 5 lapis vs nipis */
const Layers: React.FC<{t: number; at: number; x: number; y: number; n: number; bad?: boolean}> = ({t, at, x, y, n, bad}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <rect x={x - 170} y={y} width={340} height={120} rx={20} fill="#D9925E" stroke={INK} strokeWidth={8} />
    {Array.from({length: n}, (_, i) => {
      const k = ease(lin(t, at + i * 0.12, at + i * 0.12 + 0.2));
      return k > 0 ? <rect key={i} x={x - 160} y={y - 26 * (i + 1) + (1 - k) * -40} width={320} height={28} rx={10} fill={bad ? ['#F7C1DE', '#F2A7CE', '#EE92C1', '#E87DB5', '#E269A9'][i] : '#BFE6FF'} stroke={INK} strokeWidth={5} opacity={k} /> : null;
    })}
    <text x={x} y={y + 190} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={48} fill="#FFFFFF" stroke={INK} strokeWidth={10} paintOrder="stroke">{bad ? '5 LAPIS' : 'NIPIS'}</text>
  </svg>
);
const Step: React.FC<{t: number; at: number; i: number; label: string; children: React.ReactNode}> = ({t, at, i, label, children}) => {
  const on = t >= at;
  return (
    <div style={{position: 'absolute', left: 60 + i * 330, top: 1060, width: 300}}>
      <Pop at={at}>
        <div style={{height: 330, background: on ? '#FFFFFF' : '#DDE6F2', border: `8px solid ${INK}`, borderRadius: 24, boxShadow: `10px 10px 0 ${INK}`, position: 'relative', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 14, top: 10, width: 58, height: 58, borderRadius: '50%', background: YEL, border: `5px solid ${INK}`, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 36, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
          {children}
          <div style={{position: 'absolute', bottom: 12, width: '100%', textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 40, color: INK}}>{label}</div>
        </div>
      </Pop>
    </div>
  );
};

/* ---------------- scenes ---------------- */
type Sc = {from: number; set: string; dark?: boolean; zoom?: number; render: (t: number) => React.ReactNode};
const L = {
  hook: 0,
  pelik: ls(1) - 0.1,
  mandi: ls(2),
  bau: ls(3),
  mak: ls(4) - 0.1,
  jernih: ls(5),
  bakt: ls(6),
  salah: ls(7),
  punca: ls(8),
  campur: ls(9),
  dua: ls(10),
  satu: ls(11),
  nipis: ls(12),
  gs: ls(13),
  spray: ls(14),
  step: ls(15),
  kulit: ls(16),
  six: ls(17),
  ingat: ls(20),
  sale: ls(22),
  share: wt(23, 'dan'),
};
const SC: Sc[] = [
  {
    from: L.hook,
    set: 'home',
    render: (t) => (
      <>
        <A x={140} y={480} w={800} expr={t < 1.7 ? 'disgust' : 'shock'} poses={[{t: 0, h: 'armUp'}]} sweat={1} stink={1} outfit="singlet" />
        <RedCircle t={t} at={0.35} x={430} y={1010} rx={120} ry={140} />
        <Tag at={1.2} text="BUKAN" x={760} y={760} bg={RED} color="#FFFFFF" rot={8} size={72} />
        <Tag at={wt(0, 'busuk')} text="PELUH BUSUK?" x={540} y={1470} rot={-3} />
        <BigX t={t} at={wt(0, 'busuk') + 0.3} x={540} y={1470} size={160} />
      </>
    ),
  },
  {
    from: L.pelik,
    set: 'bath',
    zoom: 0.04,
    render: () => (
      <>
        <A x={190} y={500} w={700} expr="confused" poses={[{t: 0, h: 'scratch'}]} outfit="singlet" look={-1} />
        <Tag at={L.pelik + 0.2} text="???" x={820} y={600} bg="#FFFFFF" rot={10} size={80} />
      </>
    ),
  },
  {
    from: L.mandi,
    set: 'bath',
    render: (t) => (
      <>
        <A x={170} y={480} w={740} expr={t < wt(2, 'tonyoh') ? 'smile' : 'grin'} poses={[{t: 0, h: 'hold'}, {t: wt(2, 'tonyoh') - 0.2, h: 'spray'}]} prop={t < wt(2, 'tonyoh') - 0.2 ? 'towel' : 'deo'} outfit="singlet" />
        <Tag at={L.mandi + 0.15} text="BARU MANDI ✓" x={540} y={1490} bg={GRN} color="#FFFFFF" />
        {t > wt(2, 'tonyoh') && [0, 1, 2].map((k) => <Mist key={k} t={t} at={wt(2, 'tonyoh') + k * 0.5} x={350} y={740} dir={-1} dur={0.35} color="#FBD3EA" n={14} />)}
        <Tag at={wt(2, 'wangi')} text="WANGI SATU KETIAK" x={760} y={560} bg={YEL} rot={6} size={44} />
      </>
    ),
  },
  {
    from: L.bau,
    set: 'city',
    render: (t) => (
      <>
        <Clock t={t} t0={L.bau} x={840} y={620} />
        <A x={120} y={520} w={720} expr="disgust" poses={[{t: 0, h: 'sniff'}]} sweat={ease(lin(t, L.bau, L.bau + 0.6))} stink={ease(lin(t, L.bau + 0.4, L.bau + 1))} outfit="tee" />
        <Tag at={wt(3, 'naik')} text="NAIK BAU!" x={760} y={1460} bg={RED} color="#FFFFFF" rot={-6} />
      </>
    ),
  },
  {
    from: L.mak,
    set: 'kampung',
    zoom: 0.08,
    render: (t) => (
      <>
        <A x={90} y={360} w={900} expr="shout" poses={[{t: 0, h: 'shout'}]} prop="none" outfit="tee" sweat={1} />
        <Tag at={L.mak + 0.05} text="MAK!" x={540} y={470} bg={YEL} rot={-8} size={110} />
        <div style={{position: 'absolute', left: 760, top: 1200, transform: `rotate(${Math.sin(t * 30) * 8}deg)`}}>
          <svg width={160} height={240} viewBox="-60 -110 120 200">
            <rect x={-46} y={-70} width={92} height={150} rx={14} fill="#F2793A" stroke={INK} strokeWidth={8} />
            <rect x={-30} y={-104} width={60} height={38} rx={8} fill="#E8E8E8" stroke={INK} strokeWidth={6} />
            <text y={14} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={28} fill={INK}>DEO</text>
          </svg>
        </div>
        <Tag at={wt(4, 'function')} text="ROSAK KE?!" x={810} y={1500} bg="#FFFFFF" rot={8} size={46} />
      </>
    ),
  },
  {
    from: L.jernih,
    set: 'lab',
    render: (t) => {
      const k = ease(lin(t, L.jernih, L.jernih + 0.5));
      return (
        <>
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <g transform={`translate(540 ${960 + Math.sin(t * 2) * 12}) scale(${0.6 + 0.4 * k})`}>
              <path d="M0 -330 C 60 -200 230 -40 230 110 C 230 250 125 330 0 330 C -125 330 -230 250 -230 110 C -230 -40 -60 -200 0 -330 Z" fill="#9BD3F5" stroke={INK} strokeWidth={14} />
              <path d="M-140 60 C -150 160 -90 240 -20 260" stroke="#FFFFFF" strokeWidth={26} fill="none" strokeLinecap="round" opacity={0.8} />
              <ellipse cx={-90} cy={-40} rx={30} ry={50} fill="#FFFFFF" opacity={0.85} />
              <ellipse cx={0} cy={180} rx={150} ry={40} fill="#6FB7E8" opacity={0.5} />
            </g>
          </svg>
          <Label t={t} at={wt(5, 'jernih')} text="HAMPIR JERNIH" x={780} y={600} tx={640} ty={760} />
          <Label t={t} at={wt(5, 'berbau')} text="TAK BERBAU" x={290} y={1430} tx={420} ty={1180} />
        </>
      );
    },
  },
  {
    from: L.bakt,
    set: 'lab',
    zoom: 0.06,
    render: (t) => (
      <>
        <Skin t={t} t0={L.bakt} grow={ease(lin(t, wt(6, 'membiak') - 0.6, wt(6, 'membiak') + 0.6)) * 0.85 + 0.15} sweat={t > wt(6, 'jumpa') - 0.2 ? 1 : 0} />
        <Label t={t} at={wt(6, 'bakteria')} text="BAKTERIA KULIT" x={760} y={540} tx={640} ty={1030} />
        <Label t={t} at={wt(6, 'jumpa')} text="PELUH" x={300} y={540} tx={540} ty={1100} />
        <Tag at={wt(6, 'membiak')} text="MEMBIAK = BAU" x={540} y={1560} bg={GRN} color="#FFFFFF" rot={-3} />
      </>
    ),
  },
  {
    from: L.salah,
    set: 'home',
    render: (t) => (
      <>
        <Warn at={L.salah + 0.05} x={540} y={520} s={0.8} />
        <A x={-40} y={640} w={620} expr="grin" poses={[{t: 0, h: 'spray'}]} prop="perfume" outfit="singlet" />
        {[0, 1, 2, 3, 4].map((k) => <Mist key={k} t={t} at={wt(7, 'tebal') - 0.6 + k * 0.4} x={360} y={900} dir={-1} dur={0.3} color="#F7A8D2" n={16} />)}
        <Layers t={t} at={wt(7, 'tebal')} x={800} y={1180} n={5} bad />
        <Tag at={wt(7, 'tutup')} text="TUTUP BAU JE" x={790} y={820} bg="#F7A8D2" rot={6} />
      </>
    ),
  },
  {
    from: L.punca,
    set: 'lab',
    render: (t) => (
      <>
        <Skin t={t} t0={L.punca} grow={0.85} sweat={1} cover={1} />
        <Label t={t} at={L.punca + 0.1} text="WANGI DI ATAS" x={760} y={520} tx={620} ty={780} />
        <Label t={t} at={wt(8, 'punca')} text="BAKTERIA MASIH ADA" x={420} y={1560} tx={460} ty={1060} />
      </>
    ),
  },
  {
    from: L.campur,
    set: 'home',
    zoom: 0.05,
    render: (t) => {
      const k = ease(lin(t, L.campur + 0.2, L.campur + 1.2));
      return (
        <>
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const a = t * 1.6 + i;
              const r = 160 * (1 - k * 0.6);
              return <circle key={i} cx={540 + Math.cos(a) * r + (i % 2 ? -1 : 1) * (1 - k) * 160} cy={700 + Math.sin(a) * r * 0.6} r={90} fill={i % 2 ? '#7BD650' : '#F7A8D2'} opacity={0.7 * (1 - k)} stroke={INK} strokeWidth={5} />;
            })}
            <circle cx={540} cy={700} r={210 * k} fill="#A88A4A" opacity={0.9} stroke={INK} strokeWidth={8} />
            {k > 0.6 && <text x={540} y={740} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={140} fill="#FFFFFF" stroke={INK} strokeWidth={12} paintOrder="stroke">??</text>}
          </svg>
          <Tag at={L.campur + 0.1} text="WANGI + PELUH" x={540} y={420} bg="#FFFFFF" rot={-3} size={50} />
          <A x={290} y={1000} w={500} expr="disgust" poses={[{t: 0, h: 'sniff'}]} outfit="tee" sweat={1} />
          <Tag at={wt(9, 'pelik')} text="LAGI PELIK!" x={830} y={1350} bg={RED} color="#FFFFFF" rot={8} />
        </>
      );
    },
  },
  {
    from: L.dua,
    set: 'kitchen',
    render: () => (
      <>
        <A x={100} y={560} w={640} expr="smile" poses={[{t: 0, h: 'point'}]} outfit="baju" talk />
        <BigNum n="2" x={830} y={720} at={wt(10, 'dua')} />
        <Tag at={wt(10, 'dulu')} text="PERCUMA, BUAT DULU" x={760} y={960} bg="#FFFFFF" rot={5} size={40} />
      </>
    ),
  },
  {
    from: L.satu,
    set: 'bath',
    render: (t) => (
      <>
        <A x={330} y={520} w={680} expr="smile" poses={[{t: 0, h: 'armUp'}, {t: wt(11, 'kering') - 0.3, h: 'pat'}]} prop="towel" outfit="singlet" sweat={1 - ease(lin(t, wt(11, 'kering'), wt(11, 'kering') + 0.8))} />
        <BigNum n="1" x={190} y={640} at={L.satu} />
        <CheckRow t={t} at={wt(11, 'kering')} text="KERING BETUL" x={70} y={1430} />
      </>
    ),
  },
  {
    from: L.nipis,
    set: 'bath',
    render: (t) => (
      <>
        <BigNum n="2" x={540} y={560} at={L.nipis} />
        <Layers t={t} at={wt(12, 'nipis') - 0.1} x={290} y={1050} n={1} />
        <Layers t={t} at={wt(12, 'lapis') - 0.6} x={790} y={1050} n={5} bad />
        <BigX t={t} at={wt(12, 'lapis') + 0.1} x={790} y={980} size={300} />
        <CheckRow t={t} at={wt(12, 'nipis')} text="NIPIS JE" x={170} y={1380} />
      </>
    ),
  },
  {
    from: L.gs,
    set: 'home',
    render: (t) => (
      <>
        <Burst t={t} x={540} y={980} />
        <Bottle k="original" x={600} y={1000} h={860 * ease(lin(t, wt(13, 'gosmell') - 0.25, wt(13, 'gosmell') + 0.2)) + 1} t={t} />
        <A x={-80} y={720} w={560} expr="grin" poses={[{t: 0, h: 'thumbs'}]} outfit="baju" />
        <Tag at={wt(13, '90')} text="90 ML" x={880} y={560} bg={YEL} rot={8} />
      </>
    ),
  },
  {
    from: L.spray,
    set: 'bath',
    zoom: 0.05,
    render: (t) => (
      <>
        <Bottle k="original" x={300} y={1000} h={760} t={t} rot={18} float={false} shadow={false} />
        <Mist t={t} at={L.spray + 0.3} x={380} y={680} dur={1.6} n={40} color="#E9F6FF" />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <path d="M560 1120 Q 760 1060 980 1120 L 980 1400 Q 760 1360 560 1400 Z" fill="#D9925E" stroke={INK} strokeWidth={8} />
          <path d={`M580 1180 Q 760 1140 ${580 + 380 * ease(lin(t, wt(14, 'ratakan'), wt(14, 'nipis') + 0.3))} 1180`} stroke="#BFE6FF" strokeWidth={30} fill="none" strokeLinecap="round" opacity={0.9} />
        </svg>
        <Tag at={wt(14, 'spray')} text="SPRAY" x={820} y={600} bg="#FFFFFF" rot={6} />
        <Tag at={wt(14, 'nipis')} text="RATA & NIPIS" x={770} y={1500} bg={GRN} color="#FFFFFF" rot={-4} />
      </>
    ),
  },
  {
    from: L.step,
    set: 'bath',
    render: (t) => (
      <>
        <Step t={t} at={wt(15, 'goncang')} i={0} label="GONCANG">
          <div style={{position: 'absolute', left: 105, top: 60, transform: `rotate(${t < wt(15, 'sembur') ? Math.sin(t * 34) * 18 : 0}deg)`}}>
            <Img src={staticFile(BOT('original'))} style={{height: 200}} />
          </div>
        </Step>
        <Step t={t} at={wt(15, 'sembur')} i={1} label="SEMBUR">
          <div style={{position: 'absolute', left: 60, top: 70, transform: 'rotate(25deg)'}}>
            <Img src={staticFile(BOT('original'))} style={{height: 190}} />
          </div>
          <svg width={300} height={330} style={{position: 'absolute', inset: 0}}>
            {Array.from({length: 10}, (_, i) => {
              const u = ((t * 1.4 + i / 10) % 1);
              return <circle key={i} cx={150 + u * 120} cy={100 + Math.sin(i * 7) * 40 * u} r={4 + u * 10} fill="#9BD3F5" opacity={(1 - u) * (t > wt(15, 'sembur') ? 1 : 0)} />;
            })}
          </svg>
        </Step>
        <Step t={t} at={wt(15, 'tunggu')} i={2} label="TUNGGU KERING">
          <svg width={300} height={330} style={{position: 'absolute', inset: 0}}>
            <path d="M110 70 L190 70 L160 150 L190 230 L110 230 L140 150 Z" fill="#FFF3C4" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            <path d={`M118 ${78 + lin(t, wt(15, 'tunggu'), wt(15, 'tunggu') + 2) * 60} L182 ${78 + lin(t, wt(15, 'tunggu'), wt(15, 'tunggu') + 2) * 60} L150 148 Z`} fill="#F2B33D" />
            <path d={`M150 ${222 - lin(t, wt(15, 'tunggu'), wt(15, 'tunggu') + 2) * 50} L 180 222 L 120 222 Z`} fill="#F2B33D" />
          </svg>
        </Step>
        <A x={360} y={520} w={360} expr="smile" poses={[{t: 0, h: 'thumbs'}]} outfit="singlet" />
        <CheckRow t={t} at={wt(15, 'baju')} text="BARU PAKAI BAJU" x={130} y={1470} />
      </>
    ),
  },
  {
    from: L.kulit,
    set: 'home',
    render: (t) => (
      <>
        <Burst t={t} x={540} y={1000} color="#8CC6FF" o={0.25} />
        <Bottle k="original" x={540} y={980} h={780} t={t} />
        <Tag at={wt(16, 'semua')} text="SEMUA JENIS KULIT" x={540} y={1490} bg={YEL} rot={-3} />
      </>
    ),
  },
  {
    from: L.six,
    set: 'laundry',
    render: (t) => {
      const keys: [string, string, number][] = [
        ['original', 'original', wt(18, 'original')],
        ['kiwi', 'king', wt(18, 'king')],
        ['berry', 'buzz', wt(18, 'buzz')],
        ['melon', 'moon', wt(19, 'moon')],
        ['lime', 'lust', wt(19, 'lust')],
        ['vanilla', 'vogue', wt(19, 'vogue')],
      ];
      const names = ['ORIGINAL', 'KING KIWI', 'BUZZ BERRY', 'MOON MELON', 'LUST LIME', 'VOGUE VANILLA'];
      const cols = ['#1E4FC2', '#3DBE2A', '#D6339A', '#1DB0DC', '#F2941C', '#7A4E22'];
      let cur = -1;
      keys.forEach(([, , at], i) => {
        if (t >= at - 0.1) cur = i;
      });
      return (
        <>
          <BigNum n="6" x={540} y={560} at={wt(17, '6')} color="#FFFFFF" />
          {keys.map(([k, , at], i) => {
            const row = i < 3 ? 0 : 1;
            const col = i % 3;
            const show = t >= at - 0.15;
            const big = i === cur;
            return show ? (
              <React.Fragment key={k}>
                <Pop at={at - 0.15}>
                  <Bottle k={k} x={200 + col * 340} y={900 + row * 520} h={big ? 470 : 400} t={t + i} />
                </Pop>
              </React.Fragment>
            ) : null;
          })}
          {cur >= 0 && (
            <div style={{position: 'absolute', top: 1690, width: '100%', textAlign: 'center'}}>
              <span style={{background: cols[cur], color: '#FFFFFF', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 56, padding: '8px 26px', border: `6px solid ${INK}`, borderRadius: 14}}>{names[cur]}</span>
            </div>
          )}
        </>
      );
    },
  },
  {
    from: L.ingat,
    set: 'kampung',
    render: (t) => (
      <>
        <A x={460} y={520} w={600} expr={t < wt(21, 'sapu') ? 'normal' : 'wink'} poses={[{t: 0, h: 'point'}, {t: wt(21, 'sapu'), h: 'thumbs'}]} outfit="baju" talk />
        <Tag at={L.ingat + 0.1} text="JUJURNYA..." x={300} y={560} bg="#FFFFFF" rot={-5} size={54} />
        <Tag at={wt(20, 'petua')} text="PETUA TETAP KENA BUAT" x={360} y={760} bg={YEL} rot={-3} size={38} />
        <CheckRow t={t} at={wt(21, 'nipis')} text="NIPIS JE" x={60} y={1020} />
        <CheckRow t={t} at={wt(21, 'kering')} text="TUNGGU KERING" x={60} y={1190} />
      </>
    ),
  },
  {
    from: L.sale,
    set: 'city',
    render: (t) => (
      <>
        <Burst t={t} x={540} y={900} color={YEL} o={0.3} />
        <Bottle k="original" x={540} y={880} h={740} t={t} />
        <Tag at={wt(22, 'sale')} text="SALE" x={830} y={560} bg={RED} color="#FFFFFF" rot={12} size={84} />
        <Pop at={wt(22, 'beg')} style={{position: 'absolute', left: 120, top: 1180}}>
          <BeliBag size={260} />
        </Pop>
        <Pop at={wt(22, 'beg') + 0.15} style={{position: 'absolute', left: 470, top: 1330}}>
          <div style={{transform: `translateY(${Math.abs(Math.sin(t * 6)) * 22}px)`}}>
            <DownArrow size={140} />
          </div>
        </Pop>
      </>
    ),
  },
  {
    from: L.share,
    set: 'home',
    render: (t) => (
      <>
        <A x={-20} y={500} w={620} expr="grin" poses={[{t: 0, h: 'spray'}]} prop="perfume" outfit="tee" friend sweat={1} />
        {[0, 1].map((k) => <Mist key={k} t={t} at={L.share + 0.2 + k * 0.6} x={330} y={760} dir={-1} dur={0.35} color="#F7A8D2" n={14} />)}
        <Label t={t} at={L.share + 0.3} text="KAWAN KAU" x={300} y={470} tx={300} ty={600} />
        <A x={600} y={720} w={480} expr="shout" poses={[{t: 0, h: 'shout'}]} outfit="baju" flip />
        <Tag at={wt(23, 'kawan') - 0.2} text="TUNGGU DULU!" x={760} y={620} bg={YEL} rot={6} size={64} />
        <Tag at={wt(23, 'basah')} text="↗ SHARE KAT DIA" x={540} y={1500} bg="#FFFFFF" rot={-3} />
      </>
    ),
  },
];

const SFX: [string, number, number][] = [
  ['sfx3', 0.35, 0.3], // circle pop
  ['sfx3', L.mak, 0.35],
  ['sfx3', wt(11, 'kering'), 0.3],
  ['sfx3', wt(12, 'nipis'), 0.3],
  ['sfx4', wt(13, 'gosmell') - 0.25, 0.45],
  ['sfx3', wt(22, 'beg'), 0.6],
];

export const GoSmell11Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let si = 0;
  while (si < SC.length - 1 && t >= SC[si + 1].from) si++;
  const sc = SC[si];
  const end = si < SC.length - 1 ? SC[si + 1].from : GOSMELL11_S;
  const p = (t - sc.from) / Math.max(0.5, end - sc.from);
  const z = 1 + (sc.zoom ?? 0.03) * p;
  const shake = t - sc.from < 0.12 ? Math.sin(t * 90) * 6 : 0;
  return (
    <AbsoluteFill style={{background: '#173F78'}}>
      <Blueprint set={sc.set} t={t} px={-p * 30} dark={sc.dark} />
      <AbsoluteFill style={{transform: `scale(${z}) translateX(${shake}px)`, transformOrigin: '50% 55%'}}>{sc.render(t)}</AbsoluteFill>
      <Grain />
      <Caption11 t={t} words={W} y={210} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('gosmell11/voice.mp3')} />
      {SFX.map(([s, at, v], i) => (
        <Sequence key={i} from={Math.round(at * fps)}>
          <Audio src={staticFile(`alltou/${s}.mp3`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
