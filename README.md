# Tasbih Digital (Untai)

Aplikasi mobile **Tasbih Digital** berbasis **Expo / React Native & TypeScript** dengan desain **Untai** yang adaptif terhadap **5 waktu salat** (Subuh, Zuhur, Asar, Magrib, Isya). Dibangun untuk pengalaman berdzikir yang tenang, ringan, offline-first, dan tersinkronisasi aman ke cloud melalui **Supabase**.

---

## Fitur Utama

- **Tasbih Interaktif & Animasi Kontinu:** Untaian manik diagonal yang meluncur mulus dari atas → tengah → bawah tanpa teleportasi (didukung **Reanimated 4** di UI thread), dengan aksi ketuk, seret, *undo*, *reset*, atur target cepat (`33`, `99`, `100`, `1000`, atau `1–9999`), dan opsi **Manik 3D** berbasis satu `THREE.InstancedMesh` ringan.
- **Tema Dinamis 5 Waktu Salat:** Palet warna, latar langit animasi, serta material manik (kayu saat siang, amber saat malam) otomatis mengikuti waktu salat aktif (`Ikut waktu salat`, `Terang`, atau `Gelap`). Estimasi jam perangkat mencegah kedipan tema terang sebelum jadwal API dimuat.
- **Jadwal Salat Adaptif GPS:** Mengambil jadwal 5 waktu salat harian dari **Aladhan API** (metode Kemenag RI, `method=20`) dengan prioritas koordinat GPS + *reverse geocoding* nama kota dan *fallback* otomatis ke kota Malang jika izin lokasi belum diberikan atau jaringan bermasalah.
- **Kompas Kiblat Real-Time:** Menggunakan `expo-location` dan magnetometer (`expo-sensors`) dengan dial kompas berputar, penanda arah Ka'bah, status sejajar, penanganan izin lokasi (`Izinkan lokasi`), serta panduan kalibrasi angka 8.
- **Riwayat Offline-First & Cloud Sync:** Riwayat sesi disimpan secara lokal terisolasi per akun di `AsyncStorage` (melalui `storageService.ts` + `sanitize()`), ditampilkan dalam grafik manik 7 hari, dan disinkronkan dua arah ke tabel `public.dhikr_sessions` di **Supabase** yang dilindungi **Row Level Security (RLS)**.
- **Pustaka Dzikir & Doa:** Daftar bacaan bawaan (dzikir & doa) serta dukungan menambah, menyunting, dan mengarsipkan konten kustom lokal per perangkat.
- **Pengingat Ibadah & Push Notification:** Notifikasi waktu salat otomatis (H-15 menit & tepat adzan) yang mengarah ke Kompas Kiblat saat diketuk, pengingat dzikir fleksibel dengan jam/menit bebas dan pilihan hari, serta panel diagnostik push token tersembunyi (**5× ketuk** versi aplikasi pada footer **Pengingat Ibadah**).
- **Autentikasi Aman:** Masuk/Daftar email & kata sandi via **Supabase Auth** dengan token sesi tersimpan terenkripsi di `expo-secure-store`, *auto-rehydration*, dan *route guard* anti-flicker.
- **Panduan Penggunaan:** Halaman indeks & detail panduan interaktif di dalam aplikasi yang mengikuti tema Untai aktif.

---

## Teknologi & Stack

| Kategori | Teknologi |
| :--- | :--- |
| **Framework** | Expo SDK `58`, React Native `0.88.1`, React `19.3.0`, TypeScript `~6.0` |
| **Navigasi** | `expo-router` (file-based routing, typed routes) |
| **UI & Animasi** | `react-native-reanimated` `4.7`, `react-native-svg`, `@expo/vector-icons`, Google Fonts (`Bricolage Grotesque`, `Amiri`) |
| **3D (Opsional)** | `three`, `@react-three/fiber/native`, `expo-gl` (`THREE.InstancedMesh` satu draw call) |
| **Backend & Auth** | `@supabase/supabase-js` (PostgreSQL + RLS + Auth) |
| **Penyimpanan** | `expo-secure-store` (token sesi terenkripsi), `@react-native-async-storage/async-storage` (data non-sensitif via validator `sanitize`) |
| **Perangkat & Notifikasi** | `expo-location`, `expo-sensors`, `expo-haptics`, `expo-notifications`, `expo-device`, `expo-constants`, `expo-clipboard` |
| **API Eksternal** | Aladhan Prayer Times API (metode Kemenag RI) |
| **Build & Distribusi** | EAS Build (`preview` APK Android dengan R8 minify + resource shrinking) |

