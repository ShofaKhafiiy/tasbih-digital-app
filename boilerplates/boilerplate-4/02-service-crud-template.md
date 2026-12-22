# 02 — Template Service Supabase (`src/services/<fitur>Service.ts`)

Ganti `nama_tabel`, `ItemData`, dan nama fungsi sesuai soal. Template ini sudah patuh `AGENTS.md` (tanpa `any`, error logging eksplisit, JSDoc Indonesia).

```ts
/**
 * @file Layanan CRUD Supabase untuk fitur <NamaFitur>.
 * @layer Services
 */

import { supabase } from "@/services/supabaseClient";

/** Representasi satu baris data dari tabel `nama_tabel`. */
export interface ItemData {
  id: string;
  user_id?: string;
  content: string;
  created_at: string;
}

/** Hasil operasi mutasi (insert/update/delete) dengan pesan error opsional. */
export interface MutationResult {
  error: string | null;
}

const TABLE_NAME = "nama_tabel";

/**
 * Mengambil seluruh baris dari `nama_tabel`, diurutkan dari yang terbaru.
 *
 * @returns Daftar `ItemData` dan pesan `error` bila gagal.
 */
export async function fetchItems(): Promise<{
  data: ItemData[];
  error: string | null;
}> {
  try {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[itemService.fetchItems]", error);
      return { data: [], error: error.message };
    }

    return { data: (data ?? []) as ItemData[], error: null };
  } catch (error) {
    console.error("[itemService.fetchItems]", error);
    return {
      data: [],
      error: error instanceof Error ? error.message : "Gagal memuat data.",
    };
  }
}

/**
 * Menyimpan satu baris baru ke `nama_tabel`.
 *
 * @param content - Isi teks yang disimpan.
 * @param userId - ID pengguna aktif (wajib bila RLS aktif).
 * @returns Objek `MutationResult` dengan `error: null` bila berhasil.
 */
export async function createItem(
  content: string,
  userId?: string,
): Promise<MutationResult> {
  try {
    const payload = userId ? { content, user_id: userId } : { content };
    const { error } = await supabase.from(TABLE_NAME).insert([payload]);

    if (error) {
      console.error("[itemService.createItem]", error);
      return { error: error.message };
    }

    return { error: null };
  } catch (error) {
    console.error("[itemService.createItem]", error);
    return {
      error: error instanceof Error ? error.message : "Gagal menyimpan data.",
    };
  }
}

/**
 * Menghapus satu baris berdasarkan `id` dari `nama_tabel`.
 *
 * @param id - ID baris yang akan dihapus.
 * @returns Objek `MutationResult` dengan `error: null` bila berhasil.
 */
export async function deleteItem(id: string): Promise<MutationResult> {
  try {
    const { error } = await supabase.from(TABLE_NAME).delete().eq("id", id);

    if (error) {
      console.error("[itemService.deleteItem]", error);
      return { error: error.message };
    }

    return { error: null };
  } catch (error) {
    console.error("[itemService.deleteItem]", error);
    return {
      error: error instanceof Error ? error.message : "Gagal menghapus data.",
    };
  }
}
```
