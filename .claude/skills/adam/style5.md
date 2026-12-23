# Style 5 — watak stickman 2D dalam dunia 3D (three.js)

Spesifikasi penuh Style 5. Asal dari analisis editing video rujukan pengguna (stickman dalam dunia 3D, 59s, 1080×1920, 30fps) — cara edit sahaja, bukan isi cerita. Dikemas kini selepas video pertama yang lengkap: **GoSmell5** (iklan produk, cerita camping 2:21).

**Templat** (`templates/style5/`):
- `world5.tsx` — dunia 3D lengkap: persekitaran masa (day / golden / night / dawn / tent), post sinematik (DOF + grade + bloom), tumbuhan, khemah, kereta, unggun api, lampu tali, prop, set dalam khemah, `camPath` + `makeCam`.
- `Stickman.tsx` — watak (edisi camping: baju-T/flannel/hoodie, cap/beanie, duduk, pegang barang, bau busuk, lalat, mahkota).
- `GoSmell5.example.tsx` — komposisi contoh penuh: senarai `SHOTS`, `Placed`, `Tag`, kapsyen 1–2 perkataan, SFX + bunyi latar.
- `kem3d-test/` — scene ujian asal 10s (samurai, obor, satu drone shot).
- `house5.tsx` — rumah dalaman "dollhouse" (bilik tidur / bilik air / dapur, dinding depan terbuka, tekstur kayu/jubin/kertas dinding, sinar cahaya tingkap, mentol bilik air malam) + `SPOT` (titik letak watak).
- `skin5.tsx` — set makro keratan rentas kulit 3D (exploded view): pori, sebum, bonjolan jerawat, minyak, titis serum, molekul bahan, 6 orb, bata skin barrier — dikawal `SkinTimes`.
- `cafe5.tsx` — set kafe siang (`CAFE`, `CAFE_SPOT`): dinding bata, tingkap terang + sinar cahaya, kaunter espresso, lampu gantung, meja bulat, lampu tali (bokeh), habuk dalam cahaya. Env `cafe`.
- `tube5.tsx` — `ExplodedTube`: gambar produk dibelah dua dalam 3D, teras bercahaya, zarah bahan berputar lalu jatuh ke kulit (guna dalam env `skin`).
- `YouDate5.example.tsx` — komposisi contoh ketiga (skrip pengguna "first date", 1:11): cerita malam dalam rumah → pagi roommate → tiub terbelah + pori → kafe. **Contoh paling lengkap untuk skrip berbabak yang pengguna tulis sendiri.**
- `YouAcne5.example.tsx` — komposisi contoh kedua (iklan serum jerawat, cerita dalam rumah + zoom masuk kulit). **Guna ini sebagai rangka utama untuk video produk dalam rumah.**

Dalam repo: `src/GoSmell5.tsx`, `src/YouAcne5.tsx`, `src/s5/`, `render/gosmell5-camping.mp4`, `render/youacne5-serum.mp4`, `src/YouDate5.tsx`, `render/youdate5-serum.mp4`.

## 1. Identiti visual
- **Watak 2D rata atas latar 3D yang dirender.** Kontras ni ialah identiti utama gaya ni.
- **Watak (rekaan kita sendiri, jangan salin watak dalam rujukan):**
  - Kepala bulat putih besar, garis hitam tebal (9px dalam viewBox 400).
  - **Shading wajib:** kepala ada gradient bulat (highlight kiri atas, bayang coklat di tepi); badan ada linear gradient (cerah kiri, gelap kanan). Tanpa shading, watak nampak "tampal".
  - Badan kapsul berbaju (bercorak / petak / hoodie), kaki lidi, tangan lidi melengkung dengan tangan bulat hitam.
  - Ekspresi ala meme: kening, mata terbeliak, peluh menitik, pipi merah, mulut ikut suara.
