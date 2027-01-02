/**
 * @file Halaman ringkasan hasil sesi tasbih bergaya Untai setelah pengguna selesai berdzikir.
 * @layer App / Screens
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { type Href, router, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button, Card, Header, T } from "@/components/untai/UntaiControls";
import { useCustomContent } from "@/context/CustomContentContext";
import { UntaiTabsTheme, useUntai } from "@/context/UntaiThemeContext";

function RecapContent() {
  const params = useLocalSearchParams<{ id?: string; target?: string; count?: string }>();
  const p = useUntai();
  const { getById } = useCustomContent();

  const dhikr = getById(params.id);
  const target = Number(params.target) || dhikr.target;
  const count = Number(params.count) || 0;
  const done = count >= target;

  function handleBack(): void {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/(tabs)" as Href);
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: p.bg }]} edges={["top", "bottom"]}>
      <Header title="Hasil sesi" onBack={handleBack} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Card>
          <View style={styles.body}>
            <View
              style={[
                styles.iconBadge,
                { backgroundColor: done ? p.accent : p.bg, borderColor: p.line },
              ]}
            >
              <Ionicons
                name={done ? "checkmark" : "hourglass-outline"}
                size={26}
                color={done ? p.onAccent : p.ink}
              />
            </View>

            <T weight="arabic" size={34} allowFontScaling={false} style={styles.arabic}>
              {dhikr.arabic}
            </T>
            <T weight="black" size={64} style={styles.count}>
              {count}
            </T>
            <T size={14} muted>dari {target} kali</T>
            <T size={20} weight="bold" style={styles.name}>{dhikr.name}</T>
            <T size={14} weight="semi" color={done ? p.ink : p.muted}>
              {done ? "Target tercapai" : "Belum mencapai target"}
            </T>
          </View>
        </Card>

        <Button label="Kembali ke Beranda" onPress={handleBack} />
      </ScrollView>
    </SafeAreaView>
  );
}

/**
 * Layar ringkasan jumlah hitungan akhir terhadap target sesi bergaya Untai.
 *
 * @returns Elemen JSX layar ringkasan sesi terbungkus `UntaiTabsTheme`.
 */
export default function Recap() {
  return (
    <UntaiTabsTheme>
      <RecapContent />
    </UntaiTabsTheme>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 18, gap: 18, paddingBottom: 32 },
  body: { alignItems: "center", paddingVertical: 28, gap: 8 },
  iconBadge: {
    width: 56, height: 56, borderRadius: 28, borderWidth: 1,
    alignItems: "center", justifyContent: "center", marginBottom: 8,
  },
  arabic: { lineHeight: 68, textAlign: "center" },
  count: { fontVariant: ["tabular-nums"], lineHeight: 72 },
  name: { marginTop: 4 },
});
