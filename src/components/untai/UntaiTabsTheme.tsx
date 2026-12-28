/**
 * @file Menyelaraskan palet Untai dengan preferensi tema (Ikut waktu salat / Terang / Gelap).
 * @layer Components / Untai
 */
import { useEffect, useState, type ReactNode } from "react";
import { usePrayerScheduleContext } from "@/context/PrayerScheduleContext";
import { useSettings } from "@/context/SettingsContext";
import { getPeriod, UntaiTheme, type Period } from "./theme";

/** Provider tema Untai aktif untuk lima tab utama. */
export default function UntaiTabsTheme({ children }: { children: ReactNode }) {
  const { schedules } = usePrayerScheduleContext();
  const { themeMode } = useSettings();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const period: Period =
    themeMode === "light"
      ? "zuhur"
      : themeMode === "dark"
        ? "isya"
        : getPeriod(schedules, now);

  return <UntaiTheme period={period}>{children}</UntaiTheme>;
}
