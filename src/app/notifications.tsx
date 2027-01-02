/**
 * @file Layar Pengingat Ibadah bergaya Untai dengan tema waktu salat dan jam dzikir fleksibel.
 * @layer App / Screens
 */

import { type Href, router } from "expo-router";
import React, { useMemo, useRef, useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import DhikrReminderCard from "@/components/notifications/DhikrReminderCard";
import PrayerReminderCard from "@/components/notifications/PrayerReminderCard";
import PushDiagnosticsSection from "@/components/notifications/PushDiagnosticsSection";
import { Header, T } from "@/components/untai/UntaiControls";
import { APP_CONFIG } from "@/constants/config";
import { useCustomContent } from "@/context/CustomContentContext";
import { UntaiTabsTheme, useUntai } from "@/context/UntaiThemeContext";
import { useNotificationCenter } from "@/hooks/useNotificationCenter";
import { useLastNotification } from "@/hooks/useNotificationListeners";

function NotificationsContent(): React.JSX.Element {
  const p = useUntai();
  const { allItems } = useCustomContent();
  const dhikrOptions = useMemo(() => allItems.filter((x) => !x.archived), [allItems]);

  const {
    reminders, expoPushToken, permissionStatus, isPhysicalDevice, activeReminder,
    isLoading, errorMessage, isCopied, togglePrayerReminders, saveReminderItem,
    deleteReminderItem, toggleReminderItem, registerPushToken, triggerInstantNotification,
    scheduleDelayedReminder, scheduleDailyDhikrReminder, cancelActiveReminder, copyPushToken,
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
    <SafeAreaView style={[styles.safe, { backgroundColor: p.bg }]} edges={["top", "bottom"]}>
      <Header title="Pengingat Ibadah" onBack={handleBack} />
      <KeyboardAvoidingView style={styles.safe} behavior="padding">
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
        <T size={13} muted style={styles.subtitle}>
          Atur pengingat waktu salat dan dzikir harian Anda dengan jam bebas.
        </T>

        {errorMessage !== null && !diagnosticsOpen && (
          <View
            style={[styles.errorBox, { backgroundColor: p.surface, borderColor: p.danger }]}
            accessibilityLiveRegion="polite"
          >
            <T size={13} color={p.danger}>{errorMessage}</T>
          </View>
        )}

        <PrayerReminderCard enabled={reminders.prayerEnabled} onToggle={togglePrayerReminders} />

        <DhikrReminderCard
          items={reminders.items ?? []}
          dhikrOptions={dhikrOptions}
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

        <Pressable onPress={handleVersionTap} style={styles.footer}>
          <T size={12} muted>Tasbih Digital v{APP_CONFIG.VERSION}</T>
        </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/**
 * Layar Pengingat Ibadah yang terbungkus tema lima waktu salat Untai.
 *
 * @returns Elemen JSX layar Pengingat Ibadah.
 */
export default function NotificationsScreen(): React.JSX.Element {
  return (
    <UntaiTabsTheme>
      <NotificationsContent />
    </UntaiTabsTheme>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 18, gap: 16, paddingBottom: 32 },
  subtitle: { paddingHorizontal: 4 },
  errorBox: { borderRadius: 16, borderWidth: 1, padding: 12 },
  footer: { alignItems: "center", paddingVertical: 12 },
});
