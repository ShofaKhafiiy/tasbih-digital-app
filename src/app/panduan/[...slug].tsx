/**
 * @file Halaman detail panduan dinamis (`/panduan/[...slug]`) untuk menampilkan isi artikel panduan.
 * @layer App / Screens
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { type Href, router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ScreenHeader from "@/components/ui/ScreenHeader";
import { fontFamily, fontSize } from "@/constants";
import { useTheme } from "@/context/ThemeContext";
import { getGuideBySlug } from "@/data/guides";
import { useAppStyles } from "@/styles";

/** Layar detail satu topik panduan berdasarkan parameter `slug`. */
export default function PanduanDetail() {
  const { slug } = useLocalSearchParams<{ slug?: string[] }>();
  const { colors } = useTheme();
  const { global } = useAppStyles();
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
      <ScrollView
        contentContainerStyle={global.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          onPress={handleBack}
          style={[global.iconButton, { marginBottom: 8 }]}
          accessibilityRole="button"
          accessibilityLabel="Kembali ke daftar panduan"
        >
          <Ionicons name="arrow-back" size={20} color={colors.ink} />
        </Pressable>
        <ScreenHeader title="Panduan" subtitle={`Panduan / ${(slug ?? []).join("/")}`} />
        <Text
          style={{
            fontFamily: fontFamily.regular,
            fontSize: fontSize.body,
            lineHeight: 26,
            color: colors.ink,
          }}
        >
          {body}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
