/**
 * @file Service pembungkus expo-notifications, expo-device, expo-constants, dan expo-clipboard.
 * @layer Services
 */

import { isRunningInExpoGo } from "expo";
import * as Clipboard from "expo-clipboard";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { Platform } from "react-native";

import { NOTIFICATION_CONFIG } from "@/constants/config";
import type {
  LocalReminderMode,
  NormalizedNotificationMessage,
  NotificationDeviceStatus,
  NotificationPermissionState,
  PushRegistrationResult,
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

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function mapPermissionStatus(status: Notifications.PermissionStatus): NotificationPermissionState {
  if (status === Notifications.PermissionStatus.GRANTED) return "granted";
  if (status === Notifications.PermissionStatus.DENIED) return "denied";
  return "undetermined";
}

function getEasProjectId(): string | undefined {
  const fromExpo = Constants.expoConfig?.extra?.eas?.projectId;
  if (typeof fromExpo === "string" && fromExpo.trim().length > 0) return fromExpo.trim();
  const fromEas = Constants.easConfig?.projectId;
  if (typeof fromEas === "string" && fromEas.trim().length > 0) return fromEas.trim();
  return undefined;
}

function normalizeNotification(notification: Notifications.Notification): NormalizedNotificationMessage {
  return {
    identifier: notification.request.identifier,
    title: notification.request.content.title,
    body: notification.request.content.body,
    data: notification.request.content.data,
  };
}

/** Membaca status perangkat fisik dan izin notifikasi saat ini tanpa memunculkan dialog OS. */
export async function getNotificationDeviceStatus(): Promise<NotificationDeviceStatus> {
  const isPhysicalDevice = Device.isDevice;
  try {
    const permission = await Notifications.getPermissionsAsync();
    return { isPhysicalDevice, permissionStatus: mapPermissionStatus(permission.status) };
  } catch (error) {
    console.error("[pushNotificationService.getNotificationDeviceStatus]", error);
    return { isPhysicalDevice, permissionStatus: "undetermined" };
  }
}

function isAndroidExpoGo(): boolean {
  return Platform.OS === "android" && isRunningInExpoGo();
}

/** Menyiapkan channel notifikasi Android (Android 8.0+) dengan prioritas tinggi. */
export async function setupPushNotificationChannel(): Promise<boolean> {
  if (Platform.OS !== "android" || isAndroidExpoGo()) return false;
  try {
    await Notifications.setNotificationChannelAsync(NOTIFICATION_CONFIG.PUSH_CHANNEL_ID, {
      name: NOTIFICATION_CONFIG.PUSH_CHANNEL_NAME,
      importance: AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
    });
    return true;
  } catch (error) {
    console.warn("[pushNotificationService.setupPushNotificationChannel]", error);
    return false;
  }
}

/** Memeriksa dan meminta izin notifikasi perangkat tanpa melempar error ke UI. */
export async function ensureNotificationPermission(): Promise<NotificationPermissionState> {
  try {
    const existing = await Notifications.getPermissionsAsync();
    if (existing.granted) return "granted";
    const requested = await Notifications.requestPermissionsAsync();
    return mapPermissionStatus(requested.status);
  } catch (error) {
    console.error("[pushNotificationService.ensureNotificationPermission]", error);
    return "denied";
  }
}

/** Menjalankan 3-way handshake registrasi ExponentPushToken: perangkat fisik, channel, izin, dan projectId. */
export async function registerForPushNotificationsAsync(): Promise<PushRegistrationResult> {
  const isPhysicalDevice = Device.isDevice;
  let permissionStatus: NotificationPermissionState = "undetermined";
  try {
    await setupPushNotificationChannel();
    if (!isPhysicalDevice) {
      return {
        token: null,
        permissionStatus,
        isPhysicalDevice: false,
        errorMessage: "Push token jarak jauh hanya tersedia di perangkat fisik, bukan emulator/simulator.",
      };
    }

    if (isAndroidExpoGo()) {
      return {
        token: null,
        permissionStatus,
        isPhysicalDevice: true,
        errorMessage: "Push jarak jauh Android tidak tersedia di Expo Go. Gunakan Standalone APK untuk menguji remote push.",
      };
    }

    permissionStatus = await ensureNotificationPermission();
    if (permissionStatus !== "granted") {
      return {
        token: null,
        permissionStatus,
        isPhysicalDevice: true,
        errorMessage: "Izin notifikasi ditolak. Aktifkan izin notifikasi di pengaturan perangkat.",
      };
    }

    const projectId = getEasProjectId();
    if (projectId === undefined) {
      return {
        token: null,
        permissionStatus,
        isPhysicalDevice: true,
        errorMessage: "projectId EAS belum dikonfigurasi di app.json (extra.eas.projectId).",
      };
    }

    const tokenResponse = await Notifications.getExpoPushTokenAsync({ projectId });
    return { token: tokenResponse.data, permissionStatus, isPhysicalDevice: true, errorMessage: null };
  } catch (error) {
    console.error("[pushNotificationService.registerForPushNotificationsAsync]", error);
    return { token: null, permissionStatus, isPhysicalDevice, errorMessage: "Gagal mengambil ExponentPushToken dari server Expo." };
  }
}

function buildLocalTrigger(mode: LocalReminderMode, delaySeconds: number): Notifications.NotificationTriggerInput {
  const channelId = Platform.OS === "android" ? NOTIFICATION_CONFIG.PUSH_CHANNEL_ID : undefined;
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

/** Menjadwalkan pengingat dzikir harian (`morning` atau `evening`) pada jam & menit pilihan pengguna. */
export async function scheduleDailyDhikrSlotReminder(
  slot: DhikrReminderSlot,
  hour: number,
  minute: number,
): Promise<ScheduledDailyDhikrResult> {
  await setupPushNotificationChannel();
  const permissionStatus = await ensureNotificationPermission();
  if (permissionStatus !== "granted") {
    throw new Error("Izin notifikasi belum diberikan. Aktifkan izin terlebih dahulu.");
  }
  const channelId = Platform.OS === "android" ? NOTIFICATION_CONFIG.PUSH_CHANNEL_ID : undefined;
  const content = buildDailyDhikrSlotContent(slot, hour, minute);
  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: content.title,
      body: content.body,
      sound: "default",
      data: { screen: content.targetRoute, source: `daily-dhikr-${slot}` },
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, ...(channelId !== undefined ? { channelId } : {}) },
  });
  return { id, hour, minute };
}

