/**
 * @file Layar jadwal salat harian berwarna per waktu salat sesuai desain Untai.
 * @layer App / Screens
 */

import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button, CircleButton, T } from "@/components/untai/controls";
import { PrayerRows } from "@/components/untai/sections";
import { useUntai } from "@/components/untai/theme";
import { usePrayerScheduleContext } from "@/context/PrayerScheduleContext";

/** Menampilkan lima pita jadwal salat harian dengan sorotan waktu berikutnya. */
export default function Salat() {
  const p = useUntai();
  const { schedules, locationLabel, source, loading, error, reload } =
    usePrayerScheduleContext();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const locationSuffix = source === "gps" ? "lokasi perangkat" : "kota bawaan";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: p.bg }} edges={["top"]}>
      <ScrollView contentContainerStyle={{ paddingVertical: 16, gap: 16 }}>
        <View
          style={{
            flexDirection: "row",
            gap: 12,
            alignItems: "center",
            paddingHorizontal: 24,
          }}
        >
          <View style={{ flex: 1 }}>
            <T size={34} weight="black">
              Salat
            </T>
            <T size={13} muted>
              {locationLabel} ({locationSuffix})
            </T>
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
          <T style={{ padding: 24 }}>
            {loading
              ? "Memuat jadwal..."
              : (error ?? "Jadwal belum tersedia. Muat ulang.")}
          </T>
        )}
        <View style={{ paddingHorizontal: 24 }}>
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
