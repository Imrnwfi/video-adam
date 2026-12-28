// Extra Style 8 sets for Hawa8 — each habit gets its own location + camera angle:
// car interior (balik kampung), bathroom mirror over-the-shoulder, night bed top-down, bathroom sink,
// dining table overhead, park walk, phone-camera POV. 1080×1920, every set shows its light source.
import React from 'react';
import {INKH} from './Hawa';

const S = {stroke: INKH, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, ...style}}>
    {children}
  </svg>
);
const Palm: React.FC<{x: number; y: number; s: number; c?: string}> = ({x, y, s, c = '#3E6B3A'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0 Q 14 -160 -6 -320" stroke="#7A5532" strokeWidth={16} fill="none" />
    {[-150, -110, -60, -20, 20, 70].map((a, i) => (
      <path key={i} d={`M-6 -320 q ${Math.cos((a * Math.PI) / 180) * 90} ${Math.sin((a * Math.PI) / 180) * 60 - 20} ${Math.cos((a * Math.PI) / 180) * 170} ${Math.sin((a * Math.PI) / 180) * 120 + 40}`} stroke={c} strokeWidth={22} fill="none" strokeLinecap="round" />
    ))}
  </g>
);

/* ---------- car: passenger seat, rear side window on the LEFT with kampung road scrolling ---------- */
export const CarOutside: React.FC<{t: number}> = ({t}) => {
  const off = (t * 900) % 1400;
  return (
    <Svg>
      <defs>
        <linearGradient id="cSky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#FFC877" />
          <stop offset="1" stopColor="#FF9C5E" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#cSky)" />
      <circle cx={300} cy={620} r={90} fill="#FFF1C2" />
      <circle cx={300} cy={620} r={150} fill="#FFE7A8" opacity={0.35} />
      <path d="M0 860 L1080 860 L1080 1100 L0 1100 Z" fill="#7FA05A" />
      {[0, 1, 2, 3].map((k) => (
        <g key={k} transform={`translate(${((k * 420 - off * 0.35) % 1680) + 1680 * (((k * 420 - off * 0.35) % 1680) < -300 ? 1 : 0) - 200} 0)`}>
          <Palm x={0} y={880} s={0.8} c="#4E7A3E" />
        </g>
      ))}
      {[0, 1, 2].map((k) => {
        const x = ((k * 560 - off) % 1680) + (((k * 560 - off) % 1680) < -400 ? 1680 : 0) - 300;
        return (
          <g key={`h${k}`} transform={`translate(${x} 860)`}>
            <path d="M0 0 L0 -120 L90 -200 L180 -120 L180 0 Z" fill="#B77B4A" {...S} strokeWidth={4} />
            <path d="M-20 -110 L90 -210 L200 -110" fill="none" stroke="#7A3B26" strokeWidth={18} />
            <rect x={60} y={-90} width={50} height={60} fill="#5A3520" />
          </g>
        );
      })}
      <rect y={1000} width={1080} height={200} fill="#8E8A80" />
    </Svg>
  );
};
export const CarCabin: React.FC = () => (
  <Svg>
    <defs>
      <linearGradient id="cab" x1="0" x2="1">
        <stop offset="0" stopColor="#8C7A6A" />
        <stop offset="1" stopColor="#4A3E36" />
      </linearGradient>
    </defs>
    {/* cabin with window hole */}
    <path fillRule="evenodd" d="M0 0 L1080 0 L1080 1920 L0 1920 Z M40 470 Q 60 400 160 390 L 640 380 Q 700 382 700 450 L 690 1000 Q 680 1040 630 1040 L 80 1040 Q 40 1040 40 1000 Z" fill="url(#cab)" />
    <path d="M40 470 Q 60 400 160 390 L 640 380 Q 700 382 700 450 L 690 1000 Q 680 1040 630 1040 L 80 1040 Q 40 1040 40 1000 Z" fill="none" stroke="#2A221C" strokeWidth={18} />
    <path d="M60 420 L 300 400 L 120 1000 L 60 1000 Z" fill="#FFFFFF" opacity={0.08} />
    <path d="M0 0 L1080 0 L1080 200 Q 540 260 0 200 Z" fill="#6E6258" />
    <rect x={820} y={300} width={260} height={1300} fill="#3A302A" />
    {/* seat back + headrest */}
    <path d="M250 820 Q 250 700 540 690 Q 830 700 830 820 L 860 1920 L 220 1920 Z" fill="#5A4A40" stroke="#2A221C" strokeWidth={8} />
    <path d="M640 700 Q 830 710 830 820 L 860 1920 L 700 1920 Z" fill="#45382F" />
    <rect x={400} y={420} width={280} height={260} rx={90} fill="#5A4A40" stroke="#2A221C" strokeWidth={8} />
    <rect x={560} y={430} width={110} height={240} rx={60} fill="#45382F" />
  </Svg>
);
export const CarDash: React.FC = () => (
  <Svg>
    <path d="M0 1640 Q 540 1560 1080 1660 L1080 1920 L0 1920 Z" fill="#2E2621" />
    <path d="M0 1640 Q 540 1560 1080 1660" fill="none" stroke="#5E5048" strokeWidth={10} />
    <rect x={120} y={1700} width={220} height={60} rx={18} fill="#1A1512" />
  </Svg>
);

/* ---------- bathroom: tiles, mirror with vanity bulbs (visible light) ---------- */
export const BathWall: React.FC<{mirror?: boolean; win?: boolean}> = ({mirror = true, win}) => (
  <Svg>
    <defs>
      <linearGradient id="bw" x1="0" x2="1">
        <stop offset="0" stopColor="#E4EFE6" />
        <stop offset="1" stopColor="#B9CCC0" />
      </linearGradient>
      <radialGradient id="bulb">
        <stop offset="0" stopColor="#FFF8DE" />
        <stop offset="1" stopColor="#FFE2A0" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#bw)" />
    {Array.from({length: 26}, (_, r) =>
      Array.from({length: 10}, (_, c) => <rect key={`${r}-${c}`} x={c * 120 - (r % 2) * 60} y={r * 74} width={118} height={72} rx={6} fill="none" stroke="#A9BDB1" strokeWidth={3} />),
    )}
    {win && (
      <g>
        <rect x={40} y={180} width={300} height={420} rx={10} fill="#FFF1CC" stroke="#9C8A70" strokeWidth={14} />
        <path d="M40 390 L340 390 M190 180 L190 600" stroke="#9C8A70" strokeWidth={10} />
        <rect x={40} y={180} width={300} height={420} fill="#FFFFFF" opacity={0.3} />
      </g>
    )}
    {mirror && (
      <g>
        <rect x={150} y={330} width={780} height={960} rx={40} fill="#D8E6E4" stroke="#C9A55A" strokeWidth={22} />
        {[260, 420, 580, 740, 860].map((x) => (
          <g key={x}>
            <circle cx={x} cy={300} r={70} fill="url(#bulb)" />
            <circle cx={x} cy={300} r={24} fill="#FFF8E2" stroke="#C9A55A" strokeWidth={5} />
          </g>
        ))}
      </g>
    )}
    <rect y={1480} width={1080} height={440} fill="#EDE6DA" />
    <rect y={1470} width={1080} height={26} fill="#D2C6B4" />
  </Svg>
);
export const MirrorGlass: React.FC = () => (
  <Svg>
    <path d="M190 360 L 420 360 L 190 760 Z" fill="#FFFFFF" opacity={0.18} />
    <path d="M760 1260 L 900 1000 L 900 1260 Z" fill="#FFFFFF" opacity={0.12} />
  </Svg>
);
// back of Hawa's head (over-the-shoulder foreground)
export const HeadBack: React.FC<{x: number; y: number; s?: number; tud?: string}> = ({x, y, s = 1, tud = '#EFE3CC'}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, filter: 'blur(5px)'}}>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-260 700 C -300 300, -220 -40, 0 -60 C 220 -40, 300 300, 260 700 Z" fill={tud} stroke={INKH} strokeWidth={6} />
      <path d="M60 -50 C 220 0, 290 300, 260 700 L 120 700 C 180 400, 160 100, 60 -50 Z" fill="#CDBE9E" />
      <path d="M-120 100 C -140 300, -120 500, -90 700 M-20 60 C -10 300, 0 500, 20 700" stroke="#C4B08A" strokeWidth={5} fill="none" />
    </g>
  </svg>
);
export const SinkFront: React.FC<{t: number; water?: boolean}> = ({t, water = true}) => (
  <Svg>
    <path d="M60 1440 L 1020 1440 L 960 1600 Q 540 1660 120 1600 Z" fill="#F7F5F0" stroke={INKH} strokeWidth={6} />
    <ellipse cx={540} cy={1450} rx={380} ry={50} fill="#DCE3E3" stroke={INKH} strokeWidth={5} />
    <path d="M540 1300 L 540 1380 Q 540 1400 580 1400 L 640 1400" stroke="#BFC6C8" strokeWidth={30} fill="none" strokeLinecap="round" />
    <path d="M540 1300 L 540 1380 Q 540 1400 580 1400 L 640 1400" stroke={INKH} strokeWidth={4} fill="none" />
    {water && (
      <g>
        <path d={`M640 1410 Q ${644 + Math.sin(t * 30) * 3} 1430 640 1450`} stroke="#BFE6FF" strokeWidth={14} strokeLinecap="round" opacity={0.85} />
        <ellipse cx={640} cy={1452} rx={40} ry={8} fill="#E6F6FF" opacity={0.8} />
      </g>
    )}
    <rect x={150} y={1380} width={70} height={90} rx={16} fill="#B8E0C8" stroke={INKH} strokeWidth={4} />
    <rect x={170} y={1350} width={30} height={34} rx={6} fill="#FFFFFF" stroke={INKH} strokeWidth={4} />
  </Svg>
);

