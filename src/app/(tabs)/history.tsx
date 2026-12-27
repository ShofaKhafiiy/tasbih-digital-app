/**
 * @file Halaman tab Riwayat yang menampilkan daftar sesi tasbih selesai dan aksi hapus riwayat.
 * @layer App / Screens
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ScreenHeader from "@/components/ui/ScreenHeader";
import { useSessions } from "@/context/SessionsContext";
import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";
import { formatSessionDate } from "@/utils/dateFormat";
import { useCustomContent } from "@/context/CustomContentContext";

/** Layar daftar riwayat sesi dzikir yang tersimpan secara lokal. */
export default function History() {
  const { colors } = useTheme();
  const { global, component } = useAppStyles();
  const { sessions, syncStatus, clearSessions } = useSessions();
  const { getById } = useCustomContent();

  const subtitleMap = {
    synced: "Tersinkron ke akun cloud Anda",
    syncing: "Menyinkronkan riwayat cloud...",
    offline: "Tersimpan lokal · Menunggu koneksi",
    idle: "Sesi yang sudah selesai",
  } as const;

  function confirmClear() {
    Alert.alert(
      "Hapus semua riwayat?",
      "Seluruh sesi yang tersimpan akan dihapus permanen.",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: clearSessions,
        },
      ],
    );
  }

  return (
    <SafeAreaView style={global.container} edges={["top"]}>
      <ScrollView
        contentContainerStyle={global.tabScrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="Riwayat" subtitle={subtitleMap[syncStatus]} />

        {sessions.length === 0 ? (
          <View style={{ alignItems: "center", marginTop: 32 }}>
            <Ionicons
              name="time-outline"
              size={32}
              color={colors.muted}
              style={{ marginBottom: 12 }}
            />
            <Text style={component.historyEmpty}>
              Belum ada sesi. Selesaikan satu target dulu.
            </Text>
          </View>
        ) : (
          sessions.map((session) => {
            const dhikr = getById(session.dhikrId);

            return (
              <View key={session.id} style={component.historyRow}>
                <View
                  style={[
                    component.historyDot,
                    { backgroundColor: colors.primary },
                  ]}
                />
                <View style={{ flex: 1 }}>
                  <Text style={component.historyName}>{dhikr.name}</Text>
                  <Text style={component.historyMeta}>
                    {session.count}/{session.target} kali ·{" "}
                    {formatSessionDate(session.finishedAt)}
                  </Text>
                </View>
              </View>
            );
          })
        )}

        {sessions.length > 0 && (
          <Pressable
            onPress={confirmClear}
            style={component.dangerButton}
            accessibilityRole="button"
          >
            <Text style={component.dangerText}>Hapus semua riwayat</Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
