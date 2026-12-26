/**
 * @file Hook pengelola Pengingat Ibadah (salat & dzikir pagi/petang) serta diagnostik push token.
 * @layer Hooks
 */

import { useCallback, useEffect, useRef, useState } from "react";

import { NOTIFICATION_CONFIG } from "@/constants/config";
import { useSettings } from "@/context/SettingsContext";
import { cancelPrayerReminders, schedulePrayerReminders } from "@/services/prayerNotificationService";
import {
  cancelLocalReminderById, copyPushTokenToClipboard, ensureNotificationPermission,
  getNotificationDeviceStatus, registerForPushNotificationsAsync, scheduleDailyDhikrSlotReminder,
  scheduleLocalReminder,
} from "@/services/pushNotificationService";
import type {
  LocalReminderMode, NotificationCenterState, NotificationPermissionState, ScheduledLocalReminder,
} from "@/types";
import type { DhikrReminderSlot, ReminderSettings } from "@/types/settings";
import { stepReminderTime } from "@/utils/notificationRouting";

/** Nilai kembalian lengkap dari hook `useNotificationCenter`. */
export interface UseNotificationCenterResult extends NotificationCenterState {
  reminders: ReminderSettings;
  togglePrayerReminders: (enabled: boolean) => Promise<void>;
  toggleDhikrReminder: (slot: DhikrReminderSlot, enabled: boolean) => Promise<void>;
  adjustDhikrReminderTime: (slot: DhikrReminderSlot, deltaMinutes: number) => void;
  registerPushToken: () => Promise<void>;
  triggerInstantNotification: () => Promise<void>;
  scheduleDelayedReminder: () => Promise<void>;
  scheduleDailyDhikrReminder: () => Promise<void>;
  cancelActiveReminder: () => Promise<void>;
  copyPushToken: () => Promise<void>;
}

/**
 * Mengelola state Pengingat Ibadah dengan pembaruan UI optimis-instan, penjadwalan OS
 * ter-debounce, serta aksi diagnostik notifikasi untuk demo UAP.
 */
