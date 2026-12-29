// BiteHaus — 16:9 FYP app promo (30s). Kinetic typography + phone mockups of the user's own app screenshots.
// Palette from the app: navy header, clean white, warm orange primary buttons.
import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

export const BITEHAUS_S = 30;
const NAVY = '#1F2B5C';
const NAVY2 = '#2A3A7A';
const ORANGE = '#F7801E';
const WHITE = '#FFFFFF';
const INK = '#16204A';
const F = 'Poppins';

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], cl);
const eo = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
const eio = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
const useSp = (at: number, damping = 12, mass = 0.6) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - Math.round(at * fps), fps, config: {damping, mass, stiffness: 140}});
};

/* timeline (s) — VO lines start at 0.15, 3.6, 6.5, 11.5, 16.5, 21.9, 24.8 */
const T = {hero: 3.4, split: 6.4, staying: 8.75, fan: 11.4, box: 12.85, ar: 14.0, pay: 16.4, fpx: 17.6, duit: 18.3, rewards: 19.4, punch: 21.8, order: 22.1, done: 22.72, end: 24.4};

/* ---------- reusable pieces ---------- */
const Phone: React.FC<{src: string; w?: number; style?: React.CSSProperties; shadow?: boolean; children?: React.ReactNode}> = ({src, w = 380, style, shadow = true, children}) => {
  const h = w * 2.06;
  const b = w * 0.035;
  return (
    <div style={{position: 'absolute', width: w, height: h, borderRadius: w * 0.14, background: '#0D0F17', boxShadow: shadow ? '0 40px 80px rgba(16,22,60,0.35), 0 10px 24px rgba(16,22,60,0.25), inset 0 0 0 2px #3A3E4C' : undefined, ...style}}>
      <div style={{position: 'absolute', left: b, top: b, right: b, bottom: b, borderRadius: w * 0.115, overflow: 'hidden', background: WHITE}}>
        <Img src={staticFile(`bitehaus/${src}`)} style={{position: 'absolute', left: 0, top: w * 0.07, width: '100%'}} />
        {/* clean status bar */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: w * 0.075, background: src === 'checkout.jpg' ? '#1E2A5A' : WHITE, display: 'flex', alignItems: 'center', padding: `0 ${w * 0.09}px`, justifyContent: 'space-between', fontFamily: F, fontWeight: 600, fontSize: w * 0.034, color: src === 'checkout.jpg' ? WHITE : '#111'}}>
          <span>9:41</span>
          <span style={{letterSpacing: 2}}>▮▮▮ ▰</span>
        </div>
        {children}
      </div>
      <div style={{position: 'absolute', left: '50%', top: b + w * 0.018, width: w * 0.28, height: w * 0.075, marginLeft: -w * 0.14, borderRadius: 999, background: '#0D0F17'}} />
    </div>
  );
};
const Photo: React.FC<{src: string; w: number; style?: React.CSSProperties}> = ({src, w, style}) => (
  <div style={{position: 'absolute', width: w, height: w * 0.72, borderRadius: 28, overflow: 'hidden', border: '8px solid #fff', boxShadow: '0 24px 50px rgba(16,22,60,0.28)', ...style}}>
    <Img src={staticFile(`bitehaus/${src}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
  </div>
);
// thick curved ribbon swipe (SVG stroke drawn along a path)
const Ribbon: React.FC<{t: number; t0: number; dur: number; color: string; d: string; width?: number; tail?: boolean; opacity?: number}> = ({t, t0, dur, color, d, width = 220, tail = true, opacity = 1}) => {
  const k = eio(t, t0, t0 + dur);
  const k2 = tail ? eio(t, t0 + dur * 0.55, t0 + dur * 1.35) : 0;
  if (k <= 0 || k2 >= 1) return null;
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, opacity}}>
      <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={`${k - k2} 2`} strokeDashoffset={-k2} />
    </svg>
  );
};
const Word: React.FC<{t: number; at: number; text: string; size: number; color: string; y?: number; weight?: number; from?: 'pop' | 'up' | 'left'}> = ({t, at, text, size, color, y = 540, weight = 800, from = 'pop'}) => {
  const s = useSp(at, 11, 0.5);
  if (t < at) return null;
  const tr = from === 'pop' ? `translate(-50%,-50%) scale(${0.6 + 0.4 * s})` : from === 'up' ? `translate(-50%,${-50 + (1 - s) * 60}%)` : `translate(${-50 - (1 - s) * 30}%,-50%)`;
  return <div style={{position: 'absolute', left: 960, top: y, transform: tr, opacity: Math.min(1, s * 1.6), fontFamily: F, fontWeight: weight, fontSize: size, color, letterSpacing: -size * 0.04, whiteSpace: 'nowrap', lineHeight: 1}}>{text}</div>;
};

/* ---------- scenes ---------- */
const Hook: React.FC<{t: number}> = ({t}) => {
  const beats = [
    {at: 0, end: 0.75, bg: WHITE, fg: INK, text: 'dessert.', size: 300},
    {at: 0.75, end: 1.45, bg: NAVY, fg: WHITE, text: 'craving dessert', size: 200},
    {at: 1.45, end: 2.2, bg: WHITE, fg: INK, text: 'but tired of', size: 220},
    {at: 2.2, end: 3.4, bg: ORANGE, fg: WHITE, text: 'WhatsApp orders?', size: 170},
  ];
  const b = beats.find((x) => t >= x.at && t < x.end) ?? beats[3];
  const zoom = 1 + 0.06 * lin(t, b.at, b.end);
  return (
    <AbsoluteFill style={{background: b.bg}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`}}>
        <Word key={b.text} t={t} at={b.at} text={b.text} size={b.size} color={b.fg} />
      </div>
      {b.text === 'WhatsApp orders?' && (
        <>
          {[0, 1, 2].map((i) => {
            const k = eo(t, 2.5 + i * 0.18, 2.8 + i * 0.18);
            return (
              <div key={i} style={{position: 'absolute', left: [260, 1430, 1500][i], top: [180, 150, 760][i], transform: `scale(${k}) rotate(${[-8, 6, -4][i]}deg)`, opacity: k, background: '#DCF8C6', color: '#1A2A1A', fontFamily: F, fontWeight: 600, fontSize: 30, padding: '16px 26px', borderRadius: 22, boxShadow: '0 12px 30px rgba(0,0,0,0.18)'}}>
                {['Kak, brownie ada lagi?', 'Bila boleh pickup ya?', 'Dah transfer, check ye!'][i]}
              </div>
            );
          })}
        </>
      )}
    </AbsoluteFill>
  );
};

