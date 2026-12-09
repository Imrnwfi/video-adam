// Style 3 cast (our own designs): Aiman, the main character, and Doktor, the corner narrator.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {INK} from './ui3';

const L = {stroke: INK, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const SKIN = '#F2B98A';
const SKIN_D = '#D99A6C';

export type AExpr = 'normal' | 'worried' | 'angry' | 'shock' | 'happy' | 'sleep' | 'grin';
export type APose = 'down' | 'head' | 'up' | 'wave' | 'point' | 'hold' | 'eat' | 'cross';

const Face: React.FC<{expr: AExpr; talk: boolean}> = ({expr, talk}) => {
  const frame = useCurrentFrame();
  const blink = frame % 96 < 4 && expr !== 'sleep';
  const mOpen = talk ? Math.abs(Math.sin(frame * 0.9)) : 0;
  const eyes = (() => {
    if (expr === 'sleep' || blink) return <path d="M152 150 q14 10 28 0 M220 150 q14 10 28 0" fill="none" {...L} strokeWidth={5} />;
    if (expr === 'happy' || expr === 'grin') return <path d="M150 154 q16 -16 32 0 M218 154 q16 -16 32 0" fill="none" {...L} strokeWidth={6} />;
    const r = expr === 'shock' ? 20 : 17;
    const p = expr === 'shock' ? 6 : 9;
    return (
      <>
        <circle cx="166" cy="150" r={r} fill="#fff" {...L} strokeWidth={4} />
        <circle cx="234" cy="150" r={r} fill="#fff" {...L} strokeWidth={4} />
        <circle cx="168" cy="152" r={p} fill={INK} />
        <circle cx="236" cy="152" r={p} fill={INK} />
      </>
    );
  })();
  const brows =
    expr === 'angry' ? (
      <path d="M144 118 L188 132 M256 118 L212 132" {...L} strokeWidth={7} />
    ) : expr === 'worried' || expr === 'shock' ? (
      <path d="M146 126 Q166 110 188 122 M212 122 Q234 110 254 126" fill="none" {...L} strokeWidth={6} />
    ) : (
      <path d="M148 122 Q166 114 186 120 M214 120 Q234 114 252 122" fill="none" {...L} strokeWidth={6} />
    );
  const mouth = (() => {
    switch (expr) {
      case 'happy':
      case 'grin':
        return <path d={`M170 200 Q200 ${236 + mOpen * 6} 230 200 Z`} fill="#8A2A2A" {...L} strokeWidth={5} />;
      case 'angry':
        return (
          <g>
            <rect x="168" y="196" width="64" height="26" rx="6" fill="#fff" {...L} strokeWidth={5} />
            <line x1="168" y1="209" x2="232" y2="209" stroke={INK} strokeWidth={3} />
          </g>
        );
      case 'shock':
        return <ellipse cx="200" cy="210" rx="18" ry={22 + mOpen * 4} fill="#8A2A2A" {...L} strokeWidth={5} />;
      case 'worried':
        return <path d={`M178 ${214 - mOpen * 4} Q200 ${198 - mOpen * 2} 222 ${214 - mOpen * 4}`} fill="none" {...L} strokeWidth={5} />;
      case 'sleep':
        return <ellipse cx="200" cy="208" rx="8" ry="10" fill="#8A2A2A" />;
      default:
        return talk ? <ellipse cx="200" cy="208" rx={14} ry={4 + mOpen * 10} fill="#8A2A2A" {...L} strokeWidth={4} /> : <path d="M182 206 Q200 218 218 206" fill="none" {...L} strokeWidth={5} />;
    }
  })();
  return (
    <g>
      {eyes}
      {brows}
      <path d="M200 160 q-8 22 4 26" fill="none" stroke={SKIN_D} strokeWidth={5} strokeLinecap="round" />
      {mouth}
      {(expr === 'happy' || expr === 'grin') && (
        <>
          <ellipse cx="146" cy="186" rx="16" ry="9" fill="#F08A8A" opacity={0.6} />
          <ellipse cx="254" cy="186" rx="16" ry="9" fill="#F08A8A" opacity={0.6} />
        </>
      )}
    </g>
  );
};

/** Aiman's curly hair (front view), in the 400x900 character box */
export const CurlyHair: React.FC = () => (
        <g>
          {(() => {
            const pts: [number, number, number][] = [];
            for (let i = 0; i < 12; i++) {
              const ang = Math.PI * (0.92 + (i / 11) * 1.16);
              pts.push([200 + Math.cos(ang) * 112, 140 + Math.sin(ang) * 104, 40]);
            }
            pts.push([150, 70, 44], [250, 70, 44], [200, 56, 44], [96, 190, 30], [304, 190, 30]);
            return (
              <>
                {pts.map(([x, y, r], i) => (
                  <circle key={`o${i}`} cx={x} cy={y} r={r} fill="#1E1A22" stroke={INK} strokeWidth={10} />
                ))}
                {pts.map(([x, y, r], i) => (
                  <circle key={`f${i}`} cx={x} cy={y} r={r - 1} fill="#1E1A22" />
                ))}
                <path d="M110 130 Q200 70 290 130 L290 60 L110 60 Z" fill="#1E1A22" />
                {pts.slice(0, 12).map(([x, y], i) => (
                  <path key={`c${i}`} d={`M${x - 14} ${y + 4} q14 -18 26 -2`} fill="none" stroke="#4A4250" strokeWidth={4} strokeLinecap="round" />
                ))}
              </>
            );
          })()}
          <path d="M108 160 Q112 104 200 98 Q288 104 292 160 Q252 124 200 128 Q148 124 108 160 Z" fill="#1E1A22" />
        </g>
);

/** arm as a 2-segment polyline from the shoulder, with a short sleeve in the shirt colour */
const Arm: React.FC<{d: string; color: string | null}> = ({d, color}) => {
  const n = d.replace(/[ML]/g, ' ').trim().split(/\s+/).map(Number);
  const [x0, y0, x1, y1] = n;
  const sx = x0 + (x1 - x0) * 0.5;
  const sy = y0 + (y1 - y0) * 0.5;
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={44} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={SKIN} strokeWidth={32} strokeLinecap="round" strokeLinejoin="round" />
      {color && (
        <>
          <line x1={x0} y1={y0} x2={sx} y2={sy} stroke={INK} strokeWidth={58} strokeLinecap="round" />
          <line x1={x0} y1={y0} x2={sx} y2={sy} stroke={color} strokeWidth={46} strokeLinecap="round" />
        </>
      )}
    </g>
  );
};

