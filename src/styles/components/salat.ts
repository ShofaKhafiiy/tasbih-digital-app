/**
 * @file Style layar jadwal salat harian (sorotan salat berikutnya dan daftar waktu).
 * @layer Styles
 */

import { StyleSheet } from "react-native";

import { fontFamily, fontSize, lineHeight, spacing } from "@/constants";
import type { AppColors } from "@/constants/colors";

/** Menghasilkan style layar Salat berdasarkan palet aktif. */
export function makeSalatStyles(colors: AppColors) {
  return StyleSheet.create({
    nextCard: {
      backgroundColor: colors.primary,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.primary,
      padding: spacing.xl,
      gap: spacing.sm,
      marginBottom: spacing.xl,
    },
    nextLabel: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.bodySm,
      lineHeight: lineHeight.bodySm,
      color: colors.onPrimary,
    },
    nextValue: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.h2,
      lineHeight: lineHeight.h2,
      color: colors.onPrimary,
      fontVariant: ["tabular-nums"],
    },
    nextCountdown: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.bodySm,
      lineHeight: lineHeight.bodySm,
      color: colors.onPrimary,
      fontVariant: ["tabular-nums"],
    },
    time: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.h3,
      lineHeight: lineHeight.h3,
      color: colors.ink,
      fontVariant: ["tabular-nums"],
    },
    timeNext: {
      color: colors.primary,
    },
    sectionTitle: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.h3,
      lineHeight: lineHeight.h3,
      color: colors.ink,
      marginTop: spacing.xl,
      marginBottom: spacing.md,
    },
    spacer: {
      height: spacing.xl,
    },
  });
}
