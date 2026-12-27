/**
 * @file Palet warna emerald dan emas untuk tema terang dan gelap.
 * @layer Constants
 */

/** Kontrak token warna semantik yang dipakai oleh seluruh UI dan StyleSheet. */
export type AppColors = {
  background: string;
  backgroundElevated: string;
  surface: string;
  surfaceMuted: string;
  ink: string;
  inkSoft: string;
  muted: string;
  primary: string;
  primaryPressed: string;
  onPrimary: string;
  accent: string;
  accentSoft: string;
  sage: string;
  hairline: string;
  borderStrong: string;
  overlay: string;
  beadUnlit: string;
  beadLit: string;
  danger: string;
  success: string;
  warning: string;
  info: string;
  white: string;
  black: string;
};

/** Palet warna tema terang (kertas hangat). */
export const lightColors: AppColors = {
  background: "#F5F2EA",
  backgroundElevated: "#FFFEFA",
  surface: "#FFFEFA",
  surfaceMuted: "#ECE7DB",
  ink: "#13201B",
  inkSoft: "#3F5048",
  muted: "#56665E",
  primary: "#14573F",
  primaryPressed: "#0F4331",
  onPrimary: "#FFFFFF",
  accent: "#7C5A14",
  accentSoft: "#F0E4C6",
  sage: "#6B8077",
  hairline: "#DDD6C6",
  borderStrong: "#7A776B",
  overlay: "rgba(19,32,27,0.45)",
  beadUnlit: "#D6CEBB",
  beadLit: "#946A20",
  danger: "#A23F2C",
  success: "#1F6B4A",
  warning: "#855600",
  info: "#1F5C8B",
  white: "#FFFFFF",
  black: "#000000",
};

/** Palet warna tema gelap (malam emerald). */
export const darkColors: AppColors = {
  background: "#0A1310",
  backgroundElevated: "#13201B",
  surface: "#13201B",
  surfaceMuted: "#1C2E26",
  ink: "#EDF3EF",
  inkSoft: "#B9C8C0",
  muted: "#93A89E",
  primary: "#54B98F",
  primaryPressed: "#47A37D",
  onPrimary: "#04160F",
  accent: "#E0B86A",
  accentSoft: "#322B19",
  sage: "#6B8077",
  hairline: "#2A3F35",
  borderStrong: "#64796F",
  overlay: "rgba(0,0,0,0.6)",
  beadUnlit: "#3D574B",
  beadLit: "#E0B86A",
  danger: "#EC9A85",
  success: "#7FCBA4",
  warning: "#E8B864",
  info: "#8CBBE4",
  white: "#FFFFFF",
  black: "#000000",
};

/** Bayangan lembut khusus sheet pada tema terang. */
export const sheetShadowLight = "0px -6px 20px rgba(19, 32, 27, 0.10)";

/** Skema warna aktif yang didukung aplikasi. */
export type ColorScheme = "light" | "dark";

/** Peta palet warna berdasarkan skema terang atau gelap. */
export const palettes: Record<ColorScheme, AppColors> = {
  light: lightColors,
  dark: darkColors,
};
