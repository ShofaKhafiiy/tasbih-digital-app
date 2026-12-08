/**
 * @file Custom hook untuk mengelola daftar catatan cloud beserta aksi tambah, hapus, dan refresh.
 * @layer Hooks
 */

import { useCallback, useEffect, useMemo, useState } from "react";

import { createNote, deleteNote, fetchNotes } from "@/services/noteService";
import type { CloudListDisplayItem, MutationResult, NoteItem } from "@/types";

/** Nilai kembalian hook `useNotes`. */
export interface UseNotesResult {
  items: CloudListDisplayItem[];
  isLoading: boolean;
  isRefreshing: boolean;
  isSubmitting: boolean;
  errorMessage: string | null;
  refresh: () => Promise<MutationResult>;
  addItem: (content: string) => Promise<MutationResult>;
  removeItem: (id: string) => Promise<MutationResult>;
}

/**
 * Mengelola pengambilan, penambahan, dan penghapusan daftar catatan cloud dari Supabase.
 *
 * @returns State daftar catatan, indikator loading/refresh/submit, serta aksi mutasi.
 */
export function useNotes(): UseNotesResult {
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const refresh = useCallback(async (): Promise<MutationResult> => {
    setIsRefreshing(true);
    const { data, error } = await fetchNotes();
    if (error) {
      setErrorMessage(error);
      setIsRefreshing(false);
      return { error };
    }
    setErrorMessage(null);
    setNotes(data);
    setIsRefreshing(false);
    return { error: null };
  }, []);

  useEffect(() => {
    let active = true;

    fetchNotes()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setErrorMessage(error);
        } else {
          setErrorMessage(null);
          setNotes(data);
        }
      })
      .catch((error) => {
        console.error("[useNotes.init]", error);
        if (active) setErrorMessage("Gagal memuat catatan.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const addItem = useCallback(
    async (content: string): Promise<MutationResult> => {
      if (isSubmitting) return { error: null };
      setIsSubmitting(true);
      const { error } = await createNote(content);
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
    const { error } = await deleteNote(id);
    if (error) {
      return { error };
    }
    setNotes((prev) => prev.filter((note) => note.id !== id));
    return { error: null };
  }, []);

  const items = useMemo<CloudListDisplayItem[]>(
    () => notes.map((note) => ({ id: note.id, label: note.content })),
    [notes]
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
