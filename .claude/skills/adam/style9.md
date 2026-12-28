# Style 9 — Pop-Art Visual Metaphor Explainer (2D bold-ink, metafora harian Malaysia)

Sumber: skill `popart-visual-metaphor-explainer` yang dipasang pengguna (`.claude/skills/popart-visual-metaphor-explainer/SKILL.md`). **Baca fail tu dulu** — formula, senarai metafora, rentak potongan dan SFX ada di situ. Fail ini = nota buat dalam Remotion repo ini + peraturan kita.

## Formula ringkas (60–65s)
| Masa | Babak |
|---|---|
| 0:00–0:05 | Hook bencana: produk gagal depan cermin, reaksi lucu ("Kenapa bergulung?!") |
| 0:06–0:07 | Janji: watak angkat paddle ✓ hijau & ✗ merah — "BOLEH & JANGAN" |
| 0:08–0:43 | 3 peraturan emas (#1–#3), setiap claim = satu metafora visual harian Malaysia + kanta pembesar semak bahan |
| 0:44–0:55 | Hero produk: PNG produk sebenar dalam dunia kartun + buih, callback metafora, timer pendek, cara guna |
| 0:56–1:02 | Bukti sosial (data sebenar sahaja) + CTA beg kuning |

## Visual
- Garis dakwat hitam tebal (6–9px), warna rata cel terang, latar pop/pastel penuh yang bertukar setiap 1.5–3s (corak halftone/dots, sunburst, grid). Tiada grade golden; rata & terang.
- **Watak: rekaan kita sendiri.** JANGAN salin `Elly` (rambut pink twin-tail, cermin mata bulat, sweater biru) atau watak/nama rujukan. Reka watak baharu ikut skrip (nama dari skrip pengguna), ekspresi melampau (panik, kenyit, terkejut), pose terus ke kamera.
- Setiap konsep teknikal → satu gag visual harian Malaysia (tikar bergulung, telur goreng atas dahi berminyak, roti kering vs roti mentega, mesin air pasar malam, pelamin "jodoh", gunung krim dengan pendaki bendera merah, teh tarik mamak "tepuk jangan tarik"). Reka metafora baharu yang sesuai dengan produk; boleh guna semula idea dari senarai.
- Gerak: pop/boing spring, squash & stretch, goncang kecil pada panik, zoom-punch, whip-cut. Kamera rata 2D (scale/translate/rotate), bukan 3D — kecuali hero produk ringkas jika sesuai.
- Pencahayaan: walaupun rata, bayang keras satu arah yang konsisten (drop-shadow offset sama untuk semua elemen dalam satu babak), highlight putih pada objek berkilat.

## UI
- Badge pil di atas tengah (✓ / ✗ / `1. Jangan skip pelembap` / nama bahan), Montserrat 900, garis hitam tebal + bayang keras.
- Kapsyen: Montserrat 800/900 putih garis hitam tebal, tengah-bawah (atas y≈1550).
- Watermark pengguna di atas (terkini `@oyster_crabb`, opacity 0.92).
- Produk: PNG potongan sebenar dari pengguna (`cutout.py`), garis/bayang padan gaya.

## Peraturan wajib (dari pengguna)
- Rating / jumlah terjual / ulasan pembeli **hanya data sebenar** yang pengguna beri (screenshot). Jangan reka. Tiada data → buang babak bukti sosial atau ganti dengan ringkasan manfaat yang VO sebut.
- "TENGAH SALE!" hanya jika pengguna sahkan ada sale.
- Peraturan #1–#3 mesti nasihat umum yang betul; claim produk hanya yang VO/pek sebut.
- Tiru gaya sahaja, bukan aset/watak rujukan; tiada watermark TikTok.
- SFX jarang (pop/ding pada badge penting, boing pada gag utama) — guna SFX pengguna (`public/alltou/sfx1–4`); tiada SFX pada transisi biasa.
- Aliran kerja sama: VO ElevenLabs (suara ikut `voices.md`) → transkrip → storyboard/preview → render bila pengguna kata "Render" → re-encode crf 22 ke `render/`.
- Kod dalam folder sendiri `src/p9/` (jangan tulis ganti folder gaya lain).

## Nota v2 (Aztk9 — maklum balas pengguna)
- Pengguna mahu **latar tempat Malaysia yang terperinci**, bukan corak abstrak. Set dalam `src/p9/sets9.tsx`: `Vanity9` (bilik solek, cermin bermentol, cahaya tingkap kiri), `Cafe9`, `Pasar9` (pasar malam, air balang, lampu tali), `Shop9` (kaunter kecantikan/farmasi, `spot` untuk hero), `Street9` (kedai lot tengah hari).
- Watak gaya **komik/anime pop** (`src/p9/Aina9.tsx`) dengan tangan sebenar yang memegang prop. Prop dilukis antara tapak tangan dan jari supaya botol duduk dalam genggaman. Pose: holdBottle, holdPoint, pump, spread, clasp, paddles, roller, phone, pointDown, thumbs.
- Elak shot statik penuh skrin (cth. stopwatch). Watak bereaksi dengan prop kecil di sisi.
- "BOLEH/JANGAN": zoom kamera ke paddle ✓ semasa "boleh", ke ✗ semasa "jangan".
- Bukti sosial: screenshot listing kedai pengguna + baris rating dibesarkan dengan kotak kuning + VO "dah X ribu terjual".
