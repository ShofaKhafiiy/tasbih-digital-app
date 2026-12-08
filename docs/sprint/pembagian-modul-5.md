# Sub-Sprint Paralel (2 Anggota) — Sprint Modul 5 (Bagian Demo)

Dokumen ini memecah [`sprint-modul-5.md`](./sprint-modul-5.md) menjadi **dua sub-sprint paralel** untuk tim beranggotakan **2 orang (Anggota A & Anggota B)** agar:
1. **Nol konflik file (*zero merge conflict*)** saat dikerjakan bersamaan di branch masing-masing dari basis `PRAK-MODUL-5`.
2. **Porsi beban & konsep Modul 5 seimbang** antara kedua anggota (`expo-location`, `expo-sensors`, manajemen izin, *null-safety*, dan *cleanup* *subscription*).
3. **Keduanya siap 100% untuk Tugas Pekan Demo (80%)**: PDF 5–10 halaman, sesi tanya jawab individu (20%), dan modifikasi kode langsung (30%).

---

## Peta Kerja Paralel (3 Fase)

```text
Fase 0 (15 mnt — Bareng di branch dasar dari PRAK-MODUL-5)
  Install expo-location & expo-sensors, QIBLA_CONFIG,
  src/types/device.ts + stub useDeviceLocation & useQiblaCompass
          │
          ├─────────────────────────────────────────┐
          ▼                                         ▼
Fase 1–2 (2 jam — Paralel)                Fase 1–2 (2 jam — Paralel)
Anggota A: Device Engine & Qibla Math     Anggota B: Qibla UI, Styles & Nav
Branch: feat/modul5-device-engine         Branch: feat/modul5-qibla-ui
          │                                         │
          └────────────────────┬────────────────────┘
                               ▼
Fase 3 (1 jam — Integrasi, PDF 5–10 Halaman, & Simulasi Demo Asprak)
  Merge ke PRAK-MODUL-5, uji fisik Expo Go, susun PDF 5–10 halaman,
  Cross-Explain, & latihan Live Coding Modifikasi
```

---

## Fase 0 — Kesepakatan Kontrak Bersama (Wajib Sebelum Pisah Branch)

Kerjakan singkat bersama-sama di branch dasar (atau langsung pada `PRAK-MODUL-5`) sebelum bercabang menjadi dua branch anggota:

- [x] Instalasi dependensi bersama via Expo CLI: `npx expo install expo-location expo-sensors`.
- [x] Tambahkan `QIBLA_CONFIG` (`KAABA_LAT`, `KAABA_LNG`, `MAGNETOMETER_INTERVAL_MS`, `ALIGNED_THRESHOLD_DEG`) di `src/constants/config.ts`.
- [x] Buat `src/types/device.ts` dan ekspor di `src/types/index.ts` berisi kontrak tipe bersama:
  - `LocationPermissionState` (`"granted" | "denied" | "undetermined"`)
  - `DeviceLocationData` (`latitude`, `longitude`, `accuracy`, `timestamp`)
  - `CompassReading` (`headingDeg`, `isAvailable`)
  - `QiblaState` (`headingDeg`, `qiblaBearingDeg`, `relativeQiblaDeg`, `isAligned`, `isSensorAvailable`, `errorMessage`)
- [x] Buat kerangka awal (*stub*) `src/hooks/useDeviceLocation.ts` dan `src/hooks/useQiblaCompass.ts` yang mengekspor antarmuka kembalian tetap agar Anggota B dapat langsung membangun UI kompas dan kartu lokasi dengan data *dummy* sementara tanpa menunggu Anggota A selesai menghubungkan sensor fisik.

---

## Sub-Sprint Anggota A — *Native Device Engine (`expo-location` & `expo-sensors`) & Qibla Math*

- **Branch Kerja:** `feat/modul5-device-engine`
- **Fokus Rubrik Utama:**
  - `expo-location` & manajemen *permission* (bagian dari 10%)
  - `expo-sensors` (`Magnetometer`) & *resource cleanup* (bagian dari 10%)
  - Kalkulasi matematis arah Kiblat & *error handling* terisolasi

### Kepemilikan File Eksklusif (Hanya Diedit Anggota A)

