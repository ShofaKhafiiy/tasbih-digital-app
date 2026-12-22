# Sub-Sprint Paralel (2 Anggota) — Sprint Modul 6 (Bagian Demo)

Dokumen ini memecah [`sprint-modul-6.md`](./sprint-modul-6.md) menjadi **dua sub-sprint paralel** untuk tim beranggotakan **2 orang (Anggota A & Anggota B)** agar:
1. **Nol konflik file (*zero merge conflict*)** saat dikerjakan bersamaan di branch masing-masing dari basis `PRAK-MODUL-6`.
2. **Porsi beban & konsep Modul 6 seimbang** antara kedua anggota (notifikasi lokal & pembatalan by ID, `ExponentPushToken`, channel Android, siklus hidup *Foreground/Background/Cold-Start*, dan *deep linking* dalam aplikasi).
3. **Keduanya siap 100% untuk Tugas Minggu Demo (80%)**: sesi tanya jawab individu (20%) dan tantangan modifikasi kode langsung (30%).

---

## Peta Kerja Paralel (3 Fase)

```text
Fase 0 (15 mnt — Bareng di branch dasar PRAK-MODUL-6)
  Install expo-device & expo-clipboard, NOTIFICATION_CONFIG,
  src/types/notification.ts + stub useNotificationCenter & useNotificationListeners
          │
          ├─────────────────────────────────────────┐
          ▼                                         ▼
Fase 1–2 (2 jam — Paralel)                Fase 1–2 (2 jam — Paralel)
Anggota A: Notification Engine & Routing  Anggota B: Notification UI, Styles & Nav
Branch: feat/modul6-notification-engine   Branch: feat/modul6-notification-ui
          │                                         │
          └────────────────────┬────────────────────┘
                               ▼
Fase 3 (1 jam — Integrasi, Uji Expo Push Tool, & Simulasi Demo Asprak)
  Merge ke PRAK-MODUL-6, uji fisik Expo Go + expo.dev/notifications
  (Foreground, Background, Cold-Start), Cross-Explain, & Live Coding
```

---

## Fase 0 — Kesepakatan Kontrak Bersama (Wajib Sebelum Pisah Branch)

Kerjakan singkat bersama-sama di branch `PRAK-MODUL-6` sebelum bercabang menjadi dua branch anggota:

- [ ] Instalasi dependensi bersama via Expo CLI: `npx expo install expo-device expo-clipboard` (catatan: `expo-notifications` dan `expo-constants` sudah tersedia di `package.json`).
- [ ] Tambahkan `NOTIFICATION_CONFIG` di `src/constants/config.ts` (`PUSH_CHANNEL_ID`, `PUSH_CHANNEL_NAME`, `DEFAULT_DELAY_SECONDS`, `DAILY_DHIKR_HOUR`, `DAILY_DHIKR_MINUTE`, `DEFAULT_FALLBACK_ROUTE`, `EXPO_PUSH_ENDPOINT`).
- [ ] Buat `src/types/notification.ts` dan ekspor di `src/types/index.ts` berisi kontrak tipe bersama:
  - `NotificationPermissionState` (`"granted" | "denied" | "undetermined"`)
  - `LocalReminderMode` (`"instant" | "delayed" | "daily"`)
  - `ScheduledLocalReminder` (`id`, `mode`, `title`, `scheduledAt`)
  - `PushRegistrationResult` (`token`, `permissionStatus`, `isPhysicalDevice`, `errorMessage`)
  - `NotificationPayloadData` (`screen?`, `dhikrId?`, `source?`, `extra?`)
  - `NotificationLifecycleEvent` (`lifecycle`, `title`, `body`, `targetRoute`, `receivedAt`)
- [ ] Buat kerangka awal (*stub*) `src/hooks/useNotificationCenter.ts` dan `src/hooks/useNotificationListeners.ts` yang mengekspor antarmuka kembalian tetap agar Anggota B dapat langsung membangun UI kartu notifikasi dan integrasi `_layout.tsx` tanpa menunggu Anggota A selesai menghubungkan API `expo-notifications`.

