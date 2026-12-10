// Style 3 video v2 (voice Ashraf): NHF Magnesium Bisglycinate. Times = seconds (captions-magnesium2.json).
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame} from 'remotion';
import captions from './captions-magnesium2.json';
import {AExpr, APose, Aiman, MannequinBack, SleepTop} from './s3/Cast';
import {Badge, Caption3, F_SANS, FLOOR_Y, GREEN, Handle3, INK, Pill, Pop3, Room, RoomKind, Scene3, W3, useSec} from './s3/ui3';
import {BeliBag, BigX, BodyScan, Calendar, Capsules, DownArrow, Food, Gauge, Gears, Icon, MgMeter, PromoSign, QMark, Seal} from './s3/art-mg';

export const MAGNESIUM2_S = 96.84;
const words = captions as W3[];

const GOOD = new Set(['magnesium', 'exercise', 'jaga', 'bisglycinate', 'nhf', 'segar', 'lelap', 'lena', 'clear', 'kkm', 'halal', '500mg', '60', 'top', 'up', 'diserap', 'lembut', 'berfungsi', 'efisien', 'brisk', 'walk', 'jogging', 'promo', 'kuning', 'amalkan', 'sebiji', 'cukup']);
const BAD = new Set(['stretch', 'mark', 'mengandung', 'londeh', 'perempuan', 'gemuk', 'kortisol', 'tinggi', 'stress', 'marah', 'habis', 'gelisah', 'baran', 'mamai', 'craving', 'mengarut', 'meragam', 'manis', 'melonjak', 'buntut', 'takkan', 'susah', 'naik']);

/** Aiman standing centre, feet just in front of the floor line */
const Man: React.FC<{expr?: AExpr; pose?: APose; shirt?: string | null; belly?: number; marks?: boolean; steam?: boolean; red?: boolean; x?: number; w?: number}> = ({x = 330, w = 420, ...p}) => {
  const t = useSec();
  const talking = false;
  void t;
  return (
    <div style={{position: 'absolute', left: x, top: FLOOR_Y + 40 - w * 2.25}}>
      <Aiman w={w} talk={talking} {...p} />
    </div>
  );
};

/** the user's Aiman drawing (hands on head, panicking) */
const AimanImg: React.FC<{x?: number; w?: number}> = ({x = 300, w = 470}) => {
  const frame = useCurrentFrame();
  const h = w * (1530 / 980);
  const shake = Math.sin(frame * 1.3) * 3;
  return (
    <div style={{position: 'absolute', left: x + shake, top: FLOOR_Y + 30 - h}}>
      <Img src={staticFile('magnesium/aiman.png')} style={{width: w, height: h}} />
    </div>
  );
};

/** the user's other Aiman drawings (dumbbells / salad) */
const Pose: React.FC<{file: string; aspect: number; x?: number; w?: number; bounce?: boolean}> = ({file, aspect, x = 290, w = 500, bounce}) => {
  const frame = useCurrentFrame();
  const h = w * aspect;
  const dy = bounce ? -Math.abs(Math.sin(frame * 0.25)) * 14 : 0;
  return (
    <div style={{position: 'absolute', left: x, top: FLOOR_Y + 30 - h + dy}}>
      <Img src={staticFile(file)} style={{width: w, height: h}} />
    </div>
  );
};
const Gym: React.FC<{x?: number}> = ({x = 280}) => <Pose file="magnesium2/gym.png" aspect={1526 / 1024} w={520} x={x} bounce />;
const Makan: React.FC<{x?: number}> = ({x = 330}) => <Pose file="magnesium2/makan.png" aspect={1526 / 831} w={420} x={x} />;

/** real product photo (cutout) */
export const Produk: React.FC<{w?: number}> = ({w = 300}) => {
  const frame = useCurrentFrame();
  return <Img src={staticFile('magnesium/produk.png')} style={{width: w, height: w * (1592 / 806), transform: `translateY(${Math.sin(frame * 0.08) * 6}px)`, filter: 'drop-shadow(8px 12px 0 rgba(0,0,0,0.15))'}} />;
};

/** presenter: the user's frog, bottom-right, bobbing while the voice speaks */
export const Katak: React.FC<{talk: boolean}> = ({talk}) => {
  const frame = useCurrentFrame();
  const w = 400;
  const h = w * (1304 / 937);
  const bob = talk ? Math.abs(Math.sin(frame * 0.45)) * -10 : Math.sin(frame * 0.06) * 3;
  const tilt = talk ? Math.sin(frame * 0.2) * 2 : 0;
  return (
    <div style={{position: 'absolute', left: 1080 - w + 20, top: 1480 + bob, transform: `rotate(${tilt}deg)`, transformOrigin: '50% 100%'}}>
      <Img src={staticFile('magnesium/katak.png')} style={{width: w, height: h, filter: 'drop-shadow(-6px 0 14px rgba(0,0,0,0.25))'}} />
    </div>
  );
};

export const BathFront: React.FC = () => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
    <rect x="0" y="1060" width="1080" height="70" fill="#F4F4F4" stroke={INK} strokeWidth={5} />
    <ellipse cx="540" cy="1070" rx="200" ry="22" fill="#fff" stroke={INK} strokeWidth={5} />
    <path d="M540 1000 L540 1050 L600 1050" fill="none" stroke="#9AA0AA" strokeWidth={14} strokeLinecap="round" />
    <rect x="0" y="1130" width="1080" height="790" fill="#B9845A" stroke={INK} strokeWidth={5} />
    <line x1="540" y1="1160" x2="540" y2="1920" stroke={INK} strokeWidth={5} />
    <rect x="860" y="960" width="50" height="100" rx="8" fill="#4E9AD8" stroke={INK} strokeWidth={5} />
  </svg>
);

