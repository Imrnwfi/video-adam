// Thick-outline 2D cartoon cast for the Lyshineo video (our own characters).
import React from 'react';

export const OL = '#1B1B1F';
export const SW = 9;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* outlined tube: dark wide stroke under a coloured stroke */
export const Tube: React.FC<{d: string; w: number; col: string}> = ({d, w, col}) => (
  <>
    <path d={d} stroke={OL} strokeWidth={w + SW * 2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </>
);

const blink = (t: number, seed = 0) => {
  const p = (t + seed) % 3.3;
  return p < 0.12 ? 0.1 : 1;
};

/* simple cartoon eye */
export const Eye: React.FC<{x: number; y: number; rx?: number; ry?: number; px?: number; py?: number; lid?: number; t: number; seed?: number; pr?: number}> = ({x, y, rx = 26, ry = 32, px = 0, py = 0, lid = 1, t, seed = 0, pr}) => {
  const k = Math.min(lid, blink(t, seed));
  return (
    <g transform={`translate(${x},${y}) scale(1,${k})`}>
      <ellipse rx={rx} ry={ry} fill="#fff" stroke={OL} strokeWidth={6} />
      <circle cx={px} cy={py} r={pr ?? rx * 0.5} fill={OL} />
      <circle cx={px + rx * 0.18} cy={py - ry * 0.22} r={rx * 0.16} fill="#fff" />
    </g>
  );
};

export const Mouth: React.FC<{x: number; y: number; open: number; w?: number; smile?: number}> = ({x, y, open, w = 40, smile = 0}) =>
  open > 0.08 ? (
    <g transform={`translate(${x},${y})`}>
      <path d={`M${-w},0 Q0,${-smile * 10} ${w},0 Q${w * 0.8},${open * 60} 0,${open * 70} Q${-w * 0.8},${open * 60} ${-w},0 Z`} fill="#7A1E26" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
      <ellipse cx={0} cy={open * 48} rx={w * 0.45} ry={open * 14} fill="#F07A8A" />
    </g>
  ) : (
    <path d={`M${x - w},${y} Q${x},${y + smile * 26} ${x + w},${y}`} stroke={OL} strokeWidth={7} fill="none" strokeLinecap="round" />
  );

export const talkOpen = (t: number, talk: boolean, base = 0) => (talk ? 0.25 + Math.abs(Math.sin(t * 17)) * 0.6 : base);

/* ---------------- Mandor Tulang: a bone foreman with a hard hat ---------------- */
export const Mandor: React.FC<{x: number; y: number; s?: number; t: number; expr?: 'cry' | 'shout' | 'happy'; talk?: boolean; arms?: 'up' | 'down' | 'walkie' | 'thumb'; flip?: boolean}> = ({x, y, s = 1, t, expr = 'shout', talk = false, arms = 'down', flip}) => {
  const bone = '#F6EEDB';
  const knobs = [
    [-80, -120],
    [80, -120],
    [-80, -556],
    [80, -556],
  ];
  const wob = arms === 'up' ? Math.sin(t * 14) * 14 : 0;
  const armR =
    arms === 'up' ? `M62,-420 Q140,-500 ${150 + wob},-${620 + wob}` : arms === 'walkie' ? 'M62,-420 Q150,-380 96,-470' : arms === 'thumb' ? 'M62,-420 Q160,-380 170,-470' : 'M62,-420 Q120,-340 120,-250';
  const armL = arms === 'up' ? `M-62,-420 Q-140,-500 ${-150 - wob},-${620 - wob}` : 'M-62,-420 Q-120,-340 -118,-250';
  const handR: [number, number] = arms === 'up' ? [150 + wob, -620 - wob] : arms === 'walkie' ? [96, -470] : arms === 'thumb' ? [170, -470] : [120, -250];
  const handL: [number, number] = arms === 'up' ? [-150 - wob, -620 + wob] : [-118, -250];
  const open = expr === 'cry' ? 0.5 + Math.abs(Math.sin(t * 9)) * 0.35 : talkOpen(t, talk, expr === 'happy' ? 0 : 0.05);
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <ellipse cx={0} cy={0} rx={140} ry={22} fill="#000" opacity={0.18} />
      <Tube d="M-38,-110 L-44,-24" w={30} col={bone} />
      <Tube d="M38,-110 L44,-24" w={30} col={bone} />
      <path d="M-100,-8 Q-100,-46 -50,-46 L-20,-46 L-20,-4 Z" fill="#7A4A26" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M100,-8 Q100,-46 50,-46 L20,-46 L20,-4 Z" fill="#7A4A26" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      <Tube d={armL} w={26} col={bone} />
      {/* bone body: outline pass then fill pass */}
      <g fill={OL}>
        <rect x={-64} y={-570} width={128} height={480} rx={30} />
        {knobs.map(([kx, ky], i) => (
          <circle key={i} cx={kx} cy={ky} r={58} />
        ))}
      </g>
      <g fill={bone}>
        <rect x={-55} y={-561} width={110} height={462} rx={26} />
        {knobs.map(([kx, ky], i) => (
          <circle key={i} cx={kx} cy={ky} r={49} />
        ))}
      </g>
      {/* safety vest */}
      <g>
        <path d="M-68,-318 L68,-318 L72,-176 Q0,-160 -72,-176 Z" fill="#FF7A1A" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
        <rect x={-70} y={-270} width={140} height={22} fill="#FFE45A" stroke={OL} strokeWidth={5} />
        <path d="M0,-318 L0,-170" stroke={OL} strokeWidth={5} />
      </g>
            {/* towel */}
      <path d="M-70,-486 Q0,-456 70,-486 L72,-454 Q0,-424 -72,-454 Z" fill="#7ED0F0" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
      <path d="M40,-460 L60,-380 L86,-392 L66,-470 Z" fill="#7ED0F0" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
      {/* face */}
      {expr === 'cry' ? (
        <>
          <path d="M-56,-424 Q-32,-404 -8,-424" stroke={OL} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M8,-424 Q32,-404 56,-424" stroke={OL} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M-60,-456 L-14,-446 M14,-446 L60,-456" stroke={OL} strokeWidth={9} strokeLinecap="round" />
          {[0, 1].map((i) => {
            const sx = i ? 1 : -1;
            return (
              <g key={i}>
                {[0, 1, 2, 3].map((n) => {
                  const u = (t * 2.2 + n / 4) % 1;
                  return <ellipse key={n} cx={sx * (34 + u * 150)} cy={-418 - Math.sin(u * Math.PI) * 60 + u * 120} rx={10} ry={14} fill="#7CC8FF" stroke={OL} strokeWidth={3} opacity={1 - u * 0.4} />;
                })}
              </g>
            );
          })}
        </>
      ) : (
        <>
          <Eye x={-30} y={-424} t={t} px={4} py={expr === 'happy' ? -2 : 4} lid={expr === 'happy' ? 0.7 : 1} />
          <Eye x={30} y={-424} t={t} px={4} py={expr === 'happy' ? -2 : 4} lid={expr === 'happy' ? 0.7 : 1} />
          {expr === 'shout' ? <path d="M-62,-470 L-10,-454 M10,-454 L62,-470" stroke={OL} strokeWidth={10} strokeLinecap="round" /> : <path d="M-58,-470 Q-34,-482 -10,-470 M10,-470 Q34,-482 58,-470" stroke={OL} strokeWidth={8} fill="none" strokeLinecap="round" />}
        </>
      )}
      <Mouth x={0} y={-360} open={open} w={34} smile={expr === 'happy' ? 1 : -0.4} />
      {/* hard hat */}
      <path d="M-78,-606 Q-78,-694 0,-698 Q78,-694 78,-606 Z" fill="#FFC928" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M-14,-694 L-14,-610 L14,-610 L14,-694" fill="#FFE27A" stroke={OL} strokeWidth={6} />
      <rect x={-98} y={-614} width={196} height={26} rx={12} fill="#FFB400" stroke={OL} strokeWidth={SW} />
      <Tube d={armR} w={26} col={bone} />
      <circle cx={handL[0]} cy={handL[1]} r={26} fill="#fff" stroke={OL} strokeWidth={SW} />
      {arms === 'walkie' && (
        <g transform={`translate(${handR[0] - 10},${handR[1] - 70}) rotate(-12)`}>
          <rect x={10} y={-70} width={10} height={60} fill={OL} />
          <rect x={-30} y={-20} width={60} height={110} rx={12} fill="#2E3440" stroke={OL} strokeWidth={SW} />
          <rect x={-18} y={-6} width={36} height={30} rx={4} fill="#9BE37A" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={-18} y={36 + i * 14} width={36} height={6} rx={3} fill="#5A6270" />
          ))}
          <circle cx={0} cy={-60} r={8} fill="#FF4A3A" opacity={(t * 4) % 1 < 0.5 ? 1 : 0.3} />
        </g>
      )}
      <circle cx={handR[0]} cy={handR[1]} r={26} fill="#fff" stroke={OL} strokeWidth={SW} />
      {arms === 'thumb' && <rect x={handR[0] - 9} y={handR[1] - 62} width={18} height={44} rx={9} fill="#fff" stroke={OL} strokeWidth={7} />}
    </g>
  );
};

