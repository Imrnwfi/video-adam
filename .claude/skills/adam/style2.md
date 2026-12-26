# Style 2: explainer 3D ilustrasi hangat + kapsyen seleksi editor

Rujukan: video pengguna (snaptik_7722155238349622548, 58.4s, iklan dua ubat gigi, watak Shima & Halim).
Tiru **gaya sahaja**. Jangan salin produk, jenama, nama watak, muka, laporan ujian, angka atau ayat dalam rujukan.
Style 2 lama (kartun rata + watak pencerita, `Lipas`/`Nyamuk`/`Pucuk`) dah DIBUANG sebagai gaya. Kod `src/s2/` kekal untuk video lama sahaja.
Belum ada video contoh Style 2 baharu dalam repo. Video pertama nanti: tambah nama komposisi di sini.

## Rasa keseluruhan
- Ilustrasi 3D **separa realistik, lembut, hangat** (macam render gaya ilustrasi perubatan): bibir/mulut close-up, keratan rentas gigi berlabel (enamel, dentin, pulpa merah dengan saraf, gusi, tulang berliang), close-up "pentas enamel" (tiang putih bergerigi atas lapisan dentin kuning).
- Latar babak produk dan kehidupan harian: **suasana foto hangat dengan bokeh kuat** (tingkap bercahaya matahari dengan pokok, kedai kopi, meja makan kayu, meja kayu dengan kertas).
- Kebanyakan shot = imej/set hampir pegun dengan **push-in / pan perlahan (Ken Burns) + parallax sikit**, dan **zarah 3D bergerak di atas** (molekul, bola enzim, zarah bercahaya, bakteria, rantai molekul, garis glow).
- **Potongan terus setiap 2–3s**, tiada transisi berwarna. Kadang-kadang flash cahaya kecil pada pertukaran ke produk.
- "Pentas enamel" yang sama diguna semula untuk setiap bahan aktif (zarah jatuh / melekat / membentuk lapisan), jadi penonton faham konsep dengan cepat.

## Struktur cerita (masalah → penyelesaian, boleh berganda)
1. Hook: close-up mulut watak bernama buat sesuatu (gosok gigi 3x sehari) tapi masalah masih ada. Tag nama + fakta.
2. "Jom belah": potong ke keratan rentas, terangkan punca asas (dentin memang kuning).
3. Masalah 1 dengan babak harian (kopi): foto suasana, tekstur makro, kesan melekat dalam celah.
4. Produk 1: packshot atas latar suasana hangat + label pil warna produk. Bahan bekerja atas pentas enamel.
5. Masalah 2 + bahan (zarah ungu "lawan" kuning) + hasil pada mulut.
6. Watak 2 dengan masalah lain (gula → bakteria → asid → mineral larut).
7. Produk 2 + senarai bahan satu-satu atas pentas enamel (setiap bahan = satu label pil).
8. Bukti: dokumen ujian atas meja dengan satu ayat di-highlight kuning. **Hanya guna dokumen/angka sebenar yang pengguna beri.**
9. Penutup: split screen dua watak dengan produk masing-masing, amaran ("dah berlubang? jumpa doktor gigi"), dua produk + "TENGAH SALE SEKARANG" + "TEKAN BEG DI BAWAH" + chevron ⌄.

## Teks dan grafik
- **Kapsyen atas** (y≈320 pada 1920; 2 baris maksimum, tengah): Inter 500 ~52px.
  - Perkataan muncul satu-satu ikut VO: belum disebut = kelabu pudar (opacity ~0.45), dah disebut = putih.
  - **Kata kunci** (1 per frasa): Inter 700 putih dalam **kotak gelap navy lutsinar** (`rgba(20,30,60,0.75)`, radius 4, padding 4×10) dengan **garis biru 2px + 4 pemegang seleksi kecil** (bulatan/petak biru `#4D7CFF` di penjuru), macam teks dipilih dalam editor. Ini ciri utama gaya ni.
  - Bayang teks lembut supaya terbaca atas latar terang.
- **Label pil bawah** (y≈1540, tengah): Inter 800 HURUF BESAR ~30px, letter-spacing 1px, pil bucu penuh, warna ikut makna:
  - kuning `#F2B92B` (teks gelap): fakta warna/asal
  - ungu `#7B4BE0`, merah `#D8333F`, dsb.: ikut warna jenama produk
  - hijau `#1F9A6E`: hasil positif ("ENAMEL LAGI TAHAN ASID")
  - biru `#2E7BD6`: pH / neutral
  - gelap `#2A2622` (teks putih): masalah ("KESAN MELEKAT", "CELAH HALUS")
  - Pop-in 0.2s pada masa perkataan disebut.
- **Tag nama watak**: pil putih kecil (teks gelap, HURUF BESAR) bawah mulut, kadang-kadang tambah pil gelap kedua ("3X SEHARI").
- **Garis penunjuk**: garis putih nipis + titik + tag pil gelap kecil ("DENTIN", "PLAK").
- **Disclaimer**: Inter 500 ~22px, putih opacity 0.7, paling bawah (y≈1850): "Ilustrasi. Kesan berbeza bagi setiap individu." pada babak produk/bahan/kesan.
- **CTA**: pil merah besar "TEKAN BEG DI BAWAH" + chevron ⌄ beranimasi di bawahnya. Kekalkan atas y≈1550 jika pengguna minta (zon UI TikTok).
- Watermark: ikut pengguna (lalai `@oyster_crabb` atas, opacity 0.92).

## Watak
- Watak = close-up **mulut/bibir sahaja** (bibir merah jambu, gigi, kadang-kadang misai), tak perlu muka penuh. Buat watak rekaan sendiri dengan nama pengguna beri. Jangan salin Shima/Halim.
- Ekspresi lewat bentuk mulut: senyum lebar, terkejut ("Hah? Belah?!"), gigi kuning ↔ cerah.

## Cara buat dalam repo
- 3D: guna enjin Style 7 (`src/s5/world5.tsx` ThreeCanvas, `Post`, `camPath`; set dalam `templates/style7/med7.tsx` dan `src/s7/hair7.tsx`: keratan rentas, makro kulit, produk, latar `Bath`/bokeh) tetapi dengan:
  - grade lebih hangat dan tepu (bukan klinikal), bloom rendah 0–0.12 pada babak produk supaya teks produk tajam
  - pergerakan kamera lebih perlahan (push-in / pan), shot lebih pegun, zarah yang bergerak
- Latar foto suasana: guna gambar/klip pengguna jika ada. Jika tiada, buat set 3D kabur (tingkap bercahaya, meja kayu, bokeh) dengan DOF kuat. Jangan guna foto rujukan.
- Produk: PNG potongan sebenar dari Bahan pengguna, terapung perlahan, bayang lembut.
- Kapsyen: `captions.py` → `phrases.py` (frasa 2 baris + 1 kata kunci). Kotak seleksi dilukis dalam komponen UI (buat `src/s2v2/ui2.tsx` untuk video pertama, kemudian salin ke `templates/style2/`).
- SFX sikit sahaja (pop pada label penting, whoosh lembut ke produk, sparkle pada hasil). Tiada SFX pada setiap pertukaran babak.
- Storyboard: setiap 2s, `tile=11x3`, `scale=180:-1`.
- Pacing VO: berterusan, jeda pendek sahaja. Aras audio rujukan lebih kuat (~-17 dB purata); normalkan VO sekitar -18 hingga -20 dB.
