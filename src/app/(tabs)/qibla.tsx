/**
 * @file Layar Kompas Kiblat desain Untai (nuansa malam Isya) dengan sensor aktif saat fokus.
 * @layer App / Screens
 */

import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import LocationStatusCard from "@/components/qibla/LocationStatusCard";
import { Header, T } from "@/components/untai/controls";
import { CalibrationTip, QiblaDial } from "@/components/untai/sections";
import { palettes, UntaiTheme } from "@/components/untai/theme";
import { useDeviceLocation } from "@/hooks/useDeviceLocation";
import { useQiblaCompass } from "@/hooks/useQiblaCompass";

/** Layar arah kiblat dengan tema Isya kontras tinggi sesuai desain Untai. */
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

  return (
    <UntaiTheme period="isya">
      <SafeAreaView
        style={{ flex: 1, backgroundColor: palettes.isya.bg }}
        edges={["top"]}
      >
        <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
          <Header title="Arah kiblat" onBack={() => router.back()} />
          {qibla.headingDeg != null && qibla.qiblaBearingDeg != null ? (
            <QiblaDial
              heading={qibla.headingDeg}
              bearing={qibla.qiblaBearingDeg}
              aligned={qibla.isAligned}
            />
          ) : (
            <T style={{ textAlign: "center", paddingVertical: 32 }}>
              {qibla.errorMessage ?? "Membaca kompas..."}
            </T>
          )}
          <CalibrationTip />
          <LocationStatusCard
            location={location}
            permissionStatus={permissionStatus}
            isLoading={isLoading}
            errorMessage={errorMessage}
            onRefreshLocation={refreshLocation}
          />
        </ScrollView>
      </SafeAreaView>
    </UntaiTheme>
  );
}
