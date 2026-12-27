/**
 * @file Kartu pengingat dzikir fleksibel: tambah, ubah, hapus, aktif/nonaktif.
 * @layer Components
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import React, { useMemo, useState } from "react";
import { Alert, Pressable, Switch, Text, TextInput, View } from "react-native";

import { useCustomContent } from "@/context/CustomContentContext";
import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";
import type { FlexibleReminderSetting } from "@/types/settings";
import { formatReminderClock, formatReminderDays, stepReminderTime } from "@/utils/notificationRouting";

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

const STEP_MINUTES = 15;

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

/** Kartu pengelola pengingat dzikir fleksibel. */
export default function DhikrReminderCard({ items, onSave, onDelete, onToggle }: Props): React.JSX.Element {
  const { colors } = useTheme();
  const { component } = useAppStyles();
  const { allItems } = useCustomContent();
  const [draft, setDraft] = useState<FlexibleReminderSetting | null>(null);

  const dhikrOptions = useMemo(() => allItems.filter((x) => !x.archived), [allItems]);

  function openNew() {
    setDraft(emptyItem());
  }
  function openEdit(item: FlexibleReminderSetting) {
    setDraft({ ...item });
  }
  function close() {
    setDraft(null);
  }

  function toggleDay(day: number) {
    if (!draft) return;
    const has = draft.days.includes(day);
    const days = has ? draft.days.filter((d) => d !== day) : [...draft.days, day];
    setDraft({ ...draft, days });
  }

  async function handleSave() {
    if (!draft) return;
    if (draft.days.length === 0) {
      Alert.alert("Pilih hari", "Pilih minimal satu hari pengingat.");
      return;
    }
    await onSave({ ...draft, label: draft.label.trim() || "Pengingat dzikir" });
    close();
  }

  function confirmDelete(item: FlexibleReminderSetting) {
    Alert.alert("Hapus pengingat?", "Jadwal notifikasi ini akan dibatalkan.", [
      { text: "Batal", style: "cancel" },
      { text: "Hapus", style: "destructive", onPress: () => { void onDelete(item); } },
    ]);
  }

  return (
    <View style={component.notifCard}>
      <View style={component.notifCardHeader}>
        <Text style={component.notifCardTitle}>Pengingat Dzikir</Text>
        <Text style={component.notifCardSubtitle}>
          Atur jam bebas, hari, dan dzikir yang ingin diingatkan.
        </Text>
      </View>

      {items.length === 0 ? (
        <View style={component.notifEmptyBox}>
          <Text style={component.notifEmptyText}>Belum ada pengingat dzikir.</Text>
        </View>
      ) : (
        items.map((item) => (
          <View key={item.id} style={component.reminderRow}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={component.notifCardTitle}>{item.label}</Text>
              <Text style={component.notifCardSubtitle}>
                {formatReminderClock(item.hour, item.minute)} · {formatReminderDays(item.days)}
              </Text>
            </View>
            <Switch
              value={item.enabled}
              onValueChange={(next) => { void onToggle(item, next); }}
              trackColor={{ false: colors.borderStrong, true: colors.primary }}
              thumbColor={item.enabled ? colors.onPrimary : colors.surface}
              ios_backgroundColor={colors.borderStrong}
              accessibilityLabel={`Aktifkan ${item.label}`}
            />
            <Pressable onPress={() => openEdit(item)} style={component.notifTimeStepBtn} accessibilityRole="button" accessibilityLabel={`Ubah ${item.label}`}>
              <Ionicons name="pencil-outline" size={16} color={colors.ink} />
            </Pressable>
            <Pressable onPress={() => confirmDelete(item)} style={component.notifTimeStepBtn} accessibilityRole="button" accessibilityLabel={`Hapus ${item.label}`}>
              <Ionicons name="trash-outline" size={16} color={colors.danger} />
            </Pressable>
          </View>
        ))
      )}

      {!draft ? (
        <Pressable onPress={openNew} style={component.notifSecondaryButton} accessibilityRole="button" accessibilityLabel="Tambah pengingat">
          <Ionicons name="add" size={18} color={colors.ink} />
          <Text style={component.notifSecondaryButtonText}>Tambah pengingat</Text>
        </Pressable>
      ) : (
        <View style={component.reminderEditor}>
          <Text style={component.notifCardTitle}>{items.some((x) => x.id === draft.id) ? "Ubah pengingat" : "Pengingat baru"}</Text>
          <TextInput
            value={draft.label}
            onChangeText={(label) => setDraft({ ...draft, label })}
            placeholder="Nama pengingat"
            placeholderTextColor={colors.muted}
            style={component.reminderInput}
            accessibilityLabel="Nama pengingat"
          />
          <View style={component.notifTimeRow}>
            <Text style={component.notifTimeHint}>Jam pengingat</Text>
            <View style={component.notifTimeStepper}>
              <Pressable onPress={() => { const n = stepReminderTime(draft.hour, draft.minute, -STEP_MINUTES); setDraft({ ...draft, ...n }); }} style={component.notifTimeStepBtn} accessibilityRole="button" accessibilityLabel="Kurangi 15 menit">
                <Ionicons name="remove" size={16} color={colors.ink} />
              </Pressable>
              <Text style={component.notifTimeDisplay}>{formatReminderClock(draft.hour, draft.minute)}</Text>
              <Pressable onPress={() => { const n = stepReminderTime(draft.hour, draft.minute, STEP_MINUTES); setDraft({ ...draft, ...n }); }} style={component.notifTimeStepBtn} accessibilityRole="button" accessibilityLabel="Tambah 15 menit">
                <Ionicons name="add" size={16} color={colors.ink} />
              </Pressable>
            </View>
          </View>

          <Text style={component.notifTimeHint}>Hari aktif</Text>
          <View style={component.dayChips}>
            {DAY_OPTIONS.map((day) => {
              const active = draft.days.includes(day.value);
              return (
                <Pressable key={day.value} onPress={() => toggleDay(day.value)} style={[component.dayChip, active && component.dayChipActive]} accessibilityRole="button" accessibilityLabel={day.label} accessibilityState={{ selected: active }}>
                  <Text style={[component.dayChipLabel, active && component.dayChipLabelActive]}>{day.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={component.notifTimeHint}>Dzikir (opsional)</Text>
          <View style={component.dayChips}>
            <Pressable onPress={() => setDraft({ ...draft, dhikrId: null })} style={[component.dayChip, draft.dhikrId === null && component.dayChipActive]} accessibilityRole="button" accessibilityLabel="Tanpa dzikir tertentu" accessibilityState={{ selected: draft.dhikrId === null }}>
              <Text style={[component.dayChipLabel, draft.dhikrId === null && component.dayChipLabelActive]}>Umum</Text>
            </Pressable>
            {dhikrOptions.slice(0, 6).map((d) => {
              const active = draft.dhikrId === d.id;
              return (
                <Pressable key={d.id} onPress={() => setDraft({ ...draft, dhikrId: d.id })} style={[component.dayChip, active && component.dayChipActive]} accessibilityRole="button" accessibilityLabel={d.name} accessibilityState={{ selected: active }}>
                  <Text style={[component.dayChipLabel, active && component.dayChipLabelActive]} numberOfLines={1}>{d.name}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={component.reminderEditorActions}>
            <Pressable onPress={close} style={component.notifSecondaryButton} accessibilityRole="button" accessibilityLabel="Batal">
              <Text style={component.notifSecondaryButtonText}>Batal</Text>
            </Pressable>
            <Pressable onPress={() => { void handleSave(); }} style={component.notifPrimaryButton} accessibilityRole="button" accessibilityLabel="Simpan pengingat">
              <Text style={component.notifPrimaryButtonText}>Simpan</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}
