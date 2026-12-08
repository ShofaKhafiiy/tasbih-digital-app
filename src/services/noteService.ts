/**
 * @file Layanan CRUD Supabase terisolasi untuk tabel catatan cloud (`notess`).
 * @layer Services
 */

import { CLOUD_TABLES } from "@/constants/config";
import { supabase } from "@/services/supabaseClient";
import type { CloudQueryResult, MutationResult, NoteItem } from "@/types";

function sanitizeNotes(raw: unknown): NoteItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is NoteItem =>
      typeof item === "object" &&
      item !== null &&
      typeof (item as NoteItem).id === "string" &&
      typeof (item as NoteItem).content === "string" &&
      typeof (item as NoteItem).created_at === "string"
  );
}

/**
 * Mengambil seluruh baris catatan dari cloud, diurutkan dari yang terbaru.
 *
 * @returns Hasil kueri berisi daftar `NoteItem` tervalidasi dan pesan `error` opsional.
 */
export async function fetchNotes(): Promise<CloudQueryResult<NoteItem>> {
  try {
    const { data, error } = await supabase
      .from(CLOUD_TABLES.NOTES)
      .select("id, content, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[noteService.fetchNotes]", error);
      return { data: [], error: error.message };
    }

    return { data: sanitizeNotes(data), error: null };
  } catch (error) {
    console.error("[noteService.fetchNotes]", error);
    return {
      data: [],
      error: error instanceof Error ? error.message : "Gagal memuat catatan.",
    };
  }
}

/**
 * Menyimpan satu baris catatan baru ke tabel cloud catatan.
 *
 * @param content - Isi catatan yang akan disimpan.
 * @returns Objek `MutationResult` dengan `error: null` bila berhasil.
 */
export async function createNote(content: string): Promise<MutationResult> {
  try {
    const { error } = await supabase.from(CLOUD_TABLES.NOTES).insert([{ content }]);

    if (error) {
      console.error("[noteService.createNote]", error);
      return { error: error.message };
    }

    return { error: null };
  } catch (error) {
    console.error("[noteService.createNote]", error);
    return {
      error: error instanceof Error ? error.message : "Gagal menyimpan catatan.",
    };
  }
}

/**
 * Menghapus satu baris catatan berdasarkan `id` dari tabel cloud catatan.
 *
 * @param id - ID catatan yang akan dihapus.
 * @returns Objek `MutationResult` dengan `error: null` bila berhasil.
 */
export async function deleteNote(id: string): Promise<MutationResult> {
  try {
    const { error } = await supabase.from(CLOUD_TABLES.NOTES).delete().eq("id", id);

    if (error) {
      console.error("[noteService.deleteNote]", error);
      return { error: error.message };
    }

    return { error: null };
  } catch (error) {
    console.error("[noteService.deleteNote]", error);
    return {
      error: error instanceof Error ? error.message : "Gagal menghapus catatan.",
    };
  }
}
