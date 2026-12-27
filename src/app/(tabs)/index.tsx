/**
 * @file Halaman Tasbih: sapaan, salat berikutnya, pilihan dzikir, penghitung fokus tunggal, dan ringkasan harian.
 * @layer App / Screens
 */

import { router, type Href } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import DhikrChipList from "@/components/home/DhikrChipList";
import NextPrayerStrip from "@/components/home/NextPrayerStrip";
import TargetSheet from "@/components/home/TargetSheet";
import TodayRibbon from "@/components/home/TodayRibbon";
import CompletionNotice, {
  type CompletionSnapshot,
} from "@/components/tasbih/CompletionNotice";
import CounterArea from "@/components/tasbih/CounterArea";
import Button from "@/components/ui/Button";
import { BEAD_CONFIG } from "@/constants";
import { useActiveSession } from "@/context/ActiveSessionContext";
import { useAuth } from "@/context/AuthContext";
import { usePrayerScheduleContext } from "@/context/PrayerScheduleContext";
import { useSessions } from "@/context/SessionsContext";
import { useSettings } from "@/context/SettingsContext";
import { useCustomContent } from "@/context/CustomContentContext";
import { useAppStyles } from "@/styles";
import type { Dhikr } from "@/types/dhikr";
import { formatHomeDate } from "@/utils/dateFormat";
import { getTodaySessionStats } from "@/utils/sessionStats";

/** Layar utama penghitungan tasbih dengan satu fokus interaksi. */
export default function Home() {
  const { global, component } = useAppStyles();
  const { user } = useAuth();
  const { sessions } = useSessions();
  const { ambient3D, autoReset } = useSettings();
  const { schedules } = usePrayerScheduleContext();
  const { allItems } = useCustomContent();
  const dhikrItems = useMemo(() => allItems.filter((item) => item.kind === "dzikr"), [allItems]);
  const { dhikr, count, target, completed, increment, undo, reset, selectDhikr, setTarget } =
    useActiveSession();

  const [targetOpen, setTargetOpen] = useState(false);
  const [snapshot, setSnapshot] = useState<CompletionSnapshot | null>(null);

  const dateLabel = useMemo(() => formatHomeDate(), []);
  const todayStats = useMemo(() => getTodaySessionStats(sessions), [sessions]);
  const displayName = user?.metadata.displayName?.trim() || user?.email?.split("@")[0] || null;

  const prevCompletedRef = useRef(completed);
  useEffect(() => {
    const becameCompleted = completed && !prevCompletedRef.current;
    prevCompletedRef.current = completed;
    if (becameCompleted) {
      // Snapshot is a one-time transition capture; safe to set on completion edge.
      setSnapshot({ count, target, dhikrName: dhikr.name });
    }
  }, [completed, count, target, dhikr.name]);

  const handleDismissNotice = useCallback(() => setSnapshot(null), []);

  function handleSelectDhikr(next: Dhikr) {
    if (next.id === dhikr.id) return;

    if (count > 0 && !completed) {
      Alert.alert("Ganti dzikir?", `Hitungan ${count} akan direset.`, [
        { text: "Batal", style: "cancel" },
        { text: "Ganti", style: "destructive", onPress: () => selectDhikr(next.id) },
      ]);
      return;
    }

    selectDhikr(next.id);
  }

  function handleReset() {
    if (count === 0) return;
    Alert.alert("Reset hitungan?", "Hitungan saat ini akan dikembalikan ke 0.", [
      { text: "Batal", style: "cancel" },
      { text: "Reset", style: "destructive", onPress: reset },
    ]);
  }

  function handleStartFocus() {
    if (completed) reset();
    setSnapshot(null);
    router.push("/counting");
  }

  function handleNewRound() {
    reset();
    setSnapshot(null);
  }

  function handleViewResult() {
    const result = snapshot ?? { count, target, dhikrName: dhikr.name };
    router.push({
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

  const arabicStyle = dhikr.arabic.length > 40 ? component.focusPhraseLong : component.heroArabic;

  return (
    <SafeAreaView style={global.container} edges={["top"]}>
      <ScrollView
        contentContainerStyle={global.tabScrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={component.content}>
          <View>
            <Text style={component.greeting} maxFontSizeMultiplier={1.3}>
              {displayName ? `Assalamu'alaikum, ${displayName}` : "Assalamu'alaikum"}
            </Text>
            <Text style={component.dateLine} maxFontSizeMultiplier={1.3}>
              {dateLabel}
            </Text>
          </View>

          <NextPrayerStrip schedules={schedules} onPress={() => router.push("/salat" as Href)} />

          <View>
            <Text style={component.dateLine} maxFontSizeMultiplier={1.3}>
              Pilih dzikir
            </Text>
            <DhikrChipList
              items={dhikrItems}
              selectedId={dhikr.id}
              onSelect={handleSelectDhikr}
            />
          </View>

          <View style={component.hero}>
            <Text style={arabicStyle} maxFontSizeMultiplier={1.3}>
              {dhikr.arabic}
            </Text>
            <Text style={component.heroName} maxFontSizeMultiplier={1.3}>
              {dhikr.name}
            </Text>
            <CounterArea
              count={count}
              target={target}
              onTap={increment}
              onUndo={undo}
              onReset={completed ? undefined : handleReset}
              ringMin={BEAD_CONFIG.HOME_RING_MIN}
              ringMax={BEAD_CONFIG.HOME_RING_MAX}
              ambient3D={ambient3D}
            />
          </View>

          <View style={component.ctaRow}>
            <View style={component.ctaPrimary}>
              <Button
                label={
                  completed
                    ? "Putaran Baru"
                    : count > 0
                      ? "Lanjut Fokus"
                      : "Mulai Fokus"
                }
                onPress={handleStartFocus}
              />
            </View>
            <View style={component.ctaSecondary}>
              <Button
                label="Target"
                onPress={() => setTargetOpen(true)}
                variant="secondary"
                accessibilityLabel={`Atur target, saat ini ${target}`}
              />
            </View>
          </View>

          <TodayRibbon count={todayStats.count} sessions={todayStats.sessions} />
        </View>
      </ScrollView>

      <CompletionNotice
        mode={autoReset ? "banner" : "sheet"}
        snapshot={snapshot}
        onNewRound={handleNewRound}
        onViewResult={handleViewResult}
        onDismiss={handleDismissNotice}
      />

      <TargetSheet
        visible={targetOpen}
        target={target}
        onClose={() => setTargetOpen(false)}
        onApply={setTarget}
      />
    </SafeAreaView>
  );
}
