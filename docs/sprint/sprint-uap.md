# Sprint UAP: Relevansi Produk Lintas Modul, Sinkronisasi Cloud & Kesiapan Standalone APK

- **Status:** Aktif
- **Track:** `UAP` (*Penyempurnaan Produk Modul 1–6, Cloud Sync Supabase & Build Standalone APK*)
- **Sumber Milestone:** `MODUL-UAP.pdf` *(Halaman 1–5 — Ujian Akhir Praktikum Pemrograman Mobile)*
- **Estimasi Durasi:** `6h`
- **Prasyarat Wajib:** Baca [`../ARCHITECTURE.md`](../ARCHITECTURE.md) dan [`../specs/technical-contract.md`](../specs/technical-contract.md) agar seluruh implementasi mematuhi prinsip inti proyek (SoC, SRP, Strict Types, Fail Fast Logging, Resource Cleanup, KISS & POLA).

---

## 1. Tujuan, Prinsip Produk, & Pemetaan Rubrik UAP

Menyempurnakan *Tasbih Digital App* dari Modul 1 hingga Modul 6 agar seluruh fitur yang tampil kepada pengguna benar-benar relevan dengan kebutuhan ibadah harian, sinkron lintas perangkat via cloud, bebas bug, serta memenuhi 100% rubrik **Ujian Akhir Praktikum (`MODUL-UAP.pdf` hal. 5)**:

1. **Zero UI Formalitas:** Tidak ada panel uji teknis, tombol "Uji 5 Detik", kotak mentah `ExponentPushToken`, atau *debug log* yang tampil di antarmuka pengguna biasa.
2. **Setiap Modul = Manfaat Ibadah Nyata:** Seluruh teknologi praktikum (Modul 1–6) tersambung ke alur ibadah harian yang natural bagi pengguna.
3. **100% Siap Live Demo & Q&A UAP:** Pengujian teknis (seperti *remote push* dari `https://expo.dev/notifications`) tetap dapat dilakukan secara mulus saat demonstrasi tanpa mengotori UI utama.

| Kriteria Rubrik Penilaian (UAP) | Bobot | Target Implementasi di Proyek |
| :--- | :---: | :--- |
| **Functional Implementation (Modul 1–6)** | 40% | Seluruh syarat Modul 1–6 aktif dan bermanfaat nyata: Tasbih 2D/3D + Rekap, rute terhubung penuh, API Jadwal Salat adaptif GPS + `Promise` eksplisit (`resolve`/`reject`), Cloud Sync Supabase + *offline-first* per akun, Kompas Kiblat + PDF Modul 5 di repo, serta Pengingat Ibadah lokal & *remote push* di Standalone APK |
| **UI/UX & Code Quality** | 15% | Antarmuka bersih tanpa panel formalitas, ikon peluncur kustom `logo-tasbih.png`, nama tampilan `"Tasbih Digital"`, arsitektur berlapis sesuai `ARCHITECTURE.md` (≤ 250 baris/file, 0 error `tsc` & `lint`) |
| **Q & A Section (Maks. 5 Menit)** | 15% | Penguasaan menyeluruh arsitektur *offline-first* + Supabase RLS, alur GPS ke Aladhan API, *3-way handshake* & FCM HTTP v1, serta mekanisme *deep linking* notifikasi |
| **Video Showcase (Maks. 1 Menit)** | 10% | Video gaya iklan mencari investor yang menyorot nilai produk asli (Login, Beranda 3D Tasbih & Jadwal Salat GPS, Fokus & Rekap, Riwayat Cloud, Kompas Kiblat, dan Pengingat Ibadah) tanpa tampilan debug |
| **Presentation (Maks. 4 Menit + QR APK)** | 10% | Slide presentasi ringkas beserta **QR Code unduh Standalone APK** dari `eas build -p android --profile preview` |
| **Live Demo** | 10% | Demonstrasi langsung pada Standalone APK di perangkat Android fisik (termasuk uji *remote push* via panel diagnostik tersembunyi 5x tap footer) |

---

## 2. Target Relevansi & Kepatuhan Per Modul (Modul 1–6)

