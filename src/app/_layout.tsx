/**
 * @file Layout akar aplikasi: memuat font, menyusun hierarki Provider, memasang guard rute, dan mengontrol SplashScreen.
 * @layer App / Layout
 */

import { Amiri_400Regular } from "@expo-google-fonts/amiri/400Regular";
import {
    BricolageGrotesque_400Regular,
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
} from "@expo-google-fonts/bricolage-grotesque";
import { Fraunces_600SemiBold } from "@expo-google-fonts/fraunces/600SemiBold";
import { PlusJakartaSans_400Regular } from "@expo-google-fonts/plus-jakarta-sans/400Regular";
import { PlusJakartaSans_500Medium } from "@expo-google-fonts/plus-jakarta-sans/500Medium";
import { PlusJakartaSans_600SemiBold } from "@expo-google-fonts/plus-jakarta-sans/600SemiBold";
import { PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans/700Bold";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";

import SplashReveal from "@/components/brand/SplashReveal";
import { ActiveSessionProvider, useActiveSession } from "@/context/ActiveSessionContext";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { CustomContentProvider, useCustomContent } from "@/context/CustomContentContext";
import { PrayerScheduleProvider } from "@/context/PrayerScheduleContext";
import { SessionsProvider, useSessions } from "@/context/SessionsContext";
import { SettingsProvider, useSettings } from "@/context/SettingsContext";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { useNotificationListeners } from "@/hooks/useNotificationListeners";
import { useRouteGuard } from "@/hooks/useRouteGuard";
import { useAppStyles } from "@/styles";

void SplashScreen.preventAutoHideAsync();

SplashScreen.setOptions({
    duration: 280,
    fade: true
});

/**
 * Komponen akar yang memuat font dan membungkus seluruh rute dengan hierarki Provider aplikasi.
 *
 * @returns Elemen JSX layout akar aplikasi atau `null` saat font masih dimuat.
 */
export default function RootLayout() {
    const [fontsLoaded, fontError] = useFonts({
        Amiri_400Regular,
        BricolageGrotesque_400Regular,
        BricolageGrotesque_600SemiBold,
        BricolageGrotesque_700Bold,
        BricolageGrotesque_800ExtraBold,
        Fraunces_600SemiBold,
        PlusJakartaSans_400Regular,
        PlusJakartaSans_500Medium,
        PlusJakartaSans_600SemiBold,
        PlusJakartaSans_700Bold
    });

    if (!fontsLoaded && !fontError) return null;

    return (
        <SettingsProvider>
            <PrayerScheduleProvider>
                <ThemeProvider>
                    <AuthProvider>
                        <SessionsProvider>
                            <CustomContentProvider>
                                <ActiveSessionProvider>
                                    <AppShell fontsReady={fontsLoaded || Boolean(fontError)} />
                                </ActiveSessionProvider>
                            </CustomContentProvider>
                        </SessionsProvider>
                    </AuthProvider>
                </ThemeProvider>
            </PrayerScheduleProvider>
        </SettingsProvider>
    );
}

function AppShell({ fontsReady }: { fontsReady: boolean }) {
    const { user } = useAuth();
    const { hydrated: settingsHydrated } = useSettings();
    const { hydrated: sessionsHydrated } = useSessions();
    const { hydrated: customHydrated } = useCustomContent();
    const { hydrated: activeHydrated } = useActiveSession();
    const { isGuardBlocking } = useRouteGuard();
    const { colors, scheme } = useTheme();
    const { component } = useAppStyles();

    const [showReveal, setShowReveal] = useState(true);

    const ready =
        fontsReady &&
        settingsHydrated &&
        sessionsHydrated &&
        customHydrated &&
        activeHydrated &&
        !isGuardBlocking;

    useNotificationListeners(ready && Boolean(user));

    useEffect(() => {
        if (!ready) return;
        const frame = requestAnimationFrame(() => {
            SplashScreen.hideAsync().catch((error) => {
                console.warn("[RootLayout.hideSplash]", error);
            });
        });
        return () => cancelAnimationFrame(frame);
    }, [ready]);

    const handleRevealDone = useCallback(() => setShowReveal(false), []);

    return (
        <View style={{ flex: 1, backgroundColor: colors.background }}>
            <StatusBar style={scheme === "dark" ? "light" : "dark"} />
            <Stack
                screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: colors.background },
                    animation: "fade"
                }}
            >
                <Stack.Screen name="(auth)" options={{ title: "Autentikasi" }} />
                <Stack.Screen name="(tabs)" options={{ title: "Tasbih Digital" }} />
                <Stack.Screen name="counting" options={{ title: "Tasbih Berjalan" }} />
                <Stack.Screen name="recap" options={{ title: "Hasil Tasbih" }} />
                <Stack.Screen name="dzikir/[id]" options={{ title: "Detail Dzikir" }} />
                <Stack.Screen name="panduan" options={{ title: "Panduan" }} />
                <Stack.Screen name="pustaka" options={{ title: "Pustaka" }} />
                <Stack.Screen name="notifications" options={{ title: "Pengingat Ibadah" }} />
            </Stack>
            {isGuardBlocking && (
                <View style={component.authLoadingShield}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={component.authLoadingText}>Memeriksa sesi...</Text>
                </View>
            )}
            {ready && showReveal && <SplashReveal onDone={handleRevealDone} />}
        </View>
    );
}
