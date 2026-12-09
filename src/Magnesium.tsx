// Style 3 video: NHF Magnesium Bisglycinate (kortisol / HPA axis). Times = seconds (captions-magnesium.json).
import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import captions from './captions-magnesium.json';
import {AExpr, APose, Aiman, Doktor} from './s3/Cast';
import {Badge, Caption3, FLOOR_Y, Handle3, INK, Pill, Pop3, Room, RoomKind, Scene3, W3, useSec} from './s3/ui3';
import {BeliBag, BigX, BodyScan, Calendar, Capsules, DownArrow, Food, Gauge, Gears, Icon, MgBottle, MgMeter, PromoSign, QMark, Seal} from './s3/art-mg';

export const MAGNESIUM_S = 84.6;
const words = captions as W3[];

const GOOD = new Set(['magnesium', 'exercise', 'jaga', 'bisglycinate', 'nhf', 'segar', 'lelap', 'lena', 'clear', 'kkm', 'halal', '500mg', '60', 'top', 'up', 'diserap', 'lembut', 'berfungsi', 'baik', 'promo', 'kuning', 'amalkan', 'sebiji', 'cukup']);
const BAD = new Set(['stretch', 'mark', 'mengandung', 'londeh', 'perempuan', 'gemuk', 'kortisol', 'tinggi', 'stress', 'marah', 'habis', 'gelisah', 'baran', 'mamai', 'craving', 'mengarut', 'beragam', 'takkan', 'susah', 'naik']);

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
const BLUE = '#5B8FD8';
const GRN = '#4CB86A';

/* ---------- scenes ---------- */

const C1 = () => (
  <Scene3 from={0} to={2.8}>
    <BG k="bath" />
    <Man shirt={null} expr="worried" pose="hold" marks belly={1.2} />
    <BathFront />
    <Pop3 at={0.5} x={140} y={520}>
      <QMark />
    </Pop3>
    <Pop3 at={1.0} x={820} y={460}>
      <QMark size={100} />
    </Pop3>
    <Pop3 at={1.28} x={600} y={820}>
      <Pill text="Stretch mark" color="red" />
    </Pop3>
  </Scene3>
);

const C2 = () => (
  <Scene3 from={2.8} to={6.78}>
    <BG k="bath" />
    <Man shirt={null} expr="shock" pose="down" belly={1.35} />
    <BathFront />
    <Pop3 at={3.08} x={640} y={760}>
      <Pill text="Perut buncit" color="red" />
    </Pop3>
    <Pop3 at={4.5} x={80} y={560}>
      <Pill text="Dada londeh" color="red" />
    </Pop3>
  </Scene3>
);

const C3 = () => (
  <Scene3 from={6.78} to={9.32}>
    <BG k="gym" />
    <Man shirt={null} expr="grin" pose="up" belly={1.2} />
    <Pop3 at={6.78} x={600} y={200}>
      <Pill text="Exercise ✓" />
    </Pop3>
    <Pop3 at={8.22} x={600} y={290}>
      <Pill text="Jaga makan ✓" />
    </Pop3>
  </Scene3>
);

const C4 = () => (
  <Scene3 from={9.32} to={12.92}>
    <BG k="gym" />
    <Man shirt={null} expr="worried" pose="down" belly={1.2} />
    <Pop3 at={10.62} x={410} y={620}>
      <BigX size={260} />
    </Pop3>
    <Pop3 at={10.62} x={640} y={500}>
      <Pill text="Bukan gemuk" color="white" />
    </Pop3>
    <Pop3 at={11.44} x={560} y={200}>
      <Pill text="Kortisol tinggi" color="red" />
    </Pop3>
  </Scene3>
);

const C5 = () => {
  const t = useSec();
  const eat = t < 14.32;
  return (
    <Scene3 from={12.92} to={18.22}>
      <BG k="office" />
      <Man expr={eat ? 'happy' : 'worried'} pose={eat ? 'eat' : 'head'} shirt={BLUE} belly={1.1} />
      {eat && (
        <Pop3 at={12.92} x={60} y={900}>
          <Food kind="snack" size={240} />
        </Pop3>
      )}
      <Pop3 at={13.2} x={60} y={520}>
        <Pill text={eat ? 'Asyik lapar' : 'Susah fokus'} color="red" />
      </Pop3>
      <Pop3 at={16.9} x={60} y={1040}>
        <Badge label="MELETUP">
          <Icon kind="volcano" />
        </Badge>
      </Pop3>
      <Pop3 at={16.9} x={640} y={200}>
        <Pill text="Kortisol ↑" color="red" />
      </Pop3>
    </Scene3>
  );
};

