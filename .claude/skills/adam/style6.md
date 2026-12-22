# Style 6 — animasi siluet malam (biru gelap + emas)

Contoh: komposisi `Tadabbur6` (`src/Tadabbur6.tsx`, `src/s6/ui6.tsx`, `src/captions-tadabbur.json`, `public/tadabbur/`, `render/tadabbur6.mp4`).
Templat: `templates/style6/ui6.tsx` (palet, latar, watak siluet, pose, kapsyen, pill, kamera, watermark) dan `templates/style6/Tadabbur6.example.tsx` (komposisi penuh: `SCENES`, `EMPH`, lukisan kecil).

## Rasa keseluruhan
- Video renungan/explainer yang tenang, macam animasi 2D siluet. Sesuai untuk topik hati, agama, motivasi, dan produk buku/ilmu.
- Rujukan asal guna latar maroon. **Pengguna tak nak merah/burgundy** (nampak meniru), jadi guna **biru gelap/navy**. Kalau nak tukar warna lain, tukar objek `C6` dan peta warna dalam scene.
- Tiada potongan terus. Setiap babak drift perlahan (push-in/pan/zoom-out melalui `Cam` + `lerp`) dan crossfade 0.7s (`XF = 0.35`). Pan mendatar boleh digunakan untuk senarai (tidur → jalan → TV).
- Awal video ada fade dari hitam 0.5s.

## Palet (`C6`)
- Latar: kecerunan radial `#173462` → `#0B1A35` → `#050B18`, ditambah bintang berkelip, habuk emas terapung dan vignette.
- Lantai: jalur gelap `#0E1D3A`→`#030812` dengan garis ufuk `#24427A`.
- Siluet: `#04070F` dengan rim cahaya emas nipis.
- Aksen tunggal emas `#F2C35A`, cahaya hangat `#FFD58A`/`#FFC870`. Teks putih `#FBF4EA`.
- Perabot dan bangunan guna tona biru (`#1E3560`, `#284477`, `#1B2E52`).

## Watak
- Siluet rekaan sendiri (`Figure`): badan langsing, kepala bulat, kopiah putih (atau `hijab` untuk wanita), dan bernafas perlahan.
- Pose dalam `POSE`: stand, slump, sit, sitPhone, sitSlump, read, hug. Guna `mixPose` untuk peralihan dan `walkPose(phase)` untuk berjalan.
- Prop dipegang dihantar sebagai `children` dalam koordinat tempatan (contoh: `Phone`, `Book` bercahaya).
- `glow` (0..1) beri outline emas untuk babak "tenang/sedar".
- Jangan salin watak rujukan.

## Kapsyen (`Captions6`)
- Teks atas, top 230, fon Anton 72px huruf besar, putih dengan bayang. Kad pecah ikut tanda baca, maksimum 11 perkataan, atau bila ada jeda lebih 0.7s.
- Setiap perkataan muncul dengan blur-in 0.24s ikut masa sebutan.
- `EMPH` = senarai `[perkataan, saat, gaya]`:
  - `'hl'`: perkataan itu sendiri bertukar jadi **teks emas** dengan glow dan membesar sekejap. **Tiada blok latar kuning** (pilihan pengguna).
  - `'it'`: DM Serif Display italik emas, untuk perkataan emosi.
- Satu kad lebih kurang 1–2 kata kunci. Nombor dan nama produk guna `hl`.

## Elemen infografik
- `Pill` untuk label pendek (`solid` = isi emas). Guna hanya fakta yang **disebut dalam VO**; jangan reka sumber atau angka.
- Lukisan dalam `Tadabbur6.example.tsx` boleh diguna semula: Heart (garis putus = kosong, isi = tenang), Rings (gelang denyut), Window + Moon, Lamp, Sofa, Bed, City, Zzz, bateri/meter, bar progres + ikon pause, kotak hadiah, ikon musim (Season), dan sinar cahaya dari buku.
- Produk ialah PNG potongan (`cutout.py`) yang terapung perlahan dengan drop-shadow emas dan sinar cahaya.

## Audio
- VO sahaja. Muzik lembut hanya kalau pengguna beri fail. Hampir tiada SFX.

## Watermark
- `Handle6` di **bawah** (bottom 110), Poppins 800 40px putih dengan stroke navy, opacity 0.92. Pastikan pill dan prop berada di atas y≈1700.

## Aliran kerja
1. Drive: list → muat turun ke scratchpad → potong gambar produk (`cutout.py`, kemudian crop bbox).
2. Transkrip: `transcribe.py`, betulkan salah dengar terus dalam JSON (cth. Tadabur→Tadabbur, silopsis→sinopsis, Asma Ul-Husnah→Asmaul Husna, yaitu→iaitu, Coba→Cuba). Simpan sebagai `src/captions-<nama>.json` dalam format `{text,start,end}`.
3. Tulis `SCENES` ikut ayat VO (satu babak bagi setiap idea, 5–13s), dan `EMPH`.
4. Mockup: stills → storyboard `tile=9x2` → preview separuh saiz (≈1.5 min render). Tunggu "Render".
5. Render penuh ≈ beberapa minit sahaja (SVG/DOM, tiada 3D).
