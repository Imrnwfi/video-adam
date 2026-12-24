---
name: adam
description: Edit gaya "Adam" — video TikTok 9:16 dalam Remotion disegerakkan dengan voiceover, dua gaya. Style 1 = sinematik "3D explainer" (dunia 2.5D + kamera bergerak/whip-zoom, kapsyen bawah sahaja guna fon Style 2 (putih + serif italik kuning), watermark putih gaya Style 2 atas kapsyen, tiada pencerita). Style 2 = kartun rata berwarna penuh + watak pencerita di bawah + kapsyen frasa atas (putih + serif italik kuning) + stiker senget. Style 5 = watak stickman 2D (kepala bulat besar, badan kapsul, kaki lidi, shading) dalam dunia 3D three.js sinematik (DOF, grade warna, vignette, bayang lembut, kabus, bloom, api, drone shot tanpa putus) + kapsyen 1–2 perkataan. Guna bila pengguna beri folder Google Drive (Bahan + Rujukan) atau voiceover dan minta "edit video guna remotion", "tiru macam contoh", "gaya adam", "style 1", "style 2", "style 5", atau /adam. Style 6 = animasi siluet malam biru gelap + aksen emas, kapsyen atas Anton huruf besar dengan kata kunci teks emas + serif italik, tiada potongan terus ("style 6"). Style 7 = explainer 3D realistik makro perubatan (gigi/kulit/mineral, DOF cetek, potongan setiap 1.5–3s, kapsyen Inter putih huruf ayat, label atas, garis penunjuk, disclaimer kecil) ("style 7").
---

# Skill: adam — Remotion explainer edit (Style 1, 2, 3 & 5)

**Pilih gaya dulu:**
- **Style 1** (rujukan `Style 1` dalam Rujukan): sinematik "3D explainer" — dunia 2.5D dengan kamera bergerak, kapsyen bawah sahaja (fon Style 2: putih + serif italik kuning), watermark putih gaya Style 2 atas kapsyen, tiada pencerita. Contoh: `Kangaroo`. Spesifikasi: bahagian "Style 1" di bawah. (Gaya doodle kertas lama dah DIGANTI.)
- **Style 2** (rujukan `Style 2.mp4`): kartun rata, latar warna penuh bertukar setiap babak, watak pencerita di tengah bawah. Contoh: `Lipas`. Spesifikasi: bahagian "Gaya 2" di hujung.
- **Style 5** (rujukan: video stickman dalam dunia 3D): watak stickman 2D rekaan sendiri diletak dalam dunia 3D three.js, kamera sentiasa bergerak (drone tanpa putus untuk buka scene), kapsyen 1–2 perkataan putih di tengah. Contoh: `GoSmell5` (iklan produk, cerita camping), `YouAcne5` (iklan serum, cerita dalam rumah + zoom masuk kulit 3D), `YouDate5` (skrip berbabak pengguna: rumah malam → tiub terbelah → kafe), `Kem3D` (ujian). Spesifikasi penuh: `style5.md`; templat: `templates/style5/`.
- **Style 7** (rujukan: iklan 3D makro perubatan realistik): render 3D realistik gaya medical (keratan rentas berlabel, makro mineral macam mikroskop, zarah/kristal, buih), potongan terus setiap 1.5–3s dengan kamera sentiasa bergerak, teks Inter putih bersih (kapsyen huruf ayat, label atas, pill nama, garis penunjuk, disclaimer kecil), tiada stiker/emoji. Spesifikasi: `style7.md`; templat: `templates/style7/ui7.tsx`.
- **Style 6** (rujukan: animasi siluet + infografik): latar biru gelap malam, siluet hitam berkopiah, aksen emas, kapsyen atas Anton dengan kata kunci teks emas (tiada blok kuning) + italik serif emas, drift kamera + crossfade tanpa potongan, watermark di bawah. Contoh: `Tadabbur6`. Spesifikasi: `style6.md`; templat: `templates/style6/`.
- Pengguna tak sebut gaya → tanya, atau guna gaya video terakhir yang dia minta.
- Aliran kerja (Drive → kaji rujukan → transkrip → mockup → "render") sama untuk kedua-dua gaya. Kedua-dua gaya jana kapsyen dengan `captions.py` → `phrases.py` (frasa + kata kunci).
- Watermark di tengah bawah dah jadi kebiasaan pengguna — pasang secara lalai melainkan dia kata tidak. Handle ikut video: `@adamfitri3_` (Kucing, Lipas), `@pelikwehhh` dengan transparency 40% = opacity 0.6 (Nyamuk), `@oyster_crabb` di atas (Pucuk, Bedak & Lotion — Style 2; Serum — Style 1 + watak gambar pengguna, `src/s1/art-serum.tsx` Char dengan pinggir bawah pudar, pencerita hoodie hijau + produk, opacity 0.92 di atas; terkini untuk Style 2), `@pelikwehhh` atas kapsyen (Kangaroo, Kapibara, Platipus, Udang — Style 1, terkini) (Pucuk: gambar produk putih atas latar putih → potong dengan `scripts/cutout_white_edge.py` (tepi/edge + fill holes + trim ikut garis tapak botol; ubah julat baris 1300–1372 ikut gambar), bukan flood-fill — flood-fill/cutoff rata potong bawah botol). Jika tak disebut, guna yang terakhir dan sebut dalam balasan.

