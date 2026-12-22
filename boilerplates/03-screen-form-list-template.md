# 03 — Template Layar Expo Router (`src/app/<nama>.tsx`)

## Template A — Form Input + Simpan + Alert (Insert Sederhana)

```tsx
/**
 * @file Layar form input sederhana yang menyimpan data ke Supabase.
 * @layer App / Screens
 */

import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Header from "@/components/ui/Header";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { createItem } from "@/services/itemService";
import { useAppStyles } from "@/styles";

/** Layar form input dan simpan data ke Supabase. */
export default function FormScreen() {
  const { colors } = useTheme();
  const { global, component } = useAppStyles();
  const { user } = useAuth();

  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSave() {
    if (isSubmitting) return;

    const trimmed = content.trim();
    if (!trimmed) {
      Alert.alert("Perhatian", "Input tidak boleh kosong.");
      return;
    }

    setIsSubmitting(true);
    try {
      // Hapus argumen `user?.id` jika tabel tidak memakai user_id / RLS.
      const { error } = await createItem(trimmed, user?.id);
      if (error) {
        Alert.alert("Gagal", error);
        return;
      }

      setContent("");
      Alert.alert("Berhasil", "Data berhasil disimpan.");
    } catch (error) {
      console.error("[FormScreen.handleSave]", error);
      Alert.alert("Gagal", "Terjadi kesalahan saat menyimpan.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <ScrollView
        contentContainerStyle={global.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Header title="Judul Layar" subtitle="Deskripsi singkat layar" />

        <View style={component.authCard}>
          <View style={component.authFieldGroup}>
            <Text style={component.authLabel}>Isi Teks</Text>
            <TextInput
              value={content}
              onChangeText={setContent}
              placeholder="Tulis di sini..."
              placeholderTextColor={colors.muted}
              multiline
              editable={!isSubmitting}
              style={[
                component.authInput,
                { minHeight: 110, paddingTop: 12, textAlignVertical: "top" },
                isSubmitting && component.authInputDisabled,
              ]}
            />
          </View>

          <Pressable
            onPress={() => {
              void handleSave();
            }}
            disabled={isSubmitting}
            accessibilityRole="button"
            style={({ pressed }) => [
              global.primaryButton,
              pressed && !isSubmitting && global.primaryButtonPressed,
              isSubmitting && component.authSubmitDisabled,
            ]}
          >
            {isSubmitting ? (
              <ActivityIndicator color={colors.onPrimary} />
            ) : (
              <Text style={global.primaryButtonText}>Simpan</Text>
            )}
          </Pressable>

          <Pressable
            onPress={() => router.back()}
            style={global.ghostButton}
            accessibilityRole="button"
          >
            <Text style={global.ghostButtonText}>Kembali</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
```

---

## Template B — Form + FlatList + Pull-to-Refresh + Hapus

```tsx
/**
 * @file Layar daftar dan tambah data Supabase dengan pull-to-refresh.
 * @layer App / Screens
 */

import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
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
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import {
  createItem,
  deleteItem,
  fetchItems,
  type ItemData,
} from "@/services/itemService";
import { useAppStyles } from "@/styles";

/** Layar daftar data cloud lengkap dengan tambah, hapus, dan pull-to-refresh. */
export default function ListCrudScreen() {
  const { colors } = useTheme();
  const { global, component } = useAppStyles();
  const { user } = useAuth();

  const [items, setItems] = useState<ItemData[]>([]);
  const [content, setContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setIsRefreshing(true);
    const { data, error } = await fetchItems();
    if (error) {
      Alert.alert("Gagal Memuat", error);
    } else {
      setItems(data);
    }
    setIsRefreshing(false);
  }, []);

  useEffect(() => {
    let active = true;

    fetchItems()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          Alert.alert("Gagal Memuat", error);
        } else {
          setItems(data);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleAdd() {
    if (isSubmitting) return;
    const trimmed = content.trim();
    if (!trimmed) {
      Alert.alert("Perhatian", "Teks tidak boleh kosong.");
      return;
    }

    setIsSubmitting(true);
    const { error } = await createItem(trimmed, user?.id);
    setIsSubmitting(false);

    if (error) {
      Alert.alert("Gagal", error);
      return;
    }

    setContent("");
    await loadData();
  }

  async function handleDelete(id: string) {
    const { error } = await deleteItem(id);
    if (error) {
      Alert.alert("Gagal Menghapus", error);
      return;
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <View style={[global.scrollContent, { flex: 1 }]}>
        <Header title="Daftar Data" subtitle="Tarik ke bawah untuk muat ulang" />

        <View style={component.authCard}>
          <TextInput
            value={content}
            onChangeText={setContent}
            placeholder="Tambah item baru..."
            placeholderTextColor={colors.muted}
            editable={!isSubmitting}
            style={component.authInput}
          />
          <Pressable
            onPress={() => {
              void handleAdd();
            }}
            disabled={isSubmitting}
            style={[
              global.primaryButton,
              isSubmitting && component.authSubmitDisabled,
            ]}
          >
            {isSubmitting ? (
              <ActivityIndicator color={colors.onPrimary} />
            ) : (
              <Text style={global.primaryButtonText}>Tambah</Text>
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
                  void loadData();
                }}
              />
            }
            ListEmptyComponent={
              <Text style={component.historyEmpty}>Belum ada data.</Text>
            }
            renderItem={({ item }) => (
              <View style={component.settingRow}>
                <View style={component.settingInfo}>
                  <Text style={component.settingLabel}>{item.content}</Text>
                </View>
                <Pressable
                  onPress={() => {
                    void handleDelete(item.id);
                  }}
                >
                  <Text style={component.dangerText}>Hapus</Text>
                </Pressable>
              </View>
            )}
          />
        )}

        <Pressable
          onPress={() => router.back()}
          style={[global.ghostButton, { marginTop: 12 }]}
        >
          <Text style={global.ghostButtonText}>Kembali</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
```
