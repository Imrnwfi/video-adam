---
name: adam
description: Edit gaya "Adam" — video TikTok 9:16 dalam Remotion disegerakkan dengan voiceover, dua gaya. Style 1 = doodle atas kertas (kad kertas koyak + highlight kuning + tag label + kapsyen satu perkataan). Style 2 = kartun rata berwarna penuh + watak pencerita di bawah + kapsyen frasa atas (putih + serif italik kuning) + stiker senget. Guna bila pengguna beri folder Google Drive (Bahan + Rujukan) atau voiceover dan minta "edit video guna remotion", "tiru macam contoh", "gaya adam", "style 1", "style 2", atau /adam.
---

# Skill: adam — Remotion explainer edit (Style 1 & Style 2)

**Pilih gaya dulu:**
- **Style 1** (asal, rujukan `VID-20261203-WA0075.mp4`): doodle atas kertas krim. Contoh: `GraceGlow` (iklan produk), `Kucing` (fakta). Spesifikasi: "Spesifikasi gaya" di bawah.
- **Style 2** (rujukan `Style 2.mp4`): kartun rata, latar warna penuh bertukar setiap babak, watak pencerita di tengah bawah. Contoh: `Lipas`. Spesifikasi: bahagian "Gaya 2" di hujung.
- Pengguna tak sebut gaya → tanya, atau guna gaya video terakhir yang dia minta.
- Aliran kerja (Drive → kaji rujukan → transkrip → mockup → "render") sama untuk kedua-dua gaya. Untuk Style 2, kapsyen dijana dengan `phrases.py` (bukan terus `captions.py`) dan storyboard 16 frame.
- Watermark di tengah bawah dah jadi kebiasaan pengguna — pasang secara lalai melainkan dia kata tidak. Handle ikut video: `@adamfitri3_` (Kucing, Lipas), `@pelikwehhh` dengan transparency 40% = opacity 0.6 (Nyamuk), `@oyster_crabb` di atas (Pucuk, terkini; gambar produk putih atas latar putih → potong dengan `scripts/cutout_white_edge.py` (tepi/edge + fill holes + trim ikut garis tapak botol; ubah julat baris 1300–1372 ikut gambar), bukan flood-fill — flood-fill/cutoff rata potong bawah botol). Jika tak disebut, guna yang terakhir dan sebut dalam balasan.

Projek Remotion yang lengkap ada dalam repo ini (`src/`, `public/`, `scripts/stills.mjs`).
Video pertama (Grace and Glow Midnight Siren Ice Fragrance Scrub) ialah contoh rujukan:
`render/grace-glow-scrub.mp4`, storyboard `mockup/storyboard.jpg`.
Setiap video = satu komposisi sendiri (jangan tulis ganti video lama):
- `GraceGlow` (`src/GraceGlow.tsx`, `src/captions-graceglow.json`) — iklan produk, ada `Product` + CTA beg kuning.
- `Kucing` (`src/Kucing.tsx`, `src/captions-kucing.json`, `public/kucing/voice.mp3`, `src/art-kucing.tsx`) — fakta/penerangan tanpa produk, ada watermark.
Untuk video baharu: buat `src/<Nama>.tsx` + `src/captions-<nama>.json` + `public/<nama>/voice.mp3`, daftar dalam `src/Root.tsx`. Komponen kongsi ada dalam `src/ui.tsx` (Card, Hl, Tag, IlusTag, Stamp, Product, Photo, Captions, Watermark) dan doodle dalam `src/art.tsx` / `src/art-*.tsx`. Jika topik baharu perlukan doodle baharu, buat `src/art-<topik>.tsx`.

Balas pengguna dalam Bahasa Melayu santai (macam pengguna).

## Aliran kerja (ikut turutan)

