/**
 * @file Service sinkronisasi riwayat sesi dzikir ke tabel cloud Supabase `public.dhikr_sessions`.
 * @layer Services
 */

import { SESSION_CONFIG, SUPABASE_TABLES } from "@/constants/config";
import type { Session } from "@/types/session";
import { mapRowToSession, mapSessionToCloudRow } from "@/utils/sessionSync";
import { supabase } from "./supabaseClient";

/**
 * Mengambil riwayat sesi milik pengguna dari tabel cloud Supabase.
 *
 * @param userId - ID akun pengguna Supabase aktif.
 * @returns Daftar sesi tervalidasi beserta pesan error jika permintaan gagal.
 */
export async function fetchCloudSessions(
  userId: string,
): Promise<{ sessions: Session[]; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from(SUPABASE_TABLES.DHIKR_SESSIONS)
      .select("id, dhikr_id, count, target, started_at, finished_at")
      .eq("user_id", userId)
      .order("finished_at", { ascending: false })
      .limit(SESSION_CONFIG.MAX_SAVED_SESSIONS);

    if (error) {
      console.warn("[sessionSyncService.fetchCloudSessions]", error.message);
      return { sessions: [], error: error.message };
    }

    const sessions = (data ?? [])
      .map(mapRowToSession)
      .filter((item): item is Session => item !== null);

    return { sessions, error: null };
  } catch (error) {
    console.warn("[sessionSyncService.fetchCloudSessions]", error);
    return {
      sessions: [],
      error: error instanceof Error ? error.message : "Gagal memuat riwayat cloud.",
    };
  }
}

/**
 * Mengunggah atau memperbarui satu sesi dzikir ke tabel cloud Supabase.
 *
 * @param userId - ID akun pengguna Supabase aktif.
 * @param session - Data sesi dzikir yang selesai.
 * @returns `true` jika berhasil disimpan di cloud, atau `false` jika gagal/offline.
 */
export async function upsertCloudSession(userId: string, session: Session): Promise<boolean> {
  try {
    const { error } = await supabase
      .from(SUPABASE_TABLES.DHIKR_SESSIONS)
      .upsert(mapSessionToCloudRow(session, userId), { onConflict: "id" });

    if (error) {
      console.warn("[sessionSyncService.upsertCloudSession]", error.message);
      return false;
    }
    return true;
  } catch (error) {
    console.warn("[sessionSyncService.upsertCloudSession]", error);
    return false;
  }
}

/**
 * Mengunggah beberapa sesi lokal sekaligus ke tabel cloud Supabase.
 *
 * @param userId - ID akun pengguna Supabase aktif.
 * @param sessions - Daftar sesi yang belum tersimpan di cloud.
 * @returns `true` jika seluruh sesi berhasil disinkronkan.
 */
export async function upsertCloudSessionsBatch(
  userId: string,
  sessions: Session[],
): Promise<boolean> {
  if (sessions.length === 0) return true;
  try {
    const rows = sessions.map((session) => mapSessionToCloudRow(session, userId));
    const { error } = await supabase
      .from(SUPABASE_TABLES.DHIKR_SESSIONS)
      .upsert(rows, { onConflict: "id" });

    if (error) {
      console.warn("[sessionSyncService.upsertCloudSessionsBatch]", error.message);
      return false;
    }
    return true;
  } catch (error) {
    console.warn("[sessionSyncService.upsertCloudSessionsBatch]", error);
    return false;
  }
}

/**
 * Menghapus seluruh riwayat sesi milik pengguna dari tabel cloud Supabase.
 *
 * @param userId - ID akun pengguna Supabase aktif.
 * @returns `true` jika berhasil dihapus dari cloud.
 */
export async function clearCloudSessions(userId: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from(SUPABASE_TABLES.DHIKR_SESSIONS)
      .delete()
      .eq("user_id", userId);

    if (error) {
      console.warn("[sessionSyncService.clearCloudSessions]", error.message);
      return false;
    }
    return true;
  } catch (error) {
    console.warn("[sessionSyncService.clearCloudSessions]", error);
    return false;
  }
}
