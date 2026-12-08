/**
 * @file Layar jurnal entri cloud dengan fitur tambah, hapus, dan pull-to-refresh.
 * @layer App / Screens
 */

import { router } from "expo-router";
import { useEffect } from "react";
import { Alert } from "react-native";

import CloudListView from "@/components/cloud/CloudListView";
import { useAuth } from "@/context/AuthContext";
import { useEntries } from "@/hooks/useEntries";

/** Layar daftar entri jurnal cloud terhubung ke `useEntries`. */
export default function EntriesScreen() {
  const { user } = useAuth();
  const {
    items,
    isLoading,
    isRefreshing,
    isSubmitting,
    errorMessage,
    refresh,
    addItem,
    removeItem,
  } = useEntries();

  useEffect(() => {
    if (errorMessage) {
      Alert.alert("Gagal Memuat", errorMessage);
    }
  }, [errorMessage]);

  return (
    <CloudListView
      title="Jurnal Pribadi"
      subtitle="Tarik ke bawah untuk muat ulang"
      placeholder="Tambah entri baru..."
      submitLabel="Simpan"
      items={items}
      isLoading={isLoading}
      isRefreshing={isRefreshing}
      isSubmitting={isSubmitting}
      onRefresh={refresh}
      onAdd={(text) => addItem(text, user?.id)}
      onDelete={removeItem}
      onBack={() => router.back()}
    />
  );
}