/* ---------------- Rayyan: picky-eater boy ---------------- */
export const Rayyan: React.FC<{x: number; y: number; s?: number; t: number; expr?: 'whiny' | 'happy' | 'chew'; talk?: boolean; push?: number; flip?: boolean}> = ({x, y, s = 1, t, expr = 'whiny', talk = false, push = 0, flip}) => {
  const skin = '#E9B48A';
  const open = talkOpen(t, talk);
  const bob = expr === 'chew' ? Math.abs(Math.sin(t * 9)) * 6 : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      {/* body (t-shirt) */}
      <path d="M-120,0 L-110,-220 Q-100,-270 -40,-280 L40,-280 Q100,-270 110,-220 L120,0 Z" fill="#FF8A2B" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M-60,-150 L60,-150" stroke="#FFB067" strokeWidth={22} strokeLinecap="round" />
      {/* arms pushing forward */}
      <Tube d={`M95,-230 Q${150 + push * 60},-170 ${170 + push * 110},-${120 - push * 10}`} w={34} col={skin} />
      <Tube d={`M-95,-230 Q${-130 + push * 70},-150 ${-60 + push * 160},-${110}`} w={34} col={skin} />
      {/* head */}
      <g transform={`translate(0,${-bob})`}>
        <circle cx={-118} cy={-410} r={30} fill={skin} stroke={OL} strokeWidth={SW} />
        <circle cx={118} cy={-410} r={30} fill={skin} stroke={OL} strokeWidth={SW} />
        <circle cx={0} cy={-410} r={120} fill={skin} stroke={OL} strokeWidth={SW} />
        <path d="M-122,-430 Q-130,-540 -30,-540 Q-10,-575 20,-545 Q60,-575 70,-535 Q128,-530 122,-430 Q90,-490 30,-480 Q-30,-500 -70,-470 Q-100,-470 -122,-430 Z" fill="#2A1A12" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
        {expr === 'whiny' ? (
          <>
            <Eye x={-42} y={-410} t={t} rx={22} ry={26} lid={0.55} py={6} />
            <Eye x={42} y={-410} t={t} rx={22} ry={26} lid={0.55} py={6} />
            <path d="M-70,-452 L-20,-440 M20,-440 L70,-452" stroke={OL} strokeWidth={8} strokeLinecap="round" />
            <path d="M-30,-340 Q0,-358 30,-340" stroke={OL} strokeWidth={7} fill="none" strokeLinecap="round" />
            {open > 0 && <ellipse cx={0} cy={-338} rx={22} ry={open * 22} fill="#7A1E26" stroke={OL} strokeWidth={6} />}
          </>
        ) : (
          <>
            <Eye x={-42} y={-412} t={t} rx={22} ry={26} lid={expr === 'chew' ? 0.25 : 0.9} />
            <Eye x={42} y={-412} t={t} rx={22} ry={26} lid={expr === 'chew' ? 0.25 : 0.9} />
            <Mouth x={0} y={-350} open={expr === 'chew' ? 0.25 + Math.abs(Math.sin(t * 9)) * 0.2 : open} w={36} smile={1} />
          </>
        )}
        <ellipse cx={-72} cy={-370} rx={20} ry={12} fill="#F28C8C" opacity={0.7} />
        <ellipse cx={72} cy={-370} rx={20} ry={12} fill="#F28C8C" opacity={0.7} />
        {expr === 'chew' && (
          <g transform={`translate(30,-330) rotate(${-15 + Math.sin(t * 9) * 6})`}>
            <rect x={-10} y={-12} width={120} height={24} rx={12} fill="#FFF6E0" stroke={OL} strokeWidth={6} />
            <circle cx={112} cy={-12} r={16} fill="#FFF6E0" stroke={OL} strokeWidth={6} />
            <circle cx={112} cy={12} r={16} fill="#FFF6E0" stroke={OL} strokeWidth={6} />
          </g>
        )}
      </g>
    </g>
  );
};

