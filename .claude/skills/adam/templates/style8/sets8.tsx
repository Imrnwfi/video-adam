// Style 8 sets: hand-drawn cel-shaded Malaysian backgrounds (1080×1920 SVG) and prop inserts.
// Every set has a visible, motivated light source (window / sun / moon / lamp) and the shading follows it.
import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {INK8, Brush2D} from './Farah';

const S = {stroke: INK8, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const rr = (i: number) => {
  const x = Math.sin(i * 51.3 + 7.1) * 43758.5453;
  return x - Math.floor(x);
};
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    {children}
  </svg>
);

// sun rays slanting from a window on the left
export const Rays: React.FC<{x: number; y: number; w: number; h: number; ang?: number; color?: string; o?: number}> = ({x, y, w, h, ang = 28, color = '#FFE3A8', o = 0.35}) => {
  const f = useCurrentFrame();
  const flick = 0.85 + 0.15 * Math.sin(f * 0.05);
  return (
    <Svg>
      <defs>
        <linearGradient id="ray" x1="0" x2="1">
          <stop offset="0" stopColor={color} stopOpacity={o * flick} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      {[0, 1, 2].map((k) => (
        <polygon key={k} points={`${x},${y + k * (h / 3)} ${x},${y + (k + 0.8) * (h / 3)} ${x + 1400},${y + (k + 0.8) * (h / 3) + 1400 * Math.tan((ang * Math.PI) / 180) + 240} ${x + 1400},${y + k * (h / 3) + 1400 * Math.tan((ang * Math.PI) / 180)}`} fill="url(#ray)" style={{mixBlendMode: 'screen'}} />
      ))}
      <rect x={x - 6} y={y} width={w} height={h} fill="none" />
    </Svg>
  );
};

const Monstera: React.FC<{x: number; y: number; s?: number; flip?: boolean}> = ({x, y, s = 1, flip}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M-60 0 L60 0 L48 150 L-48 150 Z" fill="#C2703F" {...S} />
      <path d="M10 0 L60 0 L48 150 L20 150 Z" fill="#9C5530" />
      {[-60, -25, 15, 45].map((a, i) => (
        <g key={i} transform={`rotate(${a + Math.sin(f * 0.04 + i) * 2})`}>
          <path d={`M0 0 L0 ${-180 - i * 30}`} stroke="#3E6B3A" strokeWidth={8} />
          <path d={`M0 ${-180 - i * 30} c -110 -20 -120 -150 0 -170 c 120 20 110 150 0 170 Z`} fill={i % 2 ? '#3F7A44' : '#4E8E50'} {...S} strokeWidth={5} />
          <path d={`M0 ${-190 - i * 30} L0 ${-330 - i * 30}`} stroke="#2E5A30" strokeWidth={4} />
          <path d={`M-40 ${-230 - i * 30} l 30 10 M40 ${-260 - i * 30} l -30 10`} stroke="#F3E2B8" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
        </g>
      ))}
    </g>
  );
};
const Ketupat: React.FC<{x: number; y: number; s?: number; seed?: number}> = ({x, y, s = 1, seed = 0}) => {
  const f = useCurrentFrame();
  const sw = Math.sin(f * 0.05 + seed) * 4;
  return (
    <g transform={`translate(${x} ${y}) rotate(${sw}) scale(${s})`}>
      <path d="M0 -200 L0 0" stroke="#7A5A2A" strokeWidth={3} />
      <path d="M0 0 L50 60 L0 120 L-50 60 Z" fill="#9DBB52" {...S} strokeWidth={5} />
      <path d="M-25 30 L25 90 M25 30 L-25 90 M0 0 L0 120" stroke="#6E8F30" strokeWidth={4} />
      <path d="M0 120 q -10 30 -26 50 M0 120 q 10 30 26 50" stroke="#9DBB52" strokeWidth={6} fill="none" />
    </g>
  );
};