- **Rupa sinematik (ni yang buat dia nampak macam rujukan):**
  - Grade warna: bayang ditolak ke biru (lift), highlight hangat (gain), saturasi ~0.86–0.9, kontras ~1.06, **vignette** 0.4–0.55, grain halus.
  - **Depth of field:** latar kabur bila close-up, fokus pada jarak `cam.pos → cam.look`. Lampu kecil jadi bokeh.
  - **Bayang lembut** (VSMShadowMap, radius 7), bukan bayang tajam.
  - Langit berkabus, awan banyak di semua arah, kabus jauh (FogExp2) untuk kedalaman.
  - Malam = biru-kelabu (bukan hitam pekat) + banyak sumber cahaya hangat (api, lampu tali, tanglung).
  - Banyak prop kecil di sekeliling (kerusi, peti, beg, cooler, lampu tali) — dunia nampak "hidup".
- **Watak ikut cahaya persekitaran:** penapis CSS per env (`LOOK`): malam `brightness(0.8) saturate(0.85)` + drop-shadow oren; golden `sepia(0.18)` + rim oren; siang `saturate(0.92)`.
- Takde latar warna rata. Setiap frame dunia 3D penuh.

## 2. Pacing dan cut
- **Tukar shot setiap 2–5 saat,** ikut ayat VO. Tukar angle dalam lokasi yang sama pun dikira.
- **Kebanyakan cut terus.** Takde transisi gimik.
- **Pilihan pengguna:** pembukaan scene atau tukar lokasi/masa guna **satu drone shot tanpa putus** (Catmull-Rom melalui keyframe). Jangan cut terus dari drone ke watak.

## 3. Kamera (setiap shot mesti bergerak)
- Setiap shot = `keys: [t, pos, look, fov][]` (masa mutlak). `camPath` → `Cam`; `makeCam(cam)` untuk unjuran watak — **mesti guna kamera yang sama** dengan render.
- Establishing drone → medium dolly/push-in → close-up punchline → insert objek/produk.
- **Laluan kamera mesti bersih:** jangan redah tiang lampu, watak atau prop (pengguna perasan "serabut"). Gerak dari tepi set, bukan tengah. Kosongkan rumput/pokok di laluan kamera (`keepOff`).
- **Watak mesti besar dalam frame.** Medium: jarak 4–6 unit, fov 40–46. Rapatkan watak (±1.3 unit) sebab frame 9:16 sempit.
- **Watak berinteraksi dengan objek 3D:** letak watak di sisi objek dari sudut kamera (contoh: berdiri di tanah belakang but kereta, bukan "atas" kereta). Watak DOM sentiasa di atas 3D, jadi kaki mesti nampak atas tanah yang kosong.

## 4. Animasi watak (`Stickman`)
- **Props:**
  - `expr`: neutral | happy | smug | shock | angry | sad | think | blank | disgust | laugh | nervous
  - `outfit`: ronin | teeOrange | teeBlue | teeYellow | flannel | hoodie; `hat`: topknot | band | bald | hair | cap | beanie | curly (+`hatColor`)
  - `poses`: [{t, h}] — h = down | hips | wave | wave2 | point | hold | holdBoth | cheeks | scratch | chin | cross | up | nose | nose2 | sniff | carry | boxCarry | reach | marsh | guitar | belly | fan | spray | dig | torch
  - `holding`: box (kotak kadbod 3D dengan pita + ↑↑, guna pose `boxCarry`) | stick (marshmallow) | guitar (akustik penuh: lubang bunyi, tali, fret, kepala + peg) | ball | torch | logs | pot | product (`product` = imej PNG)
  - `sit`, `walk`, `jump`, `flip`, `look`, `talk`, `tilt`, `sweat`, `wet`, `blush`, `stink`, `flies`, `crown`, `shake`, `seed`
- Barang yang dipegang mesti **berbeza warna dari baju** dan jelas bentuknya (pengguna komen kotak oren nampak macam baju).
- Idle sentiasa: bernafas, berkelip. Watak latar pun mesti bergerak.
- `Placed`: titik kaki + kepala diunjur setiap frame, bayang bujur (`blobs`) di bawah kaki.

