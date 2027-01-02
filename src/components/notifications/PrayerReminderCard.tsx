/**
 * @file Kartu pengaturan Pengingat Waktu Salat otomatis dengan gaya Untai.
 * @layer Components
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { T, Toggle } from "@/components/untai/UntaiControls";
import { PRAYER_CONFIG, UNTAI_ACCENTS } from "@/constants";
import { useUntai } from "@/styles";

/** Properti komponen kartu pengingat waktu salat. */
export interface PrayerReminderCardProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => Promise<void>;
}

/**
 * Menampilkan switch aktif/nonaktif untuk pengingat H-15 menit dan tepat waktu salat.
 *
 * @param props - Status aktif pengingat waktu salat dan handler perubahan toggle.
 * @returns Elemen JSX kartu pengingat waktu salat.
 */
export default function PrayerReminderCard({
  enabled,
  onToggle,
}: PrayerReminderCardProps): React.JSX.Element {
  const p = useUntai();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: p.surface,
          borderColor: p.line,
          shadowColor: p.night ? UNTAI_ACCENTS.shadowDark : p.ink,
        },
      ]}
    >
      <Pressable
        onPress={() => {
          void onToggle(!enabled);
        }}
        accessibilityRole="switch"
        accessibilityState={{ checked: enabled }}
        accessibilityLabel="Aktifkan pengingat waktu salat"
        style={styles.headerRow}
      >
        <View style={[styles.iconBadge, { backgroundColor: p.bg, borderColor: p.line }]}>
          <Ionicons name="notifications-outline" size={20} color={p.ink} />
        </View>
        <View style={styles.titleWrap}>
          <T size={16} weight="bold">
            Pengingat Waktu Salat
          </T>
          <T size={12} muted>
            H-{PRAYER_CONFIG.REMINDER_LEAD_MINUTES} mnt sebelum adzan &amp; tepat waktu
          </T>
        </View>
        <Toggle value={enabled} />
      </Pressable>

      <T size={13} muted>
        Ketuk notifikasi waktu salat untuk langsung membuka Kompas Kiblat.
      </T>

      <View
        style={[
          styles.badge,
          {
            backgroundColor: enabled ? p.accent : p.bg,
            borderColor: enabled ? p.accent : p.line,
          },
        ]}
      >
        <T
          size={12}
          weight="bold"
          color={enabled ? p.onAccent : p.muted}
        >
          {enabled
            ? `Aktif · H-${PRAYER_CONFIG.REMINDER_LEAD_MINUTES} mnt & Adzan`
            : "Nonaktif"}
        </T>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 18,
    gap: 12,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconBadge: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  titleWrap: {
    flex: 1,
    gap: 2,
  },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
});
