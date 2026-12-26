/**
 * @file Style komponen Kompas Kiblat (dial kompas, jarum arah, badge status, dan kartu koordinat).
 * @layer Styles
 */

import { StyleSheet } from "react-native";

import {
  absoluteFill,
  borderRadius,
  componentSizes,
  fontFamily,
  fontSize,
  spacing,
} from "@/constants";
import type { AppColors } from "@/constants/colors";

const DIAL_SIZE = 236;
const NEEDLE_HEIGHT = 152;

/**
 * Menghasilkan kumpulan style untuk layar dan komponen Kompas Kiblat.
 *
 * @param colors - Palet warna tema aktif (terang/gelap).
 * @returns Objek StyleSheet untuk komponen dial kompas dan kartu status lokasi.
 */
export function makeQiblaStyles(colors: AppColors) {
  return StyleSheet.create({
    qiblaHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.lg,
      marginBottom: spacing.xl,
    },
    qiblaHeaderTitleWrap: {
      flex: 1,
      gap: spacing.xs,
    },
    qiblaHeaderTitle: {
      fontFamily: fontFamily.display,
      fontSize: fontSize.h2,
      color: colors.ink,
    },
    qiblaHeaderSubtitle: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.muted,
    },
    qiblaDialCard: {
      borderRadius: borderRadius.xl,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.hairline,
      padding: spacing.xxl,
      alignItems: "center",
      gap: spacing.xl,
      marginBottom: spacing.xl,
    },
    qiblaDialContainer: {
      width: DIAL_SIZE,
      height: DIAL_SIZE,
      alignItems: "center",
      justifyContent: "center",
    },
    qiblaDialRing: {
      width: DIAL_SIZE,
      height: DIAL_SIZE,
      borderRadius: borderRadius.full,
      backgroundColor: colors.backgroundElevated,
      borderWidth: 2,
      borderColor: colors.hairline,
      alignItems: "center",
      justifyContent: "center",
    },
    qiblaDialRingAligned: {
      borderColor: colors.success,
      borderWidth: 3,
      backgroundColor: colors.surfaceMuted,
    },
    qiblaCardinalLayer: {
      ...absoluteFill,
      alignItems: "center",
      justifyContent: "center",
    },
    qiblaCardinalNorth: {
      position: "absolute",
      top: spacing.md,
      alignItems: "center",
    },
    qiblaCardinalEast: {
      position: "absolute",
      right: spacing.md,
      alignItems: "center",
    },
    qiblaCardinalSouth: {
      position: "absolute",
      bottom: spacing.md,
      alignItems: "center",
    },
    qiblaCardinalWest: {
      position: "absolute",
      left: spacing.md,
      alignItems: "center",
    },
    qiblaCardinalLabel: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.caption,
      color: colors.muted,
    },
    qiblaNeedleWrapper: {
      width: 44,
      height: NEEDLE_HEIGHT,
      alignItems: "center",
      justifyContent: "flex-start",
    },
    qiblaNeedleTip: {
      width: 36,
      height: 36,
      borderRadius: borderRadius.full,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    qiblaNeedleTipAligned: {
      backgroundColor: colors.success,
    },
    qiblaNeedleShaft: {
      width: 4,
      height: 44,
      borderRadius: borderRadius.full,
      backgroundColor: colors.accent,
      marginTop: spacing.xs,
    },
    qiblaCenterDot: {
      position: "absolute",
      width: 14,
      height: 14,
      borderRadius: borderRadius.full,
      backgroundColor: colors.ink,
      borderWidth: 3,
      borderColor: colors.surface,
    },
    qiblaAlignedBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      borderRadius: borderRadius.full,
      backgroundColor: colors.surfaceMuted,
      borderWidth: 1,
      borderColor: colors.hairline,
    },
    qiblaAlignedBadgeActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    qiblaAlignedBadgeText: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.bodySm,
      color: colors.inkSoft,
    },
    qiblaAlignedBadgeTextActive: {
      color: colors.onPrimary,
    },
    qiblaMetricsRow: {
      width: "100%",
      flexDirection: "row",
      gap: spacing.md,
    },
    qiblaMetricBox: {
      flex: 1,
      borderRadius: borderRadius.md,
      backgroundColor: colors.backgroundElevated,
      borderWidth: 1,
      borderColor: colors.hairline,
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.md,
      alignItems: "center",
      gap: spacing.xs,
    },
    qiblaMetricLabel: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.micro,
      color: colors.muted,
      textTransform: "uppercase",
      letterSpacing: 0.6,
    },
    qiblaMetricValue: {
      fontFamily: fontFamily.bold,
      fontSize: fontSize.h3,
      color: colors.ink,
      fontVariant: ["tabular-nums"],
    },
    qiblaFallbackBox: {
      width: "100%",
      borderRadius: borderRadius.lg,
      backgroundColor: colors.surfaceMuted,
      padding: spacing.xl,
      alignItems: "center",
      gap: spacing.md,
    },
    qiblaFallbackText: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.bodySm,
      color: colors.inkSoft,
      textAlign: "center",
    },
    qiblaLocationCard: {
      borderRadius: borderRadius.xl,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.hairline,
      padding: spacing.xxl,
      gap: spacing.lg,
    },
    qiblaLocationHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.md,
    },
    qiblaLocationTitle: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.body,
      color: colors.ink,
    },
    qiblaPermissionBadge: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      borderRadius: borderRadius.full,
      backgroundColor: colors.accentSoft,
    },
    qiblaPermissionBadgeText: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.caption,
      color: colors.ink,
    },
    qiblaCoordList: {
      gap: spacing.md,
    },
    qiblaCoordRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: colors.hairline,
    },
    qiblaCoordLabel: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.bodySm,
      color: colors.inkSoft,
    },
    qiblaCoordValue: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.bodySm,
      color: colors.ink,
      fontVariant: ["tabular-nums"],
    },
    qiblaErrorBox: {
      borderRadius: borderRadius.md,
      backgroundColor: colors.surfaceMuted,
      borderWidth: 1,
      borderColor: colors.danger,
      padding: spacing.lg,
    },
    qiblaErrorText: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.caption,
      color: colors.danger,
    },
    qiblaActionButton: {
      minHeight: componentSizes.primaryButtonHeight,
      borderRadius: borderRadius.lg,
      backgroundColor: colors.primary,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.md,
      paddingHorizontal: spacing.xl,
    },
    qiblaActionButtonDisabled: {
      opacity: 0.65,
    },
    qiblaActionButtonText: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.bodySm,
      color: colors.onPrimary,
    },
  });
}
