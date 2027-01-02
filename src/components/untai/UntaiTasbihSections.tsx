/**
 * @file Elemen layar Tasbih Untai: top bar, judul dzikir, footer hitungan, lembar pilih dzikir, dan layar selesai.
 * @layer Components / Untai
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";

import { UNTAI_ACCENTS } from "@/constants";
import { UntaiTheme, useUntai } from "@/styles";
import type { Dhikr, Period } from "@/types";
import { Avatar, Button, CircleButton, T } from "./UntaiControls";
import { TasbihRing } from "./UntaiOrnamentBeads";

/**
 * Baris atas layar Tasbih berisi pengingat salat berikutnya dan avatar setelan.
 *
 * @param props - Label waktu salat berikutnya, hitung mundur, nama pengguna, dan aksi tekan.
 * @returns Elemen JSX top bar layar Tasbih.
 */
export function TasbihTopBar({
  next, remaining, name, onPrayer, onProfile,
}: { next: string; remaining: string; name: string; onPrayer: () => void; onProfile: () => void }) {
  const p = useUntai();
  return (
    <View style={styles.topBar}>
      <Pressable onPress={onPrayer} accessibilityRole="button" style={styles.prayerBtn}>
        <View style={styles.inlineRow}>
          <T weight="bold">{next}</T>
          <Ionicons name="chevron-forward" size={16} color={p.ink} />
        </View>
        <T size={13} muted>{remaining}</T>
      </Pressable>
      <Avatar name={name} onPress={onProfile} />
    </View>
  );
}

/**
 * Lafaz Arab, nama, dan arti dzikir aktif; mengetuk nama membuka lembar pilih dzikir.
 *
 * @param props - Data dzikir aktif dan handler pembuka pemilih dzikir.
 * @returns Elemen JSX blok judul dzikir.
 */