/* ---------------- Mak Lina: mum in tudung + baju kurung ---------------- */
export const MakLina: React.FC<{x: number; y: number; s?: number; t: number; expr?: 'annoyed' | 'surprised' | 'nod'; talk?: boolean; flip?: boolean; hips?: boolean}> = ({x, y, s = 1, t, expr = 'annoyed', talk = false, flip, hips = true}) => {
  const skin = '#E2A77E';
  const open = expr === 'surprised' && !talk ? 0.5 : talkOpen(t, talk);
  const nod = expr === 'nod' ? Math.sin(t * 6) * 5 : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <ellipse cx={0} cy={0} rx={150} ry={22} fill="#000" opacity={0.18} />
      {/* kain */}
      <path d="M-120,-10 L-100,-330 L100,-330 L120,-10 Z" fill="#B0407A" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      {/* arms on hips */}
      {hips ? (
        <>
          <Tube d="M-110,-560 Q-200,-470 -120,-400" w={44} col="#F28AB8" />
          <Tube d="M110,-560 Q200,-470 120,-400" w={44} col="#F28AB8" />
        </>
      ) : (
        <>
          <Tube d="M-110,-560 Q-150,-470 -140,-380" w={44} col="#F28AB8" />
          <Tube d="M110,-560 Q150,-470 140,-380" w={44} col="#F28AB8" />
        </>
      )}
      {/* baju */}
      <path d="M-130,-300 L-120,-560 Q-100,-640 0,-640 Q100,-640 120,-560 L130,-300 Q0,-270 -130,-300 Z" fill="#F28AB8" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      {/* tudung */}
      <g transform={`rotate(${nod} 0 -700)`}>
        <path d="M-150,-560 Q-170,-700 -120,-790 Q0,-880 120,-790 Q170,-700 150,-560 Q0,-520 -150,-560 Z" fill="#7B4FC4" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
        <ellipse cx={0} cy={-720} rx={86} ry={98} fill={skin} stroke={OL} strokeWidth={SW} />
        <path d="M-92,-740 Q-90,-830 0,-830 Q90,-830 92,-740 Q0,-790 -92,-740 Z" fill="#7B4FC4" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
        {expr === 'surprised' ? (
          <>
            <Eye x={-34} y={-726} t={t} rx={22} ry={30} pr={7} />
            <Eye x={34} y={-726} t={t} rx={22} ry={30} pr={7} />
            <path d="M-60,-774 Q-36,-790 -14,-776 M14,-776 Q36,-790 60,-774" stroke={OL} strokeWidth={7} fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <Eye x={-34} y={-724} t={t} rx={20} ry={24} lid={expr === 'nod' ? 0.6 : 0.75} px={expr === 'annoyed' ? 4 : 0} />
            <Eye x={34} y={-724} t={t} rx={20} ry={24} lid={expr === 'nod' ? 0.6 : 0.75} px={expr === 'annoyed' ? 4 : 0} />
            {expr === 'annoyed' ? <path d="M-60,-764 L-14,-750 M14,-750 L60,-764" stroke={OL} strokeWidth={8} strokeLinecap="round" /> : <path d="M-58,-764 Q-36,-774 -14,-764 M14,-764 Q36,-774 58,-764" stroke={OL} strokeWidth={7} fill="none" strokeLinecap="round" />}
          </>
        )}
        <Mouth x={0} y={-668} open={open} w={26} smile={expr === 'nod' ? 1 : expr === 'annoyed' ? -0.6 : 0} />
        <ellipse cx={-56} cy={-686} rx={16} ry={10} fill="#E8788A" opacity={0.6} />
        <ellipse cx={56} cy={-686} rx={16} ry={10} fill="#E8788A" opacity={0.6} />
      </g>
    </g>
  );
};

