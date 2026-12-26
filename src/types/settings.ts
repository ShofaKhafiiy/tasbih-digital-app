/**
 * @file Kontrak tipe data untuk pengaturan preferensi aplikasi dan pengingat ibadah.
 * @layer Types
 */

/** Mode tema tampilan yang dapat dipilih pengguna. */
export type ThemeMode = "system" | "light" | "dark";

/** Slot waktu pengingat dzikir harian (pagi atau petang). */
export type DhikrReminderSlot = "morning" | "evening";

/** Konfigurasi tersimpan untuk satu jadwal pengingat dzikir harian. */
export interface DailyDhikrReminderSetting {
  enabled: boolean;
  hour: number;
  minute: number;
  notificationId: string | null;
}

/** Preferensi seluruh pengingat ibadah yang disimpan secara lokal. */
export interface ReminderSettings {
  prayerEnabled: boolean;
  morning: DailyDhikrReminderSetting;
  evening: DailyDhikrReminderSetting;
}

/** Struktur lengkap preferensi aplikasi yang disimpan secara lokal. */
export interface AppSettings {
  hapticsEnabled: boolean;
  autoReset: boolean;
  ambient3D: boolean;
  themeMode: ThemeMode;
  reminders: ReminderSettings;
}
