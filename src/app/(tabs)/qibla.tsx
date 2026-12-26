/**
 * @file Layar Kompas Kiblat yang mengaktifkan sensor lokasi dan kompas hanya saat tab sedang fokus.
 * @layer App / Screens
 */

import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import LocationStatusCard from "@/components/qibla/LocationStatusCard";
import QiblaCompassDial from "@/components/qibla/QiblaCompassDial";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { useDeviceLocation } from "@/hooks/useDeviceLocation";
import { useQiblaCompass } from "@/hooks/useQiblaCompass";
import { useAppStyles } from "@/styles";

/** Layar Kiblat dengan sensor yang dihentikan saat pengguna meninggalkan tab. */
export default function QiblaScreen() {
  const { global } = useAppStyles();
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
    <SafeAreaView style={global.container} edges={["top"]}>
      <ScrollView
        contentContainerStyle={global.tabScrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          title="Kiblat"
          subtitle="Arahkan bagian atas perangkat sejajar panah Kiblat"
        />
        <QiblaCompassDial qibla={qibla} />
        <View style={{ height: 8 }} />
        <LocationStatusCard
          location={location}
          permissionStatus={permissionStatus}
          isLoading={isLoading}
          errorMessage={errorMessage}
          onRefreshLocation={refreshLocation}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
