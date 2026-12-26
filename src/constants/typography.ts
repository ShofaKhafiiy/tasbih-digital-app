/**
 * @file Token tipografi aplikasi (keluarga font, skala ukuran, line-height, dan teks Arab).
 * @layer Constants
 */

/** Nama font terdaftar yang dimuat pada RootLayout. */
export const fontFamily = {
  display: "Fraunces_600SemiBold",
  arabic: "Amiri_400Regular",
  regular: "PlusJakartaSans_400Regular",
  medium: "PlusJakartaSans_500Medium",
  semibold: "PlusJakartaSans_600SemiBold",
  bold: "PlusJakartaSans_700Bold",
} as const;

/** Skala ukuran huruf semantik. */
export const fontSize = {
  display: 72,
  h1: 28,
  h2: 22,
  h3: 18,
  body: 16,
  bodySm: 14,
  caption: 12,
  micro: 12,
} as const;

/** Tinggi baris (line-height) pasangan skala `fontSize`. */
export const lineHeight = {
  display: 80,
  h1: 34,
  h2: 28,
  h3: 24,
  body: 24,
  bodySm: 20,
  caption: 16,
  micro: 16,
} as const;

/** Pasangan ukuran dan tinggi baris teks Arab (2× ukuran agar harakat tidak terpotong). */
export const arabicText = {
  chip: { fontSize: 22, lineHeight: 44 },
  counter: { fontSize: 36, lineHeight: 72 },
  detail: { fontSize: 40, lineHeight: 80 },
  long: { fontSize: 28, lineHeight: 56 },
} as const;

/** Bobot ketebalan huruf standar React Native (dipertahankan untuk kompatibilitas token). */
export const fontWeight = {
  normal: "400" as const,
  medium: "500" as const,
  semibold: "600" as const,
  bold: "700" as const,
  extrabold: "800" as const,
};
