/**
 * @file Layar jadwal salat harian beserta hitung mundur salat berikutnya dan akses pengingat.
 * @layer App / Screens
 */

import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Button from "@/components/ui/Button";
import { Group, Row } from "@/components/ui/Group";
import ScreenHeader from "@/components/ui/ScreenHeader";
import Skeleton from "@/components/ui/Skeleton";
import { spacing } from "@/constants";
import { usePrayerScheduleContext } from "@/context/PrayerScheduleContext";
import { useAppStyles } from "@/styles";
import { formatCountdown } from "@/utils/dateFormat";
import { getNextPrayer } from "@/utils/prayerTime";

/** Menampilkan waktu salat harian dari konteks bersama dan memuat ulang bila diperlukan. */
export default function Salat() {
  const { schedules, locationLabel, source, loading, error, reload } = usePrayerScheduleContext();
  const { global, component } = useAppStyles();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const next = useMemo(() => getNextPrayer(schedules, now), [schedules, now]);
  const locationSuffix = source === "gps" ? "Lokasi perangkat" : "Kota bawaan";

  return (
    <SafeAreaView style={global.container} edges={["top"]}>
      <ScrollView
        contentContainerStyle={global.tabScrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          title="Salat"
          subtitle={locationLabel ? `${locationLabel} · ${locationSuffix}` : locationSuffix}
        />

        {loading ? (
          <View style={{ gap: spacing.lg }}>
            <Skeleton height={96} radius={16} />
            <Skeleton height={56} radius={16} />
            <Skeleton height={56} radius={16} />
          </View>
        ) : schedules.length === 0 ? (
          <Group>
            <Row
              title="Jadwal belum tersedia"
              subtitle={error ?? "Periksa koneksi lalu muat ulang jadwal."}
            />
          </Group>
        ) : (
          <>
            <View style={component.nextCard}>
              <Text style={component.nextLabel}>
                {next?.isTomorrow ? "Salat berikutnya besok" : "Salat berikutnya"}
              </Text>
              <Text style={component.nextValue}>
                {next?.schedule.label ?? "-"} · {next?.schedule.time ?? "--:--"}
              </Text>
              <Text style={component.nextCountdown}>
                {next ? formatCountdown(next.date.getTime() - now) : "Jadwal belum tersedia"}
              </Text>
            </View>

            <Text style={component.sectionTitle}>Waktu hari ini</Text>
            <Group>
              {schedules.map((schedule, index) => {
                const isNext = next?.schedule.name === schedule.name;
                return (
                  <Row
                    key={schedule.name}
                    title={schedule.label}
                    subtitle={isNext ? "Berikutnya" : undefined}
                    trailing={
                      <Text style={[component.time, isNext && component.timeNext]}>
                        {schedule.time}
                      </Text>
                    }
                    divider={index < schedules.length - 1}
                  />
                );
              })}
            </Group>
          </>
        )}

        <View style={component.spacer} />
        <Button label="Muat ulang jadwal" onPress={reload} variant="secondary" />
        <View style={component.spacer} />
        <Button
          label="Atur pengingat salat"
          onPress={() => router.push("/notifications")}
          variant="text"
        />
      </ScrollView>
    </SafeAreaView>
  );
}
