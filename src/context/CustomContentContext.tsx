/**
 * @file Context konten dzikir/doa buatan pengguna yang disimpan lokal per akun.
 * @layer Context
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { STORAGE_KEYS } from "@/constants/config";
import { useAuth } from "@/context/AuthContext";
import { getStorageJson, setStorageJson } from "@/services/storageService";
import type { ContentKind, Dhikr } from "@/types/dhikr";
import { getDhikrById as resolveDhikr, isCustomContentId, mergeContent } from "@/utils/dhikr";
import { buildUserStorageKey } from "@/utils/sessionSync";

interface CustomContentContextValue {
  hydrated: boolean;
  customItems: Dhikr[];
  allItems: Dhikr[];
  saveItem: (item: Dhikr) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  getById: (id?: string) => Dhikr;
  isCustom: (id: string) => boolean;
}

const CustomContentContext = createContext<CustomContentContextValue | null>(null);

function sanitizeCustom(raw: unknown): Dhikr[] | null {
  if (!Array.isArray(raw)) return null;
  const items: Dhikr[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const v = entry as Record<string, unknown>;
    if (typeof v.id !== "string" || typeof v.name !== "string") continue;
    if (typeof v.arabic !== "string" || typeof v.description !== "string") continue;
    if (typeof v.target !== "number" || !Number.isFinite(v.target)) continue;
    const kind: ContentKind = v.kind === "doa" ? "doa" : "dzikr";
    items.push({
      id: v.id,
      name: v.name,
      arabic: v.arabic,
      description: v.description,
      target: Math.max(1, Math.min(9999, Math.round(v.target))),
      kind,
      source: "custom",
      archived: v.archived === true,
    });
  }
  return items;
}

/**
 * Menyediakan daftar konten dzikir/doa buatan pengguna yang terisolasi per akun.
 *
 * @param props - Komponen anak yang menerima daftar dan aksi konten kustom.
 * @returns Elemen Context Provider konten buatan pengguna.
 */
export function CustomContentProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const storageKey = buildUserStorageKey(STORAGE_KEYS.CUSTOM_CONTENT, userId);
  const [customItems, setCustomItems] = useState<Dhikr[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let alive = true;
    async function load() {
      if (userId === null) {
        if (alive) {
          setCustomItems([]);
          setHydrated(true);
        }
        return;
      }
      const parsed = await getStorageJson(storageKey, sanitizeCustom);
      if (!alive) return;
      setCustomItems(parsed ?? []);
      setHydrated(true);
    }
    void load();
    return () => {
      alive = false;
    };
  }, [storageKey, userId]);

  const persist = useCallback(
    async (next: Dhikr[]) => {
      setCustomItems(next);
      if (userId !== null) await setStorageJson(storageKey, next);
    },
    [storageKey, userId],
  );

  const saveItem = useCallback(
    async (item: Dhikr) => {
      const next = [...customItems.filter((x) => x.id !== item.id), item];
      await persist(next);
    },
    [customItems, persist],
  );

  const deleteItem = useCallback(
    async (id: string) => {
      await persist(
        customItems.map((x) => (x.id === id ? { ...x, archived: true } : x)),
      );
    },
    [customItems, persist],
  );

  const allItems = useMemo(() => mergeContent(customItems.filter((x) => !x.archived)), [customItems]);
  const getById = useCallback((id?: string) => resolveDhikr(id, customItems), [customItems]);
  const isCustom = useCallback((id: string) => isCustomContentId(id, customItems), [customItems]);

  const value = useMemo<CustomContentContextValue>(
    () => ({ hydrated, customItems, allItems, saveItem, deleteItem, getById, isCustom }),
    [allItems, customItems, deleteItem, getById, hydrated, isCustom, saveItem],
  );

  return (
    <CustomContentContext.Provider value={value}>
      {children}
    </CustomContentContext.Provider>
  );
}

/**
 * Mengakses daftar dan aksi pengelolaan konten dzikir/doa buatan pengguna.
 *
 * @returns Nilai context konten buatan pengguna.
 * @throws Error bila dipanggil di luar `CustomContentProvider`.
 */
export function useCustomContent() {
  const ctx = useContext(CustomContentContext);
  if (!ctx) throw new Error("useCustomContent harus dipakai di dalam CustomContentProvider");
  return ctx;
}