## 5. Dunia 3D (world5.tsx)
- **Satu `ThreeCanvas` untuk seluruh video.** `World` ambil `env` dari shot semasa → langit, kabus, cahaya, grade.
- **Tumbuhan:** pine bertingkat (5 kon lumpy, vertex colour gelap→cerah), pokok rendang (gumpalan icosahedron), semak, batu, bunga — semuanya `InstancedMesh` dengan `mergeGeometries`, flatShading. Rumput 38k bilah tirus (pangkal gelap → hujung cerah) bergoyang dalam shader.
- **Khemah (pilihan pengguna, jangan guna kubah "igloo"):** kanvas krim atas tapak segi empat, jalur coklat bawah, tiang bersilang + klip, pintu gerbang gelap, gulungan kain atas pintu, pancang di bucu, outline hitam (inverted hull).
- **Kereta:** SUV dari profil sisi `ExtrudeGeometry` + kaca, rim, lampu, roof rack; but belakang terbuka dengan kotak di dalam (`carLocal(x,z)` untuk letak watak relatif kereta).
- Unggun api: sprite nyala additive + glow + pointLight berkelip + asap + bara. Lampu tali (bulb emissive + pointLight) = bokeh cantik waktu malam.
- Set dalam khemah (`TENT_IN`, jauh dari tapak) untuk babak dalaman.

## 6. Kapsyen dan teks
- **1–2 perkataan sahaja** pada satu masa (`Caption5`), Montserrat 800 78px putih, stroke 7px, y≈1300. Tanda baca dikekalkan.
- Tag fakta produk: kotak putih/berwarna, border hitam 6px, pop spring (`Tag`), y≈250–550. Hanya tuntutan yang disebut dalam VO.

## 7. Audio
- VO: jika dialog watak dirakam berasingan, sambung masuk ke narration pada titik senyap (silencedetect), gap 0.25s/0.35s. **Samakan kekuatan dialog dengan narration** (semak `volumedetect` per segmen; GoSmell perlu +9dB untuk satu dialog).
- **SFX: fail pengguna dahulu, kemudian Myinstants / Mixkit** (lihat 'Sumber sound effect'). Kenal pasti fail baru dari spektrum + durasi, tapi **sahkan dengan pengguna** — fail "spray" sebenarnya bunyi lalat.
- Bunyi latar (bed) loop dengan fade 20 frame: api unggun ~0.22, cengkerik ~0.18 (jangan kuat), lalat ~0.6 masa watak busuk.
- **Bunyi drone main sekali sahaja** pada setiap drone shot — jangan loop (pengguna tak suka berulang).
- Aksen: pop untuk tag, impact untuk punchline, kick untuk bola, gitar bila main gitar. Tiada SFX pada pertukaran babak.

## 8. Teknikal
- `@remotion/three` + `three` + `@react-three/fiber`. WebGL CPU (SwiftShader).
- **Masa render (concurrency 4):** tanpa DOF ~25 min untuk preview separuh skala 2:21; dengan DOF+VSM+grade ~80 min preview, render penuh 1080×1920 ~4–5 jam. Jalankan render penuh dengan `nohup ... &` (bukan tugas background biasa yang tamat 2 jam), tunggu dengan loop `pgrep`.
- Post: `EffectComposer(gl, rt)` dengan `rt.depthTexture`; RenderPass → DOF ShaderPass → UnrealBloom → OutputPass → Grade ShaderPass. **Setiap frame:** `if (composer.readBuffer !== rt) composer.swapBuffers()` supaya kedalaman sentiasa dari rt yang betul.
- Geometri bilah rumput: clamp `y` ke [0, 0.6] sebelum `**` (nilai negatif kecil → NaN).
- `stills.mjs` jalan biasa (WebGL OK). Storyboard 26–30 frame `tile=14x2`.

## 9. Aliran kerja Style 5
1. Bahan + VO → transkrip (`transcribe.py` → `captions.py`), betulkan nama produk/bau. Sambung klip dialog jika ada.
2. Pecahkan skrip ikut beat. Setiap beat = satu `Shot` {from, to, env, keys, items(t), ui(t)}.
3. Salin `templates/style5/world5.tsx` + `Stickman.tsx` ke `src/s5/`, guna `GoSmell5.example.tsx` sebagai rangka `src/<Nama>.tsx`. Daftar dalam `Root.tsx`.
4. MOCKUP: stills + storyboard, kemudian preview separuh skala. Semak: kamera tak langgar objek, watak tak terpotong, barang dipegang jelas, kapsyen tak tutup muka.
5. Render bila pengguna kata "Render" → re-encode ke `render/`, commit, push, hantar.

