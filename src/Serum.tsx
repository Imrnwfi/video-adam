// Style 1 (sinematik) video with the user's characters: Y.O.U AcnePlus Spot Care Pro Serum. Times = seconds (captions-serum.json).
import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import captions from './captions-serum.json';
import {Bubble, Caption1, Handle1, Pop, Shot, W1, World, ramp, useSec} from './s1/ui1';
import {GlowArrow, NoSign} from './s1/art-kangaroo';
import {Tag} from './s1/art-kapibara';
import {YellowBag} from './s2/art-pucuk';
import {Bacteria, Bedroom, Char, Concealer, Foundation, Hormone, Night, Oil, Pimple, Pore, SelfiePhone, Serum, XChip, lerp} from './s1/art-serum';

export const SERUM_S = 87.6;
const words = captions as W1[];

const Sparkles: React.FC = () => {
  const t = useSec();
  return (
    <>
      {Array.from({length: 10}, (_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: (i * 211) % 1000 + 30,
            top: 380 + ((i * 157) % 760),
            fontSize: 40 + (i % 3) * 14,
            color: '#FFF6C8',
            opacity: 0.3 + 0.7 * Math.abs(Math.sin(t * 2 + i)),
            textShadow: '0 0 16px #FFE45C',
          }}
        >
          ✦
        </div>
      ))}
    </>
  );
};

/* ---------- shots ---------- */

// 0–5.60 bayangkan dunia tanpa jerawat
const S1 = () => (
  <Shot from={0} to={5.6} push={0.12}>
    <World sky="dawn" ground="grass" speed={30} />
    <Sparkles />
    <Bubble at={0.2} x={320} y={440} text="BAYANGKAN..." />
    <Pop at={3.36} x={400} y={700}>
      <Pimple size={260} />
    </Pop>
    <Pop at={4.46} x={370} y={670}>
      <NoSign size={320} />
    </Pop>
  </Shot>
);

// 5.60–12.46 Amina bangun, depan cermin, kulit bersih
const S2 = () => (
  <Shot from={5.6} to={12.46} push={0.1} pan={-20}>
    <Bedroom />
    <div style={{position: 'absolute', left: 300, top: 570}}>
      <Char who="yakin" w={640} />
    </div>
    <Pop at={6.0} x={60} y={420}>
      <Tag text="AMINA" />
    </Pop>
    <Pop at={9.06} x={90} y={820}>
      <Tag text="BERSIH ✓" />
    </Pop>
    <Pop at={10.74} x={60} y={960}>
      <Tag text="SMOOTH ✓" />
    </Pop>
    <Pop at={11.3} x={90} y={1100}>
      <Tag text="SEKATA ✓" />
    </Pop>
  </Shot>
);

// 12.46–17.56 tak ada jerawat, bekas, pori-pori
const S3 = () => {
  const t = useSec();
  return (
    <Shot from={12.46} to={17.56} push={0.14}>
      <Bedroom />
      <div style={{position: 'absolute', left: 380, top: 600}}>
        <Char who="yakin" w={620} />
      </div>
      <Pop at={12.6} x={40} y={420}>
        <XChip text="JERAWAT MERAH" struck={ramp(t, 12.9, 0.4)} />
      </Pop>
      <Pop at={13.8} x={40} y={540}>
        <XChip text="BEKAS JERAWAT" struck={ramp(t, 14.1, 0.4)} />
      </Pop>
      <Pop at={15.02} x={40} y={660}>
        <XChip text="PORI-PORI" struck={ramp(t, 15.3, 0.4)} />
      </Pop>
    </Shot>
  );
};

// 17.56–25.32 pergi kerja, tak perlu foundation tebal / concealer
const S4 = () => {
  const t = useSec();
  return (
    <Shot from={17.56} to={25.32} push={0.08} pan={20}>
      <World sky="day" ground="grass" speed={120} />
      <div style={{position: 'absolute', left: lerp(t, 17.56, 18.6, -500, 360), top: 570}}>
        <Char who="yakin" w={640} />
      </div>
      <Pop at={17.7} x={60} y={420}>
        <Tag text="PERGI KERJA" />
      </Pop>
      <Pop at={20.9} x={70} y={640}>
        <Foundation size={200} />
      </Pop>
      <Pop at={21.2} x={210} y={610}>
        <NoSign size={110} />
      </Pop>
      <Pop at={22.1} x={90} y={960}>
        <Concealer size={130} />
      </Pop>
      <Pop at={22.5} x={210} y={930}>
        <NoSign size={110} />
      </Pop>
    </Shot>
  );
};

