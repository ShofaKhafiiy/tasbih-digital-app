/**
 * @file Kartu pengingat dzikir fleksibel bergaya Untai dengan input jam dan menit custom bebas.
 * @layer Components
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";

import DhikrReminderEditor from "@/components/notifications/DhikrReminderEditor";
import { Button, CircleButton, T, Toggle } from "@/components/untai/UntaiControls";
import { UNTAI_ACCENTS } from "@/constants";
import { useUntai } from "@/styles";
import type { Dhikr, FlexibleReminderSetting } from "@/types";
import {
  formatReminderClock,
  formatReminderDays,
  stepReminderTime,
} from "@/utils/notificationRouting";

/** Properti komponen kartu pengingat dzikir fleksibel. */
export interface DhikrReminderCardProps {
  items: FlexibleReminderSetting[];
  dhikrOptions: Dhikr[];
  onSave: (item: FlexibleReminderSetting) => Promise<void>;
  onDelete: (item: FlexibleReminderSetting) => Promise<void>;
  onToggle: (item: FlexibleReminderSetting, enabled: boolean) => Promise<void>;
}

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

/**
 * Kartu pengelola daftar pengingat dzikir fleksibel dengan jam custom bebas (HH:MM).
 *
 * @param props - Daftar pengingat, opsi dzikir, serta handler simpan, hapus, dan toggle.
 * @returns Elemen JSX kartu pengingat dzikir.
 */
export default function DhikrReminderCard({
  items,
  dhikrOptions,
  onSave,
  onDelete,
  onToggle,
}: DhikrReminderCardProps): React.JSX.Element {
  const p = useUntai();
  const [draft, setDraft] = useState<FlexibleReminderSetting | null>(null);
  const [hourText, setHourText] = useState("06");
  const [minuteText, setMinuteText] = useState("00");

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
    if (Number.isInteger(n) && n >= 0 && n <= 23) setDraft({ ...draft, hour: n });
  }

  function handleMinuteChange(raw: string) {
    const digits = raw.replace(/[^0-9]/g, "").slice(0, 2);
    setMinuteText(digits);
    if (!draft || digits === "") return;
    const n = Number(digits);
    if (Number.isInteger(n) && n >= 0 && n <= 59) setDraft({ ...draft, minute: n });
  }

  function normalizeTimeInputs() {
    if (!draft) return;
    const h = Math.min(23, Math.max(0, Number(hourText) || 0));
    const m = Math.min(59, Math.max(0, Number(minuteText) || 0));
    applyClock(h, m);
  }

  function toggleDay(day: number) {
    if (!draft) return;
    const days = draft.days.includes(day)
      ? draft.days.filter((d) => d !== day)
      : [...draft.days, day];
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
    await onSave({ ...draft, hour, minute, label: draft.label.trim() || "Pengingat dzikir" });
    setDraft(null);
  }

  function confirmDelete(item: FlexibleReminderSetting) {
    Alert.alert("Hapus pengingat?", "Jadwal notifikasi ini akan dibatalkan.", [
      { text: "Batal", style: "cancel" },
      { text: "Hapus", style: "destructive", onPress: () => { void onDelete(item); } },
    ]);
  }

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: p.surface, borderColor: p.line, shadowColor: p.night ? UNTAI_ACCENTS.shadowDark : p.ink },
      ]}
    >
      <View style={styles.header}>
        <T size={16} weight="bold">Pengingat Dzikir</T>
        <T size={13} muted>Atur jam custom (bebas per menit), hari, dan bacaan dzikir.</T>
      </View>

      {items.length === 0 ? (
        <View style={[styles.emptyBox, { backgroundColor: p.bg, borderColor: p.line }]}>
          <T size={13} muted>Belum ada pengingat dzikir.</T>
        </View>
      ) : (
        <View style={styles.list}>
          {items.map((item) => (
            <View key={item.id} style={[styles.reminderRow, { backgroundColor: p.bg, borderColor: p.line }]}>
              <View style={styles.rowText}>
                <T size={15} weight="bold">{item.label}</T>
                <T size={12} muted>
                  {formatReminderClock(item.hour, item.minute)} · {formatReminderDays(item.days)}
                </T>
              </View>
              <Pressable
                onPress={() => { void onToggle(item, !item.enabled); }}
                accessibilityRole="switch"
                accessibilityState={{ checked: item.enabled }}
                accessibilityLabel={`Aktifkan ${item.label}`}
              >
                <Toggle value={item.enabled} />
              </Pressable>
              <CircleButton plain icon="pencil-outline" label={`Ubah ${item.label}`} onPress={() => openEdit(item)} />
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
        <Button variant="outline" icon="add" label="Tambah pengingat" onPress={openNew} />
      ) : (
        <DhikrReminderEditor
          draft={draft}
          isEditing={items.some((x) => x.id === draft.id)}
          hourText={hourText}
          minuteText={minuteText}
          dhikrOptions={dhikrOptions}
          onChangeLabel={(label) => setDraft({ ...draft, label })}
          onChangeHour={handleHourChange}
          onChangeMinute={handleMinuteChange}
          onBlurClock={normalizeTimeInputs}
          onStepMinutes={stepMinutes}
          onApplyClock={applyClock}
          onToggleDay={toggleDay}
          onSelectDhikr={(dhikrId) => setDraft({ ...draft, dhikrId })}
          onCancel={() => setDraft(null)}
          onSave={() => { void handleSave(); }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24, borderWidth: 1, padding: 18, gap: 14,
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 4,
  },
  header: { gap: 2 },
  list: { gap: 10 },
  rowText: { flex: 1, gap: 2 },
  emptyBox: { borderRadius: 16, borderWidth: 1, paddingVertical: 18, alignItems: "center" },
  reminderRow: {
    flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 18, borderWidth: 1,
    paddingLeft: 14, paddingRight: 4, paddingVertical: 10,
  },
  trashBtn: { width: 38, height: 44, alignItems: "center", justifyContent: "center" },
});
