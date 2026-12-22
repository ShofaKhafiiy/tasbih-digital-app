/**
 * @file Layanan pembacaan sensor magnetometer perangkat untuk arah kompas menggunakan expo-sensors.
 * @layer Services
 */

import { Magnetometer } from "expo-sensors";

import { QIBLA_CONFIG } from "@/constants/config";
import type { CompassReading } from "@/types";
import { calculateCompassHeading } from "@/utils/qiblaMath";

/**
 * Memeriksa apakah sensor magnetometer tersedia pada perangkat saat ini.
 *
 * @returns `true` jika sensor magnetometer tersedia, selain itu `false`.
 */
export async function isCompassAvailable(): Promise<boolean> {
  try {
    return await Magnetometer.isAvailableAsync();
  } catch (error) {
    console.warn("[compassService.isCompassAvailable]", error);
    return false;
  }
}

/**
 * Mendaftarkan listener pembacaan arah kompas secara real-time dengan interval terpusat.
 *
 * @param onReading - Callback yang dipanggil setiap kali sudut arah kompas baru terbaca.
 * @param onError - Callback opsional bila inisialisasi listener sensor mengalami kegagalan.
 * @returns Fungsi cleanup untuk menghentikan langganan sensor (`.remove()`).
 */
export function subscribeCompassHeading(
  onReading: (reading: CompassReading) => void,
  onError?: (message: string) => void,
): () => void {
  try {
    Magnetometer.setUpdateInterval(QIBLA_CONFIG.MAGNETOMETER_INTERVAL_MS);

    const subscription = Magnetometer.addListener(({ x, y }) => {
      const headingDeg = calculateCompassHeading(x, y);
      onReading({
        headingDeg,
        isAvailable: true,
      });
    });

    return () => {
      try {
        subscription.remove();
      } catch (error) {
        console.warn("[compassService.subscribeCompassHeading.cleanup]", error);
      }
    };
  } catch (error) {
    console.error("[compassService.subscribeCompassHeading]", error);
    onError?.("Sensor kompas gagal diinisialisasi.");
    return () => {};
  }
}