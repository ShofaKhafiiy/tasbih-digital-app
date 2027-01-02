/**
 * @file Komponen tampilan jadwal salat harian, dial kompas Kiblat, dan petunjuk kalibrasi desain Untai.
 * @layer Components / Untai
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from "react-native-svg";

import { UNTAI_ACCENTS, UNTAI_FONT, UNTAI_PALETTES, UNTAI_PERIOD_OF_PRAYER } from "@/constants";
import { useUntai } from "@/styles";
import type { PrayerSchedule } from "@/types";
import { parsePrayerTimeForDate } from "@/utils/dateFormat";
import { T } from "./UntaiControls";

function formatUntil(ms: number): string {
  const min = Math.ceil(ms / 60000);
  return `${min >= 60 ? `${Math.floor(min / 60)} jam ` : ""}${min % 60} mnt lagi`;
}

/**
 * Lima pita jadwal salat berwarna sesuai periode; waktu salat berikutnya diperbesar.
 *
 * @param props - Daftar jadwal salat harian dan waktu acuan saat ini.
 * @returns Elemen JSX daftar pita jadwal salat.
 */
export function PrayerRows({ schedules, now = new Date() }: { schedules: PrayerSchedule[]; now?: Date }) {
  const rows = schedules.map((s) => ({
    ...s,
    ms: parsePrayerTimeForDate(s.time, now).getTime() - now.getTime(),
  }));
  const next = rows.find((r) => r.ms > 0);
  const current = rows.filter((r) => r.ms <= 0).pop();

  return (
    <View>
      {rows.map((r) => {
        const p = UNTAI_PALETTES[UNTAI_PERIOD_OF_PRAYER[r.name]];
        const big = r.name === next?.name;
        const status = r.ms > 0 ? formatUntil(r.ms) : r.name === current?.name ? "Sedang berlangsung" : "Sudah lewat";
        return (
          <View
            key={r.name}
            accessible
            style={[styles.prayerRow, { paddingVertical: big ? 52 : 16, backgroundColor: p.bg }]}
          >
            <View>
              <T size={big ? 28 : 20} weight="bold" color={p.ink}>{r.label}</T>
              <T size={big ? 16 : 13} color={p.muted}>{status}</T>
            </View>
            <T size={big ? 56 : 26} weight={big ? "black" : "bold"} color={p.ink} maxFontSizeMultiplier={1.2}>
              {r.time}
            </T>
          </View>
        );
      })}
    </View>
  );
}

/**
 * Dial kompas berputar dengan penanda Ka'bah, derajat relatif, dan instruksi arah.
 *
 * @param props - Arah kompas perangkat, sudut kiblat, status sejajar, dan ukuran diameter dial.
 * @returns Elemen JSX dial kompas kiblat.
 */
export function QiblaDial({
  heading, bearing, aligned, size = 314,
}: { heading: number; bearing: number; aligned: boolean; size?: number }) {
  const p = useUntai();
  const rel = Math.round((bearing - heading + 360) % 360) % 360;
  const turn = aligned ? "Sudah menghadap kiblat" : rel <= 180 ? "Putar badan ke kanan" : "Putar badan ke kiri";
  const polar = (deg: number, r: number) => [
    160 + r * Math.sin((deg * Math.PI) / 180),
    176 - r * Math.cos((deg * Math.PI) / 180),
  ];
  const [kx, ky] = polar(rel, 108);

  return (
    <View style={styles.dialWrap}>
      <Svg width={size} height={(size * 336) / 320} viewBox="0 0 320 336">
        <Path d="M147 0H173L160 20Z" fill={aligned ? UNTAI_ACCENTS.qiblaGold : p.ink} />
        <Circle cx={160} cy={176} r={156} fill={p.surface} />
        {Array.from({ length: 60 }, (_, i) => {
          const a = i * 6 - heading;
          const long = i % 5 === 0;
          const [x1, y1] = polar(a, 146);
          const [x2, y2] = polar(a, long ? 130 : 138);
          return <Line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={p.muted} strokeWidth={long ? 2 : 1} />;
        })}
        {["U", "T", "S", "B"].map((label, i) => {
          const [x, y] = polar(i * 90 - heading, 108);
          return (
            <SvgText key={label} x={x} y={y + 6} fill={p.ink} fontSize={18} fontFamily={UNTAI_FONT.bold} textAnchor="middle">
              {label}
            </SvgText>
          );
        })}
        <Line x1={160} y1={176} x2={kx} y2={ky} stroke={UNTAI_ACCENTS.qiblaGold} strokeWidth={3.5} strokeDasharray="0.1 10" strokeLinecap="round" />
        <Circle cx={160} cy={176} r={8} fill={p.ink} />
        <G x={kx - 19} y={ky - 19}>
          <Rect width={38} height={38} rx={4} fill={UNTAI_ACCENTS.kaabaFill} stroke={UNTAI_ACCENTS.qiblaGold} strokeWidth={1.5} />
          <Rect y={9} width={38} height={5} fill={UNTAI_ACCENTS.qiblaGold} />
        </G>
      </Svg>
      <T size={64} weight="black">{rel}°</T>
      <T size={21} weight="bold" accessibilityLiveRegion="polite">{turn}</T>
      <T size={13} muted>Kiblat {Math.round(bearing)}° dari utara, ponsel menghadap {Math.round(heading)}°</T>
    </View>
  );
}

/**
 * Kartu petunjuk kalibrasi kompas dengan gerakan angka 8.
 *
 * @returns Elemen JSX banner instruksi kalibrasi.
 */
export function CalibrationTip() {
  const p = useUntai();
  return (
    <View style={[styles.tipBox, { borderColor: p.line }]}>
      <Ionicons name="infinite" size={24} color={UNTAI_ACCENTS.qiblaGold} />
      <T size={13} muted style={styles.tipText}>
        Kompas meleset? Gerakkan ponsel membentuk angka 8, jauh dari benda logam.
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  prayerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 24 },
  dialWrap: { alignItems: "center", gap: 4 },
  tipBox: { flexDirection: "row", gap: 16, alignItems: "center", borderWidth: 1, borderRadius: 20, padding: 16 },
  tipText: { flex: 1 },
});
