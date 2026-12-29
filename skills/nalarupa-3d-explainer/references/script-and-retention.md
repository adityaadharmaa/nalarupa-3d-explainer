# Panduan Naskah & Retensi (Tahap 1 — V2.3.0)

## 1. Dua Mode Format Shorts

Berdasarkan audit analitik retensi (*Viewed vs Swiped Away* dan *Average Percentage Viewed*), gunakan salah satu dari dua mode berikut:

### A. Formula Padat Retensi Tinggi (Default Mulai `NLR-038`)
- **Durasi & Panjang VO:** **`32–36 detik`**, **`85–95 kata`**.
- **Tanpa Kalimat Jembatan Lambat:** Pangkas kalimat pengantar seperti *"Coba intip ke dalamnya"*. Langsung masuk ke penjelasan mekanisme tepat setelah kalimat *hook*, dan buka cangkang *cutaway* secara *instant* pada detik **`00:01,50–00:01,80`**.
- **Struktur 2 Babak Eskalasi:**
  1. **Hook (`0–3,5 detik`):** Pola kontras `"..., kok ... bisa ...?"` atau ancaman/konsekuensi nyata (maksimal 12 kata).
  2. **Babak 1 (`3,5–19 detik` — Jawaban Inti):** Membedah mekanisme kerja normal lewat 1–2 komponen fisik utama.
  3. **Jeda Hening Titik Balik (`0,80–1,15 detik` di `± detik ke-19`):** Diposisikan tepat sebelum lapisan masalah kedua atau kegagalan sistem.
  4. **Babak 2 (`20–31 detik` — Konsekuensi Kritis):** Menunjukkan apa yang terjadi saat komponen pengaman bekerja atau gagal mencegah kerusakan.
  5. **Seamless Loop Outro (`31–35 detik`):** Kalimat penutup yang menyambung mulus secara tata bahasa ke kalimat *hook* awal tanpa kartu penutup dan tanpa ajakan *subscribe*.

### B. Formula Klasik (`39–43 detik`)
- **Durasi & Panjang VO:** **`39–43 detik`**, **`100–115 kata`**.
- Dipakai bila topik memiliki 3–4 sub-rakitan berurutan yang membutuhkan ruang penjelasan lebih panjang (Babak 1 `0–22 dtk` $\rightarrow$ Jeda `0,80 dtk` $\rightarrow$ Babak 2 `23–40 dtk` $\rightarrow$ *Seamless loop outro*).

---

## 2. Format Long-Form
- **Durasi:** **`4–6 menit`**, dibagi menjadi **`4–5 bab cutaway`** yang masing-masing membahas satu sub-sistem.
- **Akhir Video:** Sertakan **`15 detik` ruang *end screen*** di akhir tanpa memotong penjelasan inti.

---

## 3. Aturan Bahasa, Anti-Ban, & TTS Speaker Mako

1. **Sapaan & Gaya Bahasa:**
   - Wajib memakai sapaan **"kamu"** atau **"kalian"**.
   - **Dilarang keras:** `"lo"`, `"gua"`.
   - **Dilarang istilah klise:** `"cairan khusus"`, `"bahan rahasia"`, `"komponen ajaib"`. Selalu sebut **nama material atau komponen asli** (misalnya *coolant* etilena glikol, lilitan tembaga, cakram bimetal, sekring termal keramik, *seal* karet nitril).
2. **Pemisahan Teks TTS vs. Teks Subtitle (`words.json`):**
   - **Naskah VO untuk Google AI Studio (Speaker Mako):**
     - **Dilarang menulis nama warna visual** di dalam naskah VO (jangan tulis *"kabel merah"*, *"cahaya biru"*, atau *"panah kuning"*). Warna hanya hadir di visual 3D.
     - **Eja seluruh singkatan secara fonetik:** `"be te es"` (BTS), `"ce ve te"` (CVT), `"e el ce be"` (ELCB), `"er ce ce be"` (RCCB), `"pe de"` (PD), `"pe el en"` (PLN), `"ga en"` (GaN).
   - **Teks Subtitle (`src/words.json`) & Callout:**
     - Tetap memakai **ejaan resmi** (`BTS`, `CVT`, `ELCB`, `RCCB`, `PD`, `PLN`, `GaN`).
3. **Verifikasi Fakta Teknis:**
   - Jangan mengarang spesifikasi suhu, tegangan, atau urutan kerja komponen. Jika ragu, verifikasi terlebih dahulu atau tandai sebagai asumsi teknis.

---

## 4. Standar Judul & *Related Video* (Sinergi `youtube-agent`)

- **Judul Shorts (`< 60 karakter` agar tidak terpotong di layar HP):**
  - Prioritaskan pola rasa ingin tahu visual **`"Intip Isi ..."`** atau konsekuensi nyata (terbukti menahan `66,5%` *Viewed* dibanding pola deskriptif *"Cara Kerja..."* yang memicu `57,1%` *Swiped Away*).
- **Pemetaan *Related Video*:**
  - Wajib menautkan **Short ke Short** di dalam klaster topik yang sama (Kelistrikan ke Kelistrikan, Perangkat Rumah Tangga ke Perangkat Rumah Tangga, Otomotif ke Otomotif, Gadget ke Gadget).
