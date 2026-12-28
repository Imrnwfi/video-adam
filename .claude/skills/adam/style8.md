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
- Watak 2D cel-shaded (garis dakwat gelap, mata ekspresif, baju kurung / tudung krim, gelang emas halus). **Watak rekaan kita sendiri** — jangan salin watak/nama dari rujukan (`Nisa` = contoh rujukan; guna nama dari skrip pengguna). Komponen dalam `src/g8/` (`ui8.tsx`, `Farah.tsx`, `sets8.tsx`) — `src/s8/` ialah video lain (Puting8), jangan sentuh (corak macam `src/s5/Chibi.tsx`, tapi proporsi anime/komik, bukan chibi).
- Tekstur: grain/halftone halus, habuk/kilauan terapung, cahaya matahari/bokeh dari tingkap, prop Malaysia (ketupat, monstera, nasi lemak, bidai kayu). Ikut peraturan cahaya pengguna: sumber cahaya mesti nampak/bermotivasi (tingkap/lampu), bayang lembut.
- Parallax: latar berlapis (daun depan, watak tengah, tingkap/langit belakang) dengan push-in perlahan; tukar sudut/framing setiap 2–3s.
- Hero produk: boleh guna enjin 3D Style 5 (`src/s5/world5.tsx`, podium kaca/emas, `Tube3D`/`Pack3D` dari foto produk sebenar) — ringkas.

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