/**
 * Aiman — round-headed office guy, big belly. Feet at the bottom of a 400x900 box.
 * shirt: colour (blue before, green after), or null = shirtless (stretch marks shown when marks).
 */
export const Aiman: React.FC<{
  w?: number;
  expr?: AExpr;
  pose?: APose;
  shirt?: string | null;
  belly?: number;
  talk?: boolean;
  marks?: boolean;
  steam?: boolean;
  red?: boolean;
  look?: 'curly' | 'mannequin';
}> = ({w = 420, expr = 'normal', pose = 'down', shirt = '#FDAFC9', belly = 1, talk = false, marks = false, steam = false, red = false, look = 'curly'}) => {
  const man = look === 'mannequin';
  const frame = useCurrentFrame();
  const h = w * 2.25;
  const wave = Math.sin(frame * 0.3) * 8;
  const bw = 120 + belly * 50; // belly half-width
  const torsoFill = shirt ?? SKIN;
  const ARMS: Record<APose, [string, string]> = {
    // all paths: M x0 y0 L x1 y1 L x2 y2
    down: ['M120 330 L96 450 L104 560', 'M280 330 L304 450 L296 560'],
    head: ['M120 330 L50 250 L120 150', 'M280 330 L350 250 L280 150'],
    up: ['M120 330 L70 210 L80 90', 'M280 330 L330 210 L320 90'],
    wave: ['M120 330 L96 450 L104 560', `M280 330 L360 ${250 + wave} L380 ${150 + wave}`],
    point: ['M120 330 L96 450 L104 560', 'M280 330 L380 300 L460 270'],
    hold: ['M120 330 L140 450 L200 470', 'M280 330 L260 450 L200 470'],
    eat: ['M120 330 L96 450 L104 560', `M280 330 L300 270 L${236 + wave * 0.3} 214`],
    cross: ['M120 330 L170 430 L280 420', 'M280 330 L230 430 L120 420'],
  };
  const [a1, a2] = ARMS[pose];
  return (
    <svg width={w} height={h} viewBox="0 0 400 900" style={{overflow: 'visible'}}>
      <ellipse cx="200" cy="892" rx="130" ry="12" fill="rgba(0,0,0,0.18)" />
      {/* legs */}
      <rect x="140" y="690" width="50" height="190" rx="22" fill={SKIN} {...L} />
      <rect x="210" y="690" width="50" height="190" rx="22" fill={SKIN} {...L} />
      {man ? (
        <>
          <circle cx="165" cy="790" r="22" fill={SKIN_D} {...L} strokeWidth={4} />
          <circle cx="235" cy="790" r="22" fill={SKIN_D} {...L} strokeWidth={4} />
          <ellipse cx="160" cy="880" rx="36" ry="14" fill={SKIN} {...L} strokeWidth={4} />
          <ellipse cx="240" cy="880" rx="36" ry="14" fill={SKIN} {...L} strokeWidth={4} />
          <path d="M100 590 L300 590 L310 730 L206 730 L200 700 L194 730 L90 730 Z" fill="#141418" {...L} />
          <path d="M100 604 L300 604" stroke="#FF8FB8" strokeWidth={10} />
          <path d="M96 718 L194 718 M206 718 L304 718" stroke="#FF8FB8" strokeWidth={8} />
        </>
      ) : (
        <>
          <ellipse cx="160" cy="880" rx="34" ry="14" fill={SKIN} {...L} strokeWidth={4} />
          <ellipse cx="240" cy="880" rx="34" ry="14" fill={SKIN} {...L} strokeWidth={4} />
          {/* shorts */}
          <path d="M120 600 L280 600 L290 740 L206 740 L200 690 L194 740 L110 740 Z" fill="#2E3A6E" {...L} />
        </>
      )}
      {/* back arm (behind body) for poses that cross */}
      {/* torso */}
      <path d={`M120 300 Q200 280 280 300 Q${200 + bw} 460 ${200 + bw * 0.9} 560 Q200 640 ${200 - bw * 0.9} 560 Q${200 - bw} 460 120 300 Z`} fill={torsoFill} {...L} />
      {shirt === null && (
        <>
          <path d="M150 380 Q175 400 200 384 Q225 400 250 380" fill="none" stroke={SKIN_D} strokeWidth={5} />
          <circle cx="200" cy="500" r="6" fill={SKIN_D} />
          {marks &&
            [0, 1, 2, 3, 4].map((i) => (
              <path key={i} d={`M${200 - bw * 0.75 + i * 6} ${440 + i * 24} q20 -6 40 2`} fill="none" stroke="#B86A5A" strokeWidth={4} strokeLinecap="round" />
            ))}
          {marks &&
            [0, 1, 2, 3, 4].map((i) => (
              <path key={`r${i}`} d={`M${200 + bw * 0.75 - i * 6} ${440 + i * 24} q-20 -6 -40 2`} fill="none" stroke="#B86A5A" strokeWidth={4} strokeLinecap="round" />
            ))}
        </>
      )}
      {shirt !== null && <path d="M170 300 Q200 330 230 300" fill="none" {...L} strokeWidth={5} />}
      {/* arms */}
      <Arm d={a1} color={shirt} />
      <Arm d={a2} color={shirt} />
      {man &&
        [a1, a2].map((d, i) => {
          const n = d.replace(/[ML]/g, ' ').trim().split(/\s+/).map(Number);
          return (
            <g key={i}>
              <circle cx={n[0]} cy={n[1]} r="24" fill={SKIN_D} {...L} strokeWidth={4} />
              <circle cx={n[2]} cy={n[3]} r="20" fill={SKIN_D} {...L} strokeWidth={4} />
              <circle cx={n[4]} cy={n[5]} r="22" fill={SKIN} {...L} strokeWidth={4} />
            </g>
          );
        })}
      {/* neck + head */}
      <rect x="178" y="250" width="44" height="50" fill={SKIN} {...L} strokeWidth={5} />
      <circle cx="104" cy="160" r="20" fill={SKIN} {...L} strokeWidth={5} />
      <circle cx="296" cy="160" r="20" fill={SKIN} {...L} strokeWidth={5} />
      <ellipse cx="200" cy="160" rx="100" ry="108" fill={red ? '#F08A6A' : SKIN} {...L} />
      {(
        <CurlyHair />
      )}
      <Face expr={expr} talk={talk} />
      {(expr === 'worried' || expr === 'shock') && <path d="M300 96 Q314 120 300 132 Q286 120 300 96 Z" fill="#4FB0F0" {...L} strokeWidth={3} />}
      {steam &&
        [0, 1].map((i) => {
          const k = ((frame + i * 15) % 30) / 30;
          return <circle key={i} cx={i ? 320 : 80} cy={60 - k * 60} r={18 + k * 16} fill="#fff" opacity={1 - k} stroke="#ccc" strokeWidth={3} />;
        })}
      {expr === 'sleep' && (
        <text x="300" y={60 - (frame % 40)} fontFamily="Montserrat" fontWeight={900} fontSize={44} fill="#fff" stroke={INK} strokeWidth={3}>
          Z
        </text>
      )}
    </svg>
  );
};

