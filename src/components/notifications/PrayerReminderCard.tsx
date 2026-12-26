/**
 * @file Kartu pengaturan Pengingat Waktu Salat otomatis beserta rute deep link ke Kompas Kiblat.
 * @layer Components
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { Switch, Text, View } from "react-native";

import { PRAYER_CONFIG } from "@/constants/config";
import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";

/** Properti komponen kartu pengingat waktu salat. */
export interface PrayerReminderCardProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => Promise<void>;
}

/**
 * Menampilkan switch aktif/nonaktif untuk pengingat H-15 menit & tepat waktu salat.
 *
 * @param props - Status aktif pengingat salat dan handler toggle.
 * @returns Elemen JSX kartu pengingat waktu salat.
 */
export default function PrayerReminderCard({
  enabled,
  onToggle,
}: PrayerReminderCardProps): React.JSX.Element {
  const { colors } = useTheme();
  const { component } = useAppStyles();

  return (
    <View style={component.notifCard}>
      <View style={component.notifSwitchRow}>
        <View style={component.notifSlotTitleRow}>
          <Ionicons name="notifications-outline" size={20} color={colors.primary} />
          <Text style={component.notifCardTitle}>Pengingat Waktu Salat</Text>
        </View>
        <Switch
          value={enabled}
          onValueChange={(next) => {
            void onToggle(next);
          }}
          trackColor={{ false: colors.borderStrong, true: colors.primary }}
          thumbColor={enabled ? colors.onPrimary : colors.surface}
          ios_backgroundColor={colors.borderStrong}
          accessibilityLabel="Aktifkan pengingat waktu salat"
        />
      </View>

      <Text style={component.notifCardSubtitle}>
        Notifikasi {PRAYER_CONFIG.REMINDER_LEAD_MINUTES} menit sebelum adzan &amp; tepat waktu
        salat. Ketuk notifikasi untuk langsung membuka Kompas Kiblat.
      </Text>

      <View style={component.notifBadgeRow}>
        <View style={[component.notifBadge, enabled && component.notifBadgeSuccess]}>
          <Text
            style={[
              component.notifBadgeText,
              enabled && component.notifBadgeTextLight,
            ]}
          >
            {enabled
              ? `Aktif · H-${PRAYER_CONFIG.REMINDER_LEAD_MINUTES} mnt & Adzan`
              : "Nonaktif"}
          </Text>
        </View>
      </View>
    </View>
  );
}
