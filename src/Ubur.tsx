// Ubur — Style 3 (pelikwehhh): the immortal jellyfish (Turritopsis dohrnii). Camera moves + transitions
// (s3/cam), animated jellyfish / life cycle / cells (s3/art-ubur), 3D DNA (s3/DNA3D), real photo b-roll, SFX.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {LivingRoom, Stamp} from './Magnesium3';
import {BathFront, Mirror} from './Magnesium2';
import {Doktor} from './s3/Cast';
import {BigX, QMark} from './s3/art-mg';
import {Caption3, F_SANS, Handle3, INK, NAVY, Pill, Pop3, Room, W3, useSec} from './s3/ui3';
import {Enter, Rewind, Scene4, SpeedBurst, Vignette} from './s3/cam';
import {Floaters} from './s3/broll';
import {Atuk, Cells, Cyst, GeneBars, Jelly, LifeRing, Microscope, Ocean, Paper, Polyp, Predator} from './s3/art-ubur';
import {DNA3D} from './s3/DNA3D';
import captions from './captions-ubur.json';

export const UBUR_S = 99.8;
const words = captions as W3[];

const GOOD = new Set(['muda', 'ubur-ubur', 'turritopsis', 'dohrnii', 'immortal', 'jellyfish', 'luar', 'biasa', 'polyp', 'cyst', 'transdifferentiation', 'pembaikan', 'dna', 'gen', '2021', 'matsumoto', 'kembali', 'semula']);
const BAD = new Set(['tua', 'putih', 'lemah', 'mustahil', 'kecederaan', 'tekanan', 'persekitaran', 'mengecut', 'mati', 'pemangsa', 'penyakit', 'uban', 'menakutkan', 'pelik', 'penuaan', 'dimakan']);

