/**
 * @file Context pengelola state sesi tasbih aktif yang terisolasi per akun pengguna.
 * @layer Context
 */

import * as Haptics from "expo-haptics";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";

import { SESSION_CONFIG, STORAGE_KEYS } from "@/constants/config";
import { useAuth } from "@/context/AuthContext";
import { useSessions } from "@/context/SessionsContext";
import { useSettings } from "@/context/SettingsContext";
import { DHIKR_LIST } from "@/data/dhikr";
import { useTapCooldown } from "@/hooks/useTapCooldown";
import { getStorageJson, setStorageJson } from "@/services/storageService";
import type { Dhikr } from "@/types/dhikr";
import type { ActiveSession } from "@/types/session";
import { sanitizeActiveSession } from "@/utils/activeSession";
import { clampTarget, getDhikrById } from "@/utils/dhikr";
import { buildUserStorageKey } from "@/utils/sessionSync";

interface ActiveSessionContextValue {
  hydrated: boolean;
  dhikr: Dhikr;
  count: number;
  target: number;
  completed: boolean;
  startedAt: number;
  increment: () => void;
  undo: () => void;
  reset: () => void;
  finish: () => void;
  selectDhikr: (dhikrId: string) => void;
  setTarget: (target: number) => void;
}

const defaultDhikr = DHIKR_LIST[0];

function createDefaultActive(): ActiveSession {
  return {
    dhikrId: defaultDhikr.id,
    target: defaultDhikr.target,
    count: 0,
    startedAt: Date.now(),
    completed: false,
  };
}

const ActiveSessionContext = createContext<ActiveSessionContextValue | null>(null);

function triggerHaptic(task: Promise<void>) {
  task.catch((error) => {
    console.warn("[ActiveSessionContext.haptics]", error);
  });
}

/** Provider state sesi tasbih aktif beserta persistensi terisolasi per akun ke AsyncStorage. */
export function ActiveSessionProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const userId = user?.id ?? null;
  const storageKey = buildUserStorageKey(STORAGE_KEYS.ACTIVE_SESSION, userId);

  const { addSession } = useSessions();
  const { hapticsEnabled, autoReset } = useSettings();
  const canTap = useTapCooldown();

  const [active, setActive] = useState<ActiveSession>(createDefaultActive);
  const [hydrated, setHydrated] = useState(false);
  const sessionSavedRef = useRef(false);
  const loadedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    let alive = true;

    async function loadActive(): Promise<void> {
      if (userId === null) {
        loadedKeyRef.current = null;
        sessionSavedRef.current = false;
        await Promise.resolve();
        if (!alive) return;
        setActive(createDefaultActive());
        setHydrated(true);
        return;
      }

      const parsed = await getStorageJson(storageKey, sanitizeActiveSession);
      if (!alive) return;

      loadedKeyRef.current = storageKey;
      if (parsed) {
        sessionSavedRef.current = parsed.completed;
        setActive(parsed);
      } else {
        sessionSavedRef.current = false;
        setActive(createDefaultActive());
      }
      setHydrated(true);
    }

    void loadActive();
    return () => {
      alive = false;
    };
  }, [authLoading, storageKey, userId]);

  useEffect(() => {
    if (!hydrated || userId === null || loadedKeyRef.current !== storageKey) return;
    const timer = setTimeout(() => {
      void setStorageJson(storageKey, active);
    }, SESSION_CONFIG.SAVE_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [active, hydrated, storageKey, userId]);

  const dhikr = getDhikrById(active.dhikrId);

  const increment = useCallback(() => {
    if (!canTap()) return;
    if (hapticsEnabled) triggerHaptic(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
    setActive((prev) => {
      if (prev.completed) return prev;
      const count = prev.count + 1;
      return { ...prev, count, completed: count >= prev.target };
    });
  }, [canTap, hapticsEnabled]);

  const undo = useCallback(() => {
    setActive((prev) => {
      if (prev.completed || prev.count === 0) return prev;
      return { ...prev, count: prev.count - 1 };
    });
  }, []);

  const reset = useCallback(() => {
    sessionSavedRef.current = false;
    setActive((prev) => ({ ...prev, count: 0, startedAt: Date.now(), completed: false }));
  }, []);

  const selectDhikr = useCallback(
    (dhikrId: string) => {
      const next = DHIKR_LIST.find((d) => d.id === dhikrId);
      if (!next || next.id === active.dhikrId) return;
      if (hapticsEnabled) triggerHaptic(Haptics.selectionAsync());
      sessionSavedRef.current = false;
      setActive({
        dhikrId: next.id,
        target: next.target,
        count: 0,
        startedAt: Date.now(),
        completed: false,
      });
    },
    [active.dhikrId, hapticsEnabled],
  );

  const setTarget = useCallback((value: number) => {
    const target = clampTarget(value);
    setActive((prev) => ({ ...prev, target, completed: prev.count >= target }));
  }, []);

  const finish = useCallback(() => {
    if (active.count > 0 && !sessionSavedRef.current) {
      sessionSavedRef.current = true;
      addSession({
        id: `${active.dhikrId}-${Date.now()}`,
        dhikrId: active.dhikrId,
        count: active.count,
        target: active.target,
        startedAt: active.startedAt,
        finishedAt: Date.now(),
      });
    }
    reset();
  }, [active, addSession, reset]);

  useEffect(() => {
    if (!active.completed || sessionSavedRef.current) return;
    sessionSavedRef.current = true;
    addSession({
      id: `${active.dhikrId}-${Date.now()}`,
      dhikrId: active.dhikrId,
      count: active.count,
      target: active.target,
      startedAt: active.startedAt,
      finishedAt: Date.now(),
    });
    if (hapticsEnabled) {
      triggerHaptic(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
    }
    if (autoReset) {
      const timer = setTimeout(reset, SESSION_CONFIG.AUTO_RESET_DELAY_MS);
      return () => clearTimeout(timer);
    }
  }, [
    active.completed,
    active.count,
    active.dhikrId,
    active.target,
    active.startedAt,
    addSession,
    hapticsEnabled,
    autoReset,
    reset,
  ]);

  return (
    <ActiveSessionContext.Provider
      value={{
        hydrated,
        dhikr,
        count: active.count,
        target: active.target,
        completed: active.completed,
        startedAt: active.startedAt,
        increment,
        undo,
        reset,
        finish,
        selectDhikr,
        setTarget,
      }}
    >
      {children}
    </ActiveSessionContext.Provider>
  );
}

/**
 * Hook untuk mengakses state dan aksi sesi tasbih aktif.
 *
 * @returns Nilai context sesi aktif.
 * @throws Error bila dipanggil di luar `ActiveSessionProvider`.
 */
export function useActiveSession() {
  const ctx = useContext(ActiveSessionContext);
  if (!ctx) {
    throw new Error("useActiveSession harus dipakai di dalam ActiveSessionProvider");
  }
  return ctx;
}
