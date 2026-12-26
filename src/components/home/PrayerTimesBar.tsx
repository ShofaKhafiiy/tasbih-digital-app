/**
 * @file Banner jadwal salat harian yang menampilkan hitung mundur salat berikutnya tanpa teks berjalan.
 * @layer Components / Home
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";
import type { PrayerLocationSource, PrayerSchedule } from "@/types/prayer";
import { formatCountdown } from "@/utils/dateFormat";
import { getNextPrayer } from "@/utils/prayerTime";

interface PrayerTimesBarProps {
  schedules: PrayerSchedule[];
  locationLabel?: string;
  source?: PrayerLocationSource;
}

/** Menampilkan countdown menuju waktu salat terdekat dan sumber lokasi jadwal. */
export default function PrayerTimesBar({
  schedules,
  locationLabel,
  source = "default-city",
}: PrayerTimesBarProps) {
  const { colors } = useTheme();
  const { component } = useAppStyles();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const next = useMemo(() => getNextPrayer(schedules, now), [schedules, now]);

  if (schedules.length === 0) return null;

  const countdownLabel = next?.isTomorrow
    ? "Menuju Subuh besok"
    : `Menuju ${next?.schedule.label ?? ""}`;
  const summary = next
    ? `${next.schedule.label} ${next.schedule.time}`
    : "Jadwal belum tersedia";

  return (
    <View
      style={component.prayerBar}
      accessibilityLabel={`${countdownLabel}, ${formatCountdown(next ? next.date.getTime() - now : 0)}`}
    >
      <View style={component.prayerCountRow}>
        <Ionicons name="time-outline" size={13} color={colors.onPrimary} />
        <Text style={component.prayerCountLabel}>{countdownLabel}</Text>
        {locationLabel ? (
          <View style={component.prayerLocationPill}>
            <Ionicons
              name={source === "gps" ? "navigate-outline" : "location-outline"}
              size={10}
              color={colors.onPrimary}
            />
            <Text style={component.prayerLocationText} numberOfLines={1}>
              {locationLabel}
            </Text>
          </View>
        ) : null}
        <Text style={component.prayerCountValue}>
          {formatCountdown(next ? next.date.getTime() - now : 0)}
        </Text>
      </View>
      <View style={styles.summaryRow}>
        <Text style={component.prayerTickerText} numberOfLines={1}>
          {summary}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  summaryRow: {
    paddingTop: 4,
  },
});
