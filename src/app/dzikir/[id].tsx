/**
 * @file Halaman detail dzikir dinamis (`/dzikir/[id]`) dengan pratinjau cincin dan tombol mulai fokus.
 * @layer App / Screens
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { type Href, router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BeadRing from "@/components/tasbih/BeadRing";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";
import { getDhikrById } from "@/utils/dhikr";

const RING_SIZE = 232;

/** Layar detail informasi satu bacaan dzikir berdasarkan parameter rute `id`. */
export default function DzikirDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { global, component } = useAppStyles();
  const dhikr = getDhikrById(id);

  function handleStart() {
    router.push({ pathname: "/counting", params: { id: dhikr.id } });
  }

  function handleBack(): void {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/(tabs)" as Href);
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
          accessibilityLabel="Kembali ke beranda"
        >
          <Ionicons name="arrow-back" size={20} color={colors.ink} />
        </Pressable>
        <ScreenHeader title={dhikr.name} subtitle={dhikr.description} />

        <View style={{ alignItems: "center", paddingVertical: 12 }}>
          <BeadRing
            size={RING_SIZE}
            count={0}
            target={dhikr.target}
            onTap={() => undefined}
            disabled
          />
        </View>

        <Text style={component.detailName}>{dhikr.name}</Text>
        <Text style={component.detailArabic} allowFontScaling={false}>
          {dhikr.arabic}
        </Text>
        <Text style={component.detailDesc}>
          {dhikr.description} — dianjurkan {dhikr.target} kali.
        </Text>

        <Pressable
          onPress={handleStart}
          style={({ pressed }) => [
            global.primaryButton,
            pressed && global.primaryButtonPressed,
          ]}
          accessibilityRole="button"
        >
          <Ionicons name="play" size={18} color={colors.onPrimary} />
          <Text style={global.primaryButtonText}>Mulai Dzikir Ini</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
