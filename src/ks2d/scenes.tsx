// 2D storybook scenes for Kit Solat #2 (our own illustrations, crimson-dusk palette).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Char2D, FaceFront, P2D, PlaidDefs, mix2} from './rig';

export type SP = {t: number; d: number; talkF?: boolean; talkT?: boolean; hood?: [string, string]; neat?: boolean};
const W = 1080;
const H = 1920;
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const Cam: React.FC<{z?: number; x?: number; y?: number; cx?: number; cy?: number; children: React.ReactNode}> = ({z = 1, x = 0, y = 0, cx = 540, cy = 960, children}) => (
  <g transform={`translate(${cx + x},${cy + y}) scale(${z}) translate(${-cx},${-cy})`}>{children}</g>
);
export const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <PlaidDefs />
    <defs>
      <filter id="blur30">
        <feGaussianBlur stdDeviation={30} />
      </filter>
      <filter id="blur12">
        <feGaussianBlur stdDeviation={12} />
      </filter>
      <filter id="blur4">
        <feGaussianBlur stdDeviation={4} />
      </filter>
      <radialGradient id="glowW">
        <stop offset="0%" stopColor="#FFE6B0" stopOpacity={0.95} />
        <stop offset="40%" stopColor="#FFB060" stopOpacity={0.45} />
        <stop offset="100%" stopColor="#FF8040" stopOpacity={0} />
      </radialGradient>
      <radialGradient id="glowB">
        <stop offset="0%" stopColor="#E8EEFF" stopOpacity={0.95} />
        <stop offset="45%" stopColor="#A9B8FF" stopOpacity={0.35} />
        <stop offset="100%" stopColor="#7080FF" stopOpacity={0} />
      </radialGradient>
      <radialGradient id="glowR">
        <stop offset="0%" stopColor="#FFC8A0" stopOpacity={0.9} />
        <stop offset="45%" stopColor="#FF5A3A" stopOpacity={0.4} />
        <stop offset="100%" stopColor="#FF3A2A" stopOpacity={0} />
      </radialGradient>
      <linearGradient id="skyRed" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#12060C" />
        <stop offset="40%" stopColor="#3A0C16" />
        <stop offset="72%" stopColor="#8E1E1E" />
        <stop offset="100%" stopColor="#D8552E" />
      </linearGradient>
      <linearGradient id="skyNight" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#070A18" />
        <stop offset="55%" stopColor="#1A1830" />
        <stop offset="85%" stopColor="#5A2228" />
        <stop offset="100%" stopColor="#8A3A2A" />
      </linearGradient>
      <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3A1E24" />
        <stop offset="50%" stopColor="#9A4A30" />
        <stop offset="100%" stopColor="#F2B46A" />
      </linearGradient>
      <linearGradient id="stone" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#8A8590" />
        <stop offset="60%" stopColor="#C9C2C4" />
        <stop offset="100%" stopColor="#E8A88A" />
      </linearGradient>
      <linearGradient id="screen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FF9A6A" />
        <stop offset="100%" stopColor="#E0383A" />
      </linearGradient>
      <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4A2614" />
        <stop offset="100%" stopColor="#24120A" />
      </linearGradient>
    </defs>
    {children}
  </svg>
);
export const Rain: React.FC<{t: number; n?: number; op?: number; col?: string}> = ({t, n = 90, op = 0.35, col = '#C8D4FF'}) => (
  <g stroke={col} strokeWidth={2.5} opacity={op} strokeLinecap="round">
    {Array.from({length: n}, (_, i) => {
      const x = rnd(i) * 1200 - 60;
      const sp = 1400 + rnd(i + 9) * 600;
      const y = ((rnd(i + 3) * H + t * sp) % (H + 200)) - 100;
      return <line key={i} x1={x} y1={y} x2={x - 14} y2={y + 46} />;
    })}
  </g>
);
export const Motes: React.FC<{t: number; n?: number; col?: string; rise?: number}> = ({t, n = 40, col = '#FFD9A0', rise = 30}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const x = (rnd(i) * W + Math.sin(t * 0.6 + i) * 30) % W;
      const y = ((rnd(i + 5) * H - t * rise * (0.5 + rnd(i + 2))) % H + H) % H;
      return <circle key={i} cx={x} cy={y} r={2 + rnd(i + 7) * 4} fill={col} opacity={0.3 + 0.5 * Math.abs(Math.sin(t * 1.3 + i))} />;
    })}
  </g>
);
export const Clouds: React.FC<{t: number; col?: string; y?: number; op?: number}> = ({t, col = '#5A1A22', y = 500, op = 0.7}) => (
  <g filter="url(#blur30)" opacity={op}>
    {Array.from({length: 7}, (_, i) => (
      <ellipse key={i} cx={((i * 260 + t * 12) % 1500) - 200} cy={y + (i % 3) * 120} rx={260} ry={90} fill={col} />
    ))}
  </g>
);
export const Palm: React.FC<{x: number; y: number; s?: number; col?: string}> = ({x, y, s = 1, col = '#0E0610'}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fill={col}>
    <path d="M-8,0 Q-20,-200 10,-420 L22,-418 Q0,-200 10,0 Z" />
    {[-150, -110, -60, -20, 30, 80, 130].map((a, i) => (
      <path key={i} d="M14,-420 Q120,-470 230,-400 Q120,-440 14,-410 Z" transform={`rotate(${a} 14 -420)`} />
    ))}
  </g>
);
const Vignette: React.FC<{op?: number}> = ({op = 0.75}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,${op}) 100%)`, pointerEvents: 'none'}} />
);
const Grain: React.FC<{t: number}> = ({t}) => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.08, mixBlendMode: 'overlay'}}>
    <filter id="gr">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(t * 24) % 50} />
    </filter>
    <rect width={W} height={H} filter="url(#gr)" />
  </svg>
);
export const Frame: React.FC<{t: number; children: React.ReactNode; vig?: number}> = ({t, children, vig}) => (
  <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    {children}
    <Vignette op={vig} />
    <Grain t={t} />
  </AbsoluteFill>
);

/* 1 — red night, kampung road, Farhan scrolling his phone in the rain */
export const S1Road: React.FC<SP> = ({t, d}) => {
  const k = t / d;
  return (
    <Frame t={t}>
      <Svg>
        <Cam z={1 + k * 0.08}>
          <rect width={W} height={H} fill="url(#skyRed)" />
          <Clouds t={t} y={420} />
          <Palm x={120} y={1280} s={1.4} />
          <Palm x={960} y={1300} s={1.2} />
          {/* kampung house */}
          <g transform="translate(560,1060)" fill="#14080C">
            <path d="M-260,0 L0,-170 L260,0 Z" />
            <rect x={-230} y={0} width={460} height={190} />
            <rect x={-230} y={190} width={18} height={80} />
            <rect x={212} y={190} width={18} height={80} />
            {[-150, -40, 70].map((x) => (
              <rect key={x} x={x} y={50} width={70} height={90} fill="#FFB25A" opacity={0.85} />
            ))}
          </g>
          <ellipse cx={600} cy={1170} rx={380} ry={120} fill="url(#glowW)" opacity={0.35} />
          {/* road */}
          <path d="M0,1460 L1080,1420 L1080,1920 L0,1920 Z" fill="#1A0A10" />
          <path d="M420,1460 L660,1440 L1080,1920 L-60,1920 Z" fill="#2A1218" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${540 - i * 10},${1500 + i * 110} l${-8 - i * 4},${70 + i * 10}`} stroke="#E8B07A" strokeWidth={10 + i * 4} opacity={0.5} />
          ))}
          {/* phone glow on face */}
          <circle cx={560} cy={1140} r={220} fill="url(#glowB)" opacity={0.55} />
          <Char2D who="farhan" j={P2D.phone} x={470} y={1620} s={1.15} t={t} expr="sad" phone />
        </Cam>
        <Rain t={t} n={110} />
      </Svg>
    </Frame>
  );
};