---

## Sub-Sprint Anggota A — *Notification Engine, Push Registration & Payload Routing*

- **Branch Kerja:** `feat/modul6-notification-engine`
- **Fokus Rubrik Utama:**
  - Pemberitahuan Lokal & Terjadwal + pembatalan by ID (bagian dari 5%)
  - Pendaftaran `ExponentPushToken`, `Device.isDevice`, Channel Android, & `projectId` (bagian dari 5%)
  - Siklus hidup *listener* (`Foreground`, `Background`, `Cold-Start`) + cleanup `.remove()` & validasi *deep linking* (bagian dari 10%)

### Kepemilikan File Eksklusif (Hanya Diedit Anggota A)

| Layer ([`../ARCHITECTURE.md`](../ARCHITECTURE.md)) | File Target | Tanggung Jawab |
| :--- | :--- | :--- |
| `src/utils/` | `src/utils/notificationRouting.ts` | Fungsi murni: `parseNotificationPayload`, `resolveNotificationRoute` (*whitelist* rute valid + *fallback* ke `/(tabs)`), dan `formatNotificationTimestamp`. |
| `src/services/` | `src/services/pushNotificationService.ts` | Membungkus `expo-notifications`, `expo-device`, `expo-constants`, dan `expo-clipboard` (setup channel Android `MAX`, registrasi token, jadwal instan/tertunda/harian, batal by ID, salin token, dan *listener* siklus hidup) dengan log `[pushNotificationService.*]`. |
| `src/hooks/` | `src/hooks/useNotificationCenter.ts` | Mengganti *stub* menjadi implementasi penuh: mengelola `expoPushToken`, `permissionStatus`, `isPhysicalDevice`, `activeReminder`, `isLoading`, `errorMessage`, dan aksi pemanggilan layanan. |
| `src/hooks/` | `src/hooks/useNotificationListeners.ts` | Mengganti *stub* menjadi implementasi penuh: memeriksa `getLastNotificationResponseAsync` (*Cold-Start*), berlangganan *Foreground* & *Background*, menavigasi rute hasil `notificationRouting.ts`, serta memanggil `.remove()` saat *unmount*. |

### Langkah Kerja Anggota A
- [ ] **A1 — Utilitas Perutean Payload (`src/utils/notificationRouting.ts`):** Buat fungsi murni bebas I/O untuk mem-parsing muatan JSON notifikasi secara aman tanpa `any` dan memetakan `screen` ke rute aplikasi yang valid (dengan *fallback* `NOTIFICATION_CONFIG.DEFAULT_FALLBACK_ROUTE`).
- [ ] **A2 — Layanan Notifikasi Push & Lokal (`src/services/pushNotificationService.ts`):** Implementasikan `setupPushNotificationChannel()`, `registerForPushNotificationsAsync()` (cek `Device.isDevice`, izin, `projectId`, `getExpoPushTokenAsync`), `scheduleLocalReminder()`, `cancelLocalReminderById()`, `copyPushTokenToClipboard()`, serta pembungkus *listener*.
- [ ] **A3 — Hooks Pusat Notifikasi & Siklus Hidup (`src/hooks/`):** Lengkapi `useNotificationCenter.ts` (proteksi *loading* ganda) dan `useNotificationListeners.ts` (penanganan *Foreground*, *Background*, *Cold-Start*, dan *cleanup* `.remove()`).
- [ ] **A4 — Cek Mandiri A:** Pastikan `npx tsc --noEmit` lulus 0 error dan verifikasi tidak ada *listener* yang tersisa setelah hook dilepas.

---

## Sub-Sprint Anggota B — *Notification Center UI, Null-Safe Cards, Styles & Root Integration*

- **Branch Kerja:** `feat/modul6-notification-ui`
- **Fokus Rubrik Utama:**
  - Antarmuka kontrol notifikasi lokal & pembatalan selektif (bagian dari 5%)
  - Antarmuka tampilan `ExponentPushToken`, status perangkat/izin, & tombol salin (*null-safe*) (bagian dari 5%)
  - Integrasi *listener* pada `src/app/_layout.tsx`, kartu inspeksi hasil push jarak jauh, & pintasan navigasi (bagian dari 10%)

