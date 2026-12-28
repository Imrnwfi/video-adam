# Style 8 — Golden Listicle Hybrid (2D komik/anime + live-action, listicle 7 item)

Sumber: skill `golden-listicle-hybrid` yang dipasang pengguna (`.claude/skills/golden-listicle-hybrid/SKILL.md` + `references/scene-template.md`). **Baca kedua-dua fail tu dulu** — formula babak, HUD, pacing dan kamera semuanya di situ. Fail ini cuma nota cara buat dalam Remotion repo ini + peraturan kita.

## Formula ringkas (50–55s)
| Masa | Babak |
|---|---|
| 0:00–0:06 | Hook + soalan relatable, watak 2D dalam set Malaysia hangat, tajuk `7 [TOPIK] [TEMPOH]` |
| 0:07–0:08 | Open loop: kotak dibuka, produk #7 kabur ("Nombor tujuh ada dalam kotak ni!") |
| 0:09–0:30 | Tabiat #1–#6 (~3.5s setiap satu), berlian progres maju 1→6, satu prop insert setiap tabiat |
| 0:31–0:32 | Callback: watak pegang kotak bertanda `7` |
| 0:33–0:42 | Produk #7: nyahkabur → hero podium emas berkilat → demo (sembur/tekstur/sapu) |
| 0:43–0:47 | Bukti sosial (HANYA data sebenar dari pengguna) |
| 0:48–0:51 | Balik ke watak + produk, CTA soalan + beg kuning |

## Visual
- Palet: golden-hour / sepia-krim / hijau hutan untuk babak cerita; tukar ke siang cerah untuk babak produk/demo.
- Watak 2D cel-shaded **dewasa & refined** (BUKAN chibi/stiker — pengguna tolak Farah chibi): guna `src/g8/Hawa.tsx` (lalai). Nama watak ikut skrip; tukar warna tudung/baju dengan prop `tudung`/`baju`, makcik = `aunty`. **Watak rekaan kita sendiri** — jangan salin watak/nama dari rujukan. `src/g8/Farah.tsx` = versi lama chibi (Glow8) — jangan guna untuk video baru. `src/s8/` ialah video lain (Puting8), jangan sentuh.
- Tekstur: grain/halftone halus, habuk/kilauan terapung, cahaya matahari/bokeh dari tingkap, prop Malaysia (ketupat, monstera, nasi lemak, bidai kayu). Ikut peraturan cahaya pengguna: sumber cahaya mesti nampak/bermotivasi (tingkap/lampu), bayang lembut.
- Parallax: latar berlapis (daun depan, watak tengah, tingkap/langit belakang) dengan push-in perlahan; tukar sudut/framing setiap 2–3s.
- Hero produk: boleh guna enjin 3D Style 5 (`src/s5/world5.tsx`, podium kaca/emas, `Tube3D`/`Pack3D` dari foto produk sebenar) — ringkas.

## Versi diluluskan: Hawa8 (`render/hawa8-7-tabiat-jerawat.mp4`) — IKUT INI
Contoh penuh: `src/Hawa8.tsx` (salinan `templates/style8/Hawa8.example.tsx`). Komponen: `src/g8/Hawa.tsx`, `setsH.tsx`, `fx3d.tsx`, `tube8.tsx`, `ui8.tsx`, `sets8.tsx` (salinan dalam `templates/style8/`).

**Watak `Hawa`** (artboard 500×700 pinggang ke atas): proporsi dewasa, muka bujur dagu runcing, mata almond iris berlapis + 2 highlight, kening tirus, hidung garis bayang, bibir dua tona, blush garis anime; tudung bawal dengan lipatan, pin bawah dagu, highlight; baju kurung dengan lipatan. Lengan IK 2-tulang (siku bengkok betul) + tangan berjari. Prop: `expr` (neutral/smile/grin/wink/shock/bliss/curious/worry/closed), `poses` (down/wave/point/pointDown/hold/holdUp/cheek/pick/pat/chin/drink/phone/phoneEar/wipe), `prop` (phone/phoneEar/glass/bottle/tube[foto produk sebenar]/box7/boxOpen/bag/cloth), `turn` (−0.6..0.6 pusingan 3/4), `look`, `spots`, `marks`, `foam`, `belt`, `aunty`. Letak dengan wrapper `H` (x,y,w,flip). Saiz: medium w≈1000 (x 40, y 520); close-up w≈1500 (x −210, y 260); ECU muka w≈2200–2600.

**Setiap tabiat = lokasi + sudut kamera BERBEZA** (pengguna komplen latar/pose berulang). Set dalam `setsH.tsx`: `CarOutside`+`CarCabin`+`CarDash` (dalam kereta, pemandangan bergerak), `BathWall` (+cermin & mentol / tingkap) + `MirrorGlass` + `HeadBack` (over-the-shoulder cermin), `SinkFront` (sinki + paip), `BedTop` + `ArmsTop` (katil malam dari atas, tangan tukar sarung bantal), `TableTop` (meja makan overhead), `Park` (jalan kaki di taman), `CamUI` (POV kamera telefon + shutter). Campur dengan `sets8.tsx` (LivingRoom, Kampung, MorningRoom). Selang-seli medium / close-up / ECU / overhead / insert tangan.

