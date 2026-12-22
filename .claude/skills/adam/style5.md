# Style 5 — watak stickman 2D dalam dunia 3D (three.js)

Spesifikasi penuh Style 5. Diambil daripada analisis editing video rujukan pengguna (stickman dalam dunia 3D, 59s, 1080×1920, 30fps). Yang dianalisis ialah cara edit sahaja, bukan isi cerita.
Templat kerja: `templates/style5/Kem3D.tsx` (dunia + kamera + kapsyen) dan `templates/style5/Stickman.tsx` (watak).
Dalam repo: `src/test/Kem3D.tsx`, `src/test/Stickman.tsx`, `render/test-kem3d-threejs.mp4`.

## 1. Identiti visual
- **Watak 2D rata atas latar 3D yang dirender.** Kontras ni ialah identiti utama gaya ni.
- **Watak (rekaan kita sendiri, jangan salin watak dalam rujukan):**
  - Kepala bulat putih besar, garis hitam tebal (9px dalam viewBox 400).
  - Badan kapsul berbaju bercorak (belang / perisai / petak / kosong) dengan tali pinggang.
  - Kaki lidi panjang dengan kaki bujur hitam. Tangan lidi melengkung dengan tangan bulat hitam kecil.
  - Ekspresi ala meme: kening marah (V), mata bulat terbeliak, peluh menitik, gigi, pipi merah.
- **Latar 3D:**
  - Cahaya bulan biru sejuk, dilawan dengan cahaya oren hangat dari api, obor dan lampu.
  - Kabut (FogExp2), bloom, bayang lembut, asap naik, percikan bara.
  - Rumput bergoyang, panji berkibar, awan bergerak.
  - Warna utama: malam biru gelap + oren. Dalaman: warna panas (karpet merah, lampu kuning).
- Takde latar warna rata. Setiap frame dunia 3D penuh.

## 2. Pacing dan cut
- **Tukar shot setiap 2–4 saat,** ikut ayat VO. Tukar angle dalam lokasi yang sama pun dikira. Lebih kurang 20+ shot seminit.
- **Kebanyakan cut terus.** Takde transisi gimik (whip, glitch, zoom blur).
- **Cross-dissolve (lebih kurang 0.3s)** hanya untuk tukar lokasi atau masa.
- **Pilihan pengguna:** pembukaan scene atau tukar lokasi guna **satu drone shot tanpa putus**. Kamera terbang dari atas, turun melintasi set dan sampai ke watak (spline Catmull-Rom melalui keyframe). Jangan cut terus dari drone ke watak. Cut terus hanya untuk dialog laju selepas tu.

## 3. Kamera (setiap shot mesti bergerak)
- **Establishing:** drone atau udara tinggi, nampak bulan, bukit dan ribuan cahaya obor.
- **Medium dua watak** dengan dolly atau push-in perlahan.
- **Low angle** untuk watak berkuasa atau terkejut, dengan orbit kecil.
- **Close-up muka** untuk punchline.
- **Insert shot objek** bila VO terangkan benda (contohnya sumbu, peti, senjata).
- **Wide klimaks** untuk penutup (contohnya letupan).
- Watak foreground dekat lensa untuk tambah kedalaman.
- **Watak mesti besar dalam frame.** Medium shot: jarak kamera lebih kurang 5.5–6.5 unit, fov 42. Watak jangan terpotong di tepi (lebar frame 9:16 sempit, so rapatkan kedudukan watak lebih kurang ±0.8 unit).

## 4. Animasi watak (`Stickman`)
- **Props:**
  - `expr`: neutral | happy | smug | shock | angry | sad | think
  - `outfit`: ronin | armor | lord | villager | navy
  - `hat`: topknot | kasa | band | hair | bald
  - `poses`: [{t, h}] dengan h = down | hips | wave | point | hold | holdBoth | cheeks | scratch | chin | cross | up (blend 0.25s)
  - `look`, `talk` (mulut ikut suara), `sweat`, `blush`, `walk` (kitaran jalan), `flip`, `seed` (fasa idle berbeza untuk setiap watak)