const cl = (x: number) => Math.min(1, Math.max(0, x));
const Grad: React.FC<{a: string; b: string}> = ({a, b}) => <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, ${a} 0%, ${b} 100%)`}} />;
const Rays: React.FC<{color?: string}> = ({color = 'rgba(255,255,255,0.3)'}) => {
  const f = useCurrentFrame();
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
      <g transform={`translate(540 820) rotate(${f * 0.4})`}>
        {Array.from({length: 18}, (_, i) => (
          <path key={i} transform={`rotate(${i * 20})`} d="M0 0 L60 -1400 L-60 -1400 Z" fill={color} />
        ))}
      </g>
    </svg>
  );
};
/** float a child gently up/down */
const Bob: React.FC<{x: number; y: number; children: React.ReactNode; amp?: number; drift?: number}> = ({x, y, children, amp = 18, drift = 0}) => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: x + Math.sin(f * 0.03) * drift, top: y + Math.sin(f * 0.06) * amp}}>{children}</div>;
};

type S = {from: number; to: number; enter?: Enter};
const SC: Record<string, S> = {
  u1: {from: 0, to: 1.12, enter: 'cut'},
  u2: {from: 1.12, to: 2.28, enter: 'iris'},
  u3: {from: 2.28, to: 5.6, enter: 'zoom'},
  u4: {from: 5.6, to: 8.32, enter: 'cut'},
  u5: {from: 8.32, to: 9.72, enter: 'whip'},
  u6: {from: 9.72, to: 14.68, enter: 'slide'},
  u7: {from: 14.68, to: 20.06, enter: 'flash'},
  u8: {from: 20.06, to: 23.3, enter: 'zoom'},
  u9: {from: 23.3, to: 24.4, enter: 'whip'},
  u10: {from: 24.4, to: 26.46, enter: 'whip'},
  u11: {from: 26.46, to: 28.6, enter: 'spin'},
  u12: {from: 28.6, to: 31.74, enter: 'zoom'},
  u13: {from: 31.74, to: 35.42, enter: 'zoom'},
  u14: {from: 35.42, to: 41.26, enter: 'whip'},
  u15: {from: 41.26, to: 48.28, enter: 'zoom'},
  u16: {from: 48.28, to: 53.02, enter: 'flash'},
  u17: {from: 53.02, to: 61.02, enter: 'zoom'},
  u18: {from: 61.02, to: 66.1, enter: 'whip'},
  u19: {from: 66.1, to: 69.86, enter: 'slide'},
  u20: {from: 69.86, to: 76.42, enter: 'zoom'},
  u21: {from: 76.42, to: 78.38, enter: 'cut'},
  u22: {from: 78.38, to: 81.92, enter: 'zoom'},
  u23: {from: 81.92, to: 84.06, enter: 'whip'},
  u24: {from: 84.06, to: 87.78, enter: 'whipL'},
  u25: {from: 87.78, to: 90.18, enter: 'iris'},
  u26: {from: 90.18, to: 92.42, enter: 'whip'},
  u27: {from: 92.42, to: 96.76, enter: 'zoom'},
  u28: {from: 96.76, to: UBUR_S + 1, enter: 'flash'},
};
const sc = (k: string) => ({from: SC[k].from, to: SC[k].to, enter: SC[k].enter});

/* ---------- scenes ---------- */

// "Pelik weh!" — real photo + burst
const U1 = () => {
  const f = useCurrentFrame();
  return (
    <Scene4 {...sc('u1')} cam="in" amt={2} punch={[0.42]}>
      <AbsoluteFill style={{background: '#000'}} />
      <Img src={staticFile('ubur/jelly.jpg')} style={{position: 'absolute', left: -700, top: 560, width: 2480, height: 1302}} />
      <SpeedBurst at={0} dur={1.1} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', transform: `rotate(${Math.sin(f * 1.3) * 3}deg)`}}>
        <span style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 170, color: '#FFD34A', WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill'}}>PELIK WEH!</span>
      </div>
    </Scene4>
  );
};

// "Korang bayangkan" — dreamy
const U2 = () => (
  <Scene4 {...sc('u2')} cam="in">
    <Grad a="#F3E6FF" b="#B9A2E8" />
    <Rays />
    <Floaters kind="sparkle" x={380} y={1100} n={8} />
    <Bob x={240} y={560}>
      <div style={{width: 600, height: 380, background: '#fff', border: `8px solid ${INK}`, borderRadius: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F_SANS, fontWeight: 900, fontSize: 70, color: NAVY}}>Bayangkan...</div>
    </Bob>
  </Scene4>
);

// "manusia dah tua, rambut putih, badan lemah"
const U3 = () => (
  <Scene4 {...sc('u3')} cam="in" punch={[4.06, 5.22]}>
    <LivingRoom />
    <div style={{position: 'absolute', left: 330, top: 1240 - 420 * 2.2 + 40}}>
      <Atuk age={1} w={420} />
    </div>
    <Pop3 at={3.08} x={80} y={200}>
      <Pill text="Dah tua" color="navy" />
    </Pop3>
    <Pop3 at={3.9} x={560} y={200}>
      <Pill text="Rambut putih" color="red" />
    </Pop3>
    <Pop3 at={5.0} x={300} y={300}>
      <Pill text="Badan lemah" color="red" />
    </Pop3>
  </Scene4>
);

// "tiba-tiba boleh kembali jadi muda semula" — magic transformation
const U4 = () => {
  const t = useSec();
  const f = useCurrentFrame();
  const age = 1 - cl((t - 6.3) / 1.0);
  const spin = t > 6.2 && t < 7.4 ? Math.sin((t - 6.2) * 14) * 8 : 0;
  const flash = Math.max(0, 1 - Math.abs(t - 7.3) / 0.15);
  return (
    <Scene4 {...sc('u4')} cam="in" amt={1.3} punch={[7.2]}>
      <LivingRoom />
      <AbsoluteFill style={{background: `rgba(180,140,255,${0.25 * cl((t - 5.8) / 0.4)})`}} />
      <Rays color="rgba(255,240,150,0.35)" />
      <div style={{position: 'absolute', left: 330, top: 1240 - 420 * 2.2 + 40, transform: `rotate(${spin}deg) translateY(${-Math.abs(spin) * 3}px)`, transformOrigin: '50% 90%'}}>
        <Atuk age={age} w={420} />
      </div>
      {t > 5.9 &&
        Array.from({length: 18}, (_, i) => {
          const a = (i / 18) * Math.PI * 2 + f * 0.08;
          const r = 300 + Math.sin(f * 0.2 + i) * 40;
          return (
            <div key={i} style={{position: 'absolute', left: 540 + Math.cos(a) * r - 20, top: 820 + Math.sin(a) * r * 1.3 - 20, fontSize: 44, color: '#FFE45C', WebkitTextStroke: `3px ${INK}`, paintOrder: 'stroke fill'}}>
              ✦
            </div>
          );
        })}
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
      <Pop3 at={7.2} x={250} y={200}>
        <Pill text="Muda semula!" size={60} />
      </Pop3>
    </Scene4>
  );
};

// "Mustahil kan?"
const U5 = () => (
  <Scene4 {...sc('u5')} cam="in" punch={[8.32]}>
    <Grad a="#E8EDF3" b="#AEB8C6" />
    <div style={{position: 'absolute', left: 330, top: 1240 - 420 * 2.2 + 40}}>
      <Atuk age={0} w={420} shocked />
    </div>
    <Pop3 at={8.4} x={90} y={420}>
      <QMark />
    </Pop3>
    <Pop3 at={8.6} x={860} y={520}>
      <QMark size={100} />
    </Pop3>
    <Pop3 at={8.4} x={170} y={180}>
      <div style={{transform: 'scale(0.8)', transformOrigin: '0 0'}}>
        <Stamp text="MUSTAHIL?" />
      </div>
    </Pop3>
  </Scene4>
);

// "Tapi dekat lautan, ada seekor ubur-ubur yang ada kebolehan luar biasa"
const U6 = () => {
  const t = useSec();
  const d = cl((t - 9.72) / 3);
  return (
    <Scene4 {...sc('u6')} cam="down" amt={1.2}>
      <Ocean depth={0.15 + d * 0.65} />
      {t > 11.4 && (
        <Bob x={290} y={460 + (1 - cl((t - 11.4) / 0.8)) * 500} drift={30}>
          <Jelly size={500} />
        </Bob>
      )}
      <Pop3 at={10.32} x={330} y={200}>
        <Pill text="Di lautan..." color="navy" />
      </Pop3>
      <Pop3 at={12.76} x={140} y={1150}>
        <Pill text="Kebolehan luar biasa!" size={50} />
      </Pop3>
    </Scene4>
  );
};

// "Nama dia Turritopsis dohrnii atau Immortal Jellyfish" — real photo
const U7 = () => {
  const t = useSec();
  const k = (t - 14.68) / 5.4;
  return (
    <Scene4 {...sc('u7')} cam="none">
      <AbsoluteFill style={{background: '#000'}} />
      <Img src={staticFile('ubur/jelly.jpg')} style={{position: 'absolute', left: -760 + k * 120, top: 470 - k * 60, width: 2600 + k * 300, height: (2600 + k * 300) * 0.525}} />
      <Vignette k={0.7} />
      <Pop3 at={15.14} x={80} y={1110}>
        <div style={{background: 'rgba(255,255,255,0.95)', border: `6px solid ${INK}`, borderRadius: 20, padding: '14px 30px', fontFamily: F_SANS, fontWeight: 900, fontStyle: 'italic', fontSize: 64, color: NAVY}}>Turritopsis dohrnii</div>
      </Pop3>
      <Pop3 at={18.08} x={150} y={240}>
        <Pill text="Immortal Jellyfish" size={58} />
      </Pop3>
      <Floaters kind="sparkle" x={420} y={900} n={6} />
    </Scene4>
  );
};

// "bila mengalami kecederaan"
const U8 = () => {
  const f = useCurrentFrame();
  const t = useSec();
  const hit = t > 22.2 && t < 22.6;
  return (
    <Scene4 {...sc('u8')} cam="in" punch={[22.3]}>
      <Ocean depth={0.45} />
      <div style={{position: 'absolute', left: 290 + (hit ? Math.sin(f * 3) * 20 : 0), top: 420}}>
        <Jelly size={500} hurt={t > 22.3} />
      </div>
      {hit && <AbsoluteFill style={{background: 'rgba(255,60,60,0.35)'}} />}
      <Pop3 at={22.3} x={330} y={220}>
        <Pill text="Cedera!" color="red" size={58} />
      </Pop3>
    </Scene4>
  );
};

// "tekanan persekitaran"
const U9 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('u9')} cam="in" amt={1.4}>
      <Ocean depth={0.55} murky={0.15 + cl((t - 23.3) / 1) * 0.25} />
      <div style={{position: 'absolute', left: 290, top: 420}}>
        <Jelly size={500} hurt />
      </div>
      <Pop3 at={23.4} x={150} y={220}>
        <Pill text="Tekanan persekitaran" color="red" />
      </Pop3>
    </Scene4>
  );
};

// "dah sampai ke peringkat tua"
const U10 = () => (
  <Scene4 {...sc('u10')} cam="in">
    <Ocean depth={0.6} />
    <Bob x={290} y={460} amp={8}>
      <Jelly size={500} old speed={0.4} />
    </Bob>
    <Pop3 at={25.4} x={330} y={220}>
      <Pill text="Dah tua" color="navy" size={58} />
    </Pop3>
  </Scene4>
);

// "ia boleh melakukan sesuatu yang sangat pelik"
const U11 = () => {
  const f = useCurrentFrame();
  return (
    <Scene4 {...sc('u11')} cam="in" amt={1.5} punch={[28.24]}>
      <Ocean depth={0.7} />
      <div style={{position: 'absolute', left: 290 + Math.sin(f * 2) * 6, top: 460}}>
        <Jelly size={500} speed={2} />
      </div>
      <Pop3 at={27.0} x={100} y={300}>
        <QMark />
      </Pop3>
      <Pop3 at={27.3} x={860} y={380}>
        <QMark size={100} />
      </Pop3>
      <Pop3 at={28.24} x={290} y={1130}>
        <Stamp text="PELIK!" />
      </Pop3>
    </Scene4>
  );
};

// "dia boleh mengecut, kehilangan bentuk dewasanya"
const U12 = () => {
  const t = useSec();
  const s = cl((t - 29.2) / 2.2);
  return (
    <Scene4 {...sc('u12')} cam="in" amt={1.2} punch={[29.36]}>
      <Ocean depth={0.75} />
      <div style={{position: 'absolute', left: 290, top: 420 + s * 260}}>
        <Jelly size={500} shrink={s} speed={1 - s * 0.7} />
      </div>
      <Pop3 at={29.36} x={330} y={200}>
        <Pill text="Mengecut..." color="red" size={58} />
      </Pop3>
      <Pop3 at={30.44} x={150} y={300}>
        <Pill text="Hilang bentuk dewasa" color="navy" />
      </Pop3>
    </Scene4>
  );
};

// "berubah menjadi satu struktur kecil yang dipanggil cyst" — magnifier
const U13 = () => (
  <Scene4 {...sc('u13')} cam="in" amt={1} oy={0.6}>
    <Ocean depth={0.8} />
    <div style={{position: 'absolute', left: 500, top: 1580}}>
      <Cyst size={80} />
    </div>
    <Pop3 at={33.48} x={190} y={560}>
      <div style={{position: 'relative', width: 700, height: 700}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle,#2B4A7A,#0E1E3E)', border: `18px solid ${INK}`, boxShadow: 'inset 0 0 0 10px #9AA6B2', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Cyst size={360} />
        </div>
        <div style={{position: 'absolute', left: 560, top: 600, width: 60, height: 260, background: '#8A5A36', border: `6px solid ${INK}`, borderRadius: 20, transform: 'rotate(-40deg)', transformOrigin: '50% 0'}} />
      </div>
    </Pop3>
    <Pop3 at={34.54} x={370} y={300}>
      <Pill text="CYST" size={70} />
    </Pop3>
  </Scene4>
);

// "cyst berkembang semula menjadi polyp, peringkat awal kitaran hidup"
const U14 = () => {
  const t = useSec();
  const g = cl((t - 36.9) / 1.4);
  return (
    <Scene4 {...sc('u14')} cam="in" amt={0.8}>
      <Ocean depth={0.7} />
      <div style={{position: 'absolute', left: 170, top: 640}}>
        <Polyp grow={g} size={740} />
      </div>
      {t < 37.2 && (
        <div style={{position: 'absolute', left: 470, top: 1520, opacity: 1 - cl((t - 36.9) / 0.3)}}>
          <Cyst size={140} />
        </div>
      )}
      <Pop3 at={36.96} x={300} y={200}>
        <Pill text="Berkembang semula" color="navy" />
      </Pop3>
      <Pop3 at={38.1} x={360} y={300}>
        <Pill text="POLYP" size={64} />
      </Pop3>
      <Pop3 at={39.46} x={160} y={420}>
        <Pill text="Peringkat awal hidup" color="white" />
      </Pop3>
    </Scene4>
  );
};

// "bukan membesar macam biasa — boleh berpatah balik dalam kitaran hidupnya"
const U15 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('u15')} cam="in" amt={0.6} punch={[45.36]}>
      <Grad a="#FFFFFF" b="#CFE3F2" />
      <div style={{position: 'absolute', left: 90, top: 300}}>
        <LifeRing t0={41.6} revAt={45.36} />
      </div>
      {t > 45.36 && t < 47.6 && <Rewind label="◀◀ PATAH BALIK" />}
      <Pop3 at={42.96} x={180} y={250}>
        <Pill text="Ubur-ubur biasa: maju je" color="navy" size={40} />
      </Pop3>
      <Pop3 at={45.36} x={260} y={1200}>
        <Pill text="Berpatah balik!" color="red" size={58} />
      </Pop3>
    </Scene4>
  );
};

// "proses ni melibatkan Transdifferentiation" — lab
const U16 = () => (
  <Scene4 {...sc('u16')} cam="in">
    <Room kind="clinic" />
    <div style={{position: 'absolute', left: 300, top: 560}}>
      <Microscope size={480} />
    </div>
    <Pop3 at={51.2} x={40} y={260}>
      <div style={{background: NAVY, color: '#fff', fontFamily: F_SANS, fontWeight: 900, fontSize: 60, padding: '18px 34px', borderRadius: 26, border: `6px solid #fff`, boxShadow: '0 0 40px rgba(127,214,255,0.8)'}}>Transdifferentiation</div>
    </Pop3>
  </Scene4>
);

