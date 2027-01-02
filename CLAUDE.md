# Aliran kerja video

- Video baru: storyboard/still dulu, lepas tu preview separuh saiz (`--scale 0.5`) SAHAJA.
- JANGAN render penuh sampai pengguna sendiri tulis "render". "Render terus" = langkau preview.
- Skrip baru yang datang tanpa perkataan "render" tetap bermaksud: preview dulu.

# Susun atur & peraturan video (wajib untuk setiap video baru)

## 1. Zon selamat skrin (9:16, 1080×1920)
- Atas 0–14% (y 0–269): tajuk dan @handle SAHAJA.
- Tengah 14–72% (y 269–1382): aksi watak, visual utama, produk sebenar.
- Bawah 72–90% (y 1382–1728): subtitle SAHAJA. Tiada botol, pill atau tag watak di sini.
- Footer 90–100% (y 1728–1920): nota kepatuhan halus "Kosmetik, bukan ubat · Kesan berbeza bagi setiap individu".
- Zoom/gerakan kamera tak boleh tolak elemen keluar dari zon dia (semak still).

## 2. Anti-overlap
- Cop (MITOS, FAKTA, SOLUSI KEMAS) duduk DI BAWAH tajuk, atau guna coretan merah. Jangan tutup teks tajuk.
- Pill/badge (SEMUA 100ML, NATURAL EXTRACT, ALCOHOL FREE…) tak boleh duduk atas nozzle, penutup atau nama varian bawah botol.
- Leader line mesti tuju tepat ke label pada botol atau titik anatomi yang disebut.
- End card / penutup (contoh 5 botol): buang semua tag sementara (nama watak, lokasi macam TINGKAT 2) supaya skrin bersih.
- Produk 2–5 varian: setiap nama varian ada jarak sekurang-kurangnya 20px di bawah botol.

## 3. Pacing & fokus
- Durasi sasaran 50–90 saat (maksimum 90). Jangan potong cerita sampai terlalu pendek: setiap fasa (hook, punca/fakta, demo/solusi, bukti sosial, CTA) mesti cukup padat tanpa meleret.
- Fokus 2–3 kelebihan / bahan bintang sahaja.
- Jangan sebut harga RM tepat kecuali diminta.
- Bila tulis skrip: beri Skrip VO dengan emotion tag + Arahan Scene-by-Scene dalam blok copy-paste bersih (tiada jadual Markdown).

## 4. Voice & rentak (hyper, gaya @cherry.timun)
- Suara hyper, bertenaga, laju, ekspresif: macam kawan teruja kongsi fakta mengejut, BUKAN pembaca berita / iklan skema.
- Zero dead air: jarak antara ayat rapat (≈0.1 s, bukan 0.25 s).
- Kata kunci ditekan dengan lonjakan intonasi ("BUKAN!", "SATU JE!", "LAGI TERUK!"): tulis dalam skrip dengan huruf besar + tanda seru.
- Setiap bahagian skrip ada emotion tag berbeza: [excited], [curious], [punchy], [shocked], [confident], [playful].

## 5. Pergerakan kamera (padu, tak statik)
- Satu sudut kamera tak boleh diam lebih 3–4 saat.
- Setiap babak wajib ada gerakan dinamik:
  - crash-zoom / snap zoom pada hook dan momen "aha!" / kata kunci;
  - whip pan atau transisi laju bila tukar masalah → solusi atau dunia sebenar → zoom mikro;
  - slow push-in masa terang fakta;
  - angle shift (depan → tepi → close-up makro → tarik keluar);
  - micro-shake halus bila cop besar keluar (MITOS / SALAH / AMARAN).
- Rig sedia ada: `HyperCam` + `SpeedLines` dalam `src/ice/kit.tsx` (snap-zoom tiap 1.6 s, punch-in kata kunci, handheld shake, whip-in).
- Semua gerakan tetap patuh zon selamat & anti-overlap: tajuk, label botol, nama varian, subtitle mesti kekal dalam zon. Semak still selepas tambah kamera.
