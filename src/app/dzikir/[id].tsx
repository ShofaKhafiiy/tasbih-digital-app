/**
 * @file Halaman detail dzikir/doa dinamis (`/dzikir/[id]`) bergaya Untai dengan pratinjau cincin dan aksi mulai.
 * @layer App / Screens
 */

import { type Href, router, useLocalSearchParams } from "expo-router";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button, Card, Header, T } from "@/components/untai/UntaiControls";
import { TasbihRing } from "@/components/untai/UntaiOrnamentBeads";
import { useActiveSession } from "@/context/ActiveSessionContext";
import { useCustomContent } from "@/context/CustomContentContext";
import { UntaiTabsTheme, useUntai } from "@/context/UntaiThemeContext";

function DzikirDetailContent() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = useUntai();
  const { getById, isCustom, deleteItem } = useCustomContent();
  const { selectDhikr, count, completed, dhikr: activeDhikr } = useActiveSession();
  const dhikr = getById(id);
  const mine = isCustom(dhikr.id);

  function handleStart(): void {
    const go = () => {
      selectDhikr(dhikr.id);
      router.push({ pathname: "/counting", params: { id: dhikr.id } });
    };
    if (count > 0 && !completed && activeDhikr.id !== dhikr.id) {
      Alert.alert("Ganti dzikir?", `Hitungan ${count} akan direset.`, [
        { text: "Batal", style: "cancel" },
        { text: "Ganti", style: "destructive", onPress: go },
      ]);
      return;
    }
    go();
  }

  function handleEdit(): void {
    router.push({ pathname: "/pustaka/form" as Href, params: { id: dhikr.id } } as never);
  }

  function handleDelete(): void {
    Alert.alert("Hapus konten ini?", "Konten buatan Anda akan diarsipkan dari daftar.", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: () => {
          void deleteItem(dhikr.id).then(() => handleBack());
        },
      },
    ]);
  }

  function handleBack(): void {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/(tabs)" as Href);
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: p.bg }]} edges={["top", "bottom"]}>
      <Header title={dhikr.name} onBack={handleBack} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.ringWrap}>
          <TasbihRing size={170} lit={0} />
        </View>

        <Card>
          <View style={styles.cardBody}>
            <T size={22} weight="bold" style={styles.center}>{dhikr.name}</T>
            <T weight="arabic" size={34} allowFontScaling={false} style={styles.arabic}>
              {dhikr.arabic}
            </T>
            <T size={14} muted style={styles.center}>
              {dhikr.description} — dianjurkan {dhikr.target} kali.
            </T>
          </View>
        </Card>

        <Button icon="play" label="Mulai dzikir ini" onPress={handleStart} />
        {mine ? (
          <View style={styles.actions}>
            <View style={styles.flex}>
              <Button variant="outline" label="Ubah" onPress={handleEdit} />
            </View>
            <View style={styles.flex}>
              <Button variant="text" danger label="Hapus" onPress={handleDelete} />
            </View>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

/**
 * Layar detail informasi satu bacaan dzikir atau doa berdasarkan parameter rute `id`.
 *
 * @returns Elemen JSX layar detail dzikir terbungkus `UntaiTabsTheme`.
 */
export default function DzikirDetail() {
  return (
    <UntaiTabsTheme>
      <DzikirDetailContent />
    </UntaiTabsTheme>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 18, gap: 16, paddingBottom: 32 },
  ringWrap: { alignItems: "center", paddingTop: 4 },
  cardBody: { alignItems: "center", paddingVertical: 20, gap: 10 },
  center: { textAlign: "center" },
  arabic: { lineHeight: 68, textAlign: "center" },
  actions: { flexDirection: "row", gap: 10 },
  flex: { flex: 1 },
});
