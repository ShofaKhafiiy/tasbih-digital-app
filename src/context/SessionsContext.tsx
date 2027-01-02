/**
 * @file Context penyimpan riwayat sesi tasbih offline-first yang terisolasi per akun & tersinkron ke Supabase.
 * @layer Context
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";

import { SESSION_CONFIG, STORAGE_KEYS } from "@/constants/config";
import { useAuth } from "@/context/AuthContext";
import {
  clearCloudSessions,
  fetchCloudSessions,
  upsertCloudSession,
  upsertCloudSessionsBatch,
} from "@/services/sessionSyncService";
import { getStorageJson, setStorageJson } from "@/services/storageService";
import type { Session, SessionSyncStatus } from "@/types/session";
import {
  buildUserStorageKey,
  findLocalOnlySessions,
  mergeSessions,
  sanitizeSessions,
} from "@/utils/sessionSync";

interface SessionsContextValue {
  sessions: Session[];
  hydrated: boolean;
  syncStatus: SessionSyncStatus;
  addSession: (session: Session) => void;
  clearSessions: () => void;
}

const SessionsContext = createContext<SessionsContextValue | null>(null);

/**
 * Provider riwayat sesi tasbih offline-first per akun dengan sinkronisasi cloud Supabase.
 *
 * @param props - Komponen anak yang menerima state riwayat sesi.
 * @returns Elemen Context Provider riwayat sesi.
 */
export function SessionsProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const userId = user?.id ?? null;
  const storageKey = buildUserStorageKey(STORAGE_KEYS.SESSIONS, userId);

  const [sessions, setSessions] = useState<Session[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SessionSyncStatus>("idle");
  const loadedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    let alive = true;

    async function loadAndSync(): Promise<void> {
      if (userId === null) {
        loadedKeyRef.current = null;
        await Promise.resolve();
        if (!alive) return;
        setSessions([]);
        setSyncStatus("idle");
        setHydrated(true);
        return;
      }

      const localSessions = (await getStorageJson(storageKey, sanitizeSessions)) ?? [];
      if (!alive) return;

      loadedKeyRef.current = storageKey;
      setSessions(localSessions);
      setHydrated(true);
      setSyncStatus("syncing");

      const { sessions: remoteSessions, error } = await fetchCloudSessions(userId);
      if (!alive) return;

      if (error !== null) {
        setSyncStatus("offline");
        return;
      }

      const merged = mergeSessions(
        localSessions,
        remoteSessions,
        SESSION_CONFIG.MAX_SAVED_SESSIONS,
      );
      const localOnly = findLocalOnlySessions(localSessions, remoteSessions);
      setSessions(merged);

      if (localOnly.length > 0) {
        const ok = await upsertCloudSessionsBatch(userId, localOnly);
        if (alive) setSyncStatus(ok ? "synced" : "offline");
      } else {
        setSyncStatus("synced");
      }
    }

    void loadAndSync();
    return () => {
      alive = false;
    };
  }, [authLoading, storageKey, userId]);

  useEffect(() => {
    if (!hydrated || userId === null || loadedKeyRef.current !== storageKey) return;
    void setStorageJson(storageKey, sessions);
  }, [hydrated, sessions, storageKey, userId]);

  const addSession = useCallback(
    (session: Session) => {
      setSessions((prev) =>
        [session, ...prev].slice(0, SESSION_CONFIG.MAX_SAVED_SESSIONS),
      );
      if (userId !== null) {
        void upsertCloudSession(userId, session).then((ok) => {
          setSyncStatus(ok ? "synced" : "offline");
        });
      }
    },
    [userId],
  );

  const clearSessions = useCallback(() => {
    setSessions([]);
    if (userId !== null) {
      void clearCloudSessions(userId).then((ok) => {
        setSyncStatus(ok ? "synced" : "offline");
      });
    }
  }, [userId]);

  const value = useMemo<SessionsContextValue>(
    () => ({ sessions, hydrated, syncStatus, addSession, clearSessions }),
    [addSession, clearSessions, hydrated, sessions, syncStatus],
  );

  return (
    <SessionsContext.Provider value={value}>
      {children}
    </SessionsContext.Provider>
  );
}

/**
 * Hook untuk membaca daftar riwayat sesi, status sinkronisasi cloud, serta menambah/menghapus riwayat.
 *
 * @returns Nilai context riwayat sesi.
 * @throws Error bila dipanggil di luar `SessionsProvider`.
 */
export function useSessions() {
  const ctx = useContext(SessionsContext);
  if (!ctx) {
    throw new Error("useSessions harus dipakai di dalam SessionsProvider");
  }
  return ctx;
}
