# 07 — Template Service Notifikasi Lokal (Modul 6)

Gunakan template ini untuk membuat service baru di `src/services/<fitur>NotificationService.ts` **tanpa menambah dependency baru** (`expo-notifications` dan `@react-native-async-storage/async-storage` sudah terpasang di proyek).

> **Catatan Deep Linking di `tasbih-digital-app`:**
> Proyek ini sudah memiliki listener ketukan notifikasi global di `src/hooks/useNotificationListeners.ts` yang membaca `data.screen` dan memvalidasinya terhadap `ALLOWED_STATIC_ROUTES` di `src/utils/notificationRouting.ts`.
> - Jika `data: { screen: "/counting" }`, `data: { screen: "/(tabs)/history" }`, atau `data: { screen: "/qibla" }` → **langsung jalan otomatis** saat notifikasi diketuk!
> - Jika ingin ketukan mengarah ke **halaman baru** (misal `"/m6-reminder"`), tambahkan `"/m6-reminder"` ke `ALLOWED_STATIC_ROUTES` di `src/utils/notificationRouting.ts`.

---

## Pondasi Bersama (Izin + Channel Android + Hapus ID Tetap)

Salin bagian ini di bagian atas file `src/services/<fitur>NotificationService.ts`:

```ts
/**
 * @file Service notifikasi lokal dengan channel Android dan identifier tetap agar tidak dobel.
 * @layer Services
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { Platform } from "react-native";

const CHANNEL_ID = "m6-local-channel";
const CHANNEL_NAME = "Pengingat Lokal";

/** Memastikan izin notifikasi lokal sudah diberikan. */
export async function ensureLocalNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

/** Menyiapkan channel notifikasi Android (wajib untuk Android 8.0+). */
export async function ensureLocalNotificationChannel(): Promise<void> {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: CHANNEL_NAME,
    importance: AndroidImportance.HIGH,
    sound: "default",
    vibrationPattern: [0, 200, 200, 200],
  });
}

/** Membatalkan jadwal & menghapus notifikasi yang tampil berdasarkan identifier tetap. */
export async function clearFixedNotification(identifier: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(identifier).catch(() => {});
  await Notifications.dismissNotificationAsync(identifier).catch(() => {});
}
```

---

## Bagian A — Notifikasi Terjadwal Harian (`DAILY`) + Simpan Status

Tambahkan fungsi berikut ke service jika memilih **Paket 1 (Notifikasi Terjadwal)**:

```ts
export const DAILY_REMINDER_ID = "m6-daily-reminder";
const DAILY_STORAGE_KEY = "@tasbih/m6_daily_reminder";

export interface DailyReminderPref {
  enabled: boolean;
  hour: number;
  minute: number;
}

/** Membaca status pengingat harian yang tersimpan di AsyncStorage. */
export async function loadDailyReminderPref(): Promise<DailyReminderPref> {
  try {
    const raw = await AsyncStorage.getItem(DAILY_STORAGE_KEY);
    if (!raw) return { enabled: false, hour: 7, minute: 0 };
    return JSON.parse(raw) as DailyReminderPref;
  } catch (error) {
    console.error("[m6NotificationService.loadDailyReminderPref]", error);
    return { enabled: false, hour: 7, minute: 0 };
  }
}

/** Mengaktifkan atau menonaktifkan pengingat harian dan menyimpan statusnya. */
export async function setDailyReminder(
  pref: DailyReminderPref,
  targetScreen: string = "/(tabs)"
): Promise<boolean> {
  await clearFixedNotification(DAILY_REMINDER_ID);

  if (!pref.enabled) {
    await AsyncStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(pref));
    return true;
  }

  const granted = await ensureLocalNotificationPermission();
  if (!granted) return false;
  await ensureLocalNotificationChannel();

  await Notifications.scheduleNotificationAsync({
    identifier: DAILY_REMINDER_ID,
    content: {
      title: "Pengingat Harian",
      body: `Waktunya dzikir harian (${String(pref.hour).padStart(2, "0")}:${String(pref.minute).padStart(2, "0")}).`,
      sound: "default",
      data: { screen: targetScreen },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: pref.hour,
      minute: pref.minute,
      ...(Platform.OS === "android" ? { channelId: CHANNEL_ID } : {}),
    },
  });

  await AsyncStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(pref));
  return true;
}
```

---

## Bagian B — Notifikasi Berbasis Kondisi Data

Tambahkan fungsi berikut ke service jika memilih **Paket 2 (Berbasis Kondisi Data)**:

```ts
export const CONDITION_NOTIF_ID = "m6-data-condition";

/**
 * Menyelaraskan notifikasi dengan kondisi data aplikasi:
 * - Jika `isConditionMet === true` → tampilkan notifikasi dengan identifier tetap (tidak dobel).
 * - Jika `isConditionMet === false` → hapus/batalkan notifikasi secara otomatis.
 */
export async function syncConditionNotification(
  isConditionMet: boolean,
  title: string,
  body: string,
  targetScreen: string = "/counting"
): Promise<boolean> {
  if (!isConditionMet) {
    await clearFixedNotification(CONDITION_NOTIF_ID);
    return false;
  }

  const granted = await ensureLocalNotificationPermission();
  if (!granted) return false;
  await ensureLocalNotificationChannel();

  await clearFixedNotification(CONDITION_NOTIF_ID);
  await Notifications.scheduleNotificationAsync({
    identifier: CONDITION_NOTIF_ID,
    content: {
      title,
      body,
      sound: "default",
      data: { screen: targetScreen },
    },
    trigger:
      Platform.OS === "android"
        ? {
            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: 1,
            repeats: false,
            channelId: CHANNEL_ID,
          }
        : null,
  });

  return true;
}
```

---

## Bagian C — Notifikasi Status Aktif (Ongoing / Sesi Berlangsung)

Tambahkan fungsi berikut ke service jika memilih **Paket 3 (Notifikasi Status Aktif)**:

```ts
export const ACTIVE_STATUS_NOTIF_ID = "m6-active-session";

/** Menampilkan notifikasi status aktif selama sesi berlangsung. */
export async function showActiveStatusNotification(
  title: string,
  body: string,
  targetScreen: string = "/counting"
): Promise<boolean> {
  const granted = await ensureLocalNotificationPermission();
  if (!granted) return false;
  await ensureLocalNotificationChannel();

  await clearFixedNotification(ACTIVE_STATUS_NOTIF_ID);
  await Notifications.scheduleNotificationAsync({
    identifier: ACTIVE_STATUS_NOTIF_ID,
    content: {
      title,
      body,
      sticky: true,
      autoDismiss: false,
      sound: false,
      data: { screen: targetScreen },
    },
    trigger:
      Platform.OS === "android"
        ? {
            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: 1,
            repeats: false,
            channelId: CHANNEL_ID,
          }
        : null,
  });

  return true;
}

/** Menghapus notifikasi status aktif saat sesi berakhir. */
export async function hideActiveStatusNotification(): Promise<void> {
  await clearFixedNotification(ACTIVE_STATUS_NOTIF_ID);
}
```