/* 2 — crimson graveyard: a tall batu nisan, frangipani petals */
export const S2Nisan: React.FC<SP> = ({t, d}) => {
  const k = t / d;
  const Tree = ({x, y, s}: {x: number; y: number; s: number}) => (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M0,0 Q-10,-120 -60,-200 M0,-90 Q40,-160 90,-210 M-20,-150 Q-90,-170 -130,-240" stroke="#14070C" strokeWidth={22} fill="none" strokeLinecap="round" />
      {Array.from({length: 26}, (_, i) => (
        <circle key={i} cx={-140 + rnd(i + x) * 260} cy={-200 - rnd(i * 3 + x) * 90} r={9} fill="#F6E6E0" opacity={0.9} />
      ))}
    </g>
  );
  return (
    <Frame t={t}>
      <Svg>
        <Cam z={1.02 + k * 0.1} cy={1100}>
          <rect width={W} height={H} fill="url(#skyRed)" />
          <Clouds t={t} y={520} col="#6A1A20" />
          <Tree x={170} y={1180} s={1.3} />
          <Tree x={930} y={1160} s={1.1} />
          <path d="M0,1250 Q540,1180 1080,1240 L1080,1920 L0,1920 Z" fill="#200A10" />
          {[140, 300, 790, 950].map((x, i) => (
            <path key={x} d={`M${x - 40},${1330 + i * 8} L${x - 40},${1240 + i * 8} Q${x},${1190 + i * 8} ${x + 40},${1240 + i * 8} L${x + 40},${1330 + i * 8} Z`} fill="#2E1218" />
          ))}
          {/* hero nisan */}
          <g transform="translate(540,1420)">
            <path d="M-130,0 L-130,-330 Q-130,-420 0,-470 Q130,-420 130,-330 L130,0 Z" fill="url(#stone)" />
            <path d="M-110,-40 L-110,-320 Q-110,-396 0,-440 Q110,-396 110,-320 L110,-40 Z" fill="none" stroke="#7A6A70" strokeWidth={6} />
            <rect x={-170} y={-10} width={340} height={40} rx={8} fill="#6A5A60" />
          </g>
          <ellipse cx={540} cy={1440} rx={260} ry={30} fill="#000" opacity={0.4} />
          <Char2D who="farhan" j={P2D.sad} x={860} y={1560} s={0.85} flip t={t} expr="sad" />
        </Cam>
        {/* falling petals */}
        {Array.from({length: 24}, (_, i) => {
          const x = rnd(i) * W + Math.sin(t * 1.4 + i) * 40;
          const y = ((rnd(i + 4) * H + t * 120) % H);
          return <ellipse key={i} cx={x} cy={y} rx={9} ry={5} fill="#F8E8E2" opacity={0.75} transform={`rotate(${t * 90 + i * 30} ${x} ${y})`} />;
        })}
      </Svg>
    </Frame>
  );
};

