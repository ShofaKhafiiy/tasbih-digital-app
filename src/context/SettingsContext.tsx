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
  FlexibleReminderSetting,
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
  upsertReminderItem: (item: FlexibleReminderSetting) => void;
  removeReminderItem: (id: string) => void;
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
  items: [],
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

function sanitizeReminderItems(raw: unknown): FlexibleReminderSetting[] {
  if (!Array.isArray(raw)) return [];
  const items: FlexibleReminderSetting[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const v = entry as Record<string, unknown>;
    if (typeof v.id !== "string") continue;
    const hour = typeof v.hour === "number" && Number.isInteger(v.hour) && v.hour >= 0 && v.hour <= 23 ? v.hour : null;
    const minute = typeof v.minute === "number" && Number.isInteger(v.minute) && v.minute >= 0 && v.minute <= 59 ? v.minute : null;
    if (hour === null || minute === null) continue;
    const days = Array.isArray(v.days) ? v.days.filter((d): d is number => typeof d === "number" && d >= 1 && d <= 7) : [1,2,3,4,5,6,7];
    const notificationIds = Array.isArray(v.notificationIds) ? v.notificationIds.filter((x): x is string => typeof x === "string") : [];
    items.push({
      id: v.id,
      label: typeof v.label === "string" && v.label.trim() ? v.label : "Pengingat dzikir",
      hour, minute,
      days: days.length > 0 ? days : [1,2,3,4,5,6,7],
      dhikrId: typeof v.dhikrId === "string" ? v.dhikrId : null,
      enabled: v.enabled === true,
      notificationIds,
    });
  }
  return items;
}

function migrateReminderItems(morning: DailyDhikrReminderSetting, evening: DailyDhikrReminderSetting): FlexibleReminderSetting[] {
  const items: FlexibleReminderSetting[] = [];
  if (morning.enabled || morning.notificationId) {
    items.push({ id: "legacy-morning", label: "Dzikir pagi", hour: morning.hour, minute: morning.minute, days: [1,2,3,4,5,6,7], dhikrId: "subhanallah", enabled: morning.enabled, notificationIds: morning.notificationId ? [morning.notificationId] : [] });
  }
  if (evening.enabled || evening.notificationId) {
    items.push({ id: "legacy-evening", label: "Dzikir petang", hour: evening.hour, minute: evening.minute, days: [1,2,3,4,5,6,7], dhikrId: null, enabled: evening.enabled, notificationIds: evening.notificationId ? [evening.notificationId] : [] });
  }
  return items;
}

function sanitizeReminders(raw: unknown): ReminderSettings {
  if (!raw || typeof raw !== "object") return DEFAULT_REMINDERS;
  const v = raw as Record<string, unknown>;
  const morning = sanitizeDhikrSlot(v.morning, DEFAULT_REMINDERS.morning);
  const evening = sanitizeDhikrSlot(v.evening, DEFAULT_REMINDERS.evening);
  const hasItems = Array.isArray(v.items);
  const items = hasItems ? sanitizeReminderItems(v.items) : migrateReminderItems(morning, evening);
  return {
    prayerEnabled: typeof v.prayerEnabled === "boolean" ? v.prayerEnabled : DEFAULT_REMINDERS.prayerEnabled,
    morning, evening, items,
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

  const upsertReminderItem = useCallback((item: FlexibleReminderSetting) => {
    setSettings((s) => {
      const items = s.reminders.items ?? [];
      const exists = items.some((x) => x.id === item.id);
      const next = exists ? items.map((x) => (x.id === item.id ? item : x)) : [...items, item];
      return { ...s, reminders: { ...s.reminders, items: next } };
    });
  }, []);

  const removeReminderItem = useCallback((id: string) => {
    setSettings((s) => ({
      ...s,
      reminders: { ...s.reminders, items: (s.reminders.items ?? []).filter((x) => x.id !== id) },
    }));
  }, []);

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
        upsertReminderItem,
        removeReminderItem,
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
