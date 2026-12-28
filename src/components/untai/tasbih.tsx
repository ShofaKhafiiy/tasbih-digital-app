/**
 * @file Elemen layar Tasbih, lembar pilih dzikir, dan layar putaran selesai.
 * @layer Components / Untai
 */
import Ionicons from "@expo/vector-icons/Ionicons";
import { Modal, Pressable, ScrollView, View } from "react-native";
import type { Dhikr } from "@/types/dhikr";
import { TasbihRing } from "./beads";
import { Avatar, Button, CircleButton, T } from "./controls";
import { useUntai, UntaiTheme, type Period } from "./theme";

/** Salat berikutnya (ketuk untuk tab Salat) dan avatar. */
export function TasbihTopBar({ next, remaining, name, onPrayer, onProfile }: { next: string; remaining: string; name: string; onPrayer: () => void; onProfile: () => void }) {
  const p = useUntai();
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 24, paddingTop: 8 }}>
      <Pressable onPress={onPrayer} accessibilityRole="button" style={{ minHeight: 48, justifyContent: "center" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <T weight="bold">{next}</T>
          <Ionicons name="chevron-forward" size={16} color={p.ink} />
        </View>
        <T size={13} muted>{remaining}</T>
      </Pressable>
      <Avatar name={name} onPress={onProfile} />
    </View>
  );
}

/** Lafaz Arab, nama, dan arti; ketuk nama untuk memilih dzikir. */
export function DhikrTitle({ dhikr, onPress }: { dhikr: Dhikr; onPress: () => void }) {
  const p = useUntai();
  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 12, alignItems: "flex-start" }}>
      <T weight="arabic" size={42} allowFontScaling={false} style={{ lineHeight: 84 }}>{dhikr.arabic}</T>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Ganti dzikir, sekarang ${dhikr.name}`} style={{ flexDirection: "row", alignItems: "center", gap: 6, minHeight: 36 }}>
        <T size={22} weight="bold">{dhikr.name}</T>
        <Ionicons name="chevron-down" size={18} color={p.ink} />
      </Pressable>
      <T size={14} muted>{dhikr.description}</T>
    </View>
  );
}

/** Angka besar, target, undo, reset, petunjuk, dan tombol Target. */
export function CounterFooter({ count, target, round, onUndo, onReset, onTarget }: { count: number; target: number; round: number; onUndo: () => void; onReset?: () => void; onTarget: () => void }) {
  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 16 }}>
      <View pointerEvents="none" style={{ alignItems: "flex-end" }} accessibilityLiveRegion="polite">
        <T weight="black" size={112} maxFontSizeMultiplier={1} style={{ fontVariant: ["tabular-nums"], lineHeight: 120, letterSpacing: -4 }}>{count}</T>
        <T weight="bold">dari {target}</T>
        <T size={13} muted>Putaran ke-{round} hari ini</T>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 12 }}>
        <CircleButton icon="arrow-undo-outline" label="Batalkan satu hitungan" onPress={onUndo} disabled={count === 0} />
        {onReset && (
          <CircleButton icon="refresh-outline" label="Reset hitungan" onPress={onReset} disabled={count === 0} />
        )}
        <T size={13} muted style={{ flex: 1, textAlign: "center" }}>{"Ketuk di mana saja\natau tarik maniknya"}</T>
        <Button variant="outline" label="Target" onPress={onTarget} />
      </View>
    </View>
  );
}

/** Lembar bawah pemilih dzikir. */
export function DhikrSheet({ visible, data, selectedId, period, onSelect, onCustomTarget, onClose }: { visible: boolean; data: Dhikr[]; selectedId: string; period: Period; onSelect: (d: Dhikr) => void; onCustomTarget: () => void; onClose: () => void }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <UntaiTheme period={period}>
        <Pressable style={{ flex: 1, backgroundColor: "rgba(14,35,64,0.6)" }} onPress={onClose} accessibilityLabel="Tutup" />
        <SheetBody data={data} selectedId={selectedId} onSelect={onSelect} onCustomTarget={onCustomTarget} />
      </UntaiTheme>
    </Modal>
  );
}

function SheetBody({ data, selectedId, onSelect, onCustomTarget }: { data: Dhikr[]; selectedId: string; onSelect: (d: Dhikr) => void; onCustomTarget: () => void }) {
  const p = useUntai();
  return (
    <View style={{ maxHeight: "75%", backgroundColor: p.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 16, gap: 8 }}>
      <View style={{ alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: p.line }} />
      <T size={22} weight="bold" style={{ paddingHorizontal: 8 }}>Pilih dzikir</T>
      <ScrollView>
        {data.map((d) => {
          const on = d.id === selectedId;
          const color = on ? p.onAccent : p.ink;
          return (
            <Pressable key={d.id} onPress={() => onSelect(d)} accessibilityRole="radio" accessibilityState={{ checked: on }}
              style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderRadius: on ? 20 : 0, backgroundColor: on ? p.accent : "transparent", borderBottomWidth: on ? 0 : 1, borderBottomColor: p.line }}>
              <View style={{ flex: 1 }}>
                <T weight="bold" color={color}>{d.name}</T>
                <T size={13} color={color}>{d.description}</T>
                <T size={13} color={color}>{d.target} kali</T>
              </View>
              <T weight="arabic" size={28} color={color} allowFontScaling={false} style={{ lineHeight: 58 }}>{d.arabic}</T>
            </Pressable>
          );
        })}
      </ScrollView>
      <Button variant="outline" label="Atur target sendiri" onPress={onCustomTarget} />
    </View>
  );
}

/** Layar putaran selesai. */
export function CompletionScreen({ count, name, nextLabel, onNext, onDone }: { count: number; name: string; nextLabel: string; onNext: () => void; onDone: () => void }) {
  const p = useUntai();
  return (
    <ScrollView style={{ backgroundColor: p.bg }} contentContainerStyle={{ flexGrow: 1, justifyContent: "center", alignItems: "center", padding: 24, gap: 8 }}>
      <View>
        <TasbihRing size={290} />
        <View style={{ position: "absolute", top: 70, left: 0, right: 0, alignItems: "center" }}>
          <T weight="black" size={88} maxFontSizeMultiplier={1}>{count}</T>
          <T size={15} muted>{name} tuntas</T>
        </View>
      </View>
      <T size={24} weight="bold">Alhamdulillah, selesai.</T>
      <T size={15} muted>Lanjutkan rangkaian bakda salat</T>
      <View style={{ alignSelf: "stretch", marginTop: 24, gap: 8 }}>
        <Button label={nextLabel} onPress={onNext} />
        <Button variant="text" label="Cukup dulu" onPress={onDone} />
      </View>
    </ScrollView>
  );
}
