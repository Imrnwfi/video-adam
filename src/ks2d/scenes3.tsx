// 2D storybook scenes for Sempurnakan Solat Vol. 2 (Aiman + Tok Deris). Our own illustrations.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Char2D, FaceFront, P2D, mix2} from './rig';
import {ArchWindow, Cam, Clouds, Frame, Motes, Rain, SP, Svg, clamp, ease, rnd} from './scenes';

export const AIMAN: [string, string] = ['#3E7A6E', '#2E5E54'];
const W = 1080;
const H = 1920;

/* 1 — night ablution area: Aiman rewashes his hands again and again */
export const V1Wudu: React.FC<SP> = ({t, d}) => {
  const k = t / d;
  const cyc = (t % 1.1) / 1.1;
  const rub = Math.sin(cyc * Math.PI * 2);
  const base = P2D.stand;
  const j = {
    ...base,
    neck: [18, -462] as [number, number],
    head: [36, -520] as [number, number],
    tilt: 22,
    ea: [30, -360] as [number, number],
    eb: [52, -356] as [number, number],
    wa: [96 + rub * 10, -300 + rub * 8] as [number, number],
    wb: [108 - rub * 10, -296 - rub * 8] as [number, number],
  };
  return (
    <Frame t={t}>
      <Svg>
        <Cam z={1.03 + k * 0.08} cy={1150}>
          <rect width={W} height={H} fill="#0C0E1C" />
          {/* window with rain at the back */}
          <g transform="translate(780,520)">
            <rect x={-200} y={-280} width={400} height={500} fill="#1A2448" />
            <Clouds t={t} y={-120} col="#2A3A6A" op={0.6} />
            <path d="M-200,-280 L200,-280 L200,220 L-200,220 Z M0,-280 L0,220 M-200,-30 L200,-30" stroke="#2A1810" strokeWidth={16} fill="none" />
          </g>
          {/* tiled wall */}
          <rect x={0} y={900} width={W} height={560} fill="#DCE6E2" />
          {Array.from({length: 9}, (_, i) =>
            Array.from({length: 5}, (_, r) => (
              <rect key={`${i}${r}`} x={i * 124} y={900 + r * 112} width={120} height={108} fill={(i + r) % 2 ? '#CFDCD8' : '#E4ECE8'} />
            )),
          )}
          <rect x={0} y={900} width={W} height={560} fill="#1A2448" opacity={0.45} />
          {/* taps */}
          {[200, 470, 740, 1000].map((x, i) => (
            <g key={x} transform={`translate(${x},1120)`}>
              <rect x={-14} y={-10} width={28} height={40} rx={6} fill="#B08A3A" />
              <path d="M0,20 L0,40 Q0,60 24,60 L40,60" stroke="#C9A050" strokeWidth={18} fill="none" strokeLinecap="round" />
              {i === 1 && (
                <rect x={30} y={66} width={12} height={300} fill="#BFE4FF" opacity={0.7}>
                </rect>
              )}
            </g>
          ))}
          {/* ledge + drain */}
          <rect x={0} y={1440} width={W} height={60} fill="#7A8A86" />
          <rect x={0} y={1500} width={W} height={420} fill="#2A2E3A" />
          {/* splash drops */}
          {Array.from({length: 10}, (_, i) => {
            const u = ((t * 1.6 + rnd(i)) % 1);
            return <circle key={i} cx={506 + (rnd(i + 2) - 0.5) * 120 * u} cy={1400 + u * 40 - Math.sin(u * Math.PI) * 60} r={5} fill="#BFE4FF" opacity={1 - u} />;
          })}
          <Char2D who="farhan" j={j} x={400} y={1700} s={1.15} t={t} expr="worried" hood={AIMAN} neat />
          <circle cx={520} cy={1370} r={140} fill="url(#glowB)" opacity={0.25} />
        </Cam>
        <Rain t={t} n={40} op={0.2} />
      </Svg>
    </Frame>
  );
};

