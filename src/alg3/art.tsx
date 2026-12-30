// Algebra3 cast (our own characters, cartoon-body-factory style): factory workers with hard hats,
// Mandor Otak (brain foreman), Nabila (student in tudung). Thick outlines from lys/art.
import React from 'react';
import {Eye, Mouth, OL, SW, Tube, talkOpen} from '../lys/art';

const FONT = 'Luckiest Guy';

/* ---------------- worker: rounded block with hard hat + name sash ---------------- */
export type WPose = 'carry' | 'run' | 'trip' | 'happy' | 'point' | 'stand';
export const Worker: React.FC<{x: number; y: number; s?: number; t: number; col: string; name?: string; pose?: WPose; box?: string; seed?: number; flip?: boolean; panic?: boolean}> = ({x, y, s = 1, t, col, name, pose = 'stand', box, seed = 0, flip, panic}) => {
  const run = pose === 'run';
  const ph = t * (run ? 16 : 8) + seed;
  const hop = pose === 'happy' ? Math.abs(Math.sin(t * 7 + seed)) * 24 : pose === 'carry' ? Math.abs(Math.sin(ph)) * 8 : run ? Math.abs(Math.sin(ph)) * 18 : 0;
  const legA = pose === 'carry' || run ? Math.sin(ph) * (run ? 34 : 18) : 0;
  const rot = pose === 'trip' ? -78 : run ? -8 : 0;
  const armL =
    pose === 'carry' ? 'M-78,-130 L-60,-190' : run || panic ? `M-78,-130 L-130,${-230 + Math.sin(ph) * 30}` : pose === 'happy' ? `M-78,-130 L-130,${-230 + Math.sin(t * 7) * 20}` : 'M-78,-120 L-104,-50';
  const armR =
    pose === 'carry' ? 'M78,-130 L60,-190' : run || panic ? `M78,-130 L130,${-230 - Math.sin(ph) * 30}` : pose === 'happy' ? `M78,-130 L130,${-230 - Math.sin(t * 7) * 20}` : pose === 'point' ? 'M78,-130 L170,-170' : 'M78,-120 L104,-50';
  const scared = run || panic || pose === 'trip';
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <ellipse cx={0} cy={0} rx={80} ry={14} fill="#000" opacity={0.18} />
      <g transform={`translate(0,${-hop}) rotate(${rot})`}>
        <Tube d={`M-30,-40 L${-30 + legA},0`} w={22} col="#3A3F52" />
        <Tube d={`M30,-40 L${30 - legA},0`} w={22} col="#3A3F52" />
        <rect x={-84} y={-240} width={168} height={206} rx={48} fill={col} stroke={OL} strokeWidth={SW} />
        {/* overall straps */}
        <path d="M-60,-120 L-60,-60 Q0,-48 60,-60 L60,-120 Z" fill="#2D63C9" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
        <Tube d={armL} w={20} col={col} />
        <Tube d={armR} w={20} col={col} />
        {scared ? (
          <>
            <Eye x={-30} y={-176} t={t} rx={20} ry={26} pr={7} seed={seed} />
            <Eye x={30} y={-176} t={t} rx={20} ry={26} pr={7} seed={seed} />
            <Mouth x={0} y={-130} open={0.6 + Math.abs(Math.sin(t * 12)) * 0.2} w={22} />
            {[0, 1].map((i) => (
              <ellipse key={i} cx={i ? 92 : -92} cy={-206 + ((t * 120 + i * 30) % 60)} rx={8} ry={12} fill="#7CC8FF" stroke={OL} strokeWidth={3} />
            ))}
          </>
        ) : (
          <>
            <Eye x={-30} y={-176} t={t} rx={18} ry={22} seed={seed} lid={pose === 'happy' ? 0.75 : 1} />
            <Eye x={30} y={-176} t={t} rx={18} ry={22} seed={seed} lid={pose === 'happy' ? 0.75 : 1} />
            <Mouth x={0} y={-128} open={pose === 'happy' ? 0.45 : 0} w={22} smile={1} />
          </>
        )}
        {/* hard hat */}
        <path d="M-74,-236 Q-74,-306 0,-310 Q74,-306 74,-236 Z" fill="#FFC928" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
        <rect x={-98} y={-246} width={196} height={24} rx={12} fill="#FFB400" stroke={OL} strokeWidth={7} />
        {box && (
          <g transform="translate(0,-262)">
            <rect x={-70} y={-120} width={140} height={120} rx={10} fill="#E0A96A" stroke={OL} strokeWidth={SW} />
            <path d="M-70,-90 L70,-90" stroke={OL} strokeWidth={5} />
            <text x={0} y={-22} textAnchor="middle" fontFamily={FONT} fontSize={64} fill={OL}>
              {box}
            </text>
          </g>
        )}
      </g>
      {name && (
        <g transform={`translate(0,40) scale(${flip ? -1 : 1},1)`}>
          <rect x={-name.length * 15 - 20} y={-4} width={name.length * 30 + 40} height={56} rx={14} fill="#fff" stroke={OL} strokeWidth={7} />
          <text x={0} y={40} textAnchor="middle" fontFamily={FONT} fontSize={36} fill={OL}>
            {name}
          </text>
        </g>
      )}
    </g>
  );
};

