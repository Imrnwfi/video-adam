// Style 9 locations — detailed Malaysian places drawn in bold-ink flat pop-art (1080×1920 SVG).
// Each set has one motivated key light; shadows are flat cel blocks cast away from it, plus halftone shade.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {INK} from './Aina9';

const O = {stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const Halftone: React.FC<{id: string; color?: string; r?: number; gap?: number}> = ({id, color = 'rgba(20,20,20,0.18)', r = 3.2, gap = 14}) => (
  <pattern id={id} width={gap} height={gap} patternUnits="userSpaceOnUse">
    <circle cx={gap / 2} cy={gap / 2} r={r} fill={color} />
  </pattern>
);
const Jar: React.FC<{x: number; y: number; w: number; h: number; c: string; cap?: string; pump?: boolean}> = ({x, y, w, h, c, cap = '#FFFFFF', pump}) => (
  <g>
    <rect x={x} y={y - h} width={w} height={h} rx={w * 0.2} fill={c} {...O} strokeWidth={5} />
    {pump ? <path d={`M${x + w * 0.3} ${y - h} L${x + w * 0.3} ${y - h - 22} L${x + w * 0.8} ${y - h - 22}`} stroke={INK} strokeWidth={8} fill="none" /> : <rect x={x + w * 0.15} y={y - h - w * 0.35} width={w * 0.7} height={w * 0.38} rx={4} fill={cap} {...O} strokeWidth={5} />}
    <rect x={x + w * 0.15} y={y - h * 0.62} width={w * 0.7} height={h * 0.26} rx={3} fill="#FFFFFF" opacity={0.85} />
    <path d={`M${x + w * 0.18} ${y - h + 8} L${x + w * 0.18} ${y - 8}`} stroke="#FFFFFF" strokeWidth={5} opacity={0.5} strokeLinecap="round" />
  </g>
);
const Plant: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-50, -20, 10, 40, -70, 60].map((a, i) => (
      <path key={i} d={`M0 0 Q ${a * 1.5} ${-80 - i * 14} ${a * 2.4} ${-150 - (i % 3) * 30} Q ${a * 0.6} ${-90} 0 0 Z`} fill={i % 2 ? '#3FA66B' : '#2E8754'} {...O} strokeWidth={5} />
    ))}
    <path d="M-60 0 L60 0 L46 110 L-46 110 Z" fill="#E08A54" {...O} strokeWidth={6} />
    <rect x={-68} y={-14} width={136} height={24} rx={6} fill="#C46E3C" {...O} strokeWidth={6} />
  </g>
);