/* 3 — the giant glowing phone, a crowd bowing to it */
export const S3Phone: React.FC<SP> = ({t, d}) => {
  const k = t / d;
  const pulse = 1 + Math.sin(t * 3) * 0.05;
  return (
    <Frame t={t} vig={0.85}>
      <Svg>
        <Cam z={1 + k * 0.1} cy={1000}>
          <rect width={W} height={H} fill="#16060C" />
          <circle cx={540} cy={820} r={700 * pulse} fill="url(#glowR)" opacity={0.75} />
          {/* rays */}
          <g opacity={0.18}>
            {Array.from({length: 14}, (_, i) => {
              const a = (i / 14) * Math.PI * 2 + t * 0.05;
              return <path key={i} d={`M540,760 L${540 + Math.cos(a) * 1600},${760 + Math.sin(a) * 1600} L${540 + Math.cos(a + 0.08) * 1600},${760 + Math.sin(a + 0.08) * 1600} Z`} fill="#FFB080" />;
            })}
          </g>
          {/* phone */}
          <g transform="translate(540,820) scale(0.72)">
            <rect x={-300} y={-560} width={600} height={1110} rx={70} fill="#0E0A10" stroke="#FF8A6A" strokeWidth={6} />
            <rect x={-272} y={-530} width={544} height={1050} rx={50} fill="url(#screen)" />
            <rect x={-70} y={-512} width={140} height={26} rx={13} fill="#0E0A10" />
            <text x={-230} y={-440} fill="#fff" fontFamily="Montserrat" fontWeight={800} fontSize={34}>9:41</text>
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(0,${-360 + i * 92})`} opacity={clamp((t - 0.3 - i * 0.35) * 3)}>
                <rect x={-240} y={-36} width={480} height={74} rx={22} fill="#FFFFFF" opacity={0.92} />
                <circle cx={-196} cy={0} r={20} fill={['#FF4A6A', '#4AA8FF', '#FFC23A'][i]} />
                <rect x={-160} y={-14} width={[260, 200, 300][i]} height={14} rx={7} fill="#B8B0B8" />
                <rect x={-160} y={8} width={[180, 220, 140][i]} height={10} rx={5} fill="#D8D0D8" />
              </g>
            ))}
            {Array.from({length: 12}, (_, i) => (
              <rect key={i} x={-226 + (i % 4) * 122} y={-40 + Math.floor(i / 4) * 128} width={88} height={88} rx={24} fill={['#FFE1D0', '#FFFFFF', '#FFD0C0', '#FFF0E8'][i % 4]} opacity={0.85} />
            ))}
          </g>
          {/* hearts / likes floating */}
          {Array.from({length: 10}, (_, i) => {
            const u = ((t * 0.35 + rnd(i)) % 1);
            const x = 240 + rnd(i + 3) * 600 + Math.sin(t * 2 + i) * 30;
            const y = 1200 - u * 900;
            return (
              <path key={i} d="M0,8 C-18,-10 -10,-26 0,-14 C10,-26 18,-10 0,8 Z" transform={`translate(${x},${y}) scale(${1.4 + rnd(i) * 1.2})`} fill="#FF4A6A" opacity={(1 - u) * 0.9} />
            );
          })}
          {/* floor */}
          <path d="M0,1250 L1080,1250 L1080,1920 L0,1920 Z" fill="#2A0E14" />
          <ellipse cx={540} cy={1270} rx={520} ry={90} fill="#FF6A4A" opacity={0.22} filter="url(#blur30)" />
          {/* crowd bowing toward the phone */}
          {[0, 1, 2].map((row) =>
            [0, 1, 2].map((c) => {
              const left = c < 2;
              const x = left ? 90 + c * 170 + row * 30 : 990 - row * 30;
              return <Char2D key={`${row}${c}`} who="farhan" j={P2D.sujud} x={x} y={1330 + row * 120} s={0.5 + row * 0.08} t={t + row} flip={!left} dark />;
            }),
          )}
          {[0, 1, 2].map((row) => (
            <Char2D key={`r${row}`} who="farhan" j={P2D.sujud} x={830 - row * 20} y={1330 + row * 120} s={0.5 + row * 0.08} t={t} flip dark />
          ))}
          <Char2D who="farhan" j={mix2(P2D.kneelDoa, P2D.sujud, ease(clamp((t - 0.4) / 1.2)))} x={400} y={1640} s={0.85} t={t} expr="sad" />
        </Cam>
      </Svg>
    </Frame>
  );
};

/* 4 — full moon, Tok reading the kitab on a rehal by candlelight */
export const S4Moon: React.FC<SP> = ({t, d}) => {
  const k = t / d;
  const fl = 1 + Math.sin(t * 11) * 0.05 + Math.sin(t * 7.3) * 0.04;
  return (
    <Frame t={t}>
      <Svg>
        <Cam z={1.05 + k * 0.1} cy={1150}>
          <rect width={W} height={H} fill="url(#skyNight)" />
          <circle cx={560} cy={700} r={420} fill="url(#glowW)" opacity={0.5} />
          <circle cx={560} cy={700} r={250} fill="#F6E2B0" />
          <circle cx={500} cy={640} r={40} fill="#E0C890" opacity={0.6} />
          <circle cx={640} cy={760} r={56} fill="#E0C890" opacity={0.5} />
          <circle cx={600} cy={610} r={24} fill="#E0C890" opacity={0.5} />
          <Palm x={90} y={1360} s={1.3} col="#0A0812" />
          <Palm x={1010} y={1380} s={1.1} col="#0A0812" />
          {/* veranda */}
          <rect x={0} y={1380} width={W} height={540} fill="url(#wood)" />
          {Array.from({length: 9}, (_, i) => (
            <rect key={i} x={i * 130} y={1240} width={16} height={140} fill="#2A1208" />
          ))}
          <rect x={0} y={1232} width={W} height={18} fill="#3A1A0C" />
          {/* rehal + kitab */}
          <g transform="translate(640,1440)">
            <path d="M-80,0 L0,-90 L80,0" stroke="#5A2E14" strokeWidth={14} fill="none" />
            <path d="M-110,-110 Q-55,-130 0,-104 Q55,-130 110,-110 L104,-80 Q55,-100 0,-76 Q-55,-100 -104,-80 Z" fill="#F4EAD4" />
            <path d="M0,-104 L0,-76" stroke="#C9B48A" strokeWidth={3} />
          </g>
          {/* candle */}
          <g transform="translate(790,1450)">
            <circle cx={0} cy={-110} r={170 * fl} fill="url(#glowW)" />
            <rect x={-14} y={-70} width={28} height={70} rx={6} fill="#F2E6D0" />
            <path d={`M0,${-72} Q-12,-100 0,${-128 * fl} Q12,-100 0,-72 Z`} fill="#FFD07A" />
          </g>
          <Char2D who="tok" j={P2D.silaRead} x={470} y={1450} s={1.05} t={t} expr="calm" />
          {/* lantern */}
          <g transform="translate(200,900)">
            <line x1={0} y1={-400} x2={0} y2={-60} stroke="#2A1208" strokeWidth={4} />
            <circle cx={0} cy={0} r={140 * fl} fill="url(#glowW)" />
            <path d="M-34,-60 L34,-60 L44,40 L-44,40 Z" fill="#3A1A0C" />
            <path d="M-24,-46 L24,-46 L30,28 L-30,28 Z" fill="#FFC060" />
          </g>
        </Cam>
        <Motes t={t} n={30} />
      </Svg>
    </Frame>
  );
};

/* 5 — open kitab close-up, Arabic hadith (Sahih Muslim 82), a finger traces the line */
export const S5Hadith: React.FC<SP> = ({t, d}) => {
  const k = t / d;
  const fx = 880 - ease(clamp((t - 0.6) / 3.2)) * 700;
  const fl = 1 + Math.sin(t * 9) * 0.04;
  return (
    <Frame t={t} vig={0.8}>
      <AbsoluteFill style={{transform: `scale(${1.04 + k * 0.06})`}}>
        <Svg>
          <rect width={W} height={H} fill="#1A0C08" />
          <circle cx={900} cy={1500} r={700 * fl} fill="url(#glowW)" opacity={0.5} />
          {/* pages */}
          <path d="M40,520 Q290,470 540,540 L540,1500 Q290,1440 40,1490 Z" fill="#F3E6C8" />
          <path d="M1040,520 Q790,470 540,540 L540,1500 Q790,1440 1040,1490 Z" fill="#F7ECD2" />
          <path d="M540,540 L540,1500" stroke="#C9AE7A" strokeWidth={6} />
          <path d="M70,560 Q290,516 520,574 L520,1460 Q290,1404 70,1452 Z" fill="none" stroke="#B0884A" strokeWidth={4} />
          <path d="M1010,560 Q790,516 560,574 L560,1460 Q790,1404 1010,1452 Z" fill="none" stroke="#B0884A" strokeWidth={4} />
          <rect x={40} y={520} width={1000} height={980} fill="url(#glowW)" opacity={0.12} />
        </Svg>
        {/* Arabic + translation printed on the spread */}
        <div style={{position: 'absolute', left: 90, right: 90, top: 660, textAlign: 'center', direction: 'rtl', fontFamily: 'Amiri', fontWeight: 700, fontSize: 76, lineHeight: 1.6, color: '#3A1A0A'}}>
          إِنَّ بَيْنَ الرَّجُلِ وَبَيْنَ الشِّرْكِ وَالْكُفْرِ تَرْكَ الصَّلَاةِ
        </div>
        <div style={{position: 'absolute', left: 120, right: 120, top: 1000, textAlign: 'center', fontFamily: '"DM Serif Display", serif', fontStyle: 'italic', fontSize: 40, lineHeight: 1.3, color: '#5A2A12', opacity: clamp((t - 1.2) * 2)}}>
          “Antara seseorang dengan syirik dan kufur ialah meninggalkan solat.”
          <div style={{fontFamily: 'Montserrat', fontStyle: 'normal', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: '#9A5A1A', marginTop: 14}}>SAHIH MUSLIM · NO. 82</div>
        </div>
        <Svg>
          {/* gold highlight sweeping right→left under the Arabic */}
          <rect x={fx} y={884} width={Math.max(0, 900 - fx)} height={10} rx={5} fill="#E8B040" opacity={0.85} />
          {/* hand from the lower right, index finger pointing diagonally at the line */}
          <g transform={`translate(${fx},${900})`}>
            <path d="M1200,1500 L120,110" stroke="#55678F" strokeWidth={130} strokeLinecap="round" />
            <path d="M1240,1520 L150,150" stroke="#435478" strokeWidth={36} strokeLinecap="round" opacity={0.6} />
            <ellipse cx={92} cy={70} rx={78} ry={62} fill="#E2A981" transform="rotate(-35 92 70)" />
            {[0, 1, 2].map((i) => (
              <ellipse key={i} cx={58 + i * 30} cy={110 + i * 6} rx={20} ry={16} fill="#D69C74" />
            ))}
            <path d="M60,36 L6,6" stroke="#E2A981" strokeWidth={30} strokeLinecap="round" />
            <ellipse cx={8} cy={8} rx={9} ry={7} fill="#F4C9A8" transform="rotate(30 8 8)" />
          </g>
        </Svg>
      </AbsoluteFill>
    </Frame>
  );
};

/* 6 — cliff slip, then Tok's hand grabs Farhan's (speed lines) */
export const S6Grab: React.FC<SP> = ({t}) => {
  const wide = t < 1.25;
  if (wide) {
    const k = clamp(t / 1.25);
    return (
      <Frame t={t}>
        <Svg>
          <rect width={W} height={H} fill="url(#skyRed)" />
          <Clouds t={t} y={700} col="#7A1A20" />
          <rect x={0} y={1100} width={W} height={820} fill="#2A0A10" filter="url(#blur30)" opacity={0.8} />
          {/* cliff */}
          <path d="M-20,1300 L520,1290 Q560,1320 600,1340 L560,1460 Q600,1600 520,1920 L-20,1920 Z" fill="#14070C" />
          <path d="M-20,1300 L520,1290 Q560,1320 600,1340" stroke="#E8704A" strokeWidth={5} fill="none" opacity={0.7} />
          <g transform={`rotate(${-8 - k * 22} 560 1300)`}>
            <Char2D who="farhan" j={P2D.slip} x={540} y={1300} s={1.35} flip t={t} expr="shock" />
          </g>
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={600 + i * 30} cy={1360 + ((t * 500 + i * 140) % 500)} r={8} fill="#14070C" />
          ))}
        </Svg>
      </Frame>
    );
  }
  const u = t - 1.25;
  const shake = Math.max(0, 1 - u * 2) * 14;
  const sx = Math.sin(t * 60) * shake;
  return (
    <Frame t={t}>
      <Svg>
        <rect width={W} height={H} fill="#5A0E14" />
        <circle cx={560} cy={900} r={900} fill="url(#glowR)" />
        {Array.from({length: 40}, (_, i) => {
          const a = (i / 40) * Math.PI * 2;
          const r0 = 260 + rnd(i) * 120;
          return <line key={i} x1={560 + Math.cos(a) * r0} y1={900 + Math.sin(a) * r0} x2={560 + Math.cos(a) * 1500} y2={900 + Math.sin(a) * 1500} stroke="#FFD0A0" strokeWidth={3 + rnd(i + 2) * 6} opacity={0.35} />;
        })}
        <g transform={`translate(${sx},${-sx * 0.6})`}>
          {/* Tok's arm from top-left */}
          <path d="M-200,-100 L520,830" stroke="#F1EBDD" strokeWidth={170} strokeLinecap="round" />
          <path d="M-200,-100 L470,770" stroke="#D4CBB6" strokeWidth={40} strokeLinecap="round" opacity={0.6} />
          {/* Farhan's arm from bottom-right */}
          <path d="M1300,1900 L640,1000" stroke="#55678F" strokeWidth={150} strokeLinecap="round" />
          <path d="M1300,1900 L700,1080" stroke="#435478" strokeWidth={40} strokeLinecap="round" opacity={0.6} />
          {/* clasped hands */}
          <g transform="translate(580,920) rotate(-36)">
            <ellipse cx={-30} cy={0} rx={110} ry={74} fill="#C99572" />
            <ellipse cx={50} cy={10} rx={104} ry={70} fill="#E2A981" />
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M${-20 + i * 26},-60 Q${-10 + i * 26},-110 ${10 + i * 26},-60`} stroke="#A9774F" strokeWidth={8} fill="none" strokeLinecap="round" />
            ))}
          </g>
        </g>
      </Svg>
    </Frame>
  );
};