const C6 = () => (
  <Scene3 from={18.22} to={20.74}>
    <BG k="clinic" />
    <Man expr="normal" pose="hold" shirt={BLUE} belly={1.1} />
    <Pop3 at={18.3} x={170} y={200}>
      <Pill text="Kortisol = hormon stres" color="red" />
    </Pop3>
    <Pop3 at={19.4} x={60} y={1040}>
      <Badge label="ALARM BADAN">
        <Icon kind="alarm" />
      </Badge>
    </Pop3>
  </Scene3>
);

const C7 = () => (
  <Scene3 from={20.74} to={23.06}>
    <BG k="clinic" />
    <div style={{position: 'absolute', left: 330, top: 380}}>
      <BodyScan w={420} />
    </div>
    <Pop3 at={20.8} x={620} y={420}>
      <Pill text="Hipotalamus" color="navy" size={32} />
    </Pop3>
    <Pop3 at={21.2} x={90} y={520}>
      <Pill text="Pituitari" color="navy" size={32} />
    </Pop3>
    <Pop3 at={21.6} x={680} y={820}>
      <Pill text="Adrenal" color="navy" size={32} />
    </Pop3>
    <Pop3 at={21.92} x={330} y={200}>
      <Pill text="HPA axis" color="navy" />
    </Pop3>
  </Scene3>
);

const C8 = () => (
  <Scene3 from={23.06} to={27.34}>
    <BG k="clinic" />
    <Man expr="happy" pose="point" shirt={BLUE} belly={1.1} x={280} />
    <Pop3 at={23.36} x={620} y={240}>
      <Gears w={360} />
    </Pop3>
    <Pop3 at={26.0} x={560} y={600}>
      <Pill text="Cukup magnesium" />
    </Pop3>
    <Pop3 at={26.46} x={60} y={1040}>
      <Badge label="CAS PENUH">
        <Icon kind="battery" />
      </Badge>
    </Pop3>
  </Scene3>
);

const C9 = () => {
  const t = useSec();
  return (
    <Scene3 from={27.34} to={31.22}>
      <BG k="clinic" />
      <Man expr="worried" pose="head" shirt={BLUE} belly={1.2} x={280} />
      <Pop3 at={27.4} x={620} y={240}>
        <Gears w={360} broken />
      </Pop3>
      <Pop3 at={27.74} x={540} y={600}>
        <Pill text="Tak cukup Mg" color="red" />
      </Pop3>
      <Pop3 at={29.4} x={720} y={760}>
        <Gauge p={Math.min(1, 0.3 + (t - 29.4) * 0.6)} size={240} />
      </Pop3>
      <Pop3 at={28.08} x={60} y={1040}>
        <Badge label="BATERI LOW">
          <Icon kind="batteryLow" />
        </Badge>
      </Pop3>
    </Scene3>
  );
};

const C10 = () => {
  const t = useSec();
  const angry = t >= 32.68;
  return (
    <Scene3 from={31.22} to={35.62}>
      <BG k="office" />
      <Man expr={angry ? 'angry' : 'shock'} pose={angry ? 'cross' : 'head'} shirt={BLUE} belly={1.2} steam={angry} red={angry} x={250} />
      <div style={{position: 'absolute', left: 760, top: 420}}>
        <MgMeter level={Math.max(0.15, 0.85 - Math.max(0, t - 31.6) * 0.18)} />
      </div>
      <Pop3 at={32.02} x={80} y={500}>
        <Pill text="Stres" color="red" />
      </Pop3>
      <Pop3 at={33.16} x={80} y={600}>
        <Pill text="Marah!" color="red" />
      </Pop3>
      <Pop3 at={33.88} x={60} y={1040}>
        <Badge label="BOCOR">
          <Icon kind="cup" />
        </Badge>
      </Pop3>
    </Scene3>
  );
};

