import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT_HAND, useDraw} from './ui';

const S = {stroke: C.ink, strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};

type Mood = 'shock' | 'tired' | 'happy' | 'neutral' | 'blink';

/** doodle character (head + shoulders), ~ 300x340 */
export const Person: React.FC<{mood?: Mood; size?: number; sweat?: boolean}> = ({
  mood = 'neutral',
  size = 300,
  sweat,
}) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame * 0.15) * 3;
  return (
    <svg width={size} height={size * 1.13} viewBox="0 0 300 340">
      <g transform={`translate(0 ${bob})`}>
        {/* body */}
        <path d="M40 340 C45 260 90 235 150 235 C210 235 255 260 260 340 Z" fill={C.shirt} {...S} />
        <path d="M128 236 L150 262 L172 236" fill="none" {...S} />
        {/* neck */}
        <rect x="130" y="200" width="40" height="40" fill={C.skin} {...S} />
        {/* head */}
        <ellipse cx="150" cy="140" rx="78" ry="88" fill={C.skin} {...S} />
        {/* ears */}
        <ellipse cx="72" cy="150" rx="12" ry="18" fill={C.skin} {...S} />
        <ellipse cx="228" cy="150" rx="12" ry="18" fill={C.skin} {...S} />
        {/* hair */}
        <path
          d="M72 128 C66 60 110 42 150 44 C200 44 236 66 228 128 C214 96 196 86 176 92 C150 78 110 82 92 104 C84 112 78 120 72 128 Z"
          fill="#2B211C"
          {...S}
        />
        {/* face */}
        {mood === 'shock' && (
          <>
            <circle cx="122" cy="140" r="12" fill="#fff" {...S} strokeWidth={4} />
            <circle cx="178" cy="140" r="12" fill="#fff" {...S} strokeWidth={4} />
            <circle cx="122" cy="141" r="4" fill={C.ink} />
            <circle cx="178" cy="141" r="4" fill={C.ink} />
            <path d="M104 116 L136 112 M164 112 L196 116" fill="none" {...S} />
            <ellipse cx="150" cy="192" rx="16" ry="20" fill="#7A2E2A" {...S} />
          </>
        )}
        {mood === 'tired' && (
          <>
            <path d="M108 144 L136 144 M164 144 L192 144" fill="none" {...S} />
            <path d="M108 156 Q122 162 136 156 M164 156 Q178 162 192 156" fill="none" stroke="#8a5a40" strokeWidth={3} />
            <path d="M130 196 Q150 186 170 196" fill="none" {...S} />
          </>
        )}
        {mood === 'happy' && (
          <>
            <path d="M108 146 Q122 128 136 146 M164 146 Q178 128 192 146" fill="none" {...S} />
            <path d="M118 182 Q150 214 182 182 Z" fill="#7A2E2A" {...S} />
            <ellipse cx="100" cy="176" rx="14" ry="8" fill="#E9877A" opacity={0.6} />
            <ellipse cx="200" cy="176" rx="14" ry="8" fill="#E9877A" opacity={0.6} />
          </>
        )}
        {mood === 'blink' && (
          <>
            <path d="M108 146 Q122 158 136 146 M164 146 Q178 158 192 146" fill="none" {...S} />
            <path d="M128 190 Q150 204 172 190" fill="none" {...S} />
            <ellipse cx="100" cy="176" rx="14" ry="8" fill="#E9877A" opacity={0.6} />
            <ellipse cx="200" cy="176" rx="14" ry="8" fill="#E9877A" opacity={0.6} />
          </>
        )}
        {mood === 'neutral' && (
          <>
            <circle cx="122" cy="142" r="6" fill={C.ink} />
            <circle cx="178" cy="142" r="6" fill={C.ink} />
            <path d="M132 192 Q150 200 168 192" fill="none" {...S} />
          </>
        )}
        <path d="M150 150 Q140 172 152 176" fill="none" {...S} strokeWidth={4} />
        {sweat && <path d="M232 92 Q246 116 236 126 Q222 120 232 92 Z" fill="#9CD3F0" {...S} strokeWidth={3} />}
      </g>
    </svg>
  );
};

