/**
 * @file Style untuk komponen UI bersama (header, tombol, grup, baris, switch, segmen, dan state).
 * @layer Styles
 */

import { StyleSheet } from "react-native";

import {
  borderRadius,
  componentSizes,
  fontFamily,
  fontSize,
  lineHeight,
  maxContentWidth,
  spacing,
} from "@/constants";
import type { AppColors } from "@/constants/colors";

/** Menghasilkan style komponen UI bersama berdasarkan palet aktif. */
export function makeUiStyles(colors: AppColors) {
  return StyleSheet.create({
    screenHeader: {
      width: "100%",
      maxWidth: maxContentWidth,
      alignSelf: "center",
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      paddingTop: spacing.md,
      paddingBottom: spacing.md,
    },
    screenHeaderText: {
      flex: 1,
      gap: spacing.sm,
    },
    screenHeaderTitle: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.h1,
      lineHeight: lineHeight.h1,
      color: colors.ink,
    },
    screenHeaderSubtitle: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.bodySm,
      lineHeight: lineHeight.bodySm,
      color: colors.inkSoft,
    },
    iconButton: {
      width: componentSizes.minTouch,
      height: componentSizes.minTouch,
      borderRadius: borderRadius.md,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.hairline,
    },
    button: {
      minHeight: componentSizes.primaryButtonHeight,
      borderRadius: borderRadius.md,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      gap: spacing.md,
      paddingHorizontal: spacing.xl,
    },
    buttonPrimary: {
      backgroundColor: colors.primary,
      borderWidth: 1,
      borderColor: colors.primary,
    },
    buttonPrimaryPressed: {
      backgroundColor: colors.primaryPressed,
      borderColor: colors.primaryPressed,
    },
    buttonSecondary: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.hairline,
    },
    buttonSecondaryPressed: {
      backgroundColor: colors.surfaceMuted,
    },
    buttonText: {
      backgroundColor: "transparent",
      borderWidth: 0,
      minHeight: componentSizes.minTouch,
      paddingHorizontal: spacing.md,
    },
    buttonDanger: {
      backgroundColor: colors.danger,
      borderWidth: 1,
      borderColor: colors.danger,
    },
    buttonLabel: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.body,
      lineHeight: lineHeight.body,
      color: colors.onPrimary,
    },
    buttonSecondaryLabel: {
      color: colors.ink,
    },
    buttonTextLabel: {
      color: colors.primary,
    },
    buttonDisabled: {
      opacity: 0.45,
    },
    group: {
      width: "100%",
      maxWidth: maxContentWidth,
      alignSelf: "center",
      backgroundColor: colors.surface,
      borderRadius: borderRadius.lg,
      borderWidth: 1,
      borderColor: colors.hairline,
      overflow: "hidden",
    },
    row: {
      minHeight: componentSizes.rowHeight,
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.lg,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
    },
    rowDivider: {
      height: 1,
      backgroundColor: colors.hairline,
    },
    rowContent: {
      flex: 1,
      gap: spacing.sm,
    },
    rowTitle: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.body,
      lineHeight: lineHeight.body,
      color: colors.ink,
    },
    rowSubtitle: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.bodySm,
      lineHeight: lineHeight.bodySm,
      color: colors.inkSoft,
    },
    switchRow: {
      minHeight: componentSizes.rowHeight,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.xl,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
    },
    segmented: {
      flexDirection: "row",
      backgroundColor: colors.surfaceMuted,
      borderRadius: borderRadius.md,
      borderWidth: 1,
      borderColor: colors.hairline,
      padding: spacing.sm,
      gap: spacing.sm,
    },
    segment: {
      flex: 1,
      minHeight: componentSizes.minTouch,
      borderRadius: borderRadius.sm,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: spacing.md,
    },
    segmentActive: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.hairline,
    },
    segmentLabel: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.bodySm,
      lineHeight: lineHeight.bodySm,
      color: colors.inkSoft,
    },
    segmentLabelActive: {
      fontFamily: fontFamily.semibold,
      color: colors.ink,
    },
    emptyState: {
      alignItems: "center",
      gap: spacing.md,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.giant,
    },
    emptyTitle: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.h3,
      lineHeight: lineHeight.h3,
      color: colors.ink,
      textAlign: "center",
    },
    emptySentence: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.bodySm,
      lineHeight: lineHeight.bodySm,
      color: colors.inkSoft,
      textAlign: "center",
    },
    skeleton: {
      backgroundColor: colors.surfaceMuted,
      borderRadius: borderRadius.md,
    },
  });
}