/** Doktor — our own corner narrator: round head, head mirror, white coat, stethoscope, waving */
export const Doktor: React.FC<{talk?: boolean; w?: number}> = ({talk = true, w = 420}) => {
  const frame = useCurrentFrame();
  const wave = Math.sin(frame * 0.18) * 10;
  const m = talk ? Math.abs(Math.sin(frame * 0.9)) : 0;
  const blink = frame % 110 < 4;
  return (
    <svg width={w} height={w * 1.2} viewBox="0 0 420 504" style={{overflow: 'visible'}}>
      {/* coat */}
      <path d="M70 504 L90 330 Q210 290 330 330 L350 504 Z" fill="#fff" {...L} />
      <path d="M180 320 L210 420 L240 320 Z" fill="#8FC8F0" {...L} strokeWidth={4} />
      <path d="M204 340 L216 340 L222 410 L210 430 L198 410 Z" fill="#D83A3A" {...L} strokeWidth={3} />
      <path d="M150 326 L200 460 M270 326 L220 460" fill="none" {...L} strokeWidth={4} />
      <rect x="250" y="420" width="60" height="44" rx="4" fill="#fff" {...L} strokeWidth={4} />
      <rect x="262" y="410" width="6" height="30" fill="#3A6AD8" />
      <rect x="276" y="410" width="6" height="30" fill="#D83A3A" />
      {/* stethoscope */}
      <path d="M160 330 Q140 420 190 450 Q220 466 230 440" fill="none" stroke="#5A5A66" strokeWidth={7} strokeLinecap="round" />
      <circle cx="232" cy="438" r="14" fill="#C8C8D0" {...L} strokeWidth={4} />
      {/* waving arm */}
      <g transform={`rotate(${wave} 330 340)`}>
        <path d="M330 340 L400 260 L392 170" fill="none" stroke={INK} strokeWidth={50} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M330 340 L400 260 L392 170" fill="none" stroke="#fff" strokeWidth={38} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="392" cy="150" r="26" fill={SKIN} {...L} strokeWidth={5} />
      </g>
      {/* head */}
      <rect x="186" y="250" width="48" height="50" fill={SKIN} {...L} strokeWidth={5} />
      <ellipse cx="210" cy="170" rx="96" ry="104" fill={SKIN} {...L} />
      <path d="M114 160 Q110 66 210 64 Q310 66 306 160 Q296 110 260 104 Q220 124 180 104 Q124 110 114 160 Z" fill="#6A4330" {...L} strokeWidth={5} />
      {/* head mirror */}
      <path d="M118 118 Q210 90 302 118" fill="none" stroke="#3A3A48" strokeWidth={10} />
      <circle cx="160" cy="104" r="30" fill="#E8EEF4" {...L} strokeWidth={5} />
      <circle cx="160" cy="104" r="10" fill="#9AA8B8" />
      {/* face */}
      {blink ? (
        <path d="M166 170 q14 8 28 0 M226 170 q14 8 28 0" fill="none" {...L} strokeWidth={5} />
      ) : (
        <>
          <circle cx="180" cy="168" r="11" fill={INK} />
          <circle cx="240" cy="168" r="11" fill={INK} />
          <circle cx="184" cy="164" r="4" fill="#fff" />
          <circle cx="244" cy="164" r="4" fill="#fff" />
        </>
      )}
      <path d="M168 146 Q180 138 194 144 M226 144 Q240 138 252 146" fill="none" {...L} strokeWidth={5} />
      <path d={`M182 210 Q210 ${232 + m * 12} 238 210 Z`} fill="#8A2A2A" {...L} strokeWidth={5} />
      <ellipse cx="160" cy="200" rx="14" ry="8" fill="#F08A8A" opacity={0.5} />
      <ellipse cx="260" cy="200" rx="14" ry="8" fill="#F08A8A" opacity={0.5} />
      <rect x="110" y="470" width="60" height="26" rx="4" fill="#D83A3A" />
      <text x="140" y="490" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={18} fill="#fff">
        DR.
      </text>
    </svg>
  );
};

