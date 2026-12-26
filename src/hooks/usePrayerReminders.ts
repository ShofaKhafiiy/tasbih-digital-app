/**
 * @file Hook penghubung pemuatan jadwal salat dengan penjadwalan/pembatalan notifikasi pengingat otomatis.
 * @layer Hooks
 */

import { useEffect } from "react";

import { useSettings } from "@/context/SettingsContext";
import {
  cancelPrayerReminders,
  schedulePrayerReminders,
} from "@/services/prayerNotificationService";
import type { PrayerSchedule } from "@/types/prayer";

/**
 * Menjadwalkan ulang atau membatalkan notifikasi pengingat salat sesuai preferensi pengguna.
 *
 * @param schedules - Daftar jadwal salat hasil pemanggilan API.
 * @param loading - Status apakah jadwal masih dalam proses pengambilan.
 */
export function usePrayerReminders(
  schedules: PrayerSchedule[],
  loading: boolean,
) {
  const { reminders, hydrated } = useSettings();

  useEffect(() => {
    if (!hydrated) return;

    if (!reminders.prayerEnabled) {
      cancelPrayerReminders().catch((error) => {
        console.warn("[usePrayerReminders.cancelPrayerReminders]", error);
      });
      return;
    }

    if (loading || schedules.length === 0) return;

    schedulePrayerReminders(schedules).catch((error) => {
      console.warn("[usePrayerReminders.schedulePrayerReminders]", error);
    });
  }, [hydrated, reminders.prayerEnabled, loading, schedules]);
}
