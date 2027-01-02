/**
 * @file Halaman fallback 404 bergaya Untai saat pengguna mengakses rute yang tidak terdaftar.
 * @layer App / Screens
 */

import { type Href, router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button, T } from "@/components/untai/UntaiControls";
import { UntaiTabsTheme, useUntai } from "@/context/UntaiThemeContext";

function NotFoundContent() {
  const p = useUntai();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: p.bg }]} edges={["top", "bottom"]}>
      <View style={styles.wrap}>
        <T size={64} weight="black">404</T>
        <T size={18} weight="bold" muted>Halaman tidak ditemukan</T>
        <View style={styles.action}>
          <Button label="Kembali ke Beranda" onPress={() => router.replace("/(tabs)" as Href)} />
        </View>
      </View>
    </SafeAreaView>
  );
}

/**
 * Layar fallback 404 dengan tautan kembali ke Beranda terbungkus tema Untai.
 *
 * @returns Elemen JSX halaman tidak ditemukan.
 */
export default function NotFound() {
  return (
    <UntaiTabsTheme>
      <NotFoundContent />
    </UntaiTabsTheme>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  wrap: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 10 },
  action: { marginTop: 12 },
});