/* ---------- night bed, top-down (bedside lamp top-left) ---------- */
export const BedTop: React.FC<{swap: number}> = ({swap}) => {
  const oldX = 540 + swap * 900;
  const newY = 760 + (1 - Math.min(1, swap * 1.6)) * -700;
  return (
    <Svg>
      <defs>
        <radialGradient id="lamp" cx="0.12" cy="0.12" r="0.9">
          <stop offset="0" stopColor="#FFD58A" stopOpacity={0.95} />
          <stop offset="0.5" stopColor="#B07A4A" stopOpacity={0.4} />
          <stop offset="1" stopColor="#1C1A2E" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="#2A2638" />
      <rect x={120} y={300} width={840} height={1700} rx={40} fill="#E9E1D2" stroke={INKH} strokeWidth={6} />
      <path d="M120 1180 L 960 1180 L 960 2000 L 120 2000 Z" fill="#6E86B8" stroke={INKH} strokeWidth={6} />
      <path d="M120 1180 L 960 1180 L 960 1250 L 120 1250 Z" fill="#8CA2CF" />
      {[0, 1, 2, 3].map((k) => (
        <path key={k} d={`M${200 + k * 200} 1300 q 30 200 -10 600`} stroke="#5A6F9C" strokeWidth={5} fill="none" />
      ))}
      {/* fresh pillowcase sliding in from top */}
      <g transform={`translate(540 ${newY})`}>
        <rect x={-330} y={-190} width={660} height={380} rx={110} fill="#FFFFFF" stroke={INKH} strokeWidth={6} />
        <path d="M-300 -150 q 300 -30 600 0" stroke="#E6E9F2" strokeWidth={10} fill="none" />
        {[[-180, -40], [120, 60], [0, -100], [200, -60], [-80, 90]].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y - 14} l 4 10 l 10 4 l -10 4 l -4 10 l -4 -10 l -10 -4 l 10 -4 Z`} fill="#F5D37A" opacity={0.9} />
        ))}
      </g>
      {/* old dingy pillowcase pulled off to the right */}
      <g transform={`translate(${oldX} 760) rotate(${swap * 20})`}>
        <rect x={-330} y={-190} width={660} height={380} rx={110} fill="#D9CDB0" stroke={INKH} strokeWidth={6} />
        {[[-150, -40, 60], [90, 50, 80], [180, -90, 40], [-60, 110, 50]].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.6} fill="#B9A276" opacity={0.6} />
        ))}
      </g>
      <rect width={1080} height={1920} fill="url(#lamp)" style={{mixBlendMode: 'screen'}} />
      <circle cx={110} cy={120} r={90} fill="#FFE6A8" stroke={INKH} strokeWidth={6} />
      <circle cx={110} cy={120} r={44} fill="#FFF8DE" />
    </Svg>
  );
};
// forearms reaching in from the bottom (top-down)
export const ArmsTop: React.FC<{lx: number; ly: number; rx: number; ry: number; sleeve?: string; skin?: string}> = ({lx, ly, rx, ry, sleeve = '#2F5D46', skin = '#F4CDB0'}) => (
  <Svg>
    {[
      [lx, ly, 300],
      [rx, ry, 780],
    ].map(([x, y, bx], i) => x < -500 ? null : (
      <g key={i}>
        <path d={`M${bx} 2000 L ${x} ${y + 90}`} stroke={INKH} strokeWidth={92} strokeLinecap="round" />
        <path d={`M${bx} 2000 L ${x} ${y + 90}`} stroke={sleeve} strokeWidth={82} strokeLinecap="round" />
        <ellipse cx={x} cy={y + 20} rx={52} ry={70} fill={skin} stroke={INKH} strokeWidth={5} />
        <path d={`M${x - 40} ${y - 30} l 0 -40 M${x - 14} ${y - 44} l 0 -44 M${x + 14} ${y - 44} l 0 -40 M${x + 38} ${y - 30} l 0 -34`} stroke={skin} strokeWidth={22} strokeLinecap="round" />
        <path d={`M${x - 40} ${y - 30} l 0 -40 M${x - 14} ${y - 44} l 0 -44 M${x + 14} ${y - 44} l 0 -40 M${x + 38} ${y - 30} l 0 -34`} stroke={INKH} strokeWidth={2} strokeLinecap="round" opacity={0.5} />
        <rect x={x - 46} y={y + 80} width={92} height={22} rx={8} fill="#D7A743" stroke={INKH} strokeWidth={3} />
      </g>
    ))}
  </Svg>
);

/* ---------- dining table overhead (window light from the left) ---------- */
export const TableTop: React.FC<{push: number; t: number}> = ({push, t}) => (
  <Svg>
    <defs>
      <linearGradient id="wood" x1="0" x2="1">
        <stop offset="0" stopColor="#C68B52" />
        <stop offset="1" stopColor="#8E5A30" />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#wood)" />
    {Array.from({length: 14}, (_, i) => (
      <path key={i} d={`M${i * 80} 0 q 20 960 -10 1920`} stroke="#7A4A26" strokeWidth={3} opacity={0.4} fill="none" />
    ))}
    {/* window light patch */}
    <path d="M0 200 L 700 120 L 980 1300 L 0 1500 Z" fill="#FFE6B0" opacity={0.22} />
    {/* placemat + kuih plate */}
    <ellipse cx={540} cy={1380} rx={260} ry={260} fill="#F3EEE4" stroke={INKH} strokeWidth={6} />
    <ellipse cx={540} cy={1380} rx={200} ry={200} fill="#FFFFFF" stroke="#D8CFC0" strokeWidth={4} />
    {[[-70, -40, '#5DB06A'], [60, -50, '#F2C14E'], [0, 60, '#E07AA0']].map(([dx, dy, c], i) => (
      <rect key={i} x={540 + (dx as number) - 50} y={1380 + (dy as number) - 40} width={100} height={80} rx={14} fill={c as string} stroke={INKH} strokeWidth={4} transform={`rotate(${i * 20 - 10} ${540 + (dx as number)} ${1380 + (dy as number)})`} />
    ))}
    {/* teh ais (top-down) pushed away */}
    <g transform={`translate(${330 - push * 520} ${760 - push * 120})`}>
      <circle r={150} fill="#F2E3C8" opacity={0.5} stroke={INKH} strokeWidth={6} />
      <circle r={130} fill="#D78A3C" />
      {[[-40, -30], [40, 20], [-10, 50], [50, -50]].map(([x, y], i) => (
        <rect key={i} x={x - 28} y={y - 28 + Math.sin(t * 2 + i) * 3} width={56} height={56} rx={10} fill="#FFFFFF" opacity={0.55} transform={`rotate(${i * 22} ${x} ${y})`} />
      ))}
      <circle cx={30} cy={-20} r={16} fill="#E04A5A" stroke={INKH} strokeWidth={4} />
      <text x={0} y={210} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={46} fill="#FFF4DC" stroke={INKH} strokeWidth={8} paintOrder="stroke">GULA</text>
    </g>
    {/* plain water (top-down) */}
    <g transform={`translate(${760 - push * 200} ${780})`}>
      <circle r={130} fill="#E6F5FF" opacity={0.6} stroke={INKH} strokeWidth={6} />
      <circle r={112} fill="#BFE6FF" opacity={0.8} />
      <path d="M-70 -60 Q -20 -100 40 -90" stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" />
    </g>
  </Svg>
);

/* ---------- park walk (sun top-right) ---------- */
export const Park: React.FC<{t: number}> = ({t}) => (
  <Svg>
    <defs>
      <linearGradient id="pSky" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#FFE0A0" />
        <stop offset="1" stopColor="#F7C27A" />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#pSky)" />
    <circle cx={880} cy={360} r={110} fill="#FFF3C8" />
    <circle cx={880} cy={360} r={190} fill="#FFF0B8" opacity={0.35} />
    <path d="M0 980 Q 540 900 1080 980 L1080 1920 L0 1920 Z" fill="#8DB062" />
    <path d="M380 1920 Q 520 1300 560 980 L 640 980 Q 680 1300 900 1920 Z" fill="#D9C29A" />
    {[[120, 1000, 1.3], [980, 1020, 1.1], [300, 940, 0.7], [800, 930, 0.6]].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
        <rect x={-18} y={-260} width={36} height={260} fill="#7A5532" stroke={INKH} strokeWidth={4} />
        <circle cx={0} cy={-330} r={150} fill={i % 2 ? '#5C8F48' : '#4E7E3E'} stroke={INKH} strokeWidth={5} />
        <circle cx={-50} cy={-370} r={60} fill="#78A85A" opacity={0.8} />
        <path d="M60 -260 q 60 -40 60 -100" stroke="#3E6B30" strokeWidth={6} fill="none" opacity={0.6} transform={`rotate(${Math.sin(t * 1.4 + i) * 2})`} />
      </g>
    ))}
    <path d="M820 1120 L 1040 1120 M830 1120 L 830 1200 M1030 1120 L 1030 1200 M820 1080 L 1040 1080" stroke="#7A5532" strokeWidth={14} />
  </Svg>
);

/* ---------- phone camera POV UI ---------- */
export const CamUI: React.FC<{t: number; shot: number}> = ({t, shot}) => (
  <Svg>
    <path fillRule="evenodd" d="M0 0 L1080 0 L1080 1920 L0 1920 Z M90 260 L 990 260 L 990 1560 L 90 1560 Z" fill="#0D0D12" opacity={0.92} />
    <path d="M390 560 L 390 1260 M690 560 L 690 1260 M90 793 L 990 793 M90 1026 L 990 1026" stroke="#FFFFFF" strokeWidth={2} opacity={0.35} />
    <rect x={430} y={700} width={220} height={220} fill="none" stroke="#FFD34A" strokeWidth={4} opacity={0.6 + 0.4 * Math.sin(t * 6)} />
    <circle cx={540} cy={1700} r={78} fill="none" stroke="#FFFFFF" strokeWidth={10} />
    <circle cx={540} cy={1700} r={60 * (1 - 0.15 * shot)} fill="#FFFFFF" />
    <rect x={180} y={1660} width={80} height={80} rx={14} fill="#B78E6A" stroke="#FFFFFF" strokeWidth={4} />
    <text x={540} y={1610} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={30} fill="#FFD34A">FOTO</text>
    <circle cx={160} cy={210} r={18} fill="#FFD34A" />
  </Svg>
);