// "sel yang ada fungsi tertentu boleh berubah jadi jenis sel lain... bentuk semula organisma"
const U17 = () => (
  <Scene4 {...sc('u17')} cam="in" amt={0.6}>
    <Grad a="#2A3A6A" b="#0F1830" />
    <div style={{position: 'absolute', left: 40, top: 340}}>
      <Cells morphAt={56.32} buildAt={58.42} />
    </div>
    <Pop3 at={54.24} x={330} y={180}>
      <Pill text="Sel khusus" color="white" />
    </Pop3>
    <Pop3 at={56.32} x={200} y={1220}>
      <Pill text="Bertukar jenis sel!" size={52} />
    </Pop3>
  </Scene4>
);

// "Scientist Yui Matsumoto... kajian tahun 2021"
const U18 = () => (
  <Scene4 {...sc('u18')} cam="panR">
    <Room kind="clinic" />
    <div style={{position: 'absolute', left: 60, top: 650}}>
      <Doktor talk w={460} />
    </div>
    <Pop3 at={61.52} x={80} y={220}>
      <Pill text="Yui Matsumoto & pasukan" color="navy" size={42} />
    </Pop3>
    <Pop3 at={64.12} x={520} y={500}>
      <div style={{transform: 'scale(0.85)', transformOrigin: '0 0'}}>
        <Paper year="2021" />
      </div>
    </Pop3>
  </Scene4>
);

