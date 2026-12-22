/**
 * @file Kartu informasi status izin lokasi, koordinat GPS null-safe, dan tombol pembaruan lokasi.
 * @layer Components
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";
import type { DeviceLocationData, LocationPermissionState } from "@/types";

/** Properti komponen kartu status lokasi perangkat. */
export interface LocationStatusCardProps {
  location: DeviceLocationData | null;
  permissionStatus: LocationPermissionState;
  isLoading: boolean;
  errorMessage: string | null;
  onRefreshLocation: () => Promise<void>;
}

/**
 * Memetakan status izin lokasi menjadi label ramah berbahasa Indonesia.
 *
 * @param status - Status izin foreground perangkat.
 * @returns Label status izin untuk ditampilkan di badge.
 */
function formatPermissionLabel(status: LocationPermissionState): string {
  if (status === "granted") {
    return "Diizinkan";
  }

  if (status === "denied") {
    return "Ditolak";
  }

  return "Belum Diminta";
}

/**
 * Menampilkan status izin GPS, koordinat perangkat secara null-safe,
 * pesan error bila ada, serta tombol minta/perbarui lokasi berproteksi loading.
 *
 * @param props - State lokasi perangkat dan handler pembaruan dari `useDeviceLocation`.
 * @returns Elemen JSX kartu status lokasi perangkat.
 */
export default function LocationStatusCard({
  location,
  permissionStatus,
  isLoading,
  errorMessage,
  onRefreshLocation,
}: LocationStatusCardProps): React.JSX.Element {
  const { colors } = useTheme();
  const { component } = useAppStyles();

  const latitudeText = location ? location.latitude.toFixed(6) : "-";
  const longitudeText = location ? location.longitude.toFixed(6) : "-";
  const accuracyText =
    location?.accuracy !== null && location?.accuracy !== undefined
      ? `±${Math.round(location.accuracy)} m`
      : "Tidak diketahui";

  const buttonLabel = isLoading
    ? "Memperbarui Lokasi..."
    : permissionStatus !== "granted"
      ? "Izinkan Lokasi"
      : "Perbarui Lokasi";

  return (
    <View style={component.qiblaLocationCard}>
      <View style={component.qiblaLocationHeader}>
        <Text style={component.qiblaLocationTitle}>Lokasi Perangkat</Text>
        <View style={component.qiblaPermissionBadge}>
          <Text style={component.qiblaPermissionBadgeText}>
            {formatPermissionLabel(permissionStatus)}
          </Text>
        </View>
      </View>

      <View style={component.qiblaCoordList}>
        <View style={component.qiblaCoordRow}>
          <Text style={component.qiblaCoordLabel}>Lintang (Latitude)</Text>
          <Text style={component.qiblaCoordValue}>{latitudeText}</Text>
        </View>
        <View style={component.qiblaCoordRow}>
          <Text style={component.qiblaCoordLabel}>Bujur (Longitude)</Text>
          <Text style={component.qiblaCoordValue}>{longitudeText}</Text>
        </View>
        <View style={component.qiblaCoordRow}>
          <Text style={component.qiblaCoordLabel}>Akurasi GPS</Text>
          <Text style={component.qiblaCoordValue}>{accuracyText}</Text>
        </View>
      </View>

      {errorMessage !== null && (
        <View style={component.qiblaErrorBox} accessibilityLiveRegion="polite">
          <Text style={component.qiblaErrorText}>{errorMessage}</Text>
        </View>
      )}

      <Pressable
        onPress={() => {
          void onRefreshLocation();
        }}
        disabled={isLoading}
        style={({ pressed }) => [
          component.qiblaActionButton,
          (isLoading || pressed) && component.qiblaActionButtonDisabled,
        ]}
        accessibilityRole="button"
        accessibilityLabel={buttonLabel}
        accessibilityState={{ disabled: isLoading, busy: isLoading }}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color={colors.onPrimary} />
        ) : (
          <Ionicons
            name={
              permissionStatus === "granted" ? "refresh" : "location-outline"
            }
            size={18}
            color={colors.onPrimary}
          />
        )}
        <Text style={component.qiblaActionButtonText}>{buttonLabel}</Text>
      </Pressable>
    </View>
  );
}
