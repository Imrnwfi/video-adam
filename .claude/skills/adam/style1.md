# Style 1 — pixel art explainer "masuk dalam badan" (rujukan baharu, ganti Style 1 lama)

Rujukan: video TikTok 58.8s, 576×1024, 30fps. Iklan produk sapuan kulit (minyak herba) yang bercerita kenapa kulit kena daun jelatang jadi gatal dan bentol, kemudian zoom masuk ke lapisan kulit.
Tiru GAYA sahaja. Jangan guna watak, aset, nama, review atau angka jualan dari rujukan. Jangan masukkan watermark/UI TikTok atau teks "Unauthorised…/AI-generated".

## Rupa visual

- **Pixel art resolusi tinggi 16-bit**: piksel nampak jelas (≈4–5px skrin setiap piksel), garis luar gelap 1 piksel, lorekan berlapis 3–4 tona dan dithering.
- Ada **tekstur halftone/titik akhbar** halus atas kawasan rata (langit, kulit, latar). Grain sikit, tiada glare.
- **Palet tepu dan hangat**:
  - kulit/tisu: terracotta `#C96F55`, merah jambu `#E88A8A`, sel epidermis magenta `#B8466A`
  - toksin/histamin: hijau limau `#B4E03A`
  - air: cyan `#7FD8F0`
  - saraf: kuning `#F2C230`
  - darah: merah `#B8232E`
  - lemak: kuning krim `#F5D27A`
  - hutan: hijau tua `#2E5E2A`
- **Dunia luar** (babak manusia): pandangan atas ke bawah (lengan atas tanah merah + daun), pantai, gerai pasar, rumah kampung, klinik. Semuanya pixel art berlorek dengan langit halftone dan awan pixel.
- **Dunia dalam** (keratan rentas kulit), susunan dari atas ke bawah:
  1. epidermis (sel heksagon magenta)
  2. dermis (terracotta dengan urat gelap)
  3. salur darah (sel darah merah mengalir)
  4. lemak (sel kuning heksagon besar)
- **Watak sel bermuka** (personifikasi). Rekaan sendiri, jangan tiru watak rujukan:
  - saraf = mentol kecil bermuka atas wayar kuning berombak, ekspresi tidur → terkejut → menjerit
  - sel imun = gumpal ungu berbintik, berkaca mata, pakai topi
  - sensor sejuk = kipas biru bermuka
  - Ekspresi besar: Zzz bila tidur, garis getar bila menjerit, peluh, mata bulat.
- **Watak manusia**: pixel art separa-realistik (bukan chibi), bahu ke atas atau tangan/lengan sahaja. Potret watak dalam bingkai pixel berlabel nama di penjuru kiri atas, dengan garis bunyi bila menjerit.
- **Produk sebenar** (gambar pengguna) diletak atas meja kayu pixel / pentas, latar pixel (pokok, pantai, gerai). Produk TIDAK dipixelkan: biar foto asal dengan bayang lembut. Ada daun/zarah melayang di sekeliling.

## Kamera dan gerakan

- **Kamera sentiasa bergerak perlahan**: tolak masuk 3–6%, pan ke sisi, atau tilt turun. Tiada frame statik.
- **"Turun ke dalam"**: daun/permukaan → tilt turun menembusi lapisan kulit (crossfade + parallax). Kamera ikut objek jatuh (bulu jarum menjunam ke kulit).
- **Zoom masuk dengan pengunci fokus**: bracket sudut putih `[ ]` muncul atas sasaran (bentol), garis laju memancar, kemudian whip-zoom ke dalam.
- **Close-up watak**: tolak masuk laju ke muka sel bila dia bercakap/panik, dengan latar merah berdenyut.
- **Impak**: garis kilat putih/kuning memancar dari titik kena, flash putih 2–3 frame, goncangan skrin 4–6px.
- Purata satu syot ≈2.4s (24 potongan dalam 59s), dan dalam syot masih ada animasi berterusan.

## Transisi (pilih ikut makna, jangan semua sama)

- **Potong terus** pada pertukaran ayat: paling banyak.
- **Crossfade / dissolve 0.3–0.5s** bila masuk dari dunia luar ke dunia dalam.
- **Chevron wipe**: anak panah `>>>` lutsinar besar melintas skrin, guna untuk "langkah seterusnya"/remedi.
- **Zoom-bracket whip**: untuk "kita tengok dekat".
- **Loop penutup**: babak akhir kembali ke babak pembuka (watak sama, ayat seakan hook) supaya video berulang lancar.

## HUD gaya VCR / main semula (ciri khas)

Teks pixel kecil putih di kiri atas (y≈120 pada 1080×1920), bawah watermark, dengan ikon segi tiga:
- `▶▶ 5 MINIT` (laju ke depan masa)
- `◀◀ UNDUR` (undur ke punca)
- `▶ PERLAHAN` (slow-mo ketika aksi mikro)

Muncul hanya bila VO sebut lompatan masa/aksi perlahan. Ikon berkelip bila muncul.

## Teks