const Hero: React.FC<{t: number}> = ({t}) => {
  const lt = t - T.hero;
  const ph = eo(t, T.hero, T.hero + 0.7);
  const bob = (p: number) => Math.sin((t + p) * 2.2) * 10;
  const ti = useSp(T.hero + 0.25, 12);
  return (
    <AbsoluteFill style={{background: WHITE, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 960 - 520, top: 300, width: 1040, height: 1040, borderRadius: '50%', background: `radial-gradient(circle, ${NAVY2} 0%, ${NAVY} 70%)`, transform: `scale(${0.4 + 0.6 * eo(t, T.hero, T.hero + 0.8)})`}} />
      <Ribbon t={t} t0={T.hero} dur={0.9} color={ORANGE} width={150} tail={false} opacity={0.9} d="M -200 980 C 300 700, 600 1150, 960 900 S 1600 620, 2150 820" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 96, color: INK, letterSpacing: -3, transform: `translateY(${(1 - ti) * 40}px)`, opacity: ti}}>
        <span style={{color: ORANGE}}>BiteHaus</span> solved it.
      </div>
      <Photo src="pandan.jpg" w={380} style={{left: 260 - (1 - eo(t, T.hero + 0.3, T.hero + 0.9)) * 500, top: 430 + bob(0), transform: 'rotate(-8deg)'}} />
      <Photo src="tiramisu.jpg" w={360} style={{left: 1290 + (1 - eo(t, T.hero + 0.4, T.hero + 1.0)) * 500, top: 470 + bob(1.3), transform: 'rotate(7deg)'}} />
      <div style={{position: 'absolute', left: 960 - 190, top: 230 + (1 - ph) * 900, transform: `rotate(${(1 - ph) * -6}deg) scale(${1 + 0.03 * lin(lt, 0.8, 3)})`}}>
        <Phone src="menu.jpg" w={380} style={{position: 'relative'}} />
      </div>
    </AbsoluteFill>
  );
};