const BG: React.FC<{k: RoomKind}> = ({k}) => <Room kind={k} />;
const BLUE = '#FDAFC9'; // Aiman's own pink shirt (before)
const GRN = '#4CB86A';

/* ---------- full gym & office sets (more detail than ui3 Room) ---------- */
const LN = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const};

export const GymFull: React.FC = () => (
  <AbsoluteFill style={{background: '#3B4456'}}>
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
      {/* brick wall */}
      {Array.from({length: 22}, (_, r) =>
        Array.from({length: 8}, (_, c) => <rect key={`${r}-${c}`} x={c * 150 - (r % 2) * 75} y={r * 50} width={146} height={46} fill="#465068" />),
      )}
      {/* orange accent stripe */}
      <rect x="0" y="880" width="1080" height="40" fill="#FF8A3D" />
      {/* wall mirror */}
      <rect x="250" y="420" width="580" height="440" rx="8" fill="#9FC3D8" {...LN} />
      <path d="M300 840 L480 440 M420 840 L600 440" stroke="#C7E0EE" strokeWidth={22} opacity={0.7} />
      {/* wall rack with plates */}
      <rect x="880" y="430" width="16" height="420" fill="#2A2D38" {...LN} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <line x1="896" y1={500 + i * 130} x2="960" y2={500 + i * 130} stroke={INK} strokeWidth={10} />
          <circle cx="980" cy={500 + i * 130} r={56 - i * 8} fill="#22252E" {...LN} />
          <circle cx="980" cy={500 + i * 130} r={14} fill="#FF8A3D" {...LN} strokeWidth={3} />
        </g>
      ))}
      {/* treadmill (left) */}
      <path d="M30 1010 L120 820" stroke={INK} strokeWidth={18} strokeLinecap="round" />
      <path d="M30 1010 L120 820" stroke="#C9CED8" strokeWidth={10} strokeLinecap="round" />
      <rect x="90" y="790" width="110" height="60" rx="10" fill="#2A2D38" {...LN} />
      <rect x="104" y="802" width="60" height="26" rx="4" fill="#5BE08A" />
      <rect x="-20" y="1150" width="300" height="70" rx="20" fill="#2A2D38" {...LN} />
      <rect x="0" y="1150" width="270" height="22" rx="8" fill="#4E5566" />
      <circle cx="20" cy="1220" r="14" fill="#888" {...LN} strokeWidth={3} />
      <circle cx="240" cy="1220" r="14" fill="#888" {...LN} strokeWidth={3} />
      {/* dumbbell rack (right) */}
      <rect x="790" y="1050" width="290" height="24" fill="#2A2D38" {...LN} />
      <rect x="790" y="1150" width="290" height="24" fill="#2A2D38" {...LN} />
      <rect x="810" y="1074" width="20" height="166" fill="#2A2D38" {...LN} />
      <rect x="1040" y="1074" width="20" height="166" fill="#2A2D38" {...LN} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={830 + i * 62} y="1020" width="16" height="36" rx="4" fill="#E8463A" {...LN} strokeWidth={3} />
          <rect x={846 + i * 62} y="1032" width="22" height="12" fill="#999" />
          <rect x={866 + i * 62} y="1020" width="16" height="36" rx="4" fill="#E8463A" {...LN} strokeWidth={3} />
          <rect x={830 + i * 62} y="1116" width="18" height="40" rx="4" fill="#2E6FD8" {...LN} strokeWidth={3} />
          <rect x={848 + i * 62} y="1130" width="18" height="12" fill="#999" />
          <rect x={864 + i * 62} y="1116" width="18" height="40" rx="4" fill="#2E6FD8" {...LN} strokeWidth={3} />
        </g>
      ))}
      {/* kettlebell + gym ball on floor */}
      <circle cx="760" cy="1220" r="34" fill="#FFB020" {...LN} />
      <path d="M738 1192 Q760 1150 782 1192" fill="none" stroke={INK} strokeWidth={10} />
      {/* rubber floor */}
      <rect x="0" y={FLOOR_Y} width="1080" height={1920 - FLOOR_Y} fill="#2A2D36" />
      <line x1="0" y1={FLOOR_Y} x2="1080" y2={FLOOR_Y} stroke={INK} strokeWidth={5} />
      {Array.from({length: 6}, (_, i) => <line key={i} x1={i * 200 + 80} y1={FLOOR_Y} x2={i * 200 + 80} y2={1920} stroke="rgba(255,255,255,0.06)" strokeWidth={4} />)}
    </svg>
    {/* neon sign */}
    <div style={{position: 'absolute', left: 60, top: 250, padding: '10px 26px', border: '6px solid #FF8A3D', borderRadius: 16, fontFamily: F_SANS, fontWeight: 900, fontSize: 64, color: '#FFE2C8', letterSpacing: 6, textShadow: '0 0 18px #FF8A3D, 0 0 36px #FF8A3D', boxShadow: '0 0 24px #FF8A3D, inset 0 0 14px #FF8A3D'}}>GYM</div>
  </AbsoluteFill>
);

