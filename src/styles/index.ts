/**
 * @file Hook `useAppStyles` beserta ekspor ulang tema Untai agar komponen UI tidak mengimpor context langsung.
 * @layer Styles
 */

import { useMemo } from "react";

import { useTheme } from "@/context/ThemeContext";
import { makeComponentStyles } from "./components";
import { makeGlobalStyles } from "./global";

export { UntaiTabsTheme, UntaiTheme, useUntai } from "@/context/UntaiThemeContext";
export type { ComponentStyles } from "./components";
export type { GlobalStyles } from "./global";

/**
 * Menghasilkan objek `colors`, style `global`, dan style `component` sesuai palet tema aktif.
 *
 * @returns Kumpulan token warna dan StyleSheet ter-memoisasi untuk tema aktif.
 */
export function useAppStyles() {
  const { colors } = useTheme();

  return useMemo(
    () => ({
      colors,
      global: makeGlobalStyles(colors),
      component: makeComponentStyles(colors),
    }),
    [colors],
  );
}
