/**
 * @file Utilitas murni untuk isolasi kunci penyimpanan per akun dan penggabungan sesi lokal/cloud.
 * @layer Utils
 */

import type { CloudSessionRow, Session } from "@/types/session";

/**
 * Membangun kunci AsyncStorage yang terisolasi per `userId`.
 *
 * @param baseKey - Kunci dasar dari `STORAGE_KEYS`.
 * @param userId - ID akun pengguna Supabase aktif.
 * @returns Kunci terisolasi `<baseKey>:<userId>` atau `baseKey` bila kosong.
 */
export function buildUserStorageKey(
  baseKey: string,
  userId: string | null | undefined,
): string {
  const trimmed = typeof userId === "string" ? userId.trim() : "";
  return trimmed.length > 0 ? `${baseKey}:${trimmed}` : baseKey;
}

/**
 * Memvalidasi apakah nilai mentah memenuhi kontrak `Session`.
 *
 * @param value - Nilai mentah hasil parse JSON.
 * @returns `true` jika seluruh properti `Session` valid.
 */
export function isSession(value: unknown): value is Session {
  if (!value || typeof value !== "object") return false;
  const s = value as Record<string, unknown>;
  return (
    typeof s.id === "string" &&
    typeof s.dhikrId === "string" &&
    typeof s.count === "number" &&
    typeof s.target === "number" &&
    typeof s.startedAt === "number" &&
    typeof s.finishedAt === "number"
  );
}

/**
 * Mensanitasi array sesi hasil pembacaan dari AsyncStorage.
 *
 * @param raw - Nilai mentah hasil `JSON.parse`.
 * @returns Array `Session` tervalidasi, atau `null` jika bukan array.
 */
export function sanitizeSessions(raw: unknown): Session[] | null {
  if (!Array.isArray(raw)) return null;
  return raw.filter(isSession);
}

/**
 * Memetakan baris tabel cloud `dhikr_sessions` ke objek domain `Session` secara defensif.
 *
 * @param raw - Baris mentah dari respons Supabase.
 * @returns Objek `Session` tervalidasi, atau `null` bila kolom wajib tidak valid.
 */
export function mapRowToSession(raw: unknown): Session | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const count = Number(row.count);
  const target = Number(row.target);
  const startedAt = Number(row.started_at);
  const finishedAt = Number(row.finished_at);

  if (
    typeof row.id !== "string" ||
    typeof row.dhikr_id !== "string" ||
    !Number.isFinite(count) ||
    !Number.isFinite(target) ||
    !Number.isFinite(startedAt) ||
    !Number.isFinite(finishedAt)
  ) {
    return null;
  }

  return {
    id: row.id,
    dhikrId: row.dhikr_id,
    count,
    target,
    startedAt,
    finishedAt,
  };
}

/**
 * Memetakan `Session` lokal menjadi payload DTO kolom eksplisit untuk tabel `dhikr_sessions`.
 *
 * @param session - Sesi dzikir yang selesai.
 * @param userId - ID pengguna Supabase pemilik sesi.
 * @returns Baris siap tulis ke Supabase.
 */
export function mapSessionToCloudRow(session: Session, userId: string): CloudSessionRow {
  return {
    id: session.id,
    user_id: userId,
    dhikr_id: session.dhikrId,
    count: session.count,
    target: session.target,
    started_at: session.startedAt,
    finished_at: session.finishedAt,
  };
}

/**
 * Menggabungkan sesi lokal dan cloud secara immutabel tanpa duplikasi `id`, terurut terbaru.
 *
 * @param local - Daftar sesi dari cache lokal.
 * @param remote - Daftar sesi dari cloud Supabase.
 * @param maxItems - Batas maksimum jumlah sesi yang disimpan.
 * @returns Array gabungan terurut menurun berdasarkan `finishedAt`.
 */
export function mergeSessions(local: Session[], remote: Session[], maxItems: number): Session[] {
  const byId = new Map<string, Session>();
  for (const item of remote) byId.set(item.id, item);
  for (const item of local) {
    if (!byId.has(item.id)) byId.set(item.id, item);
  }
  return Array.from(byId.values())
    .sort((a, b) => b.finishedAt - a.finishedAt)
    .slice(0, maxItems);
}

/**
 * Mencari sesi lokal yang belum ada di cloud untuk diunggah saat sinkronisasi awal.
 *
 * @param local - Daftar sesi lokal.
 * @param remote - Daftar sesi yang sudah tersimpan di cloud.
 * @returns Array sesi yang hanya ada di lokal.
 */
export function findLocalOnlySessions(local: Session[], remote: Session[]): Session[] {
  const remoteIds = new Set(remote.map((s) => s.id));
  return local.filter((s) => !remoteIds.has(s.id));
}
