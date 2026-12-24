# Style 7 — explainer 3D realistik "makro perubatan" (bersih, klinikal)

Rujukan: video pengguna (snaptik_7722432573783149844, 60.5s, iklan ubat gigi). **Tiru gaya sahaja.** Jangan salin produk, nama watak, muka, footage tangan atau kad kedai rujukan.
Templat: `templates/style7/ui7.tsx` → salin ke `src/s7/ui7.tsx` (Caption7, TopLabel7, Pill7, Callout7, Disclaimer7, ShopCard7, Grade7, push).
Belum ada video contoh Style 7 dalam repo. Video pertama nanti: tambah nama komposisi di sini.

## Rasa keseluruhan
- Animasi 3D gaya "medical render" realistik: gigi, gusi, keratan rentas lapisan (enamel → dentin → pulpa), permukaan mineral dalam makro (macam SEM), zarah/kristal terapung, berus gigi dan buih.
- Struktur cerita: hook masalah pada watak bernama → kenapa (keratan rentas berlabel) → makro punca (mineral tercabut, lubang halus, kesan kopi melekat) → babak hidup harian (minum kopi, teh ais, ngilu) → "berus biasa cuma gosok permukaan" → bahan aktif (kristal yang sama dengan enamel, isi celah calar) → produk sebenar dalam tangan + kad info → CTA.
- **Potongan terus setiap 1.5–3s** (34 potongan dalam 60s). Tiada transisi berwarna. Setiap shot **sentiasa bergerak**: push-in perlahan, dolly tepi, atau kamera ikut objek. Tiada frame statik.
- Kedalaman medan cetek (DOF kuat), latar kabur hangat (bokeh dapur/kedai), cahaya studio lembut + rim light, permukaan basah berkilat (clearcoat).
- Palet ikut subjek: gusi merah jambu `#E58A8A`/`#C44B55`, gigi gading `#F2E6C8`→kuning `#E2C46A`, enamel putih kebiruan, mineral kelabu `#9A9A9A` (makro hitam-putih macam mikroskop), kopi `#5A3420`, bahan aktif putih/hijau toska `#3FB7A8`.

## Teks (semua Inter, putih, bayang lembut, TIADA kotak warna / stiker / emoji)
- **Kapsyen** (`Caption7`): Inter 600 ~54px, huruf ayat biasa (bukan huruf besar), tengah, top ≈1372. Pecah 2–4 perkataan ikut tanda baca dan jeda. Fade-in pantas 0.12s, tiada pop.
- **Label atas** (`TopLabel7`): Inter 600 ~40px, top ≈340, namakan apa di skrin ("Permukaan enamel", "Kesan kopi", "Malam", "Hydroxyapatite 10%").
- **Pill nama** (`Pill7`): pil putih, teks gelap, untuk nama watak pada hook ("Syahir") atau nama bahan.
- **Garis penunjuk** (`Callout7`): titik putih + garis nipis 3px + label ("Enamel", "Dentin", "Calar enamel"). Garis "tumbuh" dalam 0.35s.
- **Disclaimer** (`Disclaimer7`): Inter 500 25px, opacity 0.82, top ≈1568, bila sebut kesan atau gejala ("Kesan berbeza bagi setiap individu.", "Ngilu berpanjangan? Jumpa doktor gigi."). Wajib untuk claim kesihatan/kecantikan.
- **Kad produk** (`ShopCard7`): kad putih bucu bulat di atas (tajuk 2 baris, rating, jumlah terjual dalam highlight kuning). **Guna hanya angka sebenar yang pengguna beri atau yang VO sebut.** Jangan reka rating, terjual atau lencana "Mall".
- Watermark: ikut pengguna (lalai `Handle3` atas jika tak disebut, opacity 0.92).

## 3D (three.js via @remotion/three, macam Style 5 tetapi realistik)
- Bahan `meshPhysicalMaterial`: clearcoat 0.6–1, roughness rendah untuk basah; `sheen` untuk gusi; `transmission` sedikit untuk enamel. Guna `RoomEnvironment` PMREM sebagai `envMap` **pada bahan tertentu sahaja** (jangan `scene.environment` global, nanti jadi terlalu terang).
- Makro mineral: grid hexagon/Voronoi dengan displacement (lihat `crackCells` dalam `src/s5/tint5.tsx`), grade hitam-putih untuk rasa mikroskop.
- Zarah: kristal (octahedron/dodecahedron) putih kelabu jatuh perlahan dengan DOF; zarah kopi coklat berkilat melekat dalam lubang.
- Keratan rentas: lapisan sebagai bentuk extrude berwarna (enamel putih, dentin kuning bergaris, pulpa merah) atas latar kabur.
- Bloom rendah (0.15–0.25). DOF coc tinggi. Vignette + grain halus (`Grade7`).
- **Watak manusia realistik tak boleh dibuat dengan baik dalam three.js.** Pilihan: (1) guna klip/gambar pengguna sendiri untuk babak orang (minum kopi, ngilu) dengan push-in perlahan; (2) elak muka penuh, tunjuk tangan/cawan/bibir sahaja dalam 3D; (3) tanya pengguna. Jangan guna muka orang sebenar tanpa izin.
- Babak produk: rujukan guna footage tangan sebenar. Minta pengguna beri klip/gambar produk sendiri; kalau tiada, guna PNG potongan (`cutout.py`) dalam set meja kabur dengan cahaya lembut.

## Audio
- VO naratif sepanjang video, rentak laju. Muzik latar lembut **hanya jika pengguna beri fail**.
- SFX sangat sedikit: buih/berus, kristal "ting", kopi "plop". Cari di Myinstants / Mixkit jika perlu (lihat "Sumber sound effect" dalam SKILL.md). Jangan letak SFX pada potongan babak.

## Semakan storyboard (setiap 2s)
- Setiap frame ada subjek 3D bertekstur (tiada latar rata).
- Kapsyen tak bertindih dengan label atas atau callout. Callout tak keluar tepi (x 60–1020).
- Ada disclaimer pada semua babak claim. Kad produk hanya dengan angka sebenar.
