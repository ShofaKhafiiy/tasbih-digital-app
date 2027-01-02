/**
 * @file Komponen ringkasan mingguan berbasis manik dan baris kartu riwayat sesi desain Untai.
 * @layer Components / Untai
 */

import { StyleSheet, View } from "react-native";

import { UNTAI_ACCENTS, UNTAI_BEAD_COLORS } from "@/constants";
import { useUntai } from "@/styles";
import { T } from "./UntaiControls";

function Dot({ filled, size }: { filled: boolean; size: number }) {
  const p = useUntai();
  const palette = UNTAI_BEAD_COLORS[p.night ? "amber" : "wood"];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: filled ? palette[1] : "transparent",
        borderWidth: filled ? 0 : 1.2,
        borderColor: p.muted,
      }}
    />
  );
}

/**
 * Ringkasan total hitungan hari ini dan grafik manik 7 hari (1 manik = 33 hitungan).
 *
 * @param props - Total hitungan hari ini, jumlah putaran selesai, dan data 7 hari terakhir.
 * @returns Elemen JSX kartu ringkasan mingguan.
 */
export function HistorySummary({
  count,
  rounds,
  week,
}: {
  count: number;
  rounds: number;
  week: { label: string; count: number; today?: boolean }[];
}) {
  const p = useUntai();
  return (
    <View
      style={[
        styles.summaryCard,
        {
          backgroundColor: p.surface,
          borderColor: p.line,
          shadowColor: p.night ? UNTAI_ACCENTS.shadowDark : p.ink,
          shadowOpacity: p.night ? 0.28 : 0.08,
        },
      ]}
    >
      <View style={styles.summaryTop}>
        <T size={68} weight="black" maxFontSizeMultiplier={1} style={styles.bigCount}>
          {count}
        </T>
        <View style={styles.summaryMeta}>
          <T weight="bold" size={16}>hitungan hari ini</T>
          <View style={[styles.roundsBadge, { backgroundColor: p.bg, borderColor: p.line }]}>
            <T size={12} weight="semi">dalam {rounds} putaran</T>
          </View>
        </View>
      </View>

      <View style={[styles.weekRow, { borderTopColor: p.line }]}>
        {week.map((d) => {
          const dots = Math.min(8, Math.ceil(d.count / 33));
          return (
            <View
              key={d.label}
              accessible
              accessibilityLabel={`${d.label}, ${d.count} hitungan`}
              style={[
                styles.dayCol,
                {
                  backgroundColor: d.today ? p.bg : "transparent",
                  borderWidth: d.today ? 1 : 0,
                  borderColor: d.today ? p.line : "transparent",
                },
              ]}
            >
              <View style={styles.dotsStack}>
                {dots === 0 ? (
                  <View style={[styles.emptyDot, { backgroundColor: p.line }]} />
                ) : (
                  Array.from({ length: dots }, (_, i) => <Dot key={i} filled size={11} />)
                )}
              </View>
              <T size={11} weight={d.today ? "bold" : "regular"} muted={!d.today}>
                {d.label}
              </T>
            </View>
          );
        })}
      </View>
      <T size={12} muted>Satu manik di grafik sama dengan 33 hitungan</T>
    </View>
  );
}

/**
 * Baris kartu satu riwayat sesi dengan indikator 11 manik progres.
 *
 * @param props - Nama dzikir, label waktu/metadata, jumlah hitungan, dan target sesi.
 * @returns Elemen JSX kartu satu baris riwayat.
 */
export function HistoryRow({
  name, meta, count, target,
}: { name: string; meta: string; count: number; target: number }) {
  const p = useUntai();
  const done = count >= target;
  const filled = done ? 11 : Math.floor((count / target) * 11);

  return (
    <View
      accessible
      style={[
        styles.rowCard,
        {
          backgroundColor: p.surface,
          borderColor: p.line,
          shadowColor: p.night ? UNTAI_ACCENTS.shadowDark : p.ink,
          shadowOpacity: p.night ? 0.2 : 0.05,
        },
      ]}
    >
      <View style={styles.rowText}>
        <T weight="bold">{name}</T>
        <T size={12} muted>{meta}</T>
      </View>
      <View style={styles.rowRight}>
        <View style={styles.dotsRow}>
          {Array.from({ length: 11 }, (_, i) => <Dot key={i} size={10} filled={i < filled} />)}
        </View>
        <T size={12} weight="semi" muted={!done}>
          {count} dari {target}{!done ? " · belum selesai" : ""}
        </T>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  summaryCard: {
    gap: 14, padding: 18, borderRadius: 24, borderWidth: 1,
    shadowOffset: { width: 0, height: 6 }, shadowRadius: 14, elevation: 5,
  },
  summaryTop: { flexDirection: "row", alignItems: "center", gap: 14 },
  bigCount: { lineHeight: 74, letterSpacing: -2 },
  summaryMeta: { flex: 1, gap: 4 },
  roundsBadge: { alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1 },
  weekRow: { flexDirection: "row", alignItems: "flex-end", paddingTop: 6, borderTopWidth: 1 },
  dayCol: { flex: 1, alignItems: "center", gap: 3, paddingVertical: 6, borderRadius: 12 },
  dotsStack: { minHeight: 16, justifyContent: "flex-end", alignItems: "center", gap: 2 },
  emptyDot: { width: 6, height: 6, borderRadius: 3 },
  rowCard: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10,
    paddingHorizontal: 14, paddingVertical: 14, marginBottom: 8, borderRadius: 18, borderWidth: 1,
    shadowOffset: { width: 0, height: 2 }, shadowRadius: 6, elevation: 2,
  },
  rowText: { flexShrink: 1, gap: 2 },
  rowRight: { alignItems: "flex-end", gap: 5 },
  dotsRow: { flexDirection: "row", gap: 2 },
});
