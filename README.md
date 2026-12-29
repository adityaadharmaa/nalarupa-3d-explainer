# Nalarupa 3D Explainer (`V2.3.0`)

Skill produksi animasi 3D edukasi vertikal (`1080x1920`, `60 FPS`) untuk channel **Nalarupa Lab** menggunakan **Remotion v4** dan **Three.js / React Three Fiber**, dirancang untuk alur kerja *hybrid* **Gemini + Google AI Studio + Claude Free**.

---

## Struktur Repositori

```text
nalarupa-3d-explainer/
├── SKILL.md                          # Gerbang utama V2.3.0 (alur 3 tahap & peta navigasi)
├── README.md                         # Dokumentasi repositori & panduan pemasangan
├── references/                       # Modul panduan teknis (dibaca sesuai tahap agar hemat token)
│   ├── script-and-retention.md       # Formula 2 babak (32–36 dtk padat & 39–43 dtk), hook, & TTS Mako
│   ├── diorama-and-motion.md         # 4 habitat kontekstual, palet fisika, Lemo-Opuscar, & seamless loop
│   ├── remotion-guardrails.md        # Pagar teknis Remotion v4 (@remotion/three, markup, captions, media)
│   ├── audio-and-subtitles.md        # Standar 48 kHz PCM, anti-jeda ganda titik balik, & UI layout
│   └── checklist-and-gotchas.md      # Audit pra-zip (ffprobe, tsc, Frame 0 === Frame Akhir) & jebakan umum
├── scripts/                          # Skrip Python siap salin ke proyek episode baru
│   ├── prepare_voiceover.py          # Konversi 48 kHz PCM + sinkronisasi src/words.json dari .srt
│   └── make_sfx.py                   # Sintesis SFX mekanis/energi (-14 s.d. -12 dB, 0 dB saat jeda)
└── assets/                           # Komponen UI & acuan visual baku Nalarupa Lab
    ├── reference-images/
    │   └── README.md                 # Panduan penempatan Referensi.pdf
    └── template/                     # Kerangka file komponen UI & scene standar siap pakai
        ├── Overlay.tsx               # Judul statis 2 baris (top 11%, 64px) + yellow pill callouts
        ├── Subtitles.tsx             # Karaoke subtitle (bottom 18%, lepas sorotan kuning saat jeda)
        ├── labels.tsx                # Komponen yellow pill callout + garis penunjuk presisi
        └── Scene.tsx                 # Kerangka dasar ThreeCanvas + pencahayaan natural & rim light
```

---

## Alur Kerja Hybrid (Hemat Kuota)

1. **Tahap 0 & Tahap 1 — Riset, Naskah 2 Babak, & SEO (Gemini):**
   - Menggunakan `youtube-agent` (`/yt-ideas`, `/yt-hook`, `/yt-title`, `/yt-seo`, `/yt-thumb`, `/yt-human`) dan `nalarupa-3d-explainer` untuk menyaring topik lama, menulis naskah VO `32–36` detik (`85–95` kata), serta menyusun tabel *beat* visual.
2. **Rekaman Suara TTS (Google AI Studio — Speaker Mako):**
   - Menghasilkan berkas audio `.wav` dan transkrip `.srt`.
3. **Tahap 2 & Tahap 3 — Coding 3D & Kemas `.zip` (Claude Free):**
   - Claude membaca `SKILL.md` dan berkas di `references/` serta `assets/template/`, menyusun proyek Remotion + Three.js `60 FPS`, memvalidasi audio `48 kHz` & TypeScript tanpa menjalankan render MP4 di *sandbox*, lalu mengemas `.zip` siap unduh.
4. **Render Lokal 60 FPS:**
   - **Windows (`--gl=angle`):**
     ```bash
     npm install && npx remotion render src/index.ts Main out/<nama-file>.mp4 --pixel-format=yuv420p --concurrency=2 --gl=angle
     ```
   - **Termux Android (`--gl=swangle`):**
     ```bash
     npx remotion render src/index.ts Main out/<nama-file>.mp4 --browser-executable="$(command -v chromium || command -v chromium-browser)" --pixel-format=yuv420p --concurrency=1 --gl=swangle
     ```