- [ ] **Modul 1 (Basic Syntax & UI + Branding):**
  - Mengganti seluruh ikon peluncur & splash bawaan Expo (`icon.png`, `android-icon-foreground.png`, `splash-icon.png`) dengan aset kustom `logo-tasbih.png` dan menyelaraskan konfigurasi `app.json`.
  - Memastikan nama tampilan perangkat tetap `"Tasbih Digital"`.
- [ ] **Modul 2 (State, Hooks, & Navigasi):**
  - Menghubungkan rute yatim `/panduan` lewat baris menu **"Panduan Penggunaan"** di layar Pengaturan (sekalian memperbarui isi panduan agar mencakup Kompas Kiblat & Pengingat Ibadah).
  - Menghubungkan rute yatim `/dzikir/[id]` lewat tombol info bacaan pada kartu dzikir di Beranda agar pengguna bisa membaca lafaz Arab besar, arti, dan target anjuran sebelum memulai fokus.
  - Mengamankan tombol kembali pada `src/app/qibla.tsx` (`router.canGoBack() ? router.back() : router.replace("/(tabs)")`) untuk skenario *Cold-Start* dari ketukan notifikasi waktu salat.
- [ ] **Modul 3 (Asynchronous Programming & API Call):**
  - Memperbarui `prayerService.ts` agar mendukung endpoint Aladhan berbasis koordinat GPS (`timings?latitude=...&longitude=...&method=20` standar Kemenag RI) saat lokasi tersedia, dengan *fallback* otomatis ke `"Malang, Indonesia"` bila GPS belum aktif, serta menampilkan indikator sumber lokasi jadwal pada `PrayerTimesBar`.
  - Menambahkan helper `fetchWithTimeout` di `prayerService.ts` menggunakan konstruktor eksplisit `new Promise((resolve, reject) => ...)` guna menutup syarat penggunaan `.then()`, `.resolve()`, dan `.reject()`.
- [ ] **Modul 4 (Database Cloud & Autentikasi):**
  - Menambahkan sinkronisasi riwayat sesi dzikir ke tabel cloud Supabase (`public.dhikr_sessions`) dengan arsitektur *offline-first*: cache `AsyncStorage` terisolasi per `user.id` (`@tasbih/sessions/v1:<uid>` & `@tasbih/active/v1:<uid>`) sehingga data aman saat *app restart*, terisolasi antar akun, dan tersinkronisasi lintas perangkat.
  - Menampilkan sapaan nama akun pengguna secara nyata di Beranda.
  - Menghapus field `callsign` yang tidak terpakai pada `src/services/authService.ts` dan `src/types/auth.ts`.
- [ ] **Modul 5 (Device Access & Repositori):**
  - Mempertahankan Kompas Kiblat (`expo-location` + `expo-sensors` + `expo-haptics`) dan mencopot dependensi yatim `expo-camera` serta `expo-document-picker` dari `package.json` agar APK lebih ringan dan bebas izin yang tidak relevan.
  - Menyalin `laporan-alur-logika-modul-5.pdf` ke dalam `tasbih-digital-app/docs/` agar ikut ter-commit dan ter-push ke repositori GitHub kelompok.
- [ ] **Modul 6 (Push Notifications — Rombak ke "Pengingat Ibadah"):**
  - Mengubah layar `/notifications` dari panel debug menjadi halaman **Pengingat Ibadah**:
    1. Toggle **Pengingat Waktu Salat** (H-15 menit & tepat adzan, tersimpan di `SettingsContext`) dengan *deep linking* `data: { screen: "/qibla" }` saat notifikasi diketuk.
    2. Toggle **Pengingat Dzikir Pagi** (default `06:00`) dan **Pengingat Dzikir Petang** (default `18:00`) dengan pemilih jam/menit sendiri (`DAILY` trigger), pembatalan terarah berdasarkan `notificationId` saat toggle dimatikan, dan *deep linking* ke halaman dzikir.
    3. Registrasi `ExponentPushToken` berjalan otomatis & senyap di latar belakang saat izin notifikasi aktif.
  - **Hidden Demo Diagnostics (5x Tap Footer):** Ketuk teks versi aplikasi (`Tasbih Digital v1.0.0`) di footer 5 kali berturut-turut untuk memunculkan panel diagnostik tersembunyi (salin `ExponentPushToken`, uji notifikasi cepat, dan log payload *foreground/background/cold-start*) khusus untuk **Live Demo UAP**.

---

