# Sprint Modul 6 (Bagian Demo): Pusat Notifikasi Lokal, Push Token & Deep Linking (`expo-notifications`)

- **Status:** Draft
- **Track:** `B` (*Manual Feature — Modul 6: Push Notification — Tugas Minggu Demo*)
- **Sumber Milestone:** [`MODUL 6 - PUSH NOTIFICATION.pdf`](../milestone/MODUL%206%20-%20PUSH%20NOTIFICATION.pdf) *(Halaman 1–21)*
- **Estimasi Durasi:** `5h`
- **Prasyarat Wajib:** Baca [`../ARCHITECTURE.md`](../ARCHITECTURE.md) dan [`../specs/technical-contract.md`](../specs/technical-contract.md) agar seluruh implementasi mematuhi prinsip inti proyek (SoC, SRP, Strict Types, Fail Fast Logging, Resource Cleanup, KISS & POLA).

---

## 1. Tujuan & Cakupan Sprint (Tugas Minggu Demo)

Membangun fitur **Pusat Notifikasi Lokal, Registrasi Push Token, & Deep Linking Dalam Aplikasi** yang terintegrasi ke tema *Tasbih Digital App* dan memenuhi seluruh rubrik **Tugas Minggu Demo (80%)** pada Modul 6:

| Kriteria Rubrik Penilaian (Demo) | Bobot | Target Implementasi di Proyek |
| :--- | :---: | :--- |
| **Pemberitahuan Lokal & Terjadwal** | 5% | Konfigurasi *foreground handler* (`setNotificationHandler`), pemicu instan (`trigger: null`), pemicu tertunda (`TIME_INTERVAL`), pengingat dzikir berulang harian (`DAILY`), serta pembatalan terarah berdasarkan `notificationId` (`cancelScheduledNotificationAsync`) yang bersinergi dengan `prayerNotificationService.ts` |
| **Pendaftaran Token Push** | 5% | Validasi perangkat fisik (`Device.isDevice`), pembuatan *Android Notification Channel* (`AndroidImportance.MAX`), permintaan izin (`getPermissionsAsync` + `requestPermissionsAsync`), pengambilan `ExponentPushToken` menggunakan `projectId` dari `expo-constants`, serta tombol salin token via `expo-clipboard` |
| **Pengujian Pemberitahuan Push Jarak Jauh** | 10% | Uji pengiriman push dari cloud melalui **Expo Push Tool** (`https://expo.dev/notifications`) dengan muatan JSON kustom, serta pemahaman alur arsitektur FCM HTTP v1 (`google-services.json` vs Kunci Akun Layanan Admin SDK di EAS Credentials) dan endpoint HTTP POST `https://exp.host/--/api/v2/push/send` |
| **Penerima Pemberitahuan & Perutean Dalam Aplikasi** | 10% | Penanganan siklus hidup *Foreground* (`addNotificationReceivedListener`), *Background tap* (`addNotificationResponseReceivedListener`), dan *Cold-Start* (`getLastNotificationResponseAsync`), *dispatcher* perutean payload ke layar valid (dengan *fallback* ke `/(tabs)`), serta pembersihan `.remove()` |
| **Demo Individu: Jawab Pertanyaan** | 20% | Penguasaan menyeluruh kedua anggota atas perbedaan *Local vs Remote Push*, proses *3-way handshake* (Token, Izin, Channel), arsitektur FCM HTTP v1, siklus hidup *listener*, dan batas lapisan `ARCHITECTURE.md` |
| **Demo Individu: Menyelesaikan Tantangan (Kode Langsung)** | 30% | Kesiapan melakukan *live coding* (mis. menambah pemicu pengingat dzikir harian dengan jam kustom, membatalkan notifikasi tertentu berdasarkan ID, atau menambah rute tujuan baru pada *dispatcher* payload) |

> **Catatan Cakupan:** Sprint ini berfokus penuh pada **Tugas Minggu Demo (80%)**. Latihan *Codelab 1–3* (20%) dikerjakan terpisah sesuai instruksi praktikum agar *codebase* utama tetap bersih dan fokus pada fitur *Tasbih Digital App*.

