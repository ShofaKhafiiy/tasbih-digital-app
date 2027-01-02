/**
 * @file Token palet warna, tipografi, langit, dan aksen visual desain Untai serta splash screen.
 * @layer Constants
 */

import type { Palette, Period, PrayerName } from "@/types";

function makeDayPalette(
  bg: string,
  surface: string,
  ink: string,
  muted: string,
  line: string,
): Palette {
  return { bg, surface, ink, muted, line, accent: ink, onAccent: surface, danger: "#96202F", night: false };
}

function makeNightPalette(
  bg: string,
  surface: string,
  ink: string,
  muted: string,
  line: string,
): Palette {
  return { bg, surface, ink, muted, line, accent: "#FFB38A", onAccent: "#351030", danger: "#FFA3AE", night: true };
}

/** Palet warna Untai untuk masing-masing dari lima waktu salat. */
export const UNTAI_PALETTES: Record<Period, Palette> = {
  subuh: makeDayPalette("#CBC8EE", "#E2E0F8", "#1D1A4A", "#44407A", "#A8A3D8"),
  zuhur: makeDayPalette("#BFDDF2", "#E4F2FB", "#0E2340", "#33506E", "#98C3E0"),
  asar: makeDayPalette("#F6D48B", "#FCE8BA", "#3B2005", "#684311", "#DBAF58"),
  magrib: makeNightPalette("#4B1F45", "#5D2C56", "#FFE8DC", "#E2BACD", "#7B4873"),
  isya: makeNightPalette("#141843", "#222859", "#ECEEFF", "#B0B6E4", "#3B427A"),
};

/** Gradasi tiga titik warna untuk material manik kayu (siang) dan amber (malam). */
export const UNTAI_BEAD_COLORS = {
  wood: ["#D08060", "#7E3320", "#3A130A"],
  amber: ["#FFDD9C", "#E8902E", "#8A470B"],
} as const;

/** Pemetaan nama salat dari API Aladhan ke periode tema Untai. */
export const UNTAI_PERIOD_OF_PRAYER: Record<PrayerName, Period> = {
  Fajr: "subuh",
  Dhuhr: "zuhur",
  Asr: "asar",
  Maghrib: "magrib",
  Isha: "isya",
};

/** Keluarga font yang dipakai pada desain Untai. */
export const UNTAI_FONT = {
  regular: "BricolageGrotesque_400Regular",
  semi: "BricolageGrotesque_600SemiBold",
  bold: "BricolageGrotesque_700Bold",
  black: "BricolageGrotesque_800ExtraBold",
  arabic: "Amiri_400Regular",
} as const;

/** Konfigurasi posisi benda langit, warna, bulan, dan bintang per periode waktu salat. */
export const UNTAI_SKY = {
  subuh: { x: 255, y: 190, c: "#FFF1E8", moon: false, stars: true },
  zuhur: { x: 262, y: 118, c: "#FFFFFF", moon: false, stars: false },
  asar: { x: 278, y: 160, c: "#FFF6DA", moon: false, stars: false },
  magrib: { x: 262, y: 130, c: "#FFD3A8", moon: true, stars: true },
  isya: { x: 262, y: 120, c: "#ECEEFF", moon: true, stars: true },
} as const;

/** Warna aksen dan overlay statis yang dipakai di komponen Untai serta pencahayaan 3D. */
export const UNTAI_ACCENTS = {
  qiblaGold: "#F5B35A",
  kaabaFill: "#07070F",
  shadowDark: "#000000",
  modalBackdrop: "rgba(14,35,64,0.6)",
  targetSheetBackdrop: "rgba(14,24,52,0.56)",
  woodEmissive: "#1A0804",
  lightWarmNight: "#FFE4B8",
  lightWarmDay: "#FFF3E8",
  pureWhite: "#FFFFFF",
} as const;

/** Palet warna overlay animasi splash pembuka aplikasi. */
export const SPLASH_COLORS = {
  bg: "#141843",
  ink: "#ECEEFF",
  soft: "#B0B6E4",
  accent: "#FFB38A",
  hairline: "#3B427A",
  bead: "#E8902E",
} as const;
