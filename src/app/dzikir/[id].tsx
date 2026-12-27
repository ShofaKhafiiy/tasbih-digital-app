/**
 * @file Halaman detail dzikir/doa dinamis (`/dzikir/[id]`) dengan pratinjau dan aksi mulai.
 * @layer App / Screens
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { type Href, router, useLocalSearchParams } from "expo-router";
import { Alert, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BeadRing from "@/components/tasbih/BeadRing";
import Button from "@/components/ui/Button";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { useActiveSession } from "@/context/ActiveSessionContext";
import { useCustomContent } from "@/context/CustomContentContext";
import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";

const RING_SIZE = 232;

/** Layar detail informasi satu bacaan dzikir/doa berdasarkan parameter rute `id`. */
export default function DzikirDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { global, component } = useAppStyles();
  const { getById, isCustom, deleteItem } = useCustomContent();
  const { selectDhikr, count, completed, dhikr: activeDhikr } = useActiveSession();
  const dhikr = getById(id);
  const mine = isCustom(dhikr.id);

  function handleStart() {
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

  function handleEdit() {
    router.push({ pathname: "/pustaka/form" as Href, params: { id: dhikr.id } } as never);
  }

  function handleDelete() {
    Alert.alert("Hapus konten ini?", "Konten buatan Anda akan diarsipkan dari daftar.", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: () => {
          void deleteItem(dhikr.id).then(() => router.back());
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
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={global.scrollContent} showsVerticalScrollIndicator={false}>
        <ScreenHeader title={dhikr.name} subtitle={dhikr.description} onBack={handleBack} />

        <View style={component.detailPreview}>
          <BeadRing size={RING_SIZE} count={0} target={dhikr.target} />
        </View>

        <Text style={component.detailName}>{dhikr.name}</Text>
        <Text style={component.detailArabic} allowFontScaling={false}>
          {dhikr.arabic}
        </Text>
        <Text style={component.detailDesc}>
          {dhikr.description} — dianjurkan {dhikr.target} kali.
        </Text>

        <Button label="Mulai dzikir ini" onPress={handleStart} icon={<Ionicons name="play" size={18} color={colors.onPrimary} />} />
        {mine ? (
          <View style={component.detailActions}>
            <Button label="Ubah" onPress={handleEdit} variant="secondary" />
            <Button label="Hapus" onPress={handleDelete} variant="text" />
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