// 25.32–32.30 keluar rumah terus, bergambar tak fikir angle
const S5 = () => (
  <Shot from={25.32} to={32.3} push={0.1}>
    <World sky="day" ground="grass" speed={40} />
    <div style={{position: 'absolute', left: 40, top: 570}}>
      <Char who="yakin" w={600} />
    </div>
    <Pop at={26.6} x={540} y={420}>
      <Tag text="TERUS KELUAR" />
    </Pop>
    <Pop at={28.06} x={640} y={560}>
      <SelfiePhone w={300} />
    </Pop>
    <Pop at={29.38} x={420} y={1140}>
      <Tag text="ANGLE? TAK KISAH!" />
    </Pop>
  </Shot>
);

// 32.30–38.62 jumpa orang, tak risau ditengok dekat-dekat
const S6 = () => (
  <Shot from={32.3} to={38.62} push={0.12}>
    <World sky="sunset" ground="grass" speed={0} />
    <div style={{position: 'absolute', left: 0, top: 600}}>
      <Char who="lelaki" w={560} />
    </div>
    <div style={{position: 'absolute', left: 480, top: 590}}>
      <Char who="yakin" w={620} />
    </div>
    <Pop at={34.24} x={540} y={440}>
      <Tag text="DEKAT-DEKAT? OK!" />
    </Pop>
    <Bubble at={35.78} x={60} y={420} text="INDAHNYA..." />
  </Shot>
);

// 38.62–42.56 tapi cuma angan-angan
const S7 = () => (
  <Shot from={38.62} to={42.56} push={0.2}>
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #3A3A48 0%, #0C0C12 75%)'}} />
    <div style={{position: 'absolute', left: 260, top: 520}}>
      <Char who="pakcik" w={560} />
    </div>
    <Bubble at={38.7} x={120} y={420} text="TAPI..." />
    <Pop at={41.04} x={340} y={1100}>
      <Tag text="ANGAN-ANGAN JE" />
    </Pop>
  </Shot>
);

// 42.56–53.06 dunia nyata: jerawat + punca
const S8 = () => {
  const t = useSec();
  return (
    <Shot from={42.56} to={53.06} push={0.08} pan={-20}>
      <Bedroom />
      <AbsoluteFill style={{background: 'rgba(30,30,60,0.35)'}} />
      <div style={{position: 'absolute', left: 230, top: 510}}>
        <Char who="risau" w={620} acne={ramp(t, 44.34, 0.6)} />
      </div>
      <Pop at={42.7} x={60} y={420}>
        <Tag text="DUNIA NYATA" />
      </Pop>
      <Pop at={46.98} x={110} y={560}>
        <Hormone size={170} />
      </Pop>
      <Pop at={47.3} x={100} y={740}>
        <Tag text="HORMON" />
      </Pop>
      <Pop at={49.2} x={840} y={520}>
        <Oil size={130} />
      </Pop>
      <Pop at={49.5} x={760} y={700}>
        <Tag text="MINYAK" />
      </Pop>
      <Pop at={50.4} x={110} y={880}>
        <Pore size={170} />
      </Pop>
      <Pop at={51.6} x={820} y={860}>
        <Bacteria size={160} />
      </Pop>
    </Shot>
  );
};

// 53.06–56.68 satu surut, satu lagi muncul
const S9 = () => {
  const t = useSec();
  return (
    <Shot from={53.06} to={56.68} push={0.16}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #FF8A8A 0%, #8A1E2E 75%)'}} />
      <div style={{position: 'absolute', left: 200, top: 510}}>
        <Char who="risau" w={660} acne={1} acneSet={t < 55.26 ? 1 : 2} />
      </div>
      <Bubble at={53.2} x={80} y={420} text="GERAMNYA!!" />
      <Pop at={55.26} x={620} y={460}>
        <Tag text="MUNCUL LAGI?!" />
      </Pop>
    </Shot>
  );
};

