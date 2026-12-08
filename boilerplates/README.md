# Panduan Cepat Memilih Boilerplate (Live Coding 25 Menit)

Gunakan alur **01 → 02 → 03 → 04** ini untuk menyesuaikan boilerplate dengan variasi soal apa pun:

---

## Ringkasan Keputusan Cepat (10 Detik)

| Kata Kunci di Soal | File & Bagian yang Dipakai |
| :--- | :--- |
| **"Disable RLS"** / tidak ada isolasi akun | [01-supabase-sql.md](./01-supabase-sql.md) → **Bagian A** |
| **"Aktifkan RLS"** / **"hanya bisa lihat data sendiri"** / ada `user_id` | [01-supabase-sql.md](./01-supabase-sql.md) → **Bagian B** |
| Operasi apa pun ke tabel Supabase (`insert` / `select` / `delete`) | [02-service-crud-template.md](./02-service-crud-template.md) |
| Hanya **Input + Tombol Simpan + Alert** (tanpa daftar) | [03-screen-form-list-template.md](./03-screen-form-list-template.md) → **Template A** |
| Ada **Daftar (`FlatList`)** / **Pull-to-Refresh** / **Hapus item** | [03-screen-form-list-template.md](./03-screen-form-list-template.md) → **Template B** |
| **"Buat halaman baru"** + **"tombol navigasi"** | [04-routing-dan-tombol.md](./04-routing-dan-tombol.md) → **Bagian 1 & 2** |

---

## Detail Penyesuaian Tiap File

1. **`01-supabase-sql.md`**
   - **Bagian A:** Pakai kalau soal minta tabel simpel tanpa RLS. Pastikan ganti `nama_tabel` di **semua** baris (`create table`, `alter table`, dan `grant all`).
   - **Bagian B:** Pakai kalau soal minta isolasi data per akun (multitenancy). Ganti `nama_tabel` dan nama kolom sesuai soal.

2. **`02-service-crud-template.md`**
   - Buat 1 file baru di `src/services/<fitur>Service.ts`.
   - Ambil fungsi yang dibutuhkan saja (`createItem` untuk insert, `fetchItems` untuk select, `deleteItem` untuk delete).
   - **Jika non-RLS (Bagian A SQL):** Hapus `userId` dari `createItem` dan kirim `{ nama_kolom }` saja.
   - **Jika pakai RLS (Bagian B SQL):** Pertahankan `userId` di `createItem` agar `user_id` ikut terkirim saat `insert`.

3. **`03-screen-form-list-template.md`**
   - **Template A:** Untuk soal ringkas (hanya form kirim + `Alert`, tanpa daftar).
   - **Template B:** Untuk soal yang menampilkan daftar (`FlatList`), *pull-to-refresh*, atau hapus data. Jika soal tidak minta hapus, buang tombol `Hapus` di `renderItem`.
   - Jika non-RLS, hapus `useAuth()` dan argumen `user?.id` saat memanggil `createItem`.

4. **`04-routing-dan-tombol.md`**
   - **Bagian 1:** Daftarkan `<Stack.Screen name="..." />` di `src/app/_layout.tsx`.
   - **Bagian 2:** Tambahkan tombol navigasi `router.push("/...")` di `src/app/(tabs)/index.tsx` (halaman utama) atau `settings.tsx` sesuai permintaan soal.
