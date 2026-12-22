# Sprint Modul 5 (Bagian Demo): Kompas Kiblat & Lokasi Perangkat (`expo-location` + `expo-sensors`)

- **Status:** Draft (`sprint-generator`)
- **Track:** `B` (*Manual Feature — Modul 5: Device Access — Tugas Pekan Demo*)
- **Sumber Milestone:** [`MODUL 5 - DEVICE ACCESS.pdf`](../milestone/MODUL%205%20-%20DEVICE%20ACCESS.pdf) *(Halaman 38–39)*
- **Estimasi Durasi:** `5h`
- **Prasyarat Wajib:** Baca [`../ARCHITECTURE.md`](../ARCHITECTURE.md) dan [`../specs/technical-contract.md`](../specs/technical-contract.md) agar seluruh implementasi mematuhi prinsip inti proyek (SoC, SRP, Strict Types, Fail Fast Logging, Resource Cleanup, KISS & POLA).

---

## 1. Tujuan & Cakupan Sprint (Tugas Pekan Demo)

Membangun fitur **Kompas Kiblat Real-Time & Lokasi Perangkat** yang terintegrasi ke tema *Tasbih Digital App* dan memenuhi seluruh rubrik **Tugas Pekan Demo (80%)** pada Modul 5:

| Kriteria Rubrik Penilaian (Demo) | Bobot | Target Implementasi di Proyek |
| :--- | :---: | :--- |
| **Library Expo Device Access dari Modul** (`expo-location`) | 10% | `locationService.ts` + `useDeviceLocation.ts`: permintaan izin foreground (`requestForegroundPermissionsAsync`), pembacaan koordinat GPS (`latitude`, `longitude`, `accuracy`), dan *null-safety* |
| **Library Expo Device Access Lainnya** (`expo-sensors` — *di luar `location`, `camera`, `document-picker`*) | 10% | `compassService.ts` + `useQiblaCompass.ts`: pembacaan sensor `Magnetometer` secara *real-time* untuk menghitung arah kompas & sudut Kiblat terhadap Ka'bah |
| **PDF Dokumentasi Alur Logika Kode (5–10 Halaman)** | 10% | Dokumen `docs/laporan/alur-logika-modul-5.pdf` (5–10 halaman) berisi arsitektur lapisan, *flowchart* alur izin & GPS, *flowchart* sensor kompas + kalkulasi Kiblat, serta *error handling* |
| **Demo Individu: Jawab Pertanyaan** | 20% | Penguasaan menyeluruh kedua anggota atas alur izin, *union/null safety*, siklus hidup *listener* `.remove()`, dan batas lapisan `ARCHITECTURE.md` |
| **Demo Individu: Modifikasi Kode Langsung** | 30% | Kesiapan melakukan *live coding* (mis. mengubah interval sensor, menambah *haptic feedback* saat arah Kiblat sejajar, atau menampilkan status izin terperinci) |

> **Catatan Cakupan:** Sprint ini berfokus penuh pada **Tugas Pekan Demo (80%)**. Latihan *Codelab 1–3* (20%) dikerjakan terpisah sesuai instruksi praktikum agar *codebase* utama tetap bersih dan fokus pada fitur Kompas Kiblat.

---

## 2. Target Konsep Modul 5

- [ ] **Manajemen Permission Perangkat (`PermissionStatus`):** Memeriksa dan meminta izin foreground lokasi (`"granted" | "denied" | "undetermined"`) serta menangani penolakan izin secara aman tanpa *crash*.
- [ ] **Pembacaan GPS (`expo-location`):** `Location.requestForegroundPermissionsAsync()` dan `Location.getCurrentPositionAsync()` untuk memperoleh `LocationObject` (`coords.latitude`, `coords.longitude`, `coords.accuracy`).
- [ ] **Sensor Perangkat Tambahan (`expo-sensors`):** `Magnetometer.isAvailableAsync()`, `Magnetometer.setUpdateInterval()`, dan `Magnetometer.addListener()` yang kompatibel penuh dengan **Expo Go** (`npx expo start --go`).
- [ ] **Null Safety & Defensive UI:** Penanganan nilai `null` dengan *nullish coalescing* (`??`), *conditional rendering*, dan *fallback* aman saat sensor belum tersedia atau izin belum diberikan.
- [ ] **Kebersihan Resource:** Pembersihan *subscription* sensor (`subscription.remove()`) pada *cleanup* `useEffect` untuk mencegah kebocoran memori dan pembacaan latar belakang berlebih.
- [ ] **Dokumentasi Alur Logika (PDF 5–10 Halaman):** Penjelasan terstruktur alur data dari *hardware* → `services/` → `utils/` → `hooks/` → `components/` → `app/`.