Projek Remotion yang lengkap ada dalam repo ini (`src/`, `public/`, `scripts/stills.mjs`).
Setiap video = satu komposisi sendiri (jangan tulis ganti video lama). Untuk video baharu: buat `src/<Nama>.tsx` + `src/captions-<nama>.json` + `public/<nama>/voice.mp3`, daftar dalam `src/Root.tsx` (`<Composition id=... defaultProps={{watermark, watermarkOpacity}} />`).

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
4. **Gambar produk.** Packshot berlatar putih: `cutout.py` (flood-fill) untuk produk berwarna; produk PUTIH atas latar putih → `cutout_white_edge.py`. Packshot ada BAYANG kelabu lembut (cth. dua compact bertindih) → `cutout_shadow.py in.png out.png 16 110` (buang semua piksel kelabu/putih tak bersaturasi yang bersambung dengan tepi; naikkan/turunkan ambang ikut gambar). WAJIB semak atas latar gelap DAN berwarna — pengguna perasan sisa putih/bayang. Semak atas latar berwarna. Gambar foto biasa (bukan produk): Style 1 → `PhotoFit`.
5. **MOCKUP DULU.** Tulis babak, kemudian `node scripts/stills.mjs <CompId> <s1,s2,...>` (Style 1: 14 frame, Style 2: 16 frame; satu per babak, pilih saat bila semua elemen babak dah muncul) → `mockup/<CompId>/beatNN.jpg`; gabung:
   `cd mockup/<CompId> && ffmpeg -y -i beat%02d.jpg -vf "scale=360:-1,tile=6x2:padding=12:color=0xDDD6C6" storyboard.jpg`.
   Baca storyboard, betulkan elemen bertindih, hantar dengan SendUserFile + jadual babak. **Jangan render penuh sebelum pengguna kata "render".**
6. **Render:** `npx remotion render <CompId> out/<nama>.mp4 --concurrency=4 --crf=18` (background). Semak ffprobe, contact sheet `fps=1/5`, `volumedetect`. Salin ke `render/<nama>.mp4`, commit, push, SendUserFile.

## Style 1 — sinematik "3D explainer" (rujukan `Style 1` dalam folder Rujukan, ganti Style 1 doodle lama)

