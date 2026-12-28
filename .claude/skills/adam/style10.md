# Style 10 — Clay Science & Fiqh Explainer (3D clay miniatur + live-action flip)

Sumber: skill pengguna `clay-science-fiqh-explainer` (`.claude/skills/clay-science-fiqh-explainer/SKILL.md`). **Baca fail tu dulu.** Ia mengandungi formula 60–65s, pencahayaan, keratan rentas dan sukatan, serta whip-pan. Fail ini cuma nota buat dalam repo Remotion ini dan peraturan kita.

## Formula ringkas (60–65s)
| Masa | Babak |
|---|---|
| 0:00–0:07 | Hook tabiat harian + angka mengejutkan. Watak tak sedar ("Eh? Takde rasa apa pun!") |
| 0:08–0:11 | Akibat: flip muka surat sebenar, ayat penting di-highlight kuning |
| 0:12–0:24 | Pecahan fizik 2 langkah: makro slow-mo, keratan rentas bersih, label sukatan (cm, m/s, kiraan titisan) |
| 0:25–0:36 | Eksperimen A/B (rig ujian, bacaan bar/nombor), lepas tu whip-pan ke tabiat yang lebih baik |
| 0:37–0:45 | Rujukan berautoriti dalam babak malam (langit teal, lantera, kabus) + hukum yang seimbang |
| 0:46–0:50 | Soalan jambatan ke jurang ilmu seterusnya |
| 0:51–1:02 | Produk sebenar: whip-pan muka surat, kandungan, bukti dan CTA |

## Visual (Remotion + three.js)
- **Dunia clay 3D:** guna `@remotion/three` dan alat sedia ada (`src/s5/world5.tsx`: Post, Key, camPath). Bahan clay = `MeshStandardMaterial` roughness 0.85–0.95, metalness 0, bump map noise halus (cap jari/tekstur plastisin), sudut membulat (RoundedBox / geometri lathe), SSS palsu (rim hangat + emissive rendah).
- **Watak: rekaan kita sendiri.** JANGAN salin `Fauzan` atau watak/nama rujukan. Baju ikut skrip (cth. baju Melayu, kain pelikat, kopiah), proporsi miniatur (kepala besar, badan pendek).
- **Set:** dalaman Malaysia bertekstur (jubin corak, dinding, tingkap), bayang daun palma gobo (spotLight + peta alpha) dan habuk terapung.
- **Tiga mood cahaya:**
  - Harian: cahaya sisi keemasan
  - Agama/emosi: malam teal-biru, lantera hangat, kabus
  - Makmal: jubin putih-biru klinikal, rig tripod, bacaan nombor live
- Setiap set mesti ada sumber cahaya yang kelihatan dan bayang lembut (castShadow, PCFSoft). Ciri render yang sesuai: AO, bloom, ACES, kabus volumetrik, DOF pada makro.
- **Keratan rentas:** potong objek dengan clippingPlanes. Muka potongan warna oren/kontras, label sukatan tebal + garis dimensi.
- **Tipografi:** tajuk/kapsyen serif emas/putih (cth. DM Serif Display), kata kunci amber/kuning. Tiada kotak bawah yang serabut.
- **Transisi:** whip-pan dengan motion blur arah (CSS blur + translate) antara realiti yang berbeza. Freeze/slow-mo pada titik tegang.

## Peraturan wajib
- **Live-action** (flip buku, tangan pegang produk, muka surat) WAJIB guna klip/gambar pengguna sendiri. Kalau tiada: tanya pengguna, atau ganti dengan versi ilustrasi/3D dan beritahu pengguna. Highlight kuning hanya atas ayat yang memang ada dalam gambar pengguna.
- **Rujukan agama** (nombor hadis, ayat, kitab, pendapat ulama) dan **statistik/kajian** (bilangan titisan, m/s, cm, hasil eksperimen) hanya dari skrip/VO pengguna atau sumber yang disahkan. JANGAN reka nombor hadis, kitab atau angka kajian. Kalau skrip ada angka tanpa sumber, tunjuk seperti yang VO sebut, dan beritahu pengguna untuk semak.
- Bilangan jualan ("700,000 naskhah"), SALE, rating dan review hanya dari data sebenar pengguna.
- Tiru gaya sahaja, bukan aset atau watak rujukan. Tiada watermark TikTok. Watermark pengguna di atas (terkini `@oyster_crabb`, opacity 0.92).
- SFX jarang: percikan, whoosh pada whip-pan, ding pada angka. Tiada SFX pada transisi biasa.
- Aliran kerja sama:
  1. VO ElevenLabs (suara ikut senarai suara pengguna)
  2. transkrip
  3. storyboard/preview
  4. render bila pengguna kata "Render"
  5. re-encode crf 22 ke `render/`
- Kod dalam folder sendiri `src/c10/`. Jangan tulis ganti folder gaya lain.
