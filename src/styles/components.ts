/**
 * @file Agregator style komponen per fitur agar pemakaian lewat `useAppStyles()` tetap seragam.
 * @layer Styles
 */

import type { AppColors } from "@/constants/colors";
import { makeAuthStyles } from "./components/auth";
import { makeHomeStyles } from "./components/home";
import { makeNavigationStyles } from "./components/navigation";
import { makeNotificationStyles } from "./components/notifications";
import { makePrayerStyles } from "./components/prayer";
import { makeQiblaStyles } from "./components/qibla";
import { makeSalatStyles } from "./components/salat";
import { makeScreenStyles } from "./components/screens";
import { makeTargetSheetStyles } from "./components/targetSheet";
import { makeTasbihStyles } from "./components/tasbih";
import { makeUiStyles } from "./components/ui";

/**
 * Menggabungkan seluruh style komponen berdasarkan area fitur untuk tema aktif.
 *
 * @param colors - Palet warna tema aktif (terang/gelap).
 * @returns Objek gabungan style komponen di seluruh aplikasi.
 */
export function makeComponentStyles(colors: AppColors) {
  return {
    ...makeAuthStyles(colors),
    ...makeHomeStyles(colors),
    ...makePrayerStyles(colors),
    ...makeQiblaStyles(colors),
    ...makeTargetSheetStyles(colors),
    ...makeTasbihStyles(colors),
    ...makeNavigationStyles(colors),
    ...makeNotificationStyles(colors),
    ...makeScreenStyles(colors),
    ...makeSalatStyles(colors),
    ...makeUiStyles(colors),
  };
}

/** Tipe hasil gabungan seluruh style komponen. */
export type ComponentStyles = ReturnType<typeof makeComponentStyles>;
