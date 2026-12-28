/**
 * @file Halaman tab Riwayat desain Untai dengan grafik manik 7 hari dan daftar sesi.
 * @layer App / Screens
 */

import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { T } from "@/components/untai/controls";
import { HistoryRow, HistorySummary } from "@/components/untai/sections";
import { useUntai } from "@/components/untai/theme";
import { useCustomContent } from "@/context/CustomContentContext";
import { useSessions } from "@/context/SessionsContext";
import { formatSessionDate } from "@/utils/dateFormat";

const DAY_LABELS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

/** Layar riwayat sesi dzikir dengan ringkasan mingguan berbasis manik. */
export default function History() {
  const p = useUntai();
  const { sessions, syncStatus } = useSessions();
  const { getById } = useCustomContent();

  const subtitleMap = {
    synced: "Tersinkron ke akun Anda",
    syncing: "Menyinkronkan riwayat cloud...",
    offline: "Tersimpan lokal, menunggu koneksi",
    idle: "Sesi yang sudah selesai",
  } as const;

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
    <SafeAreaView style={{ flex: 1, backgroundColor: p.bg }} edges={["top"]}>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }}>
        <View>
          <T size={34} weight="black">
            Riwayat
          </T>
          <T size={13} muted>
            {subtitleMap[syncStatus]}
          </T>
        </View>
        <HistorySummary
          count={week[6].count}
          rounds={week[6].rounds}
          week={week}
        />
        {!sessions.length && (
          <T muted>Belum ada sesi. Selesaikan satu target dulu.</T>
        )}
        <View>
          {sessions.map((s, i) => {
            const day = new Date(s.finishedAt).toDateString();
            const showHeader =
              i === 0 ||
              day !== new Date(sessions[i - 1].finishedAt).toDateString();
            return (
              <View key={s.id}>
                {showHeader && (
                  <T size={15} weight="bold" muted style={{ marginTop: 14, marginBottom: 8, marginLeft: 4 }}>
                    {day === todayStr
                      ? "Hari ini"
                      : formatSessionDate(s.finishedAt)}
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
