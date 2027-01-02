/**
 * @file Context jadwal salat bersama agar pengambilan data dan pengingat berjalan sekali untuk seluruh tab.
 * @layer Context
 */

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { usePrayerReminders } from "@/hooks/usePrayerReminders";
import { usePrayerSchedule, type UsePrayerScheduleResult } from "@/hooks/usePrayerSchedule";

/** Nilai context jadwal salat beserta aksi muat ulang. */
export interface PrayerScheduleContextValue extends UsePrayerScheduleResult {
  reload: () => void;
}

const PrayerScheduleContext = createContext<PrayerScheduleContextValue | null>(null);

/**
 * Menyediakan jadwal salat harian dan menjadwalkan pengingat secara terpusat.
 *
 * @param props - Komponen anak yang menerima jadwal salat aktif.
 * @returns Elemen Context Provider jadwal salat.
 */
export function PrayerScheduleProvider({ children }: { children: ReactNode }) {
  const [reloadKey, setReloadKey] = useState(0);
  const schedule = usePrayerSchedule(reloadKey);

  usePrayerReminders(schedule.schedules, schedule.loading);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);
  const value = useMemo<PrayerScheduleContextValue>(
    () => ({ ...schedule, reload }),
    [reload, schedule],
  );

  return (
    <PrayerScheduleContext.Provider value={value}>
      {children}
    </PrayerScheduleContext.Provider>
  );
}

/**
 * Mengakses jadwal salat bersama beserta fungsi muat ulang.
 *
 * @returns Objek jadwal salat, sumber lokasi, status loading/error, dan fungsi `reload`.
 * @throws Error bila dipanggil di luar `PrayerScheduleProvider`.
 */
export function usePrayerScheduleContext(): PrayerScheduleContextValue {
  const value = useContext(PrayerScheduleContext);
  if (!value) {
    throw new Error("usePrayerScheduleContext harus dipakai di dalam PrayerScheduleProvider");
  }
  return value;
}
