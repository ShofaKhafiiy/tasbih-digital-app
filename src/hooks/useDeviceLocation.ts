/**
 * @file Stub awal hook pengelola lokasi perangkat untuk kontrak paralel Fase 0.
 * @layer Hooks
 */

import { useCallback, useState } from "react";

import type {
  DeviceLocationData,
  LocationPermissionState,
  UseDeviceLocationResult,
} from "@/types";

const DUMMY_LOCATION: DeviceLocationData = {
  latitude: -7.96662,
  longitude: 112.632632,
  accuracy: 12,
  timestamp: 1700000000000,
};

/**
 * Menyediakan data lokasi dummy sementara dan kontrak aksi refresh sebelum layanan GPS terhubung.
 *
 * @returns Objek status lokasi, izin akses, indikator loading, pesan error, dan `refreshLocation`.
 */
export function useDeviceLocation(): UseDeviceLocationResult {
  const [location, setLocation] = useState<DeviceLocationData | null>(DUMMY_LOCATION);
  const permissionStatus: LocationPermissionState = "granted";
  const isLoading = false;
  const errorMessage: string | null = null;

  const refreshLocation = useCallback(async (): Promise<void> => {
    setLocation((prev) => ({
      ...(prev ?? DUMMY_LOCATION),
      timestamp: Date.now(),
    }));
  }, []);

  return {
    location,
    permissionStatus,
    isLoading,
    errorMessage,
    refreshLocation,
  };
}
