/**
 * @file Tab bar bawah tiga tujuan (Tasbih, Salat, Riwayat) dengan indikator pil geser presisi.
 * @layer Components / Untai
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { UNTAI_ACCENTS } from "@/constants";
import { useUntai } from "@/styles";
import type { TabKey } from "@/types";
import { T } from "./UntaiControls";
import { TasbihIcon } from "./UntaiOrnamentBeads";

const TABS = [
  { key: "tasbih", label: "Tasbih" },
  { key: "salat", label: "Salat", icon: "sunny-outline" },
  { key: "riwayat", label: "Riwayat", icon: "time-outline" },
] as const;

const HORIZONTAL_INSET = 10;

/**
 * Tab bar tiga tujuan dengan indikator pil geser yang presisi terhadap padding dan border.
 *
 * @param props - Kunci tab aktif saat ini dan handler perpindahan tab.
 * @returns Elemen JSX bilah navigasi bawah Untai.
 */
export function TabBar({ active, onPress }: { active: TabKey; onPress: (key: TabKey) => void }) {
  const p = useUntai();
  const { bottom } = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [barWidth, setBarWidth] = useState(0);
  const initializedRef = useRef(false);
  const activeIndex = Math.max(0, TABS.findIndex((t) => t.key === active));
  const innerWidth = Math.max(0, barWidth - HORIZONTAL_INSET);
  const tabWidth = innerWidth / TABS.length;
  const indicatorX = useSharedValue(0);

  useEffect(() => {
    if (tabWidth <= 0) return;
    const target = activeIndex * tabWidth;
    if (!initializedRef.current || reduced) {
      indicatorX.value = target;
      initializedRef.current = true;
      return;
    }
    indicatorX.value = withSpring(target, { damping: 20, stiffness: 220, mass: 0.75 });
  }, [activeIndex, indicatorX, reduced, tabWidth]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
  }));

  const handleLayout = (e: LayoutChangeEvent) => {
    setBarWidth(e.nativeEvent.layout.width);
  };

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(bottom, 10), backgroundColor: p.bg }]}>
      <View
        onLayout={handleLayout}
        style={[
          styles.bar,
          {
            backgroundColor: p.surface,
            borderColor: p.line,
            shadowColor: p.night ? UNTAI_ACCENTS.shadowDark : p.ink,
            shadowOpacity: p.night ? 0.32 : 0.1,
          },
        ]}
      >
        {tabWidth > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[styles.indicator, { width: tabWidth, backgroundColor: p.accent }, indicatorStyle]}
          />
        )}
        {TABS.map((tab) => {
          const on = tab.key === active;
          const color = on ? p.onAccent : p.muted;
          return (
            <Pressable
              key={tab.key}
              onPress={() => onPress(tab.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              style={styles.tabItem}
            >
              {"icon" in tab ? (
                <Ionicons name={tab.icon} size={20} color={color} />
              ) : (
                <TasbihIcon color={color} size={20} />
              )}
              <T size={13} weight={on ? "bold" : "semi"} color={color}>
                {tab.label}
              </T>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 18, paddingTop: 6 },
  bar: {
    flexDirection: "row",
    borderRadius: 999,
    borderWidth: 1,
    padding: 4,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    elevation: 6,
  },
  indicator: {
    position: "absolute",
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: 999,
  },
  tabItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 48,
    borderRadius: 999,
  },
});