/* 7 — Farhan close-up, anxious, rain */
export const S7Plead: React.FC<SP> = ({t, d, talkF}) => {
  const k = t / d;
  return (
    <Frame t={t}>
      <Svg>
        <rect width={W} height={H} fill="url(#skyRed)" />
        <Clouds t={t} y={600} col="#7A1A20" />
        <Cam z={1.15 + k * 0.08} cy={900}>
          <g transform="translate(540,980) scale(1.25)">
            <FaceFront who="farhan" expr="anxious" t={t} talk={talkF} light="#FF9A6A" />
          </g>
        </Cam>
        <Rain t={t} n={80} op={0.3} />
      </Svg>
    </Frame>
  );
};

/* 8 — mosque steps by candlelight, Tok explains */
export const ArchWindow: React.FC<{x: number; y: number; w: number; h: number; t: number}> = ({x, y, w, h, t}) => (
  <g transform={`translate(${x},${y})`}>
    <path d={`M${-w / 2},0 L${-w / 2},${-h + w / 2} Q0,${-h - w * 0.35} ${w / 2},${-h + w / 2} L${w / 2},0 Z`} fill="#FFB24A" />
    <path d={`M${-w / 2},0 L${-w / 2},${-h + w / 2} Q0,${-h - w * 0.35} ${w / 2},${-h + w / 2} L${w / 2},0 Z`} fill="url(#glowW)" opacity={0.6 + Math.sin(t * 2) * 0.05} />
    {Array.from({length: 6}, (_, i) => (
      <line key={`v${i}`} x1={-w / 2 + (i * w) / 5} y1={0} x2={-w / 2 + (i * w) / 5} y2={-h} stroke="#6A3010" strokeWidth={5} opacity={0.55} />
    ))}
    {Array.from({length: 8}, (_, i) => (
      <line key={`h${i}`} x1={-w / 2} y1={-i * (h / 7)} x2={w / 2} y2={-i * (h / 7)} stroke="#6A3010" strokeWidth={5} opacity={0.55} />
    ))}
  </g>
);
export const S8Steps: React.FC<SP> = ({t, d, talkT}) => {
  const k = t / d;
  const fl = 1 + Math.sin(t * 11) * 0.05;
  return (
    <Frame t={t}>
      <Svg>
        <Cam z={1.04 + k * 0.06} cy={1200}>
          <rect width={W} height={H} fill="#2A1410" />
          <rect x={0} y={0} width={W} height={1300} fill="#3A1C14" />
          <ArchWindow x={260} y={1150} w={300} h={620} t={t} />
          <ArchWindow x={820} y={1150} w={300} h={620} t={t} />
          <circle cx={260} cy={900} r={420} fill="url(#glowW)" opacity={0.45} />
          <circle cx={820} cy={900} r={420} fill="url(#glowW)" opacity={0.45} />
          {/* steps */}
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={-20} y={1300 + i * 140} width={W + 40} height={140} fill={['#5A3020', '#4A2618', '#3A1C12'][i]} />
              <rect x={-20} y={1300 + i * 140} width={W + 40} height={16} fill="#7A4A30" />
            </g>
          ))}
          <g transform={`translate(560,1440)`}>
            <circle cx={0} cy={-90} r={200 * fl} fill="url(#glowW)" />
            <rect x={-14} y={-60} width={28} height={60} rx={6} fill="#F2E6D0" />
            <path d={`M0,-62 Q-12,-90 0,${-118 * fl} Q12,-90 0,-62 Z`} fill="#FFD07A" />
          </g>
          <Char2D who="tok" j={talkT ? P2D.silaTalk : P2D.sila} x={300} y={1310} s={1.35} t={t} expr="smile" talk={talkT} />
          <Char2D who="farhan" j={P2D.sila} x={820} y={1450} s={1.3} flip t={t} expr="worried" />
        </Cam>
        <Motes t={t} n={30} />
      </Svg>
    </Frame>
  );
};

