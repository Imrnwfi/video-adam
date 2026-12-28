// Style 9 — Pop-Art Visual Metaphor Explainer: AZTK PDRN Soft Glam Primer Foam Essence.
// v2: detailed Malaysian locations (bilik solek, kafe, pasar malam, kaunter kecantikan, jalan kedai lot),
// anime-pop "Aina" with real hands that hold the product, waiting shot with a small stopwatch, social-proof beat.
import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {Aina, AinaProps, INK} from './p9/Aina9';
import {Cafe9, Pasar9, Shop9, Street9, Vanity9} from './p9/sets9';
import {Arrows, At, Bottle, Bubbles, Burst, Foundation, HARD, Magnet, Pill, PopIn, Row, Shake, Shield, SkinTile, Stopwatch, Trowel} from './p9/pop9';
import {Handle3} from './s3/ui3';
import {BeliBag, DownArrow} from './s3/art-mg';
import captions from './captions-aztk9.json';

export const AZTK9_S = 52.3;
const words = captions as {text: string; start: number; end: number; line: number}[];
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (k: number) => Easing.out(Easing.cubic)(k);
// Aina only lip-syncs her own line (line 2); the narrator speaks the rest
const ainaTalk = (t: number) => words.some((w) => w.line === 2 && t >= w.start && t < w.end - 0.03);

// Real buyer-comment screenshots from the user go here (public/aztk9/review1.png …) with the yellow highlight box
// [x, y, w, h] in screenshot pixels. Left empty until the user sends real screenshots — never invent reviews.
const REVIEWS: {src: string; hl?: [number, number, number, number]}[] = [];

