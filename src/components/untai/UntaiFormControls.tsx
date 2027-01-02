/**
 * @file Kontrol formulir dan tata letak desain Untai: input, sakelar, kartu, baris, dan segmen.
 * @layer Components / Untai
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { useState, type ReactNode } from "react";
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from "react-native";

import { UNTAI_FONT } from "@/constants";
import { useUntai } from "@/styles";
import { CircleButton, T } from "./UntaiControls";

/**
 * Isian formulir berlabel; `secureTextEntry` menambahkan tombol tampil atau sembunyi kata sandi.
 *
 * @param props - Properti `TextInput` standar ditambah `label` wajib.
 * @returns Elemen JSX kolom isian formulir.
 */
export function Field({ label, secureTextEntry, style, ...rest }: TextInputProps & { label: string }) {
  const p = useUntai();
  const [hidden, setHidden] = useState(true);
  return (
    <View style={styles.fieldWrap}>
      <T size={14} weight="bold">{label}</T>
      <View style={[styles.fieldBox, { borderColor: p.muted, backgroundColor: p.surface }]}>
        <TextInput
          {...rest}
          accessibilityLabel={label}
          secureTextEntry={secureTextEntry && hidden}
          placeholderTextColor={p.muted}
          style={[styles.fieldInput, { color: p.ink }, style]}
        />
        {secureTextEntry && (
          <CircleButton
            plain
            icon={hidden ? "eye-outline" : "eye-off-outline"}
            label={hidden ? "Tampilkan kata sandi" : "Sembunyikan kata sandi"}
            onPress={() => setHidden(!hidden)}
          />
        )}
      </View>
    </View>
  );
}

/**
 * Sakelar visual Untai yang terisi penuh saat aktif dan bergaris saat nonaktif.
 *
 * @param props - Status boolean aktif/nonaktif sakelar.
 * @returns Elemen JSX indikator sakelar.
 */
export function Toggle({ value }: { value: boolean }) {
  const p = useUntai();
  return (
    <View
      style={[
        styles.toggleTrack,
        {
          borderColor: value ? p.accent : p.muted,
          backgroundColor: value ? p.accent : "transparent",
          alignItems: value ? "flex-end" : "flex-start",
        },
      ]}
    >
      <View
        style={
          value
            ? [styles.toggleThumbOn, { backgroundColor: p.bg }]
            : [styles.toggleThumbOff, { backgroundColor: p.muted }]
        }
      />
    </View>
  );
}

/**
 * Kartu pengelompok baris dengan judul seksi opsional.
 *
 * @param props - Judul opsional dan elemen anak di dalam kartu.
 * @returns Elemen JSX kontainer kartu Untai.
 */
export function Card({ title, children }: { title?: string; children: ReactNode }) {
  const p = useUntai();
  return (
    <View style={styles.cardGroup}>
      {title && <T size={15} weight="bold" style={styles.cardTitle}>{title}</T>}
      <View style={[styles.cardBox, { backgroundColor: p.surface }]}>{children}</View>
    </View>
  );
}

/**
 * Baris setelan atau tautan navigasi; menampilkan sakelar bila properti `value` diberikan.
 *
 * @param props - Judul, keterangan tambahan, nilai sakelar, aksi tekan, elemen kanan, dan penanda baris pertama.
 * @returns Elemen JSX baris interaktif.
 */
export function Row({
  title, hint, value, onPress, right, first,
}: { title: string; hint?: string; value?: boolean; onPress?: () => void; right?: ReactNode; first?: boolean }) {
  const p = useUntai();
  const isSwitch = value !== undefined;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={isSwitch ? "switch" : onPress ? "button" : undefined}
      accessibilityState={isSwitch ? { checked: value } : undefined}
      style={[styles.row, { borderTopWidth: first ? 0 : 1, borderTopColor: p.line }]}
    >
      <View style={styles.flex}>
        <T weight="bold">{title}</T>
        {hint && <T size={13} muted>{hint}</T>}
      </View>
      {right ?? (isSwitch ? <Toggle value={value} /> : onPress && <Ionicons name="chevron-forward" size={20} color={p.ink} />)}
    </Pressable>
  );
}

/**
 * Pemilih opsi bersegmen bergaya pil yang mendukung nilai string generik.
 *
 * @param props - Daftar opsi, nilai terpilih saat ini, dan callback perubahan.
 * @returns Elemen JSX kontrol segmen.
 */
export function Segmented<V extends string>({
  options, value, onChange,
}: { options: readonly { value: V; label: string }[]; value: V; onChange: (v: V) => void }) {
  const p = useUntai();
  return (
    <View style={[styles.segmentedTrack, { backgroundColor: p.surface }]}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            style={[styles.segmentedItem, { backgroundColor: active ? p.accent : "transparent" }]}
          >
            <T size={13} weight="semi" color={active ? p.onAccent : p.ink}>{o.label}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  fieldWrap: { gap: 6 },
  fieldBox: {
    flexDirection: "row", alignItems: "center", minHeight: 52,
    borderRadius: 18, borderWidth: 1.2, paddingLeft: 16, paddingRight: 4,
  },
  fieldInput: { flex: 1, fontFamily: UNTAI_FONT.regular, fontSize: 16 },
  toggleTrack: { width: 52, height: 32, borderRadius: 16, padding: 4, borderWidth: 2, justifyContent: "center" },
  toggleThumbOn: { width: 24, height: 24, borderRadius: 12, marginRight: -2 },
  toggleThumbOff: { width: 18, height: 18, borderRadius: 12 },
  cardGroup: { gap: 8 },
  cardTitle: { paddingHorizontal: 4 },
  cardBox: { borderRadius: 24, paddingHorizontal: 16 },
  row: { minHeight: 60, paddingVertical: 10, flexDirection: "row", alignItems: "center", gap: 12 },
  segmentedTrack: { flexDirection: "row", borderRadius: 999, padding: 4 },
  segmentedItem: { flexGrow: 1, minHeight: 40, paddingHorizontal: 12, borderRadius: 999, alignItems: "center", justifyContent: "center" },
});