/* 9 — Tok close-up, gentle */
export const S9Tok: React.FC<SP> = ({t, d, talkT}) => {
  const k = t / d;
  return (
    <Frame t={t}>
      <Svg>
        <rect width={W} height={H} fill="#2A1410" />
        <ArchWindow x={540} y={1300} w={520} h={1000} t={t} />
        <circle cx={540} cy={900} r={700} fill="url(#glowW)" opacity={0.4} />
        <Cam z={1.1 + k * 0.06} cy={950}>
          <g transform="translate(540,1000) scale(1.2)">
            <FaceFront who="tok" expr="gentle" t={t} talk={talkT} light="#FFC070" />
          </g>
        </Cam>
        <Motes t={t} n={30} />
      </Svg>
    </Frame>
  );
};

/* 10 — taubat: Farhan kneels with hands raised under a moonbeam */
export const S10Doa: React.FC<SP> = ({t, d}) => {
  const k = t / d;
  return (
    <Frame t={t}>
      <Svg>
        <Cam z={1.04 + k * 0.08} cy={1200}>
          <rect width={W} height={H} fill="url(#skyNight)" />
          <circle cx={540} cy={420} r={330} fill="url(#glowW)" opacity={0.55} />
          <circle cx={540} cy={420} r={170} fill="#F6E2B0" />
          <path d="M440,420 L640,420 L900,1700 L180,1700 Z" fill="#FFF0C8" opacity={0.16} filter="url(#blur12)" />
          <path d="M0,1520 Q300,1440 540,1460 Q800,1440 1080,1520 L1080,1920 L0,1920 Z" fill="#160A10" />
          <ellipse cx={540} cy={1500} rx={300} ry={40} fill="#FFE6B0" opacity={0.2} filter="url(#blur12)" />
          <Char2D who="farhan" j={P2D.kneelDoa} x={520} y={1500} s={1.3} t={t} expr="sad" tear={((t * 0.6) % 1)} />
        </Cam>
        <Rain t={t} n={60} op={0.25} col="#FFF0D0" />
        <Motes t={t} n={24} col="#FFF0C8" />
      </Svg>
    </Frame>
  );
};

