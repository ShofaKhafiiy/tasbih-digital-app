/**
 * @file Custom hook untuk mengelola daftar entri jurnal cloud beserta aksi tambah, hapus, dan refresh.
 * @layer Hooks
 */

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  createEntry,
  deleteEntry,
  fetchEntries,
} from "@/services/entryService";
import type { CloudListDisplayItem, EntryItem, MutationResult } from "@/types";

/** Nilai kembalian hook `useEntries`. */
export interface UseEntriesResult {
  items: CloudListDisplayItem[];
  isLoading: boolean;
  isRefreshing: boolean;
  isSubmitting: boolean;
  errorMessage: string | null;
  refresh: () => Promise<MutationResult>;
  addItem: (content: string, userId?: string) => Promise<MutationResult>;
  removeItem: (id: string) => Promise<MutationResult>;
}

/**
 * Mengelola pengambilan, penambahan, dan penghapusan data entri cloud dari Supabase.
 *
 * @returns State daftar entri, indikator loading/refresh/submit, serta aksi mutasi.
 */
export function useEntries(): UseEntriesResult {
  const [entries, setEntries] = useState<EntryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const refresh = useCallback(async (): Promise<MutationResult> => {
    setIsRefreshing(true);
    const { data, error } = await fetchEntries();
    if (error) {
      setErrorMessage(error);
      setIsRefreshing(false);
      return { error };
    }
    setErrorMessage(null);
    setEntries(data);
    setIsRefreshing(false);
    return { error: null };
  }, []);

  useEffect(() => {
    let active = true;

    fetchEntries()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setErrorMessage(error);
        } else {
          setErrorMessage(null);
          setEntries(data);
        }
      })
      .catch((error) => {
        console.error("[useEntries.init]", error);
        if (active) setErrorMessage("Gagal memuat data entri.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const addItem = useCallback(
    async (content: string, userId?: string): Promise<MutationResult> => {
      if (isSubmitting) return { error: null };
      setIsSubmitting(true);
      const { error } = await createEntry(content, userId);
      setIsSubmitting(false);

      if (error) {
        return { error };
      }

      await refresh();
      return { error: null };
    },
    [isSubmitting, refresh]
  );

  const removeItem = useCallback(async (id: string): Promise<MutationResult> => {
    const { error } = await deleteEntry(id);
    if (error) {
      return { error };
    }
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
    return { error: null };
  }, []);

  const items = useMemo<CloudListDisplayItem[]>(
    () => entries.map((entry) => ({ id: entry.id, label: entry.content })),
    [entries]
  );

  return {
    items,
    isLoading,
    isRefreshing,
    isSubmitting,
    errorMessage,
    refresh,
    addItem,
    removeItem,
  };
}
