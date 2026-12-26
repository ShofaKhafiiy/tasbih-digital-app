/**
 * @file Context pengaturan preferensi pengguna (tema, haptics, auto-reset, efek 3D, dan pengingat ibadah).
 * @layer Context
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ReactNode } from "react";

import { NOTIFICATION_CONFIG, STORAGE_KEYS } from "@/constants/config";
import { getStorageJson, setStorageJson } from "@/services/storageService";
import type {
  AppSettings,
  DailyDhikrReminderSetting,
  DhikrReminderSlot,
  ReminderSettings,
  ThemeMode,
} from "@/types/settings";

export type { AppSettings, ThemeMode };

interface SettingsContextValue extends AppSettings {
  hydrated: boolean;
  toggleHaptics: () => void;
  toggleAutoReset: () => void;
  setAmbient3D: (enabled: boolean) => void;
  toggleAmbient3D: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  setPrayerRemindersEnabled: (enabled: boolean) => void;
  updateDhikrReminder: (
    slot: DhikrReminderSlot,
    patch: Partial<DailyDhikrReminderSetting>,
  ) => void;
}

const DEFAULT_REMINDERS: ReminderSettings = {
  prayerEnabled: true,
  morning: {
    enabled: false,
    hour: NOTIFICATION_CONFIG.MORNING_DHIKR_HOUR,
    minute: NOTIFICATION_CONFIG.MORNING_DHIKR_MINUTE,
    notificationId: null,
  },
  evening: {
    enabled: false,
    hour: NOTIFICATION_CONFIG.EVENING_DHIKR_HOUR,
    minute: NOTIFICATION_CONFIG.EVENING_DHIKR_MINUTE,
    notificationId: null,
  },
};

const DEFAULT_SETTINGS: AppSettings = {
  hapticsEnabled: true,
  autoReset: false,
  ambient3D: true,
  themeMode: "system",
  reminders: DEFAULT_REMINDERS,
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

function sanitizeDhikrSlot(
  raw: unknown,
  fallback: DailyDhikrReminderSetting,
): DailyDhikrReminderSetting {
  if (!raw || typeof raw !== "object") return fallback;
  const v = raw as Record<string, unknown>;
  const hour =
    typeof v.hour === "number" && Number.isInteger(v.hour) && v.hour >= 0 && v.hour <= 23
      ? v.hour
      : fallback.hour;
  const minute =
    typeof v.minute === "number" && Number.isInteger(v.minute) && v.minute >= 0 && v.minute <= 59
      ? v.minute
      : fallback.minute;
  const notificationId =
    typeof v.notificationId === "string" && v.notificationId.length > 0
      ? v.notificationId
      : null;

  return {
    enabled: typeof v.enabled === "boolean" ? v.enabled : fallback.enabled,
    hour,
    minute,
    notificationId,
  };
}

function sanitizeReminders(raw: unknown): ReminderSettings {
  if (!raw || typeof raw !== "object") return DEFAULT_REMINDERS;
  const v = raw as Record<string, unknown>;
  return {
    prayerEnabled:
      typeof v.prayerEnabled === "boolean" ? v.prayerEnabled : DEFAULT_REMINDERS.prayerEnabled,
    morning: sanitizeDhikrSlot(v.morning, DEFAULT_REMINDERS.morning),
    evening: sanitizeDhikrSlot(v.evening, DEFAULT_REMINDERS.evening),
  };
}

function sanitize(raw: unknown): Partial<AppSettings> | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Record<string, unknown>;
  const next: Partial<AppSettings> = {};

  if (typeof value.hapticsEnabled === "boolean") next.hapticsEnabled = value.hapticsEnabled;
  if (typeof value.autoReset === "boolean") next.autoReset = value.autoReset;
  if (typeof value.ambient3D === "boolean") next.ambient3D = value.ambient3D;
  if (value.themeMode === "system" || value.themeMode === "light" || value.themeMode === "dark") {
    next.themeMode = value.themeMode;
  }
  if (value.reminders !== undefined) {
    next.reminders = sanitizeReminders(value.reminders);
  }
  return next;
}

/** Provider pengaturan aplikasi dengan sinkronisasi otomatis ke AsyncStorage. */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let alive = true;
    getStorageJson(STORAGE_KEYS.SETTINGS, sanitize)
      .then((parsed) => {
        if (!alive || !parsed) return;
        setSettings({
          ...DEFAULT_SETTINGS,
          ...parsed,
          reminders: parsed.reminders ?? DEFAULT_REMINDERS,
        });
      })
      .finally(() => {
        if (alive) setHydrated(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    void setStorageJson(STORAGE_KEYS.SETTINGS, settings);
  }, [settings, hydrated]);

  const toggleHaptics = useCallback(
    () => setSettings((s) => ({ ...s, hapticsEnabled: !s.hapticsEnabled })),
    [],
  );
  const toggleAutoReset = useCallback(
    () => setSettings((s) => ({ ...s, autoReset: !s.autoReset })),
    [],
  );
  const setAmbient3D = useCallback(
    (enabled: boolean) => setSettings((s) => ({ ...s, ambient3D: enabled })),
    [],
  );
  const toggleAmbient3D = useCallback(
    () => setSettings((s) => ({ ...s, ambient3D: !s.ambient3D })),
    [],
  );
  const setThemeMode = useCallback(
    (mode: ThemeMode) => setSettings((s) => ({ ...s, themeMode: mode })),
    [],
  );
  const setPrayerRemindersEnabled = useCallback(
    (enabled: boolean) =>
      setSettings((s) => ({ ...s, reminders: { ...s.reminders, prayerEnabled: enabled } })),
    [],
  );
  const updateDhikrReminder = useCallback(
    (slot: DhikrReminderSlot, patch: Partial<DailyDhikrReminderSetting>) =>
      setSettings((s) => ({
        ...s,
        reminders: {
          ...s.reminders,
          [slot]: { ...s.reminders[slot], ...patch },
        },
      })),
    [],
  );

  return (
    <SettingsContext.Provider
      value={{
        ...settings,
        hydrated,
        toggleHaptics,
        toggleAutoReset,
        setAmbient3D,
        toggleAmbient3D,
        setThemeMode,
        setPrayerRemindersEnabled,
        updateDhikrReminder,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

/**
 * Hook untuk membaca dan mengubah pengaturan preferensi aplikasi.
 *
 * @returns Nilai context pengaturan beserta setter/toggle-nya.
 * @throws Error bila dipanggil di luar `SettingsProvider`.
 */
export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error("useSettings harus dipakai di dalam SettingsProvider");
  }
  return ctx;
}
