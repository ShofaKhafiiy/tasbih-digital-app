/**
 * @file Style area Beranda (sapaan, strip salat berikutnya, chip dzikir, hero hitung, dan ringkasan harian).
 * @layer Styles
 */

import { StyleSheet } from "react-native";

import {
  arabicText,
  borderRadius,
  componentSizes,
  fontFamily,
  fontSize,
  lineHeight,
  maxContentWidth,
  spacing,
} from "@/constants";
import type { AppColors } from "@/constants/colors";

/** Menghasilkan kumpulan style untuk tab Beranda. */
export function makeHomeStyles(colors: AppColors) {
  return StyleSheet.create({
    content: {
      width: "100%",
      maxWidth: maxContentWidth,
      alignSelf: "center",
      gap: spacing.xl,
    },
    greeting: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.h2,
      lineHeight: lineHeight.h2,
      color: colors.ink,
    },
    dateLine: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.bodySm,
      lineHeight: lineHeight.bodySm,
      color: colors.inkSoft,
    },
    nextPrayerStrip: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.md,
      minHeight: componentSizes.rowHeight,
      backgroundColor: colors.surface,
      borderRadius: borderRadius.lg,
      borderWidth: 1,
      borderColor: colors.hairline,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
    },
    nextPrayerText: {
      flex: 1,
      gap: spacing.sm,
    },
    nextPrayerLabel: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      lineHeight: lineHeight.caption,
      color: colors.inkSoft,
    },
    nextPrayerValue: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.body,
      lineHeight: lineHeight.body,
      color: colors.ink,
      fontVariant: ["tabular-nums"],
    },
    chipList: {
      marginTop: spacing.md,
    },
    chip: {
      width: 168,
      minHeight: 84,
      borderRadius: borderRadius.lg,
      borderWidth: 1,
      borderColor: colors.hairline,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
    },
    chipActive: {
      backgroundColor: colors.surfaceMuted,
      borderColor: colors.primary,
    },
    chipArabic: {
      fontFamily: fontFamily.arabic,
      ...arabicText.chip,
      color: colors.ink,
      textAlign: "center",
    },
    chipAll: {
      width: 104,
    },
    chipAllLabel: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.bodySm,
      lineHeight: lineHeight.bodySm,
      color: colors.primary,
    },
    hero: {
      backgroundColor: colors.surface,
      borderRadius: borderRadius.lg,
      borderWidth: 1,
      borderColor: colors.hairline,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.lg,
      gap: spacing.sm,
    },
    heroArabic: {
      fontFamily: fontFamily.arabic,
      ...arabicText.detail,
      color: colors.ink,
      textAlign: "center",
    },
    heroName: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.bodySm,
      lineHeight: lineHeight.bodySm,
      color: colors.inkSoft,
      textAlign: "center",
    },
    ctaRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
    },
    ctaPrimary: {
      flex: 1.5,
    },
    ctaSecondary: {
      flex: 1,
    },
    ribbon: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surface,
      borderRadius: borderRadius.lg,
      borderWidth: 1,
      borderColor: colors.hairline,
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.xl,
    },
    ribbonMetric: {
      flex: 1,
      alignItems: "center",
      gap: spacing.sm,
    },
    ribbonValue: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.h3,
      lineHeight: lineHeight.h3,
      color: colors.ink,
      fontVariant: ["tabular-nums"],
    },
    ribbonLabel: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      lineHeight: lineHeight.caption,
      color: colors.muted,
      textAlign: "center",
    },
    ribbonDivider: {
      width: 1,
      height: spacing.xxxl + spacing.md,
      backgroundColor: colors.hairline,
    },
  });
}
