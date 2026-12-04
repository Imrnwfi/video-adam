// Doodles for the "mati pucuk / kesihatan lelaki" Style 2 video. Flat vector, INK 5px outlines.
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {F_SANS, INK} from './ui2';

const L = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/** potted sprout; wilt 0 = upright, 1 = drooping */
export const Sprout: React.FC<{wilt?: number; size?: number}> = ({wilt = 0, size = 300}) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.08) * 3;
  const tip = interpolate(wilt, [0, 1], [0, 1]);
  const stemEnd = {x: 150 + tip * 70, y: 70 + tip * 90};
  return (
    <svg width={size} height={size} viewBox="0 0 300 300" style={{overflow: 'visible'}}>
      <g transform={`rotate(${sway} 150 220)`}>
        <path d={`M150 220 Q150 120 ${stemEnd.x} ${stemEnd.y}`} fill="none" stroke="#3E8E4A" strokeWidth={12} strokeLinecap="round" />
        <path
          d={`M${stemEnd.x} ${stemEnd.y} q${-50 + tip * 40} ${-30 + tip * 50} ${-80 + tip * 50} ${-5 + tip * 60} q${50} ${20} ${80 - tip * 50} ${5 - tip * 60} Z`}
          fill={tip > 0.5 ? '#B5B85A' : '#6BCB5A'}
          {...L}
        />
        <path
          d={`M${stemEnd.x} ${stemEnd.y} q${50 - tip * 10} ${-30 + tip * 70} ${80 - tip * 20} ${-5 + tip * 80} q${-50} ${20} ${-80 + tip * 20} ${5 - tip * 80} Z`}
          fill={tip > 0.5 ? '#A8A04E' : '#5BB84A'}
          {...L}
        />
      </g>
      <path d="M80 210 L220 210 L200 290 L100 290 Z" fill="#D9774A" {...L} strokeWidth={6} />
      <rect x="70" y="196" width="160" height="28" rx="6" fill="#E88B5C" {...L} strokeWidth={6} />
    </svg>
  );
};

/** simple bust of a man. age young/old; mood ok/sad/happy/worried */
export const Man: React.FC<{
  age?: 'young' | 'old';
  mood?: 'ok' | 'sad' | 'happy' | 'worried';
  shirt?: string;
  size?: number;
  zip?: boolean;
}> = ({age = 'young', mood = 'ok', shirt = '#4C7BE8', size = 300, zip = false}) => {
  const frame = useCurrentFrame();
  const blink = frame % 90 < 4;
  const hair = age === 'old' ? '#D9D9D9' : '#2B211C';
  const skin = '#F2C29B';
  const mouth =
    mood === 'happy'
      ? 'M125 175 Q150 200 175 175'
      : mood === 'sad'
        ? 'M128 188 Q150 172 172 188'
        : mood === 'worried'
          ? 'M128 184 Q140 176 150 184 Q160 192 172 184'
          : 'M130 182 L170 182';
  return (
    <svg width={size} height={size * (360 / 300)} viewBox="0 0 300 360" style={{overflow: 'visible'}}>
      {/* body */}
      <path d="M40 360 Q40 250 150 245 Q260 250 260 360 Z" fill={shirt} {...L} strokeWidth={6} />
      <path d="M125 246 L150 280 L175 246" fill="#fff" {...L} />
      {/* neck + head */}
      <rect x="128" y="200" width="44" height="50" fill={skin} {...L} />
      <ellipse cx="150" cy="140" rx="78" ry="88" fill={skin} {...L} strokeWidth={6} />
      {/* ears */}
      <ellipse cx="72" cy="148" rx="12" ry="20" fill={skin} {...L} />
      <ellipse cx="228" cy="148" rx="12" ry="20" fill={skin} {...L} />
      {/* hair */}
      {age === 'young' ? (
        <path d="M72 120 Q70 50 150 48 Q232 50 228 120 Q210 80 170 86 Q140 70 110 90 Q86 96 72 120 Z" fill={hair} {...L} />
      ) : (
        <>
          <path d="M74 136 Q72 96 92 84 L98 130 Z" fill={hair} {...L} />
          <path d="M226 136 Q228 96 208 84 L202 130 Z" fill={hair} {...L} />
          <path d="M104 210 Q150 250 196 210 Q186 196 150 200 Q114 196 104 210 Z" fill={hair} {...L} />
          <path d="M100 92 Q110 86 124 90 M100 104 Q112 98 124 102" stroke="#BFA58C" strokeWidth={4} fill="none" strokeLinecap="round" />
        </>
      )}
      {/* brows */}
      <path
        d={mood === 'sad' || mood === 'worried' ? 'M104 112 L132 104 M168 104 L196 112' : 'M104 106 L132 104 M168 104 L196 106'}
        stroke={age === 'old' ? '#9A9A9A' : INK}
        strokeWidth={7}
        strokeLinecap="round"
      />
      {/* eyes */}
      {blink ? (
        <path d="M108 136 L130 136 M170 136 L192 136" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      ) : (
        <>
          <circle cx="119" cy="136" r="9" fill={INK} />
          <circle cx="181" cy="136" r="9" fill={INK} />
        </>
      )}
      {age === 'old' && (
        <g fill="none" stroke={INK} strokeWidth={4}>
          <circle cx="119" cy="136" r="22" />
          <circle cx="181" cy="136" r="22" />
          <path d="M141 136 L159 136" />
        </g>
      )}
      {/* mouth */}
      {zip ? (
        <g>
          <path d="M120 182 L180 182" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          {[128, 140, 152, 164, 176].map((x) => (
            <path key={x} d={`M${x} 174 L${x} 190`} stroke={INK} strokeWidth={4} />
          ))}
        </g>
      ) : (
        <path d={mouth} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      )}
      {mood === 'sad' && <path d="M196 150 q8 16 0 24 q-8 -8 0 -24 Z" fill="#7FD0F5" {...L} strokeWidth={3} />}
      {mood === 'worried' && <path d="M222 80 q10 18 0 26 q-10 -8 0 -26 Z" fill="#7FD0F5" {...L} strokeWidth={3} />}
    </svg>
  );
};

