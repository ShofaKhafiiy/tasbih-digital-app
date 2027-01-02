/**
 * @file Halaman detail panduan dinamis (`/panduan/[...slug]`) bergaya Untai.
 * @layer App / Screens
 */

import { type Href, router, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Card, Header, T } from "@/components/untai/UntaiControls";
import { UntaiTabsTheme, useUntai } from "@/context/UntaiThemeContext";
import { getGuideBySlug } from "@/data/guides";

function PanduanDetailContent() {
  const { slug } = useLocalSearchParams<{ slug?: string[] }>();
  const p = useUntai();
  const key = (slug ?? [])[0] ?? "";
  const guide = getGuideBySlug(key);
  const body = guide?.body ?? "Panduan belum tersedia untuk bagian ini.";

  function handleBack(): void {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/panduan" as Href);
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: p.bg }]} edges={["top", "bottom"]}>
      <Header title={guide?.title ?? "Panduan"} onBack={handleBack} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <T size={13} muted style={styles.subtitle}>
          Panduan penggunaan
        </T>
        <Card>
          <View style={styles.bodyWrap}>
            <T size={15} style={styles.body}>{body}</T>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

/**
 * Layar detail satu topik panduan berdasarkan parameter dinamis `slug`.
 *
 * @returns Elemen JSX layar detail panduan terbungkus `UntaiTabsTheme`.
 */
export default function PanduanDetail() {
  return (
    <UntaiTabsTheme>
      <PanduanDetailContent />
    </UntaiTabsTheme>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 18, gap: 16, paddingBottom: 32 },
  subtitle: { paddingHorizontal: 4 },
  bodyWrap: { paddingVertical: 18 },
  body: { lineHeight: 24 },
});
