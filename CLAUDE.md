# CLAUDE.md: Pabrik Video YouTube

Sistem pembuat video YouTube otomatis. Channel utama: **edukasi keuangan & bisnis** (bahasa Indonesia), narasi **suara AI Google TTS** (`id-ID-Chirp3-HD-Umbriel`).
Satu file `episodes/<id>-<slug>.json` → video panjang 1080p, Shorts vertikal, thumbnail, naskah rekaman, metadata YouTube.

- Cabang kerja: `claude/youtube-monetisasi-konten-anak-b8orje` (commit & push ke sini).
- Rencana 1 tahun: `RENCANA-EPISODE.md` (episode berikutnya = baris pertama berstatus `belum`).
- Contoh lengkap: `episodes/k001-gaji-5-juta.json` (baca hanya jika skema di bawah kurang jelas).
- Tema anak (`ep001`, maskot Ciko) masih ada tapi bukan prioritas.

## Hemat token (penting, pemilik juga memakai kuota yang sama untuk pekerjaan lain)
- **Jangan** membaca `src/*.html`, `src/*.js` kecuali diminta mengubah tampilan/sistem.
- **Jangan** mengekstrak/melihat frame video atau gambar untuk dicek, kecuali diminta. Cukup pastikan perintah render tidak error.
- Jangan menjelajah repo; semua yang dibutuhkan untuk membuat episode ada di file ini.

## Tugas A: "Buat episode berikutnya"
1. Ambil baris pertama berstatus `belum` di `RENCANA-EPISODE.md` (ID, judul kerja, poin inti).
2. Topik bertanda VERIFIKASI (pajak, BPJS, KUR, SBN, regulasi): cari dulu di web, utamakan sumber resmi
   (pajak.go.id, ojk.go.id, bi.go.id, kemenkeu.go.id, bpjs). Jika tidak yakin, jangan sebut angka pasti.
3. Tulis `episodes/<id>-<slug>.json` mengikuti skema di bawah.
4. Validasi: `node src/build.js episodes/<file>.json --draft --hanya=video` harus selesai tanpa `✗`.
   (Ini juga menulis `naskah/<id>.txt`. Folder `output/` tidak di-commit.)
5. Ubah status di `RENCANA-EPISODE.md` menjadi `naskah siap`.
6. Commit (`episodes/…json`, `naskah/<id>.txt`, `RENCANA-EPISODE.md`) lalu push.
7. Laporkan singkat: judul final, durasi perkiraan, jumlah baris naskah.

## Tugas B: "Render final <id>"
Jalankan `node src/build.js episodes/<file>.json --ai` (tanpa `--draft`). Suara AI dibuat lewat Google TTS; key disuntikkan
proxy environment "Aplikasi-Mipcon" (header X-Goog-Api-Key ke texttospeech.googleapis.com). Rekaman manusia di
`rekaman/<id>.m4a` atau `rekaman/<id>/001.m4a…` otomatis diutamakan jika ada.
Lalu kirim ke pemilik (SendUserFile, display attach): `output/<id>/<id>.mp4`, semua `<id>-shorts-*.mp4`,
`thumbnail*.png`, `kartu-upload.txt` (isian YouTube Studio + jadwal tayang, otomatis). Video tidak di-commit (terlalu besar). Ubah status rencana menjadi `video siap`.

Kompilasi: `node src/compile.js <nama> k001 k002 …`

## Aturan konten keuangan
- **Gaya bahasa santai/ngobrol** khas anak muda Indonesia di `baris` (dibacakan): "udah", "nggak", "aja", "gimana",
  "kayak", "banget", "ngatur", "yuk". Tetap sopan, tanpa kata kasar, tanpa singkatan tulisan (bukan "gk", "yg").
  Teks di layar (judul, items, catatan) boleh lebih rapi/baku. Sapaan "kamu". Untuk pekerja/UMKM Indonesia. Contoh angka konkret & dekat dengan kehidupan sehari-hari.
- Target **1.200–1.400 kata** di semua `baris` (suara AI membaca ±175 kata/menit → ≈8,5–10 menit; wajib ≥ 8 menit agar bisa iklan tengah), 15–22 adegan, dibagi 4–6 bab.
- Di `baris` (dibacakan): angka **ditulis dengan kata** ("dua setengah juta rupiah"). Di visual: angka (`2500000`, "Rp2,5 jt").
- Semua perhitungan harus benar. Hitung dengan Python jika perlu (bunga majemuk, cicilan, dll.).
- Imbal hasil/inflasi = **asumsi ilustrasi**, beri `catatan_kecil` "Ilustrasi, bukan jaminan…".
- Jangan merekomendasikan produk/merek/aplikasi tertentu. Sebut "terdaftar dan diawasi OJK".
- Adegan `penutup` terakhir wajib punya `catatan_kecil` disclaimer edukasi. Deskripsi YouTube wajib memuat disclaimer.
- Buka dengan `hook` yang menyentuh masalah penonton dalam 10 detik pertama.