/* ---------------- Doktor Hani ---------------- */
export const Doktor: React.FC<{x: number; y: number; s?: number; t: number; talk?: boolean; point?: number; flip?: boolean}> = ({x, y, s = 1, t, talk = false, point = 0, flip}) => {
  const skin = '#D99C74';
  const open = talkOpen(t, talk);
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <ellipse cx={0} cy={0} rx={150} ry={22} fill="#000" opacity={0.18} />
      <path d="M-110,-10 L-96,-330 L96,-330 L110,-10 Z" fill="#2F4A7A" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      <Tube d="M-110,-560 Q-160,-460 -130,-370" w={44} col="#FFFFFF" />
      <path d="M-136,-280 L-124,-560 Q-100,-640 0,-640 Q100,-640 124,-560 L136,-280 Z" fill="#FFFFFF" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M-30,-620 L0,-420 L30,-620" fill="#3FA7A0" stroke={OL} strokeWidth={6} />
      <path d="M-60,-560 Q-80,-470 -40,-450" stroke={OL} strokeWidth={8} fill="none" />
      <circle cx={-40} cy={-446} r={14} fill="#8A96A8" stroke={OL} strokeWidth={5} />
      {/* pointing arm with pen */}
      <Tube d={`M110,-560 Q${200 + point * 40},${-560 - point * 60} ${220 + point * 80},${-620 - point * 90}`} w={44} col="#FFFFFF" />
      <circle cx={220 + point * 80} cy={-620 - point * 90} r={24} fill={skin} stroke={OL} strokeWidth={SW} />
      <path d="M-150,-560 Q-170,-700 -120,-790 Q0,-880 120,-790 Q170,-700 150,-560 Q0,-520 -150,-560 Z" fill="#3FA7A0" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      <ellipse cx={0} cy={-720} rx={86} ry={98} fill={skin} stroke={OL} strokeWidth={SW} />
      <path d="M-92,-740 Q-90,-830 0,-830 Q90,-830 92,-740 Q0,-790 -92,-740 Z" fill="#3FA7A0" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
      <Eye x={-34} y={-724} t={t} rx={20} ry={24} lid={0.8} seed={1.2} />
      <Eye x={34} y={-724} t={t} rx={20} ry={24} lid={0.8} seed={1.2} />
      <path d="M-58,-764 Q-36,-774 -14,-764 M14,-764 Q36,-774 58,-764" stroke={OL} strokeWidth={7} fill="none" strokeLinecap="round" />
      <Mouth x={0} y={-668} open={open} w={26} smile={0.9} />
      <ellipse cx={-56} cy={-686} rx={16} ry={10} fill="#E8788A" opacity={0.5} />
      <ellipse cx={56} cy={-686} rx={16} ry={10} fill="#E8788A" opacity={0.5} />
    </g>
  );
};