Contoh: komposisi `Kangaroo`, `Kapibara` & `Platipus` (gambar haiwan pengguna dianimasi: `src/s1/art-platipus.tsx`), (`src/Kangaroo.tsx`, `src/Kapibara.tsx`, `src/captions-kangaroo.json`, `public/kangaroo/`, storyboard `mockup/Kangaroo/storyboard.jpg`).
Komponen: `src/s1/ui1.tsx` (World, Shot, PhotoFit, PhotoBg, Caption1, Handle1, TopLabel, Bubble, Pop, Grade, ramp) + `src/s1/art-<topik>.tsx` (ilustrasi berlorek topik, cth. `art-kangaroo.tsx`).

- **Tiada pencerita.** Setiap babak = satu "syot kamera" penuh skrin (`Shot from/to`): masuk dengan whip-zoom (skala + motion blur ~0.28s), kemudian kamera terus tolak masuk perlahan (`push`), boleh `pan`/`rise`/`tilt`. Potongan laju, satu idea satu syot.
- **Dunia 2.5D** (`World`): langit kecerunan (`day|sunset|dawn|night`), matahari bercahaya, awan bergerak, dua lapis bukit, lantai perspektif (CSS `rotateX`) yang bergerak ke arah kamera (`speed` px/s — laju untuk aksi, perlahan untuk penerangan), `ground: outback|grass`. Vignette + grain (`Grade`).
  Rujukan asal guna render 3D realistik; Remotion tak boleh hasilkan itu tanpa aset 3D, jadi kita tiru BAHASA KAMERA + susun atur teks. Jika pengguna beri gambar/klip sebenar, guna itu (lebih dekat dengan rujukan).
- **Gambar sebenar** dari Bahan: gambar landskap → `PhotoFit` (latar kabur + gambar penuh lebar, push perlahan; `ox` = titik fokus). Jangan crop `cover` sampai subjek hilang.
- **Ilustrasi** berlorek separa-realistik (kecerunan + garis gelap nipis 2.5–3px), bukan kartun garis tebal. Zon visual y≈450–1240.
- **TIADA label/teks di atas** (pilihan pengguna) — jangan guna `TopLabel`. Semua teks hanya kapsyen di bawah.
- **Kapsyen** (`Caption1`, y=1340, BAWAH sahaja): fon sama macam Style 2 — Montserrat 800 80px putih + SATU kata kunci DM Serif Display italik 104px kuning `#FFD84A`, stroke gelap `#1F2033` 8–10px, huruf biasa (bukan huruf besar), frasa ≤4 perkataan (jana dengan `phrases.py`).
- **Watermark** (`Handle1`, y=1262): rupa sama macam Style 2 (`Handle`: Montserrat 800 40px putih, bayang lembut, opacity 0.92), diletak betul-betul DI ATAS kapsyen. Prop `watermark`/`watermarkOpacity` dalam `Root.tsx`.
- Prop tambahan: `Bubble` (gelembung cakap putih), `GlowArrow` (anak panah bercahaya), `NoSign`, `MediaBadge` pause/play, `ScaleG` (penimbang digital), `CommentCard`, `VsBadge`.
- Penutup soalan/CTA: kad komen + anak panah ke bawah.
- Storyboard: 14 frame `tile=7x2`, `scale=300:-1`, padding gelap `0x111111`.
- Video Style 1 lama (`GraceGlow`, `Kucing`, `src/ui.tsx`, `src/art*.tsx`) kekal dalam repo sebagai arkib sahaja — JANGAN guna gaya doodle kertas itu lagi untuk "style 1".

## Nota teknikal