const Cam: React.FC<{t: number; a: number; b: number; from: {s?: number; x?: number; y?: number; r?: number}; to: {s?: number; x?: number; y?: number; r?: number}; punch?: number; children: React.ReactNode}> = ({t, a, b, from, to, punch, children}) => {
  const k = ease(lin(t, a, b));
  const m = (p: number | undefined, q: number | undefined, d: number) => (p ?? d) + ((q ?? d) - (p ?? d)) * k;
  let s = m(from.s, to.s, 1);
  if (punch !== undefined && t >= punch) s *= 1 + 0.12 * Math.exp(-(t - punch) * 7);
  return <AbsoluteFill style={{transform: `translate(${m(from.x, to.x, 0)}px, ${m(from.y, to.y, 0)}px) scale(${s}) rotate(${m(from.r, to.r, 0)}deg)`}}>{children}</AbsoluteFill>;
};
const Girl: React.FC<Omit<AinaProps, 'w'> & {w?: number; x?: number; y?: number}> = ({x = 40, y = 400, w = 1000, ...p}) => (
  <div style={{position: 'absolute', left: x, top: y, filter: HARD}}>
    <Aina w={w} {...p} />
  </div>
);
const Mark: React.FC<{ok: boolean; size?: number}> = ({ok, size = 150}) => (
  <svg width={size} height={size} viewBox="-60 -60 120 120" style={{overflow: 'visible'}}>
    <circle r={54} fill={ok ? '#22C55E' : '#EF4444'} stroke={INK} strokeWidth={7} />
    {ok ? <path d="M-26 0 L-6 22 L28 -22" stroke="#FFF" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M-22 -22 L22 22 M22 -22 L-22 22" stroke="#FFF" strokeWidth={14} strokeLinecap="round" />}
  </svg>
);
const Speed: React.FC = () => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    {Array.from({length: 10}, (_, i) => (
      <path key={i} d={`M${-100 + (i % 3) * 40} ${900 + i * 50} L ${200 + (i % 4) * 60} ${900 + i * 50}`} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.8} />
    ))}
  </svg>
);
const PumpCount: React.FC<{t: number; at: number}> = ({t, at}) => {
  const n = Math.min(4, Math.max(0, Math.floor((t - at) / 0.24) + 1));
  return (
    <div style={{display: 'flex', gap: 16}}>
      {[1, 2, 3, 4].map((i) => (
        <div key={i} style={{width: 84, height: 84, borderRadius: 999, border: `7px solid ${INK}`, background: i <= n ? (i <= 2 ? '#FF7BB8' : '#FFC1DE') : '#FFFFFF', boxShadow: `6px 6px 0 ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 42, color: INK}}>
          {i}
        </div>
      ))}
    </div>
  );
};
// real shop data from the user's screenshot: 4.8 (3.4K) · 31.3K sold
const Rating: React.FC<{big?: boolean}> = ({big}) => (
  <div style={{background: '#FFFFFF', border: `7px solid ${INK}`, borderRadius: 30, boxShadow: `10px 10px 0 ${INK}`, padding: big ? '34px 44px' : '16px 28px', fontFamily: 'Montserrat', color: INK, textAlign: 'center'}}>
    <div style={{fontSize: big ? 110 : 60, fontWeight: 900, lineHeight: 1}}>
      <span style={{color: '#F5B71A'}}>★</span> 4.8
    </div>
    <div style={{fontSize: big ? 38 : 28, fontWeight: 800, marginTop: 6}}>3.4K penilaian</div>
    <div style={{fontSize: big ? 84 : 48, fontWeight: 900, color: '#E8203A', marginTop: 8, lineHeight: 1}}>31.3K</div>
    <div style={{fontSize: big ? 46 : 30, fontWeight: 900}}>TERJUAL</div>
  </div>
);
const Parcel: React.FC<{s?: number}> = ({s = 1}) => (
  <svg width={200 * s} height={170 * s} viewBox="0 0 200 170">
    <path d="M10 50 L100 20 L190 50 L190 150 L100 168 L10 150 Z" fill="#D9A066" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M10 50 L100 78 L190 50 M100 78 L100 168" stroke={INK} strokeWidth={6} fill="none" />
    <path d="M100 78 L190 50 L190 150 L100 168 Z" fill="#B98250" />
    <path d="M55 35 L145 63" stroke="#F5E6C8" strokeWidth={14} />
  </svg>
);
const ReviewCard: React.FC<{src: string; hl?: [number, number, number, number]; w: number}> = ({src, hl, w}) => (
  <div style={{position: 'relative', width: w, border: `7px solid ${INK}`, borderRadius: 24, overflow: 'hidden', boxShadow: `10px 10px 0 ${INK}`, background: '#FFF'}}>
    <Img src={staticFile(src)} style={{width: '100%', display: 'block'}} />
    {hl && <div style={{position: 'absolute', left: `${hl[0]}%`, top: `${hl[1]}%`, width: `${hl[2]}%`, height: `${hl[3]}%`, background: 'rgba(255,225,26,0.45)', mixBlendMode: 'multiply'}} />}
  </div>
);

type Shot = {from: number; to: number; draw: (t: number) => React.ReactNode};
const SHOTS: Shot[] = [
  /* HOOK 1 — Aina slaps on a thick primer the wrong way (bilik solek) */
  {
    from: 0,
    to: 1.3,
    draw: (t) => (
      <>
        <Vanity9 />
        <Cam t={t} a={0} b={1.3} from={{s: 1.05}} to={{s: 1.15, y: 9}}>
          <Girl expr="grin" pose="cheeks" cream={lin(t, 0.1, 1.0)} />
        </Cam>
        <Row y={330}>
          <Pill at={0.05} text="AINA PAKAI MACAM NI!" bg="#FFE11A" />
        </Row>
      </>
    ),
  },
  /* HOOK 2 — selfie at the café, foundation cracks */
  {
    from: 1.3,
    to: 2.34,
    draw: (t) => (
      <>
        <Cafe9 />
        <Shake amt={t > 1.66 && t < 2.2 ? 10 : 0}>
          <Cam t={t} a={1.3} b={1.66} from={{s: 1.0}} to={{s: 1.0}} punch={1.66}>
            <AbsoluteFill style={{transform: t >= 1.66 ? 'scale(1.25) translate(20px, -20px)' : undefined}}>
              <Girl expr={t < 1.66 ? 'smile' : 'shock'} pose="phone" crack={ease(lin(t, 1.66, 2.3))} />
            </AbsoluteFill>
          </Cam>
        </Shake>
        <Row y={330}>
          <Pill at={1.35} text="TERUS JADI MACAM NI!" bg="#FFFFFF" />
        </Row>
      </>
    ),
  },
  /* Aina's own line: "Eh! Kenapa foundation aku pecah…" */
  {
    from: 2.34,
    to: 4.6,
    draw: (t) => (
      <>
        <Cafe9 />
        <Shake amt={t < 3.0 ? 7 : t >= 3.4 && t < 3.8 ? 12 : 3}>
          <Cam t={t} a={2.34} b={4.6} from={{s: 1.65, y: 78}} to={{s: 1.5, y: 70}}>
            <Girl expr={t < 3.4 ? 'scream' : 'worried'} pose="phone" crack={1} talk={ainaTalk(t)} />
          </Cam>
        </Shake>
        <Row y={330}>
          <Pill at={2.4} text="EH?!" bg="#FFFFFF" size={80} />
        </Row>
        <Row y={470}>
          <Pill at={3.86} text="JALAN BERLUBANG?!" bg="#FF8A1E" color="#FFFFFF" />
        </Row>
      </>
    ),
  },
  /* Pecah, merekah, lari! — pasar malam chase */
  {
    from: 4.6,
    to: 6.24,
    draw: (t) => (
      <>
        <Pasar9 />
        <Speed />
        <At x={interpolate(t, [4.6, 6.24], [80, 760])} y={1260} r={8}>
          <Foundation s={1.5} run sweat />
        </At>
        <Row y={330}>
          <Pill at={4.68} text="PECAH" bg="#FFFFFF" />
          <Pill at={5.2} text="MEREKAH" bg="#FF7BB8" color="#FFFFFF" />
        </Row>
        <div style={{position: 'absolute', left: 340, top: 470}}>
          <PopIn at={5.68} boing>
            <Burst text="LARI!" size={400} color="#FFE11A" />
          </PopIn>
        </div>
      </>
    ),
  },
  /* promise: apa boleh (zoom ✓), apa jangan (zoom ✗) */
  {
    from: 6.24,
    to: 8.16,
    draw: (t) => {
      // paddle heads in frame coords: ✓ ≈ (211, 1071), ✗ ≈ (869, 1071); centre a point P at scale s: T = -s·(P − C)
      const zs = 2.1;
      const a = ease(lin(t, 7.0, 7.25));
      const b = ease(lin(t, 7.6, 7.85));
      const px = 131 + (949 - 131) * b;
      const s = 1 + (zs - 1) * a;
      const tx = -s * (px - 540) * a;
      const ty = -s * (1087 - 960) * a;
      return (
        <>
          <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${s})`}}>
            <Vanity9 />
            <Girl expr={t < 7.6 ? 'grin' : 'cheeky'} pose="paddles" />
          </AbsoluteFill>
          <Row y={330}>
            <Pill at={7.04} until={7.62} text="APA BOLEH ✓" bg="#22C55E" color="#FFFFFF" size={70} />
            <Pill at={7.64} text="APA JANGAN ✗" bg="#EF4444" color="#FFFFFF" size={70} />
          </Row>
        </>
      );
    },
  },
  /* RULE 1 — not all primers are the same (beauty counter) */
  {
    from: 8.16,
    to: 10.32,
    draw: (t) => (
      <>
        <Shop9 />
        <Cam t={t} a={8.16} b={10.32} from={{s: 1.0}} to={{s: 1.06, y: 3}}>
          <Girl expr="worried" pose="pointUp" />
        </Cam>
        <Row y={330}>
          <Pill at={8.2} text="1. BUKAN SEMUA PRIMER SAMA" bg="#FFFFFF" size={50} />
        </Row>
        <Row y={450}>
          <Pill at={9.4} text="SEMUA SAMA?" bg="#FFE11A" />
        </Row>
      </>
    ),
  },
  {
    from: 10.32,
    to: 12.18,
    draw: (t) => (
      <>
        <Shop9 spot />
        <Cam t={t} a={10.32} b={12.18} from={{s: 1.1, y: 12}} to={{s: 1.18, y: 18}}>
          <Girl expr="grin" pose="holdBottle" />
        </Cam>
        <Bubbles n={22} speed={90} />
        <Row y={330}>
          <Pill at={10.4} text="FOAM = LAGI RINGAN" bg="#FF7BB8" color="#FFFFFF" />
        </Row>
      </>
    ),
  },
  /* cement vs foam: two comic panels in the bilik solek */
  {
    from: 12.18,
    to: 16.86,
    draw: (t) => {
      const k2 = ease(lin(t, 13.9, 14.25));
      return (
        <>
          <Vanity9 dim={0.35} />
          <div style={{position: 'absolute', left: 40, top: 600, width: 480, height: 720, background: '#C9CED4', border: `9px solid ${INK}`, boxShadow: `12px 12px 0 ${INK}`, transform: `rotate(-2deg)`}}>
            <div style={{position: 'absolute', left: 0, top: 90}}>
              <SkinTile kind="cement" k={lin(t, 12.44, 13.6)} />
            </div>
            <div style={{position: 'absolute', left: 60, top: -40, transform: `rotate(${-10 + Math.sin(t * 10) * 8}deg) scale(0.75)`}}>
              <Trowel />
            </div>
          </div>
          <div style={{position: 'absolute', left: 560, top: 600, width: 480, height: 720, background: '#9FE3FF', border: `9px solid ${INK}`, boxShadow: `12px 12px 0 ${INK}`, transform: `rotate(2deg) scale(${0.85 + k2 * 0.15})`, opacity: lin(t, 13.6, 13.9)}}>
            <div style={{position: 'absolute', left: 0, top: 90}}>
              <SkinTile kind="foam" k={lin(t, 14.4, 16.4)} />
            </div>
          </div>
          <div style={{position: 'absolute', left: 210, top: 1240}}>
            <PopIn at={12.8} boing>
              <Mark ok={false} />
            </PopIn>
          </div>
          <div style={{position: 'absolute', left: 730, top: 1240}}>
            <PopIn at={14.06} boing>
              <Mark ok />
            </PopIn>
          </div>
          <Row y={330}>
            <Pill at={12.44} text="SIMEN TEBAL ✗" bg="#FFFFFF" size={46} />
            <Pill at={14.06} text="BUIH HALUS ✓" bg="#FFE11A" size={46} />
          </Row>
          <Row y={450}>
            <Pill at={14.46} text="MICRO-BUBBLE INFUSION TECH" bg="#FF7BB8" color="#FFFFFF" size={44} />
          </Row>
        </>
      );
    },
  },
  /* RULE 2 — don't scrub: paint roller in her hand */
  {
    from: 16.86,
    to: 18.96,
    draw: (t) => {
      const k = lin(t, 17.0, 18.0);
      return (
        <>
          <Vanity9 />
          <Shake amt={t > 17.2 ? 4 : 0}>
            <Cam t={t} a={16.86} b={18.96} from={{s: 1.1, y: 12}} to={{s: 1.2, y: 21}}>
              <Girl expr={k > 0.4 ? 'ouch' : 'worried'} pose="roller" red={k > 0.4} />
            </Cam>
          </Shake>
          <div style={{position: 'absolute', left: 70, top: 560}}>
            <PopIn at={17.9} boing>
              <Mark ok={false} size={180} />
            </PopIn>
          </div>
          <Row y={330}>
            <Pill at={16.9} text="2. JANGAN GOSOK KUAT!" bg="#FFFFFF" />
          </Row>
        </>
      );
    },
  },
  /* product in her hand, next to her face */
  {
    from: 18.96,
    to: 22.52,
    draw: (t) => (
      <>
        <Shop9 spot />
        <Cam t={t} a={18.96} b={22.52} from={{s: 1.0}} to={{s: 1.15, y: 14, x: -40}}>
          <Girl expr="proud" pose="holdBottle" glow />
        </Cam>
        <Row y={330}>
          <Pill at={19.3} text="AZTK PDRN SOFT GLAM PRIMER" bg="#FFFFFF" size={44} />
        </Row>
        <Row y={450}>
          <Pill at={21.4} text="FOAM ESSENCE" bg="#FF7BB8" color="#FFFFFF" size={44} />
        </Row>
      </>
    ),
  },
  /* 2–4 pumps into her palm, onto cheeks & forehead */
  {
    from: 22.52,
    to: 24.86,
    draw: (t) => {
      const n = Math.min(4, Math.max(0, Math.floor((t - 22.55) / 0.24) + 1));
      return (
        <>
          <Vanity9 />
          <Cam t={t} a={22.52} b={24.86} from={{s: 1.05, y: 6}} to={{s: 1.12, y: 12}}>
            <Girl expr="smile" pose="pump" pumps={n} foam={lin(t, 23.88, 24.5)} />
          </Cam>
          <Row y={330}>
            <Pill at={22.52} text="2–4 PAM" bg="#FFE11A" />
            <Pill at={23.88} text="PIPI + DAHI" bg="#FFFFFF" />
          </Row>
          <Row y={450}>
            <PumpCount t={t} at={22.55} />
          </Row>
        </>
      );
    },
  },
  /* spread centre → out */
  {
    from: 24.86,
    to: 27.26,
    draw: (t) => (
      <>
        <Vanity9 />
        <Cam t={t} a={24.86} b={27.26} from={{s: 1.25, y: 39}} to={{s: 1.45, y: 57}}>
          <Girl expr="bliss" pose="spread" foam={1} spread={ease(lin(t, 25.2, 27.0))} />
          <div style={{position: "absolute", left: 240, top: 790, opacity: 0.95}}>
            <Arrows k={lin(t, 25.2, 27.0)} />
          </div>
        </Cam>
        <Row y={330}>
          <Pill at={25.26} text="RATAKAN LEMBUT" bg="#FFFFFF" />
        </Row>
        <Row y={450}>
          <Pill at={26.14} text="TENGAH → LUAR" bg="#FFE11A" />
        </Row>
      </>
    ),
  },
  {
    from: 27.26,
    to: 29.58,
    draw: (t) => (
      <>
        <Vanity9 />
        <Girl expr="grin" pose="thumbs" glow />
        <Row y={330}>
          <Pill at={27.3} text="✗ TENYEH" bg="#FFFFFF" size={50} />
          <Pill at={27.9} text="✗ TEPUK KASAR" bg="#FFFFFF" size={50} />
        </Row>
        <div style={{position: 'absolute', left: 40, top: 470}}>
          <PopIn at={28.8} boing>
            <Burst text="TAK PAYAH" sub="BILAS!" size={380} color="#FFE11A" />
          </PopIn>
        </div>
      </>
    ),
  },
  /* RULE 3 — Aina waits, excited; small stopwatch ticking beside her */
  {
    from: 29.58,
    to: 32.6,
    draw: (t) => (
      <>
        <Vanity9 />
        <Cam t={t} a={29.58} b={32.6} from={{s: 1.0}} to={{s: 1.1, y: 10}}>
          <Girl expr="excited" pose="clasp" />
        </Cam>
        <div style={{position: 'absolute', left: 740, top: 560, transform: 'scale(0.55)', transformOrigin: '0 0', filter: HARD}}>
          <PopIn at={31.38} boing>
            <Stopwatch secs={10 - 10 * lin(t, 31.4, 34.4)} />
          </PopIn>
        </div>
        <Row y={330}>
          <Pill at={29.6} text="3. SABAR SIKIT!" bg="#FFFFFF" />
        </Row>
        <Row y={450}>
          <Pill at={31.38} text="TUNGGU 10 SAAT" bg="#FFE11A" />
        </Row>
      </>
    ),
  },
  {
    from: 32.6,
    to: 35.46,
    draw: (t) => (
      <>
        <Cafe9 />
        <Cam t={t} a={32.6} b={35.46} from={{s: 1.25, y: 39, x: -60}} to={{s: 1.32, y: 45, x: -80}}>
          <Girl expr={t < 34.5 ? 'excited' : 'bliss'} pose="clasp" glow={t > 34.5} />
        </Cam>
        <div style={{position: 'absolute', left: 760, top: 600, transform: 'scale(0.5)', transformOrigin: '0 0', filter: HARD}}>
          <Stopwatch secs={10 - 10 * lin(t, 31.4, 34.4)} />
        </div>
        <Row y={330}>
          <Pill at={33.24} text="RASA SEDIKIT MELEKIT" bg="#FF7BB8" color="#FFFFFF" size={50} />
        </Row>
        <Row y={450}>
          <Pill at={34.7} text="MICRO-HYDRATED" bg="#FFFFFF" />
        </Row>
      </>
    ),
  },
  /* grip like a magnet: foundation layer snaps on */
  {
    from: 35.46,
    to: 37.64,
    draw: (t) => {
      const drop = t < 35.6 ? -260 : interpolate(t, [35.6, 36.66], [-260, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2.2))});
      return (
        <>
          <Vanity9 />
          <Shake amt={t > 36.6 && t < 36.85 ? 8 : 0}>
            <Girl expr={t > 36.66 ? 'wink' : 'smile'} pose="down" glow layerY={drop} />
          </Shake>
          <div style={{position: 'absolute', left: 740, top: 540}}>
            <PopIn at={35.5} boing>
              <Magnet />
            </PopIn>
          </div>
          <Row y={330}>
            <Pill at={36.66} text="GRIP MACAM MAGNET!" bg="#EF4444" color="#FFFFFF" />
          </Row>
        </>
      );
    },
  },
  /* HERO on the beauty counter: 95ml, 8x hydrators, invisible shield, RM19 */
  {
    from: 37.64,
    to: 42.54,
    draw: (t) => (
      <>
        <Shop9 spot />
        <Cam t={t} a={37.64} b={42.54} from={{s: 1.1, r: -2}} to={{s: 1.0, r: 1}}>
          <div style={{position: 'absolute', left: 90, top: 470, opacity: lin(t, 41.4, 41.9)}}>
            <Shield k={ease(lin(t, 41.4, 42.1))} />
          </div>
          <At x={375} y={620}>
            <Bottle h={760} />
          </At>
          <Bubbles n={14} speed={50} />
        </Cam>
        <Row y={330}>
          <Pill at={38.34} text="95ML" bg="#FFFFFF" />
          <Pill at={39.88} text="8X HYDRATORS" bg="#FFE11A" />
        </Row>
        <Row y={450}>
          <Pill at={41.54} text="INVISIBLE SHIELD" bg="#5BC8FF" />
        </Row>
        <div style={{position: 'absolute', left: 30, top: 1000}}>
          <PopIn at={40.4} boing>
            <Burst text="RM19" size={320} color="#FFE11A" />
          </PopIn>
        </div>
      </>
    ),
  },
  {
    from: 42.54,
    to: 44.8,
    draw: (t) => (
      <>
        <Shop9 />
        <Cam t={t} a={42.54} b={44.8} from={{s: 1.15, y: 18}} to={{s: 1.08, y: 12}}>
          <Girl expr="grin" pose="holdPoint" glow />
        </Cam>
        <Row y={330}>
          <Pill at={43.46} text="KULIT BERMINYAK" bg="#FFFFFF" />
        </Row>
        <Row y={450}>
          <Pill at={44.08} text="& SENSITIF" bg="#FF7BB8" color="#FFFFFF" />
        </Row>
      </>
    ),
  },
  /* SOCIAL PROOF — real shop data (+ real buyer screenshots when provided) */
  {
    from: 44.8,
    to: 47.84,
    draw: (t) => (
      <>
        <Shop9 />
        <AbsoluteFill style={{background: 'rgba(20,20,20,0.35)'}} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{position: 'absolute', left: 60 + (i % 3) * 330, top: 1260 - Math.floor(i / 3) * 140 + interpolate(t, [44.8 + i * 0.12, 45.2 + i * 0.12], [-900, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.bounce)})}}>
            <Parcel s={1.3} />
          </div>
        ))}
        {/* the user's real shop listing screenshot (rating 4.8 (3.4K) · 31.3K sold) */}
        <div style={{position: 'absolute', left: 30, top: 470, transform: 'rotate(-1.5deg)'}}>
          <PopIn at={44.85}>
            <div style={{width: 1020, border: `7px solid ${INK}`, borderRadius: 22, overflow: 'hidden', boxShadow: `10px 10px 0 ${INK}`}}>
              <Img src={staticFile('aztk9/shop.jpg')} style={{width: '100%', display: 'block'}} />
            </div>
          </PopIn>
        </div>
        {/* magnified rating row with yellow highlight */}
        <div style={{position: 'absolute', left: 90, top: 720, transform: 'rotate(1deg)'}}>
          <PopIn at={45.3} boing>
            <div style={{position: 'relative', width: 900, height: 128, overflow: 'hidden', border: `8px solid ${INK}`, borderRadius: 24, boxShadow: `12px 12px 0 ${INK}`, background: '#000'}}>
              <Img src={staticFile('aztk9/shop.jpg')} style={{position: 'absolute', width: 1320 * 1.7, left: -20, top: -196 * 1.7 + 128 + 6}} />
              <div style={{position: 'absolute', left: 30, top: 18, width: 860 * ease(lin(t, 45.5, 46.1)), height: 92, background: 'rgba(255,225,26,0.22)', border: '6px solid #FFE11A', borderRadius: 14}} />
            </div>
          </PopIn>
        </div>
        <Row y={930}>
          <Pill at={45.68} text="31.3K TERJUAL!" bg="#FFE11A" size={84} />
        </Row>
      </>
    ),
  },
  /* foundation fleeing at noon on the kedai-lot street */
  {
    from: 47.84,
    to: 50.06,
    draw: (t) => (
      <>
        <Street9 />
        <Speed />
        <At x={interpolate(t, [47.84, 50.06], [60, 800])} y={1240} r={10}>
          <Foundation s={1.5} run sweat />
        </At>
        <Row y={330}>
          <Pill at={48.16} text="LARI TENGAH HARI BUTA?" bg="#FFFFFF" size={50} />
        </Row>
      </>
    ),
  },
  /* CTA */
  {
    from: 50.06,
    to: AZTK9_S + 1,
    draw: (t) => (
      <>
        <Vanity9 />
        <Cam t={t} a={50.06} b={AZTK9_S} from={{s: 1.08, y: 6}} to={{s: 1.0}}>
          <Girl expr="wink" pose="pointDown" glow />
        </Cam>
        <div style={{position: 'absolute', top: 300, right: 40}}>
          <PopIn at={50.1}>
            <Rating />
          </PopIn>
        </div>
        <div style={{position: 'absolute', left: 620, top: 1260}}>
          <PopIn at={50.36} boing>
            <BeliBag size={260} />
          </PopIn>
        </div>
        <div style={{position: 'absolute', left: 880, top: 1330}}>
          <PopIn at={50.4}>
            <DownArrow />
          </PopIn>
        </div>
      </>
    ),
  },
];

