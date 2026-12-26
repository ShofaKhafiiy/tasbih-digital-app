/**
 * @file Hook pengelola sensor kompas real-time dan perhitungan arah Kiblat relatif.
 * @layer Hooks
 */

import { useEffect, useMemo, useState } from "react";

import { QIBLA_CONFIG } from "@/constants/config";
import {
  isCompassAvailable,
  subscribeCompassHeading,
} from "@/services/compassService";
import type { DeviceLocationData, QiblaState } from "@/types";
import {
  calculateQiblaBearing,
  isFacingQibla,
  normalizeAngle,
} from "@/utils/qiblaMath";

/**
 * Berlangganan pembacaan magnetometer secara real-time dan menggabungkannya
 * dengan koordinat GPS untuk menghasilkan arah Kiblat relatif perangkat.
 * Membersihkan listener sensor secara otomatis saat komponen unmount.
 *
 * @param location - Data koordinat GPS perangkat saat ini, atau `null` jika belum tersedia.
 * @returns Status kompas, bearing Kiblat, sudut relatif jarum, dan indikator sejajar Kiblat.
 */
export function useQiblaCompass(
  location: DeviceLocationData | null,
  active = true,
): QiblaState {
  const [headingDeg, setHeadingDeg] = useState<number>(0);
  const [isSensorAvailable, setIsSensorAvailable] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!active) return;
    let isMounted = true;
    let unsubscribe: (() => void) | null = null;

    async function initCompass(): Promise<void> {
      try {
        const available = await isCompassAvailable();
        if (!isMounted) {
          return;
        }

        if (!available) {
          setIsSensorAvailable(false);
          setErrorMessage(
            "Sensor kompas (magnetometer) tidak tersedia pada perangkat ini.",
          );
          return;
        }

        setIsSensorAvailable(true);
        setErrorMessage(null);

        unsubscribe = subscribeCompassHeading(
          (reading) => {
            if (!isMounted) {
              return;
            }
            setHeadingDeg(reading.headingDeg);
          },
          (message) => {
            if (!isMounted) {
              return;
            }
            setIsSensorAvailable(false);
            setErrorMessage(message);
          },
        );
      } catch (error) {
        console.error("[useQiblaCompass.initCompass]", error);
        if (isMounted) {
          setIsSensorAvailable(false);
          setErrorMessage("Gagal menginisialisasi sensor kompas.");
        }
      }
    }

    void initCompass();

    return () => {
      isMounted = false;
      unsubscribe?.();
    };
  }, [active]);

  const qiblaBearingDeg = useMemo<number | null>(() => {
    if (location === null) {
      return null;
    }

    return calculateQiblaBearing(location.latitude, location.longitude);
  }, [location]);

  const relativeQiblaDeg =
    qiblaBearingDeg !== null
      ? normalizeAngle(qiblaBearingDeg - headingDeg)
      : 0;

  const isAligned =
    qiblaBearingDeg !== null && isSensorAvailable
      ? isFacingQibla(
          headingDeg,
          qiblaBearingDeg,
          QIBLA_CONFIG.ALIGNED_THRESHOLD_DEG,
        )
      : false;

  return {
    headingDeg,
    qiblaBearingDeg,
    relativeQiblaDeg,
    isAligned,
    isSensorAvailable,
    errorMessage,
  };
}