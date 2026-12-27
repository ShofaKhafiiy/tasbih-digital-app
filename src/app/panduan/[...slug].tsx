/**
 * @file Halaman detail panduan dinamis (`/panduan/[...slug]`) untuk menampilkan isi artikel panduan.
 * @layer App / Screens
 */

import { type Href, router, useLocalSearchParams } from "expo-router";
import { ScrollView, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ScreenHeader from "@/components/ui/ScreenHeader";
import { getGuideBySlug } from "@/data/guides";
import { useAppStyles } from "@/styles";

/** Layar detail satu topik panduan berdasarkan parameter `slug`. */
export default function PanduanDetail() {
  const { slug } = useLocalSearchParams<{ slug?: string[] }>();
  const { global, component } = useAppStyles();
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
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={global.scrollContent} showsVerticalScrollIndicator={false}>
        <ScreenHeader title={guide?.title ?? "Panduan"} subtitle="Panduan penggunaan" onBack={handleBack} />
        <Text style={component.panduanBody}>{body}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