export const OfficeFull: React.FC = () => (
  <AbsoluteFill style={{background: '#E9EEF4'}}>
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
      {/* ceiling lights */}
      {[140, 540, 940].map((x) => (
        <rect key={x} x={x - 110} y="150" width="220" height="24" rx="8" fill="#FFF8D8" {...LN} strokeWidth={4} />
      ))}
      {/* glass wall with city */}
      <rect x="40" y="240" width="1000" height="420" fill="#CFE6F2" {...LN} />
      {[[80, 430, 90], [190, 360, 110], [320, 460, 80], [420, 390, 120], [560, 440, 90], [670, 340, 110], [800, 420, 100], [920, 380, 100]].map(([bx, by, bw], i) => (
        <rect key={i} x={bx} y={by} width={bw} height={660 - by} fill="#A7BED2" stroke="#8AA2B8" strokeWidth={3} />
      ))}
      {[290, 540, 790].map((x) => <line key={x} x1={x} y1="240" x2={x} y2="660" {...LN} />)}
      {/* wall clock */}
      <circle cx="540" cy="200" r="0" />
      {/* back cubicles with coworkers' monitors */}
      <rect x="0" y="760" width="1080" height="180" fill="#7F93B0" {...LN} />
      <line x1="360" y1="760" x2="360" y2="940" stroke={INK} strokeWidth={4} />
      <line x1="720" y1="760" x2="720" y2="940" stroke={INK} strokeWidth={4} />
      {[120, 480, 840].map((x) => (
        <g key={x}>
          <rect x={x} y="690" width="130" height="80" rx="6" fill="#2E3A52" {...LN} strokeWidth={4} />
          <rect x={x + 10} y="700" width="110" height="58" rx="3" fill="#7FB0E8" />
        </g>
      ))}
      {/* sticky notes + file shelf */}
      <rect x="60" y="800" width="44" height="44" fill="#FFE066" stroke={INK} strokeWidth={3} />
      <rect x="114" y="810" width="44" height="44" fill="#FF9EBB" stroke={INK} strokeWidth={3} />
      {/* plant (left) */}
      <path d="M90 1100 Q40 980 70 900 M110 1100 Q120 960 170 900 M100 1100 Q70 990 20 980" fill="none" stroke="#2F8F4E" strokeWidth={16} strokeLinecap="round" />
      <ellipse cx="70" cy="905" rx="34" ry="20" fill="#3FB060" {...LN} strokeWidth={3} />
      <ellipse cx="170" cy="905" rx="34" ry="20" fill="#3FB060" {...LN} strokeWidth={3} />
      <ellipse cx="25" cy="980" rx="30" ry="18" fill="#3FB060" {...LN} strokeWidth={3} />
      <path d="M50 1100 L170 1100 L155 1240 L65 1240 Z" fill="#D9774A" {...LN} />
      {/* his desk (right) with monitor, keyboard, mug, papers */}
      <rect x="740" y="900" width="260" height="170" rx="10" fill="#2E3A52" {...LN} />
      <rect x="756" y="916" width="228" height="138" rx="4" fill="#5B8FD8" />
      <path d="M780 1020 L830 980 L870 1000 L940 950" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      <rect x="855" y="1070" width="30" height="34" fill="#2E3A52" {...LN} />
      <rect x="660" y="1100" width="420" height="30" rx="4" fill="#C8955F" {...LN} />
      <rect x="780" y="1084" width="160" height="18" rx="4" fill="#DDE2EA" {...LN} strokeWidth={3} />
      <rect x="690" y="1046" width="44" height="54" rx="6" fill="#fff" {...LN} strokeWidth={4} />
      <path d="M734 1060 Q756 1070 734 1086" fill="none" stroke={INK} strokeWidth={4} />
      <rect x="960" y="1070" width="90" height="30" fill="#fff" {...LN} strokeWidth={3} />
      <rect x="680" y="1130" width="22" height="110" fill="#8A5A36" {...LN} />
      <rect x="1040" y="1130" width="22" height="110" fill="#8A5A36" {...LN} />
      {/* office chair */}
      <rect x="620" y="980" width="120" height="150" rx="24" fill="#E8463A" {...LN} />
      <rect x="600" y="1120" width="160" height="30" rx="12" fill="#C33A30" {...LN} />
      <rect x="670" y="1150" width="20" height="60" fill="#444" {...LN} strokeWidth={3} />
      <path d="M610 1230 L680 1206 L750 1230" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      {/* carpet floor */}
      <rect x="0" y={FLOOR_Y} width="1080" height={1920 - FLOOR_Y} fill="#7A8699" />
      <line x1="0" y1={FLOOR_Y} x2="1080" y2={FLOOR_Y} stroke={INK} strokeWidth={5} />
      {Array.from({length: 40}, (_, i) => <circle key={i} cx={(i * 137) % 1080} cy={FLOOR_Y + 40 + ((i * 89) % 600)} r="4" fill="rgba(255,255,255,0.12)" />)}
    </svg>
    {/* wall clock */}
    <div style={{position: 'absolute', left: 900, top: 270, width: 100, height: 100, borderRadius: '50%', background: '#fff', border: `5px solid ${INK}`}}>
      <div style={{position: 'absolute', left: 46, top: 18, width: 6, height: 34, background: INK, borderRadius: 3}} />
      <div style={{position: 'absolute', left: 48, top: 46, width: 28, height: 6, background: INK, borderRadius: 3}} />
    </div>
    <div style={{position: 'absolute', left: 60, top: 270, background: GREEN, color: '#fff', fontFamily: F_SANS, fontWeight: 900, fontSize: 30, padding: '6px 16px', borderRadius: 8, border: `4px solid ${INK}`}}>OFFICE</div>
  </AbsoluteFill>
);