/** battery meter; level 0..1, charging bolt optional */
export const Battery: React.FC<{level: number; charge?: boolean; label?: string}> = ({level, charge = false, label}) => {
  const c = level > 0.6 ? '#5BE08A' : level > 0.3 ? '#FFD84A' : '#F0435A';
  return (
    <svg width="380" height="210" viewBox="0 0 380 210" style={{overflow: 'visible'}}>
      <rect x="10" y="20" width="320" height="170" rx="26" fill="#fff" {...L} strokeWidth={9} />
      <rect x="330" y="72" width="34" height="66" rx="8" fill={INK} />
      <rect x="32" y="42" width={Math.max(0, 276 * level)} height="126" rx="14" fill={c} />
      {charge && <path d="M190 48 L140 112 L176 112 L160 164 L218 92 L180 92 Z" fill="#fff" {...L} strokeWidth={6} />}
      {label && (
        <text x="170" y="-12" textAnchor="middle" fontFamily={F_SANS} fontWeight={900} fontSize={40} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">
          {label}
        </text>
      )}
    </svg>
  );
};

/** big name card */
export const TermCard: React.FC<{p: number}> = ({p}) => (
  <div
    style={{
      width: 860,
      background: '#fff',
      border: `7px solid ${INK}`,
      borderRadius: 32,
      boxShadow: '12px 14px 0 rgba(0,0,0,0.3)',
      padding: '36px 30px 40px',
      textAlign: 'center',
      boxSizing: 'border-box',
    }}
  >
    <div style={{fontFamily: F_SANS, fontWeight: 900, fontStyle: 'italic', fontSize: 66, color: INK, lineHeight: 1.02, letterSpacing: -1}}>
      ERECTILE
      <br />
      DYSFUNCTION
    </div>
    <div
      style={{
        display: 'inline-block',
        marginTop: 26,
        background: '#F0435A',
        color: '#fff',
        border: `6px solid ${INK}`,
        borderRadius: 24,
        padding: '4px 50px',
        fontFamily: F_SANS,
        fontWeight: 900,
        fontSize: 120,
        transform: `scale(${interpolate(p, [0, 1], [0, 1], {extrapolateRight: 'clamp'})})`,
      }}
    >
      ED
    </div>
  </div>
);

type IconKind = 'blood' | 'sugar' | 'pressure' | 'scale' | 'stress' | 'plate' | 'sleep' | 'pill' | 'zinc' | 'vitb' | 'taurin' | 'food' | 'doctor' | 'fruit';

