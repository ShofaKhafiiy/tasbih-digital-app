/**
 * @file Utilitas murni pemformatan waktu, hari aktif, dan isi pesan pengingat dzikir.
 * @layer Utils
 */

import type { DhikrReminderSlot } from "@/types/settings";

/**
 * Memformat pasangan jam dan menit menjadi string waktu `"HH:MM"`.
 *
 * @param hour - Jam dalam rentang 0–23.
 * @param minute - Menit dalam rentang 0–59.
 * @returns String waktu terformat `"HH:MM"`.
 */
export function formatReminderClock(hour: number, minute: number): string {
  const safeHour = Math.max(0, Math.min(23, Math.floor(hour)));
  const safeMinute = Math.max(0, Math.min(59, Math.floor(minute)));
  return `${String(safeHour).padStart(2, "0")}:${String(safeMinute).padStart(2, "0")}`;
}

/**
 * Menggeser waktu pengingat harian sejumlah menit dengan pembungkusan 24 jam (1440 menit).
 *
 * @param hour - Jam awal (0–23).
 * @param minute - Menit awal (0–59).
 * @param deltaMinutes - Selisih menit perubahan (positif atau negatif).
 * @returns Objek `{ hour, minute }` baru dalam rentang 24 jam.
 */
export function stepReminderTime(
  hour: number,
  minute: number,
  deltaMinutes: number,
): { hour: number; minute: number } {
  const total = (((hour * 60 + minute + deltaMinutes) % 1440) + 1440) % 1440;
  return {
    hour: Math.floor(total / 60),
    minute: total % 60,
  };
}

/**
 * Menyusun konten notifikasi pengingat dzikir harian (pagi/petang) beserta rute deep link-nya.
 *
 * @param slot - Slot pengingat (`"morning"` atau `"evening"`).
 * @param hour - Jam terjadwal (0–23).
 * @param minute - Menit terjadwal (0–59).
 * @returns Judul, isi pesan, dan rute tujuan notifikasi.
 */
export function buildDailyDhikrSlotContent(
  slot: DhikrReminderSlot,
  hour: number,
  minute: number,
): { title: string; body: string; targetRoute: string } {
  const clock = formatReminderClock(hour, minute);
  if (slot === "morning") {
    return {
      title: "Waktunya Dzikir Pagi",
      body: `Awali hari dengan dzikir pagi (${clock}).`,
      targetRoute: "/dzikir/subhanallah",
    };
  }
  return {
    title: "Waktunya Dzikir Petang",
    body: `Luangkan waktu untuk dzikir petang (${clock}).`,
    targetRoute: "/(tabs)",
  };
}

/**
 * Membuat label hari ringkas dari daftar indeks hari `1..7` (Minggu–Sabtu).
 *
 * @param days - Array nomor hari aktif sesuai format jadwal notifikasi mingguan.
 * @returns Teks ringkas seperti `"Setiap hari"` atau `"Sen, Rab, Jum"`.
 */
export function formatReminderDays(days: number[]): string {
  const labels: Record<number, string> = {
    1: "Min", 2: "Sen", 3: "Sel", 4: "Rab", 5: "Kam", 6: "Jum", 7: "Sab",
  };
  const ordered = [2, 3, 4, 5, 6, 7, 1].filter((d) => days.includes(d));
  if (ordered.length === 7) return "Setiap hari";
  if (ordered.length === 0) return "Tidak ada hari";
  return ordered.map((d) => labels[d]).join(", ");
}

/**
 * Menyusun judul, pesan, dan rute tujuan untuk pengingat dzikir fleksibel.
 *
 * @param input - Label pengingat, jam, menit, dan ID dzikir opsional.
 * @returns Objek `{ title, body, targetRoute }` siap dijadwalkan.
 */
export function buildFlexibleReminderContent(input: {
  label: string;
  hour: number;
  minute: number;
  dhikrId: string | null;
}): { title: string; body: string; targetRoute: string } {
  const clock = formatReminderClock(input.hour, input.minute);
  const targetRoute = input.dhikrId ? `/dzikir/${input.dhikrId}` : "/(tabs)";
  return {
    title: input.label || "Pengingat dzikir",
    body: `Waktunya dzikir (${clock}). Ketuk untuk mulai.`,
    targetRoute,
  };
}