const C11 = () => {
  const t = useSec();
  return (
    <Scene3 from={35.62} to={43.24}>
      <BG k="kitchen" />
      <Man expr={t < 42.48 ? 'normal' : 'worried'} pose={t < 42.48 ? 'hold' : 'head'} shirt={BLUE} belly={1.15} />
      <div style={{position: 'absolute', left: 60, top: 420}}>
        <MgMeter level={0.25} />
      </div>
      <Pop3 at={39.62} x={760} y={640}>
        <Food kind="sayur" size={240} />
      </Pop3>
      <Pop3 at={40.68} x={760} y={800}>
        <Food kind="kacang" size={240} />
      </Pop3>
      <Pop3 at={37.94} x={560} y={200}>
        <Pill text="Makanan je?" color="white" />
      </Pop3>
      <Pop3 at={42.48} x={520} y={300}>
        <Pill text="Tak cukup!" color="red" />
      </Pop3>
    </Scene3>
  );
};

const C12 = () => (
  <Scene3 from={43.24} to={46.14}>
    <BG k="kitchen" />
    <Man expr="grin" pose="wave" shirt={BLUE} belly={1.1} />
    <div style={{position: 'absolute', left: 60, top: 420}}>
      <MgMeter level={0.9} />
    </div>
    <Pop3 at={43.52} x={560} y={200}>
      <Pill text="Ikhtiar" color="navy" />
    </Pop3>
    <Pop3 at={44.6} x={600} y={300}>
      <Pill text="Top up!" size={52} />
    </Pop3>
    <Pop3 at={44.6} x={760} y={1040}>
      <Badge label="ISI SEMULA">
        <Icon kind="fuel" />
      </Badge>
    </Pop3>
  </Scene3>
);

const C13 = () => {
  const t = useSec();
  const prod = t < 49.5;
  return (
    <Scene3 from={46.14} to={54.48}>
      <BG k="clinic" />
      {prod ? (
        <>
          <div style={{position: 'absolute', left: 390, top: 520}}>
            <MgBottle w={320} />
          </div>
          <Pop3 at={47.0} x={300} y={260}>
            <Pill text="Magnesium bisglycinate" color="navy" size={34} />
          </Pop3>
          <Pop3 at={48.34} x={720} y={420}>
            <Pill text="NHF" />
          </Pop3>
        </>
      ) : (
        <>
          <Man expr="happy" pose="hold" shirt={GRN} belly={1.05} />
          <Pop3 at={50.62} x={560} y={220}>
            <Pill text="Senang diserap" />
          </Pop3>
          <Pop3 at={52.04} x={560} y={320}>
            <Pill text="Lembut pada perut" />
          </Pop3>
          <Pop3 at={53.14} x={60} y={1040}>
            <Badge label="TAK BERAGAM">
              <Icon kind="leaf" />
            </Badge>
          </Pop3>
        </>
      )}
    </Scene3>
  );
};

const C14 = () => (
  <Scene3 from={54.48} to={60.32}>
    <BG k="bedroom" />
    <Man expr="happy" pose="point" shirt={GRN} belly={1.05} x={260} />
    <div style={{position: 'absolute', left: 780, top: 760}}>
      <MgBottle w={190} />
    </div>
    <Pop3 at={55.2} x={560} y={240}>
      <div style={{background: '#fff', border: `6px solid #E8463A`, color: '#E8463A', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 96, padding: '0 26px', borderRadius: 18, transform: 'rotate(-6deg)'}}>500mg</div>
    </Pop3>
    <Pop3 at={58.76} x={600} y={560}>
      <Pill text="1 biji sehari" />
    </Pop3>
    <Pop3 at={59.6} x={60} y={1040}>
      <Badge label="SEBELUM TIDUR">
        <Icon kind="moon" />
      </Badge>
    </Pop3>
  </Scene3>
);

const Sleeping: React.FC = () => (
  <div style={{position: 'absolute', left: 250, top: 520, width: 580, height: 680}}>
    <div style={{position: 'absolute', inset: 0, background: '#4E7BC8', border: `6px solid ${INK}`, borderRadius: 26}} />
    <div style={{position: 'absolute', left: 150, top: 30, width: 280, height: 110, background: '#fff', border: `5px solid ${INK}`, borderRadius: 50}} />
    <div style={{position: 'absolute', left: 130, top: 40, transform: 'scale(0.75)', transformOrigin: '0 0'}}>
      <Aiman w={420} expr="sleep" pose="down" shirt={GRN} belly={1} />
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 300, bottom: 0, background: '#5F8FDC', borderTop: `6px solid ${INK}`, borderRadius: '0 0 22px 22px'}} />
  </div>
);

