/**
 * @file Hook proteksi rute otomatis berdasarkan status autentikasi dan segmen Expo Router aktif.
 * @layer Hooks
 */

import {
  useRootNavigationState,
  useRouter,
  useSegments,
} from "expo-router";
import { useEffect } from "react";

import { useAuth } from "@/context/AuthContext";

/**
 * Mengarahkan pengguna secara otomatis antara grup `(auth)` dan `(tabs)` sesuai status sesi.
 *
 * @returns Status `isGuardBlocking` bernilai `true` selama sesi/navigasi belum siap atau sedang redirect (anti-flicker).
 */
export function useRouteGuard(): { isGuardBlocking: boolean } {
  const { user, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();

  const navReady = Boolean(rootNavigationState?.key);
  const inAuthGroup = segments[0] === "(auth)";
  const needsRedirect =
    !isLoading &&
    navReady &&
    ((!user && !inAuthGroup) || (Boolean(user) && inAuthGroup));

  useEffect(() => {
    if (!navReady || isLoading) return;

    if (!user && !inAuthGroup) {
      router.replace("/(auth)/login");
    } else if (user && inAuthGroup) {
      router.replace("/(tabs)");
    }
  }, [user, isLoading, inAuthGroup, navReady, router]);

  return { isGuardBlocking: isLoading || !navReady || needsRedirect };
}