// "mengkaji perubahan aktiviti gen sepanjang proses ni"
const U19 = () => (
  <Scene4 {...sc('u19')} cam="in">
    <Grad a="#E9F2FF" b="#B7C9E6" />
    <div style={{position: 'absolute', left: 90, top: 560}}>
      <GeneBars />
    </div>
    <Pop3 at={67.4} x={260} y={300}>
      <Pill text="Aktiviti gen" size={60} />
    </Pop3>
  </Scene4>
);

// "rangkaian gen berkaitan pembaikan DNA, penuaan dan identiti sel" — 3D DNA
const U20 = () => (
  <Scene4 {...sc('u20')} cam="in" amt={0.6} punch={[72.64, 73.98, 75.28]}>
    <Grad a="#1E2C5A" b="#070C1E" />
    <div style={{position: 'absolute', left: 90, top: 260}}>
      <DNA3D w={900} h={1100} />
    </div>
    <Pop3 at={72.64} x={60} y={240}>
      <Pill text="Pembaikan DNA" />
    </Pop3>
    <Pop3 at={73.98} x={600} y={560}>
      <Pill text="Penuaan" color="red" />
    </Pop3>
    <Pop3 at={75.28} x={100} y={1130}>
      <Pill text="Identiti sel" color="white" size={50} />
    </Pop3>
  </Scene4>
);