- **Idle sentiasa:** bernafas, tangan bergoyang, berkelip.
- **Ekspresi tukar terus** ikut emosi ayat. Watak latar pun mesti bergerak (jalan, menjenguk).
- **Letak watak dalam 3D dengan `Placed`.** Titik kaki dan kepala diunjur (project) melalui kamera yang sama setiap frame, jadi saiz dan kedudukan ikut kamera.
  - Bayang bujur (`Blob`) di bawah kaki.
  - Penapis `brightness(0.86)` + `drop-shadow` oren supaya watak nampak terkena cahaya api.

## 5. VFX
- Api: sprite nyala additive berkelip + glow + pointLight yang berkelip.
- Asap: sprite lembut naik, membesar dan pudar.
- Percikan dan bara naik.
- Bloom: UnrealBloomPass (0.55, 0.5, 0.9). Jangan terlalu kuat sampai api jadi putih.
- Tone mapping ACES, exposure 1.0.
- Prop jatuh atau bergolek, letupan untuk klimaks.

## 6. Kapsyen
- **1–2 perkataan sahaja** pada satu masa, ikut masa VO dari `captions.py`.
- **Rupa:** Montserrat 800, 76px, putih, garis hitam 6px + bayang lembut. Takde warna highlight, takde animasi pop. Muncul dan tukar terus.
- **Kedudukan:** tengah, y lebih kurang 1300 (70% dari atas), atas badan watak.
- Huruf ikut ejaan VO, tanda baca dikekalkan.

## 7. Audio dan struktur
- VO berterusan tanpa senyap panjang.
- SFX hanya fail yang pengguna beri, dan sedikit sahaja.
- Takde progress bar. Watermark ikut permintaan (lalai `Handle3` atas, opacity 0.92).
- **Struktur:**
  - Hook 0–6s: objek atau aksi dekat kamera, kemudian drone shot skala besar.
  - Tengah: setiap beat cerita ada lokasi dan set shot sendiri.
  - Penutup: visual klimaks tepat pada perkataan terakhir.

## 8. Teknikal
- `@remotion/three` + `three` + `@react-three/fiber` dah ada dalam `package.json`.
- Render guna WebGL CPU (SwiftShader, takde GPU). Lebih kurang 2.5 minit untuk 10s pada `--concurrency=4`, jadi video 2 minit lebih kurang 30 minit. Render penuh di background.
- `PCFSoftShadowMap` jatuh ke `PCFShadowMap` (amaran biasa, abaikan).
- **Composer (`Post`)** render dengan `useFrame(..., 1)`. Kamera ditetapkan dari fungsi `camAt(t)` yang sama dengan `makeCam` untuk unjuran watak. Jangan asingkan dua fungsi ni.
- **Tekstur** dijana dengan canvas (langit, awan, panji, nyala, tanah). Tiada aset luar diperlukan.
- **Model `.glb` pengguna** (jika ada dalam Drive): muat dengan `GLTFLoader` + `delayRender`/`continueRender`. Ini cara terbaik naikkan detail.
- **Rumput:** InstancedMesh lebih kurang 26k bilah. Goyang dalam vertex shader (uniform `uTime`). Kosongkan laluan kamera supaya bilah tak tutup lensa.
- Mockup: `node scripts/stills.mjs <Comp> ...` jalan seperti biasa (WebGL OK dalam stills).

## 9. Aliran kerja Style 5
1. Bahan dan VO → transkrip (`transcribe.py` → `captions.py`). Kapsyen 1–2 perkataan.
2. Pecahkan skrip ikut beat lokasi. Setiap lokasi = satu "set" 3D (fungsi komponen) + senarai shot (keyframe kamera `[t, pos, look, fov]`).
3. Salin `templates/style5/*` ke `src/s5/`. Buat `src/<Nama>.tsx`: satu `ThreeCanvas` per lokasi (atau satu dunia dengan set berbeza), dengan watak `Placed` + `Stickman`.
4. MOCKUP: stills plus storyboard dan preview separuh skala. Semak watak tak terpotong, kapsyen tak tutup muka, api tak terlalu silau.
5. Render bila pengguna kata "Render".