### Kepemilikan File Eksklusif (Hanya Diedit Anggota B)

| Layer ([`../ARCHITECTURE.md`](../ARCHITECTURE.md)) | File Target | Tanggung Jawab |
| :--- | :--- | :--- |
| `src/styles/` | `src/styles/components/notifications.ts` | Style kartu pengingat lokal, kartu token push, kotak token, badge status izin, dan kartu notifikasi terakhir menggunakan token `src/constants/`. |
| `src/styles/` | `src/styles/components.ts` | Mendaftarkan `...makeNotificationStyles(colors)` di `makeComponentStyles`. |
| `src/components/` | `src/components/notifications/LocalReminderCard.tsx` | Kartu pemicu instan, tertunda, dan harian; menampilkan ID notifikasi aktif secara *null-safe* dan tombol **Batalkan Pengingat** saat ada pengingat terjadwal. |
| `src/components/` | `src/components/notifications/PushTokenCard.tsx` | Kartu status `Device.isDevice` & izin, tampilan `ExponentPushToken` (*fallback* aman bila `null`), tombol daftar token (`disabled={isLoading}` + `<ActivityIndicator />`), dan tombol salin token. |
| `src/components/` | `src/components/notifications/LastNotificationCard.tsx` | Kartu inspeksi notifikasi terakhir yang masuk/diketuk (*lifecycle*, judul, isi, dan rute tujuan). |
| `src/app/` | `src/app/notifications.tsx` | Layar Pusat Notifikasi yang mengomposisikan `useNotificationCenter` dan komponen kartu tanpa memanggil `expo-notifications` secara langsung. |
| `src/app/` | `src/app/_layout.tsx` & `src/app/(tabs)/settings.tsx` | Mendaftarkan `<Stack.Screen name="notifications" />`, memanggil `useNotificationListeners()` di `AppShell`, dan menambahkan tombol akses ke `/notifications` di Pengaturan. |

### Langkah Kerja Anggota B
- [ ] **B1 — Style Modular Notifikasi (`src/styles/components/notifications.ts`):** Definisikan `makeNotificationStyles(colors)` memakai token dari `src/constants/`, lalu agregasikan di `src/styles/components.ts`.
- [ ] **B2 — Komponen Kartu UI (`src/components/notifications/`):** Bangun `LocalReminderCard.tsx`, `PushTokenCard.tsx`, dan `LastNotificationCard.tsx` dengan *null-safety* (`??`), *conditional rendering*, dan aksesibilitas (`accessibilityRole`, label jelas).
- [ ] **B3 — Layar `/notifications` & Integrasi Root:** Buat `src/app/notifications.tsx`, pasang `<Stack.Screen name="notifications" />` serta `useNotificationListeners()` di `src/app/_layout.tsx`, dan tambahkan pintasan navigasi `router.push("/notifications")` di `src/app/(tabs)/settings.tsx`.
- [ ] **B4 — Cek Mandiri B:** Uji komponen menggunakan data *stub* (skenario emulator `isPhysicalDevice === false`, izin `denied`, token tersedia, dan notifikasi terakhir masuk) serta pastikan `npx tsc --noEmit` lulus 0 error.

---

## Perbandingan Porsi & Konsep Modul 6

| Konsep Modul 6 (Demo) | Dikerjakan Langsung oleh A | Dikerjakan Langsung oleh B | Dikuasai Keduanya di Fase 3 |
| :--- | :--- | :--- | :---: |
| **Notifikasi Lokal & Pembatalan by ID** | `scheduleLocalReminder` & `cancelLocalReminderById` | `LocalReminderCard.tsx` (pemicu & tombol batal) | ✅ |
| **`ExponentPushToken`, Device & Channel** | `registerForPushNotificationsAsync` & `setupPushNotificationChannel` | `PushTokenCard.tsx` (status perangkat/izin & salin token) | ✅ |
| **Siklus Hidup & Deep Linking** | `useNotificationListeners.ts` + `notificationRouting.ts` + `.remove()` | Integrasi di `_layout.tsx` + `LastNotificationCard.tsx` | ✅ |
| **Arsitektur & Navigasi** | Isolasi `services/` → `utils/` → `hooks/` | `notifications.tsx`, `_layout.tsx`, & pintasan `(tabs)/settings.tsx` | ✅ |

