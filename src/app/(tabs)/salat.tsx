/**
 * @file Layar jadwal salat harian berwarna per waktu salat sesuai desain Untai.
 * @layer App / Screens
 */

import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button, CircleButton, T } from "@/components/untai/UntaiControls";
import { PrayerRows } from "@/components/untai/UntaiPrayerQibla";
import { APP_CONFIG } from "@/constants";
import { usePrayerScheduleContext } from "@/context/PrayerScheduleContext";
import { useUntai } from "@/context/UntaiThemeContext";

/**
 * Menampilkan lima pita jadwal salat harian dengan sorotan waktu berikutnya.
 *
 * @returns Elemen JSX tab Salat.
 */
export default function Salat() {
  const p = useUntai();
  const { schedules, locationLabel, source, loading, error, reload } = usePrayerScheduleContext();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), APP_CONFIG.CLOCK_TICK_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  const locationSuffix = source === "gps" ? "lokasi perangkat" : "kota bawaan";

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: p.bg }]} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.headerRow}>
          <View style={styles.flex}>
            <T size={34} weight="black">Salat</T>
            <T size={13} muted>{locationLabel} ({locationSuffix})</T>
          </View>
          <CircleButton
            icon="notifications-outline"
            label="Pengingat salat"
            onPress={() => router.push("/notifications")}
          />
          <CircleButton
            icon="refresh"
            label="Muat ulang jadwal"
            onPress={reload}
            disabled={loading}
          />
        </View>
        {schedules.length ? (
          <PrayerRows schedules={schedules} now={new Date(now)} />
        ) : (
          <T style={styles.emptyText}>
            {loading ? "Memuat jadwal..." : (error ?? "Jadwal belum tersedia. Muat ulang.")}
          </T>
        )}
        <View style={styles.qiblaWrap}>
          <Button
            icon="location-outline"
            label="Arah kiblat"
            onPress={() => router.push("/qibla")}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  scroll: { paddingVertical: 16, gap: 16 },
  headerRow: { flexDirection: "row", gap: 12, alignItems: "center", paddingHorizontal: 24 },
  emptyText: { padding: 24 },
  qiblaWrap: { paddingHorizontal: 24 },
});
