/**
 * @file Halaman mode fokus penghitungan tasbih layar penuh tanpa distraksi tab bar.
 * @layer App / Screens
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef } from "react";
import {
  Alert,
  Pressable,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import CounterArea from "@/components/tasbih/CounterArea";
import CompletionOverlay from "@/components/tasbih/CompletionOverlay";
import { screenPadding, spacing } from "@/constants";
import { BEAD_CONFIG } from "@/constants/config";
import { useActiveSession } from "@/context/ActiveSessionContext";
import { useSettings } from "@/context/SettingsContext";
import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";
import { isValidTarget } from "@/utils/dhikr";

/** Layar penghitungan fokus untuk satu bacaan dzikir dan target aktif. */
export default function Counting() {
  const params = useLocalSearchParams<{ id?: string; target?: string }>();
  const { colors } = useTheme();
  const { global, component } = useAppStyles();
  const { ambient3D } = useSettings();
  const {
    dhikr,
    count,
    target,
    completed,
    increment,
    undo,
    reset,
    finish,
    selectDhikr,
    setTarget,
  } = useActiveSession();

  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    if (params.id) selectDhikr(params.id);

    const nextTarget = Number(params.target);
    if (isValidTarget(nextTarget)) {
      setTarget(nextTarget);
    }
  }, [params.id, params.target, selectDhikr, setTarget]);

  function goHome() {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/");
  }

  function handleClose() {
    if (count > 0 && !completed) {
      Alert.alert(
        "Keluar dari sesi?",
        "Hitungan saat ini akan disimpan ke riwayat.",
        [
          { text: "Batal", style: "cancel" },
          {
            text: "Keluar",
            style: "destructive",
            onPress: () => {
              finish();
              goHome();
            },
          },
        ],
      );
      return;
    }

    finish();
    goHome();
  }

  function handleFinish() {
    finish();
    goHome();
  }

  function handleReset() {
    if (count === 0) return;
    Alert.alert("Reset hitungan?", "Hitungan saat ini akan dikembalikan ke 0.", [
      { text: "Batal", style: "cancel" },
      { text: "Reset", style: "destructive", onPress: reset },
    ]);
  }

  function handleViewResult() {
    router.replace({
      pathname: "/recap",
      params: {
        id: dhikr.id,
        target: String(target),
        count: String(count),
      },
    });
    reset();
  }

  return (
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <View
        style={{
          flex: 1,
          paddingHorizontal: screenPadding.horizontal,
          paddingTop: spacing.md,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: spacing.xl,
          }}
        >
          <Pressable
            onPress={handleClose}
            style={global.iconButton}
            accessibilityRole="button"
            accessibilityLabel="Keluar dari mode fokus"
          >
            <Ionicons name="chevron-back" size={22} color={colors.inkSoft} />
          </Pressable>

          <View style={{ alignItems: "center" }}>
            <Text style={global.sectionEyebrow}>Mode fokus</Text>
            <Text style={global.headerTitleCompact}>{dhikr.name}</Text>
          </View>

          <Pressable
            onPress={undo}
            disabled={count === 0 || completed}
            style={({ pressed }) => [
              global.iconButton,
              pressed && { opacity: 0.7 },
              (count === 0 || completed) && { opacity: 0.35 },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Batalkan satu hitungan"
            accessibilityState={{ disabled: count === 0 || completed }}
          >
            <Ionicons name="arrow-undo" size={18} color={colors.inkSoft} />
          </Pressable>
        </View>

        <CounterArea
          count={count}
          target={target}
          onTap={increment}
          onUndo={undo}
          arabic={dhikr.arabic}
          showPhrase
          ringMin={BEAD_CONFIG.FOCUS_RING_MIN}
          ringMax={BEAD_CONFIG.FOCUS_RING_MAX}
          ambient3D={ambient3D}
        />

        <View style={component.countingActions}>
          <Pressable
            onPress={handleReset}
            style={component.countingGhostButton}
            accessibilityRole="button"
          >
            <Text style={component.countingGhostText}>Reset</Text>
          </Pressable>
          <Pressable
            onPress={handleFinish}
            style={global.primaryButton}
            accessibilityRole="button"
          >
            <Text style={global.primaryButtonText}>Selesai</Text>
          </Pressable>
        </View>
      </View>

      <CompletionOverlay
        visible={completed}
        dhikrName={dhikr.name}
        target={target}
        onClose={handleFinish}
        onViewResult={handleViewResult}
      />
    </SafeAreaView>
  );
}
