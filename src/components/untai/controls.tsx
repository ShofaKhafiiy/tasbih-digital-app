/**
 * @file Tombol, isian, sakelar, segmen, kartu, baris setelan, header, dan tab bar.
 * @layer Components / Untai
 */
import Ionicons from "@expo/vector-icons/Ionicons";
import { useState, type ReactNode } from "react";
import { ActivityIndicator, Pressable, Text, TextInput, View, type TextInputProps, type TextProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TasbihIcon } from "./beads";
import { font, useUntai } from "./theme";

export type IconName = keyof typeof Ionicons.glyphMap;

/** Teks bertema. */
export function T({ size = 16, weight = "regular", muted, color, style, ...rest }: TextProps & { size?: number; weight?: keyof typeof font; muted?: boolean; color?: string }) {
  const p = useUntai();
  return <Text {...rest} style={[{ fontFamily: font[weight], fontSize: size, color: color ?? (muted ? p.muted : p.ink) }, style]} />;
}

/** Tombol pil: solid, garis, atau teks. */
export function Button({ label, onPress, variant = "solid", icon, loading, disabled, danger }: { label: string; onPress: () => void; variant?: "solid" | "outline" | "text"; icon?: IconName; loading?: boolean; disabled?: boolean; danger?: boolean }) {
  const p = useUntai();
  const solid = variant === "solid";
  const color = danger ? p.danger : solid ? p.onAccent : p.ink;
  return (
    <Pressable onPress={onPress} disabled={disabled || loading} accessibilityRole="button" accessibilityState={{ disabled, busy: loading }}
      style={({ pressed }) => ({ minHeight: 52, paddingHorizontal: 24, borderRadius: 999, flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center", backgroundColor: solid ? p.accent : "transparent", borderWidth: variant === "outline" ? 1.5 : 0, borderColor: p.ink, opacity: disabled ? 0.45 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
      {loading ? <ActivityIndicator color={color} /> : (<>{icon && <Ionicons name={icon} size={18} color={color} />}<T weight="bold" color={color}>{label}</T></>)}
    </Pressable>
  );
}

/** Tombol ikon bulat bergaris. */
export function CircleButton({ icon, label, onPress, disabled, plain }: { icon: IconName; label: string; onPress: () => void; disabled?: boolean; plain?: boolean }) {
  const p = useUntai();
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label}
      style={({ pressed }) => ({ width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", borderWidth: plain ? 0 : 1.2, borderColor: p.ink, opacity: disabled ? 0.35 : pressed ? 0.6 : 1 })}>
      <Ionicons name={icon} size={plain ? 26 : 22} color={p.ink} />
    </Pressable>
  );
}

/** Avatar inisial untuk membuka Setelan. */
export function Avatar({ name, onPress }: { name: string; onPress: () => void }) {
  const p = useUntai();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Buka setelan" style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: p.accent, alignItems: "center", justifyContent: "center" }}>
      <T weight="bold" color={p.onAccent}>{name.charAt(0).toUpperCase() || "A"}</T>
    </Pressable>
  );
}

/** Isian berlabel; `secureTextEntry` memunculkan tombol tampilkan sandi. */
export function Field({ label, secureTextEntry, ...rest }: TextInputProps & { label: string }) {
  const p = useUntai();
  const [hidden, setHidden] = useState(true);
  return (
    <View style={{ gap: 6 }}>
      <T size={14} weight="bold">{label}</T>
      <View style={{ flexDirection: "row", alignItems: "center", minHeight: 52, borderRadius: 18, borderWidth: 1.2, borderColor: p.muted, backgroundColor: p.surface, paddingLeft: 16, paddingRight: 4 }}>
        <TextInput {...rest} accessibilityLabel={label} secureTextEntry={secureTextEntry && hidden} placeholderTextColor={p.muted} style={{ flex: 1, fontFamily: font.regular, fontSize: 16, color: p.ink }} />
        {secureTextEntry && <CircleButton plain icon={hidden ? "eye-outline" : "eye-off-outline"} label={hidden ? "Tampilkan kata sandi" : "Sembunyikan kata sandi"} onPress={() => setHidden(!hidden)} />}
      </View>
    </View>
  );
}

/** Sakelar sesuai desain (terisi saat aktif, bergaris saat mati). */
export function Toggle({ value }: { value: boolean }) {
  const p = useUntai();
  return (
    <View style={{ width: 52, height: 32, borderRadius: 16, padding: 4, borderWidth: 2, borderColor: value ? p.accent : p.muted, backgroundColor: value ? p.accent : "transparent", justifyContent: "center", alignItems: value ? "flex-end" : "flex-start" }}>
      <View style={{ width: value ? 24 : 18, height: value ? 24 : 18, borderRadius: 12, backgroundColor: value ? p.bg : p.muted, marginRight: value ? -2 : 0 }} />
    </View>
  );
}

/** Kartu pengelompok baris, dengan judul opsional. */
export function Card({ title, children }: { title?: string; children: ReactNode }) {
  const p = useUntai();
  return (
    <View style={{ gap: 8 }}>
      {title && <T size={15} weight="bold" style={{ paddingHorizontal: 4 }}>{title}</T>}
      <View style={{ backgroundColor: p.surface, borderRadius: 24, paddingHorizontal: 16 }}>{children}</View>
    </View>
  );
}

/** Baris setelan: sakelar bila `value` diisi, tautan bila tidak. */
export function Row({ title, hint, value, onPress, right, first }: { title: string; hint?: string; value?: boolean; onPress?: () => void; right?: ReactNode; first?: boolean }) {
  const p = useUntai();
  const isSwitch = value !== undefined;
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole={isSwitch ? "switch" : onPress ? "button" : undefined} accessibilityState={isSwitch ? { checked: value } : undefined}
      style={{ minHeight: 60, paddingVertical: 10, flexDirection: "row", alignItems: "center", gap: 12, borderTopWidth: first ? 0 : 1, borderTopColor: p.line }}>
      <View style={{ flex: 1 }}>
        <T weight="bold">{title}</T>
        {hint && <T size={13} muted>{hint}</T>}
      </View>
      {right ?? (isSwitch ? <Toggle value={value} /> : onPress && <Ionicons name="chevron-forward" size={20} color={p.ink} />)}
    </Pressable>
  );
}

/** Pilihan bersegmen, mis. Ikut waktu salat / Terang / Gelap. */
export function Segmented<V extends string>({ options, value, onChange }: { options: { value: V; label: string }[]; value: V; onChange: (v: V) => void }) {
  const p = useUntai();
  return (
    <View style={{ flexDirection: "row", backgroundColor: p.surface, borderRadius: 999, padding: 4 }}>
      {options.map((o) => (
        <Pressable key={o.value} onPress={() => onChange(o.value)} accessibilityRole="radio" accessibilityState={{ checked: o.value === value }}
          style={{ flexGrow: 1, minHeight: 40, paddingHorizontal: 12, borderRadius: 999, alignItems: "center", justifyContent: "center", backgroundColor: o.value === value ? p.accent : "transparent" }}>
          <T size={13} weight="semi" color={o.value === value ? p.onAccent : p.ink}>{o.label}</T>
        </Pressable>
      ))}
    </View>
  );
}

/** Header dengan tombol kembali. */
export function Header({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12, minHeight: 56 }}>
      <CircleButton plain icon="chevron-back" label="Kembali" onPress={onBack} />
      <T size={20} weight="bold">{title}</T>
    </View>
  );
}