/* ---------- 1. Bilik solek: framed bulb mirror, window light from the left ---------- */
export const Vanity9: React.FC<{dim?: number}> = ({dim = 0}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <Halftone id="vh" />
          <pattern id="vwall" width={120} height={120} patternUnits="userSpaceOnUse">
            <rect width={120} height={120} fill="#FFC9D9" />
            <path d="M60 10 L110 60 L60 110 L10 60 Z" fill="none" stroke="#FFB0C6" strokeWidth={5} />
            <circle cx={60} cy={60} r={7} fill="#FFFFFF" opacity={0.7} />
          </pattern>
        </defs>
        <rect width={1080} height={1920} fill="url(#vwall)" />
        {/* window on the left = key light */}
        <rect x={-40} y={170} width={260} height={620} fill="#BFE9FF" {...O} strokeWidth={9} />
        <path d="M90 170 L90 790 M-40 480 L220 480" stroke={INK} strokeWidth={9} />
        <path d="M-40 200 Q 40 210 60 260" stroke="#FFFFFF" strokeWidth={12} opacity={0.7} fill="none" />
        <path d="M200 140 Q 300 420 250 860 L 210 860 Q 240 470 160 150 Z" fill="#FFF3A8" {...O} strokeWidth={7} />
        <rect x={-60} y={130} width={330} height={36} rx={14} fill="#C98A4B" {...O} />
        {/* light beam from window across the wall */}
        <path d="M220 200 L 1080 520 L 1080 1100 L 220 790 Z" fill="#FFFFFF" opacity={0.18} />
        {/* bulb mirror (Hollywood) — frame behind the character */}
        <rect x={280} y={210} width={600} height={860} rx={60} fill="#F5E6C8" {...O} strokeWidth={10} />
        <rect x={322} y={252} width={516} height={776} rx={36} fill="#DDF3FA" {...O} strokeWidth={7} />
        <path d="M360 300 L 520 300 L 380 560 Z" fill="#FFFFFF" opacity={0.6} />
        <path d="M780 700 L 820 640 L 820 980 L 700 980 Z" fill="#FFFFFF" opacity={0.35} />
        {Array.from({length: 7}, (_, i) => {
          const on = 0.85 + 0.15 * Math.sin(f * 0.3 + i);
          return (
            <g key={i}>
              <circle cx={300} cy={300 + i * 115} r={22} fill="#FFF6C9" {...O} strokeWidth={5} opacity={on} />
              <circle cx={860} cy={300 + i * 115} r={22} fill="#FFF6C9" {...O} strokeWidth={5} opacity={on} />
            </g>
          );
        })}
        {/* shelf right with jars; shadow cast to the right */}
        <rect x={900} y={540} width={200} height={26} fill="#C98A4B" {...O} />
        <rect x={908} y={566} width={180} height={18} fill="rgba(0,0,0,0.18)" />
        <Jar x={916} y={540} w={54} h={110} c="#9EE0D0" pump />
        <Jar x={986} y={540} w={60} h={80} c="#FFE58A" />
        {/* vanity table */}
        <rect x={-20} y={1380} width={1120} height={60} fill="#FFFFFF" {...O} strokeWidth={9} />
        <rect x={-20} y={1440} width={1120} height={500} fill="#F2B9CC" {...O} strokeWidth={9} />
        <rect x={-20} y={1440} width={1120} height={500} fill="url(#vh)" />
        {[120, 540, 960].map((x) => (
          <g key={x}>
            <rect x={x - 90} y={1500} width={180} height={120} rx={12} fill="#F7CBD9" {...O} strokeWidth={6} />
            <circle cx={x} cy={1560} r={12} fill="#F5B71A" stroke={INK} strokeWidth={4} />
          </g>
        ))}
        {/* items on table: brush cup, compact, lipstick, perfume */}
        <rect x={40} y={1270} width={90} height={110} rx={10} fill="#FFFFFF" {...O} strokeWidth={6} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <path d={`M${60 + i * 24} 1270 L ${50 + i * 30} 1160`} stroke="#C98A4B" strokeWidth={10} strokeLinecap="round" />
            <path d={`M${50 + i * 30} 1160 l -10 -40 l 22 0 Z`} fill={['#FF7BB8', '#2C2C3C', '#F5B71A'][i]} {...O} strokeWidth={4} />
          </g>
        ))}
        <ellipse cx={940} cy={1360} rx={90} ry={26} fill="#FFD1E0" {...O} strokeWidth={6} />
        <ellipse cx={940} cy={1342} rx={90} ry={26} fill="#FFB3CC" {...O} strokeWidth={6} />
        <rect x={830} y={1250} width={40} height={130} rx={8} fill="#E8203A" {...O} strokeWidth={5} />
        <rect x={834} y={1220} width={32} height={34} rx={6} fill="#F5B71A" {...O} strokeWidth={5} />
        <path d="M150 1380 L 1060 1380" stroke="rgba(0,0,0,0.2)" strokeWidth={12} transform="translate(14 16)" />
        <Plant x={1000} y={1270} s={0.75} />
        {dim > 0 && <rect width={1080} height={1920} fill="#000" opacity={dim} />}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- 2. Kafe: brick wall, chalk menu, pendant lamps (light from above) ---------- */
