/**
 * @file Style komponen TargetSheet (modal pemilihan target hitungan tasbih).
 * @layer Styles
 */

import { StyleSheet } from "react-native";

import {
  borderRadius,
  fontFamily,
  fontSize,
  lineHeight,
  spacing,
} from "@/constants";
import type { AppColors } from "@/constants/colors";

/**
 * Menghasilkan kumpulan style untuk modal pengatur target dzikir.
 *
 * @param colors - Palet warna tema aktif (terang/gelap).
 * @returns Objek StyleSheet untuk komponen TargetSheet.
 */
export function makeTargetSheetStyles(colors: AppColors) {
  return StyleSheet.create({
    sheetBackdrop: {
      flex: 1,
      justifyContent: "flex-end",
      backgroundColor: colors.overlay,
    },
    sheet: {
      backgroundColor: colors.backgroundElevated,
      borderTopLeftRadius: borderRadius.xxl,
      borderTopRightRadius: borderRadius.xxl,
      paddingHorizontal: spacing.xxl,
      paddingTop: spacing.xl,
      paddingBottom: 40,
      gap: spacing.lg,
    },
    sheetHandle: {
      alignSelf: "center",
      width: 44,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.hairline,
      marginBottom: spacing.md,
    },
    sheetTitle: {
      fontFamily: fontFamily.display,
      fontSize: fontSize.h2,
      color: colors.ink,
    },
    sheetText: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.bodySm,
      lineHeight: lineHeight.bodySm,
      color: colors.inkSoft,
    },
    sheetInput: {
      height: 56,
      borderRadius: borderRadius.lg,
      borderWidth: 1,
      borderColor: colors.hairline,
      backgroundColor: colors.surface,
      paddingHorizontal: spacing.lg,
      fontFamily: fontFamily.display,
      fontSize: fontSize.h1,
      color: colors.ink,
      textAlign: "center",
      fontVariant: ["tabular-nums"],
    },
    sheetQuickRow: {
      flexDirection: "row",
      gap: spacing.sm,
      flexWrap: "wrap",
    },
    sheetQuickChip: {
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderRadius: borderRadius.full,
      borderWidth: 1,
      borderColor: colors.hairline,
      backgroundColor: colors.surface,
    },
    sheetQuickChipText: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.bodySm,
      color: colors.ink,
    },
    sheetRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      marginTop: spacing.sm,
    },
    sheetCancel: {
      flex: 1,
    },
    sheetApply: {
      flex: 1.4,
      marginTop: 0,
    },
  });
}
