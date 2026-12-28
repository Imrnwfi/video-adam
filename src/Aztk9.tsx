// Style 9 — Pop-Art Visual Metaphor Explainer: AZTK PDRN Soft Glam Primer Foam Essence.
// Our own bold-ink character, flat pop backgrounds swapping every ~2–3s, one metaphor per rule.
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {Popgirl, PopProps, INK} from './p9/Popgirl';
import {Arrows, At, Bottle, Bubbles, Burst, Foundation, HARD, Magnet, Pill, PopBg, PopIn, Roller, Row, Shake, Shield, SkinTile, Stopwatch, Trowel} from './p9/pop9';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';
import captions from './captions-aztk9.json';

export const AZTK9_S = 55.4;
const words = captions as {text: string; start: number; end: number; line: number}[];
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (k: number) => Easing.out(Easing.cubic)(k);
const talking = (t: number) => words.some((w) => t >= w.start && t < w.end - 0.03 && w.line !== 2);

// comic camera: scale / pan between two keys + snap-zoom punch at `punch`
const Cam: React.FC<{t: number; a: number; b: number; from: {s?: number; x?: number; y?: number; r?: number}; to: {s?: number; x?: number; y?: number; r?: number}; punch?: number; children: React.ReactNode}> = ({t, a, b, from, to, punch, children}) => {
  const k = ease(lin(t, a, b));
  const m = (p: number | undefined, q: number | undefined, d: number) => (p ?? d) + ((q ?? d) - (p ?? d)) * k;
  let s = m(from.s, to.s, 1);
  if (punch !== undefined && t >= punch) s *= 1 + 0.12 * Math.exp(-(t - punch) * 7);
  return <AbsoluteFill style={{transform: `translate(${m(from.x, to.x, 0)}px, ${m(from.y, to.y, 0)}px) scale(${s}) rotate(${m(from.r, to.r, 0)}deg)`}}>{children}</AbsoluteFill>;
};
const Girl: React.FC<PopProps & {x: number; y: number}> = ({x, y, ...p}) => (
  <div style={{position: 'absolute', left: x, top: y, filter: HARD}}>
    <Popgirl {...p} />
  </div>
);
const Mark: React.FC<{ok: boolean; size?: number}> = ({ok, size = 150}) => (
  <svg width={size} height={size} viewBox="-60 -60 120 120" style={{overflow: 'visible'}}>
    <circle r={54} fill={ok ? '#22C55E' : '#EF4444'} stroke={INK} strokeWidth={7} />
    {ok ? <path d="M-26 0 L-6 22 L28 -22" stroke="#FFF" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M-22 -22 L22 22 M22 -22 L-22 22" stroke="#FFF" strokeWidth={14} strokeLinecap="round" />}
  </svg>
);
const Sun: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg width={300} height={300} viewBox="-150 -150 300 300" style={{overflow: 'visible'}}>
      <g transform={`rotate(${f * 2})`}>
        {Array.from({length: 12}, (_, i) => (
          <path key={i} d="M0 -100 L0 -140" stroke={INK} strokeWidth={12} strokeLinecap="round" transform={`rotate(${i * 30})`} />
        ))}
      </g>
      <circle r={80} fill="#FFD31A" stroke={INK} strokeWidth={9} />
      <path d="M-30 -10 q 6 -10 12 0 M18 -10 q 6 -10 12 0 M-30 26 Q 0 46 30 26" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
    </svg>
  );
};
const Speed: React.FC<{color?: string}> = ({color = '#FFFFFF'}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    {Array.from({length: 14}, (_, i) => (
      <path key={i} d={`M${-100 + (i % 3) * 40} ${300 + i * 110} L ${260 + (i % 4) * 60} ${300 + i * 110}`} stroke={color} strokeWidth={10} strokeLinecap="round" opacity={0.7} />
    ))}
  </svg>
);
const PumpCount: React.FC<{t: number; at: number}> = ({t, at}) => {
  const n = Math.min(4, Math.max(0, Math.floor((t - at) / 0.22) + 1));
  return (
    <div style={{display: 'flex', gap: 18}}>
      {[1, 2, 3, 4].map((i) => (
        <div key={i} style={{width: 92, height: 92, borderRadius: 999, border: `7px solid ${INK}`, background: i <= n ? (i <= 2 ? '#FF7BB8' : '#FFC1DE') : '#FFFFFF', boxShadow: `6px 6px 0 ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 46, color: INK}}>
          {i}
        </div>
      ))}
    </div>
  );
};
// real shop data from the user's screenshot: 4.8 (3.4K) · 31.3K sold
const Rating: React.FC = () => (
  <div style={{background: '#FFFFFF', border: `7px solid ${INK}`, borderRadius: 30, boxShadow: `10px 10px 0 ${INK}`, padding: '18px 30px', fontFamily: 'Montserrat', color: INK, textAlign: 'center'}}>
    <div style={{fontSize: 64, fontWeight: 900, lineHeight: 1}}>
      <span style={{color: '#F5B71A'}}>★</span> 4.8 <span style={{fontSize: 34, fontWeight: 800}}>(3.4K penilaian)</span>
    </div>
    <div style={{fontSize: 54, fontWeight: 900, color: '#E8203A', marginTop: 6}}>31.3K TERJUAL</div>
  </div>
);

type Shot = {from: number; to: number; bg: [Parameters<typeof PopBg>[0]['kind'], string, string]; draw: (t: number) => React.ReactNode};
const SHOTS: Shot[] = [
  /* HOOK: selfie → foundation cracks into a state map + potholes */
  {
    from: 0,
    to: 3.6,
    bg: ['dots', '#7FD4FF', '#FFFFFF'],
    draw: (t) => (
      <Shake amt={t > 2.3 && t < 3.0 ? 10 : 0}>
        <Cam t={t} a={0} b={2.3} from={{s: 1}} to={{s: 1.05}} punch={2.3}>
          <AbsoluteFill style={{transform: t >= 2.3 ? 'scale(1.35) translate(60px, -40px)' : undefined}}>
            <Girl x={90} y={470} w={900} expr={t < 2.3 ? 'smile' : 'shock'} hands="phone" crack={ease(lin(t, 2.3, 3.3))} talk={false} />
          </AbsoluteFill>
        </Cam>
        <Row y={330}>
          <Pill at={2.85} text="PECAH MACAM PETA!" bg="#FFE11A" />
        </Row>
      </Shake>
    ),
  },
  {
    from: 3.6,
    to: 5.24,
    bg: ['burst', '#FF4B3E', '#FF8A6B'],
    draw: (t) => (
      <Shake amt={6}>
        <Cam t={t} a={3.6} b={5.24} from={{s: 1.5, y: 360}} to={{s: 1.4, y: 300}}>
          <Girl x={90} y={470} w={900} expr="scream" crack={1} hands="phone" />
        </Cam>
        <Row y={330}>
          <Pill at={3.7} text="WEH?!" bg="#FFFFFF" size={80} />
        </Row>
      </Shake>
    ),
  },
  {
    from: 5.24,
    to: 7.16,
    bg: ['stripes', '#FFD31A', '#FFFFFF'],
    draw: (t) => (
      <>
        <Cam t={t} a={5.24} b={7.16} from={{s: 1.9, y: 640, x: 0}} to={{s: 1.7, y: 560}}>
          <Girl x={90} y={470} w={900} expr="worried" crack={1} />
        </Cam>
        <Row y={330}>
          <Pill at={5.9} text="JALAN BERLUBANG?!" bg="#FF8A1E" color="#FFFFFF" />
        </Row>
      </>
    ),
  },
  /* not price, it's grip */
  {
    from: 7.16,
    to: 9.56,
    bg: ['grid', '#B8F2C9', '#FFFFFF'],
    draw: (t) => (
      <>
        <At x={170} y={640} r={-6}>
          <Foundation s={1.3} />
        </At>
        <At x={630} y={640} r={6}>
          <Foundation s={1.3} />
        </At>
        <Row y={1100} gap={170}>
          <Pill at={7.9} text="MAHAL?" bg="#FFFFFF" />
          <Pill at={8.5} text="MURAH?" bg="#FFFFFF" />
        </Row>
        <div style={{position: 'absolute', left: 440, top: 700}}>
          <PopIn at={8.9} boing>
            <Mark ok={false} size={200} />
          </PopIn>
        </div>
        <Row y={330}>
          <Pill at={7.2} text="BUKAN SEBAB HARGA" bg="#FFE11A" />
        </Row>
      </>
    ),
  },
  {
    from: 9.56,
    to: 11.44,
    bg: ['burst', '#FF7BB8', '#FFC1DE'],
    draw: (t) => {
      const x = interpolate(t, [9.56, 11.44], [180, 760]);
      return (
        <>
          <Speed />
          <At x={x} y={720} r={8} shadow>
            <Foundation s={1.5} run sweat />
          </At>
          <div style={{position: 'absolute', left: 150, top: 560}}>
            <PopIn at={9.9} boing>
              <Burst text="LARI!" size={330} color="#FFE11A" />
            </PopIn>
          </div>
          <Row y={330}>
            <Pill at={9.6} text="BASE TAK CUKUP PEGANG" bg="#FFFFFF" />
          </Row>
        </>
      );
    },
  },
  /* promise: BOLEH & JANGAN */
  {
    from: 11.44,
    to: 14.38,
    bg: ['dots', '#A78BFA', '#C9B8FF'],
    draw: (t) => (
      <>
        <Cam t={t} a={11.44} b={14.38} from={{s: 1.08}} to={{s: 1}}>
          <Girl x={90} y={560} w={900} expr="cheeky" hands="paddles" talk={talking(t)} />
        </Cam>
        <Row y={330}>
          <Pill at={11.5} text="BOLEH ✓ & JANGAN ✗" bg="#FFFFFF" />
        </Row>
        <Row y={450}>
          <Pill at={12.6} text="3 CARA BETUL PAKAI PRIMER" bg="#FFE11A" size={50} />
        </Row>
      </>
    ),
  },
  /* RULE 1 — not all primers are the same */
  {
    from: 14.38,
    to: 18.38,
    bg: ['stripes', '#FFE11A', '#FFF3A0'],
    draw: (t) => (
      <>
        <Cam t={t} a={14.38} b={18.38} from={{s: 1.0}} to={{s: 1.08, y: -20}}>
          <At x={310} y={560} r={-3}>
            <PopIn at={16.82} boing>
              <Bottle h={850} />
            </PopIn>
          </At>
          {t < 16.82 && (
            <>
              <At x={150} y={720} r={-8}>
                <Foundation s={1.1} />
              </At>
              <At x={420} y={700}>
                <Foundation s={1.1} />
              </At>
              <At x={690} y={720} r={8}>
                <Foundation s={1.1} />
              </At>
              <Row y={1140}>
                <Pill at={15.3} text="SEMUA SAMA?" bg="#FFFFFF" />
              </Row>
            </>
          )}
        </Cam>
        {t >= 16.82 && <Bubbles n={26} speed={90} />}
        <Row y={330}>
          <Pill at={14.4} text="1. BUKAN SEMUA PRIMER SAMA" bg="#FFFFFF" size={50} />
        </Row>
        <Row y={450}>
          <Pill at={17.2} text="FOAM = LAGI RINGAN" bg="#FF7BB8" color="#FFFFFF" size={50} />
        </Row>
      </>
    ),
  },
  /* split: cement vs foam */
  {
    from: 18.38,
    to: 23.06,
    bg: ['plain', '#FFFFFF', '#FFFFFF'],
    draw: (t) => {
      const pan = ease(lin(t, 19.85, 20.2)); // whip-pan from left to right half
      return (
        <>
          <AbsoluteFill style={{transform: `translateX(${-pan * 0}px)`}}>
            <AbsoluteFill style={{left: 0, width: 540, background: '#9CA3AF'}} />
            <AbsoluteFill style={{left: 540, width: 540, background: '#7FD4FF'}} />
            <AbsoluteFill style={{left: 528, width: 24, background: INK}} />
          </AbsoluteFill>
          <div style={{position: 'absolute', left: 30, top: 700, transform: `scale(${pan > 0 ? 0.92 : 1})`, opacity: 1 - pan * 0.25}}>
            <div style={{filter: HARD}}>
              <SkinTile kind="cement" k={lin(t, 18.4, 19.8)} />
            </div>
          </div>
          <At x={70} y={560} r={-10 + Math.sin(t * 10) * 8}>
            <div style={{transform: 'scale(0.8)'}}>
              <Trowel />
            </div>
          </At>
          <div style={{position: 'absolute', left: 570, top: 700, transform: `scale(${0.92 + pan * 0.08})`}}>
            <div style={{filter: HARD}}>
              <SkinTile kind="foam" k={lin(t, 20.4, 22.6)} />
            </div>
          </div>
          <div style={{position: 'absolute', left: 200, top: 1290}}>
            <PopIn at={18.6} boing>
              <Mark ok={false} />
            </PopIn>
          </div>
          <div style={{position: 'absolute', left: 740, top: 1290}}>
            <PopIn at={20.0} boing>
              <Mark ok />
            </PopIn>
          </div>
          {pan > 0 && pan < 1 && <AbsoluteFill style={{backdropFilter: 'blur(14px)', background: 'rgba(255,255,255,0.15)'}} />}
          <Row y={330}>
            <Pill at={18.4} text="SIMEN TEBAL ✗" bg="#FFFFFF" size={46} />
            <Pill at={20.0} text="BUIH HALUS ✓" bg="#FFE11A" size={46} />
          </Row>
          <Row y={450}>
            <Pill at={20.6} text="MICRO-BUBBLE INFUSION TECH" bg="#FF7BB8" color="#FFFFFF" size={44} />
          </Row>
        </>
      );
    },
  },
  /* RULE 2 — don't scrub hard (paint roller) */
  {
    from: 23.06,
    to: 25.16,
    bg: ['burst', '#FF4B3E', '#FF8A6B'],
    draw: (t) => {
      const k = lin(t, 23.2, 24.6);
      return (
        <>
          <Shake amt={t > 23.4 ? 5 : 0}>
            <Girl x={90} y={560} w={900} expr={k > 0.4 ? 'ouch' : 'worried'} skin={k > 0.4 ? 'red' : 'normal'} />
            <At x={520 + Math.sin(t * 16) * 90} y={640} r={-20}>
              <Roller />
            </At>
          </Shake>
          <div style={{position: 'absolute', left: 80, top: 600}}>
            <PopIn at={24.3} boing>
              <Mark ok={false} size={180} />
            </PopIn>
          </div>
          <Row y={330}>
            <Pill at={23.1} text="2. JANGAN GOSOK KUAT!" bg="#FFFFFF" />
          </Row>
        </>
      );
    },
  },
  /* product + 2–4 pumps */
  {
    from: 25.16,
    to: 29.94,
    bg: ['dots', '#FFC1DE', '#FFFFFF'],
    draw: (t) => {
      const press = t >= 28.5 ? Math.max(0, Math.sin(((t - 28.5) / 0.22) * Math.PI)) : 0;
      return (
        <>
          <Cam t={t} a={25.16} b={29.94} from={{s: 1.15, y: 60}} to={{s: 1.0}}>
            <At x={330} y={480 + press * 12}>
              <Bottle h={1000} />
            </At>
            {t >= 28.5 && <Bubbles n={22} x={200} y={300} w={600} h={700} speed={70} />}
          </Cam>
          <Row y={330}>
            <Pill at={25.4} text="AZTK PDRN SOFT GLAM PRIMER" bg="#FFFFFF" size={44} />
          </Row>
          <Row y={1300}>{t >= 28.5 && <PumpCount t={t} at={28.6} />}</Row>
          <Row y={1180}>
            <Pill at={28.5} text="2–4 PAM" bg="#FFE11A" size={56} />
          </Row>
        </>
      );
    },
  },
  /* foam on cheeks & forehead → spread centre-out */
  {
    from: 29.94,
    to: 33.46,
    bg: ['stripes', '#7FD4FF', '#BDEBFF'],
    draw: (t) => (
      <>
        <Cam t={t} a={29.94} b={33.46} from={{s: 1.0}} to={{s: 1.32, y: 300}}>
          <Girl x={90} y={560} w={900} expr="bliss" foam={lin(t, 29.94, 30.6)} spread={ease(lin(t, 31.1, 33.2))} hands={t > 31.08 ? 'spread' : 'none'} />
          <div style={{position: 'absolute', left: 240, top: 760, opacity: t > 31.08 ? 1 : 0}}>
            <Arrows k={lin(t, 31.1, 33.2)} />
          </div>
        </Cam>
        <Row y={330}>
          <Pill at={29.94} text="PIPI + DAHI" bg="#FFFFFF" />
        </Row>
        <Row y={450}>
          <Pill at={31.5} text="TENGAH → LUAR" bg="#FFE11A" />
        </Row>
      </>
    ),
  },
  {
    from: 33.46,
    to: 36.0,
    bg: ['grid', '#B8F2C9', '#FFFFFF'],
    draw: (t) => (
      <>
        <Girl x={90} y={560} w={900} expr="smile" skin="smooth" spread={1} talk={talking(t)} hands="thumbs" />
        <Row y={330}>
          <Pill at={33.5} text="✗ TENYEH" bg="#FFFFFF" size={50} />
          <Pill at={34.2} text="✗ TEPUK KASAR" bg="#FFFFFF" size={50} />
        </Row>
        <div style={{position: 'absolute', left: 560, top: 470}}>
          <PopIn at={35.02} boing>
            <Burst text="TAK PAYAH" sub="BILAS!" size={380} color="#FFE11A" />
          </PopIn>
        </div>
      </>
    ),
  },
  /* RULE 3 — wait 10 seconds */
  {
    from: 36.0,
    to: 40.96,
    bg: ['burst', '#A78BFA', '#C9B8FF'],
    draw: (t) => {
      const secs = 10 - 10 * lin(t, 37.6, 40.6);
      return (
        <>
          <Cam t={t} a={37.4} b={40.9} from={{s: 1.0}} to={{s: 1.18, y: 60}}>
            <At x={310} y={620}>
              <Stopwatch secs={secs} />
            </At>
          </Cam>
          <Row y={330}>
            <Pill at={36.0} text="3. SABAR SIKIT!" bg="#FFFFFF" />
          </Row>
          <Row y={450}>
            <Pill at={37.6} text="TUNGGU 10 SAAT" bg="#FFE11A" />
          </Row>
          <Row y={1200}>
            <Pill at={39.9} text="RASA SEDIKIT MELEKIT" bg="#FF7BB8" color="#FFFFFF" size={50} />
          </Row>
        </>
      );
    },
  },
  {
    from: 40.96,
    to: 43.84,
    bg: ['dots', '#FFE11A', '#FFFFFF'],
    draw: (t) => {
      const drop = t < 41.7 ? -240 : interpolate(t, [41.7, 42.9], [-240, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2.2))});
      return (
        <>
          <Shake amt={t > 42.85 && t < 43.1 ? 8 : 0}>
            <Girl x={90} y={560} w={900} expr={t > 42.9 ? 'wink' : 'smile'} skin="glow" layerY={drop} />
          </Shake>
          <div style={{position: 'absolute', left: 700, top: 420}}>
            <PopIn at={41.7} boing>
              <Magnet />
            </PopIn>
          </div>
          <Row y={330}>
            <Pill at={40.96} text="MICRO-HYDRATED" bg="#FFFFFF" />
          </Row>
          <Row y={450}>
            <Pill at={42.9} text="GRIP MACAM MAGNET!" bg="#EF4444" color="#FFFFFF" />
          </Row>
        </>
      );
    },
  },
  /* HERO: 95ml, 8x hydrators, invisible shield, skin types, RM19 */
  {
    from: 43.84,
    to: 51.12,
    bg: ['burst', '#FF7BB8', '#FFB3D6'],
    draw: (t) => (
      <>
        <Cam t={t} a={43.84} b={51.12} from={{s: 1.12, r: -3}} to={{s: 1.0, r: 2}}>
          <div style={{position: 'absolute', left: 90, top: 380, opacity: lin(t, 47.3, 47.8)}}>
            <Shield k={ease(lin(t, 47.3, 48.0))} />
          </div>
          <At x={360} y={520}>
            <Bottle h={1000} />
          </At>
          <Bubbles n={16} speed={50} />
        </Cam>
        <Row y={330}>
          <Pill at={45.17} text="95ML" bg="#FFFFFF" />
          <Pill at={45.96} text="8X HYDRATORS" bg="#FFE11A" />
        </Row>
        <Row y={450}>
          <Pill at={47.4} text="INVISIBLE SHIELD" bg="#5BC8FF" color={INK} />
        </Row>
        <Row y={1250}>
          <Pill at={49.6} text="KULIT BERMINYAK" bg="#FFFFFF" size={46} />
          <Pill at={50.3} text="SENSITIF" bg="#FFFFFF" size={46} />
        </Row>
        <div style={{position: 'absolute', left: 30, top: 880}}>
          <PopIn at={48.8} boing>
            <Burst text="RM19" size={330} color="#FFE11A" />
          </PopIn>
        </div>
      </>
    ),
  },
  /* CTA: foundation fleeing at noon → wink + point to bag */
  {
    from: 51.12,
    to: 53.2,
    bg: ['burst', '#FFB020', '#FFD36B'],
    draw: (t) => (
      <>
        <At x={700} y={430}>
          <Sun />
        </At>
        <Speed />
        <At x={interpolate(t, [51.12, 53.2], [120, 820])} y={820} r={10}>
          <Foundation s={1.5} run sweat />
        </At>
        <Row y={330}>
          <Pill at={51.2} text="LARI TENGAH HARI BUTA?" bg="#FFFFFF" size={50} />
        </Row>
      </>
    ),
  },
  {
    from: 53.2,
    to: AZTK9_S + 1,
    bg: ['dots', '#7FD4FF', '#FFFFFF'],
    draw: (t) => (
      <>
        <Cam t={t} a={53.2} b={AZTK9_S} from={{s: 1.1, y: 40}} to={{s: 1.0}}>
          <Girl x={-40} y={620} w={760} expr="wink" skin="glow" hands="pointDown" talk={talking(t)} />
          <At x={700} y={640} r={6}>
            <Bottle h={640} />
          </At>
        </Cam>
        <Row y={330}>
          <PopIn at={53.25}>
            <Rating />
          </PopIn>
        </Row>
        <div style={{position: 'absolute', left: 560, top: 1240}}>
          <PopIn at={53.5} boing>
            <BeliBag size={260} />
          </PopIn>
        </div>
        <div style={{position: 'absolute', left: 830, top: 1320}}>
          <PopIn at={53.6}>
            <DownArrow />
          </PopIn>
        </div>
      </>
    ),
  },
];

// captions: ≤3-word phrases, white with thick ink outline, bottom centre
const phrases = (() => {
  const out: {text: string; start: number; end: number}[] = [];
  let cur: typeof words = [];
  const flush = () => {
    if (cur.length) out.push({text: cur.map((w) => w.text).join(' '), start: cur[0].start, end: cur[cur.length - 1].end});
    cur = [];
  };
  words.forEach((w, i) => {
    if (cur.length && (cur.length >= 3 || cur[0].line !== w.line)) flush();
    cur.push(w);
    if (/[,.!?]$/.test(w.text) || i === words.length - 1) flush();
  });
  return out;
})();
const Caption9: React.FC<{t: number; y: number}> = ({t, y}) => {
  const {fps} = useVideoConfig();
  const p = phrases.find((q, i) => t >= q.start && t < (phrases[i + 1]?.start ?? q.end + 0.4));
  if (!p) return null;
  const k = Math.min(1, (t - p.start) * fps / 4);
  return (
    <div style={{position: 'absolute', top: y, left: 40, right: 40, textAlign: 'center', transform: `scale(${0.7 + 0.3 * k})`}}>
      <span style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 78, color: '#FFFFFF', WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 1}}>{p.text}</span>
    </div>
  );
};

const SFX: [string, number, number][] = [
  ['sfx1', 2.3, 0.5], // crack
  ['sfx3', 9.9, 0.4], // LARI!
  ['sfx3', 14.38, 0.3], // rule 1
  ['sfx3', 20.0, 0.35], // ✓ foam
  ['sfx3', 23.06, 0.3], // rule 2
  ['sfx3', 35.02, 0.35], // tak payah bilas
  ['sfx3', 36.0, 0.3], // rule 3
  ['sfx4', 42.9, 0.4], // magnet snap
  ['sfx3', 48.8, 0.45], // RM19
  ['sfx3', 53.5, 0.6], // beg kuning
];

export const Aztk9Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const shot = SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];
  const since = t - shot.from;
  const pop = since < 0.12 ? 1.06 - since * 0.5 : 1; // cut punch
  return (
    <AbsoluteFill style={{background: '#FFFFFF', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${pop})`}}>
        <PopBg kind={shot.bg[0]} a={shot.bg[1]} b={shot.bg[2]} />
        {shot.draw(t)}
      </AbsoluteFill>
      <Caption9 t={t} y={t > 53.2 ? 1120 : 1490} />
      {watermark && (
        <div style={{transform: 'translateY(-34px) scale(0.85)'}}>
          <Handle3 text={watermark} opacity={watermarkOpacity} />
        </div>
      )}
      <Audio src={staticFile('aztk9/voice.mp3')} />
      {SFX.map(([s, at, v], i) => (
        <Sequence key={i} from={Math.round(at * 30)} durationInFrames={90}>
          <Audio src={staticFile(`alltou/${s}.mp3`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
