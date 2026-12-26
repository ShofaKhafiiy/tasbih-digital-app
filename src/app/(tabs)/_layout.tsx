/**
 * @file Layout navigasi lima tab utama (Tasbih, Salat, Kiblat, Riwayat, Setelan) dengan tab bar dok.
 * @layer App / Layout
 */

import { Tabs } from "expo-router/js-tabs";

import FloatingTabBar from "@/components/navigation/FloatingTabBar";
import { PrayerScheduleProvider } from "@/context/PrayerScheduleContext";

/** Mengonfigurasi lima tab utama dan menyediakan jadwal salat sekali untuk seluruh tab. */
export default function TabsLayout() {
  return (
    <PrayerScheduleProvider>
      <Tabs
        screenOptions={{ headerShown: false, tabBarHideOnKeyboard: true }}
        tabBar={(props) => <FloatingTabBar {...props} />}
      >
        <Tabs.Screen name="index" options={{ title: "Tasbih" }} />
        <Tabs.Screen name="salat" options={{ title: "Salat" }} />
        <Tabs.Screen name="qibla" options={{ title: "Kiblat" }} />
        <Tabs.Screen name="history" options={{ title: "Riwayat" }} />
        <Tabs.Screen name="settings" options={{ title: "Setelan" }} />
      </Tabs>
    </PrayerScheduleProvider>
  );
}
