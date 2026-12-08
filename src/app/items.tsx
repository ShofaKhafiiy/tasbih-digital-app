/**
 * @file Layar daftar item cloud dengan fitur tambah, hapus, dan pull-to-refresh.
 * @layer App / Screens
 */

import { router } from "expo-router";
import { useEffect } from "react";
import { Alert } from "react-native";

import CloudListView from "@/components/cloud/CloudListView";
import { useItems } from "@/hooks/useItems";

/** Layar daftar item cloud terhubung ke `useItems`. */
export default function ItemsScreen() {
  const {
    items,
    isLoading,
    isRefreshing,
    isSubmitting,
    errorMessage,
    refresh,
    addItem,
    removeItem,
  } = useItems();

  useEffect(() => {
    if (errorMessage) {
      Alert.alert("Gagal Memuat", errorMessage);
    }
  }, [errorMessage]);

  return (
    <CloudListView
      title="Daftar Data"
      subtitle="Tarik ke bawah untuk muat ulang"
      placeholder="Tambah item baru..."
      submitLabel="Tambah"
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