/* ---------------- Selera: tired blue worker in the stomach ---------------- */
export const Selera: React.FC<{x: number; y: number; s?: number; t: number; talk?: boolean}> = ({x, y, s = 1, t, talk = false}) => {
  const open = talkOpen(t, talk);
  const breath = Math.sin(t * 2) * 4;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={-90 + breath} rx={190} ry={100} fill="#4A8FE8" stroke={OL} strokeWidth={SW} />
      <ellipse cx={-30} cy={-60 + breath} rx={110} ry={50} fill="#6AA8F4" />
      {/* helmet slid down */}
      <path d={`M60,${-170 + breath} Q70,${-270 + breath} 170,${-250 + breath} Q230,${-220 + breath} 210,${-150 + breath} Z`} fill="#FF8A2B" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      <Eye x={90} y={-130 + breath} t={t} rx={22} ry={26} lid={0.35} py={8} />
      <Eye x={150} y={-126 + breath} t={t} rx={22} ry={26} lid={0.35} py={8} />
      <Mouth x={120} y={-76 + breath} open={open} w={22} smile={-0.6} />
      {/* droopy arm */}
      <Tube d={`M-120,${-60 + breath} Q-200,0 -230,70`} w={30} col="#4A8FE8" />
      <Tube d="M-160,-150 Q-210,-200 -250,-180" w={30} col="#4A8FE8" />
      {/* Zzz */}
      {!talk && (
        <text x={240} y={-240 - ((t * 40) % 60)} fontFamily="Luckiest Guy" fontSize={56} fill="#fff" stroke={OL} strokeWidth={6} paintOrder="stroke">
          z
        </text>
      )}
    </g>
  );
};