---

## Fase 3 — Integrasi, Uji Expo Push Tool, Cross-Explain, & Simulasi Demo Asprak

### 1. Merge & Verifikasi Perangkat Fisik (Expo Go + Expo Push Tool)
- [ ] Merge `feat/modul6-notification-engine` dan `feat/modul6-notification-ui` ke branch `PRAK-MODUL-6`.
- [ ] Jalankan `npx tsc --noEmit` dan `npm run lint` hingga **0 error, 0 warning**.
- [ ] Uji langsung di perangkat fisik melalui `npx expo start --go`:
  1. Uji notifikasi lokal instan, tertunda, dan harian, lalu uji pembatalan sebelum alarm berbunyi.
  2. Salin `ExponentPushToken[...]` dari layar `/notifications` dan buka `https://expo.dev/notifications`.
  3. Kirim push jarak jauh dengan payload valid `{"screen": "/qibla"}` pada kondisi **Foreground**, **Background**, dan **Cold-Start** (tutup aplikasi penuh lalu ketuk notifikasi).
  4. Kirim push jarak jauh dengan payload tidak valid/kosong (mis. `{"screen": "/rute-asal"}`) dan pastikan aplikasi melakukan *fallback* aman ke `/(tabs)`.

### 2. Checklist Siap Jawab Demo Individu (Bobot 20%)
Pastikan **Anggota A dan Anggota B sama-sama bisa menjawab** pertanyaan berikut tanpa melihat catatan:
- Apa perbedaan arsitektur dan pemicu antara **Pemberitahuan Lokal** dan **Pemberitahuan Push Jarak Jauh**?
- Mengapa aplikasi Expo Android tetap membutuhkan konfigurasi Firebase (`google-services.json` di `app.json` dan Kunci Akun Layanan Admin SDK di EAS Credentials untuk **FCM HTTP v1**) meskipun pengiriman pesan memakai Expo Push Service?
- Mengapa `Device.isDevice` harus diperiksa sebelum memanggil `getExpoPushTokenAsync({ projectId })`, dan apa fungsi *Android Notification Channel* (`AndroidImportance.MAX`) pada Android 8.0+?
- Bagaimana cara membedakan dan menangani status **Foreground** (`addNotificationReceivedListener`), **Background tap** (`addNotificationResponseReceivedListener`), dan **Cold-Start** (`getLastNotificationResponseAsync`)?
- Mengapa seluruh *subscription* notifikasi wajib memanggil `.remove()` pada *cleanup* `useEffect`?
- Bagaimana alur *fallback* pada `resolveNotificationRoute` mencegah *crash* saat payload JSON dari server tidak memiliki rute yang valid?

### 3. Latihan Modifikasi Kode Langsung (Bobot 30%)
Latih kedua anggota menyelesaikan variasi permintaan asisten lab dalam 5–10 menit secara bersih sesuai `ARCHITECTURE.md`:
- *Skenario 1:* Menambahkan atau mengubah jadwal pengingat dzikir harian (`DAILY`) dengan jam/menit yang dikonfigurasi melalui `NOTIFICATION_CONFIG` di `src/constants/config.ts`.
- *Skenario 2:* Menambahkan tombol pembatalan untuk ID notifikasi tertentu (atau membatalkan seluruh pengingat terjadwal sekaligus) secara aman melalui `pushNotificationService.ts` dan `useNotificationCenter.ts`.
- *Skenario 3:* Menambahkan rute baru yang didukung pada *deep linking* (mis. mengarahkan payload `{"screen": "/dzikir/subhanallah"}` atau `{"screen": "/qibla"}`) di `src/utils/notificationRouting.ts` dengan tetap menjaga *fallback* ke `/(tabs)`.
