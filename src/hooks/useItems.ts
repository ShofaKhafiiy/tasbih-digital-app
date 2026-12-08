/**
 * @file Custom hook untuk mengelola daftar item cloud beserta aksi tambah, hapus, dan refresh.
 * @layer Hooks
 */

import { useCallback, useEffect, useMemo, useState } from "react";

import { createItem, deleteItem, fetchItems } from "@/services/itemService";
import type { CloudItem, CloudListDisplayItem, MutationResult } from "@/types";

/** Nilai kembalian hook `useItems`. */
export interface UseItemsResult {
  items: CloudListDisplayItem[];
  isLoading: boolean;
  isRefreshing: boolean;
  isSubmitting: boolean;
  errorMessage: string | null;
  refresh: () => Promise<MutationResult>;
  addItem: (title: string) => Promise<MutationResult>;
  removeItem: (id: string) => Promise<MutationResult>;
}

/**
 * Mengelola pengambilan, penambahan, dan penghapusan daftar item cloud dari Supabase.
 *
 * @returns State daftar item, indikator loading/refresh/submit, serta aksi mutasi.
 */
export function useItems(): UseItemsResult {
  const [cloudItems, setCloudItems] = useState<CloudItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const refresh = useCallback(async (): Promise<MutationResult> => {
    setIsRefreshing(true);
    const { data, error } = await fetchItems();
    if (error) {
      setErrorMessage(error);
      setIsRefreshing(false);
      return { error };
    }
    setErrorMessage(null);
    setCloudItems(data);
    setIsRefreshing(false);
    return { error: null };
  }, []);

  useEffect(() => {
    let active = true;

    fetchItems()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setErrorMessage(error);
        } else {
          setErrorMessage(null);
          setCloudItems(data);
        }
      })
      .catch((error) => {
        console.error("[useItems.init]", error);
        if (active) setErrorMessage("Gagal memuat daftar item.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const addItem = useCallback(
    async (title: string): Promise<MutationResult> => {
      if (isSubmitting) return { error: null };
      setIsSubmitting(true);
      const { error } = await createItem(title);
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
    const { error } = await deleteItem(id);
    if (error) {
      return { error };
    }
    setCloudItems((prev) => prev.filter((item) => item.id !== id));
    return { error: null };
  }, []);

  const items = useMemo<CloudListDisplayItem[]>(
    () => cloudItems.map((item) => ({ id: item.id, label: item.title })),
    [cloudItems]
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