/* ---------- living room, golden hour (window LEFT) ---------- */
export const LivingRoom: React.FC<{night?: boolean}> = () => (
  <Svg>
    <defs>
      <linearGradient id="lrWall" x1="0" x2="1">
        <stop offset="0" stopColor="#F2D3A0" />
        <stop offset="1" stopColor="#C9925A" />
      </linearGradient>
      <linearGradient id="lrSky" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#FFD27A" />
        <stop offset="1" stopColor="#FF9F5A" />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#lrWall)" />
    {/* window with wooden blinds */}
    <rect x={-40} y={300} width={430} height={760} fill="url(#lrSky)" {...S} />
    <circle cx={120} cy={760} r={90} fill="#FFF0C0" opacity={0.95} />
    {Array.from({length: 13}, (_, i) => (
      <g key={i}>
        <rect x={-40} y={310 + i * 56} width={430} height={30} fill="#B9824C" opacity={0.92} />
        <rect x={-40} y={334 + i * 56} width={430} height={6} fill="#8B5A2C" opacity={0.8} />
      </g>
    ))}
    <rect x={-40} y={300} width={430} height={760} fill="none" stroke="#6E4520" strokeWidth={22} />
    {/* blinds shadow pattern thrown onto the wall (light from window) */}
    {Array.from({length: 9}, (_, i) => (
      <polygon key={i} points={`${420},${520 + i * 70} ${1080},${760 + i * 90} ${1080},${790 + i * 90} ${420},${540 + i * 70}`} fill="#FFE8B8" opacity={0.28} />
    ))}
    {/* sofa */}
    <path d="M560 1180 Q 560 1060 680 1060 L 1040 1060 Q 1120 1060 1120 1180 L 1120 1420 L 560 1420 Z" fill="#7E9C76" {...S} />
    <path d="M840 1060 L 1040 1060 Q 1120 1060 1120 1180 L 1120 1420 L 900 1420 Z" fill="#5E7E58" />
    <rect x={600} y={1220} width={480} height={120} rx={30} fill="#8EAE84" {...S} />
    {/* frame on the wall */}
    <rect x={640} y={640} width={260} height={200} fill="#FFF4DC" {...S} />
    <path d="M670 810 L 740 720 L 800 790 L 830 760 L 880 810 Z" fill="#9DBB52" />
    <circle cx={840} cy={700} r={22} fill="#F2A541" />
    {/* floor */}
    <rect x={0} y={1420} width={1080} height={500} fill="#9C6A3C" />
    {Array.from({length: 8}, (_, i) => (
      <path key={i} d={`M0 ${1460 + i * 60} L1080 ${1460 + i * 60}`} stroke="#7E5230" strokeWidth={4} />
    ))}
    <polygon points="380,1420 1080,1520 1080,1700 300,1440" fill="#FFD898" opacity={0.25} />
    <Ketupat x={560} y={430} s={0.8} seed={1} />
    <Ketupat x={780} y={470} s={0.7} seed={2} />
    <Ketupat x={990} y={420} s={0.75} seed={3} />
  </Svg>
);
export const LivingFront: React.FC = () => (
  <Svg>
    <Monstera x={980} y={1560} s={1.25} flip />
  </Svg>
);

