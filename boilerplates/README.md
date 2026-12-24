# Panduan Cepat Memilih Boilerplate (Live Coding)

Folder ini berisi template siap pakai untuk *live coding* modifikasi proyek.

---

## Ringkasan Keputusan Cepat — Modul 6 (Local Notification, 20 Menit)

- **Butuh halaman baru + tombol navigasi di beranda:**
  Gunakan [04-routing-dan-tombol.md](./04-routing-dan-tombol.md) → daftar `<Stack.Screen>` di `src/app/_layout.tsx` + tombol `router.push(...)` di `src/app/(tabs)/index.tsx`.
- **Butuh Service Notifikasi Lokal (Android Channel + `identifier` tetap + `data` payload routing):**
  Gunakan [07-notification-local-service.md](./07-notification-local-service.md):
  - **Bagian A:** Notifikasi terjadwal harian (`DAILY`) + simpan status di `AsyncStorage`.
  - **Bagian B:** Notifikasi berbasis kondisi data (muncul saat terpenuhi, hilang saat tidak berlaku).
  - **Bagian C:** Notifikasi status aktif (tampil saat sesi aktif, hilang saat sesi berakhir).
- **Butuh Layar UI untuk 3 jenis notifikasi lokal di atas:**
  Gunakan [08-notification-screen-template.md](./08-notification-screen-template.md) → **Template A / B / C**.
- **Catatan Deep Linking:** Listener ketukan sudah aktif global di `src/hooks/useNotificationListeners.ts` + `src/utils/notificationRouting.ts`. Jika target `data.screen` adalah halaman baru, tambahkan path-nya ke `ALLOWED_STATIC_ROUTES` di `src/utils/notificationRouting.ts`.

---

## Ringkasan Keputusan Cepat — Modul 5 (Device Access, 25 Menit)

- **Butuh Service/Hook untuk `expo-location`, `expo-sensors` (+ cleanup `.remove()`), atau `expo-haptics`:**
  Gunakan [05-device-access-service-hook.md](./05-device-access-service-hook.md) → **Bagian A / B / C**.
- **Butuh Layar UI untuk Permission + Lokasi/Sensor, `expo-document-picker`, `expo-camera`, atau `expo-sensors` + `expo-haptics`:**
  Gunakan [06-device-access-screen-template.md](./06-device-access-screen-template.md) → **Template A / B / C / D**.
- **Butuh kerangka layar Form / FlatList umum:**
  Gunakan [03-screen-form-list-template.md](./03-screen-form-list-template.md).

---

## Arsip Modul 4 (Supabase SQL & CRUD) — `boilerplate-4/`

Gunakan file di [`boilerplate-4/`](./boilerplate-4/) hanya jika soal masih meminta tabel Supabase, RLS, atau operasi CRUD:

1. [`boilerplate-4/01-supabase-sql.md`](./boilerplate-4/01-supabase-sql.md)
2. [`boilerplate-4/02-service-crud-template.md`](./boilerplate-4/02-service-crud-template.md)
3. [`boilerplate-4/05-multi-kolom-dan-tipe-data.md`](./boilerplate-4/05-multi-kolom-dan-tipe-data.md)