---

## 2. Target Konsep Modul 6

- [ ] **Notifikasi Lokal vs Push Jarak Jauh:** Memahami perbedaan pemicu *offline* pada perangkat vs pemicu cloud melalui APNs / FCM HTTP v1 dan Expo Push Service (`https://exp.host/--/api/v2/push/send`).
- [ ] **Proses Komunikasi Tiga Arah (*3-Way Handshake*):** Memastikan perangkat memiliki `ExponentPushToken`, persetujuan izin sistem (*Permission Guard*), dan *Android Notification Channel* (`AndroidImportance.MAX`).
- [ ] **Penanganan Latar Depan (*Foreground Handler*):** Mengonfigurasi `Notifications.setNotificationHandler` agar spanduk peringatan dan suara tetap tampil saat aplikasi aktif di layar.
- [ ] **Pemicu Lokal & Pembatalan by ID:** Menjadwalkan notifikasi instan (`trigger: null`), tertunda (`TIME_INTERVAL`), dan berulang harian (`DAILY`) melalui `scheduleNotificationAsync`, lalu menyimpan `notificationId` untuk pembatalan selektif (`cancelScheduledNotificationAsync`).
- [ ] **Validasi Perangkat & Saluran Android:** Menggunakan `Device.isDevice` untuk mencegah pengambilan token gagal di emulator serta `setNotificationChannelAsync` untuk Android 8.0+.
- [ ] **Pengambilan `ExponentPushToken` & Clipboard:** Mengambil `projectId` secara aman lewat `expo-constants` (`Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId`), mengambil token via `getExpoPushTokenAsync`, dan menyalinnya dengan `expo-clipboard`.
- [ ] **Siklus Hidup & Pembersihan Listener:** Menangani status *Foreground*, *Background*, dan *Cold-Start* serta wajib memanggil `.remove()` pada seluruh *subscription* di *cleanup* `useEffect`.
- [ ] **Perutean Payload & Null Safety:** Memvalidasi payload JSON notifikasi pada fungsi murni dengan *whitelist* rute yang diizinkan dan *fallback* aman ke `/(tabs)` bila tujuan tidak ditentukan atau tidak valid.

---

## 3. Peta Layer & File Target (`../ARCHITECTURE.md`)

Alur dependensi tetap **satu arah** dari atas ke bawah:

```text
src/app/notifications.tsx & src/app/_layout.tsx (Screens, Layout & Navigation)
  ├──► src/components/notifications/ (LocalReminderCard, PushTokenCard, LastNotificationCard)
  ├──► src/hooks/ (useNotificationCenter.ts, useNotificationListeners.ts)
  │      ├──► src/services/pushNotificationService.ts (expo-notifications, expo-device, expo-constants, expo-clipboard)
  │      └──► src/utils/notificationRouting.ts (Validasi Payload & Resolusi Rute)
  └──► src/types/notification.ts + src/constants/config.ts + src/styles/components/notifications.ts
```

> **Catatan Dependensi & Layanan Eksisting:**
> - `expo-notifications` dan `expo-constants` **sudah terpasang** di `package.json`. Paket yang perlu ditambahkan adalah `expo-device` dan `expo-clipboard` melalui `npx expo install expo-device expo-clipboard`.
> - `src/services/prayerNotificationService.ts` yang sudah ada untuk pengingat waktu salat tetap dipertahankan dan bersinergi dengan `NOTIFICATION_CONFIG` (tidak diganti atau dihapus).

### Daftar File Target per Layer

