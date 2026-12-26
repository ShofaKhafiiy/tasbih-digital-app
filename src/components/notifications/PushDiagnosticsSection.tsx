/**
 * @file Panel diagnostik tersembunyi untuk demo push token, uji lokal cepat, dan inspeksi payload.
 * @layer Components
 */

import React from "react";
import { Pressable, Text, View } from "react-native";

import LastNotificationCard from "@/components/notifications/LastNotificationCard";
import LocalReminderCard from "@/components/notifications/LocalReminderCard";
import PushTokenCard from "@/components/notifications/PushTokenCard";
import { useAppStyles } from "@/styles";
import type {
  NotificationLifecycleEvent,
  NotificationPermissionState,
  ScheduledLocalReminder,
} from "@/types";

/** Properti panel diagnostik tersembunyi untuk kebutuhan demo UAP. */
export interface PushDiagnosticsSectionProps {
  expoPushToken: string | null;
  permissionStatus: NotificationPermissionState;
  isPhysicalDevice: boolean;
  activeReminder: ScheduledLocalReminder | null;
  lastNotification: NotificationLifecycleEvent | null;
  isLoading: boolean;
  isCopied: boolean;
  errorMessage: string | null;
  onRegisterToken: () => Promise<void>;
  onCopyToken: () => Promise<void>;
  onTriggerInstant: () => Promise<void>;
  onScheduleDelayed: () => Promise<void>;
  onScheduleDaily: () => Promise<void>;
  onCancelActive: () => Promise<void>;
  onClose: () => void;
}

/**
 * Menampilkan alat diagnostik push token dan pengujian notifikasi secara tersembunyi (5x tap footer).
 *
 * @param props - State diagnostik notifikasi dan callback aksi.
 * @returns Elemen JSX panel diagnostik push.
 */
export default function PushDiagnosticsSection({
  expoPushToken,
  permissionStatus,
  isPhysicalDevice,
  activeReminder,
  lastNotification,
  isLoading,
  isCopied,
  errorMessage,
  onRegisterToken,
  onCopyToken,
  onTriggerInstant,
  onScheduleDelayed,
  onScheduleDaily,
  onCancelActive,
  onClose,
}: PushDiagnosticsSectionProps): React.JSX.Element {
  const { component } = useAppStyles();

  return (
    <View>
      <View style={component.notifDiagHeader}>
        <Text style={component.notifCardTitle}>Mode Diagnostik Push (Demo)</Text>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Tutup mode diagnostik">
          <Text style={component.notifMetaLabel}>Tutup</Text>
        </Pressable>
      </View>

      <PushTokenCard
        expoPushToken={expoPushToken}
        permissionStatus={permissionStatus}
        isPhysicalDevice={isPhysicalDevice}
        isLoading={isLoading}
        isCopied={isCopied}
        errorMessage={errorMessage}
        onRegisterToken={onRegisterToken}
        onCopyToken={onCopyToken}
      />

      <LocalReminderCard
        activeReminder={activeReminder}
        isLoading={isLoading}
        onTriggerInstant={onTriggerInstant}
        onScheduleDelayed={onScheduleDelayed}
        onScheduleDaily={onScheduleDaily}
        onCancelActive={onCancelActive}
      />

      <LastNotificationCard lastNotification={lastNotification} />
    </View>
  );
}