---

## 3. Peta Layer & File Target (`../ARCHITECTURE.md`)

Alur dependensi tetap **satu arah** dari atas ke bawah:

```text
src/app/qibla.tsx (Screen & Navigation)
  ├──► src/components/qibla/ (QiblaCompassDial, LocationStatusCard)
  ├──► src/hooks/ (useDeviceLocation.ts, useQiblaCompass.ts)
  │      ├──► src/services/ (locationService.ts, compassService.ts)
  │      └──► src/utils/qiblaMath.ts (Kalkulasi Sudut Kiblat & Heading)
  └──► src/types/device.ts + src/constants/config.ts + src/styles/components/qibla.ts
```

### Daftar File Target per Layer

| Layer | File Target | Peran & Batasan |
| :--- | :--- | :--- |
| **Root & Config** | `tasbih-digital-app/package.json` | Menambah dependensi `expo-location` dan `expo-sensors` via `npx expo install`. |
| | `src/constants/config.ts` | Menambahkan `QIBLA_CONFIG` (`KAABA_LAT`, `KAABA_LNG`, `MAGNETOMETER_INTERVAL_MS`, `ALIGNED_THRESHOLD_DEG`). |
| **`src/types/`** | `src/types/device.ts` | Kontrak tipe `LocationPermissionState`, `DeviceLocationData`, `CompassReading`, dan `QiblaState`. |
| | `src/types/index.ts` | Re-export tipe dari `device.ts` (*barrel file*). |
| **`src/utils/`** | `src/utils/qiblaMath.ts` | Fungsi murni deterministik: `normalizeAngle`, `calculateQiblaBearing`, `calculateCompassHeading`, dan `isFacingQibla` (bebas I/O & bebas React). |
| **`src/services/`** | `src/services/locationService.ts` | Membungkus `expo-location` (`requestForegroundLocationPermission`, `getCurrentDeviceLocation`) dengan logging `[locationService.*]`. Tidak boleh bergantung pada UI/Context. |
| | `src/services/compassService.ts` | Membungkus `expo-sensors` (`Magnetometer`: `isCompassAvailable`, `subscribeCompassHeading`) dengan cleanup `.remove()` dan logging `[compassService.*]`. |
| **`src/hooks/`** | `src/hooks/useDeviceLocation.ts` | Mengelola state `location`, `permissionStatus`, `isLoading`, `errorMessage`, serta fungsi `refreshLocation()`. |
| | `src/hooks/useQiblaCompass.ts` | Mengelola *subscription* `Magnetometer` dengan cleanup otomatis saat *unmount*, menggabungkan *heading* perangkat dengan *bearing* Kiblat dari `qiblaMath.ts`. |
| **`src/components/`** | `src/components/qibla/QiblaCompassDial.tsx` | Komponen visual dial kompas + jarum arah Kiblat yang berputar mulus dan indikator status sejajar Kiblat. |
| | `src/components/qibla/LocationStatusCard.tsx` | Kartu status izin lokasi, koordinat (`latitude`, `longitude`, `accuracy`), serta tombol minta ulang izin / perbarui GPS. |
| **`src/styles/`** | `src/styles/components/qibla.ts` | Style dial kompas, jarum, kartu koordinat, dan badge status izin menggunakan token `src/constants/`. |
| | `src/styles/components.ts` | Menggabungkan `makeQiblaStyles(colors)` ke `makeComponentStyles`. |
| **`src/app/`** | `src/app/qibla.tsx` | Layar Kompas Kiblat yang mengomposisikan `useDeviceLocation`, `useQiblaCompass`, `QiblaCompassDial`, dan `LocationStatusCard` (tanpa I/O langsung). |
| | `src/app/_layout.tsx` | Mendaftarkan `<Stack.Screen name="qibla" options={{ title: "Arah Kiblat" }} />`. |
| | `src/app/(tabs)/index.tsx` | Menambahkan tombol/pintasan akses cepat menuju `/qibla` dari beranda aplikasi. |
| **Dokumentasi Demo** | `docs/laporan/alur-logika-modul-5.pdf` | Laporan PDF **5–10 halaman** yang mendokumentasikan alur logika kode secara lengkap (tidak perlu di-commit bila hanya untuk unggah LMS, atau simpan terorganisir sesuai ketentuan kelas). |