| Layer ([`../ARCHITECTURE.md`](../ARCHITECTURE.md)) | File Target | Tanggung Jawab |
| :--- | :--- | :--- |
| `src/utils/` | `src/utils/qiblaMath.ts` | Fungsi murni: `normalizeAngle`, `calculateQiblaBearing`, `calculateCompassHeading`, dan `isFacingQibla` (bebas I/O & bebas React). |
| `src/services/` | `src/services/locationService.ts` | Meminta izin foreground (`requestForegroundPermissionsAsync`) dan mengambil posisi GPS (`getCurrentPositionAsync`) dengan log `[locationService.*]`. |
| `src/services/` | `src/services/compassService.ts` | Mengecek ketersediaan `Magnetometer` (`isAvailableAsync`), mengatur interval `QIBLA_CONFIG.MAGNETOMETER_INTERVAL_MS`, dan membungkus `addListener` menjadi fungsi cleanup `() => void`. |
| `src/hooks/` | `src/hooks/useDeviceLocation.ts` | Mengganti *stub* menjadi implementasi penuh: mengelola `location`, `permissionStatus`, `isLoading`, `errorMessage`, dan `refreshLocation()`. |
| `src/hooks/` | `src/hooks/useQiblaCompass.ts` | Mengganti *stub* menjadi implementasi penuh: berlangganan kompas saat mount, menghitung `relativeQiblaDeg` & `isAligned`, serta membersihkan *listener* `.remove()` saat *unmount*. |

### Langkah Kerja Anggota A
- [ ] **A1 — Utilitas Matematika Kiblat (SRP & Murni):** Buat `src/utils/qiblaMath.ts` berisi fungsi murni perhitungan sudut *heading* dari `(x, y)` magnetometer, *great-circle bearing* menuju koordinat Ka'bah pada `QIBLA_CONFIG`, normalisasi `[0, 360)`, dan pengecekan `isFacingQibla`.
- [ ] **A2 — Layanan GPS (`locationService.ts`):** Implementasikan `requestForegroundLocationPermission()` dan `getCurrentDeviceLocation()` menggunakan `expo-location`. Tangani kondisi izin ditolak dan kegagalan sensor dengan log `[locationService.namaFungsi]` tanpa *crash*.
- [ ] **A3 — Layanan Kompas (`compassService.ts`):** Implementasikan `isCompassAvailable()` dan `subscribeCompassHeading(onReading, onError)` menggunakan `Magnetometer` dari `expo-sensors`, serta pastikan fungsi *cleanup* memanggil `subscription.remove()`.
- [ ] **A4 — Hooks Lokasi & Kompas:** Lengkapi `src/hooks/useDeviceLocation.ts` (penjagaan *mounted* + anti permintaan ganda) dan `src/hooks/useQiblaCompass.ts` (pembersihan *subscription* otomatis di `useEffect`).
- [ ] **A5 — Cek Mandiri A:** Pastikan `npx tsc --noEmit` lulus 0 error dan verifikasi tidak ada *listener* yang tetap aktif setelah hook *unmount*.

---

## Sub-Sprint Anggota B — *Qibla Compass UI, Null-Safe Cards, Styles, & Navigation*

- **Branch Kerja:** `feat/modul5-qibla-ui`
- **Fokus Rubrik Utama:**
  - Penyajian data `expo-location` & `expo-sensors` di UI secara *null-safe* (bagian dari 20%)
  - *Visual feedback* kompas, status izin interaktif, dan integrasi navigasi Expo Router
  - Kepatuhan token desain, modularitas style, dan aksesibilitas (`accessibilityRole`)

### Kepemilikan File Eksklusif (Hanya Diedit Anggota B)