const Card: React.FC<{t: number; x: number; on: number; title: string; sub: string; icon: React.ReactNode; enter: number}> = ({t, x, on, title, sub, icon, enter}) => {
  const k = eo(t, enter, enter + 0.5);
  return (
    <div style={{position: 'absolute', left: x, top: 330, width: 560, height: 470, borderRadius: 40, background: WHITE, border: `5px solid ${on > 0.5 ? ORANGE : '#E6E8F0'}`, boxShadow: `0 ${20 + 20 * on}px ${50 + 30 * on}px rgba(31,43,92,${0.12 + 0.18 * on})`, transform: `translateY(${(1 - k) * 120 - on * 16}px) scale(${0.96 + 0.06 * on})`, opacity: k * (0.55 + 0.45 * Math.max(on, 0.3) + 0.15), overflow: 'hidden'}}>
      {icon}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 70, textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 64, color: on > 0.5 ? ORANGE : INK, letterSpacing: 2}}>{title}</div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 34, textAlign: 'center', fontFamily: F, fontWeight: 600, fontSize: 28, color: '#6A7094'}}>{sub}</div>
    </div>
  );
};
const Split: React.FC<{t: number}> = ({t}) => {
  const pick = eio(t, T.split + 0.6, T.split + 0.9) * (1 - eio(t, T.staying - 0.1, T.staying + 0.2));
  const del = eio(t, T.staying - 0.1, T.staying + 0.2);
  const route = eio(t, T.staying + 0.9, T.fan - 0.3);
  // scooter along route
  const rp = (u: number) => ({x: 90 + 380 * u, y: 230 - 120 * Math.sin(u * Math.PI * 0.9) + 40 * u});
  const sc = rp(route);
  return (
    <AbsoluteFill style={{background: '#F5F6FB', overflow: 'hidden'}}>
      <Ribbon t={t} t0={T.split - 0.1} dur={0.8} color={NAVY} width={260} d="M -300 300 C 400 -100, 900 900, 2200 500" />
      <Ribbon t={t} t0={T.split + 0.5} dur={0.9} color={ORANGE} width={140} opacity={0.85} d="M -200 900 C 500 650, 700 1000, 1100 760 S 1700 600, 2150 860" />
      <Ribbon t={t} t0={T.staying - 0.2} dur={0.9} color={ORANGE} width={140} opacity={0.85} d="M 2150 200 C 1500 420, 1200 80, 900 300 S 300 420, -200 250" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 72, color: INK, letterSpacing: -2}}>
        {t < T.staying ? (
          <span>Heading out? <span style={{color: ORANGE}}>Pick it up.</span></span>
        ) : (
          <span>Staying in? <span style={{color: ORANGE}}>Get it delivered.</span></span>
        )}
      </div>
      <Card
        t={t}
        x={330}
        on={pick}
        enter={T.split + 0.15}
        title="PICKUP"
        sub="Ready at the counter"
        icon={
          <svg width={560} height={330} viewBox="0 0 560 330">
            <circle cx={280} cy={170} r={110} fill={pick > 0.5 ? ORANGE : NAVY} />
            {/* fork */}
            <g fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round">
              <path d="M 240 110 L 240 150 M 222 110 L 222 145 Q 222 170 240 170 Q 258 170 258 145 L 258 110 M 240 170 L 240 240" />
              {/* knife */}
              <path d="M 320 240 L 320 110 Q 352 135 344 185 L 320 190" />
            </g>
          </svg>
        }
      />
      <Card
        t={t}
        x={1030}
        on={del}
        enter={T.split + 0.3}
        title="DELIVERY"
        sub="Tracked live on the map"
        icon={
          <svg width={560} height={330} viewBox="0 0 560 330">
            <rect x={40} y={40} width={480} height={260} rx={26} fill="#EEF1FA" />
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M 40 ${90 + i * 60} L 520 ${70 + i * 66}`} stroke="#DDE2F2" strokeWidth={10} />
            ))}
            <path d={`M 90 230 ${Array.from({length: 21}, (_, i) => `L ${rp(i / 20).x} ${rp(i / 20).y}`).join(' ')}`} fill="none" stroke={ORANGE} strokeWidth={8} strokeDasharray="4 14" strokeLinecap="round" opacity={0.4 + 0.6 * del} />
            <path d={`M 90 230 ${Array.from({length: 21}, (_, i) => `L ${rp((i / 20) * route).x} ${rp((i / 20) * route).y}`).join(' ')}`} fill="none" stroke={ORANGE} strokeWidth={8} strokeLinecap="round" />
            <g transform={`translate(${rp(1).x} ${rp(1).y - 30})`}>
              <path d="M 0 30 C -26 0 -22 -24 0 -24 C 22 -24 26 0 0 30 Z" fill={NAVY} />
              <circle cx={0} cy={-6} r={8} fill="#fff" />
            </g>
            <g transform={`translate(${sc.x} ${sc.y})`}>
              <circle r={30 + 6 * Math.sin(t * 8) * del} fill={ORANGE} opacity={0.2 * del} />
              <circle r={24} fill={del > 0.5 ? ORANGE : NAVY} />
              {/* scooter glyph */}
              <g fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round">
                <circle cx={-9} cy={7} r={5} />
                <circle cx={10} cy={7} r={5} />
                <path d="M -9 7 L 2 7 L 6 -8 L 12 -8 M 2 -1 L -6 -1" />
              </g>
            </g>
            {del > 0.5 && (
              <g opacity={eo(t, T.staying + 0.4, T.staying + 0.8)}>
                <rect x={310} y={58} width={190} height={46} rx={23} fill={NAVY} />
                <circle cx={334} cy={81} r={7} fill="#4ADE80" opacity={0.6 + 0.4 * Math.sin(t * 6)} />
                <text x={350} y={90} fontFamily={F} fontWeight={700} fontSize={22} fill="#fff">LIVE · 8 min</text>
              </g>
            )}
          </svg>
        }
      />
    </AbsoluteFill>
  );
};

const Fan: React.FC<{t: number}> = ({t}) => {
  const circ = eio(t, T.fan, T.fan + 0.55);
  const fan = (i: number) => eo(t, T.fan + 0.35 + i * 0.08, T.fan + 1.0 + i * 0.08);
  const focus = t < T.box ? 0 : t < T.ar ? 1 : 2;
  const label = ['pick your favorite', 'build your box', 'view it in 3D & AR'][focus];
  const lab0 = [T.fan + 0.3, T.box, T.ar][focus];
  const cfg = [
    {src: 'menu.jpg', x: -470, r: -13, y: 60},
    {src: 'box.jpg', x: 0, r: 0, y: 0},
    {src: 'ar.jpg', x: 470, r: 13, y: 60},
  ];
  const order = [0, 2, 1];
  const fk = (i: number) => (focus === i ? eio(t, lab0, lab0 + 0.35) : 0);
  const cheese = eo(t, T.ar + 0.3, T.ar + 0.9);
  return (
    <AbsoluteFill style={{background: WHITE, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 960 - 1300 * circ, top: 540 - 1300 * circ, width: 2600 * circ, height: 2600 * circ, borderRadius: '50%', background: NAVY}} />
      {/* white wave at the bottom, like a stage */}
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <path d={`M 0 ${880 + 200 * (1 - circ)} C 500 ${780 + 200 * (1 - circ)}, 1300 ${960 + 200 * (1 - circ)}, 1920 ${840 + 200 * (1 - circ)} L 1920 1080 L 0 1080 Z`} fill="#F5F6FB" opacity={circ} />
      </svg>
      <div key={label} style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 84, color: WHITE, letterSpacing: -2, opacity: eo(t, lab0, lab0 + 0.3), transform: `translateY(${(1 - eo(t, lab0, lab0 + 0.3)) * 30}px)`}}>
        {label.split(' ').map((w, i, a) => (
          <span key={i} style={{color: i === a.length - 1 || (focus === 2 && i >= 3) ? ORANGE : WHITE}}>{w}{i < a.length - 1 ? ' ' : ''}</span>
        ))}
      </div>
      {order.map((i) => {
        const c = cfg[i];
        const k = fan(i);
        const f = fk(i);
        return (
          <div key={i} style={{position: 'absolute', left: 960 - 170 + c.x * k, top: 220 + c.y + (1 - k) * 700 - f * 30, transform: `rotate(${c.r * k * (1 - 0.6 * f)}deg) scale(${0.92 + 0.12 * f})`, zIndex: f > 0.5 ? 5 : i === 1 ? 3 : 1, opacity: Math.min(1, k * 2)}}>
            <Phone src={c.src} w={340} style={{position: 'relative'}}>
              {i === 1 && (
                <Img src={staticFile('bitehaus/box_full.jpg')} style={{position: 'absolute', left: 0, top: 340 * 0.07, width: '100%', opacity: eio(t, T.box + 0.1, T.box + 0.5)}} />
              )}
            </Phone>
          </div>
        );
      })}
      {cheese > 0 && (
        <>
        <div style={{position: 'absolute', left: 1260, top: 905, width: 420, height: 64, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(8,12,40,0.55) 0%, rgba(8,12,40,0.28) 45%, rgba(8,12,40,0) 72%)', filter: 'blur(6px)', opacity: cheese * (0.85 - 0.2 * Math.sin(t * 2.4)), transform: `scale(${(0.6 + 0.4 * cheese) * (1 - 0.08 * Math.sin(t * 2.4))}, 1)`, zIndex: 8}} />
        <div style={{position: 'absolute', left: 1230, top: 470, width: 460, transform: `translateY(${(1 - cheese) * 80 - Math.sin(t * 2.4) * 12}px) perspective(900px) rotateY(${Math.sin((t - T.ar) * 1.6) * 22}deg) scale(${0.5 + 0.5 * cheese})`, opacity: cheese, zIndex: 9, filter: 'drop-shadow(0 14px 14px rgba(0,0,0,0.25))'}}>
          <Img src={staticFile('bitehaus/cheese.png')} style={{width: '100%'}} />
          <div style={{position: 'absolute', left: -40, top: -50, background: ORANGE, color: WHITE, fontFamily: F, fontWeight: 700, fontSize: 30, padding: '10px 24px', borderRadius: 999}}>3D · AR</div>
        </div>
        </>
      )}
    </AbsoluteFill>
  );
};

const Pay: React.FC<{t: number}> = ({t}) => {
  const sl = eo(t, T.pay, T.pay + 0.7);
  const sw = eio(t, T.rewards - 0.15, T.rewards + 0.3);
  const chip = (at: number) => eo(t, at, at + 0.35);
  const tiers = ['Petite', 'Douce', 'Délice', 'Prestige', 'Elite'];
  return (
    <AbsoluteFill style={{background: NAVY, overflow: 'hidden'}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <path d={`M ${1920 - 900 * sl} -50 C ${1500 - 400 * sl} 300, ${1900 - 700 * sl} 700, ${1500 - 300 * sl} 1130 L 2000 1130 L 2000 -50 Z`} fill={WHITE} />
      </svg>
      <div style={{position: 'absolute', left: 150, top: 330, fontFamily: F, fontWeight: 800, fontSize: 130, color: WHITE, letterSpacing: -4, lineHeight: 1.02}}>
        <div style={{opacity: eo(t, T.pay + 0.2, T.pay + 0.5), transform: `translateX(${(1 - eo(t, T.pay + 0.2, T.pay + 0.5)) * -60}px)`}}>Make it</div>
        <div style={{color: ORANGE, opacity: eo(t, T.pay + 0.45, T.pay + 0.75), transform: `translateX(${(1 - eo(t, T.pay + 0.45, T.pay + 0.75)) * -60}px)`}}>yours.</div>
      </div>
      <div style={{position: 'absolute', left: 150, top: 640, display: 'flex', gap: 22}}>
        {t < T.rewards + 0.1
          ? [
              ['FPX Online Banking', T.fpx],
              ['DuitNow QR', T.duit],
            ].map(([s, at]) => (
              <div key={s as string} style={{transform: `scale(${chip(at as number)})`, opacity: chip(at as number), background: ORANGE, color: WHITE, fontFamily: F, fontWeight: 700, fontSize: 34, padding: '14px 30px', borderRadius: 999}}>
                {s as string}
              </div>
            ))
          : tiers.map((s, i) => (
              <div key={s} style={{transform: `scale(${chip(T.rewards + 0.3 + i * 0.22)})`, opacity: chip(T.rewards + 0.3 + i * 0.22), background: i === 4 ? ORANGE : 'rgba(255,255,255,0.12)', border: '2px solid rgba(255,255,255,0.4)', color: WHITE, fontFamily: F, fontWeight: 700, fontSize: 30, padding: '12px 24px', borderRadius: 999}}>
                {s}
              </div>
            ))}
      </div>
      <div style={{position: 'absolute', left: 150, top: 730, fontFamily: F, fontWeight: 600, fontSize: 34, color: '#C9D0EE', opacity: eo(t, T.rewards + 0.2, T.rewards + 0.6)}}>Earn rewards every tier</div>
      <div style={{position: 'absolute', left: 1180, top: 110 + (1 - sl) * 900, transform: `perspective(1600px) rotateY(-18deg) rotateZ(6deg)`}}>
        <div style={{position: 'relative', width: 400, height: 824}}>
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${-sw * 30}px)`, opacity: 1 - sw}}>
            <Phone src="checkout.jpg" w={400} style={{position: 'relative'}} />
          </div>
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - sw) * 60}px)`, opacity: sw}}>
            <Phone src="rewards.jpg" w={400} style={{position: 'relative'}} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Punch: React.FC<{t: number}> = ({t}) => {
  const b = t < T.order ? {bg: NAVY, fg: WHITE, w: 'tap', at: T.punch} : t < T.done ? {bg: WHITE, fg: INK, w: 'order', at: T.order} : {bg: ORANGE, fg: WHITE, w: 'done', at: T.done};
  const out = eio(t, T.end - 0.45, T.end);
  return (
    <AbsoluteFill style={{background: b.bg}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1 - 0.5 * out})`, opacity: 1 - out}}>
        <Word key={b.w} t={t} at={b.at} text={b.w} size={360} color={b.fg} />
      </div>
      {b.w === 'tap' && <div style={{position: 'absolute', left: 960 + 230, top: 620, width: 90, height: 90, borderRadius: '50%', border: `8px solid ${ORANGE}`, transform: `scale(${0.4 + 1.2 * lin(t, T.punch + 0.05, T.punch + 0.35)})`, opacity: 1 - lin(t, T.punch + 0.15, T.order)}} />}
    </AbsoluteFill>
  );
};