/** Menjadwalkan satu pengingat fleksibel untuk semua hari terpilih. */
export async function scheduleFlexibleReminder(
  item: Pick<FlexibleReminderSetting, "id" | "label" | "hour" | "minute" | "days" | "dhikrId">,
): Promise<string[]> {
  await setupPushNotificationChannel();
  const permissionStatus = await ensureNotificationPermission();
  if (permissionStatus !== "granted") {
    throw new Error("Izin notifikasi belum diberikan. Aktifkan izin terlebih dahulu.");
  }
  const channelId = Platform.OS === "android" ? NOTIFICATION_CONFIG.PUSH_CHANNEL_ID : undefined;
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

/** Membatalkan beberapa notifikasi lokal terjadwal sekaligus. */
export async function cancelLocalReminderIds(notificationIds: string[]): Promise<void> {
  for (const id of notificationIds) {
    try {
      await Notifications.cancelScheduledNotificationAsync(id);
    } catch (error) {
      console.warn("[pushNotificationService.cancelLocalReminderIds]", error);
    }
  }
}

/** Menjadwalkan notifikasi lokal berdasarkan mode: `instant`, `delayed`, atau `daily`. */
export async function scheduleLocalReminder(
  mode: LocalReminderMode,
  customDelaySeconds: number = NOTIFICATION_CONFIG.DEFAULT_DELAY_SECONDS,
): Promise<ScheduledLocalReminder> {
  await setupPushNotificationChannel();
  const permissionStatus = await ensureNotificationPermission();
  if (permissionStatus !== "granted") {
    throw new Error("Izin notifikasi belum diberikan. Aktifkan izin terlebih dahulu.");
  }
  const content = buildLocalReminderContent(mode, customDelaySeconds);
  const id = await Notifications.scheduleNotificationAsync({
    content: { title: content.title, body: content.body, sound: "default", data: { screen: getDefaultLocalReminderRoute(mode), source: `local-${mode}` } },
    trigger: buildLocalTrigger(mode, customDelaySeconds),
  });
  return { id, mode, title: content.title, scheduledAt: Date.now() };
}

/** Membatalkan satu notifikasi lokal terjadwal berdasarkan identifier-nya. */
export async function cancelLocalReminderById(notificationId: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
    console.error("[pushNotificationService.cancelLocalReminderById]", error);
    throw error;
  }
}

/** Menyalin ExponentPushToken ke clipboard perangkat. */
export async function copyPushTokenToClipboard(token: string): Promise<boolean> {
  try {
    await Clipboard.setStringAsync(token);
    return true;
  } catch (error) {
    console.error("[pushNotificationService.copyPushTokenToClipboard]", error);
    return false;
  }
}

/** Berlangganan notifikasi yang masuk saat aplikasi berada di Foreground. */
export function subscribeForegroundNotification(handler: (message: NormalizedNotificationMessage) => void): () => void {
  const sub = Notifications.addNotificationReceivedListener((notification) => handler(normalizeNotification(notification)));
  return () => sub.remove();
}

/** Berlangganan ketukan pengguna pada notifikasi (Background/Foreground). */
export function subscribeNotificationResponse(handler: (message: NormalizedNotificationMessage) => void): () => void {
  const sub = Notifications.addNotificationResponseReceivedListener((response) => handler(normalizeNotification(response.notification)));
  return () => sub.remove();
}

/** Mengambil respons notifikasi terakhir saat aplikasi dibuka dari kondisi Cold-Start. */
export async function getInitialNotificationResponse(): Promise<NormalizedNotificationMessage | null> {
  try {
    const response = await Notifications.getLastNotificationResponseAsync();
    return response !== null ? normalizeNotification(response.notification) : null;
  } catch (error) {
    console.error("[pushNotificationService.getInitialNotificationResponse]", error);
    return null;
  }
}
