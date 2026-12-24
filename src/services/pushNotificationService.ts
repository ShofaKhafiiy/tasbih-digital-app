/**
 * @file Service pembungkus expo-notifications, expo-device, expo-constants, dan expo-clipboard.
 * @layer Services
 */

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
  NotificationPermissionState,
  PushRegistrationResult,
  ScheduledLocalReminder,
} from "@/types";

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

/**
 * Menyiapkan channel notifikasi Android (Android 8.0+) dengan prioritas tinggi.
 *
 * @returns `true` jika channel berhasil dibuat di Android, atau `false` jika non-Android/gagal.
 */
export async function setupPushNotificationChannel(): Promise<boolean> {
  if (Platform.OS !== "android") return false;
  try {
    await Notifications.setNotificationChannelAsync(NOTIFICATION_CONFIG.PUSH_CHANNEL_ID, {
      name: NOTIFICATION_CONFIG.PUSH_CHANNEL_NAME,
      importance: AndroidImportance.MAX,
      sound: "default",
      vibrationPattern: [0, 250, 250, 250],
    });
    return true;
  } catch (error) {
    console.warn("[pushNotificationService.setupPushNotificationChannel]", error);
    return false;
  }
}

/**
 * Memeriksa dan meminta izin notifikasi perangkat tanpa melempar error ke UI.
 *
 * @returns Status izin notifikasi terbaru (`"granted"`, `"denied"`, atau `"undetermined"`).
 */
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

/**
 * Menjalankan 3-way handshake registrasi ExponentPushToken:
 * validasi `Device.isDevice`, channel Android, izin, dan `projectId` EAS.
 *
 * @returns Objek hasil registrasi berisi token, status izin, flag perangkat fisik, dan pesan error jika ada.
 */
export async function registerForPushNotificationsAsync(): Promise<PushRegistrationResult> {
  const isPhysicalDevice = Device.isDevice;
  try {
    await setupPushNotificationChannel();
    if (!isPhysicalDevice) {
      return {
        token: null,
        permissionStatus: "undetermined",
        isPhysicalDevice: false,
        errorMessage: "Push token jarak jauh hanya tersedia di perangkat fisik, bukan emulator/simulator.",
      };
    }

    const permissionStatus = await ensureNotificationPermission();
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
    return {
      token: null,
      permissionStatus: "undetermined",
      isPhysicalDevice,
      errorMessage: "Gagal mengambil ExponentPushToken dari server Expo.",
    };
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

function buildLocalContent(mode: LocalReminderMode): { title: string; body: string } {
  if (mode === "instant") {
    return { title: "Uji Notifikasi Instan", body: "Notifikasi lokal langsung berhasil ditampilkan di perangkatmu." };
  }
  if (mode === "delayed") {
    return {
      title: "Pengingat Dzikir Tertunda",
      body: `Pengingat dijadwalkan ${NOTIFICATION_CONFIG.DEFAULT_DELAY_SECONDS} detik dari saat ditekan.`,
    };
  }
  const hh = String(NOTIFICATION_CONFIG.DAILY_DHIKR_HOUR).padStart(2, "0");
  const mm = String(NOTIFICATION_CONFIG.DAILY_DHIKR_MINUTE).padStart(2, "0");
  return { title: "Pengingat Dzikir Harian", body: `Waktunya dzikir rutin harian pukul ${hh}:${mm}.` };
}

/**
 * Menjadwalkan notifikasi lokal berdasarkan mode: `instant`, `delayed`, atau `daily`.
 *
 * @param mode - Mode pemicu notifikasi lokal.
 * @param customDelaySeconds - Jeda detik khusus untuk mode `delayed` (opsional).
 * @returns Metadata pengingat lokal yang dijadwalkan termasuk `id` untuk pembatalan.
 * @throws {Error} Jika izin notifikasi belum diberikan oleh pengguna.
 */
export async function scheduleLocalReminder(
  mode: LocalReminderMode,
  customDelaySeconds: number = NOTIFICATION_CONFIG.DEFAULT_DELAY_SECONDS,
): Promise<ScheduledLocalReminder> {
  await setupPushNotificationChannel();
  const permissionStatus = await ensureNotificationPermission();
  if (permissionStatus !== "granted") {
    throw new Error("Izin notifikasi belum diberikan. Aktifkan izin terlebih dahulu.");
  }

  const content = buildLocalContent(mode);
  const trigger = buildLocalTrigger(mode, customDelaySeconds);
  const id = await Notifications.scheduleNotificationAsync({
    content: { title: content.title, body: content.body, sound: "default", data: { screen: "/notifications", source: `local-${mode}` } },
    trigger,
  });
  return { id, mode, title: content.title, scheduledAt: Date.now() };
}

/**
 * Membatalkan satu notifikasi lokal terjadwal berdasarkan identifier-nya.
 *
 * @param notificationId - Identifier unik notifikasi dari hasil `scheduleLocalReminder`.
 * @returns Promise yang selesai setelah notifikasi dibatalkan.
 * @throws {unknown} Error asli dari `expo-notifications` jika pembatalan gagal.
 */
export async function cancelLocalReminderById(notificationId: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
    console.error("[pushNotificationService.cancelLocalReminderById]", error);
    throw error;
  }
}

/**
 * Menyalin ExponentPushToken ke clipboard perangkat.
 *
 * @param token - String `ExponentPushToken[...]` yang akan disalin.
 * @returns `true` jika berhasil disalin, atau `false` jika gagal.
 */
export async function copyPushTokenToClipboard(token: string): Promise<boolean> {
  try {
    await Clipboard.setStringAsync(token);
    return true;
  } catch (error) {
    console.error("[pushNotificationService.copyPushTokenToClipboard]", error);
    return false;
  }
}

/**
 * Berlangganan notifikasi yang masuk saat aplikasi berada di Foreground.
 *
 * @param handler - Callback yang menerima pesan notifikasi ternormalisasi.
 * @returns Fungsi pembersih untuk melepas subscription saat unmount.
 */
export function subscribeForegroundNotification(handler: (message: NormalizedNotificationMessage) => void): () => void {
  const subscription = Notifications.addNotificationReceivedListener((notification) =>
    handler(normalizeNotification(notification)),
  );
  return () => subscription.remove();
}

/**
 * Berlangganan ketukan pengguna pada notifikasi (Background/Foreground).
 *
 * @param handler - Callback yang menerima pesan notifikasi ternormalisasi.
 * @returns Fungsi pembersih untuk melepas subscription saat unmount.
 */
export function subscribeNotificationResponse(handler: (message: NormalizedNotificationMessage) => void): () => void {
  const subscription = Notifications.addNotificationResponseReceivedListener((response) =>
    handler(normalizeNotification(response.notification)),
  );
  return () => subscription.remove();
}

/**
 * Mengambil respons notifikasi terakhir saat aplikasi dibuka dari kondisi Cold-Start.
 *
 * @returns Pesan notifikasi awal ternormalisasi jika ada, atau `null` jika tidak ada/gagal.
 */
export async function getInitialNotificationResponse(): Promise<NormalizedNotificationMessage | null> {
  try {
    const response = await Notifications.getLastNotificationResponseAsync();
    return response !== null ? normalizeNotification(response.notification) : null;
  } catch (error) {
    console.error("[pushNotificationService.getInitialNotificationResponse]", error);
    return null;
  }
}
