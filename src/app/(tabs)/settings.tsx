/**
 * @file Layar Setelan desain Untai: akun, getaran, reset otomatis, Manik 3D, warna waktu salat, dan lainnya.
 * @layer App / Screens
 */

import { type Href, router } from "expo-router";
import React, { useState } from "react";
import { Alert, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button, Card, Header, Row, Segmented, T } from "@/components/untai/controls";
import { useUntai } from "@/components/untai/theme";
import { useAuth } from "@/context/AuthContext";
import { useSessions } from "@/context/SessionsContext";
import { useSettings } from "@/context/SettingsContext";
import type { ThemeMode } from "@/types/settings";

/** Layar pengaturan aplikasi yang ringkas sesuai desain Untai. */
export default function Settings(): React.JSX.Element {
  const p = useUntai();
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

  const accountName =
    user?.metadata.displayName || user?.email?.split("@")[0] || "Belum masuk";
  const accountEmail = user?.email ?? "Masuk untuk menyimpan progres";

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
    Alert.alert(
      "Keluar dari akun?",
      "Anda perlu masuk kembali untuk mengakses akun ini.",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Keluar",
          style: "destructive",
          onPress: () => void handleSignOut(),
        },
      ],
    );
  }

  function confirmClear(): void {
    Alert.alert(
      "Hapus semua riwayat?",
      "Seluruh sesi yang tersimpan akan dihapus permanen.",
      [
        { text: "Batal", style: "cancel" },
        { text: "Hapus", style: "destructive", onPress: clearSessions },
      ],
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: p.bg }} edges={["top"]}>
      <Header title="Setelan" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <Card>
          <Row
            first
            title={accountName}
            hint={accountEmail}
            onPress={user ? confirmSignOut : undefined}
            right={user ? <T weight="bold">Keluar</T> : undefined}
          />
        </Card>

        <Card title="Saat menghitung">
          <Row
            first
            title="Getaran"
            hint="Satu getar tiap manik"
            value={hapticsEnabled}
            onPress={toggleHaptics}
          />
          <Row
            title="Reset otomatis"
            hint="Putaran baru setelah target"
            value={autoReset}
            onPress={toggleAutoReset}
          />
          <Row
            title="Manik 3D"
            hint="Matikan jika ponsel terasa berat"
            value={ambient3D}
            onPress={toggleAmbient3D}
          />
        </Card>

        <View style={{ gap: 8 }}>
          <T size={15} weight="bold" style={{ paddingHorizontal: 4 }}>
            Warna aplikasi
          </T>
          <Segmented<ThemeMode>
            value={themeMode}
            onChange={setThemeMode}
            options={[
              { value: "system", label: "Ikut waktu salat" },
              { value: "light", label: "Terang" },
              { value: "dark", label: "Gelap" },
            ]}
          />
        </View>

        <Card title="Lainnya">
          <Row
            first
            title="Pengingat ibadah"
            onPress={() => router.push("/notifications" as Href)}
          />
          <Row
            title="Panduan penggunaan"
            onPress={() => router.push("/panduan" as Href)}
          />
        </Card>

        <Button
          variant="text"
          danger
          label="Hapus semua riwayat"
          onPress={confirmClear}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
