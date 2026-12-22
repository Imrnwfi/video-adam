// Tadabbur6 — Style 6 (oyster_crabb): quiet night silhouette explainer for the book "Tadabbur 30".
// Continuous motion, no hard cuts: every scene drifts (slow push/pan) and crossfades into the next.
// Claims only as the voiceover says them.
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C6, Cam, Captions6, clamp01, Emph, F_COND, Figure, k, lerp, mixPose, Moon, NightBg, Pill, POSE, rnd, Vignette, W6, walkPose} from './s6/ui6';
import {Handle3} from './s3/ui3';
import captions from './captions-tadabbur.json';

export const TADABBUR6_S = 115.23;
const words = captions as W6[];

const EMPH: Emph[] = [
  ['berjam-jam', 1.9, 'hl'],
  ['telefon.', 3.9, 'it'],
  ['hati', 15.6, 'it'],
  ['perlukan.', 16.8, 'hl'],
  ['marah.', 18.7, 'hl'],
  ['kecewa.', 20.4, 'hl'],
  ['kosong.', 22.3, 'it'],
  ['ketenangan', 26.6, 'it'],
  ['balik.', 34.0, 'hl'],
  ['badan.', 37.8, 'hl'],
  ['tenang.', 40.9, 'it'],
  ['dibaca.', 43.6, 'hl'],
  ['difahami.', 45.4, 'it'],
  ['mesej.', 47.6, 'hl'],
  ['pengajaran.', 48.5, 'hl'],
  ['peringatan', 49.6, 'hl'],
  ['fikir', 60.4, 'it'],
  ['Tadabbur', 65.8, 'hl'],
  ['30.', 66.4, 'hl'],
  ['30', 69.0, 'hl'],
  ['juzuk', 69.3, 'hl'],
  ['114', 70.0, 'hl'],
  ['surah', 70.5, 'hl'],
  ['Hidayah', 76.2, 'hl'],
  ['dan', 76.8, 'hl'],
  ['Takwa,', 77.1, 'hl'],
  ['Asmaul', 78.0, 'it'],
  ['Husna,', 78.6, 'it'],
  ['emosi', 82.4, 'hl'],
  ['mengawal', 81.8, 'hl'],
  ['sejuk,', 85.4, 'it'],
  ['panas,', 86.0, 'it'],
  ['luruh', 86.7, 'it'],
  ['bunga.', 87.2, 'it'],
  ['mudah', 88.5, 'hl'],
  ['faham', 88.9, 'hl'],
  ['hadiah', 93.7, 'hl'],
  ['istimewa.', 94.2, 'hl'],
  ['percuma', 97.2, 'it'],
  ['satu', 104.9, 'hl'],
  ['perkara,', 105.3, 'hl'],
  ['memahami', 106.8, 'it'],
  ['Al-Quran.', 114.2, 'it'],
];

