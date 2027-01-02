/**
 * @file Form editor pengingat dzikir fleksibel (nama, jam/menit bebas, preset, hari, dan dzikir).
 * @layer Components
 */

import React from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { Button, T } from "@/components/untai/UntaiControls";
import { UNTAI_FONT } from "@/constants";
import { useUntai } from "@/styles";
import type { Dhikr, FlexibleReminderSetting } from "@/types";

const DAY_OPTIONS = [
  { value: 2, label: "Sen" }, { value: 3, label: "Sel" }, { value: 4, label: "Rab" },
  { value: 5, label: "Kam" }, { value: 6, label: "Jum" }, { value: 7, label: "Sab" }, { value: 1, label: "Min" },
] as const;

const TIME_PRESETS = [
  { label: "05:30", hour: 5, minute: 30 }, { label: "06:30", hour: 6, minute: 30 },
  { label: "16:30", hour: 16, minute: 30 }, { label: "20:00", hour: 20, minute: 0 },
] as const;

const TIME_STEPS = [
  { label: "-15m", delta: -15 }, { label: "-5m", delta: -5 }, { label: "+5m", delta: 5 }, { label: "+15m", delta: 15 },
] as const;

/** Properti komponen form editor pengingat dzikir fleksibel. */
export interface DhikrReminderEditorProps {
  draft: FlexibleReminderSetting;
  isEditing: boolean;
  hourText: string;
  minuteText: string;
  dhikrOptions: Dhikr[];
  onChangeLabel: (label: string) => void;
  onChangeHour: (raw: string) => void;
  onChangeMinute: (raw: string) => void;
  onBlurClock: () => void;
  onStepMinutes: (delta: number) => void;
  onApplyClock: (hour: number, minute: number) => void;
  onToggleDay: (day: number) => void;
  onSelectDhikr: (dhikrId: string | null) => void;
  onCancel: () => void;
  onSave: () => void;
}

/**
 * Form tambah/ubah pengingat dzikir fleksibel dengan input jam & menit bebas per menit.
 *
 * @param props - Draft pengingat, teks input jam/menit, opsi dzikir, dan handler perubahan.
 * @returns Elemen JSX formulir editor pengingat dzikir.
 */
