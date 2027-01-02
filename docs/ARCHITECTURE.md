# Arsitektur Proyek — Tasbih Digital App

Dokumen ini menetapkan struktur arsitektur, batas ketergantungan antar-lapisan, dan standar kode tingkat atomik untuk menjaga konsistensi, keamanan, keterpeliharaan, serta keterlacakan kode bagi tim beranggotakan dua orang.

> **Korelasi Lintas Dokumen Langsung:**
> - Template kode *contextless* yang dipetakan 1-ke-1 per direktori sumber dikelola di [`./blueprint/README.md`](./blueprint/README.md).
> - Kontrak antarmuka, skema data, validasi, dan pemetaan error dikelola di [`./specs/README.md`](./specs/README.md).

---

## 1. Enam Prinsip Inti Proyek dan Arsitektur

### 1.1 Separation of Concerns (SoC) dan Batas Dependency Inversion
Setiap lapisan memiliki satu tanggung jawab terdefinisi dengan alur ketergantungan **satu arah** dari lapisan luar menuju lapisan inti:

```text
src/app/ (Screens & Routes)
    │
    ├──► src/components/ (UI Components)
    │
    ├──► src/hooks/ & src/context/ (State, Side Effects & Flow)
    │        │
    │        └──► src/services/ (API, Storage, Auth, Notifications)
    │
    └──► src/utils/ + src/data/ + src/types/ + src/constants/ + src/styles/
```

**Aturan Keras:**
- Lapisan presentasi (`src/app/` dan `src/components/`) **dilarang** memanggil `fetch()`, `AsyncStorage`, `expo-secure-store`, klien Supabase, API perangkat keras/sensor, maupun `expo-notifications` secara langsung. Seluruh I/O eksternal wajib diisolasi di dalam `src/services/` dan diekspos ke UI melalui `src/hooks/` atau `src/context/`.
- Lapisan logika murni (`src/utils/`) wajib bersifat deterministik, bebas efek samping (*side-effect-free*), bebas I/O, dan bebas dari React hook maupun komponen UI.
- Lapisan layanan (`src/services/`) dan kontrak data (`src/types/`) **dilarang** bergantung pada komponen UI atau React Context.
- Seluruh operasi baca/tulis `AsyncStorage` wajib melewati `getStorageJson` dan `setStorageJson` pada `src/services/storageService.ts` dengan fungsi validator `sanitize`.

### 1.2 Single Responsibility Principle (SRP)
- Setiap file wajib menangani satu tanggung jawab yang jelas batasannya.
- Apabila sebuah screen, komponen, hook, atau service melampaui batas modularitas (~200–250 baris), pecah tanggung jawabnya ke fungsi pembantu murni di `src/utils/`, pengelola state/efek di `src/hooks/`, dan sub-komponen presentasional di `src/components/<fitur>/`.

### 1.3 Kontrak Eksplisit (Definisi Data Terpusat)
- Seluruh model domain, Data Transfer Objects (DTO), skema validasi, dan tipe hasil operasi wajib didefinisikan secara terpusat di dalam `src/types/` dan diekspor ulang melalui *barrel file* `src/types/index.ts`.
- Penggunaan tipe longgar yang memintas pemeriksaan statis (seperti `any`) dilarang keras, demikian pula pemrosesan payload eksternal tanpa validasi.
- Deklarasikan tipe parameter dan tipe nilai balik (*return type*) secara eksplisit pada seluruh fungsi, metode, hook, dan antarmuka publik.

### 1.4 Fail Fast dan Pencatatan Error yang Aman Keamanan
- Validasi data yang berasal dari jaringan, berkas, penyimpanan lokal, maupun input pengguna sebelum diproses lebih lanjut.
- Dilarang menulis blok penanganan error kosong (seperti `catch {}` atau `.catch(() => undefined)`) pada operasi I/O.
- Setiap pencatatan error wajib menyertakan asal modul dan fungsi menggunakan format prefiks seragam:
  ```text
  [NamaModul.namaFungsi] <ringkasan error>
  ```
  *(Gunakan `console.error` untuk kegagalan fatal dan `console.warn` untuk kondisi non-fatal.)*
- **Keamanan Log dan Respons:** Dilarang mencetak token autentikasi JWT, kata sandi plaintext, kunci API/enkripsi, atau header `Authorization` ke log konsol maupun pesan error UI.

### 1.5 KISS dan Principle of Least Astonishment (POLA)
- Pilih implementasi paling sederhana dan jelas dengan pola *early return* dibandingkan percabangan bersarang dalam.
- Penamaan direktori, file, dan simbol wajib mencerminkan lapisan arsitekturnya:
  - Custom React hooks: `use...ts` di dalam `src/hooks/`
  - Modul layanan eksternal: `...Service.ts` (atau klien terisolasi) di dalam `src/services/`
  - Provider state global: `...Context.tsx` di dalam `src/context/`
  - Kontrak tipe domain: definisi di dalam `src/types/` dan ekspor ulang di `src/types/index.ts`