export const Cafe9: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <Halftone id="ch" />
          <pattern id="brick" width={140} height={70} patternUnits="userSpaceOnUse">
            <rect width={140} height={70} fill="#E2865A" />
            <path d="M0 35 L140 35 M0 70 L140 70 M70 0 L70 35 M0 35 L0 70 M140 35 L140 70" stroke="#B85E38" strokeWidth={6} />
          </pattern>
        </defs>
        <rect width={1080} height={1920} fill="url(#brick)" />
        {/* chalk menu board */}
        <rect x={600} y={230} width={420} height={470} rx={14} fill="#2F3B35" {...O} strokeWidth={10} />
        <rect x={590} y={220} width={440} height={490} rx={18} fill="none" stroke="#C98A4B" strokeWidth={16} />
        <text x={810} y={310} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={54} fill="#FFFFFF">MENU</text>
        {['KOPI O', 'TEH TARIK', 'LATTE', 'ROTI BAKAR'].map((s, i) => (
          <g key={s}>
            <text x={640} y={390 + i * 76} fontFamily="Montserrat" fontWeight={800} fontSize={36} fill="#F4F1E6">{s}</text>
            <path d={`M640 ${404 + i * 76} L 980 ${404 + i * 76}`} stroke="#F4F1E6" strokeWidth={3} strokeDasharray="6 10" opacity={0.6} />
          </g>
        ))}
        {/* window to the street on the left */}
        <rect x={40} y={260} width={420} height={520} rx={10} fill="#BFE9FF" {...O} strokeWidth={10} />
        <path d="M250 260 L250 780" stroke={INK} strokeWidth={9} />
        <path d="M60 520 L 230 520 L 230 760 L 60 760 Z" fill="#F7D36B" {...O} strokeWidth={5} />
        <path d="M270 480 L 440 480 L 440 760 L 270 760 Z" fill="#9AD1A4" {...O} strokeWidth={5} />
        <text x={145} y={580} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={26} fill={INK}>KEDAI</text>
        <rect x={40} y={230} width={420} height={60} fill="#E8203A" {...O} strokeWidth={8} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${40 + i * 70} 290 q 35 40 70 0`} fill={i % 2 ? '#FFFFFF' : '#E8203A'} {...O} strokeWidth={5} />
        ))}
        {/* pendant lamps + light cones */}
        {[300, 780].map((x, i) => {
          const sw = Math.sin(f * 0.05 + i) * 3;
          return (
            <g key={x} transform={`rotate(${sw} ${x} 0)`}>
              <path d={`M${x} 0 L${x} 120`} stroke={INK} strokeWidth={6} />
              <path d={`M${x - 70} 190 Q ${x} 90 ${x + 70} 190 Z`} fill="#2C2C3C" {...O} />
              <circle cx={x} cy={196} r={18} fill="#FFF3A8" {...O} strokeWidth={5} />
              <path d={`M${x - 64} 196 L ${x - 260} 1300 L ${x + 260} 1300 L ${x + 64} 196 Z`} fill="#FFF3C8" opacity={0.16} />
            </g>
          );
        })}
        {/* counter with coffee machine */}
        <rect x={-20} y={1300} width={1120} height={70} fill="#8B5A3C" {...O} strokeWidth={9} />
        <rect x={-20} y={1370} width={1120} height={600} fill="#B07A52" {...O} strokeWidth={9} />
        <rect x={-20} y={1370} width={1120} height={600} fill="url(#ch)" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <path key={i} d={`M${i * 140} 1370 L${i * 140} 1960`} stroke="#8B5A3C" strokeWidth={8} />
        ))}
        <rect x={830} y={1100} width={200} height={200} rx={16} fill="#C9CED4" {...O} />
        <rect x={860} y={1140} width={140} height={50} rx={8} fill="#2C2C3C" {...O} strokeWidth={5} />
        <rect x={900} y={1230} width={60} height={70} fill="#FFFFFF" {...O} strokeWidth={5} />
        <path d="M950 1050 q 10 -30 0 -50 M980 1060 q 12 -30 0 -54" stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} />
        {/* cup on counter */}
        <path d="M70 1210 L 170 1210 L 160 1300 L 80 1300 Z" fill="#FFFFFF" {...O} strokeWidth={6} />
        <path d="M170 1230 q 34 10 0 44" stroke={INK} strokeWidth={7} fill="none" />
        <rect x={70} y={1190} width={100} height={24} rx={6} fill="#8B5A3C" {...O} strokeWidth={5} />
        <Plant x={60} y={1080} s={0.6} />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- 3. Pasar malam: canopies, string bulbs, air balang stall (night) ---------- */
export const Pasar9: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="sky" x1={0} y1={0} x2={0} y2={1}>
            <stop offset={0} stopColor="#2A1B5E" />
            <stop offset={1} stopColor="#7A3D8C" />
          </linearGradient>
          <Halftone id="ph" color="rgba(255,255,255,0.08)" />
        </defs>
        <rect width={1080} height={1920} fill="url(#sky)" />
        <rect width={1080} height={1920} fill="url(#ph)" />
        <circle cx={900} cy={180} r={70} fill="#FFF3A8" {...O} />
        {[[120, 120], [300, 220], [520, 90], [700, 260], [980, 360]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={5} fill="#FFFFFF" opacity={0.5 + 0.5 * Math.sin(f * 0.2 + i)} />
        ))}
        {/* canopy tents (striped) */}
        {[[-60, 520, '#E8203A'], [360, 470, '#22A06B'], [740, 520, '#F5B71A']].map(([x, y, c], i) => (
          <g key={i}>
            <path d={`M${x} ${y} L ${(x as number) + 200} ${(y as number) - 130} L ${(x as number) + 420} ${y} Z`} fill={c as string} {...O} strokeWidth={8} />
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <path key={k} d={`M${(x as number) + k * 70} ${y} q 35 44 70 0`} fill={k % 2 ? '#FFFFFF' : (c as string)} {...O} strokeWidth={5} />
            ))}
            <path d={`M${(x as number) + 20} ${y} L ${(x as number) + 20} 1400 M ${(x as number) + 400} ${y} L ${(x as number) + 400} 1400`} stroke="#9AA3AD" strokeWidth={12} />
          </g>
        ))}
        {/* string bulbs (key light) */}
        <path d="M-20 330 Q 270 430 540 330 Q 810 430 1100 330" stroke={INK} strokeWidth={5} fill="none" />
        {Array.from({length: 12}, (_, i) => {
          const x = -20 + i * 100;
          const y = 330 + Math.sin(((x + 20) / 560) * Math.PI) * 90 * (x < 540 ? 1 : 1) * (Math.abs(((x + 20) % 560) - 280) < 280 ? 1 : 0);
          const on = 0.7 + 0.3 * Math.sin(f * 0.4 + i * 1.7);
          return (
            <g key={i}>
              <circle cx={x} cy={y + 24} r={42} fill="#FFE58A" opacity={0.25 * on} />
              <circle cx={x} cy={y + 24} r={14} fill="#FFE58A" stroke={INK} strokeWidth={4} opacity={on} />
            </g>
          );
        })}
        {/* signboards */}
        <rect x={40} y={620} width={300} height={90} rx={10} fill="#FFFFFF" {...O} />
        <text x={190} y={682} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={46} fill="#E8203A">AIR BALANG</text>
        <rect x={760} y={620} width={280} height={90} rx={10} fill="#FFFFFF" {...O} />
        <text x={900} y={682} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={50} fill="#22A06B">SATAY</text>
        {/* air balang dispensers on the stall table */}
        <rect x={-20} y={1240} width={1120} height={50} fill="#F4F1E6" {...O} strokeWidth={8} />
        <rect x={-20} y={1290} width={1120} height={700} fill="#3A2B5A" {...O} strokeWidth={8} />
        {[['#FF4FA3', 30], ['#FFB020', 200], ['#7FD4FF', 370], ['#3FCF7A', 720], ['#B06BFF', 890]].map(([c, x], i) => {
          const sl = Math.sin(f * 0.15 + i) * 6;
          return (
            <g key={i}>
              <path d={`M${x} 1000 L ${(x as number) + 150} 1000 L ${(x as number) + 140} 1240 L ${(x as number) + 10} 1240 Z`} fill="rgba(255,255,255,0.35)" {...O} strokeWidth={6} />
              <path d={`M${(x as number) + 6} ${1060 + sl} Q ${(x as number) + 75} ${1050 - sl} ${(x as number) + 144} ${1060 + sl} L ${(x as number) + 140} 1236 L ${(x as number) + 10} 1236 Z`} fill={c as string} opacity={0.9} />
              {[0, 1, 2].map((k) => (
                <rect key={k} x={(x as number) + 30 + k * 34} y={1100 + ((f * 2 + k * 30 + i * 13) % 110)} width={22} height={22} rx={4} fill="#FFFFFF" opacity={0.7} />
              ))}
              <rect x={(x as number) - 6} y={980} width={162} height={26} rx={8} fill="#FFFFFF" {...O} strokeWidth={5} />
              <rect x={(x as number) + 60} y={1236} width={30} height={30} fill="#9AA3AD" {...O} strokeWidth={4} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- 4. Kaunter kedai kecantikan / farmasi: shelves, green cross, ceiling lights ---------- */
export const Shop9: React.FC<{spot?: boolean}> = ({spot}) => {
  const f = useCurrentFrame();
  const cols = ['#FF9CC2', '#9EE0D0', '#FFE58A', '#B9A6FF', '#FFFFFF', '#FFB38A'];
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <Halftone id="sh" />
        </defs>
        <rect width={1080} height={1920} fill="#E9F6F1" />
        {/* ceiling light strips */}
        {[150, 540, 930].map((x) => (
          <g key={x}>
            <rect x={x - 120} y={40} width={240} height={30} rx={12} fill="#FFFFFF" {...O} strokeWidth={6} />
            <path d={`M${x - 120} 70 L ${x - 220} 600 L ${x + 220} 600 L ${x + 120} 70 Z`} fill="#FFFFFF" opacity={0.25} />
          </g>
        ))}
        {/* green cross sign */}
        <g transform="translate(130 210)">
          <rect x={-80} y={-80} width={160} height={160} rx={24} fill="#FFFFFF" {...O} strokeWidth={8} />
          <path d="M-20 -60 L20 -60 L20 -20 L60 -20 L60 20 L20 20 L20 60 L-20 60 L-20 20 L-60 20 L-60 -20 L-20 -20 Z" fill="#22A06B" opacity={0.75 + 0.25 * Math.sin(f * 0.3)} {...O} strokeWidth={5} />
        </g>
        <rect x={260} y={150} width={780} height={110} rx={14} fill="#FF7BB8" {...O} strokeWidth={8} />
        <text x={650} y={225} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={54} fill="#FFFFFF">KAUNTER KECANTIKAN</text>
        {/* shelves with generic products */}
        {[0, 1, 2, 3].map((r) => (
          <g key={r}>
            <rect x={-20} y={470 + r * 230} width={1120} height={26} fill="#FFFFFF" {...O} strokeWidth={7} />
            <rect x={-20} y={496 + r * 230} width={1120} height={20} fill="rgba(0,0,0,0.12)" />
            {Array.from({length: 11}, (_, i) => {
              const h = 90 + ((i * 37 + r * 13) % 70);
              const w = 58 + ((i * 11) % 22);
              return <Jar key={i} x={10 + i * 98} y={470 + r * 230} w={w} h={h} c={cols[(i + r) % cols.length]} cap={cols[(i + r + 2) % cols.length]} pump={(i + r) % 3 === 0} />;
            })}
          </g>
        ))}
        {/* counter */}
        <rect x={-20} y={1360} width={1120} height={60} fill="#FFFFFF" {...O} strokeWidth={9} />
        <rect x={-20} y={1420} width={1120} height={560} fill="#7FD8BE" {...O} strokeWidth={9} />
        <rect x={-20} y={1420} width={1120} height={560} fill="url(#sh)" />
        <rect x={60} y={1260} width={200} height={100} rx={12} fill="#2C2C3C" {...O} strokeWidth={6} />
        <rect x={80} y={1276} width={160} height={50} rx={6} fill="#9FE3FF" />
        {spot && (
          <g>
            <path d="M540 0 L 300 1380 L 780 1380 Z" fill="#FFF6C9" opacity={0.35} />
            <ellipse cx={540} cy={1380} rx={260} ry={40} fill="#FFF6C9" opacity={0.5} />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- 5. Jalan kedai lot tengah hari: shophouses, blazing sun top-right ---------- */
export const Street9: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <Halftone id="sth" />
        </defs>
        <rect width={1080} height={1920} fill="#9FE3FF" />
        <g transform={`translate(880 220) rotate(${f * 1.5})`}>
          {Array.from({length: 12}, (_, i) => (
            <path key={i} d="M0 -120 L0 -170" stroke={INK} strokeWidth={12} strokeLinecap="round" transform={`rotate(${i * 30})`} />
          ))}
        </g>
        <circle cx={880} cy={220} r={100} fill="#FFD31A" {...O} strokeWidth={9} />
        {/* shophouses */}
        {[[-40, '#F7D36B', 'KEDAI RUNCIT'], [330, '#9AD1A4', 'KEDAI MAKAN'], [700, '#F2A9C4', 'SALUN']].map(([x, c, s], i) => (
          <g key={i}>
            <rect x={x as number} y={520} width={380} height={900} fill={c as string} {...O} strokeWidth={8} />
            <rect x={x as number} y={520} width={380} height={900} fill="url(#sth)" />
            {[0, 1].map((k) => (
              <rect key={k} x={(x as number) + 50 + k * 170} y={580} width={110} height={150} rx={50} fill="#FFFFFF" {...O} strokeWidth={6} />
            ))}
            <rect x={(x as number) + 20} y={800} width={340} height={90} fill="#FFFFFF" {...O} strokeWidth={6} />
            <text x={(x as number) + 190} y={862} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={38} fill={INK}>{s}</text>
            <path d={`M${x} 900 L ${(x as number) + 380} 900 L ${(x as number) + 360} 980 L ${(x as number) + 20} 980 Z`} fill={i === 1 ? '#E8203A' : '#2E8BFF'} {...O} strokeWidth={6} />
            <rect x={(x as number) + 30} y={1000} width={320} height={420} fill="#4A3A30" {...O} strokeWidth={6} />
          </g>
        ))}
        {/* hard noon shadow under awnings */}
        <rect x={-20} y={980} width={1120} height={60} fill="rgba(0,0,0,0.25)" />
        {/* road + kaki lima */}
        <rect x={-20} y={1420} width={1120} height={120} fill="#D9D2C5" {...O} strokeWidth={8} />
        <rect x={-20} y={1540} width={1120} height={400} fill="#5B5F66" {...O} strokeWidth={8} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={((i * 320 - f * 12) % 1280) - 100} y={1720} width={180} height={22} fill="#FFFFFF" />
        ))}
        {/* heat waves */}
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${200 + i * 260} ${1440 - ((f * 3 + i * 40) % 300)} q 20 -30 0 -60 q -20 -30 0 -60`} stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.6} strokeLinecap="round" />
        ))}
      </svg>
    </AbsoluteFill>
  );
};
