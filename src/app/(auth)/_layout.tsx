/**
 * @file Layout Stack untuk grup rute autentikasi `(auth)` tanpa header bawaan.
 * @layer App / Layout
 */

import { Stack } from "expo-router";

import { useTheme } from "@/context/ThemeContext";

/**
 * Navigator Stack untuk layar login dan pendaftaran akun.
 *
 * @returns Elemen navigator Stack grup `(auth)`.
 */
export default function AuthLayout() {
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="login" options={{ title: "Masuk" }} />
    </Stack>
  );
}
