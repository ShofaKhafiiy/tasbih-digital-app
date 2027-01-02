/**
 * @file Style overlay loading shield saat guard autentikasi memeriksa sesi aktif.
 * @layer Styles
 */

import { StyleSheet } from "react-native";

import { absoluteFill, fontFamily, fontSize, spacing } from "@/constants";
import type { AppColors } from "@/constants/colors";

/**
 * Menghasilkan style untuk layar pelindung loading autentikasi di layout akar.
 *
 * @param colors - Palet warna tema aktif (terang/gelap).
 * @returns Objek StyleSheet untuk komponen auth loading shield.
 */
export function makeAuthStyles(colors: AppColors) {
  return StyleSheet.create({
    authLoadingShield: {
      ...absoluteFill,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.md,
      zIndex: 20,
    },
    authLoadingText: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.bodySm,
      color: colors.inkSoft,
    },
  });
}