const Spark: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#FFF6B0'}) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0 -24 L6 -6 L24 0 L6 6 L0 24 L-6 6 L-24 0 L-6 -6 Z"
    fill={c}
    {...S}
    strokeWidth={3}
  />
);

/** full-body front view in tank top + shorts. patches = 0..1 darkness on the 4 areas */
export const Body: React.FC<{glow?: number; patch?: number[]; checks?: boolean[]}> = ({
  glow = 0,
  patch = [0, 0, 0, 0],
  checks = [false, false, false, false],
}) => {
  const frame = useCurrentFrame();
  const tw = 0.85 + Math.sin(frame * 0.3) * 0.15;
  const dark = (o: number) => `rgba(92,58,40,${0.65 * o})`;
  return (
    <svg width="520" height="760" viewBox="0 0 520 760">
      {/* legs */}
      <path d="M200 430 L190 690 L232 690 L250 450" fill={C.skin} {...S} />
      <path d="M320 430 L330 690 L288 690 L270 450" fill={C.skin} {...S} />
      <path d="M186 690 L236 690 L240 720 L170 720 Z" fill="#fff" {...S} />
      <path d="M334 690 L284 690 L280 720 L350 720 Z" fill="#fff" {...S} />
      {/* shorts */}
      <path d="M180 380 L340 380 L352 520 L272 520 L260 450 L248 520 L168 520 Z" fill="#4F6F9A" {...S} />
      {/* arms (raised a little to show armpits) */}
      <path d="M180 200 C130 220 108 300 96 400 L128 404 C140 320 160 270 188 250" fill={C.skin} {...S} />
      <path d="M340 200 C390 220 412 300 424 400 L392 404 C380 320 360 270 332 250" fill={C.skin} {...S} />
      {/* tank top */}
      <path d="M190 176 L330 176 C340 230 344 300 344 392 L176 392 C176 300 180 230 190 176 Z" fill="#E78F8E" {...S} />
      <path d="M216 176 Q260 220 304 176" fill={C.skin} {...S} />
      {/* head */}
      <rect x="244" y="140" width="32" height="40" fill={C.skin} {...S} />
      <ellipse cx="260" cy="92" rx="58" ry="64" fill={C.skin} {...S} />
      <path d="M202 84 C200 30 240 22 262 24 C300 26 324 44 318 90 C300 60 250 52 218 74 Z" fill="#2B211C" {...S} />
      <path d="M232 98 Q240 90 248 98 M272 98 Q280 90 288 98" fill="none" {...S} strokeWidth={4} />
      <path d="M244 124 Q260 134 276 124" fill="none" {...S} strokeWidth={4} />
      {/* glowing face */}
      {glow > 0 && (
        <g opacity={glow}>
          <ellipse cx="260" cy="92" rx="72" ry="78" fill="none" stroke="#F6DB4C" strokeWidth={6} strokeDasharray="10 14" opacity={0.8} />
          <Spark x={186} y={40} s={tw} />
          <Spark x={334} y={60} s={tw * 0.8} />
          <Spark x={330} y={140} s={tw * 0.6} />
        </g>
      )}
      {/* dark patches: armpits, elbows, knees, ankles */}
      {[
        [[186, 236], [334, 236]],
        [[120, 318], [400, 318]],
        [[212, 580], [308, 580]],
        [[212, 676], [308, 676]],
      ].map((pair, i) =>
        pair.map(([x, y], j) => (
          <ellipse key={`${i}-${j}`} cx={x} cy={y} rx={22} ry={16} fill={dark(patch[i])} />
        ))
      )}
      {checks.map((c, i) => {
        if (!c) return null;
        const [x, y] = [[186, 236], [120, 318], [212, 580], [212, 676]][i];
        return (
          <circle key={i} cx={x} cy={y} r={30} fill="none" stroke="#3E9B4F" strokeWidth={6} strokeDasharray="6 6" />
        );
      })}
    </svg>
  );
};