/* ---------- scenes ---------- */

export const Mirror: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', left: 142, top: 242, width: 796, height: 816, overflow: 'hidden', borderRadius: 4}}>{children}</div>
);

// intro — back view in front of the mirror
const C1 = () => (
  <Scene3 from={0} to={0.64}>
    <BG k="bath" />
    <Mirror>
      <div style={{position: 'absolute', left: 250, top: 120, opacity: 0.9}}>
        <Aiman look="mannequin" shirt={null} expr="worried" pose="down" belly={2.3} w={300} />
      </div>
    </Mirror>
    <BathFront />
    <div style={{position: 'absolute', left: 280, top: 560, transform: 'scaleX(1.35)'}}>
      <MannequinBack w={520} />
    </div>
    <Pop3 at={0.15} x={110} y={880}>
      <QMark />
    </Pop3>
    <Pop3 at={0.35} x={860} y={820}>
      <QMark size={100} />
    </Pop3>
  </Scene3>
);

const C1b = () => {
  const t = useSec();
  const z = 1 + (t - 0.64) * 0.04;
  return (
    <Scene3 from={0.64} to={2.64}>
      <BG k="bath" />
      <BathFront />
      <div style={{position: 'absolute', left: -60, top: -760, transform: `scale(${z * 1.35}, ${z})`, transformOrigin: '50% 70%'}}>
        <MannequinBack w={1200} />
      </div>
      <Pop3 at={0.7} x={300} y={600}>
        <Pill text="Stretch mark" color="red" size={48} />
      </Pop3>
    </Scene3>
  );
};

const C2 = () => {
  const t = useSec();
  const shock = t >= 4.7;
  return (
    <Scene3 from={2.64} to={6.88}>
      <BG k="bath" />
      <Mirror>
        <div style={{position: 'absolute', left: 190, top: 120}}>
          <Aiman look="mannequin" shirt={null} expr={shock ? 'shock' : 'normal'} pose="down" belly={2.3} w={420} />
        </div>
      </Mirror>
      <BathFront />
      <Pop3 at={2.8} x={60} y={860}>
        <Badge label="MACAM BELON">
          <svg width="96" height="96" viewBox="0 0 96 96">
            <ellipse cx="48" cy="40" rx="26" ry="30" fill="#E8463A" stroke="#1F2033" strokeWidth={5} />
            <path d="M48 70 Q40 82 50 92" fill="none" stroke="#1F2033" strokeWidth={3} />
          </svg>
        </Badge>
      </Pop3>
      <Pop3 at={3.84} x={640} y={720}>
        <Pill text="Perut buncit" color="red" />
      </Pop3>
      <Pop3 at={5.28} x={60} y={420}>
        <Pill text="Dada londeh" color="red" />
      </Pop3>
    </Scene3>
  );
};

// user's dumbbell pose
const C3 = () => (
  <Scene3 from={6.88} to={9.1}>
    <GymFull />
    <Gym />
    <Pop3 at={7.68} x={620} y={200}>
      <Pill text="Exercise ✓" />
    </Pop3>
    <Pop3 at={8.1} x={620} y={290}>
      <Pill text="Setiap hari" color="navy" />
    </Pop3>
  </Scene3>
);

// user's salad pose
const C4 = () => (
  <Scene3 from={9.1} to={12.42}>
    <BG k="kitchen" />
    <Makan x={300} />
    <Pop3 at={9.1} x={60} y={200}>
      <Pill text="Brisk walk ✓" />
    </Pop3>
    <Pop3 at={10.08} x={60} y={290}>
      <Pill text="Jogging ✓" />
    </Pop3>
    <Pop3 at={10.82} x={560} y={380}>
      <Pill text="Makan 1x sehari" color="navy" />
    </Pop3>
    <Pop3 at={11.36} x={60} y={1040}>
      <Badge label="SEHARI SEKALI">
        <Icon kind="plate" />
      </Badge>
    </Pop3>
  </Scene3>
);

const C5 = () => (
  <Scene3 from={12.42} to={17.0}>
    <BG k="gym" />
    <Man shirt={BLUE} expr="worried" pose="down" belly={1.2} />
    <Pop3 at={13.38} x={410} y={620}>
      <BigX size={260} />
    </Pop3>
    <Pop3 at={14.12} x={640} y={500}>
      <Pill text="Bukan gemuk" color="white" />
    </Pop3>
    <Pop3 at={15.04} x={560} y={200}>
      <Pill text="Kortisol tinggi" color="red" />
    </Pop3>
  </Scene3>
);

const C6 = () => (
  <Scene3 from={17.0} to={19.08}>
    <BG k="kitchen" />
    <Man expr="happy" pose="eat" shirt={BLUE} belly={1.15} />
    <Pop3 at={17.3} x={60} y={900}>
      <Food kind="snack" size={240} />
    </Pop3>
    <Pop3 at={17.74} x={560} y={220}>
      <Pill text="Craving manis" color="red" />
    </Pop3>
  </Scene3>
);

const C7 = () => (
  <Scene3 from={19.08} to={20.92}>
    <BG k="bedroom" />
    <AimanImg x={300} />
    <Pop3 at={19.84} x={560} y={220}>
      <Pill text="Susah tidur" color="red" />
    </Pop3>
    <Pop3 at={19.3} x={60} y={1040}>
      <Badge label="MALAM">
        <Icon kind="moon" />
      </Badge>
    </Pop3>
  </Scene3>
);

