/**
 * @file Komponen kontrol UI dasar desain Untai (teks, tombol, avatar, dan header).
 * @layer Components / Untai
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type TextProps } from "react-native";

import { UNTAI_FONT } from "@/constants";
import { useUntai } from "@/styles";

export { Card, Field, Row, Segmented, Toggle } from "./UntaiFormControls";

/** Nama ikon Ionicons yang diizinkan pada komponen tombol Untai. */
export type IconName = keyof typeof Ionicons.glyphMap;

/**
 * Teks bertema Untai yang mengikuti keluarga font dan palet aktif.
 *
 * @param props - Properti `Text` standar ditambah `size`, `weight`, `muted`, dan `color`.
 * @returns Elemen JSX teks bertema.
 */
export function T({
  size = 16, weight = "regular", muted, color, style, ...rest
}: TextProps & { size?: number; weight?: keyof typeof UNTAI_FONT; muted?: boolean; color?: string }) {
  const p = useUntai();
  return (
    <Text
      {...rest}
      style={[{ fontFamily: UNTAI_FONT[weight], fontSize: size, color: color ?? (muted ? p.muted : p.ink) }, style]}
    />
  );
}

/**
 * Tombol pil Untai dengan varian `solid`, `outline`, atau `text`.
 *
 * @param props - Label, handler tekan, varian visual, ikon opsional, status loading/disabled, dan mode bahaya.
 * @returns Elemen JSX tombol interaktif.
 */
export function Button({
  label, onPress, variant = "solid", icon, loading, disabled, danger,
}: {
  label: string; onPress: () => void; variant?: "solid" | "outline" | "text";
  icon?: IconName; loading?: boolean; disabled?: boolean; danger?: boolean;
}) {
  const p = useUntai();
  const solid = variant === "solid";
  const color = danger ? p.danger : solid ? p.onAccent : p.ink;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityState={{ disabled, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: solid ? p.accent : "transparent",
          borderWidth: variant === "outline" ? 1.5 : 0,
          borderColor: p.ink,
          opacity: disabled ? 0.45 : 1,
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={18} color={color} />}
          <T weight="bold" color={color}>{label}</T>
        </>
      )}
    </Pressable>
  );
}

/**
 * Tombol ikon bulat bergaris atau polos.
 *
 * @param props - Nama ikon, label aksesibilitas, handler tekan, status nonaktif, dan opsi tanpa garis tepi.
 * @returns Elemen JSX tombol ikon bulat.
 */
export function CircleButton({
  icon, label, onPress, disabled, plain,
}: { icon: IconName; label: string; onPress: () => void; disabled?: boolean; plain?: boolean }) {
  const p = useUntai();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.circleBtn,
        { borderWidth: plain ? 0 : 1.2, borderColor: p.ink, opacity: disabled ? 0.35 : pressed ? 0.6 : 1 },
      ]}
    >
      <Ionicons name={icon} size={plain ? 26 : 22} color={p.ink} />
    </Pressable>
  );
}

/**
 * Avatar inisial untuk membuka layar Setelan.
 *
 * @param props - Nama pengguna sumber inisial dan handler tekan.
 * @returns Elemen JSX tombol avatar bulat.
 */
export function Avatar({ name, onPress }: { name: string; onPress: () => void }) {
  const p = useUntai();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Buka setelan"
      style={[styles.avatar, { backgroundColor: p.accent }]}
    >
      <T weight="bold" color={p.onAccent}>{name.charAt(0).toUpperCase() || "A"}</T>
    </Pressable>
  );
}

/**
 * Header layar sekunder dengan tombol kembali standar Untai.
 *
 * @param props - Judul layar dan handler tombol kembali.
 * @returns Elemen JSX baris header.
 */
export function Header({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.header}>
      <CircleButton plain icon="chevron-back" label="Kembali" onPress={onBack} />
      <T size={20} weight="bold">{title}</T>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52, paddingHorizontal: 24, borderRadius: 999,
    flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center",
  },
  circleBtn: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  header: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12, minHeight: 56 },
});
