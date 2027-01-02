/**
 * @file Hook pengelola state pengambilan jadwal salat harian adaptif GPS dari prayerService.
 * @layer Hooks
 */

import { useEffect, useState } from "react";

import { PRAYER_CONFIG } from "@/constants/config";
import { getAdaptivePrayerSchedule } from "@/services/prayerService";
import type { PrayerLocationSource, PrayerSchedule } from "@/types/prayer";

/** Nilai kembalian hook `usePrayerSchedule`. */
export interface UsePrayerScheduleResult {
  schedules: PrayerSchedule[];
  source: PrayerLocationSource;
  locationLabel: string;
  loading: boolean;
  error: string | null;
}

/**
 * Mengambil jadwal salat harian adaptif (GPS jika tersedia, fallback kota default)
 * saat komponen dipasang dan mengekspos status loading/error.
 *
 * @param reloadKey - Kunci pemicu muat ulang jadwal ketika nilainya berubah.
 * @returns Objek berisi `schedules`, `source`, `locationLabel`, `loading`, dan `error`.
 */
export function usePrayerSchedule(reloadKey = 0): UsePrayerScheduleResult {
  const [schedules, setSchedules] = useState<PrayerSchedule[]>([]);
  const [source, setSource] = useState<PrayerLocationSource>("default-city");
  const [locationLabel, setLocationLabel] = useState<string>(PRAYER_CONFIG.DEFAULT_CITY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    getAdaptivePrayerSchedule()
      .then((result) => {
        if (cancelled) return;
        setSchedules(result.schedules);
        setSource(result.source);
        setLocationLabel(result.locationLabel);
      })
      .catch((err) => {
        console.error("[usePrayerSchedule.getAdaptivePrayerSchedule]", err);
        if (!cancelled) setError("Jadwal Sholat tidak dapat dimuat");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return { schedules, source, locationLabel, loading, error };
}
