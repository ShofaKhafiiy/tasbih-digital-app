/**
 * @file Context tema desain Untai yang diselaraskan dengan 5 waktu salat dan preferensi pengguna.
 * @layer Context
 */

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { APP_CONFIG } from "@/constants/config";
import { UNTAI_PALETTES } from "@/constants/untaiTheme";
import { usePrayerScheduleContext } from "@/context/PrayerScheduleContext";
import { useSettings } from "@/context/SettingsContext";
import type { Palette, Period } from "@/types";
import { getUntaiPeriod } from "@/utils/untaiPeriod";

const UntaiThemeContext = createContext<Palette | null>(null);

/**
 * Membungkus sub-pohon layar dengan palet warna periode waktu salat Untai tertentu.
 *
 * @param props - Periode tema dan elemen anak.
 * @returns Elemen Context Provider tema Untai.
 */
export function UntaiTheme({ period, children }: { period: Period; children: ReactNode }) {
  const palette = useMemo(() => UNTAI_PALETTES[period], [period]);
  return (
    <UntaiThemeContext.Provider value={palette}>
      {children}
    </UntaiThemeContext.Provider>
  );
}

/**
 * Menyelaraskan palet tema Untai dengan preferensi pengguna (`system` / `light` / `dark`)
 * serta pembaruan jam berkala.
 *
 * @param props - Elemen anak yang menerima tema aktif.
 * @returns Elemen `UntaiTheme` dengan periode terpilih.
 */
export function UntaiTabsTheme({ children }: { children: ReactNode }) {
  const { schedules } = usePrayerScheduleContext();
  const { themeMode } = useSettings();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), APP_CONFIG.CLOCK_TICK_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  const period: Period = useMemo(() => {
    if (themeMode === "light") return "zuhur";
    if (themeMode === "dark") return "isya";
    return getUntaiPeriod(schedules, now);
  }, [now, schedules, themeMode]);

  return <UntaiTheme period={period}>{children}</UntaiTheme>;
}

/**
 * Mengakses palet warna Untai yang aktif pada sub-pohon komponen saat ini.
 *
 * @returns Objek `Palette` aktif.
 * @throws Error bila dipanggil di luar `UntaiTheme`.
 */
export function useUntai(): Palette {
  const palette = useContext(UntaiThemeContext);
  if (!palette) {
    throw new Error("useUntai harus dipakai di dalam UntaiTheme");
  }
  return palette;
}
