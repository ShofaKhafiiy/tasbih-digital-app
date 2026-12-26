/**
 * @file Layar Kompas Kiblat yang mengomposisikan hook lokasi perangkat dan kompas real-time.
 * @layer App / Screens
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { type Href, router } from "expo-router";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import LocationStatusCard from "@/components/qibla/LocationStatusCard";
import QiblaCompassDial from "@/components/qibla/QiblaCompassDial";
import { useTheme } from "@/context/ThemeContext";
import { useDeviceLocation } from "@/hooks/useDeviceLocation";
import { useQiblaCompass } from "@/hooks/useQiblaCompass";
import { useAppStyles } from "@/styles";

/**
 * Layar Kompas Kiblat untuk menampilkan arah Kiblat relatif dan status lokasi GPS perangkat.
 * Seluruh akses perangkat keras diisolasi di dalam custom hooks tanpa I/O langsung di UI.
 */
export default function QiblaScreen(): React.JSX.Element {
  const { colors } = useTheme();
  const { global, component } = useAppStyles();

  const {
    location,
    permissionStatus,
    isLoading,
    errorMessage,
    refreshLocation,
  } = useDeviceLocation();
  const qibla = useQiblaCompass(location);

  function handleBack(): void {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/(tabs)" as Href);
  }

  return (
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <ScrollView
        contentContainerStyle={global.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={component.qiblaHeader}>
          <Pressable
            onPress={handleBack}
            style={global.iconButton}
            accessibilityRole="button"
            accessibilityLabel="Kembali ke beranda"
          >
            <Ionicons name="arrow-back" size={20} color={colors.ink} />
          </Pressable>
          <View style={component.qiblaHeaderTitleWrap}>
            <Text style={component.qiblaHeaderTitle}>Arah Kiblat</Text>
            <Text style={component.qiblaHeaderSubtitle}>
              Arahkan bagian atas perangkat sejajar panah Kiblat
            </Text>
          </View>
        </View>

        <QiblaCompassDial qibla={qibla} />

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