/* ---------- kampung house at sunset (sun LEFT) ---------- */
export const Kampung: React.FC = () => (
  <Svg>
    <defs>
      <linearGradient id="kSky" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#F7A35C" />
        <stop offset="0.55" stopColor="#FFD08A" />
        <stop offset="1" stopColor="#FFE9C2" />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#kSky)" />
    <circle cx={140} cy={820} r={110} fill="#FFF2C8" />
    <circle cx={140} cy={820} r={170} fill="#FFF2C8" opacity={0.3} />
    {/* coconut trees (silhouette-ish, lit from left) */}
    {[
      [880, 1300, 1.1],
      [1010, 1340, 0.9],
    ].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M0 0 Q 30 -300 -10 -620" stroke="#6B4A2A" strokeWidth={26} fill="none" />
        {[-150, -100, -40, 20, 80, 140].map((a, k) => (
          <path key={k} d={`M-10 -620 q ${Math.cos((a * Math.PI) / 180) * 120} ${-60 + Math.sin((a * Math.PI) / 180) * 40} ${Math.cos((a * Math.PI) / 180) * 260} ${120 + Math.abs(Math.sin((a * Math.PI) / 180)) * 40}`} stroke="#3F6B37" strokeWidth={22} fill="none" strokeLinecap="round" />
        ))}
      </g>
    ))}
    {/* wooden house on stilts */}
    <g>
      <polygon points="140,900 520,640 900,900" fill="#8B3A2A" {...S} />
      <polygon points="520,640 900,900 760,900" fill="#6E2C1F" />
      <rect x={180} y={900} width={680} height={420} fill="#B07A45" {...S} />
      <rect x={560} y={900} width={300} height={420} fill="#94633A" />
      {Array.from({length: 11}, (_, i) => (
        <path key={i} d={`M${200 + i * 60} 905 L${200 + i * 60} 1315`} stroke="#8A5A30" strokeWidth={4} />
      ))}
      <rect x={250} y={980} width={150} height={190} fill="#FFDB8A" {...S} />
      <path d="M325 980 L325 1170 M250 1075 L400 1075" {...S} strokeWidth={5} />
      <rect x={620} y={980} width={150} height={190} fill="#E8B86A" {...S} />
      <rect x={430} y={1030} width={130} height={290} fill="#6B4022" {...S} />
      {[230, 420, 610, 800].map((x) => (
        <rect key={x} x={x} y={1320} width={24} height={150} fill="#6B4022" {...S} strokeWidth={4} />
      ))}
      {Array.from({length: 5}, (_, i) => (
        <rect key={i} x={420 + i * 6} y={1340 + i * 30} width={150 - i * 12} height={14} fill="#8A5A30" {...S} strokeWidth={3} />
      ))}
      {/* pelita oil lamps */}
      {[170, 880].map((x) => (
        <g key={x}>
          <rect x={x - 4} y={1380} width={8} height={120} fill="#5A3A1A" />
          <circle cx={x} cy={1372} r={14} fill="#FFC85A" />
          <circle cx={x} cy={1372} r={34} fill="#FFC85A" opacity={0.3} />
        </g>
      ))}
    </g>
    <rect x={0} y={1470} width={1080} height={450} fill="#6E8F45" />
    <rect x={0} y={1470} width={1080} height={20} fill="#5A7838" />
    <Ketupat x={300} y={760} s={0.7} seed={4} />
    <Ketupat x={720} y={760} s={0.7} seed={5} />
  </Svg>
);

/* ---------- night bedroom (moonlight from window LEFT + warm bedside lamp RIGHT) ---------- */
export const NightRoom: React.FC = () => (
  <Svg>
    <rect width={1080} height={1920} fill="#2B3358" />
    <rect x={60} y={360} width={360} height={520} fill="#1B2445" {...S} />
    <circle cx={260} cy={520} r={70} fill="#F4EBC8" />
    <circle cx={290} cy={505} r={62} fill="#1B2445" />
    {[
      [120, 420],
      [360, 460],
      [170, 700],
      [330, 780],
    ].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={4} fill="#FFFFFF" />
    ))}
    <path d="M240 360 L240 880 M60 620 L420 620" stroke="#4A3A2A" strokeWidth={14} />
    <rect x={60} y={360} width={360} height={520} fill="none" stroke="#4A3A2A" strokeWidth={22} />
    <polygon points="420,880 60,880 300,1500 1000,1500" fill="#AFC0F2" opacity={0.12} />
    {/* lamp */}
    <rect x={850} y={1020} width={170} height={300} fill="#5A3F2C" {...S} />
    <path d="M880 880 L990 880 L1010 960 L860 960 Z" fill="#FFD58A" {...S} strokeWidth={5} />
    <rect x={928} y={960} width={14} height={60} fill="#C9A06E" />
    <circle cx={935} cy={930} r={220} fill="#FFC870" opacity={0.18} />
    <rect x={0} y={1320} width={1080} height={600} fill="#1E2440" />
  </Svg>
);