const C8 = () => (
  <Scene3 from={20.92} to={23.28}>
    <BG k="office" />
    <Man expr="angry" pose="cross" shirt={BLUE} belly={1.2} red />
    <Pop3 at={21.48} x={60} y={1040}>
      <Badge label="MELETUP">
        <Icon kind="volcano" />
      </Badge>
    </Pop3>
    <Pop3 at={22.06} x={640} y={220}>
      <Pill text="Kortisol ↑" color="red" />
    </Pop3>
  </Scene3>
);

const C9 = () => (
  <Scene3 from={23.28} to={25.86}>
    <BG k="clinic" />
    <Man expr="normal" pose="hold" shirt={BLUE} belly={1.1} />
    <Pop3 at={23.4} x={170} y={200}>
      <Pill text="Kortisol = hormon stres" color="red" />
    </Pop3>
    <Pop3 at={24.44} x={60} y={1040}>
      <Badge label="ALARM BADAN">
        <Icon kind="alarm" />
      </Badge>
    </Pop3>
  </Scene3>
);

/** hospital x-ray room: ceiling rail, x-ray tube, radiation sign, control window */
export const XRayRoom: React.FC = () => (
  <AbsoluteFill style={{background: '#CFDDE0'}}>
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
      <rect x="0" y="1000" width="1080" height="240" fill="#B7CBCF" />
      <line x1="0" y1="1000" x2="1080" y2="1000" stroke={INK} strokeWidth={4} />
      {/* control booth window (right) */}
      <rect x="830" y="300" width="230" height="300" rx="6" fill="#9FC3D8" {...LN} />
      <path d="M860 580 L960 320 M920 580 L1020 320" stroke="#C7E0EE" strokeWidth={16} opacity={0.7} />
      <rect x="830" y="600" width="230" height="30" fill="#E9EEF2" {...LN} strokeWidth={4} />
      {/* radiation warning sign */}
      <g transform="translate(870 680)">
        <path d="M0 140 L80 0 L160 140 Z" fill="#FFD23A" {...LN} />
        <circle cx="80" cy="96" r="10" fill={INK} />
        {[0, 120, 240].map((a) => (
          <path key={a} d="M80 96 m0 -16 a16 16 0 0 1 0 0 M80 96 L80 52 A44 44 0 0 1 118 74 Z" fill={INK} transform={`rotate(${a} 80 96)`} />
        ))}
      </g>
      {/* ceiling rail + x-ray tube on an arm */}
      <rect x="0" y="150" width="1080" height="26" fill="#9AA6B2" {...LN} />
      <rect x="120" y="176" width="40" height="250" fill="#C9D1DA" {...LN} />
      <rect x="70" y="420" width="150" height="120" rx="16" fill="#EEF2F6" {...LN} />
      <rect x="220" y="440" width="50" height="80" fill="#C9D1DA" {...LN} />
      <circle cx="120" cy="480" r="22" fill="#FFD23A" {...LN} strokeWidth={4} />
      {/* lead apron on a hook */}
      <path d="M40 640 L110 640 L130 900 L20 900 Z" fill="#3E6FB8" {...LN} />
      <circle cx="75" cy="620" r="10" fill="#666" {...LN} strokeWidth={3} />
      {/* floor */}
      <rect x="0" y={FLOOR_Y} width="1080" height={1920 - FLOOR_Y} fill="#E8EEF0" />
      <line x1="0" y1={FLOOR_Y} x2="1080" y2={FLOOR_Y} stroke={INK} strokeWidth={5} />
      {Array.from({length: 10}, (_, i) => <line key={i} x1={i * 120} y1={FLOOR_Y} x2={i * 120} y2={1920} stroke="rgba(0,0,0,0.07)" strokeWidth={3} />)}
    </svg>
  </AbsoluteFill>
);

