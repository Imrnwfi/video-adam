// Extra cast for Lyshineo #2: Kapten Imun, Abah, Zafri, running kids, germs, school field. Our own designs.
import React from 'react';
import {OL, SW, Tube} from './art';

const blink = (t: number, seed = 0) => ((t + seed) % 3.1 < 0.12 ? 0.1 : 1);
const Eye: React.FC<{x: number; y: number; rx?: number; ry?: number; px?: number; py?: number; lid?: number; t: number; seed?: number; pr?: number}> = ({x, y, rx = 22, ry = 26, px = 0, py = 0, lid = 1, t, seed = 0, pr}) => (
  <g transform={`translate(${x},${y}) scale(1,${Math.min(lid, blink(t, seed))})`}>
    <ellipse rx={rx} ry={ry} fill="#fff" stroke={OL} strokeWidth={6} />
    <circle cx={px} cy={py} r={pr ?? rx * 0.5} fill={OL} />
    <circle cx={px + rx * 0.18} cy={py - ry * 0.22} r={rx * 0.16} fill="#fff" />
  </g>
);
const Mouth: React.FC<{x: number; y: number; open: number; w?: number; smile?: number}> = ({x, y, open, w = 30, smile = 0}) =>
  open > 0.08 ? (
    <g transform={`translate(${x},${y})`}>
      <path d={`M${-w},0 Q0,${-smile * 8} ${w},0 Q${w * 0.8},${open * 56} 0,${open * 64} Q${-w * 0.8},${open * 56} ${-w},0 Z`} fill="#7A1E26" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
    </g>
  ) : (
    <path d={`M${x - w},${y} Q${x},${y + smile * 22} ${x + w},${y}`} stroke={OL} strokeWidth={7} fill="none" strokeLinecap="round" />
  );
const talkOpen = (t: number, talk: boolean, base = 0) => (talk ? 0.25 + Math.abs(Math.sin(t * 17)) * 0.6 : base);