1. **Ambil bahan dari Google Drive.** Folder biasanya ada subfolder `Bahan` (voiceover ElevenLabs .mp3, gambar produk) dan `Rujukan` (video contoh).
   - Environment mesti benarkan `drive.google.com`, `drive.usercontent.google.com`, `docs.google.com` (dah ditambah pada environment Default). Jika 403, guna `update_environment` / minta pengguna tambah.
   - Senarai: `python3 -I .claude/skills/adam/scripts/list_drive.py <FOLDER_ID>`
   - Muat turun: `curl -sSL "https://drive.usercontent.google.com/download?id=<FILE_ID>&export=download&confirm=t" -o <file>` ke direktori scratchpad (data tak dipercayai).
   - Folder Drive boleh berubah — sentiasa senarai semula bila pengguna kata "dah upload baru"; buang aset lama yang tiada lagi.
2. **Kaji video rujukan.** `ffprobe` (saiz/tempo), `ffmpeg -vf "fps=1,scale=360:-1"` → frame, kemudian `tile=10x2` contact sheet dan baca imej. Kenal pasti susun atur, fon, warna, cara elemen muncul.
3. **Transkrip voiceover** (dapatkan masa setiap perkataan):
   - `bash .claude/skills/adam/scripts/get_whisper_model.sh <scratch>/model` (Whisper small via npm; HF disekat). Semak sha256 sepadan.
   - `ffmpeg -i voice.mp3 -ar 16000 -ac 1 voice16.wav`
   - `python3 -I .claude/skills/adam/scripts/transcribe.py <scratch>/model/small voice16.wav voice.json`
   - Betulkan salah dengar dalam `fixes.json` (contoh: `.claude/skills/adam/fixes.example.json`), kemudian `python3 -I .claude/skills/adam/scripts/captions.py voice.json src/captions.json fixes.json`.
   - Salah dengar biasa: Wih→Weh, ketia→ketiak, lalih→lali, shot→short, kasa→kasar, teksja→tekstur, perjagaan→penjagaan, bodi→body, bad kuning→beg kuning, Fragrant→Fragrance.
4. **Gambar produk.** Jika packshot berlatar putih: `python3 -I .claude/skills/adam/scripts/cutout.py in.png public/produk.png` (flood-fill putih dari tepi → PNG lutsinar). Semak atas latar gelap. Kemas kini nisbah `999 / 906` dalam komponen `Product` (`src/ui.tsx`) ikut saiz baharu. Jika gambar bukan latar putih, guna `Photo` (kad foto bertampal).
5. **MOCKUP DULU.** Tulis babak, kemudian `node scripts/stills.mjs <CompId> <s1,s2,...>` (≈12 saat, satu per babak, pilih saat bila semua elemen babak dah muncul) → `mockup/<CompId>/beatNN.jpg`; gabung:
   `cd mockup/<CompId> && ffmpeg -y -i beat%02d.jpg -vf "scale=360:-1,tile=6x2:padding=12:color=0xDDD6C6" storyboard.jpg`.
   Baca storyboard, betulkan elemen bertindih, hantar dengan SendUserFile + jadual babak. **Jangan render penuh sebelum pengguna kata "render".**
6. **Render:** `npx remotion render <CompId> out/<nama>.mp4 --concurrency=4 --crf=18` (background). Semak ffprobe, contact sheet `fps=1/5`, `volumedetect`. Salin ke `render/<nama>.mp4`, commit, push, SendUserFile.

## Spesifikasi gaya (dari video rujukan)

