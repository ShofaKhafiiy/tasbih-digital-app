/**
 * @file Navigator tab utama dengan tema 5 waktu salat dan tab bar 3 tujuan desain Untai.
 * @layer App / Layout
 */

import { Tabs } from "expo-router/js-tabs";
import { StatusBar } from "expo-status-bar";

import { TabBar, type TabKey } from "@/components/untai/controls";
import UntaiTabsTheme from "@/components/untai/UntaiTabsTheme";
import { useUntai } from "@/components/untai/theme";
import { PrayerScheduleProvider } from "@/context/PrayerScheduleContext";

const ROUTES: Record<TabKey, string> = {
  tasbih: "index",
  salat: "salat",
  riwayat: "history",
};

function UntaiTabsContent() {
  const p = useUntai();

  return (
    <>
      <StatusBar style={p.night ? "light" : "dark"} />
      <Tabs
        backBehavior="history"
        screenOptions={{
          headerShown: false,
          tabBarHideOnKeyboard: true,
          animation: "fade",
          sceneStyle: { backgroundColor: p.bg },
        }}
        tabBar={({ emitter, state, navigateToTab }) => {
          const current = state.routes[state.index];
          if (!current || current.name === "settings" || current.name === "qibla") {
            return null;
          }
          const active =
            (Object.keys(ROUTES) as TabKey[]).find(
              (k) => ROUTES[k] === current.name,
            ) ?? "tasbih";
          return (
            <TabBar
              active={active}
              onPress={(k) => {
                const targetRoute = state.routes.find(
                  (r) => r.name === ROUTES[k],
                );
                if (!targetRoute) return;
                const event = emitter.emit({
                  type: "tabPress",
                  target: targetRoute.key,
                  canPreventDefault: true,
                });
                if (targetRoute.key !== current.key && !event.defaultPrevented) {
                  navigateToTab(targetRoute.key);
                }
              }}
            />
          );
        }}
      >
        <Tabs.Screen name="index" options={{ title: "Tasbih" }} />
        <Tabs.Screen name="salat" options={{ title: "Salat" }} />
        <Tabs.Screen name="history" options={{ title: "Riwayat" }} />
        <Tabs.Screen name="qibla" options={{ title: "Kiblat" }} />
        <Tabs.Screen name="settings" options={{ title: "Setelan" }} />
      </Tabs>
    </>
  );
}

/** Membungkus tab dengan provider jadwal salat dan tema dinamis Untai. */
export default function TabsLayout() {
  return (
    <PrayerScheduleProvider>
      <UntaiTabsTheme>
        <UntaiTabsContent />
      </UntaiTabsTheme>
    </PrayerScheduleProvider>
  );
}