// 56.68–61.46 jangan putus asa
const S10 = () => (
  <Shot from={56.68} to={61.46} push={0.08}>
    <World sky="dawn" ground="grass" speed={0} />
    <div style={{position: 'absolute', left: 230, top: 510}}>
      <Char who="risau" w={620} acne={1} />
    </div>
    <Bubble at={56.8} x={80} y={420} text="JANGAN PUTUS ASA!" />
    <Pop at={59.2} x={620} y={1120}>
      <Tag text="STRUGGLE?" />
    </Pop>
  </Shot>
);

// 61.46–65.16 produk
const S11 = () => (
  <Shot from={61.46} to={65.16} push={0.12}>
    <World sky="day" ground="grass" speed={0} />
    <Sparkles />
    <Pop at={61.5} x={400} y={420}>
      <Serum w={250} />
    </Pop>
    <Pop at={62.0} x={60} y={520}>
      <Tag text="Y.O.U ACNEPLUS" />
    </Pop>
    <Pop at={62.9} x={420} y={1110}>
      <Tag text="SPOT CARE PRO SERUM" />
    </Pop>
  </Shot>
);

// 65.16–76.20 kandungan + fungsi
const S12 = () => {
  const t = useSec();
  const second = t >= 71.08;
  return (
    <Shot from={65.16} to={76.2} push={0.06}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 30% 50%, #CFF5C0 0%, #4E9A48 55%, #1E3E1C 100%)'}} />
      <div style={{position: 'absolute', left: 40, top: 400}}>
        <Serum w={240} />
      </div>
      {!second ? (
        <>
          <Pop at={65.9} x={360} y={520}>
            <Tag text="4% NIACINAMIDE" />
          </Pop>
          <Pop at={67.7} x={360} y={700}>
            <Tag text="CENTELLA EXTRACT" />
          </Pop>
          <Pop at={69.22} x={360} y={880}>
            <Tag text="3D CENTELLA ACNEXTRACT™" />
          </Pop>
        </>
      ) : (
        <>
          <Pop at={71.4} x={360} y={520}>
            <Tag text="✓ LAWAN JERAWAT" />
          </Pop>
          <Pop at={72.8} x={360} y={700}>
            <Tag text="✓ KURANG MINYAK" />
          </Pop>
          <Pop at={74.7} x={360} y={880}>
            <Tag text="✓ TENANGKAN KULIT" />
          </Pop>
        </>
      )}
    </Shot>
  );
};

// 76.20–82.24 konsisten, bukan satu malam
const S13 = () => {
  const t = useSec();
  const day = ramp(t, 79.7, 0.2);
  return (
    <Shot from={76.2} to={82.24} push={0.08}>
      <Night p={day} />
      <div style={{position: 'absolute', left: 230, top: 510}}>
        <Char who="risau" w={620} acne={1 - ramp(t, 77.0, 4.5) * 0.85} />
      </div>
      <Pop at={78.0} x={60} y={420}>
        <Tag text="KONSISTEN" />
      </Pop>
      <Bubble at={80.68} x={420} y={420} text="BUKAN SATU MALAM!" tail="right" />
    </Shot>
  );
};

// 82.24–end CTA beg kuning
const S14 = () => (
  <Shot from={82.24} to={SERUM_S + 1} push={0.06}>
    <World sky="sunset" ground="grass" speed={0} />
    <Sparkles />
    <Pop at={82.3} x={110} y={420}>
      <Serum w={220} />
    </Pop>
    <Pop at={86.06} x={560} y={680}>
      <YellowBag size={320} />
    </Pop>
    <Pop at={86.3} x={640} y={500}>
      <Tag text="BEG KUNING" />
    </Pop>
    <Pop at={86.5} x={620} y={1010}>
      <GlowArrow dir="down" size={200} />
    </Pop>
  </Shot>
);

export const SerumVideo: React.FC<{watermark?: string; watermarkOpacity?: number}> = ({watermark, watermarkOpacity}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <S1 />
    <S2 />
    <S3 />
    <S4 />
    <S5 />
    <S6 />
    <S7 />
    <S8 />
    <S9 />
    <S10 />
    <S11 />
    <S12 />
    <S13 />
    <S14 />
    {watermark && <Handle1 text={watermark} opacity={watermarkOpacity} />}
    <Caption1 words={words} />
    <Audio src={staticFile('serum/voice.mp3')} />
  </AbsoluteFill>
);
