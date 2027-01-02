// ICE LERSKIN — Malay Cutaway Comedy (bright flat-vector cutaway rooms, new characters Nadia + Kawan,
// grey "Daki" mascot). Real bottle PNG. Voices: Kawan, Nadia, Maskot Daki, narrator.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import caps from '../captions-icecutaway.json';
import {Handle3} from '../s3/ui3';
import {Bottle, Captions, type Cap, clamp, ease, Footer, Head, lerp, pop, SANS, Stamp, timing, YEL, HyperCam, SpeedLines, type Shot} from './kit';

export const ICECT_S = 38.4;
const C = caps as Cap[];
const {w, ls, wl} = timing(C);
const T = {l1: ls(1), l2: ls(2), l3: ls(3), l4: ls(4), l5: ls(5), l6: ls(6), muka: wl('muka', 4), lengan: wl('lengan', 4), siku: wl('siku', 4), buku: wl('buku', 4), malam: w('malam')};
const OUT = '#1F2033';
const SPK: Record<string, [string, string]> = {K: ['KAWAN', '#7CD4FF'], D: ['NADIA', '#FF9EC4'], M: ['MASKOT DAKI', '#B9B4AE'], N: ['NARATOR', '#fff']};

// ---------- backgrounds ----------
const Sky: React.FC<{t: number}> = ({t}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFD37A" />
        <stop offset="1" stopColor="#FFF1C9" />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#sky)" />
    <circle cx={880} cy={220} r={90} fill="#FFF6D8" />
    {[0, 1].map((i) => (
      <g key={i} transform={`translate(${120 + i * 760},1380)`} stroke={OUT} strokeWidth={5}>
        <path d="M0,0 Q10,-260 -5,-420" fill="none" strokeWidth={16} stroke="#8B5A2B" />
        {[0, 1, 2, 3, 4].map((j) => <path key={j} d={`M-5,-420 q${(j - 2) * 60},${-40 + Math.abs(j - 2) * 30} ${(j - 2) * 130},${40 + Math.abs(j - 2) * 20 + Math.sin(t * 2 + j) * 6}`} fill="none" stroke="#2E9E5B" strokeWidth={22} strokeLinecap="round" />)}
      </g>
    ))}
  </svg>
);
const Room: React.FC<{t: number; kind: 'living' | 'bath'}> = ({t, kind}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    {/* cutaway box */}
    <rect x={40} y={420} width={1000} height={900} rx={20} fill={kind === 'living' ? '#FFF7EA' : '#E6F6F4'} stroke={OUT} strokeWidth={8} />
    <rect x={40} y={1200} width={1000} height={120} fill={kind === 'living' ? '#E9B87A' : '#BFE3DF'} stroke={OUT} strokeWidth={8} />
    {kind === 'bath' && Array.from({length: 10}, (_, i) => <line key={i} x1={40 + i * 100} y1={420} x2={40 + i * 100} y2={1200} stroke="#CDE9E5" strokeWidth={4} />)}
    {kind === 'living' ? (
      <>
        <rect x={650} y={500} width={300} height={260} rx={10} fill="#BFE6FF" stroke={OUT} strokeWidth={7} />
        <line x1={800} y1={500} x2={800} y2={760} stroke={OUT} strokeWidth={6} />
        <g transform={`translate(540,470) rotate(${t * 300})`}>
          {[0, 1, 2].map((i) => <ellipse key={i} cx={0} cy={-55} rx={18} ry={55} fill="#fff" stroke={OUT} strokeWidth={4} transform={`rotate(${i * 120})`} />)}
          <circle r={14} fill={OUT} />
        </g>
        {/* sofa */}
        <rect x={120} y={960} width={840} height={150} rx={40} fill="#F26B5B" stroke={OUT} strokeWidth={8} />
        <rect x={120} y={860} width={840} height={130} rx={40} fill="#F58A7C" stroke={OUT} strokeWidth={8} />
      </>
    ) : (
      <>
        <rect x={120} y={520} width={300} height={360} rx={24} fill="#DFF4FF" stroke={OUT} strokeWidth={7} />
        <rect x={120} y={960} width={420} height={150} rx={20} fill="#fff" stroke={OUT} strokeWidth={8} />
        <path d="M300,960 q0,-60 60,-60" fill="none" stroke={OUT} strokeWidth={8} />
        <rect x={660} y={880} width={280} height={320} rx={20} fill="#fff" stroke={OUT} strokeWidth={8} />
      </>
    )}
  </svg>
);

