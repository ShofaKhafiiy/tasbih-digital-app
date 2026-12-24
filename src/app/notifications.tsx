/**
 * @file Layar Pusat Notifikasi yang mengomposisikan kontrol lokal, registrasi token push, dan inspeksi payload.
 * @layer App / Screens
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import LastNotificationCard from "@/components/notifications/LastNotificationCard";
import LocalReminderCard from "@/components/notifications/LocalReminderCard";
import PushTokenCard from "@/components/notifications/PushTokenCard";
import { useTheme } from "@/context/ThemeContext";
import { useNotificationCenter } from "@/hooks/useNotificationCenter";
import { useLastNotification } from "@/hooks/useNotificationListeners";
import { useAppStyles } from "@/styles";

/**
 * Layar Pusat Notifikasi untuk menguji notifikasi lokal, mendaftarkan `ExponentPushToken`,
 * dan memantau notifikasi masuk/deep linking tanpa I/O langsung di lapisan UI.
 *
 * @returns Elemen JSX layar Pusat Notifikasi.
 */
export default function NotificationsScreen(): React.JSX.Element {
  const { colors } = useTheme();
  const { global, component } = useAppStyles();

  const {
    expoPushToken,
    permissionStatus,
    isPhysicalDevice,
    activeReminder,
    isLoading,
    errorMessage,
    isCopied,
    registerPushToken,
    triggerInstantNotification,
    scheduleDelayedReminder,
    scheduleDailyDhikrReminder,
    cancelActiveReminder,
    copyPushToken,
  } = useNotificationCenter();

  const lastNotification = useLastNotification();

  return (
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <ScrollView
        contentContainerStyle={global.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={component.notifHeader}>
          <Pressable
            onPress={() => router.back()}
            style={global.iconButton}
            accessibilityRole="button"
            accessibilityLabel="Kembali ke halaman sebelumnya"
          >
            <Ionicons name="arrow-back" size={20} color={colors.ink} />
          </Pressable>
          <View style={component.notifHeaderTitleWrap}>
            <Text style={component.notifHeaderTitle}>Pusat Notifikasi</Text>
            <Text style={component.notifHeaderSubtitle}>
              Pengingat lokal, registrasi token push, &amp; inspeksi deep linking
            </Text>
          </View>
        </View>

        <PushTokenCard
          expoPushToken={expoPushToken}
          permissionStatus={permissionStatus}
          isPhysicalDevice={isPhysicalDevice}
          isLoading={isLoading}
          isCopied={isCopied}
          errorMessage={errorMessage}
          onRegisterToken={registerPushToken}
          onCopyToken={copyPushToken}
        />

        <LocalReminderCard
          activeReminder={activeReminder}
          isLoading={isLoading}
          onTriggerInstant={triggerInstantNotification}
          onScheduleDelayed={scheduleDelayedReminder}
          onScheduleDaily={scheduleDailyDhikrReminder}
          onCancelActive={cancelActiveReminder}
        />

        <LastNotificationCard lastNotification={lastNotification} />
      </ScrollView>
    </SafeAreaView>
  );
}