## Aturan pertumbuhan channel (wajib di setiap episode)
1. **Pembukaan cepat (data k002: 60% penonton pergi di menit pertama, yang lewat menit 1 menonton sampai habis):**
   - Adegan 0 = `hook` ≤ 25 kata: masalah penonton + **angka mengejutkan tampil di 5 detik pertama** (di `items`).
   - **TANPA daftar isi / "di video ini kita akan bahas…".** Paling banyak 1 kalimat (≤ 15 kata) berisi janji +
     rasa penasaran ("di akhir ada satu kesalahan yang…"), boleh digabung ke baris terakhir hook.
   - Isi pertama (simulasi/angka) **sudah dimulai sebelum detik ke-20**.
   - Tanpa salam pembuka/perkenalan channel. Jangan minta like/subscribe di awal.
2. **Visual dulu, bukan hafalan angka (permintaan pemilik, k005):** setiap perbandingan/pertumbuhan angka WAJIB
   jadi grafik: pertumbuhan waktu → `garis` (mis. disetor vs saldo, mulai 22 vs 32, utang membengkak); perbandingan
   2–6 nilai → `batang`; komposisi (uang sendiri vs hasil bunga) → `donut`. `rumus`/`angka` hanya untuk 1 hitungan
   sederhana. Narasi menunjuk ke visual ("garis hijau…", "batangnya dua kali lebih tinggi"). Shorts juga: adegan
   jawaban sebaiknya `garis`/`batang` dengan 2 seri/kontras jelas.
3. **Retensi**: visual berganti paling lama tiap ±20 detik (adegan baru atau item baru muncul). Tiap 2–3 menit sisipkan
   `hook`/`angka` yang mengejutkan sebagai penyegar.
4. **Judul** `youtube.judul`: ≤ 60 karakter, kata kunci yang dicari orang di depan, ada angka/situasi spesifik, wajib
   sesuai isi (tanpa clickbait palsu).
   **Data minggu 2 (CTR video panjang cuma 1,4%):** pakai sudut Shorts pemenang di judul, mis. "Mencatat Pengeluaran:
   Jajan Rp30 Ribu Sehari, Setahun Jadi Berapa?" (kata kunci tetap di depan, lalu pertanyaan + angka). Tambah `judul_alternatif`: 2 judul dengan sudut berbeda (penasaran vs manfaat).
5. **Thumbnail** (desain terang otomatis: latar kuning, teks hitam, baris ber-`warna` jadi merah): array **3 varian**
   untuk "Test & compare" YouTube (belum tersedia di channel ini → uji manual bergantian 7 hari); varian PERTAMA (`thumbnail.png`) wajib memakai kalimat Shorts pemenang, jangan membocorkan jawaban ("JADI BERAPA?", "KOK BISA?", "BAHAYA?") + angka besar. **Total ≤ 6 kata dalam 2 baris**, harus ada **angka** (Rp/%, tahun), baris 2 = kejutan/pertanyaan
   (beri `warna`), `sorot` ≤ 3 kata, 1 emoji besar. Jangan mengulang judul persis.