## 3. Prasyarat Skema Cloud Supabase (Modul 4)

Sebelum menguji sinkronisasi cloud pada Fase 2, jalankan SQL berikut pada **SQL Editor** di Supabase Dashboard proyek:

```sql
CREATE TABLE IF NOT EXISTS public.dhikr_sessions (
  id text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  dhikr_id text NOT NULL,
  count integer NOT NULL CHECK (count >= 0),
  target integer NOT NULL CHECK (target >= 1),
  started_at bigint NOT NULL CHECK (started_at > 0),
  finished_at bigint NOT NULL CHECK (finished_at > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_dhikr_sessions_user_finished
  ON public.dhikr_sessions (user_id, finished_at DESC);

ALTER TABLE public.dhikr_sessions ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.dhikr_sessions FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.dhikr_sessions TO authenticated;

CREATE POLICY "Users can view own dhikr sessions"
  ON public.dhikr_sessions
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert own dhikr sessions"
  ON public.dhikr_sessions
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update own dhikr sessions"
  ON public.dhikr_sessions
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete own dhikr sessions"
  ON public.dhikr_sessions
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);
```

---

## 4. Peta Layer & File Target (`../ARCHITECTURE.md`)

Alur dependensi tetap **satu arah** dari atas ke bawah dengan batas maksimal ~250 baris per file:

| Layer | File Target | Peran & Batasan |
| :--- | :--- | :--- |
| **Root & Assets** | `app.json`, `package.json`, `assets/images/` | Ganti `icon.png`, `android-icon-foreground.png`, dan `splash-icon.png` dengan `logo-tasbih.png`; copot `expo-camera` & `expo-document-picker`. |
| **Docs** | `docs/laporan-alur-logika-modul-5.pdf` | Salinan dokumen PDF alur logika Modul 5 (5–10 halaman) agar ikut ter-push ke GitHub kelompok. |
| **`src/constants/`** | `src/constants/config.ts` | Tambah konfigurasi default Pengingat Dzikir Pagi (`06:00`), Dzikir Petang (`18:00`), metode Kemenag (`20`), timeout HTTP, serta versi aplikasi. |
| **`src/types/`** | `src/types/settings.ts`, `src/types/notification.ts`, `src/types/auth.ts`, `src/types/prayer.ts` | Tambah preferensi pengingat ibadah (toggle & jam/menit pagi/petang), tipe koordinat/sumber jadwal salat, dan hapus `callsign` dari `auth.ts`. |
| **`src/utils/`** | `src/utils/notificationRouting.ts`, `src/utils/sessionSync.ts` *(jika perlu)* | Perbarui helper rute pengingat ibadah & penggabungan (*merge/dedup*) sesi lokal dan cloud secara deterministik (bebas I/O). |
| **`src/services/`** | `src/services/pushNotificationService.ts`, `src/services/prayerNotificationService.ts`, `src/services/prayerService.ts`, `src/services/sessionSyncService.ts`, `src/services/authService.ts` | Bungkus sinkronisasi Supabase `dhikr_sessions`, `fetchWithTimeout` (`new Promise((resolve, reject) => ...)`), jadwal salat koordinat GPS, *deep link* `/qibla` di notifikasi salat, penjadwalan/pembatalan dzikir pagi/petang, dan registrasi token senyap. |
| **`src/context/`** | `src/context/SettingsContext.tsx`, `src/context/SessionsContext.tsx`, `src/context/ActiveSessionContext.tsx` | Simpan preferensi pengingat ibadah; isolasi kunci `AsyncStorage` per `user.id` dan sinkronkan `SessionsContext` ke Supabase secara *offline-first*. |
| **`src/hooks/`** | `src/hooks/useNotificationCenter.ts`, `src/hooks/usePrayerSchedule.ts`, `src/hooks/usePrayerReminders.ts` | Kelola state Pengingat Ibadah + 5x tap hidden diagnostics; integrasikan koordinat GPS ke jadwal salat dan hormati toggle pengingat salat. |
| **`src/components/`** | `src/components/notifications/*`, `src/components/home/PrayerTimesBar.tsx`, `src/components/home/DhikrCarousel.tsx` | Komponen UI Pengingat Ibadah (toggle salat, jadwal pagi/petang + kontrol jam), panel diagnostik tersembunyi, badge sumber lokasi jadwal salat, dan tombol info `/dzikir/[id]`. |
| **`src/styles/`** | `src/styles/components/notifications.ts`, `src/styles/components/home.ts`, `src/styles/components/prayer.ts` | Penyesuaian token style untuk kontrol waktu dzikir, panel tersembunyi, dan tombol info kartu dzikir. |
| **`src/app/`** | `src/app/notifications.tsx`, `src/app/(tabs)/index.tsx`, `src/app/(tabs)/settings.tsx`, `src/app/qibla.tsx` | Layar **Pengingat Ibadah**, sapaan user di Beranda, tautan `/panduan` + label menu baru di Pengaturan, dan guard back *cold-start* di `qibla.tsx`. |