/* Kapten Imun: round mascot in a blue shield helmet */
export const KaptenImun: React.FC<{x: number; y: number; s?: number; t: number; expr?: 'panic' | 'shout' | 'happy'; talk?: boolean; arms?: 'up' | 'walkie' | 'board' | 'down'; flip?: boolean}> = ({x, y, s = 1, t, expr = 'shout', talk = false, arms = 'down', flip}) => {
  const body = '#9BE07A';
  const wob = expr === 'panic' ? Math.sin(t * 10) * 6 : 0;
  const open = expr === 'panic' ? 0.5 + Math.abs(Math.sin(t * 9)) * 0.3 : talkOpen(t, talk);
  const aR = arms === 'up' ? 'M120,-250 Q200,-330 210,-420' : arms === 'walkie' ? 'M120,-250 Q190,-250 120,-330' : arms === 'board' ? 'M120,-230 Q190,-190 200,-130' : 'M120,-230 Q180,-160 170,-100';
  const aL = arms === 'up' ? 'M-120,-250 Q-200,-330 -210,-420' : arms === 'board' ? 'M-120,-230 Q-190,-190 -200,-130' : 'M-120,-230 Q-180,-160 -170,-100';
  const hR: [number, number] = arms === 'up' ? [210, -420] : arms === 'walkie' ? [120, -330] : arms === 'board' ? [200, -130] : [170, -100];
  const hL: [number, number] = arms === 'up' ? [-210, -420] : arms === 'board' ? [-200, -130] : [-170, -100];
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s}) rotate(${wob})`}>
      <ellipse cx={0} cy={0} rx={150} ry={22} fill="#000" opacity={0.18} />
      <Tube d="M-50,-60 L-56,-14" w={30} col={body} />
      <Tube d="M50,-60 L56,-14" w={30} col={body} />
      <ellipse cx={-62} cy={-8} rx={44} ry={20} fill="#2D4BC9" stroke={OL} strokeWidth={SW} />
      <ellipse cx={62} cy={-8} rx={44} ry={20} fill="#2D4BC9" stroke={OL} strokeWidth={SW} />
      <Tube d={aL} w={28} col={body} />
      <circle cx={0} cy={-220} r={160} fill={body} stroke={OL} strokeWidth={SW} />
      <ellipse cx={-50} cy={-150} rx={60} ry={40} fill="#B6EC9C" />
      {/* belt with shield badge */}
      <path d="M-152,-160 Q0,-120 152,-160" stroke="#2D4BC9" strokeWidth={26} fill="none" />
      <path d="M-152,-160 Q0,-120 152,-160" stroke={OL} strokeWidth={4} fill="none" transform="translate(0,-13)" />
      <path d="M-26,-160 L26,-160 L26,-128 Q0,-104 -26,-128 Z" fill="#FFC928" stroke={OL} strokeWidth={6} />
      {/* face */}
      {expr === 'panic' ? (
        <>
          <Eye x={-48} y={-240} t={t} rx={28} ry={34} pr={8} />
          <Eye x={48} y={-240} t={t} rx={28} ry={34} pr={8} />
          <path d="M-86,-290 Q-50,-310 -18,-292 M18,-292 Q50,-310 86,-290" stroke={OL} strokeWidth={8} fill="none" strokeLinecap="round" />
          {[0, 1].map((i) => (
            <ellipse key={i} cx={(i ? 1 : -1) * 140} cy={-300 + ((t * 120 + i * 40) % 80)} rx={10} ry={16} fill="#7CC8FF" stroke={OL} strokeWidth={3} />
          ))}
        </>
      ) : (
        <>
          <Eye x={-48} y={-240} t={t} rx={26} ry={30} lid={expr === 'happy' ? 0.7 : 1} />
          <Eye x={48} y={-240} t={t} rx={26} ry={30} lid={expr === 'happy' ? 0.7 : 1} />
          {expr === 'shout' ? <path d="M-86,-288 L-20,-270 M20,-270 L86,-288" stroke={OL} strokeWidth={10} strokeLinecap="round" /> : <path d="M-80,-286 Q-50,-298 -20,-286 M20,-286 Q50,-298 80,-286" stroke={OL} strokeWidth={8} fill="none" strokeLinecap="round" />}
        </>
      )}
      <Mouth x={0} y={-186} open={open} w={34} smile={expr === 'happy' ? 1 : -0.3} />
      {/* blue shield helmet */}
      <path d="M-150,-300 Q-150,-430 0,-436 Q150,-430 150,-300 Q0,-330 -150,-300 Z" fill="#3E7BE8" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M-40,-420 L40,-420 L40,-370 Q0,-334 -40,-370 Z" fill="#fff" stroke={OL} strokeWidth={6} />
      <path d="M0,-412 L0,-354 M-24,-394 L24,-394" stroke="#E0262E" strokeWidth={10} strokeLinecap="round" />
      <path d="M0,-436 Q20,-490 60,-480" stroke="#E0262E" strokeWidth={14} fill="none" strokeLinecap="round" />
      <Tube d={aR} w={28} col={body} />
      <circle cx={hL[0]} cy={hL[1]} r={26} fill="#fff" stroke={OL} strokeWidth={SW} />
      {arms === 'walkie' && (
        <g transform={`translate(${hR[0] - 10},${hR[1] - 70}) rotate(-12)`}>
          <rect x={10} y={-70} width={10} height={60} fill={OL} />
          <rect x={-30} y={-20} width={60} height={110} rx={12} fill="#2E3440" stroke={OL} strokeWidth={SW} />
          <rect x={-18} y={-6} width={36} height={30} rx={4} fill="#9BE37A" />
          <circle cx={0} cy={-60} r={8} fill="#FF4A3A" opacity={(t * 4) % 1 < 0.5 ? 1 : 0.3} />
        </g>
      )}
      <circle cx={hR[0]} cy={hR[1]} r={26} fill="#fff" stroke={OL} strokeWidth={SW} />
    </g>
  );
};

/* Abah: dad with moustache, polo shirt */
export const Abah: React.FC<{x: number; y: number; s?: number; t: number; pose?: 'stand' | 'sit'; expr?: 'worried' | 'pant'; talk?: boolean; flip?: boolean}> = ({x, y, s = 1, t, pose = 'stand', expr = 'worried', talk = false, flip}) => {
  const skin = '#C98A5E';
  const open = expr === 'pant' ? 0.35 + Math.abs(Math.sin(t * 7)) * 0.35 : talkOpen(t, talk);
  const breathe = expr === 'pant' ? Math.sin(t * 7) * 8 : 0;
  const sit = pose === 'sit';
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <ellipse cx={0} cy={0} rx={170} ry={24} fill="#000" opacity={0.18} />
      {sit ? (
        <>
          <Tube d="M-60,-200 Q-120,-120 -60,-40 L-40,-10" w={54} col="#5A5A6A" />
          <Tube d="M60,-200 Q140,-130 90,-40 L110,-10" w={54} col="#5A5A6A" />
          <ellipse cx={-30} cy={-6} rx={50} ry={22} fill="#3A2A20" stroke={OL} strokeWidth={SW} />
          <ellipse cx={130} cy={-6} rx={50} ry={22} fill="#3A2A20" stroke={OL} strokeWidth={SW} />
        </>
      ) : (
        <>
          <Tube d="M-50,-320 L-56,-30" w={56} col="#5A5A6A" />
          <Tube d="M50,-320 L56,-30" w={56} col="#5A5A6A" />
          <ellipse cx={-70} cy={-10} rx={54} ry={22} fill="#3A2A20" stroke={OL} strokeWidth={SW} />
          <ellipse cx={70} cy={-10} rx={54} ry={22} fill="#3A2A20" stroke={OL} strokeWidth={SW} />
        </>
      )}
      <g transform={`translate(0,${sit ? 160 + breathe * 0.5 : 0})`}>
        {/* torso polo */}
        <path d="M-120,-300 L-110,-600 Q-90,-660 0,-660 Q90,-660 110,-600 L120,-300 Z" fill="#2F7FC9" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M-40,-650 L0,-590 L40,-650" fill="#fff" stroke={OL} strokeWidth={6} />
        {sit ? (
          <>
            <Tube d="M-110,-580 Q-170,-460 -110,-360" w={40} col="#2F7FC9" />
            <Tube d="M110,-580 Q170,-460 130,-370" w={40} col="#2F7FC9" />
            <circle cx={-110} cy={-350} r={26} fill={skin} stroke={OL} strokeWidth={SW} />
            <circle cx={130} cy={-360} r={26} fill={skin} stroke={OL} strokeWidth={SW} />
          </>
        ) : (
          <>
            <Tube d="M-110,-580 Q-160,-470 -140,-380" w={40} col="#2F7FC9" />
            <circle cx={-140} cy={-370} r={26} fill={skin} stroke={OL} strokeWidth={SW} />
            <Tube d="M110,-580 Q170,-520 70,-720" w={40} col="#2F7FC9" />
            <circle cx={70} cy={-726} r={26} fill={skin} stroke={OL} strokeWidth={SW} />
          </>
        )}
        {/* head */}
        <g transform={`translate(0,${breathe * 0.4})`}>
          <ellipse cx={0} cy={-780} rx={100} ry={112} fill={skin} stroke={OL} strokeWidth={SW} />
          <path d="M-104,-800 Q-110,-900 0,-900 Q110,-900 104,-800 Q80,-860 0,-850 Q-80,-860 -104,-800 Z" fill="#1E1612" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
          <circle cx={-104} cy={-780} r={22} fill={skin} stroke={OL} strokeWidth={SW} />
          {expr === 'pant' ? (
            <>
              <path d="M-60,-800 Q-38,-786 -16,-800 M16,-800 Q38,-786 60,-800" stroke={OL} strokeWidth={8} fill="none" strokeLinecap="round" />
              {[0, 1, 2].map((i) => (
                <ellipse key={i} cx={110 + i * 20} cy={-860 + ((t * 90 + i * 30) % 90)} rx={9} ry={14} fill="#7CC8FF" stroke={OL} strokeWidth={3} />
              ))}
            </>
          ) : (
            <>
              <Eye x={-38} y={-796} t={t} lid={0.85} py={4} seed={0.4} />
              <Eye x={38} y={-796} t={t} lid={0.85} py={4} seed={0.4} />
              <path d="M-66,-834 L-16,-842 M16,-842 L66,-834" stroke={OL} strokeWidth={9} strokeLinecap="round" />
            </>
          )}
          <path d="M-50,-740 Q-25,-760 0,-746 Q25,-760 50,-740 Q25,-726 0,-736 Q-25,-726 -50,-740 Z" fill="#1E1612" />
          <Mouth x={0} y={-712} open={open} w={26} smile={-0.4} />
        </g>
      </g>
    </g>
  );
};

/* Zafri: full-body boy in a football jersey */
export const Zafri: React.FC<{x: number; y: number; s?: number; t: number; pose?: 'sit' | 'run'; talk?: boolean; sneeze?: number; flip?: boolean}> = ({x, y, s = 1, t, pose = 'sit', talk = false, sneeze = -1, flip}) => {
  const skin = '#E2A77E';
  const run = pose === 'run';
  const ph = t * 12;
  const a = Math.sin(ph);
  const sn = sneeze >= 0 && sneeze < 0.6;
  const open = sn ? 0.8 : talkOpen(t, talk);
  const bob = run ? -Math.abs(Math.cos(ph)) * 16 : 0;
  return (
    <g transform={`translate(${x},${y + bob}) scale(${flip ? -s : s},${s})`}>
      <ellipse cx={0} cy={-bob / s} rx={120} ry={20} fill="#000" opacity={0.18} />
      {run ? (
        <>
          <Tube d={`M-20,-220 L${-20 + a * 60},-110 L${-20 + a * 100},-14`} w={34} col={skin} />
          <Tube d={`M20,-220 L${20 - a * 60},-110 L${20 - a * 100},-14`} w={34} col={skin} />
        </>
      ) : (
        <>
          <Tube d="M-30,-160 L60,-170 L110,-20" w={34} col={skin} />
          <Tube d="M30,-150 L-60,-90 L-100,-20" w={34} col={skin} />
        </>
      )}
      <g transform={`translate(0,${run ? 0 : 80})`}>
        <path d="M-80,-300 L80,-300 L92,-196 L-92,-196 Z" fill="#26346B" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M-90,-300 L-84,-480 Q-70,-520 0,-520 Q70,-520 84,-480 L90,-300 Z" fill="#E0262E" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
        <text x={0} y={-370} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={70} fill="#fff">
          7
        </text>
        {run ? (
          <>
            <Tube d={`M-84,-470 L${-120 - a * 50},-380`} w={30} col={skin} />
            <Tube d={`M84,-470 L${120 + a * 50},-380`} w={30} col={skin} />
          </>
        ) : (
          <>
            <Tube d={sn ? 'M84,-470 Q130,-520 60,-600' : 'M84,-470 Q150,-380 100,-300'} w={30} col={skin} />
            <Tube d="M-84,-470 Q-150,-380 -100,-300" w={30} col={skin} />
          </>
        )}
        <g transform={`translate(0,${sn ? -10 : 0}) rotate(${sn ? -12 : 0} 0 -600)`}>
          <circle cx={0} cy={-610} r={100} fill={skin} stroke={OL} strokeWidth={SW} />
          <path d="M-100,-630 Q-104,-720 -20,-724 Q20,-746 50,-720 Q104,-716 100,-630 Q70,-690 0,-680 Q-60,-690 -100,-630 Z" fill="#2A1A12" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
          {sn ? (
            <path d="M-56,-620 L-20,-606 L-56,-592 M56,-620 L20,-606 L56,-592" stroke={OL} strokeWidth={8} fill="none" strokeLinecap="round" />
          ) : run ? (
            <>
              <Eye x={-36} y={-616} t={t} lid={0.9} px={6} />
              <Eye x={36} y={-616} t={t} lid={0.9} px={6} />
            </>
          ) : (
            <>
              <Eye x={-36} y={-614} t={t} lid={0.45} py={6} />
              <Eye x={36} y={-614} t={t} lid={0.45} py={6} />
            </>
          )}
          <ellipse cx={0} cy={-580} rx={14} ry={10} fill={sn || !run ? '#E86A6A' : '#D99070'} />
          <Mouth x={0} y={-548} open={open} w={24} smile={run ? 1 : -0.4} />
        </g>
      </g>
    </g>
  );
};

/* small running classmate */
export const Kid: React.FC<{x: number; y: number; s?: number; t: number; shirt: string; seed?: number; flip?: boolean}> = ({x, y, s = 1, t, shirt, seed = 0, flip}) => {
  const a = Math.sin(t * 12 + seed);
  const skin = ['#E2A77E', '#C98A5E', '#F0C29A'][Math.floor(seed) % 3];
  return (
    <g transform={`translate(${x},${y - Math.abs(Math.cos(t * 12 + seed)) * 10}) scale(${flip ? -s : s},${s})`}>
      <Tube d={`M-14,-120 L${-14 + a * 50},-10`} w={22} col={skin} />
      <Tube d={`M14,-120 L${14 - a * 50},-10`} w={22} col={skin} />
      <rect x={-50} y={-240} width={100} height={130} rx={30} fill={shirt} stroke={OL} strokeWidth={7} />
      <Tube d={`M-46,-220 L${-80 - a * 30},-150`} w={18} col={skin} />
      <Tube d={`M46,-220 L${80 + a * 30},-150`} w={18} col={skin} />
      <circle cx={0} cy={-300} r={62} fill={skin} stroke={OL} strokeWidth={7} />
      <path d="M-62,-310 Q-60,-370 0,-370 Q60,-370 62,-310 Q30,-340 -62,-310 Z" fill="#2A1A12" />
      <circle cx={-20} cy={-300} r={7} fill={OL} />
      <circle cx={20} cy={-300} r={7} fill={OL} />
      <path d="M-18,-270 Q0,-256 18,-270" stroke={OL} strokeWidth={5} fill="none" />
    </g>
  );
};

export const Ball: React.FC<{x: number; y: number; r?: number; t: number}> = ({x, y, r = 46, t}) => (
  <g transform={`translate(${x},${y}) rotate(${t * 400})`}>
    <circle r={r} fill="#fff" stroke={OL} strokeWidth={SW} />
    <path d={`M0,${-r * 0.35} L${r * 0.33},${-r * 0.1} L${r * 0.2},${r * 0.3} L${-r * 0.2},${r * 0.3} L${-r * 0.33},${-r * 0.1} Z`} fill={OL} />
  </g>
);

export const Germ: React.FC<{x: number; y: number; s?: number; t: number; seed?: number; col?: string}> = ({x, y, s = 1, t, seed = 0, col = '#7BC043'}) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${Math.sin(t * 5 + seed) * 12})`}>
    {Array.from({length: 9}, (_, i) => {
      const a = (i / 9) * Math.PI * 2;
      return <path key={i} d={`M${Math.cos(a) * 50},${Math.sin(a) * 50} L${Math.cos(a) * 82},${Math.sin(a) * 82}`} stroke={OL} strokeWidth={10} strokeLinecap="round" />;
    })}
    <circle r={60} fill={col} stroke={OL} strokeWidth={SW} />
    <path d="M-34,-20 L-8,-10 M34,-20 L8,-10" stroke={OL} strokeWidth={7} strokeLinecap="round" />
    <circle cx={-18} cy={2} r={8} fill={OL} />
    <circle cx={18} cy={2} r={8} fill={OL} />
    <path d="M-22,26 L-12,18 L0,28 L12,18 L22,26" stroke={OL} strokeWidth={6} fill="none" strokeLinejoin="round" />
  </g>
);