const C15 = () => (
  <Scene3 from={60.32} to={64.24}>
    <BG k="bedroom" />
    <Sleeping />
    <Pop3 at={60.64} x={70} y={260}>
      <Calendar n="7" />
    </Pop3>
    <Pop3 at={62.72} x={560} y={260}>
      <Pill text="Tak gelisah" color="navy" />
    </Pop3>
    <Pop3 at={63.36} x={60} y={1040}>
      <Badge label="LENA">
        <Icon kind="moon" />
      </Badge>
    </Pop3>
  </Scene3>
);

const C16 = () => (
  <Scene3 from={64.24} to={66.64}>
    <BG k="bedroomDay" />
    <Man expr="grin" pose="up" shirt={GRN} belly={1} />
    <Pop3 at={64.4} x={560} y={200}>
      <Pill text="Bangun segar" />
    </Pop3>
    <Pop3 at={65.1} x={60} y={1040}>
      <Badge label="SEGAR">
        <Icon kind="sun" />
      </Badge>
    </Pop3>
  </Scene3>
);

const C17 = () => (
  <Scene3 from={66.64} to={68.84}>
    <BG k="office" />
    <Man expr="happy" pose="down" shirt={GRN} belly={1} x={250} />
    <Pop3 at={67.66} x={540} y={200}>
      <Pill text="Tak cepat baran" />
    </Pop3>
    <Pop3 at={67.0} x={60} y={1040}>
      <Badge label="COOL">
        <Icon kind="cool" />
      </Badge>
    </Pop3>
  </Scene3>
);

const C18 = () => (
  <Scene3 from={68.84} to={74.86}>
    <BG k="clinic" />
    <div style={{position: 'absolute', left: 120, top: 520}}>
      <MgBottle w={300} />
    </div>
    <div style={{position: 'absolute', left: 120, top: 1100}}>
      <Capsules rows={2} cols={10} />
    </div>
    <Pop3 at={69.8} x={560} y={420}>
      <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 150, color: '#33B25B', WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke fill'}}>60</div>
    </Pop3>
    <Pop3 at={70.22} x={790} y={470}>
      <Pill text="Biji" color="navy" />
    </Pop3>
    <Pop3 at={71.46} x={560} y={640}>
      <Pill text="2 bulan" />
    </Pop3>
    <Pop3 at={72.72} x={720} y={760}>
      <Seal text="LULUS" sub="KKM" />
    </Pop3>
    <Pop3 at={73.6} x={520} y={880}>
      <Pill text="Halal ✓" />
    </Pop3>
  </Scene3>
);

const C19 = () => (
  <Scene3 from={74.86} to={80.08}>
    <BG k="bedroomDay" />
    <Man expr="grin" pose="up" shirt={GRN} belly={0.95} x={300} />
    <Pop3 at={76.28} x={620} y={460}>
      <Pill text="Tidur lena" />
    </Pop3>
    <Pop3 at={77.54} x={620} y={560}>
      <Pill text="Otak clear" />
    </Pop3>
    <Pop3 at={78.68} x={620} y={660}>
      <Pill text="Craving ✕" color="red" />
    </Pop3>
    <Pop3 at={77.0} x={60} y={1040}>
      <Badge label="CLEAR">
        <Icon kind="bulb" />
      </Badge>
    </Pop3>
  </Scene3>
);

const C20 = () => (
  <Scene3 from={80.08} to={MAGNESIUM_S + 1}>
    <BG k="store" />
    <Man expr="happy" pose="point" shirt={GRN} belly={0.95} x={0} w={340} />
    <div style={{position: 'absolute', left: 780, top: 640}}>
      <MgBottle w={220} />
    </div>
    <Pop3 at={81.36} x={780} y={300}>
      <PromoSign />
    </Pop3>
    <Pop3 at={82.54} x={370} y={540}>
      <BeliBag size={340} />
    </Pop3>
    <Pop3 at={82.9} x={470} y={940}>
      <DownArrow />
    </Pop3>
    <Pop3 at={83.36} x={330} y={240}>
      <Pill text="Harga best?" />
    </Pop3>
  </Scene3>
);

export const MagnesiumVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => {
  const t = useSec();
  const talking = words.some((w) => t >= w.start && t < w.end);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <C1 />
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
      <div style={{position: 'absolute', left: 680, top: 1470}}>
        <Doktor talk={talking} w={380} />
      </div>
      <Caption3 words={words} good={GOOD} bad={BAD} />
      {watermark && <Handle3 text={watermark} opacity={watermarkOpacity} />}
      <Audio src={staticFile('magnesium/voice.mp3')} />
    </AbsoluteFill>
  );
};