/* 2 — AIR · HADAS · NAJIS cards light up one by one */
export const V2Cards: React.FC<SP & {cues: number[]}> = ({t, d, cues}) => {
  const k = t / d;
  const items = [
    {label: 'AIR', col: '#4AA8FF', icon: <path d="M0,-70 Q50,0 50,30 Q50,80 0,80 Q-50,80 -50,30 Q-50,0 0,-70 Z" fill="#9FD4FF" />},
    {label: 'HADAS', col: '#FFC24A', icon: <g><circle r={60} fill="none" stroke="#FFE3A0" strokeWidth={10} strokeDasharray="20 14" /><path d="M-20,30 L-20,-30 L20,-30 L20,30" stroke="#FFE3A0" strokeWidth={12} fill="none" strokeLinecap="round" /></g>},
    {label: 'NAJIS', col: '#E05A4A', icon: <path d="M-50,10 Q-60,-40 -10,-40 Q10,-70 40,-40 Q70,-20 50,20 Q60,60 10,56 Q-30,70 -50,40 Z" fill="#B8643A" />},
  ];
  return (
    <Frame t={t}>
      <Svg>
        <rect width={W} height={H} fill="url(#skyRed)" />
        <Clouds t={t} y={1300} col="#4A0E16" />
        <Cam z={1 + k * 0.06}>
          {items.map((it, i) => {
            const on = clamp((t - cues[i]) * 4);
            const x = 540;
            const y = 560 + i * 300;
            return (
              <g key={it.label} transform={`translate(${x},${y}) scale(${0.85 + on * 0.15})`} opacity={0.25 + on * 0.75}>
                <rect x={-330} y={-115} width={660} height={230} rx={40} fill="#1A0A10" stroke={it.col} strokeWidth={6} />
                <circle cx={-200} cy={0} r={170} fill="url(#glowW)" opacity={on * 0.4} />
                <g transform="translate(-200,0)">{it.icon}</g>
                <text x={60} y={26} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={84} fill="#FFF4E0">{it.label}</text>
              </g>
            );
          })}
          <Char2D who="farhan" j={P2D.headHold} x={540} y={1650} s={0.6} t={t} expr="worried" hood={AIMAN} neat />
        </Cam>
        <Motes t={t} n={24} />
      </Svg>
    </Frame>
  );
};

/* 3 — the kolah under moonlight, rippling */
export const V3Kolah: React.FC<SP> = ({t, d}) => {
  const k = t / d;
  return (
    <Frame t={t}>
      <Svg>
        <Cam z={1.04 + k * 0.08} cy={1100}>
          <rect width={W} height={H} fill="url(#skyNight)" />
          <circle cx={800} cy={620} r={260} fill="url(#glowW)" opacity={0.5} />
          <circle cx={800} cy={620} r={110} fill="#F6E2B0" />
          {/* kolah: tiled tank in perspective */}
          <path d="M60,900 L1020,900 L1080,1920 L0,1920 Z" fill="#2E5E6A" />
          <path d="M60,900 L1020,900 L1000,960 L80,960 Z" fill="#8FB8C0" />
          <path d="M100,980 L980,980 L1030,1880 L50,1880 Z" fill="#103848" />
          {/* water ripples */}
          {Array.from({length: 7}, (_, i) => {
            const u = ((t * 0.45 + i / 7) % 1);
            return <ellipse key={i} cx={560} cy={1360} rx={60 + u * 520} ry={20 + u * 170} fill="none" stroke="#BFE4FF" strokeWidth={4} opacity={(1 - u) * 0.6} />;
          })}
          {/* moon reflection */}
          <ellipse cx={700} cy={1240} rx={110} ry={34} fill="#F6E2B0" opacity={0.55 + Math.sin(t * 3) * 0.1} />
          <ellipse cx={700} cy={1300} rx={70} ry={14} fill="#F6E2B0" opacity={0.3} />
          {/* gayung */}
          <g transform={`translate(300,${1180 + Math.sin(t * 2) * 6}) rotate(-8)`}>
            <ellipse cx={0} cy={0} rx={70} ry={26} fill="#C9A050" />
            <rect x={60} y={-10} width={130} height={18} rx={8} fill="#8A5A2A" />
          </g>
        </Cam>
        <Motes t={t} n={20} col="#DDEBFF" />
      </Svg>
    </Frame>
  );
};

