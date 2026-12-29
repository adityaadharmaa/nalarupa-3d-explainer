# Audit Pra-ZIP & Daftar Jebakan Umum (`checklist-and-gotchas.md`)

Gunakan daftar ini sebelum mengemas berkas `.zip` agar proyek langsung siap render lokal tanpa perlu revisi berulang.

---

## 1. Enam Jebakan Nyata yang Pernah Terjadi (Wajib Dicegah)

| Jebakan / Bug | Penyebab | Solusi Wajib |
|---|---|---|
| **1. Frame 0 sudah terbuka / lompat saat loop** | `openProgress` tidak bernilai `0` di `frame === 0`, atau lampu/panel belum kembali ke posisi awal di `frame === durationInFrames - 1`. | Kunci konstanta `CLOSED_POSE` identik di `frame === 0` dan `frame === durationInFrames - 1`. |
| **2. Rangka/panel menutupi *close-up*** | Tiang rangka depan atau panel yang digeser hanya bergeser sedikit sehingga tetap berdiri di tengah layar saat kamera *zoom-in*. | Geser panel dan tiang penghalang jauh keluar *camera frustum* selama fase *cutaway* terbuka. |
| **3. Garis perakitan & debu mengganggu layar** | Garis bantu perakitan terlalu tebal/tidak pudar setelah pintu terbuka, atau partikel debu berjarak terlalu dekat dengan kamera saat *close-up*. | Pudarkan garis perakitan ke `opacity: 0` begitu penutup selesai terbuka; jauhkan/pudarkan *dust motes* saat jarak kamera dekat. |
| **4. Pointer callout menabrak judul atas** | Koordinat proyeksi layar callout berada terlalu tinggi (`< 22%`) dan garisnya mengarah ke atas. | Arahkan garis penunjuk callout komponen atas ke samping/bawah dan jaga posisi pil di zona `Y = 24%–70%`. |
| **5. Panah / diagram 3D kuning melayang** | Menambahkan panah 3D melayang di atas mesin untuk menunjukkan arah putaran/aliran. | Dilarang keras memakai panah 3D melayang; tunjukkan arah gerak lewat putaran komponen asli atau pulsa aliran fisika di dalam jalur komponen. |
| **6. Video terpotong sebelum kalimat selesai** | `durationInFrames` di `timing.ts` ditulis manual lebih pendek dari durasi `.wav` yang sudah ditambah jeda. | Hitung `durationInFrames` otomatis dari durasi `ffprobe` berkas `public/voiceover.wav` final. |

---

## 2. Langkah Audit Wajib Sebelum Kemas `.zip`

1. **Verifikasi Audio (`ffprobe`):**
   ```bash
   ffprobe -v error -show_entries stream=sample_rate,channels,duration -of default=noprint_wrappers=1 public/voiceover.wav
   ffprobe -v error -show_entries stream=sample_rate,channels,duration -of default=noprint_wrappers=1 public/sfx.wav
   ```
   Pastikan keduanya `sample_rate=48000` dan `duration` `voiceover.wav` sama persis dengan `DURATION_IN_FRAMES / 60`.
2. **Audit Sintaks & Referensi Kode:**
   - Jalankan `npx tsc --noEmit` bila `node_modules` tersedia, atau periksa seluruh impor berkas (`./timing`, `./cues`, `./camera`, `./labels`, `./textures`, `./environment`, `./parts`, `./Scene`, `./Overlay`, `./Subtitles`, `./words.json`).
   - Pastikan tidak ada `useFrame(`, `Math.random()`, CSS `transition`, atau `@keyframes` di dalam `src/`.
3. **Kemasan Bersih (Tanpa `node_modules` & Tanpa Render MP4):**
   - Pastikan **tidak menjalankan `remotion render`** di *sandbox*.
   - Kemas seluruh folder proyek (termasuk `package.json`, `tsconfig.json`, `remotion.config.ts`, `src/*`, `public/voiceover.wav`, `public/sfx.wav`, dan `scripts/*`, **tanpa `node_modules`**) ke arsip `<nama-proyek>-v1.zip`.

---

## 3. Checklist Cepat Sebelum Menyerahkan

- [ ] **Judul Statis:** `≤ 2 baris`, posisi `top 11%`, ukuran font proporsional (`62px–66px`), baris 1 `#FFFFFF` & baris 2 `#FDE047`.
- [ ] **Naskah & Audio:** Durasi sesuai mode (`32–36 dtk` padat atau `39–43 dtk` klasik), `voiceover.wav` & `sfx.wav` `48000 Hz` PCM, anti-jeda ganda terverifikasi, SFX hening `0 dB` saat jeda titik balik.
- [ ] **Seamless Loop:** `Frame 0` tertutup utuh (`CLOSED_POSE`) dan identik 100% dengan `Frame Akhir`.
- [ ] **Visual 3D:** 1 habitat kontekstual *muted*, material **SOLID OPAQUE**, tanpa panah/diagram melayang, *staggered exploded teardown*, *rim light*, serta palet fisika 4 warna (`#C87533`, `#38BDF8`, `#F59E0B`, `#FF6B5B`).
- [ ] **Guardrails Remotion v4:** `<ThreeCanvas width={width} height={height}>`, deterministik murni via `useCurrentFrame()`, `<Audio>` dari `@remotion/media`.
- [ ] **Paket `.zip`:** Siap unduh beserta perintah render lokal Windows (`--gl=angle`) dan Termux Android (`--gl=swangle`).
