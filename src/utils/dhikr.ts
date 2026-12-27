/**
 * @file Fungsi utilitas murni untuk pencarian dzikir/doa dan validasi/pembatasan nilai target.
 * @layer Utils
 */

import { SESSION_CONFIG } from "@/constants/config";
import { DHIKR_LIST } from "@/data/dhikr";
import { DOA_LIST } from "@/data/doa";
import type { ContentKind, Dhikr } from "@/types/dhikr";

/** Batas minimum jumlah target hitungan dalam satu sesi. */
export const TARGET_MIN = SESSION_CONFIG.TARGET_MIN;

/** Batas maksimum jumlah target hitungan dalam satu sesi. */
export const TARGET_MAX = SESSION_CONFIG.TARGET_MAX;

const defaultDhikr = DHIKR_LIST[0];

/** Menggabungkan daftar bawaan dengan konten buatan pengguna. */
export function mergeContent(custom: Dhikr[] = []): Dhikr[] {
  return [...DHIKR_LIST, ...DOA_LIST, ...custom];
}

/**
 * Mengambil data dzikir/doa berdasarkan ID.
 *
 * @param id - ID item yang dicari.
 * @param custom - Konten buatan pengguna yang ikut dicari.
 * @returns Item yang cocok, atau item pertama sebagai fallback aman.
 */
export function getDhikrById(id?: string, custom: Dhikr[] = []): Dhikr {
  const all = mergeContent(custom);
  if (!id) return defaultDhikr;
  return all.find((item) => item.id === id) ?? defaultDhikr;
}

/** Memeriksa apakah ID adalah milik konten buatan pengguna. */
export function isCustomContentId(id: string, custom: Dhikr[]): boolean {
  return custom.some((item) => item.id === id);
}

/** Membuat ID lokal untuk konten buatan pengguna. */
export function createCustomContentId(kind: ContentKind): string {
  const prefix = kind === "doa" ? "custom-doa" : "custom-dhikr";
  return `${prefix}-${Date.now()}`;
}

/** Memvalidasi input konten buatan pengguna. */
export function validateCustomContent(input: {
  name: string;
  arabic: string;
  description: string;
  target: number;
}): string | null {
  if (!input.name.trim()) return "Nama tidak boleh kosong.";
  if (!input.arabic.trim()) return "Teks Arab tidak boleh kosong.";
  if (!isValidTarget(input.target)) return "Target harus antara 1 sampai 9999.";
  return null;
}

/**
 * Membatasi nilai target ke dalam rentang `[TARGET_MIN, TARGET_MAX]`.
 */
export function clampTarget(value: number, fallback = defaultDhikr.target): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(TARGET_MAX, Math.max(TARGET_MIN, Math.round(value)));
}

/**
 * Memeriksa apakah nilai target berupa bilangan bulat dalam rentang valid.
 */
export function isValidTarget(value: number): boolean {
  return Number.isInteger(value) && value >= TARGET_MIN && value <= TARGET_MAX;
}