const Logo: React.FC<{s: number}> = ({s}) => (
  <div style={{width: 300 * s, height: 300 * s, borderRadius: 76 * s, background: NAVY, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 30px 60px rgba(31,43,92,0.3)', position: 'relative'}}>
    <svg width={190 * s} height={190 * s} viewBox="0 0 100 100">
      {/* cake-box glyph like the app's icon, with a bite out of the corner */}
      <path d="M 18 44 L 82 44 L 82 84 Q 82 88 78 88 L 22 88 Q 18 88 18 84 Z" fill={ORANGE} />
      <path d="M 14 36 L 86 36 L 86 46 L 14 46 Z" fill="#FFB36B" />
      <path d="M 50 36 C 40 18 26 22 34 32 M 50 36 C 60 18 74 22 66 32" fill="none" stroke="#FFB36B" strokeWidth={6} strokeLinecap="round" />
      <path d="M 18 66 L 82 66" stroke="#FFFFFF" strokeWidth={4} opacity={0.7} />
      <circle cx={84} cy={88} r={12} fill={NAVY} />
      <circle cx={74} cy={92} r={7} fill={NAVY} />
    </svg>
  </div>
);
const End: React.FC<{t: number}> = ({t}) => {
  const lg = useSp(T.end + 0.1, 10, 0.7);
  const tx = eo(t, T.end + 0.5, T.end + 1.0);
  const tx2 = eo(t, T.end + 1.5, T.end + 2.0);
  const bd = eo(t, T.end + 2.4, T.end + 2.9);
  return (
    <AbsoluteFill style={{background: WHITE, overflow: 'hidden'}}>
      <Ribbon t={t} t0={T.end} dur={1.2} color="#FDE3CC" width={120} tail={false} d="M 1500 -100 C 1300 300, 1900 500, 1650 1200" />
      <Ribbon t={t} t0={T.end + 0.2} dur={1.2} color="#E4E8F6" width={120} tail={false} d="M 1780 -100 C 1600 400, 2100 600, 1900 1200" />
      <Ribbon t={t} t0={T.end + 0.1} dur={1.2} color="#FDE3CC" width={100} tail={false} d="M -100 900 C 200 700, 250 1100, 500 1200" />
      <div style={{position: 'absolute', left: 430, top: 300, transform: `scale(${lg})`}}>
        <Logo s={1} />
      </div>
      <div style={{position: 'absolute', left: 820, top: 300, fontFamily: F}}>
        <div style={{fontWeight: 800, fontSize: 56, color: ORANGE, opacity: tx, transform: `translateY(${(1 - tx) * 20}px)`, letterSpacing: 1}}>BiteHaus</div>
        <div style={{fontWeight: 800, fontSize: 104, color: INK, lineHeight: 1.02, letterSpacing: -3, opacity: tx, transform: `translateX(${(1 - tx) * 40}px)`}}>Your dessert.</div>
        <div style={{fontWeight: 800, fontSize: 104, color: ORANGE, lineHeight: 1.02, letterSpacing: -3, opacity: tx2, transform: `translateX(${(1 - tx2) * 40}px)`}}>Your way.</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 760, display: 'flex', justifyContent: 'center', opacity: bd, transform: `translateY(${(1 - bd) * 30}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22, background: '#F3F5FC', border: '2px solid #E1E5F3', borderRadius: 999, padding: '18px 40px', fontFamily: F, fontWeight: 600, fontSize: 34, color: INK}}>
          <span style={{color: ORANGE, fontWeight: 800}}>★ 4.89 / 5</span>
          <span>UAT Satisfaction</span>
          <span style={{color: '#A0A6C2'}}>·</span>
          <span>Built with Flutter & Laravel</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const BiteHausVideo: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const fade = lin(t, BITEHAUS_S - 0.5, BITEHAUS_S);
  return (
    <AbsoluteFill style={{background: WHITE}}>
      {t < T.hero && <Hook t={t} />}
      {t >= T.hero && t < T.split && <Hero t={t} />}
      {t >= T.split && t < T.fan && <Split t={t} />}
      {t >= T.fan && t < T.pay && <Fan t={t} />}
      {t >= T.pay && t < T.punch && <Pay t={t} />}
      {t >= T.punch && t < T.end && <Punch t={t} />}
      {t >= T.end && <End t={t} />}
      <AbsoluteFill style={{background: WHITE, opacity: fade}} />
      <Audio src={staticFile('bitehaus/audio.mp3')} />
    </AbsoluteFill>
  );
};
