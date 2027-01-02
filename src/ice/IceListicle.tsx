// ICE LERSKIN — Golden Listicle (clean blue-gold, numbered cards 01–03, serif header + diamond progress bar).
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import caps from '../captions-icelisticle.json';
import {Handle3} from '../s3/ui3';
import {BagArrow, Bottle, Captions, type Cap, clamp, ease, Footer, lerp, pop, SANS, Sparks, timing, HyperCam, SpeedLines, type Shot} from './kit';

export const ICEGL_S = 34.3;
const C = caps as Cap[];
const {w, ls, wl} = timing(C);
const T = {l1: ls(1), l2: ls(2), l3: ls(3), l4: ls(4), pori: w('pori'), ginseng: w('ginseng'), rose: w('rose'), muka: wl('muka', 3), siku: w('siku'), buku: w('buku'), lengan: w('lengan'), sunscreen: w('sunscreen'), tekan: w('tekan')};
const SERIF = 'DM Serif Display';
const GOLD = '#C9A24A';
const NAVY = '#0F2E66';

const Bg: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: 'linear-gradient(170deg,#F6FAFF 0%,#DCEBFF 55%,#F7EFD9 100%)'}}>
    <AbsoluteFill style={{background: `radial-gradient(circle at ${50 + Math.sin(t * 0.4) * 10}% 30%, rgba(255,255,255,0.9), rgba(255,255,255,0) 50%)`}} />
    <Sparks t={t} col="rgba(201,162,74,0.9)" n={14} />
  </AbsoluteFill>
);
const Hud: React.FC<{t: number; n: number; title: string}> = ({t, n, title}) => (
  <>
    <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontFamily: SERIF, fontSize: 70, color: NAVY, letterSpacing: 2, textShadow: '0 2px 0 #fff, 0 0 18px rgba(255,255,255,0.9)'}}>{title}</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 260, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 0}}>
      {[1, 2, 3].map((i) => (
        <React.Fragment key={i}>
          {i > 1 && <div style={{width: 90, height: 4, background: i <= n ? GOLD : 'rgba(15,46,102,0.25)'}} />}
          <div style={{width: 62, height: 62, transform: `rotate(45deg) scale(${i === n ? 1 + 0.06 * Math.sin(t * 6) : 0.8})`, background: i === n ? '#8E1B2E' : i < n ? GOLD : '#fff', border: `4px solid ${i <= n ? GOLD : 'rgba(15,46,102,0.35)'}`, boxShadow: i === n ? '0 0 24px rgba(142,27,46,0.6)' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{transform: 'rotate(-45deg)', fontFamily: SERIF, fontSize: 32, color: i === n || i < n ? '#fff' : NAVY}}>{i}</div>
          </div>
        </React.Fragment>
      ))}
    </div>
  </>
);
const Card: React.FC<{t: number; at: number; num: string; title: string; children: React.ReactNode}> = ({t, at, num, title, children}) => {
  const k = ease((t - at) / 0.5);
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 380, height: 900, transform: `translateX(${(1 - k) * 900}px) rotate(${(1 - k) * 6}deg)`, background: 'rgba(255,255,255,0.92)', borderRadius: 40, border: `5px solid ${GOLD}`, boxShadow: '0 24px 60px rgba(15,46,102,0.25)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 40, top: 30, fontFamily: SERIF, fontSize: 130, color: GOLD, lineHeight: 1}}>{num}</div>
      <div style={{position: 'absolute', left: 230, right: 30, top: 58, fontFamily: SANS, fontWeight: 800, fontSize: 44, color: NAVY, lineHeight: 1.1, whiteSpace: 'pre-line'}}>{title}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 200, bottom: 0}}>{children}</div>
    </div>
  );
};
const S1: React.FC<{t: number}> = ({t}) => (
  <>
    <Bottle t={t} at={0} cx={540} cy={850} h={900} glow="rgba(201,162,74,0.45)" />
    <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', fontFamily: SERIF, fontSize: 86, color: NAVY, lineHeight: 1.05, transform: `scale(${pop(t, 0.2)})`}}>
      3 KERJA
      <div style={{fontSize: 56, color: GOLD}}>DALAM 1 BOTOL</div>
    </div>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{position: 'absolute', left: i === 1 ? 800 : 130, top: 560 + i * 200, width: 110, height: 110, transform: `rotate(45deg) scale(${pop(t, 2.7 + i * 0.25)})`, background: '#fff', border: `5px solid ${GOLD}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{transform: 'rotate(-45deg)', fontFamily: SERIF, fontSize: 52, color: NAVY}}>0{i + 1}</div>
      </div>
    ))}
  </>
);
const S2: React.FC<{t: number}> = ({t}) => {
  const k = clamp((t - T.pori) / 2);
  return (
    <>
      <Hud t={t} n={1} title="LEMBUTKAN SEL MATI" />
      <Card t={t} at={T.l1 - 0.05} num="01" title={'LEMBUTKAN\nSEL MATI'}>
        <svg width={900} height={700}>
          <path d="M0,330 C150,320 280,340 360,340 L390,560 Q450,620 510,560 L540,340 C620,340 750,320 900,330 L900,700 L0,700 Z" fill="#F0C6A6" stroke={NAVY} strokeWidth={5} />
          {Array.from({length: 8}, (_, i) => <rect key={i} x={380 + (i % 3) * 40 + (i % 2 ? -1 : 1) * k * 260} y={350 + Math.floor(i / 3) * 60 - k * 240} width={40} height={20} rx={6} fill="#B8B2AA" opacity={1 - k} />)}
          {Array.from({length: 7}, (_, i) => {
            const u = ((t - T.l1) * 0.8 + i / 7) % 1;
            return <path key={'d' + i} d={`M${130 + i * 110},${40 + u * 260} q14,26 0,38 q-14,-12 0,-38 Z`} fill="#9FD8FF" stroke="#fff" strokeWidth={2} opacity={Math.sin(u * Math.PI)} />;
          })}
        </svg>
        <div style={{position: 'absolute', left: 60, bottom: 60, display: 'flex', gap: 16}}>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 32, color: '#fff', background: NAVY, padding: '8px 20px', borderRadius: 999, transform: `scale(${pop(t, w('7%') - 0.1)})`}}>7% GLYCOLIC ACID</div>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 32, color: NAVY, background: '#E8F1FF', padding: '8px 20px', borderRadius: 999, transform: `scale(${pop(t, T.pori - 0.1)})`}}>PORI LEBIH BERSIH</div>
        </div>
      </Card>
    </>
  );
};
const Leaf: React.FC<{kind: 'gin' | 'rose'; size: number}> = ({kind, size}) => (
  <svg width={size} height={size} viewBox="-100 -100 200 200">
    {kind === 'gin' ? (
      <g stroke="#8A5A2B" strokeWidth={6} strokeLinecap="round" fill="#E9C58E">
        <path d="M0,-80 C22,-30 16,0 0,16 C-16,0 -22,-30 0,-80 Z" />
        <path d="M0,16 C30,30 46,62 28,82 M0,16 C-30,30 -46,62 -28,82 M0,16 L0,88" fill="none" />
        {[-1, 1].map((s) => <ellipse key={s} cx={s * 48} cy={-50} rx={30} ry={14} transform={`rotate(${s * 30} ${s * 48} -50)`} fill="#6DBF73" stroke="#2E7D3A" />)}
      </g>
    ) : (
      <g>
        {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={Math.cos((i * 2 * Math.PI) / 5) * 38} cy={Math.sin((i * 2 * Math.PI) / 5) * 38} rx={44} ry={30} transform={`rotate(${i * 72} ${Math.cos((i * 2 * Math.PI) / 5) * 38} ${Math.sin((i * 2 * Math.PI) / 5) * 38})`} fill="#F48FB1" stroke="#C2185B" strokeWidth={4} />)}
        <circle r={28} fill="#E0457B" stroke="#C2185B" strokeWidth={4} />
      </g>
    )}
  </svg>
);
const S3: React.FC<{t: number}> = ({t}) => (
  <>
    <Hud t={t} n={2} title="LEMBAP & SEGAR" />
    <Card t={t} at={T.l2 - 0.05} num="02" title={'LEMBAP &\nSEGAR'}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 10, display: 'flex', justifyContent: 'center', transform: `scale(${pop(t, T.l2 + 0.6)})`}}>
        <svg width={220} height={240} viewBox="-110 -130 220 240">
          <path d={`M0,-120 C40,-50 80,-10 80,35 C80,80 44,105 0,105 C-44,105 -80,80 -80,35 C-80,-10 -40,-50 0,-120 Z`} fill="#8FD0FF" stroke="#2F6BE0" strokeWidth={8} />
          <ellipse cx={-30} cy={20} rx={14} ry={28} fill="#fff" opacity={0.8} transform={`rotate(20 -30 20)`} />
        </svg>
      </div>
      <div style={{position: 'absolute', left: 80, top: 250, transform: `scale(${pop(t, T.ginseng - 0.15)}) rotate(${Math.sin(t * 2) * 5}deg)`}}>
        <Leaf kind="gin" size={240} />
        <div style={{textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 38, color: NAVY}}>GINSENG</div>
      </div>
      <div style={{position: 'absolute', right: 80, top: 250, transform: `scale(${pop(t, T.rose - 0.15)}) rotate(${Math.sin(t * 2 + 1) * 5}deg)`}}>
        <Leaf kind="rose" size={240} />
        <div style={{textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 38, color: NAVY}}>ROSE</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 40, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 36, color: GOLD, opacity: clamp((t - w('tegang') + 0.1) / 0.3)}}>TAK RASA TEGANG PELIK</div>
    </Card>
  </>
);
const AREAS: [string, number][] = [
  ['MUKA', T.muka],
  ['SIKU', T.siku],
  ['BUKU LALI', T.buku],
  ['BAWAH LENGAN', T.lengan],
];
const AreaArt: React.FC<{n: number}> = ({n}) => (
  <svg width={220} height={200} viewBox="-110 -100 220 200">
    <g stroke={NAVY} strokeWidth={6} fill="#F0C6A6" strokeLinejoin="round">
      {n === 0 && (
        <>
          <ellipse rx={62} ry={76} />
          <path d="M-24,-10 q8,-8 16,0 M8,-10 q8,-8 16,0 M-14,30 q14,10 28,0" fill="none" />
        </>
      )}
      {n === 1 && <path d="M-90,60 L-20,-10 L90,-70 L90,-30 L0,20 L-50,80 Z" />}
      {n === 2 && <path d="M-30,-90 L10,-90 L10,20 C40,30 90,30 90,60 L-40,60 C-40,30 -30,20 -30,-90 Z" />}
      {n === 3 && <path d="M-90,50 C-60,-20 10,-60 90,-50 L90,10 C30,0 -10,40 -20,80 Z" />}
    </g>
  </svg>
);
const S4: React.FC<{t: number}> = ({t}) => (
  <>
    <Hud t={t} n={3} title="MULTI-KAWASAN" />
    <Card t={t} at={T.l3 - 0.05} num="03" title={'MULTI-\nKAWASAN'}>
      <div style={{position: 'absolute', left: 40, right: 40, top: 20, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24}}>
        {AREAS.map(([s, at], i) => (
          <div key={s} style={{height: 300, background: t >= at - 0.1 ? '#F4F8FF' : 'rgba(244,248,255,0.5)', border: `4px solid ${t >= at - 0.1 ? GOLD : 'rgba(15,46,102,0.15)'}`, borderRadius: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${t >= at - 0.1 ? pop(t, at - 0.1) : 0.92})`, opacity: t >= at - 0.1 ? 1 : 0.35}}>
            <AreaArt n={i} />
            <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 34, color: NAVY}}>{s}</div>
          </div>
        ))}
      </div>
    </Card>
  </>
);
const S5: React.FC<{t: number}> = ({t}) => (
  <>
    <Bottle t={t} at={T.l4 - 0.1} cx={540} cy={800} h={860} glow="rgba(201,162,74,0.45)" />
    <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', fontFamily: SERIF, fontSize: 64, color: NAVY, transform: `scale(${pop(t, T.l4)})`}}>TIP SENANG</div>
    <div style={{position: 'absolute', left: 60, top: 300, fontFamily: SANS, fontWeight: 800, fontSize: 34, color: NAVY, background: '#fff', border: `4px solid ${GOLD}`, padding: '10px 22px', borderRadius: 16, transform: `scale(${pop(t, w('perlahan') - 0.1)})`}}>MULA PERLAHAN</div>
    <div style={{position: 'absolute', right: 60, top: 300, fontFamily: SANS, fontWeight: 800, fontSize: 34, color: '#fff', background: '#E8822A', padding: '10px 22px', borderRadius: 16, transform: `scale(${pop(t, T.sunscreen - 0.2)})`}}>☀ SIANG: PAKAI SUNSCREEN</div>
    <BagArrow t={t} at={T.tekan - 0.1} y={1240} />
  </>
);
const PLAN: [number, number, React.FC<{t: number}>][] = [
  [0, T.l1 - 0.05, S1],
  [T.l1 - 0.05, T.l2 - 0.05, S2],
  [T.l2 - 0.05, T.l3 - 0.05, S3],
  [T.l3 - 0.05, T.l4 - 0.1, S4],
  [T.l4 - 0.1, 99, S5],
];
const SHOTS: Shot[][] = [[[540,260,1],[540,260,1.2],[540,260,1.15]],[[540,260,1],[540,260,1.22],[300,260,1.2]],[[540,260,1],[330,260,1.22],[750,260,1.22]],[[540,260,1],[330,260,1.2],[750,260,1.2]],[[540,260,1],[540,260,1.22],[540,260,1.1]]];
export const IceListicleVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const i = PLAN.findIndex(([a, b]) => t >= a && t < b);
  const [a, , Sc] = PLAN[Math.max(0, i)];
  const si = Math.max(0, i);
  const push = lerp(1, 1.04, (t % 6) / 6);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${push})`}}>
        <Bg t={t} />
        <HyperCam t={t} a={a} caps={C} shots={SHOTS[si]}>
          <Sc t={t} />
        </HyperCam>
        <SpeedLines t={t} a={a} />
      </AbsoluteFill>
      <Captions t={t} caps={C} y={1440} variant="clean" keyCol="#FFD23F" />
      <Footer />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('icelisticle/audio.mp3')} />
    </AbsoluteFill>
  );
};