/* ---------- bright morning window (sun LEFT, can turn cloudy) ---------- */
export const MorningRoom: React.FC<{cloud?: number}> = ({cloud = 0}) => (
  <Svg>
    <defs>
      <linearGradient id="mSky" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={cloud > 0.5 ? '#AEB8C6' : '#9ED4F5'} />
        <stop offset="1" stopColor={cloud > 0.5 ? '#D6DCE2' : '#E7F5FF'} />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="#F3E3C6" />
    <rect x={40} y={300} width={520} height={720} fill="url(#mSky)" {...S} />
    <circle cx={210} cy={480} r={70} fill="#FFE07A" opacity={1 - cloud * 0.8} />
    {[0, 1, 2].map((k) => (
      <g key={k} transform={`translate(${120 + k * 140 - (1 - cloud) * 200} ${470 + k * 40})`} opacity={0.3 + cloud * 0.7}>
        <ellipse cx={0} cy={0} rx={90} ry={44} fill={cloud > 0.5 ? '#E4E8EE' : '#FFFFFF'} />
        <ellipse cx={-50} cy={14} rx={60} ry={34} fill={cloud > 0.5 ? '#D6DCE4' : '#FFFFFF'} />
        <ellipse cx={60} cy={16} rx={56} ry={30} fill={cloud > 0.5 ? '#D6DCE4' : '#FFFFFF'} />
      </g>
    ))}
    <path d="M300 300 L300 1020 M40 660 L560 660" stroke="#FFFFFF" strokeWidth={18} />
    <rect x={40} y={300} width={520} height={720} fill="none" stroke="#FFFFFF" strokeWidth={26} />
    <path d="M20 280 Q 120 640 60 1060 L -20 1060 L -20 280 Z" fill="#E7C59A" {...S} strokeWidth={5} />
    <path d="M580 280 Q 500 640 560 1060 L 660 1060 L 660 280 Z" fill="#E7C59A" {...S} strokeWidth={5} />
    <polygon points="560,1020 40,1020 420,1600 1080,1600 1080,1300" fill="#FFF6D8" opacity={0.3 * (1 - cloud * 0.6)} />
    <rect x={0} y={1380} width={1080} height={540} fill="#D6B48A" />
    <Monstera x={900} y={1420} s={0.9} flip />
  </Svg>
);

