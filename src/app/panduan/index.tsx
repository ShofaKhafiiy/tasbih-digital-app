/**
 * @file Halaman indeks Panduan bergaya Untai yang menampilkan daftar topik panduan penggunaan aplikasi.
 * @layer App / Screens
 */

import { type Href, router } from "expo-router";
import { ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Card, Header, Row, T } from "@/components/untai/UntaiControls";
import { UntaiTabsTheme, useUntai } from "@/context/UntaiThemeContext";
import { GUIDES } from "@/data/guides";

function PanduanIndexContent() {
  const p = useUntai();

  function handleBack(): void {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/(tabs)/settings" as Href);
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: p.bg }]} edges={["top", "bottom"]}>
      <Header title="Panduan" onBack={handleBack} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <T size={13} muted style={styles.subtitle}>
          Cara menggunakan aplikasi
        </T>
        <Card>
          {GUIDES.map((guide, index) => (
            <Row
              key={guide.slug}
              title={guide.title}
              first={index === 0}
              onPress={() => router.push(`/panduan/${guide.slug}` as Href)}
            />
          ))}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

/**
 * Layar daftar tautan menuju masing-masing topik panduan penggunaan aplikasi.
 *
 * @returns Elemen JSX layar indeks panduan terbungkus `UntaiTabsTheme`.
 */
export default function PanduanIndex() {
  return (
    <UntaiTabsTheme>
      <PanduanIndexContent />
    </UntaiTabsTheme>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 18, gap: 16, paddingBottom: 32 },
  subtitle: { paddingHorizontal: 4 },
});