/* ---------------- orange tabby cat ---------------- */
export const Cat: React.FC<{x: number; y: number; s?: number; t: number; mood?: 'side' | 'shock'}> = ({x, y, s = 1, t, mood = 'side'}) => {
  const o = '#F59A3A';
  const shock = mood === 'shock';
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d={`M90,-40 Q${200 + Math.sin(t * 3) * 20},-80 ${180 + Math.sin(t * 3) * 30},-200`} stroke={OL} strokeWidth={44} fill="none" strokeLinecap="round" />
      <path d={`M90,-40 Q${200 + Math.sin(t * 3) * 20},-80 ${180 + Math.sin(t * 3) * 30},-200`} stroke={o} strokeWidth={26} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={-80} rx={130} ry={90} fill={o} stroke={OL} strokeWidth={SW} />
      <path d="M-100,-250 L-120,-370 L-40,-300 Z M100,-250 L120,-370 L40,-300 Z" fill={o} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      <ellipse cx={0} cy={-240} rx={130} ry={110} fill={o} stroke={OL} strokeWidth={SW} />
      <path d="M-40,-340 L-30,-300 M0,-348 L0,-306 M40,-340 L30,-300" stroke="#C9702A" strokeWidth={12} strokeLinecap="round" />
      {shock ? (
        <>
          <Eye x={-48} y={-250} t={t} rx={34} ry={40} pr={8} />
          <Eye x={48} y={-250} t={t} rx={34} ry={40} pr={8} />
          <ellipse cx={0} cy={-185} rx={14} ry={18} fill="#7A1E26" stroke={OL} strokeWidth={5} />
        </>
      ) : (
        <>
          <Eye x={-48} y={-250} t={t} rx={30} ry={30} lid={0.45} px={14} seed={0.7} />
          <Eye x={48} y={-250} t={t} rx={30} ry={30} lid={0.45} px={14} seed={0.7} />
          <path d="M-14,-196 Q0,-186 14,-196" stroke={OL} strokeWidth={6} fill="none" />
        </>
      )}
      <path d="M-10,-214 L10,-214 L0,-202 Z" fill="#F07A8A" stroke={OL} strokeWidth={4} />
      <path d="M-60,-200 L-150,-210 M-60,-190 L-150,-180 M60,-200 L150,-210 M60,-190 L150,-180" stroke={OL} strokeWidth={4} />
    </g>
  );
};

/* ---------------- nutrient mascot in a safety helmet ---------------- */
export const Mascot: React.FC<{x: number; y: number; s?: number; t: number; col: string; dose: string; name: string; seed?: number; dance?: boolean}> = ({x, y, s = 1, t, col, dose, name, seed = 0, dance = true}) => {
  const hop = dance ? Math.abs(Math.sin(t * 6 + seed)) * 26 : 0;
  const sway = dance ? Math.sin(t * 6 + seed) * 6 : 0;
  return (
    <g transform={`translate(${x},${y - hop}) scale(${s}) rotate(${sway})`}>
      <ellipse cx={0} cy={hop / s} rx={70} ry={12} fill="#000" opacity={0.18} />
      <Tube d="M-30,-20 L-34,0" w={20} col={col} />
      <Tube d="M30,-20 L34,0" w={20} col={col} />
      <rect x={-90} y={-200} width={180} height={180} rx={50} fill={col} stroke={OL} strokeWidth={SW} />
      <Tube d={`M-88,-110 L-130,${-150 - Math.sin(t * 6 + seed) * 30}`} w={20} col={col} />
      <Tube d={`M88,-110 L130,${-150 + Math.sin(t * 6 + seed) * 30}`} w={20} col={col} />
      <Eye x={-30} y={-120} t={t} rx={18} ry={22} seed={seed} />
      <Eye x={30} y={-120} t={t} rx={18} ry={22} seed={seed} />
      <Mouth x={0} y={-70} open={0.35} w={20} smile={1} />
      <path d="M-80,-196 Q-80,-270 0,-272 Q80,-270 80,-196 Z" fill="#FFC928" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      <rect x={-104} y={-206} width={208} height={24} rx={12} fill="#FFB400" stroke={OL} strokeWidth={7} />
      <g transform="translate(0,40)">
        <rect x={-120} y={-10} width={240} height={96} rx={20} fill="#fff" stroke={OL} strokeWidth={7} />
        <text x={0} y={34} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={42} fill={col}>
          {dose}
        </text>
        <text x={0} y={72} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={30} fill={OL}>
          {name}
        </text>
      </g>
    </g>
  );
};

