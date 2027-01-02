/**
 * @file Form tambah atau edit dzikir/doa buatan pengguna bergaya Untai (lokal per perangkat).
 * @layer App / Screens
 */

import { type Href, router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Alert, KeyboardAvoidingView, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button, Field, Header, Segmented, T } from "@/components/untai/UntaiControls";
import { SESSION_CONFIG } from "@/constants";
import { useCustomContent } from "@/context/CustomContentContext";
import { UntaiTabsTheme, useUntai } from "@/context/UntaiThemeContext";
import type { ContentKind, Dhikr } from "@/types";
import { createCustomContentId, isValidTarget, validateCustomContent } from "@/utils/dhikr";

const KIND_OPTIONS = [
  { value: "dzikr", label: "Dzikir" },
  { value: "doa", label: "Doa" },
] as const;

function PustakaFormContent() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const p = useUntai();
  const { getById, isCustom, saveItem } = useCustomContent();

  const existing = id && isCustom(id) ? getById(id) : null;
  const [kind, setKind] = useState<ContentKind>(existing?.kind ?? "dzikr");
  const [name, setName] = useState(existing?.name ?? "");
  const [arabic, setArabic] = useState(existing?.arabic ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [targetText, setTargetText] = useState(String(existing?.target ?? 33));
  const [saving, setSaving] = useState(false);

  const title = existing ? "Ubah konten" : "Buat dzikir atau doa";
  const target = Number(targetText);

  const canSave = useMemo(
    () => name.trim().length > 0 && arabic.trim().length > 0 && isValidTarget(target),
    [arabic, name, target],
  );

  function handleBack(): void {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/pustaka" as Href);
  }

  async function handleSave(): Promise<void> {
    if (saving) return;
    const payload = {
      name: name.trim(),
      arabic: arabic.trim(),
      description: description.trim(),
      target,
    };
    const error = validateCustomContent(payload);
    if (error) {
      Alert.alert("Periksa kembali", error);
      return;
    }

    setSaving(true);
    try {
      const item: Dhikr = {
        id: existing?.id ?? createCustomContentId(kind),
        name: payload.name,
        arabic: payload.arabic,
        description:
          payload.description || (kind === "doa" ? "Doa buatan saya" : "Dzikir buatan saya"),
        target: payload.target,
        kind,
        source: "custom",
      };
      await saveItem(item);
      handleBack();
    } catch (err) {
      console.error("[PustakaForm.handleSave]", err);
      Alert.alert("Gagal menyimpan", "Terjadi kesalahan saat menyimpan konten.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: p.bg }]} edges={["top", "bottom"]}>
      <Header title={title} onBack={handleBack} />
      <KeyboardAvoidingView style={styles.safe} behavior="padding">
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
        <T size={13} muted style={styles.subtitle}>
          Disimpan di perangkat ini saja
        </T>

        <View style={styles.section}>
          <T size={14} weight="bold">Jenis</T>
          <Segmented<ContentKind> options={KIND_OPTIONS} value={kind} onChange={setKind} />
        </View>

        <Field
          label="Nama"
          value={name}
          onChangeText={setName}
          placeholder="Contoh: Dzikir pagi saya"
          maxLength={60}
        />
        <Field
          label="Teks Arab"
          value={arabic}
          onChangeText={setArabic}
          placeholder="Tulis teks Arab di sini"
          multiline
          maxLength={500}
          style={styles.arabicInput}
        />
        <Field
          label="Arti atau catatan"
          value={description}
          onChangeText={setDescription}
          placeholder="Arti singkat (opsional)"
          maxLength={120}
        />
        <Field
          label="Target hitungan"
          value={targetText}
          onChangeText={(raw) => setTargetText(raw.replace(/[^0-9]/g, ""))}
          placeholder="33"
          keyboardType="number-pad"
          maxLength={4}
        />
        <T size={12} muted style={styles.subtitle}>
          Rentang valid: {SESSION_CONFIG.TARGET_MIN} sampai {SESSION_CONFIG.TARGET_MAX}
        </T>

        <Button
          label={existing ? "Simpan perubahan" : "Simpan"}
          onPress={() => void handleSave()}
          disabled={!canSave}
          loading={saving}
        />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/**
 * Layar form untuk membuat atau menyunting konten dzikir/doa lokal bergaya Untai.
 *
 * @returns Elemen JSX layar form pustaka terbungkus `UntaiTabsTheme`.
 */
export default function PustakaForm() {
  return (
    <UntaiTabsTheme>
      <PustakaFormContent />
    </UntaiTabsTheme>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 18, gap: 14, paddingBottom: 32 },
  subtitle: { paddingHorizontal: 4 },
  section: { gap: 6 },
  arabicInput: { minHeight: 88, paddingVertical: 12, textAlignVertical: "top" },
});
