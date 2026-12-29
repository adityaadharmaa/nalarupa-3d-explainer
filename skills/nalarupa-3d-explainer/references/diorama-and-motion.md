# Diorama 3D Kontekstual, Koreografi Gerak, & Seamless Loop (V2.3.1)

## 1. Empat Kategori Latar Kontekstual 3D

Latar video **bukan studio abu-abu polos** dan **bukan layar grid gelap**. Bangun 1 potongan lingkungan nyata (*stylized diorama*) yang sesuai dengan habitat asli objek:

| Kategori Habitat | Contoh Topik | Elemen Latar 3D |
|---|---|---|
| **Outdoor Pemukiman / Alam** | Tower BTS, pompa air sumur, panel surya | Langit cerah/sore lembut dengan `THREE.Fog`, hamparan rumput/tanah, jalan aspal lingkungan, siluet bukit/pohon low-poly, rumah warga sederhana |
| **Garasi / Teras / Jalan Raya** | Transmisi CVT motor, rem cakram hidrolik, gardan | Lantai keramik garasi atau potongan jalan aspal berkanstin dengan dinding bata/kayu hangat |
| **Interior Rumah / Ruangan** | Kipas angin, dispenser air panas, pelampung kloset, setrika, MCB, ELCB | Potongan sudut ruangan: dinding cat krem/hangat *muted*, lantai keramik/kayu, kabinet atau meja yang relevan |
| **Meja Kerja / Lab** | Baterai HP, *fast charger* GaN, kamera OIS, RAM/SSD, CPU vs GPU | Meja kerja rapi beralas *mat* silikon dengan peralatan kerja low-poly statis di tepi meja |

- **Hierarki Kontras:** Saturasi dan kontras latar dibuat **lebih lembut (*muted*)** agar objek utama yang dibedah menjadi elemen paling tajam di layar.
- **Optimasi Geometri & Mikro-Relief:** Gunakan geometri primitif Three.js, **`THREE.InstancedMesh`** untuk elemen berulang (keramik, rumput, debu cahaya), serta tekstur prosedural **`THREE.CanvasTexture` + Sobel `normalMap`** dari `assets/template/textures.ts` (deterministik ber-seed, tanpa aset eksternal) agar ringan dirender **60 FPS**.

---

## 2. Pencahayaan Natural, Tone Mapping, Rim Light, & Palet Fisika

- **Pencahayaan Berlapis & Color Grading Ringan:**
  - Aktifkan **`THREE.ACESFilmicToneMapping`** dengan `toneMappingExposure = 1.05` pada `gl` di `ThreeCanvas` (`assets/template/Scene.tsx`) untuk mempertegas pemisahan bayangan lembut dan kilau logam tanpa beban GPU.
  - Gunakan `HemisphereLight` lembut + `DirectionalLight` utama hangat (`shadow-mapSize` `1024×1024`, `shadow-normalBias={0.02}`) + *contact shadow* di bawah objek utama.
  - Tambah **1 `DirectionalLight` *rim light* tipis** dari sudut belakang-samping untuk menegaskan siluet komponen hero serta memantulkan guratan mikro dari `normalMap` saat *close-up*.
- **Palet Warna Fisika Wajib Konsisten** (dilarang dipakai sebagai warna dekorasi latar):
  - **Tembaga / logam mekanis / baja tahan karat / grafit:** `#C87533`
  - **Energi listrik normal / sinyal / data / air dingin / ion:** Cyan `#38BDF8`
  - **Gerak mekanis / gesekan / katup / tekanan / kilatan kontak:** Amber `#F59E0B`
  - **Panas ekstrem / tegangan tinggi / beban berlebih / arus bocor:** Coral Red `#FF6B5B`