| Layer ([`../ARCHITECTURE.md`](../ARCHITECTURE.md)) | File Target | Tanggung Jawab |
| :--- | :--- | :--- |
| `src/styles/` | `src/styles/components/qibla.ts` | Style dial kompas, jarum Kiblat, badge status sejajar, dan kartu koordinat menggunakan token `src/constants/`. |
| `src/styles/` | `src/styles/components.ts` | Mendaftarkan `...makeQiblaStyles(colors)` di `makeComponentStyles`. |
| `src/components/` | `src/components/qibla/QiblaCompassDial.tsx` | Komponen visual dial kompas + jarum arah Kiblat yang berputar mengikuti `relativeQiblaDeg` serta menampilkan teks sudut & indikator sejajar non-warna. |
| `src/components/` | `src/components/qibla/LocationStatusCard.tsx` | Kartu informasi `permissionStatus`, `latitude`, `longitude`, `accuracy` (dengan *null-safety* `??`), dan tombol perbarui/izinkan lokasi berproteksi `isLoading`. |
| `src/app/` | `src/app/qibla.tsx` | Layar Kompas Kiblat yang mengomposisikan `useDeviceLocation` dan `useQiblaCompass` tanpa memanggil `expo-location` atau `expo-sensors` secara langsung. |
| `src/app/` | `src/app/_layout.tsx` & `src/app/(tabs)/index.tsx` | Mendaftarkan `<Stack.Screen name="qibla" />` dan menambahkan tombol pintasan **Arah Kiblat** di Beranda. |

### Langkah Kerja Anggota B
- [ ] **B1 — Style Modular Kompas (`src/styles/components/qibla.ts`):** Definisikan `makeQiblaStyles(colors)` memakai token warna, jarak, radius, dan tipografi dari `src/constants/`, lalu agregasikan di `src/styles/components.ts`.
- [ ] **B2 — Komponen Dial Kompas (`QiblaCompassDial.tsx`):** Bangun kompas presentasional yang merotasi jarum menggunakan `transform: [{ rotate: \`${relativeQiblaDeg}deg\` }]`, menampilkan informasi sudut `heading` & `bearing`, serta *fallback* ramah bila `isSensorAvailable === false`.
- [ ] **B3 — Komponen Kartu Lokasi (`LocationStatusCard.tsx`):** Tampilkan status izin lokasi dan koordinat GPS secara *null-safe* (`location?.latitude.toFixed(6) ?? "-"`), pesan error/izin ditolak, serta tombol aksi yang nonaktif (`disabled={isLoading}`) dan menampilkan `<ActivityIndicator />` saat memuat.
- [ ] **B4 — Layar `/qibla` & Navigasi:** Buat `src/app/qibla.tsx`, daftarkan rute di `src/app/_layout.tsx`, dan pasang tombol navigasi `router.push("/qibla")` di `src/app/(tabs)/index.tsx`.
- [ ] **B5 — Cek Mandiri B:** Uji komponen menggunakan data *stub* (skenario izin `denied`, `granted` + lokasi `null`, lokasi tersedia, serta sensor tidak tersedia) dan pastikan `npx tsc --noEmit` lulus 0 error.

---

## Perbandingan Porsi & Konsep Modul 5

| Konsep Modul 5 (Demo) | Dikerjakan Langsung oleh A | Dikerjakan Langsung oleh B | Dikuasai Keduanya di Fase 3 |
| :--- | :--- | :--- | :---: |
| **`expo-location` & Permission** | `locationService.ts` + `useDeviceLocation.ts` | `LocationStatusCard.tsx` (status izin & minta ulang izin) | ✅ |
| **`expo-sensors` (`Magnetometer`)** | `compassService.ts` + `useQiblaCompass.ts` + `.remove()` | `QiblaCompassDial.tsx` (rotasi jarum & fallback sensor) | ✅ |
| **Kalkulasi & Null Safety** | `qiblaMath.ts` + sanitasi hasil GPS/sensor | *Nullish coalescing* (`??`) & *conditional rendering* UI | ✅ |
| **Arsitektur & Navigasi** | Isolasi `services/` → `utils/` → `hooks/` | `qibla.tsx`, `_layout.tsx`, & pintasan `(tabs)/index.tsx` | ✅ |
| **PDF Alur Logika (5–10 Hal)** | Bagian alur engine, math, permission, & cleanup | Bagian arsitektur layer, UI flow, null-safety, & screenshot | ✅ |

---

## Fase 3 — Integrasi, Penyusunan PDF 5–10 Halaman, Cross-Explain, & Simulasi Asprak