| Layer | File Target | Peran & Batasan |
| :--- | :--- | :--- |
| **Root & Config** | `tasbih-digital-app/package.json` | Menambah dependensi `expo-device` dan `expo-clipboard` via `npx expo install`. |
| | `src/constants/config.ts` | Menambahkan `NOTIFICATION_CONFIG` (`PUSH_CHANNEL_ID`, `PUSH_CHANNEL_NAME`, `DEFAULT_DELAY_SECONDS`, `DAILY_DHIKR_HOUR`, `DAILY_DHIKR_MINUTE`, `DEFAULT_FALLBACK_ROUTE`, `EXPO_PUSH_ENDPOINT`). |
| **`src/types/`** | `src/types/notification.ts` | Kontrak tipe `NotificationPermissionState`, `ScheduledLocalReminder`, `PushRegistrationResult`, `NotificationPayloadData`, `NotificationLifecycleEvent`, dan `NotificationCenterState`. |
| | `src/types/index.ts` | Re-export tipe dari `notification.ts` (*barrel file*). |
| **`src/utils/`** | `src/utils/notificationRouting.ts` | Fungsi murni deterministik: `parseNotificationPayload`, `resolveNotificationRoute` (*whitelist* rute valid + *fallback* ke `/(tabs)`), dan `formatNotificationTimestamp` (bebas I/O & bebas React). |
| **`src/services/`** | `src/services/pushNotificationService.ts` | Membungkus `expo-notifications`, `expo-device`, `expo-constants`, dan `expo-clipboard`: setup channel Android, cek izin, registrasi `ExponentPushToken`, penjadwalan lokal (instan/tertunda/harian), pembatalan berdasarkan `notificationId`, penyalinan token, dan registrasi *listener* siklus hidup. |
| **`src/hooks/`** | `src/hooks/useNotificationCenter.ts` | Mengelola state `expoPushToken`, `permissionStatus`, `isPhysicalDevice`, `activeReminder`, `isLoading`, `errorMessage`, serta aksi `registerPushToken()`, `triggerInstantNotification()`, `scheduleDelayedReminder()`, `scheduleDailyDhikrReminder()`, `cancelActiveReminder()`, dan `copyPushToken()`. |
| | `src/hooks/useNotificationListeners.ts` | Mengelola *subscription* `Foreground`, `Background`, dan pengecekan `Cold-Start` (`getLastNotificationResponseAsync`), menyimpan `lastNotification`, menavigasikan payload via `useRouter()`, dan wajib memanggil `.remove()` saat *unmount*. |
| **`src/components/`** | `src/components/notifications/LocalReminderCard.tsx` | Kartu kontrol notifikasi lokal: tombol uji instan, tombol pengingat tertunda, tombol pengingat dzikir harian, status `notificationId` aktif, dan tombol batalkan pengingat. |
| | `src/components/notifications/PushTokenCard.tsx` | Kartu registrasi `ExponentPushToken`: status perangkat fisik (`Device.isDevice`), status izin, tampilan token (*null-safe*), tombol daftar token berproteksi `isLoading`, dan tombol salin token. |
| | `src/components/notifications/LastNotificationCard.tsx` | Kartu inspeksi notifikasi terakhir yang diterima/diketuk (*lifecycle source*, judul, isi, dan muatan JSON yang dirutekan). |
| **`src/styles/`** | `src/styles/components/notifications.ts` | Style kartu notifikasi, badge status perangkat/izin, kotak token monospaced, dan tombol aksi menggunakan token `src/constants/`. |
| | `src/styles/components.ts` | Menggabungkan `...makeNotificationStyles(colors)` ke `makeComponentStyles`. |
| **`src/app/`** | `src/app/notifications.tsx` | Layar Pusat Notifikasi yang mengomposisikan `useNotificationCenter`, `LocalReminderCard`, `PushTokenCard`, dan `LastNotificationCard` (tanpa I/O langsung). |
| | `src/app/_layout.tsx` | Mendaftarkan `<Stack.Screen name="notifications" options={{ title: "Pusat Notifikasi" }} />` dan memanggil `useNotificationListeners()` di level shell akar agar *deep linking* aktif di seluruh siklus hidup aplikasi. |
| | `src/app/(tabs)/settings.tsx` | Menambahkan pintasan akses cepat menuju `/notifications` dari layar Pengaturan. |

---