- **Material Wajib Solid Opaque & Kebersihan Permukaan:**
  - Seluruh bodi, rangka, dan komponen internal harus memakai material **solid opaque** (`transparent: false`). Hindari material transparan yang memicu *depth-sorting glitch* dan dilarang memunculkan panah 3D atau ikon abstrak melayang.
  - Pertahankan permukaan *cutaway* tetap bersih dan terbaca jelas di layar HP. Hindari *weathering* kotoran/karat menyeluruh; gunakan perubahan tekstur/warna lokal **hanya saat Babak 2** membahas bagian yang aus atau panas berlebih.
  - **Dilarang memakai *Planar Reflection* (`THREE.Reflector`) atau `EffectComposer` + *Bloom* berat** karena merender adegan multi-pass sehingga menggandakan durasi render lokal 60 FPS dan rawan *lag* pada `--gl=angle`/`--gl=swangle`.

---

## 3. Koreografi Gerak Sinematik (Adaptasi Lemo-Opuscar di Three.js)

1. ***Staggered Exploded Teardown* & Garis Bantu Perakitan (`parts.tsx`):**
   - Saat membuka penutup dan memisahkan lapisan komponen internal (misalnya penutup luar -> insulasi/rangka -> kumparan/katup -> sensor), gerakkan tiap lapisan secara bertahap (*staggered delay* `3–5` frame) menggunakan kurva *non-linear physics easing* (`expoOut` / `cubicOut`).
   - Sertakan garis bantu perakitan yang sangat tipis (`radius 0.0025`, warna putih hangat lembut) **hanya selama transisi membuka dan menutup**—pudarkan hingga `opacity = 0` saat adegan penjelasan inti berlangsung agar tidak melintang di depan komponen *close-up*.
2. ***Non-Linear Physics Easing* (`timing.ts`, `parts.tsx`, `camera.ts`):**
   - Hindari gerak linier datar (`linear`). Gunakan kurva `cubicOut` atau `expoOut` pada seluruh perpindahan komponen dan kamera.
3. ***Zero Dead Frames* / *Micro-Motion* Deterministik (`Scene.tsx`, `parts.tsx`):**
   - Saat kamera diam atau komponen berada dalam posisi terbuka, hidupkan adegan dengan gerak mikro berbasis `useCurrentFrame()`: getaran mekanis halus saat mesin bekerja, denyut *emissive* komponen aktif (`Math.sin(frame * ...)`), dan partikel debu cahaya halus (`THREE.InstancedMesh` ber-seed tetap, radius `0.004–0.006`, dijauhkan dari lensa saat *close-up*).
   - **Wajib Amplop Nol di Ujung:** Kalikan seluruh amplitudo *micro-motion* dengan faktor amplop (`envelope`) yang bernilai tepat **`0`** di `frame === 0` dan `frame === durationInFrames - 1`.

---

## 4. Aturan Kamera & Seamless Loop 100%

- **Konstanta `CLOSED_POSE`:** Definisikan satu status baku `CLOSED_POSE` (seluruh panel, pintu, tombol, dan kran tertutup rapat, `openProgress = 0`, `envelope = 0`, sudut kamera awal) lalu terapkan identik pada **`frame === 0`** dan **`frame === durationInFrames - 1`**.
- **Instant Cutaway (`00:01,50–00:01,80`):** Di `frame === 0` objek masih tertutup utuh, lalu mulai membuka cepat pada detik `1,5–1,8` (atau `0,3–1,5` pada mode klasik).
- **Pengosongan Jalur Pandang (*Camera Frustum*):** Saat fase *cutaway* terbuka, geser panel depan dan tiang rangka penghalang jauh ke luar bidang pandang kamera agar tidak pernah membelah tampilan *close-up* Babak 1 maupun Babak 2.
- **Ritme Kamera:** Ganti sudut kamera (*orbit* / *push-in* / *cutaway* dalam diorama yang sama) setiap **`3–5 detik`**, dan **wajib lakukan perpindahan sudut tepat setelah jeda hening titik balik** menuju komponen Babak 2.
- **Penutupan Akhir:** Tutup kembali seluruh lapisan komponen secara *staggered* terbalik pada `2,5–3,5` detik terakhir hingga menyatu presisi ke `CLOSED_POSE`.
