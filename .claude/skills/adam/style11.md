# Style 11 — Blueprint Mythbuster Explainer (2D vektor dakwat tebal atas grid blueprint biru)

Sumber: skill pengguna `blueprint-mythbuster-explainer` (`.claude/skills/blueprint-mythbuster-explainer/SKILL.md`). **Baca dulu.** Fail ini = cara buat dalam repo ini + peraturan kita.

## Formula (60–62s)
| Masa | Babak |
|---|---|
| 0:00–0:05 | Hook patahkan mitos ("...ni BUKAN daki!") + bulatan merah dilukis + watak geram/lucu |
| 0:06–0:15 | Punca sains sebenar: zoom mikroskopik (titis peluh, ion/molekul berlabel, serat kain) |
| 0:16–0:27 | Cara DIY percuma yang berguna (bahan dalam mangkuk ayam, berus gigi, pemasa, semakan, amaran haba) |
| 0:28–0:35 | Amaran / kesilapan yang memburukkan (cth. jangan campur pencuci — ⚠ ikon bahaya) |
| 0:36–0:50 | Tabiat pencegahan + produk sebenar (PNG) + **kaveat jujur** yang VO sebut |
| 0:51–0:58 | Bukti sosial (HANYA angka/screenshot sebenar pengguna) + SALE (hanya jika benar) |
| 0:59–1:02 | Penutup callback kawan ("TUNGGU DULU!") untuk share/tag |

## Visual
- **Latar tetap sepanjang video**: biru blueprint gelap (≈`#1E4E8C`→`#163E72`) dengan grid halus putih (kecil 30px opacity ~0.12, besar 150px opacity ~0.22) + siluet garis putih nipis prop Malaysia (mesin basuh, pokok kelapa beralun, rumah kampung, ayam, skyline KL, rak dapur, kipas siling berpusing) opacity 0.15–0.25, parallax perlahan. Grid TIDAK berubah antara babak — hanya foreground bertukar setiap 2–3s.
- **Watak & prop**: vektor rata dengan garis hitam tebal (6–8px), isi warna rata + satu tona bayang. **Watak rekaan sendiri** (jangan guna Naim/Haikal atau rupa watak rujukan) — baju Melayu putih, kain pelikat, singlet, songkok; prop ikonik (mangkuk ayam, botol plastik, berus gigi, botol sembur).
- **Kod warna**: biru = kanvas; putih/kuning `#FFD23F`/merah `#E63946`/oren `#FF8C42`/hijau `#2BB673` = fokus & callout.
- **Tipografi**: kapsyen HURUF BESAR tebal (Montserrat 900) kuning/putih dengan garis gelap, zon selamat atas & bawah (bawah tak lebih rendah dari y≈1550). Label sains: mono/sans kecil putih dengan garis penunjuk.
- **Checklist**: kotak tanda hijau beranimasi (`✓ NIPIS JE`, `✓ TUNGGU KERING`) pop satu-satu ikut VO.
- Cahaya: dunia rata, tapi kekalkan sumber cahaya yang nampak bila ada babak (lampu/tingkap) dan bayang jatuh konsisten.
- Ikut stack render yang pengguna suka bila sesuai (grain/noise procedural, bloom pada elemen terang, rim halus) tanpa merosakkan rupa vektor rata.

## Struktur kod (cadangan)
- Komponen kongsi: `src/g11/ui11.tsx` (BlueprintBg + siluet, Caption11, Callout/Label penunjuk, CheckList, RedCircle, WarnSign, SoldCounter, ReviewCard), watak `src/g11/<Nama>.tsx` (rig 2D macam `src/g8/Hawa.tsx`: ekspresi, pose tangan IK, prop).
- Video: `src/<Nama>11.tsx`, `src/captions-<nama>11.json`, `public/<nama>11/`. Daftar dalam `src/Root.tsx`.
- Rujukan lama topik sama (bukan gaya ini): `src/GoSmell.tsx`, `src/GoSmell5.tsx`.

## Peraturan wajib (dari pengguna)
- Sains/fakta hanya yang VO sebut dan betul; jangan reka angka kajian.
- **Jangan reka** jumlah terjual, rating, ulasan, SALE. Babak bukti sosial hanya dengan screenshot/angka sebenar pengguna; jika tiada, langkau/ganti ringkasan manfaat VO dan beritahu pengguna.
- Amaran keselamatan (campur bahan kimia) mesti jelas dan tak mengajar cara buat benda berbahaya.
- Tiru gaya sahaja; tiada aset/watak rujukan; tiada watermark TikTok. Watermark pengguna di atas (terkini `@oyster_crabb`, opacity 0.92).
- SFX jarang (pop checklist, buzz amaran, kaching sold counter) — tiada SFX pada transisi biasa.
- Aliran kerja: VO ElevenLabs (`voices.md`) → transkrip → storyboard → preview separuh → "Render" → re-encode crf 22 ke `render/` → commit/push/hantar + jadual babak/SFX/voice ID.
- Jangan guna imej janaan pengguna sebagai plat statik — semua mesti beranimasi.

## Versi v2 (GoSmell11) — pelajaran dari maklum balas pengguna
Contoh: `src/GoSmell11.tsx`, watak `src/g11/Amir.tsx`, persekitaran `src/g11/env11.tsx`, UI `src/g11/ui11.tsx`.
- **Watak jangan kaku/clip-art**: guna `turn` (3/4), `lean`, `tilt`, `walk`, lantunan pose; tukar framing setiap babak — close-up muka (`AFace`), insert ketiak (`APit`), medium, low-angle dutch, dua watak atas lantai sama dengan bayang kaki. Lengan = bentuk tirus 2-pass (dakwat dulu, isi kemudian) supaya lengan baju Melayu tak nampak patah.
- **Kamera bergerak** setiap babak (`cam`: push/pull/pan/dutch/whip/shake); prop & watak dalam lapisan dunia, HUD (tag/label/checklist) di luar.
- **Setiap babak ada suasana sendiri** atas grid (grid kekal samar di atas): bilik air berwap, jalan tengah hari terik, rumah kampung hangat, bilik, cermin, pentas spotlight (produk), makmal gelap (mikroskop).
- Elak: tag atas mata watak (guna bubble dengan ekor ke mulut), tompok peluh = bentuk kain basah (bukan oval kelabu), warna hijau "jijik" hanya pada muka.
- Infografik ada "punch": kanta mikroskop dengan iris-in, lapisan kulit/kelenjar/folikel, bakteria membelah ×2→×16, molekul bau naik. Produk: jatuh atas podium + gelang hentakan + callout spesifikasi blueprint (bukan sunburst). Varian: karusel warna + ikon perisa + baris 6 botol (aktif naik).
- Bukti sosial: masih hanya jika pengguna beri screenshot/angka sebenar.