- Browser: `remotion.config.ts` & `scripts/stills.mjs` guna `/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` jika wujud.
- Fon dari `@fontsource/{montserrat,dm-serif-display,anton}` (+ kalam/poppins/inter untuk arkib); `Root.tsx` tunggu `document.fonts.load` dengan `delayRender`.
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
- Pengguna mungkin minta tukar watak gambar ke pencerita hoodie hijau asal (`Narrator`) walaupun watak ada dalam Bahan (Bedak). Tanya/ikut permintaan; jangan anggap watak gambar wajib.
- Watermark di ATAS (pilihan pengguna untuk Nyamuk, elak bertindih dengan watak): `Handle pos="top"` (y=40, bawah bar progres). Guna atas sebagai lalai untuk watak gambar.
- Pembetulan transkrip yang tukar bilangan perkataan (cth. "Kau orang"→"Korang", "mengesankaban"→"mengesan karbon") mesti dibuat terus dalam `voice.json` (pecah/gabung entri `words`) SEBELUM `captions.py` + `phrases.py`.
- Salah dengar biasa (nyamuk): penafasan→pernafasan, seikun/seikul→seekor, pembiarkan→pembiakan, dengan bunyi→dengar bunyi, Coba→Cuba.

## Gaya 3 — bilik kartun rata + watak utama + doktor penjuru (rujukan `Style 3`)

Guna bila pengguna minta "style 3". Contoh: komposisi `Magnesium` (`src/Magnesium.tsx`, `src/captions-magnesium.json` (terus dari `captions.py`, bukan `phrases.py`), `public/magnesium/voice.mp3`, `render/magnesium-nhf.mp4`).
Komponen dalam `src/s3/`: `ui3.tsx` (Room, Scene3, Pop3, Pill, Badge, Caption3, Handle3), `Cast.tsx` (Aiman — watak utama; Doktor — pencerita penjuru, rekaan sendiri), `art-mg.tsx` (prop topik).

- **Bilik penuh skrin** rata warna pastel, garis lantai y=1240 (`Room kind`: bath / gym / office / clinic / kitchen / bedroom / bedroomDay / store). Potongan terus setiap babak dengan zoom kecil (`Scene3`).
- **Watak utama** berdiri di tengah, kaki atas garis lantai (`Aiman`: expr normal|worried|angry|shock|happy|sleep|grin, pose down|head|up|wave|point|hold|eat|cross, `shirt` warna / `null` = tak berbaju + `marks`, `belly`, `steam`, `red`). Baju biru = sebelum, hijau = selepas produk.
- **Doktor pencerita** sentiasa di penjuru kanan bawah (left 680, top 1470, w 380), tangan melambai, mulut ikut suara. Rujukan guna figura mainan berjenama — JANGAN tiru; guna `Doktor` kita.
- **Kapsyen** satu perkataan sahaja, Montserrat 900 putih bergaris gelap, y=1360; kata kunci hijau (positif) / merah (negatif) ikut set `GOOD` / `BAD` dalam fail video.
- **Label** pil bulat kecil (`Pill` green/red/navy/white) di dinding; **ikon bulat** kiri bawah (x 60, y 1040) dengan label navy (`Badge` + `Icon`).
- Watermark kecil atas tengah (`Handle3`, y=60).
- Variasi Magnesium (permintaan pengguna): intro tiru babak pembukaan rujukan dengan watak patung bersendi lukisan kita (`MannequinBack`, `Aiman look="mannequin"`), selepas intro guna Aiman pengguna (gambar `public/magnesium/aiman.png` untuk pose panik + SVG `Aiman` rambut kerinting baju pink untuk pose lain), presenter = gambar katak pengguna di penjuru kanan bawah (ganti `Doktor`), produk = foto sebenar. Babak tidur = kamera dari atas (`SleepTop`) supaya tak nampak tidur berdiri.
- Storyboard gaya 3: 22 frame, `tile=11x2`, `scale=300:-1`.

## Gaya 5 — stickman 2D dalam dunia 3D (three.js)