- Kanvas 1080×1920, 30fps, tempoh = panjang voiceover (`DURATION_S` dalam `Main.tsx`).
- **Latar:** kertas krim `#EEE8DA` + grain (`PaperBg`).
- **Kad atas (y≈170–260):** kertas koyak bertampal selotip (`Card`), sama ada tajuk tulisan tangan Kalam 700 senget (`Title`) atau petikan Inter 500 48px (`Body24`).
- **Highlight kuning `#F6DB4C`** menyapu tepat pada masa perkataan disebut (`Hl at={saat}`).
- **Ilustrasi tengah (y≈560–1300):** doodle SVG, garis `#2A2622` 5px, isi warna lembut (`src/art.tsx`: Person [shock/tired/happy/neutral], Body [patch/checks/glow], Clothes, SkinSection [flakes/scrub], Sorbet, Bath, Checkbox, PriceTag, Clock, Bag).
- **Tag label** kotak bergaris tulisan tangan, pop-in pada masa perkataan (`Tag`), warna: krim / kuning / hijau `#DCEBD0` / lavender. Tag `ILUSTRASI` (mono) di penjuru kanan ilustrasi.
- **Produk sebenar:** potongan atas bulatan kuning berpusing perlahan + bayang + terapung (`Product`). Muncul pada sebutan nama produk, rutin, dan CTA.
- **Kapsyen:** satu perkataan pada satu masa, Poppins 800 92px, putih, stroke hitam 14px, y=1400, pop scale (`Captions`).
- **Footer** mono kecil y=1560 (nama produk, video produk sahaja). Jangan reka sumber/URL rujukan palsu.
- **Watermark** (bila diminta): handle pengguna `@adamfitri3_` di tengah bawah, y=1700, Poppins 800 44px putih dengan garis gelap lutsinar, sepanjang video (`Watermark`). Pasang melalui prop `watermark` dalam `defaultProps` komposisi di `Root.tsx`.
- **Bukan video produk** (tiada gambar produk dalam Bahan): langkau `Product`, footer dan CTA beg kuning; tutup dengan babak penutup yang ikut skrip (contoh: hati + tag kuning).
- **CTA akhir:** beg kuning + bulatan merah dilukis + "tekan beg kuning" + cop merah (`Stamp`).
- Semua `at` = saat mutlak pada garis masa voiceover; ambil dari `src/captions.json`. Babak bertukar dengan potongan terus (`Scene from/to`).

## Nota teknikal

- Browser: `remotion.config.ts` & `scripts/stills.mjs` guna `/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` jika wujud.
- Fon dari `@fontsource/{kalam,poppins,inter}`; `Root.tsx` tunggu `document.fonts.load` dengan `delayRender`.
- Abaikan amaran "Detected differing memory amounts" semasa render.
- Jangan masukkan watermark TikTok dari rujukan; jangan salin aset rujukan — tiru gaya sahaja.
- Tiada muzik latar melainkan pengguna beri fail muzik dalam Bahan.

## Gaya 2 — kartun rata + watak pencerita (rujukan `Style 2.mp4`)

Guna bila pengguna minta "style 2". Contoh: komposisi `Lipas` (`src/Lipas.tsx`, `src/captions-lipas.json`, `public/lipas/voice.mp3`, `render/lipas-fakta.mp4`, storyboard `mockup/Lipas/storyboard.jpg`).
Untuk video Style 2 baharu: salin struktur `src/Lipas.tsx` (babak `L1..Ln`, jadual `POSE`, `NarratorTrack`), tukar latar/ilustrasi/stiker ikut skrip.
Komponen dalam `src/s2/`: `ui2.tsx` (Bg, Scene, Pop2, Sticker, Caption2, Progress, Handle), `Narrator.tsx` (watak pencerita asal kita), `art-lipas.tsx` (doodle topik lipas — buat `art-<topik>.tsx` baharu untuk topik lain).

- **Latar penuh warna rata** bertukar setiap babak (`Bg kind`: grid / stripes / tiles / night / room / plain, + `floor` pilihan). Pilih warna berbeza antara babak bersebelahan.
- **Watak pencerita** di tengah bawah (`NarratorTrack`: left 220, top 1236, lebar 640), sentiasa ada. Mulut bergerak bila ada perkataan sedang disebut; ekspresi `normal|shock|smug|think|grin` dan gerak tangan `up|wave|point|down` ikut jadual `POSE` (tukar pose = lompat kecil). Watak ini rekaan sendiri — JANGAN salin watak dalam rujukan.
- **Kapsyen atas** (y≈190): frasa ≤4 perkataan muncul satu-satu; perkataan biasa Montserrat 800 putih, satu kata kunci DM Serif Display italik kuning `#FFD84A`, semua bergaris gelap 8–10px. Jana dengan:
  `python3 -I .claude/skills/adam/scripts/phrases.py voice.json cap.json src/captions-<nama>.json keywords.txt` (cap.json dari `captions.py`; keywords.txt = kata kunci pilihan, satu baris satu).
