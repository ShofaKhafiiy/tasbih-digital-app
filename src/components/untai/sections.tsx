/**
 * @file Elemen layar Salat, Kiblat, dan Riwayat.
 * @layer Components / Untai
 */
import Ionicons from "@expo/vector-icons/Ionicons";
import { View } from "react-native";
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from "react-native-svg";
import type { PrayerSchedule } from "@/types/prayer";
import { parsePrayerTimeForDate } from "@/utils/dateFormat";
import { T } from "./controls";
import { beadColors, font, palettes, periodOfPrayer, useUntai } from "./theme";

const until = (ms: number) => {
  const min = Math.ceil(ms / 60000);
  return `${min >= 60 ? `${Math.floor(min / 60)} jam ` : ""}${min % 60} mnt lagi`;
};

/** Lima baris jadwal berwarna; waktu berikutnya dibesarkan. */
export function PrayerRows({ schedules, now = new Date() }: { schedules: PrayerSchedule[]; now?: Date }) {
  const rows = schedules.map((s) => ({ ...s, ms: parsePrayerTimeForDate(s.time, now).getTime() - now.getTime() }));
  const next = rows.find((r) => r.ms > 0);
  const current = rows.filter((r) => r.ms <= 0).pop();
  return (
    <View>
      {rows.map((r) => {
        const p = palettes[periodOfPrayer[r.name]];
        const big = r.name === next?.name;
        const status = r.ms > 0 ? until(r.ms) : r.name === current?.name ? "Sedang berlangsung" : "Sudah lewat";
        return (
          <View key={r.name} accessible style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 24, paddingVertical: big ? 52 : 16, backgroundColor: p.bg }}>
            <View>
              <T size={big ? 28 : 20} weight="bold" color={p.ink}>{r.label}</T>
              <T size={big ? 16 : 13} color={p.muted}>{status}</T>
            </View>
            <T size={big ? 56 : 26} weight={big ? "black" : "bold"} color={p.ink} maxFontSizeMultiplier={1.2}>{r.time}</T>
          </View>
        );
      })}
    </View>
  );
}

/** Dial kompas berputar, penanda Ka'bah, sudut, dan arahan. */
export function QiblaDial({ heading, bearing, aligned, size = 314 }: { heading: number; bearing: number; aligned: boolean; size?: number }) {
  const p = useUntai();
  const rel = Math.round((bearing - heading + 360) % 360) % 360;
  const turn = aligned ? "Sudah menghadap kiblat" : rel <= 180 ? "Putar badan ke kanan" : "Putar badan ke kiri";
  const polar = (deg: number, r: number) => [160 + r * Math.sin((deg * Math.PI) / 180), 176 - r * Math.cos((deg * Math.PI) / 180)];
  const [kx, ky] = polar(rel, 108);
  return (
    <View style={{ alignItems: "center", gap: 4 }}>
      <Svg width={size} height={(size * 336) / 320} viewBox="0 0 320 336">
        <Path d="M147 0H173L160 20Z" fill={aligned ? "#F5B35A" : p.ink} />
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
          return <SvgText key={label} x={x} y={y + 6} fill={p.ink} fontSize={18} fontFamily={font.bold} textAnchor="middle">{label}</SvgText>;
        })}
        <Line x1={160} y1={176} x2={kx} y2={ky} stroke="#F5B35A" strokeWidth={3.5} strokeDasharray="0.1 10" strokeLinecap="round" />
        <Circle cx={160} cy={176} r={8} fill={p.ink} />
        <G x={kx - 19} y={ky - 19}>
          <Rect width={38} height={38} rx={4} fill="#07070F" stroke="#F5B35A" strokeWidth={1.5} />
          <Rect y={9} width={38} height={5} fill="#F5B35A" />
        </G>
      </Svg>
      <T size={64} weight="black">{rel}°</T>
      <T size={21} weight="bold" accessibilityLiveRegion="polite">{turn}</T>
      <T size={13} muted>Kiblat {Math.round(bearing)}° dari utara, ponsel menghadap {Math.round(heading)}°</T>
    </View>
  );
}

/** Petunjuk kalibrasi kompas. */
export function CalibrationTip() {
  const p = useUntai();
  return (
    <View style={{ flexDirection: "row", gap: 16, alignItems: "center", borderWidth: 1, borderColor: p.line, borderRadius: 20, padding: 16 }}>
      <Ionicons name="infinite" size={24} color="#F5B35A" />
      <T size={13} muted style={{ flex: 1 }}>Kompas meleset? Gerakkan ponsel membentuk angka 8, jauh dari benda logam.</T>
    </View>
  );
}

function Dot({ filled, size }: { filled: boolean; size: number }) {
  const p = useUntai();
  const wood = beadColors[p.night ? "amber" : "wood"];
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: filled ? wood[1] : "transparent", borderWidth: filled ? 0 : 1.2, borderColor: p.muted }} />;
}

/** Total hari ini dan grafik manik 7 hari (1 manik = 33 hitungan). */
export function HistorySummary({ count, rounds, week }: { count: number; rounds: number; week: { label: string; count: number; today?: boolean }[] }) {
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <T size={76} weight="black" maxFontSizeMultiplier={1}>{count}</T>
        <View>
          <T weight="bold">hitungan hari ini</T>
          <T size={15}>dalam {rounds} putaran</T>
        </View>
      </View>
      <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
        {week.map((d) => (
          <View key={d.label} accessible accessibilityLabel={`${d.label}, ${d.count} hitungan`} style={{ flex: 1, alignItems: "center", gap: 2 }}>
            {Array.from({ length: Math.min(8, Math.ceil(d.count / 33)) }, (_, i) => <Dot key={i} filled size={12} />)}
            <T size={12} weight={d.today ? "bold" : "regular"}>{d.label}</T>
          </View>
        ))}
      </View>
      <T size={12} muted>Satu manik di grafik sama dengan 33 hitungan</T>
    </View>
  );
}

/** Baris riwayat dengan 11 manik progres. */
export function HistoryRow({ name, meta, count, target }: { name: string; meta: string; count: number; target: number }) {
  const p = useUntai();
  const filled = count >= target ? 11 : Math.floor((count / target) * 11);
  return (
    <View accessible style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: p.line }}>
      <View style={{ flexShrink: 1 }}>
        <T weight="bold">{name}</T>
        <T size={13} muted>{meta}</T>
      </View>
      <View style={{ alignItems: "flex-end", gap: 4 }}>
        <View style={{ flexDirection: "row", gap: 1 }}>{Array.from({ length: 11 }, (_, i) => <Dot key={i} size={11} filled={i < filled} />)}</View>
        <T size={13} weight="semi">{count} dari {target}{count < target ? ", belum selesai" : ""}</T>
      </View>
    </View>
  );
}