Guna bila pengguna minta "style 5". **Baca `style5.md` dulu** (analisis editing penuh: pacing, kamera, animasi watak, VFX, kapsyen, teknikal, aliran kerja).
Templat: `templates/style5/YouDate5.example.tsx` (contoh terkini, ikut bahagian 11 style5.md; `cafe5.tsx` kafe, `tube5.tsx` tiub terbelah), `templates/style5/YouAcne5.example.tsx` (contoh terkini — kamera ikut emosi, lighting dramatik, exploded view kulit, label minimum; ikut bahagian 10 style5.md), `templates/style5/house5.tsx` (rumah dalaman), `templates/style5/skin5.tsx` (makro kulit), `templates/style5/world5.tsx` (dunia 3D + persekitaran masa + post sinematik + tumbuhan/khemah/kereta/prop), `templates/style5/Stickman.tsx` (watak + barang dipegang) dan `templates/style5/GoSmell5.example.tsx` (komposisi penuh: `SHOTS`, `Placed`, `Tag`, kapsyen, SFX + bunyi latar). Ujian asal: `templates/style5/kem3d-test/`. Contoh dalam repo: `src/GoSmell5.tsx`, `src/YouAcne5.tsx`, `render/gosmell5-camping.mp4`, `render/youacne5-serum.mp4`, `src/YouDate5.tsx`, `render/youdate5-serum.mp4`.

- Watak stickman ialah rekaan KITA — jangan salin watak spesifik dalam rujukan.
- Kamera setiap shot bergerak; buka scene/tukar lokasi dengan satu drone shot tanpa putus (pengguna tak suka lompat terus dari drone ke watak); cut terus 2–4s untuk dialog.
- Kapsyen 1–2 perkataan, Montserrat 800 putih garis hitam nipis, y≈1300, tiada pop.
- Render CPU (SwiftShader): ~2.5 min / 10s → render penuh di background.
- Storyboard gaya 5: 16 frame, `tile=8x2`, `scale=270:-1`.


## Gaya 6 — animasi siluet malam

Guna bila pengguna minta "style 6". **Baca `style6.md` dulu.** Templat: `templates/style6/ui6.tsx` + `templates/style6/Tadabbur6.example.tsx`. Contoh dalam repo: `src/Tadabbur6.tsx`, `render/tadabbur6.mp4`.

## Sumber sound effect (pilihan pengguna)
Bila video perlukan SFX yang tiada dalam fail pengguna, cari di dua laman ini dahulu:
- **Myinstants**: https://www.myinstants.com/en/index/us/ — bunyi meme/reaksi pendek (pop, boing, dramatik, lucu). Fail MP3 di `https://www.myinstants.com/media/sounds/<nama>.mp3`.
- **Mixkit**: https://mixkit.co/free-sound-effects/ — SFX percuma kualiti tinggi (whoosh, impact, UI, ambience). Fail di `https://assets.mixkit.co/...`. Ikut lesen Mixkit (percuma untuk video).
Hos yang perlu dibenarkan dalam environment: `www.myinstants.com`, `mixkit.co`, `assets.mixkit.co`.
Cara: cari ikut aksi dalam babak → muat turun ke `public/<video>/sfx/` → semak durasi + kekuatan (`volumedetect`) → guna sedikit sahaja, jangan pada pertukaran babak, drone sekali setiap drone shot. Senaraikan SFX yang dipilih (nama + saat) dalam balasan supaya pengguna boleh tukar.

## Style 7 — explainer 3D realistik makro perubatan
Guna bila pengguna minta "style 7". **Baca `style7.md` dulu.** Templat: `templates/style7/ui7.tsx` (salin ke `src/s7/ui7.tsx`). Untuk 3D, guna semula enjin Style 5 (`src/s5/world5.tsx`: ThreeCanvas, Post DOF/bloom/grade, `camPath`) tetapi bahan realistik dan tanpa stickman. Babak orang dan produk dalam tangan perlukan klip/gambar pengguna sendiri. Set 3D sedia ada (gigi/gusi, berus, keratan rentas, makro enamel, produk, b-roll teh ais/picit gel/sinki): `templates/style7/med7.tsx`; contoh penuh `templates/style7/Ritta7.example.tsx` (`render/ritta7-sp68.mp4`). Baca bahagian "Pelajaran dari video pertama" dalam `style7.md`.
