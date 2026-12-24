/**
 * @file Kartu inspeksi notifikasi terakhir yang masuk atau diketuk pengguna beserta rute tujuannya.
 * @layer Components
 */

import React from "react";
import { Text, View } from "react-native";

import { useAppStyles } from "@/styles";
import type {
  NotificationLifecycleEvent,
  NotificationLifecycleSource,
} from "@/types";
import { formatNotificationTimestamp } from "@/utils/notificationRouting";

/** Properti komponen kartu inspeksi notifikasi terakhir. */
export interface LastNotificationCardProps {
  lastNotification: NotificationLifecycleEvent | null;
}

function formatLifecycleLabel(source: NotificationLifecycleSource): string {
  if (source === "foreground") return "Foreground";
  if (source === "background") return "Background Tap";
  return "Cold-Start";
}

/**
 * Menampilkan detail notifikasi terakhir yang diterima (Foreground) atau diketuk (Background/Cold-Start).
 *
 * @param props - Objek kejadian notifikasi terakhir dari `useLastNotification`.
 * @returns Elemen JSX kartu inspeksi notifikasi terakhir.
 */
export default function LastNotificationCard({
  lastNotification,
}: LastNotificationCardProps): React.JSX.Element {
  const { component } = useAppStyles();

  return (
    <View style={component.notifCard}>
      <View style={component.notifCardHeader}>
        <Text style={component.notifCardTitle}>Inspeksi Notifikasi Terakhir</Text>
        <Text style={component.notifCardSubtitle}>
          Mencatat siklus hidup listener dan hasil resolusi rute deep linking.
        </Text>
      </View>

      {lastNotification === null ? (
        <View style={component.notifEmptyBox}>
          <Text style={component.notifEmptyText}>
            Belum ada notifikasi yang diterima. Coba kirim notifikasi lokal atau uji push dari
            Expo Push Tool.
          </Text>
        </View>
      ) : (
        <>
          <View style={component.notifBadgeRow}>
            <View style={[component.notifBadge, component.notifBadgeSuccess]}>
              <Text style={[component.notifBadgeText, component.notifBadgeTextLight]}>
                {formatLifecycleLabel(lastNotification.lifecycle)}
              </Text>
            </View>
          </View>

          <View style={component.notifMetaList}>
            <View style={component.notifMetaRow}>
              <Text style={component.notifMetaLabel}>Judul</Text>
              <Text style={component.notifMetaValue}>{lastNotification.title}</Text>
            </View>
            <View style={component.notifMetaRow}>
              <Text style={component.notifMetaLabel}>Isi Pesan</Text>
              <Text style={component.notifMetaValue}>{lastNotification.body}</Text>
            </View>
            <View style={component.notifMetaRow}>
              <Text style={component.notifMetaLabel}>Rute Tujuan</Text>
              <Text style={component.notifMetaValue}>{lastNotification.targetRoute}</Text>
            </View>
            <View style={component.notifMetaRow}>
              <Text style={component.notifMetaLabel}>Waktu Terima</Text>
              <Text style={component.notifMetaValue}>
                {formatNotificationTimestamp(lastNotification.receivedAt)}
              </Text>
            </View>
          </View>
        </>
      )}
    </View>
  );
}
