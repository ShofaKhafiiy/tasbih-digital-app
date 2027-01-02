/**
 * @file Hook pengelola Pengingat Ibadah (salat & dzikir fleksibel) serta diagnostik push token.
 * @layer Hooks
 */

import { useCallback, useEffect, useRef, useState } from "react";

import { NOTIFICATION_CONFIG } from "@/constants/config";
import { useSettings } from "@/context/SettingsContext";
import {
  cancelLocalReminderById,
  cancelLocalReminderIds,
  scheduleFlexibleReminder,
  scheduleLocalReminder,
} from "@/services/localReminderService";
import { cancelPrayerReminders, schedulePrayerReminders } from "@/services/prayerNotificationService";
import {
  copyPushTokenToClipboard,
  ensureNotificationPermission,
  getNotificationDeviceStatus,
  registerForPushNotificationsAsync,
} from "@/services/pushNotificationService";
import type {
  LocalReminderMode,
  NotificationCenterState,
  NotificationPermissionState,
  ScheduledLocalReminder,
} from "@/types";
import type { FlexibleReminderSetting, ReminderSettings } from "@/types/settings";

/** Nilai kembalian lengkap dari hook `useNotificationCenter`. */
export interface UseNotificationCenterResult extends NotificationCenterState {
  reminders: ReminderSettings;
  togglePrayerReminders: (enabled: boolean) => Promise<void>;
  saveReminderItem: (item: FlexibleReminderSetting) => Promise<void>;
  deleteReminderItem: (item: FlexibleReminderSetting) => Promise<void>;
  toggleReminderItem: (item: FlexibleReminderSetting, enabled: boolean) => Promise<void>;
  registerPushToken: () => Promise<void>;
  triggerInstantNotification: () => Promise<void>;
  scheduleDelayedReminder: () => Promise<void>;
  scheduleDailyDhikrReminder: () => Promise<void>;
  cancelActiveReminder: () => Promise<void>;
  copyPushToken: () => Promise<void>;
}

/**
 * Mengelola state Pengingat Ibadah dengan jadwal fleksibel dan aksi diagnostik push token.
 *
 * @returns State pengingat, status izin/perangkat, token push, serta seluruh handler aksi.
 */
