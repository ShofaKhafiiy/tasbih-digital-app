/**
 * @file Style komponen PrayerTimesBar (penghitung mundur dan ticker jadwal salat).
 * @layer Styles
 */

import { StyleSheet } from "react-native";

import { borderRadius, fontFamily, fontSize, spacing } from "@/constants";
import type { AppColors } from "@/constants/colors";

/**
 * Menghasilkan kumpulan style untuk bar jadwal waktu salat di Beranda.
 *
 * @param colors - Palet warna tema aktif (terang/gelap).
 * @returns Objek StyleSheet untuk komponen bar jadwal salat.
 */
export function makePrayerStyles(colors: AppColors) {
  return StyleSheet.create({
    prayerBar: {
      borderRadius: borderRadius.lg,
      backgroundColor: colors.primary,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      marginBottom: spacing.xl,
      gap: spacing.sm,
      overflow: "hidden",
    },
    prayerCountRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
    },
    prayerCountLabel: {
      flex: 1,
      fontFamily: fontFamily.medium,
      fontSize: fontSize.micro,
      color: colors.onPrimary,
      letterSpacing: 0.8,
      textTransform: "uppercase",
    },
    prayerCountValue: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.bodySm,
      color: colors.onPrimary,
      fontVariant: ["tabular-nums"],
    },
    prayerLocationPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 3,
      maxWidth: 132,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: borderRadius.full,
      backgroundColor: "rgba(255, 255, 255, 0.14)",
    },
    prayerLocationText: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.micro,
      color: colors.onPrimary,
    },
    prayerTickerRow: {
      flexDirection: "row",
      alignItems: "center",
    },
    prayerTickerCopy: {
      paddingRight: spacing.xxl,
    },
    prayerTickerText: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.caption,
      color: colors.onPrimary,
    },
  });
}