/** x-ray panel in front of Aiman: shows his skeleton + glowing HPA axis glands */
export const XRayPanel: React.FC<{t0?: number; on?: [number, number, number, number]}> = ({t0 = 25.86, on = [26.28, 26.9, 27.46, 28.18]}) => {
  const t = useSec();
  const frame = useCurrentFrame();
  const scan = 360 + ((t - t0) * 260) % 640;
  const glow = (on: number) => (t >= on ? 0.6 + Math.abs(Math.sin(frame * 0.15)) * 0.4 : 0);
  const B = {stroke: '#E8F6FF', strokeWidth: 9, strokeLinecap: 'round' as const, fill: 'none'};
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <clipPath id="xr">
          <rect x="290" y="340" width="500" height="680" rx="14" />
        </clipPath>
        <radialGradient id="gl">
          <stop offset="0" stopColor="#FFF27A" />
          <stop offset="0.5" stopColor="#FFB020" stopOpacity="0.8" />
          <stop offset="1" stopColor="#FF7A00" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* beam from the tube */}
      <path d="M270 450 L300 360 L300 1010 L270 510 Z" fill="#FFE96A" opacity={0.25} />
      <rect x="290" y="340" width="500" height="680" rx="14" fill="#0C2340" />
      <g clipPath="url(#xr)">
        {/* soft-tissue silhouette: curly hair, head, fat body, arms */}
        <g fill="#3D6E9E" opacity={0.55}>
          {Array.from({length: 12}, (_, i) => {
            const a = (Math.PI * (i + 0.5)) / 11 + Math.PI;
            return <circle key={i} cx={540 + Math.cos(a) * 112} cy={470 + Math.sin(a) * 100} r="46" />;
          })}
          <ellipse cx="540" cy="505" rx="108" ry="114" />
          <rect x="505" y="600" width="70" height="60" />
          <ellipse cx="540" cy="830" rx="235" ry="215" />
        </g>
        {/* skeleton */}
        <ellipse cx="540" cy="490" rx="78" ry="90" {...B} />
        <circle cx="512" cy="490" r="16" fill="#0C2340" stroke="#E8F6FF" strokeWidth={6} />
        <circle cx="568" cy="490" r="16" fill="#0C2340" stroke="#E8F6FF" strokeWidth={6} />
        <path d="M490 560 Q540 600 590 560" {...B} />
        {Array.from({length: 14}, (_, i) => (
          <rect key={i} x="528" y={600 + i * 28} width="24" height="20" rx="5" fill="#E8F6FF" />
        ))}
        <path d="M400 650 Q470 630 532 645 M680 650 Q610 630 548 645" {...B} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M532 ${690 + i * 30} Q${450 - i * 6} ${680 + i * 30} ${430 + i * 4} ${730 + i * 32} M548 ${690 + i * 30} Q${630 + i * 6} ${680 + i * 30} ${650 - i * 4} ${730 + i * 32}`} {...B} strokeWidth={7} />
        ))}
        <path d="M450 960 Q480 900 540 990 Q600 900 630 960 Q620 1010 540 1010 Q460 1010 450 960 Z" {...B} />
        <path d="M398 655 L370 850 L385 1000 M682 655 L710 850 L695 1000" {...B} />
        {/* HPA axis: hypothalamus, pituitary, adrenals */}
        <circle cx="540" cy="465" r="34" fill="url(#gl)" opacity={glow(on[0])} />
        <circle cx="540" cy="520" r="26" fill="url(#gl)" opacity={glow(on[1])} />
        <circle cx="478" cy="860" r="30" fill="url(#gl)" opacity={glow(on[2])} />
        <circle cx="602" cy="860" r="30" fill="url(#gl)" opacity={glow(on[2])} />
        {t >= on[3] && <path d="M540 470 L540 520 L540 600 L540 830 M540 830 L478 860 M540 830 L602 860" fill="none" stroke="#FFB020" strokeWidth={5} strokeDasharray="14 10" strokeDashoffset={-frame * 2} />}
        {/* scan line */}
        <rect x="290" y={scan} width="500" height="8" fill="#5BFF9A" opacity={0.8} />
        <rect x="290" y={scan - 40} width="500" height="40" fill="#5BFF9A" opacity={0.12} />
      </g>
      <rect x="290" y="340" width="500" height="680" rx="14" fill="none" stroke="#9AA6B2" strokeWidth={18} />
      <rect x="290" y="340" width="500" height="680" rx="14" fill="none" stroke={INK} strokeWidth={5} />
      <rect x="470" y="1018" width="140" height="34" rx="6" fill="#9AA6B2" {...LN} strokeWidth={4} />
      <text x="540" y="1044" textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize="24" fill={INK}>X-RAY</text>
    </svg>
  );
};

const C10 = () => (
  <Scene3 from={25.86} to={32.74}>
    <XRayRoom />
    <Man expr="worried" pose="down" shirt={BLUE} belly={1.15} />
    <XRayPanel />
    <Pop3 at={26.28} x={600} y={410}>
      <Pill text="Hipotalamus" color="navy" size={32} />
    </Pop3>
    <Pop3 at={26.9} x={160} y={590}>
      <Pill text="Pituitari" color="navy" size={32} />
    </Pop3>
    <Pop3 at={27.46} x={630} y={900}>
      <Pill text="Adrenal" color="navy" size={32} />
    </Pop3>
    <Pop3 at={28.18} x={360} y={220}>
      <Pill text="HPA axis" color="red" />
    </Pop3>
    <Pop3 at={31.44} x={40} y={1080}>
      <Pill text="Kawal hormon" />
    </Pop3>
  </Scene3>
);

const C11 = () => (
  <Scene3 from={32.74} to={37.42}>
    <BG k="clinic" />
    <Man expr="happy" pose="point" shirt={BLUE} belly={1.1} x={280} />
    <Pop3 at={33.06} x={620} y={240}>
      <Gears w={360} />
    </Pop3>
    <Pop3 at={34.72} x={600} y={500}>
      <Pill text="Efisien" color="navy" />
    </Pop3>
    <Pop3 at={36.0} x={560} y={600}>
      <Pill text="Cukup magnesium" />
    </Pop3>
    <Pop3 at={36.52} x={60} y={1040}>
      <Badge label="CAS PENUH">
        <Icon kind="battery" />
      </Badge>
    </Pop3>
  </Scene3>
);

const C12 = () => {
  const t = useSec();
  return (
    <Scene3 from={37.42} to={41.6}>
      <BG k="clinic" />
      <AimanImg x={150} />
      <Pop3 at={37.5} x={620} y={240}>
        <Gears w={360} broken />
      </Pop3>
      <Pop3 at={37.82} x={540} y={600}>
        <Pill text="Tak cukup Mg" color="red" />
      </Pop3>
      <Pop3 at={39.74} x={720} y={760}>
        <Gauge p={Math.min(1, 0.3 + (t - 39.74) * 0.6)} size={240} />
      </Pop3>
      <Pop3 at={38.1} x={60} y={1040}>
        <Badge label="BATERI LOW">
          <Icon kind="batteryLow" />
        </Badge>
      </Pop3>
    </Scene3>
  );
};

const C13 = () => {
  const t = useSec();
  const angry = t >= 43.84;
  return (
    <Scene3 from={41.6} to={46.38}>
      <BG k="office" />
      {angry ? <Man expr="angry" pose="cross" shirt={BLUE} belly={1.2} steam red x={250} /> : <AimanImg x={200} />}
      <div style={{position: 'absolute', left: 760, top: 420}}>
        <MgMeter level={Math.max(0.15, 0.85 - Math.max(0, t - 42.0) * 0.18)} />
      </div>
      <Pop3 at={42.36} x={80} y={500}>
        <Pill text="Stres" color="red" />
      </Pop3>
      <Pop3 at={43.84} x={80} y={600}>
        <Pill text="Marah!" color="red" />
      </Pop3>
      <Pop3 at={44.6} x={60} y={1040}>
        <Badge label="BOCOR">
          <Icon kind="cup" />
        </Badge>
      </Pop3>
    </Scene3>
  );
};

const C14 = () => {
  const t = useSec();
  return (
    <Scene3 from={46.38} to={54.52}>
      <BG k="kitchen" />
      {t < 53.76 ? <Man expr="normal" pose="hold" shirt={BLUE} belly={1.15} /> : <AimanImg x={290} />}
      <div style={{position: 'absolute', left: 60, top: 420}}>
        <MgMeter level={0.25} />
      </div>
      <Pop3 at={50.6} x={760} y={640}>
        <Food kind="sayur" size={240} />
      </Pop3>
      <Pop3 at={51.78} x={760} y={800}>
        <Food kind="kacang" size={240} />
      </Pop3>
      <Pop3 at={48.0} x={560} y={200}>
        <Pill text="Makanan je?" color="white" />
      </Pop3>
      <Pop3 at={53.76} x={520} y={300}>
        <Pill text="Tak cukup!" color="red" />
      </Pop3>
    </Scene3>
  );
};

const C15 = () => (
  <Scene3 from={54.52} to={57.22}>
    <BG k="kitchen" />
    <Man expr="grin" pose="wave" shirt={BLUE} belly={1.1} />
    <div style={{position: 'absolute', left: 60, top: 420}}>
      <MgMeter level={0.9} />
    </div>
    <Pop3 at={54.82} x={560} y={200}>
      <Pill text="Ikhtiar" color="navy" />
    </Pop3>
    <Pop3 at={55.94} x={600} y={300}>
      <Pill text="Top up!" size={52} />
    </Pop3>
    <Pop3 at={55.94} x={760} y={1040}>
      <Badge label="ISI SEMULA">
        <Icon kind="fuel" />
      </Badge>
    </Pop3>
  </Scene3>
);

const C16 = () => {
  const t = useSec();
  const prod = t < 60.74;
  return (
    <Scene3 from={57.22} to={66.12}>
      <BG k="clinic" />
      {prod ? (
        <>
          <div style={{position: 'absolute', left: 380, top: 430}}>
            <Produk w={340} />
          </div>
          <Pop3 at={58.4} x={300} y={260}>
            <Pill text="Magnesium bisglycinate" color="navy" size={34} />
          </Pop3>
          <Pop3 at={59.66} x={720} y={420}>
            <Pill text="NHF" />
          </Pop3>
        </>
      ) : (
        <>
          <Man expr="happy" pose="hold" shirt={GRN} belly={1.05} />
          <Pop3 at={62.56} x={560} y={220}>
            <Pill text="Senang diserap" />
          </Pop3>
          <Pop3 at={63.54} x={560} y={320}>
            <Pill text="Lembut pada perut" />
          </Pop3>
          <Pop3 at={64.68} x={60} y={1040}>
            <Badge label="TAK MERAGAM">
              <Icon kind="leaf" />
            </Badge>
          </Pop3>
        </>
      )}
    </Scene3>
  );
};

const C17 = () => (
  <Scene3 from={66.12} to={72.2}>
    <BG k="bedroom" />
    <Man expr="happy" pose="point" shirt={GRN} belly={1.05} x={260} />
    <div style={{position: 'absolute', left: 790, top: 760}}>
      <Produk w={200} />
    </div>
    <Pop3 at={66.86} x={560} y={240}>
      <div style={{background: '#fff', border: `6px solid #E8463A`, color: '#E8463A', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 96, padding: '0 26px', borderRadius: 18, transform: 'rotate(-6deg)'}}>500mg</div>
    </Pop3>
    <Pop3 at={70.4} x={600} y={560}>
      <Pill text="1 biji sehari" />
    </Pop3>
    <Pop3 at={71.26} x={60} y={1040}>
      <Badge label="SEBELUM TIDUR">
        <Icon kind="moon" />
      </Badge>
    </Pop3>
  </Scene3>
);

