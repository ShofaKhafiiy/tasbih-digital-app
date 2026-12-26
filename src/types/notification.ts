/**
 * @file Kontrak tipe data bersama untuk notifikasi lokal, push token, dan deep linking.
 * @layer Types
 */

/** Status izin pengiriman notifikasi pada perangkat. */
export type NotificationPermissionState = "granted" | "denied" | "undetermined";

/** Mode pemicu penjadwalan notifikasi lokal. */
export type LocalReminderMode = "instant" | "delayed" | "daily";

/** Sumber siklus hidup saat notifikasi diterima atau diketuk pengguna. */
export type NotificationLifecycleSource = "foreground" | "background" | "cold-start";

/** Ringkasan pengingat lokal yang sedang dijadwalkan untuk keperluan tampilan dan pembatalan. */
export interface ScheduledLocalReminder {
  id: string;
  mode: LocalReminderMode;
  title: string;
  scheduledAt: number;
}

/** Hasil proses validasi perangkat, izin, dan pengambilan ExponentPushToken. */
export interface PushRegistrationResult {
  token: string | null;
  permissionStatus: NotificationPermissionState;
  isPhysicalDevice: boolean;
  errorMessage: string | null;
}

/** Muatan JSON tervalidasi dari data notifikasi untuk perutean dalam aplikasi. */
export interface NotificationPayloadData {
  screen?: string;
  dhikrId?: string;
  source?: string;
  extra?: Record<string, unknown>;
}

/** Catatan kejadian notifikasi terakhir yang masuk atau diketuk pengguna. */
export interface NotificationLifecycleEvent {
  lifecycle: NotificationLifecycleSource;
  title: string;
  body: string;
  targetRoute: string;
  receivedAt: number;
}

/** State dasar pusat notifikasi yang dikelola oleh hook useNotificationCenter. */
export interface NotificationCenterState {
  expoPushToken: string | null;
  permissionStatus: NotificationPermissionState;
  isPhysicalDevice: boolean;
  activeReminder: ScheduledLocalReminder | null;
  isLoading: boolean;
  errorMessage: string | null;
  isCopied: boolean;
}

/** Data mentah notifikasi yang sudah dinormalisasi oleh layer service. */
export interface NormalizedNotificationMessage {
  identifier: string;
  title: string | null;
  body: string | null;
  data: unknown;
}

/** Status awal perangkat fisik dan izin notifikasi saat layar dibuka. */
export interface NotificationDeviceStatus {
  isPhysicalDevice: boolean;
  permissionStatus: NotificationPermissionState;
}

/** Hasil penjadwalan pengingat dzikir harian untuk satu slot waktu. */
export interface ScheduledDailyDhikrResult {
  id: string;
  hour: number;
  minute: number;
}