### 1. Merge & Verifikasi Perangkat Fisik (Expo Go)
- [ ] Merge `feat/modul5-device-engine` dan `feat/modul5-qibla-ui` ke branch `PRAK-MODUL-5`.
- [ ] Jalankan `npx tsc --noEmit` dan `npm run lint` hingga **0 error, 0 warning**.
- [ ] Uji langsung di perangkat fisik melalui `npx expo start --go`:
  1. Izin lokasi ditolak → UI menampilkan feedback aman & tombol minta ulang izin.
  2. Izin lokasi diterima → koordinat GPS (`latitude`, `longitude`, `accuracy`) & *bearing* Kiblat tampil.
  3. Perangkat diputar → kompas bergerak *real-time* dan indikator sejajar aktif saat menghadap Kiblat.
  4. Navigasi keluar dari `/qibla` → *listener* `Magnetometer` terhenti bersih tanpa warning.

### 2. Pembagian Penyusunan PDF Alur Logika Kode (5–10 Halaman — Bobot 10%)
- [ ] **Anggota A** menyusun diagram alir & narasi teknis untuk:
  - Alur `locationService.ts` (`requestForegroundPermissionsAsync` → `PermissionStatus` → `getCurrentPositionAsync`).
  - Alur `compassService.ts` + `qiblaMath.ts` (`isAvailableAsync` → `addListener` → konversi `(x, y)` → *great-circle bearing* → `subscription.remove()`).
  - Strategi *error handling* `[NamaModul.namaFungsi]` dan *cleanup* *resource*.
- [ ] **Anggota B** menyusun diagram arsitektur & narasi teknis untuk:
  - Peta layer satu arah `ARCHITECTURE.md` dan kontrak tipe `src/types/device.ts`.
  - Alur *state* UI pada `qibla.tsx`, `LocationStatusCard.tsx`, dan `QiblaCompassDial.tsx` (*loading*, *denied*, *null-safety*, dan rotasi dial).
  - Bukti tangkapan layar hasil uji aplikasi dan tabel pembagian kontribusi GitHub.
- [ ] Gabungkan kedua bagian dan ekspor ke PDF (`5–10` halaman, pastikan rapi, terbaca jelas, dan tidak kurang dari 5 atau lebih dari 10 halaman).

### 3. Checklist Siap Jawab Demo Individu (Bobot 20%)
Pastikan **Anggota A dan Anggota B sama-sama bisa menjawab** pertanyaan berikut tanpa melihat catatan:
- Mengapa `expo-location` memerlukan *foreground permission* sebelum memanggil `getCurrentPositionAsync()`, sedangkan `expo-sensors` (`Magnetometer`) dicek memakai `isAvailableAsync()`?
- Apa yang terjadi jika aplikasi mengakses `location.latitude` langsung tanpa memeriksa `location !== null`? Bagaimana cara mengatasinya di TypeScript dan JSX?
- Mengapa *subscription* `Magnetometer.addListener(...)` wajib memanggil `.remove()` di *cleanup* `useEffect`?
- Bagaimana cara kerja alur data satu arah di proyek ini dari `src/app/qibla.tsx` hingga `src/services/locationService.ts` dan `src/utils/qiblaMath.ts`?
- Mengapa fitur ini tetap bisa dijalankan di **Expo Go** (`npx expo start --go`) tanpa *custom native build*?

### 4. Latihan Modifikasi Kode Langsung (Bobot 30%)
Latih kedua anggota menyelesaikan variasi permintaan asisten lab dalam 5–10 menit secara bersih sesuai `ARCHITECTURE.md`:
- *Skenario 1:* Menambahkan *haptic feedback* (`expo-haptics`) satu kali saat kompas baru masuk ke zona sejajar Kiblat (`isAligned` berubah dari `false` ke `true`).
- *Skenario 2:* Mengubah interval pembaruan `Magnetometer` melalui `QIBLA_CONFIG.MAGNETOMETER_INTERVAL_MS` di `src/constants/config.ts` atau menambah toleransi sudut sejajar.
- *Skenario 3:* Menampilkan informasi tambahan dari `LocationObject` (mis. `altitude` atau waktu pembaruan `timestamp` yang diformat via `src/utils/`) pada `LocationStatusCard.tsx` secara *null-safe*.