## 4. High-Level Milestones (Rencana Langkah Eksekusi)

### Langkah 1 — Setup Dependensi, Konfigurasi, & Kontrak Tipe
- [ ] Instal `expo-device` dan `expo-clipboard` menggunakan `npx expo install expo-device expo-clipboard`.
- [ ] Tambahkan `NOTIFICATION_CONFIG` ke `src/constants/config.ts` (hindari *magic numbers* dan string literal berulang untuk channel ID, durasi tunda, jam harian, serta *fallback route*).
- [ ] Definisikan kontrak tipe notifikasi di `src/types/notification.ts` lalu ekspor ulang melalui `src/types/index.ts`.

### Langkah 2 — Logika Murni Perutean & Layanan Notifikasi (`src/utils/` & `src/services/`)
- [ ] Buat `src/utils/notificationRouting.ts` berisi fungsi murni:
  - `parseNotificationPayload(rawData)` → memvalidasi `unknown` record menjadi `NotificationPayloadData` secara aman tanpa `any`.
  - `resolveNotificationRoute(payload)` → mencocokkan `screen` terhadap *whitelist* rute valid (`/(tabs)`, `/(tabs)/history`, `/(tabs)/settings`, `/qibla`, `/notifications`, `/counting`, `/dzikir/[id]`) dan mengembalikan `NOTIFICATION_CONFIG.DEFAULT_FALLBACK_ROUTE` jika kosong atau tidak valid.
  - `formatNotificationTimestamp(timestamp)` → memformat waktu penerimaan notifikasi secara deterministik.
- [ ] Buat `src/services/pushNotificationService.ts` dengan log berprefiks `[pushNotificationService.namaFungsi]`:
  - `setupPushNotificationChannel()` → membuat channel Android `AndroidImportance.MAX` dengan getaran dan suara default.
  - `registerForPushNotificationsAsync()` → validasi `Device.isDevice`, setup channel Android, cek & minta izin (`getPermissionsAsync` / `requestPermissionsAsync`), ambil `projectId` dari `expo-constants`, lalu ambil `ExponentPushToken`.
  - `scheduleLocalReminder(mode, customDelaySeconds?)` → mendukung pemicu instan (`trigger: null`), tertunda (`TIME_INTERVAL`), dan berulang harian (`DAILY`) serta mengembalikan `notificationId`.
  - `cancelLocalReminderById(notificationId)` → membatalkan notifikasi terjadwal spesifik melalui `cancelScheduledNotificationAsync`.
  - `copyPushTokenToClipboard(token)` → menyalin token melalui `expo-clipboard`.
  - Pembungkus pendaftaran *listener* (`subscribeForegroundNotification`, `subscribeNotificationResponse`, `getInitialNotificationResponse`).

### Langkah 3 — Custom Hooks Terisolasi (`src/hooks/`)
- [ ] Buat `src/hooks/useNotificationCenter.ts` yang mengelola seluruh state pusat notifikasi (`expoPushToken`, `permissionStatus`, `isPhysicalDevice`, `activeReminder`, `isLoading`, `errorMessage`) dengan guard anti *double-submit* dan penanganan error ramah pengguna.
- [ ] Buat `src/hooks/useNotificationListeners.ts` yang:
  - Menangani *Cold-Start* via `getInitialNotificationResponse()` saat mount.
  - Berlangganan *Foreground* (`addNotificationReceivedListener`) dan *Background tap* (`addNotificationResponseReceivedListener`).
  - Mengekstrak payload menggunakan `notificationRouting.ts` lalu mengarahkan pengguna via `router.push(...)` (tanpa mengulang navigasi berulang pada respons yang sama).
  - Membersihkan seluruh *subscription* via `.remove()` pada *cleanup* `useEffect`.

