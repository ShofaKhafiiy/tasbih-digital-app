/**
 * @file Kartu utama tasbih pada Beranda berisi status sesi, tombol undo, cincin manik 2D/3D, dan reset.
 * @layer Components / Home
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, Text, View } from "react-native";

import CounterArea from "@/components/tasbih/CounterArea";
import PatternBackground from "@/components/ui/PatternBackground";
import { BEAD_CONFIG } from "@/constants/config";
import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";
import type { Dhikr } from "@/types/dhikr";

interface TasbihHeroCardProps {
  dhikr: Dhikr;
  count: number;
  target: number;
  completed: boolean;
  ambient3D: boolean;
  statusLabel: string;
  onIncrement: () => void;
  onUndo: () => void;
  onReset: () => void;
  onInspectDhikr: () => void;
}

/** Kartu interaktif penghitung tasbih utama yang ditampilkan pada tab Beranda. */
export default function TasbihHeroCard({
  dhikr,
  count,
  target,
  completed,
  ambient3D,
  statusLabel,
  onIncrement,
  onUndo,
  onReset,
  onInspectDhikr,
}: TasbihHeroCardProps) {
  const { colors } = useTheme();
  const { component } = useAppStyles();

  return (
    <View style={component.hero}>
      <PatternBackground opacity={0.5} />

      <View style={component.heroTopRow}>
        <View style={component.heroHintRow}>
          <View style={component.heroPulseDot} />
          <Text style={component.heroHintText}>{statusLabel}</Text>
        </View>
        <View style={component.heroActions}>
          <Pressable
            onPress={onInspectDhikr}
            accessibilityRole="button"
            accessibilityLabel={`Lihat detail bacaan ${dhikr.name}`}
            style={({ pressed }) => [component.heroUndo, pressed && { opacity: 0.7 }]}
          >
            <Ionicons name="information-circle-outline" size={19} color={colors.inkSoft} />
          </Pressable>
          <Pressable
            onPress={onUndo}
            disabled={count === 0 || completed}
            accessibilityRole="button"
            accessibilityLabel="Batalkan satu hitungan"
            accessibilityState={{ disabled: count === 0 || completed }}
            style={({ pressed }) => [
              component.heroUndo,
              pressed && { opacity: 0.7 },
              (count === 0 || completed) && { opacity: 0.35 },
            ]}
          >
            <Ionicons name="arrow-undo" size={18} color={colors.inkSoft} />
          </Pressable>
        </View>
      </View>

      <Text style={component.heroArabic} allowFontScaling={false}>
        {dhikr.arabic}
      </Text>
      <Text style={component.heroName}>{dhikr.name}</Text>

      <CounterArea
        count={count}
        target={target}
        onTap={onIncrement}
        onUndo={onUndo}
        onReset={completed ? undefined : onReset}
        ringMin={BEAD_CONFIG.HOME_RING_MIN}
        ringMax={BEAD_CONFIG.HOME_RING_MAX}
        ambient3D={ambient3D}
      />
    </View>
  );
}