export function useNotificationCenter(): UseNotificationCenterResult {
  const { reminders, setPrayerRemindersEnabled, updateDhikrReminder } = useSettings();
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
  const slotSeqRef = useRef<Record<DhikrReminderSlot, number>>({ morning: 0, evening: 0 });
  const debounceTimersRef = useRef<Record<DhikrReminderSlot, ReturnType<typeof setTimeout> | null>>({ morning: null, evening: null });

  useEffect(() => { remindersRef.current = reminders; }, [reminders]);

  useEffect(() => {
    isMountedRef.current = true;
    let cancelled = false;
    const timers = debounceTimersRef.current;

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
      if (timers.morning !== null) clearTimeout(timers.morning);
      if (timers.evening !== null) clearTimeout(timers.evening);
    };
  }, []);

  const cancelSlotIdSafely = useCallback(async (id: string | null) => {
    if (id === null) return;
    try {
      await cancelLocalReminderById(id);
    } catch (error) {
      console.warn("[useNotificationCenter.cancelSlotIdSafely]", error);
    }
  }, []);

  const togglePrayerReminders = useCallback(
    async (enabled: boolean): Promise<void> => {
      const seq = ++prayerSeqRef.current;
      setErrorMessage(null);
      setPrayerRemindersEnabled(enabled);

      if (!enabled) {
        try {
          await cancelPrayerReminders();
        } catch (error) {
          console.warn("[useNotificationCenter.togglePrayerReminders]", error);
        }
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

      try {
        await schedulePrayerReminders();
      } catch (error) {
        console.warn("[useNotificationCenter.togglePrayerReminders]", error);
      }
    },
    [setPrayerRemindersEnabled],
  );

  const syncDhikrSlotWithOs = useCallback(
    async (slot: DhikrReminderSlot, enabled: boolean, hour: number, minute: number, seq: number): Promise<void> => {
      await cancelSlotIdSafely(remindersRef.current[slot].notificationId);
      if (!enabled) {
        if (isMountedRef.current && seq === slotSeqRef.current[slot]) {
          updateDhikrReminder(slot, { notificationId: null });
        }
        return;
      }

      try {
        const result = await scheduleDailyDhikrSlotReminder(slot, hour, minute);
        if (!isMountedRef.current || seq !== slotSeqRef.current[slot]) {
          await cancelSlotIdSafely(result.id);
          return;
        }
        setPermissionStatus("granted");
        updateDhikrReminder(slot, { notificationId: result.id });
      } catch (error) {
        console.error("[useNotificationCenter.syncDhikrSlotWithOs]", error);
        if (!isMountedRef.current || seq !== slotSeqRef.current[slot]) return;
        updateDhikrReminder(slot, { enabled: false, notificationId: null });
        setErrorMessage(error instanceof Error ? error.message : "Gagal menjadwalkan pengingat dzikir.");
      }
    },
    [cancelSlotIdSafely, updateDhikrReminder],
  );

  const toggleDhikrReminder = useCallback(
    async (slot: DhikrReminderSlot, enabled: boolean): Promise<void> => {
      const existingTimer = debounceTimersRef.current[slot];
      if (existingTimer !== null) {
        clearTimeout(existingTimer);
        debounceTimersRef.current[slot] = null;
      }

      const seq = ++slotSeqRef.current[slot];
      setErrorMessage(null);
      const current = remindersRef.current[slot];
      remindersRef.current = { ...remindersRef.current, [slot]: { ...current, enabled } };
      updateDhikrReminder(slot, { enabled });

      await syncDhikrSlotWithOs(slot, enabled, current.hour, current.minute, seq);
    },
    [syncDhikrSlotWithOs, updateDhikrReminder],
  );

  const adjustDhikrReminderTime = useCallback(
    (slot: DhikrReminderSlot, deltaMinutes: number): void => {
      setErrorMessage(null);
      const current = remindersRef.current[slot];
      const next = stepReminderTime(current.hour, current.minute, deltaMinutes);
      remindersRef.current = { ...remindersRef.current, [slot]: { ...current, hour: next.hour, minute: next.minute } };
      updateDhikrReminder(slot, { hour: next.hour, minute: next.minute });

      if (!current.enabled) return;

      const existingTimer = debounceTimersRef.current[slot];
      if (existingTimer !== null) clearTimeout(existingTimer);
      const seq = ++slotSeqRef.current[slot];
      debounceTimersRef.current[slot] = setTimeout(() => {
        debounceTimersRef.current[slot] = null;
        void syncDhikrSlotWithOs(slot, true, next.hour, next.minute, seq);
      }, NOTIFICATION_CONFIG.RESCHEDULE_DEBOUNCE_MS);
    },
    [syncDhikrSlotWithOs, updateDhikrReminder],
  );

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

  const scheduleByMode = useCallback(
    async (mode: LocalReminderMode): Promise<void> => {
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
    },
    [runGuardedAction],
  );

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
    if (!success) {
      setErrorMessage("Gagal menyalin ExponentPushToken ke clipboard.");
      return;
    }
    setIsCopied(true);
    if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      if (isMountedRef.current) setIsCopied(false);
    }, NOTIFICATION_CONFIG.COPY_FEEDBACK_DURATION_MS);
  }, [expoPushToken]);

  return {
    reminders, expoPushToken, permissionStatus, isPhysicalDevice, activeReminder, isLoading,
    errorMessage, isCopied, togglePrayerReminders, toggleDhikrReminder, adjustDhikrReminderTime,
    registerPushToken,
    triggerInstantNotification: () => scheduleByMode("instant"),
    scheduleDelayedReminder: () => scheduleByMode("delayed"),
    scheduleDailyDhikrReminder: () => scheduleByMode("daily"),
    cancelActiveReminder, copyPushToken,
  };
}
