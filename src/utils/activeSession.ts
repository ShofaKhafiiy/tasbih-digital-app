/**
 * @file Fungsi utilitas murni untuk sanitasi data sesi tasbih aktif dari penyimpanan lokal.
 * @layer Utils
 */

import type { Dhikr } from "@/types/dhikr";
import type { ActiveSession } from "@/types/session";
import { clampTarget, getDhikrById } from "@/utils/dhikr";

/**
 * Memvalidasi dan menormalisasi objek sesi tasbih aktif mentah hasil pembacaan storage.
 *
 * @param raw - Nilai mentah hasil parsing JSON dari AsyncStorage.
 * @param custom - Konten buatan pengguna yang diizinkan sebagai dhikrId valid.
 * @returns Objek `ActiveSession` yang valid, atau `null` bila struktur tidak sesuai.
 */
export function sanitizeActiveSession(
  raw: unknown,
  custom: Dhikr[] = [],
): ActiveSession | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Record<string, unknown>;
  if (typeof value.dhikrId !== "string") return null;
  const dhikr = getDhikrById(value.dhikrId, custom);
  if (dhikr.id !== value.dhikrId) return null;
  if (typeof value.count !== "number" || value.count < 0) return null;

  return {
    dhikrId: dhikr.id,
    target:
      typeof value.target === "number" ? clampTarget(value.target) : dhikr.target,
    count: Math.floor(value.count),
    startedAt: typeof value.startedAt === "number" ? value.startedAt : Date.now(),
    completed: value.completed === true,
  };
}