---

## Arsitektur & Struktur Proyek

Proyek mengikuti prinsip **Separation of Concerns (SoC)** dengan alur ketergantungan **satu arah**:

```text
src/app/ (Routes & Screens)
   ├──► src/components/ (UI presentasional murni, PascalCase, StyleSheet)
   ├──► src/hooks/ & src/context/ (State, efek, dan Provider ter-memoisasi)
   │        └──► src/services/ (API, Storage, Auth, Sensor, Notifikasi)
   └──► src/utils/ + src/data/ + src/types/ + src/constants/ + src/styles/
```

```text
tasbih-digital-app/
├── app.json                 # Konfigurasi Expo, plugin CNG, ProGuard/R8, identitas EAS
├── app.config.js            # Injeksi dinamis GOOGLE_SERVICES_JSON dari EAS env
├── eas.json                 # Profil build development, preview (APK), production
├── .env.example             # Templat variabel lingkungan (tanpa rahasia nyata)
├── docs/
│   ├── ARCHITECTURE.md      # Standar arsitektur, batas layer, dan aturan TSDoc
│   ├── blueprint/           # Template kode contextless 1-ke-1 per direktori src/
│   ├── specs/               # Kontrak teknis aktif (technical-contract.md)
│   └── sprint/              # Indeks dan dokumen sprint proyek
└── src/
    ├── app/                 # Rute Expo Router
    │   ├── _layout.tsx      # Root layout, font loader, hierarki Provider, auth guard
    │   ├── (auth)/          # Layar login & pendaftaran akun
    │   ├── (tabs)/          # Tab utama: index (Tasbih), salat, history, qibla, settings
    │   ├── dzikir/[id].tsx  # Detail dzikir/doa & tombol mulai
    │   ├── panduan/         # Indeks & detail panduan ([...slug].tsx)
    │   ├── pustaka/         # Pustaka dzikir/doa & form konten kustom
    │   ├── notifications.tsx# Pengingat Ibadah & diagnostik push (5x tap footer)
    │   ├── counting.tsx     # Redirect rute lama ke tab Tasbih
    │   ├── recap.tsx        # Ringkasan hasil sesi
    │   └── +not-found.tsx   # Fallback 404
    ├── components/          # Komponen UI presentasional (untai/, notifications/, home/, brand/)
    ├── constants/           # Token warna, tema Untai, konfigurasi terpusat (config.ts)
    ├── context/             # State global ter-memoisasi (Auth, Settings, Sessions, ActiveSession, CustomContent, PrayerSchedule, UntaiTheme)
    ├── data/                # Dataset statis readonly (dzikir, doa, panduan)
    ├── hooks/               # Custom hook (lokasi, kompas, jadwal salat, pengingat, notifikasi, guard)
    ├── services/            # Adaptor I/O (Supabase, storageService, prayer, location, compass, push & local reminder)
    ├── styles/              # StyleSheet modular berbasis tema & re-export tema Untai
    ├── types/               # Kontrak tipe terpusat & barrel index.ts
    └── utils/               # Fungsi murni deterministik (Bezier manik, periode salat, validasi, routing)
```

---

## Prasyarat & Konfigurasi Lokal

1. **Instal dependensi:**

   ```bash
   npm install
   ```

2. **Siapkan variabel lingkungan (`.env`):**

   Salin `.env.example` menjadi `.env`, lalu isi kredensial proyek Supabase Anda (file `.env` diabaikan Git dan **tidak boleh** di-commit):

   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

