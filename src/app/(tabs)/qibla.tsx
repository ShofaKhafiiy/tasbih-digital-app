/**
 * @file Layar Kompas Kiblat desain Untai (nuansa malam Isya) dengan sensor dan penanganan izin GPS.
 * @layer App / Screens
 */

import { type Href, router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button, Header, T } from "@/components/untai/UntaiControls";
import { CalibrationTip, QiblaDial } from "@/components/untai/UntaiPrayerQibla";
import { UNTAI_PALETTES } from "@/constants";
import { UntaiTheme } from "@/context/UntaiThemeContext";
import { useDeviceLocation } from "@/hooks/useDeviceLocation";
import { useQiblaCompass } from "@/hooks/useQiblaCompass";

/**
 * Layar arah kiblat dengan tema Isya kontras tinggi dan feedback izin lokasi GPS.
 *
 * @returns Elemen JSX layar Kompas Kiblat.
 */
export default function QiblaScreen() {
  const [focused, setFocused] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );

  const {
    location,
    permissionStatus,
    isLoading,
    errorMessage,
    refreshLocation,
  } = useDeviceLocation(focused);
  const qibla = useQiblaCompass(location, focused);

  function handleBack(): void {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/(tabs)/salat" as Href);
  }

  const needsPermission = permissionStatus === "denied" || errorMessage !== null;

  return (
    <UntaiTheme period="isya">
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <Header title="Arah kiblat" onBack={handleBack} />

          {needsPermission && (
            <View style={styles.statusCard}>
              <T size={14} weight="bold">Izin lokasi diperlukan</T>
              <T size={13} muted>
                {errorMessage ?? "Aktifkan izin lokasi untuk menghitung arah Ka'bah secara akurat dari posisi Anda."}
              </T>
              <Button
                variant="outline"
                icon="location-outline"
                label="Izinkan lokasi"
                loading={isLoading}
                onPress={() => void refreshLocation()}
              />
            </View>
          )}

          {qibla.headingDeg != null && qibla.qiblaBearingDeg != null ? (
            <QiblaDial
              heading={qibla.headingDeg}
              bearing={qibla.qiblaBearingDeg}
              aligned={qibla.isAligned}
            />
          ) : (
            <T style={styles.statusText}>
              {isLoading && location === null
                ? "Mengambil lokasi GPS..."
                : (qibla.errorMessage ?? "Membaca kompas...")}
            </T>
          )}
          <CalibrationTip />
        </ScrollView>
      </SafeAreaView>
    </UntaiTheme>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: UNTAI_PALETTES.isya.bg },
  scroll: { padding: 16, gap: 16 },
  statusCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: UNTAI_PALETTES.isya.line,
    backgroundColor: UNTAI_PALETTES.isya.surface,
    padding: 16,
    gap: 10,
  },
  statusText: { textAlign: "center", paddingVertical: 32 },
});
