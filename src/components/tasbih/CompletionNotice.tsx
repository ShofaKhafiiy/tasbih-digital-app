/**
 * @file Notifikasi target tercapai: sheet modal bila auto-reset mati, banner non-blocking bila aktif.
 * @layer Components / Tasbih
 */

import { useEffect } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Button from "@/components/ui/Button";
import { SESSION_CONFIG, sheetShadowLight, spacing } from "@/constants";
import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";

/** Salinan nilai sesi saat target tercapai agar tetap tampil selama 5 detik auto-reset. */
export interface CompletionSnapshot {
  count: number;
  target: number;
  dhikrName: string;
}

/** Properti komponen CompletionNotice. */
export interface CompletionNoticeProps {
  mode: "sheet" | "banner";
  snapshot: CompletionSnapshot | null;
  onNewRound: () => void;
  onViewResult: () => void;
  onDismiss: () => void;
}

/** Menampilkan sheet atau banner penyelesaian tanpa memanggil reset() langsung dari UI. */
export default function CompletionNotice({
  mode,
  snapshot,
  onNewRound,
  onViewResult,
  onDismiss,
}: CompletionNoticeProps) {
  const { scheme } = useTheme();
  const { component } = useAppStyles();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!snapshot || mode !== "banner") return;
    const timer = setTimeout(onDismiss, SESSION_CONFIG.COMPLETION_SNAPSHOT_MS);
    return () => clearTimeout(timer);
  }, [mode, onDismiss, snapshot]);

  if (!snapshot) return null;

  const sentence = `${snapshot.count} kali ${snapshot.dhikrName} selesai. Semoga menjadi amal kebaikan.`;

  if (mode === "banner") {
    return (
      <View style={{ paddingHorizontal: spacing.xl, paddingTop: spacing.md }}>
        <View style={component.banner}>
          <View style={component.bannerText}>
            <Text style={component.bannerTitle} maxFontSizeMultiplier={1.3}>
              Target tercapai
            </Text>
            <Text style={component.bannerHint} maxFontSizeMultiplier={1.3} numberOfLines={2}>
              {sentence}
            </Text>
          </View>
          <Pressable
            onPress={onViewResult}
            style={component.bannerAction}
            accessibilityRole="button"
            accessibilityLabel="Lihat hasil sesi"
          >
            <Text style={component.bannerTitle}>Lihat hasil</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const sheetShadow =
    scheme === "light" ? { boxShadow: sheetShadowLight } : undefined;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onNewRound}>
      <View style={component.sheetBackdrop}>
        <View
          style={[component.sheet, sheetShadow, { paddingBottom: insets.bottom + spacing.xxxl }]}
          accessibilityRole="alert"
          accessibilityViewIsModal
          accessibilityLabel="Target tercapai"
        >
          <Text style={component.sheetTitle} maxFontSizeMultiplier={1.3}>
            Target tercapai
          </Text>
          <Text style={component.sheetText} maxFontSizeMultiplier={1.3}>
            {sentence}
          </Text>
          <View style={component.sheetActions}>
            <View style={component.focusActionFill}>
              <Button label="Putaran baru" onPress={onNewRound} variant="secondary" />
            </View>
            <View style={component.focusActionFill}>
              <Button label="Lihat hasil" onPress={onViewResult} />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