---

## 5. High-Level Milestones (Langkah Eksekusi Terurut)

### Fase 1 — Modul 6: Rombak `/notifications` Menjadi "Pengingat Ibadah"
- [x] Perbarui `SettingsContext` dan `src/types/settings.ts` untuk menyimpan preferensi **Pengingat Waktu Salat** (`boolean`), serta jadwal **Dzikir Pagi** dan **Dzikir Petang** (status aktif, jam, menit, dan `notificationId`).
- [x] Tambahkan `data: { screen: "/qibla" }` pada notifikasi waktu salat di `prayerNotificationService.ts` dan hubungkan `usePrayerReminders` ke status toggle pengingat salat.
- [x] Perbarui `pushNotificationService.ts` dan `useNotificationCenter.ts` untuk menjadwalkan/membatalkan pengingat harian pagi/petang berdasarkan `notificationId` serta menjalankan registrasi `ExponentPushToken` secara senyap ketika izin aktif.
- [x] Rombak UI `src/app/notifications.tsx` dan `src/components/notifications/` menjadi layar **Pengingat Ibadah** yang bersih, ditambah fitur **5x Tap** pada teks versi di footer untuk membuka panel diagnostik tersembunyi (salin token & inspeksi payload *live demo*).

### Fase 2 — Modul 4: Cloud Sync Supabase & Isolasi Data Per Akun
- [x] Jalankan skema SQL `public.dhikr_sessions` + RLS di Supabase Dashboard *(diterapkan via Supabase MCP: migrasi `drop_unused_codelab_tables` & `create_dhikr_sessions_with_rls`)*.
- [x] Buat `src/services/sessionSyncService.ts` untuk membaca (`select`), menyimpan (`upsert`), dan menghapus (`delete`) sesi milik `auth.uid()` di Supabase.
- [x] Perbarui `SessionsContext.tsx` dan `ActiveSessionContext.tsx` agar memakai kunci `AsyncStorage` berbasis `user.id` serta menyinkronkan `SessionsContext` ke cloud secara *offline-first* (tahan *app restart* dan sinkron antar perangkat).
- [x] Tampilkan sapaan nama pengguna di header Beranda (`src/app/(tabs)/index.tsx`) dan bersihkan field `callsign` di `authService.ts` & `src/types/auth.ts`.

### Fase 3 — Modul 3: Jadwal Salat Adaptif GPS & `Promise` Timeout
- [x] Tambahkan helper `fetchWithTimeout` di `src/services/prayerService.ts` menggunakan `new Promise((resolve, reject) => ...)` untuk menangani batas waktu permintaan jaringan secara eksplisit.
- [x] Perbarui `prayerService.ts` dan `usePrayerSchedule.ts` agar mengambil jadwal salat Kemenag RI (`method=20`) dari koordinat GPS bila izin lokasi tersedia, dengan *fallback* otomatis ke `"Malang, Indonesia"`, serta tampilkan sumber lokasi pada `PrayerTimesBar.tsx`.

### Fase 4 — Modul 2: Hubungkan Rute `/panduan` & `/dzikir/[id]` + Guard `qibla.tsx`
- [x] Tambahkan baris menu **"Panduan Penggunaan"** menuju `/panduan` di `src/app/(tabs)/settings.tsx` dan perbarui konten `src/data/guides.ts` agar mencakup Kompas Kiblat dan Pengingat Ibadah.
- [x] Tambahkan tombol info pada kartu dzikir di `DhikrCarousel.tsx` / `src/app/(tabs)/index.tsx` untuk membuka `/dzikir/[id]`.
- [x] Tambahkan *fallback* navigasi aman `router.canGoBack() ? router.back() : router.replace("/(tabs)")` pada tombol kembali di `src/app/qibla.tsx`.