// ---------- characters (own designs) ----------
type Expr = 'shock' | 'shy' | 'happy' | 'deadpan';
const Person: React.FC<{x: number; y: number; s?: number; hijab?: string; top: string; expr: Expr; armUp?: number; flip?: boolean; jump?: number; sweat?: boolean}> = ({x, y, s = 1, hijab, top, expr, armUp = 0, flip, jump = 0, sweat}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <g transform={`translate(${x},${y - jump}) scale(${(flip ? -1 : 1) * s},${s})`} stroke={OUT} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-95,260 C-100,120 -80,70 0,70 C80,70 100,120 95,260 Z" fill={top} />
      <path d={`M85,110 Q${140 + armUp * 20},${170 - armUp * 120} ${120 + armUp * 60},${240 - armUp * 190}`} fill="none" strokeWidth={30} stroke={OUT} />
      <path d={`M85,110 Q${140 + armUp * 20},${170 - armUp * 120} ${120 + armUp * 60},${240 - armUp * 190}`} fill="none" strokeWidth={20} stroke={top} />
      <circle cx={120 + armUp * 60} cy={240 - armUp * 190} r={20} fill="#E8B18A" />
      {hijab ? <path d="M-80,10 C-90,-110 90,-110 80,10 C95,80 60,110 0,112 C-60,110 -95,80 -80,10 Z" fill={hijab} /> : <path d="M-66,-40 C-70,-100 70,-100 66,-40 Z" fill="#2B1B12" />}
      <ellipse cx={0} cy={-5} rx={58} ry={66} fill="#E8B18A" />
      {hijab && <path d="M-60,-45 C-40,-80 40,-80 60,-45" fill="none" stroke={OUT} strokeWidth={6} />}
      {expr === 'shock' ? (
        <>
          <circle cx={-22} cy={-12} r={11} fill="#fff" />
          <circle cx={22} cy={-12} r={11} fill="#fff" />
          <circle cx={-22} cy={-12} r={4} fill={OUT} />
          <circle cx={22} cy={-12} r={4} fill={OUT} />
          <ellipse cx={0} cy={30} rx={12} ry={16} fill="#7A2230" />
        </>
      ) : expr === 'shy' ? (
        <>
          <path d="M-32,-12 q10,8 20,0 M12,-12 q10,8 20,0" fill="none" />
          <path d="M-14,30 q14,-8 28,0" fill="none" />
          <ellipse cx={-34} cy={12} rx={12} ry={6} fill="#F29A9A" stroke="none" />
          <ellipse cx={34} cy={12} rx={12} ry={6} fill="#F29A9A" stroke="none" />
        </>
      ) : expr === 'happy' ? (
        <>
          <path d="M-32,-8 q10,-10 20,0 M12,-8 q10,-10 20,0" fill="none" />
          <path d="M-22,22 q22,24 44,0 Z" fill="#fff" />
        </>
      ) : (
        <>
          <line x1={-32} y1={-10} x2={-12} y2={-10} />
          <line x1={12} y1={-10} x2={32} y2={-10} />
          <line x1={-14} y1={30} x2={14} y2={30} />
        </>
      )}
      {sweat && <path d="M70,-50 q12,22 0,34 q-12,-12 0,-34 Z" fill="#8FD0FF" />}
    </g>
  </svg>
);
// grey grime mascot "Daki"
const Daki: React.FC<{t: number; x: number; y: number; s?: number; mood: 'smug' | 'panic'; bag?: boolean; walk?: boolean}> = ({t, x, y, s = 1, mood, bag, walk}) => {
  const b = walk ? Math.abs(Math.sin(t * 10)) * 12 : Math.sin(t * 4) * 5;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(${x},${y - b}) scale(${s})`} stroke={OUT} strokeWidth={5} strokeLinejoin="round">
        <path d="M-80,40 C-95,-40 -50,-90 0,-90 C55,-90 95,-40 80,40 C70,80 -70,80 -80,40 Z" fill="#9E9891" />
        {Array.from({length: 7}, (_, i) => <circle key={i} cx={-50 + i * 17} cy={-40 + ((i * 29) % 50)} r={5} fill="#7D7770" stroke="none" />)}
        {mood === 'smug' ? (
          <>
            <path d="M-38,-20 q12,-10 24,0 M14,-20 q12,-10 24,0" fill="none" />
            <path d="M-26,10 q26,26 52,0" fill="#5A2A2A" />
          </>
        ) : (
          <>
            <circle cx={-24} cy={-18} r={14} fill="#fff" />
            <circle cx={24} cy={-18} r={14} fill="#fff" />
            <circle cx={-24} cy={-14} r={5} fill={OUT} />
            <circle cx={24} cy={-14} r={5} fill={OUT} />
            <ellipse cx={0} cy={24} rx={14} ry={18} fill="#5A2A2A" />
            <path d="M70,-60 q12,22 0,34 q-12,-12 0,-34 Z" fill="#8FD0FF" />
          </>
        )}
        <path d={`M-30,72 l-10,${walk ? 20 + Math.sin(t * 10) * 10 : 16} M30,72 l10,${walk ? 20 - Math.sin(t * 10) * 10 : 16}`} strokeWidth={8} strokeLinecap="round" />
        {bag && (
          <g transform="translate(110,30)">
            <rect x={-30} y={-24} width={70} height={56} rx={10} fill="#C98A4B" />
            <path d="M-70,-10 L-30,0" strokeWidth={7} />
          </g>
        )}
      </g>
    </svg>
  );
};

// ---------- scenes ----------
const S1: React.FC<{t: number}> = ({t}) => {
  const touch = clamp((t - 0.6) / 0.4);
  const jump = t > 1.1 ? Math.max(0, Math.sin((t - 1.1) * 5)) * 60 * Math.exp(-(t - 1.1)) : 0;
  return (
    <>
      <Sky t={t} />
      <Room t={t} kind="living" />
      <Person x={360} y={820} hijab="#E86A9A" top="#F7C948" expr="shy" armUp={0.2} />
      <Person x={720} y={820} top="#4A90E2" expr={t > 1.1 ? 'shock' : 'deadpan'} flip armUp={touch * 0.4} jump={jump} />
      <Head t={t} at={1.2} text="SIKU KE KERTAS PASIR?" y={200} size={68} col="#fff" />
    </>
  );
};
const S2: React.FC<{t: number}> = ({t}) => (
  <>
    <Sky t={t} />
    <Room t={t} kind="living" />
    <Person x={540} y={800} s={1.25} hijab="#E86A9A" top="#F7C948" expr="shy" armUp={-0.3} sweat />
    <div style={{position: 'absolute', left: 600, top: 960, width: 260, height: 200, borderRadius: 50, background: '#7ED0C4', border: `8px solid ${OUT}`, transform: `rotate(-8deg) translateY(${Math.sin(t * 3) * 6}px)`}} />
    {['SIKU', 'BUKU LALI', 'BAWAH LENGAN'].map((s, i) => (
      <div key={s} style={{position: 'absolute', left: 540, top: 240 + i * 90, transform: `translate(-50%,-50%) scale(${pop(t, T.l1 + 0.8 + i * 0.7)})`, whiteSpace: 'nowrap', fontFamily: SANS, fontWeight: 900, fontSize: 36, color: '#fff', background: '#59483A', padding: '6px 24px', borderRadius: 12, border: `5px solid ${OUT}`}}>{s}: GELAP & KASAR</div>
    ))}
  </>
);
const Elbow: React.FC<{t: number; smooth?: number}> = ({smooth = 0}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <rect width={1080} height={1920} fill="#FFE2B8" />
    <path d="M-40,1250 C200,1150 380,800 540,760 C700,800 880,1150 1120,1250 L1120,1920 L-40,1920 Z" fill="#E8B18A" stroke={OUT} strokeWidth={10} />
    {Array.from({length: 12}, (_, i) => <path key={i} d={`M${380 + (i % 4) * 90},${850 + Math.floor(i / 4) * 60} q30,-12 60,0`} fill="none" stroke="#9C6A4C" strokeWidth={5} opacity={1 - smooth} />)}
    <ellipse cx={540} cy={880} rx={220} ry={110} fill="#8E6E5A" opacity={0.35 * (1 - smooth)} />
  </svg>
);
const S3: React.FC<{t: number}> = ({t}) => {
  const z = ease((t - T.l2) / 0.6);
  return (
    <>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${lerp(0.4, 1, z)})`, transformOrigin: '540px 800px'}}>
        <Elbow t={t} />
        <Daki t={t} x={540} y={700} s={1.3} mood="smug" />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <g transform="translate(760,560)" stroke={OUT} strokeWidth={5}>
            <line x1={0} y1={0} x2={0} y2={180} strokeWidth={7} />
            <path d={`M0,0 L120,${20 + Math.sin(t * 5) * 8} L0,50 Z`} fill="#E0323F" />
          </g>
        </svg>
      </div>
      <Stamp t={t} at={w('penempatan') - 0.1} text="PENEMPATAN KEKAL" x={540} y={330} size={58} col="#59483A" />
    </>
  );
};
const S4: React.FC<{t: number}> = ({t}) => (
  <>
    <Sky t={t} />
    <Room t={t} kind="bath" />
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, transform: `scale(${pop(t, T.l3 + 0.3)})`, transformOrigin: '540px 760px'}}>
      <ellipse cx={540} cy={760} rx={190} ry={120} fill="#B7B1A8" stroke={OUT} strokeWidth={8} />
      {Array.from({length: 14}, (_, i) => <circle key={i} cx={420 + (i * 53) % 240} cy={700 + (i * 37) % 120} r={9} fill="#8F887F" />)}
      <line x1={330} y1={570} x2={750} y2={950} stroke="#E0323F" strokeWidth={26} strokeLinecap="round" />
      <line x1={750} y1={570} x2={330} y2={950} stroke="#E0323F" strokeWidth={26} strokeLinecap="round" />
    </svg>
    <Head t={t} at={T.l3 + 0.5} text="JANGAN SENTAL KASAR" y={200} size={70} col="#fff" />
    <div style={{position: 'absolute', left: 540, top: 1250, transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap', fontFamily: SANS, fontWeight: 800, fontSize: 38, color: '#fff', background: '#2F6BE0', padding: '8px 24px', borderRadius: 14, border: `5px solid ${OUT}`, opacity: clamp((t - T.l3 - 1.4) / 0.3)}}>LIPATAN BADAN = EXFOLIATE LEMBUT</div>
  </>
);
const AREAS: [string, number][] = [
  ['MUKA', T.muka],
  ['BAWAH LENGAN', T.lengan],
  ['SIKU', T.siku],
  ['BUKU LALI', T.buku],
];
const AreaIcon: React.FC<{n: number}> = ({n}) => (
  <svg width={150} height={150} viewBox="-75 -75 150 150">
    <g stroke={OUT} strokeWidth={6} fill="#E8B18A" strokeLinejoin="round">
      {n === 0 && <ellipse rx={48} ry={58} />}
      {n === 1 && <path d="M-60,40 C-40,-20 10,-50 60,-40 L60,10 C20,0 -10,30 -20,60 Z" />}
      {n === 2 && <path d="M-60,50 L-10,-10 L60,-50 L60,-20 L0,20 L-35,60 Z" />}
      {n === 3 && <path d="M-20,-60 L10,-60 L10,20 C30,30 60,30 60,50 L-30,50 C-30,30 -20,20 -20,-60 Z" />}
    </g>
  </svg>
);
const S5: React.FC<{t: number}> = ({t}) => {
  const cur = AREAS.reduce((a, [, at], i) => (t >= at - 0.1 ? i : a), -1);
  return (
    <>
      <Sky t={t} />
      <AbsoluteFill style={{background: 'rgba(255,255,255,0.35)'}} />
      <Bottle t={t} at={T.l4 - 0.05} cx={330} cy={820} h={860} from="bottom" glow="rgba(120,180,255,0.6)" />
      {AREAS.map(([s, at], i) => {
        if (t < at - 0.1) return null;
        const on = i === cur;
        return (
          <div key={s} style={{position: 'absolute', left: 620, top: 430 + i * 200, width: 400, height: 170, transform: `scale(${pop(t, at - 0.1) * (on ? 1.06 : 0.94)})`, background: on ? '#fff' : 'rgba(255,255,255,0.75)', border: `7px solid ${on ? '#2F6BE0' : OUT}`, borderRadius: 24, display: 'flex', alignItems: 'center', gap: 6, boxShadow: on ? '0 10px 30px rgba(47,107,224,0.45)' : 'none'}}>
            <AreaIcon n={i} />
            <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 36, color: OUT, lineHeight: 1}}>{s}</div>
          </div>
        );
      })}
    </>
  );
};
const S6: React.FC<{t: number}> = ({t}) => {
  const k = t - T.l5;
  const sm = clamp(k / 5);
  return (
    <>
      <Elbow t={t} smooth={sm} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${540 + Math.sin(k * 2.4) * 160},${780})`} stroke={OUT} strokeWidth={6}>
          <ellipse rx={95} ry={60} fill="#fff" />
          <path d="M-40,-50 C-40,-140 60,-160 90,-90 L60,-40" fill="#E8B18A" />
        </g>
      </svg>
      <div style={{position: 'absolute', left: 60, top: 300, fontFamily: SANS, fontWeight: 900, fontSize: 44, color: '#fff', background: '#2B2E5C', padding: '10px 26px', borderRadius: 16, transform: `scale(${pop(t, T.malam - 0.1)})`}}>☾ RUTIN MALAM</div>
      <div style={{position: 'absolute', right: 60, top: 300, fontFamily: SANS, fontWeight: 900, fontSize: 44, color: OUT, background: YEL, padding: '10px 26px', borderRadius: 16, transform: `scale(${pop(t, T.l5 + 0.5)})`}}>SAPU LEMBUT</div>
    </>
  );
};
const S7: React.FC<{t: number}> = ({t}) => {
  const k = t - T.l6;
  const end = k > 3.4;
  if (end)
    return (
      <>
        <AbsoluteFill style={{background: 'linear-gradient(#DDF0FF,#FFFFFF)'}} />
        <Bottle t={t} at={T.l6 + 3.4} cx={540} cy={820} h={900} />
        <Head t={t} at={T.l6 + 3.5} text="ICE LERSKIN" y={230} size={80} col="#2F6BE0" />
      </>
    );
  return (
    <>
      <Elbow t={t} smooth={1} />
      <Daki t={t} x={lerp(540, 1250, (k - 0.6) / 2.8)} y={720} s={1.1} mood="panic" bag walk={k > 0.6} />
      <Head t={t} at={T.l6 + 0.2} text="AKU NAK DUDUK MANA NI?!" y={260} size={60} col="#fff" />
    </>
  );
};
const PLAN: [number, number, React.FC<{t: number}>][] = [
  [0, T.l1 - 0.05, S1],
  [T.l1 - 0.05, T.l2 - 0.05, S2],
  [T.l2 - 0.05, T.l3 - 0.05, S3],
  [T.l3 - 0.05, T.l4 - 0.1, S4],
  [T.l4 - 0.1, T.l5 - 0.05, S5],
  [T.l5 - 0.05, T.l6 - 0.05, S6],
  [T.l6 - 0.05, 99, S7],
];
const SHOTS: Shot[][] = [[[540,820,1],[380,800,1.3],[720,800,1.3]],[[540,800,1],[540,840,1.3],[540,320,1.15]],[[540,760,1],[540,700,1.35],[700,640,1.2]],[[540,760,1],[540,760,1.3],[540,1100,1.1]],[[540,820,1],[330,760,1.25],[800,720,1.2]],[[540,820,1],[540,800,1.3],[300,340,1.15]],[[540,760,1],[600,720,1.3],[540,820,1.15]]];
export const IceCutawayVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const i = PLAN.findIndex(([a, b]) => t >= a && t < b);
  const [a, , Sc] = PLAN[Math.max(0, i)];
  const si = Math.max(0, i);
  return (
    <AbsoluteFill style={{background: '#FFF1C9', overflow: 'hidden'}}>
      <HyperCam t={t} a={a} caps={C} shots={SHOTS[si]}>
          <Sc t={t} />
        </HyperCam>
        <SpeedLines t={t} a={a} />
      {i > 0 && <AbsoluteFill style={{background: '#fff', opacity: clamp(1 - (t - a) / 0.15) * 0.5}} />}
      <Captions t={t} caps={C} y={1430} spk={SPK} />
      <Footer />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('icecutaway/audio.mp3')} />
    </AbsoluteFill>
  );
};
