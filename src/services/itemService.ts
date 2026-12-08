/**
 * @file Layanan CRUD Supabase terisolasi untuk tabel daftar item cloud (`items`).
 * @layer Services
 */

import { CLOUD_TABLES } from "@/constants/config";
import { supabase } from "@/services/supabaseClient";
import type { CloudItem, CloudQueryResult, MutationResult } from "@/types";

function sanitizeItems(raw: unknown): CloudItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is CloudItem =>
      typeof item === "object" &&
      item !== null &&
      typeof (item as CloudItem).id === "string" &&
      typeof (item as CloudItem).title === "string" &&
      typeof (item as CloudItem).created_at === "string"
  );
}

/**
 * Mengambil seluruh baris item dari cloud, diurutkan dari yang terbaru.
 *
 * @returns Hasil kueri berisi daftar `CloudItem` tervalidasi dan pesan `error` opsional.
 */
export async function fetchItems(): Promise<CloudQueryResult<CloudItem>> {
  try {
    const { data, error } = await supabase
      .from(CLOUD_TABLES.ITEMS)
      .select("id, title, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[itemService.fetchItems]", error);
      return { data: [], error: error.message };
    }

    return { data: sanitizeItems(data), error: null };
  } catch (error) {
    console.error("[itemService.fetchItems]", error);
    return {
      data: [],
      error: error instanceof Error ? error.message : "Gagal memuat daftar item.",
    };
  }
}

/**
 * Menyimpan satu baris item baru ke tabel cloud `items`.
 *
 * @param title - Judul item yang akan disimpan.
 * @returns Objek `MutationResult` dengan `error: null` bila berhasil.
 */
export async function createItem(title: string): Promise<MutationResult> {
  try {
    const { error } = await supabase.from(CLOUD_TABLES.ITEMS).insert([{ title }]);

    if (error) {
      console.error("[itemService.createItem]", error);
      return { error: error.message };
    }

    return { error: null };
  } catch (error) {
    console.error("[itemService.createItem]", error);
    return {
      error: error instanceof Error ? error.message : "Gagal menyimpan item.",
    };
  }
}

/**
 * Menghapus satu baris item berdasarkan `id` dari tabel cloud `items`.
 *
 * @param id - ID item yang akan dihapus.
 * @returns Objek `MutationResult` dengan `error: null` bila berhasil.
 */
export async function deleteItem(id: string): Promise<MutationResult> {
  try {
    const { error } = await supabase.from(CLOUD_TABLES.ITEMS).delete().eq("id", id);

    if (error) {
      console.error("[itemService.deleteItem]", error);
      return { error: error.message };
    }

    return { error: null };
  } catch (error) {
    console.error("[itemService.deleteItem]", error);
    return {
      error: error instanceof Error ? error.message : "Gagal menghapus item.",
    };
  }
}