### Langkah 4 — Style Modular & Komponen UI (`src/styles/` & `src/components/notifications/`)
- [ ] Buat `src/styles/components/notifications.ts` memakai token dari `src/constants/` dan daftarkan di `src/styles/components.ts`.
- [ ] Buat `src/components/notifications/LocalReminderCard.tsx` untuk memicu notifikasi instan, tertunda, dan harian, serta membatalkan `notificationId` aktif.
- [ ] Buat `src/components/notifications/PushTokenCard.tsx` untuk menampilkan status `Device.isDevice`, status izin, nilai `ExponentPushToken` (*null-safe*), tombol registrasi (`disabled={isLoading}` + `<ActivityIndicator />`), dan tombol salin token.
- [ ] Buat `src/components/notifications/LastNotificationCard.tsx` untuk menampilkan log notifikasi terakhir yang masuk atau diketuk beserta hasil peruteannya.

### Langkah 5 — Layar Pusat Notifikasi & Integrasi Navigasi (`src/app/`)
- [ ] Buat `src/app/notifications.tsx` yang mengomposisikan `useNotificationCenter` dan ketiga kartu UI dengan tombol kembali yang konsisten.
- [ ] Daftarkan `<Stack.Screen name="notifications" />` dan panggil `useNotificationListeners()` di `src/app/_layout.tsx`.
- [ ] Tambahkan pintasan menu menuju `/notifications` di `src/app/(tabs)/settings.tsx`.

### Langkah 6 — Verifikasi Perangkat Fisik, Expo Push Tool, & Quality Gate
- [ ] **Uji Expo Go di Perangkat Fisik (`npx expo start --go`):**
  1. Uji notifikasi lokal instan, tertunda, harian, dan pembatalan berdasarkan `notificationId` sebelum waktu pemicu tiba (pastikan spanduk tetap tampil saat aplikasi di *foreground*).
  2. Uji registrasi token di perangkat fisik → `ExponentPushToken[...]` muncul dan dapat disalin ke clipboard (sedangkan di emulator tampil pesan informatif bahwa push jarak jauh membutuhkan perangkat fisik).
  3. Uji pengiriman push dari `https://expo.dev/notifications` dengan muatan JSON `{"screen": "/qibla"}` dan payload tidak valid `{"screen": "/tidak-ada"}`:
     - Saat **Foreground**: notifikasi tampil di layar dan tercatat pada `LastNotificationCard`.
     - Saat **Background**: mengetuk notifikasi dari baki sistem membuka layar target (`/qibla`) atau *fallback* (`/(tabs)`).
     - Saat **Cold-Start** (aplikasi ditutup penuh): mengetuk notifikasi membuka aplikasi dan langsung merutekan ke layar target.
  4. Keluar/tutup shell → seluruh *listener* dibersihkan dengan `.remove()` tanpa kebocoran memori atau warning.
- [ ] **Cek Statis:** Jalankan `npx tsc --noEmit` dan `npm run lint` hingga **0 error** dan **0 warning**.

---

## 5. Checklist Sebelum Commit (`../ARCHITECTURE.md`)

- [ ] `npx tsc --noEmit` lulus dengan `0` error.
- [ ] `npm run lint` lulus dengan `0` error dan `0` warning.
- [ ] Tidak ada panggilan langsung ke `expo-notifications`, `expo-device`, `expo-constants`, atau `expo-clipboard` dari `src/app/` maupun `src/components/`.
- [ ] Seluruh *subscription* notifikasi (`addNotificationReceivedListener`, `addNotificationResponseReceivedListener`) dibersihkan lewat `.remove()` pada *cleanup* `useEffect`.
- [ ] Seluruh akses payload notifikasi, `projectId`, dan token menerapkan *null-safety* tanpa tipe `any`.
- [ ] Tidak ada blok `catch` kosong; seluruh error dicatat dengan format `[NamaModul.namaFungsi]` dan tidak mencetak rahasia/kredensial.
- [ ] Tidak ada berkas kredensial Firebase Admin SDK (`.json`) atau kunci rahasia yang ikut ter-commit ke repositori.
- [ ] Seluruh file di `src/` memiliki header JSDoc `@file` + `@layer` berbahasa Indonesia dan tidak melebihi ~250 baris.
