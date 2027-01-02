/**
 * @file Layanan penjadwalan dan pembatalan pengingat notifikasi lokal (instan, jeda, harian, dan mingguan fleksibel).
 * @layer Services
 */

import * as Notifications from "expo-notifications";

import { NOTIFICATION_CONFIG } from "@/constants/config";
import {
  ensureChannelAndGrantedPermission,
  getAndroidChannelId,
} from "@/services/pushNotificationService";
import type {
  LocalReminderMode,
  ScheduledDailyDhikrResult,
  ScheduledLocalReminder,
} from "@/types";
import type { DhikrReminderSlot, FlexibleReminderSetting } from "@/types/settings";
import {
  buildDailyDhikrSlotContent,
  buildFlexibleReminderContent,
  buildLocalReminderContent,
  getDefaultLocalReminderRoute,
} from "@/utils/notificationRouting";

function buildLocalTrigger(
  mode: LocalReminderMode,
  delaySeconds: number,
): Notifications.NotificationTriggerInput {
  const channelId = getAndroidChannelId();
  if (mode === "instant") return null;
  if (mode === "delayed") {
    return {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: Math.max(1, Math.floor(delaySeconds)),
      repeats: false,
      ...(channelId !== undefined ? { channelId } : {}),
    };
  }
  return {
    type: Notifications.SchedulableTriggerInputTypes.DAILY,
    hour: NOTIFICATION_CONFIG.DAILY_DHIKR_HOUR,
    minute: NOTIFICATION_CONFIG.DAILY_DHIKR_MINUTE,
    ...(channelId !== undefined ? { channelId } : {}),
  };
}

/**
 * Menjadwalkan pengingat dzikir harian (`morning` atau `evening`) pada jam dan menit pilihan pengguna.
 *
 * @param slot - Slot pengingat dzikir pagi atau petang.
 * @param hour - Jam jadwal (0–23).
 * @param minute - Menit jadwal (0–59).
 * @returns Objek ID dan waktu pengingat terjadwal.
 */
export async function scheduleDailyDhikrSlotReminder(
  slot: DhikrReminderSlot,
  hour: number,
  minute: number,
): Promise<ScheduledDailyDhikrResult> {
  await ensureChannelAndGrantedPermission();
  const channelId = getAndroidChannelId();
  const content = buildDailyDhikrSlotContent(slot, hour, minute);
  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: content.title,
      body: content.body,
      sound: "default",
      data: { screen: content.targetRoute, source: `daily-dhikr-${slot}` },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      ...(channelId !== undefined ? { channelId } : {}),
    },
  });
  return { id, hour, minute };
}

/**
 * Menjadwalkan satu pengingat fleksibel untuk seluruh hari terpilih.
 *
 * @param item - Data pengingat fleksibel yang akan dijadwalkan.
 * @returns Daftar ID notifikasi terjadwal untuk tiap hari aktif.
 */
export async function scheduleFlexibleReminder(
  item: Pick<FlexibleReminderSetting, "id" | "label" | "hour" | "minute" | "days" | "dhikrId">,
): Promise<string[]> {
  await ensureChannelAndGrantedPermission();
  const channelId = getAndroidChannelId();
  const content = buildFlexibleReminderContent(item);
  const ids: string[] = [];
  for (const weekday of item.days) {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: content.title,
        body: content.body,
        sound: "default",
        data: { screen: content.targetRoute, source: `flex-${item.id}` },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday,
        hour: item.hour,
        minute: item.minute,
        ...(channelId !== undefined ? { channelId } : {}),
      },
    });
    ids.push(id);
  }
  return ids;
}

/**
 * Membatalkan beberapa notifikasi lokal terjadwal sekaligus.
 *
 * @param notificationIds - Daftar ID notifikasi yang akan dibatalkan.
 */
export async function cancelLocalReminderIds(notificationIds: string[]): Promise<void> {
  for (const id of notificationIds) {
    try {
      await Notifications.cancelScheduledNotificationAsync(id);
    } catch (error) {
      console.warn("[localReminderService.cancelLocalReminderIds]", error);
    }
  }
}

/**
 * Menjadwalkan notifikasi lokal berdasarkan mode `instant`, `delayed`, atau `daily`.
 *
 * @param mode - Mode pemicu notifikasi lokal.
 * @param customDelaySeconds - Jeda dalam detik khusus mode `delayed`.
 * @returns Ringkasan notifikasi terjadwal.
 */
export async function scheduleLocalReminder(
  mode: LocalReminderMode,
  customDelaySeconds: number = NOTIFICATION_CONFIG.DEFAULT_DELAY_SECONDS,
): Promise<ScheduledLocalReminder> {
  await ensureChannelAndGrantedPermission();
  const content = buildLocalReminderContent(mode, customDelaySeconds);
  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: content.title,
      body: content.body,
      sound: "default",
      data: { screen: getDefaultLocalReminderRoute(mode), source: `local-${mode}` },
    },
    trigger: buildLocalTrigger(mode, customDelaySeconds),
  });
  return { id, mode, title: content.title, scheduledAt: Date.now() };
}

/**
 * Membatalkan satu notifikasi lokal terjadwal berdasarkan identifier-nya.
 *
 * @param notificationId - Identifier notifikasi yang akan dibatalkan.
 */
export async function cancelLocalReminderById(notificationId: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
    console.error("[localReminderService.cancelLocalReminderById]", error);
    throw error;
  }
}
