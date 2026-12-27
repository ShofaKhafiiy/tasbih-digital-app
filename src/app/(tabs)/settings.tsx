/**
 * @file Layar tab Setelan untuk akun, tampilan, getaran, hitungan, notifikasi, panduan, dan data.
 * @layer App / Screens
 */

import { type Href, router } from "expo-router";
import React, { useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Button from "@/components/ui/Button";
import { Group, Row } from "@/components/ui/Group";
import ScreenHeader from "@/components/ui/ScreenHeader";
import SwitchRow from "@/components/ui/SwitchRow";
import { useAuth } from "@/context/AuthContext";
import { useSessions } from "@/context/SessionsContext";
import { useSettings } from "@/context/SettingsContext";
import { useAppStyles } from "@/styles";
import type { ThemeMode } from "@/types/settings";

const THEME_LABELS: Record<ThemeMode, string> = {
  system: "Ikuti sistem",
  light: "Terang",
  dark: "Gelap",
};

const THEME_ORDER: ThemeMode[] = ["system", "light", "dark"];

/** Layar pengaturan aplikasi yang ringkas. */
export default function Settings(): React.JSX.Element {
  const { global, component } = useAppStyles();
  const { user, signOut } = useAuth();
  const { clearSessions } = useSessions();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const { themeMode, setThemeMode, hapticsEnabled, toggleHaptics, autoReset, toggleAutoReset, ambient3D, toggleAmbient3D } = useSettings();

  const accountName = user?.metadata.displayName || user?.email?.split("@")[0] || "Belum masuk";
  const accountEmail = user?.email ?? "Masuk untuk menyimpan progres";

  function cycleTheme() {
    const idx = THEME_ORDER.indexOf(themeMode);
    setThemeMode(THEME_ORDER[(idx + 1) % THEME_ORDER.length]);
  }

  async function handleSignOut(): Promise<void> {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      const { error } = await signOut();
      if (error) Alert.alert("Gagal keluar", error);
    } catch (error) {
      console.error("[Settings.handleSignOut]", error);
      Alert.alert("Gagal keluar", "Terjadi kesalahan saat keluar dari akun.");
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

  return (
    <SafeAreaView style={global.container} edges={["top"]}>
      <ScrollView contentContainerStyle={global.tabScrollContent} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Setelan" subtitle="Sesuaikan pengalaman Anda" />

        <Text style={component.sectionTitle}>Akun</Text>
        <Group>
          <Row title={accountName} subtitle={accountEmail} divider={Boolean(user)} />
          {user ? (
            <Row title="Keluar" subtitle="Keluar dari akun ini" onPress={confirmSignOut} accessibilityLabel="Keluar dari akun" />
          ) : null}
        </Group>

        <View style={component.formGap} />
        <Text style={component.sectionTitle}>Tampilan</Text>
        <Group>
          <Row title="Tema" subtitle={THEME_LABELS[themeMode]} onPress={cycleTheme} accessibilityLabel={`Tema ${THEME_LABELS[themeMode]}. Ketuk untuk ganti.`} />
        </Group>

        <View style={component.formGap} />
        <Text style={component.sectionTitle}>Hitungan</Text>
        <Group>
          <SwitchRow title="Getaran" subtitle="Umpan balik halus setiap kali menghitung." value={hapticsEnabled} onValueChange={toggleHaptics} />
          <View style={component.rowDivider} />
          <SwitchRow title="Reset otomatis" subtitle="Mulai putaran baru setelah target tercapai." value={autoReset} onValueChange={toggleAutoReset} />
          <View style={component.rowDivider} />
          <SwitchRow title="Efek 3D" subtitle="Tampilkan manik 3D. Matikan jika perangkat terasa berat." value={ambient3D} onValueChange={toggleAmbient3D} />
        </Group>

        <View style={component.formGap} />
        <Text style={component.sectionTitle}>Lainnya</Text>
        <Group>
          <Row title="Pengingat ibadah" subtitle="Waktu salat dan pengingat dzikir" onPress={() => router.push("/notifications" as Href)} divider />
          <Row title="Panduan penggunaan" subtitle="Cara memakai fitur utama" onPress={() => router.push("/panduan" as Href)} />
        </Group>

        <View style={component.formGapLg} />
        <Button label="Hapus semua riwayat" onPress={confirmClear} variant="danger" />
        <Text style={component.settingHintCenter}>Pengaturan tersimpan otomatis di perangkat ini.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
