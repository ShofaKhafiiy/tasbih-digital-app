/**
 * @file Area hitung tunggal: lafaz opsional, untaian manik 2D/3D, angka besar, serta tombol undo dan reset di luar Pressable.
 * @layer Components / Tasbih
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { useCallback, useEffect, useRef, useState } from "react";
import type { LayoutChangeEvent } from "react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  Easing,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { arabicText, fontFamily, fontSize, lineHeight, spacing } from "@/constants";
import { duration } from "@/constants/motion";
import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";
import { BEAD_STEP_DEG } from "@/utils/beadString";
import BeadRing from "./BeadRing";
import BeadRing3D from "./BeadRing3D";

/** Properti komponen CounterArea. */
export interface CounterAreaProps {
  count: number;
  target: number;
  onTap: () => void;
  onUndo: () => void;
  onReset?: () => void;
  arabic?: string;
  showPhrase?: boolean;
  ringMin: number;
  ringMax: number;
  ambient3D: boolean;
}

/** Satu Pressable untuk menghitung dengan kontrol undo/reset sebagai saudara, bukan anak. */
export default function CounterArea({
  count,
  target,
  onTap,
  onUndo,
  onReset,
  arabic,
  showPhrase = false,
  ringMin,
  ringMax,
  ambient3D,
}: CounterAreaProps) {
  const { colors } = useTheme();
  const { component } = useAppStyles();
  const reducedMotion = useReducedMotion();
  const rotation = useSharedValue(0);
  const targetRotation = useRef(0);
  const lastCount = useRef(count);
  const [areaSize, setAreaSize] = useState(ringMin);
  const [show3D, setShow3D] = useState(false);

  useEffect(() => {
    const delta = count - lastCount.current;
    lastCount.current = count;
    if (delta === 0) return;
    if (reducedMotion) {
      targetRotation.current = 0;
      rotation.value = 0;
      return;
    }
    targetRotation.current -= Math.sign(delta) * BEAD_STEP_DEG;
    rotation.value = withTiming(targetRotation.current, {
      duration: duration.base,
      easing: Easing.out(Easing.cubic),
    });
  }, [count, reducedMotion, rotation]);

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setAreaSize(Math.min(width, height));
  }, []);

  const handleFirst3DFrame = useCallback(() => setShow3D(true), []);
  const ringSize = Math.max(ringMin, Math.min(ringMax, areaSize));
  const use3D = ambient3D && show3D;
  const phraseStyle = arabic && arabic.length > 40 ? arabicText.long : arabicText.detail;

  return (
    <View style={styles.container} onLayout={handleLayout}>
      {showPhrase && arabic ? (
        <Text style={[styles.arabic, phraseStyle, { color: colors.ink }]} maxFontSizeMultiplier={1.3}>
          {arabic}
        </Text>
      ) : null}

      <Pressable
        onPress={onTap}
        style={styles.pressable}
        accessibilityRole="button"
        accessibilityLabel={`Hitung, ${count} dari ${target}`}
        accessibilityHint="Ketuk untuk menambah hitungan"
      >
        <View style={[styles.ringSlot, { width: ringSize, height: ringSize }]}>
          <BeadRing
            size={ringSize}
            count={count}
            target={target}
            rotation={rotation}
            hidden={use3D}
          />
          {ambient3D ? (
            <BeadRing3D
              size={ringSize}
              count={count}
              target={target}
              enabled={ambient3D}
              onFirstFrame={handleFirst3DFrame}
            />
          ) : null}
        </View>
        <Text
          style={[styles.count, { color: colors.ink }]}
          maxFontSizeMultiplier={1.3}
          numberOfLines={1}
        >
          {count}
        </Text>
        <Text style={[styles.targetLabel, { color: colors.muted }]} maxFontSizeMultiplier={1.3}>
          dari {target}
        </Text>
      </Pressable>

      <View style={styles.actions} pointerEvents="box-none">
        <Pressable
          onPress={onUndo}
          disabled={count === 0}
          style={[component.iconButton, count === 0 && component.buttonDisabled]}
          accessibilityRole="button"
          accessibilityLabel="Batalkan hitungan terakhir"
          accessibilityState={{ disabled: count === 0 }}
        >
          <Ionicons name="arrow-undo-outline" size={spacing.xxxl} color={colors.ink} />
        </Pressable>
        {onReset && count > 0 ? (
          <Pressable
            onPress={onReset}
            style={component.iconButton}
            accessibilityRole="button"
            accessibilityLabel="Reset hitungan"
          >
            <Ionicons name="refresh-outline" size={spacing.xxl} color={colors.inkSoft} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
  },
  arabic: {
    fontFamily: fontFamily.arabic,
    textAlign: "center",
  },
  pressable: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  ringSlot: {
    alignItems: "center",
    justifyContent: "center",
  },
  count: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.display,
    lineHeight: lineHeight.display,
    fontVariant: ["tabular-nums"],
    textAlign: "center",
  },
  targetLabel: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.caption,
    lineHeight: lineHeight.caption,
    textAlign: "center",
  },
  actions: {
    position: "absolute",
    top: 0,
    right: 0,
    flexDirection: "row",
    gap: spacing.md,
  },
});
