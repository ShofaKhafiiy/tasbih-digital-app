/**
 * @file Style dasar kontainer global yang digunakan oleh utilitas tata letak tema aktif.
 * @layer Styles
 */

import { StyleSheet } from "react-native";

import { spacing } from "@/constants";
import type { AppColors } from "@/constants/colors";

/**
 * Membuat kumpulan style kontainer dasar berdasarkan palet warna tema aktif.
 *
 * @param colors - Palet warna tema aktif (terang/gelap).
 * @returns Objek StyleSheet global aplikasi.
 */
export function makeGlobalStyles(colors: AppColors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.sm,
      paddingBottom: spacing.xxl,
    },
  });
}

/** Tipe hasil pembuatan style global aplikasi. */
export type GlobalStyles = ReturnType<typeof makeGlobalStyles>;