/** intro mannequin, back view: jointed limbs, round buttocks with stretch marks, low towel */
export const MannequinBack: React.FC<{w?: number; marks?: boolean}> = ({w = 520, marks = true}) => {
  const J = (x: number, y: number, r: number) => <circle cx={x} cy={y} r={r} fill={SKIN_D} {...L} strokeWidth={4} />;
  return (
    <svg width={w} height={w * 2.25} viewBox="0 0 400 900" style={{overflow: 'visible'}}>
      <ellipse cx="200" cy="892" rx="130" ry="12" fill="rgba(0,0,0,0.18)" />
      {/* legs */}
      <rect x="124" y="720" width="70" height="160" rx="30" fill={SKIN} {...L} />
      <rect x="206" y="720" width="70" height="160" rx="30" fill={SKIN} {...L} />
      {J(165, 800, 22)}
      {J(235, 800, 22)}
      {/* arms */}
      {[
        'M96 330 L66 450 L72 560',
        'M304 330 L334 450 L328 560',
      ].map((d, i) => (
        <g key={i}>
          <path d={d} fill="none" stroke={INK} strokeWidth={44} strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} fill="none" stroke={SKIN} strokeWidth={32} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      {J(96, 330, 28)}
      {J(304, 330, 28)}
      {J(66, 450, 22)}
      {J(334, 450, 22)}
      {J(72, 560, 24)}
      {J(328, 560, 24)}
      {/* back */}
      <path d="M104 300 Q200 270 296 300 Q340 430 316 570 L84 570 Q60 430 104 300 Z" fill={SKIN} {...L} />
      <path d="M90 470 Q120 490 150 470 M250 470 Q280 490 310 470" fill="none" stroke={SKIN_D} strokeWidth={4} />
      <path d="M200 310 L200 540" stroke={SKIN_D} strokeWidth={4} />
      <path d="M140 360 Q160 380 180 360 M220 360 Q240 380 260 360" fill="none" stroke={SKIN_D} strokeWidth={4} />
      {/* buttocks */}
      <defs>
        <radialGradient id="bt" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#FAD3B8" />
          <stop offset="1" stopColor={SKIN} />
        </radialGradient>
      </defs>
      <circle cx="140" cy="640" r="108" fill="url(#bt)" {...L} />
      <circle cx="260" cy="640" r="108" fill="url(#bt)" {...L} />
      {marks &&
        [0, 1].map((side) =>
          [0, 1, 2, 3].map((i) => {
            const cx = side ? 260 : 140;
            return <path key={`${side}${i}`} d={`M${cx - 40 + i * 22} ${600} q-10 20 0 40 q10 20 0 40`} fill="none" stroke="#C0505A" strokeWidth={4} opacity={0.75} />;
          }),
        )}
      {/* black-pink shorts (low) */}
      <path d="M40 706 L360 706 L352 800 L208 800 L200 770 L192 800 L48 800 Z" fill="#141418" {...L} />
      <path d="M40 718 L360 718" stroke="#FF8FB8" strokeWidth={10} />
      <path d="M52 790 L190 790 M210 790 L348 790" stroke="#FF8FB8" strokeWidth={8} />
      {/* neck + head from behind */}
      <rect x="178" y="250" width="44" height="50" fill={SKIN} {...L} strokeWidth={5} />
      <circle cx="104" cy="170" r="20" fill={SKIN} {...L} strokeWidth={5} />
      <circle cx="296" cy="170" r="20" fill={SKIN} {...L} strokeWidth={5} />
      <ellipse cx="200" cy="160" rx="100" ry="108" fill={SKIN} {...L} />
      {(() => {
        const pts: [number, number][] = [];
        for (let i = 0; i < 16; i++) {
          const ang = Math.PI * (0.85 + (i / 15) * 1.3);
          pts.push([200 + Math.cos(ang) * 92, 150 + Math.sin(ang) * 88]);
        }
        for (let i = 0; i < 5; i++) pts.push([136 + i * 32, 200 + (i % 2) * 12]);
        return (
          <>
            {pts.map(([x, y], i) => (
              <circle key={`o${i}`} cx={x} cy={y} r={34} fill="#1E1A22" stroke={INK} strokeWidth={10} />
            ))}
            {pts.map(([x, y], i) => (
              <circle key={`f${i}`} cx={x} cy={y} r={33} fill="#1E1A22" />
            ))}
            <ellipse cx="200" cy="160" rx="90" ry="88" fill="#1E1A22" />
            {pts.map(([x, y], i) => (
              <path key={`c${i}`} d={`M${x - 14} ${y + 4} q14 -18 26 -2`} fill="none" stroke="#4A4250" strokeWidth={4} strokeLinecap="round" />
            ))}
          </>
        );
      })()}
    </svg>
  );
};

/** top-down: Aiman asleep in bed (curly hair, blanket up to the chest) */
export const SleepTop: React.FC<{w?: number}> = ({w = 600}) => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame * 0.08) * 4;
  return (
    <svg width={w} height={w * 1.6} viewBox="0 0 600 960" style={{overflow: 'visible'}}>
      {/* bed frame + mattress */}
      <rect x="10" y="10" width="580" height="940" rx="30" fill="#8A5A36" {...L} />
      <rect x="40" y="60" width="520" height="870" rx="20" fill="#fff" {...L} />
      {/* pillow */}
      <rect x="130" y="90" width="340" height="170" rx="60" fill="#F4F4F8" {...L} />
      {/* head */}
      {Array.from({length: 13}, (_, i) => {
        const a = Math.PI * (1.0 + (i / 12) * 1.0);
        return <circle key={i} cx={300 + Math.cos(a) * 92} cy={210 + Math.sin(a) * 88} r={30} fill="#1E1A22" {...L} strokeWidth={4} />;
      })}
      <ellipse cx="300" cy="220" rx="90" ry="96" fill={SKIN} {...L} />
      <path d="M212 200 Q220 130 300 126 Q380 130 388 200 Q350 160 300 162 Q250 160 212 200 Z" fill="#1E1A22" />
      <path d="M252 228 q14 10 28 0 M320 228 q14 10 28 0" fill="none" {...L} strokeWidth={5} />
      <ellipse cx="300" cy="276" rx="9" ry="7" fill="#8A2A2A" />
      <ellipse cx="246" cy="258" rx="14" ry="8" fill="#F08A8A" opacity={0.5} />
      <ellipse cx="354" cy="258" rx="14" ry="8" fill="#F08A8A" opacity={0.5} />
      {/* shoulders + arms on blanket */}
      <path d={`M150 ${360 + breathe} Q300 ${300 + breathe} 450 ${360 + breathe} L450 420 L150 420 Z`} fill="#4CB86A" {...L} />
      {/* blanket */}
      <path d={`M40 ${400 + breathe} Q300 ${380 + breathe} 560 ${400 + breathe} L560 910 Q560 930 540 930 L60 930 Q40 930 40 910 Z`} fill="#5F8FDC" {...L} />
      <path d={`M40 ${440 + breathe} Q300 ${420 + breathe} 560 ${440 + breathe}`} fill="none" stroke="#fff" strokeWidth={10} />
      <path d={`M190 ${470 + breathe} Q240 ${520} 260 ${560} M410 ${470 + breathe} Q360 520 340 560`} fill="none" stroke={INK} strokeWidth={36} strokeLinecap="round" />
      <path d={`M190 ${470 + breathe} Q240 ${520} 260 ${560} M410 ${470 + breathe} Q360 520 340 560`} fill="none" stroke="#4CB86A" strokeWidth={24} strokeLinecap="round" />
      <circle cx="262" cy="568" r="18" fill={SKIN} {...L} strokeWidth={4} />
      <circle cx="338" cy="568" r="18" fill={SKIN} {...L} strokeWidth={4} />
      {[0, 1, 2].map((i) => {
        const k = ((frame + i * 20) % 60) / 60;
        return (
          <text key={i} x={400 + i * 30 + k * 30} y={180 - k * 120} fontFamily="Montserrat" fontWeight={900} fontSize={36 + i * 8} fill="#fff" stroke={INK} strokeWidth={3} opacity={1 - k}>
            Z
          </text>
        );
      })}
    </svg>
  );
};
