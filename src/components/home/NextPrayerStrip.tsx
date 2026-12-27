/**
 * @file Strip salat berikutnya dengan hitung mundur yang mengarah ke layar jadwal Salat.
 * @layer Components / Home
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { spacing } from "@/constants";
import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";
import type { PrayerSchedule } from "@/types/prayer";
import { formatCountdown } from "@/utils/dateFormat";
import { getNextPrayer } from "@/utils/prayerTime";

interface NextPrayerStripProps {
  schedules: PrayerSchedule[];
  onPress: () => void;
}

/** Menampilkan salat berikutnya beserta sisa waktu tanpa memotong teks. */
export default function NextPrayerStrip({ schedules, onPress }: NextPrayerStripProps) {
  const { colors } = useTheme();
  const { component } = useAppStyles();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const next = useMemo(() => getNextPrayer(schedules, now), [schedules, now]);
  const countdown = next ? formatCountdown(next.date.getTime() - now) : "--:--:--";
  const label = next?.isTomorrow ? "Salat berikutnya besok" : "Salat berikutnya";
  const value = next ? `${next.schedule.label} · ${next.schedule.time}` : "Jadwal belum tersedia";

  return (
    <Pressable
      onPress={onPress}
      style={component.nextPrayerStrip}
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${value}, dalam ${countdown}. Buka jadwal salat`}
    >
      <View style={component.nextPrayerText}>
        <Text style={component.nextPrayerLabel} maxFontSizeMultiplier={1.3}>
          {label}
        </Text>
        <Text style={component.nextPrayerValue} maxFontSizeMultiplier={1.3} numberOfLines={1}>
          {value}
        </Text>
      </View>
      <Text style={component.nextPrayerValue} maxFontSizeMultiplier={1.3}>
        {countdown}
      </Text>
      <Ionicons name="chevron-forward-outline" size={spacing.xxl} color={colors.muted} />
    </Pressable>
  );
}