/* ---------- dining table top-down flat lay (window light from top-left) ---------- */
export const FlatLay: React.FC<{bite?: number}> = ({bite = 0}) => (
  <Svg>
    <rect width={1080} height={1920} fill="#8B5A34" />
    {Array.from({length: 7}, (_, i) => (
      <rect key={i} x={0} y={i * 290} width={1080} height={6} fill="#6E4424" />
    ))}
    <polygon points="0,0 700,0 1080,900 1080,1300 0,500" fill="#FFE2A8" opacity={0.18} />
    {/* banana-leaf plate */}
    <g transform="translate(540 980)">
      <ellipse cx={18} cy={24} rx={400} ry={400} fill="#3A2410" opacity={0.35} style={{filter: 'blur(12px)'}} />
      <circle r={400} fill="#F7F2E8" {...S} />
      <circle r={330} fill="#4E8E50" {...S} strokeWidth={4} />
      <path d="M-330 0 L330 0" stroke="#3E7240" strokeWidth={4} />
      {/* rice */}
      <path d="M-140 -160 q 110 -70 200 10 q 40 110 -60 160 q -150 20 -170 -60 q -10 -70 30 -110 Z" fill="#FFFFFF" {...S} strokeWidth={4} />
      {/* egg */}
      <g transform={`translate(${130} ${-120 - bite * 60}) scale(${1 - bite * 0.3})`}>
        <ellipse rx={90} ry={70} fill="#FFFFFF" {...S} strokeWidth={4} />
        <circle r={36} fill="#F7B92E" {...S} strokeWidth={3} />
      </g>
      {/* grilled chicken */}
      <path d="M-220 60 q 60 -60 150 -10 q 60 60 0 120 q -100 40 -160 -20 q -20 -50 10 -90 Z" fill="#B5652E" {...S} strokeWidth={4} />
      <path d="M-180 80 l 90 30 M-170 120 l 80 20" stroke="#7E3E18" strokeWidth={6} />
      {/* veg */}
      {Array.from({length: 7}, (_, i) => (
        <ellipse key={i} cx={80 + (i % 3) * 50} cy={110 + Math.floor(i / 3) * 40} rx={36} ry={18} fill={i % 2 ? '#3FA24A' : '#62B95A'} {...S} strokeWidth={3} transform={`rotate(${i * 30} ${80 + (i % 3) * 50} ${110 + Math.floor(i / 3) * 40})`} />
      ))}
      {/* cucumber */}
      {[0, 1, 2].map((k) => (
        <g key={k} transform={`translate(${-40 + k * 50} ${220})`}>
          <circle r={30} fill="#7CBF5A" {...S} strokeWidth={3} />
          <circle r={22} fill="#E8F5C8" />
        </g>
      ))}
    </g>
    {/* glass of water top-left */}
    <g transform="translate(170 420)">
      <circle r={90} fill="#CFE9F7" opacity={0.85} {...S} strokeWidth={4} />
      <circle r={70} fill="#9FD6F5" opacity={0.6} />
      <ellipse cx={-30} cy={-30} rx={20} ry={10} fill="#FFFFFF" opacity={0.8} />
    </g>
  </Svg>
);

/* ---------- day bedroom with pillow (window LEFT) ---------- */
export const DayBed: React.FC<{fresh?: number}> = ({fresh = 0}) => (
  <Svg>
    <rect width={1080} height={1920} fill="#EBD3B4" />
    <rect x={-20} y={260} width={360} height={600} fill="#BEE3F7" {...S} />
    <path d="M160 260 L160 860 M-20 560 L340 560" stroke="#FFFFFF" strokeWidth={16} />
    <rect x={-20} y={260} width={360} height={600} fill="none" stroke="#FFFFFF" strokeWidth={22} />
    <polygon points="340,860 -20,860 360,1500 1080,1500 1080,1100" fill="#FFF3D2" opacity={0.3} />
    <rect x={200} y={980} width={880} height={160} rx={20} fill="#8B5A34" {...S} />
    <rect x={160} y={1140} width={960} height={420} rx={30} fill={fresh > 0.5 ? '#F7F4EE' : '#D9CFC0'} {...S} />
    <path d="M160 1260 L1120 1260" stroke={fresh > 0.5 ? '#E3DCD0' : '#BDB2A0'} strokeWidth={6} />
    <rect x={0} y={1560} width={1080} height={360} fill="#C59A6A" />
  </Svg>
);
// the pillow insert: case swaps from grubby to fresh
export const Pillow: React.FC<{fresh: number}> = ({fresh}) => (
  <svg width={560} height={340} viewBox="0 0 560 340" style={{overflow: 'visible'}}>
    <path d="M30 60 Q 280 0 530 60 Q 560 170 530 280 Q 280 340 30 280 Q 0 170 30 60 Z" fill={fresh > 0.5 ? '#FFFFFF' : '#E4D6BC'} {...S} />
    <path d="M330 40 Q 520 60 530 60 Q 560 170 530 280 Q 420 310 330 320 Z" fill={fresh > 0.5 ? '#E9E4F2' : '#CDBB9A'} opacity={0.8} />
    {fresh < 0.5 ? (
      <>
        {[
          [160, 140, 50],
          [260, 190, 34],
          [380, 120, 40],
          [200, 230, 24],
        ].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.6} fill="#C9AC72" opacity={0.6} />
        ))}
      </>
    ) : (
      <>
        {Array.from({length: 6}, (_, i) => (
          <circle key={i} cx={100 + i * 70} cy={170 + Math.sin(i) * 40} r={10} fill="#F5C2D6" />
        ))}
        <path d="M120 90 l 20 0 M130 80 l 0 20 M430 230 l 24 0 M442 218 l 0 24" stroke="#E8B64A" strokeWidth={5} strokeLinecap="round" />
      </>
    )}
  </svg>
);