// "Tapi jangan salah faham"
const U21 = () => (
  <Scene4 {...sc('u21')} cam="in" amt={1.2} punch={[76.42]}>
    <AbsoluteFill style={{filter: 'grayscale(1)'}}>
      <Ocean depth={0.6} />
      <div style={{position: 'absolute', left: 290, top: 440}}>
        <Jelly size={500} speed={0.2} />
      </div>
    </AbsoluteFill>
    <Rewind label="◀◀ TUNGGU!" />
    <SpeedBurst at={76.42} color="rgba(0,0,0,0.5)" />
    <Pop3 at={76.82} x={190} y={1140}>
      <Pill text="Jangan salah faham!" color="red" size={50} />
    </Pop3>
  </Scene4>
);

// "immortal bukan bermaksud tak boleh mati langsung"
const U22 = () => (
  <Scene4 {...sc('u22')} cam="in">
    <Ocean depth={0.55} />
    <div style={{position: 'absolute', left: 290, top: 460}}>
      <Jelly size={500} />
    </div>
    <Pop3 at={78.82} x={190} y={200}>
      <div style={{fontFamily: F_SANS, fontWeight: 900, fontSize: 120, color: '#fff', WebkitTextStroke: `12px ${INK}`, paintOrder: 'stroke fill'}}>IMMORTAL*</div>
    </Pop3>
    <Pop3 at={80.72} x={290} y={420}>
      <BigX size={500} />
    </Pop3>
    <Pop3 at={80.72} x={200} y={1150}>
      <Pill text="*Masih boleh mati" color="red" size={52} />
    </Pop3>
  </Scene4>
);