/** camera from above: wooden floor, rug, bed with Aiman asleep, bedside table */
export const TopDownBedroom: React.FC = () => (
  <AbsoluteFill style={{background: 'repeating-linear-gradient(90deg, #A8744A 0 150px, #9A6A42 150px 300px)'}}>
    {Array.from({length: 8}, (_, i) => (
      <div key={i} style={{position: 'absolute', left: 0, right: 0, top: i * 260 + (i % 2) * 60, height: 3, background: 'rgba(0,0,0,0.12)'}} />
    ))}
    <div style={{position: 'absolute', left: 140, top: 760, width: 800, height: 600, borderRadius: '50%', background: '#2E3A6E', opacity: 0.85}} />
    <div style={{position: 'absolute', left: 240, top: 250}}>
      <SleepTop w={600} />
    </div>
    <div style={{position: 'absolute', left: 60, top: 260, width: 160, height: 160, background: '#C8956A', border: `5px solid ${INK}`, borderRadius: 12}}>
      <div style={{position: 'absolute', left: 36, top: 36, width: 80, height: 80, borderRadius: '50%', background: '#FFE7A0', border: `5px solid ${INK}`, boxShadow: '0 0 40px #FFE7A0'}} />
    </div>
    <AbsoluteFill style={{background: 'rgba(20,20,70,0.14)'}} />
  </AbsoluteFill>
);

