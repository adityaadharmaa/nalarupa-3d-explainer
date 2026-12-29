# Pipeline Audio 48 kHz & Tata Letak UI (V2.3.0)

## 1. Standar Audio 48 kHz PCM & Anti-Jeda Ganda

1. **Jangan Memotong atau Mempercepat VO:**
   - Rekam ucapan Speaker Mako dari Google AI Studio secara utuh. Dilarang mempercepat tempo (`atempo`) atau memotong suku kata.
2. **Aturan Anti-Jeda Ganda di Titik Balik:**
   - Banyak rekaman Google AI Studio sudah memiliki jeda hening alami (`0,60–1,40 detik`) di antara Babak 1 dan Babak 2.
   - Skrip `scripts/prepare_voiceover.py` wajib mengecek apakah jeda hening alami sudah ada di titik balik:
     - **Jika sudah ada jeda alami (`>= 0,60 dtk`):** Pertahankan jeda alami tersebut apa adanya dan pastikan stempel waktu `src/words.json` langsung mengikuti `.srt` tanpa menggeser ganda.
     - **Jika rekaman belum memiliki jeda di titik balik:** Sisipkan *room-tone* hening tepat **`0,80 detik`** setelah kalimat penutup Babak 1, lalu geser seluruh `startMs` dan `endMs` kata setelahnya sebesar `+800 ms` di `src/words.json`.
3. **Konversi & Durasi Eksak:**
   - Konversi `public/voiceover.wav` menjadi **`48000 Hz`, 16-bit PCM (`pcm_s16le`)**.
   - Ukur durasi akhir `public/voiceover.wav` memakai `ffprobe`, lalu tetapkan:
     ```ts
     export const FPS = 60;
     export const DURATION_IN_FRAMES = Math.ceil(exactAudioDurationSec * FPS);
     ```
     Jangan pernah menebak durasi komposisi secara manual agar akhir audio tidak terpotong.
4. **Sintesis Efek Suara (`scripts/make_sfx.py`):**
   - Hasilkan `public/sfx.wav` pada **`48000 Hz` PCM** dengan puncak level **`-14 dB` sampai `-12 dB` di bawah puncak VO** agar suara narator tetap jernih di perangkat ponsel.
   - **Wajib `0 dB` (hening mutlak)** tepat di sepanjang rentang jeda titik balik.

---

## 2. Tata Letak UI Mobile-First (`1080x1920`)

Karena **`88,0%` penonton Nalarupa Lab menonton lewat layar ponsel**, seluruh elemen teks wajib tajam dan berada di zona aman (*safe zone*):

1. **Judul Statis 2 Baris (`src/Overlay.tsx`):**
   - **Posisi:** `top: "11%"`, rata tengah, maksimal 2 baris.
   - **Ukuran & Kontras (Pembaruan V2.3.0):** Gunakan ukuran font **`62px–66px`**, *font-weight* `800`, spasi baris ketat (`lineHeight: 1.12`), dilengkapi *drop shadow* gelap yang tegas (`0 4px 16px rgba(0, 0, 0, 0.85)`) agar terbaca jelas di atas latar ruangan mana pun.
   - **Warna:** Baris 1 putih **`#FFFFFF`**, Baris 2 (kata kunci utama) kuning **`#FDE047`**.
2. **Yellow Pill Callouts (`src/labels.tsx`):**
   - **Tampilan:** Pil persegi panjang membulat dengan latar **`#FDE047`**, teks **HURUF KAPITAL** berwarna gelap **`#111827`**, garis penunjuk tipis dan titik *anchor* yang menancap tepat di pusat komponen 3D fisik.
   - **Zona Aman Vertikal:** Pastikan posisi callout dan garis penunjuknya selalu berada di rentang **`Y = 23%` hingga `72%`** agar tidak pernah menabrak judul atas (`top 11%`) maupun *subtitle* bawah (`bottom 18%`).
3. **Karaoke Subtitle (`src/Subtitles.tsx`):**
   - **Posisi:** `bottom: "18%"`, rata tengah.
   - **Kepadatan Teks:** Maksimal **2 baris**, **`2–5 kata`** per tampilan, dan **tidak boleh ada 1 kata sendirian menggantung di baris baru**.
   - **Sorotan Karaoke:** Kata yang sedang diucapkan disorot kuning **`#FDE047`** (kata lainnya putih `#FFFFFF` dengan *outline/shadow* gelap). **Lepas seluruh sorotan kuning** selama rentang jeda hening titik balik.