/** sleeveless top + shorts on a hanger */
export const Clothes: React.FC<{show: number[]}> = ({show}) => (
  <svg width="700" height="420" viewBox="0 0 700 420">
    <g opacity={show[0]} transform={`translate(0 ${(1 - show[0]) * 30})`}>
      <path d="M180 40 Q200 10 220 40" fill="none" {...S} />
      <path d="M120 60 L280 60 L300 70" fill="none" {...S} />
      <path d="M140 80 L170 70 Q200 110 230 70 L260 80 C262 140 270 200 276 330 L124 330 C130 200 138 140 140 80 Z" fill="#E78F8E" {...S} />
      <path d="M150 260 L250 260" stroke="#fff" strokeWidth={6} />
    </g>
    <g opacity={show[1]} transform={`translate(0 ${(1 - show[1]) * 30})`}>
      <path d="M400 110 L600 110 L620 330 L520 330 L500 210 L480 330 L380 330 Z" fill="#4F6F9A" {...S} />
      <path d="M400 140 L600 140" {...S} fill="none" />
      <path d="M500 140 L500 170" {...S} />
    </g>
  </svg>
);

/** skin cross-section like the reference. flakes: 0..1 how many dead flakes remain. scrub: granules progress */
export const SkinSection: React.FC<{flakes?: number; scrub?: number; rough?: boolean}> = ({
  flakes = 1,
  scrub = 0,
  rough = true,
}) => {
  const frame = useCurrentFrame();
  const flakeData = Array.from({length: 13}, (_, i) => ({
    x: 50 + i * 66,
    y: 168 - (i % 3) * 6,
    r: (i * 37) % 30,
  }));
  return (
    <svg width="940" height="440" viewBox="0 0 940 440">
      {/* layers */}
      <rect x="20" y="180" width="900" height="60" fill="#F0C9AE" {...S} />
      <rect x="20" y="240" width="900" height="110" fill="#F2B9B4" {...S} />
      <rect x="20" y="350" width="900" height="70" fill="#F4E1A0" {...S} />
      {[90, 260, 520, 700].map((x) => (
        <ellipse key={x} cx={x} cy={386} rx={36} ry={18} fill="none" stroke="#C9AE60" strokeWidth={3} />
      ))}
      {/* hair follicle */}
      <path d="M340 410 L328 150 L346 150 L352 410 Z" fill="#8A4B3C" {...S} strokeWidth={4} />
      {/* gland */}
      <path d="M560 300 c0 -20 16 -20 16 0 c0 -20 16 -20 16 0 c0 -20 16 -20 16 0" fill="none" {...S} strokeWidth={4} />
      {/* dead skin flakes */}
      {flakeData.map((f, i) => {
        const remove = interpolate(scrub, [i / 13, i / 13 + 0.25], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const visible = flakes * (1 - remove);
        if (visible <= 0.01) return null;
        return (
          <path
            key={i}
            transform={`translate(${f.x + remove * 60} ${f.y - remove * 120}) rotate(${f.r + remove * 90})`}
            d="M-24 4 L-10 -12 L18 -10 L26 6 L4 12 Z"
            fill={rough ? '#B79B84' : '#D8C2AE'}
            opacity={visible}
            {...S}
            strokeWidth={3}
          />
        );
      })}
      {/* scrub granules (ice crystals) sweeping across */}
      {scrub > 0 &&
        Array.from({length: 9}).map((_, i) => {
          const x = interpolate(scrub, [0, 1], [-60, 960]) - i * 44;
          const y = 150 + Math.sin(frame * 0.4 + i) * 8 - (i % 3) * 18;
          return (
            <path
              key={i}
              transform={`translate(${x} ${y}) rotate(${i * 20 + frame * 4})`}
              d="M0 -14 L12 -6 L12 8 L0 14 L-12 8 L-12 -6 Z"
              fill={i % 2 ? C.lavender : '#BFE3F5'}
              {...S}
              strokeWidth={3}
            />
          );
        })}
    </svg>
  );
};

/** scrub jar, ~ 420 wide */
export const Jar: React.FC<{size?: number; sparkle?: boolean}> = ({size = 420, sparkle = true}) => {
  const frame = useCurrentFrame();
  const tw = 0.8 + Math.sin(frame * 0.25) * 0.2;
  return (
    <svg width={size} height={size * 0.95} viewBox="0 0 420 400">
      <ellipse cx="210" cy="370" rx="170" ry="18" fill="rgba(0,0,0,0.12)" />
      {/* lid */}
      <path d="M70 80 L350 80 L350 140 L70 140 Z" fill={C.midnight} {...S} />
      <path d="M70 96 L350 96 M70 112 L350 112 M70 128 L350 128" stroke="#4a4380" strokeWidth={3} />
      {/* body */}
      <path d="M60 140 L360 140 C370 220 370 300 350 360 L70 360 C50 300 50 220 60 140 Z" fill="#9C8FD6" {...S} />
      <path d="M86 160 C80 220 80 290 92 340" stroke="rgba(255,255,255,0.55)" strokeWidth={14} fill="none" strokeLinecap="round" />
      {/* label */}
      <rect x="110" y="180" width="200" height="140" rx="10" fill="#FBF9F3" {...S} strokeWidth={4} />
      <text x="210" y="222" textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize="30" fill={C.midnight}>
        Grace &amp; Glow
      </text>
      <text x="210" y="258" textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize="22" fill={C.purple}>
        Midnight Siren
      </text>
      <text x="210" y="290" textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize="18" fill={C.ink}>
        ICE FRAGRANCE SCRUB
      </text>
      {sparkle && (
        <>
          <Spark x={40} y={60} s={tw} c="#E8F6FF" />
          <Spark x={384} y={180} s={tw * 0.75} c="#E8F6FF" />
          <Spark x={372} y={40} s={tw * 0.5} c="#FFF6B0" />
        </>
      )}
    </svg>
  );
};

/** sorbet scoop in a bowl */
export const Sorbet: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg width="420" height="360" viewBox="0 0 420 360">
      <path d="M80 160 C70 80 140 40 210 50 C290 40 350 90 340 160 Z" fill={C.lavender} {...S} />
      <path d="M100 150 C110 120 130 110 150 118 M220 90 C240 80 260 86 270 100" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          transform={`translate(${120 + i * 45} ${100 + (i % 2) * 30}) rotate(${frame * 2 + i * 30})`}
          d="M0 -8 L7 -3 L7 5 L0 8 L-7 5 L-7 -3 Z"
          fill="#BFE3F5"
          stroke={C.ink}
          strokeWidth={2}
        />
      ))}
      <path d="M50 160 L370 160 C360 250 300 300 210 300 C120 300 60 250 50 160 Z" fill="#FBF9F3" {...S} />
      <path d="M90 200 L330 200" stroke={C.purple} strokeWidth={6} strokeDasharray="14 12" />
    </svg>
  );
};