/* 11 — the wall of rolled sejadah, one tier per missed year */
const Roll: React.FC<{x: number; y: number; r: number; c: string[]}> = ({x, y, r, c}) => (
  <g transform={`translate(${x},${y})`}>
    {c.map((col, i) => (
      <circle key={i} r={r * (1 - i / c.length)} fill={col} />
    ))}
    <circle r={r * 0.12} fill="#1A0C08" />
  </g>
);
export const S11Rack: React.FC<SP> = ({t, d}) => {
  const k = ease(clamp(t / d));
  const rows = 12;
  const rh = 230;
  const pal = [
    ['#8E1E24', '#E8C46A', '#6A1218', '#C9A050', '#8E1E24'],
    ['#1F5A3A', '#E8C46A', '#174A2E', '#C9A050', '#1F5A3A'],
    ['#24366E', '#E8C46A', '#1A2858', '#C9A050', '#24366E'],
    ['#7A2A5A', '#E8C46A', '#5A1E44', '#C9A050', '#7A2A5A'],
  ];
  const total = rows * rh;
  const scroll = -k * (total - 1600);
  return (
    <Frame t={t}>
      <Svg>
        <rect width={W} height={H} fill="#140A08" />
        <g transform={`translate(0,${scroll})`}>
          {Array.from({length: rows}, (_, r) => {
            const y = 1700 - r * rh;
            return (
              <g key={r}>
                <rect x={0} y={y + 96} width={W} height={22} fill="#3A2010" />
                {Array.from({length: 6}, (_, c) => (
                  <Roll key={c} x={150 + c * 160 + (r % 2) * 20} y={y} r={92} c={pal[(r + c) % 4]} />
                ))}
                <g transform={`translate(70,${y - 60})`}>
                  <rect x={-50} y={-26} width={100} height={52} rx={8} fill="#F4E8C8" stroke="#7A4A1A" strokeWidth={4} />
                  <text x={0} y={12} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={32} fill="#3A2210">{2015 + r}</text>
                </g>
              </g>
            );
          })}
        </g>
        {/* Farhan from behind, hands on his head */}
        <g transform={`translate(540,${1920 + k * 500}) scale(1.3)`}>
          <path d="M-40,0 L-36,-250 M40,0 L36,-250" stroke="#2B3348" strokeWidth={56} strokeLinecap="round" />
          <path d="M-90,-250 Q-100,-470 0,-490 Q100,-470 90,-250 Z" fill="#55678F" />
          <path d="M-60,-470 Q0,-540 60,-470 Q40,-420 0,-416 Q-40,-420 -60,-470 Z" fill="#435478" />
          <path d="M-84,-450 L-140,-590 L-70,-640" stroke="#55678F" strokeWidth={42} strokeLinecap="round" fill="none" />
          <path d="M84,-450 L140,-590 L70,-640" stroke="#55678F" strokeWidth={42} strokeLinecap="round" fill="none" />
          <ellipse cx={0} cy={-580} rx={64} ry={70} fill="#E2A981" />
          <path d="M-70,-560 Q-80,-640 -40,-660 L-50,-700 L-10,-668 L10,-712 L30,-666 L62,-692 L60,-640 Q86,-610 70,-556 Q0,-530 -70,-560 Z" fill="#1B1412" />
          <ellipse cx={-62} cy={-640} rx={22} ry={18} fill="#E2A981" />
          <ellipse cx={62} cy={-640} rx={22} ry={18} fill="#E2A981" />
        </g>
      </Svg>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.5), rgba(0,0,0,0) 30%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.6))'}} />
    </Frame>
  );
};

