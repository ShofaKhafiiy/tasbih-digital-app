/**
 * @file Layanan CRUD Supabase terisolasi untuk tabel entri jurnal cloud (`entries`).
 * @layer Services
 */

import { CLOUD_TABLES } from "@/constants/config";
import { supabase } from "@/services/supabaseClient";
import type { CloudQueryResult, EntryItem, MutationResult } from "@/types";

function sanitizeEntries(raw: unknown): EntryItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is EntryItem =>
      typeof item === "object" &&
      item !== null &&
      typeof (item as EntryItem).id === "string" &&
      typeof (item as EntryItem).content === "string" &&
      typeof (item as EntryItem).created_at === "string"
  );
}

/**
 * Mengambil seluruh baris entri dari cloud, diurutkan dari yang terbaru.
 *
 * @returns Hasil kueri berisi daftar `EntryItem` tervalidasi dan pesan `error` opsional.
 */
export async function fetchEntries(): Promise<CloudQueryResult<EntryItem>> {
  try {
    const { data, error } = await supabase
      .from(CLOUD_TABLES.ENTRIES)
      .select("id, user_id, content, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[entryService.fetchEntries]", error);
      return { data: [], error: error.message };
    }

    return { data: sanitizeEntries(data), error: null };
  } catch (error) {
    console.error("[entryService.fetchEntries]", error);
    return {
      data: [],
      error: error instanceof Error ? error.message : "Gagal memuat data entri.",
    };
  }
}

/**
 * Menyimpan satu baris entri baru ke tabel cloud `entries`.
 *
 * @param content - Isi teks entri yang disimpan.
 * @param userId - ID pengguna aktif (opsional, digunakan bila RLS aktif).
 * @returns Objek `MutationResult` dengan `error: null` bila berhasil.
 */
export async function createEntry(
  content: string,
  userId?: string
): Promise<MutationResult> {
  try {
    const payload = userId ? { content, user_id: userId } : { content };
    const { error } = await supabase.from(CLOUD_TABLES.ENTRIES).insert([payload]);

    if (error) {
      console.error("[entryService.createEntry]", error);
      return { error: error.message };
    }

    return { error: null };
  } catch (error) {
    console.error("[entryService.createEntry]", error);
    return {
      error: error instanceof Error ? error.message : "Gagal menyimpan entri.",
    };
  }
}

/**
 * Menghapus satu baris entri berdasarkan `id` dari tabel cloud `entries`.
 *
 * @param id - ID entri yang akan dihapus.
 * @returns Objek `MutationResult` dengan `error: null` bila berhasil.
 */
export async function deleteEntry(id: string): Promise<MutationResult> {
  try {
    const { error } = await supabase.from(CLOUD_TABLES.ENTRIES).delete().eq("id", id);

    if (error) {
      console.error("[entryService.deleteEntry]", error);
      return { error: error.message };
    }

    return { error: null };
  } catch (error) {
    console.error("[entryService.deleteEntry]", error);
    return {
      error: error instanceof Error ? error.message : "Gagal menghapus entri.",
    };
  }
}
