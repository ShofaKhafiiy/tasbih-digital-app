/**
 * @file Hook pengelola pusat notifikasi lokal, registrasi ExponentPushToken, dan salin token.
 * @layer Hooks
 */

import { useCallback, useEffect, useRef, useState } from "react";

import { NOTIFICATION_CONFIG } from "@/constants/config";
import {
  cancelLocalReminderById,
  copyPushTokenToClipboard,
  registerForPushNotificationsAsync,
  scheduleLocalReminder,
} from "@/services/pushNotificationService";
import type {
  LocalReminderMode,
  NotificationCenterState,
  NotificationPermissionState,
  ScheduledLocalReminder,
} from "@/types";

/** Nilai kembalian lengkap dari hook `useNotificationCenter`. */
export interface UseNotificationCenterResult extends NotificationCenterState {
  registerPushToken: () => Promise<void>;
  triggerInstantNotification: () => Promise<void>;
  scheduleDelayedReminder: () => Promise<void>;
  scheduleDailyDhikrReminder: () => Promise<void>;
  cancelActiveReminder: () => Promise<void>;
  copyPushToken: () => Promise<void>;
}

/**
 * Mengelola state pusat notifikasi lokal, pendaftaran `ExponentPushToken`,
 * pembatalan pengingat aktif berdasarkan ID, serta penyalinan token ke clipboard.
 *
 * @returns State pusat notifikasi beserta aksi-aksi asinkron yang terlindungi dari double-submit.
 */
export function useNotificationCenter(): UseNotificationCenterResult {
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] =
    useState<NotificationPermissionState>("undetermined");
  const [isPhysicalDevice, setIsPhysicalDevice] = useState<boolean>(false);
  const [activeReminder, setActiveReminder] =
    useState<ScheduledLocalReminder | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const isMountedRef = useRef<boolean>(true);
  const isBusyRef = useRef<boolean>(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (copyTimerRef.current !== null) {
        clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, []);

  const runGuardedAction = useCallback(async (action: () => Promise<void>): Promise<void> => {
    if (isBusyRef.current) {
      return;
    }
    isBusyRef.current = true;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      await action();
    } finally {
      isBusyRef.current = false;
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  const registerPushToken = useCallback(async (): Promise<void> => {
    await runGuardedAction(async () => {
      const result = await registerForPushNotificationsAsync();
      if (!isMountedRef.current) {
        return;
      }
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
          if (!isMountedRef.current) {
            return;
          }
          setPermissionStatus("granted");
          if (mode !== "instant") {
            setActiveReminder(reminder);
          }
        } catch (error) {
          console.error("[useNotificationCenter.scheduleByMode]", error);
          if (!isMountedRef.current) {
            return;
          }
          const message =
            error instanceof Error
              ? error.message
              : "Gagal menjadwalkan notifikasi lokal.";
          setErrorMessage(message);
        }
      });
    },
    [runGuardedAction],
  );

  const triggerInstantNotification = useCallback(
    () => scheduleByMode("instant"),
    [scheduleByMode],
  );

  const scheduleDelayedReminder = useCallback(
    () => scheduleByMode("delayed"),
    [scheduleByMode],
  );

  const scheduleDailyDhikrReminder = useCallback(
    () => scheduleByMode("daily"),
    [scheduleByMode],
  );

  const cancelActiveReminder = useCallback(async (): Promise<void> => {
    if (activeReminder === null) {
      return;
    }
    const targetId = activeReminder.id;

    await runGuardedAction(async () => {
      try {
        await cancelLocalReminderById(targetId);
        if (isMountedRef.current) {
          setActiveReminder(null);
        }
      } catch (error) {
        console.error("[useNotificationCenter.cancelActiveReminder]", error);
        if (isMountedRef.current) {
          setErrorMessage("Gagal membatalkan pengingat yang sedang aktif.");
        }
      }
    });
  }, [activeReminder, runGuardedAction]);

  const copyPushToken = useCallback(async (): Promise<void> => {
    if (expoPushToken === null) {
      return;
    }
    const success = await copyPushTokenToClipboard(expoPushToken);
    if (!isMountedRef.current) {
      return;
    }
    if (!success) {
      setErrorMessage("Gagal menyalin ExponentPushToken ke clipboard.");
      return;
    }

    setIsCopied(true);
    if (copyTimerRef.current !== null) {
      clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = setTimeout(() => {
      if (isMountedRef.current) {
        setIsCopied(false);
      }
    }, NOTIFICATION_CONFIG.COPY_FEEDBACK_DURATION_MS);
  }, [expoPushToken]);

  return {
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
  };
}