export default function DhikrReminderEditor({
  draft,
  isEditing,
  hourText,
  minuteText,
  dhikrOptions,
  onChangeLabel,
  onChangeHour,
  onChangeMinute,
  onBlurClock,
  onStepMinutes,
  onApplyClock,
  onToggleDay,
  onSelectDhikr,
  onCancel,
  onSave,
}: DhikrReminderEditorProps): React.JSX.Element {
  const p = useUntai();

  return (
    <View style={[styles.editor, { backgroundColor: p.bg, borderColor: p.line }]}>
      <T size={16} weight="bold">{isEditing ? "Ubah pengingat" : "Pengingat baru"}</T>

      <TextInput
        value={draft.label}
        onChangeText={onChangeLabel}
        placeholder="Nama pengingat"
        placeholderTextColor={p.muted}
        style={[
          styles.nameInput,
          { fontFamily: UNTAI_FONT.regular, color: p.ink, backgroundColor: p.surface, borderColor: p.line },
        ]}
        accessibilityLabel="Nama pengingat"
      />

      <View style={styles.section}>
        <T size={13} weight="bold">Jam pengingat (ketik bebas atau atur cepat)</T>
        <View style={styles.clockRow}>
          <TextInput
            value={hourText}
            onChangeText={onChangeHour}
            onBlur={onBlurClock}
            keyboardType="number-pad"
            maxLength={2}
            selectTextOnFocus
            style={[
              styles.clockInput,
              { fontFamily: UNTAI_FONT.black, color: p.ink, backgroundColor: p.surface, borderColor: p.ink },
            ]}
            accessibilityLabel="Jam (0 sampai 23)"
          />
          <T size={28} weight="black">:</T>
          <TextInput
            value={minuteText}
            onChangeText={onChangeMinute}
            onBlur={onBlurClock}
            keyboardType="number-pad"
            maxLength={2}
            selectTextOnFocus
            style={[
              styles.clockInput,
              { fontFamily: UNTAI_FONT.black, color: p.ink, backgroundColor: p.surface, borderColor: p.ink },
            ]}
            accessibilityLabel="Menit (0 sampai 59)"
          />
        </View>

        <View style={styles.stepRow}>
          {TIME_STEPS.map((s) => (
            <Pressable
              key={s.label}
              onPress={() => onStepMinutes(s.delta)}
              accessibilityRole="button"
              accessibilityLabel={`Geser waktu ${s.label}`}
              style={[styles.miniChip, { backgroundColor: p.surface, borderColor: p.line }]}
            >
              <T size={12} weight="bold">{s.label}</T>
            </Pressable>
          ))}
        </View>

        <View style={styles.stepRow}>
          {TIME_PRESETS.map((preset) => {
            const active = draft.hour === preset.hour && draft.minute === preset.minute;
            return (
              <Pressable
                key={preset.label}
                onPress={() => onApplyClock(preset.hour, preset.minute)}
                accessibilityRole="button"
                accessibilityLabel={`Atur jam ${preset.label}`}
                style={[
                  styles.miniChip,
                  { backgroundColor: active ? p.accent : p.surface, borderColor: active ? p.accent : p.line },
                ]}
              >
                <T size={12} weight="semi" color={active ? p.onAccent : p.ink}>{preset.label}</T>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.subSection}>
        <T size={13} weight="bold">Hari aktif</T>
        <View style={styles.chipWrap}>
          {DAY_OPTIONS.map((day) => {
            const active = draft.days.includes(day.value);
            return (
              <Pressable
                key={day.value}
                onPress={() => onToggleDay(day.value)}
                accessibilityRole="button"
                accessibilityLabel={day.label}
                accessibilityState={{ selected: active }}
                style={[
                  styles.chip,
                  { backgroundColor: active ? p.accent : p.surface, borderColor: active ? p.accent : p.line },
                ]}
              >
                <T size={12} weight="bold" color={active ? p.onAccent : p.ink}>{day.label}</T>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.subSection}>
        <T size={13} weight="bold">Dzikir (opsional)</T>
        <View style={styles.chipWrap}>
          <Pressable
            onPress={() => onSelectDhikr(null)}
            accessibilityRole="button"
            accessibilityLabel="Tanpa dzikir tertentu"
            accessibilityState={{ selected: draft.dhikrId === null }}
            style={[
              styles.chip,
              {
                backgroundColor: draft.dhikrId === null ? p.accent : p.surface,
                borderColor: draft.dhikrId === null ? p.accent : p.line,
              },
            ]}
          >
            <T size={12} weight="bold" color={draft.dhikrId === null ? p.onAccent : p.ink}>Umum</T>
          </Pressable>
          {dhikrOptions.slice(0, 6).map((d) => {
            const active = draft.dhikrId === d.id;
            return (
              <Pressable
                key={d.id}
                onPress={() => onSelectDhikr(d.id)}
                accessibilityRole="button"
                accessibilityLabel={d.name}
                accessibilityState={{ selected: active }}
                style={[
                  styles.chip,
                  { backgroundColor: active ? p.accent : p.surface, borderColor: active ? p.accent : p.line },
                ]}
              >
                <T size={12} weight="bold" color={active ? p.onAccent : p.ink} numberOfLines={1}>
                  {d.name}
                </T>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.editorActions}>
        <View style={styles.flex}><Button variant="outline" label="Batal" onPress={onCancel} /></View>
        <View style={styles.flex}><Button label="Simpan" onPress={onSave} /></View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  editor: { borderRadius: 20, borderWidth: 1, padding: 14, gap: 12 },
  nameInput: { minHeight: 48, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, fontSize: 15 },
  clockRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  clockInput: { width: 78, height: 58, borderRadius: 16, borderWidth: 1.5, fontSize: 28, textAlign: "center", fontVariant: ["tabular-nums"] },
  stepRow: { flexDirection: "row", gap: 6 },
  miniChip: { flex: 1, minHeight: 36, borderRadius: 999, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: { minHeight: 36, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  editorActions: { flexDirection: "row", gap: 8, marginTop: 4 },
  section: { gap: 8 },
  subSection: { gap: 6 },
  flex: { flex: 1 },
});
