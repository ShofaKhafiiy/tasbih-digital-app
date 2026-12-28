/**
 * @file Kartu pengingat dzikir fleksibel bergaya Untai dengan input jam & menit custom bebas.
 * @layer Components
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import React, { useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, TextInput, View } from "react-native";

import { Button, CircleButton, T, Toggle } from "@/components/untai/controls";
import { font, useUntai } from "@/components/untai/theme";
import { useCustomContent } from "@/context/CustomContentContext";
import type { FlexibleReminderSetting } from "@/types/settings";
import {
  formatReminderClock,
  formatReminderDays,
  stepReminderTime,
} from "@/utils/notificationRouting";

interface Props {
  items: FlexibleReminderSetting[];
  onSave: (item: FlexibleReminderSetting) => Promise<void>;
  onDelete: (item: FlexibleReminderSetting) => Promise<void>;
  onToggle: (item: FlexibleReminderSetting, enabled: boolean) => Promise<void>;
}

const DAY_OPTIONS = [
  { value: 2, label: "Sen" },
  { value: 3, label: "Sel" },
  { value: 4, label: "Rab" },
  { value: 5, label: "Kam" },
  { value: 6, label: "Jum" },
  { value: 7, label: "Sab" },
  { value: 1, label: "Min" },
] as const;

const TIME_PRESETS = [
  { label: "05:30", hour: 5, minute: 30 },
  { label: "06:30", hour: 6, minute: 30 },
  { label: "16:30", hour: 16, minute: 30 },
  { label: "20:00", hour: 20, minute: 0 },
] as const;

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function emptyItem(): FlexibleReminderSetting {
  return {
    id: `reminder-${Date.now()}`,
    label: "Pengingat dzikir",
    hour: 6,
    minute: 0,
    days: [1, 2, 3, 4, 5, 6, 7],
    dhikrId: null,
    enabled: true,
    notificationIds: [],
  };
}

/** Kartu pengelola pengingat dzikir fleksibel dengan jam custom bebas (HH:MM). */
export default function DhikrReminderCard({
  items,
  onSave,
  onDelete,
  onToggle,
}: Props): React.JSX.Element {
  const p = useUntai();
  const { allItems } = useCustomContent();
  const [draft, setDraft] = useState<FlexibleReminderSetting | null>(null);
  const [hourText, setHourText] = useState("06");
  const [minuteText, setMinuteText] = useState("00");

  const dhikrOptions = useMemo(() => allItems.filter((x) => !x.archived), [allItems]);

  function openNew() {
    const next = emptyItem();
    setDraft(next);
    setHourText(pad2(next.hour));
    setMinuteText(pad2(next.minute));
  }

  function openEdit(item: FlexibleReminderSetting) {
    setDraft({ ...item });
    setHourText(pad2(item.hour));
    setMinuteText(pad2(item.minute));
  }

  function close() {
    setDraft(null);
  }

  function applyClock(hour: number, minute: number) {
    if (!draft) return;
    setDraft({ ...draft, hour, minute });
    setHourText(pad2(hour));
    setMinuteText(pad2(minute));
  }

  function stepMinutes(delta: number) {
    if (!draft) return;
    const next = stepReminderTime(draft.hour, draft.minute, delta);
    applyClock(next.hour, next.minute);
  }

  function handleHourChange(raw: string) {
    const digits = raw.replace(/[^0-9]/g, "").slice(0, 2);
    setHourText(digits);
    if (!draft || digits === "") return;
    const n = Number(digits);
    if (Number.isInteger(n) && n >= 0 && n <= 23) {
      setDraft({ ...draft, hour: n });
    }
  }

  function handleMinuteChange(raw: string) {
    const digits = raw.replace(/[^0-9]/g, "").slice(0, 2);
    setMinuteText(digits);
    if (!draft || digits === "") return;
    const n = Number(digits);
    if (Number.isInteger(n) && n >= 0 && n <= 59) {
      setDraft({ ...draft, minute: n });
    }
  }

  function normalizeTimeInputs() {
    if (!draft) return;
    const h = Math.min(23, Math.max(0, Number(hourText) || 0));
    const m = Math.min(59, Math.max(0, Number(minuteText) || 0));
    applyClock(h, m);
  }

  function toggleDay(day: number) {
    if (!draft) return;
    const has = draft.days.includes(day);
    const days = has ? draft.days.filter((d) => d !== day) : [...draft.days, day];
    setDraft({ ...draft, days });
  }

  async function handleSave() {
    if (!draft) return;
    const hour = Math.min(23, Math.max(0, Number(hourText === "" ? draft.hour : hourText)));
    const minute = Math.min(59, Math.max(0, Number(minuteText === "" ? draft.minute : minuteText)));
    if (!Number.isInteger(hour) || !Number.isInteger(minute)) {
      Alert.alert("Jam tidak valid", "Masukkan jam 00–23 dan menit 00–59.");
      return;
    }
    if (draft.days.length === 0) {
      Alert.alert("Pilih hari", "Pilih minimal satu hari pengingat.");
      return;
    }
    await onSave({
      ...draft,
      hour,
      minute,
      label: draft.label.trim() || "Pengingat dzikir",
    });
    close();
  }

  function confirmDelete(item: FlexibleReminderSetting) {
    Alert.alert("Hapus pengingat?", "Jadwal notifikasi ini akan dibatalkan.", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: () => {
          void onDelete(item);
        },
      },
    ]);
  }

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: p.surface,
          borderColor: p.line,
          shadowColor: p.night ? "#000" : p.ink,
        },
      ]}
    >
      <View style={{ gap: 2 }}>
        <T size={16} weight="bold">
          Pengingat Dzikir
        </T>
        <T size={13} muted>
          Atur jam custom (bebas per menit), hari, dan bacaan dzikir.
        </T>
      </View>

      {items.length === 0 ? (
        <View style={[styles.emptyBox, { backgroundColor: p.bg, borderColor: p.line }]}>
          <T size={13} muted>
            Belum ada pengingat dzikir.
          </T>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {items.map((item) => (
            <View
              key={item.id}
              style={[
                styles.reminderRow,
                { backgroundColor: p.bg, borderColor: p.line },
              ]}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <T size={15} weight="bold">
                  {item.label}
                </T>
                <T size={12} muted>
                  {formatReminderClock(item.hour, item.minute)} · {formatReminderDays(item.days)}
                </T>
              </View>
              <Pressable
                onPress={() => {
                  void onToggle(item, !item.enabled);
                }}
                accessibilityRole="switch"
                accessibilityState={{ checked: item.enabled }}
                accessibilityLabel={`Aktifkan ${item.label}`}
              >
                <Toggle value={item.enabled} />
              </Pressable>
              <CircleButton
                plain
                icon="pencil-outline"
                label={`Ubah ${item.label}`}
                onPress={() => openEdit(item)}
              />
              <Pressable
                onPress={() => confirmDelete(item)}
                accessibilityRole="button"
                accessibilityLabel={`Hapus ${item.label}`}
                style={styles.trashBtn}
              >
                <Ionicons name="trash-outline" size={20} color={p.danger} />
              </Pressable>
            </View>
          ))}
        </View>
      )}

      {!draft ? (
        <Button
          variant="outline"
          icon="add"
          label="Tambah pengingat"
          onPress={openNew}
        />
      ) : (
        <View style={[styles.editor, { backgroundColor: p.bg, borderColor: p.line }]}>
          <T size={16} weight="bold">
            {items.some((x) => x.id === draft.id) ? "Ubah pengingat" : "Pengingat baru"}
          </T>

          <TextInput
            value={draft.label}
            onChangeText={(label) => setDraft({ ...draft, label })}
            placeholder="Nama pengingat"
            placeholderTextColor={p.muted}
            style={[
              styles.nameInput,
              {
                fontFamily: font.regular,
                color: p.ink,
                backgroundColor: p.surface,
                borderColor: p.line,
              },
            ]}
            accessibilityLabel="Nama pengingat"
          />

          <View style={{ gap: 8 }}>
            <T size={13} weight="bold">
              Jam pengingat (ketik bebas atau atur cepat)
            </T>
            <View style={styles.clockRow}>
              <TextInput
                value={hourText}
                onChangeText={handleHourChange}
                onBlur={normalizeTimeInputs}
                keyboardType="number-pad"
                maxLength={2}
                selectTextOnFocus
                style={[
                  styles.clockInput,
                  {
                    fontFamily: font.black,
                    color: p.ink,
                    backgroundColor: p.surface,
                    borderColor: p.ink,
                  },
                ]}
                accessibilityLabel="Jam (0 sampai 23)"
              />
              <T size={28} weight="black">
                :
              </T>
              <TextInput
                value={minuteText}
                onChangeText={handleMinuteChange}
                onBlur={normalizeTimeInputs}
                keyboardType="number-pad"
                maxLength={2}
                selectTextOnFocus
                style={[
                  styles.clockInput,
                  {
                    fontFamily: font.black,
                    color: p.ink,
                    backgroundColor: p.surface,
                    borderColor: p.ink,
                  },
                ]}
                accessibilityLabel="Menit (0 sampai 59)"
              />
            </View>

            <View style={styles.stepRow}>
              {[
                { label: "-15m", delta: -15 },
                { label: "-5m", delta: -5 },
                { label: "+5m", delta: 5 },
                { label: "+15m", delta: 15 },
              ].map((s) => (
                <Pressable
                  key={s.label}
                  onPress={() => stepMinutes(s.delta)}
                  accessibilityRole="button"
                  accessibilityLabel={`Geser waktu ${s.label}`}
                  style={[
                    styles.miniChip,
                    { backgroundColor: p.surface, borderColor: p.line },
                  ]}
                >
                  <T size={12} weight="bold">
                    {s.label}
                  </T>
                </Pressable>
              ))}
            </View>

            <View style={styles.stepRow}>
              {TIME_PRESETS.map((preset) => {
                const active = draft.hour === preset.hour && draft.minute === preset.minute;
                return (
                  <Pressable
                    key={preset.label}
                    onPress={() => applyClock(preset.hour, preset.minute)}
                    accessibilityRole="button"
                    accessibilityLabel={`Atur jam ${preset.label}`}
                    style={[
                      styles.miniChip,
                      {
                        backgroundColor: active ? p.accent : p.surface,
                        borderColor: active ? p.accent : p.line,
                      },
                    ]}
                  >
                    <T size={12} weight="semi" color={active ? p.onAccent : p.ink}>
                      {preset.label}
                    </T>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={{ gap: 6 }}>
            <T size={13} weight="bold">
              Hari aktif
            </T>
            <View style={styles.chipWrap}>
              {DAY_OPTIONS.map((day) => {
                const active = draft.days.includes(day.value);
                return (
                  <Pressable
                    key={day.value}
                    onPress={() => toggleDay(day.value)}
                    accessibilityRole="button"
                    accessibilityLabel={day.label}
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? p.accent : p.surface,
                        borderColor: active ? p.accent : p.line,
                      },
                    ]}
                  >
                    <T size={12} weight="bold" color={active ? p.onAccent : p.ink}>
                      {day.label}
                    </T>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={{ gap: 6 }}>
            <T size={13} weight="bold">
              Dzikir (opsional)
            </T>
            <View style={styles.chipWrap}>
              <Pressable
                onPress={() => setDraft({ ...draft, dhikrId: null })}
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
                <T
                  size={12}
                  weight="bold"
                  color={draft.dhikrId === null ? p.onAccent : p.ink}
                >
                  Umum
                </T>
              </Pressable>
              {dhikrOptions.slice(0, 6).map((d) => {
                const active = draft.dhikrId === d.id;
                return (
                  <Pressable
                    key={d.id}
                    onPress={() => setDraft({ ...draft, dhikrId: d.id })}
                    accessibilityRole="button"
                    accessibilityLabel={d.name}
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? p.accent : p.surface,
                        borderColor: active ? p.accent : p.line,
                      },
                    ]}
                  >
                    <T
                      size={12}
                      weight="bold"
                      color={active ? p.onAccent : p.ink}
                      numberOfLines={1}
                    >
                      {d.name}
                    </T>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.editorActions}>
            <View style={{ flex: 1 }}>
              <Button variant="outline" label="Batal" onPress={close} />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                label="Simpan"
                onPress={() => {
                  void handleSave();
                }}
              />
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 18,
    gap: 14,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  emptyBox: {
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 18,
    alignItems: "center",
  },
  reminderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 18,
    borderWidth: 1,
    paddingLeft: 14,
    paddingRight: 4,
    paddingVertical: 10,
  },
  trashBtn: {
    width: 38,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  editor: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  nameInput: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  clockRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  clockInput: {
    width: 78,
    height: 58,
    borderRadius: 16,
    borderWidth: 1.5,
    fontSize: 28,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  stepRow: {
    flexDirection: "row",
    gap: 6,
  },
  miniChip: {
    flex: 1,
    minHeight: 36,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chip: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  editorActions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
});