const TABS = [
  { key: "tasbih", label: "Tasbih" },
  { key: "salat", label: "Salat", icon: "sunny-outline" },
  { key: "riwayat", label: "Riwayat", icon: "time-outline" },
] as const;
export type TabKey = (typeof TABS)[number]["key"];

/** Tab bar tiga tujuan. */
export function TabBar({ active, onPress }: { active: TabKey; onPress: (key: TabKey) => void }) {
  const p = useUntai();
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={{ flexDirection: "row", paddingTop: 8, paddingBottom: Math.max(bottom, 8), backgroundColor: p.bg, borderTopWidth: 1, borderTopColor: p.line }}>
      {TABS.map((tab) => {
        const on = tab.key === active;
        const color = on ? p.onAccent : p.muted;
        return (
          <Pressable key={tab.key} onPress={() => onPress(tab.key)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={{ flex: 1, alignItems: "center", gap: 4, minHeight: 56 }}>
            <View style={{ width: 64, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", backgroundColor: on ? p.accent : "transparent" }}>
              {"icon" in tab ? <Ionicons name={tab.icon} size={22} color={color} /> : <TasbihIcon color={color} />}
            </View>
            <T size={12} weight={on ? "bold" : "regular"} muted={!on}>{tab.label}</T>
          </Pressable>
        );
      })}
    </View>
  );
}
