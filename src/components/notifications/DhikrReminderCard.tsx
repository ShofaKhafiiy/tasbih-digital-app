/**
 * @file Kartu pengaturan Pengingat Dzikir Pagi dan Dzikir Petang dengan pemilih jam harian.
 * @layer Components
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { Pressable, Switch, Text, View } from "react-native";

import { NOTIFICATION_CONFIG } from "@/constants/config";
import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";
import type { DailyDhikrReminderSetting, DhikrReminderSlot } from "@/types/settings";
import { formatReminderClock } from "@/utils/notificationRouting";

/** Properti komponen kartu pengingat dzikir harian (pagi & petang). */
export interface DhikrReminderCardProps {
  morning: DailyDhikrReminderSetting;
  evening: DailyDhikrReminderSetting;
  onToggleSlot: (slot: DhikrReminderSlot, enabled: boolean) => Promise<void>;
  onAdjustTime: (slot: DhikrReminderSlot, deltaMinutes: number) => void;
}

interface SlotRowProps {
  slot: DhikrReminderSlot;
  label: string;
  icon: "sunny-outline" | "moon-outline";
  setting: DailyDhikrReminderSetting;
  onToggleSlot: (slot: DhikrReminderSlot, enabled: boolean) => Promise<void>;
  onAdjustTime: (slot: DhikrReminderSlot, deltaMinutes: number) => void;
}

function DhikrSlotRow({
  slot,
  label,
  icon,
  setting,
  onToggleSlot,
  onAdjustTime,
}: SlotRowProps): React.JSX.Element {
  const { colors } = useTheme();
  const { component } = useAppStyles();
  const clock = formatReminderClock(setting.hour, setting.minute);
  const step = NOTIFICATION_CONFIG.TIME_STEP_MINUTES;

  return (
    <View>
      <View style={component.notifSlotHeader}>
        <View style={component.notifSlotTitleRow}>
          <Ionicons name={icon} size={19} color={colors.primary} />
          <Text style={component.notifCardTitle}>{label}</Text>
        </View>
        <Switch
          value={setting.enabled}
          onValueChange={(next) => {
            void onToggleSlot(slot, next);
          }}
          trackColor={{ false: colors.borderStrong, true: colors.primary }}
          thumbColor={setting.enabled ? colors.onPrimary : colors.surface}
          ios_backgroundColor={colors.borderStrong}
          accessibilityLabel={`Aktifkan ${label}`}
        />
      </View>

      <View style={component.notifTimeRow}>
        <Text style={component.notifTimeHint}>
          {setting.enabled
            ? `Aktif setiap hari pukul ${clock}`
            : "Nonaktif · Atur jam pengingat"}
        </Text>
        <View style={component.notifTimeStepper}>
          <Pressable
            onPress={() => onAdjustTime(slot, -step)}
            style={({ pressed }) => [component.notifTimeStepBtn, pressed && { opacity: 0.65 }]}
            accessibilityRole="button"
            accessibilityLabel={`Kurangi waktu ${label} ${step} menit`}
          >
            <Ionicons name="remove" size={16} color={colors.ink} />
          </Pressable>
          <Text style={component.notifTimeDisplay}>{clock}</Text>
          <Pressable
            onPress={() => onAdjustTime(slot, step)}
            style={({ pressed }) => [component.notifTimeStepBtn, pressed && { opacity: 0.65 }]}
            accessibilityRole="button"
            accessibilityLabel={`Tambah waktu ${label} ${step} menit`}
          >
            <Ionicons name="add" size={16} color={colors.ink} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

/**
 * Menampilkan kontrol jadwal harian Dzikir Pagi dan Dzikir Petang yang dapat disesuaikan jamnya.
 *
 * @param props - Pengaturan pagi/petang serta callback toggle dan penyesuaian jam.
 * @returns Elemen JSX kartu pengingat dzikir harian.
 */
export default function DhikrReminderCard({
  morning,
  evening,
  onToggleSlot,
  onAdjustTime,
}: DhikrReminderCardProps): React.JSX.Element {
  const { component } = useAppStyles();

  return (
    <View style={component.notifCard}>
      <View style={component.notifCardHeader}>
        <Text style={component.notifCardTitle}>Pengingat Dzikir Harian</Text>
        <Text style={component.notifCardSubtitle}>
          Atur waktu pengingat dzikir pagi dan petang setiap hari dengan jeda{" "}
          {NOTIFICATION_CONFIG.TIME_STEP_MINUTES} menit.
        </Text>
      </View>

      <DhikrSlotRow
        slot="morning"
        label="Dzikir Pagi"
        icon="sunny-outline"
        setting={morning}
        onToggleSlot={onToggleSlot}
        onAdjustTime={onAdjustTime}
      />

      <View style={component.notifSlotDivider} />

      <DhikrSlotRow
        slot="evening"
        label="Dzikir Petang"
        icon="moon-outline"
        setting={evening}
        onToggleSlot={onToggleSlot}
        onAdjustTime={onAdjustTime}
      />
    </View>
  );
}
