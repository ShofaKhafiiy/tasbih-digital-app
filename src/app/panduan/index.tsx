/**
 * @file Halaman indeks Panduan yang menampilkan daftar topik panduan penggunaan aplikasi.
 * @layer App / Screens
 */

import { type Href, router } from "expo-router";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Group, Row } from "@/components/ui/Group";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { GUIDES } from "@/data/guides";
import { useAppStyles } from "@/styles";

/** Layar daftar tautan menuju masing-masing topik panduan. */
export default function PanduanIndex() {
  const { global } = useAppStyles();

  function handleBack(): void {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/(tabs)/settings" as Href);
  }

  return (
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={global.scrollContent} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Panduan" subtitle="Cara menggunakan aplikasi" onBack={handleBack} />
        <Group>
          {GUIDES.map((guide, index) => (
            <Row
              key={guide.slug}
              title={guide.title}
              onPress={() => router.push(`/panduan/${guide.slug}` as Href)}
              divider={index < GUIDES.length - 1}
            />
          ))}
        </Group>
      </ScrollView>
    </SafeAreaView>
  );
}