const C18 = () => (
  <Scene3 from={72.2} to={76.34}>
    <TopDownBedroom />
    <Pop3 at={72.52} x={870} y={260}>
      <Calendar n="7" size={150} />
    </Pop3>
    <Pop3 at={74.68} x={300} y={150}>
      <Pill text="Tak gelisah" color="navy" />
    </Pop3>
    <Pop3 at={75.72} x={60} y={1040}>
      <Badge label="LENA">
        <Icon kind="moon" />
      </Badge>
    </Pop3>
  </Scene3>
);

const C19 = () => (
  <Scene3 from={76.34} to={78.68}>
    <BG k="bedroomDay" />
    <Man expr="grin" pose="up" shirt={GRN} belly={1} />
    <Pop3 at={76.4} x={560} y={200}>
      <Pill text="Bangun segar" />
    </Pop3>
    <Pop3 at={77.82} x={560} y={290}>
      <Pill text="Tak mamai" color="navy" />
    </Pop3>
    <Pop3 at={77.1} x={60} y={1040}>
      <Badge label="SEGAR">
        <Icon kind="sun" />
      </Badge>
    </Pop3>
  </Scene3>
);

const C20 = () => (
  <Scene3 from={78.68} to={80.84}>
    <OfficeFull />
    <Man expr="happy" pose="down" shirt={GRN} belly={1} x={230} />
    <Pop3 at={79.8} x={540} y={200}>
      <Pill text="Tak cepat baran" />
    </Pop3>
    <Pop3 at={79.26} x={60} y={1040}>
      <Badge label="COOL">
        <Icon kind="cool" />
      </Badge>
    </Pop3>
  </Scene3>
);

const C21 = () => (
  <Scene3 from={80.84} to={86.64}>
    <BG k="clinic" />
    <div style={{position: 'absolute', left: 110, top: 420}}>
      <Produk w={320} />
    </div>
    <div style={{position: 'absolute', left: 120, top: 1100}}>
      <Capsules rows={2} cols={10} />
    </div>
    <Pop3 at={81.96} x={560} y={420}>
      <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 150, color: '#33B25B', WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke fill'}}>60</div>
    </Pop3>
    <Pop3 at={82.39} x={790} y={470}>
      <Pill text="Biji" color="navy" />
    </Pop3>
    <Pop3 at={83.72} x={560} y={640}>
      <Pill text="2 bulan" />
    </Pop3>
    <Pop3 at={84.96} x={720} y={760}>
      <Seal text="LULUS" sub="KKM" />
    </Pop3>
    <Pop3 at={85.8} x={520} y={880}>
      <Pill text="Halal ✓" />
    </Pop3>
  </Scene3>
);

const C22 = () => (
  <Scene3 from={86.64} to={92.4}>
    <BG k="bedroomDay" />
    <Man expr="grin" pose="up" shirt={GRN} belly={0.95} x={300} />
    <Pop3 at={88.44} x={620} y={460}>
      <Pill text="Tidur lena" />
    </Pop3>
    <Pop3 at={89.7} x={620} y={560}>
      <Pill text="Otak clear" />
    </Pop3>
    <Pop3 at={90.94} x={620} y={660}>
      <Pill text="Craving ✕" color="red" />
    </Pop3>
    <Pop3 at={89.14} x={60} y={1040}>
      <Badge label="CLEAR">
        <Icon kind="bulb" />
      </Badge>
    </Pop3>
  </Scene3>
);

const C23 = () => (
  <Scene3 from={92.4} to={MAGNESIUM2_S + 1}>
    <BG k="store" />
    <Man expr="happy" pose="point" shirt={GRN} belly={0.95} x={0} w={340} />
    <div style={{position: 'absolute', left: 800, top: 620}}>
      <Produk w={220} />
    </div>
    <Pop3 at={93.74} x={780} y={300}>
      <PromoSign />
    </Pop3>
    <Pop3 at={94.96} x={370} y={540}>
      <BeliBag size={340} />
    </Pop3>
    <Pop3 at={95.3} x={470} y={940}>
      <DownArrow />
    </Pop3>
    <Pop3 at={95.84} x={330} y={240}>
      <Pill text="Harga best?" />
    </Pop3>
  </Scene3>
);

export const Magnesium2Video: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const t = useSec();
  const talking = words.some((w) => t >= w.start && t < w.end);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <C1 />
      <C1b />
      <C2 />
      <C3 />
      <C4 />
      <C5 />
      <C6 />
      <C7 />
      <C8 />
      <C9 />
      <C10 />
      <C11 />
      <C12 />
      <C13 />
      <C14 />
      <C15 />
      <C16 />
      <C17 />
      <C18 />
      <C19 />
      <C20 />
      <C21 />
      <C22 />
      <C23 />
      <Katak talk={talking} />
      <Caption3 words={words} good={GOOD} bad={BAD} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('magnesium2/voice.mp3')} />
    </AbsoluteFill>
  );
};
