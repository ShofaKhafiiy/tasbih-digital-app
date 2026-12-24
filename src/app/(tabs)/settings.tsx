/**
 * @file Halaman tab Pengaturan untuk mengelola akun, tema, getaran, reset otomatis, efek 3D, dan hapus riwayat.
 * @layer App / Screens
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { type Href, router } from "expo-router";
import { useState } from "react";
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

import Header from "@/components/ui/Header";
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

/** Layar Pengaturan preferensi aplikasi yang tersimpan otomatis ke perangkat. */
export default function Settings() {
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

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      const { error } = await signOut();
      if (error) {
        Alert.alert("Gagal Keluar", error);
      }
    } catch (error) {
      console.error("[Settings.handleSignOut]", error);
      Alert.alert("Gagal Keluar", "Terjadi kesalahan saat keluar dari akun.");
    } finally {
      setIsSigningOut(false);
    }
  }

  function confirmSignOut() {
    if (isSigningOut) return;
    Alert.alert(
      "Keluar dari akun?",
      "Anda perlu masuk kembali untuk mengakses akun ini.",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Keluar",
          style: "destructive",
          onPress: () => {
            void handleSignOut();
          },
        },
      ],
    );
  }

  function confirmClear() {
    Alert.alert(
      "Hapus semua riwayat?",
      "Seluruh sesi yang tersimpan akan dihapus permanen.",
      [
        { text: "Batal", style: "cancel" },
        { text: "Hapus", style: "destructive", onPress: clearSessions },
      ],
    );
  }

  const switchColors = {
    trackColor: { false: colors.hairline, true: colors.primary },
    thumbColor: colors.surface,
    ios_backgroundColor: colors.hairline,
  };

  return (
    <SafeAreaView style={global.container} edges={["top"]}>
      <ScrollView
        contentContainerStyle={global.tabScrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Header subtitle="Sesuaikan pengalaman Anda" />

        <Text style={global.sectionEyebrow}>Akun</Text>
        <View style={component.settingRow}>
          <View style={component.settingInfo}>
            <Text style={component.settingLabel}>
              {user?.metadata.displayName ||
                user?.metadata.callsign ||
                "Pengguna Tamu"}
            </Text>
            <Text style={component.settingHint}>
              {user?.email ?? "Belum masuk ke akun Supabase"}
            </Text>
          </View>
        </View>
        {user ? (
          <Pressable
            onPress={confirmSignOut}
            disabled={isSigningOut}
            style={[
              component.dangerButton,
              isSigningOut && { opacity: 0.6 },
            ]}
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
        <View
          style={[
            component.settingRow,
            { flexDirection: "column", alignItems: "stretch" },
          ]}
        >
          <View style={component.settingInfo}>
            <Text style={component.settingLabel}>Tema</Text>
            <Text style={component.settingHint}>
              Ikuti sistem atau pilih tampilan sendiri.
            </Text>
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
                  style={[
                    component.segment,
                    active && component.segmentActive,
                  ]}
                >
                  <Text
                    style={[
                      component.segmentText,
                      active && component.segmentTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Text style={[global.sectionEyebrow, { marginTop: 24 }]}>
          Getaran
        </Text>
        <View style={component.settingRow}>
          <View style={component.settingInfo}>
            <Text style={component.settingLabel}>Getaran</Text>
            <Text style={component.settingHint}>
              Umpan balik halus setiap kali menghitung.
            </Text>
          </View>
          <Switch
            value={hapticsEnabled}
            onValueChange={toggleHaptics}
            {...switchColors}
          />
        </View>

        <Text style={[global.sectionEyebrow, { marginTop: 24 }]}>
          Hitungan
        </Text>
        <View style={component.settingRow}>
          <View style={component.settingInfo}>
            <Text style={component.settingLabel}>Reset otomatis</Text>
            <Text style={component.settingHint}>
              Mulai putaran baru setelah target tercapai.
            </Text>
          </View>
          <Switch
            value={autoReset}
            onValueChange={toggleAutoReset}
            {...switchColors}
          />
        </View>
        <View style={component.settingRow}>
          <View style={component.settingInfo}>
            <Text style={component.settingLabel}>Ambient 3D</Text>
            <Text style={component.settingHint}>
              Efek manik 3D halus di beranda. Matikan jika perangkat terasa
              berat.
            </Text>
          </View>
          <Switch
            value={ambient3D}
            onValueChange={toggleAmbient3D}
            {...switchColors}
          />
        </View>

        <Text style={[global.sectionEyebrow, { marginTop: 24 }]}>
          Notifikasi
        </Text>
        <Pressable
          onPress={() => router.push("/notifications" as Href)}
          style={component.settingRow}
          accessibilityRole="button"
          accessibilityLabel="Buka Pusat Notifikasi dan Push Token"
        >
          <View style={component.settingInfo}>
            <Text style={component.settingLabel}>
              Pusat Notifikasi &amp; Push Token
            </Text>
            <Text style={component.settingHint}>
              Uji pengingat lokal, daftarkan token, dan pantau deep linking.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </Pressable>

        <Text style={[global.sectionEyebrow, { marginTop: 24 }]}>Data</Text>
        <Pressable
          onPress={confirmClear}
          style={component.dangerButton}
          accessibilityRole="button"
        >
          <Text style={component.dangerText}>Hapus semua riwayat</Text>
        </Pressable>

        <Text
          style={[
            component.settingHint,
            { textAlign: "center", marginTop: 20 },
          ]}
        >
          Pengaturan tersimpan otomatis di perangkat.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
