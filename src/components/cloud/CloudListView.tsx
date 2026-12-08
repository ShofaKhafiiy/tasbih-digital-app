/**
 * @file Komponen tampilan daftar data cloud yang dapat digunakan ulang untuk fitur CRUD sederhana.
 * @layer Components / Cloud
 */

import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Header from "@/components/ui/Header";
import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";
import type { CloudListDisplayItem, MutationResult } from "@/types";

/** Properti komponen `CloudListView`. */
export interface CloudListViewProps {
  title: string;
  subtitle: string;
  placeholder: string;
  submitLabel: string;
  items: CloudListDisplayItem[];
  isLoading: boolean;
  isRefreshing: boolean;
  isSubmitting: boolean;
  onRefresh: () => Promise<MutationResult>;
  onAdd: (text: string) => Promise<MutationResult>;
  onDelete: (id: string) => Promise<MutationResult>;
  onBack: () => void;
}

/** Komponen presentasional daftar data cloud dengan input tambah, pull-to-refresh, dan hapus. */
export default function CloudListView({
  title,
  subtitle,
  placeholder,
  submitLabel,
  items,
  isLoading,
  isRefreshing,
  isSubmitting,
  onRefresh,
  onAdd,
  onDelete,
  onBack,
}: CloudListViewProps) {
  const { colors } = useTheme();
  const { global, component } = useAppStyles();
  const [text, setText] = useState("");

  async function handleRefresh() {
    const { error } = await onRefresh();
    if (error) {
      Alert.alert("Gagal Memuat", error);
    }
  }

  async function handleAdd() {
    if (isSubmitting) return;
    const trimmed = text.trim();
    if (!trimmed) {
      Alert.alert("Perhatian", "Teks tidak boleh kosong.");
      return;
    }

    const { error } = await onAdd(trimmed);
    if (error) {
      Alert.alert("Gagal", error);
      return;
    }

    setText("");
  }

  async function handleDelete(id: string) {
    const { error } = await onDelete(id);
    if (error) {
      Alert.alert("Gagal Menghapus", error);
    }
  }

  return (
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <View style={[global.scrollContent, { flex: 1 }]}>
        <Header title={title} subtitle={subtitle} />

        <View style={component.authCard}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={placeholder}
            placeholderTextColor={colors.muted}
            editable={!isSubmitting}
            style={[
              component.authInput,
              isSubmitting && component.authInputDisabled,
            ]}
          />
          <Pressable
            onPress={() => {
              void handleAdd();
            }}
            disabled={isSubmitting}
            accessibilityRole="button"
            style={[
              global.primaryButton,
              isSubmitting && component.authSubmitDisabled,
            ]}
          >
            {isSubmitting ? (
              <ActivityIndicator color={colors.onPrimary} />
            ) : (
              <Text style={global.primaryButtonText}>{submitLabel}</Text>
            )}
          </Pressable>
        </View>

        {isLoading ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={{ marginTop: 24 }}
          />
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            style={{ marginTop: 16 }}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={() => {
                  void handleRefresh();
                }}
              />
            }
            ListEmptyComponent={
              <Text style={component.historyEmpty}>Belum ada data.</Text>
            }
            renderItem={({ item }) => (
              <View style={component.settingRow}>
                <View style={component.settingInfo}>
                  <Text style={component.settingLabel}>{item.label}</Text>
                </View>
                <Pressable
                  onPress={() => {
                    void handleDelete(item.id);
                  }}
                  accessibilityRole="button"
                >
                  <Text style={component.dangerText}>Hapus</Text>
                </Pressable>
              </View>
            )}
          />
        )}

        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          style={[global.ghostButton, { marginTop: 12 }]}
        >
          <Text style={global.ghostButtonText}>Kembali</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
