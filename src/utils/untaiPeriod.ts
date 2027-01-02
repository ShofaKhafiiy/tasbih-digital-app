/**
 * @file Utilitas murni penentuan periode waktu salat aktif untuk palet tema Untai.
 * @layer Utils
 */

import { UNTAI_PERIOD_OF_PRAYER } from "@/constants/untaiTheme";
import type { Period, PrayerSchedule } from "@/types";
import { parsePrayerTimeForDate } from "@/utils/dateFormat";

/**
 * Memperkirakan periode waktu salat dari jam perangkat saat jadwal API belum dimuat.
 *
 * @param now - Waktu acuan perhitungan.
 * @returns Periode waktu salat Untai hasil estimasi jam lokal.
 */
export function estimatePeriodFromClock(now: Date = new Date()): Period {
  const hour = now.getHours();
  if (hour >= 4 && hour <= 10) return "subuh";
  if (hour >= 11 && hour <= 14) return "zuhur";
  if (hour >= 15 && hour <= 17) return "asar";
  if (hour === 18) return "magrib";
  return "isya";
}

/**
 * Menentukan periode aktif berdasarkan salat terakhir yang sudah masuk; sebelum Subuh dianggap Isya.
 *
 * @param schedules - Daftar jadwal salat wajib hari ini.
 * @param now - Waktu acuan perbandingan.
 * @returns Periode tema Untai yang sedang berlaku.
 */
export function getUntaiPeriod(
  schedules: PrayerSchedule[],
  now: Date = new Date(),
): Period {
  const passed = schedules
    .filter((s) => parsePrayerTimeForDate(s.time, now) <= now)
    .pop();
  if (passed) return UNTAI_PERIOD_OF_PRAYER[passed.name];
  return schedules.length ? "isya" : estimatePeriodFromClock(now);
}
