/**
 * @file Halaman tab Pengaturan untuk mengelola akun, tema, getaran, reset otomatis, efek 3D, notifikasi, dan hapus riwayat.
 * @layer App / Screens
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { type Href, router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ScreenHeader from "@/components/ui/ScreenHeader";
import { useAuth } from "@/context/AuthContext";
import { useSessions } from "@/context/SessionsContext";
import { useSettings } from "@/context/SettingsContext";
import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";
import type { ThemeMode } from "@/types/settings";

const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: "system", label: "Sistem" },
  { value: "light", label: "Terang" },
  { value: "dark", label: "Gelap" },
];

/**
 * Layar Pengaturan preferensi aplikasi yang tersimpan otomatis ke perangkat.
 *
 * @returns Elemen JSX layar Pengaturan.
 */
export default function Settings(): React.JSX.Element {
  const { colors } = useTheme();
  const { global, component } = useAppStyles();
  const { user, signOut } = useAuth();
  const { clearSessions } = useSessions();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const {
    themeMode,
    setThemeMode,
    hapticsEnabled,
    toggleHaptics,
    autoReset,
    toggleAutoReset,
    ambient3D,
    toggleAmbient3D,
  } = useSettings();

  async function handleSignOut(): Promise<void> {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      const { error } = await signOut();
      if (error) Alert.alert("Gagal Keluar", error);
    } catch (error) {
      console.error("[Settings.handleSignOut]", error);
      Alert.alert("Gagal Keluar", "Terjadi kesalahan saat keluar dari akun.");
    } finally {
      setIsSigningOut(false);
    }
  }

  function confirmSignOut(): void {
    if (isSigningOut) return;
    Alert.alert("Keluar dari akun?", "Anda perlu masuk kembali untuk mengakses akun ini.", [
      { text: "Batal", style: "cancel" },
      { text: "Keluar", style: "destructive", onPress: () => void handleSignOut() },
    ]);
  }

  function confirmClear(): void {
    Alert.alert("Hapus semua riwayat?", "Seluruh sesi yang tersimpan akan dihapus permanen.", [
      { text: "Batal", style: "cancel" },
      { text: "Hapus", style: "destructive", onPress: clearSessions },
    ]);
  }

  const getSwitchColors = (value: boolean) => ({
    trackColor: { false: colors.borderStrong, true: colors.primary },
    thumbColor: value ? colors.onPrimary : colors.surface,
    ios_backgroundColor: colors.borderStrong,
  });

  return (
    <SafeAreaView style={global.container} edges={["top"]}>
      <ScrollView contentContainerStyle={global.tabScrollContent} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Setelan" subtitle="Sesuaikan pengalaman Anda" />

        <Text style={global.sectionEyebrow}>Akun</Text>
        <View style={component.settingRow}>
          <View style={component.settingInfo}>
            <Text style={component.settingLabel}>
              {user?.metadata.displayName || user?.email?.split("@")[0] || "Pengguna Tamu"}
            </Text>
            <Text style={component.settingHint}>{user?.email ?? "Belum masuk ke akun Supabase"}</Text>
          </View>
        </View>
        {user ? (
          <Pressable
            onPress={confirmSignOut}
            disabled={isSigningOut}
            style={[component.dangerButton, isSigningOut && { opacity: 0.6 }]}
            accessibilityRole="button"
          >
            {isSigningOut ? (
              <ActivityIndicator color={colors.danger} />
            ) : (
              <Text style={component.dangerText}>Keluar (Sign Out)</Text>
            )}
          </Pressable>
        ) : null}

        <Text style={[global.sectionEyebrow, { marginTop: 24 }]}>Tampilan</Text>
        <View style={[component.settingRow, { flexDirection: "column", alignItems: "stretch" }]}>
          <View style={component.settingInfo}>
            <Text style={component.settingLabel}>Tema</Text>
            <Text style={component.settingHint}>Ikuti sistem atau pilih tampilan sendiri.</Text>
          </View>
          <View style={component.segmented}>
            {THEME_OPTIONS.map((option) => {
              const active = themeMode === option.value;
              return (
                <Pressable
                  key={option.value}
                  onPress={() => setThemeMode(option.value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={[component.segment, active && component.segmentActive]}
                >
                  <Text style={[component.segmentText, active && component.segmentTextActive]}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Text style={[global.sectionEyebrow, { marginTop: 24 }]}>Getaran</Text>
        <View style={component.settingRow}>
          <View style={component.settingInfo}>
            <Text style={component.settingLabel}>Getaran</Text>
            <Text style={component.settingHint}>Umpan balik halus setiap kali menghitung.</Text>
          </View>
          <Switch value={hapticsEnabled} onValueChange={toggleHaptics} {...getSwitchColors(hapticsEnabled)} />
        </View>

        <Text style={[global.sectionEyebrow, { marginTop: 24 }]}>Hitungan</Text>
        <View style={component.settingRow}>
          <View style={component.settingInfo}>
            <Text style={component.settingLabel}>Reset otomatis</Text>
            <Text style={component.settingHint}>Mulai putaran baru setelah target tercapai.</Text>
          </View>
          <Switch value={autoReset} onValueChange={toggleAutoReset} {...getSwitchColors(autoReset)} />
        </View>
        <View style={component.settingRow}>
          <View style={component.settingInfo}>
            <Text style={component.settingLabel}>Ambient 3D</Text>
            <Text style={component.settingHint}>
              Efek manik 3D halus di beranda. Matikan jika perangkat terasa berat.
            </Text>
          </View>
          <Switch value={ambient3D} onValueChange={toggleAmbient3D} {...getSwitchColors(ambient3D)} />
        </View>

        <Text style={[global.sectionEyebrow, { marginTop: 24 }]}>Notifikasi</Text>
        <Pressable
          onPress={() => router.push("/notifications" as Href)}
          style={component.settingRow}
          accessibilityRole="button"
          accessibilityLabel="Buka pengaturan Pengingat Ibadah"
        >
          <View style={component.settingInfo}>
            <Text style={component.settingLabel}>Pengingat Ibadah</Text>
            <Text style={component.settingHint}>
              Atur notifikasi waktu salat dan dzikir pagi/petang.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </Pressable>

        <Text style={[global.sectionEyebrow, { marginTop: 24 }]}>Bantuan</Text>
        <Pressable
          onPress={() => router.push("/panduan" as Href)}
          style={component.settingRow}
          accessibilityRole="button"
          accessibilityLabel="Buka Panduan Penggunaan"
        >
          <View style={component.settingInfo}>
            <Text style={component.settingLabel}>Panduan Penggunaan</Text>
            <Text style={component.settingHint}>
              Pelajari cara memakai tasbih, kompas kiblat, dan pengingat.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </Pressable>

        <Text style={[global.sectionEyebrow, { marginTop: 24 }]}>Data</Text>
        <Pressable onPress={confirmClear} style={component.dangerButton} accessibilityRole="button">
          <Text style={component.dangerText}>Hapus semua riwayat</Text>
        </Pressable>

        <Text style={[component.settingHint, { textAlign: "center", marginTop: 20 }]}>
          Pengaturan tersimpan otomatis di perangkat.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
