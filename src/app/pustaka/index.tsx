/**
 * @file Layar Pustaka dzikir dan doa bawaan serta buatan pengguna bergaya Untai.
 * @layer App / Screens
 */

import { type Href, router } from "expo-router";
import { ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button, Card, Header, Row, T } from "@/components/untai/UntaiControls";
import { useCustomContent } from "@/context/CustomContentContext";
import { UntaiTabsTheme, useUntai } from "@/context/UntaiThemeContext";
import { DHIKR_LIST } from "@/data/dhikr";
import { DOA_LIST } from "@/data/doa";

function PustakaContent() {
  const p = useUntai();
  const { customItems } = useCustomContent();
  const mine = customItems.filter((item) => !item.archived);

  function handleBack(): void {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/(tabs)" as Href);
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: p.bg }]} edges={["top", "bottom"]}>
      <Header title="Pustaka" onBack={handleBack} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <T size={13} muted style={styles.subtitle}>
          Pilih dzikir atau doa
        </T>

        <Card title="Dzikir bawaan">
          {DHIKR_LIST.map((item, index) => (
            <Row
              key={item.id}
              title={item.name}
              hint={item.description}
              first={index === 0}
              onPress={() => router.push(`/dzikir/${item.id}` as Href)}
            />
          ))}
        </Card>

        <Card title="Doa bawaan">
          {DOA_LIST.map((item, index) => (
            <Row
              key={item.id}
              title={item.name}
              hint={item.description}
              first={index === 0}
              onPress={() => router.push(`/dzikir/${item.id}` as Href)}
            />
          ))}
        </Card>

        <Card title="Buatan saya">
          {mine.length === 0 ? (
            <Row
              first
              title="Belum ada konten"
              hint="Buat dzikir atau doa sendiri untuk perangkat ini."
            />
          ) : (
            mine.map((item, index) => (
              <Row
                key={item.id}
                title={item.name}
                hint={item.description}
                first={index === 0}
                onPress={() => router.push(`/dzikir/${item.id}` as Href)}
              />
            ))
          )}
        </Card>

        <Button
          variant="outline"
          icon="add"
          label="Buat dzikir atau doa"
          onPress={() => router.push("/pustaka/form" as Href)}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

/**
 * Menampilkan pustaka dzikir/doa bawaan dan buatan pengguna serta tombol menuju form tambah.
 *
 * @returns Elemen JSX layar Pustaka terbungkus `UntaiTabsTheme`.
 */
export default function Pustaka() {
  return (
    <UntaiTabsTheme>
      <PustakaContent />
    </UntaiTabsTheme>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 18, gap: 16, paddingBottom: 32 },
  subtitle: { paddingHorizontal: 4 },
});