/* school field */
export const Field: React.FC<{t: number; dusk?: boolean}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill="#8ED6FF" />
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${((i * 420 + t * 20) % 1500) - 200},${200 + i * 90})`}>
        <ellipse cx={0} cy={0} rx={110} ry={44} fill="#fff" />
        <ellipse cx={60} cy={-20} rx={70} ry={40} fill="#fff" />
      </g>
    ))}
    {/* school block */}
    <g transform="translate(540,880)">
      <rect x={-480} y={-300} width={960} height={300} fill="#F5E3B8" stroke={OL} strokeWidth={SW} />
      <path d="M-500,-300 L500,-300 L460,-360 L-460,-360 Z" fill="#C94A3A" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      {Array.from({length: 8}, (_, i) => (
        <rect key={i} x={-440 + i * 112} y={-240} width={70} height={80} fill="#8ED6FF" stroke={OL} strokeWidth={6} />
      ))}
      {Array.from({length: 8}, (_, i) => (
        <rect key={`b${i}`} x={-440 + i * 112} y={-120} width={70} height={80} fill="#8ED6FF" stroke={OL} strokeWidth={6} />
      ))}
    </g>
    {/* trees */}
    {[60, 1010].map((x) => (
      <g key={x} transform={`translate(${x},880)`}>
        <rect x={-18} y={-160} width={36} height={160} fill="#8A5A2E" stroke={OL} strokeWidth={6} />
        <circle cx={0} cy={-220} r={110} fill="#3E9E3A" stroke={OL} strokeWidth={SW} />
      </g>
    ))}
    {/* grass */}
    <rect x={0} y={880} width={1080} height={1040} fill="#6CC24A" />
    {Array.from({length: 6}, (_, i) => (
      <rect key={i} x={0} y={880 + i * 180} width={1080} height={90} fill="#62B842" />
    ))}
    <path d="M0,880 L1080,880" stroke={OL} strokeWidth={SW} />
    <path d="M-100,1300 L1180,1300" stroke="#fff" strokeWidth={12} />
    <ellipse cx={540} cy={1300} rx={260} ry={80} fill="none" stroke="#fff" strokeWidth={12} />
    {/* goal post */}
    <g transform="translate(860,1000)">
      <path d="M-120,0 L-120,-170 L120,-170 L120,0" stroke="#fff" strokeWidth={14} fill="none" />
      <path d="M-120,0 L-120,-170 L120,-170 L120,0" stroke={OL} strokeWidth={4} fill="none" />
    </g>
  </g>
);
