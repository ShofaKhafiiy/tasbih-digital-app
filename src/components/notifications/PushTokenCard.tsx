/**
 * @file Kartu registrasi ExponentPushToken, status perangkat fisik/izin, dan salin token.
 * @layer Components
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";
import type { NotificationPermissionState } from "@/types";

/** Properti komponen kartu registrasi token push. */
export interface PushTokenCardProps {
  expoPushToken: string | null;
  permissionStatus: NotificationPermissionState;
  isPhysicalDevice: boolean;
  isLoading: boolean;
  isCopied: boolean;
  errorMessage: string | null;
  onRegisterToken: () => Promise<void>;
  onCopyToken: () => Promise<void>;
}

function formatPermissionLabel(status: NotificationPermissionState): string {
  if (status === "granted") return "Izin: Diizinkan";
  if (status === "denied") return "Izin: Ditolak";
  return "Izin: Belum Diminta";
}

/**
 * Menampilkan status perangkat fisik, izin notifikasi, nilai `ExponentPushToken` secara null-safe,
 * serta tombol pendaftaran dan penyalinan token.
 *
 * @param props - State registrasi push token dan handler aksi dari `useNotificationCenter`.
 * @returns Elemen JSX kartu registrasi token push.
 */
export default function PushTokenCard({
  expoPushToken,
  permissionStatus,
  isPhysicalDevice,
  isLoading,
  isCopied,
  errorMessage,
  onRegisterToken,
  onCopyToken,
}: PushTokenCardProps): React.JSX.Element {
  const { colors } = useTheme();
  const { component } = useAppStyles();

  const canCopy = expoPushToken !== null && !isLoading;

  return (
    <View style={component.notifCard}>
      <View style={component.notifCardHeader}>
        <Text style={component.notifCardTitle}>Pendaftaran ExponentPushToken</Text>
        <Text style={component.notifCardSubtitle}>
          Memvalidasi perangkat fisik, channel Android, izin sistem, dan EAS projectId.
        </Text>
      </View>

      <View style={component.notifBadgeRow}>
        <View
          style={[
            component.notifBadge,
            isPhysicalDevice ? component.notifBadgeSuccess : component.notifBadgeWarning,
          ]}
        >
          <Text
            style={[
              component.notifBadgeText,
              isPhysicalDevice && component.notifBadgeTextLight,
            ]}
          >
            {isPhysicalDevice ? "Perangkat Fisik" : "Emulator / Belum Dicek"}
          </Text>
        </View>
        <View
          style={[
            component.notifBadge,
            permissionStatus === "granted" && component.notifBadgeSuccess,
          ]}
        >
          <Text
            style={[
              component.notifBadgeText,
              permissionStatus === "granted" && component.notifBadgeTextLight,
            ]}
          >
            {formatPermissionLabel(permissionStatus)}
          </Text>
        </View>
      </View>

      <View style={component.notifTokenBox}>
        <Text style={component.notifMetaLabel}>ExponentPushToken</Text>
        <Text style={component.notifTokenText} selectable>
          {expoPushToken ?? "Belum ada token terdaftar"}
        </Text>
      </View>

      {errorMessage !== null && (
        <View style={component.notifErrorBox} accessibilityLiveRegion="polite">
          <Text style={component.notifErrorText}>{errorMessage}</Text>
        </View>
      )}

      <View style={component.notifButtonGroup}>
        <Pressable
          onPress={() => {
            void onRegisterToken();
          }}
          disabled={isLoading}
          style={({ pressed }) => [
            component.notifPrimaryButton,
            (isLoading || pressed) && component.notifButtonDisabled,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Daftarkan Token Push"
          accessibilityState={{ disabled: isLoading, busy: isLoading }}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color={colors.onPrimary} />
          ) : (
            <Ionicons name="key-outline" size={18} color={colors.onPrimary} />
          )}
          <Text style={component.notifPrimaryButtonText}>
            {isLoading ? "Mendaftarkan Token..." : "Daftarkan Token Push"}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            void onCopyToken();
          }}
          disabled={!canCopy}
          style={({ pressed }) => [
            component.notifSecondaryButton,
            (!canCopy || pressed) && component.notifButtonDisabled,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Salin ExponentPushToken"
          accessibilityState={{ disabled: !canCopy }}
        >
          <Ionicons
            name={isCopied ? "checkmark-circle-outline" : "copy-outline"}
            size={18}
            color={colors.ink}
          />
          <Text style={component.notifSecondaryButtonText}>
            {isCopied ? "Tersalin!" : "Salin Token"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
