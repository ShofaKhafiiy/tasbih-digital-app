/**
 * @file Halaman ringkasan hasil sesi tasbih setelah pengguna selesai berdzikir.
 * @layer App / Screens
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ScreenHeader from "@/components/ui/ScreenHeader";
import { fontFamily } from "@/constants";
import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";
import { useCustomContent } from "@/context/CustomContentContext";

/** Layar ringkasan jumlah hitungan akhir terhadap target sesi. */
export default function Recap() {
  const params = useLocalSearchParams<{
    id?: string;
    target?: string;
    count?: string;
  }>();
  const { colors } = useTheme();
  const { global, component } = useAppStyles();
  const { getById } = useCustomContent();

  const dhikr = getById(params.id);
  const target = Number(params.target) || dhikr.target;
  const count = Number(params.count) || 0;
  const done = count >= target;

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/");
  }

  return (
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <ScrollView
        contentContainerStyle={global.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="Hasil sesi" subtitle="Ringkasan sesi" onBack={() => router.back()} />

        <View style={{ alignItems: "center", paddingVertical: 24 }}>
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: done ? colors.accentSoft : colors.surfaceMuted,
              marginBottom: 16,
            }}
          >
            <Ionicons
              name={done ? "checkmark" : "hourglass-outline"}
              size={26}
              color={done ? colors.accent : colors.inkSoft}
            />
          </View>

          <Text
            style={component.detailArabic}
            allowFontScaling={false}
          >
            {dhikr.arabic}
          </Text>

          <Text
            style={{
              fontFamily: fontFamily.display,
              fontSize: 64,
              color: colors.ink,
              fontVariant: ["tabular-nums"],
            }}
          >
            {count}
          </Text>
          <Text style={component.detailDesc}>dari {target} kali</Text>

          <Text
            style={[
              component.detailName,
              { fontSize: 20, marginTop: 8 },
            ]}
          >
            {dhikr.name}
          </Text>
          <Text
            style={[
              component.detailDesc,
              { color: done ? colors.success : colors.muted },
            ]}
          >
            {done ? "Target tercapai" : "Belum mencapai target"}
          </Text>
        </View>

        <Pressable
          onPress={handleBack}
          style={({ pressed }) => [
            global.primaryButton,
            pressed && global.primaryButtonPressed,
          ]}
          accessibilityRole="button"
        >
          <Text style={global.primaryButtonText}>Kembali ke Beranda</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
