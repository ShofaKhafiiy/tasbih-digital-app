/**
 * @file Style tab bar dok utama dengan permukaan surface dan 1px hairline di kedua tema.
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

/** Menghasilkan style tab bar dok berdasarkan palet tema aktif. */
export function makeNavigationStyles(colors: AppColors) {
  return StyleSheet.create({
    tabBarWrap: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      alignItems: "center",
      pointerEvents: "box-none",
    },
    tabBar: {
      width: "100%",
      maxWidth: maxContentWidth,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-around",
      height: componentSizes.tabBarHeight,
      backgroundColor: colors.surface,
      borderTopWidth: 1,
      borderLeftWidth: 1,
      borderRightWidth: 1,
      borderColor: colors.hairline,
      borderTopLeftRadius: borderRadius.lg,
      borderTopRightRadius: borderRadius.lg,
      paddingHorizontal: spacing.sm,
    },
    tabItem: {
      flex: 1,
      minHeight: componentSizes.minTouch,
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.sm,
      paddingVertical: spacing.sm,
    },
    tabLabel: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.caption,
      lineHeight: lineHeight.caption,
      color: colors.muted,
    },
    tabLabelActive: {
      fontFamily: fontFamily.semibold,
      color: colors.primary,
    },
  });
}
