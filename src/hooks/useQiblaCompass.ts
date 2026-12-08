/**
 * @file Stub awal hook kompas Kiblat untuk kontrak paralel Fase 0.
 * @layer Hooks
 */

import type { DeviceLocationData, QiblaState } from "@/types";

/**
 * Menyediakan status kompas Kiblat dummy sementara berdasarkan ketersediaan koordinat lokasi.
 *
 * @param location Data koordinat GPS perangkat saat ini, atau `null` jika belum tersedia.
 * @returns Status arah kompas, bearing Kiblat, sudut relatif, dan indikator sejajar Kiblat.
 */
export function useQiblaCompass(location: DeviceLocationData | null): QiblaState {
  if (location === null) {
    return {
      headingDeg: 0,
      qiblaBearingDeg: null,
      relativeQiblaDeg: 0,
      isAligned: false,
      isSensorAvailable: true,
      errorMessage: null,
    };
  }

  return {
    headingDeg: 290,
    qiblaBearingDeg: 294.2,
    relativeQiblaDeg: 4.2,
    isAligned: true,
    isSensorAvailable: true,
    errorMessage: null,
  };
}
