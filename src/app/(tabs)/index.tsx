/**
 * @file Layar utama Tasbih Untai dengan untaian tali diagonal 2D/3D, pilih dzikir, dan putaran selesai.
 * @layer App / Screens
 */

import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Alert, Modal, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import TargetSheet from "@/components/home/TargetSheet";
import { BeadString } from "@/components/untai/BeadString";
import { Backdrop } from "@/components/untai/UntaiBackdrop";
import {
  CompletionScreen,
  CounterFooter,
  DhikrSheet,
  DhikrTitle,
  TasbihTopBar,
} from "@/components/untai/UntaiTasbihSections";
import { APP_CONFIG } from "@/constants";
import { useActiveSession } from "@/context/ActiveSessionContext";
import { useAuth } from "@/context/AuthContext";
import { useCustomContent } from "@/context/CustomContentContext";
import { usePrayerScheduleContext } from "@/context/PrayerScheduleContext";
import { useSessions } from "@/context/SessionsContext";
import { useSettings } from "@/context/SettingsContext";
import { UntaiTheme, useUntai } from "@/context/UntaiThemeContext";
import type { Dhikr } from "@/types";
import { formatCountdown } from "@/utils/dateFormat";
import { getNextPrayer } from "@/utils/prayerTime";
import { getUntaiPeriod } from "@/utils/untaiPeriod";

/**
 * Layar utama penghitungan tasbih desain Untai dengan rantai manik interaktif.
 *
 * @returns Elemen JSX tab Tasbih.
 */
export default function Home() {
  const p = useUntai();
  const { user } = useAuth();
  const { sessions } = useSessions();
  const { ambient3D } = useSettings();
  const { schedules } = usePrayerScheduleContext();
  const { allItems } = useCustomContent();
  const {
    dhikr, count, target, completed, increment, undo, reset, selectDhikr, setTarget,
  } = useActiveSession();

  const [sheet, setSheet] = useState<"dhikr" | "target" | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [done, setDone] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const sheetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), APP_CONFIG.CLOCK_TICK_INTERVAL_MS);
    return () => {
      clearInterval(timer);
      if (sheetTimerRef.current !== null) clearTimeout(sheetTimerRef.current);
    };
  }, []);

  if (completed && !done && !dismissed) setDone(true);
  if (!completed && dismissed) setDismissed(false);

  const list = allItems.filter((i) => i.kind === "dzikr");
  const following = list[(list.findIndex((i) => i.id === dhikr.id) + 1) % list.length] ?? dhikr;
  const next = getNextPrayer(schedules, now);
  const today = new Date(now).toDateString();
  const rounds = sessions.filter(
    (s) => s.dhikrId === dhikr.id && new Date(s.finishedAt).toDateString() === today,
  ).length;
  const period = p.night ? "isya" : getUntaiPeriod(schedules, new Date(now));

  function choose(d: Dhikr) {
    setSheet(null);
    if (d.id === dhikr.id) return;
    if (count > 0 && !completed) {
      Alert.alert("Ganti dzikir?", `Hitungan ${count} akan direset.`, [
        { text: "Batal", style: "cancel" },
        { text: "Ganti", style: "destructive", onPress: () => selectDhikr(d.id) },
      ]);
      return;
    }
    selectDhikr(d.id);
  }

  function handleReset() {
    if (count === 0) return;
    Alert.alert("Reset hitungan?", "Hitungan saat ini akan dikembalikan ke 0.", [
      { text: "Batal", style: "cancel" },
      { text: "Reset", style: "destructive", onPress: reset },
    ]);
  }

  function openTargetFromDhikr() {
    setSheet(null);
    if (sheetTimerRef.current !== null) clearTimeout(sheetTimerRef.current);
    sheetTimerRef.current = setTimeout(() => {
      sheetTimerRef.current = null;
      setSheet("target");
    }, APP_CONFIG.SHEET_SWITCH_DELAY_MS);
  }

  function closeCompletion(goNext: boolean) {
    setDone(false);
    setDismissed(true);
    reset();
    if (goNext) selectDhikr(following.id);
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: p.bg }]} edges={["top"]}>
      <Backdrop />
      <TasbihTopBar
        next={next ? `${next.schedule.label} ${next.schedule.time}` : "Jadwal salat"}
        remaining={next ? formatCountdown(next.date.getTime() - now) : "Belum tersedia"}
        name={user?.metadata.displayName || user?.email || "A"}
        onPrayer={() => router.push("/salat")}
        onProfile={() => router.push("/settings")}
      />
      <DhikrTitle dhikr={dhikr} onPress={() => setSheet("dhikr")} />
      <BeadString count={count} onCount={completed ? reset : increment} ambient3D={ambient3D}>
        <CounterFooter
          count={count}
          target={target}
          round={completed ? Math.max(rounds, 1) : rounds + 1}
          onUndo={undo}
          onReset={handleReset}
          onTarget={() => setSheet("target")}
        />
      </BeadString>
      <View>
        <DhikrSheet
          visible={sheet === "dhikr"}
          data={list}
          selectedId={dhikr.id}
          period={period}
          onSelect={choose}
          onCustomTarget={openTargetFromDhikr}
          onClose={() => setSheet(null)}
        />
        <TargetSheet
          visible={sheet === "target"}
          target={target}
          onClose={() => setSheet(null)}
          onApply={setTarget}
        />
      </View>
      <Modal visible={done} animationType="fade" onRequestClose={() => closeCompletion(false)}>
        <UntaiTheme period="magrib">
          <CompletionScreen
            count={target}
            name={dhikr.name}
            nextLabel={`Lanjut ${following.name} ${following.target}x`}
            onNext={() => closeCompletion(true)}
            onDone={() => closeCompletion(false)}
          />
        </UntaiTheme>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
});