3. **Konfigurasi Push Notification Android (opsional untuk lokal, wajib untuk remote push APK):**

   - Tempatkan `google-services.json` milik proyek Firebase Anda di root folder (`tasbih-digital-app/google-services.json`). File ini **tidak** di-track di Git; untuk EAS Build, unggah sebagai *secret file environment variable* bernama `GOOGLE_SERVICES_JSON`.
   - Pada Expo Go Android (SDK 53+), push token jarak jauh dinonaktifkan oleh Expo — seluruh logika push di aplikasi sudah diberi guard `isRunningInExpoGo()` sehingga notifikasi lokal dan layar lain tetap berjalan aman tanpa error.

4. **Jalankan server pengembangan:**

   ```bash
   npx expo start --go -c   # Uji cepat di Expo Go (bersihkan cache)
   npx expo start           # Mode standar
   ```

---

## Skema Database Supabase

Tabel cloud yang digunakan aplikasi adalah `public.dhikr_sessions` dengan **Row Level Security (RLS)** aktif:

- Kolom: `id`, `user_id` (merujuk `auth.uid()`), `dhikr_id`, `count`, `target`, `started_at`, `finished_at`, `created_at` (dengan *constraint* `CHECK` validasi nilai).
- Indeks: `idx_dhikr_sessions_user_finished` untuk query riwayat terurut per pengguna.
- Keamanan: `REVOKE ALL FROM anon`, `GRANT SELECT/INSERT/UPDATE/DELETE TO authenticated`, dan 4 kebijakan RLS `TO authenticated` berbasis `(SELECT auth.uid()) = user_id`.

---

## Gerbang Verifikasi Wajib

Sebelum commit atau merge, pastikan seluruh perintah berikut lulus tanpa error:

```bash
npx tsc --noEmit    # Pemeriksaan tipe statis TypeScript (0 error)
npm run lint        # Pemeriksaan ESLint Expo (0 error, 0 warning)
npx expo-doctor     # Diagnosa kompatibilitas dependensi & konfigurasi Expo
```

### Standar Kode Ringkas

- Seluruh file di `src/` berdurasi modular **≤ 250 baris** dan diawali header `@file` + `@layer`.
- Seluruh fungsi, komponen, hook, provider, service, dan utility yang diekspor wajib memiliki blok **TSDoc multi-baris Bahasa Indonesia** (`@param`, `@returns`, `@throws` bila relevan).
- Bebas tipe `any`, bebas komentar `//` receh, bebas warna hex / URL / storage key *hardcoded* di luar `src/constants/`.
- Tidak ada I/O eksternal langsung di `src/app/` maupun `src/components/`.

---

## Build Standalone APK (EAS Build)

Build APK Android menggunakan profil `preview` pada `eas.json` (menggunakan `enableMinifyInReleaseBuilds`, `enableShrinkResourcesInReleaseBuilds`, `useLegacyPackaging`, arsitektur `arm64-v8a` & `armeabi-v7a`, serta aturan ProGuard `expo-gl` di `app.json`):

```bash
npx eas-cli@latest build --platform android --profile preview --non-interactive
```

Pastikan environment `preview` di EAS telah memuat:
- `EXPO_PUBLIC_SUPABASE_URL` (plaintext)
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` (sensitive)
- `GOOGLE_SERVICES_JSON` (secret file)

---

## Dokumentasi Terkait

- [`AGENTS.md`](./AGENTS.md) — Protokol kerja AI agent, batasan lingkungan, dan konvensi Git.
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — Arsitektur lengkap, batas layer, standar kode atomik, dan standar TSDoc.
- [`docs/specs/technical-contract.md`](./docs/specs/technical-contract.md) — Kontrak UI, API, autentikasi Supabase, perangkat native, dan notifikasi.
- [`docs/blueprint/README.md`](./docs/blueprint/README.md) — Template kode *contextless* per lapisan `src/`.
- [`docs/sprint/README.md`](./docs/sprint/README.md) — Riwayat dan indeks sprint pengembangan.

---

## Konvensi Git

- **Branch:** `main` (rilis stabil), `UAP` (integrasi rilis UAP), dan `feat/modul<N>-<scope>` (pengembangan fitur).
- **Format Commit:** *Conventional Commits* (`feat(...)`, `fix(...)`, `refactor(...)`, `docs(...)`, `chore(...)`).
- Jangan pernah meng-commit `.env`, `google-services.json`, maupun kredensial Firebase Admin SDK.