/* 12 — relief: Farhan breathes out in the dawn light */
export const S12Relief: React.FC<SP> = ({t, d, hood, neat}) => {
  const k = t / d;
  return (
    <Frame t={t} vig={0.55}>
      <Svg>
        <rect width={W} height={H} fill="url(#dawn)" />
        <circle cx={760} cy={700} r={600} fill="url(#glowW)" opacity={0.7} />
        <g opacity={0.25}>
          {Array.from({length: 7}, (_, i) => (
            <path key={i} d={`M${700 + i * 40},0 L${300 + i * 140},1920 L${380 + i * 140},1920 L${740 + i * 40},0 Z`} fill="#FFF0C8" />
          ))}
        </g>
        <Cam z={1.1 + k * 0.06} cy={950}>
          <g transform="translate(540,1000) scale(1.2)">
            <FaceFront who="farhan" expr="relief" t={t} light="#FFE0A0" hood={hood} neat={neat} />
          </g>
        </Cam>
        <Motes t={t} n={40} col="#FFF0C8" />
      </Svg>
    </Frame>
  );
};

/* 13 — a sejadah unrolls toward the light, hands at the bottom */
export const S13Unroll: React.FC<SP> = ({t, d, hood}) => {
  const k = ease(clamp(t / (d * 0.8)));
  const farY = 1500 - k * 620;
  const farW = 300 - k * 60;
  return (
    <Frame t={t} vig={0.6}>
      <Svg>
        <rect width={W} height={H} fill="#2A160E" />
        <ArchWindow x={300} y={820} w={260} h={560} t={t} />
        <ArchWindow x={780} y={820} w={260} h={560} t={t} />
        <circle cx={540} cy={600} r={700} fill="url(#glowW)" opacity={0.5} />
        <rect x={0} y={820} width={W} height={1100} fill="#3A2016" />
        {/* sejadah trapezoid from the viewer to the roll */}
        <path d={`M150,1920 L930,1920 L${540 + farW / 2},${farY} L${540 - farW / 2},${farY} Z`} fill="#9C1C24" />
        <path d={`M200,1920 L880,1920 L${540 + farW / 2 - 16},${farY + 20} L${540 - farW / 2 + 16},${farY + 20} Z`} fill="none" stroke="#E8C46A" strokeWidth={8} />
        <path d={`M${540 - farW / 3},${farY + 260} Q540,${farY + 60} ${540 + farW / 3},${farY + 260} L${540 + farW / 3},${farY + 420} L${540 - farW / 3},${farY + 420} Z`} fill="#6A1218" stroke="#E8C46A" strokeWidth={5} opacity={clamp(k * 2 - 0.4)} />
        <ellipse cx={540} cy={farY} rx={farW / 2 + 10} ry={40} fill="#7A161C" />
        <ellipse cx={540} cy={farY} rx={farW / 2 + 10} ry={40} fill="none" stroke="#E8C46A" strokeWidth={4} />
        <ellipse cx={540} cy={1300} rx={500} ry={300} fill="url(#glowW)" opacity={0.25} />
        {/* hands */}
        {[-1, 1].map((sx) => (
          <g key={sx} transform={`translate(${540 + sx * 230},${1820 - k * 60})`}>
            <path d={`M${sx * 40},200 L${sx * 10},0`} stroke={hood?.[0] ?? '#55678F'} strokeWidth={120} strokeLinecap="round" />
            <ellipse cx={0} cy={-40} rx={58} ry={70} fill="#E2A981" />
          </g>
        ))}
        <Motes t={t} n={40} col="#FFF0C8" />
      </Svg>
    </Frame>
  );
};