export function DhikrTitle({ dhikr, onPress }: { dhikr: Dhikr; onPress: () => void }) {
  const p = useUntai();
  return (
    <View style={styles.titleWrap}>
      <T weight="arabic" size={42} allowFontScaling={false} style={styles.arabicLarge}>
        {dhikr.arabic}
      </T>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Ganti dzikir, sekarang ${dhikr.name}`}
        style={styles.dhikrPickerBtn}
      >
        <T size={22} weight="bold">{dhikr.name}</T>
        <Ionicons name="chevron-down" size={18} color={p.ink} />
      </Pressable>
      <T size={14} muted>{dhikr.description}</T>
    </View>
  );
}

/**
 * Angka hitungan besar, target, tombol undo, reset, petunjuk, dan tombol atur target.
 *
 * @param props - Hitungan aktif, target, putaran hari ini, dan handler undo/reset/target.
 * @returns Elemen JSX footer penghitungan tasbih.
 */
export function CounterFooter({
  count, target, round, onUndo, onReset, onTarget,
}: { count: number; target: number; round: number; onUndo: () => void; onReset?: () => void; onTarget: () => void }) {
  return (
    <View style={styles.footer}>
      <View pointerEvents="none" style={styles.counterWrap} accessibilityLiveRegion="polite">
        <T weight="black" size={112} maxFontSizeMultiplier={1} style={styles.bigNumber}>
          {count}
        </T>
        <T weight="bold">dari {target}</T>
        <T size={13} muted>Putaran ke-{round} hari ini</T>
      </View>
      <View style={styles.actionsRow}>
        <CircleButton icon="arrow-undo-outline" label="Batalkan satu hitungan" onPress={onUndo} disabled={count === 0} />
        {onReset && (
          <CircleButton icon="refresh-outline" label="Reset hitungan" onPress={onReset} disabled={count === 0} />
        )}
        <T size={13} muted style={styles.hintText}>{"Ketuk di mana saja\natau tarik maniknya"}</T>
        <Button variant="outline" label="Target" onPress={onTarget} />
      </View>
    </View>
  );
}

/**
 * Lembar bawah (bottom sheet) pemilih dzikir aktif.
 *
 * @param props - Status tampil, daftar dzikir, ID terpilih, periode tema, dan handler aksi.
 * @returns Elemen JSX modal pemilih dzikir.
 */
export function DhikrSheet({
  visible, data, selectedId, period, onSelect, onCustomTarget, onClose,
}: {
  visible: boolean; data: Dhikr[]; selectedId: string; period: Period;
  onSelect: (d: Dhikr) => void; onCustomTarget: () => void; onClose: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <UntaiTheme period={period}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Tutup" />
        <SheetBody data={data} selectedId={selectedId} onSelect={onSelect} onCustomTarget={onCustomTarget} />
      </UntaiTheme>
    </Modal>
  );
}

function SheetBody({
  data, selectedId, onSelect, onCustomTarget,
}: { data: Dhikr[]; selectedId: string; onSelect: (d: Dhikr) => void; onCustomTarget: () => void }) {
  const p = useUntai();
  return (
    <View style={[styles.sheet, { backgroundColor: p.surface }]}>
      <View style={[styles.handle, { backgroundColor: p.line }]} />
      <T size={22} weight="bold" style={styles.sheetTitle}>Pilih dzikir</T>
      <ScrollView>
        {data.map((d) => {
          const on = d.id === selectedId;
          const color = on ? p.onAccent : p.ink;
          return (
            <Pressable
              key={d.id}
              onPress={() => onSelect(d)}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              style={[
                styles.sheetRow,
                {
                  borderRadius: on ? 20 : 0,
                  backgroundColor: on ? p.accent : "transparent",
                  borderBottomWidth: on ? 0 : 1,
                  borderBottomColor: p.line,
                },
              ]}
            >
              <View style={styles.flex}>
                <T weight="bold" color={color}>{d.name}</T>
                <T size={13} color={color}>{d.description}</T>
                <T size={13} color={color}>{d.target} kali</T>
              </View>
              <T weight="arabic" size={28} color={color} allowFontScaling={false} style={styles.arabicItem}>
                {d.arabic}
              </T>
            </Pressable>
          );
        })}
      </ScrollView>
      <Button variant="outline" label="Atur target sendiri" onPress={onCustomTarget} />
    </View>
  );
}

/**
 * Layar ringkasan putaran selesai dengan ilustrasi cincin 33 manik.
 *
 * @param props - Jumlah hitungan selesai, nama dzikir, label aksi lanjut, dan handler tombol.
 * @returns Elemen JSX layar selesai putaran.
 */
export function CompletionScreen({
  count, name, nextLabel, onNext, onDone,
}: { count: number; name: string; nextLabel: string; onNext: () => void; onDone: () => void }) {
  const p = useUntai();
  return (
    <ScrollView style={{ backgroundColor: p.bg }} contentContainerStyle={styles.completionContent}>
      <View>
        <TasbihRing size={290} />
        <View style={styles.completionOverlay}>
          <T weight="black" size={88} maxFontSizeMultiplier={1}>{count}</T>
          <T size={15} muted>{name} tuntas</T>
        </View>
      </View>
      <T size={24} weight="bold">Alhamdulillah, selesai.</T>
      <T size={15} muted>Lanjutkan rangkaian bakda salat</T>
      <View style={styles.completionActions}>
        <Button label={nextLabel} onPress={onNext} />
        <Button variant="text" label="Cukup dulu" onPress={onDone} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topBar: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 24, paddingTop: 8 },
  prayerBtn: { minHeight: 48, justifyContent: "center" },
  inlineRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  titleWrap: { paddingHorizontal: 24, paddingTop: 12, alignItems: "flex-start" },
  arabicLarge: { lineHeight: 84 },
  dhikrPickerBtn: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 36 },
  footer: { paddingHorizontal: 24, paddingBottom: 16 },
  counterWrap: { alignItems: "flex-end", marginBottom: 24 },
  bigNumber: { fontVariant: ["tabular-nums"], lineHeight: 120, letterSpacing: -4 },
  actionsRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 12 },
  hintText: { flex: 1, textAlign: "center" },
  backdrop: { flex: 1, backgroundColor: UNTAI_ACCENTS.modalBackdrop },
  sheet: { maxHeight: "75%", borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 16, gap: 8 },
  handle: { alignSelf: "center", width: 40, height: 4, borderRadius: 2 },
  sheetTitle: { paddingHorizontal: 8 },
  sheetRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12 },
  arabicItem: { lineHeight: 58 },
  completionContent: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: 24, gap: 8 },
  completionOverlay: { position: "absolute", top: 70, left: 0, right: 0, alignItems: "center" },
  completionActions: { alignSelf: "stretch", marginTop: 24, gap: 8 },
});