---

## 4. High-Level Milestones (Rencana Langkah Eksekusi)

### Langkah 1 — Setup Dependensi, Konfigurasi, & Kontrak Tipe
- [ ] Instal `expo-location` dan `expo-sensors` menggunakan `npx expo install expo-location expo-sensors`.
- [ ] Tambahkan `QIBLA_CONFIG` (`KAABA_LAT: 21.4225`, `KAABA_LNG: 39.8262`, `MAGNETOMETER_INTERVAL_MS: 100`, `ALIGNED_THRESHOLD_DEG: 5`) ke `src/constants/config.ts`.
- [ ] Definisikan kontrak tipe perangkat dan Kompas Kiblat di `src/types/device.ts` lalu ekspor ulang melalui `src/types/index.ts`.

### Langkah 2 — Logika Murni Kiblat & Layanan Native (`src/utils/` & `src/services/`)
- [ ] Buat `src/utils/qiblaMath.ts` berisi fungsi murni:
  - `normalizeAngle(deg)` → menormalisasi sudut ke rentang `[0, 360)`.
  - `calculateQiblaBearing(latitude, longitude)` → menghitung *great-circle bearing* ke koordinat Ka'bah di `QIBLA_CONFIG`.
  - `calculateCompassHeading(x, y)` → mengonversi pembacaan magnetometer `(x, y)` menjadi sudut arah utara dalam derajat `[0, 360)`.
  - `isFacingQibla(headingDeg, bearingDeg, thresholdDeg)` → menentukan apakah perangkat menghadap arah Kiblat.
- [ ] Buat `src/services/locationService.ts` untuk meminta izin foreground (`requestForegroundPermissionsAsync`) dan mengambil koordinat GPS (`getCurrentPositionAsync`) lengkap dengan `try/catch` dan log `[locationService.namaFungsi]`.
- [ ] Buat `src/services/compassService.ts` untuk mengecek ketersediaan `Magnetometer` (`isAvailableAsync`), mengatur interval pembacaan (`QIBLA_CONFIG.MAGNETOMETER_INTERVAL_MS`), dan mengembalikan fungsi *cleanup* `() => subscription.remove()`.

### Langkah 3 — Custom Hooks Terisolasi (`src/hooks/`)
- [ ] Buat `src/hooks/useDeviceLocation.ts` yang mengelola `location`, `permissionStatus`, `isLoading`, `errorMessage`, serta aksi `refreshLocation()` dengan guard *mounted* dan anti *double-request*.
- [ ] Buat `src/hooks/useQiblaCompass.ts` yang berlangganan sensor kompas melalui `compassService`, menghitung `headingDeg`, `qiblaBearingDeg`, `relativeQiblaDeg`, serta `isAligned`, dan wajib membersihkan *subscription* pada *teardown* `useEffect`.

### Langkah 4 — Komponen Presentasional & Style Modular (`src/components/qibla/` & `src/styles/`)
- [ ] Buat `src/styles/components/qibla.ts` dengan token dari `src/constants/` dan daftarkan di `src/styles/components.ts`.
- [ ] Buat `src/components/qibla/QiblaCompassDial.tsx` untuk menampilkan kompas, rotasi jarum arah Kiblat, sudut derajat, dan indikator visual non-warna saat arah sejajar Kiblat.
- [ ] Buat `src/components/qibla/LocationStatusCard.tsx` untuk menampilkan status izin, nilai `latitude`, `longitude`, `accuracy` (dengan *null-safety* `?? "Tidak diketahui"`), serta tombol `Izinkan Lokasi` / `Perbarui Lokasi` dengan `disabled={isLoading}` dan `<ActivityIndicator />`.

