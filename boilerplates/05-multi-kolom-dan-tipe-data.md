# 05 — Panduan Modifikasi Banyak Kolom & Tipe Data Beragam

Jika soal meminta tabel dengan **3–5 kolom tambahan** dan tipe data campuran (teks, angka, boolean), ikuti pola perubahan berurutan **SQL → Service → TSX** berikut:

---

## 1. Di SQL Supabase (`01-supabase-sql.md`)

Tambahkan kolom di dalam `create table (...)`:
- **Teks:** `title text not null`
- **Angka bulat:** `amount integer not null default 0`
- **Angka desimal:** `price numeric not null default 0`
- **Benar / Salah:** `is_done boolean not null default false`

*(Bagian `alter table`, `grant all`, dan policy RLS `auth.uid() = user_id` **tidak perlu diubah**).*

---

## 2. Di File Service (`src/services/<fitur>Service.ts`)

Hanya ubah **2 tempat** (fungsi `fetchItems` yang memakai `.select("*")` dan `deleteItem` tidak perlu diubah):

1. **`interface ItemData`:** Daftarkan semua kolom beserta tipe TypeScript-nya (`string`, `number`, `boolean`):
   ```ts
   export interface ItemData {
     id: string;
     user_id?: string;
     title: string;
     amount: number;
     is_done: boolean;
     created_at: string;
   }
   ```

2. **`createItem`:** Bungkus seluruh field ke dalam 1 objek input agar rapi saat kolomnya banyak:
   ```ts
   export interface CreateItemInput {
     title: string;
     amount: number;
     is_done: boolean;
     user_id?: string;
   }

   export async function createItem(
     input: CreateItemInput,
   ): Promise<MutationResult> {
     // ...
     const { error } = await supabase.from(TABLE_NAME).insert([input]);
     // ...
   }
   ```

---

## 3. Di File Layar TSX (`src/app/<nama>.tsx`)

Hanya ubah **4 tempat**:

1. **`useState` untuk tiap input:**
   - Input teks & angka dari `TextInput` tetap dimulai dengan `useState("")` (karena `TextInput` selalu menghasilkan `string`).
   - Input ya/tidak (`Switch`) pakai `useState(false)`.

2. **Komponen Input di JSX:**
   - Untuk angka: pasang `keyboardType="numeric"` pada `<TextInput>`.
   - Untuk boolean: gunakan `<Switch value={isDone} onValueChange={setIsDone} />`.

3. **Validasi & Konversi di `handleAdd`:**
   - Teks → `.trim()` dan pastikan tidak kosong.
   - Angka → konversi dengan `const num = Number(amount)`, lalu cek `!Number.isFinite(num) || num <= 0`.
   - Kirim objek lengkap ke `createItem({ title: trimmed, amount: num, is_done: isDone, user_id: user?.id })` (hapus `user_id` jika non-RLS), lalu reset semua state input setelah berhasil.

4. **Tampilan di `renderItem` (`FlatList`):**
   - Tampilkan kolom-kolom baru tersebut di dalam baris daftar:
     ```tsx
     <Text style={component.settingLabel}>
       {item.title} • {item.amount} • {item.is_done ? "Selesai" : "Belum"}
     </Text>
     ```
