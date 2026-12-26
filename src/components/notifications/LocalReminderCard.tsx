/**
 * @file Kartu kontrol penjadwalan notifikasi lokal (instan, tertunda, harian) dan pembatalan by ID.
 * @layer Components
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { NOTIFICATION_CONFIG } from "@/constants/config";
import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";
import type { ScheduledLocalReminder } from "@/types";
import { formatNotificationTimestamp } from "@/utils/notificationRouting";

/** Properti komponen kartu pengingat lokal. */
export interface LocalReminderCardProps {
  activeReminder: ScheduledLocalReminder | null;
  isLoading: boolean;
  onTriggerInstant: () => Promise<void>;
  onScheduleDelayed: () => Promise<void>;
  onScheduleDaily: () => Promise<void>;
  onCancelActive: () => Promise<void>;
}

/**
 * Menampilkan tombol uji pemicu notifikasi lokal serta status dan pembatalan pengingat aktif.
 *
 * @param props - State pengingat terjadwal dan handler aksi dari `useNotificationCenter`.
 * @returns Elemen JSX kartu kontrol notifikasi lokal.
 */
export default function LocalReminderCard({
  activeReminder,
  isLoading,
  onTriggerInstant,
  onScheduleDelayed,
  onScheduleDaily,
  onCancelActive,
}: LocalReminderCardProps): React.JSX.Element {
  const { colors } = useTheme();
  const { component } = useAppStyles();

  const dailyHour = String(NOTIFICATION_CONFIG.DAILY_DHIKR_HOUR).padStart(2, "0");
  const dailyMinute = String(NOTIFICATION_CONFIG.DAILY_DHIKR_MINUTE).padStart(2, "0");

  return (
    <View style={component.notifCard}>
      <View style={component.notifCardHeader}>
        <Text style={component.notifCardTitle}>Notifikasi Lokal & Terjadwal</Text>
        <Text style={component.notifCardSubtitle}>
          Uji pemicu langsung, jeda {NOTIFICATION_CONFIG.DEFAULT_DELAY_SECONDS} detik, dan
          pengingat dzikir harian ({dailyHour}:{dailyMinute}).
        </Text>
      </View>

      <View style={component.notifButtonGroup}>
        <Pressable
          onPress={() => {
            void onTriggerInstant();
          }}
          disabled={isLoading}
          style={({ pressed }) => [
            component.notifPrimaryButton,
            (isLoading || pressed) && component.notifButtonDisabled,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Kirim Notifikasi Instan"
          accessibilityState={{ disabled: isLoading, busy: isLoading }}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color={colors.onPrimary} />
          ) : (
            <Ionicons name="flash-outline" size={18} color={colors.onPrimary} />
          )}
          <Text style={component.notifPrimaryButtonText}>Uji Notifikasi Instan</Text>
        </Pressable>

        <Pressable
          onPress={() => {
            void onScheduleDelayed();
          }}
          disabled={isLoading}
          style={({ pressed }) => [
            component.notifSecondaryButton,
            (isLoading || pressed) && component.notifButtonDisabled,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Jadwalkan Notifikasi Tertunda"
          accessibilityState={{ disabled: isLoading }}
        >
          <Ionicons name="time-outline" size={18} color={colors.ink} />
          <Text style={component.notifSecondaryButtonText}>
            Jadwalkan {NOTIFICATION_CONFIG.DEFAULT_DELAY_SECONDS} Detik Lagi
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            void onScheduleDaily();
          }}
          disabled={isLoading}
          style={({ pressed }) => [
            component.notifSecondaryButton,
            (isLoading || pressed) && component.notifButtonDisabled,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Jadwalkan Pengingat Dzikir Harian"
          accessibilityState={{ disabled: isLoading }}
        >
          <Ionicons name="repeat-outline" size={18} color={colors.ink} />
          <Text style={component.notifSecondaryButtonText}>
            Pengingat Dzikir Harian ({dailyHour}:{dailyMinute})
          </Text>
        </Pressable>
      </View>

      {activeReminder !== null ? (
        <View style={component.notifMetaList}>
          <View style={component.notifMetaRow}>
            <Text style={component.notifMetaLabel}>Pengingat Aktif</Text>
            <Text style={component.notifMetaValue}>{activeReminder.title}</Text>
          </View>
          <View style={component.notifMetaRow}>
            <Text style={component.notifMetaLabel}>ID Jadwal</Text>
            <Text style={component.notifMetaValue} numberOfLines={1}>
              {activeReminder.id}
            </Text>
          </View>
          <View style={component.notifMetaRow}>
            <Text style={component.notifMetaLabel}>Dibuat Pukul</Text>
            <Text style={component.notifMetaValue}>
              {formatNotificationTimestamp(activeReminder.scheduledAt)}
            </Text>
          </View>
          <Pressable
            onPress={() => {
              void onCancelActive();
            }}
            disabled={isLoading}
            style={({ pressed }) => [
              component.notifDangerButton,
              (isLoading || pressed) && component.notifButtonDisabled,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Batalkan Pengingat Aktif"
            accessibilityState={{ disabled: isLoading }}
          >
            <Ionicons name="close-circle-outline" size={18} color={colors.danger} />
            <Text style={component.notifDangerButtonText}>Batalkan Pengingat</Text>
          </Pressable>
        </View>
      ) : (
        <View style={component.notifEmptyBox}>
          <Text style={component.notifEmptyText}>
            Belum ada pengingat tertunda atau harian yang aktif.
          </Text>
        </View>
      )}
    </View>
  );
}