### Langkah 5 — Layar Kompas Kiblat & Integrasi Navigasi (`src/app/`)
- [ ] Buat `src/app/qibla.tsx` yang menghubungkan `useDeviceLocation` dan `useQiblaCompass` ke `QiblaCompassDial` dan `LocationStatusCard` serta menyediakan tombol kembali.
- [ ] Daftarkan `<Stack.Screen name="qibla" />` pada `src/app/_layout.tsx` dan tambahkan tombol pintasan **Arah Kiblat** pada `src/app/(tabs)/index.tsx`.

### Langkah 6 — Penyusunan PDF Dokumentasi Alur Logika Kode (5–10 Halaman)
Susun dokumen PDF (`5–10` halaman) dengan struktur berikut:
- [ ] **Halaman 1:** Sampul, identitas kelompok (Anggota A & Anggota B), ringkasan fitur *Kompas Kiblat & Lokasi Perangkat* di *Tasbih Digital App*.
- [ ] **Halaman 2:** Peta arsitektur 1-arah (`src/app/` → `components/` → `hooks/` → `services/` + `utils/`), alasan pemisahan tanggung jawab (*SoC/SRP*), dan kontrak tipe `src/types/device.ts`.
- [ ] **Halaman 3–4:** Alur logika `expo-location` (*flowchart* `requestForegroundPermissionsAsync` → percabangan `PermissionStatus` `granted`/`denied` → `getCurrentPositionAsync` → *null-safety* pada `LocationObjectCoords` & UI).
- [ ] **Halaman 5–6:** Alur logika `expo-sensors` (`Magnetometer`) + matematika Kiblat (*flowchart* `isAvailableAsync` → `setUpdateInterval` → `addListener` → konversi `(x, y)` ke *heading* → *great-circle bearing* Ka'bah → *cleanup* `.remove()`).
- [ ] **Halaman 7–8:** Penanganan *edge case*, *error handling* berprefiks `[NamaModul.namaFungsi]`, alur *custom hooks* (`useDeviceLocation` & `useQiblaCompass`), serta pembagian tugas & kontribusi GitHub kedua anggota.
- [ ] *(Opsional Halaman 9–10)*: *Screenshot* hasil uji di Expo Go (status izin ditolak, izin diberikan, GPS terbaca, kompas bergerak sejajar Kiblat) dan ringkasan kesiapan modifikasi.

### Langkah 7 — Verifikasi Rubrik Demo & Quality Gate
- [ ] **Uji Expo Go di Perangkat Fisik (`npx expo start --go`):**
  1. Tolak izin lokasi → `LocationStatusCard` menampilkan pesan penolakan yang ramah dan tombol minta ulang izin tanpa *crash*.
  2. Berikan izin lokasi → `latitude`, `longitude`, dan `accuracy` tampil lengkap dan bearing Kiblat terhitung akurat.
  3. Putar perangkat fisik → dial/jarum kompas bergerak responsif mengikuti `Magnetometer` dan status sejajar muncul saat selisih sudut `<= 5°`.
  4. Keluar dari layar `/qibla` → *subscription* `Magnetometer` berhenti bersih (`.remove()` terpanggil, tidak ada log error/warning).
- [ ] **Cek Statis:** Jalankan `npx tsc --noEmit` dan `npm run lint` hingga **0 error** dan **0 warning**.

---

## 5. Checklist Sebelum Commit (`../ARCHITECTURE.md`)

- [ ] `npx tsc --noEmit` lulus dengan `0` error.
- [ ] `npm run lint` lulus dengan `0` error dan `0` warning.
- [ ] Tidak ada panggilan langsung ke `expo-location` atau `expo-sensors` dari `src/app/` maupun `src/components/`.
- [ ] Seluruh *subscription* `Magnetometer` dibersihkan lewat `.remove()` pada *cleanup* `useEffect`.
- [ ] Seluruh penanganan data `LocationObject` dan sensor menerapkan *null-safety* (`??`, *early return*, *conditional rendering*).
- [ ] Tidak ada blok `catch` kosong; seluruh error dicatat dengan format `[NamaModul.namaFungsi]`.
- [ ] Seluruh file di `src/` memiliki header JSDoc `@file` + `@layer` berbahasa Indonesia dan tidak melebihi ~250 baris.
- [ ] PDF dokumentasi alur logika kode berjumlah **5–10 halaman** siap dipresentasikan saat demo.
