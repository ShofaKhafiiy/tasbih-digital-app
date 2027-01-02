/**
 * @file Agregator style komponen aktif (auth loading shield dan diagnostik notifikasi).
 * @layer Styles
 */

import type { AppColors } from "@/constants/colors";
import { makeAuthStyles } from "./components/auth";
import { makeNotificationStyles } from "./components/notifications";

/**
 * Menggabungkan seluruh style komponen aktif berdasarkan palet warna tema.
 *
 * @param colors - Palet warna tema aktif (terang/gelap).
 * @returns Objek gabungan style komponen di seluruh aplikasi.
 */
export function makeComponentStyles(colors: AppColors) {
  return {
    ...makeAuthStyles(colors),
    ...makeNotificationStyles(colors),
  };
}

/** Tipe hasil gabungan seluruh style komponen aktif. */
export type ComponentStyles = ReturnType<typeof makeComponentStyles>;
