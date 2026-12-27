/**
 * @file Form tambah/edit dzikir atau doa buatan pengguna (lokal per perangkat).
 * @layer App / Screens
 */

import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Alert, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Button from "@/components/ui/Button";
import { Group, Row } from "@/components/ui/Group";
import ScreenHeader from "@/components/ui/ScreenHeader";
import SegmentedControl from "@/components/ui/SegmentedControl";
import { useCustomContent } from "@/context/CustomContentContext";
import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";
import type { ContentKind, Dhikr } from "@/types/dhikr";
import { createCustomContentId, isValidTarget, validateCustomContent } from "@/utils/dhikr";

const KIND_OPTIONS = [
  { value: "dzikr", label: "Dzikir" },
  { value: "doa", label: "Doa" },
] as const;

/** Layar form untuk membuat atau menyunting konten dzikir/doa lokal. */
export default function PustakaForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { global, component } = useAppStyles();
  const { colors } = useTheme();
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

  const canSave = useMemo(() => {
    return (
      name.trim().length > 0 &&
      arabic.trim().length > 0 &&
      isValidTarget(target)
    );
  }, [arabic, name, target]);

  async function handleSave() {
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
    const item: Dhikr = {
      id: existing?.id ?? createCustomContentId(kind),
      name: payload.name,
      arabic: payload.arabic,
      description: payload.description || (kind === "doa" ? "Doa buatan saya" : "Dzikir buatan saya"),
      target: payload.target,
      kind,
      source: "custom",
    };
    await saveItem(item);
    setSaving(false);
    router.back();
  }

  return (
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={global.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <ScreenHeader title={title} subtitle="Disimpan di perangkat ini saja" onBack={() => router.back()} />

        <Text style={component.fieldLabel}>Jenis</Text>
        <SegmentedControl
          options={KIND_OPTIONS as unknown as { value: string; label: string }[]}
          value={kind}
          onChange={(v) => setKind(v as ContentKind)}
        />

        <View style={component.formGap} />
        <Text style={component.fieldLabel}>Nama</Text>
        <Group>
          <View style={component.inputRow}>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Contoh: Dzikir pagi saya"
              placeholderTextColor={colors.muted}
              style={component.input}
              maxLength={60}
              accessibilityLabel="Nama konten"
            />
          </View>
        </Group>

        <View style={component.formGap} />
        <Text style={component.fieldLabel}>Teks Arab</Text>
        <Group>
          <View style={component.inputRow}>
            <TextInput
              value={arabic}
              onChangeText={setArabic}
              placeholder="Tulis teks Arab di sini"
              placeholderTextColor={colors.muted}
              style={[component.input, component.inputArabic]}
              multiline
              maxLength={500}
              accessibilityLabel="Teks Arab"
            />
          </View>
        </Group>

        <View style={component.formGap} />
        <Text style={component.fieldLabel}>Arti atau catatan</Text>
        <Group>
          <View style={component.inputRow}>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Arti singkat (opsional)"
              placeholderTextColor={colors.muted}
              style={component.input}
              maxLength={120}
              accessibilityLabel="Arti atau catatan"
            />
          </View>
        </Group>

        <View style={component.formGap} />
        <Text style={component.fieldLabel}>Target hitungan</Text>
        <Group>
          <View style={component.inputRow}>
            <TextInput
              value={targetText}
              onChangeText={setTargetText}
              placeholder="33"
              placeholderTextColor={colors.muted}
              style={component.input}
              keyboardType="number-pad"
              maxLength={4}
              accessibilityLabel="Target hitungan"
            />
          </View>
          <Row title="Rentang" subtitle="1 sampai 9999" divider={false} />
        </Group>

        <View style={component.formGapLg} />
        <Button
          label={existing ? "Simpan perubahan" : "Simpan"}
          onPress={() => void handleSave()}
          disabled={!canSave}
          loading={saving}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