/** bathtub with bubbles + scent waves */
export const Bath: React.FC<{scent?: number; candle?: number}> = ({scent = 0, candle = 0}) => {
  const frame = useCurrentFrame();
  const draw = scent;
  return (
    <svg width="900" height="520" viewBox="0 0 900 520">
      {/* scent waves */}
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M${380 + i * 60} 230 C${360 + i * 60} 190 ${410 + i * 60} 160 ${385 + i * 60} 120 C${360 + i * 60} 80 ${410 + i * 60} 60 ${390 + i * 60} 20`}
          fill="none"
          stroke="#8E7CC9"
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray="300"
          strokeDashoffset={300 * (1 - draw) + Math.sin(frame * 0.1 + i) * 6}
        />
      ))}
      {/* bubbles */}
      {Array.from({length: 11}).map((_, i) => (
        <circle
          key={i}
          cx={200 + i * 52}
          cy={262 + Math.sin(frame * 0.12 + i) * 6 - (i % 3) * 18}
          r={26 + (i % 3) * 8}
          fill="#fff"
          stroke={C.ink}
          strokeWidth={4}
        />
      ))}
      {/* tub */}
      <path d="M120 280 L780 280 C780 380 720 440 620 440 L280 440 C180 440 120 380 120 280 Z" fill="#F7F3EA" {...S} />
      <path d="M100 270 L800 270 L800 292 L100 292 Z" fill="#E9E3D4" {...S} />
      <path d="M250 440 L230 490 M650 440 L670 490" {...S} />
      {/* candle */}
      <g opacity={candle} transform={`translate(0 ${(1 - candle) * 20})`}>
        <rect x="820" y="380" width="56" height="90" rx="6" fill={C.lavender} {...S} />
        <path d="M848 380 L848 360" {...S} />
        <path d={`M848 356 C836 340 842 320 848 ${304 + Math.sin(frame * 0.5) * 4} C854 320 860 340 848 356 Z`} fill="#F6B73C" {...S} strokeWidth={3} />
      </g>
    </svg>
  );
};

export const Checkbox: React.FC<{on: boolean; size?: number}> = ({on, size = 56}) => {
  const d = useDraw(0, 0.01);
  return (
    <svg width={size} height={size} viewBox="0 0 56 56">
      <rect x="4" y="4" width="48" height="48" rx="6" fill="#fff" {...S} strokeWidth={4} />
      {on && <path d="M12 28 L24 40 L46 12" fill="none" stroke="#2F8A44" strokeWidth={7} strokeLinecap="round" opacity={d || 1} />}
    </svg>
  );
};

/** price tag with SALE burst */
export const PriceTag: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg width="520" height="380" viewBox="0 0 520 380">
      <g transform={`rotate(${-8 + Math.sin(frame * 0.12) * 3} 260 190)`}>
        <path d="M120 80 L420 80 L420 300 L120 300 L40 190 Z" fill="#F6DB4C" {...S} />
        <circle cx="100" cy="190" r="16" fill={'#EEE8DA'} {...S} />
        <text x="270" y="180" textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize="72" fill={C.ink}>
          MURAH
        </text>
        <path d="M170 220 L380 220" stroke={C.red} strokeWidth={6} strokeLinecap="round" />
        <text x="275" y="270" textAnchor="middle" fontFamily={FONT_HAND} fontWeight={700} fontSize="36" fill={C.red}>
          harga promosi
        </text>
      </g>
    </svg>
  );
};

/** clock whose ring fills over `p` */
export const Clock: React.FC<{p: number}> = ({p}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ang = (frame / fps) * 360;
  const R = 128;
  const circ = 2 * Math.PI * R;
  return (
    <svg width="320" height="320" viewBox="0 0 320 320">
      <circle cx="160" cy="160" r={R} fill="none" stroke={C.red} strokeWidth={14} strokeDasharray={circ} strokeDashoffset={circ * (1 - p)} transform="rotate(-90 160 160)" strokeLinecap="round" />
      <circle cx="160" cy="160" r="104" fill="#fff" {...S} />
      {Array.from({length: 12}).map((_, i) => (
        <line key={i} x1="160" y1="66" x2="160" y2="80" stroke={C.ink} strokeWidth={4} transform={`rotate(${i * 30} 160 160)`} />
      ))}
      <line x1="160" y1="160" x2="160" y2="96" stroke={C.ink} strokeWidth={7} strokeLinecap="round" transform={`rotate(${ang} 160 160)`} />
      <line x1="160" y1="160" x2="206" y2="160" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      <circle cx="160" cy="160" r="8" fill={C.ink} />
    </svg>
  );
};

/** yellow shopping bag */
export const Bag: React.FC = () => (
  <svg width="300" height="340" viewBox="0 0 300 340">
    <path d="M100 110 C100 40 200 40 200 110" fill="none" {...S} strokeWidth={8} />
    <path d="M40 110 L260 110 L280 320 L20 320 Z" fill="#F6C93C" {...S} />
    <path d="M40 110 L60 140 L240 140 L260 110" fill="none" stroke="#D9A92A" strokeWidth={5} />
  </svg>
);

export const Arrow: React.FC<{d: string; at: number; w?: number; h?: number}> = ({d, at, w = 200, h = 120}) => {
  const p = useDraw(at, 0.35);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{overflow: 'visible'}}>
      <path d={d} fill="none" {...S} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </svg>
  );
};
