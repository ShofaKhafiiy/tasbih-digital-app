/**
 * @file Hook pengelola izin akses dan pengambilan koordinat GPS perangkat.
 * @layer Hooks
 */

import { useCallback, useEffect, useRef, useState } from "react";

import {
  getCurrentDeviceLocation,
  requestForegroundLocationPermission,
} from "@/services/locationService";
import type {
  DeviceLocationData,
  LocationPermissionState,
  UseDeviceLocationResult,
} from "@/types";

interface ResolvedLocationState {
  permission: LocationPermissionState;
  location: DeviceLocationData | null;
  errorMessage: string | null;
}

/**
 * Mengambil status izin dan koordinat GPS perangkat tanpa memutasi state React secara langsung.
 *
 * @returns Hasil resolusi status izin, koordinat lokasi, dan pesan error jika ada.
 */
async function resolveDeviceLocationState(): Promise<ResolvedLocationState> {
  try {
    const permission = await requestForegroundLocationPermission();
    if (permission !== "granted") {
      return {
        permission,
        location: null,
        errorMessage:
          "Izin lokasi belum diberikan. Aktifkan izin lokasi untuk menghitung arah Kiblat.",
      };
    }

    const location = await getCurrentDeviceLocation();
    if (location === null) {
      return {
        permission,
        location: null,
        errorMessage:
          "Koordinat GPS tidak dapat dibaca. Pastikan layanan lokasi perangkat aktif.",
      };
    }

    return {
      permission,
      location,
      errorMessage: null,
    };
  } catch (error) {
    console.error("[useDeviceLocation.resolveDeviceLocationState]", error);
    return {
      permission: "denied",
      location: null,
      errorMessage: "Terjadi kesalahan saat membaca lokasi perangkat.",
    };
  }
}

/**
 * Mengelola permintaan izin lokasi foreground dan pembaruan koordinat GPS perangkat.
 * Mencegah pembaruan state setelah unmount serta menahan permintaan ganda bersamaan.
 *
 * @param active - Menentukan apakah pengambilan lokasi dijalankan (mis. saat layar fokus).
 * @returns Status lokasi, status izin, indikator loading, pesan error, dan `refreshLocation`.
 */
export function useDeviceLocation(active = true): UseDeviceLocationResult {
  const [location, setLocation] = useState<DeviceLocationData | null>(null);
  const [permissionStatus, setPermissionStatus] =
    useState<LocationPermissionState>("undetermined");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isMountedRef = useRef<boolean>(true);
  const isRequestingRef = useRef<boolean>(false);

  const applyResolvedState = useCallback((result: ResolvedLocationState) => {
    setPermissionStatus(result.permission);
    setLocation(result.location);
    setErrorMessage(result.errorMessage);
  }, []);

  const refreshLocation = useCallback(async (): Promise<void> => {
    if (isRequestingRef.current) {
      return;
    }

    isRequestingRef.current = true;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const result = await resolveDeviceLocationState();
      if (isMountedRef.current) {
        applyResolvedState(result);
      }
    } finally {
      isRequestingRef.current = false;
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [applyResolvedState]);

  useEffect(() => {
    if (!active) return;
    isMountedRef.current = true;
    let cancelled = false;

    async function initLocation(): Promise<void> {
      isRequestingRef.current = true;
      try {
        const result = await resolveDeviceLocationState();
        if (!cancelled && isMountedRef.current) {
          applyResolvedState(result);
        }
      } finally {
        isRequestingRef.current = false;
        if (!cancelled && isMountedRef.current) {
          setIsLoading(false);
        }
      }
    }

    void initLocation();

    return () => {
      cancelled = true;
      isMountedRef.current = false;
    };
  }, [active, applyResolvedState]);

  return {
    location,
    permissionStatus,
    isLoading,
    errorMessage,
    refreshLocation,
  };
}