/* ---------- small drawings ---------- */
const Phone: React.FC<{x: number; y: number; on: number}> = ({x, y, on}) => (
  <g>
    <path d={`M${x} ${y} L${x - 70} ${y - 130} L${x + 30} ${y - 150} Z`} fill="url(#cone)" opacity={on * 0.8} />
    <rect x={x - 9} y={y - 14} width={18} height={30} rx={4} fill="#FFE7B0" opacity={0.3 + on * 0.7} transform={`rotate(-28 ${x} ${y})`} />
    <defs>
      <linearGradient id="cone" x1="1" x2="0" y1="1" y2="0">
        <stop offset="0" stopColor="#FFD58A" stopOpacity={0.75} />
        <stop offset="1" stopColor="#FFD58A" stopOpacity={0} />
      </linearGradient>
    </defs>
  </g>
);
const Book: React.FC<{x: number; y: number; w?: number; glow?: number}> = ({x, y, w = 70, glow = 0.6}) => (
  <g>
    <ellipse cx={x} cy={y - 10} rx={w * 1.6} ry={w * 1.1} fill="url(#bookGlow)" opacity={glow} />
    <defs>
      <radialGradient id="bookGlow">
        <stop offset="0" stopColor="#FFD58A" stopOpacity={0.6} />
        <stop offset="1" stopColor="#FFD58A" stopOpacity={0} />
      </radialGradient>
    </defs>
    <path d={`M${x} ${y} Q${x - w * 0.5} ${y - w * 0.22} ${x - w} ${y - w * 0.06} L${x - w} ${y - w * 0.5} Q${x - w * 0.5} ${y - w * 0.66} ${x} ${y - w * 0.44} Z`} fill="#F6E6C4" stroke={C6.gold} strokeWidth={2} />
    <path d={`M${x} ${y} Q${x + w * 0.5} ${y - w * 0.22} ${x + w} ${y - w * 0.06} L${x + w} ${y - w * 0.5} Q${x + w * 0.5} ${y - w * 0.66} ${x} ${y - w * 0.44} Z`} fill="#FBEFD6" stroke={C6.gold} strokeWidth={2} />
    {[0.2, 0.32, 0.44].map((q) => (
      <g key={q}>
        <line x1={x - w * 0.85} x2={x - w * 0.15} y1={y - w * (0.5 - q * 0.7)} y2={y - w * (0.42 - q * 0.7)} stroke="#C9A060" strokeWidth={2} />
        <line x1={x + w * 0.15} x2={x + w * 0.85} y1={y - w * (0.42 - q * 0.7)} y2={y - w * (0.5 - q * 0.7)} stroke="#C9A060" strokeWidth={2} />
      </g>
    ))}
  </g>
);
const Heart: React.FC<{x: number; y: number; s: number; fill?: number; dashed?: boolean; op?: number}> = ({x, y, s, fill = 0, dashed, op = 1}) => {
  const d = `M${x} ${y + s * 0.9} C${x - s * 1.4} ${y} ${x - s * 0.9} ${y - s * 0.95} ${x} ${y - s * 0.35} C${x + s * 0.9} ${y - s * 0.95} ${x + s * 1.4} ${y} ${x} ${y + s * 0.9} Z`;
  return (
    <g opacity={op}>
      {fill > 0 && <circle cx={x} cy={y} r={s * 2.6} fill="url(#heartGlow)" opacity={fill} />}
      <defs>
        <radialGradient id="heartGlow">
          <stop offset="0" stopColor="#FFC870" stopOpacity={0.6} />
          <stop offset="1" stopColor="#FFC870" stopOpacity={0} />
        </radialGradient>
      </defs>
      <path d={d} fill={C6.gold} opacity={fill} />
      <path d={d} fill="none" stroke={C6.gold} strokeWidth={4} strokeDasharray={dashed ? '10 8' : undefined} />
    </g>
  );
};
const Rings: React.FC<{x: number; y: number; t: number; color?: string; n?: number; max?: number}> = ({x, y, t, color = C6.gold, n = 3, max = 260}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const u = (t * 0.45 + i / n) % 1;
      return <circle key={i} cx={x} cy={y} r={40 + u * max} fill="none" stroke={color} strokeWidth={3} opacity={(1 - u) * 0.6} />;
    })}
  </g>
);
const Window: React.FC<{x: number; y: number; w: number; h: number; lit?: number; t: number; moon?: boolean}> = ({x, y, w, h, lit = 0, moon = true}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={lit > 0 ? `rgba(255,200,120,${0.15 + lit * 0.75})` : '#220811'} stroke="#3E1220" strokeWidth={14} />
    {moon && lit === 0 && <Moon x={x + w * 0.62} y={y + h * 0.36} r={w * 0.11} />}
    <line x1={x + w / 2} x2={x + w / 2} y1={y} y2={y + h} stroke="#3E1220" strokeWidth={10} />
    <line x1={x} x2={x + w} y1={y + h / 2} y2={y + h / 2} stroke="#3E1220" strokeWidth={10} />
  </g>
);
const Lamp: React.FC<{x: number; y: number; on: number}> = ({x, y, on}) => (
  <g>
    <circle cx={x} cy={y - 30} r={150} fill="url(#lampG)" opacity={on} />
    <defs>
      <radialGradient id="lampG">
        <stop offset="0" stopColor="#FFC870" stopOpacity={0.55} />
        <stop offset="1" stopColor="#FFC870" stopOpacity={0} />
      </radialGradient>
    </defs>
    <line x1={x} x2={x} y1={y - 10} y2={y + 260} stroke={C6.sil} strokeWidth={8} />
    <path d={`M${x - 44} ${y} L${x - 28} ${y - 54} L${x + 28} ${y - 54} L${x + 44} ${y} Z`} fill="#C24A3A" />
    <ellipse cx={x} cy={y} rx={44} ry={8} fill="#FFD58A" opacity={0.5 + on * 0.5} />
  </g>
);
const Sofa: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g fill="#5A1A2A">
    <rect x={x} y={y - 150} width={420} height={70} rx={20} />
    <rect x={x} y={y - 90} width={420} height={70} rx={14} fill="#6A2232" />
    <rect x={x - 30} y={y - 120} width={50} height={100} rx={18} />
    <rect x={x + 400} y={y - 120} width={50} height={100} rx={18} />
    <rect x={x + 10} y={y - 22} width={16} height={22} fill={C6.sil} />
    <rect x={x + 394} y={y - 22} width={16} height={22} fill={C6.sil} />
  </g>
);
const City: React.FC<{y: number; t: number; lights?: number}> = ({y, lights = 0.5}) => (
  <g>
    {Array.from({length: 11}, (_, i) => {
      const w = 80 + rnd(i) * 70,
        h = 160 + rnd(i + 9) * 260,
        x = i * 100 - 20;
      return (
        <g key={i}>
          <rect x={x} y={y - h} width={w} height={h} fill="#2A0A14" />
          {Array.from({length: 6}, (_, q) => (rnd(i * 10 + q) > 0.55 ? <rect key={q} x={x + 14 + (q % 2) * 34} y={y - h + 24 + Math.floor(q / 2) * 46} width={16} height={22} fill="#FFC870" opacity={lights * (0.4 + rnd(q + i) * 0.6)} /> : null))}
        </g>
      );
    })}
  </g>
);
const Bed: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g>
    <rect x={x} y={y - 90} width={460} height={60} rx={12} fill="#6A2232" />
    <rect x={x} y={y - 140} width={30} height={140} fill="#3E1220" />
    <rect x={x + 430} y={y - 100} width={30} height={100} fill="#3E1220" />
    <ellipse cx={x + 80} cy={y - 100} rx={50} ry={18} fill="#E9DCC6" />
  </g>
);
const Lying: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g>
    <circle cx={x + 90} cy={y - 126} r={26} fill={C6.sil} />
    <path d={`M${x + 64} ${y - 132} Q${x + 66} ${y - 156} ${x + 90} ${y - 154} Q${x + 112} ${y - 154} ${x + 116} ${y - 132} Z`} fill="#F4EEE4" />
    <path d={`M${x + 110} ${y - 140} Q${x + 260} ${y - 170} ${x + 430} ${y - 120} L${x + 430} ${y - 96} L${x + 110} ${y - 100} Z`} fill="#8A2E3E" />
  </g>
);
const Zzz: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g>
    {[0, 1, 2].map((i) => {
      const u = (t * 0.5 + i / 3) % 1;
      return (
        <text key={i} x={x + u * 50} y={y - u * 120} fontFamily={F_COND} fontSize={30 + u * 26} fill={C6.gold} opacity={Math.sin(u * Math.PI)}>
          z
        </text>
      );
    })}
  </g>
);
const Season: React.FC<{x: number; y: number; kind: string; label: string; at: number; t: number}> = ({x, y, kind, label, at, t}) => {
  const u = k(t, at, at + 0.4);
  const icon: Record<string, React.ReactNode> = {
    snow: (
      <g stroke={C6.gold} strokeWidth={6} strokeLinecap="round">
        {[0, 60, 120].map((a) => (
          <line key={a} x1={-40} x2={40} y1={0} y2={0} transform={`rotate(${a})`} />
        ))}
      </g>
    ),
    sun: (
      <g>
        <circle r={22} fill={C6.gold} />
        {Array.from({length: 8}, (_, i) => (
          <line key={i} x1={32} x2={46} y1={0} y2={0} stroke={C6.gold} strokeWidth={6} strokeLinecap="round" transform={`rotate(${i * 45})`} />
        ))}
      </g>
    ),
    leaf: <path d="M-30 30 Q-34 -30 34 -34 Q32 30 -30 30 Z M-30 30 L20 -20" fill="none" stroke={C6.gold} strokeWidth={6} strokeLinejoin="round" />,
    flower: (
      <g>
        {Array.from({length: 6}, (_, i) => (
          <ellipse key={i} cx={0} cy={-24} rx={12} ry={20} fill="none" stroke={C6.gold} strokeWidth={5} transform={`rotate(${i * 60})`} />
        ))}
        <circle r={9} fill={C6.gold} />
      </g>
    ),
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${0.6 + u * 0.4})`} opacity={u}>
      <circle r={88} fill="rgba(30,8,14,0.7)" stroke={C6.gold} strokeWidth={4} />
      <circle r={88 + 18 * u} fill="none" stroke={C6.gold} strokeWidth={2} opacity={0.4} />
      {icon[kind]}
      <text y={140} textAnchor="middle" fontFamily={F_COND} fontSize={38} fill={C6.white} letterSpacing={2}>
        {label}
      </text>
    </g>
  );
};

/* ---------- scenes (t is absolute) ---------- */
type Scene = {from: number; to: number; draw: (t: number) => React.ReactNode};
const FLOOR = 1500;

const SCENES: Scene[] = [
  /* scrolling the phone for hours */
  {
    from: 0,
    to: 11.58,
    draw: (t) => (
      <Cam s={lerp(t, [0, 11.58], [1.0, 1.12])} x={lerp(t, [0, 11.58], [0, -40])}>
        <NightBg t={t} floorY={FLOOR} />
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <Window x={640} y={780} w={300} h={360} t={t} />
          <Lamp x={140} y={1240} on={0.9} />
          <Sofa x={260} y={FLOOR} />
          <Figure x={360} y={FLOOR - 40} h={520} j={POSE.sitPhone} t={t}>
            <Phone x={146} y={268} on={1} />
          </Figure>
          {[
            [5.0, 600, '!'],
            [7.12, 520, '?'],
            [8.64, 660, '?'],
          ].map(([at, x, ch], i) => {
            const u = k(t, at as number, (at as number) + 0.5);
            const fl = Math.sin(t * 1.5 + i) * 8;
            return (
              <g key={i} opacity={u} transform={`translate(${x} ${1000 - u * 80 + fl - i * 60})`}>
                <rect x={-60} y={-44} width={120} height={84} rx={18} fill="rgba(30,8,14,0.7)" stroke={C6.gold} strokeWidth={3} />
                <path d="M-14 40 L0 58 L14 40" fill="rgba(30,8,14,0.7)" stroke={C6.gold} strokeWidth={3} />
                <text y={18} textAnchor="middle" fontFamily={F_COND} fontSize={52} fill={C6.gold}>
                  {ch}
                </text>
              </g>
            );
          })}
        </svg>
      </Cam>
    ),
  },
  /* what does my own heart need? */
  {
    from: 11.58,
    to: 17.52,
    draw: (t) => (
      <Cam s={lerp(t, [11.58, 17.52], [1.15, 1.45])} x={lerp(t, [11.58, 17.52], [40, 160])} y={lerp(t, [11.58, 17.52], [-60, -260])}>
        <NightBg t={t} floorY={FLOOR} />
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <Window x={640} y={780} w={300} h={360} t={t} />
          <Sofa x={260} y={FLOOR} />
          <Figure x={360} y={FLOOR - 40} h={520} j={mixPose(POSE.sitPhone, POSE.sitSlump, k(t, 11.6, 13))} t={t}>
            <Phone x={146} y={268} on={1 - k(t, 11.6, 12.6)} />
          </Figure>
          <Heart x={430} y={1210} s={30} dashed op={k(t, 13.9, 14.5)} />
          <text x={430} y={1132} textAnchor="middle" fontFamily={F_COND} fontSize={54} fill={C6.gold} opacity={k(t, 15.3, 15.8) * (0.6 + 0.4 * Math.sin(t * 4))}>
            ?
          </text>
        </svg>
      </Cam>
    ),
  },
  /* angry / disappointed / empty */
  {
    from: 17.52,
    to: 25.68,
    draw: (t) => {
      const sad = k(t, 19.2, 19.8);
      return (
        <Cam s={lerp(t, [17.52, 25.68], [1.0, 1.1])}>
          <NightBg t={t} floorY={FLOOR} moon={{x: 820, y: 820, r: 40}} />
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            <City y={FLOOR} t={t} lights={0.4} />
            <Figure x={540} y={FLOOR} h={600} j={mixPose(POSE.stand, POSE.slump, sad)} t={t} />
            {t < 19.4 && <Rings x={540 + 14} y={FLOOR - 560} t={t} color="#E8643A" n={3} max={200} />}
            {t >= 19.24 &&
              t < 21.2 &&
              Array.from({length: 30}, (_, i) => {
                const y = ((rnd(i) * 700 + t * 600) % 700) + 780;
                return <line key={i} x1={300 + rnd(i + 5) * 480} x2={296 + rnd(i + 5) * 480} y1={y} y2={y + 34} stroke="#C9B8D8" strokeWidth={3} opacity={0.5 * k(t, 19.24, 19.6)} />;
              })}
            {t >= 21.04 && <Heart x={548} y={FLOOR - 410} s={30} dashed op={k(t, 21.04, 21.4)} />}
            {(
              [
                [22.92, 250, 1180, '⌂'],
                [23.2, 830, 1180, '★'],
                [23.5, 540, 860, '♦'],
              ] as [number, number, number, string][]
            ).map(([at, x, y, ch]) => (
              <text key={ch} x={x} y={y} textAnchor="middle" fontSize={70} fill={C6.gold} opacity={k(t, at, at + 0.4) * 0.8}>
                {ch}
              </text>
            ))}
          </svg>
        </Cam>
      );
    },
  },
  /* sleep / walk out / entertainment ... and it comes back */
  {
    from: 25.68,
    to: 34.72,
    draw: (t) => {
      const pan = lerp(t, [25.68, 27.7, 28.6, 29.0, 30.0, 34.72], [0, 0, -1080, -1080, -2160, -2160]);
      const dim = 1 - k(t, 30.66, 31.6) * 0.65;
      return (
        <AbsoluteFill>
          <NightBg t={t} floorY={FLOOR} />
          <div style={{position: 'absolute', left: pan, top: 0, width: 3240, height: 1920, filter: `brightness(${dim})`}}>
            <svg width={3240} height={1920} style={{position: 'absolute'}}>
              {/* bed */}
              <Window x={660} y={760} w={260} h={320} t={t} />
              <Bed x={300} y={FLOOR} />
              <Lying x={300} y={FLOOR} />
              <Zzz x={420} y={FLOOR - 190} t={t} />
              {/* walk out */}
              <g transform="translate(1080 0)">
                <City y={FLOOR} t={t} lights={0.8} />
                <Figure x={340 + (t - 27) * 60} y={FLOOR} h={560} j={walkPose(t * 6)} t={t} />
              </g>
              {/* tv */}
              <g transform="translate(2160 0)">
                <rect x={580} y={1010} width={360} height={220} rx={10} fill="#1A060C" stroke="#3E1220" strokeWidth={10} />
                <rect x={594} y={1024} width={332} height={192} fill="#9FC6E8" opacity={0.25 + 0.2 * Math.abs(Math.sin(t * 9))} />
                <path d="M600 1230 L180 1500 L940 1500 Z" fill="#9FC6E8" opacity={0.07 + 0.05 * Math.abs(Math.sin(t * 9))} />
                <rect x={740} y={1230} width={40} height={270} fill={C6.sil} />
                <Sofa x={120} y={FLOOR} />
                <Figure x={200} y={FLOOR - 40} h={520} j={POSE.sit} t={t} />
              </g>
            </svg>
          </div>
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            {t > 32.4 && (
              <g opacity={k(t, 32.6, 33.4)} transform={`translate(${380 + Math.sin(t) * 10} 1000)`}>
                {Array.from({length: 7}, (_, i) => (
                  <circle key={i} cx={i * 40 - 20 + Math.sin(t * 2 + i) * 6} cy={Math.cos(i * 1.3) * 22} r={46 + (i % 3) * 10} fill="#2A1520" opacity={0.9} />
                ))}
              </g>
            )}
          </svg>
        </AbsoluteFill>
      );
    },
  },
  /* the body needs rest, the heart needs something too */
  {
    from: 34.72,
    to: 41.72,
    draw: (t) => {
      const calm = k(t, 40.2, 41.4);
      return (
        <Cam s={lerp(t, [34.72, 41.72], [1.0, 1.08])}>
          <NightBg t={t} floorY={FLOOR} />
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            <Figure x={330} y={FLOOR} h={620} j={POSE.stand} t={t} glow={calm} />
            {/* battery = body */}
            <g transform="translate(640 860)" opacity={k(t, 34.9, 35.4)}>
              <rect x={0} y={0} width={110} height={220} rx={16} fill="none" stroke={C6.gold} strokeWidth={5} />
              <rect x={35} y={-16} width={40} height={16} rx={4} fill={C6.gold} />
              <rect x={10} y={10 + 200 * (1 - k(t, 35.2, 37.8))} width={90} height={200 * k(t, 35.2, 37.8)} rx={8} fill={C6.gold} opacity={0.85} />
              <text x={55} y={270} textAnchor="middle" fontFamily={F_COND} fontSize={36} fill={C6.white}>
                BADAN
              </text>
            </g>
            {/* capsule meter = heart */}
            <g transform="translate(820 860)" opacity={k(t, 38.48, 38.9)}>
              <rect x={0} y={0} width={110} height={220} rx={55} fill="rgba(30,8,14,0.6)" stroke={C6.gold} strokeWidth={5} />
              <rect x={12} y={12 + 196 * (1 - (0.15 + calm * 0.85))} width={86} height={196 * (0.15 + calm * 0.85)} rx={43} fill="#E46A5A" opacity={0.9} />
              <text x={55} y={270} textAnchor="middle" fontFamily={F_COND} fontSize={36} fill={C6.white}>
                HATI
              </text>
            </g>
            <Heart x={334} y={FLOOR - 430} s={26} fill={calm} op={k(t, 38.5, 39)} />
          </svg>
        </Cam>
      );
    },
  },
  /* the Quran — to be understood: message, lesson, reminder */
  {
    from: 41.72,
    to: 54.46,
    draw: (t) => (
      <Cam s={lerp(t, [41.72, 54.46], [1.05, 1.22])} y={lerp(t, [41.72, 54.46], [0, -120])}>
        <NightBg t={t} floorY={FLOOR} glow={0.4 + k(t, 44.5, 45.5) * 0.6} />
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          {Array.from({length: 9}, (_, i) => (
            <path key={i} d={`M540 1240 L${540 + Math.cos(-Math.PI / 2 + (i - 4) * 0.22) * 700} ${1240 + Math.sin(-Math.PI / 2 + (i - 4) * 0.22) * 700} L${540 + Math.cos(-Math.PI / 2 + (i - 4) * 0.22 + 0.06) * 700} ${1240 + Math.sin(-Math.PI / 2 + (i - 4) * 0.22 + 0.06) * 700} Z`} fill="#FFD58A" opacity={k(t, 44.5, 45.6) * (0.08 + 0.04 * Math.sin(t * 1.2 + i))} />
          ))}
          <Figure x={400} y={FLOOR - 10} h={560} j={POSE.read} t={t}>
            <Book x={156} y={296} w={52} glow={0.5 + k(t, 44.5, 45.5) * 0.5} />
          </Figure>
        </svg>
        <Pill x={250} y={990} text="MESEJ" at={46.26} t={t} size={40} />
        <Pill x={830} y={1060} text="PENGAJARAN" at={48.04} t={t} size={40} />
        <Pill x={540} y={860} text="PERINGATAN" at={49.14} t={t} size={40} solid />
      </Cam>
    ),
  },
  /* rushing to finish vs stopping to think */
  {
    from: 54.46,
    to: 64.24,
    draw: (t) => {
      const prog = k(t, 55.96, 58.1);
      const stop = t > 58.16;
      return (
        <Cam s={lerp(t, [54.46, 64.24], [1.0, 1.15])} y={lerp(t, [54.46, 64.24], [0, -80])}>
          <NightBg t={t} floorY={FLOOR} moon={{x: 840, y: 840, r: 38}} />
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            <g transform="translate(190 820)">
              <text x={0} y={-20} fontFamily={F_COND} fontSize={34} fill={C6.white} letterSpacing={2}>
                BACAAN
              </text>
              <rect x={0} y={0} width={700} height={34} rx={17} fill="rgba(30,8,14,0.7)" stroke={C6.gold} strokeWidth={3} />
              <rect x={6} y={6} width={688 * prog * (stop ? 1 : 1)} height={22} rx={11} fill={C6.gold} />
              <text x={700} y={-20} textAnchor="end" fontFamily={F_COND} fontSize={34} fill={C6.gold}>
                {Math.round(prog * 30)}/30
              </text>
              {stop && (
                <g transform="translate(350 110)" opacity={k(t, 58.2, 58.6)}>
                  <circle r={48} fill="rgba(30,8,14,0.7)" stroke={C6.gold} strokeWidth={4} />
                  <rect x={-18} y={-22} width={12} height={44} fill={C6.gold} />
                  <rect x={6} y={-22} width={12} height={44} fill={C6.gold} />
                </g>
              )}
            </g>
            <Figure x={420} y={FLOOR} h={560} j={POSE.read} t={t}>
              <Book x={156} y={296} w={52} glow={0.4} />
            </Figure>
            {t > 59.6 && <Rings x={455} y={FLOOR - 420} t={t} n={3} max={240} />}
          </svg>
        </Cam>
      );
    },
  },
  /* the book: Tadabbur 30 */
  {
    from: 64.24,
    to: 75.62,
    draw: (t) => {
      const u = k(t, 64.3, 65.6);
      const fl = Math.sin(t * 1.3) * 10;
      return (
        <Cam s={lerp(t, [64.24, 75.62], [1.0, 1.06])}>
          <NightBg t={t} floorY={1700} glow={0.9} />
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            {Array.from({length: 7}, (_, i) => (
              <path key={i} d={`M540 600 L${380 + i * 54} 1700 L${410 + i * 54} 1700 Z`} fill="#FFD58A" opacity={0.05 * u} />
            ))}
          </svg>
          <div style={{position: 'absolute', left: 540 - 230, top: 640 + (1 - u) * 120 + fl, width: 460, opacity: u, filter: `drop-shadow(0 0 ${40 * u}px rgba(242,195,90,0.45)) drop-shadow(0 30px 30px rgba(0,0,0,0.6))`, transform: `rotate(${Math.sin(t * 0.7) * 1.5}deg)`}}>
            <Img src={staticFile('tadabbur/cover.png')} style={{width: 460}} />
          </div>
          <Pill x={330} y={1400} text="30 JUZUK" at={69.28} t={t} size={46} solid />
          <Pill x={750} y={1400} text="114 SURAH" at={70.02} t={t} size={46} solid />
        </Cam>
      );
    },
  },
  /* inside: guidance, 99 names, the Prophet & emotions */
  {
    from: 75.62,
    to: 82.84,
    draw: (t) => (
      <Cam s={lerp(t, [75.62, 82.84], [1.0, 1.1])} y={lerp(t, [75.62, 82.84], [0, -40])}>
        <NightBg t={t} floorY={1760} glow={0.8} />
        <div style={{position: 'absolute', left: 60, top: 640, width: 960, filter: 'drop-shadow(0 0 40px rgba(242,195,90,0.35)) drop-shadow(0 26px 26px rgba(0,0,0,0.6))', opacity: k(t, 75.62, 76.2)}}>
          <Img src={staticFile('tadabbur/spread.png')} style={{width: 960}} />
        </div>
        <Pill x={540} y={1400} text="HIDAYAH & TAKWA" at={75.62} t={t} size={40} />
        <Pill x={540} y={1490} text="99 ASMAUL HUSNA" at={77.54} t={t} size={40} />
        <Pill x={540} y={1580} text="KISAH NABI MUHAMMAD ﷺ KAWAL EMOSI" at={79.46} t={t} size={36} solid />
      </Cam>
    ),
  },
  /* the 4 seasons of emotion */
  {
    from: 82.84,
    to: 89.2,
    draw: (t) => (
      <Cam s={lerp(t, [82.84, 89.2], [1.04, 1.0])}>
        <NightBg t={t} floorY={1760} />
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <circle cx={540} cy={1140} r={330} fill="none" stroke={C6.gold} strokeWidth={2} opacity={0.35 * k(t, 82.9, 83.5)} strokeDasharray="6 10" transform={`rotate(${t * 6} 540 1140)`} />
          <Season x={340} y={930} kind="snow" label="SEJUK" at={85.44} t={t} />
          <Season x={740} y={930} kind="sun" label="PANAS" at={86.02} t={t} />
          <Season x={340} y={1290} kind="leaf" label="LURUH" at={86.68} t={t} />
          <Season x={740} y={1290} kind="flower" label="BUNGA" at={87.22} t={t} />
          <text x={540} y={1150} textAnchor="middle" fontFamily={F_COND} fontSize={64} fill={C6.gold} opacity={k(t, 83.2, 83.8)}>
            4
          </text>
        </svg>
      </Cam>
    ),
  },
  /* easy language, for everyone */
  {
    from: 89.2,
    to: 92.18,
    draw: (t) => (
      <Cam s={lerp(t, [89.2, 92.18], [1.0, 1.06])}>
        <NightBg t={t} floorY={1700} glow={0.7} />
        <div style={{position: 'absolute', left: 120, top: 760, width: 420, filter: 'drop-shadow(0 0 30px rgba(242,195,90,0.4))', transform: `rotate(-4deg) translateY(${Math.sin(t) * 6}px)`}}>
          <Img src={staticFile('tadabbur/cover.png')} style={{width: 420}} />
        </div>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <Figure x={800} y={1520} h={560} j={POSE.read} t={t} flip>
            <Book x={156} y={296} w={52} glow={0.6} />
          </Figure>
        </svg>
        <Pill x={540} y={1600} text="SESUAI UNTUK ORANG AWAM" at={89.7} t={t} size={40} solid />
      </Cam>
    ),
  },
  /* two special gifts */
  {
    from: 92.18,
    to: 99.64,
    draw: (t) => {
      const open = k(t, 93.5, 94.3);
      const sig = k(t, 95.0, 96.6);
      return (
        <Cam s={lerp(t, [92.18, 99.64], [1.0, 1.06])}>
          <NightBg t={t} floorY={1760} glow={0.6} />
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            {[300, 780].map((x, i) => (
              <g key={x} transform={`translate(${x} 1000)`} opacity={k(t, 92.4 + i * 0.3, 92.9 + i * 0.3)}>
                <circle r={170} fill="url(#warmGlow)" opacity={open} />
                <rect x={-120} y={-90} width={240} height={190} rx={10} fill="rgba(30,8,14,0.85)" stroke={C6.gold} strokeWidth={5} />
                <rect x={-12} y={-90} width={24} height={190} fill={C6.gold} />
                <g transform={`translate(0 ${-90 - open * 60}) rotate(${(i ? 1 : -1) * open * 18})`}>
                  <rect x={-134} y={-40} width={268} height={44} rx={8} fill="rgba(30,8,14,0.9)" stroke={C6.gold} strokeWidth={5} />
                  <path d="M0 -40 C-40 -100 -80 -60 -10 -42 M0 -40 C40 -100 80 -60 10 -42" fill="none" stroke={C6.gold} strokeWidth={6} />
                </g>
                {i === 0 && <path d="M-80 40 C-50 -30 -30 60 0 0 C20 -40 40 50 80 -10" fill="none" stroke={C6.gold} strokeWidth={6} strokeLinecap="round" strokeDasharray={300} strokeDashoffset={300 * (1 - sig)} transform="translate(0 -230)" />}
                {i === 1 && (
                  <g transform="translate(0 -230)" opacity={k(t, 96.0, 96.4)}>
                    <rect x={-90} y={-56} width={180} height={112} rx={12} fill="none" stroke={C6.gold} strokeWidth={5} />
                    <path d="M-18 -26 L28 0 L-18 26 Z" fill={C6.gold} />
                  </g>
                )}
              </g>
            ))}
          </svg>
          <Pill x={300} y={1180} text="TANDA TANGAN PENULIS" at={94.84} t={t} size={34} />
          <Pill x={780} y={1180} text="KELAS TADABBUR JUZUK 1–30" at={96.0} t={t} size={34} />
          <Pill x={780} y={1260} text="PERCUMA" at={97.18} t={t} size={34} solid />
        </Cam>
      );
    },
  },
  /* we can't control everything — but we can start with one thing */
  {
    from: 99.64,
    to: 109.88,
    draw: (t) => {
      const star = k(t, 103.5, 104.4);
      return (
        <Cam s={lerp(t, [99.64, 109.88], [1.15, 1.0])} y={lerp(t, [99.64, 109.88], [-60, 0])}>
          <NightBg t={t} floorY={1600} moon={{x: 700, y: 860, r: 110}} />
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            <path d="M-50 1640 Q540 1360 1130 1640 L1130 1920 L-50 1920 Z" fill="#14050A" />
            <ellipse cx={540} cy={1500} rx={360} ry={90} fill="#E46A5A" opacity={0.12} />
            <g transform="translate(440 1496)">
              <Figure x={0} y={0} h={420} j={POSE.hug} t={t} glow={k(t, 106.06, 107)} />
            </g>
            <g transform={`translate(300 820) scale(${0.6 + star})`} opacity={0.2 + star * 0.8}>
              <circle r={36} fill="url(#warmGlow)" />
              <path d="M0 -22 L6 -6 L22 0 L6 6 L0 22 L-6 6 L-22 0 L-6 -6 Z" fill={C6.gold} />
            </g>
          </svg>
        </Cam>
      );
    },
  },
  /* the answer has long been in the Quran */
  {
    from: 109.88,
    to: TADABBUR6_S + 1,
    draw: (t) => {
      const lit = k(t, 110.0, 111.2);
      return (
        <Cam s={lerp(t, [109.88, 115.23], [1.25, 1.0])} y={lerp(t, [109.88, 115.23], [-120, 0])}>
          <NightBg t={t} floorY={1640} />
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            <rect x={150} y={700} width={780} height={940} fill="#2A0A14" />
            <path d="M120 720 L540 520 L960 720 Z" fill="#22080F" />
            <path d="M330 1360 L210 1640 L870 1640 L750 1360 Z" fill="#FFD58A" opacity={0.12 * lit} />
            <Window x={330} y={960} w={420} h={400} t={t} lit={lit} moon={false} />
            <g opacity={lit}>
              <Figure x={470} y={1356} h={300} j={POSE.read} t={t}>
                <Book x={156} y={296} w={52} glow={0.8} />
              </Figure>
              <Figure x={620} y={1356} h={290} j={POSE.sit} t={t} flip hijab />
            </g>
            <Heart x={540} y={880} s={26} fill={k(t, 111.5, 112.5)} op={k(t, 111.5, 112.2)} />
          </svg>
          <div style={{position: 'absolute', left: 820, top: 1450, width: 170, opacity: k(t, 112.8, 113.4), transform: 'rotate(6deg)', filter: 'drop-shadow(0 0 20px rgba(242,195,90,0.45))'}}>
            <Img src={staticFile('tadabbur/cover.png')} style={{width: 170}} />
          </div>
        </Cam>
      );
    },
  },
];

const XF = 0.35; // crossfade half-length

export const Tadabbur6Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  return (
    <AbsoluteFill style={{background: C6.bgLow}}>
      {SCENES.map((s, i) => {
        if (t < s.from - XF || t > s.to + XF) return null;
        const a = i === 0 ? 1 : clamp01((t - (s.from - XF)) / (2 * XF));
        const b = i === SCENES.length - 1 ? 1 : clamp01((s.to + XF - t) / (2 * XF));
        return (
          <AbsoluteFill key={i} style={{opacity: Math.min(a, b)}}>
            {s.draw(t)}
          </AbsoluteFill>
        );
      })}
      <Vignette />
      <Captions6 words={words} emph={EMPH} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <AbsoluteFill style={{background: '#000', opacity: clamp01(1 - t / 0.5)}} />
      <Audio src={staticFile('tadabbur/voice.mp3')} />
    </AbsoluteFill>
  );
};
