// Style 3 video v2 (voice Ashraf): NHF Magnesium Bisglycinate. Times = seconds (captions-magnesium2.json).
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame} from 'remotion';
import captions from './captions-magnesium2.json';
import {AExpr, APose, Aiman, MannequinBack, SleepTop} from './s3/Cast';
import {Badge, Caption3, FLOOR_Y, Handle3, INK, Pill, Pop3, Room, RoomKind, Scene3, W3, useSec} from './s3/ui3';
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
const Produk: React.FC<{w?: number}> = ({w = 300}) => {
  const frame = useCurrentFrame();
  return <Img src={staticFile('magnesium/produk.png')} style={{width: w, height: w * (1592 / 806), transform: `translateY(${Math.sin(frame * 0.08) * 6}px)`, filter: 'drop-shadow(8px 12px 0 rgba(0,0,0,0.15))'}} />;
};

/** presenter: the user's frog, bottom-right, bobbing while the voice speaks */
const Katak: React.FC<{talk: boolean}> = ({talk}) => {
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

const BathFront: React.FC = () => (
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

/* ---------- scenes ---------- */

const Mirror: React.FC<{children: React.ReactNode}> = ({children}) => (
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
    <BG k="gym" />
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

const C10 = () => (
  <Scene3 from={25.86} to={32.74}>
    <BG k="clinic" />
    <div style={{position: 'absolute', left: 330, top: 380}}>
      <BodyScan w={420} />
    </div>
    <Pop3 at={26.28} x={620} y={420}>
      <Pill text="Hipotalamus" color="navy" size={32} />
    </Pop3>
    <Pop3 at={26.9} x={90} y={520}>
      <Pill text="Pituitari" color="navy" size={32} />
    </Pop3>
    <Pop3 at={27.46} x={680} y={820}>
      <Pill text="Adrenal" color="navy" size={32} />
    </Pop3>
    <Pop3 at={28.18} x={330} y={200}>
      <Pill text="HPA axis" color="navy" />
    </Pop3>
    <Pop3 at={31.44} x={60} y={1040}>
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
const TopDownBedroom: React.FC = () => (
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
    <BG k="office" />
    <Man expr="happy" pose="down" shirt={GRN} belly={1} x={250} />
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
