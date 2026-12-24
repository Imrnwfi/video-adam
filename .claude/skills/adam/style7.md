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

## Pelajaran dari video pertama (Ritta7 — Dr.Ritta SP68, `render/ritta7-sp68.mp4`)
Contoh penuh: `src/Ritta7.tsx` (templat `templates/style7/Ritta7.example.tsx`) + set 3D `src/s7/med7.tsx` (templat `templates/style7/med7.tsx`).
Set dalam `med7.tsx` (satu set per syot, letak jauh antara satu sama lain):
- `Teeth`: model rahang macam gigi palsu: lengkung U, 14 gigi atas / 12 bawah, gusi tebal macam bantal.
- `Brush`: berus organik: kepala bujur ekstrud, leher tiub melengkung, pemegang kapsul + grip; bulu instanced melentur ikut arah sental; buih, percikan, gel jalur biru-putih.
- `Section`: keratan rentas enamel/dentin/pulpa; enamel menipis, kristal ais + saraf berdenyut untuk "ngilu".
- `Macro`: permukaan enamel heksagon. Ada calar, lubang, titisan kopi masuk alur, zarah biru angkat kotoran, dan kristal HAP (rod heksagon berbevel + glow halus) mengisi celah.
- `ProductTable`: tiub produk dililit label PNG atas meja kayu, bilik air kabur di belakang.
- B-roll 3D tanpa wajah: `TehAis` (gelas teh tarik ais, embun, meja mamak), `Squeeze` (tiub picit gel atas berus), `Sink` (buih biru meluncur ke lubang, air mengalir, kaunter marmar + jubin).

Bentuk gigi (pengguna tegur banyak kali, ikut rujukan model rahang):
- Bina dari sfera tetapi normalkan x/z dengan jejari cincin (`x/√(1−y²)`). Kalau tak, sisi gigi melengkung dan gigi nampak jarak-jarak.
- Superellipse sisi lurus (eksponen ≈0.38 untuk gigi depan). Bucu hujung bulat kecil, tirus sikit ke arah leher. GAP ≈0.006 supaya gigi bersentuh.
- Gigitan rapat: gigi atas tindih gigi bawah (LO_BASE ≈0.42). Hujung gusi celah gigi turun (`yg = h − 0.5 + 0.36·sc`) supaya tiada segi tiga gelap.
- Gigi depan pendek-lebar (w 0.84, h 1.2), bukan bentuk pil panjang. Enamel putih krim, leher sedikit kuning.
- Kuning/stain = warna verteks (gradient dari leher + celah + hingar), BUKAN bulatan tampal.
- Kekalkan jarak kamera ikut storyboard. Gambar rujukan pengguna = contoh BENTUK sahaja, jangan zoom out.

Kilauan:
- Pengguna kata "shining sakit mata". Guna kilat lembut sahaja: gigi roughness 0.22, clearcoat 0.5, envMap 0.22; gusi envMap 0.15.
- Bloom env `med` 0.07. Jangan tambah lampu titik spekular putih.
- Kristal/zarah pun matte-ish (envMap ≤0.2).

Prestasi render:
- JANGAN guna `transmission` pada objek banyak (buih, percikan, berus). Frame pertama akan timeout dan render jadi berjam-jam.
- Hadkan transmission pada gelas/gel sahaja. Render dengan `--timeout=180000`.
- Preview ≈40 min, penuh ≈55 min (concurrency 4).

Bukti sosial & CTA:
- Guna SS sebenar pengguna (listing rating/terjual + ulasan) sebagai kad imej bulat-bucu atas syot produk. Muncul satu-satu ikut VO.
- Jangan reka nombor. Disclaimer kecil "Kesan berbeza bagi setiap individu." pada syot dakwaan.
- Wajah orang / tangan sebenar tak boleh dibuat 3D realistik. Minta klip pengguna, atau ganti dengan b-roll objek 3D.

SFX:
- Gosok gigi: Myinstants "GSM - Brushing Teeth". Versi asal untuk sental kuat; `atempo=0.6` + loudnorm -24 untuk gosok lembut.
- Selain tu sedikit sahaja: pop, crack "ngilu", shimmer bila gigi cerah.