## 10. Pelajaran dari YouAcne5 (komen pengguna — WAJIB ikut)
**Kamera "hidup", bukan cuma zoom:**
- Jangan biar watak berdiri di tengah frame sepanjang video. Guna helper `off(pos, tgt, frac)` untuk anjak sasaran kamera supaya watak di sisi kiri/kanan (frac ±0.3 untuk close, ±0.08 bila watak dah dekat tepi — semak tak terpotong).
- Angle ikut emosi:
  - **Low-angle** (kamera y≈0.35–0.45, fov 52–56) bila watak marah/dominan atau watak putus asa angkat tangan.
  - **Close-up sisi** (dari kiri & kanan bersilih) bila watak sapu/tenyeh sesuatu ke muka.
  - **Tracking shot** bila watak bergerak antara bilik: kamera ikut sisi (z≈+1.5), watak lari melalui pintu (z≈-1.4) supaya dinding dilihat dari tepi.
  - Shot atas penjuru bila berfikir; orbit keliling bila keliru; over-the-shoulder bila nampak produk.
- Gegaran kamera (`shake: kick(at, amp, dur)`) untuk momen terkejut/marah.
- **Intro terus close-up muka masalah** (cth. muka berjerawat), push-in, kemudian tarik keluar. Bukan drone panjang di awal.

**Lighting dramatik dengan punca jelas:** cahaya matahari satu arah + sinar tingkap (`Shaft`), bilik air malam malap dengan satu mentol, glow skrin telefon pada muka (`screen`), bayang lembut watak pada dinding (salinan watak `brightness(0) blur` + skew di belakang dalam `Placed`).

**Partikel kecil (prop Stickman):** `sting` (percikan pedih merah), `steam` (wap marah/panas), `sparkle` (kilauan produk), `sheen` (kilat minyak), `screen`. Komponen DOM `Spark` untuk kilauan produk/madu.

**Gerakan badan sebenar:** `lean` (bongkok/condong), `hopAt` (lompat terkejut sekali), `walk` + `lean` 10–12 untuk lari, mengecut (lean negatif + shake) depan watak marah.

**Kurangkan kotak label / emoji:**
- Pengguna tak suka rasa "presentation iklan". Buang hampir semua Tag. Tinggal: nama produk masa reveal + CTA, dan label bahan masa exploded view.
- **Pengguna tak suka banyak emoji pop.** Jangan letak emoji hiasan (nenek, hati retak, mentol idea, emoji bahan, tong sampah, tangan). Biar ekspresi dan aksi watak bercerita.
- Label dalam dunia 3D (sprite kecil) **tak nampak** — guna pil DOM besar di atas (`IngLabels`: warna ikut molekul, Montserrat 900 58px, border 6px), pop ikut masa VO.

**Exploded view produk:** kamera menjunam masuk pipi (fov 40→16) + flash putih → set `skin` (env baru) → titis serum → molekul bahan → mengalir masuk pori → minyak kecut, merah reda → orb bernombor untuk "N tindakan" → sumbatan keluar → bata skin barrier → flash keluar ke bilik. Masa setiap peristiwa = masa perkataan VO (`SkinTimes`).

**Tekstur & DOF:** lantai/dinding bertekstur halus (grain, jubin, kayu), DOF coc 24 untuk set dalaman supaya latar kabur.

**Storyboard:** pengguna minta storyboard setiap 2 saat (`range(1, durasi, 2)`, `tile=15x4`, `scale=220:-1`) — dan kadang-kadang tak nak preview video, cuma storyboard. Tanya/ikut permintaan.

**Masa render YouAcne5 (rumah + kulit):** preview separuh skala ~60 min, render penuh ~75 min (concurrency 4).

## 11. Pelajaran dari YouDate5 (skrip berbabak dari pengguna)
**Skrip pengguna:** ikut babak, aksi dan arahan kamera dalam skrip, tapi **masa ikut VO sebenar** (VO 1:11 walaupun skrip tulis 1:28). Bahagikan babak ikut masa perkataan VO.

