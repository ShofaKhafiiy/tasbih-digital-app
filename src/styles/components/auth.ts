/**
 * @file Style komponen autentikasi (layar masuk, daftar akun, kartu form, dan loading shield).
 * @layer Styles
 */

import { StyleSheet } from "react-native";

import {
  absoluteFill,
  borderRadius,
  componentSizes,
  fontFamily,
  fontSize,
  lineHeight,
  spacing,
} from "@/constants";
import type { AppColors } from "@/constants/colors";

/**
 * Menghasilkan kumpulan style untuk layar dan komponen autentikasi.
 *
 * @param colors - Palet warna tema aktif (terang/gelap).
 * @returns Objek StyleSheet untuk area autentikasi.
 */
export function makeAuthStyles(colors: AppColors) {
  return StyleSheet.create({
    authScrollContent: {
      flexGrow: 1,
      justifyContent: "center",
      paddingHorizontal: spacing.xxl,
      paddingVertical: spacing.xxxl,
    },
    authCard: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.hairline,
      borderRadius: borderRadius.xl,
      padding: spacing.xxl,
      gap: spacing.lg,
    },
    authFieldGroup: {
      gap: spacing.sm,
    },
    authLabel: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.caption,
      color: colors.inkSoft,
    },
    authInput: {
      minHeight: componentSizes.minTouch,
      borderRadius: borderRadius.md,
      borderWidth: 1,
      borderColor: colors.hairline,
      backgroundColor: colors.background,
      paddingHorizontal: spacing.lg,
      fontFamily: fontFamily.regular,
      fontSize: fontSize.bodySm,
      color: colors.ink,
    },
    authInputDisabled: {
      opacity: 0.6,
    },
    authErrorBox: {
      borderRadius: borderRadius.md,
      borderWidth: 1,
      borderColor: colors.danger,
      backgroundColor: colors.backgroundElevated,
      padding: spacing.md,
    },
    authErrorText: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.caption,
      lineHeight: lineHeight.caption,
      color: colors.danger,
    },
    authInfoBox: {
      borderRadius: borderRadius.md,
      borderWidth: 1,
      borderColor: colors.success,
      backgroundColor: colors.backgroundElevated,
      padding: spacing.md,
    },
    authInfoText: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.caption,
      lineHeight: lineHeight.caption,
      color: colors.success,
    },
    authSubmitDisabled: {
      opacity: 0.7,
    },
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