// "masih boleh dimakan pemangsa"
const U23 = () => {
  const t = useSec();
  const p = cl((t - 82.3) / 1.2);
  const eaten = p > 0.85;
  return (
    <Scene4 {...sc('u23')} cam="in" punch={[83.32]}>
      <Ocean depth={0.5} />
      {!eaten && (
        <div style={{position: 'absolute', left: 300, top: 560}}>
          <Jelly size={420} hurt={p > 0.4} speed={p > 0.4 ? 3 : 1} />
        </div>
      )}
      <div style={{position: 'absolute', left: 0, top: 500}}>
        <Predator p={p} />
      </div>
      <Pop3 at={83.32} x={240} y={220}>
        <Pill text="Dimakan pemangsa!" color="red" size={52} />
      </Pop3>
    </Scene4>
  );
};

// "terkena penyakit atau mati akibat keadaan persekitaran"
const U24 = () => {
  const t = useSec();
  return (
    <Scene4 {...sc('u24')} cam="in">
      <Ocean depth={0.6} murky={t > 86.4 ? 0.35 : 0.1} />
      <Bob x={290} y={480} amp={6}>
        <Jelly size={500} sick speed={0.5} />
      </Bob>
      {t > 86.4 &&
        [0, 1, 2].map((i) => (
          <div key={i} style={{position: 'absolute', left: 120 + i * 320, top: 1400 - i * 90, width: 120, height: 70, background: '#9AA6B2', border: `5px solid ${INK}`, borderRadius: 14, transform: `rotate(${i * 25 - 20}deg)`}} />
        ))}
      <Pop3 at={84.76} x={360} y={200}>
        <Pill text="Penyakit" color="red" size={58} />
      </Pop3>
      <Pop3 at={86.42} x={150} y={300}>
        <Pill text="Persekitaran teruk" color="navy" />
      </Pop3>
    </Scene4>
  );
};

