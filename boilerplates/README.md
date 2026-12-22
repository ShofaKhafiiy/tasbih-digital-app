# Panduan Cepat Memilih Boilerplate (Live Coding 25 Menit)

Folder ini berisi template siap pakai untuk *live coding* modifikasi proyek. Template khusus **Modul 4 (Supabase)** dipisahkan ke dalam sub-folder [`boilerplate-4/`](./boilerplate-4/), sedangkan template di folder utama siap dipakai untuk **Modul 5 (Device Access)** maupun kebutuhan umum (routing & kerangka UI).

---

## Ringkasan Keputusan Cepat (Modul 5 — Device Access)

- **Butuh halaman baru + tombol navigasi di beranda:**
  Gunakan [04-routing-dan-tombol.md](./04-routing-dan-tombol.md) → daftar `<Stack.Screen>` di `src/app/_layout.tsx` + tombol `router.push(...)` di `src/app/(tabs)/index.tsx`.
- **Butuh Service/Hook baru untuk `expo-location`, sensor `expo-sensors` (+ cleanup `.remove()`), atau `expo-haptics`:**
  Gunakan [05-device-access-service-hook.md](./05-device-access-service-hook.md) → **Bagian A / B / C**.
- **Butuh halaman UI untuk Permission + Lokasi/Sensor, `expo-document-picker`, `expo-camera`, atau `expo-sensors` + `expo-haptics`:**
  Gunakan [06-device-access-screen-template.md](./06-device-access-screen-template.md) → **Template A / B / C / D**.
- **Butuh kerangka layar Form / FlatList umum (non-device-access):**
  Gunakan [03-screen-form-list-template.md](./03-screen-form-list-template.md) (sesuaikan atau hapus bagian Supabase jika tidak dipakai).

---

## Arsip Modul 4 (Supabase SQL & CRUD) — `boilerplate-4/`

Gunakan file di [`boilerplate-4/`](./boilerplate-4/) hanya jika soal modifikasi masih meminta tabel Supabase, RLS, atau operasi CRUD:

1. [`boilerplate-4/01-supabase-sql.md`](./boilerplate-4/01-supabase-sql.md) — SQL buat tabel tanpa RLS (**Bagian A**) atau dengan RLS per user (**Bagian B**).
2. [`boilerplate-4/02-service-crud-template.md`](./boilerplate-4/02-service-crud-template.md) — Service `insert` / `select` / `delete` Supabase.
3. [`boilerplate-4/05-multi-kolom-dan-tipe-data.md`](./boilerplate-4/05-multi-kolom-dan-tipe-data.md) — Panduan penyesuaian multi-kolom dan tipe data.
