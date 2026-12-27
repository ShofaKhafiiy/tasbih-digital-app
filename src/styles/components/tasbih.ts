/**
 * @file Style layar fokus, sheet penyelesaian, dan banner auto-reset non-blocking.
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

/** Menghasilkan kumpulan style komponen penghitungan tasbih. */
export function makeTasbihStyles(colors: AppColors) {
  return StyleSheet.create({
    focusPhrase: {
      fontFamily: fontFamily.arabic,
      ...arabicText.detail,
      color: colors.ink,
      textAlign: "center",
    },
    focusPhraseLong: {
      fontFamily: fontFamily.arabic,
      ...arabicText.long,
      color: colors.ink,
      textAlign: "center",
    },
    focusName: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.bodySm,
      lineHeight: lineHeight.bodySm,
      color: colors.inkSoft,
      textAlign: "center",
    },
    focusActions: {
      flexDirection: "row",
      gap: spacing.md,
      width: "100%",
      maxWidth: maxContentWidth,
      alignSelf: "center",
    },
    focusActionFill: {
      flex: 1,
    },
    sheetBackdrop: {
      flex: 1,
      justifyContent: "flex-end",
      alignItems: "center",
      backgroundColor: colors.overlay,
    },
    sheet: {
      width: "100%",
      maxWidth: maxContentWidth,
      backgroundColor: colors.surface,
      borderTopWidth: 1,
      borderLeftWidth: 1,
      borderRightWidth: 1,
      borderColor: colors.hairline,
      borderTopLeftRadius: borderRadius.xl,
      borderTopRightRadius: borderRadius.xl,
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.xxxl,
      paddingBottom: spacing.xxxl,
      gap: spacing.md,
    },
    sheetTitle: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.h2,
      lineHeight: lineHeight.h2,
      color: colors.ink,
    },
    sheetText: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.bodySm,
      lineHeight: lineHeight.bodySm,
      color: colors.inkSoft,
    },
    sheetActions: {
      flexDirection: "row",
      gap: spacing.md,
      marginTop: spacing.md,
    },
    banner: {
      width: "100%",
      maxWidth: maxContentWidth,
      alignSelf: "center",
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      backgroundColor: colors.surface,
      borderRadius: borderRadius.lg,
      borderWidth: 1,
      borderColor: colors.hairline,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
    },
    bannerText: {
      flex: 1,
      gap: spacing.sm,
    },
    bannerTitle: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.bodySm,
      lineHeight: lineHeight.bodySm,
      color: colors.ink,
    },
    bannerHint: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      lineHeight: lineHeight.caption,
      color: colors.inkSoft,
    },
    bannerAction: {
      minHeight: componentSizes.minTouch,
      justifyContent: "center",
      paddingHorizontal: spacing.md,
    },
  });
}