/* ---------- vanity corner (window LEFT) for the mask routine ---------- */
export const Vanity8: React.FC = () => (
  <Svg>
    <defs>
      <linearGradient id="vWall" x1="0" x2="1">
        <stop offset="0" stopColor="#F6E3C4" />
        <stop offset="1" stopColor="#D8B288" />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#vWall)" />
    <rect x={-30} y={240} width={300} height={720} fill="#FFE9B8" {...S} />
    {Array.from({length: 12}, (_, i) => (
      <rect key={i} x={-30} y={250 + i * 58} width={300} height={28} fill="#C99A62" opacity={0.85} />
    ))}
    <rect x={-30} y={240} width={300} height={720} fill="none" stroke="#7A5228" strokeWidth={20} />
    {Array.from({length: 7}, (_, i) => (
      <polygon key={i} points={`${270},${420 + i * 80} ${1080},${700 + i * 100} ${1080},${730 + i * 100} ${270},${440 + i * 80}`} fill="#FFF0C8" opacity={0.25} />
    ))}
    <ellipse cx={720} cy={720} rx={250} ry={330} fill="#E8D9C4" {...S} />
    <ellipse cx={720} cy={720} rx={220} ry={300} fill="#F7EEE2" />
    <path d="M560 560 L640 480 M600 640 L700 540" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" opacity={0.8} />
    <rect x={380} y={1240} width={760} height={60} fill="#F2E6D6" {...S} />
    <rect x={380} y={1300} width={760} height={620} fill="#B98A5A" {...S} />
    <Monstera x={170} y={1500} s={0.8} />
  </Svg>
);

