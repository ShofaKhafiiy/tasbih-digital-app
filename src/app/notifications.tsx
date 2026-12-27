/**
 * @file Layar Pengingat Ibadah (pengingat waktu salat & dzikir harian) dengan panel diagnostik tersembunyi.
 * @layer App / Screens
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { type Href, router } from "expo-router";
import React, { useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import DhikrReminderCard from "@/components/notifications/DhikrReminderCard";
import PrayerReminderCard from "@/components/notifications/PrayerReminderCard";
import PushDiagnosticsSection from "@/components/notifications/PushDiagnosticsSection";
import { APP_CONFIG } from "@/constants/config";
import { useTheme } from "@/context/ThemeContext";
import { useNotificationCenter } from "@/hooks/useNotificationCenter";
import { useLastNotification } from "@/hooks/useNotificationListeners";
import { useAppStyles } from "@/styles";

/**
 * Layar Pengingat Ibadah untuk mengatur notifikasi waktu salat dan dzikir pagi/petang.
 * Panel diagnostik push token disembunyikan di balik 5x ketukan pada versi aplikasi di footer.
 *
 * @returns Elemen JSX layar Pengingat Ibadah.
 */
export default function NotificationsScreen(): React.JSX.Element {
  const { colors } = useTheme();
  const { global, component } = useAppStyles();

  const {
    reminders,
    expoPushToken,
    permissionStatus,
    isPhysicalDevice,
    activeReminder,
    isLoading,
    errorMessage,
    isCopied,
    togglePrayerReminders,
    saveReminderItem,
    deleteReminderItem,
    toggleReminderItem,
    registerPushToken,
    triggerInstantNotification,
    scheduleDelayedReminder,
    scheduleDailyDhikrReminder,
    cancelActiveReminder,
    copyPushToken,
  } = useNotificationCenter();

  const lastNotification = useLastNotification();
  const [diagnosticsOpen, setDiagnosticsOpen] = useState(false);
  const tapCountRef = useRef(0);
  const lastTapAtRef = useRef(0);

  function handleBack(): void {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/(tabs)" as Href);
  }

  function handleVersionTap(): void {
    const now = Date.now();
    if (now - lastTapAtRef.current > APP_CONFIG.DIAGNOSTICS_TAP_WINDOW_MS) {
      tapCountRef.current = 0;
    }
    lastTapAtRef.current = now;
    tapCountRef.current += 1;

    if (tapCountRef.current >= APP_CONFIG.DIAGNOSTICS_TAP_COUNT) {
      tapCountRef.current = 0;
      setDiagnosticsOpen((prev) => !prev);
    }
  }

  return (
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={global.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={component.notifHeader}>
          <Pressable
            onPress={handleBack}
            style={global.iconButton}
            accessibilityRole="button"
            accessibilityLabel="Kembali ke halaman sebelumnya"
          >
            <Ionicons name="arrow-back" size={20} color={colors.ink} />
          </Pressable>
          <View style={component.notifHeaderTitleWrap}>
            <Text style={component.notifHeaderTitle}>Pengingat Ibadah</Text>
            <Text style={component.notifHeaderSubtitle}>
              Atur pengingat waktu salat dan dzikir harian Anda
            </Text>
          </View>
        </View>

        {errorMessage !== null && !diagnosticsOpen && (
          <View style={[component.notifErrorBox, { marginBottom: 16 }]} accessibilityLiveRegion="polite">
            <Text style={component.notifErrorText}>{errorMessage}</Text>
          </View>
        )}

        <PrayerReminderCard
          enabled={reminders.prayerEnabled}
          onToggle={togglePrayerReminders}
        />

        <DhikrReminderCard
          items={reminders.items ?? []}
          onSave={saveReminderItem}
          onDelete={deleteReminderItem}
          onToggle={toggleReminderItem}
        />

        {diagnosticsOpen && (
          <PushDiagnosticsSection
            expoPushToken={expoPushToken}
            permissionStatus={permissionStatus}
            isPhysicalDevice={isPhysicalDevice}
            activeReminder={activeReminder}
            lastNotification={lastNotification}
            isLoading={isLoading}
            isCopied={isCopied}
            errorMessage={errorMessage}
            onRegisterToken={registerPushToken}
            onCopyToken={copyPushToken}
            onTriggerInstant={triggerInstantNotification}
            onScheduleDelayed={scheduleDelayedReminder}
            onScheduleDaily={scheduleDailyDhikrReminder}
            onCancelActive={cancelActiveReminder}
            onClose={() => setDiagnosticsOpen(false)}
          />
        )}

        <Pressable onPress={handleVersionTap} style={component.notifVersionFooter}>
          <Text style={component.notifVersionText}>Tasbih Digital v{APP_CONFIG.VERSION}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
