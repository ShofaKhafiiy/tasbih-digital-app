/**
 * @file Layar catatan cloud dengan fitur tambah, hapus, dan pull-to-refresh.
 * @layer App / Screens
 */

import { router } from "expo-router";
import { useEffect } from "react";
import { Alert } from "react-native";

import CloudListView from "@/components/cloud/CloudListView";
import { useNotes } from "@/hooks/useNotes";

/** Layar catatan cloud terhubung ke `useNotes`. */
export default function NotesScreen() {
  const {
    items,
    isLoading,
    isRefreshing,
    isSubmitting,
    errorMessage,
    refresh,
    addItem,
    removeItem,
  } = useNotes();

  useEffect(() => {
    if (errorMessage) {
      Alert.alert("Gagal Memuat", errorMessage);
    }
  }, [errorMessage]);

  return (
    <CloudListView
      title="Catatan"
      subtitle="Tarik ke bawah untuk muat ulang"
      placeholder="Tambah catatan baru..."
      submitLabel="Simpan"
      items={items}
      isLoading={isLoading}
      isRefreshing={isRefreshing}
      isSubmitting={isSubmitting}
      onRefresh={refresh}
      onAdd={addItem}
      onDelete={removeItem}
      onBack={() => router.back()}
    />
  );
}
