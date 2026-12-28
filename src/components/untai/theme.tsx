/**
 * @file Token warna 5 waktu salat, font, dan provider tema desain Untai.
 * @layer Components / Untai
 */
import { createContext, useContext, type ReactNode } from "react";
import type { PrayerName, PrayerSchedule } from "@/types/prayer";
import { parsePrayerTimeForDate } from "@/utils/dateFormat";

export type Period = "subuh" | "zuhur" | "asar" | "magrib" | "isya";
export type Palette = { bg: string; surface: string; ink: string; muted: string; line: string; accent: string; onAccent: string; danger: string; night: boolean };

const day = (bg: string, surface: string, ink: string, muted: string, line: string): Palette =>
  ({ bg, surface, ink, muted, line, accent: ink, onAccent: surface, danger: "#96202F", night: false });
const night = (bg: string, surface: string, ink: string, muted: string, line: string): Palette =>
  ({ bg, surface, ink, muted, line, accent: "#FFB38A", onAccent: "#351030", danger: "#FFA3AE", night: true });

export const palettes: Record<Period, Palette> = {
  subuh: day("#CBC8EE", "#E2E0F8", "#1D1A4A", "#44407A", "#A8A3D8"),
  zuhur: day("#BFDDF2", "#E4F2FB", "#0E2340", "#33506E", "#98C3E0"),
  asar: day("#F6D48B", "#FCE8BA", "#3B2005", "#684311", "#DBAF58"),
  magrib: night("#4B1F45", "#5D2C56", "#FFE8DC", "#E2BACD", "#7B4873"),
  isya: night("#141843", "#222859", "#ECEEFF", "#B0B6E4", "#3B427A"),
};
export const beadColors = { wood: ["#D08060", "#7E3320", "#3A130A"], amber: ["#FFDD9C", "#E8902E", "#8A470B"] } as const;
export const periodOfPrayer: Record<PrayerName, Period> = { Fajr: "subuh", Dhuhr: "zuhur", Asr: "asar", Maghrib: "magrib", Isha: "isya" };

/** Periode aktif = salat terakhir yang sudah masuk; sebelum Subuh dianggap Isya. */
export function getPeriod(schedules: PrayerSchedule[], now = new Date()): Period {
  const passed = schedules.filter((s) => parsePrayerTimeForDate(s.time, now) <= now).pop();
  return passed ? periodOfPrayer[passed.name] : schedules.length ? "isya" : "zuhur";
}

export const font = {
  regular: "BricolageGrotesque_400Regular",
  semi: "BricolageGrotesque_600SemiBold",
  bold: "BricolageGrotesque_700Bold",
  black: "BricolageGrotesque_800ExtraBold",
  arabic: "Amiri_400Regular",
} as const;

const Ctx = createContext<Palette>(palettes.zuhur);
/** Membungkus layar dengan palet periode tertentu. */
export function UntaiTheme({ period, children }: { period: Period; children: ReactNode }) {
  return <Ctx.Provider value={palettes[period]}>{children}</Ctx.Provider>;
}
export const useUntai = () => useContext(Ctx);