### 1.6 Kebersihan Resource, Immutabilitas, dan Keamanan Runtime
- **Pembersihan Siklus Hidup dan Resource:** Bersihkan seluruh *listener*, *subscription* (seperti `onAuthStateChange` maupun *notification listener* melalui `.remove()`), *stream*, dan timer pada saat *teardown* siklus hidup komponen/efek guna mencegah kebocoran memori dan *listener* ganda.
- **Operasi Asinkron Terkendali:** Lindungi operasi jaringan dan eksternal dengan penanganan kegagalan yang eksplisit serta pastikan komputasi berat tidak memblokir responsivitas antarmuka utama.
- **Integritas Data dan Keamanan Persistensi:** Dilarang memutasi state bersama atau argumen fungsi secara langsung (*in-place*); terapkan pembaruan data secara immutabel, batasi kolom penulisan secara eksplisit pada operasi basis data, dan cegah penyisipan atribut sensitif pada output serialisasi.

---

## 2. Struktur Direktori dan Peta Tanggung Jawab Layer

| Direktori / Layer | Tanggung Jawab Utama | Konvensi Penamaan | Batas Ketergantungan |
| :--- | :--- | :--- | :--- |
| `src/app/` | Routing berbasis berkas (Expo Router), komposisi halaman, navigasi, proteksi rute, dan dialog konfirmasi (`Alert`). | `_layout.tsx`, `index.tsx`, `(group)/`, `[param].tsx` | Bergantung pada `components/`, `hooks/`, `context/`, `types/`, `constants/`, `styles/`; dilarang melakukan I/O eksternal langsung. |
| `src/components/` | Komponen UI presentasional per area fitur (`auth/`, `brand/`, `home/`, `navigation/`, `tasbih/`, `ui/`). | `PascalCase.tsx` | Bergantung pada `types/`, `constants/`, `styles/`, serta komponen anak; dilarang mengakses `services/` langsung. |
| `src/hooks/` | Custom React hooks untuk state terisolasi, *side-effect*, dan pengawal rute yang reusable. | `use<Nama>.ts` | Dapat mengakses `context/`, `services/`, `utils/`, `types/`, `constants/`. |
| `src/context/` | Manajemen state global aplikasi dan sinkronisasi siklus hidup sesi atau persistensi. | `<Domain>Context.tsx` | Mengorkestrasi `services/`, `utils/`, `types/`, `constants/`; bebas dari detail layout UI. |
| `src/services/` | Komunikasi eksternal: HTTP API, pembungkus `AsyncStorage`, `expo-secure-store`, klien cloud, izin perangkat, dan notifikasi. | `<domain>Service.ts` / `<client>.ts` | Hanya bergantung pada `utils/`, `types/`, `constants/`; dilarang mengimpor UI maupun React Context. |
| `src/utils/` | Fungsi pembantu murni (validasi input, format tanggal, perhitungan statistik, utilitas jadwal). | `camelCase.ts` | Hanya bergantung pada `types/` dan `constants/`; bebas hook, bebas I/O, bebas efek samping. |
| `src/types/` | Definisi interface, union type, DTO, dan kontrak tipe domain bersama. | `<domain>.ts` + `index.ts` | Tidak bergantung pada lapisan implementasi mana pun. |
| `src/data/` | Dataset statis bawaan aplikasi (daftar dzikir, konten panduan). | `camelCase.ts` | Hanya bergantung pada `types/`. |
| `src/constants/` | Token desain (`colors`, `spacing`, `typography`, `motion`, `assets`) dan konfigurasi terpusat (`config.ts`). | `camelCase.ts` | Independen terhadap lapisan logika dan UI. |
| `src/styles/` | StyleSheet terpusat berbasis tema (`useAppStyles`), dipartisi per modul fitur di `components/`. | `global.ts`, `components.ts`, `components/<fitur>.ts`, `index.ts` | Hanya bergantung pada `constants/` dan `context/ThemeContext`. |

---

## 3. Standar Kode Level Atomik (Tingkat File, Fungsi, dan Baris)

1. **Larangan Konfigurasi Hardcoded, Rahasia, dan Magic Numbers**
   - Seluruh kunci penyimpanan (`STORAGE_KEYS`), batas numerik (`SESSION_CONFIG`), durasi timer/debounce, URL API, kota default, dan tag konfigurasi (`PRAYER_CONFIG`) wajib dipusatkan di `src/constants/config.ts`.
   - Kredensial, kunci publik/anonim layanan cloud, dan pengaturan lingkungan wajib disimpan di berkas `.env` (disertai templat `.env.example`), tidak pernah ditulis literal di dalam kode sumber maupun di-commit ke kontrol versi.

2. **DRY, Immutabilitas, dan Batas Modularitas File**
   - Dilarang menduplikasi rumus bisnis, aturan validasi, atau transformasi data lintas file; konsolidasikan logika murni yang dapat digunakan ulang ke dalam `src/utils/`.
   - Hasilkan salinan baru saat memperbarui state atau struktur data alih-alih memutasi referensi sumber di tempat.
   - Modularisasi setiap file yang melampaui ~200–250 baris menjadi unit-unit yang lebih kecil dan fokus.