export function useNotificationCenter(): UseNotificationCenterResult {
  const { reminders, setPrayerRemindersEnabled, upsertReminderItem, removeReminderItem } = useSettings();
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermissionState>("undetermined");
  const [isPhysicalDevice, setIsPhysicalDevice] = useState<boolean>(false);
  const [activeReminder, setActiveReminder] = useState<ScheduledLocalReminder | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const isMountedRef = useRef<boolean>(true);
  const isBusyRef = useRef<boolean>(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remindersRef = useRef<ReminderSettings>(reminders);
  const prayerSeqRef = useRef<number>(0);

  useEffect(() => { remindersRef.current = reminders; }, [reminders]);

  useEffect(() => {
    isMountedRef.current = true;
    let cancelled = false;
    void getNotificationDeviceStatus().then((status) => {
      if (cancelled || !isMountedRef.current) return;
      setIsPhysicalDevice(status.isPhysicalDevice);
      setPermissionStatus(status.permissionStatus);
      if (status.isPhysicalDevice && status.permissionStatus === "granted") {
        void registerForPushNotificationsAsync().then((res) => {
          if (!cancelled && isMountedRef.current && res.token !== null) setExpoPushToken(res.token);
        });
      }
    });
    return () => {
      cancelled = true;
      isMountedRef.current = false;
      if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const runGuardedAction = useCallback(async (action: () => Promise<void>): Promise<void> => {
    if (isBusyRef.current) return;
    isBusyRef.current = true;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      await action();
    } finally {
      isBusyRef.current = false;
      if (isMountedRef.current) setIsLoading(false);
    }
  }, []);

  const togglePrayerReminders = useCallback(async (enabled: boolean): Promise<void> => {
    const seq = ++prayerSeqRef.current;
    setErrorMessage(null);
    setPrayerRemindersEnabled(enabled);
    if (!enabled) {
      try { await cancelPrayerReminders(); } catch (error) { console.warn("[useNotificationCenter.togglePrayerReminders]", error); }
      return;
    }
    const status = await ensureNotificationPermission();
    if (!isMountedRef.current || seq !== prayerSeqRef.current) return;
    setPermissionStatus(status);
    if (status !== "granted") {
      setPrayerRemindersEnabled(false);
      setErrorMessage("Izin notifikasi diperlukan untuk mengaktifkan pengingat waktu salat.");
      return;
    }
    try { await schedulePrayerReminders(); } catch (error) { console.warn("[useNotificationCenter.togglePrayerReminders]", error); }
  }, [setPrayerRemindersEnabled]);

  const saveReminderItem = useCallback(async (item: FlexibleReminderSetting): Promise<void> => {
    await runGuardedAction(async () => {
      await cancelLocalReminderIds(item.notificationIds);
      let notificationIds: string[] = [];
      if (item.enabled) {
        try {
          notificationIds = await scheduleFlexibleReminder(item);
          if (isMountedRef.current) setPermissionStatus("granted");
        } catch (error) {
          const message = error instanceof Error ? error.message : "Gagal menjadwalkan pengingat dzikir.";
          if (isMountedRef.current) setErrorMessage(message);
          upsertReminderItem({ ...item, enabled: false, notificationIds: [] });
          return;
        }
      }
      upsertReminderItem({ ...item, notificationIds });
    });
  }, [runGuardedAction, upsertReminderItem]);

  const deleteReminderItem = useCallback(async (item: FlexibleReminderSetting): Promise<void> => {
    await runGuardedAction(async () => {
      await cancelLocalReminderIds(item.notificationIds);
      removeReminderItem(item.id);
    });
  }, [removeReminderItem, runGuardedAction]);

  const toggleReminderItem = useCallback(async (item: FlexibleReminderSetting, enabled: boolean): Promise<void> => {
    await saveReminderItem({ ...item, enabled });
  }, [saveReminderItem]);

  const registerPushToken = useCallback(async (): Promise<void> => {
    await runGuardedAction(async () => {
      const result = await registerForPushNotificationsAsync();
      if (!isMountedRef.current) return;
      setIsPhysicalDevice(result.isPhysicalDevice);
      setPermissionStatus(result.permissionStatus);
      setExpoPushToken(result.token);
      setErrorMessage(result.errorMessage);
    });
  }, [runGuardedAction]);

  const scheduleByMode = useCallback(async (mode: LocalReminderMode): Promise<void> => {
    await runGuardedAction(async () => {
      try {
        const reminder = await scheduleLocalReminder(mode);
        if (!isMountedRef.current) return;
        setPermissionStatus("granted");
        if (mode !== "instant") setActiveReminder(reminder);
      } catch (error) {
        console.error("[useNotificationCenter.scheduleByMode]", error);
        if (isMountedRef.current) setErrorMessage(error instanceof Error ? error.message : "Gagal menjadwalkan notifikasi.");
      }
    });
  }, [runGuardedAction]);

  const cancelActiveReminder = useCallback(async (): Promise<void> => {
    if (activeReminder === null) return;
    const targetId = activeReminder.id;
    await runGuardedAction(async () => {
      try {
        await cancelLocalReminderById(targetId);
        if (isMountedRef.current) setActiveReminder(null);
      } catch (error) {
        console.error("[useNotificationCenter.cancelActiveReminder]", error);
        if (isMountedRef.current) setErrorMessage("Gagal membatalkan pengingat yang sedang aktif.");
      }
    });
  }, [activeReminder, runGuardedAction]);

  const copyPushToken = useCallback(async (): Promise<void> => {
    if (expoPushToken === null) return;
    const success = await copyPushTokenToClipboard(expoPushToken);
    if (!isMountedRef.current) return;
    if (!success) { setErrorMessage("Gagal menyalin ExponentPushToken ke clipboard."); return; }
    setIsCopied(true);
    if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      if (isMountedRef.current) setIsCopied(false);
    }, NOTIFICATION_CONFIG.COPY_FEEDBACK_DURATION_MS);
  }, [expoPushToken]);

  return {
    reminders, expoPushToken, permissionStatus, isPhysicalDevice, activeReminder, isLoading,
    errorMessage, isCopied, togglePrayerReminders, saveReminderItem, deleteReminderItem, toggleReminderItem,
    registerPushToken,
    triggerInstantNotification: () => scheduleByMode("instant"),
    scheduleDelayedReminder: () => scheduleByMode("delayed"),
    scheduleDailyDhikrReminder: () => scheduleByMode("daily"),
    cancelActiveReminder, copyPushToken,
  };
}