/* ---------- inserts ---------- */
export const Clock8: React.FC<{t: number}> = ({t}) => {
  const a = t * 400;
  const shake = Math.sin(t * 60) * 3;
  return (
    <svg width={420} height={460} viewBox="0 0 420 460" style={{overflow: 'visible', transform: `rotate(${shake}deg)`}}>
      <circle cx={110} cy={80} r={60} fill="#C9A06E" {...S} />
      <circle cx={310} cy={80} r={60} fill="#C9A06E" {...S} />
      <circle cx={210} cy={240} r={180} fill="#8B1E2D" {...S} />
      <circle cx={210} cy={240} r={150} fill="#FFF4DC" {...S} strokeWidth={5} />
      {Array.from({length: 12}, (_, i) => (
        <path key={i} d={`M${210 + Math.sin((i * Math.PI) / 6) * 130} ${240 - Math.cos((i * Math.PI) / 6) * 130} L${210 + Math.sin((i * Math.PI) / 6) * 115} ${240 - Math.cos((i * Math.PI) / 6) * 115}`} {...S} strokeWidth={5} />
      ))}
      <path d={`M210 240 L${210 + Math.sin((a * Math.PI) / 180 / 12) * 80} ${240 - Math.cos((a * Math.PI) / 180 / 12) * 80}`} {...S} strokeWidth={10} />
      <path d={`M210 240 L${210 + Math.sin((a * Math.PI) / 180) * 115} ${240 - Math.cos((a * Math.PI) / 180) * 115}`} {...S} strokeWidth={6} />
      <circle cx={210} cy={240} r={12} fill={INK8} />
      <path d="M90 410 L60 450 M330 410 L360 450" {...S} strokeWidth={10} />
    </svg>
  );
};
export const Weather: React.FC<{cloud: number; t: number}> = ({cloud, t}) => (
  <svg width={520} height={420} viewBox="0 0 520 420" style={{overflow: 'visible'}}>
    <g transform={`rotate(${t * 20} 220 180)`}>
      {Array.from({length: 10}, (_, i) => (
        <path key={i} d={`M220 180 L${220 + Math.cos((i * Math.PI) / 5) * 170} ${180 + Math.sin((i * Math.PI) / 5) * 170}`} stroke="#F2A541" strokeWidth={14} strokeLinecap="round" opacity={1 - cloud * 0.5} />
      ))}
    </g>
    <circle cx={220} cy={180} r={110} fill="#FFD25A" {...S} />
    <g transform={`translate(${380 - cloud * 120} ${230})`} opacity={0.4 + cloud * 0.6}>
      <path d="M-150 60 Q -170 -10 -100 -20 Q -80 -100 10 -80 Q 80 -120 120 -40 Q 190 -30 170 60 Z" fill="#E6EBF2" {...S} />
      <path d="M-150 60 L170 60 Q 160 80 140 80 L-130 80 Q -150 80 -150 60" fill="#C8D0DC" />
    </g>
    {cloud > 0.8 &&
      Array.from({length: 4}, (_, i) => {
        const u = (t * 2 + i * 0.25) % 1;
        return <path key={i} d={`M${300 + i * 50} ${330 + u * 60} l -10 24`} stroke="#7FB8E8" strokeWidth={8} strokeLinecap="round" opacity={1 - u} />;
      })}
  </svg>
);
export const Bottle8: React.FC<{fill: number}> = ({fill}) => (
  <svg width={300} height={620} viewBox="0 0 300 620" style={{overflow: 'visible'}}>
    <defs>
      <clipPath id="b8">
        <path d="M70 120 Q 70 70 110 60 L110 20 L190 20 L190 60 Q 230 70 230 120 L230 580 Q 230 600 210 600 L90 600 Q 70 600 70 580 Z" />
      </clipPath>
    </defs>
    <g clipPath="url(#b8)">
      <rect x={60} y={0} width={180} height={620} fill="#E8F6FF" />
      <rect x={60} y={600 - 560 * fill} width={180} height={620} fill="#7CC6F0" />
      <path d={`M60 ${600 - 560 * fill} q 45 -16 90 0 q 45 16 90 0`} fill="#A8DDF8" />
    </g>
    <path d="M70 120 Q 70 70 110 60 L110 20 L190 20 L190 60 Q 230 70 230 120 L230 580 Q 230 600 210 600 L90 600 Q 70 600 70 580 Z" fill="none" {...S} />
    <rect x={100} y={0} width={100} height={36} rx={8} fill="#2F5D46" {...S} />
    <path d="M95 160 L95 520" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" opacity={0.7} />
  </svg>
);
// phone screen with weekly photo grid
export const PhoneGrid: React.FC<{t: number; t0: number}> = ({t, t0}) => (
  <svg width={600} height={1060} viewBox="0 0 600 1060" style={{overflow: 'visible'}}>
    <rect x={0} y={0} width={600} height={1060} rx={70} fill="#1E1E26" {...S} />
    <rect x={30} y={40} width={540} height={980} rx={46} fill="#F7EFE2" />
    <rect x={240} y={60} width={120} height={20} rx={10} fill="#1E1E26" />
    {[0, 1, 2, 3].map((i) => {
      const on = t > t0 + i * 0.25;
      const x = 60 + (i % 2) * 250;
      const y = 140 + Math.floor(i / 2) * 420;
      return (
        <g key={i} opacity={on ? 1 : 0} transform={`translate(${x} ${y})`}>
          <rect width={230} height={360} rx={18} fill="#F3D6A8" stroke="#C9A06E" strokeWidth={4} />
          {/* same light: window glow on the left of every photo */}
          <rect width={60} height={360} rx={18} fill="#FFE9B8" opacity={0.9} />
          <ellipse cx={125} cy={160} rx={62} ry={74} fill="#F6CDAE" stroke={INK8} strokeWidth={4} />
          <path d="M60 150 C 60 60, 190 60, 190 150 C 180 110, 150 96, 125 96 C 100 96, 70 110, 60 150 Z" fill="#F3E6CF" stroke={INK8} strokeWidth={4} />
          <path d="M65 170 C 60 260, 100 300, 125 300 C 150 300, 190 260, 185 170 C 180 230, 160 250, 125 252 C 90 250, 70 230, 65 170 Z" fill="#F3E6CF" stroke={INK8} strokeWidth={4} />
          <circle cx={100} cy={165} r={7} fill={INK8} />
          <circle cx={150} cy={165} r={7} fill={INK8} />
          <path d="M110 200 q 15 12 30 0" stroke={INK8} strokeWidth={4} fill="none" />
          <ellipse cx={125} cy={160} rx={62} ry={74} fill="#FFFFFF" opacity={0.05 + i * 0.07} />
          <rect x={20} y={312} width={190} height={34} rx={17} fill="#8B1E2D" />
          <text x={115} y={337} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={22} fill="#FFF4DC">MINGGU {i + 1}</text>
        </g>
      );
    })}
  </svg>
);
export const Timer8: React.FC<{t: number; at: number}> = ({t, at}) => {
  const ang = Math.max(0, t - at) * 600;
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 20, background: '#FFF4DC', border: '6px solid #8A5A1E', borderRadius: 40, padding: '10px 34px 10px 14px', boxShadow: '0 12px 20px rgba(0,0,0,0.4)'}}>
      <svg width={120} height={120} viewBox="0 0 120 120">
        <circle cx={60} cy={60} r={52} fill="#FFFFFF" stroke={INK8} strokeWidth={6} />
        <path d={`M60 60 L60 16 A 44 44 0 ${ang % 360 > 180 ? 1 : 0} 1 ${60 + 44 * Math.sin(((ang % 360) * Math.PI) / 180)} ${60 - 44 * Math.cos(((ang % 360) * Math.PI) / 180)} Z`} fill="#E9C27A" />
        <path d={`M60 60 L ${60 + 38 * Math.sin((ang * Math.PI) / 180)} ${60 - 38 * Math.cos((ang * Math.PI) / 180)}`} stroke={INK8} strokeWidth={7} strokeLinecap="round" />
        <circle cx={60} cy={60} r={7} fill={INK8} />
      </svg>
      <div style={{fontFamily: "'DM Serif Display', serif", fontSize: 76, color: '#8B1E2D'}}>15–20 MINIT</div>
    </div>
  );
};
// product photo card (real pack photo) — used for the blurred tease and the CTA
export const TubePhoto: React.FC<{h: number; blur?: number; rot?: number; src?: string}> = ({h, blur = 0, rot = 0, src = 'glow8/tube.png'}) => (
  <Img src={staticFile(src)} style={{height: h, filter: `blur(${blur}px) drop-shadow(14px 18px 16px rgba(60,25,5,0.45))`, transform: `rotate(${rot}deg)`}} />
);
export const KitFlat: React.FC = () => (
  <svg width={520} height={520} viewBox="-260 -260 520 520" style={{overflow: 'visible'}}>
    <ellipse cx={14} cy={200} rx={200} ry={30} fill="#3A2410" opacity={0.3} style={{filter: 'blur(10px)'}} />
    <g transform="translate(110 40) rotate(20)">
      <Brush2D s={1.8} />
    </g>
  </svg>
);
export {rr};
