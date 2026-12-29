// Style 11 environments: flat bold-ink props sitting ON the blueprint grid (grid stays as the brand base),
// each with its own mood overlay (steam, noon heat, warm kampung, dark spotlight stage, lab).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK} from './Amir';

const S = {stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
export type EnvK = 'bath' | 'street' | 'kampung' | 'room' | 'stage' | 'lab' | 'laundry' | 'mirror' | 'office' | 'lrt' | 'counter' | 'porch' | 'car' | 'mamak';

const Steam: React.FC<{t: number; n?: number; o?: number}> = ({t, n = 9, o = 0.22}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const u = (t * 0.12 + i / n) % 1;
      return <circle key={i} cx={100 + ((i * 173) % 900) + Math.sin(t + i) * 30} cy={1700 - u * 1500} r={90 + (i % 3) * 40} fill="#FFFFFF" opacity={o * Math.sin(u * Math.PI)} filter="url(#envblur)" />;
    })}
  </g>
);

export const Env: React.FC<{k: EnvK; t: number; floor?: number}> = ({k, t, floor = 1640}) => {
  let g: React.ReactNode = null;
  let over: React.ReactNode = null;
  switch (k) {
    case 'bath':
      g = (
        <>
          {/* tiled wall */}
          <rect x={0} y={760} width={1080} height={floor - 760} fill="#CFE6F5" opacity={0.92} />
          {Array.from({length: 13}, (_, i) => <line key={'v' + i} x1={i * 90} y1={760} x2={i * 90} y2={floor} stroke="#9CC3DE" strokeWidth={4} />)}
          {Array.from({length: 11}, (_, i) => <line key={'h' + i} x1={0} y1={760 + i * 90} x2={1080} y2={760 + i * 90} stroke="#9CC3DE" strokeWidth={4} />)}
          <line x1={0} y1={760} x2={1080} y2={760} {...S} />
          {/* mirror with fog */}
          <rect x={620} y={420} width={360} height={460} rx={30} fill="#BFDDF2" {...S} strokeWidth={9} />
          <path d="M660 470 L 720 450 M660 520 L 760 480" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" opacity={0.8} />
          <rect x={630} y={430} width={340} height={440} rx={24} fill="#FFFFFF" opacity={0.35 + Math.sin(t) * 0.05} />
          {/* shower */}
          <path d="M120 300 L 120 420 Q 120 460 160 460 L 230 460" fill="none" stroke="#B8C3CF" strokeWidth={18} strokeLinecap="round" />
          <path d="M210 440 L 290 440 L 270 480 L 230 480 Z" fill="#B8C3CF" {...S} />
          {Array.from({length: 10}, (_, i) => {
            const u = (t * 1.6 + i / 10) % 1;
            return <line key={i} x1={238 + (i % 4) * 10} y1={490 + u * 260} x2={238 + (i % 4) * 10} y2={510 + u * 260} stroke="#E9F6FF" strokeWidth={5} strokeLinecap="round" opacity={0.7 * (1 - u)} />;
          })}
          {/* towel rail */}
          <line x1={60} y1={880} x2={360} y2={880} stroke="#B8C3CF" strokeWidth={14} strokeLinecap="round" />
          <path d="M120 880 L 300 880 L 290 1080 L 130 1080 Z" fill="#F7C873" {...S} />
          <path d="M132 1020 L 292 1020 M132 1040 L 292 1040" stroke="#E08A3C" strokeWidth={8} />
          <rect x={0} y={floor} width={1080} height={1920 - floor} fill="#A9C9E2" />
          <line x1={0} y1={floor} x2={1080} y2={floor} {...S} />
        </>
      );
      over = (
        <>
          <Steam t={t} />
          <rect width={1080} height={1920} fill="url(#coolG)" />
        </>
      );
      break;
    case 'mirror':
      g = (
        <>
          <rect x={0} y={0} width={1080} height={1920} fill="#CFE6F5" opacity={0.9} />
          {Array.from({length: 13}, (_, i) => <line key={'v' + i} x1={i * 90} y1={0} x2={i * 90} y2={1920} stroke="#9CC3DE" strokeWidth={4} />)}
          <rect x={90} y={330} width={900} height={1120} rx={50} fill="#9DC4E6" {...S} strokeWidth={12} />
          <rect x={110} y={350} width={860} height={1080} rx={40} fill="#BFDDF2" />
          <path d="M180 420 L 320 380 M180 500 L 420 420" stroke="#FFFFFF" strokeWidth={18} strokeLinecap="round" opacity={0.7} />
          <rect x={0} y={1460} width={1080} height={460} fill="#E9EEF3" {...S} />
          <ellipse cx={540} cy={1560} rx={300} ry={60} fill="#FFFFFF" {...S} />
        </>
      );
      over = <rect width={1080} height={1920} fill="url(#coolG)" />;
      break;
    case 'street': {
      const sh = (t * 40) % 1080;
      g = (
        <>
          {/* sun */}
          <g transform={`translate(840 420)`}>
            {Array.from({length: 14}, (_, i) => <path key={i} d="M0 -150 L -16 -230 L 16 -230 Z" fill="#FFC23F" {...S} strokeWidth={5} transform={`rotate(${i * (360 / 14) + t * 15})`} />)}
            <circle r={120} fill="#FFD23F" {...S} strokeWidth={9} />
            <circle r={90} fill="#FFE47A" />
          </g>
          {/* shophouses */}
          {[0, 1, 2, 3].map((i) => {
            const x = ((i * 380 - sh) % 1520 + 1520) % 1520 - 300;
            const c = ['#F4B183', '#9FD3C7', '#F7D774', '#C9B6E4'][i];
            return (
              <g key={i} transform={`translate(${x} 0)`}>
                <rect x={0} y={860} width={330} height={floor - 860} fill={c} {...S} />
                <rect x={0} y={860} width={330} height={60} fill="#FFFFFF" {...S} />
                <text x={165} y={903} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={34} fill={INK}>{['KEDAI', 'DOBI', 'MAMAK', 'KLINIK'][i]}</text>
                {[40, 190].map((wx) => <rect key={wx} x={wx} y={960} width={100} height={130} fill="#DCEFFB" {...S} />)}
                <path d={`M0 1150 L 330 1150 L 310 1220 L 20 1220 Z`} fill={['#E2563B', '#2F8C7A', '#E0A31E', '#7C5BB5'][i]} {...S} />
                <rect x={60} y={1260} width={210} height={floor - 1260} fill="#5D6B7A" {...S} />
              </g>
            );
          })}
          {/* road */}
          <rect x={0} y={floor} width={1080} height={1920 - floor} fill="#6C7480" />
          <line x1={0} y1={floor} x2={1080} y2={floor} {...S} />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={((i * 300 - sh * 1.4) % 1200 + 1200) % 1200 - 100} y={floor + 120} width={160} height={18} fill="#F2F2F2" />)}
        </>
      );
      over = (
        <>
          <rect width={1080} height={1920} fill="url(#hotG)" opacity={0.55} style={{mixBlendMode: 'multiply'}} />
          {Array.from({length: 6}, (_, i) => {
            const u = (t * 0.5 + i / 6) % 1;
            return <path key={i} d={`M${80 + i * 170} ${1500 - u * 500} q 20 -30 0 -60 q -20 -30 0 -60 q 20 -30 0 -60`} stroke="#FFFFFF" strokeWidth={6} fill="none" opacity={0.25 * Math.sin(u * Math.PI)} strokeLinecap="round" />;
          })}
        </>
      );
      break;
    }
    case 'kampung':
      g = (
        <>
          <rect x={0} y={640} width={1080} height={floor - 640} fill="#C98B55" />
          {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={640 + i * 85} x2={1080} y2={640 + i * 85} stroke="#A86C3C" strokeWidth={5} />)}
          <line x1={0} y1={640} x2={1080} y2={640} {...S} />
          {/* window with langsir */}
          <rect x={560} y={720} width={400} height={440} fill="#9FD3F0" {...S} strokeWidth={9} />
          <path d="M600 1120 Q 640 1000 620 900 L 700 860 Q 720 980 680 1120 Z" fill="#4E9A5B" {...S} strokeWidth={5} />
          <path d={`M560 720 Q ${640 + Math.sin(t * 2) * 14} 940 ${600 + Math.sin(t * 2) * 10} 1160 L 560 1160 Z`} fill="#E86C6C" {...S} />
          <path d={`M960 720 Q ${880 + Math.sin(t * 2 + 1) * 14} 940 ${920 + Math.sin(t * 2 + 1) * 10} 1160 L 960 1160 Z`} fill="#E86C6C" {...S} />
          <line x1={760} y1={720} x2={760} y2={1160} {...S} />
          {/* door + calendar */}
          <rect x={80} y={760} width={260} height={floor - 760} fill="#8A5A34" {...S} />
          <circle cx={300} cy={1220} r={14} fill="#F7D774" {...S} strokeWidth={4} />
          <rect x={410} y={800} width={110} height={140} fill="#FFFFFF" {...S} strokeWidth={5} />
          <rect x={410} y={800} width={110} height={36} fill="#E2563B" {...S} strokeWidth={5} />
          <rect x={0} y={floor} width={1080} height={1920 - floor} fill="#8A5A34" />
          <line x1={0} y1={floor} x2={1080} y2={floor} {...S} />
        </>
      );
      over = <rect width={1080} height={1920} fill="url(#warmG)" opacity={0.5} style={{mixBlendMode: 'multiply'}} />;
      break;
    case 'room':
      g = (
        <>
          {/* wardrobe + window + fan */}
          <rect x={60} y={620} width={330} height={floor - 620} fill="#E3B987" {...S} />
          <line x1={225} y1={620} x2={225} y2={floor} {...S} />
          <circle cx={205} cy={1100} r={10} fill={INK} />
          <circle cx={245} cy={1100} r={10} fill={INK} />
          <rect x={640} y={600} width={340} height={380} fill="#BFE0F6" {...S} strokeWidth={9} />
          <line x1={810} y1={600} x2={810} y2={980} {...S} />
          <g transform="translate(540 120)">
            <line x1={0} y1={0} x2={0} y2={90} {...S} />
            <circle cx={0} cy={100} r={22} fill="#FFFFFF" {...S} />
            <g transform={`translate(0 100) rotate(${t * 260})`}>
              {[0, 120, 240].map((a) => <ellipse key={a} cx={0} cy={0} rx={130} ry={20} fill="#FFFFFF" {...S} strokeWidth={5} transform={`rotate(${a}) translate(95 0)`} />)}
            </g>
          </g>
          <rect x={0} y={floor} width={1080} height={1920 - floor} fill="#7FA6CF" />
          <line x1={0} y1={floor} x2={1080} y2={floor} {...S} />
        </>
      );
      break;
    case 'stage':
      g = (
        <>
          <rect width={1080} height={1920} fill="#061430" opacity={0.72} />
          <path d={`M440 0 L 640 0 L ${980} ${floor + 40} L ${100} ${floor + 40} Z`} fill="url(#spotG)" />
          {Array.from({length: 24}, (_, i) => {
            const u = (t * 0.08 + i / 24) % 1;
            return <circle key={i} cx={300 + ((i * 97) % 480) + Math.sin(t + i) * 20} cy={1500 - u * 1300} r={3 + (i % 3)} fill="#FFFFFF" opacity={0.6 * Math.sin(u * Math.PI)} />;
          })}
          <ellipse cx={540} cy={floor + 40} rx={420} ry={90} fill="#2E6FBF" opacity={0.6} />
          {/* pedestal */}
          <path d={`M330 ${floor - 120} L 750 ${floor - 120} L 750 ${floor + 20} L 330 ${floor + 20} Z`} fill="#FFFFFF" {...S} strokeWidth={9} />
          <ellipse cx={540} cy={floor - 120} rx={210} ry={42} fill="#EAF2FB" {...S} strokeWidth={9} />
          <ellipse cx={540} cy={floor + 20} rx={210} ry={42} fill="#FFFFFF" {...S} strokeWidth={9} />
          <rect x={333} y={floor - 120} width={414} height={140} fill="#FFFFFF" />
          <path d={`M680 ${floor - 110} L 690 ${floor + 50}`} stroke="#D5DCE6" strokeWidth={30} />
          <ellipse cx={540} cy={floor - 120} rx={210} ry={42} fill="#EAF2FB" {...S} strokeWidth={9} />
        </>
      );
      break;
    case 'lab':
      g = (
        <>
          <rect width={1080} height={1920} fill="#08183A" opacity={0.45} />
          <g opacity={0.5} stroke="#FFFFFF" strokeWidth={4} fill="none">
            <path d="M120 1780 L 360 1780 M240 1780 L 240 1600 L 300 1500 L 270 1300 M240 1600 L 200 1600" />
            <rect x={240} y={1260} width={60} height={60} rx={8} />
          </g>
        </>
      );
      break;
    case 'office':
      g = (
        <>
          <rect x={0} y={420} width={1080} height={600} fill="#BFE0F6" {...S} />
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={60 + i * 170} y={720 - (i % 3) * 120} width={120} height={300 + (i % 3) * 120} fill="#8FB4D6" {...S} strokeWidth={5} />)}
          {[270, 540, 810].map((x) => <line key={x} x1={x} y1={420} x2={x} y2={1020} {...S} />)}
          <rect x={0} y={1020} width={1080} height={floor - 1020} fill="#E8E2D6" />
          <line x1={0} y1={1020} x2={1080} y2={1020} {...S} />
          {/* cubicle desk + monitor */}
          <rect x={560} y={1180} width={480} height={40} fill="#C98B55" {...S} />
          <rect x={600} y={1220} width={30} height={floor - 1220} fill="#8A5A34" {...S} strokeWidth={5} />
          <rect x={960} y={1220} width={30} height={floor - 1220} fill="#8A5A34" {...S} strokeWidth={5} />
          <rect x={720} y={980} width={250} height={170} rx={10} fill="#2B3445" {...S} />
          <rect x={734} y={994} width={222} height={142} fill="#6FB7E8" />
          <rect x={830} y={1150} width={30} height={34} fill="#2B3445" {...S} strokeWidth={5} />
          <rect x={620} y={1120} width={70} height={60} rx={8} fill="#FFFFFF" {...S} strokeWidth={5} />
          <path d="M690 1140 q 24 4 0 26" stroke={INK} strokeWidth={6} fill="none" />
          {/* wall clock 2:00 */}
          <g transform="translate(160 330)">
            <circle r={80} fill="#FFFFFF" {...S} />
            <line x1={0} y1={0} x2={34} y2={-20} {...S} strokeWidth={9} />
            <line x1={0} y1={0} x2={0} y2={-60} {...S} strokeWidth={6} />
            <circle r={8} fill={INK} />
          </g>
          <rect x={0} y={floor} width={1080} height={1920 - floor} fill="#9AA6B4" />
          <line x1={0} y1={floor} x2={1080} y2={floor} {...S} />
        </>
      );
      over = <rect width={1080} height={1920} fill="url(#hotG)" opacity={0.35} style={{mixBlendMode: 'multiply'}} />;
      break;
    case 'lrt': {
      const sh = (t * 900) % 1400;
      g = (
        <>
          <rect x={0} y={300} width={1080} height={floor - 300} fill="#DDE6EE" />
          {/* windows with passing city */}
          {[40, 560].map((wx) => (
            <g key={wx}>
              <rect x={wx} y={480} width={480} height={420} rx={40} fill="#9FD3F0" {...S} strokeWidth={9} />
              <clipPath id={`lw${wx}`}>
                <rect x={wx} y={480} width={480} height={420} rx={40} />
              </clipPath>
              <g clipPath={`url(#lw${wx})`}>
                {[0, 1, 2, 3, 4].map((i) => {
                  const x = ((i * 300 - sh) % 1500 + 1500) % 1500 - 200;
                  return <rect key={i} x={x} y={600 + (i % 2) * 80} width={180} height={400} fill="#6E98C2" stroke={INK} strokeWidth={4} />;
                })}
                {[0, 1, 2].map((i) => <line key={i} x1={wx} y1={560 + i * 120} x2={wx + 480} y2={560 + i * 120} stroke="#FFFFFF" strokeWidth={4} opacity={0.5} strokeDasharray="60 40" strokeDashoffset={-sh} />)}
              </g>
            </g>
          ))}
          {/* handrail + hanging grips */}
          <line x1={0} y1={380} x2={1080} y2={380} stroke="#B8C3CF" strokeWidth={20} strokeLinecap="round" />
          {[180, 420, 660, 900].map((x, i) => (
            <g key={x} transform={`rotate(${Math.sin(t * 3 + i) * 6} ${x} 380)`}>
              <line x1={x} y1={380} x2={x} y2={450} stroke="#B8C3CF" strokeWidth={8} />
              <path d={`M${x - 28} 450 L ${x + 28} 450 L ${x} 500 Z`} fill="#F7D774" {...S} strokeWidth={6} />
            </g>
          ))}
          <rect x={0} y={1080} width={1080} height={floor - 1080} fill="#6FA3D8" {...S} />
          {[0, 1, 2, 3].map((i) => <line key={i} x1={i * 270 + 135} y1={1080} x2={i * 270 + 135} y2={floor} {...S} strokeWidth={5} />)}
          <rect x={0} y={floor} width={1080} height={1920 - floor} fill="#7A8796" />
          <line x1={0} y1={floor} x2={1080} y2={floor} {...S} />
        </>
      );
      break;
    }
    case 'counter':
      g = (
        <>
          <rect x={0} y={0} width={1080} height={1920} fill="#CFE6F5" opacity={0.92} />
          {Array.from({length: 13}, (_, i) => <line key={'v' + i} x1={i * 90} y1={0} x2={i * 90} y2={floor} stroke="#9CC3DE" strokeWidth={4} />)}
          {Array.from({length: 18}, (_, i) => <line key={'h' + i} x1={0} y1={i * 90} x2={1080} y2={i * 90} stroke="#9CC3DE" strokeWidth={4} />)}
          <rect x={120} y={260} width={840} height={760} rx={40} fill="#BFDDF2" {...S} strokeWidth={10} />
          <path d="M200 340 L 360 300 M200 420 L 460 350" stroke="#FFFFFF" strokeWidth={18} strokeLinecap="round" opacity={0.7} />
          {/* potted plant + soap */}
          <rect x={110} y={floor - 170} width={110} height={130} rx={12} fill="#F4F0E6" {...S} />
          {[-40, -10, 20, 50].map((a, i) => <path key={i} d={`M165 ${floor - 170} q ${a} -120 ${a * 2} -200`} stroke="#3B8C3A" strokeWidth={14} fill="none" strokeLinecap="round" />)}
          <rect x={860} y={floor - 110} width={110} height={80} rx={30} fill="#F7C1DE" {...S} />
          {/* wooden counter top */}
          <path d={`M0 ${floor - 40} L 1080 ${floor - 40} L 1080 1920 L 0 1920 Z`} fill="#B5784A" {...S} />
          <path d={`M0 ${floor - 40} L 1080 ${floor - 40} L 1080 ${floor + 10} L 0 ${floor + 10} Z`} fill="#D9A06B" {...S} />
          {Array.from({length: 6}, (_, i) => <path key={i} d={`M${i * 200} ${floor + 60} q 100 20 200 0`} stroke="#8A5A34" strokeWidth={5} fill="none" />)}
        </>
      );
      over = (
        <>
          <Steam t={t} n={5} o={0.12} />
          <rect width={1080} height={1920} fill="url(#coolG)" />
        </>
      );
      break;
    case 'car': {
      const sh = (t * 700) % 1600;
      g = (
        <>
          {/* windscreen with passing road */}
          <rect x={0} y={0} width={1080} height={1920} fill="#5E6B7A" />
          <path d="M60 260 Q 540 180 1020 260 L 980 900 L 100 900 Z" fill="#9FD3F0" {...S} strokeWidth={10} />
          <clipPath id="carW">
            <path d="M60 260 Q 540 180 1020 260 L 980 900 L 100 900 Z" />
          </clipPath>
          <g clipPath="url(#carW)">
            <path d="M100 900 L 480 620 L 600 620 L 980 900 Z" fill="#6D7783" />
            {[0, 1, 2, 3].map((i) => {
              const u = ((i * 400 + sh) % 1600) / 1600;
              return <rect key={i} x={536 - 6 - u * 20} y={630 + u * 260} width={12 + u * 40} height={20 + u * 60} fill="#FFFFFF" opacity={0.9} />;
            })}
            {[0, 1, 2, 3, 4].map((i) => {
              const u = ((i * 320 + sh) % 1600) / 1600;
              return <g key={i}><rect x={420 - u * 520} y={420 - u * 120} width={40 + u * 120} height={200 + u * 200} fill="#4E7FB0" stroke={INK} strokeWidth={4} /><rect x={620 + u * 420} y={420 - u * 120} width={40 + u * 120} height={200 + u * 200} fill="#6E98C2" stroke={INK} strokeWidth={4} /></g>;
            })}
          </g>
          <rect x={470} y={260} width={140} height={50} rx={12} fill="#2B3440" {...S} strokeWidth={5} />
          {/* dashboard */}
          <path d="M0 880 Q 540 820 1080 880 L 1080 1920 L 0 1920 Z" fill="#3A4452" {...S} />
          <rect x={0} y={1120} width={1080} height={800} fill="#2B3440" />
          {/* seats */}
          <path d="M-40 1000 Q 120 960 280 1000 L 300 1920 L -40 1920 Z" fill="#7E5A3C" {...S} />
          <path d="M800 1000 Q 960 960 1120 1000 L 1120 1920 L 780 1920 Z" fill="#7E5A3C" {...S} />
          <g transform={`rotate(${Math.sin(t * 2.4) * 10} 540 300)`}>
            <line x1={540} y1={310} x2={540} y2={420} stroke={INK} strokeWidth={5} />
            <path d="M540 420 l 26 26 l -26 60 l -26 -60 Z" fill="#3DBE2A" {...S} strokeWidth={5} />
          </g>
          <rect x={0} y={floor} width={1080} height={1920 - floor} fill="#1F2630" />
        </>
      );
      break;
    }
    case 'mamak':
      g = (
        <>
          <rect x={0} y={0} width={1080} height={1920} fill="#F6E2B5" />
          <rect x={0} y={0} width={1080} height={180} fill="#E9CB8F" {...S} />
          {/* ceiling fan */}
          <line x1={540} y1={180} x2={540} y2={290} stroke={INK} strokeWidth={10} />
          <g transform={`translate(540 300) scale(1 0.28) rotate(${t * 600})`}>
            {[0, 1, 2].map((i) => <path key={i} d="M0 0 L 30 -230 Q 0 -260 -30 -230 Z" fill="#E8E2D2" {...S} transform={`rotate(${i * 120})`} />)}
          </g>
          <circle cx={540} cy={300} r={24} fill="#B8C3CF" {...S} />
          {/* menu board */}
          <rect x={90} y={420} width={420} height={300} rx={16} fill="#2F6B3A" {...S} strokeWidth={9} />
          {['ROTI CANAI', 'TEH TARIK', 'NASI LEMAK'].map((m, i) => <text key={m} x={120} y={500 + i * 80} fontFamily="Montserrat" fontWeight={900} fontSize={42} fill="#FFF6D8">{m}</text>)}
          {/* green tiled lower wall */}
          <rect x={0} y={960} width={1080} height={floor - 960} fill="#9ED6B0" {...S} />
          {Array.from({length: 13}, (_, i) => <line key={i} x1={i * 90} y1={960} x2={i * 90} y2={floor} stroke="#6FB98A" strokeWidth={4} />)}
          {/* table */}
          <rect x={0} y={floor - 160} width={1080} height={40} fill="#E9EEF2" {...S} />
          <rect x={60} y={floor - 120} width={30} height={120} fill="#B8C3CF" {...S} />
          <rect x={990} y={floor - 120} width={30} height={120} fill="#B8C3CF" {...S} />
          {/* teh tarik glass */}
          <path d={`M860 ${floor - 330} L 960 ${floor - 330} L 950 ${floor - 160} L 870 ${floor - 160} Z`} fill="#D9A36B" {...S} />
          <rect x={864} y={floor - 330} width={92} height={40} fill="#F6EBD8" opacity={0.9} />
          <rect x={0} y={floor} width={1080} height={1920 - floor} fill="#C9B79A" />
          <line x1={0} y1={floor} x2={1080} y2={floor} {...S} />
        </>
      );
      over = <rect width={1080} height={1920} fill="url(#warmG)" opacity={0.25} />;
      break;
    case 'porch':
      g = (
        <>
          <rect x={0} y={0} width={1080} height={1920} fill="#9ED2F2" opacity={0.75} />
          <g transform="translate(860 380)">
            {Array.from({length: 12}, (_, i) => <path key={i} d="M0 -110 L -12 -170 L 12 -170 Z" fill="#FFD23F" {...S} strokeWidth={4} transform={`rotate(${i * 30 + t * 10})`} />)}
            <circle r={90} fill="#FFE47A" {...S} strokeWidth={8} />
          </g>
          {/* terrace house */}
          <path d="M0 620 L 540 420 L 1080 620 L 1080 640 L 0 640 Z" fill="#C2573A" {...S} />
          <rect x={0} y={640} width={1080} height={floor - 640} fill="#F4E3C3" {...S} />
          <rect x={90} y={780} width={300} height={floor - 780} fill="#7A4E2A" {...S} />
          <circle cx={350} cy={1240} r={14} fill="#F7D774" {...S} strokeWidth={4} />
          <rect x={640} y={760} width={340} height={300} fill="#BFE0F6" {...S} strokeWidth={9} />
          <line x1={810} y1={760} x2={810} y2={1060} {...S} />
          {[700, 900].map((x) => (
            <g key={x}>
              <path d={`M${x - 50} ${floor - 10} L ${x + 50} ${floor - 10} L ${x + 36} ${floor - 120} L ${x - 36} ${floor - 120} Z`} fill="#D9925E" {...S} />
              {[-30, 0, 30].map((a) => <ellipse key={a} cx={x + a} cy={floor - 170 + Math.abs(a)} rx={26} ry={60} fill="#3B8C3A" {...S} strokeWidth={5} transform={`rotate(${a + Math.sin(t * 2 + x) * 4} ${x} ${floor - 120})`} />)}
            </g>
          ))}
          <rect x={0} y={floor} width={1080} height={1920 - floor} fill="#B9B2A4" />
          <line x1={0} y1={floor} x2={1080} y2={floor} {...S} />
        </>
      );
      over = <rect width={1080} height={1920} fill="url(#warmG)" opacity={0.3} style={{mixBlendMode: 'multiply'}} />;
      break;
    case 'laundry':
      g = (
        <>
          {[60, 400, 740].map((x, i) => (
            <g key={x}>
              <rect x={x} y={floor - 420} width={290} height={420} rx={20} fill="#FFFFFF" {...S} />
              <circle cx={x + 145} cy={floor - 190} r={100} fill="#9FD3F0" {...S} />
              <circle cx={x + 145} cy={floor - 190} r={70} fill="#7BB8E0" />
              <g transform={`translate(${x + 145} ${floor - 190}) rotate(${t * 200 * (i % 2 ? -1 : 1)})`}>
                <path d="M-40 -10 q 20 -30 50 -10 q 20 30 -10 40 q -40 0 -40 -30" fill={['#F28C38', '#7A4FBF', '#FFFFFF'][i]} {...S} strokeWidth={4} />
              </g>
              <rect x={x + 20} y={floor - 400} width={250} height={60} rx={10} fill="#E8EEF5" {...S} strokeWidth={5} />
            </g>
          ))}
          <rect x={0} y={floor} width={1080} height={1920 - floor} fill="#8FB0D3" />
          <line x1={0} y1={floor} x2={1080} y2={floor} {...S} />
        </>
      );
      break;
  }
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <filter id="envblur">
            <feGaussianBlur stdDeviation={30} />
          </filter>
          <linearGradient id="hotG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFB45C" />
            <stop offset="0.6" stopColor="#FFE2B0" />
            <stop offset="1" stopColor="#FFFFFF" />
          </linearGradient>
          <linearGradient id="warmG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFD9A0" />
            <stop offset="1" stopColor="#F2C890" />
          </linearGradient>
          <linearGradient id="coolG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.18} />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="spotG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFF6D8" stopOpacity={0.55} />
            <stop offset="1" stopColor="#FFF6D8" stopOpacity={0.08} />
          </linearGradient>
        </defs>
        {g}
        {over}
      </svg>
    </AbsoluteFill>
  );
};