// "bayangkan kalau manusia pun boleh buat macam ni"
const U25 = () => {
  const t = useSec();
  const age = 1 - cl((t - 88.6) / 1.0);
  return (
    <Scene4 {...sc('u25')} cam="in" amt={0.8}>
      <LivingRoom />
      <Rays color="rgba(255,240,150,0.3)" />
      <div style={{position: 'absolute', left: 330, top: 1240 - 420 * 2.2 + 40}}>
        <Atuk age={age} w={420} />
      </div>
      <Floaters kind="sparkle" x={380} y={1100} n={7} />
      <Pop3 at={88.5} x={170} y={200}>
        <Pill text="Kalau manusia pun boleh?" color="navy" size={44} />
      </Pop3>
    </Scene4>
  );
};

// "dah tak payah risau tengok uban dekat kepala" — mirror
const U26 = () => (
  <Scene4 {...sc('u26')} cam="in" amt={1.2} oy={0.35}>
    <Room kind="bath" />
    <Mirror>
      <div style={{position: 'absolute', left: 190, top: 60}}>
        <Atuk age={0.75} w={420} mirror />
      </div>
    </Mirror>
    <BathFront />
    <Pop3 at={91.36} x={600} y={300}>
      <Pill text="Uban?" color="red" size={56} />
    </Pop3>
    <Pop3 at={91.8} x={120} y={1140}>
      <Pill text="Tak payah risau!" size={54} />
    </Pop3>
  </Scene4>
);

// "kalau diberi peluang kembali muda setiap kali dah tua, korang nak ke?"
const U27 = () => {
  const t = useSec();
  const cyc = ((t - 92.42) / 1.2) % 1;
  const age = cyc < 0.5 ? cyc * 2 : 2 - cyc * 2;
  return (
    <Scene4 {...sc('u27')} cam="in" amt={0.7} punch={[96.12]}>
      <Grad a="#FFF3D6" b="#F2C978" />
      <Rays color="rgba(255,255,255,0.3)" />
      <div style={{position: 'absolute', left: 330, top: 1240 - 420 * 2.2 + 40}}>
        <Atuk age={age} w={420} />
      </div>
      <Pop3 at={93.84} x={220} y={200}>
        <Pill text="Tua ⟲ muda ⟲ tua..." color="navy" size={46} />
      </Pop3>
      <Pop3 at={95.84} x={0} y={1110}>
        <div style={{width: 1080, display: 'flex', justifyContent: 'center', gap: 40}}>
          <Pill text="Nak!" size={60} />
          <Pill text="Tak nak" color="red" size={60} />
        </div>
      </Pop3>
    </Scene4>
  );
};