**Prop baru:**
- `house` (`HouseProps`):
  - `clock` (jam dinding, jam float; berpusing laju = naikkan nilai dalam shot)
  - `wardrobe` (pintu almari 0..1)
  - `fridge` (peti ais terbuka + cahaya biru)
  - `glow: [x, y, z, intensity]` (lampu merah berdenyut; >6 = pancaran merah ke langit)
- Stickman:
  - `zit` / `zitGlow` / `zitAt` (cheek | forehead | nose): SATU jerawat besar yang boleh membesar dan menyala.
  - `holding`: ice | shirt | coffee.
  - Baring: `lean: 90` (kaki di titik letak, kepala ke kanan skrin). Kamera dari sisi katil, fov besar (≈62–68), dan turunkan sasaran `look` supaya watak naik ke tengah, jauh dari kapsyen.
- `bottle(p, h, pop, glow, rot)`: rotation untuk produk terbang (slow-mo = progress perlahan di tengah); pastikan rotation akhir gandaan 360 (jangan terbalik).

**Komen pengguna (WAJIB):**
- **Jerawat jangan terlalu besar:** jangan tutup mata/tangan. Saiz sekarang `7 + zit*15`, di pipi bawah (266, hy+50). Tangan/jari mesti DI ATAS muka (lengan kiri dilukis selepas kepala bila tangan di paras muka).
- **Framing:** jangan zoom sampai muka/topi terpotong; medium close-up untuk watak bercakap. Semak setiap shot dalam storyboard: kepala penuh, watak tak bertindih kapsyen.
- **Bayang dinding mesti halus:** opacity 0.07 siang / 0.12 malam, blur besar, offset kecil. Utamakan bayang sentuhan di lantai (`blobs`).
- **Molekul pori:** glow lembut (sprite additive) + jejak gerakan (3 salinan pudar). Kurangkan glow bila molekul dah masuk pori (`flow`), kalau tak pori jadi silau putih.
- **Produk dipegang:** condongkan 24° ke tepi supaya tak tindih pipi/jerawat, dan ada kilauan cahaya bergerak (light sweep) bertopeng bentuk tiub.

**Teknikal:**
- Tekstur gambar dalam three.js (cth. tiub) mesti dimuat **di luar ThreeCanvas** (`useEffect` + `delayRender` → `HTMLImageElement`) dan dihantar sebagai prop. Tekstur yang dimuat di dalam canvas selepas frame pertama TAK akan dilukis (r3f tak render semula).
- Objek lutsinar dengan opacity 0 masih tulis depth: guna `depthWrite={false}` / `visible={...}` supaya tak tebuk lubang hitam pada objek lain.
- `directionalLight` untuk set jauh dari origin (kafe di x=-300) perlukan `target` objek sebenar (`<primitive object={target} />`).
- Kilat skrin berwarna: `Flash color="#E8261A" max={0.55}` untuk "pop" jerawat.
- **Masa render YouDate5 (1:11):** preview separuh skala ~40 min, render penuh ~55 min.

## Sumber sound effect (pilihan pengguna)
Bila video perlukan SFX yang tiada dalam fail pengguna, cari di dua laman ini dahulu:
- **Myinstants**: https://www.myinstants.com/en/index/us/ — bunyi meme/reaksi pendek (pop, boing, dramatik, lucu). Fail MP3 di `https://www.myinstants.com/media/sounds/<nama>.mp3`.
- **Mixkit**: https://mixkit.co/free-sound-effects/ — SFX percuma kualiti tinggi (whoosh, impact, UI, ambience). Fail di `https://assets.mixkit.co/...`. Ikut lesen Mixkit (percuma untuk video).
Hos yang perlu dibenarkan dalam environment: `www.myinstants.com`, `mixkit.co`, `assets.mixkit.co`.
Cara: cari ikut aksi dalam babak → muat turun ke `public/<video>/sfx/` → semak durasi + kekuatan (`volumedetect`) → guna sedikit sahaja, jangan pada pertukaran babak, drone sekali setiap drone shot. Senaraikan SFX yang dipilih (nama + saat) dalam balasan supaya pengguna boleh tukar.