- **Fon pixel**: tebal, huruf besar sedikit bulat. Calon `@fontsource/pixelify-sans` (700) atau `@fontsource/silkscreen` (700); perlu install, tanya pengguna dulu.
- **Kapsyen** (y≈1300, tengah):
  - huruf ayat, 2–5 perkataan, satu frasa pada satu masa, dengan tanda baca (`!` `?` `,`)
  - putih ≈56px, garis luar gelap `#1A1420` 6px dan bayang keras 1 piksel
  - SATU kata kunci kuning `#FFD23F`
  - tiada animasi per huruf: frasa ganti terus atau pop kecil
- **Label penunjuk**: HURUF BESAR pixel putih kecil (≈34px), garis luar gelap, dengan garis penunjuk 2px lurus/menyerong ke objek. Contoh fungsi: nama bahagian, nama bahan kimia, keadaan ("PATAH", "BOCOR").
- **Tag nama watak**: kotak merah `#C8323C` dengan pinggir pixel gelap, teks putih huruf besar, dan anak panah kecil ke bawah ke arah watak.
- **Lencana tegasan**:
  - kotak bulat merah bata + ikon 🚫 pixel = larangan ("TAK PANAS", "JANGAN GARU")
  - kotak biru `#2E6FC8` + ikon = kelebihan
  - kotak navy `#2A2F6B` putih = nama bahan, di bawah bulatan ilustrasi bahan
- **Cop condong**: kotak merah bergaris putih, condong −8°, teks besar dua baris, pop masuk dengan bounce. Untuk penafian penting ("BUKAN UBAT …").
- **Pangkah X merah besar** di atas objek untuk "bukan ini".
- **Penafian kecil** (pixel putih 26px) di bawah kapsyen, hanya bila produk ada label/tuntutan sedemikian, cth. "UNTUK KEGUNAAN LUAR SAHAJA". Jangan reka tuntutan.

## Animasi

- **Elemen pop**: skala 0 → 1.12 → 1 dalam 6–8 frame, langkah berpixel (boleh `steps()`).
- **Kesan sebab-akibat yang jelas**: jarum jatuh dan patah, cecair hijau tersuntik, gumpal membesar, titisan hijau bertabur, saraf menjerit, salur darah bocor, air meresap, kulit membonjol (bentol naik).
- **Zarah berterusan**: titisan jatuh, buih sabun, daun melayang, Zzz naik, kilauan.
- **Kaunter angka** naik laju hanya jika pengguna beri data sebenar. Jangan reka angka jualan/rating/review.
- **Penutup CTA**: latar matahari terbenam dengan sinar berputar perlahan, lencana starburst merah ("SALE" hanya jika VO sebut), produk di tengah, kapsyen "Tekan beg …". Tambah beg kuning/anak panah dalam zon selamat (y ≤ 1550).

## Struktur cerita rujukan (templat babak)

1. **Hook drama** (0–5s): watak menjerit/terkena, potret nama di penjuru, kapsyen seruan.
2. **Akibat**: bentol naik, HUD `▶▶ 5 MINIT`.
3. **"Kita undur"**: zoom-bracket ke dalam, HUD `◀◀ UNDUR`, makro punca (daun dengan bulu).
4. **Mekanisme dalam kulit** (≈15–20s): label penunjuk, watak sel bermuka, tag nama, aksi berantai.
5. **Penafian salah faham**: X merah, lencana ("Bukan kuman. Bukan nanah.").
6. **Remedi mudah**: chevron wipe, tangan tampal/cabut, basuh. Kamera balik ke dunia luar.
7. **Produk**: masuk ke pentas, lencana kelebihan, bahan dalam bulatan berlabel, penafian.
8. **Bila perlu jumpa doktor**: watak dengan simptom, babak klinik.
9. **Bukti sosial**: HANYA jika pengguna beri data/review.
10. **CTA + loop** ke babak pembuka.

## Audio

- VO berterusan tanpa senyap panjang. Tiada muzik latar melainkan pengguna beri.
- SFX jarang, gaya retro/8-bit lembut (blip pop label, zap impak, bunyi bentol). Sumber: Mixkit/Myinstants/fail pengguna, senaraikan dalam balasan. Tiada SFX untuk setiap transisi.

## Pelaksanaan Remotion (cadangan)

- Lukis setiap babak dalam SVG/canvas pada resolusi rendah (270×480 = 1/4), kemudian besarkan dengan `image-rendering: pixelated` untuk rupa pixel. Tambah lapisan halftone (corak titik SVG `pattern`, opacity 0.08–0.15) dan dithering corak 2×2 untuk kecerunan.
- Gerakan kamera pada lapisan dunia boleh guna px pecahan (scroll licin), tapi elemen pixel jangan dikabur: snap ke grid 4px bila perlu.
- Teks (kapsyen/label/HUD) dilukis pada resolusi penuh dengan fon pixel, bukan dibesarkan.
- Watermark ikut pilihan terkini pengguna (`@oyster_crabb` atas, opacity 0.92) melainkan dia sebut lain.
- Fail: `src/p1/ui1.tsx` (folder baharu `p1`, jangan tulis ganti `src/s1/` yang dipakai video lama; komponen: PixelStage, Caption1, PointerLabel, NameTag, Badge, Stamp, Hud, ZoomBracket, ChevronWipe, ImpactBurst, Halftone) + `src/s1/art-<topik>.tsx`. Komponen Style 1 lama (2.5D/doodle) kekal dalam repo hanya untuk video lama; jangan guna untuk video Style 1 baharu.
- Storyboard: setiap 2s, `tile=13x2`, `scale=220:-1`.