/* ---------------- props ---------------- */
export const Plate: React.FC<{x: number; y: number; s?: number; kind: 'three' | 'full' | 'empty' | 'fish'; t?: number; drop?: number; fish?: boolean}> = ({x, y, s = 1, kind, t = 0, drop = 1, fish}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={10} rx={230} ry={70} fill="#000" opacity={0.15} />
    <ellipse cx={0} cy={0} rx={220} ry={70} fill="#fff" stroke={OL} strokeWidth={SW} />
    <ellipse cx={0} cy={-4} rx={160} ry={46} fill="#F2F4F7" />
    {kind === 'fish' && (
      <>
        <path d="M-120,-10 Q-60,-40 20,-14 L60,-34 L52,4 L20,-6 Q-60,20 -120,-10 Z" fill="#C9884A" stroke={OL} strokeWidth={6} />
        <ellipse cx={80} cy={-10} rx={70} ry={24} fill="#fff" stroke={OL} strokeWidth={5} />
      </>
    )}
    {kind === 'three' && [-30, 0, 26].map((dx, i) => <ellipse key={i} cx={dx} cy={-8 + (i % 2) * 6} rx={10} ry={6} fill="#fff" stroke={OL} strokeWidth={4} />)}
    {kind === 'empty' && <path d="M-60,-10 L60,-20 M-80,10 L40,4" stroke="#E2E6EC" strokeWidth={6} strokeLinecap="round" />}
    {kind === 'full' && (
      <g>
        <g opacity={clamp(drop * 4)}>
          <ellipse cx={-70} cy={-20} rx={90} ry={42} fill="#fff" stroke={OL} strokeWidth={6} />
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse key={i} cx={-110 + i * 20} cy={-30 + (i % 2) * 10} rx={8} ry={5} fill="#EDEDED" />
          ))}
        </g>
        <g opacity={clamp(drop * 4 - 1)} transform={`translate(0,${-(1 - clamp(drop * 4 - 1)) * 80})`}>
          {fish ? (
            <>
              <path d="M30,-40 Q90,-80 150,-44 L190,-70 L184,-20 L150,-36 Q90,0 30,-40 Z" fill="#D98A3A" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
              <circle cx={60} cy={-46} r={6} fill={OL} />
              <path d="M90,-60 L100,-30 M118,-60 L126,-32" stroke="#A85A20" strokeWidth={5} />
            </>
          ) : (
            <>
              <path d="M40,-60 Q120,-90 150,-30 Q140,10 70,0 Q30,-20 40,-60 Z" fill="#C9702A" stroke={OL} strokeWidth={6} />
              <path d="M60,-48 Q100,-60 120,-34" stroke="#E8A050" strokeWidth={8} fill="none" />
            </>
          )}
        </g>
        <g opacity={clamp(drop * 4 - 2)} transform={`translate(0,${-(1 - clamp(drop * 4 - 2)) * 80})`}>
          <ellipse cx={20} cy={30} rx={60} ry={26} fill="#fff" stroke={OL} strokeWidth={6} />
          <circle cx={26} cy={28} r={18} fill="#FFC02A" stroke={OL} strokeWidth={4} />
        </g>
        <g opacity={clamp(drop * 4 - 3)} transform={`translate(0,${-(1 - clamp(drop * 4 - 3)) * 80})`}>
          {[0, 1, 2].map((i) => (
            <ellipse key={i} cx={-130 + i * 30} cy={30 + (i % 2) * 8} rx={26} ry={14} fill="#4FB548" stroke={OL} strokeWidth={5} />
          ))}
        </g>
      </g>
    )}
  </g>
);

export const Burst: React.FC<{cx: number; cy: number; t: number; cols?: [string, string]; n?: number}> = ({cx, cy, t, cols = ['#FFD93B', '#FFC21A'], n = 18}) => (
  <g transform={`translate(${cx},${cy}) rotate(${t * 8})`}>
    {Array.from({length: n}, (_, i) => {
      const a0 = (i / n) * Math.PI * 2;
      const a1 = ((i + 0.5) / n) * Math.PI * 2;
      return <path key={i} d={`M0,0 L${Math.cos(a0) * 2000},${Math.sin(a0) * 2000} L${Math.cos(a1) * 2000},${Math.sin(a1) * 2000} Z`} fill={i % 2 ? cols[0] : cols[1]} />;
    })}
  </g>
);
