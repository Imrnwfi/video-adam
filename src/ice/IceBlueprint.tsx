// ICE LERSKIN — Blueprint Mythbuster (deep blueprint grid, white line-art, red MITOS stamp, real bottle).
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import caps from '../captions-iceblueprint.json';
import {Handle3} from '../s3/ui3';
import {Bottle, Captions, type Cap, clamp, ease, eio, Footer, Head, Leader, lerp, pop, SANS, Stamp, timing, YEL} from './kit';

export const ICEBP_S = 44.3;
const C = caps as Cap[];
const {w, ls, wl} = timing(C);
const T = {l1: ls(1), l2: ls(2), l3: ls(3), l4: ls(4), l5: ls(5), simen: w('simen'), air: w('air'), molekul: w('molekul'), bantu: wl('bantu', 3), blackheads: w('blackheads'), tanpa: wl('tanpa', 4), skrub: wl('skrub', 5)};
const INK = '#EAF2FF';
const RED = '#FF4B4B';

const Grid: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 35%, #1B4C9C 0%, #0E2A5C 60%, #081A3C 100%)'}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: 28}, (_, i) => <line key={'v' + i} x1={i * 40} y1={0} x2={i * 40} y2={1920} stroke="rgba(255,255,255,0.07)" strokeWidth={i % 5 ? 1 : 2} />)}
      {Array.from({length: 49}, (_, i) => <line key={'h' + i} x1={0} y1={i * 40} x2={1080} y2={i * 40} stroke="rgba(255,255,255,0.07)" strokeWidth={i % 5 ? 1 : 2} />)}
      {/* faint Malaysian line-art props */}
      <g stroke="rgba(255,255,255,0.13)" strokeWidth={3} fill="none">
        <path d="M60,1700 q20,-180 10,-330 M70,1370 q-70,10 -100,60 M70,1370 q60,-20 110,20 M70,1370 q-40,-50 -90,-50 M70,1370 q40,-60 100,-50" />
        <rect x={860} y={1560} width={170} height={150} rx={14} />
        <circle cx={945} cy={1640} r={45} />
        <path d={`M900,${240 + Math.sin(t) * 4} h120 M960,240 v-40`} />
      </g>
    </svg>
  </AbsoluteFill>
);