**Kotak misteri** = 3D fotografik (`Box3D` dalam Hawa8: kotak kadbod atas meja kayu, penutup terbuka, tisu, tiub 3D dari siluet pek sebenar `YouTube3D`, DOF). Hero #7 = podium emas 3D (`Hero3D`). Tekstur 3D muat di LUAR canvas (`useYouTex`).

**Stack render (wajib, pengguna minta semua):**
- 3D (`fx3d.tsx` + `Post` dalam `src/s5/world5.tsx` dengan `ao`/`bloom`): procedural fbm noise → peta warna/**bump**/**roughness** (kayu, kadbod, logam berus, lantai, dinding); **SSAO** dari depth (dalam pass DOF — GTAOPass keluar hitam, jangan guna; pass berasingan yang tulis ke rt ber-depthTexture pun hitam); `ContactAO` decal; **bayang directional** VSM; **SSS** + **fresnel rim** (`rimSSS`) pada tiub/daun/tisu/kadbod; **planar reflection** (`ReflectFloor` = Reflector bawah lantai separa lutsinar); **fog**; **bloom** emissive (tingkap & kilauan `toneMapped={false}` warna >1); **ACES** tone mapping.
- 2D: penapis SVG `#h8post` pada lapisan babak = **bloom** (threshold → blur → tambah) + lengkung **ACES** (50% campur identiti, exposure 0.8 dinormalkan); `Surface` = fbm noise → feDiffuseLighting (**bump**) + feSpecularLighting × noise kasar (**roughness**), overlay 0.24; **fog jarak** via `FogCtx` (lapisan d<0.6 berkabus, malam biru); dalam Hawa: **rim fresnel** sebelah cahaya (muka, tudung, bahu), **SSS** jalur merah di sempadan bayang kulit, **AO** lembut (bingkai tudung/muka, bawah dagu, tudung atas baju), bayang jatuh ikut arah cahaya. HUD/kapsyen/watermark DI LUAR penapis.

**Pelajaran:** chip label jangan bertindih kapsyen (y≤~1250 bila kapsyen di 1400; semak frame bila chip paling banyak). Ramuan atas skrin ikut VO (cth. "4D CENTELLA" walaupun pek tulis 3D — tanya pengguna dulu bila beza). Grid gambar mingguan guna watak sendiri (`HawaGrid`), letak kad dengan posisi absolute (flex + Pop8 tersusun menegak).

## HUD tetap (`src/g8/ui8.tsx`)
- **Tajuk atas**: serif emas/krim HURUF BESAR (`@fontsource/dm-serif-display`), tajuk utama atau nama tabiat aktif.
- **Bar progres berlian** bawah tajuk: `1 — 2 — 3 — 4 — 5 — 6 — 7`, nombor aktif dalam berlian merah/burgundy berputar 45° yang bersinar; maju tepat pada perkataan nombor dalam VO (SFX tick ringan).
- **Kapsyen**: sans-serif tebal putih (Montserrat 800) dengan garis/bayang hitam nipis, tengah-bawah (atas y≈1550, elak UI TikTok).
- **Micro-text pematuhan** kecil kiri bawah: `Keputusan individu mungkin berbeza-beza` (iklan produk kesihatan/kecantikan sahaja).
- Watermark pengguna di atas (terkini `@oyster_crabb`, opacity 0.92) — letak supaya tak bertindih dengan tajuk (cth. sangat atas, kecil).

## Live-action
- Babak "live-action" (unboxing, sembur pada tangan, sapu muka, review) **perlukan klip/foto sebenar pengguna** dari Bahan. Jangan jana orang "sebenar" palsu.
- Tiada klip → ganti dengan foto produk sebenar (Ken Burns, kabur→jelas untuk tease #7) atau demo 3D/2D yang jelas ilustrasi, dan beritahu pengguna.

## Peraturan wajib (dari pengguna)
- **Jangan reka** jumlah terjual, rating, bilangan ulasan atau screenshot ulasan. Babak bukti sosial hanya jika pengguna beri angka/screenshot sebenar dan VO menyebutnya; kalau tiada, ganti dengan ringkasan manfaat yang VO sebut.
- Tabiat #1–#6 mesti nasihat umum yang selamat dan tak menjual.
- Tiru gaya sahaja, bukan aset rujukan; tiada watermark TikTok.
- SFX jarang (tick progres, shutter pada babak selfie, pssht sembur, chime kecil) — guna SFX pengguna (`public/alltou/sfx1–4`) bila ada; tiada SFX pada transisi biasa.
- Aliran kerja sama: VO (ElevenLabs, suara ikut `voices.md`) → transkrip → storyboard/preview → render bila pengguna kata "Render" → re-encode crf 22 ke `render/`.
