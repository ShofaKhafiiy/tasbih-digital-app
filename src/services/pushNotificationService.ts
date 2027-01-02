/**
 * @file Layanan izin, channel Android, registrasi ExponentPushToken, clipboard, dan listener siklus hidup notifikasi.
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
  NormalizedNotificationMessage, NotificationDeviceStatus,
  NotificationPermissionState, PushRegistrationResult,
} from "@/types";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true, shouldPlaySound: true, shouldSetBadge: false,
    shouldShowBanner: true, shouldShowList: true,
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

function isAndroidExpoGo(): boolean {
  return Platform.OS === "android" && isRunningInExpoGo();
}

/**
 * Mengembalikan ID channel Android untuk notifikasi push/dzikir.
 *
 * @returns ID channel pada Android, atau `undefined` pada platform lain.
 */
export function getAndroidChannelId(): string | undefined {
  return Platform.OS === "android" ? NOTIFICATION_CONFIG.PUSH_CHANNEL_ID : undefined;
}

/**
 * Membaca status perangkat fisik dan izin notifikasi saat ini tanpa memunculkan dialog OS.
 *
 * @returns Objek status `isPhysicalDevice` dan `permissionStatus`.
 */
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

/**
 * Menyiapkan channel notifikasi Android (Android 8.0+) dengan prioritas tinggi.
 *
 * @returns `true` bila channel berhasil dibuat, atau `false` bila dilewati/gagal.
 */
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

/**
 * Memeriksa dan meminta izin notifikasi perangkat tanpa melempar error ke UI.
 *
 * @returns Status izin notifikasi (`"granted"`, `"denied"`, atau `"undetermined"`).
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
 * Menyiapkan channel Android lalu memastikan izin notifikasi sudah berstatus `granted`.
 *
 * @throws Error bila pengguna belum memberikan izin notifikasi.
 */
export async function ensureChannelAndGrantedPermission(): Promise<void> {
  await setupPushNotificationChannel();
  const permissionStatus = await ensureNotificationPermission();
  if (permissionStatus !== "granted") {
    throw new Error("Izin notifikasi belum diberikan. Aktifkan izin terlebih dahulu.");
  }
}

/**
 * Menjalankan registrasi `ExponentPushToken` dengan validasi perangkat fisik, channel, izin, dan `projectId`.
 *
 * @returns Hasil registrasi token push beserta pesan error aman bila gagal.
 */
export async function registerForPushNotificationsAsync(): Promise<PushRegistrationResult> {
  const isPhysicalDevice = Device.isDevice;
  let permissionStatus: NotificationPermissionState = "undetermined";
  try {
    await setupPushNotificationChannel();
    if (!isPhysicalDevice) {
      return { token: null, permissionStatus, isPhysicalDevice: false, errorMessage: "Push token jarak jauh hanya tersedia di perangkat fisik, bukan emulator/simulator." };
    }
    if (isAndroidExpoGo()) {
      return { token: null, permissionStatus, isPhysicalDevice: true, errorMessage: "Push jarak jauh Android tidak tersedia di Expo Go. Gunakan Standalone APK untuk menguji remote push." };
    }
    permissionStatus = await ensureNotificationPermission();
    if (permissionStatus !== "granted") {
      return { token: null, permissionStatus, isPhysicalDevice: true, errorMessage: "Izin notifikasi ditolak. Aktifkan izin notifikasi di pengaturan perangkat." };
    }
    const projectId = getEasProjectId();
    if (projectId === undefined) {
      return { token: null, permissionStatus, isPhysicalDevice: true, errorMessage: "projectId EAS belum dikonfigurasi di app.json (extra.eas.projectId)." };
    }
    const tokenResponse = await Notifications.getExpoPushTokenAsync({ projectId });
    return { token: tokenResponse.data, permissionStatus, isPhysicalDevice: true, errorMessage: null };
  } catch (error) {
    console.error("[pushNotificationService.registerForPushNotificationsAsync]", error);
    return { token: null, permissionStatus, isPhysicalDevice, errorMessage: "Gagal mengambil ExponentPushToken dari server Expo." };
  }
}

/**
 * Menyalin `ExponentPushToken` ke clipboard perangkat.
 *
 * @param token - String `ExponentPushToken` yang akan disalin.
 * @returns `true` bila berhasil disalin ke clipboard, selain itu `false`.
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
 * Berlangganan notifikasi yang masuk saat aplikasi berada di foreground.
 *
 * @param handler - Callback penerima pesan notifikasi yang telah dinormalisasi.
 * @returns Fungsi cleanup untuk mencabut langganan listener (`.remove()`).
 */
export function subscribeForegroundNotification(handler: (message: NormalizedNotificationMessage) => void): () => void {
  const sub = Notifications.addNotificationReceivedListener((n) => handler(normalizeNotification(n)));
  return () => sub.remove();
}

/**
 * Berlangganan ketukan pengguna pada notifikasi (background/foreground).
 *
 * @param handler - Callback penerima pesan notifikasi yang diketuk.
 * @returns Fungsi cleanup untuk mencabut langganan listener (`.remove()`).
 */
export function subscribeNotificationResponse(handler: (message: NormalizedNotificationMessage) => void): () => void {
  const sub = Notifications.addNotificationResponseReceivedListener((r) => handler(normalizeNotification(r.notification)));
  return () => sub.remove();
}

/**
 * Mengambil respons notifikasi terakhir saat aplikasi dibuka dari kondisi cold-start.
 *
 * @returns Pesan notifikasi ternormalisasi, atau `null` bila tidak ada.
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