const Icon: React.FC<{kind: IconKind}> = ({kind}) => {
  const frame = useCurrentFrame();
  switch (kind) {
    case 'blood':
      return (
        <g>
          <path d="M20 90 Q70 50 120 90 T220 90" fill="none" stroke="#B8323F" strokeWidth={34} strokeLinecap="round" />
          <path d="M20 90 Q70 50 120 90 T220 90" fill="none" stroke="#F0435A" strokeWidth={20} strokeLinecap="round" />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={30 + ((frame * 3 + i * 70) % 190)} cy={90 + Math.sin((frame * 3 + i * 70) / 32) * 18} r="8" fill="#fff" />
          ))}
          <path d="M120 30 L120 150" stroke={INK} strokeWidth={8} strokeDasharray="10 10" />
        </g>
      );
    case 'sugar':
      return (
        <g>
          <rect x="40" y="40" width="80" height="80" rx="10" fill="#fff" {...L} />
          <rect x="110" y="70" width="80" height="80" rx="10" fill="#F4F4F4" {...L} />
          <path d="M60 60 L70 70 M80 90 L90 100 M140 100 L150 110" stroke="#C9C9C9" strokeWidth={6} />
          <path d="M80 160 L200 160" stroke={INK} strokeWidth={6} />
        </g>
      );
    case 'pressure':
      return (
        <g>
          <path d="M30 140 A90 90 0 0 1 210 140" fill="#fff" {...L} strokeWidth={8} />
          <path d="M40 140 A80 80 0 0 1 80 72" fill="none" stroke="#5BE08A" strokeWidth={14} />
          <path d="M84 70 A80 80 0 0 1 156 70" fill="none" stroke="#FFD84A" strokeWidth={14} />
          <path d="M160 72 A80 80 0 0 1 200 140" fill="none" stroke="#F0435A" strokeWidth={14} />
          <path d={`M120 140 L${120 + 70 * Math.cos(-0.5 + Math.sin(frame * 0.3) * 0.1)} ${140 + 70 * Math.sin(-0.5 + Math.sin(frame * 0.3) * 0.1)}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
          <circle cx="120" cy="140" r="12" fill={INK} />
        </g>
      );
    case 'scale':
      return (
        <g>
          <rect x="30" y="50" width="180" height="110" rx="20" fill="#E7EEF5" {...L} strokeWidth={7} />
          <rect x="70" y="66" width="100" height="40" rx="8" fill="#fff" {...L} />
          <text x="120" y="98" textAnchor="middle" fontFamily={F_SANS} fontWeight={900} fontSize={30} fill="#F0435A">
            !!!
          </text>
          <ellipse cx="85" cy="135" rx="22" ry="12" fill="#C9D3DE" {...L} strokeWidth={4} />
          <ellipse cx="155" cy="135" rx="22" ry="12" fill="#C9D3DE" {...L} strokeWidth={4} />
        </g>
      );
    case 'stress':
      return (
        <g>
          <path d="M50 100 Q30 60 70 50 Q80 20 120 30 Q160 10 180 50 Q220 60 200 100 Q210 130 170 128 L70 128 Q30 130 50 100 Z" fill="#7A7F95" {...L} strokeWidth={7} />
          <path d={`M120 120 L100 160 L126 160 L110 ${196 + Math.sin(frame * 0.6) * 4}`} fill="none" stroke="#FFD84A" strokeWidth={12} strokeLinejoin="round" />
        </g>
      );
    case 'plate':
      return (
        <g>
          <circle cx="120" cy="100" r="80" fill="#fff" {...L} strokeWidth={7} />
          <circle cx="120" cy="100" r="56" fill="#F4F4F4" {...L} strokeWidth={4} />
          <circle cx="100" cy="90" r="18" fill="#6BCB5A" {...L} strokeWidth={4} />
          <path d="M120 110 L160 80 L160 120 Z" fill="#F08A5A" {...L} strokeWidth={4} />
          <ellipse cx="110" cy="124" rx="22" ry="12" fill="#FFE9A8" {...L} strokeWidth={4} />
        </g>
      );
    case 'sleep':
      return (
        <g>
          <path d="M150 30 A70 70 0 1 0 200 140 A56 56 0 1 1 150 30 Z" fill="#FFD84A" {...L} strokeWidth={7} />
          <text x="170" y="70" fontFamily={F_SANS} fontWeight={900} fontSize={40} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke" transform={`translate(0 ${Math.sin(frame * 0.1) * 6})`}>
            Z
          </text>
          <text x="200" y="40" fontFamily={F_SANS} fontWeight={900} fontSize={28} fill="#fff" stroke={INK} strokeWidth={5} paintOrder="stroke">
            z
          </text>
        </g>
      );
    case 'pill':
      return (
        <g transform="rotate(-30 120 100)">
          <rect x="40" y="70" width="160" height="64" rx="32" fill="#fff" {...L} strokeWidth={7} />
          <path d="M120 70 L120 134 L72 134 Q40 134 40 102 Q40 70 72 70 Z" fill="#FFB347" {...L} strokeWidth={7} />
        </g>
      );
    case 'zinc':
    case 'vitb':
    case 'taurin': {
      const t = kind === 'zinc' ? ['Zn', '30', '#9FB8D8'] : kind === 'vitb' ? ['B', 'kompleks', '#FFB347'] : ['Tau', 'amino', '#C99BEA'];
      return (
        <g>
          <rect x="40" y="20" width="160" height="160" rx="18" fill={t[2]} {...L} strokeWidth={7} />
          <text x="120" y="122" textAnchor="middle" fontFamily={F_SANS} fontWeight={900} fontSize={t[0].length > 2 ? 62 : 82} fill={INK}>
            {t[0]}
          </text>
          <text x="120" y="160" textAnchor="middle" fontFamily={F_SANS} fontWeight={800} fontSize={22} fill={INK}>
            {kind === 'zinc' ? '' : t[1]}
          </text>
          {kind === 'zinc' && (
            <text x="58" y="54" fontFamily={F_SANS} fontWeight={800} fontSize={24} fill={INK}>
              30
            </text>
          )}
        </g>
      );
    }
    case 'food':
      return (
        <g>
          <path d="M40 120 Q40 60 120 60 Q200 60 200 120 Z" fill="#F2B55A" {...L} strokeWidth={7} />
          <rect x="34" y="118" width="172" height="24" rx="10" fill="#6BCB5A" {...L} />
          <path d="M40 142 L200 142 Q200 170 170 170 L70 170 Q40 170 40 142 Z" fill="#E8964A" {...L} strokeWidth={7} />
          {[80, 120, 160].map((x) => (
            <ellipse key={x} cx={x} cy={84} rx="6" ry="3" fill="#FFF3C9" />
          ))}
        </g>
      );
    case 'doctor':
      return (
        <g>
          <circle cx="120" cy="100" r="80" fill="#fff" {...L} strokeWidth={7} />
          <rect x="102" y="46" width="36" height="108" rx="6" fill="#F0435A" />
          <rect x="66" y="82" width="108" height="36" rx="6" fill="#F0435A" />
        </g>
      );
    case 'fruit':
      return (
        <g>
          <circle cx="80" cy="110" r="46" fill="#F0435A" {...L} strokeWidth={6} />
          <path d="M80 64 Q84 44 96 36" stroke={INK} strokeWidth={6} fill="none" />
          <path d="M96 40 Q120 30 118 54 Q100 58 96 40 Z" fill="#6BCB5A" {...L} strokeWidth={4} />
          <path d="M150 60 L200 160 L130 150 Z" fill="#FF9A3C" {...L} strokeWidth={6} />
          <path d="M150 60 L140 34 M150 60 L166 36 M150 60 L156 30" stroke="#3E8E4A" strokeWidth={7} strokeLinecap="round" />
        </g>
      );
  }
};

/** square icon card with label underneath */
export const IconCard: React.FC<{kind: IconKind; label: string; color?: string; w?: number}> = ({kind, label, color = '#fff', w = 300}) => (
  <div
    style={{
      width: w,
      background: color,
      border: `6px solid ${INK}`,
      borderRadius: 28,
      boxShadow: '9px 10px 0 rgba(0,0,0,0.3)',
      padding: '14px 10px 18px',
      boxSizing: 'border-box',
      textAlign: 'center',
    }}
  >
    <svg width={w * 0.7} height={w * 0.6} viewBox="0 0 240 200" style={{overflow: 'visible'}}>
      <Icon kind={kind} />
    </svg>
    <div style={{fontFamily: F_SANS, fontWeight: 900, fontStyle: 'italic', fontSize: w * 0.12, color: INK, lineHeight: 1.05, textTransform: 'uppercase'}}>{label}</div>
  </div>
);

/** bare icon (no card) */
export const BareIcon: React.FC<{kind: IconKind; size?: number}> = ({kind, size = 240}) => (
  <svg width={size} height={size * (200 / 240)} viewBox="0 0 240 200" style={{overflow: 'visible'}}>
    <Icon kind={kind} />
  </svg>
);

/** warning triangle */
export const Warn: React.FC<{size?: number}> = ({size = 160}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" style={{transform: `rotate(${Math.sin(frame * 0.3) * 6}deg)`}}>
      <path d="M80 14 L150 142 L10 142 Z" fill="#FFD84A" {...L} strokeWidth={8} />
      <path d="M80 56 L80 98" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <circle cx="80" cy="122" r="8" fill={INK} />
    </svg>
  );
};

/** checklist row */
export const CheckRow: React.FC<{text: string; done: number; color?: string}> = ({text, done, color = '#fff'}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 26,
      width: 780,
      background: color,
      border: `6px solid ${INK}`,
      borderRadius: 24,
      boxShadow: '8px 9px 0 rgba(0,0,0,0.3)',
      padding: '16px 26px',
      boxSizing: 'border-box',
    }}
  >
    <svg width="84" height="84" viewBox="0 0 84 84">
      <rect x="6" y="6" width="72" height="72" rx="14" fill="#fff" {...L} strokeWidth={7} />
      <path
        d="M20 44 L36 60 L66 22"
        fill="none"
        stroke="#2FB866"
        strokeWidth={12}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="80"
        strokeDashoffset={80 * (1 - done)}
      />
    </svg>
    <div style={{fontFamily: F_SANS, fontWeight: 900, fontStyle: 'italic', fontSize: 54, color: INK, textTransform: 'uppercase'}}>{text}</div>
  </div>
);

/** generic multivitamin bottle (illustration only, not a packshot) */
export const Bottle: React.FC<{name: string; sub?: string; size?: number; stamp?: number}> = ({name, sub = '', size = 380, stamp = 0}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'relative', width: size, height: size * 1.4}}>
      <svg width={size} height={size * 1.4} viewBox="0 0 300 420" style={{overflow: 'visible', transform: `translateY(${Math.sin(frame * 0.08) * 8}px)`}}>
        <ellipse cx="150" cy="410" rx="110" ry="14" fill="rgba(0,0,0,0.25)" />
        <rect x="90" y="20" width="120" height="70" rx="12" fill="#1F2A44" {...L} strokeWidth={7} />
        {[104, 124, 144, 164, 184].map((x) => (
          <path key={x} d={`M${x} 28 L${x} 82`} stroke="#3A4A6E" strokeWidth={5} />
        ))}
        <path d="M70 90 L230 90 Q270 110 270 160 L270 380 Q270 400 250 400 L50 400 Q30 400 30 380 L30 160 Q30 110 70 90 Z" fill="#F7F7F2" {...L} strokeWidth={7} />
        <rect x="30" y="170" width="240" height="170" fill="#2F5FD0" stroke={INK} strokeWidth={6} />
        <rect x="30" y="300" width="240" height="40" fill="#FFB347" stroke={INK} strokeWidth={6} />
        <text x="150" y="226" textAnchor="middle" fontFamily={F_SANS} fontWeight={900} fontSize={name.length > 9 ? 38 : 46} fill="#fff">
          {name}
        </text>
        <text x="150" y="272" textAnchor="middle" fontFamily={F_SANS} fontWeight={800} fontStyle="italic" fontSize={32} fill="#FFD84A">
          {sub}
        </text>
        <text x="150" y="330" textAnchor="middle" fontFamily={F_SANS} fontWeight={900} fontSize={22} fill={INK}>
          MULTIVITAMIN
        </text>
        <path d="M56 120 Q48 150 50 200" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.8} />
      </svg>
      {stamp > 0 && (
        <div
          style={{
            position: 'absolute',
            left: -30,
            top: size * 0.55,
            transform: `rotate(-16deg) scale(${interpolate(stamp, [0, 1], [2.2, 1])})`,
            opacity: Math.min(1, stamp * 2),
            border: '10px solid #F0435A',
            borderRadius: 18,
            color: '#F0435A',
            background: 'rgba(255,255,255,0.88)',
            fontFamily: F_SANS,
            fontWeight: 900,
            fontSize: 70,
            padding: '2px 26px',
            whiteSpace: 'nowrap',
          }}
        >
          BUKAN UBAT
        </div>
      )}
    </div>
  );
};

/** counter bubble 0 -> n */
export const Counter: React.FC<{n: number; p: number; label: string}> = ({n, p, label}) => (
  <div style={{textAlign: 'center'}}>
    <div
      style={{
        width: 330,
        height: 330,
        borderRadius: 165,
        background: '#FFD84A',
        border: `8px solid ${INK}`,
        boxShadow: '10px 12px 0 rgba(0,0,0,0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: F_SANS,
        fontWeight: 900,
        fontSize: 170,
        color: INK,
      }}
    >
      {Math.round(n * Math.min(1, p))}
    </div>
    <div style={{marginTop: 14, fontFamily: F_SANS, fontWeight: 900, fontStyle: 'italic', fontSize: 46, color: '#fff', WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke fill', textTransform: 'uppercase'}}>
      {label}
    </div>
  </div>
);

/** arrow */
export const Arrow2: React.FC<{w?: number; color?: string}> = ({w = 160, color = '#fff'}) => (
  <svg width={w} height="90" viewBox="0 0 160 90">
    <path d="M10 45 L120 45 M96 14 L140 45 L96 76" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10 45 L120 45 M96 14 L140 45 L96 76" fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** ringing alarm bell */
export const Bell: React.FC<{size?: number}> = ({size = 260}) => {
  const frame = useCurrentFrame();
  const r = Math.sin(frame * 0.9) * 14;
  return (
    <svg width={size} height={size} viewBox="0 0 260 260" style={{overflow: 'visible'}}>
      <g transform={`rotate(${r} 130 40)`}>
        <path d="M130 30 Q60 40 60 130 L46 190 L214 190 L200 130 Q200 40 130 30 Z" fill="#FFD84A" {...L} strokeWidth={8} />
        <circle cx="130" cy="210" r="22" fill="#FFB347" {...L} strokeWidth={7} />
        <circle cx="130" cy="26" r="12" fill="#FFD84A" {...L} strokeWidth={6} />
      </g>
      <path d="M30 70 Q14 110 30 150 M230 70 Q246 110 230 150" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={Math.abs(Math.sin(frame * 0.4))} />
    </svg>
  );
};

/** heart with shield */
export const Shield: React.FC<{size?: number}> = ({size = 300}) => (
  <svg width={size} height={size * 1.1} viewBox="0 0 300 330" style={{overflow: 'visible'}}>
    <path d="M150 20 L270 60 Q270 230 150 310 Q30 230 30 60 Z" fill="#2F5FD0" {...L} strokeWidth={9} />
    <path d="M150 40 L250 74 Q250 216 150 286 Z" fill="#4C7BE8" />
    <path d="M150 230 C60 170 80 100 130 110 Q146 114 150 132 Q154 114 170 110 C220 100 240 170 150 230 Z" fill="#F0435A" {...L} strokeWidth={7} />
  </svg>
);

/** cartoon shopping bag (yellow), for the CTA */
export const YellowBag: React.FC<{size?: number}> = ({size = 320}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 300 300" style={{overflow: 'visible', transform: `rotate(${Math.sin(frame * 0.15) * 4}deg)`}}>
      <path d="M100 100 Q100 30 150 30 Q200 30 200 100" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d="M50 90 L250 90 L270 280 L30 280 Z" fill="#FFC928" {...L} strokeWidth={9} />
      <circle cx="110" cy="130" r="9" fill={INK} />
      <circle cx="190" cy="130" r="9" fill={INK} />
    </svg>
  );
};

/** pointing hand / tap */
export const Tap: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 1 + Math.abs(Math.sin(frame * 0.2)) * 0.12;
  return (
    <svg width="160" height="160" viewBox="0 0 160 160" style={{transform: `scale(${s})`}}>
      <circle cx="60" cy="50" r="40" fill="none" stroke="#fff" strokeWidth={8} opacity={0.8} />
      <path d="M60 50 L60 110 L44 96 Q30 90 30 104 L60 150 L130 150 L136 96 Q136 84 122 84 L120 84 Q118 72 104 74 Q100 62 86 66 L80 66 L80 50 Q80 36 70 36 Q60 36 60 50 Z" fill="#F2C29B" {...L} strokeWidth={6} />
    </svg>
  );
};