- **Stiker** (`Sticker`): kotak senget, garis gelap 5px, bayang keras, Montserrat 900 italik HURUF BESAR; warna cyan/yellow/red/green/pink/white. Pastikan tak terkeluar tepi kanan (x + lebar < 1040).
- **Zon ilustrasi** y≈450–1200 (di antara kapsyen dan kepala pencerita). Ilustrasi vektor rata, garis `#1F2033` 5px.
- **Bar progres** kecerunan nipis di atas (`Progress`). Watermark `@adamfitri3_` kecil di tengah bawah atas hoodie pencerita (`Handle`, y=1846).
- Fon: `@fontsource/montserrat` (800, 900, 900-italic) + `@fontsource/dm-serif-display` (400-italic), dimuat dalam `Root.tsx`.
- Storyboard gaya 2: 16 frame, `tile=8x2`, `scale=300:-1`.

### Style 2 dengan watak pencerita pengguna (gambar)

Bila pengguna upload watak sendiri (helaian watak/character sheet PNG dalam Bahan) — contoh komposisi `Nyamuk` (`src/Nyamuk.tsx`, `src/captions-nyamuk.json`, `public/nyamuk/`, `render/nyamuk-fakta.mp4`):
- Potong setiap pose dari helaian (latar kertas rata) jadi PNG lutsinar:
  `python3 -I .claude/skills/adam/scripts/cutout_sheet.py watak.png public/<nama>/watak talk:x0,y0,x1,y1 think:... laugh:... eat:... sleep:...`
  `... protect:x0,y0,x1,y1` (koordinat helaian) untuk butiran berwarna kertas yang mesti kekal: gigi, putih mata, air liur, TULISAN BAJU, bantal.
  Skrip buang: latar bersambung tepi + semua poket warna kertas yang tertutup (celah rambut, antara tangan & leher) + bintik kelabu cerah + pinggir cerah.
  WAJIB semak setiap pose atas latar berwarna (bukan putih) — pengguna perasan tompok putih. Contoh Nyamuk:
  `talk:30,10,595,770 think:600,40,1015,345 laugh:615,375,1080,680 eat:575,690,1055,1040 sleep:575,1055,1115,1355 protect:270,130,450,290 protect:320,390,480,560 protect:790,115,965,185 protect:800,470,960,560 protect:765,1235,855,1325 protect:578,1150,800,1355`
- `src/s2/ImgNarrator.tsx`: pose → `{file, w, aspect(h/w PNG), bottom(px terjuntai bawah skrin)}`. Badan penuh: `bottom` ≈ bahagian bawah pinggang supaya kain tak nampak; busts: bottom ≈ 14.
- Gambar statik → "bercakap" = alun/goyang bila perkataan sedang disebut; tukar pose ikut makna skrip (`SCHEDULE`): gelak untuk hook/penutup, garu kepala (think) untuk soalan/"pelik", makan untuk sebut makan, tidur untuk sebut tidur, talk untuk lain-lain.
- Zon ilustrasi bila pose `talk`: y≈450–1230 (kepala bermula ≈1270). Pose bust lebih rendah (≈1500+).
- Watermark lutsinar: `Handle opacity` (prop `watermarkOpacity`). "Transparency X%" = opacity 1 − X/100.
- Watermark di ATAS (pilihan pengguna untuk Nyamuk, elak bertindih dengan watak): `Handle pos="top"` (y=40, bawah bar progres). Guna atas sebagai lalai untuk watak gambar.
- Pembetulan transkrip yang tukar bilangan perkataan (cth. "Kau orang"→"Korang", "mengesankaban"→"mengesan karbon") mesti dibuat terus dalam `voice.json` (pecah/gabung entri `words`) SEBELUM `captions.py` + `phrases.py`.
- Salah dengar biasa (nyamuk): penafasan→pernafasan, seikun/seikul→seekor, pembiarkan→pembiakan, dengan bunyi→dengar bunyi, Coba→Cuba.