3. **Idempotensi, Validasi Spesifik Operasi, dan Pencegahan Double-Submit**
   - Batasi pengulangan otomatis hanya pada operasi idempoten; dilarang mengulang operasi mutasi data secara otomatis tanpa mekanisme pengaman.
   - Apabila suatu validator menangani alur pembuatan dan pembaruan dengan aturan berbeda, pisahkan aturan validasinya secara eksplisit menurut jenis operasi.
   - Kontrol pengiriman atau aksi asinkron interaktif wajib memberlakukan status nonaktif (*disabled*) dan indikator pemuatan saat proses berlangsung untuk mencegah pengiriman ganda.

4. **Modularitas UI, Token Desain, dan Aksesibilitas**
   - Gunakan token desain terpusat dari `src/constants/` dan `useAppStyles()` dari `src/styles/`.
   - Tambahkan style komponen baru pada file modul fitur yang sesuai di `src/styles/components/<fitur>.ts` lalu gabungkan melalui `src/styles/components.ts`; dilarang menumpuk style di satu file monolitik.
   - Penuhi standar aksesibilitas antarmuka seluler dengan pelabelan aksesibilitas yang jelas, indikator fokus/status non-warna, kontras yang memadai, dan tata letak responsif tanpa luapan horizontal.

5. **Dokumentasi Kode Wajib (Standar TSDoc/JSDoc Indonesia)**
   - Setiap file `.ts` dan `.tsx` di dalam `src/` wajib diawali header TSDoc/JSDoc multi-baris dalam bahasa Indonesia:
     ```ts
     /**
      * @file Ringkasan singkat tanggung jawab file ini.
      * @layer <NamaLayer>
      */
     ```
   - Setiap **fungsi, komponen, hook, context provider, fungsi layanan, dan fungsi utilitas** yang diekspor **wajib** menggunakan blok TSDoc/JSDoc multi-baris berbahasa Indonesia yang memuat:
     - Ringkasan singkat perilaku/tujuan.
     - `@param` untuk setiap parameter (atau `@param props` pada komponen React yang menerima properti).
     - `@returns` untuk setiap fungsi/komponen yang mengembalikan nilai (non-`void`).
     - `@throws` bila fungsi dapat melempar error eksplisit (mis. hook context di luar Provider).
   - Format TSDoc satu baris (`/** ... */`) **hanya** diperbolehkan untuk konstanta, *type alias*, *interface*, dan properti *interface*.
   - Dilarang meninggalkan komentar inline `//` receh di dalam badan fungsi/style (kecuali arahan `eslint-disable` yang benar-benar wajib).

6. **Pemrograman Defensif dan Sanitasi Data**
   - Arahkan seluruh data yang dibaca dari penyimpanan lokal maupun respons API eksternal melalui validator skema eksplisit atau fungsi `sanitize()` sebelum digunakan agar data lama atau rusak tidak memicu kegagalan runtime.
   - Simpan data sensitif (seperti token sesi JWT dan kredensial privat) secara eksklusif di penyimpanan terenkripsi perangkat keras (`expo-secure-store`) tanpa mekanisme *fallback* otomatis ke penyimpanan teks biasa yang tidak terenkripsi.

7. **Kepatuhan Gerbang Verifikasi**
   - Seluruh perubahan kode wajib lolos pemeriksaan tipe statis, pemeriksaan linter/gaya kode, dan skenario verifikasi proyek sebelum integrasi cabang.

---

## 4. Checklist Kepatuhan Arsitektur Sebelum Commit

- [ ] Ketergantungan antar-file mengikuti alur satu arah tanpa pelanggaran lintas lapisan.
- [ ] Tidak ada `fetch()`, `AsyncStorage`, `expo-secure-store`, klien database, API perangkat keras, atau `expo-notifications` yang dipanggil langsung dari `src/app/` maupun `src/components/`.
- [ ] Seluruh akses `AsyncStorage` melewati `src/services/storageService.ts` disertai fungsi `sanitize`.
- [ ] Tidak ada file yang melampaui ambang modularitas tanpa pemecahan tanggung jawab.
- [ ] Seluruh tipe domain, DTO, dan tipe kembalian dideklarasikan eksplisit di `src/types/` tanpa penggunaan `any`.
- [ ] Tidak ada blok penanganan error kosong; seluruh log error mengikuti format `[NamaModul.namaFungsi]` dan tidak membocorkan rahasia.
- [ ] Tidak ada konfigurasi, URL, batas angka, atau kredensial yang di-*hardcode* di luar `src/constants/config.ts` dan `.env`.
- [ ] Pembaruan state bersifat immutabel, dan seluruh *listener*, *subscription*, serta timer dibersihkan pada saat *teardown*.
- [ ] Seluruh file dan simbol yang diekspor di dalam `src/` memenuhi standar JSDoc `@file` + `@layer`.
- [ ] Nama berkas rute di `src/app/` tidak diubah atau dipindahkan sembarangan karena Expo Router bergantung pada struktur berkas rute.
- [ ] Seluruh gerbang verifikasi proyek lolos dengan nol error dan berkas `.env` tidak ikut ter-commit.
