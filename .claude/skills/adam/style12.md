# Style 12 — X-ray Anatomy Explainer (3D, three.js)

Skill pengguna: `.claude/skills/xray-anatomy-explainer/SKILL.md` (baca dulu). Contoh: `Xray15` (`src/Xray15.tsx`, `src/x15/xray3d.tsx`, `src/captions-xray15.json`, `public/xray15/voice.mp3`, storyboard `mockup/Xray15/`).

## Rupa
- Latar void burgundy: `Backdrop top="#5E1C30" bot="#14050A"` (radial), Post env `'xray'` (grade dalam `src/s5/world5.tsx`), bloom ≈0.6, ACES.
- Badan X-ray model sendiri (`XBody`): kulit kaca fresnel aditif (`glass()`, alpha rendah ≈0.5, base 0.015, pw 3) + rangka gading `#F2E8D5` + organ bercahaya (paru-paru, kerongkong, perut, hati, usus kecil, usus besar TubeGeometry → rektum). `hi={colon,lungs,eso,vessel,red}` untuk highlight; `red` = kolon berdenyut merah (amaran).
- Warna: organ coral `#FF7B6B`, gas/hidrogen biru mutiara `#7CD4FF`, sulfur kuning `#F5E960`, bau hijau zaitun `#8E9B3A`, gelang bunyi emas `#FFC94A`.
- Stesen lain di offset x (elak bertindih): Lift (x60, 3 figura: gelang / peluh / kabus), Micro (x120 dinding usus + bakteria), Cyl (x180 silinder kaca + kacang + gelembung, 10 figura kabur di belakang), Rect (x240 keratan rektum: sfinkter dalam/luar, saraf kuning, belon), Mol (x300 molekul H2S + H2), Breath (x−40 tiub ujian nafas).
- Molekul bergerak sepanjang lengkung: `Flow curve={VESSEL|BREATH|COLON|ESO}`.

## Kamera
- `SHOTS` = senarai `{t0, keys}` per stesen, `camPath(keys)` (keys `[t,[pos],[look],fov]`); masa diambil dari kapsyen (`ls(line)`, `wt(line,'perkataan')`).
- Gerakan berterusan (fly-through, dolly, orbit, tilt). Tukar stesen = flash krim lembut 0.25s, bukan potongan keras.
- JANGAN letak kamera terlalu dekat/dalam badan (kulit jadi skrin putih). Jarak badan penuh ≈26–30, dada/perut ≈8–10, molekul ≈8–10.

## Overlay 2D
- `Callout`: label dwibahasa — Melayu Montserrat 800 putih 44px + Latin DM Serif Display italik 38px `#F3D9CF`, titik + bulatan + garis putih nipis. Sisi label automatik (titik di kiri skrin → label ke kanan) dan diapit x 120–960, y 360–1230 supaya tak terpotong.
- `Big`: teks data bersih (Montserrat 900) di y≈470.
- `Sub`: kapsyen bawah tengah y=1330, Montserrat 900 66px putih, kata kunci peach `#FF8C61`, stroke gelap.
- Handle3 di atas. Tamat: pull-back perlahan + fade hitam.

## Audio
- Pencerita sahaja (cth. NHFTLozDZneDWyQjRGAO, atempo ≈1.4). SFX jarang.
- Kajian/statistik hanya ikut skrip pengguna; jangan reka sumber. Disclaimer perubatan lembut sebelum CTA.