### Fase 5 — Modul 1, Modul 5, & Kelengkapan Pra-Build APK
- [x] Ganti `assets/images/icon.png`, `android-icon-foreground.png`, dan `splash-icon.png` dengan `logo-tasbih.png` serta selaraskan konfigurasi `app.json`.
- [x] Copot dependensi yatim `expo-camera` dan `expo-document-picker` dari proyek (`npm uninstall` / `package.json`).
- [x] Salin `laporan-alur-logika-modul-5.pdf` ke `tasbih-digital-app/docs/laporan-alur-logika-modul-5.pdf`.

### Sub-Fase 5B — Perapian & Verifikasi Layanan Eksternal (Firebase & Expo/EAS)
- [x] Daftarkan `EXPO_PUBLIC_SUPABASE_URL` dan `EXPO_PUBLIC_SUPABASE_ANON_KEY` pada **EAS Environment Variables** (profil `preview` & `development`), plus `GOOGLE_SERVICES_JSON` dan `app.config.js` agar Standalone APK dapat terhubung ke Supabase & Firebase secara aman.
- [x] Verifikasi kecocokan `google-services.json`, `android.package` (`com.usernameku.tasbihdigital`), dan proyek EAS (`@usernamekus-team/prak-mobile-m6-demo` / `2944bc53-6645-4a5f-8983-08d44bf7f600`).
- [ ] *(Opsional)* Aktifkan **Leaked Password Protection** di Supabase Dashboard (`Auth -> Password Security`).

### Fase 6 — Verifikasi, Build Standalone APK, & Deliverables UAP
- [x] Jalankan `npx tsc --noEmit` (`0` error), `npm run lint` (`0` error, `0` warning), dan `npx expo-doctor`.
- [x] Jalankan build cloud: `npx eas-cli@latest build -p android --profile preview` hingga menghasilkan **Standalone APK** + tautan/QR Code unduh (`https://expo.dev/accounts/usernamekus-team/projects/prak-mobile-m6-demo/builds/1adb8166-78c8-4ff5-9cb3-2d3b2a01024e`).
- [ ] Uji langsung seluruh fitur Modul 1–6 pada perangkat Android fisik via **Standalone APK** (Login/Logout & Cloud Sync, Tasbih 2D/3D, Jadwal Salat GPS, Kompas Kiblat, Pengingat Ibadah lokal, dan *Remote Push* via `https://expo.dev/notifications` lewat panel diagnostik 5x tap).
- [ ] Siapkan deliverables non-kode: **Video Showcase** (≤ 1 menit), **PPT Presentasi** (≤ 4 menit + QR Code APK), persiapan **Live Demo & Q&A** (≤ 5 menit), serta commit & push seluruh pembaruan ke GitHub.

---

## 6. Checklist Sebelum Commit & Build APK (`../ARCHITECTURE.md` & `MODUL-UAP.pdf`)

- [ ] `npx tsc --noEmit` lulus dengan `0` error.
- [ ] `npm run lint` lulus dengan `0` error dan `0` warning.
- [ ] Tidak ada panel debug/formalitas yang terlihat di UI utama tanpa pemicu tersembunyi (5x tap versi).
- [ ] Seluruh file di `src/` memiliki header JSDoc `@file` + `@layer` berbahasa Indonesia dan tetap modular (≤ 250 baris).
- [ ] Tidak ada I/O langsung (`fetch`, `supabase`, `expo-notifications`, `expo-location`, `AsyncStorage`) di `src/app/` maupun `src/components/`.
- [ ] Ikon peluncur aplikasi sudah menggunakan `logo-tasbih.png` (bukan ikon bawaan Expo) dan nama aplikasi adalah `"Tasbih Digital"`.
- [ ] File `docs/laporan-alur-logika-modul-5.pdf` sudah tersimpan di dalam repositori GitHub proyek.
- [ ] Tidak ada kredensial rahasia (`.env` atau service account `.json`) yang ikut ter-commit.
- [ ] Standalone APK (`--profile preview`) sudah diuji langsung di perangkat Android fisik dan QR Code unduhnya sudah siap di slide PPT.