/* ---------------- Mandor Otak: pink brain foreman ---------------- */
export const MandorOtak: React.FC<{x: number; y: number; s?: number; t: number; expr?: 'happy' | 'panic' | 'ko' | 'grin'; talk?: boolean; lying?: number; arms?: 'down' | 'up' | 'paper' | 'thumb'; paper?: string}> = ({x, y, s = 1, t, expr = 'happy', talk = false, lying = 0, arms = 'down', paper}) => {
  const pink = '#F59AB8';
  const wob = arms === 'up' ? Math.sin(t * 14) * 14 : 0;
  const armL = arms === 'up' ? `M-120,-250 Q-200,-330 ${-210 - wob},-420` : arms === 'paper' ? 'M-120,-250 Q-150,-200 -80,-190' : 'M-120,-250 Q-170,-180 -160,-110';
  const armR = arms === 'up' ? `M120,-250 Q200,-330 ${210 + wob},-420` : arms === 'paper' ? 'M120,-250 Q150,-200 80,-190' : arms === 'thumb' ? 'M120,-250 Q210,-260 210,-340' : 'M120,-250 Q170,-180 160,-110';
  return (
    <g transform={`translate(${x},${y}) scale(${s}) rotate(${-90 * lying})`}>
      <ellipse cx={0} cy={0} rx={150} ry={22} fill="#000" opacity={0.18 * (1 - lying)} />
      <Tube d="M-50,-90 L-54,-10" w={28} col="#3A3F52" />
      <Tube d="M50,-90 L54,-10" w={28} col="#3A3F52" />
      <path d="M-104,-4 Q-104,-40 -56,-40 L-28,-40 L-28,0 Z" fill="#7A4A26" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M104,-4 Q104,-40 56,-40 L28,-40 L28,0 Z" fill="#7A4A26" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      <Tube d={armL} w={24} col={pink} />
      {/* brain body */}
      <path
        d="M-150,-200 Q-190,-260 -150,-320 Q-170,-400 -90,-420 Q-60,-470 0,-450 Q60,-470 90,-420 Q170,-400 150,-320 Q190,-260 150,-200 Q160,-110 60,-96 Q0,-80 -60,-96 Q-160,-110 -150,-200 Z"
        fill={pink}
        stroke={OL}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
      <g stroke="#D9668C" strokeWidth={6} fill="none" strokeLinecap="round">
        <path d="M0,-440 Q-14,-380 0,-330" />
        <path d="M-120,-330 Q-90,-350 -70,-320" />
        <path d="M120,-330 Q90,-350 70,-320" />
        <path d="M-130,-170 Q-100,-150 -110,-120" />
        <path d="M130,-170 Q100,-150 110,-120" />
      </g>
      {/* safety vest */}
      <path d="M-90,-200 L90,-200 L80,-104 Q0,-88 -80,-104 Z" fill="#FF7A1A" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      <rect x={-88} y={-170} width={176} height={20} fill="#FFE45A" stroke={OL} strokeWidth={5} />
      {/* face */}
      {expr === 'ko' ? (
        <>
          <path d="M-70,-330 L-30,-290 M-30,-330 L-70,-290 M30,-330 L70,-290 M70,-330 L30,-290" stroke={OL} strokeWidth={10} strokeLinecap="round" />
          <path d="M-30,-248 Q-10,-262 10,-248 Q30,-234 40,-250" stroke={OL} strokeWidth={8} fill="none" strokeLinecap="round" />
          {Array.from({length: 5}, (_, i) => {
            const a = t * 4 + (i / 5) * Math.PI * 2;
            return (
              <text key={i} x={Math.cos(a) * 150} y={-500 + Math.sin(a) * 34} textAnchor="middle" fontSize={50} fill="#FFD93B" stroke={OL} strokeWidth={3}>
                ★
              </text>
            );
          })}
        </>
      ) : (
        <>
          <Eye x={-48} y={-310} t={t} rx={26} ry={32} pr={expr === 'panic' ? 8 : undefined} lid={expr === 'grin' ? 0.6 : 1} />
          <Eye x={48} y={-310} t={t} rx={26} ry={32} pr={expr === 'panic' ? 8 : undefined} lid={expr === 'grin' ? 0.6 : 1} />
          <Mouth x={0} y={-236} open={expr === 'panic' ? 0.7 : expr === 'grin' ? 0.55 : talkOpen(t, talk)} w={expr === 'grin' ? 70 : 40} smile={expr === 'panic' ? -0.5 : 1} />
          {expr === 'grin' && (
            <>
              <ellipse cx={-100} cy={-250} rx={24} ry={14} fill="#FF6F9A" opacity={0.7} />
              <ellipse cx={100} cy={-250} rx={24} ry={14} fill="#FF6F9A" opacity={0.7} />
            </>
          )}
        </>
      )}
      {/* hard hat + towel */}
      <path d="M-110,-430 Q-110,-530 0,-536 Q110,-530 110,-430 Z" fill="#FFC928" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M-18,-530 L-18,-436 L18,-436 L18,-530" fill="#FFE27A" stroke={OL} strokeWidth={6} />
      <rect x={-136} y={-442} width={272} height={28} rx={14} fill="#FFB400" stroke={OL} strokeWidth={SW} />
      <text x={0} y={-466} textAnchor="middle" fontFamily={FONT} fontSize={30} fill={OL}>
        MANDOR
      </text>
      <Tube d={armR} w={24} col={pink} />
      {arms === 'paper' && (
        <g transform="translate(0,-170) rotate(-4)">
          <rect x={-150} y={-120} width={300} height={200} rx={10} fill="#fff" stroke={OL} strokeWidth={SW} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M-120,${-80 + i * 28} L20,${-80 + i * 28}`} stroke="#B8C2D8" strokeWidth={8} strokeLinecap="round" />
          ))}
          <circle cx={70} cy={20} r={70} fill="none" stroke="#E0262E" strokeWidth={9} />
          <text x={70} y={42} textAnchor="middle" fontFamily={FONT} fontSize={66} fill="#E0262E">
            {paper ?? '90%'}
          </text>
        </g>
      )}
      {arms === 'thumb' && <rect x={201} y={-402} width={18} height={44} rx={9} fill={pink} stroke={OL} strokeWidth={7} />}
    </g>
  );
};

/* ---------------- Nabila: student in tudung at her desk (bust) ---------------- */
export const Nabila: React.FC<{x: number; y: number; s?: number; t: number; expr?: 'pasrah' | 'happy'; hands?: 'head' | 'down'}> = ({x, y, s = 1, t, expr = 'pasrah', hands = 'head'}) => {
  const skin = '#E9B48E';
  const tud = '#7E5BD6';
  const sway = Math.sin(t * 1.5) * 2;
  return (
    <g transform={`translate(${x},${y}) scale(${s}) rotate(${sway})`}>
      {/* body: baju kurung */}
      <path d="M-210,260 Q-200,60 -90,40 L90,40 Q200,60 210,260 Z" fill="#F5C7DA" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      {/* tudung drape */}
      <path d="M-170,80 Q-200,-120 -150,-220 Q-80,-330 0,-332 Q80,-330 150,-220 Q200,-120 170,80 Q90,130 0,130 Q-90,130 -170,80 Z" fill={tud} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      {/* face */}
      <path d="M-104,-150 Q-110,-40 -60,10 Q0,50 60,10 Q110,-40 104,-150 Q100,-230 0,-236 Q-100,-230 -104,-150 Z" fill={skin} stroke={OL} strokeWidth={7} strokeLinejoin="round" />
      <path d="M-112,-170 Q-100,-250 0,-256 Q100,-250 112,-170 Q60,-210 0,-212 Q-60,-210 -112,-170 Z" fill={tud} stroke={OL} strokeWidth={6} strokeLinejoin="round" />
      {expr === 'pasrah' ? (
        <>
          <path d="M-70,-150 Q-48,-170 -24,-160 M24,-160 Q48,-170 70,-150" stroke={OL} strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M-70,-110 Q-46,-98 -22,-110 M22,-110 Q46,-98 70,-110" stroke={OL} strokeWidth={7} fill="none" strokeLinecap="round" />
          <ellipse cx={-46} cy={-104} rx={14} ry={6} fill={OL} />
          <ellipse cx={46} cy={-104} rx={14} ry={6} fill={OL} />
          <path d="M-26,-32 Q0,-44 26,-32" stroke={OL} strokeWidth={7} fill="none" strokeLinecap="round" />
          {/* gloom lines */}
          {[-60, -20, 20, 60].map((dx) => (
            <path key={dx} d={`M${dx},-250 L${dx},-210`} stroke="#5A4A8A" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
          ))}
        </>
      ) : (
        <>
          <Eye x={-44} y={-110} t={t} rx={18} ry={22} lid={0.7} />
          <Eye x={44} y={-110} t={t} rx={18} ry={22} lid={0.7} />
          <Mouth x={0} y={-40} open={0.45} w={34} smile={1} />
          <ellipse cx={-76} cy={-64} rx={20} ry={11} fill="#FF8FA8" opacity={0.7} />
          <ellipse cx={76} cy={-64} rx={20} ry={11} fill="#FF8FA8" opacity={0.7} />
        </>
      )}
      {hands === 'head' ? (
        <>
          <Tube d="M-180,220 Q-250,40 -150,-120" w={44} col="#F5C7DA" />
          <Tube d="M180,220 Q250,40 150,-120" w={44} col="#F5C7DA" />
          <circle cx={-146} cy={-136} r={34} fill={skin} stroke={OL} strokeWidth={7} />
          <circle cx={146} cy={-136} r={34} fill={skin} stroke={OL} strokeWidth={7} />
        </>
      ) : (
        <>
          <Tube d="M-180,220 Q-200,300 -120,330" w={44} col="#F5C7DA" />
          <Tube d="M180,220 Q200,300 120,330" w={44} col="#F5C7DA" />
        </>
      )}
    </g>
  );
};