// "atau korang rasa hidup macam tu lagi menakutkan?"
const U28 = () => (
  <Scene4 {...sc('u28')} cam="in" amt={1.3}>
    <Ocean depth={1} />
    <AbsoluteFill style={{background: 'rgba(0,0,10,0.35)'}} />
    <Bob x={290} y={460} drift={20}>
      <Jelly size={500} tint="#B8A0FF" speed={0.7} />
    </Bob>
    <Vignette k={0.8} />
    <Pop3 at={98.74} x={240} y={240}>
      <Pill text="Menakutkan?" color="red" size={64} />
    </Pop3>
  </Scene4>
);

const SFX: [string, number, number?][] = [
  ['magnesium4/thud', 0.0, 0.8],
  ['magnesium4/sparkle', 1.2, 0.5],
  ['magnesium4/pop', 3.9, 0.6],
  ['magnesium4/pop', 5.0, 0.6],
  ['ubur/magic', 6.0, 0.6],
  ['magnesium4/ding', 7.2, 0.5],
  ['magnesium4/thud', 8.4, 0.7],
  ['magnesium4/sparkle', 11.5, 0.5],
  ['magnesium4/sparkle', 18.08, 0.6],
  ['magnesium4/thud', 22.3, 0.8],
  ['magnesium4/thud', 28.24, 0.7],
  ['ubur/magic', 29.3, 0.4],
  ['magnesium4/pop', 34.54, 0.8],
  ['magnesium4/sparkle', 38.1, 0.5],
  ['magnesium4/scratch', 45.3, 0.8],
  ['magnesium4/ding', 51.2, 0.5],
  ['ubur/magic', 56.3, 0.4],
  ['magnesium4/ding', 65.0, 0.5],
  ['magnesium4/ding', 72.64, 0.4],
  ['magnesium4/ding', 73.98, 0.4],
  ['magnesium4/ding', 75.28, 0.4],
  ['magnesium4/scratch', 76.38, 0.9],
  ['magnesium4/thud', 80.72, 0.7],
  ['ubur/chomp', 83.3, 0.9],
  ['ubur/magic', 88.6, 0.5],
  ['magnesium4/pop', 95.84, 0.7],
  ['magnesium4/thud', 98.74, 0.6],
];

export const UburVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const whooshes = Object.values(SC)
    .filter((s) => s.from > 0 && s.enter && s.enter !== 'cut' && s.enter !== 'iris')
    .map((s) => s.from);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <U1 />
      <U2 />
      <U3 />
      <U4 />
      <U5 />
      <U6 />
      <U7 />
      <U8 />
      <U9 />
      <U10 />
      <U11 />
      <U12 />
      <U13 />
      <U14 />
      <U15 />
      <U16 />
      <U17 />
      <U18 />
      <U19 />
      <U20 />
      <U21 />
      <U22 />
      <U23 />
      <U24 />
      <U25 />
      <U26 />
      <U27 />
      <U28 />
      <Caption3 words={words} good={GOOD} bad={BAD} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('ubur/voice.mp3')} />
      {whooshes.map((s, i) => (
        <Sequence key={`w${i}`} from={Math.max(0, Math.round(s * 30) - 3)} durationInFrames={15}>
          <Audio src={staticFile('magnesium4/whoosh.mp3')} volume={0.35} />
        </Sequence>
      ))}
      {SFX.map(([f, s, v], i) => (
        <Sequence key={`s${i}`} from={Math.round(s * 30)} durationInFrames={60}>
          <Audio src={staticFile(`${f}.mp3`)} volume={v ?? 0.6} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
