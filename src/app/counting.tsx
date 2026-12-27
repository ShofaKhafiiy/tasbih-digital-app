/**
 * @file Halaman mode fokus penghitungan tasbih layar penuh tanpa distraksi tab bar.
 * @layer App / Screens
 */

import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import CompletionNotice, {
  type CompletionSnapshot,
} from "@/components/tasbih/CompletionNotice";
import CounterArea from "@/components/tasbih/CounterArea";
import Button from "@/components/ui/Button";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { BEAD_CONFIG } from "@/constants";
import { useActiveSession } from "@/context/ActiveSessionContext";
import { useSettings } from "@/context/SettingsContext";
import { useAppStyles } from "@/styles";
import { isValidTarget } from "@/utils/dhikr";

/** Layar penghitungan fokus untuk satu bacaan dzikir dan target aktif. */
export default function Counting() {
  const params = useLocalSearchParams<{ id?: string; target?: string }>();
  const { global, component } = useAppStyles();
  const { ambient3D, autoReset } = useSettings();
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
  const [snapshot, setSnapshot] = useState<CompletionSnapshot | null>(null);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    if (params.id) selectDhikr(params.id);

    const nextTarget = Number(params.target);
    if (isValidTarget(nextTarget)) {
      setTarget(nextTarget);
    }
  }, [params.id, params.target, selectDhikr, setTarget]);

  const prevCompletedRef = useRef(completed);
  useEffect(() => {
    const becameCompleted = completed && !prevCompletedRef.current;
    prevCompletedRef.current = completed;
    if (becameCompleted) {
      // Snapshot disimpan sekali saat transisi selesai agar banner 5 detik tetap punya data.
      setSnapshot({ count, target, dhikrName: dhikr.name });
    }
  }, [completed, count, target, dhikr.name]);

  const handleDismissNotice = useCallback(() => setSnapshot(null), []);

  function goHome() {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/");
  }

  function handleClose() {
    if (count > 0 && !completed) {
      Alert.alert("Keluar dari sesi?", "Hitungan saat ini akan disimpan ke riwayat.", [
        { text: "Batal", style: "cancel" },
        {
          text: "Keluar",
          style: "destructive",
          onPress: () => {
            finish();
            goHome();
          },
        },
      ]);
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

  function handleNewRound() {
    reset();
    setSnapshot(null);
  }

  function handleViewResult() {
    const result = snapshot ?? { count, target, dhikrName: dhikr.name };
    router.replace({
      pathname: "/recap",
      params: {
        id: dhikr.id,
        target: String(result.target),
        count: String(result.count),
      },
    });
    if (!autoReset) reset();
    setSnapshot(null);
  }

  const { height } = useWindowDimensions();
  const phraseStyle = useMemo(
    () => (dhikr.arabic.length > 40 ? component.focusPhraseLong : component.focusPhrase),
    [component.focusPhrase, component.focusPhraseLong, dhikr.arabic.length],
  );
  const phraseMaxHeight = Math.floor(height * 0.3);

  return (
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <ScrollView
        contentContainerStyle={global.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title={dhikr.name} onBack={handleClose} />

        <View style={{ alignItems: "center", gap: 8, maxHeight: phraseMaxHeight }}>
          <Text style={phraseStyle} maxFontSizeMultiplier={1.3}>
            {dhikr.arabic}
          </Text>
        </View>

        <CounterArea
          count={count}
          target={target}
          onTap={increment}
          onUndo={undo}
          showPhrase={false}
          ringMin={BEAD_CONFIG.FOCUS_RING_MIN}
          ringMax={BEAD_CONFIG.FOCUS_RING_MAX}
          ambient3D={ambient3D}
        />

        <View style={component.focusActions}>
          <View style={component.focusActionFill}>
            <Button label="Reset" onPress={handleReset} variant="secondary" />
          </View>
          <View style={component.focusActionFill}>
            <Button label="Selesai" onPress={handleFinish} />
          </View>
        </View>
      </ScrollView>

      <CompletionNotice
        mode={autoReset ? "banner" : "sheet"}
        snapshot={snapshot}
        onNewRound={handleNewRound}
        onViewResult={handleViewResult}
        onDismiss={handleDismissNotice}
      />
    </SafeAreaView>
  );
}