// white line-art side face with the nose-side zone circled
const Face: React.FC<{t: number; zoom: number}> = ({t, zoom}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <g transform={`translate(${lerp(300, 120, zoom)},${lerp(430, 330, zoom)}) scale(${lerp(1, 1.25, zoom)})`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M260,40 C120,40 60,160 70,300 C75,380 60,420 30,470 C20,490 40,500 60,505 C55,530 60,545 75,552 C70,575 80,595 105,600 C110,650 150,690 230,690 C300,690 360,650 380,560" />
      <path d="M260,40 C380,40 450,140 440,290" />
      <path d="M150,300 q40,-20 80,0" />
      <path d="M160,330 q30,16 60,0" />
      <path d="M90,470 q30,20 60,0" strokeDasharray="0" />
    </g>
    {(() => {
      const cx = lerp(430, 250, zoom);
      const cy = lerp(930, 880, zoom);
      const r = 46 + Math.sin(t * 6) * 4;
      return (
        <>
          <circle cx={cx} cy={cy} r={r} stroke={RED} strokeWidth={6} fill="none" strokeDasharray="14 10" />
          <line x1={cx + 40} y1={cy + 30} x2={680} y2={1040} stroke={INK} strokeWidth={4} />
        </>
      );
    })()}
  </svg>
);

// magnifier of bumpy pore texture (clean → rough)
const Lens: React.FC<{t: number; at: number; rough?: number; cx?: number; cy?: number; r?: number}> = ({t, at, rough = 1, cx = 780, cy = 1040, r = 210}) => {
  if (t < at) return null;
  const s = pop(t, at, 0.35);
  return (
    <div style={{position: 'absolute', left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, borderRadius: r, overflow: 'hidden', border: `8px solid ${INK}`, transform: `scale(${s})`, background: '#E9B996', boxShadow: '0 10px 40px rgba(0,0,0,0.5)'}}>
      <svg width={2 * r} height={2 * r}>
        {Array.from({length: 70}, (_, i) => {
          const x = (i * 97) % (2 * r);
          const y = (i * 61) % (2 * r);
          return <circle key={i} cx={x} cy={y} r={(4 + (i % 5) * 3) * rough} fill={i % 3 ? '#C98A64' : '#8A5A3E'} opacity={0.75 * rough} />;
        })}
        {Array.from({length: 9}, (_, i) => <circle key={'p' + i} cx={40 + ((i * 131) % (2 * r - 80))} cy={40 + ((i * 89) % (2 * r - 80))} r={9 * rough + 3} fill="#3A2518" opacity={0.8} />)}
      </svg>
    </div>
  );
};

const S1: React.FC<{t: number}> = ({t}) => (
  <>
    <Face t={t} zoom={eio(t / 5)} />
    <Lens t={t} at={1.3} />
    <Head t={t} at={0.15} text="GOSOK KUAT = LICIN?" y={170} size={76} col="#fff" />
    <Leader t={t} at={2.2} x1={780} y1={1250} x2={780} y2={1300} text="KASAR & BERPASIR" bg={YEL} fg="#111" />
  </>
);
const S2: React.FC<{t: number}> = ({t}) => {
  const k = ease((t - T.l1) / 0.4);
  const crack = clamp((t - T.l1 - 1.6) / 0.8);
  return (
    <>
      <Head t={t} at={-1} text="GOSOK KUAT = LICIN?" y={170} size={76} col="#fff" />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <line x1={70} y1={222} x2={70 + 940 * k} y2={222} stroke={RED} strokeWidth={14} strokeLinecap="round" />
        {/* skin barrier shield */}
        <g transform="translate(540,860)" stroke={INK} strokeWidth={7} fill="rgba(120,180,255,0.15)">
          <path d="M0,-260 L220,-180 L200,60 C180,180 90,250 0,290 C-90,250 -180,180 -200,60 L-220,-180 Z" />
          <path d={`M-10,-240 L30,-120 L-20,-20 L40,80 L0,${80 + 180 * crack}`} stroke={RED} strokeWidth={9} fill="none" opacity={crack > 0 ? 1 : 0} strokeDasharray={600} strokeDashoffset={600 * (1 - crack)} />
        </g>
        {/* scrub brush rubbing */}
        <g transform={`translate(${760 + Math.sin(t * 14) * 60},${1060}) rotate(-20)`} stroke={INK} strokeWidth={6} fill="none">
          <rect x={-90} y={-40} width={180} height={60} rx={20} />
          {Array.from({length: 8}, (_, i) => <line key={i} x1={-75 + i * 21} y1={20} x2={-75 + i * 21} y2={48} />)}
        </g>
      </svg>
      <Stamp t={t} at={T.l1 + 0.05} text="MITOS" x={540} y={360} size={92} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1175, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 40, color: INK, letterSpacing: 3, opacity: clamp((t - T.l1 - 0.8) / 0.3)}}>SKIN BARRIER</div>
    </>
  );
};
// cross-section pore clogged by dead cells + oil
const Section: React.FC<{t: number; clean?: number}> = ({t, clean = 0}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <g stroke={INK} strokeWidth={5} fill="none">
      <path d="M40,640 C240,630 360,650 440,650 L470,980 Q540,1060 610,980 L640,650 C720,650 840,630 1040,640" />
      <path d="M40,760 C300,760 380,770 455,770 M625,770 C700,770 780,760 1040,760" strokeDasharray="12 10" opacity={0.6} />
      <path d="M40,1150 C300,1140 700,1160 1040,1150" strokeDasharray="12 10" opacity={0.6} />
    </g>
    {/* dead cell flakes */}
    {Array.from({length: 14}, (_, i) => {
      const x = 450 + (i % 4) * 45 + Math.sin(i) * 10;
      const y = 650 + Math.floor(i / 4) * 60;
      const off = clean * (i % 2 ? -1 : 1) * (200 + i * 20);
      return <rect key={i} x={x + off} y={y - clean * 300} width={44} height={22} rx={6} fill="#D9CDBF" stroke="#fff" strokeWidth={3} transform={`rotate(${(i * 37) % 30 - 15} ${x} ${y})`} opacity={1 - clean} />;
    })}
    {/* oil drops */}
    {Array.from({length: 6}, (_, i) => <circle key={i} cx={490 + (i % 3) * 50} cy={720 + Math.floor(i / 3) * 110} r={16} fill={YEL} opacity={0.85 * (1 - clean)} />)}
    {/* surface flakes on the ridge */}
    {Array.from({length: 10}, (_, i) => <rect key={'s' + i} x={80 + i * 95 + (i > 4 ? 160 : 0)} y={622 - clean * 50} width={50} height={16} rx={5} fill="#D9CDBF" opacity={0.9 * (1 - clean)} />)}
  </svg>
);
const S3: React.FC<{t: number}> = ({t}) => {
  const drops = t > T.air;
  return (
    <>
      <Head t={t} at={T.l2 + 0.1} text="KERATAN RENTAS PORI" y={170} size={62} col="#fff" />
      <Section t={t} />
      <Leader t={t} at={T.l2 + 1.2} x1={500} y1={700} x2={300} y2={470} text="SEL KULIT MATI + MINYAK" size={30} />
      <Leader t={t} at={T.simen - 0.1} x1={590} y1={880} x2={790} y2={560} text="MACAM SIMEN HALUS" bg={YEL} fg="#111" size={30} />
      {drops &&
        Array.from({length: 6}, (_, i) => {
          const u = ((t - T.air) * 1.1 + i * 0.17) % 1;
          const y = lerp(350, 630, u < 0.6 ? u / 0.6 : 1) - (u > 0.6 ? Math.sin(((u - 0.6) / 0.4) * Math.PI) * 120 : 0);
          return <div key={i} style={{position: 'absolute', left: 200 + i * 130, top: y, width: 28, height: 38, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: '#8FD0FF', border: '3px solid #fff'}} />;
        })}
      <Stamp t={t} at={T.l2 + 0.9} text="MENYUMBAT PORI" x={540} y={1250} size={56} rot={-4} />
    </>
  );
};
const S4: React.FC<{t: number}> = ({t}) => (
  <>
    <Bottle t={t} at={T.l3 - 0.05} cx={540} cy={800} h={880} from="bottom" />
    <Leader t={t} at={T.l3 + 2.6} x1={500} y1={760} x2={250} y2={420} text="7% GLYCOLIC ACID" bg={YEL} fg="#111" />
    <Leader t={t} at={T.molekul - 0.1} x1={580} y1={940} x2={790} y2={1190} text="LEMBUTKAN SEL KULIT MATI" size={28} />
    {t > T.molekul &&
      Array.from({length: 16}, (_, i) => {
        const u = ((t - T.molekul) * 0.6 + i * 0.0625) % 1;
        return <div key={i} style={{position: 'absolute', left: 540 + Math.cos(i * 2.4) * (120 + u * 360), top: 820 + Math.sin(i * 2.4) * (120 + u * 360), width: 14, height: 14, borderRadius: 7, background: '#9FD8FF', boxShadow: '0 0 12px #9FD8FF', opacity: Math.sin(u * Math.PI)}} />;
      })}
    <Head t={t} at={T.l3 + 0.15} until={T.l3 + 2.5} text={'BUKAN GOSOK KASAR,\nEXFOLIATION LEMBUT'} y={170} size={58} col="#fff" />
    <Head t={t} at={T.bantu - 0.05} text="BANTU BERSIHKAN PORI" y={190} size={62} col={YEL} />
  </>
);
const Surf: React.FC<{rough: number; col: string}> = ({rough, col}) => (
  <svg width={460} height={520}>
    <rect width={460} height={520} fill={col} />
    <path d={`M0,200 ${Array.from({length: 24}, (_, i) => `L${i * 20 + 10},${200 - (i % 2 ? 1 : -1) * rough * (10 + (i * 7) % 18)}`).join(' ')} L460,200 L460,520 L0,520 Z`} fill="#E3A985" stroke="#fff" strokeWidth={4} />
    {rough > 0.5 && Array.from({length: 7}, (_, i) => <circle key={i} cx={30 + i * 65} cy={240 + (i % 3) * 40} r={9} fill="#3A2518" />)}
    {rough < 0.5 && Array.from({length: 6}, (_, i) => <circle key={i} cx={50 + i * 75} cy={150 - (i % 2) * 30} r={5} fill="#fff" opacity={0.9} />)}
  </svg>
);
const S5: React.FC<{t: number}> = ({t}) => {
  const k = ease((t - T.l4) / 0.6);
  return (
    <>
      <div style={{position: 'absolute', left: 60, top: 460, transform: `translateX(${(1 - k) * -600}px)`, border: `6px solid ${INK}`, borderRadius: 24, overflow: 'hidden'}}>
        <Surf rough={1} col="#24324F" />
      </div>
      <div style={{position: 'absolute', left: 560, top: 460, transform: `translateX(${(1 - k) * 600}px)`, border: `6px solid ${YEL}`, borderRadius: 24, overflow: 'hidden'}}>
        <Surf rough={0.1} col="#2C5FB5" />
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d={`M500,720 l${40 * k},0 m-14,-16 l16,16 l-16,16`} stroke="#fff" strokeWidth={6} fill="none" />
      </svg>
      <div style={{position: 'absolute', left: 60, width: 460, top: 1000, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 52, color: '#FF8A8A', opacity: k}}>KASAR</div>
      <div style={{position: 'absolute', left: 560, width: 460, top: 1000, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 40, color: YEL, lineHeight: 1.1, opacity: clamp((t - T.l4 - 1) / 0.3)}}>LEBIH LICIN & RATA</div>
      <Head t={t} at={T.l4 + 0.1} text="SEBELUM → SELEPAS" y={200} size={62} col="#fff" />
      {t > T.blackheads - 0.1 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1130, display: 'flex', justifyContent: 'center', gap: 20, transform: `scale(${pop(t, T.blackheads - 0.1)})`}}>
          {['✓ BLACKHEADS', '✓ WHITEHEADS'].map((s) => (
            <div key={s} style={{fontFamily: SANS, fontWeight: 800, fontSize: 34, color: '#0B1B3A', background: '#7CF0A6', padding: '8px 22px', borderRadius: 12}}>{s} LEBIH TERKAWAL</div>
          )).slice(0, 1)}
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 34, color: '#0B1B3A', background: '#7CF0A6', padding: '8px 22px', borderRadius: 12}}>✓ TANPA RASA KESAT</div>
        </div>
      )}
    </>
  );
};
const S6: React.FC<{t: number}> = ({t}) => (
  <>
    <Bottle t={t} at={T.l5 - 0.1} cx={540} cy={820} h={860} />
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: clamp((t - T.l5) / 0.3)}}>
      <g transform="translate(180,1120) rotate(-15)" stroke={INK} strokeWidth={5} fill="none">
        <rect x={-70} y={-30} width={140} height={46} rx={16} />
        {Array.from({length: 6}, (_, i) => <line key={i} x1={-55 + i * 22} y1={16} x2={-55 + i * 22} y2={38} />)}
      </g>
      <line x1={90} y1={1040} x2={270} y2={1200} stroke="#FF4B4B" strokeWidth={12} strokeLinecap="round" />
      <line x1={270} y1={1040} x2={90} y2={1200} stroke="#FF4B4B" strokeWidth={12} strokeLinecap="round" />
    </svg>
    <Head t={t} at={T.l5 + 0.1} text={'EXFOLIATION LEMBUT\n· TANPA SENTAL ·'} y={170} size={64} col={YEL} />
  </>
);

const PLAN: [number, number, React.FC<{t: number}>][] = [
  [0, T.l1 - 0.05, S1],
  [T.l1 - 0.05, T.l2 - 0.05, S2],
  [T.l2 - 0.05, T.l3 - 0.1, S3],
  [T.l3 - 0.1, T.l4 - 0.05, S4],
  [T.l4 - 0.05, T.l5 - 0.1, S5],
  [T.l5 - 0.1, 99, S6],
];
export const IceBlueprintVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const i = PLAN.findIndex(([a, b]) => t >= a && t < b);
  const [a, , Sc] = PLAN[Math.max(0, i)];
  const flash = clamp(1 - (t - a) / 0.15);
  return (
    <AbsoluteFill style={{background: '#0E2A5C', overflow: 'hidden'}}>
      <Grid t={t} />
      <Sc t={t} />
      {i > 0 && <AbsoluteFill style={{background: '#fff', opacity: flash * 0.35}} />}
      <Captions t={t} caps={C} y={1400} />
      <Footer />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('iceblueprint/audio.mp3')} />
    </AbsoluteFill>
  );
};
