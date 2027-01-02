/**
 * @file Bottom sheet modal untuk mengatur target jumlah hitungan tasbih dengan gaya Untai.
 * @layer Components / Home
 */

import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import { Button, T } from "@/components/untai/UntaiControls";
import { SESSION_CONFIG, UNTAI_ACCENTS, UNTAI_FONT } from "@/constants";
import { useUntai } from "@/styles";
import { isValidTarget } from "@/utils/dhikr";

/** Properti modal pengaturan target hitungan tasbih. */
export interface TargetSheetProps {
  visible: boolean;
  target: number;
  onClose: () => void;
  onApply: (target: number) => void;
}

/**
 * Modal pengaturan target hitungan dengan pilihan cepat, input angka tersinkronisasi, dan validasi.
 *
 * @param props - Visibilitas modal, nilai target aktif, handler tutup, dan handler simpan.
 * @returns Elemen JSX modal bottom sheet target hitungan.
 */
export default function TargetSheet({
  visible,
  target,
  onClose,
  onApply,
}: TargetSheetProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {visible ? (
        <TargetSheetBody
          key={target}
          target={target}
          onClose={onClose}
          onApply={onApply}
        />
      ) : null}
    </Modal>
  );
}

function TargetSheetBody({
  target,
  onClose,
  onApply,
}: Omit<TargetSheetProps, "visible">) {
  const p = useUntai();
  const [text, setText] = useState(String(target));

  const trimmed = text.trim();
  const parsed = Number(trimmed);
  const valid = trimmed !== "" && Number.isInteger(parsed) && isValidTarget(parsed);

  function handleChange(next: string) {
    const digitsOnly = next.replace(/[^0-9]/g, "");
    setText(digitsOnly);
  }

  function handleApply() {
    if (!valid) return;
    onApply(parsed);
    onClose();
  }

  return (
      <View style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel="Tutup pengaturan target"
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: p.surface,
                borderColor: p.line,
                shadowColor: p.night ? UNTAI_ACCENTS.shadowDark : p.ink,
              },
            ]}
          >
            <View style={[styles.handle, { backgroundColor: p.line }]} />
            <T size={22} weight="bold">
              Atur target
            </T>
            <T size={14} muted>
              Tentukan jumlah hitungan (1–9999) untuk putaran ini.
            </T>

            <TextInput
              value={text}
              onChangeText={handleChange}
              keyboardType="number-pad"
              maxLength={4}
              selectTextOnFocus
              placeholder="33"
              placeholderTextColor={p.muted}
              style={[
                styles.input,
                {
                  fontFamily: UNTAI_FONT.black,
                  color: p.ink,
                  backgroundColor: p.bg,
                  borderColor: valid ? p.ink : p.danger,
                },
              ]}
              accessibilityLabel="Jumlah target"
            />

            <View style={styles.quickRow}>
              {SESSION_CONFIG.QUICK_TARGETS.map((quick) => {
                const selected = parsed === quick;
                return (
                  <Pressable
                    key={quick}
                    onPress={() => setText(String(quick))}
                    accessibilityRole="button"
                    accessibilityLabel={`Target ${quick}`}
                    accessibilityState={{ selected }}
                    style={[
                      styles.quickChip,
                      {
                        backgroundColor: selected ? p.accent : p.bg,
                        borderColor: selected ? p.accent : p.line,
                      },
                    ]}
                  >
                    <T
                      size={14}
                      weight="bold"
                      color={selected ? p.onAccent : p.ink}
                    >
                      {quick}
                    </T>
                  </Pressable>
                );
              })}
            </View>

            {!valid && trimmed !== "" && (
              <T size={12} color={p.danger} accessibilityRole="alert">
                Masukkan angka antara 1 sampai 9999.
              </T>
            )}

            <View style={styles.actions}>
              <View style={styles.fill}>
                <Button variant="outline" label="Batal" onPress={onClose} />
              </View>
              <View style={styles.fill}>
                <Button
                  label="Simpan"
                  onPress={handleApply}
                  disabled={!valid}
                />
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: UNTAI_ACCENTS.targetSheetBackdrop,
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 12,
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 12,
  },
  handle: {
    alignSelf: "center",
    width: 44,
    height: 4,
    borderRadius: 2,
    marginBottom: 4,
  },
  input: {
    minHeight: 60,
    borderRadius: 18,
    borderWidth: 1.5,
    paddingHorizontal: 18,
    fontSize: 28,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  quickRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  quickChip: {
    flexGrow: 1,
    minWidth: 64,
    minHeight: 44,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
  },
  fill: {
    flex: 1,
  },
});
