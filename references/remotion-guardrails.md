# Pagar Teknis Remotion v4 (`nalarupa-remotion-guardrails`)

Seluruh proyek kode Remotion (`4.0.543`), `@remotion/three`, `@remotion/captions`, dan `@remotion/media` untuk **Nalarupa Lab** wajib mematuhi empat aturan berikut agar lolos audit TypeScript dan merender deterministik `60 FPS` tanpa error.

---

## 1. Aturan 3D (`@remotion/three` & React Three Fiber)

- **Ukuran Kanvas Eksplisit:** Wajib mengambil `{ width, height }` dari `useVideoConfig()` dan meneruskannya ke `<ThreeCanvas width={width} height={height}>`. Tanpa `width` dan `height`, kanvas akan kolaps menjadi `0x0`.
- **Determinisme Mutlak (Dilarang `useFrame`):**
  - **DILARANG keras** menggunakan `useFrame()` dari `@react-three/fiber`, `requestAnimationFrame`, `Date.now()`, timer shader mandiri (`uTime += delta`), atau `Math.random()` tanpa *seed*.
  - Seluruh animasi 3D (rotasi, posisi, skala, intensitas cahaya, posisi kamera, *instanced mesh*) wajib dihitung murni sebagai fungsi dari `useCurrentFrame()` dan `fps`.
- **Sequence di Dalam ThreeCanvas:** Setiap `<Sequence>` yang diletakkan di dalam `<ThreeCanvas>` wajib menyertakan prop **`layout="none"`** agar tidak merender elemen `<div>` HTML di dalam graf objek Three.js.

---

## 2. Aturan Animasi & CSS Markup

- **Isolasi `useCurrentFrame()`:** Panggil `useCurrentFrame()` hanya di *leaf components* yang benar-benar bergerak atau berubah tiap frame, bukan di kontainer statis tingkat atas.
- **Interpolasi Inline & Terpisah:**
  - Selalu sertakan `{ extrapolateLeft: "clamp", extrapolateRight: "clamp" }` pada `interpolate()`.
  - Jangan menggabungkan properti `transform` (`translate`, `scale`, `rotate`) dalam satu panggilan `interpolate()` secara sembrono; hitung secara terpisah dan gunakan `output: "perceptual-scale"` pada animasi skala bila relevan.
- **Larangan CSS Transition / Keyframes:** Dilarang keras memakai CSS `transition`, `@keyframes`, maupun kelas animasi Tailwind (`animate-pulse`, `animate-bounce`, `animate-spin`) karena tidak sinkron dengan *frame-by-frame rendering* Remotion.

---

## 3. Aturan Subtitle & Transkrip (`@remotion/captions`)

- **Skema `src/words.json`:** Simpan array objek berformat kompatibel tipe `Caption` dari `@remotion/captions` (`text`, `startMs`, `endMs`, `timestampMs`, `confidence`) dengan ejaan resmi bahasa Indonesia.
- **Pemuatan Asinkron:** Bila memuat `.srt` eksternal saat *runtime*, wajib membungkus proses pemuatan dengan `useDelayRender()` (`delayRender` / `continueRender`) agar frame pertama tidak dirender sebelum data siap. (Disarankan mengompilasi `src/words.json` statis lewat `scripts/prepare_voiceover.py` agar impor langsung bersifat sinkron).

---

## 4. Aturan Media, Audio, & Font (`@remotion/media`)

- **Impor Audio:** Wajib mengimpor `<Audio>` dari **`@remotion/media`** (bukan dari paket inti `remotion`), serta membungkus jalur aset lokal dengan `staticFile("voiceover.wav")` dan `staticFile("sfx.wav")`.
- **Keamanan Font:** Gunakan `@remotion/google-fonts` (`Plus Jakarta Sans` untuk judul/callout dan `Open Sans Condensed` untuk subtitle) atau pastikan berkas font lokal di `public/` benar-benar ada di dalam arsip `.zip` sebelum diserahkan agar proses render lokal tidak gagal saat `delayRender`.