// captions: ≤3-word phrases, white with thick ink outline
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
    if (/[,.!?"]$/.test(w.text) || i === words.length - 1) flush();
  });
  return out;
})();
const Caption9: React.FC<{t: number; y: number}> = ({t, y}) => {
  const {fps} = useVideoConfig();
  const i = phrases.findIndex((q, k) => t >= q.start && t < Math.min(phrases[k + 1]?.start ?? 99, q.end + 0.5));
  if (i < 0) return null;
  const p = phrases[i];
  const k = Math.min(1, ((t - p.start) * fps) / 4);
  return (
    <div style={{position: 'absolute', top: y, left: 40, right: 40, textAlign: 'center', transform: `scale(${0.7 + 0.3 * k})`}}>
      <span style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 78, color: '#FFFFFF', WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 1}}>{p.text}</span>
    </div>
  );
};

const SFX: [string, number, number][] = [
  ['sfx1', 1.66, 0.5], // crack
  ['crack', 3.4, 0.55], // "pecah macam jalan berlubang" (Mixkit: Breaking apart)
  ['sfx3', 5.68, 0.4], // LARI!
  ['sfx3', 8.16, 0.3], // rule 1
  ['sfx3', 14.06, 0.35], // ✓ foam
  ['sfx3', 16.86, 0.3], // rule 2
  ['sfx3', 28.8, 0.35], // tak payah bilas
  ['sfx3', 29.58, 0.3], // rule 3
  ['sfx4', 36.66, 0.4], // magnet snap
  ['sfx3', 40.4, 0.45], // RM19
  ['sfx3', 44.85, 0.45], // rating card
  ['sfx3', 50.36, 0.6], // beg kuning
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
      <AbsoluteFill style={{transform: `scale(${pop})`}}>{shot.draw(t)}</AbsoluteFill>
      <Caption9 t={t} y={t > 50.06 ? 1120 : 1480} />
      {watermark && (
        <div style={{transform: 'translateY(-34px) scale(0.85)'}}>
          <Handle3 text={watermark} opacity={watermarkOpacity} />
        </div>
      )}
      <Audio src={staticFile('aztk9/voice.mp3')} />
      {SFX.map(([s, at, v], i) => (
        <Sequence key={i} from={Math.round(at * 30)} durationInFrames={90}>
          <Audio src={staticFile(s === 'crack' ? 'aztk9/crack.mp3' : `alltou/${s}.mp3`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
