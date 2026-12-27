/**
 * @file Halaman tab Riwayat yang menampilkan daftar sesi tasbih selesai.
 * @layer App / Screens
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ScreenHeader from "@/components/ui/ScreenHeader";
import { Group, Row } from "@/components/ui/Group";
import { useCustomContent } from "@/context/CustomContentContext";
import { useSessions } from "@/context/SessionsContext";
import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";
import { formatSessionDate } from "@/utils/dateFormat";

/** Layar daftar riwayat sesi dzikir yang tersimpan lokal. */
export default function History() {
  const { colors } = useTheme();
  const { global, component } = useAppStyles();
  const { sessions, syncStatus } = useSessions();
  const { getById } = useCustomContent();

  const subtitleMap = {
    synced: "Tersinkron ke akun cloud Anda",
    syncing: "Menyinkronkan riwayat cloud...",
    offline: "Tersimpan lokal, menunggu koneksi",
    idle: "Sesi yang sudah selesai",
  } as const;

  return (
    <SafeAreaView style={global.container} edges={["top"]}>
      <ScrollView contentContainerStyle={global.tabScrollContent} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Riwayat" subtitle={subtitleMap[syncStatus]} />

        {sessions.length === 0 ? (
          <View style={component.historyEmptyWrap}>
            <Ionicons name="time-outline" size={32} color={colors.muted} />
            <Text style={component.historyEmpty}>Belum ada sesi. Selesaikan satu target dulu.</Text>
          </View>
        ) : (
          <Group>
            {sessions.map((session, index) => {
              const dhikr = getById(session.dhikrId);
              return (
                <Row
                  key={session.id}
                  title={dhikr.name}
                  subtitle={`${session.count}/${session.target} kali · ${formatSessionDate(session.finishedAt)}`}
                  divider={index < sessions.length - 1}
                />
              );
            })}
          </Group>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