6. **Shorts**: 3 per episode, **target 25–35 detik** (maks 40 dtk; sudah termasuk layar penutup 3 dtk otomatis). Data FB/IG minggu 1: rata-rata ditonton hanya 7–12 dtk, Shorts terpendek (0:33) retensinya terbaik. Pakai 1 adegan isi saja (bukan 2) dan baris narasi pendek, tiap entri `shorts` punya `"judul"` (≤ 60 karakter, diakhiri `#shorts`). Setiap Shorts diawali adegan `hook` khusus dengan
   `"hanya_shorts": true` (1 kalimat tanya ≤ 12 kata, tidak tampil di video panjang), lalu 1–2 adegan isi.
   **Pola terbukti (data k001):** Shorts "Rp1 Juta per Bulan, 10 Tahun Jadi Berapa?" (pertanyaan → angka mengejutkan
   terjawab di akhir) ditonton 10× lebih banyak dari Shorts lain. Setiap Shorts wajib: pertanyaan berisi angka di
   detik pertama, lalu adegan `angka`/`garis`/`rumus` yang menjawabnya dengan angka konkret. Jawaban di akhir, bukan di awal.
   **Sudut judul Shorts (data 9 Shorts minggu 1):** pemenang = "bahaya?" / "kok bisa…?" / "jadi berapa (jangka panjang)?"
   tentang uang pribadi (gaji, cicilan, tabungan, utang): "Telat Bayar Paylater Sekali, Bahaya?" 817 views,
   "Rp1 Juta per Bulan, 10 Tahun Jadi Berapa?" 982, "Cicilan Paylater Kecil, Kok Gaji Habis?" 313.
   Yang kalah = soal hitungan belanja "total bayarnya berapa?" (50–61 views). Hindari sudut "hitung total" biasa;
   ubah jadi takut rugi / kok bisa / hasil mengejutkan.
   **Shorts → video panjang (data minggu 2: Shorts 4.500 views, video panjang cuma 103; jam tonton Shorts TIDAK dihitung
   untuk monetisasi):** baris terakhir adegan jawaban Shorts = 1 kalimat (≤ 15 kata) yang membuka rasa penasaran baru
   yang hanya dijawab di video panjang, mis. "Tapi ada cara bikin bocornya tinggal separuh. Lengkapnya di video Hitung Dulu."
   Layar penutup 3 dtk otomatis menampilkan `judul` episode; kartu upload otomatis berisi deskripsi & komentar sematan Shorts.
7. **Akhir video**: adegan `penutup` diberi `"jeda_akhir": 18` (ruang layar akhir/end screen). Baris terakhir mengajak
   menonton video berikutnya + subscribe, singkat.
   Kalimat penutup khas channel (wajib, paling akhir): **"Ingat, apa pun keputusan keuanganmu, hitung dulu."**
8. `youtube.komentar_sematan`: 1 pertanyaan yang memancing penonton menjawab di komentar.
   `youtube.playlist`: nama playlist sesuai pilar (mis. "Atur Gaji & Budget", "Utang & Cicilan", "Bisnis & UMKM").
   150 karakter pertama `deskripsi` memuat kata kunci utama + manfaat.

## Skema episode (tema keuangan)
```json
{
  "id": "k002", "tema": "keuangan", "channel": "Hitung Dulu", "judul": "…", "musik_seed": 12,
  "adegan": [ { "type": "…", "bab": "Nama bab (opsional, membuat chapter YouTube)", "warna": "green", "baris": [ … ] } ],
  "shorts": [ { "adegan": [0, 3, 4] } ],
  "thumbnail": [ { "baris": ["TEKS 1", { "teks": "TEKS 2", "warna": "gold" }], "sorot": "LABEL", "emojis": ["💳"], "warna": "red" }, { …varian 2… } ],
  "youtube": { "judul": "…", "judul_alternatif": ["…", "…"], "deskripsi": "…", "hashtag": ["#…"], "tag": ["…"],
               "komentar_sematan": "…?", "playlist": "…" }
}
```
- `baris`: string, atau `{ "teks": "...", "muncul": n, "catatan": "petunjuk baca" }`.
  `muncul: n` = saat baris ini dibaca, item ke-1..n tampil. Tanpa `muncul` di adegan itu, item ke-k tampil di baris ke-k.
- `warna`: `green` `gold` `blue` `red` `purple` atau hex `#rrggbb`. `catatan_kecil`: teks kecil di bawah layar.
- `format` angka: `rp` (Rp1.200.000), `jt` (Rp155,3 jt), `persen`, atau kosong.
- `musik_seed`: angka bebas, beda tiap episode agar musik bervariasi. `channel` tetap sama di semua episode.

| type | field khusus |
|---|---|
| `hook` | `items`: string atau `{teks, warna}` (2–3 baris pendek); `ikon` emoji |
| `judul` | `nomor` ("BAGIAN 1"), `judul_besar`, `ikon`; 1 baris |
| `poin` | `judul`, `items: [{ikon, teks, nilai?, warna?}]` (maks 5), `format`, `total?: {teks, nilai}` (= item ke n+1 untuk `muncul`) |
| `donut` | `judul`, `tengah`, `items: [{label, nilai, warna, sub?}]` (2–4) |
| `batang` | `judul`, `items: [{label, nilai, warna}]` (2–6), `format`, `maks?` |
| `garis` | `judul`, `x: [label…]`, `items: [{label, warna, data: [angka…]}]` (1–2 seri), `format`, `maks?` (angka bulat agar garis bantu rapi) |
| `angka` | `label`, `nilai` (angka → animasi hitung naik; atau teks seperti "± 8 bulan" → tampil apa adanya), `format`, `catatan` (tampil di baris ber-`muncul: 2`, atau baris ke-2) |
| `rumus` | `judul`, `items: [{teks, hasil, warna?}]` (maks 4) |
| `banding` | `judul`, `kiri/kanan: {judul, ikon, warna}`, `items: [{kiri, kanan}]` (maks 4, teks pendek) |
| `penutup` | `judul`, `items`: string checklist (maks 5) |
| `cerita` | kartun 2D, lihat bagian "Cerita kartun" di bawah |