/* 4 — kitab: Bab Bersuci (kitab al-taharah), finger on the heading */
export const V4Kitab: React.FC<SP> = ({t, d}) => {
  const k = t / d;
  const fx = 820 - ease(clamp((t - 0.5) / 2.6)) * 560;
  return (
    <Frame t={t} vig={0.8}>
      <AbsoluteFill style={{transform: `scale(${1.04 + k * 0.06})`}}>
        <Svg>
          <rect width={W} height={H} fill="#1A0C08" />
          <circle cx={900} cy={1500} r={700} fill="url(#glowW)" opacity={0.5} />
          <path d="M40,520 Q290,470 540,540 L540,1500 Q290,1440 40,1490 Z" fill="#F3E6C8" />
          <path d="M1040,520 Q790,470 540,540 L540,1500 Q790,1440 1040,1490 Z" fill="#F7ECD2" />
          <path d="M540,540 L540,1500" stroke="#C9AE7A" strokeWidth={6} />
          <path d="M70,560 Q290,516 520,574 L520,1460 Q290,1404 70,1452 Z" fill="none" stroke="#B0884A" strokeWidth={4} />
          <path d="M1010,560 Q790,516 560,574 L560,1460 Q790,1404 1010,1452 Z" fill="none" stroke="#B0884A" strokeWidth={4} />
          {Array.from({length: 9}, (_, i) => (
            <rect key={i} x={110} y={1000 + i * 44} width={380 - (i % 3) * 40} height={10} rx={5} fill="#C9B08A" opacity={0.6} />
          ))}
          {Array.from({length: 9}, (_, i) => (
            <rect key={`r${i}`} x={590 + (i % 2) * 30} y={1000 + i * 44} width={360 - (i % 3) * 50} height={10} rx={5} fill="#C9B08A" opacity={0.6} />
          ))}
        </Svg>
        <div style={{position: 'absolute', left: 90, right: 90, top: 640, textAlign: 'center', direction: 'rtl', fontFamily: 'Amiri', fontWeight: 700, fontSize: 92, color: '#3A1A0A'}}>كِتَابُ الطَّهَارَةِ</div>
        <div style={{position: 'absolute', left: 90, right: 90, top: 830, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 52, letterSpacing: 6, color: '#7A3A12', opacity: clamp((t - 0.6) * 2)}}>BAB BERSUCI</div>
        <Svg>
          <rect x={fx} y={910} width={Math.max(0, 820 - fx)} height={10} rx={5} fill="#E8B040" opacity={0.85} />
          <g transform={`translate(${fx},${900})`}>
            <path d="M1200,1500 L120,110" stroke={AIMAN[0]} strokeWidth={130} strokeLinecap="round" />
            <ellipse cx={92} cy={70} rx={78} ry={62} fill="#E2A981" transform="rotate(-35 92 70)" />
            {[0, 1, 2].map((i) => (
              <ellipse key={i} cx={58 + i * 30} cy={110 + i * 6} rx={20} ry={16} fill="#D69C74" />
            ))}
            <path d="M60,36 L6,6" stroke="#E2A981" strokeWidth={30} strokeLinecap="round" />
          </g>
        </Svg>
      </AbsoluteFill>
    </Frame>
  );
};

