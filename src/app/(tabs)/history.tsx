/**
 * @file Halaman tab Riwayat desain Untai dengan grafik manik 7 hari dan daftar sesi.
 * @layer App / Screens
 */

import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { T } from "@/components/untai/UntaiControls";
import { HistoryRow, HistorySummary } from "@/components/untai/UntaiHistorySections";
import { useCustomContent } from "@/context/CustomContentContext";
import { useSessions } from "@/context/SessionsContext";
import { useUntai } from "@/context/UntaiThemeContext";
import { formatSessionDate } from "@/utils/dateFormat";

const DAY_LABELS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

const SYNC_SUBTITLE = {
  synced: "Tersinkron ke akun Anda",
  syncing: "Menyinkronkan riwayat cloud...",
  offline: "Tersimpan lokal, menunggu koneksi",
  idle: "Sesi yang sudah selesai",
} as const;

/**
 * Layar riwayat sesi dzikir dengan ringkasan mingguan berbasis manik.
 *
 * @returns Elemen JSX tab Riwayat.
 */
export default function History() {
  const p = useUntai();
  const { sessions, syncStatus } = useSessions();
  const { getById } = useCustomContent();

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    const list = sessions.filter(
      (s) => new Date(s.finishedAt).toDateString() === d.toDateString(),
    );
    return {
      label: DAY_LABELS[d.getDay()],
      count: list.reduce((a, s) => a + s.count, 0),
      rounds: list.length,
      today: i === 6,
    };
  });

  const todayStr = new Date().toDateString();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: p.bg }]} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View>
          <T size={34} weight="black">Riwayat</T>
          <T size={13} muted>{SYNC_SUBTITLE[syncStatus]}</T>
        </View>
        <HistorySummary count={week[6].count} rounds={week[6].rounds} week={week} />
        {!sessions.length && (
          <T muted>Belum ada sesi. Selesaikan satu target dulu.</T>
        )}
        <View>
          {sessions.map((s, i) => {
            const day = new Date(s.finishedAt).toDateString();
            const showHeader =
              i === 0 || day !== new Date(sessions[i - 1].finishedAt).toDateString();
            return (
              <View key={s.id}>
                {showHeader && (
                  <T size={15} weight="bold" muted style={styles.dayHeader}>
                    {day === todayStr ? "Hari ini" : formatSessionDate(s.finishedAt)}
                  </T>
                )}
                <HistoryRow
                  name={getById(s.dhikrId).name}
                  meta={formatSessionDate(s.finishedAt)}
                  count={s.count}
                  target={s.target}
                />
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 24, gap: 16 },
  dayHeader: { marginTop: 14, marginBottom: 8, marginLeft: 4 },
});
