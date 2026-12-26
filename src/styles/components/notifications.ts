/**
 * @file Style komponen Pengingat Ibadah dan panel diagnostik push tersembunyi.
 * @layer Styles
 */

import { StyleSheet } from "react-native";

import { borderRadius, componentSizes, fontFamily, fontSize, spacing } from "@/constants";
import type { AppColors } from "@/constants/colors";

/**
 * Menghasilkan kumpulan style untuk layar dan komponen Pengingat Ibadah.
 *
 * @param colors - Palet warna tema aktif (terang/gelap).
 * @returns Objek StyleSheet untuk seluruh komponen fitur notifikasi.
 */
export function makeNotificationStyles(colors: AppColors) {
  return StyleSheet.create({
    notifHeader: { flexDirection: "row", alignItems: "center", gap: spacing.lg, marginBottom: spacing.xl },
    notifHeaderTitleWrap: { flex: 1, gap: spacing.xs },
    notifHeaderTitle: { fontFamily: fontFamily.display, fontSize: fontSize.h2, color: colors.ink },
    notifHeaderSubtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.muted },
    notifCard: {
      borderRadius: borderRadius.xl,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.hairline,
      padding: spacing.xxl,
      gap: spacing.lg,
      marginBottom: spacing.xl,
    },
    notifCardHeader: { gap: spacing.xs },
    notifCardTitle: { fontFamily: fontFamily.semibold, fontSize: fontSize.body, color: colors.ink },
    notifCardSubtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.muted },
    notifBadgeRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
    notifBadge: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: borderRadius.full,
      backgroundColor: colors.surfaceMuted,
      borderWidth: 1,
      borderColor: colors.hairline,
    },
    notifBadgeSuccess: { backgroundColor: colors.primary, borderColor: colors.primary },
    notifBadgeWarning: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
    notifBadgeText: { fontFamily: fontFamily.semibold, fontSize: fontSize.caption, color: colors.inkSoft },
    notifBadgeTextLight: { color: colors.onPrimary },
    notifTokenBox: {
      borderRadius: borderRadius.md,
      backgroundColor: colors.backgroundElevated,
      borderWidth: 1,
      borderColor: colors.hairline,
      padding: spacing.lg,
      gap: spacing.xs,
    },
    notifTokenText: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.ink },
    notifMetaList: { gap: spacing.sm },
    notifMetaRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.md,
      paddingVertical: spacing.xs,
      borderBottomWidth: 1,
      borderBottomColor: colors.hairline,
    },
    notifMetaLabel: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.muted },
    notifMetaValue: {
      flexShrink: 1,
      textAlign: "right",
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.caption,
      color: colors.ink,
    },
    notifButtonGroup: { gap: spacing.md },
    notifPrimaryButton: {
      minHeight: componentSizes.primaryButtonHeight,
      borderRadius: borderRadius.lg,
      backgroundColor: colors.primary,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.sm,
      paddingHorizontal: spacing.xl,
    },
    notifSecondaryButton: {
      minHeight: componentSizes.primaryButtonHeight,
      borderRadius: borderRadius.lg,
      backgroundColor: colors.surfaceMuted,
      borderWidth: 1,
      borderColor: colors.hairline,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.sm,
      paddingHorizontal: spacing.xl,
    },
    notifDangerButton: {
      minHeight: componentSizes.primaryButtonHeight,
      borderRadius: borderRadius.lg,
      backgroundColor: colors.surfaceMuted,
      borderWidth: 1,
      borderColor: colors.danger,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.sm,
      paddingHorizontal: spacing.xl,
    },
    notifButtonDisabled: { opacity: 0.55 },
    notifPrimaryButtonText: { fontFamily: fontFamily.semibold, fontSize: fontSize.bodySm, color: colors.onPrimary },
    notifSecondaryButtonText: { fontFamily: fontFamily.semibold, fontSize: fontSize.bodySm, color: colors.ink },
    notifDangerButtonText: { fontFamily: fontFamily.semibold, fontSize: fontSize.bodySm, color: colors.danger },
    notifErrorBox: {
      borderRadius: borderRadius.md,
      backgroundColor: colors.surfaceMuted,
      borderWidth: 1,
      borderColor: colors.danger,
      padding: spacing.lg,
    },
    notifErrorText: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.danger },
    notifEmptyBox: {
      borderRadius: borderRadius.md,
      backgroundColor: colors.backgroundElevated,
      borderWidth: 1,
      borderColor: colors.hairline,
      padding: spacing.lg,
    },
    notifEmptyText: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.muted },
    notifSwitchRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.md },
    notifSlotDivider: { height: 1, backgroundColor: colors.hairline, marginVertical: spacing.xs },
    notifSlotHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.md },
    notifSlotTitleRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm, flex: 1 },
    notifTimeRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.md,
      marginTop: spacing.sm,
    },
    notifTimeHint: {
      flex: 1,
      flexShrink: 1,
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.muted,
    },
    notifTimeStepper: { flexDirection: "row", alignItems: "center", gap: spacing.sm, flexShrink: 0 },
    notifTimeStepBtn: {
      width: 34,
      height: 34,
      borderRadius: borderRadius.md,
      borderWidth: 1,
      borderColor: colors.hairline,
      backgroundColor: colors.backgroundElevated,
      alignItems: "center",
      justifyContent: "center",
    },
    notifTimeDisplay: {
      minWidth: 56,
      textAlign: "center",
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.body,
      color: colors.ink,
    },
    notifVersionFooter: { alignItems: "center", paddingVertical: spacing.lg },
    notifVersionText: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.muted },
    notifDiagHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: spacing.md,
    },
  });
}