/* 5 — mosque steps: Aiman (talking or listening) with Tok Deris */
export const V5Steps: React.FC<SP & {calm?: boolean}> = ({t, d, talkF, talkT, calm}) => {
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
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={-20} y={1300 + i * 140} width={W + 40} height={140} fill={['#5A3020', '#4A2618', '#3A1C12'][i]} />
              <rect x={-20} y={1300 + i * 140} width={W + 40} height={16} fill="#7A4A30" />
            </g>
          ))}
          <g transform="translate(560,1440)">
            <circle cx={0} cy={-90} r={200 * fl} fill="url(#glowW)" />
            <rect x={-14} y={-60} width={28} height={60} rx={6} fill="#F2E6D0" />
            <path d={`M0,-62 Q-12,-90 0,${-118 * fl} Q12,-90 0,-62 Z`} fill="#FFD07A" />
          </g>
          <Char2D who="tok" j={talkT ? P2D.silaTalk : P2D.sila} x={300} y={1310} s={1.35} t={t} expr="smile" talk={talkT} />
          <Char2D who="farhan" j={talkF ? P2D.silaTalk : P2D.sila} x={820} y={1450} s={1.3} flip t={t} expr={calm ? 'calm' : 'worried'} talk={talkF} hood={AIMAN} neat />
        </Cam>
        <Motes t={t} n={30} />
      </Svg>
    </Frame>
  );
};

/* close-ups */
export const V6Aiman: React.FC<SP> = ({t, d, talkF}) => {
  const k = t / d;
  return (
    <Frame t={t}>
      <Svg>
        <rect width={W} height={H} fill="#2A1410" />
        <ArchWindow x={540} y={1300} w={520} h={1000} t={t} />
        <circle cx={540} cy={900} r={700} fill="url(#glowW)" opacity={0.3} />
        <Cam z={1.12 + k * 0.08} cy={900}>
          <g transform="translate(540,1000) scale(1.25)">
            <FaceFront who="farhan" expr="anxious" t={t} talk={talkF} light="#FFB070" hood={AIMAN} neat />
          </g>
        </Cam>
        <Motes t={t} n={24} />
      </Svg>
    </Frame>
  );
};

/* 9 — four doors of light: Bersuci, Wuduk, Mandi, Tayammum */
export const V9Doors: React.FC<SP> = ({t, d}) => {
  const k = t / d;
  const labels = ['BERSUCI', 'WUDUK', 'MANDI', 'TAYAMMUM'];
  return (
    <Frame t={t}>
      <Svg>
        <Cam z={1.02 + k * 0.06} cy={1100}>
          <rect width={W} height={H} fill="#140A12" />
          <circle cx={540} cy={900} r={800} fill="url(#glowW)" opacity={0.18} />
          <rect x={0} y={1350} width={W} height={570} fill="#1E1014" />
          {labels.map((lb, i) => {
            const on = clamp((t - 0.3 - i * 0.45) * 2.5);
            const x = 150 + i * 260;
            return (
              <g key={lb} transform={`translate(${x},1350)`} opacity={on}>
                <circle cx={0} cy={-300} r={220} fill="url(#glowW)" opacity={0.5} />
                <path d="M-100,0 L-100,-420 Q0,-540 100,-420 L100,0 Z" fill="#FFC870" />
                <path d="M-80,0 L-80,-410 Q0,-506 80,-410 L80,0 Z" fill="#FFF0C8" />
                <path d="M-100,0 L-100,-420 Q0,-540 100,-420 L100,0" fill="none" stroke="#8A5A1A" strokeWidth={8} />
                <rect x={-118} y={-560} width={236} height={60} rx={14} fill="#1A0A10" stroke="#FFC870" strokeWidth={3} />
                <text x={0} y={-519} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={lb.length > 7 ? 30 : 36} fill="#FFE2A8">{lb}</text>
                <path d="M-100,0 L-260,260 L260,260 L100,0 Z" fill="#FFE0A0" opacity={0.12} />
              </g>
            );
          })}
          <Char2D who="farhan" j={mix2(P2D.sad, P2D.stand, ease(clamp((t - 2) / 1.5)))} x={540} y={1720} s={0.9} t={t} expr="worried" hood={AIMAN} neat />
        </Cam>
        <Motes t={t} n={30} />
      </Svg>
    </Frame>
  );
};