Adegan dengan `"hanya_shorts": true` tetap masuk naskah rekaman, tapi hanya dipakai di Shorts. Letakkan di akhir array `adegan`.

## Cerita kartun 2D (wajib mulai k012)
Pemeran kartun + latar membawakan cerita; **grafik tetap untuk semua angka** (cerita = pembungkus, ±30–40% durasi).
- **Video panjang**: adegan 0 boleh `cerita` sebagai hook (angka mengejutkan wajib tampil ≤ 5 dtk lewat `label`/`papan`/`gelembung`;
  aturan ≤ 25 kata tetap), atau `hook` lalu `cerita` sebelum detik 20. Tiap bab dibuka 1 `cerita` pendek (2–3 baris) sebagai jembatan
  ke grafiknya. Total 4–7 adegan `cerita` per episode, tetap 15–22 adegan & 1.200–1.400 kata.
- **Shorts**: hook `hanya_shorts` sebaiknya `cerita` dengan `teks` (pertanyaan + angka, ≤ 12 kata), lalu 1 adegan grafik jawaban.
- **Dialog**: baris `{ "teks": "…", "bicara": "dimas" }` dibacakan suara pemeran itu & mulutnya bergerak. Pendek (≤ 12 kata),
  1–2 per adegan; sisanya narator. Angka di dialog tetap ditulis dengan kata.
- **Pemeran tetap** (konsisten antar-episode): `dimas` (25, gaji Rp5 jt, gampang tergoda promo/cicilan), `rani` (27, berhijab,
  gaji Rp6 jt, rapi), `sales` (wajah "penggoda": sales, teman ajak paylater, admin pinjol), `bang` (Bang Hitung, mentor berkacamata,
  yang bilang "hitung dulu").
- Latar: `dealer kantor kos hp loket(kantor layanan/pajak, antrian) sekolah(papan tulis) rumah(ruang tamu; "lebaran": true = ketupat)
  warung(kedai/UMKM) bank toko(mal/promo) jalan(luar/mudik)`. `spanduk` = tulisan utama latar (spanduk dealer/loket, papan tulis
  sekolah [array ≤ 3 baris], nama warung, diskon toko, papan jalan, ucapan rumah).
- Skema: `{ "type": "cerita", "latar": "…", "spanduk"?: "…", "teks"?: "keterangan", "teks_baris"?: n,
  "pemeran": [{ "id", "ekspresi", "pose", "x"?: 0–1, "hadap"?: "kiri|kanan" }],
  "benda": [{ "id", "baris"?: n (muncul saat baris ke-n), "x"?: 0–1, …field }],
  "gelembung": { "oleh": "dimas", "teks": "Total *Rp42 juta?!*" (*…* = merah), "jenis": "pikir|bicara", "baris": n } }`
  `ekspresi`/`pose` boleh string atau array per baris (mis. `["senang","kaget"]` → berubah di baris 2; kaget/panik = lompat kecil).
- Ekspresi: `netral senang senyum kaget bingung sedih mikir panik`. Pose: `diam kaget(tangan di pipi) tunjuk pinggang hp mikir sorak dadah`.
- Benda: `motor {warna}`, `papan {teks:[judul, besar, baris3, baris4]}`, `uang {teks}`, `dompet {teks, kosong}`, `kalender {judul, teks}`,
  `label {teks, warna, y?}` (tulisan melayang di atas), `notif {judul, teks, ikon, warna}` (di latar `hp` tersusun di layar HP),
  `tagihan {judul, teks, warna}` (kertas tagihan melayang), `celengan {teks}`.
- **Latar harus masuk akal dengan alur** (permintaan pemilik): adegan di tempat X → pakai latar X. Jika latarnya belum ada,
  **tambahkan** di `src/kartun.js` (boleh dibaca khusus bagian `LATAR`/`BENDA` & daftar `KARTUN`): tiru pola latar yang ada
  (dinding sampai y=620, lantai, garis tinta #1A1A1A, warna cerah, tanpa logo/merek asli), daftarkan namanya di `KARTUN.latar`
  dan di daftar CLAUDE.md ini, lalu sebut di laporan. Benda baru sama caranya. Nama salah → build berhenti dengan `✗`.

