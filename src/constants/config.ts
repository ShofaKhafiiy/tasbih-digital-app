/**
 * @file Konfigurasi terpusat aplikasi (kunci storage, batas sesi, jadwal salat, kompas Kiblat, dan notifikasi).
 * @layer Constants
 */

/** Kunci penyimpanan lokal AsyncStorage yang dipakai di seluruh context. */
export const STORAGE_KEYS = {
  ACTIVE_SESSION: "@tasbih/active/v1",
  SESSIONS: "@tasbih/sessions/v1",
  SETTINGS: "@tasbih/settings/v1",
  CUSTOM_CONTENT: "@tasbih/custom/v1",
} as const;

/** Batas dan parameter perilaku sesi penghitungan tasbih. */
export const SESSION_CONFIG = {
  MAX_SAVED_SESSIONS: 500,
  SAVE_DEBOUNCE_MS: 350,
  AUTO_RESET_DELAY_MS: 5000,
  COMPLETION_SNAPSHOT_MS: 5000,
  DEFAULT_TAP_COOLDOWN_MS: 120,
  TARGET_MIN: 1,
  TARGET_MAX: 9999,
  QUICK_TARGETS: [33, 99, 100, 1000],
} as const;

/** Konfigurasi API jadwal salat dan pengingat notifikasi lokal. */
export const PRAYER_CONFIG = {
  API_URL: "https://api.aladhan.com/v1/timingsByCity",
  COORDS_API_URL: "https://api.aladhan.com/v1/timings",
  CALCULATION_METHOD: 20,
  REQUEST_TIMEOUT_MS: 8000,
  DEFAULT_CITY: "Malang",
  DEFAULT_COUNTRY: "Indonesia",
  REMINDER_LEAD_MINUTES: 15,
  NOTIFICATION_CHANNEL_ID: "prayer-reminders",
  NOTIFICATION_CHANNEL_NAME: "Pengingat Waktu Sholat",
  NOTIFICATION_TAG: "prayer-reminder",
} as const;

/** Batas dan parameter validasi autentikasi pengguna. */
export const AUTH_CONFIG = {
  MIN_PASSWORD_LENGTH: 6,
} as const;

/** Konfigurasi ukuran area manik, batas ukuran cincin, dan kamera 3D. */
export const BEAD_CONFIG = {
  HOME_RING_MIN: 168,
  HOME_RING_MAX: 296,
  FOCUS_RING_MIN: 200,
  FOCUS_RING_MAX: 320,
  CAMERA_Z: 4.6,
  CAMERA_FOV: 42,
  MARKER_SCALE: 1.35,
} as const;

/** Konfigurasi koordinat Ka'bah dan parameter sensor Kompas Kiblat. */
export const QIBLA_CONFIG = {
  KAABA_LAT: 21.4225,
  KAABA_LNG: 39.8262,
  MAGNETOMETER_INTERVAL_MS: 100,
  ALIGNED_THRESHOLD_DEG: 5,
} as const;

/** Nama tabel cloud Supabase yang digunakan untuk sinkronisasi data pengguna. */
export const SUPABASE_TABLES = {
  DHIKR_SESSIONS: "dhikr_sessions",
} as const;

/** Informasi versi aplikasi dan ambang pemicu diagnostik tersembunyi. */
export const APP_CONFIG = {
  VERSION: "1.0.0",
  DIAGNOSTICS_TAP_COUNT: 5,
  DIAGNOSTICS_TAP_WINDOW_MS: 2000,
  CLOCK_TICK_INTERVAL_MS: 30_000,
  SHEET_SWITCH_DELAY_MS: 180,
} as const;

/** Konfigurasi channel push, jadwal pengingat dzikir, dan fallback deep linking. */
export const NOTIFICATION_CONFIG = {
  PUSH_CHANNEL_ID: "tasbih-push-notifications",
  PUSH_CHANNEL_NAME: "Notifikasi & Pengingat Dzikir",
  DEFAULT_DELAY_SECONDS: 5,
  DAILY_DHIKR_HOUR: 18,
  DAILY_DHIKR_MINUTE: 30,
  MORNING_DHIKR_HOUR: 6,
  MORNING_DHIKR_MINUTE: 0,
  EVENING_DHIKR_HOUR: 18,
  EVENING_DHIKR_MINUTE: 0,
  TIME_STEP_MINUTES: 15,
  RESCHEDULE_DEBOUNCE_MS: 400,
  COPY_FEEDBACK_DURATION_MS: 2000,
  DEFAULT_FALLBACK_ROUTE: "/(tabs)",
  EXPO_PUSH_ENDPOINT: "https://exp.host/--/api/v2/push/send",
} as const;