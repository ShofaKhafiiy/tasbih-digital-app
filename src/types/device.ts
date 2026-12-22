/**
 * @file Kontrak tipe data bersama untuk sensor lokasi perangkat dan kompas Kiblat.
 * @layer Types
 */

/** Status izin akses lokasi foreground perangkat. */
export type LocationPermissionState = "granted" | "denied" | "undetermined";

/** Data koordinat GPS perangkat hasil pembacaan layanan lokasi. */
export interface DeviceLocationData {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  timestamp: number;
}

/** Hasil pembacaan sudut kompas dari sensor magnetometer perangkat. */
export interface CompassReading {
  headingDeg: number;
  isAvailable: boolean;
}

/** Status gabungan arah kompas, bearing Kiblat, dan keselarasan posisi perangkat. */
export interface QiblaState {
  headingDeg: number;
  qiblaBearingDeg: number | null;
  relativeQiblaDeg: number;
  isAligned: boolean;
  isSensorAvailable: boolean;
  errorMessage: string | null;
}

/** Nilai kembalian standar dari hook pengelola lokasi perangkat. */
export interface UseDeviceLocationResult {
  location: DeviceLocationData | null;
  permissionStatus: LocationPermissionState;
  isLoading: boolean;
  errorMessage: string | null;
  refreshLocation: () => Promise<void>;
}
